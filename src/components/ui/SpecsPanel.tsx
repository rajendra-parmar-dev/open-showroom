'use client'

import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { CAR_COLOURS } from '@/data/carColours'
import type { Car } from '@/data/cars'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { carSpecs } from '@/lib/specs'
import { CloseIcon } from './icons'

/**
 * Specifications: the maker's published figures for real cars (with source and
 * date), or measurements of the 3D model for original designs.
 */
export function SpecsButton({ car }: { car: Car }) {
  const [open, setOpen] = useState(false)
  const reducedMotion = usePrefersReducedMotion()
  const closeRef = useRef<HTMLButtonElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const official = car.officialSpecs
  const rows = official?.rows ?? carSpecs(car)

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      triggerRef.current?.focus()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="button-quiet pointer-events-auto flex min-h-11 items-center rounded-button border border-fg/12 px-3 text-sm font-medium md:min-h-9"
      >
        <span className="sm:hidden">Specs</span>
        <span className="hidden sm:inline">Specifications</span>
      </button>
      {typeof document !== 'undefined' &&
        createPortal(
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="fixed inset-0 z-50 bg-black/30"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.2 }}
              onClick={() => setOpen(false)}
              aria-hidden
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="specs-title"
              className="specs-sheet fixed z-50 overflow-y-auto border-fg/12 bg-surface p-6 select-text md:p-8"
              initial={{ opacity: 0, x: reducedMotion ? 0 : 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: reducedMotion ? 0 : 40 }}
              transition={{ duration: reducedMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-fg-muted">{car.bodyStyle}</p>
                  <h2 id="specs-title" className="font-display mt-1 text-3xl leading-none">
                    {car.name}
                  </h2>
                </div>
                <button ref={closeRef} type="button" onClick={() => setOpen(false)} aria-label="Close specifications" className="button-quiet -mr-2 grid size-11 place-items-center rounded-button">
                  <CloseIcon />
                </button>
              </div>
              <dl className="mt-8 divide-y divide-fg/12 border-y border-fg/12">
                {rows.map((r) => (
                  <div key={r.label} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 py-3">
                    <dt className="text-sm text-fg-muted">{r.label}</dt>
                    <dd className="text-sm font-medium">{r.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-6 text-sm leading-relaxed text-fg-muted">
                {official ? (
                  <>
                    Published by the manufacturer. Source:{' '}
                    <a href={official.source.href} target="_blank" rel="noreferrer" className="underline underline-offset-2">
                      {official.source.label}
                    </a>
                    , checked {official.checked}. Figures vary by variant; confirm with a dealer.
                  </>
                ) : (
                  'Measured from the 3D model shown here.'
                )}
              </p>
              {CAR_COLOURS[car.slug] && (
                <p className="mt-3 text-sm leading-relaxed text-fg-muted">
                  Colour names are the maker’s own (
                  <a href={CAR_COLOURS[car.slug].source} target="_blank" rel="noreferrer" className="underline underline-offset-2">
                    source
                  </a>
                  ); on-screen shades are close matches.
                </p>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>,
          // At body level, so it sits above the 3D canvas and every control layer.
          document.body,
        )}
    </>
  )
}
