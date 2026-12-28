import { mounted, wallGap } from './mounts.js'
import { atlas } from './wall-atlas.js'
import { studyShelf, windowDesk, readingMaterials } from './residence-study.js'
import { half, seed } from './model.js'
import { sofa, book, cup, ink, steel, maple, paper, navy } from './furniture.js'
import {
  bookSpines,
  cotton,
  bows,
  stitch,
  drape,
  fernStudy,
  jacketBack,
  journal,
  keyboard,
  lampFace,
  leaves,
  medallions,
  nightChart,
  transitStudy,
  skyPillow,
  pinboard,
  pull,
  stripes,
  terrain,
  tiles,
  weave,
} from './suite-prints.js'

// Two photographs inform the furniture and finishes. All room pairings,
// drawings, patterns and desk contents are illustrative.
const tones = ['#3a4562', '#e7e4d7', '#70795e', '#426f75', '#dcd9cf', '#8a5e59']
const hardwood = 'oak #ad7442'
const frameWood = 'oak #ad7f52'
const sides = [-1, 1]

function drawer(f, x, y, z, w, h, wood) {
  f.box(x, y, z, w, h, 0.027, wood)
  f.panel(x, y + h * 0.5 - 0.017, z + 0.0145, 0.124, 0.034, 'twin-pull', pull)
}

// The bed is centered at the origin. The outside rails face +side
// along x and the pair of low drawers opens toward the aisle.
export function bed(f, wood, side, color, tall) {
  const design = Math.max(0, tones.indexOf(color)) % 3
  const trim = design === 1 ? 'fabric #35435a' : 'fabric #b7b4a8'
  const top = tall + 0.276
  const printed = f.room.windowStudy && tall > 0.9
  for (const j of sides) {
    const post = printed && j > 0 ? tall + 0.161 : top
    for (const i of sides) {
      f.box(i * 0.486, post / 2, j * 1.032, 0.071, post, 0.081, wood)
      f.cyl(i * 0.486, post + 0.021, j * 1.032, 0.034, 0.042, wood)
    }
    for (const h of [tall - 0.24, tall + 0.157]) f.box(0, h, j * 1.032, 0.906, 0.104, 0.046, wood)
    f.box(j * 0.465, tall - 0.027, 0, 0.061, 0.076, 1.992, 'metal #343233')
  }
  const base = printed ? '#f4f3ec' : color
  const topY = tall + 0.237
  f.soft(0, tall + 0.085, 0, 0.944, 0.182, 1.99, 'fabric #e4e0d3')
  f.soft(0, tall + 0.182, 0.165, 0.936, 0.086, 1.592, 'fabric ' + base)
  f.panel(
    0,
    topY,
    0.171,
    1,
    1.604,
    'twin-top-' + (printed ? 'lawn' : color),
    (g, w, h) => cotton(g, w, h, base, printed ? bows : (g, w, h) => weave(g, w, h, design)),
    0,
    -half,
    false,
    'quilt',
  )
  const fold = printed ? '#24282b' : design === 1 ? '#35435a' : '#b7b4a8'
  f.soft(0, tall + 0.214, -0.584, 0.951, 0.064, 0.131, 'fabric ' + base, 0, 0.058)
  const foot = printed ? 0.773 : 0.715
  f.soft(0, topY + 0.019, foot, 0.934, 0.033, printed ? 0.476 : 0.31, 'fabric ' + fold)
  f.panel(
    0,
    topY + 0.046,
    foot,
    1.003,
    printed ? 0.558 : 0.321,
    'twin-throw-' + fold,
    (g, w, h) => cotton(g, w, h, fold, printed ? stitch : stripes),
    0,
    -half,
    false,
    'throw',
  )
  f.pillow(
    0,
    tall + 0.224,
    -0.781,
    0.859,
    0.173,
    0.423,
    printed ? 'fabric #4c4a45' : 'fabric #eee8dc',
    0,
    0.087,
  )
  const pillow = f.at(side * 0.087, -0.767, -side * 0.127, tall + 0.429)
  if (printed)
    pillow.panel(0, 0, 0, 0.553, 0.463, 'double-meridian', skyPillow, 0, -0.4, false, 'pillow', 0.221)
  else pillow.pillow(0, 0, 0, 0.553, 0.463, 0.221, trim, 0, -0.4)
  if (printed) {
    const blue = f.at(0.299, -0.699, -0.111, tall + 0.375)
    blue.panel(
      0,
      0,
      0,
      0.36,
      0.362,
      'double-meteor',
      (g, w, h) => skyPillow(g, w, h, true),
      0,
      -0.533,
      false,
      'pillow',
      0.224,
    )
    const bolster = f.at(0.067, -0.53, 0.173, tall + 0.383)
    bolster.panel(0, 0, 0, 0.506, 0.343, 'double-meridian', skyPillow, 0, -0.304, false, 'pillow', 0.221)
    for (let j = 0; j < 11; j++) {
      const x = 0.18 * Math.sin(7.6 * j),
        y = 0.097 * Math.cos(9.7 * j)
      const z = 0.107 - (0.012 * Math.abs(x)) / 0.18 - (0.011 * Math.abs(y)) / 0.097
      bolster.ball(x, y * 0.954 + z * 0.299, z * 0.954 - y * 0.299, 0.008, 0.008, 0.007, '#e8d2a3')
    }
  }
  const q = f.at(0, 0, -side * half)
  q.box(0, 0.027, 0, 1.824, 0.054, 0.829, 'oak #794829')
  q.box(0, 0.203, 0, 1.886, 0.298, 0.869, wood)
  for (const s of sides) drawer(q, s * 0.463, 0.196, 0.447, 0.915, 0.274, wood)
  // Clear space under the mattress is still visible above the storage.
  const bin = q.at(0.424, 0.155, 0, 0.352)
  bin.box(0, 0.107, 0, 0.579, 0.214, 0.448, 'fabric #6b6b63')
  bin.box(0, 0.205, 0, 0.587, 0.031, 0.461, '#94948b')
  bin.box(0, 0.146, 0.231, 0.129, 0.032, 0.014, ink)
  q.box(-0.122, 0.43, 0.165, 0.39, 0.156, 0.478, 'fabric #273248')
  for (let j = 0; j < 3; j++)
    q.box(
      -0.617 + j * 0.009,
      0.37 + j * 0.036,
      0.239,
      0.272,
      0.036,
      0.203,
      [navy, paper, '#4c7074'][j],
      (j - 1) * 0.074,
    )
  f.shade(0, 0, 1.03, 2.14, 0.56)
  f.block(0, 0, 1.059, 2.146, tall + 0.584)
}

