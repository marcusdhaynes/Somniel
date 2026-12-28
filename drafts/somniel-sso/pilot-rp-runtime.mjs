/** Runnable exact isolated Shellagram status RP. No Telegram data routes. */
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {importJWK} from 'jose';
import {openDurableAppRP} from './durable-app-rp.mjs';
import {createPilotRpHandler} from './pilot-rp-http.mjs';
if(process.env.SHELLAGRAM_RP_PILOT_MODE!=='isolated-status-rp')throw Error('Explicit isolated pilot mode required');
const read=name=>readFileSync('/run/secrets/'+name,'utf8').trim(),cfg=JSON.parse(read('rp-pilot.json'));
if(cfg.appOrigin!=='https://shellagram-sso-test.somniel.com'||cfg.brokerOrigin!=='https://login-sso-test.somniel.com'||cfg.issuer!==cfg.brokerOrigin+'/'||cfg.clientId!=='shellagram-pilot'||!cfg.keyId)throw Error('Exact scoped pilot RP configuration required');
const secret=read('rp-client-secret');if(!/^[A-Za-z0-9_-]{43}$/.test(secret))throw Error('Independent app credential required');
const verificationKey=await importJWK(JSON.parse(read('identity-signing-public.jwk')),'ES256');
async function call(path,v){
 const url=cfg.brokerOrigin+path,r=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+secret,'Content-Type':'application/json'},body:JSON.stringify(v),redirect:'error',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(20000)});
 if(!r.ok||r.url!==url)throw Error('Private pilot response rejected');let n=0;const parts=[];for await(const c of r.body){n+=c.length;if(n>8192)throw Error('Response limit');parts.push(Buffer.from(c));}return JSON.parse(Buffer.concat(parts).toString());
}
const rp=openDurableAppRP({filename:'/data/rp.sqlite',appOrigin:cfg.appOrigin,brokerOrigin:cfg.brokerOrigin,issuer:cfg.issuer,clientId:cfg.clientId,keyId:cfg.keyId,verificationKey,
 privateLaunch:v=>call('/internal/launch',v),privateExchange:v=>call('/internal/token',v),verifyLiveSession:async v=>{const r=await call('/internal/session/check',{clientId:cfg.clientId,subject:v.sub,sessionBinding:v.sessionBinding});return r.live===true?{live:true,ownerConnected:r.ownerConnected===true}:false;}});
const server=createServer(createPilotRpHandler({rp,appOrigin:cfg.appOrigin,brokerOrigin:cfg.brokerOrigin}));server.requestTimeout=25000;server.headersTimeout=10000;server.maxHeadersCount=30;
server.listen(3081,'0.0.0.0',()=>console.log('Isolated status-only RP ready behind scoped HTTPS proxy.'));
async function stop(){await new Promise(r=>server.close(r));rp.close();}
process.once('SIGTERM',()=>void stop());process.once('SIGINT',()=>void stop());
