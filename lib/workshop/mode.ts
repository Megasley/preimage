const WORKSHOP_UNLOCK_KEY = 'preimage-workshop-unlock-all'
const WORKSHOP_SESSION_KEY = 'preimage-workshop-session'

export function isEnvUnlockAllEnabled(): boolean {
  return process.env.NEXT_PUBLIC_UNLOCK_ALL_CHAPTERS === 'true'
}

export function isEnvCapstoneUnlockEnabled(): boolean {
  return (
    process.env.NEXT_PUBLIC_UNLOCK_CAPSTONE === 'true' ||
    process.env.NEXT_PUBLIC_UNLOCK_ALL_CHAPTERS === 'true'
  )
}

export function isWorkshopUnlockEnabled(): boolean {
  if (typeof window === 'undefined') return false
  return localStorage.getItem(WORKSHOP_UNLOCK_KEY) === 'true'
}

export function setWorkshopUnlockEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return
  if (enabled) {
    localStorage.setItem(WORKSHOP_UNLOCK_KEY, 'true')
  } else {
    localStorage.removeItem(WORKSHOP_UNLOCK_KEY)
  }
  window.dispatchEvent(new Event('preimage-workshop-change'))
}

export function isWorkshopSessionActive(): boolean {
  if (typeof window === 'undefined') return false
  return sessionStorage.getItem(WORKSHOP_SESSION_KEY) === 'true'
}

export function activateWorkshopSession(): void {
  if (typeof window === 'undefined') return
  sessionStorage.setItem(WORKSHOP_SESSION_KEY, 'true')
}

export function isUnlockAllActive(): boolean {
  return isEnvUnlockAllEnabled() || isWorkshopUnlockEnabled()
}

export function buildWorkshopUrl(part?: number): string {
  if (typeof window === 'undefined') return '/?workshop=1'
  const url = new URL(window.location.origin)
  url.pathname = part ? '/dashboard' : '/'
  url.searchParams.set('workshop', '1')
  if (part) url.searchParams.set('part', String(part))
  return url.toString()
}
