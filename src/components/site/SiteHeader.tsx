'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { CARS } from '@/data/cars'
import { Logo } from './Logo'

const NAV = [
  { href: '/#cars', label: 'Cars' },
  { href: '/#how-it-works', label: 'How it works' },
  { href: '/about', label: 'About us' },
]

const scrolledStore = {
  subscribe: (cb: () => void) => {
    window.addEventListener('scroll', cb, { passive: true })
    return () => window.removeEventListener('scroll', cb)
  },
  get: () => window.scrollY > 8,
  server: () => false,
}

/** Sticky site header: wordmark, navigation, and a menu on phones. Its rule appears once the page scrolls. */
export function SiteHeader() {
  const scrolled = useSyncExternalStore(scrolledStore.subscribe, scrolledStore.get, scrolledStore.server)
  const pathname = usePathname()
  // The phone menu belongs to the page it was opened on, so navigating closes it.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === pathname
  const setOpen = (value: boolean | ((v: boolean) => boolean)) =>
    setOpenOn((prev) => {
      const next = typeof value === 'function' ? value(prev === pathname) : value
      return next ? pathname : null
    })

  // Escape closes the phone menu.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpenOn(null)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header
      className={`sticky top-0 z-40 border-b bg-surface pt-[env(safe-area-inset-top)] transition-colors duration-300 ${scrolled || open ? 'border-fg/12' : 'border-transparent'}`}
    >
      <div className="mx-auto flex h-16 items-center justify-between gap-6 px-[var(--margin)]">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="button-quiet rounded-button px-3 py-2 text-sm font-medium" aria-current={pathname === item.href ? 'page' : undefined}>
              {item.label}
            </Link>
          ))}
          <Link href={`/cars/${CARS[0].slug}`} className="ml-3 rounded-button bg-fg px-4 py-2 text-sm font-medium text-surface">
            Open the showroom
          </Link>
        </nav>
        <button
          type="button"
          className="button-quiet -mr-2 flex min-h-11 items-center gap-2 rounded-button px-3 text-sm font-medium md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
      </div>
      {open && (
        <nav id="mobile-menu" aria-label="Main" className="border-t border-fg/12 px-[var(--margin)] pt-2 pb-4 md:hidden">
          <ul className="flex flex-col">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="flex min-h-12 items-center text-base font-medium" onClick={() => setOpen(false)}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link href={`/cars/${CARS[0].slug}`} className="mt-2 flex min-h-11 items-center justify-center rounded-button bg-fg text-sm font-medium text-surface">
            Open the showroom
          </Link>
        </nav>
      )}
    </header>
  )
}
