import { half, seed, sequence, frame, contains } from './model.js'
import { book, chair, chalk, graphite, ink, navy, paper, steel, teal } from './furniture.js'
import { board, notes, pencils, sink } from './teach-details.js'
import { bench, caseBottle, casework, labCeiling, labTiles, stool } from './teach-lab-casework.js'
import {
  benchTools,
  openShelf,
  blinds,
  cooler,
  cupOfSticks,
  dryingRack,
  incubator,
  smallDevice,
  tower,
  turret,
  washBottle,
  supplyCart,
  tub,
  tabletopUnit,
  trayStand,
  windowUnit,
  dispenser,
} from './teach-lab-tools.js'
import { microscope, scopeStation } from './teach-microscope.js'
import { studyBench, windowDishes, dryingGlass } from './chemistry-bench.js'
import { elements } from './teach-elements.js'
import { binocular, keypad, samples } from './teach-stereo.js'

const fitted = (f) => f.room.id === 'a2-biology-1' || f.room.id === 'a2-chemistry-7'

const honey = 'oak #c49358',
  ebony = 'stone #282729',
  glazing = 'glass #c0e3dc'

function vessel(f, h, color) {
  f.cyl(0, h * 0.48, 0, h * 0.62, h * 0.96, color)
  f.cyl(0, h * 0.985, 0, h * 0.566, h * 0.133, ink)
  f.cyl(0, h * 0.445, 0, h * 0.636, h * 0.513, paper)
}

function balance(f) {
  f.soft(0, 0.035, 0, 0.214, 0.068, 0.225, chalk)
  f.cyl(0, 0.077, -0.026, 0.131, 0.021, steel)
  f.box(0, 0.045, 0.114, 0.108, 0.033, 0.01, ink)
  f.box(0, 0.045, 0.12, 0.073, 0.022, 0.004, '#699789')
  f.block(0, 0, 0.215, 0.225, 0.089)
}

function flask(f) {
  f.cyl(0, 0.074, 0, 0.131, 0.148, glazing)
  f.cyl(0, 0.151, 0, 0.136, 0.007, 'metal #a8bcbc')
  f.cyl(0, 0.037, 0, 0.117, 0.074, '#76a4ab')
  for (let j = 0; j < 7; j++) f.box(0, 0.03 + j * 0.016, 0.065, j % 2 ? 0.017 : 0.031, 0.002, 0.003, chalk)
}

function rack(f) {
  f.box(0, 0.014, 0, 0.307, 0.026, 0.119, '#cb8d42')
  f.box(0, 0.086, 0, 0.307, 0.017, 0.119, '#cb8d42')
  for (const s of [-1, 1]) f.box(0.143 * s, 0.054, 0, 0.02, 0.078, 0.119, honey)
  for (let j = -2; j <= 2; j++) {
    f.cyl(j * 0.053, 0.102, 0, 0.027, 0.157, glazing)
    f.cyl(j * 0.053, 0.067, 0, 0.022, 0.102, '#a4c4c3')
    f.cyl(j * 0.053, 0.178, 0, 0.032, 0.021, j % 2 ? teal : navy)
  }
  f.block(0, 0, 0.307, 0.121, 0.192)
}

function labCupboard(f, w, h, rnd) {
  const step = w * 0.5
  f.box(0, h * 0.5, -0.199, w - 0.049, h - 0.027, 0.108, 'oak #8b653f')
  f.box(0, h * 0.5, -0.148, w, h, 0.029, 'oak #6e4f36')
  for (let j = 0; j <= 3; j++) {
    const y = (h * j) / 3
    f.box(0, y, 0, w, 0.038, 0.326, honey)
    if (j === 3) break
    sequence(-w * 0.39, w * 0.39, 6, (x) => {
      if (rnd() < 0.23) return
      const body = f.at(x, 0.037, 0, y + 0.019)
      const H = (h / 3 - 0.037) * (0.41 + rnd() * 0.37)
      if (j === 1 && rnd() < 0.6) vessel(body, H, '#724532')
      else {
        body.box(
          0,
          H / 2,
          0,
          w * 0.106,
          H,
          0.15,
          [navy, graphite, paper, '#9d733c', '#8d999c'][Math.floor(rnd() * 5)],
        )
        body.box(0, H * 0.6, 0.078, w * 0.077, 0.024, 0.009, '#eedec2')
      }
    })
  }
  for (const s of [-1, 1]) {
    const x = s * step * 0.5
    f.box(s * (step - 0.021), h * 0.5, 0, 0.042, h, 0.328, honey)
    f.box(x, h * 0.5, 0.166, step - 0.009, h - 0.073, 0.009, glazing)
    for (const y of [0.043, h - 0.043]) f.box(x, y, 0.172, step - 0.006, 0.087, 0.055, honey)
    for (const b of [-1, 1])
      f.box(x + b * (step * 0.5 - 0.042), h * 0.5, 0.175, 0.075, h - 0.157, 0.055, honey)
    f.box(s * 0.048, 0.394, 0.232, 0.015, 0.156, 0.016, ink)
    for (const y of [0.321, 0.465]) f.box(s * 0.048, y, 0.215, 0.018, 0.014, 0.041, ink)
  }
  f.block(0, 0.039, w, 0.419, h)
}

