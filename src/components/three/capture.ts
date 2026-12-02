/**
 * "Save image": the DOM asks for a picture of the 3D view; the scene answers on
 * its next frame, right after it has drawn, while the WebGL drawing buffer is
 * still valid (no preserveDrawingBuffer needed).
 */
type Request = { resolve: (blob: Blob | null) => void; background: string }
let pending: Request | null = null

export function requestCapture(background: string): Promise<Blob | null> {
  return new Promise((resolve) => {
    pending = { resolve, background }
  })
}

export function takeCaptureRequest(): Request | null {
  const r = pending
  pending = null
  return r
}
