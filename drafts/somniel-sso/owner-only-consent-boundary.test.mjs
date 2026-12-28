import {openOwnerConsentBoundary} from './owner-only-consent-boundary.mjs';
import {randomBytes} from 'node:crypto';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';import {join} from 'node:path';
import test from 'node:test';import assert from 'node:assert/strict';
const id={subject:'94b09f74-0e3c-4a20-876a-633165fed987',telegramId:'123456789',sessionBinding:randomBytes(32).toString('base64url'),ownerOnly:true};
async function fixture(t){
 const dir=await mkdtemp(join(tmpdir(),'owner-consent-'));const owner=Symbol(),service=Symbol(),official=Symbol();let stored=false,verified=0,clock=0;
 const opts={filename:join(dir,'state.sqlite'),now:()=>clock,verifyCentralOwner:async x=>x===owner?id:null,verifyPrivateService:async x=>x===service,checkOwnerOnlyExisting:async()=>stored,
 verifyOfficialOwnerResult:async(x,{transaction})=>{verified++;return x===official?{authorized:true,...id,transaction}:x===null?{authorized:true,...id,telegramId:'998877',transaction}:null;}};
 let b=openOwnerConsentBoundary(opts);t.after(async()=>{b.close();await rm(dir,{recursive:true,force:true});});
 return {begin:extra=>b.begin({requested:true,context:owner,...extra}),advance:(transaction,extra)=>b.advance({transaction,context:owner,ownerApproved:true,...extra}),finish:(transaction,extra)=>b.finish({transaction,context:owner,serviceContext:service,officialResult:official,...extra}),restore:()=>{b.close();b=openOwnerConsentBoundary(opts);},existing:()=>stored=true,verified:()=>verified,advanceTime:ms=>clock+=ms};
}
test('unchecked no grant activity, rejects any sharing flags and unauthenticated callers',async t=>{
 const f=await fixture(t);assert.deepEqual(await f.begin({requested:false,context:null}),{kind:'skipped'});assert.equal(f.verified(),0);
 await assert.rejects(f.begin({phoneDerivedConsent:true}));await assert.rejects(f.begin({grant:'shared'}));await assert.rejects(f.begin({context:'fake owner'}));
});
test('new owner requires explicit consent and independently authorized owner-only result',async t=>{
 const f=await fixture(t),s=await f.begin();assert.equal(s.kind,'awaiting-explicit-owner-consent');await assert.rejects(f.finish(s.transaction));assert.equal(f.verified(),0);
 f.restore();await f.advance(s.transaction);await assert.rejects(f.finish(s.transaction,{serviceContext:null}));await assert.rejects(f.finish(s.transaction,{officialResult:null}));await assert.rejects(f.finish(s.transaction)); // no independently persisted owner-only session
 f.existing();f.restore();assert.deepEqual(await f.finish(s.transaction),{kind:'connected'});await assert.rejects(f.finish(s.transaction));
});
test('previously linked owner needs no new result, cancellation and expiry do not grant access',async t=>{
 const f=await fixture(t),s=await f.begin();assert.deepEqual(await f.advance(s.transaction,{ownerApproved:false}),{kind:'cancelled'});await assert.rejects(f.finish(s.transaction));
 const next=await f.begin();f.advanceTime(120001);await assert.rejects(f.advance(next.transaction));f.existing();assert.deepEqual(await f.begin(),{kind:'already-connected'});assert.equal(f.verified(),0);
});
