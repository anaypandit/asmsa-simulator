import { hallSideLights, hallGalleryDoor } from '../cic-glazing.js'
import { half, seed } from './model.js'
import { ink, steel } from './furniture.js'

// The dark near wing of the dividing wall and the two narrow lights
// on the gallery side repeat in both ASMSA ensemble photos. Keep the
// lower band transparent and the uncertain upper band diffuse. The
// gallery ceiling is lower than the head seen from the music end.
export function musicEnd(f, w, d, H) {
  const wall = f.at(17.17 - f.x, -f.z, -half)
  const finish = 'plaster #d0cfce',
    trim = 'metal #b9bcbe'
  for (const { z, w: width, head, transom } of hallSideLights) {
    const p = wall.at(z, 0.083)
    p.box(0, (head + transom) / 2, 0.004, width, transom - head, 0.014, 'glow #c9d9e1')
    for (const sign of [-1, 1])
      p.box(
        sign * (width / 2 - 0.024),
        (head + transom) / 2,
        0.023,
        0.048,
        transom - head + 0.01,
        0.059,
        trim,
      )
    for (const y of [head, transom]) p.box(0, y - 0.024, 0.03, width, 0.048, 0.064, trim)
    p.light(0, 1.821, 0.294, 2.64, 0.97, '#def1ff', true)
  }
  // Recessed spots make the overlapping scallops along the long wall.
  const top = H - 0.256
  const g = f.at(-f.x, -f.z)
  for (const x of [9.37, 11.581, 13.792, 16.003]) {
    const l = g.at(x, 17.214)
    l.cyl(0, top + 0.004, 0, 0.148, 0.041, 'metal #777877')
    l.cyl(0, top - 0.019, 0, 0.112, 0.012, 'glow #fffef8')
    l.light(0, top - 0.038, 0, 3.108, 1.62, '#fffbe9', 'wash')
  }
  const edge = 10.575
  const lo = hallSideLights[0].z - hallSideLights[0].w / 2
  const mid = (edge + lo) / 2
  const upper = hallSideLights[0].transom
  wall.box(mid, (upper + H) / 2, 0.108, edge - lo, H - upper, 0.104, finish)
  wall.box(mid, upper - 0.029, 0.114, edge - lo, 0.058, 0.104, 'metal #aaa6a2')
  wall.box(13.79, upper + 0.019, 0.089, 6.395, 0.047, 0.062, 'metal #aaa6a2')
  wall.box(10.409, 1.524, 0.145, 0.326, 3.048, 0.168, finish)
  wall.box(10.577, (H + upper) / 2, 0.159, 0.015, H - upper, 0.018, '#a7a49e')
  const sign = wall.at(hallGalleryDoor.z, 0.117)
  sign.box(0, 2.787, 0, 0.37, 0.204, 0.09, 'metal #979e9f')
  sign.box(0, 2.787, 0.058, 0.322, 0.174, 0.034, 'glow #6cc48a')
  for (const side of [-1, 1]) sign.ball(0.213 * side, 2.808, 0.021, 0.067, 0.069, 0.072, '#d5d5d6')
  sign.panel(
    0,
    2.787,
    0.076,
    0.312,
    0.166,
    'rehearsal-exit',
    (ctx, w, h) => {
      ctx.fillStyle = '#e6eee8'
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = '#159445'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = 'bold ' + h * 0.87 + 'px sans-serif'
      ctx.fillText('EXIT', w * 0.5, h * 0.54, w * 0.88)
    },
    0,
    0,
    true,
  )
  const edgeZ = 7.042
  // A seam and end jamb stand out against the pale partition leaves.
  if (f.model.setup === 'ensemble') {
    const partition = f.at(-f.x, edgeZ - f.z)
    const count = 16,
      left = -1.506,
      run = 17.674
    for (let i = 0; i < count; i++) {
      const x = left + ((i + 0.5) * run) / count
      const part = partition.at(x, 0.086)
      part.box(0, 2.617, 0, run / count - 0.009, 5.192, 0.029, 'fabric #aaa6a5')
      part.box(0, 2.228, 0.016, run / count - 0.01, 0.008, 0.003, '#918e8d')
      part.box(0, 0.047, 0.015, run / count - 0.01, 0.075, 0.019, 'metal #696562')
    }
    for (const x of [-2, 16.63]) {
      partition.box(x, 2.596, 0.403, 0.865, 5.192, 0.662, 'metal #4b4b50')
      partition.box(x, 2.596, 0.749, 0.865, 5.192, 0.03, 'metal #34373c')
    }
  }
}

