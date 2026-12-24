// Somniel downloads — VERIFIED static manifest. Zero runtime API calls.
// The SUR container lane remains separate from verified native APK fallbacks.
// Existing native APKs reappear as signed direct downloads while SUR is qualified; never
// relabel a native APK as SUR or advertise an unsigned/debug/preview Android file.
// A button requires a pinned direct URL, exact byte size, SHA-256 and proof.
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
  {"slug":"metabolic","platformId":"android","kind":"apk","version":"android-sur-v2-200433","sizeBytes":5556988,"sha256":"1f97c2736db1550224934721b44fc99a7f2acfcb316276d4593c697e19029801","url":"https://github.com/marcusdhaynes/MeTABolic/releases/download/android-sur-v2-200433/MeTABolic-Android-SUR.apk","signed":true,"signerSha256":"324a91539cc282d682124b59cdb78e2a58e0be1552946a8d5ec2c073772db28e","verified":"2026-12-24","proof":"Exact permanent signed 200423→200433 Android14/16 committed-slot upgrades preserve installation, data, authentic signed build1000364 and native bridges; real Google/Telegram authorization starts, dynamic provider switches and synthetic callback/session tests passed runs51524840004/job159236959913 and51525877578/job159240378862; exact public signer/package/version/SHA verified run51526921337/job159243795680. No APK reinstall for future provider changes."},
  {slug:'metabolic',platformId:'linux-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:6060377,sha256:'ad8cd7aba5e4a1185ce52f1e5657682d0bb0e78be1a70f0f7a6e977dfff7a91b',url:'https://github.com/marcusdhaynes/MeTABolic/releases/download/sur-v0.1.0/MeTABolic-sur-v0.1.0-linux-unsigned.zip',signed:false,verified:'2026-12-22',proof:'CI green + release sur-v0.1.0 assets verified 2026-12-22, SHA256SUMS'},
  {slug:'iris',platformId:'windows-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:3683979,sha256:'0c70c7342a5549e57f34805de014370b6f72ec57ef9e925c84434b66d270ead1',url:'https://github.com/marcusdhaynes/Iris/releases/download/sur-v0.1.0/Iris-sur-v0.1.0-windows-unsigned.zip',signed:false,verified:'2026-12-22',proof:'CI green + release sur-v0.1.0 assets verified 2026-12-22, SHA256SUMS'},
  {slug:'iris',platformId:'macos-apple-silicon',kind:'portable',version:'sur-v0.1.0',sizeBytes:3811365,sha256:'48a7e7f0c5f9dec69e63c2c05818bc474336d12129e177034b0c960713aa22d7',url:'https://github.com/marcusdhaynes/Iris/releases/download/sur-v0.1.0/Iris-sur-v0.1.0-macos-unsigned.zip',signed:false,verified:'2026-12-22',proof:'CI green + release sur-v0.1.0 assets verified 2026-12-22, SHA256SUMS'},
  {slug:'iris',platformId:'linux-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:4183447,sha256:'649da2c56a4373dd3545c243b1f5d1cfb4d1bd6993bd6d9218cc185db438d798',url:'https://github.com/marcusdhaynes/Iris/releases/download/sur-v0.1.0/Iris-sur-v0.1.0-linux-unsigned.zip',signed:false,verified:'2026-12-22',proof:'CI green + release sur-v0.1.0 assets verified 2026-12-22, SHA256SUMS'},
  {slug:'marmaladeum',platformId:'windows-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:27644881,sha256:'ef8677e8ad5976502a7faf48f3e9e784d9bdca83df366093f2e463d26c2a392a',url:'https://github.com/marcusdhaynes/MarmaladePlayer/releases/download/sur-v0.1.0/Marmaladeum-sur-v0.1.0-windows-unsigned.zip',signed:false,verified:'2026-12-22',proof:'CI green + release sur-v0.1.0 assets verified 2026-12-22, SHA256SUMS'},
  {slug:'marmaladeum',platformId:'macos-apple-silicon',kind:'portable',version:'sur-v0.1.0',sizeBytes:27796292,sha256:'71a9a35def543fcd27ddf4d90e326dac957e7b749eb2e25864128ebb01b3f0b0',url:'https://github.com/marcusdhaynes/MarmaladePlayer/releases/download/sur-v0.1.0/Marmaladeum-sur-v0.1.0-macos-unsigned.zip',signed:false,verified:'2026-12-22',proof:'CI green + release sur-v0.1.0 assets verified 2026-12-22, SHA256SUMS'},
  {slug:'marmaladeum',platformId:'linux-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:29256932,sha256:'ecb43d34c5edd07fc5f50a206798593d067ebc8c99200ac13a121825a9847859',url:'https://github.com/marcusdhaynes/MarmaladePlayer/releases/download/sur-v0.1.0/Marmaladeum-sur-v0.1.0-linux-unsigned.zip',signed:false,verified:'2026-12-22',proof:'CI green + release sur-v0.1.0 assets verified 2026-12-22, SHA256SUMS'},
  {slug:'seneternal',platformId:'windows-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:23705552,sha256:'eae8b187f8006154ac4de40bd1ffbc42c2beec243150ae190c3c344c8962cdc6',url:'https://github.com/marcusdhaynes/Seneternal/releases/download/sur-v0.1.0/Seneternal-sur-v0.1.0-windows-unsigned.zip',signed:false,verified:'2026-12-22',proof:'CI green + release sur-v0.1.0 assets verified 2026-12-22, SHA256SUMS'},
  {slug:'seneternal',platformId:'macos-apple-silicon',kind:'portable',version:'sur-v0.1.0',sizeBytes:23852846,sha256:'6bf64c7ba547d239c1b2306ac9e0e2d9ec3b7b255856ea5fafd821e96ca784d8',url:'https://github.com/marcusdhaynes/Seneternal/releases/download/sur-v0.1.0/Seneternal-sur-v0.1.0-macos-unsigned.zip',signed:false,verified:'2026-12-22',proof:'CI green + release sur-v0.1.0 assets verified 2026-12-22, SHA256SUMS'},
  {slug:'seneternal',platformId:'linux-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:24224906,sha256:'e230aca6df95caf2dfe47eef5fd9be4d10aa707b10bced7535515b926875a2a8',url:'https://github.com/marcusdhaynes/Seneternal/releases/download/sur-v0.1.0/Seneternal-sur-v0.1.0-linux-unsigned.zip',signed:false,verified:'2026-12-22',proof:'CI green + release sur-v0.1.0 assets verified 2026-12-22, SHA256SUMS'},
  {slug:'pheme',platformId:'windows-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:3448935,sha256:'f154e1f7b3c865fa8341b6e38e3aeed29c600768b073e1752f4c5325157bb1ca',url:'https://github.com/marcusdhaynes/Pheme/releases/download/sur-v0.1.0/Pheme-sur-v0.1.0-windows-unsigned.zip',signed:false,verified:'2026-12-22',proof:'CI green + release sur-v0.1.0 assets verified 2026-12-22, SHA256SUMS'},
  {slug:'pheme',platformId:'macos-apple-silicon',kind:'portable',version:'sur-v0.1.0',sizeBytes:3592542,sha256:'caa234609e7b6838587f8c8b90414d7d0842b5737c3f6c04c92ee3f4c6151188',url:'https://github.com/marcusdhaynes/Pheme/releases/download/sur-v0.1.0/Pheme-sur-v0.1.0-macos-unsigned.zip',signed:false,verified:'2026-12-22',proof:'CI green + release sur-v0.1.0 assets verified 2026-12-22, SHA256SUMS'},
  {slug:'pheme',platformId:'linux-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:3967871,sha256:'764ae322eb24addacb1037226eeebb1976969af57d5b68af3810bac3786c24eb',url:'https://github.com/marcusdhaynes/Pheme/releases/download/sur-v0.1.0/Pheme-sur-v0.1.0-linux-unsigned.zip',signed:false,verified:'2026-12-22',proof:'CI green + release sur-v0.1.0 assets verified 2026-12-22, SHA256SUMS'},
  {slug:'somniel',platformId:'windows-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:5763875,sha256:'7991ba30db7ba6f6b0c66f99f62f33b349da7acb0795c875e652fc1f7c39a110',url:'https://github.com/marcusdhaynes/Somniel/releases/download/sur-v0.1.0/Somniel-windows-x64-unsigned-portable.zip',signed:false,verified:'2026-12-22',proof:'release sur-v0.1.0 assets verified 2026-12-22 via GitHub API digest'},
  {slug:'somniel',platformId:'macos-apple-silicon',kind:'portable',version:'sur-v0.1.0',sizeBytes:5908092,sha256:'cddcadd5cd3413c6540853117e4f552cc5a0e711312750daa9279d822392e488',url:'https://github.com/marcusdhaynes/Somniel/releases/download/sur-v0.1.0/Somniel-macos-arm64-unsigned-portable.zip',signed:false,verified:'2026-12-22',proof:'release sur-v0.1.0 assets verified 2026-12-22 via GitHub API digest'},
  {slug:'somniel',platformId:'linux-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:6281477,sha256:'57b5b09c217f829175df1002d9429659a7c54035b2ade65cf6bf05a6cb3c4b70',url:'https://github.com/marcusdhaynes/Somniel/releases/download/sur-v0.1.0/Somniel-linux-x64-unsigned-portable.zip',signed:false,verified:'2026-12-22',proof:'release sur-v0.1.0 assets verified 2026-12-22 via GitHub API digest'},
  {slug:'shellagram',platformId:'linux-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:3938202,sha256:'7537ce7c2168910c7e9ecf602ccdf1678dc30fd97c0cc5ae35d97755eabd26f4',url:'https://github.com/marcusdhaynes/Shellagram/releases/download/sur-v0.1.0/Shellagram-linux-x64-unsigned-portable.zip',signed:false,verified:'2026-12-22',proof:'release sur-v0.1.0 assets verified 2026-12-22 via GitHub API digest'},
  {slug:'shellagram',platformId:'windows-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:3420251,sha256:'96665d96104f02280c7901c05c23fc1736c2df73f7cabba882dd12586e9cf0c4',url:'https://github.com/marcusdhaynes/Shellagram/releases/download/sur-v0.1.0/Shellagram-windows-x64-unsigned-portable.zip',signed:false,verified:'2026-12-22',proof:'release sur-v0.1.0 assets verified 2026-12-22 via GitHub API digest'},
  {slug:'calliopen',platformId:'linux-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:4146286,sha256:'61c2270d2b11991cf4272bcf1b1961220cb2b6a920ffdd1fbc8686fa2c279206',url:'https://github.com/marcusdhaynes/Calliopen/releases/download/sur-v0.1.0/Calliopen-linux-x64-unsigned-portable.zip',signed:false,verified:'2026-12-22',proof:'release sur-v0.1.0 assets verified 2026-12-22 via GitHub API digest'},
  {slug:'calliopen',platformId:'windows-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:3628118,sha256:'08305a6447cddafb3a10fddc935cad02e0f7f8e31eee9b0514f86bdfc5e367af',url:'https://github.com/marcusdhaynes/Calliopen/releases/download/sur-v0.1.0/Calliopen-windows-x64-unsigned-portable.zip',signed:false,verified:'2026-12-22',proof:'release sur-v0.1.0 assets verified 2026-12-22 via GitHub API digest'},
  {slug:'starborn',platformId:'linux-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:4390426,sha256:'88c1940d128831abe453df0406e7100fff1928251f0c3bae51f3f7498930cc7b',url:'https://github.com/marcusdhaynes/Starborn/releases/download/sur-v0.1.0/Starborn-linux-x64-unsigned-portable.zip',signed:false,verified:'2026-12-22',proof:'release sur-v0.1.0 assets verified 2026-12-22 via GitHub API digest'},
  {slug:'starborn',platformId:'windows-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:3872654,sha256:'c56f0b226eaaf5c038177cf28907241c879d2eaa17349319aea979988bd5423a',url:'https://github.com/marcusdhaynes/Starborn/releases/download/sur-v0.1.0/Starborn-windows-x64-unsigned-portable.zip',signed:false,verified:'2026-12-22',proof:'release sur-v0.1.0 assets verified 2026-12-22 via GitHub API digest'},
  {slug:'proseu',platformId:'linux-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:4801733,sha256:'ff8a32886f1564fe8a9795bd11aba9548b69ca1b321a4fb6225415c992f5717f',url:'https://github.com/marcusdhaynes/ProSeU/releases/download/sur-v0.1.0/ProSeU-linux-x64-unsigned-portable.zip',signed:false,verified:'2026-12-22',proof:'release sur-v0.1.0 assets verified 2026-12-22 via GitHub API digest'},
  {slug:'proseu',platformId:'macos-apple-silicon',kind:'portable',version:'sur-v0.1.0',sizeBytes:4428309,sha256:'e0431638a1836a2b120fa28d8bc168d97f858d7760ea7fd62acdbc95516b4879',url:'https://github.com/marcusdhaynes/ProSeU/releases/download/sur-v0.1.0/ProSeU-macos-arm64-unsigned-portable.zip',signed:false,verified:'2026-12-22',proof:'release sur-v0.1.0 assets verified 2026-12-22 via GitHub API digest'},
  {slug:'proseu',platformId:'windows-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:4284374,sha256:'da7fc0d95874fc726e81c65e43f95096d46d4480628bd8715ec55cd11ac4dfe3',url:'https://github.com/marcusdhaynes/ProSeU/releases/download/sur-v0.1.0/ProSeU-windows-x64-unsigned-portable.zip',signed:false,verified:'2026-12-22',proof:'release sur-v0.1.0 assets verified 2026-12-22 via GitHub API digest'},
  {slug:'plutrade',platformId:'linux-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:4657184,sha256:'6b472fbc257676578071591afe72df8640dc583314aec0e57cc8a51016a82db9',url:'https://github.com/marcusdhaynes/PluTrade/releases/download/sur-v0.1.0/PluTrade-linux-x64-unsigned-portable.zip',signed:false,verified:'2026-12-22',proof:'release sur-v0.1.0 assets verified 2026-12-22 via GitHub API digest'},
  {slug:'plutrade',platformId:'macos-apple-silicon',kind:'portable',version:'sur-v0.1.0',sizeBytes:4282487,sha256:'96aeb63f2fdb2802155ad45616aaca76a40dea84debeec3a9ac611e08f5cb16f',url:'https://github.com/marcusdhaynes/PluTrade/releases/download/sur-v0.1.0/PluTrade-macos-arm64-unsigned-portable.zip',signed:false,verified:'2026-12-22',proof:'release sur-v0.1.0 assets verified 2026-12-22 via GitHub API digest'},
  {slug:'plutrade',platformId:'windows-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:4138018,sha256:'8cf2633307aef8c5096fb1ae900b8abeedc1ff7130407c4d41c072898e983c26',url:'https://github.com/marcusdhaynes/PluTrade/releases/download/sur-v0.1.0/PluTrade-windows-x64-unsigned-portable.zip',signed:false,verified:'2026-12-22',proof:'release sur-v0.1.0 assets verified 2026-12-22 via GitHub API digest'},
  {slug:'axiom',platformId:'linux-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:4246541,sha256:'9f8c2b2011b56e5e4987967f841ca4f0fd81ea474ef9d462f85c212af7e028ad',url:'https://github.com/marcusdhaynes/Axiom/releases/download/sur-v0.1.0/Axiom-linux-x64-unsigned-portable.zip',signed:false,verified:'2026-12-22',proof:'release sur-v0.1.0 assets verified 2026-12-22 via GitHub API digest'},
  {slug:'axiom',platformId:'windows-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:3726850,sha256:'750baf5915a9cec1fb31a5f1f2225fcbfae6efce110b53d386bac13f820e5a03',url:'https://github.com/marcusdhaynes/Axiom/releases/download/sur-v0.1.0/Axiom-windows-x64-unsigned-portable.zip',signed:false,verified:'2026-12-22',proof:'release sur-v0.1.0 assets verified 2026-12-22 via GitHub API digest'},
  {slug:'subversion',platformId:'linux-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:4115174,sha256:'bf82dcb440b50ee184f571e0810667c39da5806dd091fc68a94451b391b541e1',url:'https://github.com/marcusdhaynes/Subversion/releases/download/sur-v0.1.0/Subversion-linux-x64-unsigned-portable.zip',signed:false,verified:'2026-12-22',proof:'release sur-v0.1.0 assets verified 2026-12-22 via GitHub API digest'},
  {slug:'subversion',platformId:'windows-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:3594710,sha256:'b1e451ea079ef6cc2ce450c443bc2fb17a9eed4aea88a5016c346b5a76594a95',url:'https://github.com/marcusdhaynes/Subversion/releases/download/sur-v0.1.0/Subversion-windows-x64-unsigned-portable.zip',signed:false,verified:'2026-12-22',proof:'release sur-v0.1.0 assets verified 2026-12-22 via GitHub API digest'},
  {slug:'chatgptbackup',platformId:'linux-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:3951163,sha256:'9dfeaf476da7c103a499f133f3839bd809d427248c295214da705357a389bbd9',url:'https://github.com/marcusdhaynes/ChatGPTBackup/releases/download/sur-v0.1.0/ChatGPTBackup-sur-v0.1.0-linux-unsigned.zip',signed:false,verified:'2026-12-22',proof:'release sur-v0.1.0 published 2026-12-22, assets verified via GitHub API digest'},
  {slug:'chatgptbackup',platformId:'macos-apple-silicon',kind:'portable',version:'sur-v0.1.0',sizeBytes:3577687,sha256:'88a1a5a1014f34154d18904437e1167bf104bbd957a3a80d266a49c8fdaeb9da',url:'https://github.com/marcusdhaynes/ChatGPTBackup/releases/download/sur-v0.1.0/ChatGPTBackup-sur-v0.1.0-macos-unsigned.zip',signed:false,verified:'2026-12-22',proof:'release sur-v0.1.0 published 2026-12-22, assets verified via GitHub API digest'},
  {slug:'chatgptbackup',platformId:'windows-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:3430166,sha256:'859f7de565a0db26c130063d6511222b8db34f61360d85a5213a8c101fce9c29',url:'https://github.com/marcusdhaynes/ChatGPTBackup/releases/download/sur-v0.1.0/ChatGPTBackup-sur-v0.1.0-windows-unsigned.zip',signed:false,verified:'2026-12-22',proof:'release sur-v0.1.0 published 2026-12-22, assets verified via GitHub API digest'},
  {slug:'sdggold',platformId:'linux-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:4054178,sha256:'9070fa40efe37d2d05c228d07d022ba1d9f0c8b6e1d7b5922d757d97b585f486',url:'https://github.com/marcusdhaynes/SDGGold/releases/download/sur-v0.1.0/SDGGold-linux-x64-unsigned-portable.zip',signed:false,verified:'2026-12-22',proof:'release sur-v0.1.0 published 2026-12-22, assets verified via GitHub API digest'},
  {slug:'sdggold',platformId:'windows-x64',kind:'portable',version:'sur-v0.1.0',sizeBytes:3546820,sha256:'21c0bcd8ee4864d026d9d0b684434e8ed2848d488c2c66a8903f15ce887e639b',url:'https://github.com/marcusdhaynes/SDGGold/releases/download/sur-v0.1.0/SDGGold-windows-x64-unsigned-portable.zip',signed:false,verified:'2026-12-22',proof:'release sur-v0.1.0 published 2026-12-22, assets verified via GitHub API digest'},
]);

const DIRECT = /^https:\/\/(github\.com\/marcusdhaynes\/[^/]+\/releases\/download\/(?!latest\/)[^/]+\/.+|somniel\.com\/.+\.(exe|apk|AppImage|dmg|zip|deb|rpm|msi))$/;
export function validateContainer(e) {
  const bad = m => { throw Error('downloadsManifest: '+m+' ('+JSON.stringify(e&&e.slug)+'/'+(e&&e.platformId)+')'); };
  if (!e || !SLUGS.has(e.slug)) bad('unknown/excluded slug');
  if (!PLATFORMS.some(p=>p.id===e.platformId) || e.platformId==='web') bad('bad platformId');
  if (!['portable','appimage','apk','installer','store'].includes(e.kind)) bad('bad kind');
  if (!DIRECT.test(e.url||'') || /preview|debug/i.test(e.url)) bad('url is not a pinned direct 1-click file');
  if (e.platformId === 'android' && (e.kind !== 'apk' || !e.signed || !/\.apk$/i.test(e.url))) bad('Android requires a signed direct APK');
  if (!(Number.isInteger(e.sizeBytes) && e.sizeBytes>0)) bad('sizeBytes required');
  if (!/^[0-9a-f]{64}$/.test(e.sha256||'')) bad('sha256 required');
  if (!e.version || !e.verified || !e.proof || typeof e.signed!=='boolean') bad('version/verified/proof/signed required');
  return Object.freeze(e);
}
verifiedContainers.forEach(validateContainer);

// Existing signed native Android releases, independently verified. They are not SUR.
// Prefer a qualified SUR APK automatically once a verified container is present.
export const verifiedNativeApks = Object.freeze([
  {"slug":"axiom","version":"v0.1.20","url":"https://github.com/marcusdhaynes/Axiom/releases/download/v0.1.20/Axiom-Android.apk","sizeBytes":383175,"sha256":"68c5046da3706f68b9d7c195417e64fbe36e5079f676d86c8593c7b275043b25","signerSha256":"ab05e56f5828a36dfe9433a630ffcbf5b6c5639b146b21d0e7f7e06a80fedc67","proof":"Exact public APK signature and Android 14/16 native SAF install/upgrade run 51322901576","platformId":"android","kind":"apk","signed":true,"verified":"2026-12-23","qualification":"installed"},
  {"slug":"calliopen","version":"v0.1.60","url":"https://github.com/marcusdhaynes/Calliopen/releases/download/v0.1.60/Calliopen-Android.apk","sizeBytes":6998270,"sha256":"81df51f0a8dcfe73f4ead0fbbddbd999f24718429e3ced14b33f1a6b6d16d734","signerSha256":"4af43b84ce9fe454490b04b7fbc6ce50bff98b506da04e3f229af1104f57f463","qualification":"installed","proof":"Exact released signed APK installed and visible UI on ARM64 translated API35 offline run 51333852893/job158587664603","platformId":"android","kind":"apk","signed":true,"verified":"2026-12-23"},
  {"slug":"chatgptbackup","version":"v0.1.23","url":"https://github.com/marcusdhaynes/ChatGPTBackup/releases/download/v0.1.23/ChatGPTBackup-Android.apk","sizeBytes":45986,"sha256":"c83612c10b4eb6bee4709a9a427ab8043984be0c7b88ccfcc0154da9cfdadcc3","signerSha256":"46e5f95ee4b16f3f6263b5c1bd6d5f51d44f95be415f0887cb046b306ab7ef41","qualification":"installed","proof":"Exact released signed APK installed and foreground rendered offline run 51330632987/job158576651007","platformId":"android","kind":"apk","signed":true,"verified":"2026-12-23"},
  {"slug":"confluence","version":"v0.1.233","url":"https://github.com/marcusdhaynes/Confluence/releases/download/v0.1.233/Confluence-Android.apk","sizeBytes":2818834,"sha256":"54f2feb2f2ca07db17ba0516a145bc5924a8619cfc5d34e58a8235d26580f868","signerSha256":"e79ae77b77896f13a0edfcf129fd5992ff03bc738aeeddac9fec87bff63f6423","qualification":"installed","proof":"Exact released signed APK installed and foreground UI offline ARM64 translated API35 run 51332864729/job158584269576","platformId":"android","kind":"apk","signed":true,"verified":"2026-12-23"},
  {"slug":"iris","version":"iris-android-245","url":"https://github.com/marcusdhaynes/Iris/releases/download/iris-android-245/Iris.apk","sizeBytes":3060529,"sha256":"8c58d0d4d457333781c226aa7fca7f8c1ccac2ea3cf4aff837b891402cb91ddf","signerSha256":"a0dc6e8206a0087664cac61d7bd665f799d944621c020c77e4d1f95cdd365508","proof":"Exact native signed .226 to .245 same-signer no-tap Android14/16 test run 49176809293","platformId":"android","kind":"apk","signed":true,"verified":"2026-12-23","qualification":"installed"},
  {"slug":"marmaladeum","version":"marmaladeum-android-9cf23482a9","url":"https://github.com/marcusdhaynes/MarmaladePlayer/releases/download/marmaladeum-android-9cf23482a9/Marmaladeum-Android-9cf23482a9.apk","sizeBytes":20293329,"sha256":"5c642670bf86b2609ed9c746d0e007d06526e0183d676eb806bcf3f7dad32b66","signerSha256":"39534dd8bb81dbc5e8cbd445250ab817b65751ea87bea418172a750e0461ef54","proof":"Official signed release job 154069665786; exact public legacy APK Android16 offline launch/heartbeat test run 51325228775 job 158558284511; upgrade fixture run 51327233872","platformId":"android","kind":"apk","signed":true,"verified":"2026-12-23","qualification":"installed"},
  {"slug":"metabolic","version":"v0.1.360","url":"https://github.com/marcusdhaynes/MeTABolic/releases/download/v0.1.360/MeTABolic-Android.apk","sizeBytes":9636171,"sha256":"3c25d340d8ada9ce219ffbb1cc24b7c3728eec48719fed5a909a6babaa659d9f","signerSha256":"324a91539cc282d682124b59cdb78e2a58e0be1552946a8d5ec2c073772db28e","proof":"Official v2/v3 signing job 156431955628 and exact native .360 emulator install and app launch run 51325835719","platformId":"android","kind":"apk","signed":true,"verified":"2026-12-23","qualification":"installed"},
  {"slug":"minternet","version":"100000523","url":"https://github.com/marcusdhaynes/Minternet/releases/download/android-100000523/Minternet-Android.apk","sizeBytes":6539880,"sha256":"e8e337776b367cb5e08a432df1e495c520cbdadd0503a136057862be012a0791","signerSha256":"042708c6777ab8bb470df42c01e8f261bb3acea64365908cab6e3c7b3efff9f4","proof":"Exact 100000522 to 100000523 Android 14/16 same signer no-tap data retention run 50302868638","platformId":"android","kind":"apk","signed":true,"verified":"2026-12-23","qualification":"installed"},
  {"slug":"mnemosyne","version":"v0.4.12-35-c5cf0dc1f1b2","url":"https://github.com/marcusdhaynes/Mnemosyne/releases/download/v0.4.12-35-c5cf0dc1f1b2/mnemosyne-0.4.12-35-c5cf0dc1f1b2-android.apk","sizeBytes":157499470,"sha256":"be550974a9357dcc7510639d3c1c84e7f875c5088263dc9611998f5f6b56268b","signerSha256":"56d9ea6c6b016d0572ec707e67de40f9da4ed0279cf26fb0a71e23764a35cda4","qualification":"installed","proof":"Official pinned signer, exact fresh install API35, two launches and synthetic album persistence job152378080323","platformId":"android","kind":"apk","signed":true,"verified":"2026-12-23"},
  {"slug":"pheme","version":"v0.1.237","url":"https://github.com/marcusdhaynes/Pheme/releases/download/v0.1.237/Pheme-Android.apk","sizeBytes":936649,"sha256":"7814fc8e0c6f9e61bee11133371475b026e78493c6b8bc89eec2b8e8c3530b7e","signerSha256":"51b00848e7f9b8ac365b37cc63ea92d8947c4d98e1c3b5d7ce34ce50d641953a","proof":"Official v2/v3 signed job 152162398267; exact installed prior, launch and paper setting persistence job 158565876320","platformId":"android","kind":"apk","signed":true,"verified":"2026-12-23","qualification":"installed"},
  {"slug":"plutrade","version":"v0.1.410","url":"https://github.com/marcusdhaynes/PluTrade/releases/download/v0.1.410/PluTrade-Android.apk","sizeBytes":1854268,"sha256":"e1903d3639b0c76c3f6771cf86e130b0fa7c997dac822e6fc4817f0c6d7ee4b2","signerSha256":"fb83fc38633f2ff1b43351680b3a036f933e586b4fc3076b315b8b17e45f812f","qualification":"installed","proof":"Exact released signed APK installed and foreground rendered offline run 51330598205/job158576530753 (no account or trade)","platformId":"android","kind":"apk","signed":true,"verified":"2026-12-23"},
  {"slug":"proseu","version":"v0.1.125","url":"https://github.com/marcusdhaynes/ProSeU/releases/download/v0.1.125/ProSeU-Android.apk","sizeBytes":7575802,"sha256":"8ab380ca7d26f3848a741ffb3f6351cc6549dddb0e6a873d488a905e640c0538","signerSha256":"56b16630a60599976fa4b9e2927d5699b672c3355dd318c4b278838454836981","qualification":"installed","proof":"Exact released signed APK installed and visible UI on ARM64 translated API35 offline run 51333885734/job158587747101","platformId":"android","kind":"apk","signed":true,"verified":"2026-12-23"},
  {"slug":"sdggold","version":"v0.1.183","url":"https://github.com/marcusdhaynes/SDGGold/releases/download/v0.1.183/SDGGold-Android.apk","sizeBytes":217944,"sha256":"7d64b5e081ed7ad0f605b4adcb7b6c9ac4718758664a053a10d0fbf14dbe4d98","signerSha256":"f0901e596a890b80d8053786a3c9de506fa555c5826be4a7d12a4a60a5cae998","proof":"Official v2/v3 signed job 154674279394; exact installed prior, launch and data-preserving upgrade job 158565503879","platformId":"android","kind":"apk","signed":true,"verified":"2026-12-23","qualification":"installed"},
  {"slug":"seneternal","version":"v0.1.1682","url":"https://github.com/marcusdhaynes/Seneternal/releases/download/v0.1.1682/Seneternal-Android.apk","sizeBytes":12204293,"sha256":"b68c62f91a0fd08c2716f53a5b333d1ede5478bccd401a4986c8efa6bb229d33","signerSha256":"f16fa178ad3de3316548bc589475ea52fffbf172a84c18c7a6d7f7a4261001db","proof":"Stable signer job 152161895009 and exact Android14 native install/tabletop cold launch run 51321895825 job 158546940238","platformId":"android","kind":"apk","signed":true,"verified":"2026-12-23","qualification":"installed"},
  {"slug":"starborn","version":"v0.1.28","url":"https://github.com/marcusdhaynes/Starborn/releases/download/v0.1.28/Starborn-Android.apk","sizeBytes":7207166,"sha256":"824a7dcf387351c3f83838a9b292d62088d2cdc08f4a31c60fad8b5469846b0f","signerSha256":"d17255354d3fa640acd1ca9c2d21fba06736a4661948ec08961ccba622bf5f57","qualification":"installed","proof":"Exact permanent v2/v3 signed release; actual ARM64-translated Android16 offline installed/cold tabletop rendered, Retrieve Map and foreground WebView observed run51505986990/job159175693744; synthetic state persistence not qualified. Android14 install/cold launch observed, emulator transport prevented deeper checks.","platformId":"android","kind":"apk","signed":true,"verified":"2026-12-24"},
  {"slug":"subversion","version":"v0.1.20","url":"https://github.com/marcusdhaynes/Subversion/releases/download/v0.1.20/Subversion-Android.apk","sizeBytes":6965502,"sha256":"67cde5fef7af799cd737451c8da35dbeb6f7c0302445ff87826873fa8fca1a43","signerSha256":"5471dc252d3480b2d1369825220f1a050c8ab435f543804ecc2763b36346db34","qualification":"installed","proof":"Exact released signed APK installed and foreground UI offline ARM64 translated API35 run 51332870015/job158584287715","platformId":"android","kind":"apk","signed":true,"verified":"2026-12-23"},
]);
export function validateNativeApk(e) {
  validateContainer(e);
  if (e.platformId !== 'android' || e.kind !== 'apk' || e.signed !== true || !/^[0-9a-f]{64}$/.test(e.signerSha256 || '') || !['installed','signature-verified'].includes(e.qualification) || !e.proof || /(?:unsigned|debug|preview|sur-v)/i.test(e.url)) throw new Error('Native APK requires a permanent signer and verified direct non-preview release');
  return e;
}
verifiedNativeApks.forEach(validateNativeApk);
if (new Set(verifiedNativeApks.map(e=>e.slug)).size !== verifiedNativeApks.length) throw new Error('Duplicate native APK');
// Owner-authorized, tested standalone desktop fallback. Not signed or silent-update-qualified.
export const verifiedDesktopFallbacks = Object.freeze([{"slug":"metabolic","platformId":"windows-x64","kind":"portable","version":"windows-factory-v1.0.0-20b0f13","sizeBytes":11547136,"sha256":"d4b148e36751ac5b149e9df83bdf1d0701085f8b84e086736aa94eeb870601ff","url":"https://github.com/marcusdhaynes/MeTABolic/releases/download/windows-factory-v1.0.0-20b0f13/MeTABolic-windows-x64-unsigned-portable.exe","signed":false,"verified":"2026-12-23","proof":"Exact one-file offline factory render and exit0 Windows CI 51333662763/job158587117158; published exact bytes reverified run51337472923/job158599956591; owner approved unsigned direct fallback"},{"slug":"minternet","platformId":"windows-x64","kind":"portable","version":"v0.3.1-build.1531-g76b03099","sizeBytes":31169536,"sha256":"9cfbedadd3cb0ee3034612ce54fcfc78fe4f7523c1350b739b5971e102728eb4","url":"https://github.com/marcusdhaynes/Minternet/releases/download/v0.3.1-build.1531-g76b03099/Minternet-Windows-Portable-v0.3.1-build.1531-g76b03099.exe","signed":false,"verified":"2026-12-24","proof":"Exact native Windows build run51481716424/job159095746211 verified portable EXE, native WebView2 browsing, test-vault autofill, native replacement and retained tab; published official feed51484807484 and exact public SHA/PE x64, no Authenticode certificate independently verified","statusNote":"tested native browser; native binary updater; not a SUR WebView container","downloadNote":"unsigned — Windows may warn · tested native browser · native updater · WebView2 required"},{"slug":"axiom","platformId":"windows-x64","kind":"portable","version":"windows-factory-v1.0.0-9c9f6c5","sizeBytes":10061312,"sha256":"5dc22b5e3e20109817041853815575929414ca9dc589bb7206724e4c3affd273","url":"https://github.com/marcusdhaynes/Axiom/releases/download/windows-factory-v1.0.0-9c9f6c5/Axiom-windows-x64-unsigned-portable.exe","signed":false,"verified":"2026-12-24","proof":"Actual single-file offline Windows UI compressed and restored synthetic BMP byte-for-byte, retained browser storage and exited cleanly run51491845189/job159129364470; exact embedded source/codec/license and unsigned x64 PE independently audited run51493158476/job159133660751; exact public asset hash verified run51493267788/job159134025185","statusNote":"tested offline compression and byte-exact restoration; system WebView2 required; desktop SUR updates pending","downloadNote":"unsigned — Windows may warn · offline compression and restoration tested · WebView2 required · desktop SUR updates pending"},{"slug":"metabolic","platformId":"linux-x64","kind":"appimage","version":"linux-appimage-v1.0.0-b57f9f1-unsigned","sizeBytes":99625464,"sha256":"37835d9ba01c8de0b9c3738e862f9f507bb7afade6203bd911f3c6a602b07a03","url":"https://github.com/marcusdhaynes/MeTABolic/releases/download/linux-appimage-v1.0.0-b57f9f1-unsigned/MeTABolic-linux-x86_64-unsigned.AppImage","signed":false,"verified":"2026-12-24","proof":"Exact one-file Ubuntu24.04 x86-64 FUSE runtime offline actual dashboard, bundled WebKit/GTK/GStreamer, cached authenticated content update and Metric→Imperial retention across two offline reopens verified run51498296766/job159152001062; exact original ELF, immutable ZIP/tree and bundled libraries independently audited run51499195145/job159153377326; exact public asset verified run51499408867/job159154081585","statusNote":"Ubuntu 24.04 LTS / GLIBC 2.39-compatible x86-64 desktop; FUSE and standard Mesa/EGL/GLES graphics needed; offline factory and signed cached updates tested; full cold update and other distributions unqualified","downloadNote":"unsigned · Ubuntu 24.04 x64 / GLIBC 2.39-compatible · FUSE and standard graphics required · offline UI and signed cached updates tested · full cold update and other distributions unqualified"},{"slug":"chatgptbackup","platformId":"windows-x64","kind":"portable","version":"windows-factory-v1.0.0-ff05320","sizeBytes":72006068,"sha256":"4f9350906b38685e5a4faab52483b4115e82a711fdd7e18fa4040c65288e2ed1","url":"https://github.com/marcusdhaynes/ChatGPTBackup/releases/download/windows-factory-v1.0.0-ff05320/ChatGPTBackup-Windows-x64-UNSIGNED-portable.exe","signed":false,"verified":"2026-12-24","proof":"Exact local Windows standalone factory synthetic JSON/ZIP import, search, branches, clipboard, local attachments and exact Save As, appearance retained, no archive persistence; native tests 51509162702/job159186138163 and same artifact 51510375460/job159190085139; exact unsigned PE and raw bytes independently audited 51514217241/job159202579314, public release 51514387779 and independent download SHA verified.","statusNote":"tested offline native archive reader; reimport local archive on relaunch; system WebView2 required; desktop SUR updates pending","downloadNote":"unsigned — Windows may warn · local ZIP/JSON archive reader tested · WebView2 required · reimport after closing · desktop updates pending"},{"slug":"axiom","platformId":"linux-x64","kind":"appimage","version":"linux-factory-v1.0.0-61d1fc1","sizeBytes":81660408,"sha256":"d697a350238272b750254d48a660fb83f1cb121fb56eccf42e1aabcb4bdd4b46","url":"https://github.com/marcusdhaynes/Axiom/releases/download/linux-factory-v1.0.0-61d1fc1/Axiom-linux-x86_64-unsigned.AppImage","signed":false,"verified":"2026-12-24","proof":"Exact offline Ubuntu22.04 x86-64 AppImage/WebKitGTK native compression, byte-exact synthetic BMP restoration and persistent reopen run51510584338/job159190763192; exact raw ELF, immutable ZIP/evidence and embedded source/codec/license independently audited run51532875064/job159263128481; exact public asset verified run51533314386/job159264574300 and independently re-downloaded.","statusNote":"Ubuntu 22.04 x86-64 WebKitGTK runtime tested; compatible host libraries required; offline compression and byte-exact restoration tested; desktop SUR updates pending","downloadNote":"unsigned · Ubuntu 22.04 x64 / compatible host libraries required · offline compression and restoration tested · desktop SUR updates pending"},{"slug":"calliopen","platformId":"windows-x64","kind":"portable","version":"windows-factory-v1.0.0-06b442d","sizeBytes":3313152,"sha256":"fb42e5bb10d223801d04b22c0dca1e539c190d63835fe4830505bf9a1b14f1f7","url":"https://github.com/marcusdhaynes/Calliopen/releases/download/windows-factory-v1.0.0-06b442d/Calliopen-windows-x64-unsigned-portable.exe","signed":false,"verified":"2026-12-24","proof":"Actual native Windows WebView2 offline guest manuscript typing, hardcover and title page layout, dark theme and autosave retained across normal relaunch run51538848737/job159282574298; exact immutable artifact, PE x64 NotSigned and canonical website assets independently audited run51540627734/job159288429777; exact public release verified run51541117848/job159290051520 and independently re-downloaded.","statusNote":"tested offline guest manuscript, layout and autosave; system WebView2 required; signed-in Drive, AI, import/export and desktop updates unqualified","downloadNote":"unsigned — Windows may warn · guest manuscript/layout/autosave tested · WebView2 required · Drive/AI/import-export and desktop updates unqualified"},{"slug":"starborn","platformId":"windows-x64","kind":"portable","version":"windows-factory-v0.1.0-6542eeb","sizeBytes":3520512,"sha256":"a91536b0dbb65ddb5f42bf544860bc3d3de265dbad8e3552fa970f4c2f0e334e","url":"https://github.com/marcusdhaynes/Starborn/releases/download/windows-factory-v0.1.0-6542eeb/Starborn-windows-x64-unsigned-portable.exe","signed":false,"verified":"2026-12-24","proof":"Actual offline Windows WebView2 guest character editing, HP, local game create/leave/rejoin, restored exact per-game HP and GM role across normal process reopen, Windows-only APK update guard verified run51539943860/job159286176132; typecheck and canonical authority passed; exact immutable artifact and unsigned x64 PE independently audited run51541685642/job159291901671; exact public release verified run51542123107/job159293326208 and independently re-downloaded.","statusNote":"tested offline guest character, HP and same-device local game persistence; system WebView2 required; online multiplayer, login, AI and desktop updates unqualified","downloadNote":"unsigned — Windows may warn · offline character/HP/local-game persistence tested · WebView2 required · online multiplayer/login/AI and desktop updates unqualified"}]);
export function validateDesktopFallback(e) {
  validateContainer(e);
  const windows = e.platformId.startsWith('windows') && e.kind==='portable' && /\.exe$/i.test(e.url);
  const linux = e.platformId==='linux-x64' && e.kind==='appimage' && /\.AppImage$/i.test(e.url);
  if (e.signed!==false || (!windows && !linux)) throw new Error('Desktop fallback must be a direct unsigned portable EXE or qualified Linux x64 AppImage');
  return e;
}
verifiedDesktopFallbacks.forEach(validateDesktopFallback);
// Historical desktop ZIPs are retained as archival download links, not asserted to be standalone runnable SUR releases.
const isDesktopArchive = e => /\.zip$/i.test(e.url||'') && e.platformId!=='android';
const availableDownloads = () => [...verifiedContainers,...verifiedDesktopFallbacks.filter(n=>!verifiedContainers.some(s=>s.slug===n.slug && s.platformId===n.platformId && !isDesktopArchive(s))),...verifiedNativeApks.filter(n=>!verifiedContainers.some(s=>s.slug===n.slug && s.platformId===n.platformId))];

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
  'verified-container':'Verified SUR container', 'archive-build-only':'Legacy desktop archive (build only; standalone runtime not qualified)', 'verified-native':'Verified signed native APK (SUR pending)', 'signed-native-pending-install':'Signed native APK (install test pending)', 'verified-desktop-unsigned':'Tested portable Windows EXE (unsigned)', 'live-web':'Live now',
  building:'Building — SUR container not yet verified',
  'pending-authorization':'Pending authorization', 'pending-account':'Pending account',
  'not-applicable':'Not applicable' });

function statusFor(slug, p) {
  const hit = verifiedContainers.filter(e=>e.slug===slug && e.platformId===p.id);
  if (hit.some(e=>!isDesktopArchive(e))) return ['verified-container',''];
  const desktop = verifiedDesktopFallbacks.find(e=>e.slug===slug && e.platformId===p.id);
  if (desktop) return ['verified-desktop-unsigned',desktop.statusNote || 'requires system WebView2; desktop SUR updates pending'];
  if (hit.length) return ['archive-build-only','extract first; signed in-container updates not verified'];
  const native = verifiedNativeApks.find(e=>e.slug===slug && e.platformId===p.id);
  if (native) return [native.qualification==='installed'?'verified-native':'signed-native-pending-install', 'existing native APK; SUR qualification in progress'];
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
        : status==='verified-desktop-unsigned'&&p.id==='linux-x64' ? 'Tested Linux x64 AppImage (unsigned)' : STATUS_LABEL[status])+(reason?'; '+reason:'')}); });
}
const size = n => n>=1048576 ? (n/1048576).toFixed(1)+' MB' : Math.round(n/1024)+' KB';
const KIND_LABEL = {portable:'Portable, no install', appimage:'AppImage, no install', apk:'APK', installer:'Installer', store:'Store'};
function signingNote(e,p){ if (e.signed) return 'signed';
  if (p.os==='windows') return 'unsigned — SmartScreen may warn: More info → Run anyway';
  if (p.os==='macos') return 'unsigned — Gatekeeper: right-click → Open';
  return 'unsigned'; }
const KIND_ORDER = {portable:0, appimage:0, apk:1, store:2, installer:3}; // portable/instant first
/** Button-ready verified downloads, with native APK fallback when SUR is unavailable. */
export function verifiedDownloads(slug) {
  return availableDownloads().filter(e=>!slug||e.slug===slug).map(e=>{
    const p = PLATFORMS.find(x=>x.id===e.platformId);
    const native = verifiedNativeApks.includes(e), desktop = verifiedDesktopFallbacks.includes(e), archive = isDesktopArchive(e);
    return Object.freeze({...e, channel:desktop?'desktop-native':native?'native':archive?'archive':'sur', installationVerified:desktop?true:native?e.qualification==='installed':undefined, icon:p.icon, os:p.os, platformId:p.id,
      platform: p.label+' · '+(archive?'Archive, extract first':KIND_LABEL[e.kind])+' · '+e.version+' · '+size(e.sizeBytes)+' · '+(desktop?(e.downloadNote || 'unsigned — Windows may warn · offline factory tested · WebView2 required · desktop SUR updates pending'):signingNote(e,p)+(native?' · existing native release (SUR pending)'+(e.qualification==='installed'?' · install tested':' · install test pending'):archive?' · build only; standalone runtime and SUR updates unverified':' · SUR container'))});
  }).sort((a,b)=>(Number(a.channel==='archive')-Number(b.channel==='archive')) || KIND_ORDER[a.kind]-KIND_ORDER[b.kind]);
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
