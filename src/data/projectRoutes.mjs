// This is a reviewed allowlist. GitHub discovery is never an authority to
// publish a new same-origin route or installer.
const source = [["Axiom","Axiom"],["Calliopen","Calliopen","calliopen.com"],["Calypso","Calypso"],["ChatGPTBackup","ChatGPTBackup"],["Confluence","Confluence"],["Deltos","Deltos"],["Enumu","Enumu"],["Iris","Iris"],["MarmaladePlayer","Marmaladeum","marmaladeum.com"],["MeTABolic","MeTABolic"],["Minternet","Minternet"],["Mnemosyne","Mnemosyne"],["Pheme","Pheme"],["PluTrade","PluTrade","plutrade.com"],["ProSeU","ProSeU"],["REAlity","REAlity"],["SDGGold","SDGGold"],["Seneternal","Seneternal","seneternal.com"],["Shellagram","Shellagram"],["Somniel","Somniel","somniel.com"],["Starborn","Starborn"],["Subversion","Subversion"],["Wishless","Wishless"]];
const routes = Object.freeze(Object.fromEntries(source.map(([repo,name,host]) => {
  const slug = name.toLowerCase();
  const kind = ['axiom','enumu','mnemosyne','somniel'].includes(slug) ? 'hosted' : slug === 'wishless' ? 'source' : 'handoff';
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

const rawDownloads = [["confluence","minternet","Minternet extension","Confluence","native-access-v2.0.4-build.22","Confluence-Native-Access.mext"],["deltos","linux","Linux x86-64 • AppImage","Deltos","v0.1.239","Deltos-Linux-195af98a51d5fb6417c35c45c08282d112798b32-Deltos_0.1.239_amd64.AppImage"],["deltos","linux","Linux x86-64 • Debian / Ubuntu","Deltos","v0.1.239","Deltos-Linux-195af98a51d5fb6417c35c45c08282d112798b32-Deltos_0.1.239_amd64.deb"],["deltos","linux","Linux x86-64 • RPM","Deltos","v0.1.239","Deltos-Linux-195af98a51d5fb6417c35c45c08282d112798b32-Deltos-0.1.239-1.x86_64.rpm"],["iris","android","Android • APK","Iris","iris-android-220","Iris.apk"],["minternet","android","Android • APK","Minternet","android-100000513","Minternet-Android.apk"]];
const downloads = rawDownloads.map(([slug,icon,platform,repo,tag,asset]) => Object.freeze({
  slug, icon, platform, url: 'https://github.com/marcusdhaynes/' + repo + '/releases/download/' +
    encodeURIComponent(tag) + '/' + encodeURIComponent(asset),
}));
export const projectDownloads = repo => {
  const slug = projectRoute(repo)?.slug;
  return downloads.filter(entry => slug && entry.slug === slug);
};
export const platformLogoPaths = Object.freeze({"android":"M5 15.5h14v3H5zm0-1.2a7 7 0 0 1 2.5-5.4L6.2 6.5l1-.6 1.4 2.3a7 7 0 0 1 6.8 0l1.4-2.3 1 .6-1.3 2.4a7 7 0 0 1 2.5 5.4zm4-2.8a.8.8 0 1 0 0-1.6.8.8 0 0 0 0 1.6zm6 0a.8.8 0 1 0 0-1.6.8.8 0 0 0 0 1.6z","linux":"M12 2c3 0 4.9 2.7 4.9 5.5 0 3.2 3.1 5.5 3.1 9 0 1.2-.5 2.3-1.3 3l1.8 1c.7.4.4 1.5-.4 1.5h-4.3c-.9 0-1.5-.4-2.1-.8a9.8 9.8 0 0 1-3.4 0c-.6.4-1.2.8-2.1.8H3.9c-.8 0-1.1-1.1-.4-1.5l1.8-1a4.1 4.1 0 0 1-1.3-3c0-3.5 3.1-5.8 3.1-9C7.1 4.7 9 2 12 2zm-2 4.3a.8.8 0 1 0 0 1.6.8.8 0 0 0 0-1.6zm4 0a.8.8 0 1 0 0 1.6.8.8 0 0 0 0-1.6zM12 8 9.5 9.4l2.5 1.7 2.5-1.7L12 8zm0 4c-2.5 0-4 2.4-4 4.5s1.5 3 4 3 4-.9 4-3-1.5-4.5-4-4.5z","minternet":"M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19zm-5.5 5h2.1l3.4 5.2 3.4-5.2h2.1v9.2h-2.1v-5.9L12 16 8.6 10.8v5.9H6.5z"});
