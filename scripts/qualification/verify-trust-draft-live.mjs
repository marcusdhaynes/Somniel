import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
const portfolioHashes={"minternet":"e6e051633a2625180b3d04b4aae83ab9542e1e65222372fdd800d50abb105261","somniel":"49b1758736e2a91d7eb26d493954d534adb15b5dd3cdffc41d8cd95334770893","somniel-login":"78a1adc41feff24831001a2356cb51eef6ffa26968087d8b5370244252924a3a","iris":"6dff2ad26d1830f14622717711bd68ab186a5c5c34a58c03f3354e87073fa4a1","confluence":"7358e4ccb0558366a644bd9266f7c393397fc79a555d68037c3469591440f971","metabolic":"fc3e153cc29a888542171a79280978e3ede657412479b7b26dbd33be38a8f1f1","proseu":"2035c3870db6cec1f0aef7b78739968814e9bd568d55eafea9c910e8a5bba43c","sdggold":"6ae90fd1b38353b89a14d97166225ad3fc64a39d26a8e9a6e7ae077a514226f1","plutrade":"a2d95c67bdf65676d8fdc375aeed685311f1014e263473e7129e49a03107fa01","somn-coin":"24c4b862414385d53b0d38b7a430e478001a8a18f2afad0c7e6666dd7fe1c131","pheme":"83545f97641397e5a5feb3eb565bb5b26cc226f48a23bef39aa600b575afc574","subversion":"9b2f03f4ecf98a03601ef184ee97737275c7e6bc897cd21e669a284505cc202a","marmaladeum":"31108a6f05964cf144e916d4881ac09101a08c87a566d9a71380e194d3a1c12c","calliopen":"36fc81dfc2738880f4032e2f3236b707a909e91423cb1438075bb7fae0d0baf1","deltos":"46d0461cc5c689d23cf064a52d7f5bf7002134e30a3fcdf84d42208a783b8154","mnemosyne":"554a867846101d3e4473f4ca2fb4d64a466659e43faf014d48d685cf7a7b1931","chatgptbackup":"06d483549a96f97c0b6c12fffd9394ea9f9fa627110dd5a6ffc5719342e84bd3","enumu":"d6b33e223385d7c259bc2ca7fb1c1dec1e79d1e7be5920ff10abea02660add21","axiom":"78f414c02291a9bf4df4ddc531a52ba8c40b0db3341e5858f36497c07a52c534","calypso":"697cbc890827f133df30712924fe9ffcc0dedf194846a5d3c7c396d48cef86a3","seneternal":"044ece7816ff7b454e84c6668c74cf3410386a1ad790ff8ae4fbfc58ab4fdfd0","starborn":"cb9aa6b926714a886796113dc418ff50a167aa9f238331a6ac5a37928294780a","wishless":"b543f772742d411cd88308cb53c6eacd41615e9143fbc34988af1405781313a8","amal-coin":"3cff88ba4e4fc5b583362156b6817ce4a272b24a09a266bef7228b274c81b0e2","cern-coin":"053e82fd192c97608522821b9f203f70eede1f5fcc11cf79ac66821e114ab2cb"};
const priorPortfolioHashes={"minternet":"9034b65a0af416a08a84cb486806a7a9228aac96e958ff156e98c453fcf62087","somniel":"88fbb401b4e214882f99d69d15a9a7b0f74320f2db074b64011f68c5a47b324a","somniel-login":"29c49a2aa775c4a972b3835f2c8bf1ef97e635b7ff15fbb913ce239799cccc09","iris":"eac62cf00d7f28205a62c2ebf5a547d1d01b634e7a28971125a07f3fdf3cec45","confluence":"75726911b72c93732e60c4797ec8f1d41e5f1f1bd0acd079708ebfed33a00dc2","metabolic":"41490d5f89e4a5f50599c5df4ee40b28ce05f562c465ee17dcfae35a38680c41","proseu":"50dc293be6e56a20939c103d8e6f505ecc8232e9f235885839a00c1bd38cf443","sdggold":"3f44bd388e3f2eab8b7e643f6490d9668452967c04035c8f3dc4d46d92b0e36b","plutrade":"1dc0dea6d46843289b21714d7ba8a0cf1e85d071c898408f365bca097a3526b5","somn-coin":"24c4b862414385d53b0d38b7a430e478001a8a18f2afad0c7e6666dd7fe1c131","pheme":"14c65d76a14f718581359835e2656c608cb5cbbd494294605ba11d1b1b583b44","subversion":"fd2657ee73cd34c502029a6909c237eb0f3bdeaaba18a4d1d2a613706b89205c","marmaladeum":"58b246261c3f89efa417772c46d122f0f94fc69fca82f887cb7657288f2623f5","calliopen":"458460b0a6d9430b89b4d0421e0846dd68c2deb3ef3ad97e0ca078562ba26e60","deltos":"3d45fcb53e3e0c0246570fb37caf83342bd1438c097c3f8c8bb7968e9cc6a2cf","mnemosyne":"05a80928bb5fab66407cfeedfe9592d7a5518e00588cea18d04b54557f141248","chatgptbackup":"ce6516cca3cf7db6f084efb8dd51fb91728d0ba9e3c81a46abd438d7c9b5e338","enumu":"555f429ebf4424321e20fda3b6123a16af83e7622f3dc6629753ba623dba0b20","axiom":"c1e0514487dd6e060795899ed7b213d5e2b289804c1b32d3dd698c507323c7d0","calypso":"6404b38eb90d4ddb0a75a721673b669a9477bc07edc86d3c5881f22522ff228a","seneternal":"044ece7816ff7b454e84c6668c74cf3410386a1ad790ff8ae4fbfc58ab4fdfd0","starborn":"cb9aa6b926714a886796113dc418ff50a167aa9f238331a6ac5a37928294780a","wishless":"b543f772742d411cd88308cb53c6eacd41615e9143fbc34988af1405781313a8","amal-coin":"3cff88ba4e4fc5b583362156b6817ce4a272b24a09a266bef7228b274c81b0e2","cern-coin":"053e82fd192c97608522821b9f203f70eede1f5fcc11cf79ac66821e114ab2cb"};
const sha256=s=>createHash('sha256').update(s).digest('hex');
import { mkdtemp, readFile, rm, mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawn } from 'node:child_process';

