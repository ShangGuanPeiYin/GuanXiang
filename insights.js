/* Read-only chart supplements. All calculations use the same chart as the main view. */
(function(root, factory){
  if(typeof module==='object' && module.exports) module.exports=factory(require('./core.js'),require('./vendor/lunar.js'));
  else root.GXInsights=factory(root.ShuCore,root);
})(globalThis,function(core,lunar){
  'use strict';
  const lu=lunar.LunarUtil;
  const stems='甲乙丙丁戊己庚辛壬癸', branches='子丑寅卯辰巳午未申酉戌亥', phases='木火土金水';
  const phaseOf=x=>lu.WU_XING_ZHI[x]||lu.WU_XING_GAN[x];
  const difference=(a,b)=>(phases.indexOf(b)-phases.indexOf(a)+5)%5;
  const strength=(month,element)=>'旺相死囚休'[difference(phaseOf(month),element)];
  function relation(a,b,x=a,y=b){
    return [(x===y?x:x+y)+'比和',x+'生'+y,x+'克'+y,y+'克'+x,y+'生'+x][difference(a,b)];
  }
  const opposite=(a,b)=>Math.abs(branches.indexOf(a)-branches.indexOf(b))===6;
  const joined=(a,b)=>lu.HE_ZHI_6[branches.indexOf(a)]===b;
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const text=value=>'<p>'+esc(value)+'</p>';
  const group=(title,hint,body)=>'<details><summary><span>'+esc(title)+'</span><small>'+esc(hint)+'</small></summary>'+body+'</details>';
  function table(label,headers,rows){
    if(!rows.length)return text('未见'+label+'。');
    const head=headers.map(v=>'<th scope="col">'+esc(v)+'</th>').join('');
    const body=rows.map(cells=>'<tr>'+cells.map((value,i)=>i?'<td>'+esc(value)+'</td>':'<th scope="row">'+esc(value)+'</th>').join('')+'</tr>').join('');
    return '<div class="gx-scroll" role="region" tabindex="0" aria-label="'+esc(label)+'"><table aria-label="'+esc(label)+'"><thead><tr>'+head+'</tr></thead><tbody>'+body+'</tbody></table></div>';
  }

  // Only report the structure that can be read from the pillars. No weighting,
  // transformation success, or strength score is inferred from co-occurrence.
  const pairs=[
    ['天干五合',0,['甲己土','乙庚金','丙辛水','丁壬木','戊癸火']],
    ['天干相冲',0,['甲庚','乙辛','丙壬','丁癸']],
    ['地支六合',1,['子丑','寅亥','卯戌','辰酉','巳申','午未']],
    ['地支六冲',1,['子午','丑未','寅申','卯酉','辰戌','巳亥']],
    ['地支六害',1,['子未','丑午','寅巳','卯辰','申亥','酉戌']],
    ['地支六破',1,['子酉','丑辰','寅亥','卯午','巳申','未戌']],
    ['地支相刑',1,['子卯','寅巳','巳申','申寅','丑戌','戌未','未丑']],
    ['地支自刑',1,['辰辰','午午','酉酉','亥亥']]
  ];
  const triples=[
    ['三合',['申子辰水','亥卯未木','寅午戌火','巳酉丑金']],
    ['三会',['亥子丑水','寅卯辰木','巳午未火','申酉戌金']],
    ['三刑齐全',['寅巳申','丑戌未']]
  ];
  function pillarPatterns(columns,start=0){
    const found=[];
    for(const [name,pos,rules] of pairs){
      columns.forEach((a,i)=>{
        for(let j=Math.max(start,i+1);j<columns.length;j++){
          const b=columns[j],x=a.pillar[pos],y=b.pillar[pos];
          const rule=rules.find(v=>v.startsWith(x+y)||v.startsWith(y+x));
          if(rule)found.push([name,a.label+x+'、'+b.label+y,rule[2]?'合'+rule[2]:'—']);
        }
      });
    }
    for(const [name,rules] of triples){
      for(const rule of rules){
        const set=rule.slice(0,3);
        if(![...set].every(x=>columns.some(c=>c.branch===x)))continue;
        const picks=columns.filter(c=>set.includes(c.branch));
        if(!columns.slice(start).some(c=>picks.includes(c)))continue;
        found.push([name,picks.map(c=>c.label+c.branch).join('、'),rule[3]?rule[3]+'局':'—']);
      }
    }
    return found;
  }
  function bazi(r,draft){
    const day=r.columns[2],month=r.calendar.monthBuild;
    const natal=pillarPatterns(r.columns),flow=draft.baziView==='flow';
    const results=table('原局干支关系',['原局','柱位','取象'],natal);
    const fortune=flow?[r.selected.periodColumn,r.selected.column].filter(Boolean):[];
    const cross=flow?pillarPatterns([...r.columns,...fortune],4):[];
    const extra=flow?table('岁运干支关系',[r.selected.year+' 年','柱位','取象'],cross):'';
    const types=[...phases].map(el=>[
      el,strength(month,el),r.elementCounts[el],
      r.columns.flatMap(c=>c.hidden.filter(x=>phaseOf(x.stem)===el).map(x=>c.label[0]+c.branch+'藏'+x.stem)).join('、')||'—',
      ['比劫','食伤','财星','官杀','印星'][difference(day.element[0],el)]
    ]);
    const taiXi=lu.HE_GAN_5[stems.indexOf(day.stem)]+lu.HE_ZHI_6[branches.indexOf(day.branch)];
    const auxiliary=[['胎元',r.taiyuan],['胎息',taiXi],['命宫',r.minggong],['身宫',r.shengong]];
    const gods=new Map();
    const record=(name,where)=>gods.set(name,[...(gods.get(name)||[]),where]);
    r.columns.forEach((c,i)=>{
      if(i!==2)record(c.stemGod,c.label[0]+'干'+c.stem);
      c.hidden.forEach(x=>record(x.god,c.label[0]+'支藏'+x.stem));
    });
    return group('干支合冲刑害破',natal.length+' 组'+(flow?' · 岁运 '+cross.length+' 组':''),
      results+extra+text('干合取五合，干冲列四对。地支两两列刑，辰午酉亥同支自刑。三合、三会和三刑须三支齐见。合局仅标取象，不判断是否成化。'))+
      group('月令旺衰与十神分布',month+'月 · '+day.stem+day.element[0]+strength(month,day.element[0]),
        table('月令旺衰',['五行','月令','明字','藏干','对日主'],types)+
        text('明字只数四干四支。按月支本气论五行，辰戌丑未取土，同月令为旺，月令所生为相，生月令为休，克月令为囚，月令所克为死。未加权，不能由此直接判断日主强弱。')+
        table('十神分布',['十神','出现次数','透干与支藏'],[...gods].map(([name,places])=>[name,places.length,places.join('、')]))+
        text('相对日干查十神，日干本身不计。藏干按各支逐项计入。'))+
      group('胎元、胎息与命身宫纳音','胎息 '+taiXi,
        table('辅助干支',['项目','干支','纳音','旬空','干神'],auxiliary.map(([name,p])=>[name,p,lu.NAYIN[p],lu.getXunKong(p),lu.SHI_SHEN[day.stem+p[0]]]))+
        text('胎息取日干五合与日支六合，沿用本盘换日规则。胎元与命身宫用 lunar-javascript 的节月法，干神以日主为基准。'));
  }

  const levels='初二三四五上', kin=['兄弟','子孙','妻财','官鬼','父母'];
  const trigrams={乾:'金天西北',兑:'金泽西',离:'火火南',震:'木雷东',巽:'木风东南',坎:'水水北',艮:'土山东北',坤:'土地西南'};
  const byMask=new Map(core.hexagrams.map(h=>[h.mask,h]));
  function relatives(h){
    const mask=h.mask,mutual=((mask>>2&7)<<3)|(mask>>1&7);
    const reversed=h.bits.reduce((n,b)=>n*2+b,0);
    return [byMask.get(mutual),byMask.get(mask^63),byMask.get(reversed)];
  }
  // Public-domain Zhouyi, Book I/II. Kanripo KR1a0001, TLS, 001–064.
  // https://github.com/kanripo/KR1a0001/tree/8284adbf9e3435d713180e24f05bf75f8b7d1d96
  // Entries: judgement, lines from bottom to top, then 用九/用六 where present.
  // The judgements are repunctuated. Preserve the source's 巳日 and 利己 readings.
  const classics={
    乾为天:['元亨，利贞。','潜龙勿用。','见龙在田，利见大人。','君子终日乾乾，夕惕若厉。无咎。','或跃在渊，无咎。','飞龙在天，利见大人。','亢龙，有悔。','见群龙无首，吉。'],
    坤为地:['元亨，利牝马之贞。君子有攸往，先迷后得主，利。西南得朋，东北丧朋。安贞吉。','履霜，坚冰至。','直，方，大，不习无不利。','含章可贞，或从王事，无成有终。','括囊，无咎无誉。','黄裳元吉。','龙战于野，其血玄黄。','利永贞。'],
    水雷屯:['元亨，利贞。勿用有攸往，利建侯。','磐桓。利居贞。利建侯。','屯如邅如，乘马班如。匪寇，婚媾。女子贞不字，十年乃字。','即鹿无虞，惟入于林中，君子几不如舍，往吝。','乘马班如，求婚媾。往吉，无不利。','屯其膏，小贞吉，大贞凶。','乘马班如，泣血涟如。'],
    山水蒙:['亨。匪我求童蒙，童蒙来求我。初筮告，再三渎，渎则不告。利贞。','发蒙，利用刑人，用说桎梏，以往吝。','苞蒙，吉。纳妇吉。子克家。','勿用取女，见金夫，不有躬。无攸利。','困蒙，吝。','童蒙，吉。','击蒙，不利为寇，利御寇。'],
    水天需:['有孚，光亨，贞吉。利涉大川。','需于郊，利用恒，无咎。','需于沙，小有言，终吉。','需于泥，致寇至。','需于血，出自穴。','需于酒食，贞吉。','入于穴，有不速之客三人来，敬之终吉。'],
    天水讼:['有孚，窒惕，中吉，终凶。利见大人，不利涉大川。','不永所事，小有言，终吉。','不克讼，归而逋其邑，人三百户无眚。','食旧德，贞厉，终吉。或从王事无成。','不克讼，复即命，渝。安贞吉。','讼元吉。','或锡之鞶带，终朝三褫之。'],
    地水师:['贞，丈人吉，无咎。','师出以律，否臧凶。','在师中，吉，无咎，王三锡命。','师或舆尸，凶。','师左次，无咎。','田有禽。利执言，无咎。长子帅师，弟子舆尸，贞凶。','大君有命，开国承家，小人勿用。'],
    水地比:['吉。原筮，元永贞，无咎。不宁方来，后夫凶。','有孚比之，无咎。有孚盈缶，终来，有它吉。','比之自内，贞吉。','比之匪人。','外比之，贞吉。','显比，王用三驱，失前禽，邑人不诫，吉。','比之无首，凶。'],
    风天小畜:['亨。密云不雨，自我西郊。','复自道，何其咎，吉。','牵复，吉。','舆说辐。夫妻反目。','有孚血去惕出，无咎。','有孚挛如，富以其邻。','既雨既处，尚德载。妇贞厉。月几望，君子征凶。'],
    天泽履:['履虎尾，不咥人，亨。','素履往，无咎。','履道坦坦，幽人贞吉。','眇能视，跛能履，履虎尾，咥人凶。武人为于大君。','履虎尾愬愬，终吉。','夬履贞厉。','视履考祥，其旋，元吉。'],
    地天泰:['小往大来，吉亨。','拔茅茹以其汇。征吉。','苞荒，用冯河，不遐遗。朋亡，得尚于中行。','无平不陂，无往不复。艰贞，无咎。勿恤其孚，于食有福。','翩翩，不富以其邻，不戒以孚。','帝乙归妹，以祉，元吉。','城复于隍，勿用师，自邑告命，贞吝。'],
    天地否:['否之匪人，不利君子贞，大往小来。','拔茅茹，以其汇。贞吉亨。','苞承，小人吉，大人否。亨。','苞羞。','有命，无咎，畴离祉。','休否，大人吉。其亡其亡，系于苞桑。','倾否，先否后喜。'],
    天火同人:['同人于野，亨。利涉大川，利君子贞。','同人于门，无咎。','同人于宗，吝。','伏戎于莽，升其高陵，三岁不兴。','乘其墉，弗克攻，吉。','同人先号咷而后笑，大师克，相遇。','同人于郊，无悔。'],
    火天大有:['元亨。','无交害，匪咎，艰则无咎。','大车以载，有攸往，无咎。','公用亨于天子，小人弗克。','匪其彭，无咎。','厥孚交如，威如吉。','自天祐之，吉无不利。'],
    地山谦:['亨，君子有终。','谦谦君子，用涉大川，吉。','鸣谦，贞吉。','劳谦，君子有终，吉。','无不利，㧑谦。','不富以其邻，利用侵伐，无不利。','鸣谦，利用行师征邑国。'],
    雷地豫:['利建侯，行师。','鸣豫，凶。','介于石，不终日，贞吉。','盱豫，悔，迟有悔。','由豫，大有得，勿疑。朋盍簪。','贞疾，恒不死。','冥豫成，有渝，无咎。'],
    泽雷随:['元亨，利贞，无咎。','官有渝，贞吉，出门交有功。','系小子，失丈夫。','系丈夫，失小子，随有求，得。利居贞。','随有获，贞凶。有孚在道，以明，何咎？','孚于嘉，吉。','拘系之乃从，维之，王用亨于西山。'],
    山风蛊:['元亨，利涉大川。先甲三日，后甲三日。','干父之蛊，有子，考无咎，厉终吉。','干母之蛊，不可贞。','干父之蛊，小有悔，无大咎。','裕父之蛊，往见吝。','干父之蛊，用誉。','不事王侯，高尚其事。'],
    地泽临:['元亨，利贞。至于八月有凶。','咸临，贞吉。','咸临吉，无不利。','甘临，无攸利，既忧之，无咎。','至临，无咎。','知临，大君之宜，吉。','敦临吉，无咎。'],
    风地观:['盥而不荐，有孚颙若。','童观，小人无咎，君子吝。','窥观，利女贞。','观我生进退。','观国之光，利用宾于王。','观我生，君子无咎。','观其生，君子无咎。'],
    火雷噬嗑:['亨，利用狱。','屦校灭趾，无咎。','噬肤灭鼻，无咎。','噬腊肉遇毒，小吝，无咎。','噬干胏，得金矢。利艰贞，吉。','噬干肉，得黄金。贞厉无咎。','何校灭耳，凶。'],
    山火贲:['亨，小利有攸往。','贲其趾，舍车而徒。','贲其须。','贲如濡如，永贞吉。','贲如皤如，白马翰如，匪寇，婚媾。','贲于丘园，束帛戋戋，吝终吉。','白贲，无咎。'],
    山地剥:['不利有攸往。','剥床以足，蔑贞凶。','剥床以辨，蔑贞凶。','剥之无咎。','剥床以肤，凶。','贯鱼以宫人宠，无不利。','硕果不食，君子得舆，小人剥庐。'],
    地雷复:['亨。出入无疾，朋来无咎。反复其道，七日来复。利有攸往。','不远复，无祗悔，元吉。','休复，吉。','频复，厉，无咎。','中行独复。','敦复，无悔。','迷复，凶，有灾眚。用行师，终有大败，以其国君凶，至于十年不克征。'],
    天雷无妄:['元亨，利贞。其匪正有眚，不利有攸往。','无妄，往吉。','不耕获，不菑畬，则利有攸往。','无妄之灾，或系之牛，行人之得，邑人之灾。','可贞，无咎。','无妄之疾，勿药有喜。','无妄，行有眚，无攸利。'],
    山天大畜:['利贞。不家食吉，利涉大川。','有厉，利己。','舆说輹。','良马逐，利艰贞，曰闲舆卫，利有攸往。','童牛之牿，元吉。','豮豕之牙，吉。','何天之衢，亨。'],
    山雷颐:['贞吉。观颐，自求口实。','舍尔灵龟，观我朵颐，凶。','颠颐，拂经于丘，颐，征凶。','拂颐贞，凶，十年勿用，无攸利。','颠颐，吉。虎视眈眈，其欲逐逐，无咎。','拂经，居贞，吉，不可涉大川。','由颐，厉，吉。利涉大川。'],
    泽风大过:['栋桡，利有攸往，亨。','藉用白茅，无咎。','枯杨生稊，老夫得其女妻，无不利。','栋桡，凶。','栋隆，吉。有它，吝。','枯杨生华，老妇得其士夫，无咎无誉。','过涉灭顶，凶。无咎。'],
    坎为水:['习坎，有孚，维心亨，行有尚。','习坎，入于坎窞，凶。','坎有险，求小得。','来之坎坎，险且枕，入于坎窞，勿用。','樽酒，簋贰，用缶，纳约自牖，终无咎。','坎不盈，衹既平，无咎。','系用徽纆，寘于丛棘，三岁不得，凶。'],
    离为火:['利贞，亨。畜牝牛吉。','履错然敬之，无咎。','黄离，元吉。','日昃之离，不鼓缶而歌，则大耋之嗟，凶。','突如，其来如，焚如，死如，弃如。','出涕沱若，戚嗟若，吉。','王用出征，有嘉折首，获匪其丑，无咎。'],
    泽山咸:['亨，利贞，取女吉。','咸其拇。','咸其腓，凶。居吉。','咸其股，执其随，往吝。','贞吉。悔亡。憧憧往来，朋从尔思。','咸其脢，无悔。','咸其辅颊舌。'],
    雷风恒:['亨，无咎，利贞。利有攸往。','浚恒，贞凶，无攸利。','悔亡。','不恒其德，或承之羞，贞吝。','田无禽。','恒其德，贞，妇人吉，夫子凶。','振恒，凶。'],
    天山遁:['亨，小利贞。','遯尾，厉，勿用有攸往。','执之用黄牛之革，莫之胜说。','系遯，有疾厉，畜臣妾吉。','好遯，君子吉，小人否。','嘉遯，贞吉。','肥遯，无不利。'],
    雷天大壮:['利贞。','壮于趾，征凶有孚。','贞吉。','小人用壮，君子用罔，贞厉。羝羊触藩，羸其角。','贞吉，悔亡。藩决不羸，壮于大舆之輹。','丧羊于易，无悔。','羝羊触藩，不能退，不能遂，无攸利，艰则吉。'],
    火地晋:['康侯用锡马蕃庶，昼日三接。','晋如摧如，贞吉。罔孚，裕无咎。','晋如，愁如，贞吉。受兹介福于其王母。','众允，悔亡。','晋如鼫鼠，贞厉。','悔亡，失得勿恤。往吉，无不利。','晋其角，维用伐邑，厉吉，无咎，贞吝。'],
    地火明夷:['利艰贞。','明夷于飞，垂其翼。君子于行，三日不食。有攸往，主人有言。','明夷，夷于左股，用拯马，壮吉。','明夷于南狩，得其大首，不可疾贞。','入于左腹，获明夷之心于出门庭。','箕子之明夷，利贞。','不明，晦。初登于天，后入于地。'],
    风火家人:['利女贞。','闲有家，悔亡。','无攸遂，在中馈，贞吉。','家人嗃嗃，悔厉，吉，妇子嘻嘻，终吝。','富家，大吉。','王假有家，勿恤，吉。','有孚威如，终吉。'],
    火泽睽:['小事吉。','悔亡。丧马，勿逐自复。见恶人无咎。','遇主于巷，无咎。','见舆曳，其牛掣，其人天且劓，无初有终。','睽孤，遇元夫，交孚，厉无咎。','悔亡。厥宗噬肤，往何咎？','睽孤，见豕负涂，载鬼一车，先张之弧，后说之弧，匪寇，婚媾。往遇雨，则吉。'],
    水山蹇:['利西南，不利东北。利见大人，贞吉。','往蹇来誉。','王臣蹇蹇，匪躬之故。','往蹇来反。','往蹇来连。','大蹇，朋来。','往蹇，来硕，吉，利见大人。'],
    雷水解:['利西南。无所往，其来复吉。有攸往，夙吉。','无咎。','田获三狐，得黄矢，贞吉。','负且乘，致寇至，贞吝。','解而拇，朋至斯孚。','君子维有解，吉，有孚于小人。','公用射隼于高墉之上，获之，无不利。'],
    山泽损:['有孚，元吉，无咎，可贞。利有攸往。曷之用？二簋可用享。','已事遄往，无咎。酌损之。','利贞。征凶，弗损，益之。','三人行则损一人，一人行则得其友。','损其疾，使遄有喜，无咎。','或益之十朋之龟，弗克违，元吉。','弗损，益之，无咎，贞吉，利有攸往，得臣无家。'],
    风雷益:['利有攸往，利涉大川。','利用为大作，元吉，无咎。','或益之，十朋之龟弗克违。永贞吉。王用享于帝，吉。','益之，用凶事无咎。有孚，中行。告公用圭。','中行告公，从，利用为依迁国。','有孚惠心，勿问，元吉。有孚惠我德。','莫益之，或击之，立心勿恒，凶。'],
    泽天夬:['扬于王庭，孚号，有厉。告自邑，不利即戎，利有攸往。','壮于前趾，往不胜，为咎。','惕号，莫夜有戎，勿恤。','壮于頄，有凶。君子夬夬，独行遇雨，若濡，有愠无咎。','臀无肤，其行次且。牵羊悔亡。闻言不信。','苋陆夬夬，中行无咎。','无号，终有凶。'],
    天风姤:['女壮，勿用取女。','系于金柅，贞吉。有攸往，见凶，羸豕孚蹢躅。','包有鱼，无咎，不利宾。','臀无肤，其行次且，厉，无大咎。','包无鱼，起凶。','以杞包瓜，含章，有陨自天。','姤其角，吝，无咎。'],
    泽地萃:['亨。王假有庙，利见大人，亨，利贞。用大牲吉，利有攸往。','有孚不终，乃乱乃萃，若号一握为笑，勿恤，往无咎。','引吉，无咎，孚乃利用禴。','萃如嗟如，无攸利，往无咎，小吝。','大吉无咎。','萃有位，无咎。匪孚，元，永贞悔亡。','赍咨涕洟，无咎。'],
    地风升:['元亨。用见大人，勿恤。南征吉。','允升，大吉。','孚乃利用禴，无咎。','升虚邑。','王用亨于岐山，吉，无咎。','贞吉，升阶。','冥升，利于不息之贞。'],
    泽水困:['亨，贞，大人吉，无咎。有言不信。','臀困于株木，入于幽谷，三岁不觌。','困于酒食，朱绂方来。利用享祀。征凶无咎。','困于石，据于蒺蔾，入于其宫，不见其妻，凶。','来徐徐，困于金车，吝，有终。','劓刖，困于赤绂，乃徐有说，利用祭祀。','困于葛藟，于臲卼，曰动悔有悔，征吉。'],
    水风井:['改邑不改井，无丧无得，往来井井。汔至，亦未繘井，羸其瓶，凶。','井泥不食。旧井无禽。','井谷射鲋，瓮敝漏。','井渫不食，为我心恻。可用汲，王明，并受其福。','井甃，无咎。','井洌寒泉，食。','井收勿幕，有孚元吉。'],
    泽火革:['巳日乃孚，元亨，利贞，悔亡。','巩用黄牛之革。','巳日乃革之，征吉，无咎。','征凶。贞厉。革言三就有孚。','悔亡。有孚改命吉。','大人虎变，未占有孚。','君子豹变，小人革面，征凶，居贞吉。'],
    火风鼎:['元吉，亨。','鼎颠趾，利出否。得妾以其子，无咎。','鼎有实，我仇有疾，不我能即，吉。','鼎耳革，其行塞，雉膏不食，方雨，亏悔，终吉。','鼎折足，覆公餗，其形渥，凶。','鼎黄耳金铉，利贞。','鼎玉铉，大吉，无不利。'],
    震为雷:['亨。震来虩虩，笑言哑哑。震惊百里，不丧匕鬯。','震来虩虩，后笑言哑哑，吉。','震来厉，亿丧贝，跻于九陵，勿逐，七日得。','震苏苏，震行无眚。','震遂泥。','震往来厉，意无丧有事。','震索索，视矍矍，征凶。震不于其躬，于其邻，无咎。婚媾有言。'],
    艮为山:['艮其背，不获其身。行其庭，不见其人，无咎。','艮其趾，无咎。利永贞。','艮其腓，不拯其随，其心不快。','艮其限，列其夤，厉薰心。','艮其身，无咎。','艮其辅，言有序，悔亡。','敦艮，吉。'],
    风山渐:['女归吉，利贞。','鸿渐于干。小子厉有言，无咎。','鸿渐于磐，饮食衎衎，吉。','鸿渐于陆。夫征不复，妇孕不育，凶。利御寇。','鸿渐于木，或得其桷，无咎。','鸿渐于陵，妇三岁不孕，终莫之胜，吉。','鸿渐于陆，其羽可用为仪，吉。'],
    雷泽归妹:['征凶，无攸利。','归妹以娣。跛能履，征吉。','眇能视，利幽人之贞。','归妹以须，反归以娣。','归妹愆期，迟归有时。','帝乙归妹，其君之袂不如其娣之袂良。月几望，吉。','女承筐，无实，士刲羊，无血，无攸利。'],
    雷火丰:['亨，王假之。勿忧，宜日中。','遇其配主，虽旬无咎，往有尚。','丰其蔀，日中见斗。往得疑疾，有孚，发若吉。','丰其沛，日中见沬，折其右肱，无咎。','丰其蔀，日中见斗，遇其夷主，吉。','来章，有庆誉，吉。','丰其屋，蔀其家，窥其户，阒其无人，三岁不觌，凶。'],
    火山旅:['小亨，旅贞吉。','旅琐琐斯，其所取灾。','旅即次，怀其资，得童仆贞。','旅焚其次，丧其童仆贞，厉。','旅于处，得其资斧，我心不快。','射雉一矢亡，终以誉命。','鸟焚其巢，旅人先笑后号咷。丧牛于易，凶。'],
    巽为风:['小亨，利有攸往，利见大人。','进退。利武人之贞。','巽在床下，用史巫，纷若吉，无咎。','频巽，吝。','悔亡，田获三品。','贞吉，悔亡，无不利，无初有终。先庚三日，后庚三日，吉。','巽在床下，丧其资斧，贞凶。'],
    兑为泽:['亨，利贞。','和兑，吉。','孚兑，吉，悔亡。','来兑，凶。','商兑未宁，介疾有喜。','孚于剥，有厉。','引兑。'],
    风水涣:['亨。王假有庙，利涉大川，利贞。','用拯马壮，吉。','涣奔其机，悔亡。','涣其躬，无悔。','涣其群，元吉。涣有丘，匪夷所思。','涣汗其大号，涣王居，无咎。','涣其血，去逖出，无咎。'],
    水泽节:['亨。苦节不可贞。','不出户庭，无咎。','不出门庭，凶。','不节若，则嗟若，无咎。','安节。亨。','甘节，吉，往有尚。','苦节，贞凶。悔亡。'],
    风泽中孚:['豚鱼吉，利涉大川，利贞。','虞吉，有它不燕。','鸣鹤在阴，其子和之。我有好爵，吾与尔靡之。','得敌，或鼓或罢，或泣或歌。','月几望，马匹亡，无咎。','有孚挛如，无咎。','翰音登于天，贞凶。'],
    雷山小过:['亨，利贞。可小事，不可大事。飞鸟遗之音，不宜上，宜下，大吉。','飞鸟以凶。','过其祖，遇其妣。不及其君，遇其臣。无咎。','弗过，防之，从或戕之，凶。','无咎。弗过，遇之，往厉必戒。勿用永贞。','密云不雨，自我西郊。公弋取彼在穴。','弗遇，过之，飞鸟离之，凶，是谓灾眚。'],
    水火既济:['亨小，利贞。初吉终乱。','曳其轮，濡其尾，无咎。','妇丧其茀，勿逐，七日得。','高宗伐鬼方，三年克之，小人勿用。','繻有衣袽，终日戒。','东邻杀牛，不如西邻之禴祭实受其福。','濡其首，厉。'],
    火水未济:['亨。小狐汔济，濡其尾，无攸利。','濡其尾，吝。','曳其轮，贞吉。','未济，征凶。利涉大川。','贞吉，悔亡，震用伐鬼方，三年，有赏于大国。','贞吉，无悔。君子之光，有孚，吉。','有孚于饮酒，无咎。濡其首，有孚失是。']
  };
  function classicReading(r){
    const {base,changed}=r;
    const entry=classics[base.name];
    const different=base.bits.map((bit,i)=>bit!==changed.bits[i]);
    const lines=[];
    different.forEach((moving,i)=>{
      if(!moving)return;
      const n=base.bits[i]?'九':'六';
      const label=i===0||i===5?levels[i]+n:n+levels[i];
      lines.push([label,entry[i+1]]);
    });
    if(lines.length===6&&entry[7])lines.push([base.number===1?'用九':'用六',entry[7]]);
    const readings=[['本卦 · '+base.name,entry[0]]];
    if(lines.length)readings.push(['变卦 · '+changed.name,classics[changed.name][0]]);
    return group('《周易》卦辞与动爻',lines.length?base.name+' → '+changed.name:base.name+' · 静卦',
      table('本变卦辞',['卦名','卦辞'],readings)+
      (lines.length?table('本卦动爻经文',['爻位','本卦爻辞'],lines):text('本卦无动爻。'))+
      text('据《周易》上下经（汉籍库 Kanripo，KR1a0001，TLS 本），简体整理，部分异体字沿用底本，断句仅供参考。动爻自下而上列出，乾坤六爻全变时附用九或用六。古文供研读，不作吉凶判断。'));
  }
  function hexTable(r){
    const derive=[r.base,r.changed,...relatives(r.base)];
    const rows=derive.map((h,i)=>[['本卦','变卦','互卦','错卦','综卦'][i],h.number+' '+h.name,h.upper+'上'+h.lower+'下',
      h.palace+'宫'+h.element+' · '+h.stage,levels[h.world-1]+'世'+levels[h.response-1]+'应']);
    const image=[...new Set(derive.flatMap(h=>[h.upper,h.lower]))].map(k=>[k,trigrams[k][1],trigrams[k][0],trigrams[k].slice(2)]);
    return classicReading(r)+group('卦序、八宫与互错综','互卦 '+derive[2].name,
      table('五卦取象',['盘别','卦序与名','经卦','八宫','世应'],rows)+
      text('互卦以本卦二三四爻为下、三四五爻为上。错卦六爻阴阳全反，综卦倒转上下爻序。各卦单独按京房八宫定位。')+
      table('卦象方位',['经卦','自然象','五行','后天方位'],image));
  }
  function meihua(r){
    const row=(label,t)=>[label,t,trigrams[t][0],strength(r.calendar.monthBuild,trigrams[t][0]),
      ['比和','体生此卦','体克此卦','此卦克体','此卦生体'][difference(r.bodyElement,trigrams[t][0])]];
    const useSide=r.moving<=3?'lower':'upper',bodySide=useSide==='lower'?'upper':'lower';
    return group('体用、互卦与变卦生克',r.calendar.monthBuild+'月 · '+r.body+'为体',
      table('体用生克',['阶段','经卦','五行','旺衰','与体关系'],[
        row('本体',r.body),row('本用',r.use),row('体互',r.mutual[bodySide]),row('用互',r.mutual[useSide]),row('变用',r.changed[useSide])
      ])+text('以本卦静侧为体，动侧为用。互卦按上下位置分体互、用互，变用取变卦动侧，各与本体对照。旺衰仅取节月月支本气。'))+hexTable(r);
  }

  const advance=['寅卯','巳午','申酉','亥子','丑辰','辰未','未戌','戌丑'];
  function movement(line){
    const next=line.changed,a=line.branch,b=next.branch;
    const tags=[];
    if(advance.includes(a+b))tags.push('化进');
    if(advance.includes(b+a))tags.push('化退');
    if(a===b)tags.push('同支');
    if(joined(a,b))tags.push('回头合');
    if(opposite(a,b))tags.push('回头冲');
    tags.push(['比和','回头生','回头克','本克变','本生变'][difference(next.element,line.element)]);
    if(next.isVoid)tags.push('化空');
    if(next.isMonthBreak)tags.push('化破');
    return tags.join('、');
  }
  function trigramChanges(rows){
    const tags=[];
    for(let i=0;i<2;i++){
      const part=rows.slice(i*3,i*3+3),side=i===0?'内卦':'外卦';
      if(!part.some(c=>c.moving))continue;
      if(part.every(c=>c.branch===c.changed.branch))tags.push(side+'伏吟');
      if(part.every(c=>opposite(c.branch,c.changed.branch)))tags.push(side+'反吟');
    }
    for(const [label,values] of [['本卦',rows],['变卦',rows.map(c=>c.changed)]]){
      if(label==='变卦'&&!rows.some(c=>c.moving))continue;
      const matches=check=>values.slice(0,3).every((v,i)=>check(v.branch,values[i+3].branch));
      if(matches(opposite))tags.push(label+'六冲');
      if(matches(joined))tags.push(label+'六合');
    }
    return tags;
  }
  function liuyao(r,draft){
    const {monthBuild:month,dayBranch:day}=r.calendar;
    const world=r.rows.find(x=>x.role==='世'),response=r.rows.find(x=>x.role==='应');
    const selected=kin.includes(draft.focusRelation)?draft.focusRelation:r.rows.find(c=>c.isFocus)?.relation;
    const focus=selected||world.relation;
    const use=phases[(phases.indexOf(r.base.element)+kin.indexOf(focus))%5];
    const roles=['用神','原神','忌神','仇神'];
    function locate(c){
      const visible=r.rows.filter(x=>x.relation===c);
      if(visible.length)return visible.map(x=>levels[x.position-1]+'爻'+x.branch+(x.moving?'动':'')).join('、');
      const hidden=r.rows.filter(x=>x.hidden?.relation===c);
      return hidden.map(x=>'伏于'+levels[x.position-1]+'爻'+x.hidden.branch).join('、')||'本卦未见';
    }
    const godsTable=[0,4,3,2].map((d,i)=>{
      // 仇神克原神并生忌神，例如木用、水原、金忌、土仇。
      const el=phases[(phases.indexOf(use)+d)%5],type=kin[difference(r.base.element,el)];
      return [roles[i],type,el,strength(month,el),locate(type)];
    });
    const byTime=(v,b,key)=>{
      if(v.branch===b)return '临'+key;
      const ties=[joined(v.branch,b)?key+'合':'',opposite(v.branch,b)?key+(key==='月'?'破':'冲'):''].filter(Boolean);
      return [...ties,relation(phaseOf(b),v.element,key,'爻')].join('、');
    };
    const states=[...r.rows].reverse().map(v=>[
      levels[v.position-1]+(v.role||'')+(v.moving?'动':'静'),v.relation+v.branch+v.element+(v.isVoid?'空':''),
      strength(month,v.element),byTime(v,month,'月'),byTime(v,day,'日')
    ]);
    const moving=r.rows.filter(v=>v.moving).map(v=>[
      levels[v.position-1]+'爻',v.branch+v.element+' → '+v.changed.branch+v.changed.element,
      movement(v),relation(v.element,use,'动爻','用神')
    ]);
    const changes=trigramChanges(r.rows);
    const marks=[relation(world.element,response.element,'世','应')];
    if(opposite(world.branch,response.branch))marks.push('世应相冲');
    if(joined(world.branch,response.branch))marks.push('世应六合');
    const hidden=r.rows.filter(x=>x.hidden&&!r.rows.some(y=>y.relation===x.hidden.relation)).map(x=>[
      levels[x.position-1]+'爻',x.relation+x.branch,x.hidden.relation+x.hidden.branch,
      relation(x.element,x.hidden.element,'飞','伏'),strength(month,x.hidden.element)+(x.hidden.isVoid?'、旬空':'')
    ]);
    return group('用神、原神与世应',focus+'属'+use,
      text((selected?'用神取所选六亲':'未指定用神，暂按世爻六亲对照')+'。'+marks.join('、')+'。')+
      table('用神与原忌仇',['类别','六亲','五行','旺衰','爻位与支'],godsTable)+
      text('生用者为原神，克用者为忌神，克原而生忌者为仇神。同类多现时全部列出。')+
      (hidden.length?table('飞伏关系',['爻位','飞神','伏神','飞伏生克','伏神状态'],hidden):''))+
      group('月令与日辰生克',month+'月 · '+day+'日',
        table('六爻旺衰',['爻位','六亲','旺衰','月支作用','日支作用'],states)+
        text('以节月月支本气排旺相休囚死，日支另列冲合生克。日冲未直接定为暗动或日破，旬空也不等同失用。'))+
      group('动变、进退与反伏吟',moving.length?moving.length+' 爻动':'静卦',
        (moving.length?table('动变生克',['动爻','本变','变化','对'+focus],moving):text('六爻皆静，本变同卦。'))+
        (changes.length?text(changes.join('、')+'。'):'')+
        text('进退按寅卯、巳午、申酉、亥子与丑辰未戌循环，反向为退。内外卦分别查动后各支全同或全冲，定支伏吟、支反吟。初四、二五、三上三对全合或全冲，才标六合或六冲。'))+
      hexTable(r);
  }
  function ziwei(r){
    const homes=r.analysis,byBranch=new Map(homes.map(p=>[p.branch,p]));
    const around=(p,n)=>byBranch.get(branches[(branches.indexOf(p.branch)+n)%12]);
    const life=homes.find(p=>p.name==='命宫');
    const ordered=homes.map((_,i)=>around(life,12-i));
    const display=p=>p.name+'（'+p.branch+'）';
    const main=p=>p.major.join('、')||'无主星';
    const summary=ordered.map(p=>{
      const opposite=around(p,6);
      return [display(p),main(p),display(around(p,4)),display(around(p,8)),display(opposite),
        p.major.length?'—':main(opposite)];
    });
    const locations=new Map();
    for(const p of homes)for(const star of [...p.major,...p.minor])locations.set(star,p);
    const flying=ordered.map(p=>[p.stem+' · '+p.name,...p.transforms.map(star=>{
      const target=locations.get(star);
      return star+' → '+(target===p?'自化':target?.name||'未定位');
    })]);
    return group('三方四正与借星',homes.filter(p=>!p.major.length).length+' 宫无主星',
      text('命宫三方会照'+around(life,4).name+'、'+around(life,8).name+'，对宫为'+around(life,6).name+'。')+
      table('三方四正',['本宫','本宫主星','三合一','三合二','对宫','空宫借星'],summary)+
      text('按本命地支顺数四、八位取三合，六位取对宫。空宫借对宫主星作参照，原星位保持不变。'))+
      group('十二宫飞化','禄、权、科、忌',
        table('宫干飞化',['宫干与起宫','化禄','化权','化科','化忌'],flying)+
        text('逐宫以本命宫干查 iztro 四化表，列出化星和落宫。箭头指向本命星位，落回起宫标自化，辅曜参与定位。'))+
      group('长生、博士与岁将诸星','本命十二宫',
        table('十二神序',['宫位','长生','博士','将前','岁前'],ordered.map(p=>[display(p),...p.cycles]))+
        text('采用 iztro 本命十二神序，与大限、流年叠盘分开列示。'));
  }
  function qimen(r){
    const {month,palaces}=r.analysis;
    const gates=palaces.map(p=>{
      const kind=difference(p.element,p.gateElement);
      return [p.palace+p.element,p.gate+p.gateElement+p.gateState,
        kind===3?'门迫':kind===2?'门制':relation(p.element,p.gateElement,'宫','门'),
        p.star+p.starElement+p.starState,relation(p.element,p.starElement,'宫','星')];
    });
    const stems=palaces.map(p=>[p.palace,p.heaven+phaseOf(p.heaven),p.earth+phaseOf(p.earth),
      relation(phaseOf(p.heaven),phaseOf(p.earth),'天','地'),p.heaven===p.earth?'干伏吟':'—']);
    return group('星门旺衰与宫位生克',month+'月 · '+gates.filter(row=>row[2]==='门迫').length+' 门迫',
      table('星门与宫',['宫位','八门','门宫','九星','星宫'],gates)+
      text('按节月月令取旺相休囚死。门克宫为门迫，宫克门为门制。以落宫主星为准，不重复计寄星。'))+
      group('天地盘干生克',stems.filter(row=>row[4]==='干伏吟').length+' 宫同干',
        table('天地盘',['宫位','天盘','地盘','生克','伏吟'],stems)+
        text('按八宫主干比较，天、地同干标伏吟。中五不转，寄干另见盘面。'));
  }
  function liuren(r){
    const a=r.analysis;
    const courses=a.courses.map(([lower,upper],i)=>{
      const x=phaseOf(lower),y=phaseOf(upper),d=difference(x,y);
      return ['一二三四'[i]+'课',upper+y,lower+x,relation(y,x,'上','下'),d===2?'下贼上':d===3?'上克下':'—'];
    });
    const trans=a.transmissions.map(([b,ground],i)=>{
      const next=a.transmissions[i+1]?.[0];
      return ['初中末'[i]+'传',b+phaseOf(b),ground+phaseOf(ground),
        relation(phaseOf(b),phaseOf(ground),'传','地'),next?relation(phaseOf(b),phaseOf(next),b,next):'—'];
    });
    return group('四课贼克与传间生克',a.fuyin?'伏吟':a.fanyin?'返吟':'天地盘对照',
      table('贼克',['课位','上神','下神','五行','贼克'],courses)+
      text('一课下取日干本行。下克上为贼，上克下为克。这里只列候选关系，实际发用见三传。')+
      table('传间生克',['传位','天盘','所临地支','天地','与下传'],trans));
  }
  function xiaoliuren(r){
    const {points,three}=r.analysis;
    const from=points[1];
    const rows=r.grid.cells.map((v,i)=>[
      v.title,(v.lines||[]).join('、')||'—', i+1,
      ...[points[0],from].map(start=>(i-start+6)%6+1)
    ]);
    return group('掌诀逆查',three?'按报数':'按月日时',
      table('掌诀逆查',['落宫','本课','第一步','第二步','第三步'],rows)+
      text('每列列出到达该宫的最小正数，加 6 的整数倍同宫。第一步从大安起，后二步分别沿用本课的前一步落宫。'+
        (three?'报数从 1 起。':'月数从正月起，日数从初一起，时数从子时起。')));
  }
  function jinkou(r){
    const positions=r.analysis;
    const rows=positions.flatMap((a,i)=>positions.slice(i+1).map(b=>[
      a.name+'与'+b.name,a.value+(a.yin?'阴':'阳')+a.element,b.value+(b.yin?'阴':'阳')+b.element,
      relation(a.element,b.element,a.name,b.name)
    ]));
    const yin=positions.filter(p=>p.yin).length;
    return group('四位阴阳与交互生克',yin+' 阴 '+(4-yin)+' 阳',
      table('四位交互',['位序','上位','下位','生克'],rows)+
      text('人元取天干，贵神、将神与地分取地支本气。逐对核对，不依单组生克断事。'));
  }
  function taiyi(r){
    const {home,guest}=r.analysis;
    return group('主客算逐宫推演','主 '+home.value+' · 客 '+guest.value,
      table('主客算步序',['起点','经过宫位与取数','合计','大将','参将'],[home,guest].map((a,i)=>[
        i?'始击':'天目',a.route.map(([place,n])=>place+n).join(' ＋ '),a.value,a.general,a.assistant
      ]))+text('从天目、始击各自顺数到太乙宫前。起点无宫数时记一，同宫只取起点。大将取算尾，整十取十位，参将取大将乘三的个位，五为杜塞。'));
  }
  const starElement=' 水土木木土金金土火';
  const palaceNumbers=[4,9,2,3,5,7,8,1,6];
  function xuankong(r){
    const cells=r.grid.cells;
    const house=!!cells[0].stars;
    const layers=house?Object.entries({mountain:'山',facing:'向',period:'运',year:'年',month:'月'})
      .filter(([k])=>cells[0].stars[k]!=null)
      .map(([k,label])=>({label,stars:cells.map(c=>c.stars[k])})):r.analysis;
    const rows=cells.map((c,i)=>{
      const el=starElement[palaceNumbers[i]];
      const matches=layers.map(({stars})=>{
        const n=stars[i],phase=starElement[n];
        return n+phase+' · '+relation(phase,el,'星','宫');
      });
      return [c.title,el,...matches];
    });
    const paired=cells.flatMap((c,i)=>{
      const tags=[];
      for(const [j,layer] of layers.entries())for(const other of layers.slice(j+1)){
        const x=layer.stars[i],y=other.stars[i];
        if(x===y)tags.push(layer.label+other.label+'同星 '+x);
        if(x+y===10)tags.push(layer.label+other.label+'合十 '+x+'＋'+y);
      }
      return tags.length?[[c.title,tags.join('、')]]:[];
    });
    return group('飞星与宫位五行',layers.length+' 层对照',
      table('星宫生克',['宫位','本气',...layers.map(v=>v.label+'星')],rows)+
      (layers.length>1?table('同星或合十',['所在宫位','同星与合十'],paired):'')+
      text('按洛书本宫五行取星与宫的关系。'+(layers.length>1?'合十只指同宫两层星数相加为十，不推断全盘格局。':'')));
  }
  function bazhai(r){
    const band=s=>['生气','天医','延年','伏位'].includes(s);
    const both=r.analysis.filter(p=>band(p.life)&&band(p.home));
    return group('宅命同向对照',both.length+' 方同吉',
      table('命宅对照',['方位','宅星','命星','传统分类'],r.analysis.map(p=>[
        p.trigram+' · '+p.direction,p.home,p.life,band(p.life)===band(p.home)?(band(p.home)?'同吉':'同凶'):'分属两组'
      ]))+text('按大游年把生气、天医、延年、伏位列为四吉，其余列为四凶。此处只作传统术语对照，不评价实际住宅。'));
  }
  function namegrid(r){
    const {surname:s,given:g}=r.analysis;
    const virtual=v=>v.length===1?[...v,1]:v;
    const nums=[virtual(s),[s[s.length-1],g[0]],virtual(g),[s.length===1?1:s[0],g.length===1?1:g[1]],[...s,...g]];
    const rows=r.sections[0].rows.map(([n,count,element],i)=>[
      n,nums[i].join(' ＋ '),count,(Number(count)%2?'阳':'阴')+element
    ]);
    const t=rows.slice(0,3).map(row=>row[3][1]);
    return group('五格推算与三才生克','天、人、地',
      table('五格推算',['五格','笔画相加','格数','阴阳五行'],rows)+
      text([relation(t[0],t[1],'天','人'),relation(t[1],t[2],'人','地'),relation(t[0],t[2],'天','地')].join('，')+'。')+
      text('单姓在天格、外格补一，单名在地格、外格补一。格数奇阳偶阴，按尾数一二木、三四火、五六土、七八金、九零水取五行。'));
  }
  function almanac(r,draft){
    const [year,month,day,hour,minute]=draft.datetime.split(/\D/).map(Number);
    const l=lunar.Solar.fromYmdHms(year,month,day,hour,minute,0).getLunar();
    const positions=[['财神','Cai'],['喜神','Xi'],['福神','Fu'],['阳贵','YangGui'],['阴贵','YinGui']];
    const rows=positions.map(([name,key])=>[name,l['getDayPosition'+key+'Desc'](),l['getTimePosition'+key+'Desc']()]);
    const current=l.getTime();
    return group('日时方位与九星',month+'月'+day+'日 · '+current.getGanZhi()+'时',
      table('日时神位',['神位','日方','时方'],rows)+
      text('日九星 '+l.getDayNineStar().toString()+'，时九星 '+l.getTimeNineStar().toString()+'。'+l.getHou()+'，'+l.getWuHou()+'。')+
      text('方位与物候取自 lunar-javascript。九星依该库的日时法，与玄空年月盘分列。'))+
      group('逐时宜忌与冲煞','早晚子时分列',
        table('时辰宜忌',['时段','干支','冲煞','宜','忌'],l.getTimes().map(v=>[
          v.getMinHm()+'–'+v.getMaxHm(),v.getGanZhi(),v.getChongDesc()+' 煞'+v.getSha(),v.getYi().join('、'),v.getJi().join('、')
        ]))+text('按所选公历日逐时列出传统历注。宜忌是民俗记录，仅供查阅。'));
  }

  const renderers={bazi,liuyao,meihua,ziwei,qimen,liuren,xiaoliuren,jinkou,taiyi,xuankong,bazhai,namegrid,almanac};
  function render(id,result,draft={}){
    if(!Object.prototype.hasOwnProperty.call(renderers,id))return '';
    return '<section class="gx-insights" aria-label="盘面研读">'+renderers[id](result,draft)+'</section>';
  }
  return Object.freeze({render,pillarPatterns,relatives,movement,trigramChanges});
});
