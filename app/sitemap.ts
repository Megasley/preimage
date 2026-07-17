import type { MetadataRoute } from 'next'
import { ALL_CHAPTERS } from '@/lib/store/gamification-rules'
import { SITE_URL } from '@/lib/seo/metadata'
import { APP_ROUTES } from '@/lib/navigation/routes'

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    APP_ROUTES.landing,
    APP_ROUTES.dashboard,
    APP_ROUTES.join,
    APP_ROUTES.playground,
    APP_ROUTES.leaderboard,
    APP_ROUTES.achievements,
    APP_ROUTES.rewards,
    APP_ROUTES.certificate,
    APP_ROUTES.profile,
    APP_ROUTES.capstone,
    APP_ROUTES.docs,
    APP_ROUTES.support,
    APP_ROUTES.settings,
    APP_ROUTES.privacy,
    APP_ROUTES.terms,
  ]

  const now = new Date()

  return [
    ...staticRoutes.map((path) => ({
      url: `${SITE_URL}${path}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: path === APP_ROUTES.landing ? 1 : 0.8,
    })),
    ...ALL_CHAPTERS.map((chapter) => ({
      url: `${SITE_URL}${APP_ROUTES.chapter(chapter.slug)}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ]
}
