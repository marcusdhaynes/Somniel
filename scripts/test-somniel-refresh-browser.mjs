// Strict synthetic rotation authority, two real Chromium pages, no user data
// or live Supabase endpoints. The historical baseline reproduces the defect.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const baseline='c1e3a6a83e9a4db018e587990b120a4e367ee3f5';
const modulePath='public/somniel-login/v1/identity.mjs';
const old=execFileSync('git',['show',baseline+':'+modulePath],{encoding:'utf8'});
const fresh=readFileSync(modulePath,'utf8');
const states={base:{n:0,calls:[]},candidate:{n:0,calls:[]}};
let releaseBaseRace;
const baseRaceGate=new Promise(r=>{releaseBaseRace=r;});
const server=createServer(async(req,res)=>{
 const p=new URL(req.url,'http://localhost');
 const variant=p.pathname.split('/')[1],state=states[variant];
 const respond=(s,o,code=200)=>{res.writeHead(code,{'content-type':s,'cache-control':'no-store'});res.end(o);};
 if(!state)return respond('text/plain','Not found',404);
 if(p.pathname.endsWith('/identity.mjs'))return respond('text/javascript',variant==='base'?old:fresh);
 if(p.pathname.endsWith('/fixture-token')){
  let body='';for await(const chunk of req)body+=chunk;
  body=JSON.parse(body);
  const grant=p.searchParams.get('grant_type');
  if(grant==='refresh_token'){
   const submitted=body.refresh_token;
   state.calls.push(submitted);
   if(variant==='base'&&state.calls.length===2)releaseBaseRace();
   if(submitted!=='refresh-'+state.n){
    await new Promise(r=>setTimeout(r,150));
    return respond('application/json',JSON.stringify({error_code:'refresh_token_not_found'}),400);
   }
  }
  const n=++state.n;
  if(variant==='base'&&grant==='refresh_token'&&state.calls.length===1)await Promise.race([baseRaceGate,new Promise(r=>setTimeout(r,1000))]);
  await new Promise(r=>setTimeout(r,35));
  return respond('application/json',JSON.stringify({access_token:'access-'+n,refresh_token:'refresh-'+n,expires_in:3600}));
 }
 // This fetcher uses only local synthetic credentials. The production
 // identity module still uses its exact normal request/rotation machinery.
 return respond('text/html','<!doctype html><meta charset="utf-8"><title>Local fake auth rotating tokens</title><script type="module">import {SomnielIdentity,SHARED_SESSION_KEY} from "./identity.mjs"; window.identity=new SomnielIdentity((url,opts)=>fetch("./fixture-token?"+new URL(url).searchParams,opts),Date.now,localStorage,{sessionKey:SHARED_SESSION_KEY});window.ready=true;</script>');
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const endpoint='http://127.0.0.1:'+server.address().port+'/';
let browser;
try{
 browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}),headless:true,args:['--no-sandbox']});
 for(const variant of ['base',...Array(20).fill('candidate')]){
  states[variant]={n:0,calls:[]};
  const ctx=await browser.newContext();
  // Block accidental requests beyond the fixture.
  await ctx.route('**/*',route=>route.request().url().startsWith(endpoint)?route.continue():route.abort());
  const [a,b]=await Promise.all([ctx.newPage(),ctx.newPage()]);
  await Promise.all([a.goto(endpoint+variant+'/'),b.goto(endpoint+variant+'/')]);
  await Promise.all([a.waitForFunction(()=>window.ready),b.waitForFunction(()=>window.ready)]);
  assert.equal(await a.evaluate(()=>!!navigator.locks),true,'real browser Web Locks API');
  await a.evaluate(()=>window.identity.signIn('fixture@example.invalid','fake-password-never-used'));
  const act=async page=>page.evaluate(async()=>{try{return await identity.restore()}catch(e){return e.message}});
  const result=await Promise.all([act(a),act(b)]);
  const key='somniel.identity.shared.v1';
  if(variant==='candidate'){
   assert.deepEqual(result,[true,true]);
   // Chromium propagates DOM storage across renderer processes asynchronously.
   // Check both independent tabs converge, not a stale immediate observation.
   await Promise.all([a,b].map(p=>p.waitForFunction(({key})=>localStorage.getItem(key)==='refresh-3',{key},{timeout:1500})));
   assert.ok([['refresh-1','refresh-2'],['refresh-1','refresh-1','refresh-2']].some(x=>JSON.stringify(x)===JSON.stringify(states[variant].calls)));
   // Re-open another page; using the latest strictly valid persisted token
   // proves this isn't merely an in-memory false-positive success.
   await Promise.all([a.close(),b.close()]);
   const reopened=await ctx.newPage();await reopened.goto(endpoint+variant+'/');await reopened.waitForFunction(()=>window.ready);
   assert.equal(await act(reopened),true);
   const finalStored=await reopened.evaluate(key=>localStorage.getItem(key),key);
   assert.equal(finalStored,'refresh-4');assert.equal(states[variant].calls.at(-1),'refresh-3');
   console.log(JSON.stringify({variant,result,finalStored,calls:states[variant].calls,reopened:true}));
  }else{
   assert.ok(result.some(x=>typeof x==='string'),'historical race reproduced');
   await Promise.all([a,b].map(p=>p.waitForFunction(key=>localStorage.getItem(key)===null,key,{timeout:1500})));
   const finalStored=await a.evaluate(key=>localStorage.getItem(key),key);
   assert.equal(finalStored,null,'historical stale failure erased new token');
   assert.deepEqual(states[variant].calls,['refresh-1','refresh-1']);
   console.log(JSON.stringify({variant,result,finalStored,calls:states[variant].calls}));
  }
  await ctx.close();
 }
}finally{await browser?.close();server.close();}
