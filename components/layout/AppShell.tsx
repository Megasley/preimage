import { Suspense } from 'react'
import { AppHeader } from '@/components/nav/AppHeader'
import { AppSidebar } from '@/components/nav/AppSidebar'
import { AppMobileNav } from '@/components/nav/AppMobileNav'
import { AppFooter } from '@/components/layout/AppFooter'
import { ProgressHydrator } from '@/components/providers/ProgressHydrator'
import { SettingsHydrator } from '@/components/providers/SettingsHydrator'
import { ProgressSyncHydrator } from '@/components/providers/ProgressSyncHydrator'
import { WorkshopHydrator } from '@/components/providers/WorkshopHydrator'
import { OnboardingModal } from '@/components/onboarding/OnboardingModal'

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ProgressHydrator />
      <ProgressSyncHydrator />
      <SettingsHydrator />
      <Suspense fallback={null}>
        <WorkshopHydrator />
      </Suspense>
      <AppHeader />
      <AppSidebar />
      <AppMobileNav />
      <div className="relative z-10 lg:pl-72">
        <main className="mx-auto max-w-[1280px] pb-28 pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] pt-24 md:pl-6 md:pr-6 lg:pb-24">
          {children}
          <AppFooter />
        </main>
      </div>
      <OnboardingModal />
    </>
  )
}