function notes(f, w, k) {
  f.box(0, 0, 0, w, 0.538, 0.043, ink)
  const pattern = (k % 2) + (w < 0.6 ? 2 : 0)
  f.panel(0, 0, 0.0225, w - 0.04, 0.498, 'twin-notes-' + pattern, (g, W, H) => pinboard(g, W, H, pattern))
}

function pothos(f, color = '#bb7042') {
  f.cyl(0, 0.062, 0, 0.131, 0.124, color)
  f.cyl(0, 0.124, 0, 0.149, 0.032, color)
  f.ball(0, 0.167, 0, 0.162, 0.136, 0.137, '#425833')
  for (const s of sides) f.pebble(s * 0.074, 0.188, 0, 0.063, 0.168, 0.072, '#77944b', 0, 0.038, -s * 0.734)
  f.panel(0, 0.211, 0.073, 0.286, 0.253, 'twin-pothos', leaves)
}

// A padded wooden chair, with the optional jacket resting over the back.
function studyChair(f, wood, draped) {
  const rise = draped ? 0.031 : 0
  for (const i of sides) {
    f.beam([i * 0.191, 0, 0.186], [i * 0.191, 0.417, 0.135], 0.035, wood)
    f.beam([i * 0.191, 0, -0.16], [i * 0.191, 0.839 + rise, -0.179], 0.035, wood)
    f.box(i * 0.191, 0.367, 0, 0.036, 0.078, 0.362, wood)
  }
  f.soft(0, 0.436, 0, 0.433, 0.068, 0.415, 'fabric #393a3d')
  f.soft(0, 0.681 + rise * 0.5, -0.161, 0.385, 0.333 + rise, 0.074, 'fabric #45464a', 0, -0.096)
  if (draped) {
    const jacket = 'fabric #343342'
    f.panel(0, 0.627 + rise, -0.193, 0.496, 0.662, 'twin-jacket', jacketBack, Math.PI, 0, false, 'shirt')
    for (const i of sides)
      f.soft(i * 0.204, 0.637 + rise, -0.201, 0.085, 0.484, 0.096, jacket, 0, -0.05, i * 0.131)
  }
  f.shade(0, 0, 0.321, 0.337, 0.3)
  f.seat(0.47, 'dark')
  f.block(0, -0.009, 0.469, 0.461, 0.873 + rise)
}

