import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
const deps=process.env.WORKSPACE_TEST_DEPENDENCIES;
assert.ok(deps,'Use isolated pinned test dependencies only');
const require=createRequire(join(deps,'__workspace_rules_loader.cjs'));
const {initializeTestEnvironment,assertSucceeds,assertFails}=require('@firebase/rules-unit-testing');
const {doc,setDoc,getDoc,updateDoc,deleteDoc,collection,getDocs}=require('firebase/firestore');
const projectId='demo-somniel-workspace';
assert.ok(process.env.FIRESTORE_EMULATOR_HOST,'Never run against a production Firestore service');
assert.match(process.env.FIRESTORE_EMULATOR_HOST,/^127\.0\.0\.1:/);
const env=await initializeTestEnvironment({projectId,firestore:{rules:await readFile('firestore.rules','utf8')}});
const member='fixture-member',other='fixture-other',admin='fixture-admin';
const profile=(uid,role='user')=>({uid,email:uid+'@example.invalid',displayName:uid,role,createdAt:new Date()});
try{
  await env.withSecurityRulesDisabled(async context=>{
    const db=context.firestore();
    await Promise.all([
      setDoc(doc(db,'users',member),profile(member)),setDoc(doc(db,'users',other),profile(other)),setDoc(doc(db,'users',admin),profile(admin,'admin')),
      setDoc(doc(db,'employees','fixture'),{name:'Fixture Person',position:'Fixture',rank:'Fixture',status:'green',baseSalary:1,education:'Fixture',vocationalTraining:[],earningsContribution:0,timeInPosition:'0',timeInCompany:'0',experience:0,terminated:false}),
      setDoc(doc(db,'tasks','fixture'),{title:'Fixture task',status:'planned'}),
      setDoc(doc(db,'activity_logs','fixture'),{action:'fixture',details:'fixture'}),
      setDoc(doc(db,'files','member-file'),{name:'fixture',ownerId:member,url:'https://example.invalid/member'}),
      setDoc(doc(db,'files','other-file'),{name:'fixture',ownerId:other,url:'https://example.invalid/other'}),
      setDoc(doc(db,'config','payscale'),{fixture:true}),setDoc(doc(db,'config','cms'),{fixture:true}),
      setDoc(doc(db,'applicants','fixture'),{name:'Fixture',email:'fixture@example.invalid',jobId:'fixture',status:'new'})
    ]);
  });
  const guest=env.unauthenticatedContext().firestore();
  const user=env.authenticatedContext(member,{email:'fixture-member@example.invalid',email_verified:true}).firestore();
  const management=env.authenticatedContext(admin,{email:'fixture-admin@example.invalid',email_verified:true}).firestore();
  for(const db of [guest,user]){
    for(const name of ['employees','tasks','activity_logs','applicants']){
      await assertFails(getDoc(doc(db,name,'fixture')));
      await assertFails(getDocs(collection(db,name)));
    }
    await assertFails(updateDoc(doc(db,'employees','fixture'),{baseSalary:2}));
    await assertFails(updateDoc(doc(db,'tasks','fixture'),{status:'completed'}));
    await assertFails(updateDoc(doc(db,'config','payscale'),{fixture:false}));
    await assertFails(updateDoc(doc(db,'config','cms'),{fixture:false}));
  }
  await assertFails(getDoc(doc(guest,'files','member-file')));
  await assertSucceeds(getDoc(doc(user,'users',member)));
  await assertFails(getDoc(doc(user,'users',other)));
  await assertFails(updateDoc(doc(user,'users',member),{role:'admin'}));
  await assertFails(setDoc(doc(user,'users','spoofed-admin'),profile('spoofed-admin','admin')));
  await assertSucceeds(getDoc(doc(user,'files','member-file')));
  await assertFails(getDoc(doc(user,'files','other-file')));
  await assertFails(deleteDoc(doc(user,'files','other-file')));
  for(const name of ['employees','tasks','activity_logs','applicants'])await assertSucceeds(getDoc(doc(management,name,'fixture')));
  await assertSucceeds(getDoc(doc(management,'files','other-file')));
  await assertSucceeds(updateDoc(doc(management,'employees','fixture'),{baseSalary:2}));
  await assertSucceeds(updateDoc(doc(management,'tasks','fixture'),{status:'completed'}));
  await assertSucceeds(updateDoc(doc(management,'config','payscale'),{fixture:false}));
  await assertSucceeds(updateDoc(doc(management,'config','cms'),{fixture:false}));
  // Existing public config read behavior is deliberate in the inherited
  // rules. Do not call those documents private or silently change rules.
  await assertSucceeds(getDoc(doc(guest,'config','cms')));
  await assertSucceeds(getDoc(doc(guest,'config','payscale')));
  console.log('PASS: isolated Firestore emulator verified guest/member denies, immutable member role, owner file isolation, administrator reads/writes, existing public configuration reads. No production access.');
}finally{await env.cleanup();}
