'use client'

import { useMemo } from 'react'
import * as THREE from 'three'
import { BEVEL, type CarSpec, type V2 } from '@/lib/carSpec'

/*
 * An original car built from Three.js primitives, driven entirely by a CarSpec.
 * Like a gltfjsx output it has named meshes and one named material per part
 * ('paint', 'glass', 'tyre', 'rim', 'chrome', 'trim', 'headlight',
 * 'headlight_lens', 'taillight', 'interior'...), so CarModel restyles parts by
 * material name exactly as it would for a licensed model.
 */

/** Extrude a side profile (u = z, v = y) across the car's width (x). */
function extrudeProfile(shape: THREE.Shape, width: number, bevel: number, bevelThickness = bevel) {
  const depth = Math.max(0.001, width - 2 * bevelThickness)
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness,
    bevelSegments: 6,
    curveSegments: 24,
  })
  geo.translate(0, 0, -depth / 2)
  // Shape x becomes world z; the extrusion direction becomes world x.
  geo.rotateY(-Math.PI / 2)
  geo.computeVertexNormals()
  return geo
}

function polygon(points: V2[]) {
  return new THREE.Shape(points.map(([u, v]) => new THREE.Vector2(u, v)))
}

/** Main shell: nose, hood, cabin floor, rear deck over the arches, tail and both wheel arches. */
function bodyShape(spec: CarSpec) {
  const { design: d, halfD, firewall, floor, deckStep, deck, bulkhead, rearTop, axleY, archR } = spec
  const r = d.rideHeight
  const s = new THREE.Shape()
  s.moveTo(-halfD + 0.06, r)
  s.quadraticCurveTo(-halfD, r, -halfD, r + 0.14)
  s.lineTo(-halfD, d.noseTop)
  s.quadraticCurveTo(-halfD, d.noseTop + 0.16, -halfD + 0.18, d.noseTop + 0.18)
  s.lineTo(d.hood[0], d.hood[1])
  s.lineTo(firewall, d.hood[1])
  s.lineTo(firewall, floor)
  s.lineTo(deckStep, floor)
  s.lineTo(deckStep, deck)
  s.lineTo(bulkhead, deck)
  s.lineTo(bulkhead, rearTop)
  s.quadraticCurveTo(d.tailTop[0] - 0.06, rearTop + 0.01, d.tailTop[0], d.tailTop[1])
  s.lineTo(halfD, r + 0.14)
  s.quadraticCurveTo(halfD, r, halfD - 0.08, r)
  // Bottom edge, rear to front, arching over both wheels.
  const dy = r - axleY
  const dz = Math.sqrt(archR * archR - dy * dy)
  const a0 = Math.atan2(dy, dz)
  const a1 = Math.PI - a0
  s.lineTo(d.rearAxleZ + dz, r)
  s.absarc(d.rearAxleZ, axleY, archR, a0, a1, false)
  s.lineTo(d.frontAxleZ + dz, r)
  s.absarc(d.frontAxleZ, axleY, archR, a0, a1, false)
  s.lineTo(-halfD + 0.06, r)
  return s
}

/** Door and rear-quarter panel that closes the cabin sides up to the beltline. */
function sidePanelShape(spec: CarSpec) {
  const { firewall, floor, deckStep, deck, bulkhead, beltFront, beltRear, beltAt } = spec
  const front = firewall + 0.1
  const rear = bulkhead - 0.1
  const stepTop = deck + 0.1
  // A low rear deck gets a step; on a fastback the deck already sits at the beltline.
  if (stepTop < beltRear - 0.03) {
    return polygon([
      [front, floor + 0.1],
      [deckStep - 0.1, floor + 0.1],
      [deckStep - 0.1, stepTop],
      [rear, stepTop],
      [rear, beltRear],
      [front, beltFront],
    ])
  }
  const end = deckStep - 0.1
  return polygon([
    [front, floor + 0.1],
    [end, floor + 0.1],
    [end, beltAt(end)],
    [front, beltFront],
  ])
}

