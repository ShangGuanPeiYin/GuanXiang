'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('./core.js');
const dt = {datetime:'2024-02-10T12:00'};

test('香港天文台 2024 立春与春节、2023 闰二月', () => {
  assert.deepEqual(core.calendar({datetime:'2024-02-04T16:26'}).pillars.slice(0,2), ['癸卯','乙丑']);
  assert.deepEqual(core.calendar({datetime:'2024-02-04T16:27'}).pillars.slice(0,2), ['甲辰','丙寅']);
  assert.equal(core.calendar(dt).lunarText, '甲辰年正月初一');
  const leap = core.calendar({datetime:'2023-03-22T00:00'});
  assert.deepEqual([leap.lunarMonth,leap.lunarDay], [-2,1]);
});
test('八字换日、起运顺逆、藏干十神、大运流年', () => {
  const date = {datetime:'2024-02-10T23:05'};
  assert.equal(core.calendar({...date, dayBoundary:'midnight'}).pillars[2],'甲辰');
  assert.equal(core.calendar({...date, dayBoundary:'zi'}).pillars[2],'乙巳');
  const yangM = core.bazi({...dt, gender:'male'});
  assert.deepEqual(yangM.calendar.pillars, ['甲辰','丙寅','甲辰','庚午']);
  assert.equal(yangM.columns[1].stemGod, '食神');
  assert.deepEqual(yangM.columns[2].hidden.map(x => x.stem), ['戊','乙','癸']);
  assert.equal(Object.values(yangM.elementCounts).reduce((a,b) => a+b), 8);
  assert.deepEqual([yangM.direction, yangM.luck[0].pillar], ['顺行','丁卯']);
  assert.equal(yangM.luck.length,8);
  assert.equal(yangM.luck[0].years.length,10);
  const yangF = core.bazi({...dt,gender:'female'});
  assert.deepEqual([yangF.direction, yangF.luck[0].pillar], ['逆行','乙丑']);
});
test('增删卜易：泽天夬之天风姤，变爻仍依本卦宫取六亲', () => {
  const result = core.liuyao({...dt, name:'泽天夬', changedName:'天风姤'});
  assert.deepEqual(result.rows.filter(r => r.moving).map(r => r.position), [1,6]);
  assert.deepEqual(result.rows.map(r => r.relation + r.branch), ['妻财子','官鬼寅','兄弟辰','妻财亥','子孙酉','兄弟未']);
  assert.deepEqual(result.rows.map(r => r.changed.relation + r.changed.branch), ['兄弟丑','妻财亥','子孙酉','父母午','子孙申','兄弟戌']);
  assert.equal(result.base.world,5);
  assert.equal(result.base.response,2);
});
test('伏神和神煞开关独立于六神、爻象', () => {
  const args = {...dt,name:'天风姤'};
  const partial = core.liuyao(args);
  assert.deepEqual(partial.rows.filter(r=>r.hidden).map(r=>r.hidden.relation + r.hidden.branch), ['妻财寅']);
  assert.deepEqual(partial.rows.map(r=>r.spirit), ['青龙','朱雀','勾陈','螣蛇','白虎','玄武']);
  assert.equal(core.liuyao({...args,hidden:'all'}).rows.filter(r=>r.hidden).length,6);
  const simple = core.liuyao({...args,hidden:'none',showSpirits:false});
  assert.equal(simple.rows.filter(r=>r.hidden).length,0);
  assert.equal(simple.spirits.length,0);
  assert.equal(partial.spirits.find(s=>s.name==='驿马').value,'寅');
  assert.equal(partial.calendar.voidBranches,'寅卯');
});
test('八宫六十四卦、全部 4096 种本变组合与手录编码对应', () => {
  assert.equal(core.hexagrams.length,64);
  assert.equal(new Set(core.hexagrams.map(h=>h.mask)).size,64);
  for (const base of core.hexagrams) {
    assert.equal(core.hexagrams.filter(h=>h.palace===base.palace).length,8);
    assert.equal(Math.abs(base.world-base.response),3);
    for (const changed of core.hexagrams) {
      const values = base.bits.map((v,i) => v === changed.bits[i] ? (v ? 7 : 8) : (v ? 9 : 6));
      const fromNames = core.liuyao({...dt,name:base.name,changedName:changed.name});
      const fromLines = core.liuyao({...dt,lines:values});
      assert.deepEqual(fromNames.rows.map(r=>r.value),values);
      assert.equal(fromLines.base,base);
      assert.equal(fromLines.changed,changed);
    }
  }
});
test('梅花易数卷一：观梅占、牡丹占、报数整除', () => {
  const plum = core.meihua({datetime:'2025-01-16T15:10',method:'time'});
  assert.deepEqual([plum.base.name,plum.moving,plum.mutual.name,plum.changed.name,plum.relationship], ['泽火革',1,'天风姤','泽山咸','用克体']);
  const peony = core.meihua({datetime:'2025-04-13T05:30',method:'time'});
  assert.deepEqual([peony.base.name,peony.moving,peony.mutual.name,peony.changed.name], ['天风姤',5,'乾为天','火风鼎']);
  const last = core.meihua({...dt,method:'numbers',a:8,b:16});
  assert.deepEqual([last.base.name,last.moving,last.changed.name],['坤为地',6,'山地剥']);
});
test('输入边界和掷币', () => {
  for (const datetime of ['1899-12-31T00:00','2101-01-01T00:00','2023-02-29T00:00','2024-02-31T00:00','2024-01-11T24:00']) {
    assert.throws(()=>core.calendar({datetime}),RangeError);
  }
  for(const datetime of ['1900-01-01T00:00','2100-12-31T23:59']) assert.equal(core.calendar({datetime}).pillars.length,4);
  assert.throws(()=>core.liuyao({...dt,lines:[1,0,1,0,1,0]}),RangeError);
  assert.throws(()=>core.meihua({...dt,method:'numbers',a:0,b:-1}),RangeError);
  assert.ok(core.castCoins().length===6 && core.castCoins().every(v=>[6,7,8,9].includes(v)));
});
test('寅月申破、甲辰日寅卯空，用神包括伏藏和变爻',()=>{
  const r=core.liuyao({...dt,name:'天风姤',changedName:'乾为天',focusRelation:'妻财'});
  assert.equal(r.calendar.monthBuild,'寅');assert.equal(r.calendar.monthBreak,'申');
  assert.ok(r.rows[4].isMonthBreak);
  assert.ok(r.rows[1].hidden.isFocus && r.rows[1].hidden.isVoid);
  assert.ok(r.rows[1].changed.isVoid && r.rows[1].changed.isFocus);
  assert.throws(()=>core.liuyao({...dt,name:'乾为天',focusRelation:'吉神'}));
});
test('八字选流年十二节月：寅至丑、交节首尾连续、节月十神以出生时日主推算',()=>{
  const r=core.bazi({...dt,flowYear:2024});
  assert.deepEqual([r.flow.pillar,r.flow.stemGod],['甲辰','比肩']);
  assert.deepEqual(r.flow.monthRows.map(m=>m.pillar),['丙寅','丁卯','戊辰','己巳','庚午','辛未','壬申','癸酉','甲戌','乙亥','丙子','丁丑']);
  assert.equal(r.flow.monthRows[0].stemGod,'食神');
  assert.match(r.flow.monthRows[0].starts,/^2024-02-04 16:26/);
  assert.match(r.flow.monthRows[11].ends,/^2025-02-03/);
  for(let i=1;i<12;i++)assert.equal(r.flow.monthRows[i-1].ends,r.flow.monthRows[i].starts);
  assert.throws(()=>core.bazi({...dt,flowYear:2101}),RangeError);
});
test('梅花三数、自定上下卦和动爻、六十四卦错综运算',()=>{
  const a=core.meihua({...dt,method:'three',a:2,b:3,c:7});
  const b=core.meihua({...dt,method:'trigrams',upper:'兑',lower:'离',moving:1});
  assert.deepEqual([a.base.name,a.moving,a.changed.name],['泽火革',1,'泽山咸']);assert.equal(a.changed,b.changed);
  for(const h of core.hexagrams){
    const m=core.meihua({...dt,method:'trigrams',upper:h.upper,lower:h.lower,moving:6});
    assert.deepEqual(m.inverse.bits,h.bits.map(bit=>1-bit));assert.deepEqual(m.reversed.bits,h.bits.slice().reverse());
  }
  assert.throws(()=>core.meihua({...dt,method:'trigrams',upper:'乾兑',lower:'离',moving:1}),RangeError);
});