function lamp(f, s) {
  const shade = s < 0 ? 'metal #cecac1' : 'metal #293032'
  const brass = 'metal #aa895c'
  f.cyl(0, 0.012, 0, 0.148, 0.024, shade)
  f.rod([0, 0.021, 0], [0, 0.39, 0], 0.015, brass)
  f.rod([-s * 0.067, 0.401, 0], [s * 0.175, 0.366, 0.057], 0.012, brass)
  f.cyl(0, 0.39, 0, 0.027, 0.027, shade)
  f.cyl(s * 0.175, 0.355, 0.057, 0.044, 0.057, brass)
  f.cylinder(s * 0.186, 0.317, 0.064, 0.136, 0.069, 0.136, shade, 0, -0.179, 0.334 * s)
  f.panel(s * 0.198, 0.284, 0.07, 0.115, 0.113, 'twin-lamp', lampFace, s * 1.08, half - 0.379, true)
  f.light(s * 0.198, 0.271, 0.07, 1.086, 0.78, '#ffd394')
}

// A narrow run of books shares one solid and illustrated spines.
// Keep the odd end volume three-dimensional and slightly shorter.
function binders(f, n, k) {
  const colors =
    k % 2
      ? ['#a15442', '#355967', '#563329', paper, '#505c48']
      : [navy, '#c9b48d', '#52665a', '#34606b', '#803928']
  const w = (n - 1) * 0.049
  const x = (w - 0.049) / 2
  f.box(x, 0.122, 0, w, 0.244, 0.176, colors[0])
  f.panel(x, 0.122, 0.089, w, 0.244, 'twin-spines-' + n + '-' + (k % 2), (g, W, H) =>
    bookSpines(g, W, H, colors.slice(0, n - 1)),
  )
  f.box(w, 0.104, -0.009, 0.047, 0.208, 0.156, colors[1])
}

