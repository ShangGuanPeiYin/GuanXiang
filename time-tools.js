/* Civil-time calculations use UTC arithmetic to avoid the device's time zone and DST. */
(function(root, factory) {
  if(typeof module==='object' && module.exports) module.exports=factory(require('./vendor/lunar.js'),require('./core.js'));
  else root.TimeTools=factory(root,root.ShuCore);
})(globalThis,function(lib,core) {
  'use strict';
  const {Solar,LunarUtil}=lib;
  const minute=60000, day=1440*minute;
  const iso=ms=>new Date(ms).toISOString().slice(0,16);
  const cycle=LunarUtil.JIA_ZI;
  const zodiac=LunarUtil.SHENGXIAO.slice(1);
  const types=[...'建除满平定执破危成收开闭'];
  const week=[...'日一二三四五六'];
  const mod=(v,d)=>(v%d+d)%d;
  const activities=[...new Set(['嫁娶','出行','移徙','入宅','开市','安床','动土','祭祀','祈福',...LunarUtil.YI_JI])]
    .filter(x=>LunarUtil.YI_JI.includes(x) && x!=='无');
  function check(value,message) {
    if(!value) throw new RangeError(message);
  }
  function yearNumber(y) {
    check(Number.isInteger(y)&&y>=1900&&y<=2100,'请输入 1900 至 2100 年间的年份。');
    return y;
  }
  function parse(value,dateOnly=false) {
    check(typeof value==='string' && value.length===(dateOnly?10:16),'请填写有效的公历日期和时间。');
    const text=dateOnly?value+'T00:00':value;
    const time=Date.parse(text+'Z');
    check(Number.isFinite(time)&&iso(time)===text,'请填写有效的公历日期和时间。');
    yearNumber(Number(text.slice(0,4)));
    return time;
  }

  // NOAA Solar Calculator: apparent solar time minus mean solar time, in minutes.
  function equationOfTime(utcMs) {
    const t=(utcMs/day-10957.5)/36525;
    const rad=Math.PI/180;
    const obliquity=23+(26+(21.448-t*(46.815+t*(0.00059-t*0.001813)))/60)/60
      +0.00256*Math.cos(rad*(125.04-1934.136*t));
    const y=Math.tan(rad*obliquity/2)**2;
    const l=rad*(280.46646+t*(36000.76983+0.0003032*t));
    const m=rad*(357.52911+t*(35999.05029-0.0001537*t));
    const e=0.016708634-t*(0.000042037+0.0000001267*t);
    return 4/rad*(y*Math.sin(2*l)-2*e*Math.sin(m)+4*e*y*Math.sin(m)*Math.cos(2*l)
      -0.5*y*y*Math.sin(4*l)-1.25*e*e*Math.sin(2*m));
  }
  function solarTime(datetime,longitude,zone) {
    const local=parse(datetime);
    check(Number.isFinite(longitude)&&Math.abs(longitude)<=180,'经度范围为 −180° 至 180°，西经用负数。');
    check(Number.isFinite(zone)&&zone>=-12&&zone<=14,'请填写 −12 到 +14 的 UTC 时差。');
    const correction=4*longitude-60*zone;
    const equation=equationOfTime(local-zone*60*minute);
    const mean=iso(local+Math.round(correction)*minute);
    const apparent=iso(local+Math.round(correction+equation)*minute);
    check([mean,apparent].every(d=>d>='1900'&&d<'2101'),'校正后的时间超出 1900 至 2100 年。');
    return {mean,apparent,correction,equation};
  }
  function solarSource(meta,datetime) {
    if(!meta||typeof meta!=='object'||Array.isArray(meta))return null;
    const {civil,zone,longitude,kind}=meta;
    if(kind!=='mean'&&kind!=='apparent')return null;
    try {
      if(solarTime(civil,longitude,zone)[kind]!==datetime)return null;
      return {civil,zone,longitude,kind};
    } catch {return null;}
  }
  function solarComparison(civil,longitude,zone,dayBoundary='midnight') {
    const result=solarTime(civil,longitude,zone);
    const beijing=iso(parse(civil)+Math.round((8-zone)*60)*minute);
    const rows=[['原时折北京',beijing],['平太阳时',result.mean],['真太阳时',result.apparent]].map(([label,datetime])=>{
      const pillars=datetime>='1900'&&datetime<'2101'?core.calendar({datetime,dayBoundary}).pillars:null;
      return {label,datetime,pillars};
    });
    const reference=rows[0].pillars;
    const changes=reference?[0,1].filter(i=>rows.some(r=>r.pillars[i]!==reference[i])):[];
    return {...result,rows,changes};
  }
  function comparisonTable({rows,changes},dayBoundary){
    const reference=rows[0].pillars;
    const summary=!reference?'原时折北京超出历表范围，无法比较交节。':changes.length?
      '校时跨节，'+changes.map(i=>i?'月柱':'年柱').join('、')+'与原时不同。':'三种钟面的年柱、月柱一致。';
    const cells=pillars=>pillars?pillars.map((p,i)=>{
      const different=reference&&p!==reference[i];
      return '<td>'+(different?'<strong aria-label="'+p+'，与原时不同">'+p+'</strong>':p)+'</td>';
    }).join(''):'<td colspan="4">超出范围</td>';
    return '<table class="tt-compare"><caption>四柱对照 · '+(dayBoundary==='zi'?'子初':'零点')+'换日</caption>'+
      '<thead><tr><th scope="col">钟面</th>'+[...'年月日时'].map(s=>'<th scope="col">'+s+'</th>').join('')+'</tr></thead>'+
      '<tbody>'+rows.map(r=>'<tr><th scope="row">'+r.label+'<small>'+showTime(r.datetime)+'</small></th>'+cells(r.pillars)+'</tr>').join('')+'</tbody></table>'+
      '<p class="'+(changes.length?'tt-warning':'tt-help')+'">'+summary+'</p>'+
      '<p class="tt-help">黑底标出与原时不同的柱。应用校时后，用替换后的日期和时分排盘，仍与北京时间交节表比较。节气时刻未同步校正，临近交节请核对原时。</p>';
  }
  // Check both ends of a 时辰. A solar month or year may switch inside it.
  function reverse(pillars,from,to,boundary='midnight') {
    check(['midnight','zi'].includes(boundary),'请选择换日规则。');
    check(Array.isArray(pillars)&&pillars.length===4&&pillars.every(p=>cycle.includes(p)),'请选择完整的四柱干支。');
    check(yearNumber(from)<=yearNumber(to),'结束年份不能早于起始年份。');
    const hour='子丑寅卯辰巳午未申酉戌亥'.indexOf(pillars[3][1])*2;
    const windows=hour?[[hour-1,hour+1]]:[[0,1],[23,24]];
    const matches=ms=>core.calendar({datetime:iso(ms),dayBoundary:boundary}).pillars.every((p,i)=>p===pillars[i]);
    const found=[];
    const anchor=Date.UTC(2024,1,10); // 甲辰日 at midnight
    for(let y=from;y<=to;y++){
      // The solar year before 立春 still belongs to y−1.
      if(![y-4,y-5].some(n=>cycle[mod(n,60)]===pillars[0]))continue;
      const baseline=Date.UTC(y,0,1), end=Date.UTC(y+1,0,1);
      const offset=cycle.indexOf(pillars[2])-cycle.indexOf('甲辰')-(baseline-anchor)/day;
      for(const [a,b] of windows){
        const shift=boundary==='zi'&&a===23?1:0;
        for(let date=baseline+mod(offset-shift,60)*day;date<end;date+=60*day){
          let start=date+a*60*minute, finish=date+b*60*minute-minute;
          const first=matches(start),last=matches(finish);
          if(!first&&!last)continue;
          if(first!==last){
            let left=start,right=finish;
            while(right-left>minute){
              const mid=left+Math.floor((right-left)/minute/2)*minute;
              if(matches(mid)===first)left=mid;
              else right=mid;
            }
            if(first)finish=left;
            else start=right;
          }
          found.push({start:iso(start),end:iso(finish)});
        }
      }
    }
    return found.sort((a,b)=>a.start.localeCompare(b.start));
  }

  function terms(year) {
    const table=Solar.fromYmd(yearNumber(year),6,1).getLunar().getJieQiTable();
    return Object.entries(table).filter(([,t])=>t.getYear()===year).map(([name,t])=>{
      const stamp=t.toYmdHms().replace(' ','T');
      const at=Date.parse(stamp+'Z');
      return {name:name==='DONG_ZHI'?'冬至':name,stamp,datetime:iso(Math.ceil(at/minute)*minute)};
    }).sort((a,b)=>a.stamp.localeCompare(b.stamp));
  }

  function dates({from,to,yi='',ji='',avoid=[],days='all',type='',yellow=false}) {
    const first=parse(from,true),last=parse(to,true);
    check(first<=last,'结束日期不能早于起始日期。');
    check(last-first<366*day,'最多筛选 366 天，请缩小日期范围。');
    check([yi,ji].every(s=>s===''||activities.includes(s)),'请选择历书中的事项。');
    check(Array.isArray(avoid)&&avoid.every(s=>zodiac.includes(s)),'请选择要避开的生肖。');
    check(['all','weekend','weekday'].includes(days)&&(!type||types.includes(type)),'请检查星期与建除条件。');
    const rows=[];
    for(let ms=first;ms<=last;ms+=day){
      const d=new Date(ms), w=d.getUTCDay(),weekend=w===0||w===6;
      if((days==='weekend'&&!weekend)||(days==='weekday'&&weekend))continue;
      const l=Solar.fromYmd(d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()).getLunar();
      const clash=l.getDayChongShengXiao(), officer=l.getZhiXing(), path=l.getDayTianShenType();
      if(avoid.includes(clash)||(type&&type!==officer)||(yellow&&path!=='黄道'))continue;
      const good=l.getDayYi(),bad=l.getDayJi();
      if((yi&&!good.includes(yi))||(ji&&(bad.includes(ji)||bad.includes('诸事不宜'))))continue;
      rows.push({date:iso(ms).slice(0,10),weekday:week[w],pillar:l.getDayInGanZhi(),clash,officer,path,
        lunar:l.getMonthInChinese()+'月'+l.getDayInChinese(),good,bad});
    }
    return rows;
  }

  // Approximate city-centre longitudes. Users may enter exact coordinates instead.
  const cities={
    北京:116.407,上海:121.474,天津:117.201,重庆:106.551,广州:113.264,深圳:114.058,成都:104.066,杭州:120.155,
    西安:108.940,武汉:114.305,南京:118.797,苏州:120.585,郑州:113.625,济南:117.120,青岛:120.382,福州:119.296,
    厦门:118.090,合肥:117.227,长沙:112.939,南昌:115.858,海口:110.199,南宁:108.367,昆明:102.833,贵阳:106.630,
    石家庄:114.515,太原:112.549,呼和浩特:111.749,沈阳:123.432,大连:121.615,长春:125.324,哈尔滨:126.535,
    兰州:103.834,西宁:101.778,银川:106.231,乌鲁木齐:87.617,拉萨:91.132,香港:114.169,澳门:113.544,台北:121.565
  };
  const labels={solar:'真太阳时',reverse:'四柱反查',dates:'择日筛选',terms:'节气表'};
  const signed=v=>(v>0?'+':'')+v.toFixed(2);
  const showTime=d=>d.replace('T',' ');
  const selection=(name,label,data,current)=>'<label>'+label+'<select name="'+name+'">'+data.map(item=>{
    const [value,text]=Array.isArray(item)?item:[item,item];
    return '<option value="'+value+'"'+(value===current?' selected':'')+'>'+text+'</option>';
  }).join('')+'</select></label>';
  const field=(name,label,type,value,attributes='')=>'<label>'+label+'<input required name="'+name+'" type="'+type+'" value="'+value+'" '+attributes+'></label>';
  const dateLimits='min="1900-01-01" max="2100-12-31"';
  const yearField=(name,label,y)=>field(name,label,'number',y,'min="1900" max="2100" inputmode="numeric"');
  const use=(value,label='使用',rule='',kind='')=>'<button type="button" data-tt-use="'+value+'" data-tt-rule="'+rule+'" data-tt-kind="'+kind+'" aria-label="'+label+' '+showTime(value)+'">'+label+'</button>';

  function open(tab,datetime,onUse,dayBoundary='midnight',solarMeta) {
    if(document.getElementById('time-tools'))return;
    const source=solarSource(solarMeta,datetime);
    dayBoundary=dayBoundary==='zi'?'zi':'midnight';
    try{parse(datetime);}catch{datetime=iso(Date.now()+480*minute);}
    const date=datetime.slice(0,10),year=Number(date.slice(0,4));
    const dialog=document.createElement('dialog');
    dialog.id='time-tools';
    dialog.setAttribute('aria-labelledby','tt-title');
    dialog.innerHTML='<div class="tt-top"><div class="tt-head"><h2 id="tt-title">时间工具</h2><button type="button" aria-label="关闭时间工具" data-tt-close>×</button></div>'+
      '<div class="tt-nav" role="group" aria-label="切换工具">'+Object.entries(labels).map(([key,label])=>
        '<button type="button" data-tt-tab="'+key+'">'+label+'</button>').join('')+'</div></div><div class="tt-body"></div>';
    const body=dialog.querySelector('.tt-body');
    const forms=new Map();
    let selectedTool;
    const close=()=>dialog.close();
    dialog.addEventListener('close',()=>{
      window.removeEventListener('hashchange',close);
      dialog.remove();
    });
    window.addEventListener('hashchange',close);
    function switchTo(key) {
      selectedTool=key;
      dialog.querySelectorAll('[data-tt-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ttTab===key)));
      body.replaceChildren();
      if(!forms.has(key))forms.set(key,createForm(key));
      body.append(forms.get(key));
      dialog.scrollTop=0;
    }
    function createForm(key){
      const form=document.createElement('form');
      form.autocomplete='off';
      const controls=form.elements;
      let inputs,action,help;
      if(key==='solar'){
        const {civil,longitude,zone}=source||{civil:datetime,longitude:cities.北京,zone:8};
        const city=Object.keys(cities).find(name=>cities[name]===longitude)||'';
        action='计算太阳时';
        inputs=(source?'<p>已恢复校正前的钟表时间，上次选用'+(source.kind==='mean'?'平太阳时':'真太阳时')+'。</p>':'')+
          field('civil','当地钟表时间','datetime-local',civil,'min="1900-01-01T00:00" max="2100-12-31T23:59"')+
          '<div class="tt-grid">'+selection('city','城市参考',[...Object.keys(cities),['','自定经度']],city)+
          field('longitude','经度（东正西负）','number',longitude,'step="any" min="-180" max="180" inputmode="decimal"')+
          field('zone','UTC 时差（小时）','number',zone,'step="any" min="-12" max="14" inputmode="decimal"')+
          '<p>中国标准时间填 8。请计入当地当年的夏令时。</p></div>';
        help='按城市中心近似经度或自定经度，每度校正 4 分钟。真太阳时另加 NOAA 公式估算的均时差。';
      }else if(key==='reverse'){
        action='查找对应时段';
        const seed=core.calendar({datetime,dayBoundary}).pillars;
        inputs='<div class="tt-pillars">'+[...'年月日时'].map((s,i)=>selection('pillar'+i,s+'柱',cycle,seed[i])).join('')+'</div>'+
          '<div class="tt-grid">'+yearField('from','起始年份',Math.max(1900,year-99))+yearField('to','结束年份',year)+'</div>'+
          selection('boundary','换日规则',[['midnight','零点换日（00:00）'],['zi','子初换日（23:00）']],dayBoundary);
        help='月柱随年干、时柱随日干联动。按北京时间和节令核对四柱，子时分早晚列出。选用时填入该段的首个匹配分钟。';
      }else if(key==='dates'){
        action='筛选日期';
        const final=iso(Math.min(parse(date,true)+30*day,Date.UTC(2100,11,31))).slice(0,10);
        const optional=[['','不限'],...activities];
        inputs='<div class="tt-grid">'+field('from','开始日期','date',date,dateLimits)+field('to','结束日期','date',final,dateLimits)+
          selection('yi','宜做事项',optional,'')+selection('ji','排除忌做事项',optional,'')+
          selection('days','星期',[['all','全部'],['weekend','周六至周日'],['weekday','周一至周五']],'')+
          selection('type','建除',[['','不限'],...types],'')+'</div>'+
          '<details><summary>避开日冲生肖</summary><div class="tt-checks">'+zodiac.map(s=>'<label><input type="checkbox" name="avoid" value="'+s+'">'+s+'</label>').join('')+'</div></details>'+
          '<label class="tt-check"><input type="checkbox" name="yellow">仅看黄道日</label>';
        help='最多查询 366 天，按民用日期和历书条目筛选，仅供民俗参考。选用日期后保留原时分。';
      }else{
        action='查看节气';
        inputs=yearField('year','公历年份',year);
        help='本地历表计算的北京时间，显示到秒。使用时取交节当刻或之后的首个整分钟。';
      }
      form.innerHTML=inputs+'<button type="submit">'+action+'</button><p class="tt-help">'+help+'</p>'+
        '<p role="status" class="tt-status"></p><div class="tt-results"></div>';
      const status=form.querySelector('.tt-status'),results=form.querySelector('.tt-results');
      function display() {
        const params=new FormData(form);
        const get=k=>params.get(k);
        status.textContent='';
        results.replaceChildren();
        try {
          if(key==='solar'){
            const r=solarComparison(get('civil'),Number(get('longitude')),Number(get('zone')),dayBoundary);
            const diff=Math.round((parse(r.apparent.slice(0,10),true)-parse(get('civil').slice(0,10),true))/day);
            const change=diff?' · '+(diff>0?'后移':'前移')+Math.abs(diff)+' 天':'';
            results.innerHTML='<p>经度差校正 '+signed(r.correction)+' 分钟　均时差 '+signed(r.equation)+' 分钟</p>'+
              '<div class="tt-row"><span>地方平太阳时<br><b>'+showTime(r.mean)+'</b></span>'+use(r.mean,'使用平太阳时','','mean')+'</div>'+
              '<div class="tt-row"><span>真太阳时'+change+'<br><b>'+showTime(r.apparent)+'</b></span>'+use(r.apparent,'使用真太阳时','','apparent')+'</div>'+
              comparisonTable(r,dayBoundary);
            status.textContent=r.changes.length?'校时跨节，请先核对下方四柱。':'已换算至当地太阳时';
          }else if(key==='reverse'){
            const values=Array.from({length:4},(_,i)=>get('pillar'+i));
            const rows=reverse(values,Number(get('from')),Number(get('to')),get('boundary'));
            status.textContent=rows.length?'找到 '+rows.length+' 个时段':'没有匹配时段，请复核四柱组合、年份或换日规则。';
            results.innerHTML=rows.map(r=>'<div class="tt-row"><b>'+showTime(r.start)+'–'+r.end.slice(11)+'</b>'+
              use(r.start,'使用',get('boundary'))+'</div>').join('');
          }else if(key==='dates'){
            const rows=dates({from:get('from'),to:get('to'),yi:get('yi'),ji:get('ji'),avoid:params.getAll('avoid'),days:get('days'),type:get('type'),yellow:!!get('yellow')});
            status.textContent=rows.length?'符合条件的日期共 '+rows.length+' 天':'没有合适的日期，请放宽条件或更换日期范围。';
            results.innerHTML=rows.map(r=>'<div class="tt-row"><details><summary><b>'+r.date+'　周'+r.weekday+'</b><br>'+
              '<span class="tt-meta">'+[r.lunar,r.pillar,r.officer+'日',r.path,'冲'+r.clash].map(x=>'<span>'+x+'</span>').join('')+'</span></summary><p>宜　'+r.good.join('、')+'</p><p>忌　'+r.bad.join('、')+'</p></details>'+
              use(r.date+datetime.slice(10))+'</div>').join('');
          }else{
            const rows=terms(Number(get('year')));
            status.textContent='全年 '+rows.length+' 个节气';
            results.innerHTML=rows.map((r,i)=>'<div class="tt-row"><strong>'+r.name+'</strong><span>'+(i%2?'中气':'节')+
              '</span><b>'+showTime(r.stamp).slice(5)+'</b>'+use(r.datetime)+'</div>').join('');
          }
        }catch(e){ status.textContent=e.message; }
      }
      // Five Tigers / Five Rats. Under midnight rollover, late 子 has the next day's hour stem.
      function linkPillars(){
        const link=(source,target,offset,lateZi)=>{
          const base=(cycle.indexOf(source.value)%5)*12+offset;
          const previous=target.value;
          const values=Array.from({length:lateZi?13:12},(_,i)=>cycle[(base+i)%60]);
          target.replaceChildren(...values.map((s,i)=>new Option(s+(i===12?' 晚':''),s)));
          target.value=values.includes(previous)?previous:values.find(s=>s[1]===previous[1])||values[0];
        };
        link(controls.pillar0,controls.pillar1,2,false);
        link(controls.pillar2,controls.pillar3,0,controls.boundary.value==='midnight');
      }
      if(key==='reverse')linkPillars();
      form.addEventListener('input',e=>{
        if(key==='reverse'&&['pillar0','pillar2','boundary'].includes(e.target.name))linkPillars();
        if(e.target.name==='longitude')controls.city.value='';
        if(e.target.name==='city'&&controls.city.value)controls.longitude.value=cities[controls.city.value];
        results.replaceChildren();
        status.textContent='';
      });
      form.addEventListener('submit',e=>{
        e.preventDefault();
        display();
        status.scrollIntoView({block:'start'});
      });
      if(key==='terms'||key==='solar')display();
      return form;
    }
    dialog.addEventListener('click',e=>{
      const button=e.target.closest('button');
      if(!button)return;
      if(button.hasAttribute('data-tt-close'))close();
      else if(button.dataset.ttTab)switchTo(button.dataset.ttTab);
      else if(button.dataset.ttUse){
        const {ttUse:value,ttRule,ttKind:kind}=button.dataset;
        const fields=button.form.elements;
        const meta=selectedTool==='solar'?solarSource({civil:fields.civil.value,longitude:fields.longitude.valueAsNumber,
          zone:fields.zone.valueAsNumber,kind},value):undefined;
        const error=selectedTool==='solar'&&!meta?'校时参数已变化，请重新计算。':onUse(value,ttRule||undefined,selectedTool,meta);
        if(typeof error==='string'){
          const notice=body.querySelector('.tt-status');
          notice.textContent=error||'未能应用，请检查输入。';
          notice.scrollIntoView({block:'start'});
        }else close();
      }
    });
    document.body.append(dialog);
    switchTo(Object.hasOwn(labels,tab)?tab:'solar');
    dialog.showModal();
    return dialog;
  }
  return Object.freeze({solarTime,solarSource,solarComparison,reverse,dates,terms,open});
});