// The photographed black slab overhangs a recessed toe kick. Repeated
// squared metal pulls stay inexpensive even on a whole wall of drawers.
function counter(f, w, d, h, island = false) {
  if (fitted(f)) return bench(f, w, d, h, island)
  const edge = d * 0.5
  f.box(0, 0.062, 0, w - 0.115, 0.124, d - 0.124, '#332e29')
  f.box(0, (h + 0.033) * 0.5, 0, w - 0.051, h - 0.145, d - 0.105, 'oak #7e5c43')
  f.box(0, h - 0.031, 0, w, 0.062, d, ebony)
  for (const s of [-1, 1]) {
    f.box(s * (w / 2 - 0.031), h * 0.5 + 0.019, 0, 0.028, h - 0.166, d - 0.046, honey)
    if (island) {
      f.box(s * (w / 2 - 0.015), 0.672, -0.142, 0.013, 0.089, 0.151, graphite)
      for (const z of [-0.18, -0.114]) f.box(s * (w / 2 - 0.008), 0.672, z, 0.008, 0.063, 0.047, ink)
    }
  }
  const n = Math.max(2, Math.round(w / 1.066) * 2)
  const step = (w - 0.102) / n
  for (let i = 0; i < n; i++) {
    const x = step * (i - (n - 1) * 0.5),
      a = x + (i % 2 ? -1 : 1) * (step * 0.5 - 0.051)
    f.box(x, h * 0.5 + 0.018, edge - 0.039, step - 0.009, h - 0.163, 0.027, honey)
    f.box(a, h - 0.249, edge + 0.001, 0.014, 0.146, 0.017, ink)
    for (const y of [h - 0.316, h - 0.183]) f.box(a, y, edge - 0.017, 0.013, 0.014, 0.038, ink)
    if (island) {
      f.box(x, h * 0.5 + 0.018, -edge + 0.039, step - 0.009, h - 0.163, 0.027, honey)
      f.box(x, h - 0.157, -edge + 0.011, 0.155, 0.014, 0.017, ink)
      f.box(x, h - 0.158, -edge + 0.023, 0.136, 0.012, 0.017, ink)
    }
  }
  f.block(0, 0, w, d, h)
}

// The microbiology photograph shows a run of glass-fronted cabinets
// turning the corner and an open bay below several stacks of trays.
function supplyTrays(f, index) {
  for (const side of [-1, 1]) {
    const q = f.at(side * 0.222, -0.004, side * 0.021)
    if (index === 0) {
      for (let i = 0; i < (side < 0 ? 4 : 3); i++) {
        q.box(0, 0.046 + 0.087 * i, 0, 0.397, 0.081, 0.296, '#978e78')
        q.box(0, 0.082 + 0.087 * i, 0, 0.416, 0.011, 0.321, graphite)
      }
    } else if (index === 3 && side > 0) {
      for (let j = 0; j < 4; j++) {
        const box = q.at(0, 0, 0.059 * j, 0.066 * j)
        box.box(0, 0.033, 0, 0.289, 0.065, 0.268, j === 1 ? '#59768e' : '#ede7d1')
        box.box(0.049, 0.029, 0.135, 0.11, 0.033, 0.004, paper)
      }
    } else {
      const h = 0.137 + ((index + side) % 3) * 0.045
      q.box(0, h / 2, 0, 0.403, h, 0.296, index === 4 ? '#aaa48c' : '#bb814c')
      q.box(0, h - 0.007, 0, 0.045, 0.018, 0.301, '#c29862')
      q.box(0.045 * side, h * 0.56, 0.149, 0.172, 0.075, 0.005, index === 1 && side < 0 ? '#e29365' : paper)
      if (side < 0) q.box(-0.044, h * 0.645, 0.152, 0.161, 0.016, 0.003, graphite)
    }
  }
}

