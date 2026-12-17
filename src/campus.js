// Local metres. +x goes down the hill, +z across Pine toward the CIC.
// Digitized by eye against the Arkansas 2023 orthophoto, UA aerial, and visitor map.
// These estimates describe exterior massing and playable grounds only.
export const PI = Math.PI,
  TAU = PI * 2
export const clamp = (n, min, max) => Math.min(max, Math.max(min, n))
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export function random(seed = 1701) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
// Smoothed relative grades in metres. Control points were estimated by reading
// the state elevation grid against the orthophoto. Flat landings are intentional.
const east = [-125, -80, -30, -19, -5, 15, 32, 47, 68, 83, 106, 123, 145, 190]
const profiles = [
  [-104, -6, -7, -8, -9, -9, -9, -10, -10, -11, -12, -13, -14, -15, -15],
  [-70, 0, -3, -5, -6, -7, -8, -9, -10, -10, -11, -12, -13, -15, -15],
  [-48, 5, 4, 3, 2, 0, 0, -1, -5, -9, -10, -11, -12, -15, -15],
  [-30, 7, 6, 6, 5, 0, 0, 0, -2, -7, -9, -10, -11, -15, -15],
  [0, 8, 7, 7, 7, 0, 0, 0, -1, -6, -8, -10, -12, -15, -15],
  [23, 8, 7, 7, 6, 0, 0, 0, -2, -7, -8, -10, -12, -14, -15],
  [39, 5, 3, 2, 1, -1, -1, -2, -4, -7, -9, -10, -10, -14, -15],
  [55, 0, -1, -3, -4, -5, -5, -6, -7, -8, -9, -10, -10, -14, -15],
  [70, 1, 1, 1, 0, -1, -2, -3, -4, -7, -9, -10, -10, -14, -15],
  [106, 7, 6, 9, 10, 8, 6, 3, 0, -6, -9, -10, -10, -14, -15],
  [164, 14, 17, 20, 21, 22, 23, 20, 14, 10, 1, -7, -9, -12, -15],
]
function blend(a, b, n) {
  const t = clamp((n - a) / (b - a), 0, 1)
  return t * (0.65 + 0.35 * t * (3 - 2 * t))
}
export function ground(x, z) {
  let i = 0,
    j = 0
  while (i < east.length - 2 && x > east[i + 1]) i++
  while (j < profiles.length - 2 && z > profiles[j + 1][0]) j++
  const a = profiles[j],
    b = profiles[j + 1]
  const f = blend(east[i], east[i + 1], x),
    g = blend(a[0], b[0], z)
  return (1 - g) * (a[i + 1] * (1 - f) + a[i + 2] * f) + g * (b[i + 1] * (1 - f) + b[i + 2] * f)
}
// Treads share geometry and collision heights. The adjacent slope stays continuous.
export const plazaSteps = Array.from({ length: 20 }, (_, i) => {
  const x = 124 + i * 0.94
  return { x, y: ground(x - 0.47, 60) + 0.055, z: 61, w: 0.94, d: 6 }
})
export function surface(x, z) {
  const r = Math.hypot(x, z)
  if (r < 8) return Math.max(ground(x, z), r < 7.1 ? 0.39 : r < 7.55 ? 0.26 : 0.13)
  if (x >= 123.53 && x < 142.33 && Math.abs(z - 61) < 3) {
    const step = plazaSteps[Math.min(19, Math.floor((x - 123.53) / 0.94))]
    return Math.max(ground(x, z), step.y)
  }
  return ground(x, z)
}
export const bounds = [-119, -92, 153, 113]
export const north = [-0.83, -0.56]
export const sites = [
  [
    'Student Center',
    'Residential campus',
    22,
    0,
    -5,
    0,
    'The glass tower connects the courtyard to the residence wings on the hill. The Student Center opened in 2012.',
  ],
  [
    'Campus Administration',
    'Clock tower',
    11,
    6,
    13,
    32,
    'The Campus Administration Building (CAB) follows the curve of the courtyard near Pine Street. Look up for its clock.',
  ],
  [
    'Helen Selig Hall',
    'Residential campus',
    13,
    -14,
    10,
    -35,
    'ASMSA restored the former convent and chapel in 2022. Selig Hall sits along the Alumni Lane side of the lawn.',
  ],
  [
    'Selig Auditorium',
    'Former chapel',
    26,
    9,
    39,
    -19,
    'Look for the circular window and steep gable of the former chapel beside Selig Hall.',
  ],
  [
    'Academic Building',
    'Whittington Avenue',
    89,
    67.5,
    103,
    49,
    'Across Pine Street from the former hospital complex, the Academic Building shares the lower campus with the CIC.',
  ],
  [
    'Creativity & Innovation Complex',
    'Whittington Avenue',
    143,
    54,
    125,
    84,
    'The CIC opened in 2019. Its upper glass wall projects over the plaza beside the Academic Building.',
  ],
  [
    'Pine Wing',
    'Former hospital · legacy',
    59.5,
    36.6,
    61,
    20,
    'ASMSA returned the former hospital to the city in 2025. This wing is shown for historical context. Demolition is planned.',
  ],
  [
    'Cedar Wing',
    'Former hospital · legacy',
    29,
    -77,
    54,
    -58,
    'This part of the former hospital faces Cedar Street. Its current condition is unconfirmed. Shown for historical context only.',
  ],
].map(([name, area, x, z, tx, tz, info], id) => ({
  id,
  name,
  area,
  x,
  z,
  tx,
  tz,
  info,
  yaw: Math.atan2(tx - x, tz - z),
}))
export const home = { x: 32, z: 0, yaw: -1.56 }
export const buildings = [
  // centre x,z, width, depth, yaw, facade height above local datum, kind
  [-19, 0, 21, 54, 0, 20, 'center'],
  [-56, -19, 54, 16, 0, 13, 'wing'],
  [-56, 19, 54, 16, 0, 13, 'wing'],
  [-37, 0, 15, 22, 0, 7, 'lounge'],
  [-5, 0, 8, 9.4, 0, 22, 'tower'],
  [14, 33, 29, 11, 0.55, 11.7, 'cab'],
  [1.8, 37, 8, 11, 0, 11.7, 'cabEnd'],
  [10, -36, 35, 11, -0.38, 12, 'selig'],
  [39, -23, 12, 24, 0, 11, 'chapel'],
  [37, -10, 23, 5, 0, 4.1, 'link'],
  [103, 49, 47, 19, 0.2, 14, 'academic'],
  [125, 85, 34, 33, 0.13, 11, 'cic'],
  [61, 20, 39, 16, 0.5, 21, 'old'],
  [54, -59, 25, 33, 0.12, 19, 'old'],
  [67, -16, 9, 61, 0.12, 14, 'old'],
  [86, -29.5, 11, 91, 0.12, 23, 'old'],
  [77, -26, 22, 11, 0.12, 14, 'old'],
  [106, -42, 31, 8, 0.12, 7, 'old'],
].map(([x, z, w, d, a, h, kind]) => {
  const datum = {
    center: 0,
    tower: 0,
    wing: 7,
    lounge: 7,
    cab: -0.3,
    cabEnd: -0.3,
    selig: 0,
    link: -0.23,
    chapel: -0.5,
    academic: -10,
    cic: -10,
  }
  return { x, z, w, d, a, h, kind, y: datum[kind] ?? ground(x, z) }
})

