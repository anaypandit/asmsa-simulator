import { half } from './model.js'
import { chalk, graphite, ink, paper, steel } from './furniture.js'
import { pocket } from './sink.js'
import { study, flecks } from './teach-art-studies.js'

const frame = 'oak #ebd9b4',
  chalky = 'oak #efe4cb',
  dark = 'metal #333336',
  chrome = 'brushed #c2c6c5'
const paints = ['#436094', '#db6553', '#cca239', '#518470', '#77486a', '#86a1bd']

export function blackChair(q, watch, board) {
  const shell = 'glaze #2d3031'
  const seat = q.seat(0.471, 'chair', watch)
  if (board) seat.board = board
  q.labBack(0, 0.676, -0.194, 0.451, 0.372, 0.109, shell)
  q.soft(0, 0.448, 0.013, 0.453, 0.046, 0.419, shell, 0, -0.039)
  for (const s of [-1, 1]) {
    q.rod([s * 0.163, 0.413, 0.174], [s * 0.163, 0.413, -0.143], 0.023, dark)
    q.rod([s * 0.163, 0.413, -0.143], [s * 0.151, 0.681, -0.207], 0.026, dark)
    for (const j of [-1, 1]) {
      const x = s * 0.215,
        z = j * 0.226
      q.rod([s * 0.163, 0.413, j * 0.142], [x, 0.016, z], 0.022, 'metal #8a8a84')
      q.cyl(x, 0.014, z, 0.034, 0.028, ink)
    }
  }
  q.block(0, -0.004, 0.458, 0.469, 0.861)
  q.shade(0, 0, 0.493, 0.46, 0.33)
}

