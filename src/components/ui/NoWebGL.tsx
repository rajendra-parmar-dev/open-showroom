import Image from 'next/image'
import type { SceneError } from '@/store/useStage'

const MESSAGES = {
  unsupported: 'Your browser can’t display 3D graphics. Try the latest Chrome, Edge, Firefox or Safari.',
  crashed: 'The 3D view stopped working. Reload the page to try again.',
  'context-lost': 'The graphics card reset and the 3D view was lost. Reload the page to bring it back.',
} as const

/** Shown in place of the 3D view: a still of the car and a plain explanation. */
export function NoWebGL({ reason, poster, alt }: { reason: 'unsupported' | Exclude<SceneError, null>; poster: string; alt: string }) {
  return (
    <div className="absolute inset-0 grid place-items-center p-4">
      <div className="w-full max-w-xl">
        <p role="alert" className="text-base font-medium">
          {MESSAGES[reason]}
        </p>
        {reason !== 'unsupported' && (
          <button type="button" className="mt-3 min-h-11 rounded-button bg-fg px-4 text-sm font-medium text-surface" onClick={() => window.location.reload()}>
            Reload page
          </button>
        )}
        <Image src={poster} alt={alt} width={1200} height={900} className="mt-4 h-auto w-full rounded-panel border border-fg/12" />
      </div>
    </div>
  )
}
