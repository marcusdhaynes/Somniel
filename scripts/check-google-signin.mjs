import {PROJECT,PUBLIC_KEY,oauthURL} from '../public/somniel-login/v1/identity.mjs';
import {randomBytes,createHash} from 'node:crypto';
const response=await fetch(PROJECT+'/auth/v1/settings',{headers:{apikey:PUBLIC_KEY},cache:'no-store',signal:AbortSignal.timeout(15000)});
if(!response.ok)throw Error('Auth settings HTTP '+response.status);
const settings=await response.json();
console.log('Google provider enabled:',settings.external?.google===true);
if(settings.external?.google!==true)throw Error('BLOCKED: Google OAuth is not enabled in the shared Supabase project.');
const callbacks=['https://marcusdhaynes.github.io/Somniel/somniel-login/account/','https://marcusdhaynes.github.io/Confluence/'];
for(const callback of callbacks){
 const challenge=createHash('sha256').update(randomBytes(32)).digest('base64url');
 const res=await fetch(oauthURL('google',callback,challenge),{redirect:'manual',signal:AbortSignal.timeout(15000)});
 const location=res.headers.get('location');
 if(!location||res.status<300||res.status>=400)throw Error('Google authorization failed (HTTP '+res.status+') for '+callback);
 const target=new URL(location);
 if(target.origin!=='https://accounts.google.com')throw Error('Unexpected authorization destination for '+callback);
 if(target.searchParams.get('redirect_uri')!==PROJECT+'/auth/v1/callback')throw Error('Unexpected Google callback URI');
 const scopes=new Set((target.searchParams.get('scope')||'').split(' '));
 if(!scopes.has('openid')||!(scopes.has('email')||scopes.has('https://www.googleapis.com/auth/userinfo.email')))throw Error('Google identity scopes missing');
 console.log('PASS: Google authorization starts for '+callback);
}
console.log('Provider redirect verified; interactive account sign-in still requires a consenting Google user.');
