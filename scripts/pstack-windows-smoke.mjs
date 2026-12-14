// Run only in the disposable account of the hosted Windows build job.
import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {mkdirSync,readFileSync,writeFileSync} from "node:fs";
import {join,resolve} from "node:path";
import {setTimeout as delay} from "node:timers/promises";
import {chromium} from "@playwright/test";

assert.equal(process.platform,"win32");
assert.equal(process.env.RUNNER_ENVIRONMENT,"github-hosted");
assert.equal(process.env.GITHUB_ACTIONS,"true");
const dir=join(process.env.APPDATA,"infinitary-dev");
mkdirSync(dir,{recursive:true});
const stop={pid:13579,agent:true,startedAt:"2026-12-01T01:00:00.000Z",stoppedAt:"2026-12-01T01:30:00.000Z",reason:"updated",exitCode:75,lines:[]};
writeFileSync(join(dir,"run-last-stop.json"),JSON.stringify(stop),{flag:"wx"});
const app=spawn(resolve("dist/win-unpacked/Infinitary.exe"),["--remote-debugging-port=0"],{env:{...process.env,PI_OFFLINE:"1"},stdio:"ignore"});
let browser;
try{
 const deadline=Date.now()+90000;
 let port;
 while(Date.now()<deadline&&!port){
  assert.equal(app.exitCode,null,"Packaged app exited before startup");
  await delay(500);
  try{port=Number(readFileSync(join(dir,"DevToolsActivePort"),"utf8").split("\n")[0]);}catch{}
 }
 assert.ok(port,"No window opened in the existing development profile");
 browser=await chromium.connectOverCDP("http://127.0.0.1:"+port);
 ready: while(Date.now()<deadline){
  for(const page of browser.contexts().flatMap(c=>c.pages())){
  if(page && await page.evaluate(()=>Boolean(window.infinitary?.app)).catch(()=>false)){
    const ok=await page.evaluate(async()=>{
     const health=await window.infinitary.app.healthcheck();
     return health.platform==="win32" && (await window.infinitary.settings.getRunbooks()).some(book=>book.id==="pstack");
    });
    assert.ok(ok);
    assert.equal(JSON.parse(readFileSync(join(dir,"run-started-here.json"),"utf8")).pid,stop.pid);
    console.log("Packaged Windows app recovered from exit 75 and served the pstack runbook.");
    break ready;
  }
  }
  await delay(500);
 }
 assert.ok(Date.now()<deadline,"No ready application window");
} finally {
 await browser?.close();
 if(app.exitCode===null)app.kill();
}
