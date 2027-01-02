import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { TRUST_OVERVIEW as trust } from '../src/data/trustOverview.mjs';
import { PORTFOLIO_ICONS, portfolioLink, portfolioSvg, portfolioDesignColor, portfolioDesignSvg } from '../src/data/trustPortfolioIcons.mjs';
import { DOCUMENT_CENTER as docCenter, TRUST_DOCUMENTS as docs } from '../src/data/trustDocuments.mjs';
import { PUBLIC_DEFAULTS, withPublishedLeadership } from '../src/data/publicFallback.mjs';
import { HOME_HERO, HOME_CHAPTERS, resolveHomeHero } from '../src/data/homeOverview.mjs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
const mode = process.argv[2];
if (!['pages','dreamhost'].includes(mode)) throw new Error('Mode required');
const prefix = mode === 'pages' ? '/Somniel/assets/' : '/assets/';
const brandBase=mode==='pages'?'/Somniel/':'/';
const crest=await readFile(join('dist','brand','somniel.png'));
assert.equal(crest.length,98098,'Original crest file size');
assert.equal(createHash('sha1').update('blob '+crest.length+'\0').update(crest).digest('hex'),'608d4e403daa28823705c35dc8146c9de1b25068','Published crest byte-identical to original Library attachment');
assert.equal(crest.readUInt32BE(16),829);assert.equal(crest.readUInt32BE(20),1201);assert.equal(crest[24],8);assert.equal(crest[25],6,'Original transparent RGBA crest');
const idats=[];for(let pos=8;pos<crest.length;){const len=crest.readUInt32BE(pos),type=crest.toString('ascii',pos+4,pos+8);if(type==='IDAT')idats.push(crest.subarray(pos+8,pos+8+len));pos+=12+len;}
const pixels=inflateSync(Buffer.concat(idats)),stride=829*4;assert.equal(pixels.length,(stride+1)*1201);
const paeth=(a,b,c)=>{const p=a+b-c,aa=Math.abs(p-a),bb=Math.abs(p-b),cc=Math.abs(p-c);return aa<=bb&&aa<=cc?a:bb<=cc?b:c;};
let previous=Buffer.alloc(stride),transparent=0,opaque=0,partial=0;
for(let y=0;y<1201;y++){const offset=y*(stride+1),filter=pixels[offset],row=Buffer.alloc(stride);assert.ok(filter<=4);for(let x=0;x<stride;x++){const a=x>=4?row[x-4]:0,b=previous[x],c=x>=4?previous[x-4]:0;row[x]=(pixels[offset+x+1]+[0,a,b,Math.floor((a+b)/2),paeth(a,b,c)][filter])&255;if(x%4===3){if(row[x]===0)transparent++;else if(row[x]===255)opaque++;else partial++;}}previous=row;}
assert.ok(transparent>0&&opaque>0,'Crest must retain transparent background and visible gold artwork');console.log('CREST ORIGINAL ALPHA',JSON.stringify({transparent,opaque,partial}));

for(const route of ['','projects','subsidiaries','trust','crypto','games','scholarship']){
 const html=await readFile(join('dist',route,'index.html'),'utf8');
 const nav=html.match(/<nav>[\s\S]*?<\/nav>/)?.[0],footer=html.match(/<footer class="static-footer">[\s\S]*?<\/footer>/)?.[0];
 assert.ok(nav?.includes('src="'+brandBase+'brand/somniel.png"')&&footer?.includes('src="'+brandBase+'brand/somniel.png"')&&['Subsidiaries','Trust','Projects','Privacy','Terms','Cookies','All rights reserved.'].every(v=>footer.includes(v)),'Missing authentic brand/compact footer on '+route);
 assert.ok(!nav.includes('scholarship/'),'Scholarship top nav must remain absent');
 assert.ok(nav.includes('href="'+brandBase+'login/" aria-label="Account Login"'),'Account Login must appear in shared static header');
}

