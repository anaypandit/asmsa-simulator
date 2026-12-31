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
export function frameOpening(g, extraFloor, extraCeiling, w, reach, lined = false) {
  const { up, down, height, floor, ceiling } = g.room
  const plate = [rectangle(g)]
  // In a lined stairwell the opening extends to the finish face.
  // A strip of dropped ceiling would otherwise divide each wall.
  const cut = lined
    ? [-w / 2 - 0.082, -reach - 0.092, w / 2 + 0.082, 0.005]
    : [-w / 2 - 0.045, -reach - 0.046, w / 2 + 0.045, 0.005]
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

export function rail(g, x, a, b, h0, h1, metal, balustrade, joined = false, gripSide = 0) {
  if (balustrade?.draw) return balustrade.draw(g, x, a, b, h0, h1, joined, gripSide)
  const span = Math.hypot(a - b, h0 - h1)
  const n = Math.max(1, Math.ceil(span / (balustrade?.cap && h0 === h1 ? 1.105 : 1.04)))
  for (let i = joined ? 1 : 0; i <= n; i++) {
    const y = h0 + ((h1 - h0) * i) / n,
      z = a + ((b - a) * i) / n
    if (balustrade?.cap) {
      g.box(x, y + 0.502, z, 0.044, 1.077, 0.052, balustrade.cap)
      for (const height of [0.16, 0.889]) {
        g.box(x, y + height, z, 0.049, 0.057, 0.065, metal)
        g.rod([x - 0.03, y + height, z], [x + 0.03, y + height, z], 0.021, steel)
      }
    } else g.box(x, y + 0.499, z, 0.038, 1.064, 0.048, metal)
    g.box(x, y + 0.068, z, 0.062, 0.032, 0.072, steel)
  }
  // Rectangular bronze tubes frame the perforated sheets on the CIC
  // stair. The open band under the cap continues around the landing.
  if (balustrade?.cap) {
    const slope = Math.abs(h0 - h1) > 0.04
    const pt = (t, y) => [x, h0 + (h1 - h0) * t + y, a + (b - a) * t]
    for (const y of [0.096, 0.951, 1.057]) {
      const center = y - (slope && y > 0.9 ? (y > 1 ? 0.024 : 0.014) : 0)
      g.beam(pt(0, center), pt(1, center), y > 1 ? 0.053 : 0.038, balustrade.cap, y > 1 ? 0.043 : 0.05)
    }
    for (let i = 0; i < n; i++) {
      const u = i / n,
        v = (i + 1) / n
      g.poly([pt(u, 0.109), pt(v, 0.109), pt(v, 0.939), pt(u, 0.939)], balustrade.infill)
    }
    if (slope) {
      // The round grip sits inside the guard, clear of the screen.
      const shift = gripSide * 0.077
      const grip = (t) => {
        const p = pt(t, 0.887)
        p[0] += shift
        return p
      }
      g.rod(grip(0), grip(1), 0.044, balustrade.grip)
      // Turn the exposed ends towards the guard, clear of the walk.
      for (const t of [0, 1]) {
        const p = grip(t)
        g.rod(p, pt(t, 0.887), 0.044, balustrade.grip)
        g.ball(...p, 0.044, 0.044, 0.044, balustrade.grip)
      }
      for (let i = 0; i <= n; i++) {
        const q = grip(i / n)
        g.rod(q, [q[0], q[1] - 0.048, q[2]], 0.017, balustrade.grip)
        g.rod([q[0], q[1] - 0.048, q[2]], pt(i / n, 0.839), 0.019, balustrade.grip)
      }
    }
    return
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
  enclosed,
  returnLength,
  lastOnLanding,
) {
  const rise = h / (steps + backSteps),
    span = w * 0.5 - (panel?.cap ? 0.132 : 0.092)
  const turn = steps * rise
  // The two runs may span different lengths in a stepped core.
  for (const side of [-1, 1]) {
    const lower = side < 0,
      x = hand * side * w * 0.25
    const from = lower ? 0 : -travel,
      to = lower ? -travel : returnLength - travel
    const start = lower ? 0 : turn,
      n = lower ? steps : backSteps,
      onTurn = lastOnLanding && lower,
      step = Math.abs(to - from) / (onTurn ? n - 1 : n)
    for (let i = 0; i < n; i++) {
      const level = start + (i + 1) * rise,
        depth = onTurn && i === n - 1 ? 0.045 : step,
        z = from + side * (i * step + 0.5 * depth)
      if (panel?.pan) {
        panel.pan(g, x, level, z, span, depth, rise, side, metal, tread)
        continue
      }
      const pale = panel?.riser && (lower || i < n - 1)
      // On the last step the landing nosing covers the side channel.
      const width = panel?.riser && !pale ? span + 0.107 : span
      if (pale) g.box(x, level - 0.068, z + side * 0.023, span, 0.082, step - 0.046, metal)
      else g.box(x, level - 0.068, z, span, 0.082, depth + 0.012, metal)
      g.box(x, level - 0.021, z, width, 0.042, depth + 0.006, tread)
      if (closed) {
        g.box(
          x,
          level - rise / 2,
          z - side * (depth * 0.5 - 0.019),
          span,
          panel?.riser ? rise + 0.002 : rise - 0.016,
          0.031,
          pale ? panel.riser : metal,
        )
        g.box(x, level - 0.009, z - side * (depth * 0.5 - 0.009), width, 0.023, 0.045, tread)
        for (const off of [0.014, 0.026, 0.038])
          g.box(x, level + 0.001, z - side * (depth * 0.5 - off), span, 0.002, 0.004, '#635048')
      } else g.box(x, level - 0.007, z - side * (depth * 0.5 - 0.009), span, 0.016, 0.034, 'metal #c1bdaf')
    }
    if (panel?.underside) panel.underside(g, x, span, from, to, start, start + (onTurn ? n - 1 : n) * rise)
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
      const v = x + s * (span * 0.5 - (panel?.cap ? 0.002 : 0.012))
      if (deepStringer) {
        // A closed steel channel conceals the tread ends. The two
        // flanges project slightly beyond the web on either side.
        const flange = (h, width, depth, mat) =>
          g.beam([v, start + h, from], [v, start + rise * n + h, to], width, mat, depth)
        flange(-0.007, 0.095, 0.286, 'metal #4b4d50')
        flange(0.156, 0.121, 0.026, 'metal #696a68')
        flange(-0.169, 0.121, 0.028, 'metal #373c3c')
      } else if (panel?.pan) {
        const u = x + s * (span * 0.5 + 0.015)
        const cap = (h, width, depth, finish) =>
          g.beam(
            [u, start + h, from],
            [u, start + rise * (onTurn ? n - 1 : n) + h, to],
            width,
            finish,
            depth,
          )
        cap(0.012, 0.056, 0.292, metal)
        cap(0.166, 0.062, 0.016, 'enamel #777f73')
        cap(-0.142, 0.058, 0.013, metal)
        if (onTurn) g.box(u, turn - 0.166, to - 0.004, 0.06, 0.324, 0.069, metal)
      } else if (panel?.riser) {
        // Set the steel cheeks alongside the treads. A channel through
        // the concrete used to leave exposed wedges at every corner.
        const at = x + s * (span * 0.5 + 0.029)
        g.beam(
          [at, start - 0.012, from],
          [at, start + rise * (n - 1) - 0.012, to - side * step],
          0.062,
          metal,
          0.271,
        )
        g.box(at, start + rise * n - 0.15, to - (side * step) / 2, 0.065, 0.233, step, metal)
      } else g.beam([v, start - 0.031, from], [v, start + rise * n - 0.031, to], 0.119, metal, 0.141)
      // In enclosed cores the outer handrail attaches to the wall.
      if (enclosed && s === side * hand) continue
      if (!lower && wallRail && s === hand) {
        // A handrail fixed to the glazed side of the upper flight.
        // Leave the opposite guard and the turn's guard intact.
        const u = v - (panel?.cap ? hand * 0.027 : 0)
        const height = panel?.cap ? 0.927 : 0.951
        const point = (t) => [u, start + height + rise * n * t, from + (to - from) * t]
        const finish = panel?.grip || steel
        g.rod(point(0), point(1), 0.047, finish)
        if (!panel?.cap)
          for (let i = 0; i <= 4; i++) {
            const [, y, z] = point(i / 4)
            g.rod([u, y, z], [u, y - 0.087, z], 0.027, steel)
            g.rod([u, y - 0.087, z], [u + hand * wallRail, y - 0.087, z], 0.027, steel)
          }
        if (panel?.cap) {
          // Keep fixings on the stair side of the glazed wall. The
          // top post is visible in the photo. Infer the lower supports.
          for (const i of [0, 0.25, 0.54]) {
            const p = point(i)
            const t = [u, p[1] - height, p[2]]
            g.rod(p, t, 0.04, finish)
            g.cyl(u, t[1] + 0.012, t[2], 0.064, 0.03, metal)
          }
          // Return the round rail onto its foot at the upper landing.
          const [, y, z] = point(1)
          const end = z + 0.118,
            radius = 0.066
          const arc = (a) => [u, y - radius + radius * Math.cos(a), end - radius + radius * Math.sin(a)]
          g.rod(point(1), arc(0), 0.047, finish)
          for (let j = 0; j < 6; j++)
            g.rod(arc((j * Math.PI) / 12), arc(((j + 1) * Math.PI) / 12), 0.047, finish)
          g.rod(arc(Math.PI / 2), [u, y - height, end], 0.047, finish)
          g.cyl(u, y - height + 0.011, end, 0.102, 0.022, finish)
          g.cyl(u, y - height + 0.028, end, 0.068, 0.019, metal)
        }
      } else {
        const lift = panel?.pan ? 0.023 : panel?.cap ? 0 : 0.082
        rail(g, v, from, to, start + lift, start + rise * n + lift, metal, panel, false, -s)
      }
    }
  }
  const reach = land + travel
  const bridge = g.at(0, -travel - land * 0.5)
  const edge = lastOnLanding ? 0.09 : 0
  bridge.box(0, turn - 0.101, -edge / 2, w + edge * 1.82, 0.152, land + edge, metal)
  bridge.box(0, turn - 0.02, -edge / 2, w + edge * 1.82, 0.04, land + edge, landing)
  if (deepStringer) {
    const side = 'metal #464744'
    for (const s of [-1, 1]) {
      const x = s * (w * 0.5 - 0.049)
      bridge.box(x, turn - 0.057, 0, 0.084, 0.313, land + 0.043, side)
      bridge.box(x, turn - 0.228, 0, 0.136, 0.029, land + 0.046, metal)
      bridge.box(x, turn + 0.113, 0, 0.116, 0.027, land + 0.064, side)
      for (const z of [-land * 0.5 + 0.041, land * 0.5 - 0.036]) {
        bridge.box(x, turn + 0.508, z, 0.081, 1.072, 0.097, side)
        for (const h of [0.195, 0.268, 0.918, 0.991])
          bridge.cylinder(x + 0.048 * s, turn + h, z, 0.021, 0.033, 0.021, steel, 0, 0, Math.PI / 2)
      }
    }
    bridge.box(0, turn - 0.056, -land * 0.5 + 0.033, w, 0.318, 0.123, side)
    bridge.box(0, turn + 0.114, -land * 0.5 + 0.033, w, 0.026, 0.145, steel)
  }
  if (enclosed) return
  const base = turn + (panel?.cap ? 0 : 0.082)
  for (const sign of [-1, 1]) {
    const x = sign * (w * 0.5 - 0.058)
    rail(g, x, -travel, -reach + 0.047, base, base, metal, panel, true)
  }
  rail(g.at(0, -reach + 0.047, Math.PI / 2), 0, -w / 2 + 0.058, w / 2 - 0.058, base, base, metal, panel)
}

// The first Academic storey is taller than the repeating bays above.
// The return flight finishes below the second floor. A short third
// flight rises in the first lane again, then runs level to the door.
function shortTop(g, w, travel, top, up, tread, metal, panel, landing, hand) {
  const span = w * 0.5 - 0.092,
    side = -hand * w * 0.25
  const h = up.rise * (1 - top.count / top.total)
  const base = g.at(0, 0, 0, h)
  const land = top.otherLand
  base.box(0, -0.096, (land + 0.09) / 2, w + 0.161, 0.144, land + 0.09, metal)
  base.box(0, -0.021, (land + 0.09) / 2, w + 0.161, 0.042, land + 0.09, landing)
  const step = top.length / top.count,
    rise = (up.rise - h) / top.count
  const bay = base.at(side, 0)
  for (let i = 0; i < top.count; i++) {
    const y = (i + 1) * rise
    panel.pan(bay, 0, y, -step * (i + 0.5), span, step, rise, -1, metal, tread)
  }
  panel.underside(bay, 0, span, 0, -top.length, 0, up.rise - h)
  const rest = travel - top.length
  bay.box(0, up.rise - h - 0.081, -travel + rest / 2, span, 0.136, rest, metal)
  bay.box(0, up.rise - h - 0.017, -travel + rest / 2, span, 0.034, rest, landing)
  {
    const x = hand * (span / 2 - 0.015)
    rail(bay, x, 0, -top.length, 0.082, up.rise - h + 0.082, metal, panel)
    rail(bay, x, -top.length, -travel, up.rise - h + 0.082, up.rise - h + 0.082, metal, panel, true)
  }
}

// The Pine Street entrance has a straight stair below the switchback.
// Both active floors sample the same treads. Hand off in the middle
// of a tread before the upper landing occupies the same plan area.
export function straightStair(g, { travel, steps, width, transfer }) {
  const { up, down } = g.room
  const sign = down ? -1 : 1
  const destination = down || up
  const scale = destination.rise / steps
  const pitch = travel / (steps - 1)
  const mark = (transfer - 0.5) * pitch
  const edge = sign > 0 ? 0 : travel
  const position = (station) => {
    const [x, z] = g.point(0, -station)
    return { x, z }
  }
  const to = position(edge - sign * 0.685)
  const middle = position(mark)
  const region = sign > 0 ? 0 : mark - 0.493
  const extent = travel - region
  g.model.rises.push({
    ...position((region + travel) / 2),
    a: g.a,
    w: width,
    d: extent,
    recess: true,
    shaft: true,
    sample: (_, z) => {
      const r = (region + travel) / 2 - z
      const i = clamp(1 + Math.floor(r / pitch), 0, steps)
      return (i - (sign < 0 ? steps : 0)) * scale
    },
  })
  const c = Math.cos(g.a),
    s = Math.sin(g.a)
  const along = (p) => (g.x - p.x) * s + (g.z - p.z) * c
  const across = (p) => (g.x - p.x) * c - (g.z - p.z) * s
  g.model.stairs.push({
    ...to,
    room: g.room.id,
    sign,
    to: destination.id,
    label: destination.label,
    heading: g.a + (sign > 0 ? Math.PI : 0),
    w: width * 2,
    travel,
    land: pitch,
    steps,
    straight: true,
    base: position(edge),
    start: position(edge),
    treads: travel,
    foot: position(edge + (sign * pitch) / 2),
    turn: position(mark - sign * 0.26),
    middle,
    far: position(mark + sign * 0.26),
    leave: position(travel - edge + sign * 0.685),
    crossed(p, previous) {
      const t = along(p)
      // The higher switchback crosses the far end of this same
      // lane in plan. Only the shared stretch can change floors.
      return (
        t >= region &&
        t <= travel &&
        Math.abs(across(p)) <= width / 2 &&
        sign * (along(previous) - mark) < 0 &&
        sign * (t - mark) >= 0
      )
    },
  })
  return { pitch, scale }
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
    shortFlight = null,
    longFlight = null,
    enclosed = false,
    straightBelow = false,
    terminal = null,
    lastOnLanding = false,
  },
) {
  const hand = mirrored ? -1 : 1
  const { up, down } = g.room,
    reach = travel + land
  const startShort = shortFlight?.sign === 1,
    endShort = shortFlight?.sign === -1
  const runHeight = startShort ? up.rise * (1 - shortFlight.count / shortFlight.total) : up?.rise
  if (startShort) {
    shortTop(g, w, travel, shortFlight, up, tread, metal, panel, landing, hand)
    extraCeiling = [...extraCeiling, [-w / 2 - 0.082, -0.02, w / 2 + 0.082, shortFlight.otherLand + 0.092]]
  }
  // On an extended first run the shorter returning lane finishes
  // partway along it. Fill the rest of that lane to the upper slab.
  const extended = longFlight?.sign === 1
  const returnLength = extended ? longFlight.back : travel
  if (extended) {
    const rest = travel - returnLength - longFlight.lead
    const top = g.at(w * 0.25, -longFlight.lead - rest / 2, 0, up.rise)
    top.box(0, -0.082, 0, w * 0.5 - 0.092, 0.128, rest, metal)
    top.box(0, -0.02, 0, w * 0.5 - 0.092, 0.04, rest, landing)
    rail(top, -w * 0.25 + 0.058, -rest / 2, rest / 2, 0.082, 0.082, metal, panel, true)
  }
  frameOpening(g, extraFloor, extraCeiling, w, reach, lastOnLanding)
  if (lastOnLanding && down) {
    // Painted underside of the landing immediately inside the door.
    const [, , , end] = rectangle(g)
    g.box(0, -0.125, end * 0.5, w + 0.15, 0.088, end + 0.008, metal)
    g.box(0, -0.161, 0.031, w + 0.15, 0.056, 0.086, metal)
  }
  if (up)
    run(
      g,
      { rise: runHeight },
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
      enclosed,
      returnLength,
      lastOnLanding,
    )
  if (!down && rocks) riverRocks(g, w, travel, hand)
  // The rail on a split landing separates opposite directions. The
  // side and back rails continue past the turn at both elevations.
  const wall = (x, z, a, b) =>
    g.block(x, z, a, b, up?.rise + 1.29 || 1.29, 0, down ? -down.rise : 0, 'rail')
  for (const s of [-1, 1]) wall(s * (w / 2 - 0.055), -reach / 2, 0.087, reach + 0.067)
  wall(0, -reach + 0.052, w, 0.101)
  wall(0, -travel / 2, 0.135, travel + 0.044)
  if (terminal) {
    // The upper platform has its own walk surface. Keep searches on
    // the normal floor off the steps beyond the first few treads.
    wall(-w * 0.25, -travel / 2 - 0.47, w / 2 - 0.067, travel - 0.94)
  } else if (!up || !down) {
    const side = up ? hand : -hand
    wall(side * w * 0.25, -travel / 2, w / 2 - 0.067, travel)
    if (!up) {
      // The final return is open above the entire flight. A slab over
      // the unused lane on the top landing used to cut through the
      // head of someone approaching the turn from the floor below.
      const angle = Math.PI / 2
      const opposite = -hand * (w / 2 - 0.047)
      const mid = -hand * (w / 4 - 0.006)
      const height = deepStringer ? 0.229 : 0.126
      g.box(mid, -height / 2, 0, w / 2 + 0.138, height, 0.13, metal)
      // On a return with a screen, let the corner reach the center post.
      const halfRun = w / 4 + 0.012
      const edge = panel?.cap ? -hand * (w / 2 - 0.047) - mid : -hand * halfRun
      const center = panel?.cap ? hand * 0.068 - mid : hand * halfRun
      rail(g.at(mid, 0, angle), 0, Math.min(edge, center), Math.max(edge, center), 0, 0, metal, panel)
      if (!enclosed) {
        // The guard posts sit on narrow border channels. Extend the
        // side guard to the rear wall when the turn is exposed.
        const [left, back, right] = rectangle(g)
        const rear = -reach + 0.036
        g.box(opposite, -0.059, rear / 2, 0.222, 0.118, -rear + 0.052, metal)
        rail(g, opposite, 0, rear, 0, 0, metal, panel, true)
        if (back < -reach - 0.228) {
          g.box(0, -0.059, rear, w + 0.126, 0.118, 0.187, metal)
          rail(g.at(0, rear, angle), 0, -w / 2 + 0.047, w / 2 - 0.047, 0, 0, metal, panel)
        }
        // At the glass wall only the inclined wall-mounted handrail
        // is needed. Guard a wider open ledge on the other layouts.
        if (!wallRail && (hand > 0 ? right : -left) > w / 2 + 0.231) {
          g.box(-opposite, -0.059, rear / 2, 0.222, 0.118, -rear + 0.052, metal)
          rail(g, -opposite, 0, rear, 0, 0, metal, panel)
        }
      }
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
  // Height sampling and floor transfer must agree about the center
  // line. Use the same origin so a rotated flight rounds identically.
  const outgoing = (x) => hand * x < -1e-8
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
      // A single return landing has one height across its entire
      // width. Only two stacked turns have distinct crossing planes.
      const single = straightBelow || ((!up || !down) && !shortFlight && !longFlight)
      const upper = single && t >= travel ? !!up : outgoing(x)
      const h = upper ? runHeight : down?.rise
      if (terminal && upper) return terminal.height(t)
      if (!upper && endShort) {
        const i = Math.floor(shortFlight.count * (1 + (t - travel) / shortFlight.length))
        return (-clamp(i, 0, shortFlight.count) * h) / shortFlight.total
      }
      if (!upper && longFlight?.sign === -1) {
        const treads = Math.floor(longFlight.second * (1 + (t - travel) / longFlight.back))
        return (-clamp(treads, 0, longFlight.second) * h) / longFlight.total
      }
      if (!h) return 0
      const n = upper ? steps : backSteps
      if (t >= travel) return ((upper ? 1 : -1) * h * n) / (steps + backSteps)
      // Start with a riser going up and end at the same elevation as
      // the floor when walking down the last tread.
      const i = upper ? Math.ceil((t * (lastOnLanding ? n - 1 : n)) / travel) : Math.floor((t * n) / travel)
      return ((clamp(i, 0, n) * h) / (steps + backSteps)) * (upper ? 1 : -1)
    },
  })
  for (const sign of [-1, 1]) {
    const dest = sign > 0 ? up : down
    if (!dest || (straightBelow && sign < 0)) continue
    const pt = (x, z) => {
      const [u, v] = g.point(x, z)
      return { x: u, z: v }
    }
    const at = -travel - land / 2
    const lane = sign * hand * w * 0.25
    const entry = pt(-lane, 0.714)
    const middle = sign === shortFlight?.sign ? shortFlight : null
    const extra = sign === longFlight?.sign ? longFlight : null
    // A level approach can use part of the lane before a short descent.
    const treads = sign === 1 ? travel : (middle?.length ?? extra?.back ?? travel)
    g.model.stairs.push({
      ...entry,
      room: g.room.id,
      terminal,
      lastOnLanding: sign === 1 && lastOnLanding,
      sign,
      to: dest.id,
      label: dest.label,
      heading: g.a + Math.PI,
      w,
      travel,
      land,
      steps: sign === 1 ? steps : (middle?.count ?? extra?.second ?? backSteps),
      base: pt(0, 0),
      treads,
      start: pt(-lane, treads - travel),
      foot: pt(-lane, -0.173),
      turn: pt(-lane, at),
      middle: pt(0, at),
      far: pt(lane, at),
      ...(middle
        ? {
            middleRun: { ...middle, hand, rise: dest.rise },
            via: [pt(lane, middle.otherLand / 2), pt(-lane, middle.otherLand / 2)],
            leave: pt(-lane, -travel - 0.685),
          }
        : { leave: pt(lane, 0.748 - (extra ? sign * extra.lead : 0)) }),
      crossed(p, previous) {
        const u = Math.cos(g.a),
          v = Math.sin(g.a)
        const x = (t) => (t.x - q.x) * u - (t.z - q.z) * v
        const z = (p.x - g.x) * v + (p.z - g.z) * u
        const ascending = sign > 0
        return (
          z < -travel &&
          z >= -reach &&
          Math.abs(x(p)) <= w / 2 &&
          outgoing(x(previous)) === ascending &&
          outgoing(x(p)) !== ascending
        )
      },
    })
  }
}
