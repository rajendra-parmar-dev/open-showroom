'use client'

import { useEffect, useState } from 'react'
import { getPaint } from '@/data/paints'
import { getScene } from '@/data/scenes'
import { useShowroom } from '@/store/useShowroom'

/** A polite live region: "Paint: Ember Red", "Inside view", "Headlights on". */
export function Announcer() {
  const [message, setMessage] = useState('')

  useEffect(
    () =>
      useShowroom.subscribe((s, prev) => {
        if (s.paintId !== prev.paintId) setMessage(`Paint: ${getPaint(s.paintId).name}`)
        else if (s.view !== prev.view) setMessage(s.view === 'inside' ? 'Inside view' : 'Outside view')
        else if (s.headlightsOn !== prev.headlightsOn) setMessage(s.headlightsOn ? 'Headlights on' : 'Headlights off')
        else if (s.doorsOpen !== prev.doorsOpen) setMessage(s.doorsOpen ? 'Doors open' : 'Doors closed')
        else if (s.sceneId !== prev.sceneId) setMessage(`Scene: ${getScene(s.sceneId).label}`)
      }),
    [],
  )

  return (
    <p className="sr-only" aria-live="polite" role="status">
      {message}
    </p>
  )
}
