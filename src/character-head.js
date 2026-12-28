import { hinge } from './character-rig.js'

// Chin, jaw, lower lip, cheeks, eye sockets, brow and crown. Each ring
// gives height, half-width, rear and front. The hair follows a second
// curved surface with a lower hairline at the nape than at the temples.
const face = [
  [1.537, 0.018, 0.046, 0.085],
  [1.542, 0.034, 0.023, 0.099],
  [1.552, 0.047, -0.008, 0.105],
  [1.566, 0.06, -0.039, 0.103],
  [1.575, 0.065, -0.051, 0.106],
  [1.593, 0.071, -0.067, 0.105],
  [1.616, 0.079, -0.081, 0.105],
  [1.628, 0.079, -0.086, 0.1055],
  [1.642, 0.078, -0.087, 0.106],
  [1.656, 0.078, -0.087, 0.106],
  [1.674, 0.079, -0.084, 0.103],
  [1.701, 0.075, -0.078, 0.094],
  [1.727, 0.057, -0.061, 0.072],
  [1.748, 0.02, -0.021, 0.034],
]
// Share the curved profile between the skin and its details so the
// eyebrows and eyelids stay flush, even across the cheekbones.
function section(rows, y) {
  y = Math.max(rows[0][0], Math.min(y, rows.at(-1)[0]))
  const i = Math.max(
    1,
    rows.findIndex((r) => r[0] >= y),
  )
  const from = rows[i - 1],
    to = rows[i]
  const prev = rows[i - 2] ?? from,
    next = rows[i + 1] ?? to
  const span = to[0] - from[0]
  const t = (y - from[0]) / span
  return from.map((v, k) => {
    if (!k) return y
    const d = to[k] - v
    const a = d * (v - prev[k]) < 0 ? 0 : (to[k] - prev[k]) / (to[0] - prev[0])
    const b = d * (next[k] - to[k]) < 0 ? 0 : (next[k] - v) / (next[0] - from[0])
    return v + d * t * t * (3 - 2 * t) + span * t * (1 - t) * (a * (1 - t) - b * t)
  })
}
const nose = [
  [1.586, 0, 0.01],
  [1.59, 0.004, 0.012],
  [1.593, 0.014, 0.011],
  [1.597, 0.019, 0.01],
  [1.6, 0.02, 0.009],
  [1.605, 0.017, 0.009],
  [1.614, 0.011, 0.008],
  [1.63, 0.007, 0.008],
  [1.649, 0, 0.011],
]
const bell = (x) => Math.exp(-x * x)
function relief(x, y) {
  const u = Math.abs(x)
  const cheek = 0.0065 * bell((u - 0.041) / 0.024) * bell((y - 1.617) / 0.033)
  const socket = -0.0041 * bell((u - 0.033) / 0.024) * bell((y - 1.629) / 0.011)
  const chin = 0.003 * bell(u / 0.024) * bell((y - 1.552) / 0.011)
  const mouth = 0.0014 * bell(u / 0.016) * bell((y - 1.579) / 0.009)
  const corner = -0.0016 * bell((u - 0.024) / 0.005) * bell((y - 1.578) / 0.004)
  const [, rise, width] = section(nose, y)
  const bridge = rise * bell(u / width)
  const wing = 0.0092 * bell((u - 0.011) / 0.0054) * bell((y - 1.597) / 0.0055)
  const brow = 0.0021 * bell((u - 0.032) / 0.022) * bell((y - 1.642) / 0.009)
  return cheek + bridge + wing + brow + socket + chin + mouth + corner
}
function contour(x, y) {
  const [, w, b, f] = section(face, y)
  return b + ((f - b) * (1 + Math.sqrt(Math.max(0, 1 - (x / w) ** 2)))) / 2 + relief(x, y)
}

