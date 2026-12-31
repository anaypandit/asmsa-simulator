import { hinge } from './character-rig.js'

// Chin, jaw, lower lip, cheeks, eye sockets, brow and crown. Each ring
// gives height, half-width, rear and front. The hair follows a second
// curved surface with a lower hairline at the nape than at the temples.
const face = [
  [1.529, 0.012, 0.042, 0.074],
  [1.533, 0.022, 0.012, 0.09],
  [1.54, 0.033, -0.007, 0.096],
  [1.55, 0.044, -0.031, 0.0968],
  [1.563, 0.0527, -0.046, 0.0974],
  [1.577, 0.0599, -0.061, 0.1001],
  [1.591, 0.065, -0.069, 0.1021],
  [1.607, 0.069, -0.079, 0.1023],
  [1.618, 0.072, -0.085, 0.102],
  [1.63, 0.073, -0.09, 0.102],
  [1.645, 0.074, -0.091, 0.1055],
  [1.663, 0.0745, -0.09, 0.1035],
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
  [1.584, 0, 0.009],
  [1.587, 0.0011, 0.0073],
  [1.59, 0.0058, 0.0087],
  [1.592, 0.0117, 0.0107],
  [1.595, 0.0176, 0.01077],
  [1.598, 0.0202, 0.01049],
  [1.602, 0.01988, 0.0101],
  [1.61, 0.01478, 0.00938],
  [1.623, 0.0102, 0.0084],
  [1.634, 0.0045, 0.0093],
  [1.645, 0.0016, 0.011],
  [1.653, 0, 0.012],
]
const bell = (x) => Math.exp(-x * x)

// In the local frame, positive z points towards the nose. Keep the
// profile continuous from the bridge through the cheeks and jaw. That
// also keeps the shading continuous when the visitor turns in profile.
function relief(x, y) {
  // No fine features reach the top of the forehead.
  if (y > 1.684) return 0
  const u = Math.abs(x)
  const cheek = 0.0083 * bell((u - 0.04) / 0.0236) * bell((y - 1.604 - 0.263 * (u - 0.041)) / 0.0235)
  const socket = -0.00491 * bell((u - 0.033) / 0.02) * bell((y - 1.63 - 0.065 * (u - 0.033)) / 0.0095)
  const chin = 0.00312 * bell(u / 0.021) * bell((y - 1.5465) / 0.0111)
  const hollow = -0.00089 * bell(u / 0.016) * bell((y - 1.5605) / 0.0052)
  const muzzle = 0.0032 * bell(u / 0.026) * bell((y - 1.577) / 0.0152)
  const fold = -0.00143 * bell((u - 0.014 - (1.593 - y) * 0.55) / 0.0049) * bell((y - 1.588) / 0.0159)
  const a = u / 0.0245
  const lip =
    y -
    1.5742 -
    0.00126 * a * a -
    0.00097 * a ** 4 -
    (0.00084 * x) / 0.0245 +
    0.00078 * bell((u - 0.0074) / 0.0053) -
    0.00019 * bell(u / 0.00345)
  const mouth =
    bell(a ** 2) *
    (0.00329 * bell((lip + 0.00362) / 0.00456) +
      0.00263 * bell((lip - 0.00245) / 0.00327) -
      0.00119 * bell(lip / 0.00139))
  const ridge = 0.00114 * bell((u - 0.0051) / 0.003) * bell((y - 1.583) / 0.0051)
  const corner = -0.00201 * bell((u - 0.0244) / 0.00474) * bell((y - 1.5765) / 0.00477)
  const [, rise, width] = section(nose, y)
  const bridge = rise * bell((u / width) ** 1.17)
  const lowerLid =
    0.00239 * bell((y - 1.6219 - (0.00051 * u) / 0.032) / 0.00394) * bell((u - 0.032) / 0.0165)
  const canthus = -0.00157 * bell((u - 0.019) / 0.0045) * bell((y - 1.628) / 0.006)
  const jaw = 0.00177 * bell((u - 0.046) / 0.019) * bell((y - 1.564) / 0.018)
  const cheekHollow = -0.00106 * bell((u - 0.05) / 0.016) * bell((y - 1.579) / 0.013)
  const temple = -0.0021 * bell((u - 0.063) / 0.012) * bell((y - 1.626) / 0.015)
  const wing = 0.00646 * bell((u - 0.0135) / 0.00492) * bell((y - 1.5937) / 0.00634)
  const nostril =
    -0.00171 * bell((u - 0.00993) / 0.00374) * bell((y - 1.5916 - 0.29 * (u - 0.01)) / 0.00214)
  const brow = 0.00346 * bell((u - 0.033) / 0.0193) * bell((y - 1.646 - 0.164 * (u - 0.033)) / 0.0087)
  const orbit = brow + socket + lowerLid + canthus + temple
  const lowerFace = chin + jaw + cheekHollow + hollow
  const lips = mouth + corner + muzzle + fold + ridge
  return cheek + bridge + wing + nostril + orbit + lips + lowerFace
}

