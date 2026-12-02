'use client'

import { useCallback, useMemo } from 'react'
import { type Car, stepFeature } from '@/data/cars'
import type { CarSpec } from '@/lib/carSpec'
import { featureView } from '@/lib/featureView'
import { useShowroom } from '@/store/useShowroom'

/** Select, step through and close the car's features. */
export function useFeatureNav(car: Car, spec: CarSpec) {
  const activeId = useShowroom((s) => s.activeHotspot)
  const selectFeature = useShowroom((s) => s.selectFeature)
  const index = car.features.findIndex((f) => f.id === activeId)
  const active = index === -1 ? null : car.features[index]

  const select = useCallback(
    (id: string) => {
      const f = car.features.find((x) => x.id === id)
      if (f) selectFeature(f.id, featureView(spec, f), { lightsOn: f.lightsOn, doorsOpen: f.doorsOpen })
    },
    [car, spec, selectFeature],
  )
  const step = useCallback(
    (direction: 1 | -1) => {
      const id = stepFeature(car.features, useShowroom.getState().activeHotspot, direction)
      if (id) select(id)
    },
    [car, select],
  )
  const close = useShowroom((s) => s.closeFeature)
  /** A marker click: show the details, leave the camera where it is. */
  const open = useShowroom((s) => s.openHotspot)

  return useMemo(() => ({ active, index, count: car.features.length, select, open, step, close }), [active, index, car.features.length, select, open, step, close])
}
