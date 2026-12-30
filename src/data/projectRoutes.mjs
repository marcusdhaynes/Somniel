import { verifiedDownloads, platformStatus, detectDownloadOs, orderForOs } from './downloadsManifest.mjs';
export { detectDownloadOs, orderForOs };
export const projectPlatformStatus = repo => platformStatus(projectRoute(repo)?.slug);
export const projectVerifiedDownloads = repo => verifiedDownloads(projectRoute(repo)?.slug);
// This is a reviewed allowlist. GitHub discovery is never an authority to
// publish a new same-origin route or installer.
const source = [["Axiom","Axiom"],["Calliopen","Calliopen","calliopen.com"],["Calypso","Calypso"],["ChatGPTBackup","ChatGPTBackup"],["Confluence","Confluence"],["Deltos","Deltos"],["Enumu","Enumu"],["Iris","Iris"],["MarmaladePlayer","Marmaladeum","marmaladeum.com"],["MeTABolic","MeTABolic"],["Minternet","Minternet"],["Mnemosyne","Mnemosyne"],["Pheme","Pheme"],["PluTrade","PluTrade","plutrade.com"],["ProSeU","ProSeU"],["REAlity","REAlity"],["SDGGold","SDGGold"],["Seneternal","Seneternal","seneternal.com"],["Shellagram","Shellagram","shellagram.somniel.com"],["Somniel","Somniel","somniel.com"],["Starborn","Starborn"],["Subversion","Subversion"],["Wishless","Wishless"]];
// Marcus 2026-12-29: every app is reached at somniel.com/<slug>/ and
// <slug>.somniel.com; a GitHub URL is never the visible destination.
// `url` is therefore the app's Somniel subdomain (the handoff target served
// by the Contabo Caddy proxy), while `origin` preserves the verified
// upstream deployment (own domain or GitHub Pages) that the proxy forwards
// to. Somniel itself stays on www: it is the site, not a handoff.
// Wishless has no public web build yet, so its origin remains the source
// repository and its /wishless/ page stays a detail page (kind 'source').
const routes = Object.freeze(Object.fromEntries(source.map(([repo,name,host]) => {
  const slug = name.toLowerCase();
  const kind = ['axiom','chatgptbackup','enumu','mnemosyne','somniel'].includes(slug) ? 'hosted' : slug === 'wishless' ? 'source' : 'handoff';
  const origin = kind === 'source' ? 'https://github.com/marcusdhaynes/Wishless' :
    host ? 'https://' + host + '/' : 'https://marcusdhaynes.github.io/' + repo + '/';
  const url = slug === 'somniel' ? 'https://www.somniel.com/' : 'https://' + slug + '.somniel.com/';
  return [repo.toLowerCase(), Object.freeze({repo,name,slug,kind,url,origin})];
})));

// Crypto and Games are Somniel sections, not apps: they get the same
// /<slug>/ + <slug>.somniel.com treatment without joining the app catalog,
// download manifest, or platform-icon grid.
const sectionRoutes = Object.freeze(Object.fromEntries(
  [['Crypto','Crypto'],['Games','Games']].map(([repo,name]) => {
    const slug = name.toLowerCase();
    return [repo.toLowerCase(), Object.freeze({repo,name,slug,kind:'section',
      url:'https://' + slug + '.somniel.com/', origin:'https://www.somniel.com/' + slug + '/'})];
  })));

export const knownProjectRoutes = Object.freeze(Object.values(routes));
export const knownSectionRoutes = Object.freeze(Object.values(sectionRoutes));
export const projectRoute = repo => {
  if (typeof repo !== 'string') return undefined;
  let key = repo.toLowerCase();
  if (key === 'marmaladeum') key = 'marmaladeplayer';
  if (Object.hasOwn(routes, key)) return routes[key];
  return Object.hasOwn(sectionRoutes, key) ? sectionRoutes[key] : undefined;
};
export function projectLaunchHref(repo, original, base) {
  const app = projectRoute(repo);
  if (!app) return original;
  // Marcus 2026-12-29: clicking an app opens somniel.com/<slug>/ for every
  // app. Hosted apps are mounted there (that IS the app); handoff apps serve
  // an instant redirect there to <slug>.somniel.com, so no GitHub or
  // third-party domain is ever the visible destination. Wishless lands on
  // its detail page until a public web build exists. Outside the two web
  // bases (native/Tauri './'), fall back to the subdomain URL.
  return (base === '/' || base === '/Somniel/') ? base + app.slug + '/' : app.url;
}

