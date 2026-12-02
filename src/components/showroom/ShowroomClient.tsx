'use client'

import { animate, motion } from 'motion/react'
import Link from 'next/link'
import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { getCar } from '@/data/cars'
import { useMediaQuery, usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { useWebGL } from '@/hooks/useWebGL'
import { buildCarSpec } from '@/lib/carSpec'
import { useShowroom } from '@/store/useShowroom'
import { useStage } from '@/store/useStage'
import { DomView } from '../three/DomView'
import { Announcer } from '../ui/Announcer'
import { FeaturePanel, FeatureSheetCard } from '../ui/FeaturePanel'
import { FeatureStrip } from '../ui/FeatureStrip'
import { DoorToggle } from '../ui/DoorToggle'
import { HeadlightToggle } from '../ui/HeadlightToggle'
import { HotspotMarkers } from '../ui/HotspotMarkers'
import { ChevronLeft } from '../ui/icons'
import { LoaderView } from '../ui/Loader'
import { ModelMissing } from '../ui/ModelMissing'
import { NoWebGL } from '../ui/NoWebGL'
import { PaintPicker } from '../ui/PaintPicker'
import { PaintSync } from '../ui/PaintSync'
import { ScenePicker } from '../ui/ScenePicker'
import { applyBuildFromHash, ShareActions, useBuildHash } from '../ui/ShareActions'
import { SpecsButton } from '../ui/SpecsPanel'
import { ViewToggle } from '../ui/ViewToggle'
import { WallWord } from '../ui/WallWord'

// The 3D scene is code-split; it renders into the shared canvas through <View>.
const ShowroomScene = lazy(() => import('../three/ShowroomScene'))

function Hint() {
  const touch = useMediaQuery('(hover: none)')
  const inside = useShowroom((s) => s.view === 'inside')
  if (inside) return <p className="text-sm text-fg-muted">{touch ? 'Drag to look around' : 'Drag or use the arrow keys to look around'}</p>
  return <p className="text-sm text-fg-muted">{touch ? 'Drag to rotate, pinch to zoom' : 'Drag to rotate, scroll to zoom'}</p>
}

export default function ShowroomClient({ slug }: { slug: string }) {
  const car = getCar(slug)!
  const spec = useMemo(() => buildCarSpec(car.design, car.layout), [car])
  const webgl = useWebGL()
  const reducedMotion = usePrefersReducedMotion()
  const wide = useMediaQuery('(min-width: 768px) and (min-height: 500px)')
  const loaded = useShowroom((s) => s.carId === slug)
  const view = useShowroom((s) => s.view)
  const sceneId = useShowroom((s) => s.sceneId)
  // A photo backdrop or the dark cabin behind the controls: put them on solid cards.
  const busyBackdrop = view === 'inside' || sceneId !== 'studio'
  const cardInSheet = useShowroom((s) => !wide && s.activeHotspot !== null)
  const ready = useStage((s) => !!s.ready.showroom)
  const sceneError = useStage((s) => s.sceneError)
  const [stage, setStage] = useState<HTMLElement | null>(null)
  const stageRef = useRef<HTMLElement | null>(null)

  // Arriving from a catalog card: start from that card's rectangle and camera.
  const [handoff] = useState(() => {
    const h = useStage.getState().handoff
    return h?.slug === slug ? h : null
  })

  // Reset the store for this car before anything is painted.
  useLayoutEffect(() => {
    useShowroom.getState().loadCar(slug, car.defaultPaintId)
    // A shared link (#paint=…&scene=…) reopens that build.
    applyBuildFromHash()
    useStage.getState().setHandoff(null)
  }, [slug, car.defaultPaintId])
  useBuildHash()

  // The card-to-showroom move: the stage starts at the card's rectangle and
  // grows to fill the screen. The 3D view tracks the stage every frame, so the
  // car keeps rendering while it grows.
  useLayoutEffect(() => {
    const el = stageRef.current
    if (!handoff || !el || reducedMotion) return
    // Measure the untransformed size (the effect can run twice in development).
    const reset = () => {
      el.style.transform = 'none'
      el.style.translate = 'none'
      el.style.scale = 'none'
    }
    reset()
    const final = el.getBoundingClientRect()
    const from = handoff.rect
    el.style.transformOrigin = '0 0'
    const controls = animate(
      el,
      {
        x: [from.left - final.left, 0],
        y: [from.top - final.top, 0],
        scaleX: [from.width / final.width, 1],
        scaleY: [from.height / final.height, 1],
      },
      { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
    )
    return () => {
      controls.stop()
      reset()
    }
  }, [handoff, reducedMotion])

  // A click (not a drag) on the car area closes the open feature.
  const down = useRef<{ x: number; y: number } | null>(null)
  const onStageDown = (e: React.PointerEvent) => {
    down.current = { x: e.clientX, y: e.clientY }
  }
  const onStageUp = (e: React.PointerEvent) => {
    const d = down.current
    down.current = null
    if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) return
    const s = useShowroom.getState()
    if (s.activeHotspot && s.view === 'outside') s.closeFeature()
  }

  // Leaving the page: free the 3D view's ready flag and any error.
  useEffect(() => () => useStage.getState().setSceneError(null), [])

  const fallbackReason = webgl === false ? 'unsupported' : sceneError
  const uiFade = handoff && !reducedMotion ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.5, delay: 0.45 } } : {}
  const poster = `/cars/${car.slug}.jpg`

  return (
    // select-none: dragging the car must never highlight the text around it.
    <main className="relative h-dvh w-full overflow-hidden select-none" data-view={view} data-backdrop={busyBackdrop ? 'busy' : 'studio'}>
      <PaintSync />

      {/* Layer 1: the studio wall with the paint name. */}
      <motion.div className="stage-box" {...uiFade}>
        {loaded && <WallWord />}
      </motion.div>

      {/* Layer 2: the 3D view. drei draws the scene into this element's rectangle on the shared canvas. */}
      <DomView
        ref={(el: HTMLElement | null) => {
          stageRef.current = el
          setStage(el)
        }}
        className="stage-box stage-canvas"
        data-stage
        tabIndex={0}
        role="group"
        aria-label={`3D view of the ${car.name}. Drag, or use the left and right arrow keys, to rotate.`}
        onPointerDown={onStageDown}
        onPointerUp={onStageUp}
      >
        {webgl && loaded && stage && !sceneError && (
          <Suspense fallback={null}>
            <ShowroomScene car={car} spec={spec} stage={stage} handoff={handoff} />
          </Suspense>
        )}
      </DomView>
      {fallbackReason ? (
        <div className="stage-box z-20">
          <NoWebGL reason={fallbackReason} poster={poster} alt={`The ${car.name} in the studio`} />
        </div>
      ) : (
        <div className="stage-box pointer-events-none z-20">
          <ModelMissing car={car} />
          <LoaderView progress={ready ? 100 : 0} visible={!ready && !handoff} delay={0.2} />
        </div>
      )}

      {/* Layer 3: UI. Layers ignore the pointer; controls opt back in, so drags reach the 3D view. */}
      <motion.header className="site-title z-30 flex items-center gap-3 md:gap-4" {...uiFade}>
        <Link href="/" className="button-quiet pointer-events-auto -ml-2 flex min-h-11 items-center gap-1 rounded-button px-2 text-sm font-medium md:min-h-9">
          <ChevronLeft />
          <span className="sr-only sm:not-sr-only">All cars</span>
        </Link>
        <h1 className="flex items-baseline gap-2">
          <span className="font-display text-xl leading-none lg:text-[1.75rem]">{car.name}</span>
          <span className="hidden text-sm text-fg-muted sm:inline">{car.bodyStyle}</span>
        </h1>
        {loaded && <SpecsButton car={car} />}
      </motion.header>

      {loaded && (
        <motion.div className="dock z-30" {...uiFade}>
          {cardInSheet && <FeatureSheetCard car={car} spec={spec} />}
          <ViewToggle className="dock-view" />
          <ScenePicker className="dock-scene" />
          <PaintPicker className="dock-paint" />
          <div className="dock-lights flex flex-wrap items-center gap-x-4">
            <HeadlightToggle />
            {car.gltf?.doors && <DoorToggle />}
          </div>
          <FeatureStrip car={car} spec={spec} className="dock-features" />
          <footer className="dock-hint space-y-3">
            <Hint />
            <ShareActions car={car} className="md:justify-end" />
            {/* A licensed model's credit (CC BY) lives on the Credits page, linked here. */}
            {car.credit && (
              <Link href="/credits" className="text-sm text-fg-muted underline decoration-fg/30 underline-offset-2 hover:text-fg">
                Model credits
              </Link>
            )}
          </footer>
        </motion.div>
      )}

      {/* Markers come after the controls, so Tab reaches them in that order. */}
      {loaded && webgl && <HotspotMarkers car={car} spec={spec} />}
      {loaded && wide && <FeaturePanel car={car} spec={spec} />}
      <Announcer />
    </main>
  )
}