for(const route of ['login','auth-bridge','dashboard','dashboard/files','dashboard/settings','dashboard/administration','dashboard/employees','dashboard/contractor-projects','dashboard/payroll','dashboard/payscale','dashboard/cms','dashboard/roadmap','admin','admin/employees','admin/contractor-projects','admin/payroll','admin/payscale','admin/cms','admin/roadmap','admin/settings']){
  const html=await readFile(join('dist',route,'index.html'),'utf8');
  assert.ok(html.includes('<div id="root"></div>')&&!html.includes('<div id="somniel-static-shell"')&&!html.includes('Admin Control Center'),'Private route must contain only the client mount, never management data: '+route);
}
for (const [route,title] of [
  ['',HOME_HERO.title], ['projects','Future Initiatives'],
['subsidiaries','Subsidiary Businesses'],
  ['trust',trust.title],
  ['crypto','Crypto'], ['games','Games']
]) {
  const file = join('dist',route,'index.html');
  const html = await readFile(file,'utf8');
  if (!html.includes('<div id="somniel-static-shell"') || !html.includes(title) ||
    !html.includes(prefix) || !html.includes('id="root"')) {
    throw new Error('Broken pre-rendered page '+file);
  }
  const trustHref = (mode === 'pages' ? '/Somniel/' : '/') + 'trust/';
  assert.ok(html.includes('href="' + trustHref + '">Trust</a>'), 'Trust link missing in no-JS navigation');
  assert.ok(!html.match(/<nav>[\s\S]*?<\/nav>/)?.[0].includes('scholarship/'),'Scholarship should remain absent from main navigation');
  if (route === '') {
    assert.ok(html.includes('data-testid="somniel-home-logo" src="'+brandBase+'brand/somniel.png"'));
    assert.ok(html.includes('id="somniel-home-first-paint"'));
    assert.ok(html.includes(HOME_HERO.subtitle));
    assert.deepEqual(resolveHomeHero(PUBLIC_DEFAULTS.hero), HOME_HERO);
    assert.equal(resolveHomeHero({title:'Custom headline'}).title,'Custom headline');
    for (const chapter of HOME_CHAPTERS) {
      assert.ok(html.includes('class="home-chapter" href="'+brandBase+chapter.route+'/"'));
      assert.ok(html.includes(chapter.title) && html.includes(chapter.description));
    }
    assert.ok(!html.includes('Annual Revenue') && !html.includes('$250M+'));
  }
  if (route === 'trust') {
    const visibleCopy = [trust.headline, trust.introduction, trust.status, trust.draftDate, trust.statusDescription, trust.proposedInterest, trust.ownershipLabel, trust.ownershipNote, trust.conceptTitle, trust.concept, trust.valuesTitle, trust.timelineTitle, trust.structureTitle, trust.structureIntro, trust.transferLabel, trust.roleNote, trust.distributionTitle, trust.distributionIntro, trust.recipientTitle, trust.governanceTitle, trust.reviewTitle, trust.reviewIntro, trust.referencesTitle, trust.closing, trust.notice,
      ...[trust.values, trust.timeline, Object.values(trust.structure), trust.distribution, trust.recipients, trust.governance, trust.review].flat().flatMap(v => [v.title,v.description])];
    const escape = text => text.replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
    for (const text of ['Stewardship across Generations','Built for Generations.','Intended Holdings LLC Membership Interest','Three Defining Features','Legal Form','Current Stage','LLC Operations','Governance, Continuity & Accountability','Grantor and Irrevocable Trust Classifications','What is a dynasty trust?'])
      assert.ok(html.includes(escape(text)), 'Trust capitalization missing in static page: ' + text);
    assert.ok(html.includes('.trust-static .trust-static-hero .eyebrow{text-transform:none}'), 'Trust static eyebrow must preserve authored Title Case');
    for (const text of visibleCopy) assert.ok(html.includes(escape(text)), 'Trust overview missing in static page: ' + text);
    const v = trust.vanguard;
    const vanguardCopy = [trust.trustBranchTitle,v.branchTitle,v.status,v.owner.title,v.owner.label,v.owner.description,v.company.title,v.company.label,v.company.description,v.relationshipTitle,v.relationship,v.rolesTitle,v.rolesIntro,v.capabilitiesTitle,v.capabilitiesIntro,...v.capabilities,v.flowTitle,v.flowIntro,v.flowNote,v.readinessTitle,v.readinessIntro,v.safeguardsTitle,v.referencesTitle,...[v.roles,v.flow,v.readiness,v.safeguards].flat().flatMap(item=>[item.title,item.description])];
    assert.equal(docs.length,32); assert.equal(docCenter.groups.length,5); assert.equal(new Set(docs.map(d=>d.id)).size,32);
    assert.ok(html.includes(escape(docCenter.title))&&html.includes(escape(docCenter.status))&&html.includes(escape(docCenter.notice)));
    const docsBase=(mode==='pages'?'/Somniel/':'/')+'trust/documents/';
    const packet=await readFile(join('dist','trust','documents','complete-packet.html'),'utf8');
    assert.ok(packet.includes('Document Index')&&packet.includes(escape(docCenter.notice)));
    for(const d of docs){
      const file=await readFile(join('dist','trust','documents',d.id+'.html'),'utf8');
      assert.ok(html.includes(escape(d.title))&&html.includes('href="'+docsBase+d.id+'.html" download'));
      assert.ok(file.includes(escape(d.title))&&file.includes(escape(docCenter.status))&&file.includes('@media print')&&file.includes(escape(docCenter.notice)));
      assert.ok(packet.includes('href="#'+d.id+'"')&&packet.includes('id="'+d.id+'"'));
      for(const c of d.clauses)assert.ok(html.includes(escape(c))&&file.includes(escape(c))&&packet.includes(escape(c)), 'Draft content missing: '+d.id);
    }
    for(const ref of docCenter.references)assert.ok(html.includes('href="'+ref.href+'"')&&packet.includes('href="'+ref.href+'"'));
    const license=trust.softwareLicense;
    assert.equal(license.clauses.length,6); assert.equal(license.schedule.length,4); assert.equal(license.readiness.length,5);
    for(const text of [license.title,license.status,license.intro,license.scheduleTitle,license.readinessTitle,license.readinessIntro,license.referencesTitle,license.notice,...license.clauses.flatMap(c=>[c.title,c.summary,c.text]),...license.schedule.flatMap(c=>[c.title,c.description]),...license.readiness]) assert.ok(html.includes(escape(text)), 'Missing license draft content: '+text);
    for(const ref of license.references)assert.ok(html.includes('href="'+ref.href+'"'),'Missing official license source');
    const icons=Object.values(PORTFOLIO_ICONS);
    assert.equal(icons.length,26);assert.equal(new Set(icons.map(i=>i.color)).size,26);
    assert.deepEqual(icons.reduce((counts,i)=>({...counts,[i.kind]:(counts[i.kind]||0)+1}),{}),{app:20,coin:3,game:3});
    // Published PR87 byte hashes: 19 app icons and Wishless change, other games and coins remain unchanged.
    const previousPortfolioHashes={"minternet":"e6e051633a2625180b3d04b4aae83ab9542e1e65222372fdd800d50abb105261","somniel":"49b1758736e2a91d7eb26d493954d534adb15b5dd3cdffc41d8cd95334770893","somniel-login":"78a1adc41feff24831001a2356cb51eef6ffa26968087d8b5370244252924a3a","iris":"6dff2ad26d1830f14622717711bd68ab186a5c5c34a58c03f3354e87073fa4a1","confluence":"7358e4ccb0558366a644bd9266f7c393397fc79a555d68037c3469591440f971","metabolic":"fc3e153cc29a888542171a79280978e3ede657412479b7b26dbd33be38a8f1f1","proseu":"2035c3870db6cec1f0aef7b78739968814e9bd568d55eafea9c910e8a5bba43c","sdggold":"6ae90fd1b38353b89a14d97166225ad3fc64a39d26a8e9a6e7ae077a514226f1","plutrade":"a2d95c67bdf65676d8fdc375aeed685311f1014e263473e7129e49a03107fa01","somn-coin":"24c4b862414385d53b0d38b7a430e478001a8a18f2afad0c7e6666dd7fe1c131","pheme":"83545f97641397e5a5feb3eb565bb5b26cc226f48a23bef39aa600b575afc574","subversion":"9b2f03f4ecf98a03601ef184ee97737275c7e6bc897cd21e669a284505cc202a","marmaladeum":"31108a6f05964cf144e916d4881ac09101a08c87a566d9a71380e194d3a1c12c","calliopen":"36fc81dfc2738880f4032e2f3236b707a909e91423cb1438075bb7fae0d0baf1","deltos":"46d0461cc5c689d23cf064a52d7f5bf7002134e30a3fcdf84d42208a783b8154","mnemosyne":"554a867846101d3e4473f4ca2fb4d64a466659e43faf014d48d685cf7a7b1931","chatgptbackup":"06d483549a96f97c0b6c12fffd9394ea9f9fa627110dd5a6ffc5719342e84bd3","enumu":"d6b33e223385d7c259bc2ca7fb1c1dec1e79d1e7be5920ff10abea02660add21","axiom":"78f414c02291a9bf4df4ddc531a52ba8c40b0db3341e5858f36497c07a52c534","calypso":"697cbc890827f133df30712924fe9ffcc0dedf194846a5d3c7c396d48cef86a3","seneternal":"044ece7816ff7b454e84c6668c74cf3410386a1ad790ff8ae4fbfc58ab4fdfd0","starborn":"cb9aa6b926714a886796113dc418ff50a167aa9f238331a6ac5a37928294780a","wishless":"b543f772742d411cd88308cb53c6eacd41615e9143fbc34988af1405781313a8","amal-coin":"3cff88ba4e4fc5b583362156b6817ce4a272b24a09a266bef7228b274c81b0e2","cern-coin":"053e82fd192c97608522821b9f203f70eede1f5fcc11cf79ac66821e114ab2cb"};
    const revisedPortfolioHashes={"minternet":"1f082191aa52b9d3c38e102b9d5cd6ec89016ed1d4f53c29adc689801ba660a9","somniel":"898dabf718dcf1d89e5a3aded7c26209e13cb3920a178024b0611ab949e16a5f","somniel-login":"fa2cd8e3cc88e9e73ccbe42f0b7d65b38eeaa4109f485ca0ac4f6377b44a3582","iris":"0a17670fe0bb4e84fcd2921b8e5fddb8bb6cbfeb8ccd18112c57830097472ff5","confluence":"a19a3e8ca9510ca50153525168ba369ba8ca65c68a298c8072c2fe68ce3b06b8","metabolic":"240263ceb62760658c9f495011083badffce58db145fa47fdf70baf88a9ddf9d","proseu":"c3fd833ae096ea64dcdc1f981b770fa432e82d39d75985f876d9777996630366","sdggold":"e5cc44a5e22ec8706499ed91519cb855f872176d758529175f7f6c2cf5eb7a21","plutrade":"a85699ca61532f11bcc79f85e232106851731725011a036da5ede081d16e4e5c","somn-coin":"24c4b862414385d53b0d38b7a430e478001a8a18f2afad0c7e6666dd7fe1c131","pheme":"fc42cbb72074d07505e490d62117a8ee892297bc50648363a99eb5eb419306d1","subversion":"34503b3468ab588857ba1ffaac72c580d20d1fd948d9a7be6de619c257703503","marmaladeum":"e820082d1ab65d08410a7e7e985e447707bab701cd48c41090433ab0fc0007ef","calliopen":"4bc134080b559d2317d3bb46adca6030df5a715e7e995c23919aa68740d86ccc","deltos":"faa24be7d2af4c9f5464f61a205ba18d72eba7901df0b257706d2f4a458f9a66","mnemosyne":"903b030dfa620fe6c6ea80d576ebbd79575f7521d658f19c4bf4122e239901df","chatgptbackup":"5d4fe68ec4d9c42d63e695fe0e4ce1cf21b58f7b0029e929b3f8a01dfc154683","enumu":"da365d7683ae15a55bdf4c8b638d7cef07637bba621ce4474dfecdc9bbe8b266","axiom":"cd61a89712dff334b132a00ab29f8a3c7c93632ee5f60ac904528250eaa94307","calypso":"fe9f8486d7d8d97908f7e324c60505f20d585ccca1d3e61620adbf3cd3ef90c3","seneternal":"044ece7816ff7b454e84c6668c74cf3410386a1ad790ff8ae4fbfc58ab4fdfd0","starborn":"cb9aa6b926714a886796113dc418ff50a167aa9f238331a6ac5a37928294780a","wishless":"bc0602880639e1f726ef9f1ec96d7e784b195dc56eedb1d1aaa2b50b3985680c","amal-coin":"3cff88ba4e4fc5b583362156b6817ce4a272b24a09a266bef7228b274c81b0e2","cern-coin":"053e82fd192c97608522821b9f203f70eede1f5fcc11cf79ac66821e114ab2cb"};
    for(const icon of icons){
      const image=await readFile(join('dist','trust','portfolio-icons',icon.slug+'.svg'),'utf8');
      const enamel=await readFile(join('dist','trust','portfolio-icons','enamel',icon.slug+'.svg'),'utf8');assert.equal(enamel,portfolioDesignSvg(icon));assert.notEqual(enamel,image);assert.ok(enamel.includes('data-design="somniel-enamel"'));
      assert.equal(image,portfolioSvg(icon));assert.ok(image.includes(icon.color)&&image.includes('<svg'));
      const digest=createHash('sha256').update(image).digest('hex');if(icon.slug!=='scholarship')assert.equal(digest,revisedPortfolioHashes[icon.slug]);
      if(icon.kind==='app'){assert.notEqual(digest,previousPortfolioHashes[icon.slug]);assert.ok(image.includes('quilted-embroidered-patch')&&image.includes('data-applique="filled-fabric"')&&image.includes('cream-woven')&&image.includes('applique-shadow')&&image.includes('cream-face'));}
      else if(icon.slug==='wishless'){assert.notEqual(digest,previousPortfolioHashes[icon.slug]);assert.ok(image.includes('<image')&&image.includes('data:image/jpeg;base64,'));}
      else assert.equal(digest,previousPortfolioHashes[icon.slug]);
      assert.ok(html.includes('style="background-color:'+portfolioDesignColor(icon)+'">'+escape(icon.name)));
      const luminance=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
      assert.ok((luminance(portfolioDesignColor(icon))+.05)/(luminance('#09090a')+.05)>=4.5,'Label contrast: '+icon.name);
      assert.ok(html.includes('href="'+portfolioLink(icon,mode==='pages'?'/Somniel/':'/')+'"'));
      if(icon.route===null){const detail=await readFile(join('dist','trust','portfolio',icon.slug,'index.html'),'utf8');assert.ok(detail.includes(escape(icon.name))&&detail.includes('Return to Trust Portfolio'));}
    }
    const wishlessSource=await readFile(join('public','thumbnails','wishless-original-06673c18.webp'));
    assert.equal(createHash('sha256').update(wishlessSource).digest('hex'),'06673c1872f52e43bce907728ccd2d4b18e7ce8055b48611862977c749af12e5');
    const cash=trust.cashflowChart;
    const portfolio=cash.portfolio;
    assert.equal(portfolio.groups.length,9); assert.equal(portfolio.groups.flatMap(g=>g.apps).length,26);
    for(const text of [portfolio.title,portfolio.intro,portfolio.note,portfolio.collectionTitle,portfolio.collection,portfolio.connector,...portfolio.groups.flatMap(g=>[g.name,...g.apps])]) assert.ok(html.includes(escape(text)), 'Missing portfolio content: '+text);
    for (const text of [cash.title,cash.intro,cash.licenseTitle,cash.license,cash.holdingsDistribution,cash.minorityDistribution,cash.veteranDistribution,cash.disclaimer,...[cash.holdingsSource,cash.vanguardSource,cash.holdings,cash.vanguard,cash.holdingsCosts,cash.vanguardCosts,cash.trust,cash.veteran,cash.administration,...cash.allocations].flatMap(n=>[n.title,n.description])]) assert.ok(html.includes(escape(text)), 'Missing cashflow text: '+text);
    const chart=trust.ownershipChart;
    for (const text of [chart.title,chart.trust.title,chart.trust.label,chart.trust.description,chart.holdingsEdge,chart.minorityEdge,chart.veteranEdge,chart.economicsTitle,chart.economics]) assert.ok(html.includes(escape(text)), 'Missing hierarchy text: '+text);
    assert.ok(!html.includes('Proposed 100% Direct Ownership'));
    for (const text of vanguardCopy) assert.ok(html.includes(escape(text)), 'Vanguard first paint missing: ' + text);
    for (const ref of [...trust.references,...v.references]) assert.ok(html.includes('href="' + ref.href + '"'), 'Missing official legal source: ' + ref.title);
    assert.ok(html.includes('Draft · Unsigned · Unfunded') && html.includes('has not transferred any interest'), 'Missing prominent draft disclosure');
    assert.ok(html.includes('<title>The Trust | Somniel</title>'));
    assert.ok(!html.includes('founders/'), 'Founders link must stay hidden');
  }
}
console.log('PASS '+mode+': six public routes have initial HTML, JS assets and a React mount.');

