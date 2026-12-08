// Audited in-memory filename preview at upstream f99681d82e7afe0240ce2c95f1edcf10738e145d.
// The snapshot is held by this commit, not fetched from mutable Enumu Pages.
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const assets = Object.freeze({
  'index.html':'1d82bdf5341ed0a95ed323bc51a5b4ef34cff7340e03e809611115ab522de77c',
  'index-CNn2n4Xy.js':'dac50db49b02b8e28e2c3fb44cd20daf05fbfeb75e79fa4a6721267e4750b315',
  'index-_GB09NJ2.css':'9142b8784023fe4ac277258a74226f9c0001ff7dce4f43f61f124ce0515bad31',
});
const pathPrefix='preview-assets';
const vendor = file => readFile(new URL('./vendor/enumu-f99681d/'+file,import.meta.url));
const policy="default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'none'; worker-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";

export async function qualifiedEnumu(reader=vendor) {
  return Promise.all(Object.entries(assets).map(async ([file,pin]) =>{
    const bytes=await reader(file);
    if (!Buffer.isBuffer(bytes) || bytes.length>100_000 ||
        createHash('sha256').update(bytes).digest('hex')!==pin)
      throw new Error('unreviewed Enumu file: ' + file);
    return [file,bytes];
  }));
}
export async function stageEnumu(dest){
  let files;
  try { files = await qualifiedEnumu(); }
  catch (e) {
    console.warn('Enumu remains a handoff: '+(e instanceof Error ? e.message : 'asset check failed'));
    return false;
  }
  // DreamHost's separate root assets transfer excludes directories named "assets".
  // Keep these route-specific files outside that exclusion.
  await mkdir(join(dest,pathPrefix),{recursive:true});
  for(const [file,body] of files)if(file!=='index.html')await writeFile(join(dest,pathPrefix,file),body);
  await writeFile(join(dest,'.htaccess'), '<IfModule mod_mime.c>\n'+
    '  AddType text/javascript .js\n  AddType text/css .css\n</IfModule>\n'+
    '<IfModule mod_headers.c>\n  <Files "index.html">\n'+
    '    Header always set Content-Security-Policy "'+policy+"; frame-ancestors 'none'"+'"\n'+
    '  </Files>\n</IfModule>\n');
  const html=files.find(([file])=>file==='index.html')[1].toString('utf8');
  const scoped=html.replace('<head>','<head><meta http-equiv="Content-Security-Policy" content="'+policy+'">')
    .replaceAll('/Enumu/assets/','./'+pathPrefix+'/')
    .replace('</head>','<meta name="description" content="Preview filename changes locally; full filesystem rename uses Enumu on desktop."></head>');
  await writeFile(join(dest,'index.html'),scoped);
  return true;
}
