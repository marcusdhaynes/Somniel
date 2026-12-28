/** Scoped owner identity pilot RP HTTP surface. No private data, sessions,
 * legacy Shellagram grants or messaging API endpoints are exposed.
 */
import {randomBytes,timingSafeEqual} from 'node:crypto';
const rand=()=>randomBytes(32).toString('base64url'),valid=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{43}$/.test(x),same=(a,b)=>valid(a)&&valid(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
const csrfName='__Host-pilot-csrf',sessionName='__Host-somniel-app-session',flowName='__Host-somniel-app-flow';
const getCookie=(req,name)=>{const v=String(req.headers.cookie||'').split(';').map(x=>x.trim()).filter(x=>x.startsWith(name+'='));const a=v.length===1?v[0].slice(name.length+1):null;return valid(a)?a:null;};
const cookie=(n,v,age)=>n+'='+v+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+age;
const reject=()=>{throw Error('RP request rejected');};
export function createPilotRpHandler({rp,appOrigin,brokerOrigin,allowSyntheticFixture=false}){
 if(!rp||(!allowSyntheticFixture&&(appOrigin!=='https://shellagram-sso-test.somniel.com'||brokerOrigin!=='https://login-sso-test.somniel.com')))reject();
 const host=new URL(appOrigin).host;
 const headers={'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; form-action 'self' "+brokerOrigin+"; frame-ancestors 'none'; base-uri 'none'"};
 const html=(res,body,csrf)=>{res.writeHead(200,{...headers,'Content-Type':'text/html; charset=utf-8',...(csrf?{'Set-Cookie':cookie(csrfName,csrf,300)}:{})});res.end('<!doctype html><html lang="en"><meta charset="utf-8"><title>Shellagram isolated test</title><h1>Shellagram isolated test</h1>'+body+'</html>');};
 const redirect=(res,target,setCookie)=>{res.writeHead(303,{...headers,Location:target,...(setCookie?{'Set-Cookie':setCookie}:{})});res.end();};
 async function requireCsrf(req){
  if(req.headers.origin!==appOrigin||req.headers['content-type']?.split(';')[0]!=='application/x-www-form-urlencoded')reject();
  let n=0;const parts=[];for await(const c of req){n+=c.length;if(n>2048)reject();parts.push(c);}const data=new URLSearchParams(Buffer.concat(parts).toString());if(data.size!==1||data.getAll('csrf').length!==1||!same(data.get('csrf'),getCookie(req,csrfName)))reject();
 }
 return async(req,res)=>{
  try{
   const u=new URL(req.url,appOrigin);if(req.headers.host!==host||u.origin!==appOrigin)reject();
   if(req.method==='GET'&&u.pathname==='/healthz'&&!u.search){res.writeHead(200,{...headers,'Content-Type':'application/json'});res.end('{"ok":true}');return;}
   if(req.method==='GET'&&u.pathname==='/'&&!u.search){
    let identity=null;try{identity=await rp.identity(getCookie(req,sessionName));}catch{}
    const csrf=rand();
    if(identity){
     const status=identity.ownerConnected===true?'Telegram owner authorization confirmed.':identity.ownerConnected===false?'Shellagram is not connected.':'Telegram connection status is unavailable.';
     return html(res,'<p>Signed in with Somniel.</p><p>'+status+'</p><p>This pilot verifies owner authorization only. It does not display private messages or support shared access.</p><form method="post" action="/sso/start"><input type="hidden" name="csrf" value="'+csrf+'"><button>Sign in again to connect</button></form><form method="post" action="/sso/logout"><input type="hidden" name="csrf" value="'+csrf+'"><button>Sign out of pilot</button></form>',csrf);
    }
    return html(res,'<p>Use your own Somniel account. No shared or anonymous message access.</p><form method="post" action="/sso/start"><input type="hidden" name="csrf" value="'+csrf+'"><button>Continue with Somniel Login</button></form>',csrf);
   }
   if(req.method==='POST'&&u.pathname==='/sso/start'&&!u.search){
    await requireCsrf(req);const v=await rp.start({origin:appOrigin,method:'POST',csrfVerified:true});return redirect(res,v.redirect,v.setCookie);
   }
   if(req.method==='GET'&&u.pathname==='/sso/callback'){
    const v=await rp.complete({url:u.href,browserBinding:getCookie(req,flowName)});return redirect(res,v.redirect,v.setCookies);
   }
   if(req.method==='POST'&&u.pathname==='/sso/logout'&&!u.search){
    await requireCsrf(req);const v=rp.logout({origin:appOrigin,method:'POST',csrfVerified:true,token:getCookie(req,sessionName)});return redirect(res,appOrigin+'/',v);
   }
   res.writeHead(404,{...headers,'Content-Type':'text/plain'});res.end('Not found');
  }catch{res.writeHead(403,{...headers,'Content-Type':'text/plain'});res.end('Sign-in could not be completed. Return to the pilot and try again.');}
 };
}
