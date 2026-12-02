import type { NextConfig } from 'next'

const YEAR = 'public, max-age=31536000, immutable'
const WEEK = 'public, max-age=604800'

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The dev badge sits on top of the paint swatches in the bottom-left corner.
  devIndicators: false,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  // Defined here rather than in a host's config file, so Vercel and Netlify both apply them.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
        ],
      },
      // Heavy 3D assets never change in place (rename the file when they do).
      { source: '/hdri/:file*', headers: [{ key: 'Cache-Control', value: YEAR }] },
      { source: '/draco/:file*', headers: [{ key: 'Cache-Control', value: YEAR }] },
      { source: '/models/:file*', headers: [{ key: 'Cache-Control', value: YEAR }] },
      // Posters and link previews are regenerated now and then.
      { source: '/cars/:file.jpg', headers: [{ key: 'Cache-Control', value: WEEK }] },
      { source: '/og/:file*', headers: [{ key: 'Cache-Control', value: WEEK }] },
    ]
  },
}

export default nextConfig
