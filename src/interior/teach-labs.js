import { half, seed, sequence } from './model.js'
import {
  boardStand,
  book,
  cabinet,
  chair,
  chalk,
  graphite,
  ink,
  navy,
  oak,
  paper,
  steel,
  table,
  teal,
} from './furniture.js'
import { board, notes, pencils, sink } from './teach-details.js'

const honey = 'oak #c49358',
  ebony = 'stone #282729',
  glazing = 'glass #c0e3dc'

// White binocular scopes with the cantilevered lamp and paired oculars
// visible on the work islands in the school's laboratory photographs.
function microscope(f) {
  const body = '#e1ddd0'
  f.soft(0, 0.027, 0, 0.204, 0.054, 0.306, body)
  f.box(0, 0.056, -0.041, 0.179, 0.015, 0.219, body)
  f.cyl(0, 0.069, 0.063, 0.089, 0.024, ink)
  f.cyl(0, 0.084, 0.063, 0.069, 0.006, 'glow #f9e9b8')
  f.box(0, 0.186, -0.121, 0.081, 0.308, 0.072, body)
  f.box(0, 0.176, -0.159, 0.061, 0.277, 0.006, graphite)
  f.box(0, 0.223, -0.164, 0.039, 0.016, 0.003, '#bea674')
  f.beam([0, 0.309, -0.12], [0, 0.377, 0.042], 0.08, body, 0.063)
  f.box(0, 0.162, 0.012, 0.195, 0.019, 0.169, ink)
  f.box(0, 0.173, 0.036, 0.085, 0.006, 0.044, '#98b8b5')
  f.cyl(0, 0.234, 0.045, 0.039, 0.076, ink)
  f.cyl(0, 0.229, 0.045, 0.041, 0.009, steel)
  f.cyl(0, 0.288, 0.045, 0.074, 0.051, ink)
  f.cyl(0, 0.34, 0.045, 0.059, 0.055, body)
  f.soft(0, 0.394, 0.038, 0.122, 0.066, 0.094, body)
  for (const s of [-1, 1]) {
    f.rod([s * 0.029, 0.418, 0.044], [s * 0.037, 0.482, 0.109], 0.036, ink)
    f.rod([s * 0.037, 0.467, 0.094], [s * 0.038, 0.483, 0.111], 0.047, graphite)
    f.rod([s * 0.04, 0.134, -0.113], [s * 0.072, 0.134, -0.113], 0.07, ink)
    f.rod([s * 0.065, 0.134, -0.113], [s * 0.085, 0.134, -0.113], 0.039, graphite)
    f.rod([0, 0.27, 0.045], [s * 0.05, 0.224, 0.045], 0.027, steel)
  }
  f.block(0, 0, 0.21, 0.305, 0.484)
}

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

function labCupboard(f, w, h, rnd, open = false) {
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
    if (open) continue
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
      for (let i = 0; i < 4; i++) {
        q.box(0, 0.036 + 0.068 * i, 0, 0.361, 0.067, 0.276, '#777361')
        q.box(0, 0.064 + 0.068 * i, 0, 0.386, 0.013, 0.293, graphite)
      }
    } else if (index !== 1 || side > 0) {
      const h = 0.121 + ((index + side) % 3) * 0.038
      q.box(0, h / 2, 0, 0.383, h, 0.296, index === 4 ? '#aaa48c' : '#ac7846')
      q.box(0, h - 0.007, 0, 0.045, 0.018, 0.299, '#c29862')
      q.box(0.057, h * 0.553, 0.149, 0.148, 0.068, 0.005, paper)
    }
  }
}

