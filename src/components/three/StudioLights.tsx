'use client'

import { Environment, Lightformer, useEnvironment } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { GroundedSkybox } from 'three/examples/jsm/objects/GroundedSkybox.js'
import { getScene, type SceneDef, type SceneId } from '@/data/scenes'
import { usePrefersDark } from '@/hooks/useMediaQuery'

const INTRO_S = 1.2

/**
 * All light comes from the environment map: the Poly Haven studio HDR for soft
 * overall light, plus Lightformer strips rendered into the same map that paint
 * long highlight streaks along the body. With `fadeIn`, the lights fade up over
 * 1.2 s (ease-out) for the intro.
 */
export function StudioLights({
  fadeIn = false,
  night,
  scene = 'studio',
}: {
  fadeIn?: boolean
  /** Force the dark-studio look regardless of the device theme. */
  night?: boolean
  /** A photographed location instead of the studio. */
  scene?: SceneId
}) {
  const prefersDark = usePrefersDark()
  const dark = night ?? prefersDark
  const threeScene = useThree((s) => s.scene)
  const sceneId = scene
  const start = useRef<number | null>(null)
  const [done, setDone] = useState(!fadeIn)

  const base = dark ? 0.55 : 0.9
  const strips = dark ? 0.8 : 1

  useFrame((state) => {
    if (done) return
    if (start.current === null) start.current = state.clock.elapsedTime
    const t = Math.min((state.clock.elapsedTime - start.current) / INTRO_S, 1)
    threeScene.environmentIntensity = (getScene(sceneId).ground ? getScene(sceneId).intensity : base) * (1 - Math.pow(1 - t, 3))
    if (t === 1) setDone(true)
  })

  const location = getScene(scene)
  if (location.ground) return <LocationLights location={location} intensity={done ? location.intensity : 0} />

  return (
    <Environment
      // Re-render the cube map when the theme changes the strip intensities.
      key={dark ? 'night' : 'studio'}
      files="/hdri/studio-1k.hdr"
      environmentIntensity={done ? base : 0}
      resolution={256}
    >
      {/* Long strip above the car. */}
      <Lightformer form="rect" intensity={2.5 * strips} scale={[10, 1.5, 1]} position={[0, 5, 0]} rotation={[Math.PI / 2, 0, 0]} />
      {/* Strips either side, at roughly shoulder height. */}
      <Lightformer form="rect" intensity={1.5 * strips} scale={[8, 0.6, 1]} position={[-5, 1.6, 0]} rotation={[0, Math.PI / 2, 0]} />
      <Lightformer form="rect" intensity={1.5 * strips} scale={[8, 0.6, 1]} position={[5, 1.6, 0]} rotation={[0, -Math.PI / 2, 0]} />
      {/* Soft fill from the front. */}
      <Lightformer form="rect" intensity={0.8 * strips} scale={[4, 2, 1]} position={[0, 1.5, -6]} rotation={[0, 0, 0]} />
    </Environment>
  )
}

/**
 * A photographed location: the photo lights the car and, through three.js's
 * GroundedSkybox, becomes a backdrop whose lower half is projected onto a
 * ground at y = 0, so the car stands in the scene.
 */
function LocationLights({ location, intensity }: { location: SceneDef; intensity: number }) {
  const texture = useEnvironment({ files: location.file })
  const { height, radius } = location.ground!
  const skybox = useMemo(() => {
    const sky = new GroundedSkybox(texture, height, radius, 96)
    sky.position.y = height - 0.01
    return sky
  }, [texture, height, radius])
  useEffect(() => () => skybox.geometry.dispose(), [skybox])

  return (
    <>
      <Environment map={texture} environmentIntensity={intensity} />
      <primitive object={skybox} />
    </>
  )
}
