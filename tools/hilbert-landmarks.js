import { Euler, Vector3 } from 'three'

// ASMSA Public Relations DSC1_0337, read on a 1,080 × 720 frame.
// Use edges of the fitted furnishings as well as the three board frames.
export function hilbertMarks({ model, room, select, pieces, at, trace }) {
  function corner(p, x, y, z = 1) {
    return new Vector3((x * p.w) / 2, (y * p.h) / 2, (z * p.d) / 2)
      .applyEuler(new Euler(p.pitch || 0, p.a, p.roll || 0, 'YXZ'))
      .add(p)
  }
  function frame(p, name, marks) {
    for (const [i, [x, y]] of [
      [-1, 1],
      [1, 1],
      [1, -1],
      [-1, -1],
    ].entries())
      at(name + ' ' + (i + 1), corner(p, x, y), ...marks[i])
  }
  frame(
    select((p) => p.w === 1.785 && p.h === 1.174),
    'Left board',
    [
      [138, 29],
      [385, 50],
      [392, 206],
      [171, 231],
    ],
  )
  frame(
    select((p) => p.w === 1.674 && p.h === 1.041),
    'Display',
    [
      [402, 65],
      [540, 74],
      [538, 188],
      [406, 202],
    ],
  )
  frame(
    select((p) => p.w === 1.788 && p.h === 1.179),
    'Right board',
    [
      [538, 62],
      [639, 70],
      [631, 177],
      [537, 187],
    ],
  )
  frame(
    select((p) => p.w === 0.233 && p.h === 0.916),
    'Tall chart',
    [
      [70, 37],
      [116, 41],
      [141, 204],
      [99, 206],
    ],
  )
  at(
    'Light switch',
    select((p) => p.w === 0.123 && p.h === 0.122),
    45,
    155,
  )
  at(
    'Receptacle',
    select((p) => p.w === 0.072 && p.h === 0.114 && p.z < -3),
    285,
    264,
  )
  at(
    'Wall return',
    corner(
      select((p) => p.w === 1.454 && p.d === 0.952),
      -1,
      -1,
    ),
    51,
    385,
  )
  const print = select((p) => p.w === 0.802 && p.h === 0.509)
  at('Print, top left', corner(print, -1, 1), 980, 78)
  at('Print, lower left', corner(print, -1, -1), 969, 137)
  at('Print, lower right', corner(print, 1, -1), 1072, 141)
  // The upper right corner is outside the photograph.
  trace('Print, clipped edge', [corner(print, -1, 1), corner(print, 1, 1)], [[1078, 78]])
  const light = select((p) => p.mat === 'glow #fffced' && p.x > -5.5 && p.z > -1)
  at('Light panel', light, 660, 12)
  const tops = pieces.filter((p) => p.mat === 'resin #b5b2af' && p.a < -2)
  const [far, near] = tops
  trace(
    'Table seam',
    [corner(far, -1, 1), corner(far, 1, 1)],
    [
      [566, 437],
      [615, 430],
      [724, 416],
    ],
  )
  trace(
    'Near edge',
    [corner(near, -1, 1), corner(near, 1, 1)],
    [
      [322, 633],
      [389, 623],
      [589, 580],
      [813, 539],
    ],
  )
  trace(
    'Short edge',
    [corner(near, -1, 1), corner(far, -1, 1, -1)],
    [
      [296, 485],
      [297, 570],
      [301, 618],
    ],
  )
  const tiles = model.polygons.filter((p) => p.room === room.id && p.mat === 'vct #bb763d')
  const amber = tiles[0].vertices
  const p = (arr) => new Vector3(...arr)
  at('Single rust tile', p(amber[0]), 456, 328)
  at('Single rust tile end', p(amber[1]), 486, 337)
  at('Near rust tile', p(tiles[1].vertices[1]), 160, 677)
}
