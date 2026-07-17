import { computePartTrail } from '@/lib/gamification/part-trail'
import type { SyncProgressPayload } from '@/lib/progress/types'

export function generateCohortCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 6; i++) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)]
  }
  return code
}

export function normalizeCohortCode(code: string): string {
  return code.trim().toUpperCase().replace(/[^A-Z0-9]/g, '')
}

export function progressFields(payload: SyncProgressPayload | null | undefined) {
  const completedChapters = payload?.completedChapters ?? []
  return {
    xp: payload?.xp ?? 0,
    completedCount: completedChapters.length,
    completedChapters,
    badges: (payload?.badges ?? []).map((b) => ({
      id: b.id,
      name: b.name,
      description: b.description,
      unlockedAt: b.unlockedAt,
    })),
    partTrail: computePartTrail(completedChapters),
    lastActiveDate: payload?.lastActiveDate ?? null,
  }
}