function roofShape(spec: CarSpec) {
  const { roofFront: f, roofRear: r } = spec.design
  const t = spec.roofThickness
  return polygon([
    [f[0] - 0.04, f[1]],
    [r[0] + 0.04, r[1]],
    [r[0] + 0.02, r[1] + t],
    [f[0] + 0.06, f[1] + t],
  ])
}

function sideWindowGeometry(spec: CarSpec) {
  const { design: d, windscreenBase } = spec
  const geo = new THREE.ShapeGeometry(polygon([windscreenBase, d.tailGlass, d.roofRear, d.roofFront]))
  geo.rotateY(-Math.PI / 2)
  return geo
}

/** Rounded tyre cross-section revolved around the axle. */
function tyreGeometry(radius: number, width: number) {
  const w = width / 2
  const inner = radius * 0.68
  const pts: V2[] = [
    [inner, -w],
    [radius - 0.03, -w],
    [radius - 0.008, -w + 0.01],
    [radius, -w + 0.045],
    [radius, w - 0.045],
    [radius - 0.008, w - 0.01],
    [radius - 0.03, w],
    [inner, w],
  ]
  const geo = new THREE.LatheGeometry(
    pts.map(([r, y]) => new THREE.Vector2(r, y)),
    56,
  )
  geo.rotateZ(Math.PI / 2)
  return geo
}

/** Half-ring of trim following a wheel arch, in the car's side plane. */
function archTrimGeometry(radius: number) {
  const extra = 0.22
  const geo = new THREE.TorusGeometry(radius, 0.045, 10, 40, Math.PI + extra * 2)
  geo.rotateZ(-extra)
  geo.rotateY(-Math.PI / 2)
  return geo
}

