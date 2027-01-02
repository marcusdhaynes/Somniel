import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Sun, Moon, LayoutDashboard, CircleUserRound, LogOut, Settings2 } from 'lucide-react';
import { cn } from '../../lib/utils';

export const HeaderActions: React.FC = () => {
  const { user, profile, isAdmin, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState('');
  const menuRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLButtonElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => { setMenuOpen(false); setError(''); }, [location.pathname, user?.uid]);
  useEffect(() => {
    const outside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setMenuOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && menuOpen) { setMenuOpen(false); accountRef.current?.focus(); }
    };
    document.addEventListener('mousedown', outside);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('mousedown', outside); document.removeEventListener('keydown', escape); };
  }, [menuOpen]);

  const handleLogout = async () => {
    setSigningOut(true); setError('');
    try { await signOut(); setMenuOpen(false); navigate('/', { replace: true }); }
    catch { setError('Could not sign out. Please try again.'); }
    finally { setSigningOut(false); }
  };
  const buttonClass = "h-5 w-5 lg:h-8 lg:w-8 text-muted/90 hover:text-accent transition-colors rounded-full hover:bg-fg/10 border border-border shadow-sm flex items-center justify-center shrink-0";
  const iconClass = "w-3 h-3 lg:w-4 lg:h-4";
  const menuItem = "flex items-center gap-2 w-full rounded-lg px-3 py-2 text-xs font-semibold text-fg hover:bg-accent/10 hover:text-accent transition-colors";
  return (
    <div data-testid="header-actions" className="flex items-center gap-1 lg:gap-2.5 relative" ref={menuRef}>
      <button type="button" onClick={toggleTheme} className={buttonClass} title={theme==='dark'?'Switch to light mode':'Switch to dark mode'} aria-label={theme==='dark'?'Switch to light mode':'Switch to dark mode'}>
        {theme === 'dark' ? <Sun className={iconClass} /> : <Moon className={iconClass} />}
      </button>
      <Link to={user ? '/dashboard' : '/login'} className={buttonClass} title="Dashboard" aria-label="Dashboard" data-testid="workspace-header-link">
        <LayoutDashboard className={iconClass} />
      </Link>
      {!user ? (
        <Link to="/login" className={cn(buttonClass,'border-accent/50 text-accent')} title="Somniel Login" aria-label="Account Login" data-testid="account-login-button">
          <CircleUserRound className={iconClass} />
        </Link>
      ) : (
        <button ref={accountRef} type="button" onClick={()=>setMenuOpen(v=>!v)} className={cn(buttonClass,'border-accent/50',menuOpen&&'text-accent bg-accent/10')} title="Account" aria-label="Account" aria-expanded={menuOpen} data-testid="account-menu-button">
          <CircleUserRound className={iconClass} />
        </button>
      )}
      {user && menuOpen && (
        <div className="absolute top-full right-0 mt-2 w-48 sm:w-56 rounded-xl border border-border bg-surface shadow-2xl z-50 p-1.5" data-testid="account-menu">
          <div className="px-3 py-2 border-b border-border mb-1">
            <p className="truncate text-xs font-bold text-fg">{profile?.displayName || user.displayName || 'Somniel Account'}</p>
            <p className="truncate text-[10px] text-muted">{user.email || 'Signed-in account'}</p>
            <p className="mt-1 text-[10px] font-semibold text-accent">{isAdmin ? 'Administrator' : 'Member'}</p>
          </div>
          <Link to="/dashboard" onClick={()=>setMenuOpen(false)} className={menuItem}><LayoutDashboard className="w-4 h-4"/> Dashboard</Link>
          <Link to="/dashboard/settings" onClick={()=>setMenuOpen(false)} className={menuItem}><Settings2 className="w-4 h-4"/> Account & Settings</Link>
          <button type="button" onClick={handleLogout} disabled={signingOut} className={cn(menuItem,'hover:text-red-500 hover:bg-red-500/10 disabled:opacity-50')}><LogOut className="w-4 h-4"/> {signingOut?'Signing out…':'Sign Out'}</button>
          {error&&<p role="alert" className="px-3 py-1 text-[10px] text-red-400">{error}</p>}
        </div>
      )}
    </div>
  );
};
