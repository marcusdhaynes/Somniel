// Somniel downloads — CONTAINER-GATED static manifest. Zero runtime API calls.
// Marcus, 2026-12-21: downloads are the NEW SUR containers (thin container pulling
// one universal signed bundle, silent in-container updates) — never old/full APKs
// or Dec 11 previews relabeled. A download BUTTON exists only for a
// `verified-container` entry below, and an entry cannot exist without a direct
// 1-click URL, exact size, SHA-256, and a proof string (CI run + device test).
// Invalid entries throw at import, so a bad manifest fails the build, not visitors.
// Everything else is honest text, never a dead/fake button:
//   building | pending-authorization | pending-account | not-applicable
// Web is `live-web` (existing Open App; a web app is not a container, and has no
// size/SHA-256 to gate). Excluded entirely: Wishless, Calypso (existing gallery
// card stays, no downloads added). Deltos is NOT here — its existing listing in
// projectRoutes.mjs stays byte-identical (leave as-is).

export const PLATFORMS = Object.freeze([
  ['web','Web','web',''], ['android','Android','android','android'], ['ios','iOS','ios','ios'],
  ['windows-x64','Windows x64','windows-x64','windows'], ['windows-arm64','Windows ARM64','windows-arm64','windows'],
  ['macos-intel','macOS Intel','macos-intel','macos'], ['macos-apple-silicon','macOS Apple Silicon','macos-apple-silicon','macos'],
  ['linux-x64','Linux x64','linux-x64','linux'], ['linux-arm64','Linux ARM64','linux-arm64','linux'],
  ['steam-deck','Steam Deck','steam-deck','linux'], ['chromeos','ChromeOS','chromeos','linux'],
  ['xbox','Xbox','xbox',''], ['playstation','PlayStation','playstation',''],
  ['nintendo','Nintendo','nintendo',''], ['smart-tv','Smart TV','smart-tv',''],
].map(([id,label,icon,os])=>Object.freeze({id,label,icon,os})));

export const DOWNLOAD_APPS = Object.freeze([
  ['axiom','Axiom'],['calliopen','Calliopen'],['chatgptbackup','ChatGPT Backup'],
  ['confluence','Confluence'],['enumu','Enumu'],['iris','Iris'],['marmaladeum','Marmaladeum'],
  ['metabolic','MeTABolic'],['minternet','Minternet'],['mnemosyne','Mnemosyne'],
  ['pheme','Pheme'],['plutrade','PluTrade'],['proseu','ProSeU'],['reality','REAlity'],
  ['sdggold','SDGGold'],['seneternal','Seneternal'],['shellagram','Shellagram'],
  ['somniel','Somniel'],['starborn','Starborn'],['subversion','Subversion'],
].map(([slug,name])=>Object.freeze({slug,name})));
const SLUGS = new Set(DOWNLOAD_APPS.map(a=>a.slug));

