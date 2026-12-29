const test=require('node:test');
const assert=require('node:assert/strict');
const studio=require('./studio.js');
const {hexagrams}=require('./core.js');

test('64 × 64 种本变组合的逐爻、卦名、六次投币预览一致',()=>{
  for(const base of hexagrams)for(const changed of hexagrams){
    const moving=base.bits.flatMap((v,i)=>v!==changed.bits[i]?[i+1]:[]);
    const p=studio.preview({mode:'name',name:base.name,moving});
    assert.equal(p.base,base);
    assert.equal(p.changed,changed);
    assert.deepEqual(studio.preview({mode:'lines',lines:p.lines}),p);
    assert.deepEqual(studio.preview({mode:'coins',coins:p.lines}),p);
  }
  assert.ok(!studio.preview({mode:'coins',coins:[7]}).base);
  assert.deepEqual(studio.filterHex('离坤','乾'),[hexagrams[34]]);
  assert.deepEqual(studio.filterHex('35',''),[hexagrams[34]]);
  for(const palace of '乾兑离震巽坎艮坤')assert.equal(studio.filterHex('',palace).length,8);
});
test('二十四山分界、兼向阈值和整周归零',()=>{
  for(let i=0;i<24;i++){
    const m=studio.mountain(i*15);
    assert.equal(m.center,i*15);
    assert.equal(m.sitting,studio.mountain((i*15+180)%360).facing);
    assert.equal(studio.mountain(i*15+4.5).direct,true);
    assert.equal(studio.mountain(i*15+4.504).direct,false);
  }
  assert.equal(studio.mountain(7.5).sitting,'癸');
  assert.equal(studio.mountain(352.5).sitting,'子');
  assert.deepEqual(studio.mountain(360),studio.mountain(0));
  for(const v of ['','abc',-1,360.1])assert.throws(()=>studio.mountain(v));
});
test('六旬空亡、纳音与年月时辰切换不受设备时区影响',()=>{
  const cycle=studio.cycle();
  assert.equal(new Set(cycle.map(x=>x[0])).size,60);
  assert.deepEqual(cycle[59],['癸亥','大海水','甲寅旬','子丑']);
  assert.equal(studio.shift('2024-03-01T00:15',-120),'2024-02-29T22:15');
  assert.equal(studio.shift('2024-12-31T20:11',1440),'2025-01-01T20:11');
  assert.throws(()=>studio.shift('2100-12-31T23:15',120));
});
test('CSV 包含 BOM，转义引号、换行并保护公式前缀',()=>{
  assert.equal(studio.csv([['A,"B"',' =10','@X'],['换\n行',null]]),
    '\uFEFF"A,""B""","\' =10","\'@X"\r\n"换\n行",""');
});
