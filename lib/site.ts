/** The tournament site. Every button on this page leads there: registration, matches and logins are not part of this project. */
export const SITE = 'https://www.justicearena.org';

export const LINKS = {
  overview: (slug: string) => `${SITE}/?t=${encodeURIComponent(slug)}`,
  register: (slug: string) => `${SITE}/register?t=${encodeURIComponent(slug)}`,
  schedule: (slug: string) => `${SITE}/schedule?t=${encodeURIComponent(slug)}`,
  tournaments: `${SITE}/tournaments`,
  rules: `${SITE}/info`,
  rulebook: `${SITE}/docs/rulebook.html`,
  team: `${SITE}/login`,
  staff: `${SITE}/staff/login`,
};

/** Who runs the tournaments. */
export const ABOUT =
  'A community esports organiser running Free Fire tournaments for Indian squads: fair rooms, published points tables and quick payouts. Room IDs and passwords go out on WhatsApp before each match.';
