'use client'

import { PerspectiveCamera } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import type * as THREE from 'three'
import { VIEW_DIRECTIONS, VIEW_FOV } from '@/data/cameraViews'
import type { Car } from '@/data/cars'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { buildCarSpec, type Vec3 } from '@/lib/carSpec'
import { along, fitDistance, rotateY } from '@/lib/framing'
import { CarModel } from './CarModel'
import { Ground } from './Ground'
import { cardHover, cardPoses } from './markers'
import { ModelBoundary } from './ModelBoundary'
import { ReadySignal } from './ReadySignal'
import { StudioLights } from './StudioLights'

const SPIN = 0.12
const SPIN_HOVER = 0.45
const ENTER_S = 0.9

/**
 * The home page hero: one view whose car changes. The studio lights stay put;
 * only the car (and its contact shadow) is swapped, and each new car swings in
 * with a quick quarter turn.
 */
export default function HeroScene({ car, thumb }: { car: Car; thumb: HTMLElement }) {
  const spec = useMemo(() => buildCarSpec(car.design, car.layout), [car])
  const turntable = useRef<THREE.Group>(null)
  const carRef = useRef<THREE.Group>(null)
  const camera = useRef<THREE.PerspectiveCamera>(null)
  const enter = useRef(0)
  const reducedMotion = usePrefersReducedMotion()

  // Frame the new car for the hero's shape; start its entrance.
  useLayoutEffect(() => {
    const cam = camera.current
    if (!cam || !carRef.current || thumb.clientHeight === 0) return
    const aspect = thumb.clientWidth / thumb.clientHeight
    // Wide screens: frame tight for drama. Narrow screens: the fit is already width-bound, so don't crop.
    const distance = fitDistance(carRef.current, aspect, VIEW_FOV.outside) * (aspect < 1.4 ? 1.02 : 0.82)
    cam.position.set(...along(spec.outsideTarget, VIEW_DIRECTIONS.outside, distance))
    cam.lookAt(...spec.outsideTarget)
    enter.current = reducedMotion ? ENTER_S : 0
  }, [spec, thumb, reducedMotion])

  useFrame((_, delta) => {
    const t = turntable.current
    if (!t) return
    if (enter.current < ENTER_S) {
      enter.current = Math.min(ENTER_S, enter.current + delta)
      const k = enter.current / ENTER_S
      const ease = 1 - Math.pow(1 - k, 3)
      // Swing in from a quarter turn away and settle at full size.
      t.rotation.y = -0.9 * (1 - ease)
      t.scale.setScalar(0.92 + 0.08 * ease)
      return
    }
    if (!reducedMotion) t.rotation.y += delta * (cardHover.get('hero') ? SPIN_HOVER : SPIN)
  })

  useEffect(() => {
    cardPoses.set('hero', () => {
      const cam = camera.current
      const angle = turntable.current?.rotation.y ?? 0
      const position = cam ? (cam.position.toArray() as Vec3) : along(spec.outsideTarget, VIEW_DIRECTIONS.outside, 7)
      return { position: rotateY(position, -angle), target: spec.outsideTarget }
    })
    return () => {
      cardPoses.delete('hero')
    }
  }, [spec])

  return (
    <>
      <PerspectiveCamera ref={camera} makeDefault fov={VIEW_FOV.outside} near={0.1} far={60} position={along(spec.outsideTarget, VIEW_DIRECTIONS.outside, 8)} />
      <ModelBoundary key={car.slug} slug={car.slug}>
      <Suspense fallback={null}>
        <StudioLights />
        <group ref={turntable}>
          <CarModel key={car.slug} ref={carRef} car={car} spec={spec} mode="static" />
        </group>
        <Ground key={car.slug} length={car.design.length} />
        <ReadySignal id="card-hero" />
      </Suspense>
      </ModelBoundary>
    </>
  )
}