function features({ oval, pipe }, head, eyes, skin, hair) {
  for (const s of [-1, 1]) {
    const eye = (x, y, depth = 0, size = 1) => [s * x, y, contour(x, y) + depth, size]
    oval(head, skin, s * 0.0086, 1.5936, contour(0.0086, 1.5936) - 0.0004, 0.0029, 0.0011, 0.0018, 0.23, 8)
    pipe(
      head,
      hair,
      [
        eye(0.017, 1.641, 0.001, 0.35),
        eye(0.022, 1.642, 0.001),
        eye(0.037, 1.645, 0.001, 0.92),
        eye(0.047, 1.645, 0.001, 0.78),
        eye(0.056, 1.641, 0.001, 0.13),
      ],
      0.003,
      0.0025,
      0.83,
    )
    const rim = [
      eye(0.019, 1.628, 0.001, 0.1),
      eye(0.025, 1.6285, 0.001, 0.76),
      eye(0.033, 1.629, 0.001),
      eye(0.042, 1.629, 0.001, 0.76),
      eye(0.048, 1.629, 0.001, 0.1),
    ]
    pipe(eyes, '#eee3d5', rim, 0.002, 0.0036, 0.85, 8)
    const iris = eye(0.032, 1.629, 0.0028)
    oval(eyes, '#362423', ...iris.slice(0, 3), 0.0051, 0.00395, 0.0027, 0.87)
    oval(eyes, '#181517', iris[0], iris[1], iris[2] + 0.0017, 0.0026, 0.00365, 0.0017, 1, 8)
    oval(eyes, '#f3e4d1', iris[0] - 0.001, 1.6305, iris[2] + 0.0034, 0.001, 0.0009, 0.00087, 0.76, 6)
    for (const edge of [1, -1]) {
      const lid = rim.map(([x, y, z, k]) => [x, y + edge * 0.00387 * k, z + 0.00048, 0.5 + k / 2])
      pipe(eyes, edge > 0 ? '#392426' : skin, lid, 0.0016, 0.0012, edge > 0 ? 0.78 : 0.73)
    }
    // The helix and the hollow inside it sit just outside the temple.
    oval(head, skin, s * 0.086, 1.611, 0.008, 0.004, 0.013, 0.0086, 0.54)
    pipe(
      head,
      skin,
      [
        [s * 0.082, 1.6, 0.004],
        [s * 0.087, 1.619, -0.002],
        [s * 0.09, 1.633, 0.004],
        [s * 0.087, 1.632, 0.014],
        [s * 0.081, 1.612, 0.021],
      ],
      0.0037,
      0.0037,
      1.03,
    )
    pipe(
      head,
      skin,
      [
        [s * 0.088, 1.601, 0.01, 0.32],
        [s * 0.09, 1.616, 0.012],
        [s * 0.088, 1.624, 0.007, 0.52],
      ],
      0.002,
      0.002,
      0.87,
    )
  }
  for (const edge of [-1, 1, 0]) {
    const line = []
    for (let i = -6; i <= 6; i++) {
      const x = 0.00387 * i
      const width = 1 - Math.abs(i / 6) ** 2
      const y = 1.577 - width * 0.0026 + edge * 0.0024 * width + Math.min(0.001, Math.abs(x) * 0.17)
      line.push([x, y, contour(x, y) + 0.001 + (edge ? 0 : 0.0025), 0.07 + width])
    }
    pipe(
      head,
      edge ? skin : '#562e2d',
      line,
      edge ? 0.0031 : 0.00092,
      edge ? 0.0021 : 0.00092,
      edge === -1 ? 0.85 : 0.53,
    )
  }
}

