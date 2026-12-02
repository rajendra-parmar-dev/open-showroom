// Downloads a model through Sketchfab's official Download API.
// Token: the file .sketchfab-token (git-ignored) or SKETCHFAB_TOKEN.
// Usage: node scripts/sketchfab-download.mjs <model-uid> <output-folder>
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const [uid, outDir] = process.argv.slice(2)
if (!uid || !outDir) throw new Error('Usage: node scripts/sketchfab-download.mjs <model-uid> <output-folder>')
const token = (process.env.SKETCHFAB_TOKEN ?? (await readFile('.sketchfab-token', 'utf8').catch(() => ''))).trim()
if (!token) throw new Error('No token: put your Sketchfab API token in .sketchfab-token')

const headers = { Authorization: `Token ${token}` }
const info = await (await fetch(`https://api.sketchfab.com/v3/models/${uid}`, { headers })).json()
console.log(`${info.name} by ${info.user?.displayName} | license: ${info.license?.label ?? 'unknown'} | downloadable: ${info.isDownloadable}`)
if (!info.isDownloadable) process.exit(2)

const res = await fetch(`https://api.sketchfab.com/v3/models/${uid}/download`, { headers })
if (!res.ok) throw new Error(`Download API ${res.status}: ${await res.text()}`)
const links = await res.json()
const pick = links.glb ?? links.gltf
const ext = links.glb ? 'glb' : 'zip'
const file = await fetch(pick.url)
await mkdir(outDir, { recursive: true })
const out = join(outDir, `model.${ext}`)
await writeFile(out, Buffer.from(await file.arrayBuffer()))
await writeFile(join(outDir, 'source.json'), JSON.stringify({ uid, name: info.name, author: info.user?.displayName, profile: info.user?.profileUrl, license: info.license?.label, licenseUrl: info.license?.url, url: info.viewerUrl }, null, 2))
console.log(`saved ${out} (${(pick.size / 1e6).toFixed(1)} MB)`)
