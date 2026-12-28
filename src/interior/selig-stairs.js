import { mounted } from './mounts.js'
import { residentialHall } from './selig-upper.js'
import { frame, clamp, sequence, half } from './model.js'
import { returnStair } from './stairs.js'
import { landingGlass } from '../selig-glazing.js'

const plaster = 'plaster #e9e5de',
  nosing = 'metal #797673',
  rail = 'metal #575757'
const tread = 'stone #b9b4ab',
  riser = 'stone #a29e96'

// The height sampler assigns the exact centreline to the right lane.
// Exchange levels on reaching that line uphill and on leaving it
// downhill. This also covers a manual step ending exactly on the turn.
function turnCrossing(x, z0, z1, width, sign) {
  return (p, previous) => {
    if (p.z < z0 || p.z > z1 || Math.abs(p.x - x) > width / 2) return false
    return sign > 0 ? previous.x < x && p.x >= x : previous.x >= x && p.x < x
  }
}

// The porch opens half a storey under the first landing. Its lower
// flight terminates at the garden door. The upper pair of flights use
// a shorter turning platform, with a clear recess for the doorway below.
// The external brick bay is wider than the internal stair on the
// school drawing. Leave the outside piers on the exterior wall.
export const cedarHalf = 1.329
const cedar = { w: 2.445, land: 0.951, travel: 2.16, steps: 9 }
export function cedarStair(f, w, d, H) {
  const g = frame(f.model, 0, -1.979, 0, 0, f.room)
  if (!f.room.down) garden(g, H)
  else {
    returnStair(g, {
      ...cedar,
      closed: true,
      panel: 'uprights',
      metal: rail,
      tread,
    })
    // The bay projects farther out than the stair landing above the
    // garden door. Finish the recess as a sill behind the guard. Don't
    // offer a route onto the isolated strip at the rear of the slab.
    const reach = cedar.travel + cedar.land
    const back = g.z - f.room.z0 - 0.105
    const recess = g.at(0, -(back + reach) / 2)
    recess.box(0, 0.389, 0, w - 0.166, 0.779, back - reach, plaster)
    recess.box(0, 0.795, 0, w - 0.146, 0.036, back - reach + 0.036, tread)
    recess.block(0, 0, w - 0.146, back - reach, 0.813, 0, 0, 'rail')
  }
  fixture(g.at(0, 0.49), H, 1.092)
  plaque(g.at(-w / 2 + 0.093, 0.538, half))
  // Aim down through the return on the top floor, where there is no
  // ascending flight to show above the turn.
  if (!f.room.up) g.target(0.819, 0.511, Math.PI + 0.286, 0.451)
  else if (f.room.down) g.target(0.823, 0.516, Math.PI + 0.591, 0.318)
  else g.target(-0.401, 0.63, Math.PI + 0.249, 0.201)
}

