import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=resolve(process.cwd(),'public/somniel-login/v1');
const server=createServer(async(req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1');
 if(url.pathname==='/'){res.writeHead(200,{'Content-Type':'text/html'});return res.end('<div id="legacy"></div><div id="qualified"></div><script type="module">import {mountSomnielLogin,applyProviderAvailability} from "/panel.mjs";const legacy=document.querySelector("#legacy"),qualified=document.querySelector("#qualified");mountSomnielLogin(legacy);const q=mountSomnielLogin(qualified,{shellagramConsent:{officialOwnerApprovalReady:true,startOfficialOwnerApproval:()=>{throw Error("Checkbox must not directly authorize");}}});window.apply=(enabled,busy)=>applyProviderAvailability(qualified,enabled,busy);window.result=[];qualified.querySelectorAll("[data-provider-id]").forEach(b=>b.addEventListener("click",e=>window.result.push(q.shellagramConsent.takeIntent(b.dataset.provider,e))));window.apply({"custom:telegram":true,"google":true},false);window.ready=true;</script>');}
 try{if(!/^\/[a-z-]+\.mjs$/.test(url.pathname))throw Error();res.writeHead(200,{'Content-Type':'text/javascript'});res.end(await readFile(base+url.pathname));}catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let b;
try{
 b=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}),headless:true,args:['--no-sandbox']});const p=await b.newPage();await p.goto('http://127.0.0.1:'+server.address().port);await p.waitForFunction(()=>window.ready===true);
 assert.equal(await p.locator('#legacy #shellagramConsent').count(),0);
 const check=p.locator('#qualified #shellagramConsent'),tg=p.locator('#qualified #oauth-telegram'),google=p.locator('#qualified #oauth-google');
 assert.equal(await check.isChecked(),false);assert.equal(await check.isEnabled(),true);
 await tg.click();await check.check();await google.click();assert.equal(await check.isChecked(),false);
 await check.check();await tg.click();assert.equal(await check.isChecked(),false);
 await check.check();await p.evaluate(()=>document.querySelector('#qualified #oauth-telegram').click());assert.deepEqual(await p.evaluate(()=>window.result),[false,false,true,false]);
 await check.check();await p.evaluate(()=>window.apply({'custom:telegram':false},false));assert.equal(await check.isChecked(),false);assert.equal(await check.isEnabled(),false);
 await p.evaluate(()=>window.apply({'custom:telegram':true},true));assert.equal(await check.isEnabled(),false);
 console.log('PASS actual shared panel: old embedding unchanged; opt-in default off; Telegram-only trusted click; Google/programmatic clicks denied; disabled providers clear intent.');
}finally{await b?.close();server.close();}
