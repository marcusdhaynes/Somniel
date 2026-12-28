/** Isolated app-local identity adapter proof. Not a production route. */
import {randomBytes,createHash,timingSafeEqual} from 'node:crypto';
const rand=()=>randomBytes(32).toString('base64url'),hash=x=>createHash('sha256').update(x).digest('base64url');
const valid=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{43}$/.test(x);
const eq=(a,b)=>valid(a)&&valid(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
const reject=()=>{throw Error('Identity handoff rejected');};
const cookie=(name,value,age)=>name+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+age;
export function createBrokerAppAdapter({appOrigin,issuer,clientId,requestBroker,exchangeBroker,verifyLiveSession,now=Date.now}){
 const central=new URL(issuer),site=new URL(appOrigin);
 if(site.origin!==appOrigin||site.protocol!=='https:'||central.protocol!=='https:'||central.username||central.password||central.search||central.hash||!clientId||![requestBroker,exchangeBroker,verifyLiveSession].every(f=>typeof f==='function'))reject();
 const callback=appOrigin+'/sso/callback',flows=new Map(),sessions=new Map();
 const fn='__Host-sso-rp-flow',sn='__Host-sso-rp-session';
 const prune=m=>{for(const [k,v] of m)if(v.expires<=now())m.delete(k);};
 async function begin({origin,method,csrfVerified}){
  if(origin!==appOrigin||method!=='POST'||csrfVerified!==true)reject();
  prune(flows);if(flows.size>=500)reject();
  const binding=rand(),state=rand(),verifier=rand();
  const target=new URL(await requestBroker({clientId,callback,state,challenge:hash(verifier)}));
  if(target.origin!==central.origin||target.pathname!=='/sso/login'||target.hash||target.username||target.password||target.searchParams.size!==1||!valid(target.searchParams.get('transaction')))reject();
  flows.set(hash(binding),{state,verifier,expires:now()+120000});
  return {redirect:target.href,setCookie:cookie(fn,binding,120)};
 }
 async function finish({url,browserBinding}){
  const u=new URL(url);
  if(u.origin+u.pathname!==callback||u.hash||u.searchParams.size!==2||u.searchParams.getAll('code').length!==1||u.searchParams.getAll('state').length!==1||!valid(browserBinding))reject();
  const key=hash(browserBinding),f=flows.get(key),code=u.searchParams.get('code');
  if(!f||f.expires<=now()||!eq(f.state,u.searchParams.get('state'))||!valid(code))reject();
  flows.delete(key);
  const p=await exchangeBroker({clientId,callback,code,verifier:f.verifier});
  if(!p||p.issuer!==issuer||p.audience!==clientId||typeof p.subject!=='string'||!p.subject||typeof p.sessionBinding!=='string'||!p.sessionBinding||!Number.isFinite(p.expiresAt)||p.expiresAt<=now()||p.expiresAt>now()+300000||!await verifyLiveSession({sub:p.subject,sessionBinding:p.sessionBinding}))reject();
  prune(sessions);if(sessions.size>=500)reject();const local=rand();
  sessions.set(hash(local),{sub:p.subject,binding:p.sessionBinding,expires:p.expiresAt});
  return {redirect:appOrigin+'/',setCookies:[cookie(fn,'',0),cookie(sn,local,Math.floor((p.expiresAt-now())/1000))]};
 }
 async function identity(local){
  if(!valid(local))return null;const k=hash(local),s=sessions.get(k);
  if(!s||s.expires<=now()||!await verifyLiveSession({sub:s.sub,sessionBinding:s.binding})){sessions.delete(k);return null;}
  return {sub:s.sub};
 }
 function logout({origin,method,csrfVerified,local}){
  if(origin!==appOrigin||method!=='POST'||csrfVerified!==true)reject();if(valid(local))sessions.delete(hash(local));return cookie(sn,'',0);
 }
 return Object.freeze({begin,finish,identity,logout});
}
