const {chromium}=require('playwright');
const path=require('node:path');
const fs=require('node:fs');
const html=fs.readFileSync(path.resolve(__dirname,'观象.html'));
const out=path.resolve(process.argv[2]||'../scratch/proto-shots');
fs.mkdirSync(out,{recursive:true});
async function capture(browser,w,h,seq){
 const page=await browser.newPage({viewport:{width:w,height:h},locale:'zh-CN',timezoneId:'Asia/Shanghai',deviceScaleFactor:+(process.env.SCALE||1),hasTouch:w<800,isMobile:w<800,reducedMotion:'reduce'});
 page.on('pageerror',e=>console.error(w,e));
 page.on('console', msg=>{if(msg.type()==='error')console.error(w,msg.text().slice(0,220))});
 await page.route('**/*',r=>r.request().url()==='https://guanxiang.test/'?r.fulfill({body:html,contentType:'text/html;charset=utf-8'}):r.abort());
 page.setDefaultTimeout(3000);
 if(process.env.DEMO_TIME) await page.clock.setFixedTime(new Date(process.env.DEMO_TIME));
 await page.goto('https://guanxiang.test/');
 const hit=async s=>page.locator(s).filter({visible:true}).first().click();
 const step=async name=>{
   await page.evaluate(()=>document.fonts.ready);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   console.log(w,name,await page.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.scrollHeight,document.title,document.querySelector('#inputs [type=submit]')?.getBoundingClientRect()?.bottom]));
   await page.screenshot({path:path.join(out,w+'-'+name+'.png'),fullPage:false});
 }
 await step('cast');
 for(const [name,selector] of seq){
   if(name==='archive'){
     await hit('#save-btn');
     await page.locator('#case-name').fill('六爻练习 · 火地晋之风水涣');
     await hit('#save-form button.primary[type=submit]');
     await page.locator('#modal').waitFor({state:'hidden'});
     await page.locator('#toast').waitFor({state:'hidden',timeout:5000}).catch(()=>{});
   }
   await hit(selector);
   if(name)await step(name);
 }
 await page.close();
}
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',chromiumSandbox:true});
 const items=process.argv.slice(3);
 const seq=[['zoom','[data-action="inspect"]'],['','[data-action=dismiss]'],['time','[data-action=pick-time]'],['','[data-action=dismiss]'],['coins','[data-mode="coins"]'],['','[data-mode=lines]'],['chart','#inputs [type=submit]'],['save','#save-btn'],['','[data-action=dismiss]'],['archive','[data-action=chart-archive]'],['knowledge','[data-destination=knowledge]'],['tools','[data-destination=tools]'],['','[data-destination=cast]'],['catalog','[data-action=catalog]'],['bazi','[data-pick=bazi]'],['','[data-action=example]'],['bzchart','#inputs [type=submit]']];
 try{await Promise.all((items.length?items:['1440x900','390x844']).map(i=>{let [w,h]=i.split('x').map(Number);return capture(b,w,h,process.env.DETAIL?seq:[])}))}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
