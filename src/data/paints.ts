export type Finish = 'solid' | 'metallic' | 'satin'
export type Tone = 'light' | 'mid' | 'dark'

export type Paint = {
  id: string
  name: string
  wallWord: string
  hex: string
  finish: Finish
  tone: Tone
  metalness: number
  roughness: number
  clearcoat: number
  clearcoatRoughness: number
}

export const PAINTS: Paint[] = [
  { id: 'tidewater-blue', name: 'Tidewater Blue', wallWord: 'Tidewater', hex: '#2F5D7C', finish: 'metallic', tone: 'mid', metalness: 0.6, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.04 },
  { id: 'ember-red', name: 'Ember Red', wallWord: 'Ember', hex: '#A3262A', finish: 'metallic', tone: 'mid', metalness: 0.5, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.04 },
  { id: 'glacier-white', name: 'Glacier White', wallWord: 'Glacier', hex: '#E9ECEE', finish: 'solid', tone: 'light', metalness: 0, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.03 },
  { id: 'graphite-grey', name: 'Graphite Grey', wallWord: 'Graphite', hex: '#3A3F44', finish: 'metallic', tone: 'dark', metalness: 0.7, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.04 },
  { id: 'sage-green', name: 'Sage Green', wallWord: 'Sage', hex: '#7C8B6F', finish: 'satin', tone: 'mid', metalness: 0.3, roughness: 0.55, clearcoat: 0.6, clearcoatRoughness: 0.35 },
]

export const DEFAULT_PAINT_ID = 'tidewater-blue'

export function getPaint(id: string): Paint {
  return PAINTS.find((p) => p.id === id) ?? PAINTS[0]
}
