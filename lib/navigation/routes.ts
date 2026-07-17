export const APP_ROUTES = {
  landing: '/',
  dashboard: '/dashboard',
  join: '/join',
  /** @deprecated Index redirects to dashboard. Prefer APP_ROUTES.dashboard. */
  chapters: '/chapters',
  chapter: (slug: string) => `/chapters/${slug}`,
  chapterResult: (slug: string, outcome: 'passed' | 'failed') =>
    `/chapters/${slug}/result?outcome=${outcome}`,
  playground: '/playground',
  leaderboard: '/leaderboard',
  achievements: '/achievements',
  rewards: '/rewards',
  certificate: '/certificate',
  profile: '/profile',
  profileById: (id: string) => `/profile/${id}`,
  capstone: '/capstone',
  docs: '/docs',
  support: '/support',
  settings: '/settings',
  instructor: '/instructor',
  privacy: '/privacy',
  terms: '/terms',
  /** @deprecated use landing or dashboard */
  home: '/dashboard',
} as const

export type NavItem = {
  href: string
  label: string
  match: (pathname: string) => boolean
}

function isRoadmapPath(pathname: string): boolean {
  return (
    pathname === APP_ROUTES.dashboard ||
    pathname === APP_ROUTES.chapters ||
    /^\/chapters\/[^/]+$/.test(pathname)
  )
}

export const MAIN_NAV: NavItem[] = [
  {
    href: APP_ROUTES.dashboard,
    label: 'Roadmap',
    match: isRoadmapPath,
  },
  {
    href: APP_ROUTES.leaderboard,
    label: 'Leaderboard',
    match: (p) => p.startsWith(APP_ROUTES.leaderboard),
  },
  {
    href: APP_ROUTES.docs,
    label: 'Docs',
    match: (p) => p.startsWith(APP_ROUTES.docs),
  },
  {
    href: APP_ROUTES.support,
    label: 'Support',
    match: (p) => p.startsWith(APP_ROUTES.support),
  },
]

export const SIDEBAR_NAV: NavItem[] = [
  {
    href: APP_ROUTES.dashboard,
    label: 'Roadmap',
    match: isRoadmapPath,
  },
  {
    href: APP_ROUTES.capstone,
    label: 'Capstone',
    match: (p) => p.startsWith(APP_ROUTES.capstone),
  },
  {
    href: APP_ROUTES.profile,
    label: 'Profile',
    match: (p) => p.startsWith(APP_ROUTES.profile),
  },
  {
    href: APP_ROUTES.playground,
    label: 'Sandbox',
    match: (p) => p === APP_ROUTES.playground,
  },
  {
    href: APP_ROUTES.leaderboard,
    label: 'Leaderboard',
    match: (p) => p.startsWith(APP_ROUTES.leaderboard),
  },
  {
    href: APP_ROUTES.achievements,
    label: 'Badges',
    match: (p) => p.startsWith(APP_ROUTES.achievements),
  },
  {
    href: APP_ROUTES.docs,
    label: 'Docs',
    match: (p) => p.startsWith(APP_ROUTES.docs),
  },
  {
    href: APP_ROUTES.settings,
    label: 'Settings',
    match: (p) => p.startsWith(APP_ROUTES.settings),
  },
]

/** Primary bottom tabs on mobile */
export const MOBILE_TAB_NAV: NavItem[] = [
  {
    href: APP_ROUTES.dashboard,
    label: 'Roadmap',
    match: isRoadmapPath,
  },
  {
    href: APP_ROUTES.capstone,
    label: 'Capstone',
    match: (p) => p.startsWith(APP_ROUTES.capstone),
  },
  {
    href: APP_ROUTES.profile,
    label: 'Profile',
    match: (p) => p.startsWith(APP_ROUTES.profile),
  },
]

/** Overflow links in mobile drawer */
export const MOBILE_DRAWER_NAV: NavItem[] = [
  {
    href: APP_ROUTES.playground,
    label: 'Sandbox',
    match: (p) => p === APP_ROUTES.playground,
  },
  {
    href: APP_ROUTES.leaderboard,
    label: 'Leaderboard',
    match: (p) => p.startsWith(APP_ROUTES.leaderboard),
  },
  {
    href: APP_ROUTES.achievements,
    label: 'Achievements',
    match: (p) => p.startsWith(APP_ROUTES.achievements),
  },
  {
    href: APP_ROUTES.rewards,
    label: 'Rewards',
    match: (p) => p.startsWith(APP_ROUTES.rewards),
  },
  {
    href: APP_ROUTES.certificate,
    label: 'Certificate',
    match: (p) => p.startsWith(APP_ROUTES.certificate),
  },
  {
    href: APP_ROUTES.docs,
    label: 'Docs',
    match: (p) => p.startsWith(APP_ROUTES.docs),
  },
  {
    href: APP_ROUTES.support,
    label: 'Help',
    match: (p) => p.startsWith(APP_ROUTES.support),
  },
  {
    href: APP_ROUTES.settings,
    label: 'Settings',
    match: (p) => p.startsWith(APP_ROUTES.settings),
  },
]

import { isEnvCapstoneUnlockEnabled } from '@/lib/workshop/mode'

export const CAPSTONE_MIN_COMPLETED = 24

export function isCapstoneUnlocked(completedCount: number): boolean {
  if (isEnvCapstoneUnlockEnabled()) return true
  return completedCount >= CAPSTONE_MIN_COMPLETED
}
