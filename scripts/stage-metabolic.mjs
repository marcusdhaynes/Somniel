// Actual published MeTABolic browser build. Exact audited release bytes only.
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';

const source='https://marcusdhaynes.github.io/MeTABolic/';
const release='b12d1b20b350fca6a23b3e60c001a5404d80b8bf';
const immutableSource='https://raw.githubusercontent.com/marcusdhaynes/MeTABolic/'+release+'/public/';
const entries=[
 [
  "index.html",
  "84eef4f58176b498152f732a02375227b8b028058c843011c778db22fd1607e1",
  4725
 ],
 [
  "app.mjs",
  "b85b6ac5ab101331fb0e1cab94ff73bf59d82d26a45a5a4d6801b27e7f47e5fe",
  51523
 ],
 [
  "aurora.mjs",
  "51dbd39f84bf7c220cfbbea294ad87217a9fc483196b9fe30fbd0b8da7eb6781",
  10038
 ],
 [
  "brand-dark.svg",
  "b81322ce7df0ebc3901a7a0aaec73089ec1e2b9ca7e4e506c7cc9adc3553ab46",
  3662
 ],
 [
  "brand.svg",
  "1a010f8252b07fe5d775c55815de477ef1d497e5e79e3eaa43348361a2bafab3",
  3662
 ],
 [
  "catalog-config.mjs",
  "2facbec98bacacaf33cdbe2e66ce84c1e57496e14b49d397b5e2616836b23f88",
  437
 ],
 [
  "catalog.mjs",
  "1addea9d4f557cbd82d597c2ec630597d1b160ecaa33a09248b4e8916983fc03",
  2557
 ],
 [
  "core.mjs",
  "cd8f7880d164aebb3afb325969aa1bb13309ba42e9b687203d4bb4cda64a451e",
  7992
 ],
 [
  "icon.svg",
  "982f76d214580e332f3ae021bc2a32a055fd6f13026c83263af578fa03ec9f3f",
  354
 ],
 [
  "journal-sync.mjs",
  "750389ae2b511f5fb5a50b60d7b417a5b47826ca928e2c529dcb1162ef84fe9f",
  3186
 ],
 [
  "manifest.webmanifest",
  "c2f35a219fdf299d11dbdf8295e4610ef9e374d56d1e188367b6919f090903f1",
  326
 ],
 [
  "media/ATTRIBUTION.txt",
  "c1cbd16497025ad3480ef315fbedc458fed5ec52f486baa2953d06092cdddb64",
  299
 ],
 [
  "media/aurora.svg",
  "a50f21f846dda2cce76ad702d578865c168ff4d189fc2d1ca46378f2a39a34a6",
  1518
 ],
 [
  "media/bodyweight.jpg",
  "8e6757ae0dc1d50a30f0ea67cdb330994947716a106451860cf7362bcd15f9f4",
  66786
 ],
 [
  "media/cardio.jpg",
  "78ed92c9f2eea25c1675288343d1a1ba145f447b02e5d5c1dfc80ab052419fc1",
  79903
 ],
 [
  "media/lower-body.jpg",
  "ab3d56b0b44e82d189dfd88de2838220445cb245fae8a0f1586daa67355604d4",
  55460
 ],
 [
  "media/strength.jpg",
  "4df9977b0e85a1ecbe07cca6846d3a2049e3e65a3e899eddccfd562f56eceadc",
  65228
 ],
 [
  "metabolism.mjs",
  "5d6d84cc449cc2c14bd21d6770a309f64fe9c8cc8c9af4b53fc12f37ad06161d",
  2698
 ],
 [
  "motion.mjs",
  "e2b19a6ba909ca2bf10e76c9a65737963b6ab0626296fdf675f91ae26fcef965",
  4513
 ],
 [
  "scanner.mjs",
  "d0838d6ea14a666664789bb99faeb0eefb49c5c7e21b1c899d5b2dfd442e9237",
  2496
 ],
 [
  "somniel-account-manager.mjs",
  "246066dd759e94a755659388a99684224bd4bba9c12bee5579c040e06e3b74f7",
  7839
 ],
 [
  "somniel-identity.mjs",
  "701c675d609a4c911de3495fc8079eb5043abfc307c8c86f321b2b0ec27d0586",
  8274
 ],
 [
  "somniel-panel.mjs",
  "81515491649b335fc595a2504f2d7f9939703dfe35fd49643496c9c28365f49a",
  52495
 ],
 [
  "somniel.mjs",
  "95222a3899e1ff583bebedcb6261b3d875be185fe09a372ea578ad535deb1b4f",
  5895
 ],
 [
  "style.css",
  "7b7250c4e03fb6683c6a237c4b8f7e354a8a9213a13a9fa525cdc1318dc11cb7",
  95017
 ],
 [
  "sw.js",
  "f6d208617d3ed47f02d86951918c1522625396b616a99289670ebebaf4adca91",
  2454
 ],
 [
  "catalog.json",
  "21c37ff59f8e5e307588416dd5c21fc87b9dace0d2dbab38b419e48f02a80692",
  8145889
 ],
 [
  "exercises.json",
  "cb6f3de4cf257651daa910d4ae3d8c3e45ac21886c69ecf881f97b18a25aad64",
  809618
 ],
 [
  "zxing-browser.min.js",
  "b5ad3df920738ca7adcb74508d7e6b6a5b9024993fb9a0c702da1ad8964eca07",
  395062
 ],
 [
  "barcode-licenses.txt",
  "61c409380eaa092c16532e7681b33b5ced5692ed683b7c80977fc1910a073843",
  14422
 ]
];
const generated=new Set(['catalog.json','exercises.json','barcode-licenses.txt']);
const dataPrefix='somniel:metabolic:';
const connect="https://tbrqqjrzknhdnwcpkqro.supabase.co";
const policy="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; font-src 'self'; media-src 'self' blob:; worker-src 'self'; manifest-src 'self'; connect-src 'self' "+connect+"; object-src 'none'; frame-src 'none'; form-action 'none'; base-uri 'none'";
const noProxy = "throw Error('Use the built-in USDA or Open Food Facts catalog, or enter the food manually. This hosted version cannot use a custom proxy.')";
const accountNote = 'Email sign-in uses your existing Somniel account. Social sign-in is not available at this address yet. New account signup is also unavailable until its confirmation return is qualified. The guest journal here is separate from the old site; nothing was moved or erased.';
function replace(source,key,value){
  if(!source.includes(key)) throw Error('source adaptation did not apply for '+key.slice(0,50));
  return source.replace(key,()=>value);
}
const text=(files,name)=>files.get(name).toString('utf8');
const set=(files,name,value)=>files.set(name,Buffer.from(value,'utf8'));

