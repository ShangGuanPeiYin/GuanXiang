'use strict';
// Run the actual packaged Linux application against a loopback-only gateway.
// The gateway executes its normal origin, authentication and data-source checks.
const assert = require('node:assert/strict');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const {mkdtempSync,rmSync} = require('node:fs');
const {tmpdir} = require('node:os');
const path = require('node:path');
const {config,makeServer} = require('../notion/server.js');
async function main() {
  if(!process.argv[2])throw Error('请指定已解压的 guanxiang 可执行文件');
  const events=[];
  let calls=0;
  const server=makeServer(config({NOTION_TOKEN:'fixture',NOTION_DATA_SOURCE_ID:'0123456789abcdef0123456789abcdef',BRIDGE_KEY:'guanxiang-desktop-local-fixture-key',BRIDGE_ORIGINS:'null'}),
    async()=>{calls++;return Response.json({properties:{名称:{type:'title'},盘例ID:{type:'rich_text'},盘例JSON:{type:'rich_text'}}});});
  server.on('request',(req)=>events.push([req.method,req.headers.origin]));
  const profile=mkdtempSync(path.join(tmpdir(),'guanxiang-ui-'));
  try{
    server.listen(0,'127.0.0.1');await once(server,'listening');
    const child=spawn(path.resolve(process.argv[2]),['--user-data-dir='+profile,'--verify-ui'],{
      env:{...process.env,GUANXIANG_TEST_PORT:String(server.address().port)},stdio:'inherit',timeout:45000});
    const [code]=await once(child,'exit');
    assert.equal(code,0);assert.equal(calls,1);
    assert.deepEqual(events.at(-1)?.[0],'GET');
    assert(events.every(([method,origin])=>['GET','OPTIONS'].includes(method) && (origin===undefined || origin==='null')));
    console.log('Gateway requests (file URL):',JSON.stringify(events));
    console.log('Local file window → authenticated gateway, simulated Notion API, sandboxed renderer: PASS');
  }finally{
    server.close();rmSync(profile,{recursive:true,force:true,maxRetries:3});
  }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
