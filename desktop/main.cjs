'use strict';
const {app, BrowserWindow, session, Menu} = require('electron');
const path = require('node:path');

app.setName('观象');
const verify = process.argv.includes('--verify-ui');
function createWindow() {
  const win = new BrowserWindow({
    title:'观象', width:1320, height:890, minWidth:620, minHeight:480, show:false,
    backgroundColor:'#f6f2e8', autoHideMenuBar:true,
    webPreferences:{nodeIntegration:false, contextIsolation:true, sandbox:true, webviewTag:false, webSecurity:true}
  });
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  win.webContents.on('will-navigate', event=>event.preventDefault());
  win.webContents.on('will-attach-webview', event=>event.preventDefault());
  if(!verify)win.once('ready-to-show',()=>win.show());
  win.loadFile(path.join(__dirname,'site','index.html')).then(async()=>{
    if(!verify)return;
    // Renderer-side assertion uses the same globals and algorithms as an ordinary window.
    const result=await win.webContents.executeJavaScript(`(async()=>{
      const q=ShuSystems.calculate('qimen',{datetime:'2024-01-01T00:00'});
      const modes=ShuSystems.list.length;
      const date={datetime:'2024-02-10T00:00'};
      const house=ShuSystems.calculate('xuankong',{...date,period:'宅命下卦',housePeriod:'8',houseSitting:'子'}).grid.cells[1].stars;
      if(house.mountain!==8||house.facing!==8)throw Error('最终宅盘资源检验失败');
      const year=ShuSystems.calculate('ziwei',{...date,targetYear:2029,limit:'大限流年叠盘'});
      if(!year.grid.cells.filter(Boolean).every(s=>s.scopes.yearly))throw Error('最终紫微叠盘检验失败');
      if(typeof GuanxiangArchive.compare!=='function')throw Error('盘例比较模块未加载');
      const scripts=[...document.scripts].map(n=>n.getAttribute('src'));
      if(scripts.indexOf('spirits.js')<0||scripts.indexOf('spirits.js')>=scripts.indexOf('core.js'))throw Error('神煞库载入顺序有误');
      if(GuanxiangKnowledge.search('小运','bazi').length<1||!GuanxiangKnowledge.search('六十甲子').some(e=>e.table?.rows.length===60))throw Error('离线知识库未加载');
      if(!BaziStars.evaluate({pillars:['甲辰','丙寅','辛酉','甲午'],columns:['甲寅']})[0].some(x=>x.id==='noble'))throw Error('八字柱神煞未加载');
      if(ShuSpirits.defaultConfig().enabled.length!==5)throw Error('旧版神煞规则数有误');
      if(!document.querySelector('[data-method="liuyao"]')||document.querySelectorAll('[data-method]').length!==13)throw Error('门类入口数有误');
      const recordKey='guanxiang.records.v1',previous=localStorage.getItem(recordKey);
      try{
        const id='desktop-smoke-'+crypto.randomUUID();
        const oldRecord={id,method:'liuyao',title:'桌面回归样例',note:'',draft:{datetime:date.datetime,mode:'name',name:'火地晋',moving:[2,4,5]}};
        const select=s=>{const el=document.querySelector(s);if(!el)throw Error('找不到元素 '+s);return el;};
        const page=name=>{if(document.body.dataset.page!==name)throw Error('应进入 '+name+' 页面');};
        const waitFor=async name=>{
          for(let i=0;i<40&&document.body.dataset.page!==name;i++)await new Promise(resolve=>setTimeout(resolve,25));
          page(name);
        };
        page('cast');
        select('[data-destination="archive"]').click();page('archive');
        const restoring=select('[data-action="backup"]').closest('details');
        if(restoring&&!restoring.open)restoring.querySelector('summary').click();
        select('[data-action="backup"]').click();
        select('#backup-text').value=JSON.stringify({format:'guanxiang/v1',records:[oldRecord]});
        select('[data-action="import-backup"]').click();
        select('#modal [data-action="archive"]').click();
        select('[data-open="'+id+'"]').click();page('chart');
        const chart=select('#result').innerText;
        if(!chart.includes('火地晋')||!chart.includes('风水涣')||document.querySelector('#inputs,[data-destination]'))throw Error('归档独立盘面未恢复');
        select('#return-chart').click();await waitFor('archive');
        select('[data-open="'+id+'"]').click();page('chart');
        for(const type of ['video','mirror']){
          select('[data-action="chart-tools"]').click();select('[data-action="chart-edit"]').click();await waitFor('cast');
          const option=select('#f-layout');option.value=type;option.dispatchEvent(new Event('change',{bubbles:true}));
          const showHidden=select('#s-showHidden').checked;select('#inputs').requestSubmit();page('chart');
          const table=select('.paper-six');
          if(!!table.querySelector('.fu-column')!==(type==='video'&&showHidden))throw Error('六爻盘式切换失败');
          const names=[...table.querySelectorAll('thead th[data-hex] .hex-name')].map(el=>el.textContent);
          if(names.join('/')!=='火地晋/风水涣'||table.tBodies[0].rows.length!==6)throw Error('六爻本变列头或六行未对齐');
          if(document.querySelector('#result .pair,#result .hex-id,#result .hex-lines'))throw Error('六爻结果出现重复的卦图');
          if(select('.sheet-time time').dateTime!==date.datetime+'+08:00'||document.querySelectorAll('.sheet-pillars [data-pillar],.sheet-pillars [data-void]').length!==5)throw Error('占时或四柱旬空不完整');
        }
        select('#return-chart').click();await waitFor('cast');
        select('[data-destination="knowledge"]').click();page('knowledge');
        const search=select('#knowledge-query');search.value='小运';search.dispatchEvent(new Event('input',{bubbles:true}));
        if(!select('#knowledge-results').innerText.includes('小运')||document.querySelector('#inputs'))throw Error('独立知识页面查找失败');
        select('[data-destination="cast"]').click();page('cast');
        select('[data-method="bazi"]').click();
        const field=(selector,value,event)=>{
          const control=select(selector);control.value=value;
          control.dispatchEvent(new Event(event,{bubbles:true}));
        };
        field('#f-datetime','2024-02-10T12:00','input');
        field('#f-flowYear','2032','input');select('#inputs').requestSubmit();page('chart');
        select('[data-bazi-view="flow"]').click();
        const board=select('.bazi-paper');
        if(board.tHead.rows[0].cells.length!==7||!select('#bazi-fine').hidden)throw Error('八字六柱简表未绘制');
        if(select('#bazi-period').options.length!==8||select('#bazi-year').options.length!==10||select('#bazi-month').options.length!==12)throw Error('八字岁运候选列表不全');
        select('[data-action="bazi-details"]').click();
        const stages=[...select('#bazi-fine').rows].find(row=>row.cells[0].textContent==='星运');
        if(!stages||stages.cells[1].textContent!=='沐浴'||stages.cells[2].textContent!=='帝旺')throw Error('2032壬子样盘星运校验失败');
        field('#bazi-period','1','change');field('#bazi-year','2044','change');
        field('#bazi-month','11','change');
        if(!select('#bazi-year').selectedOptions[0].textContent.includes('小运辛卯')||!select('.month-detail').innerText.includes('2045-01-05'))throw Error('跨年岁运节月联动错误');
      }finally{
        if(previous===null)localStorage.removeItem(recordKey);else localStorage.setItem(recordKey,previous);
      }
      if (q.title!=='阳遁1局' || modes!==10 || !document.body.innerText.trim() || typeof require!=='undefined') throw Error('排盘或渲染隔离检查失败');
      return {title:document.title,chart:q.title,modes,house,annual:year.subtitle,archive:typeof GuanxiangArchive.compare,rendererNode:typeof require,body:document.body.innerText.trim().slice(0,36)};
    })()`);
    console.log(JSON.stringify(result));
    const port=process.env.GUANXIANG_TEST_PORT;
    if(port){
      if(!/^\d{1,5}$/.test(port)||Number(port)>65535)throw Error('Invalid test port');
      const status=await win.webContents.executeJavaScript(`fetch('http://127.0.0.1:${port}/v1/status',{method:'GET',headers:{'Authorization':'Bearer guanxiang-desktop-local-fixture-key'}}).then(r=>r.status)`);
      if(status!==200)throw Error('CORS probe failed: '+status);
      console.log('CORS probe 200');
    }
    app.exit(0);
  }).catch(err=>{console.error(err);if(verify)app.exit(1);});
  return win;
}
app.whenReady().then(()=>{
  Menu.setApplicationMenu(null);
  session.defaultSession.setPermissionRequestHandler((_wc,_permission,callback)=>callback(false));
  session.defaultSession.setPermissionCheckHandler(()=>false);
  session.defaultSession.on('will-download', (event,item)=>{
    // Preserve deliberate exports from in-app blobs. Remote files cannot be opened by the shell.
    if(!item.getURL().startsWith('blob:')&&!item.getURL().startsWith('data:'))event.preventDefault();
  });
  // The editable Notion gateway is the sole remote capability and receives fetch/XHR only.
  session.defaultSession.webRequest.onBeforeRequest((details, cb)=>{
    const u=new URL(details.url);
    if(['file:','blob:','data:','devtools:'].includes(u.protocol))return cb({});
    const allowed=details.resourceType==='xhr'&&(u.protocol==='https:' ||
      (u.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(u.hostname)));
    cb({cancel:!allowed});
  });
  createWindow();
});
app.on('window-all-closed',()=>app.quit());
