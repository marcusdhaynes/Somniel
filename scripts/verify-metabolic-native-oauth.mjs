import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {SomnielIdentity,PROJECT,SOCIAL_PROVIDERS,PROVIDER_AVAILABILITY_URL,parseProviderAvailability} from '../public/somniel-login/v1/identity.mjs';
import {relayMetabolicNativeOAuth,NATIVE_CALLBACK_PAGE,NATIVE_REDIRECT,NATIVE_PENDING_KEY} from '../public/somniel-login/account/metabolic-native-oauth-relay.mjs';
const nonce='n'.repeat(32),challenge='P'.repeat(43),now=123456789;
const start=provider=>NATIVE_CALLBACK_PAGE+'#'+new URLSearchParams({metabolic_native_oauth:'1',nonce,provider,challenge});
const callback=code=>NATIVE_REDIRECT+'&code='+encodeURIComponent(code);
const pending={nonce,provider:'google',started:now-1000};
const policy=()=>({schemaVersion:1,disabled:[],enabledCustom:['custom:telegram']});
function storage(initial={}){
 const map=new Map(Object.entries(initial));
 return {map,getItem:k=>map.has(k)?map.get(k):null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)};
}
function fake(href,initial={},other={}){
 const sessionStorage=storage(initial),localStorage=storage(other);
 const p={textContent:''},a={href:'https://unrelated.invalid',hidden:false,textContent:'',removeAttribute(name){delete this[name]}};
 const calls=[];
 const win={sessionStorage,localStorage,__metabolicReturning:false,document:{getElementById:()=>({querySelector:s=>s==='p'?p:a})}};
 win.location={href,replace(h){calls.push(['replace',h,sessionStorage.getItem(NATIVE_PENDING_KEY),this.href]);this.href=h},assign(h){calls.push(['assign',h,sessionStorage.getItem(NATIVE_PENDING_KEY),this.href]);this.href=h}};
 win.history={replaceState(_a,_b,path){calls.push(['history',path]);win.location.href=new URL(path,win.location.href).href}};
 return {win,calls,p,a,sessionStorage,localStorage};
}
function central(){
 let data=policy(),external={google:true,github:true,apple:false,'custom:telegram':false},mode='ok',stamp=now,requests=[];
 const identity=new SomnielIdentity(async(url,options)=>{
  requests.push([url,options]);if(mode==='network')throw Error('offline');
  if(url===PROJECT+'/auth/v1/settings')return {ok:mode!=='settings-error',url,json:async()=>({external:mode==='bad-settings'?null:external})};
  assert.ok(url.startsWith(PROVIDER_AVAILABILITY_URL+'?v='));
  return {ok:mode!=='policy-error',url:mode==='redirect'?'https://other.invalid':url,text:async()=>typeof data==='string'?data:JSON.stringify(data)};
 },()=>stamp++);
 return {identity,requests,setPolicy:v=>data=v,setExternal:v=>external=v,setMode:v=>mode=v};
}
const active=()=>central().identity;
const noRedirect=f=>assert.equal(f.calls.filter(x=>x[0]==='replace'||x[0]==='assign').length,0);
test('public policy exact data-only schema, bounded future IDs, duplicate keys/values rejected',()=>{
 const raw=fs.readFileSync(new URL('../public/somniel-login/provider-availability.json',import.meta.url),'utf8');
 assert.ok(parseProviderAvailability(raw)); // Real central policy may be changed by admin; only schema is fixed.
 assert.deepEqual(parseProviderAvailability(JSON.stringify(policy())),policy());
 for(const p of [null,[],{schemaVersion:2,disabled:[],enabledCustom:[]},{...policy(),extra:true},{...policy(),disabled:['not/valid']},{...policy(),disabled:['google','google']},{...policy(),enabledCustom:['google']},{...policy(),enabledCustom:['custom:INVALID']},{...policy(),enabledCustom:['custom:telegram','custom:telegram']}])assert.throws(()=>parseProviderAvailability(JSON.stringify(p)));
 assert.throws(()=>parseProviderAvailability('{"schemaVersion":1,"disabled":[],"disabled":[],"enabledCustom":[]}'));
 assert.throws(()=>parseProviderAvailability(JSON.stringify({...policy(),disabled:Array.from({length:65},(_,i)=>'future'+i)})));
 assert.deepEqual(parseProviderAvailability(JSON.stringify({...policy(),disabled:['future_provider'],enabledCustom:['custom:telegram','custom:future_provider']})),{...policy(),disabled:['future_provider'],enabledCustom:['custom:telegram','custom:future_provider']});
});
test('fresh shared provider policy toggles built-in and custom without code changes; disables invalidate prior results',async()=>{
 const c=central();let p=await c.identity.providers();
 assert.equal(p.google,true);assert.equal(p.github,true);assert.equal(p.apple,false);assert.equal(p['custom:telegram'],true);assert.equal(p['custom:amazon'],false);
 c.setPolicy({schemaVersion:1,disabled:['google','custom:telegram'],enabledCustom:['custom:telegram','custom:amazon']});
 p=await c.identity.providers();assert.equal(p.google,false);assert.equal(p['custom:telegram'],false);assert.equal(p['custom:amazon'],true);assert.equal(p.github,true);
 c.setPolicy({...policy(),disabled:['future_provider'],enabledCustom:['custom:telegram','custom:future_provider']});c.setExternal({google:false,github:true});p=await c.identity.providers();assert.equal(p.google,false);assert.equal(p['custom:telegram'],true);assert.equal(Object.hasOwn(p,'custom:future_provider'),false);assert.equal(p.github,true);
 const policyCalls=c.requests.filter(([u])=>u.startsWith(PROVIDER_AVAILABILITY_URL));assert.equal(new Set(policyCalls.map(([u])=>u)).size,3);
 for(const [url,options] of policyCalls){assert.equal(new URL(url).origin,'https://marcusdhaynes.github.io');assert.equal(new URL(url).pathname,'/Somniel/somniel-login/provider-availability.json');assert.equal(options.cache,'no-store');assert.equal(options.credentials,'omit');assert.equal(options.redirect,'error');assert.equal(options.headers,undefined);}
 for(const mode of ['network','settings-error','policy-error','redirect','bad-settings']){c.setMode(mode);assert.ok(Object.values(await c.identity.providers()).every(v=>v===false));}
 c.setMode('ok');c.setPolicy({...policy(),disabled:['invalid/format']});assert.ok(Object.values(await c.identity.providers()).every(v=>v===false));
});
test('native starts Google, Telegram, and generic active GitHub using actual shared policy, exact PKCE redirect',async()=>{
 for(const provider of ['google','custom:telegram','github']){
  const f=fake(start(provider),{unrelated:'keep'},{'metabolic.oauth.pending.v2':'old-web-state'}),c=central();
  assert.equal(await relayMetabolicNativeOAuth(f.win,()=>now,c.identity),true);
  const auth=new URL(f.calls.at(-1)[1]);assert.equal(auth.origin,PROJECT);assert.equal(auth.pathname,'/auth/v1/authorize');assert.equal(auth.searchParams.get('provider'),provider);assert.equal(auth.searchParams.get('redirect_to'),NATIVE_REDIRECT);assert.equal(auth.searchParams.get('code_challenge'),challenge);assert.equal(auth.searchParams.get('code_challenge_method'),'s256');assert.equal(auth.searchParams.has('code_verifier'),false);assert.equal(f.calls[0][0],'history');
  assert.deepEqual(JSON.parse(f.sessionStorage.getItem(NATIVE_PENDING_KEY)),{nonce,provider,started:now});
  assert.equal(f.sessionStorage.getItem('unrelated'),'keep');assert.equal(f.localStorage.getItem('metabolic.oauth.pending.v2'),'old-web-state');assert.equal(f.a.hidden,true);
 }
});
test('inactive or unavailable provider never starts OAuth',async()=>{
 for(const provider of ['google','custom:telegram','apple','custom:amazon']){
  const f=fake(start(provider)),c=central();c.setPolicy({...policy(),disabled:['google','custom:telegram']});
  assert.equal(await relayMetabolicNativeOAuth(f.win,()=>now,c.identity),true);noRedirect(f);assert.equal(f.sessionStorage.getItem(NATIVE_PENDING_KEY),null);assert.equal(f.a.hidden,true);
 }
 const f=fake(start('google')),c=central();c.setMode('network');await relayMetabolicNativeOAuth(f.win,()=>now,c.identity);noRedirect(f);
});
test('native callback consumes same-tab state and clears history before exact scheme/link; blocked auto scheme fallback',async()=>{
 const f=fake(callback('abc-DEF_123'),{[NATIVE_PENDING_KEY]:JSON.stringify(pending),other:'keep'},{'metabolic.oauth.pending.v2':'old'});
 assert.equal(await relayMetabolicNativeOAuth(f.win,()=>now,active()),true);
 assert.equal(f.a.href,'com.somniel.metabolic://oauth/callback?nonce='+nonce+'&code=abc-DEF_123');
 assert.equal(f.a.hidden,false);assert.equal(f.calls[0][0],'history');assert.equal(f.calls[1][2],null);assert.equal(f.calls[1][3],NATIVE_CALLBACK_PAGE);assert.equal(f.sessionStorage.getItem('other'),'keep');assert.equal(f.localStorage.getItem('metabolic.oauth.pending.v2'),'old');
 const b=fake(callback('valid-code'),{[NATIVE_PENDING_KEY]:JSON.stringify(pending)});b.win.location.assign=()=>{throw Error('browser blocked')};await relayMetabolicNativeOAuth(b.win,()=>now,active());assert.equal(b.a.hidden,false);assert.match(b.a.href,/^com\.somniel\.metabolic:\/\/oauth\/callback\?/);
 const replay=fake(callback('abc-DEF_123'));await relayMetabolicNativeOAuth(replay.win,()=>now,active());noRedirect(replay);assert.equal(replay.a.hidden,true);
});
test('generic provider failure returns only oauth_failed, no provider error data',async()=>{
 for(const separator of ['&','#']){const f=fake(NATIVE_REDIRECT+separator+'error=access_denied&error_code=oauth_cancelled&error_description='+encodeURIComponent('synthetic detail'),{[NATIVE_PENDING_KEY]:JSON.stringify(pending)});
 await relayMetabolicNativeOAuth(f.win,()=>now,active());assert.equal(f.a.href,'com.somniel.metabolic://oauth/callback?nonce='+nonce+'&error=oauth_failed');assert.ok(!f.p.textContent.includes('synthetic detail'));assert.equal(f.calls[1][2],null);}
});
test('malformed, duplicate, arbitrary redirect, token/verifier start fragments denied; unknown provider rejected',async()=>{
 for(const url of [start('unknown'),start('google')+'&nonce='+nonce,start('google')+'&redirect_to=https://bad.invalid',start('google')+'&access_token=x',start('google')+'&verifier=x',start('google').replace(challenge,'short'),start('google').replace(nonce,'bad'),start('google')+'&',start('google').replace('google','%ZZ'),NATIVE_REDIRECT+'#metabolic_native_oauth=1']){
  const f=fake(url);assert.equal(await relayMetabolicNativeOAuth(f.win,()=>now,active()),true);noRedirect(f);assert.equal(f.a.hidden,true);assert.equal(f.sessionStorage.getItem(NATIVE_PENDING_KEY),null);
 }
 const duplicate=fake(start('google'),{[NATIVE_PENDING_KEY]:JSON.stringify(pending)});await relayMetabolicNativeOAuth(duplicate.win,()=>now,active());noRedirect(duplicate);
});
test('missing/expired/future state, code/hash/token replay, duplicates and wrong origin never return native scheme',async()=>{
 const good={[NATIVE_PENDING_KEY]:JSON.stringify(pending)};
 const cases=[
 [callback('x'),{}],[callback('x'),{[NATIVE_PENDING_KEY]:JSON.stringify({...pending,started:now-600001})}],[callback('x'),{[NATIVE_PENDING_KEY]:JSON.stringify({...pending,started:now+1})}],
 [callback('x'),{[NATIVE_PENDING_KEY]:JSON.stringify({...pending,verifier:'forbidden'})}],
 [NATIVE_REDIRECT,good],[NATIVE_CALLBACK_PAGE+'?code=x',good],[callback('x')+'&code=y',good],[callback('x')+'&error=access_denied',good],
 [callback('x')+'&access_token=x',good],[callback('x')+'&code_verifier=x',good],[callback('x')+'#access_token=x',good],[NATIVE_REDIRECT+'#error=access_denied&access_token=x',good],[NATIVE_REDIRECT+'#error=access_denied&error=duplicate',good],[callback('x')+'#error=access_denied',good],[NATIVE_REDIRECT+'&error=access_denied#error=access_denied',good],[NATIVE_REDIRECT+'#error_code=without_error',good],[NATIVE_REDIRECT+'#error=access_denied&unknown=1',good],[callback('x')+'&unknown=1',good],[callback('a\n'),good],[NATIVE_CALLBACK_PAGE+'?metabolic_native=1&metabolic_native=1&code=x',good]];
 for(const [url,initial] of cases){const f=fake(url,initial);assert.equal(await relayMetabolicNativeOAuth(f.win,()=>now,active()),true);noRedirect(f);assert.equal(f.a.hidden,true);}
 for(const url of [callback('x').replace('marcusdhaynes.github.io','wrong.invalid'),callback('x').replace('/account/','/other/')]){const f=fake(url,good);assert.equal(await relayMetabolicNativeOAuth(f.win,()=>now,active()),false);assert.equal(f.calls.length,0);assert.equal(f.sessionStorage.getItem(NATIVE_PENDING_KEY),good[NATIVE_PENDING_KEY]);}
});
test('storage or history failures fail closed; ordinary portal untouched',async()=>{
 const f=fake(start('google'));f.win.sessionStorage.setItem=()=>{throw Error('blocked')};await relayMetabolicNativeOAuth(f.win,()=>now,active());noRedirect(f);
 const h=fake(callback('x'),{[NATIVE_PENDING_KEY]:JSON.stringify(pending)});h.win.history.replaceState=()=>{throw Error('blocked')};await relayMetabolicNativeOAuth(h.win,()=>now,active());noRedirect(h);assert.equal(h.a.hidden,true);
 const ordinary=fake(NATIVE_CALLBACK_PAGE+'?code=old-browser',{other:'keep'},{'metabolic.oauth.pending.v2':'old'});assert.equal(await relayMetabolicNativeOAuth(ordinary.win,()=>now,active()),false);assert.equal(ordinary.calls.length,0);assert.equal(ordinary.localStorage.getItem('metabolic.oauth.pending.v2'),'old');
});
test('actual inline prior browser fallback bypasses native marker/pending; ordinary browser callback unchanged',()=>{
 const html=fs.readFileSync(new URL('../public/somniel-login/account/index.html',import.meta.url),'utf8');
 const inline=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 const oldKey='metabolic.oauth.pending.v2',oldPending=JSON.stringify({nonce:'w'.repeat(32),started:now-1000});
 const execute=f=>vm.runInNewContext(inline,{window:f.win,location:f.win.location,sessionStorage:f.sessionStorage,localStorage:f.localStorage,history:f.win.history,document:f.win.document,URL,URLSearchParams,Date:{now:()=>now}});
 for(const initial of [{[NATIVE_PENDING_KEY]:JSON.stringify(pending)},{[NATIVE_PENDING_KEY]:'corrupt'}]){const f=fake(NATIVE_CALLBACK_PAGE+'?code=x',initial,{[oldKey]:oldPending});execute(f);assert.equal(f.calls.length,0);assert.equal(f.localStorage.getItem(oldKey),oldPending);}
 const marker=fake(callback('x'),{}, {[oldKey]:oldPending});execute(marker);assert.equal(marker.calls.length,0);assert.equal(marker.localStorage.getItem(oldKey),oldPending);
 const ordinary=fake(NATIVE_CALLBACK_PAGE+'?code=web-code',{}, {[oldKey]:oldPending});execute(ordinary);assert.equal(ordinary.win.__metabolicReturning,true);assert.equal(ordinary.calls.at(-1)[1],'https://marcusdhaynes.github.io/MeTABolic/?metabolic_oauth='+'w'.repeat(32)+'&code=web-code');
 const module=fs.readFileSync(new URL('../public/somniel-login/account/portal.mjs',import.meta.url),'utf8');assert.match(module,/if\(!\(await relayMetabolicNativeOAuth\(\)\)&&!window\.__metabolicReturning&&!relayMetabolicOAuth\(\)&&!relaySeneternalOAuth\(\)&&!relayMarmaladeOAuth\(\)&&!relayIrisOAuth\(\)&&!relayAppOAuth\(\)\)/);
});
