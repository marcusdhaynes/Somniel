import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, ArrowRight } from 'lucide-react';
import { canonicalWorkspacePath } from '../../lib/workspaceRoutes';
import { enterpriseLoginDocument, ENTERPRISE_PANEL_CHANNEL } from '../../lib/enterpriseLoginDocument';

const Login: React.FC = () => {
  const { signIn, user, loading } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const frameRef = React.useRef<HTMLIFrameElement>(null);
  const busy = React.useRef(false);
  const [nonce] = React.useState(()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join(''));
  const [initialTheme] = React.useState(theme);
  const [panelHeight,setPanelHeight]=React.useState(370);
  const [panelState,setPanelState]=React.useState<'loading'|'ready'|'unavailable'>('loading');
  const [signingIn,setSigningIn]=React.useState(false);
  const [fallback,setFallback]=React.useState(false);
  const [loginError,setLoginError]=React.useState('');
  const html=React.useMemo(()=>enterpriseLoginDocument(nonce,initialTheme),[nonce,initialTheme]);

  React.useEffect(()=>{
    if(user)navigate(canonicalWorkspacePath((location.state as {returnTo?:unknown}|null)?.returnTo),{replace:true});
  },[user,navigate,location.state]);

  const handleLogin=React.useCallback(async()=>{
    if(busy.current||loading)return;
    busy.current=true;setLoginError('');setSigningIn(true);
    try {
      // The existing Firebase adapter opens its approved first-party Google
      // bridge synchronously. No shared Somniel credential grants a role.
      await signIn();
    }catch(error){
      const code=error&&typeof error==='object'&&'code' in error?String(error.code):'';
      if(code==='auth/popup-blocked')setFallback(true);
      const messages:Record<string,string>={
        'auth/unauthorized-domain':'Google sign-in is not authorized for this host.',
        'auth/operation-not-allowed':'Google sign-in is not enabled for this enterprise portal.',
        'auth/popup-blocked':'Your browser blocked the pop-up. Continue with Google below and allow the sign-in window.',
        'auth/popup-closed-by-user':'Sign-in was cancelled. Select Continue with Google to try again.',
        'auth/cancelled-popup-request':'The previous sign-in was interrupted. Try again.',
        'auth/network-request-failed':'Google sign-in could not reach the authentication service. Check your connection.',
        'auth/invalid-api-key':'Enterprise authentication is unavailable. Please try again later.',
        'auth/configuration-not-found':'Enterprise Google authentication is not configured.',
      };
      setLoginError(messages[code]||'Google sign-in could not complete. Please try again.');
    }finally{busy.current=false;setSigningIn(false);}
  },[loading,signIn]);

  const invoke=React.useRef(handleLogin);
  invoke.current=handleLogin;
  React.useEffect(()=>{
    const onMessage=(event:MessageEvent)=>{
      // The opaque iframe supplies no session token or identity. Only
      // its allowlisted channel, nonce and exact frame source are accepted.
      if(event.source!==frameRef.current?.contentWindow||event.origin!=='null')return;
      const d=event.data;
      if(!d||d.channel!==ENTERPRISE_PANEL_CHANNEL||d.nonce!==nonce)return;
      if(d.kind==='height'){
        const value=Number(d.height);if(Number.isFinite(value)&&value>=100&&value<=1600)setPanelHeight(Math.ceil(value));
      }else if(d.kind==='ready'){setPanelState('ready');}
      else if(d.kind==='unavailable'){setPanelState('unavailable');setFallback(true);}
      else if(d.kind==='google-intent'){
        // Browser popup policy may require a direct parent click. Never
        // silently retry or weaken it: expose the existing secure button.
        if(navigator.userActivation&& !navigator.userActivation.isActive){
          setFallback(true);setLoginError('Your browser requires a direct click to open Google sign-in. Continue below.');
          return;
        }
        void invoke.current();
      }
    };
    window.addEventListener('message',onMessage);
    return ()=>window.removeEventListener('message',onMessage);
  },[nonce]);

  React.useEffect(()=>{
    if(panelState!=='loading')return;
    const timer=window.setTimeout(()=>{setPanelState('unavailable');setFallback(true);},10000);
    return ()=>window.clearTimeout(timer);
  },[panelState]);
  React.useEffect(()=>{
    frameRef.current?.contentWindow?.postMessage({channel:ENTERPRISE_PANEL_CHANNEL,nonce,kind:'state',theme,enabled:!loading&&!signingIn},'*');
  },[nonce,theme,loading,signingIn,panelState]);

  return (
    <div className="min-h-[calc(100dvh-3rem)] flex items-center justify-center px-3 sm:px-6 py-6">
      <section data-testid="enterprise-login" className="w-full max-w-[32rem] rounded-2xl border border-border bg-surface/80 p-3 sm:p-6 shadow-xl">
        <header className="text-center mb-4">
          <img src={import.meta.env.BASE_URL+'brand/somniel.png'} alt="" width={829} height={1201} className="mx-auto h-12 w-auto object-contain"/>
          <div className="mt-2 flex items-center justify-center gap-2 text-accent"><ShieldCheck className="h-4 w-4"/><span className="text-[10px] font-bold uppercase tracking-widest">Somniel Enterprise</span></div>
          <h1 className="mt-2 text-xl sm:text-2xl font-serif font-bold text-fg">Welcome Back</h1>
          <p className="mt-2 text-xs text-muted leading-relaxed">One workspace for members and administrators. Your existing verified account and permissions are unchanged.</p>
        </header>
        {panelState==='loading'&&<p role="status" className="text-center text-xs text-muted py-2">Loading Somniel Login…</p>}
        <iframe ref={frameRef} data-testid="canonical-somniel-login" title="Somniel Login for the enterprise workspace" sandbox="allow-scripts" srcDoc={html} style={{width:'100%',height:panelHeight,border:0,display:panelState==='unavailable'?'none':'block'}} />
        {(fallback||panelState==='unavailable')&&<div className="mt-3 rounded-xl border border-border p-3">
          {panelState==='unavailable'&&<p className="mb-3 text-xs text-muted">The shared Somniel Login panel is currently unavailable. Your existing secure Google sign-in remains available.</p>}
          <button type="button" data-testid="enterprise-google-fallback" onClick={handleLogin} disabled={loading||signingIn} aria-busy={loading||signingIn} className="flex w-full items-center justify-between gap-3 rounded-xl bg-accent px-4 py-3 text-xs font-bold text-bg disabled:opacity-50">
            <span>{loading?'Preparing Google sign-in…':signingIn?'Connecting to Google…':'Continue with Google'}</span><ArrowRight className="h-4 w-4"/>
          </button>
        </div>}
        {signingIn&&<p role="status" className="mt-3 text-center text-xs text-muted">Complete Google sign-in in the secure window.</p>}
        {loginError&&<p role="alert" className="mt-3 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-400">{loginError}</p>}
        <p className="mt-4 border-t border-border pt-3 text-center text-[10px] text-muted">Google is the only enabled identity provider for this enterprise workspace. Access is subject to the existing Firebase account permissions.</p>
      </section>
    </div>
  );
};

export default Login;
