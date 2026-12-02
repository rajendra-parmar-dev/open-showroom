import type { CarDesign, FeatureAnchor, ModelLayout } from '@/data/cars'

export type Vec3 = [number, number, number]
export type V2 = [number, number]

/** How the camera frames a feature. */
export type Shot =
  | { kind: 'orbit'; target: Vec3; azimuth: number; polar: number; distance: number }
  | { kind: 'inside'; look: Vec3; from?: Vec3 }

export type Anchor = { marker: Vec3 | null; shot: Shot }

/** A pane or pillar laid along a line in the side profile. */
export type Strut = { center: Vec3; length: number; rotationX: number }

/** The 5 cm bevel that rounds every body panel. */
export const BEVEL = 0.05

/**
 * Everything derived from a CarDesign: body landmarks, glass, interior layout,
 * the driver's eye, hotspot markers and camera shots. Pure maths, so it can be
 * tested and shared by the 3D scene and the camera rig.
 */
export type CarSpec = ReturnType<typeof buildCarSpec>

const lerp = (a: number, b: number, t: number) => a + (b - a) * t

function strut(from: V2, to: V2): Strut {
  const dz = to[0] - from[0]
  const dy = to[1] - from[1]
  return {
    center: [0, (from[1] + to[1]) / 2, (from[0] + to[0]) / 2],
    length: Math.hypot(dz, dy),
    // Rotating a plane's +Y axis about X by this angle lays it along the strut.
    rotationX: Math.atan2(dz, dy),
  }
}

