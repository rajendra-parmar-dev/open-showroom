import type { Metadata } from 'next'
import Link from 'next/link'
import { CatalogGrid } from '@/components/catalog/CatalogGrid'
import { HeroCar } from '@/components/catalog/HeroCar'
import { SiteFooter } from '@/components/site/SiteFooter'
import { SiteHeader } from '@/components/site/SiteHeader'
import { CARS } from '@/data/cars'

export const metadata: Metadata = {
  title: 'Open Showroom',
  description: 'Three original cars in one virtual studio. Pick one, change its paint, tour its features and sit inside the cabin, right in the browser.',
  alternates: { canonical: '/' },
}

const STEPS = [
  { title: 'Choose a car', body: 'A city hatchback, a compact SUV or a fastback coupe. Each one turns in the studio as you browse.' },
  { title: 'Make it yours', body: 'Try five paints, from metallic blue to satin green, and switch the headlights on to see them glow.' },
  { title: 'Take the tour', body: 'Pick a feature and the camera flies to it. Step inside and look all the way around the cabin.' },
]

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="mx-auto grid max-w-[1600px] items-center gap-10 px-[var(--margin)] pt-12 pb-12 md:pt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:pb-20">
          <div>
            <h1 className="font-display text-[2.25rem] leading-[1.02] md:text-6xl">Explore every car in 3D</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-fg-muted">
              Three cars, one studio. Turn them around, change the paint, tour the details and take a seat inside, on your laptop or your phone.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="#cars" className="flex min-h-11 items-center rounded-button bg-fg px-5 text-sm font-medium text-surface">
                Browse the cars
              </Link>
              <Link href={`/cars/${CARS[2].slug}`} className="button-quiet flex min-h-11 items-center rounded-button border border-fg/12 px-5 text-sm font-medium">
                Open the {CARS[2].name}
              </Link>
            </div>
          </div>
          <HeroCar car={CARS[2]} />
        </section>

        <section id="cars" aria-labelledby="cars-heading" className="mx-auto max-w-[1600px] scroll-mt-20 px-[var(--margin)]">
          <div className="mb-8 flex items-end justify-between gap-4 border-t border-fg/12 pt-8">
            <h2 id="cars-heading" className="text-2xl font-semibold md:text-3xl">
              The line-up
            </h2>
            <p className="text-sm text-fg-muted">{CARS.length} cars</p>
          </div>
          <CatalogGrid />
        </section>

        <section id="how-it-works" aria-labelledby="how-heading" className="mx-auto mt-24 max-w-[1600px] scroll-mt-20 px-[var(--margin)]">
          <div className="border-t border-fg/12 pt-8">
            <h2 id="how-heading" className="text-2xl font-semibold md:text-3xl">
              How it works
            </h2>
            <ol className="mt-8 grid gap-6 md:grid-cols-3">
              {STEPS.map((step, i) => (
                <li key={step.title} className="rounded-panel border border-fg/12 bg-surface p-6">
                  <p className="text-sm text-fg-muted tabular-nums">{String(i + 1).padStart(2, '0')}</p>
                  <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
                  <p className="mt-2 text-base leading-relaxed text-fg-muted">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
