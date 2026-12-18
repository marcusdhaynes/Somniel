import { createServer } from 'node:http';
import { readFile, writeFile, unlink, mkdtemp, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, normalize, extname } from 'node:path';
import { tmpdir } from 'node:os';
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
        const galleryDoc = iframe.contentDocument;
        if (galleryDoc.querySelector('#project-downloads')) throw Error('Downloads escaped individual app cards');
        const downloads = [...galleryDoc.querySelectorAll('a.project-download')];
        const platforms = 'windows,macos,linux,android';
        if (downloads.length !== 29 || new Set(downloads.map(link=>link.href)).size !== downloads.length ||
            downloads.some(link=>!link.closest('.project-preview-card') || !link.href.startsWith('https://github.com/marcusdhaynes/') || !link.href.includes('/releases/download/')))
          throw Error('Released downloads missing, duplicated, or misplaced');
        for (const card of previewCards) {
          const name = card.querySelector('h3').textContent;
          const group = card.querySelector('.project-download-options');
          if (!group || group.getAttribute('aria-label') !== name + ' downloads') throw Error('Missing app platform group: ' + name);
          const options = [...group.children];
          if (options.slice(0,4).map(el=>el.dataset.platform).join(',') !== platforms ||
              options.length !== (name === 'Confluence' ? 5 : 4)) throw Error('Incorrect platform set: ' + name);
          for (const option of options) {
            const control = option.matches('details') ? option.querySelector('summary') : option;
            const box = control.getBoundingClientRect(), outer = card.getBoundingClientRect();
            if (!control.title || !control.getAttribute('aria-label') || !control.querySelector('svg[aria-hidden="true"]') ||
                box.width < 36 || box.height < 36 || box.right > outer.right || box.bottom > outer.bottom)
              throw Error('Invisible, clipped or inaccessible logo for ' + name + ' at ' + viewport + 'px');
            if (option.matches('span') && (option.hasAttribute('tabindex') || !option.getAttribute('aria-label').includes('no verified download')))
              throw Error('Unavailable installer shown as actionable for ' + name);
          }
        }
        const actualAndroid = downloads.filter(link=>link.dataset.platform==='android')
          .map(link=>link.closest('.project-preview-card').querySelector('h3').textContent)
          .sort().join(',');
        if (actualAndroid!=='Axiom,Calliopen,ChatGPT Backup,Confluence,Deltos,Enumu,Iris,Marmaladeum,MeTABolic,Minternet,PHEME,PluTrade,ProSeU,REAlity,SDGGold,Seneternal,Shellagram,Somniel,Starborn,Subversion')
          throw Error('Android downloads do not match their own cards: ' + actualAndroid);
        const enumuCard = previewCards.find(card => card.querySelector('h3').textContent === 'Enumu');
        const enumuLinks = [...(enumuCard?.querySelectorAll('a.project-download') ?? [])];
        if (enumuLinks.length !== 2 || enumuLinks[0].dataset.platform !== 'linux' ||
            enumuLinks[0].href !== 'https://github.com/marcusdhaynes/Enumu/releases/download/v0.1.0/Enumu_0.1.0_amd64.deb')
          throw Error('Enumu must preserve the qualified Linux package alongside Android');
        const variants = [...galleryDoc.querySelectorAll('.project-download-formats')];
        if (variants.map(item=>[item.dataset.platform,item.querySelectorAll('a').length].join(':')).join(',') !== 'windows:2,linux:3')
          throw Error('Known platform variants missing');
        for (const details of variants) {
          const control=details.querySelector('summary'), release=details.querySelector('a');
          control.focus({preventScroll:true});
          if (galleryDoc.activeElement!==control || details.open) throw Error('Options not keyboard-focusable or not compact');
          control.click();
          release.focus({preventScroll:true});
          if (!details.open || galleryDoc.activeElement!==release || release.getBoundingClientRect().width===0)
            throw Error('Revealed option not visible and focusable');
          details.open=false;
        }
        const staticCards = [...galleryDoc.querySelectorAll('#somniel-static-shell .download-icons')];
        const staticLinks = staticCards.flatMap(group=>[...group.querySelectorAll('a')]);
        if (!staticCards.length || staticCards.some(group=>[...group.children].slice(0,4).map(el=>el.dataset.platform).join(',')!==platforms) ||
           staticLinks.map(link=>link.href).sort().join(',') !== downloads.map(link=>link.href).sort().join(','))
          throw Error('Static app platform controls differ from interactive catalog');
        const firstCards = previewCards.slice(0, 4).map(card =>
          card.querySelector('a[aria-label^="Open "]')?.getAttribute('aria-label')
          .replace(/^Open | live site$/g,'').replaceAll(' ','').toLowerCase());
        const names = ['axiom','calliopen','calypso','chatgptbackup'];
        for (const [i,card] of previewCards.slice(0,4).entries()) {
          const expected = '/' + names[i] + '/';
          const action = [...card.querySelectorAll('a')].find(link => link.textContent.trim() === 'Open App');
          if (card.querySelector('a[aria-label^="Open "]')?.getAttribute('href') !== expected || action?.getAttribute('href') !== expected)
            throw Error('Gallery preview or Open App does not start at ' + expected);
        }
        if(JSON.stringify(firstCards) !== JSON.stringify(names))
          throw Error('Catalog order for first four apps changed: '+JSON.stringify(firstCards));
        // Preview installers on these early cards must match the same
        // Android ownership check above; browser entry points stay intact.
        if(previewCards.slice(0,4).some(card=>card.querySelector('.project-download:not([data-platform="android"])')))
          throw Error('Unexpected non-Android installer on an early catalog card');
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
      const prepared=Array.from(doc.querySelectorAll('script[src],link[rel="stylesheet"]'));
      if(prepared.length!==2)throw Error('Missing Enumu JavaScript or stylesheet');
      for(const node of prepared){
        const raw=node.getAttribute(node.tagName==='SCRIPT'?'src':'href');
        const url=new URL(raw,doc.URL);
        if(!url.pathname.startsWith('/enumu/preview-assets/'))
          throw Error('Enumu used an asset directory excluded by DreamHost');
        const asset=await fetch(url.href);
        const mime=asset.headers.get('content-type')||'';
        if(!asset.ok || !(node.tagName==='SCRIPT'?/^(text|application)\/javascript/i:/^text\/css/i).test(mime) ||
            /<!doctype html|^\s*<html/i.test((await asset.text()).slice(0,140)))
          throw Error('Enumu asset returned a fallback or wrong content type: '+url.pathname+' '+mime);
      }
      if(en.contentWindow.getComputedStyle(doc.documentElement).backgroundColor!=='rgb(10, 13, 19)')
        throw Error('Enumu stylesheet did not apply to the real browser preview');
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
    const archive=document.createElement('iframe');
    archive.src='/chatgptbackup/';
    localStorage.setItem('appearance','sentinel-original-somniel-preference');
    const loadFrame = () => new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error('Archive viewer load timed out')),12000);
      archive.addEventListener('load',()=>{clearTimeout(timer);resolve();},{once:true});
    });
    const firstLoad=loadFrame();
    document.body.append(archive);
    await firstLoad;
    const viewer=archive.contentDocument, view=archive.contentWindow;
    const fetchBlocked=await view.fetch(new URL('/?archiveCspCanary',view.location.href)).then(()=>false,()=>true);
    if(!fetchBlocked) throw Error('Archive viewer can bypass its no-connect policy');
    viewer.querySelector('#top-theme').click();
    if(localStorage.getItem('appearance')!=='sentinel-original-somniel-preference' ||
      !localStorage.getItem('somniel:chatgptbackup:appearance:v1'))
      throw Error('Archive viewer overwrote a different application theme');
    const registrations=await view.navigator.serviceWorker.getRegistrations();
    if(registrations.some(r=>new URL(r.scope).pathname.startsWith('/chatgptbackup/')))
      throw Error('Archive viewer added a dedicated service worker');
    // The existing Somniel root worker intentionally remains registered.
    // It skips navigation and can only fetch/cache hashed /assets/ requests.
    const existing=registrations.find(r=>r.scope===view.location.origin+'/');
    if(existing && ![existing.active,existing.waiting,existing.installing].some(w=>w?.scriptURL===view.location.origin+'/sw.js'))
      throw Error('Unverified worker can control the archive viewer');
    const archiveInput=viewer.querySelector('#file-input');
    const packed=Uint8Array.from(atob('UEsDBBQAAAAAAPWKiF217Y2dZwMAAGcDAAASAAAAY29udmVyc2F0aW9ucy5qc29uW3siaWQiOiAic21va2UiLCAidGl0bGUiOiAiU29tbmllbCBBcmNoaXZlIFNtb2tlIFRlc3QiLCAiY3VycmVudF9ub2RlIjogImNoYXQxIiwgImNyZWF0ZV90aW1lIjogMTcwMDAwMDAwMCwgIm1hcHBpbmciOiB7ImNoYXQxIjogeyJpZCI6ICJjaGF0MSIsICJwYXJlbnQiOiBudWxsLCAiY2hpbGRyZW4iOiBbXSwgIm1lc3NhZ2UiOiB7ImlkIjogIm0xIiwgImF1dGhvciI6IHsicm9sZSI6ICJ1c2VyIn0sICJjb250ZW50IjogeyJjb250ZW50X3R5cGUiOiAidGV4dCIsICJwYXJ0cyI6IFsiVGhpcyBzeW50aGV0aWMgY2hhdCBhcmNoaXZlIHN0YXllZCBvbiB0aGlzIGRldmljZS4iLCAiPGltZyBzcmM9XCJodHRwczovL2V4YW1wbGUuaW52YWxpZC9hcmNoaXZlLXNlbnRpbmVsLnBuZ1wiIG9uZXJyb3I9XCJJTkVSVF9TRU5USU5FTFwiPiIsICJbYmFkIGxpbmtdKGphdmFzY3JpcHQ6SU5FUlRfU0VOVElORUwpIiwgIltkYXRhIGxpbmtdKGRhdGE6dGV4dC9odG1sLElORVJUX1NFTlRJTkVMKSIsICI8YSBocmVmPVwiICBqYXZhJiN4NzM7Y3JpcHQ6SU5FUlRfU0VOVElORUxcIj5lbnRpdHkgc2VudGluZWw8L2E+IiwgIiFbb2ZmLW9yaWdpbiBpbWFnZV0oaHR0cHM6Ly9leGFtcGxlLmludmFsaWQvZXh0ZXJuYWwtbWVkaWEucG5nKSIsICI8bGluayByZWw9XCJpY29uXCIgaHJlZj1cImh0dHBzOi8vZXhhbXBsZS5pbnZhbGlkL2Zhdmljb24ucG5nXCI+IiwgIltvcmRpbmFyeSB3ZWIgbGlua10oaHR0cHM6Ly9leGFtcGxlLmludmFsaWQvb3JkaW5hcnktbGluaykiXX0sICJtZXRhZGF0YSI6IHsiYXR0YWNobWVudHMiOiBbeyJmaWxlX25hbWUiOiAiYXJjaGl2ZWQtaW5mby5odG1sIiwgImZpbGVfaWQiOiAiYXJjaGl2ZWQtaW5mbyJ9XX19fX19XVBLAwQUAAAAAAD1iohdDqcwEIAAAACAAAAAEgAAAGFyY2hpdmVkLWluZm8uaHRtbDwhZG9jdHlwZSBodG1sPjx0aXRsZT5Mb2NhbCBhcmNoaXZlIGZpeHR1cmU8L3RpdGxlPjxwPlRoaXMgZmlsZSBtdXN0IGJlIGRvd25sb2FkZWQgcmF0aGVyIHRoYW4gb3BlbmVkIG9uIHRoZSBTb21uaWVsIG9yaWdpbi48L3A+UEsBAhQDFAAAAAAA9YqIXbXtjZ1nAwAAZwMAABIAAAAAAAAAAAAAAIABAAAAAGNvbnZlcnNhdGlvbnMuanNvblBLAQIUAxQAAAAAAPWKiF0OpzAQgAAAAIAAAAASAAAAAAAAAAAAAACAAZcDAABhcmNoaXZlZC1pbmZvLmh0bWxQSwUGAAAAAAIAAgCAAAAARwQAAAAA'),b=>b.charCodeAt(0));
    const files=new view.DataTransfer();
    files.items.add(new view.File([packed],'synthetic-chat-export.zip',{type:'application/zip'}));
    archiveInput.files=files.files;
    archiveInput.dispatchEvent(new view.Event('change',{bubbles:true}));
    const importedUntil=Date.now()+12000;
    let chat;
    while(!chat && Date.now()<importedUntil){
      chat=[...viewer.querySelectorAll('#conversation-list button')].find(n=>n.textContent.includes('Somniel Archive Smoke Test'));
      if(!chat)await new Promise(resolve=>setTimeout(resolve,100));
    }
    if(!chat)throw Error('Archive viewer could not index synthetic ZIP: '+viewer.body.innerText.slice(-460));
    chat.click();
    const renderedUntil=Date.now()+6000;
    const openedChat = () => viewer.querySelector('#message-list')?.textContent.includes('This synthetic chat archive stayed on this device.');
    while(!openedChat()&&Date.now()<renderedUntil)
      await new Promise(resolve=>setTimeout(resolve,80));
    if(!openedChat())
      throw Error('Archive viewer did not render the synthetic chat messages');
    const messages=[...viewer.querySelectorAll('#message-list .msg-content')];
    const fixtureText=messages.map(m=>m.textContent).join(' ');
    const forbidden=messages.flatMap(m=>[...m.querySelectorAll('img,link,iframe,script,object,embed,[onerror],[onload]')]);
    const unsafeLinks=messages.flatMap(m=>[...m.querySelectorAll('a')]).filter(a=>new URL(a.href).protocol!=='https:');
    if(!fixtureText.includes('INERT_SENTINEL') || forbidden.length || unsafeLinks.length)
      throw Error('Unsafe or missing synthetic content: '+JSON.stringify({
        messages:messages.length,sentinel:fixtureText.includes('INERT_SENTINEL'),
        forbidden:forbidden.map(n=>n.tagName),unsafeLinks:unsafeLinks.length
      }));
    const safeLink=messages.flatMap(m=>[...m.querySelectorAll('a')]).find(a=>a.host==='example.invalid' && a.pathname==='/ordinary-link');
    if(!safeLink?.rel.includes('noreferrer'))throw Error('Explicit safe link behavior regressed');
    if(view.performance.getEntriesByType('resource').some(e=>e.name.includes('example.invalid')))
      throw Error('Archive rendering made an unexpected remote resource request');
    const unsafeAttachment=[...viewer.querySelectorAll('button.attachment.available')].find(el=>el.textContent.includes('archived-info.html'));
    if(!unsafeAttachment)throw Error('Synthetic HTML file was not recognized as an attachment');
    let openedAttachment=false,downloadedAttachment=false;
    const originalOpen=view.open,originalClick=view.HTMLAnchorElement.prototype.click;
    try {
      view.open=()=>{openedAttachment=true;return null};
      view.HTMLAnchorElement.prototype.click=function(){
        if(this.download==='archived-info.html' && this.href.startsWith('blob:')) downloadedAttachment=true;
        else return originalClick.apply(this,arguments);
      };
      unsafeAttachment.click();
      const downloadUntil=Date.now()+4000;
      while(!openedAttachment&&!downloadedAttachment&&Date.now()<downloadUntil)
        await new Promise(resolve=>setTimeout(resolve,80));
      if(openedAttachment||!downloadedAttachment)
        throw Error('An untrusted attachment opened in a browsing context or failed to download');
    } finally { view.open=originalOpen;view.HTMLAnchorElement.prototype.click=originalClick; }
    const reloaded=loadFrame();
    view.location.reload();
    await reloaded;
    if(archive.contentDocument.body.textContent.includes('Somniel Archive Smoke Test'))
      throw Error('Imported archive persisted across reload');
    if(!archive.contentDocument.querySelector('#file-input'))throw Error('Reload left the in-place archive viewer');
    localStorage.removeItem('appearance');
    localStorage.removeItem('somniel:chatgptbackup:appearance:v1');
    results.push({chatgptbackup:'ZIP parsed, indexed, and rendered in place; reload cleared archive; CSP blocked egress; storage isolated'});
    const health=document.createElement('iframe');
    health.src='/metabolic/';
    health.style.cssText='width:390px;height:840px;border:0';
    const waitHealthLoad=()=>new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error('MeTABolic document did not load')),14000);
      health.addEventListener('load',()=>{clearTimeout(timer);resolve();},{once:true});
    });
    const loadingHealth=waitHealthLoad();
    document.body.append(health);
    await loadingHealth;
    const hv=health.contentWindow;
    const storage=localStorage;
    const oldJournal='untouched-old-origin-journal';
    storage.setItem('metabolic-v1',oldJournal);
    storage.setItem('somniel-unrelated:fixture','preserved');
    const until=async (predicate,error,wait=8000)=>{
      const end=Date.now()+wait;
      let value;
      while(Date.now()<end){value=predicate(); if(value)return value;await new Promise(r=>setTimeout(r,80));}
      throw Error(error+' '+(health.contentDocument?.body?.innerText?.slice(-500)||'[document body unavailable]'));
    };
    if(health.contentDocument.querySelector('#header-quick')){
      const doc=health.contentDocument;
      await until(()=>doc.querySelector('#main h1')&&!doc.querySelector('#boot-recovery'),'MeTABolic did not render real application UI');
      if(hv.location.pathname!=='/metabolic/')
        throw Error('MeTABolic unexpectedly navigated to '+hv.location.pathname);
      if(doc.documentElement.scrollWidth > hv.innerWidth + 2){
        const extent=[...doc.querySelectorAll('body *')].map(e=>({e,b:e.getBoundingClientRect()}))
          .filter(({b})=>b.width>0 && b.right>hv.innerWidth+2)
          .sort((a,b)=>b.b.right-a.b.right).slice(0,6)
          .map(({e,b})=>[e.tagName,e.id||String(e.className),Math.round(b.right)]);
        throw Error('MeTABolic phone overflow '+JSON.stringify({viewport:hv.innerWidth,scroll:doc.documentElement.scrollWidth,extent}));
      }
      doc.querySelector('nav [data-page="food"]').click();
      const nutrition=await until(()=>doc.querySelector('#manual'),'Nutrition form missing at in-place MeTABolic route');
      const search=doc.querySelector('#search');
      search.elements.q.value='oats';
      search.dispatchEvent(new hv.Event('submit',{bubbles:true,cancelable:true}));
      await until(()=>doc.querySelector('[data-result]'),'Local USDA catalog not working at MeTABolic subpath',12000);
      for(const [name,val] of Object.entries({name:'Synthetic Somniel oats',grams:'90',kcal:'120'}))
        nutrition.elements[name].value=val;
      nutrition.dispatchEvent(new hv.Event('submit',{bubbles:true,cancelable:true}));
      doc.querySelector('nav [data-page="move"]').click();
      const exercise=await until(()=>doc.querySelector('#moveform'),'Fitness log missing');
      exercise.elements.name.value='Synthetic Somniel walk';
      exercise.elements.minutes.value='17';
      exercise.dispatchEvent(new hv.Event('submit',{bubbles:true,cancelable:true}));
      const appKey='somniel:metabolic:journal:v1';
      await until(()=>{
        try{const journal=JSON.parse(storage.getItem(appKey));return journal.foods.some(x=>x.name==='Synthetic Somniel Oats'&&x.grams===90)&&journal.moves.some(x=>x.name==='Synthetic Somniel walk')}catch{return false}
      },'MeTABolic did not save both test diary entries');
      const scope=hv.location.origin+'/metabolic/';
      const worker=await new Promise((resolve,reject)=>{
        const end=Date.now()+10000;
        async function poll(){
          const regs=await hv.navigator.serviceWorker.getRegistrations();
          const own=regs.find(r=>r.scope===scope && r.active?.scriptURL===scope+'sw.js');
          if(own)resolve(own);else if(Date.now()>=end)reject(Error('Scoped MeTABolic worker did not activate'));else setTimeout(poll,150);
        }
        poll().catch(reject);
      });
      const prev=storage.getItem(appKey);
      const refresh=waitHealthLoad();
      hv.location.reload();
      await refresh;
      await until(()=>health.contentDocument?.querySelector('#main h1')&&!health.contentDocument.querySelector('#boot-recovery'),'MeTABolic boot did not recover after reload');
      if(storage.getItem(appKey)!==prev || storage.getItem('metabolic-v1')!==oldJournal || storage.getItem('somniel-unrelated:fixture')!=='preserved')
        throw Error('MeTABolic changed existing or unrelated storage');
      health.style.width='1200px';
      const hd=health.contentDocument, initialHead=hd.head, initialBody=hd.body;
      hd.querySelector('.profile-shortcut').click();
      const note=await until(()=>hd.querySelector('#metabolic-route-account-note'),'MeTABolic missing its account migration notice');
      if(!note.textContent.includes('Social sign-in is not available')||!hd.querySelector('#accountEmail')||
          [...hd.querySelectorAll('[data-provider]')].some(b=>!b.disabled&&!b.hidden&&b.getClientRects().length))
        throw Error('MeTABolic implies unverified social sign-in is available');
      if([...hv.performance.getEntriesByType('resource')].some(e=>new URL(e.name).pathname.startsWith('/api/')))
        throw Error('MeTABolic sent a request to a Somniel root API');
      if(hd.documentElement.scrollWidth>1200)throw Error('MeTABolic desktop layout overflows');
      const accountKey='somniel:metabolic:account:v1', fakeId='00000000-0000-4000-8000-000000000123';
      const accountJournalKey='somniel:metabolic:sync:'+fakeId;
      const visited=[];
      const canonical='https://tbrqqjrzknhdnwcpkqro.supabase.co';
      const actualFetch=hv.fetch;
      let fakeJournal={...JSON.parse(prev),foods:[],moves:[{id:'cloud-fixture',name:'Existing synthetic cloud bike ride',
        date:'2026-01-01',minutes:19,intensity:'moderate'}]};
      // Keep all auth and journal writes off the network. The unchanged app
      // still creates its requests to the exact existing first-party endpoint.
      hv.fetch=async (value,options)=>{
        const address=new URL(value,hv.location.href);
        if(address.origin===hv.location.origin)return actualFetch(value,options);
        if(address.origin!==canonical)throw Error('Unexpected account request origin: '+address.origin);
        visited.push(address.pathname+address.search);
        let data;
        if(address.pathname==='/auth/v1/token'&&address.searchParams.get('grant_type')==='password')
          data={access_token:'test-only-local-access',refresh_token:'test-only-local-refresh',expires_in:3600};
        else if(address.pathname==='/auth/v1/user')data={id:fakeId,email:'metabolic-fixture@example.invalid',is_anonymous:false};
        else if(address.pathname==='/rest/v1/rpc/metabolic_read')data={revision:2,journal:fakeJournal};
        else if(address.pathname==='/rest/v1/rpc/metabolic_write'){fakeJournal=JSON.parse(options.body).payload;data={saved:true,revision:3};}
        else if(address.pathname==='/auth/v1/logout')data={};
        else throw Error('Unexpected auth endpoint '+address.pathname);
        return new hv.Response(JSON.stringify(data),{status:200,headers:{'Content-Type':'application/json'}});
      };
      try {
        hd.querySelector('meta[name=theme-color]')?.remove();
        hd.getElementById('accountEmail').value='metabolic-fixture@example.invalid';
        hd.getElementById('accountPassword').value='test-only fixture; never sent';
        hd.getElementById('authForm').dispatchEvent(new hv.Event('submit',{bubbles:true,cancelable:true}));
        await until(()=>{
          const cache=storage.getItem(accountJournalKey);
          return storage.getItem(accountKey)==='test-only-local-refresh'&&cache?.includes('Existing synthetic cloud bike ride');
        },'Email sign-in did not connect and load the existing fixture account diary');
        if(!visited.includes('/auth/v1/user')||!visited.includes('/rest/v1/rpc/metabolic_read')||
            storage.getItem(appKey)!==prev || storage.getItem('metabolic-v1')!==oldJournal)
          throw Error('Account sign-in did not read the cloud diary independently of guest storage');
        if(hv.location.pathname!=='/metabolic/')
          throw Error('Email sign-in did not stay on the MeTABolic route');
        const planKey='somniel:metabolic:plan-completed:'+fakeId;
        const plan=await until(()=>hd.querySelector('#metabolic-setup'),'Welcome questionnaire was not visible after first account sign-in');
        if(!hd.querySelector('meta[name=theme-color]') || !hd.querySelector('.plan-welcome h1')?.textContent.includes('Welcome from Somniel'))
          throw Error('First-login questionnaire did not identify the verified test account');
        for(const [name,value] of Object.entries({sex:'female',age:'36',height:'171',weight:'71'}))plan.elements[name].value=value;
        plan.dispatchEvent(new hv.Event('submit',{bubbles:true,cancelable:true}));
        const activity=await until(()=>hd.querySelector('#metabolic-setup [name=exerciseMinutes]')?.form,'Questionnaire activity step missing');
        activity.elements.exerciseMinutes.value='24';
        activity.dispatchEvent(new hv.Event('submit',{bubbles:true,cancelable:true}));
        const target=await until(()=>hd.querySelector('#metabolic-setup [name=target]')?.form,'Questionnaire budget step missing');
        target.elements.target.value='2010';
        target.dispatchEvent(new hv.Event('submit',{bubbles:true,cancelable:true}));
        await until(()=>!hd.querySelector('#metabolic-setup')&&fakeJournal.target===2010&&storage.getItem(planKey)==='1',
          'Completing first-login plan did not return to dashboard and sync through the simulated account');
        if(storage.getItem('metabolic-plan-completed:'+fakeId))throw Error('Questionnaire used an older non-namespaced profile key');
        hd.querySelector('.profile-shortcut').click();
        const signOut=await until(()=>[...hd.querySelectorAll('button')].find(b=>b.textContent.trim()==='Sign Out'),'Missing sign-out in account panel');
        signOut.click();
        await until(()=>hd.getElementById('authForm')&&!storage.getItem(accountKey),'Fixture logout did not return to the sign-in panel');
        hd.getElementById('accountEmail').value='metabolic-fixture@example.invalid';
        hd.getElementById('accountPassword').value='test-only fixture; never sent';
        hd.getElementById('authForm').dispatchEvent(new hv.Event('submit',{bubbles:true,cancelable:true}));
        await until(()=>hd.body.textContent.includes('Sign Out')&&storage.getItem(accountKey)==='test-only-local-refresh','Returning fixture account did not sign in');
        if(hd.head!==initialHead||hd.body!==initialBody||!hd.querySelector('#main h1')||hd.querySelector('#metabolic-setup')||!storage.getItem(accountJournalKey)?.includes('Existing synthetic cloud bike ride'))
          throw Error('Repeat sign-in reopened setup or lost the existing simulated account diary');
        storage.removeItem(planKey);

      } finally {
        // Remove only the fixture keys from this disposable test browser.
        storage.removeItem(accountKey);storage.removeItem(accountJournalKey);
        health.remove();
      }
      storage.removeItem(appKey);storage.removeItem('metabolic-v1');storage.removeItem('somniel-unrelated:fixture');
      const failedReturn=document.createElement('iframe');
      failedReturn.src='/metabolic/?error=synthetic_unverified_return';
      document.body.append(failedReturn);
      const failedDeadline=Date.now()+8000;
      while(!failedReturn.contentDocument?.querySelector('#auth-recovery:not([hidden])')&&Date.now()<failedDeadline)
        await new Promise(resolve=>setTimeout(resolve,80));
      const failedDoc=failedReturn.contentDocument;
      if(!failedDoc?.head||!failedDoc?.body||!failedDoc.querySelector('#main h1')||
          !failedDoc.querySelector('#auth-recovery:not([hidden])'))
        throw Error('A synthetic invalid login return hid the dashboard instead of showing recovery');
      failedReturn.remove();
      results.push({metabolic:'in-place mobile and desktop; USDA nutrition search; nutrition and fitness test entries survived reload; app-only service worker and storage; stubbed email sign-in stays in place and reads the existing cloud diary through unchanged endpoints; no real identity writes'});
    } else if(!health.contentDocument.querySelector('[data-somniel-project="metabolic"]')){
      throw Error('Expected true MeTABolic UI or known safe handoff');
    }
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
// Real-time CDP polling avoids --dump-dom waiting indefinitely on a virtual
// clock while sandboxed service workers or shared browser fonts are active.
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const profile = await mkdtemp(join(tmpdir(), 'somniel-browser-'));
let err = '';
let chrome;
let socket;
try {
  chrome = spawn(browser, [
    '--headless', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
    '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0',
    '--user-data-dir=' + profile, 'about:blank',
  ], { stdio: ['ignore','ignore','pipe'] });
  chrome.stderr.on('data', b => { if (err.length < 24000) err += String(b); });
  chrome.on('error', e => { err += String(e); });
  const startup = Date.now() + 15000;
  let browserPort;
  while (!browserPort && Date.now() < startup && chrome.exitCode === null) {
    const address = await readFile(join(profile, 'DevToolsActivePort'),'utf8').catch(()=>'');
    browserPort = address.split('\n')[0];
    if (!browserPort) await wait(100);
  }
  if (!browserPort) throw Error('Chromium DevTools did not start: ' + err.slice(-850));
  const tabs = await fetch('http://127.0.0.1:'+browserPort+'/json/list',{signal:AbortSignal.timeout(5000)}).then(r=>r.json());
  const tab = tabs.find(t=>t.type==='page');
  if (!tab) throw Error('Chromium has no page target');
  socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve,reject) => {
    const timer=setTimeout(()=>reject(Error('Chromium DevTools socket timed out')),5000);
    socket.addEventListener('open',()=>{clearTimeout(timer);resolve();},{once:true});
    socket.addEventListener('error',()=>{clearTimeout(timer);reject(Error('Chromium DevTools socket failed'));},{once:true});
  });
  let requestId=0;
  function send(method,params) {
    return new Promise((resolve,reject) => {
      const id=++requestId;
      const onMessage = ({data}) => {
        const response=JSON.parse(data);
        if(response.id!==id) return;
        clearTimeout(timer);
        socket.removeEventListener('message',onMessage);
        if(response.error) reject(Error(response.error.message)); else resolve(response.result);
      };
      const timer=setTimeout(()=>{
        socket.removeEventListener('message',onMessage);
        reject(Error(method+' timed out'));
      },8000);
      socket.addEventListener('message',onMessage);
      socket.send(JSON.stringify({id,method,params}));
    });
  }
  await send('Page.navigate',{url:'http://127.0.0.1:'+port+'/'+marker});
  const deadline=Date.now()+100000;
  let outcome;
  while(Date.now()<deadline){
    const result=await send('Runtime.evaluate',{expression:`(() => {const r=document.getElementById('result'); return r && [r.dataset.status,r.textContent]})()`,returnByValue:true});
    outcome=result.result?.value;
    if(outcome && outcome[0]!=='pending') break;
    await wait(160);
  }
  if(outcome?.[0]!=='pass') throw Error('Rendered card-height check failed: '+(outcome?.[1]||'no browser result')+'; diagnostics: '+err.slice(-850));
  console.log('PASS: browser verified uniform public banners and restored large 16:10 Projects previews at desktop/tablet/phone sizes.');
  console.log(outcome[1]);
} finally {
  socket?.close();
  if(chrome?.exitCode===null) {
    const stopped=new Promise(resolve=>chrome.once('exit',resolve));
    chrome.kill('SIGTERM');
    await Promise.race([stopped,wait(1200)]);
    if(chrome.exitCode===null) chrome.kill('SIGKILL');
  }
  server.closeAllConnections();
  await new Promise(resolve=>server.close(resolve));
  await unlink(file).catch(()=>{});
  await rm(profile,{recursive:true,force:true,maxRetries:2}).catch(()=>{});
}
