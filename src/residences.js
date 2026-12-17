import { loungeProfile, loungeHeight } from './roofs.js'
import { switchbacks } from './terraces.js'
import { frame, colors as C, range, span } from './construction.js'
import { blocks, loungeSides } from './layout.js'
import { random } from './campus.js'

const pale = '#efe0bf',
  base = '#f4c785',
  band = '#996e49',
  trim = '#c7c6b7'
const metal = '#687372',
  blue = '#536e79',
  olive = '#889574'
export function residences(art) {
  const { wall, box, bar, face, part, shed, grade } = frame(art)
  const { glass, simple, masonry, buffBrick, flush } = art
  const rnd = random(220)
  const tint = () => ['#4f7680', '#799198', '#485e62', '#526f79', '#3e5762'][Math.floor(rnd() * 5)]

  // The two occupied wings are on the high terrace. A curtain wall at the
  // head of that court connects to the tower on the much lower lawn.
  const front = blocks.student.x + blocks.student.w / 2
  const top = (x, z) => Math.max(225.72 + 0.08591 * x, 222.73 + 0.0848 * Math.abs(z))
  shed(-23.65, front, -25.52, 25.58, 204.98, top, pale)
  box(-23.65, front + 0.026, -25.55, 25.61, 205.27, 213.28, base, buffBrick)
  const east = wall('x+', front)
  for (const s of [-1, 1]) {
    const end = 22.31 * s
    east.panel(s * 15.52, 20.06, 224.04, 224.92, 0.21, C.zinc)
    east.panel(s * 15.52, 20.1, 216.88, 217.01, 0.094, '#cfbb98')
    east.panel(s * 15.52, 20.1, 213.12, 213.32, 0.119, '#c8ad8a')
    for (const y of [207.84, 208.91, 209.98, 211.05, 212.12])
      east.panel(s * 15.55, 20.1, y, y + 0.057, 0.066, band)
    // Four regular bays, then the projecting double-height study window.
    east.pane(s * 6.48, 1.74, 213.49, 224.22, {
      columns: 2,
      rows: 6,
      trim: metal,
      frame: 0.052,
      tint: blue,
    })
    for (const offset of [9.13, 12.51, 15.88, 19.25]) {
      const t = offset * s
      east.panel(t, 1.59, 217.17, 224.19, 0.081, olive)
      ;[214.13, 217.93, 221.74].forEach((y, i) => {
        east.pane(t, i ? 1.35 : 1.12, y, y + (i ? 1.94 : 1.89), {
          tint: tint(),
          trim,
          offset: i ? 0.08 : 0,
          rails: [y + 1.41],
          frame: 0.068,
        })
        if (i) {
          east.panel(t, 1.48, y - 0.3, y - 0.15, 0.118, '#71876d', simple, 0.066)
          east.panel(t, 1.45, y + 2.02, y + 2.13, 0.14, C.cap, simple, 0.056)
        }
      })
    }
    east.pane(end, 3.22, 213.52, 216.58, { columns: 4, trim: C.graphite, tint: '#6b8889', rails: [215.56] })
    east.panel(end, 3.82, 216.96, 224.15, 1.48, metal)
    east.pane(end, 3.69, 217.09, 224.04, {
      columns: 4,
      rails: [218.02, 220.29, 220.75, 222.98, 223.56],
      tint: blue,
      trim,
      offset: 1.495,
    })
    for (const dir of [-1, 1]) {
      const out = wall(dir > 0 ? 'z+' : 'z-', end + 1.91 * dir)
      out.pane(front + 0.774, 1.38, 217.04, 224.1, {
        columns: 2,
        rows: 2,
        sill: false,
        trim,
        rails: [218.02, 220.3, 222.98],
      })
    }
    for (const y of [216.88, 220.54, 224.09]) {
      east.panel(end, 3.94, y - 0.115, y + 0.098, 1.62, y === 220.54 ? metal : trim)
    }
    east.shade(end, 4.18, 224.16, 2.27, metal)
    east.panel(end, 4.04, 216.89, 217.02, 1.79, '#777e77')
    for (const j of [-1, 1]) east.panel(end + j * 1.83, 0.139, 216.89, 224.35, 0.22, '#dadcd6', simple, 1.6)
    bar([front + 0.13, s * 24.95, 211.62], [front + 0.13, s * 24.95, 224.74], 0.122, metal, 'cyl')
  }
  flush()

  // Glass tower. The lower masonry podium, projecting glazed bay and
  // clerestory have different setbacks. The final roof is a butterfly.
  const tower = blocks.tower.x + blocks.tower.w / 2
  box(-9.58, tower, -5.44, 5.46, 205.24, 213.27, base, buffBrick)
  box(-9.58, tower, -5.44, 5.46, 213.27, 225.46, pale, masonry)
  box(-8.09, -0.83, -5.04, 5.04, 225.42, 227.54, blue, glass)
  const entry = wall('x+', tower)
  for (const s of [-1, 1]) {
    entry.panel(s * 3.308, 4.376, 205.5, 207.39, 0.17, '#e5d8bf')
    entry.panel(s * 3.308, 4.381, 207.36, 207.412, 0.195, '#c4aa8b')
  }
  for (const y of [207.84, 208.91, 209.98, 211.05, 212.12])
    for (const s of [-1, 1]) entry.panel(s * 3.344, 4.283, y, y + 0.046, 0.063, band)
  // The lower opening sits in a recess between a stone water table
  // and the pair of light bands under the projecting curtain wall.
  for (const d of [-1, 1]) {
    entry.panel(d * 1.296, 0.41, 206.34, 209.515, 0.231, '#dfbd87', buffBrick)
    entry.panel(d * 1.299, 0.409, 206.34, 207.403, 0.244, '#ddceb5')
    entry.panel(d * 1.133, 0.103, 206.39, 209.547, 0.25, '#958974')
    entry.panel(d * 1.74, 0.098, 206.49, 207.42, 0.012, '#c3b8a3', simple, 0.176)
    entry.panel(d * 3.891, 0.019, 206.403, 207.37, 0.019, '#c2b7a5', simple, 0.171)
    entry.panel(d * 5.288, 0.156, 213.39, 225.41, 0.118, '#e7d6b0', masonry)
  }
  entry.panel(0, 2.96, 209.81, 210.61, 0.07, base, buffBrick)
  for (let i = 0; i < 26; i++)
    entry.panel((i - 12.5) * 0.109, 0.103, 210.39, 210.63, 0.086, i % 3 === 0 ? '#c59959' : '#d5ab72')
  entry.panel(0, 3.039, 209.525, 209.83, 0.387, C.limestone)
  entry.panel(0, 3.013, 210.63, 210.76, 0.262, '#e1d5be')
  entry.letters(-3.083, 2.236, 208.442, 0.283, 'STUDENT CENTER', '#947658', 0.105)
  entry.letters(-3.056, 2.236, 208.474, 0.283, 'STUDENT CENTER', '#fffef9', 0.124)
  entry.door(0, 2.136, 206.4, 3.113, 0.102, '#9da5a4')
  entry.panel(0, 2.222, 208.547, 208.705, 0.17, '#abb1b0', simple, 0.082)
  entry.pane(0, 2.428, 210.779, 212.92, { columns: 2, sill: false, trim: C.bronze, tint: '#3d5653' })
  entry.panel(0, 3.04, 213.18, 225.41, 0.074, '#66665d')
  entry.panel(0, 3.41, 212.889, 213.246, 1.371, '#81796b')
  entry.panel(0, 3.026, 212.85, 212.96, 1.134, '#dbcdb8')
  entry.panel(-1.57, 0.15, 207.784, 208.075, 0.072, '#4d5051')
  entry.panel(-1.57, 0.091, 207.89, 207.939, 0.084, '#a89f81')
  entry.panel(-1.586, 0.158, 208.41, 208.65, 0.061, '#b7bfc7')
  entry.pane(0, 2.97, 220.48, 227.4, {
    columns: 4,
    offset: 0.08,
    trim: metal,
    rails: [223.73, 224.093, 224.813, 225.447],
    tint: '#305766',
    frame: 0.099,
  })
  entry.panel(0, 3.41, 213.22, 220.46, 1.44, blue, glass)
  entry.pane(0, 3.37, 213.38, 220.32, {
    columns: 4,
    offset: 1.451,
    rails: [215.807, 216.363, 217.08, 217.83, 219.71],
    tint: '#4a6979',
    trim,
    frame: 0.074,
  })
  for (const y of [213.27, 220.48]) {
    entry.panel(0, 3.56, y - 0.1, y + 0.119, 1.62, metal)
    entry.panel(0, 3.61, y + 0.061, y + 0.141, 1.77, '#b6b8b0')
  }
  for (const s of [-1, 1]) {
    const edge = wall(s === 1 ? 'z+' : 'z-', s * 5.46)
    edge.panel(-5.01, 9.26, 205.86, 207.4, 0.04, '#e6d9bf')
    for (const y of [207.84, 208.91, 209.98, 211.05, 212.12, 221.36])
      edge.panel(-5.02, 9.26, y, y + 0.064, 0.075, y > 214 ? '#d3bb94' : band)
    edge.panel(-4.9, 9.01, 225.29, 225.5, 0.134, '#d3c4a2')
    edge.panel(-4.32, 7.8, 225.51, 228.27, 0.036, blue, glass, -0.44)
    const crown = wall(s === 1 ? 'z+' : 'z-', 5.04 * s)
    crown.pane(-4.37, 6.86, 225.56, 228.1, { columns: 7, trim, frame: 0.084, tint: blue, sill: false })
    const side = wall(s === 1 ? 'z+' : 'z-', 1.705 * s)
    side.pane(0.31, 1.41, 213.37, 220.34, {
      columns: 2,
      rails: [215.83, 217.08, 218.07],
      trim,
      sill: false,
    })
    entry.panel(s * 1.68, 0.156, 213.15, 220.58, 0.202, '#d6d8cf', simple, 1.522)
    entry.panel(s * 3.39, 3.76, 221.14, 221.23, 0.101, '#cebc9a')
    entry.panel(s * 3.41, 3.92, 225.36, 225.49, 0.118, '#e7dbbf')
    // Sloping soffit and exposed roof ribs visible under the two eaves.
    for (let x = -7.6; x < 0; x += 1.11) bar([x, 0, 227.34], [x, s * 5.99, 228.21], 0.112, '#805738')
    bar([-0.69, 0, 227.31], [-0.69, s * 5.92, 228.18], 0.136, C.bronze)
    for (let i = 0; i < 3; i++)
      entry.panel(s * (1.78 + i * 1.52), 0.086, 225.43, 227.51 + 0.15 * i, 0.144, C.aluminum, simple, -0.35)
  }
  flush()

  switchbacks(frame(art))
  // Folded retaining walls frame the two inclined exterior runs. Heights
  // come from transverse point-cloud sections at the ends and the turn.
  for (const s of [-1, 1]) {
    for (const [x, z0, level, stop] of [
      [-7.21, 8.16 * s, 214.31, 211.24],
      [-5.05, 7.79 * s, 208.16, 211.19],
    ]) {
      const z1 = 17.61 * s,
        z2 = 20.83 * s
      if (x < -6) {
        box(
          x - 0.175,
          x + 0.175,
          Math.min(5.43 * s, z0),
          Math.max(5.43 * s, z0),
          205.37,
          214.31,
          base,
          buffBrick,
        )
        bar([x, 5.43 * s, 214.31], [x, z0, 214.31], 0.36, C.trim)
      } else {
        box(x - 0.175, -2.94, 7.86 * s - 0.142, 7.86 * s + 0.142, 205.34, 207.21, base, buffBrick)
        box(x - 0.175, -2.93, 7.86 * s - 0.152, 7.86 * s + 0.152, 207.21, 207.32, C.trim)
      }
      for (const delta of [-0.175, 0.175]) {
        const k = x + delta
        face(
          [
            [k, z0, 205.47],
            [k, z1, 205.47],
            [k, z1, stop],
            [k, z0, level],
          ],
          base,
          buffBrick,
        )
      }
      if (x > -6)
        box(x - 0.175, x + 0.175, Math.min(z1, z2), Math.max(z1, z2), 205.37, stop, base, buffBrick)
      for (const off of [-0.149, 0, 0.149])
        bar([x + off, z0, level], [x + off, z1, stop], 0.152, C.limestone)
      if (x > -6) bar([x, z1, stop], [x, z2, stop], 0.36, C.trim)
      else
        face(
          [
            [x - 0.175, z1, 209.98],
            [x + 0.175, z1, 209.98],
            [x + 0.175, z1, stop],
            [x - 0.175, z1, stop],
          ],
          base,
          buffBrick,
        )
    }
    box(-9.58, -4.88, 20.85 * s - 0.15, 20.85 * s + 0.15, 205.5, 211.27, base, buffBrick)
    box(-9.62, -4.74, 20.85 * s - 0.23, 20.85 * s + 0.23, 211.23, 211.36, C.trim)
    // Low coping just inside the planted border.
    const a = Math.min(7.82 * s, 20.82 * s),
      b = Math.max(7.82 * s, 20.82 * s)
    for (let z = a; z < b - 0.25; z += 0.59) {
      const y = grade(-2.96, z)
      part(-2.96, z + 0.295, y - 0.087, 0.36, 0.593, 0.49, '#beab8f')
    }
  }
  flush()

  for (const sign of [-1, 1]) {
    const pair = sign === 1 ? [blocks.south, blocks.southFront] : [blocks.north, blocks.northFront]
    const west = wall('x-', -80.57)
    const shift = 0.06
    const p = (z) => sign * z + shift
    const level = sign === 1 ? 213.13 : 213.03
    west.panel(p(23.26), 7.27, 212.42, 224.14, 0.096, '#595d62')
    for (let z = 19.74; z <= 26.82; z += 0.34) west.panel(p(z), 0.026, 213.11, 224.09, 0.118, '#797e82')
    west.pane(p(16.01), 4.14, level, 223.38, {
      columns: 4,
      rows: 3,
      trim,
      tint: blue,
      rails: [215.86, 219.17, 222.59],
    })
    west.pane(p(19.5), 1.08, level + 0.18, 223.38, { rows: 3, tint: '#627b7e', trim })
    for (const v of [13.89, 18.41]) {
      west.panel(p(v), 0.48, 212.28, 223.73, 0.84, pale, masonry)
      west.panel(p(v), 0.54, 223.69, 223.83, 0.91, C.trim)
    }
    for (const v of [15.38, 17.03]) west.panel(p(v), 0.168, level - 0.09, 223.72, 0.58, '#9caaa8')
    west.door(p(16.47), 1.84, level, 2.76, 0.159)
    west.panel(p(16.47), 2.26, level - 0.24, level - 0.013, 0.624, C.cap)
    west.panel(p(15.38), 0.149, level, 223.66, 0.71, '#a8b3b5')
    west.panel(p(16.46), 4.58, 223.41, 223.56, 0.95, metal)
    for (const y of [216.35, 219.97, 222.65])
      west.panel(p(16.12), 4.44, y - 0.062, y + 0.054, 0.321, '#66706c')
    for (const j of [-1, 1]) west.panel(p(18.41) + j * 0.42, 0.065, 216.34, 223.55, 0.915, C.aluminum)
    for (const j of [-1, 1]) {
      const u = p(16.47) + j * 1.54
      west.panel(u, 0.26, 215.42, 215.61, 0.186, C.graphite)
      west.panel(u, 0.16, 215.44, 215.52, 0.19, '#e2d8bd', art.light)
    }
    for (const [index, block] of pair.entries()) {
      const zMin = block.z - block.d / 2,
        zMax = block.z + block.d / 2
      const a = block.x - block.w / 2,
        b = block.x + block.w / 2
      shed(a, b, zMin, zMax, 205.12, (_, z) => 222.697 + 0.0848 * Math.abs(z), pale)
      box(a - 0.025, b, zMin - 0.018, zMax + 0.018, 204.24, 213.36, base, buffBrick)
      for (const outward of [true, false]) {
        const high = sign > 0 === outward
        const side = wall(high ? 'z+' : 'z-', high ? zMax : zMin)
        side.panel(block.x, block.w, 213.22, 213.47, 0.118, trim)
        side.panel(block.x, block.w, 216.83, 216.96, 0.086, '#c6ae86')
        const topBand = outward ? 224.3 : 223.1
        const offset = outward ? 1.29 - (1 - index) * 0.96 : 1.02 + (1 - index) * 1.4
        side.panel(block.x, block.w, topBand - 1.51, topBand, 0.086, outward ? '#727b7b' : '#8b4a38')
        range(a, b, 6, (t, n) => {
          if (n % 3 === 1) side.panel(t, 2.03, 217.1, topBand, 0.116, '#82916a')
          if (!outward)
            for (let i = -6; i <= 6; i++)
              side.panel(t + i * 0.336, 0.029, topBand - 1.49, topBand, 0.098, '#753e34')
          for (let j = 0; j < 3; j++) {
            const y = 214.09 + j * 3.16
            side.pane(t, j === 0 ? 1.37 : 1.58, y, y + 1.96, {
              offset: n % 3 === 1 && j ? 0.135 : j === 2 ? 0.108 : 0.006,
              rails: [y + 1.44],
              tint: tint(),
              trim,
              frame: 0.056,
            })
          }
          if (n % 2 === 1 || !outward) {
            side.panel(t - 1.84, 0.079, 213.28, topBand, 0.2, C.zinc)
            const k = outward ? 225.02 : 223.68
            bar([...side.uv(t - 1.84, 0.096), k - 1.9], [...side.uv(t - 1.84, offset), k], 0.07, metal)
          }
        })
      }
    }
    flush()
  }
  // Narrow windows and a dark band where each wing meets the lounge.
  const rear = wall('x-', -23.65)
  for (const s of [-1, 1]) {
    rear.panel(s * 8.98, 6.41, 220.93, 223.57, 0.077, '#596064')
    for (const t of [6.62, 8.92, 11.1]) {
      for (const y of [213.91, 217.67])
        rear.pane(s * t, 0.82, y, y + 2.64, { rows: 2, tint: blue, trim, frame: 0.053 })
    }
    for (const u of [6.86, 11.02]) bar([-23.79, s * 8.92, 220.87], [-23.79, s * u, 223.46], 0.078, C.zinc)
    rear.panel(s * 8.92, 0.082, 213.12, 221.07, 0.19, trim)
  }
  const lounge = wall('x-', -41.44)
  lounge.panel(0.045, 15.87, 212.44, 221.92, 0.025, '#5b6869', glass)
  lounge.pane(0.045, 15.79, 213.15, 221.61, {
    columns: 15,
    rails: [215.77, 216.32, 217.18, 218.71, 220.31, 221.21],
    tint: '#516e71',
    trim: metal,
    sill: false,
    offset: 0.036,
  })
  lounge.door(-4.36, 2.06, 213.15, 3.1, 0.19)
  lounge.panel(0.045, 15.78, 212.89, 213.16, 0.25, '#aea38c')
  lounge.panel(-4.36, 2.26, 212.99, 213.15, 0.47, C.cap)
  for (const axis of loungeSides) {
    const F = frame(art, axis)
    const side = F.wall(axis.sign === 1 ? 'z+' : 'z-', 0)
    const a = -axis.w / 2,
      b = axis.w / 2
    const height = (t) => loungeHeight(axis.x + t * Math.cos(axis.a)) - 0.118
    const cuts = [
      a,
      ...loungeProfile.map(([x]) => (x - axis.x) / Math.cos(axis.a)).filter((t) => t > a && t < b),
      b,
    ]
    for (let j = 1; j < cuts.length; j++) {
      const u = cuts[j - 1],
        v = cuts[j]
      F.face(
        [
          [u, 0, 212.44],
          [v, 0, 212.44],
          [v, 0, height(v)],
          [u, 0, height(u)],
        ],
        '#5b6869',
        glass,
      )
    }
    range(a, b, 9, (t) =>
      side.pane(t, 1.92, 213.3, Math.min(height(t - 0.953), height(t + 0.953)) - 0.126, {
        columns: 2,
        rows: 3,
        trim: metal,
        sill: false,
      }),
    )
    for (const t of [a + 0.28, -2.3, 3.67]) side.panel(t, 0.22, 213.22, height(t), 0.204, '#cfbf9f')
  }
  for (let j = 0; j <= 9; j++) {
    const y = 216.38 + j * 0.515
    lounge.panel(0.045, 15.94, y, y + 0.061, 0.43, j === 0 || j === 9 ? metal : '#797c72')
  }
  // Shallow shade above the horizontal blades, with slender outriggers.
  lounge.panel(0.045, 16.32, 221.54, 221.68, 1.36, '#4f5150')
  span(-7.83, 7.91, 6, (z) => {
    bar([-41.66, z, 220.35], [-42.71, z, 221.56], 0.064, metal)
    lounge.panel(z, 0.097, 221.46, 221.67, 1.34, metal)
  })
  span(-7.82, 7.91, 6, (z) => lounge.panel(z, 0.096, 213.32, 221.86, 0.25, metal))
  flush()
}
