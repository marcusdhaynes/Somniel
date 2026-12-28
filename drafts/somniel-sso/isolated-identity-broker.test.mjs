import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes,createHash} from 'node:crypto';
import {createIsolatedIdentityBroker} from './isolated-identity-broker.mjs';
const random=()=>randomBytes(32).toString('base64url');
const callback='https://fixture-app.invalid/sso/callback',other='https://other-app.invalid/sso/callback';
function fixture(){
 let now=0,live=true;const serverAuthority=Symbol(),providerAuthority=Symbol(),verifier=random(),state=random(),browserBinding=random();
 const broker=createIsolatedIdentityBroker({issuer:'https://auth.invalid/',clients:{app:{origin:'https://fixture-app.invalid',callback},other:{origin:'https://other-app.invalid',callback:other}},now:()=>now,
  verifyProviderSession:async c=>c===providerAuthority?{sub:'synthetic-owner',sessionBinding:'synthetic-session',access_token:'never returned'}:null,
  authenticateClient:async (id,c)=>id==='app'&&c===serverAuthority,
  verifyLiveSession:async()=>live});
 const request=(extra={})=>broker.request({clientId:'app',callback,state,browserBinding,challenge:createHash('sha256').update(verifier).digest('base64url'),...extra});
 const authorize=(transaction,extra={})=>broker.authorize({transaction,browserBinding,providerContext:providerAuthority,...extra});
 const exchange=(code,extra={})=>broker.exchange({clientId:'app',callback,code,verifier,clientContext:serverAuthority,...extra});
 const getCode=async()=>new URL(await authorize(await request())).searchParams.get('code');
 return {request,authorize,exchange,getCode,state,other,advance:ms=>now+=ms,revoke:()=>live=false};
}
test('exact return contains only code/state and exchanges identity-only server-side',async()=>{
 const f=fixture(),url=new URL(await f.authorize(await f.request()));assert.equal(url.origin+url.pathname,callback);assert.deepEqual([...url.searchParams.keys()],['code','state']);assert.equal(url.searchParams.get('state'),f.state);
 const result=await f.exchange(url.searchParams.get('code'));assert.deepEqual(Object.keys(result),['issuer','audience','subject','sessionBinding','expiresAt']);assert.equal(result.subject,'synthetic-owner');assert.equal(result.audience,'app');await assert.rejects(f.exchange(url.searchParams.get('code')));
});
test('rejects open redirect, wrong browser, forged provider context',async()=>{
 const f=fixture();await assert.rejects(f.request({callback:'https://evil.invalid/'}));const tx=await f.request();
 await assert.rejects(f.authorize(tx,{browserBinding:random()}));await assert.rejects(f.authorize(tx,{providerContext:{sub:'synthetic-owner'}}));await f.authorize(tx);await assert.rejects(f.authorize(tx));
});
test('rejects wrong client, verifier and non-server client context',async()=>{
 const f=fixture(),code=await f.getCode();
 await assert.rejects(f.exchange(code,{clientId:'other',callback:f.other}));await assert.rejects(f.exchange(code,{verifier:random()}));await assert.rejects(f.exchange(code,{clientContext:{}}));await f.exchange(code);
});
test('expires transactions and codes, rejects revoked session',async()=>{
 const f=fixture(),tx=await f.request();f.advance(120001);await assert.rejects(f.authorize(tx));const code=await f.getCode();f.advance(30001);await assert.rejects(f.exchange(code));const another=await f.getCode();f.revoke();await assert.rejects(f.exchange(another));
});
test('parallel redeem yields exactly one successful exchange',async()=>{
 const f=fixture(),code=await f.getCode();const results=await Promise.allSettled([f.exchange(code),f.exchange(code)]);assert.equal(results.filter(x=>x.status==='fulfilled').length,1);
});
