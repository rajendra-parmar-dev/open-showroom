'use client'

import { PerspectiveCamera, useEnvironment } from '@react-three/drei'
import { Suspense, useEffect, useRef } from 'react'
import type * as THREE from 'three'
import { VIEW_DIRECTIONS, VIEW_FOV } from '@/data/cameraViews'
import type { Car } from '@/data/cars'
import { SCENES } from '@/data/scenes'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import type { CarSpec } from '@/lib/carSpec'
import { along } from '@/lib/framing'
import { useShowroom } from '@/store/useShowroom'
import type { CardHandoff } from '@/store/useStage'
import { CameraRig } from './CameraRig'
import { CaptureOnFrame } from './CaptureOnFrame'
import { CarModel } from './CarModel'
import { Ground } from './Ground'
import { HotspotTracker } from './HotspotTracker'
import { ModelBoundary } from './ModelBoundary'
import { ReadySignal } from './ReadySignal'
import { StudioLights } from './StudioLights'

/** Everything drawn in the showroom's 3D view. Rendered into the shared canvas through a drei View. */
export default function ShowroomScene({ car, spec, stage, handoff }: { car: Car; spec: CarSpec; stage: HTMLElement; handoff: CardHandoff | null }) {
  const carRef = useRef<THREE.Group>(null)
  const reducedMotion = usePrefersReducedMotion()
  const start = handoff?.position ?? along(spec.outsideTarget, VIEW_DIRECTIONS.intro, 8)
  const sceneId = useShowroom((s) => s.sceneId)

  // Fetch the location photos in the background once the studio is up, so switching is instant.
  useEffect(() => {
    const t = window.setTimeout(() => SCENES.filter((x) => x.ground).forEach((x) => useEnvironment.preload({ files: x.file })), 2500)
    return () => window.clearTimeout(t)
  }, [])

  return (
    <>
      <PerspectiveCamera makeDefault fov={VIEW_FOV.outside} near={0.05} far={60} position={start} />
      <ModelBoundary key={car.slug} slug={car.slug}>
      <Suspense fallback={null}>
        {/* Until a location's photo has loaded, keep the studio lighting so the car never goes dark. */}
        <Suspense fallback={<StudioLights />}>
          <StudioLights fadeIn={!handoff && !reducedMotion} scene={sceneId} />
        </Suspense>
        <CarModel ref={carRef} car={car} spec={spec} mode="showroom" />
        <Ground length={car.design.length} />
        <HotspotTracker features={car.features} spec={spec} carRef={carRef} stage={stage} />
        <CameraRig spec={spec} features={car.features} carRef={carRef} stage={stage} handoff={handoff} />
        <CaptureOnFrame stage={stage} />
        <ReadySignal id="showroom" />
      </Suspense>
      </ModelBoundary>
    </>
  )
}
