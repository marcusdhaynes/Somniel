import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {relayAppOAuth} from '../public/somniel-login/account/app-oauth-relays.mjs';
import {relaySeneternalOAuth} from '../public/somniel-login/account/seneternal-oauth-relay.mjs';
import {relayMarmaladeOAuth} from '../public/somniel-login/account/marmalade-oauth-relay.mjs';
import {ownerIntentClients} from '../services/shellagram-owner-intent/clients.mjs';
import {qualifiedShellagramOwnerConsent} from '../public/somniel-login/v1/shellagram-owner-consent-config.mjs';
const base='https://marcusdhaynes.github.io/Somniel/somniel-login/account/';
function fixture(relay,marker,origin,provider,flag=true){
 const h=new URLSearchParams({[marker]:'1',origin,nonce:'n'.repeat(32),challenge:'a'.repeat(43),provider,...(flag?{owner_consent:'1'}:{}),...(marker==='marmalade_oauth'?{mode:'same-tab'}:{})});
 let target=null;const win={location:{href:base+'#'+h,replace:x=>target=x},history:{replaceState(){}},sessionStorage:{setItem(){}},document:{body:{}}};
 assert.equal(relay(win),true);return target?new URL(target):null;
}
test('scope requests affect only explicit Telegram profile opt-in; existing relay routes and default sign-in remain unchanged',()=>{
 for(const [r,m,o]of [[relayAppOAuth,'proseu_oauth','https://marcusdhaynes.github.io'],[relayAppOAuth,'minternet_oauth','https://marcusdhaynes.github.io'],[relayAppOAuth,'plutrade_oauth','https://plutrade.com'],[relayAppOAuth,'sdggold_oauth','https://marcusdhaynes.github.io'],[relaySeneternalOAuth,'seneternal_oauth','https://seneternal.com'],[relayMarmaladeOAuth,'marmalade_oauth','https://marmaladeum.com']]){
  assert.equal(fixture(r,m,o,'custom:telegram').searchParams.get('scopes'),'openid profile');
  assert.equal(fixture(r,m,o,'custom:telegram',false).searchParams.has('scopes'),false);
  assert.equal(fixture(r,m,o,'google').searchParams.get('scopes'),'openid');
  assert.equal(fixture(r,m,o,'custom:telegram').searchParams.get('redirect_to'),base);
  assert.equal(fixture(r,m,'https://evil.example.invalid','custom:telegram'),null);
 }
});
test('public UI, signed intent and backend runtime registries match exactly for every activated source',()=>{
 assert.deepEqual(JSON.parse(readFileSync(new URL('../services/shellagram-owner-intent/clients.runtime.json',import.meta.url),'utf8')),ownerIntentClients);
 for(const [id,c]of Object.entries(ownerIntentClients)){
  const v=qualifiedShellagramOwnerConsent(id,c.callback);assert.equal(v?.officialOwnerApprovalReady,true);assert.equal(v?.approvalURL,'https://shellagram.somniel.com/sso/owner-from-app/start');
  assert.equal(qualifiedShellagramOwnerConsent(id,c.callback+'?evil=1'),null);
 }
 assert.equal(qualifiedShellagramOwnerConsent('unknown','https://www.somniel.com/somniel-login/account/'),null);
});

test('Calliopen production roots and GitHub Pages roundtrip ordinary Google/Telegram PKCE only',()=>{
 for(const [origin,path] of [['https://calliopen.com','/'],['https://www.calliopen.com','/'],['https://marcusdhaynes.github.io','/Calliopen/']]){
  for(const provider of ['google','custom:telegram']){
   const nonce='n'.repeat(32),challenge='a'.repeat(43);
   const storage=new Map(),history=[],navigations=[];
   const location={href:base+'#'+new URLSearchParams({calliopen_oauth:'1',origin,nonce,provider,challenge}),replace(x){navigations.push(x)}};
   const win={location,history:{replaceState(...a){history.push(a)}},sessionStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},document:{body:{}}};
   assert.equal(relayAppOAuth(win),true);
   const start=new URL(navigations.at(-1));assert.equal(start.searchParams.get('redirect_to'),base);assert.equal(start.searchParams.get('provider'),provider);assert.equal(start.searchParams.get('code_challenge'),challenge);assert.equal(start.searchParams.get('code_challenge_method'),'s256');
   location.href=base+'?code=fixture-auth-code';assert.equal(relayAppOAuth(win),true);assert.equal(storage.size,0);
   const returned=new URL(navigations.at(-1));assert.equal(returned.origin,origin);assert.equal(returned.pathname,path);assert.deepEqual([...returned.searchParams.entries()],[['calliopen_oauth',nonce],['code','fixture-auth-code']]);
   assert.equal(relayAppOAuth(win),false);
  }
 }
 for(const bad of ['http://calliopen.com','https://calliopen.com.evil.invalid','https://calliopen.com:8443','https://evil.calliopen.com','https://calliopen.com/other'])assert.equal(fixture(relayAppOAuth,'calliopen_oauth',bad,'google'),null);
 for(const marker of ['proseu_oauth','minternet_oauth','plutrade_oauth'])assert.equal(fixture(relayAppOAuth,marker,'https://calliopen.com','google'),null);
});

