'use client'

import { useFrame } from '@react-three/fiber'
import { type RefObject, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { CarSpec } from '@/lib/carSpec'
import { useShowroom } from '@/store/useShowroom'

const RAMP_S = 0.2

/**
 * Headlamp glow for models whose lamps aren't a separate material. A ray from
 * in front of the car, at the official headlamp height and spacing, finds the
 * real front surface; a lamp-shaped glow is placed on it, facing out.
 */
export function LampGlow({ car, spec, mode }: { car: RefObject<THREE.Group | null>; spec: CarSpec; mode: 'showroom' | 'static' }) {
  const group = useRef<THREE.Group>(null)
  const level = useRef(0)
  const material = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#FFF3DC', transparent: true, opacity: 0, toneMapped: false, depthWrite: false, side: THREE.DoubleSide }),
    [],
  )
  const geometry = useMemo(() => new THREE.CircleGeometry(spec.design.width * 0.05, 32), [spec])

  useLayoutEffect(() => {
    const root = car.current
    const g = group.current
    if (!root || !g) return
    root.updateWorldMatrix(true, true)
    const raycaster = new THREE.Raycaster()
    const inverse = root.matrixWorld.clone().invert()
    g.clear()
    for (const side of [-1, 1]) {
      // Start a metre in front of the nose (local -Z), aim backwards (+Z).
      const origin = new THREE.Vector3(side * spec.headlampX, spec.headlampY, -spec.half - 1).applyMatrix4(root.matrixWorld)
      const dir = new THREE.Vector3(0, 0, 1).transformDirection(root.matrixWorld)
      raycaster.set(origin, dir)
      const hit = raycaster.intersectObject(root, true).find((h) => (h.object as THREE.Mesh).visible)
      if (!hit) continue
      const lamp = new THREE.Mesh(geometry, material)
      lamp.position.copy(hit.point.clone().applyMatrix4(inverse))
      const normal = (hit.face?.normal ?? new THREE.Vector3(0, 0, -1)).clone().transformDirection(hit.object.matrixWorld).transformDirection(inverse)
      lamp.lookAt(lamp.position.clone().add(normal))
      lamp.position.addScaledVector(normal, 0.01)
      g.add(lamp)
    }
  }, [car, spec, geometry, material])

  useFrame((_, delta) => {
    const target = mode === 'showroom' && useShowroom.getState().headlightsOn ? 1 : 0
    if (level.current === target) return
    const step = delta / RAMP_S
    level.current = Math.abs(target - level.current) <= step ? target : level.current + Math.sign(target - level.current) * step
    material.opacity = level.current * 0.95
  })

  return <group ref={group} />
}
