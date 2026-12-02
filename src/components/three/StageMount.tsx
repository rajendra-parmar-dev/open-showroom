'use client'

import dynamic from 'next/dynamic'
import { useWebGL } from '@/hooks/useWebGL'

// three.js needs `window` and WebGL, so the canvas never renders on the server.
const StageCanvas = dynamic(() => import('./StageCanvas'), { ssr: false })

export function StageMount() {
  const webgl = useWebGL()
  return webgl ? <StageCanvas /> : null
}
