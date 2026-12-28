/** Closed-loop synthetic integration: actual central and private Shellagram
 * HTTP servers, signed service request, no real provider/Telegram/network data.
 */
import {createServer} from 'node:http';
import {generateKeyPair} from 'jose';
import {randomBytes,createHash} from 'node:crypto';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';import {join} from 'node:path';import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {openDurableBroker,verifyIdentityAssertion} from './durable-broker.mjs';
import {openBrokerHttpService} from './broker-http-service.mjs';
import {createPrivateOwnerConsentClient} from './private-owner-consent-client.mjs';
const {openPrivateOwnerConsentHttp}=await import(pathToFileURL(process.env.SHELLAGRAM_OWNER_FIXTURE_PATH).href);
const rand=()=>randomBytes(32).toString('base64url'),h=x=>createHash('sha256').update(x).digest('base64url'),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const dir=await mkdtemp(join(tmpdir(),'central-owner-loop-'));
let shell,central;
const privateServer=createServer((q,r)=>shell.handler(q,r)),centralServer=createServer((q,r)=>central.handler(q,r));
await new Promise(r=>privateServer.listen(0,'127.0.0.1',r));await new Promise(r=>centralServer.listen(0,'127.0.0.1',r));
const serviceOrigin='http://127.0.0.1:'+privateServer.address().port,origin='http://127.0.0.1:'+centralServer.address().port;
const issuer='https://identity.invalid/',callback='https://fixture-app.invalid/sso/callback',clients={app:{origin:'https://fixture-app.invalid',callback}};
const uid='94b09f74-0e3c-4a20-876a-633165fed987',binding=rand(),tabletBinding=rand(),context=rand(),tabletContext=rand(),missingContext=rand(),missingBinding=rand(),machineSecret=rand(),appSecret=rand();
const signing=await generateKeyPair('ES256'),privateSigning=await generateKeyPair('ES256');
const contexts=new Map([[context,{uid,telegramId:'111',binding,ownerOnly:true}],[tabletContext,{uid,telegramId:'111',binding:tabletBinding,ownerOnly:true}],[missingContext,{uid,telegramId:null,binding:missingBinding,ownerOnly:true}]]);
const live=async x=>x.uid===uid&&x.telegramId==='111'&&[binding,tabletBinding].includes(x.binding);
let approved=0,finish,revoked=0,serviceCalls=0;
const telegram={configured:true,authorize:async ({onQR})=>{approved++;onQR('data:image/png;base64,c3ludGhldGlj',Date.now()+10000);return new Promise(r=>finish=r);},withClient:async(s,fn)=>fn({}),verifiedSelf:async()=>({id:'111'}),disconnect:async()=>{revoked++;},cleanupPending:async()=>{}};
const shellOptions={filename:join(dir,'service.sqlite'),ownerStoreFilename:join(dir,'owners.sqlite'),key:randomBytes(32),telegram,issuer,verificationKey:privateSigning.publicKey,keyId:'fixture-owner',authenticateService:async req=>{serviceCalls++;return req.headers.authorization==='Bearer '+machineSecret;},verifyLiveOwner:live};
shell=openPrivateOwnerConsentHttp(shellOptions);
const client=createPrivateOwnerConsentClient({serviceOrigin,issuer,signingKey:privateSigning.privateKey,keyId:'fixture-owner',verifyLiveOwner:async c=>contexts.get(c),serviceHeaders:async()=>({Authorization:'Bearer '+machineSecret}),allowLoopbackFixture:true});
const authenticate=async(id,req)=>id==='app'&&req.headers.authorization==='Bearer '+appSecret;
const broker=openDurableBroker({filename:join(dir,'broker.sqlite'),issuer,clients,signingKey:signing.privateKey,keyId:'fixture-identity',authenticateClient:authenticate,
 verifyProviderSession:async c=>contexts.has(c)?{sub:contexts.get(c).uid,sessionBinding:contexts.get(c).binding}:null,verifyLiveSession:async x=>x.sub===uid&&[binding,tabletBinding,missingBinding].includes(x.sessionBinding)});
let providerState,selectedContext=context;
central=openBrokerHttpService({filename:join(dir,'central.sqlite'),origin,clients,broker,authenticateClient:authenticate,allowLoopbackHttpFixture:true,ownerConsent:client,
 centralAuthentication:{authorizeEndpoint:'https://provider.invalid/authorize',callbackReturnsState:false,begin:async x=>{providerState=x.state;return {redirect:'https://provider.invalid/authorize?state='+x.state};},complete:async x=>{assert.equal(x.state,providerState);assert.equal(x.code,'synthetic-provider-code');return selectedContext;}}});
