import { OFFICIAL_SPECS, type OfficialSpecs } from './officialSpecs'
import { PAINTS } from './paints'

type V2 = [number, number]

/**
 * The handful of numbers that define a procedural car's shape. Everything else
 * (body profile, glass, interior, hotspots, camera shots) is derived from these
 * in src/lib/carSpec.ts. Units are metres; the nose points at -Z, tyres on y = 0.
 * Side-profile points are [z, y] before the 5 cm bevel is added.
 */
export type CarDesign = {
  length: number
  width: number
  frontAxleZ: number
  rearAxleZ: number
  wheelRadius: number
  tyreWidth: number
  /** Wheel centre distance from the middle of the car. */
  track: number
  /** Underside of the body. */
  rideHeight: number
  /** Top of the flat front face, where the nose starts to curve back. */
  noseTop: number
  /** Where the hood meets the windscreen. */
  hood: V2
  roofFront: V2
  roofRear: V2
  /** Bottom edge of the rear glass. */
  tailGlass: V2
  /** Top of the tail, where the rear face begins. */
  tailTop: V2
  greenhouseWidth: number
  roofRails?: boolean
  /** Black plastic arch and sill trim. */
  cladding?: boolean
}

/** Where a feature lives on the car. Each anchor has a marker and a camera shot in CarSpec. */
export type FeatureAnchor =
  | 'door'
  | 'headlamp'
  | 'wheel'
  | 'chargePort'
  | 'roofRails'
  | 'rearGlass'
  | 'cabin'
  | 'display'
  | 'rearSeats'

export type Feature = {
  id: string
  anchor: FeatureAnchor
  title: string
  /** One line for the feature card. */
  summary: string
  /** A few sentences for the detail panel. */
  body: string
  /** Switch the headlights on when this feature is shown. */
  lightsOn?: boolean
  /** Open the doors when this feature is shown. */
  doorsOpen?: boolean
}

type V3 = [number, number, number]

/** A door that swings on a vertical hinge. Coordinates are in the GLB's own space. */
export type DoorRig = {
  /** Node names that move with the door. */
  match: RegExp
  /** Hinge position [x, z]. */
  hinge: [number, number]
  /** Fully open angle in radians (sign sets the swing direction). */
  angle: number
}

export type GltfModel = {
  url: string
  dracoPath: string
  rotationY: number
  materials: Partial<Record<'paint' | 'glass' | 'headlight' | 'interior', string[]>>
  hiddenMeshPattern: RegExp
  /** Meshes using these materials are hidden (number plates, logos not covered by the licence). */
  hiddenMaterials?: string[]
  doors?: DoorRig[]
}

/** Where things are on a real model, in the car's final space (nose at -Z, ground at 0). */
export type ModelLayout = {
  eye?: V3
  markers?: Partial<Record<FeatureAnchor, V3>>
}

export type Credit = { label: string; title: string; author: string; href: string; license: string; licenseHref: string }

export type BodyType = 'hatchback' | 'suv' | 'coupe'

export const BODY_TYPES: { id: BodyType; label: string }[] = [
  { id: 'hatchback', label: 'Hatchback' },
  { id: 'suv', label: 'SUV' },
  { id: 'coupe', label: 'Coupe' },
]

export type Car = {
  slug: string
  name: string
  bodyType: BodyType
  bodyStyle: string
  tagline: string
  description: string
  defaultPaintId: string
  paintIds: string[]
  design: CarDesign
  features: Feature[]
  /** Optional licensed model; without it the procedural design is drawn. */
  gltf?: GltfModel
  /** Overrides for a real model, where the procedural layout doesn't match it. */
  layout?: ModelLayout
  /** Manufacturer-published specifications (real cars); otherwise the model's measured dimensions are shown. */
  officialSpecs?: OfficialSpecs
  /** For a real model: dimensions measured from the file (scripts/inspect-model.mjs), shown instead of the procedural ones. */
  measuredSpecs?: { label: string; value: string }[]
  credit?: Credit
}

const ALL_PAINTS = PAINTS.map((p) => p.id)

