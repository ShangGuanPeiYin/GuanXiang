/** Drive a disposable Chrome profile against loopback servers. No Notion account is used. */
import {strict as assert} from 'node:assert';
import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {readFile,mkdtemp,rm,writeFile,mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve,join,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const profile=await mkdtemp(join(tmpdir(),'guanxiang-browser-'));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const remote=new Map();let revisions=0,statusHits=0,injectDuplicate=false;
const gateway=createServer(async(req,res)=>{
  res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Access-Control-Allow-Methods','GET,POST,OPTIONS');res.setHeader('Access-Control-Allow-Headers','Authorization,Content-Type');
  const reply=(code,v)=>{res.writeHead(code,{'content-type':'application/json'});res.end(JSON.stringify(v));};
  if(req.method==='OPTIONS'){reply(200,{});return;}
  if(req.headers.authorization!=='Bearer fixture-key'){reply(403,{error:'访问码错误'});return;}
  if(req.url==='/v1/status'){statusHits++;reply(200,{ok:true});return;}
  if(req.method==='GET'){
    const cursor=Number(new URL(req.url,'http://localhost').searchParams.get('cursor')||0);
    const rows=[...remote.values()];if(injectDuplicate)rows.push(rows[0]);
    reply(200,{items:rows.slice(cursor,cursor+1),nextCursor:cursor+1<rows.length?String(cursor+1):null});return;
  }
  let raw='';for await(const chunk of req)raw+=chunk;
  const {id,chart,revision}=JSON.parse(raw);const old=remote.get(id);
  if(old&&JSON.stringify(old.chart)===JSON.stringify(chart)){reply(200,{id,revision:old.revision,unchanged:true});return;}
  if(old&&revision!==old.revision){reply(409,{error:'版本冲突'});return;}
  const row={id,chart,revision:'revision-'+(++revisions)};remote.set(id,row);reply(200,{id,revision:row.revision});
});
const site=createServer(async(req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  const path=resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
  if(!path.startsWith(root)){res.writeHead(403).end();return;}
  try{const bytes=await readFile(path);res.writeHead(200,{'content-type':({'.js':'text/javascript','.html':'text/html; charset=utf-8','.css':'text/css','.webp':'image/webp'})[extname(path)]||'application/octet-stream'});res.end(bytes);}
  catch{res.writeHead(404).end();}
});
const listen=s=>new Promise(r=>s.listen(0,'127.0.0.1',()=>r(s.address().port)));
const [port,gport]=await Promise.all([listen(site),listen(gateway)]);
const child=spawn(process.env.CHROME_BIN||'/usr/bin/google-chrome',['--headless','--disable-gpu','--disable-background-networking','--disable-extensions','--disable-sync','--no-first-run','--no-default-browser-check','--window-size=1440,920','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:['ignore','ignore','pipe']});
let chromeLog='';child.stderr.on('data',v=>chromeLog=String(chromeLog+v).slice(-4000));
let socket;
try{
  let debug;for(let i=0;i<450;i++){if(child.exitCode!==null)throw Error('Chrome 提前退出 '+child.exitCode+' '+chromeLog);try{debug=Number((await readFile(join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]);break;}catch{await sleep(100);}}
  if(!debug)throw Error('Chrome 无法启动 '+chromeLog);
  const targets=await(await fetch('http://127.0.0.1:'+debug+'/json/list')).json();
  socket=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{socket.onopen=r;socket.onerror=j;});
  let seq=0;const pending=new Map(),fail=[];
  socket.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const [ok,no]=pending.get(m.id);pending.delete(m.id);if(m.error)no(Error(m.error.message));else ok(m.result);}if(m.method==='Runtime.exceptionThrown')fail.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);};
  const cdp=(method,params={})=>new Promise((r,j)=>{const id=++seq;pending.set(id,[r,j]);socket.send(JSON.stringify({id,method,params}));});
  async function run(code){const r=await cdp('Runtime.evaluate',{expression:code,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
  const wait=async code=>{for(let i=0;i<250;i++){if(await run(code))return;if(fail.length)throw Error(fail.join("\n"));await sleep(75);}throw Error('等待失败 '+code+'；'+await run("JSON.stringify({url:location.hash,page:document.body.dataset.page,error:document.querySelector('#form-error,#missing-reason')?.textContent,msg:document.querySelector('#sync-message')?.textContent})"));};
  const el=s=>'document.querySelector('+JSON.stringify(s)+')';
  const click=s=>run(el(s)+'.click()');
  const value=(s,v,event='input')=>run('(()=>{const x='+el(s)+';x.value='+JSON.stringify(v)+';x.dispatchEvent(new Event('+JSON.stringify(event)+',{bubbles:true}));})()');
  const text=s=>run(el(s)+'.innerText');
  const cases=()=>run("JSON.parse(localStorage.getItem('guanxiang.records.v1') || '[]')");
  const action=a=>click('[data-action="'+a+'"]');
  const picture=async name=>{
    if(!process.argv.includes('--screenshots'))return;
    await run("document.fonts.ready.then(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))");
    const {data}=await cdp('Page.captureScreenshot',{format:'png',fromSurface:true});
    await mkdir(resolve(root,'docs'),{recursive:true});await writeFile(resolve(root,'docs',name+'.png'),Buffer.from(data,'base64'));
  };
  await cdp('Runtime.enable');await cdp('Page.enable');await cdp('Page.navigate',{url:'http://127.0.0.1:'+port});
  const page=kind=>wait("document.body?.dataset.page==="+JSON.stringify(kind)+" && !document.querySelector('#modal').open");
  const dest=key=>click('a[data-destination="'+key+'"]');
  const current=()=>run('location.hash');
  const methods=()=>run("[...document.querySelectorAll('[data-method]')].map(x=>x.dataset.method)");
  const submit=()=>run(el('#inputs')+'.requestSubmit()');
  const back=async kind=>{await run('history.back()');await page(kind);};
  const oneHeading=()=>run("document.querySelectorAll('main h1').length");
  const onlyChart=async()=>{assert.equal(await oneHeading(),1);assert.equal(await run("!!document.querySelector('#inputs,.primary-nav,#sidebar,#archive-content,#knowledge-query')"),false);assert.ok((await current()).startsWith('#/chart/'));};
  const dates='2024-02-10T12:00';
  const inputHere=async method=>{if(await run("document.body.dataset.page")!=='cast')await dest('cast');await page('cast');await click('[data-method="'+method+'"]');await page('cast');};
  const panels={liuyao:'.paper-six',bazi:'.pillar-board',meihua:'.meihua',liuren:'.board',xiaoliuren:'.palm-chart',jinkou:'.four-positions',ziwei:'.board',taiyi:'.board',qimen:'.board',xuankong:'.board',bazhai:'.board',almanac:'.data-table',namegrid:'.data-table'};
  await page('cast');assert.equal(await oneHeading(),1);assert.equal(await run("!!document.querySelector('#result,.paper-six,#knowledge-query,#archive-content')"),false);
  const ids=await methods();assert.equal(ids.length,13);await picture('desktop-entry');
  await action('catalog');assert.doesNotMatch(await text('#modal-content'),/术语|知识库/);await action('dismiss');
  const editorGap=await run("document.querySelector('#inputs [type=submit]').getBoundingClientRect().top-document.querySelector('.line-editor').getBoundingClientRect().bottom");
  assert.ok(editorGap>=0&&editorGap<=32,'桌面提交与初爻相距 '+editorGap);
  await click('a.skip');assert.equal(await run('document.activeElement.id'),'route-main');await page('cast');
  await dest('archive');await page('archive');assert.ok(await run("!!document.querySelector('[data-action=archive-start]') && !document.querySelector('[data-action=compare]')"));await action('archive-start');await page('cast');
  const beforeFailure=await current();
  await run("window.testStore=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k.startsWith('guanxiang.navigation.v1.'))throw new DOMException('full','QuotaExceededError');return window.testStore.call(this,k,v)}");
  await click('[data-polarity="0"]');await dest('knowledge');await back('cast');assert.equal(await current(),beforeFailure);assert.match(await run(el('[data-polarity="0"]')+".getAttribute('aria-label')"),/当前阴/);
  await run("Storage.prototype.setItem=window.testStore;delete window.testStore");
  for(const key of ids){
    await inputHere(key);await action('example');await page('cast');await submit();await page('chart');await onlyChart();
    const rect=await run('(()=>{const e='+el(panels[key])+';if(!e)return null;const b=e.getBoundingClientRect();return [b.top,b.height,innerHeight]})()');
    assert.ok(rect&&rect[0]>=0&&rect[0]<rect[2]-55&&rect[1]>25,key+' 图未在首屏 '+JSON.stringify(rect));await back('cast');
  }
  console.log('通过：13 门独立录入与提交，桌面每一门的实盘/关键结果均在首屏，成盘 DOM 无录入和全局导航。');
  await inputHere('liuyao');await action('new');await value('#f-datetime',dates);
  assert.equal(await run(el('#f-layout')+'.value'),'mirror','新六爻草稿应默认白底镜像');
  const originalCast=await current();
  for(const [kind,n] of [['polarity',0],['polarity',1],['polarity',2],['polarity',2],['polarity',2],['motion',3],['motion',4],['motion',1],['polarity',4]])await click('[data-'+kind+'="'+n+'"]');
  await run("document.querySelector('.case-fields').open=true");await value('#f-question','合成占问·排版测试');const historyBefore=await run('history.length');
  await run("const repeatedSubmit=document.querySelector('#inputs'); repeatedSubmit.requestSubmit(); repeatedSubmit.requestSubmit()");await page('chart');const oldChart=await current();await onlyChart();assert.equal(await run('history.length'),historyBefore+1);
  const hexNames=()=>run("[...document.querySelectorAll('.paper-six [data-hex] .hex-name')].map(e=>e.textContent)");
  assert.deepEqual(await hexNames(),['火地晋','风水涣']);assert.doesNotMatch(oldChart,/2024|排版|晋|涣/);await picture('desktop');
  assert.equal(await run("document.querySelectorAll('#result .pair,#result .hex-id,#result .hex-lines,#result .pair-arrow').length"),0);
  assert.equal(await run(el('#sheet-layout')+'.value'),'mirror');
  assert.equal(await run("document.querySelector('.sheet-time time').getAttribute('datetime')"),'2024-02-10T12:00+08:00');
  assert.equal(await run("document.querySelector('.sheet-time time').textContent"),'2024年2月10日 12:00');
  assert.deepEqual(await run("[...document.querySelectorAll('.sheet-pillars strong')].map(x=>x.textContent)"),['甲辰','丙寅','甲辰','庚午','寅卯']);
  assert.deepEqual(await run("[...document.querySelectorAll('[data-pillar] .calendar-emphasis')].map(x=>x.textContent)"),['寅','辰']);
  assert.equal(await run("!!document.querySelector('.six-season')"),false);
  assert.deepEqual(await run("[...document.querySelectorAll('.paper-six tbody th[scope=row]')].map(th=>[...th.children].filter(el=>el.getBoundingClientRect().width>1).map(el=>el.textContent).join(''))"),['玄武','白虎','螣蛇','勾陈','朱雀','青龙']);
  const desktopSize=()=>run("parseFloat(getComputedStyle(document.querySelector('.paper-six .hex-name')).fontSize)");
  const normalNameSize=await desktopSize();
  await run("document.body.classList.add('large')");assert.ok(await desktopSize()>normalNameSize,'桌面大字须放大卦名');
  await run("document.body.classList.remove('large')");
  assert.deepEqual(await run("[...document.querySelectorAll('.paper-six .mov')].map(x=>x.dataset.position)"),['5','4','2']);
  assert.equal(await run("document.querySelectorAll('.paper-six [data-hidden-type=missing]').length"),1);
  assert.deepEqual(await run("[...document.querySelectorAll('.paper-six [data-hex]')].map(x=>[x.scope,x.colSpan])"),[['colgroup',2],['colgroup',2]]);
  await action('chart-tools');await action('copy-result');const copiedSix=await run(el('#copy-chart-text')+'.value');
  for(const term of ['2024年2月10日 12:00','甲辰','丙寅','庚午','寅卯','阳爻','阴爻','伏神','合成占问·排版测试'])assert.ok(copiedSix.includes(term),term+' 未复制');
  assert.match(copiedSix,/父母 己未/);
  assert.doesNotMatch(copiedSix,/父母 己未土|月建|点本卦爻线看详情/);
  await action('dismiss');
  await cdp('Emulation.setEmulatedMedia',{media:'print'});
  assert.equal(await run("getComputedStyle(document.querySelector('.six-line-hint')).display"),'none');
  assert.ok(await run("document.querySelector('[data-void]').getBoundingClientRect().width>0"));
  await cdp('Emulation.setEmulatedMedia',{media:''});
  await value('#sheet-layout','mirror','change');assert.ok(await run("document.querySelector('.paper-six.mirror-layout tr[data-position]').lastElementChild.matches('.kin-cell')"));
  await value('#sheet-layout','video','change');assert.ok(await run("document.querySelector('.paper-six.video-layout tr[data-position]').lastElementChild.matches('.drawing')"));
  await action('chart-return');await page('cast');assert.equal(await current(),originalCast);assert.equal(await run(el('#f-question')+'.value'),'合成占问·排版测试');await click('[data-polarity="2"]');
  await run('history.forward()');await page('chart');assert.deepEqual(await hexNames(),['火地晋','风水涣']);await cdp('Page.reload');await page('chart');assert.deepEqual(await hexNames(),['火地晋','风水涣']);
  await back('cast');assert.match(await run(el('[data-polarity="2"]')+".getAttribute('aria-label')"),/当前阳/);await submit();await page('chart');assert.notEqual(await current(),oldChart);assert.notDeepEqual(await hexNames(),['火地晋','风水涣']);
  await cdp('Page.navigate',{url:'http://127.0.0.1:'+port+'/'+oldChart});await page('chart');assert.deepEqual(await hexNames(),['火地晋','风水涣']);
  await click('[data-line-edit="3"]');await click('[data-set-line="3"][data-line-value="7"]');await page('chart');
  assert.notEqual(await current(),oldChart);assert.notDeepEqual(await hexNames(),['火地晋','风水涣']);await cdp('Page.reload');await page('chart');
  await action('undo-line');await page('chart');await wait('location.hash==='+JSON.stringify(oldChart));assert.deepEqual(await hexNames(),['火地晋','风水涣']);
  await action('save');await value('#case-name','公开复核样例');await value('#case-note','验证笔记');
  await value('#meta-question','归档时补写的占问');await value('#meta-category','学业','change');
  await run(el('#save-form')+'.requestSubmit()');
  const record=(await cases())[0];assert.equal(record.title,'公开复核样例');
  await action('save');assert.match(await text('#save-form'),/关联盘例「公开复核样例」/);
  assert.equal(await text('#save-form .primary'),'更新此盘例');
  await value('#case-name','取消的改名');await action('dismiss');assert.deepEqual((await cases())[0],record);
  await action('save');await value('#case-note','更新验证笔记');await click('#save-form [data-write="update"]');
  assert.equal((await cases()).length,1);assert.equal((await cases())[0].note,'更新验证笔记');
  assert.equal((await cases())[0].id,record.id);
  await action('save');await value('#case-name','单独留存的副本');
  assert.equal(await run(el('#save-form button[type="submit"]')+'.dataset.write'),'copy');
  await run(el('#save-form')+'.requestSubmit()');const savedCases=await cases();
  assert.equal(savedCases.length,2);assert.notEqual(savedCases[0].id,record.id);
  assert.equal(savedCases[0].title,'单独留存的副本');assert.equal(savedCases[1].title,record.title);
  await action('chart-tools');await action('chart-edit');await page('cast');
  assert.equal(await run(el('#f-question')+'.value'),'归档时补写的占问');
  assert.equal(await run(el('#f-category')+'.value'),'学业');
  await dest('archive');await page('archive');assert.equal(await oneHeading(),1);
  await value('#record-filter','复核');await action('archive-pending');await click('[data-open="'+record.id+'"]');await page('chart');assert.equal(await text('#return-chart'),'返回盘例');await action('chart-return');await page('archive');assert.equal(await run(el('#record-filter')+'.value'),'复核');assert.equal(await run(el('[data-action=archive-pending]')+".getAttribute('aria-pressed')"),'true');
  await action('archive-clear');assert.equal(await run(el('.archive-options')+'.open'),false);await click('.archive-options summary');await action('backup');await action('import-backup');assert.match(await text('#backup-info'),/已存在/);await action('dismiss');
  const oldCase={id:'old-bazi',title:'旧版四柱',method:'bazi',draft:{datetime:'1997-03-01T12:00',gender:'male',dayBoundary:'midnight'},note:'旧版备注'};
  const oldCompact={...record,id:'old-compact',title:'旧版紧凑六爻',draft:{...record.draft,layout:'video'}};
  await action('backup');await value('#backup-text',JSON.stringify({format:'guanxiang/v1',records:[oldCase,oldCompact]}));await action('import-backup');await action('archive');await page('archive');
  await click('[data-open="old-compact"]');await page('chart');assert.equal(await run(el('#sheet-layout')+'.value'),'video');
  await cdp('Page.reload');await page('chart');assert.equal(await run(el('#sheet-layout')+'.value'),'video');
  await action('chart-return');await page('archive');
  await click('[data-open="old-bazi"]');await page('chart');await click('[data-bazi-view=flow]');assert.match(await text('.bazi-selection'),/1997/);await action('chart-return');await page('archive');
  await action('notion');await value('#gateway-url','http://127.0.0.1:'+gport);await value('#gateway-key','fixture-key');await action('connect');await wait("document.querySelector('[data-action=push]')&&!document.querySelector('[data-action=push]').disabled");await click('[data-upload]');await action('push');await wait("document.querySelector('#sync-message').textContent.includes('已推送')");await action('pull');await wait("document.querySelector('[data-download]')");await action('disconnect');await action('dismiss');
  assert.ok(statusHits&&remote.size);assert.doesNotMatch(await run('JSON.stringify(localStorage)'),/fixture-key/);
  const beforeFiles=await cases(), downloads=join(profile,'test-downloads');await mkdir(downloads);await cdp('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:downloads});await action('export-file');
  const backupFile=join(downloads,'观象盘例-'+new Date().toISOString().slice(0,10)+'.json');
  let exported;for(let i=0;i<100;i++){try{exported=JSON.parse(await readFile(backupFile,'utf8'));break;}catch{await sleep(50);}}assert.deepEqual(exported.records,beforeFiles);
  const extra={...record,id:'import-file-sample',title:'从文件恢复'};await writeFile(backupFile,JSON.stringify({format:'guanxiang/v1',records:[...beforeFiles,extra]}));
  await cdp('Page.setInterceptFileChooserDialog',{enabled:true});await action('import-file');const {root:doc}=await cdp('DOM.getDocument');const {nodeId}=await cdp('DOM.querySelector',{nodeId:doc.nodeId,selector:'input[type=file]'});await cdp('DOM.setFileInputFiles',{nodeId,files:[backupFile]});await wait("document.querySelector('[data-open=import-file-sample]')");await action('compare');assert.match(await text('#modal-content'),/0 项盘面字段不同/);await action('dismiss');
  await dest('knowledge');await page('knowledge');assert.equal(await current(),'#/knowledge');assert.equal(await oneHeading(),1);assert.equal(await run("!!document.querySelector('#inputs,#nav,.results,#archive-content')"),false);
  assert.equal(await run("document.querySelectorAll('.knowledge-entry').length"),40);await value('#knowledge-query','小運');assert.match(await text('#knowledge-results'),/小运/);await cdp('Page.reload');await page('knowledge');assert.equal(await run(el('#knowledge-query')+'.value'),'小運');await action('knowledge-clear');
  await value('#knowledge-query','找不到这个合成术语');assert.equal(await run("document.querySelectorAll('[data-action=knowledge-clear]').length"),1);assert.match(await text('#knowledge-results'),/没有匹配/);
  await run("document.querySelector('[data-action=knowledge-clear]').focus()");await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',text:'\r',unmodifiedText:'\r',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});await wait("document.querySelectorAll('.knowledge-entry').length===40");
  await value('#knowledge-query','六十甲子');await click('.knowledge-entry summary');assert.equal(await run("document.querySelector('.knowledge-entry[open] tbody').rows.length"),60);await picture('knowledge');await action('knowledge-clear');
  console.log('通过：不可变的前进历史、刷新及编辑草稿、档案来源与过滤、旧盘/文件/模拟网关、知识库独立目录40条和表60行。');
  await inputHere('bazi');await action('new');const natalDraft=await current();await submit();assert.equal(await current(),natalDraft);await value('#f-datetime',dates);await value('#f-flowYear','2032');await submit();await page('chart');assert.ok(await run("!!document.querySelector('.bazi-paper.natal')"));await click('[data-bazi-view=flow]');assert.match(await text('.bazi-selection'),/2032 壬子年 · 丁卯大运/);await value('#bazi-month','11','change');assert.match(await text('.month-detail'),/小寒/);await picture('bazi-desktop');
  const shape=()=>run("(()=>{const t=document.querySelector('.bazi-paper'),outer=t.parentElement,body=t.tBodies[0],heads=[...t.tHead.rows[0].cells],right=heads.at(-1).getBoundingClientRect().right;const bad=[...t.querySelectorAll('td,th')].filter(e=>e.offsetHeight&&e.scrollWidth>e.clientWidth+1).length;return {heads:heads.map(x=>x.innerText),right,width:outer.clientWidth,scroll:outer.scrollWidth,tWidth:t.offsetWidth,inside:document.documentElement.clientWidth,font:parseFloat(getComputedStyle(body.rows[0].cells[1]).fontSize),glyph:parseFloat(getComputedStyle(t.querySelector('.stem')).fontSize),bad,rows:[...t.rows].filter(x=>x.offsetHeight).length}})()");
  const assertFit=async(width,large,expanded)=>{
    const a=await shape();
    assert.deepEqual(a.heads,['柱位','流年','大运','年柱','月柱','日柱','时柱']);assert.equal(a.rows,expanded?11:5);
    assert.ok(a.right<=width+1&&a.inside<=width+1&&a.width+1>=a.scroll&&a.tWidth<=a.width+1&&a.bad===0,'六柱几何错误 '+JSON.stringify(a));
    assert.ok(a.font>=(large?15:13)&&a.glyph>=(large?26:22),'六柱字过小 '+JSON.stringify(a));
  };
  assert.deepEqual(await run("['period','year','month'].map(s=>document.querySelector('#bazi-'+s).options.length)"),[8,10,12]);
  const natalPillars=()=>run("Array.from(document.querySelectorAll('.bazi-paper tbody:first-of-type tr')).slice(1,3).map(row=>Array.from(row.cells).slice(-4).map(td=>td.innerText).join('')).join('/')");
  const natal=await natalPillars();await value('#bazi-period','1','change');assert.match(await text('.bazi-selection'),/2042.*戊辰/);
  await value('#bazi-year','2043','change');assert.match(await text('.bazi-selection'),/2043 癸亥/);assert.equal(await natalPillars(),natal);
  await value('#bazi-month','5','change');assert.match(await text('.month-detail'),/小暑/);await action('bazi-details');assert.equal(await run("document.querySelector('#bazi-fine').hidden"),false);
  await action('chart-tools');await action('copy-result');assert.match(await run(el('#copy-chart-text')+'.value'),/自坐/);assert.match(await run(el('#copy-chart-text')+'.value'),/2043/);await action('dismiss');
  await value('#bazi-period','0','change');await value('#bazi-month','11','change');await action('bazi-details');
  await cdp('Emulation.setEmulatedMedia',{media:'print'});assert.equal(await run("getComputedStyle(document.querySelector('.sheet-bar')).display"),'none');assert.equal(await run("getComputedStyle(document.querySelector('#bazi-fine')).display"),'table-row-group');assert.match(await text('.print-selection'),/壬子/);await cdp('Emulation.setEmulatedMedia',{media:''});await action('chart-return');await page('cast');
  await inputHere('ziwei');await action('new');await value('#f-datetime','2057-09-28T12:00');const border=await current();await submit();assert.equal(await current(),border);assert.match(await text('#form-error'),/历法/);await value('#f-datetime','2057-09-27T12:00');await submit();await page('chart');await action('chart-return');await page('cast');
  await inputHere('almanac');await action('example');await value('#f-datetime',dates);await value('#f-calendarView','整月对照','change');await submit();await page('chart');
  const monthRoute=await current();await click('[data-chart-date="2024-02-24"]');await page('chart');assert.notEqual(await current(),monthRoute);assert.match(await text('.info-bar'),/2024-02-24/);await back('chart');await wait('location.hash==='+JSON.stringify(monthRoute));assert.ok(await run("!!document.querySelector('[data-chart-date]')"));await action('chart-return');await page('cast');
  await inputHere('liuyao');await action('new');await value('#f-datetime',dates);await submit();await page('chart');assert.deepEqual(await hexNames(),['乾为天']);assert.equal(await text('.six-status'),'静卦');assert.equal(await run("document.querySelectorAll('.paper-six .fu-column,.paper-six .mov,.paper-six [data-hex=changed]').length"),0);assert.equal(await run("document.querySelectorAll('.paper-six .yao').length"),6);await action('chart-return');await page('cast');await click('.six-options summary');await action('spirits');assert.match(await text('#modal-content'),/神煞/);await action('rule-new');await value('#rule-name','离线测试规则');await value('#rule-source','演示');await action('rule-example');await action('rule-save');assert.match(await text('#modal-content'),/离线测试规则/);await action('dismiss');await click('#settings-btn');await action('profiles');await value('#profile-name','读盘测试');await action('profile-save');assert.match(await text('#modal-content'),/读盘测试/);await action('dismiss');
  await click('[data-mode=coins]');await submit();await page('cast');assert.match(await text('#form-error'),/摇满/);
  await action('coin');const firstCoinLine=await text('#inputs .mode-note');
  assert.equal(await text('[data-action="coin-all"]'),'补摇余下 5 爻');await action('coin-all');
  const sixCoins=await text('#inputs .mode-note'),lastToss=await text('.coins');
  assert.ok(sixCoins.startsWith(firstCoinLine));assert.match(await text('#coin-progress'),/6 \/ 6/);
  assert.equal(await run(el('[data-action="coin-all"]')+'.disabled'),true);
  await action('coin-all');assert.equal(await text('#inputs .mode-note'),sixCoins);
  await action('coin-reset');assert.match(await text('#coin-progress'),/0 \/ 6/);
  await cdp('Page.reload');await page('cast');await action('coin-undo');
  assert.equal(await text('#inputs .mode-note'),sixCoins);assert.equal(await text('.coins'),lastToss);
  assert.match(await text('#coin-progress'),/6 \/ 6/);
  await submit();await page('chart');await action('chart-return');await page('cast');
  await cdp('Page.navigate',{url:'http://127.0.0.1:'+port+'/#/chart/liuyao/missing-case'});await page('unavailable');assert.ok(!await run("document.querySelector('.paper-six')"));await action('recover-route');await page('cast');
  console.log('通过：无效出生、日期保护和未摇足不创建盘面，四柱/岁运、打印、神煞/方案与未知深链恢复。');
  await dest('tools');await page('tools');await picture('tools');
  assert.equal(await run("document.querySelectorAll('#tools-content [data-tool]').length"),10);
  const tool=key=>click('[data-tool="'+key+'"]');
  await tool('mountain');await value('#mountain-angle','4.504');
  assert.equal(await run("!!document.querySelector('[data-house]')"),false);
  await value('#mountain-angle','90');await click('[data-house]');await page('cast');
  assert.equal(await run(el('#f-houseSitting')+'.value'),'卯');
  await dest('tools');await page('tools');await tool('together');await value('#multi-date',dates,'change');
  assert.equal(await run("document.querySelectorAll('[data-multi]').length"),10);
  await click('[data-multi="qimen"]');await page('cast');await value('#f-datetime','2024-02-10T23:59');
  assert.match(await text('.pillar-strip'),/乙巳/);await value('#f-datetime','');
  assert.equal(await run("!!document.querySelector('.pillar-strip')"),false);
  await inputHere('liuyao');await action('example');await page('cast');await value('#f-datetime','2026-12-30T00:11');
  await click('[data-term-date]');assert.equal(await run(el('#time-tools [name=year]')+'.value'),'2027');
  await click('[data-tt-close]');await wait("!document.querySelector('#time-tools')");
  await tool('hex');await value('#hex-search','离坤');await click('[data-gua="35"]');await page('cast');
  assert.equal(await run("document.querySelectorAll('[data-moving][aria-pressed=true]').length"),0);
  await back('cast');await wait("!!document.querySelector('[data-polarity]')");
  assert.match(await text('.live-name'),/火地晋.*风水涣/);
  await inputHere('bazi');await action('new');await page('cast');await value('#f-datetime',dates);
  await value('#f-birthCalendar','lunar','change');await value('#f-ld','2');await value('#f-birthCalendar','solar','change');
  assert.equal(await run(el('#f-datetime')+'.value'),'2024-02-11T12:00');
  await value('#f-datetime','2024-02-04T16:42');await tool('solar');
  assert.match(await text('#time-tools'),/校时跨节/);
  await click('[data-tt-kind="apparent"]');await wait("!document.querySelector('#time-tools')");
  assert.match(await text('#solar-note'),/真太阳时.*16:42/);
  await tool('solar');assert.equal(await run(el('#time-tools [name=civil]')+'.value'),'2024-02-04T16:42');
  await click('[data-tt-close]');await submit();await page('chart');
  assert.match(await text('.birth-dates'),/真太阳时/);
  assert.equal(await run("!!document.querySelector('.gx-insights details')"),true);
  await action('chart-tools');await action('image');await wait("document.querySelector('#chart-preview')?.naturalWidth===1720");
  assert.equal(await run("document.querySelector('#modal-content a[download]').href.startsWith('data:image/png;base64,')"),true);
  await action('dismiss');
  await action('chart-return');await page('cast');await value('#f-datetime',dates);
  assert.equal(await text('#solar-note'),'');
  await dest('archive');await page('archive');await value('#archive-method','bazi','change');
  assert.equal(await run("document.querySelectorAll('.archive-row:not([hidden])').length"),1);
  await action('review-stats');assert.match(await text('#modal-content'),/当前筛选共 1 条/);await action('dismiss');
  await action('export-csv');
  const csvPath=join(downloads,'观象复盘-'+new Date(Date.now()+28800000).toISOString().slice(0,10)+'.csv');
  let csv;
  for(let i=0;i<100;i++){try{csv=await readFile(csvPath,'utf8');break;}catch{await sleep(50);}}
  assert.match(csv,/旧版四柱/);assert.doesNotMatch(csv,/旧版紧凑六爻/);
  await action('archive-clear');
  console.log('通过：工具、跨年节气、子初换日、校时溯源、历法切换、保留原稿、档案复盘。');
  const touch=async(selector,xFraction=.5,yFraction=.5,bring=true)=>{
    const pos=await run('(()=>{const e='+el(selector)+';if(!e)throw Error("missing touch element");if('+bring+')e.scrollIntoView({block:"center",inline:"nearest",behavior:"instant"});const b=e.getBoundingClientRect(),x=Math.floor(b.x+b.width*'+xFraction+'),y=Math.floor(b.y+b.height*'+yFraction+'),hit=document.elementFromPoint(x,y);return {x,y,ok:e===hit||e.contains(hit),hit:hit?.outerHTML.slice(0,90),w:b.width,h:b.height}})()');
    assert.ok(pos.ok,'触点被遮挡 '+selector+' '+JSON.stringify(pos));
    await cdp('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:pos.x,y:pos.y,radiusX:3,radiusY:3}]});await cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await sleep(65);return pos;
  };
  await cdp('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
  for(const [width,height] of [[320,690],[360,760],[390,844],[740,360]]){
    await cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});
    await cdp('Page.navigate',{url:'http://127.0.0.1:'+port+'/#/cast/liuyao'});await page('cast');await touch('[data-action=new]');await page('cast');
    assert.equal(await run("!!document.querySelector('.paper-six')"),false);await touch('.catalog-trigger');assert.equal(await text('#method-count'),'13 个门类');assert.doesNotMatch(await text('#modal-content'),/术语|知识库/);await touch('#modal [data-action=dismiss]');
    if(width===390||width===320){
      for(const method of width===390?ids:['qimen','liuren','ziwei']){
        await touch('.catalog-trigger');await touch('[data-pick="'+method+'"]');await page('cast');await action('example');await page('cast');await touch('#inputs [type=submit]');await page('chart');await onlyChart();
        const bounds=await run('(()=>{const b='+el(panels[method])+'.getBoundingClientRect();return [b.top,b.height,innerHeight,document.documentElement.scrollWidth]})()');
        assert.ok(bounds[0]>=0&&bounds[0]<bounds[2]-45&&bounds[1]>20&&bounds[3]<=width+1,method+' 手机实盘不在首屏 '+bounds);
        await touch('#return-chart');await page('cast');
      }
      await touch('.catalog-trigger');await touch('[data-pick=liuyao]');await page('cast');await action('new');await page('cast');
    }
    await value('#f-datetime',dates);if(width===390){await run('window.scrollTo(0,0)');await picture('mobile-entry');}
    for(const [axis,n] of [['polarity',0],['polarity',1],['polarity',2],['polarity',2],['polarity',2],['motion',3],['motion',4],['motion',1],['polarity',4]]){const area=await touch('[data-'+axis+'="'+n+'"]');assert.ok(area.w>=44&&area.h>=44);}
    await touch('#inputs [type=submit]');await page('chart');await onlyChart();assert.deepEqual(await hexNames(),['火地晋','风水涣']);
    const positions=await run("({first:document.querySelector('.paper-six').getBoundingClientRect().top,last:document.querySelector('.paper-six tr:last-child').getBoundingClientRect().bottom,wide:document.documentElement.scrollWidth,screen:innerWidth,height:innerHeight})");
    assert.ok(positions.wide<=width+1);if(width!==740)assert.ok(positions.last<height,width+' 六爻非完整首屏 '+JSON.stringify(positions));if(width===390)await picture('mobile');
    if(width!==740){
      if(width===320){
        await action('chart-return');await page('cast');
        await run("document.querySelector('.six-options').open=true");await click('#s-allHidden');
        await submit();await page('chart');
        assert.equal(await run("document.querySelectorAll('.paper-six [data-hidden-type]').length"),6);
      }
      for(const layout of ['mirror','video']){
        await value('#sheet-layout',layout,'change');
        if(width===390)await picture(layout==='video'?'liuyao-compact-reading':'liuyao-mirror-reading');
        for(const large of [false,true]){
          await run('document.body.classList.toggle("large",'+large+')');
          const six=await run(`(()=>{const t=document.querySelector('.paper-six');
            const font=s=>parseFloat(getComputedStyle(document.querySelector(s)).fontSize);
            const cells=[...t.querySelectorAll('td,th')];
            const visible=el=>el.getBoundingClientRect().width>0;
            const ink=el=>{const range=document.createRange();range.selectNodeContents(el);return range.getBoundingClientRect()};
            const pairProblems=[...t.querySelectorAll('.kin-pair')].filter(visible).filter(pair=>{
              const name=pair.querySelector('.kin-name'),branch=pair.querySelector('.kin-branch');
              const a=ink(name),b=ink(branch),cell=pair.closest('td').getBoundingClientRect();
              return !/^.. ..$/u.test(pair.textContent)||Math.abs(a.top-b.top)>2||a.right>b.left||a.left<cell.left-1||b.right>cell.right+1;
            }).map(pair=>pair.textContent);
            const misplacedRoles=[...t.querySelectorAll('.drawing .role')].filter(visible).filter(role=>{
              const bar=role.closest('td').querySelector('.yao').getBoundingClientRect(),tag=ink(role);
              const center=(bar.top+bar.bottom)/2;
              return tag.left<bar.right-1||center<tag.top-1||center>tag.bottom+1;
            }).map(role=>role.textContent);
            const misplacedHidden=[...t.querySelectorAll('[data-hidden-type]')].filter(hidden=>{
              const row=hidden.closest('tr[data-position]');
              const label=hidden.querySelector('.fu-kind'),item=hidden.querySelector('.kin-pair');
              const expected=hidden.dataset.hiddenType==='missing'?'伏神':'本宫参照';
              const box=ink(item),tag=ink(label),base=ink(row.querySelector('.main-kin .kin-pair'));
              const position=row.getBoundingClientRect(),baseLine=row.querySelector('.chart-line .yao').getBoundingClientRect();
              return !visible(hidden)||label.textContent!==expected||box.left<tag.right-1||
                Math.abs(tag.bottom-box.bottom)>6||Math.min(box.top,tag.top)<Math.max(base.bottom,baseLine.bottom)-1||
                Math.max(tag.bottom,box.bottom)>position.bottom+1;
            }).map(hidden=>hidden.textContent);
            const paperColor=getComputedStyle(t.closest('.sheet-page')).backgroundColor;
            const day=document.querySelector('[data-pillar=day]').getBoundingClientRect();
            const empty=document.querySelector('[data-void]').getBoundingClientRect();
            const colors=[...document.querySelectorAll('[data-pillar] .calendar-emphasis,[data-void] strong')].map(x=>getComputedStyle(x).color);
            const crosses=[...t.querySelectorAll('.line-state b')].map(symbol=>{
              const range=document.createRange();range.selectNodeContents(symbol);
              const ink=range.getBoundingClientRect(),cell=symbol.closest('td').getBoundingClientRect();
              return Math.min(ink.left-cell.left,cell.right-ink.right);
            });
            return {blocked:cells.filter(visible).some(c=>c.scrollWidth>c.clientWidth+1),crosses,pairProblems,misplacedRoles,misplacedHidden,paperColor,colors,
              voidBelowDay:empty.top>=day.bottom-1&&Math.min(day.right,empty.right)>Math.max(day.left,empty.left),
              fonts:['.sheet-time time','.sheet-pillars strong','.kin-branch','.line-role .role','.hex-name'].map(font),
              frames:cells.some(c=>parseFloat(getComputedStyle(c).borderLeftWidth)>0)}
          })()`);
          assert.equal(six.blocked,false,width+' '+layout+' 六爻格内裁切');assert.ok(six.crosses.every(gap=>gap>=-.6),width+' 动符越格');assert.equal(six.frames,false);
          assert.deepEqual(six.pairProblems,[],width+' '+layout+' 六亲、干支应在同行且完整可见');
          assert.deepEqual(six.misplacedRoles,[],width+' '+layout+' 世应应在所属爻线右侧');
          assert.deepEqual(six.misplacedHidden,[],width+' '+layout+' 伏神应在本爻下方，标识和内容都可见');
          const [paperR,paperG,paperB]=six.paperColor.match(/\d+/g).map(Number);
          assert.deepEqual([paperR,paperG,paperB],[255,255,255],layout+' 应使用白底');
          assert.equal(six.voidBelowDay,true,width+' 旬空应置于第二行日柱下方');
          assert.equal(six.colors.length,3);
          for(const color of six.colors){const [r,g,b]=color.match(/\d+/g).map(Number);assert.ok(r<=80&&r===g&&r===b,'日期强调色须为深黑 '+color);}
          [large?18:16,large?20:18,large?16:15,large?16:15,large?23:20].forEach((min,i)=>assert.ok(six.fonts[i]>=min,width+' 六爻字号 '+i));
        }
        await run('document.body.classList.remove("large")');
      }
    }
    await touch('.results [data-line-edit="3"]');assert.match(await text('#modal-title'),/四爻/);await touch('#modal [data-action=dismiss]');
    await touch('#return-chart');await page('cast');await touch('.catalog-trigger');await touch('[data-pick=bazi]');await page('cast');await value('#f-datetime',dates);await value('#f-flowYear','2032');await touch('#inputs [type=submit]');await page('chart');await touch('[data-bazi-view=flow]');
    for(const large of [false,true]){
      await run('document.body.classList.toggle("large",'+large+')');await assertFit(width,large,false);
      await touch('[data-action=bazi-details]');await assertFit(width,large,true);
      if(width===320&&large){await run('window.scrollTo(0,0)');await picture('bazi-320-large');}
      await touch('[data-action=bazi-details]');
    }
    await run('document.body.classList.remove("large")');
    if(width===390){await run('window.scrollTo(0,0)');await picture('bazi-mobile');}
    await value('#bazi-month','11','change');assert.match(await text('.month-detail'),/小寒/);await touch('#return-chart');await page('cast');
    await touch('a[data-destination=knowledge]');await page('knowledge');await value('#knowledge-query','空结果合成');assert.equal(await run("document.querySelectorAll('[data-action=knowledge-clear]').length"),1);await touch('[data-action=knowledge-clear]');await wait("document.querySelectorAll('.knowledge-entry').length===40");await value('#knowledge-query','六十甲子');await touch('.knowledge-entry summary');assert.equal(await run("document.querySelector('.knowledge-entry[open] tbody').rows.length"),60);await touch('a[data-destination=archive]');await page('archive');
  }
  assert.deepEqual(fail,[]);
  console.log('通过：320/360/390 与 740×360 触摸、同屏六爻、专业盘。');
  if(process.argv.includes('--http-only')){
    console.log('跳过：本地文件直接起盘（--http-only）');
  }else{
  await cdp('Page.navigate',{url:'file://'+resolve(root,'index.html')});await page('cast');await submit();await page('chart');await onlyChart();assert.equal(fail.length,0,fail.join('\n'));
  console.log('通过：本地文件直接起盘。');
  }
}finally{
  socket?.close();child.kill('SIGTERM');await Promise.race([new Promise(r=>child.once('exit',r)),sleep(2000)]);site.close();gateway.close();await rm(profile,{recursive:true,force:true,maxRetries:3});
}
