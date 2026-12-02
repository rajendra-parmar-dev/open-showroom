import type { BodyType, Car, CarDesign, Credit, Feature, GltfModel } from './cars'
import type { OfficialSpecs } from './officialSpecs'
import { CAR_COLOURS } from './carColours'
import { paintId } from './paints'

/** Official dimensions in metres, from the maker's published specifications. */
export type OfficialDims = {
  length: number
  width: number
  height: number
  wheelbase: number
  /** Ground clearance; an estimate where the maker doesn't publish one (only used to place cameras). */
  clearance: number
  /** Overall tyre diameter. */
  tyre: number
}

export type Silhouette = 'suv' | 'hatch' | 'sedan' | 'mpv' | 'pickup'

/**
 * An approximate side profile built from the official dimensions. It isn't
 * drawn: it only places cameras, hotspots and the driver's eye on a real
 * model, which is scaled to the official length so the two line up.
 */
export function designFromDims(d: OfficialDims, shape: Silhouette): CarDesign {
  const L = d.length
  const H = d.height
  const half = L / 2
  const notchback = shape === 'sedan'
  return {
    length: L,
    width: d.width,
    frontAxleZ: -d.wheelbase / 2,
    rearAxleZ: d.wheelbase / 2,
    wheelRadius: d.tyre / 2,
    tyreWidth: 0.23,
    track: d.width / 2 - 0.15,
    rideHeight: d.clearance,
    noseTop: H * 0.48,
    hood: [-half + L * 0.24, H * 0.58],
    roofFront: [-half + L * 0.4, H - 0.06],
    roofRear: notchback ? [half - L * 0.3, H - 0.08] : [half - L * 0.1, H - 0.08],
    tailGlass: notchback ? [half - L * 0.17, H * 0.68] : [half - L * 0.04, H * 0.66],
    tailTop: notchback ? [half - 0.05, H * 0.62] : [half - 0.04, H * 0.6],
    greenhouseWidth: d.width - 0.28,
  }
}

type RealCarInput = {
  slug: string
  brand: string
  name: string
  bodyType: BodyType
  bodyStyle: string
  tagline: string
  description: string
  shape: Silhouette
  dims: OfficialDims
  /** Default colour, by its official name (see carColours.ts). */
  defaultColour: string
  model: Omit<GltfModel, 'dracoPath' | 'hiddenMeshPattern'> & { hiddenMeshPattern?: RegExp }
  credit: Credit
  specs: OfficialSpecs
  /** One fact from the official specs, shown as a feature (title, card line, panel text). */
  highlight: { title: string; summary: string; body: string }
  extra?: Feature[]
}

/** A real car: a community 3D model plus the manufacturer's published specifications. */
export function realCar(c: RealCarInput): Car {
  const design = designFromDims(c.dims, c.shape)
  return {
    slug: c.slug,
    brand: c.brand,
    name: c.name,
    bodyType: c.bodyType,
    bodyStyle: c.bodyStyle,
    tagline: c.tagline,
    description: c.description,
    defaultPaintId: paintId(c.slug, c.defaultColour),
    paintIds: (CAR_COLOURS[c.slug]?.colours ?? []).map((x) => paintId(c.slug, x.name)),
    design,
    // Right-hand drive: the driver sits on the +x side, eye about 30 cm under the roof.
    layout: { eye: [c.dims.width * 0.2, c.dims.height - 0.3, design.roofFront[0] + 0.5] },
    gltf: { dracoPath: '/draco/', hiddenMeshPattern: /emblem|logo|badge|plate/i, ...c.model },
    officialSpecs: c.specs,
    credit: c.credit,
    features: [
      { id: 'paint', anchor: 'door', title: 'Paint', summary: 'Try every colour on the body.', body: `Change the colour of the ${c.name} and watch the studio highlights move across the body.` },
      { id: 'headlamps', anchor: 'headlamp', title: 'Headlamps', summary: 'Switch the lights on.', body: 'The headlamps switch on as you arrive here.', lightsOn: true },
      { id: 'highlight', anchor: 'wheel', ...c.highlight },
      { id: 'cabin', anchor: 'cabin', title: 'Cabin', summary: 'Sit behind the wheel and look around.', body: 'You are in the driver’s seat. Drag in any direction to look around the cabin.' },
      ...(c.extra ?? []),
    ],
  }
}

/** Credit for a Sketchfab model, from the record saved by scripts/sketchfab-download.mjs. */
export function sketchfabCredit(title: string, author: string, url: string, license: 'CC BY 4.0' | 'CC BY-NC 4.0' | 'CC BY-NC-SA 4.0'): Credit {
  const licenseHref = {
    'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
    'CC BY-NC 4.0': 'https://creativecommons.org/licenses/by-nc/4.0/',
    'CC BY-NC-SA 4.0': 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
  }[license]
  return { label: '3D model', title, author, href: url, license, licenseHref }
}
