import {openDurableBroker,verifyIdentityAssertion} from './durable-broker.mjs';
import {generateKeyPair} from 'jose';
import {randomBytes,createHash} from 'node:crypto';
import {mkdtemp,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';
import test from 'node:test';import assert from 'node:assert/strict';
const nonce=()=>randomBytes(32).toString('base64url'),h=x=>createHash('sha256').update(x).digest('base64url');
const issuer='https://identity.invalid/',callback='https://app.invalid/sso/callback',sub='94b09f74-0e3c-4a20-876a-633165fed987',binding=nonce();
async function fixture(t){
 const dir=await mkdtemp(join(tmpdir(),'sso-durable-'));const {privateKey,publicKey}=await generateKeyPair('ES256');let now=1760000000000,live=true;
 const provider=Symbol(),client=Symbol(),v=nonce(),n=nonce(),state=nonce(),browser=nonce();
 const opts={filename:join(dir,'test.sqlite'),issuer,clients:{app:{origin:'https://app.invalid',callback},other:{origin:'https://other.invalid',callback:'https://other.invalid/sso/callback'}},signingKey:privateKey,keyId:'fixture-key',now:()=>now,verifyProviderSession:async c=>c===provider?{sub,sessionBinding:binding,upstreamToken:'never persisted'}:null,authenticateClient:async(id,c)=>id==='app'&&c===client,verifyLiveSession:async()=>live};
 let broker=openDurableBroker(opts);t.after(async()=>{broker.close();await rm(dir,{recursive:true,force:true});});
 const begin=()=>broker.begin({clientId:'app',callback,state,nonce:n,challenge:h(v),browserBinding:browser});
 const authorize=(transaction,extra={})=>broker.authorize({transaction,browserBinding:browser,providerContext:provider,...extra});
 const exchange=(code,extra={})=>broker.exchange({clientId:'app',callback,code,verifier:v,clientContext:client,...extra});
 const check=(assertion,extra={})=>verifyIdentityAssertion({assertion,issuer,clientId:'app',nonce:n,verificationKey:publicKey,keyId:'fixture-key',now:()=>now,...extra});
 return {begin,authorize,exchange,check,state,restart:()=>{broker.close();broker=openDurableBroker(opts);},advance:ms=>now+=ms,revoke:()=>live=false};
}
test('durable broker survives process restart, returns exact callback, signs restricted identity',async t=>{
 const f=await fixture(t),request=f.begin();f.restart();const url=new URL(await f.authorize(request));assert.equal(url.origin+url.pathname,callback);assert.equal(url.searchParams.get('state'),f.state);f.restart();
 const code=url.searchParams.get('code'),assertion=await f.exchange(code),p=await f.check(assertion);assert.equal(p.subject,sub);assert.equal(p.sessionBinding,binding);assert.deepEqual(Object.keys(p),['subject','sessionBinding','expiresAt','jti']);f.restart();await assert.rejects(f.exchange(code));await assert.rejects(f.check(assertion,{nonce:nonce()}));await assert.rejects(f.check(assertion,{clientId:'other'}));
});
test('atomic redeem and authorize prevent replay; wrong browser/provider/verifier and revoke fail',async t=>{
 const f=await fixture(t),request=f.begin();await assert.rejects(f.authorize(request,{browserBinding:nonce()}));await assert.rejects(f.authorize(request,{providerContext:{sub}}));
 const a=await Promise.allSettled([f.authorize(request),f.authorize(request)]);assert.equal(a.filter(x=>x.status==='fulfilled').length,1);
 const code=new URL(a.find(x=>x.status==='fulfilled').value).searchParams.get('code');await assert.rejects(f.exchange(code,{verifier:nonce()}));const e=await Promise.allSettled([f.exchange(code),f.exchange(code)]);assert.equal(e.filter(x=>x.status==='fulfilled').length,1);
 const next=new URL(await f.authorize(f.begin())).searchParams.get('code');f.revoke();await assert.rejects(f.exchange(next));
});
test('transaction, code and signature expiry enforced',async t=>{
 const f=await fixture(t),request=f.begin();f.advance(120001);await assert.rejects(f.authorize(request));
 const code=new URL(await f.authorize(f.begin())).searchParams.get('code');f.advance(30001);await assert.rejects(f.exchange(code));
 const ok=new URL(await f.authorize(f.begin())).searchParams.get('code'),assertion=await f.exchange(ok);await f.check(assertion);f.advance(60001);await assert.rejects(f.check(assertion));
});