// +z faces the visitor. Both desks use the same solid end panel,
// recessed plinth, three-drawer pedestal and working height.
export function desk(f, wood, k, window = false) {
  const s = k % 2 ? 1 : -1
  const study = window && f.room.windowStudy
  const top = study ? 0.798 : 0.75
  const depth = study ? 0.59 : 0.65
  f.box(0, top - 0.022, 0, 1.24, 0.044, depth, wood)
  f.box(-s * 0.584, (top - 0.044) / 2, 0, 0.043, top - 0.044, study ? 0.542 : 0.574, wood)
  f.box(-s * 0.154, top - 0.204, -0.252, 0.819, 0.322, 0.037, wood)
  f.box(s * 0.427, 0.027, 0, 0.326, 0.054, 0.53, 'oak #714e35')
  f.box(s * 0.427, (top + 0.01) / 2, -0.006, 0.35, top - 0.098, study ? 0.54 : 0.569, wood)
  for (let i = 0; i < 3; i++)
    drawer(
      f,
      s * 0.427,
      (study ? 0.173 : 0.165) + (study ? 0.23 : 0.214) * i,
      study ? 0.278 : 0.292,
      0.333,
      study ? 0.222 : 0.206,
      wood,
    )
  f.block(0, 0, 1.24, depth, top)
  if (study) {
    windowDesk(f, top)
    studyChair(f.at(-0.441, 0.594, Math.PI + 0.176), wood, true)
    return
  }
  if (window) {
    f.block(s * 0.346, -0.207, 0.45, 0.061, 1.288, 0, 0.75)
    notes(f.at(s * 0.346, -0.207, 0, 1.019), 0.449, k)
    f.box(s * 0.346, 0.763, -0.214, 0.503, 0.026, 0.136, ink)
  } else {
    // A shallow, divided hutch backs the pinboard. Its writing surface
    // stays clear of the side of the closet and of the bathroom doorway.
    const oak = 'oak #96724d'
    f.block(0, -0.179, 1.193, 0.279, 1.766, 0, 0.75)
    for (const i of sides) f.box(i * 0.581, 1.258, -0.179, 0.031, 1.016, 0.279, oak)
    f.box(0, 1.086, -0.263, 1.133, 0.672, 0.031, oak)
    notes(f.at(0, -0.226, 0, 1.09), 0.981, k)
    for (const h of [1.427, 1.753]) f.box(0, h, -0.179, 1.133, 0.026, 0.279, oak)
    f.box(-s * 0.106, 1.591, -0.179, 0.024, 0.304, 0.269, oak)
    binders(f.at(s * 0.35 - 0.097, -0.166, 0, 1.44), 5, k)
    pothos(f.at(-s * 0.329, -0.162, 0, 1.44), '#c8c1ae')
    pothos(f.at(s * 0.397, -0.172, 0, 1.766))
  }
  lamp(f.at(-s * 0.498, -0.056, 0, 0.75), s)
  const pens = f.at(s * 0.516, 0.046, 0, 0.75)
  pens.cyl(0, 0.056, 0, 0.086, 0.112, '#bc7a41')
  for (let i = -2; i <= 2; i++) {
    const shade = ['#345185', '#b36453', '#63733c', '#a14231', '#dfae44'][i + 2]
    pens.box(
      i * 0.019,
      0.148,
      0.006 * i,
      0.011,
      0.165 - (i % 2) * 0.023,
      0.011,
      shade,
      0,
      i * 0.09,
      -i * 0.088,
    )
  }
  const pad = f.at(s * 0.297, 0.094, s * 0.111, 0.75)
  pad.box(0, 0.013, 0, 0.196, 0.026, 0.244, paper)
  pad.panel(0, 0.027, 0, 0.197, 0.245, 'twin-journal', journal, 0, -half)
  if (k % 3 !== 2 && !(window && f.room.windowStudy)) {
    const laptop = f.at(-s * 0.092, 0.04, 0, 0.75)
    laptop.box(0, 0.012, 0, 0.386, 0.024, 0.257, steel)
    laptop.panel(0, 0.025, 0, 0.339, 0.206, 'twin-keyboard', keyboard, 0, -half)
    laptop.box(0, 0.141, -0.141, 0.384, 0.247, 0.016, ink, 0, -0.144)
    laptop.box(0, 0.141, -0.132, 0.363, 0.225, 0.004, '#3a535e', 0, -0.144)
  } else {
    f.box(-s * 0.09, 0.754, 0.056, 0.351, 0.008, 0.223, paper, s * 0.101)
    f.box(-s * 0.029, 0.763, 0.066, 0.011, 0.01, 0.164, ink, s * 0.538)
  }
  studyChair(f.at(-s * 0.126, 0.55, Math.PI + 0.028 * s), wood, window && k % 3 !== 0)
}

function cooler(f, wood) {
  f.box(0, 0.019, 0, 0.552, 0.038, 0.558, ink)
  f.soft(0, 0.412, 0, 0.527, 0.781, 0.515, '#282b2d')
  f.soft(0, 0.421, 0.231, 0.526, 0.748, 0.083, 'metal #bbbdb9')
  f.box(0, 0.771, 0.273, 0.447, 0.038, 0.023, ink)
  f.box(-0.087, 0.521, 0.275, 0.184, 0.123, 0.006, '#c6cfba', 0, 0, 0.159)
  f.box(-0.112, 0.572, 0.283, 0.029, 0.027, 0.016, navy)
  f.box(0, 0.809, 0, 0.532, 0.029, 0.533, wood)
  f.cyl(-0.064, 0.844, -0.027, 0.239, 0.041, ink)
  f.soft(-0.063, 1.012, -0.083, 0.221, 0.344, 0.135, ink)
  f.soft(-0.063, 1.144, 0.033, 0.22, 0.109, 0.224, 'metal #686d6c')
  cup(f.at(-0.054, 0.064, 0, 0.864), '#d7b582')
  f.block(0, 0, 0.56, 0.559, 1.204)
}

