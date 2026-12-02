'use client'

import Image from 'next/image'
import Link from 'next/link'
import { lazy, Suspense, useMemo, useState } from 'react'
import type { Car } from '@/data/cars'
import { getPaint } from '@/data/paints'
import { useWebGL } from '@/hooks/useWebGL'
import { buildCarSpec } from '@/lib/carSpec'
import { useStage } from '@/store/useStage'
import { DomView } from '../three/DomView'
import { cardHover, cardPoses } from '../three/markers'

const CardScene = lazy(() => import('../three/CardScene'))

/** A live, turning 3D view of a car that hands its rectangle and camera to the showroom when clicked. */
export function useLiveCarView(car: Car, viewId: string) {
  const spec = useMemo(() => buildCarSpec(car.design), [car])
  const webgl = useWebGL()
  const live = useStage((s) => !!s.ready[`card-${viewId}`])
  const sceneError = useStage((s) => s.sceneError)
  const [thumb, setThumb] = useState<HTMLElement | null>(null)

  const onClick = (e: React.MouseEvent) => {
    // Let modified clicks (new tab, new window) behave normally.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    const pose = cardPoses.get(viewId)?.()
    if (!thumb || !pose || !live) return
    const r = thumb.getBoundingClientRect()
    useStage.getState().setHandoff({ slug: car.slug, rect: { left: r.left, top: r.top, width: r.width, height: r.height }, ...pose })
  }
  const hover = {
    onPointerEnter: () => cardHover.set(viewId, true),
    onPointerLeave: () => cardHover.set(viewId, false),
    onFocus: () => cardHover.set(viewId, true),
    onBlur: () => cardHover.set(viewId, false),
  }
  const view = (
    <DomView ref={setThumb} className="absolute inset-0">
      {webgl && thumb && !sceneError && (
        <Suspense fallback={null}>
          <CardScene car={car} spec={spec} thumb={thumb} viewId={viewId} />
        </Suspense>
      )}
    </DomView>
  )
  return { view, onClick, hover, showPoster: !live || !!sceneError }
}

/**
 * One car in the catalog: a still poster that is swapped for a live, slowly
 * turning 3D view once it has loaded. Clicking hands the view's exact rectangle
 * and camera to the showroom, which grows out of it.
 */
export function CarCard({ car, priority }: { car: Car; priority: boolean }) {
  const { view, onClick, hover, showPoster } = useLiveCarView(car, car.slug)
  const paints = car.paintIds.map(getPaint)

  return (
    <Link
      href={`/cars/${car.slug}`}
      onClick={onClick}
      {...hover}
      className="car-card group block rounded-panel"
      aria-label={`${car.name}, ${car.bodyStyle.toLowerCase()}. Open the 3D showroom.`}
    >
      <div className="card-thumb relative aspect-[4/3] overflow-hidden rounded-panel border border-fg/12 transition-colors duration-200">
        <Image
          src={`/cars/${car.slug}.jpg`}
          alt=""
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          preload={priority}
          className={`object-cover transition-opacity duration-300 ${showPoster ? 'opacity-100' : 'opacity-0'}`}
        />
        {view}
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <h3 className="font-display text-2xl leading-none">{car.name}</h3>
        <p className="text-sm text-fg-muted">{car.bodyStyle}</p>
      </div>
      <p className="mt-2 text-base leading-relaxed text-fg-muted">{car.tagline}</p>
      <div className="mt-4 flex items-center justify-between gap-4">
        <ul className="flex gap-1.5" aria-label={`${paints.length} paint colours`}>
          {paints.map((p) => (
            <li key={p.id} className="size-4 rounded-full border border-fg/15" style={{ background: p.hex }} title={p.name} />
          ))}
        </ul>
        <span className="card-cta text-sm font-medium underline decoration-transparent underline-offset-4 transition-colors">Open showroom</span>
      </div>
    </Link>
  )
}
