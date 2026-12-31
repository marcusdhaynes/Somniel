process.on('uncaughtException',e=>{console.log('::error::'+String(e&&e.stack||e).replace(/\n/g,' | '));process.exit(1)});process.on('unhandledRejection',e=>{console.log('::error::'+String(e&&e.stack||e).replace(/\n/g,' | '));process.exit(1)});
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { knownProjectRoutes, knownSectionRoutes, projectDownloads, projectLaunchHref, projectRoute, projectPlatformStatus, platformLogoPaths, projectPlatformIcons, PLATFORM_ICON_GROUPS } from '../src/data/projectRoutes.mjs';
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
assert.equal(projectRoute('marmaladeplayer').url,'https://marmaladeum.somniel.com/');
assert.equal(projectRoute('marmaladeplayer').origin,'https://marmaladeum.com/');
assert.equal(projectRoute('plutrade').url,'https://plutrade.somniel.com/');
assert.equal(projectRoute('plutrade').origin,'https://plutrade.com/');
assert.equal(projectRoute('shellagram').url,'https://shellagram.somniel.com/');
assert.equal(projectRoute('somniel').url,'https://www.somniel.com/');
assert.ok(knownProjectRoutes.every(a=>a.slug==='somniel' || a.url==='https://'+a.slug+'.somniel.com/'),'every app handoff target is its Somniel subdomain');
assert.ok(knownProjectRoutes.every(a=>!a.url.includes('github')),'no GitHub URL is a visible app destination');
assert.deepEqual(knownSectionRoutes.map(a=>a.slug),['crypto','games']);
assert.equal(projectRoute('crypto').url,'https://crypto.somniel.com/');
assert.equal(projectRoute('games').url,'https://games.somniel.com/');
assert.equal(projectLaunchHref('crypto','https://example.com/','/'),'/crypto/');
assert.equal(projectLaunchHref('games','https://example.com/','/'),'/games/');
assert.equal(DOWNLOAD_APPS.length,20);
const ma=projectDownloads('MeTABolic').find(e=>e.platformId==='android');
assert.equal(ma.channel,'sur');
assert.equal(ma.signed,true);
assert.equal(ma.url,'https://github.com/marcusdhaynes/MeTABolic/releases/download/android-sur-v2-200443/MeTABolic-Android-SUR.apk');
assert.equal(ma.sha256,'8371138af50b426ebcd0c36b9fced9ecbd1cfc68612431ed81e92285c36e7626');
assert.equal(ma.sizeBytes,11579510);
assert.match(ma.platform,/SUR container.*install over existing app; do not uninstall/);
assert.equal(projectPlatformStatus('MeTABolic').find(s=>s.id==='android').status,'verified-container');
assert.match(projectPlatformStatus('MeTABolic').find(s=>s.id==='android').text,/one-time native upgrade.*without uninstalling/);
assert.equal(verifiedNativeApks.find(e=>e.slug==='metabolic').url,'https://github.com/marcusdhaynes/MeTABolic/releases/download/v0.1.360/MeTABolic-Android.apk');
const minternetAndroid=projectDownloads('Minternet').find(e=>e.platformId==='android');
assert.equal(minternetAndroid.channel,'native');
assert.equal(minternetAndroid.signed,true);
assert.equal(minternetAndroid.installationVerified,true);
assert.equal(minternetAndroid.url,'https://github.com/marcusdhaynes/Minternet/releases/download/android-100000592/Minternet-Android.apk');
assert.equal(minternetAndroid.sha256,'ba403dbc2c7607f303b5e06bdc688a97db86729104643ced86fe8059b73b9cfa');
assert.equal(minternetAndroid.sizeBytes,6573111);
assert.equal(verifiedNativeApks.find(e=>e.slug==='minternet').signerSha256,'042708c6777ab8bb470df42c01e8f261bb3acea64365908cab6e3c7b3efff9f4');
assert.equal(projectPlatformStatus('Minternet').find(s=>s.id==='android').status,'verified-native');
const minternetWin=projectDownloads('Minternet').find(e=>e.platformId==='windows-x64');
assert.equal(minternetWin.channel,'desktop-native');
assert.equal(minternetWin.signed,false);
assert.equal(minternetWin.url,'https://github.com/marcusdhaynes/Minternet/releases/download/v0.3.1-build.1584-g4a4d4ef7/Minternet-Windows-Portable-v0.3.1-build.1584-g4a4d4ef7.exe');
assert.equal(minternetWin.sha256,'77b4978fe7e2444566dcdfcd15069eb1c56f86c8dcc91b8af40c0481626e6ba0');
assert.equal(minternetWin.sizeBytes,34068480);
assert.match(minternetWin.platform,/unsigned.*tested native browser.*native updater/);
assert.doesNotMatch(minternetWin.platform,/SUR container/);
assert.equal(projectPlatformStatus('Minternet').find(s=>s.id==='windows-x64').status,'verified-desktop-unsigned');
const mw=projectDownloads('MeTABolic').find(e=>e.platformId==='windows-x64');
assert.equal(mw.url,verifiedDesktopFallbacks[0].url);
assert.equal(mw.signed,false);
assert.equal(mw.url,'https://github.com/marcusdhaynes/MeTABolic/releases/download/windows-sur-v2-current-1000402-2833612/MeTABolic-windows-x64-unsigned-portable.exe');
assert.equal(mw.sha256,'fc8b36389ddbcbd262d66141486fdcfce2e3669ef00654f6c4ab25c3d09ca00c');
assert.equal(mw.sizeBytes,45063168);
assert.match(mw.platform,/unsigned.*authenticated content-only updates tested.*WebView2 required.*once replace existing EXE.*no metered or policy-size limit.*native EXE self-updates unqualified/);
assert.ok(projectDownloads('MeTABolic').some(e=>e.url==='https://github.com/marcusdhaynes/MeTABolic/releases/download/windows-factory-v1.0.0-20b0f13/MeTABolic-windows-x64-unsigned-portable.exe'),'previous Windows factory remains in all platforms');
assert.equal(projectPlatformIcons('MeTABolic','https://marcusdhaynes.github.io/MeTABolic/','MeTABolic').find(i=>i.id==='windows').url,mw.url);
assert.equal(projectPlatformStatus('MeTABolic').find(s=>s.id==='windows-x64').status,'verified-desktop-unsigned');
assert.throws(()=>validateDesktopFallback({...verifiedDesktopFallbacks[0],url:mw.url.replace(/\.exe$/,'.zip')}),/direct unsigned portable EXE/);
const axiomWin=projectDownloads('Axiom').find(e=>e.platformId==='windows-x64' && e.channel==='desktop-native');
assert.equal(axiomWin.signed,false);
assert.equal(axiomWin.url,'https://github.com/marcusdhaynes/Axiom/releases/download/windows-factory-v1.0.0-9c9f6c5/Axiom-windows-x64-unsigned-portable.exe');
assert.equal(axiomWin.sha256,'5dc22b5e3e20109817041853815575929414ca9dc589bb7206724e4c3affd273');
assert.equal(axiomWin.sizeBytes,10061312);
assert.match(axiomWin.platform,/unsigned.*offline compression and restoration tested.*desktop SUR updates pending/);
assert.equal(projectPlatformStatus('Axiom').find(s=>s.id==='windows-x64').status,'verified-desktop-unsigned');
assert.equal(projectPlatformIcons('Axiom','/axiom/','Axiom').find(i=>i.id==='windows').url,axiomWin.url);
const axiomLinux=projectDownloads('Axiom').find(e=>e.platformId==='linux-x64' && e.channel==='desktop-native');
assert.equal(axiomLinux.signed,false);
assert.equal(axiomLinux.kind,'appimage');
assert.equal(axiomLinux.url,'https://github.com/marcusdhaynes/Axiom/releases/download/linux-factory-v1.0.0-61d1fc1/Axiom-linux-x86_64-unsigned.AppImage');
assert.equal(axiomLinux.sha256,'d697a350238272b750254d48a660fb83f1cb121fb56eccf42e1aabcb4bdd4b46');
assert.equal(axiomLinux.sizeBytes,81660408);
assert.match(axiomLinux.platform,/unsigned.*Ubuntu 22\.04.*offline compression and restoration tested.*desktop SUR updates pending/);
assert.equal(projectPlatformStatus('Axiom').find(s=>s.id==='linux-x64').status,'verified-desktop-unsigned');
assert.equal(projectPlatformIcons('Axiom','/axiom/','Axiom').find(i=>i.id==='linux').url,axiomLinux.url);
const calliopenWin=projectDownloads('Calliopen').find(e=>e.platformId==='windows-x64' && e.channel==='desktop-native');
assert.equal(calliopenWin.signed,false);
assert.equal(calliopenWin.url,'https://github.com/marcusdhaynes/Calliopen/releases/download/windows-factory-v1.0.0-06b442d/Calliopen-windows-x64-unsigned-portable.exe');
assert.equal(calliopenWin.sha256,'fb42e5bb10d223801d04b22c0dca1e539c190d63835fe4830505bf9a1b14f1f7');
assert.equal(calliopenWin.sizeBytes,3313152);
assert.match(calliopenWin.platform,/unsigned.*guest manuscript\/layout\/autosave tested.*WebView2 required.*desktop updates unqualified/);
assert.equal(projectPlatformStatus('Calliopen').find(s=>s.id==='windows-x64').status,'verified-desktop-unsigned');
assert.equal(projectPlatformIcons('Calliopen','https://calliopen.com/','Calliopen').find(i=>i.id==='windows').url,calliopenWin.url);
const starbornWin=projectDownloads('Starborn').find(e=>e.platformId==='windows-x64' && e.channel==='desktop-native');
assert.equal(starbornWin.signed,false);
assert.equal(starbornWin.url,'https://github.com/marcusdhaynes/Starborn/releases/download/windows-factory-v0.1.0-6542eeb/Starborn-windows-x64-unsigned-portable.exe');
assert.equal(starbornWin.sha256,'a91536b0dbb65ddb5f42bf544860bc3d3de265dbad8e3552fa970f4c2f0e334e');
assert.equal(starbornWin.sizeBytes,3520512);
assert.match(starbornWin.platform,/unsigned.*offline character\/HP\/local-game persistence tested.*WebView2 required.*desktop updates unqualified/);
assert.equal(projectPlatformStatus('Starborn').find(s=>s.id==='windows-x64').status,'verified-desktop-unsigned');
assert.equal(projectPlatformIcons('Starborn','https://marcusdhaynes.github.io/Starborn/','Starborn').find(i=>i.id==='windows').url,starbornWin.url);
const sdgWin=projectDownloads('SDGGold').find(e=>e.platformId==='windows-x64' && e.channel==='desktop-native');
assert.equal(sdgWin.signed,false);
assert.equal(sdgWin.url,'https://github.com/marcusdhaynes/SDGGold/releases/download/windows-factory-v1.0.0-77d30a5/SDGGold-windows-x64-unsigned-portable.exe');
assert.equal(sdgWin.sha256,'9c51e48c992bad87c3b119c95190aae2c01fb2a2950d1a7615aff8c09ff42350');
assert.equal(sdgWin.sizeBytes,3528704);
assert.match(sdgWin.platform,/unsigned.*offline course import\/export\/progress tested.*WebView2 required.*no private course bundled.*desktop updates unavailable/);
assert.equal(projectPlatformStatus('SDGGold').find(s=>s.id==='windows-x64').status,'verified-desktop-unsigned');
assert.equal(projectPlatformIcons('SDGGold','https://marcusdhaynes.github.io/SDGGold/','SDGGold').find(i=>i.id==='windows').url,sdgWin.url);
const subvWin=projectDownloads('Subversion').find(e=>e.platformId==='windows-x64' && e.channel==='desktop-native');
assert.equal(subvWin.signed,false);
assert.equal(subvWin.url,'https://github.com/marcusdhaynes/Subversion/releases/download/windows-factory-v0.1.0-db86e2f/Subversion-windows-x64-unsigned-portable.exe');
assert.equal(subvWin.sha256,'eb401fe8652fa7d4abb951613f7fe15d6c564f49e9a73983645ec1044ac1c533');
assert.equal(subvWin.sizeBytes,3279360);
assert.match(subvWin.platform,/unsigned.*offline SRT editing\/reopen\/export tested.*WebView2 required.*desktop updates unqualified/);
assert.equal(projectPlatformStatus('Subversion').find(s=>s.id==='windows-x64').status,'verified-desktop-unsigned');
assert.equal(projectPlatformIcons('Subversion','https://marcusdhaynes.github.io/Subversion/','Subversion').find(i=>i.id==='windows').url,subvWin.url);
const phemeWin=projectDownloads('Pheme').find(e=>e.platformId==='windows-x64' && e.channel==='desktop-native');
assert.equal(phemeWin.signed,false);
assert.equal(phemeWin.url,'https://github.com/marcusdhaynes/Pheme/releases/download/windows-public-data-v1.0.0-0115432/Pheme-windows-x64-public-data-unsigned.exe');
assert.equal(phemeWin.sha256,'bf672e6a1768258fccbd9991c665929e6c994f464bcdb985bcf564d79ea92a0b');
assert.equal(phemeWin.sizeBytes,11622912);
assert.match(phemeWin.platform,/unsigned.*public news and offline cache tested.*WebView2 required.*account and desktop updates unavailable/);
assert.equal(projectPlatformStatus('Pheme').find(s=>s.id==='windows-x64').status,'verified-desktop-unsigned');
assert.equal(projectPlatformIcons('Pheme','https://marcusdhaynes.github.io/Pheme/','Pheme').find(i=>i.id==='windows').url,phemeWin.url);
const senWin=projectDownloads('Seneternal').find(e=>e.platformId==='windows-x64' && e.channel==='desktop-native');
assert.equal(senWin.signed,false);
assert.equal(senWin.url,'https://github.com/marcusdhaynes/Seneternal/releases/download/windows-factory-v0.1.0-759329a/Seneternal-windows-x64-unsigned-portable.exe');
assert.equal(senWin.sha256,'016d1b4ff5361299f1a359f3c65adb428e33061a92a1fb4ffe8e7ce6738efc12');
assert.equal(senWin.sizeBytes,25740800);
assert.match(senWin.platform,/unsigned.*offline tabletop\/deck\/coin\/D6\/restore tested.*WebView2 required.*desktop updates unqualified/);
assert.equal(projectPlatformStatus('Seneternal').find(s=>s.id==='windows-x64').status,'verified-desktop-unsigned');
assert.equal(projectPlatformIcons('Seneternal','https://seneternal.com/','Seneternal').find(i=>i.id==='windows').url,senWin.url);
const backupWin=projectDownloads('ChatGPTBackup').find(e=>e.platformId==='windows-x64' && e.channel==='desktop-native');
assert.equal(backupWin.signed,false);
assert.equal(backupWin.url,'https://github.com/marcusdhaynes/ChatGPTBackup/releases/download/windows-factory-v1.0.0-ff05320/ChatGPTBackup-Windows-x64-UNSIGNED-portable.exe');
assert.equal(backupWin.sha256,'4f9350906b38685e5a4faab52483b4115e82a711fdd7e18fa4040c65288e2ed1');
assert.equal(backupWin.sizeBytes,72006068);
assert.match(backupWin.platform,/unsigned.*local ZIP\/JSON archive reader tested.*WebView2 required.*reimport after closing.*desktop updates pending/);
assert.equal(projectPlatformStatus('ChatGPTBackup').find(s=>s.id==='windows-x64').status,'verified-desktop-unsigned');
assert.equal(projectPlatformIcons('ChatGPTBackup','/chatgptbackup/','ChatGPTBackup').find(i=>i.id==='windows').url,backupWin.url);
const ml=projectDownloads('MeTABolic').find(e=>e.platformId==='linux-x64' && e.channel==='desktop-native');
assert.equal(ml.signed,false);
assert.equal(ml.kind,'appimage');
assert.equal(ml.url,'https://github.com/marcusdhaynes/MeTABolic/releases/download/linux-sur-v2-current-1000402-9428283/MeTABolic-linux-x86_64-unsigned.AppImage');
assert.ok(projectDownloads('MeTABolic').some(e=>e.url==='https://github.com/marcusdhaynes/MeTABolic/releases/download/linux-appimage-v1.0.0-b57f9f1-unsigned/MeTABolic-linux-x86_64-unsigned.AppImage'),'previous Linux AppImage remains in all platforms');
assert.equal(ml.sha256,'273dd7247e6415bf6dfedef4105c8c81fdb87e8db60d3b06788df9307b39cd8e');
assert.equal(ml.sizeBytes,90163704);
assert.match(ml.platform,/unsigned.*Ubuntu 24\.04.*Mesa GLES2 and GStreamer base required.*authenticated content-only updates tested.*once replace existing AppImage.*no metered or policy-size limit.*native AppImage self-updates and other distributions unqualified/);
assert.equal(projectPlatformStatus('MeTABolic').find(s=>s.id==='linux-x64').status,'verified-desktop-unsigned');
assert.match(projectPlatformStatus('MeTABolic').find(s=>s.id==='linux-x64').text,/Tested Linux x64 AppImage.*GLIBC 2\.39/);
assert.throws(()=>validateDesktopFallback({...ml,url:ml.url.replace(/\.AppImage$/,'.zip')}),/qualified Linux x64 AppImage/);
assert.equal(projectPlatformIcons('MeTABolic','https://marcusdhaynes.github.io/MeTABolic/','MeTABolic').find(i=>i.id==='linux').url,ml.url);
// Keep the same pinned legacy archive downloads, but never report a
// checksum-verified ZIP as a standalone verified runtime or SUR update proof.
const legacyArchives = verifiedContainers.filter(e=>/\.zip$/i.test(e.url));
assert.equal(legacyArchives.length,37,'retained historical desktop archives');
assert.equal(createHash('sha256').update(legacyArchives.map(e=>e.url).sort().join('\n')).digest('hex'),
  '3e1ebb157a70a55ba262e071b433a2e953aba8af33536baed2e6450655e058f6','37 exact previously published archive URLs unchanged');
