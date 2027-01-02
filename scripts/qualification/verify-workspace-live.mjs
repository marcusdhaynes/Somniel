import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const deps=process.env.WORKSPACE_TEST_DEPENDENCIES;
const {chromium}=await import(pathToFileURL(join(deps,'playwright-core','index.mjs')).href);
const chrome=[process.env.CHROME_BIN,'/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(p=>p&&existsSync(p));
assert.ok(chrome,'Chrome required');const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const hosts=[['canonical','https://somniel.com/'],['www','https://www.somniel.com/'],['pages','https://marcusdhaynes.github.io/Somniel/']];
try{
 for(const [name,base] of hosts)for(const width of [1200,320]){
  const context=await browser.newContext({viewport:{width,height:900}});
  try{
   const page=await context.newPage();
   const response=await page.goto(base,{waitUntil:'domcontentloaded',timeout:30000});
   assert.ok(response?.ok(),name+' public home');
   const account=page.locator('[data-testid=account-login-button]:visible');
   await account.waitFor({state:'visible',timeout:15000});
   assert.equal(await page.getByTitle('Admin Panel').count(),0);
   assert.equal(await page.locator('[data-testid=header-actions]:visible').evaluate(e=>e.lastElementChild?.getAttribute('data-testid')),'account-login-button');
   await account.click();
   await page.waitForURL(url=>/\/login\/?$/.test(url.pathname),{timeout:15000});
   const login=page.locator('[data-testid=enterprise-login]');await login.waitFor();
   const panel=page.locator('[data-testid=canonical-somniel-login]');
   assert.equal(await panel.getAttribute('sandbox'),'allow-scripts');
   assert.ok((await panel.getAttribute('srcdoc')).includes('https://marcusdhaynes.github.io/Somniel/somniel-login/v1/panel.mjs'));
   const frame=page.frameLocator('[data-testid=canonical-somniel-login]'),google=frame.locator('#oauth-google');
   await google.waitFor({state:'visible',timeout:20000});
   const deadline=Date.now()+12000;while(!await google.isEnabled()&&Date.now()<deadline)await page.waitForTimeout(100);
   assert.ok(await google.isEnabled(),name+' Google adapter ready');
   assert.equal(await frame.locator('[data-provider-id]:not([disabled])').count(),1);
   assert.ok(await google.evaluate(()=>{try{localStorage.getItem('__fixture');return false;}catch{return true;}}));
   assert.ok(await google.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2));
   const popupPromise=context.waitForEvent('page',{timeout:15000});await google.click();const popup=await popupPromise;
   if(name==='pages'){
     await popup.waitForURL(u=>u.hostname==='marmaladeplayer05-211181-259b2.firebaseapp.com'||u.hostname==='accounts.google.com',{timeout:18000});
   }else{
     await popup.waitForURL(u=>u.hostname==='marcusdhaynes.github.io'&&u.pathname.replace(/\/$/,'')==='/Somniel/auth-bridge',{timeout:18000});
   }
   const dest=new URL(popup.url());
   // Initiation only. Never interact with the Google identity chooser,
   // enter credentials, or read any privileged production data.
   console.log('LIVE ENTERPRISE LOGIN',name,width,'canonical panel, rightmost account, approved sign-in window',dest.origin,dest.pathname);
   await popup.close();
   for(const route of ['dashboard/','dashboard/payroll/','admin/employees/','admin/settings/']){
     const r=await page.goto(new URL(route,base).href,{waitUntil:'domcontentloaded',timeout:30000});assert.ok(r?.ok(),name+' direct empty shell '+route);
     await page.waitForURL(url=>/\/login\/?$/.test(url.pathname),{timeout:20000});
     await page.locator('[data-testid=enterprise-login]').waitFor({timeout:10000});
     assert.equal(await page.locator('[data-testid=unified-workspace]').count(),0,'Guest must not enter workspace');
     assert.equal(await page.locator('[data-admin-only=true]').count(),0,'Guest must not receive admin controls');
   }
   console.log('LIVE GUEST ROUTE GATES',name,width,'four private unified/legacy URLs returned shell and denied entry');
  }finally{await context.close();}
 }
}finally{await browser.close();}
