import assert from 'node:assert/strict'
import { Euler, Vector3 } from 'three'

// Residential Living at ASMSA, at 90 percent playback, pictured in
// a 980 × 551 player. Use visible edges for partially obscured details.
// Keep the 2025 marks independent of this sightline through the lobby.
export function commonsMarks({ model, at, trace, select, pieces }) {
  const corner = (p, u, v, z) =>
    new Vector3((u * p.w) / 2, (v * p.h) / 2, (z * p.d) / 2)
      .applyEuler(new Euler(p.pitch || 0, p.a || 0, p.roll || 0, 'YXZ'))
      .add(p)
  const front = model.pieces.filter((p) => p.room === 's1front' && !p.layer)
  const desk = front.find((p) => p.w > 3.6 && p.mat === 'stone #e0d7be')
  trace(
    'Desk lip',
    [-1, 1].map((s) => corner(desk, s, 1, -1)),
    [
      [604, 203],
      [727, 203],
      [829, 204],
    ],
  )
  const ribs = front.filter((p) => p.mat === 'metal #3c3732').sort((a, b) => a.x - b.x)
  assert.equal(ribs.length, 4)
  for (const [i, x] of [832, 747, 674].entries()) {
    const p = ribs[i]
    trace(
      'Counter post ' + (i + 1),
      [-1, 1].map((s) => corner(p, 0, s, -1)),
      [
        [x, 221],
        [x, 265],
      ],
    )
  }
  const counter = select((p) => p.w > 3 && p.y > 1 && p.mat === 'stone #d2c9b7')
  at('Second counter', corner(counter, -1, 1, -1), 216, 207)
  trace(
    'Second ledge',
    [-1, 1].map((s) => corner(counter, s, 1, -1)),
    [
      [92, 207],
      [174, 208],
    ],
  )
  const cart = front.find((p) => p.mat === 'oak #c3b9a7')
  trace(
    'Rolling cart',
    [-1, 1].map((s) => corner(cart, s, 1, 1)),
    [
      [591, 235],
      [614, 235],
    ],
  )
  const title = model.panels.find((p) => p.key === 'residential-life-title')
  at('Wall lettering', title, 772, 128)

  const jambs = pieces.filter((p) => p.mat === 'metal #555253').sort((a, b) => b.x - a.x)
  assert.equal(jambs.length, 2)
  for (const [i, x] of [402, 522].entries())
    trace(
      'Dark jamb ' + (i + 1),
      [-1, 1].map((s) => corner(jambs[i], 0, s, 1)),
      [
        [x, 98],
        [x, 229],
      ],
    )
  const glass = select((p) => p.mat === 'glass #d1e1e2')
  trace(
    'Window head',
    [-1, 1].map((s) => corner(glass, s, 1, 1)),
    [
      [292, 102],
      [396, 91],
      [508, 81],
    ],
  )
  const cushion = pieces
    .filter((p) => p.kind === 'soft' && p.h === 0.464 && p.w === 0.701)
    .sort((a, b) => a.z - b.z || b.x - a.x)
  assert.equal(cushion.length, 5)
  for (const [i, [u, v]] of [
    [117, 250],
    [180, 245],
    [343, 239],
    [398, 243],
    [460, 245],
  ].entries()) {
    const p = cushion[i]
    trace(
      'Back cushion ' + (i + 1),
      [-1, 1].map((s) => corner(p, s, 1, 0.15)),
      [[u, v]],
    )
  }
  const feet = pieces
    .filter((p) => p.mat === 'oak #784c31' && p.z > 1.79 && p.z < 1.98)
    .sort((a, b) => a.x - b.x)
  assert.equal(feet.length, 8)
  for (const [i, u, v] of [
    [0, 523, 374],
    [2, 440, 363],
    [4, 376, 354],
    [6, 318, 344],
  ])
    at('Foot ' + (i / 2 + 1), feet[i], u, v)
  const inset = model.polygons.find(
    (p) => p.room === 'atrium' && p.mat.startsWith('sealed') && p.vertices.length > 70,
  )
  trace(
    'Floor inlay',
    inset.vertices.map(([x, y, z]) => ({ x, y, z })),
    [
      [537, 403],
      [495, 452],
      [387, 496],
      [229, 536],
    ],
  )
}
