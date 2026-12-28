/** Execute ACTUAL canonical account portal callback module against a synthetic
 * DOM and actual identity client with fake provider requests. No live network. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createHash,webcrypto} from 'node:crypto';
import {SomnielIdentity,oauthURL,PROJECT,PUBLIC_KEY,SHARED_SESSION_KEY} from '../public/somniel-login/v1/identity.mjs';
import {createDirectOwnerConsentAdapter} from '../public/somniel-login/v1/direct-owner-consent-client.mjs';
import {createShellagramConsentIntents} from '../public/somniel-login/v1/shellagram-consent-intent.mjs';
import {qualifiedShellagramOwnerConsent} from '../public/somniel-login/v1/shellagram-owner-consent-config.mjs';
const appId='somniel-account',callback='https://account.example.invalid/Somniel/somniel-login/account/',approvalURL='https://consent.example.invalid/sso/owner-from-app/start';
const portalSource=readFileSync(new URL('../public/somniel-login/account/portal.mjs',import.meta.url),'utf8'),verifier='v'.repeat(43),challenge=createHash('sha256').update(verifier).digest('base64url'),provider='custom:telegram',uid='50720d84-f584-490a-b466-4c1d130a5b5f';
const mkStore=()=>{const data=new Map();return{data,getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};};
function makeContext({checked=false,configured=true,failAuth=false,failOptional=false,mismatch=false,reply='already-connected',returnURL=null,returnState=null}={}){
 const localStorage=mkStore(),sessionStorage=mkStore(),calls=[],forms=[],elements=new Map(),messages=[],location={href:returnURL||callback+'?code=fixture-code',origin:new URL(callback).origin,pathname:new URL(callback).pathname,assign:target=>calls.push(['assign',target])};
 const button={dataset:{provider:'custom:telegram'}};
 const element=id=>{if(!elements.has(id)){let value='';elements.set(id,{id,hidden:false,disabled:false,checked:false,value:'',dataset:{},querySelectorAll:()=>[button],setAttribute(){},addEventListener(){},set textContent(v){value=v;if(id==='memberStatus')messages.push(v)},get textContent(){return value;}});}return elements.get(id);};
 const document={getElementById:element,body:{append:f=>forms.push(f)},createElement:tag=>({tag,append(x){this.child=x},submit(){this.submitted=true}}),referrer:''};
 if(returnURL){
  sessionStorage.setItem('somniel.account.portal.v1','fixture-refresh');
  if(returnState)sessionStorage.setItem('somniel.shellagram.return.v1',JSON.stringify({state:returnState,appId,callback,createdAt:Date.now()}));
 }else{
  localStorage.setItem('somniel.account.pending.v1',JSON.stringify({verifier,time:Date.now(),linkUser:mismatch?'wrong-expected-account':null,provider}));
  if(checked)createShellagramConsentIntents({storage:sessionStorage,origin:location.origin}).record({requested:true,provider,challenge,callback});
 }
 const fetcher=async(url,opts)=>{
  const u=new URL(url);calls.push([u.pathname,u.search,opts?.body?JSON.parse(opts.body):null]);
  const response=(data,ok=true,status=200)=>({ok,status,url,json:async()=>data,text:async()=>JSON.stringify(data)});
  if(u.pathname==='/auth/v1/token')return failAuth?response({error_code:'invalid_credentials'},false,400):response({access_token:'fixture-access',refresh_token:'fixture-refresh',expires_in:3600});
  if(u.pathname==='/auth/v1/user')return response({id:uid,is_anonymous:false,identities:[{provider}],user_metadata:{}});
  if(u.pathname==='/auth/v1/settings')return response({external:{google:true}});
  if(u.pathname.endsWith('/provider-availability.json'))return response({schemaVersion:1,disabled:[],enabledCustom:[provider]});
  if(u.pathname==='/functions/v1/somniel-shellagram-owner-intent'){
   assert.equal(u.origin,PROJECT);
   const body=JSON.parse(opts.body);assert.equal(opts.headers.Authorization,'Bearer fixture-access');
   if(failOptional)return response({error_code:'unexpected_failure'},false,500);
   return response(body.op==='finish'?{kind:reply}:reply==='approval-required'?{kind:reply,launch:'l'.repeat(43)}:{kind:reply});
  }
  throw Error('Unexpected synthetic endpoint');
 };
 class RealIdentity extends SomnielIdentity{constructor(_unused,clock,store,options){super(fetcher,clock||Date.now,store,options);}}
 const ctx=vm.createContext({URL,URLSearchParams,document,location,window:{__metabolicReturning:false},localStorage,sessionStorage,history:{length:1,replaceState(){}},crypto:webcrypto,btoa,TextEncoder,Uint8Array,console,Date,confirm:()=>false,fetch:fetcher});
 const source=new vm.SourceTextModule(portalSource,{context:ctx});
 const modules={
 './panel.mjs':null,'identity':{SomnielIdentity:RealIdentity,oauthURL,PROJECT,PUBLIC_KEY,SHARED_SESSION_KEY},
 'panel':{mountSomnielLogin:(_r,opts)=>{calls.push(['mount',!!opts.shellagramConsent]);return {shellagramConsent:opts.shellagramConsent?{takeIntent:()=>false}:null}},applyProviderAvailability(){}},
 'account-manager':{mountAccountManager:()=>({dispose(){}}),readUsername:async()=> 'fixture',providerLabel:x=>x},
 'direct-owner-consent-client':{createDirectOwnerConsentAdapter},
 'shellagram-owner-consent-config':{qualifiedShellagramOwnerConsent:()=>configured?{callback,approvalURL,officialOwnerApprovalReady:true}:qualifiedShellagramOwnerConsent(appId,callback)},
 'iris-oauth-relay':{relayIrisOAuth:()=>false},'marmalade-oauth-relay':{relayMarmaladeOAuth:()=>false},'seneternal-oauth-relay':{relaySeneternalOAuth:()=>false},'metabolic-oauth-relay':{relayMetabolicOAuth:()=>false},'metabolic-native-oauth-relay':{relayMetabolicNativeOAuth:async()=>false},'app-oauth-relays':{relayAppOAuth:()=>false}
 };
 async function run(){
  await source.link(async specifier=>{
   const key=specifier.split('/').at(-1).split('.')[0],stats=modules[key];if(!stats)throw Error('Unexpected import '+key);
   return new vm.SyntheticModule(Object.keys(stats),function(){for(const [k,v] of Object.entries(stats))this.setExport(k,v)}, {context:ctx});
  });
  await source.evaluate();
  for(let i=0;i<50;i++){await new Promise(r=>setTimeout(r,5));if(element('member').hidden===false&&calls.some(x=>x[0]==='/auth/v1/user')&&(messages.length>1||forms.length>0))break;}
  await new Promise(r=>setTimeout(r,20));
 }
 return {run,calls,forms,elements,messages,sessionStorage,localStorage};
}
test('only reviewed exact live routes qualify; canonical portal unchanged when disabled or unchecked',async()=>{
 assert.equal(qualifiedShellagramOwnerConsent(appId,callback),null);
 assert.equal(qualifiedShellagramOwnerConsent('somniel-account','https://marcusdhaynes.github.io/Somniel/somniel-login/account/').officialOwnerApprovalReady,true);
 assert.equal(qualifiedShellagramOwnerConsent('somniel-account-live','https://somniel.com/somniel-login/account/').approvalURL,'https://shellagram.somniel.com/sso/owner-from-app/start');
 assert.equal(qualifiedShellagramOwnerConsent('unknown','https://somniel.com/somniel-login/account/'),null);
 for(const configured of [false,true]){
  const f=makeContext({configured});await f.run();
  assert.equal(f.calls.filter(x=>x[0]==='/auth/v1/token'&&x[1].includes('pkce')).length,1);
  assert.equal(f.calls.filter(x=>x[0]==='/functions/v1/somniel-shellagram-owner-intent').length,0);
  assert.equal(f.sessionStorage.getItem('somniel.account.portal.v1'),'fixture-refresh');
  assert.equal(f.forms.length,0);
 }
});
test('canonical portal checked optional owner request preserves ordinary login when service fails',async()=>{
 const f=makeContext({checked:true,failOptional:true});await f.run();
 assert.equal(f.calls.filter(x=>x[0]==='/auth/v1/token'&&x[1].includes('pkce')).length,1);
 assert.equal(f.calls.filter(x=>x[0]==='/functions/v1/somniel-shellagram-owner-intent').length,1);
 assert.equal(f.sessionStorage.getItem('somniel.account.portal.v1'),'fixture-refresh');assert.equal(f.forms.length,0);assert.ok(f.messages.includes('Signed in. Shellagram connection is unavailable.'));
});
test('canonical portal checked uses only opaque POST launch; valid linked-account mismatch and failed identity cannot launch',async()=>{
 const f=makeContext({checked:true,reply:'approval-required'});await f.run();assert.ok(f.forms.some(x=>x.method==='POST'&&x.action===approvalURL&&x.child?.name==='launch'&&x.child.value==='l'.repeat(43)&&x.submitted));assert.equal(f.sessionStorage.getItem('somniel.account.portal.v1'),'fixture-refresh');
 for(const x of [{failAuth:true},{mismatch:true}]){
  const bad=makeContext({checked:true,...x});await bad.run();assert.equal(bad.forms.length,0);assert.equal(bad.calls.filter(x=>x[0]==='/functions/v1/somniel-shellagram-owner-intent').length,0);
 }
});
test('canonical portal decline returns ordinary active identity; mismatched return state cannot invoke authority',async()=>{
 const state='s'.repeat(43),url=callback+'?shellagram_result='+'q'.repeat(43)+'&shellagram_state='+state;
 const f=makeContext({returnURL:url,returnState:state,reply:'cancelled'});await f.run();assert.equal(f.sessionStorage.getItem('somniel.account.portal.v1'),'fixture-refresh');assert.equal(f.calls.filter(x=>x[0]==='/functions/v1/somniel-shellagram-owner-intent').length,1);assert.ok(f.messages.includes('Signed in. Shellagram connection cancelled.'));
 const wrong=makeContext({returnURL:url,returnState:'z'.repeat(43)});await wrong.run();assert.equal(wrong.sessionStorage.getItem('somniel.account.portal.v1'),'fixture-refresh');assert.equal(wrong.calls.filter(x=>x[0]==='/functions/v1/somniel-shellagram-owner-intent').length,0);
});
