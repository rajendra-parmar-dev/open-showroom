'use client'

import { useGLTF } from '@react-three/drei'
import { type ThreeEvent, useFrame } from '@react-three/fiber'
import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { Car, GltfModel } from '@/data/cars'
import { getPaint } from '@/data/paints'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import type { CarSpec } from '@/lib/carSpec'
import { useShowroom } from '@/store/useShowroom'
import { ProceduralCar } from './ProceduralCar'

const HEADLIGHT_ON = 2.5
const HEADLIGHT_RAMP_S = 0.2
const PROCEDURAL_PARTS = { paint: ['paint'], glass: ['glass'], headlight: ['headlight'], interior: ['interior', 'interior_soft', 'interior_screen', 'interior_carpet'] }
const PICK_ENABLED =
  process.env.NODE_ENV === 'development' && typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('pick')

/** A loaded GLB, turned to face -Z, scaled to the design length, centred and resting on y = 0. */
function GltfCar({ model, length }: { model: GltfModel; length: number }) {
  const { scene } = useGLTF(model.url, model.dracoPath)
  const transform = useMemo(() => {
    scene.rotation.y = model.rotationY
    scene.updateMatrixWorld(true)
    const box = new THREE.Box3().setFromObject(scene)
    const size = box.getSize(new THREE.Vector3())
    const longest = Math.max(size.x, size.z)
    const scale = Math.abs(longest - length) / length > 0.1 ? length / longest : 1
    const center = box.getCenter(new THREE.Vector3())
    return { scale, position: new THREE.Vector3(-center.x * scale, -box.min.y * scale, -center.z * scale) }
  }, [scene, model.rotationY, length])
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
  const targetColor = useMemo(() => new THREE.Color(), [])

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
      const swap = (mat: THREE.Material) => {
        if (PICK_ENABLED) report.push({ mesh: mesh.name, material: mat.name, type: mat.type })
        if (is(mat, 'paint') || mat === paintMaterial) {
          const original = mat as THREE.MeshStandardMaterial
          if (original.normalMap && !paintMaterial.normalMap) paintMaterial.normalMap = original.normalMap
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
        if (is(mat, 'glass')) mat.depthWrite = false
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
  }, [paintMaterial, car, parts, mode, lightsOn])

  useEffect(() => () => paintMaterial.dispose(), [paintMaterial])

  useFrame((_, delta) => {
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
      {car.gltf ? <GltfCar model={car.gltf} length={car.design.length} /> : <ProceduralCar spec={spec} />}
    </group>
  )
})
