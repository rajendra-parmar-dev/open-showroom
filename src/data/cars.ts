import { OFFICIAL_SPECS, type OfficialSpecs } from './officialSpecs'
import { realCar, sketchfabCredit } from './realCar'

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
  /** For models exported Z-up: stand them upright first (applied before rotationY). */
  rotationX?: number
  materials: Partial<Record<'paint' | 'glass' | 'headlight' | 'interior', string[]>>
  hiddenMeshPattern: RegExp
  /** Meshes using these materials are hidden (number plates, logos not covered by the licence). */
  hiddenMaterials?: string[]
  /** For models shipped without real materials: give named parts standard showroom materials. */
  restyle?: Partial<Record<'chrome' | 'trim' | 'tyre' | 'interior', string[]>>
  doors?: DoorRig[]
}

/** Where things are on a real model, in the car's final space (nose at -Z, ground at 0). */
export type ModelLayout = {
  eye?: V3
  markers?: Partial<Record<FeatureAnchor, V3>>
}

export type Credit = { label: string; title: string; author: string; href: string; license: string; licenseHref: string }

export type BodyType = 'hatchback' | 'suv' | 'coupe' | 'sedan' | 'mpv' | 'pickup'

export const BODY_TYPES: { id: BodyType; label: string }[] = [
  { id: 'hatchback', label: 'Hatchback' },
  { id: 'suv', label: 'SUV' },
  { id: 'coupe', label: 'Coupe' },
  { id: 'sedan', label: 'Sedan' },
  { id: 'mpv', label: 'MPV' },
  { id: 'pickup', label: 'Pickup' },
]