export function local(b, x, z) {
  const c = Math.cos(b.a),
    s = Math.sin(b.a)
  return [(x - b.x) * c - (z - b.z) * s, (x - b.x) * s + (z - b.z) * c]
}
export function world(b, u, v) {
  const c = Math.cos(b.a),
    s = Math.sin(b.a)
  return [b.x + u * c + v * s, b.z - u * s + v * c]
}
export function inside(b, x, z, pad = 0) {
  const [u, v] = local(b, x, z)
  return Math.abs(u) < b.w / 2 + pad && Math.abs(v) < b.d / 2 + pad
}
// Painted crossings are illustrative, not directions for crossing actual streets.
export const crossings = [
  [43, 50.3, 0.38],
  [70, 36.42, 0.504],
  [70.8, 68, 1.715],
  [146, 26, 1.71],
  [30.5, -55.98, 0.2235],
]
export const roads = [
  [
    [-212, 63],
    [-44, 54],
    [19, 56],
    [31, 55],
    [49, 48],
    [98, 22],
    [140, 0],
    [195, -24],
  ],
  [
    [-210, -94],
    [-45, -90],
    [135, -101],
    [205, -104],
  ],
  [
    [129, -135],
    [140, -26],
    [142, 0],
    [167, 179],
  ],
  [
    [-172, -5],
    [-103, -5],
    [-96, -45],
    [24, -54.5],
    [35, -57],
    [33, -94],
  ],
  [
    [61, 41],
    [68, 49],
    [79, 125],
  ],
]
const arc = (r, s, e) =>
  Array.from({ length: 49 }, (_, i) => [
    r * Math.cos(s + ((e - s) * i) / 48),
    r * Math.sin(s + ((e - s) * i) / 48),
  ])
