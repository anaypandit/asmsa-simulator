// Harris Architecture A100, existing conditions, photo 4. Pixel
// coordinates refer to the 4:3 image displayed at 1,000 pixels wide.
// The plan, grid and frame constrain this view. The pieces below
// are retrieved from the populated earlier arrangement.
export function entryMarks({ model, pieces, at, select }) {
  const panel = (name) => model.panels.find((p) => p.room === 'entry' && p.key === name)
  const corner = (p, i, j, k) => ({
    x: p.x + 0.5 * (Math.cos(p.a) * i * p.w + Math.sin(p.a) * k * (p.d ?? 0)),
    y: p.y + 0.5 * j * p.h,
    z: p.z + 0.5 * (Math.cos(p.a) * k * (p.d ?? 0) - Math.sin(p.a) * i * p.w),
  })
  for (const [side, top, foot] of [
    [1, [283, 484, 302, 486], [221, 710, 245, 708]],
    [-1, [446, 507, 462, 510], [430, 689, 448, 687]],
  ]) {
    const pier = select(
      (p) => p.mat === 'brick #c09564' && p.d === 0.464 && Math.sign(p.x + 2.765) === side,
    )
    for (const [j, x] of [
      [1, top],
      [-1, foot],
    ]) {
      at('Masonry edge', corner(pier, 1, j, -1), x[0], x[1])
      at('Masonry edge', corner(pier, -1, j, -1), x[2], x[3])
    }
  }
  const wide = select((p) => p.w === 3.053 && p.h === 0.241)
  at('Door header', corner(wide, 1, 1, 1), 441, 544)
  at('Door header', corner(wide, -1, -1, 1), 285, 550)
  const beam = select((p) => p.w === 0.396 && p.mat === '#c1baae')
  at('Exit light', beam, 384, 504)
  const glass = panel('academic-mission')
  at('Mission left', corner(glass, -1, 1, 0), 146, 544)
  at('Mission right', corner(glass, 1, 1, 0), 202, 548)
  const names = panel('Dolphin Echoes')
  at('Acrylic top', corner(names, -1, 1, 0), 648, 525)
  at('Acrylic top', corner(names, 1, 1, 0), 734, 516)
  at('Acrylic bottom', corner(names, 1, -1, 0), 738, 537)
  const badges = [
    [597, 544],
    [623, 547],
    [653, 561],
    [688, 577],
    [723, 580],
    [772, 561],
    [614, 575],
    [645, 594],
    [681, 613],
    [721, 617],
  ]
  badges.forEach(([x, y], i) => at('Alumni panel ' + (i + 1), panel('alumni-' + i), x, y))
  const lights = pieces.filter((p) => p.mat === 'glow #e4e2d8').sort((a, b) => b.x - a.x || a.z - b.z)
  const frames = [
    [
      [236, 363],
      [380, 401],
      [360, 418],
      [229, 386],
    ],
    [
      [216, 425],
      [328, 447],
      [314, 456],
      [215, 438],
    ],
    [
      [717, 332],
      [798, 386],
      [730, 408],
      [644, 365],
    ],
    [
      [639, 465],
      [690, 484],
      [652, 492],
      [607, 476],
    ],
    [
      [550, 490],
      [603, 501],
      [579, 508],
      [529, 496],
    ],
  ]
  const ends = [
    [1, -1],
    [-1, -1],
    [-1, 1],
    [1, 1],
  ]
  frames.forEach((box, k) =>
    box.forEach(([x, y], i) =>
      at('Diffuser ' + (k + 1), corner(lights[k], ends[i][0], -1, ends[i][1]), x, y),
    ),
  )
  const vents = pieces.filter((p) => p.mat === 'metal #88847c').sort((a, b) => b.x - a.x || a.z - b.z)
  ;[
    [431, 398],
    [321, 481],
    [643, 463],
    [466, 505],
  ].forEach(([x, y], i) => at('Air grille ' + (i + 1), vents[i], x, y))
}
