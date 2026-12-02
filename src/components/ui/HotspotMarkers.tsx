'use client'

import type { Car } from '@/data/cars'
import type { CarSpec } from '@/lib/carSpec'
import { registerMarker } from '../three/markers'
import { useShowroom } from '@/store/useShowroom'
import { useFeatureNav } from './useFeatureNav'

/**
 * Amber ring buttons for features that have a point on the outside of the car.
 * They are ordinary DOM buttons (after the controls in Tab order); HotspotTracker
 * moves them onto the car and hides them when the car is in the way.
 */
export function HotspotMarkers({ car, spec }: { car: Car; spec: CarSpec }) {
  const activeId = useShowroom((s) => s.activeHotspot)
  const nav = useFeatureNav(car, spec)

  return (
    <div className="stage-box pointer-events-none z-30 overflow-hidden" aria-label="Feature markers" role="group">
      {car.features
        .filter((f) => spec.anchors[f.anchor].marker)
        .map((f) => {
          const active = f.id === activeId
          return (
            <button
              key={f.id}
              ref={registerMarker(f.id)}
              type="button"
              className="hotspot pointer-events-auto"
              data-hotspot-id={f.id}
              data-hidden="true"
              tabIndex={-1}
              aria-label={f.title}
              aria-expanded={active}
              aria-controls="feature-panel"
              onClick={() => (active ? nav.close() : nav.open(f.id))}
            />
          )
        })}
    </div>
  )
}