test('原局、流年及大运逐柱对齐：星运看日干，自坐看本柱干',()=>{
  const r=core.bazi({...dt,gender:'male',flowYear:2032});
  assert.deepEqual(r.columns.map(c=>[c.pillar,c.stage,c.selfStage]),[
    ['甲辰','衰','衰'],['丙寅','临官','长生'],['甲辰','衰','衰'],['庚午','死','沐浴']]);
  const year=r.selected.column,period=r.selected.periodColumn;
  assert.deepEqual([year.pillar,year.stemGod,year.stage,year.selfStage,year.nayin,year.voidBranches],['壬子','偏印','沐浴','帝旺','桑柘木','寅卯']);
  assert.deepEqual(year.hidden,[{stem:'癸',god:'正印'}]);
  assert.deepEqual([period.pillar,period.stemGod,period.stage,period.selfStage,period.nayin,period.voidBranches],['丁卯','伤官','帝旺','病','炉中火','戌亥']);
  assert.deepEqual(period.hidden,[{stem:'乙',god:'劫财'}]);
  assert.deepEqual([r.selected.status,r.selected.periodIndex,r.selected.age,r.luckStart],['inLuck',0,9,'2032-02-01 08:00:00']);
  assert.match(r.selected.boundaryNote,/交运年份/);
  assert.deepEqual(core.bazi({...dt,flowYear:2045}).columns,r.columns);
});

