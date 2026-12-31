/* Offline client. Chart rules and calendar data live in core.js and systems.js. */
(() => {
  'use strict';
  const $ = selector => document.querySelector(selector) || document.getElementById('route-pages').content.querySelector(selector);
  const core = window.ShuCore;
  const extras = window.ShuSystems;
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const paths = {
    six:'M3 5h18M3 9h7m4 0h7M3 13h18M3 17h7m4 0h7M3 21h18', bazi:'M3 4h7v7H3zM14 4h7v7h-7zM3 15h7v6H3zM14 15h7v6h-7z',
    flower:'M12 11c-7-6-2-12 1-5 5-7 9-1 2 6 9 0 7 7 0 4-1 8-8 7-5-1-7 4-10-3-2-4z',
    compass:'M12 2l9 5v10l-9 5-9-5V7zM16 8l-2 6-6 2 2-6z', star:'m12 2 2.8 6.1 6.7 1-4.8 4.8 1.1 6.6-5.8-3.1-5.9 3.1 1.2-6.6-4.9-4.8 6.7-1z',
    orbit:'M3 12c0-4 4-8 9-8s9 4 9 8-4 8-9 8-9-4-9-8zm3 6L18 6m-6 4 2 2-2 2-2-2z', wheel:'M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M5 19l3-3m8-8 3-3M12 7a5 5 0 1 0 .1 0z',
    grid:'M3 3h18v18H3zM3 9h18M3 15h18M9 3v18m6-18v18', house:'m2 11 10-8 10 8m-17-1v11h14V10m-9 11v-7h4v7', book:'M3 4h6l3 2 3-2h6v15h-6l-3 2-3-2H3zM12 6v15', calendar:'M3 6h18v15H3zM7 3v6m10-6v6M3 11h18',
    panel:'M3 4h18v16H3zM8 4v16', archive:'M3 5h7l2 2h9v13H3z', settings:'M4 6h16M4 12h16M4 18h16M8 3v6m8 0v6m-7 0v6', bookmark:'M6 3h12v18l-6-4-6 4z',
    cast:'M4 7h16M4 12h6m4 0h6M4 17h16', chart:'M3 5h18v14H3zM7 10h10m-10 4h4m3 0h3',
    west:'M20 12H4m6-6-6 6 6 6', arrow:'M3 12h18m-6-6 6 6-6 6', clock:'M12 3a9 9 0 1 0 .1 0zM12 7v6l4 2', x:'m5 5 14 14M19 5 5 19', menu:'M3 5h18M3 12h18M3 19h18',
    save:'M5 4h14v17l-7-4-7 4z', trash:'M4 6h16M8 6V4h8v2M6 6l1 15h10l1-15M10 10v7m4-7v7', reset:'M4 10a8 8 0 1 1 1 8M4 4v6h6', chev:'m6 9 6 6 6-6', help:'M12 3a9 9 0 1 0 .1 0zM9 9c0-4 7-4 7 0 0 3-4 3-4 6m0 3v.1', copy:'M8 8h13v13H8zM16 8V3H3v13h5',
    search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6',
    pair:'M14 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0m8 0a6 6 0 1 1-12 0 6 6 0 0 1 12 0',
    seal:'M3 4h18v16H3zM7 8h10m-10 4h4m3 0h3m-10 4h10'
  };
  const icon = key => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="'+(paths[key] || paths.grid)+'"/></svg>';
  const set = (selector, html) => { $(selector).innerHTML = html; };
  const titles = {
    liuyao:['六爻纳甲','六爻排盘','京房纳甲','依六爻定卦，合看本变、六亲、世应与伏神。','six'],
    meihua:['梅花易数','梅花易数','体用生克','由时数起卦，联看本卦、互卦、变卦与体用。','flower'],
    bazi:['四柱八字','八字排盘','子平四柱','依节气排四柱，参看十神、藏干与大运。','bazi'],
    ziwei:['紫微斗数','紫微斗数','十二宫垣','','star'],qimen:['奇门遁甲','奇门遁甲','九宫遁甲','','compass'],
    liuren:['大六壬','大六壬','月将加时','','orbit'],xiaoliuren:['小六壬','小六壬','六宫推演','','wheel'],
    xuankong:['玄空飞星','玄空飞星','九宫飞星','','grid'],bazhai:['八宅风水','八宅风水','八方宅盘','','house'],
    taiyi:['太乙岁计','太乙岁计','太乙积年','','orbit'],jinkou:['金口诀','金口诀','四位起课','','compass'],
    almanac:['历书择日','历书择日','干支历算','','calendar'],namegrid:['姓名五格','姓名五格','五格数理','','book']
  };
  const groupList = [['易占起卦',['liuyao','meihua','liuren','xiaoliuren','jinkou']],['命理推演',['bazi','ziwei','namegrid']],['时空与堪舆',['qimen','taiyi','xuankong','bazhai','almanac']]];
  const levels = ['初','二','三','四','五','上'];
  const lineTypes = {6:'老阴 · 动',7:'少阳 · 静',8:'少阴 · 静',9:'老阳 · 动'};
  const dbKey = 'guanxiang.records.v1', prefKey = 'guanxiang.view.v1';
  function read(key,fallback) {
    try {const data=localStorage.getItem(key);return data ? JSON.parse(data) : fallback;} catch {return fallback;}
  }
  function write(key,value) {
    try {localStorage.setItem(key,JSON.stringify(value));return true;} catch {notify('此环境无法写入本地存储，可复制盘例文本备份');return false;}
  }
  const nowBeijing = () => new Date(Date.now()+8*3600000).toISOString().slice(0,16);
  const fresh = (key='liuyao') => {
    const d={datetime:nowBeijing()};
    if(key==='liuyao')Object.assign(d,{mode:'lines',lines:[7,6,6,6,6,8],name:'地雷复',moving:[2,3,4,5],layout:'mirror',coins:[],showSpirits:true,showHidden:true,allHidden:false});
    if(key==='bazi')Object.assign(d,{gender:'male',dayBoundary:'midnight',flowYear:Number(nowBeijing().slice(0,4))});
    if(key==='meihua')Object.assign(d,{method:'time',a:12,b:27,c:3,upper:'乾',lower:'兑',moving:1});
    return d;
  };
  let id='liuyao', draft=fresh(), result=null, displayed=null, modalKind='', returnFocus=null;
  const contexts=new Map();
  let baziMonth=0, activePalace=-1;
  const modeHelp={
    liuyao:'点爻线切换阴阳，点右侧圆圈切换动静，也可用卦名或三钱起卦。从上爻向下读，动爻一行对照本卦与变卦。',bazi:'按年、月、日、时读四柱，日柱天干为日主。点选大运，再查看该步十年的流年。',ziwei:'十二宫环绕命盘资料。先定位命宫与身宫，再点一宫查看星曜与限运。',qimen:'先看阴阳遁、局数、值符与值使。九宫南上北下，点宫可展开星、门、神、天地盘干。',meihua:'本卦取体用，互卦取中间四爻，变卦按动爻翻转。',liuren:'先定位地盘与天盘，再依次看四课及初、中、末三传。',xiaoliuren:'从大安起数，按月、日、时或三次报数逐层定位最后落宫。',taiyi:'依所选岁界确定岁计，先读太乙所在宫，再对照主客算与将位。',jinkou:'先定地分，再由上至下对照人元、贵神、将神、地分。',xuankong:'先选时间飞星或宅命下卦，再按南上北下方位比较各宫星数。',bazhai:'宅盘从坐山取卦，命卦由出生资料推得，同一方位可比较两种大游年。',almanac:'检查日期和干支，再读建除、值神、宜忌与各时辰。',namegrid:'按所用字书输入每个字的笔画。三才取天、人格、地格五行。'
  };
  const keywords={liuyao:'周易 金钱卦 易经 纳甲 64卦 六十四卦 摇卦',bazi:'四柱 子平 命理 生日 出生 大运 流年',ziwei:'星盘 紫薇 十二宫 出生 大限 流年',qimen:'奇门 九宫 时家 值符 值使',meihua:'梅花 报数 体用',liuren:'六壬 三传 四课',xiaoliuren:'掌诀 报数',jinkou:'大六壬金口诀 四位',taiyi:'太乙神数',xuankong:'三元九运 风水 山星 向星 宅盘',bazhai:'风水 宅命 大游年',almanac:'通书 黄历 择日 宜忌',namegrid:'取名 姓名学 笔画 三才'};
  let records=read(dbKey,[]);if (!Array.isArray(records)) records=[];
  let prefs=read(prefKey,{large:false,compact:false});if (!prefs || typeof prefs!=='object') prefs={};
  const catalog = () => Array.isArray(extras?.list) ? extras.list : [];
  const definition = () => catalog().find(item => item.id===id);
  const known = key => ['liuyao','bazi','meihua'].includes(key) || catalog().some(s=>s.id===key);
  const hexes = () => core?.hexagrams || [];
  const opts=(items,selected) => items.map(item => {
    const [value,label]=Array.isArray(item)?item:[item,item];
    return '<option value="'+escape(value)+'"'+(String(value)===String(selected)?' selected':'')+'>'+escape(label)+'</option>';
  }).join('');
  const selectField=(key,label,items,value) => '<div class="field"><label for="f-'+key+'">'+escape(label)+'</label><select id="f-'+key+'" data-key="'+key+'">'+opts(items,value)+'</select></div>';
  const inputField=(key,label,type,value,extra='') => '<div class="field"><label for="f-'+key+'">'+escape(label)+'</label><input id="f-'+key+'" data-key="'+key+'" type="'+type+'" value="'+escape(value)+'" '+extra+' required></div>';
  const toggle=(key,label,checked) => '<div class="switch-row"><label for="s-'+key+'">'+label+'</label><span class="switch"><input id="s-'+key+'" data-key="'+key+'" type="checkbox" '+(checked?'checked':'')+'><i></i></span></div>';
  function notify(message){const toast=$('#toast');toast.textContent=message;toast.classList.add('show');clearTimeout(notify.timer);notify.timer=setTimeout(()=>toast.classList.remove('show'),2400);}
  function caseStatus(){
    const c=contexts.get(id)||{kind:'new'};
    $('#case-kind').dataset.kind=c.kind;
    $('#case-kind').textContent={example:'示例参数',new:'起盘参数',draft:'当前草稿',saved:'档案参数'}[c.kind]||'起盘参数';
    $('#save-btn').innerHTML=icon('save')+(id==='liuyao'?'保存':'保存盘例');
  }
  function edited(){const c=contexts.get(id);contexts.set(id,{kind:'draft',record:c?.record,title:c?.record?'从「'+c.record.title+'」修改':undefined});caseStatus();}
  function directory(term=''){
    const query=term.trim().toLowerCase(), groups=[...groupList],all=[...new Set(['liuyao','bazi','meihua',...catalog().map(x=>x.id)])];
    const remainder=all.filter(k=>!groups.some(g=>g[1].includes(k)));if(remainder.length)groups.push(['其他门类',remainder]);
    let count=0;
    const html=groups.map(([label,keys])=>{
      const matches=keys.filter(k=>known(k)&&[label,k,...(titles[k]||[]),keywords[k],catalog().find(x=>x.id===k)?.description].join(' ').toLowerCase().includes(query));count+=matches.length;
      if(!matches.length)return '';
      return '<section class="method-group"><h3>'+escape(label)+'</h3><div class="method-list">'+matches.map(k=>'<button data-pick="'+escape(k)+'" class="method-card '+(k===id?'here':'')+'"><i>'+icon(titles[k]?.[4])+'</i><span><strong>'+escape(titles[k]?.[0]||k)+'</strong><small>'+escape(titles[k]?.[2]||'排盘')+'</small></span></button>').join('')+'</div></section>';
    }).join('');
    set('#method-results',html || '<p class="empty">没有匹配门类，可试试“出生”“风水”或“六爻”。</p>');$('#method-count').textContent=count+' 个门类';
  }
  function openDirectory(){
    dialog('catalog','选择排盘门类','<div class="method-search"><label for="method-search">搜索名称或用途</label><input id="method-search" type="search" placeholder="试试：六爻、出生、风水" autocomplete="off"><small id="method-count"></small></div><div id="method-results"></div>');
    directory();if(!matchMedia('(max-width:790px)').matches)$('#method-search').focus();
  }
  function nav(){
    const button=key=>'<button class="nav-btn '+(id===key?'selected':'')+'" data-method="'+escape(key)+'" '+(id===key?'aria-current="page"':'')+'>'+icon(titles[key]?.[4])+escape(titles[key]?.[0] || catalog().find(x=>x.id===key)?.name)+'</button>';
    let html=groupList.map(([label,keys]) => '<h2>'+label+'</h2>'+keys.filter(known).map(button).join('')).join('');
    const other=catalog().map(x=>x.id).filter(key=>!groupList.some(g=>g[1].includes(key)));if(other.length)html+='<h2>其他门类</h2>'+other.map(button).join('');
    set('#nav',html);
  }
  function activate(key,restore){
    baziMonth=Number(history.state?.baziMonth)||0;activePalace=-1;
    id=key;draft=restore;document.body.dataset.currentMethod=id;
    const sys=definition(); for(const f of sys?.fields || []) if(draft[f.key]===undefined) draft[f.key]=f.default ?? f.options?.[0]?.value ?? '';
    const t=titles[key] || [sys.name,sys.name,'术数排盘',sys.description,'grid'];$('#heading').textContent=t[0];$('#result-heading').textContent=t[0]+'盘面';
    $('#hero-desc').textContent=t[3] || sys?.description || '';
    document.title=t[0]+(route.page==='chart'?'盘面':'起盘')+' · 观象';if(route.page==='cast'){nav();form();}calculate();caseStatus();
  }
  const timeRange=(key=id)=>['liuyao','meihua','bazi'].includes(key)?[1900,2100]:[1901,2099];
  function solarToLunar(){
    const [ymd,hm]=draft.datetime.split('T'),[y,m,d]=ymd.split('-').map(Number),[h,min]=hm.split(':').map(Number);
    const l=window.Solar.fromYmdHms(y,m,d,h,min,0).getLunar();
    Object.assign(draft,{ly:l.getYear(),lm:Math.abs(l.getMonth()),ld:l.getDay(),birthLeap:l.getMonth()<0,lhm:hm});
  }
  function lunarToSolar(){
    const y=Number(draft.ly),m=Number(draft.lm)*(draft.birthLeap?-1:1),day=Number(draft.ld);
    if(!Number.isInteger(y)||y<1899||y>2100||!Number.isInteger(day)||day<1||day>30||!/^\d\d:\d\d$/.test(draft.lhm)) throw Error('请填写有效的农历年月日及出生时分。');
    let solar;
    try{
      const [h,min]=draft.lhm.split(':').map(Number);
      solar=window.Lunar.fromYmdHms(y,m,day,h,min,0).getSolar();
      const check=solar.getLunar();
      if(check.getYear()!==y||check.getMonth()!==m||check.getDay()!==day)throw Error();
    }catch{throw Error('该农历日期不存在，请核对闰月及本月天数。');}
    return solar.toYmd()+'T'+draft.lhm;
  }
  const categories=['未分类','事务','学业','工作','人际','出行','其他'];
  const verdicts=['待验证','部分符合','符合','不符合','暂无法判断'];
  const metaField=(v,key,label,max=180,long=false)=>'<div class="field"><label for="meta-'+key+'">'+label+'</label>'+(long?'<textarea id="meta-'+key+'" maxlength="'+max+'" rows="3">'+escape(v[key] || '')+'</textarea>':'<input id="meta-'+key+'" maxlength="'+max+'" value="'+escape(v[key] || '')+'">')+'</div>';
  function metaForm(v){
    return metaField(v,'question','所问事项')+'<div class="two-fields"><div class="field"><label for="meta-category">占问分类</label><select id="meta-category">'+opts(categories,v.category || '未分类')+'</select></div><div class="field"><label for="meta-verificationStatus">验证状态</label><select id="meta-verificationStatus">'+opts(verdicts,v.verificationStatus||'待验证')+'</select></div></div>'+
      '<details class="art-note"><summary>补充来源、解读与验证</summary>'+metaField(v,'source','盘例来源')+metaField(v,'tag','标签')+metaField(v,'interpretation','我的解读',4000,true)+metaField(v,'otherViews','其他解法',4000,true)+metaField(v,'verification','验证反馈',4000,true)+'</details>';
  }
  function fromMetaForm(){
    const output={};for(const k of ['question','category','source','tag','interpretation','otherViews','verificationStatus','verification'])output[k]=$('#meta-'+k)?.value.trim() || '';return output;
  }
  function caseReading(v){
    if(!v)return '';
    const rows=[['占问分类',v.category],['来源',v.source],['标签',v.tag],['我的解读',v.interpretation],['其他解法',v.otherViews],['验证状态',v.verificationStatus],['验证反馈',v.verification],['备注',v.note]].filter(([,x])=>x);
    return rows.length?sect('解读与验证',table(['项目','记录'],rows)):'';
  }
  // Native date fields follow the browser locale. Echo Beijing wall time when its date order differs.
  const needsDateReading = new Intl.DateTimeFormat(undefined, {
    year:'numeric',month:'numeric',day:'numeric'
  }).formatToParts().filter(part=>part.type!=='literal').map(part=>part.type).join('-') !== 'year-month-day';
  function dateReading(value){
    const parts=/^(\d{4})-(\d\d)-(\d\d)T(\d\d:\d\d)$/.exec(value);
    return parts ? parts[1]+'年'+Number(parts[2])+'月'+Number(parts[3])+'日 '+parts[4] : '';
  }
  const studio=window.Studio;
  const toolButton=(key,full=false)=>{
    const [,name,desc,glyph]=studio.tools.find(t=>t[0]===key);
    return '<button type="button" class="tool-link" data-tool="'+key+'">'+icon(glyph)+'<span><b>'+name+'</b>'+(full?'<small>'+desc+'</small>':'')+'</span>'+icon('arrow')+'</button>';
  };
  function toolsPage(){
    set('#tools-content', [['时间与历法',['solar','reverse','terms','dates']],['命盘研究',['pair','hours','together']],['查询与换算',['hex','mountain','cycle']]].map(([label,keys])=>
      '<section><h2>'+label+'</h2><div class="tool-grid">'+keys.map(k=>toolButton(k,true)).join('')+'</div></section>').join(''));
  }
  const dayRule=()=>['qimen','liuren','jinkou','ziwei'].includes(id)||id==='bazi'&&draft.dayBoundary==='zi'?'zi':'midnight';
  function previewCast(){
    let content='',calendar='';
    if(id==='liuyao'){
      set('#companion','');return;
    }else{
      content='<div class="read-tip">'+icon(titles[id][4])+'<h2>如何读盘</h2><p>'+escape(modeHelp[id])+'</p></div>';
    }
    if(id!=='namegrid'){
      try{
        const datetime=draft.birthCalendar==='lunar'?lunarToSolar():draft.datetime;
        const late=dayRule()==='zi';
        const [min,max]=timeRange();
        if(!datetime||+datetime.slice(0,4)<min||+datetime.slice(0,4)>max)throw Error();
        const c=core.calendar({datetime,dayBoundary:dayRule()});
        if(id==='ziwei'&&datetime.slice(11,13)==='23')c.lunarText=core.calendar({datetime:studio.shift(datetime,60)}).lunarText;
        calendar='<div class="cast-calendar"><p>农历'+c.lunarText+(late&&datetime.slice(11,13)==='23'?' · 子初换日':'')+'</p>'+studio.pillars(c)+'<button type="button" data-tool="terms" data-term-date="'+c.nextTerm.time.slice(0,16).replace(' ','T')+'">'+icon('calendar')+c.nextTerm.name+'　'+c.nextTerm.time+icon('chev')+'</button></div>';
      }catch{calendar='<p class="live-meta">填写有效时间后显示四柱与节气</p>';}
    }
    const links=({liuyao:['hex','together'],bazi:['solar','reverse','hours','pair'],ziwei:['solar','hours','reverse'],almanac:['dates','terms'],xuankong:['mountain','dates'],bazhai:['mountain','dates'],namegrid:['cycle','pair']})[id]||['together','dates','terms'];
    set('#companion',content+calendar+'<div class="quick-tools">'+links.map(k=>toolButton(k)).join('')+'</div>');
  }
  function useDraft(key,params){
    const token=makeDraft(key,{method:key,kind:'draft',draft:{...blank(key),...params}});
    navigation(hashFor('cast',key,token));
  }
  function inputDate(){
    try{return draft.birthCalendar==='lunar'?lunarToSolar():draft.datetime;}catch{return '';}
  }
  function timeLabel(d){
    const source=window.TimeTools.solarSource(d.solarMeta,d.datetime);
    return source?(source.kind==='mean'?'平太阳时':'真太阳时'):'北京时间';
  }
  function solarNote(d){
    const m=window.TimeTools.solarSource(d.solarMeta,d.datetime);
    if(!m)return '';
    return '<p class="solar-note">'+timeLabel(d)+'入盘，原钟时 '+dateReading(m.civil)+'（UTC'+(m.zone>=0?'+':'')+m.zone+'，经度 '+m.longitude+'°）。交节以校正后的钟面查北京时间表。</p>';
  }
  function setDate(datetime,dayBoundary,solarMeta){
    const values={datetime,solarMeta,birthCalendar:'solar'};
    if(id==='bazi'&&dayBoundary)values.dayBoundary=dayBoundary;
    Object.assign(draft,values);edited();recalc();
  }
  function showHexes(){
    const list=studio.filterHex($('#hex-search').value,$('#hex-palace').value);
    set('#hex-results',list.map(h=>'<button data-gua="'+h.number+'">'+studio.symbol(h)+'<span><small>'+String(h.number).padStart(2,'0')+'　'+h.palace+'宫</small>'+h.name+'</span></button>').join('')||'<p>没有匹配的卦，请更换关键词或卦宫。</p>');
  }
  function showMountain(){
    try{
      const m=studio.mountain($('#mountain-angle').value);
      const ok=m.direct;
      set('#mountain-result','<h3>坐'+m.sitting+'向'+m.facing+'</h3><p>'+m.bearing+'方　中线 '+m.center+'°　偏差 '+m.deviation+'°</p><p class="hint">每山 15°，正北为 0°，顺时针计。分界点归下一山。玄空仅支持居中 9° 的正向下卦。'+(ok?'':'当前角度涉及兼向，请另核替星。')+'</p><div class="dialog-actions"><button class="btn" data-sit="'+m.sitting+'">填入八宅</button>'+(ok?'<button class="btn" data-house="'+m.sitting+'">填入玄空</button>':'')+'</div>');
    }catch(e){$('#mountain-result').textContent=e.message;}
  }
  function showCycle(){
    const t=$('#cycle-query').value.trim();
    const rows=studio.cycle().filter(row=>row.some(v=>v.includes(t)));
    set('#cycle-list',rows.length?table(['干支','纳音','所属旬','旬空'],rows):'<p>无此干支或纳音。</p>');
  }
  const simultaneous=['bazi','ziwei','meihua','qimen','liuren','xiaoliuren','jinkou','taiyi','xuankong','almanac'];
  function multiParams(key){
    const gender=$('#multi-gender').value;
    const d={...fresh(key),datetime:$('#multi-date').value};
    const spec=catalog().find(x=>x.id===key);
    for(const f of spec?.fields||[])d[f.key]=f.default??f.options?.[0]?.value;
    if(key==='bazi')d.gender=gender;
    if(key==='ziwei')d.gender=gender==='male'?'男':'女';
    return d;
  }
  function multiCharts(){
    const date=$('#multi-date').value;
    if(!date||date<'1901'||date>'2099-12-31T23:59'){set('#multi-result','请填写 1901 至 2099 年的完整时间。');return;}
    set('#multi-result',simultaneous.map(key=>{
      const d=multiParams(key);
      let content='';
      try{
        if(key==='bazi')content=core.calendar(d).pillars.join('　');
        else if(key==='meihua'){const x=core.meihua(d);content=x.base.name+' → '+x.changed.name+'　'+x.relationship;}
        else{const x=extras.calculate(key,d);content=[x.title,...x.facts.slice(0,3).map(f=>f.label+' '+f.value)].join('　');}
      }catch(e){return '<p>'+titles[key][0]+'　'+escape(e.message)+'</p>';}
      return '<button class="tool-link" data-multi="'+key+'"><span><b>'+titles[key][0]+'</b><small>'+escape(content)+'</small></span>'+icon('arrow')+'</button>';
    }).join(''));
  }
  function openTool(key,reference){
    const active=route.page==='cast'||route.page==='chart',date=active?inputDate():nowBeijing();
    if(modal.open)dismiss();
    if(['reverse','solar','dates','terms'].includes(key)){
      window.TimeTools.open(key,reference||date||nowBeijing(),(value,boundary,selectedTool=key,solarMeta)=>{
        const method=selectedTool==='reverse'?'bazi':active&&id!=='namegrid'?id:selectedTool==='solar'?'bazi':'almanac';
        const [min,max]=timeRange(method),y=Number(value.slice(0,4));
        if(y<min||y>max)return titles[method][0]+'限 '+min+' 至 '+max+' 年，请重新选择时间。';
        if(route.page==='cast'&&method===id)setDate(value,boundary,solarMeta);
        else useDraft(method,{datetime:value,solarMeta,...(boundary&&method==='bazi'?{dayBoundary:boundary}:{})});
      },active?dayRule():'midnight',active?draft.solarMeta:null);return;
    }
    if(['pair','hours'].includes(key)){
      window.GXPartners.open(key,active?date:'',(datetime,gender,dayBoundary)=>useDraft('bazi',{datetime,gender,dayBoundary}),records,active&&id==='bazi'?draft:{});return;
    }
    if(key==='hex'){
      dialog(key,'六十四卦','<div class="two-fields"><div class="field"><label for="hex-search">卦名、序号或上下卦</label><input type="search" id="hex-search" placeholder="如 晋、35、离坤…"></div><div class="field"><label for="hex-palace">卦宫</label><select id="hex-palace">'+opts([['','全部八宫'],...[...'乾兑离震巽坎艮坤']],'')+'</select></div></div><p class="hint">选卦后新建六爻草稿，可重新指定动爻。返回可查看原稿。</p><div id="hex-results"></div>');showHexes();
    }else if(key==='mountain'){
      dialog(key,'二十四山','<div class="field"><label for="mountain-angle">坐山度数（非朝向）</label><input type="number" id="mountain-angle" min="0" max="360" step="any" value="0"></div><div id="mountain-result" aria-live="polite"></div>');showMountain();
    }else if(key==='cycle'){
      dialog(key,'干支速查','<div class="field"><label for="cycle-query">干支、纳音、旬首或旬空</label><input type="search" id="cycle-query" placeholder="如 甲子、海中金…"></div><div id="cycle-list"></div>');showCycle();
    }else if(key==='together'){
      dialog(key,'同刻多盘','<div class="field"><label for="multi-date">公历时间（北京时间）</label><input type="datetime-local" id="multi-date" value="'+escape(date||nowBeijing())+'"></div><div class="field"><label for="multi-gender">命盘性别</label><select id="multi-gender">'+opts([['male','男'],['female','女']],active&&['female','女'].includes(draft.gender)?'female':'male')+'</select></div><p class="hint">各门类采用默认规则，奇门、大六壬、金口诀与紫微按子初换日，金口诀默认午分。点选一项带入参数再排盘。</p><div id="multi-result"></div>');multiCharts();
    }
  }
  document.addEventListener('keydown',event=>{
    if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'&&!document.querySelector('dialog[open]')){
      event.preventDefault();openDirectory();
    }
  });
  document.addEventListener('input',e=>{
    if(e.target.id==='hex-search')showHexes();
    if(e.target.id==='mountain-angle')showMountain();
    if(e.target.id==='cycle-query')showCycle();
  });
  document.addEventListener('change',e=>{
    if(['archive-method','archive-order'].includes(e.target.id))filterArchive();
    if(e.target.id==='hex-palace')showHexes();
    if(['multi-date','multi-gender'].includes(e.target.id))multiCharts();
  });
  function editTime(html){
    if(id==='namegrid'||draft.birthCalendar==='lunar')return html;
    const step=(n,label,title)=>'<button type="button" data-shift="'+n+'" aria-label="'+title+'" title="'+title+'">'+label+'</button>';
    const options=id==='bazi'||id==='ziwei'?'solar':id==='almanac'?'dates':'terms';
    return html+'<div class="date-actions">'+step(-1440,'−1 日','前一天')+step(-120,'− 时辰','前一时辰')+
      step(0,'此刻','设为当前北京时间')+step(120,'+ 时辰','后一时辰')+step(1440,'+1 日','后一天')+
      '<button type="button" data-tool="'+options+'">'+studio.tools.find(t=>t[0]===options)[1]+'</button></div>';
  }
  function form(){
    const natal=['bazi','ziwei'].includes(id),[minYear,maxYear]=timeRange();
    let html=natal?selectField('birthCalendar','出生日期历法',[['solar','公历'],['lunar','农历']],draft.birthCalendar || 'solar'):'';
    if(natal && draft.birthCalendar==='lunar'){
      html+=inputField('ly','农历年','number',draft.ly,'min="1899" max="2100" step="1"')+'<div class="two-fields">'+selectField('lm','农历月',Array.from({length:12},(_,i)=>[i+1,(i+1)+'月']),draft.lm)+inputField('ld','农历日','number',draft.ld,'min="1" max="30" step="1"')+'</div>'+toggle('birthLeap','闰月',draft.birthLeap)+inputField('lhm','出生时分（北京时间）','time',draft.lhm);
    }else if(id!=='namegrid')html+=inputField('datetime',natal?'出生时间（北京时间）':'起盘时间（北京时间）','datetime-local',draft.datetime,'min="'+minYear+'-01-01T00:00" max="'+maxYear+'-12-31T23:59"');
    html=editTime(html);
    if(id==='liuyao'){
      html=singleEditor();
      const existing=$('#inputs details.six-options');
      const expanded=existing?.dataset.token===route.token ? existing.open : history.state?.sixOptions===true;
      html+='<details class="six-options" data-token="'+escape(route.token)+'"'+(expanded?' open':'')+'><summary>盘面选项</summary>'+selectField('focusRelation','用神 · 标出所关注的六亲',[['','暂不标记'],...['父母','兄弟','子孙','妻财','官鬼']],draft.focusRelation||'');
      html+='<div class="subsec"><div class="section-header">'+icon('settings')+'<h3>盘面显示</h3></div>'+'<div class="spirit-controls">'+toggle('showSpirits','显示神煞',draft.showSpirits)+'<button class="text-btn" type="button" data-action="spirits">管理</button></div>'+toggle('showHidden','显示伏神',draft.showHidden!==false)+(draft.showHidden!==false?toggle('allHidden','显示全部伏藏爻',draft.allHidden):'')+'</div></details>';
    }else if(id==='bazi'){
      html+=selectField('gender','排运性别',[['male','男'],['female','女']],draft.gender)+selectField('dayBoundary','换日规则',[['midnight','零时换日'],['zi','晚子时（23 时）换日']],draft.dayBoundary)+inputField('flowYear','查看流年（立春年）','number',draft.flowYear || Number(draft.datetime.slice(0,4)) || new Date().getFullYear(),'min="1900" max="2100" step="1"');
    }else if(id==='meihua'){
      html+=selectField('method','起卦方式',[['time','农历年月日时'],['numbers','两数起卦'],['three','三数起卦'],['trigrams','指定上下卦与动爻']],draft.method);
      if(['numbers','three'].includes(draft.method))html+='<div class="two-fields">'+inputField('a','上卦报数','number',draft.a,'min="1" max="99999999" step="1"')+inputField('b','下卦报数','number',draft.b,'min="1" max="99999999" step="1"')+'</div>';
      if(draft.method==='three')html+=inputField('c','动爻报数','number',draft.c ?? 3,'min="1" max="99999999" step="1"');
      if(draft.method==='trigrams'){
        const choices=[...'乾兑离震巽坎艮坤'];
        html+=selectField('upper','上卦',choices,draft.upper||'乾')+selectField('lower','下卦',choices,draft.lower||'兑')+selectField('moving','动爻',levels.map((s,i)=>[i+1,s+'爻']),draft.moving||1);
      }
    }else{
      html+=(definition()?.fields || []).filter(f=>{
        if(id==='xiaoliuren' && f.key.startsWith('num'))return draft.method==='三数起课';
        if(id==='xuankong' && ['housePeriod','houseSitting','overlay'].includes(f.key))return draft.period==='宅命下卦';
        if(id==='ziwei'&&f.key==='targetYear')return draft.limit==='大限流年叠盘';return true;
      }).map(f=>f.type==='select'?selectField(f.key,f.label,(f.options||[]).map(o=>typeof o==='object'?[o.value,o.label]:o),draft[f.key]):inputField(f.key,f.label,f.type==='number'?'number':'text',draft[f.key],(f.min!==undefined?' min="'+Number(f.min)+'"':'')+(f.max!==undefined?' max="'+Number(f.max)+'"':''))).join('');
    }
    if(id!=='namegrid'){
      html=html.replace('（北京时间）','（'+timeLabel(draft)+'）');
      if(id!=='liuyao'&&needsDateReading&&draft.birthCalendar!=='lunar')
        html=html.replace('<div class="date-actions">','<span id="date-reading">'+dateReading(draft.datetime)+'</span><div class="date-actions">');
      html='<div id="solar-note">'+solarNote(draft)+'</div>'+html;
    }
    const controls=id==='liuyao'
      ? '<button type="button" data-action="ask" class="ask'+(draft.question?' has':'')+'">'+icon('note')+(draft.question?'已填占问':'占问')+'</button><button class="btn primary" type="submit">排盘'+icon('arrow')+'</button>'
      : '<button class="btn primary" type="submit">'+icon('cast')+'生成并查看盘面</button>';
    set('#inputs',html+'<div class="form-actions">'+controls+'</div><div id="form-error" class="form-error" role="status"></div>');
    if(id==='liuyao')$('#inputs .below').after($('#inputs .form-actions'),$('#form-error'));
    if($('#date-reading')&&$('#f-datetime'))$('#f-datetime').setAttribute('aria-describedby','date-reading');
  }
  const clone = value=>JSON.parse(JSON.stringify(value));
  function calculate(commit=false){
    const errorBox=$('#form-error');
    if(route.page==='cast'&&!commit){previewCast();stashDraft();result=null;displayed=null;if(errorBox)errorBox.textContent='';return false;}
    try{
      if(['bazi','ziwei'].includes(id)&&draft.birthCalendar==='lunar')draft.datetime=lunarToSolar();
      if(!draft.datetime || !/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(draft.datetime))throw Error('请填写完整的北京时间。');
      const [minYear,maxYear]=timeRange();if(draft.datetime<minYear+'-01-01T00:00' || draft.datetime>maxYear+'-12-31T23:59')throw Error('请使用 '+minYear+' 年至 '+maxYear+' 年之间的日期。');
      if(id==='liuyao'){
        if(draft.mode==='coins' && draft.coins.length!==6)throw Error('摇满六爻后即可生成盘面。');
        const input={spiritConfig:draft.spiritConfig,focusRelation:draft.focusRelation||'',datetime:draft.datetime,showSpirits:draft.showSpirits,hidden:draft.showHidden===false?'none':draft.allHidden?'all':'missing'};
        if(draft.mode==='name'&&!draft.name)throw Error('请先选择本卦，或改用逐爻指定、三钱起卦。');
        if(draft.mode==='name'){input.name=draft.name;input.moving=draft.moving;}else input.lines=draft.mode==='coins'?draft.coins:draft.lines;
        result=core.liuyao(input);
      }else if(id==='bazi')result=core.bazi(draft);
      else if(id==='meihua')result=core.meihua({...draft,a:Number(draft.a),b:Number(draft.b),c:Number(draft.c??3),moving:Number(draft.moving||1)});
      else result=extras.calculate(id,draft);
      displayed=clone(draft);$('#save-btn').disabled=false;if(errorBox)errorBox.textContent='';if(route.page==='chart')renderResult();return true;
    }catch(e){result=null;displayed=null;$('#save-btn').disabled=true;const msg=e?.message || '请检查输入';if(errorBox)errorBox.textContent=msg;if(route.page==='chart')set('#result','<p class="empty">'+escape(msg)+'</p>');return false;}
  }
  const sect=(label,html)=>'<section class="result-section"><h3>'+escape(label)+'</h3>'+html+'</section>';
  const line=(yang,moving=false,decorative=false)=>'<span class="yao '+(moving?'moving':'')+'" '+(decorative?'aria-hidden="true"':'role="img" aria-label="'+(yang?'阳爻':'阴爻')+'"')+'><i></i>'+(yang?'':'<i></i>')+'</span>';
  const symbol=h=>'<span class="hex-lines" aria-hidden="true">'+h.bits.map(v=>line(Number(v)===1,false,true)).join('')+'</span>';
  const hexId=(h,label)=>'<div class="hex-id">'+symbol(h)+'<div><small>'+escape(label)+'</small><h3>'+escape(h.name)+'</h3><p>'+escape(h.palace)+'宫 · '+escape(h.stage)+'</p></div></div>';
  const table=(headers,rows)=>'<div class="table-wrap" role="region" aria-label="数据表" tabindex="0"><table class="data-table">'+(headers.length?'<thead><tr>'+headers.map(n=>'<th scope="col">'+escape(n)+'</th>').join('')+'</tr></thead>':'')+'<tbody>'+rows.map(row=>'<tr>'+row.map((v,i)=>i===0?'<th scope="row">'+escape(v)+'</th>':'<td>'+escape(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  const pills=arr=>'<div class="pill-row">'+arr.map(x=>'<span class="pill"><b>'+escape(x.label ?? x.name)+'</b>'+escape(x.value)+'</span>').join('')+'</div>';
  const values=arr=>'<div class="values">'+arr.map(x=>'<div><small>'+escape(x.label)+'</small><strong>'+escape(x.value)+'</strong></div>').join('')+'</div>';
  const role=v=>v?'<span class="role '+(v==='应'?'response':'')+'">'+escape(v)+'</span>':'';
  const detail=rows=>'<details class="art-note"><summary>排盘规则与适用范围</summary>'+rows.filter(Boolean).map(v=>'<p class="note">'+escape(v)+'</p>').join('')+'</details>';
  function baziBoard(r){
    const sel=r.selected,pro=draft.baziView==='flow',c=r.calendar;
    const cols=pro?[sel.column,sel.periodColumn,...r.columns]:r.columns;
    const heads=pro?['流年','大运','年柱','月柱','日柱','时柱']:['年柱','月柱','日柱','时柱'];
    const hits=window.BaziStars.evaluate({pillars:c.pillars,columns:cols.map(x=>x?.pillar||null)});
    const status={beforeBirth:'出生前',preLuck:'未交首运',afterTable:'超出八运'}[sel.status]||'';
    const palette=element=>({木:'wood',火:'fire',土:'earth',金:'metal',水:'water'}[element]||'');
    const cellClass=i=>heads[i]==='日柱'?'day-master':(pro&&i<2?'overlay-col':'');
    const band=(label,fn)=>'<tr><th scope="row">'+label+'</th>'+cols.map((x,i)=>'<td class="'+cellClass(i)+'">'+(x?fn(x,i):'—')+'</td>').join('')+'</tr>';
    const glyph=(x,idx)=>'<b class="stem '+palette(x.element[idx])+'">'+escape(idx?x.branch:x.stem)+'</b>';
    const showFine=history.state?.baziFine===true;
    let html='<div class="birth-dates"><span>公历 <b>'+escape(displayed.datetime.replace('T',' '))+'</b> '+timeLabel(displayed)+'</span><span>农历 <b>'+escape(c.lunarText)+'</b></span></div>';
    html+='<div class="bazi-switch" aria-label="八字读盘方式">'+[['natal','四柱命盘'],['flow','岁运合参']].map(([key,v])=>'<button data-bazi-view="'+key+'" aria-pressed="'+((key==='flow')===pro)+'">'+v+'</button>').join('')+'</div>';
    if(pro)html+='<p class="bazi-selection">'+escape(sel.year)+' '+escape(sel.column.pillar)+'年 · '+(sel.periodColumn?escape(sel.periodColumn.pillar)+'大运':status)+'</p>';
    html+='<div class="bazi-scroll"><table class="pillar-board bazi-paper '+(pro?'professional':'natal')+'" aria-label="'+(pro?'流年、大运及本命四柱':'本命四柱')+'"><colgroup><col class="row-label-col">'+cols.map(()=>'<col>').join('')+'</colgroup><thead><tr><th scope="col">柱位</th>'+heads.map((v,i)=>'<th scope="col" class="'+cellClass(i)+'">'+v+'</th>').join('')+'</tr></thead><tbody>';
    html+=band('主星',x=>escape(x.stemGod))+band('天干',x=>glyph(x,0))+band('地支',x=>glyph(x,1))+band('藏干',x=>x.hidden.map(h=>'<span class="hidden-stem">'+escape(h.stem)+'</span>').join(''));
    html+='</tbody><tbody id="bazi-fine"'+(showFine?'':' hidden')+'>';
    html+=band('副星',x=>x.hidden.map(h=>'<span class="hidden-stem">'+escape(h.god)+'</span>').join(''))+band('星运',x=>escape(x.stage))+band('自坐',x=>escape(x.selfStage))+band('空亡',x=>escape(x.voidBranches))+band('纳音',x=>escape(x.nayin));
    html+=band('神煞',(_,i)=>hits[i].length?hits[i].map(h=>'<span class="pillar-star">'+escape(h.name)+'</span>').join(''):'<span aria-label="本组无命中">—</span>')+'</tbody></table></div>';
    html+='<button type="button" class="column-details" data-action="bazi-details" aria-controls="bazi-fine" aria-expanded="'+showFine+'">'+(showFine?'收起':'展开')+'柱内细目 <small>副星、星运、自坐等</small></button>';
    if(pro){
      const period=r.luck[sel.periodIndex],years=period?.years||[{year:sel.year,pillar:sel.column.pillar,age:sel.age,smallPillar:sel.smallPillar}];
      const month=r.flow.monthRows[baziMonth]||r.flow.monthRows[0];
      const choose=(key,label,options)=>'<div class="flow-choice"><label for="bazi-'+key+'">'+label+'</label><select id="bazi-'+key+'">'+options+'</select></div>';
      const option=(value,label,selected,disabled=false)=>'<option value="'+escape(value)+'"'+(selected?' selected':'')+(disabled?' disabled':'')+'>'+escape(label)+'</option>';
      const periods=(period?'':option('',status,true,true))+r.luck.map((x,i)=>option(i,x.pillar+' · '+x.year+'–'+x.endYear+' · '+x.age+'–'+x.endAge+'岁',i===sel.periodIndex,x.year>2100||x.endYear<1900)).join('');
      const annual=years.map(y=>option(y.year,y.year+' '+y.pillar+(y.smallPillar?' · 小运'+y.smallPillar:'')+(y.age!=null?' · '+y.age+'岁':''),y.year===sel.year,y.year<1900||y.year>2100)).join('');
      const monthly=r.flow.monthRows.map((m,i)=>option(i,'第'+m.month+'节月 · '+m.term+' '+m.pillar,m===month)).join('');
      const printed=(period?period.pillar+'大运 '+period.year+'–'+period.endYear:status)+' · '+sel.year+' '+sel.column.pillar+'年'+(sel.smallPillar?' · 小运'+sel.smallPillar:'');
      html+=sect('岁运选读','<p class="print-selection">'+escape(printed)+'</p><div class="flow-choices">'+choose('period','大运',periods)+choose('year','流年 · 小运',annual)+choose('month','节月',monthly)+'</div><p class="month-detail"><b>'+escape(month.term)+' · '+escape(month.pillar)+' · '+escape(month.stemGod)+'</b><span>'+escape(month.starts)+' 至 '+escape(month.ends)+'（北京时间）</span></p>');
    }
    html+='<details class="art-note"><summary>起运、交运与岁界</summary><p>'+escape(r.direction)+'，出生后 '+escape(r.startAge)+' 起运。首次交运 '+escape(r.luckStart)+'（北京时间）。</p>'+(pro?'<p>'+escape(sel.boundaryNote)+'</p><p>流年从立春起算；小运从时柱依大运方向按虚岁进退。查看其他年份可返回修改流年。</p>':'')+'</details>';
    html+='<details class="art-note natal-rules"><summary>柱内取法与四项神煞依据</summary><p>主星取日干对柱干的十神，副星与同列藏干顺序对应。星运从日干查本柱地支，自坐从该柱天干查自身地支。神煞本版列天乙贵人、驿马、将星、华盖；破折号表示本组无命中。</p>'+hits.map((entries,i)=>entries.map(h=>'<p><b>'+heads[i]+' · '+escape(h.name)+'</b> '+escape(h.sources.map(s=>s.label+s.input+'查'+s.target).join('、'))+'。'+escape(h.source)+'</p>').join('')).join('')+'</details>';
    html+='<details class="art-note"><summary>五行数量、胎元与命身宫</summary>'+pills(Object.entries(r.elementCounts).map(([label,value])=>({label,value})))+pills([{label:'胎元',value:r.taiyuan},{label:'命宫',value:r.minggong},{label:'身宫',value:r.shengong}])+'</details>';
    return html+detail(['以节气划分年柱与月柱，按所选钟面排盘。当前'+(displayed.dayBoundary==='zi'?'晚子时换日。':'零时换日。')+'本盘采用'+timeLabel(displayed)+'。',r.note]);
  }
  function changeBaziSelection(control){
    const idx=Number(control.value);
    if(control.id==='bazi-month'){
      if(!Number.isInteger(idx)||!result.flow.monthRows[idx])return;
      baziMonth=idx;viewState({baziMonth});renderResult();
    }else{
      const period=control.id==='bazi-period'?result.luck[idx]:null;
      const year=period?(idx===result.selected.periodIndex?result.selected.year:Math.max(1900,period.year)):idx;
      if(!Number.isInteger(year)||year<1900||year>2100)return;
      draft.flowYear=year;edited();recalc();
    }
    byId(control.id)?.focus({preventScroll:true});
  }
  const chartStars=r=>r.spirits.map(item=>[item.name,item.defined?item.value:'未定']);
  const rShort=v=>({'兄弟':'兄','父母':'父','子孙':'孙','官鬼':'官','妻财':'财'})[v.relation];
  const rSpirit=v=>({'勾陈':'勾','朱雀':'雀','青龙':'龙','玄武':'玄','白虎':'虎','螣蛇':'蛇'})[v.spirit]||v.spirit[0];
  const rMethod=()=>({lines:'指定起卦',coins:'三钱起卦',name:'卦名起卦'})[displayed.mode];
  function rStage(r,changed){
    const hex=changed?r.changed:r.base;
    const branches='子丑寅卯辰巳午未申酉戌亥';
    const nums=r.rows.map(v=>branches.indexOf((changed?v.changed:v).branch));
    const all=fn=>[0,1,2].every(i=>fn(nums[i],nums[i+3]));
    const mark=all((a,b)=>(a+b)%12===1)?'(六合)':all((a,b)=>Math.abs(a-b)===6)?'(六冲)':'';
    return hex.palace+'宫('+hex.stage+')'+mark;
  }
  function rDate(){
    return dateReading(displayed.datetime).replace(/(\d\d):(\d\d)$/,'$1时$2分')
  }
  function rXun(r){return window.LunarUtil.getXun(r.calendar.pillars[2])}
  function sixSheet(r,question){
    const c=r.calendar,pair=r.rows.some(x=>x.moving),stars=chartStars(r);
    const title=(h,after)=>`<div data-hex="${after?'changed':'base'}" aria-label="${after?'变卦':'本卦'} ${h.name}"><div class="ref-name"><span>${after?'变卦':'本卦'}</span><div class="hex-name">${h.name}</div></div><small>${rStage(r,after)}${pair?'':' · 静卦'}</small></div>`;
    const kin=v=>`<td class="ref-kin ${v.isFocus?'ref-focus':''}" aria-label="${v.relation+v.stem+v.branch+v.element}">${rShort(v)}<span>${v.stem+v.branch}</span></td>`;
    const glyph=(x,after=false)=>{
      const v=after?x.changed:x;
      const name=levels[x.position-1]+'爻，'+(v.yang?'阳':'阴')+(x.moving?'动':'静')+(v.role?'，'+v.role:'');
      const g=line(v.yang,x.moving,true)+'<span class="ref-role">'+v.role+'</span>';
      return `<td class="drawing">${after?`<span class="after-line" aria-label="变卦${name}">${g}</span>`:`<button type="button" data-line-edit="${x.position-1}" aria-label="查看或编辑${name}">${g}</button>`}</td>`;
    };
    const rows=[...r.rows].reverse().map(x=>{
      const f=x.hidden;
      const hidden=f?`<span class="${f.isFocus?'ref-focus':''}" title="${f.relation+f.stem+f.branch+f.element}">${rShort(f)+f.stem+f.branch}</span>`:'';
      const mark=x.moving?x.yang?'○':'X':'';
      return `<tr class="${x.moving?'mov':''}" data-position="${x.position}"><th scope="row" aria-label="${levels[x.position-1]}爻 ${x.spirit}">${rSpirit(x)}</th><td class="ref-hidden">${hidden}</td>${kin(x)}${glyph(x)}${pair?`<td class="ref-motion">${mark}</td>${kin(x.changed)}${glyph(x,true)}`:''}</tr>`
    }).join('');
    const note=displayed.coordNote??contexts.get(id)?.record?.note??'';
    return `<article class="ref-sheet">
       <div class="ref-date"><time datetime="${escape(displayed.datetime)}">${rDate()}</time>
       <div class="ref-pillars">${c.pillars.map((v,i)=>`<span><strong>${v}</strong>${'年月日时'[i]}</span>`).join(' ')}</div>
       <div class="ref-cycle">旬空 <b>${c.voidBranches}</b> 旬首 <b>${rXun(r)}</b> <span class="ref-mode">${rMethod()}</span></div></div>
       ${stars.length?`<button type="button" data-action="ref-stars" aria-label="查看神煞来源与落位" class="ref-stars${stars.some(([k,v])=>k.length>2||v.length>2)?' long':''}">${stars.map(([k,v])=>`<span>${escape(k)}<em>${escape(v)}</em></span>`).join('')}</button>`:''}
       <div class="ref-board ${pair?'':'ref-static'}">
         <hr><div class="ref-heading">${title(r.base,false)}${pair?title(r.changed,true):''}</div>
         <table class="ref-matrix" aria-label="六神、伏神、本卦${pair?'与变卦':''}，从上爻至初爻"><tbody>${rows}</tbody></table><hr>
       </div>
       ${route.undoToken?'<button type="button" class="text-btn" data-action="undo-line">撤回改爻</button>':''}
       <div class="ref-notes"><label>占问<textarea rows="1" data-note="question" maxlength="180" aria-label="占问" placeholder="所问之事">${escape(displayed.question??question)}</textarea></label>
       <label>笔记<textarea rows="1" data-note="coordNote" maxlength="4000" aria-label="背景、断语、反馈" placeholder="背景、断语、反馈">${escape(note)}</textarea></label></div>
    </article>`;
  }
  function fitNote(el){
    el.style.height='auto';el.style.height=el.scrollHeight+'px';
  }
  document.addEventListener('input',e=>{
    const el=e.target,key=el.dataset.note;
    if(route.page!=='chart'||id!=='liuyao'||!['question','coordNote'].includes(key)||!el.closest('.ref-notes'))return;
    fitNote(el);displayed[key]=draft[key]=el.value;saveReading();
    const parent=loadState('cast',id,route.origin);
    if(parent)storeState('cast',id,route.origin,{...parent,draft:{...parent.draft,[key]:el.value}});
  });
  window.addEventListener('resize',()=>document.querySelectorAll('.ref-notes textarea').forEach(fitNote));
  function sheetActions(a){
    if(id!=='liuyao'||route.page!=='chart')return false;
    if(a==='ref-stars'){
      const list=result.spirits.map(x=>`<div><strong>${escape(x.name)}</strong> ${escape(x.defined?x.value:'未定义')} <small>${escape(ruleHits(x))}</small><p>${escape(x.source)}</p></div>`).join('');
      dialog('stars','神煞与取法',`<div class="ref-list">${list}</div>`);return true
    }
    if(a==='ref-more'){
      const meta=contexts.get(id)?.record;
      dialog('reading','本盘研读',`<p>${rDate()} · ${timeLabel(displayed)}<br>农历 ${result.calendar.lunarText}</p>
       <p>点本卦爻线可查看爻位详情。红色为动爻，○ 为阳动，X 为阴动。六亲以本卦宫五行为准，伏神取本宫纯卦。</p>${window.GXInsights?.render(id,result,displayed)||''}${meta?caseReading(meta):''}`);return true
    }
    return false
  }


  function renderResult(){
    const r=result,c=r.calendar;
    const stamp=['namegrid','bazi','liuyao'].includes(id)?'':'<div class="info-bar"><span>'+icon('clock')+escape(displayed.datetime.replace('T',' '))+' '+timeLabel(displayed)+'</span>'+(c?.lunarText?'<span>'+escape(c.lunarText)+'</span>':'')+'</div>';
    let html='';
    const cmeta=contexts.get(id)?.record,question=displayed.question||cmeta?.question||'';
    if(id==='liuyao'){
      html=sixSheet(r,question);
    }else if(id==='bazi'){
      html=baziBoard(r);
    }else if(id==='meihua'){
      html='<div class="meihua">'+hexId(r.base,'本卦')+hexId(r.mutual,'互卦')+hexId(r.changed,'变卦')+'</div>';
      html+=sect('体用与动爻',values([{label:'体卦',value:r.body+' · '+r.bodyElement},{label:'用卦',value:r.use+' · '+r.useElement},{label:'体用关系',value:r.relationship},{label:'动爻',value:levels[r.moving-1]+'爻'}]));
      if(r.inverse && r.reversed)html+=sect('错卦与综卦','<div class="pair">'+hexId(r.inverse,'错卦')+'<span></span>'+hexId(r.reversed,'综卦')+'</div>');
      html+='<details class="art-note"><summary>起卦推演</summary><p>'+escape(r.calculation)+'</p></details>'+detail(['先天八卦数取上卦、下卦；动爻所在经卦为用，另一经卦为体。',r.note]);
    }else{
      html='<h3 class="chart-title">'+escape(r.title)+'</h3>'+(r.subtitle?'<p class="subline">'+escape(r.subtitle)+'</p>':'');
      if(r.facts?.length)html+=pills(r.facts.slice(0,3));
      if(r.grid?.cells?.length)html+=board(r);
      for(const s of r.sections || []){
        if(id==='jinkou'&&s.title==='四位')continue;
        const rows=(s.rows||[]).map(v=>Array.isArray(v)?v:[v.label,v.value]),content=table(s.headers||[],rows);
        const secondary=['定局依据','发用依据','顺数过程','三盘入中','入局'].includes(s.title)||s.title.startsWith('十二时辰');
        html+=secondary?'<details class="art-note"><summary>'+escape(s.title)+'</summary>'+content+'</details>':sect(s.title,content);
      }
      if(r.facts?.length>3)html+='<details class="art-note"><summary>完整盘式参数</summary>'+pills(r.facts.slice(3))+'</details>';
      if(r.notes?.length)html+=detail(r.notes);
    }
    if(id==='liuyao')requestAnimationFrame(()=>document.querySelectorAll('.ref-notes textarea').forEach(fitNote));
    html=solarNote(displayed)+html;
    if(id!=='liuyao')html+=window.GXInsights?.render(id,r,displayed)||'';
    const topic=question&&id!=='liuyao'?'<p class="case-question"><b>所问</b>'+escape(question)+'</p>':'';
    set('#result','<div class="result-body">'+stamp+topic+html+(cmeta&&id!=='liuyao'?'<details class="art-note"><summary>盘例解读与验证</summary>'+caseReading(cmeta)+'</details>':'')+'</div>');

  }
  // Render only the local result. Exclude case notes even if expanded by the reader.
  async function chartImage(){
    const title=titles[id][0]+' · 观象';
    dialog('image','导出盘面图片','<p class="hint" role="status">正在本机生成图片…</p>');
    const target=$('#modal-content .dialog-body'),source=$('#result');
    try{
      await document.fonts.ready;
      const canvas=await window.html2canvas(source,{
        windowWidth:1040,scale:2,backgroundColor:'#fff',logging:false,
        onclone:doc=>{
          const box=doc.querySelector('#result');
          // Results are measured independently of phone width or the user's scroll position.
          box.style.cssText='padding:24px;background:white;width:860px';
          box.querySelectorAll('.ref-notes,[data-action=undo-line],.case-question,.six-question,.solar-note,.six-line-hint,.six-foot,.column-details,.flow-choices,.bazi-switch,.dialog-actions,.six-caption button,.gx-insights,.art-note,.six-notes').forEach(el=>el.remove());
          const header=doc.createElement('h2');header.style.cssText='text-align:center;margin:0 0 10px;font:700 24px var(--serif)';
          header.textContent=title;box.prepend(header);
          const printed=box.querySelector('.print-selection');if(printed)printed.style.display='block';
          box.querySelectorAll('button').forEach(el=>el.style.boxShadow='none');
        }
      });
      if(!target.isConnected)return;
      if(!canvas.width||!canvas.height)throw Error();
      const src=canvas.toDataURL('image/png');
      if(!src.startsWith('data:image/png'))throw Error();
      target.innerHTML='<p class="hint">已省略占问和复盘笔记。图片含排盘时间，请核对后再分享。</p><img id="chart-preview" alt="盘面图片预览">';
      const img=target.querySelector('img');img.src=src;
      const download=document.createElement('a');
      download.className='btn primary';download.href=src;download.download=titles[id][0]+'-'+nowBeijing().slice(0,10)+'.png';
      download.textContent='下载 PNG';target.prepend(download);
    }catch{
      target.textContent='图片生成失败。可返回「更多」选择打印盘面或复制文字盘。';
    }
  }
  function chartText(){
    const copy=$('#result').cloneNode(true);copy.removeAttribute('id');copy.setAttribute('aria-hidden','true');
    copy.style.cssText='position:absolute;left:-10000px;top:0;width:700px';
    copy.querySelectorAll('details').forEach(entry=>entry.open=true);
    copy.querySelector('#bazi-fine')?.removeAttribute('hidden');
    copy.querySelectorAll('.flow-choices,.column-details,.bazi-switch,.six-foot label,.six-foot select,.six-question[open]>summary,.six-stars .star-list,.six-notes>summary').forEach(el=>el.remove());
    const selected=copy.querySelector('.print-selection');if(selected)selected.style.display='block';
    document.body.append(copy);
    try{return copy.innerText.trim();}finally{copy.remove();}
  }
  function board(r){
    const g=r.grid,ring=g.columns===4 && g.cells.length===16 && [5,6,9,10].every(i=>g.cells[i]==null);
    if(id==='jinkou')return '<div class="diagram-hint"><span>四位课式</span>自上而下读四位 · 点行查看</div><div class="board four-positions">'+g.cells.map((c,i)=>'<button class="grid-cell" data-palace="'+i+'"><b>'+escape(c.title)+'</b>'+(c.lines||[]).map(v=>'<span class="palace-line">'+escape(v)+'</span>').join('')+'</button>').join('')+'</div>';
    if(id==='xiaoliuren'){
      const order=[1,2,3,0,5,4],fingers=['食指','中指','无名指'];
      return '<div class="diagram-hint"><span>掌诀六宫</span>左下大安起 · 顺时针数</div><div class="board palm-chart">'+fingers.map(v=>'<b class="weekday">'+v+'</b>').join('')+order.map(i=>{const c=g.cells[i];return '<button class="grid-cell '+(c.highlight?'hot':'')+'" data-palace="'+i+'"><small>第'+(i+1)+'位</small><b>'+escape(c.title)+'</b><span class="palace-line">'+escape(c.lines.join(' · ') || '　')+'</span></button>';}).join('')+'</div>';
    }
    const month=g.columns===7, summaries=ring ? (r.facts||[]).slice(0,3).map(v=>'<span>'+escape(v.label)+' '+escape(v.value)+'</span>').join(''):'';
    let html='<div class="diagram-hint"><span>'+escape(month?'月历':ring?'十二宫图':g.columns===3&&g.cells.length===9?'九宫图':'盘图')+'</span>'+escape(month?'点日期查看当日详盘':'点格查看完整资料')+'</div>';
    html+='<div class="grid-chart board '+(ring?'ring ':'')+(month?'month':'')+'" style="--cols:'+g.columns+'">';
    if(g.weekdays)html+=g.weekdays.map(v=>'<b class="weekday">'+escape(v)+'</b>').join('');
    html+=g.cells.map((c,i)=>{
      if(!c){if(ring && i===5)return '<div class="chart-center"><b>'+escape(r.title)+'</b>'+summaries+'</div>';return ring?'':'<span class="grid-cell blank"></span>';}
      const coord=ring?'style="grid-column:'+((i%4)+1)+';grid-row:'+(Math.floor(i/4)+1)+'"':'';
      let content='';
      if(c.stars){content='<div class="flying-stars"><b>'+escape(c.stars.mountain)+'</b><b>'+escape(c.stars.facing)+'</b><span>运 '+escape(c.stars.period)+'</span></div>'+(c.stars.year!=null?'<small>年 '+escape(c.stars.year)+' 月 '+escape(c.stars.month)+'</small>':'');}
      else if(id==='qimen'&&i!==4){
        const a=c.lines||[];content=a.map((v,k)=>'<span class="palace-line tier-'+k+'">'+escape(v)+'</span>').join('');
      }else{
        const count=month?1:ring?2:4;
        content=(c.lines||[]).slice(0,count).map(v=>'<span class="palace-line">'+escape(v)+'</span>').join('');
        if(c.scopes)content+='<small class="scope-tags">'+escape(('限 '+(c.scopes.decadal || '')))+'<br>'+escape('年 '+(c.scopes.yearly || ''))+'</small>';
      }
      return '<button '+coord+' class="grid-cell '+(c.highlight?'hot ':'')+(i===activePalace?'selected':'')+'" '+(c.date?'data-chart-date="'+escape(c.date)+'"':'data-palace="'+i+'"')+'><b>'+escape(c.title)+'</b>'+content+'</button>';
    }).join('')+'</div>';
    if(g.cells.some(c=>c?.stars)) html+='<p class="hint">宫内上左为山星，上右为向星，下为运星。</p>';
    return html;
  }
  function openLine(i){
    const values=result?.rows?.map(x=>x.value) || draft.lines, x=result?.rows?.[i];
    const full=v=>[v.relation+' '+v.stem+v.branch,v.role,v.isFocus?'用神':'',v.isVoid?'旬空':''].filter(Boolean).join(' · ');
    const info=x?'<div class="line-detail">'+pills([{label:'六神',value:x.spirit},{label:'本爻',value:full(x)},{label:'变爻',value:full(x.changed)},...(x.hidden?[{label:result.rows.some(row=>row.relation===x.hidden.relation)?'本宫参照':'伏神',value:full(x.hidden)}]:[])])+'</div>':'';
    dialog('line',levels[i]+'爻 · 阴阳与动静',info+'<p class="hint">选定爻态后，工作台立即重算本卦和变卦。</p><div class="line-choices">'+[7,8,9,6].map(v=>'<button data-set-line="'+i+'" data-line-value="'+v+'" aria-pressed="'+(values[i]===v)+'" class="line-choice '+(values[i]===v?'active':'')+'">'+line(v%2===1,v===6||v===9,true)+'<b>'+escape(lineTypes[v])+'</b><small>'+v+' · '+({6:'阴变阳',9:'阳变阴',7:'阳爻不变',8:'阴爻不变'})[v]+'</small></button>').join('')+'</div><button class="btn" data-action="dismiss">取消</button>');
  }
  function openPalace(i){
    const c=result?.grid?.cells[i];if(!c)return;activePalace=i;renderResult();
    dialog('palace',c.title,'<p class="subline">'+escape(result.title)+' · '+escape(result.subtitle)+'</p><div class="palace-detail">'+c.lines.map(v=>'<p>'+escape(v)+'</p>').join('')+'</div><div class="dialog-actions"><button class="btn" data-action="dismiss">返回盘图</button></div>');
  }
  const modal=$('#modal');
  function dialog(kind,title,html){
    modalKind=kind;modal.dataset.kind=kind;modal.scrollTop=0;$('#modal-title').textContent=title;set('#modal-content','<div class="dialog-body">'+html+'</div>');
    if(!modal.open){returnFocus=document.activeElement;modal.showModal();}
  }
  function dismiss(){if(modal.open)modal.close();}
  modal.addEventListener('close',()=>{
    if(modal.open)return;
    modalKind='';delete modal.dataset.kind;
    if(returnFocus?.isConnected&&document.activeElement===document.body)returnFocus.focus({preventScroll:true});
  });

  modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){dismiss();}}});
  const newId=()=>globalThis.crypto?.randomUUID?.() || 'chart-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  const description=r=>(titles[r.method]?.[0]||r.method)+' · '+String(r.draft.datetime).replace('T',' ')+(r.draft.solarMeta?' '+timeLabel(r.draft):'');
  const jsonText=v=>JSON.stringify(v,null,2);
  function validRecord(v){
    if(v && ['question','category','source','tag','interpretation','otherViews','verificationStatus','verification'].some(k=>v[k]!==undefined && (typeof v[k]!=='string'||v[k].length>4000)))return false;
    if(v?.note!==undefined && (typeof v.note!=='string'||v.note.length>4000))return false;
    if(!v||typeof v!=='object'||typeof v.id!=='string'||!v.id||v.id.length>120||typeof v.title!=='string'||v.title.length>150||!known(v.method)||!v.draft||typeof v.draft!=='object'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(v.draft.datetime))return false;
    if(v.method==='liuyao'){
      const d=v.draft;
      try{window.ShuSpirits.normalize(d.spiritConfig);}catch{return false;}
      if(!['name','coins','lines'].includes(d.mode))return false;
      if(d.mode==='name'&&(!hexes().some(h=>h.name===d.name)||!Array.isArray(d.moving)||d.moving.some(n=>!Number.isInteger(n)||n<1||n>6)))return false;
      if(d.mode!=='name'&&(!(Array.isArray(d.mode==='coins'?d.coins:d.lines))||(d.mode==='coins'?d.coins:d.lines).length!==6||(d.mode==='coins'?d.coins:d.lines).some(n=>![6,7,8,9].includes(n))))return false;
    }
    return true;
  }
  function storeArchive(list){if(write(dbKey,list)){records=list;return true;}return false;}
  const getRec=k=>records.find(r=>r.id===k);
  const recordQuestion=record=>record.question||record.draft?.question||'';
  const recordStatus=record=>record.verificationStatus||'待验证';
  function visibleCases(){
    return [...document.querySelectorAll('.archive-row:not([hidden]) .archive-load')].map(el=>getRec(el.dataset.open));
  }
  function downloadCsv(){
    const cases=visibleCases();
    if(!cases.length){notify('当前筛选没有盘例');return;}
    const rows=[['名称','门类','起盘时间','时间口径','分类','标签','占问','验证状态','反馈','解读','其他解法','来源','备注'],
      ...cases.map(r=>[r.title,titles[r.method][0],r.draft.datetime.replace('T',' '),timeLabel(r.draft),
        r.category,r.tag,recordQuestion(r),recordStatus(r),r.verification,r.interpretation,r.otherViews,r.source,r.note])];
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([studio.csv(rows)],{type:'text/csv;charset=utf-8'}));
    a.download='观象复盘-'+nowBeijing().slice(0,10)+'.csv';document.body.append(a);
    try{a.click();}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);}
  }
  function reviewStats(){
    const list=visibleCases();
    if(!list.length){notify('当前筛选没有盘例');return;}
    const counts=values=>values.map(([value,name])=>[name,list.filter(r=>r.method===value).length]).filter(([,n])=>n);
    dialog('stats','复盘统计','<p>当前筛选共 '+list.length+' 条，按录入的验证状态统计。</p>'+
      table(['反馈状态','数量','占比'],verdicts.map(status=>{
        const n=list.filter(r=>recordStatus(r)===status).length;
        return [status,n,(100*n/list.length).toFixed(1)+'%'];
      })) +table(['排盘门类','数量'],counts(Object.keys(titles).map(k=>[k,titles[k][0]])))+
      '<p class="hint">自评记录仅供个人复盘，不能据此推断预测准确率。</p>');
  }
  function filterArchive(){
    const term=$('#record-filter').value.trim().toLocaleLowerCase();
    const pending=$('[data-action="archive-pending"]').getAttribute('aria-pressed')==='true';
    const method=$('#archive-method').value,order=$('#archive-order').value;
    viewState({archiveMethod:method,archiveOrder:order,archiveTerm:$('#record-filter').value,archivePending:pending});
    let visible=0;
    const byId=new Map(records.map((r,i)=>[r.id,{r,i}]));
    const items=[...document.querySelectorAll('.archive-load')];
    if($('#record-list').dataset.order!==order){
      const data=el=>byId.get(el.dataset.open);
      items.sort((a,b)=>{
        const x=data(a),y=data(b);
        if(order==='name')return x.r.title.localeCompare(y.r.title,'zh-CN');
        if(order==='date')return y.r.draft.datetime.localeCompare(x.r.draft.datetime);
        return x.i-y.i;
      });
      $('#record-list').append(...items.map(btn=>btn.parentElement));
      $('#record-list').dataset.order=order;
    }
    for(const btn of items){
      const r=byId.get(btn.dataset.open).r,status=recordStatus(r);
      const terms=[r.title,r.note,recordQuestion(r),r.category,r.tag,r.source,r.interpretation,r.otherViews,status,r.verification,description(r)];
      const match=(!method||r.method===method)&&(!pending||status==='待验证')&&terms.filter(Boolean).join(' ').toLocaleLowerCase().includes(term);
      btn.parentElement.hidden=!match;if(match)visible++;
    }
    $('#archive-count').textContent='显示 '+visible+' / '+records.length+' 条';
    $('#search-empty').hidden=visible>0||!records.length;
  }
  function archive(){
    if(route.page!=='archive'){navigation('#/archive');return;}
    if(modal.open)dismiss();
    const previous=history.state||{};
    if(!records.length){
      set('#archive-content','<div class="first-archive"><h2>还没有盘例</h2><p>起盘后可以把结果保存在这里，也可以从备份文件恢复已有盘例。</p><div class="dialog-actions"><button class="btn primary" data-action="archive-start">去起盘</button><button class="btn" data-action="import-file">导入备份文件</button></div></div><details class="art-note"><summary>其他恢复方式</summary><div class="dialog-actions"><button class="btn" data-action="backup">文本备份</button><button class="btn" data-action="notion">Notion 同步</button></div></details>');
      return;
    }
    const filters='<div class="archive-detail"><select aria-label="筛选门类" id="archive-method">'+
      opts([['','全部门类'],...Object.keys(titles).map(k=>[k,titles[k][0]])],previous.archiveMethod||'')+
      '</select><select aria-label="盘例排序" id="archive-order">'+opts([['original','原始顺序'],['date','起盘时间从新到旧'],['name','名称顺序']],previous.archiveOrder||'original')+
      '</select><small id="archive-count" role="status"></small><button class="btn" data-action="review-stats">复盘统计</button></div>';
    const selected='<div id="record-list">'+records.map(r=>{
      const question=recordQuestion(r);
      return '<div class="archive-row"><button class="archive-load" data-open="'+escape(r.id)+'"><b>'+escape(r.title)+'</b>'+(question?'<span class="archive-question">'+escape(question)+'</span>':'')+'<small>'+escape(description(r))+' · '+escape(recordStatus(r))+'</small></button><button class="text-btn" data-edit="'+escape(r.id)+'">编辑</button><button class="icon-btn" title="删除盘例" aria-label="删除 '+escape(r.title)+'" data-remove="'+escape(r.id)+'">'+icon('trash')+'</button></div>';
    }) .join('')+'</div>';
    const tools='<details class="art-note archive-options"'+(previous.archiveToolsOpen?' open':'')+'><summary>盘例对照、备份与同步</summary><div class="archive-tools"><button class="btn" data-action="compare">盘例对照</button><button class="btn" data-action="export-file">导出全部备份</button><button class="btn" data-action="export-view">导出筛选备份</button>'+(window.GuanxiangAndroid?'':'<button class="btn" data-action="export-csv">导出筛选 CSV</button>')+' <button class="btn" data-action="import-file">导入文件</button><button class="btn" data-action="backup">文本备份</button><button class="btn" data-action="notion">Notion 同步</button></div></details>';
    set('#archive-content','<div class="field"><label for="record-filter">搜索本机盘例</label><div class="archive-filter"><input type="search" id="record-filter" placeholder="名称、占问、分类或反馈"><button class="btn" data-action="archive-pending" aria-pressed="false">只看待验证</button></div></div>'+filters+tools+selected+'<div id="search-empty" class="hint" hidden>没有匹配的盘例。<button class="text-btn" data-action="archive-clear">清除筛选</button></div>');
    const toolBox=$('.archive-options');toolBox.addEventListener('toggle',()=>{if(toolBox.isConnected&&route.page==='archive')viewState({archiveToolsOpen:toolBox.open});});
    $('#record-filter').value=previous.archiveTerm||'';
    $('[data-action="archive-pending"]').setAttribute('aria-pressed',String(previous.archivePending===true));filterArchive();
  }
  function compareDialog(leftId,rightId,all=false){
    const leftPool=records.filter(r=>records.some(t=>t.method===r.method&&t.id!==r.id));
    if(!leftPool.length){dialog('compare','盘例对照','<p>请先保存同一门类的两张不同盘例，用于逐项对照。</p><div class="dialog-actions"><button class="btn" data-action="archive">回到档案</button></div>');return;}
    const left=leftPool.find(r=>r.id===leftId)||leftPool[0],rightPool=records.filter(r=>r.method===left.method&&r.id!==left.id);
    const right=rightPool.find(r=>r.id===rightId)||rightPool[0];
    const choices=arr=>arr.map(r=>[r.id,r.title+' · '+description(r)]);
    const choose=(name,label,arr,selected)=>'<div class="field"><label for="compare-'+name+'">'+label+'</label><select id="compare-'+name+'">'+opts(choices(arr),selected)+'</select></div>';
    let html=choose('left','基准盘',leftPool,left.id)+choose('right','对照盘 · 同门类',rightPool,right.id)+toggle('allCompare','同时显示相同项',all);
    try{
      const report=window.GuanxiangArchive.compare(left,right);
      html+='<div class="compare">'+sect('对照资料',table(['资料','基准盘','对照盘'],[['名称',report.left.title,report.right.title],['时间',report.left.datetime,report.right.datetime],['起盘资料',report.left.input,report.right.input]]))+'<div class="diff-summary"><strong>'+report.changes+' 项盘面字段不同</strong><span>起盘参数 '+(report.inputChanges||0)+' 项差异 · 显示与用神 '+(report.preferenceChanges||0)+' 项差异</span></div>';
      for(const [title,items] of [['起盘参数',report.inputs||[]],['显示与用神',report.preferences||[]]]){
        const rows=items.filter(v=>all||v.changed);if(rows.length)html+=sect(title,table(['栏目','基准盘','对照盘'],rows.map(v=>[v.label,v.left,v.right])));
      }
      for(const group of report.groups){const rows=group.rows.filter(v=>all||v.changed);if(rows.length)html+=sect(group.title,table(['栏目','基准盘','对照盘'],rows.map(v=>[v.label,v.left,v.right])));}
      html+='</div>';
    }catch(e){html+='<p class="form-error">'+escape(e.message)+'</p>';}
    dialog('compare','盘例对照',html+'<div class="dialog-actions"><button class="btn" data-action="archive">返回档案</button></div>');
  }
  function backup(){dialog('backup','备份与迁移','<p class="hint">复制盘例文本到另一台设备，或粘贴从观象导出的备份。导入时保留已有盘例。</p><div class="field"><label for="backup-text">盘例 JSON</label><textarea id="backup-text" rows="8" spellcheck="false">'+escape(jsonText({format:'guanxiang/v1',records}))+'</textarea></div><div class="dialog-actions"><button class="btn" data-action="copy-backup">'+icon('copy')+'复制</button><button class="btn primary" data-action="import-backup">导入文本</button><button class="btn" data-action="archive">返回档案</button></div><p id="backup-info" role="status" class="mode-note"></p>');}
  const stableJson=value=>Array.isArray(value)?'['+value.map(stableJson).join(',')+']':value&&typeof value==='object'?'{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+stableJson(value[k])).join(',')+'}':JSON.stringify(value);
  function mergeRecords(items){
    const list=[...records];let added=0,clashes=0,skipped=0;
    for(const item of items){
      if(!validRecord(item))throw Error('含有无法识别的门类或盘例数据。');
      const ex=list.find(r=>r.id===item.id);
      if(!ex){list.unshift(clone(item));added++;continue;}
      if(stableJson(ex)===stableJson(item)){skipped++;continue;}
      const fingerprint=stableJson(item);
      if(list.some(v=>v.importOf===item.id&&v.importFingerprint===fingerprint)){skipped++;continue;}
      list.unshift({...clone(item),id:newId(),title:item.title+'（副本）',importOf:item.id,importFingerprint:fingerprint});clashes++;
    }
    if((added||clashes)&&!storeArchive(list))throw Error('写入本地存储失败。');
    return '新增 '+added+' 条，冲突另存 '+clashes+' 条，已存在 '+skipped+' 条。';
  }
  const spiritLibKey='guanxiang.spirit-library.v1', profileKey='guanxiang.display-profiles.v1';
  const rules=window.ShuSpirits;
  const snapshot=()=>rules.normalize(draft.spiritConfig);
  function personalRules(){
    try{return rules.normalize({...rules.defaultConfig(),custom:read(spiritLibKey,[])}).custom;}catch{return [];}
  }
  function saveSnapshot(config){draft.spiritConfig=rules.normalize(config);edited();recalc();}
  function ruleHits(item){
    if(!item)return '完成起卦后可预览本盘取值。';
    if(!item.defined)return item.why;
    const groups=[['本','base'],['变','changed'],['伏','hidden']].filter(([,key])=>key!=='changed'||route.page==='chart').map(([label,key])=>(key==='hidden'?'缺亲伏神':label+'爻')+' '+(item.matches[key].map(n=>levels[n-1]).join('、')||'未落位'));
    return item.basisLabel+item.input+' → '+item.targets.join('、')+'　'+groups.join('　');
  }
  function previewRules(config){
    if(!result?.rows)return [];
    return core.liuyao({lines:result.rows.map(row=>row.value),datetime:draft.datetime,spiritConfig:config}).spiritDetails;
  }
  function spiritManager(){
    if(route.page==='cast')calculate(true);
    const cfg=snapshot(),all=[...rules.builtins,...cfg.custom];
    const items=previewRules({...cfg,enabled:all.map(r=>r.id)});
    let html='<p class="hint">选择本盘使用的神煞。展开可查看取法和落位。伏位仅按本卦缺亲的本宫伏神判定，全伏藏的其余各爻供参照。</p>';
    html+=all.map(r=>{
      const custom=cfg.custom.some(v=>v.id===r.id),item=items.find(v=>v.id===r.id);
      return '<div class="rule-item"><label class="rule-toggle"><input type="checkbox" data-spirit-id="'+escape(r.id)+'" '+(cfg.enabled.includes(r.id)?'checked':'')+'><strong>'+escape(r.name)+'</strong><small>'+(custom?'自建':'内置')+' · '+escape(rules.basisLabels[r.basis])+'</small></label><details><summary>取法与本盘落位</summary><p>'+escape(ruleHits(item))+'</p><p class="hint">'+escape(r.source)+'</p><p class="map-example">'+Object.entries(r.map).map(([k,v])=>escape(k+'→'+v.join(''))).join('　')+'</p><div class="dialog-actions">'+(custom?'<button class="btn" data-rule-edit="'+escape(r.id)+'">编辑规则</button><button class="btn" data-rule-remove="'+escape(r.id)+'">从本盘移除</button>':'')+'<button class="btn" data-rule-copy="'+escape(r.id)+'">复制为新规则</button></div></details></div>';
    }).join('');
    const personal=personalRules();
    html+='<div class="dialog-actions"><button class="btn primary" data-action="rule-new">创建自定义神煞</button></div><details class="art-note"><summary>本机规则库 · '+personal.length+' 项</summary><p class="hint">从本机库加入当前盘，或删除本机库中的版本。已保存盘例始终使用各自快照。</p>'+personal.map(r=>'<div class="library-rule"><b>'+escape(r.name)+'</b><button class="text-btn" data-library-add="'+escape(r.id)+'">加入本盘</button><button class="text-btn" data-library-remove="'+escape(r.id)+'">删除库中版本</button></div>').join('')+'</details>';
    dialog('spirits','神煞管理',html);
  }
  let ruleEdit=null;
  const branchKeys='子丑寅卯辰巳午未申酉戌亥',stemKeys='甲乙丙丁戊己庚辛壬癸';
  function ruleEditor(rule,copy=false){
    ruleEdit=rule?clone(rule):{id:'user_'+newId(),name:'',source:'',basis:'dayBranch',partial:false,map:{}};
    if(copy){ruleEdit.id='user_'+newId();ruleEdit.name=(rule.name+'副本').slice(0,40);}
    const fld=(k,label,v,max)=>'<div class="field"><label for="rule-'+k+'">'+label+'</label><input id="rule-'+k+'" value="'+escape(v)+'" maxlength="'+max+'" required></div>';
    dialog('rule-edit','自定义神煞',fld('name','规则名称',ruleEdit.name,40)+fld('source','来源或流派',ruleEdit.source,180)+'<div class="field"><label for="rule-basis">依据哪一柱查表</label><select id="rule-basis">'+opts(Object.entries(rules.basisLabels),ruleEdit.basis)+'</select></div><label class="rule-toggle"><input id="rule-partial" type="checkbox" '+(ruleEdit.partial?'checked':'')+'>允许只定义部分键值</label><p class="hint">每行填写该干或支对应的目标地支，例如「寅午」。可载入完整示例后修改。</p><button class="btn" data-action="rule-example">载入同类完整示例</button><div id="rule-map"></div><p id="rule-preview" class="note" aria-live="polite"></p><label class="rule-toggle"><input id="rule-personal" type="checkbox">同时保存至本机规则库</label><p id="rule-error" class="form-error" role="alert"></p><div class="dialog-actions"><button class="btn" data-action="spirits">取消</button><button class="btn primary" data-action="rule-save">保存并在本盘启用</button></div>');
    ruleMap();
  }
  function ruleMap(){
    const axis=$('#rule-basis').value,keys=axis.endsWith('Stem')?stemKeys:branchKeys;
    set('#rule-map','<div class="rule-map">'+[...keys].map(k=>'<label><b>'+k+'</b><span aria-hidden="true">→</span><input aria-label="'+k+'对应的地支" data-map-key="'+k+'" maxlength="35" value="'+escape((ruleEdit.map[k]||[]).join(''))+'"></label>').join('')+'</div>');
    updateRulePreview();
  }
  function readRule(){
    const basis=$('#rule-basis').value,partial=$('#rule-partial').checked;
    const text=[...document.querySelectorAll('[data-map-key]')].filter(el=>el.value.trim()).map(el=>el.dataset.mapKey+'='+el.value.trim()).join('\n');
    return rules.validateRule({id:ruleEdit.id,name:$('#rule-name').value,source:$('#rule-source').value,basis,partial,map:rules.parseMapping(text,basis,partial)});
  }
  function updateRulePreview(){
    if(!result?.calendar){$('#rule-preview').textContent='完成起卦后可预览本盘取值。';return;}
    const basis=$('#rule-basis').value,axes=['year','month','day','hour'],col=axes.findIndex(k=>basis.startsWith(k));
    const key=result.calendar.pillars[col][basis.endsWith('Stem')?0:1],value=$('[data-map-key="'+key+'"]').value.trim();
    $('#rule-preview').textContent='本盘预览　'+rules.basisLabels[basis]+key+' → '+(value||'该键尚未定义');
  }
  function upsertRule(all,r){return [...all.filter(x=>x.id!==r.id),r];}
  function commitRule(){
    try{
      const r=readRule(),cfg=snapshot(),personal=personalRules(),store=$('#rule-personal').checked;
      const next=rules.normalize({...cfg,custom:upsertRule(cfg.custom,r),enabled:[...new Set([...cfg.enabled,r.id])]});
      if(store){
        const validated=rules.normalize({...rules.defaultConfig(),custom:upsertRule(personal,r)});
        if(!write(spiritLibKey,validated.custom))return;
      }
      saveSnapshot(next);spiritManager();notify('规则已应用于本盘。');
    }catch(e){$('#rule-error').textContent=e.message;}
  }
  const presentation={liuyao:['layout','showHidden','allHidden','showSpirits','spiritConfig'],ziwei:['stars'],qimen:['marks'],liuren:['detail'],almanac:['hourly']};
  function appearance(key,source){
    const out={};
    for(const field of presentation[key]||[]){
      const val=source[field];
      if(field==='spiritConfig')out[field]=rules.normalize(val);
      else if(['showHidden','showSpirits','allHidden'].includes(field)){if(typeof val==='boolean')out[field]=val;}
      else if(field==='layout'){if(['video','mirror'].includes(val))out[field]=val;}
      else if(catalog().find(x=>x.id===key)?.fields.find(f=>f.key===field)?.options.some(o=>(typeof o==='string'?o:o.value)===val))out[field]=val;
    }
    return out;
  }
  function profiles(){
    const list=read(profileKey,[]);
    return Array.isArray(list)?list.filter(p=>p&&typeof p.id==='string'&&typeof p.title==='string'&&p.global&&p.methods):[];
  }
  const globalView=source=>({large:source.large===true,compact:source.compact===true});
  function showProfiles(){
    const list=profiles();
    dialog('profiles','常用显示方案','<p class="hint">保存字号、行距和当前门类的展示选项。可将多个门类的显示设置加入同一方案。每次手动套用，只更新当前门类及工作台外观。</p><div class="field"><label for="profile-name">新方案名称</label><input id="profile-name" maxlength="40" placeholder="例如　日常读盘"></div><button class="btn primary" data-action="profile-save">保存为新方案</button><p id="profile-error" class="form-error" role="alert"></p>'+list.map(p=>'<div class="profile-row"><b>'+escape(p.title)+'</b><small>'+escape(Object.keys(p.methods).map(k=>titles[k]?.[0]).filter(Boolean).join('、')||'仅全局外观')+'</small><div class="dialog-actions"><button class="btn" data-profile-use="'+escape(p.id)+'">套用</button><button class="btn" data-profile-update="'+escape(p.id)+'">写入当前外观</button><button class="text-btn" data-profile-remove="'+escape(p.id)+'">删除</button></div></div>').join(''));
  }
  function persistProfile(old){
    const title=old?.title || $('#profile-name').value.trim(),list=profiles();
    if(!title||(!old&&list.some(p=>p.title===title))){$('#profile-error').textContent=title?'方案名称已存在。':'请填写方案名称。';return;}
    const entry={id:old?.id||newId(),title,global:globalView(prefs),methods:{...old?.methods,[id]:appearance(id,draft)}};
    if(write(profileKey,[entry,...list.filter(p=>p.id!==entry.id)])){showProfiles();notify('显示方案已保存');}
  }
  function settings(){dialog('settings','工作台设置','<button class="btn" data-action="profiles">常用显示方案</button>'+toggle('large','放大盘面文字',prefs.large)+toggle('compact','紧凑行距',prefs.compact)+'<p class="hint">观象 2.1.0 · 盘例和偏好默认保存在本机。</p><button type="button" class="text-btn" data-action="help">操作与快捷键</button><button type="button" class="text-btn" data-action="licenses">第三方许可</button>');}
  function applyPrefs(){document.body.classList.toggle('large',!!prefs.large);document.body.classList.toggle('compact',!!prefs.compact);}
  const sync={url:'',token:'',connected:false,remote:[],revisions:new Map(),busy:false,message:'',controller:null};
  function notion(){
    let content='<p class="hint">连接你部署的观象网关。访问码仅在此页面内存中保留。只同步你勾选的盘例。</p>';
    if(!sync.connected)content+='<div class="field"><label for="gateway-url">网关地址</label><input id="gateway-url" type="url" placeholder="https://gateway.example.com" value="'+escape(sync.url)+'" autocomplete="off"></div><div class="field"><label for="gateway-key">网关访问码</label><input id="gateway-key" type="password" placeholder="输入网关专用访问码" autocomplete="off"></div><button class="btn primary" data-action="connect">连接网关</button>';
    else{
      content+='<div class="sync-state"><span>已连接 · '+escape(sync.url)+'</span><button class="text-btn" data-action="disconnect">断开</button></div><h3 class="sync-heading">本地盘例</h3>';
      content+=records.map(r=>'<label class="pick"><input type="checkbox" data-upload="'+escape(r.id)+'"><span>'+escape(r.title)+'</span></label>').join('')||'<p class="hint">暂无本地盘例</p>';
      content+='<div class="dialog-actions"><button class="btn" data-action="push">推送所选盘例</button></div><h3 class="sync-heading">远端盘例</h3><button class="btn" data-action="pull">读取远端列表</button>';
      if(sync.remote.length)content+=sync.remote.map((r,i)=>'<label class="pick"><input type="checkbox" data-download="'+i+'"><span>'+escape(r.chart.title)+'<small> '+escape(description(r.chart))+'</small></span></label>').join('')+'<div class="dialog-actions"><button class="btn" data-action="merge">导入所选盘例</button></div><p class="hint">同一编号内容有差异时，将远端盘例另存为副本。</p>';
    }
    content+='<p id="sync-message" class="mode-note" role="status">'+escape(sync.message)+'</p>';
    dialog('notion','Notion 同步',content);syncWorking(sync.busy);
  }
  function syncWorking(active){sync.busy=active;if(modalKind==='notion')document.querySelectorAll('#modal-content button:not([data-action="disconnect"]),#modal-content input').forEach(el=>el.disabled=active);}
  function syncMessage(s){sync.message=s;if($('#sync-message'))$('#sync-message').textContent=s;}
  function checked(selector,attribute){return [...document.querySelectorAll(selector+':checked')].map(x=>x.dataset[attribute]);}
  function resetSync(){
    sync.controller?.abort();sync.connected=false;sync.busy=false;sync.token='';sync.remote=[];sync.revisions.clear();sync.message='已断开。';
    window.GuanxiangAndroid?.allowGateway('');notion();
  }
  async function req(path,method='GET',body){
    const abort=new AbortController();sync.controller=abort;const timer=setTimeout(()=>abort.abort(),25000);
    try{
      const headers={Authorization:'Bearer '+sync.token};if(body!==undefined)headers['Content-Type']='application/json';
      const response=await fetch(sync.url+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),signal:abort.signal,credentials:'omit',redirect:'error',cache:'no-store'});
      const json=await response.json().catch(()=>({}));if(!response.ok)throw Error(response.status===409?'远端已有不同内容。请先读取远端列表并对照盘例，或将本地盘例另存后推送。':json.error || ('网关响应 '+response.status));return json;
    }finally{clearTimeout(timer);if(sync.controller===abort)sync.controller=null;}
  }
  async function syncAction(action){
    if(sync.busy)return;
    const selected=checked('[data-upload]','upload'),download=checked('[data-download]','download');
    if(action==='connect'){
      try{
        const url=new URL($('#gateway-url').value.trim());
        if(url.protocol!=='https:' && !(url.protocol==='http:'&&!window.GuanxiangAndroid&&['localhost','127.0.0.1','[::1]'].includes(url.hostname)))throw Error();
        if(url.username||url.password||url.hash||url.search)throw Error();
        sync.url=url.href.replace(/\/+$/,'');sync.token=$('#gateway-key').value.trim();if(!sync.token){syncMessage('请输入网关访问码。');return;}
      }catch{syncMessage('请输入有效 HTTPS 网关地址；本地浏览器测试可使用 localhost。');return;}
    }
    syncWorking(true);
    try{
      if(action==='connect'){
        window.GuanxiangAndroid?.allowGateway(sync.url);syncMessage('正在检查网关…');
        const status=await req('/v1/status');if(status.ok!==true)throw Error('网关状态响应无效。');
        sync.connected=true;sync.message='网关状态正常。';if(modalKind==='notion')notion();
      }else if(action==='pull'){
        let cursor=null;const seen=new Set(),seenIds=new Set(),all=[];syncMessage('正在读取盘例…');
        do{
          const page=await req('/v1/charts'+(cursor?'?cursor='+encodeURIComponent(cursor):''));if(!Array.isArray(page.items))throw Error('网关列表格式无效。');
          for(const item of page.items){
            if(!validRecord(item.chart)||item.chart.id!==item.id||typeof item.revision!=='string')throw Error('远端含不兼容盘例，读取已停止。');
            if(seenIds.has(item.id))throw Error('远端包含重复盘例 ID，请先核对。');
            seenIds.add(item.id);all.push(item);
          }
          cursor=page.nextCursor;if(cursor&&seen.has(cursor))throw Error('网关分页游标重复。');seen.add(cursor);
        }while(cursor);
        sync.remote=all;sync.message='已读取 '+all.length+' 条远端盘例，请选择后导入。';if(modalKind==='notion')notion();
      }else if(action==='push'){
        if(!selected.length)throw Error('请至少选择一条本地盘例。');
        let count=0;
        for(const key of selected){
          const chart=getRec(key);try{
            const packet={id:key,chart};if(sync.revisions.has(key))packet.revision=sync.revisions.get(key);
            const reply=await req('/v1/charts','POST',packet);
            if(reply.id!==key||typeof reply.revision!=='string')throw Error('写入响应格式不符。');
            sync.revisions.set(key,reply.revision);count++;
          }catch(e){throw Error('已推送 '+count+' 条。'+e.message);}
        }
        syncMessage('已推送 '+count+' 条盘例。');
      }else if(action==='merge'){
        if(!download.length)throw Error('请先勾选远端盘例。');
        const selected=download.map(i=>sync.remote[Number(i)]);sync.message=mergeRecords(selected.map(x=>x.chart));
        for(const item of selected)if(stableJson(getRec(item.id))===stableJson(item.chart))sync.revisions.set(item.id,item.revision);
        if(modalKind==='notion')notion();
      }
    }catch(err){
      if(action==='connect'){sync.token='';window.GuanxiangAndroid?.allowGateway('');}
      syncMessage(err?.name==='TypeError'?'连接失败。请检查网关地址、网络、证书与跨域配置。':err?.name==='AbortError'?'请求已取消或超时。':err.message);
    }finally{syncWorking(false);}
  }
  function syncLinesToMode(newMode){
    if(newMode===draft.mode)return;
    let lines;
    if(draft.mode==='coins'&&draft.coins.length===6)lines=[...draft.coins];
    if(draft.mode==='lines')lines=[...draft.lines];
    if(draft.mode==='name'){
      const h=hexes().find(v=>v.name===draft.name);
      if(h)lines=h.bits.map((bit,i)=>draft.moving.includes(i+1)?(bit?9:6):(bit?7:8));
    }
    if(lines){
      draft.lines=lines;
      const h=hexes().find(v=>v.bits.every((bit,i)=>Number(bit)===Number(lines[i]%2===1)));
      if(h){draft.name=h.name;draft.moving=lines.map((v,i)=>[6,9].includes(v)?i+1:null).filter(Boolean);}
    }
    draft.mode=newMode;form();calculate();
  }
  function castCoin(){
    const bytes=new Uint8Array(3);crypto.getRandomValues(bytes);const heads=[...bytes].map(v=>v&1);draft.lastCoins=heads.map(n=>n?'阳':'阴');draft.coins.push(6+heads.reduce((a,b)=>a+b,0));
  }
  const recalc=()=>{if(route.page==='cast')form();calculate();if(route.page==='chart')saveReading();};
  function keepFocus(fn){
    const el=document.activeElement,k=el?.dataset.key,line=el?.dataset.line,action=el?.dataset.action,mode=el?.dataset.mode,move=el?.dataset.moving;
    fn();const selector=k?'[data-key="'+k+'"]':line!==undefined?'[data-line="'+line+'"]':mode?'[data-mode="'+mode+'"]':move?'[data-moving="'+move+'"]':action?'[data-action="'+action+'"]':null;
    if(selector)$('#inputs '+selector)?.focus({preventScroll:true});
  }
  $('#inputs').addEventListener('input',e=>{
    const el=e.target,k=el.dataset.key;
    if(!k||el.tagName==='SELECT'||el.type==='checkbox')return;
    if(['datetime','ly','ld','lhm'].includes(k)&&draft.solarMeta){
      delete draft.solarMeta;set('#solar-note','');
      const label=$('#inputs label[for="f-datetime"],#inputs label[for="f-lhm"]');
      if(label)label.textContent=label.textContent.replace(/（.*?）/,'（北京时间）');
    }
    edited();draft[k]=el.type==='number'?(el.value===''?'':Number(el.value)):el.value;
    if(k==='datetime' && $('#date-reading'))$('#date-reading').textContent=dateReading(el.value);
    if(!el.validity.valid){previewCast();if(k==='datetime')$('#form-error').textContent='请填写范围内的完整时间。';stashDraft();result=null;displayed=null;$('#save-btn').disabled=true;set('#result','<p class="empty">请补全有效的排盘参数。</p>');return;}
    calculate();
  });
  $('#inputs').addEventListener('change',e=>{
    const el=e.target,k=el.dataset.key;
    if(el.dataset.line!==undefined){draft.lines[Number(el.dataset.line)]=Number(el.value);calculate();return;}
    if(!k || (el.tagName!=='SELECT'&&el.type!=='checkbox'))return;
    if(k==='birthCalendar'&&el.value==='solar'&&draft.birthCalendar==='lunar'){
      try{draft.datetime=lunarToSolar();}
      catch(e){el.value='lunar';$('#form-error').textContent=e.message;notify(e.message);return;}
    }
    if(['lm','birthLeap'].includes(k)&&draft.solarMeta){
      delete draft.solarMeta;set('#solar-note','');
      $('#inputs label[for="f-lhm"]').textContent='出生时分（北京时间）';
    }
    edited();if(k==='birthCalendar' && el.value==='lunar'){if(!draft.datetime||!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(draft.datetime)) draft.datetime=nowBeijing();solarToLunar();}
    if(id==='liuyao'&&k==='name')checkpoint();
    draft[k]=el.type==='checkbox'?el.checked:el.value;
    if(['name','method','birthCalendar','showHidden','limit','period','calendarView'].includes(k)){keepFocus(recalc);return;}calculate();
  });
  $('#inputs').addEventListener('submit',e=>{e.preventDefault();submitChart();});
  $('#modal').addEventListener('change',e=>{const k=e.target.dataset.key;

    if(modalKind==='spirits'&&e.target.dataset.spiritId){const cfg=snapshot(),key=e.target.dataset.spiritId;cfg.enabled=e.target.checked?[...cfg.enabled,key]:cfg.enabled.filter(v=>v!==key);saveSnapshot(cfg);return;}
    if(modalKind==='rule-edit'&&e.target.id==='rule-basis'){ruleEdit.map={};ruleMap();return;}
    if(modalKind==='compare'){compareDialog($('#compare-left').value,$('#compare-right').value,$('#s-allCompare').checked);return;}if(modalKind==='settings'&&['large','compact'].includes(k)){prefs[k]=e.target.checked;write(prefKey,prefs);applyPrefs();}});
  document.addEventListener('toggle',e=>{
    if(e.target.matches('details.six-options')&&e.target.isConnected&&route.page==='cast'&&e.target.dataset.token===route.token)viewState({sixOptions:e.target.open});
  },true);
  document.addEventListener('change',e=>{

    if(route.page==='chart'&&id==='bazi'&&['bazi-period','bazi-year','bazi-month'].includes(e.target.id))changeBaziSelection(e.target);
  });
  document.addEventListener('click',async event=>{
    if(event.target.closest('a.skip')){event.preventDefault();routeRoot.focus();return;}
    const dest=event.target.closest('a[data-destination]');
    if(dest&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey){event.preventDefault();navigation(dest.dataset.destination==='cast'?pathToCast(lastCast?.method||'liuyao'):'#/'+dest.dataset.destination);return;}
    const el=event.target.closest('button');if(!el)return;
    const action=el.dataset.action;
    if(sheetActions(action)||interact(el,action))return;
    if(el.dataset.tool){openTool(el.dataset.tool,el.dataset.termDate);return;}
    if(el.dataset.shift!==undefined){
      try{const n=Number(el.dataset.shift);const datetime=n?studio.shift(draft.datetime,n):nowBeijing();
        const [lo,hi]=timeRange();if(+datetime.slice(0,4)<lo||+datetime.slice(0,4)>hi)throw Error('时间超出此门类范围。');
        setDate(datetime);$('#inputs [data-shift="'+n+'"]')?.focus({preventScroll:true});
      }catch(e){notify(e.message);}return;
    }
    if(el.dataset.gua){
      const h=hexes().find(v=>v.number===Number(el.dataset.gua));
      const params={name:h.name,mode:'name',moving:[],lines:h.bits.map(b=>b?7:8)};
      useDraft('liuyao',{...(route.page==='cast'&&id==='liuyao'?draft:{}),...params});
      return;
    }
    if(el.dataset.sit||el.dataset.house){
      const method=el.dataset.sit?'bazhai':'xuankong';
      const params=el.dataset.sit?{sitting:el.dataset.sit}:{period:'宅命下卦',houseSitting:el.dataset.house};
      if(route.page==='cast'&&id===method){dismiss();Object.assign(draft,params);edited();recalc();}
      else useDraft(method,params);
      return;
    }
    if(el.dataset.multi){const k=el.dataset.multi;useDraft(k,multiParams(k));return;}
    if(el.dataset.ruleEdit || el.dataset.ruleCopy){
      const key=el.dataset.ruleEdit||el.dataset.ruleCopy,r=[...rules.builtins,...snapshot().custom].find(x=>x.id===key);
      if(r)ruleEditor(r,!!el.dataset.ruleCopy);return;
    }
    if(el.dataset.ruleRemove || el.dataset.libraryRemove){
      const lib=!!el.dataset.libraryRemove,key=el.dataset.ruleRemove||el.dataset.libraryRemove;
      const r=(lib?personalRules():snapshot().custom).find(x=>x.id===key);if(!r)return;
      dialog('rule-remove','确认移除规则','<p>从'+(lib?'本机规则库':'当前盘')+'移除「'+escape(r.name)+'」？历史盘例保留原有规则。</p><div class="dialog-actions"><button class="btn" data-action="spirits">取消</button><button class="btn danger" data-confirm-rule="'+escape(key)+'" data-scope="'+(lib?'library':'draft')+'">确认移除</button></div>');return;
    }
    if(el.dataset.confirmRule){
      const key=el.dataset.confirmRule,cfg=snapshot();
      if(el.dataset.scope==='library'){if(!write(spiritLibKey,personalRules().filter(x=>x.id!==key)))return;}
      else saveSnapshot({...cfg,enabled:cfg.enabled.filter(x=>x!==key),custom:cfg.custom.filter(x=>x.id!==key)});
      spiritManager();return;
    }
    if(el.dataset.libraryAdd){
      const r=personalRules().find(x=>x.id===el.dataset.libraryAdd),cfg=snapshot();if(!r)return;
      try{
        const old=cfg.custom.find(x=>x.id===r.id);
        if(old&&JSON.stringify(old)!==JSON.stringify(r)){ruleEditor(r,true);notify('本盘有同 ID 的不同版本，请改名另存。');return;}
        saveSnapshot({...cfg,custom:upsertRule(cfg.custom,r),enabled:[...new Set([...cfg.enabled,r.id])]});spiritManager();
      }catch(e){notify(e.message);}return;
    }
    if(el.dataset.profileUse||el.dataset.profileUpdate||el.dataset.profileRemove){
      const list=profiles(),key=el.dataset.profileUse||el.dataset.profileUpdate||el.dataset.profileRemove,p=list.find(x=>x.id===key);if(!p)return;
      if(el.dataset.profileUse){
        try{const changes=appearance(id,p.methods[id]||{});if(!p.methods[id])delete changes.spiritConfig;Object.assign(draft,changes);Object.assign(prefs,globalView(p.global));write(prefKey,prefs);applyPrefs();edited();recalc();dismiss();notify('已套用「'+p.title+'」');}catch(e){notify(e.message);}return;
      }
      const update=!!el.dataset.profileUpdate;
      dialog('profile-confirm',update?'写入显示方案':'删除显示方案','<p>'+(update?'将当前工作台外观和本门类显示设置写入':'删除本机的显示方案')+'「'+escape(p.title)+'」？</p><div class="dialog-actions"><button class="btn" data-action="profiles">取消</button><button class="btn" data-profile-confirm="'+escape(key)+'" data-write="'+(update?'update':'remove')+'">确认</button></div>');return;
    }
    if(el.dataset.profileConfirm){const list=profiles(),p=list.find(x=>x.id===el.dataset.profileConfirm);if(!p)return;if(el.dataset.write==='update')persistProfile(p);else if(write(profileKey,list.filter(x=>x.id!==p.id)))showProfiles();return;}
    if(el.dataset.method||el.dataset.pick){dismiss();navigation(pathToCast(el.dataset.method||el.dataset.pick));return;}

    if(el.dataset.polarity!==undefined||el.dataset.motion!==undefined){
      const axis=el.dataset.polarity!==undefined?'polarity':'motion',i=Number(el.dataset[axis]),v=draft.lines[i];
      const yang=(v%2===1)!==(axis==='polarity'),moving=([6,9].includes(v))!==(axis==='motion');
      checkpoint();
      draft.lines[i]=moving?(yang?9:6):(yang?7:8);
      edited();recalc();$('#inputs [data-'+axis+'="'+i+'"]')?.focus({preventScroll:true});return;
    }
    if(el.dataset.lineEdit!==undefined){openLine(Number(el.dataset.lineEdit));return;}
    if(el.dataset.setLine!==undefined){
      const i=Number(el.dataset.setLine),v=Number(el.dataset.lineValue),lines=result.rows.map(x=>x.value);
      dismiss();if(lines[i]===v)return;
      lines[i]=v;draft.lines=lines;draft.mode='lines';edited();branchChart(true);
      notify(levels[i]+'爻已改为'+lineTypes[v]);return;
    }

    if(el.dataset.baziView){draft.baziView=el.dataset.baziView;if(displayed)displayed.baziView=draft.baziView;renderResult();saveReading();$('[data-bazi-view="'+draft.baziView+'"]')?.focus({preventScroll:true});return;}
    if(el.dataset.palace!==undefined){openPalace(Number(el.dataset.palace));return;}
    if(el.dataset.chartDate){delete draft.solarMeta;draft.datetime=el.dataset.chartDate+'T'+draft.datetime.slice(11);draft.calendarView='当日详盘';edited();branchChart();return;}
    if(el.dataset.mode){if(draft.mode===el.dataset.mode)return;checkpoint();edited();keepFocus(()=>syncLinesToMode(el.dataset.mode));return;}
    if(el.dataset.moving){checkpoint();edited();const pos=Number(el.dataset.moving);draft.moving=draft.moving.includes(pos)?draft.moving.filter(n=>n!==pos):[...draft.moving,pos];keepFocus(recalc);return;}
    if(el.dataset.open){const record=getRec(el.dataset.open);if(record&&validRecord(record))archiveChart(record);else notify('这条盘例无法读取');return;}
    if(el.dataset.edit){
      const r=getRec(el.dataset.edit);
      dialog('edit','编辑盘例','<form id="edit-form"><input type="hidden" id="edit-id" value="'+escape(r.id)+'"><div class="field"><label for="case-name">盘例名称</label><input id="case-name" required maxlength="120" value="'+escape(r.title)+'"></div>'+metaForm(r)+'<div class="field"><label for="case-note">其他备注</label><textarea id="case-note" maxlength="4000" rows="3">'+escape(r.note || '')+'</textarea></div><div class="dialog-actions end"><button type="button" class="btn" data-action="archive">取消</button><button type="submit" class="btn primary">保存修改</button></div></form>');
      return;
    }
    if(el.dataset.remove){const r=getRec(el.dataset.remove);dialog('remove','删除盘例','<p>确定删除本机的「'+escape(r.title)+'」？</p><div class="dialog-actions end"><button class="btn" data-action="archive">取消</button><button class="btn danger" data-confirm-remove="'+escape(r.id)+'">删除</button></div>');return;}
    if(el.dataset.confirmRemove){if(storeArchive(records.filter(r=>r.id!==el.dataset.confirmRemove))){archive();notify('已删除本机盘例');}return;}
    switch(action){
    case 'bazi-details':{
      const expanded=el.getAttribute('aria-expanded')!=='true';viewState({baziFine:expanded});
      $('#bazi-fine').hidden=!expanded;el.setAttribute('aria-expanded',String(expanded));
      el.firstChild.nodeValue=(expanded?'收起':'展开')+'柱内细目 ';break;
    }
    case 'undo-line':{
      const previous=route.undoToken&&hashFor('chart',id,route.undoToken);
      if(previous&&history.state?.from===previous)history.back();
      else if(previous)navigation(previous);
      break;
    }
    case 'new':navigation(pathToCast(id,true));break;
    case 'example':case 'reset':{const token=makeDraft(id,{method:id,kind:'example',draft:id==='liuyao'?{...fresh(id),datetime:'2026-12-31T14:33'}:fresh(id)});navigation(hashFor('cast',id,token));break;}
    case 'catalog':openDirectory();break;
    case 'chart-return':if(history.state?.from==='#/archive')history.back();else editChart();break;
    case 'chart-edit':dismiss();editChart();break;
    case 'recover-route':navigation(pathToCast(route.method||'liuyao',true),true);break;
    case 'chart-tools':
      if(id==='liuyao'){
        dialog('chart-tools','盘面工具','<div class="dialog-actions"><button class="btn" data-action="chart-edit">返回修改</button><button class="btn" data-action="ref-more">本盘研读</button><button class="btn" data-action="chart-archive">查看盘例</button><button class="btn" data-tool="together">同刻多盘</button><button class="btn" data-action="print">打印盘面</button><button class="btn" data-action="new-page">新建一盘</button></div>');break
      }
      dialog('chart-tools','盘面工具','<div class="dialog-actions"><button class="btn" data-action="chart-edit">修改起盘参数</button><button class="btn" data-action="copy-result">复制文字盘</button>'+(window.GuanxiangAndroid?'':'<button class="btn" data-action="image">导出盘面图片</button>')+'<button class="btn" data-action="print">打印盘面</button><button class="btn" data-action="reader">本盘读法</button><button class="btn" data-tool="together">同刻多盘</button></div>');break;
    case 'reader':dialog('reader','本盘读法','<p>'+escape(modeHelp[id]||'')+'</p>');break;

    case 'image':await chartImage();break;
    case 'copy-result':{
      const text=chartText();
      dialog('copy','复制文字盘','<div class="field"><label for="copy-chart-text">当前盘面</label><textarea id="copy-chart-text" rows="9" readonly>'+escape(text)+'</textarea></div><button class="btn primary" data-action="copy-chart">复制到剪贴板</button><p id="copy-info" role="status" class="hint"></p>');break;
    }
    case 'copy-chart':{const x=$('#copy-chart-text');x.focus();x.select();try{if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(x.value);else if(!document.execCommand('copy'))throw Error();$('#copy-info').textContent='已复制当前盘面。';}catch{$('#copy-info').textContent='已选中文本，可使用系统复制。';}break;}
    case 'compare':compareDialog();break;
    case 'export-file':case 'import-file':{
      try{
        if(action==='export-file'){if(await window.GuanxiangArchive.exportFile(records))notify('已导出盘例文件');}
        else{const data=await window.GuanxiangArchive.importFile();if(data){const msg=mergeRecords(data);archive();notify(msg);}}
      }catch(e){notify(e.message || '文件操作未完成');}break;
    }
    case 'dismiss':dismiss();break;
    case 'archive':archive();break;
    case 'archive-start':navigation(pathToCast(lastCast?.method||'liuyao'));break;
    case 'archive-pending':el.setAttribute('aria-pressed',String(el.getAttribute('aria-pressed')!=='true'));filterArchive();break;
    case 'review-stats':reviewStats();break;
    case 'export-csv':downloadCsv();break;
    case 'export-view':{
      const selected=visibleCases();
      if(!selected.length){notify('当前筛选没有盘例');break;}
      try{if(await window.GuanxiangArchive.exportFile(selected))notify('已备份 '+selected.length+' 条盘例');}
      catch(e){notify(e.message);}break;
    }
    case 'archive-clear':$('#archive-method').value='';$('#archive-order').value='original';$('#record-filter').value='';$('[data-action="archive-pending"]').setAttribute('aria-pressed','false');filterArchive();break;
    case 'settings':settings();break;
    case 'spirits':spiritManager();break;
    case 'rule-new':ruleEditor();break;
    case 'rule-save':commitRule();break;
    case 'rule-example':{
      const basis=$('#rule-basis').value,example=rules.builtins.find(x=>x.basis.endsWith(basis.endsWith('Stem')?'Stem':'Branch'));
      ruleEdit.map=clone(example.map);if(!$('#rule-source').value.trim())$('#rule-source').value='根据'+example.name+'表编辑的自定义规则';ruleMap();break;
    }
    case 'profiles':showProfiles();break;
    case 'profile-save':persistProfile();break;
    case 'backup':backup();break;
    case 'notion':notion();break;
    case 'connect':case 'push':case 'pull':case 'merge':await syncAction(action);break;
    case 'disconnect':resetSync();break;
    case 'print':dismiss();window.print();break;
    case 'coin-reset':
      if(!draft.coins.length)break;
      checkpoint();edited();draft.coins=[];delete draft.lastCoins;recalc();
      $('#inputs [data-action="coin"]')?.focus({preventScroll:true});break;
    case 'coin':case 'coin-all':
      if(draft.coins.length>=6)break;
      checkpoint();edited();do{castCoin();}while(action==='coin-all'&&draft.coins.length<6);
      keepFocus(recalc);document.querySelectorAll('.coin').forEach(v=>v.classList.add('toss'));
      if(draft.coins.length===6)$('#inputs [type="submit"]').focus({preventScroll:true});break;
    case 'save':{
      if(!displayed||!result)return;
      const linked=getRec(contexts.get(id)?.record?.id);
      const title=linked?.title||(id==='liuyao'?result.base.name+(result.base.name===result.changed.name?' · 静卦':' 之 '+result.changed.name):titles[id]?.[1]||result.title);
      const saveActions=linked
        ?'<button class="btn" data-write="copy" type="submit">另存为新盘例</button><button class="btn primary" data-write="update" type="submit">更新此盘例</button>'
        :'<button class="btn primary" type="submit">保存为盘例</button>';
      dialog('save','保存盘例','<form id="save-form">'+
        (linked?'<p class="hint">关联盘例「'+escape(linked.title)+'」。另存会保留原盘例，更新会将本次修改写入原盘例。</p>':'')+
        '<div class="field"><label for="case-name">盘例名称</label><input id="case-name" required maxlength="120" value="'+escape(title)+'"></div>'+
        metaForm({...linked,question:draft.question,category:draft.category})+
        '<div class="field"><label for="case-note">其他备注</label><textarea id="case-note" maxlength="4000" rows="2">'+escape(draft.coordNote??linked?.note??'')+'</textarea></div>'+
        '<p class="hint">保存当前起盘参数及显示选项，可从本机盘例档案中恢复。</p><div class="dialog-actions end"><button class="btn" type="button" data-action="dismiss">取消</button>'+saveActions+'</div></form>');
      $('#case-name').focus();$('#case-name').select();break;
    }
    case 'copy-backup':{
      const text=$('#backup-text');text.focus();text.select();
      try{if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(text.value);else if(!document.execCommand('copy'))throw Error();$('#backup-info').textContent='盘例文本已复制。';}catch{$('#backup-info').textContent='已选中文本，请使用系统复制操作。';}break;
    }
    case 'import-backup':{
      try{const data=JSON.parse($('#backup-text').value);if(data.format!=='guanxiang/v1'||!Array.isArray(data.records))throw Error('格式不符，请使用观象导出的盘例备份。');$('#backup-info').textContent=mergeRecords(data.records);}catch(e){$('#backup-info').textContent=e instanceof SyntaxError?'JSON 格式无效，请粘贴完整文本。':e.message;}break;
    }
    }
  });
  document.addEventListener('input',e=>{

    if(modalKind==='rule-edit'&&e.target.hasAttribute('data-map-key')){updateRulePreview();return;}
    if(e.target.id==='method-search'){directory(e.target.value);return;}
    if(e.target.id==='record-filter')filterArchive();
  });
  document.addEventListener('submit',e=>{
    if(e.target.id==='edit-form'){
      e.preventDefault();const key=$('#edit-id').value,title=$('#case-name').value.trim(),note=$('#case-note').value.trim();if(!title)return;
      const old=getRec(key);if(!old)return;
      const next={...old,...fromMetaForm(),title,note};
      if(storeArchive(records.map(r=>r.id===key?next:r))){
        const c=contexts.get(old.method);if(c?.record?.id===key){contexts.set(old.method,{...c,record:next,title:next.title});if(id===old.method){draft.question=next.question;draft.category=next.category;recalc();caseStatus();}}
        archive();notify('盘例已更新');
      }return;
    }
    if(e.target.id!=='save-form')return;
    e.preventDefault();const title=$('#case-name').value.trim();
    if(!title){$('#case-name').focus();return;}if(!result||!displayed)return;
    const linked=getRec(contexts.get(id)?.record?.id),update=e.submitter?.dataset.write==='update';
    if(update&&!linked){notify('原档已移除，请另存为新盘');return;}
    const r={...(update?linked:{}),id:update?linked.id:newId(),title,...fromMetaForm(),note:$('#case-note').value.trim(),method:id,draft:clone(displayed),savedAt:new Date().toISOString()};
    if(id==='liuyao'){r.draft.spiritConfig=snapshot();r.draft.coordNote=r.note;}
    r.draft.question=r.question;r.draft.category=r.category;
    if(storeArchive(update?records.map(item=>item.id===r.id?r:item):[r,...records])){
      if(id==='liuyao')draft.coordNote=r.note;
      draft.question=r.question;draft.category=r.category;contexts.set(id,{kind:'saved',title,record:r});
      const parent=loadState('cast',id,route.origin);
      if(parent)storeState('cast',id,route.origin,{...parent,recordId:r.id,kind:'saved',title:r.title,
        draft:{...parent.draft,question:r.question,category:r.category,coordNote:r.note}});
      calculate();saveReading();caseStatus();dismiss();
      notify((update?'已更新':linked?'已另存为':'已保存')+'《'+r.title+'》');
    }
  });
  const pages = $('#route-pages').content;
  const topbar = $('#app-header');
  const routeRoot = $('#route-main');
  const statePrefix = 'guanxiang.navigation.v1.';
  const volatile = new Map();
  const failedWrites=new Set();
  let route = {page:'start'}, lastCast = null;
  const parked = pages;
  function changePage(name){
    const page=byId(name+'-page');if(!page)throw Error('页面不存在');
    if(routeRoot.firstElementChild)parked.append(routeRoot.firstElementChild);
    routeRoot.append(page);
    if(name==='chart')parked.append(topbar);
    else if(!topbar.isConnected)routeRoot.before(topbar);
    document.body.dataset.page=name;
    document.querySelectorAll('[data-destination]').forEach(link=>{
      if(link.dataset.destination===name)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
    });
  }
  function byId(key){return document.getElementById(key)||pages.querySelector('#'+key);}
  function stateKey(page,method,token){return statePrefix+page+'.'+method+'.'+token;}
  function loadState(page,method,token){
    const k=stateKey(page,method,token);
    return failedWrites.has(k)?volatile.get(k)||null:read(k,null)||volatile.get(k)||null;
  }
  function storeState(page,method,token,state){
    const k=stateKey(page,method,token),value={...state,updated:Date.now()};
    volatile.delete(k);volatile.set(k,clone(value));
    if(volatile.size>128){const oldest=volatile.keys().next().value;volatile.delete(oldest);failedWrites.delete(oldest);}
    try{
      if(localStorage.getItem(k)===null){
        const prefix=statePrefix+page+'.', entries=Object.keys(localStorage).filter(n=>n.startsWith(prefix));
        if(entries.length>=64){
          entries.sort((a,b)=>(read(a,{})?.updated||0)-(read(b,{})?.updated||0));
          for(const old of entries.slice(0,entries.length-63)){localStorage.removeItem(old);volatile.delete(old);}
        }
      }
      localStorage.setItem(k,JSON.stringify(value));failedWrites.delete(k);return true;
    }catch{if(!failedWrites.has(k))notify('本机存储不可写，这次改动仅保留在当前窗口。');failedWrites.add(k);return false;}
  }
  function pack(){
    const cx=contexts.get(id)||{kind:'new'};
    return {method:id,draft:clone(draft),kind:cx.kind||'draft',title:cx.title||'',recordId:cx.record?.id||null};
  }
  function stashDraft(){
    if(route.page==='cast'&&route.method===id&&route.token)storeState('cast',id,route.token,pack());
  }
  function blank(key){
    const next=fresh(key);
    if(key==='liuyao')Object.assign(next,{name:'乾为天',moving:[],lines:[7,7,7,7,7,7],mode:'lines',spiritConfig:rules.normalize({...rules.defaultConfig(),custom:personalRules()})});
    if(key==='bazi'||key==='ziwei')next.datetime='';
    if(key==='namegrid'){next.surname='';next.given='';}
    return next;
  }
  const hashFor=(page,method,token)=>'#/'+[page,method,token].filter(Boolean).join('/');
  function makeDraft(key,payload){
    const token=newId();storeState('cast',key,token,payload||{method:key,draft:blank(key),kind:'new'});return token;
  }
  function pathToCast(key,alwaysNew=false){
    if(!alwaysNew&&lastCast?.method===key&&loadState('cast',key,lastCast.token))return hashFor('cast',key,lastCast.token);
    const token=!alwaysNew&&draftTokens.get(key);
    return hashFor('cast',key,token&&loadState('cast',key,token)?token:makeDraft(key));
  }
  const draftTokens=new Map();
  function navigation(hash,replace=false){
    if(hash===location.hash&&route.page!=='start')return;
    if(!replace)stashDraft();
    const view={gx:true,from:replace?null:location.hash};
    if(replace)history.replaceState(view,'',hash);else history.pushState(view,'',hash);
    restoreRoute();
  }
  function viewState(values){
    history.replaceState({...history.state,gx:true,...values},'',location.href);
  }
  function restorePayload(data){
    const record=data.recordId&&getRec(data.recordId);
    contexts.set(data.method,{kind:data.kind||'draft',title:data.title||'',record:record||null});
    activate(data.method,clone(data.draft));
  }
  function unavailable(reason,key){
    route.page='unavailable';route.method=known(key)?key:'liuyao';changePage('unavailable');
    $('#missing-reason').textContent=reason;document.title='无法打开 · 观象';
  }
  function restoreRoute(){
    routeLocation=location.hash;
    if(modal.open)dismiss();
    const part=location.hash.slice(1).split('/').filter(Boolean),[page,method,token]=part;
    const validToken=typeof token==='string'&&/^[A-Za-z0-9_-]{1,96}$/.test(token);
    result=null;displayed=null;
    if(!page||page==='knowledge'||(page==='cast'&&part.length===1)){navigation(pathToCast(lastCast?.method||'liuyao'),true);return;}
    if(page==='cast'&&part.length===2&&known(method)){navigation(pathToCast(method),true);return;}
    route={page,method,token};
    if(page==='tools'&&part.length===1){changePage(page);document.title='排盘工具 · 观象';toolsPage();}
    else if(page==='archive'&&part.length===1){
      changePage(page);document.title='盘例 · 观象';archive();
    }else if(['cast','chart'].includes(page)&&known(method)&&part.length===3&&validToken){
      const source=loadState(page,method,token);
      if(source?.method!==method||!source.draft)unavailable(page==='chart'?'此设备未保留该盘面。可在原设备从盘例导出，或重新起盘。':'本机没有这份草稿，可从该门类重新起盘。',method);
      else{
        changePage(page);
        try{
          if(page==='cast'){lastCast={method,token};draftTokens.set(method,token);}
          if(page==='chart'){route.origin=source.origin;route.undoToken=source.undoToken;}
          restorePayload(source);
          if(page==='chart'){
            $('#return-chart').textContent=history.state?.from==='#/archive'?'返回盘例':'返回修改';
            if(!result)unavailable('这份盘面无法依现有规则重算，请返回起盘核对资料。',method);
          }
        }catch{unavailable('本机记录无法读取，请返回起盘重新填写。',method);}
      }
    }else unavailable('该地址没有对应页面。',method);
    window.scrollTo({top:0,behavior:'instant'});
    routeRoot.querySelector('h1')?.focus({preventScroll:true});
  }
  function submitChart(){
    if(route.page!=='cast'||!calculate(true))return;
    const origin=route.token,token=newId(),data={...pack(),origin};
    if(!storeState('chart',id,token,data))notify('本页已生成，设备存储不可写，关闭后可能无法恢复。');
    navigation(hashFor('chart',id,token));
  }
  function branchChart(withUndo=false){
    const data=pack(),origin=makeDraft(id,data),token=newId();
    storeState('chart',id,token,{...data,origin,undoToken:withUndo?route.token:null});
    navigation(hashFor('chart',id,token));
  }
  function archiveChart(record){
    const key=record.method,data={method:key,kind:'saved',title:record.title,recordId:record.id,
      draft:{...fresh(key),...clone(record.draft),...(key==='liuyao'?{layout:record.draft.layout||'mirror'}:{}),
        ...(key==='bazi'&&record.draft.flowYear===undefined?{flowYear:Number(record.draft.datetime.slice(0,4))}:{}),
        coordNote:record.note||'',question:record.question||record.draft.question||'',category:record.category||record.draft.category||'未分类'}};
    const origin=makeDraft(key,data),token=newId();storeState('chart',key,token,{...data,origin});
    navigation(hashFor('chart',key,token));
  }
  function editChart(){
    const data=loadState('chart',id,route.token);
    const origin=data?.origin&&loadState('cast',id,data.origin)?data.origin:makeDraft(id,pack());
    const hash=hashFor('cast',id,origin);
    if(history.state?.from===hash)history.back();
    else navigation(hash);
  }
  function saveReading(){
    if(route.page==='chart'&&displayed)storeState('chart',id,route.token,{...pack(),origin:route.origin,undoToken:route.undoToken});
  }
  window.addEventListener('popstate',()=>{stashDraft();restoreRoute();});
  window.addEventListener('hashchange',()=>{if(routeLocation!==location.hash)restoreRoute();});
  let routeLocation='';
  window.addEventListener('pagehide',stashDraft);
  // Per-draft undo and redo should not disturb the browser's page history.
  const histories=new Map();
  function hist(){
    if(!histories.has(route.token)){
      if(histories.size>=64)histories.delete(histories.keys().next().value);
      histories.set(route.token,{past:[],future:[]});
    }
    return histories.get(route.token);
  }
  function snapshotLines(){
    return clone({mode:draft.mode,lines:draft.lines,coins:draft.coins,lastCoins:draft.lastCoins||null,name:draft.name,moving:draft.moving})
  }
  function checkpoint(){
    const h=hist();h.past.push(snapshotLines());if(h.past.length>80)h.past.shift();h.future=[];
  }
  function stepHistory(undo){
    const {past,future}=hist(),src=undo?past:future;
    if(!src.length)return;
    (undo?future:past).push(snapshotLines());Object.assign(draft,src.pop());
    edited();recalc();
  }
  function setCastIcons(){
    Object.assign(paths,{
      undo:'M9 5l-6 6 6 6M4 11h10a7 7 0 0 1 7 7v1',redo:'M15 5l6 6-6 6M20 11H10a7 7 0 0 0-7 7v1',
      die:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM7 7h.1M17 17h.1M7 17h.1M17 7h.1M12 12h.1',
      note:'M14 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-8M17 3l4 4M9 15l4-1 9-9-4-4-9 9z',
      plus:'M12 5v14M5 12h14',settings:'M4 7h8m5 0h3M4 17h3m5 0h8M17 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM12 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
      tick:'m4 12 5 5L20 6',arrow:'M3 12h17m-6-6 6 6-6 6'
    });
    set('.brandmark','<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 3H32L29 10H3ZM3 13H14L11 20H0ZM18 13H29L26 20H15ZM3 23H29L26 30H0Z"/></svg>');
    set('.ref-title','<span aria-hidden="true">'+$('.brandmark').innerHTML+'</span>六爻排盘');
    set('#find-btn',icon('search'));
    set('.catalog-trigger',icon('grid')+'切换门类'+icon('chev'));
    set('#settings-btn',icon('settings'));
    set('button[data-action=dismiss]',icon('x'));
    set('.new-page',icon('plus')+'新建');
    set('.input-tools [data-action=new]',icon('plus')+'新建');
  }
  const tiny=(action,glyph,label,blocked=false)=>`<button type="button" data-action="${action}" title="${label}" aria-label="${label}" ${blocked?'disabled':''}>${icon(glyph)}</button>`;
  function singleEditor(){
    const view=studio.preview(draft),h=view.base,n=view.lines.filter(v=>v===6||v===9).length;
    const d=draft.datetime,lines=view.lines,mode=draft.mode;
    const demo=contexts.get(id)?.kind==='example';
    const buttons=`<div class="tools-b">${tiny('undo-b','undo','撤销',!hist().past.length)}${tiny('redo-b','redo','重做',!hist().future.length)}<i></i>${tiny('random-b','die','随机起卦')}</div>`;
    const top=`<div class="top-b"><div><button class="method-b" type="button" data-action="catalog">六爻纳甲 ${icon('chev')}${demo?'<small class="b-demo">示例</small>':''}</button><button class="date-b" type="button" data-action="time-b">${icon('calendar')}${escape(d.split('-').join('.').replace('T','　'))} ${icon('chev')}</button></div>${buttons}</div>`;
    const modes=`<div class="method-tabs" aria-label="起卦方式">${[['lines','手动起卦'],['name','卦名起卦'],['coins','三钱起卦']].map(([k,t])=>`<button type="button" data-mode="${k}" aria-pressed="${k===mode}">${t}</button>`).join('')}</div>`;
    const hero=h?`<div class="b-name"><button type="button" aria-label="选择本卦，当前${h.name}" data-action="choose-b">${h.name}${icon('chev')}</button><div>${h.palace}宫${h.element} · ${h.stage} <em></em> ${n?n+' 爻动':'静卦'}</div></div>`:
     `<div class="b-name"><strong>${mode==='coins'?'已摇 '+lines.length+' / 6 爻':'选择本卦'}</strong><div>${mode==='coins'?'从初爻起，自下而上':'选择卦名后查看本卦'}</div></div>`;
    const header=`<div class="boxhead"><span>本卦${h?'<b>'+String(h.number).padStart(2,'0')+'</b>':''}</span>${hero}${tiny('help','help','起卦说明')}</div>`;
    let editor='';
    if(mode==='lines'){
      editor=`<div class="b-lines">${[5,4,3,2,1,0].map(i=>{
        const value=lines[i],yang=!!(value%2),move=value===6||value===9,position=levels[i]+'爻';
        return `<div class="b-row${move?' moving-row':''}"><button type="button" data-polarity="${i}" aria-label="${position}，当前${yang?'阳':'阴'}爻，点击切换阴阳"><span>${position}</span>${line(yang,move,true)}</button><button type="button" data-motion="${i}" aria-pressed="${move}" aria-label="${position}当前${move?'动':'静'}，点击切换动静"><i></i><span>${lineTypes[value].slice(0,2)}</span><small>${value}</small></button></div>`
      }).join('')}</div>`;
    }else if(mode==='name'){
      const choices=hexes().map(x=>[x.name,String(x.number).padStart(2,'0')+'　'+x.name]);
      editor=`<div class="name-edit">${selectField('name','选择本卦',[['','请选择本卦'],...choices],draft.name)}<p>标记动爻</p><div class="markers">${levels.map((v,i)=>`<button type="button" aria-pressed="${draft.moving.includes(i+1)}" data-moving="${i+1}">${v}爻</button>`).join('')}</div><div class="base-preview">${[...lines].reverse().map(v=>line(!!(v%2),v===6||v===9,true)).join('')}</div></div>`;
    }else{
      const c=lines.length;
      editor=`<div class="coin-area"><div class="coins">${(draft.lastCoins||['钱','钱','钱']).map(t=>'<span class="coin">'+escape(t)+'</span>').join('')}</div>
      <div class="b-progress">${levels.map((x,i)=>`<div>${lines[i]?line(!!(lines[i]%2),[6,9].includes(lines[i]),true):'<i></i>'}<small>${x}爻</small></div>`).join('')}</div>
      <div class="coin-ops"><button type="button" class="btn" data-action="coin" ${c===6?'disabled':''}>摇一爻</button><button type="button" class="btn" data-action="coin-all" ${c===6?'disabled':''}>${c?'补齐六爻':'一次摇完'}</button><button type="button" class="btn" data-action="coin-reset" ${!c?'disabled':''}>重摇</button></div></div>`;
    }
    const c=core.calendar(draft);
    const meta=`<div class="date-facts"><span>农历 ${c.lunarText}</span>${c.pillars.map((v,i)=>`<span>${'年月日时'[i]} <strong>${v}</strong></span>`).join('')}<span>旬空 <strong>${c.voidBranches}</strong></span></div>`;
    const hint=mode==='lines'?`<span>${icon('six')}点爻线切换阴阳</span><span><i></i>点圆圈切换动静</span>`:mode==='coins'?'摇满六爻后排盘，也可切换到手动起卦。':'动爻可多选，留空则为静卦。';
    return top+modes+`<div class="b-canvas">${header}${editor}</div><div class="below">${hint}</div><div class="b-foot">${meta}</div>`;
  }
  function selectGua(){
    dialog('choose-base','选择本卦','<input id="b-find" placeholder="搜索卦名、序号或上下卦" type="search" aria-label="搜索卦名"><div class="b-picks"></div>');
    const update=()=>{
      const q=$('#b-find').value.trim(),base=studio.preview(draft).base;
      $('.b-picks').innerHTML=hexes().filter(h=>h.name.includes(q)||(h.upper+h.lower).includes(q)||h.number===+q).map(h=>`<button data-b-pick="${h.number}" aria-pressed="${h.name===base?.name}"><small>${String(h.number).padStart(2,'0')}</small>${symbol(h)}${h.name}</button>`).join('')||'<p>未找到卦名</p>';
    };$('#b-find').oninput=update;update();if(innerWidth>700)$('#b-find').focus()
  }
  function interact(el,a){
    if(a==='new-page'){navigation(pathToCast(route.page==='cast'?id:'liuyao',true));return true}
    if(a==='chart-archive'){navigation('#/archive');return true}
    if(a==='licenses'){dialog('license','第三方许可',$('#license').innerHTML);return true}
    if(a==='help'){
      dialog('keys','操作与快捷键',`<div class="b-help"><p>点爻线切换阴阳，点右侧圆圈切换动静。动爻显示为红色。</p>${[[7,'少阳','静'],[8,'少阴','静'],[9,'老阳','动'],[6,'老阴','动']].map(([v,l,t])=>`<div>${line(v%2,v===9||v===6,true)}<strong>${l}　${v}</strong>${t}</div>`).join('')}<p>数字 1 至 6 对应初爻至上爻。按住 Shift 再按数字可切换动静。按 Enter 排盘，按 Esc 返回。Ctrl / ⌘ + Z 撤销。</p></div>`);return true
    }
    if(a==='time-b'){
      dialog('time-b','起卦时间',`<form id="b-time"><div class="field"><label for="when">公历 · ${timeLabel(draft)}</label><input id="when" type="datetime-local" min="1900-01-01T00:00" max="2100-12-31T23:59" value="${escape(draft.datetime)}" required></div><div class="adjust-time">${[[-1440,'前一天'],[-120,'前一时辰'],[120,'后一时辰'],[1440,'后一天']].map(([v,t])=>`<button data-b-step="${v}" type="button">${t}</button>`).join('')}</div><p class="form-error" role="alert"></p><div class="dialog-actions"><button class="btn" type="button" data-b-step="0">此刻</button><button class="btn primary" type="submit">确定</button></div></form>`);
      $('#b-time').onsubmit=e=>{e.preventDefault();const datetime=$('#when').value;try{core.calendar({datetime})}catch(err){$('#b-time .form-error').textContent=err.message;return}dismiss();if(datetime!==draft.datetime)setDate(datetime)};return true;
    }
    if(el.dataset.bStep!=null){
      try{const n=Number(el.dataset.bStep),t=n?studio.shift($('#when').value,n):nowBeijing();core.calendar({datetime:t});$('#when').value=t;$('#b-time .form-error').textContent=''}catch(err){$('#b-time .form-error').textContent=err.message}return true
    }
    if(a==='ask'){
      dialog('ask','占问事项',`<form id="b-ask"><div class="field"><label for="b-note">所问事项</label><textarea id="b-note" rows="3" maxlength="180" placeholder="写下占问，可留空">${escape(draft.question||'')}</textarea></div><div class="field"><label for="b-cat">分类</label><select id="b-cat">${opts(categories,draft.category||'未分类')}</select></div><div class="dialog-actions end"><button type="button" class="btn" data-action="dismiss">取消</button><button class="btn primary" type="submit">确定</button></div></form>`);
      $('#b-ask').onsubmit=e=>{e.preventDefault();draft.question=$('#b-note').value.trim();draft.category=$('#b-cat').value;dismiss();edited();recalc()};return true;
    }
    if(a==='choose-b'){selectGua();return true}
    if(el.dataset.bPick){
      checkpoint();const h=hexes().find(h=>h.number===+el.dataset.bPick);
      const old=studio.preview(draft).lines;
      draft.lines=h.bits.map((bit,i)=>[6,9].includes(old[i])?(bit?9:6):bit?7:8);
      draft.name=h.name;draft.moving=draft.lines.flatMap((v,i)=>[6,9].includes(v)?[i+1]:[]);
      if(draft.mode==='coins')draft.mode='lines';dismiss();edited();recalc();return true
    }
    if(a==='random-b'){checkpoint();draft.lines=core.castCoins();draft.mode='lines';edited();recalc();return true}
    if(a==='undo-b'||a==='redo-b'){stepHistory(a==='undo-b');return true}
    return false;
  }
  document.addEventListener('keydown',e=>{
    if(modal.open||id!=='liuyao'||e.target.closest('input,textarea,select,summary,a'))return;
    if(route.page==='chart'&&e.key==='Escape'){e.preventDefault();$('#return-chart').click();return}
    if(route.page!=='cast')return;
    if((e.ctrlKey||e.metaKey)&&e.code==='KeyZ'){e.preventDefault();stepHistory(!e.shiftKey);return}
    if(e.metaKey||e.altKey||e.ctrlKey)return;
    if(draft.mode==='lines'&&/^Digit[1-6]$/.test(e.code)){e.preventDefault();$('#inputs [data-'+(e.shiftKey?'motion':'polarity')+'="'+(+e.code.slice(-1)-1)+'"]').click()}
    if(e.key==='Enter'&&(!e.target.closest('button')||e.target.closest('[data-polarity],[data-motion]'))){e.preventDefault();submitChart()}
    if(e.key==='?')interact({},'help')
  });

  setCastIcons();applyPrefs();restoreRoute();
})();
