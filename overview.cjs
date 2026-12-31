// Make the handoff sheet from real screenshots of the offline app.
const {chromium} = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const input = path.resolve(process.argv[2] || '../scratch/retina');
const image = name=>'data:image/png;base64,'+fs.readFileSync(path.join(input,'390-'+name+'.png')).toString('base64');
const frames = [
  ['cast', '指定起卦'],
  ['chart', '查看盘面'],
  ['archive', '保存与查找']
];
(async()=>{
  const browser = await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',chromiumSandbox:true});
  try{
    const page = await browser.newPage({viewport:{width:1362,height:1004},deviceScaleFactor:1.5,locale:'zh-CN'});
    await page.setContent(`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><style>
      *{box-sizing:border-box}
      body{margin:0;display:flow-root;min-height:100vh;background:linear-gradient(150deg,#f5f4ee 20%,#e3ebe4 88%);color:#163f37;font-family:system-ui,sans-serif}
      main{margin:44px 44px 0;display:grid;grid-template-columns:repeat(3,398px);gap:40px}
      figure{margin:0}
      figcaption{display:flex;align-items:center;gap:16px;padding:0 5px 24px;font:700 27px/1.45 "Noto Serif CJK SC",serif;letter-spacing:.08em}
      figcaption:after{content:"";height:1px;flex:1;background:#cfdacf;margin:3px 0 0 4px}
      i{color:#9a6b2e;font:500 20px/1.4 Georgia;letter-spacing:.025em}
      img{background:#fff;display:block;width:398px;height:852px;border:4px solid white;border-radius:27px;box-shadow:0 15px 32px #1b3d3314,0 1px 5px #28423712}
    </style><main>${frames.map(([name,title],i)=>`<figure><figcaption><i>0${i+1}</i>${title}</figcaption><img src="${image(name)}" alt="${title}"></figure>`).join('')}</main></html>`);
    await page.evaluate(()=>Promise.all([document.fonts.ready,...[...document.images].map(el=>el.decode())]));
    await page.screenshot({path:path.join(__dirname,'手机流程.png')});
    await page.screenshot({path:path.join(input,'proof.png'),scale:'css'});
    fs.copyFileSync(path.join(input,'1440-cast.png'),path.join(__dirname,'桌面起盘.png'));
  }finally{
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1});
