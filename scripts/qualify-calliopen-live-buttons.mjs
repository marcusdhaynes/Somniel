import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--no-sandbox']});
const callback='https://marcusdhaynes.github.io/Somniel/somniel-login/account/';
const expected={google:'accounts.google.com','custom:telegram':'oauth.telegram.org'};
try{
 for(const origin of ['https://calliopen.com','https://www.calliopen.com']) for(const provider of Object.keys(expected)){
  const ctx=await browser.newContext();
  // No account can be selected or credentials submitted in this public
  // qualification. Stop all provider navigations on arrival.
  await ctx.route('**/*',route=>{
   const host=new URL(route.request().url()).hostname;
   return Object.values(expected).includes(host)?route.abort():route.continue();
  });
  const page=await ctx.newPage();
  await page.goto(origin+'/',{waitUntil:'domcontentloaded',timeout:30000});
  assert.equal(new URL(page.url()).origin,origin);
  const entry=page.locator('button').filter({hasText:/Somniel Login/i}).or(page.locator('button[title*="Somniel" i],button[aria-label*="Somniel" i]')).first();
  await entry.waitFor({state:'visible',timeout:15000});
  await entry.click();
  await page.getByRole('dialog',{name:'Somniel Login'}).waitFor({state:'visible'});
  const button=page.locator('[data-provider="'+provider+'"]');
  await button.waitFor({state:'visible',timeout:20000});
  await page.waitForFunction(p=>document.querySelector('[data-provider="'+p+'"]')?.disabled===false,provider,{timeout:20000});
  const response=page.waitForResponse(r=>r.url().startsWith('https://tbrqqjrzknhdnwcpkqro.supabase.co/auth/v1/authorize?'),{timeout:30000});
  await button.click();
  const r=await response;
  assert.equal(r.status(),302);const dest=new URL((await r.allHeaders()).location);
  assert.equal(dest.hostname,expected[provider]);assert.ok(dest.searchParams.has('state'));
  const request=new URL(r.url());assert.equal(request.searchParams.get('provider'),provider);assert.equal(request.searchParams.get('redirect_to'),callback);assert.equal(request.searchParams.get('code_challenge_method'),'s256');assert.match(request.searchParams.get('code_challenge'),/^[A-Za-z0-9_-]{43}$/);
  console.log(JSON.stringify({origin,provider,status:r.status(),destination:dest.hostname,pkce:true,credentialSubmission:false}));
  await ctx.close();
 }
}finally{await browser.close();}