function storage(f, width, H, rnd, chem) {
  const n = Math.min(6, Math.max(4, Math.round(width / 1.182)))
  const step = width / n
  counter(f, width + 0.041, 0.695, 0.912)
  if (!fitted(f)) f.box(0, 0.973, -0.315, width + 0.034, 0.172, 0.062, ebony)
  const top = f.at(0, 0, 0, 0.912)
  for (let j = 0; j < n; j++) {
    const x = (j - (n - 1) * 0.5) * step
    const q = top.at(x, 0)
    if (j === 1 || j === n - 1) {
      sink(q)
      q.block(0, -0.184, 0.28, 0.213, 0.35)
    } else if (j === 2 && !chem) microscope(q.at(0.132, 0, -0.29))
    else if (j === 3) balance(q)
    else {
      for (let k = -1; k <= 1; k++)
        vessel(q.at(k * 0.152, -0.037 + rnd() * 0.13), 0.147 + rnd() * 0.068, k === 0 ? '#755537' : paper)
      q.block(0, 0.02, 0.466, 0.27, 0.218)
    }
    if (fitted(f)) casework(f.at(x, 0, 0, 1.615), step - 0.009, 0.952)
    else labCupboard(f.at(x, -0.148, 0, 1.437), step - 0.015, Math.min(1.112, H - 1.62), rnd)
  }
}

function labIsland(f, length, rnd, chem, centre = null) {
  const depth = 0.903,
    h = 0.92
  counter(f, length, depth, h, true)
  const n = Math.max(2, Math.floor(length / 1.158))
  const top = f.at(0, 0, 0, h)
  const detailed = fitted(f)
  sequence(-length * 0.5 + length / (2 * n), length * 0.5 - length / (2 * n), n, (x, i) => {
    const station = top.at(x, 0)
    const seat = f.at(x + 0.037, (detailed ? 0.668 : 0.611) + rnd() * 0.063, Math.PI + rnd() * 0.22 - 0.11)
    if (centre && i === 2) stool(f.at(x + 0.655, 0.72, Math.PI + 0.18))
    else if (detailed) stool(seat)
    else chair(seat, i % 2 ? graphite : navy, 'stool')
    if (centre && i === 2) return centre(top)
    if (centre && i === 1) {
      rack(station.at(-0.153, 0.064, -0.079))
      tower(station.at(-0.319, -0.242), false, true)
      return
    }
    if (i === (chem ? n - 1 : 1)) {
      sink(station.at(0, 0.03))
      station.block(0, -0.164, 0.274, 0.269, 0.35)
    } else if (chem) {
      rack(station.at(-0.067, -0.061, -0.12))
      flask(station.at(0.281, 0.126))
      if (i === 0) balance(station.at(-0.359, 0.078))
      else notes(station.at(-0.364, 0.133, 0.099))
    } else {
      microscope(station.at(0.086, 0.061, rnd() * 0.447 - 0.232))
      notes(station.at(-0.267, 0.161, rnd() * 0.148))
    }
    if (detailed) {
      tower(station.at(0.378, -0.261), !chem && i === 0, true)
      if (i === 0 || i === 2) pencils(station.at(-0.32, -0.226), glazing)
      else book(station.at(-0.437, -0.2, 0.089), 0.209, '#b74d3f')
      return
    }
    station.box(0.227, 0.056, -0.306, 0.22, 0.112, 0.083, 'metal #9a9485')
    for (const s of [-1, 1]) station.box(0.227, 0.066, -0.306 + s * 0.046, 0.135, 0.056, 0.011, ink)
    if (i === 0 || i === 2) pencils(station.at(-0.265, -0.229), graphite)
    else book(station.at(-0.227, -0.233, 0.089), 0.237, '#bf473a')
  })
}

// The floor shader lays a four-tile repeat in world XZ. Register the
// occasional olive insets to that grid, including the reversed wing.
function insets(f) {
  // The corner cuts at the chemistry and biology entries disallow a
  // simple rectangular repeat. Only lay whole tiles inside each room.
  const pitch = 2.438 / 4
  const { x0, x1, z0, z1, points } = f.room
  for (let i = Math.ceil(x0 / pitch); i < x1 / pitch; i++)
    for (let j = Math.ceil(z0 / pitch); j < z1 / pitch; j++) {
      if ((i + 2 * j) % 13) continue
      const x = (i + 0.5) * pitch,
        z = (j + 0.5) * pitch
      if ([-0.39, 0.39].every((u) => [-0.39, 0.39].every((v) => contains(points, x + u, z + v))))
        f.box(x, 0.002, z, 0.591, 0.004, 0.591, 'tile #777857')
    }
}

