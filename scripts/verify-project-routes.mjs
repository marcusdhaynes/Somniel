process.on('uncaughtException',e=>{console.log('::error::'+String(e&&e.stack||e).replace(/\n/g,' | '));process.exit(1)});process.on('unhandledRejection',e=>{console.log('::error::'+String(e&&e.stack||e).replace(/\n/g,' | '));process.exit(1)});
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { knownProjectRoutes, projectDownloads, projectLaunchHref, projectRoute, projectPlatformStatus, platformLogoPaths, projectPlatformIcons, PLATFORM_ICON_GROUPS } from '../src/data/projectRoutes.mjs';
import { DOWNLOAD_APPS, verifiedContainers, validateContainer, verifiedNativeApks, validateNativeApk, verifiedDesktopFallbacks, validateDesktopFallback } from '../src/data/downloadsManifest.mjs';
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
assert.equal(DOWNLOAD_APPS.length,20);
const ma=projectDownloads('MeTABolic').find(e=>e.platformId==='android');
assert.equal(ma.channel,'sur');
assert.equal(ma.signed,true);
assert.equal(ma.url,'https://github.com/marcusdhaynes/MeTABolic/releases/download/android-sur-v2-200408/MeTABolic-Android-SUR.apk');
assert.equal(ma.sha256,'cf63aa9e3990a46eb7c612b7f6a7af052c7b5fc758d4f8896bfe86a966b9eea9');
assert.equal(ma.sizeBytes,5544619);
assert.match(ma.platform,/SUR container/);
assert.equal(projectPlatformStatus('MeTABolic').find(s=>s.id==='android').status,'verified-container');
assert.equal(verifiedNativeApks.find(e=>e.slug==='metabolic').url,'https://github.com/marcusdhaynes/MeTABolic/releases/download/v0.1.360/MeTABolic-Android.apk');
const minternetWin=projectDownloads('Minternet').find(e=>e.platformId==='windows-x64');
assert.equal(minternetWin.channel,'desktop-native');
assert.equal(minternetWin.signed,false);
assert.equal(minternetWin.url,'https://github.com/marcusdhaynes/Minternet/releases/download/v0.3.1-build.1531-g76b03099/Minternet-Windows-Portable-v0.3.1-build.1531-g76b03099.exe');
assert.equal(minternetWin.sha256,'9cfbedadd3cb0ee3034612ce54fcfc78fe4f7523c1350b739b5971e102728eb4');
assert.match(minternetWin.platform,/unsigned.*tested native browser.*native updater/);
assert.doesNotMatch(minternetWin.platform,/SUR container/);
assert.equal(projectPlatformStatus('Minternet').find(s=>s.id==='windows-x64').status,'verified-desktop-unsigned');
const mw=projectDownloads('MeTABolic').find(e=>e.platformId==='windows-x64');
assert.equal(mw.url,verifiedDesktopFallbacks[0].url);
assert.equal(mw.signed,false);
assert.match(mw.platform,/unsigned.*offline factory tested.*desktop SUR updates pending/);
assert.equal(projectPlatformStatus('MeTABolic').find(s=>s.id==='windows-x64').status,'verified-desktop-unsigned');
assert.throws(()=>validateDesktopFallback({...verifiedDesktopFallbacks[0],url:mw.url.replace(/\.exe$/,'.zip')}),/direct unsigned portable EXE/);
// Keep the same pinned legacy archive downloads, but never report a
// checksum-verified ZIP as a standalone verified runtime or SUR update proof.
for (const archive of verifiedContainers.filter(e=>/\.zip$/i.test(e.url))) {
  const asset=projectDownloads(archive.slug).find(x=>x.url===archive.url);
  assert.ok(asset, 'existing archive remains accessible');
  assert.equal(asset.channel,'archive');
  assert.match(asset.platform,/Archive, extract first.*build only; standalone runtime and SUR updates unverified/);
  assert.doesNotMatch(asset.platform,/Portable, no install/);
  assert.doesNotMatch(asset.platform,/ · SUR container$/);
  const status=projectPlatformStatus(archive.slug).find(x=>x.id===archive.platformId);
  assert.equal(status.status,'archive-build-only');
}
for (const entry of verifiedContainers.filter(e=>e.platformId==='android')) {
  assert.equal(entry.signed,true);
  assert.equal(entry.kind,'apk');
  assert.match(entry.url,/\.apk$/i);
}
const apkFixture={slug:'metabolic',platformId:'android',kind:'apk',signed:true,version:'fixture',verified:'fixture',proof:'fixture',sizeBytes:1,sha256:'a'.repeat(64),url:'https://github.com/marcusdhaynes/MeTABolic/releases/download/test/signed.apk'};
assert.equal(validateContainer(apkFixture).signed,true);
for(const e of verifiedNativeApks) {
  assert.equal(validateNativeApk(e).signed,true);
  const dl=projectDownloads(e.slug).find(d=>d.platformId==='android');
  assert.ok(dl && (dl.channel==='native' || dl.channel==='sur'));
  if(dl.channel==='native') { assert.equal(dl.url,e.url); assert.match(dl.platform,/native release \(SUR pending\)/); assert.doesNotMatch(dl.platform,/silent SUR/); assert.equal(projectPlatformStatus(e.slug).find(p=>p.id==='android').status,e.qualification==='installed'?'verified-native':'signed-native-pending-install'); }
}
assert.throws(()=>validateNativeApk({...apkFixture,signerSha256:'bad'}),/permanent signer/);
assert.throws(()=>validateNativeApk({...apkFixture,signerSha256:'b'.repeat(64),qualification:'installed',url:apkFixture.url.replace('/test/','/sur-v0.1.0/')}),/non-preview release/);
assert.throws(()=>validateContainer({...apkFixture,signed:false}),/signed direct APK/);
assert.throws(()=>validateContainer({...apkFixture,url:apkFixture.url.replace(/\.apk$/,'.zip')}),/signed direct APK/);
assert.deepEqual(projectDownloads('Enumu'),[]); // old .deb/APK not relabeled as a container
assert.equal(projectLaunchHref('not-reviewed','https://example.com/','/'),'https://example.com/');
assert.equal(projectLaunchHref('Calliopen','https://example.com/','/'),'https://calliopen.com/'); // direct web app, no handoff page
assert.equal(projectLaunchHref('Axiom','https://example.com/','/'),'/axiom/'); // hosted mount is the app
assert.equal(projectLaunchHref('MeTABolic','https://example.com/','/'),'https://marcusdhaynes.github.io/MeTABolic/');
const catalog = await read('projects/index.html');
let mountedAxiom = false;
let mountedEnumu = false;
let mountedChatGPTBackup = false;
let count = 0;
for(const app of knownProjectRoutes){
  const launch = projectLaunchHref(app.repo, app.url, base);
  assert.ok(catalog.includes('href="'+launch+'"'), 'Card does not open actual app '+app.slug+' -> '+launch);
  if (app.kind !== 'hosted') assert.notEqual(launch, base + app.slug + '/', app.slug+' must not route via handoff page');
  const html = await read(app.slug + '/index.html');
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
    assert.match(html,/src="\.\/preview-assets\/index-[A-Za-z0-9_-]+\.js"/);
    assert.match(html,/href="\.\/preview-assets\/index-[A-Za-z0-9_-]+\.css"/);
    assert.ok(!html.includes('/Enumu/assets/') && !html.includes('./assets/'));
    assert.match(html,/Content-Security-Policy/);
    assert.ok(html.includes("connect-src 'none'"));
    const routes=html.match(/(?:src|href)="\.\/preview-assets\/[^\"]+"/g)||[];
    assert.equal(routes.length,2,'Both Enumu preview assets must survive the DreamHost assets exclusion');
    const pinned=await qualifiedEnumu();
    for(const [name,bytes] of pinned)if(name!=='index.html')
      assert.equal(await read('enumu/preview-assets/'+name),bytes.toString('utf8'));
    for(const [,file] of html.matchAll(/(?:src|href)="\.\/(preview-assets\/[^"]+)"/g)) assert.ok((await read('enumu/' + file)).length);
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
    assert.ok(!/debug|simulator|history|sha256/i.test(entry.url));
    // Keep audited mounted apps untouched. Their installer belongs on the
    // gallery card; an ordinary handoff page can repeat the control.
    const isolatedMount = (app.slug==='enumu' && mountedEnumu) ||
      (app.slug==='axiom' && mountedAxiom) ||
      (app.slug==='chatgptbackup' && mountedChatGPTBackup) ||
      app.slug==='somniel' || app.slug==='mnemosyne';
    if (!isolatedMount) assert.match(html,/aria-label="Download /);
  }
}
assert.equal(count, knownProjectRoutes.reduce((n,a)=>n+projectDownloads(a.repo).length,0)); // Deltos 7 + verified SUR containers, derived from manifest
assert.ok(knownProjectRoutes.every(app=>projectDownloads(app.repo).every(d=>platformLogoPaths[d.icon])),'every download button has a platform icon');
assert.ok(!/class="platform-control"[^>]*><svg[^>]*><path[^>]*\/><\/svg>\s*<span>/.test(catalog),'download buttons are icon-only, no visible text');
assert.deepEqual(PLATFORM_ICON_GROUPS.map(g=>g.id),['android','ios','windows','macos','linux','web','xbox','playstation','nintendo','steam-deck','chromeos','smart-tv'],'12 platform icons in Marcus order');
for(const app of knownProjectRoutes){
  const icons=projectPlatformIcons(app.repo, projectLaunchHref(app.repo, app.url, base), app.name);
  assert.equal(icons.length,12,app.slug+' shows all 12 platform icons');
  assert.ok(icons.every(i=>platformLogoPaths[i.icon] && i.title && i.ariaLabel),app.slug+' every platform icon labelled');
  assert.ok(icons.every(i=>i.available ? !!i.url : !i.url),app.slug+' unavailable platforms have no fake link');
  for(const i of icons) assert.ok(catalog.includes('data-platform-group="'+i.id+'"'),app.slug+' catalog missing '+i.id);
}
for(const app of knownProjectRoutes){ const st=projectPlatformStatus(app.repo);
  if(st.length){ assert.equal(st.length,15,app.slug+' 15 platforms');
    assert.ok(st.every(x=>x.icon&&platformLogoPaths[x.icon]),app.slug+' every platform status row has an icon'); } }
