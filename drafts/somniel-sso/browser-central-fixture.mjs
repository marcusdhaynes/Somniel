/** Actual Chromium UI qualification, entirely fake identity + fake Telegram
 * consent service on loopback. Never connects to Telegram/Supabase live.
 * Not production routes, no credential input, pairing, or sharing.
 */
import {createServer} from 'node:http';
import {createServer as createHttpsServer} from 'node:https';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createConsentContract} from './central-consent-contract.mjs';
const {chromium}=await import(process.env.BROWSER_FIXTURE_MODULE);
const dir=await mkdtemp(join(tmpdir(),'synthetic-sso-'));
execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-days','1','-nodes','-keyout',join(dir,'key.pem'),'-out',join(dir,'cert.pem'),'-subj','/CN=localhost','-addext','subjectAltName=IP:127.0.0.1'],{stdio:'ignore'});
const appServer=createHttpsServer({key:await readFile(join(dir,'key.pem')),cert:await readFile(join(dir,'cert.pem'))},(req,res)=>{
 if(req.method!=='GET'||req.url!=='/return'){res.writeHead(404);res.end();return;}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end('<!doctype html><h1>Returned to originating fixture app</h1>');
});
await new Promise(resolve=>appServer.listen(0,'127.0.0.1',resolve));
const appOrigin='https://127.0.0.1:'+appServer.address().port;
const callback=appOrigin+'/return',clientId='fixture-app';
const identity=Object.freeze({sub:'fixture-owner',telegramId:'fixture-telegram',sessionBinding:'fixture-browser'});
const privateProof=Symbol('synthetic owner approval');
let existing=false,transaction=null,consentChecks=0,officialChecks=0,approved=false;
const contract=createConsentContract({clients:{[clientId]:callback},verifyIdentity:async()=>identity,
 checkExistingConsent:async()=>{consentChecks++;return existing;},
 verifyOfficialResult:async result=>{officialChecks++;return result===privateProof&&approved?{authorized:true,...identity}:null;}});
const html=(res,body)=>{res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Content-Security-Policy':"default-src 'self'; script-src 'self'; form-action 'self' "+appOrigin+"; frame-ancestors 'none'"});res.end('<!doctype html><html lang="en"><meta charset="utf-8"><title>Synthetic Somniel Login fixture</title><body>'+body+'</body></html>');};
const redirect=(res,target)=>{res.writeHead(303,{Location:target,'Cache-Control':'no-store','Referrer-Policy':'no-referrer'});res.end();};
const server=createServer(async(req,res)=>{
 try{
 const url=new URL(req.url,'http://127.0.0.1');
 if(req.method==='GET'&&url.pathname==='/'){
  html(res,'<main id="panel"><h1>Synthetic login only</h1><form action="/begin" method="post"><label><input type="checkbox" id="keepSignedIn"> Keep me signed in</label><input type="hidden" id="intent" name="intent"><button id="telegram">Continue with Telegram (fixture)</button></form></main><script type="module" src="/fixture.js"></script>');return;
 }
 if(req.method==='GET'&&url.pathname==='/fixture.js'){
  res.writeHead(200,{'Content-Type':'text/javascript'});res.end("import {mountShellagramIntent} from '/shellagram-opt-in.mjs';const root=document.querySelector('#panel'),ui=mountShellagramIntent(root,{capability:true});root.querySelector('form').addEventListener('submit',()=>{document.querySelector('#intent').value=ui.requested()?'yes':'no'});");return;
 }
 if(req.method==='GET'&&url.pathname==='/shellagram-opt-in.mjs'){
  res.writeHead(200,{'Content-Type':'text/javascript'});res.end(await readFile(new URL('./shellagram-opt-in.mjs',import.meta.url)));return;
 }
 if(req.method!=='POST'){res.writeHead(404);res.end();return;}
 const origin='http://127.0.0.1:'+server.address().port;
 if(req.headers.origin!==origin){res.writeHead(403);res.end();return;}
 let body='';for await(const chunk of req){body+=chunk;if(body.length>1024)throw Error('fixture body');}
 const fields=new URLSearchParams(body);
 if(url.pathname==='/begin'){
  const result=await contract.begin({clientId,callback,requested:fields.get('intent')==='yes'});
  if(result.kind==='skipped'||result.kind==='already-connected'){redirect(res,callback);return;}
  transaction=result.transaction;
  html(res,'<h1>Separate messaging permission</h1><p>Only authorize messaging for your own account. This is a synthetic test; no Telegram content is accessed.</p><form method="post" action="/consent"><button name="choice" value="yes">Continue to official authorization (fixture)</button><button name="choice" value="no">Cancel</button></form>');return;
 }
 if(url.pathname==='/consent'){
  const result=await contract.advance({transaction,ownerApproved:fields.get('choice')==='yes'});
  if(result.kind==='cancelled'){redirect(res,result.callback);return;}
  html(res,'<h1>Simulated official Telegram owner approval</h1><form method="post" action="/official"><button name="approval" value="yes">Approve synthetic authorization</button></form>');return;
 }
 if(url.pathname==='/official'&&fields.get('approval')==='yes'){
  approved=true;const result=await contract.finish({transaction,privateServiceResult:privateProof});redirect(res,result.callback);return;
 }
 res.writeHead(403);res.end();
 }catch{res.writeHead(400);res.end('Synthetic flow rejected');}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true});
try{
 const context=await browser.newContext({ignoreHTTPSErrors:true}); // ephemeral local cert only
 await context.route('**/*',route=>{const target=route.request().url();if(target===callback)return route.continue();if(target.startsWith(origin+'/'))return route.continue();return route.abort();});
 const page=await context.newPage();page.on('console',msg=>{if(msg.type()==='error')console.log('Fixture browser:',msg.text());});page.on('requestfailed',request=>console.log('Fixture request failed:',new URL(request.url()).pathname,request.failure()?.errorText));
 const launch=async checked=>{await page.goto(origin);const checkbox=page.getByLabel('Also connect Shellagram (new Telegram access requires your approval)');await checkbox.waitFor();assert.equal(await checkbox.isChecked(),false);if(checked)await checkbox.check();await page.getByRole('button',{name:'Continue with Telegram (fixture)'}).click();};
 const returned=async()=>{await page.waitForURL(callback);assert.equal(await page.getByRole('heading',{name:'Returned to originating fixture app'}).isVisible(),true);};
 await launch(false);await returned();assert.equal(consentChecks,0);assert.equal(officialChecks,0);
 await launch(true);await page.getByRole('heading',{name:'Separate messaging permission'}).waitFor();assert.equal(officialChecks,0);
 await page.getByRole('button',{name:'Cancel'}).click();await returned();assert.equal(officialChecks,0);
 await launch(true);await page.getByRole('button',{name:'Continue to official authorization (fixture)'}).click();await page.getByRole('heading',{name:'Simulated official Telegram owner approval'}).waitFor();assert.equal(officialChecks,0);
 await page.getByRole('button',{name:'Approve synthetic authorization'}).click();await returned();assert.equal(officialChecks,1);
 existing=true;await launch(true);await returned();assert.equal(officialChecks,1);
 console.log('PASS actual Chromium synthetic UI: unchecked, cancel, two visible permission actions, exact original app return, and preexisting synthetic consent. No messaging or real credentials.');
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));await new Promise(resolve=>appServer.close(resolve));await rm(dir,{recursive:true,force:true});}
