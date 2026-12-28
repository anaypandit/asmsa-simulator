// Match identifiable details from indoor views against the public photographs
// linked in docs/VIEWPOINTS.md. The targets are pixels in the original
// aspect ratios at the widths below. These mark correspondences used to
// build the rooms, not independent measurements. No photos are required.
import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3 } from 'three'
import { indoorViews, photoPlace } from '../src/interior/viewpoints.js'
import { cornerPrints } from '../src/interior/selig-suites.js'
import { landingMarks } from './landing-landmarks.js'
import { lifeMarks, chemistryMarks } from './lab-landmarks.js'
import { setViewpoint } from '../src/viewpoints.js'

function observe(code, width, mark) {
  const shot = indoorViews.find((q) => q.code === code)
  const { model, nav, room } = photoPlace(shot)
  const camera = new PerspectiveCamera(60, 1, 0.02, 200)
  setViewpoint(camera, shot)
  camera.updateMatrixWorld()
  const [w, h] = shot.lens
  const pieces = model.pieces.filter((p) => p.room === room.id)
  const select = (match) => {
    const result = pieces.filter(match)
    assert.equal(result.length, 1, code + ' ' + String(match))
    return result[0]
  }
  const deviations = []
  function project({ x, y, z }) {
    const pt = new Vector3(x, y, z).project(camera)
    assert.ok(pt.z > 0 && pt.z < 1)
    return [(1 + pt.x) * 0.5 * width, ((1 - pt.y) * 0.5 * h * width) / w]
  }
  function record(name, [x, y], u, v) {
    const dx = ((x - u) * w) / width
    const dy = ((y - v) * w) / width
    const error = Math.hypot(dx, dy)
    assert.ok(Number.isFinite(error))
    if (process.argv.includes('--details'))
      console.log(name.padEnd(28), dx.toFixed(1), dy.toFixed(1), error.toFixed(1))
    deviations.push(error)
  }
  const at = (name, p, u, v) => record(name, project(p), u, v)
  // A rail disappearing behind someone in a photo has no visible end
  // to mark. Measure across its visible edge, without extrapolating it.
  function trace(name, path, marks) {
    const xy = path.map(project)
    for (const [u, v] of marks) {
      let nearest,
        distance = Infinity
      for (let i = 1; i < xy.length; i++) {
        const [x, y] = xy[i - 1],
          dx = xy[i][0] - x,
          dy = xy[i][1] - y
        const t = Math.min(1, Math.max(0, ((u - x) * dx + (v - y) * dy) / (dx * dx + dy * dy)))
        const q = [x + t * dx, y + t * dy]
        const e = Math.hypot(u - q[0], v - q[1])
        if (e < distance) {
          nearest = q
          distance = e
        }
      }
      record(name, nearest, u, v)
    }
  }
  mark({ model, room, nav, at, trace, select, pieces })
  deviations.sort((a, b) => a - b)
  const n = deviations.length
  const median = (deviations[Math.floor(n / 2)] + deviations[Math.floor((n - 1) / 2)]) / 2
  console.log(
    code,
    n +
      ' marks at ' +
      w +
      ' px, median ' +
      median.toFixed(2) +
      ' px (' +
      ((median * 100) / w).toFixed(2) +
      '% of width), max ' +
      deviations.at(-1).toFixed(2) +
      ' px',
  )
}

observe('life', 2048, lifeMarks)
observe('elements', 2048, chemistryMarks)
observe('landing', 2048, landingMarks)

observe('morris', 796, ({ model, room, pieces, select, at }) => {
  const slots = model.windows.filter((q) => q.room === room.id && q.x < -15).sort((a, b) => b.z - a.z)
  assert.equal(slots.length, 3)
  for (const [i, [left, right, head, rail]] of [
    [235, 273, 96, 123],
    [400, 440, 94, 122],
    [562, 601, 98, 125],
  ].entries()) {
    const { x, z, head: y, w } = slots[i]
    at('Slot ' + (i + 1) + ' upper left', { x, y, z: z + w / 2 }, left, head)
    at('Slot ' + (i + 1) + ' upper right', { x, y, z: z - w / 2 }, right, head)
    at(
      'Slot ' + (i + 1) + ' middle rail',
      select(
        (p) => Math.abs(p.z - z) < 0.01 && p.x < -15.8 && p.y > 2 && p.y < 3 && p.h < 0.05 && p.w > 0.8,
      ),
      (left + right) / 2,
      rail,
    )
  }
  at('Visible sill', { ...slots[2], y: slots[2].base }, 574, 170)
  const lights = pieces
    .filter((q) => q.x < -13 && q.mat.startsWith('glow') && q.w > 0.4)
    .sort((a, b) => b.z - a.z)
  assert.equal(lights.length, 3)
  for (const [i, [x, y]] of [
    [243, 26],
    [409, 23],
    [580, 24],
  ].entries())
    at('Troffer ' + (i + 1), lights[i], x, y)
  const rear = model.windows.find((q) => q.room === room.id && q.z > 17 && q.x < -10)
  at('High window right head', { x: rear.x - rear.w / 2, y: rear.head, z: rear.z }, 99, 78)
  at('High window right sill', { x: rear.x - rear.w / 2, y: rear.base, z: rear.z }, 102, 112)
})

