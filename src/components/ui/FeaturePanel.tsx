'use client'

import { AnimatePresence, motion } from 'motion/react'
import { useEffect } from 'react'
import type { Car } from '@/data/cars'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import type { CarSpec } from '@/lib/carSpec'
import { ChevronLeft, ChevronRight, CloseIcon } from './icons'
import { useFeatureNav } from './useFeatureNav'

function focusTrigger(id: string) {
  const el = document.querySelector<HTMLElement>(`[data-hotspot-id="${id}"]:not([data-hidden="true"])`) ?? document.querySelector<HTMLElement>(`[data-feature-card="${id}"]`)
  el?.focus()
}

/** Escape closes the open feature and returns focus to what opened it. */
function useEscape(nav: ReturnType<typeof useFeatureNav>) {
  const id = nav.active?.id
  useEffect(() => {
    if (!id) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      nav.close()
      focusTrigger(id)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [id, nav])
}

function CardBody({ nav }: { nav: ReturnType<typeof useFeatureNav> }) {
  const f = nav.active
  if (!f) return null
  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-fg-muted tabular-nums">
            {nav.index + 1} of {nav.count}
          </p>
          <h2 id="feature-title" className="mt-1 text-xl leading-snug font-semibold">
            {f.title}
          </h2>
        </div>
        <button
          type="button"
          className="button-quiet -mt-1 -mr-2 grid size-11 shrink-0 place-items-center rounded-button md:size-9"
          aria-label="Close feature and return to the overview"
          onClick={() => {
            nav.close()
            focusTrigger(f.id)
          }}
        >
          <CloseIcon />
        </button>
      </div>
      <p className="mt-2 text-base leading-relaxed text-fg-muted select-text">{f.body}</p>
      <div className="mt-6 flex gap-2">
        <button type="button" className="button-quiet flex min-h-11 items-center gap-1 rounded-button border border-fg/12 px-3 text-sm font-medium md:min-h-9" onClick={() => nav.step(-1)}>
          <ChevronLeft />
          Previous
        </button>
        <button type="button" className="flex min-h-11 items-center gap-1 rounded-button bg-fg px-3 text-sm font-medium text-surface md:min-h-9" onClick={() => nav.step(1)}>
          Next
          <ChevronRight />
        </button>
      </div>
    </>
  )
}

/** Tablet and up: the selected feature in a card that slides in from the right. */
export function FeaturePanel({ car, spec }: { car: Car; spec: CarSpec }) {
  const nav = useFeatureNav(car, spec)
  const reducedMotion = usePrefersReducedMotion()
  useEscape(nav)

  return (
    <AnimatePresence>
      {nav.active && (
        <motion.aside
          key="panel"
          id="feature-panel"
          aria-labelledby="feature-title"
          aria-live="polite"
          className="feature-panel z-40 rounded-panel border border-fg/12 bg-surface p-6"
          style={{ y: '-50%' }}
          initial={{ opacity: 0, x: reducedMotion ? 0 : 32 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: reducedMotion ? 0 : 32 }}
          transition={{ duration: reducedMotion ? 0 : 0.25, ease: 'easeOut' }}
        >
          <CardBody nav={nav} />
        </motion.aside>
      )}
    </AnimatePresence>
  )
}

/** Phones: the same card, at the top of the bottom sheet. */
export function FeatureSheetCard({ car, spec }: { car: Car; spec: CarSpec }) {
  const nav = useFeatureNav(car, spec)
  const reducedMotion = usePrefersReducedMotion()
  useEscape(nav)
  if (!nav.active) return null

  return (
    <motion.section
      key={nav.active.id}
      id="feature-panel"
      aria-labelledby="feature-title"
      aria-live="polite"
      className="order-first"
      initial={{ opacity: 0, y: reducedMotion ? 0 : 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.25, ease: 'easeOut' }}
    >
      <CardBody nav={nav} />
    </motion.section>
  )
}
