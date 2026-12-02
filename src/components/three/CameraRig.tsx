'use client'

import { CameraControls, CameraControlsImpl } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { type RefObject, useEffect, useRef } from 'react'
import * as THREE from 'three'
import { CONTROL_LIMITS, TRANSITION_SMOOTH_TIME, VIEW_DIRECTIONS, VIEW_FOV } from '@/data/cameraViews'
import type { Feature } from '@/data/cars'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import type { CarSpec, Vec3 } from '@/lib/carSpec'
import { along, fitDistance, spherical } from '@/lib/framing'
import type { CardHandoff } from '@/store/useStage'
import { useShowroom, type View } from '@/store/useShowroom'

const { ACTION } = CameraControlsImpl
const KEY_STEP = THREE.MathUtils.degToRad(15)
const RESIZE_DEBOUNCE_MS = 150
/** Aspect the feature shot distances in cars.ts were tuned for (a laptop). */
const REFERENCE_ASPECT = 1.6
// The desktop feature panel (360 px) plus its 32 px margin.
const PANEL_COVER_PX = 360 + 32

type LimitKind = 'outside' | 'feature' | 'inside'
type Resolved = { position: Vec3; target: Vec3; kind: LimitKind; distance: number }

/** Where the camera should be for a view and (optionally) a selected feature. */
function resolveShot(spec: CarSpec, features: Feature[], view: View, activeId: string | null, fit: number, scale: number): Resolved {
  const feature = activeId ? features.find((f) => f.id === activeId) : undefined
  const shot = feature ? spec.anchors[feature.anchor].shot : undefined
  if (view === 'inside') {
    const inside = shot?.kind === 'inside' ? shot : null
    const look = new THREE.Vector3(...(inside?.look ?? [0, 0, -1])).normalize()
    const position = inside?.from ?? spec.eye
    const target = new THREE.Vector3(...position).addScaledVector(look, 0.05).toArray() as Vec3
    return { position, target, kind: 'inside', distance: 0.05 }
  }
  if (shot?.kind === 'orbit') {
    const distance = shot.distance * scale
    return { position: spherical(shot.target, distance, shot.polar, shot.azimuth), target: shot.target, kind: 'feature', distance }
  }
  return { position: along(spec.outsideTarget, VIEW_DIRECTIONS.outside, fit), target: spec.outsideTarget, kind: 'outside', distance: fit }
}

/** Lift every limit so a transition is never clamped half way. */
function relaxLimits(c: CameraControlsImpl) {
  c.minDistance = 0
  c.maxDistance = Infinity
  c.minPolarAngle = 0
  c.maxPolarAngle = Math.PI
  c.minAzimuthAngle = -Infinity
  c.maxAzimuthAngle = Infinity
  c.smoothTime = TRANSITION_SMOOTH_TIME
}

function applyLimits(c: CameraControlsImpl, kind: LimitKind, distance: number, fit: number) {
  const inside = kind === 'inside'
  const l = inside ? CONTROL_LIMITS.inside : CONTROL_LIMITS.outside
  c.minDistance = inside ? CONTROL_LIMITS.inside.minDistance : distance * 0.65
  c.maxDistance = inside ? CONTROL_LIMITS.inside.maxDistance : Math.max(distance, fit) * 1.5
  c.minPolarAngle = kind === 'feature' ? 0.2 : l.minPolarAngle
  c.maxPolarAngle = l.maxPolarAngle
  c.minAzimuthAngle = l.minAzimuthAngle
  c.maxAzimuthAngle = l.maxAzimuthAngle
  c.dollySpeed = l.dollySpeed
  c.smoothTime = l.smoothTime
  c.azimuthRotateSpeed = l.rotateSpeed
  c.polarRotateSpeed = l.rotateSpeed
  c.mouseButtons.wheel = inside ? ACTION.NONE : ACTION.DOLLY
  c.touches.two = inside ? ACTION.NONE : ACTION.TOUCH_DOLLY
}

/**
 * Put the wall word's centre line on the car's projected roofline, so the car
 * always covers part of the word whatever the screen shape.
 */
function placeWallWord(spec: CarSpec, fit: number, aspect: number, height: number) {
  const cam = new THREE.PerspectiveCamera(VIEW_FOV.outside, aspect, 0.1, 60)
  cam.position.set(...along(spec.outsideTarget, VIEW_DIRECTIONS.outside, fit))
  cam.lookAt(...spec.outsideTarget)
  cam.updateMatrixWorld()
  const p = new THREE.Vector3(0, spec.dims.height * 0.9, 0).project(cam)
  document.documentElement.style.setProperty('--wall-word-y', `${Math.round(((1 - p.y) / 2) * height)}px`)
}

type Props = {
  spec: CarSpec
  features: Feature[]
  carRef: RefObject<THREE.Group | null>
  /** The DOM element the 3D view is drawn over; it receives drags and key presses. */
  stage: HTMLElement
  handoff: CardHandoff | null
}

