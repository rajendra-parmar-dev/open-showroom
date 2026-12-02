import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Open Showroom',
    short_name: 'Showroom',
    description: 'A virtual car studio in the browser.',
    start_url: '/',
    display: 'standalone',
    background_color: '#D9DCDF',
    theme_color: '#D9DCDF',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }],
  }
}
