import { BoxGeometry } from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'

// Restrict the cut to upholstery at the scale of individual seats.
// Leave full-width frames, bedding, storage bins and shirts alone.
export function cushionShape({ mat, w, h, d }) {
  if (!mat.startsWith('fabric ') || w < 0.491 || w > 1.234) return null
  if (h >= 0.143 && h <= 0.382 && d >= 0.409 && d <= 0.921) return h / d > 0.379 ? 'ottoman' : 'cushion'
  if (d >= 0.109 && d <= 0.291 && h >= 0.302 && h <= 0.84) return 'backrest'
  return null
}

// Sample a rounded, tensioned cover in a unit box. Sewn corners have
// different bend radii across the broad face and across the thickness.
// Each seat shares its mesh with the other seats on this floor.
export function paddedSurface(kind, compact) {
  const back = kind === 'backrest',
    deep = kind === 'ottoman'
  const n = compact ? 6 : 10
  const mesh = new BoxGeometry(1, 1, 1, n, compact ? 4 : 6, n)
  // Weld all six sides before evaluating normals. The shader applies
  // the fabric in physical units and doesn't need a UV seam.
  mesh.deleteAttribute('normal')
  mesh.deleteAttribute('uv')
  const geo = mergeVertices(mesh)
  mesh.dispose()
  const pos = geo.attributes.position
  const ease = (t) => 0.5 * Math.sin(Math.PI * t)
  const radius = [back ? 0.072 : 0.052, deep ? 0.078 : 0.155, back ? 0.091 : 0.064]
  const { abs, min, max, sin, cos, exp } = Math
  for (let i = 0; i < pos.count; i++) {
    const q = [ease(pos.getX(i)), ease(pos.getY(i)), ease(pos.getZ(i))]
    const excess = q.map((v, k) => Math.sign(v) * max(0, 1 - (0.5 - abs(v)) / radius[k]))
    const norm = Math.hypot(...excess)
    const [x, y, z] = q.map((v, k) => v + radius[k] * excess[k] * (1 / norm - 1))
    const a = max(0, 1 - 4 * x * x),
      b = max(0, 1 - 4 * z * z),
      t = max(0, 1 - 4 * y * y)
    // The core holds the sides out. Round off the crown, with a
    // shallow hollow near the center of the sitting surface.
    const bulge = 1 - (deep ? 0.035 : 0.074) * (1 - a * b)
    const dip = back || deep ? 0 : 0.052 * exp(-15 * (x * x + (z + 0.064) * (z + 0.064)))
    const pucker = (sin(42 * x + 3 * z) + 0.524 * cos(31 * z - 5 * x)) * min(1, (2 - a - b) * 1.2)
    const seam = exp(-380 * (y - 0.227) * (y - 0.227))
    const wrap = 1 - (0.012 + 0.004 * pucker + 0.005 * seam) * (1 - t)
    const top = y * (bulge - (y > 0 ? dip : 0)) + 0.0029 * pucker
    pos.setXYZ(i, x * wrap, top, z * wrap)
  }
  geo.computeVertexNormals()
  if (back) geo.rotateX(Math.PI / 2)
  return geo
}
