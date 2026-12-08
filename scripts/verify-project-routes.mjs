import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { knownProjectRoutes, projectDownloads, projectLaunchHref, projectRoute } from '../src/data/projectRoutes.mjs';
import { qualifiedMetabolic } from './stage-metabolic.mjs';
import { qualifiedChatGPTBackup } from './stage-chatgpt-backup.mjs';
import { qualifiedEnumu } from './stage-enumu.mjs';
import { qualifiedAxiom } from './stage-axiom.mjs';
const base = process.argv[2] === 'pages' ? '/Somniel/' : '/';
const read = path => readFile(join('dist',path),'utf8');
assert.equal(knownProjectRoutes.length,23);
assert.equal(new Set(knownProjectRoutes.map(a=>a.slug)).size,23);
assert.equal(projectRoute('Project X'), undefined);
assert.equal(projectRoute('__proto__'), undefined);
assert.equal(projectRoute('marmaladeplayer').url,'https://marmaladeum.com/');
assert.equal(projectRoute('plutrade').url,'https://plutrade.com/');
assert.deepEqual(projectDownloads('metabolic'),[]);
assert.equal(projectLaunchHref('not-reviewed','https://example.com/','/'),'https://example.com/');
assert.equal(projectLaunchHref('Iris','https://example.com/','./'),'https://example.com/');
const catalog = await read('projects/index.html');
let mountedAxiom = false;
let mountedMetabolic = false;
let mountedEnumu = false;
let mountedChatGPTBackup = false;
let count = 0;
for(const app of knownProjectRoutes){
  const url = base + app.slug + '/';
  assert.ok(catalog.includes('href="'+url+'"'), 'Missing canonical card path '+url);
  const html = await read(app.slug + '/index.html');
  assert.equal(projectLaunchHref(app.repo, app.url,base),url);
  if (app.slug==='somniel') assert.match(html,/id="root"/);
  else if (app.slug==='mnemosyne') assert.match(html,/<title>Mnemosyne/i);
  else if (app.slug==='axiom' && html.includes('id="headline"')) {
    mountedAxiom = true;
    const manifest = JSON.parse(await read('axiom/manifest.webmanifest'));
    assert.equal(manifest.scope,'./'); assert.equal(manifest.start_url,'./');
    assert.match(await read('axiom/sw.js'),/axiom-web-v3:.*SCOPE.href/);
    assert.match(await read('axiom/app.js'), /serviceWorker.register\('\.\/sw\.js'\)/);
  } else if (app.slug==='enumu' && html.includes('id="app"')) {
    mountedEnumu = true;
    assert.match(html,/src="\.\/assets\/index-[A-Za-z0-9_-]+\.js"/);
    assert.match(html,/href="\.\/assets\/index-[A-Za-z0-9_-]+\.css"/);
    assert.ok(!html.includes('/Enumu/assets/'));
    for(const [,file] of html.matchAll(/(?:src|href)="\.\/(assets\/[^"]+)"/g)) assert.ok((await read('enumu/' + file)).length);
  } else if (app.slug==='chatgptbackup' && html.includes('id="file-input"')) {
    mountedChatGPTBackup=true;
    const script=await read('chatgptbackup/app.js');
    assert.match(html,/Content-Security-Policy/);
    const archiveCsp = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1];
    const headers = await read('chatgptbackup/.htaccess');
    const headerCsp = headers.match(/set Content-Security-Policy "([^"]+)"/)?.[1];
    assert.ok(archiveCsp?.includes("connect-src 'none'"));
    assert.ok(archiveCsp?.includes("worker-src blob:"));
    assert.ok(archiveCsp?.includes("script-src 'self'"));
    assert.doesNotMatch(archiveCsp, /unsafe-inline|unsafe-eval|https?:/);
    assert.equal(headerCsp, archiveCsp + "; frame-ancestors 'none'");
    assert.doesNotMatch(html,/manifest\.webmanifest/);
    assert.match(script,/somniel:chatgptbackup:appearance:v1/);
    assert.doesNotMatch(script,/serviceWorker\.register|localStorage\.(getItem|setItem)\('appearance'/);
  } else if (app.slug==='metabolic' && html.includes('id="header-quick"')) {
    mountedMetabolic=true;
    assert.doesNotMatch(html,/metabolic-preview|dev-preview\.mjs|\sonclick=/);
    const manifest=JSON.parse(await read('metabolic/manifest.webmanifest'));
    assert.equal(manifest.scope,'./'); assert.equal(manifest.start_url,'./');
    assert.match(await read('metabolic/.htaccess'),/Service-Worker-Allowed "\.\/"/);
    const sw=await read('metabolic/sw.js');
    assert.match(sw,/somniel-metabolic-shell-v1:/);
    assert.doesNotMatch(sw,/dev-preview/);
    const app=await read('metabolic/app.mjs');
    assert.match(app,/somniel:metabolic:journal:v1/);
    assert.match(app,/navigator.serviceWorker.register\('\.\/sw\.js',\{scope:'\.\/'\}\)/);
    assert.doesNotMatch(app,/new URL\('\/api\/|id="proxy"/);
    assert.match(await read('metabolic/somniel.mjs'),/const hosted=false;/);
  } else {
    assert.ok(html.includes('data-somniel-project="'+app.slug+'"'));
    assert.ok(html.includes('href="'+app.url+'"'));
    assert.equal(html.includes('<iframe'),false);
    if (app.kind==='source') assert.match(html,/public browser build is not available/);
  }
  for(const entry of projectDownloads(app.repo)){
    count++;
    assert.ok(catalog.includes('href="'+entry.url+'"'));
    assert.match(entry.url,/^https:\/\/github\.com\/marcusdhaynes\/[^/]+\/releases\/download\//);
    assert.ok(!/debug|unsigned|simulator|history|sha256/i.test(entry.url));
    assert.match(html,/aria-label="Download /);
  }
}
assert.equal(count,10);
if(process.env.SOMNIEL_REQUIRE_AXIOM==='1') assert.ok(mountedAxiom,'The audited Axiom bundle did not mount');
if(process.env.SOMNIEL_REQUIRE_AXIOM==='1') assert.ok(mountedEnumu,'The audited Enumu bundle did not mount');
if(process.env.SOMNIEL_REQUIRE_AXIOM==='1') assert.ok(mountedChatGPTBackup,'The audited local archive viewer did not mount');
if(process.env.SOMNIEL_REQUIRE_AXIOM==='1') assert.ok(mountedMetabolic,'The audited MeTABolic browser build did not mount');
await assert.rejects(qualifiedMetabolic(async () => new Response('unverified bytes')),/wrong length|unreviewed/);
await assert.rejects(qualifiedChatGPTBackup(async () => new Response('unverified bytes')),/unreviewed/);
await assert.rejects(qualifiedEnumu(async () => new Response('unverified bytes')),/unreviewed/);
await assert.rejects(qualifiedAxiom(async () => new Response('unverified bytes')),/unreviewed/);
console.log('PASS: 23 project routes, protected catalog exclusions, exact download destinations; Axiom mount '+mountedAxiom);
