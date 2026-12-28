/** Isolated first-party identity broker HTTP service draft.
 * No live configuration or provider credentials are included.
 * Requires a trusted central auth adapter AND authoritative per-session check.
 * The messaging consent interface stays disabled here until official owner
 * authorization is separately qualified. Never activates legacy sharing.
 */
import {DatabaseSync} from 'node:sqlite';
import {randomBytes,createHash,timingSafeEqual} from 'node:crypto';
const random=()=>randomBytes(32).toString('base64url'),hash=x=>createHash('sha256').update(x).digest('base64url');
const opaque=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{43}$/.test(x),equal=(a,b)=>opaque(a)&&opaque(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
const reject=()=>{throw Error('Rejected');};
const safeHeaders={'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"};
function reply(res,status,data){res.writeHead(status,{...safeHeaders,'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(data));}
async function read(req,encoding){
 if(req.headers['content-type']?.split(';')[0]!==encoding)reject();
 let size=0;const chunks=[];for await(const chunk of req){size+=chunk.length;if(size>8192)reject();chunks.push(chunk);}
 const text=Buffer.concat(chunks).toString();if(encoding==='application/json'){const x=JSON.parse(text);if(!x||typeof x!=='object'||Array.isArray(x))reject();return x;}
 return new URLSearchParams(text);
}
function fields(x,allowed){if(Object.keys(x).some(k=>!allowed.includes(k)))reject();}
const cookieName='__Host-sso-broker-flow';
const cookieValue=req=>{const f=String(req.headers.cookie||'').split(';').map(x=>x.trim()).filter(x=>x.startsWith(cookieName+'='));const v=f.length===1?f[0].slice(cookieName.length+1):null;return opaque(v)?v:null;};
export function openBrokerHttpService({filename,origin,clients,broker,authenticateClient,centralAuthentication,ownerConsent=null,checkAppOwnerStatus=null,now=Date.now,allowLoopbackHttpFixture=false,allowIsolatedOwnerPilot=false}){
 const host=new URL(origin),loopback=allowLoopbackHttpFixture===true&&host.protocol==='http:'&&host.hostname==='127.0.0.1';
 if(host.origin!==origin||(!loopback&&host.protocol!=='https:')||!filename||!broker||typeof authenticateClient!=='function'||typeof centralAuthentication?.begin!=='function'||typeof centralAuthentication?.complete!=='function')reject();
 const registry=new Map(Object.entries(clients));
 // Deliberately fixture-only until deployment review qualifies real official owner consent.
 const scopedPilot=allowIsolatedOwnerPilot===true&&origin==='https://login-sso-test.somniel.com'&&Object.keys(clients).length===1&&clients['shellagram-pilot']?.origin==='https://shellagram-sso-test.somniel.com'&&clients['shellagram-pilot']?.callback==='https://shellagram-sso-test.somniel.com/sso/callback';
 if(ownerConsent&&(!(allowLoopbackHttpFixture||scopedPilot)||!['ownerStatus','start','status','cancel'].every(k=>typeof ownerConsent[k]==='function')))reject();
 for(const [client,c] of registry){const u=new URL(c.callback);if(!client||u.protocol!=='https:'||u.origin!==c.origin||u.search||u.hash||u.username||u.password)reject();}
 const db=new DatabaseSync(filename);db.exec(`PRAGMA busy_timeout=5000; PRAGMA trusted_schema=OFF;
 CREATE TABLE IF NOT EXISTS sso_launch(
 key TEXT PRIMARY KEY, app TEXT NOT NULL, callback TEXT NOT NULL,
 state TEXT NOT NULL, nonce TEXT NOT NULL, challenge TEXT NOT NULL, expires INTEGER NOT NULL) STRICT;
 CREATE TABLE IF NOT EXISTS sso_browser(
 key TEXT PRIMARY KEY, transaction_key TEXT NOT NULL, csrf TEXT NOT NULL,
 provider_state TEXT, phase TEXT NOT NULL CHECK(phase IN ('login','pending')),expires INTEGER NOT NULL,intent INTEGER NOT NULL DEFAULT 0) STRICT;
 CREATE TABLE IF NOT EXISTS sso_owner_flow(key TEXT PRIMARY KEY, transaction_key TEXT NOT NULL, context TEXT NOT NULL, csrf TEXT NOT NULL, phase TEXT NOT NULL CHECK(phase IN ('consent','starting','official')),owner_flow TEXT,expires INTEGER NOT NULL) STRICT;`);
 const sql=q=>db.prepare(q);
 const exact=(client,callback)=>registry.get(client)?.callback===callback;
 const cap=(table)=>{if(!['sso_launch','sso_browser','sso_owner_flow'].includes(table))reject();sql('DELETE FROM '+table+' WHERE expires<=?').run(now());if(sql('SELECT count(*) AS n FROM '+table).get().n>=500)reject();};
 const redirect=(res,location,cookie)=>{res.writeHead(303,{...safeHeaders,Location:location,...(cookie?{'Set-Cookie':cookie}:{})});res.end();};
 const clearCookie=cookieName+'=; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=0';
 const allowedForms=[new URL(centralAuthentication.authorizeEndpoint).origin,...[...registry.values()].map(x=>x.origin)].join(' ');
 const htmlHeaders={...safeHeaders,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; img-src data:; form-action 'self' "+allowedForms+"; frame-ancestors 'none'; base-uri 'none'"};
 async function finish(res,r,browser,providerContext,notConnected=false){
  const target=await broker.authorize({transaction:r.transaction_key,browserBinding:browser,providerContext});
  const out=new URL(target),registered=[...registry.values()].some(c=>new URL(c.callback).origin+new URL(c.callback).pathname===out.origin+out.pathname);
  if(!registered||out.searchParams.size!==2||!opaque(out.searchParams.get('code'))||!opaque(out.searchParams.get('state')))reject();
  if(notConnected){
   // Identity sign-in may continue, but the optional messaging connection did
   // not occur. The exact registered app return is still one-time and bound.
   const href=out.href.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
   res.writeHead(200,{...htmlHeaders,'Set-Cookie':clearCookie});
   res.end('<!doctype html><html lang="en"><meta charset="utf-8"><title>Shellagram not connected</title><meta http-equiv="refresh" content="3;url='+href+'"><h1>Shellagram not connected</h1><p>We could not verify the matching Telegram account or complete its owner authorization. Your normal Somniel sign-in can continue. Returning to the app.</p><a href="'+href+'">Continue to app</a></html>');return;
  }
  return redirect(res,out.href,clearCookie);
 }
 function consentPage(res,r,body,allowApprove=false,poll=false){
  res.writeHead(200,htmlHeaders);
  res.end('<!doctype html><html lang="en"><meta charset="utf-8"><title>Shellagram owner consent</title>'+(poll?'<meta http-equiv="refresh" content="1;url=/sso/owner/status">':'')+'<h1>Connect Shellagram</h1><p>This separate authorization is for your own Telegram account only. It does not grant access to any other app or unauthenticated viewer.</p>'+body+'<form method="post" action="/sso/owner"><input type="hidden" name="csrf" value="'+r.csrf+'">'+(allowApprove?'<button name="action" value="approve">Continue to official Telegram approval</button>':'')+'<button name="action" value="cancel">Continue without connecting</button></form></html>');
 }
 function consumeOwner(r){if(!sql('DELETE FROM sso_owner_flow WHERE key=? AND expires>? RETURNING key').get(r.key,now()))reject();}
 const validUrl=(url,base)=>{const a=new URL(url),b=new URL(base);if(a.origin!==b.origin||a.pathname!==b.pathname||a.username||a.password||a.hash)reject();return a.href;};
 async function handler(req,res){
  try{
   const u=new URL(req.url,origin),path=u.pathname;
   if(u.origin!==origin||req.headers.host!==host.host)reject();
   if(req.method==='POST'&&path==='/internal/launch'){
    const v=await read(req,'application/json');fields(v,['clientId','callback','state','nonce','challenge']);
    if(!exact(v.clientId,v.callback)||![v.state,v.nonce,v.challenge].every(opaque)||!await authenticateClient(v.clientId,req))reject();
    cap('sso_launch');const token=random();sql('INSERT INTO sso_launch VALUES(?,?,?,?,?,?,?)').run(hash(token),v.clientId,v.callback,v.state,v.nonce,v.challenge,now()+60000);
    return reply(res,200,{redirect:origin+'/sso/login?launch='+token});
   }
   if(req.method==='GET'&&path==='/sso/login'){
    if(u.searchParams.size!==1||u.searchParams.getAll('launch').length!==1||!opaque(u.searchParams.get('launch')))reject();
    const r=sql('DELETE FROM sso_launch WHERE key=? AND expires>? RETURNING *').get(hash(u.searchParams.get('launch')),now());if(!r||!exact(r.app,r.callback))reject();
    cap('sso_browser');const browser=random(),csrf=random();
    const transaction=broker.begin({clientId:r.app,callback:r.callback,state:r.state,nonce:r.nonce,challenge:r.challenge,browserBinding:browser});
    sql("INSERT INTO sso_browser(key,transaction_key,csrf,provider_state,phase,expires) VALUES(?,?,?,NULL,'login',?)").run(hash(browser),transaction,csrf,now()+120000);
    res.writeHead(200,{...htmlHeaders,'Set-Cookie':cookieName+'='+browser+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=120'});
    res.end('<!doctype html><html lang="en"><meta charset="utf-8"><title>Somniel identity login</title><h1>Somniel Login</h1><p>Continue to your selected identity provider. This signs in to the requesting app only.</p><form method="post" action="/sso/continue"><input type="hidden" name="csrf" value="'+csrf+'">'+(ownerConsent?'<label><input type="checkbox" name="shellagram" value="yes"> Also connect Shellagram (new Telegram access requires your approval)</label>':'')+'<button>Continue to sign in</button></form></html>');return;
   }
   const browser=cookieValue(req);
   if(req.method==='POST'&&path==='/sso/continue'){
    if(!browser||req.headers.origin!==origin)reject();
    const v=await read(req,'application/x-www-form-urlencoded');if(v.getAll('csrf').length!==1||v.getAll('shellagram').length>1||[...v.keys()].some(k=>!['csrf','shellagram'].includes(k))||v.has('shellagram')&&(!ownerConsent||v.get('shellagram')!=='yes'))reject();
    const r=sql('SELECT * FROM sso_browser WHERE key=?').get(hash(browser));
    if(!r||r.phase!=='login'||r.expires<=now()||!equal(r.csrf,v.get('csrf')))reject();
    const providerState=random(),begin=await centralAuthentication.begin({state:providerState,callback:origin+'/sso/provider/callback',browserBinding:browser});
    const target=validUrl(begin.redirect,centralAuthentication.authorizeEndpoint);
    if(!sql("UPDATE sso_browser SET phase='pending',provider_state=?,intent=? WHERE key=? AND phase='login' AND expires>? RETURNING key").get(providerState,v.get('shellagram')==='yes'?1:0,hash(browser),now()))reject();
    return redirect(res,target);
   }
   if(req.method==='GET'&&path==='/sso/provider/callback'){
    const returnsState=centralAuthentication.callbackReturnsState!==false;
    if(!browser||u.searchParams.size!==(returnsState?2:1)||u.searchParams.getAll('state').length!==(returnsState?1:0)||u.searchParams.getAll('code').length!==1||(returnsState&&!opaque(u.searchParams.get('state')))||!u.searchParams.get('code')||u.searchParams.get('code').length>4096)reject();
    // Standard direct Supabase Auth returns only code. The server's own
    // state is bound to this browser's single pending flow and consumed once;
    // the adapter must validate the browser-bound PKCE verifier.
    const r=returnsState?sql("DELETE FROM sso_browser WHERE key=? AND phase='pending' AND provider_state=? AND expires>? RETURNING *").get(hash(browser),u.searchParams.get('state'),now()):sql("DELETE FROM sso_browser WHERE key=? AND phase='pending' AND expires>? RETURNING *").get(hash(browser),now());if(!r||!opaque(r.provider_state))reject();
    // Trusted adapter owns upstream PKCE validation and authenticated account
    // verification; returned context remains in this server process.
    const providerContext=await centralAuthentication.complete({state:r.provider_state,code:u.searchParams.get('code'),browserBinding:browser,callback:origin+'/sso/provider/callback'});
    if(!r.intent)return finish(res,r,browser,providerContext);
    if(!ownerConsent||!opaque(providerContext))reject();
    let current;try{current=await ownerConsent.ownerStatus({context:providerContext});}catch{return finish(res,r,browser,providerContext,true);}
    if(current.connected===true)return finish(res,r,browser,providerContext);
    if(current.connected!==false)return finish(res,r,browser,providerContext,true);
    cap('sso_owner_flow');sql("INSERT INTO sso_owner_flow VALUES(?,?,?,?,'consent',NULL,?)").run(hash(browser),r.transaction_key,providerContext,random(),r.expires);
    const owner=sql('SELECT * FROM sso_owner_flow WHERE key=?').get(hash(browser));
    return consentPage(res,owner,'<p>Authorize your own Telegram account only if you wish to connect its messaging access.</p>',true);
   }
   if(ownerConsent&&req.method==='POST'&&path==='/sso/owner'){
    if(!browser||req.headers.origin!==origin)reject();
    const v=await read(req,'application/x-www-form-urlencoded');if(v.size!==2||v.getAll('csrf').length!==1||v.getAll('action').length!==1)reject();
    const r=sql('SELECT * FROM sso_owner_flow WHERE key=? AND expires>?').get(hash(browser),now());
    if(!r||!equal(r.csrf,v.get('csrf')))reject();
    if(v.get('action')==='cancel'){
     if(r.phase==='starting')reject();
     if(r.owner_flow)await ownerConsent.cancel({context:r.context,flowId:r.owner_flow});
     consumeOwner(r);return finish(res,r,browser,r.context);
    }
    if(v.get('action')!=='approve'||r.phase!=='consent')reject();
    if(!sql("UPDATE sso_owner_flow SET phase='starting' WHERE key=? AND phase='consent' AND expires>? RETURNING key").get(r.key,now()))reject();
    const result=await ownerConsent.start({context:r.context,ownerApproved:true});
    if(result.state==='already-connected'){consumeOwner(r);return finish(res,r,browser,r.context);}
    if(!opaque(result.flowId))reject();
    if(!sql("UPDATE sso_owner_flow SET phase='official',owner_flow=? WHERE key=? AND phase='starting' AND expires>? RETURNING key").get(result.flowId,r.key,now()))reject();
    return redirect(res,origin+'/sso/owner/status');
   }
   if(ownerConsent&&req.method==='GET'&&path==='/sso/owner/status'){
    if(!browser||u.search)reject();const r=sql("SELECT * FROM sso_owner_flow WHERE key=? AND phase='official' AND expires>?").get(hash(browser),now());if(!r||!opaque(r.owner_flow))reject();
    const status=await ownerConsent.status({context:r.context,flowId:r.owner_flow});
    if(status.state==='connected'){
     if(!(await ownerConsent.ownerStatus({context:r.context})).connected)reject();
     consumeOwner(r);return finish(res,r,browser,r.context);
    }
    if(status.state==='qr'&&status.qrDataUrl)return consentPage(res,r,'<p>Scan using the official Telegram app for this same account.</p><img alt="Official Telegram owner QR" src="'+status.qrDataUrl+'">',false,true);
    if(status.state==='pending')return consentPage(res,r,'<p>Preparing official owner authorization…</p>',false,true);
    return consentPage(res,r,'<p>Telegram messaging authorization did not complete. You can continue normal sign-in without connecting.</p>');

   }
   if(req.method==='POST'&&path==='/internal/token'){
    const v=await read(req,'application/json');fields(v,['clientId','callback','code','verifier']);
    if(!exact(v.clientId,v.callback)||!await authenticateClient(v.clientId,req))reject();
    const assertion=await broker.exchange({...v,clientContext:req});return reply(res,200,{identity_assertion:assertion});
   }
   if(req.method==='POST'&&path==='/internal/session/check'){
    const v=await read(req,'application/json');fields(v,['clientId','subject','sessionBinding']);
    if(!registry.has(v.clientId)||!await authenticateClient(v.clientId,req)||typeof broker.verifyAppGrant!=='function')reject();
    const live=await broker.verifyAppGrant({...v,clientContext:req});
    if(!live)return reply(res,200,{live:false});
    if(v.clientId==='shellagram-pilot'&&typeof checkAppOwnerStatus==='function'){
     let ownerConnected=false;try{ownerConnected=await checkAppOwnerStatus({subject:v.subject,sessionBinding:v.sessionBinding})===true;}catch{}
     return reply(res,200,{live:true,ownerConnected});
    }
    return reply(res,200,{live:true});
   }
   return reply(res,404,{error:'Not found'});
  }catch{return reply(res,403,{error:'Identity request rejected'});}
 }
 return Object.freeze({handler,close:()=>db.close()});
}
