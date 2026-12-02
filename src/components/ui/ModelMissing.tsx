'use client'

import type { Car } from '@/data/cars'
import { useStage } from '@/store/useStage'

/** Shown over a 3D area when the car's model file couldn't be loaded. */
export function ModelMissing({ car, className = '' }: { car: Car; className?: string }) {
  const missing = useStage((s) => !!s.modelErrors[car.slug])
  if (!missing) return null
  return (
    <div className={`pointer-events-none absolute inset-0 grid place-items-center p-6 text-center ${className}`}>
      <p className="max-w-xs text-sm leading-relaxed text-fg-muted">The 3D model of the {car.name} hasn’t been added yet.</p>
    </div>
  )
}