// Keep the clear area of each closet in the same walkable space as
// the bedroom. The recesses follow the handed pairs on the wing plans.
function wardrobe(f, hw, hd, side, k) {
  const { recess, closetDepth, height } = f.room
  const a = f.at(-side * (hw - 0.086), -hd + closetDepth / 2, side * half)
  const w = closetDepth - 0.201
  const H = 2.133
  const z = recess - 0.087
  const opening = Math.min(1.143, w - 0.243)
  const mid = -side * Math.min(0.19, (w - opening) * 0.31)
  const top = a.at(mid, z)
  top.box(0, (height + H) * 0.5, 0, opening, height - H, 0.083, 'plaster #e0d9ca')
  top.box(0, H, 0.012, opening + 0.068, 0.067, 0.139, 'oak #ae8860')
  for (const j of [-1, 1]) {
    const width = (w - opening) * 0.5 - mid * j
    const offset = j * (w - width) * 0.5
    a.box(offset, height * 0.5, z, width, height, 0.085, 'plaster #e0d9ca')
    top.box(j * opening * 0.5, H * 0.5, 0.008, 0.075, H, 0.124, 'oak #b79771')
    a.block(offset, z, width, 0.089, height)
  }
  a.box(0, 1.938, 0.229, w - 0.032, 0.045, 0.484, maple)
  a.rod([-w / 2, 1.791, 0.231], [w / 2, 1.791, 0.231], 0.026, steel)
  for (const j of [-1, 1]) {
    const end = a.at(j * (w / 2 - 0.063), 0.181)
    end.box(0, 1.799, 0, 0.058, 0.268, 0.389, maple)
    const tote = a.at(j * w * 0.207, 0.213)
    tote.soft(0, 2.116, 0, 0.493, 0.316, 0.369, 'fabric ' + (j < 0 ? '#8c978e' : '#b2a38e'))
    tote.box(0, 2.165, 0.188, 0.136, 0.042, 0.012, ink)
  }
  const n = 5 + (k % 4)
  for (let i = 0; i < n; i++) {
    const q = a.at(side * (w * 0.318 - 0.135 * i), 0.25, side * 0.052 * Math.sin(i))
    const c = 'fabric ' + tones[(i + k) % tones.length]
    q.box(0, 1.736, -0.018, 0.009, 0.14, 0.009, steel)
    const length = 0.556 + ((i + k) % 4) * 0.046
    const body = i % 3 ? q.box : q.soft
    body(0, 1.696 - length / 2, 0, 0.077, length, 0.337, c)
    for (const j of [-1, 1]) q.box(0, 1.519, j * 0.163, 0.067, 0.237, 0.071, c, 0, -j * 0.24)
  }
  a.block(0, 0.238, w, 0.458, 1.954)
  const bag = a.at(side * w * 0.191, 0.217)
  bag.soft(0, 0.226, 0, 0.428, 0.443, 0.352, 'fabric #343f42')
  bag.soft(0, 0.197, 0.169, 0.339, 0.244, 0.061, 'fabric #5e747c')
  for (const j of [-1, 1]) bag.rod([j * 0.065, 0.519, 0], [j * 0.065, 0.403, 0], 0.025, ink)
  bag.rod([-0.074, 0.52, 0], [0.074, 0.52, 0], 0.024, ink)
  if (recess > 1.8) {
    const back = a.at(-side * (w / 2 - 0.226), recess * 0.475, side * half)
    shelf(back, maple)
  }
}

