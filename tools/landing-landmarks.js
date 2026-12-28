import assert from 'node:assert/strict'
import { Euler, Vector3 } from 'three'

// Pixels on the 2048 px ASMSA robotics photograph. Mark the building
// around the group. Nothing under the people or the robot is inferred.
export function landingMarks({ model, pieces, select, at, trace }) {
  const center = (p, u, v) => at('Downlight', p, u, v)
  const lamps = pieces.filter((p) => p.mat.startsWith('glow') && p.kind === 'cylinder')
  const inner = lamps.filter((p) => p.y > 3 && p.y < 3.15 && p.x < -7).sort((a, b) => a.z - b.z)
  assert.equal(inner.length, 3)
  center(inner[0], 981, 147)
  center(inner[1], 1328, 72)
  center(inner[2], 1579, 162)
  center(
    lamps.find((p) => p.y > 3.2 && p.z < -7.7 && p.x > -7),
    713,
    150,
  )
  center(
    lamps.find((p) => p.y > 3.2 && p.z > -3.8 && p.x < -7),
    1839,
    69,
  )
  const vent = select((p) => p.mat === '#77756c' && p.x > -8)
  for (const [i, j, u, v] of [
    [-1, -1, 659, 21],
    [1, -1, 646, 72],
    [-1, 1, 788, 26],
    [1, 1, 791, 79],
  ]) {
    at(
      'Air diffuser',
      { x: vent.x + (i * vent.w) / 2, y: vent.y - vent.h / 2, z: vent.z + (j * vent.d) / 2 },
      u,
      v,
    )
  }
  const rim = (p, s) =>
    Array.from({ length: 129 }, (_, i) => {
      const a = (i * Math.PI) / 64
      return { x: p.x + p.w * 0.5 * Math.cos(a), y: p.y + s * p.h * 0.5, z: p.z + p.d * 0.5 * Math.sin(a) }
    })
  trace(
    'Canopy face',
    rim(
      select((p) => p.kind === 'cylinder' && p.w > 3.7 && p.h < 0.05),
      -1,
    ),
    [
      [810, 134],
      [1736, 131],
      [1724, 181],
      [1657, 225],
      [1565, 262],
      [1462, 284],
    ],
  )
  trace(
    'Green upper reveal',
    rim(
      select((p) => p.kind === 'cylinder' && p.w > 3.7 && p.h > 0.1),
      1,
    ),
    [
      [1650, 10],
      [1717, 56],
      [1732, 80],
    ],
  )
  for (const [label, lx, ly, rx, ry] of [
    ['OAKLAWN FOUNDATION', 1805, 348, 2003, 255],
    ['COMMUNITY CENTER', 1816, 371, 1992, 297],
  ]) {
    const p = model.panels.find((p) => p.key === label)
    at(label + ' L', { x: p.x + p.w / 2, y: p.y, z: p.z - p.d / 2 }, lx, ly)
    at(label + ' R', { x: p.x - p.w / 2, y: p.y, z: p.z - p.d / 2 }, rx, ry)
  }
  for (const [s, u, v] of [
    [-1, 1804, 410],
    [1, 2006, 326],
  ]) {
    const p = select(
      (p) => p.d > 1 && p.h < 0.1 && p.w > 1.25 && p.y > 2 && p.y < 2.2 && (p.x + 7.7) * s < 0,
    )
    at('Opening', { x: p.x + (s * p.w) / 2, y: p.y + p.h / 2, z: p.z - p.d / 2 }, u, v)
  }
  const frame = model.pieces.filter((p) => p.room === 'terrace-landing' && p.mat === '#e2e1d9')
  const jamb = frame.find((p) => p.w < 0.1 && p.x > -12 && p.x < -11)
  const rails = frame.filter((p) => p.w > 4 && p.y < 1.1).sort((a, b) => a.y - b.y)
  for (const [j, i, u, v] of [
    [0, -1, 198, 951],
    [0, 1, 269, 951],
    [1, -1, 213, 406],
    [1, 1, 282, 406],
  ]) {
    const p = rails[j]
    at(
      'Stair window',
      { x: jamb.x - jamb.w / 2, y: p.y + ((j ? -1 : 1) * p.h) / 2, z: jamb.z + (i * jamb.d) / 2 },
      u,
      v,
    )
  }
  const flight = model.pieces.filter((p) => p.room === 'plaza')
  const steps = flight
    .filter((p) => p.mat.startsWith('stone') && p.h === 0.042 && p.y > -0.53 && p.y <= 0)
    .sort((a, b) => b.y - a.y)
  assert.equal(steps.length, 4)
  for (const [i, [u, v]] of [
    [268, 994],
    [249, 1132],
    [206, 1285],
    [155, 1458],
  ].entries()) {
    const p = steps[i]
    at('Step ' + (i + 1), { x: p.x - p.d / 2, y: p.y + p.h / 2, z: p.z - p.w / 2 }, u, v)
  }
  const axis = (p, portion = 1) =>
    [1, 1 - 2 * portion].map((t) =>
      new Vector3(0, (t * p.h) / 2, 0).applyEuler(new Euler(p.pitch || 0, p.a, p.roll || 0, 'YXZ')).add(p),
    )
  const runs = flight.filter((p) => p.h > 4 && p.z < -6.6 && p.y > -0.4)
  trace(
    'Glass side grip',
    axis(
      runs.find((p) => p.z < -8.5 && p.kind === 'cylinder'),
      0.56,
    ),
    [
      [74, 1064],
      [139, 910],
      [209, 757],
      [298, 574],
      [336, 493],
    ],
  )
  trace(
    'Guard grip',
    axis(
      runs.find((p) => p.z > -7 && p.kind === 'cylinder'),
      0.56,
    ),
    [
      [1794, 1081],
      [2041, 1398],
    ],
  )
  trace(
    'Guard upper rail',
    axis(
      runs.find((p) => p.w === 0.053),
      0.56,
    ),
    [
      [1801, 906],
      [2046, 1164],
    ],
  )
  trace(
    'Guard middle rail',
    axis(
      runs.find((p) => p.w === 0.038),
      0.56,
    ),
    [
      [1812, 997],
      [2046, 1253],
    ],
  )
  const bars = pieces
    .filter((p) => p.mat === 'metal #7e6b56' && p.h > 1.8 && p.h < 2.4)
    .sort((a, b) => a.y - b.y)
  assert.equal(bars.length, 3)
  for (const [i, [left, right]] of [
    [938, 945],
    [499, 510],
    [444, 455],
  ].entries()) {
    trace('Landing rail ' + (i + 1), axis(bars[i]), [
      [1691, left],
      [2028, right],
    ])
  }
}
