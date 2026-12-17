import { chapelFlight, seligSteps } from './landings.js'
import { seligAxis, chapelAxis } from './layout.js'
import { frame, colors as C } from './construction.js'

export function selig(art) {
  const F = frame(art, seligAxis),
    G = frame(art, chapelAxis)
  const { masonry, simple, glass, flush } = art
  const buff = '#e6d6b6',
    pale = '#f0e7d2',
    dark = '#453d32'
  F.box(-16.96, 16.96, -4.9, 5.01, 201.93, 216.09, buff, masonry)
  F.box(-17.08, 17.08, -5.02, 5.11, 215.75, 216.11, '#a59880')
  F.box(-17.02, 17.02, -4.97, 5.09, 206.25, 206.68, '#d3c0a0')
  F.box(-2.48, 0.59, -1.27, 5.21, 215.88, 219.91, buff, masonry)
  F.part(-0.72, 3.1, 220.41, 1.09, 0.86, 0.93, '#9c9c92')
  for (const s of [-1, 1]) {
    const side = F.wall(s > 0 ? 'z+' : 'z-', s > 0 ? 5.01 : -4.9)
    for (const y of [209.53, 212.65]) side.panel(0, 34.06, y, y + 0.12, 0.087, pale)
    for (const t of [-15.21, 15.18]) {
      const sill = s < 0 ? 206.71 : t < 0 ? 209.31 : 208.247
      side.panel(t, 2.38, sill, 215.73, 0.129, pale)
      side.pane(t, 1.65, sill + 0.13, 215.42, {
        offset: 0.132,
        tint: '#374547',
        trim: C.graphite,
        rows: s < 0 ? 3 : 2,
        rails: [207.85, 210.63, 213.81].filter((y) => y > sill + 0.2),
      })
      side.panel(t, 1.8, 209.37, 209.85, 0.31, C.cap)
      side.panel(t, 1.8, 212.58, 213.01, 0.31, C.cap)
    }
    // Spacing of the window bays varies along the lawn elevation.
    const bays =
      s < 0
        ? [-12.14, -9.1, -5.96, -2.85, 0.18, 3.27, 6.34, 9.45, 12.44]
        : [-12.27, -9.19, -6.28, -3.47, -0.82, 1.958, 5.607, 8.95, 11.801]
    for (const [index, t] of bays.entries()) {
      for (const y of [207.08, 210.28, 213.44]) {
        const tint = ['#393b36', '#545850', '#374042', '#48483f'][(index + Math.round(y)) % 4]
        side.pane(
          t,
          s > 0 && t < 10 && t > 0 ? 1.057 : 1.18,
          y,
          y + (s > 0 && y > 209 && t < 10 && t > 0 ? 1.387 : 1.57),
          {
            rails: [y + 1.12],
            trim: dark,
            tint,
            frame: 0.055,
            reveal: 0.051,
          },
        )
      }
    }
    for (const t of [-16.76, -7.48, 0.636, 7.69, 13.05, 16.74])
      side.panel(t, 0.1, 206.58, 215.79, 0.15, '#817359')
    const hip = F.wall(s > 0 ? 'x+' : 'x-', s * 16.96)
    for (const t of [-3.09, 0, 3.09])
      for (const y of [207.06, 210.34, 213.42]) {
        hip.pane(t, 1.24, y, y + 1.6, { rails: [y + 1.16], trim: dark, tint: '#485151' })
      }
  }
  const front = F.wall('z+', 5.01)
  // The 2024 view across the clock tower resolves lettering between
  // the two lower rows. Exact type and spacing are approximations.
  front.letters(4.98, 7.699, 209.986, 0.807, 'HELEN SELIG HALL', '#9d8b72', 0.078)
  front.letters(4.95, 7.699, 210.013, 0.807, 'HELEN SELIG HALL', '#544d42', 0.105)
  front.panel(3.39, 0.983, 207.97, 208.536, 0.092, '#736956')
  for (let k = 0; k < 7; k++)
    front.panel(3.39, 0.94, 207.993 + k * 0.072, 208.024 + k * 0.072, 0.122, '#ac9d80')
  // The two shallow canopies follow separate planes. The eastern one
  // sits about 1.15 m lower over a recessed landing on the chapel side.
  for (const [u, z, y, a, b, h] of [
    [-15.12, 7.148, 206.53, -16.91, -13.17, 209.04],
    [15.79, 7.118, 205.407, 14.004, 17.36, 207.84],
  ]) {
    front.door(u, 1.92, y, 2.235, 0.134, '#48443f')
    front.panel(u, 2.12, y + 2.223, y + 2.32, 0.113, '#5f5749')
    F.box(a, b, z - 0.087, z + 0.056, h - 0.144, h + 0.015, '#4b504f')
    for (const t of [a + 0.112, b - 0.112]) {
      F.bar([t, 5.16, h - 0.47], [t, z - 0.354, h - 0.092], 0.055, '#403f39')
      F.bar([t, 5.04, h + 0.03], [t, z, h - 0.093], 0.074, '#414649')
    }
  }
  // Cap the narrow cut in the half-metre terrain mesh at the masonry.
  // Its grid is rotated relative to these walls.
  for (const [a, b] of [
    [13.236, 14.234],
    [17.207, 18.294],
  ]) {
    F.box(a, b, 4.95, 9.393, 205.548, 206.381, '#cfc2ae')
    F.box(a, b, 4.95, 7.306, 206.38, 206.428, '#d1c4ae')
  }
  F.box(13.92, 17.645, 9.221, 9.85, 205.92, 206.372, '#dbcfbb')
  for (const [from, to, y] of seligSteps) {
    F.box(14.285, 17.265, from, to, 205.025, 206 + y - 0.036, '#aa9477')
    F.box(14.285, 17.265, from - 0.016, to, 206 + y - 0.036, 206 + y, '#e1d6c2')
  }
  for (const u of [14.077, 17.281]) {
    F.box(u - 0.052, u + 0.052, 4.991, 7.125, 206.423, 206.552, buff, masonry)
    F.box(u - 0.049, u + 0.049, 6.916, 7.048, 206.552, 207.763, '#46474a')
  }
  F.box(16.92, 17.353, 4.56, 5.136, 204.94, 206.55, buff, masonry)
  for (const t of [14.304, 17.227]) {
    F.box(t - 0.118, t + 0.118, 4.96, 9.18, 204.94, 206.49, buff, masonry)
    F.box(t - 0.14, t + 0.14, 4.98, 9.218, 206.49, 206.555, '#dfd1b4')
    F.bar([t, 5.22, 207.34], [t, 9.08, 207.34], 0.057, '#454c4d', 'cyl')
    for (const v of [5.26, 6.99, 9.032]) F.bar([t, v, 206.54], [t, v, 207.34], 0.052, '#454c4d', 'cyl')
  }
  for (const u of [-9.9, 9.51]) {
    F.face(
      [
        [u - 1.03, 3.76, 217.06],
        [u + 1.03, 3.76, 217.06],
        [u, 3.76, 217.86],
      ],
      '#3d3c39',
    )
    for (const d of [-1, 1])
      F.face(
        [
          [u + 1.06 * d, 3.88, 217.02],
          [u, 3.88, 217.94],
          [u, 1.76, 218.07],
        ],
        '#685e50',
      )
  }
  const passage = G.wall('z+', -4.68)
  G.box(-11.63, -5.18, -8.12, -4.68, 202.42, 212.47, buff, masonry)
  passage.pane(-8.18, 5.18, 209.42, 211.98, { columns: 5, tint: '#505b56', trim: '#746754' })
  flush()
  const { box, bar, wall, face } = G
  box(-5.23, 5.48, -9.08, 11.48, 201.59, 213.49, buff, masonry)
  box(-9.19, 9.24, 11.47, 16.59, 201.29, 209.72, buff, masonry)
  box(-9.19, -5.21, 9.38, 11.49, 201.29, 209.05, buff, masonry)
  box(-9.31, 9.36, 11.32, 16.74, 209.54, 209.77, pale)
  box(-3.57, 3.72, 11.42, 15.39, 209.67, 213.72, buff, masonry)
  // Both ends of the old chapel have a stepped parapet above the slate.
  function gable(v, x, rise, w, top, trim) {
    const peak = top
    face(
      [
        [x - w, v, rise],
        [x + w, v, rise],
        [x, v, peak],
      ],
      buff,
      masonry,
    )
    for (const s of [-1, 1]) {
      bar([x + s * w, v, rise], [x, v, peak], trim, pale)
      bar([x + s * w, v, rise - 0.19], [x, v, peak - 0.19], 0.119, '#b6a78f')
    }
  }
  for (const v of [-9.07, 11.49]) {
    gable(v, 0.03, 213.49, 5.4, 220.27, 0.2)
    const outer = v < 0 ? -9.42 : 11.97
    for (const s of [-1, 1]) {
      const lower = 0.03 + s * 5.52
      face(
        [
          [lower, outer, 213.35],
          [0.03, outer, 220.25],
          [0.03, outer, 221.07],
          [lower, outer, 214.15],
        ],
        buff,
        masonry,
      )
      bar([lower, outer, 214.04], [0.03, outer, 221.07], 0.24, pale)
      bar([lower, outer, 213.19], [lower, outer, 214.09], 0.33, pale)
      face(
        [
          [lower, outer, 214.05],
          [0.03, outer, 221.06],
          [0.03, v, 220.18],
          [lower, v, 213.21],
        ],
        pale,
      )
    }
    box(-0.065, 0.127, outer - 0.09, outer + 0.09, 221.01, 222.39, pale)
    box(-0.45, 0.51, outer - 0.095, outer + 0.095, 221.83, 222.02, pale)
  }
  gable(15.4, 0.07, 213.69, 3.68, 218.52, 0.213)
  for (const s of [-1, 1]) {
    const t = s * 3.75 + 0.07
    bar([t, 15.7, 214.51], [0.07, 15.7, 219.21], 0.23, pale)
    face(
      [
        [t, 15.61, 213.64],
        [t, 15.61, 214.1],
        [0.07, 15.61, 218.92],
        [0.07, 15.61, 218.22],
      ],
      buff,
      masonry,
    )
  }
  const rose = wall('z+', 15.39)
  rose.panel(0.07, 2.75, 211.81, 214.56, 0.082, pale, simple, 0.025, 'disk')
  rose.panel(0.07, 2.565, 211.903, 214.468, 0.069, '#b5a588', simple, 0.094, 'disk')
  rose.panel(0.07, 2.497, 211.937, 214.434, 0.07, '#d5c3a5', simple, 0.137, 'disk')
  rose.panel(0.07, 1.985, 212.193, 214.178, 0.06, '#252a2a', simple, 0.192, 'disk')
  rose.panel(0.07, 1.857, 212.257, 214.114, 0.069, '#293735', simple, 0.224, 'disk')
  for (let k = 0; k < 24; k++) {
    const angle = (k * Math.PI) / 12
    const at = (r) => [0.07 + Math.cos(angle) * r, 15.573, 213.186 + Math.sin(angle) * r]
    bar(at(1.023), at(1.237), 0.012, '#b19d7e')
  }
  // A later school photograph shows the restored patterned window.
  // Approximate the radial lead and shield with our own geometry.
  const glassPoint = (x, y, d = 0.304) => [0.07 + x, 15.39 + d, 213.186 + y]
  const ring = (t, r, d) => glassPoint(Math.cos(t) * r, Math.sin(t) * r, d)
  for (let k = 0; k < 24; k++) {
    const a = (k * Math.PI) / 12,
      b = a + Math.PI / 12
    const inner = (r) => [ring(a, r), ring(b, r)]
    const pane = (t) => ['#212f39', '#304548', '#314343', '#23343e'][t % 4]
    face(
      [ring(a, 0.887, 0.281), ring(b, 0.887, 0.281), ring(b, 0.681, 0.281), ring(a, 0.681, 0.281)],
      pane(k),
    )
    face(
      [glassPoint(0, 0, 0.286), ring(a, 0.646, 0.286), ring(b, 0.646, 0.286)],
      k === 0 || k === 11 || k === 12 || k === 23 ? '#665332' : '#303c39',
    )
    bar(...inner(0.668), 0.032, '#9b9b8d')
    bar(...inner(0.909), 0.043, '#1d2628')
    if (k % 2 === 0) bar(ring(a, 0.655), ring(a, 0.91), 0.033, '#777873')
  }
  for (const sign of [-1, 1]) {
    const rim = [
      [0, 0.511],
      [0.18, 0.374],
      [0.416, 0.339],
      [0.374, 0.012],
      [0.327, -0.137],
      [0.203, -0.316],
      [0, -0.47],
    ]
    const at = ([u, v]) => glassPoint(sign * u, v, 0.334)
    for (let i = 1; i < rim.length; i++) bar(at(rim[i - 1]), at(rim[i]), 0.06, '#c1bfa7')
    bar(at([0, 0.02]), at([0.284, -0.211]), 0.043, '#c1bfa7')
    bar(at([0.387, 0]), at([0.9, 0]), 0.034, '#888878')
    for (const y of [-1, 1]) bar(at([0.291, 0.235 * y]), at([0.487, 0.426 * y]), 0.022, '#848377')
  }
  bar(glassPoint(0, 0.51, 0.334), glassPoint(0, 0.02, 0.334), 0.044, '#c7c5b2')
  for (const s of [-1, 1]) {
    const side = wall(s > 0 ? 'x+' : 'x-', s > 0 ? 5.48 : -5.23)
    for (const v of [-7.36, -3.01, 1.37, 5.78, 9.26]) {
      side.panel(v, 0.43, 205.6, 213.51, 0.28, '#c9b899', masonry)
      side.panel(v, 0.51, 213.43, 213.66, 0.36, pale)
    }
    for (const t of [-5.18, -0.84, 3.57, 7.7]) {
      side.panel(t, 1.35, 210.42, 211.77, 0.085, pale, simple, 0, 'disk')
      side.panel(t, 1.06, 210.56, 211.62, 0.095, '#52606a', glass, 0.044, 'disk')
      side.pane(t, 1.09, 207.13, 211.01, { rows: 3, trim: dark, tint: '#48535a', columns: 2 })
    }
    side.panel(0.97, 20.67, 213.18, 213.48, 0.31, '#b1a186')
  }
  const lobby = wall('z+', 16.59)
  lobby.panel(0, 18.47, 205.63, 206.214, 0.142, '#d6d0c1')
  lobby.panel(0, 18.53, 209.51, 209.717, 0.217, '#574d41')
  for (const t of [-7.614, -5.415, 7.14]) {
    lobby.panel(t, 1.639, 207.383, 209.032, 0.137, pale)
    for (const d of [-1, 1])
      for (const y of [207.524, 208.15, 208.777])
        lobby.panel(t + d * 0.806, 0.318, y, y + 0.251, 0.152, '#e6d6bf')
    lobby.pane(t, 1.224, 207.453, 208.895, {
      trim: '#403a37',
      tint: '#3e504a',
      columns: 2,
      rows: 3,
      offset: 0.12,
      frame: 0.042,
    })
  }
  for (const t of [-8.893, 8.97]) lobby.panel(t, 0.109, 206.196, 209.674, 0.194, '#473e35')
  for (const [a, b, y, width] of chapelFlight) {
    box(-0.21 - width, -0.21 + width, a, b, 205.74, 206 + y - 0.028, '#b4a993')
    box(-0.21 - width, -0.21 + width, a, b + 0.016, 206 + y - 0.028, 206 + y, '#e4d9c6')
  }
  // A single dark door and canopy under the round window.
  lobby.panel(-0.21, 1.42, 206.46, 208.84, 0.11, '#483625')
  lobby.panel(-0.21, 1.2, 206.52, 208.72, 0.116, '#584132')
  for (let j = 0; j < 4; j++)
    lobby.panel(-0.21, 0.99, 207.43 + 0.295 * j, 207.68 + 0.295 * j, 0.134, '#324239', glass)
  lobby.panel(-0.67, 0.049, 207.23, 207.54, 0.19, C.aluminum)
  lobby.panel(-0.21, 1.51, 206.45, 206.54, 0.28, C.limestone)
  lobby.panel(-0.22, 2.86, 209.07, 209.22, 1.13, dark)
  for (const x of [-1.51, 1.09]) {
    for (const v of [17.39, 17.56]) box(x - 0.033, x + 0.033, v - 0.033, v + 0.033, 206.4, 209.11, dark)
    box(x - 0.063, x + 0.063, 16.57, 17.72, 208.97, 209.09, dark)
  }
  for (const s of [-1, 1]) {
    const x = -0.21 + s * 0.964
    G.part(x, 19.57, 206.55, 0.44, 0.44, 0.29, '#d9c5a1', simple, 0, 'trunk', Math.PI)
    G.part(x, 19.57, 206.69, 0.47, 0.47, 0.056, '#ead7ba', simple, 0, 'cyl')
    G.part(x, 19.57, 206.72, 0.386, 0.386, 0.013, '#69503c', simple, 0, 'cyl')
    for (let j = 0; j < 13; j++) {
      const t = j * 2.4,
        d = j * 0.016
      G.part(
        x + Math.sin(t) * d,
        19.57 + Math.cos(t) * d,
        206.852 - d * 0.51,
        0.178,
        0.127,
        0.186,
        j % 2 ? '#647734' : '#8f9a44',
        simple,
        t,
        'bud',
        0.3,
      )
    }
  }
  flush()
}
