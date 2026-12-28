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
