import { clamp, seed } from './model.js'
import { steel } from './furniture.js'

// A shaft is in one building coordinate system. Group the rooms that
// share it once, so an adjacent floor can be seen through the opening.
const layers = new WeakMap()
export const layersFor = (floor) => layers.get(floor) || []
export function connectLevels(building) {
  const groups = new Map()
  for (const floor of building.floors) {
    for (const r of floor.rooms) {
      if (!r.stack) continue
      if (!groups.has(r.stack)) groups.set(r.stack, [])
      const layers = groups.get(r.stack)
      let slice = layers.find((t) => t.floor === floor)
      if (!slice) {
        slice = { floor, rooms: [] }
        layers.push(slice)
      }
      slice.rooms.push(r)
      if (r.stair) slice.landing = r
    }
  }
  for (const entries of groups.values()) {
    entries.sort((p, q) => p.floor.base - q.floor.base)
    entries.forEach(({ floor, landing: r }, i) => {
      if (!r) return
      const above = entries[i + 1],
        below = entries[i - 1]
      const adjacent = layersFor(floor)
      for (const entry of entries) if (entry.floor !== floor) adjacent.push(entry)
      layers.set(floor, adjacent)
      const neighbour = (other) =>
        other?.landing && {
          id: other.landing.id,
          rise: Math.abs(floor.base - other.floor.base),
          label: other.floor.label,
        }
      r.up = neighbour(above)
      r.down = neighbour(below)
      r.customFloor = !!r.down
      r.customCeiling = !!r.up
    })
  }
}

// Each side of a return stair is a height field. Crossing the middle
// of the landing exchanges the active level. Both scenes contain the
// same flight, so the eye and both feet stay at their world elevation.
function cutSlab(g, rectangles, opening, height, finish, thickness) {
  let list = rectangles
  for (const [l, b, r, t] of opening) {
    const pieces = []
    for (const [x0, z0, x1, z1] of list) {
      if (x0 >= r || x1 <= l || z0 >= t || z1 <= b) {
        pieces.push([x0, z0, x1, z1])
        continue
      }
      if (x0 < l) pieces.push([x0, z0, l, z1])
      if (x1 > r) pieces.push([r, z0, x1, z1])
      if (z0 < b) pieces.push([Math.max(x0, l), z0, Math.min(x1, r), b])
      if (z1 > t) pieces.push([Math.max(x0, l), t, Math.min(x1, r), z1])
    }
    list = pieces
  }
  for (const [l, b, r, t] of list) {
    if (r - l < 0.0001 || t - b < 0.0001) continue
    g.box((l + r) / 2, height - thickness / 2, (b + t) / 2, r - l, thickness, t - b, finish)
  }
}
function rectangle(g) {
  const co = Math.cos(g.a),
    si = Math.sin(g.a)
  const points = g.room.points.map(([x, z]) => [
    (x - g.x) * co - (z - g.z) * si,
    (x - g.x) * si + (z - g.z) * co,
  ])
  const x = points.map((p) => p[0]),
    z = points.map((p) => p[1])
  return [Math.min(...x), Math.min(...z), Math.max(...x), Math.max(...z)]
}
function frameOpening(g, extraFloor, extraCeiling, w, reach) {
  const { up, down, height, floor, ceiling } = g.room
  const plate = [rectangle(g)]
  const cut = [-w / 2 - 0.045, -reach - 0.046, w / 2 + 0.045, 0.005]
  if (down)
    cutSlab(g, plate, [cut, ...extraFloor], 0, floor || g.model.floor.finish || 'stone #cac4b8', 0.084)
  if (up) {
    const heightOfDrop = up.rise - height - 0.084
    if (heightOfDrop < 0.005) throw Error('Stair headroom at ' + g.room.id)
    cutSlab(g, plate, [cut, ...extraCeiling], up.rise - 0.084, ceiling || 'tile #e7e6e3', heightOfDrop)
    const [x0, z0, x1, z1] = plate[0],
      h = up.rise - height
    for (const s of [-1, 1]) {
      g.box(
        s < 0 ? x0 : x1,
        height + h / 2 - 0.003,
        (z0 + z1) / 2,
        0.144,
        h - 0.006,
        z1 - z0,
        'plaster #e6e2d8',
      )
      g.box(
        (x0 + x1) / 2,
        height + h / 2 - 0.003,
        s < 0 ? z0 : z1,
        x1 - x0,
        h - 0.006,
        0.144,
        'plaster #e6e2d8',
      )
    }
  }
}

