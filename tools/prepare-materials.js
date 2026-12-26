// Optional, offline rebuild of the embedded CC0 surfaces. Input names,
// versions and credits are in docs/MATERIALS.md. No network access.
import { readFileSync, existsSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'

const root = process.argv[2]
if (!root) throw Error('Pass a directory containing the original 1K JPEG maps')
const sharp = createRequire(import.meta.url)('sharp')
const header = '// WebP encodings of CC0 materials by Poly Haven. See docs/MATERIALS.md for sources.\n'
const embedded = (key, file) =>
  'export const ' + key + " = 'data:image/webp;base64," + file.toString('base64') + "'\n"

async function images(entries) {
  let source = header
  for (const [key, id] of Object.entries(entries)) {
    for (const normal of [false, true]) {
      if (key === 'grass' && normal) continue
      const suffix = normal ? 'nor_gl' : 'diff'
      const original = join(root, id + '_' + suffix + '_1k.jpg')
      const file = existsSync(original)
        ? original
        : join(root, id + '-' + (normal ? 'nor_gl' : 'Diffuse') + '.jpg')
      const result = await sharp(file)
        .resize(normal ? 512 : 768)
        .webp({ quality: normal ? 83 : 84, effort: 6 })
        .toBuffer()
      source += embedded(key + (normal ? 'Normal' : ''), result)
    }
  }
  return source
}

// Combine the grass fiber contrast and normal offsets in a single
// sample. Green stores local response, red and blue add the tangent
// components. See the ground shader in src/pavement-finish.js.
async function grass() {
  const read = (key) =>
    sharp(join(root, 'Grass005_1K-JPG_' + key + '.jpg'))
      .removeAlpha()
      .raw()
      .toBuffer()
  const [rgb, ao, normal] = await Promise.all(['Color', 'AmbientOcclusion', 'NormalGL'].map(read))
  const width = 1024
  const data = Buffer.alloc(width * width * 3)
  for (const channel of [rgb, ao, normal]) assert.equal(channel.length, data.length)
  for (let k = 0; k < data.length; k += 3) {
    const v = Math.max(22, Math.min(242, 126 + (ao[k] - 156) * 0.63 + (rgb[k + 1] - 132) * 1.12))
    data[k] = Math.min(255, Math.max(0, v + (normal[k] - 126) * 2.32))
    data[k + 1] = v
    data[k + 2] = Math.min(255, Math.max(0, v + (normal[k + 1] - 128) * 2.35))
  }
  const result = await sharp(data, { raw: { width, height: width, channels: 3 } })
    .resize(736)
    .webp({ quality: 78, effort: 6 })
    .toBuffer()
  return (
    '// Packed daylight lawn response from ambientCG Grass 005, CC0. See docs/MATERIALS.md.\n' +
    embedded('cutLawn', result)
  )
}
const pavement =
  (await images({ grass: 'grass_ground', asphalt: 'clean_asphalt', concrete: 'granular_concrete' })) +
  (await grass())
const interior = await images({
  oak: 'oak_veneer_03',
  deck: 'hinoki_planks',
  wood: 'wooden_floor_02',
  stone: 'terrazzo_tiles',
  plaster: 'white_plaster_02',
  rubber: 'rubber_tiles',
  leather: 'leather_white',
})
for (const [path, text] of [
  ['src/pavement-data.js', pavement],
  ['src/interior/finish-data.js', interior],
]) {
  if (process.argv.includes('--check'))
    assert.ok(readFileSync(path, 'utf8') === text, 'Different encoding in ' + path)
  else writeFileSync(path, text)
  console.log(path, text.length)
}
