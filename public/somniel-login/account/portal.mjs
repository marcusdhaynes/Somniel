import {mountSomnielLogin,applyProviderAvailability,refreshLoggedInIndicator,hideLoggedInIndicator} from '../v1/panel.mjs?v=20261231-ipad1';
import {SomnielIdentity,oauthURL,PROJECT,PUBLIC_KEY,SHARED_SESSION_KEY,SHARED_SESSION_TS_KEY,SHARED_EPOCH_KEY,LOGOUT_TOMBSTONE_KEY,KEEP_SIGNED_IN_KEY,writeSharedSessionCookies,clearSharedIdentity,clearStaleSharedIdentity,sharedEpochTs,logoutTombstoneTs,writeUsernameCache,bridgeLogoutURL,FALLBACK_PROVIDERS,timeoutSignal} from '../v1/identity.mjs?v=20261231-ipad1';
import {mountAccountManager,readUsername,providerLabel} from '../v1/account-manager.mjs?v=20261231-ipad1';
import {relayIrisOAuth} from './iris-oauth-relay.mjs?v=28';
import {relayMarmaladeOAuth} from './marmalade-oauth-relay.mjs?v=4-owner-profile';
import {relaySeneternalOAuth} from './seneternal-oauth-relay.mjs?v=2-owner-profile';
import {relayMetabolicOAuth} from './metabolic-oauth-relay.mjs?v=1';
import {relayMetabolicNativeOAuth} from './metabolic-native-oauth-relay.mjs?v=3-refresh';
import {relayAppOAuth} from './app-oauth-relays.mjs?v=8-plutrade-pages';
import {createDirectOwnerConsentAdapter} from '../v1/direct-owner-consent-client.mjs';
import {qualifiedShellagramOwnerConsent} from '../v1/shellagram-owner-consent-config.mjs';
if(!(await relayMetabolicNativeOAuth())&&!window.__metabolicReturning&&!relayMetabolicOAuth()&&!relaySeneternalOAuth()&&!relayMarmaladeOAuth()&&!relayIrisOAuth()&&!relayAppOAuth()){
const $=id=>document.getElementById(id);
const root=$('login'),member=$('member');
const account=new SomnielIdentity(undefined,undefined,sessionStorage,{sessionKey:'somniel.account.portal.v1'});
const pendingKey='somniel.account.pending.v1',mergeKey='somniel.account.merge.v1',redirect=()=>location.origin+location.pathname;
// The real account portal is the first direct-login integration point.
 // The reviewed allowlist is deliberately empty until owner-authority qualification.
 const ownerAppId=location.origin==='https://www.somniel.com'?'somniel-account-www':location.origin==='https://somniel.com'?'somniel-account-live':'somniel-account';
 const ownerConfig=qualifiedShellagramOwnerConsent(ownerAppId,redirect());
 let ownerAdapter=null;
 try{
  if(ownerConfig)ownerAdapter=createDirectOwnerConsentAdapter({...ownerConfig,identity:account,storage:sessionStorage,appId:ownerAppId,postLaunch:({action,launch})=>{
   const form=document.createElement('form');form.method='POST';form.action=action;form.hidden=true;
   const input=document.createElement('input');input.type='hidden';input.name='launch';input.value=launch;form.append(input);document.body.append(form);form.submit();
  }});
 }catch{/* optional qualification failure must never disrupt normal login */}
 const mounted=mountSomnielLogin(root,{stage:$('stage'),shellagramConsent:ownerAdapter?{officialOwnerApprovalReady:true,startOfficialOwnerApproval:args=>ownerAdapter.afterPkce(args)}:null});
 const ownerStatusMessage=kind=>({connected:'Shellagram owner authorization confirmed.', 'already-connected':'Shellagram is already connected to your authorized account.',cancelled:'Signed in. Shellagram connection cancelled.','not-connected':'Signed in. Shellagram was not connected.',unavailable:'Signed in. Shellagram connection is unavailable.'}[kind]||'');
 const consentKey='somniel.keepSignedIn.v1',portalSessionKey='somniel.account.portal.v1';
const keepBox=$('keepSignedIn');
function publishSharedCookies(){
 try{
  if(clearStaleSharedIdentity()){hideLoggedInIndicator(root);return;}
  const t=localStorage.getItem(SHARED_SESSION_KEY);
  if(t&&localStorage.getItem(consentKey)==='1')writeSharedSessionCookies(t,localStorage.getItem(SHARED_SESSION_TS_KEY)||Date.now(),'1',localStorage.getItem(SHARED_EPOCH_KEY)||sharedEpochTs());
 }catch{}
}
function applyConsent(){
 if(keepBox?.checked){localStorage.setItem(consentKey,'1');account.useStorage(localStorage,SHARED_SESSION_KEY);publishSharedCookies();}
 else{
  // Unchecked = session-only: drop the shared copy, its epoch/
  // username cache and .somniel.com cookies, not just the flag.
  clearSharedIdentity();
  account.useStorage(sessionStorage,portalSessionKey);
  refreshLoggedInIndicator(root).catch(()=>{});
 }
}
if(clearStaleSharedIdentity()){if(keepBox)keepBox.checked=false;hideLoggedInIndicator(root);}
else if(localStorage.getItem(consentKey)==='1'){if(keepBox)keepBox.checked=true;account.useStorage(localStorage,SHARED_SESSION_KEY);}
keepBox?.addEventListener('change',applyConsent);
let mode='login',busy=false,enabled={},pendingEmail='';
function msg(s){$('accountInlineStatus').textContent=s;$('memberStatus').textContent=s;}
async function requireActiveProvider(provider){enabled=await account.providers();availability();if(enabled[provider]!==true)throw Error('Provider not configured.');}
function availability(){applyProviderAvailability(root,enabled,busy);for(const id of ['accountLogin','accountSignup','showLogin','showSignup','backToLogin','resendEmail','keepSignedIn']){const el=$(id);if(el)el.disabled=busy;}}
function screen(next){mode=next;const signup=next==='signup',verify=next==='verify';$('authForm').hidden=verify;$('verificationPanel').hidden=!verify;for(const id of ['signupNameRow','signupEmailRow','signupPasswordRow','accountSignup'])$(id).hidden=!signup;$('accountLogin').hidden=signup;for(const id of ['confirmEmail','confirmPassword','signupName'])$(id).required=signup;$('accountPassword').autocomplete=signup?'new-password':'current-password';$('showLogin').setAttribute('aria-pressed',String(next==='login'));$('showSignup').setAttribute('aria-pressed',String(next!=='login'));$('authTitle').textContent=verify?'Verify your email':signup?'Create your Somniel account':'Welcome Back';$('authSubtitle').textContent=verify?'Confirm once to use your account across participating apps.':signup?'One account for all participating Somniel apps.':'Sign in with your Somniel account to continue.';$('accountPassword').value='';$('confirmPassword').value='';msg('');}
async function run(fn){if(busy)return;busy=true;availability();try{await fn();}catch(e){msg(e.message||'Authentication failed.');if(!account.signedIn)refreshLoggedInIndicator(root).catch(()=>{});}finally{busy=false;availability();}}
function pending(){try{const p=JSON.parse(localStorage.getItem(pendingKey));return p&&Date.now()-p.time<86400000?p:null;}catch{return null;}}
async function challenge(linkUser=null,provider=null){const encode=bytes=>btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');const verifier=encode(crypto.getRandomValues(new Uint8Array(32)));localStorage.setItem(pendingKey,JSON.stringify({verifier,time:Date.now(),linkUser,provider}));return encode(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))));}
let manager=null;
let pendingCombine=null;
async function linkAccount(provider,userId){
 ownerAdapter?.clear();
 await requireActiveProvider(provider);
 sessionStorage.setItem('somniel.account.connect.v1',JSON.stringify({provider,time:Date.now()}));
 const challengeValue=await challenge(userId),url=new URL(PROJECT+'/auth/v1/user/identities/authorize');
 for(const [k,v] of Object.entries({provider,redirect_to:redirect(),code_challenge:challengeValue,code_challenge_method:'s256',skip_http_redirect:'true'}))url.searchParams.set(k,v);
 const response=await fetch(url,{headers:{apikey:PUBLIC_KEY,Authorization:'Bearer '+await account.authenticatedToken()},credentials:'omit',cache:'no-store',signal:timeoutSignal(15000)});
 if(!response.ok)throw Error('Identity linking is unavailable. The authentication administrator may need to enable manual linking.');
 const data=await response.json(),target=new URL(data.url);if(target.protocol!=='https:')throw Error('Invalid linking redirect.');location.assign(target.href);
}
const absorbKey='somniel.account.absorb.v1';
async function alreadyHaveAccount(){
 ownerAdapter?.clear();
 const currentRefresh=sessionStorage.getItem(portalSessionKey)||localStorage.getItem(SHARED_SESSION_KEY);
 if(!currentRefresh)throw Error('Sign in again first.');
 const current=await account.getUser().catch(()=>null);
 sessionStorage.setItem(absorbKey,JSON.stringify({duplicateRefresh:currentRefresh,duplicateId:current?.id||null,time:Date.now()}));
 // Local sign-out only: the saved session must stay valid to prove this
 // sign-in when the existing account signs in next.
 account.clear();
 sessionStorage.removeItem(portalSessionKey);
 clearSharedIdentity({preserveKeep:true});
 member.hidden=true;root.hidden=false;screen('login');
 hideLoggedInIndicator(root);refreshLoggedInIndicator(root).catch(()=>{});
 msg('Sign in with your existing account to connect this sign-in to it.');
}
async function finishAbsorb(){
 let a;try{a=JSON.parse(sessionStorage.getItem(absorbKey)||'null')}catch{}
 sessionStorage.removeItem(absorbKey);
 if(!a||Date.now()-a.time>600000)return null;
 const keeper=await account.getUser().catch(()=>null);
 if(!keeper)return 'Could not finish connecting. Please try again.';
 try{
  const keeperToken=await account.authenticatedToken();
  const duplicateSession=await account.request('/auth/v1/token?grant_type=refresh_token',{refresh_token:a.duplicateRefresh});
  if(duplicateSession.user?.id===keeper.id)return 'That sign-in is already this account.';
  const response=await fetch(PROJECT+'/functions/v1/somniel-merge-accounts',{method:'POST',headers:{apikey:PUBLIC_KEY,Authorization:'Bearer '+duplicateSession.access_token,'Content-Type':'application/json'},body:JSON.stringify({keeper_access_token:keeperToken}),credentials:'omit',cache:'no-store',signal:timeoutSignal(30000)});
  const data=await response.json().catch(()=>null);
  if(!response.ok||!data?.ok)throw Error('Connecting failed. Your accounts were not changed.');
  return 'Connected. All your sign-ins now open this account.';
 }catch(e){return e.message||'Connecting failed. Your accounts were not changed.';}
}
async function mergeAccount(provider,userId){
 ownerAdapter?.clear();
 await requireActiveProvider(provider);
 const keeperRefresh=sessionStorage.getItem(portalSessionKey)||localStorage.getItem(SHARED_SESSION_KEY);
 if(!keeperRefresh)throw Error('Sign in again before merging.');
 sessionStorage.setItem(mergeKey,JSON.stringify({keeperRefresh,keeperId:userId,provider,time:Date.now()}));
 location.assign(oauthURL(provider,redirect(),await challenge()));
}
async function finishMerge(){
 let m;try{m=JSON.parse(sessionStorage.getItem(mergeKey)||'null')}catch{}
 sessionStorage.removeItem(mergeKey);
 if(!m||Date.now()-m.time>600000)return null;
 const label=providerLabel(m.provider);
 const restoreKeeper=async()=>{try{await account.restoreWith(m.keeperRefresh);}catch{account.clear();}};
 const duplicate=await account.getUser().catch(()=>null);
 if(!duplicate){await restoreKeeper();return 'Merge could not be completed. Please try again.';}
 if(duplicate.id===m.keeperId)return 'That '+label+' sign-in is already this account — nothing to merge.';
 try{
  const duplicateToken=await account.authenticatedToken();
  const keeperSession=await account.request('/auth/v1/token?grant_type=refresh_token',{refresh_token:m.keeperRefresh});
  const response=await fetch(PROJECT+'/functions/v1/somniel-merge-accounts',{method:'POST',headers:{apikey:PUBLIC_KEY,Authorization:'Bearer '+duplicateToken,'Content-Type':'application/json'},body:JSON.stringify({keeper_access_token:keeperSession.access_token}),credentials:'omit',cache:'no-store',signal:timeoutSignal(30000)});
  const data=await response.json().catch(()=>null);
  await account.restoreWith(keeperSession.refresh_token);
  if(!response.ok||!data?.ok)throw Error(data?.error==='same_account'?'That '+label+' sign-in is already this account — nothing to merge.':'Merge failed. Your accounts were not changed.');
  return 'Combined. '+label+' now signs into this account.';
 }catch(e){
  if(!account.signedIn||(await account.getUser().catch(()=>null))?.id!==m.keeperId)await restoreKeeper();
  return e.message||'Merge failed. Your accounts were not changed.';
 }
}
async function signedIn(){if(clearStaleSharedIdentity()){hideLoggedInIndicator(root);throw Error('Signed out.');}publishSharedCookies();let absorbMsg=null;try{const a=JSON.parse(sessionStorage.getItem(absorbKey)||'null');if(a&&Date.now()-a.time<600000){const me=await account.getUser().catch(()=>null);if(me&&me.id!==a.duplicateId)absorbMsg=await finishAbsorb();else if(me)sessionStorage.removeItem(absorbKey);}}catch{}const user=await account.getUser();$('name').textContent=user.user_metadata?.display_name||user.user_metadata?.full_name||'Your account';$('email').textContent=user.email||'';$('providers').textContent='Linked sign-in methods: '+([...new Set((user.identities||[]).map(i=>providerLabel(i.provider)))].join(', ')||'Account');root.hidden=true;member.hidden=false;msg('');localStorage.removeItem(pendingKey);const username=await readUsername(account,user.id);if(username)writeUsernameCache(username);manager?.dispose();manager=mountAccountManager($('accountManager'),{identity:account,user,username,providers:enabled,onSaved:value=>{$('name').textContent='@'+value;},onConnect:provider=>linkAccount(provider,user.id),pendingCombine,onCombine:provider=>mergeAccount(provider,user.id),onDismissCombine:()=>{pendingCombine=null;signedIn();},onAlreadyHaveAccount:()=>alreadyHaveAccount()});$('name').textContent=username?'@'+username:'Choose Your Somniel Username';if(absorbMsg)msg(absorbMsg);}
$('showLogin').onclick=()=>screen('login');$('showSignup').onclick=()=>screen('signup');$('backToLogin').onclick=()=>screen('login');
$('togglePassword').onclick=()=>{const p=$('accountPassword');p.type=p.type==='password'?'text':'password';$('togglePassword').textContent=p.type==='password'?'Show':'Hide';};
$('authForm').onsubmit=e=>{e.preventDefault();ownerAdapter?.clear();applyConsent();run(async()=>{const email=$('accountEmail').value.trim(),password=$('accountPassword').value;if(mode==='signup'){if(email.toLowerCase()!==$('confirmEmail').value.trim().toLowerCase())throw Error('Email addresses do not match.');if(password!==$('confirmPassword').value)throw Error('Passwords do not match.');pendingEmail=email;const ok=await account.signUp(email,password,{name:$('signupName').value.trim(),challenge:await challenge(),redirectTo:redirect()});if(!ok){screen('verify');return;}}else await account.signIn(email,password);await signedIn();});};
$('resendEmail').onclick=()=>run(async()=>{if(!pendingEmail)throw Error('Return to registration and enter your email.');await account.request('/auth/v1/resend?redirect_to='+encodeURIComponent(redirect()),{type:'signup',email:pendingEmail});msg('Verification email requested.');});
for(const b of root.querySelectorAll('[data-provider]'))b.onclick=e=>{const provider=b.dataset.provider,requested=mounted.shellagramConsent?.takeIntent(provider,e)===true;applyConsent();run(async()=>{if(!provider)throw Error('Provider is not configured.');await requireActiveProvider(provider);const pkce=await challenge(null,provider);ownerAdapter?.capture({requested,provider,challenge:pkce});location.assign(oauthURL(provider,redirect(),pkce,{ownerConsent:!!ownerAdapter&&requested}));});};
async function logout(everywhere){
 ownerAdapter?.clear();
 hideLoggedInIndicator(root);
 let ts=0,error=null;
 try{ts=await account.signOut({everywhere});}catch(e){error=e;}
 sessionStorage.removeItem(portalSessionKey);
 member.hidden=true;root.hidden=false;screen('login');
 if(keepBox)keepBox.checked=false;
 // Portal logout must refresh the indicator: it previously kept
 // showing '@username' from the never-cleared cache after sign-out.
 await refreshLoggedInIndicator(root).catch(()=>{});
 hideLoggedInIndicator(root);
 if(error)throw error;
 // Clear the OTHER origin's first-party copy too (github.io when
 // signing out on somniel.com, somniel.com when on github.io):
 // the bridge logout mode stamps the same tombstone there and
 // returns here signed out. Shellagram storage is untouched.
 const back=location.origin+location.pathname+'?somniel_logged_out=1';
 const bridge=bridgeLogoutURL(ts||logoutTombstoneTs(),{returnTo:back});
 if(bridge)location.assign(bridge);
}
$('backBtn').onclick=()=>{if(history.length>1&&document.referrer&&new URL(document.referrer).origin!==location.origin){history.back();}else{member.hidden=true;root.hidden=false;screen('login');}};
$('logout').onclick=()=>run(()=>logout(false));$('globalLogout').onclick=()=>{if(confirm('Sign out of Somniel on all devices?'))run(()=>logout(true));};
function checkExternalLogout(){
 // Logout in another tab (storage event) or on another subdomain
 // (cookie tombstone, seen on focus): leave the member view.
 if(member.hidden)return;
 if(clearStaleSharedIdentity()||(logoutTombstoneTs()&&!account.signedIn)){
  account.clear();sessionStorage.removeItem(portalSessionKey);
  member.hidden=true;root.hidden=false;screen('login');
  if(keepBox)keepBox.checked=false;
  hideLoggedInIndicator(root);refreshLoggedInIndicator(root).catch(()=>{});
 }
}
window.addEventListener('storage',e=>{if(e.key===null||[SHARED_SESSION_KEY,SHARED_EPOCH_KEY,LOGOUT_TOMBSTONE_KEY,KEEP_SIGNED_IN_KEY].includes(e.key))checkExternalLogout();});
window.addEventListener('focus',checkExternalLogout);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')checkExternalLogout();});
screen('login');
run(async()=>{const url=new URL(location.href);
 if(url.searchParams.has('somniel_logged_out')){
  history.replaceState(null,'',url.pathname);
  hideLoggedInIndicator(root);await refreshLoggedInIndicator(root).catch(()=>{});hideLoggedInIndicator(root);
  msg('Signed out.');
 }
 const code=url.searchParams.get('code'),p=pending();let mergeMsg=null,ownerMsg='';
 if(ownerAdapter&&(url.searchParams.has('shellagram_result')||url.searchParams.has('shellagram_state'))){
  history.replaceState(null,'',url.pathname);
  await account.restore().catch(()=>false);
  if(account.signedIn){const result=await ownerAdapter.completeOwnerReturn(url.href);await signedIn();msg(ownerStatusMessage(result.kind));}
  else{ownerAdapter.clear();msg('Sign in again. Shellagram authorization is unavailable.');}
  return;
 }
const hashParams=new URLSearchParams(url.hash.replace(/^#/,''));const errParam=k=>url.searchParams.get(k)||hashParams.get(k);const hasError=url.searchParams.has('error')||hashParams.has('error');const errText=((errParam('error_code')||'')+' '+(errParam('error_description')||'')+' '+(errParam('error')||'')).toLowerCase();if(code||hasError||url.hash){history.replaceState(null,'',url.pathname);if(hasError&&/identity|already/.test(errText)){try{const c=JSON.parse(sessionStorage.getItem('somniel.account.connect.v1')||'null');if(c&&Date.now()-c.time<600000)pendingCombine=c.provider;}catch{}}sessionStorage.removeItem('somniel.account.connect.v1');if(code&&p?.verifier){const ordinary=!p.linkUser&&!sessionStorage.getItem(mergeKey)&&!sessionStorage.getItem(absorbKey);
 try{await account.exchangeCode(code,p.verifier);}catch(err){ownerAdapter?.clear();throw err;}
 if(p.linkUser&&(await account.getUser()).id!==p.linkUser){account.clear();throw Error('Linked sign-in returned a different account. Sign in again.');}mergeMsg=await finishAbsorb()||await finishMerge();
 if(ownerAdapter){if(ordinary&&!mergeMsg){const result=await ownerAdapter.afterPkce({provider:p.provider,verifier:p.verifier,verifiedSignIn:true});ownerMsg=ownerStatusMessage(result.kind);}else ownerAdapter.clear();}
 }else if(code||hasError){ownerAdapter?.clear();sessionStorage.removeItem(mergeKey);if(!pendingCombine)throw Error('Sign-in could not be completed. Please try again.');await account.restore();}}else{sessionStorage.removeItem(mergeKey);await account.restore().catch(()=>false);}if(account.signedIn)await signedIn();else await refreshLoggedInIndicator(root).catch(()=>{});if(mergeMsg)msg(mergeMsg);else if(ownerMsg)msg(ownerMsg);});
enabled={...FALLBACK_PROVIDERS};availability();account.providers().then(p=>{enabled=p;availability();if(account.signedIn)void signedIn().catch(e=>msg(e.message));}).catch(()=>{});

}
