(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./core.js'),require('./systems.js'),require('./spirits.js'));
  else root.GuanxiangArchive = factory(root.ShuCore,root.ShuSystems,root.ShuSpirits);
})(globalThis,function (core, systems, spiritRules) {
  'use strict';
  const maxBytes = 12 * 1024 * 1024;
  const levels = ['初爻','二爻','三爻','四爻','五爻','上爻'];
  const none = '—';
  const pending = new Map();
  function parse(text) {
    let payload;
    try { payload = JSON.parse(text.replace(/^\uFEFF/,'')); }
    catch { throw Error('文件不是有效的 UTF-8 JSON，请选择完整的观象备份。'); }
    if (payload?.format !== 'guanxiang/v1' || !Array.isArray(payload.records)) throw Error('请使用观象导出的盘例备份文件。');
    return payload.records;
  }
  function nativeFile(kind, text, name) {
    const bridge = globalThis.GuanxiangAndroid;
    const key = Date.now().toString(36) + Math.random().toString(36).slice(2);
    return new Promise((resolve,reject) => {
      if (!bridge.beginBackup(key,kind,name)) {reject(Error('另一个文件选择器正在使用。'));return;}
      pending.set(key,{kind,resolve,reject});
      try {
        if (kind==='save') for(let i=0;i<text.length;) {
          let end=Math.min(i+24000,text.length);
          if(end<text.length && /[\uD800-\uDBFF]/.test(text[end-1]))end--;
          if(!bridge.putBackupPart(key,text.slice(i,end))) throw Error('备份文件过大。');
          i=end;
        }
        bridge.chooseBackup(key);
      } catch (error) {pending.delete(key);bridge.finishBackup(key);reject(error);}
    });
  }
  function fileResult(key, status, length) {
    const job = pending.get(key);
    if (!job) return;
    pending.delete(key);
    const bridge = globalThis.GuanxiangAndroid;
    try {
      if(status==='cancel') {job.resolve(job.kind==='save' ? false : null);return;}
      if(status!=='ok') throw Error(status==='large' ? '文件超过 12 MiB。' : '文件读写失败，请检查所选位置或文件编码。');
      if(job.kind==='save') {job.resolve(true);return;}
      if(!Number.isInteger(length)||length<1||length>maxBytes) throw Error('文件长度无效。');
      let text='';
      for(let start=0;start<length;) {
        const part=bridge.getBackupPart(key,start);
        if(typeof part!=='string'||part.length<1||part.length>Math.min(24000,length-start)) throw Error('备份未读取完整。');
        text+=part;start+=part.length;
      }
      job.resolve(parse(text));
    } catch (error) {job.reject(error);}
    finally {bridge.finishBackup(key);}
  }
  async function exportFile(records) {
    if (!Array.isArray(records)) throw Error('盘例列表无效。');
    const text=JSON.stringify({format:'guanxiang/v1',records});
    const blob=new Blob([text],{type:'application/json;charset=utf-8'});
    if(blob.size>maxBytes)throw Error('备份超过 12 MiB。');
    const name='观象盘例-'+new Date().toISOString().slice(0,10)+'.json';
    if(globalThis.GuanxiangAndroid?.beginBackup) return nativeFile('save',text,name);
    const url=URL.createObjectURL(blob), link=document.createElement('a');
    link.download=name;link.href=url;document.body.append(link);
    try{link.click();}finally{link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}
    return true;
  }
  async function importFile() {
    if (globalThis.GuanxiangAndroid?.beginBackup) return nativeFile('open','','');
    const file=await new Promise(resolve=>{
      const picker=document.createElement('input');
      picker.type='file';picker.accept='.json,application/json,text/json';picker.hidden=true;
      picker.addEventListener('change',()=>{const f=picker.files[0];picker.remove();resolve(f);},{once:true});
      picker.addEventListener('cancel',()=>{picker.remove();resolve(null);},{once:true});
      document.body.append(picker);picker.click();
    });
    if(!file)return null;
    if(file.size>maxBytes) throw Error('文件超过 12 MiB。');
    return parse(await file.text());
  }

  function summarize(record, definition) {
    const d=record.draft;
    let settings=[];
    if(record.method==='liuyao'){
      const mode={name:'按卦名',lines:'逐爻指定',coins:'三钱起卦'}[d.mode];
      settings.push(d.mode==='name' ? mode+' · '+d.name+' · '+(d.moving?.length ? '动爻 '+d.moving.join('、') : '静卦') :
        mode+' · 初至上 '+(d.mode==='coins'?d.coins:d.lines).join('、'));
    }else if(record.method==='meihua'){
      settings.push(({time:'农历年月日时',numbers:'两数 '+d.a+'、'+d.b,three:'三数 '+d.a+'、'+d.b+'、'+d.c,trigrams:d.upper+'上'+d.lower+'下，第'+d.moving+'爻动'})[d.method||'time']);
    }else if(record.method==='bazi'){
      settings.push(d.gender==='female'?'女命':'男命',d.dayBoundary==='zi'?'子初换日':'零点换日');
      if(d.flowYear)settings.push('流年 '+d.flowYear);
    }else{
      if(!definition)throw Error('此门类暂不能重排。');
      for(const field of definition.fields || []){
        if(record.method==='xiaoliuren'&&field.key.startsWith('num')&&d.method!=='三数起课')continue;
        if(record.method==='xuankong'&&['housePeriod','houseSitting','overlay'].includes(field.key)&&d.period!=='宅命下卦')continue;
        if(record.method==='ziwei'&&field.key==='targetYear'&&d.limit!=='大限流年叠盘')continue;
        const raw=d[field.key]??field.default;
        const label=field.options?.find(o=>o.value===raw)?.label??raw;
        settings.push(field.label+' '+label);
      }
    }
    if(d.birthCalendar==='lunar')settings.unshift('农历 '+d.ly+'年'+(d.birthLeap?'闰':'')+d.lm+'月'+d.ld+'日 '+d.lhm);
    if(record.method==='namegrid')settings.push('仅按笔画起盘');
    return {title:record.title,datetime:d.datetime.replace('T',' '),input:settings.join('；')};
  }

  function snapshot(record) {
    const d=record.draft, groups = new Map();
    function add(group,label,value) {
      if(!groups.has(group))groups.set(group,new Map());
      groups.get(group).set(label,value===undefined || value==='' || value===null ? none : String(value));
    }
    const def=systems.list.find(s=>s.id===record.method);
    const info=summarize(record,def);
    if(record.method==='liuyao'){
      // Compare the same complete set of line data. Visual filters and focus are listed in each input summary.
      const input={datetime:d.datetime,hidden:'all',showSpirits:true};
      if(d.mode==='name'){input.name=d.name;input.moving=d.moving;}
      else input.lines=d.mode==='coins'?d.coins:d.lines;
      const r=core.liuyao(input);
      for(const [name,h] of [['本卦',r.base],['变卦',r.changed]])add('卦盘',name,h.name+' · '+h.palace+'宫'+h.element+' · '+h.stage);
      add('卦盘','日辰 / 月建',r.calendar.pillars[2]+'日 / '+r.calendar.pillars[1]+'月');
      add('卦盘','旬空',r.calendar.voidBranches);add('卦盘','神煞',r.spirits.map(s=>s.name+s.value).join(' · '));
      for(const row of r.rows.slice().reverse()){
        const group=levels[row.position-1];
        add(group,'爻象',({6:'老阴 ⚋ 动',7:'少阳 ⚊ 静',8:'少阴 ⚋ 静',9:'老阳 ⚊ 动'})[row.value]);
        add(group,'六亲 / 纳甲',row.relation+' '+row.stem+row.branch+row.element);
        add(group,'六神 / 世应',[row.spirit,row.role].filter(Boolean).join(' · '));
        add(group,'伏神',row.hidden?row.hidden.relation+' '+row.hidden.stem+row.hidden.branch+row.hidden.element:null);
        add(group,'变爻',row.changed.relation+' '+row.changed.stem+row.changed.branch+row.changed.element+' '+(row.changed.yang?'⚊':'⚋'));
        if(row.isVoid||row.isMonthBreak)add(group,'爻注',[row.isVoid?'旬空':'',row.isMonthBreak?'月破':''].filter(Boolean).join(' · '));
      }
    }else if(record.method==='bazi'){
      const r=core.bazi(d);
      for(const c of r.columns){
        add('四柱',c.label,c.pillar+' · '+c.stemGod);
        add('藏干与十神',c.label,c.hidden.map(s=>s.stem+s.god).join(' · '));
        add('纳音与地势',c.label,c.nayin+' · '+c.stage+' · 空'+c.voidBranches);
      }
      add('行运','交运',r.direction+' · '+r.luckStart);
      r.luck.forEach((l,i)=>add('行运','第'+(i+1)+'运',l.pillar+' · '+l.year+'—'+l.endYear));
      if(r.flow){add('流年','岁运',r.flow.year+' '+r.flow.pillar);r.flow.monthRows.forEach((m,i)=>add('节月','第'+(i+1)+'月',m.pillar+' '+m.starts));}
    }else if(record.method==='meihua'){
      const r=core.meihua(d);
      for(const [name,value] of [['本卦',r.base],['互卦',r.mutual],['变卦',r.changed],['错卦',r.inverse],['综卦',r.reversed]])if(value)add('卦象',name,value.name);
      add('体用','体卦',r.body+r.bodyElement);add('体用','用卦',r.use+r.useElement);add('体用','关系',r.relationship);add('体用','动爻',levels[r.moving-1]);
    }else{
      const r=systems.calculate(record.method,d);
      add('盘面','盘名',r.title);add('盘面','说明',r.subtitle);
      for(const fact of r.facts||[])add('盘面',fact.label,fact.value);
      for(const [i,cell] of (r.grid?.cells||[]).entries())if(cell)add('宫位','盘面第 '+(i+1)+' 格',[cell.title,...(cell.lines||[])].join(' · '));
      for(const sec of r.sections||[])for(const [i,row] of (sec.rows||[]).entries()){
        const items=Array.isArray(row)?row:[row.label,row.value];
        add(sec.title,'第'+(i+1)+'项',items.filter(v=>v!==undefined&&v!=='').join(' · '));
      }
    }
    return {info,groups};
  }
  function compare(left,right) {
    if(!left || !right || left.id===right.id || left.method!==right.method)throw Error('请选择两个不同的同门盘例。');
    const a=snapshot(left),b=snapshot(right);
    const groups=[];let changes=0;
    for(const title of new Set([...a.groups.keys(),...b.groups.keys()])){
      const av=a.groups.get(title)||new Map(),bv=b.groups.get(title)||new Map();
      const rows=[];
      for(const label of new Set([...av.keys(),...bv.keys()])){
        const left=av.get(label)??none,right=bv.get(label)??none;
        const changed=left!==right;if(changed)changes++;
        rows.push({label,left,right,changed});
      }
      groups.push({title,rows});
    }
    const row=(label,v,w)=>({label,left:v,right:w,changed:v!==w});
    const inputs=[row('时间（北京时间）',a.info.datetime,b.info.datetime),row('起盘参数',a.info.input,b.info.input)];
    const preferences=[];
    if(left.method==='liuyao'){
      const mode=d=>d.showHidden===false?'隐藏':d.allHidden?'全部伏藏':'所缺六亲';
      preferences.push(row('神煞',left.draft.showSpirits===false?'隐藏':'显示',right.draft.showSpirits===false?'隐藏':'显示'),
        row('伏神',mode(left.draft),mode(right.draft)),
        row('关注六亲',left.draft.focusRelation||'未标记',right.draft.focusRelation||'未标记'));
      const configs=[left,right].map(record=>spiritRules.normalize(record.draft.spiritConfig));
      const ruleList=config=>spiritRules.builtins.concat(config.custom).filter(rule=>config.enabled.includes(rule.id)).sort((a,b)=>a.id.localeCompare(b.id)).map(rule=>rule.name).join('、')||'无';
      preferences.push(row('启用神煞',ruleList(configs[0]),ruleList(configs[1])));
      const maps=configs.map(config=>new Map(config.custom.map(rule=>[rule.id,rule])));
      const describe=rule=>rule ? [rule.name,spiritRules.basisLabels[rule.basis],rule.source,rule.partial?'部分映射':'完整映射',
        Object.entries(rule.map).map(([key,targets])=>key+'→'+targets.slice().sort().join('')).join('、')].join(' · ') : none;
      for(const id of new Set([...maps[0].keys(),...maps[1].keys()])){
        const first=maps[0].get(id),second=maps[1].get(id);
        preferences.push(row('自定规则 · '+(first||second).name,describe(first),describe(second)));
      }
    }
    return {method:left.method,left:a.info,right:b.info,groups,changes,inputs,preferences,
      inputChanges:inputs.filter(r=>r.changed).length,preferenceChanges:preferences.filter(r=>r.changed).length};
  }
  return Object.freeze({exportFile,importFile,fileResult,parse,compare});
});
