import Link from 'next/link'
import { Credits } from '@/components/ui/Credits'
import { CARS } from '@/data/cars'
import { Logo } from './Logo'

export function SiteFooter() {
  return (
    <footer className="mt-32 border-t border-fg/12">
      <div className="grid gap-12 px-[var(--margin)] pt-16 pb-12 md:grid-cols-12">
        <div className="space-y-4 md:col-span-5">
          <Logo />
          <p className="max-w-sm text-base leading-relaxed text-fg-muted">
            A virtual car studio in the browser. Turn each car around, change its paint, tour its features and sit inside, on any screen.
          </p>
          <Link href={`/cars/${CARS[0].slug}`} className="inline-flex min-h-11 items-center rounded-button bg-fg px-5 text-sm font-medium text-surface">
            Open the showroom
          </Link>
        </div>
        <nav aria-label="Cars" className="md:col-span-3 md:col-start-7">
          <h2 className="text-sm font-semibold">Cars</h2>
          <ul className="mt-4 space-y-3 text-base text-fg-muted">
            {CARS.map((car) => (
              <li key={car.slug}>
                <Link href={`/cars/${car.slug}`} className="hover:text-fg">
                  {car.name} <span className="text-sm">· {car.bodyStyle}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Explore" className="md:col-span-3">
          <h2 className="text-sm font-semibold">Explore</h2>
          <ul className="mt-4 space-y-3 text-base text-fg-muted">
            <li>
              <Link href="/#cars" className="hover:text-fg">
                The line-up
              </Link>
            </li>
            <li>
              <Link href="/#how-it-works" className="hover:text-fg">
                How it works
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-fg">
                About this project
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      {/* The wordmark, set as large as the screen allows. */}
      <p aria-hidden className="footer-wordmark font-display px-[var(--margin)] leading-[0.8] whitespace-nowrap select-none">
        Open Showroom
      </p>

      <div className="border-t border-fg/12">
        <div className="flex flex-col gap-2 px-[var(--margin)] py-6 text-sm text-fg-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Open Showroom</p>
          <p>A concept project. The cars are original designs, not vehicles on sale.</p>
        </div>
        <Credits credits={CARS.map((c) => c.credit)} className="px-[var(--margin)] pb-6" />
      </div>
    </footer>
  )
}
