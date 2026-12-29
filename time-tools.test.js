'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {calendar}=require('./core.js');
const {solarTime,solarSource,solarComparison,reverse,dates,terms}=require('./time-tools.js');

test('东经、均时差和跨日，按分钟四舍五入',()=>{
  const feb=solarTime('2024-02-10T00:16',116.407,8);
  assert.ok(Math.abs(feb.correction+14.372)<1e-6);
  assert.ok(Math.abs(feb.equation+14.2)<0.1);
  assert.equal(feb.mean,'2024-02-10T00:02');
  assert.equal(feb.apparent,'2024-02-09T23:47');
  const nov=solarTime('2024-11-03T23:55',120,8);
  assert.equal(nov.correction,0);
  assert.ok(Math.abs(nov.equation-16.5)<0.1);
  assert.equal(nov.apparent,'2024-11-04T00:11');
});
test('同一时刻跨时区、半小时和 45 分钟时差与西经',()=>{
  const check=(v,z)=>solarTime(v,-73.98,z);
  const utc=check('2024-03-01T00:00',0);
  for(const [v,z] of [['2024-02-29T19:00',-5],['2024-03-01T05:30',5.5],['2024-03-01T05:45',5.75]]){
    const r=check(v,z);
    assert.equal(r.apparent,utc.apparent);
    assert.equal(r.mean,utc.mean);
    assert.equal(r.equation,utc.equation);
  }
});
test('反查四柱按公历年份筛选，匹配跨六十年候选和交节分界',()=>{
  assert.deepEqual(reverse(['甲辰','丙寅','甲辰','庚午'],1900,2100),[
    {start:'1964-02-25T11:00',end:'1964-02-25T12:59'},
    {start:'2024-02-10T11:00',end:'2024-02-10T12:59'}
  ]);
  assert.deepEqual(reverse(['癸卯','乙丑','戊戌','庚申'],2024,2024),[{start:'2024-02-04T15:00',end:'2024-02-04T16:26'}]);
  assert.deepEqual(reverse(['甲辰','丙寅','戊戌','庚申'],2024,2024),[{start:'2024-02-04T16:27',end:'2024-02-04T16:59'}]);
  assert.deepEqual(reverse(['甲子','甲子','甲子','甲子'],1900,2100),[]);
});
test('反查早晚子、两种日界、立春前和支持范围两端',()=>{
  for(const datetime of ['1900-01-01T00:00','2024-01-31T23:59','2024-02-10T23:45','2024-02-11T00:35','2100-12-31T23:59']){
    const year=Number(datetime.slice(0,4));
    for(const dayBoundary of ['midnight','zi']){
      const {pillars}=calendar({datetime,dayBoundary});
      const ranges=reverse(pillars,year,year,dayBoundary);
      assert.ok(ranges.some(r=>r.start<=datetime&&r.end>=datetime));
      for(const {start,end} of ranges)for(const value of [start,end]){
        assert.deepEqual(calendar({datetime:value,dayBoundary}).pillars,pillars);
      }
    }
  }
});
test('节气按公历整年列出，交节有秒数时向后取整到分钟',()=>{
  for(const year of [1900,1960,2000,2024,2033,2100]){
    const all=terms(year);
    assert.equal(all.length,24);
    assert.equal(new Set(all.map(r=>r.name)).size,24);
    assert.equal(all[0].name,'小寒');
    assert.equal(all.at(-1).name,'冬至');
    assert.ok(all.every(r=>r.stamp.startsWith(String(year))));
  }
  assert.deepEqual(terms(2024)[2],{name:'立春',stamp:'2024-02-04T16:26:53',datetime:'2024-02-04T16:27'});
});
test('择日按宜忌、建除、黄道、周末或多生肖排除，首尾都包含',()=>{
  const range={from:'2024-06-01',to:'2024-06-02'};
  const all=dates(range);
  assert.equal(all.length,2);
  assert.equal(dates({...range,days:'weekend'}).length,2);
  assert.equal(dates({...range,days:'weekday'}).length,0);
  assert.equal(dates({...range,yi:'嫁娶',type:'平'})[0].date,range.from);
  assert.ok(dates({...range,ji:'安床'}).every(d=>d.date!==range.from));
  assert.equal(dates({...range,avoid:['虎','兔']}).length,0);
  assert.equal(dates({...range,yellow:true}).some(d=>d.date===range.from),false);
  assert.equal(dates({from:'2024-01-01',to:'2024-12-31'}).length,366);
});
test('拒绝不存在的日期、超范围时差或经度、无效四柱和超长查询',()=>{
  for(const operation of [
    ()=>solarTime('2024-02-30T12:00',120,8),
    ()=>solarTime('2024-02-29T12:00',181,8),
    ()=>solarTime('2024-02-29T12:00',120,15),
    ()=>solarTime('1900-01-01T00:00',0,8),
    ()=>terms(2101),
    ()=>reverse(['甲丑','乙丑','甲戌','乙酉'],1900,2010),
    ()=>reverse(['甲辰','丙寅','甲辰','庚午'],2010,1900),
    ()=>dates({from:'2024-01-01',to:'2025-01-01'}),
    ()=>dates({from:'2024-02-03',to:'2024-02-02'})
  ])assert.throws(operation,RangeError);
});
test('只恢复与当前入盘时间相符的原始钟时，并丢弃导入的多余字段',()=>{
  const meta={civil:'2024-02-04T16:42',longitude:116.407,zone:8,kind:'apparent'};
  assert.deepEqual(solarSource({...meta,extra:'不保留'},'2024-02-04T16:14'),meta);
  assert.equal(solarSource(meta,'2024-02-04T16:28'),null);
  assert.deepEqual(solarSource({...meta,kind:'mean'},'2024-02-04T16:28'),{...meta,kind:'mean'});
  for(const bad of [null,{},[],{...meta,kind:'toString'},{...meta,zone:'8'},{...meta,longitude:181},
    {...meta,civil:'" onfocus="alert(1)'},{...meta,civil:[meta.civil]},{...meta,civil:'2024-02-30T16:42'}]){
    assert.equal(solarSource(bad,'2024-02-04T16:14'),null);
  }
});
test('三种钟面跨立春时分别排四柱，标明年柱和月柱差异',()=>{
  const {rows,changes}=solarComparison('2024-02-04T16:42',116.407,8);
  assert.deepEqual(rows.map(r=>r.pillars.slice(0,2)),[['甲辰','丙寅'],['甲辰','丙寅'],['癸卯','乙丑']]);
  assert.deepEqual(changes,[0,1]);
  const other=solarComparison('2024-02-04T03:42',-73.98,-5);
  assert.deepEqual(other.rows[0],rows[0]);
  assert.deepEqual(solarComparison('2024-03-05T10:30',116.407,8).changes,[1]);
  const late=solarComparison('2024-02-10T23:10',116.407,8,'zi');
  assert.equal(late.rows[0].pillars[2],'乙巳');
  assert.equal(late.rows[2].pillars[2],'甲辰');
  assert.deepEqual(late.changes,[]);
  assert.equal(solarComparison('1900-01-01T01:00',180,12).rows[0].pillars,null);
});