const cut = [
  [1.56, 0.064, -0.046, 0.095],
  [1.583, 0.075, -0.069, 0.101],
  [1.615, 0.08, -0.091, 0.107],
  [1.642, 0.084, -0.098, 0.11],
  [1.667, 0.086, -0.097, 0.111],
  [1.69, 0.091, -0.093, 0.117],
  [1.714, 0.089, -0.084, 0.115],
  [1.735, 0.08, -0.07, 0.096],
  [1.754, 0.064, -0.055, 0.08],
  [1.768, 0.04, -0.032, 0.056],
  [1.775, 0.026, -0.018, 0.038],
  [1.78, 0.001, 0.01, 0.012],
]
function hairPoint(a, t, variant) {
  const sn = Math.sin(a),
    cs = Math.cos(a)
  const nape =
    (variant === 1 ? 1.55 + 0.014 * Math.max(0, cs) : 1.569) +
    0.056 * (cs + 1) +
    0.012 * sn * sn -
    0.019 * bell((cs - 0.33) / 0.154) +
    0.002 * Math.sin(23 * a) +
    0.005 * Math.sin(7 * a)
  const y = nape + (1.78 - nape) * t
  const [, w, b, f] = section(cut, y)
  const u = 4 * t * (1 - t)
  const curl = Math.sin(a * 9 + 3 * t) + 0.65 * Math.cos(a * 13 - 4 * t) + 0.26 * Math.sin(a * 35 + 11 * t)
  // Keep the layer behind the ear outside the skull. In the short
  // profile adjacent strips span a larger arc and can cut the temple.
  const temple = 0.09 * bell((y - 1.613) / 0.051) * bell((cs + 0.32) / 0.72)
  const gain = 1 + temple + (0.033 * curl + (variant === 2 ? 0.134 : 0)) * u
  return [
    w * sn * gain - 0.009 * t + 0.002 * Math.sin(a * 5 + t * 6) * u,
    y + (variant === 2 ? 0.009 : 0.0025) * u * curl,
    (b + f) / 2 + ((f - b) * cs * gain) / 2,
  ]
}
function hairStyle({ loft, pipe, oval, compact }, head, hair, variant) {
  const levels = Array.from({ length: compact ? 7 : 20 }, (_, i) => [i, 1, 0, 0])
  loft(head, hair, levels, {
    n: compact ? 17 : 80,
    bend(v, a, i) {
      const fraction = i / (levels.length - 1)
      const t = compact ? 1 - Math.pow(1 - fraction, 1.29) : fraction
      ;[v.x, v.y, v.z] = hairPoint(a, t, variant)
      v.shade = 0.66 + 0.54 * t + 0.22 * Math.sin(26 * a + 7 * t) + 0.15 * Math.cos(7 * a - 5 * t)
    },
  })
  if (!compact) {
    for (let i = 0; i < 48; i++) {
      const base = ((i + 0.14 * Math.sin(i * 5)) * 2 * Math.PI) / 48
      const points = []
      for (let k = 0; k < 9; k++) {
        const t = k / 8,
          a = base + 0.83 * t + 0.13 * Math.sin(t * 5 + base * 3)
        const [x, y, z] = hairPoint(a, 0.91 * t, variant)
        const lock = 0.063 + Math.sin(t * Math.PI) ** 0.65
        points.push([x, y - (1 - t) ** 5 * (0.004 + 0.004 * Math.sin(13 * base)), z, lock])
      }
      pipe(head, hair, points, 0.0054, 0.0037, 0.92 + Math.sin(4 * i) * 0.23, 5)
    }
  }
  if (variant === 1) {
    oval(head, hair, 0, 1.68, -0.103, 0.051, 0.054, 0.045, 1, 8)
    pipe(
      head,
      hair,
      [
        [0, 1.679, -0.124, 0.66],
        [0, 1.652, -0.143, 0.92],
        [0.005, 1.585, -0.146],
        [0.016, 1.515, -0.153, 0.78],
        [0.029, 1.457, -0.16, 0.34],
        [0.035, 1.448, -0.16, 0.09],
      ],
      0.048,
      0.039,
      0.95,
    )
  }
}

