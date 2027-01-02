import React, { useLayoutEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';

const PublicLayout: React.FC = () => {
  const location = useLocation();
  const centered = ['/trust','/projects','/subsidiaries','/scholarship','/crypto','/games','/founders'].includes(location.pathname.replace(/\/+$/,''));
  useLayoutEffect(() => {
    // New pages always begin at the same stable top position, not at the
    // scroll depth inherited from the previous route.
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);
  return (
    <div className="min-h-screen bg-bg text-fg selection:bg-accent/30 selection:text-accent">
      <Navbar />
      <main className="min-h-[calc(100dvh-3rem)]">
        <div className={centered ? "pt-8 lg:pt-12 site-subpage" : "pt-8 lg:pt-12"} data-site-content={centered?"80-percent":undefined}>
          <Outlet />
        </div>
      </main>
      
      <footer className="somniel-footer" data-testid="somniel-footer">
        <div className="somniel-footer-inner">
          <Link to="/" className="somniel-footer-brand"><img data-testid="somniel-footer-logo" src={import.meta.env.BASE_URL+'brand/somniel.png'} alt="" width={829} height={1201} /><span>Somniel</span></Link>
          <div className="somniel-footer-links" aria-label="Footer Links">
            <Link to="/subsidiaries">Subsidiaries</Link>
            <Link to="/trust">Trust</Link>
            <Link to="/projects">Projects</Link>
            <span aria-hidden="true" className="somniel-footer-separator"/>
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
            <a href="#">Cookies</a>
          </div>
          <small className="somniel-footer-copy">© 2026 Somniel Holdings LLC. All rights reserved.</small>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