const steelDark = 'metal #434441'
// A staggered layer of flattened river stones, packed into a shallow
// tray. The same construction continues under the lobby's open flight.
export function riverBed(f, width, depth, y, name) {
  const rnd = seed(name)
  const shades = ['#696f72', '#989792', '#656a6a', '#7a8086', '#505455', '#a7a495', '#84847c', '#586067']
  const rows = Math.ceil(depth / 0.071),
    cols = Math.ceil(width / 0.076)
  for (let row = 0; row < rows; row++)
    for (let col = 0; col < cols; col++) {
      const size = 0.059 + rnd() * 0.044
      const x =
        ((col + 0.5 + ((row % 2) - 0.5) * 0.39 + (rnd() - 0.5) * 0.46) / cols - 0.5) * (width - 0.057)
      const z = ((row + 0.5 + (rnd() - 0.5) * 0.47) / rows - 0.5) * (depth - 0.046)
      f.pebble(
        x,
        y + rnd() * 0.017,
        z,
        size,
        0.034 + rnd() * 0.043,
        size * (0.637 + rnd() * 0.36),
        shades[Math.floor(rnd() * shades.length)],
        rnd() * Math.PI,
        (rnd() - 0.5) * 0.73,
        (rnd() - 0.5) * 0.76,
      )
    }
}
function riverRocks(g, w, travel, hand) {
  const bed = g.at(hand * w * 0.25, -travel * 0.5)
  bed.box(0, 0.074, 0, w * 0.485, 0.148, travel + 0.083, 'stone #d1cbbd')
  bed.box(0, 0.153, 0, w * 0.421, 0.031, travel - 0.128, '#464c50')
  riverBed(bed, w * 0.421, travel - 0.128, 0.179, 'river')
}

