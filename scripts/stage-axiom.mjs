// Mount the exact audited, storage-free Axiom Pages build. Its worker is
// relative, registration scope is local, and CacheStorage prefix includes
// this scope. No candidate from a future release runs on Somniel implicitly.
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const upstream = 'https://marcusdhaynes.github.io/Axiom/';
const hashes = Object.freeze({
  'index.html':'31617574daba6c0afd4bbf6e9c6b91c8bd3d3d23943386b59f75dcdbcaab7c18',
  'app.js':'98f9a2e333cfa8a4c1255c231b8c69bcaf079748f802e2058fd36751df606750',
  'codec.mjs':'94411bf12eaff49387b804f0d4c9d596fe50abcd0c88ffacb16f21c16c97cbbd',
  'jpeg-engine.mjs':'c52acb6c3d2dac04aeddb52af2b1836de6cab57b5691a208ffb998ec18555c3f',
  'manifest.webmanifest':'75fd053c76559a3377bd0c510cbd976ac3fc9aec502eefc87d833984e8e88fa0',
  'icon.svg':'1e98dfd78c9e5d2ab49d13b55f2064ef69dc28b10b4c3a284e9dea6071963b76',
  'sw.js':'f179ef9bc639a18cec68dbe7a2217e57427045c16cbfe84aa3d0aa5f60c8002f',
  'LICENSE-purejsimage.txt':'37de930850438b5b4b5a57fefb7204f171797dc9de8e5be0b32eadad2d330eff',
});
async function readBounded(response) {
  if (!response.ok || !response.body) throw new Error('non-success result');
  const chunks = [];
  let size = 0;
  for await (const part of response.body) {
    size += part.byteLength;
    if (size > 2_000_000) throw new Error('size guard');
    chunks.push(Buffer.from(part));
  }
  return Buffer.concat(chunks);
}
export async function qualifiedAxiom(fetcher = fetch) {
  return Promise.all(Object.entries(hashes).map(async ([name, hash]) => {
    const response = await fetcher(upstream + name, {
      redirect:'error', signal:AbortSignal.timeout(12_000), credentials:'omit'
    });
    const b = await readBounded(response);
    if (createHash('sha256').update(b).digest('hex') !== hash) throw new Error('unreviewed Axiom file: ' + name);
    return [name,b];
  }));
}
export async function stageAxiom(dest) {
  let files;
  try { files = await qualifiedAxiom(); }
  catch (e) {
    console.warn('Axiom remains a handoff: ' + (e instanceof Error ? e.message : 'asset check failed'));
    return false;
  }
  await mkdir(dest,{recursive:true});
  await writeFile(join(dest,'.htaccess'), `# Keep the audited Axiom worker on this subpath.
<IfModule mod_headers.c>
  <Files "sw.js">
    Header always set Service-Worker-Allowed "./"
  </Files>
  <Files "index.html">
    Header always set Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'unsafe-inline'; connect-src 'none'; img-src 'self' data:; worker-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'"
  </Files>
</IfModule>
`);
  // Replace the handoff document last, after all subpath resources are ready.
  for (const [name,body] of files.sort(([l],[r]) => Number(l==='index.html')-Number(r==='index.html')))
    await writeFile(join(dest,name),body);
  return true;
}