function contour(x, y) {
  const [, w, b, f] = section(face, y)
  return b + ((f - b) * (1 + Math.sqrt(Math.max(0, 1 - (x / w) ** 2)))) / 2 + relief(x, y)
}

function ear({ loft, visitor }, head, skin, s) {
  const section = [
    [1.585, 0.0024, -0.001, 0.004, 0.0668, 0.79],
    [1.586, 0.0058, -0.004, 0.007, 0.0688, 0.9],
    [1.589, 0.0083, -0.006, 0.011, 0.0704, 0.99],
    [1.594, 0.0096, -0.008, 0.014, 0.0713, 0.98],
    [1.601, 0.0104, -0.009, 0.016, 0.0724, 1],
    [1.608, 0.0116, -0.013, 0.017, 0.0735, 1],
    [1.615, 0.0117, -0.016, 0.017, 0.074, 1],
    [1.624, 0.0114, -0.016, 0.016, 0.0745, 1],
    [1.631, 0.0105, -0.015, 0.014, 0.0746, 0.93],
    [1.636, 0.0082, -0.012, 0.011, 0.0743, 0.89],
    [1.639, 0.0048, -0.008, 0.007, 0.0737, 0.83],
    [1.64, 0.0016, -0.002, 0.002, 0.073, 0.78],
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
      const helix = bell((r - 0.824) / 0.181)
      const anti = bell((v.z + 0.0042 + 0.36 * d) / 0.003) * bell((d + 0.001) / 0.015)
      const tragus = bell((v.z - 0.0091) / 0.0031) * bell((d + 0.004) / 0.0064)
      const channel = bell((v.z - 0.004) / 0.0058) * bell((d + 0.003) / 0.0096)
      const side = Math.min(1, Math.max(0, Math.sin(a) * s * 2))
      const ridges = helix * 0.0033 + anti * 0.0041 + tragus * 0.0044
      v.x += s * (side * (ridges - 0.0061 * channel - 0.0018) + 0.108 * d)
      v.shade *=
        1 + side * (0.125 * helix + 0.204 * anti - 0.532 * channel - 0.163 * bell((r - 0.542) / 0.174))
      // The outer rim angles forward, exposing part of the bowl
      // even when the character is facing the camera.
      const gap = v.x * s - 0.073
      v.x = s * (0.072 + 0.947 * gap - 0.321 * v.z)
      v.z = 0.0064 - d * 0.206 + 0.947 * v.z + 0.321 * gap
    },
  })
}

// In the shaded lens the strongest channel carries the incident
// illumination. Only the radial iris fibres retain the colour.
const irises = ['#ffb67e', '#e0f0d5', '#ffc888', '#ffa476', '#ecd392', '#f5bb79']

