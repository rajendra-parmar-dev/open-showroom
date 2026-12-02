'use client'

import { useShowroom } from '@/store/useShowroom'

/** Opens and closes the doors (cars whose model has door rigs). */
export function DoorToggle({ className = '' }: { className?: string }) {
  const open = useShowroom((s) => s.doorsOpen)
  const toggle = useShowroom((s) => s.toggleDoors)
  return (
    <button type="button" role="switch" aria-checked={open} onClick={toggle} className={`button-quiet flex min-h-11 w-fit items-center gap-3 rounded-button px-2 text-base font-medium ${className}`}>
      Doors
      <span aria-hidden className={`relative h-6 w-10 rounded-full border transition-colors duration-200 ${open ? 'border-fg bg-fg' : 'border-fg-muted bg-transparent'}`}>
        <span className={`absolute top-1/2 left-0.5 size-4 -translate-y-1/2 rounded-full transition-transform duration-200 ease-out ${open ? 'translate-x-4 bg-surface' : 'bg-fg-muted'}`} />
      </span>
      <span className="w-10 text-sm text-fg-muted" aria-hidden>
        {open ? 'open' : 'closed'}
      </span>
    </button>
  )
}
