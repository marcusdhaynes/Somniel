// Browser contract fixture. No Telegram users, project credentials or production writes.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname} from 'node:path';
import {fileURLToPath} from 'node:url';
const {chromium}=await import(process.env.SOMNIEL_PLAYWRIGHT_MODULE||'playwright-core');
const files=new URL('../public/somniel-login/',import.meta.url);
const server=createServer(async (req,res)=>{
 try {
  const pathname=new URL(req.url,'http://localhost').pathname;
  const file=new URL('.'+pathname+(pathname.endsWith('/')?'index.html':''),files);
  if(!file.href.startsWith(files.href))throw Error('Outside fixture');
  const data=await readFile(file);
  res.setHeader('Content-Type',extname(fileURLToPath(file))==='.mjs'?'text/javascript':'text/html');
  res.end(data);
 } catch {res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port;
const portal=origin+'/account/';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
const UUID='79706312-b80a-4a4b-95ee-203fb062b7f3';
const telegram='custom:telegram';
let linked=false,conflict=false,seq=0,authCode=null,challenge=null,verifierChecks=0;
const failures=[],names=new Map([[UUID,'before_link']]);
const session={access_token:'fake-verified-session',refresh_token:'fake-tab-refresh',expires_in:3600};
const user=()=>({id:UUID,email:'fixture@example.invalid',identities:[{provider:'email'},...(linked?[{provider:telegram}]:[])]});
const withFixture=async()=>{
 const ctx=await browser.newContext();
 await ctx.route('**/*',async route=>{
  const url=new URL(route.request().url()),headers=route.request().headers();
  const json=async data=>route.fulfill({json:data,headers:{'access-control-allow-origin':'*','cache-control':'no-store'}});
  if(url.origin===origin)return route.continue();
  if(url.origin==='https://tbrqqjrzknhdnwcpkqro.supabase.co'){
   if(route.request().method()==='OPTIONS')return route.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}});
   if(url.pathname==='/auth/v1/settings')return json({external:{google:true,[telegram]:true}});
   if(url.pathname==='/auth/v1/user')return json(user());
   if(url.pathname.endsWith('/identities/authorize')||url.pathname.endsWith('/authorize')){
    const linking=url.pathname.includes('identities');
    if(linking)assert.equal(headers.authorization,'Bearer '+session.access_token);
    assert.equal(url.searchParams.get('provider'),telegram);
    assert.equal(url.searchParams.get('redirect_to'),portal);
    assert.equal(url.searchParams.get('code_challenge_method'),'s256');
    challenge=url.searchParams.get('code_challenge');
    return linking?json({url:'https://oauth.telegram.org/auth?link=1'}):route.fulfill({contentType:'text/html',body:"<script>location.replace('https://oauth.telegram.org/auth')</script>"});
   }
   if(url.pathname==='/auth/v1/token'){
    if(url.searchParams.get('grant_type')==='pkce'){
     const request=route.request().postDataJSON();
     assert.equal(request.auth_code,authCode);
     assert.equal(createHash('sha256').update(request.code_verifier).digest('base64url'),challenge);
     authCode=null;verifierChecks++;
    }
    return json(session);
   }
   if(url.pathname==='/rest/v1/somniel_usernames'){
    assert.equal(headers.authorization,'Bearer '+session.access_token);
    if(route.request().method()==='POST'){
     const row=route.request().postDataJSON();
     assert.equal(row.user_id,UUID);
     names.set(row.user_id,row.username);
    }
    if(url.searchParams.has('username'))return json([]);
    return json([{username:names.get(UUID)}]);
   }
  }
  if(url.origin==='https://oauth.telegram.org'&&url.pathname==='/auth'){
   const linking=url.searchParams.has('link');
   if(linking&&conflict)return route.fulfill({status:302,headers:{location:portal+'?error=server_error&error_code=identity_already_exists'}});
   if(linking)linked=true;
   authCode='fixture-'+(++seq);
   return route.fulfill({status:302,headers:{location:portal+'?code='+authCode}});
  }
  return route.abort();
 });
 const page=await ctx.newPage();
 page.on('pageerror',e=>failures.push(e.message));
 await page.goto(portal);
 return {page,ctx};
};
async function signInEmail(page){
 await page.locator('#accountEmail').fill('fixture@example.invalid');
 await page.locator('#accountPassword').fill('fixture-password');
 await page.locator('#accountLogin').click();
 await page.getByText('@before_link',{exact:true}).waitFor();
}
async function linkTelegram(page){
 await page.getByLabel('Sign-in method to add').selectOption(telegram);
 await page.getByRole('button',{name:'Connect Telegram',exact:true}).click();
}
try {
 const {page,ctx}=await withFixture();
 await signInEmail(page);
 conflict=true;
 await linkTelegram(page);
 await page.locator('#memberStatus').filter({hasText:/belongs to a different Somniel account/}).waitFor();
 await page.getByText('@before_link',{exact:true}).waitFor();
 conflict=false;
 await linkTelegram(page);
 await page.locator('#memberStatus').filter({hasText:/You can use either method/}).waitFor();
 assert.equal(page.url(),portal);
 assert.match(await page.locator('#providers').innerText(),/Telegram/);
 await page.locator('#accountManager input').fill('after_link');
 await page.getByRole('button',{name:'Save Username',exact:true}).click();
 await page.getByText('@after_link',{exact:true}).waitFor();
 await ctx.close();
 const next=await withFixture();
 await next.page.getByRole('button',{name:'Continue with Telegram',exact:true}).click();
 try{await next.page.getByText('@after_link',{exact:true}).waitFor({timeout:5000});}catch(e){console.error(next.page.url(),await next.page.locator('body').innerText(),failures);throw e;}
 assert.equal(next.page.url(),portal);
 assert.equal(verifierChecks,2);
 assert.deepEqual(failures,[]);
 console.log('Browser fixture passed: conflict preserved original account, Telegram link and fresh sign-in restored saved username.');
}finally{
 await browser.close();
 server.close();
}
