import { execFileSync } from 'node:child_process';
import { scholarshipPage } from './scholarship-page.mjs';
import { projectPlatformStatus, projectPlatformIcons, knownProjectRoutes, platformLogoPaths, projectLaunchHref } from '../src/data/projectRoutes.mjs';
import { renderProjectRoutes } from './render-project-routes.mjs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { canonicalAppName, canonicalAppRepo, canonicalAppUrl } from '../src/data/appOrigins.mjs';
import { PUBLIC_DEFAULTS as data } from '../src/data/publicFallback.mjs';
import { HOME_HERO, HOME_CHAPTERS } from '../src/data/homeOverview.mjs';
import { TRUST_OVERVIEW as trust } from '../src/data/trustOverview.mjs';
import { PORTFOLIO_ICONS, portfolioLink, portfolioImage, portfolioSvg, portfolioDesignSvg, portfolioDesignColor } from '../src/data/trustPortfolioIcons.mjs';
import { DOCUMENT_CENTER as documentCenter, TRUST_DOCUMENTS as trustDocs } from '../src/data/trustDocuments.mjs';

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
  '#somniel-static-shell .trust-static-portfolio>div{display:flex;flex-wrap:wrap;justify-content:center;gap:9px}#somniel-static-shell .trust-static-portfolio a{display:flex;flex-direction:column;align-items:center;gap:4px;color:var(--fg,#222);font-size:10px;text-decoration:none;max-width:75px}#somniel-static-shell .trust-static-portfolio img{display:block;width:48px;height:48px}#somniel-static-shell .trust-static-portfolio a span{color:#09090a;border-radius:5px;padding:3px 5px;box-shadow:inset 0 1px 0 #fff9,inset 0 -2px 3px #0003;overflow-wrap:anywhere}' +
  'html.somniel-js #somniel-static-shell,#root:not(:empty)+#somniel-static-shell{display:none!important}' +
  '#somniel-static-shell{min-height:100vh;background:var(--bg,#f3f2ee);color:var(--fg,#1a1a1a);font-family:Inter,system-ui,sans-serif}' +
  '#somniel-static-shell nav{min-height:38px;display:flex;align-items:center;justify-content:space-between;padding:0 3%;border-bottom:1px solid rgba(120,120,120,.16)}' +
  '#somniel-static-shell nav a{color:inherit;text-decoration:none;font-weight:650;font-size:12px}' +
  '#somniel-static-shell nav span{display:flex;gap:18px;flex-wrap:wrap}' +
  '#somniel-static-shell nav span a{font-size:11px;opacity:.78}#somniel-static-shell nav .static-account{color:var(--accent,#b49343);font-weight:700}' +
  '#somniel-static-shell .static-brand{display:inline-flex;align-items:center;gap:5px;min-height:24px;color:inherit;font-weight:700;text-decoration:none;white-space:nowrap}#somniel-static-shell .static-brand img{display:block;width:auto;height:22px;aspect-ratio:829/1201;object-fit:contain;flex:none}#somniel-static-shell .static-footer{border-top:1px solid rgba(120,120,120,.16);font-size:11px;color:var(--muted,#777)}#somniel-static-shell .static-footer>div{box-sizing:border-box;max-width:1280px;width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;margin:auto;padding:6px}#somniel-static-shell .static-footer-links{display:flex;min-width:0;align-items:center;justify-content:center;flex-wrap:wrap;gap:3px 8px}#somniel-static-shell .static-footer-links a{display:inline-flex;align-items:center;padding:2px;min-height:24px;color:inherit;text-decoration:none;white-space:nowrap}#somniel-static-shell .static-footer-links span{height:12px;width:1px;background:rgba(120,120,120,.16)}#somniel-static-shell .static-footer small{font-size:10px;text-align:right}@media(max-width:760px){#somniel-static-shell .static-footer>div{display:grid;grid-template-columns:auto minmax(0,1fr);gap:3px 6px}#somniel-static-shell .static-footer-links{grid-column:1/-1;grid-row:2;gap:2px 4px;font-size:10px}#somniel-static-shell .static-footer small{grid-column:2;grid-row:1}}' +

  '#somniel-static-shell.site-static-subpage main{width:80%;max-width:none!important;padding-inline:0!important}#somniel-static-shell main{max-width:1250px;margin:0 auto;padding:40px 20px 70px;text-align:center}' +
  '#somniel-static-shell h1{font-family:"Playfair Display",Georgia,serif;font-size:clamp(34px,5.4vw,70px);letter-spacing:-.05em;line-height:1.06;margin:8px auto 16px;max-width:1000px}' +
  '#somniel-static-shell p{font-size:clamp(13px,1.3vw,18px);line-height:1.65;color:var(--muted,#777);max-width:680px;margin:0 auto 22px}' +
  '#somniel-static-shell .eyebrow{font-size:11px;text-transform:uppercase;letter-spacing:.22em;color:var(--accent,#e8c48c)}' +
  '#somniel-static-shell .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),288px));justify-content:center;gap:12px;margin:30px auto 0;text-align:left}' +
  '#somniel-static-shell .tile{height:7rem;min-height:7rem;box-sizing:border-box;overflow:hidden}' +
  '#somniel-static-shell .tile{padding:8px;border-radius:12px;border:1px solid var(--border,#ddd);background:var(--surface,#fff);min-width:0}' +
  '#somniel-static-shell .tile h2{font-size:17px;margin:0 0 10px;font-family:Georgia,serif}' +
  '#somniel-static-shell .tile p{font-size:12px;margin:0;line-height:1.5}' +
  '#somniel-static-shell .tile:has(.download-icons){height:auto;min-height:7rem}#somniel-static-shell .download-icons{clear:both;margin-top:6px}#somniel-static-shell .platform-grid{display:grid;grid-template-columns:repeat(6,1fr);gap:2px}#somniel-static-shell .download-icons .platform-control{display:grid;place-items:center;height:34px;padding:5px;text-decoration:none;border-radius:6px;color:inherit;list-style:none}#somniel-static-shell .download-icons a.platform-control:hover{background:rgba(128,128,128,.14)}#somniel-static-shell .download-icons .project-platform-unavailable{opacity:.32;cursor:not-allowed}#somniel-static-shell .download-icons summary::-webkit-details-marker{display:none}#somniel-static-shell .download-icons summary{cursor:pointer}#somniel-static-shell .download-icons [role=img]{opacity:.5}#somniel-static-shell .download-icons :focus-visible{outline:2px solid currentColor;outline-offset:1px}#somniel-static-shell .download-icons .platform-grid svg{width:19px;height:19px}#somniel-static-shell .download-icons summary{text-align:center;letter-spacing:2px;opacity:.65}#somniel-static-shell .download-icons ul{margin:6px 0;padding-left:16px;font-size:12px}#somniel-static-shell .download-icons li{margin-bottom:6px}#somniel-static-shell .platform-status li{display:flex;gap:6px;align-items:flex-start;list-style:none}#somniel-static-shell .platform-status svg{width:14px;height:14px;flex:none;margin-top:2px}' +
  '#somniel-static-shell .tile img{width:40px;height:40px;object-fit:cover;border-radius:10px;float:left;margin:0 14px 8px 0}' +
  '#somniel-static-shell .wishless-art img{width:100%;height:auto;aspect-ratio:1536/1104;object-fit:contain;float:none;margin:0 0 12px}' +
  '#somniel-static-shell .cta{display:inline-flex;padding:12px 22px;border-radius:30px;background:var(--accent,#e8c48c);color:var(--bg,#111);text-decoration:none;font-size:12px;font-weight:bold}' +
  '@media(max-width:650px){#somniel-static-shell nav span{gap:9px}#somniel-static-shell nav span a{font-size:9px}#somniel-static-shell main{padding-top:28px}}' +
  '#somniel-static-shell .trust-static{max-width:1050px}#somniel-static-shell .trust-static .trust-static-hero{padding:34px 14px;background:#161b26;border:1px solid #8e7e5a;border-radius:24px;color:#faf5e9}' +
  '#somniel-static-shell .trust-static .trust-static-hero .eyebrow,#somniel-static-shell .trust-static .trust-static-hero h2{color:#e8c48c}#somniel-static-shell .trust-static .trust-static-hero .eyebrow{text-transform:none}#somniel-static-shell .trust-static .trust-static-hero p{color:#e2e3e6;margin:0 auto 8px;padding:0 8px}' +
  '#somniel-static-shell .trust-static h2{font:600 clamp(22px,3vw,32px)/1.25 Georgia,serif;margin:26px auto 12px}#somniel-static-shell .trust-static .tile{height:auto;min-height:112px;padding:18px}#somniel-static-shell .trust-static .tile h2{margin:0 0 10px;font-size:20px}#somniel-static-shell .trust-static .notice{font-size:11px;border-top:1px solid var(--border,#ddd);padding-top:12px;margin-top:24px}' +
  '#somniel-static-shell .trust-static-board{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:12px;text-align:left;margin-top:15px}#somniel-static-shell .trust-static-board article,#somniel-static-shell .trust-static-details details{border:1px solid var(--border,#ddd);border-radius:14px;padding:15px;background:var(--surface,#fff)}#somniel-static-shell .trust-static-board h2{margin:0 0 10px}#somniel-static-shell .trust-static-board p{margin:0 0 8px}#somniel-static-shell .trust-static-details{max-width:760px;margin:auto;text-align:left}#somniel-static-shell .trust-static-details details{margin-bottom:8px}#somniel-static-shell .trust-static-details summary{font-size:15px;font-weight:700;cursor:pointer}#somniel-static-shell .trust-static-details p{margin:10px 0 0;font-size:13px}#somniel-static-shell .trust-static-references a{font-size:13px;font-weight:650;color:inherit}' +
  '</style>';

