import type { Metadata } from 'next'
import { InstructorView } from '@/components/instructor/InstructorView'

export const metadata: Metadata = {
  title: 'Instructor panel',
  robots: { index: false, follow: false },
}

export default function InstructorPage() {
  return <InstructorView />
}