function hood(shelving) {
  counter(shelving, 3.679, 0.669, 0.937)
  // Broad glazed sash and vented canopy.
  shelving.box(0, 1.549, -0.252, 3.455, 1.239, 0.069, '#c4cccb')
  for (const x of [-1.666, 0, 1.666]) shelving.box(x, 1.538, 0, 0.119, 1.233, 0.615, '#e8e4d8')
  for (const s of [-1, 1]) {
    shelving.box(s * 0.828, 1.78, 0.264, 1.574, 0.69, 0.021, glazing)
    shelving.box(s * 0.828, 1.43, 0.27, 1.586, 0.044, 0.033, steel)
    shelving.box(s * 0.828, 2.106, 0, 1.571, 0.047, 0.46, 'glow #e5ecd9')
    flask(shelving.at(s * 0.891, 0.061, 0, 0.938))
  }
  shelving.box(0, 2.282, 0, 3.472, 0.378, 0.638, '#e0ddcf')
  for (let i = 0; i < 5; i++) shelving.box(0, 2.212 + 0.036 * i, 0.321, 3.203, 0.018, 0.012, '#787b75')
  shelving.block(0, 0, 3.465, 0.645, 2.47, 0.0, 0.91)
}

// Locations are estimates within the room outlines. The long counters
// stop short of the narrow paired windows. A whiteboard or freestanding
// support slides between the cases where no wall is available.
function biology(q, H, rnd) {
  storage(q.at(-19.753, 2.11), 4.796, H, rnd, false)
  storage(q.at(-22.089, 7.705, half), 5.408, H, rnd, false)
  for (const [i, x] of [-20.027, -17.122].entries())
    labIsland(q.at(x, 7.542, i ? half : -half), 5.999, rnd, false)
  board(q.at(-14.136, 5.137, -half), 2.664)
  const prep = q.at(-18.255, 12.052, Math.PI)
  counter(prep, 4.274, 0.68, 0.923)
  sink(prep.at(-1.388, 0.013, 0, 0.925))
  balance(prep.at(0.034, 0.035, 0, 0.926))
  microscope(prep.at(1.124, 0.052, 0.281, 0.926))
  q.target(-15.061, 7.46, -1.674, 0.266)
}

// Work in the frame of the photographed corner. The teaching wall is
// at z=0, the return is at x=0. Local +z runs along the length of the room.
function openBay(f) {
  const gap = casework(f, 1.197, 2.485, true)
  for (let j = 0; j < 6; j++) {
    const at = f.at(0, -0.19, 0, j * gap + (j ? 0.033 : 0.044))
    if (j === 4) {
      sequence(-0.515, 0.515, 13, (x) => {
        at.cyl(x, 0.049, 0.068, 0.058, 0.098, glazing)
        at.cyl(x, 0.028, 0.068, 0.048, 0.031, 'glass #94b8b4')
        at.box(x - 0.014, 0.056, 0.094, 0.005, 0.071, 0.003, 'brushed #e4edf1')
        at.cyl(x, 0.098, 0.068, 0.06, 0.006, 'metal #b4c1be')
        at.cyl(x, 0.005, 0.068, 0.058, 0.009, steel)
      })
    } else if (j === 5) {
      for (let i = 0; i < 5; i++)
        caseBottle(
          at.at(-0.468 + i * 0.169, i % 2 ? 0.042 : -0.02),
          0.205 + 0.062 * (i % 3),
          [paper, paper, '#c87e6a', chalk, 'glass #ddedf0'][i],
          i === 2 ? '#a23e3a' : chalk,
        )
      at.cyl(0.439, 0.084, 0, 0.224, 0.168, 'brushed #acb9bc')
      at.cyl(0.439, 0.176, 0, 0.243, 0.017, paper)
    } else if (j === 1 || j === 2) {
      if (j === 2) {
        openShelf(at)
        continue
      } else {
        balance(at.at(0.051, 0.012, 0.14))
        caseBottle(at.at(-0.352, 0.063), 0.291, '#d6d3b3')
      }
      caseBottle(at.at(0.371, 0.012), 0.263, '#abaf9e')
    } else {
      smallDevice(at.at(0, 0, j % 2 ? -0.156 : 0.032), j === 3 ? '#a13026' : '#707568', 0.373)
      for (const s of [-1, 1]) {
        if (j < 2 && s === 1) balance(at.at(0.408, 0))
        else
          for (const n of [-1, 1])
            caseBottle(
              at.at(s * 0.392 + n * 0.076, 0.03),
              0.184 + 0.027 * j,
              '#88532b',
              j === 3 ? '#c6532b' : ink,
            )
      }
    }
  }
}

