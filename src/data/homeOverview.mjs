// Published homepage vocabulary shared by React and its no-JS first paint.
export const HOME_HERO = {
  title: 'A longer view of enterprise.',
  subtitle: 'Somniel Holdings brings technology, creative projects and long-term stewardship together under one company.',
  cta: 'Explore the portfolio',
};
const old = {
  title: 'Building the Future of Enterprise',
  subtitle: 'Somniel Holdings LLC is a premier global investment firm managing a diverse portfolio of market-leading subsidiaries and experimental initiatives.',
  cta: 'Explore Our Portfolio',
};
export function resolveHomeHero(hero) {
  return Object.fromEntries(Object.entries(HOME_HERO).map(([key,value]) => [
    key, typeof hero?.[key] === 'string' && hero[key].trim() && hero[key].trim() !== old[key] ? hero[key] : value
  ]));
}
export const HOME_CHAPTERS = [
  { number: '01', title: 'The portfolio', description: 'Explore the businesses and products that make up Somniel.', route: 'subsidiaries' },
  { number: '02', title: 'The work', description: 'Discover our published applications, games and ongoing initiatives.', route: 'projects' },
  { number: '03', title: 'Stewardship', description: 'Read the proposed trust structure and its long-term intentions.', route: 'trust' },
];
