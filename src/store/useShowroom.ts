import { create } from 'zustand'
import { DEFAULT_PAINT_ID, PAINTS } from '../data/paints'

export type View = 'outside' | 'inside'

interface ShowroomState {
  carId: string | null
  paintId: string
  view: View
  /** Feature whose details are open. */
  activeHotspot: string | null
  /** Feature the camera is framing; null frames the whole car (or the cabin). */
  cameraFeature: string | null
  headlightsOn: boolean
  introDone: boolean
  /** Reset everything for a newly opened car. */
  loadCar: (carId: string, paintId: string) => void
  setPaint: (id: string) => void
  setView: (view: View) => void
  /** Open a feature's details without moving the camera (a marker click). */
  openHotspot: (id: string | null) => void
  /** Open a feature and fly the camera to it, in the view it lives in (a feature card). */
  selectFeature: (id: string, view: View, lightsOn?: boolean) => void
  /** Close the details; the camera returns to the overview only if it was framing a feature. */
  closeFeature: () => void
  toggleHeadlights: () => void
  finishIntro: () => void
}

export const useShowroom = create<ShowroomState>()((set) => ({
  carId: null,
  paintId: DEFAULT_PAINT_ID,
  view: 'outside',
  activeHotspot: null,
  cameraFeature: null,
  headlightsOn: false,
  introDone: false,
  loadCar: (carId, paintId) =>
    set({
      carId,
      paintId: PAINTS.some((p) => p.id === paintId) ? paintId : DEFAULT_PAINT_ID,
      view: 'outside',
      activeHotspot: null,
      cameraFeature: null,
      headlightsOn: false,
      introDone: false,
    }),
  setPaint: (id) => set(PAINTS.some((p) => p.id === id) ? { paintId: id } : {}),
  setView: (view) => set({ view, activeHotspot: null, cameraFeature: null }),
  openHotspot: (id) => set({ activeHotspot: id }),
  selectFeature: (id, view, lightsOn) =>
    set((s) => ({ activeHotspot: id, cameraFeature: id, view, headlightsOn: lightsOn ? true : s.headlightsOn })),
  closeFeature: () =>
    set((s) => (s.cameraFeature ? { activeHotspot: null, cameraFeature: null, view: 'outside' } : { activeHotspot: null })),
  toggleHeadlights: () => set((s) => ({ headlightsOn: !s.headlightsOn })),
  finishIntro: () => set({ introDone: true }),
}))
