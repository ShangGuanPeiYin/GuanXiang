const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const core=require('./core');
const systems=require('./systems');
const gx=require('./insights');
const when='2024-02-10T12:00';
const cast=(id,input={})=>systems.calculate(id,{datetime:when,...input});
const six=(name,changedName)=>core.liuyao({datetime:when,name,changedName});
const plain=s=>s.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();

test('各门研读在浏览器与 Node 输出相同，不更改原盘，不依赖联网',()=>{
  const context=vm.createContext({});
  for(const file of ['vendor/lunar.js','spirits.js','core.js','insights.js']){
    vm.runInContext(fs.readFileSync(path.join(__dirname,file),'utf8'),context);
  }
  const draft={datetime:when,baziView:'flow',flowYear:2032,name:'火地晋',moving:[2,4,5]};
  for(const id of ['liuyao','bazi','meihua',...systems.list.map(s=>s.id)]){
    const r=core[id]?core[id](draft):cast(id,draft);
    const before=JSON.stringify(r);
    const html=gx.render(id,r,draft);
    assert.match(html,/<details><summary>/,id);
    assert.match(html,/<table aria-label=/,id);
    assert.doesNotMatch(html,/undefined|NaN|null|<script/i,id);
    assert.equal(html,context.GXInsights.render(id,r,draft),id);
    assert.equal(JSON.stringify(r),before,id);
  }
  assert.equal(gx.render('__proto__',{},{}),'');
});

test('卦变互错综逐位核对六十四卦，错综各自为对合',()=>{
  for(const h of core.hexagrams){
    const [mutual,inverse,reversed]=gx.relatives(h);
    assert.deepEqual(mutual.bits,[...h.bits.slice(1,4),...h.bits.slice(2,5)]);
    assert.deepEqual(inverse.bits,h.bits.map(x=>1-x));
    assert.deepEqual(reversed.bits,h.bits.slice().reverse());
    assert.equal(gx.relatives(inverse)[1],h);
    assert.equal(gx.relatives(reversed)[2],h);
  }
  assert.deepEqual(gx.relatives(six(35).base).map(v=>v.name),['水山蹇','水天需','地火明夷']);
});

test('六爻静卦不标伏吟，动卦逐半查反伏与六合，进退取方向',()=>{
  assert.deepEqual(gx.trigramChanges(six(1).rows),['本卦六冲']);
  assert.deepEqual(gx.trigramChanges(six(1,12).rows),['本卦六冲','变卦六合']);
  assert.ok(gx.trigramChanges(six(1,34).rows).includes('外卦伏吟'));
  assert.ok(gx.trigramChanges(six(2,9).rows).includes('外卦反吟'));
  assert.match(gx.movement(six(1,45).rows[5]),/化退/);
  assert.match(gx.movement(six(45,1).rows[5]),/化进/);
  assert.match(gx.movement(six(1,44).rows[0]),/回头合、回头克/);
  const rendered=plain(gx.render('liuyao',six(35,59),{focusRelation:'子孙'}));
  assert.match(rendered,/用神 子孙 水 休 伏于初爻子/);
  assert.match(rendered,/原神 兄弟 金 囚 四爻酉动/);
  assert.match(rendered,/忌神 父母 土 死/);
  assert.match(rendered,/仇神 官鬼 火 相/);
  assert.match(rendered,/飞克伏/);
});

test('八字合冲刑害破、三合三会并列，不以缺支或重复支补局',()=>{
  const patterns=(...args)=>gx.pillarPatterns(args.map((p,i)=>({pillar:p,branch:p[1],label:'年月日时'[i]}))).map(row=>row[0]);
  const group=patterns('甲申','己丑','丙子','壬辰');
  for(const rule of ['地支六合','天干五合','天干相冲','地支六破','三合'])assert.ok(group.includes(rule),rule);
  assert.ok(patterns('丙寅','乙卯','甲辰').includes('三会'));
  assert.ok(!patterns('甲申','己丑','丙子','戊子').includes('三合'));
  assert.ok(!patterns('丙寅','甲申').includes('三刑齐全'));
  const punish=patterns('丙寅','乙巳','甲申','庚寅');
  for(const rule of ['三刑齐全','地支相刑','地支六冲','地支六害','地支六合'])assert.ok(punish.includes(rule),rule);
  assert.ok(!punish.includes('地支自刑'));
  assert.ok(patterns('丙辰','甲辰').includes('地支自刑'));
});

