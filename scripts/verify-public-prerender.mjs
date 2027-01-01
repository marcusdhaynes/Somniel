import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { TRUST_OVERVIEW as trust } from '../src/data/trustOverview.mjs';
import { PORTFOLIO_ICONS, portfolioLink, portfolioSvg } from '../src/data/trustPortfolioIcons.mjs';
import { DOCUMENT_CENTER as docCenter, TRUST_DOCUMENTS as docs } from '../src/data/trustDocuments.mjs';
import { PUBLIC_DEFAULTS, withPublishedLeadership } from '../src/data/publicFallback.mjs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
const mode = process.argv[2];
if (!['pages','dreamhost'].includes(mode)) throw new Error('Mode required');
const prefix = mode === 'pages' ? '/Somniel/assets/' : '/assets/';
for (const [route,title] of [
  ['','The Architecture of Tomorrow'], ['projects','Future Initiatives'],
  ['founders','Meet the Founders'], ['subsidiaries','Subsidiary Businesses'],
  ['trust',trust.title],
  ['crypto','Crypto'], ['games','Games']
]) {
  const file = join('dist',route,'index.html');
  const html = await readFile(file,'utf8');
  if (!html.includes('<div id="somniel-static-shell">') || !html.includes(title) ||
    !html.includes(prefix) || !html.includes('id="root"')) {
    throw new Error('Broken pre-rendered page '+file);
  }
  const trustHref = (mode === 'pages' ? '/Somniel/' : '/') + 'trust/';
  assert.ok(html.includes('href="' + trustHref + '">Trust</a>'), 'Trust link missing in no-JS navigation');
  if (route === 'trust') {
    const visibleCopy = [trust.headline, trust.introduction, trust.status, trust.draftDate, trust.statusDescription, trust.proposedInterest, trust.ownershipLabel, trust.ownershipNote, trust.conceptTitle, trust.concept, trust.valuesTitle, trust.timelineTitle, trust.structureTitle, trust.structureIntro, trust.transferLabel, trust.roleNote, trust.distributionTitle, trust.distributionIntro, trust.recipientTitle, trust.governanceTitle, trust.reviewTitle, trust.reviewIntro, trust.referencesTitle, trust.closing, trust.notice,
      ...[trust.values, trust.timeline, Object.values(trust.structure), trust.distribution, trust.recipients, trust.governance, trust.review].flat().flatMap(v => [v.title,v.description])];
    const escape = text => text.replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
    for (const text of ['Stewardship across Generations','Built for Generations.','Intended Holdings LLC Membership Interest','Three Defining Features','Legal Form','Current Stage','LLC Operations','Governance, Continuity & Accountability','Grantor and Irrevocable Trust Classifications','Explore Somniel Leadership','What is a dynasty trust?'])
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
    assert.equal(icons.length,25);assert.equal(new Set(icons.map(i=>i.color)).size,25);
    assert.deepEqual(icons.reduce((counts,i)=>({...counts,[i.kind]:(counts[i.kind]||0)+1}),{}),{app:19,coin:3,game:3});
    // Published PR86 byte hashes: every app must change, no coin or game may change.
    const previousPortfolioHashes={"minternet":"9034b65a0af416a08a84cb486806a7a9228aac96e958ff156e98c453fcf62087","somniel":"88fbb401b4e214882f99d69d15a9a7b0f74320f2db074b64011f68c5a47b324a","somniel-login":"29c49a2aa775c4a972b3835f2c8bf1ef97e635b7ff15fbb913ce239799cccc09","iris":"eac62cf00d7f28205a62c2ebf5a547d1d01b634e7a28971125a07f3fdf3cec45","confluence":"75726911b72c93732e60c4797ec8f1d41e5f1f1bd0acd079708ebfed33a00dc2","metabolic":"41490d5f89e4a5f50599c5df4ee40b28ce05f562c465ee17dcfae35a38680c41","proseu":"50dc293be6e56a20939c103d8e6f505ecc8232e9f235885839a00c1bd38cf443","sdggold":"3f44bd388e3f2eab8b7e643f6490d9668452967c04035c8f3dc4d46d92b0e36b","plutrade":"1dc0dea6d46843289b21714d7ba8a0cf1e85d071c898408f365bca097a3526b5","somn-coin":"24c4b862414385d53b0d38b7a430e478001a8a18f2afad0c7e6666dd7fe1c131","pheme":"14c65d76a14f718581359835e2656c608cb5cbbd494294605ba11d1b1b583b44","subversion":"fd2657ee73cd34c502029a6909c237eb0f3bdeaaba18a4d1d2a613706b89205c","marmaladeum":"58b246261c3f89efa417772c46d122f0f94fc69fca82f887cb7657288f2623f5","calliopen":"458460b0a6d9430b89b4d0421e0846dd68c2deb3ef3ad97e0ca078562ba26e60","deltos":"3d45fcb53e3e0c0246570fb37caf83342bd1438c097c3f8c8bb7968e9cc6a2cf","mnemosyne":"05a80928bb5fab66407cfeedfe9592d7a5518e00588cea18d04b54557f141248","chatgptbackup":"ce6516cca3cf7db6f084efb8dd51fb91728d0ba9e3c81a46abd438d7c9b5e338","enumu":"555f429ebf4424321e20fda3b6123a16af83e7622f3dc6629753ba623dba0b20","axiom":"c1e0514487dd6e060795899ed7b213d5e2b289804c1b32d3dd698c507323c7d0","calypso":"6404b38eb90d4ddb0a75a721673b669a9477bc07edc86d3c5881f22522ff228a","seneternal":"044ece7816ff7b454e84c6668c74cf3410386a1ad790ff8ae4fbfc58ab4fdfd0","starborn":"cb9aa6b926714a886796113dc418ff50a167aa9f238331a6ac5a37928294780a","wishless":"b543f772742d411cd88308cb53c6eacd41615e9143fbc34988af1405781313a8","amal-coin":"3cff88ba4e4fc5b583362156b6817ce4a272b24a09a266bef7228b274c81b0e2","cern-coin":"053e82fd192c97608522821b9f203f70eede1f5fcc11cf79ac66821e114ab2cb"};
    const revisedPortfolioHashes={"minternet":"e6e051633a2625180b3d04b4aae83ab9542e1e65222372fdd800d50abb105261","somniel":"49b1758736e2a91d7eb26d493954d534adb15b5dd3cdffc41d8cd95334770893","somniel-login":"78a1adc41feff24831001a2356cb51eef6ffa26968087d8b5370244252924a3a","iris":"6dff2ad26d1830f14622717711bd68ab186a5c5c34a58c03f3354e87073fa4a1","confluence":"7358e4ccb0558366a644bd9266f7c393397fc79a555d68037c3469591440f971","metabolic":"fc3e153cc29a888542171a79280978e3ede657412479b7b26dbd33be38a8f1f1","proseu":"2035c3870db6cec1f0aef7b78739968814e9bd568d55eafea9c910e8a5bba43c","sdggold":"6ae90fd1b38353b89a14d97166225ad3fc64a39d26a8e9a6e7ae077a514226f1","plutrade":"a2d95c67bdf65676d8fdc375aeed685311f1014e263473e7129e49a03107fa01","somn-coin":"24c4b862414385d53b0d38b7a430e478001a8a18f2afad0c7e6666dd7fe1c131","pheme":"83545f97641397e5a5feb3eb565bb5b26cc226f48a23bef39aa600b575afc574","subversion":"9b2f03f4ecf98a03601ef184ee97737275c7e6bc897cd21e669a284505cc202a","marmaladeum":"31108a6f05964cf144e916d4881ac09101a08c87a566d9a71380e194d3a1c12c","calliopen":"36fc81dfc2738880f4032e2f3236b707a909e91423cb1438075bb7fae0d0baf1","deltos":"46d0461cc5c689d23cf064a52d7f5bf7002134e30a3fcdf84d42208a783b8154","mnemosyne":"554a867846101d3e4473f4ca2fb4d64a466659e43faf014d48d685cf7a7b1931","chatgptbackup":"06d483549a96f97c0b6c12fffd9394ea9f9fa627110dd5a6ffc5719342e84bd3","enumu":"d6b33e223385d7c259bc2ca7fb1c1dec1e79d1e7be5920ff10abea02660add21","axiom":"78f414c02291a9bf4df4ddc531a52ba8c40b0db3341e5858f36497c07a52c534","calypso":"697cbc890827f133df30712924fe9ffcc0dedf194846a5d3c7c396d48cef86a3","seneternal":"044ece7816ff7b454e84c6668c74cf3410386a1ad790ff8ae4fbfc58ab4fdfd0","starborn":"cb9aa6b926714a886796113dc418ff50a167aa9f238331a6ac5a37928294780a","wishless":"b543f772742d411cd88308cb53c6eacd41615e9143fbc34988af1405781313a8","amal-coin":"3cff88ba4e4fc5b583362156b6817ce4a272b24a09a266bef7228b274c81b0e2","cern-coin":"053e82fd192c97608522821b9f203f70eede1f5fcc11cf79ac66821e114ab2cb"};
    for(const icon of icons){
      const image=await readFile(join('dist','trust','portfolio-icons',icon.slug+'.svg'),'utf8');
      assert.equal(image,portfolioSvg(icon));assert.ok(image.includes(icon.color)&&image.includes('<svg'));
      const digest=createHash('sha256').update(image).digest('hex');assert.equal(digest,revisedPortfolioHashes[icon.slug]);
      if(icon.kind==='app'){assert.notEqual(digest,previousPortfolioHashes[icon.slug]);assert.ok(image.includes('quilted-embroidered-patch')&&image.includes('diamond-quilting')&&image.includes('woven-grain')&&image.includes('applique-shadow')&&image.includes('cream-face'));}
      else assert.equal(digest,previousPortfolioHashes[icon.slug]);
      assert.ok(html.includes('href="'+portfolioLink(icon,mode==='pages'?'/Somniel/':'/')+'"'));
      if(icon.route===null){const detail=await readFile(join('dist','trust','portfolio',icon.slug,'index.html'),'utf8');assert.ok(detail.includes(escape(icon.name))&&detail.includes('Return to Trust Portfolio'));}
    }
    const cash=trust.cashflowChart;
    const portfolio=cash.portfolio;
    assert.equal(portfolio.groups.length,9); assert.equal(portfolio.groups.flatMap(g=>g.apps).length,25);
    for(const text of [portfolio.title,portfolio.intro,portfolio.note,portfolio.collectionTitle,portfolio.collection,portfolio.connector,...portfolio.groups.flatMap(g=>[g.name,...g.apps])]) assert.ok(html.includes(escape(text)), 'Missing portfolio content: '+text);
    for (const text of [cash.title,cash.intro,cash.licenseTitle,cash.license,cash.holdingsDistribution,cash.minorityDistribution,cash.veteranDistribution,cash.disclaimer,...[cash.holdingsSource,cash.vanguardSource,cash.holdings,cash.vanguard,cash.holdingsCosts,cash.vanguardCosts,cash.trust,cash.veteran,cash.administration,...cash.allocations].flatMap(n=>[n.title,n.description])]) assert.ok(html.includes(escape(text)), 'Missing cashflow text: '+text);
    const chart=trust.ownershipChart;
    for (const text of [chart.title,chart.trust.title,chart.trust.label,chart.trust.description,chart.holdingsEdge,chart.minorityEdge,chart.veteranEdge,chart.economicsTitle,chart.economics]) assert.ok(html.includes(escape(text)), 'Missing hierarchy text: '+text);
    assert.ok(!html.includes('Proposed 100% Direct Ownership'));
    for (const text of vanguardCopy) assert.ok(html.includes(escape(text)), 'Vanguard first paint missing: ' + text);
    for (const ref of [...trust.references,...v.references]) assert.ok(html.includes('href="' + ref.href + '"'), 'Missing official legal source: ' + ref.title);
    assert.ok(html.includes('Draft · Unsigned · Unfunded') && html.includes('has not transferred any interest'), 'Missing prominent draft disclosure');
    assert.ok(html.includes('<title>The Trust | Somniel</title>'));
    assert.ok(html.includes('href="' + (mode === 'pages' ? '/Somniel/' : '/') + 'founders/">Explore Somniel Leadership</a>'));
  }
  if (route === 'founders') {
    assert.ok(html.includes('Somniel Synchreaua — Founder'));
    assert.ok(html.includes('Amal Esmail — CEO'));
    assert.ok(!html.includes('Amal Esmail — Chief Executive Officer (Independent Contractor)'));
    assert.ok(!html.includes('Marcus Oniel'));
    assert.ok(!html.includes('Amal N. M. Esmail'));
    assert.ok(!html.includes('C.E.O. [U.C.]'));
  }
}
console.log('PASS '+mode+': seven public routes have initial HTML, JS assets and a React mount.');