function useMaterials() {
  return useMemo(() => {
    const interiorProps = { roughness: 0.8, metalness: 0, envMapIntensity: 0.4 }
    return {
      paint: new THREE.MeshPhysicalMaterial({ name: 'paint', color: '#2F5D7C', metalness: 0.6, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.04 }),
      glass: new THREE.MeshPhysicalMaterial({
        name: 'glass',
        color: '#0E1418',
        transparent: true,
        opacity: 0.35,
        roughness: 0.05,
        metalness: 0,
        envMapIntensity: 1.5,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
      tyre: new THREE.MeshStandardMaterial({ name: 'tyre', color: '#1A1A1A', roughness: 0.9, metalness: 0 }),
      rim: new THREE.MeshStandardMaterial({ name: 'rim', color: '#B8BCC0', roughness: 0.25, metalness: 0.9 }),
      chrome: new THREE.MeshStandardMaterial({ name: 'chrome', color: '#FFFFFF', roughness: 0.08, metalness: 1 }),
      trim: new THREE.MeshStandardMaterial({ name: 'trim', color: '#15171A', roughness: 0.6, metalness: 0 }),
      headlight: new THREE.MeshStandardMaterial({ name: 'headlight', color: '#C9CED3', roughness: 0.2, metalness: 0.8, emissive: '#FFF3DC', emissiveIntensity: 0 }),
      headlightLens: new THREE.MeshPhysicalMaterial({ name: 'headlight_lens', color: '#FFFFFF', transparent: true, opacity: 0.25, roughness: 0.02, clearcoat: 1, depthWrite: false }),
      taillight: new THREE.MeshPhysicalMaterial({ name: 'taillight', color: '#6E0D12', roughness: 0.15, clearcoat: 1, emissive: '#FF2A2A', emissiveIntensity: 0.35 }),
      interior: new THREE.MeshStandardMaterial({ name: 'interior', color: '#3A3E44', ...interiorProps }),
      interiorSoft: new THREE.MeshStandardMaterial({ name: 'interior_soft', color: '#4B5058', ...interiorProps, roughness: 0.95 }),
      interiorScreen: new THREE.MeshStandardMaterial({ name: 'interior_screen', color: '#0D1116', ...interiorProps, roughness: 0.25, emissive: '#22384C', emissiveIntensity: 0.6 }),
      headliner: new THREE.MeshStandardMaterial({ name: 'interior_headliner', color: '#A9AEB4', ...interiorProps, roughness: 0.95, side: THREE.DoubleSide }),
      carpet: new THREE.MeshStandardMaterial({ name: 'interior_carpet', color: '#2B2E32', ...interiorProps, roughness: 1 }),
    }
  }, [])
}

function useGeometries(spec: CarSpec) {
  return useMemo(() => {
    const { design: d } = spec
    const rimRadius = d.wheelRadius * 0.685
    const rim = new THREE.CylinderGeometry(rimRadius, rimRadius, d.tyreWidth * 0.76, 48)
    rim.rotateZ(Math.PI / 2)
    const wheelFace = new THREE.CircleGeometry(d.wheelRadius * 0.606, 48)
    wheelFace.rotateY(Math.PI / 2)
    const hub = new THREE.CylinderGeometry(0.045, 0.05, 0.03, 24)
    hub.rotateZ(Math.PI / 2)
    return {
      body: extrudeProfile(bodyShape(spec), d.width, BEVEL, 0.08),
      sidePanel: extrudeProfile(sidePanelShape(spec), 0.1, BEVEL, 0.04),
      roof: extrudeProfile(roofShape(spec), d.greenhouseWidth + 0.02, 0.03),
      sideWindow: sideWindowGeometry(spec),
      tyre: tyreGeometry(d.wheelRadius, d.tyreWidth),
      rim,
      wheelFace,
      hub,
      archTrim: archTrimGeometry(spec.archR - BEVEL + 0.02),
    }
  }, [spec])
}

type Mats = ReturnType<typeof useMaterials>
type Geos = ReturnType<typeof useGeometries>
type PartProps = { spec: CarSpec; m: Mats; g: Geos }

function Wheel({ side, z, steer, spec, m, g }: PartProps & { side: 1 | -1; z: number; steer: number }) {
  const d = spec.design
  const face = d.tyreWidth * 0.39
  const ventR = d.wheelRadius * 0.424
  return (
    <group name={`wheel_${side > 0 ? 'right' : 'left'}_${z < 0 ? 'front' : 'rear'}`} position={[side * d.track, spec.axleY, z]} rotation={[0, steer, 0]}>
      <mesh name="tyre" geometry={g.tyre} material={m.tyre} />
      <mesh name="rim" geometry={g.rim} material={m.rim} />
      {/* Flat aero face with five dark vents. */}
      <mesh name="rim_face" geometry={g.wheelFace} material={m.rim} position={[side * face, 0, 0]} rotation={[0, side > 0 ? 0 : Math.PI, 0]} />
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2
        return (
          <mesh key={i} name="rim_vent" material={m.trim} position={[side * (face + 0.002), Math.cos(a) * ventR, Math.sin(a) * ventR]} rotation={[a, 0, 0]}>
            <boxGeometry args={[0.004, d.wheelRadius * 0.21, 0.035]} />
          </mesh>
        )
      })}
      <mesh name="hub" geometry={g.hub} material={m.chrome} position={[side * (face + 0.01), 0, 0]} />
    </group>
  )
}