observe('serving', 900, ({ model, room, nav, select, at, pieces }) => {
  // Each serving counter runs north-south in local floor coordinates.
  const top = (length) =>
    select((q) => Math.abs(q.w - length) < 0.026 && q.h === 0.038 && q.mat.startsWith('brushed'))
  const corner = ({ x, y, z, w, h, d }, s, t) => ({ x: x + (s * d) / 2, y: y + h / 2, z: z + (t * w) / 2 })
  const bar = top(3.17)
  at('Island near left', corner(bar, -1, 1), 226, 487)
  at('Island near right', corner(bar, 1, 1), 487, 425)
  at('Island far left', corner(bar, -1, -1), 87, 361)
  const dishes = top(0.78)
  at('Bowl shelf near right', corner(dishes, 1, 1), 571, 535)
  at('Bowl shelf near left', corner(dishes, -1, 1), 400, 602)
  at('Bowl shelf far left', corner(dishes, -1, -1), 297, 514)
  const shield = select((p) => p.w > 3.1 && p.h === 0.039 && p.d > 0.3)
  at('Guard near left', corner(shield, -1, 1), 332, 303)
  at('Guard near right', corner(shield, 1, 1), 416, 297)
  at('Guard far left', corner(shield, -1, -1), 169, 276)
  // This top has an opening for a full-depth sink. Both outside
  // corners still have to match the two marks on either side of it.
  const hot = pieces
    .filter((q) => q.d === 0.913 && q.h === 0.038 && q.mat.startsWith('brushed'))
    .sort((a, b) => a.z - b.z)
  assert.equal(hot.length, 2)
  const left = corner(hot[0], -1, -1),
    right = corner(hot[1], -1, 1)
  assert.ok(Math.abs(right.z - left.z - 2.846) < 0.001)
  at('Hot counter left', left, 530, 344)
  at('Hot counter right', right, 850, 403)
  const glass = select((p) => p.mat.endsWith('counter') && p.w > 2.5 && p.d > 0.4)
  at('Glass upper left', corner(glass, -1, -1), 555, 302)
  at('Glass upper right', corner(glass, -1, 1), 843, 330)
  const other = top(1.88)
  at('Rear counter left', corner(other, -1, 1), 466, 331)
  at('Rear counter right', corner(other, 1, 1), 512, 324)
  const lip = select((p) => p.w > 2.4 && p.h < 0.06 && p.y > 2.1 && p.y < 2.2 && p.d < 0.05)
  // The marked pixels are along the hood's *bottom* lip.
  const bottom = { ...lip, y: lip.y - lip.h }
  at('Hood left', corner(bottom, -1, -1), 458, 224)
  at('Hood right', corner(bottom, -1, 1), 584, 222)
  const door = nav.doors.find((q) => q.d.from === room.id).d
  at('Door upper left', { x: door.x, y: door.h, z: door.z - door.w / 2 }, 668, 200)
  at('Door upper right', { x: door.x, y: door.h, z: door.z + door.w / 2 }, 765, 197)
  at(
    'Clock',
    model.panels.find((p) => p.key === 'cafe-clock'),
    804,
    211,
  )
})

observe('ensemble', 672, ({ pieces, nav, room, select, at }) => {
  const panes = pieces.filter((p) => p.mat === 'glow #c9d9e1' && p.x > 16).sort((a, b) => a.z - b.z)
  assert.equal(panes.length, 2)
  for (const [i, [left, right, head, u, v]] of [
    [132, 150.3, 65, 143, 84],
    [404.8, 420.8, 70, 412.4, 86.4],
  ].entries()) {
    const { x, y, z, w, h } = panes[i]
    at('Transom ' + (i + 1) + ' upper left', { x, y: y + h / 2, z: z - w / 2 }, left, head)
    at('Transom ' + (i + 1) + ' upper right', { x, y: y + h / 2, z: z + w / 2 }, right, head)
    at('Transom ' + (i + 1) + ' cross rail', { x, y: y - h / 2, z }, u, v)
  }
  const door = nav.doors.find(({ d }) => d.from === room.id && d.to === 'terrace').d
  at('Gallery door upper left', { x: door.x, y: door.h, z: door.z - door.w / 2 }, 170, 94)
  at('Gallery door upper right', { x: door.x, y: door.h, z: door.z + door.w / 2 }, 201, 94.5)
  at(
    'Gallery door sign',
    select((p) => p.mat === 'glow #6cc48a'),
    184.5,
    75,
  )
  const seam = select((p) => p.mat === '#a7a49e')
  at('Jamb at transom height', { ...seam, y: seam.y - seam.h / 2 }, 219, 67)
  // Two opposite ends of the horizontal diameter. Average the two
  // nearest luminous segments on each side of the suspension ring.
  const ring = pieces
    .filter((p) => p.mat === 'glow #fffadf' && p.x > 9 && p.x < 12)
    .sort((a, b) => a.z - b.z)
  assert.equal(ring.length, 36)
  function mid(a, b) {
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2 }
  }
  at('Ring, left', mid(ring[0], ring[1]), 317, 7.5)
  at('Ring, right', mid(ring.at(-2), ring.at(-1)), 382.5, 7.5)
})

