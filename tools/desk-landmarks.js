import assert from 'node:assert/strict'
import { Euler, Vector3 } from 'three'

// DSC_0676, February 4, 2025. Mark the visible furniture, finishes
// and paper decorations. Do not fit to people or infer hidden edges.
export function deskMarks({ model, at, trace }) {
  const parts = model.pieces.filter((p) => p.room === 's1front' && !p.layer)
  const find = (select) => {
    const group = parts.filter(select)
    assert.equal(group.length, 1, String(select))
    return group[0]
  }
  const corner = (p, u, v, z) =>
    new Vector3((u * p.w) / 2, (v * p.h) / 2, (z * p.d) / 2)
      .applyEuler(new Euler(p.pitch || 0, p.a || 0, p.roll || 0, 'YXZ'))
      .add(p)
  const upright = (name, p, x, z, marks) =>
    trace(
      name,
      [1, -1].map((y) => corner(p, x, y, z)),
      marks,
    )

  const green = find((p) => p.w === 3.475 && p.h > 3)
  const plaster = find((p) => p.d === 3.271 && p.h > 3)
  const x = plaster.x - plaster.w / 2,
    z = green.z - green.d / 2
  trace(
    'Green wall',
    [
      { x, y: 3, z },
      { x, y: 1.5, z },
    ],
    [
      [571, 4],
      [569, 63],
      [567, 106],
    ],
  )
  const jamb = find((p) => p.w === 0.008 && p.d === 0.033 && p.h > 2)
  upright('Glass jamb', jamb, -1, 0, [
    [138, 6],
    [138, 69],
    [138, 122],
  ])
  const calendar = find((p) => p.w === 1.237)
  at('Planner', corner(calendar, -1, 1, 1), 284, 123)
  trace(
    'Planner edge',
    [-1, 1].map((i) => corner(calendar, i, 1, 1)),
    [
      [315, 125],
      [387, 133],
    ],
  )
  const files = find((p) => p.w === 0.998)
  at('Organizer', corner(files, -1, 1, 1), 468, 111)
  trace(
    'Organizer top',
    [-1, 1].map((i) => corner(files, i, 1, 1)),
    [
      [486, 113],
      [537, 118],
    ],
  )
  const door = find((p) => p.w === 1.029 && p.h > 2)
  at('Open leaf', corner(door, 1, 1, -1), 944, 81)
  upright('Open leaf edge', door, 1, -1, [
    [941, 149],
    [935, 245],
  ])
  const print = model.panels.find((p) => p.key === 'residential-life-title')
  at('First line', { ...print, y: print.y + print.h * 0.184 }, 800, 68)
  at('Office', { ...print, y: print.y - print.h * 0.185 }, 797, 114)
  const bows = parts.filter((p) => p.kind === 'soft' && p.w < 0.141 && p.y > 1.5)
  assert.equal(bows.length, 5)
  for (const [i, u, v] of [
    [0, 675, 31],
    [1, 927, 48],
    [3, 675, 191],
    [4, 908, 189],
  ])
    at('Bow ' + (i + 1), bows[i], u, v)

  const display = find((p) => p.mat === '#191b1d')
  at('Display right', corner(display, -1, 1, -1), 990, 253)
  trace(
    'Display top',
    [-1, 1].map((i) => corner(display, i, 1, -1)),
    [
      [865, 248],
      [934, 251],
    ],
  )
  trace(
    'Display edge',
    [1, -1].map((i) => corner(display, -1, i, -1)),
    [
      [984, 299],
      [980, 339],
    ],
  )
  const front = find((p) => p.w === 3.676)
  const leg = find((p) => p.d === 0.913 && p.w === 0.556)
  trace(
    'Lower edge of stone',
    [corner(front, -1, -1, -1), corner(leg, -1, -1, 1)],
    [
      [977, 364],
      [1019, 355],
    ],
  )
  const side = find((p) => p.d === 1.277 && p.h === 0.584)
  at('Base of end panel', corner(side, -1, -1, -1), 916, 629)
  trace(
    'Toe kick',
    [-1, 1].map((i) => corner(side, -1, -1, i)),
    [
      [931, 620],
      [988, 595],
    ],
  )
  trace(
    'Apron',
    [-1, 1].map((i) => corner(side, -1, 1, i)),
    [
      [964, 444],
      [1000, 433],
    ],
  )
  const plinth = parts.filter((p) => p.w === 0.688 && p.h === 0.643).sort((a, b) => a.x - b.x)
  trace(
    'Front panels',
    [corner(plinth[0], -1, -1, -1), corner(plinth.at(-1), 1, -1, -1)],
    [
      [425, 578],
      [454, 581],
    ],
  )
}
