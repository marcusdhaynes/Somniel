import React, { Suspense, lazy } from 'react';
import { BrowserRouter, HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CMSProvider } from './context/CMSContext';
import { ThemeProvider } from './context/ThemeContext';
import { UpdateBanner } from './updates';
import { prefetchOnIdle } from './lib/routePrefetch';
import { canonicalWorkspacePath, WORKSPACE_ADMIN_PATHS } from './lib/workspaceRoutes';

// Public websites use readable history URLs; Tauri desktop/mobile builds
// use hash routing so their internal WebView never requests missing deep files.
const Router = import.meta.env.PROD && import.meta.env.BASE_URL === './'
  ? HashRouter : BrowserRouter;

// Layouts
import PublicLayout from './components/layout/PublicLayout';
const DashboardLayout = lazy(() => import('./components/layout/DashboardLayout'));
const AdminWorkspace = lazy(() => import('./components/layout/AdminWorkspace'));

// Public Pages
const Home = lazy(() => import('./pages/public/Home'));
const Subsidiaries = lazy(() => import('./pages/public/Subsidiaries'));
const Founders = lazy(() => import('./pages/public/Founders'));
// Founders page hidden Jan 1, 2027 at Marcus's direction. Flip to true to restore it; page code/content stay intact.
const FOUNDERS_PAGE_VISIBLE = false;
const Scholarship = lazy(() => import('./pages/public/Scholarship'));
const Trust = lazy(() => import('./pages/public/Trust'));
const Projects = lazy(() => import('./pages/public/Projects'));
const Crypto = lazy(() => import('./pages/public/Crypto'));
const Games = lazy(() => import('./pages/public/Games'));
const Login = lazy(() => import('./pages/public/Login'));
const AuthBridge = lazy(() => import('./pages/public/AuthBridge'));

// Dashboard Pages
const UserDashboard = lazy(() => import('./pages/dashboard/UserDashboard'));
const FileExplorer = lazy(() => import('./pages/dashboard/FileExplorer'));

// Admin Pages
const AdminOverview = lazy(() => import('./pages/admin/AdminOverview'));
const EmployeeManagement = lazy(() => import('./pages/admin/EmployeeManagement'));
const ContractorProjects = lazy(() => import('./pages/admin/ContractorProjects'));
const PayrollManagement = lazy(() => import('./pages/admin/PayrollManagement'));
const PayScale = lazy(() => import('./pages/admin/PayScale'));
const CMSManagement = lazy(() => import('./pages/admin/CMSManagement'));
const Roadmap = lazy(() => import('./pages/admin/Roadmap'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'));

// Keep existing navigation and layout mounted during asynchronous route imports.
// Preloaded routes appear directly without a spinner, modal, or layout jump.
const page = (content: React.ReactNode) => <Suspense fallback={null}>{content}</Suspense>;

const RouteWarmup: React.FC = () => {
  const { user, isAdmin, loading } = useAuth();
  React.useEffect(() => {
    if (loading) return;
    // Stage likely route code in idle slices. After an admin signs in,
    // management pages are ready before clicks without a download waterfall.
    // Slow-data users are automatically excluded from speculative work.
    const destinations = user
      ? (isAdmin
        ? ['/dashboard', '/dashboard/files', '/dashboard/settings', ...WORKSPACE_ADMIN_PATHS]
        : ['/dashboard', '/dashboard/files', '/dashboard/settings'])
      : ['/projects', '/subsidiaries'];
    return prefetchOnIdle(destinations);
  }, [user, isAdmin, loading]);
  return null;
};

export const ProtectedRoute: React.FC<{ children: React.ReactNode; adminOnly?: boolean }> = ({ children, adminOnly }) => {
  const { user, loading, roleLoading, isAdmin } = useAuth();
  const location = useLocation();

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace state={{returnTo:canonicalWorkspacePath(location.pathname)}} />;
  if (adminOnly && roleLoading && !isAdmin) return <p role="status" className="p-4 text-xs text-muted">Verifying administrator access…</p>;
  if (adminOnly && !isAdmin) return <Navigate to="/dashboard" replace />;

  return <>{children}</>;
};

const LegacyAdminRedirect: React.FC = () => {
  const location=useLocation();
  return <Navigate to={canonicalWorkspacePath(location.pathname)} replace />;
};

// Export the real route tree so isolated qualification can mount it with
// synthetic auth and inert page data, never production credentials.
export const AppRoutes: React.FC = () => (
                <Routes>
                  {/* OAuth relay must not render the standard site navigation. */}
                  <Route path="/auth-bridge" element={page(<AuthBridge />)} />

                  {/* Public Routes */}
                  <Route element={<PublicLayout />}>
                    <Route path="/" element={page(<Home />)} />
                    <Route path="/somniel" element={page(<Home />)} />
                    <Route path="/subsidiaries" element={page(<Subsidiaries />)} />
                    <Route path="/founders" element={FOUNDERS_PAGE_VISIBLE ? page(<Founders />) : <Navigate to="/" replace />} />
                    <Route path="/trust" element={page(<Trust />)} />
                    <Route path="/scholarship" element={page(<Scholarship />)} />
                    <Route path="/projects" element={page(<Projects />)} />
                    <Route path="/crypto" element={page(<Crypto />)} />
                    <Route path="/games" element={page(<Games />)} />
                    <Route path="/login" element={page(<Login />)} />
                  </Route>

                  {/* Single workspace; the administrator provider and pages mount only after authorization. */}
                  <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
                    <Route index element={page(<UserDashboard />)} />
                    <Route path="files" element={page(<FileExplorer />)} />
                    <Route path="settings" element={page(<AdminSettings />)} />
                    <Route element={<ProtectedRoute adminOnly><AdminWorkspace /></ProtectedRoute>}>
                      <Route path="administration" element={page(<AdminOverview />)} />
                      <Route path="employees" element={page(<EmployeeManagement />)} />
                      <Route path="contractor-projects" element={page(<ContractorProjects />)} />
                      <Route path="payroll" element={page(<PayrollManagement />)} />
                      <Route path="payscale" element={page(<PayScale />)} />
                      <Route path="cms" element={page(<CMSManagement />)} />
                      <Route path="roadmap" element={page(<Roadmap />)} />
                    </Route>
                  </Route>
                  {/* Old bookmarks remain role-gated, then redirect to their unified equivalents. */}
                  <Route path="/admin/*" element={<ProtectedRoute adminOnly><LegacyAdminRedirect /></ProtectedRoute>} />

                  {/* Fallback */}
                  <Route path="*" element={<Navigate to="/" />} />
                </Routes>
);

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CMSProvider>
            <UpdateBanner />
            <RouteWarmup />
            <Router basename={import.meta.env.BASE_URL === './' ? '/' : import.meta.env.BASE_URL}>
              <Suspense fallback={null}>
                <AppRoutes />
              </Suspense>
            </Router>
        </CMSProvider>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
