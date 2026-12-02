'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { type RefObject, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { Feature } from '@/data/cars'
import type { CarSpec } from '@/lib/carSpec'
import { useShowroom } from '@/store/useShowroom'
import { markerElements } from './markers'

const OCCLUSION_EVERY_N_FRAMES = 4

/**
 * Moves the DOM hotspot buttons to their 3D points every frame: project the
 * point with the camera, convert to stage pixels, and hide it when the car is
 * in the way (a ray from the camera hits the car before it reaches the point).
 */
export function HotspotTracker({
  features,
  spec,
  carRef,
  stage,
}: {
  features: Feature[]
  spec: CarSpec
  carRef: RefObject<THREE.Group | null>
  stage: HTMLElement
}) {
  const camera = useThree((s) => s.camera)
  const raycaster = useMemo(() => new THREE.Raycaster(), [])
  const point = useMemo(() => new THREE.Vector3(), [])
  const dir = useMemo(() => new THREE.Vector3(), [])
  const frame = useRef(0)
  const occluded = useRef(new Map<string, boolean>())

  useFrame(() => {
    const el = stage
    const car = carRef.current
    if (!car) return
    const w = el.clientWidth
    const h = el.clientHeight
    const { view, introDone } = useShowroom.getState()
    const showAll = view === 'outside' && introDone
    const checkOcclusion = frame.current++ % OCCLUSION_EVERY_N_FRAMES === 0

    for (const f of features) {
      const marker = spec.anchors[f.anchor].marker
      const button = markerElements.get(f.id)
      if (!marker || !button) continue
      let hidden = !showAll
      if (!hidden) {
        point.set(...marker)
        if (checkOcclusion) {
          const distance = dir.copy(point).sub(camera.position).length()
          raycaster.set(camera.position, dir.normalize())
          raycaster.far = distance - 0.03
          occluded.current.set(f.id, raycaster.intersectObject(car, true).length > 0)
        }
        point.project(camera)
        hidden = (occluded.current.get(f.id) ?? false) || point.z > 1
        const x = ((point.x + 1) / 2) * w
        const y = ((1 - point.y) / 2) * h
        button.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`
      }
      const flag = String(hidden)
      if (button.dataset.hidden !== flag) {
        button.dataset.hidden = flag
        button.tabIndex = hidden ? -1 : 0
        button.setAttribute('aria-hidden', flag)
      }
    }
  })

  return null
}
