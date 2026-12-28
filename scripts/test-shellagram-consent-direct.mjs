import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {createDirectOwnerConsentAdapter} from '../public/somniel-login/v1/direct-owner-consent-client.mjs';
import {openDirectOwnerConsentAuthority} from './fixtures/direct-owner-consent-reference.mjs';
const appId='me-test',origin='https://app.example.invalid',callback=origin+'/account/',approvalURL='https://consent.example.invalid/sso/owner-from-app/start',provider='custom:telegram',verifier='v'.repeat(43),challenge=createHash('sha256').update(verifier).digest('base64url');
const state='s'.repeat(43), binding='b'.repeat(43), context='c'.repeat(43),browserBinding='r'.repeat(43);
const id=Object.freeze({uid:'50720d84-f584-490a-b466-4c1d130a5b5f',telegramId:'123456789',binding,ownerOnly:true}),other={...id,uid:'43a82d05-9b59-4b4a-b280-0da4ec123ded'},otherSession={...id,binding:'d'.repeat(43)};
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k),m};};
function authorityFixture(){
 let live=true,grant=false,now=1000,official=null;const callbacks={},dir=mkdtempSync(join(tmpdir(),'direct-owner-consent-')),filename=join(dir,'handoff.sqlite');
 const options={filename,clients:{[appId]:{origin,callback}},verifyLiveOwner:async c=>!live?null:c===context?id:c==='o'.repeat(43)?other:c==='d'.repeat(43)?otherSession:null,verifyPrivateService:async c=>c===callbacks,checkGrant:async v=>grant&&v.uid===id.uid&&v.telegramId===id.telegramId&&v.binding===id.binding,verifyOfficialCompletion:async ({flow,owner,result})=>result===official?.reference&&flow===official?.flow?{kind:official.kind,uid:owner.uid,telegramId:owner.telegramId,binding:owner.binding}:null,now:()=>now};
 let authority=openDirectOwnerConsentAuthority(options);
 const f={get authority(){return authority},restart:()=>{authority.close();authority=openDirectOwnerConsentAuthority(options)},setLive:v=>live=v,setGrant:v=>grant=v,advance:n=>now+=n,official:(flow,kind)=>{official={flow,kind,reference:{privateResult:'fixture-only'}};return official.reference},callbacks,cleanup:()=>{authority.close();rmSync(dir,{recursive:true,force:true})}};
 return f;
}
const beginArgs={appId,origin,callback,state,context};
const claimArgs=(launch,privateContext)=>({launch,origin,browserBinding,privateContext});
const completeArgs=(flow,privateContext,officialResult)=>({flow,browserBinding,privateContext,officialResult});
function clientFixture({response,failExchange=false,failUser=false,officialOwnerApprovalReady=true,st=storage(),counter=[],postCounter=[]}={}){
 let n=1000;const identity={
   async exchangeCode(c,v){counter.push(['exchange',c,v]);if(failExchange)throw Error('existing login failed');},
   async getUser(){counter.push(['user']);if(failUser)throw Error('not signed in');return {id:id.uid,is_anonymous:false}},
   async authenticatedToken(options){counter.push(['token',options]);return 'synthetic-project-only-token'},
   async request(path,body,token){counter.push(['authority',path,body,token]);return response?.(body)??{kind:'already-connected'};}
 };
 const adapter=createDirectOwnerConsentAdapter({identity,storage:st,appId,callback,approvalURL,officialOwnerApprovalReady,postLaunch:v=>postCounter.push(v),now:()=>n});
 return {adapter,st,counter,postCounter,advance:x=>n+=x};
}
test('unqualified capability does not produce an adapter',()=>assert.equal(clientFixture({officialOwnerApprovalReady:false}).adapter,null));
test('unchecked normal primary login executes once, no secondary identity/provider/authority calls',async()=>{
 const f=clientFixture();f.adapter.capture({requested:false,provider,challenge});
 assert.deepEqual(await f.adapter.completeProviderLogin({code:'fixture-code',verifier,provider}),{kind:'skipped'});assert.equal(f.counter.length,1);assert.equal(f.counter[0][0],'exchange');
});
test('different provider clears intent, failed primary login cancels without owner activity',async()=>{
 const f=clientFixture();f.adapter.capture({requested:true,provider,challenge});
 assert.deepEqual(await f.adapter.completeProviderLogin({code:'fixture',verifier,provider:'google'}),{kind:'skipped'});assert.equal(f.counter.length,1);
 const bad=clientFixture({failExchange:true});bad.adapter.capture({requested:true,provider,challenge});await assert.rejects(bad.adapter.completeProviderLogin({code:'fixture',verifier,provider}));assert.equal(bad.counter.length,1);assert.equal(bad.st.m.size,0);
});
test('checked opt-in invokes same trusted project path with no claimed user/Telegram identity; one-use and not a grant',async()=>{
 const f=clientFixture();f.adapter.capture({requested:true,provider,challenge});
 assert.deepEqual(await f.adapter.completeProviderLogin({code:'fixture',verifier,provider}),{kind:'already-connected'});
 const request=f.counter.find(x=>x[0]==='authority');assert.equal(request[1],'/functions/v1/somniel-shellagram-owner-intent');assert.equal(request[3],'synthetic-project-only-token');assert.deepEqual(Object.keys(request[2]).sort(),['appId','callback','op','state']);assert.equal(f.postCounter.length,0);
 assert.deepEqual(await f.adapter.afterPkce({provider,verifier,verifiedSignIn:true}),{kind:'skipped'});
});
test('optional authority failures do not undo successful normal sign-in; malicious return/launch results are denied',async()=>{
 for(const response of [()=>{throw Error('unavailable')},()=>({kind:'approval-required',launch:'l'.repeat(43),url:'https://evil.invalid'}),()=>({kind:'connected'}),()=>({kind:'approval-required',launch:'bad'})]){
  const f=clientFixture({response});f.adapter.capture({requested:true,provider,challenge});assert.deepEqual(await f.adapter.completeProviderLogin({code:'fixture',verifier,provider}),{kind:'unavailable'});assert.equal(f.counter[0][0],'exchange');assert.equal(f.postCounter.length,0);assert.equal(f.st.m.size,0);
 }
});
test('approved launch is exact HTTPS POST with opaque one-use reference only; callback has one-use state and code',async()=>{
 const f=clientFixture({response:body=>body.op==='begin'?{kind:'approval-required',launch:'l'.repeat(43)}:{kind:'connected'}});
 f.adapter.capture({requested:true,provider,challenge});assert.deepEqual(await f.adapter.completeProviderLogin({code:'fixture',verifier,provider}),{kind:'approval-pending'});
 assert.deepEqual(f.postCounter,[{action:approvalURL,launch:'l'.repeat(43)}]);const s=f.counter.find(x=>x[0]==='authority')[2].state;
 const u=callback+'?shellagram_result='+'q'.repeat(43)+'&shellagram_state='+s;assert.deepEqual(await f.adapter.completeOwnerReturn(u),{kind:'connected'});assert.deepEqual(f.counter.filter(x=>x[0]==='token').map(x=>x[1]),[{forceRefresh:false},{forceRefresh:true}]);assert.deepEqual(await f.adapter.completeOwnerReturn(u),{kind:'unavailable'});
});
test('expired, malformed, and wrong-app callbacks do not call status completion',async()=>{
 for(const mutate of [x=>'https://evil.invalid/account/?'+new URL(x).searchParams,x=>x+'&shellagram_result='+'x'.repeat(43),x=>x+'&extra=yes',x=>x+'#fragment']){
  const f=clientFixture({response:()=>({kind:'approval-required',launch:'l'.repeat(43)})});f.adapter.capture({requested:true,provider,challenge});await f.adapter.completeProviderLogin({code:'fixture',verifier,provider});const s=f.counter.find(x=>x[0]==='authority')[2].state;const u=callback+'?shellagram_result='+'q'.repeat(43)+'&shellagram_state='+s;assert.deepEqual(await f.adapter.completeOwnerReturn(mutate(u)),{kind:'unavailable'});assert.equal(f.counter.filter(x=>x[0]==='authority').length,1);
 }
 const f=clientFixture({response:()=>({kind:'approval-required',launch:'l'.repeat(43)})});f.adapter.capture({requested:true,provider,challenge});await f.adapter.completeProviderLogin({code:'fixture',verifier,provider});const s=f.counter.find(x=>x[0]==='authority')[2].state;f.advance(600001);assert.deepEqual(await f.adapter.completeOwnerReturn(callback+'?shellagram_result='+'q'.repeat(43)+'&shellagram_state='+s),{kind:'unavailable'});
});
test('existing live same-owner grant reused; another account or revoked identity cannot reuse',async()=>{const f=authorityFixture();try{f.setGrant(true);assert.deepEqual(await f.authority.begin(beginArgs),{kind:'already-connected'});assert.equal((await f.authority.begin({...beginArgs,context:'o'.repeat(43)})).kind,'approval-required');f.setLive(false);await assert.rejects(f.authority.begin(beginArgs));}finally{f.cleanup()}});
test('new grant cannot be made by checkbox/forged boolean, launch private-only, origin and browser exact',async()=>{const f=authorityFixture();try{
 const l=await f.authority.begin(beginArgs);assert.equal(l.kind,'approval-required');assert.deepEqual(Object.keys(l).sort(),['kind','launch']);await assert.rejects(f.authority.claimLaunch(claimArgs(l.launch,{})));await assert.rejects(f.authority.claimLaunch({...claimArgs(l.launch,f.callbacks),origin:'https://evil.invalid'}));
 const claimed=await f.authority.claimLaunch(claimArgs(l.launch,f.callbacks));await assert.rejects(f.authority.claimLaunch(claimArgs(l.launch,f.callbacks)));
 await assert.rejects(f.authority.completeOfficial(completeArgs(claimed.flow,f.callbacks,{authorized:true,ownerApproved:true,uid:id.uid})));
 const official=f.official(claimed.flow,'connected');await assert.rejects(f.authority.completeOfficial({...completeArgs(claimed.flow,f.callbacks,official),browserBinding:'z'.repeat(43)}));
 await assert.rejects(f.authority.completeOfficial(completeArgs(claimed.flow,f.callbacks,official))); // grant not yet independently confirmed
 assert.deepEqual(Object.keys(claimed.owner).sort(),['binding','context','telegramId','uid']);f.setGrant(true);
 const r=await f.authority.completeOfficial(completeArgs(claimed.flow,f.callbacks,official));const u=new URL(r.returnURL);assert.equal(u.origin+u.pathname,callback);assert.equal(u.searchParams.get('shellagram_state'),state);assert.deepEqual([...u.searchParams.keys()].sort(),['shellagram_result','shellagram_state']);const code=u.searchParams.get('shellagram_result');
 await assert.rejects(f.authority.finish({...beginArgs,code,context:'o'.repeat(43)}));await assert.rejects(f.authority.finish({...beginArgs,code,context:'d'.repeat(43)}));await assert.rejects(f.authority.finish({...beginArgs,code,state:'w'.repeat(43)}));assert.deepEqual(await f.authority.finish({...beginArgs,code}),{kind:'connected'});await assert.rejects(f.authority.finish({...beginArgs,code}));
 }finally{f.cleanup()}});
