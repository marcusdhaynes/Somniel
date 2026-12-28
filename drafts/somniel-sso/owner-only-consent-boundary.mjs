/** Draft service boundary for owner-consented authorization.
 * This module ONLY mediates verified consent state. No Telegram credentials,
 * sessions, messages, passphrases, vaults, or content access can be returned.
 * The service adapters used by tests are synthetic; real official Telegram
 * owner authorization is not implemented in this module.
 */
import {DatabaseSync} from 'node:sqlite';
import {randomBytes,createHash,timingSafeEqual} from 'node:crypto';
const rand=()=>randomBytes(32).toString('base64url'),hash=x=>createHash('sha256').update(x).digest('base64url');
const opaque=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{43}$/.test(x);
const eq=(a,b)=>opaque(a)&&opaque(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
const uid=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
const tg=x=>typeof x==='string'&&/^\d{1,24}$/.test(x);
const reject=()=>{throw Error('Owner consent rejected');};
function strict(input,keys){if(!input||typeof input!=='object'||Object.keys(input).some(k=>!keys.includes(k)))reject();}
export function openOwnerConsentBoundary({filename,verifyCentralOwner,verifyPrivateService,checkOwnerOnlyExisting,verifyOfficialOwnerResult,now=Date.now}){
 if(!filename||![verifyCentralOwner,verifyPrivateService,checkOwnerOnlyExisting,verifyOfficialOwnerResult].every(f=>typeof f==='function'))reject();
 const db=new DatabaseSync(filename);
 db.exec(`PRAGMA busy_timeout=5000; PRAGMA trusted_schema=OFF;
 CREATE TABLE IF NOT EXISTS owner_consent(
 key TEXT PRIMARY KEY, subject TEXT NOT NULL, telegram_id TEXT NOT NULL,
 binding TEXT NOT NULL, phase TEXT NOT NULL CHECK (phase IN ('consent','official')),
 expires INTEGER NOT NULL) STRICT;`);
 const stmt=q=>db.prepare(q);
 async function owner(context,expected){
  const x=await verifyCentralOwner(context);
  // Telegram OIDC subject alone is insufficient. A trusted server must resolve
  // numeric MTProto user ID and confirm same-account verified ownership.
  if(!x||x.ownerOnly!==true||!uid(x.subject)||!tg(x.telegramId)||!opaque(x.sessionBinding)||expected&&(x.subject!==expected.subject||x.telegramId!==expected.telegram_id||!eq(x.sessionBinding,expected.binding)))reject();
  return {subject:x.subject,telegramId:x.telegramId,sessionBinding:x.sessionBinding};
 }
 async function begin(input){
  strict(input,['requested','context']);if(input.requested!==true)return {kind:'skipped'};
  const x=await owner(input.context);
  const existing=await checkOwnerOnlyExisting(x);
  if(existing===true)return {kind:'already-connected'};
  if(existing!==false)reject();
  stmt('DELETE FROM owner_consent WHERE expires<=?').run(now());
  if(stmt('SELECT count(*) AS n FROM owner_consent').get().n>=500)reject();
  const transaction=rand();stmt('INSERT INTO owner_consent VALUES(?,?,?,?,?,?)').run(hash(transaction),x.subject,x.telegramId,x.sessionBinding,'consent',now()+120000);
  return {kind:'awaiting-explicit-owner-consent',transaction};
 }
 async function advance(input){
  strict(input,['transaction','context','ownerApproved']);if(!opaque(input.transaction))reject();
  const key=hash(input.transaction),r=stmt('SELECT * FROM owner_consent WHERE key=?').get(key);
  if(!r||r.phase!=='consent'||r.expires<=now())reject();await owner(input.context,r);
  if(input.ownerApproved!==true){
   if(!stmt("DELETE FROM owner_consent WHERE key=? AND phase='consent' AND expires>? RETURNING key").get(key,now()))reject();return {kind:'cancelled'};
  }
  if(!stmt("UPDATE owner_consent SET phase='official' WHERE key=? AND phase='consent' AND expires>? RETURNING key").get(key,now()))reject();
  // This is not Telegram authorization. The official owner action must still occur.
  return {kind:'awaiting-official-owner-result'};
 }
 async function finish(input){
  strict(input,['transaction','context','serviceContext','officialResult']);
  if(!opaque(input.transaction)||!await verifyPrivateService(input.serviceContext))reject();
  const key=hash(input.transaction),r=stmt('SELECT * FROM owner_consent WHERE key=?').get(key);
  if(!r||r.phase!=='official'||r.expires<=now())reject();const x=await owner(input.context,r);
  const result=await verifyOfficialOwnerResult(input.officialResult,{transaction:input.transaction,identity:x});
  // Trusted result must affirm an independently granted, owner-only connection
  // persisted by the official service. No link, sharing, or grant creation here.
  if(!result||result.authorized!==true||result.ownerOnly!==true||result.subject!==x.subject||result.telegramId!==x.telegramId||!eq(result.sessionBinding,x.sessionBinding)||result.transaction!==input.transaction||!await checkOwnerOnlyExisting(x))reject();
  if(!stmt("DELETE FROM owner_consent WHERE key=? AND phase='official' AND expires>? RETURNING key").get(key,now()))reject();
  return {kind:'connected'};
 }
 return Object.freeze({begin,advance,finish,close:()=>db.close()});
}