function garden(g, H) {
  const { room, model } = g
  const { up } = room
  const { w, land, travel, steps } = cedar,
    reach = travel + land
  const depth = g.z - room.z0,
    front = room.z1 - g.z
  const doorway = model.openings.find((o) => o.id === 'cedar' && o.external)
  const drop = -doorway.threshold
  const door = g.at(doorway.x - g.x, -depth)
  // Keep the exit interaction on the mat, out of reach from the turn above.
  const outside = model.actions.find((a) => a.kind === 'exit' && a.to === 'cedar')
  if (outside) outside.z = door.z + 0.387
  const bay = room.w * 0.5
  // The cut slab leaves both lanes open at the hall. One rises to the
  // second floor and the other descends to the garden threshold.
  function slab(y, h, back, mat) {
    g.box(0, y - h * 0.5, front * 0.5, room.w, h, front, mat)
    for (const s of [-1, 1])
      g.box(s * (bay + w / 2) * 0.5, y - h * 0.5, -back * 0.5, bay - w / 2, h, back, mat)
    if (back < depth) g.box(0, y - h * 0.5, -(depth + back) / 2, room.w, h, depth - back, mat)
  }
  slab(0, 0.084, depth, model.floor.finish)
  slab(up.rise - 0.084, up.rise - H - 0.084, reach, 'tile #e8e7e2')
  for (const s of [-1, 1])
    g.box(s * bay, (H + up.rise) * 0.5, (front - depth) * 0.5, 0.144, up.rise - H, room.d, plaster)
  for (const z of [-depth, front]) g.box(0, (H + up.rise) * 0.5, z, room.w, up.rise - H, 0.144, plaster)
  flights(g, split(up, false), { axis: 0, span: w, foot: 0, turn: -travel, travel, landing: land, dir: -1 })
  // A narrow spandrel separates the entrance from the two-pane window.
  const sill = 208.426 - model.floor.base,
    head = doorway.h - drop
  door.box(0, (sill + head) * 0.5, 0.031, doorway.w, sill - head, 0.118, plaster)
  door.box(0, sill - 0.027, 0.097, 1.607, 0.054, 0.162, 'stone #c7c0b0')
  for (const s of [-1, 1]) {
    const jamb = doorway.x - g.x + (s * doorway.w) / 2
    // Carry the side walls and both reveals to the lower sill.
    g.box((s * (w / 2 + bay)) / 2, -drop / 2, -depth / 2, bay - w / 2, drop, depth, plaster)
    g.box((s * bay + jamb) / 2, -drop / 2, -depth, bay - s * jamb, drop, 0.206, plaster)
    g.box((s * bay + jamb) / 2, 0.061 - drop, -depth + 0.111, bay - s * jamb, 0.122, 0.018, nosing)
    door.box(s * 0.831, (sill + H) * 0.5, 0.079, 0.137, H - sill, 0.096, plaster)
    door.box(s * 0.748, (sill + H - 0.14) * 0.5, 0.083, 0.036, H - 0.14 - sill, 0.054, rail)
  }
  model.windows.push({
    x: door.x,
    z: door.z,
    a: door.a,
    w: 1.525,
    base: sill,
    head: H - 0.14,
    room: room.id,
  })
  // The intermediate platform overhangs the return from the garden.
  // A low metal return separates this flight from the stair soffit.
  const wall = w / 2 - 0.803,
    lane = w / 4,
    run = travel / steps,
    dy = drop / steps
  const span = w / 2 - 0.085
  for (let i = 0; i < steps; i++) {
    const z = -(i + 0.5) * run,
      y = -dy * i,
      edge = z - run * 0.5 + 0.019
    g.box(lane, y - 0.028, z, span, 0.056, run + 0.004, tread)
    g.box(lane, y - (dy + 0.053) * 0.5, edge + 0.012, span, dy, 0.035, riser)
    g.box(lane, y - 0.014, edge, span, 0.028, 0.044, nosing)
    g.box(lane, y + 0.002, edge + 0.048, span, 0.004, 0.015, '#676664')
  }
  const rise = up.rise / 2,
    base = (rise - drop) / 2
  g.box(0, -drop - 0.077, -(depth + travel) / 2, room.w, 0.154, depth - travel, tread)
  g.box((wall - bay) / 2, base - 0.085, -travel + 0.038, bay + wall, rise + drop - 0.17, 0.087, plaster)
  g.box((wall - bay) / 2, 0.064 - drop, -travel - 0.01, bay + wall, 0.128, 0.025, nosing)
  sequence(-w / 2 + 0.109, w / 2 - 0.109, 20, (x, i) => {
    g.cyl(x, rise + 0.479, -reach + 0.052, i % 4 === 0 ? 0.035 : 0.017, 0.965, rail)
  })
  g.box((wall - bay) / 2, 0.113 - drop, -reach + 0.038, bay + wall - 0.018, 0.042, 0.035, nosing)
  balusters(g.at(wall - 0.025, -reach + 0.038, -half), wall + w / 2 - 0.116, -drop, -drop, 19)
  balusters(g.at(wall - 0.025, -reach + 0.038), land - 0.04, -drop, -drop, 10)
  g.box(0, -drop * 0.5, -travel * 0.5, 0.082, drop, travel, riser)
  g.poly(
    [
      [0.039, -drop, 0],
      [0.039, -drop, -travel],
      [0.039, rise - 0.067, -travel],
      [0.039, -0.064, 0],
    ],
    plaster,
  )
  const sign = g.at(-0.227, -travel - 0.03, Math.PI)
  sign.box(0, 1.544 - drop, 0, 0.786, 0.198, 0.027, '#334855')
  sign.label(0, 1.544 - drop, 0.017, 0.722, 0.163, '←  Selig Hall', null, '#fdfcf2')
  const handle = w * 0.5 - 0.125
  g.rod([handle, 0.903, 0], [handle, 0.903 - drop, -travel], 0.042, rail)
  g.rod([handle, 0.903 - drop, -travel], [handle, 0.903 - drop, -depth + 0.241], 0.042, rail)
  for (const t of [0.063, 0.51, 0.952]) {
    const y = 0.903 - drop * t
    g.rod([handle, y, -travel * t], [bay - 0.041, y - 0.07, -travel * t], 0.023, nosing)
  }
  balusters(g.at(0.058, 0), 0.039 - travel, 0.036, 0.063 - drop, 11)
  fixture(g.at(0.561, -(depth + reach) * 0.5), H, 0.837)
  door.box(0.04, 0.008 - drop, 0.522, 1.821, 0.016, 0.773, 'rubber #4c4843')
  // Use the last short length of the bay for the full-width entry mat.
  // The newel is set back far enough to allow the change of level on
  // the upper platform even with the longest frame at sprint speed.
  const bar = (x, z, b, d, h = rise + 1.19) => g.block(x, z, b, d, h, 0, -drop, 'rail')
  for (const s of [-1, 1]) bar(s * (w / 2 - 0.055), -depth * 0.5, 0.087, depth)
  // Match the reachable edge of the upper return exactly. A diagonal
  // approach to the turn should stay clear when the level changes.
  bar(0, -travel * 0.5, 0.135, travel + 0.044)
  bar((wall - bay) / 2, -reach + 0.052, bay + wall, 0.101, 0.971 - drop)
  bar(wall - 0.025, -(reach + travel) * 0.5, 0.049, land, 0.971 - drop)
  bar(wall * 0.5, -travel, wall, 0.044, 0.971 - drop)
  model.rises.push({
    x: g.x,
    z: g.z - depth * 0.5,
    a: 0,
    w,
    d: depth,
    recess: true,
    shaft: true,
    sample(x, z) {
      const t = depth * 0.5 - z
      if (t >= reach) return -drop
      return x < 0
        ? (rise * clamp(Math.ceil(t / run), 0, steps)) / steps
        : -dy * clamp(Math.floor(t / run), 0, steps)
    },
  })
  const p = (x, z) => ({ x: g.x + x, z: g.z + z }),
    at = -travel - land / 2
  model.stairs.push({
    ...p(-lane, 0.714),
    room: room.id,
    sign: 1,
    to: up.id,
    label: up.label,
    heading: Math.PI,
    w,
    travel,
    land,
    steps,
    base: p(0, 0),
    start: p(-lane, 0),
    foot: p(-lane, -0.173),
    turn: p(-lane, at),
    middle: p(0, at),
    far: p(lane, at),
    leave: p(lane, 0.748),
    crossed: turnCrossing(g.x, g.z - reach, g.z - travel, w, 1),
  })
}

