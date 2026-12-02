'use client'

import { useSyncExternalStore } from 'react'

let support: boolean | null = null
function detect() {
  if (support === null) {
    try {
      const canvas = document.createElement('canvas')
      support = !!(canvas.getContext('webgl2') ?? canvas.getContext('webgl'))
    } catch {
      support = false
    }
  }
  return support
}
const subscribe = () => () => {}

/** null on the server and during hydration, then whether WebGL is available. */
export function useWebGL(): boolean | null {
  return useSyncExternalStore(subscribe, detect, () => null)
}
