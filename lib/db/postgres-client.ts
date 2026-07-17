import postgres, { type Sql } from 'postgres'

let sql: Sql | null = null

function isSupabasePooler(url: string): boolean {
  return url.includes(':6543') || url.includes('pooler.supabase.com')
}

/** Shared Postgres client for Supabase (direct or transaction pooler). */
export function getPostgresClient(): Sql {
  const url = process.env.DATABASE_URL?.trim()
  if (!url) throw new Error('DATABASE_URL is not set')

  if (!sql) {
    sql = postgres(url, {
      ssl: 'require',
      // PgBouncer transaction mode does not support prepared statements.
      prepare: !isSupabasePooler(url),
      idle_timeout: 20,
      max: 10,
    })
  }

  return sql
}
