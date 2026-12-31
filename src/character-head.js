import { hinge } from './character-rig.js'

// Chin, jaw, lower lip, cheeks, eye sockets, brow and crown. Each ring
// gives height, half-width, rear and front. The hair follows a second
// curved surface with a lower hairline at the nape than at the temples.
const face = [
  [1.526, 0.011, 0.041, 0.074],
  [1.53, 0.024, 0.018, 0.09],
  [1.539, 0.036, -0.007, 0.099],
  [1.55, 0.05, -0.034, 0.1],
  [1.563, 0.059, -0.046, 0.098],
  [1.577, 0.064, -0.061, 0.1005],
  [1.591, 0.067, -0.069, 0.1015],
  [1.607, 0.071, -0.079, 0.1015],
  [1.618, 0.073, -0.085, 0.101],
  [1.63, 0.074, -0.09, 0.102],
  [1.645, 0.0745, -0.091, 0.1055],
  [1.663, 0.075, -0.09, 0.1035],
  [1.68, 0.074, -0.086, 0.0995],
  [1.701, 0.071, -0.075, 0.091],
  [1.727, 0.055, -0.057, 0.069],
  [1.742, 0.03, -0.029, 0.041],
  [1.746, 0.009, -0.005, 0.023],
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
  [1.585, 0, 0.009],
  [1.588, 0.0025, 0.008],
  [1.59, 0.007, 0.0075],
  [1.592, 0.0124, 0.0086],
  [1.595, 0.0169, 0.0092],
  [1.598, 0.0191, 0.0097],
  [1.602, 0.0187, 0.0093],
  [1.61, 0.0149, 0.0088],
  [1.623, 0.0091, 0.0087],
  [1.634, 0.003, 0.0093],
  [1.645, 0.0008, 0.011],
  [1.653, 0, 0.012],
]
const bell = (x) => Math.exp(-x * x)

// In the local frame, positive z points towards the nose. Keep the
// profile continuous from the bridge through the cheeks and jaw. That
// also keeps the shading continuous when the visitor turns in profile.
function relief(x, y) {
  const u = Math.abs(x)
  const cheek = 0.01 * bell((u - 0.041) / 0.026) * bell((y - 1.607) / 0.023)
  const socket = -0.0056 * bell((u - 0.033) / 0.025) * bell((y - 1.63) / 0.009)
  const chin = 0.0033 * bell(u / 0.025) * bell((y - 1.546) / 0.01)
  const hollow = -0.0019 * bell(u / 0.017) * bell((y - 1.56) / 0.004)
  const muzzle = 0.0028 * bell(u / 0.029) * bell((y - 1.576) / 0.014)
  const fold = -0.0014 * bell((u - 0.012 - (1.592 - y) * 0.54) / 0.0039) * bell((y - 1.589) / 0.011)
  const lip = y - 1.574 - 0.0023 * (u / 0.023) ** 2 - 0.00056 * (x / 0.023)
  const breadth = bell((u / 0.021) ** 2)
  const mouth =
    breadth *
    (0.0031 * bell((lip + 0.003) / 0.0032) +
      0.0029 * bell((lip - 0.0025) / 0.0035) -
      0.0012 * bell(lip / 0.0011))
  const ridge = 0.00068 * bell((u - 0.0048) / 0.0028) * bell((y - 1.583) / 0.005)
  const corner = -0.0016 * bell((u - 0.023) / 0.0038) * bell((y - 1.577) / 0.004)
  const [, rise, width] = section(nose, y)
  const bridge = rise * bell((u / (width * 1.023)) ** 1.1)
  const lowerLid = 0.0024 * bell((y - 1.623 - (0.0008 * x) / 0.032) / 0.0029) * bell((u - 0.032) / 0.0155)
  const canthus = -0.0017 * bell((u - 0.019) / 0.0045) * bell((y - 1.628) / 0.006)
  const jaw = 0.0026 * bell((u - 0.046) / 0.02) * bell((y - 1.564) / 0.016)
  const cheekHollow = -0.0019 * bell((u - 0.049) / 0.018) * bell((y - 1.582) / 0.012)
  const temple = -0.0021 * bell((u - 0.063) / 0.012) * bell((y - 1.626) / 0.015)
  const wing = 0.0089 * bell((u - 0.0122) / 0.006) * bell((y - 1.596) / 0.0056)
  const brow = 0.0038 * bell((u - 0.031) / 0.023) * bell((y - 1.641) / 0.008)
  return (
    cheek +
    bridge +
    wing +
    brow +
    socket +
    chin +
    mouth +
    corner +
    hollow +
    muzzle +
    fold +
    ridge +
    lowerLid +
    canthus +
    jaw +
    cheekHollow +
    temple
  )
}

