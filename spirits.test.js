'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const spirits=require('./spirits.js');
const core=require('./core.js');
const archive=require('./archive-tools.js');
const date='2024-02-10T12:00';
const keys=Object.keys(spirits.basisLabels);
function rule(id,basis='dayStem',map={甲:['子','午']}) {
  return {id:'user_'+id,name:'自订'+id,source:'练习规则 v1',basis,partial:true,map};
}
function config(custom,enabled=custom.map(rule=>rule.id)) {
  return {...spirits.defaultConfig(),custom,enabled};
}
const card=(id,spiritConfig)=>({id,title:'复算盘',method:'liuyao',draft:{mode:'name',datetime:date,name:'天风姤',moving:[],spiritConfig}});

test('旧盘五项与两项可选表：甲辰日五项及将星、文昌，不改旧默认',()=>{
  const input={datetime:date,name:'天风姤',changedName:'乾为天'};
  const legacy=core.liuyao(input);
  assert.deepEqual(legacy.spirits.map(x=>[x.name,x.value]),[['驿马','寅'],['桃花','酉'],['华盖','辰'],['禄神','寅'],['天乙贵人','丑未']]);
  const custom=spirits.defaultConfig();custom.enabled.push('jiangxing','wenchang');
  assert.deepEqual(core.liuyao({...input,spiritConfig:custom}).spirits.slice(-2).map(x=>x.value),['子','巳']);
  assert.equal(legacy.spiritConfig.builtinVersion,1);
  assert.equal(legacy.spiritConfig.enabled.length,5);
  assert.throws(()=>{spirits.builtins[0].map.子[0]='亥';},TypeError);
});
test('每个起例基准取对应的柱位，不把年月时柱混作日柱',()=>{
  const cn=['甲','辰','丙','寅','甲','辰','庚','午'];
  const all=keys.map((key,i)=>rule(String(i),key,{[cn[i]]:['子','午']}));
  const result=core.liuyao({datetime:date,name:'乾为天',spiritConfig:config(all)});
  assert.deepEqual(result.spirits.map(x=>x.input),cn);
  assert.deepEqual(result.spirits.map(x=>x.basisLabel),['年干','年支','月干','月支','日干','日支','时干','时支']);
  for(const item of result.spirits){
    assert.ok(item.defined&&item.hit);assert.deepEqual(item.matches,{base:[1,4],changed:[1,4],hidden:[]});
    assert.match(item.why,/→ 子午/);
  }
  const allPillars=['庚申','己巳','乙未','丙子'];
  const alt=spirits.evaluate(config(all),{pillars:allPillars});
  assert.equal(alt.map(item=>item.input).join(''),allPillars.join(''));
});
test('立春、惊蛰、零点、子初及时辰交界取值随盘内四柱切换',()=>{
  const customs=keys.map((key,i)=>rule(String(i),key,{[key.endsWith('Stem')?'甲':'子']:['寅']}));
  function inputs(datetime,dayBoundary='midnight'){
    return core.liuyao({datetime,dayBoundary,name:'天风姤',spiritConfig:config(customs)}).spiritDetails.map(x=>x.input).join('');
  }
  assert.equal(inputs('2024-02-04T16:26').slice(0,4),'癸卯乙丑');
  assert.equal(inputs('2024-02-04T16:27').slice(0,4),'甲辰丙寅');
  assert.equal(inputs('2024-03-05T10:22').slice(2,4),'丙寅');
  assert.equal(inputs('2024-03-05T10:23').slice(2,4),'丁卯');
  assert.equal(inputs('2024-02-10T22:59').slice(4),'甲辰乙亥');
  assert.equal(inputs('2024-02-10T23:01').slice(4),'甲辰丙子');
  assert.equal(inputs('2024-02-10T23:01','zi').slice(4),'乙巳丙子');
  assert.equal(inputs('2024-02-11T00:00').slice(4),'乙巳丙子');
});
test('查表结果、盘上不见、部分规则未定义与伏位独立于显示',()=>{
  const customs=[rule('defined','dayStem',{甲:['卯']}),rule('undefined','dayStem',{乙:['巳']})];
  const c=config(customs,['lushen',...customs.map(x=>x.id)]);
  for(const hidden of ['none','missing','all']){
    const r=core.liuyao({datetime:date,name:'天风姤',changedName:'乾为天',hidden,showSpirits:false,spiritConfig:c});
    assert.deepEqual(r.spirits,[]);
    const [lu,miss,undefinedRule]=r.spiritDetails;
    assert.deepEqual(lu.matches,{base:[],changed:[2],hidden:[2]});
    assert.ok(miss.defined&&!miss.hit&&miss.value==='卯');assert.match(miss.why,/无此支/);
    assert.ok(!undefinedRule.defined&&!undefinedRule.hit);assert.match(undefinedRule.why,/未定义/);
  }
});
test('自定义映射校验、文本编辑重复键、非法字段、冒用标识、版本输入',()=>{
  const valid=rule('t');
  assert.deepEqual(spirits.parseMapping('甲=子、午\n乙：寅',valid.basis,true),{甲:['子','午'],乙:['寅']});
  const complete=[...'甲乙丙丁戊己庚辛壬癸'].map(x=>x+'=未').join('\n');
  assert.equal(Object.keys(spirits.parseMapping(complete,'dayStem',false)).length,10);
  for(const text of ['甲=子\n甲=寅','甲=子、子','乙=无','__proto__=子','乙:甲','甲:','甲子=亥','甲=子;alert(1)']){
    assert.throws(()=>spirits.parseMapping(text,'dayStem',true));
  }
  assert.throws(()=>spirits.parseMapping('甲=亥','dayStem',false));
  for(const next of [{id:'lushen'},{name:'禄神'},{name:''},{source:' '},{basis:['dayStem']},{partial:1},
    {formula:'return 1'},{map:{甲:['子','子']}},{map:JSON.parse('{"__proto__":["子"]}')},{source:'x'.repeat(181)}]){
    assert.throws(()=>spirits.validateRule({...valid,...next}));
  }
  assert.throws(()=>spirits.normalize(config([valid,valid])));
  assert.throws(()=>spirits.normalize(config([valid,{...valid,id:'user_q'}])));
  assert.throws(()=>spirits.normalize(config([valid],['user_missing'])));
  assert.throws(()=>spirits.normalize({...config([valid]),builtinVersion:2}));
  assert.throws(()=>spirits.normalize(config(Array(33).fill(valid))));
});
test('盘例自带可重算规则，修改个人库后原案不变，对照仅计显示与流派差异',()=>{
  const library=config([rule('a')],['taohua','user_a']);
  const snap=spirits.normalize(library);
  const first=card('a',snap);
  const json=JSON.stringify({format:'guanxiang/v1',records:[first]});
  library.custom[0].map.甲[0]='卯';
  library.custom[0].source='另一版规则';library.enabled.splice(0,1);
  const second=card('b',library),[restored]=archive.parse(json);
  const old=core.liuyao(restored.draft),edited=core.liuyao(second.draft);
  assert.equal(old.spirits.find(x=>x.id==='user_a').value,'子午');assert.equal(edited.spirits[0].value,'卯午');
  const delta=archive.compare(restored,second);
  assert.equal(delta.changes,0);assert.equal(delta.inputChanges,0);assert.equal(delta.preferenceChanges,2);
  assert.ok(delta.preferences.some(r=>r.changed&&r.label==='启用神煞'));
  assert.ok(delta.preferences.some(r=>r.changed&&r.right.includes('另一版规则')));
  assert.equal(archive.compare(card('legacy',undefined),card('new',spirits.defaultConfig())).preferenceChanges,0);
  library.custom.length=0;
  assert.deepEqual(core.liuyao(restored.draft).spiritDetails,old.spiritDetails);
});
