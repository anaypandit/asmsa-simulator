import { segmentBox } from './layout.js'

// The pale coping in the city aerial turns diagonally at the side
// flight. The darker middle has a dense cluster of March 2025 returns
// around 201.61 m, below the rim. The uninterrupted bright coping
// runs parallel to the street-side steps. Heights here are NAVD88 metres.
export const bedRim = 201.668
export const streetBed = [
  [5.051, 48.964],
  [7.603, 48.964],
  [9.372, 50.342],
  [9.372, 51.217],
  [5.051, 51.217],
]
const joint = streetBed[1],
  tip = streetBed[2]
const slope = (tip[1] - joint[1]) / (tip[0] - joint[0])
export const stairReturn = (x) => joint[1] + slope * Math.max(0, x - joint[0])

// Parallel inner and outer faces meet at the same mitred corners.
// Intersect the two offset edge lines at each vertex.
function inset(distance) {
  const next = streetBed.map(([x, z], i) => {
    const [u, v] = streetBed[(i + 1) % streetBed.length]
    const length = Math.hypot(u - x, v - z)
    return [(z - v) / length, (u - x) / length]
  })
  return streetBed.map(([x, z], i) => {
    const [a, b] = next.at(i - 1),
      [c, d] = next[i]
    const scale = distance / (1 + a * c + b * d)
    return [x + (a + c) * scale, z + (b + d) * scale]
  })
}
const ring = inset(0.075)
// A single bounding rectangle would close off the corner of the last
// three treads. Use an inner block and five strips along the perimeter.
export const bedWalls = [
  ...ring.map((a, i) => segmentBox(a, ring[(i + 1) % ring.length], 0.15, bedRim - 200.245, 200.245 - 206)),
  { x: 6.35, z: 50.002, w: 2.526, d: 2.088, a: 0, y: 200.245 - 206, h: bedRim - 200.245 },
  { x: 8.434, z: 50.754, w: 1.734, d: 0.793, a: 0, y: 200.245 - 206, h: bedRim - 200.245 },
  { x: 8.022, z: 50.071, w: 0.887, d: 0.757, a: 0, y: 200.245 - 206, h: bedRim - 200.245 },
]

// The public pictures resolve the wall and the top, but the details
// on the street face are not legible. Keep the face unlettered.
export function drawStreetBed({ face }, finish, bark, rand) {
  const at = ([x, z], h) => [x, z, h]
  const band = (inner, outer, h, y, c, m = finish) => {
    for (let i = 0; i < outer.length; i++) {
      const j = (i + 1) % outer.length
      face([at(outer[i], y), at(inner[i], h), at(inner[j], h), at(outer[j], y)], c, m)
    }
  }
  const side = inset(0.009),
    back = inset(0.188),
    top = inset(0.014),
    inner = inset(0.169)
  band(side, side, 200.184, 201.556, '#b2a691')
  band(side, side, 201.556, 201.571, '#766954')
  band(side, streetBed, 201.571, 201.576, '#928670')
  band(streetBed, streetBed, 201.576, bedRim - 0.014, '#cabfae')
  band(top, streetBed, bedRim, bedRim - 0.014, '#d4c9b5')
  band(inner, top, bedRim, bedRim, '#c8bdab')
  band(back, inner, bedRim - 0.012, bedRim, '#ad9e87')
  band(back, back, 201.557, bedRim - 0.012, '#8a7760')
  band(inset(0.239), back, 201.608, 201.595, '#493a29')
  bark(inset(0.239).reverse(), 201.608)
  // Low relief on the fill breaks up the grazing view. Share the same
  // random sequence in the offline, interactive and still renders.
  const colors = ['#685439', '#5c4834', '#745437', '#655244', '#866647']
  for (let i = 0; i < 107; i++) {
    const x = 5.375 + 3.658 * rand(),
      lo = stairReturn(x) + 0.412,
      hi = 50.92
    const z = lo + rand() * (hi - lo),
      dir = Math.PI * rand(),
      a = Math.cos(dir),
      b = Math.sin(dir)
    const d = 0.009 + 0.023 * rand(),
      w = 0.004 + 0.009 * rand()
    const p = [x - a * d, z - b * d, 201.607],
      q = [x + a * d, z + b * d, 201.607],
      top = [x, z, 201.61 + 0.006 * rand()]
    face([p, top, q, [x + b * w, z - a * w, 201.607]], colors[i % 5])
    face([q, top, p, [x - b * w, z + a * w, 201.607]], colors[(i + 2) % 5])
  }
}