test('十日主 × 十二支长生完整顺逆循环，换日后的岁运十神与新日干一致',()=>{
  const origins='亥午寅酉寅酉巳子申卯', branches='子丑寅卯辰巳午未申酉戌亥';
  const names=['长生','沐浴','冠带','临官','帝旺','衰','病','死','墓','绝','胎','养'];
  const stems='甲乙丙丁戊己庚辛壬癸';
  for(let d=0;d<10;d++)for(let g=0;g<12;g++){
    const r=core.bazi({datetime:'2024-02-'+String(10+d)+'T12:00',flowYear:2032+g});
    assert.equal(r.columns[2].stem,stems[d]);
    const i=branches.indexOf(r.selected.column.branch),expected=(i-branches.indexOf(origins[d]))*(d%2?-1:1);
    assert.equal(r.selected.column.stage,names[(expected+24)%12]);
  }
  const late={datetime:'2024-02-10T23:05',flowYear:2032};
  const a=core.bazi({...late,dayBoundary:'midnight'}),b=core.bazi({...late,dayBoundary:'zi'});
  assert.deepEqual([a.columns[2].stem,b.columns[2].stem],['甲','乙']);
  assert.deepEqual([a.selected.column.stemGod,b.selected.column.stemGod],['偏印','正印']);
  assert.equal(a.selected.column.selfStage,b.selected.column.selfStage);
});

test('时柱小运按虚岁顺逆、立春年前后、首末步与表外均无伪大运',()=>{
  const birth='2024-02-10T00:00';
  const from=(gender,year)=>core.bazi({datetime:birth,gender,flowYear:year});
  assert.equal(from('male',2024).calendar.pillars[3],'甲子');
  assert.deepEqual([from('male',2024).selected.smallPillar,from('male',2025).selected.smallPillar],['乙丑','丙寅']);
  assert.deepEqual([from('female',2024).selected.smallPillar,from('female',2025).selected.smallPillar],['癸亥','壬戌']);
  const b=from('male',2023);assert.deepEqual([b.selected.status,b.selected.periodIndex,b.selected.periodColumn,b.selected.age,b.selected.smallPillar],['beforeBirth',-1,null,null,null]);
  const pre=from('male',2024);assert.deepEqual([pre.selected.status,pre.selected.periodColumn],['preLuck',null]);
  for(const p of from('male',2024).luck){
    for(const y of p.years){
      if(y.year>2100)continue;
      const s=from('male',y.year).selected;
      assert.deepEqual([s.periodColumn.pillar,s.column.pillar,s.age,s.smallPillar],[p.pillar,y.pillar,y.age,y.smallPillar]);
    }
  }
  const early=core.bazi({datetime:'1900-01-01T00:00',flowYear:1900}),last=early.luck.at(-1);
  assert.equal(core.bazi({datetime:'1900-01-01T00:00',flowYear:last.endYear}).selected.periodIndex,7);
  const after=core.bazi({datetime:'1900-01-01T00:00',flowYear:last.endYear+1}).selected;
  assert.deepEqual([after.status,after.periodColumn,after.periodIndex],['afterTable',null,-1]);
  assert.equal(core.bazi({datetime:'2100-12-31T23:59',flowYear:2100}).flow.monthRows.length,12);
});
