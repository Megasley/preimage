# Preimage

> **90% vibecoded.** Built mostly with AI pair-programming (Cursor), then shaped by hand.

Gamified, hands-on learning for Bitcoin and Lightning developers. Build protocol skills in the browser with real JavaScript exercises, instant validators, and a chapter roadmap from money basics through Lightning.

**License:** [MIT](LICENSE)

## Quick start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3001](http://localhost:3001).

Most of the app works with no cloud setup. Auth, progress sync, GitHub sign-in, and capstone review need the optional env vars below.

## Environment variables

See [`.env.example`](.env.example) for the full list. Common ones:

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL (local default: `http://localhost:3001`) |
| `NEXT_PUBLIC_UNLOCK_ALL_CHAPTERS` | Workshop mode: unlock every chapter. Keep `false` in public production. |
| `NEXT_PUBLIC_UNLOCK_CAPSTONE` | Testing only: unlock capstone early. Keep `false` in production. |
| `NEXT_PUBLIC_INSTRUCTOR_KEY` | Passcode for `/instructor` (client-visible; workshops only). |
| `AUTH_SECRET` | Signs session cookies (required for cloud auth). |
| `DATABASE_URL` | Supabase Postgres pooler URI (port `6543`). |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | Optional GitHub OAuth. |

Cloud save setup: **[supabase/README.md](supabase/README.md)**.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server (port 3001) |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (chapter validators) |
| `npm run test:e2e` | Playwright end-to-end tests |

## Running a workshop

1. Set `NEXT_PUBLIC_INSTRUCTOR_KEY` in `.env.local`.
2. Open `/instructor` and enter the code.
3. Toggle **Unlock all chapters** or share a workshop link (`?workshop=1`).
4. Use **Reset learner progress** between sessions (clears local data in that browser).

For a dedicated workshop deploy, set `NEXT_PUBLIC_UNLOCK_ALL_CHAPTERS=true` on a separate Vercel project.

## Adding a chapter

See [CONTRIBUTING.md](CONTRIBUTING.md). Short version:

1. Chapter meta in `lib/store/gamification-rules.ts` (`ALL_CHAPTERS`).
2. Lesson MDX in `content/chapters/<slug>.mdx`.
3. Register content in `lib/chapters/content.tsx`.
4. Exercise in `content/chapters/<slug>.exercise.ts` + `lib/chapters/exercises.ts`.
5. Unit test in `tests/unit/chapters/<slug>.test.ts`.

## Progress & data

Learner progress defaults to `localStorage` (`preimage-progress`). Export/import JSON from **Settings**.

With `AUTH_SECRET` + `DATABASE_URL`:

- Progress sync across devices
- Email and Nostr linked on one account
- Opt-in live leaderboard
- Delete cloud account (local data unchanged)

## Deploy (Vercel)

```bash
npm run build
```

Connect the repo to Vercel and set production env vars in the project dashboard. Use the Supabase **transaction pooler** URL, turn unlock flags off, and point GitHub OAuth at your production callback URL.

## Project structure

```
app/              Next.js routes
components/       UI (dashboard, exercises, nav, gamification)
content/chapters/ MDX lessons + exercise definitions
lib/              Store, gamification, exercise runner, chapters registry
supabase/         Postgres migrations
tests/            Vitest unit + Playwright e2e
```

## Contributing

Pull requests and issues are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE) © Preimage contributors
