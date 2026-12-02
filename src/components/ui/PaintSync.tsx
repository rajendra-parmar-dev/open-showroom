'use client'

import { useEffect } from 'react'
import { getPaint } from '@/data/paints'
import { useShowroom } from '@/store/useShowroom'

/** Mirrors the selected paint into CSS: --paint on <html> and a tone flag for contrast fixes. */
export function PaintSync() {
  const paintId = useShowroom((s) => s.paintId)
  useEffect(() => {
    const paint = getPaint(paintId)
    const root = document.documentElement
    root.style.setProperty('--paint', paint.hex)
    root.dataset.paintTone = paint.tone
  }, [paintId])
  return null
}
