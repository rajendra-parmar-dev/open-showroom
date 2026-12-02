'use client'

import { AnimatePresence, motion } from 'motion/react'

/** Progress overlay: a short label and a thin bar, centred on the stage. Waits `delay` seconds so quick loads never flash it. */
export function LoaderView({ progress, visible, delay = 0 }: { progress: number; visible: boolean; delay?: number }) {
  const pct = Math.round(progress)
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="pointer-events-none absolute inset-0 grid place-items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { delay, duration: 0.3 } }}
          exit={{ opacity: 0, transition: { duration: 0.4, ease: 'easeOut' } }}
        >
          <div className="w-40" role="progressbar" aria-label="Loading the studio" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
            <p className="text-sm text-fg-muted">Loading the studio</p>
            <div className="mt-2 h-0.5 w-full overflow-hidden rounded-full bg-fg/12">
              <motion.div className="h-full w-1/3 bg-fg" animate={{ x: ['-100%', '300%'] }} transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }} />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
