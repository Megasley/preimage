import { isAuthConfigured } from '@/lib/auth/config'
import type { DataStore } from '@/lib/db/types'
import { getMemoryStore } from '@/lib/db/memory-store'
import { getPostgresStore } from '@/lib/db/postgres-store'

export function authAvailable(): boolean {
  return isAuthConfigured()
}

export class DatabaseUnavailableError extends Error {
  constructor(cause?: unknown) {
    super('Database unavailable')
    this.name = 'DatabaseUnavailableError'
    this.cause = cause
  }
}

let schemaReady: Promise<void> | null = null
let devFallbackActive = false

export function postgresConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim())
}

export function postgresEnabled(): boolean {
  return postgresConfigured() && !devFallbackActive
}

export function activeStorage(): 'postgres' | 'memory' {
  if (devFallbackActive) return 'memory'
  if (postgresConfigured()) return 'postgres'
  return 'memory'
}

export function getStore(): DataStore {
  if (postgresEnabled()) return getPostgresStore()
  return getMemoryStore()
}

async function ensureSchemaOnce(store: DataStore): Promise<void> {
  if (!schemaReady) {
    schemaReady = store.ensureSchema().catch((err) => {
      schemaReady = null
      throw err
    })
  }
  await schemaReady
}

/** Lazily migrate schema once per process. */
export async function getReadyStore(): Promise<DataStore> {
  if (!isAuthConfigured()) {
    throw new Error('Auth is not configured')
  }

  if (postgresEnabled()) {
    try {
      const store = getPostgresStore()
      await ensureSchemaOnce(store)
      return store
    } catch (err) {
      schemaReady = null

      if (process.env.NODE_ENV === 'development') {
        console.warn('[auth] Postgres unavailable, using in-memory store for this session.', err)
        devFallbackActive = true
        const memory = getMemoryStore()
        await ensureSchemaOnce(memory)
        return memory
      }

      throw new DatabaseUnavailableError(err)
    }
  }

  const store = getMemoryStore()
  await ensureSchemaOnce(store)
  return store
}

export function isPostgresFallback(): boolean {
  return devFallbackActive
}
