import {createBrokerAppAdapter} from './broker-app-adapter.mjs';
import {createIsolatedIdentityBroker} from './isolated-identity-broker.mjs';
import {randomBytes} from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
const appOrigin='https://fixture-app.invalid',issuer='https://auth.invalid/',callback=appOrigin+'/sso/callback',cv=x=>x.split(';')[0].split('=')[1];
function fixture(){
 let live=true;const browserBinding=randomBytes(32).toString('base64url'),authority=Symbol(),provider=Symbol(),verify=async()=>live;
 const broker=createIsolatedIdentityBroker({issuer,clients:{app:{origin:appOrigin,callback}},now:()=>0,verifyLiveSession:verify,authenticateClient:async(id,c)=>id==='app'&&c===authority,verifyProviderSession:async c=>c===provider?{sub:'fixture-owner',sessionBinding:'fixture-session'}:null});
 const app=createBrokerAppAdapter({appOrigin,issuer,clientId:'app',now:()=>0,requestBroker:async x=>issuer+'sso/login?transaction='+await broker.request({...x,browserBinding}),exchangeBroker:x=>broker.exchange({...x,clientContext:authority}),verifyLiveSession:verify});
 return {app,begin:()=>app.begin({origin:appOrigin,method:'POST',csrfVerified:true}),authorize:async r=>broker.authorize({transaction:new URL(r).searchParams.get('transaction'),browserBinding,providerContext:provider}),revoke:()=>live=false};
}
test('end-to-end app identity, opaque cookie and revocation',async()=>{
 const f=fixture(),start=await f.begin(),url=await f.authorize(start.redirect);assert.match(start.setCookie,/HttpOnly/);
 const result=await f.app.finish({url,browserBinding:cv(start.setCookie)}),local=cv(result.setCookies[1]);
 assert.equal(result.redirect,appOrigin+'/');assert.deepEqual(await f.app.identity(local),{sub:'fixture-owner'});
 assert.equal(await f.app.identity('fixture-session'),null);f.revoke();assert.equal(await f.app.identity(local),null);
});
test('app CSRF, callback binding, replay and local logout',async()=>{
 const f=fixture();await assert.rejects(f.app.begin({origin:'https://evil.invalid',method:'POST',csrfVerified:true}));await assert.rejects(f.app.begin({origin:appOrigin,method:'POST',csrfVerified:false}));
 const start=await f.begin(),url=await f.authorize(start.redirect),binding=cv(start.setCookie);
 await assert.rejects(f.app.finish({url,browserBinding:randomBytes(32).toString('base64url')}));
 const wrong=new URL(url);wrong.searchParams.set('state',randomBytes(32).toString('base64url'));await assert.rejects(f.app.finish({url:wrong.href,browserBinding:binding}));
 const result=await f.app.finish({url,browserBinding:binding});await assert.rejects(f.app.finish({url,browserBinding:binding}));
 const local=cv(result.setCookies[1]);assert.throws(()=>f.app.logout({origin:appOrigin,method:'POST',csrfVerified:false,local}));f.app.logout({origin:appOrigin,method:'POST',csrfVerified:true,local});assert.equal(await f.app.identity(local),null);
});
