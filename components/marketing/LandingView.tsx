import Link from 'next/link'
import { APP_ROUTES } from '@/lib/navigation/routes'
import { ALL_CHAPTERS, PART_LABELS, CHAPTER_XP } from '@/lib/store/gamification-rules'
import {
  CheckIcon,
  CodeIcon,
  LockIcon,
  MapIcon,
  RocketIcon,
  SparklesIcon,
} from '@/components/icons/Icons'

const MILESTONES = [
  { part: 1, label: 'Module 0', title: 'The Why of Bitcoin', Icon: CheckIcon, state: 'done' as const },
  { part: 2, label: 'Module 1', title: 'Bitcoin Protocol', Icon: CodeIcon, state: 'current' as const },
  { part: 3, label: 'Module 2', title: 'Lightning Network', Icon: LockIcon, state: 'locked' as const },
  { part: 4, label: 'Module 3', title: 'Final Capstone', Icon: RocketIcon, state: 'locked' as const },
]

const avgXp =
  Object.values(CHAPTER_XP).reduce((a, b) => a + b, 0) / Object.keys(CHAPTER_XP).length

export function LandingView() {
  const firstChapter = ALL_CHAPTERS[0]

  return (
    <div className="pb-16 pt-28">
      <section className="mx-auto max-w-4xl px-6 text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-preimage-elevated px-4 py-2">
          <SparklesIcon size={16} className="text-preimage-accent" />
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-preimage-muted-light">
            {ALL_CHAPTERS.length} chapters · hands-on in the browser
          </span>
        </div>
        <h1 className="font-display text-4xl font-bold leading-tight text-preimage-text md:text-5xl">
          From &apos;what is money&apos; to shipping on Lightning,{' '}
          <span className="text-preimage-accent italic">one challenge at a time.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl font-body text-lg text-preimage-muted-light">
          Real JavaScript exercises, instant validators, no installs. Master Bitcoin and Lightning
          protocol fundamentals in Preimage.
        </p>
        <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
          <Link href={APP_ROUTES.chapter(firstChapter.slug)} className="btn-primary px-8 py-4 text-lg no-underline">
            Start {PART_LABELS[1].title} for free
          </Link>
          <Link href={APP_ROUTES.dashboard} className="btn-secondary inline-flex items-center gap-2 no-underline">
            See the full path
            <MapIcon size={18} />
          </Link>
        </div>
      </section>

      <section className="relative mx-auto mt-20 min-h-[800px] max-w-5xl px-6 py-12">
        <svg
          className="pointer-events-none absolute left-1/2 top-0 h-full w-full max-w-4xl -translate-x-1/2 opacity-30"
          viewBox="0 0 1000 800"
          fill="none"
          aria-hidden="true"
        >
          <path
            className="path-dashed"
            d="M500 0 C 800 150, 200 300, 500 450 C 800 600, 200 650, 500 780"
            stroke="url(#pathGrad)"
            strokeWidth="8"
          />
          <defs>
            <linearGradient id="pathGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#a78bfa" />
              <stop offset="100%" stopColor="#3ee6ff" />
            </linearGradient>
          </defs>
        </svg>

        <div className="relative flex flex-col items-center gap-32">
          {MILESTONES.map((m, i) => (
            <div
              key={m.part}
              className={`flex flex-col items-center text-center ${i % 2 === 1 ? 'md:translate-x-24' : i === 2 ? 'md:-translate-x-24' : ''} ${m.state === 'locked' ? 'opacity-50' : ''}`}
            >
              <div
                className={`flex h-20 w-20 items-center justify-center rounded-full border-4 border-preimage-border-strong shadow-lg ${
                  m.state === 'done'
                    ? 'bg-preimage-accent skill-node-glow text-white'
                    : m.state === 'current'
                      ? 'border-preimage-accent bg-preimage-surface skill-node-bounce text-preimage-accent'
                      : 'bg-preimage-elevated border-preimage-border text-preimage-muted'
                }`}
              >
                <m.Icon size={32} />
              </div>
              <p className="mt-4 font-mono text-xs font-bold uppercase tracking-widest text-preimage-accent">
                {m.label}
              </p>
              <h3 className="font-display text-xl font-bold text-preimage-text">{m.title}</h3>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-preimage-surface py-16">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 md:grid-cols-3">
          <div className="md:col-span-2 glass-panel flex flex-col gap-6 rounded-2xl p-8 md:flex-row md:items-center">
            <div className="flex-1">
              <h3 className="font-display text-2xl font-bold text-preimage-text">Learn by Shipping</h3>
              <p className="mt-3 text-preimage-muted-light">
                Each chapter pairs a short lesson with a coding exercise. Pass the validator, earn XP,
                and unlock the next challenge.
              </p>
            </div>
            <div className="w-full rounded-xl bg-[#1A1A1A] p-4 font-mono text-sm text-preimage-secondary md:w-64">
              <span className="text-preimage-accent">const</span> bolt11 ={' '}
              <span className="text-preimage-tertiary">&quot;lnbc1...&quot;</span>;
              <br />
              <span className="text-preimage-accent">await</span> payInvoice({'{'} bolt11 {'}'});
              <br />
              <span className="text-preimage-muted-light">{'// Success!'}</span>
            </div>
          </div>
          <div className="rounded-2xl bg-gradient-accent p-8 text-white">
            <p className="font-display text-3xl font-bold">{Math.round(avgXp)} XP</p>
            <p className="mt-2 opacity-90">Average reward per chapter on the core track.</p>
          </div>
        </div>
      </section>
    </div>
  )
}
