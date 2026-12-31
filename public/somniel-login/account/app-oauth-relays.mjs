// Generic Somniel Login OAuth relays for apps whose sign-in starts at the
// portal callback. Same contract as seneternal-oauth-relay.mjs: the app
// sends the user here with #<app>_oauth=1&origin&nonce&provider&challenge,
// we start the provider OAuth with the portal as redirect, then forward the
// returned code to the app as ?<app>_oauth=<nonce>&code=...
import {oauthURL} from '../v1/identity.mjs?v=20261228-owner-consent-release1';
const CALLBACK='https://marcusdhaynes.github.io/Somniel/somniel-login/account/';
const APPS=new Map([
 ['calliopen_oauth',{name:'Calliopen',destinations:new Map([['https://marcusdhaynes.github.io','/Calliopen/'],['https://calliopen.com','/'],['https://www.calliopen.com','/']])}],
 ['starborn_oauth',{name:'Starborn',destinations:new Map([['https://marcusdhaynes.github.io','/Starborn/']])}],
 ['proseu_oauth',{name:'ProSeU',destinations:new Map([['https://marcusdhaynes.github.io','/ProSeU/']])}],
 ['subversion_oauth',{name:'Subversion',destinations:new Map([['https://marcusdhaynes.github.io','/Subversion/']])}],
 ['pheme_oauth',{name:'Pheme',destinations:new Map([['https://marcusdhaynes.github.io','/Pheme/']])}],
 ['minternet_oauth',{name:'Minternet',destinations:new Map([['https://marcusdhaynes.github.io','/Minternet/']])}],
 ['plutrade_oauth',{name:'PluTrade',destinations:new Map([['https://plutrade.com','/']])}],
 ['plutrade_pages_oauth',{name:'PluTrade',destinations:new Map([['https://marcusdhaynes.github.io','/PluTrade/']])}],
 ['sdggold_oauth',{name:'SDGGold',destinations:new Map([['https://marcusdhaynes.github.io','/SDGGold/']])}],
 ['deltos_oauth',{name:'Deltos',destinations:new Map([['https://marcusdhaynes.github.io','/Deltos/']])}],
 ['mnemosyne_oauth',{name:'Mnemosyne',destinations:new Map([['https://marcusdhaynes.github.io','/Mnemosyne/']])}],
]);
const keyFor=param=>param.replace('_oauth','.oauth.relay.v1');
const valid=(app,p)=>p&&app.destinations.has(p.origin)&&/^[A-Za-z0-9_-]{32}$/.test(p.nonce)&&Number.isFinite(p.started)&&Date.now()-p.started>=0&&Date.now()-p.started<600000;
export function relayAppOAuth(win=window){
 const url=new URL(win.location.href);
 if(url.origin+url.pathname!==CALLBACK)return false;
 const params=new URLSearchParams(url.hash.slice(1));
 for(const [param,app] of APPS){
  if(params.get(param)==='1'){
   const p={origin:params.get('origin'),nonce:params.get('nonce'),started:Date.now()};
   try{
    const challenge=params.get('challenge');
    if(!valid(app,p)||!/^[-A-Za-z0-9_]{43}$/.test(challenge||''))throw Error('Invalid sign-in request');
    const provider=params.get('provider');
    const target=oauthURL(provider,CALLBACK,challenge,{ownerConsent:provider==='custom:telegram'&&params.get('owner_consent')==='1'});
    win.sessionStorage.setItem(keyFor(param),JSON.stringify(p));win.history.replaceState(null,'',url.pathname);win.location.replace(target);
   }catch{win.document.body.textContent='Unable to start '+app.name+' sign-in. Return to '+app.name+' and try again.';}
   return true;
  }
 }
 for(const [param,app] of APPS){
  let p;try{p=JSON.parse(win.sessionStorage.getItem(keyFor(param))||'null');}catch{}
  if(!valid(app,p))continue;
  const code=url.searchParams.get('code'),error=url.searchParams.has('error')||params.has('error');
  if(!code&&!error)continue;
  win.sessionStorage.removeItem(keyFor(param));win.history.replaceState(null,'',url.pathname);
  const target=new URL(app.destinations.get(p.origin),p.origin);
  target.searchParams.set(param,p.nonce);
  if(!error&&code&&code.length<=2048)target.searchParams.set('code',code);else target.searchParams.set('error','oauth_failed');
  win.location.replace(target.href);return true;
 }
 return false;
}