function shelf(f, wood) {
  for (const i of [-1, 1]) f.box(i * 0.314, 0.914, 0.034, 0.035, 1.828, 0.326, wood)
  const shades = ['#c1a16c', ink, '#55655b', paper, navy, '#994439']
  for (let i = 0; i < 5; i++) {
    const y = i * 0.426 + 0.087
    f.box(0, y, 0.027, 0.612, 0.036, 0.34, wood)
    if (i % 2) {
      for (let j = 0; j < 7; j++) {
        const h = 0.212 + ((i * 4 + j) % 4) * 0.025
        f.box(
          -0.261 + j * 0.058,
          y + h / 2 + 0.018,
          0.063,
          0.055,
          h,
          0.214,
          shades[(j + i) % shades.length],
        )
      }
    } else if (i !== 4) {
      f.box(0, y + 0.1595, 0.033, 0.509, 0.283, 0.284, 'fabric #8e8677')
      f.box(0, y + 0.212, 0.182, 0.117, 0.033, 0.018, ink)
    } else {
      book(f.at(-0.172, 0.055, 0.042, y + 0.02), 0.2, '#757d69', 0.034)
      f.cyl(0.147, y + 0.095, 0.021, 0.149, 0.157, paper)
      for (let j = -2; j <= 2; j++)
        f.ball(0.148 + j * 0.04, y + 0.194, 0.024, 0.056, 0.167, 0.049, '#556e46', 0, 0.22, -j * 0.38)
    }
  }
  f.block(0, 0.029, 0.649, 0.342, 1.99)
}

function rug(f, w, d, k) {
  f.box(0, 0.006, 0, w, 0.012, d, 'carpet #6a5042')
  f.panel(
    0,
    0.013,
    0,
    w - 0.019,
    d - 0.019,
    'twin-rug-' + (k % 2),
    (g, W, H) => medallions(g, W, H, k % 2),
    0,
    -half,
  )
}

// The rail sits just beyond the working slats of the existing window.
function curtain(f, hand, k) {
  const win = f.model.windows.find((p) => p.room === f.room.id)
  if (!win) return
  const x = win.x - f.x,
    z = win.z - f.z,
    c = Math.cos(f.a),
    s = Math.sin(f.a)
  const study = f.room.windowStudy
  const a = f.at(c * x - s * z, s * x + c * z, win.a - f.a, win.head + (study ? -0.085 : 0.034))
  const reach = win.w / 2 + (study ? -0.084 : 0.069)
  for (const i of sides) a.box(i * reach, 0, 0.17, 0.02, 0.03, 0.137, steel)
  a.rod([-reach - 0.024, 0, 0.231], [reach + 0.024, 0, 0.231], 0.031, paper)
  const drop = (study ? 0.452 : 0.502) * (win.head - win.base)
  const width = study ? 1.07 : (win.w - 0.028) * (k % 3 ? 1 : 0.479)
  const edge = study ? 0.476 : (win.w - 0.028) / 2
  a.panel(
    hand * (edge - width / 2),
    -drop / 2,
    0.234,
    width,
    drop,
    'twin-curtain',
    drape,
    0,
    0,
    false,
    hand === 1 ? 'gather-r' : 'gather-l',
  )
  for (let j = 0; j < 12; j++)
    a.cyl(hand * (edge - ((j + 0.5) * width) / 12), 0.002, 0.239, 0.026, 0.042, 'metal #302f30')
}

function framedFern(f) {
  f.box(0, 0, 0.022, 0.599, 0.722, 0.044, 'oak #60361f')
  f.panel(0, 0, 0.045, 0.584, 0.706, 'twin-fern', fernStudy)
}

const atlasWidth = 1.184
function mapPrint(f) {
  const w = f.room.windowStudy ? atlasWidth : 0.938
  // Between the outside wall and the thinner internal partition,
  // the frame bridges a step in the plaster. Back up either end
  // that falls over the recess with a narrow mounting strip.
  for (const x of [-0.411 * w, 0.411 * w]) {
    const gap = wallGap(f.at(x, 0), 0.075)
    if (gap > 0.002) f.box(x, 0, -gap / 2, 0.031, 0.55 * w, gap, 'oak #775b37')
  }
  f.box(0, 0, 0.011, w, w * 0.691, 0.022, 'oak #8e6f41')
  f.panel(
    0,
    0,
    0.023,
    w - 0.025,
    w * 0.691 - 0.025,
    f.room.windowStudy ? 'double-atlas' : 'twin-terrain',
    f.room.windowStudy ? atlas : terrain,
  )
}