// All the sections of the board, clips and drawing lie in the same
// tilted plane. Local v runs up the mast, n projects toward the sitter.
export function easel(q, id, drawing = false, tall = false) {
  const pitch = (tall ? 0.245 : 0.135) + (id % 3) * 0.024,
    c = Math.cos(pitch),
    s = Math.sin(pitch)
  const y0 = (drawing ? 0.671 : tall ? 0.978 : 0.785) + 0.026 * (id % 3)
  const point = (u, v, n = 0) => [u, y0 + v * c + n * s, 0.052 - v * s + n * c]
  const plank = (x, v, n, w, h, d, mat) => q.box(...point(x, v, n), w, h, d, mat, 0, -pitch)
  const paint = (v, n, w, h, key, draw) => q.panel(...point(0, v, n), w, h, key, draw, 0, -pitch)
  const wood = id % 2 ? frame : chalky
  const lip = id % 2 ? 'oak #f4efdf' : chalky
  const splat = (g, w, h) => flecks(g, w, h, id % 3)
  const top = tall ? 1.736 : 1.875,
    foot = 0.021
  const a = (top - y0) / c,
    b = (foot - y0) / c
  for (const side of [-1, 1]) {
    const p = point(side * 0.323, b),
      h = point(side * 0.061, a)
    q.beam(p, h, 0.052, wood, 0.041)
    q.box(p[0], 0.015, p[2], 0.066, 0.029, 0.058, 'rubber #50473e')
    // Pivot bolt and low spreader brace.
    q.rod(point(side * 0.122, a - 0.361, -0.029), point(side * 0.122, a - 0.361, 0.031), 0.022, steel)
    q.beam(point(side * 0.25, b + 0.506, 0), [0, 0.537, -0.465], 0.027, wood, 0.018)
  }
  const pivot = point(0, a - 0.321, -0.07)
  q.box(0, pivot[1], pivot[2] + 0.027, 0.273, 0.065, 0.087, frame, 0, -pitch)
  q.beam(pivot, [0, 0.025, -0.618], 0.059, wood, 0.044)
  q.box(0, 0.015, -0.618, 0.064, 0.029, 0.061, 'rubber #554738')
  plank(0, b + 0.496, -0.028, 0.518, 0.055, 0.03, wood)
  plank(0, a - 0.063, -0.025, 0.211, 0.074, 0.041, wood)
  const start = b + 0.476,
    end = a + 0.235,
    h = end - start
  plank(0, start + h / 2, 0.031, 0.068, h, 0.04, lip)
  paint(start + h / 2, 0.052, 0.067, h, 'paint-mast' + (id % 3), splat)
  // Broad horizontal tool ledge with a worn edge, and a shallow stop.
  q.box(0, y0 - 0.032, 0.121, 0.827, 0.059, 0.176, wood)
  q.box(0, y0 - 0.011, 0.202, 0.82, 0.075, 0.022, lip)
  q.panel(0, y0 - 0.011, 0.214, 0.817, 0.073, 'paint-tray' + (id % 3), splat)
  q.panel(0, y0 - 0.001, 0.133, 0.815, 0.095, 'paint-ledge' + (id % 3), splat, 0, -half)
  for (const i of [-1, 1]) q.cylinder(0.203 * i, y0 - 0.021, 0.211, 0.015, 0.011, 0.015, steel, 0, half)

  if (drawing) {
    const w = 0.619,
      h = 0.747
    plank(0, h / 2 - 0.008, 0.065, w, h, 0.023, 'oak #a07b54')
    plank(0, h / 2 - 0.009, 0.079, w - 0.054, h - 0.064, 0.006, paper)
    paint(h / 2 - 0.009, 0.083, w - 0.058, h - 0.067, 'drawing-' + id, study(id, true))
    // Secure the sheet with a spring clip and strips of masking tape.
    plank(0, h - 0.063, 0.088, 0.124, 0.056, 0.017, steel)
    plank(0, h - 0.082, 0.101, 0.122, 0.018, 0.011, graphite)
    plank(0, h - 0.046, 0.105, 0.088, 0.026, 0.029, ink)
    for (const side of [-1, 1]) plank(side * 0.257, 0.047, 0.085, 0.072, 0.026, 0.004, '#dfd0aa')
    q.rod([-0.257, y0 + 0.007, 0.17], [-0.081, y0 + 0.007, 0.17], 0.011, '#625147')
    q.box(0.241, y0 + 0.009, 0.17, 0.054, 0.019, 0.028, '#cabfb1')
  } else {
    const w = 0.726 - 0.028 * (id % 3),
      h = w * 0.75
    plank(0, h / 2 - 0.008, 0.077, w, h, 0.043, '#e5ddc6')
    paint(h / 2 - 0.008, 0.1, w - 0.003, h - 0.003, 'painting-' + id, study(id))
    for (const k of [-1, 1]) {
      plank(k * (w / 2 - 0.02), h / 2 - 0.008, 0.054, 0.037, h - 0.006, 0.009, frame)
      plank(0, h / 2 - 0.008 + k * (h / 2 - 0.024), 0.054, w - 0.074, 0.037, 0.009, frame)
    }
    // A stained brush resting inside the tray.
    q.rod([-0.283, y0 + 0.007, 0.174], [-0.057, y0 + 0.007, 0.174], 0.009, '#695344')
    q.rod([-0.068, y0 + 0.007, 0.174], [-0.031, y0 + 0.007, 0.174], 0.011, steel)
    q.box(-0.018, y0 + 0.007, 0.174, 0.027, 0.009, 0.016, paints[id % paints.length])
  }
  const stop = (drawing ? 0.747 : (0.726 - 0.028 * (id % 3)) * 0.75) + 0.012
  plank(0, stop, 0.069, 0.177, 0.044, 0.128, wood)
  q.cylinder(...point(0, stop, 0.144), 0.034, 0.031, 0.034, ink, 0, half - pitch)
  q.block(0, -0.2, 0.833, 0.874, point(0, end, 0.031)[1])
  q.shade(0, -0.11, 0.583, 0.391, 0.289)
  const p = q.model.panels.at(-1)
  return { x: p.x, y: p.y, z: p.z, a: p.a, pitch: p.pitch }
}

export function paintTin(q, i) {
  const paint = paints[i % paints.length]
  q.cyl(0, 0.061, 0, 0.097, 0.117, paper)
  q.cyl(0, 0.047, 0, 0.099, 0.044, paint)
  q.cyl(0, 0.122, 0, 0.087, 0.019, ink)
  q.box(0, 0.068, 0.048, 0.04, 0.039, 0.004, chalk)
}

