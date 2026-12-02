'use client'

import { useGLTF } from '@react-three/drei'
import { type ThreeEvent, useFrame } from '@react-three/fiber'
import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { Car, GltfModel } from '@/data/cars'
import { getPaint } from '@/data/paints'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import type { CarSpec } from '@/lib/carSpec'
import { useShowroom } from '@/store/useShowroom'
import { LampGlow } from './LampGlow'
import { ProceduralCar } from './ProceduralCar'

const HEADLIGHT_ON = 2.5

/** Standard materials for models that ship without real ones (plan values). */
const RESTYLE = {
  chrome: new THREE.MeshStandardMaterial({ name: 'restyle_chrome', color: '#FFFFFF', roughness: 0.08, metalness: 1 }),
  trim: new THREE.MeshStandardMaterial({ name: 'restyle_trim', color: '#15171A', roughness: 0.6, metalness: 0 }),
  tyre: new THREE.MeshStandardMaterial({ name: 'restyle_tyre', color: '#1A1A1A', roughness: 0.9, metalness: 0 }),
  interior: new THREE.MeshStandardMaterial({ name: 'restyle_interior', color: '#2A2D31', roughness: 0.85, metalness: 0, envMapIntensity: 0.4 }),
}
const HEADLIGHT_RAMP_S = 0.2
const PROCEDURAL_PARTS = { paint: ['paint'], glass: ['glass'], headlight: ['headlight'], interior: ['interior', 'interior_soft', 'interior_screen', 'interior_carpet'] }
const PICK_ENABLED =
  process.env.NODE_ENV === 'development' && typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('pick')

/**
 * Wraps each door's nodes in a pivot on its hinge line, keeping their world
 * position (Object3D.attach), so the door can swing by rotating the pivot.
 */
function rigDoors(scene: THREE.Object3D, doors: GltfModel['doors']) {
  const pivots: { pivot: THREE.Object3D; angle: number }[] = []
  for (const door of doors ?? []) {
    const parts: THREE.Object3D[] = []
    scene.traverse((o) => {
      if (door.match.test(o.name) && !(o.parent && door.match.test(o.parent.name))) parts.push(o)
    })
    if (parts.length === 0) continue
    const pivot = new THREE.Group()
    pivot.name = `door_pivot_${door.hinge.join('_')}`
    pivot.position.set(door.hinge[0], 0, door.hinge[1])
    scene.add(pivot)
    scene.updateMatrixWorld(true)
    for (const part of parts) pivot.attach(part)
    pivots.push({ pivot, angle: door.angle })
  }
  return pivots
}

/** A loaded GLB, turned to face -Z, scaled to the design length, centred and resting on y = 0. */
function GltfCar({ model, length, onDoors }: { model: GltfModel; length: number; onDoors: (pivots: ReturnType<typeof rigDoors>) => void }) {
  const { scene: original } = useGLTF(model.url, model.dracoPath)
  // Each view needs its own node tree (an object can live in one scene only); geometry and textures stay shared.
  const scene = useMemo(() => original.clone(true), [original])
  // Rig the doors before measuring (the pivots don't change the bounds while closed).
  const doors = useMemo(() => {
    const existing = scene.userData.doorPivots as ReturnType<typeof rigDoors> | undefined
    if (existing) return existing
    const pivots = rigDoors(scene, model.doors)
    scene.userData.doorPivots = pivots
    return pivots
  }, [scene, model.doors])
  useLayoutEffect(() => onDoors(doors), [doors, onDoors])
  const transform = useMemo(() => {
    // Stand a Z-up export upright first, then turn it (Euler order YXZ applies X before Y).
    scene.rotation.set(model.rotationX ?? 0, model.rotationY, 0, 'YXZ')
    // Hide ground discs, plates and logos before measuring, so they don't skew the size.
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (!mesh.isMesh) return
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      if (model.hiddenMeshPattern.test(mesh.name) || mats.some((m) => model.hiddenMaterials?.includes(m.name))) mesh.visible = false
    })
    scene.updateMatrixWorld(true)
    const box = new THREE.Box3()
    scene.traverseVisible((o) => {
      if ((o as THREE.Mesh).isMesh) box.expandByObject(o)
    })
    const size = box.getSize(new THREE.Vector3())
    const longest = Math.max(size.x, size.z)
    const scale = Math.abs(longest - length) / length > 0.1 ? length / longest : 1
    const center = box.getCenter(new THREE.Vector3())
    return { scale, position: new THREE.Vector3(-center.x * scale, -box.min.y * scale, -center.z * scale) }
  }, [scene, model.rotationX, model.rotationY, model.hiddenMeshPattern, model.hiddenMaterials, length])
  return (
    <group position={transform.position} scale={transform.scale}>
      <primitive object={scene} />
    </group>
  )
}

