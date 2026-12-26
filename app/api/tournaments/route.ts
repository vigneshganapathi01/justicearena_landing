import { SOURCE } from '@/lib/source';

/** Asks the tournament site at most about twice a minute, however many people open this page. */
export async function GET() {
  try {
    const r = await fetch(`${SOURCE}/tournaments`, { cache: 'no-store', signal: AbortSignal.timeout(9000) });
    const rows: unknown = r.ok ? await r.json() : null;
    if (!Array.isArray(rows)) throw new Error(`status ${r.status}`);
    // Uploaded logos ("/media/…") come through this site: see rewrites in next.config.ts.
    const list = rows.map((t) => ({ ...t, logoUrl: typeof t.logoUrl === 'string' && t.logoUrl.startsWith('/media/') ? `/api${t.logoUrl}` : null }));
    return Response.json(list, { headers: { 'Cache-Control': 'public, max-age=0, s-maxage=30, stale-while-revalidate=300' } });
  } catch (e) {
    console.error('tournament list', e instanceof Error ? e.message : e);
    return Response.json({ message: 'The tournaments could not be loaded.' }, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
}
