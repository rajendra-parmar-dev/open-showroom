// Prints world bounds of nodes whose name matches a pattern. Usage: node scripts/inspect-nodes.mjs <file.glb> <regex>
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { getBounds } from '@gltf-transform/functions'
import draco3d from 'draco3dgltf'

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule() })
const doc = await io.read(process.argv[2])
const re = new RegExp(process.argv[3], 'i')
const f = (v) => v.map((n) => n.toFixed(3)).join(', ')
for (const node of doc.getRoot().listNodes()) {
  if (!node.getMesh() || !re.test(node.getName())) continue
  const b = getBounds(node)
  const mats = node.getMesh().listPrimitives().map((p) => p.getMaterial()?.getName()).join('/')
  console.log(node.getName().padEnd(30), 'min', f(b.min), '| max', f(b.max), '|', mats)
}
