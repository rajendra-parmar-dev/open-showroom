import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ShowroomClient from '@/components/showroom/ShowroomClient'
import { CARS, getCar } from '@/data/cars'

export function generateStaticParams() {
  return CARS.map((car) => ({ slug: car.slug }))
}

export async function generateMetadata({ params }: PageProps<'/cars/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const car = getCar(slug)
  if (!car) return {}
  const title = `${car.name}, ${car.bodyStyle.toLowerCase()}`
  return {
    title,
    description: `${car.description} Explore it in 3D: change the paint, tour the features and sit inside.`,
    alternates: { canonical: `/cars/${car.slug}` },
    openGraph: {
      title: `${car.name} · Open Showroom`,
      description: car.tagline,
      images: [{ url: `/og/${car.slug}.jpg`, width: 1200, height: 630, alt: `The ${car.name} in the studio` }],
    },
    twitter: { card: 'summary_large_image', images: [`/og/${car.slug}.jpg`] },
  }
}

// Reads the URL at the top of the page. Every known car is prerendered, so this
// never blocks a real navigation; unknown slugs are turned into a 404 by src/proxy.ts.
export const instant = false

export default async function CarPage({ params }: PageProps<'/cars/[slug]'>) {
  const { slug } = await params
  if (!getCar(slug)) notFound()
  return <ShowroomClient slug={slug} />
}
