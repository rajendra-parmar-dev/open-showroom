import type { Credit } from '@/data/cars'
import { STUDIO_CREDIT } from '@/data/credits'

/**
 * Asset credits. Licensed car models (CC BY) must be credited wherever they are
 * shown; the studio HDR is CC0 and is credited only in the catalog footer, as a courtesy.
 */
export function Credits({ credits, className = '' }: { credits: (Credit | undefined)[]; className?: string }) {
  const list = credits.filter((c): c is Credit => !!c)
  if (list.length === 0) return null
  return (
    <ul className={`space-y-1 text-sm leading-snug text-fg-muted ${className}`}>
      {list.map((c) => (
        <li key={c.href}>
          {c.label}:{' '}
          <a className="underline decoration-fg/30 underline-offset-2 hover:decoration-fg" href={c.href} target="_blank" rel="noreferrer">
            {c.title}
          </a>{' '}
          by {c.author},{' '}
          <a className="underline decoration-fg/30 underline-offset-2 hover:decoration-fg" href={c.licenseHref} target="_blank" rel="noreferrer">
            {c.license}
          </a>
        </li>
      ))}
    </ul>
  )
}

export { STUDIO_CREDIT }
