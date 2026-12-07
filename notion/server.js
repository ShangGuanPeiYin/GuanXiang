'use strict';
const http = require('node:http');
const {createHash, timingSafeEqual} = require('node:crypto');

const API = 'https://api.notion.com/v1';
const VERSION = '2025-09-03';
const CHART_LIMIT = 80 * 1024;
const UUID = /^(?:[a-f\d]{32}|[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12})$/i;
const idOK = id => typeof id === 'string' && /^[A-Za-z0-9_-]{1,120}$/.test(id);
const digest = text => createHash('sha256').update(text).digest('hex');
const fail = (status, message) => Object.assign(new Error(message), {status});
const json = (res, code, value) => {
  res.writeHead(code, {'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff'});
  res.end(JSON.stringify(value));
};
function config(env) {
  if (!env.NOTION_TOKEN || !UUID.test(env.NOTION_DATA_SOURCE_ID || '') || !env.BRIDGE_KEY || env.BRIDGE_KEY.length < 24)
    throw Error('请设置 NOTION_TOKEN、有效的 NOTION_DATA_SOURCE_ID 和至少 24 个字符的 BRIDGE_KEY。');
  const title = env.NOTION_TITLE_PROP || '名称', id = env.NOTION_ID_PROP || '盘例ID', data = env.NOTION_DATA_PROP || '盘例JSON';
  if (new Set([title,id,data]).size !== 3) throw Error('三项属性映射必须不同。');
  const origins = new Set((env.BRIDGE_ORIGINS || 'null,https://appassets.androidplatform.net,http://localhost:8000,http://127.0.0.1:8000').split(',').map(s => s.trim()));
  for (const origin of origins) {
    if (origin !== 'null' && (new URL(origin).origin !== origin || !/^https?:\/\//.test(origin))) throw Error('BRIDGE_ORIGINS 应为精确的 HTTP(S) 来源或 null。');
  }
  return {token:env.NOTION_TOKEN, source:env.NOTION_DATA_SOURCE_ID, key:env.BRIDGE_KEY, title,id,data,origins};
}
function stable(value) {
  if (Array.isArray(value)) return value.map(stable);
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().map(k=>[k,stable(value[k])]));
  return value;
}
function validate(id, chart) {
  if (!idOK(id) || !chart || Array.isArray(chart) || chart.id !== id || typeof chart.title !== 'string' ||
      !chart.title.trim() || chart.title.length > 500 || typeof chart.method !== 'string' || chart.method.length > 100 ||
      !chart.draft || typeof chart.draft !== 'object' || Array.isArray(chart.draft))
    throw fail(400,'盘例字段缺失、名称过长或稳定 ID 无效。');
  if (Buffer.byteLength(JSON.stringify(chart)) > CHART_LIMIT) throw fail(413,'单盘数据超过 80 KiB。');
}
function rich(value) {
  // Keep UTF-16 surrogate pairs together and stay below Notion's 2000-character segment limit.
  const pieces = []; let buffer = '';
  for (const ch of value) {
    if (buffer.length + ch.length > 1800) { pieces.push(buffer); buffer = ''; }
    buffer += ch;
  }
  pieces.push(buffer);
  return pieces.map(content => ({type:'text', text:{content}}));
}
function plain(list) {
  if (!Array.isArray(list) || list.some(x => x.type !== 'text')) throw fail(409,'Notion 对应属性包含无法读取的格式。');
  return list.map(x=>x.plain_text ?? x.text?.content ?? '').join('');
}
async function input(req) {
  let bytes = 0;
  const chunks = [];
  for await (const chunk of req) {
    bytes += chunk.length;
    if (bytes > CHART_LIMIT + 4096) throw fail(413,'请求超过单盘容量。');
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { throw fail(400,'请输入有效 JSON。'); }
}
function makeServer(settings, transport = fetch) {
  const {token,source,key,title,id,data,origins} = settings;
  const queries = '/data_sources/' + source + '/query';
  const locks = new Map();
  async function notion(method, path, body) {
    let response;
    try {
      response = await transport(API + path, {
        method, headers:{'Authorization':'Bearer ' + token, 'Notion-Version':VERSION, 'Content-Type':'application/json'},
        body:body ? JSON.stringify(body) : undefined, signal:AbortSignal.timeout(18000), redirect:'error'
      });
    } catch { throw fail(502,'未能联系 Notion，请检查连接。写入超时时请先读取远端盘例。'); }
    if (!response.ok) {
      if (response.status === 429) throw fail(429,'Notion 请求限流，请稍后重试。');
      if ([401,403,404].includes(response.status)) throw fail(502,'Notion 拒绝访问。请检查集成、数据源 ID 和分享权限。');
      throw fail(502,'Notion 暂时无法完成操作，请检查配置或稍后重试。');
    }
    return response.json();
  }
  async function schema() {
    const props = (await notion('GET','/data_sources/' + source)).properties || {};
    if (props[title]?.type !== 'title' || props[id]?.type !== 'rich_text' || props[data]?.type !== 'rich_text')
      throw fail(422,'数据源属性不匹配。请检查名称、盘例ID、盘例JSON的名称映射和类型。');
  }
  async function read(page) {
    const props = page.properties || {};
    if (props[id]?.type !== 'rich_text' || props[data]?.type !== 'rich_text' || props[title]?.type !== 'title') throw fail(409,'远端盘例属性不完整，请检查字段映射。');
    const stableId = plain(props[id].rich_text);
    let parts = props[data].rich_text;
    if (parts?.length >= 25) {
      if (!UUID.test(page.id)) throw fail(409,'远端页面 ID 无效。');
      const prop = encodeURIComponent(decodeURIComponent(props[data].id));
      const path = '/pages/' + page.id + '/properties/' + prop;
      const seen = new Set();
      parts = [];
      let cursor = '';
      do {
        const list = await notion('GET',path + '?page_size=100' + (cursor ? '&start_cursor='+encodeURIComponent(cursor) : ''));
        parts.push(...list.results.map(item=>item.rich_text));
        cursor = list.has_more ? list.next_cursor : null;
        if (cursor && seen.has(cursor) || parts.length > 100) throw fail(409,'远端盘例超出读取限制。');
        seen.add(cursor);
      } while (cursor);
    }
    let chart;
    try {
      chart = JSON.parse(plain(parts));
      chart.title = plain(props[title].title);
      validate(stableId, chart);
    } catch { throw fail(409,'发现无效的远端盘例，请先核对 Notion 中的三个映射属性。'); }
    const revision = digest(JSON.stringify([page.id,page.last_edited_time,stable(chart)]));
    return {id:stableId,chart,revision};
  }
  async function upsert(payload) {
    if (!payload || typeof payload !== 'object') throw fail(400,'请提供单条盘例。');
    const {id:chartId,chart,revision} = payload;
    validate(chartId,chart);
    if (revision != null && !/^[a-f0-9]{64}$/.test(revision)) throw fail(400,'远端版本无效，请重新读取。');
    // One gateway process per data source. Serialize query/create/update of each stable ID.
    const previous = locks.get(chartId) || Promise.resolve();
    let release;
    const own = new Promise(resolve=>{ release=resolve; });
    locks.set(chartId,own);
    await previous;
    try {
      const found = await notion('POST',queries,{page_size:2,filter:{property:id,rich_text:{equals:chartId}}});
      if (found.results.length > 1 || found.has_more) throw fail(409,'Notion 中有重复盘例 ID，请先在 Notion 中核对。');
      const page = found.results[0];
      if (page) {
        const remote = await read(page);
        if (remote.id !== chartId) throw fail(409,'远端 ID 查询结果不一致。');
        if (JSON.stringify(stable(chart)) === JSON.stringify(stable(remote.chart)))
          return {id:chartId,revision:remote.revision,unchanged:true};
        if (remote.revision !== revision) throw fail(409,'远端已有不同版本，请先拉取并复核冲突。');
      } else if (revision) throw fail(409,'先前的远端盘例已移动或删除，请先核对。');
      const properties = {[title]:{title:rich(chart.title)},[data]:{rich_text:rich(JSON.stringify(chart))}};
      let saved;
      if (page) {
        if (!UUID.test(page.id)) throw fail(409,'远端页面 ID 无效。');
        saved = await notion('PATCH','/pages/' + page.id,{properties});
      } else {
        properties[id] = {rich_text:rich(chartId)};
        saved = await notion('POST','/pages',{parent:{type:'data_source_id',data_source_id:source},properties});
      }
      const record = await read(saved);
      return {id:record.id,revision:record.revision,unchanged:false};
    } finally {
      release();
      if (locks.get(chartId) === own) locks.delete(chartId);
    }
  }
  return http.createServer(async (req,res) => {
    try {
      const origin = req.headers.origin;
      res.setHeader('Vary','Origin');
      if (origin !== undefined) {
        if (!origins.has(origin)) throw fail(403,'该客户端来源未获授权。');
        res.setHeader('Access-Control-Allow-Origin',origin);
      }
      const url = new URL(req.url,'http://localhost');
      if (!['/v1/status','/v1/charts'].includes(url.pathname)) throw fail(404,'接口不存在。');
      if (req.method === 'OPTIONS') {
        res.writeHead(204,{'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Max-Age':'300'});
        return res.end();
      }
      const supplied = req.headers.authorization || '';
      if (!timingSafeEqual(Buffer.from(digest(supplied)),Buffer.from(digest('Bearer ' + key)))) throw fail(401,'网关口令无效。');
      if (url.pathname === '/v1/status' && req.method === 'GET') {
        await schema(); return json(res,200,{ok:true});
      }
      if (url.pathname === '/v1/charts' && req.method === 'GET') {
        const cursor = url.searchParams.get('cursor');
        if (cursor && cursor.length > 2000) throw fail(400,'分页游标过长。');
        const result = await notion('POST',queries,{page_size:20,filter:{property:id,rich_text:{is_not_empty:true}},...(cursor ? {start_cursor:cursor} : {})});
        const items = [];
        for (const page of result.results) items.push(await read(page));
        if (new Set(items.map(x=>x.id)).size !== items.length) throw fail(409,'远端包含重复盘例 ID，请先核对。');
        return json(res,200,{items,nextCursor:result.has_more ? result.next_cursor : null});
      }
      if (url.pathname === '/v1/charts' && req.method === 'POST') {
        if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')) throw fail(415,'仅支持 JSON 请求。');
        return json(res,200,await upsert(await input(req)));
      }
      throw fail(405,'不支持该操作。');
    } catch (error) { json(res,error.status || 500,{error:error.status ? error.message : '网关无法处理响应，请检查映射和服务状态。'}); }
  });
}
if (require.main === module) {
  try {
    const port = Number(process.env.BRIDGE_PORT || 17437);
    if (!Number.isInteger(port) || port <= 0 || port > 65535) throw Error('BRIDGE_PORT 应为有效端口号。');
    const server = makeServer(config(process.env));
    server.on('error',()=>{console.error('网关监听失败，请检查地址和端口。');process.exitCode=1;});
    server.listen(port,process.env.BRIDGE_HOST || '127.0.0.1',()=>console.log('观象 Notion 网关已启动，端口 ' + port));
  } catch (e) { console.error(e.message); process.exitCode=1; }
}
module.exports = {config,makeServer};
