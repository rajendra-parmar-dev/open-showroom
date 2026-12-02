/**
 * Hotspot buttons live in the normal DOM (so Tab order and screen readers work);
 * the 3D scene positions them every frame. This registry connects the two React trees.
 */
export const markerElements = new Map<string, HTMLElement>()

/** Ref callback for a marker button. */
export function registerMarker(id: string) {
  return (el: HTMLElement | null) => {
    if (el) markerElements.set(id, el)
    else markerElements.delete(id)
  }
}

/** Live camera pose of each catalog card, read when the card is clicked. */
export const cardPoses = new Map<string, () => { position: [number, number, number]; target: [number, number, number] }>()

/** Whether each catalog card is hovered (its turntable speeds up). */
export const cardHover = new Map<string, boolean>()
