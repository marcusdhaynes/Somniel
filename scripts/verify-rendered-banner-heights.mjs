process.on('uncaughtException',e=>{console.log('::error::'+String(e&&e.stack||e).replace(/\n/g,' | '));process.exit(1)});process.on('unhandledRejection',e=>{console.log('::error::'+String(e&&e.stack||e).replace(/\n/g,' | '));process.exit(1)});
import { build as buildFixture } from 'esbuild';
import { createServer } from 'node:http';
import { readFile, writeFile, unlink, mkdtemp, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, normalize, extname } from 'node:path';
import { tmpdir } from 'node:os';
import { spawn } from 'node:child_process';

import { knownProjectRoutes, projectDownloads, projectPlatformIcons, projectLaunchHref } from '../src/data/projectRoutes.mjs';
const expectedAndroidByName = Object.fromEntries(knownProjectRoutes.map(app => {
  const icon = projectPlatformIcons(app.repo,projectLaunchHref(app.repo,app.url,'/'),app.name).find(i=>i.id==='android');
  return [app.name.toLowerCase().replace(/\s+/g,''),icon?.available ? icon.url : null];
}));

const expectedArchiveByName = Object.fromEntries(knownProjectRoutes.map(app=>[
  app.name.toLowerCase().replace(/\s+/g,''), projectDownloads(app.repo).filter(d=>d.channel==='archive').map(d=>d.url).sort()
]));
const expectedPrimaryByName = Object.fromEntries(knownProjectRoutes.map(app=>[
  app.name.toLowerCase().replace(/\s+/g,''), projectPlatformIcons(app.repo,projectLaunchHref(app.repo,app.url,'/'),app.name)
    .filter(i=>i.download).map(i=>i.url).sort()
]));
const dist = join(process.cwd(), 'dist');
const marker = '__verify-rendered-card-height.html';
const sample = String.raw`<!doctype html><html lang="en"><head><meta charset="utf-8"></head>
<body><pre id="result" data-status="pending">Measuring...</pre>
<script>
(async () => {
  const pages = ['subsidiaries', 'projects'];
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
          cards = [...iframe.contentDocument.querySelectorAll(page==='subsidiaries'?'#root .trust-portfolio-card':'.public-section-card')];
          if (cards.length) break;
        } catch {}
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      if (!cards.length) throw Error('No React-rendered cards at /' + page);
      await iframe.contentDocument.fonts.ready;
      const site=iframe.contentDocument,footer=site.querySelector('[data-testid="somniel-footer"]'),footInner=footer?.querySelector('.somniel-footer-inner');
      const brands=[site.querySelector('[data-testid="somniel-header-logo"]'),site.querySelector('[data-testid="somniel-footer-logo"]')];
      const logoDeadline=Date.now()+timeout;while(brands.some(img=>!img?.complete||!img?.naturalWidth)&&Date.now()<logoDeadline)await new Promise(r=>setTimeout(r,50));
      if(brands.some(img=>!img?.complete||img.naturalWidth!==829||img.naturalHeight!==1201||!img.src.endsWith('/brand/somniel.png')||Math.abs(img.getBoundingClientRect().width/img.getBoundingClientRect().height-829/1201)>.02))throw Error('Original Somniel crest not loaded at correct full aspect at '+viewport);
      const fbox=footer?.getBoundingClientRect(),padding=footInner&&site.defaultView.getComputedStyle(footInner).padding;
      if(!fbox||fbox.height>(viewport>760?46:82)||padding!=='6px'||footer.scrollWidth>footer.clientWidth+1)throw Error('Footer not condensed at '+viewport+': '+JSON.stringify({h:fbox?.height,padding}));
      for(const l of footer.querySelectorAll('a')){const b=l.getBoundingClientRect();if(b.left<fbox.left-1||b.right>fbox.right+1||b.top<fbox.top-1||b.bottom>fbox.bottom+1||b.height<24)throw Error('Footer link clipped or undersized: '+l.textContent);}
      for(const label of ['Subsidiaries','Trust','Projects','Privacy','Terms','Cookies'])if(![...footer.querySelectorAll('a')].some(a=>a.textContent===label))throw Error('Missing essential footer link '+label);
      if(!footer.textContent.includes('All rights reserved.')||footer.querySelector('a[href="/scholarship"]')||footer.querySelector('a[href="/founders"]'))throw Error('Footer copyright or route scope changed');
      console.log('COMPACT FOOTER',viewport,Math.round(fbox.height),padding);

      // Verify the actual large page banner too. Prior tests only checked
      // small content cards and completely missed mismatched page headers.
      const hero = iframe.contentDocument.querySelector('.public-section-hero');
      const heading = hero?.querySelector('.public-section-heading');
      const intro = hero?.querySelector('.public-section-intro');
      if (!hero || !heading || !intro) throw Error(page + ' missing shared hero layout');
      const h = hero.getBoundingClientRect();
      const navbarBottom=site.querySelector('#root nav').getBoundingClientRect().bottom;if(h.top<navbarBottom+10)throw Error(page+' content begins beneath fixed header at '+viewport+': '+JSON.stringify({top:h.top,navbarBottom}));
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
      if (page==='projects' && sizes.some(card => Math.abs(card.height - 112) > 0.5)) {
        throw Error(page + ' mismatched height: ' + JSON.stringify(sizes));
      }
      if(page==='subsidiaries'){
        const expected=[["Somniel Platforms",["Minternet","Somniel","Somniel Login"]],["Somniel Communications",["Iris","Confluence"]],["Somniel Health",["MeTABolic"]],["Somniel Education",["ProSeU","SDGGold"]],["Somniel Investments",["PluTrade","SOMN COIN"]],["Somniel Media",["Pheme","Subversion","Marmaladeum","Calliopen"]],["Somniel Productivity",["Deltos","Mnemosyne","ChatGPT Backup","Enumu","Axiom","Calypso"]],["Somniel Games",["Seneternal","Starborn","Wishless"]],["Somniel Humanitarian",["AMAL COIN","CERN COIN","Scholarship"]]];
        const actual=cards.map(card=>[card.querySelector('h4').textContent,[...card.querySelectorAll('button[data-app]')].map(b=>b.dataset.app)]);
        if(JSON.stringify(actual)!==JSON.stringify(expected))throw Error('Subsidiaries grid differs from intended portfolio');
        const doc=iframe.contentDocument, rows=new Map(), grid=doc.querySelector('#root .trust-portfolio-grid').getBoundingClientRect();
        for(const card of cards){
          const b=card.getBoundingClientRect();if(b.height<70||b.width<70||b.left<grid.left-1||b.right>grid.right+1)throw Error('Subsidiary card clipping or collapsed dimensions');
          const row=[...rows.keys()].find(y=>Math.abs(y-b.top)<1);const key=row===undefined?b.top:row;
          if(rows.has(key)&&Math.abs(rows.get(key)-b.bottom)>1)throw Error('Subsidiaries row heights differ');
          rows.set(key,b.bottom);
          for(const el of card.querySelectorAll('h4,button,img,.trust-portfolio-icon-label')){const r=el.getBoundingClientRect();if(r.left<b.left-1||r.right>b.right+1||r.top<b.top-1||r.bottom>b.bottom+1)throw Error('Subsidiary grid clipped content');}
          for(const button of card.querySelectorAll('button[data-app]')){const image=button.querySelector('img');if(!image?.complete||!image.naturalWidth||!button.dataset.href)throw Error('Subsidiary icon or route missing');button.click();await new Promise(r=>setTimeout(r,10));const label=card.querySelector('.trust-portfolio-icon-label');if(label.textContent!==button.dataset.app||label.dataset.visible!=='true')throw Error('Subsidiary first activation failed');}
        }
        if(doc.documentElement.scrollWidth>viewport+2)throw Error('Subsidiary grid overflows viewport');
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
        const downloads = previewCards.flatMap(card=>[...card.querySelectorAll('a.project-download')]);
        const expectedArchives = ${JSON.stringify(expectedArchiveByName)};
        const expectedPrimary = ${JSON.stringify(expectedPrimaryByName)};
        if (!downloads.length || downloads.some(link=>/\.zip$/i.test(link.href)) || downloads.some(link=>!link.querySelector('svg')) || new Set(downloads.map(link=>link.href)).size !== downloads.length ||
            downloads.some(link=>!link.closest('.project-preview-card') || !link.href.startsWith('https://github.com/marcusdhaynes/') || !link.href.includes('/releases/download/')))
          throw Error('Released downloads missing, duplicated, or misplaced');
        for (const card of previewCards) {
          const name = card.querySelector('h3').textContent;
          const group = card.querySelector('.project-download-options');
          if (!group || group.getAttribute('aria-label') !== name + ' platforms') throw Error('Missing app platform group: ' + name);
          const key = name.toLowerCase().replace(/\s+/g,'');
          const options = [...group.children];
          const st=group.querySelector('details.platform-status');
          if (!['Calypso','Wishless','Deltos'].includes(name) && (!st || st.querySelectorAll('li[data-status]').length!==15 || [...st.querySelectorAll('li[data-status]')].some(li=>!li.querySelector('svg[aria-label]')))) throw Error('Missing 15-platform honest status/icons: '+name);
          const cells=[...group.querySelectorAll('[data-platform-group]')];
          const want=['android','ios','windows','macos','linux','web','xbox','playstation','nintendo','steam-deck','chromeos','smart-tv'];
          if (JSON.stringify(cells.map(c=>c.dataset.platformGroup))!==JSON.stringify(want)) throw Error('Card must show all 12 platform icons in order: '+name+' '+cells.map(c=>c.dataset.platformGroup));
          if (cells.some(c=>c.textContent.trim()||!c.querySelector('svg')||!c.title||!c.getAttribute('aria-label'))) throw Error('Platform icons must be icon-only with tooltip/aria: '+name);
          if (cells.some(c=>c.classList.contains('project-platform-unavailable') && c.tagName==='A')) throw Error('Unavailable platform is a fake link: '+name);
          const primary = [...group.querySelectorAll('a.project-download')].map(a=>a.href).sort();
          if (JSON.stringify(primary)!==JSON.stringify(expectedPrimary[key]||[])) throw Error('Primary native links differ on '+name);
          const archives = [...(st?.querySelectorAll('a[href$=".zip"]')||[])];
          if (JSON.stringify(archives.map(a=>a.href).sort())!==JSON.stringify(expectedArchives[key]||[])) throw Error('Archive links missing from All-platforms details on '+name);
          for (const cell of cells.filter(c=>c.dataset.status==='archive-build-only')) {
            if (cell.tagName!=='SPAN'||cell.getAttribute('aria-disabled')!=='true'||!cell.classList.contains('project-platform-unavailable')||!cell.title.includes('All platforms')||!archives.length) throw Error('Archive-only platform not correctly muted: '+name);
          }
          if (archives.length) {
            st.querySelector('summary').click();
            if (!st.open || archives.some(a=>a.getBoundingClientRect().height===0 || !a.textContent.includes('Archive, extract first'))) throw Error('Archive details not accessible: '+name);
            st.querySelector('summary').click();
          }
          if (['Calypso','Wishless'].includes(name) && group.querySelector('a.project-download')) throw Error('Excluded app has a download: '+name);
        }
        const expectedAndroid = ${JSON.stringify(expectedAndroidByName)};
        for (const card of previewCards) {
          const name = card.querySelector('h3').textContent.trim();
          const key = name.toLowerCase().replace(/\s+/g,'');
          const control = card.querySelector('[data-platform-group="android"]');
          const expected = expectedAndroid[key] || null;
          const actual = control?.tagName === 'A' ? control.href : null;
          if (actual !== expected) throw Error('Android download mismatch on '+name+': '+actual+' expected '+expected);
          if (actual && name !== 'Deltos' && (!/\.apk$/i.test(actual) || /unsigned|preview|debug/i.test(actual))) throw Error('Unqualified Android artifact on '+name);
        }
        const enumuCard = previewCards.find(card => card.querySelector('h3').textContent === 'Enumu');
        const enumuLinks = [...(enumuCard?.querySelectorAll('a.project-download') ?? [])];
        if (enumuLinks.length !== 0) throw Error('Enumu has an unverified container button');
        if (downloads.some(link=>link.textContent.trim())) throw Error('Download buttons must be icon-only');
        const deltos = previewCards.find(card => card.querySelector('h3').textContent === 'Deltos');
        if ([...deltos.querySelectorAll('a.project-download')].length !== 4)
          throw Error('Deltos primary platform icons must be instant downloads (extra formats in All platforms)');
        const staticCards = [...galleryDoc.querySelectorAll('#somniel-static-shell .download-icons')];
        const staticLinks = staticCards.flatMap(group=>[...group.querySelectorAll('a.project-download')]);
        const staticArchives = staticCards.flatMap(group=>[...group.querySelectorAll('details.platform-status a[href$=".zip"]')]).map(a=>a.href).sort();
        if (JSON.stringify(staticArchives)!==JSON.stringify(Object.values(expectedArchives).flat().sort())) throw Error('Static catalog did not keep all 37 archived links');
        if (!staticCards.length || false ||
           staticLinks.map(link=>link.href).sort().join(',') !== downloads.map(link=>link.href).sort().join(','))
          throw Error('Static app platform controls differ from interactive catalog');
        const firstCards = previewCards.slice(0, 4).map(card =>
          card.querySelector('a[aria-label^="Open "]')?.getAttribute('aria-label')
          .replace(/^Open | live site$/g,'').replaceAll(' ','').toLowerCase());
        const names = ['axiom','calliopen','calypso','chatgptbackup'];
        const expectedHrefs = ['/axiom/','/calliopen/','/calypso/','/chatgptbackup/'];
        for (const [i,card] of previewCards.slice(0,4).entries()) {
          const expected = expectedHrefs[i];
          const action = [...card.querySelectorAll('a')].find(link => link.textContent.trim() === 'Open App');
          if (card.querySelector('a[aria-label^="Open "]')?.getAttribute('href') !== expected || action?.getAttribute('href') !== expected)
            throw Error('Gallery preview or Open App does not start at ' + expected);
        }
        if(JSON.stringify(firstCards) !== JSON.stringify(names))
          throw Error('Catalog order for first four apps changed: '+JSON.stringify(firstCards));
        // Verified SUR containers may offer any platform on any card.
        if (!previewCards.some(card => !!card.querySelector('a[href="/metabolic/"]')))
          throw Error('MeTABolic card does not open actual web app');
        thumbnailMeasurements = { count: thumbnails.length, first: thumbnails[0] };
      }
      results.push({ page, viewport, heroHeight: h.height, count: sizes.length,
        distinctHeights: [...new Set(sizes.map(c => c.height))], sizes: sizes.slice(0,3),
        gallery: thumbnailMeasurements });
      iframe.remove();
    }
    }
    // Trust is an editorial page (not a compact catalog). Verify in-place
    // navigation, direct deep-link loading, responsive content and active nav.
    for (const viewport of [1629, 1200, 1024, 900, 871, 820, 390, 320]) {
      const iframe = document.createElement('iframe');
      iframe.src = '/trust/';
      iframe.style.cssText = 'position:absolute;top:10000px;left:0;width:' + viewport + 'px;height:1600px;opacity:0;pointer-events:none;border:0';
      document.body.append(iframe);
      const start = Date.now();
      let doc, trust;
      while (Date.now() - start < timeout) {
        doc = iframe.contentDocument;
        trust = doc?.querySelector('[data-testid="trust-page"]');
        if (trust) break;
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      if (!trust) throw Error('Trust deep link did not render at ' + viewport + 'px');
      await doc.fonts.ready;
      if (doc.title !== 'The Trust | Somniel' || trust.querySelector('h1')?.textContent !== 'The Trust' ||
          trust.querySelectorAll('.trust-pillar').length !== 3 ||
          !trust.textContent.includes('What is a dynasty trust?') ||
          !trust.querySelector('.trust-hero-status')?.textContent.includes('Draft · Unsigned · Unfunded') ||
          !trust.querySelector('.trust-status-card')?.textContent.includes('has not transferred any interest') ||
          !trust.querySelector('.trust-ownership-card')?.textContent.includes('Only after valid execution') ||
          trust.querySelectorAll('.trust-timeline-step').length !== 6 ||
          trust.querySelectorAll('.trust-diagram-node').length !== 19 ||
          trust.querySelectorAll('.trust-flow-step').length !== 6 ||
          trust.querySelectorAll('.trust-recipient').length !== 2 ||
          trust.querySelectorAll('.trust-review-grid li').length !== 8 ||
          trust.querySelectorAll('.trust-references a[href^="https://"]').length !== 10 ||
          !trust.querySelector('.trust-notice')?.textContent.includes('applicable law'))
        throw Error('Incomplete public draft trust overview at ' + viewport + 'px');
      // These strings are written in Title Case, not uppercased by CSS. Full
      // questions and prose stay in sentence case.
      const titleCaseLabels = ["Stewardship across Generations","Built for Generations.","Intended Holdings LLC Membership Interest","Three Defining Features","Legal Form","Time Horizon","Tax Classification","From Proposal to Operation","Draft Prepared","Current Stage","Review & Execute","Not Completed","Fund & Transfer","Proposed Ownership & Governance","Grantor / Settlor","Establishes and Proposes Funding","Fiduciary Administration","Proposed 100% Trust Ownership","Company Management","LLC Operations","Proposed Ownership Hierarchy","Wyoming Dynasty Trust","Proposed 51% Direct Ownership","Passive Trust Interest","Direct Veteran Ownership","Beneficial Interests","How Distributions Are Intended to Flow","LLC Distributable Income","Lawful LLC Distribution","Trust Administration","Proposed Beneficiary Provisions","Additional Beneficiaries","Governance, Continuity & Accountability","Trustee Oversight","Protector Powers","Management Succession","Conflicts & Records","Professional Review before Implementation","Wyoming Law and Administration","Retained Rights and Tax","Transfer and Creditor Obligations","Separate Work Authorization","Official Legal References","Property · W.S. 34-1-139 (Conditional Duration)","Grantor and Irrevocable Trust Classifications","Current Status","Proposed, Not Current","The Long View","The Proposed Trust Type","07 / Before Implementation","Draft · Unsigned · Unfunded","What is a dynasty trust?"];
      for (const label of titleCaseLabels) {
        if (!trust.innerText.includes(label)) throw Error('Trust capitalization missing: ' + label + ' at ' + viewport + 'px');
      }
      for (const el of trust.querySelectorAll('.trust-eyebrow,.trust-section-label,.trust-hero-status,.trust-card-tag,.trust-status-meta,.trust-diagram-connector>span,.trust-art>span')) {
        if (iframe.contentWindow.getComputedStyle(el).textTransform !== 'none')
          throw Error('Trust label has forced capitalization: ' + el.innerText);
      }
      const chart=trust.querySelector('.trust-hierarchy'), bridge=trust.querySelector('.trust-commercial-bridge');
      const nodes=[...chart.querySelectorAll('.trust-diagram-node')];
      if(nodes.length!==4 || !nodes[0].textContent.includes('Wyoming Dynasty Trust') || !nodes[1].textContent.includes('Proposed 51% Direct Ownership') ||
        !nodes[2].textContent.includes('Proposed 100% Trust Ownership') || !nodes[3].textContent.includes('49%') || !nodes[3].textContent.includes('Proposed · Not Certified') ||
        !nodes[3].textContent.includes('passive minority owner') || trust.textContent.includes('Proposed 100% Direct Ownership') ||
        chart.querySelectorAll('.trust-equity-edges svg>path').length!==3 || !bridge.textContent.includes('Commercial IP Licensing · Not Ownership') ||
        iframe.contentWindow.getComputedStyle(bridge).borderTopStyle!=='dashed' || trust.querySelectorAll('.trust-chart-roles .trust-diagram-node').length!==4 ||
        !trust.querySelector('.trust-chart-economics').textContent.includes('liquidation rights') ||
        trust.querySelectorAll('.trust-business-card').length!==2 || trust.querySelectorAll('.trust-capabilities li').length!==4 ||
        trust.querySelectorAll('.trust-readiness .trust-timeline-step').length!==3 || trust.querySelectorAll('.trust-compliance li').length!==4 ||
        trust.querySelectorAll('.trust-procurement-references a[href^="https://"]').length!==7 ||
        !trust.querySelector('.trust-procurement').textContent.includes('§ 128.203(j)') ||
        !trust.querySelector('.trust-procurement').textContent.includes('SBA affiliation') ||
        !trust.querySelector('.trust-procurement').textContent.includes('FAR 52.219-14'))
        throw Error('Incomplete revised hierarchy at '+viewport+'px');
      const boxes=nodes.map(n=>n.getBoundingClientRect()),alignedRows=[];
      if(viewport>760){
        for(const [a,b] of [[0,1],[2,3]]){
          const delta=Math.max(Math.abs(boxes[a].top-boxes[b].top),Math.abs(boxes[a].bottom-boxes[b].bottom));
          alignedRows.push({row:a,delta});
          if(delta>.75)throw Error('Ownership level misaligned at '+viewport+'px');
        }
        const labels=[...chart.querySelectorAll('.trust-edge-label')].map(n=>n.getBoundingClientRect());
        if(labels.length!==3||labels.some(b=>b.width<=0))throw Error('Ownership edge label missing');
        for(let j=0;j<labels.length;j++)for(let k=j+1;k<labels.length;k++)if(labels[j].left<labels[k].right&&labels[j].right>labels[k].left&&labels[j].top<labels[k].bottom&&labels[j].bottom>labels[k].top)throw Error('Ownership labels overlap');
      }else{
        if(boxes.some((box,i)=>i>0&&box.top<boxes[i-1].bottom)||chart.querySelector('.trust-equity-edges').getBoundingClientRect().height!==0)throw Error('Mobile hierarchy not stacked');
      }
      const cash=trust.querySelector('.trust-cashflow-section'),cashPairs=[...cash.querySelectorAll('.trust-cashflow-pair:not(.cash-receipt-connectors)')];
      if(cash.previousElementSibling!==trust.querySelector('.trust-structure') || cashPairs.length!==4 ||
        cash.querySelectorAll('.trust-diagram-node').length!==11 ||
        cash.querySelectorAll('.trust-cash-edges svg>path').length!==3 ||
        !cash.textContent.includes('not gross receipts or guaranteed payments') ||
        !cash.textContent.includes('Vanguard → Holdings') ||
        !cash.textContent.includes('fair-market software license fees') ||
        !cash.textContent.includes('100% · Holdings to Trust') ||
        !cash.textContent.includes('49% · Vanguard to Trust') ||
        !cash.textContent.includes('51% · Vanguard to Veteran') ||
        !cash.textContent.includes('Trustee Administration') ||
        !cash.textContent.includes('Proposed Lifetime Income Beneficiary') ||
        !cash.textContent.includes('Other Eligible Distributions') ||
        iframe.contentWindow.getComputedStyle(cash.querySelector('.trust-cash-license')).borderTopStyle!=='dashed')
        throw Error('Incomplete cashflow hierarchy');
      const portfolio=cash.querySelector('.trust-portfolio'), collection=cash.querySelector('.trust-portfolio-collection');
      const groups=[...portfolio.querySelectorAll('.trust-portfolio-card')].map(card=>[card.querySelector('h4').textContent,[...card.querySelectorAll('button[data-app]')].map(button=>button.dataset.app)]);
      if(JSON.stringify(groups)!==JSON.stringify([["Somniel Platforms",["Minternet","Somniel","Somniel Login"]],["Somniel Communications",["Iris","Confluence"]],["Somniel Health",["MeTABolic"]],["Somniel Education",["ProSeU","SDGGold"]],["Somniel Investments",["PluTrade","SOMN COIN"]],["Somniel Media",["Pheme","Subversion","Marmaladeum","Calliopen"]],["Somniel Productivity",["Deltos","Mnemosyne","ChatGPT Backup","Enumu","Axiom","Calypso"]],["Somniel Games",["Seneternal","Starborn","Wishless"]],["Somniel Humanitarian",["AMAL COIN","CERN COIN","Scholarship"]]]))throw Error('Incorrect portfolio groups or app names');
      const iconButtons=[...portfolio.querySelectorAll('.trust-portfolio-icon-button')];
      if(!iconButtons.every(b=>b.dataset.design==='somniel'&&decodeURIComponent(b.querySelector('img').src).includes('somniel-enamel')))throw Error('New enamel icon design not the fresh default');
      if(iconButtons.length!==26||iconButtons.filter(b=>b.dataset.kind==='app').length!==20||iconButtons.filter(b=>b.dataset.kind==='coin').length!==3||iconButtons.filter(b=>b.dataset.kind==='game').length!==3||
         new Set(iconButtons.map(b=>b.querySelector('img').src)).size!==26)throw Error('Incorrect original portfolio icon collection');
      iconButtons[0].dispatchEvent(new iframe.contentWindow.MouseEvent('mouseover',{bubbles:true}));await new Promise(r=>setTimeout(r,20));
      if(iconButtons[0].closest('.trust-portfolio-card').querySelector('.trust-portfolio-icon-label').textContent!=='Minternet')throw Error('Portfolio hover did not reveal label');
      iconButtons[0].dispatchEvent(new iframe.contentWindow.MouseEvent('mouseout',{bubbles:true}));await new Promise(r=>setTimeout(r,20));
      for(const button of iconButtons){
        const group=button.closest('.trust-portfolio-card'),label=group.querySelector('.trust-portfolio-icon-label'),before=doc.location.href;
        button.dispatchEvent(new iframe.contentWindow.FocusEvent('focusin',{bubbles:true}));await new Promise(r=>setTimeout(r,30));
        if(label.textContent!==button.dataset.app||label.dataset.visible!=='true')throw Error('Portfolio focus label failed: '+button.dataset.app);
        button.click();await new Promise(r=>setTimeout(r,12));
        if(button.getAttribute('aria-pressed')!=='true'||doc.location.href!==before||label.textContent!==button.dataset.app)throw Error('First click did not reveal app name: '+button.dataset.app);
        const rgb=[1,3,5].map(i=>parseInt(button.dataset.color.slice(i,i+2),16)).join(', '),labelStyle=iframe.contentWindow.getComputedStyle(label);
        if(labelStyle.backgroundColor!=='rgb('+rgb+')'||labelStyle.color!=='rgb(9, 9, 10)'||!labelStyle.boxShadow.includes('inset'))throw Error('Label color/bevel mismatch '+button.dataset.app);
        button.dispatchEvent(new iframe.contentWindow.FocusEvent('focusout',{bubbles:true}));await new Promise(r=>setTimeout(r,20));
        const image=button.querySelector('img');
        if(!image.complete||image.naturalWidth===0||!button.dataset.href||!button.getAttribute('aria-label').includes(button.dataset.app))throw Error('Portfolio image or destination missing');
      }
      if(portfolio.nextElementSibling!==collection || collection.nextElementSibling!==cashPairs[0] ||
        !collection.textContent.includes('Potential Direct Commercial Receipts to Holdings') ||
        !portfolio.textContent.includes('Humanitarian funds') ||
        !portfolio.textContent.includes('not automatically distributable profits'))
        throw Error('Portfolio connection or restrictions missing');
      const pc=collection.getBoundingClientRect(), source=cashPairs[0].children[0].getBoundingClientRect(), gov=cashPairs[0].children[1].getBoundingClientRect();
      if(Math.abs(pc.left-source.left)>.75||Math.abs(pc.width-source.width)>.75||pc.bottom>source.top||(viewport>760&&pc.right>gov.left))
        throw Error('Portfolio collection not aligned solely to Holdings lane');
      for(const n of portfolio.querySelectorAll('h3,h4,p,li')){
        const r=n.getBoundingClientRect(),b=portfolio.getBoundingClientRect();
        if(!r.width||!r.height||r.left<b.left-1||r.right>b.right+1||n.scrollWidth>n.clientWidth+1)
          throw Error('Portfolio content clipped at '+viewport+'px: '+n.textContent);
      }
      const cashBoxes=cashPairs.map(p=>[...p.children].map(n=>n.getBoundingClientRect()));
      if(viewport>760){
        for(const [a,b] of cashBoxes)if(Math.abs(a.top-b.top)>.75||Math.abs(a.bottom-b.bottom)>.75)throw Error('Cashflow pair misaligned');
        const labels=[...cash.querySelectorAll('.trust-cash-edges .trust-edge-label')].map(n=>n.getBoundingClientRect());
        if(labels.length!==3||labels.some(b=>b.width<=0))throw Error('Cashflow edge labels missing');
        for(let j=0;j<labels.length;j++)for(let k=j+1;k<labels.length;k++)if(labels[j].left<labels[k].right&&labels[j].right>labels[k].left&&labels[j].top<labels[k].bottom&&labels[j].bottom>labels[k].top)throw Error('Cashflow edge labels overlap');
      }else if(cashBoxes.some(([a,b])=>b.top<a.bottom)||cash.querySelector('.trust-cash-edges').getBoundingClientRect().height!==0)throw Error('Cashflow mobile levels not stacked');
      const heroStyle = iframe.contentWindow.getComputedStyle(trust.querySelector('.trust-hero'));
      if (!heroStyle.backgroundImage.includes('rgb(51, 57, 67)') ||
          !heroStyle.backgroundImage.includes('rgb(11, 14, 20)') ||
          heroStyle.backgroundImage.includes('rgb(52, 71, 60)') ||
          trust.querySelector('.trust-emblem [stop-color="#b6bc91"]'))
        throw Error('Trust palette is not neutral charcoal and gold at ' + viewport + 'px');
      const documentCenter=trust.querySelector('.trust-document-center'),docGroups=[...documentCenter.querySelectorAll('.trust-document-group')],docItems=[...documentCenter.querySelectorAll('.trust-document-item')];
      if(docGroups.length!==5||docItems.length!==32||docGroups.some(d=>d.open)||docItems.some(d=>d.open)||
        documentCenter.querySelectorAll('.trust-document-official a[href^="https://"]').length!==21||
        documentCenter.querySelectorAll('a[download]').length!==33||
        !documentCenter.textContent.includes('Public Draft Packet · Not Executed')||
        !documentCenter.textContent.includes('Do not sign or submit these public templates'))
        throw Error('Incomplete legal document center');
      for(const group of docGroups){group.querySelector('summary').click();if(!group.open)throw Error('Document group failed to open');}
      for(const item of docItems){item.querySelector('summary').click();if(!item.open||!item.querySelector('p').getBoundingClientRect().height)throw Error('Document draft failed to open');}
      for(const n of documentCenter.querySelectorAll('h2,h3,p,summary,a')){
        const r=n.getBoundingClientRect(),b=documentCenter.getBoundingClientRect();
        if(!r.width||!r.height||r.left<b.left-1||r.right>b.right+1||n.scrollWidth>n.clientWidth+1)throw Error('Document center clipped at '+viewport+'px: '+n.textContent.slice(0,40)+' '+JSON.stringify({rect:r.toJSON(),bounds:b.toJSON(),scroll:n.scrollWidth,client:n.clientWidth}));
      }
      const license=trust.querySelector('.trust-license-section'),clauses=[...license.querySelectorAll('.trust-license-clause')];
      if(!license.textContent.includes('Proposed Software License Framework')||
         !license.textContent.includes('Nonbinding Proposal · Not Executed')||
         !license.textContent.includes('material influence or unreasonable economic leverage')||
         !license.textContent.includes('§ 128.203(h)(2) and (4)')||
         !license.textContent.includes('FAR 12.212')||
         clauses.length!==6||clauses.some(d=>d.open)||
         license.querySelectorAll('.trust-license-schedule article').length!==4||
         license.querySelectorAll('.trust-license-checklist li').length!==5||
         [...license.querySelectorAll('.trust-license-checklist .trust-license-pill')].some(n=>n.textContent!=='Open')||
         license.querySelectorAll('.trust-license-sources a[href^="https://"]').length!==4)
         throw Error('Incomplete license framework');
      for(const clause of clauses){clause.querySelector('summary').click();if(!clause.open||!clause.querySelector('p').getBoundingClientRect().height)throw Error('License clause failed to expand');}
      for(const n of license.querySelectorAll('h2,h3,h4,p,summary,a')){
        const r=n.getBoundingClientRect(),b=license.getBoundingClientRect();
        if(!r.width||!r.height||r.left<b.left-1||r.right>b.right+1||n.scrollWidth>n.clientWidth+1)
          throw Error('License framework clipped at '+viewport+'px: '+n.textContent.slice(0,40));
      }
      const details = [...trust.querySelectorAll('.trust-details')];
      if (details.length !== 4 || details.some(d=>d.open)) throw Error('Trust oversight accordions not closed by default');
      for (const item of details) {
        item.querySelector('summary').click();
        if (!item.open || !item.querySelector('p').getBoundingClientRect().height) throw Error('Could not expand trust oversight accordion');
      }
      const bounds = trust.getBoundingClientRect();
      for (const node of trust.querySelectorAll('h1,h2,h3,p,.trust-emblem,aside,summary')) {
        const rect = node.getBoundingClientRect();
        if (!rect.width || !rect.height || rect.left < bounds.left - 1 || rect.right > bounds.right + 1 ||
            node.scrollWidth > node.clientWidth + 1 && node.tagName.toLowerCase() !== 'svg')
          throw Error('Trust content clipped at ' + viewport + 'px: ' + node.textContent.slice(0, 40));
      }
      if (doc.documentElement.scrollWidth > viewport + 1) throw Error('Trust page horizontal overflow at ' + viewport + 'px');
      for (const item of details) { item.querySelector('summary').click(); if (item.open) throw Error('Could not collapse trust oversight accordion'); }
      for (const clause of clauses){clause.querySelector('summary').click();if(clause.open)throw Error('License clause failed to close');}
      for(const item of docItems){item.querySelector('summary').click();if(item.open)throw Error('Document failed to close');}
      for(const group of docGroups){group.querySelector('summary').click();if(group.open)throw Error('Document group failed to close');}
      const mobile = viewport < 768;
      if (mobile) doc.querySelector('button[aria-label="Open navigation menu"]')?.click();
      let nav;
      const navUntil = Date.now() + 3000;
      while (!nav && Date.now() < navUntil) {
        nav = Array.from(doc.querySelectorAll('nav a[href="/trust"]')).find(a => a.getBoundingClientRect().width > 0);
        if (!nav) await new Promise(resolve => setTimeout(resolve, 50));
      }
      if (nav?.getAttribute('aria-current') !== 'page') throw Error('Trust navigation not visible/current at ' + viewport + 'px');
      if (!doc.querySelector('footer a[href="/trust"]')) throw Error('Trust footer link missing');
      if (mobile) doc.querySelector('button[aria-label="Close navigation menu"]')?.click();
      if (trust.querySelector('a[href="/founders"]')) throw Error('Founders link must stay hidden at ' + viewport + 'px');
      doc.querySelector('footer a[href="/trust"]').click();
      const returnUntil = Date.now() + timeout;
      while (!doc.querySelector('[data-testid="trust-page"]') && Date.now() < returnUntil) await new Promise(resolve => setTimeout(resolve, 80));
      if (!doc.querySelector('[data-testid="trust-page"]')) throw Error('Footer Trust navigation failed at ' + viewport + 'px');
      const fallback=doc.querySelector('[data-app="Somniel Login"]');fallback.click();await new Promise(r=>setTimeout(r,30));
      if(fallback.getAttribute('aria-pressed')!=='true')throw Error('Portfolio first click missing');
      fallback.click();const targetUntil=Date.now()+timeout;
      while(iframe.contentDocument?.location.pathname!=='/trust/portfolio/somniel-login/'&&Date.now()<targetUntil)await new Promise(r=>setTimeout(r,80));
      if(iframe.contentDocument?.querySelector('h1')?.textContent!=='Somniel Login')throw Error('Portfolio second click did not navigate to dedicated page');
      iframe.src='/trust/';const scholarshipUntil=Date.now()+timeout;
      while(!iframe.contentDocument?.querySelector('[data-app="Scholarship"]')&&Date.now()<scholarshipUntil)await new Promise(r=>setTimeout(r,80));
      const scholarshipButton=iframe.contentDocument.querySelector('[data-app="Scholarship"]');
      const existingNav=iframe.contentDocument.querySelector('#root nav');
      if(!scholarshipButton)throw Error('Scholarship Trust card missing');
      scholarshipButton.click();await new Promise(r=>setTimeout(r,40));scholarshipButton.click();
      const opened=Date.now()+timeout;
      while(!iframe.contentDocument?.querySelector('[data-testid="scholarship-document"]')?.contentDocument?.querySelector('#worksheet')&&Date.now()<opened)await new Promise(r=>setTimeout(r,80));
      const outer=iframe.contentDocument,inner=outer.querySelector('[data-testid="scholarship-document"]'),sd=inner?.contentDocument,sw=inner?.contentWindow,sf=sd?.querySelector('#worksheet');
      if(!sf||outer.location.pathname!=='/scholarship/'||outer.querySelector('#root nav')!==existingNav||!sd.body.textContent.includes('Applications Not Yet Open')||sd.documentElement.scrollWidth>inner.clientWidth+2)throw Error('Scholarship page or responsive layout failed at '+viewport);
      if(inner.getBoundingClientRect().top<outer.querySelector('#root nav').getBoundingClientRect().bottom+10)throw Error('Scholarship begins beneath fixed header at '+viewport);
      const opening=sd.querySelector('#application-accordion');if(opening.open)throw Error('Application should be an accordion initially closed');opening.open=true;
      if(!sd.querySelector('#founder .top-accordion')||[...sd.querySelectorAll('.top-accordion')].filter(d=>!d.open).length<2)throw Error('Administrative and guidance accordions missing or not closed');
      const waitFor=async(predicate,label)=>{const deadline=Date.now()+timeout;while(!predicate()&&Date.now()<deadline)await new Promise(r=>setTimeout(r,60));if(!predicate())throw Error(label);};
      const inputChange=(el,value)=>{el.value=value;el.dispatchEvent(new sw.Event('input',{bubbles:true}));};
      const chooseCountry=async(field,code,q)=>{
        field.querySelector('[data-country-picker]').open=true;
        const search=field.querySelector('[data-search]');inputChange(search,q);
        const match=()=>[...field.querySelectorAll('[data-country-list] button')].find(b=>b.querySelector('small')?.textContent===code);
        await waitFor(match,'Country picker missing '+code);match().click();
        if(field.querySelector('[data-country-code]').value!==code)throw Error('Country selected incorrectly');
      };
      const residence=sd.querySelector('[data-country=residence]'),study=sd.querySelector('[data-country=study]');
      await waitFor(()=>residence.querySelectorAll('[data-country-list] button').length>200,'Global country directory failed');
      const styles=el=>sw.getComputedStyle(el),equalSpace=el=>{const c=styles(el);return ['paddingTop','paddingRight','paddingBottom','paddingLeft'].every(k=>c[k]==='16px');};
      const compactElements=[...sd.querySelectorAll('header,section,.card,.notice,.application-step>summary,.step-content,.budget-summary,.verification-checklist')];
      if(compactElements.some(el=>!equalSpace(el)))throw Error('Nonuniform Scholarship inset '+compactElements.filter(el=>!equalSpace(el)).map(el=>el.className||el.tagName).join(','));
      if(outer.defaultView.getComputedStyle(outer.documentElement).scrollbarWidth!=='none'||styles(sd.documentElement).scrollbarWidth!=='none')throw Error('Scholarship scrollbar chrome not hidden');
      if(sf.querySelector('[name="Adult eligibility acknowledged"]')||!sd.body.textContent.includes('18 or older'))throw Error('Age confirmation was not removed independently of published eligibility');
      const rowsProof=[];
      for(const [index,expected] of [[0,5],[1,11],[2,6],[3,8]]){
        const cells=[...sf.querySelectorAll('.application-step')[index].querySelector('.field-grid').children];if(cells.length!==expected)throw Error('Applicant field count '+index+': '+cells.length);
        const rows=[];
        for(const cell of cells){
          const label=cell.querySelector(':scope>.field-label'),control=cell.querySelector(':scope>input:not([type=hidden]),:scope>select,:scope>.picker,:scope>.money-input');
          if(!label||!control||!label.title||styles(label).whiteSpace!=='nowrap'||label.scrollHeight>label.clientHeight+1)throw Error('Wrapped or inaccessible field label '+label?.textContent);
          const a=label.getBoundingClientRect(),b=control.getBoundingClientRect();
          if(Math.abs(a.height-18)>1||Math.abs(b.height-36)>1||Math.abs(b.top-a.bottom-4)>1)throw Error('Unequal applicant field heights '+JSON.stringify({label:label.textContent,a:a.toJSON(),b:b.toJSON()}));
          let row=rows.find(r=>Math.abs(r.top-a.top)<1);if(!row){row={top:a.top,controlTop:b.top,bottom:b.bottom,count:0};rows.push(row);}if(Math.abs(row.controlTop-b.top)>1||Math.abs(row.bottom-b.bottom)>1)throw Error('Applicant row controls out of alignment');row.count++;
        }
        rowsProof.push(rows.map(r=>r.count));
      }
      if(viewport===1629&&JSON.stringify(rowsProof)!==JSON.stringify([[5],[5,5,1],[3,3],[4,4]]))throw Error('Annotated 1629px desktop grid arrangement '+JSON.stringify(rowsProof));
      if(![...sf.elements['Education status'].options].some(o=>o.textContent==='Graduate Applying to Further Study'&&o.value==='Graduate applying to further study'))throw Error('Title Case display must preserve original persisted option value');
      if(sf.elements['Start date'].placeholder!=='YYYY-MM-DD'||sf.elements['Start date'].closest('label').querySelector('.field-label').textContent!=='Start Date')throw Error('Date hint should be inside the field');
      await waitFor(()=>Math.abs(inner.clientHeight-sd.querySelector('main').getBoundingClientRect().bottom-4)<=4,'Expanded application before overlay');
      const beforeHeight=inner.clientHeight,mainHeight=sd.querySelector('main').getBoundingClientRect().height,nextBefore=sf.querySelectorAll('.application-step')[1].getBoundingClientRect().top-sd.querySelector('main').getBoundingClientRect().top;
      const picker=residence.querySelector('.picker'),trigger=picker.querySelector('summary');
      trigger.scrollIntoView({block:'center',behavior:'instant'});trigger.click();
      await waitFor(()=>picker.open&&picker.dataset.pickerPlacement,'Overlay did not open');
      const panel=picker.querySelector('.picker-body'),panelRect=panel.getBoundingClientRect();
      const nextAfter=sf.querySelectorAll('.application-step')[1].getBoundingClientRect().top-sd.querySelector('main').getBoundingClientRect().top;const overlayProof={viewport,position:styles(panel).position,panelLeft:panelRect.left,panelRight:panelRect.right,frameWidth:inner.clientWidth,beforeHeight,afterHeight:inner.clientHeight,mainHeight,afterMainHeight:sd.querySelector('main').getBoundingClientRect().height,nextBefore,nextAfter};if(overlayProof.position!=='absolute'||panelRect.left<-1||panelRect.right>inner.clientWidth+1||inner.clientHeight!==beforeHeight||Math.abs(overlayProof.afterMainHeight-mainHeight)>1||Math.abs(nextAfter-nextBefore)>1)throw Error('Opening directory pushed or clipped page '+JSON.stringify(overlayProof));
      trigger.dispatchEvent(new sw.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));if(picker.open)throw Error('Escape did not close overlay');
      // The smoke fixture is an offscreen, opacity-zero nested iframe. Assert the focus request here; the actual foreground CDP qualification verifies focus.
      const searchField=residence.querySelector('[data-search]'),realFocus=searchField.focus.bind(searchField);let focusRequested=false;searchField.focus=(options)=>{focusRequested=true;realFocus(options)};
      trigger.dispatchEvent(new sw.KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}));await waitFor(()=>picker.open&&focusRequested,'Keyboard directory search entry failed');delete searchField.focus;
      sd.querySelector('#mission h2').dispatchEvent(new sw.MouseEvent('click',{bubbles:true}));if(picker.open)throw Error('Outside click did not close overlay');
      const currencyPicker=sd.querySelector('#currency-picker'),cs=currencyPicker.querySelector('summary'),fr=inner.getBoundingClientRect(),cb=cs.getBoundingClientRect();
      outer.defaultView.scrollTo({top:Math.max(0,outer.defaultView.scrollY+fr.top+cb.bottom-outer.defaultView.innerHeight+35),behavior:'instant'});
      cs.click();await waitFor(()=>currencyPicker.open&&currencyPicker.dataset.pickerPlacement,'Currency overlay did not open');
      const pos=cs.getBoundingClientRect(),frameRect=inner.getBoundingClientRect(),below=outer.defaultView.innerHeight-(frameRect.top+pos.bottom);
      if(below<100&&currencyPicker.dataset.pickerPlacement!=='above')throw Error('Dropdown did not flip above constrained viewport');
      const over=currencyPicker.querySelector('.picker-body').getBoundingClientRect();if(over.left<-1||over.right>inner.clientWidth+1||inner.clientHeight!==beforeHeight)throw Error('Flipped overlay clipped or extended iframe');
      cs.click();
      console.log('ALIGNED APPLICANT ROWS',viewport,JSON.stringify(rowsProof),'overlay fixed height, keyboard/search/outside, responsive flip');

      residence.querySelector('.picker>summary').scrollIntoView({block:'center',behavior:'instant'});residence.querySelector('[data-country-picker]').open=true;
      const countryList=residence.querySelector('[data-country-list]');
      await waitFor(()=>countryList.scrollHeight>countryList.clientHeight,'Country list is not scrollable');
      if(styles(countryList).scrollbarWidth!=='none'||styles(countryList).overflowY!=='auto'||!equalSpace(residence.querySelector('.picker-body'))||!['paddingTop','paddingRight','paddingBottom','paddingLeft'].every(k=>styles(residence.querySelector('.picker>summary'))[k]==='8px'))throw Error('Country list compact scrollbar/padding failed');
      countryList.scrollTop=200;if(countryList.scrollTop<100)throw Error('Hidden country list scrollbar prevented scrolling');
      countryList.scrollTop=0;
      await waitFor(()=>Math.abs(inner.clientHeight-sd.querySelector('main').getBoundingClientRect().bottom-4)<=4,'Scholarship expanded iframe did not resize to content');
      const scrollRoot=outer.scrollingElement;
      if(scrollRoot.scrollHeight<=scrollRoot.clientHeight)throw Error('Expanded Scholarship route has no scrolling range');
      outer.defaultView.scrollTo({top:300,behavior:'instant'});
      if(scrollRoot.scrollTop<100)throw Error('Scholarship page cannot scroll');
      outer.defaultView.scrollTo({top:0,behavior:'instant'});

      residence.querySelector('[data-country-picker]').open=true;
      residence.querySelector('[data-sort=geo]').click();
      if(residence.querySelectorAll('[data-country-list] details').length<6)throw Error('Continent grouping failed');
      inputChange(residence.querySelector('[data-search]'),'United States');await waitFor(()=>residence.querySelector('[data-country-list] details[open]'),'Continent search did not expand');
      await chooseCountry(residence,'US','United States');
      residence.querySelector('[data-sort=az]').click();
      await chooseCountry(study,'US','United States');
      const school=sd.querySelector('#institution-picker'),schoolSearch=sd.querySelector('#institution-search');school.open=true;inputChange(schoolSearch,'Harvard');
      await waitFor(()=>[...sd.querySelectorAll('#institution-results button')].some(b=>b.textContent.includes('Harvard')),'US university search unavailable');
      [...sd.querySelectorAll('#institution-results button')].find(b=>b.textContent.includes('Harvard')).click();
      if(!sd.querySelector('#institution-id').value.startsWith('https://ror.org/'))throw Error('Institution stable ROR ID missing');
      if(sd.querySelector('#institution-selected').title!==sd.querySelector('#institution-selected').textContent||sd.querySelector('#institution-picker [data-picker-full]').textContent!==sd.querySelector('#institution-selected').textContent)throw Error('Selected institution full name is not accessible');
      await chooseCountry(study,'ID','Indonesia');
      if(sd.querySelector('#institution-id').value||sd.querySelector('#institution-value').value)throw Error('Institution failed to reset after country change');
      school.open=true;inputChange(schoolSearch,'Indonesia');await waitFor(()=>sd.querySelector('#institution-results button'),'Indonesia university search unavailable');
      sd.querySelector('#institution-manual').click();inputChange(sd.querySelector('#institution-manual-name'),'Independent Institution Fixture');
      if(sd.querySelector('#institution-value').value!=='Independent Institution Fixture')throw Error('Manual university fallback failed');
      await chooseCountry(study,'GB','United Kingdom');school.open=true;inputChange(schoolSearch,'Oxford');
      await waitFor(()=>sd.querySelector('#institution-results button'),'UK university search unavailable');sd.querySelector('#institution-results button').click();
      const currency=sd.querySelector('#currency-picker');currency.open=true;inputChange(sd.querySelector('#currency-search'),'USD');
      await waitFor(()=>[...sd.querySelectorAll('#currency-results button')].some(b=>b.textContent.startsWith('USD')),'USD currency unavailable');
      [...sd.querySelectorAll('#currency-results button')].find(b=>b.textContent.startsWith('USD')).click();
      if(sd.querySelector('#currency-value').value!=='USD'||!sd.querySelector('[data-currency-prefix]').textContent.includes('USD'))throw Error('Currency prefix failed');
      for(const el of sf.querySelectorAll('input[name],textarea[name],select[name]')){
        if(el.type==='hidden'||el.type==='search'||el.dataset.money!==undefined||el.closest('[hidden]'))continue;
        if(el.type==='checkbox')el.checked=true;else if(el.name==='Start date'||el.name==='Completion date')el.value=el.name==='Start date'?'2027-09-01':'2030-06-30';else if(el.type==='email')el.value='example@example.invalid';else if(el.type==='url')el.value='';else if(el.tagName==='SELECT')el.selectedIndex=1;else el.value='Synthetic fixture';
      }
      const amounts=[...sf.querySelectorAll('[data-money]')];for(const a of amounts)inputChange(a,'0');inputChange(amounts[0],'1,000.25');inputChange(amounts[5],'100.00');inputChange(amounts[7],'901.00');
      let exported=null; const oldURL=sw.URL.createObjectURL;sw.URL.createObjectURL=blob=>{exported=blob;return oldURL.call(sw.URL,blob)};
      sw.HTMLAnchorElement.prototype.click=function(){};sd.querySelector('#export').click();if(exported)throw Error('Over-need scholarship amount was not blocked');
      inputChange(amounts[7],'-1');sd.querySelector('#export').click();if(exported)throw Error('Negative scholarship amount was not blocked');
      inputChange(amounts[7],'500.00');sd.querySelector('#export').click();
      const draft=exported&&JSON.parse(await exported.text());if(!draft||Object.hasOwn(draft.answers,'Adult eligibility acknowledged')||!draft.answers['Applicant name']||draft.budget.unfundedNeed!=='900.25'||draft.budget.requested!=='500.00'||!sd.querySelector('#status').textContent.includes('No information sent'))throw Error('Local-only export or exact budget validation failed');
      // Confirm ISO minor-unit formatting beyond USD and no amount approximation.
      currency.open=true;inputChange(sd.querySelector('#currency-search'),'JPY');await waitFor(()=>[...sd.querySelectorAll('#currency-results button')].some(b=>b.textContent.startsWith('JPY')),'JPY currency unavailable');
      [...sd.querySelectorAll('#currency-results button')].find(b=>b.textContent.startsWith('JPY')).click();exported=null;inputChange(amounts[0],'1,000.25');sd.querySelector('#export').click();if(exported)throw Error('JPY fractional amount not rejected');
      sf.reset();if(sf.querySelector('input').value)throw Error('Scholarship clear failed');
      const founder=sd.querySelector('#founder .top-accordion');founder.open=true;const cycle=sd.querySelector('#cycle-config');cycle.closest('details').open=true;
      for(const field of cycle.querySelectorAll('input[name],textarea[name]')){if(field.type==='checkbox')field.checked=true;else if(field.type==='date')field.value=field.name==='Opening date'?'2027-03-01':'2027-04-01';else if(field.name==='Budget currency')field.value='USD';else if(field.name==='Total budget')field.value='10000';else if(field.name==='Award cap')field.value='1000';else if(field.type==='number')field.value='10';else field.value='Synthetic fixture';}
      exported=null;sd.querySelector('#export-cycle').click();const cycleDraft=exported&&JSON.parse(await exported.text());if(!cycleDraft?.status.includes('NOT APPROVED OR OPEN')||cycleDraft.checks.secureIntake!=='Outstanding')throw Error('Founder local cycle draft failed');
      founder.open=false;
      const resources=sw.performance.getEntriesByType('resource').map(e=>new URL(e.name)).filter(url=>/^https?:$/.test(url.protocol)).map(url=>url.pathname);if(resources.some(path=>!path.includes('/scholarship-data/')))throw Error('Unexpected remote request in local application: '+JSON.stringify(resources));
      const widthCheck=(d)=>{const region=d.querySelector('[data-site-content="80-percent"]');if(!region)throw Error('Missing shared width');const r=region.getBoundingClientRect(),w=d.body.clientWidth,viewportClient=d.documentElement.clientWidth,nav=d.querySelector('#root nav'),first=region.firstElementChild;if(nav&&first&&first.getBoundingClientRect().top+d.defaultView.scrollY<nav.getBoundingClientRect().bottom+10)throw Error('Subpage begins beneath fixed header '+d.location.pathname+' '+JSON.stringify({documentTop:first.getBoundingClientRect().top+d.defaultView.scrollY,header:nav.getBoundingClientRect().bottom,scroll:d.defaultView.scrollY}));if(viewportClient-w>4.1||w>viewportClient+1||Math.abs(r.width-w*.8)>1.1||Math.abs(r.left-w*.1)>1.1||Math.abs(w-r.right-w*.1)>1.1||d.documentElement.scrollWidth>viewportClient+2)throw Error('Incorrect 80% page geometry '+JSON.stringify({width:r.width,left:r.left,right:r.right,w,viewportClient,path:d.location.pathname}));};
      widthCheck(outer);
      const heightDeadline=Date.now()+timeout;
      while(inner.clientHeight<sd.querySelector('main').getBoundingClientRect().bottom-1&&Date.now()<heightDeadline)await new Promise(r=>setTimeout(r,80));
      if(inner.clientHeight<sd.querySelector('main').getBoundingClientRect().bottom-1)throw Error('Scholarship embedded document height clipped');
      iframe.contentWindow.history.back();const backDeadline=Date.now()+timeout;
      while(!iframe.contentDocument?.querySelector('[data-testid="trust-page"]')&&Date.now()<backDeadline)await new Promise(r=>setTimeout(r,80));
      if(iframe.contentDocument.querySelector('#root nav')!==existingNav)throw Error('Back replaced or lost shared header');
      for(const entry of ['','trust/','projects/','subsidiaries/','crypto/','games/']){
        iframe.src='/'+entry;const navDeadline=Date.now()+timeout;
        while((iframe.contentDocument?.location.pathname!=='/'+entry||!iframe.contentDocument?.querySelector('#root nav'))&&Date.now()<navDeadline)await new Promise(r=>setTimeout(r,80));
        const nd=iframe.contentDocument,nav=nd.querySelector('#root nav');if(!nav)throw Error('Missing main header: '+entry);
        if(viewport<768){nav.querySelector('button[aria-label="Open navigation menu"]').click();await new Promise(r=>setTimeout(r,30));}
        if([...nav.querySelectorAll('a')].some(a=>a.getAttribute('href')?.includes('scholarship')||a.textContent.trim()==='Scholarship'))throw Error('Scholarship unexpectedly present in main header: '+entry+' '+viewport);
        if(entry)widthCheck(nd);
        if(entry==='subsidiaries/'){
          const deadline=Date.now()+timeout;while(!nd.querySelector('[data-app="Scholarship"]')&&Date.now()<deadline)await new Promise(r=>setTimeout(r,60));const btn=nd.querySelector('[data-app="Scholarship"]');if(!btn)throw Error('Subsidiaries Scholarship card missing');btn.click();await new Promise(r=>setTimeout(r,40));btn.click();while(!nd.querySelector('[data-testid="scholarship-document"]')&&Date.now()<deadline)await new Promise(r=>setTimeout(r,60));if(nd.querySelector('#root nav')!==nav||nd.location.pathname!=='/scholarship/')throw Error('Subsidiaries did not expand Scholarship within its header');
        }
        if(entry==='projects/'){
          const ready=()=>[...nd.querySelectorAll('#root a')].some(a=>a.href.endsWith('/scholarship/')&&a.textContent.includes('Scholarship'));
          while(!ready()&&Date.now()<navDeadline)await new Promise(r=>setTimeout(r,80));
          if(!ready())throw Error('Projects Scholarship card missing');
          const link=[...nd.querySelectorAll('#root a')].find(a=>a.href.endsWith('/scholarship/')&&a.textContent.includes('Scholarship'));link.click();const end=Date.now()+timeout;while(!nd.querySelector('[data-testid="scholarship-document"]')&&Date.now()<end)await new Promise(r=>setTimeout(r,60));if(nd.querySelector('#root nav')!==nav||nd.location.pathname!=='/scholarship/')throw Error('Projects did not open Scholarship under existing header');
        }
      }

      // Fresh same-origin contexts exercise real device-local persistence,
      // not a test storage surrogate or the founder configuration form.
      const makeDraftFrame=async(existing)=>{const f=existing||document.createElement('iframe'),before=f.contentDocument;if(!existing){f.style.cssText='position:absolute;top:10000px;width:'+viewport+'px;height:1200px;border:0';document.body.append(f);}f.src='/scholarship/';await waitFor(()=>f.contentDocument!==before&&f.contentDocument?.querySelector('[data-testid="scholarship-document"]')?.contentDocument?.querySelector('#worksheet'),'Draft re-open failed');const inner=f.contentDocument.querySelector('[data-testid="scholarship-document"]'),d=inner.contentDocument;await waitFor(()=>!d.querySelector('#data-provenance').textContent.includes('Loading'),'Draft directory not loaded');return {f,inner,d,form:d.querySelector('#worksheet')};};
      const type=(d,e,v)=>{e.value=v;e.dispatchEvent(new d.defaultView.Event('input',{bubbles:true}));};
      const change=(d,e)=>e.dispatchEvent(new d.defaultView.Event('change',{bubbles:true}));
      const a=await makeDraftFrame();a.form.reset();a.d.querySelector('#application-accordion').open=true;
      const ac=a.d.querySelector('[data-country=residence]'),astudy=a.d.querySelector('[data-country=study]');
      ac.querySelector('[data-sort=geo]').click();ac.querySelector('[data-manual-country]').click();type(a.d,ac.querySelector('[data-manual-country-name]'),'Fixture Territory');
      astudy.querySelector('[data-country-picker]').open=true;type(a.d,astudy.querySelector('[data-search]'),'United Kingdom');await waitFor(()=>[...astudy.querySelectorAll('[data-country-list] button')].find(b=>b.querySelector('small')?.textContent==='GB'),'Draft study country');[...astudy.querySelectorAll('[data-country-list] button')].find(b=>b.querySelector('small')?.textContent==='GB').click();
      a.d.querySelector('#institution-picker').open=true;type(a.d,a.d.querySelector('#institution-search'),'Oxford');await waitFor(()=>a.d.querySelector('#institution-results button'),'Draft institution');a.d.querySelector('#institution-results button').click();const savedInstitution=a.d.querySelector('#institution-id').value;
      a.d.querySelector('#currency-picker').open=true;type(a.d,a.d.querySelector('#currency-search'),'USD');await waitFor(()=>[...a.d.querySelectorAll('#currency-results button')].find(b=>b.textContent.startsWith('USD')),'Draft currency');[...a.d.querySelectorAll('#currency-results button')].find(b=>b.textContent.startsWith('USD')).click();
      type(a.d,a.form.elements['Applicant name'],'Fixture X');type(a.d,a.form.elements['Applicant name'],'Fixture ');
      type(a.d,a.form.elements['Contact email'],'incomplete@');type(a.d,a.form.elements['Start date'],'2027-0');type(a.d,a.form.elements['Tuition'],'12.');type(a.d,a.form.elements['Purpose essay'],'line one\nline tw');
      a.form.elements['Reference consent'].checked=true;change(a.d,a.form.elements['Reference consent']);
      a.form.elements['Education status'].selectedIndex=2;change(a.d,a.form.elements['Education status']);
      a.form.querySelectorAll('.application-step')[2].open=false;await new Promise(r=>setTimeout(r,60));

      // Recreate the exact previously released local draft schema by
      // adding its single removed age checkbox at the original position.
      const storage=a.d.defaultView.localStorage,draftKey='somniel-scholarship-local-draft-v1',oldDraft=JSON.parse(storage.getItem(draftKey));
      const keys=oldDraft.signature.split('|'),oldIndex=keys.findIndex(k=>k==='SELECT:select-one:Education status:')+1;if(oldIndex<=0)throw Error('Prior draft migration fixture could not locate education control');
      keys.splice(oldIndex,0,'INPUT:checkbox:Adult eligibility acknowledged:');oldDraft.signature=keys.join('|');oldDraft.fields.splice(oldIndex,0,true);storage.setItem(draftKey,JSON.stringify(oldDraft));
      let b=await makeDraftFrame();
      const migrated=JSON.parse(b.d.defaultView.localStorage.getItem(draftKey));
      if(migrated.signature.includes('Adult eligibility acknowledged')||migrated.fields.length!==oldDraft.fields.length-1||b.form.elements['Adult eligibility acknowledged'])throw Error('Removed age checkbox resurrected or old draft migration discarded other values');

      if(b.form.elements['Applicant name'].value!=='Fixture '||b.form.elements['Contact email'].value!=='incomplete@'||b.form.elements['Start date'].value!=='2027-0'||b.form.elements['Tuition'].value!=='12.'||b.form.elements['Purpose essay'].value!=='line one\nline tw'||!b.form.elements['Reference consent'].checked||b.form.elements['Education status'].selectedIndex!==2||b.form.querySelectorAll('.application-step')[2].open||!b.d.querySelector('#application-accordion').open||b.d.querySelector('[data-country=residence] [data-sort=geo]').getAttribute('aria-pressed')!=='true'||b.d.querySelector('[data-country=residence] [data-manual-country-name]').value!=='Fixture Territory'||b.d.querySelector('[data-country=study] [data-country-code]').value!=='GB'||b.d.querySelector('#institution-id').value!==savedInstitution||b.d.querySelector('#currency-value').value!=='USD')throw Error('Exact partial local draft, checkbox, selection or accordion restoration failed');
      // Explicit last-character deletion and manual institution state survive
      // a genuine route replacement and a newly opened iframe.
      type(b.d,b.form.elements['Applicant name'],'');
      b.d.querySelector('#institution-picker').open=true;b.d.querySelector('#institution-manual').click();type(b.d,b.d.querySelector('#institution-manual-name'),'Fixture Manual Institute');type(b.d,b.form.elements['Manual Institution City'],'Fixture City');
      const oldDoc=b.f.contentDocument;b.f.src='/projects/';await waitFor(()=>b.f.contentDocument!==oldDoc&&b.f.contentDocument?.location.pathname==='/projects/','Draft navigation away');
      b=await makeDraftFrame(b.f);
      if(b.form.elements['Applicant name'].value!==''||b.d.querySelector('#institution-manual-fields').hidden||b.d.querySelector('#institution-manual-name').value!=='Fixture Manual Institute'||b.form.elements['Manual Institution City'].value!=='Fixture City'||b.d.querySelector('#institution-id').value!=='')throw Error('Manual institution and deleted text did not survive navigation '+JSON.stringify({name:b.form.elements['Applicant name'].value,hidden:b.d.querySelector('#institution-manual-fields').hidden,manual:b.d.querySelector('#institution-manual-name').value,city:b.form.elements['Manual Institution City'].value,ror:b.d.querySelector('#institution-id').value,status:b.d.querySelector('#draft-storage-status').textContent}));
      b.form.reset();
      type(a.d,a.form.elements['Applicant name'],'Old tab must not revive');
      b=await makeDraftFrame(b.f);
      if(b.form.elements['Applicant name'].value||b.form.elements['Contact email'].value||b.form.elements['Reference consent'].checked||b.d.querySelector('#institution-value').value||b.d.querySelector('#currency-value').value||b.d.querySelector('#application-accordion').open)throw Error('Cleared draft resurrected on reload from stale tab');
      if(viewport===320){
        const disabled=document.createElement('iframe');disabled.style.cssText='position:absolute;top:10000px;width:320px;height:1100px';disabled.setAttribute('sandbox','allow-scripts allow-same-origin');disabled.setAttribute('data-scholarship-storage','device-local');document.body.append(disabled);
        disabled.srcdoc=b.inner.srcdoc.replace('<script>','<script>Object.defineProperty(Storage.prototype,"getItem",{value(){throw Error("Storage disabled for test")}});Object.defineProperty(Storage.prototype,"setItem",{value(){throw Error("Storage disabled for test")}});');
        await waitFor(()=>disabled.contentDocument?.querySelector('#draft-storage-status')?.textContent.includes('unavailable'),'Storage unavailable notice');const bd=disabled.contentDocument;type(bd,bd.querySelector('#worksheet').elements['Applicant name'],'Local unsaved test');if(!bd.querySelector('#draft-storage-status').textContent.includes('unavailable'))throw Error('Storage failure not explained');disabled.remove();
      }
      a.f.remove();b.f.remove();
      console.log('PERSISTENCE PASS',viewport,'exact invalid/partial values, deleted value, geographic mode, local country and institution, checkboxes/selects, accordions, stale-tab clear, navigation');
      results.push({scholarship:'responsive local draft export and reset, no top nav on four core routes, Projects card retained',viewport});
      results.push({ trust: 'draft status, timeline, structure, distributions, four accordions, legal references, no clipping and navigation', viewport, alignedRows });
      iframe.remove();
    }
    // Mount the exact backend settings component in a local test-only shell, without credentials or changing auth.
    const styleFrame=document.createElement('iframe');styleFrame.style.cssText='position:absolute;top:10000px;width:320px;height:1200px';document.body.append(styleFrame);
    for(const preference of ['stitched','somniel']){
      styleFrame.src='/__verify-icon-settings.html';const settingsUntil=Date.now()+timeout;
      while(!styleFrame.contentDocument?.querySelector('[data-icon-style="'+preference+'"]')&&Date.now()<settingsUntil)await new Promise(r=>setTimeout(r,50));
      const settings=styleFrame.contentDocument,button=settings.querySelector('[data-icon-style="'+preference+'"]');if(!button)throw Error('Actual Settings control missing');button.click();await new Promise(r=>setTimeout(r,40));
      if(button.getAttribute('aria-pressed')!=='true'||localStorage.getItem('somniel-icon-style')!==preference)throw Error('Actual Settings selection failed');
      for(const route of ['trust/','subsidiaries/','projects/']){
        styleFrame.src='/'+route;const until=Date.now()+timeout;
        while(Date.now()<until){const d=styleFrame.contentDocument;if(d?.location.pathname==='/'+route&&d.querySelector('#root '+(route==='projects/'?'[data-portfolio-icon]':'button[data-design]')))break;await new Promise(r=>setTimeout(r,80));}
        const d=styleFrame.contentDocument, nodes=route==='projects/'?[...d.querySelectorAll('[data-portfolio-icon]')]:[...d.querySelectorAll('button[data-design] img')];
        if(!nodes.length||nodes.some(i=>decodeURIComponent(i.src).includes('somniel-enamel')!==(preference==='somniel')))throw Error('Icon preference failed after reload: '+preference+' '+route);
        if(localStorage.getItem('somniel-icon-style')!==preference)throw Error('Icon preference not preserved');
      }
    }
    styleFrame.remove();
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
const settingsFixture=await buildFixture({stdin:{contents:"import React from 'react';import {createRoot} from 'react-dom/client';import {ThemeProvider} from './src/context/ThemeContext';import {IconAppearanceSettings} from './src/components/layout/IconAppearanceSettings';createRoot(document.getElementById('root')).render(React.createElement(ThemeProvider,null,React.createElement(IconAppearanceSettings)));",resolveDir:process.cwd(),sourcefile:'verify-icon-settings.tsx',loader:'tsx'},bundle:true,write:false,platform:'browser',format:'iife',jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'}});
const settingsFixturePath=join(dist,'__verify-icon-settings.html');
const settingsFixtureJs=join(dist,'__verify-icon-settings.js');
const cssLinks=(await readFile(join(dist,'index.html'),'utf8')).match(/<link[^>]*rel="stylesheet"[^>]*>/g)||[];
await writeFile(settingsFixturePath,'<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">'+cssLinks.join('')+'</head><body><div id="root"></div><script src="/__verify-icon-settings.js"></script></body></html>');
await writeFile(settingsFixtureJs,settingsFixture.outputFiles[0].contents);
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
  await unlink(settingsFixturePath).catch(()=>{});
  await unlink(settingsFixtureJs).catch(()=>{});
  await rm(profile,{recursive:true,force:true,maxRetries:2}).catch(()=>{});
}
