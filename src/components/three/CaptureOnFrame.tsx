'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { takeCaptureRequest } from './capture'

/** Copies the stage's rectangle of the shared canvas into a PNG when asked. Runs after the views have drawn. */
export function CaptureOnFrame({ stage }: { stage: HTMLElement }) {
  const gl = useThree((s) => s.gl)
  useFrame(() => {
    const req = takeCaptureRequest()
    if (!req) return
    const source = gl.domElement
    const rect = stage.getBoundingClientRect()
    const canvasRect = source.getBoundingClientRect()
    const sx = source.width / canvasRect.width
    const sy = source.height / canvasRect.height
    const out = document.createElement('canvas')
    out.width = Math.round(rect.width * sx)
    out.height = Math.round(rect.height * sy)
    const ctx = out.getContext('2d')
    if (!ctx) return req.resolve(null)
    ctx.fillStyle = req.background
    ctx.fillRect(0, 0, out.width, out.height)
    ctx.drawImage(source, (rect.left - canvasRect.left) * sx, (rect.top - canvasRect.top) * sy, out.width, out.height, 0, 0, out.width, out.height)
    out.toBlob((blob) => req.resolve(blob), 'image/png')
  }, 100)
  return null
}
