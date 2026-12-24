// Browser-to-native MeTABolic transaction relay; never receives a verifier or session token.
import {SomnielIdentity,oauthURL,SOCIAL_PROVIDERS,PROJECT} from '../v1/identity.mjs?v=20261224-native-policy2';
export const NATIVE_CALLBACK_PAGE='https://marcusdhaynes.github.io/Somniel/somniel-login/account/';
export const NATIVE_REDIRECT=NATIVE_CALLBACK_PAGE+'?metabolic_native=1';
export const NATIVE_PENDING_KEY='metabolic.native.oauth.pending.v1';
const DEST='com.somniel.metabolic://oauth/callback';
const TTL=600000;
const nonceOk=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{32}$/.test(x);
const challengeOk=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{43}$/.test(x);
const providerOk=x=>typeof x==='string'&&SOCIAL_PROVIDERS.includes(x);
const recordOk=(p,now)=>p&&typeof p==='object'&&!Array.isArray(p)&&Object.keys(p).sort().join(',')==='nonce,provider,started'&&nonceOk(p.nonce)&&providerOk(p.provider)&&Number.isSafeInteger(p.started)&&p.started>=0&&Number.isSafeInteger(now)&&now>=p.started&&now-p.started<=TTL;
function strictParams(raw){
 if(!raw||raw.length>8192)throw Error('Invalid transaction.');
 const out=new Map();
 for(const field of raw.split('&')){
  const eq=field.indexOf('=');
  if(eq<1)throw Error('Invalid transaction.');
  const k=decodeURIComponent(field.slice(0,eq).replace(/\+/g,' ')),v=decodeURIComponent(field.slice(eq+1).replace(/\+/g,' '));
  if(!k||out.has(k)||/[\u0000-\u001f\u007f]/.test(k))throw Error('Invalid transaction.');
  out.set(k,v);
 }
 return out;
}
const exact=(map,keys)=>map.size===keys.length&&keys.every(k=>map.has(k));
const errorOnly=(map,withMarker)=>map.has('error')&&map.get('error').trim().length>0&&map.get('error').length<=256&&[...map.keys()].every(k=>['error','error_code','error_description',...(withMarker?['metabolic_native']:[])].includes(k))&&[...map.values()].every(v=>v.length<=2048);
function nativeMarker(url){
 const hash=new URLSearchParams(url.hash.slice(1));
 return ['metabolic_native','metabolic_native_oauth'].some(k=>url.searchParams.has(k)||hash.has(k))
  ||/(?:^|[?&#])metabolic_native(?:_oauth)?(?:=|&|%|$)/.test(url.search+url.hash);
}
function status(win,message,target=null){
 const el=win.document?.getElementById('portal-loading'),p=el?.querySelector('p'),a=el?.querySelector('a');
 if(p)p.textContent=message;
 if(a){a.textContent='Return to MeTABolic';a.hidden=!target;if(target)a.href=target;else a.removeAttribute('href');}
 // If the expected status UI is absent, do not initiate a native callback.
 return !!(p&&a);
}
function clearURL(win,url){win.history.replaceState(null,'',url.pathname);}
function fail(win,url){
 // Only our own transaction is removed. Never touch another app's or portal's storage.
 try{win.sessionStorage.removeItem(NATIVE_PENDING_KEY)}catch{}
 try{clearURL(win,url)}catch{}
 status(win,'Sign-in could not be completed. Return to MeTABolic and try again.');
 return true;
}
export async function relayMetabolicNativeOAuth(win=window,clock=Date.now,identity=new SomnielIdentity()){
 let url;try{url=new URL(win.location.href)}catch{return false}
 if(url.origin+url.pathname!==NATIVE_CALLBACK_PAGE||url.username||url.password||url.port)return false;
 let raw=null;try{raw=win.sessionStorage.getItem(NATIVE_PENDING_KEY)}catch{if(nativeMarker(url))return fail(win,url);return false;}
 if(!nativeMarker(url)&&raw===null)return false;
 // Native state or a native marker owns this page. Never fall through to the legacy
 // browser relays even on malformed/expired/unsupported requests.
 try{
  const now=clock();if(!Number.isSafeInteger(now)||now<0)return fail(win,url);
  let pending=null;if(raw!==null){try{pending=JSON.parse(raw)}catch{}}
  if(url.hash&&url.search===''){
   const p=strictParams(url.hash.slice(1));
   if(!exact(p,['metabolic_native_oauth','nonce','provider','challenge'])||p.get('metabolic_native_oauth')!=='1'||!nonceOk(p.get('nonce'))||!providerOk(p.get('provider'))||!challengeOk(p.get('challenge')))return fail(win,url);
   // A second start cannot replace a live same-tab transaction.
   if(recordOk(pending,now))return fail(win,url);
   const provider=p.get('provider');
   const since=win.location.href;
   status(win,'Checking sign-in availability…');
   const enabled=await identity.providers();
   const issued=clock();
   if(win.location.href!==since||enabled?.[provider]!==true||!Number.isSafeInteger(issued)||issued<now||issued-now>TTL)return fail(win,url);
   const authorize=oauthURL(provider,NATIVE_REDIRECT,p.get('challenge'));
   // Strict fixed target: oauthURL owns the provider/project allowlist.
   const authURL=new URL(authorize);
   if(authURL.origin!==PROJECT||authURL.pathname!=='/auth/v1/authorize'||authURL.searchParams.get('redirect_to')!==NATIVE_REDIRECT||authURL.searchParams.get('provider')!==provider||authURL.searchParams.get('code_challenge')!==p.get('challenge')||authURL.searchParams.get('code_challenge_method')!=='s256')return fail(win,url);
   win.sessionStorage.setItem(NATIVE_PENDING_KEY,JSON.stringify({nonce:p.get('nonce'),provider,started:issued}));
   clearURL(win,url);
   status(win,'Opening secure sign-in…');
   win.location.replace(authorize);
   return true;
  }
  // Success is query-only PKCE code; Supabase can report failures in an error-only
  // fragment. The sole query marker must remain on fragment failures. Tokens,
  // verifier, duplicates, mixed success/error or unknown keys cannot return a code.
  if(!url.search||!recordOk(pending,now))return fail(win,url);
  const p=strictParams(url.search.slice(1));
  if(p.get('metabolic_native')!=='1')return fail(win,url);
  let result;
  if(url.hash){
   if(!exact(p,['metabolic_native'])||!errorOnly(strictParams(url.hash.slice(1)),false))return fail(win,url);
   result=['error','oauth_failed'];
  }else if(exact(p,['metabolic_native','code'])&&/^[A-Za-z0-9._~-]{1,2048}$/.test(p.get('code')||''))result=['code',p.get('code')];
  else if(errorOnly(p,true))result=['error','oauth_failed'];
  else return fail(win,url);
  const target=new URL(DEST);target.searchParams.set('nonce',pending.nonce);target.searchParams.set(result[0],result[1]);
  // One-use: state and callback query/hash are removed BEFORE any clickable callback.
  win.sessionStorage.removeItem(NATIVE_PENDING_KEY);
  clearURL(win,url);
  if(!status(win,result[0]==='code'?'Sign-in returned. Open MeTABolic to finish.':'Sign-in was not completed. Open MeTABolic to try again.',target.href))return true;
  // Some system browsers block automatic custom schemes without a user gesture.
  // The explicit link remains available; never fall back to a browser session.
  try{win.location.assign(target.href)}catch{}
  return true;
 }catch{return fail(win,url)}
}