function contour(x, y) {
  const [, w, b, f] = section(face, y)
  return b + ((f - b) * (1 + Math.sqrt(Math.max(0, 1 - (x / w) ** 2)))) / 2 + relief(x, y)
}

function ear({ loft, visitor }, head, skin, s) {
  const section = [
    [1.583, 0.001, -0.001, 0.003, 0.0715, 0.79],
    [1.584, 0.004, -0.004, 0.008, 0.074, 0.9],
    [1.589, 0.0055, -0.005, 0.012, 0.075, 0.99],
    [1.595, 0.0069, -0.008, 0.016, 0.0764, 0.98],
    [1.603, 0.0084, -0.011, 0.017, 0.0768, 1],
    [1.61, 0.0094, -0.014, 0.018, 0.077, 1],
    [1.617, 0.0097, -0.016, 0.017, 0.0774, 1],
    [1.625, 0.0095, -0.016, 0.016, 0.0776, 1],
    [1.632, 0.0086, -0.015, 0.014, 0.0775, 0.93],
    [1.636, 0.0067, -0.012, 0.011, 0.077, 0.89],
    [1.639, 0.004, -0.008, 0.007, 0.076, 0.83],
    [1.64, 0.001, -0.002, 0.002, 0.076, 0.78],
  ]
  for (const row of section) row[4] *= s
  loft(head, skin, section, {
    n: visitor ? 15 : 29,
    bend(v, a) {
      // Roll the helix over the concha in one continuous surface.
      // Distances are in the plane of the un-tilted ear. The antihelix
      // sweeps forward as it divides above the canal.
      const d = v.y - 1.611
      const r = Math.sqrt((d / 0.027) ** 2 + ((v.z - 0.001) / 0.0158) ** 2)
      const helix = bell((r - 0.838) / 0.172)
      const anti = bell((v.z + 0.0042 + 0.36 * d) / 0.003) * bell((d + 0.001) / 0.015)
      const tragus = bell((v.z - 0.0091) / 0.0031) * bell((d + 0.004) / 0.0064)
      const channel = bell((v.z - 0.004) / 0.0058) * bell((d + 0.003) / 0.0096)
      const side = Math.min(1, Math.max(0, Math.sin(a) * s * 2))
      const ridges = helix * 0.0033 + anti * 0.0041 + tragus * 0.0044
      v.x += s * (side * (ridges - 0.0061 * channel - 0.0018) + 0.082 * d)
      v.shade *=
        1 + side * (0.125 * helix + 0.204 * anti - 0.532 * channel - 0.163 * bell((r - 0.542) / 0.174))
      v.z += 0.0044 - d * 0.227
    },
  })
}

const cornea = { finish: 3, color: '#fff9f6' }