// The small white paint carts are square with two open trays. The
// black three-shelf cart remains in the adjacent shared work area.
export function paintCart(q, id, brushes, drawing = false) {
  const enamel = 'metal #e8e5d8'
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      const leg = q.at(s * 0.229, t * 0.218)
      leg.cylinder(0, 0.037, 0.016, 0.073, 0.038, 0.073, ink, 0, 0, half)
      leg.cylinder(0, 0.036, 0.016, 0.031, 0.044, 0.031, steel, 0, 0, half)
      leg.box(0, 0.085, 0, 0.027, 0.059, 0.028, steel)
      leg.box(0, 0.448, 0, 0.037, 0.699, 0.037, enamel)
    }
  for (const y of [0.14, 0.749]) {
    q.box(0, y, 0, 0.502, 0.026, 0.484, enamel)
    for (const s of [-1, 1]) {
      q.box(0, y + 0.023, s * 0.238, 0.503, 0.055, 0.016, enamel)
      q.box(0.244 * s, y + 0.023, 0, 0.016, 0.055, 0.461, enamel)
    }
  }
  if (id % 2) {
    for (let i = 0; i < 3; i++)
      q.box(-0.021, 0.167 + i * 0.03, 0.001, 0.375, 0.028, 0.311, i % 2 ? paper : '#cbb983', 0.038 * i)
  } else {
    q.soft(0, 0.223, 0, 0.353, 0.14, 0.29, '#a4b9b3')
    q.box(0, 0.298, 0, 0.369, 0.018, 0.302, '#ced6c8')
    q.box(0, 0.234, 0.146, 0.128, 0.048, 0.004, paper)
    q.soft(-0.016, 0.334, 0.012, 0.226, 0.054, 0.209, 'fabric #efdfba', 0.121)
  }
  const top = q.at(0, 0, 0, 0.763)
  top.panel(0, 0.001, 0, 0.441, 0.429, 'paint-cart', flecks, 0, -half)
  if (drawing) {
    top.box(0.063, 0.014, 0, 0.218, 0.028, 0.318, '#a68666', -0.066)
    top.box(0.063, 0.032, 0, 0.201, 0.006, 0.296, paper, -0.066)
    top.rod([-0.013, 0.039, 0.05], [0.138, 0.039, -0.03], 0.008, graphite)
    top.cyl(-0.14, 0.062, -0.136, 0.118, 0.123, '#92a0a4')
    top.cyl(-0.14, 0.123, -0.136, 0.104, 0.004, ink)
    for (let j = 0; j < 7; j++)
      top.rod(
        [-0.14, 0.068, -0.136],
        [-0.182 + j * 0.015, 0.188 + 0.031 * Math.cos(j), -0.131 + 0.038 * Math.sin(j)],
        0.009,
        j % 2 ? ink : '#d9a758',
      )
    top.box(-0.131, 0.018, 0.074, 0.127, 0.034, 0.112, chalk, 0.158)
  } else {
    brushes(top.at(-0.138, -0.132))
    for (let j = 0; j < 3; j++)
      paintTin(top.at(0.017 + j * 0.057, 0.054 - j * 0.114, 0.21 * j - 0.14), id + j)
    top.cyl(-0.103, 0.021, 0.121, 0.168, 0.039, '#d4d2c6')
    top.cyl(-0.103, 0.043, 0.121, 0.143, 0.004, paints[id % 6])
    if (id % 2) {
      top.rod([0.103, 0.008, 0.12], [0.187, 0.008, -0.06], 0.015, graphite)
      top.beam([0.104, 0.008, 0.117], [0.078, 0.008, 0.184], 0.027, steel, 0.005)
    } else top.soft(0.138, 0.033, 0.114, 0.118, 0.064, 0.108, 'fabric #dfc6af', 0.059)
  }
  q.block(0, 0, 0.504, 0.483, 1.049)
  q.shade(0, 0, 0.47, 0.432, 0.432)
}

