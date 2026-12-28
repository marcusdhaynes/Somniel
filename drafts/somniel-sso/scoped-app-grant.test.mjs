import {openDurableBroker} from './durable-broker.mjs';import {generateKeyPair} from 'jose';import {randomBytes,createHash} from 'node:crypto';import test from 'node:test';import assert from 'node:assert/strict';import {mkdtemp,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';
const rand=()=>randomBytes(32).toString('base64url'),hash=x=>createHash('sha256').update(x).digest('base64url');
test('app liveness requires own issued app grant, exact identity and server auth',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'app-grant-'));const {privateKey}=await generateKeyPair('ES256');const sub='94b09f74-0e3c-4a20-876a-633165fed987',binding=rand(),browser=rand(),app='app',callback='https://app.invalid/sso/callback',v=rand(),provider=Symbol(),auth=Symbol();let live=true;
 const opts={filename:join(dir,'broker.sqlite'),issuer:'https://auth.invalid/',clients:{app:{origin:'https://app.invalid',callback},other:{origin:'https://other.invalid',callback:'https://other.invalid/sso/callback'}},signingKey:privateKey,keyId:'fixture',authenticateClient:async (id,c)=>c===auth,verifyProviderSession:async x=>x===provider?{sub,sessionBinding:binding}:null,verifyLiveSession:async()=>live};
 let broker=openDurableBroker(opts);t.after(async()=>{broker.close();await rm(dir,{recursive:true,force:true});});
 const grant={clientId:app,subject:sub,sessionBinding:binding,clientContext:auth};
 assert.equal(await broker.verifyAppGrant(grant),false);
 const tx=broker.begin({clientId:app,callback,state:rand(),nonce:rand(),challenge:hash(v),browserBinding:browser}),url=await broker.authorize({transaction:tx,browserBinding:browser,providerContext:provider});
 await broker.exchange({clientId:app,callback,code:new URL(url).searchParams.get('code'),verifier:v,clientContext:auth});
 assert.equal(await broker.verifyAppGrant(grant),true);assert.equal(await broker.verifyAppGrant({...grant,clientId:'other'}),false);assert.equal(await broker.verifyAppGrant({...grant,clientContext:null}),false);
 broker.close();broker=openDurableBroker(opts);assert.equal(await broker.verifyAppGrant(grant),true);live=false;assert.equal(await broker.verifyAppGrant(grant),false);
});
