import { valleyX, valleyZ, quarter, cover } from './valley-data.js'
export { valleyX, valleyZ }
import { unzlibSync } from 'three/addons/libs/fflate.module.js'
import {
  halfWidth,
  halfDepth,
  cell,
  east,
  north,
  cos,
  datum,
  rayCount,
  ringCount,
  outerRadius,
  centimetres,
  decimetres,
} from './survey-data.js'

export { halfWidth, halfDepth, cell, datum, rayCount, ringCount, outerRadius }
export const across = (2 * halfWidth) / cell + 1
export const down = (2 * halfDepth) / cell + 1
const sin = Math.sqrt(1 - cos * cos)
export const gridNorth = [-sin, -cos]
export { cos as gridCos, sin as gridSin }

export function toUTM(x, z) {
  return [east + cos * x - sin * z, north - sin * x - cos * z]
}

// Each plane contains the low or high bytes of a signed 16-bit residual.
// Reverse horizontal and vertical differencing after DEFLATE decoding.
export function inflate(base64) {
  const raw = atob(base64)
  const compressed = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) compressed[i] = raw.charCodeAt(i)
  return unzlibSync(compressed)
}
function unpack(base64, width, height, unit) {
  const n = width * height
  const bytes = inflate(base64)
  if (bytes.length !== n * 2) throw new Error('Incomplete elevation grid')
  const data = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const d = bytes[i] | ((bytes[i + n] << 24) >> 16)
    data[i] =
      d +
      (i % width ? data[i - 1] : 0) +
      (i >= width ? data[i - width] : 0) -
      (i >= width && i % width ? data[i - width - 1] : 0)
  }
  for (let i = 0; i < n; i++) data[i] *= unit
  return data
}
const outside = unpack(quarter, valleyX + 1, valleyZ + 1, 0.1)
export const land = inflate(cover)
export function valley(x, z) {
  const cols = valleyX + 1
  const u = Math.max(0, Math.min(valleyX, (x + valleyX) * 0.5))
  const v = Math.max(0, Math.min(valleyZ, (z + valleyZ) * 0.5))
  const i = Math.min(valleyX - 1, Math.floor(u)),
    j = Math.min(valleyZ - 1, Math.floor(v))
  const k = i + cols * j
  const a = outside[k],
    b = outside[k + cols]
  return (
    (a + (outside[k + 1] - a) * (u - i)) * (1 - (v - j)) +
    (b + (outside[k + cols + 1] - b) * (u - i)) * (v - j)
  )
}
const heights = unpack(centimetres, across, down, 0.01)
const hills = unpack(decimetres, rayCount, ringCount, 0.1)

// Sample the half-metre grid that also underlies walking, navigation and the
// camera. Exterior architecture and explicit stair treads are separate.
export function ground(x, z) {
  const u = Math.max(0, Math.min(across - 1, (x + halfWidth) / cell))
  const v = Math.max(0, Math.min(down - 1, (z + halfDepth) / cell))
  const i = Math.min(across - 2, Math.floor(u)),
    j = Math.min(down - 2, Math.floor(v))
  const m = i + j * across
  const a = heights[m],
    b = heights[m + across]
  return (
    (a + (heights[m + 1] - a) * (u - i)) * (1 - (v - j)) +
    (b + (heights[m + across + 1] - b) * (u - i)) * (v - j)
  )
}

export function ridgePoint(column, row) {
  const t = ((column % rayCount) * 4) / rayCount,
    side = Math.floor(t),
    u = (t - side) * 2 - 1
  const x = valleyX * [u, 1, -u, -1][side],
    z = valleyZ * [-1, u, 1, -u][side]
  const r = (outerRadius / Math.hypot(x, z)) ** (row / ringCount)
  const y = row ? hills[(row - 1) * rayCount + (column % rayCount)] : valley(x, z)
  return [x * r, y, z * r]
}
