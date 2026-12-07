const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const {list,calculate} = require('./systems');
const cast=(id,datetime,params={})=>calculate(id,{datetime,...params});
const facts=result=>Object.fromEntries(result.facts.map(({label,value})=>[label,value]));
const rows=(result,title)=>result.sections.find(s=>s.title===title).rows;

test('紫微全书甲年正月初一子时锚点：寅命身、火六局、紫微酉、甲年四化',()=>{
  const a=cast('ziwei','2024-02-10T00:00');
  assert.equal(facts(a).命宫,'寅');assert.equal(facts(a).身宫,'寅');
  assert.match(a.subtitle,/火六局/);
  assert.match(a.grid.cells.find(c=>c?.lines.some(s=>s.includes('紫微'))).title,/酉$/);
  assert.deepEqual(rows(a,'生年四化').map(v=>v[0]).sort(),['廉贞化禄','破军化权','武曲化科','太阳化忌'].sort());
  assert.equal(a.grid.cells.filter(Boolean).length,12);
  assert(!a.grid.cells.some(c=>c?.title.includes('宫宫')));
});
test('紫微晚子、闰月上/下半月及层次开关',()=>{
  const score=a=>a.grid.cells.map(c=>c?.lines.join(' '));
  assert.deepEqual(score(cast('ziwei','2024-02-09T23:30')),score(cast('ziwei','2024-02-10T00:30')));
  assert.notDeepEqual(score(cast('ziwei','2023-04-10T12:30')),score(cast('ziwei','2023-04-10T12:30',{leap:'整月本月'})));
  assert.notDeepEqual(score(cast('ziwei','2024-02-10T12:30',{stars:'全部星曜'})),score(cast('ziwei','2024-02-10T12:30',{stars:'仅十四主星'})));
});
test('冬至上元甲子日甲子时，阳一局，旬首戊、天蓬休门在一宫',()=>{
  const a=cast('qimen','2024-01-01T00:00');
  assert.equal(a.title,'阳遁1局');assert.equal(facts(a).旬首,'甲子遁戊');
  assert.deepEqual(a.grid.cells.find(c=>c.highlight).lines,['值符 · 休门','天蓬','天 戊　地 戊']);
});
test('同日立春交节前后定局与年界分别切换，子初换日',()=>{
  assert.match(cast('qimen','2024-02-04T16:26').subtitle,/大寒/);
  assert.match(cast('qimen','2024-02-04T16:28').subtitle,/立春/);
  assert.equal(facts(cast('xuankong','2024-02-04T16:26')).立春年,'2023');
  assert.equal(facts(cast('xuankong','2024-02-04T16:28')).立春年,'2024');
  assert.deepEqual(cast('qimen','2023-12-31T23:00').grid,cast('qimen','2024-01-01T00:00').grid);
});
test('甲子日丑将丑时，伏吟自任依次取寅巳申；中气雨水换亥将',()=>{
  const a=cast('liuren','2024-01-01T02:00',{detail:'仅支神'});
  assert.equal(a.title,'自任课');assert.equal(a.grid.cells.filter(Boolean).length,12);
  assert.deepEqual(rows(a,'三传').map(v=>v[1]),['寅','巳','申']);
  assert.match(facts(cast('liuren','2024-02-18T12:00')).月将,/^子/);
  assert.match(facts(cast('liuren','2024-02-20T12:00')).月将,/^亥/);
});
test('《历占部》三月初五辰时落位及三数同盘',()=>{
  const a=cast('xiaoliuren','2024-04-13T08:00');
  assert.deepEqual(Object.values(facts(a)),['速喜','大安','小吉']);
  assert.deepEqual(facts(a),{月宫:'速喜',日宫:'大安',时宫:'小吉'});
  assert.equal(cast('xiaoliuren','2024-04-13T08:00',{method:'三数起课',num1:3,num2:5,num3:5}).title,a.title);
  assert.throws(()=>cast('xiaoliuren','2024-04-13T08:00',{method:'三数起课',num1:0}));
});
test('2024 甲辰年九运三碧，正月五黄；坎宅巽生气离延年',()=>{
  const a=cast('xuankong','2024-02-10T12:00');
  assert.deepEqual(Object.values(facts(a)),['2024','9运','3星','5星']);
  const b=cast('bazhai','2024-02-10T12:00',{gender:'男',sitting:'子'});
  assert.match(b.grid.cells[0].lines[0],/生气/);assert.match(b.grid.cells[1].lines[0],/延年/);
  assert.equal(facts(b).朝向,'南');
});
test('通书早晚子分列；五格单姓单名与复姓双名无虚一偏差',()=>{
  const a=cast('almanac','2024-02-10T12:00');
  assert.equal(rows(a,'十二时辰（子时分早晚）').length,13);
  assert.equal(cast('almanac','2024-02-10T12:00',{hourly:'收起'}).sections.length,1);
  const grids=(s,g)=>rows(calculate('namegrid',{surname:s,given:g}),'五格数理').map(v=>Number(v[1]));
  assert.deepEqual(grids('4','8'),[5,12,9,2,12]);
  assert.deepEqual(grids('8 3','5 6'),[11,8,11,14,22]);
  assert.throws(()=>grids('-1','2'));assert.throws(()=>grids('3','2 4 8'));
});
test('离线浏览器脚本与 Node 同盘，闰年、非法输入与日期范围',()=>{
  const tab=vm.createContext({});
  for(const f of ['vendor/lunar.js','vendor/iztro.min.js','vendor/metaphysics.js','systems.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,f),'utf-8'),tab);
  for(const s of list){
    const p={datetime:'2024-02-29T12:00'};
    assert.equal(JSON.stringify(tab.ShuSystems.calculate(s.id,p)),JSON.stringify(calculate(s.id,p)));
    assert.doesNotMatch(JSON.stringify(calculate(s.id,p)),/undefined|NaN/);
  }
  for(const d of ['2023-02-29T12:00','1900-12-31T12:00','2024-04-31T13:00','2024-12-01T24:00']) assert.throws(()=>cast('qimen',d));
});
test('万里版《大六壬金口诀实学实用全册》排例，四位与月将换法',()=>{
  const basic=cast('jinkou','2015-10-18T14:32');
  assert.equal(facts(basic).月将,'卯');
  assert.deepEqual(rows(basic,'四位').map(r=>r[1]),['丙','戊申','壬寅','午']);
  assert.equal(rows(basic,'四位')[1][2],'白虎');
  assert.equal(facts(cast('jinkou','2015-10-18T14:32',{monthRule:'中气换将'})).月将,'辰');
  const example=cast('jinkou','2016-07-13T13:34');
  assert.deepEqual(rows(example,'四位').map(r=>r[1]),['甲','丙申','癸巳','午']);
});
test('太乙《集成》天启四年整盘：360 年后同局、两算与四将',()=>{
  const a=cast('taiyi','1984-02-28T12:00');  // 1624 + 360
  assert.equal(a.title,'壬子元 · 阳遁13局');
  assert.deepEqual(facts(a),{积年:'10155901',周余:'301',太乙:'兑6宫 · 理天',计神:'寅'});
  assert.deepEqual(rows(a,'主客算与将位'),[['天目','大炅（巽）'],['始击','太阳（辰）'],['主算','18','坎8宫 / 震4宫'],['客算','19','巽9宫 / 坤7宫']]);
  const b=cast('taiyi','1948-07-01T12:00');  // 万历戊子 + 360
  assert.equal(facts(b).太乙,'乾1宫 · 理天');
  assert.deepEqual(rows(b,'主客算与将位').slice(2),[['主算','24','震4宫 / 离2宫'],['客算','25','杜塞 / 杜塞']]);
});
test('2057 近午夜朔差异只拦截紫微，保护跨午夜的晚子时',()=>{
  for(const d of ['2057-09-27T23:00','2057-09-28T00:00','2057-10-27T22:59'])
    assert.throws(()=>cast('ziwei',d),/主历法为.*紫微历法为/);
  assert.doesNotThrow(()=>cast('ziwei','2057-09-27T22:59'));
  assert.doesNotThrow(()=>cast('ziwei','2057-10-27T23:00'));
  assert.doesNotThrow(()=>cast('ziwei','2057-10-28T00:00'));
  for(const entry of list.filter(v=>v.id!=='ziwei'))assert.doesNotThrow(()=>cast(entry.id,'2057-09-28T12:00'));
});
test('沈氏下卦：二运乾山巽向、七运卯山酉向，以及八运子山午向整盘',()=>{
  const house=(housePeriod,houseSitting)=>cast('xuankong','2024-02-10T00:00',{period:'宅命下卦',housePeriod,houseSitting});
  const two=house('2','乾');
  assert.deepEqual(rows(two,'三盘入中'),[['运盘','2入中','洛书顺飞'],['山盘','3入中','取卯，逆飞'],['向盘','1入中','取子，逆飞']]);
  assert.equal(two.grid.cells[8].stars.mountain,2);
  assert.equal(two.grid.cells[0].stars.facing,2);
  const seven=house('7','卯');assert.equal(seven.grid.cells[5].stars.facing,7);
  assert.deepEqual(rows(seven,'三盘入中').slice(1),[['山盘','5入中','取酉，逆飞'],['向盘','9入中','取午，逆飞']]);
  const eight=house('8','子');
  assert.deepEqual(eight.grid.cells.map(c=>[c.stars.mountain,c.stars.facing,c.stars.period]),[[3,4,7],[8,8,3],[1,6,5],[2,5,6],[4,3,8],[6,1,1],[7,9,2],[9,7,4],[5,2,9]]);
  assert.equal(facts(eight)['山向格局'],'双星到向');
});
test('全部 216 下卦逐宫为排列，反坐向山向盘互换，叠时星不改宅命盘',()=>{
  const circle=[...'子癸丑艮寅甲卯乙辰巽巳丙午丁未坤申庚酉辛戌乾亥壬'];
  const make=(i,m,overlay)=>cast('xuankong','2024-02-10T12:00',{period:'宅命下卦',housePeriod:String(i),houseSitting:m,overlay});
  for(let period=1;period<=9;period++){
    const boards=circle.map(m=>make(period,m).grid.cells.map(c=>c.stars));
    for(let i=0;i<24;i++){
      const a=boards[i],reverse=boards[(i+12)%24];
      for(const field of ['period','mountain','facing'])assert.deepEqual(a.map(s=>s[field]).sort(),[1,2,3,4,5,6,7,8,9]);
      assert.deepEqual(a.map(s=>s.mountain),reverse.map(s=>s.facing));
      assert.deepEqual(a.map(s=>s.facing),reverse.map(s=>s.mountain));
    }
  }
  const first=make(8,'子'),overlay=make(8,'子','叠加流年流月');
  assert.deepEqual(overlay.grid.cells.map(c=>{const {year,month,...three}=c.stars;return three;}),first.grid.cells.map(c=>c.stars));
  assert.deepEqual(overlay.grid.cells[4].stars,{mountain:4,facing:3,period:8,year:3,month:5});
});
test('紫微大限与流年十二宫同格，对应岁支、起限和逐星四化',()=>{
  const overlay=targetYear=>cast('ziwei','2024-02-10T00:00',{limit:'大限流年叠盘',targetYear});
  const a=overlay(2029);
  assert.equal(facts(a)['流年命宫'],'酉');assert.equal(facts(a)['大限命宫'],'寅');
  assert.match(a.subtitle,/己酉 · 6虚岁/);
  const cells=a.grid.cells.filter(Boolean);
  assert.equal(cells.find(c=>c.scopes.yearly==='命宫').title.slice(-1),'酉');
  assert.equal(cells.find(c=>c.scopes.decadal==='命宫').title.slice(-1),'寅');
  assert.equal(new Set(cells.map(c=>c.scopes.yearly)).size,12);
  assert.deepEqual(rows(a,'流年四化 · 己干').map(r=>r[0]),['武曲化禄','贪狼化权','天梁化科','文曲化忌']);
  assert.deepEqual(rows(a,'大限四化 · 丙干').map(r=>r[0]),['天同化禄','天机化权','文昌化科','廉贞化忌']);
  assert(facts(overlay(2028))['童限命宫']);
  assert.throws(()=>overlay(2023),/早于出生/);assert.throws(()=>overlay(''),/整数/);
});
test('2024-02 天文台月历独立对照：闰年、公农历春节及交节民用日期',()=>{
  const a=cast('almanac','2024-02-10T12:00',{calendarView:'整月对照'});
  assert.deepEqual(a.grid.weekdays,[...'一二三四五六日']);assert.equal(a.grid.cells.length,35);
  const days=a.grid.cells.filter(Boolean);
  assert.equal(a.grid.cells[3].date,'2024-02-01');assert.equal(days.length,29);
  assert.equal(days[9].lines[0],'正月');assert(days[9].highlight);
  assert.deepEqual(rows(a,'本月节气（民用日期）'),[['立春','2024-02-04'],['雨水','2024-02-19']]);
  assert.equal(cast('almanac','2023-02-01T00:00',{calendarView:'整月对照'}).grid.cells.filter(Boolean).length,28);
});
test('奇门大六壬邻时按真实日期重排，子时跨年、交节、范围溢出',()=>{
  const spring=rows(cast('qimen','2024-02-04T15:30',{adjacent:'前后时辰对照'}),'前后时辰对照');
  assert.deepEqual(spring.map(r=>r[5].split(' · ')[0]),['大寒','大寒','立春']);
  const rain=rows(cast('liuren','2024-02-19T11:00',{adjacent:'前后时辰对照'}),'前后时辰对照');
  assert.deepEqual(rain.map(r=>r[5]),['月将 子','月将 子','月将 亥']);
  for(const id of ['qimen','liuren']){
    const samples=['2023-12-31T22:30','2024-01-01T00:30','2024-01-01T02:30'];
    const a=cast(id,samples[1],{adjacent:'前后时辰对照'});
    const compared=rows(a,'前后时辰对照');
    for(let i=0;i<3;i++){
      const isolated=cast(id,samples[i]);assert.equal(compared[i][1],samples[i].replace('T',' '));
      assert.equal(compared[i][3],isolated.title);
      if(id==='liuren')assert.equal(compared[i][4],rows(isolated,'三传').map(r=>r[1][0]).join(' → '));
    }
    assert.equal(rows(cast(id,'1901-01-01T00:00',{adjacent:'前后时辰对照'}),'前后时辰对照')[0][1],'超出支持日期');
  }
});
