/* Versioned, data-only shensha tables. UI preferences are supplied by the caller. */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.ShuSpirits=factory();
})(globalThis,function(){
  'use strict';
  const stems='甲乙丙丁戊己庚辛壬癸',branches='子丑寅卯辰巳午未申酉戌亥';
  const axes={yearStem:[0,0,'年干'],yearBranch:[0,1,'年支'],monthStem:[1,0,'月干'],monthBranch:[1,1,'月支'],
    dayStem:[2,0,'日干'],dayBranch:[2,1,'日支'],hourStem:[3,0,'时干'],hourBranch:[3,1,'时支']};
  const basisLabels=Object.freeze(Object.fromEntries(Object.entries(axes).map(([k,v])=>[k,v[2]])));
  const own=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
  function alphabet(basis){
    if(typeof basis!=='string'||!own(axes,basis))throw Error('请选择四柱的一个天干或地支。');
    return axes[basis][1]===0?stems:branches;
  }
  function cleanObject(obj,label){
    if(!obj||typeof obj!=='object'||Array.isArray(obj)||![null,Object.prototype].includes(Object.getPrototypeOf(obj)))throw Error(label+'格式无效。');
    if(Object.keys(obj).some(k=>['__proto__','constructor','prototype'].includes(k)))throw Error(label+'含不支持的键。');
  }
  function plainText(value,label,max){
    if(typeof value!=='string'||!value.trim()||value.trim().length>max||/[\x00-\x1f\x7f<>]/.test(value))throw Error(label+'须为 1 至 '+max+' 字符的纯文本。');
    return value.trim();
  }
  function normalizedMap(input,basis,partial){
    const keys=alphabet(basis);
    cleanObject(input,'映射');
    if(!Object.keys(input).length)throw Error('至少填写一项映射。');
    for(const k of Object.keys(input))if(k.length!==1||!keys.includes(k))throw Error('映射含不属于该起例基准的键。');
    const map={};
    for(const k of keys){
      if(!own(input,k)){if(!partial)throw Error('完整映射缺少「'+k+'」，或可启用部分映射。');continue;}
      const values=input[k];
      if(!Array.isArray(values)||!values.length||values.length>12||!Array.from(values).every(v=>typeof v==='string'&&v.length===1&&branches.includes(v)))
        throw Error('「'+k+'」须映射到至少一个有效地支。');
      if(new Set(values).size!==values.length)throw Error('「'+k+'」的目标地支重复。');
      map[k]=values.slice();
    }
    return map;
  }
  function parseMapping(text,basis,partial=false){
    if(typeof text!=='string'||text.length>3000)throw Error('请分行填写映射（不超过 3000 字符）。');
    const map=Object.create(null);
    for(const line of text.split(/\r?\n/).map(s=>s.trim()).filter(Boolean)){
      const match=/^([^=:：\s]+)\s*[=:：]\s*(.+)$/.exec(line);
      if(!match)throw Error('映射每行应形如「甲=子、午」。');
      const key=match[1];
      if(own(map,key))throw Error('映射键「'+key+'」重复。');
      map[key]=[...match[2].replace(/[、,，\s]+/g,'')];
    }
    return normalizedMap(map,basis,partial);
  }
  function enumerate(keys,values){return Object.fromEntries([...keys].map((k,i)=>[k,[...values[i]]]));}
  function trios(parts){return enumerate(branches,[...branches].map((_,i)=>parts[i%4]));}
  function builtin(id,name,source,basis,map){
    for(const v of Object.values(map))Object.freeze(v);
    return Object.freeze({id,name,source,basis,map:Object.freeze(map),partial:false});
  }
  // Ruleset v1 is immutable. A future changed mapping requires a new version and retaining this registry.
  const builtins=Object.freeze([
    builtin('yima','驿马','三合局取驿马，本盘以日支起例。参《三命通会·论驿马》。','dayBranch',trios('寅亥申巳')),
    builtin('taohua','桃花','三合局取咸池，本盘以日支起例。参《三命通会·论咸池》。','dayBranch',trios('酉午卯子')),
    builtin('huagai','华盖','三合局取墓库，本盘以日支起例。参《三命通会·论将星华盖》。','dayBranch',trios('辰丑戌未')),
    builtin('lushen','禄神','十干建禄，本盘以日干起例。参《三命通会·论十干禄》。','dayStem',enumerate(stems,'寅卯巳午巳午申酉亥子')),
    builtin('tianyi','天乙贵人','取甲戊庚见丑未一系，阴阳贵合列。参《三命通会·论天乙贵人》。','dayStem',enumerate(stems,['丑未','子申','亥酉','亥酉','丑未','子申','丑未','寅午','卯巳','卯巳'])),
    builtin('jiangxing','将星','三合局取帝旺，本盘以日支起例。参《三命通会·论将星华盖》。','dayBranch',trios('子酉午卯')),
    builtin('wenchang','文昌','采用《命理探原》文昌表的辛见子一系，本盘以日干起例。','dayStem',enumerate(stems,'巳午申酉申酉亥子寅卯'))
  ]);
  function defaultConfig(){return {version:1,builtinVersion:1,enabled:['yima','taohua','huagai','lushen','tianyi'],custom:[]};}
  function validateRule(rule){
    cleanObject(rule,'规则');
    const fields=['id','name','source','basis','partial','map'];
    if(Object.keys(rule).some(k=>!fields.includes(k)))throw Error('规则含未知字段。');
    if(typeof rule.id!=='string'||!/^user_[a-zA-Z0-9_-]{1,80}$/.test(rule.id))throw Error('自定义规则 ID 无效或与内置规则重叠。');
    const name=plainText(rule.name,'规则名',40),source=plainText(rule.source,'来源或流派',180);
    if(builtins.some(r=>r.name===name))throw Error('自定义名称与内置神煞相同。');
    if(typeof rule.partial!=='boolean')throw Error('请明确完整或部分映射。');
    return {id:rule.id,name,source,basis:rule.basis,partial:rule.partial,map:normalizedMap(rule.map,rule.basis,rule.partial)};
  }
  function normalize(config){
    if(config===undefined)return defaultConfig();
    cleanObject(config,'神煞方案');
    if(Object.keys(config).some(k=>!['version','builtinVersion','enabled','custom'].includes(k)))throw Error('神煞方案含未知字段。');
    if(config.version!==1||(config.builtinVersion!==undefined&&config.builtinVersion!==1))throw Error('暂不支持此神煞方案版本。');
    if(!Array.isArray(config.custom)||config.custom.length>32)throw Error('每份方案最多允许 32 条自定义神煞。');
    const custom=Array.from(config.custom,validateRule), rules=builtins.concat(custom);
    const ids=new Set(rules.map(r=>r.id)), names=new Set(rules.map(r=>r.name));
    if(ids.size!==rules.length||names.size!==rules.length)throw Error('神煞的名称或规则 ID 重复。');
    if(!Array.isArray(config.enabled)||!Array.from(config.enabled).every(id=>ids.has(id))||new Set(config.enabled).size!==config.enabled.length)
      throw Error('启用列表含未知或重复的规则。');
    return {version:1,builtinVersion:1,enabled:config.enabled.slice(),custom};
  }
  function evaluate(config,calendar,positions={}){
    const normalized=normalize(config), enabled=new Set(normalized.enabled);
    const pillars=calendar?.pillars;
    if(!Array.isArray(pillars)||pillars.length!==4||!pillars.every(p=>typeof p==='string'&&p.length===2&&stems.includes(p[0])&&branches.includes(p[1])))
      throw Error('神煞计算需要完整的年、月、日、时四柱。');
    return builtins.concat(normalized.custom).filter(rule=>enabled.has(rule.id)).map(rule=>{
      const [pillar,index,basisLabel]=axes[rule.basis];
      const input=pillars[pillar][index],targets=(rule.map[input]||[]).slice(),defined=targets.length>0;
      const matches={base:[],changed:[],hidden:[]};
      for(const group of Object.keys(matches))for(const [i,value] of (positions[group]||[]).entries()){
        if(value&&targets.includes(value))matches[group].push(i+1);
      }
      const hit=Object.values(matches).some(v=>v.length);
      const value=targets.join(''),why=defined?basisLabel+input+' → '+value+(hit?'，落位见各爻。':'，本盘本、变及所缺伏神无此支。'):
        basisLabel+input+' 在当前部分规则中未定义。';
      return {id:rule.id,name:rule.name,source:rule.source,basis:rule.basis,basisLabel,input,targets,defined,value,matches,why,hit};
    });
  }
  return Object.freeze({builtins,basisLabels,defaultConfig,normalize,validateRule,parseMapping,evaluate});
});
