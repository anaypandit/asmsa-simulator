import { cabAxis, local, world, volume } from './layout.js'
import { datum } from './elevation.js'

// The airborne profile shows two runs, short intermediate deck and level
// upper landing. The number of risers and tread spacing are estimates.
const lower = 205.634
const upper = 210.019
const rise = (upper - lower) / 26
const width = 0.2794
export const officeRuns = [
  [-5.602, -2.2492, lower],
  [-1.27, 2.0828, lower + 13 * rise],
]
export const stairLandings = [
  [-5.942, -5.602, lower],
  [officeRuns[0][1], officeRuns[1][0], lower + 13 * rise],
  [officeRuns[1][1], 3.874, upper],
]
export const officeTreads = officeRuns.flatMap(([start, , y]) =>
  Array.from({ length: 12 }, (_, j) => [start + j * width, start + (j + 1) * width, y + (j + 1) * rise]),
)
export const officeDecks = [...stairLandings, ...officeTreads].sort((a, b) => a[0] - b[0])
export const stairBed = [
  [12.475, -4.077],
  [14.262, -5.706],
  [15.365, -4.785],
  [15.581, -3.414],
  [15.537, -1.716],
  [15.513, 1.108],
  [15.304, 2.531],
  [15.018, 3.676],
  [14.614, 4.469],
  [13.703, 4.711],
  [12.475, 4.317],
]
export const bedEdge = stairBed.map((p) => world(cabAxis, ...p))
export function nextToStair(x, z) {
  if (x < 24.71 || x > 33.73 || z < 15.24 || z > 27.4) return false
  const [u, v] = local(cabAxis, x, z)
  return u >= 12.14 && u <= 14.685 && v >= -6.291 && v <= 4.471
}
export function officeDeck(x, z) {
  if (x < 25.33 || x > 32.72 || z < 16.48 || z > 26.48) return null
  const [u, v] = local(cabAxis, x, z)
  if (u < 12.501 || u > 14.171 || v < -5.942 || v > 3.874) return null
  for (const [, end, y] of officeDecks) if (v < end) return y - datum
  return null
}
export const officeRails = [
  volume(cabAxis, 'rail', 12.518, 12.59, -5.689, 2.119, 205.54, 210.992),
  volume(cabAxis, 'rail', 12.46, 14.208, 3.814, 3.906, 205.46, 211.104),
  volume(cabAxis, 'stones', 14.128, 15.412, -4.866, 3.479, 205.164, 205.63),
  ...officeDecks.map(([a, b, y]) => volume(cabAxis, 'rail', 14.128, 14.212, a, b, y - 0.44, y + 1.067)),
]
