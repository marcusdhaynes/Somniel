import test from 'node:test';
import assert from 'node:assert/strict';
import {SomnielIdentity,oauthURL} from '../public/somniel-login/v1/identity.mjs';
import {startAttempt,takeAttempt,callbackMessage} from '../public/somniel-login/v1/oauth-attempt.mjs';

const response=(data,status=200)=>({ok:status>=200&&status<300,status,json:async()=>data});
const memory=()=>{const map=new Map();return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};};
const codeChallenge='a'.repeat(43);
const telegram='custom:telegram';
const uuid='31c0a074-33c9-44b2-a2d8-4a29904c56c4';
const baseUser={id:uuid,identities:[{provider:'google'}]};
const linkedUser={...baseUser,identities:[...baseUser.identities,{provider:telegram}]};
const token=name=>({access_token:name,refresh_token:'refresh-'+name,expires_in:3600});
function setup({candidate=linkedUser,authorize='https://oauth.telegram.org/auth?state=fake',linkStatus=200}={}){
 const storage=memory(),calls=[];
 const auth=new SomnielIdentity(async (href,opts)=>{
  const u=new URL(href),method=opts.method??'GET',body=opts.body?JSON.parse(opts.body):null,authorization=opts.headers.Authorization;
  calls.push({u,method,authorization,body});
  if(u.pathname.endsWith('/settings'))return response({external:{google:true}});
  if(u.searchParams.get('grant_type')==='password')return response(token('original'));
  if(u.searchParams.get('grant_type')==='pkce')return response(token('candidate'));
  if(u.pathname.endsWith('/identities/authorize'))return response({url:authorize},linkStatus);
  if(u.pathname.endsWith('/user'))return response(authorization==='Bearer original'?baseUser:candidate);
  throw Error('Unexpected path');
 },Date.now,storage);
 return {auth,storage,calls};
}

test('Telegram uses canonical PKCE and requests no phone, messaging, or contacts',()=>{
 const url=new URL(oauthURL(telegram,'https://example.invalid/callback',codeChallenge));
 assert.equal(url.searchParams.get('provider'),telegram);
 assert.equal(url.searchParams.get('code_challenge_method'),'s256');
 assert.equal(url.searchParams.has('scopes'),false);
 assert.throws(()=>oauthURL(telegram,'https://attacker@example.invalid/callback',codeChallenge),/Invalid/);
});

test('Telegram is disabled if neither hosted readiness nor approved release config exists',async()=>{
 const {auth}=setup();
 const map=await auth.providers();
 assert.equal(map[telegram],false);
 assert.equal(map.google,true);
});

test('link starts from the current verified account and requires the Telegram origin',async()=>{
 const {auth,calls}=setup();
 await auth.signIn('example@example.invalid','test');
 await assert.rejects(auth.linkURL(telegram,'https://example.invalid/callback',codeChallenge,'wrong-id'),/original/);
 assert.equal(calls.filter(c=>c.u.pathname.includes('identities')).length,0);
 assert.match(await auth.linkURL(telegram,'https://example.invalid/callback',codeChallenge,uuid),/^https:\/\/oauth\.telegram\.org\/auth/);
 const request=calls.at(-1);
 assert.equal(request.authorization,'Bearer original');
 assert.equal(request.u.searchParams.get('code_challenge'),codeChallenge);
 for(const options of [{authorize:'https://oauth.telegram.org.example.invalid/'},{linkStatus:422}]){
   const {auth:a}=setup(options);await a.signIn('example@example.invalid','test');
   await assert.rejects(a.linkURL(telegram,'https://example.invalid/callback',codeChallenge,uuid),/invalid address|isn’t available/);
 }
});

test('another sign-in method keeps account-linked app preferences in independent client sessions',async()=>{
 const {auth,storage}=setup();
 const preferences=new Map([[uuid,{theme:'night',layout:'compact'}]]);
 await auth.signIn('example@example.invalid','test');
 assert.deepEqual(preferences.get((await auth.getUser()).id),{theme:'night',layout:'compact'});
 const result=await auth.exchangeLinkedCode('linked-code',codeChallenge,{userId:uuid,provider:telegram});
 assert.equal(result.id,uuid);
 assert.equal(storage.getItem('somniel.identity.v1'),'refresh-candidate');
 const {auth:other,storage:otherStorage}=setup();
 await other.exchangeCode('fresh-telegram-login',codeChallenge);
 assert.equal((await other.getUser()).id,uuid);
 assert.deepEqual(preferences.get((await other.getUser()).id),{theme:'night',layout:'compact'});
 assert.notEqual(storage,otherStorage);
});

test('wrong account, missing identity, or anonymous callback leaves original session intact',async()=>{
 for(const candidate of [{...linkedUser,id:'another-account'},baseUser,{...linkedUser,is_anonymous:true}]){
  const {auth,storage}=setup({candidate});
  await auth.signIn('example@example.invalid','test');
  await assert.rejects(auth.exchangeLinkedCode('wrong-callback',codeChallenge,{userId:uuid,provider:telegram}),/original|Verified/);
  assert.equal(storage.getItem('somniel.identity.v1'),'refresh-original');
  assert.equal(await auth.authenticatedToken(),'original');
 }
});

test('PKCE attempts are single-use, bounded, scoped, independent of email confirmation',async()=>{
 const local=memory(),tab1=memory(),tab2=memory(),now=99999;
 const challenge=await startAttempt(tab1,'social',{kind:'link',provider:telegram,userId:uuid},now);
 await startAttempt(local,'email',{kind:'email'},now);
 assert.match(challenge,/^[\w-]{43}$/);
 assert.equal(takeAttempt(tab2,'social',{now}),null);
 const pending=takeAttempt(tab1,'social',{now});
 assert.equal(pending.userId,uuid);
 assert.notEqual(pending.verifier,challenge);
 const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(pending.verifier)));
 assert.equal(Buffer.from(digest).toString('base64url'),challenge);
 assert.equal(takeAttempt(tab1,'social',{now}),null);
 assert.equal(takeAttempt(local,'email',{now:now+3600000,email:true}).kind,'email');
 await startAttempt(tab1,'social',{kind:'login',provider:telegram},now);
 assert.equal(takeAttempt(tab1,'social',{now:now+600001}),null);
 assert.match(callbackMessage('identity_already_exists',true),/different Somniel account/);
 assert.match(callbackMessage('access_denied',true),/unchanged/);
});
