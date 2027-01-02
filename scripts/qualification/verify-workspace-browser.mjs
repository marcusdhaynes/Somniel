import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { createServer } from 'node:http';
import { readFile,writeFile,unlink } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join,normalize,extname } from 'node:path';
import { pathToFileURL } from 'node:url';

const dep=process.env.WORKSPACE_TEST_DEPENDENCIES;
assert.ok(dep,'Use isolated pinned browser test dependencies');
const { chromium }=await import(pathToFileURL(join(dep,'playwright-core','index.mjs')).href);
const chrome=[process.env.CHROME_BIN,'/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(p=>p&&existsSync(p));
assert.ok(chrome,'Real Chrome required');
const dist=join(process.cwd(),'dist'),fixtureJs=join(dist,'__workspace-test.js'),fixtureHtml=join(dist,'__workspace-test.html');
const syntheticAuth=`
const role=new URLSearchParams(location.search).get('role')||'guest';
const user=role==='guest'?null:{uid:'fixture-'+role,email:'fixture@example.invalid',displayName:'Fixture Member',emailVerified:true};
const profile=user?{uid:user.uid,email:user.email,displayName:user.displayName,role:role==='admin'?'admin':'user',createdAt:new Date()}:null;
export const AuthProvider=({children})=>children;
export function useAuth(){return {user,profile,loading:false,roleLoading:role==='pending',isAdmin:role==='admin',signIn:async()=>{window.__googleIntent=(window.__googleIntent||0)+1;},signOut:async()=>{window.__signout=(window.__signout||0)+1;}};}
`;
const fixture=await build({stdin:{contents:`import React from 'react';import {createRoot} from 'react-dom/client';import {MemoryRouter,useLocation} from 'react-router-dom';import {ThemeProvider} from './src/context/ThemeContext';import {AppRoutes} from './src/App';const start=new URLSearchParams(location.search).get('path')||'/dashboard';function Path(){const l=useLocation();return <output data-testid="fixture-path" hidden>{l.pathname}</output>}createRoot(document.getElementById('root')).render(<ThemeProvider><MemoryRouter initialEntries={[start]}><Path/><React.Suspense fallback={null}><AppRoutes/></React.Suspense></MemoryRouter></ThemeProvider>);`,resolveDir:process.cwd(),sourcefile:'workspace-test.tsx',loader:'tsx'},bundle:true,write:false,platform:'browser',format:'iife',jsx:'automatic',define:{'process.env.NODE_ENV':'"production"','import.meta.env.BASE_URL':'"/"','import.meta.env.PROD':'false'},plugins:[{name:'synthetic-workspace-fixtures',setup(b){
 b.onResolve({filter:/context\/AuthContext$/},()=>({path:'auth',namespace:'workspace-fixture'}));
 b.onResolve({filter:/context\/CMSContext$/},()=>({path:'cms',namespace:'workspace-fixture'}));
 b.onResolve({filter:/context\/PayscaleContext$/},()=>({path:'payscale',namespace:'workspace-fixture'}));
 b.onResolve({filter:/pages\/(admin|dashboard|public)\/[A-Za-z]+$/},args=>{const name=args.path.split('/').at(-1);return ['Login','UserDashboard'].includes(name)?undefined:{path:name,namespace:'workspace-page'};});
 b.onLoad({filter:/.*/,namespace:'workspace-fixture'},args=>({contents:args.path==='auth'?syntheticAuth:args.path==='cms'?'export const CMSProvider=({children})=>children;export const useCMS=()=>({content:{projects:[],benefits:[]},loading:false,synced:true});':"import React from 'react';export const PayscaleProvider=({children})=>React.createElement('div',{'data-testid':'admin-route-provider'},children);",loader:'jsx',resolveDir:process.cwd()}));
 b.onLoad({filter:/.*/,namespace:'workspace-page'},args=>({contents:`import React from 'react';export default function Page(){return React.createElement('section',{'data-fixture-page':${JSON.stringify(args.path)}},${JSON.stringify(args.path)});}`,loader:'jsx',resolveDir:process.cwd()}));
 }}]});
const cssLinks=(await readFile(join(dist,'index.html'),'utf8')).match(/<link[^>]*rel="stylesheet"[^>]*>/g)||[];
await writeFile(fixtureJs,fixture.outputFiles[0].contents);
await writeFile(fixtureHtml,'<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">'+cssLinks.join('')+'</head><body><div id="root"></div><script src="/__workspace-test.js"></script></body></html>');
const media={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json'};
const server=createServer(async(req,res)=>{try{const path=normalize(join(dist,decodeURIComponent(new URL(req.url||'/','http://localhost').pathname).replace(/^\/+/,'')));if(!path.startsWith(dist+'/'))return res.writeHead(403).end();let resolved=existsSync(join(path,'index.html'))?join(path,'index.html'):path;const data=await readFile(resolved);res.writeHead(200,{'Content-Type':media[extname(resolved)]||'application/octet-stream','Cache-Control':'no-store'}).end(data);}catch{res.writeHead(404).end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const personal=['/dashboard','/dashboard/files','/dashboard/settings'];
const adminRoutes=[['/dashboard/administration','AdminOverview'],['/dashboard/employees','EmployeeManagement'],['/dashboard/contractor-projects','ContractorProjects'],['/dashboard/cms','CMSManagement'],['/dashboard/payroll','PayrollManagement'],['/dashboard/payscale','PayScale'],['/dashboard/roadmap','Roadmap']];
const aliases=[['/admin','/dashboard/administration'],['/admin/employees','/dashboard/employees'],['/admin/contractor-projects','/dashboard/contractor-projects'],['/admin/cms','/dashboard/cms'],['/admin/payroll','/dashboard/payroll'],['/admin/payscale','/dashboard/payscale'],['/admin/roadmap','/dashboard/roadmap'],['/admin/settings','/dashboard/settings']];
try{
 const page=await browser.newPage({viewport:{width:1200,height:900}});
 await page.route('**/*',route=>{let u;try{u=new URL(route.request().url());}catch{return route.abort();}return u.origin===origin||u.origin==='https://marcusdhaynes.github.io'&&u.pathname.startsWith('/Somniel/somniel-login/v1/')?route.continue():route.abort();});
 const visit=async(role,path,expected)=>{await page.goto(origin+'/__workspace-test.html?'+new URLSearchParams({role,path}));await page.waitForFunction(v=>document.querySelector('[data-testid=fixture-path]')?.textContent===v,expected,{timeout:10000});};
 const routes=()=>page.locator('[data-workspace-route]').evaluateAll(els=>els.map(e=>e.getAttribute('data-workspace-route')));
 const adminProvider=()=>page.locator('[data-testid=admin-route-provider]').count();
 for(const width of [1200,320]){
   await page.setViewportSize({width,height:900});
   await visit('guest','/','/');
   await page.locator('[data-testid=account-login-button]:visible').waitFor();
   const rightmost=await page.locator('[data-testid=header-actions]:visible').evaluate(e=>e.lastElementChild?.getAttribute('data-testid'));
   assert.equal(rightmost,'account-login-button','Rightmost guest account button');
   assert.equal(await page.getByTitle('Admin Panel').count(),0);
   await page.locator('[data-testid=account-login-button]:visible').click();
   await page.locator('[data-testid=enterprise-login]').waitFor();
   const iframe=page.locator('[data-testid=canonical-somniel-login]');
   assert.equal(await iframe.getAttribute('sandbox'),'allow-scripts','Strict opaque sandbox');
   const frame=page.frameLocator('[data-testid=canonical-somniel-login]');
   const google=frame.locator('#oauth-google');
   await google.waitFor({state:'visible',timeout:20000});
   await page.waitForFunction(()=>!!document.querySelector('[data-testid=canonical-somniel-login]'),null,{timeout:5000});
   const googleDeadline=Date.now()+8000;while(!(await google.isEnabled())&&Date.now()<googleDeadline)await page.waitForTimeout(80);
   assert.ok(await google.isEnabled(),'Verified enterprise Google is enabled');
   assert.equal(await frame.locator('[data-provider-id]:not([disabled])').count(),1);
   assert.equal(await frame.locator('#authForm').isVisible(),false);
   assert.equal(await frame.locator('#keepSignedIn').isVisible(),false);
   assert.ok(await google.evaluate(()=>{try{localStorage.getItem('__fixture');return false;}catch{return true;}}),'Opaque UI cannot access host storage');
   assert.ok(await google.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2),'No login frame horizontal clipping');
   await page.evaluate(()=>window.postMessage({channel:'somniel-enterprise-login-panel-v1',nonce:'spoof',kind:'google-intent'},'*'));
   assert.equal(await page.evaluate(()=>window.__googleIntent||0),0,'Spoofed intent did not call auth');
   await google.click();
   await page.waitForFunction(()=>window.__googleIntent===1,null,{timeout:6000});
   assert.equal(await page.locator('[data-testid=unified-workspace]').count(),0,'Login initiation does not grant access');
   await visit('guest','/admin/employees','/login');
   await page.locator('[data-testid=enterprise-login]').waitFor();
   assert.equal(await adminProvider(),0);
   await visit('member','/dashboard','/dashboard');
   await page.locator('[data-testid=unified-workspace]').waitFor();
   assert.deepEqual(await routes(),personal);
   assert.equal(await page.locator('[data-testid=workspace-admin-overview-link]').count(),0);
   assert.equal(await page.locator('[data-admin-only=true]').count(),0);
   await page.locator('[data-testid=account-menu-button]:visible').click();
   await page.locator('[data-testid=account-menu]:visible').waitFor();
   assert.ok((await page.locator('[data-testid=account-menu]:visible').innerText()).includes('Member'));
   await page.keyboard.press('Escape');
   await page.evaluate(()=>{window.__workspace=document.querySelector('[data-testid=unified-workspace]');});
   await page.locator('[data-workspace-route="/dashboard/files"]').click();
   await page.locator('[data-fixture-page=FileExplorer]').waitFor();
   assert.ok(await page.evaluate(()=>window.__workspace===document.querySelector('[data-testid=unified-workspace]')));
   await page.locator('[data-workspace-route="/dashboard/settings"]').click();
   await page.locator('[data-fixture-page=AdminSettings]').waitFor();
   for(const path of ['/dashboard/payroll','/dashboard/employees','/admin','/admin/payroll','/admin/settings']){
     await visit('member',path,'/dashboard');await page.locator('[data-testid=unified-workspace]').waitFor();
     assert.equal(await adminProvider(),0,'Member never mounts management provider '+path);
     assert.equal(await page.locator('[data-admin-only=true]').count(),0);
   }
   await visit('pending','/admin/payroll','/admin/payroll');
   await page.getByText('Verifying administrator access…').waitFor();
   assert.equal(await adminProvider(),0);
   await visit('admin','/dashboard','/dashboard');
   await page.locator('[data-testid=unified-workspace]').waitFor();
   assert.deepEqual(await routes(),[...personal,...adminRoutes.map(a=>a[0])]);
   await page.locator('[data-testid=workspace-admin-overview-link]').waitFor();
   await page.evaluate(()=>{window.__workspace=document.querySelector('[data-testid=unified-workspace]');});
   for(const [path,name] of adminRoutes){
     await page.locator('[data-workspace-route="'+path+'"]').click();
     await page.locator('[data-fixture-page="'+name+'"]').waitFor();
     assert.equal(await adminProvider(),1);
     assert.ok(await page.evaluate(()=>window.__workspace===document.querySelector('[data-testid=unified-workspace]')));
   }
   await page.locator('[data-workspace-route="/dashboard/files"]').click();
   await page.locator('[data-fixture-page=FileExplorer]').waitFor();
   assert.equal(await adminProvider(),0,'Admin provider unmounts from common route');
   for(const [legacy,dest] of aliases){
     await visit('admin',legacy,dest);await page.locator('[data-testid=unified-workspace]').waitFor();
     assert.deepEqual(await routes(),[...personal,...adminRoutes.map(a=>a[0])]);
   }
   assert.equal(await page.getByTitle('Admin Panel').count(),0);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2),'Unified workspace fits viewport');
   console.log('PASS workspace synthetic sessions',width,'guest login/real canonical click intent, member denies, pending role gate, admin-only provider, all legacy paths, shared layout, responsive account control');
 }
 await page.close();
}finally{
 await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));await unlink(fixtureJs).catch(()=>{});await unlink(fixtureHtml).catch(()=>{});
}
