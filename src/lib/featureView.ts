import type { Feature } from '@/data/cars'
import type { CarSpec } from './carSpec'
import type { View } from '@/store/useShowroom'

/** Features whose camera shot is in the cabin switch to the inside view. */
export function featureView(spec: CarSpec, feature: Feature): View {
  return spec.anchors[feature.anchor].shot.kind === 'inside' ? 'inside' : 'outside'
}
