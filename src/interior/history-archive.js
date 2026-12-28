import { half, sequence, seed } from './model.js'
import { paper, ink, steel, table, lineLight } from './furniture.js'
import { bronze, oakTrim, sage, marine, stone, sides } from './history-details.js'

const enamel = 'metal #91978e',
  iron = 'metal #646e6a'
function archiveBox(f, w, d, h, k) {
  const c = ['#beaa89', '#d7cbb2', '#b7ad96', '#92826c', '#b69d79'][k % 5]
  f.box(0, h / 2, 0, w - 0.017, h - 0.008, d - 0.026, c)
  f.box(0, h - 0.039, 0, w, 0.081, d, '#d3c6ac')
  f.box(0, h * 0.425, d / 2 - 0.011, w * 0.522, h * 0.344, 0.005, paper)
  f.box(0, h * 0.628, d / 2 - 0.005, w * 0.283, 0.029, 0.012, '#685941')
  for (let j = 0; j < 3; j++) f.box(0, h * 0.47 - j * 0.018, d / 2 - 0.006, w * 0.334, 0.003, 0.004, ink)
}
function shelf(f, w, d, type, compact = false) {
  const steps = compact ? 3 : 4,
    rnd = seed([f.x, f.z])
  const n = Math.max(2, Math.floor(w / 0.566)),
    span = (w - 0.123) / n
  for (const s of sides)
    for (const j of sides) {
      const x = s * (w / 2 - 0.033),
        z = j * (d / 2 - 0.026)
      f.box(x, 1.084, z, 0.047, 2.139, 0.051, iron)
      f.box(x, 0.051, z, 0.083, 0.097, 0.088, ink)
    }
  for (let j = 0; j <= steps; j++) {
    const y = 0.169 + (1.926 * j) / steps
    f.box(0, y, 0, w - 0.034, 0.043, d - 0.031, enamel)
    f.box(0, y - 0.015, d * 0.49, w, 0.079, 0.025, iron)
    if (j === steps) continue
    for (let i = 0; i < n; i++) {
      if ((j === 2 && rnd() < 0.212) || (j > 0 && rnd() < 0.077)) continue
      const x = span * (i + 0.5 - n / 2)
      const g = f.at(x, (rnd() - 0.5) * 0.039, (rnd() - 0.5) * 0.073, y + 0.021)
      if (type === 'pantry' && (i + j) % 3) {
        for (const s of sides) {
          g.cyl(s * span * 0.204, 0.187, 0, 0.202, 0.371, paper)
          g.cyl(s * span * 0.204, 0.173, 0, 0.206, 0.172, [marine, sage, '#b3794c'][(i + j) % 3])
          g.cyl(s * span * 0.204, 0.372, 0, 0.217, 0.027, enamel)
        }
      } else if (type === 'linen') {
        for (let n = 0; n < 4; n++)
          g.soft(
            (rnd() - 0.5) * 0.023,
            0.051 + n * 0.092,
            0,
            span - 0.039,
            0.095,
            d - 0.112,
            'fabric ' + (j % 2 ? '#bdc6c3' : '#e6dac0'),
          )
      } else if (compact) {
        const h = 0.329 + 0.145 * rnd()
        g.box(0, h / 2, 0, span - 0.061, h, d - 0.119, '#a98f70')
        g.box(0, h * 0.581, d / 2 - 0.059, span * 0.451, 0.088, 0.007, paper)
        g.box(0, h + 0.003, 0, 0.052, 0.005, d - 0.124, '#d9be8f')
      } else archiveBox(g, span - 0.033, d - 0.099, 0.326, i + j)
    }
  }
  f.block(0, 0, w, d + 0.025, 2.163)
  f.shade(0, 0, w - 0.078, d - 0.055, 0.432)
}
function drawers(f, w, n) {
  const span = w / n
  for (let i = 0; i < n; i++) {
    const g = f.at(span * (i + 0.5 - n / 2), 0)
    g.box(0, 0.728, 0, span - 0.025, 1.452, 0.639, 'metal #898e83')
    for (let j = 0; j < 4; j++) {
      const h = 0.238 + j * 0.338
      g.box(0, h, 0.325, span - 0.046, 0.326, 0.027, '#ada898')
      g.box(0, h + 0.067, 0.347, 0.152, 0.072, 0.016, bronze)
      g.box(0, h + 0.066, 0.357, 0.131, 0.055, 0.009, paper)
      for (const x of [-0.071, 0.071]) g.box(x, h - 0.023, 0.35, 0.022, 0.031, 0.044, steel)
      g.box(0, h - 0.023, 0.371, 0.177, 0.034, 0.043, steel)
    }
  }
  f.block(0, 0.031, w, 0.719, 1.452)
}

