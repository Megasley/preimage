export const XP_PER_LEVEL = 500

export function getLevel(xp: number): number {
  return Math.floor(xp / XP_PER_LEVEL) + 1
}

export function getLevelProgress(xp: number): number {
  return (xp % XP_PER_LEVEL) / XP_PER_LEVEL
}

export function getXpInCurrentLevel(xp: number): number {
  return xp % XP_PER_LEVEL
}

const LEVEL_TITLES = [
  'Initiate',
  'Apprentice',
  'Builder',
  'Architect',
  'Engineer',
  'Specialist',
  'Expert',
  'Master',
  'Virtuoso',
  'Legend',
]

export function getLevelTitle(level: number): string {
  if (level <= LEVEL_TITLES.length) return LEVEL_TITLES[level - 1]
  return 'Legend'
}