const hosts = [
  { name: 'canonical', base: 'https://somniel.com/' },
  { name: 'www', base: 'https://www.somniel.com/' },
  { name: 'pages', base: 'https://marcusdhaynes.github.io/Somniel/' },
];
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const expected = 'Built for Generations.';
for (const {name,base} of hosts) {
  let html='',status=0;
  for(let i=0;i<30;i++){
    try {
      const response=await fetch(new URL('trust/',base),{cache:'no-store',signal:AbortSignal.timeout(15000)});
      status=response.status;html=await response.text();
      if(status===200&&html.includes('background:#161b26;border:1px solid #8e7e5a')&&html.includes(expected)&&html.includes('Intended Holdings LLC Membership Interest')&&html.includes('Somniel Vanguard LLC')&&html.includes('Veteran-Controlled Contracting Branch')&&html.includes('Cashflow Hierarchy')&&html.includes('Proposed Portfolio Structure')&&html.includes('CERN COIN')&&html.includes('Proposed Software License Framework')&&html.includes('Proposed Legal Document Center')&&html.includes('trust-static-portfolio')&&html.includes('data:image/svg+xml')&&html.includes('quilted-embroidered-patch'))break;
    }catch{}
    await wait(4000);
  }
  assert.equal(status,200,name+' HTTP status');
  assert.ok(html.includes('background:#161b26;border:1px solid #8e7e5a')&&!html.includes('background:#18302a'),name+' static charcoal hero');
  assert.ok(html.includes('<title>The Trust | Somniel</title>') && html.includes(expected) && html.includes('What is a dynasty trust?') && html.includes('Draft · Unsigned · Unfunded') && html.includes('has not transferred any interest') && html.includes('id="somniel-static-shell"'),name+' first paint content');
  assert.ok(html.includes('Somniel Vanguard LLC')&&html.includes('Proposed 51% Direct Ownership')&&html.includes('Commercial IP Licensing · Not Ownership')&&html.includes('Official Procurement References'),name+' static Vanguard structure');
  assert.ok(html.includes('Cashflow Hierarchy')&&html.includes('100% · Holdings to Trust')&&html.includes('49% · Vanguard to Trust')&&html.includes('51% · Vanguard to Veteran'),'Static cashflow hierarchy');
  assert.ok(html.includes('Proposed Portfolio Structure')&&html.includes('Somniel Humanitarian')&&html.includes('AMAL COIN')&&html.includes('CERN COIN'),'Static portfolio structure');
  assert.ok(html.includes('Proposed Software License Framework')&&html.includes('Nonbinding Proposal · Not Executed')&&html.includes('Pre-Filing Readiness Checklist'),'Static license framework');
  assert.ok(html.includes('Proposed Legal Document Center')&&html.includes('Public Draft Packet · Not Executed'));
  const ids=["trust-agreement","trust-certification","fiduciary-acceptance","trust-schedules","membership-assignment","trust-resolutions","holdings-articles","vanguard-articles","registered-agent","holdings-oa","vanguard-oa","organizational-consents","capital-bank-resolutions","membership-register","ip-inventory","ip-assignment","software-license","related-party-approval","services-agreement","nda-contractor","accounting-distributions","capability-statement","sam-registration","vetcert-pack","ri-certification","contract-intake","subcontract-flowdowns","cybersecurity-readiness","size-affiliation","tax-formation-checklist","reporting-calendar","execution-review"];
  const packetUrl=new URL('trust/documents/complete-packet.html',base);
  const packetResponse=await fetch(packetUrl,{cache:'no-store',signal:AbortSignal.timeout(20000)});assert.equal(packetResponse.status,200);
  const packet=await packetResponse.text();assert.ok(packet.includes('Document Index')&&packet.includes('@media print')&&packet.includes('Do not sign or submit'));
  const parts=await Promise.all(ids.map(async id=>{
    const url=new URL('trust/documents/'+id+'.html',base),res=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(20000)});assert.equal(res.status,200,id);
    const doc=await res.text();assert.ok(doc.includes('id="'+id+'"')&&doc.includes('@media print')&&doc.includes('Public Draft Packet · Not Executed')&&doc.includes('Do not sign or submit'),id);
    assert.ok(packet.includes('href="#'+id+'"')&&packet.includes('id="'+id+'"'),id);return id;
  }));
  assert.equal(parts.length,32);
  console.log('DOCUMENT FILES',name,parts.length,'individual plus indexed combined packet');
  const icons=[{"name":"Minternet","slug":"minternet","kind":"app","color":"#4e8de6","route":"minternet"},{"name":"Somniel","slug":"somniel","kind":"app","color":"#d7ad67","route":""},{"name":"Somniel Login","slug":"somniel-login","kind":"app","color":"#9684e0","route":null},{"name":"Iris","slug":"iris","kind":"app","color":"#d475b9","route":"iris"},{"name":"Confluence","slug":"confluence","kind":"app","color":"#5dbac9","route":"confluence"},{"name":"MeTABolic","slug":"metabolic","kind":"app","color":"#f28c55","route":"metabolic"},{"name":"ProSeU","slug":"proseu","kind":"app","color":"#9c74c7","route":"proseu"},{"name":"SDGGold","slug":"sdggold","kind":"app","color":"#e2c84f","route":"sdggold"},{"name":"PluTrade","slug":"plutrade","kind":"app","color":"#40bf99","route":"plutrade"},{"name":"SOMN COIN","slug":"somn-coin","kind":"coin","color":"#c8a369","route":null},{"name":"Pheme","slug":"pheme","kind":"app","color":"#f06270","route":"pheme"},{"name":"Subversion","slug":"subversion","kind":"app","color":"#719ed2","route":"subversion"},{"name":"Marmaladeum","slug":"marmaladeum","kind":"app","color":"#f5ab42","route":"marmaladeum"},{"name":"Calliopen","slug":"calliopen","kind":"app","color":"#b78860","route":"calliopen"},{"name":"Deltos","slug":"deltos","kind":"app","color":"#7e9ee0","route":"deltos"},{"name":"Mnemosyne","slug":"mnemosyne","kind":"app","color":"#56c1ac","route":"mnemosyne"},{"name":"ChatGPT Backup","slug":"chatgptbackup","kind":"app","color":"#97c572","route":"chatgptbackup"},{"name":"Enumu","slug":"enumu","kind":"app","color":"#cf91de","route":"enumu"},{"name":"Axiom","slug":"axiom","kind":"app","color":"#de6e65","route":"axiom"},{"name":"Calypso","slug":"calypso","kind":"app","color":"#699fbd","route":"calypso"},{"name":"Seneternal","slug":"seneternal","kind":"game","color":"#b67f43","route":"seneternal"},{"name":"Starborn","slug":"starborn","kind":"game","color":"#676be2","route":"starborn"},{"name":"Wishless","slug":"wishless","kind":"game","color":"#a6a079","route":"wishless"},{"name":"AMAL COIN","slug":"amal-coin","kind":"coin","color":"#df8d9f","route":null},{"name":"CERN COIN","slug":"cern-coin","kind":"coin","color":"#81c8d9","route":null}];
  const iconChecks=await Promise.all(icons.map(async icon=>{
    const image=await fetch(new URL('trust/portfolio-icons/'+icon.slug+'.svg',base),{cache:'no-store',signal:AbortSignal.timeout(20000)});
    assert.equal(image.status,200,icon.name);const svg=await image.text();assert.ok(svg.includes('<svg')&&svg.includes(icon.color),icon.name);
    assert.equal(sha256(svg),portfolioHashes[icon.slug],icon.name+' live SVG bytes');
    if(icon.kind==='app')assert.ok(sha256(svg)!==priorPortfolioHashes[icon.slug]&&svg.includes('quilted-embroidered-patch')&&svg.includes('diamond-quilting')&&svg.includes('woven-grain')&&svg.includes('applique-shadow'));
    else assert.equal(sha256(svg),priorPortfolioHashes[icon.slug]);
    const route=icon.route===null?'trust/portfolio/'+icon.slug+'/':icon.route===''?'':icon.route+'/';
    const response=await fetch(new URL(route,base),{cache:'no-store',signal:AbortSignal.timeout(20000),redirect:icon.route===null?'follow':'manual'});
    assert.ok(response.status===200||[301,302,307,308].includes(response.status),icon.name+' route '+response.status);
    if(icon.route===null){const detail=await response.text();assert.ok(detail.includes(icon.name)&&detail.includes('Return to Trust Portfolio'),icon.name+' detail '+response.status+' '+response.url+' '+detail.slice(0,160));}
    return icon.name;
  }));
  assert.equal(iconChecks.length,25);console.log('PORTFOLIO ASSETS AND ROUTES',name,iconChecks.length);
  console.log('PASS', name, 'direct HTTP 200 + exact no-JavaScript overview and Vanguard structure');
}

