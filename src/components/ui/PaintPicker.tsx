'use client'

import { motion } from 'motion/react'
import type { Car } from '@/data/cars'
import { getPaint } from '@/data/paints'
import { useShowroom } from '@/store/useShowroom'

/** The car's own official colours. */
export function PaintPicker({ car, className = '' }: { car: Car; className?: string }) {
  const paintId = useShowroom((s) => s.paintId)
  const setPaint = useShowroom((s) => s.setPaint)
  const paint = getPaint(paintId)

  return (
    <div className={className} role="group" aria-label="Paint">
      <p className="text-lg leading-tight font-semibold md:text-xl">
        {paint.name}
        {/* "Silver Metallic" already says its finish; "Tornado Blue" doesn't. */}
        {!new RegExp(paint.finish, 'i').test(paint.name) && <span className="font-normal text-fg-muted">, {paint.finish}</span>}
      </p>
      <div className="mt-4 flex max-w-[21rem] flex-wrap gap-3">
        {car.paintIds.map(getPaint).map((p) => (
          <motion.button
            key={p.id}
            type="button"
            className="swatch shrink-0"
            data-finish={p.finish}
            style={{ '--swatch': p.hex } as React.CSSProperties}
            aria-label={p.name}
            aria-pressed={p.id === paintId}
            title={`${p.name}, ${p.finish}`}
            whileTap={{ scale: 0.92 }}
            onClick={() => setPaint(p.id)}
          />
        ))}
      </div>
    </div>
  )
}
