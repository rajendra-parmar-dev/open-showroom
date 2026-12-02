import * as THREE from 'three'
import type { Vec3 } from './carSpec'

/**
 * Camera distance at which an object fills the narrower of the two fields of
 * view, so a car is never cropped on a tall phone or lost on a wide monitor.
 */
export function fitDistance(object: THREE.Object3D, aspect: number, fovDeg: number) {
  // Only what's visible counts: real models can carry hidden ground discs or plates.
  const box = new THREE.Box3()
  object.updateWorldMatrix(true, true)
  object.traverseVisible((o) => {
    if ((o as THREE.Mesh).isMesh) box.expandByObject(o)
  })
  const sphere = box.getBoundingSphere(new THREE.Sphere())
  const vFov = THREE.MathUtils.degToRad(fovDeg)
  const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect)
  // 0.85 tightens the fit: a long, low car leaves its bounding sphere mostly empty
  // top to bottom. Across a portrait screen a three-quarter view fills the sphere's
  // full width (and the near corner is enlarged by perspective), so it needs 1.0.
  const fill = hFov < vFov ? 1 : 0.85
  return (sphere.radius * fill) / Math.sin(Math.min(vFov, hFov) / 2)
}

/** A point `distance` away from `target`, in the direction of `direction`. */
export function along(target: Vec3, direction: Vec3, distance: number): Vec3 {
  const t = new THREE.Vector3(...target)
  const dir = new THREE.Vector3(...direction).normalize()
  return t.addScaledVector(dir, distance).toArray() as Vec3
}

/**
 * Offset in CameraControls' spherical convention: polar from +Y, azimuth around
 * +Y measured from +Z towards +X.
 */
export function spherical(target: Vec3, distance: number, polar: number, azimuth: number): Vec3 {
  return [
    target[0] + distance * Math.sin(polar) * Math.sin(azimuth),
    target[1] + distance * Math.cos(polar),
    target[2] + distance * Math.sin(polar) * Math.cos(azimuth),
  ]
}

/** Rotate a point around the Y axis (used to undo a turntable's rotation). */
export function rotateY([x, y, z]: Vec3, angle: number): Vec3 {
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  return [x * c + z * s, y, -x * s + z * c]
}
