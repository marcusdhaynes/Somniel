import test from 'node:test';
import assert from 'node:assert/strict';
import {SomnielIdentity,SHARED_SESSION_KEY as KEY,SHARED_SESSION_TS_KEY as TS,SHARED_EPOCH_KEY as EPOCH,KEEP_SIGNED_IN_KEY as KEEP,LOGOUT_TOMBSTONE_KEY as LOGOUT} from '../public/somniel-login/v1/identity.mjs';
const makeStorage=()=>{const m=new Map;return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};};
let local,session,cookies,now,locks,used;
function setup({withLocks=false,host='marcusdhaynes.github.io'}={}){
 local=makeStorage();session=makeStorage();cookies=new Map;now=10000;used=[];
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{...(withLocks?{locks:{request:async(name,work)=>{used.push(name);const prior=locks.get(name)||Promise.resolve();let free;const next=new Promise(r=>{free=r});locks.set(name,next);await prior;try{return await work();}finally{free();}}}}:{})}});
 locks=new Map;
 globalThis.localStorage=local;globalThis.sessionStorage=session;
 globalThis.location={hostname:host,protocol:'https:',origin:'https://'+host};
 globalThis.document={get cookie(){return [...cookies.entries()].map(([k,v])=>k+'='+encodeURIComponent(v)).join('; ')},set cookie(s){const [pair,...attrs]=s.split(';');const eq=pair.indexOf('=');const k=pair.slice(0,eq),v=decodeURIComponent(pair.slice(eq+1));if(attrs.some(a=>a.trim()==='Max-Age=0'))cookies.delete(k);else cookies.set(k,v);}};
}
const resp=(data,ok=true,status=200)=>({ok,status,json:async()=>data});
const token=(n)=>({access_token:'access-'+n,refresh_token:'refresh-'+n,expires_in:3600});
const fixture=({onRefresh=()=>{},refreshError=null}={})=>{
 let n=0;const seen=[];
 const fetcher=async (url,options)=>{
  const kind=new URL(url).searchParams.get('grant_type');
  if(kind==='password'||kind==='pkce')return resp(token(++n));
  if(kind==='refresh_token'){
   const value=JSON.parse(options.body).refresh_token;seen.push(value);
   const valid=value==='refresh-'+n;
   await onRefresh(value,n);
   if(refreshError)return resp({error_code:refreshError},false,refreshError==='refresh_token_not_found'?400:503);
   if(!valid)return resp({error_code:'refresh_token_not_found'},false,400);
   return resp(token(++n));
  }
  return resp({});
 };
 return {seen,identity:(storage=local,key=KEY)=>new SomnielIdentity(fetcher,()=>++now,storage,{sessionKey:key})};
};
for(const withLocks of [true,false])test('two concurrent tab restores + stale in-memory force refresh, webLocks='+withLocks,async()=>{
 setup({withLocks});const f=fixture();const a=f.identity(),b=f.identity(),c=f.identity();local.setItem(KEEP,'1');
 await a.signIn('x@example.invalid','password');
 const epoch=local.getItem(EPOCH);
 assert.deepEqual(await Promise.all([b.restore(),c.restore()]),[true,true]);
 assert.deepEqual(f.seen,['refresh-1','refresh-2']);
 assert.equal(local.getItem(KEY),'refresh-3');
 assert.equal(await a.authenticatedToken({forceRefresh:true}),'access-4');
 assert.equal(f.seen.at(-1),'refresh-3');
 assert.equal(local.getItem(EPOCH),epoch);assert.equal(local.getItem(KEEP),'1');
 if(withLocks)assert.ok(used.length>=3);
});
test('fresh cookie takes precedence over stale localStorage mirror',async()=>{
 setup({host:'app.somniel.com'});const f=fixture();const a=f.identity();local.setItem(KEEP,'1');
 await a.signIn('x@example.invalid','password');const first=local.getItem(KEY),firstTs=local.getItem(TS);
 await a.authenticatedToken({forceRefresh:true});
 const newToken=cookies.get(KEY);assert.notEqual(first,newToken);
 local.setItem(KEY,first);local.setItem(TS,firstTs);
 assert.equal(await f.identity().restore(),true);assert.equal(f.seen.at(-1),newToken);
});
test('in-flight stale failure does not erase a newer token in same epoch; retry uses winner',async()=>{
 setup();let release,started;const gate=new Promise(r=>release=r),ready=new Promise(r=>started=r);
 let first=true;const calls=[];
 const fetcher=async(url,options)=>{const value=JSON.parse(options.body).refresh_token;calls.push(value);if(first){first=false;started();await gate;return resp({error_code:'refresh_token_not_found'},false,400);}assert.equal(value,'other-tab-refresh');return resp(token(99));};
 local.setItem(KEY,'stale');local.setItem(EPOCH,'100');local.setItem(TS,'150');local.setItem(KEEP,'1');
 const a=new SomnielIdentity(fetcher,()=>++now,local,{sessionKey:KEY});const pending=a.restore();await ready;
 local.setItem(KEY,'other-tab-refresh');local.setItem(TS,'200');release();
 assert.equal(await pending,true);assert.deepEqual(calls,['stale','other-tab-refresh']);assert.equal(local.getItem(KEY),'refresh-99');assert.equal(local.getItem(KEEP),'1');
});
test('transient refresh failure preserves exact stored token and keep preference',async()=>{
 setup();const f=fixture({refreshError:'unexpected_failure'});await f.identity().signIn('x@example.invalid','password');local.setItem(KEEP,'1');
 const old=local.getItem(KEY);await assert.rejects(f.identity().restore());assert.equal(local.getItem(KEY),old);assert.equal(local.getItem(KEEP),'1');
});
test('confirmed invalid unchanged token clears only its shared identity',async()=>{
 setup();const f=fixture({refreshError:'refresh_token_not_found'});await f.identity().signIn('x@example.invalid','password');local.setItem('unrelated-app-state','preserve');
 await assert.rejects(f.identity().restore());assert.equal(local.getItem(KEY),null);assert.equal(local.getItem('unrelated-app-state'),'preserve');
});
test('in-flight success must not overwrite newer independent login or explicit logout',async()=>{
 for(const logout of [false,true]){
  setup();let release,started;const gate=new Promise(r=>release=r),ready=new Promise(r=>started=r);
  local.setItem(KEY,'old');local.setItem(EPOCH,'100');local.setItem(TS,'150');
  const a=new SomnielIdentity(async()=>{started();await gate;return resp(token(99));},()=>++now,local,{sessionKey:KEY});
  const pending=a.restore();await ready;
  if(logout){local.setItem(LOGOUT,'9000');local.removeItem(KEY);local.removeItem(TS);local.removeItem(EPOCH);}
  else{local.setItem(KEY,'new-account');local.setItem(EPOCH,'200');local.setItem(TS,'250');}
  release();await assert.rejects(pending,/Session ended|Signed out/);
  assert.equal(local.getItem(KEY),logout?null:'new-account');assert.equal(a.signedIn,false);
 }
});
test('explicit restoration keeps intended token rather than switching onto unrelated stored identity',async()=>{
 setup();local.setItem(KEY,'other-account');local.setItem(EPOCH,'100');local.setItem(TS,'150');
 const a=new SomnielIdentity(async(url,options)=>{assert.equal(JSON.parse(options.body).refresh_token,'explicit-account');return resp(token(99));},()=>++now,local,{sessionKey:KEY});
 assert.equal(await a.restoreWith('explicit-account'),true);assert.equal(local.getItem(KEY),'refresh-99');
});

