import { CAR_COLOURS, type ColourFinish } from './carColours'

export type Finish = ColourFinish
export type Tone = 'light' | 'mid' | 'dark'

export type Paint = {
  id: string
  name: string
  /** Car this colour belongs to. */
  car: string
  hex: string
  finish: Finish
  tone: Tone
  metalness: number
  roughness: number
  clearcoat: number
  clearcoatRoughness: number
}

/** Material settings per finish. Clear coat never reaches 0 (that would recompile the shader mid-blend). */
const FINISH: Record<Finish, Pick<Paint, 'metalness' | 'roughness' | 'clearcoat' | 'clearcoatRoughness'>> = {
  solid: { metalness: 0, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.03 },
  metallic: { metalness: 0.6, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.04 },
  pearl: { metalness: 0.35, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.03 },
  mica: { metalness: 0.45, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.04 },
}

function toneOf(hex: string): Tone {
  const n = parseInt(hex.slice(1), 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => c / 255)
  const l = 0.2126 * r + 0.7152 * g + 0.0722 * b
  return l > 0.75 ? 'light' : l < 0.1 ? 'dark' : 'mid'
}

export const paintId = (car: string, name: string) => `${car}--${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`

/** Every car's official colours, as paints. */
export const PAINTS: Paint[] = Object.entries(CAR_COLOURS).flatMap(([car, { colours }]) =>
  colours.map((c) => ({ id: paintId(car, c.name), name: c.name, car, hex: c.hex, finish: c.finish, tone: toneOf(c.hex), ...FINISH[c.finish] })),
)

export const DEFAULT_PAINT_ID = PAINTS[0].id

export function getPaint(id: string): Paint {
  return PAINTS.find((p) => p.id === id) ?? PAINTS[0]
}
