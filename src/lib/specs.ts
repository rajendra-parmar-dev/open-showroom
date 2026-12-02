import type { Car } from '@/data/cars'
import { BEVEL, buildCarSpec } from './carSpec'

export type SpecRow = { label: string; value: string }

const m = (n: number) => `${n.toFixed(2)} m`
const mm = (n: number) => `${Math.round(n * 1000)} mm`
const inches = (metres: number) => `${Math.round(metres / 0.0254)}-inch`

/**
 * A car's specification, measured from its 3D model (the numbers the scene is
 * built from), so nothing on the page is invented.
 */
export function carSpecs(car: Car): SpecRow[] {
  if (car.measuredSpecs) return car.measuredSpecs
  const d = car.design
  const spec = buildCarSpec(d, car.layout)
  return [
    { label: 'Body style', value: car.bodyStyle },
    { label: 'Length', value: m(spec.dims.length) },
    { label: 'Width', value: m(spec.dims.width) },
    { label: 'Height', value: m(spec.dims.height) },
    { label: 'Wheelbase', value: m(d.rearAxleZ - d.frontAxleZ) },
    { label: 'Ground clearance', value: mm(d.rideHeight - BEVEL) },
    { label: 'Wheels', value: `${inches(d.wheelRadius * 2 * 0.685)} rims` },
    { label: 'Seats', value: spec.rearSeats ? '5' : '2' },
    { label: 'Colours', value: String(car.paintIds.length) },
    { label: 'Features to tour', value: String(car.features.length) },
  ]
}

export function carSpec(car: Car, label: string) {
  return carSpecs(car).find((r) => r.label === label)?.value ?? ''
}