// Original approximations of the instruments set down at the edges
// of the wind group. The photo does not resolve every key or fitting.
function tubing(f, mat, d, points) {
  for (let i = 1; i < points.length; i++) f.rod(points[i - 1], points[i], d, mat)
}

function flare(f, mat, levels) {
  const point = ([y, r], a) => [Math.sin(a) * r, y, Math.cos(a) * r]
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8,
      b = a + Math.PI / 8
    for (let j = 1; j < levels.length; j++) {
      const start = levels[j - 1],
        end = levels[j]
      f.poly([point(start, a), point(start, b), point(end, b), point(end, a)], mat)
    }
  }
}

function brassAndBag(f) {
  const gold = 'metal #c89b43',
    bright = 'metal #efd681'
  const q = f.at(0, 0.033, -0.376)
  f.soft(0.03, 0.129, -0.069, 0.268, 0.258, 0.167, 'fabric #b3a384')
  for (const side of [-1, 1]) {
    const u = side * 0.06
    tubing(f, 'fabric #887763', 0.012, [
      [u - 0.054, 0.234, -0.036],
      [u - 0.032, 0.299, -0.055],
      [u + 0.032, 0.303, -0.052],
      [u + 0.054, 0.238, -0.032],
    ])
  }
  // The bell rests on its rim with the coiled tube against the bag.
  const bell = q.at(-0.075, 0)
  flare(bell, gold, [
    [0.003, 0.065],
    [0.014, 0.044],
    [0.048, 0.026],
    [0.111, 0.013],
    [0.252, 0.008],
  ])
  bell.cyl(0, 0.004, 0, 0.134, 0.006, bright)
  tubing(q, gold, 0.016, [
    [-0.075, 0.25, 0],
    [-0.063, 0.281, 0],
    [-0.037, 0.292, 0],
    [0.062, 0.292, 0],
    [0.083, 0.275, 0],
    [0.083, 0.065, 0],
    [0.068, 0.044, 0],
    [-0.017, 0.044, 0],
    [-0.026, 0.066, 0],
    [-0.026, 0.167, 0],
  ])
  for (const y of [0.116, 0.144, 0.172]) {
    q.rod([-0.042, y, 0.022], [0.076, y, 0.022], 0.022, gold)
    q.rod([-0.053, y, 0.022], [-0.038, y, 0.022], 0.008, steel)
    q.rod([-0.059, y, 0.022], [-0.052, y, 0.022], 0.021, bright)
  }
  const flask = f.at(-0.211, -0.018)
  flask.cyl(0, 0.115, 0, 0.093, 0.227, '#8fbb2a')
  flask.cyl(0, 0.24, 0, 0.082, 0.031, ink)
  flask.cyl(0, 0.265, -0.009, 0.034, 0.023, ink)
  f.shade(-0.043, -0.031, 0.462, 0.251, 0.48)
  f.block(-0.043, -0.032, 0.452, 0.244, 0.303)
}

