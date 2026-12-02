'use client'

import Link from 'next/link'
import type { Car } from '@/data/cars'
import { useLiveCarView } from './CarCard'

/** The large turning car beside the headline; clicking it opens that car's showroom. */
export function HeroCar({ car }: { car: Car }) {
  const { view, onClick, hover } = useLiveCarView(car, `hero-${car.slug}`)
  return (
    <Link
      href={`/cars/${car.slug}`}
      onClick={onClick}
      {...hover}
      aria-label={`Open the ${car.name} showroom`}
      className="card-thumb relative block aspect-[4/3] w-full overflow-hidden rounded-panel border border-fg/12 lg:aspect-[16/10]"
    >
      {view}
    </Link>
  )
}
