import { useCallback, useEffect, useState } from 'react';

/** One tournament, as the public list of the tournament site gives it. */
export interface TournamentCard {
  slug: string;
  name: string;
  status: 'DRAFT' | 'REGISTRATION' | 'RUNNING' | 'FINISHED' | 'ARCHIVED';
  capacity: number;
  /** Approved teams. */
  slotsFilled: number;
  /** No free place: every slot has an approved team or one that waits for approval. */
  full: boolean;
  started: boolean;
  regOpen: boolean;
  regSoon: boolean;
  regOpensAt: string | null;
  regClosesAt: string | null;
  startsAt: string | null;
  prizePool: string | null;
  entryFee: number | null;
  logoUrl: string | null;
}

export type Kind = 'running' | 'open' | 'soon' | 'closed' | 'finished';
export const KIND_BADGE: Record<Kind, [label: string, cls: string]> = {
  running: ['In progress', 'b-live'],
  open: ['Registration open', 'b-ok'],
  soon: ['Opening soon', ''],
  closed: ['Registration closed', ''],
  finished: ['Finished', ''],
};
export const kindOf = (t: TournamentCard): Kind =>
  t.status === 'FINISHED' ? 'finished' : t.started ? 'running' : t.regOpen ? 'open' : t.regSoon ? 'soon' : 'closed';

// Always Indian time, wherever the visitor is.
export const fmtDate = (d: string | null) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }) : '';
export const fmtTime = (d: string) =>
  new Date(d).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }).toUpperCase();

/** The one thing a visitor wants to know at this point of the tournament. */
export function nextStep(t: TournamentCard, kind: Kind) {
  if (kind === 'open' && t.regClosesAt) return `Registration closes ${fmtDate(t.regClosesAt)}, ${fmtTime(t.regClosesAt)}`;
  if (kind === 'soon' && t.regOpensAt) return `Registration opens ${fmtDate(t.regOpensAt)}, ${fmtTime(t.regOpensAt)}`;
  const past = !!t.startsAt && new Date(t.startsAt).getTime() <= Date.now();
  if (kind === 'finished') return past ? `Started ${fmtDate(t.startsAt)}` : 'All matches are played';
  return t.startsAt ? `${past ? 'Started' : 'Starts'} ${fmtDate(t.startsAt)}` : 'Start date coming soon';
}

/** The public tournaments (app/api/tournaments/route.ts asks the tournament site for them). */
export function useTournamentList() {
  const [list, setList] = useState<TournamentCard[] | null>(null);
  const [error, setError] = useState('');
  const load = useCallback(() => {
    setError('');
    fetch('/api/tournaments')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error())))
      .then(setList)
      .catch(() => setError('The tournaments could not be loaded. Check your connection and try again.'));
  }, []);
  useEffect(load, [load]);
  return { list, error, load };
}