function starChart(f) {
  const w = f.room.windowStudy ? 1.028 : 0.972
  const h = f.room.windowStudy ? 0.722 : (w * 2) / 3
  f.panel(
    0,
    0,
    0.006,
    w,
    h,
    f.room.windowStudy ? 'double-solar' : 'twin-orbits',
    f.room.windowStudy ? transitStudy : nightChart,
  )
  for (const i of sides) f.box(0, i * (h / 2 + 0.003), 0.012, w + 0.064, 0.023, 0.024, 'oak #65371f')
}

// Narrow black frame with a light worktop, upright binders, canvas
// storage, a water bottle and a potted plant by the window.
function rack(f, w, k) {
  for (const i of sides)
    for (const j of sides) f.box(i * (w / 2 - 0.012), 0.902, j * 0.164, 0.024, 1.804, 0.024, ink)
  for (let i = 0; i < 5; i++) f.box(0, 0.066 + 0.395 * i, 0, w - 0.024, 0.024, 0.328, maple)
  for (const i of [0, 2]) {
    const bin = f.at(0, 0.015, 0, 0.078 + 0.395 * i)
    bin.box(0, 0.119, 0, w - 0.101, 0.238, 0.295, 'fabric ' + (i ? '#a49078' : '#696d71'))
    bin.box(0, 0.185, 0.151, 0.11, 0.037, 0.009, '#3f3d39')
  }
  binders(f.at(0.07 - w / 2, 0.039, 0, 0.473), Math.min(6, Math.floor((w - 0.116) / 0.049)), k)
  const bottle = f.at(0.098 - w / 2, 0.039, 0, 1.263)
  bottle.cyl(0, 0.118, 0, 0.093, 0.236, 'metal #326f72')
  bottle.cyl(0, 0.248, 0, 0.074, 0.026, '#aaba6b')
  const pile = f.at(w * 0.158, 0.009, -0.035, 1.263)
  for (let i = 0; i < 3; i++)
    pile.box(0, 0.019 + i * 0.038, 0, 0.172, 0.038, 0.213, [navy, paper, '#9b5142'][i])
  pothos(f.at(w * 0.098, 0, 0, 1.658))
  f.block(0, 0, w, 0.352, 1.804)
}

function bedside(f, k) {
  for (const s of sides) f.box(s * 0.235, 0.297, 0, 0.025, 0.594, 0.374, frameWood)
  f.box(0, 0.609, 0, 0.515, 0.03, 0.395, hardwood)
  f.box(0, 0.066, 0, 0.449, 0.028, 0.36, frameWood)
  f.box(0, 0.492, 0, 0.448, 0.204, 0.316, frameWood)
  drawer(f, 0, 0.496, 0.171, 0.437, 0.183, hardwood)
  binders(f.at(-0.167, 0.042, 0, 0.08), 4, k)
  pothos(f.at(0.099, -0.036, 0, 0.624), k % 2 ? '#b46a4a' : '#556b6d')
  f.block(0, 0, 0.515, 0.395, 0.624)
}

