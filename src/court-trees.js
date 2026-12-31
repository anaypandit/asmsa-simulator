import * as T from 'three'
import { TAU, random, ground } from './campus.js'
import { mulchFinish } from './pavement-finish.js'
import { barkFinish } from './bark.js'
import { sprigFinish, sprigMargin, sprigHeight } from './lawn-sprigs.js'

// Low forks are below the airborne returns. Their estimates use the
// publicly credited lawn, clock and stair views B, C and D in
// docs/VIEWPOINTS.md. All the branch dimensions are approximate.
// Diameter, fork height, x/z lean (metres), initial bearing (radians),
// bark, shaded leaf, outer leaf. Colours follow the autumn photographs.
const profiles = {
  court0: [0.212, 1.489, 0.029, -0.051, 0.487, 0x665941, 0x3b5531, 0x779241],
  court1: [0.212, 1.446, 0.044, 0.014, 0.92, 0x696359, 0x644235, 0xb67064],
  court2: [0.199, 1.413, -0.039, 0.029, 2.88, 0x594e3e, 0x604728, 0xb28e39],
  court3: [0.21, 1.317, 0.053, 0.083, -0.57, 0x6e604e, 0x384f2c, 0x949f53],
  court4: [0.239, 1.284, 0.003, -0.02, -1.018, 0x786e5c, 0x616c3f, 0xa5a361],
}
const V = T.Vector3

export function isLawnTree(tree) {
  return Array.isArray(profiles[tree[4]?.name])
}

export function meshData() {
  const position = [],
    color = [],
    uv = [],
    normal = [],
    axis = [],
    index = []
  function add(p, n, u, v, c, light, tangent) {
    position.push(p.x, p.y, p.z)
    normal.push(n.x, n.y, n.z)
    uv.push(u, v)
    color.push(c.r * light, c.g * light, c.b * light)
    if (tangent) axis.push(tangent.x, tangent.y, tangent.z)
  }
  function finish() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(color, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    if (axis.length) g.setAttribute('tangentAxis', new T.Float32BufferAttribute(axis, 3))
    g.setIndex(index)
    return g
  }
  return { add, offset: () => position.length / 3, index, finish }
}

// Transport a ring down a tapered limb. Keep one uninterrupted grain
// around each elbow and put both sides of the texture seam on exactly
// the same normal. A short, ridged flare sinks into the ground.
export function wood(geo, points, radii, sides, segments, color, phase, foot) {
  const path = new T.CatmullRomCurve3(points)
  const tangent = new V(),
    across = new V(Math.cos(phase), 0, Math.sin(phase)),
    side = new V(),
    normal = new V(),
    vertex = new V()
  let prev,
    progress = phase
  const centers = []
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const j = Math.min(radii.length - 2, Math.floor(t * (radii.length - 1)))
    const r = T.MathUtils.lerp(radii[j], radii[j + 1], t * (radii.length - 1) - j)
    path.getTangent(t, tangent)
    if (Math.abs(across.dot(tangent)) > 0.998) {
      if (Math.abs(tangent.y) > 0.9) across.set(1, 0, 0)
      else across.set(-tangent.z, 0, tangent.x)
    }
    across.addScaledVector(tangent, -across.dot(tangent)).normalize()
    side.crossVectors(tangent, across)
    const p = path.getPoint(t)
    if (prev) progress += p.distanceTo(prev) / (0.396 + 6.151 * r)
    prev = p
    centers.push(p)
    const fade = foot != null ? Math.exp(-Math.max(0, p.y - foot) * 6.4) : 0
    const slope = Math.min(
      0.62,
      (radii[j] - radii[j + 1]) / Math.max(0.016, points[j].distanceTo(points[j + 1])),
    )
    for (let k = 0; k <= sides; k++) {
      const u = k / sides,
        angle = u * TAU
      const ridge = Math.sin((foot != null ? 5 : 3) * angle + 0.67 * t + phase)
      const radius = r * (1 + ridge * (0.041 + 0.15 * fade) + 0.033 * Math.cos(2 * angle + t * 1.711))
      normal.copy(across).multiplyScalar(Math.cos(angle)).addScaledVector(side, Math.sin(angle))
      vertex.copy(p).addScaledVector(normal, radius)
      normal.addScaledVector(tangent, slope).normalize()
      const id = geo.offset()
      geo.add(
        vertex,
        normal,
        u + phase,
        progress,
        color,
        (0.912 + ridge * 0.082) * (1 - 0.57 * fade),
        tangent,
      )
      if (i && k) geo.index.push(id - sides - 2, id - sides - 1, id, id - sides - 2, id, id - 1)
      if (i === segments && r > 0.006 && k > 1 && k < sides) geo.index.push(id - k, id - 1, id)
    }
  }
  // The mesh between two rings is linear. Attach the next stem to
  // that actual chord instead of the ideal curve, especially on mobile.
  return {
    getPoint(t) {
      const j = Math.min(segments - 1, Math.floor(t * segments))
      return centers[j].clone().lerp(centers[j + 1], t * segments - j)
    },
  }
}

