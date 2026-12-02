'use client'

import { motion } from 'motion/react'
import { CARS } from '@/data/cars'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { CarCard } from './CarCard'

export function CatalogGrid() {
  const reducedMotion = usePrefersReducedMotion()
  return (
    <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
      {CARS.map((car, i) => (
        <motion.li
          key={car.slug}
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.06 * i, ease: 'easeOut' }}
        >
          <CarCard car={car} priority={i === 0} />
        </motion.li>
      ))}
    </ul>
  )
}