for (const archive of legacyArchives) {
  const asset=projectDownloads(archive.slug).find(x=>x.url===archive.url);
  assert.ok(asset, 'existing archive remains accessible');
  assert.equal(asset.channel,'archive');
  assert.match(asset.platform,/Archive, extract first.*build only; standalone runtime and SUR updates unverified/);
  assert.doesNotMatch(asset.platform,/Portable, no install/);
  assert.doesNotMatch(asset.platform,/ · SUR container$/);
  const status=projectPlatformStatus(archive.slug).find(x=>x.id===archive.platformId);
  const fallback=verifiedDesktopFallbacks.find(e=>e.slug===archive.slug && e.platformId===archive.platformId);
  assert.equal(status.status,fallback?'verified-desktop-unsigned':'archive-build-only');
  const app=projectRoute(archive.slug);
  const icons=projectPlatformIcons(app.repo,app.url,app.name);
  const group=archive.platformId.split('-')[0];
  const icon=icons.find(i=>i.id===group);
  assert.ok(icon.extras.some(d=>d.url===archive.url),'archive preserved as labelled secondary action');
  assert.ok(icon.url!==archive.url,'archival ZIP is never primary');
  if (!projectDownloads(archive.slug).some(d=>d.channel!=='archive' && (d.platformId||d.icon).startsWith(group))) {
    assert.equal(icon.available,false,'archive-only platform muted');
    assert.equal(icon.status,'archive-build-only');
    assert.match(icon.title,/legacy archive available in All platforms/);
    assert.equal(icon.url,undefined);
  }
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
assert.equal(projectLaunchHref('Calliopen','https://example.com/','/'),'/calliopen/'); // every app opens at somniel.com/<slug>/
assert.equal(projectLaunchHref('Axiom','https://example.com/','/'),'/axiom/'); // hosted mount is the app
assert.equal(projectLaunchHref('MeTABolic','https://example.com/','/'),'/metabolic/');
assert.equal(projectLaunchHref('Shellagram','https://example.com/','/'),'/shellagram/');
assert.equal(projectLaunchHref('Wishless','https://example.com/','/'),'/wishless/');
assert.equal(projectLaunchHref('MeTABolic','https://example.com/','/Somniel/'),'/Somniel/metabolic/');
assert.equal(projectLaunchHref('MeTABolic','https://example.com/','./'),'https://metabolic.somniel.com/'); // native fallback
assert.ok(knownProjectRoutes.every(a=>projectLaunchHref(a.repo,a.url,base)===base+a.slug+'/'),'all 23 apps launch at /<slug>/');
const catalog = await read('projects/index.html');
const detailMarkup = [...catalog.matchAll(/<details class="platform-status"[\s\S]*?<\/details>/g)].map(m=>m[0]).join('\n');
const primaryMarkup = [...catalog.matchAll(/<a\b[^>]*data-platform-group="[^"]+"[^>]*>/g)].map(m=>m[0]).join('\n');
for (const archive of legacyArchives) {
  assert.ok(detailMarkup.includes('href="'+archive.url+'"'),'static catalog details preserve '+archive.url);
  assert.ok(!primaryMarkup.includes('href="'+archive.url+'"'),'static catalog primary excludes '+archive.url);
}
assert.ok(primaryMarkup.includes('href="'+ma.url+'"'),'exact signed corrected MeTABolic primary APK');
assert.ok(primaryMarkup.includes('href="'+minternetWin.url+'"'),'exact Minternet portable EXE unchanged');
assert.ok(primaryMarkup.includes('href="'+minternetAndroid.url+'"'),'exact Minternet signed Android592 APK');
assert.ok(primaryMarkup.includes('href="'+mw.url+'"'),'exact new MeTABolic signed-content runtime direct EXE');
assert.ok(primaryMarkup.includes('href="'+axiomWin.url+'"'),'qualified direct Axiom native EXE');
assert.ok(primaryMarkup.includes('href="'+axiomLinux.url+'"'),'qualified direct Axiom native AppImage');
assert.ok(primaryMarkup.includes('href="'+calliopenWin.url+'"'),'qualified direct Calliopen native EXE');
assert.ok(primaryMarkup.includes('href="'+starbornWin.url+'"'),'qualified direct Starborn native EXE');
assert.ok(primaryMarkup.includes('href="'+ml.url+'"'),'qualified direct MeTABolic Linux AppImage');
assert.ok(primaryMarkup.includes('href="'+backupWin.url+'"'),'exact qualified direct ChatGPTBackup Windows factory');
assert.ok(primaryMarkup.includes('href="'+sdgWin.url+'"'),'qualified direct SDGGold native EXE');
assert.ok(primaryMarkup.includes('href="'+subvWin.url+'"'),'qualified direct Subversion native EXE');
assert.ok(primaryMarkup.includes('href="'+phemeWin.url+'"'),'qualified direct PHEME native EXE');
assert.ok(primaryMarkup.includes('href="'+senWin.url+'"'),'qualified direct Seneternal native EXE');
assert.ok(!primaryMarkup.includes('android-sur-v2-200433/MeTABolic-Android-SUR.apk'),'superseded factory APK not primary');
let mountedAxiom = false;
let mountedEnumu = false;
let mountedChatGPTBackup = false;
let count = 0;
for(const app of knownProjectRoutes){
  const launch = projectLaunchHref(app.repo, app.url, base);
  assert.ok(catalog.includes('href="'+launch+'"'), 'Card does not open actual app '+app.slug+' -> '+launch);
  assert.equal(launch, base + app.slug + '/', app.slug+' must open at somniel.com/<slug>/');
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
    assert.ok(html.includes('href="'+(app.kind==='source' ? app.origin : app.url)+'"'), app.slug+' handoff target');
    assert.ok(!html.includes('github.io'), app.slug+' handoff must never expose a GitHub Pages URL');
    if (app.kind==='handoff') assert.ok(html.includes('content="0;url='+app.url+'"'), app.slug+' instant redirect to its subdomain');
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
  assert.ok(icons.every(i=>!i.url || !/\.zip$/i.test(i.url)), app.slug+' primary icons never direct to archives');
  assert.deepEqual(icons.flatMap(i=>i.extras.map(d=>d.url)).concat(icons.filter(i=>i.download).map(i=>i.url)).sort(),projectDownloads(app.repo).map(d=>d.url).sort(),app.slug+' retains every native/archive action exactly once');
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
for (const [route,title] of [['crypto','Crypto | Somniel'],['games','Games | Somniel']]) {
  const html = await read(route + '/index.html');
  assert.ok(html.includes('<title>'+title+'</title>'), route+' page title');
  assert.ok(html.includes('id="root"'), route+' page is the SPA shell, not a directory index or handoff');
}
assert.ok((await read('games/index.html')).includes('href="'+base+'wishless/"'),'games page links Wishless detail page');
console.log('PASS: 23 project routes, crypto/games pages, protected catalog exclusions, exact download destinations; Axiom mount '+mountedAxiom);