function storage(f, width, H, rnd, chem, returnWall = false) {
  const life = f.room.id === 'a2-biology-1'
  const n = Math.min(6, Math.max(4, Math.round(width / 1.182)))
  const step = width / n
  counter(f, width + 0.041, 0.695, 0.912)
  f.box(0, 0.973, -0.315, width + 0.034, 0.172, 0.062, ebony)
  const top = f.at(0, 0, 0, 0.912)
  for (let j = 0; j < n; j++) {
    const x = (j - (n - 1) * 0.5) * step
    const q = top.at(x, 0)
    if (life && !returnWall && j === 0) {
      labCupboard(q.at(0, -0.148, 0, 0.019), step - 0.015, 1.618, rnd, true)
      supplyTrays(q.at(0, -0.148, 0, 1.656), 0)
      continue
    }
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
    labCupboard(f.at(x, -0.148, 0, 1.437), step - 0.015, Math.min(1.112, H - 1.62), rnd)
    if (life) supplyTrays(f.at(x, -0.148, 0, 2.568), j)
    if ((life || f.room.id === 'a2-chemistry-7') && j !== 0) {
      const tray = q.at(-step / 2 + 0.168, 0.037)
      tray.box(0, 0.012, 0, 0.277, 0.024, 0.403, '#60645a')
      for (const a of [-1, 1])
        for (const b of [-1, 1])
          vessel(
            tray.at(a * 0.067, b * 0.097, 0, 0.024),
            0.139 + 0.029 * (j % 2) - 0.024 * b,
            a < 0 ? '#e9e5d8' : '#885833',
          )
      tray.block(0, 0, 0.277, 0.403, 0.228)
    }
  }
}

// An original diagram, in the position of the large chart in the
// chemistry photograph. Keep the two complete inner series below.
function elementChart(g, w, h) {
  const rows = [
    'H . . . . . . . . . . . . . . . . He',
    'Li Be . . . . . . . . . . B C N O F Ne',
    'Na Mg . . . . . . . . . . Al Si P S Cl Ar',
    'K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr',
    'Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe',
    'Cs Ba * Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn',
    'Fr Ra ** Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og',
    '. . La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu',
    '. . Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr',
  ]
  g.fillStyle = '#f9f6e8'
  g.fillRect(0, 0, w, h)
  const u = w / 18.55,
    v = h / 9.85
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = '#343a3b'
  g.font = 'bold ' + u * 0.588 + 'px Arial, sans-serif'
  g.fillText('PERIODIC TABLE OF THE ELEMENTS', w * 0.405, v * 1.388, u * 9.4)
  for (const [j, row] of rows.entries()) {
    for (const [i, symbol] of row.split(' ').entries()) {
      if (symbol === '.') continue
      const x = (i + 0.276) * u,
        y = (j + (j > 6 ? 0.58 : 0.253)) * v
      g.strokeStyle = '#a8a69c'
      g.lineWidth = u * 0.027
      g.strokeRect(x, y, u, v)
      g.fillStyle = i < 2 || i > 14 ? '#a6483f' : j < 7 ? '#202e39' : '#235371'
      g.font = 'bold ' + u * 0.621 + 'px Arial, sans-serif'
      g.fillText(symbol, x + u / 2, y + v * 0.524, u * 0.899)
    }
  }
}
function elements(f) {
  f.box(0, 2.146, 0, 2.401, 1.193, 0.022, '#a29f92')
  f.panel(0, 2.146, 0.014, 2.378, 1.172, 'chem-elements', elementChart)
  const q = f.at(-0.176, 0.376)
  counter(q, 2.113, 0.655, 0.924)
  const top = q.at(0, 0, 0, 0.924)
  rack(top.at(-0.681, 0.023))
  balance(top.at(-0.319, -0.038))
  for (const s of [-1, 1]) {
    const box = top.at(0.481 + s * 0.256, -0.024)
    box.soft(0, 0.159, 0, 0.464, 0.315, 0.419, '#d6d7ca')
    box.box(0, 0.15, 0.212, 0.424, 0.078, 0.009, '#8d9999')
    box.box(-0.082, 0.15, 0.222, 0.163, 0.041, 0.009, '#273a43')
    box.block(0, 0, 0.464, 0.419, 0.316)
  }
}

