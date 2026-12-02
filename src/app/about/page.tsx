import type { Metadata } from 'next'
import Link from 'next/link'
import { SiteFooter } from '@/components/site/SiteFooter'
import { SiteHeader } from '@/components/site/SiteHeader'
import { CARS } from '@/data/cars'

export const metadata: Metadata = {
  title: 'About us',
  description: 'Open Showroom lets you explore India’s most popular cars in 3D, in their official colours and with the makers’ own specifications, before you visit a dealer.',
  alternates: { canonical: '/about' },
}

const BRANDS = [...new Set(CARS.map((c) => c.brand).filter(Boolean))].join(', ').replace(/, ([^,]*)$/, ' and $1')

const SECTIONS = [
  {
    title: 'Who we are',
    body: [
      'Open Showroom is an online car showroom for India. We bring the cars people are shopping for into one place and let you look at each of them properly: walk around it, open it up, change its colour and sit in the driver’s seat, from your phone or laptop.',
      `Today you can explore ${CARS.length} cars from ${BRANDS}, from a compact SUV to a full-size off-roader, and we keep adding more.`,
    ],
  },
  {
    title: 'Why we started',
    body: [
      'Brochures and photos show a car from its best angle. A showroom visit shows you one colour, on one day, with a salesperson beside you. We wanted a calm place to take your time first: to see how the bronze looks against the white, how high the bonnet sits and how much room there is behind the wheel, so that when you do visit a dealer you already know what you want to see.',
    ],
  },
  {
    title: 'Figures you can trust',
    body: [
      'Every specification on Open Showroom comes from the maker’s own Indian website or press release, and each car shows its source and the date we last checked it. Colours carry their official names, and only the colours a car is actually sold in are offered.',
      'Where a maker doesn’t publish a figure, we say so rather than guess.',
    ],
  },
  {
    title: 'Independent',
    body: [
      'We don’t sell cars and no maker pays us to feature theirs, so every car gets the same studio, the same lighting and the same attention. Car names and logos belong to their makers. For prices, offers and test drives, contact your nearest authorised dealer.',
    ],
  },
]

export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main className="w-full px-[var(--margin)] pt-12 md:pt-20">
        <p className="text-sm font-medium tracking-wide text-fg-muted uppercase">About us</p>
        <h1 className="font-display mt-3 max-w-3xl text-[2.25rem] leading-[1.05] md:text-6xl">Get to know a car before you visit the dealer.</h1>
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
