'use client'

import { getExercise } from '@/lib/chapters/exercises'
import { ExerciseRunner } from '@/components/exercise/ExerciseRunner'
import { ChapterLocked } from '@/components/exercise/ChapterLocked'
import { useProgressStore } from '@/lib/store/progress'
import { useProgressHydrated } from '@/lib/store/use-progress-hydrated'
import { useWorkshopUnlockActive } from '@/lib/workshop/use-workshop-unlock'
import type { ChapterMeta } from '@/lib/exercise/types'

type ChapterExerciseProps = {
  slug: string
  meta: ChapterMeta
  prevSlug: string | null
  nextSlug: string | null
  layout?: 'workspace' | 'detailed'
  widget?: React.ReactNode
  children: React.ReactNode
}

export function ChapterExercise({
  slug,
  meta,
  prevSlug,
  nextSlug,
  layout = 'workspace',
  widget,
  children,
}: ChapterExerciseProps) {
  const config = getExercise(slug)
  const hydrated = useProgressHydrated()
  useWorkshopUnlockActive()
  const getChapterStatus = useProgressStore((s) => s.getChapterStatus)
  const getResumeChapter = useProgressStore((s) => s.getResumeChapter)

  if (!config) return null

  if (!hydrated) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="label-caps text-preimage-muted">Loading your progress…</p>
      </div>
    )
  }

  const status = getChapterStatus(slug)
  if (status === 'locked') {
    const resume = getResumeChapter()
    return <ChapterLocked meta={meta} resumeSlug={resume?.slug ?? null} />
  }

  return (
    <ExerciseRunner
      config={config}
      meta={meta}
      prevSlug={prevSlug}
      nextSlug={nextSlug}
      layout={layout}
      widget={widget}
      lessonContent={children}
    />
  )
}
