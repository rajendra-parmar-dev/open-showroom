'use client'

import Link from 'next/link'
import { CARS } from '@/data/cars'
import { useLiveCarView } from '../catalog/useLiveCarView'
import { ModelMissing } from '../ui/ModelMissing'
import { Reveal } from './Reveal'

/** A dark-studio band: the coupe with its headlights on. Always dark, whatever the device theme. */
export function AfterDark() {
  const car = CARS[CARS.length - 1]
  const { view, onClick, hover } = useLiveCarView(car, 'after-dark', { night: true, zoom: 0.78 })

  return (
    <section aria-labelledby="dark-heading" className="theme-night relative mt-32 overflow-hidden bg-surface text-fg">
      <div className="grid items-center gap-10 px-[var(--margin)] py-20 lg:grid-cols-12 lg:py-28">
        <Reveal className="lg:col-span-4">
          <h2 id="dark-heading" className="font-display text-4xl leading-none md:text-5xl">
            After dark
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-fg-muted">
            Switch the studio to night and the headlights on. The paint keeps its depth and the whole site follows your device’s dark mode.
          </p>
          <Link href={`/cars/${car.slug}`} onClick={onClick} className="mt-8 inline-flex min-h-12 items-center rounded-button bg-fg px-6 text-sm font-medium text-surface">
            Light up the {car.name}
          </Link>
        </Reveal>
        <Reveal delay={0.1} className="lg:col-span-8">
          <Link href={`/cars/${car.slug}`} onClick={onClick} {...hover} aria-label={`Open the ${car.name} in 3D`} className="relative block aspect-[16/9]">
            {view}
            <ModelMissing car={car} />
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
