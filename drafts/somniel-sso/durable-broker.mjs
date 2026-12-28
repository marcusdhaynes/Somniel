/** Draft identity-only first-party broker service core.
 * Provider authentication, authoritative revocation, production transport and
 * key custody must be supplied by reviewed private service adapters.
 * No messaging authorization, provider tokens, account enumeration or share grants.
 */
import {DatabaseSync} from 'node:sqlite';
import {randomBytes,createHash,timingSafeEqual} from 'node:crypto';
import {SignJWT,jwtVerify} from 'jose';
const rand=()=>randomBytes(32).toString('base64url'),hash=x=>createHash('sha256').update(x).digest('base64url');
const valid=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{43}$/.test(x);
const eq=(a,b)=>valid(a)&&valid(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
const reject=()=>{throw Error('Identity transaction rejected');};
const https=s=>{const u=new URL(s);if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||u.href!==s)reject();return u;};
const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
const clientName=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(x);
const tx=(db,fn)=>{db.exec('BEGIN IMMEDIATE');try{const result=fn();db.exec('COMMIT');return result;}catch(e){db.exec('ROLLBACK');throw e;}};
export function openDurableBroker({filename,issuer,clients,signingKey,keyId,verifyProviderSession,authenticateClient,verifyLiveSession,now=Date.now,maxPending=1000}){
 if(!filename||!signingKey||!clientName(keyId)||![verifyProviderSession,authenticateClient,verifyLiveSession].every(f=>typeof f==='function'))reject();
 https(issuer);const registry=new Map(Object.entries(clients));
 for(const [id,c] of registry)if(!clientName(id)||!c||https(c.callback).origin!==c.origin)reject();
 const db=new DatabaseSync(filename);
 db.exec(`PRAGMA busy_timeout=5000; PRAGMA trusted_schema=OFF;
 CREATE TABLE IF NOT EXISTS sso_requests(
 key TEXT PRIMARY KEY, client TEXT NOT NULL, callback TEXT NOT NULL, state TEXT NOT NULL,
 nonce TEXT NOT NULL, challenge TEXT NOT NULL, browser_hash TEXT NOT NULL, expires INTEGER NOT NULL
 ) STRICT;
 CREATE TABLE IF NOT EXISTS sso_codes(
 key TEXT PRIMARY KEY, client TEXT NOT NULL, callback TEXT NOT NULL, nonce TEXT NOT NULL,
 challenge TEXT NOT NULL, subject TEXT NOT NULL, binding TEXT NOT NULL, expires INTEGER NOT NULL
 ) STRICT;
 CREATE INDEX IF NOT EXISTS sso_request_expiry ON sso_requests(expires);
 CREATE INDEX IF NOT EXISTS sso_code_expiry ON sso_codes(expires);
 CREATE TABLE IF NOT EXISTS sso_app_grants(client TEXT NOT NULL,subject TEXT NOT NULL,binding TEXT NOT NULL,expires INTEGER NOT NULL,PRIMARY KEY(client,subject,binding)) STRICT;`);
 const stmt=q=>db.prepare(q);
 const exact=(id,callback)=>{if(!registry.has(id)||registry.get(id).callback!==callback)reject();};
 const cap=(table)=>{if(!['sso_requests','sso_codes'].includes(table))reject();stmt('DELETE FROM '+table+' WHERE expires<=?').run(now());if(stmt('SELECT count(*) AS n FROM '+table).get().n>=maxPending)reject();};
 function begin({clientId,callback,state,nonce,challenge,browserBinding}){
  exact(clientId,callback);if(![state,nonce,challenge,browserBinding].every(valid))reject();
  return tx(db,()=>{cap('sso_requests');const token=rand();stmt('INSERT INTO sso_requests VALUES(?,?,?,?,?,?,?,?)').run(hash(token),clientId,callback,state,nonce,challenge,hash(browserBinding),now()+120000);return token;});
 }
 async function authorize({transaction,browserBinding,providerContext}){
  if(!valid(transaction)||!valid(browserBinding))reject();
  const key=hash(transaction),r=stmt('SELECT * FROM sso_requests WHERE key=?').get(key);
  if(!r||r.expires<=now()||!eq(r.browser_hash,hash(browserBinding)))reject();
  exact(r.client,r.callback);
  const id=await verifyProviderSession(providerContext);
  // Binding is an opaque broker-side session identifier, NOT an upstream credential.
  if(!id||!uuid(id.sub)||!valid(id.sessionBinding)||!await verifyLiveSession(id))reject();
  return tx(db,()=>{
   cap('sso_codes');
   const consumed=stmt('DELETE FROM sso_requests WHERE key=? AND expires>? RETURNING *').get(key,now());
   if(!consumed||!eq(consumed.browser_hash,hash(browserBinding)))reject();
   const code=rand();stmt('INSERT INTO sso_codes VALUES(?,?,?,?,?,?,?,?)').run(hash(code),r.client,r.callback,r.nonce,r.challenge,id.sub,id.sessionBinding,now()+30000);
   const u=new URL(r.callback);u.searchParams.set('code',code);u.searchParams.set('state',r.state);return u.href;
  });
 }
 async function exchange({clientId,callback,code,verifier,clientContext}){
  exact(clientId,callback);if(!valid(code)||!valid(verifier)||!await authenticateClient(clientId,clientContext))reject();
  const key=hash(code),r=stmt('SELECT * FROM sso_codes WHERE key=?').get(key);
  if(!r||r.expires<=now()||r.client!==clientId||r.callback!==callback||!eq(r.challenge,hash(verifier)))reject();
  if(!await verifyLiveSession({sub:r.subject,sessionBinding:r.binding}))reject();
  const consumed=tx(db,()=>stmt('DELETE FROM sso_codes WHERE key=? AND expires>? RETURNING *').get(key,now()));
  if(!consumed)reject();
  const at=Math.floor(now()/1000);
  // Issued only to authenticated app server. No access/refresh token from upstream.
  const assertion=await new SignJWT({nonce:r.nonce,sid:r.binding,purpose:'identity-only'})
   .setProtectedHeader({alg:'ES256',kid:keyId,typ:'somniel-identity+jwt'})
   .setIssuer(issuer).setAudience(clientId).setSubject(r.subject).setIssuedAt(at).setNotBefore(at).setExpirationTime(at+60).setJti(rand()).sign(signingKey);
  stmt('DELETE FROM sso_app_grants WHERE expires<=?').run(now());
  if(stmt('SELECT count(*) n FROM sso_app_grants').get().n>=maxPending)reject();
  stmt('INSERT INTO sso_app_grants VALUES(?,?,?,?) ON CONFLICT(client,subject,binding) DO UPDATE SET expires=excluded.expires').run(clientId,r.subject,r.binding,now()+300000);
  return assertion;
 }
 async function verifyAppGrant({clientId,subject,sessionBinding,clientContext}){
  if(!registry.has(clientId)||!uuid(subject)||!valid(sessionBinding)||!await authenticateClient(clientId,clientContext))return false;
  const grant=stmt('SELECT expires FROM sso_app_grants WHERE client=? AND subject=? AND binding=?').get(clientId,subject,sessionBinding);
  return !!grant&&grant.expires>now()&&await verifyLiveSession({sub:subject,sessionBinding})===true;
 }
 return Object.freeze({begin,authorize,exchange,verifyAppGrant,close:()=>db.close()});
}
export async function verifyIdentityAssertion({assertion,issuer,clientId,nonce,verificationKey,keyId,now=Date.now}){
 if(typeof assertion!=='string'||assertion.length>4096||!valid(nonce)||!clientName(clientId)||!clientName(keyId)||!verificationKey)reject();
 const {payload,protectedHeader}=await jwtVerify(assertion,verificationKey,{issuer,audience:clientId,algorithms:['ES256'],typ:'somniel-identity+jwt',requiredClaims:['sub','iat','nbf','exp','jti','nonce','sid','purpose'],maxTokenAge:'60s',currentDate:new Date(now())});
 if(protectedHeader.kid!==keyId||payload.aud!==clientId||payload.purpose!=='identity-only'||!eq(payload.nonce,nonce)||!uuid(payload.sub)||!valid(payload.sid)||!valid(payload.jti)||payload.exp-payload.iat!==60||Object.keys(payload).some(k=>!['iss','aud','sub','iat','nbf','exp','jti','nonce','sid','purpose'].includes(k)))reject();
 return Object.freeze({subject:payload.sub,sessionBinding:payload.sid,expiresAt:payload.exp*1000,jti:payload.jti});
}
