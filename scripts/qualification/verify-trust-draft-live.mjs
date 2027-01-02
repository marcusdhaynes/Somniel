import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
const enamelHashes={"minternet":"7a133f417081d8d55088fc9a65ebe8b30a6d170d5bae23cc5c5438840983c819","somniel":"2dda0f728a0391701fa09adc30a4c6a8cc19e82d80125deb08e99d745c5f3be6","somniel-login":"99e9b4bcc79ff33dce204f8b32f5c4d16a7f3defab24daf283bcdfc590de5699","iris":"f56bc92936cc5f2faeb3645e6c95cd9f37bf9c2d236cada181276f44eefe5844","confluence":"116a8b4f9049367dbf0741a20441bd3bafc9b4fa3757bf7eb0a6de01b91e467b","metabolic":"d605b671c71190e3ee1d517a7056ab83d10a48779f6697821165d9fcd41b3700","proseu":"be9721bec75a64ae259e2ed06d6c8bfb82c0b3c014a19147a33f86eb2cfdf8ce","sdggold":"9c35c537914da0698e70eb017ecbe0d36f518545c7ef371d67e3bd0031baf9d4","plutrade":"b42352335138f6c68977afbbf90a6e23c171b3382c7908edcb1c02f32b095bd1","somn-coin":"39ad34645c3d92a9fdbfbab29b8947ec067b8674d3716ff2383040362dd0e07b","pheme":"5f4d62f5f960a8e4de4d1c044af2bdd3b79cd15f6a9badac0019bafd2b111f97","subversion":"afabdca79498c7ce1c0c2ba881db7772b95f7fa58346673622bfba7ca75b6e93","marmaladeum":"a28fc2844fd52633e10b74cd90e32927f676d1633f00c8ee0b0b4a5495885c4a","calliopen":"ddb892dc5cff16064d0e6f7a145dada4f36dec64cb5ae51217434e9edc7eff42","deltos":"c677c147dcd25bdd3af4ffe416d74aa833c5e7f426e4e9fa58931a629dd19377","mnemosyne":"770128915cafb1535069bd65561324d9c7d496efc76440576be0f80717fdb8d5","chatgptbackup":"c0d93c46221ad1f93a26e53791d746dd3b9065a7cabc354bbc317595c183080d","enumu":"0dd4d5dde350efb66a41c2e8e154cdc43de465b956e03bd498ec7e64fb7b93eb","axiom":"8d581625df7e336c66faed79ca928b8dabc18a5ccc526c5cd6b7a635f14e5625","calypso":"789b411df974071c4433fc3eae8a35f2b18a4dcc7892779e7908164a55ba4a7a","seneternal":"35eda75ccecf866c891d301d8edab54a6762e8cabbeb7ae5af99a5bd6d65fab6","starborn":"580d460f107d3186b88538333fc8c08a68fb55de6bba052497038f3a5e321534","wishless":"80059ec1cce25bca222f2810742e9c91bc539afa7887cbd8e0b9591e7ec5acc9","amal-coin":"815d2e38778c57d10be299ae4a85ff60e42c762559aaf0340328b6c9640667ee","cern-coin":"9a1c11cbe86cdc99afd5ccd00c4ad898dd1ba81058b90212ac6f48f02a183db0","scholarship":"c9eb3f35b78ef788d1b887727a057bab62f8bd97ce87c24f022189501df023bc"};
const portfolioHashes={"minternet":"1f082191aa52b9d3c38e102b9d5cd6ec89016ed1d4f53c29adc689801ba660a9","somniel":"898dabf718dcf1d89e5a3aded7c26209e13cb3920a178024b0611ab949e16a5f","somniel-login":"fa2cd8e3cc88e9e73ccbe42f0b7d65b38eeaa4109f485ca0ac4f6377b44a3582","iris":"0a17670fe0bb4e84fcd2921b8e5fddb8bb6cbfeb8ccd18112c57830097472ff5","confluence":"a19a3e8ca9510ca50153525168ba369ba8ca65c68a298c8072c2fe68ce3b06b8","metabolic":"240263ceb62760658c9f495011083badffce58db145fa47fdf70baf88a9ddf9d","proseu":"c3fd833ae096ea64dcdc1f981b770fa432e82d39d75985f876d9777996630366","sdggold":"e5cc44a5e22ec8706499ed91519cb855f872176d758529175f7f6c2cf5eb7a21","plutrade":"a85699ca61532f11bcc79f85e232106851731725011a036da5ede081d16e4e5c","somn-coin":"24c4b862414385d53b0d38b7a430e478001a8a18f2afad0c7e6666dd7fe1c131","pheme":"fc42cbb72074d07505e490d62117a8ee892297bc50648363a99eb5eb419306d1","subversion":"34503b3468ab588857ba1ffaac72c580d20d1fd948d9a7be6de619c257703503","marmaladeum":"e820082d1ab65d08410a7e7e985e447707bab701cd48c41090433ab0fc0007ef","calliopen":"4bc134080b559d2317d3bb46adca6030df5a715e7e995c23919aa68740d86ccc","deltos":"faa24be7d2af4c9f5464f61a205ba18d72eba7901df0b257706d2f4a458f9a66","mnemosyne":"903b030dfa620fe6c6ea80d576ebbd79575f7521d658f19c4bf4122e239901df","chatgptbackup":"5d4fe68ec4d9c42d63e695fe0e4ce1cf21b58f7b0029e929b3f8a01dfc154683","enumu":"da365d7683ae15a55bdf4c8b638d7cef07637bba621ce4474dfecdc9bbe8b266","axiom":"cd61a89712dff334b132a00ab29f8a3c7c93632ee5f60ac904528250eaa94307","calypso":"fe9f8486d7d8d97908f7e324c60505f20d585ccca1d3e61620adbf3cd3ef90c3","seneternal":"044ece7816ff7b454e84c6668c74cf3410386a1ad790ff8ae4fbfc58ab4fdfd0","starborn":"cb9aa6b926714a886796113dc418ff50a167aa9f238331a6ac5a37928294780a","wishless":"bc0602880639e1f726ef9f1ec96d7e784b195dc56eedb1d1aaa2b50b3985680c","amal-coin":"3cff88ba4e4fc5b583362156b6817ce4a272b24a09a266bef7228b274c81b0e2","cern-coin":"053e82fd192c97608522821b9f203f70eede1f5fcc11cf79ac66821e114ab2cb"};
const priorPortfolioHashes={"minternet":"e6e051633a2625180b3d04b4aae83ab9542e1e65222372fdd800d50abb105261","somniel":"49b1758736e2a91d7eb26d493954d534adb15b5dd3cdffc41d8cd95334770893","somniel-login":"78a1adc41feff24831001a2356cb51eef6ffa26968087d8b5370244252924a3a","iris":"6dff2ad26d1830f14622717711bd68ab186a5c5c34a58c03f3354e87073fa4a1","confluence":"7358e4ccb0558366a644bd9266f7c393397fc79a555d68037c3469591440f971","metabolic":"fc3e153cc29a888542171a79280978e3ede657412479b7b26dbd33be38a8f1f1","proseu":"2035c3870db6cec1f0aef7b78739968814e9bd568d55eafea9c910e8a5bba43c","sdggold":"6ae90fd1b38353b89a14d97166225ad3fc64a39d26a8e9a6e7ae077a514226f1","plutrade":"a2d95c67bdf65676d8fdc375aeed685311f1014e263473e7129e49a03107fa01","somn-coin":"24c4b862414385d53b0d38b7a430e478001a8a18f2afad0c7e6666dd7fe1c131","pheme":"83545f97641397e5a5feb3eb565bb5b26cc226f48a23bef39aa600b575afc574","subversion":"9b2f03f4ecf98a03601ef184ee97737275c7e6bc897cd21e669a284505cc202a","marmaladeum":"31108a6f05964cf144e916d4881ac09101a08c87a566d9a71380e194d3a1c12c","calliopen":"36fc81dfc2738880f4032e2f3236b707a909e91423cb1438075bb7fae0d0baf1","deltos":"46d0461cc5c689d23cf064a52d7f5bf7002134e30a3fcdf84d42208a783b8154","mnemosyne":"554a867846101d3e4473f4ca2fb4d64a466659e43faf014d48d685cf7a7b1931","chatgptbackup":"06d483549a96f97c0b6c12fffd9394ea9f9fa627110dd5a6ffc5719342e84bd3","enumu":"d6b33e223385d7c259bc2ca7fb1c1dec1e79d1e7be5920ff10abea02660add21","axiom":"78f414c02291a9bf4df4ddc531a52ba8c40b0db3341e5858f36497c07a52c534","calypso":"697cbc890827f133df30712924fe9ffcc0dedf194846a5d3c7c396d48cef86a3","seneternal":"044ece7816ff7b454e84c6668c74cf3410386a1ad790ff8ae4fbfc58ab4fdfd0","starborn":"cb9aa6b926714a886796113dc418ff50a167aa9f238331a6ac5a37928294780a","wishless":"b543f772742d411cd88308cb53c6eacd41615e9143fbc34988af1405781313a8","amal-coin":"3cff88ba4e4fc5b583362156b6817ce4a272b24a09a266bef7228b274c81b0e2","cern-coin":"053e82fd192c97608522821b9f203f70eede1f5fcc11cf79ac66821e114ab2cb"};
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
      if(status===200&&html.includes('background:#161b26;border:1px solid #8e7e5a')&&html.includes(expected)&&html.includes('Intended Holdings LLC Membership Interest')&&html.includes('Somniel Vanguard LLC')&&html.includes('Veteran-Controlled Contracting Branch')&&html.includes('Cashflow Hierarchy')&&html.includes('Proposed Portfolio Structure')&&html.includes('CERN COIN')&&html.includes('Scholarship')&&html.includes('Proposed Software License Framework')&&html.includes('Proposed Legal Document Center')&&html.includes('trust-static-portfolio')&&html.includes('data:image/svg+xml')&&html.includes('somniel-enamel'))break;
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
  const directoryManifestResponse=await fetch(new URL('scholarship-data/manifest.json',base),{cache:'no-store',signal:AbortSignal.timeout(20000)});assert.equal(directoryManifestResponse.status,200);const manifestBytes=await directoryManifestResponse.text();assert.equal(sha256(manifestBytes),'61e86d9729564883fafef4c4ebae30e8a1b8d6a5d8730995fdeda05c58fc3b24');const directoryManifest=JSON.parse(manifestBytes);const directoryFiles=Object.entries(directoryManifest.files);assert.equal(directoryFiles.length,252);for(let i=0;i<directoryFiles.length;i+=6)await Promise.all(directoryFiles.slice(i,i+6).map(async([file,hash])=>{let payload,code,lastError;for(let attempt=0;attempt<3;attempt++){try{const data=await fetch(new URL('scholarship-data/'+file,base),{cache:'no-store',signal:AbortSignal.timeout(20000)});code=data.status;payload=await data.text();lastError=null;if(code===200||code<500&&code!==429)break;}catch(e){lastError=e;}await new Promise(r=>setTimeout(r,250*(attempt+1)));}if(lastError)throw lastError;assert.equal(code,200,file);assert.equal(sha256(payload),hash,file);}));console.log('GLOBAL DIRECTORY LIVE',name,directoryManifest.institutionCount,directoryManifest.countryCount,directoryManifest.currencyCount,directoryFiles.length);
  const icons=[{"name":"Minternet","slug":"minternet","kind":"app","color":"#4e8de6","route":"minternet"},{"name":"Somniel","slug":"somniel","kind":"app","color":"#d7ad67","route":""},{"name":"Somniel Login","slug":"somniel-login","kind":"app","color":"#9684e0","route":null},{"name":"Iris","slug":"iris","kind":"app","color":"#d475b9","route":"iris"},{"name":"Confluence","slug":"confluence","kind":"app","color":"#5dbac9","route":"confluence"},{"name":"MeTABolic","slug":"metabolic","kind":"app","color":"#f28c55","route":"metabolic"},{"name":"ProSeU","slug":"proseu","kind":"app","color":"#9c74c7","route":"proseu"},{"name":"SDGGold","slug":"sdggold","kind":"app","color":"#e2c84f","route":"sdggold"},{"name":"PluTrade","slug":"plutrade","kind":"app","color":"#40bf99","route":"plutrade"},{"name":"SOMN COIN","slug":"somn-coin","kind":"coin","color":"#c8a369","route":null},{"name":"Pheme","slug":"pheme","kind":"app","color":"#f06270","route":"pheme"},{"name":"Subversion","slug":"subversion","kind":"app","color":"#719ed2","route":"subversion"},{"name":"Marmaladeum","slug":"marmaladeum","kind":"app","color":"#f5ab42","route":"marmaladeum"},{"name":"Calliopen","slug":"calliopen","kind":"app","color":"#b78860","route":"calliopen"},{"name":"Deltos","slug":"deltos","kind":"app","color":"#7e9ee0","route":"deltos"},{"name":"Mnemosyne","slug":"mnemosyne","kind":"app","color":"#56c1ac","route":"mnemosyne"},{"name":"ChatGPT Backup","slug":"chatgptbackup","kind":"app","color":"#97c572","route":"chatgptbackup"},{"name":"Enumu","slug":"enumu","kind":"app","color":"#cf91de","route":"enumu"},{"name":"Axiom","slug":"axiom","kind":"app","color":"#de6e65","route":"axiom"},{"name":"Calypso","slug":"calypso","kind":"app","color":"#699fbd","route":"calypso"},{"name":"Seneternal","slug":"seneternal","kind":"game","color":"#b67f43","route":"seneternal"},{"name":"Starborn","slug":"starborn","kind":"game","color":"#676be2","route":"starborn"},{"name":"Wishless","slug":"wishless","kind":"game","color":"#a6a079","route":"wishless"},{"name":"AMAL COIN","slug":"amal-coin","kind":"coin","color":"#df8d9f","route":null},{"name":"CERN COIN","slug":"cern-coin","kind":"coin","color":"#81c8d9","route":null},{"name":"Scholarship","slug":"scholarship","kind":"app","color":"#d8a968","route":"scholarship"}];
  const iconChecks=await Promise.all(icons.map(async icon=>{
    const image=await fetch(new URL('trust/portfolio-icons/'+icon.slug+'.svg',base),{cache:'no-store',signal:AbortSignal.timeout(20000)});
    assert.equal(image.status,200,icon.name);const svg=await image.text();assert.ok(svg.includes('<svg')&&svg.includes(icon.color),icon.name);
    if(icon.slug!=='scholarship')assert.equal(sha256(svg),portfolioHashes[icon.slug],icon.name+' live stitched SVG bytes');
    const enamel=await fetch(new URL('trust/portfolio-icons/enamel/'+icon.slug+'.svg',base),{cache:'no-store',signal:AbortSignal.timeout(20000)});assert.equal(enamel.status,200);assert.equal(sha256(await enamel.text()),enamelHashes[icon.slug],icon.name+' live enamel SVG bytes');
    if(icon.kind==='app')assert.ok(sha256(svg)!==priorPortfolioHashes[icon.slug]&&svg.includes('filled-fabric')&&svg.includes('cream-woven')&&svg.includes('applique-shadow'));
    else if(icon.slug==='wishless')assert.ok(sha256(svg)!==priorPortfolioHashes[icon.slug]&&svg.includes('data:image/jpeg;base64,')&&svg.includes('<image'));
    else assert.equal(sha256(svg),priorPortfolioHashes[icon.slug]);
    const route=icon.route===null?'trust/portfolio/'+icon.slug+'/':icon.route===''?'':icon.route+'/';
    const response=await fetch(new URL(route,base),{cache:'no-store',signal:AbortSignal.timeout(20000),redirect:icon.route===null?'follow':'manual'});
    assert.ok(response.status===200||[301,302,307,308].includes(response.status),icon.name+' route '+response.status);
    if(icon.route===null){const detail=await response.text();assert.ok(detail.includes(icon.name)&&detail.includes('Return to Trust Portfolio'),icon.name+' detail '+response.status+' '+response.url+' '+detail.slice(0,160));}
    return icon.name;
  }));
  assert.equal(iconChecks.length,26);console.log('PORTFOLIO ASSETS AND ROUTES',name,iconChecks.length);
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
      const timer=setTimeout(()=>{socket.removeEventListener('message',handle);reject(Error(method+' timed out'));},method==='Runtime.evaluate'?60000:12000);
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
    const officialBrand=await fetch(new URL('brand/somniel.png',base));assert.ok(officialBrand.ok,name+' crest HTTP');const original=Buffer.from(await officialBrand.arrayBuffer());assert.equal(original.length,98098);assert.equal(createHash('sha1').update('blob '+original.length+'\0').update(original).digest('hex'),'608d4e403daa28823705c35dc8146c9de1b25068',name+' exact original Library PNG');assert.equal(original.readUInt32BE(16),829);assert.equal(original.readUInt32BE(20),1201);assert.equal(original[25],6);
    for(const width of [1920,1629,1200,1024,900,871,820,390,320]) {
      const height=width===1629?1396:900;await send('Emulation.setDeviceMetricsOverride',{width,height,screenWidth:width,screenHeight:height,deviceScaleFactor:1,mobile:false});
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
      const labels=["Stewardship across Generations","Built for Generations.","Intended Holdings LLC Membership Interest","Three Defining Features","Legal Form","Time Horizon","Tax Classification","From Proposal to Operation","Draft Prepared","Current Stage","Review & Execute","Not Completed","Fund & Transfer","Proposed Ownership & Governance","Grantor / Settlor","Establishes and Proposes Funding","Fiduciary Administration","Proposed 100% Trust Ownership","Company Management","LLC Operations","Beneficial Interests","How Distributions Are Intended to Flow","LLC Distributable Income","Lawful LLC Distribution","Trust Administration","Proposed Beneficiary Provisions","Additional Beneficiaries","Governance, Continuity & Accountability","Trustee Oversight","Protector Powers","Management Succession","Conflicts & Records","Professional Review before Implementation","Wyoming Law and Administration","Retained Rights and Tax","Transfer and Creditor Obligations","Separate Work Authorization","Official Legal References","Property · W.S. 34-1-139 (Conditional Duration)","Grantor and Irrevocable Trust Classifications","Current Status","Proposed, Not Current","The Long View","The Proposed Trust Type","07 / Before Implementation","Draft · Unsigned · Unfunded","What is a dynasty trust?"];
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
      assert.deepEqual(portfolio.groups,[["Somniel Platforms",["Minternet","Somniel","Somniel Login"]],["Somniel Communications",["Iris","Confluence"]],["Somniel Health",["MeTABolic"]],["Somniel Education",["ProSeU","SDGGold"]],["Somniel Investments",["PluTrade","SOMN COIN"]],["Somniel Media",["Pheme","Subversion","Marmaladeum","Calliopen"]],["Somniel Productivity",["Deltos","Mnemosyne","ChatGPT Backup","Enumu","Axiom","Calypso"]],["Somniel Games",["Seneternal","Starborn","Wishless"]],["Somniel Humanitarian",["AMAL COIN","CERN COIN","Scholarship"]]]);
      assert.ok(portfolio.order&&portfolio.connector.includes('Potential Direct Commercial Receipts to Holdings')&&portfolio.text.includes('Humanitarian funds')&&portfolio.text.includes('not automatically distributable profits'));
      assert.ok(Math.abs(portfolio.collection.left-portfolio.holdings.left)<=.75&&Math.abs(portfolio.collection.width-portfolio.holdings.width)<=.75&&portfolio.collection.bottom<=portfolio.holdings.top&&(width<=760||portfolio.collection.right<=portfolio.prime.left));
      assert.deepEqual(portfolio.clipped,[]);
      console.log('PORTFOLIO GEOMETRY',name,width,portfolio.groups.length,portfolio.groups.flatMap(g=>g[1]).length,'Holdings-only collection');
      const iconData=await evaluate("[...document.querySelectorAll('.trust-portfolio-icon-button')].map(b=>({name:b.dataset.app,kind:b.dataset.kind,color:b.dataset.color,href:b.dataset.href,src:b.querySelector('img').src,loaded:b.querySelector('img').complete&&b.querySelector('img').naturalWidth>0}))");
      assert.equal(iconData.length,26);
      const byName=Object.fromEntries([["Minternet","minternet"],["Somniel","somniel"],["Somniel Login","somniel-login"],["Iris","iris"],["Confluence","confluence"],["MeTABolic","metabolic"],["ProSeU","proseu"],["SDGGold","sdggold"],["PluTrade","plutrade"],["SOMN COIN","somn-coin"],["Pheme","pheme"],["Subversion","subversion"],["Marmaladeum","marmaladeum"],["Calliopen","calliopen"],["Deltos","deltos"],["Mnemosyne","mnemosyne"],["ChatGPT Backup","chatgptbackup"],["Enumu","enumu"],["Axiom","axiom"],["Calypso","calypso"],["Seneternal","seneternal"],["Starborn","starborn"],["Wishless","wishless"],["AMAL COIN","amal-coin"],["CERN COIN","cern-coin"],["Scholarship","scholarship"]]);
      for(const icon of iconData){const svg=decodeURIComponent(icon.src.slice(icon.src.indexOf(',')+1));assert.equal(sha256(svg),enamelHashes[byName[icon.name]],icon.name+' rendered enamel bytes');}
      console.log('PATCH ICON BYTES',name,width,'26 charcoal enamel icons, exact original stitched collection separately verified');assert.equal(new Set(iconData.map(i=>i.src)).size,26);assert.ok(iconData.every(i=>i.loaded&&i.href));
      assert.deepEqual(iconData.reduce((acc,i)=>({...acc,[i.kind]:(acc[i.kind]||0)+1}),{}),{app:20,coin:3,game:3});
      const hoverLocation=await evaluate("(()=>{const b=document.querySelector('[data-app=Minternet]');b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()");
      await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:hoverLocation.x,y:hoverLocation.y});
      await until("document.querySelector('[data-app=Minternet]').closest('.trust-portfolio-card').querySelector('.trust-portfolio-icon-label').textContent==='Minternet'",name+' '+width+' actual hover label');
      await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:0,y:0});
      for(const icon of iconData){
        const result=await evaluate(`(async()=>{const b=[...document.querySelectorAll('.trust-portfolio-icon-button')].find(x=>x.dataset.app===${JSON.stringify(icon.name)}),before=location.href;b.click();await new Promise(r=>setTimeout(r,45));const label=b.closest('.trust-portfolio-card').querySelector('.trust-portfolio-icon-label'),style=getComputedStyle(label);return {selected:b.getAttribute('aria-pressed'),label:label.textContent,unchanged:before===location.href,color:style.backgroundColor,textColor:style.color,shadow:style.boxShadow}})()`);
        assert.ok(result.selected==='true'&&result.label===icon.name&&result.unchanged,icon.name);
        const rgb=[1,3,5].map(i=>parseInt(icon.color.slice(i,i+2),16)).join(', ');
        assert.equal(result.color,'rgb('+rgb+')',icon.name);assert.equal(result.textColor,'rgb(9, 9, 10)');assert.ok(result.shadow.includes('inset'));
      }
      console.log('PORTFOLIO ICONS',name,width,'26 unique loaded images, exact beveled accent labels, actual hover and all first activations');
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
      assert.equal(await evaluate("Array.from(document.querySelectorAll('#root a')).some(a=>a.href.endsWith('/founders')||a.href.endsWith('/founders/'))"),false);
      await send('Page.navigate',{url:new URL('projects/',base).href});
      await until("Array.from(document.querySelectorAll('#root a')).some(a=>a.href.endsWith('/scholarship/'))",name+' '+width+' Projects scholarship link');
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
      await send('Page.navigate',{url:new URL('scholarship/',base).href});await until("document.querySelector('[data-testid=scholarship-document]')?.contentDocument?.querySelector('#worksheet')!==null&&!!document.querySelector('[data-testid=scholarship-document]')?.contentDocument?.querySelector('#worksheet')",name+' '+width+' direct scholarship page');
      const widthProof=async()=>{await until("!!document.querySelector('[data-site-content]')?.firstElementChild",name+' '+width+' first subpage content');const g=await evaluate("(()=>{const e=document.querySelector('[data-site-content]'),r=e?.getBoundingClientRect(),w=document.body.clientWidth,v=document.documentElement.clientWidth,nav=document.querySelector('#root nav'),first=e?.firstElementChild,header=nav?.getBoundingClientRect().bottom,documentTop=first?first.getBoundingClientRect().top+window.scrollY:null;return r?{width:r.width,left:r.left,right:r.right,w,v,scroll:document.documentElement.scrollWidth,header,documentTop,gap:documentTop-header}:null})()");assert.ok(g&&g.v-g.w<=4.1&&g.w<=g.v+1&&Math.abs(g.width-g.w*.8)<=1.1&&Math.abs(g.left-g.w*.1)<=1.1&&Math.abs(g.w-g.right-g.w*.1)<=1.1&&g.scroll<=g.v+2&&g.gap>=10,name+' '+width+' 80-percent width and positive fixed-header clearance '+JSON.stringify(g));return g;};
      const scholarshipGeometry=await widthProof();

      const brandProof=async()=>{
        await until("(()=>{const imgs=[document.querySelector('[data-testid=somniel-header-logo]'),document.querySelector('[data-testid=somniel-footer-logo]')];return imgs.every(i=>i?.complete&&i.naturalWidth>0)})()",name+' '+width+' exact logo visible');
        const proof=await evaluate("(()=>{const f=document.querySelector('[data-testid=somniel-footer]'),r=f.getBoundingClientRect(),c=f.querySelector('.somniel-footer-inner'),imgs=[document.querySelector('[data-testid=somniel-header-logo]'),document.querySelector('[data-testid=somniel-footer-logo]')],links=[...f.querySelectorAll('a')];return {height:r.height,padding:getComputedStyle(c).padding,links:links.map(a=>a.textContent),clip:links.some(a=>{const b=a.getBoundingClientRect();return b.left<r.left-1||b.right>r.right+1||b.top<r.top-1||b.bottom>r.bottom+1||b.height<24}),overflow:f.scrollWidth>f.clientWidth+1,logos:imgs.map(i=>{const b=i.getBoundingClientRect();return {url:i.src,ratio:i.naturalWidth/i.naturalHeight,naturalW:i.naturalWidth,naturalH:i.naturalHeight,w:b.width,h:b.height}}),copyright:f.textContent.includes('All rights reserved.')}})()");
        assert.ok(proof.height<=(width>760?46:82)&&proof.padding==='6px'&&!proof.clip&&!proof.overflow&&proof.copyright&&['Somniel','Subsidiaries','Trust','Projects','Privacy','Terms','Cookies'].every(l=>proof.links.includes(l))&&!proof.links.includes('Scholarship')&&!proof.links.includes('Founders')&&proof.logos.every(i=>new URL(i.url).pathname===new URL('brand/somniel.png',base).pathname&&new URL(i.url).hostname=== (name==='pages'?'marcusdhaynes.github.io':new URL(i.url).hostname)&& (name==='pages'||['somniel.com','www.somniel.com'].includes(new URL(i.url).hostname))&&i.naturalW===829&&i.naturalH===1201&&Math.abs(i.w/i.h-829/1201)<=.02),name+' '+width+' branded compact footer '+JSON.stringify(proof));
        return proof;
      };
      const footerProof=await brandProof();
      if(name==='canonical'&&[1920,1629,390,320].includes(width)){
        await evaluate("window.scrollTo({top:0,behavior:'instant'});true");
        const image=await send('Page.captureScreenshot',{format:'png',fromSurface:true});await writeFile(join('trust-live-evidence','scholarship-header-crest-'+width+'.png'),Buffer.from(image.data,'base64'));
      }
      console.log('SCHOLARSHIP HEADER CLEARANCE',name,width,JSON.stringify(scholarshipGeometry));

      console.log('FOOTER LIVE',name,width,JSON.stringify(footerProof));
      if(name==='canonical'&&[1920,390,320].includes(width)){
        await evaluate("document.querySelector('[data-testid=somniel-footer]').scrollIntoView({block:'end',behavior:'instant'});true");
        const shot=await send('Page.captureScreenshot',{format:'png',fromSurface:true});await writeFile(join('trust-live-evidence','brand-footer-'+width+'.png'),Buffer.from(shot.data,'base64'));
        await evaluate("window.scrollTo({top:0,behavior:'instant'});true");
      }

      assert.ok(await evaluate("(()=>{const d=document.querySelector('[data-testid=scholarship-document]').contentDocument;return d.querySelector('h1').textContent==='Scholarship'&&d.body.textContent.includes('Applications Not Yet Open')&&d.body.textContent.includes('Scholarship Application')&&!d.body.textContent.includes('Fictional Details')&&d.documentElement.scrollWidth<=d.documentElement.clientWidth+2&&!!document.querySelector('#root nav')})()"));
      assert.ok(await evaluate("(()=>{const d=document.querySelector('[data-testid=scholarship-document]').contentDocument;return d.querySelector('meta[http-equiv=Content-Security-Policy]').content.includes(\"form-action 'none'\")&&d.querySelectorAll('input[type=file]').length===0})()"));
      await send('Page.bringToFront');await send('Emulation.setFocusEmulationEnabled',{enabled:true});
      await evaluate("document.querySelector('[data-testid=scholarship-document]').contentDocument.querySelector('#application-accordion>summary').focus()");await enter();
      await until("document.querySelector('[data-testid=scholarship-document]').contentDocument.querySelector('#application-accordion').open",name+' '+width+' application accordion keyboard open');
      await until("document.querySelector('[data-testid=scholarship-document]').contentDocument.querySelectorAll('[data-country=residence] [data-country-list] button').length>200",name+' '+width+' directory loaded');
      const layout=await evaluate(`(()=>{const frame=document.querySelector('[data-testid=scholarship-document]'),sd=frame.contentDocument,form=sd.querySelector('#worksheet'),styles=sd.defaultView.getComputedStyle,proof=[];for(const step of [...form.querySelectorAll('.application-step')].slice(0,4)){step.open=true;const rows=[];for(const field of step.querySelectorAll('.field-grid>.field-row')){const label=field.querySelector(':scope>.field-label'),control=field.querySelector(':scope>input:not([type=hidden]),:scope>select,:scope>.picker,:scope>.money-input');if(!label||!control)throw Error('Field missing '+field.innerHTML);const a=label.getBoundingClientRect(),b=control.getBoundingClientRect();if(!label.title||styles(label).whiteSpace!=='nowrap'||label.scrollHeight>label.clientHeight+1||Math.abs(a.height-18)>1||Math.abs(b.height-36)>1||Math.abs(b.top-a.bottom-4)>1)throw Error('Misaligned '+label.textContent+' '+JSON.stringify({a:a.toJSON(),b:b.toJSON()}));let row=rows.find(r=>Math.abs(r.top-a.top)<1);if(!row){row={top:a.top,controlTop:b.top,bottom:b.bottom,count:0};rows.push(row)}if(Math.abs(row.controlTop-b.top)>1||Math.abs(row.bottom-b.bottom)>1)throw Error('Unaligned row');row.count++}proof.push(rows.map(r=>r.count))}return {proof,removed:!form.elements['Adult eligibility acknowledged']&&sd.body.textContent.includes('18 or older'),titleCase:[...form.elements['Education status'].options].some(o=>o.textContent==='Graduate Applying to Further Study'&&o.value==='Graduate applying to further study')}})()`);
      assert.ok(layout.removed&&layout.titleCase,name+' '+width+' consent and Title Case');if(width===1629)assert.deepEqual(layout.proof,[[5],[5,5,1],[3,3],[4,4]]);
      await until("(()=>{const f=document.querySelector('[data-testid=scholarship-document]');return Math.abs(f.clientHeight-f.contentDocument.querySelector('main').getBoundingClientRect().bottom-4)<=4})()",name+' '+width+' stable geometry before dropdown');
      await evaluate("document.querySelector('[data-testid=scholarship-document]').contentDocument.querySelector('[data-country=residence] .picker>summary').scrollIntoView({block:'center',behavior:'instant'})");
      const overlayBefore=await evaluate("(()=>{const f=document.querySelector('[data-testid=scholarship-document]');return [f.clientHeight,f.contentDocument.querySelector('main').getBoundingClientRect().height]})()");
      await evaluate("document.querySelector('[data-testid=scholarship-document]').contentDocument.querySelector('[data-country=residence] .picker>summary').focus()");await enter();
      await until("document.querySelector('[data-testid=scholarship-document]').contentDocument.querySelector('[data-country=residence] .picker').open",name+' '+width+' country dropdown keyboard open');
      await until("(()=>{const d=document.querySelector('[data-testid=scholarship-document]').contentDocument,l=d.querySelector('[data-country=residence] [data-country-list]');return l.scrollHeight>l.clientHeight&&l.clientHeight>100})()",name+' '+width+' country list layout');
      const overlayAfter=await evaluate("(()=>{const f=document.querySelector('[data-testid=scholarship-document]'),d=f.contentDocument,p=d.querySelector('[data-country=residence] .picker-body'),r=p.getBoundingClientRect();return {size:[f.clientHeight,d.querySelector('main').getBoundingClientRect().height],absolute:d.defaultView.getComputedStyle(p).position==='absolute',within:r.left>=-1&&r.right<=f.clientWidth+1}})()");assert.deepEqual(overlayAfter.size,overlayBefore,name+' '+width+' overlay reflow');assert.ok(overlayAfter.absolute&&overlayAfter.within);console.log('LIVE ALIGNED SCHOLARSHIP',name,width,JSON.stringify(layout.proof),'no dropdown reflow');
      const compact=await evaluate("(()=>{const f=document.querySelector('[data-testid=scholarship-document]'),sd=f.contentDocument,sw=f.contentWindow,els=[...sd.querySelectorAll('header,section,.card,.notice,.application-step>summary,.step-content,.budget-summary,.verification-checklist,[data-country=residence] .picker-body')],list=sd.querySelector('[data-country=residence] [data-country-list]');const bad=els.filter(e=>!['paddingTop','paddingRight','paddingBottom','paddingLeft'].every(k=>sw.getComputedStyle(e)[k]==='16px')).map(e=>e.className||e.tagName);list.scrollIntoView({block:'center',behavior:'instant'});const q=list.getBoundingClientRect(),fr=f.getBoundingClientRect();return {bad,controlInset:['paddingTop','paddingRight','paddingBottom','paddingLeft'].every(k=>sw.getComputedStyle(sd.querySelector('[data-country=residence] .picker>summary'))[k]==='8px'),outer:getComputedStyle(document.documentElement).scrollbarWidth,inner:sw.getComputedStyle(sd.documentElement).scrollbarWidth,list:sw.getComputedStyle(list).scrollbarWidth,overflow:sw.getComputedStyle(list).overflowY,x:fr.left+q.left+q.width/2,y:fr.top+q.top+q.height/2,padding:els.length}})()");
      assert.ok(compact.bad.length===0&&compact.controlInset&&compact.outer==='none'&&compact.inner==='none'&&compact.list==='none'&&compact.overflow==='auto',name+' '+width+' compact scrollbar/layout proof '+JSON.stringify(compact));
      await until("(()=>{const f=document.querySelector('[data-testid=scholarship-document]');return f.clientHeight>=f.contentDocument.querySelector('main').getBoundingClientRect().bottom-1})()",name+' '+width+' stable expanded list iframe');
      let wheelMoved=false;let wheelHit;
      for(let attempt=0;attempt<3&&!wheelMoved;attempt++){
        await evaluate("document.querySelector('[data-testid=scholarship-document]').contentDocument.querySelector('[data-country=residence] [data-country-list]').scrollIntoView({block:'center',behavior:'instant'});true");await wait(160);
        wheelHit=await evaluate("(()=>{const f=document.querySelector('[data-testid=scholarship-document]'),d=f.contentDocument,l=d.querySelector('[data-country=residence] [data-country-list]'),q=l.getBoundingClientRect(),fr=f.getBoundingClientRect(),p=l.closest('.picker-body').getBoundingClientRect(),lx=(Math.max(q.left,p.left)+Math.min(q.right,p.right))/2,ly=(Math.max(q.top,p.top,-fr.top)+Math.min(q.bottom,p.bottom,innerHeight-fr.top))/2,x=fr.left+lx,y=fr.top+ly;return {x,y,outer:document.elementFromPoint(x,y)===f,inner:l.contains(d.elementFromPoint(lx,ly)),top:l.scrollTop}})()");
        if(wheelHit.top>40){wheelMoved=true;break;}
        if(!wheelHit.outer||!wheelHit.inner||wheelHit.x<=0||wheelHit.x>=width||wheelHit.y<=0||wheelHit.y>=height)continue;
        await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:Math.round(wheelHit.x),y:Math.round(wheelHit.y)});
        await send('Input.dispatchMouseEvent',{type:'mouseWheel',x:Math.round(wheelHit.x),y:Math.round(wheelHit.y),deltaX:0,deltaY:210});
        await wait(450);wheelMoved=await evaluate("document.querySelector('[data-testid=scholarship-document]').contentDocument.querySelector('[data-country=residence] [data-country-list]').scrollTop>40");
      }
      assert.ok(wheelMoved,name+' '+width+' hidden list real wheel scroll '+JSON.stringify(wheelHit));
      if(name==='canonical'&&[1920,390,320].includes(width)){const shot=await send('Page.captureScreenshot',{format:'png',fromSurface:true});await writeFile(join('trust-live-evidence','scholarship-compact-dropdown-'+width+'.png'),Buffer.from(shot.data,'base64'));}

      // Foreground keyboard smoke: ArrowDown transfers actual focus into the search field, Escape restores it.
      const keypress=async(key,code,n)=>{await send('Input.dispatchKeyEvent',{type:'rawKeyDown',key,code,windowsVirtualKeyCode:n,nativeVirtualKeyCode:n});await send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:n,nativeVirtualKeyCode:n});};
      await keypress('Escape','Escape',27);await until("!document.querySelector('[data-testid=scholarship-document]').contentDocument.querySelector('[data-country=residence] .picker').open",name+' '+width+' Escape closes directory');
      await evaluate("document.querySelector('[data-testid=scholarship-document]').contentDocument.querySelector('[data-country=residence] .picker>summary').focus()");
      await keypress('ArrowDown','ArrowDown',40);await until("(()=>{const d=document.querySelector('[data-testid=scholarship-document]').contentDocument;return d.querySelector('[data-country=residence] .picker').open&&d.activeElement===d.querySelector('[data-country=residence] [data-search]')})()",name+' '+width+' ArrowDown focuses directory search');
      await keypress('Escape','Escape',27);await until("(()=>{const d=document.querySelector('[data-testid=scholarship-document]').contentDocument;return !d.querySelector('[data-country=residence] .picker').open&&d.activeElement===d.querySelector('[data-country=residence] .picker>summary')})()",name+' '+width+' Escape restores summary focus');
      await evaluate("document.querySelector('[data-testid=scholarship-document]').contentDocument.querySelector('#application-accordion>summary').focus()");await enter();
      await until("!document.querySelector('[data-testid=scholarship-document]').contentDocument.querySelector('#application-accordion').open",name+' '+width+' application accordion keyboard close');
      await evaluate("window.scrollTo({top:0,behavior:'instant'});true");
      await send('Input.dispatchMouseEvent',{type:'mouseWheel',x:Math.round(width*.94),y:450,deltaX:0,deltaY:360});
      await until("document.scrollingElement.scrollTop>100",name+' '+width+' hidden outer scrollbar wheel scroll');
      await evaluate("window.scrollTo({top:0,behavior:'instant'});true");

      const globalForm=await evaluate("(async()=>{const frame=document.querySelector('[data-testid=scholarship-document]'),sd=frame.contentDocument,sw=frame.contentWindow,sf=sd.querySelector('#worksheet'),timeout=18000;\n      const opening=sd.querySelector('#application-accordion');if(opening.open)throw Error('Application should be an accordion initially closed');opening.open=true;\n      if(!sd.querySelector('#founder .top-accordion')||[...sd.querySelectorAll('.top-accordion')].filter(d=>!d.open).length<2)throw Error('Administrative and guidance accordions missing or not closed');\n      const waitFor=async(predicate,label)=>{const deadline=Date.now()+timeout;while(!predicate()&&Date.now()<deadline)await new Promise(r=>setTimeout(r,60));if(!predicate())throw Error(label);};\n      const inputChange=(el,value)=>{el.value=value;el.dispatchEvent(new sw.Event('input',{bubbles:true}));};\n      const chooseCountry=async(field,code,q)=>{\n        field.querySelector('[data-country-picker]').open=true;\n        const search=field.querySelector('[data-search]');inputChange(search,q);\n        const match=()=>[...field.querySelectorAll('[data-country-list] button')].find(b=>b.querySelector('small')?.textContent===code);\n        await waitFor(match,'Country picker missing '+code);match().click();\n        if(field.querySelector('[data-country-code]').value!==code)throw Error('Country selected incorrectly');\n      };\n      const residence=sd.querySelector('[data-country=residence]'),study=sd.querySelector('[data-country=study]');\n      await waitFor(()=>residence.querySelectorAll('[data-country-list] button').length>200,'Global country directory failed');\n      residence.querySelector('[data-country-picker]').open=true;\n      residence.querySelector('[data-sort=geo]').click();\n      if(residence.querySelectorAll('[data-country-list] details').length<6)throw Error('Continent grouping failed');\n      inputChange(residence.querySelector('[data-search]'),'United States');await waitFor(()=>residence.querySelector('[data-country-list] details[open]'),'Continent search did not expand');\n      await chooseCountry(residence,'US','United States');\n      residence.querySelector('[data-sort=az]').click();\n      await chooseCountry(study,'US','United States');\n      const school=sd.querySelector('#institution-picker'),schoolSearch=sd.querySelector('#institution-search');school.open=true;inputChange(schoolSearch,'Harvard');\n      await waitFor(()=>[...sd.querySelectorAll('#institution-results button')].some(b=>b.textContent.includes('Harvard')),'US university search unavailable');\n      [...sd.querySelectorAll('#institution-results button')].find(b=>b.textContent.includes('Harvard')).click();\n      if(!sd.querySelector('#institution-id').value.startsWith('https://ror.org/'))throw Error('Institution stable ROR ID missing');\n      await chooseCountry(study,'ID','Indonesia');\n      if(sd.querySelector('#institution-id').value||sd.querySelector('#institution-value').value)throw Error('Institution failed to reset after country change');\n      school.open=true;inputChange(schoolSearch,'Indonesia');await waitFor(()=>sd.querySelector('#institution-results button'),'Indonesia university search unavailable');\n      sd.querySelector('#institution-manual').click();inputChange(sd.querySelector('#institution-manual-name'),'Independent Institution Fixture');\n      if(sd.querySelector('#institution-value').value!=='Independent Institution Fixture')throw Error('Manual university fallback failed');\n      await chooseCountry(study,'GB','United Kingdom');school.open=true;inputChange(schoolSearch,'Oxford');\n      await waitFor(()=>sd.querySelector('#institution-results button'),'UK university search unavailable');sd.querySelector('#institution-results button').click();\n      const currency=sd.querySelector('#currency-picker');currency.open=true;inputChange(sd.querySelector('#currency-search'),'USD');\n      await waitFor(()=>[...sd.querySelectorAll('#currency-results button')].some(b=>b.textContent.startsWith('USD')),'USD currency unavailable');\n      [...sd.querySelectorAll('#currency-results button')].find(b=>b.textContent.startsWith('USD')).click();\n      if(sd.querySelector('#currency-value').value!=='USD'||!sd.querySelector('[data-currency-prefix]').textContent.includes('USD'))throw Error('Currency prefix failed');\n      for(const el of sf.querySelectorAll('input[name],textarea[name],select[name]')){\n        if(el.type==='hidden'||el.type==='search'||el.dataset.money!==undefined||el.closest('[hidden]'))continue;\n        if(el.type==='checkbox')el.checked=true;else if(el.name==='Start date'||el.name==='Completion date')el.value=el.name==='Start date'?'2027-09-01':'2030-06-30';else if(el.type==='email')el.value='example@example.invalid';else if(el.type==='url')el.value='';else if(el.tagName==='SELECT')el.selectedIndex=1;else el.value='Synthetic fixture';\n      }\n      const amounts=[...sf.querySelectorAll('[data-money]')];for(const a of amounts)inputChange(a,'0');inputChange(amounts[0],'1,000.25');inputChange(amounts[5],'100.00');inputChange(amounts[7],'901.00');\n      let exported=null; const oldURL=sw.URL.createObjectURL;sw.URL.createObjectURL=blob=>{exported=blob;return oldURL.call(sw.URL,blob)};\n      sw.HTMLAnchorElement.prototype.click=function(){};sd.querySelector('#export').click();if(exported)throw Error('Over-need scholarship amount was not blocked');\n      inputChange(amounts[7],'-1');sd.querySelector('#export').click();if(exported)throw Error('Negative scholarship amount was not blocked');\n      inputChange(amounts[7],'500.00');sd.querySelector('#export').click();\n      const draft=exported&&JSON.parse(await exported.text());if(!draft||!draft.answers['Applicant name']||draft.budget.unfundedNeed!=='900.25'||draft.budget.requested!=='500.00'||!sd.querySelector('#status').textContent.includes('No information sent'))throw Error('Local-only export or exact budget validation failed');\n      // Confirm ISO minor-unit formatting beyond USD and no amount approximation.\n      currency.open=true;inputChange(sd.querySelector('#currency-search'),'JPY');await waitFor(()=>[...sd.querySelectorAll('#currency-results button')].some(b=>b.textContent.startsWith('JPY')),'JPY currency unavailable');\n      [...sd.querySelectorAll('#currency-results button')].find(b=>b.textContent.startsWith('JPY')).click();exported=null;inputChange(amounts[0],'1,000.25');sd.querySelector('#export').click();if(exported)throw Error('JPY fractional amount not rejected');\n      sf.reset();if(sf.querySelector('input').value)throw Error('Scholarship clear failed');\n      const founder=sd.querySelector('#founder .top-accordion');founder.open=true;const cycle=sd.querySelector('#cycle-config');cycle.closest('details').open=true;\n      for(const field of cycle.querySelectorAll('input[name],textarea[name]')){if(field.type==='checkbox')field.checked=true;else if(field.type==='date')field.value=field.name==='Opening date'?'2027-03-01':'2027-04-01';else if(field.name==='Budget currency')field.value='USD';else if(field.name==='Total budget')field.value='10000';else if(field.name==='Award cap')field.value='1000';else if(field.type==='number')field.value='10';else field.value='Synthetic fixture';}\n      exported=null;sd.querySelector('#export-cycle').click();const cycleDraft=exported&&JSON.parse(await exported.text());if(!cycleDraft?.status.includes('NOT APPROVED OR OPEN')||cycleDraft.checks.secureIntake!=='Outstanding')throw Error('Founder local cycle draft failed');\n      founder.open=false;\n      const resources=sw.performance.getEntriesByType('resource').map(e=>new URL(e.name)).filter(url=>/^https?:$/.test(url.protocol)).map(url=>url.pathname);if(resources.some(path=>!path.includes('/scholarship-data/')))throw Error('Unexpected remote request in local application: '+JSON.stringify(resources));\n\nreturn {countries:sd.querySelector('#data-provenance').textContent,resourceCount:resources.length};})()");assert.ok(globalForm?.countries.includes('31566')&&globalForm.resourceCount>=6,name+' '+width+' global data and local form proof');
      console.log('GLOBAL SCHOLARSHIP APPLICATION',name,width,JSON.stringify(globalForm));
      // Actual keyboard input and Backspace, then reload in the same browser.
      // All test values are fabricated fixture text and are cleared again.
      await evaluate("(()=>{const d=document.querySelector('[data-testid=scholarship-document]').contentDocument;d.querySelector('#application-accordion').open=true;d.querySelector('#worksheet').elements['Applicant name'].focus();return true})()");
      await send('Input.insertText',{text:'Fixture Q'});
      await send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'Backspace',code:'Backspace',windowsVirtualKeyCode:8,nativeVirtualKeyCode:8});
      await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Backspace',code:'Backspace',windowsVirtualKeyCode:8,nativeVirtualKeyCode:8});
      await until("document.querySelector('[data-testid=scholarship-document]').contentDocument.querySelector('#worksheet').elements['Applicant name'].value==='Fixture '",name+' '+width+' real last-character deletion');
      await evaluate("(async()=>{const d=document.querySelector('[data-testid=scholarship-document]').contentDocument,f=d.querySelector('#worksheet'),sw=d.defaultView,put=(el,v)=>{el.value=v;el.dispatchEvent(new sw.Event('input',{bubbles:true}));};put(f.elements['Start date'],'2027-0');put(f.elements['Contact email'],'fixture@');put(f.elements['Tuition'],'12.');put(f.elements['Purpose essay'],'line one\\nline tw');f.elements['Reference consent'].checked=true;f.elements['Reference consent'].dispatchEvent(new sw.Event('change',{bubbles:true}));const residence=d.querySelector('[data-country=residence]');residence.querySelector('[data-sort=geo]').click();residence.querySelector('[data-manual-country]').click();put(residence.querySelector('[data-manual-country-name]'),'Fixture Territory');const study=d.querySelector('[data-country=study]');study.querySelector('[data-manual-country]').click();put(study.querySelector('[data-manual-country-name]'),'Fixture Destination');d.querySelector('#institution-picker').open=true;d.querySelector('#institution-manual').click();put(d.querySelector('#institution-manual-name'),'Fixture University');put(f.elements['Manual Institution City'],'Fixture City');d.querySelector('#currency-picker').open=true;put(d.querySelector('#currency-search'),'USD');const until=Date.now()+15000;while(![...d.querySelectorAll('#currency-results button')].some(b=>b.textContent.startsWith('USD'))&&Date.now()<until)await new Promise(r=>setTimeout(r,60));[...d.querySelectorAll('#currency-results button')].find(b=>b.textContent.startsWith('USD')).click();f.querySelectorAll('.application-step')[2].open=false;await new Promise(r=>setTimeout(r,100));return true})()");
      const priorTime=await evaluate("performance.timeOrigin");await send('Page.reload',{ignoreCache:true});
      await until("performance.timeOrigin!=="+priorTime+"&&!!document.querySelector('[data-testid=scholarship-document]')?.contentDocument?.querySelector('#worksheet')&&!document.querySelector('[data-testid=scholarship-document]').contentDocument.querySelector('#draft-storage-status').textContent.includes('Checking')",name+' '+width+' actual persistent reload');
      const restored=await evaluate("(()=>{const d=document.querySelector('[data-testid=scholarship-document]').contentDocument,f=d.querySelector('#worksheet');return {name:f.elements['Applicant name'].value,date:f.elements['Start date'].value,email:f.elements['Contact email'].value,amount:f.elements['Tuition'].value,essay:f.elements['Purpose essay'].value,adult:f.elements['Reference consent'].checked,mode:d.querySelector('[data-country=residence] [data-sort=geo]').getAttribute('aria-pressed'),country:d.querySelector('[data-country=residence] [data-manual-country-name]').value,study:d.querySelector('[data-country=study] [data-manual-country-name]').value,university:d.querySelector('#institution-manual-name').value,city:f.elements['Manual Institution City'].value,manual:!d.querySelector('#institution-manual-fields').hidden,currency:d.querySelector('#currency-value').value,accordion:d.querySelector('#application-accordion').open,step:f.querySelectorAll('.application-step')[2].open,status:d.querySelector('#draft-storage-status').textContent}})()");
      assert.ok(restored.name==='Fixture '&&restored.date==='2027-0'&&restored.email==='fixture@'&&restored.amount==='12.'&&restored.essay==='line one\nline tw'&&restored.adult&&restored.mode==='true'&&restored.country==='Fixture Territory'&&restored.study==='Fixture Destination'&&restored.university==='Fixture University'&&restored.city==='Fixture City'&&restored.manual&&restored.currency==='USD'&&restored.accordion&&!restored.step,name+' '+width+' exact draft restored '+JSON.stringify(restored));
      // A fresh same-origin tab sees that same saved record. After the actual
      // clear button on the current page, an old tab cannot revive it.
      await evaluate("(()=>{const t=document.createElement('iframe');t.id='__local_draft_stale_test';t.src=location.href;t.style.cssText='position:absolute;left:-20000px;width:390px;height:900px';document.body.append(t);return true})()");
      await until("document.querySelector('#__local_draft_stale_test')?.contentDocument?.querySelector('[data-testid=scholarship-document]')?.contentDocument?.querySelector('#worksheet')?.elements['Applicant name'].value==='Fixture '",name+' '+width+' new local browsing context restores draft');
      await evaluate("(()=>{const d=document.querySelector('[data-testid=scholarship-document]').contentDocument;d.querySelector('#worksheet button[type=reset]').click();const t=document.querySelector('#__local_draft_stale_test'),old=t.contentDocument.querySelector('[data-testid=scholarship-document]').contentDocument,e=old.querySelector('#worksheet').elements['Applicant name'];e.value='Old fixture must not revive';e.dispatchEvent(new old.defaultView.Event('input',{bubbles:true}));t.remove();return true})()");
      const clearTime=await evaluate("performance.timeOrigin");await send('Page.reload',{ignoreCache:true});
      await until("performance.timeOrigin!=="+clearTime+"&&!!document.querySelector('[data-testid=scholarship-document]')?.contentDocument?.querySelector('#worksheet')&&!document.querySelector('[data-testid=scholarship-document]').contentDocument.querySelector('#draft-storage-status').textContent.includes('Checking')",name+' '+width+' clear and reload');
      const blank=await evaluate("(()=>{const d=document.querySelector('[data-testid=scholarship-document]').contentDocument,f=d.querySelector('#worksheet');return !f.elements['Applicant name'].value&&!f.elements['Contact email'].value&&!f.elements['Start date'].value&&!f.elements['Reference consent'].checked&&!d.querySelector('#application-accordion').open&&!d.querySelector('#institution-value').value&&!d.querySelector('#currency-value').value})()");
      assert.ok(blank,name+' '+width+' cleared draft did not resurrect');
      console.log('LOCAL SCHOLARSHIP DRAFT',name,width,'actual key deletion, reload, partial raw values, selection and accordion restore, new context, clear and stale-tab prevention');

      await until("(()=>{const f=document.querySelector('[data-testid=scholarship-document]');return f.clientHeight>=f.contentDocument.querySelector('main').getBoundingClientRect().bottom-1})()",name+' '+width+' no nested document clipping');
      await send('Page.navigate',{url:new URL('scholarships/',base).href});await until("location.pathname.endsWith('/scholarship/')&&document.querySelector('[data-testid=scholarship-document]')?.contentDocument?.querySelector('h1')?.textContent==='Scholarship'",name+' '+width+' plural alias redirect');
      for(const entry of ['','trust/','projects/','subsidiaries/','crypto/','games/']){
        await send('Page.navigate',{url:new URL(entry,base).href});await until("location.pathname==="+JSON.stringify(new URL(entry,base).pathname)+"&&document.querySelector('#root nav')!==null",name+' '+width+' primary header '+entry);
        if(entry){await until("document.querySelector('[data-site-content]')!==null",name+' '+width+' shared page width');await widthProof();}
        await brandProof();
        if(width<768){
          await until("Array.from(document.querySelectorAll('#root nav button')).some(b=>b.getAttribute('aria-label')==='Open navigation menu')",name+' '+width+' mobile toggle');
          await evaluate("Array.from(document.querySelectorAll('#root nav button')).find(b=>b.getAttribute('aria-label')==='Open navigation menu').click()");
          await until("document.querySelector('#root nav button[aria-expanded=true]')!==null",name+' '+width+' menu expanded');
        }
        assert.ok(await evaluate("Array.from(document.querySelectorAll('#root nav a')).every(a=>!a.href.includes('/scholarship/')&&a.textContent.trim()!=='Scholarship')"),name+' '+width+' '+entry+' Scholarship must not appear in main nav');
        if(['trust/','projects/','subsidiaries/'].includes(entry)){
          await evaluate("window.__sameNav=document.querySelector('#root nav');true");
          if(entry==='projects/'){
            await until("Array.from(document.querySelectorAll('#root a')).some(a=>a.href.endsWith('/scholarship/')&&a.textContent.includes('Scholarship'))",name+' '+width+' retained Projects entry');
            await evaluate("Array.from(document.querySelectorAll('#root a')).find(a=>a.href.endsWith('/scholarship/')&&a.textContent.includes('Scholarship')).click()");
          }else{
            await until("document.querySelector('[data-app=Scholarship]')!==null",name+' '+width+' retained portfolio card');
            await send('Page.bringToFront');await send('Emulation.setFocusEmulationEnabled',{enabled:true});
            await evaluate("document.querySelector('[data-app=Scholarship]').focus()");await enter();
            await until("document.querySelector('[data-app=Scholarship]').getAttribute('aria-pressed')==='true'",name+' '+width+' first keyboard activation');await enter();
          }
          await until("location.pathname.endsWith('/scholarship/')&&!!document.querySelector('[data-testid=scholarship-document]')?.contentDocument?.querySelector('#worksheet')",name+' '+width+' opened Scholarship '+entry);
          assert.ok(await evaluate("window.__sameNav===document.querySelector('#root nav')"),name+' '+width+' header DOM replaced unexpectedly');
          await widthProof();
          await evaluate("history.back()");await until("location.pathname==="+JSON.stringify(new URL(entry,base).pathname)+"&&document.querySelector('#root nav')===window.__sameNav",name+' '+width+' preserved header back navigation');
        }
      }
      console.log('SCHOLARSHIP SHARED HEADER AND WIDTH',name,width,JSON.stringify(scholarshipGeometry));
      if([1200,390,320].includes(width)){
        await send('Page.navigate',{url:new URL('subsidiaries/',base).href});await until("document.querySelectorAll('.division-card').length===9",name+' '+width+' redesigned divisions');
        const division=await evaluate("(()=>{const cards=Array.from(document.querySelectorAll('.division-card'));const rows={};for(const card of cards){const r=card.getBoundingClientRect(), k=Math.round(r.top);(rows[k]??=[]).push(r.bottom);if(Array.from(card.querySelectorAll('h4,button,img')).some(e=>{const b=e.getBoundingClientRect();return b.left<r.left-1||b.right>r.right+1||b.top<r.top-1||b.bottom>r.bottom+1}))return false;}return cards.length===9&&document.documentElement.scrollWidth<=innerWidth+2&&Object.values(rows).every(r=>Math.max(...r)-Math.min(...r)<=1)})()");
        assert.ok(division,name+' '+width+' division grid geometry');
        if(name==='canonical'){const shot=await send('Page.captureScreenshot',{format:'png',fromSurface:true});await writeFile(join('trust-live-evidence','subsidiaries-'+width+'.png'),Buffer.from(shot.data,'base64'));}
        await evaluate("localStorage.setItem('somniel-icon-style','stitched')");
        await send('Page.navigate',{url:new URL('trust/',base).href});await until("document.querySelector('button[data-design=stitched]')!==null",name+' '+width+' persisted alternate');assert.equal(await evaluate("document.querySelectorAll('button[data-design=stitched]').length"),26);
        await evaluate("localStorage.setItem('somniel-icon-style','somniel')");
        await send('Page.navigate',{url:new URL('trust/',base).href});await until("document.querySelector('button[data-design=somniel]')!==null",name+' '+width+' restored enamel');
        await send('Page.navigate',{url:new URL('scholarship/',base).href});await until("!!document.querySelector('[data-testid=scholarship-document]')?.contentDocument?.querySelector('#worksheet')",name+' '+width+' authentic document');
        if(name==='canonical'){const shot=await send('Page.captureScreenshot',{format:'png',fromSurface:true});await writeFile(join('trust-live-evidence','scholarship-'+width+'.png'),Buffer.from(shot.data,'base64'));}
      }
      console.log('SCHOLARSHIP HEADER ABSENT',name,width,'4 public routes, mobile menu opened where relevant, retained entry cards');
      console.log('SCHOLARSHIP',name,width,'closed local-only worksheet export, reset, no overflow, Projects link');
      console.log('PORTFOLIO NAVIGATION',name,width,'first Enter reveals, second opens dedicated page');
      console.log('PASS',name,width,'actual Chrome; paired ownership row geometry, independent direct-ownership Vanguard branch, dashed license link, readiness and safeguards, Title Case labels, unchanged sentence-case question, charcoal hero, gold emblem, neutral dark ownership card, draft and conditional ownership, diagram, flow, four accordions, legal refs, nav/footer, light/dark, no clipping',JSON.stringify({heroWidth:details.heroWidth,heroHeight:details.heroHeight}));
    }
  }
} finally {
  socket?.close();chrome.kill('SIGTERM');await wait(500);
  if(chrome.exitCode===null)chrome.kill('SIGKILL');
  await rm(profile,{recursive:true,force:true,maxRetries:2}).catch(()=>{});
}
