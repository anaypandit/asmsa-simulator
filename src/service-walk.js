import { chapelAxis, local, world } from './layout.js'
import { datum } from './elevation.js'

// Local coordinates in the auditorium frame. Six transverse bands in
// the city aerial are 0.309 m apart on average. Fitting the high returns
// above the service drive gives a 0.305 m pitch and ~0.97 m of fall.
// Individual nosings and the low edge beside the soil are inferred.
export const serviceFlight = {
  left: 9.48,
  right: 11.012,
  first: 23.042,
  pitch: 0.306,
  count: 6,
  high: 0.112,
  low: -0.854,
}
const { left, right, first, pitch, count, high, low } = serviceFlight
const last = first + (count - 1) * pitch
const edge = left - 0.157
const rise = (high - low) / count
const toe = 26.941
const bridgeStart = 25.601
const crest = 13.844
const head = 16.76

// The dark bed narrows between the two independent concrete landings.
// The worn inner strip then broadens below the steps. Trace the same
// boundary in both the textured ground and the cut in the terrain.
const inner = [
  [8.438, 18.264],
  [7.083, 20.681],
  [7.072, 22.222],
  [edge, 22.272],
  [edge, 23.89],
  [9.097, 24.327],
  [8.915, 25.277],
  [8.744, 27.19],
  [8.463, 29.452],
  [8.109, 31.106],
]
const at = ([u, v]) => world(chapelAxis, u, v)
export const serviceSlab = [
  [8.35, 16.87],
  [10.94, 16.84],
  [11.071, 22.62],
  [11.116, 24.71],
  [11.076, 26.97],
  [10.422, 29.561],
  [9.384, 30.591],
  ...inner.slice().reverse(),
  [6.552, 18.264],
  [6.474, 17.453],
].map(at)
export const serviceSoil = [
  [6.724, 18.264],
  ...inner,
  [5.978, 31.119],
  [6.45, 28.089],
  [6.723, 25.258],
  [6.809, 22.167],
].map(at)

// Follow the upper strip of returns. Near the cut, the ground-only
// raster instead interpolates all the way down to the loading drive.
// Each section is [start, end, upper level, lower level] in metres.
const slabs = [
  [head, 18.357, 0.456, 0.479],
  [18.357, 19.534, 0.479, 0.381],
  [19.534, 21.646, 0.381, 0.132],
  [21.646, 22.272, 0.132, 0.118],
  [22.272, first, 0.118, high],
  ...Array.from({ length: count - 1 }, (_, i) => {
    const y = high - (i + 1) * rise
    return [first + i * pitch, first + (i + 1) * pitch, y, y]
  }),
  [last, bridgeStart, low, -0.91],
  [bridgeStart, toe, -0.91, -0.962],
]
const cheek = [
  [22.272, first, 0.118, 0.105],
  [first, last, 0.105, -0.705],
  [last, bridgeStart, -0.705, -0.793],
  [bridgeStart, toe, -0.793, -0.856],
]
// A continuous profile beneath the slab, just below the nosings. It
// joins the measured low returns on the soil side, independently of
// the two-metre fall to the drive immediately behind the parapet.
const backing = [
  [head, 18.357, 0.431, 0.456],
  [18.357, 19.534, 0.456, 0.357],
  [19.534, 21.646, 0.357, 0.116],
  [21.646, 22.272, 0.116, 0.083],
  [22.272, first, 0.083, 0.092],
  [first, last, 0.092, -0.718],
  [last, bridgeStart, -0.718, -0.822],
  [bridgeStart, toe, -0.822, -0.915],
]
const clamp = (t) => Math.max(0, Math.min(1, t))
function level(profile, v) {
  for (const [a, b, y, z] of profile) if (v < b) return y + (z - y) * clamp((v - a) / (b - a))
  return profile.at(-1)[3]
}
function bridge(u, v, yard) {
  const t = clamp((u - right) / (crest - right))
  const near = level(slabs, bridgeStart)
  const far = level(slabs, toe)
  const along = clamp((v - bridgeStart) / (toe - bridgeStart))
  return near + t * (yard.high - near) + (far - near) * Math.max(0, along - t)
}
// The inside of the lower bend is about ten centimetres higher than
// the outside. Use the same diagonal on the two sloping slab faces.
function camber(u, v) {
  const across = (u - left) / (right - left)
  return (
    0.059 * Math.max(0, clamp((v - last) / (bridgeStart - last)) - across) +
    0.047 * Math.max(0, clamp((v - bridgeStart) / (toe - bridgeStart)) - across)
  )
}

