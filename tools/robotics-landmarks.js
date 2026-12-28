import { Euler, Vector3 } from 'three'

// Pixel readings of ASMSA's DSC_0699, scaled proportionally to 917 px.
// Only visible points and edges are measured. The fitted camera does
// not establish which side of the dividing wall the class occupied.
export function roboticsMarks({ model, pieces, at, trace, select }) {
  function point(p, x = 0, y = 0, z = 0) {
    return new Vector3(x, y, z).applyEuler(new Euler(p.pitch || 0, p.a || 0, p.roll || 0, 'YXZ')).add(p)
  }
  const door = model.pieces.find((p) => p.x > 4.19 && p.x < 4.2 && p.z === 10.84 && p.w === 0.058)
  const jamb = (y) => point(door, door.w / 2, y, -door.d / 2)
  at('Jamb at lintel', jamb(1.106), 157, 19)
  trace(
    'Inside jamb',
    [jamb(-1), jamb(1.106)],
    [
      [157, 59],
      [154, 149],
      [153, 216],
    ],
  )
  const glass = model.pieces.find((p) => p.mat.startsWith('glass') && p.x === 4.378 && p.z > 13 && p.z < 15)
  for (const [x, u, v] of [
    [0.5, 540, 11],
    [0, 732, 0],
  ]) {
    const cap = point(glass, glass.w * x, glass.h * 0.5, -0.072)
    at('Window head', cap, u, v)
    trace(
      'Window jamb',
      [cap, point(glass, glass.w * x, -glass.h * 0.5, -0.072)],
      x
        ? [
            [537, 71],
            [530, 113],
          ]
        : [
            [729, 65],
            [724, 138],
            [718, 195],
          ],
    )
  }
  at(
    'Light switch',
    select((p) => p.w === 0.073 && p.h === 0.116),
    188,
    211,
  )
  at(
    'Jar top',
    select((p) => p.mat === 'glaze #cc5321' && p.y > 1.61),
    450,
    122,
  )
  const file = select((p) => p.w === 0.312 && p.d === 0.261)
  at('Drawer set', point(file, -file.w / 2, file.h / 2, file.d / 2), 648, 210)
  const screen = select((p) => p.w === 0.622)
  at('Monitor corner', point(screen, -screen.w / 2, screen.h / 2, screen.d / 2), 727, 198)
  const tops = pieces.filter((p) => p.w === 2.136 && p.x > 2 && p.mat.startsWith('oak'))
  trace(
    'Long worktop',
    tops.flatMap((p) => [-1, 1].map((s) => point(p, (s * p.w) / 2, p.h / 2, p.d / 2))),
    [
      [302, 405],
      [569, 481],
      [831, 545],
      [916, 571],
    ],
  )
  const chairs = pieces
    .filter((p) => p.kind === 'labBack' && p.x > 2.5 && p.z > 13.64)
    .sort((a, b) => a.z - b.z)
  for (const [i, u, v, top] of [
    [0, 430, 390, 371],
    [1, 653, 425, 403],
    [2, 900, 454, 429],
  ]) {
    const back = chairs[i]
    at('Handhold', point(back, 0, 0.129, -0.029), u, v)
    at('Top of shell', point(back, 0, 0.1885, -0.037), u, top)
  }
  const bins = pieces.filter((p) => p.mat === 'glaze #eeb312' && p.h === 0.005 && p.w > 0.35)
  for (const [long, marks] of [
    [
      true,
      [
        [260, 438],
        [495, 442],
        [270, 417],
        [470, 421],
      ],
    ],
    [
      false,
      [
        [576, 565],
        [807, 589],
        [594, 536],
        [796, 561],
      ],
    ],
  ]) {
    const rims = bins.filter((p) => p.w > 0.45 === long).sort((a, b) => a.x - b.x)
    for (const [i, [u, v]] of marks.entries()) {
      const p = rims[i >> 1]
      at('Parts bin rim', point(p, ((i % 2) - 0.5) * p.w, p.h / 2), u, v)
    }
  }
  at(
    'Card clip',
    select((p) => p.w === 0.159 && p.d === 0.011),
    375,
    443,
  )
  const sprockets = pieces.filter((p) => p.kind === 'gear' && p.w === 0.119).sort((a, b) => b.y - a.y)
  at('High sprocket', point(sprockets[0], 0, 0, 0.016), 536, 438)
  at('Low sprocket', point(sprockets[1], 0, 0, 0.016), 536, 496)
  at(
    'Spare wheel',
    select((p) => p.kind === 'gear' && p.w === 0.098),
    552,
    532,
  )
  const box = select((p) => p.w === 0.397 && p.d === 0.454 && p.x < 1.8)
  for (const [x, z, u, v] of [
    [-1, 1, 90, 571],
    [1, 1, 281, 624],
    [1, -1, 407, 540],
    [-1, -1, 249, 505],
  ]) {
    at('Parts case', point(box, (x * box.w) / 2, 0.031, (z * box.d) / 2), u, v)
  }
  const wheels = pieces
    .filter((p) => p.kind === 'cylinder' && p.w === 0.11 && p.mat === 'rubber #173b35')
    .sort((a, b) => a.x - b.x)
  at('Near tire', wheels[0], 96, 390)
  at('Far tire', wheels[2], 228, 384)
}
