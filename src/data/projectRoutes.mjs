// This is a reviewed allowlist. GitHub discovery is never an authority to
// publish a new same-origin route or installer.
const source = [["Axiom","Axiom"],["Calliopen","Calliopen","calliopen.com"],["Calypso","Calypso"],["ChatGPTBackup","ChatGPTBackup"],["Confluence","Confluence"],["Deltos","Deltos"],["Enumu","Enumu"],["Iris","Iris"],["MarmaladePlayer","Marmaladeum","marmaladeum.com"],["MeTABolic","MeTABolic"],["Minternet","Minternet"],["Mnemosyne","Mnemosyne"],["Pheme","Pheme"],["PluTrade","PluTrade","plutrade.com"],["ProSeU","ProSeU"],["REAlity","REAlity"],["SDGGold","SDGGold"],["Seneternal","Seneternal","seneternal.com"],["Shellagram","Shellagram"],["Somniel","Somniel","somniel.com"],["Starborn","Starborn"],["Subversion","Subversion"],["Wishless","Wishless"]];
const routes = Object.freeze(Object.fromEntries(source.map(([repo,name,host]) => {
  const slug = name.toLowerCase();
  const kind = ['axiom','chatgptbackup','enumu','metabolic','mnemosyne','somniel'].includes(slug) ? 'hosted' : slug === 'wishless' ? 'source' : 'handoff';
  const url = kind === 'source' ? 'https://github.com/marcusdhaynes/Wishless' :
    host ? 'https://' + host + '/' : 'https://marcusdhaynes.github.io/' + repo + '/';
  return [repo.toLowerCase(), Object.freeze({repo,name,slug,kind,url})];
})));

export const knownProjectRoutes = Object.freeze(Object.values(routes));
export const projectRoute = repo => {
  if (typeof repo !== 'string') return undefined;
  let key = repo.toLowerCase();
  if (key === 'marmaladeum') key = 'marmaladeplayer';
  return Object.hasOwn(routes, key) ? routes[key] : undefined;
};
export function projectLaunchHref(repo, original, base) {
  const app = projectRoute(repo);
  // Native portable packages and unknown catalog entries retain their original
  // external links; never assume every locally rendered build generates pages.
  return app && (base === '/' || base === '/Somniel/') ? base + app.slug + '/' : original;
}

