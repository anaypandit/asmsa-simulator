import { datum } from './elevation.js'
import { cicAxis, local, segmentBox, world, volume } from './layout.js'

// This short flight descends diagonally towards the round plaza. In
// the City aerial, five bright nosings separate the turf from the low
// return of a planter. The laser resolves the two approach levels and
// the coping beside the flight, but the bare-earth grid blends them.
const [x, z] = world(cicAxis, -4.018, -16.418)
export const diagonalAxis = { x, z, a: cicAxis.a + 0.681 }
const high = 195.157,
  low = 194.357,
  side = 0.778,
  pitch = 0.406,
  first = -0.871
export const plazaDiagonal = Array.from({ length: 6 }, (_, i) => ({
  a: i ? first + (i - 1) * pitch : first - 0.144,
  b: first + Math.min(4, i) * pitch + (i === 5 ? 0.128 : 0),
  y: high - (i * (high - low)) / 5,
}))
export const diagonalTop = high - datum
export function diagonalHeight(x, z) {
  const [u, v] = local(diagonalAxis, x, z)
  if (Math.abs(v) > side) return null
  for (const { a, b, y } of plazaDiagonal) if (u >= a && u < b) return y - datum
  return null
}

// Carry the adjoining turf up to the stair edge. At the low end the
// underlying ground samples run diagonally through a bank and blend
// the first two risers into a slope. Preserve the small paving reveal.
export function diagonalGrade(x, z, base, deck) {
  const [u, v] = local(diagonalAxis, x, z)
  if (v > side - 0.126 && v < end + 0.394 && u > back - 0.128 && u < front + 0.417) {
    // Hold the foreground concrete below the low bench. Beneath the
    // bed the coarser terrain triangles must clear both coping levels.
    const ease = Math.min(1, (v - side + 0.126) / 0.452, (end + 0.394 - v) / 0.583)
    const grade = low + Math.max(0, front - u) * 0.4
    base += (Math.min(base, grade - datum) - base) * ease
    if (!deck && v > side - 0.042 && v < end + 0.224)
      base = Math.min(base, (u > upper - 0.418 ? 194.364 : 194.943) - datum)
  }
  const mix = Math.min(1, (2.318 + u) / 0.911, (2.147 - u) / 0.862, (1.719 - Math.abs(v)) / 0.813)
  if (mix <= 0) return base
  const t = Math.max(0, Math.min(1, (u - first + pitch / 2) / (pitch * 5)))
  return base + (high + (low - high) * t - datum - base) * mix
}

// The two ledges have separate returns at the low end of the ramp.
// Their heights can be seen in the evening view from Whittington.
const back = -1.194,
  upper = 0.188,
  front = 0.91,
  end = 4.102,
  cap = 195.106
export const diagonalEdge = volume(diagonalAxis, 'bed', back, front, side, end, 193.77, cap)
// The planter returns towards the office windows. Its last metres
// are concealed beneath the cantilever in the overhead photograph.
const shoulder = [upper, end],
  toe = [-2.17, 6.357],
  heel = [-3.036, 5.653],
  root = [back, end]
export const diagonalReturn = {
  ...segmentBox(
    world(diagonalAxis, -0.529, end),
    world(diagonalAxis, -2.604, 5.967),
    1.047,
    1.674,
    193.439 - datum,
  ),
  kind: 'bed',
}
export function diagonalSteps({ box, face, bar }, art, finish) {
  // Taper the top slab into the paved walk along the curved turf edge.
  // The terrain triangles are wider than this last narrow tread.
  const endTop = plazaDiagonal[0].a
  const apron = [
    [endTop, -side],
    [-1.41, -0.537],
    [-1.869, -0.313],
    [-1.869, side],
    [endTop, side],
  ]
  face(
    apron.map((p) => [...p, high]),
    '#cfc5b5',
    finish,
  )
  for (let i = 1; i < apron.length; i++) {
    const a = apron[i - 1],
      b = apron[i]
    face(
      [
        [...a, high],
        [...b, high],
        [...b, high - 0.232],
        [...a, high - 0.232],
      ],
      '#b4a99a',
      finish,
    )
  }
  for (const { a, b, y } of plazaDiagonal) {
    box(a, b, -side, side, y - 0.412, y, '#cfc5b5', finish)
    if (y > low) box(b - 0.036, b + 0.011, -side, side, y - 0.027, y + 0.001, '#e2d7c9')
  }
  const stone = '#dbc6a8',
    brick = '#b39372'
  box(back, upper, side, end, 193.738, cap - 0.087, brick, art.masonry)
  box(back, upper - 0.126, side + 0.137, end - 0.111, cap - 0.093, cap - 0.045, '#6c523d')
  box(upper - 0.18, upper + 0.038, side - 0.016, end, cap - 0.096, cap, stone)
  box(back, upper - 0.18, side, side + 0.164, cap - 0.092, cap, stone)
  box(back, back + 0.153, side + 0.164, end, cap - 0.092, cap, stone)
  face(
    [root, shoulder, toe, heel].map((p) => [...p, cap - 0.045]),
    '#6c523d',
  )
  box(back + 0.136, upper - 0.168, end - 0.114, end, cap - 0.099, cap - 0.045, '#6c523d')
  for (const [a, b] of [
    [shoulder, toe],
    [heel, root],
  ]) {
    face(
      [
        [...a, 193.552],
        [...b, 193.552],
        [...b, cap - 0.056],
        [...a, cap - 0.056],
      ],
      brick,
      art.masonry,
    )
    bar([...a, cap - 0.072], [...b, cap - 0.072], 0.144, stone)
  }
  box(upper, front, side, end + 0.141, 193.744, 194.586, brick, art.masonry)
  box(upper, front + 0.039, side - 0.021, end + 0.179, 194.578, 194.678, stone)
}
export function diagonalShrubs(bush) {
  for (const [u, v, h] of [
    [-0.49, 1.168, 0.548],
    [-0.49, 2.257, 0.37],
    [-0.49, 3.346, 0.688],
    [-1.032, 4.553, 0.448],
    [-1.914, 5.311, 0.897],
  ])
    bush(...world(diagonalAxis, u, v), h, 0.631, false, cap - 0.045 - datum)
}
