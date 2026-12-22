import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { knownProjectRoutes, platformLogoPaths, projectDownloads, projectPlatformStatus } from '../src/data/projectRoutes.mjs';
import { stageChatGPTBackup } from './stage-chatgpt-backup.mjs';
import { stageEnumu } from './stage-enumu.mjs';
import { stageAxiom } from './stage-axiom.mjs';
const safe = value => String(value).replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[s]);

export function renderHandoff(app, base) {
  const links = projectDownloads(app.repo);
  const sourceOnly = app.kind === 'source';
  const note = sourceOnly ? 'A public browser build is not available. Visit the official project for source and status.' :
    'Opens the official site on another domain. Your existing sign-in and app data stay where they are.';
  const downloads = !links.length ? '' : '<div role="group" aria-label="'+safe(app.name)+' downloads">' +
    links.map(entry=>'<a class="icon" data-platform="'+(entry.platformId||entry.icon)+'" data-icon="'+entry.icon+'" rel="noopener noreferrer" href="'+safe(entry.url)+'" title="'+safe(entry.platform)+
      '" aria-label="'+safe('Download '+app.name+' · '+entry.platform)+'"><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd"><path d="'+platformLogoPaths[entry.icon]+'"/></svg></a>').join('')+'</div>';
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
    '<meta name="referrer" content="no-referrer">'+(sourceOnly?'':'<meta http-equiv="refresh" content="0;url='+safe(app.url)+'">')+'<title>'+safe(app.name)+' | Somniel</title>'+
    '<style>*{box-sizing:border-box}html{color-scheme:light dark}body{margin:0;background:#f3f2ee;color:#1a1a1a;font:1rem/1.55 system-ui,sans-serif}main{max-width:34rem;margin:14vh auto;padding:0 1.2rem}h1{font:600 clamp(2.2rem,10vw,4.25rem)/1.08 Georgia,serif;margin:.65em 0 0}.tag{font-size:.72rem;letter-spacing:.16em;text-transform:uppercase}p{margin:1rem 0;max-width:39ch}a{color:inherit}a:focus-visible{outline:2px solid #987545;outline-offset:3px}.open,.icon{display:inline-grid;place-items:center;min-height:44px;border:1px solid #98836b;border-radius:.6rem;text-decoration:none}.open{padding:.5rem 1rem;background:#d1ad7d;color:#211700;font-weight:700}.icon{width:44px;height:44px;padding:.5rem;margin:.8rem .3rem 0 0}.icon svg{width:20px;height:20px}.platform-status li{display:flex;gap:.5rem;align-items:flex-start;list-style:none;margin:.4rem 0}.platform-status svg{width:16px;height:16px;flex:none;margin-top:.2rem}@media(prefers-color-scheme:dark){body{background:#10131a;color:#f3efe4}}@media(max-width:450px){main{margin:8vh auto}}</style></head>'+
    '<body><main data-somniel-project="'+safe(app.slug)+'" data-project-mode="'+(sourceOnly?'source':'handoff')+'">'+
    '<a class="tag" href="'+safe(base)+'projects/">Somniel projects</a><h1>'+safe(app.name)+'</h1><p>'+note+'</p>'+
    '<a class="open" rel="noopener noreferrer" href="'+safe(app.url)+'">'+(sourceOnly?'View project':'Open official site')+'</a>'+
    downloads+(projectPlatformStatus(app.repo).length?'<details class="platform-status"><summary>All platforms</summary><ul>'+projectPlatformStatus(app.repo).map(s=>'<li data-status="'+s.status+'" data-platform="'+s.id+'"><svg aria-hidden="false" role="img" aria-label="'+safe(s.label)+'" focusable="false" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd"><path d="'+platformLogoPaths[s.icon]+'"/></svg><span>'+safe(s.text)+'</span></li>').join('')+'</ul></details>':'')+'</main></body></html>';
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
