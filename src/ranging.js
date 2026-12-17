import { gridCos as c, gridSin as s } from './elevation.js'
import { primaryWidth, secondaryWidth, minSize, maxSize, scanResolution } from './scan.js'

// Match the frontmost disc in scan.js. The search runs on an explicit
// point selection, never continuously on mousemove or the animation loop.
// Only the quantized returns from the bundled survey are candidates.
export function pickReturn(data, lens, x, y, width, height, pixels = 1, tolerance = 6) {
  const { positions, tones } = data
  const { f, r, u, tan } = lens
  const scale = scanResolution(width, height, pixels)
  const W = Math.round(width * scale),
    H = Math.round(height * scale)
  const X = Math.floor((x * W) / width) + 0.5 - W * 0.5
  const Y = H * 0.5 - Math.floor((y * H) / height) - 0.5
  const focal = (H * 0.5) / tan
  const max = maxSize * 0.5 + tolerance * scale
  let best = -1,
    front = Infinity,
    gap = tolerance * scale
  for (let i = 0, j = 0; i < tones.length; i++, j += 3) {
    const a = positions[j] - lens.x,
      b = positions[j + 1] - lens.y,
      c = positions[j + 2] - lens.z
    const depth = a * f[0] + b * f[1] + c * f[2]
    if (depth < 0.071 || depth > 3300 || (gap === 0 && depth >= front)) continue
    const k = focal / depth,
      px = k * (a * r[0] + c * r[2])
    const dx = px - X
    if (Math.abs(dx) > max || Math.abs(px) > W * 0.5) continue
    const py = k * (a * u[0] + b * u[1] + c * u[2]),
      dy = py - Y
    if (Math.abs(dy) > max || Math.abs(py) > H * 0.5) continue
    const size = k * ((tones[i] & 15) === 0 ? primaryWidth : secondaryWidth)
    const radius = 0.5 * Math.min(maxSize, Math.max(minSize, size))
    const distance = Math.max(0, Math.sqrt(dx * dx + dy * dy) - radius)
    if (distance < gap || (distance === gap && depth < front)) {
      front = depth
      gap = distance
      best = i
    }
  }
  return returnAt(data, best)
}

export function spanBetween(a, b) {
  const horizontal = Math.hypot(b.x - a.x, b.z - a.z),
    rise = b.y - a.y
  return { horizontal, rise, direct: Math.hypot(horizontal, rise) }
}

export function reading(value, feet) {
  return (value / (feet ? 0.3048 : 1)).toFixed(1) + (feet ? ' ft' : ' m')
}

export function returnAt({ positions, tones }, index) {
  if (!Number.isInteger(index) || index < 0 || index >= tones.length) return null
  const j = index * 3
  // Float32 is plenty for rendering, but a return can lie microns from
  // a column edge. Restore the tile's integer centimetres before measuring.
  const x = positions[j],
    z = positions[j + 2]
  const e = Math.round((c * x - s * z) * 100) / 100,
    n = Math.round((-s * x - c * z) * 100) / 100
  return { x: c * e - s * n, y: Math.round(positions[j + 1] * 100) / 100, z: -s * e - c * n, index }
}

// Use the long screen axis for the baseline. A point near the far or near
// end needs room for its altitude tag and for the ruler's tool strip.
export function frameSpan([a, b], width, height) {
  const horizontal = Math.hypot(b.x - a.x, b.z - a.z)
  const slope = b.y - a.y
  const aspect = width / height
  const portrait = aspect < 0.91
  const yaw =
    horizontal < 0.1
      ? -2.34
      : Math.atan2(b.x - a.x, b.z - a.z) + (portrait ? (slope < 0 ? Math.PI : 0) + 0.215 : 1.34)
  const pitch = horizontal < Math.abs(slope) ? 0.55 : portrait ? 1.14 : 0.83
  const f = (0.5 * height) / Math.tan(((aspect < 1 ? 60 : 51) * Math.PI) / 360)
  const bottom = height <= 500 ? 120 : width <= 581 ? 212 : 160
  const margin = Math.max(64, Math.min(96, height * 0.175))
  const dx = b.x - a.x,
    dz = b.z - a.z
  const along = Math.sin(yaw) * dx + Math.cos(yaw) * dz
  const u = Math.abs(Math.sin(yaw) * dz - Math.cos(yaw) * dx)
  const v = Math.abs(Math.sin(pitch) * along + Math.cos(pitch) * slope)
  const depth = Math.abs(Math.cos(pitch) * along - Math.sin(pitch) * slope)
  const span = Math.max(u / Math.max(120, width - 2 * margin), v / Math.max(100, height - bottom - margin))
  const d = Math.max(26, depth * 0.5 + f * span * 1.13)
  const shift = (Math.max(0, bottom - margin) * 0.5 * d) / f
  return {
    x: (a.x + b.x) * 0.5 - shift * Math.sin(yaw) * Math.sin(pitch),
    z: (a.z + b.z) * 0.5 - shift * Math.cos(yaw) * Math.sin(pitch),
    y: (a.y + b.y) * 0.5 - shift * Math.cos(pitch),
    yaw,
    pitch,
    d,
  }
}
