'use client';
import { useEffect, useState } from 'react';

/** Live countdown boxes (Days, Hours, Mins, Secs); each number flips when it changes. */
export function Countdown({ at }: { at: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const t = Math.max(0, new Date(at).getTime() - (now ?? Date.now()));
  const pad = (n: number) => (n < 10 ? '0' + n : '' + n);
  const vals: Array<[string, string]> = [
    [String(Math.floor(t / 864e5)), 'Days'],
    [pad(Math.floor(t / 36e5) % 24), 'Hours'],
    [pad(Math.floor(t / 6e4) % 60), 'Mins'],
    [pad(Math.floor(t / 1e3) % 60), 'Secs'],
  ];
  return (
    <div className="cd">
      {vals.map(([v, l]) => (
        <div key={l}>
          {/* a new key on change restarts the flip animation */}
          <b key={now === null ? 'x' : v} className={now === null ? undefined : 'flip'} suppressHydrationWarning>
            {v}
          </b>
          <span>{l}</span>
        </div>
      ))}
    </div>
  );
}
