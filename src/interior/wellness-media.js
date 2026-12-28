import { frame, half } from './model.js'
import { computer, chair, screen, steel, table, ink } from './furniture.js'
import { angle, diag, ft } from './wellness.js'

// ASMSA Alumni Hall sheets A9.02, A10.03 and A12.01. The illustrated
// object positions are approximate. Artwork and interfaces are original.
const gold = 'plaster #e6b957',
  gray = 'metal #343539',
  ivory = 'fabric #c4c1b8'
const at = (f, x, z, a = 0) => frame(f.model, x * ft, z * ft, a, 0, f.room)
const bay = (f, u, v, a = 0) => at(f, ...diag(u, v), angle + a)
function meshSeat(f) {
  chair(f, '#aaa99f', 'office')
  for (const s of [-1, 1]) {
    f.rod([s * 0.198, 0.596, -0.257], [s * 0.184, 0.983, -0.294], 0.027, ink)
    f.box(s * 0.133, 0.971, -0.289, 0.023, 0.174, 0.029, gray, 0, -0.12)
    f.rod([s * 0.183, 1.04, -0.286], [s * 0.183, 1.158, -0.274], 0.025, ink)
  }
  f.soft(0, 1.148, -0.253, 0.377, 0.191, 0.083, ivory, 0, 0.066)
  f.box(0, 1.157, -0.294, 0.396, 0.092, 0.025, gray)
  f.box(0, 0.858, -0.284, 0.426, 0.054, 0.033, ink)
  f.box(0, 0.732, -0.271, 0.409, 0.066, 0.037, gray)
}
function workstation(f, i, active) {
  table(f, 1.194, 0.765, 0.75, 'oak #5c5449')
  const desk = f.at(0, 0, 0, 0.751)
  computer(desk.at(0, -0.164), 'ASMSA', active)
  desk.box(-0.024, 0.003, 0.092, 0.639, 0.006, 0.271, 'rubber #27292a')
  desk.box(0.289, 0.102, -0.173, 0.119, 0.198, 0.132, ink)
  desk.cylinder(0.289, 0.114, -0.103, 0.081, 0.017, 0.081, gray, 0, half)
  desk.cylinder(0.289, 0.114, -0.091, 0.028, 0.009, 0.028, steel, 0, half)
  desk.box(0.292, 0.033, -0.099, 0.012, 0.006, 0.016, 'glow #65bad1')
  const tower = f.at(-0.359, -0.055)
  for (const z of [-0.179, 0.179]) tower.box(0, 0.023, z, 0.194, 0.046, 0.056, ink)
  tower.soft(0, 0.298, 0, 0.211, 0.509, 0.468, ink)
  tower.box(0, 0.308, 0.233, 0.163, 0.441, 0.017, gray)
  tower.box(0.008, 0.488, 0.246, 0.031, 0.006, 0.007, i % 2 ? 'glow #449fce' : 'glow #e5b655')
  for (let k = 0; k < 5; k++) tower.box(0, 0.131 + k * 0.017, 0.246, 0.124, 0.006, 0.008, ink)
  const tilt = ((i % 3) - 1) * 0.101
  meshSeat(f.at(0.018, 0.689, Math.PI + tilt))
}
function circuit(g, W, H) {
  g.scale(W / 1200, H / 600)
  g.fillStyle = '#383c3e'
  g.fillRect(0, 0, 1200, 600)
  for (const [color, x, w] of [
    ['#435a50', 505, 224],
    ['#d9ad4c', 589, 11],
    ['#a9ab97', 619, 5],
  ]) {
    g.fillStyle = color
    g.fillRect(x, 0, w, 600)
  }
  g.strokeStyle = '#ffffff19'
  g.lineWidth = 1.4
  for (let i = 0; i < 22; i++) {
    const x = (53 * i + 47) % 1200,
      y = (157 * i + 77) % 580
    g.beginPath()
    g.moveTo(x - 23, y)
    g.lineTo(x, y)
    g.lineTo(x + 49, y + 47)
    g.lineTo(x + 167, y + 47)
    g.stroke()
    g.fillStyle = '#aaa598'
    g.beginPath()
    g.arc(x, y, 3, 0, 6.283)
    g.fill()
  }
  for (const [x, y, s] of [
    [907, 204, 1],
    [786, 464, -1],
  ]) {
    g.strokeStyle = '#d9b765'
    g.lineWidth = 6
    g.beginPath()
    g.moveTo(x + 240, 300 - 195 * s)
    g.lineTo(x, 300 - 195 * s)
    g.lineTo(x, y - 34 * s)
    g.stroke()
    g.beginPath()
    for (let i = 0; i < 7; i++)
      g.lineTo(x + 34 * Math.sin((i * Math.PI) / 3), y - 34 * Math.cos((i * Math.PI) / 3))
    g.stroke()
  }
  // Original dolphin silhouette and a circular ripple.
  g.beginPath()
  g.arc(199, 285, 175, 0, Math.PI * 2)
  g.lineWidth = 10
  g.strokeStyle = '#6c8380'
  g.stroke()
  g.beginPath()
  g.moveTo(26, 325)
  g.bezierCurveTo(70, 222, 131, 213, 182, 196)
  g.quadraticCurveTo(142, 154, 96, 157)
  g.bezierCurveTo(152, 123, 194, 153, 226, 176)
  g.bezierCurveTo(287, 156, 318, 177, 341, 203)
  g.lineTo(391, 209)
  g.quadraticCurveTo(383, 238, 313, 242)
  g.lineTo(242, 249)
  g.quadraticCurveTo(249, 268, 268, 289)
  g.quadraticCurveTo(191, 279, 181, 251)
  g.quadraticCurveTo(65, 258, 26, 325)
  g.fillStyle = '#9eb0ae'
  g.fill()
  g.fillStyle = '#2e3232'
  g.beginPath()
  g.arc(319, 201, 4, 0, 6.283)
  g.fill()
  g.fillStyle = '#f3f1e7'
  g.font = '700 97px Arial'
  g.fillText('ASMSA  ESPORTS', 235, 373, 912)
}
function acousticTiles(f) {
  const palette = ['#ccbc9d', '#c0b49e', '#ece8df', '#c2bcb0', '#968e81']
  for (const s of [-1, 1])
    for (let j = -2; j <= 2; j++)
      for (let k = 0; k < 4; k++) {
        const x = s * (2.185 + j * 0.36),
          y = 1.569 + 0.415 * k + (j % 2 === 0 ? 0.209 : 0)
        const g = f.at(x, 0.084, 0, y - 0.067)
        const polygon = []
        for (let m = 0; m < 6; m++)
          polygon.push([0.236 * Math.cos((m * Math.PI) / 3), 0.236 * Math.sin((m * Math.PI) / 3), 0])
        const color = palette[(k + 2 * j + 5 + 2 * s + 3) % 5]
        g.poly(polygon, 'fabric ' + color)
        for (let i = 0; i < 6; i++) {
          const a = polygon[i],
            b = polygon[(i + 1) % 6]
          g.poly([a, b, [b[0], b[1], -0.059], [a[0], a[1], -0.059]], 'fabric #938876')
        }
      }
  screen(f.at(0, 0.071, 0, 2.164), 2.036, 'Esports', false)
}
function conference(g) {
  const w = 1.196,
    d = 3.333,
    surface = 'oak #979083'
  g.box(0, 0.739, 0, d, 0.049, w, surface)
  for (const s of [-1, 1]) {
    g.cyl((s * d) / 2, 0.737, 0, w, 0.046, surface)
    g.box(s * 1.309, 0.363, 0, 0.077, 0.725, 0.81, gray)
    g.box(s * 1.309, 0.036, 0, 0.308, 0.071, 0.95, ink)
    for (let k = 0; k < 4; k++) meshSeat(g.at((k - 1.5) * 0.901, s * 0.927, s > 0 ? Math.PI : 0.011))
    meshSeat(g.at(s * 2.605, 0, -s * half))
  }
  for (let i = -1; i <= 1; i++) g.box(0.935 * i, 0.766, 0, 0.128, 0.006, 0.061, gray)
  g.block(0, 0, d + w - 0.08, w, 0.78)
  g.shade(0, 0, d, w - 0.113, 0.45)
}
export function esports(f, H) {
  // Three banks of five monitors, plus the small station beside the
  // lobby and the separate recording desk, account for the 17 monitors.
  for (const s of [-1, 1]) {
    const wall = bay(f, s < 0 ? 35.608 : 36.584, s < 0 ? 29.018 : 57.482, s === 1 ? Math.PI : 0)
    for (const j of [-1, 1]) {
      // The two outside corners have different returns. Keep the
      // column wraps within the sloping perimeter of the room.
      const width = j === 1 ? 0.347 : 0.6
      const pilaster = wall.at((3.017 + width / 2) * j, s < 0 && j > 0 ? 0.579 : 0.241)
      pilaster.box(0, H / 2, 0, width, H, 0.435, gold)
      pilaster.block(0, 0, width, 0.426, H)
    }
    acousticTiles(wall.at(0, 0.092))
    for (let i = 0; i < 5; i++) workstation(wall.at((i - 2) * 1.205, 0.678), i, false)
  }
  const east = at(f, 127.638, 68.308, -half)
  east.panel(0, 1.667, 0.041, 6.403, 3.307, 'wellness-circuits', circuit)
  for (let j = 0; j < 5; j++) workstation(east.at((j - 2) * 1.206, 0.61), j, j === 1)
  // Boxed-in returns at the two ends of the sloping walls. There is
  // no route behind the monitor in the lobby-side niche (A12.01).
  const recess = bay(f, 21.978, 30.398)
  recess.box(0, H / 2, 0, 1.262, H, 1.005, 'plaster #dcd9cf')
  recess.block(0, 0, 1.321, 1.096, H)
  const column = at(f, 126.378, 78.487)
  column.box(0, H / 2, 0, 0.747, H, 1.207, gold)
  column.block(0, 0, 0.817, 1.223, H)
  const side = bay(f, 22.362, 32.178)
  side.box(0, H / 2, 0, 1.529, H, 0.139, 'plaster #71695e')
  side.block(0, 0, 1.546, 0.138, H)
  side.box(0, 1.394, 0.098, 1.26, 2.709, 0.104, gold)
  screen(side.at(0, 0.192, 0, 1.673), 1.103, 'Esports')
  conference(bay(f, 36.806, 43.738))
  // Recessed cuts follow the ceiling grid in A5.01. The east strip
  // wraps around one ceiling tile and returns toward the corner.
  for (const [u, v, len, angle = 0] of [
    [31.15, 36.035, 4],
    [33.07, 38.077, 4, half],
    [43.15, 36.035, 8],
    [50.99, 36.035, 8],
    [51.07, 38.08, 4, half],
    [49.145, 40.19, 4],
    [39.15, 38.035, 8],
    [43.23, 44.11, 8, half],
    [31.236, 44.11, 8, half],
    [33.15, 48.19, 4],
    [37.15, 44.19, 8],
    [37.15, 52.19, 8],
    [41.07, 50.12, 4, half],
  ]) {
    const p = bay(f, u, v, angle)
    p.box(0, H - 0.019, 0, len * ft, 0.039, 0.062, 'metal #5e5951')
    p.box(0, H - 0.041, 0, len * ft - 0.006, 0.011, 0.041, 'glow #fff6e6')
    p.light(0, H - 0.13, 0, 2.995, 0.887, '#ffe9cf', true)
  }
  // Bounce from the seating and the gable-side art wall.
  for (const s of [-1, 1]) bay(f, 44.61, 43.9 + s * 9.5).light(0, 2.431, 0, 3.868, 0.746, '#ffda9e')
  const entrance = bay(f, 25.613, 41.658)
  entrance.target(0, 0, half - 0.192, 0.071)
}
function recordingDesk(q) {
  table(q, 1.196, 0.683, 0.749, 'oak #504a42')
  const top = q.at(0, 0, 0, 0.752)
  computer(top.at(0.038, -0.173), 'Stream', true)
  meshSeat(q.at(-0.023, 0.67, Math.PI + 0.075))
  // Counterbalanced boom, grille, pop filter and camera.
  const mic = top.at(-0.492, 0.074)
  mic.cyl(0, 0.017, 0, 0.09, 0.034, ink)
  for (const x of [-0.009, 0.009]) {
    mic.rod([x, 0.028, 0], [x + 0.103, 0.531, -0.13], 0.016, gray)
    mic.rod([x + 0.103, 0.531, -0.13], [x + 0.252, 0.498, 0.069], 0.015, ink)
  }
  mic.rod([0.252, 0.498, 0.069], [0.316, 0.409, 0.093], 0.023, steel)
  mic.cyl(0.307, 0.344, 0.093, 0.076, 0.157, ink)
  mic.cyl(0.307, 0.281, 0.093, 0.067, 0.091, gray)
  mic.cylinder(0.315, 0.317, 0.191, 0.159, 0.015, 0.159, ink, 0, half)
  mic.rod([0.312, 0.427, 0.111], [0.316, 0.36, 0.186], 0.007, steel)
  top.soft(0.049, 0.497, -0.161, 0.099, 0.052, 0.038, ink)
  top.cylinder(0.049, 0.497, -0.136, 0.025, 0.021, 0.026, steel, 0, half)
  const pad = top.at(0.441, 0.082, -0.098)
  pad.box(0, 0.032, 0, 0.211, 0.06, 0.169, gray)
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++)
      pad.box(
        0.056 * i,
        0.066,
        0.043 * j,
        0.045,
        0.014,
        0.034,
        (i + j) % 2 ? 'glow #d9af5c' : 'glow #538e94',
      )
}
export function stream(f) {
  const q = bay(f, 22.32, 55.84, Math.PI)
  recordingDesk(q)
  q.box(0, 1.684, -0.535, 1.385, 3.274, 0.048, 'fabric #454748')
  for (let i = -5; i <= 5; i++)
    q.box(i * 0.119, 1.755, -0.481, 0.067, 2.628, 0.094, i === -4 ? gold : 'fabric #373b3e')
  for (const s of [-1, 1]) {
    const t = q.at(s * 0.604, -0.403)
    t.box(0, 1.476, 0, 0.045, 1.27, 0.046, 'glow #ffe7be')
    t.light(0, 1.531, 0.146, 1.445, 0.476, '#ffead3')
  }
  q.box(0, 2.466, -0.403, 1.004, 0.289, 0.049, ink)
  q.label(0, 2.466, -0.376, 0.882, 0.192, 'S T U D I O', null, '#e4d5ad')
  q.target(0, 2.197, Math.PI, 0.174)
}