export function foldingTable(q, w = 1.728) {
  const h = 0.757
  q.soft(0, h - 0.02, 0, w, 0.04, 0.695, '#373738')
  for (const s of [-1, 1]) {
    q.box(0, h - 0.053, s * 0.237, w - 0.086, 0.026, 0.034, dark)
    const x = s * (w / 2 - 0.166)
    for (const j of [-1, 1]) {
      q.rod([x, 0.029, j * 0.262], [x - 0.076 * s, h - 0.056, j * 0.2], 0.032, dark)
      q.cyl(x, 0.019, j * 0.262, 0.042, 0.039, ink)
      q.rod([x - 0.036 * s, 0.38, j * 0.209], [x - 0.384 * s, h - 0.05, j * 0.209], 0.013, steel)
    }
    q.rod([x - 0.031 * s, 0.347, -0.232], [x - 0.031 * s, 0.347, 0.232], 0.025, dark)
  }
  q.block(0, 0, w, 0.694, h)
  return q.at(0, 0, 0, h)
}

// A wire rack for drying paper. Open slots between the rails show
// through to the wall and to the sheets on the shelves below.
export function wireRack(q) {
  const metal = 'metal #828786'
  for (const side of [-1, 1]) {
    for (const z of [-0.257, 0.257]) {
      q.cyl(0.563 * side, 0.65, z, 0.027, 1.3, metal)
      q.cyl(0.563 * side, 0.021, z, 0.038, 0.042, ink)
    }
    q.box(0.563 * side, 1.292, 0, 0.024, 0.018, 0.522, metal)
  }
  for (let i = 0; i < 9; i++) {
    const y = 0.143 + 0.142 * i
    for (const z of [-0.257, 0.257]) q.box(0, y, z, 1.129, 0.016, 0.016, metal)
    for (let j = -5; j <= 5; j++) q.box(0.109 * j, y + 0.006, 0, 0.007, 0.006, 0.517, metal)
    if (i % 3 === 2) q.box(0.067, y + 0.013, 0.008, 0.799, 0.008, 0.456, i === 5 ? '#b9cfc1' : paper, 0.028)
  }
  q.block(0, 0, 1.153, 0.549, 1.302)
}

