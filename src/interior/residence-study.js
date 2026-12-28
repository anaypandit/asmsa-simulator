import { half, seed } from './model.js'
import { book, cup, navy, steel, paper, maple, ink, print, planter } from './furniture.js'
import { studyBoard, midnightPrint } from './suite-prints.js'

// An anonymous arrangement based on the public double-room photograph.
// Stationery and small illustrations are original, without names,
// personal messages or identifying photographs.
const brass = 'metal #b89054'
const blue = 'metal #1599a9'
function pencilCup(f, tone, k) {
  const noise = seed('pencil ' + k)
  f.cyl(0, 0.053, 0, 0.086, 0.106, tone)
  for (const h of [0.011, 0.026, 0.092, 0.098]) f.cyl(0, h, 0, 0.088, 0.003, '#eac47f')
  f.cyl(0, 0.107, 0, 0.079, 0.004, '#382827')
  const colors = ['#de564b', '#273257', '#eaab24', '#864877', '#37a49a', paper, navy]
  for (let j = 0; j < 12; j++) {
    const q = f.at(0, 0, j * 2.401)
    const z = 0.009 + 0.026 * noise(),
      end = z * 1.56,
      h = 0.137 + 0.075 * noise()
    q.rod([0, 0.101, z], [0, h, end], 0.009, colors[(k + j) % colors.length])
    q.rod([0, h - 0.006, end], [0, h + 0.001, end + 0.002], 0.01, j % 2 ? brass : steel)
  }
}
function wildflowers(f) {
  f.cyl(0, 0.053, 0, 0.117, 0.106, 'glaze #d0b99a')
  f.cyl(0, 0.104, 0, 0.131, 0.018, 'glaze #e3ceaa')
  for (let k = 0; k < 10; k++) {
    const q = f.at(0, 0, k * 2.4),
      y = 0.193 + 0.054 * Math.sin(k * 1.7),
      z = 0.046 + k * 0.004
    q.rod([0, 0.1, 0.01], [0, y, z], 0.005, '#4e652f')
    q.ball(0, y - 0.044, z - 0.003, 0.027, 0.073, 0.014, '#758943', 0.2, 0.702)
    const color = ['#a93254', '#d17652', '#bc527a', '#e48d8d'][k % 4]
    for (let j = 0; j < 5; j++) {
      const a = j * 2.513
      q.ball(
        0.017 * Math.cos(a),
        y + 0.009 * Math.sin(a),
        z + 0.016 * Math.sin(a),
        0.032,
        0.024,
        0.023,
        color,
        a,
      )
    }
    q.ball(0, y + 0.008, z, 0.024, 0.025, 0.021, '#deaa27')
  }
}

