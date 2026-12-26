# Justice Arena landing page

The landing page of Justice Arena: live tournaments, features, pricing, about us and the login buttons. It is a small Next.js site of its own.

- The tournaments come from the public list of [justicearena.org](https://www.justicearena.org). They are only read, at most about twice a minute.
- Every button (register, matches, My Team, Admin) opens justicearena.org. There is no login, form or database here.

## Run it

```
npm install
npm run dev
```

Open http://localhost:3100. Set `TOURNAMENTS_API` (for example `http://localhost:4000`) to show the tournaments of a local server.

## Where to change things

| What | File |
|---|---|
| Features (texts and pictures) | `FEATURES` in `components/landing.tsx`, pictures in `public/art/features/` |
| Plans, prices and what is in every plan | `PLANS` and `EVERY_PLAN` in `components/landing.tsx` |
| About us, and the addresses the buttons open | `lib/site.ts` |
| Colours and layout | `app/landing.css` |

## Put it live

It runs on Vercel as a project of its own: `npx vercel deploy --prod`. No settings or secrets are needed.

Credits for the artwork and fonts: `CREDITS.md`.
