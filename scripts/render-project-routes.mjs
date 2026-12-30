import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { knownProjectRoutes, platformLogoPaths, projectPlatformStatus, projectPlatformIcons } from '../src/data/projectRoutes.mjs';
import { stageChatGPTBackup } from './stage-chatgpt-backup.mjs';
import { stageEnumu } from './stage-enumu.mjs';
import { stageAxiom } from './stage-axiom.mjs';
const safe = value => String(value).replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[s]);

// Runs synchronously in <head>, before the meta refresh leaves www: if this
// origin holds the shared keep-signed-in session, publish it as
// Domain=.somniel.com cookies (+ keep flag) so the destination subdomain
// app is signed in on arrival instead of depending on the partitioned
// github.io relay iframe. No-op on github.io (cannot set somniel.com
// cookies) and when no shared session is stored.
const sharedSessionSyncScript = '<script>(function(){try{' +
  'var host=(location.hostname||"").toLowerCase();' +
  'if(!/^(?:[a-z0-9-]+\\.)?somniel\\.com$/.test(host))return;' +
  'var token=localStorage.getItem("somniel.identity.shared.v1");' +
  'if(!token||token.length>8192||/\\s/.test(token))return;' +
  'var ts=Number(localStorage.getItem("somniel.identity.shared.ts.v1"));' +
  'if(!Number.isSafeInteger(ts)||ts<=0)ts=0;' +
  'var epoch=Number(localStorage.getItem("somniel.identity.shared.epoch.v1"));' +
  'if(!Number.isSafeInteger(epoch)||epoch<=0)epoch=0;' +
  'var tomb=Number(localStorage.getItem("somniel.identity.logout.ts.v1"));' +
  'if(!Number.isSafeInteger(tomb)||tomb<=0)tomb=0;' +
  'document.cookie.split(";").forEach(function(r){r=r.trim();' +
  'if(r.indexOf("somniel.identity.logout.ts.v1=")===0)tomb=Math.max(tomb,Number(decodeURIComponent(r.slice(30)))||0);' +
  'if(r.indexOf("somniel.identity.shared.epoch.v1=")===0)epoch=Math.max(epoch,Number(decodeURIComponent(r.slice(33)))||0);});' +
  // Tombstoned copy: clear it, never publish/heal it back to life.
  'if(tomb&&(epoch?epoch<=tomb||(ts>0&&ts<=tomb):!ts||ts<=tomb)){' +
  '["somniel.identity.shared.v1","somniel.identity.shared.ts.v1","somniel.identity.shared.epoch.v1","somniel.identity.username.v1","somniel.keepSignedIn.v1"].forEach(function(k){localStorage.removeItem(k);' +
  'document.cookie=k+"=; Domain=.somniel.com; Path=/; Max-Age=0; Secure; SameSite=Lax";' +
  'document.cookie=k+"=; Path=/; Max-Age=0; Secure; SameSite=Lax";});return;}' +
  'if(!ts){ts=Date.now();localStorage.setItem("somniel.identity.shared.ts.v1",String(ts));}' +
  'localStorage.setItem("somniel.keepSignedIn.v1","1");' +
  'var attrs="; Domain=.somniel.com; Path=/; Max-Age=2592000; Secure; SameSite=Lax";' +
  'document.cookie="somniel.identity.shared.v1="+encodeURIComponent(token)+attrs;' +
  'document.cookie="somniel.identity.shared.ts.v1="+encodeURIComponent(String(ts))+attrs;' +
  'if(epoch)document.cookie="somniel.identity.shared.epoch.v1="+encodeURIComponent(String(epoch))+attrs;' +
  'document.cookie="somniel.keepSignedIn.v1=1"+attrs;' +
  '}catch(e){}})();</' + 'script>';

