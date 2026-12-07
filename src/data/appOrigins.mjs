// Verified production origins take precedence over GitHub's repository homepage
// and any older preview manifest. Add only deployments verified against source.
const productionOrigins = Object.freeze({
  marmaladeplayer: 'https://marmaladeum.com/',
  calliopen: 'https://calliopen.com/',
  seneternal: 'https://seneternal.com/',
  plutrade: 'https://plutrade.com/',
});
export function canonicalAppRepo(repo) {
  return repo.toLowerCase() === 'marmaladeum' ? 'MarmaladePlayer' : repo;
}
export function canonicalAppName(repo, fallback) {
  return canonicalAppRepo(repo).toLowerCase() === 'marmaladeplayer' ? 'Marmaladeum' : fallback;
}
export function canonicalAppUrl(repo, fallback) {
  const key = canonicalAppRepo(repo).toLowerCase();
  return Object.hasOwn(productionOrigins, key) ? productionOrigins[key] : fallback;
}