function features(fabric, head, eyes, skin, hair, profile) {
  const { loft, pipe } = fabric
  for (const s of [-1, 1]) {
    ear(fabric, head, skin, s)
    // The visible surface tapers toward both corners. The curved lids
    // and lashes share the blink joint so they meet at the same seam.
    const n = fabric.visitor ? 12 : 22
    const tilt = 0.00053 + 0.00054 * Math.sin(2.21 * profile + 0.81)
    const width = 0.01444 + 0.00069 * Math.cos(2.532 * profile)
    const rim = Array.from({ length: n + 1 }, (_, i) => {
      const t = (i / n - 0.5) * 2
      const shape = Math.pow(Math.max(0, 1 - t * t), 0.779)
      const lift = 0.00049 * Math.cos(3.17 * profile + 1.34) + s * 0.00022
      return {
        x: s * 0.032 + width * t,
        y: 1.629 + tilt * t * s + 0.00049 * shape - 0.00018 * s,
        top: (0.00439 + lift) * shape * (1 - 0.206 * t * s),
        bottom: (0.00372 + lift * 0.38) * shape * (1 + 0.156 * t * s),
        width: shape,
        depth: 0.00036 + 0.00157 * shape,
      }
    })
    const rows = rim.map((_, i) => [i, 0, 0, 0])
    loft(eyes, { finish: 3, color: irises[profile] }, rows, {
      n: fabric.visitor ? 10 : 16,
      bend(v, a, i) {
        const p = rim[i],
          u = -Math.sin(a),
          d = Math.cos(a)
        v.x = p.x
        v.y = p.y + u * (u > 0 ? p.top : p.bottom)
        v.z = contour(v.x, v.y) + p.depth + d * (0.00037 + 0.00188 * p.width)
        v.shade = 1 - 0.415 * (1 - p.width)
      },
    })
    for (const side of [1, -1]) {
      const path = rim.map(({ x, y, width, depth, top, bottom }) => {
        const v = y + (side > 0 ? top : -bottom)
        return [x, v, contour(x, v) + depth + 0.00047, 0.136 + 0.864 * width]
      })
      pipe(
        eyes,
        side > 0 ? '#3a221d' : skin,
        path,
        side > 0 ? 0.00058 : 0.00077,
        0.00084,
        side > 0 ? 0.78 : 0.82,
        fabric.visitor ? 5 : 7,
      )
      if (side > 0) {
        const line = path.map(([x, y, z, w]) => [x, y + 0.00188 * w, z - 0.0003 * w, w])
        pipe(eyes, skin, line, 0.00182, 0.00177, 0.897, fabric.visitor ? 5 : 7)
      }
    }
    // Raise the inner ends gently. The outer tail runs down around
    // the temple, following the skin through a full turn of the head.
    const curve = []
    const segments = fabric.visitor ? 14 : 22
    for (let i = 0; i <= segments; i++) {
      const t = i / segments
      const x = 0.0141 + t * 0.0429
      const y =
        1.64369 +
        0.00072 * s +
        0.00448 * Math.sin(3.21 * t) -
        0.00158 * t -
        0.00502 * Math.max(0, t - 0.614) * 2.45
      const k =
        (0.102 + (0.883 + 0.135 * Math.sin(profile * 4.862)) * (1 - t) ** 0.47) *
        (0.236 + 0.764 * Math.min(1, t * 6.77))
      const dy =
        0.00037 * Math.sin(31 * t + s) +
        0.00074 * Math.sin(5 * t + s) +
        0.00092 * Math.cos(profile * 1.792 + 2 * t)
      curve.push([x * s, y + dy, contour(x, y + dy) + 0.00051, k])
    }
    pipe(head, hair, curve, 0.00246, 0.00123, 0.991, fabric.visitor ? 5 : 7)
    // Short overlapping hairs rise from the inner root. They lie
    // progressively flatter toward the outer tail of each brow.
    const fibres = fabric.visitor ? 12 : 23
    for (let i = 0; i < fibres; i++) {
      const t = i / fibres
      const j = Math.min(segments - 1, 1 + Math.floor(t * (segments - 1)))
      const seed = Math.cos(i * 4.171 + s)
      const path = curve.slice(j - 1, j + 2).map(([, y, , w], k) => {
        const u = curve[j][0] + s * ((k - 1) * (0.00093 + 0.00242 * t) + 0.00075 * seed)
        const h = y + w * ((k - 1) * 0.00226 * (1 - 0.61 * t) + 0.00073 + 0.00061 * seed)
        return [
          u,
          h,
          contour(u, h) + 0.00093 * w,
          [0.088, 0.974, 0.049][k] * Math.sqrt(w) * (0.891 + 0.44 * seed),
        ]
      })
      pipe(head, hair, path, 0.00084, 0.00062, 1.58 + 0.38 * seed, 3)
    }
  }
}

// The root line rises around the ears. The longer side of the parted
// cut sweeps down over the forehead. The gathered cut clears the brow.
function hairline(a, style) {
  const c = Math.cos(a)
  const front = Math.max(0, c)
  const nape = 1.648 - (style === 1 ? 0.079 : 0.071) * Math.max(0, -c) ** 0.901
  const temple = 0.00183 * bell(c / 0.137) - (style === 1 ? 0.0113 : 0.0185) * bell((c - 0.251) / 0.189)
  const edge = 0.0015 * Math.sin(27 * a + 1) + 0.0012 * Math.sin(13 * a) + 0.0007 * Math.cos(41 * a + 0.28)
  let brow
  if (style === 1) {
    brow =
      0.051 * front ** 2.17 -
      0.0032 * bell((a + 0.19) / 0.21) +
      0.0049 * Math.sin(4 * a + 0.24) +
      0.00213 * Math.cos(9 * a + 0.14)
  } else if (style === 2) {
    brow =
      front *
      (0.0278 + 0.0046 * Math.sin(5 * a - 0.72) - 0.0057 * Math.cos(12 * a) + 0.0035 * Math.cos(18 * a))
  } else {
    brow =
      front *
      (0.0385 +
        0.0101 * Math.sin(3.31 * a - 0.13) +
        0.0068 * bell((a - 0.405) / 0.18) +
        0.0032 * Math.cos(8.4 * a + 0.4))
  }
  return nape + temple + brow + edge
}

