/** Where the public tournament list and the logos come from. Only read, never written. */
export const SOURCE = (process.env.TOURNAMENTS_API ?? 'https://www.justicearena.org/api').replace(/\/$/, '');