// Approximate walkway centerlines shared by the game, map and travel planner.
export const paths = [
  arc(8, -PI / 2, PI / 2),
  // Allow the arc to pass the auditorium and run along the CAB courtyard screen.
  [
    ...arc(28, -PI / 2, -0.59),
    [24, -12],
    [24, -8],
    [26, -5],
    [28, 0],
    ...arc(28, 0.07, 0.81),
    [16, 21.6],
    [12.5, 23.1],
    [8.6, 25.2],
    [5.5, 27.5],
    [0, 28],
  ],
  [
    [-9, -28],
    [0, -28],
    [0, 28],
    [-9, 28],
  ],
  [
    [0, 0],
    [32, 0],
    [36.8, 6],
    [37.5, 16],
    [36, 24],
    [39.2, 32],
    [46.1, 43.3],
    [55, 38.5],
    [67.3, 32],
  ],
  [
    [0, 0],
    [17, -22],
    [19, -25],
  ],
  [
    [0, 0],
    [22, -12],
    [24, -12],
    [24, -17],
    [32, -16],
  ],
  [
    [0, 0],
    [22, 12.5],
    [26, 14],
    [32, 17],
    [37, 17],
  ],
  [
    [0, 0],
    [13, 18],
    [18, 22],
    [20.4, 21.7],
  ],
  [
    [0, 0],
    [4, 21],
    [2, 27.7],
    [0.4, 30.8],
  ],
  [
    [0, -28],
    [-10, -32.5],
    [-12, -49],
  ],
  [
    [-2, 28],
    [-4, 31],
    [-6, 44],
    [-9, 56],
  ],
  [
    [26, 13],
    [29, 21],
    [34, 30],
    [35, 39],
    [29, 45],
    [9, 49],
    [-12, 48],
    [-92, 48],
    [-96, -47],
  ],
  [
    [31, 49.5],
    [41.1, 46],
    [49, 42.1],
    [67.3, 32],
    [82, 24.5],
    [92, 20.7],
    [96.5, 18.3],
    [99, 15.7],
    [137, -4.5],
  ],
  [
    [67.3, 32],
    [72.6, 41.6],
    [74.1, 48.5],
    [76, 65],
    [80, 68.7],
    [90, 67.3],
    [103, 64.5],
    [117, 62.8],
    [124, 61],
    [142, 60.4],
    [147, 60.5],
  ],
  [
    [71, 42],
    [74.1, 48.5],
    [76, 65],
    [78.5, 81],
    [82, 105],
    [106, 107],
    [150, 104],
  ],
  [
    [103, 64.5],
    [104, 107],
  ],
  [
    [139.4, 15],
    [144.8, 55],
    [152, 103],
  ],
  [
    [72.6, 41.6],
    [91, 37],
    [117, 31.6],
    [129, 29.7],
    [132, 36],
    [139, 45],
    [143, 54],
    [142, 60.4],
  ],
  [
    [30, -51],
    [31.5, -60],
    [30, -83],
    [126, -89],
    [136, -4],
  ],
  [
    [30, -83],
    [-94, -79],
  ],
  [
    [23, -15],
    [26.3, -24.4],
    [30, -31],
    [30, -51],
  ],
  [
    [-90, 0],
    [-82, -9],
    [-45.5, -9],
  ],
  [
    [-82, -9],
    [-82, 9],
    [-45.5, 9],
  ],
  [
    [-85, -30],
    [-11, -30],
  ],
  [
    [59.5, 36.6],
    [58, 32],
  ],
  [
    [-2, -28],
    [-2, -10],
    [0, -7],
  ],
  [
    [-2, 28],
    [-2, 10],
    [0, 7],
  ],
  [
    [-95, 35],
    [-95, -29],
    [-108, -29],
  ],
  [
    [104, 60],
    [107, 64],
    [119, 66],
    [136, 65],
    [142, 61],
  ],
  [
    [41.1, 46],
    [44.9, 55.2],
    [53, 52],
    [59, 49],
    [63, 52],
    [65.4, 68.8],
    [76.2, 67.2],
    [80, 68.7],
  ],
  [
    [10, -29],
    [11, -26],
    [17, -22],
  ],
  [
    [30.5, -6.7],
    [31.3, -3],
    [32, 0],
  ],
  [
    [31.5, 30.5],
    [35, 29.5],
    [39, 32],
  ],
]
export const lots = [
  [-51, 38, 62, 10, 0],
  [-52, -38, 66, 8, 0.04],
  [93, 87, 18, 36, 0.14],
  [-108, 12, 19, 72, 0],
  [126, -61, 15, 37, 0.12],
]
export const benches = [
  [6, 25, 0.22],
  [18, 18, 0.86],
  [18, -18, -0.86],
  [6, -25, -0.22],
  [25, 7, 1.3],
  [21.8, -6, -1.3],
  [-6, 31, 0],
  [96, 64, 0.2],
  [129, 67, 0.13],
  [-58, 6.8, 0],
]
export const trees = [
  [8, 18, 7],
  [18, 7.8, 6.6],
  [8, -18, 7.7],
  [19, -8, 6.8],
  [34, 12, 7.3],
  [27, 40, 6],
  [37, 38, 8],
  [48, -5, 6],
  [-11, 33, 7],
  [-17, 30, 9],
  [-6, -33.7, 6],
  [-2, -45, 7],
  [23, -42, 6],
  [37, -44, 8],
  [50, -27, 6],
  [50, 2, 7],
  [57, -4, 7],
  [70, 28, 7],
  [77, 48, 6],
  [79, 62, 8],
  [88, 63, 4],
  [108, 61, 4],
  [133, 31, 6],
  [101, 12, 6],
  [111, 7, 7],
  [116, -3, 7],
  [128, -6, 6],
  [139, 19, 6],
  [135, 43, 8],
  [137, 29, 10],
]
const rng = random()
for (let i = 0; i < 20; i++) trees.push([-95 + i * 6, -86 + rng() * 1.7, 6 + rng() * 5])
for (let i = 0; i < 14; i++) trees.push([-89 + i * 6, 45, 5 + rng() * 4])
export const lamps = []
for (const s of [-1, 1]) {
  lamps.push([20, s * 16, PI / 2, 0])
  for (const j of [5, 17]) lamps.push([j, s * Math.sqrt(24 ** 2 - j * j), 0.5, 0])
  for (let j = 0; j < 6; j++) lamps.push([-13 - j * 13, s * 31, 0, 0])
}
for (const [x, z] of [
  [34.9, 25],
  [37, 44],
  [55, 36],
  [76, 24.9],
  [85, 70],
  [114, 61],
  [139, 58],
  [146, 73],
  [116, 18],
  [80, 73],
  [86, -81],
  [30, -68],
  [32.5, -33],
])
  lamps.push([x, z, 0.1, 1])