// The canopy beside the chapel is lower than the lawn entrance. Its
// door sits at a turn of the stair, 1.133 m below the main hall.
// The first two flights therefore have different lengths and rises.
// The stair and split landing repeat through the four plans. A narrower
// pair of flights keeps the upper lawn bedroom clear of the stairwell.
const axis = 15.49,
  span = 2.488,
  foot = 1.098,
  turn = 3.5,
  end = 5.01
const travel = turn - foot,
  depth = end - foot,
  landing = end - turn
function split(dest, low) {
  if (!dest) return null
  const rise = dest.rise
  return {
    rise,
    lower: low ? rise - 1.133 : rise * 0.5,
    upper: low ? 1.133 : rise * 0.5,
    a: low ? 11 : 9,
    b: low ? 7 : 9,
  }
}
function fixture(f, H, width) {
  f.box(0, H - 0.02, 0, width, 0.04, 0.31, nosing)
  f.box(0, H - 0.051, 0, width - 0.042, 0.028, 0.278, 'glow #fff9e7')
  f.light(0, H - 0.124, 0, 2, 0.72)
}
function plaque(q) {
  q = mounted(q, 0.008)
  const level = q.model.floor.label
  q.box(0, 1.449, 0, 0.228, 0.302, 0.016, 'metal #383737')
  q.label(0, 1.493, 0.011, 0.189, 0.173, level, null, '#e6e6de')
  q.label(0, 1.361, 0.011, 0.191, 0.072, 'LEVEL ' + level, null, '#d5d4cb')
}
function cap(g, y, h, mat) {
  const { x0, x1, z0 } = g.room
  const west = g.room.hallBay?.stair ?? x0
  const edge = g.room.hallBay?.lawn ?? foot
  g.box((x0 + x1) / 2, y - h / 2, (z0 + edge) / 2, x1 - x0, h, edge - z0, mat)
  if (foot > edge) g.box((west + x1) / 2, y - h / 2, (edge + foot) / 2, x1 - west, h, foot - edge, mat)
  for (const s of [-1, 1]) {
    const edge = s < 0 ? west : x1,
      x = axis + (s * span) / 2
    g.box((x + edge) / 2, y - h / 2, (foot + end) / 2, Math.abs(x - edge), h, depth, mat)
  }
}
function trim(g, up, H, low) {
  const { x0, x1, z0, z1 } = g.room
  // Stop the wall just beneath the landing. Its top would overlap
  // the terrazzo where the floor above has a longer corridor.
  const h = up.rise - H - 0.004
  cap(g, up.rise - 0.084, up.rise - H - 0.084, 'tile #e8e7e2')
  const west = g.room.hallBay?.stair ?? x0
  const edge = g.room.hallBay?.lawn ?? z1
  for (const [x, a, b] of [
    [x0, z0, edge],
    [x1, z0, z1],
    [west, edge, z1],
  ]) {
    if (b > a) g.box(x, H + h / 2, (a + b) / 2, 0.144, h, b - a, plaster)
  }
  if (west > x0) g.box((west + x0) / 2, H + h / 2, edge, west - x0, h, 0.144, plaster)
  g.box((x0 + x1) / 2, H + h / 2, z0, x1 - x0, h, 0.144, plaster)
  const side = low ? 14.845 : x1
  g.box((west + side) / 2, H + h / 2, end, side - west, h, 0.174, plaster)
  if (!low) return
  // Recess the retaining wall behind the bottom landing and finish
  // each reveal up to the door. The exterior frame belongs to level 1.
  const drop = up.rise - up.lower
  g.box((x0 + side) / 2, up.lower + (H - up.lower) * 0.5, end, side - x0, H - up.lower, 0.174, plaster)
  g.box(16.847, up.rise - drop * 0.5, end, 0.224, drop, 0.174, plaster)
}
function balusters(q, d, y0, y1, n = 10) {
  const y = y0 + 0.918
  q.rod([0, y, 0], [0, y1 + 0.918, d], 0.043, rail)
  q.rod([0, y + 0.018, 0], [0, y1 + 0.936, d], 0.019, nosing)
  sequence(0, 1, n, (u, i) => {
    const base = y0 + (y1 - y0) * u
    q.cyl(0, base + 0.431, d * u, i % 4 === 0 ? 0.038 : 0.018, 0.927, rail)
  })
}
const east = { axis, span, foot, turn, travel, landing, dir: 1 }
function flights(g, up, { axis, span, foot, turn, travel, landing, dir } = east) {
  const w = span / 2 - 0.086
  for (const s of [-1, 1]) {
    const x = axis + s * span * 0.25
    const n = s < 0 ? up.a : up.b,
      height = s < 0 ? up.lower : up.upper
    const step = travel / n,
      dy = height / n
    for (let i = 0; i < n; i++) {
      const z = foot + dir * (i + 0.5) * step,
        y = s < 0 ? (i + 1) * dy : up.rise - i * dy
      const edge = z + dir * s * (step * 0.5 - 0.023)
      g.box(x, y - 0.028, z, w, 0.056, step + 0.005, tread)
      g.box(x, y - dy / 2 - 0.027, edge - dir * s * 0.017, w, dy, 0.044, riser)
      g.box(x, y - 0.016, edge, w, 0.032, 0.053, nosing)
      g.box(x, y + 0.002, edge - dir * s * 0.049, w, 0.004, 0.018, '#676664')
    }
    const from = s < 0 ? 0 : up.rise
    // Closed soffits under the flights remain visible from the floor below.
    g.beam([x, from - 0.097, foot], [x, up.lower - 0.097, turn], w, plaster, 0.174)
    for (const side of [-1, 1]) {
      const at = x + side * (w * 0.5 - 0.015)
      g.beam([at, from - 0.027, foot], [at, up.lower - 0.027, turn], 0.082, nosing, 0.186)
      const upright = g.at(at, foot)
      if (s !== side) balusters(upright, dir * travel, from + 0.063, up.lower + 0.063, n + 1)
      else {
        const q = upright.at(-s * 0.055, 0)
        q.rod([0, from + 0.973, 0], [0, up.lower + 0.973, dir * travel], 0.043, rail)
        for (const t of [0.06, 0.5, 0.94]) {
          const h = from + (up.lower - from) * t
          q.rod([0, h + 0.976, dir * travel * t], [s * 0.19, h + 0.884, dir * travel * t], 0.026, nosing)
        }
      }
    }
  }
  const back = g.at(axis, turn + dir * landing * 0.5)
  const inset = dir < 0 ? 0.052 : 0.198
  back.box(0, up.lower - 0.103, 0, span, 0.153, landing, plaster)
  back.box(0, up.lower - 0.02, 0, span, 0.04, landing, tread)
  for (const s of [-1, 1]) {
    const x = s * (span * 0.5 - 0.109)
    back.rod(
      [x, up.lower + 0.973, -dir * landing * 0.5],
      [x, up.lower + 0.973, dir * (landing * 0.5 - inset)],
      0.043,
      rail,
    )
  }
  if (g.model.floor.id !== 'common')
    back.rod(
      [-span * 0.5 + 0.109, up.lower + 0.973, dir * (landing * 0.5 - inset)],
      [span * 0.5 - 0.109, up.lower + 0.973, dir * (landing * 0.5 - inset)],
      0.043,
      rail,
    )
}
// The drawn door is at the foot of the first flight. The approach and
// the stair belong to the same destination, so give the leaf a real
// sweep without turning it into another portal in the room graph.
export const lowerThreshold = 0.817
function lowerDoor(g, H) {
  const x = axis - span / 4,
    z = lowerThreshold,
    w = 1.01,
    h = 2.268
  const frame = g.at(x, z)
  const trim = 'metal #818486'
  const wall = (a, b) => {
    const pos = (a + b) / 2
    g.box(pos, H / 2, z, b - a, H, 0.141, plaster)
    g.box(pos, 0.048, z - 0.073, b - a, 0.096, 0.015, '#77726a')
    g.block(pos, z, b - a, 0.156, H, 0, 0, 'wall')
    g.model.walls.push({ x: pos, z, w: b - a, d: 0.141, h: H, a: 0, external: false })
  }
  wall(g.room.x0, x - w / 2)
  wall(x + w / 2, g.room.x1)
  frame.box(0, (h + H) / 2, 0, w, H - h, 0.141, plaster)
  frame.block(0, 0, w, 0.156, H, 0, h - 0.0655, 'soffit')
  frame.box(0, h - 0.032, 0, w, 0.067, 0.169, trim)
  for (const s of [-1, 1]) {
    frame.box(s * (w / 2 - 0.029), h / 2, 0, 0.058, h, 0.168, trim)
    frame.box(s * (w / 2 - 0.061), h / 2, 0.015, 0.012, h, 0.08, nosing)
  }
  g.model.innerDoors = [
    {
      x,
      z,
      w,
      h,
      a: 0,
      style: 'frame',
      finish: 'metal #aaa9a6',
      from: g.room.id,
      to: g.room.id,
      side: 1,
      hinge: 1,
    },
  ]
  plaque(g.at(x + 0.829, z - 0.084, Math.PI))
  // The pair at the end of the passage is shown closed in the model.
  // Keep the exterior transition at the separate door in the study bay.
  const plane = g.at(g.room.x1 - 0.111, 0.062, -half)
  for (const s of [-1, 1]) {
    const p = plane.at(s * 0.478, 0)
    p.box(0, 1.046, 0.011, 0.951, 2.091, 0.024, 'metal #a0a0a1')
    p.box(-s * 0.086, 0.995, 0.043, 0.701, 0.074, 0.052, nosing)
    p.box(s * 0.264, 2.019, 0.046, 0.301, 0.069, 0.057, rail)
    p.box(s * 0.478, 1.077, 0.031, 0.052, 2.153, 0.067, 'metal #898884')
  }
  plane.box(0, 2.122, 0.031, 1.943, 0.062, 0.073, 'metal #898884')
}
export function eastStair(f, w, d, H) {
  const g = frame(f.model, 0, 0, 0, 0, f.room)
  const { room, model } = g
  const low = model.floor.id === 'common'
  // The stair glazing straddles the floor lines. Split its lighting as
  // well as its visible surface at the solid band between the two lights.
  const base = model.floor.base
  if (room.id === 'selig-2') {
    const pane = model.windows.find((p) => p.room === room.id && Math.abs(p.x - landingGlass) < 0.01)
    const lowHead = 210.416 - base,
      highSill = 211.68 - base
    g.box(landingGlass, (lowHead + highSill) / 2, 4.969, 1.656, highSill - lowHead, 0.219, plaster)
    g.box(landingGlass, highSill - 0.034, 4.931, 1.711, 0.068, 0.322, tread)
    for (const y of [lowHead - 0.016, highSill + 0.031])
      g.box(landingGlass, y, 5.01, 1.564, 0.058, 0.111, 'metal #393736')
    model.windows.push({ ...pane, base: highSill })
    pane.head = lowHead
  } else if (room.id === 'landing') {
    const transom = 208.23 - base,
      threshold = 205.407 - base + 2.235
    g.box(15.79, (transom + threshold) / 2, 4.988, 1.914, transom - threshold, 0.23, plaster)
    g.box(15.79, transom - 0.031, 4.938, 1.965, 0.061, 0.328, tread)
    model.windows.push({
      x: 15.79,
      z: 5.01,
      a: Math.PI,
      w: 1.89,
      base: transom,
      head: H - 0.14,
      room: room.id,
    })
  }
  const up = split(room.up, low),
    down = split(room.down, room.id === 'landing')
  if (down) cap(g, 0, 0.084, room.floor || model.floor.finish)
  if (up) {
    trim(g, up, H, low)
    flights(g, up)
    // The split-level threshold is modeled on floor 1. Reserve its
    // actual wall line on both sides of the change of level.
    if (low) g.block(axis, end, span, 0.206, up.lower + 2.235, 0, 0, 'wall')
  }
  fixture(g.at(axis, 0.019), H, 1.25)
  if (low) lowerDoor(g, H)
  else if (room.hallBay) residentialHall(f)
  else plaque(g.at(room.x0 + 0.455, -0.947))
  if (!up) fixture(g.at(axis, 4.071), H, 1.25)
  const block = (x, z, W, D) => g.block(x, z, W, D, (up?.rise || 0) + 1.24, 0, -(down?.rise || 0), 'rail')
  block(axis, foot + travel * 0.5, 0.131, travel + 0.012)
  for (const s of [-1, 1]) block(axis + s * (span * 0.5 - 0.044), foot + depth * 0.5, 0.082, depth)
  if (!up || !down) {
    const x = axis + (up ? 1 : -1) * span * 0.25
    block(x, foot + travel * 0.5, span * 0.5 - 0.074, travel)
    balusters(g.at(x, foot, half), span * 0.25 - 0.071, 0, 0, 6)
    balusters(g.at(x, foot, -half), span * 0.25 - 0.071, 0, 0, 6)
    if (!up) {
      // Leave the lower flight open to the roof of the well, continuing
      // the guard along the exposed outer edge of the upper landing.
      g.box(x, -0.054, foot, span * 0.5 + 0.087, 0.108, 0.094, nosing)
      const edge = axis - span / 2 + 0.044
      g.box(edge, -0.043, (foot + end) / 2, 0.147, 0.091, depth, nosing)
      balusters(g.at(edge, foot), depth - 0.043, 0, 0, 15)
      balusters(g.at(axis - 0.071, foot, half), 0.135, 0, 0, 2)
    }
  }
  model.rises.push({
    x: axis,
    z: foot + depth * 0.5,
    w: span,
    d: depth,
    a: 0,
    shaft: true,
    recess: true,
    sample: (x, z) => {
      const t = z + depth * 0.5
      const h = x < 0 ? up?.lower : down?.upper
      if (!h) return 0
      const n = x < 0 ? up.a : down.b
      const i = x < 0 ? Math.ceil((t * n) / travel) : Math.floor((t * n) / travel)
      return ((x < 0 ? 1 : -1) * h * clamp(i, 0, n)) / n
    },
  })
  for (const sign of [-1, 1]) {
    const dest = sign > 0 ? room.up : room.down
    if (!dest) continue
    const from = axis - sign * span * 0.25,
      to = axis + sign * span * 0.25
    const z = turn + landing / 2
    model.stairs.push({
      x: from,
      z: foot - 0.714,
      room: room.id,
      sign,
      to: dest.id,
      label: dest.label,
      heading: 0,
      w: span,
      travel,
      land: landing,
      steps: sign > 0 ? up.a : down.b,
      base: { x: axis, z: foot },
      start: { x: from, z: foot },
      foot: { x: from, z: foot + 0.173 },
      turn: { x: from, z },
      middle: { x: axis, z },
      far: { x: to, z },
      leave: { x: to, z: foot - 0.748 },
      crossed: turnCrossing(axis, turn, end, span, sign),
    })
  }
  if (!up) g.target(16.048, -0.369, -0.219, 0.406)
  else if (low) g.target(14.696, -0.416, 0.098, 0.149)
  else g.target(15.862, -0.36, -0.361, 0.223)
}
