import type { MetadataRoute } from 'next'
import { CARS } from '@/data/cars'
import { siteUrl } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${siteUrl}/`, changeFrequency: 'monthly', priority: 1 },
    { url: `${siteUrl}/about`, changeFrequency: 'yearly', priority: 0.5 },
    ...CARS.map((car) => ({ url: `${siteUrl}/cars/${car.slug}`, changeFrequency: 'monthly' as const, priority: 0.8 })),
  ]
}
