// Searches Sketchfab for downloadable models through the official API.
// Usage: node scripts/sketchfab-search.mjs "query one" "query two" ...
import { readFile } from 'node:fs/promises'

const token = (process.env.SKETCHFAB_TOKEN ?? (await readFile('.sketchfab-token', 'utf8').catch(() => ''))).trim()
const headers = token ? { Authorization: `Token ${token}` } : {}

for (const q of process.argv.slice(2)) {
  const url = `https://api.sketchfab.com/v3/search?type=models&downloadable=true&count=8&q=${encodeURIComponent(q)}`
  const res = await fetch(url, { headers })
  const data = await res.json()
  console.log(`\n## ${q}`)
  for (const m of data.results ?? []) {
    const tags = (m.tags ?? []).map((t) => t.name).join(' ')
    const flags = [/meshy|ai-generated|tripo/i.test(tags + m.description) ? 'AI' : '', /gta|mod\b|bhp3d/i.test(tags + m.user?.username + m.description) ? 'GAME-RIP?' : '']
      .filter(Boolean)
      .join(',')
    console.log(`${m.uid} | ${m.name.slice(0, 48).padEnd(48)} | ${m.user?.username?.slice(0, 18).padEnd(18)} | ${(m.license?.label ?? '?').padEnd(34)} | ${String(m.faceCount).padStart(8)} faces | ${flags}`)
  }
}
