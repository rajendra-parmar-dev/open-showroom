// Prints where a GLB's parts are (world-space bounds per material), to place
// cameras and hotspots on a real model. Usage: node scripts/inspect-model.mjs <file.glb>
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { getBounds } from '@gltf-transform/functions'
import draco3d from 'draco3dgltf'

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule() })
const doc = await io.read(process.argv[2])
const scene = doc.getRoot().getDefaultScene() ?? doc.getRoot().listScenes()[0]
const all = getBounds(scene)
const f = (v) => v.map((n) => n.toFixed(3)).join(', ')
console.log('scene bounds min', f(all.min), 'max', f(all.max))

const byMaterial = new Map()
scene.traverse((node) => {
  const mesh = node.getMesh()
  if (!mesh) return
  const b = getBounds(node)
  for (const prim of mesh.listPrimitives()) {
    const name = prim.getMaterial()?.getName() || '(none)'
    const cur = byMaterial.get(name) ?? { min: [...b.min], max: [...b.max], nodes: [] }
    for (let i = 0; i < 3; i++) {
      cur.min[i] = Math.min(cur.min[i], b.min[i])
      cur.max[i] = Math.max(cur.max[i], b.max[i])
    }
    cur.nodes.push(node.getName())
    byMaterial.set(name, cur)
  }
})
for (const [name, b] of byMaterial) console.log(name.padEnd(24), 'min', f(b.min), '| max', f(b.max), '|', b.nodes.length, 'nodes e.g.', b.nodes.slice(0, 3).join(', '))
