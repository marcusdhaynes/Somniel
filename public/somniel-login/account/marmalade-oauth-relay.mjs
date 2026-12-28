import {oauthURL} from '../v1/identity.mjs?v=20261228-owner-consent-release1';
const CALLBACK='https://marcusdhaynes.github.io/Somniel/somniel-login/account/';
const KEY='marmalade.oauth.relay.v1';
const providerHosts={google:['accounts.google.com'],apple:['appleid.apple.com'],azure:['login.microsoftonline.com'],github:['github.com'],facebook:['www.facebook.com','facebook.com'],twitter:['twitter.com','x.com','api.twitter.com'],linkedin_oidc:['www.linkedin.com'],discord:['discord.com'],twitch:['id.twitch.tv']};
function checkedLinkTarget(raw,provider){
 const u=new URL(raw);
 if(u.protocol!=='https:'||u.username||u.password||u.port||u.hash)throw Error('Invalid link target');
 if(u.origin==='https://tbrqqjrzknhdnwcpkqro.supabase.co'&&u.pathname==='/auth/v1/authorize')return u.href;
 if(!providerHosts[provider]?.includes(u.hostname))throw Error('Unsupported link target');
 const redirect=u.searchParams.get('redirect_uri');
 if(redirect!=='https://tbrqqjrzknhdnwcpkqro.supabase.co/auth/v1/callback')throw Error('Invalid provider callback');
 return u.href;
}
const allowed=new Set(['https://marmaladeum.com','https://www.marmaladeum.com','https://marcusdhaynes.github.io']);
const valid=m=>m&&allowed.has(m.origin)&&/^[A-Za-z0-9_-]{32}$/.test(m.nonce)&&Number.isFinite(m.started)&&Date.now()-m.started>=0&&Date.now()-m.started<600000;
export function relayMarmaladeOAuth(win=window){
 const url=new URL(win.location.href);if(url.origin+url.pathname!==CALLBACK)return false;
 const h=new URLSearchParams(url.hash.slice(1));
 if(h.get('marmalade_oauth')==='1'){
  const m={origin:h.get('origin'),nonce:h.get('nonce'),started:Date.now()};
  m.sameTab=h.get('mode')==='same-tab';
  const provider=h.get('provider'),challenge=h.get('challenge');
  try{if(!valid(m)||(!m.sameTab&&!win.opener)||!/^[-A-Za-z0-9_]{43}$/.test(challenge||''))throw Error('Invalid sign-in request');
   const target=h.get('link')==='1'?checkedLinkTarget(h.get('target'),provider):oauthURL(provider,CALLBACK,challenge,{ownerConsent:provider==='custom:telegram'&&h.get('owner_consent')==='1'});win.sessionStorage.setItem(KEY,JSON.stringify(m));
   win.history.replaceState(null,'',url.pathname);win.location.replace(target);
  }catch(e){win.document.body.textContent='Unable to start Marmaladeum sign-in. Close this window and try again.';}
  return true;
 }
 let m;try{m=JSON.parse(win.sessionStorage.getItem(KEY)||'null')}catch{}
 if(!valid(m))return false;
 const code=url.searchParams.get('code'),error=url.searchParams.has('error')||h.has('error');
 if(!code&&!error)return false;
 win.sessionStorage.removeItem(KEY);win.history.replaceState(null,'',url.pathname);
 const packet={type:'marmalade-oauth-result',nonce:m.nonce,code:!error&&code&&code.length<=2048?code:null,error:!!error||!code||code.length>2048};
 if(m.sameTab){const dest=new URL(m.origin==='https://marcusdhaynes.github.io'?'/MarmaladePlayer/':'/',m.origin);dest.searchParams.set('marmalade_oauth',m.nonce);if(packet.code)dest.searchParams.set('code',packet.code);else dest.searchParams.set('error','oauth_failed');win.location.replace(dest.href);return true;}
 try{win.opener?.postMessage(packet,m.origin)}catch{}
 if(m.origin===url.origin&&typeof win.BroadcastChannel==='function'){const c=new win.BroadcastChannel('marmalade.oauth.'+m.nonce);c.postMessage(packet);win.setTimeout(()=>c.close(),1000)}
 win.document.body.textContent='Returning to Marmaladeum…';win.setTimeout(()=>win.close(),1200);
 return true;
}