test('same-token timestamp propagation never retries a consumed refresh credential',async()=>{
 setup();local.setItem(KEY,'old-token');local.setItem(EPOCH,'100');local.setItem(TS,'150');
 let calls=0;
 const a=new SomnielIdentity(async(url,options)=>{
  assert.equal(JSON.parse(options.body).refresh_token,'old-token');calls++;
  // Real Chromium can propagate the preceding tab's storage metadata
  // after the next tab acquired the Web Lock, but the actual token is unchanged.
  local.setItem(TS,'200');
  return resp(token(99));
 },()=>++now,local,{sessionKey:KEY});
 assert.equal(await a.restore(),true);assert.equal(calls,1);assert.equal(local.getItem(KEY),'refresh-99');
});

test('invalid stale refresh waits for delayed renderer token propagation and retries once',async()=>{
 setup();local.setItem(KEY,'old');local.setItem(EPOCH,'100');local.setItem(TS,'150');
 const calls=[];
 const a=new SomnielIdentity(async(url,options)=>{
  const submitted=JSON.parse(options.body).refresh_token;calls.push(submitted);
  if(submitted==='old'){
   setTimeout(()=>{local.setItem(KEY,'newer');local.setItem(TS,'250');},20);
   return resp({error_code:'refresh_token_not_found'},false,400);
  }
  assert.equal(submitted,'newer');return resp(token(99));
 },()=>++now,local,{sessionKey:KEY});
 assert.equal(await a.restore(),true);assert.deepEqual(calls,['old','newer']);assert.equal(local.getItem(KEY),'refresh-99');
});
