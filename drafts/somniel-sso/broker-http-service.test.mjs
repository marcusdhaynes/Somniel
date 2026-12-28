import {openBrokerHttpService} from './broker-http-service.mjs';import {openDurableBroker,verifyIdentityAssertion} from './durable-broker.mjs';
import {createServer} from 'node:http';import {generateKeyPair} from 'jose';import {randomBytes,createHash} from 'node:crypto';
import {mkdtemp,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';import test from 'node:test';import assert from 'node:assert/strict';
const random=()=>randomBytes(32).toString('base64url'),h=x=>createHash('sha256').update(x).digest('base64url');
for(const returnsState of [true,false])test('HTTP service: exact return and signed identity exchange; provider state='+returnsState,async t=>{
 const dir=await mkdtemp(join(tmpdir(),'broker-http-'));const server=createServer((req,res)=>service.handler(req,res));let service;
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 const {privateKey,publicKey}=await generateKeyPair('ES256');const issuer='https://identity.invalid/',callback='https://app.invalid/sso/callback',clients={app:{origin:'https://app.invalid',callback}};
 const sub='94b09f74-0e3c-4a20-876a-633165fed987',binding=random(),authority=Symbol(),secret=random(),authenticate=async(id,r)=>id==='app'&&r.headers.authorization==='Bearer '+secret;
 const broker=openDurableBroker({filename:join(dir,'broker.sqlite'),issuer,clients,signingKey:privateKey,keyId:'fixture-key',authenticateClient:authenticate,verifyLiveSession:async()=>true,verifyProviderSession:async c=>c===authority?{sub,sessionBinding:binding}:null});
 let expectedState,expectedBrowser;
 service=openBrokerHttpService({filename:join(dir,'http.sqlite'),origin,clients,broker,authenticateClient:authenticate,allowLoopbackHttpFixture:true,
 centralAuthentication:{authorizeEndpoint:'https://provider.invalid/authorize',callbackReturnsState:returnsState,begin:async x=>{expectedState=x.state;expectedBrowser=x.browserBinding;return{redirect:'https://provider.invalid/authorize?state='+x.state};},complete:async x=>{assert.equal(x.state,expectedState);assert.equal(x.browserBinding,expectedBrowser);assert.equal(x.code,'synthetic-provider-code');return authority;}}});
 t.after(async()=>{await new Promise(r=>server.close(r));service.close();broker.close();await rm(dir,{recursive:true,force:true});});
 const request=(path,options={})=>fetch(origin+path,{redirect:'manual',...options});
 const nonce=random(),state=random(),verifier=random(),body=JSON.stringify({clientId:'app',callback,state,nonce,challenge:h(verifier)}),headers={'Content-Type':'application/json',Authorization:'Bearer '+secret};
 assert.equal((await request('/internal/launch',{method:'POST',headers:{'Content-Type':'application/json'},body})).status,403);
 const launch=await request('/internal/launch',{method:'POST',headers,body});assert.equal(launch.status,200);const target=new URL((await launch.json()).redirect);
 const enter=await request(target.pathname+target.search);assert.equal(enter.status,200);const markup=await enter.text(),csrf=markup.match(/name="csrf" value="([^"]+)"/)[1],cookie=enter.headers.get('set-cookie').split(';')[0];
 assert.match(markup,/requesting app only/);assert.equal((await request(target.pathname+target.search)).status,403);assert.equal((await request('/sso/continue',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded',Cookie:cookie,Origin:'https://evil.invalid'},body:'csrf='+csrf})).status,403);
 const p=await request('/sso/continue',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded',Cookie:cookie,Origin:origin},body:'csrf='+csrf});assert.equal(p.status,303);assert.equal(new URL(p.headers.get('location')).origin,'https://provider.invalid');
 assert.equal((await request('/sso/provider/callback?code=synthetic-provider-code&state='+random(),{headers:{Cookie:cookie}})).status,403);
 const done=await request('/sso/provider/callback?code=synthetic-provider-code'+(returnsState?'&state='+expectedState:''),{headers:{Cookie:cookie}});assert.equal(done.status,303);const final=new URL(done.headers.get('location'));assert.equal(final.origin+final.pathname,callback);assert.equal(final.searchParams.get('state'),state);
 const code=final.searchParams.get('code'),tokenBody=JSON.stringify({clientId:'app',callback,code,verifier});
 assert.equal((await request('/internal/token',{method:'POST',headers:{'Content-Type':'application/json'},body:tokenBody})).status,403);
 const token=await request('/internal/token',{method:'POST',headers,body:tokenBody});assert.equal(token.status,200);const result=await token.json();assert.deepEqual(Object.keys(result),['identity_assertion']);
 const verified=await verifyIdentityAssertion({assertion:result.identity_assertion,issuer,clientId:'app',nonce,verificationKey:publicKey,keyId:'fixture-key'});assert.equal(verified.subject,sub);
 assert.equal((await request('/internal/token',{method:'POST',headers,body:tokenBody})).status,403);
});
