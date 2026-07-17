import Link from 'next/link'
import { APP_ROUTES } from '@/lib/navigation/routes'
import { ALL_CHAPTERS, PART_LABELS } from '@/lib/store/gamification-rules'

const PATH = [
  { title: 'Money & Bitcoin', detail: PART_LABELS[1].subtitle },
  { title: 'Protocol', detail: PART_LABELS[2].subtitle },
  { title: 'Lightning', detail: PART_LABELS[3].subtitle },
  { title: 'Ship', detail: 'Build, submit, and show your work' },
] as const

export function LandingView() {
  const firstChapter = ALL_CHAPTERS[0]

  return (
    <div>
      {/* Hero: one composition — brand, headline, line, CTAs, full-bleed visual */}
      <section className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden pb-16 pt-28 md:justify-center md:pb-24 md:pt-32">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <HeroVisual />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-5xl px-6">
          <p className="animate-fade-in-up font-display text-[clamp(3.5rem,12vw,8rem)] font-bold leading-[0.9] tracking-tight">
            <span className="gradient-text">Preimage</span>
          </p>
          <h1 className="animate-fade-in-up animation-delay-100 mt-6 max-w-2xl font-display text-[clamp(1.5rem,3.5vw,2.5rem)] font-semibold leading-tight text-preimage-text">
            Learn Bitcoin and Lightning by writing the code yourself.
          </h1>
          <p className="animate-fade-in-up animation-delay-200 mt-4 max-w-xl font-body text-lg text-preimage-muted-light md:text-xl">
            Short lessons, real JavaScript challenges, instant validators. No installs.
          </p>
          <div className="animate-fade-in-up animation-delay-300 mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href={APP_ROUTES.chapter(firstChapter.slug)}
              className="btn-primary px-8 py-3.5 text-base no-underline"
            >
              Start chapter 1
            </Link>
            <Link
              href={APP_ROUTES.dashboard}
              className="btn-secondary px-6 py-3.5 text-base no-underline"
            >
              View the roadmap
            </Link>
          </div>
        </div>
      </section>

      {/* One job: show the practice loop */}
      <section className="relative border-t border-preimage-border/60 py-24 md:py-32">
        <div className="mx-auto max-w-5xl px-6">
          <h2 className="font-display text-3xl font-bold tracking-tight text-preimage-text md:text-4xl">
            Write. Validate. Unlock.
          </h2>
          <p className="mt-4 max-w-xl text-lg text-preimage-muted-light">
            Each chapter ends in a browser exercise. Pass the checks, earn XP, and open the next
            challenge.
          </p>

          <div className="relative mt-14 overflow-hidden rounded-none border-y border-preimage-border bg-[#0c0c14] md:rounded-2xl md:border">
            <div className="flex items-center gap-2 border-b border-preimage-border/80 px-4 py-3">
              <span className="h-2.5 w-2.5 rounded-full bg-preimage-error/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-preimage-streak/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-preimage-success/70" />
              <span className="ml-3 font-mono text-[11px] uppercase tracking-widest text-preimage-muted">
                exercise.js
              </span>
            </div>
            <pre className="overflow-x-auto p-6 font-mono text-[13px] leading-relaxed md:p-8 md:text-sm">
              <code>
                <span className="text-preimage-muted">{'// Hash a message the Bitcoin way'}</span>
                {'\n'}
                <span className="text-preimage-accent">export function</span>
                <span className="text-preimage-text"> sha256Hex</span>
                <span className="text-preimage-muted-light">(message) {'{'}</span>
                {'\n'}
                <span className="text-preimage-muted-light">{'  '}</span>
                <span className="text-preimage-accent">const</span>
                <span className="text-preimage-text"> digest </span>
                <span className="text-preimage-muted-light">= </span>
                <span className="text-preimage-accent">await</span>
                <span className="text-preimage-secondary"> crypto.subtle.digest</span>
                <span className="text-preimage-muted-light">(</span>
                {'\n'}
                <span className="text-preimage-muted-light">{'    '}</span>
                <span className="text-preimage-tertiary">&quot;SHA-256&quot;</span>
                <span className="text-preimage-muted-light">, </span>
                <span className="text-preimage-text">encode</span>
                <span className="text-preimage-muted-light">(message)</span>
                {'\n'}
                <span className="text-preimage-muted-light">{'  '}</span>
                <span className="text-preimage-muted-light">)</span>
                {'\n'}
                <span className="text-preimage-muted-light">{'  '}</span>
                <span className="text-preimage-accent">return</span>
                <span className="text-preimage-text"> toHex</span>
                <span className="text-preimage-muted-light">(digest)</span>
                {'\n'}
                <span className="text-preimage-muted-light">{'}'}</span>
              </code>
            </pre>
            <div className="flex items-center justify-between border-t border-preimage-border/80 px-4 py-3 md:px-8">
              <span className="font-mono text-[11px] uppercase tracking-widest text-preimage-success">
                Validator passed
              </span>
              <span className="font-mono text-[11px] uppercase tracking-widest text-preimage-accent animate-pulse-soft">
                +100 XP
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* One job: show the journey */}
      <section className="border-t border-preimage-border/60 py-24 md:py-32">
        <div className="mx-auto max-w-5xl px-6">
          <h2 className="font-display text-3xl font-bold tracking-tight text-preimage-text md:text-4xl">
            One path. {ALL_CHAPTERS.length} chapters.
          </h2>
          <p className="mt-4 max-w-xl text-lg text-preimage-muted-light">
            From why money fails to shipping on Lightning, sequenced so each skill unlocks the next.
          </p>

          <ol className="mt-14 grid gap-0 sm:grid-cols-2 lg:grid-cols-4">
            {PATH.map((step, i) => (
              <li
                key={step.title}
                className="relative border-t border-preimage-border py-8 pr-6 sm:border-t-0 sm:border-l sm:pl-6 sm:pr-4 sm:first:border-l-0 sm:first:pl-0"
              >
                <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-preimage-accent">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-3 font-display text-xl font-bold text-preimage-text">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-preimage-muted-light">{step.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="border-t border-preimage-border/60 py-24 md:py-32">
        <div className="mx-auto max-w-5xl px-6 text-center md:text-left">
          <h2 className="font-display text-3xl font-bold tracking-tight text-preimage-text md:text-5xl">
            Start with money.
            <br />
            <span className="text-gradient-primary">Finish with Lightning.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-lg text-preimage-muted-light md:mx-0">
            Chapter 1 is free in the browser. Your progress stays with you as you go.
          </p>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row md:justify-start">
            <Link
              href={APP_ROUTES.chapter(firstChapter.slug)}
              className="btn-primary px-8 py-3.5 text-base no-underline"
            >
              Begin Preimage
            </Link>
            <Link href={APP_ROUTES.join} className="btn-secondary px-6 py-3.5 text-base no-underline">
              Create an account
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

function HeroVisual() {
  return (
    <div className="absolute inset-0">
      {/* Full-bleed hash / bolt atmosphere */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_70%_40%,rgba(167,139,250,0.22),transparent_55%),radial-gradient(ellipse_50%_40%_at_15%_80%,rgba(62,230,255,0.12),transparent_50%)]" />
      <svg
        className="absolute inset-0 h-full w-full opacity-[0.35]"
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <g className="animate-float" style={{ transformOrigin: '70% 45%' }}>
          <path
            d="M720 120 L860 120 L800 280 L920 280 L680 560 L740 360 L620 360 Z"
            stroke="url(#boltGrad)"
            strokeWidth="2"
            fill="rgba(167,139,250,0.06)"
          />
        </g>
        <g opacity="0.5">
          {Array.from({ length: 8 }).map((_, row) =>
            Array.from({ length: 12 }).map((_, col) => {
              const x = 40 + col * 100
              const y = 60 + row * 90
              return (
                <text
                  key={`${row}-${col}`}
                  x={x}
                  y={y}
                  className="fill-preimage-accent/40"
                  style={{
                    fontFamily: 'ui-monospace, monospace',
                    fontSize: 11,
                    fill: col % 3 === 0 ? 'rgba(62,230,255,0.28)' : 'rgba(167,139,250,0.22)',
                  }}
                >
                  {((row * 17 + col * 31) % 256).toString(16).padStart(2, '0')}
                </text>
              )
            })
          )}
        </g>
        <defs>
          <linearGradient id="boltGrad" x1="620" y1="120" x2="920" y2="560" gradientUnits="userSpaceOnUse">
            <stop stopColor="#a78bfa" />
            <stop offset="1" stopColor="#3ee6ff" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-preimage-bg to-transparent" />
      <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-preimage-bg to-transparent md:w-40" />
    </div>
  )
}
