// Somniel Identity v1. One Supabase Auth user across applications. Per-client session storage, no cross-app token handoff.
export const PROJECT='https://tbrqqjrzknhdnwcpkqro.supabase.co';
export const PUBLIC_KEY="sb_publishable_BlALANbrrBPf_0IHiuL7HQ_55P6XiTS";
export const SOCIAL_PROVIDERS=Object.freeze(['apple','google','azure','github','custom:amazon','facebook','twitter','linkedin_oidc','custom:tiktok','custom:reddit','custom:snapchat','custom:telegram','custom:line','discord','twitch']);
// Compatibility snapshot only; providers() always reads the data-only central policy.
export const CUSTOM_PROVIDERS_ENABLED=Object.freeze(['custom:telegram']);
export const PROVIDER_AVAILABILITY_URL='https://marcusdhaynes.github.io/Somniel/somniel-login/provider-availability.json';
export const PROVIDER_AVAILABILITY_WWW_URL='https://www.somniel.com/somniel-login/provider-availability.json';
// Last-known-good snapshot (verified live: Supabase external google:true,
// policy disabled[] enabledCustom[custom:telegram]). providers() must
// never fail closed on these two: if the settings and/or policy fetch is
// unreachable (e.g. filtered network, older Safari), Google + Telegram
// stay enabled exactly as for everyone else and every other provider
// stays gray. A policy/settings response that DOES load still wins,
// including an explicit disable.
export const FALLBACK_PROVIDERS=Object.freeze(Object.fromEntries(SOCIAL_PROVIDERS.map(p=>[p,p==='google'||p==='custom:telegram'])));
const unavailableProviders=()=>Object.fromEntries(SOCIAL_PROVIDERS.map(p=>[p,false]));
// AbortSignal.timeout is Safari 16+; older iPad Safari throws on it,
// which used to gray out every provider. Feature-detect everywhere.
export function timeoutSignal(ms){
 try{if(typeof AbortSignal!=='undefined'&&typeof AbortSignal.timeout==='function')return AbortSignal.timeout(ms);}catch{}
 try{
  if(typeof AbortController!=='undefined'){
   const controller=new AbortController();
   const timer=setTimeout(()=>{try{controller.abort();}catch{}},ms);
   if(timer&&typeof timer.unref==='function')timer.unref();
   return controller.signal;
  }
 }catch{}
 return undefined;
}
export function parseProviderAvailability(raw){
 if(typeof raw!=='string'||raw.length>8192)throw Error('Invalid sign-in policy.');
 const p=JSON.parse(raw);
 // This schema is a flat object of a version and two arrays of known strings.
 // Counting property tokens also rejects duplicate keys that JSON.parse collapses.
 if(!p||typeof p!=='object'||Array.isArray(p)||Object.keys(p).sort().join(',')!=='disabled,enabledCustom,schemaVersion'||(raw.match(/"(?:[^"\\]|\\.)*"\s*:/g)||[]).length!==3||p.schemaVersion!==1)throw Error('Invalid sign-in policy.');
 // Syntactically valid future IDs are ignored by older clients, not a reason to disable all their known providers.
 const valid=(values,custom)=>Array.isArray(values)&&values.length<=64&&new Set(values).size===values.length&&values.every(id=>typeof id==='string'&&/^(?:custom:)?[a-z][a-z0-9_-]{0,47}$/.test(id)&&(!custom||id.startsWith('custom:')));
 if(!valid(p.disabled,false)||!valid(p.enabledCustom,true))throw Error('Invalid sign-in policy.');
 return p;
}
export const SHARED_SESSION_KEY='somniel.identity.shared.v1';
export const SHARED_SESSION_TS_KEY='somniel.identity.shared.ts.v1';
export const SHARED_EPOCH_KEY='somniel.identity.shared.epoch.v1';
export const USERNAME_KEY='somniel.identity.username.v1';
export const LOGOUT_TOMBSTONE_KEY='somniel.identity.logout.ts.v1';
export const KEEP_SIGNED_IN_KEY='somniel.keepSignedIn.v1';
// Logout tombstone + login epoch: signOut stamps LOGOUT_TOMBSTONE_KEY
// (localStorage + cookie) and clears every shared-session key/cookie.
// Only a FRESH login (password, PKCE exchange, one-QR adopt) stamps
// SHARED_EPOCH_KEY, always after the tombstone. Restores and token
// refreshes never move the epoch, so a stale tab/cookie/relay copy
// whose epoch (or, for pre-epoch copies, timestamp) is at or before
// the tombstone is signed out and cleared instead of resurrecting.
// Nothing here touches Shellagram/Telegram storage: only the
// somniel.identity.* keys above plus the keep-signed-in flag.
const CLEAR_STORAGE_KEYS=Object.freeze([SHARED_SESSION_KEY,SHARED_SESSION_TS_KEY,SHARED_EPOCH_KEY,USERNAME_KEY,KEEP_SIGNED_IN_KEY]);
const parseTimestamp=value=>{const n=Number(value);return Number.isSafeInteger(n)&&n>0?n:0;};
const safeStorage=name=>{try{return globalThis[name]||null;}catch{return null;}};
export function cookieValues(name){
 try{
  if(typeof document==='undefined'||!document.cookie)return [];
  return document.cookie.split(';').map(row=>row.trim()).filter(row=>row.startsWith(name+'=')).map(row=>{const v=row.slice(name.length+1);try{return decodeURIComponent(v);}catch{return v;}});
 }catch{return [];}
}
export function cookieValue(name){const values=cookieValues(name);return values.length?values[0]:null;}
const maxCookieTimestamp=name=>cookieValues(name).reduce((max,v)=>Math.max(max,parseTimestamp(v)),0);
const storageTimestamp=(storage,key)=>{try{return parseTimestamp(storage?.getItem(key));}catch{return 0;}};
export function logoutTombstoneTs(){return Math.max(storageTimestamp(safeStorage('localStorage'),LOGOUT_TOMBSTONE_KEY),maxCookieTimestamp(LOGOUT_TOMBSTONE_KEY));}
export function sharedEpochTs(){return Math.max(storageTimestamp(safeStorage('localStorage'),SHARED_EPOCH_KEY),maxCookieTimestamp(SHARED_EPOCH_KEY));}
export function sharedSessionTs(){return Math.max(storageTimestamp(safeStorage('localStorage'),SHARED_SESSION_TS_KEY),maxCookieTimestamp(SHARED_SESSION_TS_KEY));}
const isSomnielHost=()=>/^(?:[a-z0-9-]+\.)?somniel\.com$/.test(globalThis.location?.hostname?.toLowerCase()||'');
function setIdentityCookie(name,value,maxAge=2592000){
 try{
  if(typeof document==='undefined')return false;
  const secure=globalThis.location?.protocol==='https:'?'; Secure':'';
  const domain=isSomnielHost()?'; Domain=.somniel.com':'';
  document.cookie=name+'='+encodeURIComponent(String(value))+domain+'; Path=/; Max-Age='+maxAge+secure+'; SameSite=Lax';
  return true;
 }catch{return false;}
}
function expireIdentityCookie(name){
 try{
  if(typeof document==='undefined')return;
  const secure=globalThis.location?.protocol==='https:'?'; Secure':'';
  const expired='=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT'+secure+'; SameSite=Lax';
  // Both variants: Domain=.somniel.com (set on somniel.com hosts) and
  // host-only (set on github.io / app hosts). A foreign Domain is
  // ignored by the browser, so issuing both is safe everywhere.
  document.cookie=name+expired.replace('=;','=; Domain=.somniel.com;');
  document.cookie=name+expired;
 }catch{}
}
export function clearSharedIdentity({preserveKeep=false,preserveUsername=false}={}){
 for(const storage of [safeStorage('localStorage'),safeStorage('sessionStorage')]){
  if(!storage)continue;
  for(const key of CLEAR_STORAGE_KEYS){
   if(preserveKeep&&key===KEEP_SIGNED_IN_KEY)continue;
   if(preserveUsername&&key===USERNAME_KEY)continue;
   try{storage.removeItem(key);}catch{}
  }
 }
 for(const key of CLEAR_STORAGE_KEYS){
  if(preserveKeep&&key===KEEP_SIGNED_IN_KEY)continue;
  if(preserveUsername&&key===USERNAME_KEY)continue;
  expireIdentityCookie(key);
 }
}
export function sharedSessionTombstoned({epoch=sharedEpochTs(),ts=sharedSessionTs(),tombstone=logoutTombstoneTs()}={}){
 if(!tombstone)return false;
 if(epoch)return epoch<=tombstone||(ts>0&&ts<=tombstone);
 // Pre-epoch copy (legacy store, bridge/relay adopt): its timestamp
 // is the only age proof. Missing/old timestamp = signed out.
 return !ts||ts<=tombstone;
}
export function clearStaleSharedIdentity(){
 const tombstone=logoutTombstoneTs();
 if(!tombstone||!sharedSessionTombstoned({tombstone}))return false;
 let hasSession=false;
 try{hasSession=!!safeStorage('localStorage')?.getItem(SHARED_SESSION_KEY)||!!cookieValue(SHARED_SESSION_KEY)||!!safeStorage('localStorage')?.getItem(USERNAME_KEY)||!!cookieValue(USERNAME_KEY);}catch{}
 // A lone keep flag is only a preference for the next sign-in (the
 // user may have just re-checked Stay Logged In); do not eat it.
 if(!hasSession)return false;
 clearSharedIdentity();
 return true;
}
export function writeLogoutTombstone(ts=Date.now()){
 const value=Math.max(parseTimestamp(ts)||Date.now(),logoutTombstoneTs());
 try{safeStorage('localStorage')?.setItem(LOGOUT_TOMBSTONE_KEY,String(value));}catch{}
 setIdentityCookie(LOGOUT_TOMBSTONE_KEY,value);
 try{globalThis.dispatchEvent?.(new CustomEvent('somniel-identity-signout',{detail:{ts:value}}));}catch{}
 return value;
}
export function markFreshLoginEpoch(now=Date.now()){
 const tombstone=logoutTombstoneTs();
 const epoch=Math.max(parseTimestamp(now)||Date.now(),tombstone?tombstone+1:0);
 try{safeStorage('localStorage')?.setItem(SHARED_EPOCH_KEY,String(epoch));}catch{}
 setIdentityCookie(SHARED_EPOCH_KEY,epoch);
 return epoch;
}
const validUsername=u=>typeof u==='string'&&/^[a-z0-9_]{3,24}$/.test(u);
export function writeUsernameCache(username){
 if(!validUsername(username))return false;
 if(clearStaleSharedIdentity())return false;
 try{safeStorage('localStorage')?.setItem(USERNAME_KEY,username);}catch{}
 if(isSomnielHost())setIdentityCookie(USERNAME_KEY,username);
 return true;
}
export function readUsernameCache(){
 if(clearStaleSharedIdentity())return null;
 try{const u=safeStorage('localStorage')?.getItem(USERNAME_KEY);if(validUsername(u))return u;}catch{}
 const c=cookieValue(USERNAME_KEY);return validUsername(c)?c:null;
}
export function bridgeLogoutURL(ts,{embed=false,returnTo=null}={}){
 const host=globalThis.location?.hostname?.toLowerCase()||'';
 let base=null;
 if(/^(?:[a-z0-9-]+\.)?somniel\.com$/.test(host))base='https://marcusdhaynes.github.io/Somniel/somniel-login/bridge/';
 else if(host==='marcusdhaynes.github.io')base='https://www.somniel.com/somniel-login/bridge/';
 if(!base)return null;
 const url=new URL(base);
 url.searchParams.set('mode','logout');
 if(parseTimestamp(ts))url.searchParams.set('ts',String(ts));
 if(embed)url.searchParams.set('embed','1');
 url.searchParams.set('return',returnTo||globalThis.location.origin+'/');
 return url.href;
}
function fireBridgeLogout(ts){
 // Best-effort cross-origin clear: a hidden iframe to the bridge on
 // the OTHER origin (github.io when signing out on somniel.com, and
 // vice versa) clears that origin's partitioned copy and stamps its
 // tombstone. First-party copies are cleared when that origin is
 // next visited top-level (portal redirect / bridge validation);
 // the tombstone check on every refresh is the backstop either way.
 try{
  const url=bridgeLogoutURL(ts,{embed:true});
  if(!url||typeof document==='undefined'||!document.body)return Promise.resolve(false);
  return new Promise(resolve=>{
   const frame=document.createElement('iframe');
   frame.hidden=true;frame.setAttribute('aria-hidden','true');frame.tabIndex=-1;
   let done=false;
   const finish=ok=>{if(done)return;done=true;try{frame.remove();}catch{}resolve(ok);};
   frame.addEventListener('load',()=>finish(true));
   frame.addEventListener('error',()=>finish(false));
   setTimeout(()=>finish(false),800);
   frame.src=url;
   document.body.append(frame);
  });
 }catch{return Promise.resolve(false);}
}
// Shared-session cookies mirror the localStorage keys/values so every
// *.somniel.com app sees the same session synchronously, without depending
// on the (storage-partitioned) github.io relay iframe. Only a somniel.com
// host can set Domain=.somniel.com; elsewhere this is a no-op.
export function writeSharedSessionCookies(token,ts,keep='1',epoch=sharedEpochTs()){
 try{
  const host=globalThis.location?.hostname?.toLowerCase()||'';
  if(!token||typeof token!=='string'||!/^(?:[a-z0-9-]+\.)?somniel\.com$/.test(host)||typeof document==='undefined')return false;
  if(sharedSessionTombstoned({epoch:parseTimestamp(epoch),ts:parseTimestamp(ts)}))return false;
  const attrs='; Domain=.somniel.com; Path=/; Max-Age=2592000; Secure; SameSite=Lax';
  document.cookie=SHARED_SESSION_KEY+'='+encodeURIComponent(token)+attrs;
  document.cookie=SHARED_SESSION_TS_KEY+'='+encodeURIComponent(String(ts))+attrs;
  if(parseTimestamp(epoch))document.cookie=SHARED_EPOCH_KEY+'='+encodeURIComponent(String(epoch))+attrs;
  document.cookie=KEEP_SIGNED_IN_KEY+'='+encodeURIComponent(keep)+attrs;
  return true;
 }catch{return false;}
}
export function oauthURL(provider,redirectTo,challenge,{ownerConsent=false}={}){
 if(!SOCIAL_PROVIDERS.includes(provider))throw Error('Unsupported sign-in provider.');
 if(typeof challenge!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(challenge))throw Error('Invalid authentication challenge.');
 const target=new URL(redirectTo);
 if(target.protocol!=='https:'&&!(target.protocol==='http:'&&['localhost','127.0.0.1'].includes(target.hostname)))throw Error('Secure redirect required.');
 const url=new URL(PROJECT+'/auth/v1/authorize');
 const params={provider,redirect_to:target.href,code_challenge:challenge,code_challenge_method:'s256'};
 for(const [key,value] of Object.entries(params))url.searchParams.set(key,value);
 // Supabase Google already requests email and profile; add only the standard OIDC identity scope.
 if(provider==='google')url.searchParams.set('scopes','openid');
 if(provider==='github')url.searchParams.set('scopes','user:email');
 if(provider==='custom:telegram'&&ownerConsent===true)url.searchParams.set('scopes','openid profile');
 return url.href;
}
// Web Locks serialize token rotation across all windows on the same origin,
// including independently imported versions of this module. A per-realm FIFO
// keeps older engines usable; the compare-before-publish checks below also
// protect against other origins (Web Locks are origin scoped) and old clients.
const refreshQueues=globalThis[Symbol.for('somniel.identity.refreshQueues')]??=new Map();
async function withRefreshLock(key,work){
 const name='somniel.identity.refresh:'+key;
 let entered=false;
 try{if(globalThis.navigator?.locks?.request)return await navigator.locks.request(name,()=>{entered=true;return work();});}
 catch(e){if(entered)throw e;}
 const previous=refreshQueues.get(name)||Promise.resolve();
 let release;
 const next=new Promise(resolve=>{release=resolve;});
 refreshQueues.set(name,next);
 await previous;
 try{return await work();}finally{release();if(refreshQueues.get(name)===next)refreshQueues.delete(name);}
}
function tokenSnapshot(storage,key){
 let local={token:null,epoch:0,ts:0};
 try{local={token:storage?.getItem(key)||null,epoch:storageTimestamp(storage,SHARED_EPOCH_KEY),ts:storageTimestamp(storage,SHARED_SESSION_TS_KEY)};}catch{}
 if(key!==SHARED_SESSION_KEY)return {token:local.token,epoch:0,ts:0};
 const cookie={token:cookieValue(key),epoch:maxCookieTimestamp(SHARED_EPOCH_KEY),ts:maxCookieTimestamp(SHARED_SESSION_TS_KEY)};
 // A newer shared cookie must take precedence over a stale local mirror.
 // Compare the actual token's timestamp, not unrelated combined metadata.
 if(!local.token)return cookie;
 if(!cookie.token)return local;
 const localAge=local.epoch||local.ts,cookieAge=cookie.epoch||cookie.ts;
 return cookieAge>localAge||(cookieAge===localAge&&cookie.ts>local.ts)?cookie:local;
}
// Cookie and localStorage timestamps can propagate independently across
// Chromium processes. A timestamp-only change is not credential rotation.
const sameSnapshot=(a,b)=>a.token===b.token&&a.epoch===b.epoch;
const sameEpoch=(a,b)=>a.epoch>0&&a.epoch===b.epoch;
export class SomnielIdentity {
  #token=null; #refresh=null; #expires=0; #generation=0; #refreshing=null; #epoch=null; #epochStored=false;
  constructor(fetcher=(...args)=>globalThis.fetch(...args),clock=Date.now,storage=null,{sessionKey='somniel.identity.v1',rpcNames=[]}={}){this.fetcher=fetcher;this.clock=clock;this.storage=storage;this.sessionKey=sessionKey;this.rpcNames=new Set(rpcNames);}
  store(){
   if(!this.#refresh)return;
   // A tombstoned instance (signed out here or in another tab/origin
   // after this session began) must never write its session back:
   // that re-store is exactly how a stale tab resurrects a logout.
   const tombstone=logoutTombstoneTs();
   if(tombstone&&(!this.#epoch||this.#epoch<=tombstone)){clearStaleSharedIdentity();return;}
   try{
    this.storage?.setItem(this.sessionKey,this.#refresh);
    if(this.sessionKey===SHARED_SESSION_KEY){
     const ts=this.clock();this.storage?.setItem(SHARED_SESSION_TS_KEY,String(ts));
     if(this.#epoch&&this.#epochStored)this.storage?.setItem(SHARED_EPOCH_KEY,String(this.#epoch));
     // Stay Logged In is panel-wired: only (re)assert the keep flag and
     // shared cookies when the user actually checked it. An unchecked
     // (session-only) sign-in must not silently turn persistence back
     // on; the session write above is unchanged and nothing is cleared.
     let keep=false;try{keep=globalThis.localStorage?.getItem(KEEP_SIGNED_IN_KEY)==='1';}catch{}
     if(keep)writeSharedSessionCookies(this.#refresh,ts,'1',this.#epochStored?this.#epoch:sharedEpochTs());
    }
   }catch{}
  }
  useStorage(storage,sessionKey){try{const stored=this.storage?.getItem(this.sessionKey);if(!stored||!this.#refresh||stored===this.#refresh){this.storage?.removeItem(this.sessionKey);if(this.sessionKey===SHARED_SESSION_KEY)this.storage?.removeItem(SHARED_SESSION_TS_KEY);}}catch{}this.storage=storage;if(sessionKey)this.sessionKey=sessionKey;this.store();}
  async restore(){
   if(this.sessionKey===SHARED_SESSION_KEY&&clearStaleSharedIdentity())return false;
   const snapshot=tokenSnapshot(this.storage,this.sessionKey);
   if(!snapshot.token)return false;
   return this.#rotate(snapshot.token,snapshot,true);
  }
  async restoreWith(refresh){
   const snapshot=tokenSnapshot(this.storage,this.sessionKey);
   // Explicit account-combine restores may deliberately use a different
   // token. Never substitute a token from a different account for those.
   return this.#rotate(refresh,snapshot,snapshot.token===refresh);
  }
  async #rotate(refresh,initial,followCurrent){
   const gen=this.#generation;
   return withRefreshLock(this.sessionKey,async()=>{
    if(gen!==this.#generation)return false;
    const shared=this.sessionKey===SHARED_SESSION_KEY;
    const startedTombstone=logoutTombstoneTs();
    const existingEpoch=this.#epoch||sharedEpochTs()||sharedSessionTs()||null;
    const existingEpochStored=this.#epochStored||!!sharedEpochTs();
    let current=tokenSnapshot(this.storage,this.sessionKey);
    // A fresh login in another tab is not a refresh of this instance.
    // Refuse account switching and never overwrite the newer session.
    if(shared&&((this.#epoch&&current.epoch&&this.#epoch!==current.epoch)||
      (initial.token&&!sameEpoch(initial,current)&&!sameSnapshot(initial,current)))){
      this.#clearInstance(false);throw Error('Session ended.');
    }
    if((startedTombstone&&this.#epoch&&this.#epoch<=startedTombstone)||
      (shared&&current.token&&sharedSessionTombstoned({epoch:current.epoch,ts:current.ts,tombstone:startedTombstone}))){
      this.#clearInstance(false);throw Error('Signed out.');
    }
    if(!shared&&this.#refresh&&current.token&&current.token!==this.#refresh){this.#clearInstance(false);throw Error('Session ended.');}
    if(followCurrent&&current.token)refresh=current.token;
    else if(followCurrent&&!current.token&&initial.token){this.#clearInstance(false);throw Error('Session ended.');}
    // Cross-origin writers cannot share Web Locks. If another writer wins
    // during the request, retry once using its latest token, only when the
    // existing login epoch is unchanged. Never publish a stale response.
    for(let attempt=0;attempt<2;attempt++){
     const before=current;
     let data,error;
     try{data=await this.request('/auth/v1/token?grant_type=refresh_token',{refresh_token:refresh});}catch(e){error=e;}
     if(gen!==this.#generation)return false;
     if(logoutTombstoneTs()>startedTombstone){this.#clearInstance(false);throw Error('Signed out.');}
     current=tokenSnapshot(this.storage,this.sessionKey);
     // Chromium may grant the next Web Lock before a renderer receives
     // another tab's localStorage update. A definite stale-token error
     // deserves a short bounded re-read window before clearing anything.
     if(error?.refreshTokenInvalid===true&&attempt===0&&sameSnapshot(before,current)){
      for(const delay of [15,35,75]){
       await new Promise(resolve=>setTimeout(resolve,delay));
       if(gen!==this.#generation)return false;
       if(logoutTombstoneTs()>startedTombstone){this.#clearInstance(false);throw Error('Signed out.');}
       current=tokenSnapshot(this.storage,this.sessionKey);
       if(!sameSnapshot(before,current))break;
      }
     }
     if(!sameSnapshot(before,current)){
      if(shared&&followCurrent&&current.token&&sameEpoch(before,current)&&attempt===0){refresh=current.token;continue;}
      this.#clearInstance(false);throw Error('Session ended.');
     }
     if(error){
      // Preserve newer mirrors and transient failures. Delete only an
      // exact, unchanged invalid token, never a whole same-epoch family
      // based on a failed restore belonging to another token.
      if(before.token===refresh&&error.refreshTokenInvalid===true){
       if(shared)clearSharedIdentity();else{try{this.storage?.removeItem(this.sessionKey);}catch{}}
      }
      this.#clearInstance(false);throw error;
     }
     const storedEpoch=shared?(current.epoch||sharedEpochTs()):existingEpoch;
     this.#set(data,{epoch:storedEpoch||current.ts||sharedSessionTs()||null,epochStored:shared?!!storedEpoch:existingEpochStored});
     return true;
    }
    this.#clearInstance(false);throw Error('Session ended.');
   });
  }
  async exchangeCode(code,verifier){this.#prepareFreshLogin();const gen=this.#generation;const data=await this.request('/auth/v1/token?grant_type=pkce',{auth_code:code,code_verifier:verifier});if(gen!==this.#generation)throw Error('Sign-in cancelled.');this.#set(data,{fresh:true});}
  get signedIn(){if(!this.#token)return false;const tombstone=logoutTombstoneTs();return !(tombstone&&(!this.#epoch||this.#epoch<=tombstone));}
  // Adopt a session minted server-side (one-QR assertion exchange).
  // Same validation + shared-session timestamping as every other login.
  adoptSession(data){
    // Validate BEFORE clearing: a malformed exchange response must
    // never wipe an existing signed-in session.
    if(!data?.access_token||!data?.refresh_token||!Number.isFinite(data.expires_in)||data.expires_in<=0)throw Error('Invalid authentication response.');
    this.#prepareFreshLogin();this.#set(data,{fresh:true});
  }
  async providers(){
    // Independent fetches, never fail-closed for the known-enabled
    // Google + Telegram pair. Settings (Supabase) and policy are
    // fetched separately; whichever loads wins for its half, and
    // whichever is unreachable falls back to the verified snapshot
    // above instead of graying everything out. The policy is tried
    // same-origin / www.somniel.com first (reachable where
    // github.io/supabase.co may be filtered), then github.io.
    // No persistent or browser-cached positive result: a policy edit
    // applies on the next panel open whenever the policy loads.
    const stamp=this.clock();
    const suffix=Number.isSafeInteger(stamp)&&stamp>=0?'?v='+String(stamp):'';
    const options=()=>({cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:timeoutSignal(6000)});
    const loadSettings=async()=>{
      const url=PROJECT+'/auth/v1/settings';
      const response=await this.fetcher(url,{...options(),headers:{apikey:PUBLIC_KEY}});
      if(!response.ok||(response.url&&response.url!==url))throw Error('Sign-in options could not be loaded.');
      const data=await response.json();
      if(!data?.external||typeof data.external!=='object'||Array.isArray(data.external))throw Error('Invalid authentication settings.');
      return data.external;
    };
    const loadPolicy=async()=>{
      const urls=[];
      try{
        const host=globalThis.location?.hostname?.toLowerCase()||'';
        if(/^(?:[a-z0-9-]+\.)?somniel\.com$/.test(host))urls.push(globalThis.location.origin+'/somniel-login/provider-availability.json');
      }catch{}
      for(const base of [PROVIDER_AVAILABILITY_WWW_URL,PROVIDER_AVAILABILITY_URL])if(!urls.includes(base))urls.push(base);
      let lastError=null;
      for(const base of urls){
        const url=base+suffix;
        try{
          const response=await this.fetcher(url,options());
          if(!response.ok||(response.url&&response.url!==url))throw Error('Sign-in policy could not be loaded.');
          return parseProviderAvailability(await response.text());
        }catch(e){lastError=e;}
      }
      throw lastError||Error('Sign-in policy could not be loaded.');
    };
    const [settings,policy]=await Promise.all([
      loadSettings().then(external=>({external}),()=>null),
      loadPolicy().then(p=>({policy:p}),()=>null)
    ]);
    const external=settings?settings.external:{google:true};
    const disabled=policy?policy.policy.disabled:[];
    const enabledCustom=policy?policy.policy.enabledCustom:CUSTOM_PROVIDERS_ENABLED;
    return Object.fromEntries(SOCIAL_PROVIDERS.map(id=>[id,!disabled.includes(id)&&(id.startsWith('custom:')?enabledCustom.includes(id):external[id]===true)]));
  }
  async request(path,body,token=null){
    const headers={apikey:PUBLIC_KEY,'Content-Type':'application/json'};
    if(token)headers.Authorization='Bearer '+token;
    let response;try{response=await this.fetcher(PROJECT+path,{method:'POST',headers,body:JSON.stringify(body),cache:'no-store',redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',signal:timeoutSignal(15000)});}catch(e){throw Error(e.name==='TimeoutError'||e.name==='AbortError'?'Authentication server timed out. Try again.':'Cannot reach the authentication server. Check your connection and retry.');}
    let data=null;
    try{data=await response.json();}catch{}
    if(!response.ok){
      const messages={invalid_credentials:'Incorrect email or password.',email_not_confirmed:'Confirm your email before signing in.',weak_password:'Choose a stronger password.',user_already_exists:'Account already exists. Try signing in.',email_exists:'Account already exists. Try signing in.',signup_disabled:'Account creation is currently disabled.',email_address_invalid:'Enter a valid email address.',email_address_not_authorized:'The authentication server does not permit confirmation emails to this address. The administrator must configure public signup email delivery.',email_provider_disabled:'Email signup is disabled on the authentication server.',over_request_rate_limit:'Too many attempts. Try again later.',captcha_failed:'The authentication server requires a CAPTCHA. Contact the administrator.',unexpected_failure:'Authentication service failed. Contact the administrator.',over_email_send_rate_limit:'Email registration is temporarily limited. Use an available social sign-in option instead.'};
      const code=data?.error_code??data?.code;
      const failure=Error(Object.prototype.hasOwnProperty.call(messages,code)?messages[code]:response.status===401?'Sign in again.':response.status===409?'This record already exists.':response.status===429?'Too many requests. Try again later.':'Account request failed (HTTP '+response.status+(typeof code==='string'&&/^[a-z_]{1,60}$/.test(code)?', '+code:'')+').');
      failure.refreshTokenInvalid=path==='/auth/v1/token?grant_type=refresh_token'&&['refresh_token_not_found','refresh_token_already_used','session_not_found','session_expired'].includes(code);
      throw failure;
    }
    return data;
  }
  #set(data,{fresh=false,epoch=null,epochStored=false}={}){
    if(!data?.access_token||!data?.refresh_token||!Number.isFinite(data.expires_in)||data.expires_in<=0)throw Error('Invalid authentication response.');
    this.#token=data.access_token;this.#refresh=data.refresh_token;this.#expires=this.clock()+data.expires_in*1000;
    // Epoch moves ONLY on a fresh login. Restore/refresh keep the
    // epoch the session was born with (or the stored epoch/ts for a
    // restored copy), so they can never outrun a logout tombstone.
    if(fresh){this.#epoch=markFreshLoginEpoch(this.clock());this.#epochStored=true;}
    else if(epoch){this.#epoch=epoch;this.#epochStored=epochStored;}
    else if(!this.#epoch){const stored=sharedEpochTs();this.#epoch=stored||sharedSessionTs()||null;this.#epochStored=!!stored;}
    this.store();
  }
  #clearInstance(removeStorage=true){
    try{
     const stored=this.storage?.getItem(this.sessionKey);
     // Never delete a different (newer) session another tab stored.
     if(removeStorage&&(!stored||!this.#refresh||stored===this.#refresh)){
      this.storage?.removeItem(this.sessionKey);
      if(this.sessionKey===SHARED_SESSION_KEY)this.storage?.removeItem(SHARED_SESSION_TS_KEY);
     }
    }catch{}
    this.#generation++;this.#token=null;this.#refresh=null;this.#expires=0;this.#refreshing=null;this.#epoch=null;this.#epochStored=false;
  }
  #prepareFreshLogin(){
    // Fresh login supersedes any stored shared copy and the cached
    // username, but preserves the Stay Logged In preference the user
    // just expressed and, crucially, writes NO tombstone.
    this.#clearInstance();
    if(this.sessionKey===SHARED_SESSION_KEY)clearSharedIdentity({preserveKeep:true});
    else{try{safeStorage('localStorage')?.removeItem(USERNAME_KEY);}catch{}expireIdentityCookie(USERNAME_KEY);}
  }
  async signIn(email,password){
    if(!email||!password)throw Error('Email and password required.');
    this.#prepareFreshLogin();const gen=this.#generation;
    const data=await this.request('/auth/v1/token?grant_type=password',{email,password});
    if(gen!==this.#generation)throw Error('Sign-in cancelled.');
    this.#set(data,{fresh:true});
  }
  async signUp(email,password,options={}){
    if(!email||password.length<8)throw Error('Enter a valid email and a password of at least 8 characters.');
    this.#prepareFreshLogin();const gen=this.#generation;
    const redirect=options.redirectTo?'?redirect_to='+encodeURIComponent(options.redirectTo):'';
    const body={email,password};if(options.challenge){body.code_challenge=options.challenge;body.code_challenge_method='s256';}if(options.name)body.data={display_name:options.name};
    const data=await this.request('/auth/v1/signup'+redirect,body);
    if(gen!==this.#generation)throw Error('Registration cancelled.');
    if(data?.access_token){this.#set(data,{fresh:true});return true;}return false;
  }
  clear(){
   // Local clear (failed restore/refresh, host dropping its session):
   // a shared session takes the username/keep/cookies with it so no
   // indicator can pair a cached @username with a dead token. No
   // tombstone here: combine/absorb flows clear between sign-ins.
   const epoch=sharedEpochTs();
   const ownedOrStale=!epoch||!this.#epoch||epoch<=this.#epoch||sharedSessionTombstoned();
   this.#clearInstance();
   if(this.sessionKey===SHARED_SESSION_KEY){if(ownedOrStale)clearSharedIdentity();}
   else{try{safeStorage('localStorage')?.removeItem(USERNAME_KEY);}catch{}expireIdentityCookie(USERNAME_KEY);}
  }
  async signOut({everywhere=false}={}){
   const token=this.#token;
   // Tombstone FIRST, synchronously, before any await: every other
   // tab/origin validating against it is signed out from this
   // instant, and no in-flight refresh can re-store past it.
   const epoch=Math.max(sharedEpochTs(),this.#epoch||0);
   const ts=writeLogoutTombstone(Math.max(this.clock(),epoch?epoch+1:0));
   clearSharedIdentity();
   this.#clearInstance();
   const bridge=fireBridgeLogout(ts);
   try{
    if(token)await this.request('/auth/v1/logout?scope='+(everywhere?'global':'local'),{},token);
   }finally{await bridge;}
   return ts;
  }
  async authenticatedToken({forceRefresh=false}={}){
    if(!this.#token)throw Error('Sign in first.');
    const tombstone=logoutTombstoneTs();
    if(tombstone&&(!this.#epoch||this.#epoch<=tombstone)){
     clearStaleSharedIdentity();this.#clearInstance();throw Error('Session ended.');
    }
    const gen=this.#generation;
    if(forceRefresh===true||this.clock()+30000>=this.#expires){
      if(!this.#refreshing){
        const refresh=this.#refresh;
        const snapshot=tokenSnapshot(this.storage,this.sessionKey);
        if(this.sessionKey===SHARED_SESSION_KEY&&snapshot.token&&snapshot.token!==refresh&&(!this.#epoch||snapshot.epoch!==this.#epoch)){this.#clearInstance(false);throw Error('Session ended.');}
        this.#refreshing=(async()=>{
          try{
            if(!await this.#rotate(refresh,snapshot,!!snapshot.token))throw Error('Session ended.');
          }finally{if(gen===this.#generation)this.#refreshing=null;}
        })();
      }
      await this.#refreshing;
      if(gen!==this.#generation)throw Error('Session ended.');
    }
    return this.#token;
  }
  async rpc(name,args={}){
    if(!this.rpcNames.has(name))throw Error('Unsupported operation.');
    const gen=this.#generation,token=await this.authenticatedToken();
    const result=await this.request('/rest/v1/rpc/'+name,args,token);
    if(gen!==this.#generation)throw Error('Session ended.');
    return result;
  }
  async getUser(){
    const gen=this.#generation,token=await this.authenticatedToken();
    const response=await this.fetcher(PROJECT+'/auth/v1/user',{headers:{apikey:PUBLIC_KEY,Authorization:'Bearer '+token},cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:timeoutSignal(15000)});
    if(!response.ok||gen!==this.#generation)throw Error('Identity could not be verified. Sign in again.');
    const user=await response.json();
    if(!user?.id||typeof user.id!=='string'||user.is_anonymous===true)throw Error('Verified Somniel account required.');
    return user;
  }
}
