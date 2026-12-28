import {openDurableAppRP} from './durable-app-rp.mjs';import {openDurableBroker} from './durable-broker.mjs';
import {randomBytes} from 'node:crypto';import {generateKeyPair} from 'jose';import {mkdtemp,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';import test from 'node:test';import assert from 'node:assert/strict';
const random=()=>randomBytes(32).toString('base64url'),cv=x=>x.split(';')[0].split('=')[1];
test('durable broker/RP closed loop, app-bound signed identity and restart-safe local cookie',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'durable-rp-'));const {privateKey,publicKey}=await generateKeyPair('ES256');const issuer='https://identity.invalid/',brokerOrigin='https://identity.invalid',appOrigin='https://app.invalid',callback=appOrigin+'/sso/callback',sub='94b09f74-0e3c-4a20-876a-633165fed987',binding=random(),browser=random(),authority=Symbol(),provider=Symbol();let live=true;
 const verify=async()=>live;
 const broker=openDurableBroker({filename:join(dir,'broker.sqlite'),issuer,clients:{app:{origin:appOrigin,callback}},signingKey:privateKey,keyId:'fixture-key',verifyLiveSession:verify,verifyProviderSession:async x=>x===provider?{sub,sessionBinding:binding}:null,authenticateClient:async(id,c)=>id==='app'&&c===authority});
 const options={filename:join(dir,'rp.sqlite'),appOrigin,brokerOrigin,issuer,clientId:'app',keyId:'fixture-key',verificationKey:publicKey,verifyLiveSession:verify,privateLaunch:async x=>({redirect:brokerOrigin+'/sso/login?launch='+broker.begin({...x,browserBinding:browser})}),privateExchange:async x=>({identity_assertion:await broker.exchange({...x,clientContext:authority})})};
 let rp=openDurableAppRP(options);t.after(async()=>{rp.close();broker.close();await rm(dir,{recursive:true,force:true});});
 const begin=await rp.start({origin:appOrigin,method:'POST',csrfVerified:true});rp.close();rp=openDurableAppRP(options);
 const url=await broker.authorize({transaction:new URL(begin.redirect).searchParams.get('launch'),browserBinding:browser,providerContext:provider});
 await assert.rejects(rp.complete({url,browserBinding:random()}));const result=await rp.complete({url,browserBinding:cv(begin.setCookie)});await assert.rejects(rp.complete({url,browserBinding:cv(begin.setCookie)}));
 const local=cv(result.setCookies[1]);rp.close();rp=openDurableAppRP(options);assert.deepEqual(await rp.identity(local),{sub});assert.equal(await rp.identity(binding),null);live=false;assert.equal(await rp.identity(local),null);
 assert.throws(()=>rp.logout({origin:'https://evil.invalid',method:'POST',csrfVerified:true,token:local}));
});
