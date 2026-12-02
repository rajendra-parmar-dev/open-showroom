'use client'

import { SCENES } from '@/data/scenes'
import { useShowroom } from '@/store/useShowroom'

/** Studio or a real location: sunset, city street, warehouse. */
export function ScenePicker({ className = '' }: { className?: string }) {
  const current = useShowroom((s) => s.sceneId)
  const setScene = useShowroom((s) => s.setScene)

  return (
    <div className={`flex w-fit gap-1 rounded-button border border-fg/12 bg-surface p-1 ${className}`} role="group" aria-label="Scene">
      {SCENES.map((scene) => {
        const active = scene.id === current
        return (
          <button
            key={scene.id}
            type="button"
            aria-pressed={active}
            onClick={() => setScene(scene.id)}
            className={`min-h-11 rounded-[7px] px-3 text-sm font-medium transition-colors duration-200 md:min-h-9 ${active ? 'bg-fg text-surface' : 'button-quiet text-fg-muted'}`}
          >
            {scene.label}
          </button>
        )
      })}
    </div>
  )
}
