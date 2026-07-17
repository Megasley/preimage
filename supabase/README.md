# Supabase setup for Preimage

Preimage uses **Supabase Postgres** for cloud save (not Supabase Auth, sign-in is custom email + Nostr).

## 1. Create a project

1. [supabase.com/dashboard](https://supabase.com/dashboard) → New project
2. Save your database password

## 2. Run the schema

**Option A, SQL Editor**

Paste and run `supabase/migrations/001_preimage_auth.sql` in **SQL Editor**.

**Option B, auto-migrate**

Preimage runs `CREATE TABLE IF NOT EXISTS` on first auth request. Running the SQL file once is still recommended for indexes.

## 3. Connection string

Project **Settings → Database → Connection string → URI**

For Next.js serverless (Vercel), use the **Transaction pooler** URI (port **6543**):

```
postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres
```

Preimage uses the `postgres` npm package (not the Neon serverless driver). URL-encode special characters in your password (e.g. `!` → `%21`).

Add to `.env.local`:

```bash
AUTH_SECRET=your-random-secret          # openssl rand -base64 32
DATABASE_URL=postgresql://postgres...   # pooler URI from Supabase
NEXT_PUBLIC_SITE_URL=http://localhost:3001
```

Restart `npm run dev`. Settings should show **Connected to Supabase Postgres**.

## 4. Email magic links (optional)

Use [Resend](https://resend.com) or any SMTP-compatible sender:

```bash
RESEND_API_KEY=re_...
AUTH_EMAIL_FROM=Preimage <auth@yourdomain.com>
```

Without Resend, dev mode prints magic links in the **terminal**.

## 5. Production (Vercel)

Add the same env vars in Vercel → Project → Settings → Environment Variables.

Use the **pooler** connection string, not the direct `5432` session URL, for serverless functions.

## 6. GitHub OAuth (optional)

Register a GitHub OAuth app with callback URL:

```
http://localhost:3001/api/auth/github/callback
```

Add to `.env.local`:

```bash
GITHUB_CLIENT_ID=...
GITHUB_CLIENT_SECRET=...
# optional override:
GITHUB_OAUTH_REDIRECT_URI=http://localhost:3001/api/auth/github/callback
```

Run migration `supabase/migrations/002_profile_capstone_github.sql` in the SQL Editor (or rely on auto-migrate) for profile fields and `capstone_submissions`.

## Tables

| Table | Purpose |
|-------|---------|
| `users` | email, nostr pubkey, display name, GitHub profile, leaderboard opt-in |
| `user_progress` | JSON progress blob (XP, chapters, badges) |
| `capstone_submissions` | capstone project submissions and ship status |
| `email_login_tokens` | magic link hashes |
| `nostr_challenges` | NIP-07 auth challenges |

Row Level Security is **not** used, Preimage talks to Postgres only from API routes with the service connection string. Do not expose `DATABASE_URL` to the client.