observe('cafe', 960, ({ model, pieces, at }) => {
  // Corresponding ends of all nine uprights, including both jambs.
  // The left window edge is partly obscured by the pendant.
  const uprights = model.pieces
    .filter((p) => p.room === 'reading' && p.mat === 'metal #434441' && p.h > 2.4 && p.x < -24)
    .sort((a, b) => a.z - b.z)
  assert.equal(uprights.length, 9)
  const u = [236, 274, 314, 370, 430, 495, 565, 627, 689]
  const top = [166, 161, 153, 144, 133, 121, 108, 97, 86]
  const sill = [286, 283, 279, 273, 267, 261, 254, 249, 243]
  for (const [i, p] of uprights.entries()) {
    at('Bay head ' + (i + 1), { ...p, y: p.y + p.h / 2 - 0.021 }, u[i], top[i])
    at('Bay sill ' + (i + 1), { ...p, y: p.y - p.h / 2 + 0.025 }, u[i], sill[i])
  }
  const beam = pieces
    .filter((p) => p.w > 11 && p.w < 11.2 && p.h === 0.047 && p.y > 3 && p.y < 4)
    .sort((a, b) => a.y - b.y)
  assert.equal(beam.length, 2)
  for (const [i, p] of beam.entries()) {
    at('Beam left ' + (i + 1), { ...p, z: p.z - p.w / 2 }, 202, i ? 302 : 325)
    at('Beam right ' + (i + 1), { ...p, z: p.z + p.w / 2 }, 782, i ? 253 : 289)
  }
  const lamps = pieces.filter((p) => p.mat === 'glow #fff2b1' && p.x > -30).sort((a, b) => a.z - b.z)
  assert.equal(lamps.length, 2)
  at('Left pendant', lamps[0], 248, 183)
  at('Right pendant', lamps[1], 563, 130)
  // These corners were picked from the other side of the same glazed
  // wall. The right edge in particular is interrupted by reflections.
  const doors = model.pieces
    .filter((p) => p.room === 'reading' && p.mat === 'oak #a3623b' && p.z < 0)
    .sort((a, b) => a.x - b.x)
  assert.equal(doors.length, 2)
  for (const [i, p] of doors.entries())
    at(
      'Wood doors from below ' + (i + 1),
      { x: p.x + (i ? 1 : -1) * 0.5 * p.w, y: p.y + 0.5 * p.h, z: p.z + 0.5 * p.d },
      i ? 348 : 288,
      i ? 230 : 201,
    )
})

// The café's opposite view shows the full-height window posts, the
// bottom of the dark canopy and the four hanging globes. The plates
// intersect the uprights, so read their height from the modeled beam.
observe('dining', 990, ({ model, pieces, at }) => {
  const windowBars = pieces.filter((p) => p.x < -38.7 && p.mat === 'metal #88857a' && p.w > 6)
  const head = Math.max(...windowBars.map((p) => p.y))
  const rail = windowBars.find((p) => p.y > 3 && p.y < 3.2).y
  const posts = pieces.filter(
    (p) => p.kind === 'cylinder' && p.w >= 0.238 && p.w < 0.244 && p.h > 6 && p.h < 9,
  )
  const front = posts.filter((p) => p.x < -38.7).sort((a, b) => b.z - a.z)
  assert.equal(front.length, 4)
  for (const [i, [x, high, low]] of [
    [306, 214, 358],
    [433, 192, 355],
    [598, 162, 350],
    [805, 124, 342],
  ].entries()) {
    at('Front post ' + (i + 1) + ' head', { ...front[i], y: head }, x, high)
    at('Front post ' + (i + 1) + ' rail', { ...front[i], y: rail }, x, low)
  }
  for (const [i, [x, z, u, v]] of [
    [-34.642, 1, 211, 343],
    [-30.46, 1, 48, 321],
    [-34.642, -1, 846, 307],
    [-30.46, -1, 939, 217],
  ].entries()) {
    const post = posts.find((p) => Math.abs(p.x - x) < 0.01 && p.z * z > 0)
    assert.ok(post)
    at('Side post ' + (i + 1), { ...post, y: rail }, u, v)
  }
  const lights = pieces
    .filter((p) => p.mat === 'glow #fff2b1' && p.x < -31)
    .sort((a, b) => a.x - b.x || b.z - a.z)
  assert.equal(lights.length, 4)
  for (const [i, [u, v]] of [
    [394, 256],
    [593, 233],
    [289, 201],
    [561, 148],
  ].entries())
    at('Dining pendant ' + (i + 1), lights[i], u, v)
  const beam = model.obstacles.find((q) => q.room === 'cafe' && q.kind === 'soffit')
  for (const [z, u, v] of [
    [-2.113, 0, 120],
    [-3.334, 330, 0],
  ])
    at('Overhang at ' + (u ? 'top' : 'left'), { x: beam.x - beam.d / 2, y: beam.bottom, z }, u, v)
})

