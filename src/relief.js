import * as T from 'three'
import { reach } from './woodland.js'
import { walkDistance } from './walk-edges.js'
import { walkFaces } from './walk-faces.js'
import { atGarage } from './path-grades.js'
import { terrainBed, foundation } from './landings.js'
import {
  cell,
  ground,
  halfDepth,
  halfWidth,
  hillLeft,
  hillTop,
  rayCount,
  ringCount,
  ridgePoint,
} from './elevation.js'

// Adaptive right triangles on a 32 m patch. Both triangles sharing a split
// point consult the same error. Force the full sample set at patch edges so
// adjoining meshes never separate, even on sharp retaining walls.
const n = 64,
  stride = n + 1,
  square = stride * stride
const hierarchy = []
function define(a, b, c, depth = 0) {
  const m = (a + b) / 2
  if (!Number.isInteger(m) || ((a % stride) + (b % stride)) & 1) return
  ;(hierarchy[depth] ??= []).push(a, b, m, (c + a) / 2, (c + b) / 2)
  define(c, a, m, depth + 1)
  define(b, c, m, depth + 1)
}
define(0, square - 1, n)
define(square - 1, 0, n * stride)

// Use the grade on the same side of a retaining wall for lighting.
// Averaging vertices from different decks tilts a whole strip of flat
// asphalt into the wall, making sawtooth-shaped shadows along the rim.
function difference(a, y, b) {
  if (Math.abs(a - y) > 0.45 && Math.abs(y - b) < 0.21) return 2 * (y - b)
  if (Math.abs(b - y) > 0.45 && Math.abs(a - y) < 0.21) return 2 * (a - y)
  return a - b
}
export function patch(x0, z0, sample, tolerance) {
  const detail = sample === terrainBed && x0 >= -176 && x0 < 160 && z0 >= -112
  const offsets = detail ? new Float32Array(square) : null
  if (detail) sample = foundation
  const distances = []
  let edging = false
  const height = new Float32Array(square)
  const samples = new Float64Array(square)
  const error = new Float32Array(square)
  const id = new Uint16Array(square)
  const coords = [],
    uv = [],
    normals = [],
    indices = []
  for (let j = 0; j <= n; j++)
    for (let i = 0; i <= n; i++) {
      const v = i + j * stride
      samples[v] = sample(x0 + i * cell, z0 + j * cell)
      height[v] = samples[v]
      if (offsets) {
        const d = walkDistance(x0 + i * cell, z0 + j * cell)
        // Keep the full half-metre spacing at the edge of a slab.
        offsets[v] = Math.abs(d) < 0.0001 ? 0.0001 : d
        if (Math.abs(d) < 0.57) error[v] = 1e5
        // Retain the crossfall where the Pine Street stair joins the
        // driveway. This edge is inside a slab, away from a grass seam.
        const x = x0 + i * cell,
          z = z0 + j * cell
        if (x >= 8 && x <= 11 && z >= 47 && z <= 51) error[v] = 1e5
        if (d < 1.12) edging = true
      }
      if (i === 0 || i === n || j === 0 || j === n) error[v] = 1e5
    }
  for (let level = hierarchy.length - 1; level >= 0; level--) {
    const triangles = hierarchy[level]
    for (let i = 0; i < triangles.length; i += 5) {
      const m = triangles[i + 2]
      const delta = Math.abs(height[m] - (height[triangles[i]] + height[triangles[i + 1]]) * 0.5)
      const below =
        level === hierarchy.length - 1 ? 0 : Math.max(error[triangles[i + 3]], error[triangles[i + 4]])
      error[m] = Math.max(error[m], delta + below)
      // Path detail has to propagate through *both* parent triangles.
      // Testing only when descending can split the edge of a coarse
      // neighbor, opening narrow cracks where the path meets the lawn.
      if (
        offsets &&
        error[m] > 0.004 &&
        (offsets[m] < 1.12 || atGarage(x0 + (m % stride) * cell, z0 + Math.floor(m / stride) * cell))
      )
        error[m] = 1e5
    }
  }
  function point(k) {
    if (id[k]) return id[k] - 1
    const x = x0 + (k % stride) * cell,
      z = z0 + Math.floor(k / stride) * cell
    id[k] = coords.length / 3 + 1
    if (edging) distances.push(offsets[k])
    coords.push(x, height[k], z)
    if (x0 < -halfWidth) uv.push((x - hillLeft) / (-hillLeft - halfWidth), 0.5 + z / (2 * hillTop))
    else uv.push(0.5 + x / (2 * halfWidth), 0.5 - z / (2 * halfDepth))
    // Keep full-precision neighbors for the normal. Every interior
    // sample has already been evaluated during adaptive subdivision.
    const dx = difference(
        k % stride ? samples[k - 1] : sample(x - cell, z),
        height[k],
        k % stride < n ? samples[k + 1] : sample(x + cell, z),
      ),
      dz = difference(
        k >= stride ? samples[k - stride] : sample(x, z - cell),
        height[k],
        k < square - stride ? samples[k + stride] : sample(x, z + cell),
      )
    const len = Math.sqrt(dx * dx + 1 + dz * dz)
    normals.push(dx / len, 1 / len, dz / len)
    return id[k] - 1
  }
  function divide(a, b, c, level = 0) {
    const m = (a + b) / 2
    if (level < hierarchy.length && error[m] > tolerance) {
      divide(c, a, m, level + 1)
      divide(b, c, m, level + 1)
    } else indices.push(point(a), point(b), point(c))
  }
  divide(0, square - 1, n)
  divide(square - 1, 0, n * stride)
  const geometry = new T.BufferGeometry()
  const cut = edging ? walkFaces(coords, normals, uv, indices, distances) : null
  const seam = cut ? new Float32Array(cut.seam) : new Float32Array((coords.length / 3) * 2)
  geometry.setAttribute('seam', new T.BufferAttribute(seam, 2))
  geometry.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  geometry.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geometry.setIndex(cut?.indices ?? indices)
  return geometry
}

