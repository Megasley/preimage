import type { Metadata } from 'next'

export const SITE_NAME = 'Preimage'
export const SITE_TAGLINE = 'Bitcoin & Lightning developer learning tool'
export const SITE_DESCRIPTION =
  'A gamified, hands-on tool for Bitcoin and Lightning developers. Protocol fundamentals, node skills, and building real apps in the browser.'
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://preimage.app'

export const defaultMetadata: Metadata = {
  title: {
    default: `${SITE_NAME} | ${SITE_TAGLINE}`,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  metadataBase: new URL(SITE_URL),
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    title: `${SITE_NAME} | ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_NAME} | ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
  },
}

export function chapterMetadata(title: string, chapterNumber: number): Metadata {
  const pageTitle = `Chapter ${chapterNumber}: ${title}`
  const description = `Interactive lesson and coding exercise for ${title}. Part of the Preimage ${SITE_TAGLINE}.`

  return {
    title: pageTitle,
    description,
    openGraph: {
      title: pageTitle,
      description,
    },
    twitter: {
      title: pageTitle,
      description,
    },
  }
}