export function buildCarSpec(d: CarDesign, layout?: ModelLayout) {
  const half = d.length / 2
  const halfD = half - BEVEL
  const axleY = d.wheelRadius
  const archR = d.wheelRadius + 0.12
  const floor = d.rideHeight + 0.14
  const floorTop = floor + BEVEL
  const firewall = d.hood[0] + 0.18
  const deckStep = d.rearAxleZ - archR
  const deck = axleY + archR + 0.06
  const bulkhead = d.tailGlass[0] - 0.08
  const rearTop = d.tailGlass[1] - 0.03
  const beltFront = d.hood[1] + 0.006
  const beltRear = rearTop - 0.002
  const windscreenBase: V2 = [d.hood[0] + 0.03, d.hood[1] + 0.08]
  const roofThickness = 0.06
  const roofTop = Math.max(d.roofFront[1], d.roofRear[1]) + roofThickness + 0.03

  /** Height of the glasshouse's top edge at a given z. */
  const glassTopAt = (z: number) => {
    const [wz, wy] = windscreenBase
    const [fz, fy] = d.roofFront
    const [rz, ry] = d.roofRear
    const [tz, ty] = d.tailGlass
    if (z <= fz) return lerp(wy, fy, Math.min(1, Math.max(0, (z - wz) / (fz - wz))))
    if (z <= rz) return lerp(fy, ry, (z - fz) / (rz - fz))
    return lerp(ry, ty, Math.min(1, (z - rz) / (tz - rz)))
  }
  const beltAt = (z: number) => lerp(beltFront, beltRear, (z - (firewall + 0.1)) / (bulkhead - 0.1 - (firewall + 0.1)))

  // Driver: right-hand drive, eye about 0.67 m above the cushion line (a real model can say otherwise).
  const driverX = d.width * 0.211
  const eye: Vec3 = layout?.eye ?? [driverX, floorTop + 0.67, d.roofFront[0] + 0.47]
  const eyeZ = eye[2]

  // Front seats lower their headrests under a sloping roof.
  const headrestZ = eyeZ + 0.39
  const headrestY = Math.min(floorTop + 0.85, glassTopAt(headrestZ) - 0.13)
  const seatBackY = Math.min(floorTop + 0.45, headrestY - 0.38)

  // Rear seats only where the roof leaves real headroom.
  const rearBackZ = bulkhead - 0.12
  const rearCushionTop = deck + BEVEL + 0.1
  const rearHeadroom = glassTopAt(rearBackZ) - 0.05 - rearCushionTop
  const rearSeats = rearHeadroom > 0.22

  const windscreen = strut(windscreenBase, d.roofFront)
  const rearGlass = strut(d.tailGlass, d.roofRear)

  const headlampX = d.width * 0.314
  const headlampY = d.noseTop + 0.04
  const chargeZ = d.rearAxleZ + (archR - BEVEL) * 0.82
  const archTopAtCharge = axleY + Math.sqrt(Math.max(0, (archR - BEVEL) ** 2 - (chargeZ - d.rearAxleZ) ** 2))
  const chargeY = (archTopAtCharge + beltRear + BEVEL) / 2
  const sideX = d.width / 2 + 0.055
  const height = roofTop + (d.roofRails ? 0.07 : 0)

  // Rear-glass marker sits 6 cm out along the glass normal.
  const rgNormal: Vec3 = [0, Math.sin(-rearGlass.rotationX), Math.cos(rearGlass.rotationX)]
  const rgCenter = rearGlass.center

  const anchors: Record<FeatureAnchor, Anchor> = {
    door: {
      marker: [sideX + 0.005, floorTop + 0.21, eyeZ - 0.3],
      shot: { kind: 'orbit', target: [d.width / 2, floorTop + 0.25, eyeZ - 0.1], azimuth: Math.PI / 2 + 0.35, polar: 1.32, distance: 4.6 },
    },
    headlamp: {
      // Just above the lamp, so it doesn't cover the lamp's glow.
      marker: [headlampX, headlampY + 0.16, -half - 0.07],
      shot: { kind: 'orbit', target: [headlampX * 0.6, headlampY, -half], azimuth: Math.PI - 0.55, polar: 1.36, distance: 3.6 },
    },
    wheel: {
      marker: [d.track + d.tyreWidth / 2 + 0.05, axleY, d.frontAxleZ],
      shot: { kind: 'orbit', target: [d.track + d.tyreWidth / 2, axleY + 0.05, d.frontAxleZ], azimuth: Math.PI / 2 + 0.5, polar: 1.4, distance: 3.3 },
    },
    chargePort: {
      marker: [sideX, chargeY, chargeZ],
      shot: { kind: 'orbit', target: [d.width / 2, chargeY, chargeZ], azimuth: Math.PI / 2 - 0.55, polar: 1.3, distance: 3.2 },
    },
    roofRails: {
      marker: [d.greenhouseWidth / 2 - 0.06, height + 0.1, (d.roofFront[0] + d.roofRear[0]) / 2],
      shot: { kind: 'orbit', target: [0, roofTop, (d.roofFront[0] + d.roofRear[0]) / 2], azimuth: Math.PI / 2 + 0.7, polar: 1.0, distance: 7.2 },
    },
    rearGlass: {
      marker: [rgCenter[0] + rgNormal[0] * 0.06, rgCenter[1] + rgNormal[1] * 0.06, rgCenter[2] + rgNormal[2] * 0.06],
      shot: { kind: 'orbit', target: [0, rgCenter[1], rgCenter[2]], azimuth: 0.62, polar: 1.12, distance: 5 },
    },
    cabin: {
      marker: [d.greenhouseWidth / 2 + 0.08, windscreenBase[1] + 0.18, eyeZ - 0.15],
      shot: { kind: 'inside', look: [0, 0, -1] },
    },
    display: { marker: null, shot: { kind: 'inside', look: [-0.25, -0.42, -1] } },
    // From between the front seats, so the driver's own seat back isn't in the way.
    rearSeats: { marker: null, shot: { kind: 'inside', look: [0, -0.28, 1], from: [0, eye[1] + 0.04, eyeZ + 0.12] } },
  }

  // A real model's measured positions replace the procedural ones; close-ups aim at them.
  for (const [anchor, marker] of Object.entries(layout?.markers ?? {}) as [FeatureAnchor, Vec3][]) {
    const a = anchors[anchor]
    a.marker = marker
    if (a.shot.kind === 'orbit') a.shot = { ...a.shot, target: [marker[0] * 0.9, marker[1], marker[2]] }
  }

  return {
    design: d,
    half,
    halfD,
    axleY,
    archR,
    floor,
    floorTop,
    firewall,
    deckStep,
    deck,
    bulkhead,
    rearTop,
    beltFront,
    beltRear,
    windscreenBase,
    roofThickness,
    roofTop,
    windscreen,
    rearGlass,
    glassTopAt,
    beltAt,
    driverX,
    eye,
    headrestZ,
    headrestY,
    seatBackY,
    rearBackZ,
    rearCushionTop,
    rearHeadroom,
    rearSeats,
    headlampX,
    headlampY,
    chargeZ,
    chargeY,
    dims: { length: d.length, width: d.width, height },
    /** Where the outside camera looks: a little below the car's mid-height. */
    outsideTarget: [0, height * 0.4, 0] as Vec3,
    anchors,
  }
}
