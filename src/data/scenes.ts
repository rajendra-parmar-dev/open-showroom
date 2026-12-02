/**
 * Lighting environments for the showroom. The studio is lit by an HDR plus
 * light strips on a transparent canvas (the page's studio wall shows behind the
 * car). The others project a real photographed location onto the ground, so
 * the car stands in it. All HDRIs are Poly Haven, CC0.
 */
export type SceneId = 'studio' | 'sunset' | 'city' | 'warehouse'

export type SceneDef = {
  id: SceneId
  label: string
  file: string
  /** Projected ground: height the photo was taken from and the dome radius, in metres. */
  ground?: { height: number; radius: number }
  intensity: number
}

export const SCENES: SceneDef[] = [
  { id: 'studio', label: 'Studio', file: '/hdri/studio-1k.hdr', intensity: 0.9 },
  { id: 'sunset', label: 'Sunset', file: '/hdri/venice_sunset_1k.hdr', ground: { height: 1.8, radius: 45 }, intensity: 1 },
  { id: 'city', label: 'City', file: '/hdri/potsdamer_platz_1k.hdr', ground: { height: 1.8, radius: 45 }, intensity: 1 },
  { id: 'warehouse', label: 'Warehouse', file: '/hdri/empty_warehouse_01_1k.hdr', ground: { height: 1.8, radius: 30 }, intensity: 1.1 },
]

export const DEFAULT_SCENE: SceneId = 'studio'

export function getScene(id: string): SceneDef {
  return SCENES.find((s) => s.id === id) ?? SCENES[0]
}