function features(fabric, head, eyes, skin, hair, profile) {
  const { loft, pipe } = fabric
  for (const s of [-1, 1]) {
    ear(fabric, head, skin, s)
    // The visible surface tapers toward both corners. The curved lids
    // and lashes share the blink joint so they meet at the same seam.
    const n = fabric.visitor ? 12 : 22
    const tilt = 0.00106 + 0.00089 * Math.sin(2.21 * profile + 0.97)
    const width = 0.01465 + 0.00087 * Math.cos(2.532 * profile)
    const rim = Array.from({ length: n + 1 }, (_, i) => {
      const t = (i / n - 0.5) * 2
      const x = s * 0.032 + width * t
      const shape = Math.pow(Math.max(0, 1 - t * t), 0.737)
      return {
        x,
        y: 1.629 + tilt * t * s + 0.00032 * shape - 0.00015 * s,
        width: shape,
        depth: 0.00038 + 0.00185 * shape,
      }
    })
    const rows = rim.map((_, i) => [i, 0, 0, 0])
    loft(eyes, cornea, rows, {
      n: fabric.visitor ? 10 : 16,
      bend(v, a, i) {
        const p = rim[i],
          u = -Math.sin(a),
          d = Math.cos(a)
        v.x = p.x
        v.y = p.y + p.width * u * (u > 0 ? 0.00436 : 0.0035)
        v.z = contour(v.x, v.y) + p.depth + d * (0.0003 + 0.00173 * p.width)
        v.shade = 1 - 0.22 * (1 - p.width)
      },
    })
    for (const side of [1, -1]) {
      const path = rim.map(({ x, y, width, depth }) => {
        const v = y + width * (side > 0 ? 0.00436 : -0.0035)
        return [x, v, contour(x, v) + depth + 0.00029, 0.18 + 0.82 * width]
      })
      pipe(
        eyes,
        side > 0 ? '#2a1e20' : skin,
        path,
        side > 0 ? 0.00068 : 0.00052,
        0.00086,
        side > 0 ? 0.75 : 0.76,
        6,
      )
      if (side > 0) {
        const line = path.map(([x, y, z, k]) => [x, y + 0.00165 * k, z - 0.00079 * k, k])
        pipe(eyes, skin, line, 0.00125, 0.00157, 0.87, 6)
      }
    }
    const curve = []
    const segments = fabric.visitor ? 13 : 19
    for (let i = 0; i <= segments; i++) {
      const t = i / segments
      const x = 0.013 + t * 0.0445
      const y =
        1.642 + 0.00065 * s + 0.0059 * Math.sin(t * 2.69) - 0.001 * t - 0.0035 * Math.max(0, t - 0.67) * 2
      const k =
        (0.11 + (0.75 + 0.187 * Math.sin(profile * 4.862)) * (1 - t) ** 0.55) *
        (0.38 + 0.62 * Math.min(1, t * 7))
      const dy =
        0.00031 * Math.sin(33 * t + s) +
        0.0013 * Math.sin(5 * t + s) +
        0.0021 * Math.cos(profile * 1.792 + 2 * t)
      curve.push([x * s, y + dy, contour(x, y + dy) + 0.00037, k])
    }
    pipe(head, hair, curve, 0.0027, 0.0013, 0.88, fabric.visitor ? 5 : 7)
    pipe(
      head,
      hair,
      curve
        .filter((_, i) => i % 2 === 0)
        .map(([x, y, z, w], i) => [
          x,
          y + 0.0021 * w,
          z + 0.00016,
          0.28 + 0.38 * w + 0.14 * Math.cos(7 * i),
        ]),
      0.0012,
      0.00094,
      1.44,
      3,
    )
  }
}

// Follow the skull over the temple and rise above the ear. The smaller
// silhouette of the gathered cut is important when a visitor looks down.
function hairline(a, style) {
  const c = Math.cos(a)
  const front = Math.max(0, c)
  const sideburn = bell((c - 0.255) / 0.122)
  const h =
    style === 1
      ? 1.631 + 0.061 * front ** 1.73 - 0.064 * Math.max(0, -c) ** 0.96
      : 1.631 + 0.055 * front ** 1.33 - 0.054 * Math.max(0, -c) ** 0.88
  const fringe =
    style === 1
      ? 0.0019 * Math.cos(a * 8) - 0.002 * bell(a / 0.17)
      : style === 2
        ? -0.012 *
          front *
          (1 + 0.38 * Math.sin(12 * a + 1.6) + 0.29 * Math.sin(a * 17) + 0.41 * Math.sin(a * 4.9))
        : front * (0.013 * Math.sin(3.3 * a + 0.74) - 0.001 + 0.003 * Math.sin(8.5 * a))
  return (
    h +
    fringe +
    0.004 * bell(c / 0.19) -
    0.0145 * sideburn +
    0.0017 * Math.sin(a * 27 + 1) +
    0.0019 * Math.sin(13 * a)
  )
}

