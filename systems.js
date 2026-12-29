/* Offline chart adapters. Each view is made from structured data, never HTML. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./vendor/lunar.js'), require('./vendor/iztro.min.js'), require('./vendor/metaphysics.js'));
  } else {
    root.ShuSystems = factory(root, root.iztro, root.MetaphysicsCharts);
  }
})(globalThis, function (calendar, iztro, engine) {
  'use strict';
  const branches = [...'子丑寅卯辰巳午未申酉戌亥'];
  const square = [4, 9, 2, 3, 5, 7, 8, 1, 6];
  const ring = ['巳','午','未','申','辰',null,null,'酉','卯',null,null,'戌','寅','丑','子','亥'];
  const elements = {Wood:'木',Fire:'火',Earth:'土',Metal:'金',Water:'水'};
  const fact = (label,value) => ({label,value:String(value)});
  const section = (title,rows) => ({title, rows});
  const cell = (title,lines,highlight=false) => ({title,lines:lines.filter(Boolean),highlight});
  const grid9 = byPalace => ({columns:3,cells:square.map(byPalace)});
  const grid12 = byBranch => ({columns:4,cells:ring.map(b => b ? byBranch(b) : null)});
  const select = (key,label,options) => ({
    key,label,type:'select',default:options[0],options:options.map(value=>({value,label:value}))
  });
  const gender = select('gender','性别',['男','女']);
  const adjacent=select('adjacent','邻时对照',['仅当前时辰','前后时辰对照']);
  const list = [
    {id:'ziwei',name:'紫微斗数',description:'命身十二宫 · 星曜四化',fields:[gender,select('stars','星曜层次',['主星与辅曜','仅十四主星','全部星曜']),select('leap','闰月取法',['十五日分界','整月本月']),select('limit','限运显示',['大限','大限与小限','大限流年叠盘']),{key:'targetYear',label:'目标流年（农历年号）',type:'number',min:1901,max:2099,default:new Date().getFullYear()}]},
    {id:'qimen',name:'奇门遁甲',description:'时家拆补 · 转盘九宫',fields:[select('marks','宫位注记',['显示空马刑墓','仅星门神仪']),adjacent]},
    {id:'liuren',name:'大六壬',description:'天地盘 · 四课三传',fields:[select('detail','课传注记',['天将六亲与遁干','仅支神']),adjacent]},
    {id:'taiyi',name:'太乙岁计',description:'岁计阳遁 · 主客算将',fields:[select('boundary','岁界',['正月初一换岁','立春换岁'])]},
    {id:'jinkou',name:'金口诀',description:'地分立课 · 四位神将',fields:[select('earth','占事地分',[...'午未申酉戌亥子丑寅卯辰巳']),select('monthRule','月将法',['月建六合','中气换将']),select('dayRule','昼夜贵人',['巳至戌为昼','卯至申为昼'])]},
    {id:'xiaoliuren',name:'小六壬',description:'掌诀顺数 · 月日时三宫',fields:[select('method','起课法',['农历月日时','三数起课']),...[1,2,3].map((n)=>({key:'num'+n,label:['第一数','第二数','第三数'][n-1],type:'number',min:1,max:999999,default:[3,5,5][n-1]}))]},
    {id:'xuankong',name:'玄空飞星',description:'三元九运 · 年月紫白',fields:[select('period','飞星层',['流年与流月','流年','流月','当运运盘','宅命下卦']),select('housePeriod','宅运',['9','8','7','6','5','4','3','2','1']),select('houseSitting','正向坐山',[...'子癸丑艮寅甲卯乙辰巽巳丙午丁未坤申庚酉辛戌乾亥壬']),select('overlay','时星叠加',['不叠时星','叠加流年流月'])]},
    {id:'bazhai',name:'八宅风水',description:'命卦宅卦 · 大游年',fields:[gender,select('sitting','宅坐山（非朝向）',[...'子癸丑艮寅甲卯乙辰巽巳丙午丁未坤申庚酉辛戌乾亥壬'])]},
    {id:'almanac',name:'择日通书',description:'建除值神 · 十二时辰',fields:[select('calendarView','通书视图',['当日详盘','整月对照']),select('hourly','时辰详表',['显示','收起'])]},
    {id:'namegrid',name:'姓名五格',description:'逐字笔画 · 五格三才',fields:[{key:'surname',label:'姓的逐字笔画（空格分隔）',type:'text',default:'4'},{key:'given',label:'名的逐字笔画（空格分隔）',type:'text',default:'8 12'}]}
  ];
  function parseTime(value) {
    const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::00)?$/.exec(value || '');
    if (!m) throw new Error('请输入完整的公历日期和时间，精确到分钟');
    const [year,month,day,hour,minute] = m.slice(1).map(Number);
    if (year<1901 || year>2099 || month<1 || month>12 || day<1 || day>new Date(Date.UTC(year,month,0)).getUTCDate() || hour>23 || minute>59)
      throw new Error('日期或时间无效，支持 1901 至 2099 年');
    return {year,month,day,hour,minute};
  }
  const getLunar = t => calendar.Solar.fromYmdHms(t.year,t.month,t.day,t.hour,t.minute,0).getLunar();
  function ziwei(t,p) {
    const hourIndex = Math.floor((t.hour+1)/2);
    const a = iztro.astro.bySolar([t.year,t.month,t.day].join('-'),hourIndex,p.gender,p.leap==='十五日分界','zh-CN');
    // The native iztro calendar can disagree with the main calendar near an astronomical midnight.
    // Compare the effective lunar day before exposing or saving any palace data.
    const solar=calendar.Solar.fromYmd(t.year,t.month,t.day);
    const effective=(hourIndex===12 ? solar.next(1) : solar).getLunar();
    const raw=a.rawDates.lunarDate;
    const commonDate=[effective.getYear(),effective.getMonth(),effective.getDay()];
    const starDate=[raw.lunarYear,raw.isLeap?-raw.lunarMonth:raw.lunarMonth,raw.lunarDay];
    if(commonDate.some((part,i)=>part!==starDate[i])){
      const describe=([year,month,day])=>year+'年'+(month<0?'闰':'')+Math.abs(month)+'月'+day+'日';
      throw new Error('两套历法在该时刻的农历日期不同，紫微盘暂停生成。主历法为'+describe(commonDate)+'，紫微历法为'+describe(starDate)+'。请按权威历表核对出生日期。');
    }
    const starText = s => s.name+(s.brightness ? '·'+s.brightness : '')+(s.mutagen ? '化'+s.mutagen : '');
    const palaceName = h => h.name.endsWith('宫') ? h.name : h.name+'宫';
    const four = a.palaces.flatMap(h=>[...h.majorStars,...h.minorStars].filter(s=>s.mutagen).map(s=>[s.name+'化'+s.mutagen,palaceName(h),h.heavenlyStem+h.earthlyBranch]));
    const chart={title:'紫微本命盘',subtitle:a.fiveElementsClass+' · '+a.time,
      // Keep analysis independent of the star display filter. Never retain the
      // astrolabe itself: a palace has a circular reference to its owner.
      analysis:a.palaces.map(h=>({
        name:palaceName(h),branch:h.earthlyBranch,stem:h.heavenlyStem,
        major:h.majorStars.map(s=>s.name),minor:h.minorStars.map(s=>s.name),
        transforms:iztro.util.getMutagensByHeavenlyStem(h.heavenlyStem),
        cycles:[h.changsheng12,h.boshi12,h.jiangqian12,h.suiqian12]
      })),
      facts:[fact('农历',a.lunarDate),fact('命宫',a.earthlyBranchOfSoulPalace),fact('身宫',a.earthlyBranchOfBodyPalace),fact('命主 / 身主',a.soul+' / '+a.body)],
      grid:grid12(b=>{
        const h=a.palaces.find(x=>x.earthlyBranch===b);
        const support=p.stars==='仅十四主星'?'':h.minorStars.map(starText).join('　');
        return cell(palaceName(h)+' · '+h.heavenlyStem+b,[h.isBodyPalace?'身宫':'',h.majorStars.map(starText).join('　') || '无主星',support,
          p.stars==='全部星曜'?h.adjectiveStars.map(starText).join('　'):'','大限 '+h.decadal.range.join('–')+' 岁',
          p.limit==='大限与小限'?'小限 '+h.ages.join('、'):''],h.name==='命宫'||h.name==='命');
      }),sections:[section('生年四化',four)],notes:['按录入的公历钟面取时，晚子时 23:00 起按次日子时处理。闰月采用'+p.leap+'。庙旺、四化与小限采用 iztro 默认星表。']};
    return p.limit==='大限流年叠盘'?addYearLayers(chart,a,p):chart;
  }
  function addYearLayers(chart,astrolabe,params) {
    const target=Number(params.targetYear);
    if(!Number.isInteger(target)||target<1901||target>2099)throw new Error('流年公历年号须为 1901 至 2099 年的整数');
    if(target<astrolabe.rawDates.lunarDate.lunarYear)throw new Error('目标流年早于出生农历年');
    // July 1 always falls in the corresponding lunar year. Only yearly/decadal data is read.
    const h=astrolabe.horoscope(target+'-07-01',6);
    const decade=h.decadal,year=h.yearly;
    if(!astrolabe.palaces[decade.index])throw new Error('流年已超出可排的大限范围，请选择较早年份');
    chart.title='本命 · '+decade.name+' · 流年';
    chart.subtitle=target+'农历年 · '+year.heavenlyStem+year.earthlyBranch+' · '+h.age.nominalAge+'虚岁';
    const scopeName=name=>name.endsWith('宫')?name:name+'宫';
    for(const b of branches){
      const palace=astrolabe.palaces.find(item=>item.earthlyBranch===b);
      const item=chart.grid.cells[ring.indexOf(b)];
      item.scopes={decadal:scopeName(decade.palaceNames[palace.index]),yearly:scopeName(year.palaceNames[palace.index])};
      item.lines.push(decade.name+' '+item.scopes.decadal,'流年 '+item.scopes.yearly);
    }
    chart.facts.push(fact(decade.name+'命宫',astrolabe.palaces[decade.index].earthlyBranch),fact('流年命宫',astrolabe.palaces[year.index].earthlyBranch));
    for(const layer of [decade,year]){
      const four=layer.mutagen.map((star,i)=>{
        const home=astrolabe.palaces.find(p=>[...p.majorStars,...p.minorStars].some(s=>s.name===star));
        return [star+'化'+'禄权科忌'[i],scopeName(home.name),home.heavenlyStem+home.earthlyBranch];
      });
      chart.sections.push(section(layer.name+'四化 · '+layer.heavenlyStem+'干',four));
    }
    chart.notes.push('流年正月初一换岁；同一地支格叠本命、'+decade.name+'及流年宫名。四化表末列标注星曜所在的本命宫干支。未起十年大限时依库列童限。');
    return chart;
  }
  function qimen(t,p) {
    const a=engine.castQimenChart(t),j=a.ju;
    return {title:j.dunCn+j.ju+'局',subtitle:j.jieqi+' · '+j.yuanCn+' · 时家拆补',
      analysis:{month:a.monthCommand.branch,palaces:a.palaces.filter(h=>h.gate).map(h=>({
        palace:h.cn,element:elements[h.element],star:h.star.cn,starElement:elements[h.star.element],
        gate:h.gate.cn,gateElement:elements[h.gate.element],heaven:h.heavenStem,earth:h.earthStem,
        starState:h.relations.starSeasonalState.cn,gateState:h.relations.gateSeasonalState.cn
      }))},
      facts:[fact('符头',j.futou),fact('日 / 时',a.dayGanzhi+' / '+a.hourGanzhi),fact('旬首',a.xunshou+'遁'+a.dunYi),fact('值符 / 值使',a.zhifu.star.cn+' / '+a.zhishi.gate.cn)],
      grid:grid9(n=>{
        const h=a.palaces.find(x=>x.index===n);
        if(n===5)return cell(h.cn,['地盘 '+h.earthStem,'天禽寄坤随芮']);
        const r=h.relations, marks=p.marks==='仅星门神仪'?'':[r.isXunkong&&'旬空',r.isYima&&'日马',r.heavenStemTomb&&'入墓',r.isJixing&&'击刑',r.isGatePo&&'门迫'].filter(Boolean).join(' · ');
        return cell(h.cn+' · '+h.direction,[h.god.cn+' · '+h.gate.cn,h.star.cn+(h.lodgedStar?' / '+h.lodgedStar.cn:''),'天 '+h.heavenStem+(h.lodgedStar?'（寄'+a.earthPlate[5]+'）':'')+'　地 '+h.earthStem,marks],h.isZhifu);
      }),sections:[section('定局依据',[['交节时刻',j.jieqiAt],['三元局序',j.juByYuan.join(' · ')],['值符落宫',String(a.zhifu.landedPalace)],['值使落宫',String(a.zhishi.palace)]])],
      notes:['转盘拆补，交节按实际时刻；23 时子初换日。中五寄坤，天禽随天芮。驿马依日支，图上南下北。']};
  }
  function liuren(t,p) {
    const a=engine.castLiurenChart(t),tri=a.threeTransmissions,detail=p.detail!=='仅支神';
    const format = x=>[x.branch,detail&&((x.dunGan||'空')+'遁'),detail&&x.relative?.cn,detail&&x.general?.cn,detail&&x.isXunkong&&'旬空'].filter(Boolean).join(' · ');
    return {title:tri.courseType.cn,subtitle:'大六壬 · '+a.dayGanzhi+'日'+a.hourBranch+'时',
      analysis:{courses:a.fourCourses.map(c=>[c.lowerStem||c.lower,c.upper]),
        transmissions:[tri.initial,tri.middle,tri.last].map(c=>[c.branch,c.earthBranch]),
        fuyin:a.isFuyin,fanyin:a.isFanyin},
      facts:[fact('月将',a.monthGeneral.branch+' · '+a.monthGeneral.cn),fact('旬空',a.xunkong.branches.join('')),fact('贵人',a.twelveGenerals.nobleBranch+(a.twelveGenerals.isDaytime?' · 昼贵':' · 夜贵')),fact('布将',a.twelveGenerals.forward?'顺布':'逆布')],
      grid:grid12(b=>{const i=branches.indexOf(b);return cell('地 '+b,['天 '+a.heavenPlate[i],a.twelveGenerals.plate[i].cn],a.heavenPlate[i]===tri.initial.branch)}),
      sections:[section('四课',a.fourCourses.map((c,i)=>[['一课','二课','三课','四课'][i],(c.lowerStem||c.lower)+' → '+format(c.upperDetail)])),
        section('三传',[['初传',format(tri.initial)],['中传',format(tri.middle)],['末传',format(tri.last)]]),section('发用依据',[[tri.courseType.cn,tri.courseType.rule],['中气换将',a.monthGeneral.afterQi+' '+a.monthGeneral.afterQiAt]])],
      notes:['月将加占时，子初换日。卯至申为昼贵。四课三传依贼克、比用、涉害、遥克、昴星、别责、八专、伏吟、返吟起例。']};
  }
  function xiaoliuren(t,p) {
    const names=['大安','留连','速喜','赤口','小吉','空亡'], l=getLunar(t);
    const three=p.method==='三数起课', nums=three?[p.num1,p.num2,p.num3].map(Number):[Math.abs(l.getMonth()),l.getDay(),Math.floor((t.hour+1)/2)%12+1];
    if(nums.some(n=>!Number.isInteger(n)||n<1||n>999999))throw new Error('三数须分别为 1 至 999999 的整数');
    let index=0;
    const points=nums.map(n=>{index=(index+n-1)%6;return index});
    const labels=three?['一数','二数','三数']:['月宫','日宫','时宫'];
    return {title:names[index]+'落宫',subtitle:p.method+' · 六宫掌诀',facts:points.map((v,i)=>fact(labels[i],names[v])),
      analysis:{points,three},
      grid:{columns:3,cells:names.map((s,i)=>cell(s,points.flatMap((v,j)=>v===i?[labels[j]]:[]),i===index))},
      sections:[section('顺数过程',nums.map((v,i)=>[labels[i],String(v),names[points[i]]]))],
      notes:[three?'各数均从上一落点作一数，顺数六位循环。':'大安起正月、月上起初一、日上起子时。闰月沿用同月序，农历日以零时为界。']};
  }
  const mountainBands=['','壬子癸','未坤申','甲卯乙','辰巽巳','','戌乾亥','庚酉辛','丑艮寅','丙午丁'];
  const compass=['','坎 · 北','坤 · 西南','震 · 东','巽 · 东南','中宫','乾 · 西北','兑 · 西','艮 · 东北','离 · 南'];
  function houseChart(p,centers,year){
    const period=Number(p.housePeriod),sitting=p.houseSitting;
    const sit=mountainBands.findIndex(b=>b.includes(sitting));
    const face=10-sit,dragon=mountainBands[sit].indexOf(sitting);
    const facing=mountainBands[face][dragon];
    const fly=(center,palace,direction=1)=>mod(center-1+direction*(palace-5),9)+1;
    const layer=palace=>{
      const center=fly(period,palace);
      // 中五无山。五黄入中时用入中宅运的本宫取同元，五运不会飞五到坐/向宫。
      const root=mountainBands[center===5?period:center][dragon];
      const direction='甲庚丙壬乾坤艮巽寅申巳亥'.includes(root)?1:-1;
      return {center,root,direction};
    };
    const mountain=layer(sit),water=layer(face);
    const pattern=mountain.direction<0?(water.direction<0?'旺山旺向':'双星到坐'):(water.direction<0?'双星到向':'上山下水');
    const step=d=>d>0?'顺飞':'逆飞';
    const mode=p.overlay==='叠加流年流月';
    return {title:period+'运 · '+sitting+'山'+facing+'向',subtitle:'玄空宅命下卦 · '+['地元龙','天元龙','人元龙'][dragon],
      facts:[fact('宅运',period+'运'),fact('坐山',sitting+' · '+compass[sit]),fact('向首',facing+' · '+compass[face]),fact('山向格局',pattern)],
      grid:grid9(n=>{
        const stars={mountain:fly(mountain.center,n,mountain.direction),facing:fly(water.center,n,water.direction),period:fly(period,n)};
        if(mode){stars.year=fly(centers.流年,n);stars.month=fly(centers.流月,n);}
        const result=cell(compass[n]+(n===sit?' · 坐':n===face?' · 向':''),
          ['山 '+stars.mountain+'　向 '+stars.facing,'运 '+stars.period,mode?'年 '+stars.year+'　月 '+stars.month:''],n===sit||n===face);
        result.stars=stars;
        return result;
      }),
      sections:[section('三盘入中',[['运盘',period+'入中','洛书顺飞'],['山盘',mountain.center+'入中','取'+mountain.root+'，'+step(mountain.direction)],['向盘',water.center+'入中','取'+water.root+'，'+step(water.direction)]])],
      notes:['宅运由使用者按住宅建造、启用等采用的取运规则另行确定。坐山按正向下卦，以二十四山正中线选山，向首自动取对山。本盘未计算兼向替星或方位实测误差。'+(mode?'叠加的年、月紫白取所选盘时的节气年月（立春年 '+year+'）。':'')]};
  }
  function xuankong(t,p) {
    const l=getLunar(t),year=engine.resolveLiChunYear(t);
    const period=((Math.floor((year-1864)/20)%9)+9)%9+1;
    // Use exact solar-month branch and exact solar-year stem/branch at the term instant.
    const gzYear=l.getYearInGanZhiExact(),monthIndex=(branches.indexOf(l.getMonthZhiExact())+10)%12;
    const group=branches.indexOf(gzYear[1])%3;
    const firstMonthStar=[8,5,2][group];
    const monthCenter=(firstMonthStar-1-monthIndex+18)%9+1;
    const centers={'流年':engine.resolveYearNineStar(year),'流月':monthCenter,'当运运盘':period};
    if(p.period==='宅命下卦')return houseChart(p,centers,year);
    const layers=p.period==='流年与流月'?['流年','流月']:[p.period];
    const charts=layers.map(label=>({label,rows:engine.buildNineStarChart(centers[label])}));
    return {title:p.period,subtitle:'玄空紫白 · '+gzYear+'年'+l.getMonthInGanZhiExact()+'月',
      analysis:charts.map(c=>({label:c.label,stars:square.map(n=>c.rows.find(v=>v.palace===n).star)})),
      facts:[fact('立春年',year),fact('元运',period+'运'),...layers.map(k=>fact(k+'入中',centers[k]+'星'))],
      grid:grid9(n=>{const items=charts.map(c=>c.rows.find(v=>v.palace===n));return cell(items[0].trigram+' · '+items[0].direction,
        items.map((v,i)=>charts[i].label+'　'+v.cn+' '+v.name),n===5)}),sections:[],
      notes:['立春换年，交节换月；按洛书顺飞，南上北下。显示时间紫白及二十年运盘。宅命山向另见「宅命下卦」模式。']};
  }
  function bazhai(t,p) {
    const a=engine.buildBazhaiChart({birthYear:t.year,birthMonth:t.month,birthDay:t.day,birthHour:t.hour,birthMinute:t.minute,gender:p.gender,sitting:p.sitting}),h=a.house;
    const trigrams=[null,'坎','坤','震','巽','中','乾','兑','艮','离'];
    return {title:h.sitting.cn+'宅 · '+a.lifeTrigram.cn+'命',subtitle:'八宅大游年',
      analysis:h.younian.map(v=>({direction:v.direction,trigram:v.trigram,
        home:v.star.cn,life:a.younian.find(x=>x.trigram===v.trigram).star.cn})),
      facts:[fact('命卦',a.lifeTrigram.cn+' · '+a.lifeTrigram.groupCn),fact('坐山',p.sitting+'山 · '+h.sitting.direction),fact('朝向',h.facing.direction),fact('宅卦',h.groupCn)],
      grid:grid9(n=>{
        if(n===5)return cell('中宫',[h.sitting.cn+'宅',a.lifeTrigram.cn+'命'],true);
        const find=rows=>rows.find(v=>v.trigram===trigrams[n]);
        const life=find(a.younian),house=find(h.younian);
        return cell(trigrams[n]+' · '+life.direction,['宅星 '+house.star.cn,'命星 '+life.star.cn]);
      }),sections:[],notes:['出生年以立春交节为界，五黄命男寄坤、女寄艮。宅卦从坐山起伏位，命卦与宅卦各排八方。']};
  }
  function monthAlmanac(t){
    const days=new Date(Date.UTC(t.year,t.month,0)).getUTCDate();
    const lead=(new Date(Date.UTC(t.year,t.month-1,1)).getUTCDay()+6)%7;
    const cells=Array(lead).fill(null);
    const terms=[];
    for(let day=1;day<=days;day++){
      const solar=calendar.Solar.fromYmd(t.year,t.month,day),l=solar.getLunar();
      const term=l.getJieQi();
      const name=l.getDay()===1?l.getMonthInChinese()+'月':l.getDayInChinese();
      const entry=cell(String(day),[name,l.getZhiXing()+'日 · '+l.getDayTianShenType(),term],day===t.day);
      entry.date=solar.toYmd();
      cells.push(entry);
      if(term)terms.push([term,entry.date]);
    }
    while(cells.length%7)cells.push(null);
    return {title:t.year+' 年 '+t.month+' 月',subtitle:'公历月历 · 建除与值神',
      facts:[fact('本月天数',days),fact('选中日期',t.month+'月'+t.day+'日')],
      grid:{columns:7,weekdays:[...'一二三四五六日'],cells},sections:[section('本月节气（民用日期）',terms)],
      notes:['周一为每周的起点，农历初一显示月份。各日标明建除与黄黑道。']};
  }
  function compareHours(id,t,result){
    const current=Date.UTC(t.year,t.month-1,t.day,t.hour,t.minute);
    const compare=[-2,0,2].map((offset,i)=>{
      const stamp=new Date(current+offset*3600000);
      const label=['前一时辰','本时辰','后一时辰'][i];
      if(stamp.getUTCFullYear()<1901||stamp.getUTCFullYear()>2099)return [label,'超出支持日期'];
      const time=stamp.toISOString().slice(0,16),next=parseTime(time);
      if(id==='qimen'){
        const a=engine.castQimenChart(next);
        return [label,time.replace('T',' '),a.dayGanzhi+'日 '+a.hourGanzhi+'时',a.ju.dunCn+a.ju.ju+'局',a.zhifu.star.cn+'落'+a.zhifu.landedPalace+'宫 · '+a.zhishi.gate.cn+'落'+a.zhishi.palace+'宫',a.ju.jieqi+' · '+a.ju.yuanCn];
      }
      const a=engine.castLiurenChart(next),tr=a.threeTransmissions;
      return [label,time.replace('T',' '),a.dayGanzhi+'日 '+a.hourBranch+'时',tr.courseType.cn,[tr.initial.branch,tr.middle.branch,tr.last.branch].join(' → '),'月将 '+a.monthGeneral.branch];
    });
    result.sections.push(section('前后时辰对照',compare));
    return result;
  }
  function almanac(t,p) {
    if(p.calendarView==='整月对照')return monthAlmanac(t);
    const l=getLunar(t);
    const sections=[section('通书历注',[['宜',l.getDayYi().join('、')],['忌',l.getDayJi().join('、')],['吉神',l.getDayJiShen().join('、')],['凶煞',l.getDayXiongSha().join('、')],['彭祖百忌',l.getPengZuGan()+'　'+l.getPengZuZhi()],['日冲煞',l.getDayChongDesc()+'　煞'+l.getDaySha()]])];
    if(p.hourly==='显示')sections.push(section('十二时辰（子时分早晚）',l.getTimes().map(h=>[h.getMinHm()+'–'+h.getMaxHm(),h.getGanZhi(),h.getTianShen()+' · '+h.getTianShenLuck()])));
    return {title:l.getDayInGanZhi()+'日 · '+l.getZhiXing()+'日',subtitle:l.toString(),facts:[fact('值神',l.getDayTianShen()),fact('黄黑道',l.getDayTianShenType()),fact('值宿',l.getXiu()+l.getZheng()+l.getAnimal()),fact('节令月',l.getMonthInGanZhiExact())],sections,notes:['通书条目按 lunar-javascript 所载传统历注呈现。此盘以民用日期为日界。']};
  }
  function namegrid(t,p) {
    function strokes(input) {
      const parts=String(input).trim().split(/[\s,，、]+/);
      if(parts.length>2||!parts.every(v=>/^\d{1,2}$/.test(v)&&Number(v)>0))throw new Error('姓、名各支持一至二字，每字笔画为 1 至 99，请用空格分开');
      return parts.map(Number);
    }
    const a=engine.buildNameGrids(strokes(p.surname),strokes(p.given));
    const labels={heaven:'天格',human:'人格',earth:'地格',outer:'外格',total:'总格'};
    const three=['heaven','human','earth'].map(k=>elements[a.sancai[k]]).join(' · ');
    return {title:three,subtitle:'姓名五格 · 三才配置',facts:[fact('姓氏笔画',a.strokes.surname.join('、')),fact('名字笔画',a.strokes.given.join('、'))],
      analysis:a.strokes,
      sections:[section('五格数理',Object.entries(labels).map(([k,v])=>[v,String(a.grids[k]),elements[a.gridElements[k]]]))],
      notes:['逐字输入所采用字书的笔画数。单姓、单名各依五格法补虚一。三才取天、人、地格数理之五行；此盘与日期无关。']};
  }
  const stems=[...'甲乙丙丁戊己庚辛壬癸'];
  const mod=(x,n)=>((x%n)+n)%n;
  function jinkou(t,p) {
    const l=getLunar(t),day=l.getDayInGanZhiExact(),di=branches.indexOf(p.earth);
    const hb=Math.floor((t.hour+1)/2)%12, s=stems.indexOf(day[0]);
    const month=p.monthRule==='中气换将'?engine.castLiurenChart(t).monthGeneral.branch:
      branches[mod(1-branches.indexOf(l.getMonthZhiExact()),12)];
    const jiang=mod(branches.indexOf(month)+di-hb,12);
    const daylight=p.dayRule==='巳至戌为昼'?(hb>=5&&hb<=10):(hb>=3&&hb<=8);
    const noblePair=['丑未','子申','亥酉','亥酉','丑未','子申','丑未','午寅','巳卯','巳卯'][s];
    const noble=branches.indexOf(noblePair[daylight?0:1]),forward=noble===11||noble<=4;
    const godIndex=mod((di-noble)*(forward?1:-1),12);
    const godNames=['贵人','螣蛇','朱雀','六合','勾陈','青龙','天空','白虎','太常','玄武','太阴','天后'];
    const godBranches=[...'丑巳午卯辰寅戌申未子酉亥'], gb=branches.indexOf(godBranches[godIndex]);
    const monthNames=['神后','大吉','功曹','太冲','天罡','太乙','胜光','小吉','传送','从魁','河魁','登明'];
    const stemAt=b=>stems[((s%5)*2+b)%10];
    const person=stemAt(di);
    const names=['人元','贵神','将神','地分'];
    const values=[person,stemAt(gb)+branches[gb],stemAt(jiang)+branches[jiang],p.earth];
    const elementsFour=['木木火火土土金金水水'[stems.indexOf(person)],...([gb,jiang,di].map(i=>'水土木木土火火土金金土水'[i]))];
    const yin=[stems.indexOf(person)%2,gb%2,jiang%2,di%2];
    const descriptions=[day[0]+'日遁至'+p.earth,godNames[godIndex],monthNames[jiang],p.earth+'位'];
    return {title:day+'日 · '+p.earth+'分',subtitle:'金口诀四位课',facts:[fact('日辰',day),fact('占时',l.getTimeInGanZhi()),fact('月将',month),fact('起贵',branches[noble]+(daylight?'昼贵':'夜贵')+' · '+(forward?'顺行':'逆行'))],
      analysis:names.map((name,i)=>({name,value:values[i],element:elementsFour[i],yin:!!yin[i]})),
      grid:{columns:2,cells:names.map((name,i)=>cell(name,[values[i],descriptions[i],(yin[i]?'阴':'阳')+elementsFour[i]]))},
      sections:[section('四位',names.map((name,i)=>[name,values[i],descriptions[i]]))],
      notes:[p.monthRule+'，'+p.dayRule+'。贵人本位顺逆布十二贵神，日干以五子元遁起人元、神干、将干。占日以 23 时换日。']};
  }
  function taiyi(t,p) {
    const year=p.boundary==='立春换岁'?engine.resolveLiChunYear(t):getLunar(t).getYear();
    // 天启四年积 10155541，《古今图书集成》卷六八八。
    const accumulated=10155541+year-1624;
    const cycle=mod(accumulated-1,360)+1, round=(cycle-1)%72+1;
    const palaces=['','乾','离','艮','震','中','兑','坤','坎','巽'];
    const palaceNumber=[1,2,3,4,6,7,8,9][Math.floor(((cycle-1)%24)/3)];
    const sixteen=[...'子丑艮寅卯辰巽巳午未坤申酉戌乾亥'];
    const deity=['地主','阳德','和德','吕申','高丛','太阳','大炅','大神','大威','天道','大武','武德','太簇','阴主','阴德','大义'];
    const eye=[...'申酉戌乾乾亥子丑艮寅卯辰巽巳午未坤坤'][(cycle-1)%18];
    const plan=branches[mod(2-(cycle-1),12)];
    const opponent=sixteen[mod(sixteen.indexOf(eye)+sixteen.indexOf('艮')-sixteen.indexOf(plan),16)];
    const numberAt=[8,0,3,0,4,0,9,0,2,0,7,0,6,0,1,0];
    function countFrom(symbol){
      const start=sixteen.indexOf(symbol);
      let value=numberAt[start]||1;
      const route=[[symbol,value]];
      if(numberAt[start]!==palaceNumber){
        for(let offset=1;offset<=16;offset++){
          const num=numberAt[(start+offset)%16];
          if(num===palaceNumber)break;
          value+=num;
          if(num)route.push([sixteen[(start+offset)%16],num]);
        }
      }
      const general=value%10||Math.floor(value/10);
      return {value,general,assistant:(general*3)%10,route};
    }
    const home=countFrom(eye),guest=countFrom(opponent);
    const duty=['理天','理地','理人'][(cycle-1)%3], yuan=['甲子','丙子','戊子','庚子','壬子'][Math.floor((cycle-1)/72)];
    const describe=s=>deity[sixteen.indexOf(s)]+'（'+s+'）';
    const generalName=n=>n===5?'杜塞':palaces[n]+n+'宫';
    const starAt=n=>[[home.general,'主大将'],[home.assistant,'主参将'],[guest.general,'客大将'],[guest.assistant,'客参将']].filter(([v])=>v===n).map(([,name])=>name);
    return {title:yuan+'元 · 阳遁'+round+'局',subtitle:'太乙岁计 · '+year+'年',
      analysis:{home,guest},
      facts:[fact('积年',accumulated),fact('周余',cycle),fact('太乙',palaces[palaceNumber]+palaceNumber+'宫 · '+duty),fact('计神',plan)],
      grid:{columns:3,cells:[9,2,7,4,5,6,3,8,1].map(n=>cell(palaces[n]+n+'宫',[n===palaceNumber?'太乙 · '+duty:'',...(n===5?['不游中五']:starAt(n))],n===palaceNumber))},
      sections:[section('主客算与将位',[['天目',describe(eye)],['始击',describe(opponent)],['主算',String(home.value),generalName(home.general)+' / '+generalName(home.assistant)],['客算',String(guest.value),generalName(guest.general)+' / '+generalName(guest.assistant)]]),section('入局',[['元 / 纪',yuan+'元 · 第'+(Math.floor((cycle-1)/60)+1)+'纪'],['取岁',year+'年 · '+p.boundary]])],
      notes:['按《古今图书集成》统宗系岁计积年，阳遁，三年移一宫。此图使用太乙宫序。只列岁计主客骨架，未排月日时四计、定计及诸神。']};
  }
  const calculators={taiyi,jinkou,ziwei,qimen,liuren,xiaoliuren,xuankong,bazhai,almanac,namegrid};
  function calculate(id,params={}) {
    const system=list.find(v=>v.id===id);
    if(!system)throw new Error('未知的排盘门类');
    const settings=Object.fromEntries(system.fields.map(f=>[f.key,params[f.key]??f.default]));
    for(const f of system.fields){
      if(f.options&&!f.options.some(v=>v.value===settings[f.key]))throw new Error(f.label+'选项无效');
    }
    const time=id==='namegrid'?null:parseTime(params.datetime);
    const result=calculators[id](time,settings);
    return settings.adjacent==='前后时辰对照'?compareHours(id,time,result):result;
  }
  return {list,calculate};
});