export function sleeping(f, w, d) {
  const k = Math.floor(seed(f.room.id + ':suite')() * 12)
  const tint = (i) => tones[(i + k) % tones.length]
  const side = f.room.mirror || 1,
    hw = w * 0.5,
    hd = d * 0.5
  const { recess, staff, galleryPair } = f.room
  const inner = -side * (hw - recess)
  const outer = side * (hw - 0.67)
  const centre = side * recess * 0.5
  wardrobe(f, hw, hd, side, k)
  curtain(f, staff ? side : -side, k)
  bed(
    f.at(outer, -hd + (galleryPair ? 1.232 : 1.287)),
    frameWood,
    side,
    tint(1),
    f.room.windowStudy ? 0.937 : 0.755,
  )
  const wallLine = f.at(side * (hw - 0.104), 0, -side * half)
  const longWall = mounted(wallLine, 0.001)
  if (staff) {
    // Storage toward the hall and a single desk at the window.
    framedFern(longWall.at(side * (-hd + 1.294), 0, 0, 1.761))
    desk(f.at(centre, hd - 0.528, Math.PI), hardwood, k + 1, true)
    cooler(f.at(side * (hw - 0.474), hd - 0.541, Math.PI), maple)
    shelf(f.at(side * (hw - 0.295), -hd + 2.895, -side * half), maple)
    const seat = f.at(inner + side * 0.696, hd - 2.577, side * half + 0.079)
    sofa(seat, 0.836, 'fabric #637065')
    rug(f.at(centre, -0.023), 1.761, 1.405, k)
    f.target(inner + side * 1.104, -hd + 0.498, 0.252 * side, 0.194)
    return
  }
  // Two high Twin XL beds along the long wall. Keep the side desk
  // inside the span between closet trim and the shared bath doorway.
  bed(f.at(outer, hd - (galleryPair ? 1.232 : 1.329)), frameWood, side, tint(3), 0.794)
  const study = f.room.windowStudy
  if (study) {
    const pendant = f.at(-0.593, 0.442, 0, f.room.height)
    pendant.box(0, -0.026, 0, 0.324, 0.052, 0.96, 'metal #dacdb6')
    pendant.box(0, -0.056, 0, 0.297, 0.042, 0.932, 'glow #fff0c0')
    pendant.light(0, -0.153, 0, 3.848, 1.499, '#ffda8b')
    f.light(-0.692, 2.196, -hd + 0.973, 2.764, 1.36, '#ffcb6c')
  }
  const underWindow = inner + side * (galleryPair ? 0.973 : study ? 0.773 : 1.041)
  // In the shallower gallery rooms, hand the drawer pedestals
  // toward the bed. The tucked chair leaves room for the drawers
  // underneath the mattress and for a turn into the closet.
  const variant = galleryPair && ((k + 5) % 2 ? 1 : -1) !== side ? k + 6 : k + 5
  desk(f.at(underWindow, -hd + (study ? 0.43 : 0.513)), hardwood, variant, true)
  if (galleryPair) {
    // The two shorter gallery rooms have just enough width for the
    // second desk between the beds. Keep the closet return open.
    desk(f.at(side * (hw - 0.451), 0, -side * half), hardwood, variant + 1)
  } else {
    const station = -hd + f.room.closetDepth + 0.713
    desk(f.at(inner + side * 0.437, station, side * half), hardwood, k)
    const left = side * underWindow + 0.62,
      right = side * outer - 0.53
    const span = study ? 0.764 : Math.min(0.736, right - left - 0.072)
    if (span > 0.328) {
      const shelves = f.at((side * (left + right)) / 2 + (study ? 0.01 : 0), -hd + (study ? 0.432 : 0.421))
      if (study) studyShelf(shelves, span, binders)
      else rack(shelves, span, k)
    }
    if (d > 5.447) bedside(f.at(side * (hw - 0.312), 0, -side * half), k)
  }
  rug(f.at(centre + side * 0.034, -0.059), 1.584, 2.161, k)

  const endWall = mounted(
    f.at(outer - side * (study ? 0.046 : 0.055), -hd + 0.104, 0, study ? 2.093 : 1.954),
    0.001,
  )
  const hallBed = longWall.at(side * (hd - 1.391), 0, 0, 1.846)
  const windowBed = study
    ? mounted(wallLine.at(side * (-hd + 1.473), 0, 0, 1.909), 0.001, 0.138, atlasWidth)
    : longWall.at(side * (-hd + 1.962), 0, 0, 1.867)
  if (study) {
    starChart(endWall)
    mapPrint(windowBed)
    framedFern(hallBed)
  } else if (galleryPair) {
    // The low windows on this return run behind the heads of the beds.
    framedFern(hallBed)
    mapPrint(windowBed)
  } else if (k % 4 === 1) {
    framedFern(hallBed)
    mapPrint(endWall)
    starChart(windowBed)
  } else {
    starChart(k % 3 ? endWall : hallBed)
    framedFern(k % 3 ? hallBed : endWall)
    mapPrint(windowBed)
  }
  const spot = side * (hd - 1.391)
  longWall.panel(spot + side * 0.723, 1.795, 0.006, 0.373, 0.644, 'twin-tiles', tiles)
  if (study) readingMaterials(f, outer, hd)
  if (k % 2) longWall.panel(spot - side * 0.782, 1.975, 0.006, 0.266, 0.451, 'twin-tiles', tiles)
  f.target(inner + side * 1.321, hd - 0.589, Math.PI - 0.133 * side, 0.174)
}
