/** Private, bounded direct-provider session authority draft.
 * Only opaque central references, verified IDs and expiry persisted.
 * Liveness is a mandatory exact restricted PostgreSQL boolean lookup.
 * The fixture SQL is not a production migration; separate role approval needed.
 */
import {DatabaseSync} from 'node:sqlite';
import {randomBytes,createHash,timingSafeEqual} from 'node:crypto';
const rand=()=>randomBytes(32).toString('base64url'),hash=x=>createHash('sha256').update(x).digest('hex');
const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
const opaque=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{43}$/.test(x);
const tg=x=>typeof x==='string'&&/^\d{1,24}$/.test(x);
const reject=()=>{throw Error('Verified session unavailable');};
export function createSessionLookup(pool,{schema='sso_authority'}={}){
 if(!pool||typeof pool.query!=='function'||!['sso_authority','sso_authority_fixture'].includes(schema))reject();
 return async ({subject,providerSessionId,telegramId=null})=>{
  if(!uuid(subject)||!uuid(providerSessionId)||telegramId!==null&&!tg(telegramId))return false;
  const v=await pool.query('select '+schema+'.session_is_live($1::uuid,$2::uuid,$3::text) as live',[subject,providerSessionId,telegramId]);
  return v.rows.length===1&&v.rows[0].live===true;
 };
}
export function openProviderSessionAuthority({filename,clientSecrets,lookup,now=Date.now,maxAgeMs=300000}){
 if(!filename||typeof lookup!=='function'||!clientSecrets||maxAgeMs<1000||maxAgeMs>300000)reject();
 const apps=new Map(Object.entries(clientSecrets));for(const [id,key] of apps)if(!/^[A-Za-z0-9_-]{1,80}$/.test(id)||!opaque(key))reject();
 const db=new DatabaseSync(filename);db.exec(`PRAGMA busy_timeout=5000; PRAGMA trusted_schema=OFF;
 CREATE TABLE IF NOT EXISTS verified_sessions(context_hash TEXT PRIMARY KEY,binding_hash TEXT UNIQUE NOT NULL,binding TEXT NOT NULL,subject TEXT NOT NULL,provider_sid TEXT NOT NULL,telegram_id TEXT,expires INTEGER NOT NULL) STRICT;`);
 const stmt=q=>db.prepare(q);
 const live=async(r,requireTelegram=false)=>!!r&&r.expires>now()&&(!requireTelegram||tg(r.telegram_id))&&await lookup({subject:r.subject,providerSessionId:r.provider_sid,telegramId:requireTelegram?r.telegram_id:null})===true;
 async function registerVerifiedSession(v){
  if(!v||!uuid(v.subject)||!uuid(v.providerSessionId)||!Number.isFinite(v.providerExpiresAt)||v.providerExpiresAt<=now()||v.telegramId!=null&&!tg(v.telegramId))reject();
  if(!await lookup({subject:v.subject,providerSessionId:v.providerSessionId,telegramId:null}))reject();
  let telegramId=null;if(v.telegramId&&await lookup({subject:v.subject,providerSessionId:v.providerSessionId,telegramId:v.telegramId}))telegramId=v.telegramId;
  const context=rand(),binding=rand(),expiry=Math.min(now()+maxAgeMs,v.providerExpiresAt);
  stmt('DELETE FROM verified_sessions WHERE expires<=?').run(now());if(stmt('SELECT count(*) n FROM verified_sessions').get().n>=1000)reject();
  stmt('INSERT INTO verified_sessions VALUES(?,?,?,?,?,?,?)').run(hash(context),hash(binding),binding,v.subject,v.providerSessionId,telegramId,expiry);return context;
 }
 async function verifyProviderSession(context){
  if(!opaque(context))return null;const r=stmt('SELECT * FROM verified_sessions WHERE context_hash=?').get(hash(context));if(!await live(r))return null;return {sub:r.subject,sessionBinding:r.binding};
 }
 async function verifyLiveSession(v){
  if(!uuid(v?.sub)||!opaque(v.sessionBinding))return false;const r=stmt('SELECT * FROM verified_sessions WHERE binding_hash=? AND subject=?').get(hash(v.sessionBinding),v.sub);return live(r);
 }
 async function verifyLiveOwner(contextOrIdentity){
  let r;
  if(opaque(contextOrIdentity))r=stmt('SELECT * FROM verified_sessions WHERE context_hash=?').get(hash(contextOrIdentity));
  else if(uuid(contextOrIdentity?.uid)&&opaque(contextOrIdentity.binding)&&tg(contextOrIdentity.telegramId))r=stmt('SELECT * FROM verified_sessions WHERE binding_hash=? AND subject=? AND telegram_id=?').get(hash(contextOrIdentity.binding),contextOrIdentity.uid,contextOrIdentity.telegramId);
  if(!await live(r,true))return null;
  return {uid:r.subject,telegramId:r.telegram_id,binding:r.binding,ownerOnly:true};
 }
 async function authenticateClient(id,request){
  const expected=apps.get(id),header=request?.headers?.authorization;
  if(!expected||typeof header!=='string'||!header.startsWith('Bearer '))return false;
  const supplied=header.slice(7);return opaque(supplied)&&timingSafeEqual(Buffer.from(hash(expected),'hex'),Buffer.from(hash(supplied),'hex'));
 }
 return Object.freeze({registerVerifiedSession,verifyProviderSession,verifyLiveSession,verifyLiveOwner,authenticateClient,close:()=>db.close()});
}
