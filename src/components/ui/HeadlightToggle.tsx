'use client'

import { useShowroom } from '@/store/useShowroom'

export function HeadlightToggle({ className = '' }: { className?: string }) {
  const on = useShowroom((s) => s.headlightsOn)
  const toggle = useShowroom((s) => s.toggleHeadlights)

  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={toggle}
      className={`button-quiet flex min-h-11 w-fit items-center gap-3 rounded-button px-2 text-base font-medium ${className}`}
    >
      Headlights
      <span aria-hidden className={`relative h-6 w-10 rounded-full border transition-colors duration-200 ${on ? 'border-fg bg-fg' : 'border-fg-muted bg-transparent'}`}>
        <span
          className={`absolute top-1/2 left-0.5 size-4 -translate-y-1/2 rounded-full transition-transform duration-200 ease-out ${
            on ? 'translate-x-4 bg-surface' : 'bg-fg-muted'
          }`}
        />
      </span>
      <span className="w-6 text-sm text-fg-muted" aria-hidden>
        {on ? 'on' : 'off'}
      </span>
    </button>
  )
}
