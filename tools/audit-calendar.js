// Reconstruct official dates from consecutive HKO files. No date from either engine
// is used to infer the expected month, leap month, or lunar year.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const {execFileSync} = require('node:child_process');
const {Solar} = require('../vendor/lunar.js');
const {astro} = require('../vendor/iztro.min.js');
const {calculate}=require('../systems.js');
const years = [1954,1978,2000,2020,2023,2024,2025,2026,2033,2034,2057,2089,2097];
const dir = process.argv[2] || path.join(os.tmpdir(),'shushu-hko');
fs.mkdirSync(dir,{recursive:true});
const cache = new Map();
function source(year){
  if(cache.has(year))return cache.get(year);
  const name='T'+year+'e.txt',file=path.join(dir,name);
  if(!fs.existsSync(file))execFileSync('curl',['--fail','--location','--silent','--show-error','--max-time','45','https://www.hko.gov.hk/en/gts/time/calendar/text/files/'+name,'--output',file]);
  const bytes=fs.readFileSync(file);
  const records=[];
  for(const line of bytes.toString('latin1').split(/\r?\n/)){
    const m=/^(\d{4})\/(\d+)\/(\d+)\s+(\d+)((?:st|nd|rd|th)\s+lunar\s+month)?\s+(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/i.exec(line);
    if(m)records.push({y:+m[1],m:+m[2],d:+m[3],n:+m[4],newMonth:!!m[5]});
  }
  const length=Date.UTC(year+1,0,1)-Date.UTC(year,0,1);
  if(records.length!==length/86400000)throw Error('历表格式异常，停止核验 '+name);
  console.log(name,crypto.createHash('sha256').update(bytes).digest('hex'));
  cache.set(year,records);return records;
}
let count=0, coreDifferences=0, ziweiDifferences=0, protectedDates=0;
for(const year of years){
  let month=0,lunarYear=year-2,leap=false;
  for(const r of [...source(year-1),...source(year)]){
    if(r.newMonth){
      leap = month === r.n;
      month = r.n;
      if(month===1 && !leap)lunarYear=r.y;
    }
    if(r.y!==year)continue;
    const actual=[lunarYear,leap?-month:month,r.newMonth?1:r.n].join('/');
    const iso=[r.y,r.m,r.d].join('-');
    const l=Solar.fromYmd(r.y,r.m,r.d).getLunar();
    const z=astro.bySolar(iso,6,'男',true,'zh-CN').rawDates.lunarDate;
    const got=[l.getYear(),l.getMonth(),l.getDay()].join('/');
    const other=[z.lunarYear,z.isLeap?-z.lunarMonth:z.lunarMonth,z.lunarDay].join('/');
    if(actual!==got) {coreDifferences++;console.error(iso,'HKO',actual,'lunar.js',got);}
    if(actual!==other){
      ziweiDifferences++;
      console.log(iso,'HKO',actual,'iztro',other);
      const datetime=[r.y,String(r.m).padStart(2,'0'),String(r.d).padStart(2,'0')].join('-')+'T12:00';
      try {calculate('ziwei',{datetime});} catch(e) {if(/紫微盘暂停生成/.test(e.message))protectedDates++;}
    }
    count++;
  }
}
console.log(JSON.stringify({years,dates:count,comparisons:count*2,coreDifferences,ziweiDifferences,protectedDates}));
if(coreDifferences||ziweiDifferences!==protectedDates)process.exitCode=1;