const rawDownloads = [["enumu","linux","Linux x86-64 • Debian / Ubuntu","Enumu","v0.1.0","Enumu_0.1.0_amd64.deb"],["deltos","windows","Windows x64 • Setup EXE • Unsigned; Windows may warn","Deltos","v0.1.239","Deltos-Windows-195af98a51d5fb6417c35c45c08282d112798b32-Deltos_0.1.239_x64-setup.exe"],["deltos","windows","Windows x64 • MSI • Publisher signature not verified","Deltos","v0.1.239","Deltos-Windows-195af98a51d5fb6417c35c45c08282d112798b32-Deltos_0.1.239_x64_en-US.msi"],["deltos","macos","Mac • Apple Silicon DMG • Notarization not verified","Deltos","v0.1.239","Deltos-macOS-195af98a51d5fb6417c35c45c08282d112798b32-Deltos_0.1.239_aarch64.dmg"],["minternet","windows","Windows x64 • Portable EXE • Unsigned; Windows may warn","Minternet","v0.3.0-build.1483-g3355f5ab","Minternet-Windows-Portable-v0.3.0-build.1483-g3355f5ab.exe"],["confluence","minternet","Minternet extension","Confluence","native-access-v2.0.4-build.22","Confluence-Native-Access.mext"],["deltos","linux","Linux x86-64 • AppImage","Deltos","v0.1.239","Deltos-Linux-195af98a51d5fb6417c35c45c08282d112798b32-Deltos_0.1.239_amd64.AppImage"],["deltos","linux","Linux x86-64 • Debian / Ubuntu","Deltos","v0.1.239","Deltos-Linux-195af98a51d5fb6417c35c45c08282d112798b32-Deltos_0.1.239_amd64.deb"],["deltos","linux","Linux x86-64 • RPM","Deltos","v0.1.239","Deltos-Linux-195af98a51d5fb6417c35c45c08282d112798b32-Deltos-0.1.239-1.x86_64.rpm"],["iris","android","Android • APK","Iris","iris-android-220","Iris.apk"],["minternet","android","Android • APK","Minternet","android-100000513","Minternet-Android.apk"],["deltos","android","Android • Beta APK • Existing older installs may not upgrade","Deltos","v0.1.239","Deltos-Android-Beta-195af98a51d5fb6417c35c45c08282d112798b32.apk"],["marmaladeum","android","Android • Preview APK • Separate from Play Store","MarmaladePlayer","android-preview-20c465ec68","MarmaladePlayer-Android.apk"],["metabolic","android","Android • Preview APK • Separate install","MeTABolic","preview-apk-20261211-6c48eb59b9","MeTABolic-Preview.apk"],["plutrade","android","Android • Preview APK • Separate install","PluTrade","preview-apk-20261211-26572993e0","PluTrade-Preview.apk"],["chatgptbackup","android","Android • Preview APK • Separate install","ChatGPTBackup","preview-apk-20261211-c65a729bfb","ChatGPTBackup-Android-Preview.apk"],["sdggold","android","Android • Preview APK • Separate install","SDGGold","preview-apk-20261211-d5724d78b1","SDGGold-Android-Preview.apk"],["axiom","android","Android • Preview APK • Separate install","Axiom","preview-apk-20261211-a3e82d22f7","Axiom-Android-Preview.apk"],["calliopen","android","Android • Large Preview APK • Separate install","Calliopen","preview-apk-20261211-22e09a4a74","Calliopen-Android-Preview.apk"],["enumu","android","Android • Prefix-only Preview APK","Enumu","preview-apk-20261211-f5b4aec4f2","Enumu-Android-Prefix-Preview.apk"],["pheme","android","Android • Preview APK • Separate install","Pheme","preview-apk-20261211-1442489ed7","Pheme-Android-Preview.apk"],["proseu","android","Android • Large Preview APK • Separate install","ProSeU","preview-apk-20261211-4855aff86b","ProSeU-Android-Preview.apk"],["reality","android","Android • Archive Inspector only • Preview APK","REAlity","preview-apk-20261211-9606da10d7","REAlity-Archive-Inspector-Preview.apk"],["seneternal","android","Android • Preview APK • Separate install","Seneternal","preview-apk-20261211-f5a644b344","Seneternal-Preview.apk"],["somniel","android","Android • Large Preview APK • Separate install","Somniel","preview-apk-20261211-4249eef5b3","Somniel-Android-Preview.apk"],["starborn","android","Android • Large Preview APK • Separate install","Starborn","preview-apk-20261211-4469a53fc9","Starborn-Android-Preview.apk"],["subversion","android","Android • Preview APK • Separate install","Subversion","preview-apk-20261211-e28f951a15","Subversion-Android-Preview.apk"],["shellagram","android","Android • Local JSON Viewer only • Preview APK","Shellagram","preview-apk-20261211-5821799163","Shellagram-Local-JSON-Preview.apk"],["confluence","android","Android • Preview APK • Separate install","Confluence","preview-apk-20261211-14954a2365","Confluence-Android-Preview.apk"]];
const downloads = rawDownloads.map(([slug,icon,platform,repo,tag,asset]) => Object.freeze({
  slug, icon, platform, url: 'https://github.com/marcusdhaynes/' + repo + '/releases/download/' +
    encodeURIComponent(tag) + '/' + encodeURIComponent(asset),
}));
export const projectDownloads = repo => {
  const slug = projectRoute(repo)?.slug;
  return downloads.filter(entry => slug && entry.slug === slug);
};
export const platformLogoPaths = Object.freeze({"windows":"M2 4.5 11 3v8.3H2zm10 6.8V2.8l10-1.6v10.1zM2 12.5h9V21l-9-1.5zm10 0h10v10.1l-10-1.6z","macos":"M17.1 12.4c0-2.5 2-3.7 2.1-3.8-1.2-1.7-3-1.9-3.6-1.9-1.5-.2-2.9.9-3.7.9-.8 0-2-.9-3.3-.9-1.7.1-3.3 1-4.2 2.5-1.8 3.2-.5 8 1.3 10.7.9 1.2 1.9 2.5 3.3 2.4 1.3-.1 1.8-.8 3.4-.8 1.6 0 2.1.8 3.5.8s2.3-1.2 3.1-2.4c1-1.5 1.4-2.9 1.4-3-.1 0-2.8-1.1-2.8-4.5zM14.7 5.2c.7-.9 1.2-2 1.1-3.2-1 .1-2.2.7-2.9 1.6-.7.8-1.2 1.9-1 3.1 1.1.1 2.2-.6 2.8-1.5z","android":"M5 15.5h14v3H5zm0-1.2a7 7 0 0 1 2.5-5.4L6.2 6.5l1-.6 1.4 2.3a7 7 0 0 1 6.8 0l1.4-2.3 1 .6-1.3 2.4a7 7 0 0 1 2.5 5.4zm4-2.8a.8.8 0 1 0 0-1.6.8.8 0 0 0 0 1.6zm6 0a.8.8 0 1 0 0-1.6.8.8 0 0 0 0 1.6z","linux":"M12 2c3 0 4.9 2.7 4.9 5.5 0 3.2 3.1 5.5 3.1 9 0 1.2-.5 2.3-1.3 3l1.8 1c.7.4.4 1.5-.4 1.5h-4.3c-.9 0-1.5-.4-2.1-.8a9.8 9.8 0 0 1-3.4 0c-.6.4-1.2.8-2.1.8H3.9c-.8 0-1.1-1.1-.4-1.5l1.8-1a4.1 4.1 0 0 1-1.3-3c0-3.5 3.1-5.8 3.1-9C7.1 4.7 9 2 12 2zm-2 4.3a.8.8 0 1 0 0 1.6.8.8 0 0 0 0-1.6zm4 0a.8.8 0 1 0 0 1.6.8.8 0 0 0 0-1.6zM12 8 9.5 9.4l2.5 1.7 2.5-1.7L12 8zm0 4c-2.5 0-4 2.4-4 4.5s1.5 3 4 3 4-.9 4-3-1.5-4.5-4-4.5z","minternet":"M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19zm-5.5 5h2.1l3.4 5.2 3.4-5.2h2.1v9.2h-2.1v-5.9L12 16 8.6 10.8v5.9H6.5z"});

export const projectDownloadOptions = repo => {
  const available = projectDownloads(repo);
  return [['windows','Windows'],['macos','macOS'],['linux','Linux'],['android','Android'],['minternet','Minternet extension']]
    .map(([icon,name]) => ({icon,name,links:available.filter(item=>item.icon===icon)}))
    .filter(option=>option.icon!=='minternet' || option.links.length);
};
