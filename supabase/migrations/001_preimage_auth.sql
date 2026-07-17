-- Run in Supabase Dashboard → SQL Editor (or via supabase db push)
-- Preimage cloud save: users, progress sync, optional leaderboard

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE,
  nostr_pubkey TEXT UNIQUE,
  display_name TEXT,
  leaderboard_opt_in BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS email_login_tokens (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  pending_email TEXT,
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS nostr_challenges (
  challenge TEXT PRIMARY KEY,
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS user_progress (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Safe upgrades if tables already exist from auto-migrate
ALTER TABLE users ADD COLUMN IF NOT EXISTS display_name TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS leaderboard_opt_in BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE email_login_tokens ADD COLUMN IF NOT EXISTS pending_email TEXT;

CREATE INDEX IF NOT EXISTS idx_user_progress_xp
  ON user_progress (((payload->>'xp')::int) DESC);

CREATE INDEX IF NOT EXISTS idx_users_leaderboard
  ON users (leaderboard_opt_in)
  WHERE leaderboard_opt_in = TRUE;