const namesAndRoles = roster => roster.map(({name, role}) => [name, role]);
const expected = [['Somniel Synchreaua', 'Founder'], ['[Trustee]', 'CEO']];
assert.deepEqual(namesAndRoles(PUBLIC_DEFAULTS.founders), expected);
assert.equal(PUBLIC_DEFAULTS.founders[1].photo, '');
assert.equal(PUBLIC_DEFAULTS.founders[1].bio, '');
const custom = {id:'other', name:'Other custom leader', role:'Advisor', photo:'custom-photo', bio:'custom bio'};
for (const name of ['Marcus Oniel', "Marcus O'Neil", 'Marcus O’Neil', 'Marcus D. Haynes']) {
  const legacy = {id:'1', name, role:'CEO & Founder', bio:'saved bio', photo:'saved photo'};
  const saved = [legacy, custom];
  const updated = withPublishedLeadership(saved);
  assert.deepEqual(namesAndRoles(updated), [expected[0], [custom.name,custom.role], expected[1]]);
  assert.equal(updated[0].bio, 'saved bio');
  assert.equal(updated[0].photo, 'saved photo');
  assert.equal(updated[1], custom);
  assert.deepEqual(withPublishedLeadership(updated), updated);
  assert.equal(saved[0].name, name);
}
const savedCEO={id:'leadership-ceo-existing',name:'[Trustee]',role:'C.E.O. [U.C.]',bio:'custom CEO bio',photo:'custom CEO photo'};
const existing=withPublishedLeadership([{...PUBLIC_DEFAULTS.founders[0]},savedCEO]);
assert.deepEqual(namesAndRoles(existing),expected);
assert.equal(existing[1].bio,'custom CEO bio');
assert.equal(existing[1].photo,'custom CEO photo');
assert.deepEqual(namesAndRoles(withPublishedLeadership([...PUBLIC_DEFAULTS.founders,savedCEO])),expected);
assert.equal(savedCEO.name,'[Trustee]');
assert.equal(savedCEO.role,'C.E.O. [U.C.]');
const currentCustomCEO={...savedCEO,name:'[Trustee]',role:'Chief Executive Officer (Independent Contractor)'};
const normalizedCurrent=withPublishedLeadership([{...PUBLIC_DEFAULTS.founders[0]},currentCustomCEO]);
assert.deepEqual(namesAndRoles(normalizedCurrent),expected);
assert.equal(normalizedCurrent[1].photo,'custom CEO photo');
assert.equal(normalizedCurrent[1].bio,'custom CEO bio');
assert.equal(currentCustomCEO.role,'Chief Executive Officer (Independent Contractor)');
console.log('PASS leadership: exact role/name, saved legacy hydration, no duplicates, custom entries retained, no input mutation.');

