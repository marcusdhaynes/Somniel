import assert from 'node:assert/strict';
import {webcrypto,createHash} from 'node:crypto';
import {createMetabolicAuthFixture,ORIGIN,AUTH_ORIGIN,APP_KEY,HOME,RETURN_URL,RETURN_PATH} from './metabolic-auth-return-fixture.mjs';
const store=()=>{const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}};
const lock=()=>{let tail=Promise.resolve();return {request(_name,cb){const run=tail.then(cb);tail=run.catch(()=>{});return run}}};
function setup({enabled=true}={}){
  const local=store(), googleSession=store(), sharedLock=lock(), actions=[], scrubbed=[];
  let now=123456, expected=null, reject=false, emailImmediate=false;
  function view(session=googleSession){
    let address=HOME+'#food';
    const adapter=createMetabolicAuthFixture({
      mode:enabled?'local-fixture':'preview-disabled',url:()=>address,session,local,locks:sharedLock,crypto:webcrypto,clock:()=>now,
      scrub:path=>{scrubbed.push(path);address=ORIGIN+path},
      googleURL(provider,redirectTo,challenge){
        expected=challenge; return AUTH_ORIGIN+'/auth/v1/authorize?'+new URLSearchParams({
          provider,redirect_to:redirectTo,code_challenge:challenge,code_challenge_method:'s256'});
      },
      createIdentity(buffer){return {
        async signUp(email,password,options){
          assert.equal(options.redirectTo,RETURN_URL);
          assert.equal(email,'new-user@example.invalid');
          assert.equal(password,'fixture only');
          expected=options.challenge;actions.push('signup');
          if(emailImmediate)buffer.setItem(APP_KEY,'unexpected');
          return emailImmediate;
        },
        async exchangeCode(code,verifier){
          actions.push('exchange');
          assert.equal(createHash('sha256').update(verifier).digest('base64url'),expected);
          if(reject)throw Error('invalid or already used code');
          assert.equal(code,'fixture-code');
          buffer.setItem(APP_KEY,'fixture-refresh');
        },
        async getUser(){actions.push('get-user');return {id:'fixture-user',is_anonymous:false};}
      }}
    });
    return {adapter,go:target=>{address=target}};
  }
  return {view,local,actions,scrubbed,deny:()=>{reject=true},immediate:()=>{emailImmediate=true},later:()=>{now+=901000}};
}
{
  const f=setup(), app=f.view(), auth=new URL(await app.adapter.startGoogle());
  assert.equal(auth.origin,AUTH_ORIGIN);assert.equal(auth.searchParams.get('redirect_to'),RETURN_URL);
  assert.equal(auth.searchParams.get('provider'),'google');assert.equal(auth.searchParams.get('code_challenge_method'),'s256');
  const other=f.view(store());other.go(RETURN_URL+'?code=fixture-code');
  assert.equal((await other.adapter.finish()).status,'no-valid-attempt');
  app.go(RETURN_URL+'?code=fixture-code');
  const a=app.adapter.finish(),b=app.adapter.finish();
  assert.equal((await a).status,'verified');assert.equal((await b).status,'no-valid-attempt');
  assert.deepEqual(f.actions,['exchange','get-user']);
  assert.equal(f.local.getItem(APP_KEY),'fixture-refresh');
  assert.ok(f.scrubbed.every(x=>x===RETURN_PATH));
}
{
  const f=setup(), app=f.view();
  assert.deepEqual(await app.adapter.startEmailSignup('new-user@example.invalid','fixture only'),{status:'awaiting-confirmation',destination:HOME});
  const mailTab=f.view(store());mailTab.go(RETURN_URL+'?code=fixture-code');
  assert.deepEqual(await mailTab.adapter.finish(),{status:'verified',destination:HOME});
  assert.deepEqual(f.actions,['signup','exchange','get-user']);
  assert.equal(f.local.getItem(APP_KEY),'fixture-refresh');
}
{
  const f=setup(), app=f.view();
  f.immediate();await assert.rejects(app.adapter.startEmailSignup('new-user@example.invalid','fixture only'),/confirmation/);
  app.go(RETURN_URL+'?code=fixture-code');
  assert.equal((await app.adapter.finish()).status,'no-valid-attempt');assert.equal(f.local.getItem(APP_KEY),null);
}
for(const bad of ['?code=fixture-code&code=fixture-code','?code=fixture-code&next=https://example.invalid','?error=access_denied',
  '?code=fixture-code&error=access_denied','#access_token=fragment-fixture','?error_description=not-public','?code=short']){
 const f=setup(), app=f.view();await app.adapter.startGoogle();app.go(RETURN_URL+bad);
 assert.deepEqual(await app.adapter.finish(),{status:'callback-rejected',destination:HOME});
 assert.deepEqual(f.actions,[]);assert.equal(f.local.getItem(APP_KEY),null);assert.deepEqual(f.scrubbed,[RETURN_PATH]);
 app.go(RETURN_URL+'?code=fixture-code');
 assert.equal((await app.adapter.finish()).status,'no-valid-attempt');
}
for(const bad of ['https://somniel.com/metabolic/account-return/','https://www.somniel.com.evil.invalid/metabolic/account-return/',
'http://www.somniel.com/metabolic/account-return/','https://www.somniel.com/metabolic/account-return',
'https://www.somniel.com/metabolic/','https://someone@www.somniel.com/metabolic/account-return/']){
 const f=setup(),app=f.view();await app.adapter.startGoogle();app.go(bad+'?code=fixture-code');
 assert.deepEqual(await app.adapter.finish(),{status:'wrong-location',destination:HOME});assert.deepEqual(f.actions,[]);
 assert.deepEqual(f.scrubbed,[]);
}
{
 const f=setup(),app=f.view();await app.adapter.startGoogle();f.local.setItem(APP_KEY,'existing-app-session');
 app.go(RETURN_URL+'?code=fixture-code');
 assert.equal((await app.adapter.finish()).status,'existing-session-preserved');assert.equal(f.local.getItem(APP_KEY),'existing-app-session');
 assert.deepEqual(f.actions,[]);
}
{
 const f=setup(),app=f.view();await app.adapter.startGoogle();f.deny();app.go(RETURN_URL+'?code=fixture-code');
 assert.equal((await app.adapter.finish()).status,'callback-rejected');assert.equal(f.local.getItem(APP_KEY),null);
 app.go(RETURN_URL+'?code=fixture-code');assert.equal((await app.adapter.finish()).status,'no-valid-attempt');
}
{
 const f=setup(),app=f.view();await app.adapter.startGoogle();f.later();app.go(RETURN_URL+'?code=fixture-code');
 assert.equal((await app.adapter.finish()).status,'no-valid-attempt');assert.deepEqual(f.actions,[]);
}
{
 const f=setup({enabled:false}),app=f.view();await assert.rejects(app.adapter.startGoogle(),/Fixture requires/);
 app.go(RETURN_URL+'?code=fixture-code');assert.equal((await app.adapter.finish()).status,'disabled');assert.deepEqual(f.actions,[]);
}
console.log('PASS: strictly draft same-origin Google and email PKCE fixtures; duplicate, expiry, error, cross-origin and existing-session guards.');
