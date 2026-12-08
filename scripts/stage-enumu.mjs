// Reviewed, in-memory browser preview. Putting native filesystem actions on
// the web is not part of this route: the existing app enforces its Tauri ID.
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const origin = 'https://marcusdhaynes.github.io/Enumu/';
const assets = Object.freeze({
  'index.html':'7a3ae8058f1090a6cd101cf4176ae16a4bb42952e1f8dc5497613d5021571d9a',
  'assets/index-ChD5NGY-.js':'e9e20b93ef85156574f1ca8f6b3c8aac5258d262baa980aa37f7d40f3c0ebc32',
  'assets/index-_GB09NJ2.css':'9142b8784023fe4ac277258a74226f9c0001ff7dce4f43f61f124ce0515bad31',
});
export async function qualifiedEnumu(fetcher=fetch) {
  return Promise.all(Object.entries(assets).map(async ([file,pin]) =>{
    const response = await fetcher(origin + file, {redirect:'error',credentials:'omit',signal:AbortSignal.timeout(12_000)});
    if (!response.ok || !response.body) throw new Error('non-success result');
    let length=0; const parts=[];
    for await(const part of response.body){
      length+=part.byteLength;
      if(length>100_000) throw new Error('size guard');
      parts.push(Buffer.from(part));
    }
    const bytes=Buffer.concat(parts);
    if(createHash('sha256').update(bytes).digest('hex')!==pin) throw new Error('unreviewed Enumu file: ' + file);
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
  await mkdir(join(dest,'assets'),{recursive:true});
  for(const [file,body] of files) if(file !== 'index.html') await writeFile(join(dest,file),body);
  await writeFile(join(dest,'.htaccess'), `<IfModule mod_headers.c>
  <Files "index.html">
    Header always set Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'none'; worker-src 'none'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'"
  </Files>
</IfModule>
`);
  const html=files.find(([file])=>file==='index.html')[1].toString('utf8');
  const scoped = html.replaceAll('/Enumu/assets/','./assets/').replace('</head>',
    '<meta name="description" content="Preview filename changes locally; full filesystem rename uses Enumu on desktop."></head>');
  await writeFile(join(dest,'index.html'),scoped);
  return true;
}
