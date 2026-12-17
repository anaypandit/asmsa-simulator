import { frame, span } from './construction.js'

// The street wall and the hall behind it are on different bearings.
// The western edge changes from u = -10.36 to -11.42 at the overhang.
// Coordinate axes come from the two plan fits to the March 2025 cloud.
export const parishAxis = { x: 184, z: -28, a: 0.42 }
export const parishBody = { ...parishAxis, a: 0.298 }
export function parishHall(art) {
  const f = frame(art, parishAxis),
    b = frame(art, parishBody)
  const white = '#e4e3d8',
    side = '#c9c8bf',
    brick = '#9b6853',
    roof = '#797977',
    metal = '#445151'
  const { part, box, bar, face, wall } = f
  // Raised hall over a recessed entry court. Depth of the recess and
  // window spacing are approximations. Cap the brick walls separately.
  b.box(-5.897, 12.36, -13.864, 16.442, 189.71, 196.864, '#765345', art.masonry)
  b.box(-6, 12.36, -15.073, 16.441, 196.78, 202.076, brick, art.masonry)
  b.box(-6.52, 12.676, -16.272, 17.257, 201.917, 202.126, roof)
  b.box(-6.513, 12.676, -16.272, -16.035, 202.12, 202.601, white)
  b.box(12.446, 12.676, -16.131, 17.257, 202.09, 202.617, side)
  b.box(-6.514, 12.676, 17.035, 17.257, 202.1, 202.563, side)
  b.box(-6.507, 12.617, -16.165, -14.989, 201.583, 201.831, white)
  b.box(-6.779, 12.578, -15.193, -14.748, 196.78, 197.083, white)
  const east = b.wall('z-', -15.073)
  east.pane(0.35, 11.019, 198.183, 201.768, {
    columns: 8,
    trim: '#d4d8cb',
    tint: '#426254',
    frame: 0.116,
    rails: [200.581],
  })
  east.panel(0.35, 11.31, 200.47, 200.689, 0.244, white)
  const recess = b.wall('x-', -5.897)
  recess.pane(-4.86, 13.235, 192.814, 195.823, {
    columns: 8,
    rails: [194.624],
    trim: side,
    tint: '#48575b',
  })
  recess.door(-4.92, 2.762, 192.292, 3.571, 0.218, white)
  for (let i = 0; i < 3; i++)
    b.box(-7.582 + i * 0.317, -5.809, -7, -2.7, 191.584, 191.953 + i * 0.155, side)
  // At the white corner, the main arch clears the roof by about 3.4 m.
  // Above each side of the window is a narrow glazed opening.
  box(-10.135, -5.038, -16.184, -12.448, 190.647, 196.886, white)
  box(-10.136, -5.045, -16.175, -1.29, 196.82, 202.117, white)
  box(-10.1, -3.151, -12.864, 15.318, 196.94, 202.082, brick, art.masonry)
  box(-10.742, -4.902, 15.152, 15.971, 196.866, 202.11, side)
  box(-10.371, -9.803, -16.18, -11.213, 202.008, 203.476, white)
  box(-10.145, -6.613, -16.244, -15.884, 201.953, 203.468, white)
  box(-10.363, -10.074, -11.249, -1.606, 202.0, 203.125, white)
  box(-6.735, -6.489, -16.131, -13.646, 202.011, 203.483, side)
  const front = wall('x-', -10.136),
    end = wall('z-', -16.184)
  const stripe = '#b5b4ab',
    ink = '#29312e'
  for (const [w, t, wide] of [
    [front, -14.31, 3.041],
    [end, -8.564, 2.936],
  ]) {
    w.letters(t, wide * 0.891, 197.693, 0.482, 'ST. MARY’S', ink, 0.04)
    w.letters(t, wide, 197.314, 0.268, 'PARISH HALL & OFFICE', ink, 0.04)
    w.panel(t, wide + 0.16, 197.039, 197.081, 0.024, stripe)
  }
  front.panel(-8.889, 14.45, 201.033, 201.064, 0.026, stripe)
  front.pane(-4.501, 3.611, 197.701, 200.572, {
    columns: 3,
    rows: 2,
    trim: ink,
    tint: '#364959',
    sill: false,
  })
  for (const t of [-6.281, -4.567, -2.967])
    front.pane(t, 0.431, 201.149, 201.737, { sill: false, frame: 0.043, trim: metal, tint: '#2c3b41' })
  function arch(w, t, y) {
    const line = [
      [...w.uv(t - 0.237, 0.039), y],
      [...w.uv(t + 0.237, 0.039), y],
    ]
    for (let i = 0; i <= 12; i++) {
      const a = (i * Math.PI) / 12
      line.push([...w.uv(t + 0.237 * Math.cos(a), 0.039), y + 1.344 + 0.237 * Math.sin(a)])
    }
    face(line, ink)
    w.panel(t, 0.324, y + 0.07, y + 1.293, 0.047, '#23313b', art.darkGlass)
  }
  for (const t of [-13.21, -11.46, -10.437]) arch(front, t, 198.214)
  arch(end, -7.685, 198.271)
  for (const [w, t, y] of [
    [front, -13.802, 201.056],
    [front, -10.437, 197.831],
    [end, -7.597, 197.833],
    [end, -7.597, 201.078],
  ])
    w.panel(t, 0.457, y - 0.226, y + 0.228, 0.039, metal)
  // Semicircular parapet with an open rectangular cut-out in the center.
  const cx = -4.501
  const crest = (t) => 203.057 + 2.394 * Math.sqrt(Math.max(0, 1 - ((t - cx) / 2.674) ** 2))
  const cap = [-10.391, -9.905]
  for (let i = -14; i < 14; i++) {
    const a = cx + (2.674 * i) / 14,
      d = cx + (2.674 * (i + 1)) / 14
    const cut = i >= -2 && i < 2,
      floor = cut ? 204.185 : 203.059
    for (const u of cap)
      face(
        [
          [u, a, floor],
          [u, d, floor],
          [u, d, crest(d)],
          [u, a, crest(a)],
        ],
        white,
      )
    face(
      [
        [cap[0], a, crest(a)],
        [cap[1], a, crest(a)],
        [cap[1], d, crest(d)],
        [cap[0], d, crest(d)],
      ],
      side,
    )
  }
  box(-10.39, -9.905, cx - 0.387, cx + 0.387, 203.018, 203.412, white)
  for (const sign of [-1, 1]) {
    const v = cx + sign * 0.392
    box(-10.386, -9.905, v - 0.018, v + 0.018, 203.372, 204.208, side)
  }
  // Projecting soffit on posts, open stair and lower side canopy.
  box(-10.208, -5.688, -12.447, 15.81, 196.598, 197.083, white)
  box(-11.34, -9.816, -1.586, 15.916, 201.962, 202.153, roof)
  box(-11.436, -11.069, -1.572, 15.963, 201.938, 202.661, white)
  box(-11.415, -6.18, 15.742, 15.981, 202.043, 202.667, white)
  const upper = wall('x-', -10.1)
  upper.pane(7.276, 15.967, 197.926, 201.768, {
    columns: 11,
    trim: white,
    tint: '#3c5854',
    frame: 0.099,
    rails: [200.628],
  })
  upper.panel(7.211, 16.2, 200.489, 200.682, 0.234, white)
  span(-9.602, 15.025, 5, (v) => {
    part(-9.894, v, 194.221, 0.19, 0.19, 4.988, '#818484', art.simple, 0, 'cyl')
    part(-9.894, v, 196.486, 0.241, 0.24, 0.261, '#616667')
  })
  for (let i = 0; i < 19; i++) {
    const v = 6.335 + i * 0.282
    part(-8.595, v, 192.018 + i * 0.218, 1.437, 0.313, 0.137, metal)
    if (i % 3 === 0)
      for (const x of [-9.27, -7.912])
        bar([x, v, 192.074 + i * 0.218], [x, v, 192.955 + i * 0.218], 0.046, metal)
  }
  for (const x of [-9.27, -7.912]) {
    for (const y of [191.91, 192.92]) bar([x, 6.231, y], [x, 11.451, y + 4.06], 0.075, metal)
  }
  box(-9.641, -5.115, 11.34, 14.892, 195.855, 196.106, metal)
  // The skew of this small link roof is visible from above.
  const awning = [
    [-1.707, -15.403],
    [7.066, -15.282],
    [8.883, -26.724],
    [2.187, -27.461],
  ]
  face(
    awning.map(([u, v]) => [u, v, 195.811]),
    '#adb4b4',
  )
  for (let i = 0; i < 4; i++) {
    const a = awning[i],
      d = awning[(i + 1) % 4]
    face(
      [
        [...a, 195.471],
        [...a, 195.811],
        [...d, 195.811],
        [...d, 195.471],
      ],
      white,
    )
    if (i % 2)
      for (const t of [0.246, 0.761]) {
        const u = a[0] + t * (d[0] - a[0]),
          v = a[1] + t * (d[1] - a[1])
        bar([u, v, f.grade(u, v) - 0.15], [u, v, 195.763], 0.102, white, 'cyl')
      }
  }
}
