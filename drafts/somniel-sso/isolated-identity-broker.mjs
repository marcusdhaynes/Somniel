/** Isolated identity-only proof. Synthetic fixtures only; no production routes.
 * An existing trusted provider verifies identity behind the dedicated broker.
 * A reviewed durable atomic store and maintained authorization-server package
 * are mandatory for real deployment. No Telegram message authorization here.
 */
import {randomBytes,createHash,timingSafeEqual} from 'node:crypto';
const opaque=()=>randomBytes(32).toString('base64url');
const digest=s=>createHash('sha256').update(s).digest('base64url');
const valid=s=>typeof s==='string'&&/^[A-Za-z0-9_-]{43}$/.test(s);
const equal=(a,b)=>valid(a)&&valid(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
const reject=()=>{throw Error('Identity handoff rejected');};
const safeUrl=s=>{const u=new URL(s);if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||u.href!==s)reject();return u;};
export function createIsolatedIdentityBroker({issuer,clients,verifyProviderSession,authenticateClient,verifyLiveSession,now=Date.now,maxEntries=500}){
 safeUrl(issuer);
 if(![verifyProviderSession,authenticateClient,verifyLiveSession].every(x=>typeof x==='function'))reject();
 const registry=new Map(Object.entries(clients));
 for(const [id,c] of registry){if(!id||!c||safeUrl(c.callback).origin!==c.origin)reject();}
 const requests=new Map(),codes=new Map();
 const prune=map=>{for(const [k,v] of map)if(v.expires<=now())map.delete(k);};
 const exact=(clientId,callback)=>{const c=registry.get(clientId);if(!c||c.callback!==callback)reject();return c;};
 async function request({clientId,callback,state,challenge,browserBinding}){
  exact(clientId,callback);
  if(![state,challenge,browserBinding].every(valid))reject();
  prune(requests);if(requests.size>=maxEntries)reject();
  const tx=opaque();requests.set(digest(tx),{clientId,callback,state,challenge,browserBinding:digest(browserBinding),expires:now()+120000});
  return tx;
 }
 async function authorize({transaction,browserBinding,providerContext}){
  if(!valid(transaction)||!valid(browserBinding))reject();
  const key=digest(transaction),r=requests.get(key);
  if(!r||r.expires<=now()||!equal(r.browserBinding,digest(browserBinding)))reject();
  const id=await verifyProviderSession(providerContext);
  if(!id||typeof id.sub!=='string'||!id.sub||typeof id.sessionBinding!=='string'||!id.sessionBinding||!await verifyLiveSession(id))reject();
  if(requests.get(key)!==r||r.expires<=now())reject();requests.delete(key);
  prune(codes);if(codes.size>=maxEntries)reject();
  const code=opaque();codes.set(digest(code),{...r,id:{sub:id.sub,sessionBinding:id.sessionBinding},expires:now()+30000});
  const u=new URL(r.callback);u.searchParams.set('code',code);u.searchParams.set('state',r.state);
  return u.href;
 }
 async function exchange({clientId,callback,code,verifier,clientContext}){
  exact(clientId,callback);if(!valid(code)||!valid(verifier)||!await authenticateClient(clientId,clientContext))reject();
  const key=digest(code),r=codes.get(key);
  if(!r||r.expires<=now()||r.clientId!==clientId||r.callback!==callback||!equal(r.challenge,digest(verifier)))reject();
  if(!await verifyLiveSession(r.id)||codes.get(key)!==r||r.expires<=now())reject();
  codes.delete(key);
  return Object.freeze({issuer,audience:clientId,subject:r.id.sub,sessionBinding:r.id.sessionBinding,expiresAt:now()+300000});
 }
 return Object.freeze({request,authorize,exchange});
}
