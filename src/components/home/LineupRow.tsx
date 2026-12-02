'use client'

import Image from 'next/image'
import Link from 'next/link'
import { CARS, getCar } from '@/data/cars'
import { getPaint } from '@/data/paints'
import { carSpec } from '@/lib/specs'
import { useLiveCarView } from '../catalog/useLiveCarView'
import { ModelMissing } from '../ui/ModelMissing'
import { Reveal } from './Reveal'

/** One car in the line-up: a large live view beside its story, specs and paints. Rows alternate sides. */
/** Takes a slug, not the car: car data can hold RegExps, which can't cross from server to client components. */
export function LineupRow({ slug, index }: { slug: string; index: number }) {
  const car = getCar(slug)!
  const { view, onClick, hover, showPoster } = useLiveCarView(car, car.slug)
  const paints = car.paintIds.map(getPaint)
  const flip = index % 2 === 1
  // Measured from the model itself (or, for a real model, from its file).
  const specs = [
    { label: 'Length', value: carSpec(car, 'Length') },
    { label: 'Width', value: carSpec(car, 'Width') || carSpec(car, 'Width (body)') },
    { label: 'Height', value: carSpec(car, 'Height') },
    { label: 'Features', value: String(car.features.length) },
  ]

  return (
    <article className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12" aria-labelledby={`${car.slug}-name`}>
      <Reveal className={`lg:col-span-7 ${flip ? 'lg:order-2' : ''}`}>
        <Link
          href={`/cars/${car.slug}`}
          onClick={onClick}
          {...hover}
          aria-label={`Open the ${car.name} in 3D`}
          className="car-card card-thumb relative block aspect-[4/3] overflow-hidden rounded-panel border border-fg/12 transition-colors duration-200"
        >
          <Image
            src={`/cars/${car.slug}.jpg`}
            alt=""
            fill
            sizes="(min-width: 1024px) 58vw, 100vw"
            className={`object-cover transition-opacity duration-300 ${showPoster ? 'opacity-100' : 'opacity-0'}`}
          />
          {view}
          <ModelMissing car={car} />
          <span className="absolute top-4 left-4 rounded-button bg-surface px-2.5 py-1 text-sm text-fg-muted tabular-nums">
            {String(index + 1).padStart(2, '0')} / {String(CARS.length).padStart(2, '0')}
          </span>
        </Link>
      </Reveal>

      <Reveal delay={0.1} className="lg:col-span-5">
        <p className="text-sm font-medium text-fg-muted">{car.bodyStyle}</p>
        <h3 id={`${car.slug}-name`} className="font-display mt-2 text-5xl leading-none md:text-6xl xl:text-7xl">
          {car.name}
        </h3>
        <p className="mt-5 text-xl leading-snug font-medium text-balance">{car.tagline}</p>
        <p className="mt-3 max-w-prose text-base leading-relaxed text-fg-muted">{car.description}</p>

        <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-panel border border-fg/12 bg-fg/12 sm:grid-cols-4">
          {specs.map((s) => (
            <div key={s.label} className="bg-surface px-4 py-3">
              <dt className="text-sm text-fg-muted">{s.label}</dt>
              <dd className="mt-0.5 text-lg font-semibold tabular-nums">{s.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 flex items-center gap-3">
          <ul className="flex gap-2" aria-label={`${paints.length} paints`}>
            {paints.map((p) => (
              <li key={p.id} className="swatch !size-6" data-finish={p.finish} style={{ '--swatch': p.hex } as React.CSSProperties} title={`${p.name}, ${p.finish}`} />
            ))}
          </ul>
          <span className="text-sm text-fg-muted">{paints.length} paints</span>
        </div>

        <Link href={`/cars/${car.slug}`} onClick={onClick} className="mt-8 inline-flex min-h-12 items-center rounded-button bg-fg px-6 text-sm font-medium text-surface">
          Explore the {car.name} in 3D
        </Link>
      </Reveal>
    </article>
  )
}
