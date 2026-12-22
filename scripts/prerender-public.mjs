import { projectDownloadOptions, projectPlatformStatus, projectVerifiedDownloads, knownProjectRoutes, platformLogoPaths, projectLaunchHref } from '../src/data/projectRoutes.mjs';
import { renderProjectRoutes } from './render-project-routes.mjs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { canonicalAppName, canonicalAppRepo, canonicalAppUrl } from '../src/data/appOrigins.mjs';
import { PUBLIC_DEFAULTS as data } from '../src/data/publicFallback.mjs';

// Static, meaningful HTML is available before React and Firebase execute.
// React remains authoritative for CMS updates and all interactive controls.
// These documents are build-generated snapshots of the same defaults used by
// the client, not a second content database and never contain private data.
const mode = process.argv[2];
if (!['dreamhost', 'pages'].includes(mode)) throw new Error('Expected dreamhost or pages');
const base = mode === 'pages' ? '/Somniel/' : '/';
const source = await readFile(join('dist', 'index.html'), 'utf8');
const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[ch]);
const safeUrl = value => {
  const url = String(value || '');
  return /^(https:\/\/|\/(?!\/)|#)/i.test(url) ? escape(url) : '#';
};

const style = '<style id="somniel-first-paint">' +
  'html.somniel-js #somniel-static-shell,#root:not(:empty)+#somniel-static-shell{display:none!important}' +
  '#somniel-static-shell{min-height:100vh;background:var(--bg,#f3f2ee);color:var(--fg,#1a1a1a);font-family:Inter,system-ui,sans-serif}' +
  '#somniel-static-shell nav{min-height:38px;display:flex;align-items:center;justify-content:space-between;padding:0 3%;border-bottom:1px solid rgba(120,120,120,.16)}' +
  '#somniel-static-shell nav a{color:inherit;text-decoration:none;font-weight:650;font-size:12px}' +
  '#somniel-static-shell nav span{display:flex;gap:18px;flex-wrap:wrap}' +
  '#somniel-static-shell nav span a{font-size:11px;opacity:.78}' +
  '#somniel-static-shell main{max-width:1250px;margin:0 auto;padding:40px 20px 70px;text-align:center}' +
  '#somniel-static-shell h1{font-family:"Playfair Display",Georgia,serif;font-size:clamp(34px,5.4vw,70px);letter-spacing:-.05em;line-height:1.06;margin:8px auto 16px;max-width:1000px}' +
  '#somniel-static-shell p{font-size:clamp(13px,1.3vw,18px);line-height:1.65;color:var(--muted,#777);max-width:680px;margin:0 auto 22px}' +
  '#somniel-static-shell .eyebrow{font-size:11px;text-transform:uppercase;letter-spacing:.22em;color:var(--accent,#e8c48c)}' +
  '#somniel-static-shell .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),288px));justify-content:center;gap:12px;margin:30px auto 0;text-align:left}' +
  '#somniel-static-shell .tile{height:7rem;min-height:7rem;box-sizing:border-box;overflow:hidden}' +
  '#somniel-static-shell .tile{padding:8px;border-radius:12px;border:1px solid var(--border,#ddd);background:var(--surface,#fff);min-width:0}' +
  '#somniel-static-shell .tile h2{font-size:17px;margin:0 0 10px;font-family:Georgia,serif}' +
  '#somniel-static-shell .tile p{font-size:12px;margin:0;line-height:1.5}' +
  '#somniel-static-shell .tile:has(.download-icons){height:auto;min-height:7rem}#somniel-static-shell .download-icons{display:flex;clear:both;align-items:flex-start;flex-wrap:wrap;gap:4px;margin-top:6px}#somniel-static-shell .download-icons .platform-control{display:inline-grid;place-items:center;min-height:38px;padding:6px 10px;gap:7px;font-size:11px;font-weight:600;text-decoration:none;border-radius:5px;border:1px solid var(--border,#888);color:inherit;list-style:none}#somniel-static-shell .download-icons summary::-webkit-details-marker{display:none}#somniel-static-shell .download-icons summary{cursor:pointer}#somniel-static-shell .download-icons [role=img]{opacity:.5}#somniel-static-shell .download-icons :focus-visible{outline:2px solid currentColor;outline-offset:1px}#somniel-static-shell .download-icons svg{width:16px;height:16px}#somniel-static-shell .download-icons ul{margin:6px 0;padding-left:16px;font-size:12px}#somniel-static-shell .download-icons li{margin-bottom:6px}#somniel-static-shell .platform-status li{display:flex;gap:6px;align-items:flex-start;list-style:none}#somniel-static-shell .platform-status svg{width:14px;height:14px;flex:none;margin-top:2px}' +
  '#somniel-static-shell .tile img{width:40px;height:40px;object-fit:cover;border-radius:10px;float:left;margin:0 14px 8px 0}' +
  '#somniel-static-shell .wishless-art img{width:100%;height:auto;aspect-ratio:1536/1104;object-fit:contain;float:none;margin:0 0 12px}' +
  '#somniel-static-shell .cta{display:inline-flex;padding:12px 22px;border-radius:30px;background:var(--accent,#e8c48c);color:var(--bg,#111);text-decoration:none;font-size:12px;font-weight:bold}' +
  '@media(max-width:650px){#somniel-static-shell nav span{gap:9px}#somniel-static-shell nav span a{font-size:9px}#somniel-static-shell main{padding-top:28px}}' +
  '</style>';

const navigation = '<nav><a href="' + base + '">SOMNIEL</a><span>' +
  [['Subsidiaries', 'subsidiaries/'], ['Founders', 'founders/'], ['Projects', 'projects/']]
  .map(([title, url]) => '<a href="' + base + url + '">' + title + '</a>').join('') + '</span></nav>';
const card = (title, description, img, url, downloads = '') => '<article class="tile' + (title.toLowerCase() === 'wishless' ? ' wishless-art' : '') + '">' +
  (img ? '<img src="' + safeUrl(img) + '" alt="" width="70" height="70" decoding="async" loading="lazy">' : '') +
  '<h2>' + escape(title) + '</h2><p>' + escape(description) + '</p>' +
  (url ? '<a href="' + safeUrl(url) + '" rel="noopener noreferrer">Visit</a>' : '') + downloads + '</article>';
const staticDownloads = app => {
  const logo = icon => '<svg focusable="false" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="' + platformLogoPaths[icon] + '"/></svg>';
  const a = (d,cls) => '<a class="'+cls+'" data-platform="'+(d.platformId||d.icon)+'" data-icon="'+d.icon+'" href="'+safeUrl(d.url)+'" rel="noopener noreferrer" aria-label="'+escape('Download '+app.name+' \u00b7 '+d.platform)+'" title="'+escape(d.sha256?'SHA-256 '+d.sha256:d.platform)+'">'+logo(d.icon)+'<span>'+escape(d.platform)+'</span></a>';
  const verified = projectVerifiedDownloads(app.repo).map(d=>a(d,'platform-control')).join('');
  const legacy = projectDownloadOptions(app.repo).filter(o=>o.links.some(l=>!l.platformId)).map(({icon,name,links}) =>
    links.length===1 ? a(links[0],'platform-control')
    : '<details data-platform="'+icon+'"><summary class="platform-control" aria-label="'+escape(app.name+' \u00b7 '+name+' download options')+'" title="'+escape(name)+'">'+logo(icon)+'<span>'+escape(name)+' \u00b7 '+links.length+' options</span></summary><ul>'+links.map(x=>'<li>'+a(x,'')+'</li>').join('')+'</ul></details>').join('');
  const st = projectPlatformStatus(app.repo);
  const status = st.length ? '<details class="platform-status"><summary>All platforms</summary><ul>'+st.map(s=>'<li data-status="'+s.status+'" data-platform="'+s.id+'"><svg focusable="false" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" role="img" aria-label="'+escape(s.label)+'"><path d="'+platformLogoPaths[s.icon]+'"/></svg><span>'+escape(s.text)+'</span></li>').join('')+'</ul></details>' : '';
  return '<div class="download-icons" role="group" aria-label="'+escape(app.name+' downloads')+'">'+verified+legacy+status+'</div>';
};
let apps = knownProjectRoutes.map(app => ({
  ...app, thumbnail: app.slug === 'wishless' ? base + 'thumbnails/wishless-original-06673c18.webp' : ''
}));
// Use the same discovered app list as the interactive page. Newly published
// apps appear in first-paint HTML after the scheduled capture deployment too.
try {
  const manifest = JSON.parse(await readFile(join('dist', 'thumbnails', 'manifest.json'), 'utf8'));
  if (manifest.schema === 2 && manifest.apps && typeof manifest.apps === 'object') {
    const found = Object.values(manifest.apps).filter(app =>
      app && typeof app.name === 'string' && typeof app.url === 'string' &&
      /^https:\/\//.test(app.url) && app.repo && !['candlelight','sennet','somniel-holdings'].includes(app.repo.toLowerCase()));
    if (found.length) {
      const byRepo = new Map();
      for (const app of found) {
        const key = canonicalAppRepo(app.repo).toLowerCase();
        if (!byRepo.has(key) || key === app.repo.toLowerCase()) byRepo.set(key, app);
      }
      const freshApps = [...byRepo.values()].map(app => ({
      repo: app.repo,
      name: canonicalAppName(app.repo, app.name),
      url: canonicalAppUrl(app.repo, app.url),
      thumbnail: app.repo.toLowerCase() === 'wishless' ? base + 'thumbnails/wishless-original-06673c18.webp' : /^thumbnails\/live\/[a-z0-9-]+\.png$/.test(app.modes?.dark || (app.repo.toLowerCase() === 'calliopen' ? '' : app.modes?.light) || '') ?
        base + (app.modes.dark || app.modes.light) : ''
      }));
      const current = new Map(apps.map(app => [app.repo.toLowerCase(), app]));
      for (const app of freshApps) current.set(canonicalAppRepo(app.repo).toLowerCase(), app);
      apps = [...current.values()].sort((a,b) => a.name.localeCompare(b.name));
    }
  }
} catch { /* Safe known-app fallback if a capture is unavailable. */ }
const pages = {
  '': {
    title: 'Somniel Holdings LLC',
    eyebrow: 'The Architecture of Tomorrow',
    headline: data.hero.title,
    text: data.hero.subtitle,
    cards: [
      card('Global Reach','Operating across multiple continents.'),
      card('Enterprise Security','Robust governance and risk management.'),
      card('Rapid Innovation','Accelerating growth through R&D.'),
      card('Strategic Growth','Expanding through targeted acquisitions.')
    ].join(''),
    action: '<a class="cta" href="' + base + 'subsidiaries/">' + escape(data.hero.cta) + '</a>'
  },
  subsidiaries: {
    title: 'Subsidiaries | Somniel',
    eyebrow: 'Our Ecosystem',
    headline: 'Subsidiary Businesses',
    text: 'A diverse ecosystem of market-leading companies operating across multiple sectors.',
    cards: data.subsidiaries.map(x => card(x.name, x.description, x.logo, x.website)).join('')
  },
  founders: {
    title: 'Founders | Somniel',
    eyebrow: 'The Visionaries',
    headline: 'Meet the Founders',
    text: 'Visionary leaders committed to building the future of enterprise architecture.',
    cards: data.founders.map(x => card(x.name + ' — ' + x.role, x.bio, x.photo)).join('')
  },
  projects: {
    title: 'Projects | Somniel',
    eyebrow: 'Innovation Lab',
    headline: 'Future Initiatives',
    text: 'Experimental ventures and emerging technologies architected to redefine the boundaries of modern enterprise.',
    cards: apps.filter(app => app.name.toLowerCase() !== 'wishless').map(app => card(app.name, 'Published Somniel application', app.thumbnail,
      projectLaunchHref(app.repo, app.url, base), staticDownloads(app))).join('') + '<h2 style="grid-column:1/-1">Video Games</h2>' + apps.filter(app => app.name.toLowerCase() === 'wishless').map(app => card(app.name, 'Fantasy adventure video game', app.thumbnail, projectLaunchHref(app.repo, app.url, base), staticDownloads(app))).join('') +
      data.projects.map(x => card(x.name, x.description)).join('')
  }
};

if (!source.includes('<div id="root"></div>')) throw new Error('Missing empty React mount node');
for (const [route, page] of Object.entries(pages)) {
  const document = '<div id="somniel-static-shell">' + navigation +
    '<main><div class="eyebrow">' + escape(page.eyebrow) + '</div>' +
    '<h1>' + escape(page.headline) + '</h1><p>' + escape(page.text) + '</p>' +
    (page.action || '') + '<section class="grid">' + page.cards + '</section></main></div>';
  const output = source
    .replace(/<title>[\s\S]*?<\/title>/, '<title>' + escape(page.title) + '</title>')
    .replace('</head>', style + '</head>')
    .replace('<div id="root"></div>', '<div id="root"></div>' + document);
  const dest = join('dist', route);
  await mkdir(dest, { recursive: true });
  await writeFile(join(dest, 'index.html'), output);
}

await renderProjectRoutes({base,source});

// The non-public routes remain client-rendered and do not expose sensitive
// content in the build. On DreamHost, provide actual entry files for every
// deep URL so the server can return HTTP 200 without a redirect or 404.
if (mode === 'dreamhost') {
  const privateRoutes = [
    'login', 'auth-bridge', 'dashboard', 'dashboard/files', 'dashboard/settings',
    'admin', 'admin/employees', 'admin/payroll', 'admin/payscale',
    'admin/cms', 'admin/roadmap', 'admin/settings'
  ];
  for (const route of privateRoutes) {
    const dir = join('dist', route);
    await mkdir(dir, { recursive: true });
    await writeFile(join(dir, 'index.html'), source);
  }
}
console.log('Pre-rendered four public HTML pages and kept private routes client-only for ' + mode + '.');
