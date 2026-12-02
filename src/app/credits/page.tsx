import type { Metadata } from 'next'
import { SiteFooter } from '@/components/site/SiteFooter'
import { SiteHeader } from '@/components/site/SiteHeader'
import { Credits } from '@/components/ui/Credits'
import { CARS } from '@/data/cars'

export const metadata: Metadata = {
  title: 'Credits',
  description: 'Credits and licences for the 3D models and photography used on Open Showroom.',
  alternates: { canonical: '/credits' },
  robots: { index: false },
}

export default function CreditsPage() {
  return (
    <>
      <SiteHeader />
      <main className="px-[var(--margin)] pt-12 md:pt-20">
        <h1 className="font-display text-4xl leading-none md:text-6xl">Credits</h1>
        <div className="mt-10 max-w-2xl space-y-8">
          <section>
            <h2 className="text-xl font-semibold">3D models</h2>
            <Credits credits={CARS.map((c) => c.credit)} className="mt-3 !text-base" />
          </section>
          <section>
            <h2 className="text-xl font-semibold">Locations and lighting</h2>
            <p className="mt-3 text-base leading-relaxed text-fg-muted">Studio, sunset, city and warehouse environments from Poly Haven, released as CC0 (public domain).</p>
          </section>
          <section>
            <h2 className="text-xl font-semibold">Specifications</h2>
            <p className="mt-3 text-base leading-relaxed text-fg-muted">
              Manufacturer figures are taken from each maker’s official website, with the source and date shown beside them. Open Showroom is an independent project and is not affiliated with any car manufacturer.
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
