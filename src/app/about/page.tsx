import type { Metadata } from 'next'
import Link from 'next/link'
import { SiteFooter } from '@/components/site/SiteFooter'
import { SiteHeader } from '@/components/site/SiteHeader'

export const metadata: Metadata = {
  title: 'About',
  description: 'What Open Showroom is and how it works: a 3D car studio built with Three.js that runs in any modern browser.',
  alternates: { canonical: '/about' },
}

const SECTIONS = [
  {
    title: 'What it is',
    body: [
      'Open Showroom is a virtual car studio that runs in the browser, with nothing to install. Each car can be turned around, repainted, toured feature by feature and viewed from the driver’s seat.',
      'The line-up is Toyota’s, with specifications taken from Toyota India’s published figures. The 3D models are community-made and credited on the Credits page. Open Showroom is independent and not affiliated with Toyota.',
    ],
  },
  {
    title: 'How it is made',
    body: [
      'Everything you see is drawn live with Three.js, the standard library for 3D on the web. Each car is a compressed 3D model whose paint, glass, lights and camera positions are set up for the showroom.',
      'The lighting copies a photo studio: a soft environment light, long light strips that draw highlights along the paint, a glossy clear coat and a soft shadow under the tyres.',
    ],
  },
  {
    title: 'Made for every screen',
    body: [
      'The layout and camera adapt to the shape of your screen, so the car is never cropped on a phone. Every control works with a keyboard and a screen reader, and the site respects your device’s reduced-motion and dark-mode settings.',
    ],
  },
]

export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main className="w-full px-[var(--margin)] pt-12 md:pt-20">
        <h1 className="font-display max-w-3xl text-[2.25rem] leading-[1.05] md:text-6xl">About Open Showroom</h1>
        <div className="mt-12 grid max-w-3xl gap-12">
          {SECTIONS.map((s) => (
            <section key={s.title}>
              <h2 className="text-xl font-semibold">{s.title}</h2>
              {s.body.map((p) => (
                <p key={p.slice(0, 24)} className="mt-3 text-lg leading-relaxed text-fg-muted">
                  {p}
                </p>
              ))}
            </section>
          ))}
          <Link href="/#cars" className="flex min-h-11 w-fit items-center rounded-button bg-fg px-5 text-sm font-medium text-surface">
            Browse the cars
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
