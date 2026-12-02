import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="mx-auto grid min-h-dvh max-w-xl place-content-center gap-4 px-4">
      <h1 className="font-display text-3xl">Not in the studio</h1>
      <p className="text-base leading-relaxed text-fg-muted">There is no car at this address.</p>
      <Link href="/" className="w-fit rounded-button bg-fg px-4 py-2.5 text-sm font-medium text-surface">
        See all cars
      </Link>
    </main>
  )
}