export function portrait(fabric, { chest, head, eyes, crown }, { Skin, Hair }, variant) {
  const { loft, oval, compact, pipe } = fabric
  loft(hinge(head, chest, 1.536, 0.06), Skin, [
    [1.405, 0.112, -0.09, 0.081, 0, 0.4],
    [1.479, 0.064, -0.065, 0.071, 0, 0.59],
    [1.523, 0.055, -0.049, 0.066, 0, 0.79],
    [1.57, 0.052, -0.042, 0.071, 0, 0.61],
    [1.61, 0.046, -0.04, 0.06],
  ])
  const featuresY = compact
    ? [1.538, 1.552, 1.576, 1.59, 1.598, 1.614, 1.628, 1.641, 1.67, 1.706, 1.73]
    : Array.from({ length: 46 }, (_, i) => (i <= 36 ? 1.537 + 0.0036 * i : 1.6666 + (i - 36) * 0.009))
  const levels = featuresY.map((y) => section(face, y))
  loft(head, Skin, levels, {
    n: compact ? 15 : 92,
    bend(v, a, i) {
      // Concentrate sampling around the nose and eye sockets.
      const [, w, b, f] = levels[i]
      a -= 0.66 * Math.sin(a)
      v.x = w * Math.sin(a)
      v.z = b + ((f - b) * (1 + Math.cos(a))) / 2
      if (Math.cos(a) > 0) {
        v.z += relief(v.x, v.y)
        const socket = ((Math.abs(v.x) - 0.032) / 0.026) ** 2 + ((v.y - 1.631) / 0.012) ** 2
        v.shade -= 0.26 * Math.exp(-socket)
      }
      v.shade *= 1 - 0.23 * bell((v.y - 1.537) / 0.014) - 0.125 * bell((v.y - 1.681) / 0.016)
    },
  })
  for (const s of [-1, 1]) {
    oval(head, Skin, s * 0.079, 1.61, 0.009, 0.0105, 0.026, 0.015, 0.94)
    if (compact) {
      const brow = (u, y, k = 1) => [s * u, y, contour(u, y) + 0.0006, k]
      pipe(
        head,
        Hair,
        [brow(0.016, 1.644, 0.41), brow(0.023, 1.645), brow(0.041, 1.646, 0.79), brow(0.055, 1.642, 0.16)],
        0.00284,
        0.00219,
        0.79,
      )
      // One curved lens per eye, bound to the blinking joint. Paint the
      // iris, lashes and catchlight in bind coordinates to keep the edge
      // smooth on a small face seen from half a room away.
      loft(
        eyes,
        { finish: 3, color: '#fff5eb' },
        [
          [1.6249, 0.0031, -0.001, 0.0003],
          [1.6267, 0.0118, -0.002, 0.0011],
          [1.629, 0.015, -0.002, 0.0014],
          [1.6321, 0.0107, -0.002, 0.0012],
          [1.6337, 0.0038, -0.001, 0.0004],
        ],
        {
          n: 6,
          bend(v) {
            v.x += s * 0.033
            v.y += 0.051 * (Math.abs(v.x) - 0.033)
            v.z += contour(v.x, v.y) + 0.00084
          },
        },
      )
    }
  }
  if (compact) {
    const lip = (x, y, k = 1) => [x, y, contour(x, y) + 0.00097, k]
    pipe(
      head,
      Skin,
      [
        lip(-0.021, 1.578, 0.21),
        lip(-0.01, 1.5755),
        lip(0, 1.5751),
        lip(0.01, 1.5755),
        lip(0.021, 1.578, 0.21),
      ],
      0.00128,
      0.00139,
      0.26,
    )
  } else features(fabric, head, eyes, Skin, Hair)
  hairStyle(fabric, hinge(crown, head, 1.661, 0.016), Hair, variant)
}

export function ballCap({ loft, pipe, oval, compact }, { head }, { Jacket }) {
  loft(
    head,
    Jacket,
    [
      [1.665, 0.098, -0.109, 0.126, 0, 0.67],
      [1.674, 0.102, -0.111, 0.129],
      [1.687, 0.102, -0.111, 0.131],
      [1.718, 0.099, -0.103, 0.127],
      [1.751, 0.088, -0.088, 0.111],
      [1.772, 0.066, -0.067, 0.083],
      [1.787, 0.035, -0.03, 0.048],
      [1.793, 0.008, 0.001, 0.017],
    ],
    {
      n: compact ? 12 : 28,
      power: 0.87,
      bend(v, a) {
        v.y += (Math.cos(a) * 0.016 * (1.793 - v.y)) / 0.128
      },
    },
  )
  // Curved bill from two shallow arcs, with a stitched leading edge.
  const brim = []
  for (let i = -7; i <= 7; i++) {
    const x = i / 7,
      rim = Math.sqrt(1 - 0.92 * x * x)
    brim.push([0.099 * x, 1.684 - 0.019 * x * x, 0.104 + 0.101 * rim])
  }
  loft(
    head,
    Jacket,
    [
      [1.681, 0.101, 0.045, 0.204, 0, 0.37],
      [1.686, 0.102, 0.044, 0.209, 0, 1.21],
      [1.693, 0.089, 0.048, 0.15],
    ],
    {
      n: compact ? 12 : 30,
      power: 0.76,
      bend(v) {
        v.y -= (v.x / 0.1) ** 2 * 0.019
      },
    },
  )
  if (compact) return
  pipe(head, Jacket, brim, 0.0018, 0.0018, 0.64)
  oval(head, Jacket, 0, 1.797, 0.009, 0.012, 0.006, 0.012, 0.69)
  for (const s of [-1, 1]) {
    pipe(
      head,
      Jacket,
      [
        [s * 0.082, 1.673, -0.074],
        [s * 0.077, 1.723, -0.066],
        [s * 0.047, 1.77, -0.038],
        [0, 1.797, 0.009],
      ],
      0.0014,
      0.0014,
      0.62,
    )
  }
  pipe(
    head,
    '#f1e8d1',
    [
      [-0.024, 1.711, 0.129],
      [-0.007, 1.734, 0.128],
      [0.002, 1.725, 0.129],
      [0.011, 1.731, 0.128],
      [0.026, 1.711, 0.129],
    ],
    0.0026,
  )
}