// Deltos only, byte-identical (leave as-is). Dec 11 previews dropped (Marcus
// 2026-12-21); old full APKs are NOT relabeled — native buttons come only from
// verified SUR containers in downloadsManifest.mjs.
const rawDownloads = [["deltos","windows","Windows x64 • Setup EXE • Unsigned; Windows may warn","Deltos","v0.1.239","Deltos-Windows-195af98a51d5fb6417c35c45c08282d112798b32-Deltos_0.1.239_x64-setup.exe"],["deltos","windows","Windows x64 • MSI • Publisher signature not verified","Deltos","v0.1.239","Deltos-Windows-195af98a51d5fb6417c35c45c08282d112798b32-Deltos_0.1.239_x64_en-US.msi"],["deltos","macos","Mac • Apple Silicon DMG • Notarization not verified","Deltos","v0.1.239","Deltos-macOS-195af98a51d5fb6417c35c45c08282d112798b32-Deltos_0.1.239_aarch64.dmg"],["deltos","linux","Linux x86-64 • AppImage","Deltos","v0.1.239","Deltos-Linux-195af98a51d5fb6417c35c45c08282d112798b32-Deltos_0.1.239_amd64.AppImage"],["deltos","linux","Linux x86-64 • Debian / Ubuntu","Deltos","v0.1.239","Deltos-Linux-195af98a51d5fb6417c35c45c08282d112798b32-Deltos_0.1.239_amd64.deb"],["deltos","linux","Linux x86-64 • RPM","Deltos","v0.1.239","Deltos-Linux-195af98a51d5fb6417c35c45c08282d112798b32-Deltos-0.1.239-1.x86_64.rpm"],["deltos","android","Android • Beta APK • Existing older installs may not upgrade","Deltos","v0.1.239","Deltos-Android-Beta-195af98a51d5fb6417c35c45c08282d112798b32.apk"]];
const downloads = [...rawDownloads.map(([slug,icon,platform,repo,tag,asset]) => Object.freeze({
  slug, icon, platform, url: 'https://github.com/marcusdhaynes/' + repo + '/releases/download/' +
    encodeURIComponent(tag) + '/' + encodeURIComponent(asset),
})), ...verifiedDownloads()];
export const projectDownloads = repo => {
  const slug = projectRoute(repo)?.slug;
  return downloads.filter(entry => slug && entry.slug === slug);
};
export const platformLogoPaths = Object.freeze({"windows":"M2 4.5 11 3v8.3H2zm10 6.8V2.8l10-1.6v10.1zM2 12.5h9V21l-9-1.5zm10 0h10v10.1l-10-1.6z","macos":"M17.1 12.4c0-2.5 2-3.7 2.1-3.8-1.2-1.7-3-1.9-3.6-1.9-1.5-.2-2.9.9-3.7.9-.8 0-2-.9-3.3-.9-1.7.1-3.3 1-4.2 2.5-1.8 3.2-.5 8 1.3 10.7.9 1.2 1.9 2.5 3.3 2.4 1.3-.1 1.8-.8 3.4-.8 1.6 0 2.1.8 3.5.8s2.3-1.2 3.1-2.4c1-1.5 1.4-2.9 1.4-3-.1 0-2.8-1.1-2.8-4.5zM14.7 5.2c.7-.9 1.2-2 1.1-3.2-1 .1-2.2.7-2.9 1.6-.7.8-1.2 1.9-1 3.1 1.1.1 2.2-.6 2.8-1.5z","android":"M5 15.5h14v3H5zm0-1.2a7 7 0 0 1 2.5-5.4L6.2 6.5l1-.6 1.4 2.3a7 7 0 0 1 6.8 0l1.4-2.3 1 .6-1.3 2.4a7 7 0 0 1 2.5 5.4zm4-2.8a.8.8 0 1 0 0-1.6.8.8 0 0 0 0 1.6zm6 0a.8.8 0 1 0 0-1.6.8.8 0 0 0 0 1.6z","linux":"M12 2c3 0 4.9 2.7 4.9 5.5 0 3.2 3.1 5.5 3.1 9 0 1.2-.5 2.3-1.3 3l1.8 1c.7.4.4 1.5-.4 1.5h-4.3c-.9 0-1.5-.4-2.1-.8a9.8 9.8 0 0 1-3.4 0c-.6.4-1.2.8-2.1.8H3.9c-.8 0-1.1-1.1-.4-1.5l1.8-1a4.1 4.1 0 0 1-1.3-3c0-3.5 3.1-5.8 3.1-9C7.1 4.7 9 2 12 2zm-2 4.3a.8.8 0 1 0 0 1.6.8.8 0 0 0 0-1.6zm4 0a.8.8 0 1 0 0 1.6.8.8 0 0 0 0-1.6zM12 8 9.5 9.4l2.5 1.7 2.5-1.7L12 8zm0 4c-2.5 0-4 2.4-4 4.5s1.5 3 4 3 4-.9 4-3-1.5-4.5-4-4.5z","generic":"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14z","minternet":"M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19zm-5.5 5h2.1l3.4 5.2 3.4-5.2h2.1v9.2h-2.1v-5.9L12 16 8.6 10.8v5.9H6.5z","web":"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-7.8 8h4.6a15 15 0 0 1 0-5.2A8 8 0 0 0 4.2 10zm11 0h4.6a8 8 0 0 0-4.6-5.2 15 15 0 0 1 0 5.2zM12 4.1a13 13 0 0 1 1.8 5.9h-3.6A13 13 0 0 1 12 4.1zM4.2 14h4.6a15 15 0 0 0 0 5.2A8 8 0 0 1 4.2 14zm11 0h4.6a8 8 0 0 1-4.6 5.2 15 15 0 0 0 0-5.2zM12 19.9a13 13 0 0 1-1.8-5.9h3.6a13 13 0 0 1-1.8 5.9zM4 12a8 8 0 0 1 .1-1h4.6v2H4.1A8 8 0 0 1 4 12zm6.2-1h3.6v2h-3.6zm5.1 0h4.6a8 8 0 0 1 0 2h-4.6z","ios":"M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm0 3v13h8V5zm4 15.2a1.1 1.1 0 1 0 0-2.2 1.1 1.1 0 0 0 0 2.2z","chromeos":"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 6.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7zM5.6 6.2 9 12H3.2A8 8 0 0 1 5.6 6.2zm12.8 0A8 8 0 0 1 20.8 12H15zM4.5 14h5.4l2.1 3.7A8 8 0 0 1 4.5 14zm10.5 0h5.4a8 8 0 0 1-7.5 3.7z","steam-deck":"M7 7h10a5 5 0 0 1 5 5v1a4 4 0 0 1-7.2 2.4L13.5 14h-3l-1.3 1.4A4 4 0 0 1 2 13v-1a5 5 0 0 1 5-5zm0 3v2H5v2h2v2h2v-2h2v-2H9v-2zm9.5.5a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6zm2.5 2.5a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6z","xbox":"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-5.5 3.2c1.8 1 3.7 2.8 5.5 5.3 1.8-2.5 3.7-4.3 5.5-5.3A8 8 0 0 0 6.5 5.2zm13 1.6c-1.7 1.2-3.4 3-5 5.4 1.6 2.4 3.3 4.2 5 5.4a8 8 0 0 0 0-10.8zM4.5 6.8a8 8 0 0 0 0 10.4c1.7-1.2 3.4-3 5-5.4C7.9 9.8 6.2 8 4.5 6.8zm2 12A8 8 0 0 0 17.5 18.8c-1.8-1-3.7-2.8-5.5-5.3-1.8 2.5-3.7 4.3-5.5 5.3z","playstation":"M12 3l4.5 7h-9zm-7 9a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zm0 2a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm14-2h7v7h-7zm2 2v3h3v-3zM9 16h6v2H9zm-2 3h10v2H7z","nintendo":"M4 3h6v18H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm10 0h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6zm-8 4a1.6 1.6 0 1 0 0 3.2A1.6 1.6 0 0 0 6 7zm12 7a1.6 1.6 0 1 0 0 3.2A1.6 1.6 0 0 0 18 14z","smart-tv":"M3 5h18a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-7v2h3v2H7v-2h3v-2H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm1 2v9h16V7z","windows-x64":"M2 4.5 11 3v8.3H2zm10 6.8V2.8l10-1.6v10.1zM2 12.5h9V21l-9-1.5zm10 0h10v10.1l-10-1.6z","windows-arm64":"M2 4.5 11 3v8.3H2zm10 6.8V2.8l10-1.6v10.1zM2 12.5h9V21l-9-1.5zm10 0h10v10.1l-10-1.6z","macos-intel":"M17.1 12.4c0-2.5 2-3.7 2.1-3.8-1.2-1.7-3-1.9-3.6-1.9-1.5-.2-2.9.9-3.7.9-.8 0-2-.9-3.3-.9-1.7.1-3.3 1-4.2 2.5-1.8 3.2-.5 8 1.3 10.7.9 1.2 1.9 2.5 3.3 2.4 1.3-.1 1.8-.8 3.4-.8 1.6 0 2.1.8 3.5.8s2.3-1.2 3.1-2.4c1-1.5 1.4-2.9 1.4-3-.1 0-2.8-1.1-2.8-4.5zM14.7 5.2c.7-.9 1.2-2 1.1-3.2-1 .1-2.2.7-2.9 1.6-.7.8-1.2 1.9-1 3.1 1.1.1 2.2-.6 2.8-1.5z","macos-apple-silicon":"M17.1 12.4c0-2.5 2-3.7 2.1-3.8-1.2-1.7-3-1.9-3.6-1.9-1.5-.2-2.9.9-3.7.9-.8 0-2-.9-3.3-.9-1.7.1-3.3 1-4.2 2.5-1.8 3.2-.5 8 1.3 10.7.9 1.2 1.9 2.5 3.3 2.4 1.3-.1 1.8-.8 3.4-.8 1.6 0 2.1.8 3.5.8s2.3-1.2 3.1-2.4c1-1.5 1.4-2.9 1.4-3-.1 0-2.8-1.1-2.8-4.5zM14.7 5.2c.7-.9 1.2-2 1.1-3.2-1 .1-2.2.7-2.9 1.6-.7.8-1.2 1.9-1 3.1 1.1.1 2.2-.6 2.8-1.5z","linux-x64":"M12 2c3 0 4.9 2.7 4.9 5.5 0 3.2 3.1 5.5 3.1 9 0 1.2-.5 2.3-1.3 3l1.8 1c.7.4.4 1.5-.4 1.5h-4.3c-.9 0-1.5-.4-2.1-.8a9.8 9.8 0 0 1-3.4 0c-.6.4-1.2.8-2.1.8H3.9c-.8 0-1.1-1.1-.4-1.5l1.8-1a4.1 4.1 0 0 1-1.3-3c0-3.5 3.1-5.8 3.1-9C7.1 4.7 9 2 12 2zm-2 4.3a.8.8 0 1 0 0 1.6.8.8 0 0 0 0-1.6zm4 0a.8.8 0 1 0 0 1.6.8.8 0 0 0 0-1.6zM12 8 9.5 9.4l2.5 1.7 2.5-1.7L12 8zm0 4c-2.5 0-4 2.4-4 4.5s1.5 3 4 3 4-.9 4-3-1.5-4.5-4-4.5z","linux-arm64":"M12 2c3 0 4.9 2.7 4.9 5.5 0 3.2 3.1 5.5 3.1 9 0 1.2-.5 2.3-1.3 3l1.8 1c.7.4.4 1.5-.4 1.5h-4.3c-.9 0-1.5-.4-2.1-.8a9.8 9.8 0 0 1-3.4 0c-.6.4-1.2.8-2.1.8H3.9c-.8 0-1.1-1.1-.4-1.5l1.8-1a4.1 4.1 0 0 1-1.3-3c0-3.5 3.1-5.8 3.1-9C7.1 4.7 9 2 12 2zm-2 4.3a.8.8 0 1 0 0 1.6.8.8 0 0 0 0-1.6zm4 0a.8.8 0 1 0 0 1.6.8.8 0 0 0 0-1.6zM12 8 9.5 9.4l2.5 1.7 2.5-1.7L12 8zm0 4c-2.5 0-4 2.4-4 4.5s1.5 3 4 3 4-.9 4-3-1.5-4.5-4-4.5z"});

