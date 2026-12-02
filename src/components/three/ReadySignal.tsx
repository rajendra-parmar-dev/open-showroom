'use client'

import { useEffect } from 'react'
import { useStage } from '@/store/useStage'

/** Placed last inside a Suspense boundary: mounts only once everything above it has loaded. */
export function ReadySignal({ id }: { id: string }) {
  useEffect(() => {
    useStage.getState().setReady(id, true)
    return () => useStage.getState().setReady(id, false)
  }, [id])
  return null
}
