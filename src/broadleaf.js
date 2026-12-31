import * as T from 'three'
import { ground, random, surface, TAU } from './campus.js'
import { meshData, wood, divide } from './court-trees.js'
import { scaffolds } from './branches.js'
import { sprigFinish, sprigHeight, sprigMargin } from './lawn-sprigs.js'
import { fronds } from './screen-detail.js'

// A three-dimensional spray at each measured twig group. Each little
// branch starts on the bough. Spread the tips through the crown while
// leaving gaps for daylight and the stems inside. Reuse the original
// sprig atlas from the upper lawn so no additional textures are needed.
export function broadleafGeometry(low, kind = 'tree') {
  const rnd = random(613117),
    vertices = [],
    normals = [],
    tex = [],
    colors = []
  const short = kind === 'bank' || kind === 'needles',
    lifted = kind === 'lifted'
  const count = short ? (low ? 6 : 9) : low ? 14 : 20
  const up = new T.Vector3(0, 1, 0)
  const axis = new T.Vector3(),
    tangent = new T.Vector3(),
    face = new T.Vector3()
  const p = new T.Vector3(),
    n = new T.Vector3()
  for (let j = 0; j < count; j++) {
    const a = j * 2.39996 + rnd() * 0.23
    const fraction = (0.412 + j * 0.71899) % 1
    const v = lifted ? 0.517 + 0.451 * fraction : 1.79 * fraction - 0.771
    const s = Math.sqrt(Math.max(0.008, 1 - v * v))
    axis.set(s * Math.cos(a), v, s * Math.sin(a)).normalize()
    tangent
      .crossVectors(axis, up)
      .normalize()
      .applyAxisAngle(axis, (rnd() - 0.5) * 2.753)
    face.crossVectors(tangent, axis).normalize()
    if (face.y < 0) face.negate()
    const span = (low ? 1.217 : 1.111) * (0.842 + rnd() * 0.254)
    const width = span * (0.482 + rnd() * 0.109) * (kind === 'needles' ? 0.816 : 1)
    const fold = 0.069 + rnd() * 0.088
    const droop = 0.049 + rnd() * 0.178
    const broad = rnd() < 0.32 ? 2 : 1
    const variant = kind === 'needles' ? 3 : broad
    const tu = (variant & 1) * 0.5,
      tv = (variant >> 1) * 0.5 + sprigMargin
    const tint = (0.682 + rnd() * 0.68) * (1 + 0.154 * axis.y)
    function add(u, t, bright) {
      p.copy(axis)
        .multiplyScalar(t * span)
        .addScaledVector(tangent, width * (u - 0.5) * 2 * (lifted && t === 0 ? 0.319 : 1))
      p.y -= droop * t * t
      p.y *= p.y > 0 ? (low ? 1.139 : 1.239) : low ? 0.83 : 0.893
      if (u === 0.5) p.addScaledVector(face, fold)
      if (lifted) p.y = Math.max(0, p.y)
      // Roll the outer ends back into the height of a measured clump.
      if (Math.abs(p.y) > 0.776)
        p.y = Math.sign(p.y) * (0.875 - 0.099 * Math.exp((0.776 - Math.abs(p.y)) / 0.099))
      n.copy(face)
        .addScaledVector(tangent, (u - 0.5) * 0.91)
        .addScaledVector(axis, t * 0.497)
        .normalize()
      vertices.push(p.x, p.y, p.z)
      normals.push(n.x, n.y, n.z)
      tex.push(tu + 0.5 * u, tv + sprigHeight * t)
      const light = bright * tint
      colors.push(light * (0.91 + 0.128 * t), light, light * (0.956 - 0.084 * t))
    }
    const corners = [
      [0.094, 0, 0.474],
      [0.906, 0, 0.502],
      [0.906, 1, 1.31],
      [0.094, 1, 1.287],
    ]
    for (let i = 0; i < 4; i++) {
      add(...corners[i])
      add(...corners[(i + 1) % 4])
      add(0.5, 0.5, 0.918)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(tex, 2))
  return fronds(geo, count, 4, short ? (low ? 4 : 5) : low ? 9 : 12)
}

// Estimated chest diameter, bark and shaded, lit leaf colors. The
// August ramp view shows an upright olive canopy and a slender trunk
// about one bed block wide. The shorter plaza trees are cooler.
const profiles = {
  planter: [0.284, 0x6e5a49, 0x3d5125, 0x94a74d],
  pineCorner: [0.506, 0x746351, 0x344b2a, 0x8fa343],
  plaza: [0.27, 0x655243, 0x2b4936, 0x668641],
  plazaSide: [0.253, 0x766357, 0x2d4c39, 0x68814e],
  plazaBed: [0.155, 0x6a5746, 0x344e38, 0x7b9856],
  island: [0.433, 0x665748, 0x2a3d21, 0x738d48],
  service: [0.173, 0x6d5948, 0x35482b, 0x809744],
  flagBank: [0.188, 0x5f5045, 0x43572e, 0x96a753],
}
const V = T.Vector3
export function limbPainter(geo, paint, rnd, low, clear = null, lateral = null) {
  // Carry the tangent through each fork. Curved, tapered tubes keep
  // the grain and light continuous all the way along an elbow.
  function limb(origin, incoming, tips, width) {
    const end = new V()
    let bottom = Infinity
    for (const tip of tips) {
      end.add(tip.p)
      bottom = Math.min(bottom, tip.p.y)
    }
    const terminal = tips.length === 1
    if (!terminal) {
      end.divideScalar(tips.length)
      end.y = Math.min(end.y, bottom + (clear ? 0.142 : 0.336))
      end.lerp(origin, (clear ? 0.433 : 0.207) + 0.237 * rnd())
      if (clear) end.y = Math.max(end.y, clear(end))
    }
    const distance = origin.distanceTo(end)
    const bend = origin
      .clone()
      .lerp(end, 0.389)
      .addScaledVector(incoming, distance * 0.087)
    bend.x += distance * (rnd() - 0.5) * 0.126
    bend.y = Math.max(origin.y - 0.051, bend.y - Math.min(0.254, distance * (0.046 + rnd() * 0.042)))
    bend.z += distance * (rnd() - 0.5) * 0.137
    if (clear) bend.y = Math.max(bend.y, clear(bend))
    const sides = width > 0.04 ? (low ? 5 : 7) : low || width < 0.017 ? 3 : 5
    const segments = width > 0.04 ? (low ? 4 : 6) : low || width < 0.021 ? 2 : 4
    const nextWidth = terminal ? 0.0027 : width * 0.921
    const curve = wood(
      geo,
      [origin, bend, end],
      [width * 1.054, width * 0.806, nextWidth],
      sides,
      segments,
      paint,
      rnd() * TAU,
    )
    if (terminal && lateral && distance > 1.383) lateral(curve, distance, tips[0])
    if (!terminal) {
      const direction = end.clone().sub(bend).normalize()
      for (const group of divide(tips))
        limb(end, direction, group, nextWidth * Math.sqrt(group.length / tips.length))
    }
  }
  return limb
}

export function limbGeometry(tree, low, shoot) {
  const [x, z, , , crown] = tree
  const [diameter, bark] = profiles[crown.name]
  const base = ground(x, z)
  const paint = new T.Color(bark)
  const rnd = random(Math.round(x * 5791 + z * 149))
  const geo = meshData()
  const groups = scaffolds(tree)
  const extent = groups.at(-1).attach + 0.047
  const root = new V(x, base, z)
  const drift = new V(crown.cx - x, 0, crown.cz - z)
  const heading = TAU * rnd()
  const arm = diameter * 0.5
  const joints = [new V(x, base - 0.27, z)],
    sizes = [1.59 * arm]
  const count = 10
  for (let j = 0; j <= count; j++) {
    const t = j / count,
      y = extent * t
    const p = root.clone().addScaledVector(drift, t * t * 0.423)
    p.x += arm * 0.295 * Math.sin(8 * t + heading) * t
    p.z += arm * 0.356 * Math.cos(6.1 * t + heading) * t
    p.y += y
    const fraction =
      groups.reduce((n, g) => n + (g.attach >= y ? g.tips.length : 0), 0) / crown.clumps.length
    const width = Math.sqrt(Math.max(0.032, fraction)) * (1.03 - 0.12 * t)
    joints.push(p)
    sizes.push(arm * (width + 0.33 * Math.exp(-4 * y)))
  }
  const stem = wood(geo, joints, sizes, low ? 9 : 13, (count + 1) * (low ? 1 : 2), paint, heading, base)

  const side = random(Math.round(x * 963 + z * 619))
  function lateral(curve, distance, { r }) {
    // Small spurs issue from long, exposed lengths of wood. End them
    // within the terminal cluster, without filling the open trunk.
    const point = curve.getPoint(Math.max(0.347, 1 - (0.974 * r) / distance))
    const angle = side() * TAU
    const size = 0.219 + 0.186 * side()
    const tip = new V(Math.cos(angle) * size, 0.067 + 0.225 * side(), Math.sin(angle) * size)
      .multiplyScalar(r)
      .add(point)
    if (tip.y < crown.low + 0.432 * r || tip.y > crown.peak - 0.466 * r) return
    const bend = point.clone().lerp(tip, 0.526)
    bend.y -= 0.038 * r
    wood(geo, [point, bend, tip], [0.0084, 0.005, 0.0017], 3, 2, paint, angle)
    if (shoot) shoot(tip, 0.461 * r, angle)
  }
  const limb = limbPainter(geo, paint, rnd, low, null, lateral)
  for (const group of groups) {
    const t = (1 + (group.attach / extent) * count) / (count + 1)
    const origin = stem.getPoint(t)
    const incoming = origin
      .clone()
      .sub(stem.getPoint(t - 0.024))
      .normalize()
    const tips = group.tips.map(([a, y, b, r]) => ({ p: new V(a, y, b), r }))
    const width = arm * 0.891 * Math.sqrt(tips.length / crown.clumps.length)
    limb(origin, incoming, tips, width)
  }
  return geo.finish()
}

export function twigSprays(tree, low, add) {
  const [x, z, , width, crown] = tree
  const rng = random(Math.round(x * 193 + z * 853))
  const dark = new T.Color(profiles[crown.name][2]),
    sun = new T.Color(profiles[crown.name][3])
  for (const [u, y, v, r] of crown.clumps) {
    const a = rng() * TAU
    const rank = (y - crown.low) / (crown.peak - crown.low)
    const edge = Math.min(1, Math.hypot(u - crown.cx, v - crown.cz) / width)
    const level = Math.min(1, 0.47 * rank + 0.249 * edge + 0.342 * rng())
    const color = dark
      .clone()
      .lerp(sun, level)
      .multiplyScalar(0.747 + 0.491 * rng())
    const fringe = crown.name === 'planter' && rank < 0.204 && edge > 0.409
    const spread = r * (low ? 1.267 : 1.198)
    const yaw = fringe ? -0.5 - Math.atan2(v - z, u - x) + 1.093 * Math.sin(a) : a
    // Turn the uphill tips up near the flagpoles, flatten the low sprays
    // over the terrace walk and let the outside fringe droop on the
    // Whittington planter. Keep every measured twig location fixed.
    const lift = crown.name === 'flagBank' && y - surface(u, v) < 1.918 + r * 1.172
    const lowBed = crown.name === 'plazaBed' && rank < 0.191
    const tilt =
      lift || lowBed
        ? 0
        : Math.max(0, Math.min(1, 3.197 * (Math.min(y - crown.low, crown.peak - y) / r - 0.76)))
    const pitch = fringe ? -0.12 - 0.18 * Math.cos(a) : tilt * 0.073 * Math.sin(3.19 * a)
    const roll = fringe ? -0.247 - 0.081 * Math.sin(a) : tilt * 0.064 * Math.cos(2.14 * a)
    const height = fringe ? 1.127 : lowBed ? 0.302 : 0.865
    add(
      u,
      y,
      v,
      spread,
      r * height,
      spread * 0.91,
      color,
      yaw,
      pitch,
      roll,
      lift ? 'liftedTips' : 'broadTips',
    )
  }
}

export function broadleaf(art, low, bark) {
  art.register('broadTips', broadleafGeometry(low))
  art.register('liftedTips', broadleafGeometry(low, 'lifted'))
  const brush = sprigFinish(art, low)
  return (tree) => {
    const key = 'limbs-' + tree[4].name
    const shade = profiles[tree[4].name][2]
    art.register(
      key,
      limbGeometry(tree, low, (p, s, a) =>
        art.shape('bankTips', p.x, p.y, p.z, s, s * 0.787, s, shade, a, brush),
      ),
    )
    art.shape(key, 0, 0, 0, 1, 1, 1, '#fff', 0, bark)
    twigSprays(tree, low, (x, y, z, w, h, d, tint, a, pitch, roll, kind) =>
      art.shape(kind, x, y, z, w, h, d, tint, a, brush, pitch, roll),
    )
  }
}