// P0685 was taken from the open hall. Use the adjacent lounge's
// actual components, including the recessed return and hanging lights.
observe('lounge', 600, ({ model, at }) => {
  const seats = model.pieces.filter((p) => p.room === 'n1lounge')
  const bars = seats.filter((p) => p.mat === 'metal #9a9a8e')
  const rails = bars.filter((p) => p.h === 0.04 && Math.abs(p.z + 13.55) < 0.02).sort((a, b) => b.x - a.x)
  assert.equal(rails.length, 3)
  for (const [i, row] of rails.entries()) {
    const reveal = seats.find((p) => p.mat === 'metal #b6b1a2')
    const [left, right, height] = [
      [200, 239, 218],
      [255, 319, 176],
      [319, 386, 217],
    ][i]
    at('Crossbar ' + (i + 1) + ' left', { ...row, x: row.x + row.w / 2 }, left, height)
    at(
      'Crossbar ' + (i + 1) + ' right',
      i === 0
        ? { x: reveal.x + reveal.w / 2, y: row.y, z: reveal.z - reveal.d / 2 }
        : { ...row, x: row.x - row.w / 2 },
      right,
      height,
    )
  }
  const corner = bars
    .filter((p) => p.w > 0.84 && Math.abs(p.z + 14.73) < 0.02 && p.y > 1)
    .sort((a, b) => a.y - b.y)
  assert.equal(corner.length, 2)
  for (const [i, p] of corner.entries()) {
    at('Return left ' + i, { ...p, x: p.x + p.w / 2 - 0.0275 }, 434, i === 0 ? 165 : 58)
    at('Return right ' + i, { ...p, x: p.x - p.w / 2 + 0.0275 }, 483, i === 0 ? 165 : 55)
  }
  const lights = seats.filter((p) => p.mat === 'glow #fff1ce').sort((a, b) => b.z - a.z || b.x - a.x)
  assert.equal(lights.length, 9)
  for (const [i, [x, y]] of [
    [233, 102],
    [300, 98],
    [373, 94],
    [190, 64],
    [280, 56],
    [380, 48],
  ].entries()) {
    at('Track light ' + (i + 1), lights[i], x, y)
  }
  const top = seats.find((p) => p.w > 1.587 && p.w < 1.592 && p.h === 0.03)
  for (const [a, b, u, v] of [
    [1, 1, 407, 260],
    [-1, 1, 465, 260],
    [-1, -1, 534, 293],
    [1, -1, 433, 290],
  ]) {
    at(
      'Table ' + a + ' ' + b,
      { x: top.x + (a * top.d) / 2, y: top.y + top.h / 2, z: top.z + (b * top.w) / 2 },
      u,
      v,
    )
  }
  const tv = seats.find((p) => p.mat === 'glaze #17191b')
  for (const [i, [x, y]] of [
    [71, 186],
    [123, 189],
    [71, 225],
    [123, 222],
  ].entries()) {
    at(
      'TV corner ' + (i + 1),
      {
        x: tv.x - tv.d / 2,
        y: tv.y + ((i < 2 ? 1 : -1) * tv.h) / 2,
        z: tv.z + ((i % 2 === 1 ? 1 : -1) * tv.w) / 2,
      },
      x,
      y,
    )
  }
})

// P0496. The architect's 2,250 px version exposes the pairs of
// clamping plates on each stair post. Read the upper and lower bolt
// of each visible row. Only the first section of the office is visible.
observe('lobby', 1040, ({ pieces, select, at }) => {
  const bolts = pieces
    .filter(
      (p) =>
        p.kind === 'cylinder' && p.w === 0.025 && p.mat === 'metal #bbbdb7' && p.z < -1.4 && p.x > -14.048,
    )
    .sort((a, b) => a.x - b.x || a.y - b.y)
  assert.equal(bolts.length, 32)
  for (const [i, [u, high, low]] of [
    [588, 187, 250],
    [536, 234, 305],
    [496, 251, 326],
    [427, 316, 399],
    [369, 343, 432],
    [264, 435, 538],
    [175, 481, 595],
  ].entries()) {
    at('Bolt ' + (i + 1) + ' high', bolts[4 * i + 3], u, high)
    at('Bolt ' + (i + 1) + ' low', bolts[4 * i], u, low)
  }
  const grip = select(
    (p) => p.kind === 'cylinder' && p.w === 0.044 && p.h > 1.4 && p.h < 1.41 && p.z < -1.4,
  )
  at('Landing corner', { ...grip, x: grip.x + grip.h / 2 }, 590, 141)
  at('Landing end', { ...grip, x: grip.x - grip.h / 2 }, 693, 189)
  const turn = select(
    (p) =>
      p.kind === 'ball' && p.w === 0.045 && Math.abs(p.x + 14.048) < 0.004 && Math.abs(p.z + 0.058) < 0.004,
  )
  at('Handrail bend', turn, 451, 180)
  const edge = select((p) => p.mat === 'stone #c3bda9' && p.w > 2)
  at('Stone coping', { x: edge.x - edge.w / 2, y: edge.y + edge.h / 2, z: edge.z - edge.d / 2 }, 754, 583)
  const pane = select((p) => p.mat === 'glass #b5cecf' && p.w > 3)
  at('Bottom of glass', { ...pane, z: pane.z - 0.5 * pane.w, y: 0.186 }, 686, 576)
  const frames = pieces
    .filter((p) => p.mat === 'metal #c6c7bf' && p.w === 0.055 && p.h > 1 && p.z > 5.6)
    .sort((a, b) => b.x - a.x)
  assert.equal(frames.length, 7)
  for (const [i, u] of [70, 134].entries()) {
    const frame = frames[i]
    at('Office jamb ' + (i + 1), { ...frame, y: frame.y + frame.h / 2 }, u, i ? 325 : 319)
  }
})