const request=(path,opts={})=>fetch(origin+path,{redirect:'manual',...opts});
async function login(checked){
 const nonce=rand(),state=rand(),verifier=rand(),header={'Content-Type':'application/json',Authorization:'Bearer '+appSecret};
 const l=await request('/internal/launch',{method:'POST',headers:header,body:JSON.stringify({clientId:'app',callback,nonce,state,challenge:h(verifier)})});
 assert.equal(l.status,200);const target=new URL((await l.json()).redirect),page=await request(target.pathname+target.search);
 const markup=await page.text();assert.match(markup,/Also connect Shellagram/);assert.doesNotMatch(markup,/name="shellagram"[^>]*checked/);
 const csrf=markup.match(/name="csrf" value="([^"]+)"/)[1],cookie=page.headers.get('set-cookie').split(';')[0],formHeaders={'Content-Type':'application/x-www-form-urlencoded',Origin:origin,Cookie:cookie};
 const p=await request('/sso/continue',{method:'POST',headers:formHeaders,body:'csrf='+csrf+(checked?'&shellagram=yes':'')});assert.equal(p.status,303);
 const result=await request('/sso/provider/callback?code=synthetic-provider-code',{headers:{Cookie:cookie}});return {result,cookie,formHeaders,header,nonce,state,verifier};
}
async function finishApp(f,res){
 let returnUrl;
 if(res.status===200){const markup=await res.text();assert.match(markup,/Shellagram not connected/);returnUrl=markup.match(/<a href="([^"]+)">Continue to app<\/a>/)[1].replaceAll('&amp;','&');}
 else{assert.equal(res.status,303);returnUrl=res.headers.get('location');}
 const out=new URL(returnUrl);assert.equal(out.origin+out.pathname,callback);assert.equal(out.searchParams.get('state'),f.state);
 const token=await request('/internal/token',{method:'POST',headers:f.header,body:JSON.stringify({clientId:'app',callback,code:out.searchParams.get('code'),verifier:f.verifier})});
 assert.equal(token.status,200);const body=await token.json();assert.deepEqual(Object.keys(body),['identity_assertion']);
 const id=await verifyIdentityAssertion({assertion:body.identity_assertion,issuer,clientId:'app',nonce:f.nonce,verificationKey:signing.publicKey,keyId:'fixture-identity'});assert.equal(id.subject,uid);
}
try{
 let f=await login(false);await finishApp(f,f.result);assert.equal(serviceCalls,0);assert.equal(approved,0);
 f=await login(true);assert.equal(f.result.status,200);let markup=await f.result.text();assert.match(markup,/Continue to official Telegram approval/);let csrf=markup.match(/name="csrf" value="([^"]+)"/)[1];
 const cancel=await request('/sso/owner',{method:'POST',headers:f.formHeaders,body:'csrf='+csrf+'&action=cancel'});await finishApp(f,cancel);assert.equal(approved,0);
 f=await login(true);markup=await f.result.text();csrf=markup.match(/name="csrf" value="([^"]+)"/)[1];assert.equal(approved,0);
 const a=await request('/sso/owner',{method:'POST',headers:f.formHeaders,body:'csrf='+csrf+'&action=approve'});assert.equal(a.status,303);await sleep(10);assert.equal(approved,1);
 const qr=await request('/sso/owner/status',{headers:{Cookie:f.cookie}});assert.equal(qr.status,200);assert.match(await qr.text(),/Official Telegram owner QR/);
 finish({session:'SYNTHETIC-OWNER-SESSION',account:{id:'111'}});await sleep(20);
 const done=await request('/sso/owner/status',{headers:{Cookie:f.cookie}});await finishApp(f,done);
 await shell.close();shell=openPrivateOwnerConsentHttp(shellOptions);
 assert.deepEqual(await client.ownerStatus({context:tabletContext}),{connected:true});
 await assert.rejects(client.ownerStatus({context:rand()}));
 f=await login(true);await finishApp(f,f.result);assert.equal(approved,1);assert.equal(revoked,0);
 selectedContext=missingContext;const calls=serviceCalls;f=await login(true);await finishApp(f,f.result);assert.equal(serviceCalls,calls);assert.equal(approved,1);
 console.log('PASS closed-loop central + private Shellagram HTTP: unchecked no contact, explicit owner approval, cancel, synthetic official QR, exact app return, signed identity, restart and authenticated same-account second device; unauthorized denied; no share grant or real messages.');
}finally{await new Promise(r=>centralServer.close(r));await new Promise(r=>privateServer.close(r));central.close();broker.close();await shell.close();await rm(dir,{recursive:true,force:true});}