// Continue each side tread all the way to the inside of the sloping
// wall. Only the lower side has a diagonal end.
export function drawReturn({ face }, a, b, start, y, finish) {
  const end = (x) => (start === split ? stairReturn(x) + 0.019 : split)
  const points = [
    [a, start],
    [b, start],
    [b, end(b)],
    [a, end(a)],
  ]
  const top = points.map(([x, z]) => [x, z, y])
  face(top.slice().reverse(), '#c6bfb3', finish)
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    const [x, z] = points[i],
      [u, v] = points[j]
    face([top[i], [x, z, 200.344], [u, v, 200.344], top[j]], '#b6a891', finish)
  }
}

// At the elbow there are two different levels. The clock-side
// apron stays near 201.29, while the street side drops to 200.82.
// The riser divisions are estimates from the scan and the Harris view.
export const split = 47.278
const foot = 9.213
const head = 7.832
const first = 7.603
export const sideFlight = [
  [first, head, split, 201.498],
  ...Array.from({ length: 4 }, (_, i) => [
    head + ((foot - head) * i) / 4,
    head + ((foot - head) * (i + 1)) / 4,
    split,
    201.498 - (i + 1) * 0.141,
  ]),
]
export const shortFlight = [
  [first, head, 45.731, 201.498],
  [head, 8.343, 45.731, 201.376],
]
export const cheek = [
  [8.343, split],
  [12.086, split],
  [14.427, 45.467],
  [15.23, 43.638],
]
const edge = (x) => {
  if (x <= 12.086) return split
  const i = x <= 14.427 ? 1 : 2
  const [u, v] = cheek[i],
    [a, b] = cheek[i + 1]
  return v + ((b - v) * (x - u)) / (a - u)
}
const upper = (x, z) => 201.296 - 0.0033 * (x - 10) - 0.009 * (z - 45.8)
const clamp = (t) => Math.max(0, Math.min(1, t))
export const cheekWalls = cheek.slice(1).map((p, i) => segmentBox(cheek[i], p, 0.157, 0.923, 200.45 - 206))

export function returnSteps(x, z) {
  if (x < first || x >= foot || z < 45.731 || z > stairReturn(x)) return
  for (const [a, b, , h] of z < split ? shortFlight : sideFlight) if (x >= a && x < b) return h - 206
}

// Ramp profile fitted on high-reflectance pavement below the short
// wall. The crossfall flattens at the foot of the side flight.
export function apronBelow(x, z) {
  const ramp =
    200.732 -
    0.1412 * (z - 48) -
    0.00732 * (x - 12) +
    Math.max(0, 10.45 - x) * (0.10343 + 0.06087 * (z - 48)) +
    0.03 * Math.max(0, z - 49.68)
  const toe = clamp((9.91 - x) / 0.697) * clamp((50.563 - z) / 0.616)
  return ramp + toe * (Math.max(200.815, ramp) - ramp)
}