observe('library', 1040, ({ model, pieces, at }) => {
  const tops = pieces.filter((p) => p.h === 0.044 && p.d === 0.616).sort((a, b) => b.z - a.z || a.x - b.x)
  assert.equal(tops.length, 8)
  // Near faces of the two uprights flanking each visible part of the aisle.
  for (const [i, [left, right, top, foot]] of [
    [431, 598, 493, 699],
    [458, 568, 463, 597],
    [471, 557, 450, 549],
    [481, 545, 442, 519],
  ].entries()) {
    for (const side of [0, 1]) {
      const p = tops[2 * i + side]
      const x = p.x + (side ? -1 : 1) * (p.w - 0.07) * 0.5,
        z = p.z + 0.295
      const id = 'Aisle ' + (i + 1) + (side ? ' right' : ' left')
      at(id + ' top', { x, y: p.y - p.h / 2, z }, side ? right : left, top)
      at(id + ' base', { x, y: 0.006, z }, side ? right : left, foot)
    }
  }
  const lamps = model.pieces
    .filter((p) => p.room === 'gallery' && p.mat === 'glow #fff3bf')
    .sort((a, b) => b.z - a.z)
  assert.equal(lamps.length, 2)
  at('Near pendant', lamps[0], 445, 119)
  at('Far pendant', lamps[1], 487, 303)
  const rails = model.pieces
    .filter((p) => p.room === 'gallery' && p.mat === 'metal #c6c7bf' && Math.abs(p.w - 8.515) < 0.01)
    .sort((a, b) => b.y - a.y)
  assert.equal(rails.length, 2)
  for (const [i, p] of rails.entries())
    at('Clerestory ' + (i ? 'sill' : 'head'), { ...p, z: p.z - p.w / 2 }, 357, i ? 300 : 231)
  const joints = model.pieces
    .filter((p) => p.room === 'gallery' && p.mat === 'metal #c6c7bf' && p.d === 0.209)
    .sort((a, b) => a.z - b.z)
  assert.equal(joints.length, 5)
  for (const [i, [u, v]] of [
    [335, 207],
    [292, 158],
    [224, 79],
  ].entries())
    at('Clerestory bar ' + (i + 1), { ...joints[i], y: rails[0].y }, u, v)
  // Outside corners at the top of the north pair of wood doors.
  const pair = pieces.filter((p) => p.mat === 'oak #a3623b' && p.z < 0).sort((a, b) => a.x - b.x)
  assert.equal(pair.length, 2)
  for (const [i, p] of pair.entries())
    at(
      'Wood doors ' + (i + 1),
      { x: p.x + ((i ? 1 : -1) * p.w) / 2, y: p.y + p.h / 2, z: p.z + p.d / 2 },
      i ? 309 : 185,
      386,
    )
})

// Mike Kemp's Student Union photo. The corners are on the front of
// each bezel, with a small downward tilt shared by the two displays.
observe('union', 840, ({ at, select, pieces }) => {
  for (const [i, marks] of [
    [
      [688, 75],
      [822, 46],
      [682, 224],
      [810, 266],
    ],
    [
      [377, 108],
      [495, 110],
      [377, 174],
      [492, 176],
    ],
  ].entries()) {
    const tv = select((p) => p.mat === 'metal #141519' && (i ? p.x > 12 : p.x < 12))
    for (const [j, [u, v]] of marks.entries()) {
      const dx = ((j % 2 ? 1 : -1) * tv.w) / 2
      const dy = ((j < 2 ? 1 : -1) * tv.h) / 2
      const z = (tv.d / 2) * Math.cos(tv.pitch) + dy * Math.sin(tv.pitch)
      at(
        (i ? 'Far' : 'Side') + ' TV ' + (j + 1),
        {
          x: tv.x + dx * Math.cos(tv.a) + z * Math.sin(tv.a),
          y: tv.y + dy * Math.cos(tv.pitch) - (tv.d / 2) * Math.sin(tv.pitch),
          z: tv.z - dx * Math.sin(tv.a) + z * Math.cos(tv.a),
        },
        u,
        v,
      )
    }
  }
  const lamps = pieces
    .filter((p) => p.mat === 'glow #fffaff' && p.z > 1.5 && p.x > 6.55)
    .sort((a, b) => a.x - b.x || a.z - b.z)
  assert.equal(lamps.length, 5)
  for (const [i, [l, r, h]] of [
    [201, 449, 18],
    [278, 437, 63],
    [455, 610, 63],
    [321, 424, 84],
    [439, 545, 84],
  ].entries()) {
    const p = lamps[i]
    for (const s of [-1, 1])
      at(
        'Lamp ' + (i + 1) + (s < 0 ? ' left' : ' right'),
        { x: p.x, y: p.y - p.h / 2, z: p.z + (s * p.w) / 2 },
        s < 0 ? l : r,
        h,
      )
  }
  const pier = select((p) => p.mat === '#746e69' && p.w > 1.2)
  for (const [i, [s, t, u, v]] of [
    [-1, -1, 659, 344],
    [-1, 1, 681, 344],
    [1, -1, 617, 309],
  ].entries()) {
    at('Pier base ' + (i + 1), { x: pier.x + (s * pier.w) / 2, y: 0, z: pier.z + (t * pier.d) / 2 }, u, v)
  }
  const post = select((p) => p.mat === '#847f77' && p.z > 1 && p.x < 6)
  for (const s of [-1, 1])
    at(
      'Post ' + (s < 0 ? 'front' : 'back'),
      { x: post.x + (s * post.w) / 2, y: 0, z: post.z + post.d / 2 },
      s < 0 ? 69 : 101,
      s < 0 ? 555 : 519,
    )
  const feet = pieces
    .filter((p) => p.h === 0.105 && p.w === 0.069 && p.x > 8.29 && p.x < 8.64)
    .sort((a, b) => a.z - b.z)
  assert.equal(feet.length, 2)
  at('Sofa left foot', { ...feet[0], y: 0 }, 318, 335)
  at('Sofa right foot', { ...feet[1], y: 0 }, 554, 336)
  const backs = pieces.filter((p) => p.h === 0.769 && p.x < 6).sort((a, b) => a.z - b.z)
  assert.equal(backs.length, 2)
  for (const [i, p] of backs.entries())
    at(
      'Armchair ' + (i + 1),
      { x: p.x + (p.h / 2) * Math.sin(p.pitch), y: p.y + (p.h / 2) * Math.cos(p.pitch), z: p.z },
      i ? 660 : 358,
      i ? 347 : 350,
    )
})

