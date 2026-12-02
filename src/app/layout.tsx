import type { Metadata, Viewport } from 'next'
import { Archivo } from 'next/font/google'
import { preload } from 'react-dom'
import { StageMount } from '@/components/three/StageMount'
import { siteUrl } from '@/lib/site'
import './globals.css'

// One family at two widths. The 'wdth' axis is what lets `.font-display` reach 125.
const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-archivo',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'Open Showroom', template: '%s · Open Showroom' },
  description: 'Explore India’s popular cars in 3D: official colours and specifications, a feature tour and the view from the driver’s seat.',
  applicationName: 'Open Showroom',
  openGraph: {
    siteName: 'Open Showroom',
    title: 'Open Showroom',
    description: 'Explore India’s popular cars in 3D, in their official colours and with the makers’ own specifications.',
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'A Toyota Land Cruiser 300 in Precious White Pearl in the studio' }],
    type: 'website',
  },
  twitter: { card: 'summary_large_image', images: ['/og.jpg'] },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#D9DCDF' },
    { media: '(prefers-color-scheme: dark)', color: '#1B1F24' },
  ],
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  // Start fetching the studio lighting with the HTML, before any 3D code runs.
  preload('/hdri/studio-1k.hdr', { as: 'fetch', crossOrigin: 'anonymous' })
  return (
    <html lang="en" className={archivo.variable}>
      <body>
        {/* One shared WebGL canvas, fixed behind the page; it survives navigation. */}
        <StageMount />
        {children}
      </body>
    </html>
  )
}