assert.match(projectDownloads('Deltos').find(x=>x.icon==='android').platform,/Beta/);
for (const none of ['Calypso','Wishless']) assert.deepEqual(projectDownloads(none),[],none+' excluded');
assert.ok(knownProjectRoutes.every(a=>projectDownloads(a.repo).every(d=>!/preview/i.test(d.url))),'no preview URL anywhere');
if(process.env.SOMNIEL_REQUIRE_AXIOM==='1') assert.ok(mountedAxiom,'The audited Axiom bundle did not mount');
if(process.env.SOMNIEL_REQUIRE_AXIOM==='1') assert.ok(mountedEnumu,'The audited Enumu bundle did not mount');
if(process.env.SOMNIEL_REQUIRE_AXIOM==='1') assert.ok(mountedChatGPTBackup,'The audited local archive viewer did not mount');
await assert.rejects(qualifiedChatGPTBackup(async () => new Response('unverified bytes')),/unreviewed/);
await assert.rejects(qualifiedEnumu(async () => Buffer.from('unverified bytes')),/unreviewed/);
await assert.rejects(qualifiedAxiom(async () => new Response('unverified bytes')),/unreviewed/);
console.log('PASS: 23 project routes, protected catalog exclusions, exact download destinations; Axiom mount '+mountedAxiom);