function Side({ side, spec, m, g }: PartProps & { side: 1 | -1 }) {
  const d = spec.design
  const x = (v: number) => side * v
  const gw = d.greenhouseWidth / 2
  const ws = spec.windscreenBase
  const bPillarZ = spec.eye[2] + 0.15
  const bPillarTop = spec.glassTopAt(bPillarZ)
  const sillStart = d.frontAxleZ + spec.archR - BEVEL
  const sillEnd = d.rearAxleZ - spec.archR + BEVEL
  const sillHeight = d.cladding ? 0.16 : 0.08
  const doorCardEnd = Math.min(spec.eye[2] + 0.55, spec.deckStep - 0.12)
  const doorCardStart = spec.firewall + 0.1
  const beltY = spec.beltFront + BEVEL
  return (
    <group name={`side_${side > 0 ? 'right' : 'left'}`}>
      <mesh name="door_panel" geometry={g.sidePanel} material={m.paint} position={[x(d.width / 2 - 0.05), 0, 0]} />
      <mesh name="side_window" geometry={g.sideWindow} material={m.glass} position={[x(gw + 0.008), 0, 0]} />
      {/* Pillars in black trim give the floating-roof look. */}
      <mesh name="a_pillar" material={m.trim} position={[x(gw + 0.002), spec.windscreen.center[1], spec.windscreen.center[2]]} rotation={[spec.windscreen.rotationX, 0, 0]}>
        <boxGeometry args={[0.07, spec.windscreen.length + 0.01, 0.06]} />
      </mesh>
      <mesh name="b_pillar" material={m.trim} position={[x(gw + 0.006), (ws[1] + bPillarTop) / 2, bPillarZ]}>
        <boxGeometry args={[0.06, bPillarTop - ws[1], 0.1]} />
      </mesh>
      <mesh name="d_pillar" material={m.trim} position={[x(gw + 0.002), spec.rearGlass.center[1], spec.rearGlass.center[2]]} rotation={[spec.rearGlass.rotationX, 0, 0]}>
        <boxGeometry args={[0.07, spec.rearGlass.length + 0.02, 0.09]} />
      </mesh>
      <mesh name="window_trim" material={m.trim} position={[x(gw + 0.025), ws[1], (ws[0] + d.tailGlass[0]) / 2]}>
        <boxGeometry args={[0.03, 0.03, d.tailGlass[0] - ws[0]]} />
      </mesh>
      <mesh name="side_skirt" material={m.trim} position={[x(d.width / 2 + 0.003), d.rideHeight + sillHeight / 2 - 0.01, (sillStart + sillEnd) / 2]}>
        <boxGeometry args={[0.03, sillHeight, sillEnd - sillStart]} />
      </mesh>
      {d.cladding && (
        <>
          <mesh name="arch_trim" geometry={g.archTrim} material={m.trim} position={[x(d.width / 2 - 0.01), spec.axleY, d.frontAxleZ]} />
          <mesh name="arch_trim" geometry={g.archTrim} material={m.trim} position={[x(d.width / 2 - 0.01), spec.axleY, d.rearAxleZ]} />
        </>
      )}
      <mesh name="door_handle" material={m.chrome} position={[x(d.width / 2 + 0.004), beltY - 0.12, spec.eye[2] + 0.21]}>
        <boxGeometry args={[0.02, 0.025, 0.16]} />
      </mesh>
      {/* Mirror: painted housing on a black arm. */}
      <mesh name="mirror_arm" material={m.trim} position={[x(d.width / 2 + 0.025), ws[1], d.hood[0] + 0.16]}>
        <boxGeometry args={[0.1, 0.04, 0.06]} />
      </mesh>
      <mesh name="mirror_housing" material={m.paint} position={[x(d.width / 2 + 0.105), ws[1] + 0.04, d.hood[0] + 0.18]}>
        <boxGeometry args={[0.16, 0.1, 0.1]} />
      </mesh>
      <mesh name="mirror_glass" material={m.chrome} position={[x(d.width / 2 + 0.105), ws[1] + 0.04, d.hood[0] + 0.234]}>
        <boxGeometry args={[0.14, 0.08, 0.005]} />
      </mesh>
      {/* Interior trim: door card and rear quarter panel. */}
      <mesh name="door_card" material={m.interior} position={[x(d.width / 2 - 0.11), (spec.floorTop + beltY) / 2, (doorCardStart + doorCardEnd) / 2]}>
        <boxGeometry args={[0.02, beltY - spec.floorTop - 0.04, doorCardEnd - doorCardStart]} />
      </mesh>
      {spec.rearSeats && (
        <mesh name="quarter_trim" material={m.interior} position={[x(d.width / 2 - 0.11), (spec.deck + beltY) / 2 + 0.05, (spec.deckStep + spec.bulkhead) / 2 - 0.05]}>
          <boxGeometry args={[0.02, beltY - spec.deck - 0.06, spec.bulkhead - spec.deckStep - 0.1]} />
        </mesh>
      )}
      <Wheel side={side} z={d.frontAxleZ} steer={0.17} spec={spec} m={m} g={g} />
      <Wheel side={side} z={d.rearAxleZ} steer={0} spec={spec} m={m} g={g} />
      {/* Headlamp: emissive reflector behind a clear lens. */}
      <mesh name="headlight" material={m.headlight} position={[x(spec.headlampX), spec.headlampY, -spec.half - 0.005]}>
        <boxGeometry args={[d.width * 0.217, 0.07, 0.04]} />
      </mesh>
      <mesh name="headlight_lens" material={m.headlightLens} position={[x(spec.headlampX), spec.headlampY, -spec.half - 0.012]}>
        <boxGeometry args={[d.width * 0.24, 0.11, 0.06]} />
      </mesh>
      <mesh name="taillight" material={m.taillight} position={[x(d.width * 0.331), d.tailTop[1] - 0.06, spec.half - 0.02]}>
        <boxGeometry args={[d.width * 0.217, 0.08, 0.05]} />
      </mesh>
    </group>
  )
}

