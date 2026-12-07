'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const tools=require('./archive-tools.js'),systems=require('./systems.js');
const date='2024-02-10T12:00';
const record=(id,method,draft)=>({id,method,title:'盘例'+id,draft:{datetime:date,...draft},savedAt:'2025-01-02T00:00:00Z'});
test('v1 旧格式、Unicode、BOM 可导入，未知格式/损坏文件拒绝',()=>{
  const items=[record('a','liuyao',{name:'风地观',note:'𠮷'})];
  assert.deepEqual(tools.parse('\uFEFF'+JSON.stringify({format:'guanxiang/v1',records:items})),items);
  for(const s of ['[]','null','{','{"records":[]}','{"format":"guanxiang/v1","records":{}}'])assert.throws(()=>tools.parse(s));
});
test('两盘从各自保存的实际输入重排六爻，区别动爻/伏神/日期',()=>{
  const a=record('a','liuyao',{mode:'name',name:'天风姤',moving:[],allHidden:true});
  const b=record('b','liuyao',{mode:'lines',lines:[9,7,7,7,7,7],datetime:'2024-03-11T12:00'});
  const diff=tools.compare(a,b);
  assert.ok(diff.changes>0);assert.ok(diff.groups.some(g=>g.title==='初爻'&&g.rows.find(x=>x.label==='爻象').changed));
  assert.equal(diff.left.datetime,'2024-02-10 12:00');assert.match(diff.right.input,/9、7/);
  const same=tools.compare(a,{...a,id:'c'});assert.equal(same.changes,0);
  const displayOnly=tools.compare(a,{...a,id:'d',draft:{...a.draft,showSpirits:false,showHidden:false,focusRelation:'官鬼'}});
  assert.equal(displayOnly.changes,0);assert.equal(displayOnly.inputChanges,0);assert.equal(displayOnly.preferenceChanges,3);
  for(const edit of [{allHidden:false},{showSpirits:false},{focusRelation:'父母'}]){
    const only=tools.compare(a,{...a,id:'e',draft:{...a.draft,...edit}});
    assert.equal(only.changes,0);assert.equal(only.preferenceChanges,1);
  }
  assert.throws(()=>tools.compare(a,a));assert.throws(()=>tools.compare(a,{...b,method:'meihua'}));
});
test('四柱、梅花、全部扩展门类对照，保持每项数据和输入提示',()=>{
  const drafts={bazi:{gender:'male',flowYear:2024},meihua:{method:'numbers',a:2,b:3}};
  for(const id of ['bazi','meihua',...systems.list.map(s=>s.id)]){
    const a=record('a',id,drafts[id]||{}),b=record('b',id,{...drafts[id],datetime:'2024-09-10T18:00'});
    const r=tools.compare(a,b);assert.ok(r.left.input.length>0||systems.list.find(s=>s.id===id)?.fields.length===0);
    assert.ok(r.groups.some(g=>g.rows.length>0));assert.ok(r.groups.every(g=>g.rows.every(row=>typeof row.left==='string'&&typeof row.right==='string')));
  }
});
test('安卓分片桥：多段导出导入、取消、无损恢复已有 JSON',async()=>{
  let content='',kind;const chunkSizes=[];
  global.GuanxiangAndroid={beginBackup(key,op){kind=op;return true;},putBackupPart(key,part){content+=part;chunkSizes.push(part.length);return true;},
    chooseBackup(key){queueMicrotask(()=>tools.fileResult(key,'ok',kind==='open'?content.length:0));},
    finishBackup(){},getBackupPart(key,start){return content.slice(start,start+24000);}};
  try{
    const a=record('a','liuyao',{});a.note='𠮷甲'.repeat(21000);
    assert.equal(await tools.exportFile([a]),true);assert.ok(chunkSizes.length>=3&&Math.max(...chunkSizes)<=24000);
    assert.deepEqual(await tools.importFile(),[a]);
    global.GuanxiangAndroid.chooseBackup=key=>queueMicrotask(()=>tools.fileResult(key,'cancel',0));
    assert.equal(await tools.importFile(),null);
  }finally{delete global.GuanxiangAndroid;}
});
