'use client'

import { AnimatePresence, motion } from 'motion/react'
import Image from 'next/image'
import Link from 'next/link'
import { lazy, Suspense, useEffect, useState } from 'react'
import { useGLTF } from '@react-three/drei'
import { CARS } from '@/data/cars'
import { getPaint } from '@/data/paints'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { useWebGL } from '@/hooks/useWebGL'
import { countWord } from '@/lib/words'
import { useStage } from '@/store/useStage'
import { DomView } from '../three/DomView'
import { ModelMissing } from '../ui/ModelMissing'
import { cardHover, cardPoses } from '../three/markers'

const HeroScene = lazy(() => import('../three/HeroScene'))
const CYCLE_MS = 7000

/**
 * Full-width hero: the current car turns in the studio with its name in huge
 * type behind it. The cars take turns every 7 seconds (paused while you hover
 * or focus the hero, and off with reduced motion); the tabs choose one directly.
 */
export function HeroShowcase() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [stage, setStage] = useState<HTMLElement | null>(null)
  const reducedMotion = usePrefersReducedMotion()
  const webgl = useWebGL()
  const live = useStage((s) => !!s.ready['card-hero'])
  const sceneError = useStage((s) => s.sceneError)
  const car = CARS[index]
  const paint = getPaint(car.defaultPaintId)
  const cycling = !paused && !reducedMotion && live

  // While one car is on show, fetch the next one, so the switch never shows an empty stage.
  useEffect(() => {
    if (!live) return
    const next = CARS[(index + 1) % CARS.length].gltf
    if (next) useGLTF.preload(next.url, next.dracoPath)
  }, [live, index])

  useEffect(() => {
    if (!cycling) return
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % CARS.length), CYCLE_MS)
    return () => window.clearTimeout(t)
  }, [cycling, index])

  // Clicking the car hands its rectangle and camera to the showroom, which grows out of it.
  const onEnter = (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    const pose = cardPoses.get('hero')?.()
    if (!stage || !pose || !live) return
    const r = stage.getBoundingClientRect()
    useStage.getState().setHandoff({ slug: car.slug, rect: { left: r.left, top: r.top, width: r.width, height: r.height }, ...pose })
  }

  return (
    <section
      aria-labelledby="hero-heading"
      className="hero relative isolate overflow-hidden"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="relative grid h-full grid-rows-[auto_1fr_auto] px-[var(--margin)] pt-8 pb-8 lg:pt-12">
        <div className="max-w-2xl">
          <h1 id="hero-heading" className="font-display text-[2.5rem] leading-[0.98] text-balance md:text-6xl xl:text-7xl">
            Explore every car in 3D
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-fg-muted">
            {countWord(CARS.length, true)} cars, one studio. Turn them around, change the paint, tour the details and take a seat inside, on your laptop or your phone.
          </p>
        </div>

        {/* The live car. Clicking it opens that car's showroom. */}
        <Link
          href={`/cars/${car.slug}`}
          onClick={onEnter}
          onPointerEnter={() => cardHover.set('hero', true)}
          onPointerLeave={() => cardHover.set('hero', false)}
          aria-label={`Open the ${car.name} showroom`}
          className="hero-stage relative -mx-[var(--margin)] block min-h-[16rem]"
        >
          {/* The car's name on the studio wall, behind the 3D view. */}
          <div className="hero-word pointer-events-none absolute inset-0 flex items-center justify-center select-none" aria-hidden>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={car.slug}
                className="font-display block text-center leading-none whitespace-nowrap"
                style={{ color: `color-mix(in oklch, ${paint.hex} 28%, var(--surface))` }}
                initial={{ opacity: 0, y: reducedMotion ? 0 : 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: reducedMotion ? 0 : -40 }}
                transition={{ duration: reducedMotion ? 0 : 0.6, ease: [0.22, 1, 0.36, 1] }}
              >
                {car.name}
              </motion.span>
            </AnimatePresence>
          </div>
          {/* A still of the car, shown at once and faded out when the 3D car is ready (kept where 3D can't run). */}
          <Image
            key={car.slug}
            src={`/hero/${car.slug}.webp`}
            alt=""
            fill
            sizes="100vw"
            priority={index === 0}
            className={`pointer-events-none object-cover transition-opacity duration-500 ${live ? 'opacity-0' : 'opacity-100'}`}
          />
          <DomView ref={setStage} className="absolute inset-0">
            {webgl && stage && !sceneError && (
              <Suspense fallback={null}>
                <HeroScene car={car} thumb={stage} />
              </Suspense>
            )}
          </DomView>
          <ModelMissing car={car} />
          {webgl && !live && !sceneError && (
            <span className="pointer-events-none absolute inset-x-0 bottom-6 text-center text-sm text-fg-muted" role="status">
              Loading 3D view…
            </span>
          )}
        </Link>

        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <Link href={`/cars/${car.slug}`} onClick={onEnter} className="flex min-h-12 items-center rounded-button bg-fg px-6 text-sm font-medium text-surface">
              Explore the {car.name} in 3D
            </Link>
            <Link href="#cars" className="button-quiet flex min-h-12 items-center rounded-button border border-fg/12 px-6 text-sm font-medium">
              See the line-up
            </Link>
          </div>

          <div role="group" aria-label="Choose a car" className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:w-[46rem]">
            {CARS.map((c, i) => {
              const active = i === index
              return (
                <button
                  key={c.slug}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setIndex(i)}
                  className={`hero-tab relative overflow-hidden rounded-button border px-3 pt-3 pb-3.5 text-left transition-colors ${active ? 'border-fg/40' : 'border-fg/12'}`}
                >
                  <span className="block text-sm font-semibold">{c.name}</span>
                  <span className="block text-xs text-fg-muted sm:text-sm">{c.bodyStyle}</span>
                  {/* Time until the next car. */}
                  <span aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 bg-fg/10">
                    {active && (
                      <span
                        key={`${c.slug}-${cycling}`}
                        className="hero-progress block h-full bg-fg"
                        style={{ animationDuration: `${CYCLE_MS}ms`, animationPlayState: cycling ? 'running' : 'paused' }}
                      />
                    )}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