function Interior({ spec, m }: Omit<PartProps, 'g'>) {
  const d = spec.design
  const [ex, ey, ez] = spec.eye
  const f = spec.floorTop
  const inner = d.width - 0.25
  return (
    <group name="interior">
      <mesh name="carpet" material={m.carpet} position={[0, f + 0.012, (spec.firewall + spec.deckStep) / 2 + 0.05]}>
        <boxGeometry args={[inner, 0.02, spec.deckStep - spec.firewall - 0.1]} />
      </mesh>
      <mesh name="dashboard" material={m.interior} position={[0, d.hood[1] - 0.06, spec.firewall + 0.18]}>
        <boxGeometry args={[inner, 0.24, 0.3]} />
      </mesh>
      <mesh name="dash_screen" material={m.interiorScreen} position={[0, d.hood[1] + 0.08, spec.firewall + 0.2]} rotation={[-0.35, 0, 0]}>
        <boxGeometry args={[d.width * 0.6, 0.12, 0.02]} />
      </mesh>
      <mesh name="center_console" material={m.interior} position={[0, f + 0.13, spec.firewall + 0.5]}>
        <boxGeometry args={[0.22, 0.26, 0.7]} />
      </mesh>
      {/* Steering wheel for right-hand drive, in front of the driver's eye. */}
      <group name="steering" position={[ex, ey - 0.31, ez - 0.55]} rotation={[-0.45, 0, 0]}>
        <mesh name="steering_rim" material={m.interior}>
          <torusGeometry args={[0.165, 0.02, 14, 48]} />
        </mesh>
        <mesh name="steering_hub" material={m.interior} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.05, 0.06, 0.04, 24]} />
        </mesh>
        <mesh name="steering_spoke" material={m.interior}>
          <boxGeometry args={[0.32, 0.03, 0.02]} />
        </mesh>
        <mesh name="steering_column" material={m.interior} position={[0, 0, -0.12]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.22, 16]} />
        </mesh>
      </group>
      {[-1, 1].map((s) => (
        <group key={s} name="front_seat" position={[s * ex, 0, 0]}>
          <mesh name="seat_cushion" material={m.interiorSoft} position={[0, f + 0.11, ez - 0.03]}>
            <boxGeometry args={[0.5, 0.14, 0.52]} />
          </mesh>
          <mesh name="seat_back" material={m.interiorSoft} position={[0, spec.seatBackY, ez + 0.3]} rotation={[0.2, 0, 0]}>
            <boxGeometry args={[0.5, Math.max(0.4, (spec.seatBackY - f) * 1.5), 0.12]} />
          </mesh>
          <mesh name="seat_headrest" material={m.interiorSoft} position={[0, spec.headrestY, spec.headrestZ]} rotation={[0.2, 0, 0]}>
            <boxGeometry args={[0.28, 0.14, 0.1]} />
          </mesh>
        </group>
      ))}
      {spec.rearSeats && (
        <>
          <mesh name="rear_seat_cushion" material={m.interiorSoft} position={[0, spec.rearCushionTop - 0.05, (spec.deckStep + spec.rearBackZ) / 2]}>
            <boxGeometry args={[inner - 0.05, 0.1, spec.rearBackZ - spec.deckStep - 0.05]} />
          </mesh>
          <mesh name="rear_seat_back" material={m.interiorSoft} position={[0, spec.rearCushionTop + Math.min(0.42, spec.rearHeadroom) / 2, spec.rearBackZ]} rotation={[0.15, 0, 0]}>
            <boxGeometry args={[inner - 0.05, Math.min(0.42, spec.rearHeadroom), 0.1]} />
          </mesh>
        </>
      )}
      {/* Headliner follows the roof line. */}
      <mesh
        name="headliner"
        material={m.headliner}
        // Just under the roof panel's 3 cm bevel, or the panel hides it.
        position={[0, (d.roofFront[1] + d.roofRear[1]) / 2 - 0.045, (d.roofFront[0] + d.roofRear[0]) / 2]}
        rotation={[Math.atan2(-(d.roofRear[1] - d.roofFront[1]), d.roofRear[0] - d.roofFront[0]), 0, 0]}
      >
        <boxGeometry args={[d.greenhouseWidth - 0.1, 0.02, Math.hypot(d.roofRear[0] - d.roofFront[0], d.roofRear[1] - d.roofFront[1])]} />
      </mesh>
    </group>
  )
}

