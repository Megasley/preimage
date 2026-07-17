import { Suspense } from 'react'
import ChapterResultClient from './ChapterResultClient'

export default function ChapterResultPage({ params }: { params: { slug: string } }) {
  return (
    <Suspense fallback={<div className="py-24 text-center text-preimage-muted-light">Loading result…</div>}>
      <ChapterResultClient slug={params.slug} />
    </Suspense>
  )
}