const brand = '<img src="'+base+'brand/somniel.png" alt="" width="829" height="1201">';
const navigation = '<nav><a class="static-brand" href="' + base + '">'+brand+'SOMNIEL</a><span>' +
  [['Subsidiaries', 'subsidiaries/'], ['Trust', 'trust/'], ['Projects', 'projects/']]
  .map(([title, url]) => '<a href="' + base + url + '">' + title + '</a>').join('') + '<a class="static-account" href="'+base+'login/" aria-label="Account Login">Account</a></span></nav>';
const staticFooter = '<footer class="static-footer"><div><a class="static-brand" href="'+base+'">'+brand+'Somniel</a><div class="static-footer-links">'+[['Subsidiaries','subsidiaries/'],['Trust','trust/'],['Projects','projects/']].map(([title,url])=>'<a href="'+base+url+'">'+title+'</a>').join('')+'<span aria-hidden="true"></span><a href="#">Privacy</a><a href="#">Terms</a><a href="#">Cookies</a></div><small>© 2026 Somniel Holdings LLC. All rights reserved.</small></div></footer>';

const card = (title, description, img, url, downloads = '') => '<article class="tile' + (title.toLowerCase() === 'wishless' ? ' wishless-art' : '') + '">' +
  (img ? '<img src="' + safeUrl(img) + '" alt="" width="70" height="70" decoding="async" loading="lazy">' : '') +
  '<h2>' + (url ? '<a href="' + safeUrl(url) + '" rel="noopener noreferrer">' + escape(title) + '</a>' : escape(title)) + '</h2><p>' + escape(description) + '</p>' +
  (url ? '<a href="' + safeUrl(url) + '" rel="noopener noreferrer">Visit</a>' : '') + downloads + '</article>';