// Side part, tied back, waves. Counts give the number of ridges
// and finer ends for a nearby visitor, then for the portrait camera.
const cuts = [
  { wave: 0.0039, volume: 0.011, height: 0.0155, nearby: [23, 49], player: [56, 104] },
  { wave: 0.00154, volume: 0.0068, height: 0.0102, nearby: [5, 52], player: [21, 134] },
  { wave: 0.0062, volume: 0.016, height: 0.019, nearby: [26, 49], player: [64, 113] },
]

// Loft the hair outward from the skull before bending the crown
// to the side. The arc is concentric around the temples, even on
// the side opposite the part when the head turns into the light.
function hairPoint(angle, t, style, compact = false) {
  const a = Math.atan2(Math.sin(angle), Math.cos(angle))
  const c = Math.cos(a),
    s = Math.sin(a),
    front = Math.max(0, c)
  const edge = hairline(a, style)
  const u = 1 - (1 - t) ** 1.38
  const root = edge + (face.at(-1)[0] - edge) * u
  const [, w, b, f] = section(face, root)
  const { wave, volume, height } = cuts[style]
  const crown = 1 - t ** 5
  const swell = (1 - Math.exp(-t * 17)) * crown
  const curl =
    0.62 * Math.sin(9 * a - 3 * t - 0.4) +
    0.44 * Math.cos(15 * a - 5 * t + 0.8) +
    0.26 * Math.sin(23 * a + 5.7 * t)
  const sweep = style === 0 ? bell((a + 0.37 - 0.51 * t) / 0.71) * front : 0
  const part = style === 0 ? bell((a - 0.435 + 0.176 * t) / 0.124) : 0
  const clump = wave * curl + 0.0087 * sweep - 0.00491 * part
  // Even the inside of each groove clears the skull. Keep a tiny
  // ring at the crown so the last strip has a well-defined normal.
  const side = (compact ? 0.0054 : 0.0022) + swell * (volume + clump)
  const cap = 1 - 0.914 * t ** 19
  const lift = height * u * (1 + 0.39 * front * crown) + 4 * u * (1 - u) * clump
  const x = s * (w + side) * cap - (style === 1 ? 0.001 : 0.0075) * u ** 2
  const z = (b + f) / 2 + c * ((f - b) / 2 + side + 0.0025 * swell * front) * cap
  return [x, root + lift, z]
}

