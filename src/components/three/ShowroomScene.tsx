'use client'

import { PerspectiveCamera } from '@react-three/drei'
import { Suspense, useRef } from 'react'
import type * as THREE from 'three'
import { VIEW_DIRECTIONS, VIEW_FOV } from '@/data/cameraViews'
import type { Car } from '@/data/cars'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import type { CarSpec } from '@/lib/carSpec'
import { along } from '@/lib/framing'
import type { CardHandoff } from '@/store/useStage'
import { CameraRig } from './CameraRig'
import { CarModel } from './CarModel'
import { Ground } from './Ground'
import { HotspotTracker } from './HotspotTracker'
import { ReadySignal } from './ReadySignal'
import { StudioLights } from './StudioLights'

/** Everything drawn in the showroom's 3D view. Rendered into the shared canvas through a drei View. */
export default function ShowroomScene({ car, spec, stage, handoff }: { car: Car; spec: CarSpec; stage: HTMLElement; handoff: CardHandoff | null }) {
  const carRef = useRef<THREE.Group>(null)
  const reducedMotion = usePrefersReducedMotion()
  const start = handoff?.position ?? along(spec.outsideTarget, VIEW_DIRECTIONS.intro, 8)

  return (
    <>
      <PerspectiveCamera makeDefault fov={VIEW_FOV.outside} near={0.05} far={60} position={start} />
      <Suspense fallback={null}>
        <StudioLights fadeIn={!handoff && !reducedMotion} />
        <CarModel ref={carRef} car={car} spec={spec} mode="showroom" />
        <Ground length={car.design.length} />
        <HotspotTracker features={car.features} spec={spec} carRef={carRef} stage={stage} />
        <CameraRig spec={spec} features={car.features} carRef={carRef} stage={stage} handoff={handoff} />
        <ReadySignal id="showroom" />
      </Suspense>
    </>
  )
}
