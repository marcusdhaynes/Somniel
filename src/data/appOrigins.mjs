import { projectRoute } from './projectRoutes.mjs';

// Verified production origins take precedence over GitHub's repository homepage
// and any older preview manifest. Since 2026-12-29 the canonical public URL
// of every reviewed app is its Somniel subdomain (<slug>.somniel.com, served
// by the Contabo Caddy proxy to the verified origin recorded in
// projectRoutes.mjs); a GitHub URL is never the visible destination.
// Unreviewed/discovered repositories keep their fallback URL until they are
// added to the reviewed allowlist in projectRoutes.mjs.
export function canonicalAppRepo(repo) {
  return repo.toLowerCase() === 'marmaladeum' ? 'MarmaladePlayer' : repo;
}
export function canonicalAppName(repo, fallback) {
  return canonicalAppRepo(repo).toLowerCase() === 'marmaladeplayer' ? 'Marmaladeum' : fallback;
}
export function canonicalAppUrl(repo, fallback) {
  return projectRoute(canonicalAppRepo(repo))?.url ?? fallback;
}
