// Shared account management. Usernames belong to the immutable Somniel Auth UUID.
export const USERNAME_RULE=/^[a-z0-9_]{3,24}$/;
const RESERVED=new Set(['admin','administrator','somniel','support','system','root','moderator','official','null','undefined']);
export const normalizeUsername=value=>String(value??'').trim().replace(/^@/,'').toLowerCase();
export const validUsername=value=>USERNAME_RULE.test(value)&&!RESERVED.has(value);
export const ACCOUNT_PORTAL='https://marcusdhaynes.github.io/Somniel/somniel-login/account/';
export const PROVIDER_LABELS=Object.freeze({google:'Google',apple:'Apple',azure:'Microsoft',github:'GitHub',facebook:'Meta / Facebook',twitter:'X',linkedin_oidc:'LinkedIn',discord:'Discord',twitch:'Twitch',email:'Email','custom:telegram':'Telegram','custom:amazon':'Amazon','custom:tiktok':'TikTok','custom:reddit':'Reddit','custom:snapchat':'Snapchat','custom:line':'LINE'});
export const providerLabel=id=>PROVIDER_LABELS[id]||String(id).replace(/^custom:/,'').replace(/^./,c=>c.toUpperCase());
const PROJECT='https://tbrqqjrzknhdnwcpkqro.supabase.co',PUBLIC_KEY='sb_publishable_BlALANbrrBPf_0IHiuL7HQ_55P6XiTS';
export async function accountRest(identity,table,query='',method='GET',body,prefer='return=representation'){
 const token=await identity.authenticatedToken();const r=await fetch(PROJECT+'/rest/v1/'+table+(query?'?'+query:''),{method,headers:{apikey:PUBLIC_KEY,Authorization:'Bearer '+token,'Content-Type':'application/json',Prefer:prefer},body:body===undefined?undefined:JSON.stringify(body),credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)});
 if(!r.ok){if(r.status===409)throw Error('That username is already taken.');throw Error('Account service unavailable (HTTP '+r.status+').');}return r.status===204?[]:await r.json();
}
export async function readUsername(identity,userId){const rows=await accountRest(identity,'somniel_usernames','user_id=eq.'+encodeURIComponent(userId)+'&select=username');return rows[0]?.username||'';}
export async function usernameAvailable(identity,userId,value){const username=normalizeUsername(value);if(!validUsername(username))return false;const rows=await accountRest(identity,'somniel_usernames','username=eq.'+encodeURIComponent(username)+'&select=user_id');return !rows.length||rows[0].user_id===userId;}
export async function saveUsername(identity,userId,value){const username=normalizeUsername(value);if(!validUsername(username))throw Error('Use 3–24 letters, digits or underscores; reserved names are not allowed.');const rows=await accountRest(identity,'somniel_usernames','on_conflict=user_id','POST',{user_id:userId,username},'resolution=merge-duplicates,return=representation');if(rows[0]?.username!==username)throw Error('Username could not be saved.');return username;}
export function mountAccountManager(root,{identity,user,username='',onSaved=()=>{},onLink=null,onMerge=null,onConnect=null,pendingCombine=null,onCombine=null,onDismissCombine=null,onAlreadyHaveAccount=null,providers={},compact=false}){
 onConnect=onConnect||onLink;
 root.replaceChildren();root.classList.add('somniel-account-manager');
 const form=document.createElement('form');form.innerHTML='<label><strong>Somniel Account Username</strong><input type="text" maxlength="24" autocomplete="off" autocapitalize="none" spellcheck="false" required placeholder="Unique Username"></label><small>3–24 letters, numbers or underscores. One username across all Somniel apps.</small><span role="status" aria-live="polite"></span><button type="submit" disabled>Save Username</button>';
 const input=form.querySelector('input'),note=form.querySelector('span'),save=form.querySelector('button');input.value=username;let revision=0,timer=0,checking=false,current=username,disposed=false;
 const verify=async()=>{const v=normalizeUsername(input.value),n=++revision;save.disabled=true;checking=false;if(!validUsername(v)){note.textContent='Invalid or reserved username.';return;}if(v===current){note.textContent='Your Current Username';return;}note.textContent='Checking Availability…';checking=true;try{const available=await usernameAvailable(identity,user.id,v);if(n!==revision||disposed)return;note.textContent=available?'Available':'Already Taken';save.disabled=!available;}catch(e){if(n===revision)note.textContent=e.message;}finally{if(n===revision)checking=false;}};
 input.addEventListener('input',()=>{++revision;clearTimeout(timer);save.disabled=true;note.textContent='Checking Availability…';timer=setTimeout(verify,250);});
 form.onsubmit=async e=>{e.preventDefault();if(checking||save.disabled)return;save.disabled=true;input.disabled=true;try{current=await saveUsername(identity,user.id,input.value);input.value=current;note.textContent='Username Saved';collapseEdit();await onSaved(current);}catch(e){note.textContent=e.message;save.disabled=false;}finally{input.disabled=false;}};
 note.textContent=username?'Your Current Username':'Required to Complete Your Account';
 let collapseEdit=()=>{};
 if(compact){
  form.querySelector('strong').textContent='Somniel Username';
  const label=form.querySelector('label'),heading=label.querySelector('strong'),header=document.createElement('div');header.className='sl-section-header';
  const change=document.createElement('button');change.type='button';change.textContent=username?'Change':'Create';change.className='sl-small-action';
  header.append(heading,change);label.before(header);input.setAttribute('aria-label','Somniel Username');
  const help=form.querySelector('small'),cancel=document.createElement('button');cancel.type='button';cancel.textContent='Cancel';save.textContent='Save';const buttons=document.createElement('div');buttons.className='sl-edit-actions';save.before(buttons);buttons.append(cancel,save);
  const edit=enabled=>{++revision;clearTimeout(timer);checking=false;input.readOnly=!enabled;help.hidden=!enabled;note.hidden=!enabled;buttons.hidden=!enabled;change.hidden=enabled;cancel.hidden=!current;change.textContent=current?'Change':'Create';input.value=current;save.disabled=true;if(enabled){note.textContent=current?'':'Choose your unique username.';input.focus();}};
  collapseEdit=()=>edit(false);change.onclick=()=>edit(true);cancel.onclick=()=>edit(false);edit(!username);
 }
 let alreadyWrap=null;if(!username&&onAlreadyHaveAccount){const wrap=document.createElement('div');alreadyWrap=wrap;wrap.style.cssText='margin:12px 0';const link=document.createElement('a');link.href='#';link.textContent='Already have an account?';link.onclick=e=>{e.preventDefault();onAlreadyHaveAccount();};wrap.append(link);}
 const linked=document.createElement('div');linked.className='somniel-linked-methods';const title=document.createElement('strong');title.textContent='Ways to sign in';linked.append(title);const linkedIds=[...new Set((user.identities||[]).map(i=>i.provider))];
 const linkStatus=document.createElement('span');linkStatus.setAttribute('role','status');linkStatus.setAttribute('aria-live','polite');
 const actionButtons=[];
 const runAction=async(fn,id)=>{for(const b of actionButtons)b.disabled=true;linkStatus.textContent='';try{await fn(id);}catch(e){linkStatus.textContent=e.message;for(const b of actionButtons)b.disabled=false;}};
 if(pendingCombine&&onCombine){const label=providerLabel(pendingCombine);const banner=document.createElement('div');banner.className='sl-combine-banner';banner.style.cssText='display:flex;flex-direction:column;gap:10px;margin:10px 0';const text=document.createElement('small');text.textContent='That '+label+' sign-in already has its own Somniel account. Combine it into this account? You will sign in with '+label+' once to prove it is yours, then both sign-ins open this account.';banner.append(text);const combine=document.createElement('button');combine.type='button';combine.textContent='Combine accounts';combine.onclick=()=>runAction(onCombine,pendingCombine);actionButtons.push(combine);banner.append(combine);if(onDismissCombine){const dismiss=document.createElement('button');dismiss.type='button';dismiss.textContent='Not now';dismiss.onclick=()=>onDismissCombine();banner.append(dismiss);}linked.append(banner);}
 const enabledIds=Object.entries(providers).filter(([,enabled])=>enabled).map(([id])=>id);
 const rowIds=[...new Set([...enabledIds,...linkedIds])];
 if(onConnect||rowIds.length){const prompt=document.createElement('small');prompt.textContent='Connect another sign-in so you never get locked out:';linked.append(prompt);
  for(const id of rowIds){const row=document.createElement('div');row.className='sl-signin-row';row.style.cssText='display:flex;align-items:center;gap:12px;margin:8px 0';const name=document.createElement('span');name.style.minWidth='90px';name.textContent=providerLabel(id);row.append(name);
   if(linkedIds.includes(id)){const done=document.createElement('small');done.textContent='Connected';row.append(done);}
   else if(onConnect){const btn=document.createElement('button');btn.type='button';btn.textContent='Connect';btn.onclick=()=>runAction(onConnect,id);actionButtons.push(btn);row.append(btn);}
   linked.append(row);}}
 if(!onConnect){const a=document.createElement('a');a.href=ACCOUNT_PORTAL;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Add / Manage Sign-In Accounts';linked.append(a);}
 linked.append(linkStatus);
 if(onConnect){const a=document.createElement('a');a.href=ACCOUNT_PORTAL;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Manage All Sign-In Accounts';linked.append(a);}if(compact){const manage=document.createElement('button');manage.type='button';manage.className='sl-manage-accounts';manage.textContent='Manage All Sign-In Accounts';linked.hidden=true;const back=document.createElement('button');back.type='button';back.textContent='Back To Account';back.className='sl-small-action';linked.prepend(back);const toggle=enabled=>{linked.hidden=!enabled;form.hidden=enabled;manage.hidden=enabled;const view=root.closest('.sl-account-view');if(view)view.toggleAttribute('data-managing-accounts',enabled);if(enabled)back.focus();else manage.focus();};manage.onclick=()=>toggle(true);back.onclick=()=>toggle(false);root.append(form,...(alreadyWrap?[alreadyWrap]:[]),manage,linked);}else root.append(form,...(alreadyWrap?[alreadyWrap]:[]),linked);return {dispose(){disposed=true;++revision;clearTimeout(timer);},check:verify};
}