const namesAndRoles = roster => roster.map(({name, role}) => [name, role]);
const expected = [['Somniel Synchreaua', 'Founder'], ['Amal Esmail', 'CEO']];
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
const savedCEO={id:'existing-ceo',name:'Amal N. M. Esmail',role:'C.E.O. [U.C.]',bio:'custom CEO bio',photo:'custom CEO photo'};
const existing=withPublishedLeadership([{...PUBLIC_DEFAULTS.founders[0]},savedCEO]);
assert.deepEqual(namesAndRoles(existing),expected);
assert.equal(existing[1].bio,'custom CEO bio');
assert.equal(existing[1].photo,'custom CEO photo');
assert.deepEqual(namesAndRoles(withPublishedLeadership([...PUBLIC_DEFAULTS.founders,savedCEO])),expected);
assert.equal(savedCEO.name,'Amal N. M. Esmail');
assert.equal(savedCEO.role,'C.E.O. [U.C.]');
const currentCustomCEO={...savedCEO,name:'Amal Esmail',role:'Chief Executive Officer (Independent Contractor)'};
const normalizedCurrent=withPublishedLeadership([{...PUBLIC_DEFAULTS.founders[0]},currentCustomCEO]);
assert.deepEqual(namesAndRoles(normalizedCurrent),expected);
assert.equal(normalizedCurrent[1].photo,'custom CEO photo');
assert.equal(normalizedCurrent[1].bio,'custom CEO bio');
assert.equal(currentCustomCEO.role,'Chief Executive Officer (Independent Contractor)');
console.log('PASS leadership: exact role/name, saved legacy hydration, no duplicates, custom entries retained, no input mutation.');
