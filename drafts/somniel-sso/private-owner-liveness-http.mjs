/** Private boolean-only verified owner liveness endpoint. */
const uid=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
const opaque=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{43}$/.test(x);
const tg=x=>typeof x==='string'&&/^\d{1,24}$/.test(x);
const reply=(r,status,v)=>{r.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});r.end(JSON.stringify(v));};
export function createOwnerLivenessHandler({authenticatePrivateService,verifyLiveOwner}){
 if(typeof authenticatePrivateService!=='function'||typeof verifyLiveOwner!=='function')throw Error('Private authority required');
 return async(req,res)=>{
  try{
   if(req.method!=='POST'||req.url!=='/private/session-owner/check'||!await authenticatePrivateService(req)||req.headers['content-type']?.split(';')[0]!=='application/json')return reply(res,403,{live:false});
   let size=0;const chunks=[];for await(const c of req){size+=c.length;if(size>2048)throw Error('Body limit');chunks.push(c);}
   const v=JSON.parse(Buffer.concat(chunks).toString());
   if(!v||Object.keys(v).length!==3||!uid(v.uid)||!tg(v.telegramId)||!opaque(v.binding))return reply(res,403,{live:false});
   const live=await verifyLiveOwner(v);return reply(res,200,{live:!!(live&&live.ownerOnly===true&&live.uid===v.uid&&live.telegramId===v.telegramId&&live.binding===v.binding)});
  }catch{return reply(res,403,{live:false});}
 };
}
