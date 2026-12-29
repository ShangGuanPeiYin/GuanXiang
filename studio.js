/* Small offline reference tools shared by the editor and the full tools page. */
(function(root,factory){
  if(typeof module==='object')module.exports=factory(require('./core.js'));
  else root.Studio=factory(root.ShuCore);
})(globalThis,function(core){
  'use strict';
  const tools=[
    ['solar','真太阳时','按经度、时区与均时差校正钟表时间','clock'],
    ['reverse','四柱反查','从年、月、日、时四柱找公历日期','bazi'],
    ['hours','生时校对','对比同一天各时辰的命盘变化','wheel'],
    ['pair','双人合盘','比较四柱、五行与行运','pair'],
    ['dates','择日筛选','按宜忌和生肖避冲寻找日期','calendar'],
    ['terms','节气时刻','查看交节时间与前后节气','orbit'],
    ['hex','六十四卦','按卦名、卦序或八宫查卦','six'],
    ['mountain','二十四山','将罗盘度数换算为坐山与朝向','compass'],
    ['together','同刻多盘','在同一时刻并看不同门类','grid'],
    ['cycle','干支速查','查六十甲子、纳音和旬空','book']
  ];
  const positions='子癸丑艮寅甲卯乙辰巽巳丙午丁未坤申庚酉辛戌乾亥壬';
  function mountain(angle){
    if(String(angle).trim()===''||!Number.isFinite(+angle)||angle<0||angle>360)throw Error('请输入 0 到 360 度');
    const n=Math.floor((Number(angle)+7.5)/15)%24;
    const delta=Number(angle)-Math.round(Number(angle)/15)*15;
    return {sitting:positions[n],facing:positions[(n+12)%24],center:n*15,
      bearing:['北','东北','东','东南','南','西南','西','西北'][Math.floor((n+1)/3)%8],
      deviation:Number(delta.toFixed(6)),direct:Math.abs(delta)<=4.5};
  }
  function shift(value,minutes){
    core.calendar({datetime:value});
    const datetime=new Date(Date.parse(value+'Z')+minutes*60000).toISOString().slice(0,16);
    core.calendar({datetime});return datetime;
  }
  function preview(d){
    let lines=d.mode==='coins'?d.coins:d.lines;
    if(d.mode==='name'){
      const h=core.hexagrams.find(v=>v.name===d.name);
      lines=h?.bits.map((bit,i)=>d.moving.includes(i+1)?(bit?9:6):(bit?7:8));
    }
    const find=changed=>lines?.length===6&&core.hexagrams.find(h=>h.bits.every((b,i)=>b===((lines[i]%2)^(changed&&[6,9].includes(lines[i])?1:0))));
    return {lines:lines||[],base:find(false),changed:find(true)};
  }
  const hexPath=(bits,width,gap,height)=>[...bits].reverse().map((bit,i)=>{
    const y=(i-(bits.length-1)/2)*gap-height/2;
    const rect=(x,w)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+height+'" rx=".6"/>';
    return bit?rect(-width/2,width):rect(-width/2,width*.425)+rect(width*.075,width*.425);
  }).join('');
  function symbol(h){
    return '<svg class="mini-gua" aria-hidden="true" viewBox="-22 -22 44 44">'+hexPath(h.bits,40,7,4.2)+'</svg>';
  }
  // 先天八卦，南上北下。第一位是下爻。
  function compass(lines){
    const seq='乾巽坎艮坤震离兑';
    const rings=[154,149,133,83,78].map((r,i)=>'<circle r="'+r+'" fill="none" stroke="'+(i===1||i===4?'#161616':'#aaa')+'" stroke-width="'+(i===1?1.4:.65)+'"/>').join('');
    const ticks=Array.from({length:120},(_,i)=>'<path transform="rotate('+i*3+')" stroke="#333" stroke-width="'+(i%5?.65:1.4)+'" d="M0 -148v'+(i%5?5:10)+'"/>').join('');
    const sectors=[...seq].map((name,i)=>{
      const h=core.hexagrams.find(x=>x.lower===name&&x.upper===name),a=i*45,theta=a*Math.PI/180;
      return '<path transform="rotate('+(a+22.5)+')" d="M0 -83v-50" stroke="#999" stroke-width=".65"/>'+
        '<g transform="rotate('+a+') translate(0 -116)">'+hexPath(h.bits.slice(0,3),33,6.7,4.3)+'</g>'+
        '<text x="'+(95*Math.sin(theta))+'" y="'+(5-95*Math.cos(theta))+'" text-anchor="middle">'+name+'</text>';
    }).join('');
    const center=Array.from({length:6},(_,i)=>{
      const v=lines[i];
      return '<g transform="translate(0 '+(37.5-i*15)+')">'+(v?hexPath([v%2],79,0,8):'<path d="M-38 0h76" stroke="#ccc" stroke-dasharray="3 4"/>')+
        (v===9?'<circle cx="49" r="3.8" stroke="currentColor" fill="none" stroke-width="1.6"/>':v===6?'<path d="M46 -3l6 6m-6 0l6 -6" stroke="currentColor" stroke-width="1.6"/>':'')+'</g>';
    }).join('');
    return '<svg class="gua-disc" role="img" aria-label="先天八卦方位，乾南坤北，中央为所录爻象" viewBox="-159 -159 318 318">'+rings+ticks+sectors+center+'</svg>';
  }
  function pillars(c){
    return '<div class="pillar-strip">'+c.pillars.map((s,i)=>'<div><small>'+'年月日时'[i]+'柱</small><b>'+s+'</b></div>').join('')+'</div>';
  }
  function filterHex(query,palace){
    const t=query.trim();
    return core.hexagrams.filter(h=>(!palace||palace===h.palace)&&(!t||h.name.includes(t)||h.upper+h.lower===t||h.number===Number(t)));
  }
  function cycle(){
    const na='海中金 炉中火 大林木 路旁土 剑锋金 山头火 涧下水 城头土 白蜡金 杨柳木 泉中水 屋上土 霹雳火 松柏木 长流水 沙中金 山下火 平地木 壁上土 金箔金 覆灯火 天河水 大驿土 钗钏金 桑柘木 大溪水 沙中土 天上火 石榴木 大海水'.split(' ');
    const gz=i=>'甲乙丙丁戊己庚辛壬癸'[i%10]+'子丑寅卯辰巳午未申酉戌亥'[i%12];
    return Array.from({length:60},(_,i)=>[gz(i),na[Math.floor(i/2)],gz(i-i%10)+'旬','戌亥申酉午未辰巳寅卯子丑'.slice(Math.floor(i/10)*2,Math.floor(i/10)*2+2)]);
  }
  function csv(rows){
    return '\uFEFF'+rows.map(row=>row.map(value=>{
      const s=String(value??'').replace(/"/g,'""');
      return '"'+(/^[\s\uFEFF]*[=+@-]|^[\t\r\n]/.test(s)?"'":'')+s+'"';
    }).join(',')).join('\r\n');
  }
  return {tools,preview,compass,pillars,symbol,filterHex,shift,mountain,cycle,csv};
});
