import {oauthURL} from '../v1/identity.mjs?v=20261228-owner-consent-release1';
const CALLBACK='https://marcusdhaynes.github.io/Somniel/somniel-login/account/';
const KEY='seneternal.oauth.relay.v1';
const destinations=new Map([['https://seneternal.com','/'],['https://www.seneternal.com','/'],['https://marcusdhaynes.github.io','/Seneternal/']]);
const valid=p=>p&&destinations.has(p.origin)&&/^[A-Za-z0-9_-]{32}$/.test(p.nonce)&&Number.isFinite(p.started)&&Date.now()-p.started>=0&&Date.now()-p.started<600000;
export function relaySeneternalOAuth(win=window){
 const url=new URL(win.location.href);
 if(url.origin+url.pathname!==CALLBACK)return false;
 const params=new URLSearchParams(url.hash.slice(1));
 if(params.get('seneternal_oauth')==='1'){
  const p={origin:params.get('origin'),nonce:params.get('nonce'),started:Date.now()};
  try{
   const challenge=params.get('challenge');
   if(!valid(p)||!/^[-A-Za-z0-9_]{43}$/.test(challenge||''))throw Error('Invalid sign-in request');
   const provider=params.get('provider');
    const target=oauthURL(provider,CALLBACK,challenge,{ownerConsent:provider==='custom:telegram'&&params.get('owner_consent')==='1'});
   win.sessionStorage.setItem(KEY,JSON.stringify(p));win.history.replaceState(null,'',url.pathname);win.location.replace(target);
  }catch{win.document.body.textContent='Unable to start Seneternal sign-in. Return to Seneternal and try again.';}
  return true;
 }
 let p;try{p=JSON.parse(win.sessionStorage.getItem(KEY)||'null');}catch{}
 if(!valid(p))return false;
 const code=url.searchParams.get('code'),error=url.searchParams.has('error')||params.has('error');
 if(!code&&!error)return false;
 win.sessionStorage.removeItem(KEY);win.history.replaceState(null,'',url.pathname);
 const target=new URL(destinations.get(p.origin),p.origin);
 target.searchParams.set('seneternal_oauth',p.nonce);
 if(!error&&code&&code.length<=2048)target.searchParams.set('code',code);else target.searchParams.set('error','oauth_failed');
 win.location.replace(target.href);return true;
}