// The photographed bench has two open steel sinks and one faucet.
// Model the pipe beneath both drains as a single exposed run.
export function washStation(q, brushes) {
  const w = 1.517,
    height = 0.91,
    pvc = '#ecebe6'
  q.box(0, height - 0.027, 0, w, 0.054, 0.798, chrome)
  q.box(0, height - 0.045, 0.394, w, 0.079, 0.026, 'brushed #9ca4a7')
  q.box(0, height + 0.104, -0.379, w, 0.228, 0.029, chrome)
  q.box(0, height + 0.224, -0.373, w, 0.019, 0.047, steel)
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) {
      const x = s * 0.681,
        z = t * 0.301
      q.cyl(x, 0.455, z, 0.051, 0.85, chrome)
      q.cyl(x, 0.025, z, 0.062, 0.05, graphite)
    }
    q.rod([s * 0.681, 0.212, -0.299], [s * 0.681, 0.212, 0.299], 0.026, chrome)
    const m = q.at(0.359 * s, 0.038, 0, height)
    const basin = pocket(m, 0.669, 0.553, 0.297)
    basin.basin(0, -0.128, 0, 0.669, 0.297, 0.553, chrome)
    basin.cyl(0, -0.259, 0, 0.084, 0.006, steel)
    basin.cyl(0, -0.256, 0, 0.063, 0.003, ink)
    for (const a of [0, 1.047, 2.094]) basin.box(0, -0.253, 0, 0.061, 0.002, 0.004, steel, a)
    basin.cyl(0, -0.339, 0, 0.042, 0.157, pvc)
    basin.cyl(0, -0.304, 0, 0.061, 0.047, pvc)
    basin.cyl(0, -0.412, 0, 0.056, 0.056, pvc)
    basin.rod([0, -0.412, 0], [-s * 0.359, -0.419, 0], 0.042, pvc)
  }
  q.rod([-0.681, 0.218, -0.296], [0.681, 0.218, -0.296], 0.027, chrome)
  q.block(0, 0, w, 0.812, height + 0.015)
  const tee = q.at(0, 0.038, 0, height - 0.419)
  tee.cyl(0, 0, 0, 0.059, 0.062, pvc)
  tee.trap(0, -0.109, -0.069, 0.04, 0.218, 0.178, pvc)
  tee.rod([0, -0.106, -0.151], [0, -0.106, -0.446], 0.04, pvc)
  // Swivel the single mixer neck so the outlet falls over one bowl.
  const faucet = q.at(0, -0.297, 0, height)
  const neck = faucet.at(0, 0, 0.62)
  faucet.cyl(0, 0.015, 0, 0.081, 0.03, chrome)
  neck.spout(0, 0.174, 0.131, 0.0294, 0.348, 0.302, chrome)
  neck.cyl(0, 0.269, 0.262, 0.041, 0.041, chrome)
  neck.cyl(0, 0.246, 0.262, 0.031, 0.005, ink)
  for (const s of [-1, 1]) {
    faucet.cyl(s * 0.13, 0.038, 0, 0.048, 0.076, chrome)
    faucet.rod([s * 0.13, 0.071, 0], [s * 0.202, 0.083, 0], 0.019, chrome)
    faucet.cyl(s * 0.13, 0.081, 0, 0.029, 0.01, s === -1 ? '#9c463c' : '#3c6b97')
  }
  faucet.block(0, 0.092, 0.418, 0.296, 0.344)
  const left = q.at(1.12, 0.03, 0, 0.623)
  brushes(left.at(0.095, 0.06))
  paintTin(left.at(-0.113, 0.089), 0)
  const towel = q.at(-0.927, -0.305, 0, 1.619)
  towel.dispenser(0, 0, 0, 0.313, 0.378, 0.21, 'brushed #878c8b')
  towel.box(0, -0.21, 0.042, 0.219, 0.093, 0.008, paper)
  towel.box(0, 0.013, 0.105, 0.043, 0.167, 0.006, '#464d4e')
  towel.block(0, 0, 0.32, 0.212, 0.194, 0, -0.254)
  const riser = q.at(-1.244, -0.361)
  riser.cyl(0, 1.618, 0, 0.032, 3.236, 'metal #b7784d')
  for (const y of [0.305, 1.764, 2.904]) {
    riser.cyl(0, y, 0, 0.044, 0.035, steel)
    riser.box(0, y, -0.028, 0.065, 0.028, 0.036, steel)
  }
  riser.block(0, 0, 0.044, 0.044, 3.236)
}

