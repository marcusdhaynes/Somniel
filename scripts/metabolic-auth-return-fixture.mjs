// Draft-only reference. Not copied into dist or imported by production pages.
export const ORIGIN='https://www.somniel.com';
export const HOME=ORIGIN+'/metabolic/';
export const RETURN_PATH='/metabolic/account-return/';
export const RETURN_URL=ORIGIN+RETURN_PATH;
export const AUTH_ORIGIN='https://tbrqqjrzknhdnwcpkqro.supabase.co';
export const APP_KEY='somniel:metabolic:account:v1';
export const LOCK='somniel:metabolic:account-return:v1';
const GOOGLE='somniel:metabolic:return:google:v1',EMAIL='somniel:metabolic:return:email:v1';
const ttl={google:600000,email:900000};
const b64url=bytes=>btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const validCode=code=>/^[-A-Za-z0-9._~]{8,2048}$/.test(code??'');
const allowed=new Set(['code','error','error_code','error_description']);
function exact(url,path){
  let u;try{u=new URL(url)}catch{return null}
  return u.origin===ORIGIN&&u.pathname===path&&!u.username&&!u.password?u:null;
}
function oneTokenStore(){
  let value=null;
  return {getItem:key=>key===APP_KEY?value:null,setItem:(key,v)=>{if(key===APP_KEY)value=v},
    removeItem:key=>{if(key===APP_KEY)value=null}};
}
export function createMetabolicAuthFixture({
 url, session, local, locks, crypto, createIdentity, googleURL, scrub=()=>{}, clock=Date.now,
 mode='preview-disabled'
}={}){
  const result=(status)=>Object.freeze({status,destination:HOME});
  const enabled=()=>mode==='local-fixture'&&typeof locks?.request==='function';
  function signInContext(){
    const page=exact(url(),'/metabolic/');
    if(!enabled()||!page||page.search||!(/^(?:#(?:today|food|move|progress|settings))?$/.test(page.hash)))throw Error('Fixture requires exact MeTABolic origin and an exclusive lock');
  }
  function collect(){
    const entries=[];
    for(const [store,key,kind] of [[session,GOOGLE,'google'],[local,EMAIL,'email']]){
      const raw=store.getItem(key);
      if(raw!==null)try{
        const p=JSON.parse(raw);
        if(p.kind===kind&&/^[-A-Za-z0-9_]{43}$/.test(p.verifier??'')&&Number.isFinite(p.started)
          &&clock()>=p.started&&clock()-p.started<=ttl[kind])entries.push(p);
      }catch{}
    }
    return entries;
  }
  function forget(){session.removeItem(GOOGLE);local.removeItem(EMAIL)}
  function checkAvailable(){
    if(local.getItem(APP_KEY))throw Error('Sign out of this application before switching accounts');
    const pending=collect();
    if(pending.length)throw Error('Finish or cancel the existing sign-in attempt');
    forget();
  }
  async function challenge(kind){
    const verifier=b64url(crypto.getRandomValues(new Uint8Array(32)));
    const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier));
    const pending={kind,verifier,started:clock()};
    (kind==='google'?session:local).setItem(kind==='google'?GOOGLE:EMAIL,JSON.stringify(pending));
    return b64url(new Uint8Array(digest));
  }
  return Object.freeze({
    async startGoogle(){
      signInContext();
      return locks.request(LOCK,async()=>{
        checkAvailable();
        try{
          const c=await challenge('google');
          const u=new URL(googleURL('google',RETURN_URL,c));
          const p=u.searchParams;
          if(u.origin!==AUTH_ORIGIN||u.pathname!=='/auth/v1/authorize'||u.username||u.password||u.hash
            ||[...p.keys()].sort().join(',')!=='code_challenge,code_challenge_method,provider,redirect_to'
            ||p.get('provider')!=='google'||p.get('redirect_to')!==RETURN_URL
            ||p.get('code_challenge')!==c||p.get('code_challenge_method')!=='s256')throw Error('Unexpected provider request');
          return u.href;
        }catch(e){forget();throw e}
      });
    },
    async startEmailSignup(email,password,name){
      signInContext();
      return locks.request(LOCK,async()=>{
        checkAvailable();
        try{
          const c=await challenge('email');
          const isolated=oneTokenStore(), identity=createIdentity(isolated);
          const immediate=await identity.signUp(email,password,{name,redirectTo:RETURN_URL,challenge:c});
          if(immediate||isolated.getItem(APP_KEY))throw Error('Expected a verified email confirmation flow');
          return result('awaiting-confirmation');
        }catch(e){forget();throw e}
      });
    },
    async finish(){
      if(!enabled())return result('disabled');
      const callback=exact(url(),RETURN_PATH);
      if(!callback)return result('wrong-location');
      // Remove the incoming code and error descriptions before asynchronous work.
      // The caller must implement this as same-origin history.replaceState.
      scrub(RETURN_PATH);
      return locks.request(LOCK,async()=>{
        const pending=collect();forget();
        const p=callback.searchParams;
        if(pending.length!==1)return result('no-valid-attempt');
        if(local.getItem(APP_KEY))return result('existing-session-preserved');
        if(callback.hash||[...p.keys()].some(k=>!allowed.has(k)||p.getAll(k).length!==1)
          ||p.has('error')||p.has('error_code')||p.has('error_description')||!validCode(p.get('code')))
          return result('callback-rejected');
        const isolated=oneTokenStore(), identity=createIdentity(isolated);
        try{
          await identity.exchangeCode(p.get('code'),pending[0].verifier);
          const user=await identity.getUser(), token=isolated.getItem(APP_KEY);
          if(!user?.id||user.is_anonymous===true||typeof token!=='string'||!token.length||token.length>8192
             ||local.getItem(APP_KEY))return result('callback-rejected');
          local.setItem(APP_KEY,token);
          return result('verified');
        }catch{return result('callback-rejected')}
        finally{isolated.removeItem(APP_KEY)}
      });
    },
    async cancel(){
      signInContext();return locks.request(LOCK,()=>{forget();return result('cancelled')});
    }
  });
}
