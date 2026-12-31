// These helpers run inside the original UI closure. Only the prototype uses this presentation.
  function exampleRecords(){
    return [
      ['liuyao','火地晋之风水涣','2026-05-20T10:30','核对二、四、五爻发动后的变化。',{}],
      ['bazi','节气与四柱','2000-02-04T21:40','立春后出生，查看节月与大运。',{flowYear:2026}],
      ['meihua','梅花报数起卦','2026-04-16T14:10','上卦取十二，下卦取二十七。',{method:'numbers'}]
    ].map(([method,title,datetime,question,params],i)=>({
      id:'example-'+i, method, title:'示例 · '+title, question,verificationStatus:'待验证',
      source:'观象示例', category:'学业', savedAt:'2026-05-'+(20-i)+'T02:30:00Z',
      draft:{...fresh(method),datetime,...params}
    }));
  }
  const two=n=>String(n).padStart(2,'0');
  function prepareHeader(){
    Object.assign(paths,{
      cast:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0ZM16 8l-2.5 5.5L8 16l2.5-5.5L16 8Z',
      archive:'M4 8.5h16V21H4ZM3 3h18v5.5H3ZM10 12h4',
      tools:'M4 3.5h6V10H3.5V3.5ZM16.8 2.6l4.6 4.6-4.6 4.6-4.6-4.6ZM3.5 14H10v6.5H3.5ZM14 14h6.5v6.5H14Z',
      book:'M12 6c-2.8-2-6.3-2.5-10-1.5v14q5-1.5 10 1.5 5-3 10-1.5v-14C18.3 3.5 14.8 4 12 6v14',
      settings:'M9.5 4 10 2h4l.6 2.2 2 1.2 2.2-.6 2.1 3.5-1.7 1.8v3.6l1.7 1.9-2.1 3.5-2.2-.6-2 1.2L14 22h-4l-.6-2.3-2-1.2-2.2.6-2.1-3.5 1.7-1.9v-3.6L3.1 8.3l2.1-3.5 2.2.6L9.5 4ZM15.3 12a3.3 3.3 0 1 1-6.6 0 3.3 3.3 0 0 1 6.6 0Z',
      coins:'M16 14a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM7 12h4v4H7ZM9 5a7 7 0 1 1 9 10',
      expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
      plus:'M12 4v16M4 12h16',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',
      edit:'M13 4H4v16h16v-8M10 14l.7-3L19 2.7l2.3 2.4-8.3 8.3Z',
      example:'M5 2.5h9l5 5V21H5ZM14 3v5h5m-10 4h6m-6 4h4',
      six:'M3 4h18M3 7.2h7m4 0h7M3 10.4h18M3 13.6h7m4 0h7M3 16.8h18M3 20h7m4 0h7'
    });
    set('.brandmark','<svg viewBox="0 0 44 44" aria-hidden="true"><rect width="44" height="44" fill="#12453e" rx="12"/><circle cx="26" cy="13" r="4" fill="#f4c987"/><g fill="none" stroke="#f9edce" stroke-width="1.8"><path d="M6 26l10-12 10 12M17 26l12-7 9 7M7 30h11m4 0h15M13 34h18"/></g></svg>');
    document.querySelectorAll('.primary-nav a').forEach(el=>{
      const name=el.dataset.destination;
      el.innerHTML=icon(name==='knowledge'?'book':name)+'<span>'+el.textContent+'</span>';
    });
    set('#find-btn',icon('search')+'<span>查找门类</span><kbd>'+(/Mac/.test(navigator.platform)?'⌘ K':'Ctrl K')+'</kbd>');
    set('#settings-btn',icon('settings'));
    set('.catalog-trigger',icon('grid')+'切换门类'+icon('chev'));
    set('button[data-action="dismiss"]',icon('x'));
    set('[data-action="new"]',icon('plus')+'新起一盘');
    set('[data-action="example"]',icon('example')+'载入示例');
    set('[data-action="chart-archive"]',icon('archive')+'盘例');
  }
  function refreshTag(k){
    const label=({example:'示例',saved:'已存',draft:'草稿'})[k]||'';
    $('#draft-tag').textContent=label;
    $('#draft-tag').dataset.kind=k;
  }
  function livePanel(lines,base,changed){
    const count=lines.filter(v=>[6,9].includes(v)).length;
    const main=base?base.name+(changed!==base?icon('arrow')+changed.name:''):(draft.mode==='coins'?'已摇 '+lines.length+' / 6 爻':'请选择本卦');
    const meta=base?[base.palace+'宫属'+base.element,base.stage,count?count+' 爻动':'静卦']:[draft.mode==='coins'?'从初爻开始，依次向上':'选择卦名后显示卦象'];
    return '<button type="button" class="landscape" data-action="inspect" aria-label="放大查看卦象与四柱"><span class="panel-kicker"><i></i>卦象预览</span><span class="zoom">'+icon('expand')+'</span><span class="disc">'+window.drawDial(lines)+'</span><span class="dial-title"><span class="live-name" aria-live="polite">'+main+'</span><span class="live-meta">'+meta.map(v=>'<span>'+v+'</span>').join('')+'</span></span></button>';
  }
  function banner(content){
    return id==='liuyao'?content:'<div class="method-intro">'+content+'</div>';
  }
  function pulseLine(axis,i){
    $('#inputs [data-'+axis+'="'+i+'"]')?.classList.add('changed-line');
    $('#companion .live-name')?.classList.add('changed-line');
  }
  function inspect(){
    const current=$('#companion .landscape');
    if(!current)return;
    const cal=$('#companion .cast-calendar');
    dialog('preview','卦象与四柱','<div class="landscape enlarged">'+current.innerHTML+'</div>'+(cal?cal.outerHTML:'')+'<div class="dialog-actions"><button class="btn" data-tool="hex">查六十四卦</button><button class="btn primary" data-action="dismiss">返回编辑</button></div>');
  }
  function timeField(){
    const raw=draft.datetime;
    const d=/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(raw)?raw:'';
    const date=d?d.slice(0,10).replace('-','年').replace('-','月')+'日':'选择时间';
    return '<div class="time-label"><b>起卦时间</b><small>'+timeLabel(draft)+'</small><button type="button" data-tool="terms">'+icon('orbit')+'节气时刻'+icon('right')+'</button></div><div class="time-field"><button type="button" class="pick-date" data-action="pick-time">'+icon('calendar')+'<span>'+date+'</span><i></i>'+icon('clock')+'<span>'+d.slice(11)+'</span>'+icon('chev')+'</button><button type="button" data-shift="0" title="设为当前北京时间">此刻</button></div>';
  }
  let picked;
  function calendarScreen(){
    const [y,m,d]=picked.slice(0,10).split('-').map(Number);
    const [hh,mm]=picked.slice(11).split(':').map(Number);
    const first=new Date(Date.UTC(y,m-1,1)).getUTCDay();
    const days=new Date(Date.UTC(y,m,0)).getUTCDate();
    const now=nowBeijing();
    const choose=(key,caption,min,count,selected,unit='')=>'<select aria-label="'+caption+'" id="pick-'+key+'">'+opts(Array.from({length:count},(_,i)=>[min+i,two(min+i)+unit]),selected)+'</select>';
    const title='<div class="month-select"><button type="button" aria-label="上个月" data-month="-1" '+(y===1900&&m===1?'disabled':'')+'>'+icon('left')+'</button>'+choose('y','年份',1900,201,y,'年')+choose('m','月份',1,12,m,'月')+'<button type="button" aria-label="下个月" data-month="1" '+(y===2100&&m===12?'disabled':'')+'>'+icon('right')+'</button></div>';
    const grid='<div class="date-grid">'+[...'一二三四五六日'].map(v=>'<small>'+v+'</small>').join('')+'<span></span>'.repeat((first+6)%7)+Array.from({length:days},(_,i)=>'<button type="button" data-day="'+(i+1)+'" aria-pressed="'+(d===i+1)+'" class="'+(now.slice(0,10)===picked.slice(0,8)+two(i+1)?'today':'')+'">'+(i+1)+'</button>').join('')+'</div>';
    const clock='<div class="set-clock"><b>'+timeLabel(draft)+'</b>'+choose('h','小时',0,24,hh,'时')+choose('min','分钟',0,60,mm,'分')+'</div>';
    const actions='<div class="date-adjust">'+[[-1440,'前一日'],[-120,'前一时辰'],[120,'后一时辰'],[1440,'后一日']].map(([v,t])=>'<button data-adjust="'+v+'">'+t+'</button>').join('')+'</div>';
    dialog('timepick','起卦时间',title+grid+clock+actions+'<div class="date-confirm"><button class="btn" data-action="pick-now">此刻</button><button type="button" class="btn primary" data-action="apply-time">确定</button></div>');
  }
  function shiftMonth(y,m){
    const day=Math.min(new Date(Date.UTC(y,m,0)).getUTCDate(),Number(picked.slice(8,10)));
    picked=new Date(Date.UTC(y,m-1,day)).toISOString().slice(0,10)+picked.slice(10);
    calendarScreen();
  }
  modal.addEventListener('change',e=>{
    if(modalKind!=='timepick')return;
    const field=e.target.id;
    if(field==='pick-y'||field==='pick-m'){
      shiftMonth(+$('#pick-y').value,+$('#pick-m').value);$('#'+field).focus({preventScroll:true});
    }else picked=picked.slice(0,11)+two($('#pick-h').value)+':'+two($('#pick-min').value);
  });
  function handlePrototype(el){
    const a=el.dataset.action;
    if(a==='chart-archive'){navigation('#/archive');return true;}
    if(a==='inspect'){inspect();return true;}
    if(a==='line-help'){
      dialog('linehelp','如何指定六爻','<p>从初爻到上爻依次录入。点击爻线切换阴阳，用右侧开关标记动爻。</p><div class="help-lines">'+[7,8,9,6].map(n=>'<div>'+line(n%2===1,n===9||n===6,true)+'<b>'+lineTypes[n]+'</b><span>'+n+'</span></div>').join('')+'</div><p>老阳变阴，老阴变阳。预览中左侧为本卦，右侧为变卦。没有动爻时只显示本卦。</p><button class="btn primary" data-action="dismiss">继续起卦</button>');return true;
    }
    if(a==='licenses'){dialog('license','第三方许可',$('#licenses').innerHTML);return true;}
    if(a==='pick-time'){picked=draft.datetime||nowBeijing();calendarScreen();return true;}
    if(!modal.open||modalKind!=='timepick')return false;
    if(a==='apply-time'){dismiss();if(picked!==draft.datetime)setDate(picked);return true;}
    if(el.dataset.month)shiftMonth(+picked.slice(0,4),+picked.slice(5,7)+Number(el.dataset.month));
    else if(el.dataset.day){
      picked=picked.slice(0,8)+two(el.dataset.day)+picked.slice(10);
      modal.querySelectorAll('[data-day]').forEach(btn=>btn.setAttribute('aria-pressed',String(el===btn)));
    }else if(el.dataset.adjust){
      try{picked=studio.shift(picked,Number(el.dataset.adjust));calendarScreen();}
      catch{notify('请输入 1900 至 2100 年之间的日期。');}
    }else if(a==='pick-now'){picked=nowBeijing();calendarScreen();}
    else return false;
    return true;
  }
