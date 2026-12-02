/** Public URL of the site. Netlify sets URL (production) and DEPLOY_PRIME_URL (previews) at build time. */
export const siteUrl = process.env.URL ?? process.env.DEPLOY_PRIME_URL ?? 'http://localhost:3000'