function rail(g, x, a, b, h0, h1, metal, balustrade, joined = false) {
  const span = Math.hypot(a - b, h0 - h1)
  const n = Math.max(1, Math.ceil(span / 1.04))
  for (let i = joined ? 1 : 0; i <= n; i++) {
    const y = h0 + ((h1 - h0) * i) / n,
      z = a + ((b - a) * i) / n
    g.box(x, y + 0.499, z, 0.038, 1.064, 0.048, metal)
    g.box(x, y + 0.068, z, 0.062, 0.032, 0.072, steel)
  }
  if (balustrade === 'uprights') {
    const cells = Math.ceil(span / 0.118)
    for (let j = 1; j < cells; j++) {
      const q = j / cells,
        y = h0 + (h1 - h0) * q,
        z = a + (b - a) * q
      g.box(x, y + 0.539, z, 0.018, 0.894, 0.018, metal)
    }
    for (const y of [0.119, 0.962, 1.041])
      g.rod([x, h0 + y, a], [x, h1 + y, b], y > 1 ? 0.047 : 0.026, y > 1 ? steel : metal)
    return
  }
  for (const y of balustrade
    ? [0.144, 0.821, 0.973, 1.045]
    : [0.14, 0.301, 0.458, 0.611, 0.754, 0.915, 1.047]) {
    g.rod([x, h0 + y, a], [x, h1 + y, b], y > 1 ? 0.054 : y < 0.9 ? 0.022 : 0.027, y > 1 ? steel : metal)
  }
  if (balustrade) {
    for (let j = 0; j < n; j++) {
      const p = j / n,
        q = (j + 1) / n
      const at = (r, h) => [x, h + h0 + (h1 - h0) * r, a + (b - a) * r]
      g.poly([at(p, 0.151), at(q, 0.151), at(q, 0.809), at(p, 0.809)], balustrade)
    }
  }
}
function run(
  g,
  { rise: h },
  w,
  travel,
  land,
  steps,
  backSteps,
  metal,
  tread,
  panel,
  landing,
  closed,
  hand,
  wallRail,
  deepStringer,
) {
  const rise = h / (steps + backSteps),
    span = w * 0.5 - 0.092
  const turn = steps * rise
  // Lower lane runs away from the visitor. The returning lane ends
  // one floor higher at exactly the same longitudinal coordinate.
  for (const side of [-1, 1]) {
    const lower = side < 0,
      x = hand * side * w * 0.25
    const from = lower ? 0 : -travel,
      to = lower ? -travel : 0
    const start = lower ? 0 : turn,
      n = lower ? steps : backSteps,
      step = travel / n
    for (let i = 0; i < n; i++) {
      const level = start + (i + 1) * rise,
        z = from + side * (i + 0.5) * step
      g.box(x, level - 0.068, z, span, 0.082, step + 0.012, metal)
      g.box(x, level - 0.021, z, span, 0.042, step + 0.006, tread)
      if (closed) {
        g.box(x, level - rise / 2, z - side * (step * 0.5 - 0.019), span, rise - 0.016, 0.031, metal)
        g.box(x, level - 0.009, z - side * (step * 0.5 - 0.009), span, 0.023, 0.045, tread)
        for (const off of [0.014, 0.026, 0.038])
          g.box(x, level + 0.001, z - side * (step * 0.5 - off), span, 0.002, 0.004, '#635048')
      } else g.box(x, level - 0.007, z - side * (step * 0.5 - 0.009), span, 0.016, 0.034, 'metal #c1bdaf')
    }
    if (deepStringer) {
      // Thin closed soffit below the steps, flush with the lower
      // flanges. The light face is visible past the stone bed.
      g.beam(
        [x, start - 0.165, from],
        [x, start + rise * n - 0.165, to],
        span - 0.014,
        'plaster #a6a39a',
        0.038,
      )
    }
    for (const s of [-1, 1]) {
      const v = x + s * (span * 0.5 - 0.012)
      if (deepStringer) {
        // A closed steel channel conceals the tread ends. The two
        // flanges project slightly beyond the web on either side.
        const flange = (h, width, depth, mat) =>
          g.beam([v, start + h, from], [v, start + rise * n + h, to], width, mat, depth)
        flange(-0.007, 0.095, 0.286, 'metal #4b4d50')
        flange(0.156, 0.121, 0.026, 'metal #696a68')
        flange(-0.169, 0.121, 0.028, 'metal #373c3c')
      } else g.beam([v, start - 0.031, from], [v, start + rise * n - 0.031, to], 0.119, metal, 0.141)
      if (!lower && wallRail && s === hand) {
        // A handrail fixed to the glazed side of the upper flight.
        // Leave the opposite guard and the turn's guard intact.
        const point = (t) => [v, start + 0.951 + rise * n * t, from + (to - from) * t]
        g.rod(point(0), point(1), 0.047, steel)
        for (let i = 0; i <= 4; i++) {
          const [, y, z] = point(i / 4)
          g.rod([v, y, z], [v, y - 0.087, z], 0.027, steel)
          g.rod([v, y - 0.087, z], [v + hand * wallRail, y - 0.087, z], 0.027, steel)
        }
      } else rail(g, v, from, to, start + 0.082, start + rise * n + 0.082, metal, panel)
    }
  }
  const reach = land + travel
  const bridge = g.at(0, -travel - land * 0.5)
  bridge.box(0, turn - 0.101, 0, w, 0.152, land, metal)
  bridge.box(0, turn - 0.02, 0, w, 0.04, land, landing)
  if (deepStringer) {
    const side = 'metal #464744'
    for (const s of [-1, 1]) {
      const x = s * (w * 0.5 - 0.049)
      bridge.box(x, turn - 0.057, 0, 0.084, 0.313, land + 0.043, side)
      bridge.box(x, turn - 0.228, 0, 0.136, 0.029, land + 0.046, metal)
      bridge.box(x, turn + 0.113, 0, 0.116, 0.027, land + 0.064, side)
      for (const z of [-land * 0.5 + 0.041, 0, land * 0.5 - 0.036]) {
        bridge.box(x, turn + 0.508, z, 0.081, 1.072, 0.097, side)
        for (const h of [0.195, 0.268, 0.918, 0.991])
          bridge.cylinder(x + 0.048 * s, turn + h, z, 0.021, 0.033, 0.021, steel, 0, 0, Math.PI / 2)
      }
    }
    bridge.box(0, turn - 0.056, -land * 0.5 + 0.033, w, 0.318, 0.123, side)
    bridge.box(0, turn + 0.114, -land * 0.5 + 0.033, w, 0.026, 0.145, steel)
  }
  for (const sign of [-1, 1]) {
    const x = sign * (w * 0.5 - 0.058)
    rail(g, x, -travel, -reach + 0.047, turn + 0.082, turn + 0.082, metal, panel, true)
  }
  rail(
    g.at(0, -reach + 0.047, Math.PI / 2),
    0,
    -w / 2 + 0.058,
    w / 2 - 0.058,
    turn + 0.082,
    turn + 0.082,
    metal,
    panel,
  )
}