function rearStorage(f) {
  f.box(-5.382, 0.042, 0.31, 1.744, 0.084, 0.311, '#766d5a')
  openBay(f.at(-5.097, 0.493, 0, 0.083))
  casework(f.at(-5.971, 0.493, 0, 0.083), 0.55, 2.485, true)
  for (const [i, x] of [-6.116, -5.836].entries()) {
    for (let j = 0; j < 6; j++)
      caseBottle(
        f.at(x, 0.338, 0, 0.083 + 0.022 + j * ((2.485 - 0.044) / 6) + (j ? 0.011 : 0.022)),
        0.234,
        i ? '#93673f' : paper,
      )
  }
  supplyTrays(f.at(-4.722, 0.296, 0, 2.568), 0)
  const top = bench(f.at(-2.364, 0.462), 4.256, 0.714, 0.923)
  for (let i = 0; i < 3; i++) {
    const x = -3.896 + i * 1.202
    casework(f.at(x, 0.483, 0, 1.615), 1.195, 0.952)
    supplyTrays(f.at(x, 0.294, 0, 2.567), i + 1)
  }
  benchTools(top)
  balance(top.at(-1.934, 0.118, -0.07))
  smallDevice(top.at(-1.55, -0.067, -0.097), '#e2d8b2', 0.387)
  tabletopUnit(top.at(-0.991, 0.042, 0.056))
  smallDevice(top.at(-0.528, -0.029, 0.087), '#d7957e', 0.349)
  washBottle(top.at(-1.282, 0.19))
  rack(top.at(0.052, 0.146, -0.107))
  tub(top.at(0.681, 0.099), 0.317, 0.298, 0.19, '#c5ba9d')
  for (let i = 0; i < 7; i++)
    caseBottle(top.at(-0.239 + i * 0.136, -0.142), 0.196 + 0.043 * (i % 3), i % 2 ? paper : '#65412a')
  sink(top.at(1.573, 0.032))
}

const peninsulas = [
  [3.901, 1.202],
  [7.215, 1.259],
]

function returnStorage(q, f) {
  blinds(q)
  const side = f.at(-0.477, 0.819, -half)
  const center = 0.819 + 4.03
  const returns = peninsulas.map(([z, d]) => [z - d / 2 - center, z + d / 2 - center])
  bench(side.at(4.03, 0), 8.06, 0.672, 0.923, false, returns)
  const top = side.at(-0.819, 0, 0, 0.923)
  windowUnit(top.at(1.643, 0.028))
  dryingRack(side.at(1.765, -0.353, 0, 1.707))
  dispenser(side.at(2.793, -0.372, 0, 1.619))
  sink(top.at(2.605, 0.039))
  for (const [i, z] of [4.287, 5.783, 7.003, 8.219].entries()) {
    casework(side.at(z - 0.819, 0.021, 0, 1.57), i ? 1.201 : 0.8, 1.053)
    if (i) supplyTrays(side.at(z - 0.819, -0.168, 0, 2.623), i)
  }
  for (const z of [4.55, 4.882]) {
    const device = top.at(z, 0)
    incubator(device)
    for (let j = 0; j < (z > 4.7 ? 4 : 1); j++) {
      device.cyl(0.053, 0.546 + j * 0.024, 0.053, 0.108, 0.024, '#dfc8a7')
      device.cyl(0.053, 0.555 + j * 0.024, 0.053, 0.111, 0.005, '#b28d69')
    }
    device.cyl(-0.089, 0.641, 0.173, 0.013, 0.224, steel)
    device.cyl(-0.089, 0.75, 0.173, 0.021, 0.027, z > 4.7 ? '#9d4538' : '#4280ac')
  }
  tub(top.at(5.489, -0.047), 0.379, 0.315, 0.196, '#f1e9db')
  balance(top.at(5.893, 0.036))
  washBottle(top.at(6.155, 0.047))
  smallDevice(top.at(7.013, 0), paper, 0.441)
  rack(top.at(7.626, 0.015))
  microscope(top.at(8.285, 0, -0.174))
}

function islands(f) {
  // Two worktops meet the window-side counter. They have a common
  // end line, leaving a continuous aisle past the open supply shelves.
  for (const [i, [z, d]] of peninsulas.entries()) {
    const top = bench(f.at(-2.656, z), 3.498, d, 0.921, true)
    for (const x of [-3.689, -1.873]) stool(f.at(x, z - d / 2 - 0.212))
    const pair = top.at(-0.624, 0.011)
    scopeStation(pair, i === 1)
    if (i) {
      cooler(top.at(-1.4525, 0.0335, 0.0672), 0.365, 0.278, 0.112)
      top.at(-1.4525, 0.0335, 0.0672).box(0, 0.091, 0.14, 0.064, 0.014, 0.004, '#ddd6b0')
      turret(top.at(0.206, 0.075))
      cupOfSticks(top.at(0.224, 0.29, -0.27))
      for (const s of [-1, 1]) {
        const card = top.at(-1.681, 0.594 * s)
        card.box(0, 0.001, 0, 0.116, 0.002, 0.06, '#dfd7bc')
        for (const j of [-1, 0, 1])
          card.box(j * 0.032, 0.003, 0.008, 0.03, 0.002, 0.03, ['#b4d5d1', '#d59983', '#dfb380'][j + 1])
      }
    } else {
      cooler(top.at(-1.494, 0.378, -0.027), 0.365, 0.237, 0.183)
      top.box(-1.492, 0.172, 0.499, 0.181, 0.025, 0.004, '#b8b5ad')
      top.box(-1.492, 0.176, 0.502, 0.142, 0.009, 0.004, graphite)
      top.box(-1.491, 0.114, 0.5, 0.109, 0.035, 0.003, paper)
      tub(top.at(-1.05, -0.183), 0.197, 0.174, 0.082, '#8fbcc6')
      washBottle(top.at(-1.104, 0.031))
      washBottle(top.at(-0.71, 0.273), '#4c5248')
      balance(top.at(-1.104, 0.334))
      notes(top.at(-0.267, 0.39, 0.163))
      rack(top.at(0.119, -0.257))
      sink(top.at(0.923, 0.123))
    }
  }
}

