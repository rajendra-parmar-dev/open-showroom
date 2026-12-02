import type { Metadata } from 'next'
import { AfterDark } from '@/components/home/AfterDark'
import { HeroShowcase } from '@/components/home/HeroShowcase'
import { LineupRow } from '@/components/home/LineupRow'
import { Reveal } from '@/components/home/Reveal'
import { SiteFooter } from '@/components/site/SiteFooter'
import { SiteHeader } from '@/components/site/SiteHeader'
import { CARS } from '@/data/cars'
import { PAINTS } from '@/data/paints'

export const metadata: Metadata = {
  title: 'Open Showroom',
  description: 'Three original cars in one virtual studio. Pick one, change its paint, tour its features and sit inside the cabin, right in the browser.',
  alternates: { canonical: '/' },
}

// Every number here is counted from the data the site runs on.
const FACTS = [
  { value: String(CARS.length), label: 'cars in the studio' },
  { value: String(PAINTS.length), label: 'paints, metallic to satin' },
  { value: String(CARS.reduce((n, c) => n + c.features.length, 0)), label: 'features to tour' },
  { value: '360°', label: 'look around every cabin' },
]

const STEPS = [
  { title: 'Choose a car', body: 'A city hatchback, a compact SUV or a fastback coupe. Each one turns in the studio as you browse, and opens straight out of its card.' },
  { title: 'Make it yours', body: 'Try five paints under a glossy clear coat and switch the headlights on. The name on the studio wall changes colour with you.' },
  { title: 'Take the tour', body: 'Pick a feature and the camera flies to it. Step inside and drag to look all the way around the cabin, even behind you.' },
]

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <HeroShowcase />

        <section aria-label="At a glance" className="border-y border-fg/12">
          <dl className="grid grid-cols-2 lg:grid-cols-4">
            {FACTS.map((f, i) => (
              <Reveal key={f.label} delay={i * 0.06} className={`px-[var(--margin)] py-8 lg:py-10 ${i > 0 ? 'lg:border-l' : ''} ${i % 2 === 1 ? 'border-l' : ''} ${i > 1 ? 'border-t lg:border-t-0' : ''} border-fg/12`}>
                <dt className="sr-only">{f.label}</dt>
                <dd className="font-display text-5xl leading-none md:text-6xl">{f.value}</dd>
                <dd className="mt-2 text-sm text-fg-muted">{f.label}</dd>
              </Reveal>
            ))}
          </dl>
        </section>

        <section id="cars" aria-labelledby="cars-heading" className="scroll-mt-20 px-[var(--margin)] pt-24 md:pt-32">
          <Reveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h2 id="cars-heading" className="font-display text-4xl leading-none md:text-6xl">
              The line-up
            </h2>
            <p className="max-w-md text-lg leading-relaxed text-fg-muted">Three original designs, each with its own shape, interior and feature tour.</p>
          </Reveal>
          <div className="mt-16 flex flex-col gap-24 md:gap-32">
            {CARS.map((car, i) => (
              <LineupRow key={car.slug} car={car} index={i} />
            ))}
          </div>
        </section>

        <AfterDark />

        <section id="how-it-works" aria-labelledby="how-heading" className="scroll-mt-20 px-[var(--margin)] pt-24 md:pt-32">
          <Reveal>
            <h2 id="how-heading" className="font-display text-4xl leading-none md:text-6xl">
              How it works
            </h2>
          </Reveal>
          <ol className="mt-14 grid gap-px overflow-hidden rounded-panel border border-fg/12 bg-fg/12 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.title} className="bg-surface p-8 lg:p-10">
                <Reveal delay={i * 0.08}>
                  <p className="font-display text-6xl leading-none text-fg/15 tabular-nums">{String(i + 1).padStart(2, '0')}</p>
                  <h3 className="mt-8 text-2xl font-semibold">{step.title}</h3>
                  <p className="mt-3 text-base leading-relaxed text-fg-muted">{step.body}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
