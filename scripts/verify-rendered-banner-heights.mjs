import { createServer } from 'node:http';
import { readFile, writeFile, unlink } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, normalize, extname } from 'node:path';
import { spawn } from 'node:child_process';

const dist = join(process.cwd(), 'dist');
const marker = '__verify-rendered-card-height.html';
const sample = String.raw`<!doctype html><html lang="en"><head><meta charset="utf-8"></head>
<body><pre id="result" data-status="pending">Measuring...</pre>
<script>
(async () => {
  const pages = ['subsidiaries', 'founders', 'projects'];
  const viewportWidths = [1200, 820, 390, 320];
  const results = [];
  const timeout = 16000;
  try {
    for (const viewport of viewportWidths) {
    for (const page of pages) {
      const iframe = document.createElement('iframe');
      iframe.src = '/' + page + '/';
      iframe.style.cssText = 'position:absolute;top:10000px;left:0;width:' + viewport + 'px;height:1600px;opacity:0;pointer-events:none;border:0';
      document.body.append(iframe);
      const start = Date.now();
      let cards = [];
      while (Date.now() - start < timeout) {
        try {
          cards = [...iframe.contentDocument.querySelectorAll('.public-section-card')];
          if (cards.length) break;
        } catch {}
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      if (!cards.length) throw Error('No React-rendered cards at /' + page);
      await iframe.contentDocument.fonts.ready;
      // Verify the actual large page banner too. Prior tests only checked
      // small content cards and completely missed mismatched page headers.
      const hero = iframe.contentDocument.querySelector('.public-section-hero');
      const heading = hero?.querySelector('.public-section-heading');
      const intro = hero?.querySelector('.public-section-intro');
      if (!hero || !heading || !intro) throw Error(page + ' missing shared hero layout');
      const h = hero.getBoundingClientRect();
      const headingBox = heading.getBoundingClientRect();
      const introBox = intro.getBoundingClientRect();
      const expectedHero = viewport <= 640 ? 204 : 224;
      if (Math.abs(h.height - expectedHero) > 0.5) {
        throw Error(page + ' at ' + viewport + 'px: hero is ' + h.height +
          'px, expected ' + expectedHero + 'px');
      }
      for (const [name, rect] of [['heading', headingBox], ['intro', introBox]]) {
        if (rect.top < h.top - 1 || rect.bottom > h.bottom + 1 ||
            rect.left < h.left - 1 || rect.right > h.right + 1) {
          throw Error(page + ' at ' + viewport + 'px: clipped hero ' + name +
            ' (' + JSON.stringify(rect.toJSON()) + ')');
        }
      }
      const sizes = cards.map(card => ({
        height: Number(card.getBoundingClientRect().height.toFixed(2)),
        computedHeight: getComputedStyle(card).height,
        width: Number(card.getBoundingClientRect().width.toFixed(2)),
      }));
      if (sizes.some(card => Math.abs(card.height - 112) > 0.5)) {
        throw Error(page + ' mismatched height: ' + JSON.stringify(sizes));
      }
      const clippedActions = cards.flatMap(card => {
        const box = card.getBoundingClientRect();
        return [...card.querySelectorAll('a,button')].filter(action => {
          const rect = action.getBoundingClientRect();
          return rect.height && rect.bottom > box.bottom + 1;
        }).map(action => action.textContent?.trim() || action.getAttribute('aria-label') || 'action');
      });
      if (clippedActions.length) throw Error(page + ' at ' + viewport + 'px clips controls: ' + clippedActions.join(', '));
      // Projects screenshots are intentionally NOT the small banner buttons.
      // They must retain their original large, responsive 16:10 previews.
      let thumbnailMeasurements = undefined;
      if (page === 'projects') {
        const previewCards = [...iframe.contentDocument.querySelectorAll('.project-preview-card')];
        if (previewCards.length < 1) throw Error('Projects gallery has no large preview cards at ' + viewport + 'px');
        const thumbnails = previewCards.map(card => {
          const imageLink = card.querySelector('a[aria-label^="Open "]');
          if (!imageLink) throw Error('Projects preview missing image link');
          const outer = card.getBoundingClientRect();
          const thumb = imageLink.getBoundingClientRect();
          const ratio = thumb.width / thumb.height;
          const expectedRatio = imageLink.getAttribute('aria-label') === 'Open Wishless live site' ? 1536 / 1104 : 1.6;
          if (outer.height < 220 || thumb.height < 140 || Math.abs(ratio - expectedRatio) > 0.06) {
            throw Error('Project thumbnail was squeezed into compact button layout at ' +
              viewport + 'px: ' + JSON.stringify({ cardHeight: outer.height, imageHeight: thumb.height, ratio }));
          }
          return { cardHeight: Number(outer.height.toFixed(1)), width: Number(outer.width.toFixed(1)),
            imageHeight: Number(thumb.height.toFixed(1)), ratio: Number(ratio.toFixed(2)) };
        });
        const downloads = [...iframe.contentDocument.querySelectorAll('a.project-download')];
        if (downloads.length !== 10) throw Error('Missing released download logos');
        for (const download of downloads) {
          const rect = download.getBoundingClientRect(), card = download.closest('.project-preview-card').getBoundingClientRect();
          if (!download.getAttribute('aria-label')?.startsWith('Download ') || !download.title ||
              !download.querySelector('svg[aria-hidden="true"]') || download.textContent.trim() ||
              rect.width < 32 || rect.height < 32 || rect.right > card.right || rect.bottom > card.bottom)
            throw Error('Invisible, clipped or inaccessible icon download on '+viewport+'px');
        }
        if (!previewCards.some(card => !!card.querySelector('a[href="/metabolic/"]')))
          throw Error('Missing MeTABolic branded route in React');
        thumbnailMeasurements = { count: thumbnails.length, first: thumbnails[0] };
      }
      results.push({ page, viewport, heroHeight: h.height, count: sizes.length,
        distinctHeights: [...new Set(sizes.map(c => c.height))], sizes: sizes.slice(0,3),
        gallery: thumbnailMeasurements });
      iframe.remove();
    }
    }
    const app = document.createElement('iframe');
    app.src = '/axiom/';
    document.body.append(app);
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(()=>reject(new Error('Axiom document did not load')),16000);
      app.addEventListener('load',()=>{clearTimeout(timeout);resolve();},{once:true});
    });
    if (app.contentDocument.querySelector('#headline')) {
      const doc=app.contentDocument, view=app.contentWindow;
      const transfer = new view.DataTransfer();
      transfer.items.add(new view.File(['Somniel smoke fixture'], 'audit.txt'));
      const input=doc.querySelector('#files');
      input.files=transfer.files;
      input.dispatchEvent(new view.Event('change',{bubbles:true}));
      const deadline=Date.now()+10000;
      while(!doc.querySelector('#status a[download="audit.txt.axm"]') && Date.now()<deadline)
        await new Promise(resolve=>setTimeout(resolve,100));
      if(!doc.querySelector('#status a[download="audit.txt.axm"]')) throw Error('Mounted Axiom did not compress a file: '+doc.querySelector('#status').textContent);
      results.push({axiom:'verified real local file compression'});
    } else if (!app.contentDocument.querySelector('[data-somniel-project="axiom"]')) throw Error('Axiom route is neither hosted nor a defined fallback');
    const en = document.createElement('iframe');
    en.src = '/enumu/';
    document.body.append(en);
    await new Promise((resolve, reject) => {
      const timer=setTimeout(()=>reject(new Error('Enumu document did not load')),16000);
      en.addEventListener('load',()=>{clearTimeout(timer);resolve();},{once:true});
    });
    if(en.contentDocument.querySelector('#app')){
      const doc=en.contentDocument;
      const sample=doc.querySelector('button.sample');
      if(!sample) throw Error('Enumu browser preview did not render');
      sample.click();
      const deadline=Date.now()+8000;
      while(!doc.querySelector('.queue-row') && Date.now()<deadline)
        await new Promise(resolve=>setTimeout(resolve,80));
      if(!doc.body.textContent.includes('Summer Holiday') || !doc.querySelector('.queue-row'))
        throw Error('Enumu browser preview did not inspect actual sample filenames');
      const apply=doc.querySelector('.apply');
      if(apply && !apply.disabled) throw Error('Enumu browser preview exposed a native filesystem write');
      results.push({enumu:'verified live local filename preview'});
    } else if(!en.contentDocument.querySelector('[data-somniel-project="enumu"]')) throw Error('Enumu route did not load');
    document.getElementById('result').dataset.status = 'pass';
    document.getElementById('result').textContent = JSON.stringify(results);
  } catch (error) {
    document.getElementById('result').dataset.status = 'fail';
    document.getElementById('result').textContent = String(error);
  }
})();
</script></body></html>`;