// A terminal fan has depth both along and across its midrib. Every
// spray starts on its supporting twig. Lower leaflets are sheltered.
// A few open tips deliberately break the outline against the sky.
function fan(leaves, p, axis, r, color, style, rnd, crown) {
  const up = new V(0, 1, 0)
  const side = new V()
    .crossVectors(axis, Math.abs(axis.y) > 0.954 ? new V(0, 0, 1) : up)
    .normalize()
    .applyAxisAngle(axis, rnd() * TAU)
  const n = new V().crossVectors(side, axis).normalize()
  const w = r * (0.397 + 0.117 * rnd())
  const fold = r * (0.028 + 0.081 * rnd())
  const droop = r * 0.226 * rnd()
  const tu = (style & 1) * 0.5,
    tv = (style >> 1) * 0.5
  const start = leaves.offset()
  const push = (u, v, light) => {
    const q = p
      .clone()
      .addScaledVector(axis, r * v)
      .addScaledVector(side, w * (2 * u - 1))
    q.y -= droop * v * v
    q.addScaledVector(n, u === 0.5 ? fold : 0)
    // Roll the highest and lowest tips back into the surveyed envelope.
    const a = crown.low + 0.24,
      b = crown.peak - 0.24
    if (q.y < a) q.y = a - 0.238 * (1 - Math.exp((q.y - a) * 4.2))
    if (q.y > b) q.y = b + 0.238 * (1 - Math.exp((b - q.y) * 4.2))
    const curl = n
      .clone()
      .addScaledVector(side, (u - 0.5) * 0.865)
      .addScaledVector(axis, (v - 0.5) * 0.51)
    leaves.add(q, curl.normalize(), tu + u * 0.5, tv + sprigMargin + v * sprigHeight, color, light)
  }
  // Clip the empty strips on either side of the atlas to reduce
  // transparent overdraw when looking straight up through the tree.
  push(0.115, 0, 0.588)
  push(0.919, 0, 0.672)
  push(0.919, 1, 1.331)
  push(0.115, 1, 1.227)
  push(0.5, 0.475, 0.999)
  for (let k = 0; k < 4; k++) leaves.index.push(start + k, start + ((k + 1) % 4), start + 4)
}

// Bisect each scaffold along the broadest spread of the returns.
// Splitting across the longest chord keeps tangential branches short.
export function divide(points) {
  let a,
    b,
    max = -1
  for (let i = 1; i < points.length; i++)
    for (let j = 0; j < i; j++) {
      const d = points[i].p.distanceToSquared(points[j].p)
      if (d > max) {
        max = d
        a = points[i].p
        b = points[j].p
      }
    }
  if (max === 0) return [points.slice(0, 1), points.slice(1)]
  const left = [],
    right = []
  for (const q of points) (q.p.distanceToSquared(a) < q.p.distanceToSquared(b) ? left : right).push(q)
  return [left, right]
}

// Extra height over the existing half-metre terrain, in metres.
// Fitted near individual stems. The edge and the loose chips are inferred.
export const treeBeds = { court0: 0.006, court1: 0.06, court2: 0.055, court3: 0.068, court4: 0.084 }