test('Deltos exact Pages PKCE relay starts either identity provider and consumes one callback',()=>{
 const origin='https://marcusdhaynes.github.io',path='/Deltos/',nonce='n'.repeat(32),challenge='x'.repeat(43);
 for(const provider of ['google','custom:telegram']){
  const store=new Map(),nav=[];
  const location={href:base+'#'+new URLSearchParams({deltos_oauth:'1',origin,nonce,provider,challenge}),replace(x){nav.push(x)}};
  const win={location,history:{replaceState(){}},sessionStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},document:{body:{}}};
  assert.equal(relayAppOAuth(win),true);
  const start=new URL(nav.at(-1));assert.equal(start.searchParams.get('provider'),provider);assert.equal(start.searchParams.get('redirect_to'),base);assert.equal(start.searchParams.get('code_challenge'),challenge);assert.equal(start.searchParams.get('code_challenge_method'),'s256');
  location.href=base+'?code=fixture-code';assert.equal(relayAppOAuth(win),true);
  const target=new URL(nav.at(-1));assert.equal(target.origin,origin);assert.equal(target.pathname,path);assert.deepEqual([...target.searchParams.entries()],[['deltos_oauth',nonce],['code','fixture-code']]);assert.equal(store.size,0);
  assert.equal(relayAppOAuth(win),false);
 }
 for(const bad of ['https://deltos.com','http://marcusdhaynes.github.io','https://marcusdhaynes.github.io.evil.invalid','https://marcusdhaynes.github.io/Other/','https://marcusdhaynes.github.io:8443'])assert.equal(fixture(relayAppOAuth,'deltos_oauth',bad,'google'),null);
});

test('Mnemosyne exact Pages relay supports ordinary identity, never broadens mounted/custom origins',()=>{
 const origin='https://marcusdhaynes.github.io',path='/Mnemosyne/',nonce='m'.repeat(32),challenge='q'.repeat(43);
 for(const provider of ['google','custom:telegram']){
  const storage=new Map(),nav=[];
  const location={href:base+'#'+new URLSearchParams({mnemosyne_oauth:'1',origin,nonce,provider,challenge}),replace(x){nav.push(x)}};
  const win={location,history:{replaceState(){}},sessionStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},document:{body:{}}};
  assert.equal(relayAppOAuth(win),true);const request=new URL(nav.at(-1));
  assert.equal(request.searchParams.get('provider'),provider);assert.equal(request.searchParams.get('redirect_to'),base);assert.equal(request.searchParams.get('code_challenge'),challenge);assert.equal(request.searchParams.get('code_challenge_method'),'s256');
  location.href=base+'?code=fixture-code';assert.equal(relayAppOAuth(win),true);
  const returned=new URL(nav.at(-1));assert.equal(returned.origin,origin);assert.equal(returned.pathname,path);assert.deepEqual([...returned.searchParams.entries()],[['mnemosyne_oauth',nonce],['code','fixture-code']]);assert.equal(storage.size,0);assert.equal(relayAppOAuth(win),false);
 }
 for(const bad of ['https://www.somniel.com','https://somniel.com','https://mnemosyne.com','https://marcusdhaynes.github.io/Other/','https://marcusdhaynes.github.io.evil.invalid'])assert.equal(fixture(relayAppOAuth,'mnemosyne_oauth',bad,'google'),null);
 for(const marker of ['mnemosyne_oauth','deltos_oauth'])for(const invalid of [{nonce:'short'},{challenge:'short'},{provider:'unknown'}]){
  const h=new URLSearchParams({[marker]:'1',origin,nonce,challenge,provider:'google',...invalid});
  let destination=null;const win={location:{href:base+'#'+h,replace:x=>destination=x},history:{replaceState(){}},sessionStorage:{setItem(){throw Error('invalid transaction must not be stored')}},document:{body:{}}};
  assert.equal(relayAppOAuth(win),true);assert.equal(destination,null);
 }
});

test('PluTrade Pages-only marker preserves canonical production origin and supports both identity providers',()=>{
 for(const [marker,origin,path] of [['plutrade_pages_oauth','https://marcusdhaynes.github.io','/PluTrade/'],['plutrade_oauth','https://plutrade.com','/']]){
  for(const provider of ['google','custom:telegram']){
   const nonce='p'.repeat(32),challenge='a'.repeat(43),storage=new Map(),nav=[];
   const location={href:base+'#'+new URLSearchParams({[marker]:'1',origin,nonce,provider,challenge}),replace(x){nav.push(x)}};
   const win={location,history:{replaceState(){}},sessionStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},document:{body:{}}};
   assert.equal(relayAppOAuth(win),true);const request=new URL(nav.at(-1));
   assert.equal(request.searchParams.get('provider'),provider);assert.equal(request.searchParams.get('redirect_to'),base);assert.equal(request.searchParams.get('code_challenge'),challenge);assert.equal(request.searchParams.get('code_challenge_method'),'s256');
   location.href=base+'?code=fixture-code';assert.equal(relayAppOAuth(win),true);const returned=new URL(nav.at(-1));
   assert.equal(returned.origin,origin);assert.equal(returned.pathname,path);assert.deepEqual([...returned.searchParams.entries()],[[marker,nonce],['code','fixture-code']]);assert.equal(storage.size,0);assert.equal(relayAppOAuth(win),false);
  }
 }
 assert.equal(fixture(relayAppOAuth,'plutrade_pages_oauth','https://plutrade.com','google'),null);
 assert.equal(fixture(relayAppOAuth,'plutrade_oauth','https://marcusdhaynes.github.io','google'),null);
 assert.equal(fixture(relayAppOAuth,'plutrade_pages_oauth','https://evil.example.invalid','google'),null);
});
