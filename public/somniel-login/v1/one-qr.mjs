// Somniel Login one-QR (Telegram + Shellagram, single MTProto QR scan).
//
// Flow when Stay Logged In is checked and Telegram is chosen:
//   1. The panel opens ONE popup to Shellagram's MTProto QR page
//      (SHELLAGRAM_ONE_QR_URL) with an opaque `state` and our `return_to`.
//      The user scans that single QR in Telegram (2FA there if required);
//      the Telegram OIDC QR/confirm step is skipped entirely.
//   2. Shellagram proves the scanned Telegram account server-side and
//      returns a short-lived signed assertion, either by postMessage to
//      the opener ({type:'somniel-one-qr-assertion', assertion, state},
//      exact targetOrigin, from SHELLAGRAM_ORIGIN only) or, if the popup
//      was blocked and we redirected instead, by returning to `return_to`
//      with ?one_qr_assertion=...&one_qr_state=...
//   3. The assertion is exchanged at the Somniel backend
//      (ASSERTION_EXCHANGE_PATH on the Supabase project). The backend —
//      never this code — verifies the Shellagram signature, expiry,
//      audience and state binding, maps the Telegram identity to the
//      existing custom:telegram Somniel account, and returns a normal
//      Somniel session {access_token, refresh_token, expires_in}.
//      No Telegram session, MTProto credential or message data ever
//      reaches this frontend; the assertion carries identity only.
//   4. That single Telegram QR + Stay Logged In authorizes BOTH halves:
//      the Somniel session and the Shellagram connection (the backend
//      adopts the staged MTProto session in the same exchange). No
//      second QR is ever shown. Any failure stops here with a retry
//      message -- it never auto-starts the Telegram OIDC QR. Standard
//      Telegram sign-in remains only as the user's explicit choice
//      (uncheck Stay Logged In, then tap Telegram). Unchecked = old
//      flow always.
//
// ONE_QR_ENABLED is true everywhere: every Somniel Login panel shows the
// single Stay Logged In checkbox and runs this flow when it is checked and
// Telegram is chosen. Any failure falls back to Telegram OIDC.
import {PROJECT,PUBLIC_KEY} from './identity.mjs?v=20261230-logout1';

export const ONE_QR_ENABLED=true;
export const SHELLAGRAM_ORIGIN='https://shellagram.somniel.com';
export const SHELLAGRAM_ONE_QR_URL=SHELLAGRAM_ORIGIN+'/sso/one-qr/start';
export const ASSERTION_EXCHANGE_PATH='/functions/v1/somniel-one-qr-assertion';
export const ONE_QR_STATE_KEY='somniel.oneQr.pending.v1';
export const ONE_QR_TIMEOUT_MS=180000;

const opaque=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{43}$/.test(x);
// Signed assertion: compact base64url segments, bounded, no whitespace.
const assertionShape=x=>typeof x==='string'&&x.length>=32&&x.length<=4096&&/^[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+){1,2}$/.test(x);

export function oneQrEnabled(search=''){
  if(ONE_QR_ENABLED)return true;
  try{return new URLSearchParams(search).get('one_qr')==='1';}catch{return false;}
}
// The ONLY gate: Telegram provider + Stay Logged In checked. Everything else
// (Google, unchecked, checkbox absent) keeps the existing flow byte-for-byte.
export function shouldUseOneQr(provider,shellagramChecked){
  return provider==='custom:telegram'&&shellagramChecked===true;
}
export function newOneQrState(cryptoObj=globalThis.crypto){
  const bytes=cryptoObj.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}
