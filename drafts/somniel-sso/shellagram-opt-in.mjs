/** Qualified-host-only UI contract; not wired to any production panel. */
export function mountShellagramIntent(root,{capability=false}={}){
 if(capability!==true)return Object.freeze({supported:false,requested:()=>false,reset:()=>{}});
 const anchor=root.querySelector('#keepSignedIn');
 if(!anchor||!anchor.closest('label'))throw new Error('Somniel Login anchor missing');
 const doc=root.ownerDocument;
 const label=doc.createElement('label');label.className='sl-keep-signed-in sl-shellagram-intent';
 const input=doc.createElement('input');input.type='checkbox';input.autocomplete='off';input.checked=false;
 const description=doc.createElement('span');
 description.textContent='Also connect Shellagram (new Telegram access requires your approval)';
 label.append(input,description);anchor.closest('label').after(label);
 return Object.freeze({supported:true,requested:()=>input.checked===true,reset:()=>{input.checked=false;}});
}
