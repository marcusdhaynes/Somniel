import React, { useState, useEffect, useLayoutEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  Users, 
  DollarSign, 
  Settings, 
  Map, 
  ShieldCheck,
  LogOut,
  LogIn,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Database,
  Briefcase,
  Settings2,
  ChevronsLeft,
  ChevronsRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { cn } from '../../lib/utils';

import { prefetchRoute } from '../../lib/routePrefetch';

export const Sidebar: React.FC = () => {
  const location = useLocation();
  const { signOut, user, isAdmin } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(() => {
    const saved = localStorage.getItem('sidebar-collapsed');
    return saved === 'true';
  });
  const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' ? window.innerWidth < 768 : false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const expandedWidth = isMobile ? '4.68rem' : '8.5rem';
  const collapsedWidth = isMobile ? '2.3625rem' : '2.625rem';
  const currentWidth = isCollapsed ? collapsedWidth : expandedWidth;

  useLayoutEffect(() => {
    localStorage.setItem('sidebar-collapsed', String(isCollapsed));
    document.documentElement.style.setProperty('--sidebar-width', currentWidth);
    window.dispatchEvent(new Event('sidebar-toggle'));
  }, [isCollapsed, currentWidth]);

  const dashboardItems = [
    { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
    { name: 'My Files', path: '/dashboard/files', icon: Database },
    { name: 'Settings', path: '/dashboard/settings', icon: Settings },
  ];

  const adminItems = [
    { name: 'Administration', path: '/dashboard/administration', icon: ShieldCheck },
    { name: 'Employees', path: '/dashboard/employees', icon: Users },
    { name: 'Projects', path: '/dashboard/contractor-projects', icon: LayoutGrid },
    { name: 'Content', path: '/dashboard/cms', icon: Settings2 },
    { name: 'Payroll', path: '/dashboard/payroll', icon: DollarSign },
    { name: 'Pay Scale', path: '/dashboard/payscale', icon: Briefcase },
    { name: 'Roadmap', path: '/dashboard/roadmap', icon: Map },
  ];

  const items = [...dashboardItems, ...(isAdmin ? adminItems : [])];

  return (
    <>
      {/* Toggle Button - Positioned relative to the sidebar width variable */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className={cn(
          "fixed bg-surface border border-border rounded-full flex items-center justify-center text-muted/80 hover:text-accent hover:border-accent/60 transition-all z-50 shadow-xl group/toggle",
          isMobile ? "top-[3.25rem] w-4 h-4" : "top-[2.75rem] w-4 h-4"
        )}
        style={{ 
          left: `calc(var(--sidebar-width, ${currentWidth}) - ${isMobile ? '0.5rem' : '0.5rem'})`,
          transition: 'none'
        }}
        title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
      >
        {isCollapsed ? (
          <ChevronRight className={cn("group-hover/toggle:scale-110 transition-transform", isMobile ? "w-2.5 h-2.5" : "w-2.5 h-2.5")} />
        ) : (
          <ChevronLeft className={cn("group-hover/toggle:scale-110 transition-transform", isMobile ? "w-2.5 h-2.5" : "w-2.5 h-2.5")} />
        )}
      </button>

      <div
        style={{ width: currentWidth }}
        className="h-screen fixed left-0 top-0 bg-subtle/80 backdrop-blur-3xl border-r border-border flex flex-col z-40 overflow-hidden"
      >
        {/* Header */}
        <div className="px-2 flex items-center justify-start overflow-hidden h-16">
          <Link to="/" className={cn(
            "flex items-center min-w-max group/logo transition-all duration-300",
            isMobile ? "ml-0 gap-0" : "ml-1.5 gap-1"
          )}>
            <img src={import.meta.env.BASE_URL+'brand/somniel.png'} alt="" width={829} height={1201} className="h-6 w-auto object-contain flex-none group-hover/logo:scale-105 transition-transform" />
            <AnimatePresence>
              {!isCollapsed && (
                <motion.div 
                  initial={false}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.15 }}
                  className="flex flex-col items-start overflow-hidden"
                >
                  <span className="font-serif font-bold text-fg text-[10px] leading-none tracking-tight italic group-hover/logo:text-accent transition-colors whitespace-nowrap">
                    Somniel
                  </span>
                  <span className={cn(
                    "text-fg/70 font-bold uppercase tracking-[0.3em] mt-0.5 whitespace-nowrap",
                    isMobile ? "text-[4.2px]" : "text-[6px]"
                  )}>Workspace</span>
                </motion.div>
              )}
            </AnimatePresence>
          </Link>
        </div>

        {/* Navigation */}
        <div className="flex-1 px-2 py-1 overflow-y-auto custom-scrollbar overflow-x-hidden flex flex-col gap-1">
          <div className="h-4 flex items-center justify-start px-3 mb-1">
            <AnimatePresence>
              {!isCollapsed && (
                <motion.div 
                  initial={false}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="w-full text-center"
                >
                  <span className={cn(
                    "font-bold uppercase tracking-[0.4em] text-fg/70 whitespace-nowrap",
                    isMobile ? "text-[4.2px]" : "text-[6px]"
                  )}>Workspace</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          {items.map((item,index) => {
            const isActive = location.pathname.replace(/\/+$/,'') === item.path;
            const adminOnly=index>=dashboardItems.length;
            return (
              <React.Fragment key={item.path}>
                {adminOnly && index===dashboardItems.length && !isCollapsed && <span data-testid="workspace-admin-section" className={cn('mt-2 px-2 text-muted font-bold uppercase tracking-wider border-t border-border pt-2',isMobile?'text-[5px]':'text-[8px]')}>Administration</span>}
              <Link
                data-workspace-route={item.path}
                data-admin-only={adminOnly?'true':undefined}
                aria-current={isActive?'page':undefined}
                aria-label={item.name}
                title={item.name}
                to={item.path}
                onPointerEnter={() => prefetchRoute(item.path)}
                onFocus={() => prefetchRoute(item.path)}
                onTouchStart={() => prefetchRoute(item.path)}
                className={cn(
                  "flex transition-colors duration-200 group relative overflow-hidden rounded-lg font-bold flex-row items-center",
                  isMobile ? "h-5 px-1.5 text-[5px]" : "h-10 px-3 text-[10px]",
                  isActive 
                    ? "bg-accent/10 text-accent shadow-lg shadow-accent/5" 
                    : "text-muted/60 hover:bg-fg/5 hover:text-fg"
                )}
              >
                {isActive && (
                  <div
                    className={cn(
                      "absolute bg-accent rounded-full left-0 top-1/2 -translate-y-1/2 w-0.5",
                      isMobile ? "h-1.5" : "h-3"
                    )}
                  />
                )}
                <item.icon className={cn(
                  "transition-colors duration-200 shrink-0", 
                  isActive ? "text-accent" : "text-muted/40 group-hover:text-fg",
                  isMobile ? "w-3 h-3" : "w-4 h-4"
                )} />
                <AnimatePresence>
                  {!isCollapsed && (
                    <motion.span 
                      initial={false}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -4 }}
                      transition={{ duration: 0.15 }}
                      className={cn(
                        "tracking-tighter uppercase whitespace-nowrap overflow-hidden block flex-1 text-left",
                        isMobile ? "ml-1.5" : "ml-3"
                      )}
                    >
                      {item.name}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>
              </React.Fragment>
            );
          })}
        </div>

        {/* Footer Actions */}
        <div className="p-2 border-t border-border bg-fg/[0.02] flex flex-col gap-1">
          {!user ? (
            <Link
              to="/login"
              className={cn(
                "flex items-center rounded-lg font-bold text-muted/60 hover:bg-fg/5 hover:text-fg transition-colors duration-200 group uppercase tracking-tight px-1 w-full",
                isMobile ? "text-[6.5px] py-0.75 h-3.5" : "text-[13px] py-1.5 h-7"
              )}
            >
              <LogIn className={cn("group-hover:text-accent transition-colors duration-200 shrink-0", isMobile ? "w-3.5 h-3.5" : "w-3.5 h-3.5")} />
              <AnimatePresence>
                {!isCollapsed && (
                  <motion.span
                    initial={false}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className={cn("whitespace-nowrap overflow-hidden block", isMobile ? "ml-0.5" : "ml-1")}
                  >
                    Sign In
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          ) : (
            <button
              onClick={() => signOut()}
              className={cn(
                "flex items-center w-full rounded-lg font-bold text-muted/60 hover:bg-red-500/10 hover:text-red-500 transition-colors duration-200 group uppercase tracking-tight px-1",
                isMobile ? "text-[6.5px] py-0.75 h-3.5" : "text-[13px] py-1.5 h-7"
              )}
            >
              <LogOut className={cn("group-hover:text-red-500 transition-colors duration-200 shrink-0", isMobile ? "w-3.5 h-3.5" : "w-3.5 h-3.5")} />
              <AnimatePresence>
                {!isCollapsed && (
                  <motion.span
                    initial={false}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className={cn("whitespace-nowrap overflow-hidden block", isMobile ? "ml-0.5" : "ml-1")}
                  >
                    Sign Out
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          )}
        </div>
      </div>
    </>
  );
};
