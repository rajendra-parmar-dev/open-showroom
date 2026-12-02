import { type NextRequest, NextResponse } from 'next/server'
import { CARS } from '@/data/cars'

const KNOWN = new Set(CARS.map((c) => c.slug))

/**
 * Car pages are prerendered and stream from a static shell, so by the time the
 * page could call notFound() the 200 status has already been sent. Unknown car
 * slugs are caught here first and rewritten to a path with no route, which
 * renders the not-found page with a real 404.
 */
export function proxy(request: NextRequest) {
  const slug = request.nextUrl.pathname.split('/')[2]
  // /cars/<slug>.jpg are poster images in public/, not pages.
  if (slug && !slug.includes('.') && !KNOWN.has(slug)) return NextResponse.rewrite(new URL('/unknown-car', request.url))
  return NextResponse.next()
}

export const config = { matcher: '/cars/:slug' }
