/** Draft central-to-Shellagram private owner consent client.
 * Separate signing key/audience from general identity assertions. Only private
 * server transport and live verified owner mapping, never browser auth tokens.
 */
import {SignJWT} from 'jose';
import {randomBytes} from 'node:crypto';
const opaque=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{43}$/.test(x);
const uid=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
const tg=x=>typeof x==='string'&&/^\d{1,24}$/.test(x);
const reject=()=>{throw Error('Owner consent service rejected');};
const paths={start:'start',status:'status',cancel:'cancel',ownerStatus:'owner-status'};
export function createPrivateOwnerConsentClient({serviceOrigin,issuer,signingKey,keyId,verifyLiveOwner,serviceHeaders,fetcher=fetch,allowLoopbackFixture=false,now=Date.now}){
 const u=new URL(serviceOrigin),loopback=allowLoopbackFixture&&u.protocol==='http:'&&u.hostname==='127.0.0.1';
 if(u.origin!==serviceOrigin||(!loopback&&u.protocol!=='https:')||!issuer||!signingKey||!keyId||typeof verifyLiveOwner!=='function'||typeof serviceHeaders!=='function')reject();
 async function request(op,{context,flowId,ownerApproved}){
  if(!paths[op]||op==='start'&&ownerApproved!==true||['status','cancel'].includes(op)&&!opaque(flowId))reject();
  const owner=await verifyLiveOwner(context);
  if(!owner||owner.ownerOnly!==true||!uid(owner.uid)||!tg(owner.telegramId)||!opaque(owner.binding))reject();
  const at=Math.floor(now()/1000),assertion=await new SignJWT({sid:owner.binding,telegram_id:owner.telegramId,op,...(op==='start'?{approved:true}:{}),...(flowId?{flow_id:flowId}:{})})
    .setProtectedHeader({alg:'ES256',kid:keyId,typ:'somniel-owner-consent+jwt'}).setIssuer(issuer).setAudience('shellagram-owner-consent').setSubject(owner.uid).setIssuedAt(at).setExpirationTime(at+60).setJti(randomBytes(32).toString('base64url')).sign(signingKey);
  const url=serviceOrigin+'/private/owner-consent/'+paths[op],headers=await serviceHeaders();
  const res=await fetcher(url,{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({assertion,...(flowId?{flowId}:{})}),redirect:'error',cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(10000)});
  if(!res.ok||res.url&&res.url!==url)reject();
  const chunks=[];let n=0;for await(const c of res.body){n+=c.length;if(n>510000)reject();chunks.push(Buffer.from(c));}const v=JSON.parse(Buffer.concat(chunks).toString());
  if(op==='ownerStatus'){if(Object.keys(v).length!==1||typeof v.connected!=='boolean')reject();return {connected:v.connected};}
  if(!['pending','qr','connected','already-connected','cancelled','failed','password-required'].includes(v.state)||Object.keys(v).some(k=>!['state','flowId','expiresAt','qrDataUrl','message'].includes(k)))reject();
  if(v.flowId!==undefined&&!opaque(v.flowId)||v.expiresAt!==undefined&&!Number.isFinite(v.expiresAt)||v.qrDataUrl!==undefined&&(v.state!=='qr'||typeof v.qrDataUrl!=='string'||!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(v.qrDataUrl)||v.qrDataUrl.length>500000))reject();
  if(flowId&&v.flowId!==undefined&&flowId!==v.flowId)reject();
  return {state:v.state,...(v.flowId?{flowId:v.flowId}:{}),...(v.expiresAt?{expiresAt:v.expiresAt}:{}),...(v.qrDataUrl?{qrDataUrl:v.qrDataUrl}:{}),...(v.state==='password-required'?{message:'Additional official verification is needed; not collected by this service.'}:{})};
 }
 return Object.freeze({start:x=>request('start',x),status:x=>request('status',x),cancel:x=>request('cancel',x),ownerStatus:x=>request('ownerStatus',x)});
}
