import test from 'node:test';
import assert from 'node:assert/strict';
import {SomnielIdentity,PROJECT,oauthURL} from '../public/somniel-login/v1/identity.mjs';
const response=data=>({ok:true,status:200,json:async()=>data});
test('two applications use one verified identity with separate sessions',async()=>{
 const users=new Map(),tokens=new Map(),calls=[];let signups=0,sequence=0;
 const fetcher=async(url,options)=>{
  const u=new URL(url);assert.equal(u.origin,PROJECT);calls.push(u.pathname+u.search);
  const body=options.body?JSON.parse(options.body):{};
  if(u.pathname.endsWith('/signup')){signups++;users.set(body.email,{id:'verified-user-1',email:body.email,user_metadata:{display_name:body.data.display_name}});}
  if(u.pathname.endsWith('/signup')||u.searchParams.get('grant_type')==='password'){
   const user=users.get(body.email);assert.ok(user);const access_token='access-'+(++sequence);tokens.set(access_token,user);
   return response({access_token,refresh_token:'refresh-'+sequence,expires_in:3600});
  }
  if(u.pathname.endsWith('/user'))return response(tokens.get(options.headers.Authorization.slice(7)));
  if(u.pathname.endsWith('/logout'))return response({});
  throw Error('Unexpected endpoint');
 };
 const memory=new Map(),storage={setItem:(k,v)=>memory.set(k,v),getItem:k=>memory.get(k),removeItem:k=>memory.delete(k)};
 const first=new SomnielIdentity(fetcher,Date.now,storage,{sessionKey:'app-a'}),second=new SomnielIdentity(fetcher,Date.now,storage,{sessionKey:'app-b'});
 await first.signUp('test@example.invalid','test-password',{name:'Test Person'});
 await second.signIn('test@example.invalid','test-password');
 assert.equal(signups,1);assert.deepEqual(await first.getUser(),await second.getUser());
 assert.notEqual(memory.get('app-a'),memory.get('app-b'));
 await assert.rejects(second.rpc('confluence_list_devices'),/Unsupported/);
 await first.signOut();assert.equal(first.signedIn,false);assert.equal(second.signedIn,true);
 await second.signOut({everywhere:true});assert.ok(calls.includes('/auth/v1/logout?scope=global'));
});
test('provider flow targets one authority and requires PKCE',()=>{const u=new URL(oauthURL('google','https://example.invalid/callback','a'.repeat(43)));assert.equal(u.origin,PROJECT);assert.equal(u.searchParams.get('code_challenge_method'),'s256');assert.throws(()=>oauthURL('unverified','https://example.invalid/','a'.repeat(43)));});

test('Google adds only openid OIDC scope; Telegram and GitHub scope behavior unchanged',()=>{const redirect='https://marcusdhaynes.github.io/Somniel/somniel-login/account/?metabolic_native=1',challenge='a'.repeat(43);const google=new URL(oauthURL('google',redirect,challenge)),telegram=new URL(oauthURL('custom:telegram',redirect,challenge)),github=new URL(oauthURL('github',redirect,challenge));assert.equal(google.searchParams.get('scopes'),'openid');assert.equal(google.searchParams.get('redirect_to'),redirect);assert.equal(telegram.searchParams.has('scopes'),false);assert.equal(github.searchParams.get('scopes'),'user:email');});
test('optional owner consent asks only for official identity profile; ordinary login stays unchanged',()=>{
 const url='https://example.invalid/auth/return/',challenge='x'.repeat(43);
 assert.equal(new URL(oauthURL('custom:telegram',url,challenge,{ownerConsent:true})).searchParams.get('scopes'),'openid profile');
 assert.equal(new URL(oauthURL('custom:telegram',url,challenge)).searchParams.has('scopes'),false);
 assert.equal(new URL(oauthURL('google',url,challenge,{ownerConsent:true})).searchParams.get('scopes'),'openid');
});
test('fresh owner-return proof rotates the original app session exactly once and never forwards refresh credentials',async()=>{
 let exchanges=0,refreshes=0;
 const fetcher=async (url,options)=>{
  assert.equal(new URL(url).origin,PROJECT);
  const body=JSON.parse(options.body),g=new URL(url).searchParams.get('grant_type');
  if(g==='pkce'){exchanges++;return response({access_token:'fixture-access-1',refresh_token:'fixture-refresh-1',expires_in:3600});}
  if(g==='refresh_token'){refreshes++;assert.equal(body.refresh_token,'fixture-refresh-1');return response({access_token:'fixture-access-2',refresh_token:'fixture-refresh-2',expires_in:3600});}
  throw Error('unexpected');
 };
 const id=new SomnielIdentity(fetcher);await id.exchangeCode('fixture-code','x'.repeat(43));
 assert.equal(await id.authenticatedToken(),'fixture-access-1');
 assert.equal(refreshes,0);
 const both=await Promise.all([id.authenticatedToken({forceRefresh:true}),id.authenticatedToken({forceRefresh:true})]);
 assert.deepEqual(both,['fixture-access-2','fixture-access-2']);assert.equal(refreshes,1);assert.equal(exchanges,1);
 assert.equal(await id.authenticatedToken(),'fixture-access-2');
});

test('providers never fail closed: blocked settings+policy still enable Google+Telegram only',async()=>{
 const blocked=async()=>{throw TypeError('Load failed');};
 const p=await new SomnielIdentity(blocked).providers();
 assert.equal(p.google,true);assert.equal(p['custom:telegram'],true);
 assert.equal(Object.values(p).filter(Boolean).length,2);
});
test('providers respect explicit policy disable and loaded settings',async()=>{
 const policyOnly=async url=>String(url).includes('provider-availability')
  ?{ok:true,url:String(url),text:async()=>JSON.stringify({schemaVersion:1,disabled:['google'],enabledCustom:['custom:telegram']})}
  :(()=>{throw TypeError('blocked');})();
 let p=await new SomnielIdentity(policyOnly).providers();
 assert.equal(p.google,false);assert.equal(p['custom:telegram'],true);
 const settingsOnly=async url=>String(url).includes('/settings')
  ?{ok:true,url:String(url),json:async()=>({external:{google:false,apple:true}})}
  :(()=>{throw TypeError('blocked');})();
 p=await new SomnielIdentity(settingsOnly).providers();
 assert.equal(p.google,false);assert.equal(p.apple,true);assert.equal(p['custom:telegram'],true);
});
