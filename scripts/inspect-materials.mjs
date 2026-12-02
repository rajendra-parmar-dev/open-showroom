// Prints material properties to tell paint, glass and lamps apart when names don't.
// Usage: node scripts/inspect-materials.mjs <file.glb>
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import draco3d from 'draco3dgltf'

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule() })
const doc = await io.read(process.argv[2])
const tri = new Map()
for (const mesh of doc.getRoot().listMeshes())
  for (const p of mesh.listPrimitives()) {
    const m = p.getMaterial()
    if (!m) continue
    const n = (p.getIndices()?.getCount() ?? p.getAttribute('POSITION').getCount()) / 3
    tri.set(m, (tri.get(m) ?? 0) + n)
  }
for (const m of doc.getRoot().listMaterials()) {
  const c = m.getBaseColorFactor().map((v) => v.toFixed(2)).join(',')
  const e = m.getEmissiveFactor().map((v) => v.toFixed(1)).join(',')
  const ext = m.listExtensions().map((x) => x.extensionName.replace('KHR_materials_', '')).join(' ')
  console.log(`${m.getName().slice(0, 28).padEnd(28)} alpha=${m.getAlphaMode().padEnd(6)} a=${m.getBaseColorFactor()[3].toFixed(2)} rgb=${c} met=${m.getMetallicFactor().toFixed(2)} rough=${m.getRoughnessFactor().toFixed(2)} emis=${e} tex=${m.getBaseColorTexture() ? 'y' : 'n'} tris=${Math.round(tri.get(m) ?? 0)} ${ext}`)
}
