# Contributing to Preimage

Thanks for helping build hands-on Bitcoin and Lightning education.

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Dev server defaults to [http://localhost:3001](http://localhost:3001). Cloud save and GitHub OAuth are optional for most UI work.

## Before you open a PR

```bash
npm run lint
npm test
npm run build
```

E2E (optional locally; CI runs it):

```bash
npx playwright install chromium
npm run test:e2e
```

## Adding a chapter

1. Chapter meta in `lib/store/gamification-rules.ts` (`ALL_CHAPTERS`).
2. Lesson MDX in `content/chapters/<slug>.mdx`.
3. Register content in `lib/chapters/content.tsx`.
4. Exercise in `content/chapters/<slug>.exercise.ts` and register in `lib/chapters/exercises.ts`.
5. Validator unit tests in `tests/unit/chapters/<slug>.test.ts`.

## Code style

- Match existing patterns in nearby files.
- Prefer clear naming over cleverness.
- Keep secrets out of the repo — only `.env.example` should document env vars.

## Security

Do not open issues that include production secrets. See [SECURITY.md](SECURITY.md).
