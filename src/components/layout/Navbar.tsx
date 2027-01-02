import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { cn } from '../../lib/utils';
import { prefetchRoute } from '../../lib/routePrefetch';

import { HeaderActions } from './HeaderActions';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const [isOpen, setIsOpen] = React.useState(false);
  const activePath = location.pathname.replace(/\/+$/, '');

  const navItems = [
    { name: 'Subsidiaries', path: '/subsidiaries' },
    { name: 'Trust', path: '/trust' },
    { name: 'Projects', path: '/projects' },
  ];


  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-bg/60 backdrop-blur-xl border-b border-white/5 h-6 lg:h-[2.4rem]">
      <div className="max-w-5xl mx-auto px-1.5 lg:px-3 h-full relative">
        <div className="flex justify-between h-full items-center">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-1.5 lg:space-x-2.5 group">
              <img data-testid="somniel-header-logo" src={import.meta.env.BASE_URL+'brand/somniel.png'} alt="" width={829} height={1201} className="somniel-header-logo object-contain flex-none group-hover:scale-105 transition-transform" />
              <span className="text-xs lg:text-[1rem] font-bold tracking-[-0.05em] text-fg uppercase">Somniel</span>
            </Link>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-3 lg:space-x-5">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                aria-current={activePath === item.path ? 'page' : undefined}
                onPointerEnter={() => prefetchRoute(item.path)}
                onFocus={() => prefetchRoute(item.path)}
                onTouchStart={() => prefetchRoute(item.path)}
                className={cn(
                  "text-[6px] lg:text-[10px] font-bold uppercase tracking-[0.2em] transition-all hover:text-accent relative py-0.25",
                  activePath === item.path ? "text-accent" : "text-muted/60"
                )}
              >
                {item.name}
                {activePath === item.path && (
                  <div className="absolute -bottom-0.5 lg:-bottom-1 left-0 right-0 h-[1.5px] lg:h-[2px] bg-accent rounded-full" />
                )}
              </Link>
            ))}
            
            <div className="h-3 lg:h-5 w-px bg-white/10 mx-0.5 lg:mx-1.5" />

            <HeaderActions />
          </div>

          {/* Public navigation toggle, then the same rightmost account control as desktop. */}
          <div className="md:hidden flex items-center gap-1">
            <button
              onClick={() => setIsOpen(!isOpen)}
              aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isOpen}
              className="text-muted hover:text-accent p-0.75 transition-colors"
            >
              {isOpen ? <X className="w-3 h-3" /> : <Menu className="w-3 h-3" />}
            </button>
            <HeaderActions />
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      {isOpen && (
          <div
            className="md:hidden bg-bg/95 backdrop-blur-2xl border-b border-white/5 overflow-hidden absolute top-6 lg:top-[2.4rem] left-0 right-0"
          >
            <div className="px-3 py-5 space-y-3">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  aria-current={activePath === item.path ? 'page' : undefined}
                  onPointerEnter={() => prefetchRoute(item.path)}
                  onFocus={() => prefetchRoute(item.path)}
                  onTouchStart={() => prefetchRoute(item.path)}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "block px-3 py-2 rounded-xl text-[6px] font-bold uppercase tracking-[0.3em] transition-all",
                    activePath === item.path ? "bg-accent/10 text-accent border-l-2 border-accent" : "text-muted hover:bg-white/5 hover:text-fg"
                  )}
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </div>
        )}
    </nav>
  );
};
