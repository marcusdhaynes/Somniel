/** DRAFT server-side direct-login bridge: no production routes or credentials.
 * An existing authenticated app calls the confined identity-authority endpoint.
 * A qualified per-session verifier provides an opaque server-only context, live
 * Somniel UUID and independently mapped Telegram ID. No app/browser supplied
 * identity IDs, no forwarding Supabase tokens, no generic legacy sessions.
 * A NEW messaging grant requires a separately verified official owner result.
 *
 * This reference uses durable SQLite for short-lived, one-use handoff state.
 * Integrate only with the reviewed private owner-consent service. The explicit
 * owner confirmation/QR protocol remains its responsibility and is NOT replaced.
 */
import {DatabaseSync} from 'node:sqlite';
import {randomBytes,createHash,timingSafeEqual} from 'node:crypto';
const rand=()=>randomBytes(32).toString('base64url'),hash=x=>createHash('sha256').update(x).digest('base64url');
const opaque=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{43}$/.test(x);
const uid=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
const tg=x=>typeof x==='string'&&/^[1-9]\d{0,23}$/.test(x);
const equal=(a,b)=>opaque(a)&&opaque(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
const reject=()=>{throw Error('Owner handoff unavailable');};
const exactHttps=x=>{const u=new URL(x);if(u.protocol!=='https:'||u.username||u.password||u.hash||u.search||u.href!==x)reject();return u;};
export function openDirectOwnerConsentAuthority({filename,clients,verifyLiveOwner,verifyPrivateService,checkGrant,verifyOfficialCompletion,now=Date.now,maxAgeMs=5*60*1000}){
 if(!filename||!clients||![verifyLiveOwner,verifyPrivateService,checkGrant,verifyOfficialCompletion].every(f=>typeof f==='function')||
     !Number.isSafeInteger(maxAgeMs)||maxAgeMs<1000||maxAgeMs>300000)reject();
 const registry=new Map(Object.entries(clients));
 for(const [id,c] of registry){if(!/^[a-z][a-z0-9-]{0,63}$/.test(id)||exactHttps(c.callback).origin!==c.origin)reject();}
 const db=new DatabaseSync(filename);db.exec('PRAGMA trusted_schema=OFF; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS direct_owner_handoff(key TEXT PRIMARY KEY,client TEXT NOT NULL,callback TEXT NOT NULL,state TEXT NOT NULL,context TEXT NOT NULL,subject TEXT NOT NULL,telegram_id TEXT NOT NULL,binding TEXT NOT NULL,phase TEXT NOT NULL,flow TEXT,expires INTEGER NOT NULL) STRICT;');
 const sql=q=>db.prepare(q);
 const contextOf=r=>({context:r.context,uid:r.subject,telegramId:r.telegram_id,binding:r.binding});
 async function owner(context){
  if(!opaque(context))reject();const id=await verifyLiveOwner(context);
  if(!id||id.ownerOnly!==true||!uid(id.uid)||!tg(id.telegramId)||!opaque(id.binding))reject();
  return id;
 }
 function exactClient(appId,callback,origin){const c=registry.get(appId);return c&&c.callback===callback&&c.origin===origin?c:reject();}
 const match=(id,r)=>id.uid===r.subject&&id.telegramId===r.telegram_id&&id.binding===r.binding;
 async function requireOwner(r){const id=await owner(r.context);if(!match(id,r))reject();return id;}
 function live(r,phase){if(!r||r.phase!==phase||r.expires<=now())reject();return r;}
 function prune(){sql('DELETE FROM direct_owner_handoff WHERE expires<=?').run(now());if(sql('SELECT count(*) n FROM direct_owner_handoff').get().n>=1000)reject();}
 async function begin({appId,callback,origin,state,context}){
  exactClient(appId,callback,origin);if(!opaque(state))reject();
  const id=await owner(context);
  if(await checkGrant(id)===true)return {kind:'already-connected'};
  prune();const launch=rand();sql('INSERT INTO direct_owner_handoff VALUES(?,?,?,?,?,?,?,?,?,NULL,?)').run(hash(launch),appId,callback,state,context,id.uid,id.telegramId,id.binding,'launch',now()+maxAgeMs);
  return {kind:'approval-required',launch};
 }
 // Called by PRIVATE owner service only after trusted public form handler
 // receives exact Origin and binds this launch to its own browser/CSRF session.
 async function claimLaunch({launch,origin,browserBinding,privateContext}){
  if(!opaque(launch)||!opaque(browserBinding)||await verifyPrivateService(privateContext)!==true)reject();
  const key=hash(launch),r=live(sql('SELECT * FROM direct_owner_handoff WHERE key=?').get(key),'launch');
  exactClient(r.client,r.callback,origin);await requireOwner(r);
  const flow=rand(),changed=sql("UPDATE direct_owner_handoff SET key=?,phase='official',flow=? WHERE key=? AND phase='launch' AND expires>?").run(hash(flow),hash(browserBinding),key,now()).changes;
  if(changed!==1)reject();
  // Trusted private owner service obtains opaque server context; not browser.
  // It MUST still collect explicit owner consent + official Telegram approval.
  return {flow,owner:contextOf(r)};
 }
 // No caller-submitted boolean or message session can count as official approval.
 // The independently authenticated completion verifier checks exact owner + flow
 // and whether official owner approval was successful or cancelled.
 async function completeOfficial({flow,browserBinding,privateContext,officialResult}){
  if(!opaque(flow)||!opaque(browserBinding)||await verifyPrivateService(privateContext)!==true)reject();
  const key=hash(flow),r=live(sql('SELECT * FROM direct_owner_handoff WHERE key=?').get(key),'official');
  if(!equal(r.flow,hash(browserBinding)))reject();const id=await requireOwner(r);
  const result=await verifyOfficialCompletion({flow,owner:id,result:officialResult});
  if(!result||!['connected','cancelled','not-connected'].includes(result.kind)||result.uid!==id.uid||result.telegramId!==id.telegramId||!equal(result.binding,id.binding))reject();
  if(result.kind==='connected'&&await checkGrant(id)!==true)reject();
  const code=rand(),changed=sql('UPDATE direct_owner_handoff SET key=?,phase=?,flow=NULL WHERE key=? AND phase=? AND expires>?').run(hash(code),result.kind,key,'official',now()).changes;if(changed!==1)reject();
  const target=new URL(r.callback);target.searchParams.set('shellagram_result',code);target.searchParams.set('shellagram_state',r.state);
  return {returnURL:target.href};
 }
 async function finish({appId,callback,origin,state,code,context}){
  exactClient(appId,callback,origin);if(!opaque(state)||!opaque(code))reject();
  const key=hash(code),r=sql('SELECT * FROM direct_owner_handoff WHERE key=?').get(key);
  if(!r||r.expires<=now()||!['connected','cancelled','not-connected'].includes(r.phase)||r.client!==appId||r.callback!==callback||!equal(r.state,state))reject();
  const id=await owner(context);if(!match(id,r))reject();await requireOwner(r);
  if(r.phase==='connected'&&await checkGrant(id)!==true)reject();
  const changed=sql('DELETE FROM direct_owner_handoff WHERE key=? AND phase=? AND expires>?').run(key,r.phase,now()).changes;if(changed!==1)reject();
  return {kind:r.phase}; // status ONLY, not any messaging credential/permission
 }
 return Object.freeze({begin,claimLaunch,completeOfficial,finish,close:()=>db.close()});
}