export function CameraRig({ spec, features, carRef, stage, handoff }: Props) {
  const controls = useRef<CameraControlsImpl>(null)
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const view = useShowroom((s) => s.view)
  const cameraFeature = useShowroom((s) => s.cameraFeature)
  const reducedMotion = usePrefersReducedMotion()

  const fit = useRef(6.4)
  const scale = useRef(1)
  const moveId = useRef(0)
  const moving = useRef(true)
  const current = useRef<Resolved | null>(null)
  const reduced = useRef(reducedMotion)
  useEffect(() => {
    reduced.current = reducedMotion
  }, [reducedMotion])

  /** Recompute the screen-shape fit from the stage's layout size (transforms ignored). */
  const measure = () => {
    const el = stage
    const car = carRef.current
    if (!car || el.clientHeight === 0) return
    const aspect = el.clientWidth / el.clientHeight
    fit.current = fitDistance(car, aspect, VIEW_FOV.outside)
    scale.current = Math.max(1, fit.current / fitDistance(car, REFERENCE_ASPECT, VIEW_FOV.outside))
    placeWallWord(spec, fit.current, aspect, el.clientHeight)
  }

  const moveTo = async (shot: Resolved, animate: boolean) => {
    const c = controls.current
    if (!c) return
    const id = ++moveId.current
    moving.current = true
    current.current = shot
    c.normalizeRotations()
    relaxLimits(c)
    await c.setLookAt(...shot.position, ...shot.target, animate)
    if (id !== moveId.current) return
    applyLimits(c, shot.kind, shot.distance, fit.current)
    moving.current = false
  }

  // One-time setup and the intro. Coming from a catalog card, the camera starts
  // exactly where the card's camera was and glides into the framed view.
  // Otherwise it arcs about 25 degrees in from the side while the lights fade up.
  useEffect(() => {
    const c = controls.current
    if (!c) return
    c.mouseButtons.right = ACTION.NONE
    c.mouseButtons.middle = ACTION.NONE
    c.touches.three = ACTION.NONE
    c.truckSpeed = 0
    c.dollyToCursor = false
    measure()

    const run = async () => {
      relaxLimits(c)
      const { view: v, cameraFeature: a } = useShowroom.getState()
      const target = resolveShot(spec, features, v, a, fit.current, scale.current)
      if (!reduced.current) {
        if (handoff) await c.setLookAt(...handoff.position, ...handoff.target, false)
        else await c.setLookAt(...along(spec.outsideTarget, VIEW_DIRECTIONS.intro, fit.current), ...spec.outsideTarget, false)
      }
      await moveTo(target, !reduced.current)
      useShowroom.getState().finishIntro()
    }
    void run()
    // Runs once, after the car has mounted inside the same Suspense boundary.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Follow the store: outside, a feature close-up, or the cabin.
  useEffect(() => {
    if (!useShowroom.getState().introDone) return
    const next = resolveShot(spec, features, view, cameraFeature, fit.current, scale.current)
    const prev = current.current
    if (prev && prev.kind === next.kind && prev.target.join() === next.target.join() && prev.position.join() === next.position.join()) return
    void moveTo(next, !reduced.current)
     
  }, [view, cameraFeature, spec, features])

  // Reframe when the stage changes size (debounced).
  useEffect(() => {
    const el = stage
    let t = 0
    const ro = new ResizeObserver(() => {
      window.clearTimeout(t)
      t = window.setTimeout(() => {
        const c = controls.current
        measure()
        if (!c || moving.current || !current.current) return
        const { view: v, cameraFeature: a } = useShowroom.getState()
        const next = resolveShot(spec, features, v, a, fit.current, scale.current)
        current.current = next
        applyLimits(c, next.kind, next.distance, fit.current)
        if (next.kind !== 'inside') void c.dollyTo(next.distance, !reduced.current)
      }, RESIZE_DEBOUNCE_MS)
    })
    ro.observe(el)
    return () => {
      ro.disconnect()
      window.clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, spec, features])

  // On laptops, slide a flown-to feature left so the 360 px panel doesn't cover it.
  // A marker click never moves the camera.
  useEffect(() => {
    const c = controls.current
    const el = stage
    if (!c) return
    const animate = !reduced.current
    if (view !== 'outside' || cameraFeature === null || el.clientWidth < 1024) {
      void c.setFocalOffset(0, 0, 0, animate)
      return
    }
    const shot = resolveShot(spec, features, view, cameraFeature, fit.current, scale.current)
    const vFov = THREE.MathUtils.degToRad(VIEW_FOV.outside)
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * (el.clientWidth / el.clientHeight))
    const visibleWidth = 2 * shot.distance * Math.tan(hFov / 2)
    void c.setFocalOffset((PANEL_COVER_PX / 2 / el.clientWidth) * visibleWidth, 0, 0, animate)
  }, [cameraFeature, view, spec, features, stage])

  // Ease the lens toward the current view's field of view.
  useFrame((_, delta) => {
    const target = VIEW_FOV[view]
    if (Math.abs(camera.fov - target) < 0.01) return
    const k = reduced.current ? 1 : 1 - Math.exp(-3.5 * delta)
    camera.fov += (target - camera.fov) * k
    camera.updateProjectionMatrix()
  })

  // With the stage focused, the left and right arrow keys rotate by 15 degrees.
  useEffect(() => {
    const el = stage
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
      e.preventDefault()
      void controls.current?.rotate(e.key === 'ArrowLeft' ? KEY_STEP : -KEY_STEP, 0, !reduced.current)
    }
    el.addEventListener('keydown', onKey)
    return () => el.removeEventListener('keydown', onKey)
  }, [stage])

  return <CameraControls ref={controls} makeDefault domElement={stage} />
}
