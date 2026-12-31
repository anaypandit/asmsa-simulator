import { flagGrade, flagReturn } from './path-stairs.js'
import { segmentBox } from './layout.js'
import { treadFinish } from './pavement-finish.js'

// A low retaining wall separates the CAB walk from the flagpole bed.
// Cross sections through the 2025 returns show the walk at ~205.75 m
// and a narrow shelf before the slope. Cap, joints and ends inferred
// from the daylight and evening photographs. Heights here are local.
const center = -2.024,
  half = 0.169,
  first = 20.865,
  last = flagReturn
const lip = (z) => 0.316 - 0.014 * (z - first)
const line = [
  [-2.974, first],
  [center, first],
  [center, last],
  [-3.058, last],
]
export const flagWall = line
  .slice(1)
  .map((pt, i) => segmentBox(line[i], pt, 2 * half, lip(line[i][1]) + 0.37, -0.37))
const ease = (t) => (t >= 1 ? 1 : t <= 0 ? 0 : t * t * (3 - 2 * t))

export function flagWalk(x, z, base, raw) {
  const weight = ease(
    Math.min((x + 5.56) / 1.4, (0.695 - x) / 0.943, (z - 18.56) / 1.96, (last + 1.03 - z) / 0.802),
  )
  if (weight === 0) return base
  // Keep the entire change of level inside the width of the wall.
  // The short returns meet the older planter and the top stair.
  const dx = center - x
  const left = Math.min(dx, Math.max(-2.96 - x, z - first), Math.max(-3.036 - x, last - z))
  const walk = flagGrade(z) - 0.003 * (x + 1.148)
  const bank = lip(z) - 0.064 + Math.max(0, dx - 0.174) * 0.517
  const hillside = bank + (raw - bank) * ease((dx - 0.62) / 1.15)
  const y = walk + (hillside - walk) * ease((left + 0.102) / 0.214)
  return base + (y - base) * weight
}
export function drawFlagWall(G) {
  const end0 = first - half,
    end1 = last + half
  function piece(x0, x1, z0, z1, n) {
    G.shed(x0, x1, z0, z1, 205.604, (x, z) => 206 + lip(z) - 0.053, '#c6b392', treadFinish)
    for (let i = 0; i < n; i++) {
      const a = z0 + ((z1 - z0) * i) / n
      const b = z0 + ((z1 - z0) * (i + 1)) / n
      const joint = i === 0 ? 0 : 0.004
      const color = i % 3 === 0 ? '#d4c4a9' : '#d7c8af'
      const slice = (x, z) => [x, z, 206 + lip(z)]
      const points = [
        slice(x0 - 0.013, a + joint),
        slice(x1 + (n === 1 ? -0.013 : 0.013), a + joint),
        slice(x1 + (n === 1 ? -0.013 : 0.013), b - 0.002),
        slice(x0 - 0.013, b - 0.002),
      ]
      G.face(points, color, treadFinish)
      const down = ([x, z, h]) => [x, z, h - 0.064]
      for (let j = 0; j < 4; j++) {
        const A = points[j],
          B = points[(j + 1) % 4]
        G.face([A, B, down(B), down(A)], color, treadFinish)
      }
      if (i) G.box(x1, x1 + 0.002, a - 0.005, a + 0.004, 205.696, 206 + lip(a) - 0.06, '#9e917c')
    }
  }
  piece(center - half, center + half, end0, end1, 18)
  piece(-2.98, center - half, end0, first + half, 1)
  piece(-3.077, center - half, last - half, end1, 1)
}