export const projectDownloadOptions = repo => {
  const available = projectDownloads(repo);
  return [['windows','Windows'],['macos','macOS'],['linux','Linux'],['android','Android'],['minternet','Minternet extension']]
    .map(([icon,name]) => ({icon,name,links:available.filter(item=>item.icon===icon)}))
    .filter(option=>option.links.length); // no placeholder/greyed platforms, ever
};

// Marcus 2026-12-22: every app card shows ALL 12 platforms, icons only,
// minimal boxes. Arch variants (Windows/macOS/Linux x64/ARM/Intel) collapse
// into their platform icon; exact variant + extra formats live in the
// tooltip and the All-platforms details. Available = instant download (or
// open web); unavailable = muted icon, honest status tooltip, no fake link.
export const PLATFORM_ICON_GROUPS = Object.freeze([
  ['android','Android'],['ios','iOS'],['windows','Windows'],['macos','macOS'],
  ['linux','Linux'],['web','Web'],['xbox','Xbox'],['playstation','PlayStation'],
  ['nintendo','Nintendo'],['steam-deck','Steam Deck'],['chromeos','ChromeOS'],
  ['smart-tv','Smart TV'],
].map(([id,label])=>Object.freeze({id,label,icon:id})));
const groupOf = d => {
  const p = d.platformId || d.icon || '';
  if (p.startsWith('windows')) return 'windows';
  if (p.startsWith('macos')) return 'macos';
  if (p.startsWith('linux')) return 'linux';
  return p;
};
export function projectPlatformIcons(repo, launchHref, appName) {
  const app = projectRoute(repo);
  const name = appName || app?.name || repo;
  const statuses = projectPlatformStatus(repo);
  const byId = Object.fromEntries(statuses.map(s=>[s.id,s]));
  const downloads = projectDownloads(repo);
  return PLATFORM_ICON_GROUPS.map(g => {
    const groupDownloads = downloads.filter(d=>groupOf(d)===g.id);
    // Archived build artifacts are deliberately secondary. Only a direct
    // downloadable native file can activate the main platform icon.
    const primary = groupDownloads.find(d=>d.channel!=='archive' && !/\.zip$/i.test(d.url));
    const extras = groupDownloads.filter(d=>d!==primary);
    const variantStatus = statuses.filter(s=>groupOf({platformId:s.id})===g.id);
    if (g.id === 'web') {
      const st = byId.web;
      const available = app?.kind !== 'source' && st?.status !== 'not-applicable' && !!launchHref;
      const reason = available ? 'Open '+name+' web app'
        : (st?.text || name+' — no public web build yet');
      return Object.freeze({...g, available, url: available ? launchHref : undefined,
        status: available ? 'live-web' : (st?.status || 'building'),
        title: reason, ariaLabel: reason, extras: Object.freeze([])});
    }
    if (primary) {
      const more = extras.length ? ' · +'+extras.length+' more format'+(extras.length>1?'s':'')+' in All platforms' : '';
      const arch = variantStatus.filter(s=>!['verified-container','archive-build-only','verified-native','signed-native-pending-install','verified-desktop-unsigned'].includes(s.status))
        .map(s=>s.label+': '+s.status.replaceAll('-',' ')).join(' · ');
      return Object.freeze({...g, available:true, url:primary.url, download:primary,
        status:primary.channel==='desktop-native'?'verified-desktop-unsigned':primary.channel==='native'?(primary.installationVerified?'verified-native':'signed-native-pending-install'):'verified-container',
        title:'Download '+primary.platform+more+(arch?' · '+arch:''),
        ariaLabel:'Download '+name+' · '+primary.platform, extras:Object.freeze(extras)});
    }
    const archive = extras.some(d=>d.channel==='archive' || /\.zip$/i.test(d.url));
    const st = byId[g.id] || variantStatus[0];
    const reason = archive ? g.label+' — standalone download not verified; legacy archive available in All platforms (extract first; build only)'
      : st?.text || (g.label+' — not published yet for '+name);
    return Object.freeze({...g, available:false, url:undefined,
      status: archive ? 'archive-build-only' : (st?.status || 'building'), title:reason,
      ariaLabel:reason, extras:Object.freeze(extras)});
  });
}