function life(q, H, rnd) {
  const f = q.at(q.room.x0, q.room.z0, half)
  labCeiling(q, H, true)
  rearStorage(f.at(0.095, 0))
  returnStorage(q, f)
  islands(f.at(0.095, 0))
  board(q.at(-11.139, -0.995, Math.PI), 4.21)
  labIsland(q.at(-6.43, -3.418, half), 4.114, rnd, false)
  storage(q.at(-4.392, -0.924, -half), 4.555, H, rnd, false)
  const prep = q.at(-6.684, 1.158, Math.PI)
  counter(prep, 3.418, 0.713, 0.925)
  microscope(prep.at(0.582, 0.105, 0.036, 0.926))
  rack(prep.at(-0.646, 0.092, 0, 0.926))
  book(prep.at(-0.176, -0.023, 0.074, 0.926))
  q.target(-9.516, -1.965, -2.004, 0.199)
}

function chemistryWall(f) {
  // The chart and neighboring whiteboard share a head height.
  elements(f.at(-2.294, 0.117))
  board(f.at(-6.305, 0.134, 0, 0.356), 3.967, 1.548)
  const desk = bench(f.at(-6.31, 2.007), 3.883, 0.801, 1.058, true)
  smallDevice(desk.at(-1.532, 0.082), chalk)
  sink(desk.at(-0.73, 0))
  rack(desk.at(0.548, 0.047))
  balance(desk.at(1.157, 0.003))
  flask(desk.at(1.705, 0.138))
  const cartTop = supplyCart(f.at(-1.58, 0.428))
  tub(cartTop.at(-0.321, 0), 0.317, 0.349, 0.173, '#e7e5e2')
  caseBottle(cartTop.at(-0.036, 0.047), 0.223, glazing, '#4d75ac')
  caseBottle(cartTop.at(0.11, 0.106), 0.145, navy, '#e3c548')
  caseBottle(cartTop.at(0.395, 0.116), 0.104, '#e18636', '#ededcd')
  const side = f.at(-0.534, 0.119, -half)
  const top = bench(side.at(3.261, 0), 6.522, 0.795, 1.003)
  // The near pair of doors is wider between the two visible hinges.
  let start = 0.004
  for (const width of [1.287, 1.287, 1.398, 1.27, 1.27]) {
    casework(side.at(start + width / 2, 0.018, 0, 1.572), width - 0.005, 0.936)
    start += width
  }
  const appliance = top.at(-2.771, 0.134)
  appliance.box(0, 0.026, 0, 0.545, 0.052, 0.512, graphite)
  appliance.soft(0, 0.305, 0, 0.583, 0.512, 0.578, 'metal #c0c2bc')
  appliance.box(0, 0.325, 0.298, 0.54, 0.383, 0.025, '#a1acb0')
  appliance.box(-0.216, 0.336, 0.332, 0.026, 0.179, 0.046, ink)
  appliance.box(-0.008, 0.102, 0.294, 0.434, 0.047, 0.018, graphite)
  appliance.box(0.215, 0.228, 0.313, 0.031, 0.041, 0.005, '#d27941')
  appliance.block(0, 0.033, 0.583, 0.649, 0.561)
  for (let j = 0; j < 9; j++) {
    appliance.box(-0.17 + 0.043 * j, 0.102, 0.304, 0.019, 0.032, 0.003, ink)
    appliance.box(0.292, 0.129 + 0.026 * j, -0.071, 0.002, 0.01, 0.258, '#888984')
  }
  appliance.box(-0.207, 0.458, 0.313, 0.071, 0.044, 0.004, '#f2eacf')
  appliance.box(-0.207, 0.458, 0.316, 0.049, 0.008, 0.003, '#aaa29a')
  for (let j = 0; j < 7; j++)
    caseBottle(
      top.at(-2.157 + j * 0.145, (j % 2) * 0.107),
      j % 2 ? 0.235 : 0.176,
      j % 3 ? chalk : '#8a5539',
    )
  sink(top.at(-0.464, 0))
  cooler(top.at(0.038, -0.031), 0.347, 0.404, 0.295)
  tub(top.at(0.473, -0.168, 0.036), 0.316, 0.247, 0.202, paper)
  trayStand(top)
  smallDevice(top.at(1.759, 0.017), '#ccc9ba', 0.421)
  rack(top.at(2.543, 0.041))
  washBottle(top.at(2.927, 0.02))
}

