import {SOCIAL_PROVIDERS} from './identity.mjs';

const ATTEMPT_TTL=10*60*1000;
const toBase64URL=bytes=>btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
const validVerifier=value=>typeof value==='string'&&/^[A-Za-z0-9_-]{43}$/.test(value);
const validShape=record=>record&&validVerifier(record.verifier)&&
  (record.kind==='email'?!record.provider&&!record.userId:
    SOCIAL_PROVIDERS.includes(record.provider)&&
    (record.kind==='login'?!record.userId:record.kind==='link'&&typeof record.userId==='string'&&!!record.userId));

export async function startAttempt(storage,key,{kind,provider=null,userId=null},now=Date.now()){
 const verifier=toBase64URL(crypto.getRandomValues(new Uint8Array(32)));
 const record={kind,provider,userId,verifier,time:now};
 if(!validShape(record))throw Error('Invalid sign-in request.');
 const challenge=toBase64URL(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))));
 storage.setItem(key,JSON.stringify(record));
 return challenge;
}

export function takeAttempt(storage,key,{now=Date.now(),email=false}={}){
 const raw=storage.getItem(key);
 storage.removeItem(key);
 let record;try{record=JSON.parse(raw);}catch{return null;}
 if(!validShape(record)||(record.kind==='email')!==email||!Number.isFinite(record.time)||record.time>now||now-record.time>(email?86400000:ATTEMPT_TTL))return null;
 return record;
}

export function callbackMessage(code,link){
 if(['identity_already_exists','email_exists','conflict'].includes(code)&&link)return 'That sign-in method belongs to a different Somniel account. Neither account was merged or changed.';
 if(['access_denied','user_denied','cancelled'].includes(code))return link?'Linking cancelled. Your current account is unchanged.':'Sign-in cancelled. Try again when you’re ready.';
 return link?'Couldn’t link this sign-in method. Sign in with your usual method and try again.':'Sign-in could not be completed. Please try again.';
}
