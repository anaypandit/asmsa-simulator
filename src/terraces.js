// Switchbacks on either side of the Student Center tower. Profiles follow
// the airborne returns. Intermediate risers and the obscured end of the
// southern flight are inferred. Coordinates are in metres above the datum.
export const apron = 0.39,
  lower = 1.095,
  turnLevel = 4.13,
  upper = 7.162
export const foot = 5.444,
  end = 20.853,
  divide = -7.21,
  outside = -5.05,
  rear = -9.57
const crossStart = -2.61,
  first = 8.19,
  second = 17.62,
  entryCount = 5,
  runCount = 19
const mix = (a, b, k) => a + (b - a) * k

export function treadLevel(x, z) {
  if (x < rear || x > -0.79 || z < foot || z > end) return null
  if (x > outside) {
    if (z > 7.74) return null
    if (x > crossStart) return apron
    return mix(
      apron,
      lower,
      Math.min(1, Math.ceil((entryCount * (x - crossStart)) / (outside - crossStart)) / entryCount),
    )
  }
  const k = Math.max(0, Math.min(1, Math.ceil(((z - first) / (second - first)) * runCount) / runCount))
  return mix(x < divide ? upper : lower, turnLevel, k)
}

export const returnWalk = [
  [-0.02, 6.5],
  [-6.04, 6.5],
  [-6.04, 19.29],
  [-8.45, 19.29],
  [-8.45, 6.5],
]
export const stairBlocks = []
for (const side of [-1, 1]) {
  const wall = (x1, z1, x2, z2, h, thickness = 0.34) =>
    stairBlocks.push({
      x: (x1 + x2) / 2,
      z: (side * (z1 + z2)) / 2,
      a: 0,
      w: x2 - x1 + thickness,
      d: z2 - z1 + thickness,
      y: 0,
      h,
      kind: 'switchback wall',
    })
  // One outer planter, its uphill face and the wall at the end of the landing.
  wall(outside, 7.88, -3.06, end, 5.22, 0.28)
  wall(rear, end, outside, end, 5.23)
  // The inner divider drops toward the turn. Short sections keep the
  // camera's line of sight over its coping on the higher flight.
  for (let j = 0; j < 6; j++) {
    const z1 = mix(foot, second, j / 6),
      z2 = mix(foot, second, (j + 1) / 6)
    wall(divide, z1, divide, z2, treadLevel(divide - 0.14, z1) + 1.12)
  }
}

export function switchbacks(F, finish) {
  const { box, bar, wall } = F
  for (const s of [-1, 1]) {
    const point = (x, z, y) => [x, s * z, y + 206]
    const span = (x0, x1, z0, z1, y0, y1, col) =>
      box(x0, x1, Math.min(s * z0, s * z1), Math.max(s * z0, s * z1), y0 + 206, y1 + 206, col, finish)
    const rail = '#888a83',
      nosing = '#ded7c8',
      tread = '#c6bfae'
    span(crossStart, -0.81, foot, 7.74, -0.21, apron, tread)
    for (let i = 0; i < entryCount; i++) {
      const a = mix(crossStart, outside, i / entryCount),
        b = mix(crossStart, outside, (i + 1) / entryCount)
      const y = treadLevel((a + b) / 2, 6.23)
      span(b, a, foot, 7.74, -0.13, y, tread)
      span(a - 0.05, a, foot, 7.74, y - 0.042, y + 0.002, nosing)
    }
    for (const [a, b, start] of [
      [rear, divide, upper],
      [divide, outside, lower],
    ]) {
      span(a, b, foot, first, -0.42, start, tread)
      for (let i = 0; i < runCount; i++) {
        const z1 = mix(first, second, i / runCount),
          z2 = mix(first, second, (i + 1) / runCount)
        const y = treadLevel((a + b) / 2, (z1 + z2) / 2)
        const lip = start > turnLevel ? z2 - 0.051 : z1
        span(a, b, z1, z2, -0.54, y, tread)
        span(a + 0.13, b - 0.13, lip, lip + 0.05, y - 0.039, y + 0.004, nosing)
      }
      const x = b - 0.29
      const pos = (q) => point(x, mix(first, second, q), mix(start, turnLevel, q) + 0.89)
      bar(pos(0), pos(1), 0.05, rail, 'cyl')
      for (let i = 0; i <= 6; i++) {
        const q = i / 6
        const footpoint = pos(q)
        footpoint[2] -= 1.12
        bar(footpoint, pos(q), 0.045, rail, 'cyl')
      }
    }
    span(rear, outside, second, end, -0.48, turnLevel, tread)
    wall(s > 0 ? 'z+' : 'z-', s * 5.445).door(-8.38, 1.41, upper + 206, 2.53, 0.051, '#7d827c')
  }
}

// Coping on the Student Center stairs, in NAVD88 metres. The upper and
// lower caps are separate planes. The cap turns toward the lawn on the
// last short flight. Survey fit and the scope of the estimates are in
// docs/SURVEY.md. The tread and collision coordinates remain independent.
export const stairCaps = [
  { x: -7.253, half: 0.244, width: 0.638, start: 8.164, stop: 17.769, height: 214.543, slope: -0.337 },
  { x: -4.95, half: 0.209, width: 0.537, start: 8.504, stop: 17.571, height: 208.221, slope: 0.316 },
]

export function capHeight(index, z) {
  const { start, stop, height, slope } = stairCaps[index]
  return height + slope * (Math.max(start, Math.min(stop, Math.abs(z))) - 8)
}

export function firstCap(x) {
  return 208.38 - 0.326 * Math.max(0, x + 4.54)
}