function chemistryBench(f) {
  // Stop short of the demonstration counter to leave a metre
  // diagonally between the projecting corners of the two worktops.
  const at = f.at(-3.077, 5.655, -half)
  const top = bench(at, 5.342, 1.24, 0.926, true)
  for (const x of [-1.997, -0.658, 0.662, 1.998]) stool(at.at(x, -0.916))
  sink(top.at(-2.175, 0.115))
  rack(top.at(-1.581, -0.272))
  tower(top.at(-1.128, -0.319), false, false, { height: 0.164 })
  // Loose sheets lie between the outlet and the cooler.
  const stack = top.at(-1.097, -0.151, -0.096)
  for (let j = 0; j < 5; j++) {
    stack.box(0, j * 0.006 + 0.003, 0, 0.24, 0.006, 0.192, j % 2 ? '#ebeae0' : paper, 0.013 * (j - 2))
  }
  cooler(top.at(-1.327, 0.166), 0.427, 0.371, 0.143)
  smallDevice(top.at(-0.537, 0.072), '#e3dbac', 0.411)
  balance(top.at(0.022, -0.219))
  washBottle(top.at(0.384, 0.468), '#f8e14b')
  const housing = top.at(0.926, -0.386)
  housing.box(0, 0.003, 0, 0.189, 0.006, 0.372, '#dbd8cf')
  housing.box(0, 0.155, 0, 0.193, 0.3, 0.381, '#fffeff')
  housing.box(0, 0.305, 0, 0.194, 0.004, 0.382, '#f7f8f4')
  housing.block(0, 0, 0.194, 0.382, 0.307)
  const outlet = top.at(1.156, -0.305)
  tower(outlet, false, false, { width: 0.115, depth: 0.09 })
  keypad(outlet.at(0.003, 0.006, 0.062, 0.196))
  binocular(top.at(1.708, -0.319, Math.PI))
  samples(top.at(1.628, -0.104))
  notes(top.at(2.074, -0.226, 0.076))
  flask(top.at(2.411, 0.185))
}

// DSC2_0131 and DSC2_0178. The high cabinet hinges are on the
// window side. Fit the visible door pairs first and put a narrow bay
// in the remaining width. The corner beyond the crop is inferred.
function windowCounter(q) {
  const high = 0.995
  const top = bench(q.at(5.69, 7.187, Math.PI), 4.08, 0.71, high)
  // The centre section steps forward under the projecting return.
  const wash = bench(q.at(9.013, 7.033, Math.PI), 2.565, 0.67, high)
  let x = 7.583
  for (const w of [1.521, 1.521, 0.889]) {
    const unit = q.at(x - w / 2, 7.075, Math.PI, 1.58)
    casework(unit, w - 0.004, 0.938, false, windowDishes)
    unit.box(0, -0.013, -0.024, w - 0.006, 0.027, 0.046, 'oak #bc7d41')
    x -= w
  }
  // The return between the two narrow slots stands proud of the
  // plaster. Preserve both openings and set the rack on the return.
  const pier = q.at(8.953, 7.369, Math.PI)
  pier.box(0, (q.room.height + high) / 2, -0.099, 0.621, q.room.height - high, 0.198, 'plaster #94a9a1')
  pier.block(0, -0.099, 0.621, 0.198, q.room.height, 0, high, 'column')
  const rackFrame = pier.at(0, 0.02, 0, 1.714)
  dryingRack(rackFrame)
  dryingGlass(rackFrame)
  sink(wash.at(0.06, 0.033))
  washBottle(wash.at(-0.449, 0.081))
  tub(wash.at(1.008, 0.02, 0.024), 0.421, 0.291, 0.143, '#648c9c')
  rack(top.at(-1.244, -0.104, 0.08))
  smallDevice(top.at(-0.414, 0.028), '#e8e3d8', 0.421)
  for (let j = 0; j < 6; j++)
    caseBottle(
      top.at(0.238 + j * 0.142, 0.072 * (j % 2) - 0.051),
      j % 3 ? 0.166 : 0.219,
      j % 2 ? glazing : '#663a1e',
    )
  balance(top.at(1.489, 0.039))
  const end = q.at(12.791, 7.187, Math.PI)
  const far = bench(end, 4.989, 0.71, high)
  sink(far.at(1.683, 0))
  dryingRack(end.at(1.683, -0.372, 0, 1.719))
  microscope(far.at(0.433, 0.052, 0.17))
  rack(far.at(-0.626, 0.042))
  balance(far.at(-1.718, 0.022))
}