function galleryStore(f, w, d, H, type) {
  const a = w / 2,
    b = d / 2
  for (const s of sides) {
    sequence(-9.503, 11.26, 5, (z, i) => {
      const g = f.at((a - 0.691) * s, z, -s * half)
      shelf(g, 3.659, 0.831, type, true)
      if (i % 2 === 0) g.box(0, 0.052, 0.45, 3.725, 0.097, 0.067, iron)
    })
    for (const z of [-5.353, 3.742]) {
      const g = f.at(1.621 * s, z, -s * half)
      shelf(g, 3.136, 0.857, type, true)
    }
  }
  sequence(-10.271, 11.617, 6, (z) => lineLight(f.at(0, z), 2.259, H, 0.191))
  f.target(0.131, b - 1.866, Math.PI + 0.067, 0.153)
}
function stores(f, w, d, H, type) {
  if (d > 24) {
    galleryStore(f, w, d, H, type)
    return
  }
  const a = w / 2,
    b = d / 2,
    archive = type === 'archive'
  if (d < 3.2 && w > 8) {
    for (let i = -1; i <= 1; i++) shelf(f.at(i * w * 0.312, -b + 0.548), w * 0.293, 0.779, type, true)
    f.target(-a + 0.889, 0.826, half + 0.331, 0.134)
    return
  }
  if (w > 14 && d > 10) {
    // Clear cross-aisles at the ends and a continuous central opening.
    for (const s of sides) {
      const side = f.at(s * (a - 0.705), 0, -s * half)
      for (const k of [-1, 0, 1]) shelf(side.at(k * 3.529, 0), 3.29, 0.78, type, true)
      for (let j = 0; j < 2; j++) {
        const x = s * (1.606 + j * 2.476)
        for (const z of [-1.996, 1.993]) shelf(f.at(x, z, -s * half), 3.753, 0.809, type, !archive)
      }
    }
    for (const s of sides) if (archive || s > 0) drawers(f.at(s * 4.109, -b + 0.631), 3.977, 6)
    if (archive) {
      const g = f.at(3.764, b - 1.535)
      table(g, 3.07, 0.924, 0.862, oakTrim)
      for (let i = -1; i <= 1; i++)
        archiveBox(g.at(i * 0.852, 0.03, 0.127 * i, 0.866), 0.559, 0.478, 0.334, i + 1)
    }
    f.target(0.256, b - 0.847, Math.PI - 0.192, 0.144)
    return
  }
  if (w > 12) {
    const n = Math.floor(w / 3.79)
    sequence(-a + 2.044, a - 2.044, n, (x, i) => {
      if (f.room.id.endsWith('-pantry') && Math.abs(x + 3.49) < 2.21) return
      shelf(f.at(x, -b + 0.611), 3.474, 0.789, type, i % 2 === 0)
    })
    for (const s of sides) shelf(f.at(s * (a - 0.716), 0.594, -s * half), d - 2.258, 0.834, type, true)
    if (d > 6)
      for (const s of sides) {
        const g = f.at(s * (a * 0.517), 0.21)
        table(g, 2.724, 0.993, 0.878, oakTrim)
        for (let k = -1; k <= 1; k++)
          archiveBox(g.at(k * 0.821, 0.015, 0.121 * k, 0.881), 0.572, 0.504, 0.33, k + 3)
      }
    f.target(-0.219, b - 0.579, Math.PI + 0.177, 0.201)
    return
  }
  if (f.room.id === 'l1-court-end-1') {
    for (const s of sides) shelf(f.at(s * (a - 0.634), 0, -s * half), 3.425, 0.783, type, true)
  } else if (d > 10) {
    for (const s of sides)
      sequence(-3.866, 3.866, 3, (z) =>
        shelf(f.at(s * (a - 0.614), z, -s * half), 3.157, 0.679, type, true),
      )
  } else {
    const n = w > 7 ? 2 : 1
    sequence(-a + 1.954, a - 1.954, n, (x) =>
      shelf(f.at(x, -b + 0.605), Math.min(3.402, w - 1.004), 0.735, type, true),
    )
    if (w > 6)
      for (const s of sides) {
        const g = f.at(s * (a - 0.624), 0.487, -s * half)
        if (archive) drawers(g, d - 2.617, Math.max(2, Math.floor((d - 2.617) / 0.701)))
        else shelf(g, d - (f.room.id === 'l1-annex' ? 2.915 : 2.394), 0.626, type, true)
      }
  }
  f.target(0.023, b - 0.616, Math.PI + 0.116, 0.228)
}
function loft(f, w, d, H) {
  const a = w / 2,
    b = d / 2
  sequence(-a + 1.913, a - 1.91, 5, (x) => {
    f.box(x, H - 0.118, 0, 0.164, 0.206, d - 0.222, iron)
    for (const s of sides) {
      const z = s * (b - 0.369)
      f.box(x, H * 0.5, z, 0.254, H, 0.274, 'stone #918776')
      f.block(x, z, 0.261, 0.279, H)
      f.beam([x, H - 0.938, z], [x, H - 0.104, z - 1.14 * s], 0.144, iron)
    }
    lineLight(f.at(x, 0, half), 1.944, H, 0.355)
  })
  // The closed metal-clad bays are scenery. The assessment places a
  // boiler room at roof level without documenting its former interior.
  for (const s of sides) {
    const side = f.at(s * (a - 0.667), 0, -s * half)
    sequence(-4.847, 4.847, 3, (t) => {
      if (t === 0 && s > 0) return
      const g = side.at(t, 0)
      g.box(0, 1.379, 0, 4.122, 2.749, 0.958, 'metal #757c73')
      g.box(0, 0.154, 0, 4.222, 0.302, 1.067, stone)
      for (let j = -1; j <= 1; j++) {
        const k = g.at(j * 1.309, 0.489)
        k.box(0, 1.539, 0, 1.283, 2.234, 0.056, '#8d938a')
        for (let n = 0; n < 8; n++) k.box(0, 2.361 - 0.041 * n, 0.037, 1.016, 0.017, 0.026, iron)
      }
      g.block(0, 0, 4.239, 1.069, 2.75)
    })
  }
  for (const z of [-3.921, 3.921]) shelf(f.at(0, z), 3.512, 0.777, 'stores', true)
  f.target(a - 1.733, -0.655, -half + 0.173, 0.16)
}
// Shelving islands leave a clear cross-aisle and circulation around
// the perimeter. Contents are plain, unmarked boxes.
function repository(f, w, d) {
  const a = w / 2,
    b = d / 2
  if (w >= 10) {
    const n = Math.floor((w - 2.72) / 2.31)
    sequence(-a + 2.089, a - 2.089, n, (x, i) => {
      const compact = i % 3 === 1
      if (d > 7.52) {
        for (const s of sides) shelf(f.at(x, s * b * 0.456, half), b - 2.003, 0.799, 'archive', compact)
      } else shelf(f.at(x, 0, half), d - 2.926, 0.799, 'archive', compact)
    })
    if (d > 7.52) {
      for (const s of sides) {
        drawers(f.at(s * a * 0.518, -b + 0.527), 4.378, 6)
        const p = f.at(s * a * 0.499, b - 0.77)
        table(p, 2.772, 0.832, 0.873, oakTrim)
        for (let i = 0; i < 3; i++)
          archiveBox(p.at((i - 1) * 0.792, 0.062, 0, 0.874), 0.531, 0.411, 0.316, i + 2)
      }
    }
    f.target(-a + 0.817, d > 7.52 ? 0 : b - 0.774, half + (d > 7.52 ? -0.11 : 0.173), 0.132)
  } else {
    // Compact store and clerical bays.
    const n = w > 6 ? 2 : 1
    sequence(-1.237, 1.237, n, (x, i) => shelf(f.at(x, 0, half), d - 2.587, 0.785, 'archive', i === 0))
    f.target(a - 0.674, b - 0.623, Math.PI + (w < 4 ? 0.273 : 0.532), 0.214)
  }
}
export function storage(f, w, d, H) {
  switch (f.room.kind.slice(5)) {
    case 'deposit':
      repository(f, w, d)
      break
    case 'archive':
    case 'linen':
    case 'pantry':
    case 'stores':
      stores(f, w, d, H, f.room.kind.slice(5))
      break
    case 'loft':
      loft(f, w, d, H)
      break
    default:
      return false
  }
  return true
}