function RoofRails({ spec, m }: Omit<PartProps, 'g'>) {
  const d = spec.design
  const z0 = d.roofFront[0] + 0.12
  const z1 = d.roofRear[0] - 0.08
  const y = spec.roofTop + 0.045
  return (
    <group name="roof_rails">
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (d.greenhouseWidth / 2 - 0.06), 0, 0]}>
          <mesh name="roof_rail" material={m.trim} position={[0, y, (z0 + z1) / 2]}>
            <boxGeometry args={[0.045, 0.03, z1 - z0]} />
          </mesh>
          {[z0 + 0.04, z1 - 0.04].map((z) => (
            <mesh key={z} name="roof_rail_foot" material={m.trim} position={[0, y - 0.03, z]}>
              <boxGeometry args={[0.05, 0.05, 0.08]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

export function ProceduralCar({ spec }: { spec: CarSpec }) {
  const m = useMaterials()
  const g = useGeometries(spec)
  const d = spec.design
  const trimWidth = d.width * 0.686

  return (
    <group name="procedural_car">
      <mesh name="body" geometry={g.body} material={m.paint} />
      <mesh name="roof" geometry={g.roof} material={m.paint} />
      <mesh name="windscreen" material={m.glass} position={spec.windscreen.center} rotation={[spec.windscreen.rotationX, 0, 0]}>
        <planeGeometry args={[d.greenhouseWidth, spec.windscreen.length]} />
      </mesh>
      <mesh name="rear_window" material={m.glass} position={spec.rearGlass.center} rotation={[spec.rearGlass.rotationX, 0, 0]}>
        <planeGeometry args={[d.greenhouseWidth - 0.02, spec.rearGlass.length]} />
      </mesh>
      <mesh name="front_bumper_trim" material={m.trim} position={[0, d.rideHeight + 0.14, -spec.half - 0.005]}>
        <boxGeometry args={[trimWidth, d.cladding ? 0.2 : 0.12, 0.04]} />
      </mesh>
      <mesh name="rear_bumper_trim" material={m.trim} position={[0, d.rideHeight + 0.14, spec.half + 0.005]}>
        <boxGeometry args={[trimWidth, d.cladding ? 0.2 : 0.12, 0.04]} />
      </mesh>
      <mesh name="charge_port_flap" material={m.trim} position={[d.width / 2 + 0.001, spec.chargeY, spec.chargeZ]}>
        <boxGeometry args={[0.006, 0.13, 0.17]} />
      </mesh>
      {d.roofRails && <RoofRails spec={spec} m={m} />}
      <Side side={1} spec={spec} m={m} g={g} />
      <Side side={-1} spec={spec} m={m} g={g} />
      <Interior spec={spec} m={m} />
    </group>
  )
}