test('月令旺衰、日干藏支、岁运开关和换日规则同步',()=>{
  const a=core.bazi({datetime:when,flowYear:2046});
  const natal=plain(gx.render('bazi',a));
  assert.match(natal,/寅月 · 甲木旺/);
  assert.match(natal,/胎息 己酉 大驿土/);
  assert.match(natal,/年辰藏乙、月寅藏甲、日辰藏乙/);
  assert.doesNotMatch(natal,/2046 年/);
  const pro=plain(gx.render('bazi',a,{baziView:'flow'}));
  assert.match(pro,/2046 年/);
  const late=dayBoundary=>plain(gx.render('bazi',core.bazi({datetime:'2024-02-10T23:30',dayBoundary})));
  assert.match(late('midnight'),/胎息 己酉/);
  assert.match(late('zi'),/胎息 庚申/);
});

test('紫微命宫三合对照、空宫借星、宫干飞化不受星曜显示过滤影响',()=>{
  const a=cast('ziwei',{stars:'仅十四主星'});
  const s=plain(gx.render('ziwei',a));
  assert.match(s,/命宫（申） 太阳、巨门 官禄宫（子） 财帛宫（辰） 迁移宫（寅）/);
  assert.match(s,/迁移宫（寅） 无主星 夫妻宫（午） 福德宫（戌） 命宫（申） 太阳、巨门/);
  assert.match(s,/甲 · 福德宫 廉贞 → 疾厄宫 破军 → 疾厄宫 武曲 → 兄弟宫 太阳 → 命宫/);
  assert.doesNotMatch(s,/未定位/);
  assert.deepEqual(a.analysis,cast('ziwei',{stars:'全部星曜'}).analysis);
});

test('奇门星门按宫、月分取，六壬下贼上与上克下按课位区分',()=>{
  const q=plain(gx.render('qimen',cast('qimen')));
  assert.match(q,/坎一宫水 景门火相 门制 天冲木旺 宫生星/);
  assert.match(q,/巽四宫木 开门金囚 门迫/);
  assert.match(plain(gx.render('qimen',cast('qimen',{datetime:'2024-01-01T00:00'}))),/8 宫同干/);
  const liu=plain(gx.render('liuren',cast('liuren',{detail:'仅支神'})));
  assert.match(liu,/一课 申金 甲木 上克下/);
  assert.match(liu,/二课 寅木 申金 下克上 下贼上/);
  assert.match(liu,/初传 寅木 申金 地克传/);
});

test('三数掌诀、五格补一、太乙逐宫加算和金口诀四位交互',()=>{
  const x=cast('xiaoliuren',{method:'三数起课',num1:3,num2:5,num3:5});
  assert.match(plain(gx.render('xiaoliuren',x)),/小吉 三数 5 3 5/);
  const single=plain(gx.render('namegrid',cast('namegrid',{surname:'4',given:'8'})));
  assert.match(single,/外格 1 ＋ 1 2 阴木/);
  const double=plain(gx.render('namegrid',cast('namegrid',{surname:'8 3',given:'5 6'})));
  assert.match(double,/外格 8 ＋ 6 14 阴火/);
  const a=cast('taiyi',{datetime:'1984-02-28T12:00'});
  assert.match(plain(gx.render('taiyi',a)),/主 18 · 客 19/);
  for(const {route,value} of Object.values(a.analysis))assert.equal(route.reduce((acc,v)=>acc+v[1],0),value);
  assert.match(plain(gx.render('jinkou',cast('jinkou'))),/人元与贵神 庚阳金 丙寅阳木 人元克贵神/);
});