export function studyShelf(f, w, volumes) {
  const rail = 'metal #2a2926',
    halfWidth = w / 2 - 0.011
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      f.box(i * halfWidth, 0.959, j * 0.164, 0.018, 1.918, 0.02, rail)
      f.cyl(i * halfWidth, 0.017, j * 0.164, 0.028, 0.034, ink)
    }
  const level = (i) => 1.756 - i * 0.392
  for (let i = 0; i < 5; i++) {
    const q = f.at(0, 0, 0, level(i))
    q.box(0, -0.011, 0, w - 0.022, 0.022, 0.347, maple)
    q.box(0, -0.028, 0.162, w - 0.021, 0.012, 0.014, rail)
    for (const s of [-1, 1]) q.box(s * halfWidth, -0.028, 0, 0.023, 0.019, 0.347, rail)
  }
  f.block(0, 0, w, 0.352, 1.918)
  const top = f.at(0, 0, 0, level(0))
  top.box(0.013, 0.047, 0.005, 0.306, 0.094, 0.226, 'oak #ca914f')
  const row = top.at(0.003, -0.013, -0.048, 0.094)
  row.box(0, 0.068, -0.022, 0.211, 0.136, 0.018, ink)
  print(row.at(0, 0.002, 0, 0.069), 0.191, 0.119, 7)
  wildflowers(top.at(0.163, -0.026))
  for (let j = 0; j < 4; j++) {
    const q = top.at(-0.304 + 0.051 * j, 0.032 + (j % 2) * 0.029)
    const h = [0.064, 0.104, 0.148, 0.079][j]
    q.cyl(0, h / 2, 0, 0.043, h, ['#2d3029', '#847c52', '#839446', '#ce972a'][j])
    q.cyl(0, h * 0.45, 0, 0.044, h * 0.38, '#e6dbbe')
    q.cyl(0, h + 0.007, 0, 0.04, 0.014, j % 2 ? brass : paper)
  }
  const second = f.at(0, 0, 0, level(1))
  const flask = second.at(-0.297, 0.057)
  flask.cyl(0, 0.09, 0, 0.083, 0.18, blue)
  flask.cyl(0, 0.187, 0, 0.077, 0.023, '#125b69')
  flask.cyl(0, 0.203, 0, 0.057, 0.024, '#9ab432')
  flask.cyl(0, 0.222, 0, 0.023, 0.031, '#abb950')
  book(second.at(-0.102, 0.032, -0.052), 0.225, navy, 0.021, 0.148)
  second.rod([-0.18, 0.033, 0.097], [0.007, 0.033, 0.087], 0.011, '#c44a34')
  second.box(0.201, 0.032, 0, 0.207, 0.064, 0.159, '#d8bd89')
  const art = second.at(0.204, -0.081, -0.061, 0.064)
  art.box(0, 0.148, 0, 0.218, 0.294, 0.031, ink)
  art.panel(0, 0.148, 0.017, 0.211, 0.283, 'double-sky-print', midnightPrint)
  const third = f.at(0, 0, 0, level(2))
  const mirror = third.at(0.226, -0.048, -0.15)
  mirror.cyl(0, 0.012, 0, 0.126, 0.024, rail)
  mirror.cyl(0, 0.098, 0, 0.014, 0.171, rail)
  mirror.cylinder(0, 0.247, 0, 0.18, 0.019, 0.18, brass, 0, half)
  mirror.roundMirror(0, 0.247, 0.012, 0.157)
  cup(third.at(0.096, 0.08, -1.162), 'glaze #ece8df')
  third.cyl(-0.054, 0.039, 0.047, 0.082, 0.078, 'glaze #303f59')
  third.cyl(-0.054, 0.078, 0.047, 0.072, 0.005, '#1e2430')
  for (const i of [2, 3]) {
    const q = f.at(i === 2 ? -0.213 : -0.006, 0.007, 0, level(i))
    q.box(0, 0.082, 0, 0.204, 0.164, 0.279, 'fabric #b7a995')
    q.box(0, 0.156, 0, 0.211, 0.024, 0.284, 'fabric #a59986')
    q.box(0, 0.114, 0.14, 0.063, 0.027, 0.008, 'metal #67594c')
    q.box(0, 0.171, 0, 0.179, 0.016, 0.235, '#53433b')
    for (let j = 0; j < 3; j++)
      q.box(
        0.032 * j - 0.025,
        0.16 + j * 0.017,
        0,
        0.074,
        0.038 + j * 0.029,
        0.146,
        [paper, navy, '#508c91'][j],
        0.102 * j,
      )
  }
  const base = f.at(0, 0, 0, level(3))
  volumes(base.at(0.151, 0.058), 4, 2)
  base.box(-0.236, 0.116, 0.023, 0.174, 0.232, 0.232, 'fabric #667673')
  book(f.at(-0.107, 0.03, 0, level(4)), 0.254, '#ba8255')
  // Black clamp lamp with a segmented arm and a downward cone.
  const q = f.at(-halfWidth, 0.156)
  q.box(0, 1.602, 0, 0.056, 0.086, 0.061, rail)
  q.rod([0, 1.609, 0], [-0.069, 1.659, 0.002], 0.017, ink)
  q.rod([-0.069, 1.659, 0.002], [-0.092, 1.861, 0], 0.014, ink)
  q.rod([-0.092, 1.861, 0], [-0.113, 1.849, 0.035], 0.023, ink)
  q.shadeCone(-0.14, 1.817, 0.036, 0.144, 0.084, 0.144, rail, 0, 0, -0.698)
  q.cylinder(-0.168, 1.784, 0.036, 0.141, 0.012, 0.141, ink, 0, 0, -0.698)
  q.cylinder(-0.173, 1.779, 0.036, 0.088, 0.004, 0.088, '#6e6054', 0, 0, -0.698)
  q.light(-0.207, 1.734, 0.046, 1.24, 0.341, '#ffcc7d')
}

