/** Private HTTPS requests only to an exact configured origin. No redirects. */
import {request} from 'node:https';
import {checkServerIdentity} from 'node:tls';
export function createPrivateMtlsFetch({origin,ca,cert,key,serverFingerprint}){
 const target=new URL(origin);if(target.origin!==origin||target.protocol!=='https:'||!ca||!cert||!key||!/^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(serverFingerprint||''))throw Error('Exact mTLS origin required');
 return (url,options={})=>new Promise((resolve,reject)=>{
  const u=new URL(url);if(u.origin!==origin||u.username||u.password||u.hash||options.method!=='POST')return reject(Error('Private target rejected'));
  const q=request(u,{method:'POST',headers:options.headers,ca,cert,key,rejectUnauthorized:true,minVersion:'TLSv1.3',checkServerIdentity:(host,peer)=>checkServerIdentity(host,peer)|| (peer.fingerprint256===serverFingerprint?undefined:Error('Private peer certificate mismatch'))},r=>{
   if(r.statusCode>=300&&r.statusCode<400){r.destroy();return reject(Error('Redirect rejected'));}
   const chunks=[];let n=0;r.on('data',c=>{n+=c.length;if(n>510000){r.destroy();reject(Error('Body limit'));}else chunks.push(c);});
   r.on('error',reject);r.on('end',()=>resolve(new Response(Buffer.concat(chunks),{status:r.statusCode,headers:r.headers})));
  });
  q.setTimeout(10000,()=>q.destroy(Error('Private timeout')));q.on('error',reject);if(options.signal){if(options.signal.aborted)q.destroy(Error('Cancelled'));else options.signal.addEventListener('abort',()=>q.destroy(Error('Cancelled')),{once:true});}q.end(options.body);
 });
}
