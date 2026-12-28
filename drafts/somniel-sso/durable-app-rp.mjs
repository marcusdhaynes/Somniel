/** Draft durable app-local relying party for the first-party broker.
 * Identity-only; app data authorization is separate. Never calls old
 * Shellagram issueSession, share enrollment or Telegram authorization.
 */
import {DatabaseSync} from 'node:sqlite';
import {randomBytes,createHash,timingSafeEqual} from 'node:crypto';
import {verifyIdentityAssertion} from './durable-broker.mjs';
const rand=()=>randomBytes(32).toString('base64url'),hash=x=>createHash('sha256').update(x).digest('base64url');
const valid=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{43}$/.test(x),eq=(a,b)=>valid(a)&&valid(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
const reject=()=>{throw Error('App identity rejected');};
const c=(n,v,age)=>n+'='+v+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+age;
export function openDurableAppRP({filename,appOrigin,brokerOrigin,issuer,clientId,keyId,verificationKey,privateLaunch,privateExchange,verifyLiveSession,now=Date.now}){
 const app=new URL(appOrigin),bro=new URL(brokerOrigin);
 if(!filename||app.origin!==appOrigin||app.protocol!=='https:'||bro.origin!==brokerOrigin||bro.protocol!=='https:'||!clientId||!verificationKey||![privateLaunch,privateExchange,verifyLiveSession].every(f=>typeof f==='function'))reject();
 const callback=appOrigin+'/sso/callback',flowCookie='__Host-somniel-app-flow',sessionCookie='__Host-somniel-app-session';
 const db=new DatabaseSync(filename);db.exec(`PRAGMA busy_timeout=5000; PRAGMA trusted_schema=OFF;
 CREATE TABLE IF NOT EXISTS rp_flows(key TEXT PRIMARY KEY,state TEXT NOT NULL,nonce TEXT NOT NULL,verifier TEXT NOT NULL,expires INTEGER NOT NULL) STRICT;
 CREATE TABLE IF NOT EXISTS rp_sessions(key TEXT PRIMARY KEY,subject TEXT NOT NULL,binding TEXT NOT NULL,expires INTEGER NOT NULL) STRICT;`);
 const sql=q=>db.prepare(q);
 const isLive=x=>x===true||x&&x.live===true;
 const cap=table=>{if(!['rp_flows','rp_sessions'].includes(table))reject();sql('DELETE FROM '+table+' WHERE expires<=?').run(now());if(sql('SELECT count(*) AS n FROM '+table).get().n>=500)reject();};
 async function start({origin,method,csrfVerified}){
  if(origin!==appOrigin||method!=='POST'||csrfVerified!==true)reject();
  cap('rp_flows');const binding=rand(),state=rand(),nonce=rand(),verifier=rand();
  const result=await privateLaunch({clientId,callback,state,nonce,challenge:hash(verifier)}),u=new URL(result.redirect);
  if(u.origin!==brokerOrigin||u.pathname!=='/sso/login'||u.hash||u.username||u.password||u.searchParams.size!==1||u.searchParams.getAll('launch').length!==1||!valid(u.searchParams.get('launch')))reject();
  sql('INSERT INTO rp_flows VALUES(?,?,?,?,?)').run(hash(binding),state,nonce,verifier,now()+120000);
  return {redirect:u.href,setCookie:c(flowCookie,binding,120)};
 }
 async function complete({url,browserBinding}){
  const u=new URL(url);if(u.origin+u.pathname!==callback||u.hash||u.searchParams.size!==2||u.searchParams.getAll('code').length!==1||u.searchParams.getAll('state').length!==1||!valid(browserBinding))reject();
  const key=hash(browserBinding),code=u.searchParams.get('code'),state=u.searchParams.get('state');
  if(!valid(code)||!valid(state))reject();const f=sql('DELETE FROM rp_flows WHERE key=? AND state=? AND expires>? RETURNING *').get(key,state,now());if(!f||!eq(f.state,state))reject();
  const exchange=await privateExchange({clientId,callback,code,verifier:f.verifier});
  if(!exchange||Object.keys(exchange).length!==1||typeof exchange.identity_assertion!=='string')reject();
  const p=await verifyIdentityAssertion({assertion:exchange.identity_assertion,issuer,clientId,nonce:f.nonce,verificationKey,keyId,now});
  if(!isLive(await verifyLiveSession({sub:p.subject,sessionBinding:p.sessionBinding})))reject();
  cap('rp_sessions');const token=rand(),expiry=now()+300000;sql('INSERT INTO rp_sessions VALUES(?,?,?,?)').run(hash(token),p.subject,p.sessionBinding,expiry);
  return {redirect:appOrigin+'/',setCookies:[c(flowCookie,'',0),c(sessionCookie,token,300)]};
 }
 async function identity(token){
  if(!valid(token))return null;const key=hash(token),s=sql('SELECT * FROM rp_sessions WHERE key=?').get(key);
  if(!s||s.expires<=now()){sql('DELETE FROM rp_sessions WHERE key=?').run(key);return null;}
  const live=await verifyLiveSession({sub:s.subject,sessionBinding:s.binding});
  if(!isLive(live)){sql('DELETE FROM rp_sessions WHERE key=?').run(key);return null;}
  return {sub:s.subject,...(typeof live?.ownerConnected==='boolean'?{ownerConnected:live.ownerConnected}:{})}; // only local app identity, never messaging credentials
 }
 function logout({origin,method,csrfVerified,token}){
  if(origin!==appOrigin||method!=='POST'||csrfVerified!==true)reject();if(valid(token))sql('DELETE FROM rp_sessions WHERE key=?').run(hash(token));return c(sessionCookie,'',0);
 }
 return Object.freeze({start,complete,identity,logout,close:()=>db.close()});
}
