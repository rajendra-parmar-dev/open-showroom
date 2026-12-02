// Finds which material covers a car's outer side panels: counts vertices near
// the widest point at door height. Usage: node scripts/find-body.mjs <file.glb>
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { getBounds } from '@gltf-transform/functions'
import draco3d from 'draco3dgltf'

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule() })
const doc = await io.read(process.argv[2])
const scene = doc.getRoot().listScenes()[0]
const b = getBounds(scene)
const [w, h] = [b.max[0] - b.min[0], b.max[1] - b.min[1]]
const score = new Map()
scene.traverse((node) => {
  const mesh = node.getMesh()
  if (!mesh) return
  const m = node.getWorldMatrix()
  for (const p of mesh.listPrimitives()) {
    const pos = p.getAttribute('POSITION')
    const name = `${p.getMaterial()?.getName()} #${doc.getRoot().listMaterials().indexOf(p.getMaterial())}`
    let n = 0
    const v = [0, 0, 0]
    for (let i = 0; i < pos.getCount(); i++) {
      pos.getElement(i, v)
      const x = m[0] * v[0] + m[4] * v[1] + m[8] * v[2] + m[12]
      const y = m[1] * v[0] + m[5] * v[1] + m[9] * v[2] + m[13]
      const fx = (x - b.min[0]) / w
      const fy = (y - b.min[1]) / h
      if ((fx < 0.06 || fx > 0.94) && fy > 0.3 && fy < 0.6) n++
    }
    score.set(name, (score.get(name) ?? 0) + n)
  }
})
for (const [k, n] of [...score].sort((a, b) => b[1] - a[1]).slice(0, 6)) console.log(String(n).padStart(7), k)