export type Car = {
  slug: string
  /** Maker, for real cars ("Toyota"). */
  brand?: string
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


export const CARS: Car[] = [
  realCar({
    slug: 'fortuner',
    brand: 'Toyota',
    name: 'Fortuner',
    bodyType: 'suv',
    bodyStyle: 'Toyota · Seven-seat SUV',
    tagline: 'A body-on-frame SUV with a 2.8 L diesel and three rows of seats.',
    description: 'Toyota’s ladder-frame SUV for India, offered with a 2.8 L turbo diesel or a 2.7 L petrol engine.',
    shape: 'suv',
    dims: { length: 4.795, width: 1.855, height: 1.835, wheelbase: 2.745, clearance: 0.22, tyre: 0.77 },
    defaultColour: 'Platinum White Pearl',
    model: {
      url: '/models/fortuner-v1.glb',
      rotationY: Math.PI,
      materials: { paint: ['carpaint'] },
      // This model ships untextured: give its parts real materials.
      restyle: {
        chrome: ['chrome', 'chrome_only', 'chrome_int'],
        trim: ['Material_4', 'Material_164', 'plastic_1', 'plastic_egg', 'material_34', 'Material_25', 'ind_tailighjt'],
        interior: ['black_int', 'black_metallic_int', 'leather', 'acnt_int', 'stitch'],
      },
    },
    credit: sketchfabCredit('Toyota-fortuner-2023', 'echobeatstudios', 'https://sketchfab.com/3d-models/toyota-fortuner-2023-ca3a3e3658774e819931df84caf0818a', 'CC BY 4.0'),
    specs: OFFICIAL_SPECS.fortuner,
    highlight: {
      title: '2.8 L diesel',
      summary: 'Up to 500 Nm with the automatic.',
      body: 'The 2.8 L turbo diesel makes 204 PS, with 420 Nm in the manual and 500 Nm in the automatic, from 1600 to 2800 rpm (Toyota India).',
    },
  }),
  realCar({
    slug: 'land-cruiser-300',
    brand: 'Toyota',
    name: 'Land Cruiser 300',
    bodyType: 'suv',
    bodyStyle: 'Toyota · Full-size SUV',
    tagline: 'A twin-turbo V6 diesel, a ten-speed automatic and 230 mm of clearance.',
    description: 'Toyota’s flagship off-roader, with a 3.3 L twin-turbo V6 diesel making 700 Nm.',
    shape: 'suv',
    dims: { length: 4.985, width: 1.98, height: 1.945, wheelbase: 2.85, clearance: 0.23, tyre: 0.79 },
    defaultColour: 'Precious White Pearl',
    model: {
      url: '/models/land-cruiser-300-v1.glb',
      rotationY: Math.PI,
      materials: { paint: ['TMI_1350010001_044'], glass: ['TMI_Glass_011'], headlight: ['TMI_Glass_Light_005'] },
      hiddenMaterials: ['TMI_Logo_007'],
    },
    credit: sketchfabCredit('2022 Toyota Land Cruiser 300 VX.R', 'Ddiaz Design', 'https://sketchfab.com/3d-models/2022-toyota-land-cruiser-300-vxr-3dfcd7904cdb4e52afa3ce59fa59e1a5', 'CC BY-NC-SA 4.0'),
    specs: OFFICIAL_SPECS.landCruiser300,
    highlight: {
      title: 'Twin-turbo V6',
      summary: '700 Nm from 1600 rpm.',
      body: 'The 3.3 L twin-turbo V6 diesel makes 227 kW and 700 Nm between 1600 and 2600 rpm, through a ten-speed automatic (Toyota India).',
    },
  }),
  realCar({
    slug: 'thar-roxx',
    brand: 'Mahindra',
    name: 'Thar ROXX',
    bodyType: 'suv',
    bodyStyle: 'Mahindra · Five-door off-roader',
    tagline: 'The five-door Thar, with petrol or diesel and a 2850 mm wheelbase.',
    description: 'Mahindra’s five-door Thar, offered with a 2.0 L mStallion turbo petrol or a 2.2 L mHawk diesel.',
    shape: 'suv',
    dims: { length: 4.428, width: 1.87, height: 1.923, wheelbase: 2.85, clearance: 0.22, tyre: 0.78 },
    defaultColour: 'Deep Forest',
    model: {
      url: '/models/thar-roxx-v1.glb',
      rotationY: -Math.PI / 2,
      materials: { paint: ['Carpaint_Flakes_White'], glass: ['Black_Tinted_Glass'] },
    },
    credit: sketchfabCredit('Mahindra - Thar Roxx', 'ansari_studios', 'https://sketchfab.com/3d-models/mahindra-thar-roxx-f85210fe98774b7fab1199d8ee151ead', 'CC BY 4.0'),
    specs: OFFICIAL_SPECS.tharRoxx,
    highlight: {
      title: 'mStallion petrol',
      summary: 'Up to 130 kW and 380 Nm.',
      body: 'The 2.0 L mStallion turbo petrol makes 130 kW at 5000 rpm and 380 Nm with the automatic (Mahindra).',
    },
  }),
  realCar({
    slug: 'innova-hycross',
    brand: 'Toyota',
    name: 'Innova Hycross',
    bodyType: 'mpv',
    bodyStyle: 'Toyota · Seven- and eight-seat MPV',
    tagline: 'A strong-hybrid people carrier with a 2850 mm wheelbase.',
    description: 'Toyota’s 2.0 L petrol and strong-hybrid MPV. The model shown is its Indonesian twin, the Innova Zenix, which shares the body.',
    shape: 'mpv',
    dims: { length: 4.755, width: 1.845, height: 1.79, wheelbase: 2.85, clearance: 0.185, tyre: 0.7 },
    defaultColour: 'Blackish Ageha Glass Flake',
    model: {
      url: '/models/innova-hycross-v1.glb',
      // The model's nose points at +Z.
      rotationY: Math.PI,
      materials: { paint: ['Attitude_Black_pbr_shader55', 'Attitude_Black_pbr_shader53'], glass: ['Attitude_Black_pbr_shader54'] },
    },
    credit: sketchfabCredit('Toyota Kijang Innova Zenix 2023 (highpoly)', '3DShowroom', 'https://sketchfab.com/3d-models/c8e1bbc9292b4e198dba839c32f02fa9', 'CC BY 4.0'),
    specs: OFFICIAL_SPECS.innovaHycross,
    highlight: {
      title: 'Strong hybrid',
      summary: '137 kW (186 PS) system output.',
      body: 'The 2.0 L TNGA petrol engine works with an electric motor through an e-Drive transmission, for a combined 137 kW (186 PS) (Toyota India).',
    },
  }),
  realCar({
    slug: 'hilux',
    brand: 'Toyota',
    name: 'Hilux',
    bodyType: 'pickup',
    bodyStyle: 'Toyota · Double-cab pickup',
    tagline: 'A 2.8 L diesel pickup, 5.32 m long, with up to 500 Nm.',
    description: 'Toyota’s lifestyle pickup for India, with a 2.8 L turbo diesel and a 3085 mm wheelbase.',
    shape: 'pickup',
    dims: { length: 5.32, width: 1.855, height: 1.815, wheelbase: 3.085, clearance: 0.29, tyre: 0.78 },
    defaultColour: 'Emotional Red',
    model: {
      url: '/models/hilux-v1.glb',
      rotationY: Math.PI,
      materials: { paint: ['carpaint'], glass: ['glass_h', 'windows_glass'], headlight: ['light'] },
      // Thai number plates and their frames.
      hiddenMaterials: ['Material_361', 'plate_cover_titanium'],
    },
    credit: sketchfabCredit('Toyota Hilux Revo Prerunner 2021', 'Asadawut.Kaewma', 'https://sketchfab.com/3d-models/04ae6d8e07e84f55a9e1d7e3261be171', 'CC BY 4.0'),
    specs: OFFICIAL_SPECS.hilux,
    highlight: {
      title: '2.8 L diesel',
      summary: '204 hp and up to 500 Nm.',
      body: 'The 2.8 L turbo diesel makes 204 hp, with 420 Nm in the manual and 500 Nm in the automatic (Toyota India).',
    },
  }),
  realCar({
    slug: 'punch',
    brand: 'Tata',
    name: 'Punch',
    bodyType: 'suv',
    bodyStyle: 'Tata · Compact SUV',
    tagline: 'A 3.9 m SUV with 193 mm of ground clearance and a 366 L boot.',
    description: 'Tata’s smallest SUV, with a 1.2 L Revotron petrol engine and a five-speed manual or AMT.',
    shape: 'suv',
    dims: { length: 3.876, width: 1.742, height: 1.615, wheelbase: 2.445, clearance: 0.193, tyre: 0.64 },
    defaultColour: 'Tornado Blue',
    model: {
      url: '/models/punch-v1.glb',
      rotationY: Math.PI,
      materials: { paint: ['EXT_COLORBODY'], glass: ['EXT_WINDOW_GLASS'], headlight: ['EXT_PROJECTOR_LIGHT_GLOW', 'EXT_DRL_LIGHT_GLOW'] },
      hiddenMaterials: ['EXT_NUMBER_PLATE'],
    },
    credit: sketchfabCredit('Tata Punch', 'RahulD', 'https://sketchfab.com/3d-models/tata-punch-1a85da7678ba4f708cfbee0d9303c5d7', 'CC BY 4.0'),
    specs: OFFICIAL_SPECS.punch,
    highlight: {
      title: '193 mm clearance',
      summary: 'High for a car this size.',
      body: 'Tata lists 193 mm of unladen ground clearance and a 2445 mm wheelbase for the Punch.',
    },
  }),
  realCar({
    slug: 'creta',
    brand: 'Hyundai',
    name: 'Creta',
    bodyType: 'suv',
    bodyStyle: 'Hyundai · Mid-size SUV',
    tagline: 'Petrol, diesel or turbo petrol, on a 2610 mm wheelbase.',
    description: 'Hyundai’s mid-size SUV for India, with a 1.5 L petrol, a 1.5 L diesel or a 160 PS 1.5 L turbo petrol.',
    shape: 'suv',
    dims: { length: 4.33, width: 1.79, height: 1.635, wheelbase: 2.61, clearance: 0.19, tyre: 0.69 },
    defaultColour: 'Robust Emerald Pearl',
    model: {
      url: '/models/creta-v1.glb',
      rotationY: -Math.PI / 2,
      materials: { paint: ['carpaint.004'], glass: ['Windows'] },
    },
    credit: sketchfabCredit('Hyundai Creta', 'MattDoesBlender', 'https://sketchfab.com/3d-models/67645b6f549441a786e2b4050dc0268b', 'CC BY 4.0'),
    specs: OFFICIAL_SPECS.creta,
    highlight: {
      title: 'Turbo petrol',
      summary: '160 PS and 253 Nm.',
      body: 'The 1.5 L turbo GDi petrol makes 117.5 kW (160 PS) and 253 Nm from 1500 to 3500 rpm (Hyundai India).',
    },
  }),
  realCar({
    slug: 'honda-city',
    brand: 'Honda',
    name: 'City',
    bodyType: 'sedan',
    bodyStyle: 'Honda · Sedan, 4th generation',
    tagline: 'The 4th-generation City, with a 119 PS i-VTEC petrol.',
    description: 'Honda’s mid-size sedan in its 4th generation (2017 update), with a 1.5 L i-VTEC petrol and a manual or paddle-shift CVT.',
    shape: 'sedan',
    dims: { length: 4.44, width: 1.695, height: 1.495, wheelbase: 2.6, clearance: 0.16, tyre: 0.62 },
    defaultColour: 'Modern Steel Metallic',
    model: {
      url: '/models/honda-city-v1.glb',
      // Exported Z-up with the nose at -Y: stand it up, then turn it to face -Z.
      rotationX: -Math.PI / 2,
      rotationY: Math.PI,
      materials: { paint: ['carpaint'], glass: ['windowglass', 'darkglass'] },
      hiddenMaterials: ['LicPlate_yellow', 'LicPlate_white', 'LicPlate_blue', 'LicPlate_black'],
      restyle: { chrome: ['chrome'] },
    },
    credit: sketchfabCredit('Honda City (Mk6) HQ interior', 'niev', 'https://sketchfab.com/3d-models/f8580ca731e9402f9fe014863115f0af', 'CC BY 4.0'),
    specs: OFFICIAL_SPECS.city,
    highlight: {
      title: '1.5 L i-VTEC',
      summary: '119 PS at 6600 rpm.',
      body: 'The 1.5 L i-VTEC petrol makes 119 PS at 6600 rpm and 145 Nm at 4600 rpm, with a 5-speed manual or a CVT with 7-speed paddle shifters (Honda India, 2017).',
    },
  }),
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
