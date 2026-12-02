'use client'

import { AnimatePresence, motion } from 'motion/react'
import { getPaint } from '@/data/paints'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { useShowroom } from '@/store/useShowroom'

/**
 * The paint name in huge extra-wide type on the studio wall. It sits in the DOM
 * behind the transparent canvas, so the car covers part of it for free.
 * Each word keeps its own paint color while it fades out.
 */
/** The car's name on the studio wall, tinted by the chosen colour. */
export function WallWord({ word }: { word: string }) {
  const paint = getPaint(useShowroom((s) => s.paintId))
  const reducedMotion = usePrefersReducedMotion()

  return (
    <div className="wall-word font-display grid" aria-hidden>
      <AnimatePresence initial={false}>
        <motion.span
          key={paint.id}
          className="wall-word-item col-start-1 row-start-1"
          data-tone={paint.tone}
          style={{ '--word-paint': paint.hex } as React.CSSProperties}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.4, ease: 'easeInOut' }}
        >
          {word}
        </motion.span>
      </AnimatePresence>
    </div>
  )
}
