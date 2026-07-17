import { redirect } from 'next/navigation'
import { APP_ROUTES } from '@/lib/navigation/routes'

/** Chapter index merged into the dashboard roadmap. */
export default function ChaptersPage() {
  redirect(APP_ROUTES.dashboard)
}
