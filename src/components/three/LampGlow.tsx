'use client'

import { useFrame } from '@react-three/fiber'
import { type RefObject, useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { CarSpec } from '@/lib/carSpec'
import { useShowroom } from '@/store/useShowroom'

const RAMP_S = 0.2

/** A soft lamp glow: bright warm-white core fading to nothing at the edge. */
function glowTexture() {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.25, 'rgba(255,248,232,0.95)')
  g.addColorStop(0.55, 'rgba(255,236,200,0.35)')
  g.addColorStop(1, 'rgba(255,230,190,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

/** Visible only if it and every parent up to the car are visible (hidden parts still take ray hits). */
function isShown(obj: THREE.Object3D, root: THREE.Object3D) {
  for (let o: THREE.Object3D | null = obj; o && o !== root; o = o.parent) if (!o.visible) return false
  return true
}

/**
 * Headlamp glow for models whose lamps aren't a separate material. A ray from
 * in front of the car, at headlamp height and spacing, finds the real front
 * surface; a soft lamp glow is placed on it, facing out.
 *
 * Placed on the first frame rather than in a layout effect: React attaches the
 * parent car group's ref only after its children's effects have run, so the
 * car isn't reachable from an effect here on first mount.
 */
export function LampGlow({
  car,
  spec,
  mode,
  lightsOn = false,
}: {
  car: RefObject<THREE.Group | null>
  spec: CarSpec
  mode: 'showroom' | 'static'
  /** Static views only: lights on. */
  lightsOn?: boolean
}) {
  const group = useRef<THREE.Group>(null)
  const placed = useRef(false)
  const level = useRef(0)
  const { core, halo, pool, coreGeo, haloGeo, poolGeo } = useMemo(() => {
    const map = glowTexture()
    const make = (color: string) =>
      new THREE.MeshBasicMaterial({ map, color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, toneMapped: false, depthWrite: false, side: THREE.DoubleSide })
    const w = spec.design.width
    return {
      // The lamp itself: wider than tall, like a headlamp unit.
      core: make('#FFFFFF'),
      coreGeo: new THREE.PlaneGeometry(w * 0.2, w * 0.1),
      // A soft halo around it, as a camera sees a bright lamp.
      halo: make('#FFF1DA'),
      haloGeo: new THREE.PlaneGeometry(w * 0.5, w * 0.34),
      // The beams' pools of light on the floor ahead.
      pool: make('#FFF4E2'),
      poolGeo: new THREE.PlaneGeometry(w * 0.75, w * 2.2),
    }
  }, [spec])

  useEffect(
    () => () => {
      core.map?.dispose()
      for (const m of [core, halo, pool]) m.dispose()
      for (const g of [coreGeo, haloGeo, poolGeo]) g.dispose()
    },
    [core, halo, pool, coreGeo, haloGeo, poolGeo],
  )

  useFrame((_, delta) => {
    const root = car.current
    const g = group.current
    if (!placed.current && root && g && root.children.length > 0) {
      placed.current = true
      root.updateWorldMatrix(true, true)
      const raycaster = new THREE.Raycaster()
      const inverse = root.matrixWorld.clone().invert()
      g.clear()
      for (const side of [-1, 1]) {
        // Start a metre in front of the nose (local -Z), aim backwards (+Z).
        const origin = new THREE.Vector3(side * spec.headlampX, spec.headlampY, -spec.half - 1).applyMatrix4(root.matrixWorld)
        const dir = new THREE.Vector3(0, 0, 1).transformDirection(root.matrixWorld)
        raycaster.set(origin, dir)
        const hit = raycaster.intersectObject(root, true).find((h) => h.object.parent !== g && isShown(h.object, root))
        // No surface found: put the lamp at the nose anyway, so the switch always shows something.
        const local = hit ? hit.point.clone().applyMatrix4(inverse) : new THREE.Vector3(side * spec.headlampX, spec.headlampY, -spec.half)
        // Face straight forward (the planes face +Z; the nose is -Z), a hair in front of the surface.
        const at = local.clone().add(new THREE.Vector3(0, 0, -0.02))
        for (const [geo, mat, dz] of [[haloGeo, halo, -0.01], [coreGeo, core, 0]] as const) {
          const m = new THREE.Mesh(geo, mat)
          m.position.copy(at).add(new THREE.Vector3(0, 0, dz))
          m.rotation.y = Math.PI
          m.renderOrder = 10
          g.add(m)
        }
        // Pool of light on the floor, starting just ahead of the bumper.
        const p = new THREE.Mesh(poolGeo, pool)
        p.position.set(side * spec.headlampX * 0.9, 0.006, -spec.half - spec.design.width * 1.15)
        p.rotation.x = -Math.PI / 2
        p.renderOrder = 9
        g.add(p)
      }
    }

    const on = mode === 'showroom' ? useShowroom.getState().headlightsOn : lightsOn
    const target = on ? 1 : 0
    if (level.current === target) return
    const step = delta / RAMP_S
    level.current = Math.abs(target - level.current) <= step ? target : level.current + Math.sign(target - level.current) * step
    core.opacity = level.current
    halo.opacity = level.current * 0.55
    pool.opacity = level.current * 0.3
  })

  return <group ref={group} />
}