export async function qualifiedMetabolic(fetcher=fetch){
  return new Map(await Promise.all(entries.map(async ([path,sha,size])=>{
    const url=path==='zxing-browser.min.js' ? 'https://cdn.jsdelivr.net/npm/@zxing/browser@0.1.5/umd/zxing-browser.min.js' : (generated.has(path)?source:immutableSource)+path;
    const res=await fetcher(url,{redirect:'error',credentials:'omit',signal:AbortSignal.timeout(20_000)});
    if(!res.ok||!res.body) throw Error('missing published module '+path);
    let total=0; const buffers=[];
    for await (const bytes of res.body) {
      total+=bytes.byteLength; if(total>size) throw Error('wrong length: '+path);
      buffers.push(Buffer.from(bytes));
    }
    const actual=Buffer.concat(buffers);
    if(total!==size||createHash('sha256').update(actual).digest('hex')!==sha) throw Error('unreviewed release asset: '+path);
    return [path,actual];
  })));
}

export async function stageMetabolic(destination){
  let files;
  try {
    files=await qualifiedMetabolic();
    let html=text(files,'index.html');
    html=replace(html,'METABOLIC_RELEASE_SHA',release);
    html=replace(html,'<head>','<head><meta http-equiv="Content-Security-Policy" content="'+policy+'"><meta name="referrer" content="no-referrer">');
    html=replace(html,'<meta name="metabolic-preview" content="enabled">','');
    html=replace(html,'<script type="module" src="dev-preview.mjs"></script>','');
    html=replace(html,'onclick="this.parentElement.hidden=true"','id="auth-dismiss"');
    set(files,'index.html',html);
    let app=text(files,'app.mjs');
    if((app.match(/'metabolic-v1'/g)||[]).length<2||!app.includes("'metabolic-sync:'")) throw Error('unreviewed storage access');
    app=app.replaceAll("'metabolic-v1'","'"+dataPrefix+"journal:v1'").replaceAll("'metabolic-sync:'","'"+dataPrefix+"sync:'");
    app=replace(app,"'metabolic-plan-completed:'","'"+dataPrefix+"plan-completed:'");
    app=replace(app,"document.querySelector('meta[name=theme-color]').content=","let themeMeta=document.querySelector('meta[name=theme-color]');if(!themeMeta){themeMeta=document.createElement('meta');themeMeta.name='theme-color';document.head.append(themeMeta)}themeMeta.content=");
    app=replace(app,"if(location.hostname.endsWith('.github.io'))throw err","throw err");
    const proxyStart=app.indexOf("if(!data.proxy&&location.hostname.endsWith('.github.io'))throw Error(");
    const proxyEnd=app.indexOf("\n",proxyStart);
    if(proxyStart<0||proxyEnd<0||!app.slice(proxyStart,proxyEnd).includes("new URL('/api/'+path"))throw Error('unreviewed API fallback');
    app=app.slice(0,proxyStart)+noProxy+'}'+app.slice(proxyEnd);
    const settingsForm = app.match(/'<form id="proxy"[^\n]+?<\/form><p class="muted">/)?.[0];
    if(!settingsForm) throw Error('custom proxy form not found');
    app=replace(app,settingsForm,"'<p class=\"muted\">");
    app=replace(app,"navigator.serviceWorker.register('./sw.js')","navigator.serviceWorker.register('./sw.js',{scope:'./'})");
    app+="\nwindow.document.getElementById('auth-dismiss')?.addEventListener('click',e=>{e.currentTarget.parentElement.hidden=true});\n";
    // The root carries the status attribute too. Updating its text would
    // remove HEAD and BODY when a journal starts syncing.
    app=replace(app,"document.querySelectorAll('[data-sync-status]')","(document.body?.querySelectorAll('[data-sync-status]')||[])");
    app=replace(app,"function render(){const prior=motionBefore();","function render(){if(!document.head||!document.getElementById('main'))return;const prior=motionBefore();");
    set(files,'app.mjs',app);
    const motion=text(files,'motion.mjs');
    set(files,'motion.mjs',replace(motion,"'translate3d('+sign*18+'px,4px,0)'","'translate3d('+(matchMedia('(max-width: 640px)').matches?0:sign*18)+'px,4px,0)'"));
    const sync=text(files,'journal-sync.mjs');
    set(files,'journal-sync.mjs',replace(sync,"'metabolic-sync:'","'"+dataPrefix+"sync:'"));
    let account=text(files,'somniel.mjs');
    account=account.replaceAll("'metabolic.oauth.pending.v2'","'"+dataPrefix+"oauth:pending:v2'")
      .replaceAll("'metabolic.oauth.verifier.v2'","'"+dataPrefix+"oauth:verifier:v2'");
    account=replace(account,"sessionKey:'metabolic.somniel.v1'","sessionKey:'"+dataPrefix+"account:v1'");
    const gate=account.match(/^const hosted=.*;$/m)?.[0];
    if(!gate) throw Error('social provider gate not found');
    account=replace(account,gate,"const hosted=false;");
    account=replace(account,"status.textContent=authError;","status.textContent=authError;const routeNote=document.createElement('p');routeNote.id='metabolic-route-account-note';routeNote.textContent="+JSON.stringify(accountNote)+";el.append(routeNote);");
    account=replace(account,"$('showSignup').onclick=()=>mode(true);","$('showSignup').hidden=true;$('showSignup').disabled=true;");
    account=replace(account,"document.querySelectorAll('[data-sync-status]')","(document.body?.querySelectorAll('[data-sync-status]')||[])");
    set(files,'somniel.mjs',account);
    let sw=text(files,'sw.js');
    sw=replace(sw,'METABOLIC_BUILD_ID',release);
    sw=replace(sw,"'metabolic-shell-v9:'","'somniel-metabolic-shell-v1:'");
    sw=replace(sw,"'./dev-preview.mjs', ",'');
    const manifest=JSON.parse(text(files,'manifest.webmanifest'));
    if(manifest.scope!=='./'||manifest.start_url!=='./') throw Error('manifest is not base path safe');
    set(files,'sw.js',sw);
  } catch(error) {
    console.warn('MeTABolic remains a handoff: '+error.message);
    return false;
  }
  await mkdir(destination,{recursive:true});
  await writeFile(join(destination,'.htaccess'),'<IfModule mod_headers.c>\n  Header always set Content-Security-Policy "'+policy+'; frame-ancestors \'none\'"\n  Header always set Referrer-Policy "no-referrer"\n  <Files "sw.js">\n    Header always set Service-Worker-Allowed "./"\n  </Files>\n</IfModule>\n');
  for (const [name,bytes] of files) {
    if(name==='index.html')continue;
    const dest=join(destination,name);await mkdir(dirname(dest),{recursive:true});await writeFile(dest,bytes);
  }
  await writeFile(join(destination,'index.html'),files.get('index.html'));
  return true;
}