export function apronGrade(x, z, base, bed) {
  if (x < 7.6 || x > 15.36 || z < 43.47 || z > 52.47) return base
  const limit = edge(x)
  const factor = clamp(
    Math.min((15.36 - x) / 1.106, (z - 43.47) / 1.48, (52.47 - z) / 1.823, (x - 7.6) / 0.75),
  )
  // The adaptive terrain triangles must stay below the exposed face.
  // Continue the drive beneath the wall, then meet the upper apron
  // under the last strip of the separately textured slab.
  const high = base + factor * (upper(x, z) - 206 - base)
  const offset = limit - z
  const cut = 1.145 + clamp((x - 11.18) / 1.31) * 0.329
  if (offset > 0 && (!bed || offset >= cut)) return high
  if (x < 8.343) return base
  const weight = Math.min(factor, clamp((x - 8.343) / 0.737))
  const y = apronBelow(x, Math.max(z, limit - 0.135))
  const low = base + weight * (y - 206 - base)
  const mix = clamp((offset - cut + 0.524) / 0.524)
  return low + (high - low) * mix
}

// Use the same ground UVs, ambient shading and joint locations as
// the adjoining pavement. Each seam ends just below the upper apron.
export function apronCover(tri) {
  const point = (x, d, drop) => {
    const z = edge(x) - d
    const tuck = clamp((x - 13.95) / 1.014) * clamp((44.75 - z) / 0.845)
    return [x, upper(x, z) - 206 - drop - 0.042 * tuck, z]
  }
  for (let i = 1; i < cheek.length; i++) {
    const [a] = cheek[i - 1],
      [b] = cheek[i]
    const n = Math.ceil((b - a) / 0.309)
    for (let j = 0; j < n; j++) {
      const u = a + ((b - a) * j) / n,
        v = a + ((b - a) * (j + 1)) / n
      for (const [s, t, drop, back] of [
        [0.084, 1.42, 0, 0],
        [1.42, 2.134, 0, 0.065],
      ]) {
        const A = point(u, s, drop),
          B = point(v, s, drop),
          C = point(v, t, back),
          D = point(u, t, back)
        tri([A, B, C])
        tri([A, C, D])
      }
    }
  }

  // The last tread falls between terrain samples. Continue the landing
  // to its actual toe rather than leaving a hollow on the low side.
  for (let i = 0; i < 15; i++) {
    const p = (x, j, drop) => {
      const z = split + ((stairReturn(foot) - split + 0.105) * j) / 15
      return [x, apronBelow(x, z) - 206 - drop, z]
    }
    for (const [a, b, d, e] of [
      [foot - 0.009, foot + 0.224, 0, 0.004],
      [foot + 0.224, foot + 0.61, 0.004, 0.059],
    ]) {
      const A = p(a, i, d),
        B = p(a, i + 1, d),
        C = p(b, i + 1, e),
        D = p(b, i, e)
      tri([A, B, C])
      tri([A, C, D])
    }
  }
}

export function drawCheek({ face, bar }, finish) {
  for (let i = 1; i < cheek.length; i++) {
    const [a, b] = cheek[i - 1],
      [x, z] = cheek[i]
    const rim = (u, v, d, h = 0) => [u, v + d, upper(u, v) + h]
    const front = (d, h, k, f, c) => {
      face([rim(a, b, d, h), rim(a, b, k, f), rim(x, z, k, f), rim(x, z, d, h)], c, finish)
    }
    const low = (u, v) => [u, v + 0.031, 200.403]
    face([rim(a, b, 0.031, 0.011), low(a, b), low(x, z), rim(x, z, 0.031, 0.011)], '#b7ac97', finish)
    front(0.031, 0.011, 0.018, 0.023, '#cec4b1')
    front(0.018, 0.023, -0.14, 0.023, '#c5bbaa')
    front(-0.14, 0.023, -0.153, 0.014, '#b5a58d')
    front(-0.153, 0.014, -0.153, -0.104, '#978979')
  }
  // A short round outlet is visible in the angled face in the
  // daylight photograph. Size and trim are an approximation.
  const x = 13.306,
    z = edge(x),
    h = 201.122
  const p = (d) => [x + 0.612 * d, z + 0.031 + 0.791 * d, h]
  bar(p(-0.03), p(0.049), 0.115, '#8b887e', 'cyl')
  bar(p(0.049), p(0.055), 0.093, '#4f4c49', 'cyl')
  bar(p(0.055), p(0.06), 0.072, '#353332', 'cyl')
}
