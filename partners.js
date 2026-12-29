/* Offline comparisons. Only the selected birth time can leave this dialog. */
(function(root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./core.js'), require('./vendor/lunar.js'));
  else root.GXPartners = factory(root.ShuCore, root);
})(globalThis, function(core, lib) {
  'use strict';
  const {Solar, LunarUtil} = lib;

  const pillarNames = ['年柱','月柱','日柱','时柱'];
  const stems = [
    ['五合', ['甲己','乙庚','丙辛','丁壬','戊癸']],
    ['相冲', ['甲庚','乙辛','丙壬','丁癸']]
  ];
  const branches = [
    ['六合', ['子丑','寅亥','卯戌','辰酉','巳申','午未']],
    ['六冲', ['子午','丑未','寅申','卯酉','辰戌','巳亥']],
    ['相害', ['子未','丑午','寅巳','卯辰','申亥','酉戌']],
    ['六破', ['子酉','丑辰','寅亥','卯午','巳申','未戌']],
    ['相刑', ['子卯']],
    ['自刑', ['辰辰','午午','酉酉','亥亥']],
    ['三刑之二', ['寅巳','巳申','申寅','丑戌','戌未','未丑']]
  ];
  const trios = [
    ['三合', ['申子辰','亥卯未','寅午戌','巳酉丑']],
    ['三会', ['亥子丑','寅卯辰','巳午未','申酉戌']],
    ['三刑', ['寅巳申','丑戌未']]
  ];

  function links(a,b,rules) {
    return rules.filter(([,pairs])=>pairs.includes(a+b) || pairs.includes(b+a)).map(([label])=>a+b+label);
  }

  function relations(a,b) {
    return [...links(a[0],b[0],stems), ...links(a[1],b[1],branches)];
  }

  function groups(a,b) {
    const contains = (list,group) => [...group].every(x=>list.includes(x));
    return trios.flatMap(([label,groups])=>groups.filter(g=>contains(a+b,g) && !contains(a,g) && !contains(b,g))
      .map(g=>g+label));
  }

  function pair(left,right) {
    const a = core.bazi(left), b = core.bazi(right);
    const [dayA,dayB] = [a,b].map(chart=>chart.columns[2]);
    const cross = [];
    for (const x of a.columns) for (const y of b.columns) {
      const hits = relations(x.pillar,y.pillar);
      if (hits.length) cross.push({left:x, right:y, hits});
    }
    const overlaps = [];
    for (const x of a.luck) for (const y of b.luck) {
      const start = Math.max(x.year,y.year), end = Math.min(x.endYear,y.endYear);
      if (start<=end) overlaps.push({start,end,left:x.pillar,right:y.pillar,hits:relations(x.pillar,y.pillar)});
    }
    return {
      a,b,cross,overlaps,
      dayLinks:links(dayA.stem,dayB.stem,stems),
      palaceLinks:links(dayA.branch,dayB.branch,branches),
      gods:[LunarUtil.SHI_SHEN[dayA.stem+dayB.stem],LunarUtil.SHI_SHEN[dayB.stem+dayA.stem]],
      groups:groups(...[a,b].map(chart=>chart.columns.map(col=>col.branch).join('')))
    };
  }

  const pad = n=>String(n).padStart(2,'0');
  const clock = minutes=>pad(Math.floor(minutes/60))+':'+pad(minutes%60);
  // Both halves of 子 belong to the requested civil date. A 节 inside a two-hour
  // interval splits the candidates at the first minute on or after the instant.
  function hours({date,time='',gender='male',dayBoundary='midnight',year}) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time))) {
      throw new RangeError('请核对出生日期和时分。');
    }
    core.calendar({datetime:date+'T00:00',dayBoundary});
    const jie = Solar.fromYmd(...date.split('-').map(Number)).getLunar().getCurrentJie();
    const boundaries = [0,...Array.from({length:12},(_,i)=>60+i*120),1440];
    let term = '';
    if (jie) {
      const t = jie.getSolar();
      const split = t.getHour()*60+t.getMinute()+Math.ceil(t.getSecond()/60);
      if (!boundaries.includes(split)) boundaries.push(split);
      boundaries.sort((a,b)=>a-b);
      term = jie.getName()+' '+t.toYmdHms().slice(11);
    }
    const rows = boundaries.slice(1).map((end,i)=>{
      const start = boundaries[i], first = clock(start), last = clock(end-1);
      const chosen = time>=first && time<=last;
      const datetime = date+'T'+(chosen ? time : clock(Math.floor((start+end)/2)));
      const chart = core.bazi({datetime,gender,dayBoundary,flowYear:year});
      const {columns,calendar,minggong,shengong,luckStart,luck,direction,selected} = chart;
      return {
        first,last,chosen,datetime,pillars:calendar.pillars,
        label:start<60?'早子':start>=1380?'晚子':columns[3].branch+'时',
        god:columns[3].stemGod,minggong,shengong,luckStart,direction,firstLuck:luck[0].pillar,
        period:selected.periodColumn?.pillar,annual:selected.column.pillar
      };
    });
    return {date,term,rows,year};
  }

  const table = (label,head,rows,kind='') =>
    '<table aria-label="'+label+'" class="'+kind+'"><thead><tr>'+head.map(v=>'<th scope="col">'+v+'</th>').join('')+
    '</tr></thead><tbody>'+rows.map(([heading,...cells])=>'<tr><th scope="row">'+heading+'</th>'+
      cells.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
  const hits = list=>list.join('、') || '—';
  const stamp = chart=>chart.calendar.datetime.slice(0,16);
  function showPair({a,b,cross,overlaps,dayLinks,palaceLinks,gods,groups}) {
    const people = [a,b];
    const side = (chart,i)=>{
      const day = chart.columns[2];
      return [i?'乙方':'甲方',day.stem+'（'+day.element[0]+'）',gods[i],day.branch,day.hidden.map(v=>'<span>'+v.stem+v.god+'</span>').join(' ')];
    };
    const elements = Object.keys(a.elementCounts);
    const column = c=>c.label+' '+c.pillar;
    return '<h3>四柱对照</h3><p><span>甲方 '+stamp(a)+'</span>　<span>乙方 '+stamp(b)+'</span></p>'+
      table('四柱对照',['双方',...pillarNames],people.map((chart,i)=>[i?'乙方':'甲方',...chart.calendar.pillars]),'gp-pillars')+
      '<h3>日主与配偶宫</h3>'+
      table('双方日主与配偶宫',['双方','日主','看对方<br>日干','日支','日支藏干'],people.map(side),'gp-palace')+
      '<p>日干关系　'+hits(dayLinks)+'<br>配偶宫（日支）　'+hits(palaceLinks)+'</p>'+
      '<h3>五行分布</h3>'+
      table('五行字数',['双方',...elements],people.map((c,i)=>[i?'乙方':'甲方',...elements.map(e=>c.elementCounts[e])]))+
      '<p>每盘按四柱八个字计数，地支取本五行。未计藏干权重和月令旺衰。</p>'+
      '<h3>跨盘合冲刑害</h3>'+
      (cross.length?table('两盘柱位关系',['甲方','乙方','干支关系'],cross.map(r=>[column(r.left),column(r.right),hits(r.hits)])):'<p>两盘之间未见下列成对关系。</p>')+
      '<p>两盘合看才齐的三支组合　'+hits(groups)+'</p>'+
      '<details><summary>查看取法</summary><p>两盘四柱逐一交叉核对，列天干五合、甲庚乙辛丙壬丁癸四组冲，以及地支六合、六冲、六害、六破和刑。子卯互刑，辰午酉亥同支自刑。寅巳申、丑戌未见两支只记“三刑之二”。三合、三会、三刑须三支齐全。单列组合，不判合化。横线表示未见上述对应关系。</p></details>'+
      '<h3>大运交叉</h3><p>'+people.map((c,i)=>(i?'乙方':'甲方')+' '+c.direction+'，'+c.luckStart.slice(0,16)+' 交运').join('<br>')+'</p>'+
      (overlaps.length?table('重叠运年',['公历年','甲运','乙运','两运关系'],overlaps.map(r=>[r.start===r.end?r.start:r.start+'–'+r.end,r.left,r.right,hits(r.hits)])):
        '<p>两盘的前八步大运没有重叠年份。</p>')+
      '<p>各取前八步大运，按公历年份比较，交运当年可能跨两运。上述传统取法只作对读，不能据此判断关系好坏。</p>';
  }

  function showHours({date,term,rows,year}) {
    return '<h3>'+date+'　十二时辰</h3>'+
      '<p>子时分早晚两段。'+(term?'当日'+term+'，交节前后分列。':'')+
      '若提供时分，该段保留原时间。其他时段取中点，交运日期随分钟变化。请结合出生记录核对。</p>'+
      table('十二时辰与交运对照',['时段','年月<br>日时','时干十神<br>命宫<br>身宫','首运<br>交运日'+(year?'<br>'+year+' 大运':''),'回填'],rows.map(row=>[
        row.label+'<small>'+row.first+'<br>'+row.last+'</small>',
        '<span>'+row.pillars.slice(0,2).join(' ')+'</span><br><b>'+row.pillars.slice(2).join(' ')+'</b>',
        row.god+'<br>'+row.minggong+'<br>'+row.shengong,
        row.firstLuck+' '+row.direction+'<small>'+row.luckStart.slice(0,10)+'</small>'+(year?'<b>'+(row.period||'表外')+'</b>':''),
        '<button type="button" '+(row.chosen?'data-gp-current ':'')+'data-gp-time="'+row.datetime+'" aria-label="使用'+row.label+' '+row.datetime.slice(11)+'">'+
          (row.chosen?'原时':'使用')+'<br>'+row.datetime.slice(11)+'</button>'
      ]),'gp-hours')+
      (year?'<p>'+year+' '+rows[0].annual+' 流年。大运按公历年份归类，表外指尚未交运或超出前八步大运。</p>':'');
  }

  function open(mode,datetime,onUse,records=[],draft={}) {
    if (document.getElementById('gx-partners')) return;
    const double = mode==='pair';
    const saved = records.filter(r=>r?.method==='bazi' && typeof r.draft?.datetime==='string');
    const dialog = document.createElement('dialog');
    dialog.id = 'gx-partners';
    dialog.setAttribute('aria-labelledby','gp-title');
    function person(key,title) {
      return '<fieldset><legend>'+title+'</legend>'+
        (saved.length?'<label class="gp-wide">本机八字盘例<select name="'+key+'Saved"><option value="">手动录入</option></select></label>':'')+
        (double?'<label class="gp-wide">公历出生时间<input name="'+key+'Birth" required type="datetime-local" min="1900-01-01T00:00" max="2100-12-31T23:59"></label>':
          '<label class="gp-wide">公历出生日期<input name="aBirth" type="date" required min="1900-01-01" max="2100-12-31"></label>'+
          '<label>已知时分（选填）<input name="time" type="time"></label><label>对照年份（选填）<input name="year" type="number" min="1900" max="2100" inputmode="numeric" placeholder="如 2024"></label>')+
        '<label>排运性别<select name="'+key+'Gender"><option value="male">男</option><option value="female">女</option></select></label>'+
        '<label>换日规则<select name="'+key+'Boundary"><option value="midnight">零时 00:00</option><option value="zi">子初 23:00</option></select></label>'+
      '</fieldset>';
    }
    dialog.innerHTML = '<div class="gp-head"><h2 id="gp-title">'+(double?'八字双人合盘':'生时校对')+
      '</h2><button type="button" data-gp-close>关闭</button></div>'+
      '<form autocomplete="off"><div class="gp-fields">'+person('a',double?'甲方':'出生资料')+(double?person('b','乙方'):'')+'</div>'+
      '<p>按北京时间排盘，立春换年，交节换月。性别用于大运顺逆。</p>'+
      '<div class="gp-actions"><button type="submit">'+(double?'对照两盘':'对照十二时辰')+'</button><button type="button" data-gp-example>载入示例</button></div>'+
      '<p role="status"></p></form><div class="gp-result" tabindex="-1"></div>';
    const form = dialog.querySelector('form'), fields = form.elements;
    const result = dialog.querySelector('.gp-result'), status = form.querySelector('[role=status]');
    function fill(key,person) {
      const birth = typeof person.datetime==='string'?person.datetime.replace(' ','T').slice(0,16):'';
      fields[key+'Birth'].value = double?birth:birth.slice(0,10);
      if (!double) fields.time.value = birth.slice(11);
      fields[key+'Gender'].value = person.gender==='female'?'female':'male';
      fields[key+'Boundary'].value = person.dayBoundary==='zi'?'zi':'midnight';
    }
    fill('a',{datetime,gender:draft.gender,dayBoundary:draft.dayBoundary});
    if (double) fill('b',{gender:'female'});
    const reset = ()=>{
      result.replaceChildren();
      status.textContent = '';
    };
    for (const [i,group] of [...form.querySelectorAll('fieldset')].entries()) {
      const key = i?'b':'a', picker = fields[key+'Saved'];
      if (picker) saved.forEach((r,n)=>{
        const name = typeof r.title==='string' && r.title.trim()?r.title:'未命名';
        picker.add(new Option((n+1)+'　'+name+'　'+r.draft.datetime.slice(0,16).replace('T',' '),String(n)));
      });
      group.addEventListener('input',e=>{
        reset();
        if (picker && e.target!==picker && e.target.name!=='year') picker.value = '';
      });
      picker?.addEventListener('change',()=>{
        reset();
        if (picker.value!=='') fill(key,saved[Number(picker.value)].draft);
      });
    }
    const read = key=>({datetime:fields[key+'Birth'].value,gender:fields[key+'Gender'].value,dayBoundary:fields[key+'Boundary'].value});
    form.addEventListener('submit',e=>{
      e.preventDefault();
      reset();
      try {
        const a = read('a');
        result.innerHTML = double?showPair(pair(a,read('b'))):showHours(hours({
          ...a,date:a.datetime,time:fields.time.value,year:fields.year.value?Number(fields.year.value):undefined
        }));
        result.focus({preventScroll:true});
        result.scrollIntoView({block:'start'});
      } catch (error) {
        status.textContent = error.message;
      }
    });
    const close = ()=>dialog.close();
    dialog.addEventListener('click',e=>{
      const button = e.target.closest('button');
      if (!button) return;
      if (button.hasAttribute('data-gp-close')) close();
      if (button.hasAttribute('data-gp-example')) {
        form.reset();
        reset();
        fill('a',{datetime:'1992-02-04T15:30'});
        if (double) fill('b',{datetime:'1994-11-25T09:15',gender:'female'});
        else fields.year.value = '2024';
      }
      if (button.dataset.gpTime) {
        const {gender,dayBoundary} = read('a');
        close();
        onUse(button.dataset.gpTime,gender,dayBoundary);
      }
    });
    dialog.addEventListener('close',()=>{
      window.removeEventListener('hashchange',close);
      dialog.remove();
    },{once:true});
    window.addEventListener('hashchange',close);
    document.body.append(dialog);
    dialog.showModal();
    return dialog;
  }
  return Object.freeze({open,pair,hours,relations,groups});
});
