/**
 * Public URL of the site, used for canonical URLs, the sitemap and link-preview
 * images (which must be absolute). Set NEXT_PUBLIC_SITE_URL to use a custom domain.
 */
function resolveSiteUrl() {
  const env = process.env
  if (env.NEXT_PUBLIC_SITE_URL) return env.NEXT_PUBLIC_SITE_URL
  // Vercel: the production domain in production, this deployment's own URL in previews.
  if (env.VERCEL_ENV === 'production' && env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`
  if (env.VERCEL_URL) return `https://${env.VERCEL_URL}`
  // Netlify: production URL, then the deploy preview URL.
  if (env.URL) return env.URL
  if (env.DEPLOY_PRIME_URL) return env.DEPLOY_PRIME_URL
  return 'http://localhost:3000'
}

export const siteUrl = resolveSiteUrl()