export function renderHandoff(app, base) {
  const sourceOnly = app.kind === 'source';
  const note = sourceOnly ? 'A public browser build is not available. Visit the official project for source and status.' :
    'Opening ' + app.name + ' at ' + app.slug + '.somniel.com.';
  // The web icon must leave this handoff page: projectLaunchHref now points
  // back at /<slug>/ (this page), so use the subdomain handoff target.
  const icons = projectPlatformIcons(app.repo, app.url, app.name);
  const logo = icon => '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd"><path d="'+platformLogoPaths[icon]+'"/></svg>';
  const downloads = '<div class="platform-grid" role="group" aria-label="'+safe(app.name)+' platforms">' +
    icons.map(i=> i.available
      ? '<a class="icon '+(i.id==='web'?'project-platform-web':'project-download')+'" data-platform-group="'+i.id+'" data-platform="'+((i.download&&i.download.platformId)||i.id)+'" data-icon="'+i.icon+'" data-status="'+i.status+'" rel="noopener noreferrer" href="'+safe(i.url)+'" title="'+safe(i.title)+'" aria-label="'+safe(i.ariaLabel)+'">'+logo(i.icon)+'</a>'
      : '<span class="icon project-platform-unavailable" data-platform-group="'+i.id+'" data-platform="'+i.id+'" data-icon="'+i.icon+'" data-status="'+i.status+'" role="img" aria-disabled="true" title="'+safe(i.title)+'" aria-label="'+safe(i.ariaLabel)+'" tabindex="0">'+logo(i.icon)+'</span>').join('')+'</div>';
  const extras = icons.flatMap(i=>i.extras);
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
    '<meta name="referrer" content="no-referrer">'+sharedSessionSyncScript+(sourceOnly?'':'<meta http-equiv="refresh" content="0;url='+safe(app.url)+'">')+'<title>'+safe(app.name)+' | Somniel</title>'+
    '<style>*{box-sizing:border-box}html{color-scheme:light dark}body{margin:0;background:#f3f2ee;color:#1a1a1a;font:1rem/1.55 system-ui,sans-serif}main{max-width:34rem;margin:14vh auto;padding:0 1.2rem}h1{font:600 clamp(2.2rem,10vw,4.25rem)/1.08 Georgia,serif;margin:.65em 0 0}.tag{font-size:.72rem;letter-spacing:.16em;text-transform:uppercase}p{margin:1rem 0;max-width:39ch}a{color:inherit}a:focus-visible{outline:2px solid #987545;outline-offset:3px}.open{display:inline-grid;place-items:center;min-height:44px;border:1px solid #98836b;border-radius:.6rem;text-decoration:none;padding:.5rem 1rem;background:#d1ad7d;color:#211700;font-weight:700}.platform-grid{display:grid;grid-template-columns:repeat(6,1fr);gap:2px;max-width:22rem;margin-top:.8rem}.icon{display:grid;place-items:center;height:38px;padding:.4rem;border-radius:.45rem;text-decoration:none;color:inherit}a.icon:hover{background:rgba(128,128,128,.16)}.project-platform-unavailable{opacity:.32;cursor:not-allowed}.icon svg{width:21px;height:21px}.platform-status summary{text-align:center;letter-spacing:2px;opacity:.65;cursor:pointer;max-width:22rem}.platform-status li{display:flex;gap:.5rem;align-items:flex-start;list-style:none;margin:.4rem 0}.platform-status svg{width:16px;height:16px;flex:none;margin-top:.2rem}@media(prefers-color-scheme:dark){body{background:#10131a;color:#f3efe4}}@media(max-width:450px){main{margin:8vh auto}}</style></head>'+
    '<body><main data-somniel-project="'+safe(app.slug)+'" data-project-mode="'+(sourceOnly?'source':'handoff')+'">'+
    '<a class="tag" href="'+safe(base)+'projects/">Somniel projects</a><h1>'+safe(app.name)+'</h1><p>'+note+'</p>'+
    '<a class="open" rel="noopener noreferrer" href="'+safe(sourceOnly ? (app.origin || app.url) : app.url)+'">'+(sourceOnly?'View project':'Open '+safe(app.name))+'</a>'+
    downloads+((projectPlatformStatus(app.repo).length||extras.length)?'<details class="platform-status"><summary aria-label="All platform details for '+safe(app.name)+'" title="All platforms">···</summary><ul>'+projectPlatformStatus(app.repo).map(s=>'<li data-status="'+s.status+'" data-platform="'+s.id+'"><svg aria-hidden="false" role="img" aria-label="'+safe(s.label)+'" focusable="false" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd"><path d="'+platformLogoPaths[s.icon]+'"/></svg><span>'+safe(s.text)+'</span></li>').join('')+extras.map(d=>'<li><a href="'+safe(d.url)+'" rel="noopener noreferrer" aria-label="'+safe('Download '+app.name+' · '+d.platform)+'">'+safe(d.platform)+'</a></li>').join('')+'</ul></details>':'')+'</main></body></html>';
}

export async function renderProjectRoutes({base, source, output='dist', mount=stageAxiom}){
  for(const app of knownProjectRoutes){
    if(app.slug==='mnemosyne') continue; // Existing dedicated release/workflow owns these bytes.
    const destination=join(output,app.slug);
    await mkdir(destination,{recursive:true});
    await writeFile(join(destination,'index.html'), app.slug==='somniel' ? source : renderHandoff(app,base));
    if(app.slug==='axiom') await mount(destination);
    if(app.slug==='enumu') await stageEnumu(destination);
    if(app.slug==='chatgptbackup') await stageChatGPTBackup(destination);
  }
}
