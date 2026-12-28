import test from 'node:test';
import assert from 'node:assert/strict';
import {createConsentContract} from './central-consent-contract.mjs';
import {mountShellagramIntent} from './shellagram-opt-in.mjs';
const callback='https://app.invalid/identity/return',id={sub:'fixture-owner',telegramId:'fixture-tg',sessionBinding:'fixture-session'},clientId='fixture-app';
function fixture({existing=false}={}){
 let t=0,identityChecks=0,existingChecks=0,resultChecks=0;
 const officialResult=Object.freeze({authorized:true,...id}),authority=Symbol('private-result');
 const contract=createConsentContract({clients:{[clientId]:callback},now:()=>t,verifyIdentity:async ctx=>{identityChecks++;return ctx;},checkExistingConsent:async()=>{existingChecks++;return existing;},verifyOfficialResult:async result=>{resultChecks++;return result===authority?officialResult:null;}});
 const begin=(extra={})=>contract.begin({clientId,callback,requested:true,context:id,...extra});
 const approve=transaction=>contract.advance({transaction,context:id,ownerApproved:true});
 return {contract,begin,approve,authority,advanceTime:ms=>t+=ms,counts:()=>[identityChecks,existingChecks,resultChecks]};
}
test('unchecked path does nothing',async()=>{const f=fixture();assert.deepEqual(await f.begin({requested:false}),{kind:'skipped'});assert.deepEqual(f.counts(),[0,0,0]);});
test('previously authorized identity reuses only existing explicit grant',async()=>{const f=fixture({existing:true});assert.deepEqual(await f.begin(),{kind:'already-connected',callback});assert.deepEqual(f.counts(),[1,1,0]);});
test('new account requires separate explicit owner consent then trusted official result',async()=>{const f=fixture(),start=await f.begin(),transaction=start.transaction;assert.equal(start.kind,'awaiting-owner-consent');await assert.rejects(f.contract.finish({transaction,context:id,privateServiceResult:f.authority}));assert.deepEqual(await f.approve(transaction),{kind:'awaiting-official-result'});await assert.rejects(f.contract.finish({transaction,context:id,privateServiceResult:{authorized:true,...id}}));assert.deepEqual(await f.contract.finish({transaction,context:id,privateServiceResult:f.authority}),{kind:'connected',callback});await assert.rejects(f.contract.finish({transaction,context:id,privateServiceResult:f.authority}));});
test('wrong app callback, changed account, session switch and expired transaction rejected',async()=>{const f=fixture();await assert.rejects(f.begin({callback:'https://evil.invalid/return'}));const {transaction}=await f.begin();for(const context of [{...id,sub:'other'},{...id,telegramId:'other'},{...id,sessionBinding:'other'}])await assert.rejects(f.contract.advance({transaction,context,ownerApproved:true}));f.advanceTime(120001);await assert.rejects(f.approve(transaction));});
test('cancel returns to exact origin app, cannot later finalize',async()=>{const f=fixture(),{transaction}=await f.begin();assert.deepEqual(await f.contract.advance({transaction,context:id,ownerApproved:false}),{kind:'cancelled',callback});await assert.rejects(f.approve(transaction));});
test('UI hidden unless qualified capability, explicit unchecked label',()=>{const children=[],anchor={after:n=>children.push(n)},root={querySelector:()=>({closest:()=>anchor}),ownerDocument:{createElement:tag=>({tag,append(...nodes){this.nodes=nodes;}})}};assert.equal(mountShellagramIntent(root).requested(),false);assert.equal(children.length,0);const ui=mountShellagramIntent(root,{capability:true});assert.equal(ui.requested(),false);assert.match(children[0].nodes[1].textContent,/requires your approval/);children[0].nodes[0].checked=true;assert.equal(ui.requested(),true);ui.reset();assert.equal(ui.requested(),false);});