// Hold the soil under the treads and bring it smoothly up to the cheek.
// The half-metre ground grid cannot represent the near-vertical faces.
// Their tops are drawn separately from the same profile used for feet.
export function serviceWalk(u, v, base, bed, yard) {
  if (v < head || v > toe + 0.82 || u < 7.959 || u > yard.start) return base
  const fade = clamp((toe + 0.82 - v) / 0.82)
  if (u > right) {
    if (bed || v < bridgeStart || v > toe) return base
    return bridge(u, v, yard)
  }
  if (!bed && (u >= left || (u >= edge && v >= cheek[0][0]))) {
    const floor = u >= left ? level(slabs, v) + camber(u, v) : level(cheek, v)
    return v <= toe ? floor : base + fade * (floor - base)
  }
  const start = 7.959 + 0.492 * clamp((v - 17.346) / 1.08)
  const weight = clamp((u - start) / 0.808)
  const recess =
    clamp((u - edge + 0.136) / 0.461) * clamp(Math.min((v - 22.272) / 0.46, (26.676 - v) / 1.33))
  const under = clamp((u - edge) / 0.31) * clamp((v - last + 0.515) / 0.433)
  let target = level(backing, v) - 0.251 * recess - 0.122 * under
  if (bed && u > 10.18) target = Math.min(target, base)
  // Meet the first uncovered row of terrain at the lower end. A
  // deeper cut here would leave a lip between the concrete surfaces.
  if (bed && u >= edge && v > 25.924) {
    const join = u >= left ? level(slabs, v) + camber(u, v) : level(cheek, v)
    const finish = clamp((v - 25.924) / 0.834)
    const depth = 0.019 + 0.049 * clamp((left + 0.411 - u) / 0.342)
    target += finish * (join - depth - target)
  }
  return base + weight * fade * (target - base)
}

// The unmarked service stair is narrower than two navigation cells with
// a clearance margin. Prefer it to cutting through the planting bed.
export function serviceCost(x, z) {
  if (x < 46 || x > 54.1 || z < -7.04 || z > 2.88) return 0
  const [u, v] = local(chapelAxis, x, z)
  if (v > 22.241 && v < 26.807 && u > 6.763 && u < 9.593) return 24
  if (u >= 9.593 && u < 10.43 && v > 17.781 && v < 26.897) return 5
  if (u >= 10.43 && u < 13.856 && v > 25.981 && v < 26.671) return 5
  return 0
}

export function drawServiceWalk(G, material, yard) {
  const top = '#d1c6b4',
    face = '#b0a18a',
    side = '#aa9c88'
  function panel(A, B, C, D, tint = top) {
    const points = [A, B, C, D].map(([u, v, y]) => [u, v, y + datum])
    const under = points.map(([u, v]) => [u, v, 203.19])
    G.face(points, tint, material)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      G.face([points[i], under[i], under[j], points[j]], i === 1 ? face : side, material)
    }
  }
  for (const [a, b, y, z] of slabs) {
    panel([left, a, y + camber(left, a)], [left, b, z + camber(left, b)], [right, b, z], [right, a, y])
    if (b >= first && b <= last) {
      G.bar([left, b, datum + z - 0.015], [right, b, datum + z - 0.015], 0.026, '#e1d7c5')
      G.bar([left, b - 0.041, datum + z - 0.004], [right, b - 0.041, datum + z - 0.004], 0.013, '#ac9e88')
    } else if (b < toe) {
      G.bar([left, b, datum + z + camber(left, b) - 0.004], [right, b, datum + z - 0.004], 0.012, '#9e9281')
    }
  }
  for (const [a, b, y, z] of cheek) panel([edge, a, y], [edge, b, z], [left, b, z], [left, a, y], '#c6baa4')
  // Turn onto the ten-riser descent. The short landing pitches toward
  // that flight and reaches its level before the first tread.
  const point = (u, v) => [u, v, bridge(u, v, yard)]
  for (const [a, b] of [
    [right, crest],
    [crest, yard.start],
  ]) {
    panel(point(a, bridgeStart), point(a, toe), point(b, toe), point(b, bridgeStart))
  }
}