test('玄空宅向五层与年月两层，宅命同向，逐时宜忌和方位',()=>{
  const house=cast('xuankong',{period:'宅命下卦',overlay:'叠加流年流月'});
  assert.match(plain(gx.render('xuankong',house)),/5 层对照/);
  assert.match(plain(gx.render('xuankong',cast('xuankong'))),/流年流月合十 4＋6/);
  assert.match(plain(gx.render('bazhai',cast('bazhai'))),/巽 · 东南 生气 延年 同吉/);
  const calendar=plain(gx.render('almanac',cast('almanac',{calendarView:'整月对照'}),{datetime:when}));
  assert.match(calendar,/财神 东北 正东/);
  assert.match(calendar,/00:00–00:59 甲子/);
  assert.match(calendar,/23:00–23:59 丙子/);
});

test('展示层对用户输入和表格值转义',()=>{
  const a=six(35,59);
  a.rows[1].role='<img src=x onerror=alert(1)>';
  const s=gx.render('liuyao',a,{focusRelation:'<script>x</script>'});
  assert.doesNotMatch(s,/<img|<script/);
  assert.match(s,/&lt;img/);
});

test('《周易》按通行卦序核对 64 卦、384 爻及用九用六，变卦反查卦辞',()=>{
  const {createHash}=require('node:crypto');
  const rows=(part,title)=>Array.from(part.split('<table aria-label="'+title+'">')[1].split('</table>')[0]
    .matchAll(/<th scope="row">([^<]+)<\/th><td>([^<]+)<\/td>/g),m=>m.slice(1));
  const all=core.hexagrams.map(h=>{
    const inverse=gx.relatives(h)[1],r=six(h.name,inverse.name);
    const html=gx.render('liuyao',r);
    const judgments=rows(html,'本变卦辞'),lines=rows(html,'本卦动爻经文');
    assert.equal(judgments.length,2);
    assert.equal(judgments[0][0],'本卦 · '+h.name);
    assert.equal(judgments[1][0],'变卦 · '+inverse.name);
    assert.equal(lines.length,h.number<=2?7:6);
    return {name:h.name,base:judgments[0][1],other:judgments[1][1],inverse:inverse.number,lines};
  });
  for(const record of all)assert.equal(record.other,all[record.inverse-1].base);
  // Independent text fingerprint from Kanripo KR1a0001 / 8284adbf, TLS 001–064.
  // In each source file verify the lower & upper trigrams; take its judgment,
  // then source line labels + text in reading order. Disregard punctuation.
  const corpus=all.map(v=>(v.name+v.base+v.lines.flat().join('')).replace(/[，。？、：；「」]/g,'')).join('\n');
  assert.equal(createHash('sha256').update(corpus).digest('hex'),'4944a776cbf0863c9a5304d5f55ff22b83c978a644c142fb36438414023d7002');
});

test('古文静卦取一条卦辞，动爻按从下到上对应本卦，梅花取单爻',()=>{
  const stationary=gx.render('liuyao',six(1));
  assert.match(stationary,/本卦无动爻/);
  assert.doesNotMatch(stationary,/本卦动爻经文|潜龙勿用|用九<\/th>/);
  const shifted=plain(gx.render('liuyao',six(35,59)));
  assert.match(shifted,/火地晋 康侯用锡马蕃庶，昼日三接。 变卦 · 风水涣 亨。王假有庙，利涉大川，利贞。/);
  assert.match(shifted,/六二 晋如，愁如.*九四 晋如鼫鼠，贞厉。 六五 悔亡，失得勿恤/);
  const plum=plain(gx.render('meihua',core.meihua({datetime:when,method:'trigrams',upper:'乾',lower:'乾',moving:5})));
  assert.match(plum,/九五 飞龙在天，利见大人。/);
  assert.doesNotMatch(plum,/潜龙勿用|亢龙|见群龙/);
});
