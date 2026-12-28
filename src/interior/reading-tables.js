import { half } from './model.js'
import { book, chair, cup, ink, navy, paper, steel, table } from './furniture.js'

// ASMSA Library album, 10315748403. The fabric wraps over a dark
// molded shell on a five-spoke base. The side chairs have fixed legs.
function swivel(f, color) {
  const cloth = 'fabric ' + color
  const black = '#2e3034'
  f.seat(0.491, 'office')
  f.cyl(0, 0.19, 0, 0.082, 0.207, black)
  f.cyl(0, 0.309, 0, 0.046, 0.172, steel)
  for (let k = 0; k < 5; k++) {
    const q = f.at(0, 0, (k * 2 * Math.PI) / 5 + 0.032)
    q.beam([0, 0.13, 0], [0, 0.069, 0.277], 0.036, black, 0.039)
    q.cyl(0, 0.064, 0.277, 0.035, 0.039, black)
    q.cylinder(0, 0.031, 0.288, 0.061, 0.053, 0.061, ink, half, half)
    q.shade(0, 0.29, 0.069, 0.086, 0.52)
  }
  f.soft(0, 0.395, -0.015, 0.414, 0.061, 0.396, black)
  f.soft(0, 0.452, 0, 0.472, 0.078, 0.454, cloth, 0, -0.024)
  for (const side of [-1, 1])
    f.rod([side * 0.137, 0.375, -0.14], [side * 0.156, 0.602, -0.225], 0.026, black)
  f.soft(0, 0.754, -0.252, 0.461, 0.526, 0.056, black, 0, -0.138)
  f.soft(0, 0.757, -0.219, 0.474, 0.542, 0.059, cloth, 0, -0.138)
  f.block(0, -0.034, 0.485, 0.486, 1.024)
}

function foldingPair(q) {
  // Two independently supported halves meet at a dark joint.
  const metal = 'metal #939693'
  for (const s of [-1, 1]) {
    const g = q.at(0, s * 0.282, s > 0 ? Math.PI : 0)
    g.soft(0, 0.728, 0, 1.592, 0.042, 0.559, '#d8d6ce')
    g.box(0, 0.683, 0, 1.38, 0.061, 0.082, metal)
    for (const side of [-1, 1]) {
      const base = g.at(side * 0.683, 0)
      base.cyl(0, 0.406, 0, 0.041, 0.591, steel)
      for (const k of [-1, 1]) {
        base.rod([0, 0.117, 0], [0, 0.062, k * 0.193], 0.037, metal)
        base.cylinder(0, 0.028, k * 0.202, 0.056, 0.041, 0.056, ink, half, half)
      }
    }
  }
  q.block(0, 0, 1.597, 1.132, 0.749)
}

// Two original diagrams printed on facing leaves. The book lies under
// the hands of a seated reader even if visitors have been disabled.
function notebook(g, k) {
  g.box(0, 0.004, 0, 0.362, 0.008, 0.235, k ? navy : '#6d4b45')
  for (const side of [-1, 1]) {
    const x = side * 0.09
    g.soft(x, 0.012, 0, 0.178, 0.01, 0.23, paper)
    if (side > 0 === k) {
      for (let j = 0; j < 8; j++)
        g.box(x - 0.007, 0.0175, -0.073 + j * 0.019, 0.122 - (j % 3) * 0.011, 0.0007, 0.0018, '#88847a')
    } else {
      const center = [x, 0.0175, 0.009]
      for (let j = 0; j < 9; j++) {
        const a = j * 0.691
        const r = 0.043 + 0.013 * Math.sin(2 * a)
        g.rod(
          center,
          [x + r * Math.sin(a), 0.0176, 0.009 + r * Math.cos(a)],
          0.00184,
          j % 3 ? '#596b86' : '#934336',
        )
      }
    }
  }
}

export function readingTables(q) {
  for (const j of [-1, 1]) {
    const row = q.at(0, j * 1.372 - 0.345)
    foldingPair(row)
    for (const i of [-1, 1])
      for (const s of [-1, 1]) {
        const frame = row.at(i * 0.37, s * 0.746, s > 0 ? Math.PI : 0)
        swivel(frame, s === j ? '#899f42' : i > 0 ? '#5b8296' : '#747885')
        if (i === -j && s === -j) notebook(frame.at(0, 0.399, 0, 0.749), j > 0)
      }
    chair(row.at(1.065, 0.011, -half + 0.026 * j), '#575d60')
    book(row.at(-0.361 * j, 0.32 * j, -0.026 * j, 0.749), 0.21, navy, 0.024)
    cup(row.at(0.148 * j, 0.123 * j, 0, 0.749), '#976e51')
  }
  const round = q.at(0.18, 3.111)
  table(round, 0.992, 0.992, 0.75, '#d6d5cd', true)
  for (const a of [-1.522, 1.512])
    chair(round.at(Math.sin(a) * 0.779, Math.cos(a) * 0.779, a + Math.PI), '#5d6065')
}