function labIsland(f, length, rnd, chem) {
  const depth = 0.903,
    h = 0.92
  counter(f, length, depth, h, true)
  const n = Math.max(2, Math.floor(length / 1.158))
  const top = f.at(0, 0, 0, h)
  sequence(-length * 0.5 + length / (2 * n), length * 0.5 - length / (2 * n), n, (x, i) => {
    const station = top.at(x, 0)
    chair(
      f.at(x + 0.037, 0.611 + rnd() * 0.063, Math.PI + rnd() * 0.22 - 0.11),
      i % 2 ? graphite : navy,
      'stool',
    )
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
      if (f.room.id === 'a2-biology-1' && i === 0) {
        const box = station.at(-0.434, 0.049, -0.159)
        box.box(0, 0.077, 0, 0.387, 0.154, 0.247, '#d8d6c8')
        box.box(0, 0.174, 0, 0.395, 0.039, 0.256, '#f4f2e9')
        box.box(-0.09, 0.195, 0, 0.037, 0.004, 0.256, '#e0cd9d')
        box.block(0, 0, 0.395, 0.256, 0.193)
      } else notes(station.at(-0.267, 0.161, rnd() * 0.148))
    }
    station.box(0.227, 0.056, -0.306, 0.22, 0.112, 0.083, 'metal #9a9485')
    for (const s of [-1, 1]) station.box(0.227, 0.066, -0.306 + s * 0.046, 0.135, 0.056, 0.011, ink)
    if (i === 0 || i === 2) pencils(station.at(-0.265, -0.229), graphite)
    else book(station.at(-0.227, -0.233, 0.089), 0.237, '#bf473a')
  })
}

// The floor shader lays a four-tile repeat in world XZ. Register the
// occasional olive insets to that grid, including the reversed wing.
function insets(f, w, d) {
  const pitch = 2.438 / 4,
    c = Math.cos(f.a)
  const lo = (x) => Math.ceil(x / pitch)
  for (let i = lo(f.x - w / 2 + 0.081); i <= (f.x + w / 2 - 0.081) / pitch - 1; i++)
    for (let j = lo(f.z - d / 2 + 0.081); j <= (f.z + d / 2 - 0.081) / pitch - 1; j++)
      if ((i + 2 * j) % 13 === 0)
        f.box(
          ((i + 0.5) * pitch - f.x) * c,
          0.002,
          ((j + 0.5) * pitch - f.z) * c,
          0.591,
          0.004,
          0.591,
          'tile #777857',
        )
}

function labCeiling(f, H, chemistry) {
  // Recessed, rectangular light panels and square returns appear in
  // both class photographs. Rows run parallel to the teaching benches.
  const along = chemistry ? [-2.82, -0.381, 2.057] : [-1.533, 1.515]
  const across = chemistry ? [-2.622, 0.426, 3.474] : [-2.786, -0.347, 2.091]
  const g = chemistry ? f : f.at(0, 0, half)
  for (const x of along) {
    for (const z of across) {
      g.box(x, H - 0.018, z, 0.614, 0.034, 1.222, 'metal #b6b5ab')
      g.box(x, H - 0.037, z, 0.578, 0.012, 1.183, 'glow #fffbe8')
      g.light(x, H - 0.071, z, 2.528, 0.818)
    }
  }
  for (const [i, z] of [across[0], across[2]].entries()) {
    const x = chemistry ? (i ? -1.6 : 0.838) : 0
    g.box(x, H - 0.022, z, 0.593, 0.042, 0.593, '#85857a')
    for (let j = 0; j < 5; j++) {
      const w = 0.542 - j * 0.094
      g.box(x, H - 0.044 - j * 0.009, z, w, 0.012, w, j % 2 ? '#7c7e74' : '#c7c5b7')
    }
  }
}