// East Harding's view along Selig Hall. Read the door surround right
// off the shell and the repeated details from both sides of the landing.
observe('selig', 840, ({ model, at, select }) => {
  const all = model.pieces.filter((p) => !p.layer)
  const headers = all.filter(
    (p) => p.mat === 'plaster #e8e8e7' && p.h === 0.06 && p.x > 12 && Math.abs(p.z) < 0.96,
  )
  assert.equal(headers.length, 2)
  for (const head of headers) {
    const right = head.z < 0
    const z = head.z + ((right ? 1 : -1) * head.d) / 2
    for (const [s, u, v] of right
      ? [
          [1, 774, 48],
          [-1, 646, 120],
        ]
      : [
          [1, 218, 122],
          [-1, 286, 154],
        ]) {
      at(
        (right ? 'Right' : 'Left') + (s > 0 ? ' near' : ' far') + ' head',
        { x: head.x + (s * head.w) / 2, y: head.y + head.h / 2, z },
        u,
        v,
      )
    }
    if (!right) {
      const jamb = all.find(
        (p) =>
          p.room === head.room &&
          p.mat === head.mat &&
          p.h > 2 &&
          p.x < head.x &&
          p.d === head.d &&
          Math.abs(p.z) < 0.96,
      )
      at('Left foot', { x: jamb.x - jamb.w / 2, y: jamb.y - jamb.h / 2, z: jamb.z - jamb.d / 2 }, 286, 530)
    }
  }
  const posts = all
    .filter((p) => p.mat === 'plaster #f1f0ec' && p.room === 'hall-2' && p.x > 7 && p.d < 0.18)
    .sort((a, b) => b.x - a.x || a.z - b.z)
  assert.equal(posts.length, 4)
  for (const [j, [u, v, l, b]] of [
    [569, 149, 562, 488],
    [306, 149, 310, 485],
    [513, 192, 511, 386],
    [364, 192, 366, 385],
  ].entries()) {
    const p = posts[j]
    const x = p.x + p.w / 2,
      z = p.z + (Math.sign(p.z) * p.d) / 2
    at('Return ' + (j + 1) + ' head', { x, y: p.y + p.h / 2, z }, u, v)
    at('Return ' + (j + 1) + ' base', { x, y: p.y - p.h / 2, z }, l, b)
  }
  const lamps = all.filter((p) => p.mat === 'glow #fffcfb' && p.x > 5).sort((a, b) => b.x - a.x)
  assert.equal(lamps.length, 4)
  for (const [i, points] of [
    [369, 505, 85, 381, 492, 114],
    [403, 473, 164, 408, 468, 173],
    [415, 463, 191, 417, 461, 197],
    [420, 458, 205, 421, 456, 209],
  ].entries()) {
    const lamp = lamps[i]
    for (let j = 0; j < 4; j++) {
      const base = j < 2 ? 0 : 3
      at(
        'Panel ' + (i + 1) + ' corner ' + (j + 1),
        {
          x: lamp.x + ((j < 2 ? 1 : -1) * lamp.w) / 2,
          y: lamp.y - lamp.h / 2,
          z: lamp.z + ((j % 2 ? -1 : 1) * lamp.d) / 2,
        },
        points[base + (j % 2)],
        points[base + 2],
      )
    }
  }
  const sign = model.panels.find(
    (p) => !p.layer && p.key === 'selig-lit-exit' && p.x > 14 && p.a === Math.PI / 2,
  )
  for (const [j, [u, v]] of [
    [378, 4],
    [493, 2],
    [379, 78],
    [491, 78],
  ].entries()) {
    at(
      'Exit sign ' + (j + 1),
      {
        x: sign.x,
        y: sign.y + ((j < 2 ? 1 : -1) * sign.h) / 2,
        z: sign.z + ((j % 2 ? -1 : 1) * sign.w) / 2,
      },
      u,
      v,
    )
  }
  const level = select((p) => p.mat === '#303031' && p.a === Math.PI / 2)
  at('Floor number plaque', { ...level, x: level.x + level.d / 2 }, 119, 291)
  const left = select((p) => p.mat === '#504f52' && p.z > 0)
  const right = select((p) => p.mat === '#504f52' && p.z < 0)
  at('Left plaque', { ...left, z: left.z - left.d / 2 }, 290, 273)
  at('Right plaque', { ...right, z: right.z + right.d / 2 }, 795, 314)
  const door = all.find((p) => p.mat === 'metal #535b64' && p.room === 'hall-2')
  for (const [s, v] of [
    [1, 240],
    [-1, 282],
  ])
    at(
      'West door ' + (s > 0 ? 'head' : 'foot'),
      { x: door.x + door.d / 2, y: door.y + (s * door.h) / 2, z: door.z },
      440,
      v,
    )
})

