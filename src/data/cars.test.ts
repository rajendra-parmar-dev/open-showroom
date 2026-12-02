import { describe, expect, it } from 'vitest'
import { CARS, getCar, stepFeature } from './cars'
import { PAINTS } from './paints'

describe('car catalog', () => {
  it('has unique slugs and feature ids', () => {
    expect(new Set(CARS.map((c) => c.slug)).size).toBe(CARS.length)
    for (const car of CARS) expect(new Set(car.features.map((f) => f.id)).size).toBe(car.features.length)
  })

  it('only uses its own official colours', () => {
    const ids = new Set(PAINTS.map((p) => p.id))
    for (const car of CARS) {
      expect(ids.has(car.defaultPaintId)).toBe(true)
      expect(car.paintIds.length).toBeGreaterThan(1)
      for (const id of car.paintIds) expect(ids.has(id) && id.startsWith(`${car.slug}--`)).toBe(true)
    }
  })

  it('finds cars by slug', () => {
    expect(getCar('fortuner')?.name).toBe('Fortuner')
    expect(getCar('nope')).toBeUndefined()
  })
})

describe('stepFeature', () => {
  const features = getCar('fortuner')!.features
  it('starts at the first or last feature', () => {
    expect(stepFeature(features, null, 1)).toBe(features[0].id)
    expect(stepFeature(features, null, -1)).toBe(features.at(-1)!.id)
  })
  it('wraps at both ends', () => {
    expect(stepFeature(features, features.at(-1)!.id, 1)).toBe(features[0].id)
    expect(stepFeature(features, features[0].id, -1)).toBe(features.at(-1)!.id)
  })
})

describe('car geometry', () => {
  it.each(CARS.map((c) => [c.slug, c] as const))('%s cites the manufacturer for its specifications', (_slug, car) => {
    expect(car.officialSpecs?.source.href).toMatch(/^https:\/\//)
    expect(car.officialSpecs?.rows.length).toBeGreaterThan(3)
  })

})