export function landscape(scene, material, sample = ground, low = false, upper) {
  if (upper) {
    for (let x = hillLeft; x < -halfWidth; x += n * cell)
      for (let z = hillTop; z < -hillTop; z += n * cell) {
        const geometry = patch(x, z, sample, low ? 0.068 : 0.027)
        const tile = new T.Mesh(geometry, upper)
        tile.receiveShadow = true
        scene.add(tile)
      }
  }
  for (let x = -halfWidth; x < halfWidth; x += n * cell)
    for (let z = -halfDepth; z < halfDepth; z += n * cell) {
      const geometry = patch(x, z, sample, low ? 0.06 : 0.024)
      const tile = new T.Mesh(geometry, material)
      tile.receiveShadow = true
      scene.add(tile)
    }
}

// A resampled height field extending to 2.8 km around the school. Canopy
// tint and tree cover are an interpretation of the wooded slopes.
export function ridges(scene) {
  const points = [],
    colors = [],
    idx = []
  const col = new T.Color()
  for (let j = 0; j <= ringCount; j++)
    for (let i = 0; i < rayCount; i++) {
      const [x, y, z] = ridgePoint(i, j)
      const dist = Math.hypot(x, z)
      const forest = 0.55 + 0.45 * T.MathUtils.smoothstep(y, -7, 11)
      const canopy =
        (1.4 * Math.sin(x * 1.67 + z * 0.51) + 0.8 * Math.cos(z * 1.27 + x * 0.82) + 12) *
        T.MathUtils.smoothstep(j, 0, 4)
      const remote = T.MathUtils.smoothstep(dist, reach - 93, reach + 110)
      const value = y + canopy * forest * remote
      points.push(x, value, z)
      const shade =
        0.86 +
        0.06 * Math.sin(x * 0.13 + z * 0.04) +
        0.075 * Math.cos(z * 0.066 + x * 0.08) +
        0.06 * Math.cos(x * 1.18 + z * 0.9)
      col.set('#7c8658').lerp(new T.Color('#416245'), forest).multiplyScalar(shade)
      col.multiplyScalar(0.44 + 0.36 * remote)
      col.lerp(new T.Color('#849aa7'), T.MathUtils.smoothstep(dist, 1050, 2900) * 0.56)
      colors.push(col.r, col.g, col.b)
      if (j) {
        const k = j * rayCount + i,
          b = j * rayCount + ((i + 1) % rayCount)
        idx.push(k - rayCount, b - rayCount, k, k, b - rayCount, b)
      }
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  const mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  // Share the same atmospheric falloff as the foreground tree crowns
  // so the change in terrain resolution is not visible as a dark band.
  scene.add(new T.Mesh(geo, mat))
}