const scholarshipShell=await readFile(join('dist','scholarship','index.html'),'utf8');
assert.ok(scholarshipShell.includes('id="root"')&&scholarshipShell.includes('site-static-subpage')&&scholarshipShell.includes('srcdoc=')&&scholarshipShell.includes('>Trust</a>'));
const scholarship=scholarshipShell.replace(/&quot;/g,'"').replace(/&#39;|&#x27;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
assert.ok(scholarship.includes('Applications Not Yet Open')&&scholarship.includes("connect-src 'self'")&&scholarship.includes("form-action 'none'")&&scholarship.includes('Download Application Document')&&scholarship.includes('Scholarship Application')&&scholarship.includes('data-sort="geo"')&&scholarship.includes('data-sort="az"')&&scholarship.includes('institution-picker')&&scholarship.includes('Program Administration')&&scholarship.includes('Official Guidance')&&scholarship.includes('URL.createObjectURL')&&!scholarship.includes('type="file"'));
assert.ok(scholarship.includes('somniel-scholarship-local-draft-v1')&&scholarship.includes('draft-storage-status')&&scholarship.includes('Clear Form')&&scholarship.includes('this browser on this device')&&!scholarship.includes('Reloading clears entries'),'Closed Scholarship local draft privacy or clear contract missing');
const projects=await readFile(join('dist','projects','index.html'),'utf8');assert.ok(projects.includes('Scholarship')&&projects.includes('href="'+(mode==='pages'?'/Somniel/':'/')+'scholarship/"'));

const dataRoot=join('dist','scholarship-data');
const dataManifest=JSON.parse(await readFile(join(dataRoot,'manifest.json'),'utf8'));
assert.equal(dataManifest.ror.release,'v2.17');assert.equal(dataManifest.ror.published,'2026-12-14');assert.equal(dataManifest.ror.sha256,'7811484f69ecc2db94d1ecf2f74a7a6e82d0103722295c36094cda9c996392e8');assert.equal(dataManifest.institutionCount,31566);assert.equal(dataManifest.countryCount,250);assert.equal(dataManifest.currencyCount,165);
const countries=JSON.parse(await readFile(join(dataRoot,'countries.json'),'utf8')),currencies=JSON.parse(await readFile(join(dataRoot,'currencies.json'),'utf8'));assert.equal(new Set(countries.map(c=>c.code)).size,250);assert.equal(new Set(currencies.map(c=>c.code)).size,165);assert.ok(countries.every(c=>/^[A-Z]{2}$/.test(c.code)&&c.name&&c.continent));assert.ok(currencies.some(c=>c.code==='USD'&&c.minorUnits===2));
const uniqueInstitutions=new Set();
for(const [name,hash] of Object.entries(dataManifest.files)){const bytes=await readFile(join(dataRoot,name));assert.equal(createHash('sha256').update(bytes).digest('hex'),hash,name+' hash mismatch');if(name.startsWith('institutions/'))for(const institution of JSON.parse(bytes.toString('utf8'))){assert.ok(institution.id.startsWith('https://ror.org/')&&institution.name);uniqueInstitutions.add(institution.id);}}
assert.equal(uniqueInstitutions.size,31566);assert.ok(dataManifest.countsByCountry.US>1000&&dataManifest.countsByCountry.ID>100&&dataManifest.countsByCountry.GB>100);
console.log('PASS global scholarship reference data: '+dataManifest.institutionCount+' distinct active education ROR records, '+countries.length+' geographic areas, '+currencies.length+' currency codes; all file hashes verified.');