type Props = {
  car: Car
  spec: CarSpec
  /** 'showroom' follows the store; 'static' shows the car's default paint. */
  mode: 'showroom' | 'static'
  /** Static views only: show the headlights on. */
  lightsOn?: boolean
}

/**
 * The car plus what makes it a configurator: one clear-coat paint material that
 * eases toward the selected paint, and headlights whose glow follows the store.
 */
export const CarModel = forwardRef<THREE.Group, Props>(function CarModel({ car, spec, mode, lightsOn = false }, forwardedRef) {
  const group = useRef<THREE.Group>(null!)
  useImperativeHandle(forwardedRef, () => group.current)
  const reducedMotion = usePrefersReducedMotion()
  const parts = car.gltf?.materials ?? PROCEDURAL_PARTS

  // Created once per car. A new material on every render would recompile shaders.
  const paintMaterial = useMemo(() => {
    const p = getPaint(mode === 'showroom' ? useShowroom.getState().paintId : car.defaultPaintId)
    return new THREE.MeshPhysicalMaterial({
      name: 'showroom_paint',
      color: p.hex,
      metalness: p.metalness,
      roughness: p.roughness,
      clearcoat: p.clearcoat,
      clearcoatRoughness: p.clearcoatRoughness,
    })
  }, [car.defaultPaintId, mode])
  const headlights = useRef<THREE.MeshStandardMaterial[]>([])
  const doorPivots = useRef<{ pivot: THREE.Object3D; angle: number }[]>([])
  const doorOpen = useRef(0)
  const targetColor = useMemo(() => new THREE.Color(), [])
  const hiddenMaterials = car.gltf?.hiddenMaterials

  // Walk the scene graph once: swap the body paint, give this instance its own
  // headlight material, keep glass from hiding glass, calm the interior, hide badges.
  useLayoutEffect(() => {
    const found: THREE.MeshStandardMaterial[] = []
    const cloned = new Map<THREE.Material, THREE.Material>()
    const is = (mat: THREE.Material, part: keyof typeof PROCEDURAL_PARTS) => parts[part]?.includes(mat.name) ?? false
    const report: { mesh: string; material: string; type: string }[] = []
    group.current.traverse((obj) => {
      const mesh = obj as THREE.Mesh
      if (!mesh.isMesh) return
      if (car.gltf?.hiddenMeshPattern.test(mesh.name)) {
        mesh.visible = false
        return
      }
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      if (hiddenMaterials && materials.some((m) => hiddenMaterials.includes(m.name))) {
        mesh.visible = false
        return
      }
      const swap = (mat: THREE.Material) => {
        if (PICK_ENABLED) report.push({ mesh: mesh.name, material: mat.name, type: mat.type })
        const restyle = car.gltf?.restyle
        if (restyle) {
          for (const kind of Object.keys(RESTYLE) as (keyof typeof RESTYLE)[]) if (restyle[kind]?.includes(mat.name)) return RESTYLE[kind]
        }
        if (is(mat, 'paint') || mat === paintMaterial) {
          const original = mat as THREE.MeshStandardMaterial
          if (original.normalMap && !paintMaterial.normalMap) {
            // Keep the flake normal map, but subtle: at full strength it reads as grain.
            paintMaterial.normalMap = original.normalMap
            paintMaterial.normalScale.set(0.18, 0.18)
            paintMaterial.clearcoatNormalScale.set(0, 0)
          }
          return paintMaterial
        }
        if (is(mat, 'headlight')) {
          let m = cloned.get(mat) as THREE.MeshStandardMaterial | undefined
          if (!m) {
            m = (mat as THREE.MeshStandardMaterial).clone()
            m.emissive = new THREE.Color('#FFF3DC')
            m.emissiveIntensity = mode === 'static' && lightsOn ? HEADLIGHT_ON : 0
            cloned.set(mat, m)
            found.push(m)
          }
          return m
        }
        if (is(mat, 'glass')) {
          // Real transmission renders the scene twice; tinted transparency looks close and costs nothing.
          const g = mat as THREE.MeshPhysicalMaterial
          if (g.transmission > 0) {
            g.transmission = 0
            g.transparent = true
            g.opacity = 0.32
            g.color.set('#0E1418')
            g.roughness = Math.min(g.roughness, 0.05)
          }
          g.depthWrite = false
        }
        if (is(mat, 'interior')) (mat as THREE.MeshStandardMaterial).envMapIntensity = 0.4
        return mat
      }
      mesh.material = Array.isArray(mesh.material) ? mesh.material.map(swap) : swap(mesh.material)
    })
    headlights.current = found
    if (PICK_ENABLED && mode === 'showroom') {
      console.table(report)
      const box = new THREE.Box3().setFromObject(group.current)
      console.info('[car] size (m):', box.getSize(new THREE.Vector3()).toArray(), 'min y:', box.min.y)
    }
    return () => found.forEach((m) => m.dispose())
  }, [paintMaterial, car, parts, mode, lightsOn, hiddenMaterials])

  useEffect(() => () => paintMaterial.dispose(), [paintMaterial])

  useFrame((_, delta) => {
    // Doors: ease toward open or closed (about 0.8 s), instant with reduced motion.
    if (doorPivots.current.length) {
      const target = mode === 'showroom' && useShowroom.getState().doorsOpen ? 1 : 0
      if (doorOpen.current !== target) {
        const k = reducedMotion ? 1 : 1 - Math.exp(-5 * delta)
        doorOpen.current += (target - doorOpen.current) * k
        if (Math.abs(target - doorOpen.current) < 0.001) doorOpen.current = target
        const t = doorOpen.current
        const eased = t * t * (3 - 2 * t)
        for (const d of doorPivots.current) d.pivot.rotation.y = d.angle * eased
      }
    }
    if (mode === 'static') return
    const { paintId, headlightsOn } = useShowroom.getState()
    const paint = getPaint(paintId)

    // About 95% of the way to the new paint after 0.5 s; instant with reduced motion.
    const k = reducedMotion ? 1 : 1 - Math.exp(-6 * delta)
    const ease = (from: number, to: number) => from + (to - from) * k
    targetColor.set(paint.hex)
    paintMaterial.color.lerp(targetColor, k)
    paintMaterial.metalness = ease(paintMaterial.metalness, paint.metalness)
    paintMaterial.roughness = ease(paintMaterial.roughness, paint.roughness)
    // Clear coat never reaches 0 in the paint table, so the shader never recompiles mid-blend.
    paintMaterial.clearcoat = ease(paintMaterial.clearcoat, paint.clearcoat)
    paintMaterial.clearcoatRoughness = ease(paintMaterial.clearcoatRoughness, paint.clearcoatRoughness)

    // Headlights: linear 0.2 s ramp.
    const target = headlightsOn ? HEADLIGHT_ON : 0
    const step = (HEADLIGHT_ON / HEADLIGHT_RAMP_S) * delta
    for (const m of headlights.current) {
      const d = target - m.emissiveIntensity
      m.emissiveIntensity = Math.abs(d) <= step ? target : m.emissiveIntensity + Math.sign(d) * step
    }
  })

  const setDoors = useCallback((pivots: { pivot: THREE.Object3D; angle: number }[]) => {
    doorPivots.current = pivots
  }, [])

  const onPick =
    PICK_ENABLED && mode === 'showroom'
      ? (e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation()
          const p = e.point.toArray().map((n) => Number(n.toFixed(3)))
          console.info(`[pick] ${e.object.name}: [${p.join(', ')}]`)
        }
      : undefined

  return (
    <group ref={group} onPointerDown={onPick}>
      {car.gltf ? <GltfCar model={car.gltf} length={car.design.length} onDoors={setDoors} /> : <ProceduralCar spec={spec} />}
      {/* Lamp materials alone barely show when lit, and many models have none: add a visible glow and beams. */}
      {car.gltf && <LampGlow car={group} spec={spec} mode={mode} lightsOn={lightsOn} />}
    </group>
  )
})