test('cancel status survives restart, no message grant, exact origin; expiry and revocation fail closed',async()=>{const f=authorityFixture();try{
 const l=await f.authority.begin(beginArgs);f.restart();const c=await f.authority.claimLaunch(claimArgs(l.launch,f.callbacks));f.restart();const r=await f.authority.completeOfficial(completeArgs(c.flow,f.callbacks,f.official(c.flow,'cancelled')));const code=new URL(r.returnURL).searchParams.get('shellagram_result');f.restart();assert.deepEqual(await f.authority.finish({...beginArgs,code}),{kind:'cancelled'});
 let l2=await f.authority.begin(beginArgs);f.advance(300001);await assert.rejects(f.authority.claimLaunch(claimArgs(l2.launch,f.callbacks)));l2=await f.authority.begin(beginArgs);const c2=await f.authority.claimLaunch(claimArgs(l2.launch,f.callbacks));f.setLive(false);await assert.rejects(f.authority.completeOfficial(completeArgs(c2.flow,f.callbacks,f.official(c2.flow,'cancelled'))));
 }finally{f.cleanup()}});
test('full synthetic direct primary login to separate owner approval to exact app return; mismatched account denied',async()=>{const a=authorityFixture();try{
 const f=clientFixture({response:async body=>body.op==='begin'?a.authority.begin({...body,origin,context}):a.authority.finish({...body,origin,context})});f.adapter.capture({requested:true,provider,challenge});assert.deepEqual(await f.adapter.completeProviderLogin({code:'fixture-code',verifier,provider}),{kind:'approval-pending'});const launch=f.postCounter[0].launch;const claimed=await a.authority.claimLaunch(claimArgs(launch,a.callbacks));
 // A synthetic private service completion stands in for official QR approval.
 // User/checkbox alone does not get this private result or set grant validity.
 const official=a.official(claimed.flow,'connected');a.setGrant(true);const r=await a.authority.completeOfficial(completeArgs(claimed.flow,a.callbacks,official));
 assert.deepEqual(await f.adapter.completeOwnerReturn(r.returnURL),{kind:'connected'});
 }finally{a.cleanup()}});