const file = join(dist, marker);
await writeFile(file, sample);
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};
const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url ?? '/', 'http://localhost');
    const rel = decodeURIComponent(url.pathname).replace(/^\/+/, '');
    const path = normalize(join(dist, rel));
    if (!path.startsWith(dist + '/') && path !== dist) {
      response.writeHead(403).end();
      return;
    }
    let resolved = path;
    if (existsSync(join(path, 'index.html'))) resolved = join(path, 'index.html');
    else if (!existsSync(resolved)) resolved = join(dist, 'index.html');
    const data = await readFile(resolved);
    response.writeHead(200, { 'Content-Type': mime[extname(resolved)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    response.end(data);
  } catch (error) {
    response.writeHead(404).end(String(error));
  }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
const browsers = [process.env.CHROME_BIN, '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].filter(Boolean);
const browser = browsers.find(p => existsSync(p));
if (!browser) throw Error('Chromium/Google Chrome unavailable for rendered-layout verification');
let out = '';
let err = '';
try {
  const chrome = spawn(browser, [
    '--headless', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
    '--no-first-run', '--no-default-browser-check',
    '--virtual-time-budget=110000', '--dump-dom',
    'http://127.0.0.1:' + port + '/' + marker,
  ], { stdio: ['ignore','pipe','pipe'] });
  chrome.stdout.on('data', b => { if (out.length < 6000000) out += String(b); });
  chrome.stderr.on('data', b => { if (err.length < 20000) err += String(b); });
  const deadline = setTimeout(() => chrome.kill('SIGKILL'), 150000);
  const exit = await new Promise(resolve => {
    chrome.on('exit', code => resolve(code));
    chrome.on('error', error => resolve(error));
  });
  clearTimeout(deadline);
  const match = out.match(/<pre id="result" data-status="(pass|fail)">([^<]*)<\/pre>/);
  if (exit !== 0 || !match || match[1] !== 'pass') {
    throw Error('Rendered card-height check failed: ' +
      (match?.[2] || 'no browser result') + '; Chrome status: ' + exit +
      '; diagnostics: ' + err.slice(-850));
  }
  console.log('PASS: browser verified uniform public banners and restored large 16:10 Projects previews at desktop/tablet/phone sizes.');
  console.log(match[2].replaceAll('&quot;', '"'));
} finally {
  await new Promise(resolve => server.close(resolve));
  await unlink(file).catch(() => {});
}
