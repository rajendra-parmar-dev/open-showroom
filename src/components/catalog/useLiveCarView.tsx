'use client'

import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import type { Car } from '@/data/cars'
import { useWebGL } from '@/hooks/useWebGL'
import { buildCarSpec } from '@/lib/carSpec'
import { useStage } from '@/store/useStage'
import { DomView } from '../three/DomView'
import { cardHover, cardPoses } from '../three/markers'

const CardScene = lazy(() => import('../three/CardScene'))

/** A live, turning 3D view of a car that hands its rectangle and camera to the showroom when clicked. */
export function useLiveCarView(car: Car, viewId: string, scene: { night?: boolean; zoom?: number } = {}) {
  const spec = useMemo(() => buildCarSpec(car.design, car.layout), [car])
  const webgl = useWebGL()
  const live = useStage((s) => !!s.ready[`card-${viewId}`])
  const sceneError = useStage((s) => s.sceneError)
  const [thumb, setThumb] = useState<HTMLElement | null>(null)
  // Load the model only when the view comes within a screen of the viewport; then keep it.
  const [near, setNear] = useState(false)
  useEffect(() => {
    if (!thumb || near) return
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && setNear(true), { rootMargin: '100% 0px' })
    io.observe(thumb)
    return () => io.disconnect()
  }, [thumb, near])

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
      {webgl && thumb && near && !sceneError && (
        <Suspense fallback={null}>
          <CardScene car={car} spec={spec} thumb={thumb} viewId={viewId} night={scene.night} zoom={scene.zoom} />
        </Suspense>
      )}
    </DomView>
  )
  return { view, onClick, hover, showPoster: !live || !!sceneError }
}
