/**
 * Real local Supabase OAuth 2.1 identity qualification. No external endpoints,
 * credentials, project linkage, applications or Telegram.
 * All users and JWT signing keys are disposable runner-local fixtures.
 */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {randomBytes,createHash} from 'node:crypto';
import {createClient} from '@supabase/supabase-js';
import {createRemoteJWKSet,jwtVerify} from 'jose';
import {verifySupabaseSession} from './supabase-direct-identity-adapter.mjs';
import {openRefreshSessionAuthority} from './refresh-session-authority.mjs';
import {readFile} from 'node:fs/promises';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const cfg=JSON.parse(readFileSync(process.argv[2],'utf8'));
const base='http://localhost:54321',issuer=base+'/auth/v1',redirect='http://localhost:54326/sso/callback';
assert.match(cfg.API_URL||'',/^http:\/\/(localhost|127\.0\.0\.1):54321\/?$/);
const key=cfg.ANON_KEY||cfg.PUBLISHABLE_KEY,adminKey=cfg.SERVICE_ROLE_KEY||cfg.SECRET_KEY;
assert.ok(key&&adminKey,'isolated local keys missing');
const rand=()=>randomBytes(32).toString('base64url'),hash=s=>createHash('sha256').update(s).digest('base64url');
const opts={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
const admin=createClient(base,adminKey,opts),userClient=createClient(base,key,opts);
const email='synthetic-'+rand().slice(0,12)+'@example.invalid',password=rand();
let x=await admin.auth.admin.createUser({email,password,email_confirm:true});assert.ok(!x.error,'fixture createUser failed');const id=x.data.user.id;
x=await admin.auth.admin.oauth.createClient({client_name:'Synthetic identity-only RP',redirect_uris:[redirect],client_type:'confidential',token_endpoint_auth_method:'client_secret_basic'});assert.ok(!x.error,'fixture client registration failed');
const clientId=x.data.client_id,clientSecret=x.data.client_secret;assert.ok(clientId&&clientSecret);assert.equal(x.data.client_name,'Synthetic identity-only RP');assert.deepEqual(x.data.redirect_uris,[redirect]);assert.equal(x.data.token_endpoint_auth_method,'client_secret_basic');
x=await userClient.auth.signInWithPassword({email,password});assert.ok(!x.error,'fixture sign-in failed');const ordinary=x.data.session.access_token;
x=await admin.from('sso_private_fixture').insert({user_id:id,label:'fixture-private'});assert.ok(!x.error,'fixture RLS seed failed');
const meta=await (await fetch(issuer+'/.well-known/openid-configuration',{redirect:'error'})).json();
assert.equal(meta.issuer,issuer);assert.equal(meta.authorization_endpoint,issuer+'/oauth/authorize');assert.equal(meta.token_endpoint,issuer+'/oauth/token');assert.equal(meta.jwks_uri,issuer+'/.well-known/jwks.json');
assert.ok(meta.code_challenge_methods_supported.includes('S256'));assert.ok(meta.id_token_signing_alg_values_supported.some(a=>['RS256','ES256'].includes(a)));
const nonce=rand(),state=rand(),verifier=rand();
const auth=new URL(meta.authorization_endpoint);auth.search=new URLSearchParams({response_type:'code',scope:'openid',client_id:clientId,redirect_uri:redirect,state,nonce,code_challenge:hash(verifier),code_challenge_method:'S256'});
const start=await fetch(auth,{redirect:'manual'});assert.ok([302,303,307].includes(start.status),'authorization did not redirect');
const consent=new URL(start.headers.get('Location'));assert.equal(consent.origin,'http://localhost:54325');assert.equal(consent.pathname,'/oauth/consent');const authId=consent.searchParams.get('authorization_id');assert.ok(authId);
x=await userClient.auth.oauth.getAuthorizationDetails(authId);assert.ok(!x.error,'consent details failed');assert.equal(x.data.client.name,'Synthetic identity-only RP');assert.equal(x.data.client.id,clientId);assert.equal(x.data.user.id,id);assert.equal(x.data.authorization_id,authId);assert.equal(x.data.redirect_uri,redirect);assert.equal(x.data.scope,'openid');
x=await userClient.auth.oauth.approveAuthorization(authId);assert.ok(!x.error,'consent approval failed');const cb=new URL(x.data.redirect_url);assert.equal(cb.origin+cb.pathname,redirect);assert.equal(cb.searchParams.get('state'),state);const code=cb.searchParams.get('code');assert.ok(code);
const request=()=>fetch(meta.token_endpoint,{method:'POST',redirect:'error',headers:{Authorization:'Basic '+Buffer.from(clientId+':'+clientSecret).toString('base64'),'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'authorization_code',code,redirect_uri:redirect,code_verifier:verifier})});
const response=await request();assert.equal(response.status,200,'token exchange failed');
const tokens=await response.json();assert.ok(tokens.id_token&&tokens.access_token);
const jwks=createRemoteJWKSet(new URL(meta.jwks_uri)), verified=await jwtVerify(tokens.id_token,jwks,{issuer,audience:clientId,algorithms:['RS256','ES256']});
assert.equal(verified.payload.sub,id);assert.equal(verified.payload.nonce,nonce);
assert.ok(!(await request()).ok,'replay should fail');
async function rows(access){const r=await fetch(base+'/rest/v1/sso_private_fixture?select=label',{headers:{apikey:key,Authorization:'Bearer '+access},redirect:'error'});assert.equal(r.status,200,'fixture RLS endpoint failed');return r.json();}
assert.deepEqual(await rows(ordinary),[{label:'fixture-private'}]);assert.deepEqual(await rows(tokens.access_token),[]);
console.log('PASS real local Supabase: registered confidential client, consent details, exact app callback, S256 code exchange, signed ID audience/nonce, replay rejection, restrictive RLS denies OAuth identity client.');

const sessionIdentity=await verifySupabaseSession({issuer,publishableKey:key,accessToken:ordinary,allowLoopbackFixture:true});
assert.equal(sessionIdentity.subject,id);assert.match(sessionIdentity.providerSessionId,/^[0-9a-f-]{36}$/i);
assert.deepEqual(Object.keys(sessionIdentity),['subject','providerSessionId','providerExpiresAt']);
await assert.rejects(verifySupabaseSession({issuer,publishableKey:key,accessToken:tokens.access_token,allowLoopbackFixture:true}));
console.log('PASS real local Supabase direct authenticated session verification, signed session ID, exact /user subject, OAuth-client token rejection, no returned credentials.');

const refreshEmail='refresh-fixture-'+rand().slice(0,12)+'@example.invalid',refreshPassword=rand();
x=await admin.auth.admin.createUser({email:refreshEmail,password:refreshPassword,email_confirm:true});assert.ok(!x.error);const refreshUid=x.data.user.id;
const refreshClient=createClient(base,key,opts);x=await refreshClient.auth.signInWithPassword({email:refreshEmail,password:refreshPassword});assert.ok(!x.error);
const initialRefresh=x.data.session.refresh_token,verifiedRefresh=await verifySupabaseSession({issuer,publishableKey:key,accessToken:x.data.session.access_token,allowLoopbackFixture:true});
assert.equal(verifiedRefresh.subject,refreshUid);
const dir=await mkdtemp(join(tmpdir(),'refresh-authority-fixture-')),filename=join(dir,'refresh.sqlite'),seen=new Set();
let refreshAttempts=0;
const instrumentedFetch=async(url,options)=>{
 if(url===issuer+'/token?grant_type=refresh_token'){
   const fingerprint=hash(JSON.parse(options.body).refresh_token);assert.ok(!seen.has(fingerprint),'central authority must never resend same refresh credential');seen.add(fingerprint);refreshAttempts++;
 }
 return fetch(url,options);
};
const authorityOptions={filename,key:randomBytes(32),issuer,publishableKey:key,clientSecrets:{fixture:rand()},fetcher:instrumentedFetch,allowLoopbackFixture:true};
let refreshAuthority=openRefreshSessionAuthority(authorityOptions);
try{
 const context=refreshAuthority.registerVerifiedSession(verifiedRefresh,{refreshToken:initialRefresh});
 const same=await Promise.all([refreshAuthority.verifyProviderSession(context),refreshAuthority.verifyProviderSession(context)]);
 assert.equal(same[0].sub,refreshUid);assert.deepEqual(same[0],same[1]);assert.equal(refreshAttempts,1);
 assert.equal((await readFile(filename)).includes(Buffer.from(initialRefresh)),false);
 refreshAuthority.close();refreshAuthority=openRefreshSessionAuthority(authorityOptions);
 assert.equal(await refreshAuthority.verifyLiveSession(same[0]),true);assert.equal(refreshAttempts,2);
 assert.equal(await refreshAuthority.verifyLiveOwner(context),null);
 const out=await refreshClient.auth.signOut({scope:'local'});assert.ok(!out.error,'fixture signout failed');
 assert.equal(await refreshAuthority.verifyLiveSession(same[0]),false);
 const deniedAttempts=refreshAttempts;assert.equal(await refreshAuthority.verifyProviderSession(context),null);assert.equal(refreshAttempts,deniedAttempts);
 console.log('PASS real local Supabase server-only encrypted refresh rotation, concurrent check serialized, restart recovery, no credential replay, exact subject/session, sign-out rejection, no DB permissions changes.');
}finally{refreshAuthority.close();await rm(dir,{recursive:true,force:true});}