const staticDownloads = app => {
  const logo = icon => '<svg focusable="false" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="' + platformLogoPaths[icon] + '"/></svg>';
  const launch = projectLaunchHref(app.repo, app.url, base);
  const icons = projectPlatformIcons(app.repo, launch, app.name);
  const cells = icons.map(i => i.available
    ? '<a class="platform-control '+(i.id==='web'?'project-platform-web':'project-download')+'" data-platform-group="'+i.id+'" data-platform="'+((i.download&&i.download.platformId)||i.id)+'" data-icon="'+i.icon+'" data-status="'+i.status+'" href="'+safeUrl(i.url)+'" rel="noopener noreferrer" aria-label="'+escape(i.ariaLabel)+'" title="'+escape(i.title)+'">'+logo(i.icon)+'</a>'
    : '<span class="platform-control project-platform-unavailable" data-platform-group="'+i.id+'" data-platform="'+i.id+'" data-icon="'+i.icon+'" data-status="'+i.status+'" role="img" aria-disabled="true" aria-label="'+escape(i.ariaLabel)+'" title="'+escape(i.title)+'" tabindex="0">'+logo(i.icon)+'</span>').join('');
  const st = projectPlatformStatus(app.repo);
  const extras = icons.flatMap(i=>i.extras);
  const status = (st.length||extras.length) ? '<details class="platform-status"><summary aria-label="All platform details for '+escape(app.name)+'" title="All platforms">···</summary><ul>'+st.map(x=>'<li data-status="'+x.status+'" data-platform="'+x.id+'"><svg focusable="false" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" role="img" aria-label="'+escape(x.label)+'"><path d="'+platformLogoPaths[x.icon]+'"/></svg><span>'+escape(x.text)+'</span></li>').join('')+extras.map(d=>'<li><svg focusable="false" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="'+platformLogoPaths[d.icon]+'"/></svg><a href="'+safeUrl(d.url)+'" rel="noopener noreferrer" aria-label="'+escape('Download '+app.name+' \u00b7 '+d.platform)+'">'+escape(d.platform)+'</a></li>').join('')+'</ul></details>' : '';
  return '<div class="download-icons" role="group" aria-label="'+escape(app.name+' platforms')+'"><div class="platform-grid">'+cells+'</div>'+status+'</div>';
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
const homeStyle = '<style id="somniel-home-first-paint">'+await readFile('src/pages/public/Home.css','utf8')+'</style>';
const pages = {
  '': {
    title: 'Somniel Holdings LLC',
    content: '<main class="somniel-home" data-testid="somniel-home"><section class="home-masthead" aria-labelledby="home-title"><div class="home-editorial"><p class="home-kicker">Somniel Holdings LLC</p><h1 id="home-title">'+escape(HOME_HERO.title)+'</h1><p class="home-lede">'+escape(HOME_HERO.subtitle)+'</p><a class="home-primary" href="'+base+'subsidiaries/">'+escape(HOME_HERO.cta)+'<span aria-hidden="true">↗</span></a></div><figure class="home-crest-plate" aria-label="Somniel crest"><span class="home-plate-label" aria-hidden="true">SOMNIEL</span><div class="home-crest-frame"><img class="home-crest" data-testid="somniel-home-logo" src="'+base+'brand/somniel.png" alt="Somniel crest" width="829" height="1201" fetchpriority="high" decoding="async"></div><figcaption>Technology · Creation · Stewardship</figcaption></figure></section><section class="home-chapters" aria-labelledby="home-chapters-title"><div class="home-chapters-heading"><h2 id="home-chapters-title">Explore Somniel</h2><span aria-hidden="true">I — III</span></div><div class="home-chapter-list">'+HOME_CHAPTERS.map(chapter=>'<a class="home-chapter" href="'+base+chapter.route+'/"><span class="home-chapter-number" aria-hidden="true">'+escape(chapter.number)+'</span><span class="home-chapter-copy"><strong>'+escape(chapter.title)+'</strong><span>'+escape(chapter.description)+'</span></span><span class="home-chapter-arrow" aria-hidden="true">↗</span></a>').join('')+'</div></section></main>'
  },
  subsidiaries: {
    title: 'Subsidiaries | Somniel',
    eyebrow: 'Our Ecosystem',
    headline: 'Subsidiary Businesses',
    text: trust.cashflowChart.portfolio.intro,
    cards: trust.cashflowChart.portfolio.groups.map(g=>'<article class="tile trust-static-portfolio"><h2>'+escape(g.name)+'</h2><div>'+g.apps.map(name=>{const icon=PORTFOLIO_ICONS[name];return '<a href="'+safeUrl(portfolioLink(icon,base))+'"><img src="'+escape(portfolioImage(icon))+'" width="48" height="48" alt=""><span style="background-color:'+escape(portfolioDesignColor(icon))+'">'+escape(name)+'</span></a>';}).join('')+'</div></article>').join('')
  },
  // founders page hidden Jan 1, 2027; restore entry + nav link to bring back
  trust: {
    title: 'The Trust | Somniel',
    // Keep every material disclosure readable with JavaScript disabled.
    content: '<main class="trust-static"><header class="trust-static-hero"><div class="eyebrow">' + escape(trust.eyebrow) + '</div><h1>' + escape(trust.title) + '</h1><h2>' + escape(trust.headline) + '</h2><p>' + escape(trust.introduction) + '</p><p><strong>' + escape(trust.status) + '</strong></p></header>' +
      '<section class="trust-static-board"><article><h2>' + escape(trust.status) + '</h2><p>Drafted ' + escape(trust.draftDate) + '</p><p>' + escape(trust.statusDescription) + '</p></article><article><h2>' + escape(trust.proposedInterest) + ' — ' + escape(trust.ownershipLabel) + '</h2><p>' + escape(trust.ownershipNote) + '</p></article></section>' +
      '<h2>' + escape(trust.conceptTitle) + '</h2><p>' + escape(trust.concept) + '</p><h2>' + escape(trust.valuesTitle) + '</h2><section class="grid">' + trust.values.map(v => card(v.title, v.tag + ': ' + v.description)).join('') + '</section>' +
      '<h2>' + escape(trust.timelineTitle) + '</h2><section class="grid">' + trust.timeline.map(v => card(v.title, v.label + ': ' + v.description)).join('') + '</section>' +
      '<h2>' + escape(trust.structureTitle) + '</h2><p>' + escape(trust.structureIntro) + '</p><p>' + escape(trust.transferLabel) + '</p><h2>' + escape(trust.ownershipChart.title) + '</h2><section class="grid">' + card(trust.ownershipChart.trust.title,trust.ownershipChart.trust.label+': '+trust.ownershipChart.trust.description) + '</section><p>' + escape([trust.ownershipChart.holdingsEdge,trust.ownershipChart.minorityEdge,trust.ownershipChart.veteranEdge].join(' · ')) + '</p><h2>' + escape(trust.trustBranchTitle) + '</h2><section class="grid">' + Object.values(trust.structure).map(v => card(v.title, v.label + ': ' + v.description)).join('') + '</section><h2>' + escape(trust.vanguard.branchTitle) + '</h2><p>' + escape(trust.vanguard.status) + '</p><section class="grid">' + [trust.vanguard.owner,trust.vanguard.company].map(v=>card(v.title,v.label+': '+v.description)).join('') + '</section><h2>' + escape(trust.vanguard.relationshipTitle) + '</h2><p>' + escape(trust.vanguard.relationship) + '</p><h2>' + escape(trust.ownershipChart.economicsTitle) + '</h2><p>' + escape(trust.ownershipChart.economics) + '</p><p>' + escape(trust.roleNote) + '</p>' +
      '<h2>' + escape(trust.cashflowChart.title) + '</h2><p>' + escape(trust.cashflowChart.intro) + '</p><h2>' + escape(trust.cashflowChart.portfolio.title) + '</h2><p>' + escape(trust.cashflowChart.portfolio.intro) + '</p><section class="grid">' + trust.cashflowChart.portfolio.groups.map(g=>'<article class="tile trust-static-portfolio"><h2>'+escape(g.name)+'</h2><div>'+g.apps.map(name=>{const icon=PORTFOLIO_ICONS[name];return '<a href="'+safeUrl(portfolioLink(icon,base))+'"><img src="'+escape(portfolioImage(icon))+'" width="48" height="48" alt=""><span style="background-color:'+escape(portfolioDesignColor(icon))+'">'+escape(name)+'</span></a>';}).join('')+'</div></article>').join('') + '</section><p>' + escape(trust.cashflowChart.portfolio.note) + '</p><h2>' + escape(trust.cashflowChart.portfolio.collectionTitle) + '</h2><p>' + escape(trust.cashflowChart.portfolio.collection) + '</p><p>' + escape(trust.cashflowChart.portfolio.connector) + '</p><section class="grid">' + [trust.cashflowChart.holdingsSource,trust.cashflowChart.vanguardSource,trust.cashflowChart.holdings,trust.cashflowChart.vanguard].map(v=>card(v.title,v.label+': '+v.description)).join('') + '</section>' +
      '<h2>' + escape(trust.cashflowChart.licenseTitle) + '</h2><p>' + escape(trust.cashflowChart.license) + '</p><section class="grid">' + [trust.cashflowChart.holdingsCosts,trust.cashflowChart.vanguardCosts].map(v=>card(v.title,v.label+': '+v.description)).join('') + '</section><p>' + escape([trust.cashflowChart.holdingsDistribution,trust.cashflowChart.minorityDistribution,trust.cashflowChart.veteranDistribution].join(' · ')) + '</p><section class="grid">' + [trust.cashflowChart.trust,trust.cashflowChart.veteran,trust.cashflowChart.administration,...trust.cashflowChart.allocations].map(v=>card(v.title,v.description)).join('') + '</section><p>' + escape(trust.cashflowChart.disclaimer) + '</p>' +
      '<h2>' + escape(trust.vanguard.rolesTitle) + '</h2><p>' + escape(trust.vanguard.rolesIntro) + '</p><section class="grid">' + trust.vanguard.roles.map(v=>card(v.title,v.label+': '+v.description)).join('') + '</section>' +
      '<h2>' + escape(trust.vanguard.capabilitiesTitle) + '</h2><p>' + escape(trust.vanguard.capabilitiesIntro) + '</p><p>' + escape(trust.vanguard.capabilities.join(' · ')) + '</p>' +
      '<h2>' + escape(trust.vanguard.flowTitle) + '</h2><p>' + escape(trust.vanguard.flowIntro) + '</p><section class="grid">' + trust.vanguard.flow.map(v=>card(v.title,v.description)).join('') + '</section><p>' + escape(trust.vanguard.flowNote) + '</p>' +
      '<h2>' + escape(trust.softwareLicense.title) + '</h2><p><strong>' + escape(trust.softwareLicense.status) + '</strong></p><p>' + escape(trust.softwareLicense.intro) + '</p><section class="trust-static-details">' + trust.softwareLicense.clauses.map(v=>'<details open><summary>'+escape(v.title)+'</summary><p>'+escape(v.summary)+'</p><p>'+escape(v.text)+'</p></details>').join('') + '</section>' +
      '<h2>' + escape(trust.softwareLicense.scheduleTitle) + '</h2><section class="grid">' + trust.softwareLicense.schedule.map(v=>card(v.title,v.description)).join('') + '</section>' +
      '<h2>' + escape(trust.softwareLicense.readinessTitle) + '</h2><p>' + escape(trust.softwareLicense.readinessIntro) + '</p>' + trust.softwareLicense.readiness.map(v=>'<p><strong>Open:</strong> '+escape(v)+'</p>').join('') +
      '<h2>' + escape(trust.softwareLicense.referencesTitle) + '</h2><section class="trust-static-references">' + trust.softwareLicense.references.map(ref=>'<p><a href="'+safeUrl(ref.href)+'" rel="noopener noreferrer">'+escape(ref.title)+'</a><br>'+escape(ref.subtitle)+'</p>').join('') + '</section><p>' + escape(trust.softwareLicense.notice) + '</p>' +
      '<h2>' + escape(trust.distributionTitle) + '</h2><p>' + escape(trust.distributionIntro) + '</p><section class="grid">' + trust.distribution.map(v => card(v.title, v.description)).join('') + '</section><h2>' + escape(trust.recipientTitle) + '</h2><section class="grid">' + trust.recipients.map(v => card(v.title, v.description)).join('') + '</section>' +
      '<h2>' + escape(trust.governanceTitle) + '</h2><section class="trust-static-details">' + trust.governance.map(v => '<details open><summary>' + escape(v.title) + '</summary><p>' + escape(v.description) + '</p></details>').join('') + '</section>' +
      '<h2>' + escape(trust.vanguard.readinessTitle) + '</h2><p>' + escape(trust.vanguard.readinessIntro) + '</p><section class="grid">' + trust.vanguard.readiness.map(v=>card(v.title,v.description)).join('') + '</section>' +
      '<h2>' + escape(trust.vanguard.safeguardsTitle) + '</h2><section class="grid">' + trust.vanguard.safeguards.map(v=>card(v.title,v.description)).join('') + '</section>' +
      '<h2>' + escape(trust.vanguard.referencesTitle) + '</h2><section class="trust-static-references">' + trust.vanguard.references.map(ref => '<p><a href="' + safeUrl(ref.href) + '" rel="noopener noreferrer">' + escape(ref.title) + '</a><br>' + escape(ref.subtitle) + '</p>').join('') + '</section>' +
      '<h2>' + escape(trust.reviewTitle) + '</h2><p>' + escape(trust.reviewIntro) + '</p><section class="grid">' + trust.review.map(v => card(v.title, v.description)).join('') + '</section>' +
      '<h2>' + escape(trust.referencesTitle) + '</h2><section class="trust-static-references">' + trust.references.map(ref => '<p><a href="' + safeUrl(ref.href) + '" rel="noopener noreferrer">' + escape(ref.title) + '</a><br>' + escape(ref.subtitle) + '</p>').join('') + '</section>' +
      '<h2>' + escape(documentCenter.title) + '</h2><p><strong>' + escape(documentCenter.status) + '</strong></p><p>' + escape(documentCenter.intro) + '</p><p><a href="' + base + 'trust/documents/complete-packet.html" download>Download Complete Draft Packet</a></p><section class="trust-static-details">' + documentCenter.groups.map(g=>'<h2>'+escape(g.title)+'</h2>'+g.documents.map(d=>'<details><summary>'+escape(d.title)+'</summary><p>'+escape(d.kind)+'</p>'+d.clauses.map(c=>'<p>'+escape(c)+'</p>').join('')+'<p><a href="'+base+'trust/documents/'+d.id+'.html">Open Print-Friendly Draft</a> · <a href="'+base+'trust/documents/'+d.id+'.html" download>Download Draft</a></p></details>').join('')).join('') + '</section><h2>Official Agency Forms &amp; Sources</h2><section class="trust-static-references">' + documentCenter.references.map(ref=>'<p><a href="'+safeUrl(ref.href)+'" rel="noopener noreferrer">'+escape(ref.title)+'</a></p>').join('') + '</section><p class="notice">'+escape(documentCenter.notice)+'</p>' +
      '<h2>' + escape(trust.closing) + '</h2><p class="notice">' + escape(trust.notice) + '</p></main>'
  },
  scholarship: {
    title:'Scholarship | Somniel',
    content:'<main><iframe title="Scholarship application document" sandbox="allow-scripts allow-same-origin allow-downloads allow-modals allow-popups allow-popups-to-escape-sandbox" style="display:block;width:100%;height:1000px;border:0" srcdoc="'+escape(scholarshipPage(base,portfolioImage(PORTFOLIO_ICONS['Scholarship']),portfolioImage(PORTFOLIO_ICONS['Scholarship'],'stitched'),true))+'"></iframe></main>'
  },
  projects: {
    title: 'Projects | Somniel',
    eyebrow: 'Innovation Lab',
    headline: 'Future Initiatives',
    text: 'Experimental ventures and emerging technologies architected to redefine the boundaries of modern enterprise.',
    cards: apps.filter(app => app.name.toLowerCase() !== 'wishless').map(app => card(app.name, 'Published Somniel application', app.thumbnail,
      projectLaunchHref(app.repo, app.url, base), staticDownloads(app))).join('') + '<h2 style="grid-column:1/-1">Video Games</h2>' + apps.filter(app => app.name.toLowerCase() === 'wishless').map(app => card(app.name, 'Fantasy adventure video game', app.thumbnail, projectLaunchHref(app.repo, app.url, base), staticDownloads(app))).join('') +
      card('Scholarship', 'Proposed educational support program · Applications Not Yet Open', base+'trust/portfolio-icons/enamel/scholarship.svg', base+'scholarship/') + data.projects.map(x => card(x.name, x.description)).join('')
  },
  crypto: {
    title: 'Crypto | Somniel',
    eyebrow: 'Digital Assets',
    headline: 'Crypto',
    text: 'Tokens built by Somniel on Solana devnet. All three are test-network scaffolds with fixed supply and revoked authorities — they have no monetary value, are not for sale, and cannot be minted further.',
    cards: data.cryptos.map(x => card(x.name + ' (' + x.symbol + ')', x.tagline || x.description)).join('')
  },
  games: {
    title: 'Games | Somniel',
    eyebrow: 'Video Games',
    headline: 'Games',
    text: 'Video games built by Somniel.',
    cards: card('Wishless', 'Fantasy adventure video game', base + 'thumbnails/wishless-original-06673c18.webp', base + 'wishless/') +
      data.projects.map(x => card(x.name, x.description)).join('')
  }
};

if (!source.includes('<div id="root"></div>')) throw new Error('Missing empty React mount node');
for (const [route, page] of Object.entries(pages)) {
  const document = '<div id="somniel-static-shell"'+(route?' class="site-static-subpage"':'')+'>' + navigation +
    (page.content || ('<main><div class="eyebrow">' + escape(page.eyebrow) + '</div>' +
    '<h1>' + escape(page.headline) + '</h1><p>' + escape(page.text) + '</p>' +
    (page.action || '') + '<section class="grid">' + page.cards + '</section></main>')) + staticFooter + '</div>';
  const output = source
    .replace(/<title>[\s\S]*?<\/title>/, '<title>' + escape(page.title) + '</title>')
    .replace('</head>', style + (route === '' ? homeStyle : '') + '</head>')
    .replace('<div id="root"></div>', '<div id="root"></div>' + document);
  const dest = join('dist', route);
  await mkdir(dest, { recursive: true });
  await writeFile(join(dest, 'index.html'), output);
}

// Public redacted template artifacts are generated from the exact UI data.
const docsDir = join('dist','trust','documents');
await mkdir(docsDir,{recursive:true});
const docStyle='body{font:15px/1.65 system-ui,sans-serif;color:#20242b;max-width:850px;margin:25px auto;padding:0 18px}h1,h2,h3{line-height:1.25;color:#20242b}h1{font-size:28px}h2{border-bottom:1px solid #bca16c;padding-bottom:7px;margin-top:26px}p{overflow-wrap:anywhere}.draft{background:#f5efdf;border-left:4px solid #937044;padding:12px;font-weight:650}.kind{font-size:13px;color:#535760}a{color:#79592b}section{break-inside:avoid-page}nav{font-size:13px}@media print{body{margin:0;padding:0;font-size:11pt;max-width:none}nav{display:none}section{break-inside:auto}h2,h3{break-after:avoid}a{color:#222;text-decoration:none}}';
const docSection = d => '<section id="'+escape(d.id)+'"><h2>'+escape(d.title)+'</h2><p class="kind">'+escape(d.kind)+' · Public Draft</p>'+d.clauses.map(c=>'<p>'+escape(c)+'</p>').join('')+'</section>';
const docRefs='<h2>Official Agency Forms &amp; Sources</h2><ul>'+documentCenter.references.map(r=>'<li><a href="'+safeUrl(r.href)+'">'+escape(r.title)+'</a></li>').join('')+'</ul>';
const docHtml=(title,body)=>'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escape(title)+' | Somniel Draft</title><style>'+docStyle+'</style></head><body><nav><a href="'+base+'trust/">Return to Trust</a> · Use the browser print command for PDF or paper.</nav><h1>'+escape(title)+'</h1><p class="draft">'+escape(documentCenter.status)+'</p><p>'+escape(documentCenter.intro)+'</p>'+body+docRefs+'<p class="draft">'+escape(documentCenter.notice)+'</p></body></html>';
for(const d of trustDocs) await writeFile(join(docsDir,d.id+'.html'),docHtml(d.title,docSection(d)));
await writeFile(join(docsDir,'complete-packet.html'),docHtml('Complete Proposed Legal Draft Packet','<h2>Document Index</h2><ol>'+trustDocs.map(d=>'<li><a href="#'+escape(d.id)+'">'+escape(d.title)+'</a></li>').join('')+'</ol>'+documentCenter.groups.map(g=>'<h2>'+escape(g.title)+'</h2>'+g.documents.map(docSection).join('')).join('')));
// Scoped public portfolio information pages for items without a dedicated
// reviewed application route. These are not invented live apps or token sales.
for(const icon of Object.values(PORTFOLIO_ICONS)){
  const iconDir=join('dist','trust','portfolio-icons');
  await mkdir(iconDir,{recursive:true});
  await writeFile(join(iconDir,icon.slug+'.svg'),portfolioSvg(icon));
  await mkdir(join(iconDir,'enamel'),{recursive:true});
  await writeFile(join(iconDir,'enamel',icon.slug+'.svg'),portfolioDesignSvg(icon));
  if(icon.route!==null)continue;
  const detailDir=join('dist','trust','portfolio',icon.slug);
  await mkdir(detailDir,{recursive:true});
  const note=icon.kind==='coin'?'This is a test-network scaffold. It has no monetary value, is not offered for sale, and this overview does not claim returns or investment eligibility.':'This shared sign-in capability is used through participating Somniel applications; no standalone application or independent sign-in route is asserted.';
  const detail='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escape(icon.name)+' | Somniel</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#11141d;color:#f8f3ea;font:15px/1.65 system-ui,sans-serif;padding:18px;box-sizing:border-box}main{max-width:540px;background:#171b26;border:1px solid #bca16c80;border-radius:22px;padding:30px;text-align:center}img{width:110px;height:110px}h1{margin:10px 0;font-size:32px}p{color:#dedfe1}a{color:#e8c48c;display:inline-block;margin:12px 8px}.label{color:#e8c48c;font-size:12px;font-weight:650}</style></head><body><main><img src="'+escape(portfolioImage(icon))+'" alt=""><p class="label">Somniel Portfolio · '+(icon.kind==='coin'?'Test-Network Scaffold':'Shared Authentication')+'</p><h1>'+escape(icon.name)+'</h1><p>'+escape(icon.description)+'</p><p>'+escape(note)+'</p><a href="'+base+'trust/">Return to Trust Portfolio</a>'+(icon.kind==='coin'?'<a href="'+base+'crypto/">View Somniel Crypto</a>':'<a href="'+base+'projects/">View Somniel Projects</a>')+'</main></body></html>';
  await writeFile(join(detailDir,'index.html'),detail);
}
await renderProjectRoutes({base,source});
// Verified frozen public institutional data; no network-dependent rebuild or applicant query.
execFileSync(process.env.PYTHON || 'python3',['scripts/generate-scholarship-data.py','--from-snapshot'],{stdio:'inherit'});

// Private workspace deep-links remain empty client-rendered shells on
// both hosts. No account or management data is serialized; both old
// bookmarks and the unified routes enter the same authorization gate.
const privateRoutes = [
  'login', 'auth-bridge', 'dashboard', 'dashboard/files', 'dashboard/settings',
  'dashboard/administration', 'dashboard/employees', 'dashboard/contractor-projects',
  'dashboard/payroll', 'dashboard/payscale', 'dashboard/cms', 'dashboard/roadmap',
  'admin', 'admin/employees', 'admin/contractor-projects', 'admin/payroll',
  'admin/payscale', 'admin/cms', 'admin/roadmap', 'admin/settings'
];
for (const route of privateRoutes) {
  const dir = join('dist', route);
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'index.html'), source);
}
console.log('Pre-rendered seven public HTML pages and kept private routes client-only for ' + mode + '.');

// Scholarship is now a normal public-layout route above; its isolated document is embedded in both static and React layouts.

// Keep the already published plural URL as a non-duplicating compatibility redirect.
await mkdir(join('dist','scholarships'),{recursive:true});
await writeFile(join('dist','scholarships','index.html'),'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="canonical" href="https://somniel.com/scholarship/"><meta http-equiv="refresh" content="0;url=../scholarship/"><title>Scholarship | Somniel</title></head><body><p><a href="../scholarship/">Continue to Scholarship</a></p></body></html>');
