'use client'

import Link from 'next/link'
import { useEffect } from 'react'

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="mx-auto grid min-h-dvh max-w-xl place-content-center gap-4 px-4">
      <h1 className="font-display text-3xl">Something went wrong</h1>
      <p className="text-base leading-relaxed text-fg-muted">The page hit an unexpected error. Try again, or go back to the catalog.</p>
      <div className="flex gap-2">
        <button type="button" onClick={reset} className="rounded-button bg-fg px-4 py-2.5 text-sm font-medium text-surface">
          Try again
        </button>
        <Link href="/" className="rounded-button border border-fg/12 px-4 py-2.5 text-sm font-medium">
          See all cars
        </Link>
      </div>
    </main>
  )
}