export function wetLab(f, w, d, H) {
  const chem = f.room.kind === 'chemistry',
    rnd = seed(f.room.id)
  const side = chem !== f.room.name.includes('sciences') ? -1 : 1
  const length = d - 3.286,
    spacing = 1.181 + (w - 7.1) * 0.234
  if (f.room.lamps === false) labCeiling(f, H, chem)
  insets(f, w, d)
  for (const s of [-1, 1]) labIsland(f.at(s * spacing, -0.093, s * half), length, rnd, chem)
  storage(f.at(side * (w * 0.5 - 0.473), 0, -side * half), d - 1.124, H, rnd, chem)
  const wall = f.at(0.127, -d * 0.5 + 0.147)
  if (f.room.id === 'a2-biology-1') {
    storage(f.at(0.057, -d / 2 + 0.473), 4.758, H, seed('lab-return'), false, true)
  } else {
    board(f.room.stand ? boardStand(wall, 4.361) : wall, 4.031)
  }
  if (f.room.id === 'a2-chemistry-7') elements(f.at(-2.129, d / 2 - 0.126, Math.PI))
  // Keep both cases between the paired slots in the end classroom.
  const shelving = f.at(-side * (w * 0.5 - 0.437), d > 8.04 ? -0.313 : -0.57, side * half)
  counter(shelving, 3.679, 0.669, 0.937)
  if (chem) {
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
  } else {
    for (let i = -1; i <= 1; i++) labCupboard(shelving.at(i * 1.219, -0.12, 0, 1.417), 1.173, 1.073, rnd)
    balance(shelving.at(0, 0.055, 0, 0.938))
    for (const s of [-1, 1]) {
      rack(shelving.at(s * 0.84, 0.054, 0.114, 0.938))
      vessel(shelving.at(s * 1.527, -0.064, 0, 0.938), 0.196, '#815029')
    }
  }
  // Separate short demonstration bench at the end of the board.
  const demo = f.at(-side * (w * 0.5 - 0.521), d * 0.5 - (d > 8.04 ? 1.585 : 1.004), side * half)
  counter(demo, 1.747, 0.725, 0.92)
  if (chem) microscope(demo.at(-0.375, 0.016, -0.374, 0.92))
  else rack(demo.at(-0.364, 0, 0, 0.92))
  book(demo.at(0.238, 0.052, 0.16, 0.92))
  pencils(demo.at(0.597, -0.094, 0, 0.92), teal)
  f.target(0.065 * side, d * 0.5 - 0.833, Math.PI - 0.193 * side, 0.245)
}

// A slotted dynamics rail, wheeled carts and two spirit levels reproduce
// the gray demonstration surface and orange/blue measuring instruments.
function track(f, length, color) {
  const n = length * 0.5
  f.box(0, 0.029, 0, length, 0.054, 0.207, steel)
  for (const s of [-1, 1]) {
    f.box(0, 0.062, 0.084 * s, length, 0.014, 0.015, graphite)
    f.box(s * (n - 0.025), 0.083, 0, 0.049, 0.157, 0.227, ink)
    const car = f.at(s * length * 0.285, 0)
    car.box(0, 0.149, 0, 0.254, 0.091, 0.177, s === 1 ? color : '#b53829')
    car.box(0, 0.192, 0, 0.227, 0.012, 0.16, graphite)
    car.box(0, 0.146, 0.092, 0.128, 0.034, 0.004, '#e0e4e1')
    for (const x of [-0.084, 0.084])
      for (const z of [-0.085, 0.085]) car.cylinder(x, 0.111, z, 0.081, 0.031, 0.081, ink, 0, half)
  }
  f.block(0, 0, length, 0.229, 0.2)
}

function cradle(f) {
  const bar = 'metal #a8a895'
  f.box(0, 0.019, 0, 0.658, 0.038, 0.367, oak)
  for (const s of [-1, 1]) {
    const z = s * 0.131
    f.rod([-0.261, 0.038, z], [-0.261, 0.536, z], 0.021, bar)
    f.rod([0.261, 0.038, z], [0.261, 0.536, z], 0.021, bar)
    f.rod([-0.27, 0.537, z], [0.27, 0.537, z], 0.021, bar)
    for (let k = -2; k <= 2; k++) f.rod([0.088 * k, 0.531, z], [0.088 * k, 0.16, 0], 0.005, ink)
  }
  for (let i = -2; i <= 2; i++) f.ball(0.088 * i, 0.16, 0, 0.088, 0.088, 0.088, steel)
  f.block(0, 0, 0.663, 0.367, 0.546)
}

