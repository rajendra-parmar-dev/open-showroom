'use client'

import { motion } from 'motion/react'
import { getPaint, PAINTS } from '@/data/paints'
import { useShowroom } from '@/store/useShowroom'

export function PaintPicker({ className = '' }: { className?: string }) {
  const paintId = useShowroom((s) => s.paintId)
  const setPaint = useShowroom((s) => s.setPaint)
  const paint = getPaint(paintId)

  return (
    <div className={className} role="group" aria-label="Paint">
      <p className="text-lg leading-tight font-semibold md:text-xl">
        {paint.name}
        <span className="font-normal text-fg-muted">, {paint.finish}</span>
      </p>
      <div className="mt-4 flex gap-3">
        {PAINTS.map((p) => (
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
