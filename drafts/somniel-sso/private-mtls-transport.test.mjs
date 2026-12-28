import {createPrivateMtlsFetch} from './private-mtls-fetch.mjs';
import {createOwnerLivenessHandler} from './private-owner-liveness-http.mjs';
import {createServer} from 'node:https';import {X509Certificate,randomBytes} from 'node:crypto';import {execFileSync} from 'node:child_process';import {mkdtemp,rm,readFile,writeFile} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';import test from 'node:test';import assert from 'node:assert/strict';
test('real local mTLS liveness transport: certificate-pinned caller and peer, exact owner boolean only',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'private-mtls-'));const openssl=args=>execFileSync('openssl',args,{cwd:dir,stdio:'ignore'});
 openssl(['req','-x509','-newkey','rsa:2048','-nodes','-keyout','ca.key','-out','ca.pem','-days','1','-subj','/CN=Synthetic pilot CA']);
 async function cert(name,usage){openssl(['req','-new','-newkey','rsa:2048','-nodes','-keyout',name+'.key','-out',name+'.csr','-subj','/CN='+name]);await writeFile(join(dir,name+'.ext'),'subjectAltName=IP:127.0.0.1\nextendedKeyUsage='+usage+'\n');openssl(['x509','-req','-in',name+'.csr','-CA','ca.pem','-CAkey','ca.key','-CAcreateserial','-out',name+'.pem','-days','1','-extfile',name+'.ext']);return {cert:await readFile(join(dir,name+'.pem')),key:await readFile(join(dir,name+'.key'))};}
 const ca=await readFile(join(dir,'ca.pem')),serverCert=await cert('server','serverAuth'),client=await cert('client','clientAuth'),wrong=await cert('wrong','clientAuth');
 const expected=new X509Certificate(client.cert).fingerprint256,serverFingerprint=new X509Certificate(serverCert.cert).fingerprint256,uid='94b09f74-0e3c-4a20-876a-633165fed987',binding=randomBytes(32).toString('base64url'),identity={uid,telegramId:'111',binding};
 const handler=createOwnerLivenessHandler({authenticatePrivateService:req=>req.socket.authorized===true&&req.socket.getPeerCertificate().fingerprint256===expected,verifyLiveOwner:async v=>JSON.stringify(v)===JSON.stringify(identity)?{...identity,ownerOnly:true}:null});
 const s=createServer({...serverCert,ca,requestCert:true,rejectUnauthorized:true,minVersion:'TLSv1.3'},handler);await new Promise(r=>s.listen(0,'127.0.0.1',r));t.after(async()=>{await new Promise(r=>s.close(r));await rm(dir,{recursive:true,force:true});});
 const origin='https://127.0.0.1:'+s.address().port,url=origin+'/private/session-owner/check',f=createPrivateMtlsFetch({origin,ca,...client,serverFingerprint}),headers={'Content-Type':'application/json'};
 const ok=await f(url,{method:'POST',headers,body:JSON.stringify(identity)});assert.equal(ok.status,200);assert.deepEqual(await ok.json(),{live:true});
 const mismatch=await f(url,{method:'POST',headers,body:JSON.stringify({...identity,telegramId:'222'})});assert.deepEqual(await mismatch.json(),{live:false});
 const invalid=createPrivateMtlsFetch({origin,ca,...wrong,serverFingerprint});assert.equal((await invalid(url,{method:'POST',headers,body:JSON.stringify(identity)})).status,403);
 const wrongPeer=createPrivateMtlsFetch({origin,ca,...client,serverFingerprint:new X509Certificate(wrong.cert).fingerprint256});await assert.rejects(wrongPeer(url,{method:'POST',headers,body:JSON.stringify(identity)}));
 await assert.rejects(f('https://example.invalid/private/session-owner/check',{method:'POST',headers,body:JSON.stringify(identity)}));
});