function level(f) {
  f.box(0, 0.036, 0, 0.527, 0.072, 0.046, '#de5220')
  for (let i = -1; i <= 1; i++) {
    const q = f.at(i * 0.174, 0)
    q.box(0, 0.036, 0.022, 0.092, 0.054, 0.009, '#f5f1d8')
    q.box(0, 0.036, 0.027, 0.081, 0.038, 0.006, graphite)
    q.box(0, 0.036, 0.031, 0.066, 0.025, 0.004, '#aab747')
    q.box(0, 0.036, 0.035, 0.022, 0.02, 0.004, paper)
  }
}

export function physics(f, w, d) {
  const rnd = seed(f.room.id),
    side = f.room.name === 'Physical science' ? 1 : -1
  const l = (d - 3.44) * 0.49
  for (const s of [-1, 1])
    for (const j of [-1, 1]) {
      const bench = f.at(s * (1.117 + (w - 7.1) * 0.374), j * (l / 2 + 0.525), s * half)
      table(bench, l, 0.914, 0.858, '#aaa9a6')
      const top = bench.at(0, 0, 0, 0.858)
      if (s === -j * side) {
        track(top.at(0, -0.066), l - 0.247, '#1f4cbd')
        level(top.at(-l * 0.157, 0.249, 0.093))
      } else {
        cradle(top.at(0.248, -0.155, 0.086))
        if (l > 1.9) book(top.at(-0.657, -0.139, 0.073), 0.262, navy)
        notes(top.at(-0.313, 0.143, 0.075))
      }
      for (const k of [-1, 1]) chair(bench.at(k * l * 0.221, 0.655, Math.PI + rnd() * 0.132), navy, 'stool')
    }
  const wall = f.at(0, -d * 0.5 + 0.159)
  board(f.room.stand ? boardStand(wall, 4.624) : wall, 4.391)
  const extra = f.at(side * (w * 0.5 - 0.149), -0.611, -side * half)
  const width = d * 0.463
  extra.box(0, 1.582, 0, width, 1.352, 0.059, steel)
  extra.box(0, 1.582, 0.026, width - 0.051, 1.297, 0.021, chalk)
  extra.box(0, 0.894, 0.047, width, 0.026, 0.113, steel)
  extra.box(-width * 0.27, 0.923, 0.064, 0.132, 0.041, 0.063, graphite)
  extra.block(0, 0.03, width, 0.143, 2.263, 0, 0.876)
  const desk = f.at(side * (w * 0.5 - 0.585), d * 0.5 - 1.385, -side * half)
  table(desk, 1.827, 0.793, 0.761)
  chair(desk.at(side === 1 ? -0.214 : 0.336, 0.613, Math.PI + 0.17), navy)
  book(desk.at(0.247, 0.086, -0.15, 0.761))
  pencils(desk.at(-0.173, -0.073, 0, 0.761))
  level(desk.at(-0.432, 0.177, 0.177, 0.761))
  const store = f.at(-side * (w * 0.5 - 0.44), 0, side * half)
  cabinet(store, d * 0.619, 0.546, 0.905)
  const top = store.at(0, 0.035, 0, 0.905)
  track(top.at(-d * 0.153, 0), d * 0.253, '#14518d')
  level(top.at(d * 0.12, 0.038))
  pencils(top.at(d * 0.211, -0.035))
  top.box(0, 0.795, -0.178, d * 0.566, 0.059, 0.195, oak)
  top.block(0, -0.178, d * 0.566, 0.201, 0.825, 0, 0.76)
  for (const i of [-1, 1]) {
    top.box(i * d * 0.208, 0.665, -0.225, 0.034, 0.243, 0.044, steel)
    top.beam([i * d * 0.208, 0.543, -0.219], [i * d * 0.208, 0.769, -0.089], 0.027, steel)
  }
  sequence(-d * 0.229, d * 0.229, 8, (x, i) => {
    const w = 0.279 + rnd() * 0.151,
      h = 0.148 + rnd() * 0.166
    top.box(x, 0.825 + h / 2, -0.163, w, h, 0.221, i % 3 ? graphite : navy)
    top.box(x, 0.825 + h / 2, -0.049, w * 0.476, 0.059, 0.01, paper)
  })
  f.target(0.054, d * 0.5 - 0.798, Math.PI + 0.163 * side, 0.251)
}
