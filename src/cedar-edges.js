import { frame } from './construction.js'
import { treadFinish } from './pavement-finish.js'
import {
  alumniWall,
  alumniBend,
  porchReturn,
  porchFlight,
  porchTreads,
  porchCaps,
  seligBase,
} from './alumni.js'
import { drawCut } from './cut-faces.js'
import { chainLink } from './upper-lot.js'
import { westLip, eastLip, wingDrop, cedarPoles, cedarTreads, flight } from './cedar-lots.js'
import { surface } from './landings.js'
import { cedarRows } from './cedar-lots.js'
import { seligAxis, world } from './layout.js'
import { datum } from './elevation.js'

export function cedarParking(art, stone) {
  const { shape, beam } = art
  const street = { roadCount: eastLip.railStart, streetMaterial: stone, roadColor: '#887865' }
  drawCut(art, westLip, { ...street, wall: '#968873', material: stone })
  drawCut(art, eastLip, { ...street, wall: '#ca9165', material: art.masonry, cap: '#c09874' })
  drawCut(art, alumniWall, { wall: '#96836c', material: stone, cap: '#c2b8a8', edge: '#70645c' })
  for (const cut of [alumniBend, porchReturn]) drawCut(art, cut, { wall: '#b9a182', cap: '#d6cbb6' })
  const { box } = frame(art, seligAxis)
  for (const [a, b, c, d] of porchCaps) {
    box(a, b, c, d, 204.617, 205.989, '#ac9780', stone)
    box(a - 0.012, b + 0.029, c - 0.016, d + 0.016, 205.98, 206.073, '#d6cbb6', treadFinish)
  }
  for (const { from, to, y } of porchTreads) {
    box(from, to, porchFlight.north, porchFlight.south, 204.568, datum + y - 0.048, '#988777', treadFinish)
    box(
      from,
      to + 0.014,
      porchFlight.north,
      porchFlight.south,
      datum + y - 0.048,
      datum + y,
      '#d9cdb7',
      treadFinish,
    )
  }
  // Pale horizontal pad near the base of the west stair. The top
  // surface and the row of returns along its north edge are distinct.
  const { x, z, w, d, y, h } = seligBase
  shape('box', x, y + h * 0.5, z, w, h, d, '#b6aa99')
  shape('box', x, y + h, z, w + 0.056, 0.071, d + 0.06, '#d9d0c3')
  for (let j = 0; j < 6; j++) {
    const t = j / 5,
      X = -8.11 + (8.11 - 3.232) * t,
      Z = -52.14 - 0.422 * t
    beam([X, surface(X, Z) - 0.146, Z], [X, 1.746, Z], 0.062, '#383a35')
  }
  for (const top of [1.192, 1.734]) beam([-8.11, top, -52.14], [-3.232, top, -52.562], 0.064, '#313532')
  drawCut(art, wingDrop, { wall: '#b3aa98', cap: '#c9c1b0' })
  const fence = eastLip.line
    .slice(0, eastLip.railStart + 1)
    .map((p) => [p.x + p.nx * 0.195, p.z + p.nz * 0.195])
  // Heights on the lip are interpolated from the scan. Keep the
  // bottom of each panel on its coping at the two exposed ends.
  chainLink(art, fence, false, 1.233, (x) => {
    const line = eastLip.line
    const i = Math.max(
      1,
      line.findIndex((p) => p.x > x),
    )
    const a = line[i - 1],
      b = line[i]
    return a.high + (b.high - a.high) * Math.max(0, Math.min(1, (x - a.x) / (b.x - a.x))) + 0.05
  })
  for (const [x, z, count, a, pitch, depth, stop, , bay = 0] of cedarRows) {
    if (!stop) continue
    for (let j = 0; j < count; j++) {
      const end = stop * (depth / 2 - 0.55)
      const [u, v] = world(
        { x, z, a },
        (j - (count - 1) / 2) * pitch + Math.sin(bay) * end,
        Math.cos(bay) * end,
      )
      const angle = a + bay
      for (const s of [-1, 1]) {
        const [X, Z] = world({ x: u, z: v, a: angle }, s * 0.438, 0)
        shape('box', X, surface(X, Z) + 0.061, Z, 0.895, 0.229, 0.183, '#8d877b', angle)
      }
    }
  }

  // A narrow steel stair leads from one lot to the next. Use the same
  // treads as the physics, including the open side of the upper landing.
  const f = flight,
    steel = '#394042',
    edge = '#6a7071'
  const middle = (f.left + f.right) * 0.5,
    width = f.right - f.left
  for (const { y, z, end } of cedarTreads) {
    shape('box', middle, y - 0.031, (z + end) * 0.5, width, 0.062, end - z, edge)
    shape('box', middle, y - 0.021, z + 0.01, width + 0.014, 0.048, 0.042, '#b6b2a9')
  }
  for (const x of [f.left + 0.049, f.right - 0.037]) {
    beam([x, f.low - 0.061, f.bottom], [x, f.high - 0.054, f.top], 0.154, steel)
    beam([x, f.high - 0.085, f.top], [x, f.high - 0.085, f.end], 0.147, steel)
    for (const z of [f.end - 0.097, f.top + 0.068]) {
      shape('box', x, (f.low + f.high) / 2, z, 0.109, f.high - f.low + 0.17, 0.112, steel)
    }
  }
  function rail(a, b, n) {
    const at = (t, h) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + h, a[2] + (b[2] - a[2]) * t]
    for (const d of [0.164, 1.014]) beam(at(0, d), at(1, d), d < 1 ? 0.03 : 0.053, steel)
    for (let i = 0; i <= n; i++) {
      const post = i % 8 === 0 || i === n
      beam(at(i / n, post ? -0.058 : 0.16), at(i / n, 1.014), post ? 0.045 : 0.018, steel)
    }
  }
  const a = [f.right, f.low + 0.097, f.bottom],
    b = [f.right, f.high, f.top],
    c = [f.right, f.high, f.end]
  rail(a, b, 32)
  rail(b, c, 12)
  rail(c, [f.left - 0.13, f.high, f.end], 12)
  beam(
    [f.right - 0.111, a[1] + 0.831, f.bottom - 0.145],
    [f.right - 0.111, b[1] + 0.894, f.top + 0.05],
    0.049,
    steel,
    'cyl',
  )
  beam(
    [f.left + 0.126, a[1] + 0.831, f.bottom - 0.145],
    [f.left + 0.126, b[1] + 0.894, f.top + 0.05],
    0.049,
    steel,
    'cyl',
  )
  for (let i = 0; i <= 4; i++) {
    const t = i / 4,
      z = f.bottom - 0.145 + (f.top - f.bottom + 0.195) * t
    const y = a[1] + 0.831 + t * (b[1] - a[1] + 0.063)
    beam([f.left - 0.093, y, z], [f.left + 0.126, y, z], 0.032, steel, 'cyl')
    beam([f.right, y, z], [f.right - 0.111, y, z], 0.032, steel, 'cyl')
  }
  // The street silhouettes include shallowly sagging overhead lines.
  for (let j = 1; j < 4; j++) {
    const [x, z, h] = cedarPoles[j - 1],
      [u, v, y] = cedarPoles[j]
    for (const [lift, side] of [
      [-0.148, -0.931],
      [-0.148, 0.916],
      [-4.37, 0.189],
    ]) {
      const wire = (t) => [
        x + t * (u - x),
        h - datum + t * (y - h) + lift - 4 * t * (1 - t) * 0.738,
        z + t * (v - z) + side,
      ]
      for (let i = 0; i < 10; i++)
        beam(wire(i / 10), wire((i + 1) / 10), lift < -2 ? 0.032 : 0.021, '#43463f')
    }
  }
  // Tall returns along the street. The precise arm hardware is stylized.
  for (const [i, [x, z, h]] of cedarPoles.entries()) {
    const y = surface(x, z),
      top = h - datum
    const arm = (t, k) => [
      x + Math.sin(i === 4 ? 1.46 : 0.051) * t,
      top + k,
      z + Math.cos(i === 4 ? 1.46 : 0.051) * t,
    ]
    shape('trunk', x, (top + y - 0.21) * 0.5, z, 0.371, top - y + 0.223, 0.371, '#775942')
    beam(arm(-1.167, -0.351), arm(1.17, -0.351), 0.121, '#766554')
    for (const u of [-0.973, 0.115, 0.994]) beam(arm(u, -0.303), arm(u, -0.016), 0.093, '#d4d6cf', 'cyl')
    if (i < 4) {
      beam(arm(0, -3.97), arm(-2.92, -3.122), 0.071, '#a7aca7', 'cyl')
      shape('box', ...arm(-3.067, -3.148), 0.418, 0.194, 0.72, '#8d9799')
      shape('box', ...arm(-3.067, -3.244), 0.321, 0.031, 0.41, '#ebe0c2', 0, art.light)
    }
  }
}
