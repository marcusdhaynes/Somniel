// The centrally maintained Somniel Login UI is intentionally isolated from
// this legacy Firebase enterprise portal. The frame cannot read either the
// portal's Firebase storage or the shared Somniel identity cookies, execute
// provider OAuth, submit a form, or make API calls. Only a user-click intent
// travels to the parent, where the established Firebase adapter handles it.
export const ENTERPRISE_PANEL_CHANNEL = 'somniel-enterprise-login-panel-v1';
export const ENTERPRISE_PANEL_RUNTIME = 'https://marcusdhaynes.github.io/Somniel/somniel-login/v1/panel.mjs';

export function enterpriseLoginDocument(nonce: string, initialTheme: 'dark' | 'light'): string {
 const channel=JSON.stringify(ENTERPRISE_PANEL_CHANNEL),key=JSON.stringify(nonce);
 const runtime=JSON.stringify(ENTERPRISE_PANEL_RUNTIME+'?enterprise='+Date.now());
 return `<!doctype html><html lang="en" data-theme="${initialTheme}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' https://marcusdhaynes.github.io; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; frame-src 'none'; base-uri 'none'">
 <style>*{box-sizing:border-box}html,body{margin:0;padding:0;scrollbar-width:none;font-family:Inter,system-ui,sans-serif}*::-webkit-scrollbar{display:none}
 html[data-theme=dark]{color-scheme:dark;--somniel-surface:#171b26;--somniel-deep:#11141d;--somniel-accent:#e8c48c;--somniel-text:#f7f1e7;--somniel-muted:#b8b8b9;--somniel-border:#62543c;--somniel-accent-2:#d7b781;--somniel-accent-3:#bca16c}
 html[data-theme=light]{color-scheme:light;--somniel-surface:#fff;--somniel-deep:#f3f2ee;--somniel-accent:#b28c4e;--somniel-text:#1a1a1a;--somniel-muted:#67625c;--somniel-border:#bbad92;--somniel-accent-2:#806332;--somniel-accent-3:#b28c4e}
 #enterprise-panel{width:100%;min-width:0;padding:4px!important}#enterprise-panel .sl-keep-signed-in,#enterprise-panel #slLoggedIn{display:none!important}
 #enterprise-panel .sl-brand svg{max-width:60px}
 #enterprise-panel #authSubtitle{overflow-wrap:anywhere}
 </style></head><body><main id="enterprise-panel" aria-label="Somniel Login"></main>
 <script type="module">
 const root=document.getElementById('enterprise-panel'),channel=${channel},nonce=${key};let panel=null,enabled=false;
 const send=(kind,extra={})=>parent.postMessage({channel,nonce,kind,...extra},'*');
 const resize=()=>send('height',{height:Math.ceil(root.getBoundingClientRect().bottom+4)});
 addEventListener('message',e=>{
   if(e.source!==parent||e.data?.channel!==channel||e.data?.nonce!==nonce||e.data.kind!=='state')return;
   enabled=e.data.enabled===true;
   if(e.data.theme==='dark'||e.data.theme==='light')document.documentElement.dataset.theme=e.data.theme;
   if(panel)panel.applyProviderAvailability(root,{google:enabled},!enabled);
 });
 try{
   panel=await import(${runtime});
   if(typeof panel.mountSomnielLogin!=='function'||typeof panel.applyProviderAvailability!=='function')throw Error('Canonical panel contract unavailable');
   panel.mountSomnielLogin(root,{appName:'Somniel Enterprise',theme:'host',compact:true,inlineAccount:true});
   // The enterprise portal has only a verified Firebase Google adapter.
   // Shared identity, passwords, other providers and Shellagram consent
   // must not be offered as enterprise authorization.
   for(const selector of ['.auth-tabs','#authForm','#verificationPanel','.sl-keep-signed-in','#slLoggedIn']){const el=root.querySelector(selector);if(el){el.hidden=true;el.style.display='none';for(const field of el.querySelectorAll('input,button,select,textarea'))field.disabled=true;}}
   root.querySelector('#authTitle').textContent='Enterprise Access';
   root.querySelector('#authSubtitle').textContent='Use your verified Google account for the Somniel workspace. Other providers are not enabled for this enterprise portal.';
   root.addEventListener('submit',e=>e.preventDefault());
   const google=root.querySelector('[data-provider-id="google"]');
   if(!google)throw Error('Google control missing');
   panel.applyProviderAvailability(root,{google:enabled},!enabled);
   google.addEventListener('click',e=>{if(!e.isTrusted||!enabled||google.disabled)return;e.preventDefault();send('google-intent');});
   new ResizeObserver(resize).observe(root);resize();send('ready');
 }catch{root.textContent='';send('unavailable');}
 </script></body></html>`;
}