function advanced(q, H, rnd) {
  const f = q.at(q.room.x0, q.room.z0, half)
  labCeiling(q, H, false)
  chemistryWall(f)
  chemistryBench(f)
  // Return around the inside corner of the L, clear of the entrance.
  labIsland(f.at(-6.047, 5.873, -half), 4.909, rnd, true, studyBench)
  for (const s of [-1, 1]) labIsland(q.at(12.59, 4.086 + s * 1.416, Math.PI), 4.026, rnd, true)
  windowCounter(q)
  q.target(10.124, 0.879, -1.027, 0.233)
}

function chemistry(q, H, rnd) {
  if (q.room.id === 'a2-chemistry-6') {
    storage(q.at(17.238, -9.774, half), 3.685, H, rnd, true)
    hood(q.at(24.391, -8.138, -half))
    board(q.at(20.563, -12.016), 4.293)
    for (const [i, x] of [19.887, 22.61].entries())
      labIsland(q.at(x, -9.02, i ? -half : half), 3.189, rnd, true)
    q.target(18.834, -6.77, 2.372, 0.229)
  } else {
    storage(q.at(24.4, 3.282, -half), 4.282, H, rnd, true)
    hood(q.at(17.335, 5.297, half))
    board(q.at(21.674, 0.912), 4.392)
    for (const [i, x] of [19.579, 22.41].entries())
      labIsland(q.at(x, 4.199, i ? half : -half), 3.48, rnd, true)
    q.target(18.639, 2.15, 1.047, 0.223)
  }
}

// Vented carts give the two stockrooms a different scale from the
// fitted casework along a teaching wall.
function cart(q, rnd) {
  for (const x of [-0.584, 0.584])
    for (const z of [-0.247, 0.247]) {
      q.box(x, 0.582, z, 0.035, 1.026, 0.037, steel)
      q.cyl(x, 0.074, z, 0.146, 0.139, 'metal #3c4241')
    }
  for (const y of [0.214, 0.599, 1.026]) {
    q.box(0, y, 0, 1.212, 0.048, 0.534, 'metal #7b8583')
    for (const z of [-0.261, 0.261]) q.box(0, y + 0.031, z, 1.191, 0.066, 0.022, steel)
    for (let j = -1; j <= 1; j++) {
      const x = 0.368 * j
      if (y > 1 && j === 0) rack(q.at(x, 0, 0, y + 0.024))
      else if (y > 1) flask(q.at(x, 0.014, 0, y + 0.024))
      else {
        q.box(x, y + 0.139, 0, 0.316, 0.231, 0.383, rnd() < 0.632 ? '#c5c9c3' : '#9da7ae')
        q.box(x, y + 0.206, 0.195, 0.23, 0.052, 0.013, paper)
      }
    }
  }
  q.block(0, 0, 1.214, 0.532, 1.238)
}
function supplies(q, H, rnd) {
  if (q.room.id === 'a2-prep') {
    storage(q.at(12.317, -9.947, half), 3.883, H, rnd, true)
    const west = q.at(16.263, -9.898, -half)
    counter(west, 3.874, 0.669, 0.914)
    balance(west.at(-0.884, 0.005, 0, 0.915))
    microscope(west.at(0.275, 0.013, -0.113, 0.915))
    rack(west.at(1.381, 0, 0, 0.915))
    cart(q.at(14.839, -10.689, 0.017), rnd)
    q.target(13.711, -8.49, 2.668, 0.277)
  } else {
    storage(q.at(-22.093, -2.598, half), 5.138, H, rnd, false)
    storage(q.at(-17.421, -3.176, -half), 4.547, H, rnd, false)
    const work = q.at(-19.683, -2.716, half)
    counter(work, 3.131, 0.859, 0.917, true)
    for (let i = -1; i <= 1; i++) {
      const bench = work.at(i * 1.032, 0, 0, 0.918)
      if (i === 0) microscope(bench)
      else if (i === 1) balance(bench)
      else rack(bench)
    }
    cart(q.at(-19.538, -6.049, -0.016), rnd)
    q.target(-18.486, 0.379, -2.694, 0.297)
  }
}

export function wetLab(f, H) {
  const rnd = seed(f.room.id),
    q = frame(f.model, 0, 0, 0, 0, f.room)
  if (fitted(q)) labTiles(q)
  else insets(q)
  if (f.room.kind === 'ag-supplies') supplies(q, H, rnd)
  else if (f.room.id === 'a2-biology-0') biology(q, H, rnd)
  else if (f.room.id === 'a2-biology-1') life(q, H, rnd)
  else if (f.room.id === 'a2-chemistry-7') advanced(q, H, rnd)
  else chemistry(q, H, rnd)
}