export const CARS: Car[] = [
  {
    slug: 'fortuner',
    name: 'Fortuner',
    bodyType: 'suv',
    bodyStyle: 'Seven-seat SUV',
    tagline: 'A body-on-frame SUV with a 2.8 L diesel and seven seats.',
    description: 'Toyota’s ladder-frame SUV for India, offered with a 2.8 L turbo diesel or a 2.7 L petrol engine and three rows of seats.',
    defaultPaintId: 'graphite-grey',
    paintIds: ALL_PAINTS,
    // Toyota India dimensions; exact positions come from the model once it is added (layout).
    design: {
      length: 4.795,
      width: 1.855,
      frontAxleZ: -1.37,
      rearAxleZ: 1.375,
      wheelRadius: 0.385,
      tyreWidth: 0.265,
      track: 0.79,
      rideHeight: 0.3,
      noseTop: 0.95,
      hood: [-1.0, 1.15],
      roofFront: [-0.35, 1.78],
      roofRear: [1.95, 1.78],
      tailGlass: [2.2, 1.25],
      tailTop: [2.33, 1.2],
      greenhouseWidth: 1.6,
      roofRails: true,
    },
    gltf: {
      url: '/models/fortuner-v1.glb',
      dracoPath: '/draco/',
      rotationY: 0,
      materials: {},
      hiddenMeshPattern: /emblem|logo|badge|plate/i,
    },
    officialSpecs: OFFICIAL_SPECS.fortuner,
    features: [
      { id: 'paint', anchor: 'door', title: 'Paint', summary: 'Try every colour on the body.', body: 'Change the colour and watch the studio highlights move across the long, flat flanks of the body.' },
      { id: 'headlamps', anchor: 'headlamp', title: 'Headlamps', summary: 'Switch the lights on.', body: 'The headlamps switch on as you arrive here.', lightsOn: true },
      { id: 'wheels', anchor: 'wheel', title: 'Wheels', summary: 'A 2745 mm wheelbase.', body: 'The wheels sit 2745 mm apart, and the Fortuner turns in a 5.8 m radius (Toyota India figures).' },
      { id: 'engine', anchor: 'headlamp', title: '2.8 L diesel', summary: 'Up to 500 Nm with the automatic.', body: 'The 2.8 L turbo diesel makes 204 PS, with 420 Nm in the manual and 500 Nm in the automatic, from 1600 to 2800 rpm (Toyota India figures).' },
      { id: 'cabin', anchor: 'cabin', title: 'Cabin', summary: 'Sit behind the wheel and look around.', body: 'You are in the driver’s seat. Drag in any direction to look around the cabin.' },
    ],
  },
  {
    slug: 'land-cruiser-300',
    name: 'Land Cruiser 300',
    bodyType: 'suv',
    bodyStyle: 'Full-size SUV',
    tagline: 'A twin-turbo V6 diesel, a 10-speed automatic and 230 mm of clearance.',
    description: 'Toyota’s flagship off-roader, with a 3.3 L twin-turbo V6 diesel making 700 Nm and a ten-speed automatic gearbox.',
    defaultPaintId: 'glacier-white',
    paintIds: ALL_PAINTS,
    design: {
      length: 4.985,
      width: 1.98,
      frontAxleZ: -1.4,
      rearAxleZ: 1.45,
      wheelRadius: 0.4,
      tyreWidth: 0.265,
      track: 0.85,
      rideHeight: 0.32,
      noseTop: 1.0,
      hood: [-1.1, 1.2],
      roofFront: [-0.35, 1.9],
      roofRear: [2.0, 1.9],
      tailGlass: [2.3, 1.3],
      tailTop: [2.43, 1.25],
      greenhouseWidth: 1.7,
      roofRails: true,
    },
    gltf: {
      url: '/models/land-cruiser-300-v1.glb',
      dracoPath: '/draco/',
      rotationY: 0,
      materials: {},
      hiddenMeshPattern: /emblem|logo|badge|plate/i,
    },
    officialSpecs: OFFICIAL_SPECS.landCruiser300,
    features: [
      { id: 'paint', anchor: 'door', title: 'Paint', summary: 'Try every colour on the body.', body: 'Change the colour and watch the studio highlights move across the body.' },
      { id: 'headlamps', anchor: 'headlamp', title: 'Headlamps', summary: 'Switch the lights on.', body: 'The headlamps switch on as you arrive here.', lightsOn: true },
      { id: 'clearance', anchor: 'wheel', title: '230 mm clearance', summary: 'Built to clear rough ground.', body: 'Toyota India lists 230 mm of ground clearance and a 2850 mm wheelbase.' },
      { id: 'engine', anchor: 'headlamp', title: 'Twin-turbo V6', summary: '700 Nm from 1600 rpm.', body: 'The 3.3 L twin-turbo V6 diesel makes 227 kW and 700 Nm between 1600 and 2600 rpm, through a ten-speed automatic (Toyota India figures).' },
      { id: 'cabin', anchor: 'cabin', title: 'Cabin', summary: 'Sit behind the wheel and look around.', body: 'You are in the driver’s seat. Drag in any direction to look around the cabin.' },
    ],
  },
]

export function getCar(slug: string): Car | undefined {
  return CARS.find((c) => c.slug === slug)
}

/** The next or previous feature, wrapping at both ends. Returns the first feature when nothing is selected. */
export function stepFeature(features: Feature[], current: string | null, direction: 1 | -1): string | null {
  if (features.length === 0) return null
  const i = features.findIndex((f) => f.id === current)
  if (i === -1) return direction === 1 ? features[0].id : features[features.length - 1].id
  return features[(i + direction + features.length) % features.length].id
}
