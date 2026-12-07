'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const {once} = require('node:events');
const {randomUUID} = require('node:crypto');
const {config,makeServer} = require('./server.js');
const source = randomUUID(), key = 'mock-local-bridge-key-000001';
const getSettings = () => config({NOTION_TOKEN:'mock-local-notion-secret',NOTION_DATA_SOURCE_ID:source,BRIDGE_KEY:key});

function mockNotion() {
  const pages = [], calls = [];
  let tick = 0;
  const toProps = obj => Object.fromEntries(Object.entries(obj).map(([name,value])=>[name,{id:name,type:Object.keys(value)[0],...value}]));
  async function fetchFake(url,options) {
    const u = new URL(url);
    assert.equal(u.origin,'https://api.notion.com');
    assert.equal(options.headers['Notion-Version'],'2025-09-03');
    assert.equal(options.headers.Authorization,'Bearer mock-local-notion-secret');
    const path = u.pathname.slice(3), p = JSON.parse(options.body || '{}');
    calls.push({method:options.method,path,p});
    const reply = data => Response.json(data);
    if (path === '/data_sources/'+source) return reply({properties:{名称:{type:'title'},盘例ID:{type:'rich_text'},盘例JSON:{type:'rich_text'}}});
    if (path.endsWith('/query')) {
      const sought = p.filter.rich_text.equals;
      const all = pages.filter(x=>!sought || x.properties.盘例ID.rich_text[0].text.content===sought);
      const start = Number(p.start_cursor||0), count = sought ? 2 : 1;
      return reply({results:all.slice(start,start+count),has_more:start+count < all.length,next_cursor:String(start+count)});
    }
    if (options.method === 'POST' && path === '/pages') {
      assert.deepEqual(p.parent,{type:'data_source_id',data_source_id:source});
      const page = {id:randomUUID(),last_edited_time:String(++tick),properties:toProps(p.properties)};
      pages.push(page); return reply(page);
    }
    if (options.method === 'PATCH') {
      const page = pages.find(x=>'/pages/'+x.id === path);
      assert.ok(page);
      Object.assign(page.properties,toProps(p.properties));page.last_edited_time=String(++tick);return reply(page);
    }
    if (path.includes('/properties/')) {
      const page=pages.find(x=>x.id===path.split('/')[2]);
      return reply({results:page.properties.盘例JSON.rich_text.map(r=>({rich_text:r})),has_more:false});
    }
    throw Error('unexpected transport');
  }
  return {pages,calls,fetchFake};
}
async function setup(t,fake = mockNotion()) {
  const server = makeServer(getSettings(),fake.fetchFake);
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(()=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections();}));
  const req = async (path,body,extra={}) => {
    const headers={Authorization:'Bearer '+key,...extra};
    if (body !== undefined) headers['Content-Type']='application/json';
    const res=await fetch('http://127.0.0.1:'+server.address().port+'/v1/'+path,{method:body===undefined?'GET':'POST',headers,body:body===undefined?undefined:JSON.stringify(body)});
    return {status:res.status,data:await res.json(),headers:res.headers};
  };
  return {...fake,req};
}
const chart = id => ({id,title:'测试盘 '+id,method:'liuyao',draft:{name:'天风姤'},note:'',savedAt:'2026-12-02T00:00:00Z'});
test('虚拟网关检查来源、口令和数据源字段，无凭证泄漏',async t=>{
  const {req,calls}=await setup(t);
  assert.equal((await req('status',undefined,{Authorization:'Bearer bad'})).status,401);
  assert.equal((await req('status',undefined,{Origin:'https://other.invalid'})).status,403);
  assert.equal(calls.length,0);
  for(const origin of ['null','https://appassets.androidplatform.net']) {
    const res=await req('status',undefined,{Origin:origin});assert.equal(res.status,200);assert.equal(res.headers.get('access-control-allow-origin'),origin);
    assert.deepEqual(res.data,{ok:true});
  }
  assert.throws(()=>config({}),/请设置/);
});
test('并发同 ID 创建幂等、更新时保留其他属性和正文、写入冲突',async t=>{
  const {req,calls,pages}=await setup(t);
  const first=chart('local_1'), payload={id:first.id,chart:first};
  const [a,b]=await Promise.all([req('charts',payload),req('charts',payload)]);
  assert.equal(a.status,200);assert.equal(b.status,200);
  assert.equal(a.data.revision,b.data.revision);
  assert.equal(calls.filter(c=>c.path==='/pages').length,1);
  pages[0].properties.自定义={type:'rich_text',rich_text:[]};
  const edited={...payload,chart:{...first,note:'更正'}};
  assert.equal((await req('charts',edited)).status,409);
  const save=await req('charts',{...edited,revision:a.data.revision});
  assert.equal(save.status,200);assert.notEqual(save.data.revision,a.data.revision);
  const patched=calls.find(c=>c.method==='PATCH');
  assert.deepEqual(Object.keys(patched.p),['properties']);
  assert.deepEqual(Object.keys(patched.p.properties).sort(),['名称','盘例JSON'].sort());
  assert.ok(pages[0].properties.自定义);
  assert.equal((await req('charts',{...payload,revision:a.data.revision})).status,409);
  pages.push({...pages[0],id:randomUUID()});
  assert.equal((await req('charts',edited)).status,409);
});
test('分页拉取、UTF-16 分片和超长属性逐项读取、超限拒绝',async t=>{
  const {req,calls}=await setup(t);
  const one=chart('one'), two=chart('two');
  two.note='a'.repeat(45000)+'𠮷🌿'.repeat(2000);
  for(const c of [one,two]) assert.equal((await req('charts',{id:c.id,chart:c})).status,200);
  const p1=(await req('charts')).data, p2=(await req('charts?cursor='+p1.nextCursor)).data;
  assert.deepEqual(p1.items.map(x=>x.id),['one']);assert.deepEqual(p2.items[0].chart,two);
  assert.equal(p2.nextCursor,null);assert.ok(calls.some(c=>c.path.includes('/properties/')));
  const huge={...two,note:'夏'.repeat(30000)};
  assert.equal((await req('charts',{id:'two',chart:huge})).status,413);
});
test('上游故障不回显敏感原文且不擅自重试',async t=>{
  let calls=0;
  const {req}=await setup(t,{fetchFake:async()=>{calls++;return new Response('SECRET', {status:401});}});
  const reply=await req('status');assert.equal(reply.status,502);assert.doesNotMatch(JSON.stringify(reply.data),/SECRET|mock-local/);assert.equal(calls,1);
});
