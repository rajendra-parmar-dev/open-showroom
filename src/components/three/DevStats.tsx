'use client'

import { Html, StatsGl } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'

/**
 * Development-only performance readout (replaces r3f-perf, which still targets
 * React Three Fiber 8). StatsGl shows fps and CPU/GPU frame time; the line
 * below reads draw calls, triangles and GPU resources from renderer.info.
 */
export default function DevStats() {
  const gl = useThree((s) => s.gl)
  const line = useRef<HTMLPreElement>(null)
  const last = useRef(0)

  useFrame((state) => {
    if (!line.current || state.clock.elapsedTime - last.current < 0.5) return
    last.current = state.clock.elapsedTime
    const { render, memory } = gl.info
    line.current.textContent = `calls ${render.calls}  tris ${render.triangles.toLocaleString()}  geo ${memory.geometries}  tex ${memory.textures}  dpr ${gl.getPixelRatio().toFixed(2)}`
  })

  return (
    <>
      <StatsGl className="dev-stats" />
      <Html fullscreen zIndexRange={[50, 50]} style={{ pointerEvents: 'none' }}>
        <pre ref={line} className="absolute top-14 left-4 rounded bg-black/70 px-2 py-1 text-[11px] leading-tight text-white" />
      </Html>
    </>
  )
}