function hairPoint(a, t, style, compact = false) {
  const sn = Math.sin(a),
    c = Math.cos(a)
  const nape = hairline(Math.atan2(sn, c), style)
  const u = 1 - (1 - t) ** 1.56
  const root = nape + (1.74599 - nape) * u
  const [, w, b, f] = section(face, root)
  const swell = (1 - Math.exp(-t * 21)) * (1 - u ** 3.6)
  const crown = 0.5 - 0.5 * Math.cos(t * Math.PI)
  const curl =
    Math.sin(a * 11 + 4 * t) + 0.53 * Math.cos(a * 17 - 4.5 * t) + 0.26 * Math.sin(a * 27 + t * 11)
  const temple = bell((root - 1.621) / 0.022) * bell((c - 0.01) / 0.21)
  const wave = style === 2 ? 0.0056 : style === 1 ? 0.0016 : 0.0028
  const fringe = Math.max(0, c)
  const volume = style === 1 ? 0.006 : style === 2 ? 0.014 : 0.008
  const lift = style === 1 ? 0.009 : style === 2 ? 0.017 : 0.013
  const cap = 1 - t ** 27
  const side = (1 - 0.69 * temple) * (volume * (1 - 0.52 * fringe) + wave * curl)
  const edge = (compact ? 0.0046 : 0.00086) * (1 - 0.62 * temple)
  const liftSide = style === 1 ? 0 : 0.0048 * Math.sin(2.5 * a + t * 4) * swell
  const offset = (edge + swell * side + liftSide) * cap
  const forward = (edge + swell * (volume + 0.003 + wave * curl)) * cap
  const flourish = u * Math.max(0, 1 - u) * 4
  const x =
    sn * (w * cap + offset) -
    (style === 1 ? 0.001 : 0.006) * u +
    0.00091 * Math.sin(a * 6 + t * 8) * flourish
  const z = (f + b) / 2 + c * (((f - b) * cap) / 2 + forward)
  const y = root + lift * crown + flourish * (wave * curl + fringe * (style === 1 ? 0.0003 : 0.0035))
  return [x, y, z]
}

function locks({ pipe, visitor }, head, hair, style) {
  const count = visitor ? 23 : style === 2 ? 71 : 62
  for (let i = 0; i < count; i++) {
    const base = ((i + 0.34 * Math.sin(8.31 * i)) * Math.PI * 2) / count
    const paths = []
    const flow = style === 1 ? 0.18 * Math.sin(base) - 0.09 : 0.41 + 0.182 * Math.cos(base * 3 - 0.41)
    const front = Math.max(0, Math.cos(base))
    const slope = style === 2 ? 0.131 : 0.043
    const amplitude = style === 1 ? 0.0011 : 0.0038
    const strand = 0.42 + 0.55 * Math.abs(Math.sin(i * 164.4))
    const steps = visitor ? 5 : 10
    for (let k = 0; k <= steps; k++) {
      const v = k / steps
      const t = (0.64 + 0.16 * Math.sin(i * 27.5)) * v
      const a = base + flow * t + slope * Math.sin(t * 8 + base * 4.2) * v
      const [x, y, z] = hairPoint(a, t, style)
      const width = 0.021 + Math.sin(Math.PI * v) ** 0.78
      const flyaway = (1 - v) ** 6
      const drop = flyaway * (front * (style === 2 ? 0.015 : style === 1 ? 0.0041 : 0.01) + 0.0026) * strand
      const lift = amplitude * width * (0.24 + 0.51 * Math.sin(v * 9 + i)) + 0.0006
      paths.push([x + Math.sin(a) * lift, y - drop + lift * v, z + Math.cos(a) * lift, width * strand])
    }
    pipe(head, hair, paths, 0.0022, 0.0015, 0.98 + 0.17 * Math.cos(i * 4.116), 4)
  }
  // Tapered fringe between the larger locks. Draw only the outer edge
  // of each crossing tuft. Its root disappears into the swept crown.
  const strands = visitor ? 15 : 30
  for (let i = 0; i < strands; i++) {
    const start = -1.32 + (2.64 * (i + 0.25 * Math.sin(14 * i))) / strands
    const len = 0.017 + 0.012 * Math.sin(i * 8.51)
    const r = style === 1 ? 0.26 : style === 2 ? 0.84 : 1
    const points = []
    for (let j = 0; j < 4; j++) {
      const t = j / 3
      const a = start + (0.035 + 0.068 * r) * t + 0.025 * Math.sin(i + t * 4)
      const [x, y, z] = hairPoint(a, t * 0.158, style)
      const tip = (1 - t) ** 2
      const push = 0.00021 + (0.00087 + 0.0007 * Math.sin(13 * i)) * Math.sin(t * Math.PI)
      points.push([
        x - 0.0063 * tip * r + Math.sin(a) * push,
        y - (0.0012 + len * 0.349) * tip * r,
        z + Math.cos(a) * (push + 0.006 * tip * r),
        [0.062, 0.727, 0.94, 0.206][j],
      ])
    }
    pipe(head, hair, points, 0.00205, 0.0015, 0.96 + 0.28 * Math.cos(i * 10.9), visitor ? 3 : 5)
  }
}

