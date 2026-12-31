import { blocks } from './layout.js'
import { colors as C, frame, range } from './construction.js'

// Exterior only. The horizontal courses, side lights, split glazing and
// roof overhang are visible in the September 2025 courtyard photograph.
// The survey resolves the bands and projected bay more reliably than
// the individual bars. All trim sizes are visual estimates in metres.
const metal = '#c4cdce',
  dark = '#596469',
  plate = '#c6c6bf',
  inset = '#242c2d'
const levels = [207.84, 208.91, 209.98, 211.05, 212.12]
export function studentTower(art, { pale, base, band }) {
  const { wall, box, bar, face } = frame(art)
  const { glass, simple, masonry, buffBrick } = art
  const front = blocks.tower.x + blocks.tower.w / 2
  const east = wall('x+', front)
  const { panel, pane } = east
  const plinth = 0.212
  const podium = wall('x+', front + plinth)
  box(-9.58, front, -5.44, 5.46, 205.24, 213.27, base, buffBrick)
  box(-9.58, front, -5.44, 5.46, 213.27, 225.46, pale, masonry)
  for (const s of [-1, 1]) {
    const end = s > 0 ? 5.46 : 5.44
    const width = end - 1.385
    panel(s * (1.385 + width / 2), width, 205.31, 213.23, plinth, base, buffBrick)
    panel(s * 1.241, 0.291, 206.37, 209.57, plinth, base, buffBrick)
    for (const y of levels) podium.panel(s * 3.428, 4.077, y, y + 0.056, 0.01, band)
    for (const y of [207.84, 208.91]) podium.panel(s * 1.24, 0.295, y, y + 0.056, 0.011, band)
    const outer = wall(s > 0 ? 'z+' : 'z-', s * end)
    outer.panel(-4.907, 9.358, 205.86, 207.393, 0.046, '#e5dbc5')
    for (const y of levels) outer.panel(-4.921, 9.38, y, y + 0.056, 0.018, band)
    outer.panel(-4.982, 9.115, 221.39, 221.47, 0.024, '#baab90')
    outer.panel(-5.011, 9.14, 225.347, 225.492, 0.056, '#d8cdb5')
    const lower = 1.084
    const colors = ['#e2d5bd', '#e5d9c2', '#e7d9bf', '#e0d4bc']
    panel(s * (lower + end) * 0.5, end - lower, 205.69, 207.403, plinth + 0.016, '#ada48e')
    range(lower, end, 4, (z, i) =>
      panel(s * z, (end - lower) * 0.25 - 0.012, 205.72, 207.389, plinth + 0.031, colors[i]),
    )
    panel(s * 1.09, 0.038, 206.399, 209.54, plinth + 0.011, '#918672')
    panel(s * 1.53, 0.133, 213.26, 225.48, 0.175, '#e4d5ae', masonry)
    panel(s * 3.46, 3.91, 221.39, 221.47, 0.03, '#beaa8c')
    panel(s * 3.46, 3.96, 225.35, 225.49, 0.064, '#dfd4b9')
    panel(s * 5.395, 0.123, 213.25, 225.46, 0.048, '#dac9a5', masonry)
  }
  // Two small grilles and the return of the pale plinth follow the
  // short flight in the 2024 panorama. The recess depth is estimated.
  for (const s of [-1, 1]) {
    const side = wall(s > 0 ? 'z+' : 'z-', s * (s > 0 ? 5.46 : 5.44))
    for (const u of [-1.75, -3.51]) {
      side.panel(u, 0.302, 207.551, 207.787, 0.041, '#514d46')
      side.panel(u, 0.258, 207.576, 207.761, 0.043, '#262828')
      for (let j = 0; j < 5; j++)
        side.panel(u, 0.255, 207.582 + j * 0.037, 207.596 + j * 0.037, 0.058, '#928879')
    }
  }
  // Narrow side lights continue the transom down both stone reveals.
  // The handles stand proud of the meeting stiles at hand height.
  pane(0, 2.124, 206.406, 209.505, {
    offset: 0.013,
    trim: metal,
    frame: 0.06,
    tint: '#1c292b',
    sill: false,
  })
  for (const s of [-1, 1]) {
    panel(s * 0.873, 0.097, 206.412, 209.5, 0.114, metal, simple, 0.056)
    panel(s * 0.424, 0.812, 206.406, 206.594, 0.107, metal, simple, 0.052)
    panel(s * 0.449, 0.756, 207.397, 207.465, 0.065, '#8e9997', simple, 0.043)
    panel(s * 0.042, 0.079, 206.409, 208.616, 0.092, metal, simple, 0.057)
    panel(s * 0.068, 0.019, 206.6, 208.476, 0.028, dark, simple, 0.143)
    for (const y of [207.265, 207.747])
      panel(s * 0.096, 0.071, y - 0.035, y + 0.035, 0.044, dark, simple, 0.147)
    bar([front + 0.239, s * 0.096, 207.264], [front + 0.239, s * 0.096, 207.75], 0.03, '#bebdba', 'cyl')
    for (const y of [207.265, 207.747])
      bar([front + 0.108, s * 0.096, y], [front + 0.239, s * 0.096, y], 0.028, '#858c87', 'cyl')
    for (const y of [206.63, 207.44, 208.211])
      panel(s * 0.875, 0.027, y, y + 0.106, 0.025, '#d1d1c9', simple, 0.17)
  }
  panel(0, 2.159, 208.507, 208.638, 0.128, metal, simple, 0.057)
  panel(0, 2.146, 208.634, 208.663, 0.092, dark, simple, 0.066)
  panel(0, 2.175, 206.394, 206.423, 0.324, '#868880')
  panel(0, 3.059, 209.525, 209.818, 0.365, C.limestone)
  panel(0, 2.776, 209.825, 210.637, plinth - 0.019, base, buffBrick)
  const bricks = ['#cfa970', '#d6aa6f', '#dcbb89', '#d7b47c', '#ddba82']
  for (let row = 0; row < 3; row++)
    range(-1.38, 1.38, 34, (z, i) =>
      panel(
        z,
        0.073,
        209.838 + 0.261 * row,
        210.09 + 0.261 * row,
        plinth + 0.002,
        bricks[(i * 7 + row + i * row) % 5],
      ),
    )
  panel(0, 2.942, 210.615, 210.747, 0.324, '#ddd1b9')
  panel(0, 2.752, 210.75, 213.08, 0.047, '#84734f')
  pane(0, 2.316, 210.756, 213.052, {
    columns: 2,
    frame: 0.062,
    offset: 0.054,
    sill: false,
    trim: dark,
    tint: '#213233',
  })
  podium.letters(-3.19, 2.272, 208.47, 0.286, 'STUDENT CENTER', '#987451', 0.011)
  podium.letters(-3.16, 2.272, 208.5, 0.286, 'STUDENT CENTER', '#eeefe6', 0.031)
  podium.panel(-1.58, 0.141, 207.71, 207.994, 0.062, '#373d40')
  podium.panel(-1.58, 0.088, 207.85, 207.883, 0.076, '#aaa292')
  podium.panel(-1.58, 0.141, 208.324, 208.58, 0.043, '#e2dfd0')
  podium.panel(-1.44, 0.159, 209.306, 209.614, 0.136, '#d5d5cb')

  // Four tall front lites. The outer two turn the corners and share a
  // rail pattern with the short sides rather than the middle pair.
  panel(0, 3.51, 213.175, 220.47, 1.424, inset)
  panel(0, 3.13, 212.878, 213.213, 1.329, dark)
  panel(0, 3.104, 212.813, 212.984, 1.312, plate)
  const shared = [216.387, 217.031, 217.672]
  const outer = [214.334, ...shared, 218.503]
  pane(0, 3.353, 213.431, 220.317, {
    columns: 4,
    rails: shared,
    offset: 1.437,
    trim: metal,
    tint: '#364e56',
    frame: 0.073,
    sill: false,
  })
  for (const s of [-1, 1]) {
    const side = wall(s === 1 ? 'z+' : 'z-', s * 1.756)
    side.pane(0.27, 1.384, 213.42, 220.322, {
      trim: metal,
      sill: false,
      rails: outer,
      tint: '#334851',
      frame: 0.068,
    })
    for (const y of [214.334, 218.503])
      panel(1.257 * s, 0.834, y - 0.032, y + 0.032, 0.086, metal, simple, 1.475)
    for (const y of [215.753, 219.727])
      panel(0.419 * s, 0.834, y - 0.031, y + 0.031, 0.081, metal, simple, 1.475)
    panel(s * 1.711, 0.092, 213.324, 220.427, 0.143, metal, simple, 1.409)
    panel(s * 0.077, 0.077, 213.368, 220.36, 0.138, plate, simple, 1.503)
  }
  for (const y of [213.272, 220.486]) {
    panel(0, 3.595, y - 0.178, y + 0.172, 1.615, '#a6aaaa')
    panel(0, 3.614, y - 0.195, y - 0.134, 1.63, dark)
    panel(0, 3.652, y + 0.144, y + 0.181, 1.682, plate)
  }
  panel(0, 3.745, 220.655, 220.721, 1.793, '#5f6363')
  panel(0, 3.769, 220.717, 220.744, 1.811, '#acaaa2')
  range(-1.761, 1.761, 9, (z) => panel(z, 0.058, 220.741, 220.793, 0.544, '#50565a', simple, 1.19))

  // The ribbed underside follows the surveyed butterfly fold. Glass
  // rises to the sloping eaves separately on either side of the crease.
  const roof = (z) => 227.408 + 0.1475 * Math.abs(z)
  pane(0, 2.91, 220.634, 227.516, {
    offset: 0.045,
    columns: 4,
    trim: metal,
    frame: 0.064,
    tint: '#203442',
    rails: [223.424, 223.817, 224.857, 225.318],
    sill: false,
  })
  for (const s of [-1, 1]) {
    panel(s * 1.499, 0.095, 220.69, 227.612, 0.098, '#dcdad0', simple, 0.033)
    const edge = 4.96 * s
    const crown = wall(s > 0 ? 'z+' : 'z-', edge)
    crown.pane(-4.392, 6.862, 225.442, roof(edge), {
      columns: 6,
      trim: dark,
      frame: 0.074,
      tint: '#233642',
      sill: false,
    })
    const wing = [
      [-0.847, 1.458 * s, 225.411],
      [-0.847, edge, 225.411],
      [-0.847, edge, roof(edge)],
      [-0.847, 1.458 * s, roof(1.458 * s)],
    ]
    face(s < 0 ? wing : wing.reverse(), '#31424f', glass)
    for (const t of [1.463, 2.436, 3.445, 4.417, 4.96]) {
      box(-0.871, -0.732, s * t - 0.041, s * t + 0.041, 225.392, roof(t), metal)
    }
    box(-0.789, -0.692, s * 4.46 - 0.086, s * 4.46 + 0.086, 225.399, roof(4.46), '#d6dbd9')
    bar([-0.772, 1.454 * s, roof(1.454)], [-0.772, edge, roof(edge)], 0.104, dark)
    face(
      [
        [-7.85, 0, 225.439],
        [-7.85, edge, 225.439],
        [-7.85, edge, roof(edge)],
        [-7.85, 0, roof(0)],
      ],
      '#3d5362',
      glass,
    )
    face(
      [
        [-0.849, 0, 225.418],
        [-0.849, s * 1.512, 225.418],
        [front, s * 1.512, 225.418],
        [front, 0, 225.418],
      ],
      C.graphite,
    )
    face(
      [
        [-0.849, s * 1.446, 225.415],
        [front, s * 1.446, 225.415],
        [front, s * 1.446, roof(1.446)],
        [-0.849, s * 1.446, roof(1.446)],
      ],
      dark,
    )
    for (const x of [-7.78, -6.59, -5.31, -4.022, -2.746, -1.471, -0.226]) {
      bar([x, 0, roof(0) - 0.088], [x, s * 6.016, roof(6.016) - 0.088], 0.121, '#342f2b')
      bar([x, 0, roof(0) - 0.153], [x, s * 6.016, roof(6.016) - 0.153], 0.056, '#62594c')
    }
    for (let i = 1; i < 6; i++) {
      const t = s * i
      bar([-8.06, t, roof(t) - 0.013], [0.104, t, roof(t) - 0.013], 0.027, '#4d3826')
    }
    const v = s * 6.035
    box(-8.09, 0.12, v - 0.037, v + 0.037, roof(v) + 0.045, roof(v) + 0.185, '#727272')
    bar([0.124, 0, 227.529], [0.124, v, roof(v) + 0.121], 0.056, '#83847e')
  }
}
