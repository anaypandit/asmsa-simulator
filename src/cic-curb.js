import { local, world, cicAxis } from './layout.js'

// Whittington pull-off. Each row is [v, u of curb, high walk, lip,
// concrete bay, gutter]. Heights are metres above NAVD88 192 m, fitted
// to the returns on both sides of the yellow paint, not the blurred DEM.
// The two flares and amount of exposed curb are approximate.
export const curbSections = [
  [-29.06, 24.396, 0.263, -0.03, -0.107, -0.156],
  [-28.68, 23.772, 0.268, 0.08, -0.057, -0.151],
  [-28.23, 23.36, 0.273, 0.141, -0.011, -0.145],
  [-27.77, 23.01, 0.29, 0.166, 0.045, -0.134],
  [-27.16, 22.59, 0.301, 0.217, 0.087, -0.125],
  [-26.57, 22.12, 0.332, 0.263, 0.111, -0.121],
  [-25.21, 21.27, 0.376, 0.326, 0.197, -0.112],
  [-24.55, 20.946, 0.384, 0.357, 0.221, -0.092],
  [-23.81, 20.713, 0.391, 0.367, 0.23, -0.083],
  [-23.14, 20.633, 0.392, 0.375, 0.227, -0.071],
  [-21.66, 20.633, 0.39, 0.354, 0.225, -0.051],
  [-20.81, 20.633, 0.362, 0.233, 0.233, -0.031],
  [-19.07, 20.633, 0.355, 0.226, 0.226, 0.009],
  [-18.13, 20.633, 0.394, 0.351, 0.22, 0.023],
  [-16.47, 20.633, 0.393, 0.345, 0.214, 0.052],
  [-15.6, 20.728, 0.39, 0.342, 0.214, 0.057],
  [-15.09, 20.877, 0.39, 0.339, 0.209, 0.067],
  [-14.565, 21.146, 0.387, 0.333, 0.208, 0.082],
  [-14.084, 21.498, 0.382, 0.33, 0.207, 0.101],
  [-12.542, 22.895, 0.346, 0.316, 0.168, 0.103],
  [-12.037, 23.317, 0.337, 0.29, 0.162, 0.113],
  [-11.491, 23.648, 0.324, 0.262, 0.147, 0.126],
  [-10.985, 23.895, 0.312, 0.246, 0.143, 0.132],
  [-10.453, 24.082, 0.314, 0.236, 0.141, 0.135],
  [-9.946, 24.23, 0.32, 0.235, 0.148, 0.147],
  [-9.425, 24.33, 0.322, 0.239, 0.152, 0.147],
  [-8.651, 24.395, 0.326, 0.25, 0.164, 0.161],
  [-7.428, 24.4, 0.337, 0.264, 0.181, 0.174],
  [-6.16, 24.406, 0.356, 0.29, 0.205, 0.201],
]
export const warningU = 20.146,
  warningV = -19.94
export const pad = [...world(cicAxis, warningU, warningV), cicAxis.a + Math.PI / 2, 1.523, 0.615]
const clamp = (t) => Math.max(0, Math.min(1, t))
const ease = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t))
const mix = (a, b, t) => a + (b - a) * t
const gap = 0.87

// Keep the interruption continuous in the map, the mesh and routing.
// Cut the opening back to the pale flared wedges at the tactile pad.
export const yellowRuns = [
  curbSections.filter(([v]) => v <= warningV - gap + 1e-6),
  curbSections.filter(([v]) => v >= warningV + gap - 1e-6),
].map((arr) => arr.map(([v, u]) => world(cicAxis, u, v)))
export const pullOff = [
  ...curbSections.map(([v, u]) => world(cicAxis, u, v)),
  world(cicAxis, 24.63, -6.16),
  world(cicAxis, 24.63, -29.06),
]

function station(v) {
  let i = 1
  while (i < curbSections.length - 1 && curbSections[i][0] < v) i++
  const a = curbSections[i - 1],
    b = curbSections[i],
    t = clamp((v - a[0]) / (b[0] - a[0]))
  return {
    u: mix(a[1], b[1], t),
    back: mix(a[2], b[2], t),
    lip: mix(a[3], b[3], t),
    low: mix(a[4], b[4], t),
    street: mix(a[5], b[5], t),
  }
}
// Distance across the crest, for the extra mesh samples hidden within
// the 15 cm painted face. The lead-ins allow the ordinary gutter to blend in.
export function curbOffset(x, z) {
  const [u, v] = local(cicAxis, x, z)
  return Math.max(Math.abs(u - station(v).u), -29.06 - v, v + 6.16)
}
export function pastCurb(x, z) {
  if (x < 141 || x > 149 || z < 55 || z > 81) return false
  const [u, v] = local(cicAxis, x, z)
  return v > -29.06 && v < -6.16 && u > station(v).u - 0.21
}
export function bayGrade(x, z, base, deck) {
  if (x < 138 || x > 151 || z < 54 || z > 82.6) return base
  const [u, v] = local(cicAxis, x, z)
  if (v < -30.49 || v > -4.69 || u < 17.28 || u > 25.46) return base
  const row = station(v)
  const d = u - row.u
  const f = Math.min(
    1,
    (v + 30.49) / 1.36,
    (-4.69 - v) / 1.388,
    (u - 17.28) / 1.33,
    (25.46 - u) / 0.985,
    (d + 3.25) / 1.386,
  )
  const high = mix(row.lip, row.back, clamp(-d / 1.413))
  const low = mix(row.low, row.street, clamp(d / Math.max(0.46, 24.496 - row.u)))
  // Hide the break beneath the vertical painted face. Feather the
  // terrain at both ends where it meets the ordinary road mesh.
  const span = 0.025 + 0.068 * (1 - ease(Math.min(v + 29.16, -6.06 - v)))
  const reach = Math.min(0.067, 0.54 * Math.abs(row.lip - row.low))
  const t = deck ? Number(d > reach) : ease(0.5 + d / (2 * span))
  return mix(base, mix(high, low, t) - 14, ease(f))
}
