import { getLevel, getLevelTitle } from '@/lib/gamification/levels'

export function getTierLabel(level: number): string {
  if (level <= 3) return 'Bronze Tier'
  if (level <= 6) return 'Silver Tier'
  if (level <= 9) return 'Gold Tier'
  return 'Architect Tier'
}

export function getRoleTitle(level: number): string {
  const base = getLevelTitle(level)
  if (level >= 10) return `Senior ${base}`
  if (level >= 5) return `${base}`
  return `${base} Initiate`
}
