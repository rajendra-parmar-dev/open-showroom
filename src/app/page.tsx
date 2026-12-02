import type { Metadata } from 'next'
import { CatalogGrid } from '@/components/catalog/CatalogGrid'
import { Credits } from '@/components/ui/Credits'
import { STUDIO_CREDIT } from '@/data/credits'
import { CARS } from '@/data/cars'

export const metadata: Metadata = {
  title: 'Open Showroom',
  description: 'Three original cars in one virtual studio. Pick one, change its paint, tour its features and sit inside the cabin, right in the browser.',
  alternates: { canonical: '/' },
}

export default function Home() {
  return (
    <main className="mx-auto min-h-dvh w-full max-w-[1600px] px-[var(--margin)] pt-[max(var(--margin),env(safe-area-inset-top))] pb-16">
      <header className="flex flex-col gap-3 py-6 md:py-10">
        <h1 className="font-display text-[1.75rem] leading-none md:text-5xl">Open Showroom</h1>
        <p className="max-w-xl text-lg leading-relaxed text-fg-muted">
          Three original cars in one studio. Choose one to change its paint, tour its features and sit inside.
        </p>
      </header>
      <CatalogGrid />
      <footer className="mt-16 border-t border-fg/12 pt-6">
        <Credits credits={[...CARS.map((c) => c.credit), STUDIO_CREDIT]} />
      </footer>
    </main>
  )
}
