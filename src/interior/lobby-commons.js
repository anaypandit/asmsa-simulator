// Student Center, across the lobby from the café. FA-2 locates the
// short return and two counters. The remaining furniture is estimated
// from Residential Living at ASMSA, near 1:33. Dimensions are in metres.
import { half } from './model.js'
import { book, paper, ink } from './furniture.js'

const edge = 'metal #454345'
const trim = 'metal #c6c7bf'
const dark = 'metal #433f3e'
const oak = 'oak #be884a'
const pi = Math.PI

// The upper lights meet the dropped ceiling. The darker corner
// extrusion returns to the long glazed leaf beside the mail station.
export function officeGlass(f, w, base, head) {
  const rail = 2.276
  const bay = (w - 0.055) / 6
  const joints = [-3 * bay, -2 * bay, -0.387, 0.424, 0.915, 1.771, 3 * bay]
  f.box(0, (head + base) / 2, 0, w, head - base, 0.01, 'glass #d1e1e2')
  f.box(0, 0.051, 0, w, 0.102, 0.146, trim)
  f.box(0, 0.021, 0.076, w, 0.042, 0.011, edge)
  f.box(0, head - 0.021, 0, w, 0.042, 0.144, trim)
  for (const [i, x] of joints.entries()) {
    f.box(x, rail / 2, 0, 0.055, rail, 0.144, trim)
    f.box(x, (head + rail) / 2, 0, 0.055, head - rail, 0.144, trim)
    for (const side of [-1, 1]) f.box(x + 0.028 * side, head / 2, 0, 0.012, head - 0.021, 0.029, edge)
    if (i === 1 || i === 4) {
      const run = joints[i + 1] - x
      f.box(x + run * 0.5, rail - 0.025, 0, run, 0.05, 0.109, trim)
    }
  }
  // Bronze jambs either side of the pair nearest the reception desk.
  for (const x of [0.424, 3 * bay + 0.228]) {
    const offset = x > 2 ? -0.112 : 0
    const jamb = f.at(0, offset)
    jamb.box(x, head / 2, 0.035, 0.163, head, 0.203, edge)
    jamb.box(x - 0.107, head / 2, 0.035, 0.032, head, 0.205, edge)
    jamb.box(x + 0.103, head / 2, 0.035, 0.026, head, 0.205, edge)
    jamb.box(x, head / 2, 0.143, 0.178, head, 0.014, 'metal #555253')
    jamb.block(x, 0.036, 0.231, 0.225, head, 0, 0, 'wall')
  }
}

// Slightly bowed backs sit in a stitched cover over the same square
// base as the two end stools. The wooden feet taper toward the floor.
const tweed = ['fabric #7b797d', 'fabric #817f84', 'fabric #7c7c80']
function moduleSeat(f, index, width = 0.708, stool = false) {
  const color = tweed[index % 3]
  const depth = 0.827
  const x = width / 2,
    z = depth / 2
  const cord = 'fabric #69676a'
  f.shade(0, 0, width + 0.058, depth + 0.055, 0.574)
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      const foot = f.at(s * (x - 0.087), t * (z - 0.078))
      foot.box(0, 0.014, 0, 0.083, 0.023, 0.084, 'oak #784c31')
      foot.box(0, 0.056, 0, 0.094, 0.076, 0.093, oak)
      foot.box(0, 0.091, 0, 0.112, 0.022, 0.108, 'oak #9b6a43')
      foot.shade(0, 0, 0.138, 0.135, 0.482)
    }
  f.box(0, 0.107, 0, width - 0.087, 0.045, depth - 0.083, 'fabric #37373a')
  f.soft(0, 0.279, 0, width - 0.006, 0.37, depth - 0.005, color)
  f.box(0, 0.129, z - 0.002, width - 0.053, 0.006, 0.004, cord)
  for (const s of [-1, 1]) {
    f.rod([s * (x - 0.011), 0.138, z - 0.01], [s * (x - 0.011), 0.397, z - 0.01], 0.006, cord)
    f.rod([s * (x - 0.012), 0.398, z - 0.01], [s * (x - 0.012), 0.431, z - 0.038], 0.006, cord)
  }
  if (!stool) {
    f.soft(0, 0.626, -0.29, width - 0.007, 0.464, 0.262, color, 0, -0.177)
    for (const s of [-1, 1])
      f.rod([s * (x - 0.023), 0.473, -0.157], [s * (x - 0.023), 0.821, -0.225], 0.007, cord)
    f.rod([-x + 0.054, 0.838, -0.251], [x - 0.054, 0.838, -0.251], 0.005, 'fabric #858487')
    f.at(0, 0.046).seat(0.445, 'sofa')
  }
  f.block(0, 0, width - 0.005, depth, stool ? 0.457 : 0.864)
}