function gather({ pipe, oval, compact, visitor }, head, hair, swing) {
  const band = '#3a2b30'
  oval(head, hair, 0, 1.68, -0.095, 0.043, 0.04, 0.036, 0.92, compact ? 8 : 14)
  const tail = [
    [0, 1.686, -0.103, 0.58],
    [0, 1.686, -0.123, 0.57],
    [0, 1.66, -0.144, 0.91],
    [0.005, 1.612, -0.151, 1],
    [0.012, 1.561, -0.15, 0.96],
    [0.024, 1.501, -0.159, 0.68],
    [0.029, 1.468, -0.16, 0.44],
    [0.033, 1.448, -0.157, 0.04],
  ]
  pipe(
    swing,
    hair,
    compact ? tail.filter((_, i) => i !== 1 && i !== 6) : tail,
    0.041,
    0.036,
    0.93,
    compact ? 4 : 15,
  )
  if (!compact) {
    pipe(
      head,
      band,
      [
        [0, 1.688, -0.11],
        [0, 1.685, -0.126],
      ],
      0.027,
      0.026,
      0.91,
      15,
    )
    const count = visitor ? 10 : 19
    for (let i = 0; i < count; i++) {
      const a = (i * Math.PI * 2) / count
      const path = tail.slice(1).map(([x, y, z, r], j) => {
        const t = j / 6
        const w = a + 0.31 * Math.sin(t * 6 + a * 2)
        const width = r * 0.0395
        const d = Math.cos(w) * width
        return [
          x + width * Math.sin(w) + t * t * 0.012 * Math.sin(a),
          y - 0.012 * t * t * Math.cos(3 * a) + d * (1 - t) ** 5,
          z + d * (1 - (1 - t) ** 5),
          0.1 + Math.sin(Math.PI * t) ** 0.7,
        ]
      })
      pipe(swing, hair, path, 0.0031, 0.0023, 0.91 + 0.19 * Math.sin(a * 7), 4)
    }
  }
}

export function hairStyle(fabric, rig, hair, variant) {
  const head = hinge(rig.crown, rig.head, 1.687, 0.015)
  const { loft, compact, visitor } = fabric
  const levels = Array.from({ length: compact ? 7 : visitor ? 12 : 21 }, (_, i) => [i, 1, 0, 0])
  loft(head, hair, levels, {
    n: compact ? 17 : visitor ? 49 : 92,
    bend(v, a, i) {
      const t = i / (levels.length - 1)
      ;[v.x, v.y, v.z] = hairPoint(a, t, variant, compact)
      v.shade = 0.69 + 0.35 * t + 0.12 * Math.sin(27 * a + 4 * t) + 0.092 * Math.cos(8 * a - 5 * t)
    },
  })
  if (!compact) locks(fabric, head, hair, variant)
  if (variant === 1) gather(fabric, head, hair, rig.tie ? hinge(rig.head, rig.tie, 1.674, 0.013) : head)
}

// Lower locks hang from the tie, with enough space at the nape to
// clear a hood. Counter-rotate as the head nods and let the tips swing
// slightly out of phase with the shoulders during a stride.
export function settleHair({ head, chest, tie, portrait }, time = 0, motion = 0) {
  if (!tie) return
  const base = portrait?.short ? 0.085 : 0.389
  const pitch = base - 0.54 * head.rotation.x - 0.13 * chest.rotation.x
  tie.rotation.set(
    Math.max(-0.209, Math.min(0.491, pitch + 0.052 * motion * Math.sin(2 * time))),
    0,
    -0.62 * head.rotation.z + 0.087 * motion * Math.sin(time - 0.713),
  )
}

