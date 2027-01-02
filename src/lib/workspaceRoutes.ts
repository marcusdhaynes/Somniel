// One set of public route names; legacy admin URLs remain safe aliases.
export const WORKSPACE_ADMIN_PATHS = [
  '/dashboard/administration', '/dashboard/employees', '/dashboard/contractor-projects',
  '/dashboard/cms', '/dashboard/payroll', '/dashboard/payscale', '/dashboard/roadmap'
] as const;
export const LEGACY_ADMIN_DESTINATIONS: Readonly<Record<string,string>> = Object.freeze({
  '/admin': '/dashboard/administration',
  '/admin/employees': '/dashboard/employees',
  '/admin/contractor-projects': '/dashboard/contractor-projects',
  '/admin/cms': '/dashboard/cms',
  '/admin/payroll': '/dashboard/payroll',
  '/admin/payscale': '/dashboard/payscale',
  '/admin/roadmap': '/dashboard/roadmap',
  '/admin/settings': '/dashboard/settings',
});
export const WORKSPACE_PATHS = new Set(['/dashboard','/dashboard/files','/dashboard/settings',...WORKSPACE_ADMIN_PATHS]);
export function canonicalWorkspacePath(value: unknown): string {
  if (typeof value !== 'string' || !value.startsWith('/')) return '/dashboard';
  const path=value.replace(/\/+$/,'');
  return LEGACY_ADMIN_DESTINATIONS[path] || (WORKSPACE_PATHS.has(path) ? path : '/dashboard');
}