export function bedHeight(name, d) {
  const t = Math.max(0, (d - 0.105) / 0.571)
  return treeBeds[name] * (1 - t ** 1.42) - 0.017 * Math.max(0, Math.min(1, (d - 0.603) / 0.073))
}

// The winter view shows the ground rising a little at each base.
// Draw the loose mulch inside the painted circle, stopping below
// the turf at an uneven margin. Its relief is illustrative only.
function mulch(geo, x, z, low, seed, name) {
  const rng = random(seed)
  const count = low ? 13 : 25
  const soil = new T.Color(0x88674e)
  const up = new V(0, 1, 0),
    across = new V(0.7, 0, 0.714).normalize()
  const edge = (a) =>
    1 +
    0.068 * Math.sin(5 * a + seed) +
    0.056 * Math.cos(3 * a + 1.231 * seed) +
    0.047 * Math.sin(11 * a - 0.0451 * seed)
  const height = (u, v) => ground(x + u, z + v) + bedHeight(name, Math.hypot(u, v) / edge(Math.atan2(u, v)))
  for (let i = 0; i <= 4; i++) {
    for (let j = 0; j < count; j++) {
      const a = ((j + 0.449 * (i % 2)) * TAU) / count
      const radius = (0.069 + i * 0.159) * (0.942 + 0.131 * rng()) * edge(a)
      const u = Math.sin(a) * radius,
        v = Math.cos(a) * radius
      const p = new V(x + u, height(u, v) + 0.012 * (rng() - 0.55), z + v)
      const id = geo.offset()
      const light =
        (0.662 + 0.525 * rng()) * (i === 4 ? 0.49 : i === 3 ? 0.845 : i === 2 ? 1.068 : 0.618 + i * 0.297)
      const normal = new V(
        height(u - 0.04, v) - height(u + 0.04, v),
        0.08,
        height(u, v - 0.04) - height(u, v + 0.04),
      ).normalize()
      geo.add(p, normal, u * 1.6, v * 1.6, soil, light, across)
      if (i) {
        const k = j + 1 === count ? id - j : id + 1
        geo.index.push(id - count, id, k, id - count, k, k - count)
      }
    }
  }
  const chip = new T.Color()
  for (let i = 0; i < (low ? 78 : 212); i++) {
    const a = rng() * TAU
    const r = (0.136 + 0.493 * Math.sqrt(rng())) * edge(a)
    const u = r * Math.sin(a),
      v = r * Math.cos(a)
    const y = height(u, v) + 0.002
    const w = 0.011 + rng() * 0.018
    const b = a + rng() * TAU,
      s = Math.sin(b),
      c = Math.cos(b)
    const id = geo.offset()
    chip.set(i % 4 ? 0x946943 : 0xb48d5a)
    const emit = (du, dv, h, k) =>
      geo.add(new V(x + u + du * w, y + h, z + v + dv * w), up, u, v, chip, k, across)
    emit(-s, -c, -0.007, 0.318)
    emit(0.416 * c, -0.416 * s, 0.006 + 0.007 * rng(), 0.816)
    emit(s, c, -0.004, 0.474)
    emit(-0.468 * c, 0.468 * s, 0.002, 0.587)
    geo.index.push(id, id + 2, id + 1, id, id + 3, id + 2)
  }
  // The lawn meets loose chips unevenly. Keep the handful of short
  // shoots inside the original bed and root them below both surfaces.
  const dried = new T.Color(0x888044)
  const grass = new T.Color(0x677530)
  for (let i = 0; i < (low ? 73 : 143); i++) {
    const a = rng() * TAU
    const r = 0.641 * edge(a) + 0.108 * (rng() - 0.5)
    const u = r * Math.sin(a),
      v = r * Math.cos(a)
    const y = ground(x + u, z + v)
    const tint = rng() > 0.31 ? grass : dried
    for (let j = 0; j < 3; j++) {
      const heading = a + j * 2.394
      const s = Math.sin(heading),
        c = Math.cos(heading)
      const w = 0.004 + 0.005 * rng(),
        h = 0.022 + 0.037 * rng(),
        reach = h * (0.47 + 0.54 * rng())
      const id = geo.offset()
      for (const t of [-1, 1])
        geo.add(new V(x + u + t * c * w, y - 0.014, z + v - t * s * w), up, u, v, tint, 0.286, across)
      geo.add(new V(x + u + s * reach, y + h, z + v + c * reach), up, u, v, tint, 1.147, across)
      geo.index.push(id, id + 1, id + 2, id, id + 2, id + 1)
    }
  }
}

