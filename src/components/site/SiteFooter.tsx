import Link from 'next/link'
import { Credits } from '@/components/ui/Credits'
import { CARS } from '@/data/cars'
import { Logo } from './Logo'

export function SiteFooter() {
  const year = 2026
  return (
    <footer className="mt-24 border-t border-fg/12 bg-surface-floor/40">
      <div className="mx-auto grid max-w-[1600px] gap-10 px-[var(--margin)] py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3 lg:col-span-2">
          <Logo />
          <p className="max-w-sm text-sm leading-relaxed text-fg-muted">
            A virtual car studio in the browser. Turn each car around, change its paint, tour its features and sit inside, on any screen.
          </p>
        </div>
        <nav aria-label="Cars">
          <h2 className="text-sm font-semibold">Cars</h2>
          <ul className="mt-3 space-y-2 text-sm text-fg-muted">
            {CARS.map((car) => (
              <li key={car.slug}>
                <Link href={`/cars/${car.slug}`} className="hover:text-fg">
                  {car.name} <span className="text-fg-muted/80">· {car.bodyStyle}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Explore">
          <h2 className="text-sm font-semibold">Explore</h2>
          <ul className="mt-3 space-y-2 text-sm text-fg-muted">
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
      <div className="border-t border-fg/12">
        <div className="mx-auto flex max-w-[1600px] flex-col gap-2 px-[var(--margin)] py-5 text-sm text-fg-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} Open Showroom</p>
          <p>A concept project. The cars are original designs, not vehicles on sale.</p>
        </div>
        <Credits credits={CARS.map((c) => c.credit)} className="mx-auto max-w-[1600px] px-[var(--margin)] pb-5" />
      </div>
    </footer>
  )
}
