import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { catalogFromRepos, catalogSignature, safeHomepage } from './project-app-catalog.mjs';

import { canonicalAppUrl } from '../src/data/appOrigins.mjs';

const published = {
  name: 'NewApp', has_pages: true, private: false, archived: false,
  fork: false, size: 125, homepage: '', description: 'A new public app',
  pushed_at: '2026-11-07T18:00:00Z'
};
const discovered = catalogFromRepos([
  published,
  { ...published, name: 'PrivateApp', private: true },
  { ...published, name: 'Candlelight' },
  { ...published, name: 'Sennet' },
  { ...published, name: 'Marmaladeum' },
  { ...published, name: 'somniel-holdings' },
  { ...published, name: 'inbox-reborn' },
  { ...published, name: 'Empty', size: 0 },
  { ...published, name: 'ArchivedApp', archived: true },
  { ...published, name: 'NonDeployed', has_pages: false }
]);
assert.equal(discovered.length, 1, 'Only public deployed applications may be discovered');
assert.equal(discovered[0].repo, 'NewApp');
assert.equal(discovered[0].url, 'https://marcusdhaynes.github.io/NewApp/');
assert.equal(safeHomepage('javascript:alert(1)', 'NewApp'), discovered[0].url);
assert.notEqual(catalogSignature(discovered),
  catalogSignature([{ ...discovered[0], pushedAt: '2026-11-07T19:00:00Z' }]),
  'A new commit must change the deployment manifest signature');

const gallery = readFileSync('src/components/projects/GitHubAppGallery.tsx', 'utf8');
const capture = readFileSync('scripts/capture-project-previews.mjs', 'utf8');
const checker = readFileSync('scripts/check-project-updates.mjs', 'utf8');
const dreamhost = readFileSync('.github/workflows/deploy-dreamhost.yml', 'utf8');
const pages = readFileSync('.github/workflows/pages.yml', 'utf8');
for (const [label, source] of [['gallery', gallery], ['capture', capture],
  ['checker', checker], ['DreamHost', dreamhost], ['Pages', pages]]) {
  assert.ok(source.length > 400, label + ' integration is missing');
}
assert.ok(gallery.includes('setInterval') && gallery.includes('visibilitychange'),
  'Catalog must refresh while open and after tab focus');
assert.ok(gallery.includes('pushed_at') && !gallery.includes('thum.io'),
  'Previews must be local captures, never third-party snapshot services');
assert.ok(gallery.includes('aria-pressed') && gallery.includes('darkAvailable'),
  'Light/Dark controls must be accessible and displayed only for verified modes');
assert.ok(!gallery.includes('Preview Unavailable') && gallery.includes('application placeholder'),
  'Every card must display a local branded image instead of a broken-preview error');
assert.ok(gallery.includes('defaultSources = [screenshot, staticScreenshot]'),
  'Prefer local screenshot assets over slow third-party snapshot services');
assert.ok(capture.includes('size < 1200'),
  'Accept small but valid captured app screenshots');
assert.ok(gallery.includes('manifest.schema === 2'),
  'Gallery must validate the versioned capture manifest');
assert.ok(capture.includes('catalogFromRepos') === false && capture.includes('fetchPublicApps'),
  'Build must discover new public applications dynamically');
assert.ok(capture.includes("createHash('sha256')") && capture.includes('imageDifference'),
  'Captures must use immutable version filenames and verify actual visual differences');
assert.ok(checker.includes('catalogSignature') && checker.includes('should_deploy='),
  'Scheduled update check must compare real published app versions');
assert.ok(dreamhost.includes('schedule:') && dreamhost.includes('project_updates:'),
  'Production preview refresh must run on a schedule');
assert.ok(pages.includes('schedule:') && pages.includes('project_updates:'),
  'GitHub Pages preview refresh must run on a schedule');
assert.ok(gallery.includes("useState<'light' | 'dark'>('dark')"));
assert.ok(gallery.includes('Video Games') && gallery.includes('thumbnails/wishless-original-06673c18.webp'));
assert.ok(!gallery.includes('Captured Homepage'));
assert.equal(createHash('sha256').update(readFileSync('public/thumbnails/wishless-original-06673c18.webp')).digest('hex'), '06673c1872f52e43bce907728ccd2d4b18e7ce8055b48611862977c749af12e5', 'Wishless must use the exact uploaded artwork, without recompression');
assert.ok(gallery.includes('aspect-[1536/1104]'));
assert.ok(capture.includes("endsWith('.' + domain)"), 'Capture must include apps on somniel.com subdomains');
assert.ok(gallery.includes('captured?.modes.dark ?'), 'Dark capture must show even without a light capture');
assert.ok(capture.includes('meanLuminance'), 'Calliopen dark mode must be verified visually');
assert.equal(catalogFromRepos([{ ...published, name: 'Somniel' }])[0].url, 'https://somniel.com/');
const watch = catalogFromRepos([{ ...published, name: 'MarmaladePlayer' }, { ...published, name: 'Marmaladeum' }]);
assert.equal(watch.length, 1);
assert.equal(watch[0].repo, 'MarmaladePlayer');
assert.equal(watch[0].name, 'Marmaladeum');
assert.equal(canonicalAppUrl('Marmaladeum', 'https://marcusdhaynes.github.io/Marmaladeum/'), watch[0].url);
const mirror = 'https://marcusdhaynes.github.io/PluTrade/';
assert.equal(canonicalAppUrl('Calliopen', 'https://marcusdhaynes.github.io/Calliopen/'), 'https://calliopen.somniel.com/');
assert.equal(canonicalAppUrl('Seneternal', 'https://marcusdhaynes.github.io/Seneternal/'), 'https://seneternal.somniel.com/');
assert.equal(canonicalAppUrl('PLUTRADE', mirror), 'https://plutrade.somniel.com/');
assert.equal(canonicalAppUrl('NewApp', discovered[0].url), discovered[0].url);
assert.equal(catalogFromRepos([{ ...published, name: 'PluTrade', homepage: mirror }])[0].url, 'https://plutrade.somniel.com/');
assert.equal(gallery.match(/url: canonicalAppUrl\(key,/g)?.length, 2,
  'Neither catalog manifest nor GitHub metadata can override a verified production origin');
console.log('PASS projects: new public apps, push-driven updates, distinct light/dark previews and refresh schedule.');