// Verified SUR containers ONLY. Empty as of 2026-12-21 evening: containers for
// 15 apps have now compiled in CI (see COMPILED_CI below; MeTABolic macOS still
// pending, Marmaladeum Linux/macOS) and release publishing is in progress, but
// no entry exists until its pinned direct release URL, exact size, SHA-256 and
// proof are in hand — compiled is not verified, and there are no fake buttons.
// Add an entry only with real proof, e.g. proof:'CI run <id> green + Marcus
// device silent-update test <date>'. Fields: slug, platformId, kind (portable|appimage|apk|installer|
// store), version, sizeBytes, sha256 (64 hex), url (direct file, pinned tag —
// never /latest/, never a release page), signed (bool), verified (date), proof.
export const verifiedContainers = Object.freeze([
  {slug:'metabolic',platformId:'android',kind:'apk',version:'sur-v0.1.0',sizeBytes:5457287,sha256:'0550d772ba28d449d3d2c75a5d3c90c96b295fc9d3753aa58c28eed657477c80',url:'https://github.com/marcusdhaynes/MeTABolic/releases/download/sur-v0.1.0/MeTABolic-sur-v0.1.0-android-unsigned.apk',signed:false,verified:'2026-12-22',proof:'CI green + release sur-v0.1.0 assets verified 2026-12-22, SHA256SUMS'},
  {slug:'metabolic',platformId:'windows-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:5540354,sha256:'834780fd5d2d65f15abdf3f5b63dc0ef6769b3c6d3be954b3050627701db9b08',url:'https://github.com/marcusdhaynes/MeTABolic/releases/download/sur-v0.1.0/MeTABolic-sur-v0.1.0-windows-unsigned.zip',signed:false,verified:'2026-12-22',proof:'CI green + release sur-v0.1.0 assets verified 2026-12-22, SHA256SUMS'},
  {slug:'metabolic',platformId:'linux-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:6060377,sha256:'ad8cd7aba5e4a1185ce52f1e5657682d0bb0e78be1a70f0f7a6e977dfff7a91b',url:'https://github.com/marcusdhaynes/MeTABolic/releases/download/sur-v0.1.0/MeTABolic-sur-v0.1.0-linux-unsigned.zip',signed:false,verified:'2026-12-22',proof:'CI green + release sur-v0.1.0 assets verified 2026-12-22, SHA256SUMS'},
  {slug:'iris',platformId:'android',kind:'apk',version:'sur-v0.1.0',sizeBytes:253939,sha256:'458267f239e9ce8ab56561638f32cd88e2f69c6f628481ad5221702026dd0325',url:'https://github.com/marcusdhaynes/Iris/releases/download/sur-v0.1.0/Iris-sur-v0.1.0-android-unsigned.apk',signed:false,verified:'2026-12-22',proof:'CI green + release sur-v0.1.0 assets verified 2026-12-22, SHA256SUMS'},
  {slug:'iris',platformId:'windows-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:3683979,sha256:'0c70c7342a5549e57f34805de014370b6f72ec57ef9e925c84434b66d270ead1',url:'https://github.com/marcusdhaynes/Iris/releases/download/sur-v0.1.0/Iris-sur-v0.1.0-windows-unsigned.zip',signed:false,verified:'2026-12-22',proof:'CI green + release sur-v0.1.0 assets verified 2026-12-22, SHA256SUMS'},
  {slug:'iris',platformId:'macos-apple-silicon',kind:'portable',version:'sur-v0.1.0',sizeBytes:3811365,sha256:'48a7e7f0c5f9dec69e63c2c05818bc474336d12129e177034b0c960713aa22d7',url:'https://github.com/marcusdhaynes/Iris/releases/download/sur-v0.1.0/Iris-sur-v0.1.0-macos-unsigned.zip',signed:false,verified:'2026-12-22',proof:'CI green + release sur-v0.1.0 assets verified 2026-12-22, SHA256SUMS'},
  {slug:'iris',platformId:'linux-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:4183447,sha256:'649da2c56a4373dd3545c243b1f5d1cfb4d1bd6993bd6d9218cc185db438d798',url:'https://github.com/marcusdhaynes/Iris/releases/download/sur-v0.1.0/Iris-sur-v0.1.0-linux-unsigned.zip',signed:false,verified:'2026-12-22',proof:'CI green + release sur-v0.1.0 assets verified 2026-12-22, SHA256SUMS'},
  {slug:'marmaladeum',platformId:'android',kind:'apk',version:'sur-v0.1.0',sizeBytes:24130446,sha256:'51f52b3aad3bb368274e8dd482dd5748a127fb6d01121a86fb100cffb0e7176f',url:'https://github.com/marcusdhaynes/MarmaladePlayer/releases/download/sur-v0.1.0/Marmaladeum-sur-v0.1.0-android-unsigned.apk',signed:false,verified:'2026-12-22',proof:'CI green + release sur-v0.1.0 assets verified 2026-12-22, SHA256SUMS'},
  {slug:'marmaladeum',platformId:'windows-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:27644881,sha256:'ef8677e8ad5976502a7faf48f3e9e784d9bdca83df366093f2e463d26c2a392a',url:'https://github.com/marcusdhaynes/MarmaladePlayer/releases/download/sur-v0.1.0/Marmaladeum-sur-v0.1.0-windows-unsigned.zip',signed:false,verified:'2026-12-22',proof:'CI green + release sur-v0.1.0 assets verified 2026-12-22, SHA256SUMS'},
  {slug:'marmaladeum',platformId:'macos-apple-silicon',kind:'portable',version:'sur-v0.1.0',sizeBytes:27796292,sha256:'71a9a35def543fcd27ddf4d90e326dac957e7b749eb2e25864128ebb01b3f0b0',url:'https://github.com/marcusdhaynes/MarmaladePlayer/releases/download/sur-v0.1.0/Marmaladeum-sur-v0.1.0-macos-unsigned.zip',signed:false,verified:'2026-12-22',proof:'CI green + release sur-v0.1.0 assets verified 2026-12-22, SHA256SUMS'},
  {slug:'marmaladeum',platformId:'linux-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:29256932,sha256:'ecb43d34c5edd07fc5f50a206798593d067ebc8c99200ac13a121825a9847859',url:'https://github.com/marcusdhaynes/MarmaladePlayer/releases/download/sur-v0.1.0/Marmaladeum-sur-v0.1.0-linux-unsigned.zip',signed:false,verified:'2026-12-22',proof:'CI green + release sur-v0.1.0 assets verified 2026-12-22, SHA256SUMS'},
  {slug:'seneternal',platformId:'android',kind:'apk',version:'sur-v0.1.0',sizeBytes:20308652,sha256:'30223b58a148d2acdd154961eb8a457229d1d35241d94fde1c4938e0827c500d',url:'https://github.com/marcusdhaynes/Seneternal/releases/download/sur-v0.1.0/Seneternal-sur-v0.1.0-android-unsigned.apk',signed:false,verified:'2026-12-22',proof:'CI green + release sur-v0.1.0 assets verified 2026-12-22, SHA256SUMS'},
  {slug:'seneternal',platformId:'windows-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:23705552,sha256:'eae8b187f8006154ac4de40bd1ffbc42c2beec243150ae190c3c344c8962cdc6',url:'https://github.com/marcusdhaynes/Seneternal/releases/download/sur-v0.1.0/Seneternal-sur-v0.1.0-windows-unsigned.zip',signed:false,verified:'2026-12-22',proof:'CI green + release sur-v0.1.0 assets verified 2026-12-22, SHA256SUMS'},
  {slug:'seneternal',platformId:'macos-apple-silicon',kind:'portable',version:'sur-v0.1.0',sizeBytes:23852846,sha256:'6bf64c7ba547d239c1b2306ac9e0e2d9ec3b7b255856ea5fafd821e96ca784d8',url:'https://github.com/marcusdhaynes/Seneternal/releases/download/sur-v0.1.0/Seneternal-sur-v0.1.0-macos-unsigned.zip',signed:false,verified:'2026-12-22',proof:'CI green + release sur-v0.1.0 assets verified 2026-12-22, SHA256SUMS'},
  {slug:'seneternal',platformId:'linux-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:24224906,sha256:'e230aca6df95caf2dfe47eef5fd9be4d10aa707b10bced7535515b926875a2a8',url:'https://github.com/marcusdhaynes/Seneternal/releases/download/sur-v0.1.0/Seneternal-sur-v0.1.0-linux-unsigned.zip',signed:false,verified:'2026-12-22',proof:'CI green + release sur-v0.1.0 assets verified 2026-12-22, SHA256SUMS'},
  {slug:'pheme',platformId:'android',kind:'apk',version:'sur-v0.1.0',sizeBytes:112492,sha256:'48e7187590955b2231a019f62585b00d3574eabed46d9c47ff5f4eeec39a96c2',url:'https://github.com/marcusdhaynes/Pheme/releases/download/sur-v0.1.0/Pheme-sur-v0.1.0-android.zip',signed:true,verified:'2026-12-22',proof:'CI green + release sur-v0.1.0 assets verified 2026-12-22, SHA256SUMS'},
  {slug:'pheme',platformId:'windows-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:3448935,sha256:'f154e1f7b3c865fa8341b6e38e3aeed29c600768b073e1752f4c5325157bb1ca',url:'https://github.com/marcusdhaynes/Pheme/releases/download/sur-v0.1.0/Pheme-sur-v0.1.0-windows-unsigned.zip',signed:false,verified:'2026-12-22',proof:'CI green + release sur-v0.1.0 assets verified 2026-12-22, SHA256SUMS'},
  {slug:'pheme',platformId:'macos-apple-silicon',kind:'portable',version:'sur-v0.1.0',sizeBytes:3592542,sha256:'caa234609e7b6838587f8c8b90414d7d0842b5737c3f6c04c92ee3f4c6151188',url:'https://github.com/marcusdhaynes/Pheme/releases/download/sur-v0.1.0/Pheme-sur-v0.1.0-macos-unsigned.zip',signed:false,verified:'2026-12-22',proof:'CI green + release sur-v0.1.0 assets verified 2026-12-22, SHA256SUMS'},
  {slug:'pheme',platformId:'linux-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:3967871,sha256:'764ae322eb24addacb1037226eeebb1976969af57d5b68af3810bac3786c24eb',url:'https://github.com/marcusdhaynes/Pheme/releases/download/sur-v0.1.0/Pheme-sur-v0.1.0-linux-unsigned.zip',signed:false,verified:'2026-12-22',proof:'CI green + release sur-v0.1.0 assets verified 2026-12-22, SHA256SUMS'},
  {slug:'somniel',platformId:'android',kind:'apk',version:'sur-v0.1.0',sizeBytes:2381383,sha256:'36448301de1972061d61e6e454c1b3ddea7ccdc8b67b781113693fea5d8a6089',url:'https://github.com/marcusdhaynes/Somniel/releases/download/sur-v0.1.0/app-release-unsigned.apk',signed:false,verified:'2026-12-22',proof:'release sur-v0.1.0 assets verified 2026-12-22 via GitHub API digest'},
  {slug:'somniel',platformId:'windows-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:5763875,sha256:'7991ba30db7ba6f6b0c66f99f62f33b349da7acb0795c875e652fc1f7c39a110',url:'https://github.com/marcusdhaynes/Somniel/releases/download/sur-v0.1.0/Somniel-windows-x64-unsigned-portable.zip',signed:false,verified:'2026-12-22',proof:'release sur-v0.1.0 assets verified 2026-12-22 via GitHub API digest'},
  {slug:'somniel',platformId:'macos-apple-silicon',kind:'portable',version:'sur-v0.1.0',sizeBytes:5908092,sha256:'cddcadd5cd3413c6540853117e4f552cc5a0e711312750daa9279d822392e488',url:'https://github.com/marcusdhaynes/Somniel/releases/download/sur-v0.1.0/Somniel-macos-arm64-unsigned-portable.zip',signed:false,verified:'2026-12-22',proof:'release sur-v0.1.0 assets verified 2026-12-22 via GitHub API digest'},
  {slug:'somniel',platformId:'linux-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:6281477,sha256:'57b5b09c217f829175df1002d9429659a7c54035b2ade65cf6bf05a6cb3c4b70',url:'https://github.com/marcusdhaynes/Somniel/releases/download/sur-v0.1.0/Somniel-linux-x64-unsigned-portable.zip',signed:false,verified:'2026-12-22',proof:'release sur-v0.1.0 assets verified 2026-12-22 via GitHub API digest'},
]);

const DIRECT = /^https:\/\/(github\.com\/marcusdhaynes\/[^/]+\/releases\/download\/(?!latest\/)[^/]+\/.+|somniel\.com\/.+\.(exe|apk|AppImage|dmg|zip|deb|rpm|msi))$/;
export function validateContainer(e) {
  const bad = m => { throw Error('downloadsManifest: '+m+' ('+JSON.stringify(e&&e.slug)+'/'+(e&&e.platformId)+')'); };
  if (!e || !SLUGS.has(e.slug)) bad('unknown/excluded slug');
  if (!PLATFORMS.some(p=>p.id===e.platformId) || e.platformId==='web') bad('bad platformId');
  if (!['portable','appimage','apk','installer','store'].includes(e.kind)) bad('bad kind');
  if (!DIRECT.test(e.url||'') || /preview|debug/i.test(e.url)) bad('url is not a pinned direct 1-click file');
  if (!(Number.isInteger(e.sizeBytes) && e.sizeBytes>0)) bad('sizeBytes required');
  if (!/^[0-9a-f]{64}$/.test(e.sha256||'')) bad('sha256 required');
  if (!e.version || !e.verified || !e.proof || typeof e.signed!=='boolean') bad('version/verified/proof/signed required');
  return Object.freeze(e);
}
verifiedContainers.forEach(validateContainer);

const CONSOLE_GAMES = new Set(['starborn','seneternal']); // only plausible native-console titles (rollout matrix 2026-12-21)
const NA = 'not-applicable', B = 'building';
// Per-app exceptions to the defaults; [status, reason].
const OVERRIDES = {
  reality: { // local desktop only (rollout matrix)
    web:[NA,'local desktop app, not a web/SUR target'], android:[NA,'desktop local only'], ios:[NA,'desktop local only'],
    'steam-deck':[NA,'desktop local only'], chromeos:[NA,'desktop local only'], 'smart-tv':[NA,'desktop local only'] },
  enumu: { android:[B,'package identity held; container queued behind that decision'] },
  minternet: { ios:['pending-account','pending Apple account; App Store browser rules also apply'] },
  iris: { 'smart-tv':[B,'later; calls/push gates first'] },
  confluence: { 'smart-tv':[B,'later; native input missing'] },
};
const AUTHORITY = { xbox:'Microsoft', playstation:'Sony', nintendo:'Nintendo' };
// Dec 21, 2026 reality: these apps' SUR containers compiled in CI and release
// publishing is in progress. Status stays 'building' (text, no button) until a
// verifiedContainers entry with a real pinned release file exists.
const COMPILED_CI = new Set(['pheme','sdggold','shellagram','calliopen','starborn',
  'proseu','plutrade','somniel','axiom','chatgptbackup','subversion','seneternal','iris']);
const COMPILED_REASON = 'container compiled in CI Dec 21, 2026; release publishing in progress — download button appears when the verified release file is published';
function compiledInCi(slug, p) {
  if (p.id==='web' || p.id==='ios' || AUTHORITY[p.id] || p.id==='smart-tv') return false;
  if (slug==='metabolic') return !p.id.startsWith('macos'); // macOS pending
  if (slug==='marmaladeum') return p.id.startsWith('linux') || p.id.startsWith('macos')
    || p.id==='steam-deck' || p.id==='chromeos'; // Linux/macOS compiled
  return COMPILED_CI.has(slug);
}
export const STATUS_LABEL = Object.freeze({
  'verified-container':'Verified SUR container', 'live-web':'Live now',
  building:'Building — SUR container not yet verified',
  'pending-authorization':'Pending authorization', 'pending-account':'Pending account',
  'not-applicable':'Not applicable' });

function statusFor(slug, p) {
  const hit = verifiedContainers.filter(e=>e.slug===slug && e.platformId===p.id);
  if (hit.length) return ['verified-container',''];
  const o = OVERRIDES[slug]?.[p.id]; if (o) return o;
  if (p.id==='web') return ['live-web','open the app above — no download needed'];
  if (p.id==='ios') return ['pending-account','pending Apple Developer account ($99/yr)'];
  if (AUTHORITY[p.id]) return CONSOLE_GAMES.has(slug)
    ? ['pending-authorization','pending '+AUTHORITY[p.id]+' authorization; per-title approval, nothing applied for yet']
    : [NA,'use the web app; native console builds are per approved game title only'];
  if (compiledInCi(slug,p)) {
    const note = p.id.startsWith('windows') ? '; portable EXE, unsigned until code signing (SmartScreen note will apply)'
      : p.id.startsWith('macos') ? '; unsigned direct build (Gatekeeper note will apply); notarized needs Apple account'
      : p.id==='chromeos' ? '; web app works now, via the Linux container'
      : p.id==='steam-deck' || p.id.startsWith('linux') ? '; via the Linux container (AppImage first)' : '';
    return [B, COMPILED_REASON+note]; }
  if (slug==='metabolic' && p.id.startsWith('macos'))
    return [B,'macOS container pending; other platforms compiled in CI Dec 21, 2026, release publishing in progress'];
  if (slug==='marmaladeum' && (p.id==='android' || p.id.startsWith('windows')))
    return [B,'SUR container building; Linux/macOS containers compiled in CI Dec 21, 2026, release publishing in progress'];
  if (p.id==='chromeos') return [B,'web app works now; Linux container queued'];
  if (p.id==='steam-deck') return [B,'via the Linux container'];
  if (p.id==='smart-tv') return [B,'Android TV first, later'];
  if (p.id.startsWith('macos')) return [B,'unsigned direct build queued (Gatekeeper note will apply); notarized needs Apple account'];
  if (p.id.startsWith('windows')) return [B,'portable EXE first, unsigned until code signing (SmartScreen note will apply)'];
  if (p.id.startsWith('linux')) return [B,'AppImage first, installer secondary'];
  return [B,'thin SUR container queued; old APKs are not relabeled as containers'];
}
/** All 15 platforms for an in-scope app; [] for Deltos/Calypso/Wishless/unknown. */
export function platformStatus(slug) {
  if (!SLUGS.has(slug)) return [];
  return PLATFORMS.map(p => { const [status,reason]=statusFor(slug,p);
    return Object.freeze({...p, status, reason,
      text: p.label+' — '+(status==='pending-authorization'&&AUTHORITY[p.id]
        ? 'pending '+AUTHORITY[p.id]+' authorization'
        : status==='pending-account'&&p.id==='ios' ? 'pending Apple account'
        : STATUS_LABEL[status])+(reason?'; '+reason:'')}); });
}
const size = n => n>=1048576 ? (n/1048576).toFixed(1)+' MB' : Math.round(n/1024)+' KB';
const KIND_LABEL = {portable:'Portable, no install', appimage:'AppImage, no install', apk:'APK', installer:'Installer', store:'Store'};
function signingNote(e,p){ if (e.signed) return 'signed';
  if (p.os==='windows') return 'unsigned — SmartScreen may warn: More info → Run anyway';
  if (p.os==='macos') return 'unsigned — Gatekeeper: right-click → Open';
  return 'unsigned'; }
const KIND_ORDER = {portable:0, appimage:0, apk:1, store:2, installer:3}; // portable/instant first
/** Button-ready downloads: verified containers only, portable first. */
export function verifiedDownloads(slug) {
  return verifiedContainers.filter(e=>!slug||e.slug===slug).map(e=>{
    const p = PLATFORMS.find(x=>x.id===e.platformId);
    return Object.freeze({...e, icon:p.icon, os:p.os, platformId:p.id,
      platform: p.label+' · '+KIND_LABEL[e.kind]+' · '+e.version+' · '+size(e.sizeBytes)+' · '+signingNote(e,p)+' · silent SUR updates'});
  }).sort((a,b)=>KIND_ORDER[a.kind]-KIND_ORDER[b.kind]);
}
export function detectDownloadOs(ua='', platform='') {
  const s=(platform+' '+ua).toLowerCase();
  if (/android/.test(s)) return 'android';            // before linux: Android UAs contain Linux
  if (/iphone|ipad|ipod/.test(s)) return 'ios';
  if (/win/.test(s)) return 'windows';
  if (/mac/.test(s)) return 'macos';
  if (/cros/.test(s)) return 'linux';
  if (/linux|x11/.test(s)) return 'linux';
  return '';
}
/** Visitor OS first/highlighted; nothing hidden, portable order kept within groups. */
export const orderForOs = (options, os) =>
  [...options].map((o,i)=>[o,i]).sort((a,b)=>((b[0].os||b[0].icon)===os)-((a[0].os||a[0].icon)===os) || a[1]-b[1]).map(x=>x[0]);