function trayTable(f, width, depth, folio = false) {
  f.box(0, 0.067, 0, width - 0.103, 0.117, depth - 0.117, 'oak #553d30')
  f.soft(0, 0.324, 0, width - 0.007, 0.497, depth - 0.008, 'fabric #4d4a4c')
  f.box(0, 0.56, 0, width - 0.042, 0.034, depth - 0.042, oak)
  f.soft(0, 0.583, 0, width - 0.079, 0.013, depth - 0.078, 'oak #876543')
  const mag = f.at(0.012, folio ? 0.045 : -0.018, folio ? 0.105 : -0.144, 0.592)
  book(mag, 0.237, '#bfa780', 0.009, 0.313)
  book(mag.at(-0.013, 0.012, -0.181, 0.011), 0.217, folio ? '#5d6b75' : paper, 0.007, 0.271)
  f.block(0, 0, width - 0.007, depth - 0.006, 0.608)
  f.shade(0, 0, width, depth, 0.542)
}

// The back row faces the floor medallion. The side row leaves a
// gap to the guard below the first flight. These are plan coordinates.
export function lobbyCommons(g) {
  const x = -16.989,
    z = 2.214
  moduleSeat(g.at(-19.879, z, pi), 0, 0.82, true)
  for (let i = 0; i < 3; i++) moduleSeat(g.at(-19.106 + i * 0.708, z, pi), i)
  trayTable(g.at(x, z), 0.688, 0.826, true)
  for (let j = 0; j < 2; j++) moduleSeat(g.at(x, 1.446 - 0.708 * j, -half), j + 1)
  trayTable(g.at(x, 0.166, -half), 0.421, 0.797)
  moduleSeat(g.at(x, -0.452, -half), 1, 0.811, true)
  serviceReturn(g.at(-13.318, 4.377))
}

function serviceReturn(g) {
  const stone = 'stone #d2c9b7'
  const veneer = 'oak #a76e39'
  // A recessed writing surface on the inner side of the L.
  g.box(1.73, 0.064, 0.239, 3.278, 0.128, 0.231, ink)
  g.box(0.267, 0.067, 0.738, 0.24, 0.134, 0.816, ink)
  g.box(1.745, 0.423, 0.164, 3.329, 0.612, 0.122, veneer)
  g.box(0.142, 0.427, 0.649, 0.119, 0.636, 0.987, veneer)
  g.box(1.749, 0.743, 0.691, 3.323, 0.042, 0.692, stone)
  g.box(0.284, 0.736, 1.044, 0.398, 0.059, 0.206, stone)
  for (const x of [0.427, 3.235]) {
    g.box(x, 0.369, 0.686, 0.036, 0.72, 0.662, veneer)
    g.box(x, 0.063, 0.685, 0.053, 0.126, 0.584, edge)
  }
  g.box(1.748, 0.847, 0.225, 3.317, 0.242, 0.22, 'brushed #a29c90')
  g.box(1.739, 0.973, 0.187, 3.478, 0.018, 0.352, dark)
  g.box(1.739, 1.004, 0.187, 3.478, 0.05, 0.374, stone)
  g.box(0.188, 0.855, 0.716, 0.198, 0.242, 0.761, veneer)
  g.box(0.188, 0.997, 0.767, 0.376, 0.057, 0.787, stone)
  for (const x of [0.164, 1.093, 2.058, 3.069]) {
    g.box(x, 0.538, 0.085, 0.067, 0.858, 0.074, dark)
    g.box(x, 0.881, 0.06, 0.094, 0.173, 0.089, edge)
  }
  g.block(1.747, 0.526, 3.495, 1.052, 1.029)
  g.block(0.189, 1.089, 0.377, 0.153, 1.029)
  g.shade(1.754, 0.388, 3.572, 0.926, 0.555)
  g.shade(0.184, 0.779, 0.541, 0.778, 0.48)
  // A few loose objects in the film are too small to identify.
  const surface = g.at(0.619, 0.149, -0.092, 1.029)
  for (let j = 0; j < 3; j++)
    surface.box(
      0.018 * j,
      0.0335 + 0.067 * j,
      0,
      0.308,
      0.067,
      0.22,
      j === 2 ? paper : 'oak #cea663',
      0.046 * j,
    )
  const tray = g.at(1.135, 0.202, 0.071, 1.029)
  tray.box(0, 0.026, 0, 0.317, 0.049, 0.228, edge)
  book(tray.at(0.028, -0.012, 0.038, 0.05), 0.184, paper, 0.033, 0.209)
  for (const i of [0, 1]) {
    const q = g.at(1.754 + i * 0.369, 0.238, 0.037 * i, 1.029)
    q.cyl(0, 0.079, 0, 0.096, 0.158, i ? '#aea394' : paper)
    q.cyl(0, 0.159, 0, 0.103, 0.009, edge)
    for (let j = -1; j <= 1; j++)
      q.rod([0, 0.121, 0], [j * 0.047, 0.201 + i * 0.028, j * 0.03], 0.011, j === 0 ? '#515968' : '#a95945')
  }
  g.box(2.586, 0.866, 0.526, 0.069, 0.208, 0.051, edge)
  g.box(2.586, 1.096, 0.526, 0.479, 0.29, 0.055, ink, 0, -0.11)
  g.box(2.586, 1.096, 0.495, 0.238, 0.178, 0.027, '#32363a', 0, -0.11)
}
