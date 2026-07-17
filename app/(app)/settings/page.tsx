import type { Metadata } from 'next'
import { SettingsView } from '@/components/settings/SettingsView'

export const metadata: Metadata = {
  title: 'Settings',
  description: 'Manage progress, accessibility, and data for your Preimage developer learning account.',
}

export default function SettingsPage() {
  return <SettingsView />
}