// Each lock is a tapered ridge, wider along the scalp than through
// it. The ends clear the hairline in small overlapping groups and
// turn back into the crown. A few finer strands break up the edge.
function locks({ loft, visitor }, head, hair, style) {
  const gathered = style === 1,
    wavy = style === 2
  const [count, ends] = visitor ? cuts[style].nearby : cuts[style].player
  for (let i = 0; i < count + ends; i++) {
    const fine = i >= count
    const jitter = Math.sin(i * 8.59 + 1 + 0.67 * Math.sin(i * 1.714))
    const seed = Math.cos(i * 4.137)
    const side = (2 * (i - count + 0.5 + 0.26 * jitter)) / ends - 1
    const base = fine
      ? side * (1.697 + 1.445 * side ** 8)
      : Math.PI * ((2 * (i + 0.35 * jitter)) / count - 1)
    const front = Math.max(Math.cos(base), 0)
    const rear = Math.max(-Math.cos(base), 0)
    // The part divides the fringe. The tied cut runs back and up
    // from the temples, while shorter waves change direction.
    let flow = base > 0.41 && base < 1.88 ? -0.37 : 0.716
    if (gathered) flow = Math.sin(base - 0.117) * 1.35 - 0.234 * front + 0.158 * Math.cos(5 * base)
    if (wavy) flow = 0.24 + 0.22 * seed
    const length = (fine ? 0.158 + 0.061 * jitter : 0.767 + 0.153 * jitter) * (gathered ? 0.72 : 1)
    const steps = (fine ? 4 : 6) + (visitor ? 0 : 2)
    const width =
      (fine ? (gathered ? 0.00089 : 0.0014) : gathered ? 0.00187 : 0.00475) * (0.767 + 0.26 * seed)
    const temple = bell((front - 0.32) / 0.155)
    const lengthScale = gathered ? 0.0072 + 0.0094 * temple : wavy ? 0.0134 : 0.0126
    const drop =
      lengthScale * (0.66 + 0.61 * jitter) * (0.61 + 0.49 * front + 0.35 * rear) * (fine ? 1 : 0.42)
    const path = Array.from({ length: steps }, (_, j) => {
      const u = j / (steps - 1)
      const t = u * length
      const arch = Math.sin(Math.PI * u)
      const tip = (1 - u) ** 3
      const a = base + flow * t + (gathered ? 0.045 : wavy ? 0.113 : 0.043) * Math.sin(9 * t + i) * arch
      const s = Math.sin(a),
        c = Math.cos(a)
      const [x, y, z] = hairPoint(a, t, style)
      const spread = 0.018 + arch ** 0.772
      const out =
        0.00112 * arch * (0.77 + 0.29 * Math.cos(8 * u + i)) - 0.00173 * u ** 3 + 0.09 * tip * drop
      const depth = width * (fine ? 0.55 : 0.314) * spread
      const offset = ((gathered ? 0.81 : 0.87) * flow + 0.637 * seed) * drop * tip
      let px = x + out * s - c * offset,
        py = y - drop * tip + arch * out * t,
        pz = z + out * c + s * offset
      if (fine && tip > 0.03) {
        // Let the tip follow the forehead. Offset the root by a
        // fraction of a millimetre so adjacent hairs end unevenly.
        const turn = a - offset / 0.082
        const [, radius, back, brow] = section(face, py)
        const depth = 0.00095 * seed - 0.00043
        const tx = Math.sin(turn) * (radius + depth)
        const tz = (brow + back) / 2 + Math.cos(turn) * ((brow - back) / 2 + depth)
        const lift = Math.cos(turn) > 0 ? relief(tx, py) : 0
        px += (tx - px) * tip
        pz += (tz + lift - pz) * tip
      }
      return [px, py, pz, width * spread, depth, s, c]
    })
    loft(head, hair, path, {
      n: visitor || fine ? 3 : 4,
      bend(v, angle, j) {
        const [x, y, z, w, d, s, c] = path[j]
        const u = w * Math.sin(angle),
          h = d * Math.cos(angle)
        v.x = x + u * c + h * s
        v.y = y + (h * j) / steps
        v.z = z - u * s + h * c
        v.shade =
          0.91 +
          0.113 * Math.cos(angle) +
          0.128 * seed +
          0.047 * Math.sin(i * 3.18 + j) +
          (fine ? 0.514 * (1 - j / steps) : 0)
      },
    })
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

export function hairStyle(fabric, rig, tint, variant) {
  // The cut selects the direction of the fibres in the shared shader.
  // Keep the wardrobe's dye key when a player changes hair colour.
  const hair = { ...tint, finish: 8 + variant }
  const head = hinge(rig.crown, rig.head, 1.687, 0.015)
  const { loft, compact, visitor } = fabric
  const levels = Array.from({ length: compact ? 7 : visitor ? 12 : 21 }, (_, i) => [i, 1, 0, 0])
  loft(head, hair, levels, {
    n: compact ? 17 : visitor ? 49 : 92,
    bend(v, a, i) {
      const u = i / (levels.length - 1)
      const t = u + 0.15 * Math.sin(Math.PI * u) * (u - 0.137)
      ;[v.x, v.y, v.z] = hairPoint(a, t, variant, compact)
      v.shade = 0.731 + 0.332 * t + 0.101 * Math.sin(27 * a + 4 * t) + 0.136 * Math.cos(8 * a - 5 * t)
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
      [1.516, 0.0488, -0.058, 0.043, 0, 0.861],
      [1.541, 0.0492, -0.057, 0.046, 0, 0.822],
      [1.561, 0.052, -0.058, 0.047, 0, 0.837],
      [1.577, 0.057, -0.059, 0.046, 0, 0.876],
      [1.61, 0.044, -0.054, 0.039],
    ].filter((_, index) => !compact || index === 0 || index === 2 || index === 4 || index === 7),
    {
      n: compact ? 8 : fabric.visitor ? 16 : 27,
      bend(v, a) {
        // Slight hollows behind the paired tendons. The neck merges into
        // the shoulder slope and the base of the jaw rather than a cylinder.
        const t = (v.y - 1.486) / 0.068
        const tendon = bell((Math.cos(a) - 0.84 + 0.7 * t) / 0.24) * bell(t)
        const back = Math.max(0, -Math.cos(a))
        const ridge = back * bell((Math.abs(Math.sin(a)) - 0.347 - 0.133 * t) / 0.237) * bell(t - 0.32)
        v.z += 0.0027 * tendon - 0.00261 * ridge
        v.x += 0.0022 * tendon * Math.sin(a)
        v.shade *=
          1 +
          0.093 * tendon +
          0.077 * ridge -
          0.087 * back * bell(v.x / 0.0081) * bell(t) -
          0.106 * bell((v.y - 1.537) / 0.021) * Math.max(0, Math.cos(a))
      },
    },
  )
  const featuresY = compact
    ? [1.529, 1.549, 1.574, 1.59, 1.598, 1.614, 1.628, 1.641, 1.67, 1.706, 1.73]
    : [
        1.529,
        1.533,
        1.538,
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
  const jawWidth = -0.016 + 0.089 * Math.sin(2.379 * profile + 0.7)
  const chinHeight = 0.00217 * Math.sin(1.37 * profile - 0.37)
  const bridge = 0.00306 * Math.sin(4.027 * profile - 0.47)
  const cheeks = 0.035 * Math.cos(2.363 * profile - 0.167)
  const levels = samples.map((y) => section(face, y))
  loft(head, Skin, levels, {
    n: compact ? 15 : fabric.visitor ? 52 : 84,
    bend(v, a, i) {
      // Concentrate sampling around the nose and eye sockets.
      const [, w, b, f] = levels[i]
      a -= 0.66 * Math.sin(a)
      v.x = w * Math.sin(a)
      v.z = b + ((f - b) * (1 + Math.cos(a))) / 2
      if (v.y > 1.546) {
        // Occlusion under the fringe falls away smoothly on the brow.
        const side = Math.atan2(Math.sin(a), Math.cos(a))
        const h = hairline(side, variant)
        const shade = Math.cos(a) < 0 ? 0.192 : fabric.wardrobe ? 0.213 : 0.372
        v.shade *= 1 - shade * bell((v.y - h) / (fabric.wardrobe ? 0.021 : 0.013))
      }
      if (Math.cos(a) > 0) {
        v.z += relief(v.x, v.y)
        const socket = ((Math.abs(v.x) - 0.032) / 0.026) ** 2 + ((v.y - 1.631) / 0.012) ** 2
        v.shade -= 0.155 * Math.exp(-socket)
      }
      v.shade *= 1 - 0.182 * bell((v.y - 1.534) / 0.014) - 0.081 * bell((v.y - 1.681) / 0.016)
      const jaw = jawWidth * bell((v.y - 1.555) / 0.032)
      const cheek = cheeks * bell((v.y - 1.597) / 0.015)
      if (v.z > 0.067)
        v.z += cheeks * 0.034 * bell((Math.abs(v.x) - 0.014) / 0.009) * bell((v.y - 1.595) / 0.009)
      v.x *= 1 + (jaw + cheek) * (1 - bell((v.x / 0.039) ** 2))
      if (v.z > 0.086) v.z += bridge * bell(v.x / 0.012) * bell((v.y - 1.603) / 0.013)
      v.y += chinHeight * bell((v.y - 1.529) / 0.02)
      v.x += 0.00091 * bell((v.y - 1.539) / 0.022)
    },
  })
  for (const s of [-1, 1]) {
    if (compact) {
      oval(head, Skin, s * 0.075, 1.61, 0.004, 0.011, 0.027, 0.015, 0.85)
      const brow = (u, y, k = 1) => [s * u, y, contour(u, y) + 0.0006, k]
      pipe(
        head,
        Hair,
        [brow(0.016, 1.646, 0.36), brow(0.023, 1.648), brow(0.041, 1.647, 0.74), brow(0.055, 1.64, 0.14)],
        0.00284,
        0.00219,
        0.79,
      )
      // One curved lens per eye, bound to the blinking joint. Paint the
      // iris, lashes and catchlight in bind coordinates to keep the edge
      // smooth on a small face seen from half a room away.
      loft(
        eyes,
        { finish: 3, color: irises[profile] },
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
        lip(-0.022, 1.5754, 0.21),
        lip(-0.01, 1.574),
        lip(0, 1.5744),
        lip(0.01, 1.5745),
        lip(0.022, 1.5768, 0.21),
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