// A shallowly tilted drawing board on a narrow standing pedestal.
// The pad, spine, pencil, eraser and ledge all use the plane of the board.
export function standingBoard(q) {
  const timber = 'oak #d8b687',
    top = 'oak #e1cfaa'
  const a = 0.171,
    co = Math.cos(a),
    si = Math.sin(a)
  const point = (x, y, z) => [x, 1.069 + y * co - z * si, y * si + z * co]
  const slab = (x, y, z, w, h, d, mat) => q.box(...point(x, y, z), w, h, d, mat, 0, a)
  for (const side of [-1, 1]) {
    q.box(0.259 * side, 0.04, 0, 0.064, 0.08, 0.635, timber)
    q.box(0.259 * side, 0.117, 0, 0.066, 0.089, 0.137, timber)
  }
  q.box(0, 0.117, 0, 0.498, 0.086, 0.104, timber)
  q.box(0, 0.48, 0, 0.141, 0.768, 0.139, timber)
  q.box(0, 0.905, 0, 0.108, 0.245, 0.108, frame)
  q.box(0, 0.828, 0, 0.148, 0.043, 0.146, 'metal #545455')
  q.cylinder(0.083, 0.829, 0, 0.058, 0.044, 0.058, ink, 0, 0, half)
  slab(0, -0.049, 0, 0.59, 0.043, 0.287, timber)
  slab(0, -0.015, 0, 0.893, 0.031, 0.69, top)
  slab(0, 0.014, 0.336, 0.894, 0.035, 0.023, frame)
  // A bound pad with a faint study, seen over the shoulder.
  slab(-0.041, 0.006, 0.099, 0.349, 0.011, 0.449, '#866f56')
  slab(-0.041, 0.018, 0.099, 0.345, 0.015, 0.445, paper)
  q.panel(...point(-0.041, 0.026, 0.104), 0.341, 0.402, 'drawing-8', study(8, true), 0, a - half)
  const artist = q.at(-0.082, 0.759, Math.PI)
  const p = q.model.panels.at(-1)
  artist.seat(0, 'board').board = { x: p.x, y: p.y, z: p.z, a: p.a, pitch: p.pitch }
  for (let i = 0; i < 16; i++) {
    const x = -0.196 + i * 0.021
    const arc = (t) => point(x, 0.021 + 0.015 * Math.sin(t), -0.119 + 0.014 * Math.cos(t))
    for (let j = 0; j < 5; j++) q.beam(arc(j * 0.81), arc((j + 1) * 0.81), 0.0027, graphite)
  }
  const pencil = (t) => point(-0.336 + t * 0.061, 0.005, -0.129 + t * 0.193)
  q.beam(pencil(0.083), pencil(1), 0.009, '#744da5')
  q.rod(pencil(0.018), pencil(0.084), 0.006, frame)
  q.rod(pencil(0), pencil(0.021), 0.003, graphite)
  slab(0.262, 0.011, 0.03, 0.058, 0.022, 0.027, '#cdc3ba')
  q.block(0, 0, 0.895, 0.708, 1.142)
}

// A silver reflector and black folding tripod. Rotate the real dished
// profile so its bulb points down toward the still life, with the pivot
// and both clamping screws remaining on the centreline of the yoke.
export function reflector(q, range, height, subject) {
  const light = chrome,
    post = 'metal #24282a'
  const theta = Math.atan2(height - subject, range)
  const axis = (t) => [0, height - t * Math.sin(theta), t * Math.cos(theta)]
  for (let i = 0; i < 3; i++) {
    const leg = q.at(0, 0, (i * 2 * Math.PI) / 3)
    leg.rod([0, 0.577, 0], [0, 0.023, 0.431], 0.026, post)
    leg.cyl(0, 0.021, 0.43, 0.038, 0.042, ink)
    leg.beam([0, 0.161, 0], [0, 0.253, 0.254], 0.016, post, 0.012)
  }
  q.cyl(0, 0.468, 0, 0.047, 0.667, post)
  q.cyl(0, 0.902, 0, 0.037, 0.721, graphite)
  q.cyl(0, (height + 1.149) / 2, 0, 0.028, height - 1.149, post)
  for (const y of [0.158, 0.572, 0.776, 1.242, height - 0.134]) {
    q.cyl(0, y, 0, 0.067, 0.044, post)
    q.box(0.033, y, 0, 0.062, 0.024, 0.031, ink)
  }
  const body = q.at(0, 0, 0, height)
  for (const side of [-1, 1]) {
    body.beam([0, -0.149, 0], [side * 0.078, -0.099, 0], 0.018, dark, 0.043)
    body.box(0.078 * side, -0.039, 0, 0.018, 0.134, 0.047, post)
    body.cylinder(0.073 * side, 0, 0, 0.047, 0.055, 0.047, graphite, 0, 0, half)
  }
  for (const [t, w, d, mat] of [
    [0, 0.137, 0.193, post],
    [0.111, 0.122, 0.075, steel],
    [-0.093, 0.118, 0.054, graphite],
  ]) {
    q.cylinder(...axis(t), w, d, w, mat, 0, half + theta)
  }
  q.bowl(...axis(0.232), 0.506, 0.204, 0.506, light, 0, half + theta)
  q.cylinder(...axis(0.179), 0.092, 0.066, 0.092, chalk, 0, half + theta)
  q.ball(...axis(0.255), 0.093, 0.116, 0.093, 'glow #fff6d3', 0, half + theta)
  q.rod(axis(-0.115), [0, height - 0.079, -0.214], 0.009, ink)
  q.rod([0, height - 0.079, -0.214], [0, height - 0.511, -0.148], 0.009, ink)
  q.rod([0, height - 0.511, -0.148], [0.018, 0.763, -0.021], 0.009, ink)
  q.rod([0.018, 0.763, -0.021], [0.018, 0.114, -0.021], 0.009, ink)
  q.block(0, 0, 0.799, 0.825, 0.594)
  q.block(0, 0.102, 0.517, 0.595, height + 0.109, 0, 0.595)
  q.light(0, subject + 0.404, range * 0.869, 1.625, 1.396, '#ffe3ab', true)
}

