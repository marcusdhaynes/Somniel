/** Draft direct Supabase identity-provider PKCE adapter.
 * This is normal existing Supabase Auth (not enabling its OAuth client server).
 * No service role key, no refresh-token persistence or app token forwarding.
 * Requires verified asymmetric issuer and an authoritative central session
 * registrar whose opaque references support per-session revocation.
 */
import {DatabaseSync} from 'node:sqlite';
import {randomBytes,createHash} from 'node:crypto';
import {createLocalJWKSet,jwtVerify} from 'jose';
const rand=()=>randomBytes(32).toString('base64url'),hash=x=>createHash('sha256').update(x).digest('base64url');
const valid=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{43}$/.test(x);
const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
const reject=()=>{throw Error('Identity provider rejected');};
const exact=(url,loopback)=>{const u=new URL(url);if((u.protocol!=='https:'&&!(loopback&&u.protocol==='http:'&&['127.0.0.1','localhost'].includes(u.hostname)))||u.username||u.password||u.search||u.hash||u.href!==url)reject();return u;};
async function json(fetcher,url,opts){
 const r=await fetcher(url,{...opts,redirect:'error',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(10000)});
 if(!r.ok||r.url&&r.url!==url)reject();
 const len=Number(r.headers.get('content-length')||0);if(len>100000)reject();
 const chunks=[];let size=0;for await(const chunk of r.body){size+=chunk.length;if(size>100000)reject();chunks.push(Buffer.from(chunk));}
 return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
export async function verifySupabaseSession({issuer,publishableKey,accessToken,fetcher=fetch,allowLoopbackFixture=false,now=Date.now}){
 const u=exact(issuer,allowLoopbackFixture);if(!u.pathname.endsWith('/auth/v1')||typeof accessToken!=='string'||accessToken.length>16000||typeof publishableKey!=='string'||!publishableKey)reject();
 const jwks=await json(fetcher,issuer+'/.well-known/jwks.json',{method:'GET'});
 if(!Array.isArray(jwks.keys)||jwks.keys.length>20)reject();
 const {payload,protectedHeader}=await jwtVerify(accessToken,createLocalJWKSet(jwks),{issuer,audience:'authenticated',algorithms:['ES256','RS256'],requiredClaims:['sub','iat','exp','session_id'],currentDate:new Date(now())});
 if(!protectedHeader.kid||!uuid(payload.sub)||!uuid(payload.session_id)||payload.role!=='authenticated'||payload.is_anonymous===true||payload.client_id!=null)reject();
 const user=await json(fetcher,issuer+'/user',{method:'GET',headers:{apikey:publishableKey,Authorization:'Bearer '+accessToken}});
 if(user.id!==payload.sub||user.is_anonymous===true)reject();
 // Strip metadata and tokens; only verified subject and server-side session reference.
 const candidates=(Array.isArray(user.identities)?user.identities:[]).filter(x=>x?.provider==='telegram'||x?.provider==='custom:telegram');
 let telegramId;
 if(candidates.length===1){const x=candidates[0],d=x.identity_data;
   const explicitId=typeof d?.id==='string'?d.id:Number.isSafeInteger(d?.id)&&d.id>0?String(d.id):null;
   if(d&&typeof d==='object'&&explicitId&&/^[1-9]\d{0,23}$/.test(explicitId)&&
      (x.provider==='telegram'||typeof d.sub==='string'&&d.sub&&String(x.provider_id)===d.sub))telegramId=explicitId;
 }
 return Object.freeze({subject:user.id,providerSessionId:payload.session_id,providerExpiresAt:payload.exp*1000,...(telegramId?{telegramId}:{})});
}
export function openSupabaseDirectIdentityAdapter({filename,issuer,publishableKey,provider,callback,registerVerifiedSession,fetcher=fetch,now=Date.now,allowLoopbackFixture=false,serverRefreshAuthority=false}){
 const u=exact(issuer,allowLoopbackFixture),cb=exact(callback,allowLoopbackFixture);
 if(!u.pathname.endsWith('/auth/v1')||!filename||!publishableKey||typeof registerVerifiedSession!=='function'||!['google','apple','github','azure','custom:telegram','custom:fixture'].includes(provider)||(!allowLoopbackFixture&&provider==='custom:fixture'))reject();
 const db=new DatabaseSync(filename);db.exec(`PRAGMA busy_timeout=5000; PRAGMA trusted_schema=OFF;
 CREATE TABLE IF NOT EXISTS pkce_pending(key TEXT PRIMARY KEY,browser TEXT NOT NULL,verifier TEXT NOT NULL,expires INTEGER NOT NULL) STRICT;`);
 const sql=q=>db.prepare(q);
 async function begin({state,browserBinding,callback:requestedCallback}){
  if(!valid(state)||!valid(browserBinding)||requestedCallback!==cb.href)reject();
  sql('DELETE FROM pkce_pending WHERE expires<=?').run(now());if(sql('SELECT count(*) AS n FROM pkce_pending').get().n>=500)reject();
  const verifier=rand();sql('INSERT INTO pkce_pending VALUES(?,?,?,?)').run(hash(state),hash(browserBinding),verifier,now()+120000);
  const target=new URL(issuer+'/authorize');target.searchParams.set('provider',provider);target.searchParams.set('redirect_to',cb.href);target.searchParams.set('code_challenge',hash(verifier));target.searchParams.set('code_challenge_method','s256');
  return {redirect:target.href};
 }
 async function complete({state,code,browserBinding,callback:requestedCallback}){
  if(!valid(state)||!valid(browserBinding)||requestedCallback!==cb.href||typeof code!=='string'||!code||code.length>4096)reject();
  // Direct Supabase callback returns code. Internal state and browser binding
  // remain server-side, and the verifier is released exactly once.
  const r=sql('DELETE FROM pkce_pending WHERE key=? AND browser=? AND expires>? RETURNING verifier').get(hash(state),hash(browserBinding),now());if(!r)reject();
  const tokens=await json(fetcher,issuer+'/token?grant_type=pkce',{method:'POST',headers:{apikey:publishableKey,'Content-Type':'application/json'},body:JSON.stringify({auth_code:code,code_verifier:r.verifier})});
  const verified=await verifySupabaseSession({issuer,publishableKey,accessToken:tokens.access_token,fetcher,now,allowLoopbackFixture});
  const context=await registerVerifiedSession(verified,...(serverRefreshAuthority?[{refreshToken:tokens.refresh_token}]:[]));
  if(!context)reject();return context; // opaque server-only context; no raw tokens
 }
 return Object.freeze({authorizeEndpoint:issuer+'/authorize',callbackReturnsState:false,begin,complete,close:()=>db.close()});
}
