'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'), vm=require('node:vm');
const knowledge=require('./knowledge.js');
const systems=require('./systems.js');
const byId=id=>knowledge.entries.find(e=>e.id===id);
test('14类完整，稳定标识、来源与正文，速查表每行有效',()=>{
  const got=new Set(knowledge.entries.map(e=>e.method));
  assert.deepEqual(got,new Set(['common','liuyao','meihua','bazi',...systems.list.map(m=>m.id)]));
  assert.equal(new Set(knowledge.entries.map(e=>e.id)).size,knowledge.entries.length);
  for(const e of knowledge.entries){
    assert.ok(e.term&&e.body&&e.example&&e.scope&&e.aliases.length&&e.sources.length);
    for(const source of e.sources){assert.ok(source.label);assert.equal(new URL(source.url).protocol,'https:');}
    if(e.table)assert.ok(e.table.rows.every(row=>row.length===e.table.columns.length&&row.every(v=>typeof v==='string'&&v.length)));
  }
  for(const m of got)assert.ok(knowledge.entries.filter(e=>e.method===m).length>=2);
});
test('香港天文台《天干和地支》表二，第1至60项序号、字对逐格一致',()=>{
  const expected=('甲子乙丑丙寅丁卯戊辰己巳庚午辛未壬申癸酉甲戌乙亥丙子丁丑戊寅己卯庚辰辛巳壬午癸未甲申乙酉丙戌丁亥戊子己丑庚寅辛卯壬辰癸巳甲午乙未丙申丁酉戊戌己亥庚子辛丑壬寅癸卯甲辰乙巳丙午丁未戊申己酉庚戌辛亥壬子癸丑甲寅乙卯丙辰丁巳戊午己未庚申辛酉壬戌癸亥').match(/../g);
  assert.deepEqual(byId('common-cycle').table.rows,expected.map((p,i)=>[String(i+1),p]));
  assert.deepEqual(byId('common-month').table.rows[11],['12','丑','小寒','立春']);
  assert.deepEqual(byId('common-trigrams').table.rows[1],['兑','☱','阳·阳·阴','泽','西']);
  assert.deepEqual(byId('bazi-gods').table.rows.map(r=>r[2]),['比肩','劫财','食神','伤官','偏财','正财','七杀','正官','偏印','正印']);
});
test('同名按门类区分，别名及多词或无命中',()=>{
  const ids=(q,m)=>knowledge.search(q,m).map(e=>e.id);
  assert.ok(ids('空亡','liuyao').includes('liuyao-void'));assert.ok(!ids('空亡','liuyao').includes('bazi-void'));
  assert.ok(ids('空亡','all').includes('bazi-void'));assert.ok(ids('四柱 自坐').includes('bazi-stage'));
  assert.ok(ids('小運','bazi').includes('bazi-minor'));assert.ok(ids('驿马','liuyao').includes('liuyao-markers'));
  assert.ok(ids('驿马','bazi').includes('bazi-columnstars'));assert.ok(ids('奇門遁甲').includes('qimen-chief'));assert.ok(ids('紫微斗數').includes('ziwei-palaces'));
  assert.ok(knowledge.search('','bazi').every(e=>['common','bazi'].includes(e.method)));
  assert.deepEqual(ids('完全无此稀有检索词'),[]);assert.deepEqual(ids('', 'constructor'),[]);
});
test('浏览器经典脚本可断网读取所有词条与表格',()=>{
  const context=vm.createContext({});context.globalThis=context;
  for(const f of ['vendor/lunar.js','spirits.js','core.js','knowledge.js'])vm.runInContext(fs.readFileSync(__dirname+'/'+f,'utf8'),context);
  assert.equal(context.GuanxiangKnowledge.search('').length,knowledge.entries.length);
  assert.equal(context.GuanxiangKnowledge.search('甲子','common').find(e=>e.id==='common-cycle').table.rows.length,60);
});
