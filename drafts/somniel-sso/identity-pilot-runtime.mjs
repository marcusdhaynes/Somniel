/** Isolated pilot launcher. Real owner consent limited to exact test origins.
 * Requires approved scoped database role, dedicated service keys and mTLS.
 */
import {createServer} from 'node:http';
import {createServer as createHttpsServer} from 'node:https';
import {readFileSync} from 'node:fs';
import {importJWK} from 'jose';
import pg from 'pg';
import {openDurableBroker} from './durable-broker.mjs';
import {openBrokerHttpService} from './broker-http-service.mjs';
import {openSupabaseDirectIdentityAdapter} from './supabase-direct-identity-adapter.mjs';
import {createSessionLookup,openProviderSessionAuthority} from './provider-session-authority.mjs';
import {createOwnerLivenessHandler} from './private-owner-liveness-http.mjs';
import {createPrivateOwnerConsentClient} from './private-owner-consent-client.mjs';
import {createPrivateMtlsFetch} from './private-mtls-fetch.mjs';
const mode=process.env.SOMNIEL_PILOT_MODE,ownerMode=mode==='isolated-owner-consent';
if(!['isolated-identity-only','isolated-owner-consent'].includes(mode))throw Error('Explicit isolated pilot mode required');
const read=name=>readFileSync('/run/secrets/'+name,'utf8').trim(),cfg=JSON.parse(read('identity-pilot.json'));
const origin=new URL(cfg.origin);
if(origin.origin!==cfg.origin||origin.protocol!=='https:'||cfg.issuer!==cfg.origin+'/'||cfg.callback!==cfg.origin+'/sso/provider/callback'||!cfg.clients||!cfg.keyId)throw Error('Exact HTTPS pilot configuration required');
if(ownerMode&&(cfg.origin!=='https://login-sso-test.somniel.com'||Object.keys(cfg.clients).length!==1||cfg.clients['shellagram-pilot']?.callback!=='https://shellagram-sso-test.somniel.com/sso/callback'))throw Error('Owner mode is restricted to the exact isolated test origins');
const dbURL=new URL(read('session-authority-db-url'));
if(dbURL.protocol!=='postgresql:'||dbURL.hostname!==cfg.authorityDbHost||!dbURL.username||!dbURL.password||dbURL.search||dbURL.hash)throw Error('Exact scoped database configuration required');
const pool=new pg.Pool({connectionString:dbURL.href,ssl:{ca:read('provider-db-ca.pem'),rejectUnauthorized:true},max:2,connectionTimeoutMillis:5000,statement_timeout:3000});
const clientSecrets=JSON.parse(read('identity-client-secrets.json'));
if(Object.keys(clientSecrets).sort().join(',')!==Object.keys(cfg.clients).sort().join(','))throw Error('Exact client credentials required');
const authority=openProviderSessionAuthority({filename:'/data/provider-authority.sqlite',clientSecrets,lookup:createSessionLookup(pool)});
const signingKey=await importJWK(JSON.parse(read('identity-signing-private.jwk')),'ES256');
const broker=openDurableBroker({filename:'/data/broker.sqlite',issuer:cfg.issuer,clients:cfg.clients,signingKey,keyId:cfg.keyId,authenticateClient:authority.authenticateClient,verifyProviderSession:authority.verifyProviderSession,verifyLiveSession:authority.verifyLiveSession});
const centralAuthentication=openSupabaseDirectIdentityAdapter({filename:'/data/upstream-pkce.sqlite',issuer:cfg.providerIssuer,publishableKey:read('supabase-publishable-key'),provider:cfg.provider,callback:cfg.callback,registerVerifiedSession:authority.registerVerifiedSession});
let privateServer,ownerConsent=null;
if(ownerMode){
 if(cfg.ownerServiceOrigin!=='https://shellagram-owner-pilot.internal:3443'||!cfg.ownerConsentKeyId||!cfg.ownerClientFingerprint||!cfg.ownerServerFingerprint)throw Error('Exact isolated private owner service required');
 const ca=read('private-pilot-ca.pem'),cert=read('central-tls-cert.pem'),key=read('central-tls-key.pem');
 ownerConsent=createPrivateOwnerConsentClient({serviceOrigin:cfg.ownerServiceOrigin,issuer:cfg.issuer,signingKey:await importJWK(JSON.parse(read('owner-consent-signing-private.jwk')),'ES256'),keyId:cfg.ownerConsentKeyId,verifyLiveOwner:authority.verifyLiveOwner,serviceHeaders:async()=>({}),fetcher:createPrivateMtlsFetch({origin:cfg.ownerServiceOrigin,ca,cert,key,serverFingerprint:cfg.ownerServerFingerprint})});
 privateServer=createHttpsServer({ca,cert,key,requestCert:true,rejectUnauthorized:true,minVersion:'TLSv1.3'},createOwnerLivenessHandler({authenticatePrivateService:req=>req.socket.authorized===true&&req.socket.getPeerCertificate()?.fingerprint256===cfg.ownerClientFingerprint,verifyLiveOwner:authority.verifyLiveOwner}));
 privateServer.listen(3444,'0.0.0.0');
}
const pilot=openBrokerHttpService({filename:'/data/central.sqlite',origin:cfg.origin,clients:cfg.clients,broker,authenticateClient:authority.authenticateClient,centralAuthentication,ownerConsent,allowIsolatedOwnerPilot:ownerMode});
const server=createServer(pilot.handler);server.requestTimeout=15000;server.headersTimeout=10000;server.maxHeadersCount=30;
server.listen(3080,'0.0.0.0',()=>console.log('Isolated Somniel pilot ready behind scoped TLS reverse proxy.'));
async function stop(){await new Promise(r=>server.close(r));if(privateServer)await new Promise(r=>privateServer.close(r));pilot.close();centralAuthentication.close();broker.close();authority.close();await pool.end();}
process.once('SIGTERM',()=>void stop());process.once('SIGINT',()=>void stop());
