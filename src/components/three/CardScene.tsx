'use client'

import { PerspectiveCamera } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { Suspense, useEffect, useLayoutEffect, useRef } from 'react'
import type * as THREE from 'three'
import { VIEW_DIRECTIONS, VIEW_FOV } from '@/data/cameraViews'
import type { Car } from '@/data/cars'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import type { CarSpec, Vec3 } from '@/lib/carSpec'
import { along, fitDistance, rotateY } from '@/lib/framing'
import { CarModel } from './CarModel'
import { cardHover, cardPoses } from './markers'
import { Ground } from './Ground'
import { ModelBoundary } from './ModelBoundary'
import { ReadySignal } from './ReadySignal'
import { StudioLights } from './StudioLights'

const SPIN = 0.15 // rad/s at rest
const SPIN_HOVER = 0.6

/** Frames the car for the card's shape, using the same angle and lens as the showroom. */
function Framing({ spec, car, thumb, camera, zoom }: { spec: CarSpec; car: React.RefObject<THREE.Group | null>; thumb: HTMLElement; camera: React.RefObject<THREE.PerspectiveCamera | null>; zoom: number }) {
  useLayoutEffect(() => {
    const cam = camera.current
    if (!cam || !car.current || thumb.clientHeight === 0) return
    const distance = fitDistance(car.current, thumb.clientWidth / thumb.clientHeight, VIEW_FOV.outside) * zoom
    cam.position.set(...along(spec.outsideTarget, VIEW_DIRECTIONS.outside, distance))
    cam.lookAt(...spec.outsideTarget)
  }, [spec, car, thumb, camera, zoom])
  return null
}

/** A slowly turning car for a catalog card. */
type Props = {
  car: Car
  spec: CarSpec
  thumb: HTMLElement
  viewId?: string
  /** Dark studio with the headlights on. */
  night?: boolean
  /** < 1 frames the car tighter. */
  zoom?: number
}

export default function CardScene({ car, spec, thumb, viewId = car.slug, night, zoom = 0.9 }: Props) {
  const turntable = useRef<THREE.Group>(null)
  const carRef = useRef<THREE.Group>(null)
  const camera = useRef<THREE.PerspectiveCamera>(null)
  const reducedMotion = usePrefersReducedMotion()

  useFrame((_, delta) => {
    if (reducedMotion || !turntable.current) return
    turntable.current.rotation.y += delta * (cardHover.get(viewId) ? SPIN_HOVER : SPIN)
  })

  // When the card is clicked, the showroom starts from this exact camera pose,
  // expressed relative to an unrotated car.
  useEffect(() => {
    cardPoses.set(viewId, () => {
      const cam = camera.current
      const angle = turntable.current?.rotation.y ?? 0
      const position = cam ? (cam.position.toArray() as Vec3) : along(spec.outsideTarget, VIEW_DIRECTIONS.outside, 7)
      return { position: rotateY(position, -angle), target: spec.outsideTarget }
    })
    return () => {
      cardPoses.delete(viewId)
    }
  }, [viewId, spec])

  return (
    <>
      <PerspectiveCamera ref={camera} makeDefault fov={VIEW_FOV.outside} near={0.1} far={60} position={along(spec.outsideTarget, VIEW_DIRECTIONS.outside, 8)} />
      <ModelBoundary key={car.slug} slug={car.slug}>
      <Suspense fallback={null}>
        <StudioLights night={night} />
        <group ref={turntable}>
          <CarModel ref={carRef} car={car} spec={spec} mode="static" lightsOn={night} />
        </group>
        <Ground length={car.design.length} night={night} />
        <Framing spec={spec} car={carRef} thumb={thumb} camera={camera} zoom={zoom} />
        <ReadySignal id={`card-${viewId}`} />
      </Suspense>
      </ModelBoundary>
    </>
  )
}