// Selig Hall photograph published by ASMSA. Use the jambs, sill ends,
// corners of the furniture and small objects identifiable in the foreground.
observe('suite', 840, ({ model, room, pieces, select, at }) => {
  for (const q of pieces.filter((p) => p.mat === 'stone #b6a686')) {
    if (q.a === 0) at('Rear ledge left', { x: q.x - q.w / 2, y: q.y - q.h / 2, z: q.z + q.d / 2 }, 4, 291)
    else {
      at('Side ledge left', { x: q.x - q.d / 2, y: q.y + q.h / 2, z: q.z - q.w / 2 }, 500, 259)
      at('Side ledge right', { x: q.x - q.d / 2, y: q.y - q.h / 2, z: q.z + q.w / 2 }, 640, 290)
    }
  }
  const rail = select((p) => p.mat === 'metal #393637' && p.a < 0 && p.h === 0.109)
  at('Side shade', { x: rail.x - rail.d / 2, y: rail.y - rail.h / 2, z: rail.z - rail.w / 2 }, 510, 33)
  const rear = select((p) => p.mat === 'metal #393637' && p.a === 0 && p.h === 0.109)
  at('Rear shade', { x: rear.x + rear.w / 2, y: rear.y - rear.h / 2, z: rear.z + rear.d / 2 }, 239, 11)
  const led = pieces.filter((p) => p.mat === 'glow #bbfffb')
  at('Light strip, first turn', led[3], 264, 18)
  at('Light strip, last bulb', led.at(-1), 642, 273)
  const cable = select((p) => p.mat === '#f0ede6' && p.w === 0.122)
  at('High wall plate', cable, 378, 13)
  const controls = model.panels.find((p) => p.room === room.id && p.key === 'selig-art-study')
  const targets = [
    [270, 48],
    [352, 60],
    [396, 67],
    [435, 72],
    [366, 113],
    [277, 169],
    [314, 170],
  ]
  assert.equal(cornerPrints.length, targets.length)
  for (const [i, [x, y]] of cornerPrints.entries())
    at(
      'Wall print ' + (i + 1),
      { x: controls.x + (x - 0.5) * controls.w, y: controls.y + (0.5 - y) * controls.h, z: controls.z },
      ...targets[i],
    )
  const posts = pieces.filter((p) => p.w === 0.053 && p.h === 0.966)
  assert.equal(posts.length, 4)
  for (const [name, right, front, u, v] of [
    ['Left rear', false, false, 137, 274],
    ['Left front', false, true, 156, 306],
    ['Right front', true, true, 542, 267],
  ]) {
    const q = posts.find((t) => t.x > 15 === right && t.z > -4 === front)
    at(name + ' bedpost', { ...q, y: q.y + q.h / 2 }, u, v)
  }
  const cabinet = select((p) => p.w === 0.781 && p.x > 15)
  for (const [s, u, v] of [
    [-1, 353, 457],
    [1, 477, 424],
  ]) {
    at(
      'Chest ' + (s < 0 ? 'left' : 'right'),
      { x: cabinet.x + (s * cabinet.w) / 2, y: cabinet.y - cabinet.h / 2, z: cabinet.z + cabinet.d / 2 },
      u,
      v,
    )
  }
  const guitar = select((p) => p.h === 0.146 && p.w === 0.076)
  at('Guitar head', { ...guitar, y: guitar.y + guitar.h / 2 }, 563, 265)
  at(
    'Sound hole',
    select((p) => p.w === 0.092 && p.h === 0.005 && p.mat === '#211a19'),
    553,
    365,
  )
  at(
    'Guitar bridge',
    select((p) => p.w === 0.158 && p.h === 0.022),
    551,
    394,
  )
  const trim = select((p) => p.mat === 'metal #211e1f' && p.h === 0.043)
  for (const [s, u, v] of [
    [-1, 608, 331],
    [1, 719, 359],
  ])
    at(
      'Refrigerator top ' + s,
      { x: trim.x - trim.d / 2, y: trim.y + trim.h / 2, z: trim.z + (s * trim.w) / 2 },
      u,
      v,
    )
  const door = select((p) => p.mat === 'metal #211e1f' && p.h === 0.776)
  at(
    'Refrigerator foot',
    { x: door.x - door.d / 2, y: door.y - door.h / 2, z: door.z - door.w / 2 },
    593,
    507,
  )
  at(
    'Landscape',
    model.panels.find((p) => p.key === 'selig-mountain'),
    625,
    396,
  )
})

