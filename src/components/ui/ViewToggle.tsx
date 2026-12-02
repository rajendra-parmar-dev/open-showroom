'use client'

import { useShowroom, type View } from '@/store/useShowroom'

const OPTIONS: { view: View; label: string }[] = [
  { view: 'outside', label: 'Outside view' },
  { view: 'inside', label: 'Inside view' },
]

export function ViewToggle({ className = '' }: { className?: string }) {
  const current = useShowroom((s) => s.view)
  const setView = useShowroom((s) => s.setView)

  return (
    <div className={`flex w-fit gap-1 rounded-button border border-fg/12 bg-surface p-1 ${className}`} role="group" aria-label="Camera view">
      {OPTIONS.map(({ view, label }) => {
        const active = view === current
        return (
          <button
            key={view}
            type="button"
            aria-pressed={active}
            onClick={() => setView(view)}
            className={`min-h-11 rounded-[7px] px-4 text-sm font-medium transition-colors duration-200 md:min-h-9 ${
              active ? 'bg-fg text-surface' : 'button-quiet text-fg-muted'
            }`}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}