export function windowDesk(f, height) {
  const surface = f.at(0, 0, 0, height)
  // Lean the frame back from the ledge. The bottom rests on the
  // worktop and the upper rail clears the blind by about 2 cm.
  const tilt = -0.129
  const board = surface.at(0.046, -0.143, 0, 0.485)
  board.box(0, 0, 0, 0.56, 0.974, 0.035, 'oak #372b23', 0, tilt)
  board.panel(0, 0.0024, 0.018, 0.518, 0.932, 'student-study-notices', studyBoard, 0, tilt)
  surface.box(0.046, 0.012, -0.085, 0.565, 0.024, 0.081, '#382820')
  surface.block(0.046, -0.143, 0.56, 0.164, 0.97)
  const palette = ['#466c85', '#c77739', '#9a4141']
  for (let i = 0; i < 3; i++)
    pencilCup(surface.at(-0.289 + i * 0.096, 0.042 + (i % 2) * 0.028), palette[i], i * 3)
  planter(surface.at(-0.462, -0.021), 0.173)
  planter(surface.at(-0.373, 0.079), 0.123, 37)
  surface.box(0.101, 0.039, 0.062, 0.111, 0.078, 0.139, '#343334')
  surface.box(0.105, 0.041, 0.131, 0.058, 0.017, 0.008, '#181819')
  const alarm = surface.at(0.237, 0.023)
  alarm.cylinder(0, 0.057, 0, 0.109, 0.042, 0.109, 'glaze #ddd0ba', 0, half)
  alarm.cylinder(0, 0.057, 0.022, 0.095, 0.009, 0.095, '#463938', 0, half)
  alarm.rod([0, 0.057, 0.03], [-0.024, 0.08, 0.03], 0.003, paper)
  alarm.rod([0, 0.057, 0.03], [0.01, 0.039, 0.03], 0.003, '#cd7d28')
  const q = surface.at(0.412, -0.055)
  q.cyl(0, 0.014, 0, 0.168, 0.028, ink)
  q.cyl(0, 0.029, 0, 0.064, 0.021, paper)
  q.rod([0, 0.024, 0], [0, 0.432, 0], 0.013, brass)
  q.cylinder(0, 0.416, 0, 0.031, 0.023, 0.031, steel, 0, half)
  q.rod([0.156, 0.381, 0], [-0.32, 0.475, 0.065], 0.011, brass)
  const shade = q.at(-0.307, 0.063)
  shade.cyl(0, 0.462, 0, 0.048, 0.067, brass)
  shade.shadeCone(0, 0.407, 0, 0.208, 0.067, 0.208, 'metal #d9d5ce')
  shade.cyl(0, 0.372, 0, 0.209, 0.022, 'metal #bebeb1')
  shade.cyl(0, 0.361, 0, 0.193, 0.003, 'glow #ffebc0')
  q.light(-0.304, 0.319, 0.047, 1.487, 0.914, '#ffdd95')
  surface.box(-0.285, 0.004, 0.176, 0.322, 0.008, 0.174, paper, -0.041)
  const bookAt = surface.at(-0.474, 0.161, -0.083)
  book(bookAt.at(0, 0, 0, 0.008), 0.218, navy, 0.025, 0.184)
  for (let i = 0; i < 11; i++) {
    const x = -0.075 + 0.044 * (i % 4),
      z = -0.052 + 0.048 * Math.floor(i / 4)
    bookAt.cyl(x, 0.038, z, 0.022 + 0.008 * (i % 3), 0.004, [paper, '#d69d44', '#4e9477'][i % 3])
  }
  surface.rod([-0.285, 0.015, 0.138], [-0.169, 0.015, 0.2], 0.011, '#b44d3e')
}

// The rings, layered pages and two opened covers sit just above the
// highest folds. None of the paper surfaces use scanned student work.
export function readingMaterials(f, outer, hd) {
  const g = f.at(outer + 0.058, -hd + 1.478, 0.489, 1.187)
  g.box(0, 0.004, 0, 0.471, 0.008, 0.293, '#3e5072')
  g.box(0.012, 0.017, 0.003, 0.435, 0.019, 0.279, '#f2f0e6')
  g.box(-0.066, 0.032, 0.012, 0.298, 0.01, 0.288, '#e4b61e')
  for (const xpos of [-0.179, -0.061, 0.066]) {
    const q = g.at(xpos, 0.157, half, 0.016)
    for (let j = 0; j < 13; j++) {
      const pt = (i) => [0.026 * Math.cos((i * Math.PI) / 13), 0.029 * Math.sin((i * Math.PI) / 13), 0]
      q.rod(pt(j), pt(j + 1), 0.0037, steel)
    }
  }
  for (let j = 0; j < 11; j++)
    g.box(0.162, 0.0278, -0.098 + 0.017 * j, j % 3 ? 0.096 : 0.075, 0.001, 0.0018, '#8793a7')
  g.rod([0.137, 0.04, -0.11], [0.173, 0.04, 0.062], 0.008, navy)
  const t = f.at(outer + 0.139, -hd + 2.217, 0.195, 1.227)
  t.box(0, 0.006, 0, 0.325, 0.012, 0.279, '#1c8052')
  t.box(-0.024, 0.017, 0, 0.21, 0.012, 0.239, '#fffef7')
  for (let j = 0; j < 15; j++) {
    t.box(-0.02, 0.024, -0.1 + 0.014 * j, 0.187, 0.0008, 0.001, '#acc4d4')
    t.cylinder(-0.126, 0.02, -0.104 + 0.014 * j, 0.019, 0.004, 0.019, brass, 0, half)
  }
  t.box(0.122, 0.013, -0.058, 0.043, 0.0015, 0.079, paper)
  t.rod([-0.087, 0.029, -0.097], [-0.105, 0.029, 0.107], 0.008, '#c6a659')
}
