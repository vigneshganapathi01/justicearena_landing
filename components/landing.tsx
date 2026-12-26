'use client';
import { useEffect, useRef, useState } from 'react';
import { ABOUT, LINKS } from '@/lib/site';
import { fmtDate, fmtTime, KIND_BADGE, kindOf, nextStep, type TournamentCard, useTournamentList } from '@/lib/tournaments';
import { Countdown } from './countdown';

const TABS: Array<[id: string, label: string]> = [
  ['tournaments', 'Tournaments'],
  ['features', 'Features'],
  ['pricing', 'Pricing'],
  ['about', 'About us'],
];

const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`;
const ahead = (at: string | null): at is string => !!at && new Date(at).getTime() > Date.now();
const startOf = (t: TournamentCard) => (t.startsAt ? new Date(t.startsAt).getTime() : Infinity);

/** Which section is on screen, for the tab that is marked in the menu. */
function useSection() {
  const [on, setOn] = useState('tournaments');
  useEffect(() => {
    let raf = 0;
    const mark = () => {
      const end = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      const passed = TABS.filter(([id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < window.innerHeight * 0.4);
      setOn((end ? TABS : passed).at(-1)?.[0] ?? 'tournaments');
    };
    const run = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(mark);
    };
    window.addEventListener('scroll', run, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', run);
    };
  }, []);
  return on;
}

function LoginMenu() {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const out = (e: Event) => !box.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', out);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('pointerdown', out);
      document.removeEventListener('keydown', key);
    };
  }, [open]);
  return (
    <div className="lp-login" ref={box}>
      <button type="button" className="lp-btn alt" aria-expanded={open} aria-controls="lp-login-menu" onClick={() => setOpen(!open)}>
        Login
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M7.4 8.6 12 13.2l4.6-4.6L18 10l-6 6-6-6z" />
        </svg>
      </button>
      {open ? (
        <div className="lp-login-menu" id="lp-login-menu">
          <a href={LINKS.team}>
            <b>My Team</b>
            <span>Captains and managers</span>
          </a>
          <a href={LINKS.staff}>
            <b>Admin</b>
            <span>Organisers and staff</span>
          </a>
        </div>
      ) : null}
    </div>
  );
}

const Logo = ({ t }: { t: TournamentCard }) => (
  <img src={t.logoUrl ?? '/art/justice-arena-icon.png'} alt="" />
);

function Slots({ t }: { t: TournamentCard }) {
  const left = Math.max(0, t.capacity - t.slotsFilled);
  return (
    <div className="lp-slots">
      <span>{kindOf(t) === 'open' ? (t.full ? 'No free slot now' : `${left} slots left`) : 'Teams'}</span>
      <b>
        {t.slotsFilled}
        <small>/{t.capacity}</small>
      </b>
      <div className="lp-bar" aria-hidden="true">
        <i style={{ width: `${t.capacity ? Math.min(100, (t.slotsFilled / t.capacity) * 100) : 0}%` }} />
      </div>
    </div>
  );
}

/** The one thing to do now, then the way to everything about it. */
function Actions({ t }: { t: TournamentCard }) {
  const kind = kindOf(t);
  return (
    <div className="lp-do">
      {/* A full paid tournament takes no new teams. */}
      {kind === 'open' && (!t.full || !t.entryFee) ? (
        <a className="lp-btn" href={LINKS.register(t.slug)}>
          {t.full ? 'Join the waitlist' : 'Register now'}
        </a>
      ) : null}
      {kind === 'running' ? (
        <a className="lp-btn" href={LINKS.schedule(t.slug)}>
          Follow the matches
        </a>
      ) : null}
      <a className="lp-btn alt" href={LINKS.overview(t.slug)}>
        See details
      </a>
    </div>
  );
}

/** What the clock of the highlighted tournament counts down to. */
function clockOf(t: TournamentCard): [label: string, at: string] | null {
  const kind = kindOf(t);
  if (kind === 'open' && ahead(t.regClosesAt)) return ['Registration closes in', t.regClosesAt];
  if (kind === 'soon' && ahead(t.regOpensAt)) return ['Registration opens in', t.regOpensAt];
  return ahead(t.startsAt) ? ['Starts in', t.startsAt] : null;
}

/** The highlighted tournament: its name is the biggest thing on the screen after the headline. */
function Spotlight({ t }: { t: TournamentCard }) {
  const kind = kindOf(t);
  const [label, cls] = KIND_BADGE[kind];
  const clock = clockOf(t);
  return (
    <article className="lp-star">
      <div className="lp-star-in">
        <div className="lp-star-top">
          <span className="lp-star-logo">
            <Logo t={t} />
          </span>
          <div className="lp-star-name">
            <span className={`badge ${cls}`}>{label}</span>
            <h3>{t.name}</h3>
            <p>{nextStep(t, kind)}</p>
          </div>
          {clock ? (
            <div className="lp-clock">
              <span>{clock[0]}</span>
              <Countdown at={clock[1]} />
            </div>
          ) : null}
        </div>
        <div className="lp-star-strip">
          <div className="lp-prize">
            <span>Prize pool</span>
            <b>{t.prizePool || 'To be announced'}</b>
          </div>
          <div>
            <span>Entry</span>
            <b>{t.entryFee ? rupees(t.entryFee) : 'Free'}</b>
          </div>
          <Slots t={t} />
          {t.startsAt ? (
            <div>
              <span>{ahead(t.startsAt) ? 'Starts' : 'Started'}</span>
              <b>
                {fmtDate(t.startsAt)} <small>{fmtTime(t.startsAt)}</small>
              </b>
            </div>
          ) : null}
          <Actions t={t} />
        </div>
      </div>
    </article>
  );
}

function LiveCard({ t }: { t: TournamentCard }) {
  const kind = kindOf(t);
  const [label, cls] = KIND_BADGE[kind];
  return (
    <article className="lp-card">
      <span className="lp-card-art">
        <Logo t={t} />
      </span>
      <div className="lp-card-in">
        <span className={`badge ${cls}`}>{label}</span>
        <h3>{t.name}</h3>
        <p>{nextStep(t, kind)}</p>
        <div className="lp-card-nums">
          <div className="lp-prize">
            <span>{t.prizePool ? 'Prize pool' : 'Entry'}</span>
            <b>{t.prizePool || (t.entryFee ? rupees(t.entryFee) : 'Free')}</b>
          </div>
          <Slots t={t} />
        </div>
        <Actions t={t} />
      </div>
    </article>
  );
}

function Tournaments({ list, error, load }: ReturnType<typeof useTournamentList>) {
  if (error)
    return (
      <div className="lp-none">
        <p>{error}</p>
        <button type="button" className="lp-btn alt" onClick={load}>
          Try again
        </button>
      </div>
    );
  if (!list) return <div className="lp-star lp-wait" aria-label="Loading the tournaments" />;
  // First the ones a team can still join, then the ones being played.
  const live = [...list.filter((t) => kindOf(t) === 'open'), ...list.filter((t) => kindOf(t) === 'running')];
  const soon = list.filter((t) => kindOf(t) === 'soon' || kindOf(t) === 'closed').sort((a, b) => startOf(a) - startOf(b));
  const star = live[0] ?? soon[0];
  const others = live.slice(1);
  const later = soon.filter((t) => t !== star);
  return (
    <>
      <h2 className="lp-now">
        {live.length ? (
          <>
            <i aria-hidden="true" />
            Live now <span>{live.length}</span>
          </>
        ) : star ? (
          'Next tournament'
        ) : (
          'Tournaments'
        )}
      </h2>
      {star ? (
        <Spotlight t={star} />
      ) : (
        <div className="lp-none">
          <p>No tournament is live right now. The next one will show here as soon as it opens.</p>
        </div>
      )}
      {others.length ? (
        <div className="lp-cards">
          {others.map((t) => (
            <LiveCard key={t.slug} t={t} />
          ))}
        </div>
      ) : null}
      {later.length ? (
        <div className="lp-soon">
          <h3>Coming up</h3>
          <ul>
            {later.slice(0, 3).map((t) => (
              <li key={t.slug}>
                <a href={LINKS.overview(t.slug)}>
                  <span className="lp-soon-logo">
                    <Logo t={t} />
                  </span>
                  <b>{t.name}</b>
                  <span>{nextStep(t, kindOf(t))}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {list.length ? (
        <a className="lp-all" href={LINKS.tournaments}>
          All tournaments, also finished ones
        </a>
      ) : null}
    </>
  );
}

const Tick = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z" />
  </svg>
);

/** A picture of one of the site's own screens (public/art/features). The teams, players and numbers in it are examples. */
type Shot = { file: string; size: [number, number]; alt: string; /** Size of the picture for phones (file name + "-m"). */ phone?: [number, number] };
const Pic = ({ file, size, alt, phone }: Shot) => (
  <picture>
    {phone ? <source media="(max-width:700px)" srcSet={`/art/features/${file}-m.webp`} width={phone[0]} height={phone[1]} /> : null}
    <img src={`/art/features/${file}.webp`} width={size[0]} height={size[1]} alt={alt} loading="lazy" />
  </picture>
);

const READING: Shot[] = [
  { file: 'end-screen', size: [1240, 558], alt: 'The end screen of a match, with 12 places, 48 players and their eliminations' },
  { file: 'reader', size: [1200, 1545], phone: [720, 740], alt: 'The same match as a table: every name is linked to a registered player, and one number is marked Not sure' },
];
/** The size is the width of the tile (of 12) and its colour; "tall" pictures are cut off at the bottom, "whole" ones are not. */
type Tile = { title: string; text: string; size: string; shot: Shot };
const FEATURES: Tile[] = [
  {
    title: 'Brackets made for you',
    text: 'Pick a ready format or set your own stages. Teams are placed in groups of 12, match times are filled in, and the top teams move up to the Grand Final.',
    size: 's7 cyan tall',
    shot: { file: 'bracket', size: [1160, 1527], phone: [700, 1118], alt: 'A bracket: two qualifier groups lead to a semi final group, then to the Grand Final' },
  },
  {
    title: 'Updates on WhatsApp',
    text: 'Captains get a message when their team is approved, when the room opens and when the result is out. If WhatsApp can’t deliver the room details, they go by email.',
    size: 's5 green tall',
    shot: { file: 'whatsapp', size: [800, 1838], alt: 'A WhatsApp chat: the team is approved, then the room ID and entry code, then the match result' },
  },
  {
    title: 'Registration in three steps',
    text: 'Team, players, send. A captain registers one team, a manager up to five.',
    size: 's4 cyan tall',
    shot: { file: 'register', size: [780, 1120], alt: 'The registration form at step 1, Team' },
  },
  {
    title: 'Check-in and room details',
    text: 'Teams check in on My Team and see the room ID and password 15 minutes before the start.',
    size: 's4 pink tall',
    shot: { file: 'my-team', size: [776, 1080], alt: 'My Team with the next match, its room ID and password' },
  },
  {
    title: 'A chat with every team',
    text: 'Questions stay in one place. Only the captain, the manager and the admins can read them.',
    size: 's4 gold tall',
    shot: { file: 'chat', size: [636, 880], alt: 'A captain asks the admins about a substitute, and an admin answers' },
  },
  {
    title: 'Standings after every match',
    text: 'Publish a result and the points, kills and places are counted. The coloured rows are the teams that go through.',
    size: 's7 cyan tall',
    shot: { file: 'standings', size: [1240, 738], phone: [700, 972], alt: 'The standings of a group, with the first six teams marked' },
  },
  {
    title: 'Free or paid entry',
    text: 'Set a fee and add your UPI QR. You see the payment screenshot and the UTR before you approve a team.',
    size: 's5 gold whole',
    shot: { file: 'payment', size: [1100, 577], phone: [700, 944], alt: 'The payment step with a UPI QR, a payment screenshot and the UPI transaction ID' },
  },
  {
    title: 'Your logo and your sponsors',
    text: 'Show your own logo, your sponsors, and image or video ads on the tournament page.',
    size: 's5 pink tall',
    shot: { file: 'sponsors', size: [616, 728], alt: 'The organiser and two sponsors on a tournament page' },
  },
  {
    title: 'A page for every match',
    text: 'The Booyah, every place and the kills of every player, with the result screenshots as proof.',
    size: 's7 cyan whole',
    shot: { file: 'match', size: [1240, 592], phone: [700, 1001], alt: 'A match page with the first three teams and their kills and points' },
  },
  {
    title: 'One panel for the whole event',
    text: 'Teams, stages, rooms, results and messages are all here. Every admin has a personal login, and the activity log shows who changed what.',
    size: 's12 green tall',
    shot: { file: 'admin', size: [1400, 795], phone: [700, 815], alt: 'The admin dashboard with the menu, the teams and the progress of the tournament' },
  },
];

const Features = () => (
  <>
    <div className="lp-head">
      <h2 id="lp-f">Features</h2>
      <p>Everything you need to run a Free Fire tournament. The pictures use example teams and players.</p>
    </div>
    <div className="lp-tiles">
      <section className="lp-tile lp-read pink">
        <div>
          <h3>Results read from a screenshot</h3>
          <p>
            Upload the end screen of a match. Places, players and kills are read from it, and the names are matched to the registered teams. You check what is
            marked, then publish.
          </p>
          <Pic {...READING[0]} />
        </div>
        <div className="lp-shot">
          <Pic {...READING[1]} />
        </div>
      </section>
      {FEATURES.map(({ title, text, size, shot }) => (
        <section key={title} className={`lp-tile ${size}`}>
          <h3>{title}</h3>
          <p>{text}</p>
          <div className="lp-shot">
            <Pic {...shot} />
          </div>
        </section>
      ))}
    </div>
  </>
);

/** The plans differ only in how many tournaments an organiser can run: every plan has every feature. */
const PLANS: Array<{ name: string; many: string; unit: string; text: string; price: string; bars: number }> = [
  { name: 'Starter', many: '1', unit: 'tournament', text: 'For a single event.', price: 'Price on request', bars: 1 },
  { name: 'Season', many: '5', unit: 'tournaments', text: 'For a series of events.', price: 'Price on request', bars: 5 },
  { name: 'Pro', many: 'Unlimited', unit: 'tournaments', text: 'For organisers who always have one running.', price: 'Price on request', bars: 24 },
];
const EVERY_PLAN = [
  'Tournament page with its own link',
  'Registration for captains and managers',
  'Free or paid entry with your UPI QR',
  'Ready brackets, or your own stages',
  'Wild Cards and a waitlist',
  'Match times made for you',
  'Check-in and room details',
  'Results read from screenshots',
  'Live standings and match pages',
  'WhatsApp and email updates',
  'Chat with teams, and complaints',
  'Your logo, sponsors and ads',
  'A login for every admin',
  'Activity log',
  'Team list in Excel, with logos',
];

const Pricing = () => (
  <>
    <div className="lp-head">
      <h2 id="lp-p">Pricing</h2>
      <p>Every plan has every feature. Choose by how many tournaments you want to run.</p>
    </div>
    <div className="lp-plans">
      {PLANS.map((p) => (
        <section key={p.name} className="lp-plan">
          <h3>{p.name}</h3>
          <p className="lp-many">
            <b>{p.many}</b> {p.unit}
          </p>
          <div className="lp-bars" aria-hidden="true">
            {Array.from({ length: p.bars }, (_, i) => (
              <i key={i} />
            ))}
          </div>
          <p>{p.text}</p>
          <b className="lp-cost">{p.price}</b>
        </section>
      ))}
      <section className="lp-every">
        <h3>In every plan</h3>
        <ul>
          {EVERY_PLAN.map((x) => (
            <li key={x}>
              <Tick />
              {x}
            </li>
          ))}
        </ul>
      </section>
    </div>
    <div className="lp-also">
      <p>
        <b>Teams don&apos;t need a plan.</b> Each tournament sets its own entry: free, or a fee per team. It is shown with the tournament.
      </p>
      <p>
        <b>Sponsors</b> can put their logo, name or an ad on a tournament. Price on request.
      </p>
    </div>
  </>
);

/** The whole page. Buttons lead to the tournament site (lib/site.ts). */
export function Landing() {
  const tournaments = useTournamentList();
  const on = useSection();
  return (
    <div className="lp">
      <header className="lp-top">
        <a className="lp-brand" href="#tournaments" aria-label="Justice Arena home">
          <img src="/art/justice-arena-logo.svg" width={924} height={120} alt="Justice Arena" />
        </a>
        <nav className="lp-tabs" aria-label="On this page">
          {TABS.map(([id, label]) => (
            <a key={id} href={`#${id}`} className={on === id ? 'on' : undefined} aria-current={on === id ? 'true' : undefined}>
              {label}
            </a>
          ))}
        </nav>
        <LoginMenu />
      </header>
      <div className="lp-art" aria-hidden="true" />
      <main>
        <section className="lp-hero" id="tournaments" aria-labelledby="lp-h1">
          <h1 id="lp-h1">Free Fire tournaments for Indian squads</h1>
          <p className="lp-lead">Choose a live tournament, register your team of four, and follow every match, result and standing here.</p>
          <Tournaments {...tournaments} />
        </section>
        <section className="lp-part" id="features" aria-labelledby="lp-f">
          <Features />
        </section>
        <section className="lp-part" id="pricing" aria-labelledby="lp-p">
          <Pricing />
        </section>
        <section className="lp-about" id="about" aria-labelledby="lp-a">
          <img className="lp-about-art" src="/art/header.jpg" alt="" loading="lazy" />
          <div>
            <img src="/art/dj-esports.webp" alt="Don Justice Esports" loading="lazy" />
            <h2 id="lp-a">About us</h2>
            <p>
              Justice Arena is run by <b>Don Justice Esports</b>. {ABOUT}
            </p>
          </div>
        </section>
        <section className="lp-doors" aria-label="Login">
          <a href={LINKS.team}>
            <img src="/art/ad-ff.webp" alt="" loading="lazy" />
            <b>My Team login</b>
            <span>Captains and managers: matches, check-in, room details and chat.</span>
          </a>
          <a className="d-staff" href={LINKS.staff}>
            <img src="/art/ff-banner-char.webp" alt="" loading="lazy" />
            <b>Admin login</b>
            <span>Organisers and staff: teams, match rooms and results.</span>
          </a>
        </section>
      </main>
      <footer className="lp-foot">
        <a href={LINKS.tournaments}>Tournaments</a>
        <a href={LINKS.rules}>Rules</a>
        <a href={LINKS.rulebook} target="_blank" rel="noopener">
          Rulebook
        </a>
      </footer>
    </div>
  );
}
