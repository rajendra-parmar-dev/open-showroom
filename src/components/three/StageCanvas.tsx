'use client'

import { PerformanceMonitor, View } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Component, type ReactNode, lazy, Suspense, useState } from 'react'
import * as THREE from 'three'
import { useStage } from '@/store/useStage'

// The performance readout is only downloaded in development, with ?perf in the URL.
const DevStats = lazy(() => import('./DevStats'))
const SHOW_PERF = process.env.NODE_ENV === 'development' && new URLSearchParams(window.location.search).has('perf')

class SceneErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: unknown) {
    console.error('[3D] scene crashed', error)
    useStage.getState().setSceneError('crashed')
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

/**
 * One WebGL canvas for the whole site, fixed behind the UI. Pages place drei
 * <View>s over DOM elements (a catalog card, the showroom stage) and each view
 * is drawn into that element's rectangle. Because the canvas lives in the root
 * layout it survives page navigation, so a card can grow into the showroom
 * without the 3D ever stopping.
 */
export default function StageCanvas() {
  // PerformanceMonitor lowers the pixel ratio when the frame rate drops.
  const [maxDpr, setMaxDpr] = useState(2)

  return (
    <div className="pointer-events-none fixed inset-0 z-10" aria-hidden>
      <Canvas
        eventSource={document.body}
        eventPrefix="client"
        dpr={[1, maxDpr]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.NeutralToneMapping,
          toneMappingExposure: 1,
        }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault()
            useStage.getState().setSceneError('context-lost')
          })
        }}
      >
        <PerformanceMonitor flipflops={3} onDecline={() => setMaxDpr(1)} onIncline={() => setMaxDpr(2)} onFallback={() => setMaxDpr(1)} />
        <SceneErrorBoundary>
          <View.Port />
        </SceneErrorBoundary>
        {SHOW_PERF && (
          <Suspense fallback={null}>
            <DevStats />
          </Suspense>
        )}
      </Canvas>
    </div>
  )
}
