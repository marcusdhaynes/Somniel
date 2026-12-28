import {createPilotRpHandler} from './pilot-rp-http.mjs';import {createServer,request} from 'node:http';import {randomBytes} from 'node:crypto';import test from 'node:test';import assert from 'node:assert/strict';
const rand=()=>randomBytes(32).toString('base64url');
test('actual pilot RP HTTP start/callback/status/logout, no content or share endpoints',async t=>{
 const appOrigin='https://shellagram-sso-test.somniel.com',brokerOrigin='https://login-sso-test.somniel.com',flow=rand(),session=rand(),csrfName='__Host-pilot-csrf';let signed=false;
 const rp={identity:async token=>signed&&token===session?{sub:'fixture',ownerConnected:true}:null,start:async x=>{assert.equal(x.csrfVerified,true);return {redirect:brokerOrigin+'/sso/login?launch='+rand(),setCookie:'__Host-somniel-app-flow='+flow+'; Path=/; Secure; HttpOnly'};},complete:async x=>{assert.equal(x.browserBinding,flow);signed=true;return {redirect:appOrigin+'/',setCookies:['__Host-somniel-app-session='+session+'; Path=/; Secure; HttpOnly']};},logout:()=>{signed=false;return '__Host-somniel-app-session=; Max-Age=0';}};
 const server=createServer(createPilotRpHandler({rp,appOrigin,brokerOrigin}));await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>new Promise(r=>server.close(r)));
 const base='http://127.0.0.1:'+server.address().port,req=(path,opts={})=>new Promise((resolve,reject)=>{
  const q=request(base+path,{method:opts.method||'GET',headers:{Host:new URL(appOrigin).host,...opts.headers,...(opts.body?{'Content-Length':Buffer.byteLength(opts.body)}:{})}},res=>{
   const parts=[];res.on('data',c=>parts.push(c));res.on('end',()=>resolve({status:res.statusCode,headers:{get:k=>Array.isArray(res.headers[k.toLowerCase()])?res.headers[k.toLowerCase()][0]:res.headers[k.toLowerCase()]},text:async()=>Buffer.concat(parts).toString()}));res.on('error',reject);
  });q.on('error',reject);q.end(opts.body);
 });
 const initial=await req('/'),mark=await initial.text(),csrf=mark.match(/name="csrf" value="([^"]+)"/)[1],csrfCookie=initial.headers.get('set-cookie').split(';')[0];assert.ok(csrfCookie.startsWith(csrfName));
 const form={'Content-Type':'application/x-www-form-urlencoded',Origin:appOrigin,Cookie:csrfCookie};
 assert.equal((await req('/sso/start',{method:'POST',headers:{...form,Origin:'https://evil.invalid'},body:'csrf='+csrf})).status,403);
 const start=await req('/sso/start',{method:'POST',headers:form,body:'csrf='+csrf});assert.equal(start.status,303);assert.equal(new URL(start.headers.get('location')).origin,brokerOrigin);
 const cb=await req('/sso/callback?code='+rand()+'&state='+rand(),{headers:{Cookie:start.headers.get('set-cookie').split(';')[0]}});assert.equal(cb.status,303);const sCookie=cb.headers.get('set-cookie').split(';')[0];
 const status=await req('/',{headers:{Cookie:sCookie}}),statusHtml=await status.text();assert.match(statusHtml,/Telegram owner authorization confirmed/);
 assert.equal((await req('/api/dialogs',{headers:{Cookie:sCookie}})).status,404);assert.equal((await req('/api/access/unlock',{method:'POST',headers:{Cookie:sCookie}})).status,404);
 const signoutCsrf=statusHtml.match(/name="csrf" value="([^"]+)"/)[1];assert.equal((await req('/sso/logout',{method:'POST',headers:{...form,Cookie:sCookie+'; '+status.headers.get('set-cookie').split(';')[0]},body:'csrf='+signoutCsrf})).status,303);
 signed=false;assert.match(await (await req('/')).text(),/Continue with Somniel Login/);
});