const browser=[process.env.CHROME_BIN,'/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(p=>p&&existsSync(p));
assert.ok(browser,'Chrome missing');
const profile=await mkdtemp(join(tmpdir(),'trust-proof-'));
const chrome=spawn(browser,['--headless','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-first-run','--no-default-browser-check','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
let socket;
try {
  let port;
  for(let i=0;i<150&&!port;i++) {
    port=(await readFile(join(profile,'DevToolsActivePort'),'utf8').catch(()=> '')).split('\n')[0];
    if(!port)await wait(100);
  }
  assert.ok(port,'Chrome debugging did not start');
  const tab=(await fetch('http://127.0.0.1:'+port+'/json/list').then(r=>r.json())).find(t=>t.type==='page');
  socket=new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('CDP timed out')),5000);socket.addEventListener('open',()=>{clearTimeout(timer);resolve();},{once:true});});
  let next=0;
  function send(method,params={}) {
    return new Promise((resolve,reject)=>{
      const id=++next;
      const handle=event=>{
        const reply=JSON.parse(event.data);if(reply.id!==id)return;
        clearTimeout(timer);socket.removeEventListener('message',handle);
        reply.error?reject(Error(reply.error.message)):resolve(reply.result);
      };
      const timer=setTimeout(()=>{socket.removeEventListener('message',handle);reject(Error(method+' timed out'));},12000);
      socket.addEventListener('message',handle);socket.send(JSON.stringify({id,method,params}));
    });
  }
  async function evaluate(expression){
    const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
    return r.result.value;
  }
  async function until(expression,why,timeout=20000){
    const deadline=Date.now()+timeout;
    let result;
    while(Date.now()<deadline){try{result=await evaluate(expression);if(result)return result;}catch{}await wait(100);}
    throw Error('Timed out: '+why+' '+JSON.stringify(result));
  }
  await mkdir('trust-live-evidence',{recursive:true});
  await send('Network.enable');await send('Network.setCacheDisabled',{cacheDisabled:true});
  for(const {name,base} of hosts) {
    for(const width of [1200,1024,900,871,820,390,320]) {
      await send('Emulation.setDeviceMetricsOverride',{width,height:900,screenWidth:width,screenHeight:900,deviceScaleFactor:1,mobile:false});
      const direct=new URL('trust/',base);
      await send('Page.navigate',{url:direct.href});
      await until(`document.readyState!=='loading'&&location.pathname===${JSON.stringify(direct.pathname)}&&${JSON.stringify(name==='pages'?['marcusdhaynes.github.io']:['somniel.com','www.somniel.com'])}.includes(location.hostname)&&document.querySelector('#root [data-testid=trust-page]')!==null`,name+' '+width+' React trust page');
      await evaluate("document.fonts.ready.then(()=>true)");
      assert.equal(await evaluate("Array.from(document.querySelectorAll('.trust-details')).filter(d=>!d.open).length"),4);
      await evaluate("Array.from(document.querySelectorAll('.trust-details summary')).forEach(s=>s.click());true");
      assert.equal(await evaluate("Array.from(document.querySelectorAll('.trust-details')).filter(d=>d.open&&d.querySelector('p').getBoundingClientRect().height>0).length"),4);
      assert.equal(await evaluate("document.querySelectorAll('.trust-license-clause:not([open])').length"),6);
      await evaluate("[...document.querySelectorAll('.trust-license-clause summary')].forEach(s=>s.click());true");
      assert.equal(await evaluate("[...document.querySelectorAll('.trust-license-clause')].filter(d=>d.open&&d.querySelector('p').getBoundingClientRect().height>0).length"),6);
      const license=await evaluate(`(()=>{
        const sec=document.querySelector('.trust-license-section'),b=sec.getBoundingClientRect();
        return {text:sec.textContent,clauses:sec.querySelectorAll('.trust-license-clause').length,schedule:sec.querySelectorAll('.trust-license-schedule article').length,checklist:[...sec.querySelectorAll('.trust-license-checklist .trust-license-pill')].map(n=>n.textContent),refs:sec.querySelectorAll('.trust-license-sources a[href^=https]').length,clipped:[...sec.querySelectorAll('h2,h3,h4,p,summary,a')].filter(n=>{const r=n.getBoundingClientRect();return !r.width||!r.height||r.left<b.left-1||r.right>b.right+1||n.scrollWidth>n.clientWidth+1}).map(n=>n.textContent.slice(0,40))};
      })()`);
      assert.deepEqual([license.clauses,license.schedule,license.refs],[6,4,4]);
      assert.deepEqual(license.checklist,['Open','Open','Open','Open','Open']);
      for(const marker of ['Nonbinding Proposal · Not Executed','material influence or unreasonable economic leverage','§ 128.203(h)(2) and (4)','FAR 12.212','commensurate profit distribution and liquidation rights','no product is automatically included','nonarbitrary termination grounds'])assert.ok(license.text.toLowerCase().includes(marker.toLowerCase()),marker);
      assert.deepEqual(license.clipped,[]);
      console.log('LICENSE FRAMEWORK',name,width,'six expanded clauses, four schedule fields, five open review gates, four official links, no clipping');
      assert.equal(await evaluate("document.querySelectorAll('.trust-document-group:not([open])').length"),5);
      // Actual Chrome keyboard event verifies native disclosure behavior.
      await send('Page.bringToFront');await send('Emulation.setFocusEmulationEnabled',{enabled:true});
      assert.equal(await evaluate("document.querySelector('.trust-document-group>summary').focus();document.activeElement===document.querySelector('.trust-document-group>summary')"),true);
      await send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
      await send('Input.dispatchKeyEvent',{type:'char',key:'Enter',code:'Enter',text:'\r',unmodifiedText:'\r',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
      await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
      await until("document.querySelector('.trust-document-group').open",name+' '+width+' keyboard group disclosure');
      await evaluate("[...document.querySelectorAll('.trust-document-group:not([open])>summary')].forEach(s=>s.click());true");
      await evaluate("[...document.querySelectorAll('.trust-document-item>summary')].forEach(s=>s.click());true");
      const docs=await evaluate(`(()=>{
        const sec=document.querySelector('.trust-document-center'),b=sec.getBoundingClientRect();
        return {groups:sec.querySelectorAll('.trust-document-group[open]').length,items:sec.querySelectorAll('.trust-document-item[open]').length,download:sec.querySelectorAll('a[download]').length,refs:sec.querySelectorAll('.trust-document-official a[href^=https]').length,text:sec.textContent,links:[...sec.querySelectorAll('a[download]')].map(a=>new URL(a.href).pathname),clipped:[...sec.querySelectorAll('h2,h3,p,summary,a')].filter(n=>{const r=n.getBoundingClientRect();return !r.width||!r.height||r.left<b.left-1||r.right>b.right+1||n.scrollWidth>n.clientWidth+1}).map(n=>n.textContent.slice(0,40))};
      })()`);
      assert.deepEqual([docs.groups,docs.items,docs.download,docs.refs],[5,32,33,21]);
      assert.ok(docs.text.includes('Public Draft Packet · Not Executed')&&docs.text.includes('Do not sign or submit these public templates'));
      assert.deepEqual(docs.clipped,[]);
      const expectedLinks=['complete-packet',...["trust-agreement","trust-certification","fiduciary-acceptance","trust-schedules","membership-assignment","trust-resolutions","holdings-articles","vanguard-articles","registered-agent","holdings-oa","vanguard-oa","organizational-consents","capital-bank-resolutions","membership-register","ip-inventory","ip-assignment","software-license","related-party-approval","services-agreement","nda-contractor","accounting-distributions","capability-statement","sam-registration","vetcert-pack","ri-certification","contract-intake","subcontract-flowdowns","cybersecurity-readiness","size-affiliation","tax-formation-checklist","reporting-calendar","execution-review"]].map(id=>new URL('trust/documents/'+id+'.html',base).pathname).sort();
      assert.deepEqual(docs.links.sort(),expectedLinks);
      console.log('DOCUMENT CENTER',name,width,'32 expanded drafts, 33 downloads, 21 sources, keyboard disclosure, no clipping');
      const details=await evaluate(`(()=>{
        const page=document.querySelector('[data-testid=trust-page]');
        const box=page.getBoundingClientRect(),hero=page.querySelector('.trust-hero').getBoundingClientRect();
        const clipped=[...page.querySelectorAll('h1,h2,h3,p,.trust-emblem,aside,summary')].filter(n=>{
          const b=n.getBoundingClientRect();return !b.width||!b.height||b.left<box.left-1||b.right>box.right+1||(n.tagName.toLowerCase()!=='svg'&&n.scrollWidth>n.clientWidth+1);
        }).map(n=>n.textContent.slice(0,50));
        return {title:document.title,heading:page.querySelector('h1')?.textContent,text:page.textContent,pillars:page.querySelectorAll('.trust-pillar').length,
          status:page.querySelector('.trust-hero-status')?.textContent,ownership:page.querySelector('.trust-ownership-card')?.textContent,confirmedDraft:page.querySelector('.trust-status-card')?.textContent.includes('has not transferred any interest'),timeline:page.querySelectorAll('.trust-timeline-step').length,roles:page.querySelectorAll('.trust-diagram-node').length,flow:page.querySelectorAll('.trust-flow-step').length,recipients:page.querySelectorAll('.trust-recipient').length,reviews:page.querySelectorAll('.trust-review-grid li').length,refs:page.querySelectorAll('.trust-references a[href^=https]').length,viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,clipped,heroWidth:hero.width,heroHeight:hero.height};
      })()`);
      const heroPalette = await evaluate("getComputedStyle(document.querySelector('.trust-hero')).backgroundImage");
      assert.ok(heroPalette.includes('rgb(51, 57, 67)')&&heroPalette.includes('rgb(11, 14, 20)')&&!heroPalette.includes('rgb(52, 71, 60)'),heroPalette);
      assert.equal(await evaluate("document.querySelector('.trust-emblem [stop-color=\"#b6bc91\"]')===null"),true);
      const labels=["Stewardship across Generations","Built for Generations.","Intended Holdings LLC Membership Interest","Three Defining Features","Legal Form","Time Horizon","Tax Classification","From Proposal to Operation","Draft Prepared","Current Stage","Review & Execute","Not Completed","Fund & Transfer","Proposed Ownership & Governance","Grantor / Settlor","Establishes and Proposes Funding","Fiduciary Administration","Proposed 100% Trust Ownership","Company Management","LLC Operations","Beneficial Interests","How Distributions Are Intended to Flow","LLC Distributable Income","Lawful LLC Distribution","Trust Administration","Proposed Beneficiary Provisions","Additional Beneficiaries","Governance, Continuity & Accountability","Trustee Oversight","Protector Powers","Management Succession","Conflicts & Records","Professional Review before Implementation","Wyoming Law and Administration","Retained Rights and Tax","Transfer and Creditor Obligations","Separate Work Authorization","Official Legal References","Property · W.S. 34-1-139 (Conditional Duration)","Grantor and Irrevocable Trust Classifications","Current Status","Proposed, Not Current","The Long View","The Proposed Trust Type","07 / Before Implementation","Explore Somniel Leadership","Draft · Unsigned · Unfunded","What is a dynasty trust?"];
      const visible=await evaluate("document.querySelector('[data-testid=trust-page]').innerText");
      for(const label of labels) assert.ok(visible.includes(label),name+' '+width+' missing Title Case label: '+label);
      assert.equal(await evaluate("[...document.querySelectorAll('.trust-eyebrow,.trust-section-label,.trust-hero-status,.trust-card-tag,.trust-status-meta,.trust-diagram-connector>span,.trust-art>span')].every(el=>getComputedStyle(el).textTransform==='none')"),true);
      const hierarchy=await evaluate(`(()=>{
        const chart=document.querySelector('.trust-hierarchy'),nodes=[...chart.querySelectorAll('.trust-diagram-node')],bridge=document.querySelector('.trust-commercial-bridge');
        const box=n=>{const b=n.getBoundingClientRect();return {top:b.top,bottom:b.bottom,left:b.left,right:b.right,height:b.height,width:b.width}};
        return {nodes:nodes.map(n=>n.textContent),boxes:nodes.map(box),edges:[...chart.querySelectorAll('.trust-edge-label')].map(n=>({text:n.textContent,box:box(n)})),paths:chart.querySelectorAll('.trust-equity-edges svg>path').length,bridge:bridge.textContent,bridgeStyle:getComputedStyle(bridge).borderTopStyle,economics:document.querySelector('.trust-chart-economics').textContent,trustRoles:document.querySelectorAll('.trust-chart-roles .trust-diagram-node').length,compliance:document.querySelector('.trust-procurement').textContent};
      })()`);
      assert.equal(hierarchy.nodes.length,4);
      assert.ok(hierarchy.nodes[0].includes('Wyoming Dynasty Trust')&&hierarchy.nodes[1].includes('Proposed 51% Direct Ownership')&&hierarchy.nodes[2].includes('Proposed 100% Trust Ownership')&&hierarchy.nodes[3].includes('49%')&&hierarchy.nodes[3].includes('passive minority owner')&&hierarchy.nodes[3].includes('Proposed · Not Certified'));
      assert.deepEqual(hierarchy.edges.map(x=>x.text),['100% · Trust Ownership','49% · Passive Trust Interest','51% · Direct Veteran Ownership']);
      assert.equal(hierarchy.paths,3);assert.equal(hierarchy.trustRoles,4);
      assert.ok(hierarchy.bridge.includes('Commercial IP Licensing · Not Ownership')&&hierarchy.bridgeStyle==='dashed');
      assert.ok(hierarchy.economics.includes('liquidation rights')&&hierarchy.compliance.includes('§ 128.203(j)')&&hierarchy.compliance.includes('SBA affiliation')&&hierarchy.compliance.includes('FAR 52.219-14'));
      const rowErrors=[[0,1],[2,3]].map(([a,b])=>Math.max(Math.abs(hierarchy.boxes[a].top-hierarchy.boxes[b].top),Math.abs(hierarchy.boxes[a].bottom-hierarchy.boxes[b].bottom)));
      if(width>760){
        assert.ok(rowErrors.every(d=>d<=.75),JSON.stringify(hierarchy.boxes));
        const labels=hierarchy.edges.map(e=>e.box);assert.ok(labels.every(b=>b.width>0));
        for(let j=0;j<labels.length;j++)for(let k=j+1;k<labels.length;k++)assert.ok(!(labels[j].left<labels[k].right&&labels[j].right>labels[k].left&&labels[j].top<labels[k].bottom&&labels[j].bottom>labels[k].top));
      } else assert.ok(hierarchy.boxes.every((box,i)=>i===0||box.top>=hierarchy.boxes[i-1].bottom)&&hierarchy.edges.every(e=>e.box.height===0));
      console.log('ROW GEOMETRY',name,width,width>760?JSON.stringify(rowErrors):'stacked');
      const cashflow=await evaluate(`(()=>{
        const section=document.querySelector('.trust-cashflow-section'),pairs=[...section.querySelectorAll('.trust-cashflow-pair:not(.cash-receipt-connectors)')];
        const box=n=>{const b=n.getBoundingClientRect();return {top:b.top,bottom:b.bottom,left:b.left,right:b.right,height:b.height,width:b.width}};
        return {immediate:section.previousElementSibling===document.querySelector('.trust-structure'),text:section.textContent,pairs:pairs.map(p=>[...p.children].map(box)),nodes:section.querySelectorAll('.trust-diagram-node').length,labels:[...section.querySelectorAll('.trust-cash-edges .trust-edge-label')].map(n=>({text:n.textContent,box:box(n)})),paths:section.querySelectorAll('.trust-cash-edges svg>path').length,licenseStyle:getComputedStyle(section.querySelector('.trust-cash-license')).borderTopStyle};
      })()`);
      assert.ok(cashflow.immediate&&cashflow.nodes===11&&cashflow.paths===3&&cashflow.licenseStyle==='dashed');
      assert.deepEqual(cashflow.labels.map(x=>x.text),['100% · Holdings to Trust','49% · Vanguard to Trust','51% · Vanguard to Veteran']);
      for(const marker of ['not gross receipts or guaranteed payments','Vanguard → Holdings','fair-market software license fees','Trustee Administration','Proposed Lifetime Income Beneficiary','Other Eligible Distributions'])assert.ok(cashflow.text.includes(marker),marker);
      const deltas=cashflow.pairs.map(([a,b])=>Math.max(Math.abs(a.top-b.top),Math.abs(a.bottom-b.bottom)));
      if(width>760){
        assert.ok(deltas.every(d=>d<=.75));
        const labels=cashflow.labels.map(e=>e.box);assert.ok(labels.every(b=>b.width>0));
        for(let j=0;j<labels.length;j++)for(let k=j+1;k<labels.length;k++)assert.ok(!(labels[j].left<labels[k].right&&labels[j].right>labels[k].left&&labels[j].top<labels[k].bottom&&labels[j].bottom>labels[k].top));
      }else assert.ok(cashflow.pairs.every(([a,b])=>b.top>=a.bottom)&&cashflow.labels.every(e=>e.box.height===0));
      console.log('CASHFLOW GEOMETRY',name,width,width>760?JSON.stringify(deltas):'stacked');
      const portfolio=await evaluate(`(()=>{
        const section=document.querySelector('.trust-cashflow-section'),panel=section.querySelector('.trust-portfolio'),collection=section.querySelector('.trust-portfolio-collection'),pair=section.querySelector('.trust-cashflow-pair');
        const box=n=>{const b=n.getBoundingClientRect();return {top:b.top,bottom:b.bottom,left:b.left,right:b.right,width:b.width}};
        const bounds=box(panel),clipped=[...panel.querySelectorAll('h3,h4,p,li')].filter(n=>{const r=box(n);return !r.width||r.left<bounds.left-1||r.right>bounds.right+1||n.scrollWidth>n.clientWidth+1}).map(n=>n.textContent);
        return {groups:[...panel.querySelectorAll('.trust-portfolio-card')].map(n=>[n.querySelector('h4').textContent,[...n.querySelectorAll('button[data-app]')].map(n=>n.dataset.app)]),order:panel.nextElementSibling===collection&&collection.nextElementSibling===pair,text:panel.textContent,connector:collection.textContent,collection:box(collection),holdings:box(pair.children[0]),prime:box(pair.children[1]),clipped};
      })()`);
      assert.deepEqual(portfolio.groups,[["Somniel Platforms",["Minternet","Somniel","Somniel Login"]],["Somniel Communications",["Iris","Confluence"]],["Somniel Health",["MeTABolic"]],["Somniel Education",["ProSeU","SDGGold"]],["Somniel Investments",["PluTrade","SOMN COIN"]],["Somniel Media",["Pheme","Subversion","Marmaladeum","Calliopen"]],["Somniel Productivity",["Deltos","Mnemosyne","ChatGPT Backup","Enumu","Axiom","Calypso"]],["Somniel Games",["Seneternal","Starborn","Wishless"]],["Somniel Humanitarian",["AMAL COIN","CERN COIN"]]]);
      assert.ok(portfolio.order&&portfolio.connector.includes('Potential Direct Commercial Receipts to Holdings')&&portfolio.text.includes('Humanitarian funds')&&portfolio.text.includes('not automatically distributable profits'));
      assert.ok(Math.abs(portfolio.collection.left-portfolio.holdings.left)<=.75&&Math.abs(portfolio.collection.width-portfolio.holdings.width)<=.75&&portfolio.collection.bottom<=portfolio.holdings.top&&(width<=760||portfolio.collection.right<=portfolio.prime.left));
      assert.deepEqual(portfolio.clipped,[]);
      console.log('PORTFOLIO GEOMETRY',name,width,portfolio.groups.length,portfolio.groups.flatMap(g=>g[1]).length,'Holdings-only collection');
      const iconData=await evaluate("[...document.querySelectorAll('.trust-portfolio-icon-button')].map(b=>({name:b.dataset.app,kind:b.dataset.kind,href:b.dataset.href,src:b.querySelector('img').src,loaded:b.querySelector('img').complete&&b.querySelector('img').naturalWidth>0}))");
      assert.equal(iconData.length,25);
      const byName=Object.fromEntries([["Minternet","minternet"],["Somniel","somniel"],["Somniel Login","somniel-login"],["Iris","iris"],["Confluence","confluence"],["MeTABolic","metabolic"],["ProSeU","proseu"],["SDGGold","sdggold"],["PluTrade","plutrade"],["SOMN COIN","somn-coin"],["Pheme","pheme"],["Subversion","subversion"],["Marmaladeum","marmaladeum"],["Calliopen","calliopen"],["Deltos","deltos"],["Mnemosyne","mnemosyne"],["ChatGPT Backup","chatgptbackup"],["Enumu","enumu"],["Axiom","axiom"],["Calypso","calypso"],["Seneternal","seneternal"],["Starborn","starborn"],["Wishless","wishless"],["AMAL COIN","amal-coin"],["CERN COIN","cern-coin"]]);
      for(const icon of iconData){const svg=decodeURIComponent(icon.src.slice(icon.src.indexOf(',')+1));assert.equal(sha256(svg),portfolioHashes[byName[icon.name]],icon.name+' rendered bytes');}
      console.log('PATCH ICON BYTES',name,width,'19 stitched app icons, 6 unchanged game and coin icons');assert.equal(new Set(iconData.map(i=>i.src)).size,25);assert.ok(iconData.every(i=>i.loaded&&i.href));
      assert.deepEqual(iconData.reduce((acc,i)=>({...acc,[i.kind]:(acc[i.kind]||0)+1}),{}),{app:19,coin:3,game:3});
      const hoverLocation=await evaluate("(()=>{const b=document.querySelector('[data-app=Minternet]');b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()");
      await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:hoverLocation.x,y:hoverLocation.y});
      await until("document.querySelector('[data-app=Minternet]').closest('.trust-portfolio-card').querySelector('.trust-portfolio-icon-label').textContent==='Minternet'",name+' '+width+' actual hover label');
      await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:0,y:0});
      for(const icon of iconData){
        const result=await evaluate(`(async()=>{const b=[...document.querySelectorAll('.trust-portfolio-icon-button')].find(x=>x.dataset.app===${JSON.stringify(icon.name)}),before=location.href;b.click();await new Promise(r=>setTimeout(r,45));return {selected:b.getAttribute('aria-pressed'),label:b.closest('.trust-portfolio-card').querySelector('.trust-portfolio-icon-label').textContent,unchanged:before===location.href}})()`);
        assert.ok(result.selected==='true'&&result.label===icon.name&&result.unchanged,icon.name);
      }
      console.log('PORTFOLIO ICONS',name,width,'25 unique loaded images, actual hover and all first activations');
      assert.equal(details.title,'The Trust | Somniel');
      assert.equal(details.heading,'The Trust');
      assert.equal(details.pillars,3);
      assert.ok(details.status.includes('Draft · Unsigned · Unfunded') && details.confirmedDraft && details.ownership.includes('Only after valid execution'));
      assert.deepEqual([details.timeline,details.roles,details.flow,details.recipients,details.reviews,details.refs],[6,19,6,2,8,10]);
      assert.ok(details.text.includes(expected)&&details.text.includes('What is a dynasty trust?')&&details.text.includes('applicable law'));
      assert.equal(details.viewport,width);
      assert.ok(details.documentWidth<=width+1,JSON.stringify(details));
      assert.deepEqual(details.clipped,[]);
      await evaluate("Array.from(document.querySelectorAll('.trust-details summary')).forEach(s=>s.click());true");
      assert.equal(await evaluate("Array.from(document.querySelectorAll('.trust-details')).filter(d=>!d.open).length"),4);
      await evaluate("[...document.querySelectorAll('.trust-license-clause summary')].forEach(s=>s.click());true");
      assert.equal(await evaluate("document.querySelectorAll('.trust-license-clause:not([open])').length"),6);
      await evaluate("[...document.querySelectorAll('.trust-document-item[open]>summary,.trust-document-group[open]>summary')].reverse().forEach(s=>s.click());true");
      assert.equal(await evaluate("document.querySelectorAll('.trust-document-item[open],.trust-document-group[open]').length"),0);
      const trustPath=new URL('trust',base).pathname;
      if(width<768)await evaluate("document.querySelector('button[aria-label=\\\"Open navigation menu\\\"]').click()");
      const active=await until(`[...document.querySelectorAll('#root nav a')].some(a=>a.getAttribute('aria-current')==='page'&&new URL(a.href).pathname===${JSON.stringify(trustPath)}&&a.getBoundingClientRect().width>0)`,name+' '+width+' active trust nav');
      assert.ok(active);
      if(width<768)await evaluate("document.querySelector('button[aria-label=\\\"Close navigation menu\\\"]').click()");
      await until("document.querySelector('button[aria-label=\\\"Close navigation menu\\\"]')===null",name+' '+width+' mobile menu closed');
      for(const theme of ['light','dark']) {
        const current=await evaluate("document.documentElement.classList.contains('dark') ? 'dark' : 'light'");
        if(current!==theme) {
          const opposite=theme==='dark'?'dark':'light';
          await evaluate(`[...document.querySelectorAll('#root nav button')].find(b=>b.title==='Switch to ${opposite} mode'&&b.getBoundingClientRect().width>0).click()`);
          await until(`document.documentElement.classList.contains(${JSON.stringify(theme)})`,name+' '+width+' '+theme);
        }
        assert.equal(await evaluate("document.querySelector('.trust-pillar-grid').getBoundingClientRect().width>0"),true);
        if(theme==='dark') assert.equal(await evaluate("getComputedStyle(document.querySelector('.trust-ownership-card')).backgroundColor"),'rgb(25, 28, 36)');
        if(name==='canonical'&&[1200,390].includes(width)) {
          await evaluate("document.querySelector('.trust-portfolio').scrollIntoView({block:'start'}); true");
          await wait(150);
          const shot=await send('Page.captureScreenshot',{format:'png',fromSurface:true});
          await writeFile(join('trust-live-evidence',name+'-'+width+'-'+theme+'.png'),Buffer.from(shot.data,'base64'));
        }
      }
      await evaluate("document.querySelector('[data-testid=trust-page] .trust-link').click()");
      await until("document.querySelector('#root .public-section-hero h1')?.textContent.includes('Meet the Founders')",name+' '+width+' leadership link');
      assert.equal(await evaluate("document.querySelector('#root footer a[href$=\\\"/trust\\\"]')!==null"),true);
      await evaluate("document.querySelector('#root footer a[href$=\\\"/trust\\\"]').click()");
      await until("document.querySelector('#root [data-testid=trust-page]')!==null",name+' '+width+' footer return');
      await send('Page.bringToFront');await send('Emulation.setFocusEmulationEnabled',{enabled:true});
      const selectedPath=new URL('trust/portfolio/somniel-login/',base).pathname;
      assert.equal(await evaluate("document.querySelector('[data-app=\\\"Somniel Login\\\"]').focus();document.activeElement===document.querySelector('[data-app=\\\"Somniel Login\\\"]')"),true);
      await until("document.querySelector('[data-app=\\\"Somniel Login\\\"]').closest('.trust-portfolio-card').querySelector('.trust-portfolio-icon-label').textContent==='Somniel Login'",name+' '+width+' keyboard focus label');
      const enter=async()=>{await send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});await send('Input.dispatchKeyEvent',{type:'char',key:'Enter',code:'Enter',text:'\r',unmodifiedText:'\r',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});};
      await enter();
      await until("document.querySelector('[data-app=\\\"Somniel Login\\\"]').getAttribute('aria-pressed')==='true'",name+' '+width+' first keyboard activation');
      await enter();
      await until(`location.pathname===${JSON.stringify(selectedPath)}&&document.querySelector('h1')?.textContent==='Somniel Login'`,name+' '+width+' second keyboard activation');
      console.log('PORTFOLIO NAVIGATION',name,width,'first Enter reveals, second opens dedicated page');
      console.log('PASS',name,width,'actual Chrome; paired ownership row geometry, independent direct-ownership Vanguard branch, dashed license link, readiness and safeguards, Title Case labels, unchanged sentence-case question, charcoal hero, gold emblem, neutral dark ownership card, draft and conditional ownership, diagram, flow, four accordions, legal refs, nav/footer, light/dark, no clipping',JSON.stringify({heroWidth:details.heroWidth,heroHeight:details.heroHeight}));
    }
  }
} finally {
  socket?.close();chrome.kill('SIGTERM');await wait(500);
  if(chrome.exitCode===null)chrome.kill('SIGKILL');
  await rm(profile,{recursive:true,force:true,maxRetries:2}).catch(()=>{});
}