// ASMSA twin-room photograph. The room assignment, bed pair and
// items hidden behind the seated student are illustrations.
observe('twin', 900, ({ model, room, pieces, select, at }) => {
  const { x, z, w, head } = model.windows.find((p) => p.room === room.id)
  const wall = select((p) => p.z === z && p.x < x && p.w > 2 && p.h === room.height)
  at('Plaster return', { x: wall.x - wall.w / 2 + wall.d / 2, y: wall.h, z: z + wall.d / 2 }, 162, 90)
  for (const [side, u] of [
    [-1, 610],
    [1, 861],
  ])
    at('Window head ' + side, { x: x + (side * w) / 2, y: head, z: z + wall.d / 2 }, u, 118)
  const cross = select((p) => p.h === 0.04 && p.y > 1.8 && p.z < z + 0.02 && p.w > 0.78 && p.w < 1)
  at('Sash meeting rail', { x: cross.x, y: cross.y, z: cross.z + cross.d / 2 }, 704, 242)
  for (const [top, left, y, right, v] of [
    [true, 181, 111, 441, 120],
    [false, null, null, 442, 283],
  ]) {
    const r = select((p) => p.mat === 'oak #65371f' && p.y > 2 === top)
    if (top) at('Poster rail left', { x: r.x - r.w / 2, y: r.y, z: r.z + r.d / 2 }, left, y)
    at(top ? 'Poster rail right' : 'Poster base', { x: r.x + r.w / 2, y: r.y, z: r.z + r.d / 2 }, right, v)
  }
  const atlas = model.panels.find((p) => p.key === 'double-atlas')
  for (const [s, u, v] of [
    [1, 106, 93],
    [-1, 101, 343],
  ])
    at('Atlas ' + s, { x: atlas.x, y: atlas.y + (atlas.h * s) / 2, z: atlas.z - atlas.w / 2 }, u, v)
  const rack = pieces.filter((p) => p.w === 0.742 && p.h === 0.022).sort((a, b) => b.y - a.y)
  assert.equal(rack.length, 5)
  for (const [i, [left, y, right, v]] of [
    [452, 267, 649, 264],
    [455, 371, 650, 363],
    [null, null, 651, 472],
    [null, null, 653, 574],
  ].entries()) {
    const r = rack[i]
    const edge = (s) => ({ x: r.x + (s * r.w) / 2, y: r.y + r.h / 2, z: r.z + r.d / 2 })
    if (left) at('Rack left ' + i, edge(-1), left, y)
    at('Rack right ' + i, edge(1), right, v)
  }
  const posts = pieces
    .filter((p) => p.mat === 'metal #2a2926' && p.h > 1.89 && p.x < rack[0].x)
    .sort((a, b) => a.z - b.z)
  for (const [i, [u, v]] of [
    [444, 230],
    [452, 225],
  ].entries()) {
    const p = posts[i]
    at('Upright ' + i, { x: p.x, y: p.h, z: p.z }, u, v)
  }
  const tray = select((p) => p.mat === 'oak #ca914f' && p.w === 0.306)
  for (const [s, u] of [
    [-1, 511],
    [1, 589],
  ])
    at(
      'Tray ' + s,
      { x: tray.x + (tray.w * s) / 2, y: tray.y + tray.h / 2, z: tray.z + tray.d / 2 },
      u,
      242,
    )
  const flask = select((p) => p.mat === '#abb950' && p.h === 0.031)
  at('Flask cap', { ...flask, y: flask.y + flask.h / 2 }, 469, 309)
  const mirror = select((p) => p.mat === 'metal #b89054' && p.w === 0.18 && p.h === 0.019)
  at('Mirror', mirror, 597, 400)
  const shade = select((p) => p.kind === 'shadeCone' && p.w === 0.144 && p.x < rack[0].x)
  at('Clamp light', shade, 415, 250)
  const board = select((p) => p.mat === 'oak #372b23' && p.w === 0.56)
  for (const [s, u, v] of [
    [-1, 706, 268],
    [1, 826, 267],
  ]) {
    const h = board.h / 2,
      d = board.d / 2,
      t = board.pitch
    at(
      'Corkboard ' + s,
      {
        x: board.x + (s * board.w) / 2,
        y: board.y + h * Math.cos(t) - d * Math.sin(t),
        z: board.z + h * Math.sin(t) + d * Math.cos(t),
      },
      u,
      v,
    )
  }
  const desk = select((p) => p.w === 1.24 && p.h === 0.044 && p.z < 13)
  at('Desk corner', { x: desk.x - desk.w / 2, y: desk.y + desk.h / 2, z: desk.z + desk.d / 2 }, 670, 514)
  const lamp = select((p) => p.mat === 'metal #bebeb1' && p.w === 0.209)
  at('Desk lamp', lamp, 811, 405)
  const joint = select((p) => p.w === 0.031 && p.h === 0.023 && p.z < 13)
  at('Lamp pivot', joint, 870, 391)
})