export function cabinetBank(q, w) {
  const front = 'oak #e5dbc1'
  q.box(0, 0.057, 0, w - 0.061, 0.114, 0.459, '#625446')
  q.box(0, 0.47, 0, w - 0.025, 0.751, 0.547, 'oak #ab9275')
  q.box(0, 0.86, 0, w, 0.04, 0.637, 'quartz #ddcfb2')
  const n = Math.round(w / 0.728),
    step = (w - 0.053) / n
  for (let i = 0; i < n; i++) {
    const col = q.at((i - (n - 1) / 2) * step, 0.286)
    for (let j = 0; j < 4; j++) {
      const y = 0.195 + j * 0.182
      col.box(0, y, 0, step - 0.007, 0.177, 0.025, front)
      col.box(0, y + 0.037, 0.016, 0.164, 0.019, 0.013, 'metal #63625e')
      col.box(0, y + 0.049, 0.019, 0.168, 0.008, 0.017, steel)
      if (i % 2 === 1) col.box(-0.199, y + 0.015, 0.014, 0.091, 0.037, 0.004, paper)
    }
  }
  q.block(0, 0, w, 0.638, 0.882)
  return q.at(0, 0, 0, 0.88)
}

// The loose supplies on the window bench are modelled from the 2021
// art photo. The window itself belonged to an earlier studio.
export function handTools(q) {
  q.cyl(0, 0.061, 0, 0.121, 0.122, '#7a888d')
  q.cyl(0, 0.122, 0, 0.105, 0.005, '#3a3531')
  for (const [i, c] of ['#c45e38', '#9ab458', '#c94f53'].entries()) {
    const a = i * 0.891 - 0.99,
      hand = q.at((i - 1) * 0.026, 0, a)
    const h = 0.219 + i * 0.021
    for (const s of [-1, 1]) {
      hand.rod([s * 0.029, 0.038, 0], [-s * 0.021, h, 0], 0.009, steel)
      for (let j = 0; j < 9; j++) {
        const grip = (t) => [
          s * 0.021 + 0.017 * Math.sin((t * 2 * Math.PI) / 9),
          h + 0.023 - 0.024 * Math.cos((t * 2 * Math.PI) / 9),
          s * 0.004,
        ]
        hand.beam(grip(j), grip(j + 1), 0.007, c)
      }
    }
  }
}

export function folios(q) {
  q.box(0, 0.083, 0, 1.705, 0.166, 0.617, 'oak #9b754f')
  q.box(0, 0.527, -0.291, 1.696, 0.814, 0.034, 'oak #976943')
  for (let i = 0; i <= 6; i++) q.box((i - 3) * 0.28, 0.519, 0, 0.023, 0.782, 0.61, frame)
  for (let i = 0; i < 6; i++) {
    const bay = q.at((i - 2.5) * 0.28, 0.004)
    for (let j = 0; j < (i % 3) + 2; j++) {
      const h = 0.661 + 0.092 * ((j + i) % 6)
      const x = -0.073 + j * 0.038,
        y = 0.166 + h / 2
      const label = x + (0.369 - y) * Math.tan(0.061)
      bay.box(x, y, 0, 0.029, h, 0.569, (i + j) % 2 ? paper : 'oak #bd976a', 0, 0, -0.061)
      bay.box(label, 0.369, 0.286, 0.026, 0.097, 0.006, paints[(i + j) % 6], 0, 0, -0.061)
    }
  }
  q.block(0, 0, 1.713, 0.625, 1.286)
}
