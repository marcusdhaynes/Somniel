import assert from 'node:assert/strict';
import { TRUST_OVERVIEW as trust } from '../src/data/trustOverview.mjs';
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
    for (const text of [trust.headline, trust.introduction, trust.conceptTitle, trust.concept, trust.valuesTitle, trust.closing, trust.notice, ...trust.values.flatMap(v => [v.title,v.description])]) {
      assert.ok(html.includes(text), 'Trust overview missing in static page: ' + text);
    }
    assert.ok(html.includes('<title>The Trust | Somniel</title>'));
    assert.ok(html.includes('href="' + (mode === 'pages' ? '/Somniel/' : '/') + 'founders/">Explore Somniel leadership</a>'));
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
