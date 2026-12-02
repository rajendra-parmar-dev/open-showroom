import { describe, expect, it } from 'vitest'
import { buildCarSpec } from '@/lib/carSpec'
import { CARS, getCar, stepFeature } from './cars'
import { PAINTS } from './paints'

describe('car catalog', () => {
  it('has unique slugs and feature ids', () => {
    expect(new Set(CARS.map((c) => c.slug)).size).toBe(CARS.length)
    for (const car of CARS) expect(new Set(car.features.map((f) => f.id)).size).toBe(car.features.length)
  })

  it('only uses paints that exist', () => {
    const ids = new Set(PAINTS.map((p) => p.id))
    for (const car of CARS) {
      expect(ids.has(car.defaultPaintId)).toBe(true)
      for (const id of car.paintIds) expect(ids.has(id)).toBe(true)
    }
  })

  it('finds cars by slug', () => {
    expect(getCar('lumo')?.name).toBe('Lumo')
    expect(getCar('nope')).toBeUndefined()
  })
})

describe('stepFeature', () => {
  const features = getCar('lumo')!.features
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
  it.each(CARS.filter((c) => c.gltf).map((c) => [c.slug, c] as const))('%s (a real model) has a measured driver eye and a credit', (_slug, car) => {
    expect(car.layout?.eye).toBeDefined()
    expect(car.credit?.license).toBeTruthy()
  })

  it.each(CARS.filter((c) => !c.gltf).map((c) => [c.slug, c] as const))('%s is buildable and self-consistent', (_slug, car) => {
    const s = buildCarSpec(car.design, car.layout)
    // The cabin opens between the firewall and the rear bulkhead, above the floor.
    expect(s.firewall).toBeLessThan(s.deckStep)
    expect(s.deckStep).toBeLessThan(s.bulkhead)
    expect(s.floor).toBeLessThan(s.deck)
    // Tyres sit inside the body and touch the ground.
    expect(car.design.track + car.design.tyreWidth / 2).toBeLessThanOrEqual(car.design.width / 2)
    expect(s.axleY - car.design.wheelRadius).toBe(0)
    // The driver's eye is inside the cabin, under the roof.
    expect(s.eye[1]).toBeGreaterThan(s.floorTop)
    expect(s.eye[1]).toBeLessThan(s.glassTopAt(s.eye[2]))
    // Every feature has a camera shot.
    for (const f of car.features) expect(s.anchors[f.anchor].shot).toBeDefined()
  })
})