function grow(tree, low, trunks, leaves) {
  const [x, z, h, r, crown] = tree
  const [d, fork, dx, dz, phase, bark, dark, sun] = profiles[crown.name]
  const thin = crown.name === 'court1'
  const byClock = crown.name === 'court4'
  const base = ground(x, z)
  const root = new V(x, base, z)
  const at = (a, y, c) => new V(x + a, base + y, z + c)
  const rnd = random(Math.round(100 * x + 70 * z)),
    paint = new T.Color(bark)
  // Forks are independent of the number of visible leaflets.
  const darkLeaf = new T.Color(dark),
    brightLeaf = new T.Color(sun)
  const ring = (points, radii, sides, segments, foot) =>
    wood(trunks, points, radii, sides, segments, paint, rnd() * TAU, foot)
  // Six azimuth sectors plus a vertical leader. Split them again at
  // the closest fork, retaining a twig at every recorded cluster.
  const groups = Array.from({ length: 7 }, () => [])
  for (const [u, y, v, size] of crown.clumps) {
    const elevation = (y - base) / h
    const center = elevation > 0.579 && Math.hypot(u - x, v - z) < r * 0.495 * elevation
    const sector = (Math.round(((Math.atan2(v - z, u - x) - phase) * 6) / TAU) + 12) % 6
    groups[center ? 6 : sector].push({ p: new V(u, y, v), size })
  }
  function sprays(path, tip) {
    const { p, size } = tip
    const tilt = (p.y - crown.low) / (crown.peak - crown.low)
    const direction = p.clone().sub(root)
    direction.y = direction.y * 0.267
    direction.normalize()
    const open = thin && tilt > 0.31
    const skirt = byClock && tilt < 0.364
    const count = open ? (low ? 2 : 4) : low ? 3 : 5
    const twigRand = random(Math.round(100 * p.x + 3473 * p.z + 7000 * p.y))
    const az = twigRand() * TAU
    for (let i = 0; i < count; i++) {
      const angle = az + i * 2.39996
      const origin = path.getPoint(1 - i * 0.122)
      const tangent = new V(Math.sin(angle), 1.034 * twigRand() - (skirt ? 0.606 : 0.263), Math.cos(angle))
        .addScaledVector(direction, 0.447)
        .normalize()
      const end = p.clone().addScaledVector(tangent, size * (0.371 + 0.28 * twigRand()))
      const elbow = origin
        .clone()
        .lerp(end, 0.515)
        .add(new V(0.13 * (twigRand() - 0.5), -0.062, 0.15 * (twigRand() - 0.5)))
      const twig = wood(trunks, [origin, elbow, end], [0.0078, 0.0049, 0.0015], 3, 2, paint, angle)
      const rng = random(Math.round((end.x + 317 * end.z) * 100))
      const fans = low && !open ? 3 : 4
      for (let k = 0; k < fans; k++) {
        const side = (k % 2 ? 1 : -1) * (0.504 + 0.842 * rng())
        const a = angle + side
        const axis = new V(Math.sin(a), rng() * 1.287 - 0.319, Math.cos(a))
        axis.addScaledVector(tangent, 0.469).normalize()
        const stem = k ? twig.getPoint(0.243 + 0.177 * k) : end
        const reach =
          size * (0.535 + 0.412 * rng()) * (low ? 1.231 : 1) * (byClock ? 1.142 : open ? 0.794 : 1)
        const style = open ? 0 : 1 + Math.floor(rng() * 2)
        const tint = darkLeaf.clone().lerp(brightLeaf, Math.min(1, 0.024 + tilt * 0.65 + rng() * 0.345))
        const light = (0.775 + 0.864 * rng()) * (0.973 + 0.198 * axis.y)
        fan(leaves, stem, axis, reach, tint.multiplyScalar(light), style, rng, crown)
      }
    }
  }

  const limb = (start, points, width, first = false) => {
    const end = new V()
    let lowY = Infinity
    const terminal = points.length === 1
    for (const q of points) {
      end.add(q.p)
      lowY = Math.min(lowY, q.p.y)
    }
    end.divideScalar(points.length)
    if (!terminal) {
      end.y = Math.min(end.y, lowY + 0.126)
      end.lerp(start, first ? 0.493 : 0.359)
    }
    if (first && !terminal && thin && start.y > base + fork + 0.91) end.x -= 0.083
    const dist = start.distanceTo(end)
    const bend = start.clone().lerp(end, 0.449)
    const away = first ? -0.006 : 0.036
    bend.x += dist * (0.104 * (rnd() - 0.5)) + (end.x - start.x) * away
    bend.z += dist * (0.104 * (rnd() - 0.5)) + (end.z - start.z) * away
    bend.y -= Math.min(0.106, dist * 0.061)
    if (first && !terminal && byClock && start.y < base + fork + 0.01) {
      // The first fork can be seen from two angles, below the clock
      // and above the landing. Preserve both bends under the leaves.
      bend.copy(at(0.294, 1.706, -0.402))
      end.copy(at(0.539, 2.551, -0.73))
    } else if (first && start.y < base + 1.78) {
      // Keep the rising limbs inside the existing trunk clearance at
      // walking height. The photographed fork above stays put.
      const across = Math.max(Math.abs(bend.x - start.x), Math.abs(bend.z - start.z))
      const safe = 0.595 * Math.max(0.295, bend.y - start.y)
      if (across > safe) {
        bend.x = start.x + ((bend.x - start.x) * safe) / across
        bend.z = start.z + ((bend.z - start.z) * safe) / across
        bend.y += Math.min(0.119, (across - safe) * 0.428)
      }
    }
    const sides = width > 0.04 ? (low ? 6 : 8) : width > 0.02 ? (low ? 5 : 6) : low ? 3 : 4
    const segments = width > 0.04 ? (low ? 6 : 8) : width > 0.02 ? (low ? 3 : 5) : low ? 2 : 3
    const endWidth = terminal ? 0.0036 : width * 0.931
    const path = ring([start, bend, end], [width * 1.117, width * 0.846, endWidth], sides, segments)
    if (terminal) sprays(path, points[0])
    else for (const set of divide(points)) limb(end, set, endWidth * Math.sqrt(set.length / points.length))
  }

  // The first low split opposite the clock leans towards the viewer in
  // the December view. The upper axis of the red tree turns back toward
  // the centreline in the view looking at the Student Center.
  const profile = [at(0, -0.11, 0), root, at(0.008, 0.158, -0.001), at(0.618 * dx, 0.756, 0.638 * dz)]
  const sizes = [0.829, 0.649, 0.528, 0.485].map((k) => k * d)
  let left = crown.clumps.length
  for (let j = 0; j < 7; j++) {
    const i = [0, 3, 5, 1, 4, 2, 6][j]
    const set = groups[i]
    if (!set.length) continue
    const y = fork + 0.158 * j
    const q = at(dx + ((thin ? -0.071 : -0.021) * j) / 6, y, dz + 0.045 * Math.sin(0.74 * j))
    const width = d * 0.431 * Math.sqrt(set.length / crown.clumps.length)
    profile.push(q)
    sizes.push(d * 0.448 * Math.sqrt(left / crown.clumps.length))
    left -= set.length
    limb(q, set, width, true)
  }
  ring(profile, sizes, low ? 9 : 13, (low ? 1 : 2) * (profile.length - 1), base)
  if (thin || byClock) {
    // The sparse tips against the sky in B and at the left and bottom
    // edges of the tree in D extend beyond the last return centres.
    // Their estimated depths keep them close to the measured crown.
    const tips = thin
      ? [
          [0.536, 6.951, -0.318],
          [0.927, 6.686, 0.14],
          [0.451, 6.312, -0.116],
          [0.71, 5.607, -0.966],
          [0.974, 5.43, 0.303],
          [0.741, 6.354, 0.278],
          [0.544, 5.887, 0.024],
          [0.619, 5.988, 0.878],
          [0.683, 5.034, -1.741],
          [0.267, 6.688, -0.657],
          [-0.832, 6.376, -1.081],
          [-2.524, 5.766, -0.465],
          [-2.704, 5.098, -0.315],
          [-2.447, 5.087, -0.61],
        ]
      : [
          [0.14, 6.92, 1.17],
          [0.541, 6.395, 1.716],
          [-1.51, 6.79, 0.224],
          [-0.743, 6.819, -1.249],
          [0.476, 2.443, 0.755],
          [2.59, 2.322, -1.01],
          [2.025, 2.479, -1.888],
          [2.677, 3.524, 1.213],
          [2.698, 2.656, 0.877],
          [-2.737, 4.822, -0.458],
          [2.014, 4.827, 1.769],
          [-2.866, 3.685, 1.72],
          [-2.064, 2.728, 1.13],
          [-1.416, 3.375, 1.139],
          [-1.118, 3.586, -0.473],
          [2.264, 2.958, -1.814],
        ]
    for (const [u, y, v] of tips) {
      const end = at(u, y, v)
      let nearest = Infinity,
        origin
      for (const set of groups)
        for (const { p } of set) {
          const e = p.distanceToSquared(end)
          if (e < nearest) {
            nearest = e
            origin = p
          }
        }
      const bend = origin.clone().lerp(end, 0.484)
      bend.y += 0.126
      bend.z -= 0.08
      const lowTip = byClock && y < 3.58
      const width = lowTip ? [0.031, 0.018, 0.0049] : [0.017, 0.011, 0.0022]
      const path = ring([origin, bend, end], width, low ? 3 : 5, 4)
      const n = lowTip ? (low ? 8 : 12) : low ? 5 : 8
      for (let j = 0; j < n; j++) {
        const a = j * 2.4 + u + 0.431
        const axis = new V(Math.cos(a), Math.sin(a * 5.24) * 0.367, Math.sin(a))
        const stem = path.getPoint(0.277 + (0.72 * j) / (n - 1))
        const span = (thin ? 0.359 : 0.547) + rnd() * 0.127
        const tint = darkLeaf.clone().lerp(brightLeaf, 0.26 + 0.669 * rnd())
        const style = thin ? 0 : lowTip ? (j % 2) + 1 : j % 3 ? 0 : 2
        fan(leaves, stem, axis.normalize(), span, tint, style, rnd, crown)
      }
    }
  }
  for (let k = 0; k < (low ? 4 : 7); k++) {
    const a = k * 2.4 + phase
    const length = d * (1.075 + rnd() * 0.713)
    const p = (s, y) => at(Math.cos(a) * length * s, y, Math.sin(a) * length * s)
    ring(
      [p(0.079, 0.318), p(0.305, 0.083), p(0.717, -0.021), p(1, -0.097)],
      [d * 0.234, d * 0.252, d * 0.149, 0.001],
      low ? 4 : 6,
      low ? 3 : 6,
    )
  }
}
export function lawnGeometry(trees, low) {
  const trunks = meshData(),
    leaves = meshData(),
    beds = meshData()
  for (const tree of trees)
    if (isLawnTree(tree)) {
      const [x, z, , , crown] = tree
      grow(tree, low, trunks, leaves)
      mulch(beds, x, z, low, Math.round(x * 700 + z * 311), crown.name)
    }
  return { trunks: trunks.finish(), leaves: leaves.finish(), beds: beds.finish() }
}

export function lawnTrees(art, trees, low) {
  const { trunks, leaves, beds } = lawnGeometry(trees, low)
  art.register('lawnMulch', beds)
  art.shape('lawnMulch', 0, 0, 0, 1, 1, 1, '#fff', 0, mulchFinish)
  art.register('lawnBranches', trunks)
  art.register('lawnLeaves', leaves)
  art.shape('lawnBranches', 0, 0, 0, 1, 1, 1, '#fff', 0, barkFinish(true))
  art.shape('lawnLeaves', 0, 0, 0, 1, 1, 1, '#fff', 0, sprigFinish(art, low))
}
