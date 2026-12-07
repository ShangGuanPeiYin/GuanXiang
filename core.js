/* Traditional Chinese chart calculation. Scripts load locally, without an API. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./vendor/lunar.js'),require('./spirits.js'));
  } else {
    root.ShuCore = factory(root,root.ShuSpirits);
  }
})(typeof globalThis === 'undefined' ? this : globalThis, function (lib, spiritRules) {
  'use strict';

  const stems = '甲乙丙丁戊己庚辛壬癸';
  const branches = '子丑寅卯辰巳午未申酉戌亥';
  const elements = '木火土金水';
  const branchElements = '水土木木土火火土金金土水';
  const previousYear = (year) => (year - 4) % 12;
  const mod = (n, m) => ((n % m) + m) % m;
  const sixSpirits = ['青龙', '朱雀', '勾陈', '螣蛇', '白虎', '玄武'];
  const forms = ['本宫', '一世', '二世', '三世', '四世', '五世', '游魂', '归魂'];

  // Each low-order bit is the lower line of its trigram. Branches run bottom to top.
  const trigrams = {
    乾: {mask:7, element:'金', stems:'甲壬', branches:'子寅辰午申戌'},
    兑: {mask:3, element:'金', stems:'丁丁', branches:'巳卯丑亥酉未'},
    离: {mask:5, element:'火', stems:'己己', branches:'卯丑亥酉未巳'},
    震: {mask:1, element:'木', stems:'庚庚', branches:'子寅辰午申戌'},
    巽: {mask:6, element:'木', stems:'辛辛', branches:'丑亥酉未巳卯'},
    坎: {mask:2, element:'水', stems:'戊戊', branches:'寅辰午申戌子'},
    艮: {mask:4, element:'土', stems:'丙丙', branches:'辰午申戌子寅'},
    坤: {mask:0, element:'土', stems:'乙癸', branches:'未巳卯丑亥酉'}
  };
  const kingWen = [
    '乾乾乾为天','坤坤坤为地','坎震水雷屯','艮坎山水蒙','坎乾水天需','乾坎天水讼','坤坎地水师','坎坤水地比',
    '巽乾风天小畜','乾兑天泽履','坤乾地天泰','乾坤天地否','乾离天火同人','离乾火天大有','坤艮地山谦','震坤雷地豫',
    '兑震泽雷随','艮巽山风蛊','坤兑地泽临','巽坤风地观','离震火雷噬嗑','艮离山火贲','艮坤山地剥','坤震地雷复',
    '乾震天雷无妄','艮乾山天大畜','艮震山雷颐','兑巽泽风大过','坎坎坎为水','离离离为火','兑艮泽山咸','震巽雷风恒',
    '乾艮天山遁','震乾雷天大壮','离坤火地晋','坤离地火明夷','巽离风火家人','离兑火泽睽','坎艮水山蹇','震坎雷水解',
    '艮兑山泽损','巽震风雷益','兑乾泽天夬','乾巽天风姤','兑坤泽地萃','坤巽地风升','兑坎泽水困','坎巽水风井',
    '兑离泽火革','离巽火风鼎','震震震为雷','艮艮艮为山','巽艮风山渐','震兑雷泽归妹','震离雷火丰','离艮火山旅',
    '巽巽巽为风','兑兑兑为泽','巽坎风水涣','坎兑水泽节','巽兑风泽中孚','震艮雷山小过','坎离水火既济','离坎火水未济'
  ];
  const byMask = new Map();
  const hexagrams = kingWen.map((entry, index) => {
    const upper = entry[0], lower = entry[1], name = entry.slice(2);
    const mask = trigrams[upper].mask * 8 + trigrams[lower].mask;
    const bits = Array.from({length:6}, (_, i) => (mask >> i) & 1);
    const hex = {name, number:index + 1, upper, lower, mask, bits:Object.freeze(bits)};
    byMask.set(mask, hex);
    return hex;
  });
  for (const [palace, pure] of Object.entries(trigrams)) {
    const progression = [0, 1, 3, 7, 15, 31, 23, 16];
    const worlds = [6, 1, 2, 3, 4, 5, 4, 3];
    progression.forEach((changes, i) => {
      const hex = byMask.get((pure.mask * 9) ^ changes);
      const world = worlds[i];
      Object.assign(hex, {palace, element:pure.element, stage:forms[i], world, response:(world + 2) % 6 + 1});
      Object.freeze(hex);
    });
  }
  Object.freeze(hexagrams);

  function readDate(options) {
    const {datetime, dayBoundary = 'midnight'} = options;
    if (!['zi','midnight'].includes(dayBoundary)) throw new RangeError('请选择子初换日或零点换日');
    const match = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?$/.exec(datetime);
    if (!match) throw new RangeError('请输入完整的北京时间（公历年月日和时分）');
    const [year, month, day, hour, minute, second] = match.slice(1).map(n => Number(n || 0));
    const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    const lengths = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > lengths[month - 1]
      || hour > 23 || minute > 59 || second > 59) throw new RangeError('请输入 1900 至 2100 年间有效的公历日期与时间');
    const solar = lib.Solar.fromYmdHms(year, month, day, hour, minute, second);
    const lunar = solar.getLunar();
    const eight = lunar.getEightChar();
    eight.setSect(dayBoundary === 'zi' ? 1 : 2);
    return {solar, lunar, eight};
  }
  const termData = t => ({name:t.getName(), time:t.getSolar().toYmdHms()});
  function calendarData({solar, lunar, eight}) {
    const monthBuild=eight.getMonthZhi();
    return {
      datetime:solar.toYmdHms(), pillars:[eight.getYear(),eight.getMonth(),eight.getDay(),eight.getTime()],
      monthBuild,monthBreak:branches[(branches.indexOf(monthBuild)+6)%12],dayBranch:eight.getDayZhi(),
      voidBranches:eight.getDayXunKong(), lunarYear:lunar.getYear(), lunarMonth:lunar.getMonth(), lunarDay:lunar.getDay(),
      lunarText:lunar.getYearInGanZhi() + '年' + lunar.getMonthInChinese() + '月' + lunar.getDayInChinese(),
      prevTerm:termData(lunar.getPrevJieQi()), nextTerm:termData(lunar.getNextJieQi())
    };
  }
  function calendar(options) { return calendarData(readDate(options)); }
  function findHex(name) {
    const result = hexagrams.find(h => h.name === name || h.number === name);
    if (!result) throw new RangeError('请选择六十四卦中的卦名');
    return result;
  }
  function resolveLines(options) {
    if (options.lines !== undefined) {
      if (!Array.isArray(options.lines) || options.lines.length !== 6 ||
          !Array.from(options.lines).every(v => [6,7,8,9].includes(v))) throw new RangeError('请从初爻到上爻录入六个爻值（6、7、8、9）');
      return options.lines.slice();
    }
    const base = findHex(options.name);
    const moving = options.moving === undefined ? [] : options.moving;
    if (!Array.isArray(moving) || !moving.every(i => Number.isInteger(i) && i >= 1 && i <= 6))
      throw new RangeError('动爻序号必须是 1 至 6');
    const changed = options.changedName ? findHex(options.changedName) : null;
    return base.bits.map((bit, i) => {
      const moves = changed ? bit !== changed.bits[i] : moving.includes(i + 1);
      return bit ? (moves ? 9 : 7) : (moves ? 6 : 8);
    });
  }
  function castCoins() {
    const tosses = new Uint8Array(18);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(tosses);
    else for (let i = 0; i < tosses.length; i++) tosses[i] = Math.floor(Math.random() * 256);
    return Array.from({length:6}, (_, i) => 6 + (tosses[3*i]&1) + (tosses[3*i+1]&1) + (tosses[3*i+2]&1));
  }
  function lineDetails(hex, i, nativeElement) {
    const trigram = trigrams[i < 3 ? hex.lower : hex.upper];
    const branch = trigram.branches[i], element = branchElements[branches.indexOf(branch)];
    const distance = mod(elements.indexOf(element) - elements.indexOf(nativeElement), 5);
    return {
      yang:Boolean(hex.bits[i]), stem:trigram.stems[i < 3 ? 0 : 1], branch, element,
      relation:['兄弟','子孙','妻财','官鬼','父母'][distance],
      role:hex.world === i+1 ? '世' : hex.response === i+1 ? '应' : ''
    };
  }
  function liuyao(options) {
    const values = resolveLines(options);
    const calc = calendar(options);
    const mask = values.reduce((n, v, i) => n + ((v % 2) << i), 0);
    const changedMask = values.reduce((n, v, i) => n + (Number(v === 6 || v === 7) << i), 0);
    const base = byMask.get(mask), changed = byMask.get(changedMask);
    const pure = byMask.get(trigrams[base.palace].mask * 9);
    const spiritOffset = [0,0,1,1,2,3,4,4,5,5][stems.indexOf(calc.pillars[2][0])];
    const hiddenMode = options.hidden || 'missing';
    if (!['missing','all','none'].includes(hiddenMode)) throw new RangeError('请选择伏神显示模式');
    const details = values.map((_, i) => lineDetails(base, i, base.element));
    const hiddenBranches=[];
    const focusRelation=options.focusRelation||'';
    if(focusRelation && !['父母','兄弟','子孙','妻财','官鬼'].includes(focusRelation))throw new RangeError('请选择六亲类别作为用神');
    const marks = line => ({...line,isVoid:calc.voidBranches.includes(line.branch),
      isMonthBreak:line.branch===calc.monthBreak,isFocus:line.relation===focusRelation});
    const rows = details.map((item, i) => {
      const underlying = lineDetails(pure, i, base.element);
      const absent = !details.some(x => x.relation === underlying.relation);
      hiddenBranches.push(absent ? underlying.branch : null);
      const hidden = hiddenMode === 'all' || (hiddenMode === 'missing' && absent) ? underlying : null;
      return {...marks(item), position:i+1, value:values[i], moving:values[i] === 6 || values[i] === 9,
        spirit:sixSpirits[(i + spiritOffset) % 6], hidden:hidden ? marks(hidden) : null,
        changed:marks(lineDetails(changed, i, base.element))};
    });
    const spiritConfig=spiritRules.normalize(options.spiritConfig);
    const spiritDetails=spiritRules.evaluate(spiritConfig,calc,{base:rows.map(r=>r.branch),changed:rows.map(r=>r.changed.branch),hidden:hiddenBranches});
    return {base, changed, rows, calendar:calc,spiritConfig,spiritDetails,spirits:options.showSpirits===false?[]:spiritDetails};
  }

  function flowMonths(year,dayStem) {
    if(!Number.isInteger(year)||year<1900||year>2100)throw new RangeError('流年须在 1900 至 2100 年之间');
    const terms=lib.Solar.fromYmd(year,7,1).getLunar().getJieQiTable();
    const keys=['立春','惊蛰','清明','立夏','芒种','小暑','立秋','白露','寒露','立冬','大雪','XIAO_HAN','LI_CHUN'];
    const pillar=stems[mod(year-4,10)]+branches[mod(year-4,12)];
    const monthRows=keys.slice(0,12).map((key,i)=>{
      const monthPillar=terms[key].getLunar().getMonthInGanZhiExact();
      return {month:i+1,term:key==='XIAO_HAN'?'小寒':key,pillar:monthPillar,
        starts:terms[key].toYmdHms(),ends:terms[keys[i+1]].toYmdHms(),stemGod:lib.LunarUtil.SHI_SHEN[dayStem+monthPillar[0]]};
    });
    return {year,pillar,stemGod:lib.LunarUtil.SHI_SHEN[dayStem+pillar[0]],monthRows};
  }
  function lifeStage(stem,branch) {
    const branchIndex=branches.indexOf(branch);
    const step=stems.indexOf(stem)%2===0?branchIndex:-branchIndex;
    return lib.LunarUtil.CHANG_SHENG[mod(lib.LunarUtil.CHANG_SHENG_OFFSET[stem]+step,12)];
  }
  function baziColumn(label,pillar,dayStem) {
    const [stem,branch]=pillar, tables=lib.LunarUtil;
    return {label,pillar,stem,branch,element:tables.WU_XING_GAN[stem]+tables.WU_XING_ZHI[branch],
      stemGod:label==='日柱'?'日主':tables.SHI_SHEN[dayStem+stem],
      hidden:tables.ZHI_HIDE_GAN[branch].map(hidden=>({stem:hidden,god:tables.SHI_SHEN[dayStem+hidden]})),
      stage:lifeStage(dayStem,branch),selfStage:lifeStage(stem,branch),
      nayin:tables.NAYIN[pillar],voidBranches:tables.getXunKong(pillar)};
  }
  function bazi(options) {
    const gender = options.gender === undefined ? 'male' : options.gender;
    if (!['male','female'].includes(gender)) throw new RangeError('请选择用于大运顺逆的性别');
    const state = readDate(options), e = state.eight;
    const calc = calendarData(state);
    const dayStem=e.getDayGan();
    const columns=calc.pillars.map((p,i)=>baziColumn(['年柱','月柱','日柱','时柱'][i],p,dayStem));
    const elementCounts = {木:0,火:0,土:0,金:0,水:0};
    for (const column of columns) for (const element of column.element) elementCounts[element]++;
    const yun = e.getYun(gender === 'male' ? 1 : 0, 2);
    const birthYear=state.solar.getYear();
    const timeIndex=lib.LunarUtil.getJiaZiIndex(e.getTime());
    const direction=yun.isForward()?1:-1;
    const smallPillar=age=>lib.LunarUtil.JIA_ZI[mod(timeIndex+direction*age,60)];
    const luck = yun.getDaYun(9).slice(1).map(period => ({
      year:period.getStartYear(), endYear:period.getEndYear(), age:period.getStartAge(),
      endAge:period.getEndAge(), pillar:period.getGanZhi(),
      years:period.getLiuNian().map(year => ({year:year.getYear(), age:year.getAge(), pillar:year.getGanZhi(),smallPillar:smallPillar(year.getAge())}))
    }));
    const year=options.flowYear===undefined ? birthYear : Number(options.flowYear);
    const flow=flowMonths(year,dayStem);
    const luckStart=yun.getStartSolar().toYmdHms();
    const periodIndex=luck.findIndex(period=>period.year<=year&&year<=period.endYear);
    const period=luck[periodIndex];
    const status=period?'inLuck':year<birthYear?'beforeBirth':year<luck[0].year?'preLuck':'afterTable';
    const boundaryNote={
      beforeBirth:'所选流年早于出生年，无对应大运与小运。',preLuck:'尚未进入第一步大运，首次交运为 '+luckStart+'。',
      inLuck:'按公历年份归入该步大运，交运年份的具体日期可能分属前后两运。首次交运为 '+luckStart+'。',
      afterTable:'所选流年超出本表八步大运，可独立查看该年干支和节月。'
    }[status];
    const age=year<birthYear?null:year-birthYear+1;
    const selected={year,age,column:baziColumn('流年',flow.pillar,dayStem),periodIndex,
      periodColumn:period?baziColumn('大运',period.pillar,dayStem):null,status,boundaryNote,smallPillar:age===null?null:smallPillar(age)};
    return {calendar:calc, columns, elementCounts, luck,flow,selected,direction:yun.isForward() ? '顺行' : '逆行', luckStart,
      startAge:yun.getStartYear() + '年' + yun.getStartMonth() + '月' + yun.getStartDay() + '天' + yun.getStartHour() + '小时',
      taiyuan:e.getTaiYuan(), minggong:e.getMingGong(), shengong:e.getShenGong()};
  }

  function meihua(options) {
    const calc = calendar(options);
    const order = '乾兑离震巽坎艮坤';
    let upperNumber, lowerNumber, movingNumber, calculation;
    if (options.method === 'numbers' || options.method === 'three') {
      upperNumber = Number(options.a); lowerNumber = Number(options.b);
      if (![upperNumber, lowerNumber].every(v => Number.isSafeInteger(v) && v > 0) ||
          !Number.isSafeInteger(upperNumber + lowerNumber)) throw new RangeError('请输入两个有效的正整数');
      movingNumber = options.method==='three' ? Number(options.c) : upperNumber + lowerNumber;
      if(!Number.isSafeInteger(movingNumber)||movingNumber<=0)throw new RangeError('请输入有效的动爻报数');
      calculation = '上卦取 ' + upperNumber + '，下卦取 ' + lowerNumber +
        (options.method==='three'?'，动爻取第三数 ':'，动爻取两数之和 ') + movingNumber;
    } else if(options.method==='trigrams') {
      upperNumber = order.indexOf(options.upper)+1;lowerNumber=order.indexOf(options.lower)+1;
      movingNumber=Number(options.moving);
      if(!upperNumber||!lowerNumber||!Number.isInteger(movingNumber)||movingNumber<1||movingNumber>6||
        options.upper?.length!==1||options.lower?.length!==1)throw new RangeError('请选择有效的上卦、下卦及第 1 至 6 动爻');
      calculation = '指定 '+options.upper+' 为上卦、'+options.lower+' 为下卦，第 '+movingNumber+' 爻动';
    } else if (!options.method || options.method === 'time') {
      const year = previousYear(calc.lunarYear) + 1;
      const month = Math.abs(calc.lunarMonth), day = calc.lunarDay;
      const hour = branches.indexOf(calc.pillars[3][1]) + 1;
      upperNumber = year + month + day; lowerNumber = upperNumber + hour; movingNumber = lowerNumber;
      calculation = '年支 ' + year + ' ＋ 农历月 ' + month + ' ＋ 日 ' + day + ' ＝ ' + upperNumber +
        '，加时支 ' + hour + ' 得 ' + lowerNumber + ' 取下卦与动爻';
    } else throw new RangeError('请选择有效的起卦方式');
    const upper = order[(upperNumber - 1) % 8], lower = order[(lowerNumber - 1) % 8];
    const moving = (movingNumber - 1) % 6 + 1;
    const mask = trigrams[upper].mask * 8 + trigrams[lower].mask;
    const base = byMask.get(mask), changed = byMask.get(mask ^ (1 << (moving - 1)));
    const mutual = byMask.get((((mask >> 2) & 7) << 3) + ((mask >> 1) & 7));
    const body = moving <= 3 ? upper : lower, use = moving <= 3 ? lower : upper;
    const bodyElement = trigrams[body].element, useElement = trigrams[use].element;
    const distance = mod(elements.indexOf(useElement) - elements.indexOf(bodyElement), 5);
    const inverse=byMask.get(mask ^ 63);
    const reversed=byMask.get(base.bits.reduce((n,bit)=>(n<<1)+bit,0));
    return {base, mutual, changed, inverse,reversed, moving, body, use, bodyElement, useElement, calendar:calc, calculation,
      relationship:['体用比和','体生用','体克用','用克体','用生体'][distance]};
  }
  return Object.freeze({hexagrams, calendar, liuyao, castCoins, bazi, meihua});
});
