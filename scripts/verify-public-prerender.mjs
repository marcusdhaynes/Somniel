import assert from 'node:assert/strict';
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
    for(const icon of icons){
      const image=await readFile(join('dist','trust','portfolio-icons',icon.slug+'.svg'),'utf8');
      assert.equal(image,portfolioSvg(icon));assert.ok(image.includes(icon.color)&&image.includes('<svg'));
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
