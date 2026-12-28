/**
 * Isolated flow-state contract ONLY. This does not call Telegram or implement
 * pairing. The trusted backend supplies current verified identity + live grant
 * status and result after official owner authorization; no browser claims.
 */
import {randomBytes,createHash} from 'node:crypto';
const token=()=>randomBytes(32).toString('base64url'),hash=x=>createHash('sha256').update(x).digest('base64url');
const valid=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{43}$/.test(x);
const reject=()=>{throw new Error('Consent transaction rejected');};
export function createConsentContract({clients,verifyIdentity,checkExistingConsent,verifyOfficialResult,now=Date.now}){
 if(![verifyIdentity,checkExistingConsent,verifyOfficialResult].every(x=>typeof x==='function'))reject();
 const states=new Map();
 const registry=new Map(Object.entries(clients)); // exact trusted deployment registry, not request-supplied redirects
 const verifyCurrent=async(context,expected)=>{
  const id=await verifyIdentity(context);if(!id||!id.sub||!id.telegramId||!id.sessionBinding||
    expected&&(id.sub!==expected.sub||id.telegramId!==expected.telegramId||id.sessionBinding!==expected.sessionBinding))reject();
  return {sub:id.sub,telegramId:id.telegramId,sessionBinding:id.sessionBinding};
 };
 async function begin({clientId,callback,requested,context}){
   if(requested!==true)return {kind:'skipped'}; // no identity, Telegram, or consent activity when unchecked
   const registered=registry.get(clientId);
   if(!registered||registered!==callback||!callback.startsWith('https://'))reject();
   const id=await verifyCurrent(context);
   const existing=await checkExistingConsent(id);
   if(existing===true)return {kind:'already-connected',callback:registered};
   // No Telegram pairing starts here. UI must render separate explicit consent first.
   const transaction=token();states.set(hash(transaction),{id,callback:registered,clientId,phase:'awaiting-owner-consent',expires:now()+120000});
   return {kind:'awaiting-owner-consent',transaction};
 }
 async function advance({transaction,context,ownerApproved}){
   if(!valid(transaction))reject();const t=states.get(hash(transaction));
   if(!t||t.expires<=now()||t.phase!=='awaiting-owner-consent')reject();
   await verifyCurrent(context,t.id);
   if(ownerApproved!==true){states.delete(hash(transaction));return {kind:'cancelled',callback:t.callback};}
   t.phase='awaiting-official-result';return {kind:'awaiting-official-result'};
 }
 async function finish({transaction,context,privateServiceResult}){
   if(!valid(transaction))reject();const key=hash(transaction),t=states.get(key);
   if(!t||t.expires<=now()||t.phase!=='awaiting-official-result')reject();
   await verifyCurrent(context,t.id);
   // Only trusted, separately authenticated private backend result verifier.
   // No raw Telegram session, grants, codes, or messages are returned or accepted.
   const result=await verifyOfficialResult(privateServiceResult,{transaction,identity:t.id});
   if(!result||result.authorized!==true||result.sub!==t.id.sub||result.telegramId!==t.id.telegramId||result.sessionBinding!==t.id.sessionBinding)reject();
   // Recheck to prevent races or mismatched account binding; production requires atomic durable store.
   if(states.get(key)!==t||t.phase!=='awaiting-official-result'||t.expires<=now())reject();
   states.delete(key);return {kind:'connected',callback:t.callback};
 }
 return Object.freeze({begin,advance,finish});
}
