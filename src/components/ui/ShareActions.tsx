'use client'

import { useEffect, useState } from 'react'
import type { Car } from '@/data/cars'
import { requestCapture } from '../three/capture'
import { useShowroom } from '@/store/useShowroom'

/** Keeps the address bar in sync with the build, so any copied link reopens it. */
export function useBuildHash() {
  const paintId = useShowroom((s) => s.paintId)
  const sceneId = useShowroom((s) => s.sceneId)
  const loaded = useShowroom((s) => s.carId !== null)
  useEffect(() => {
    if (!loaded) return
    const hash = `#paint=${paintId}&scene=${sceneId}`
    if (window.location.hash !== hash) window.history.replaceState(window.history.state, '', hash)
  }, [paintId, sceneId, loaded])
}

/** Applies a shared build from the URL (#paint=…&scene=…). */
export function applyBuildFromHash() {
  const params = new URLSearchParams(window.location.hash.slice(1))
  const s = useShowroom.getState()
  const paint = params.get('paint')
  const scene = params.get('scene')
  if (paint) s.setPaint(paint)
  if (scene) s.setScene(scene)
}

/** Share this build (native share sheet on phones, copy link elsewhere) and save a picture of it. */
export function ShareActions({ car, className = '' }: { car: Car; className?: string }) {
  const [note, setNote] = useState('')

  useEffect(() => {
    if (!note) return
    const t = window.setTimeout(() => setNote(''), 2500)
    return () => window.clearTimeout(t)
  }, [note])

  const share = async () => {
    const url = window.location.href
    const title = `My ${car.name} · Open Showroom`
    try {
      if (navigator.share && window.matchMedia('(hover: none)').matches) {
        await navigator.share({ title, url })
        return
      }
      await navigator.clipboard.writeText(url)
      setNote('Link copied')
    } catch {
      setNote('Couldn’t share the link')
    }
  }

  const save = async () => {
    const { paintId, sceneId } = useShowroom.getState()
    const background = getComputedStyle(document.documentElement).getPropertyValue('--surface').trim() || '#D9DCDF'
    const blob = await requestCapture(background)
    if (!blob) return setNote('Couldn’t save the image')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `${car.slug}-${paintId}-${sceneId}.png`
    a.click()
    window.setTimeout(() => URL.revokeObjectURL(a.href), 2000)
    setNote('Image saved')
  }

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <button type="button" onClick={share} className="button-quiet min-h-11 rounded-button border border-fg/12 px-3 text-sm font-medium md:min-h-9">
        Share build
      </button>
      <button type="button" onClick={save} className="button-quiet min-h-11 rounded-button border border-fg/12 px-3 text-sm font-medium md:min-h-9">
        Save image
      </button>
      <span aria-live="polite" className="text-sm text-fg-muted">
        {note}
      </span>
    </div>
  )
}
