export function todayISO(): string {
  return new Date().toISOString().slice(0, 10)
}

export function recordActivityDate(dates: string[]): string[] {
  const today = todayISO()
  if (dates.includes(today)) return dates
  return [today, ...dates].slice(0, 14)
}

export function getRecentWeekActivity(dates: string[]): boolean[] {
  const active = new Set(dates)
  const result: boolean[] = []

  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date()
    d.setDate(d.getDate() - offset)
    result.push(active.has(d.toISOString().slice(0, 10)))
  }

  return result
}

export const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const
