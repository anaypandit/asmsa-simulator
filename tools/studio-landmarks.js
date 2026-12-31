import assert from 'node:assert/strict'
import { Euler, Vector3 } from 'three'

function local(p, x, y, z) {
  return new Vector3(x, y, z).applyEuler(new Euler(p.pitch || 0, p.a || 0, p.roll || 0, 'YXZ')).add(p)
}

// ASMSA DSC1-0870 at 1023 × 681. Partial contours constrain the
// projection perpendicular to the edge, without guessed endpoints.
// This is a single fitted camera, not an independent size estimate.
export function studioMarks({ model, room, at, trace, select }) {
  const surfaces = model.polygons.filter((p) => p.room === room.id)
  const xyz = (v) => new Vector3(...v)
  const front = surfaces
    .filter((g) => g.mat === 'glow #fafcff')
    .sort((a, b) => a.vertices[0][0] - b.vertices[0][0])
  assert.equal(front.length, 2)
  const [left, right] = front.map((p) => p.vertices.map(xyz))
  for (const [i, [x, y]] of [
    [542, 8],
    [470, 91],
    [502, 266],
    [583, 229],
  ].entries())
    at('Right diffuser ' + i, right[i], x, y)
  at('Left diffuser corner', left[3], 202, 171)
  trace(
    'Left diffuser lower rim',
    [left[2], left[3]],
    [
      [0, 88],
      [161, 156],
    ],
  )
  trace(
    'Left diffuser near rim',
    [left[0], left[3]],
    [
      [223, 91],
      [244, 21],
    ],
  )
  const board = surfaces.find((p) => p.mat === '#383840')
  trace(
    'Table rear edge',
    [xyz(board.vertices[0]), xyz(board.vertices.at(-1))],
    [
      [47, 518],
      [149, 510],
      [293, 500],
      [435, 490],
    ],
  )
  const pane = select((p) => p.mat === 'glow #fff8ed' && p.w === 0.22)
  const corner = (a, b) => local(pane, (a * pane.w) / 2, (b * pane.h) / 2, pane.d / 2)
  at('Low light, upper right', corner(1, 1), 889, 426)
  at('Low light, lower right', corner(1, -1), 874, 501)
  trace(
    'Low light, upper edge',
    [corner(-1, 1), corner(1, 1)],
    [
      [803, 420],
      [857, 421],
    ],
  )
  const lens = select((p) => p.mat === '#121820')
  at('Tripod lens', lens, 403, 299)
  const shelf = select((p) => p.kind === 'cylinder' && p.h === 2.09 && p.x < -4.7 && p.z > -1)
  at('Left wire post', local(shelf, 0, shelf.h / 2, 0), 62, 186)
  trace(
    'Left wire post',
    [local(shelf, 0, -shelf.h / 2, 0), local(shelf, 0, shelf.h / 2, 0)],
    [
      [43, 343],
      [30, 438],
    ],
  )
  // Read the outer, near-vertical strip of each rolled lip from
  // the generated surface. Ignore the hidden section behind the cup.
  function edge(name, color, marks) {
    const rows = surfaces.filter(
      (p) =>
        p.mat === color &&
        p.vertices.length === 4 &&
        p.vertices[1][1] > p.vertices[0][1] &&
        p.vertices[0][0] === p.vertices[1][0] &&
        p.vertices[0][2] === p.vertices[1][2],
    )
    assert.ok(rows.length >= 24, name)
    const path = rows.map((p) => xyz(p.vertices[0]))
    trace(name, [...path, path[0]], marks)
  }
  edge('Saucer rim', 'glaze #ae8561', [
    [432, 511],
    [705, 530],
    [507, 486],
    [570, 555],
  ])
  edge('Cup rim', 'glaze #ab302a', [
    [523, 412],
    [651, 418],
    [579, 411],
  ])
  edge('Vase base', 'glaze #c3a683', [
    [718, 555],
    [820, 577],
    [790, 580],
  ])
  edge('Vase mouth', 'glaze #d6c09f', [
    [729, 250],
    [808, 241],
    [777, 235],
  ])
}
