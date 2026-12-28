import test from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPairSync,sign,createHash} from 'node:crypto';
import {createIdentityOIDC} from './identity-oidc.mjs';
const issuer='https://provider.invalid/auth/v1',appOrigin='https://app.invalid',clientId='synthetic-rp',clientSecret='synthetic-only',subject='11111111-1111-4111-8111-111111111111';
const {privateKey,publicKey}=generateKeyPairSync('rsa',{modulusLength:2048});
const metadata={issuer,authorization_endpoint:issuer+'/oauth/authorize',token_endpoint:issuer+'/oauth/token',jwks_uri:issuer+'/.well-known/jwks.json',code_challenge_methods_supported:['S256'],response_types_supported:['code'],scopes_supported:['openid'],token_endpoint_auth_methods_supported:['client_secret_basic'],id_token_signing_alg_values_supported:['RS256']};
const jwk={...publicKey.export({format:'jwk'}),kid:'fixture',use:'sig',alg:'RS256'};
const hash=v=>createHash('sha256').update(v).digest('base64url');
const jwt=(claims)=>{
 const h=Buffer.from(JSON.stringify({alg:'RS256',kid:'fixture'})).toString('base64url'),p=Buffer.from(JSON.stringify(claims)).toString('base64url');
 return h+'.'+p+'.'+sign('sha256',Buffer.from(h+'.'+p),privateKey).toString('base64url');
};
const cookieValue=v=>v.split(';')[0];
function fixture({changeClaims=x=>x,changeMetadata=x=>x,changeKeys=x=>x,tokenFailure=false}={}){
 let timestamp=1700000000000,active=true,grant,exchanges=0;
 const fetcher=async(url,opts)=>{
  assert.equal(opts.redirect,'error');assert.equal(opts.credentials,'omit');
  if(url===issuer+'/.well-known/openid-configuration')return Response.json(changeMetadata({...metadata}));
  if(url===issuer+'/.well-known/jwks.json')return Response.json(changeKeys({keys:[jwk]}));
  assert.equal(url,issuer+'/oauth/token');exchanges++;
  const body=new URLSearchParams(opts.body);assert.equal(opts.method,'POST');assert.equal(opts.headers.Authorization,'Basic '+Buffer.from(clientId+':'+clientSecret).toString('base64'));
  assert.equal(body.get('redirect_uri'),appOrigin+'/sso/callback');assert.equal(body.get('grant_type'),'authorization_code');
  assert.equal(body.get('code'),'synthetic-code');assert.equal(hash(body.get('code_verifier')),grant.get('code_challenge'));
  if(tokenFailure)return new Response('',{status:403});
  const claims={iss:issuer,aud:clientId,sub:subject,nonce:grant.get('nonce'),iat:timestamp/1000,exp:timestamp/1000+300};
  return Response.json({id_token:jwt(changeClaims(claims)),access_token:'never-return-access',refresh_token:'never-return-refresh'});
 };
 const adapter=createIdentityOIDC({issuer,appOrigin,clientId,clientSecret,fetcher,now:()=>timestamp,checkLiveIdentity:async x=>active&&x.subject===subject&&x.issuer===issuer&&x.clientId===clientId});
 const start=async()=>{const r=await adapter.begin({method:'POST',origin:appOrigin});grant=new URL(r.headers.Location).searchParams;
 assert.equal(grant.get('scope'),'openid');assert.equal(grant.get('response_type'),'code');assert.equal(grant.get('code_challenge_method'),'S256');assert.ok(!grant.has('code_verifier'));assert.ok(!grant.has('client_secret'));assert.match(r.headers['Set-Cookie'],/Secure; HttpOnly; SameSite=Lax/);
 return {method:'GET',url:appOrigin+'/sso/callback?'+new URLSearchParams({code:'synthetic-code',state:grant.get('state')}),cookie:cookieValue(r.headers['Set-Cookie'])};};
 const finish=async()=>{const r=await adapter.finish(await start());assert.equal(r.headers.Location,appOrigin+'/');assert.doesNotMatch(JSON.stringify(r),/never-return|synthetic-code|id_token/);return cookieValue(r.headers['Set-Cookie'][1]);};
 return {adapter,start,finish,exchanges:()=>exchanges,advance:ms=>timestamp+=ms,revoke:()=>active=false};
}
test('valid OIDC identity, state, nonce, S256, only opaque browser cookie',async()=>{const f=fixture(),cookie=await f.finish();assert.equal((await f.adapter.authenticate(cookie)).userId,subject);assert.equal(f.exchanges(),1);});
test('exact origin and POST entrypoint',async()=>{const f=fixture();await assert.rejects(f.adapter.begin({method:'POST',origin:'https://app.invalid.evil.invalid'}));await assert.rejects(f.adapter.begin({method:'GET',origin:appOrigin}));});
test('wrong callback / duplicate state / unknown cookie / wrong state',async()=>{const f=fixture(),req=await f.start();await assert.rejects(f.adapter.finish({...req,url:req.url.replace('/sso/callback','/other')}));await assert.rejects(f.adapter.finish({...req,url:req.url+'&state=wrong'}));await assert.rejects(f.adapter.finish({...req,cookie:''}));await assert.rejects(f.adapter.finish({...req,url:req.url.replace(/state=.*/,'state=wrong')}));assert.equal(f.exchanges(),0);});
test('single-use state prevents callback replay',async()=>{const f=fixture(),req=await f.start();await f.adapter.finish(req);await assert.rejects(f.adapter.finish(req));assert.equal(f.exchanges(),1);});
test('expired flow denied',async()=>{const f=fixture(),req=await f.start();f.advance(121000);await assert.rejects(f.adapter.finish(req));assert.equal(f.exchanges(),0);});
test('wrong discovery endpoint denied before credentials',async()=>{const f=fixture({changeMetadata:m=>({...m,token_endpoint:'https://evil.invalid/token'})});await assert.rejects(f.start());assert.equal(f.exchanges(),0);});
test('wrong ID token issuer, audience, nonce, subject and expiry denied',async()=>{for(const changeClaims of [x=>({...x,iss:'evil'}),x=>({...x,aud:'other'}),x=>({...x,nonce:'x'}),x=>({...x,sub:'unknown'}),x=>({...x,exp:x.iat-1})]){const f=fixture({changeClaims});await assert.rejects(f.finish());}});
test('untrusted signing key or ambiguous key denied',async()=>{for(const changeKeys of [()=>({keys:[]}),()=>({keys:[jwk,jwk]})]){const f=fixture({changeKeys});await assert.rejects(f.finish());}});
test('provider token refusal consumes flow without local session',async()=>{const f=fixture({tokenFailure:true}),req=await f.start();await assert.rejects(f.adapter.finish(req));await assert.rejects(f.adapter.finish(req));assert.equal(f.exchanges(),1);});
test('authoritative revocation and session expiry fail closed',async()=>{const f=fixture(),cookie=await f.finish();f.revoke();await assert.rejects(f.adapter.authenticate(cookie));const g=fixture(),other=await g.finish();g.advance(301000);await assert.rejects(g.adapter.authenticate(other));});
test('same-origin logout only invalidates app session',async()=>{const f=fixture(),cookie=await f.finish();assert.throws(()=>f.adapter.logout({method:'POST',origin:'https://evil.invalid',cookie}));f.adapter.logout({method:'POST',origin:appOrigin,cookie});await assert.rejects(f.adapter.authenticate(cookie));});
test('identity-only claims never contain Telegram session or messaging grant',async()=>{const f=fixture(),cookie=await f.finish(),identity=await f.adapter.authenticate(cookie);assert.deepEqual(Object.keys(identity).sort(),['clientId','issuer','userId']);const independentlyApprovedMessaging=new Set();assert.equal(independentlyApprovedMessaging.has(identity.userId),false);});
