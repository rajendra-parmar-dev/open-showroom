import Link from 'next/link'

/** Wordmark with a small car-profile mark; links home. */
export function Logo({ className = '' }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-2.5 ${className}`} aria-label="Open Showroom, home">
      <svg viewBox="0 0 32 32" className="size-7 shrink-0" aria-hidden>
        <rect width="32" height="32" rx="8" fill="var(--text)" />
        <path d="M5 19.5c0-1.4.9-2.6 2.3-2.9l3.6-.8 3-3.4c.7-.8 1.6-1.2 2.6-1.2h3.6c1.1 0 2.1.5 2.8 1.4l2 2.8 1.7.5c.9.3 1.5 1.1 1.5 2.1v1.6c0 .8-.6 1.4-1.4 1.4H6.4c-.8 0-1.4-.6-1.4-1.4Z" fill="var(--surface)" />
        <circle cx="10.5" cy="21" r="2.6" fill="var(--text)" stroke="var(--surface)" strokeWidth="1.2" />
        <circle cx="22.5" cy="21" r="2.6" fill="var(--text)" stroke="var(--surface)" strokeWidth="1.2" />
      </svg>
      <span className="font-display text-lg leading-none">Open Showroom</span>
    </Link>
  )
}