function lowWinds(f) {
  const silver = 'metal #d1c9b8',
    wood = 'oak #98431d',
    frame = 'metal #353336'
  // A tall folded tube on a three-foot stand.
  for (let i = 0; i < 3; i++) {
    const leg = f.at(0, 0, (2 * Math.PI * i) / 3)
    leg.beam([0, 0.054, 0], [0, 0.021, 0.263], 0.031, frame, 0.018)
    leg.box(0, 0.017, 0.257, 0.041, 0.033, 0.066, ink)
  }
  f.cyl(0, 0.056, 0, 0.102, 0.047, 'metal #e3a41d')
  f.cyl(0, 0.352, 0, 0.031, 0.566, ink)
  for (const y of [0.327, 0.603]) f.cyl(0, y, 0.038, 0.064, 0.029, frame, 0.133)
  const points = [
    [-0.043, 0.281, 0.084],
    [-0.043, 1.623, 0.084],
  ]
  for (let i = 1; i <= 10; i++) {
    const t = (Math.PI * i) / 10
    points.push([0.004 - 0.047 * Math.cos(t), 1.623 + 0.047 * Math.sin(t), 0.084])
  }
  points.push(
    [0.051, 0.267, 0.084],
    [0.036, 0.221, 0.085],
    [0.009, 0.212, 0.107],
    [-0.026, 0.233, 0.123],
    [-0.028, 0.383, 0.125],
  )
  tubing(f, 'metal #928878', 0.029, points)
  flare(f.at(-0.028, 0.125), silver, [
    [0.376, 0.014],
    [0.453, 0.028],
    [0.483, 0.049],
    [0.493, 0.073],
    [0.496, 0.083],
  ])
  for (const x of [-0.043, 0.051]) {
    f.rod([x - 0.014, 0.564, 0.1], [x - 0.014, 1.487, 0.1], 0.006, silver)
    for (let i = 0; i < 9; i++)
      f.rod([x, 0.548 + i * 0.115, 0.087], [x, 0.548 + i * 0.115, 0.112], 0.021, silver)
  }
  f.block(0, 0, 0.419, 0.448, 1.68)
  f.shade(0, 0, 0.52, 0.481, 0.29)

  // Bassoon and its case sit in the next row.
  const q = f.at(0.019, -1.48, -1.532)
  q.soft(0, 0.071, -0.061, 0.297, 0.136, 0.798, 'leather #29292d')
  for (const z of [-0.306, 0.181]) q.box(0.151, 0.076, z, 0.009, 0.029, 0.051, steel)
  q.cyl(0, 0.166, 0, 0.106, 0.067, ink, 0.103)
  const axis = (y) => [0.13 * (y - 0.209), y, 0]
  q.rod(axis(0.166), axis(1.43), 0.058, wood)
  q.rod([0.054, 0.182, 0.009], [0.15, 0.886, 0.009], 0.038, wood)
  for (const y of [0.223, 0.633, 1.051, 1.36, 1.43]) q.rod(axis(y), axis(y + 0.017), 0.065, silver)
  q.rod([0.023, 0.223, 0.036], [0.142, 1.197, 0.036], 0.006, silver)
  for (let i = 0; i < 11; i++) {
    const [x, y] = axis(0.276 + i * 0.086)
    q.rod([x, y, 0.024], [x, y, 0.044], 0.021, silver)
  }
  tubing(q, silver, 0.008, [
    [0.15, 0.887, 0.009],
    [0.196, 0.974, 0.023],
    [0.271, 1.038, 0.042],
    [0.316, 1.027, 0.062],
  ])
  q.block(0, -0.061, 0.309, 0.798, 1.45)
  q.shade(0, -0.061, 0.365, 0.833, 0.37)
}

// Empty stands and fictional visitors only. Rows represent one
// rehearsal and are spaced to leave a continuous passage around them.
export const formation = [
  [3.085, [-1.163, -0.869, -0.558, -0.257, 0.052, 0.36, 0.672, 0.982, 1.269]],
  [4.236, [-1.109, -0.878, -0.637, -0.393, -0.151, 0.09, 0.329, 0.563, 0.812, 1.044, 1.273]],
  [5.433, [-1.155, -0.95, -0.759, -0.561, -0.365, -0.17, 0.019, 0.21, 0.41, 0.611, 0.815, 1.013, 1.217]],
  [6.611, [-0.88, -0.697, -0.529, -0.352, -0.181, 0, 0.174, 0.349, 0.522, 0.699, 0.875, 1.056, 1.229]],
]

export function windRehearsal(f, { deck, tallSeat, stand, rehearsalChair, percussion, bassDrum }) {
  const room = f.at(-f.x, -f.z)
  const rnd = seed('wind ensemble')
  const podium = room.at(6.852, 7.842)
  deck(podium, 1.27, 1.103, 0.151, 'carpet #3b393e', 'metal #55545a')
  podium.block(0, 0, 1.27, 1.103, 0.151)
  f.model.conductor = { x: podium.x, y: 0.151, z: podium.z - 0.077, a: 0.028, room: f.room.id }
  stand(podium.at(0.093, 0.841, Math.PI), 1.06, true, -1.014)
  const stool = room.at(4.985, 7.552, 0.134)
  tallSeat(stool)
  stool.box(0.004, 0.712, 0.002, 0.204, 0.011, 0.287, '#b9474e', -0.35)
  for (const [i, [distance, angles]] of formation.entries())
    for (const [j, angle] of angles.entries()) {
      const seat =
        i === 2 && j === 0 ? room.at(1.554, 9.788, 2.366) : podium.at(0, 0, angle).at(0, distance, Math.PI)
      rehearsalChair(seat.at(0, 0, (rnd() - 0.5) * 0.091))
      stand(
        seat.at((rnd() - 0.5) * 0.071, 0.504, Math.PI + (rnd() - 0.5) * 0.099),
        0.77 + rnd() * 0.171,
        (2 * j + i) % 5 !== 4,
        -0.265 - 0.217 * rnd(),
      )
    }
  brassAndBag(room.at(2.927, 9.128, -half + 0.166))
  lowWinds(room.at(1.552, 11.058, -2.395))
  percussion(room.at(12.72, 8.116, -0.071), true)
  bassDrum(room.at(14.462, 8.041, -0.039))
  f.target(-6.312, -3.682, half - 0.355, 0.163)
}
