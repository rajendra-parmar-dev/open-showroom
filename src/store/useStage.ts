import { create } from 'zustand'
import type { Vec3 } from '@/lib/carSpec'

/** A catalog card's thumbnail position and camera, so the showroom can grow out of it. */
export type CardHandoff = {
  slug: string
  rect: { left: number; top: number; width: number; height: number }
  position: Vec3
  target: Vec3
}

export type SceneError = 'crashed' | 'context-lost' | null

interface StageState {
  /** Views whose 3D content has finished loading, by id. */
  ready: Record<string, boolean>
  sceneError: SceneError
  /** Cars whose 3D model failed to load (missing file or bad data), by slug. */
  modelErrors: Record<string, boolean>
  handoff: CardHandoff | null
  setReady: (id: string, ready: boolean) => void
  setSceneError: (error: SceneError) => void
  setModelError: (slug: string) => void
  setHandoff: (handoff: CardHandoff | null) => void
}

export const useStage = create<StageState>()((set) => ({
  ready: {},
  sceneError: null,
  modelErrors: {},
  handoff: null,
  setReady: (id, ready) => set((s) => (s.ready[id] === ready ? s : { ready: { ...s.ready, [id]: ready } })),
  setSceneError: (sceneError) => set({ sceneError }),
  setModelError: (slug) => set((s) => (s.modelErrors[slug] ? s : { modelErrors: { ...s.modelErrors, [slug]: true } })),
  setHandoff: (handoff) => set({ handoff }),
}))
