import {openSupabaseDirectIdentityAdapter} from './supabase-direct-identity-adapter.mjs';
import {generateKeyPair,exportJWK,SignJWT} from 'jose';import {randomBytes,createHash} from 'node:crypto';import {mkdtemp,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';import test from 'node:test';import assert from 'node:assert/strict';
const rand=()=>randomBytes(32).toString('base64url'),h=x=>createHash('sha256').update(x).digest('base64url');
test('exact direct PKCE callback, verified user and session claims; strips all tokens',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'supabase-direct-'));const issuer='https://project.invalid/auth/v1',callback='https://identity.invalid/sso/provider/callback',sub='94b09f74-0e3c-4a20-876a-633165fed987',sid='c6ff2020-f6d0-4a3e-b791-a49cb69ec676',now=1760000000000;
 const {privateKey,publicKey}=await generateKeyPair('ES256');const jwk={...await exportJWK(publicKey),kid:'test',alg:'ES256',use:'sig'};
 const accessToken=await new SignJWT({role:'authenticated',session_id:sid}).setProtectedHeader({alg:'ES256',kid:'test'}).setIssuer(issuer).setAudience('authenticated').setSubject(sub).setIssuedAt(now/1000).setExpirationTime(now/1000+300).sign(privateKey);
 let expectChallenge,registered,tokenCalls=0;
 const fetcher=async (url,init)=>{
  if(url===issuer+'/token?grant_type=pkce'){tokenCalls++;const p=JSON.parse(init.body);assert.equal(p.auth_code,'synthetic-code');assert.equal(h(p.code_verifier),expectChallenge);return Response.json({access_token:accessToken,refresh_token:'never forwarded'});}
  if(url===issuer+'/.well-known/jwks.json')return Response.json({keys:[jwk]});
  if(url===issuer+'/user'){assert.equal(init.headers.Authorization,'Bearer '+accessToken);return Response.json({id:sub,user_metadata:{untrusted:true},identities:[{provider:'custom:telegram',provider_id:'opaque-fixture-subject',identity_data:{sub:'opaque-fixture-subject',id:123456789}}]});}
  throw Error('Unexpected URL');
 };
 const adapter=openSupabaseDirectIdentityAdapter({filename:join(dir,'pkce.sqlite'),issuer,publishableKey:'synthetic-public-key',provider:'custom:telegram',callback,fetcher,now:()=>now,registerVerifiedSession:async x=>{registered=x;return 'opaque-private-context';}});
 t.after(async()=>{adapter.close();await rm(dir,{recursive:true,force:true});});
 const state=rand(),browserBinding=rand();await assert.rejects(adapter.begin({state,browserBinding,callback:'https://evil.invalid/'}));
 const target=new URL((await adapter.begin({state,browserBinding,callback})).redirect);expectChallenge=target.searchParams.get('code_challenge');assert.equal(target.searchParams.get('redirect_to'),callback);assert.equal(target.searchParams.get('code_challenge_method'),'s256');
 await assert.rejects(adapter.complete({state,browserBinding:rand(),callback,code:'synthetic-code'}));assert.equal(tokenCalls,0);
 assert.equal(await adapter.complete({state,browserBinding,callback,code:'synthetic-code'}),'opaque-private-context');assert.deepEqual(registered,{subject:sub,providerSessionId:sid,providerExpiresAt:now+300000,telegramId:'123456789'});
 await assert.rejects(adapter.complete({state,browserBinding,callback,code:'synthetic-code'}));assert.equal(tokenCalls,1);
});