export function portrait(fabric, rig, { Skin, Hair, short }, variant) {
  const { chest, head, eyes } = rig
  const { loft, oval, compact, pipe } = fabric
  loft(
    hinge(head, chest, 1.541, 0.065),
    Skin,
    [
      [1.391, 0.117, -0.088, 0.084, 0, 0.34],
      [1.45, 0.072, -0.073, 0.061, 0, 0.75],
      [1.484, 0.06, -0.064, 0.05, 0, 0.87],
      [1.516, 0.051, -0.06, 0.046, 0, 0.83],
      [1.541, 0.05, -0.057, 0.047, 0, 0.713],
      [1.561, 0.051, -0.051, 0.048, 0, 0.59],
      [1.61, 0.044, -0.04, 0.046],
    ].filter((_, index) => !compact || index === 0 || index === 2 || index === 4 || index === 6),
    {
      n: compact ? 8 : fabric.visitor ? 17 : 22,
      bend(v, a) {
        // Slight hollows behind the paired tendons. The neck merges into
        // the shoulder slope and the base of the jaw rather than a cylinder.
        const t = (v.y - 1.486) / 0.068
        const tendon = bell((Math.cos(a) - 0.84 + 0.7 * t) / 0.24) * bell(t)
        v.z += 0.0027 * tendon
        v.x += 0.0022 * tendon * Math.sin(a)
        v.shade *= 1 + 0.092 * tendon - 0.105 * bell((v.y - 1.537) / 0.021) * Math.max(0, Math.cos(a))
      },
    },
  )
  const featuresY = compact
    ? [1.529, 1.549, 1.574, 1.59, 1.598, 1.614, 1.628, 1.641, 1.67, 1.706, 1.73]
    : [
        1.526,
        1.53,
        1.536,
        1.545,
        1.55,
        1.555,
        1.559,
        1.563,
        ...Array.from({ length: 32 }, (_, i) => 1.565 + i * 0.00125),
        ...Array.from({ length: 20 }, (_, i) => 1.605 + i * 0.0021),
        1.651,
        1.657,
        1.666,
        1.676,
        1.687,
        1.701,
        1.714,
        1.726,
        1.735,
        1.742,
        1.746,
      ]
  const samples = fabric.visitor
    ? featuresY.filter((y, i) => i % 2 === 0 || (y > 1.57 && y < 1.58))
    : featuresY
  // Give the existing cached models different facial proportions.
  // Both levels of detail share the jaw line, bridge and cheek width.
  // Keep the eye centres and the plane of the glasses fixed.
  const profile = variant + (short ? 3 : 0)
  const jawWidth = 0.052 + 0.112 * Math.sin(2.379 * profile + 0.7)
  const chinHeight = 0.00377 * Math.sin(1.37 * profile - 0.37)
  const bridge = 0.00292 * Math.sin(4.027 * profile - 0.47)
  const cheeks = 0.041 * Math.cos(2.363 * profile - 0.167)
  const levels = samples.map((y) => section(face, y))
  loft(head, Skin, levels, {
    n: compact ? 15 : fabric.visitor ? 52 : 84,
    bend(v, a, i) {
      // Concentrate sampling around the nose and eye sockets.
      const [, w, b, f] = levels[i]
      a -= 0.66 * Math.sin(a)
      v.x = w * Math.sin(a)
      v.z = b + ((f - b) * (1 + Math.cos(a))) / 2
      if (Math.cos(a) > 0) {
        v.z += relief(v.x, v.y)
        const socket = ((Math.abs(v.x) - 0.032) / 0.026) ** 2 + ((v.y - 1.631) / 0.012) ** 2
        v.shade -= 0.181 * Math.exp(-socket)
      }
      v.shade *= 1 - 0.201 * bell((v.y - 1.534) / 0.014) - 0.125 * bell((v.y - 1.681) / 0.016)
      const jaw = jawWidth * bell((v.y - 1.555) / 0.032)
      const cheek = cheeks * bell((v.y - 1.597) / 0.015)
      v.x *= 1 + (jaw + cheek) * (1 - bell((v.x / 0.039) ** 2))
      if (v.z > 0.086) v.z += bridge * bell(v.x / 0.012) * bell((v.y - 1.603) / 0.013)
      v.y += chinHeight * bell((v.y - 1.526) / 0.02)
    },
  })
  for (const s of [-1, 1]) {
    if (compact) oval(head, Skin, s * 0.075, 1.61, 0.004, 0.011, 0.027, 0.015, 0.85)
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
  } else features(fabric, head, eyes, Skin, Hair, profile)
  if (!fabric.wardrobe) hairStyle(fabric, rig, Hair, variant)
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
