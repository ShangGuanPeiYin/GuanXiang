'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {pair, hours, relations, groups} = require('./partners.js');
const core = require('./core.js');

const left = Object.freeze({datetime:'1992-02-04T15:30',gender:'male'});
const right = Object.freeze({datetime:'1994-11-25T09:15',gender:'female'});

test('双人合盘按日主互查十神，日支配偶宫分看，互换双方不改原盘',()=>{
  const result = pair(left,right);
  assert.deepEqual(result.a.calendar.pillars,['辛未','辛丑','庚戌','甲申']);
  assert.deepEqual(result.b.calendar.pillars,['甲戌','乙亥','乙卯','辛巳']);
  assert.deepEqual(result.gods,['正财','正官']);
  assert.deepEqual(pair(right,left).gods,['正官','正财']);
  assert.deepEqual(result.dayLinks,['庚乙五合']);
  assert.deepEqual(result.palaceLinks,['戌卯六合']);
  assert.deepEqual(result.groups,['亥卯未三合']);
  assert.deepEqual(result.cross.find(r=>r.left.label==='日柱' && r.right.label==='日柱').hits,['庚乙五合','戌卯六合']);
  assert.deepEqual(result.a.elementCounts,{木:1,火:0,土:3,金:4,水:0});
});

test('冲刑害破可并见，区分三刑之二、两盘新成组与单盘已有组合',()=>{
  assert.deepEqual(relations('甲子','庚午'),['甲庚相冲','子午六冲']);
  assert.deepEqual(relations('乙巳','甲申'),['巳申六合','巳申六破','巳申三刑之二']);
  assert.deepEqual(relations('癸卯','壬辰'),['卯辰相害']);
  assert.deepEqual(relations('丙辰','甲辰'),['辰辰自刑']);
  assert.deepEqual(relations('乙卯','甲子'),['卯子相刑']);
  assert.deepEqual(groups('子丑子丑','亥戌亥戌'),['亥子丑三会']);
  assert.deepEqual(groups('寅申辰','巳卯'),['寅卯辰三会','寅巳申三刑']);
  assert.deepEqual(groups('寅巳申','寅申'),[]);
});

test('大运交叉按公历年份逐段对齐，超出双方八步表不强作匹配',()=>{
  const {a,b,overlaps} = pair(left,right);
  let next = Math.max(a.luck[0].year,b.luck[0].year);
  for (const row of overlaps) {
    assert.equal(row.start,next);
    assert.ok(row.end>=row.start);
    for (const [k,person] of [['left',a],['right',b]]) {
      const p = person.luck.find(p=>p.year<=row.start && p.endYear>=row.end);
      assert.equal(row[k],p.pillar);
    }
    next = row.end+1;
  }
  assert.equal(next,Math.min(a.luck.at(-1).endYear,b.luck.at(-1).endYear)+1);
  assert.deepEqual(pair({datetime:'1900-01-01T00:00'},{datetime:'2100-12-31T23:59'}).overlaps,[]);
});

test('生时校对覆盖每分钟，子时两段保留换日口径，已知时分对齐原盘与所选运年',()=>{
  const input = {date:'1990-06-15',time:'23:43',gender:'female',year:2024};
  const {rows} = hours(input);
  assert.equal(rows.length,13);
  assert.equal(new Set(rows.map(row=>row.pillars[3][1])).size,12);
  assert.equal(rows.filter(r=>r.chosen).length,1);
  const mins = clock=>Number(clock.slice(0,2))*60+Number(clock.slice(3));
  let first = 0;
  for (const row of rows) {
    assert.equal(mins(row.first),first);
    assert.ok(row.first<=row.datetime.slice(11) && row.datetime.slice(11)<=row.last);
    first = mins(row.last)+1;
  }
  assert.equal(first,1440);
  assert.equal(rows[0].pillars[2],rows.at(-1).pillars[2]);
  const last = hours({...input,dayBoundary:'zi'}).rows.at(-1);
  assert.equal(last.datetime,'1990-06-15T23:43');
  assert.notEqual(last.pillars[2],rows[0].pillars[2]);
  const ref = core.bazi({datetime:last.datetime,gender:'female',dayBoundary:'zi',flowYear:2024});
  assert.deepEqual(last.pillars,ref.calendar.pillars);
  assert.equal(last.period,ref.selected.periodColumn.pillar);
  assert.equal(last.luckStart,ref.luckStart);
});

test('立春交节拆开申时的两种年柱与月柱，精确到可录入的分钟',()=>{
  const {term,rows} = hours({date:'2024-02-04',time:'16:27'});
  assert.equal(term,'立春 16:26:53');
  const shen = rows.filter(r=>r.label==='申时');
  assert.deepEqual(shen.map(r=>[r.first,r.last,...r.pillars.slice(0,2),r.chosen]),[
    ['15:00','16:26','癸卯','乙丑',false],['16:27','16:59','甲辰','丙寅',true]
  ]);
});

test('合盘与校时拒绝无效日期、时分和排运选项',()=>{
  assert.throws(()=>hours({date:'2024-02-30'}),RangeError);
  assert.throws(()=>hours({date:'2024-02-01',time:'24:00'}),RangeError);
  assert.throws(()=>hours({date:'2024-02-01',year:1899}),RangeError);
  assert.throws(()=>pair(left,{...right,dayBoundary:'unknown'}),RangeError);
  assert.throws(()=>pair(left,{...right,gender:'unknown'}),RangeError);
});
