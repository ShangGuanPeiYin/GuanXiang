'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {evaluate} = require('./bazi-stars.js');
const core = require('./core.js');
const pillars = ['甲辰','丙寅','辛酉','甲午'];
const chart = columns => evaluate({pillars,columns});
test('四项按本命日干和年日支起例，空大运保持空', () => {
  const result = chart(['甲寅','乙亥','丙子','丁酉','戊辰','己丑','庚午',null]);
  assert.deepEqual(result.map(col => col.map(x=>x.name)),[['天乙贵人','驿马'],['驿马'],['将星'],['将星'],['华盖'],['华盖'],['天乙贵人'],[]]);
  assert.deepEqual(result[0][0].sources,[{label:'日干',input:'辛',target:'寅'}]);
  assert.deepEqual(result[0][1].sources,[{label:'年支',input:'辰',target:'寅'}]);
  assert.deepEqual(result[1][0].sources,[{label:'日支',input:'酉',target:'亥'}]);
});
test('三命通会原典甲申见庚寅和华盖辛丑重见锚点', () => {
  const r = evaluate({pillars:['甲申','丙寅','辛丑','甲午'],columns:['庚寅','辛丑']});
  assert.deepEqual(r[0].find(x=>x.id==='horse').sources,[{label:'年支',input:'申',target:'寅'}]);
  assert.deepEqual(r[1].find(x=>x.id==='canopy').sources,[{label:'日支',input:'丑',target:'丑'}]);
  const n = evaluate({pillars:['辛丑','庚寅','辛丑','辛卯'],columns:['辛丑']})[0];
  assert.deepEqual(n.find(x=>x.id==='canopy').sources.map(s=>s.label),['年支','日支']);
});
test('六十干支覆盖全部孤立目标，岁运切换不会改变原局，输入不被改写', () => {
  const ss='甲乙丙丁戊己庚辛壬癸',bb='子丑寅卯辰巳午未申酉戌亥';
  const all=Array.from({length:60},(_,i)=>ss[i%10]+bb[i%12]);
  for(const day of all){
    const input=['丙午','甲子',day,'辛卯'];
    const data=evaluate({pillars:input,columns:all.slice(0,12)});
    assert.equal(data.filter(h=>h.some(x=>x.id==='noble')).length,2);
    assert.deepEqual(input,['丙午','甲子',day,'辛卯']);
  }
  const natal=core.calendar({datetime:'2024-02-10T12:00'}).pillars;
  const make = annual => evaluate({pillars:natal,columns:[annual,null,...natal]});
  assert.deepEqual(make('甲寅').slice(2),make('乙丑').slice(2));
  assert.deepEqual(chart(['癸巳']),[[]]);
  assert.throws(()=>chart(['甲丑']));
  assert.throws(()=>evaluate({pillars:[],columns:['甲子']}));
});
