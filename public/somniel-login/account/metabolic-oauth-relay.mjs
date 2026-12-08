// Same-tab MeTABolic PKCE callback. The verifier remains in MeTABolic.
const CALLBACK='https://marcusdhaynes.github.io/Somniel/somniel-login/account/';
const KEY='metabolic.oauth.pending.v2';
const DEST='https://marcusdhaynes.github.io/MeTABolic/';
export function relayMetabolicOAuth(win=window,clock=Date.now){
 const url=new URL(win.location.href);
 if(url.origin+url.pathname!==CALLBACK)return false;
 let p;try{p=JSON.parse(win.sessionStorage.getItem(KEY)||'null')}catch{return false}
 if(!p||!/^[-A-Za-z0-9_]{32}$/.test(p.nonce||'')||!Number.isFinite(p.started)||clock()-p.started<0||clock()-p.started>600000)return false;
 const code=url.searchParams.get('code'),error=url.searchParams.has('error')||new URLSearchParams(url.hash.slice(1)).has('error');
 if(!code&&!error)return false;
 win.sessionStorage.removeItem(KEY);
 win.history.replaceState(null,'',url.pathname);
 const dest=new URL(DEST);dest.searchParams.set('metabolic_oauth',p.nonce);
 if(!error&&code&&code.length<=2048)dest.searchParams.set('code',code);else dest.searchParams.set('error','oauth_failed');
 win.location.replace(dest.href);return true
}
