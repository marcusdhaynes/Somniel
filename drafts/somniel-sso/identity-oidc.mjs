/**
 * Identity-only OIDC relying-party proof. Never treats identity as messaging consent.
 * Draft only: use production-reviewed durable atomic flow/session stores and a
 * maintained JOSE implementation before deployment. No token reaches browsers.
 */
import { randomBytes, createHash, timingSafeEqual, createPublicKey, verify } from 'node:crypto';

const secret = () => randomBytes(32).toString('base64url');
const digest = s => createHash('sha256').update(s).digest('base64url');
const opaque = s => typeof s === 'string' && /^[A-Za-z0-9_-]{43}$/.test(s);
const equal = (a,b) => opaque(a) && opaque(b) && timingSafeEqual(Buffer.from(a),Buffer.from(b));
const uuid = s => typeof s==='string' && /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(s);
const reject = () => { throw new Error('Identity sign-in rejected'); };
const exactHttps = s => { const u=new URL(s); if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||u.href!==s)reject(); return u; };
const readPart = s => {
  if(!/^[A-Za-z0-9_-]+$/.test(s))reject();
  try{return JSON.parse(Buffer.from(s,'base64url').toString('utf8'));}catch{return reject();}
};
const cookie = (name,value,age) => `${name}=${value}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=${age}`;
const readCookie=(header,name)=>{
  const a=String(header||'').split(';').map(v=>v.trim()).filter(v=>v.startsWith(name+'='));
  const v=a.length===1?a[0].slice(name.length+1):null;return opaque(v)?v:null;
};
const headers = Object.freeze({'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'});
async function json(fetcher,url,init){
 const r=await fetcher(url,{...init,redirect:'error',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(10000)});
 if(!r.ok||r.url&&r.url!==url)reject();
 const txt=await r.text(); if(txt.length>100000)reject();
 try{return JSON.parse(txt);}catch{return reject();}
}
export function createIdentityOIDC({issuer,appOrigin,clientId,clientSecret,fetcher=fetch,now=Date.now,
  checkLiveIdentity, maxFlows=1000,maxSessions=1000}){
 if(!clientId||!clientSecret||typeof checkLiveIdentity!=='function')reject();
 // Exact, explicitly configured endpoints only; no discovery-provided host trust.
 const iss=exactHttps(issuer); if(!iss.pathname.endsWith('/auth/v1'))reject();
 const site=exactHttps(appOrigin+'/'); if(site.origin!==appOrigin||site.pathname!=='/')reject();
 const callback=appOrigin+'/sso/callback', authorize=issuer+'/oauth/authorize', token=issuer+'/oauth/token',
     discovery=issuer+'/.well-known/openid-configuration', jwks=issuer+'/.well-known/jwks.json';
 const flowName='__Host-somniel-sso-flow', sessionName='__Host-somniel-sso-session';
 const flows=new Map(), sessions=new Map();
 const prune=(map)=>{for(const [k,v] of map)if(v.expires<=now())map.delete(k);};
 async function metadata(){
   const m=await json(fetcher,discovery,{method:'GET'});
   if(m.issuer!==issuer||m.authorization_endpoint!==authorize||m.token_endpoint!==token||m.jwks_uri!==jwks||
     !m.code_challenge_methods_supported?.includes('S256')||!m.response_types_supported?.includes('code')||
     !m.scopes_supported?.includes('openid')||!m.token_endpoint_auth_methods_supported?.includes('client_secret_basic')||
     !m.id_token_signing_alg_values_supported?.some(a=>a==='RS256'||a==='ES256'))reject();
   return m;
 }
 async function validateIdToken(jwt,nonce,m){
   if(typeof jwt!=='string'||jwt.length>16000)reject();const parts=jwt.split('.');if(parts.length!==3)reject();
   const [h,p,s]=parts,head=readPart(h),claims=readPart(p);
   if(!head||typeof head.kid!=='string'||head.kid.length>200||!['RS256','ES256'].includes(head.alg)||
     !m.id_token_signing_alg_values_supported.includes(head.alg)||head.crit||head.jku||head.x5u||head.jwk)reject();
   if(!/^[A-Za-z0-9_-]+$/.test(s))reject();
   const keys=await json(fetcher,jwks,{method:'GET'});if(!Array.isArray(keys.keys))reject();
   const matching=keys.keys.filter(k=>k.kid===head.kid && (!k.use||k.use==='sig') && (!k.alg||k.alg===head.alg) &&
     (head.alg==='RS256'?k.kty==='RSA':k.kty==='EC'&&k.crv==='P-256'));
   if(matching.length!==1)reject();const key=createPublicKey({key:matching[0],format:'jwk'});
   const sig=Buffer.from(s,'base64url'),payload=Buffer.from(h+'.'+p);
   if(!verify('sha256',payload,head.alg==='ES256'?{key,dsaEncoding:'ieee-p1363'}:key,sig))reject();
   const seconds=now()/1000;
   if(claims.iss!==issuer||claims.aud!==clientId||claims.azp&&claims.azp!==clientId||!uuid(claims.sub)||!equal(claims.nonce,nonce)||
      !Number.isInteger(claims.exp)||!Number.isInteger(claims.iat)||claims.exp<=seconds||claims.iat>seconds+30||
      claims.exp-claims.iat>3600||claims.iat<seconds-300||claims.nbf!==undefined&&(!Number.isInteger(claims.nbf)||claims.nbf>seconds+30))reject();
   return {sub:claims.sub,exp:claims.exp};
 }
 function dropFlow(header){const old=readCookie(header,flowName);if(old)flows.delete(digest(old));}
 async function begin({method,origin,cookie:oldCookie}){
   if(method!=='POST'||origin!==appOrigin)reject();await metadata();dropFlow(oldCookie);prune(flows);if(flows.size>=maxFlows)reject();
   const browser=secret(),state=secret(),nonce=secret(),verifier=secret();
   flows.set(digest(browser),{state,nonce,verifier,expires:now()+120000});
   const u=new URL(authorize);u.search=new URLSearchParams({response_type:'code',client_id:clientId,redirect_uri:callback,scope:'openid',state,nonce,code_challenge:digest(verifier),code_challenge_method:'S256'}).toString();
   return {status:303,headers:{...headers,Location:u.href,'Set-Cookie':cookie(flowName,browser,120)}};
 }
 async function finish({method,url,cookie:header}){
   if(method!=='GET'||typeof url!=='string')reject();const u=new URL(url);if(u.origin+u.pathname!==callback||u.hash)reject();
   const states=u.searchParams.getAll('state'),codes=u.searchParams.getAll('code');
   if(u.searchParams.has('error')||states.length!==1||codes.length!==1||!codes[0]||codes[0].length>4096)reject();
   const browser=readCookie(header,flowName);if(!browser)reject();const f=flows.get(digest(browser));
   if(!f||f.expires<=now()||!equal(states[0],f.state))reject();flows.delete(digest(browser));
   const m=await metadata(),data=await json(fetcher,token,{method:'POST',headers:{
     'Authorization':'Basic '+Buffer.from(encodeURIComponent(clientId)+':'+encodeURIComponent(clientSecret)).toString('base64'),
     'Content-Type':'application/x-www-form-urlencoded'
   },body:new URLSearchParams({grant_type:'authorization_code',code:codes[0],redirect_uri:callback,code_verifier:f.verifier}).toString()});
   const id=await validateIdToken(data.id_token,f.nonce,m);
   // The OAuth access/refresh tokens are discarded; the application never uses them to access shared project data.
   if(await checkLiveIdentity({issuer,clientId,subject:id.sub})!==true)reject();
   prune(sessions);const old=readCookie(header,sessionName);if(old)sessions.delete(digest(old));if(sessions.size>=maxSessions)reject();
   const session=secret();const ttl=Math.min(300,Math.floor(id.exp-now()/1000));if(ttl<=0)reject();
   sessions.set(digest(session),{sub:id.sub,expires:now()+ttl*1000});
   return {status:303,headers:{...headers,Location:appOrigin+'/','Set-Cookie':[cookie(flowName,'',0),cookie(sessionName,session,ttl)]}};
 }
 async function authenticate(header){
   const k=readCookie(header,sessionName);if(!k)reject();const s=sessions.get(digest(k));
   if(!s||s.expires<=now())reject();if(await checkLiveIdentity({issuer,clientId,subject:s.sub})!==true){sessions.delete(digest(k));reject();}
   return Object.freeze({userId:s.sub,issuer,clientId});
 }
 function logout({method,origin,cookie:header}){
   if(method!=='POST'||origin!==appOrigin)reject();dropFlow(header);const k=readCookie(header,sessionName);if(k)sessions.delete(digest(k));
   return {status:303,headers:{...headers,Location:appOrigin+'/','Set-Cookie':[cookie(flowName,'',0),cookie(sessionName,'',0)]}};
 }
 return Object.freeze({begin,finish,authenticate,logout});
}
