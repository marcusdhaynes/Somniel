/** Draft isolated identity-only HTTP pilot launcher.
 * Central consent checkbox remains fixture-gated until actual owner consent,
 * liveness and app authorization review. Requires mounted trusted authority.
 */
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {importJWK} from 'jose';
import {openDurableBroker} from './durable-broker.mjs';
import {openBrokerHttpService} from './broker-http-service.mjs';
import {openSupabaseDirectIdentityAdapter} from './supabase-direct-identity-adapter.mjs';
if(process.env.SOMNIEL_PILOT_MODE!=='isolated-identity-only'||process.env.ENABLE_OWNER_CONSENT)throw Error('Explicit isolated identity-only pilot mode required; real owner consent not enabled.');
const read=name=>readFileSync('/run/secrets/'+name,'utf8').trim(),cfg=JSON.parse(read('identity-pilot.json'));
const origin=new URL(cfg.origin);if(origin.origin!==cfg.origin||origin.protocol!=='https:'||cfg.issuer!==cfg.origin+'/'||cfg.callback!==cfg.origin+'/sso/provider/callback'||!cfg.clients||!cfg.keyId)throw Error('Exact HTTPS pilot configuration required');
const authority=await import('/run/authority/identity-authority.mjs');
for(const fn of ['authenticateClient','registerVerifiedSession','verifyProviderSession','verifyLiveSession'])if(typeof authority[fn]!=='function')throw Error('Reviewed authoritative identity/session adapter required');
const signingKey=await importJWK(JSON.parse(read('identity-signing-private.jwk')),'ES256');
const broker=openDurableBroker({filename:'/data/broker.sqlite',issuer:cfg.issuer,clients:cfg.clients,signingKey,keyId:cfg.keyId,authenticateClient:authority.authenticateClient,verifyProviderSession:authority.verifyProviderSession,verifyLiveSession:authority.verifyLiveSession});
const centralAuthentication=openSupabaseDirectIdentityAdapter({filename:'/data/upstream-pkce.sqlite',issuer:cfg.providerIssuer,publishableKey:read('supabase-publishable-key'),provider:cfg.provider,callback:cfg.callback,registerVerifiedSession:authority.registerVerifiedSession});
const pilot=openBrokerHttpService({filename:'/data/central.sqlite',origin:cfg.origin,clients:cfg.clients,broker,authenticateClient:authority.authenticateClient,centralAuthentication});
const server=createServer(pilot.handler);server.requestTimeout=15000;server.headersTimeout=10000;server.maxHeadersCount=30;
server.listen(3080,'0.0.0.0',()=>console.log('Isolated identity-only pilot ready behind scoped TLS reverse proxy. Owner consent remains disabled.'));
async function stop(){await new Promise(r=>server.close(r));pilot.close();centralAuthentication.close();broker.close();}
process.once('SIGTERM',()=>void stop());process.once('SIGINT',()=>void stop());
