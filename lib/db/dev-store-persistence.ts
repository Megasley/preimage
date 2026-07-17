import fs from 'fs'
import path from 'path'
import type { CapstoneSubmission, UserRecord } from '@/lib/db/types'
import type { SyncProgressPayload } from '@/lib/progress/types'

export type DevMemorySnapshot = {
  users: UserRecord[]
  progress: Array<[string, SyncProgressPayload]>
  capstones: CapstoneSubmission[]
  githubTokens?: Array<[string, string]>
  cohorts?: import('@/lib/db/types').CohortRecord[]
  cohortMembers?: import('@/lib/db/types').CohortMembership[]
}

const DEV_STORE_FILE = path.join(process.cwd(), '.preimage-dev-store.json')

export function devPersistenceEnabled(): boolean {
  return process.env.NODE_ENV === 'development'
}

export function loadDevMemorySnapshot(): DevMemorySnapshot | null {
  if (!devPersistenceEnabled()) return null
  try {
    const raw = fs.readFileSync(DEV_STORE_FILE, 'utf8')
    const parsed = JSON.parse(raw) as DevMemorySnapshot
    if (!Array.isArray(parsed.users)) return null
    return parsed
  } catch {
    return null
  }
}

export function saveDevMemorySnapshot(snapshot: DevMemorySnapshot): void {
  if (!devPersistenceEnabled()) return
  try {
    fs.writeFileSync(DEV_STORE_FILE, JSON.stringify(snapshot, null, 2), 'utf8')
  } catch (err) {
    console.warn('[auth] Could not persist dev memory store.', err)
  }
}