export const cars = []
for (const [x, z, w, d, a] of lots) {
  for (let i = -w / 2 + 2; i < w / 2; i += 5.6) {
    if (d > w || rng() < 0.42) continue
    const [X, Z] = world({ x, z, a }, i, -d / 2 + 2.5)
    cars.push({ x: X, z: Z, w: 2, d: 4.3, a, h: 1.6, y: ground(X, Z) })
  }
}
// Explicit small props keep path previews and actual collisions consistent.
export const props = [
  // L-shaped exterior service screen and the stairs at the CAB.
  { x: 11.21, z: 27.11, a: 0.55, w: 14.45, d: 1.9, h: 2 },
  { x: 27.05, z: 25, a: 0.55, w: 1.66, d: 11, h: 5 },
  { x: 141.6, z: 68, a: -1.44, w: 7, d: 0.86, h: 2.05 },
  ...[-1, 1].flatMap((s) =>
    Array.from({ length: 5 }, (_, i) => ({
      x: -6.65,
      z: s * (7.6 + i * 4.2),
      a: 0,
      w: 1.15,
      d: 1.15,
      h: 3,
    })),
  ),
]
export const obstacles = [
  ...buildings,
  ...props,
  ...cars,
  ...benches.map(([x, z, a]) => ({ x, z, w: 2.2, d: 0.68, a, h: 1, y: ground(x, z) })),
  ...[...trees, ...lamps].map(([x, z]) => ({ x, z, w: 0.46, d: 0.46, a: 0, h: 4, y: ground(x, z) })),
]
export function blocked(x, z, pad = 0.36) {
  return (
    x < bounds[0] ||
    z < Math.max(bounds[1], -85 - x * 0.055) ||
    x > Math.min(bounds[2], 139 + z * 0.14) ||
    z > bounds[3] ||
    obstacles.some((b) => Math.abs(b.x - x) < 52 && Math.abs(b.z - z) < 52 && inside(b, x, z, pad))
  )
}
export function move(p, dx, dz) {
  const steps = Math.ceil(Math.hypot(dx, dz) / 0.15)
  for (let i = 0; i < steps; i++) {
    if (!blocked(p.x + dx / steps, p.z + dz / steps)) {
      p.x += dx / steps
      p.z += dz / steps
      continue
    }
    if (!blocked(p.x + dx / steps, p.z)) p.x += dx / steps
    if (!blocked(p.x, p.z + dz / steps)) p.z += dz / steps
  }
}
