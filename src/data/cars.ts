import type { OfficialSpecs } from './officialSpecs'
import { DEFAULT_PAINT_ID, PAINTS } from './paints'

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

const paintFeature: Feature = {
  id: 'paint',
  anchor: 'door',
  title: 'Clear-coat paint',
  summary: 'Five finishes under a glossy clear layer.',
  body: 'Each paint has a glossy clear layer on top of a metallic, solid or satin base. Rotate the car and watch the studio highlights slide across it.',
}

export const CARS: Car[] = [
  {
    slug: 'concept',
    name: 'Concept GT',
    bodyType: 'coupe',
    bodyStyle: 'Grand tourer concept',
    tagline: 'A wide, low grand tourer with a central driving seat.',
    description: 'A detailed concept car with a full interior, opening doors and real clear-coat paint. The driver sits in the middle, between two passenger seats.',
    defaultPaintId: 'graphite-grey',
    paintIds: ALL_PAINTS,
    // Approximates the model so cameras and the fit work; real positions are in `layout`.
    design: {
      length: 4.36,
      width: 2.34,
      frontAxleZ: -1.254,
      rearAxleZ: 1.553,
      wheelRadius: 0.384,
      tyreWidth: 0.27,
      track: 1.136,
      rideHeight: 0.11,
      noseTop: 0.55,
      hood: [-1.25, 0.86],
      roofFront: [-0.35, 1.14],
      roofRear: [0.7, 1.12],
      tailGlass: [1.6, 0.96],
      tailTop: [2.05, 0.95],
      greenhouseWidth: 1.86,
    },
    layout: {
      eye: [0, 0.98, -0.14],
      markers: {
        door: [1.23, 0.58, 0.05],
        headlamp: [0.6, 0.66, -2.1],
        wheel: [1.33, 0.384, -1.254],
        cabin: [1.0, 1.0, 0.1],
      },
    },
    gltf: {
      url: '/models/concept-v1.glb',
      dracoPath: '/draco/',
      // The model's nose points at +Z.
      rotationY: Math.PI,
      materials: {
        paint: ['Paint 1 Carmine'],
        glass: ['Glass'],
        headlight: ['Headlight'],
        interior: ['Interior 1', 'Interior 2', 'Interior 3 Carmine', 'Dashboard', 'Floormat', 'Panel Sides'],
      },
      hiddenMeshPattern: /emblem|logo/i,
      hiddenMaterials: ['License'],
      doors: [
        // Right door (negative x in the model), hinged at its front edge.
        { match: /^(BodyDoorR|InteriorDoorR)/, hinge: [-1.0, 0.99], angle: 1.15 },
        { match: /^(BodyDoorL|InteriorDoorL)/, hinge: [1.0, 0.99], angle: -1.15 },
      ],
    },
    // Measured from public/models/concept-v1.glb with scripts/inspect-model.mjs and inspect-nodes.mjs.
    measuredSpecs: [
      { label: 'Body style', value: 'Grand tourer concept' },
      { label: 'Length', value: '4.36 m' },
      { label: 'Width (body)', value: '2.34 m' },
      { label: 'Width (over tyres)', value: '2.54 m' },
      { label: 'Height', value: '1.15 m' },
      { label: 'Wheelbase', value: '2.81 m' },
      { label: 'Tyre diameter', value: '0.77 m' },
      { label: 'Seats', value: '3, driver in the centre' },
      { label: 'Paints', value: '5' },
      { label: 'Features to tour', value: '5' },
    ],
    credit: {
      label: 'Car model',
      title: 'Car Concept',
      author: 'Eric Chadwick, © 2024 Darmstadt Graphics Group',
      href: 'https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept',
      license: 'CC BY 4.0',
      licenseHref: 'https://creativecommons.org/licenses/by/4.0/',
    },
    features: [
      { id: 'paint', anchor: 'door', title: 'Clear-coat paint', summary: 'Five finishes under a glossy clear layer.', body: 'The body paint sits under a glossy clear coat. Rotate the car and watch the studio highlights run along its long flanks.' },
      { id: 'doors', anchor: 'door', title: 'Opening doors', summary: 'Both doors swing open on their hinges.', body: 'Both doors open on real hinges. Use the Doors switch to open them and look into the cabin from outside.', doorsOpen: true },
      { id: 'headlamps', anchor: 'headlamp', title: 'Light bars', summary: 'Thin lamps across a wide nose.', body: 'The lamps run across the nose in one thin line and switch on as you arrive here.', lightsOn: true },
      { id: 'wheels', anchor: 'wheel', title: 'Wheels and brakes', summary: 'Large rims over drilled brake discs.', body: 'Large rims show the brake discs and calipers behind them, pushed out to the corners of a very wide body.' },
      { id: 'cabin', anchor: 'cabin', title: 'Central seat', summary: 'The driver sits in the middle.', body: 'The driver sits in the centre, with a passenger seat on each side. Drag to look all the way around the cabin.' },
    ],
  },
  {
    slug: 'lumo',
    name: 'Lumo',
    bodyType: 'hatchback',
    bodyStyle: 'City hatchback',
    tagline: 'Small outside, roomy inside, made for narrow streets.',
    description: 'A compact electric hatchback with a floating roof, flush light bars and a cabin built around one wide display.',
    defaultPaintId: DEFAULT_PAINT_ID,
    paintIds: ALL_PAINTS,
    design: {
      length: 3.9,
      width: 1.75,
      frontAxleZ: -1.25,
      rearAxleZ: 1.28,
      wheelRadius: 0.33,
      tyreWidth: 0.21,
      track: 0.74,
      rideHeight: 0.26,
      noseTop: 0.66,
      hood: [-0.98, 0.92],
      roofFront: [-0.32, 1.4],
      roofRear: [1.28, 1.4],
      tailGlass: [1.58, 1.0],
      tailTop: [1.86, 0.88],
      greenhouseWidth: 1.44,
    },
    features: [
      paintFeature,
      { id: 'headlamps', anchor: 'headlamp', title: 'LED light bars', summary: 'Slim lamps set flush into the nose.', body: 'Two slim light bars sit flush with the nose, so nothing breaks the clean front. They switch on as you arrive here.', lightsOn: true },
      { id: 'charge-port', anchor: 'chargePort', title: 'Charging port', summary: 'On the rear wing, easy to reach.', body: 'The charging port sits on the rear wing, where a cable reaches it easily whichever way you park.' },
      { id: 'wheels', anchor: 'wheel', title: 'Aero wheels', summary: 'Flat faces for smoother air flow.', body: 'Flat-faced wheels with small vents help air flow cleanly past the tyres.' },
      { id: 'cabin', anchor: 'cabin', title: 'Cabin', summary: 'Sit behind the wheel and look around.', body: 'You are in the driver’s seat. Drag in any direction to look around the whole cabin, including behind you.' },
      { id: 'display', anchor: 'display', title: 'Wide display', summary: 'One screen across the dashboard.', body: 'A single wide display runs across the dashboard, so the driver and passenger share the same view.' },
      { id: 'rear-seats', anchor: 'rearSeats', title: 'Rear bench', summary: 'Turn around to see the back seats.', body: 'A full-width rear bench sits over the rear axle. Keep dragging to turn back to the front.' },
    ],
  },
  {
    slug: 'sorrel',
    name: 'Sorrel',
    bodyType: 'suv',
    bodyStyle: 'Compact SUV',
    tagline: 'Higher seating, roof rails and room for weekends away.',
    description: 'A taller, longer body on bigger wheels, with protective trim around the arches and rails for carrying gear on the roof.',
    defaultPaintId: 'sage-green',
    paintIds: ALL_PAINTS,
    design: {
      length: 4.35,
      width: 1.86,
      frontAxleZ: -1.38,
      rearAxleZ: 1.32,
      wheelRadius: 0.37,
      tyreWidth: 0.24,
      track: 0.8,
      rideHeight: 0.36,
      noseTop: 0.84,
      hood: [-1.02, 1.08],
      roofFront: [-0.3, 1.62],
      roofRear: [1.72, 1.6],
      tailGlass: [1.92, 1.14],
      tailTop: [2.1, 1.02],
      greenhouseWidth: 1.52,
      roofRails: true,
      cladding: true,
    },
    features: [
      paintFeature,
      { id: 'roof-rails', anchor: 'roofRails', title: 'Roof rails', summary: 'Mount bars for bikes, boxes or boards.', body: 'Two rails run the length of the roof. Cross bars clip on for bikes, a roof box or a pair of boards.' },
      { id: 'cladding', anchor: 'wheel', title: 'Arch cladding', summary: 'Black trim that shrugs off stone chips.', body: 'Unpainted trim wraps the wheel arches and sills, so gravel tracks leave the paint alone.' },
      { id: 'headlamps', anchor: 'headlamp', title: 'LED light bars', summary: 'Wide lamps across the tall nose.', body: 'The light bars sit high on the nose and switch on as you arrive here.', lightsOn: true },
      { id: 'cabin', anchor: 'cabin', title: 'Raised seating', summary: 'You sit higher, with a clearer view.', body: 'The seat sits higher than in a hatchback, so it is easier to see over traffic. Drag to look all the way around.' },
      { id: 'rear-seats', anchor: 'rearSeats', title: 'Rear bench', summary: 'Full-width seats with headroom.', body: 'The long roof leaves plenty of headroom for the rear bench.' },
    ],
  },
  {
    slug: 'vesper',
    name: 'Vesper',
    bodyType: 'coupe',
    bodyStyle: 'Fastback coupe',
    tagline: 'Long hood, low roof, one line from screen to tail.',
    description: 'A low two-seater with a long hood and a fastback roof that runs in a single line down to a short ducktail.',
    defaultPaintId: 'ember-red',
    paintIds: ALL_PAINTS,
    design: {
      length: 4.4,
      width: 1.86,
      frontAxleZ: -1.42,
      rearAxleZ: 1.3,
      wheelRadius: 0.34,
      tyreWidth: 0.24,
      track: 0.8,
      rideHeight: 0.2,
      noseTop: 0.52,
      hood: [-0.62, 0.86],
      roofFront: [0.0, 1.28],
      roofRear: [0.55, 1.27],
      tailGlass: [1.7, 0.92],
      tailTop: [2.12, 0.86],
      greenhouseWidth: 1.4,
    },
    features: [
      paintFeature,
      { id: 'fastback', anchor: 'rearGlass', title: 'Fastback roofline', summary: 'One line from the roof to the tail.', body: 'The rear glass lies almost flat, so the roof flows in one line down to the short ducktail.' },
      { id: 'headlamps', anchor: 'headlamp', title: 'LED light bars', summary: 'Low, wide lamps on a long nose.', body: 'The lamps sit low on the long nose and switch on as you arrive here.', lightsOn: true },
      { id: 'wheels', anchor: 'wheel', title: 'Wheels', summary: 'Large wheels pushed to the corners.', body: 'Large wheels sit right at the corners of the car, which gives the coupe its planted stance.' },
      { id: 'cabin', anchor: 'cabin', title: 'Low cockpit', summary: 'A low seat behind a raked windscreen.', body: 'The seat sits low and the windscreen leans far back. Drag to look around the cockpit.' },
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