// return_to must be one of our own login surfaces; Shellagram must apply
// the same allowlist server-side before honouring it (open-redirect guard).
export function validReturnTo(value){
  let url;try{url=new URL(value);}catch{return false;}
  if(url.protocol!=='https:'||url.username||url.password)return false;
  const host=url.hostname.toLowerCase();
  if(host==='somniel.com'||host==='www.somniel.com'||/^[a-z0-9-]+\.somniel\.com$/.test(host))return true;
  // Somniel apps on their own domains (exact hosts only), so checked
  // Telegram there runs one-QR too instead of a second OIDC QR.
  if(['seneternal.com','www.seneternal.com','marmaladeum.com','www.marmaladeum.com',
      'calliopen.com','www.calliopen.com','plutrade.com','www.plutrade.com'].includes(host))return true;
  // Canonical login surfaces and every app hosted under the same account
  // (marcusdhaynes.github.io/<App>/...), so app adapters inherit one-QR.
  return host==='marcusdhaynes.github.io'&&/^\/[A-Za-z0-9][A-Za-z0-9._-]*\//.test(url.pathname);
}
export function oneQrStartURL({returnTo,state}){
  if(!opaque(state))throw Error('Invalid one-QR state.');
  if(!validReturnTo(returnTo))throw Error('Invalid one-QR return address.');
  const url=new URL(SHELLAGRAM_ONE_QR_URL);
  url.searchParams.set('return_to',returnTo);
  url.searchParams.set('state',state);
  return url.href;
}
// Redirect-return leg: ?one_qr_assertion=...&one_qr_state=... must match
// the state we stored before leaving. Returns the assertion or null.
export function assertionFromReturn(search,expectedState){
  let params;try{params=new URLSearchParams(search);}catch{return null;}
  const assertion=params.get('one_qr_assertion'),state=params.get('one_qr_state');
  if(!opaque(expectedState)||state!==expectedState||!assertionShape(assertion))return null;
  return assertion;
}
export function isOneQrReturn(search){
  try{const p=new URLSearchParams(search);return p.has('one_qr_assertion')||p.has('one_qr_state')||p.has('one_qr_failed');}catch{return false;}
}
// Popup failure leg: Shellagram posts this (exact origin + state) the
// moment authorization fails, so the opener falls back to normal
// Telegram OIDC immediately instead of waiting out the timeout on a
// dead-end popup page.
export function failureFromMessage(event,{state,source}={}){
  if(!event||event.origin!==SHELLAGRAM_ORIGIN)return false;
  if(source&&event.source!==source)return false;
  const data=event.data;
  if(!data||typeof data!=='object'||data.type!=='somniel-one-qr-failed')return false;
  return opaque(state)&&data.state===state;
}
// Popup leg: accept only Shellagram's exact origin, our popup window,
// matching state, well-shaped assertion. Anything else is ignored.
export function assertionFromMessage(event,{state,source}={}){
  if(!event||event.origin!==SHELLAGRAM_ORIGIN)return null;
  if(source&&event.source!==source)return null;
  const data=event.data;
  if(!data||typeof data!=='object'||data.type!=='somniel-one-qr-assertion')return null;
  if(!opaque(state)||data.state!==state||!assertionShape(data.assertion))return null;
  return data.assertion;
}
// Exchange the assertion for a Somniel session. Throws on any failure;
// the caller stops with a retry message (never a second QR). The returned
// session is validated again by SomnielIdentity.adoptSession().
export async function exchangeAssertion(assertion,{state,fetcher=(...args)=>globalThis.fetch(...args)}={}){
  if(!assertionShape(assertion)||!opaque(state))throw Error('One-QR sign-in could not be verified.');
  let response;
  try{
    response=await fetcher(PROJECT+ASSERTION_EXCHANGE_PATH,{
      method:'POST',
      headers:{apikey:PUBLIC_KEY,'Content-Type':'application/json'},
      body:JSON.stringify({assertion,state}),
      cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',
      signal:AbortSignal.timeout(15000),
    });
  }catch{throw Error('One-QR sign-in could not be verified.');}
  let data=null;try{data=await response.json();}catch{}
  if(!response.ok)throw Error('One-QR sign-in could not be verified.');
  // The edge function returns a single-use token_hash; verify it HERE,
  // from the user's own browser/IP. Verifying inside the edge function
  // shares one egress IP across every user and hits Supabase Auth's
  // per-IP /verify rate limit (429, seen live 2026-12-31). A 429 does
  // not consume the token, so back off and retry the same hash.
  if(typeof data?.token_hash==='string'&&data.token_hash){
    let session=null;
    for(const delay of [0,2000,5000,10000]){
      if(delay)await new Promise(r=>setTimeout(r,delay));
      let vr;try{
        vr=await fetcher(PROJECT+'/auth/v1/verify',{
          method:'POST',
          headers:{apikey:PUBLIC_KEY,'Content-Type':'application/json'},
          body:JSON.stringify({type:'email',token_hash:data.token_hash}),
          cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',
          signal:AbortSignal.timeout(15000),
        });
      }catch{continue;}
      let vd=null;try{vd=await vr.json();}catch{}
      if(vr.ok&&vd?.access_token&&vd?.refresh_token){session=vd;break;}
      if(vr.status!==429)break;
    }
    if(!session)throw Error('One-QR sign-in could not be verified.');
    data={...data,access_token:session.access_token,refresh_token:session.refresh_token,expires_in:session.expires_in};
  }
  if(!data?.access_token||!data?.refresh_token||!Number.isFinite(data.expires_in)||data.expires_in<=0){
    throw Error('One-QR sign-in could not be verified.');
  }
  // username (@indicator) and connected (Shellagram half done) ride
  // along only when well-shaped; the session fields are revalidated
  // by SomnielIdentity.adoptSession().
  return {access_token:data.access_token,refresh_token:data.refresh_token,expires_in:data.expires_in,
    ...(typeof data.username==='string'&&/^[a-z0-9_]{3,24}$/.test(data.username)?{username:data.username}:{}),
    connected:data.connected===true};
}
// Wait for the popup assertion. Rejects on timeout or popup close so the
// caller falls back. `win`/`timer` are injectable for tests.
export function waitForPopupAssertion(popup,{state,win=globalThis,timeoutMs=ONE_QR_TIMEOUT_MS}={}){
  return new Promise((resolve,reject)=>{
    let done=false;
    const finish=(fn,value)=>{if(done)return;done=true;clearTimeout(deadline);clearInterval(closedPoll);win.removeEventListener?.('message',onMessage);fn(value);};
    const onMessage=event=>{const a=assertionFromMessage(event,{state,source:popup});if(a)finish(resolve,a);else if(failureFromMessage(event,{state,source:popup}))finish(reject,Error('One-QR sign-in did not complete.'));};
    const deadline=setTimeout(()=>finish(reject,Error('One-QR sign-in timed out.')),timeoutMs);
    const closedPoll=setInterval(()=>{if(popup?.closed)finish(reject,Error('One-QR window was closed.'));},500);
    win.addEventListener('message',onMessage);
  });
}