export function returnStair(
  g,
  {
    w,
    travel,
    land,
    steps = 11,
    metal = steelDark,
    tread = 'stone #aba99f',
    panel = null,
    rocks = false,
    extraFloor = [],
    extraCeiling = [],
    backSteps = steps,
    landing = tread,
    closed = false,
    mirrored = false,
    wallRail = 0,
    deepStringer = false,
  },
) {
  const hand = mirrored ? -1 : 1
  const { up, down } = g.room,
    reach = travel + land
  frameOpening(g, extraFloor, extraCeiling, w, reach)
  if (up)
    run(
      g,
      up,
      w,
      travel,
      land,
      steps,
      backSteps,
      metal,
      tread,
      panel,
      landing,
      closed,
      hand,
      wallRail,
      deepStringer,
    )
  if (!down && rocks) riverRocks(g, w, travel, hand)
  // The rail on a split landing separates opposite directions. The
  // side and back rails continue past the turn at both elevations.
  const wall = (x, z, a, b) =>
    g.block(x, z, a, b, up?.rise + 1.29 || 1.29, 0, down ? -down.rise : 0, 'rail')
  for (const s of [-1, 1]) wall(s * (w / 2 - 0.055), -reach / 2, 0.087, reach + 0.067)
  wall(0, -reach + 0.052, w, 0.101)
  wall(0, -travel / 2, 0.135, travel + 0.044)
  if (!up || !down) {
    const side = up ? hand : -hand
    wall(side * w * 0.25, -travel / 2, w / 2 - 0.067, travel)
    if (!up) {
      rail(
        g.at(-hand * w * 0.25, 0, Math.PI / 2),
        0,
        -w * 0.25 + 0.054,
        w * 0.25 - 0.054,
        0,
        0,
        metal,
        panel,
      )
      g.box(-hand * w * 0.25, -0.053, -travel * 0.5, w * 0.5, 0.106, travel, tread)
      if (deepStringer) {
        g.box(-hand * w * 0.25, -0.167, -travel + 0.037, w * 0.5, 0.277, 0.116, metal)
        g.box(-hand * w * 0.25, -0.249, -travel / 2, w * 0.5 - 0.09, 0.066, travel, 'plaster #e2ded0')
        for (const v of [-hand * 0.057, -hand * (w * 0.5 - 0.042)])
          g.box(v, -0.171, -travel / 2, 0.085, 0.256, travel, metal)
      }
      rail(g, -hand * (w * 0.5 - 0.052), 0, -travel, 0, 0, metal, panel)
    } else if (!rocks) {
      rail(
        g.at(hand * w * 0.25, 0, Math.PI / 2),
        0,
        -w * 0.25 + 0.054,
        w * 0.25 - 0.054,
        0,
        0,
        metal,
        panel,
      )
    }
  }
  const q = g.at(0, -reach / 2)
  g.model.rises.push({
    x: q.x,
    z: q.z,
    a: g.a,
    w,
    d: reach,
    recess: true,
    shaft: true,
    sample: (x, z) => {
      const t = reach / 2 - z
      const upper = hand * x < 0
      const h = upper ? up?.rise : down?.rise
      if (!h) return 0
      const n = upper ? steps : backSteps
      if (t >= travel) return ((upper ? 1 : -1) * h * n) / (steps + backSteps)
      // Start with a riser going up and end at the same elevation as
      // the floor when walking down the last tread.
      const i = upper ? Math.ceil((t * n) / travel) : Math.floor((t * n) / travel)
      return ((clamp(i, 0, n) * h) / (steps + backSteps)) * (upper ? 1 : -1)
    },
  })
  for (const sign of [-1, 1]) {
    const dest = sign > 0 ? up : down
    if (!dest) continue
    const pt = (x, z) => {
      const [u, v] = g.point(x, z)
      return { x: u, z: v }
    }
    const at = -travel - land / 2
    const lane = sign * hand * w * 0.25
    const entry = pt(-lane, 0.714)
    g.model.stairs.push({
      ...entry,
      room: g.room.id,
      sign,
      to: dest.id,
      label: dest.label,
      heading: g.a + Math.PI,
      w,
      travel,
      land,
      steps: sign === 1 ? steps : backSteps,
      base: pt(0, 0),
      start: pt(-lane, 0),
      foot: pt(-lane, -0.173),
      turn: pt(-lane, at),
      middle: pt(0, at),
      far: pt(lane, at),
      leave: pt(lane, 0.748),
      crossed(p, previous) {
        const u = Math.cos(g.a),
          v = Math.sin(g.a)
        const x = (t) => (t.x - g.x) * u - (t.z - g.z) * v
        const z = (p.x - g.x) * v + (p.z - g.z) * u
        return (
          z < -travel &&
          z >= -reach &&
          Math.abs(x(p)) <= w / 2 &&
          lane * x(previous) <= 0 &&
          lane * x(p) > 0
        )
      },
    })
  }
}
