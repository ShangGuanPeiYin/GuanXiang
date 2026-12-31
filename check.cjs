// node check.cjs [path/to/观象.html] [390 1440 ...]
// Chromium's file policy can prohibit file://, so the browser reads the HTML
// through a Playwright route. No server, network or persistent profile is used.
// TEST_FILE_URL=1 tests the standalone HTML at its real file:// URL where allowed.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const {resolve, dirname} = require('node:path');
const {pathToFileURL} = require('node:url');

const entry = resolve(process.argv[2] || resolve(__dirname, '观象.html'));
const widths = process.argv.length > 3 ? process.argv.slice(3).map(Number) : [390, 1440];
const origin = 'https://guanxiang.test/';
const urlForTest = process.env.TEST_FILE_URL ? pathToFileURL(entry).href : origin;
const panels = {
  liuyao:'.paper-six', meihua:'.meihua', liuren:'.board', xiaoliuren:'.palm-chart',
  jinkou:'.four-positions', bazi:'.pillar-board', ziwei:'.board', namegrid:'.data-table',
  qimen:'.board', taiyi:'.board', xuankong:'.board', bazhai:'.board', almanac:'.data-table'
};

async function check(browser, width) {
  const mobile = width <= 600;
  const ctx = await browser.newContext({
    viewport:{width, height:mobile ? 844 : 900}, locale:'zh-CN', timezoneId:'Asia/Shanghai',
    hasTouch:mobile, isMobile:mobile, reducedMotion:'reduce', serviceWorkers:'block'
  });
  const errors = [];
  await ctx.route('**/*', route => {
    const url = route.request().url();
    if (url === urlForTest && url.startsWith('file:')) return route.continue();
    if (url === origin) return route.fulfill({path:entry});
    // Optional baseline comparison against the original multi-file app.
    if (entry.endsWith('/index.html') && url.startsWith(origin)) {
      const name = url.slice(origin.length);
      if (/^(vendor\/)?[\w.-]+\.(css|js)$/.test(name))
        return route.fulfill({path:resolve(dirname(entry), name)});
    }
    errors.push('Unexpected network dependency: '+url.slice(0,120));
    return route.abort();
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(4800);
  page.on('pageerror', e => errors.push(e.message));
  const get = s => page.locator(s);
  const hit = async s => {
    const el = get(s).filter({visible:true}).first();
    if (mobile) await el.tap();
    else await el.click();
  };
  const action = name => hit('[data-action="'+name+'"]');
  async function screen(name) {
    await get('body[data-page="'+name+'"] #'+name+'-page').waitFor();
    const {view, full, method} = await page.evaluate(() => ({
      view:document.documentElement.clientWidth, full:document.documentElement.scrollWidth,
      method:document.body.dataset.currentMethod
    }));
    assert.ok(full <= view + 1, name+' '+method+' overflows '+view+'px ('+full+'px)');
    assert.deepEqual(errors, []);
  }
  async function nav(name) {
    await hit('[data-destination="'+name+'"]');
    await screen(name);
  }
  async function submit(method) {
    await hit('#inputs [type=submit]');
    await screen('chart');
    await get('#result '+panels[method]).first().waitFor();
  }
  async function edit() {
    await hit('#return-chart');
    await screen('cast');
  }
  try {
    await page.goto(urlForTest);
    await screen('cast');
    assert.equal(await get('#inputs [data-polarity]').count(), 6);
    const previewText = () => get('#companion .live-name').innerText();
    if (await get('#companion .live-name').count()) {
      const original = await previewText();
      await action('inspect');
      const enlarged = get('#modal[data-kind=preview] .live-name');
      assert.equal(await enlarged.innerText(), original);
      await hit('#modal .dialog-actions [data-action=dismiss]');
      await action('pick-time');
      await get('#pick-y').selectOption('2024');
      await get('#pick-m').selectOption('2');
      assert.equal(await get('[data-day]').count(), 29);
      await hit('[data-day="29"]');
      await get('#pick-h').selectOption('8');
      await get('#pick-min').selectOption('5');
      await action('apply-time');
      const selected = () => get('#inputs .pick-date').textContent();
      assert.equal(await selected(), '2024年02月29日08:05');
      await action('pick-time');
      await hit('[data-adjust="1440"]');
      assert.equal(await get('#pick-m').inputValue(), '3');
      assert.equal(await get('[data-day][aria-pressed=true]').innerText(), '1');
      await action('dismiss');
      assert.equal(await selected(), '2024年02月29日08:05');
      await submit('liuyao');
      assert.ok((await get('.sheet-time time').getAttribute('datetime')).startsWith('2024-02-29T08:05'));
      await hit('[data-line-edit="0"]');
      await get('#modal[open]').waitFor();
      await action('dismiss');
      await edit();
      await hit('#settings-btn');
      await action('licenses');
      assert.match(await get('#modal-content').innerText(), /OPEN FONT LICENSE/i);
      await action('dismiss');
      await action('example');
      console.log(width, '放大预览、闰日换月、取消与确定、爻位详情、许可通过');
    }
    const first = '[data-polarity="0"]';
    const motion = '[data-motion="0"]';
    const oldLines = await get(first+' .yao i').count();
    const oldMove = await get(motion).getAttribute('aria-pressed');
    const live = (await get('#companion .live-name').count()) && await previewText();
    await hit(first);
    if(live)assert.notEqual(await previewText(), live);
    await hit(motion);
    assert.notEqual(await get(first+' .yao i').count(), oldLines);
    assert.notEqual(await get(motion).getAttribute('aria-pressed'), oldMove);
    await hit('[data-mode=name]');
    await get('#f-name').selectOption({index:35});
    const name = await get('#f-name').inputValue();
    await hit('[data-moving="1"]');
    await submit('liuyao');
    assert.equal(await get('[data-hex=base] .hex-name').innerText(), name);
    await edit();
    await hit('[data-mode=coins]');
    await action('coin');
    await action('coin-all');
    assert.ok(await get('[data-action=coin-all]').isDisabled());
    await action('coin-reset');
    assert.ok(await get('[data-action=coin-reset]').isDisabled());
    await action('coin-all');
    await submit('liuyao');
    const titles = () => get('.paper-six .hex-name').allInnerTexts();
    const saved = await titles();
    const record = '六爻复核 '+width;
    await action('save');
    await get('#case-name').fill(record);
    await hit('#save-form button.primary[type=submit]');
    await get('#modal').waitFor({state:'hidden'});
    await edit();
    await nav('archive');
    await page.reload();
    await screen('archive');
    await get('#record-filter').fill(record);
    assert.equal(await get('.archive-load:visible').count(), 1);
    await hit('.archive-load');
    await screen('chart');
    assert.deepEqual(await titles(), saved);
    await hit('#return-chart');
    await screen('archive');
    console.log(width, '六爻改盘、卦名、三钱重摇、保存并重新打开盘例通过');
    await nav('knowledge');
    await get('#knowledge-query').fill('六十甲子');
    await hit('.knowledge-entry summary');
    assert.equal(await get('.knowledge-entry[open] tbody tr').count(),60);
    await screen('knowledge');
    await nav('tools');
    assert.equal(await get('#tools-content [data-tool]').count(),10);
    await hit('#tools-content [data-tool=hex]');
    assert.equal(await get('#hex-results [data-gua]').count(),64);
    await get('#hex-search').fill('35');
    assert.equal(await get('#hex-results [data-gua]').count(),1);
    await hit('#hex-results [data-gua="35"]');
    await screen('cast');
    assert.equal(await get('#f-name').inputValue(),name);
    console.log(width, '知识库、工具与六十四卦检索带入通过');
    for (const method of Object.keys(panels)) {
      if (await get('[data-method="'+method+'"]').isVisible()) {
        await hit('[data-method="'+method+'"]');
      } else {
        await hit('[data-action=catalog]');
        await hit('[data-pick="'+method+'"]');
      }
      await get('body[data-current-method="'+method+'"]').waitFor();
      await action('example');
      await screen('cast');
      await submit(method);
      await edit();
    }
    assert.deepEqual(errors, []);
    console.log(width, '13 门示例成盘与返回通过，页面无横向溢出或脚本异常');
  } catch (err) {
    console.error(width, page.url(), errors);
    throw err;
  } finally {
    await ctx.close();
  }
}

(async () => {
  const browser = await chromium.launch({
    executablePath:process.env.CHROME_BIN || '/usr/bin/chromium', chromiumSandbox:true
  });
  try {
    for (const width of widths) await check(browser, width);
  } finally {
    await browser.close();
  }
})().catch(err => { console.error(err); process.exitCode=1; });
