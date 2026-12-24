import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { parseProviderAvailability } from '../public/somniel-login/v1/identity.mjs';

const mode = process.argv[2];
const expectedBase = mode === 'pages' ? '/Somniel/' : mode === 'dreamhost' ? '/' : mode === 'portable' ? './' : null;
if (!expectedBase) throw new Error('Specify pages or dreamhost');
const dir = 'dist';
const html = await readFile(join(dir, 'index.html'), 'utf8');
if (!/<div id="root"><\/div>/.test(html)) throw new Error('Missing React root in production index');
const assetUrls = [...html.matchAll(/(?:src|href)="([^"]*\/assets\/[^"]+)"/g)].map(m => m[1]);
if (!assetUrls.length) throw new Error('No entry asset URLs found in index.html');
for (const url of assetUrls) {
  if (!url.startsWith(expectedBase + 'assets/')) throw new Error('Incorrect asset URL for ' + mode + ': ' + url);
}
if (mode === 'dreamhost') {
  const conf = await readFile(join(dir, '.htaccess'), 'utf8');
  if (!/RewriteEngine On/.test(conf) || !/RewriteRule \^ index\.html \[L\]/.test(conf)) {
    throw new Error('No server-side SPA fallback for direct URL loads');
  }
}
for (const f of ['index.html','sw.js']) {
  if (!(await stat(join(dir, f))).isFile()) throw new Error('Missing ' + f);
}
// Central sign-in data must be valid and the deployed auth assets byte-identical.
const loginFiles=[
  'somniel-login/provider-availability.json',
  'somniel-login/v1/identity.mjs',
  'somniel-login/account/index.html',
  'somniel-login/account/portal.mjs',
  'somniel-login/account/metabolic-native-oauth-relay.mjs'
];
for(const path of loginFiles){
  const [source,built]=await Promise.all([readFile(join('public',path)),readFile(join(dir,path))]);
  if(!source.equals(built))throw new Error('Somniel Login source/build mismatch: '+path);
  if(path.endsWith('/provider-availability.json'))parseProviderAvailability(new TextDecoder('utf-8',{fatal:true}).decode(built));
}
console.log('PASS Somniel Login policy schema and exact staged native relay/portal/identity');
console.log('PASS '+mode+': '+assetUrls.length+' absolute entry assets, React app shell, route infrastructure verified');
