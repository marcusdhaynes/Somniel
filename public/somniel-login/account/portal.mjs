import {mountSomnielLogin,applyProviderAvailability} from '../v1/panel.mjs';
import {SomnielIdentity,oauthURL} from '../v1/identity.mjs';
import {startAttempt,takeAttempt,callbackMessage} from '../v1/oauth-attempt.mjs';
import {mountAccountManager,readUsername,providerNames} from '../v1/account-manager.mjs?v=20261211-telegram1';
import {relayIrisOAuth} from './iris-oauth-relay.mjs?v=28';
import {relayMarmaladeOAuth} from './marmalade-oauth-relay.mjs?v=3';
import {relaySeneternalOAuth} from './seneternal-oauth-relay.mjs?v=1';
import {relayMetabolicOAuth} from './metabolic-oauth-relay.mjs?v=1';
if(!window.__metabolicReturning&&!relayMetabolicOAuth()&&!relaySeneternalOAuth()&&!relayMarmaladeOAuth()&&!relayIrisOAuth()){
const $=id=>document.getElementById(id);
const root=$('login'),member=$('member');
mountSomnielLogin(root,{stage:$('stage')});
const account=new SomnielIdentity(undefined,undefined,sessionStorage,{sessionKey:'somniel.account.portal.v1'});
const socialKey='somniel.account.oauth.attempt.v2',emailKey='somniel.account.verify.attempt.v2',redirect=()=>location.origin+location.pathname;
let mode='login',busy=false,enabled={},pendingEmail='';
function msg(s){$('accountInlineStatus').textContent=s;$('memberStatus').textContent=s;}
function availability(){
 applyProviderAvailability(root,enabled,busy);
 if(mode==='login'){
  $('authSubtitle').textContent=enabled['custom:telegram']===true
    ? 'Have an account already? Sign in as usual first, then connect Telegram in Sign-in methods.'
    : 'Sign in with your Somniel account to continue.';
 }
for(const id of ['accountLogin','accountSignup','showLogin','showSignup','backToLogin','resendEmail'])$(id).disabled=busy;}
function screen(next){mode=next;const signup=next==='signup',verify=next==='verify';$('authForm').hidden=verify;$('verificationPanel').hidden=!verify;for(const id of ['signupNameRow','signupEmailRow','signupPasswordRow','accountSignup'])$(id).hidden=!signup;$('accountLogin').hidden=signup;for(const id of ['confirmEmail','confirmPassword','signupName'])$(id).required=signup;$('accountPassword').autocomplete=signup?'new-password':'current-password';$('showLogin').setAttribute('aria-pressed',String(next==='login'));$('showSignup').setAttribute('aria-pressed',String(next!=='login'));$('authTitle').textContent=verify?'Verify your email':signup?'Create your Somniel account':'Welcome back';$('authSubtitle').textContent=verify?'Confirm once to use your account across participating apps.':signup?'One account for all participating Somniel apps.':'Sign in with your Somniel account to continue.';$('accountPassword').value='';$('confirmPassword').value='';msg('');}
async function run(fn){if(busy)return;busy=true;availability();try{await fn();}catch(e){msg(e.message||'Authentication failed.');}finally{busy=false;availability();}}
let manager=null;
async function linkAccount(provider,userId){
 if(enabled[provider]!==true)throw Error('This sign-in method isn’t available yet.');
 const challenge=await startAttempt(sessionStorage,socialKey,{kind:'link',provider,userId});
 try{location.assign(await account.linkURL(provider,redirect(),challenge,userId));}
 catch(e){sessionStorage.removeItem(socialKey);throw e;}
}
async function signedIn(){
 const user=await account.getUser();
 $('name').textContent=user.user_metadata?.display_name||user.user_metadata?.full_name||'Your account';
 $('email').textContent=user.email||'';
 $('providers').textContent='Sign in with: '+(providerNames(user).join(', ')||'Your Somniel account');
 root.hidden=true;member.hidden=false;msg('');
 let username='',usernameError=null;
 try{username=await readUsername(account,user.id);}catch(e){usernameError=e;}
 manager?.dispose();
 manager=mountAccountManager($('accountManager'),{identity:account,user,username,providers:enabled,onSaved:value=>{$('name').textContent='@'+value;},onLink:provider=>linkAccount(provider,user.id)});
 if(username)$('name').textContent='@'+username;
 if(usernameError)msg('Your account is signed in, but your username couldn’t be loaded. Try refreshing.');
}
$('showLogin').onclick=()=>screen('login');$('showSignup').onclick=()=>screen('signup');$('backToLogin').onclick=()=>screen('login');
$('togglePassword').onclick=()=>{const p=$('accountPassword');p.type=p.type==='password'?'text':'password';$('togglePassword').textContent=p.type==='password'?'Show':'Hide';};
$('authForm').onsubmit=e=>{e.preventDefault();run(async()=>{const email=$('accountEmail').value.trim(),password=$('accountPassword').value;if(mode==='signup'){if(email.toLowerCase()!==$('confirmEmail').value.trim().toLowerCase())throw Error('Email addresses do not match.');if(password!==$('confirmPassword').value)throw Error('Passwords do not match.');pendingEmail=email;const ok=await account.signUp(email,password,{name:$('signupName').value.trim(),challenge:await startAttempt(localStorage,emailKey,{kind:'email'}),redirectTo:redirect()});if(!ok){screen('verify');return;}localStorage.removeItem(emailKey);}else{await account.signIn(email,password);localStorage.removeItem(emailKey);}await signedIn();});};
$('resendEmail').onclick=()=>run(async()=>{if(!pendingEmail)throw Error('Return to registration and enter your email.');await account.request('/auth/v1/resend?redirect_to='+encodeURIComponent(redirect()),{type:'signup',email:pendingEmail});msg('Verification email requested.');});
for(const b of root.querySelectorAll('[data-provider]'))b.onclick=()=>run(async()=>{const provider=b.dataset.provider;if(!provider||enabled[provider]!==true)throw Error('Provider is not configured.');location.assign(oauthURL(provider,redirect(),await startAttempt(sessionStorage,socialKey,{kind:'login',provider})));});
async function logout(everywhere){sessionStorage.removeItem(socialKey);try{await account.signOut({everywhere});}finally{member.hidden=true;root.hidden=false;screen('login');}}
$('logout').onclick=()=>run(()=>logout(false));$('globalLogout').onclick=()=>{if(confirm('Sign out of Somniel on all devices?'))run(()=>logout(true));};
screen('login');
run(async()=>{
 const url=new URL(location.href),hash=new URLSearchParams(url.hash.slice(1));
 const code=url.searchParams.get('code');
 const failure=url.searchParams.get('error_code')||hash.get('error_code')||url.searchParams.get('error')||hash.get('error');
 const returned=Boolean(code||failure||hash.has('access_token'));
 if(returned&&code&&!sessionStorage.getItem(socialKey)&&!localStorage.getItem(emailKey)){
  const legacy='somniel.account.pending.v1';
  let record;try{record=JSON.parse(localStorage.getItem(legacy));}catch{}
  if(record&&record.linkUser===null){
   localStorage.setItem(emailKey,JSON.stringify({...record,kind:'email'}));
   localStorage.removeItem(legacy);
  }
 }
 const p=returned?(takeAttempt(sessionStorage,socialKey)||(code?takeAttempt(localStorage,emailKey,{email:true}):null)):null;
 if(returned)history.replaceState(null,'',url.pathname);
 const knownProviders=account.providers().then(value=>{enabled=value;},()=>{});
 const ready=async()=>{await knownProviders;if(account.signedIn)await signedIn();};
 if(!returned||p?.kind==='link'||failure||!p){
  try{await account.restore();}catch(e){if(!returned)throw e;}
 }
 if(!returned){await ready();return;}
 if(failure||!code||!p){
  await ready();
  msg(callbackMessage(failure,p?.kind==='link'));
  return;
 }
 if(p.kind==='link'){
  try{await account.exchangeLinkedCode(code,p.verifier,{userId:p.userId,provider:p.provider});}
  catch(e){await ready();throw e;}
  await ready();
  msg('Sign-in method linked. You can use either method to open the same account.');
 }else{
  await account.exchangeCode(code,p.verifier);
  await ready();
 }
});

}
