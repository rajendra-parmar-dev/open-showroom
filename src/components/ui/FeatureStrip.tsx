'use client'

import { useEffect, useRef, useState } from 'react'
import type { Car } from '@/data/cars'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import type { CarSpec } from '@/lib/carSpec'
import { featureView } from '@/lib/featureView'
import { useShowroom } from '@/store/useShowroom'
import { ChevronLeft, ChevronRight } from './icons'
import { useFeatureNav } from './useFeatureNav'

/** A row of feature cards. Choosing one flies the camera to that part of the car. */
export function FeatureStrip({ car, spec, className = '' }: { car: Car; spec: CarSpec; className?: string }) {
  const nav = useFeatureNav(car, spec)
  const activeId = useShowroom((s) => s.activeHotspot)
  const reducedMotion = usePrefersReducedMotion()
  const [playing, setPlaying] = useState(false)
  const playButton = useRef<HTMLButtonElement>(null)

  // Film mode: the camera tours every feature by itself, 5 s each, until any other input.
  useEffect(() => {
    if (!playing) return
    if (!useShowroom.getState().activeHotspot) nav.step(1)
    const timer = window.setInterval(() => nav.step(1), 5000)
    const stop = (e: Event) => {
      if (playButton.current?.contains(e.target as Node)) return
      setPlaying(false)
    }
    window.addEventListener('pointerdown', stop, true)
    window.addEventListener('keydown', stop, true)
    window.addEventListener('wheel', stop, { capture: true, passive: true })
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('pointerdown', stop, true)
      window.removeEventListener('keydown', stop, true)
      window.removeEventListener('wheel', stop, true)
    }
  }, [playing, nav])

  // Keep the selected card in view as the tour moves along.
  useEffect(() => {
    if (!activeId) return
    document.querySelector(`[data-feature-card="${activeId}"]`)?.scrollIntoView({
      inline: 'center',
      block: 'nearest',
      behavior: reducedMotion ? 'auto' : 'smooth',
    })
  }, [activeId, reducedMotion])

  return (
    <section className={`min-w-0 ${className}`} aria-labelledby="features-heading">
      <div className="flex items-center justify-between gap-4">
        <h2 id="features-heading" className="text-base font-semibold">
          Features
        </h2>
        <div className="flex items-center gap-1">
          <button
            ref={playButton}
            type="button"
            aria-pressed={playing}
            onClick={() => setPlaying((p) => !p)}
            className={`mr-1 flex min-h-11 items-center gap-2 rounded-button px-3 text-sm font-medium md:min-h-9 ${playing ? 'bg-fg text-surface' : 'button-quiet border border-fg/12'}`}
          >
            <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden fill="currentColor">
              {playing ? <path d="M4 3h3v10H4zM9 3h3v10H9z" /> : <path d="M4.5 2.8v10.4L13 8z" />}
            </svg>
            {playing ? 'Pause tour' : 'Play tour'}
          </button>
          <button type="button" className="button-quiet grid size-11 place-items-center rounded-button md:size-9" aria-label="Previous feature" onClick={() => nav.step(-1)}>
            <ChevronLeft />
          </button>
          <button type="button" className="button-quiet grid size-11 place-items-center rounded-button md:size-9" aria-label="Next feature" onClick={() => nav.step(1)}>
            <ChevronRight />
          </button>
        </div>
      </div>
      <ol className="feature-strip mt-2 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2">
        {car.features.map((f, i) => {
          const active = f.id === activeId
          const inside = featureView(spec, f) === 'inside'
          return (
            <li key={f.id} className="snap-start">
              <button
                type="button"
                data-feature-card={f.id}
                aria-pressed={active}
                onClick={() => (active ? nav.close() : nav.select(f.id))}
                className={`feature-card flex h-full w-56 flex-col rounded-button border bg-surface p-3 text-left transition-colors duration-200 md:w-52 ${
                  active ? 'border-[var(--paint-ring)]' : 'border-fg/12'
                }`}
              >
                <span className="flex items-baseline gap-2">
                  <span className="text-sm text-fg-muted tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                  <span className="text-[0.9375rem] leading-snug font-semibold">{f.title}</span>
                </span>
                <span className="mt-1 text-sm leading-snug text-fg-muted">
                  {f.summary}
                  {inside && <span className="sr-only"> (shown from the driver’s seat)</span>}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
