import type { Vec3 } from '@/lib/carSpec'

export type { Vec3 }

/**
 * Directions (from the car's centre) for the two framed outside views. The
 * distance is worked out at runtime from the screen shape, so only the angle matters.
 */
export const VIEW_DIRECTIONS = {
  // Intro starts 25 degrees around from the outside view, then arcs into it.
  intro: [5.9, 0.5, -2.3] as Vec3,
  // Front three-quarter view, a little below a standing eye line.
  outside: [4.4, 0.6, -4.6] as Vec3,
}

/**
 * Vertical field of view per view. 35 degrees (about a 38 mm lens) outside;
 * inside, 35 degrees only shows the steering wheel, so the lens widens to 60.
 */
export const VIEW_FOV = { outside: 35, inside: 60 } as const

/** CameraControls limits. Outside distances are replaced at runtime by the screen-shape fit. */
export const CONTROL_LIMITS = {
  outside: {
    minPolarAngle: 0.35,
    maxPolarAngle: 1.45,
    minAzimuthAngle: -Infinity,
    maxAzimuthAngle: Infinity,
    dollySpeed: 0.5,
    smoothTime: 0.35,
    rotateSpeed: 1,
  },
  inside: {
    minDistance: 0.05,
    maxDistance: 0.05,
    // Full 360 degrees around, and from the headliner down to the footwell.
    minPolarAngle: 0.45,
    maxPolarAngle: 2.6,
    minAzimuthAngle: -Infinity,
    maxAzimuthAngle: Infinity,
    dollySpeed: 0,
    smoothTime: 0.25,
    // Negative so dragging moves the cabin under your finger, like turning your head.
    rotateSpeed: -0.4,
  },
} as const

/** smoothTime used while gliding between shots; gives a move of roughly 1.2 s. */
export const TRANSITION_SMOOTH_TIME = 0.5
