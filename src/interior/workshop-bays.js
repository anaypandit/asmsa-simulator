import { iceBin } from './workshop-appliances.js'
import { half, seed, sequence } from './model.js'
import { paper, oak, maple, chair, table, cabinet, print, book, screen, lineLight } from './furniture.js'
import { shopDesign } from '../woodshop.js'
import { outsideDoor } from './workshop-doors.js'
import {
  carton,
  tub,
  rack,
  turnedBowl,
  modelBridge,
  potStack,
  trolley,
  easel,
  workTable,
  smallHouse,
  samples,
  benchSeat,
  chairStack,
} from './workshop-fixtures.js'

const sides = [-1, 1],
  dark = 'metal #495156',
  iron = 'metal #788082',
  zinc = 'metal #b8bbb4'
const bayColor = ['#486163', '#3d566a', '#744e37']
const hazard = '#dbc079'
const concrete = 'stone #9a988f'
const ridgeGlass = 'metal #d4d2c7'

// All three openings on each shed use the width of the recessed panels
// in shops.js. Their virtual exits are the same area as the floor drawing.
function roller(f, id, height, index, accent) {
  const { face: g, w } = outsideDoor(f, id, height)
  g.box(0, height / 2, 0.119, w, height, 0.044, '#595e5a')
  for (let j = 0; j < 10; j++) {
    const y = ((j + 0.5) * height) / 10
    g.box(0, y, 0.145, w - 0.085, height / 10 - 0.014, 0.031, '#c1c2b9')
    g.box(0, y - 0.057, 0.166, w - 0.094, 0.026, 0.016, '#abaea6')
    g.box(0, y + 0.061, 0.166, w - 0.094, 0.016, 0.014, '#d1d0c6')
  }
  for (const s of sides) {
    const x = s * (w * 0.5 + 0.026)
    g.box(x, height * 0.5, 0.159, 0.103, height, 0.105, dark)
    g.box(x, height * 0.5, 0.218, 0.054, height, 0.048, zinc)
    for (let i = 0; i < 5; i++) g.box(x, ((i + 0.5) * height) / 5, 0.248, 0.081, 0.069, 0.029, iron)
    g.box(x, 0.241, 0.267, 0.148, 0.48, 0.156, hazard)
    g.box(x, 0.035, 0.269, 0.181, 0.067, 0.2, dark)
    g.rod([x, height, 0.192], [x, height + 0.22, 0.491], 0.055, iron)
    g.box(x, height + 0.222, 1.466, 0.056, 0.069, 1.98, iron)
    const roof = f.room.height + 0.208
    const bottom = height + 0.222
    g.cyl(x, (bottom + roof) * 0.5, 2.418, 0.032, roof - bottom, iron)
    g.box(x, roof - 0.037, 2.418, 0.137, 0.055, 0.198, iron)
    g.block(x, 0.23, 0.152, 0.216, 0.566)
    // Painted floor lines leave the virtual threshold open.
    g.box(x, 0.003, 1.794, 0.059, 0.006, 2.701, hazard)
    g.box(x - 0.23 * s, 0.003, 3.128, 0.505, 0.006, 0.049, hazard)
  }
  g.box(0, height + 0.835, 2.418, w + 0.235, 0.058, 0.064, iron)
  g.box(0, height + 0.076, 0.14, w + 0.225, 0.147, 0.08, accent)
  g.box(0, 0.042, 0.192, w, 0.081, 0.076, 'rubber #393b3c')
  g.rod([-w * 0.526, height + 0.21, 0.273], [w * 0.526, height + 0.21, 0.273], 0.103, iron)
  g.box(0, height + 0.499, 0.142, 1.188, 0.329, 0.044, accent)
  g.label(0, height + 0.499, 0.171, 1.08, 0.269, '0' + index + '   /   Outside', null, paper)
  for (const j of sides) g.box(j * 0.763, 0.649, 0.207, 0.268, 0.051, 0.079, dark)
}
function endWall(f, H, w, tone, rise, open = false) {
  // These walls have triangular heads with the same ridge as the cap.
  f.poly(
    [
      [-w / 2, H - 0.003, 0],
      [0, H + rise, 0],
      [w / 2, H - 0.003, 0],
    ],
    tone,
  )
  if (open) return
  f.box(0, H * 0.5, 0, w, H, 0.198, tone)
  f.box(0, 0.142, 0.113, w, 0.285, 0.074, concrete)
  const thick = '#bcbbb0'
  sequence(-w / 2 + 0.214, w / 2 - 0.214, 39, (t) => {
    const h = H + rise * (1 - (2 * Math.abs(t)) / w)
    f.box(t, h * 0.5, 0.108, 0.029, h, 0.023, thick)
  })
  for (const x of [-3.04, 0, 3.04]) f.box(x, (H - 0.174) * 0.5, 0.14, 0.124, H - 0.18, 0.097, iron)
  for (const y of [0.377, 1.848, H - 0.413]) f.box(0, y, 0.139, w, 0.079, 0.103, zinc)
}
function crossFrame(f, d, H, rise, overWall = false) {
  const finish = 'metal #646a69'
  for (const s of sides) {
    const z = (d * 0.5 - 0.18) * s
    if (!overWall) {
      f.box(0, H * 0.484, z, 0.164, H * 0.947, 0.114, finish)
      f.box(0, H * 0.483, z - 0.077 * s, 0.23, H * 0.94, 0.031, iron)
      f.box(0, 0.143, z, 0.296, 0.273, 0.265, iron)
      f.block(0, z - 0.041 * s, 0.262, 0.218, H - 0.35)
    }
    f.box(0, H - 0.386, z, 0.219, 0.419, 0.27, dark)
    const a = [0, H + rise - 0.179, 0],
      b = [0, H - 0.19, z]
    f.beam(a, b, 0.134, finish, 0.184)
    f.beam([0, H - 1.03, z], [0, H + 0.045, 0.683 * z], 0.114, finish, 0.105)
    f.rod([0, H - 0.369, z], [0, H - 0.369, 0], 0.02, dark)
  }
  f.box(0, H + rise - 0.197, 0, 0.183, 0.241, 0.353, iron)
}

export function hall(f, b, index = 2) {
  const w = b ? b.right - b.left : 21.336,
    d = b ? b.back - b.front : 12.192,
    H = f.room.height
  const x = w / 2,
    z = d / 2,
    rise = (b ? b.pitch : shopDesign.pitch) * z
  const finish = 'plaster #d6d4c9'
  const accent = bayColor[index]
  const frames = b ? 5 : 4
  const rafter = Math.atan(rise / z)
  for (const s of sides) {
    const angle = s === 1 ? Math.PI : 0
    const g = f.at(0, z * s, angle)
    g.box(0, H * 0.5, 0, w, H, 0.199, finish)
    g.box(0, 0.158, 0.106, w, 0.312, 0.056, concrete)
    g.box(0, H - 0.124, 0.135, w, 0.166, 0.083, iron)
    g.box(0, 0.364, 0.137, w, 0.103, 0.031, accent)
    sequence(-x + 0.253, x - 0.253, Math.round(w / 0.305), (t) =>
      g.box(t, H * 0.506, 0.108, 0.029, H - 0.193, 0.017, '#bebdb5'),
    )
    for (const h of [1.874, H - 1.009]) if (s > 0) g.box(0, h, 0.14, w, 0.077, 0.061, zinc)
    endWall(f.at(s * x, 0, -s * half), H, d, finish, rise, !b && s > 0)
    f.poly(
      [
        [-x, H, z * s],
        [x, H, z * s],
        [x, H + rise, 0],
        [-x, H + rise, 0],
      ],
      '#d4d3c9',
    )
    for (let i = 1; i < 6; i++) {
      const ratio = i / 6
      f.box(0, H + rise * (1 - ratio) - 0.057, s * z * ratio, w, 0.092, 0.061, ridgeGlass, 0, s * rafter)
    }
    sequence(-x + 0.112, x - 0.112, Math.round(w / 0.618), (u) =>
      f.box(
        u,
        H + rise * 0.5 - 0.024,
        z * 0.5 * s,
        0.025,
        0.035,
        Math.hypot(z, rise),
        '#b9b9b2',
        0,
        s * rafter,
      ),
    )
  }
  f.box(0, H + rise - 0.114, 0, w, 0.146, 0.253, zinc)
  if (b) {
    sequence(-x + 0.267, x - 0.267, frames + 1, (t) => crossFrame(f.at(t, 0), d, H, rise))
  } else {
    // The two full-height bays meet below the same ridge.
    const u = 1.524
    f.poly(
      [
        [u, H - 0.01, -z],
        [u, H + rise, 0],
        [u, H - 0.01, z],
      ],
      finish,
    )
    for (const t of [-x + 0.28, -4.61, u, 7.62, x]) crossFrame(f.at(t, 0), d, H, rise, t === u || t === x)
  }
  // The later rendering shows a steel door under a hood beside each
  // sectional door. The earlier plan alone leaves their order unclear.
  if (b) ['main', 'center', 'end'].forEach((id, j) => roller(f, id, 2.762, j + 1, accent))
  else {
    shopDesign.bays.forEach(({ id, h }, j) => roller(f, id, h, j + 1, accent))
    for (const { id, h } of shopDesign.doors) {
      if (id === 'main') continue
      const { face: g, w } = outsideDoor(f, id, h)
      const iron = 'metal #626864'
      g.box(0, h / 2, 0.146, w, h, 0.061, 'metal #b5b9b1')
      for (const side of sides) {
        g.box(side * (w / 2 + 0.018), h / 2, 0.172, 0.078, h, 0.087, dark)
        g.box(side * (w / 2 - 0.031), h / 2, 0.181, 0.023, h, 0.024, iron)
      }
      g.box(0, h + 0.035, 0.161, w + 0.115, 0.093, 0.084, dark)
      g.box(0, h - 0.073, 0.194, w - 0.136, 0.125, 0.053, iron)
      g.box(0, 0.127, 0.193, w - 0.066, 0.217, 0.022, iron)
      g.box(0.368, 1.019, 0.196, 0.119, 0.222, 0.04, zinc)
      g.rod([0.368, 1.012, 0.21], [0.368, 1.012, 0.281], 0.033, dark)
      g.rod([0.368, 1.012, 0.281], [0.245, 1.012, 0.281], 0.03, dark)
      g.label(0, 1.688, 0.182, 0.477, 0.144, 'Outside', '#355658')
      g.box(0, 0.012, 0.231, w - 0.066, 0.024, 0.17, zinc)
    }
  }
  sequence(-x + 1.8, x - 1.8, b ? 7 : 5, (t) => {
    if (!b && Math.abs(t - 1.524) < 1.38) return
    for (const s of sides) {
      // Keep both end strips clear of the display and stock enclosures.
      const offset = b ? 0 : t > 8 && s > 0 ? -0.945 : t < -8 && s > 0 ? -0.365 : -0.177
      const g = f.at(t + offset, s * 2.58)
      lineLight(g, 2.03, H + rise * 0.482, 0.896)
      g.box(0, H + rise * 0.482 - 0.921, 0, 2.05, 0.084, 0.198, zinc)
      for (const p of sides)
        g.box(0, H + rise * 0.482 - 0.973, p * 0.05, 1.983, 0.034, 0.071, 'glow #fff9e8')
    }
  })
  // Shallow concrete joints are flat and below the feet of the props.
  sequence(-x + w / frames, x - w / frames, frames - 1, (t) =>
    f.box(t, 0.001, 0, 0.017, 0.002, d - 0.102, '#76736c'),
  )
  for (const t of [-z * 0.518, 0, z * 0.518]) f.box(0, 0.001, t, w - 0.103, 0.002, 0.013, '#747167')
  if (b) {
    // A square inset can be seen on the end of the metal building in
    // the school's 2025 site photos. Its inside face is illustrative.
    const g = f.at(-x + 0.209, 0, half)
    g.box(0, 2.606, 0, 1.166, 1.166, 0.139, dark)
    for (let i = 0; i < 14; i++) g.box(0, 2.138 + i * 0.072, 0.082, 1.033, 0.057, 0.087, zinc, 0, 0.62)
  }
}

// Furnishings in the older sheds are a visual interpretation. Neither
// the data nor the construction photos establish stored inventory.
function tableCart(f) {
  for (const s of sides)
    for (const t of sides) {
      const x = 0.861 * s,
        z = t * 0.282
      f.cylinder(x, 0.081, z, 0.159, 0.051, 0.159, 'rubber #424444', 0, half)
      f.cylinder(x, 0.081, z, 0.087, 0.06, 0.087, zinc, 0, half)
      f.box(x, 0.169, z, 0.05, 0.079, 0.059, iron)
    }
  f.box(0, 0.208, 0, 2.093, 0.066, 0.814, dark)
  for (const s of sides) {
    f.cyl(s * 0.963, 0.612, 0, 0.052, 0.828, iron)
    f.rod([s * 0.962, 1.027, -0.293], [s * 0.962, 1.027, 0.293], 0.055, iron)
  }
  for (let i = 0; i < 7; i++) {
    f.soft(0, 0.273 + i * 0.089, 0, 1.834, 0.064, 0.743, '#e3e0d3')
    f.box(0, 0.317 + i * 0.089, 0, 1.741, 0.025, 0.519, iron)
  }
  f.block(0, 0, 2.095, 0.817, 1.048)
}
// Original pieces for the rolling exhibit boards, drawn once per print.
function study(f, w, h, k) {
  f.box(0, 0, 0, w + 0.041, h + 0.043, 0.038, dark)
  f.box(0, 0, 0.022, w, h, 0.008, paper)
  f.panel(0, 0, 0.028, w * 0.892, h * 0.875, 'workshop-study-' + k + '-' + w, (g, W, H) => {
    g.scale(W / 200, H / 200)
    const paper = ['#20303f', '#e6d7b4', '#cadfcf', '#eee0bd', '#515343'][k]
    g.fillStyle = paper
    g.fillRect(0, 0, 200, 200)
    if (k === 1 || k === 4) {
      const leaf = ['#749079', '#365443', '#b64632', '#daa348', '#83946c']
      g.strokeStyle = k === 1 ? '#536b57' : '#c9c3a2'
      g.lineWidth = 2
      g.beginPath()
      g.moveTo(43, 207)
      g.quadraticCurveTo(62, 78, 151, 19)
      g.stroke()
      for (let i = 1; i < 15; i++) {
        const t = i / 15
        const x = 43 + 38 * t + 70 * t * t,
          y = 207 - 258 * t + 70 * t * t
        const dir = i % 2 ? 1 : -1,
          span = 29 + 39 * Math.sin(t * Math.PI)
        g.save()
        g.translate(x, y)
        g.rotate(dir * 0.976 + t * 0.74 - 0.296)
        g.fillStyle = leaf[(k + i) % 5]
        g.beginPath()
        g.moveTo(0, 0)
        g.bezierCurveTo(-25, -15, -9, -span, 0, -span)
        g.quadraticCurveTo(25, -span * 0.57, 0, 0)
        g.fill()
        g.strokeStyle = paper
        g.lineWidth = 0.74
        g.beginPath()
        g.moveTo(0, 0)
        g.lineTo(0, -span * 0.83)
        g.stroke()
        g.restore()
      }
    } else if (k === 3) {
      const rnd = seed('patchwork')
      const palette = ['#ba583d', '#dab84f', '#e9cd97', '#243b49', '#648481']
      for (let i = 0; i < 16; i++) {
        g.save()
        g.translate(25 + 50 * (i % 4), 25 + 50 * Math.floor(i / 4))
        g.rotate(half * (i % 4))
        g.fillStyle = palette[Math.floor(rnd() * 5)]
        g.beginPath()
        g.moveTo(-25, -25)
        g.arc(-25, -25, 50, 0, half)
        g.fill()
        g.fillStyle = palette[(i + 1) % 5]
        g.beginPath()
        g.arc(-25, -25, 24, 0, half)
        g.lineTo(-25, -25)
        g.fill()
        g.restore()
      }
    } else {
      g.translate(100, 100)
      for (let i = 0; i < 24; i++) {
        g.lineWidth = 1.45
        g.strokeStyle = k === 0 ? (i % 2 ? '#dcb878' : '#e88462') : i % 2 ? '#254155' : '#497765'
        g.beginPath()
        g.ellipse(0, 0, k === 0 ? 88 : 95, k === 0 ? 35 : 59, (i * Math.PI) / 24, 0, Math.PI * 2)
        g.stroke()
      }
      g.fillStyle = k === 0 ? '#efe3c3' : '#b94633'
      g.beginPath()
      g.arc(0, 0, k === 0 ? 14 : 43, 0, Math.PI * 2)
      g.fill()
    }
  })
}
function frameCart(f, idx) {
  const w = 2.29
  for (const s of sides) {
    f.box(s * 1.067, 0.131, 0, 0.104, 0.257, 1.034, dark)
    f.box(s * 1.067, 1.075, 0, 0.077, 2.098, 0.082, dark)
  }
  f.box(0, 1.086, 0, w, 1.965, 0.079, '#ddd7cb')
  for (const i of sides) {
    const g = f.at(0, i * 0.051, i < 0 ? Math.PI : 0)
    const left = (idx + i + 5) % 5,
      right = (left + 2) % 5
    study(g.at(-0.491, 0, 0, 1.22), 0.735, 0.892, left)
    if (idx % 3) study(g.at(0.533, 0, 0, 1.328), 0.757, 0.626, right)
    else print(g.at(0.533, 0, 0, 1.328), 0.757, 0.626, left % 3)
    for (const x of [-0.491, 0.533]) {
      g.box(x, 0.676, 0.005, 0.275, 0.07, 0.029, paper)
      for (let j = 0; j < 3; j++)
        g.box(x - 0.021, 0.692 - j * 0.016, 0.021, 0.138 + 0.029 * j, 0.004, 0.004, dark)
    }
  }
  f.block(0, 0, w, 1.039, 2.195)
  f.shade(0, 0, w, 0.315, 0.472)
}
function wallMark(f, w, title, tone) {
  for (const k of sides) f.box(w * 0.401 * k, 0, -0.177, 0.06, 0.122, 0.324, iron)
  f.box(0, 0, 0, w, 0.489, 0.056, tone)
  f.label(0, 0, 0.032, w - 0.081, 0.45, title, null, paper)
}
export function bay(f, w, d) {
  const { section: i, shed: j } = f.room
  const q = w / 2,
    r = d / 2,
    c = bayColor[j]
  const xEntry = 3.049 - q
  const shelves = f.at(0, r - 0.746, Math.PI)
  const fill = j ? ['boxes', 'bins', 'boxes'] : ['pottery', 'bins', 'towels']
  sequence(-q + 1.481, q - 1.48, i ? 5 : 2, (t, k) => {
    const load = i === 0 || k < 2 || k === 3 ? fill[i] : i === 2 ? 'bins' : 'boxes'
    rack(shelves.at(t, 0), 2.195, 0.738, load, i !== 0 && k !== 3)
  })
  wallMark(f.at(0, r - 0.428, Math.PI, 2.776), i === 1 ? 3.973 : 3.188, f.room.name, c)
  f.box(-q, 0.004, 0, 0.057, 0.004, d - 0.686, '#aea596')
  if (i === 0) {
    if (!j) {
      for (let n = 0; n < 2; n++) {
        const u = f.at(-q + 0.886, 1.721 - 3.535 * n, half)
        workTable(u, 2.602, 0.853)
        sequence(-0.939, 0.939, 5, (v, k) =>
          potStack(
            u.at(v, 0, 0, 0.855),
            0.294 + 0.028 * (k % 2),
            3 + (k % 2),
            k % 3 ? '#b77456' : '#70706a',
          ),
        )
        tub(u.at(0.218, -0.022, 0, 0.259), 0.61, 0.419, 0.252, '#6f8578')
      }
      const cart = f.at(1.685, 1.324, -1.317)
      trolley(cart, false, c)
      for (const t of sides) potStack(cart.at(0.231 * t, 0, 0, 0.794), 0.218, 2)
    } else {
      const g = f.at(-q + 1.039, 1.097, half)
      workTable(g, 3.104, 1.078)
      for (let k = -1; k <= 1; k++)
        carton(g.at(0.829 * k, 0.132 * k, k * 0.14, 0.855), 0.555, 0.415, k === 1 ? 0.452 : 0.288, k + 1)
      trolley(f.at(1.821, -0.863, 0.638), true, c)
      rack(f.at(-q + 0.813, -2.913, half), 2.044, 0.75, 'boxes', false)
    }
  } else if (i === 1) {
    if (j) {
      for (let row = 0; row < 3; row++) {
        const z = 2.572 - 2.102 * row
        for (let k = 0; k < 2; k++) {
          const g = f.at(-3.68 + 2.146 * k, z, 0.013 * row)
          table(g, 1.406, 0.596, 0.755, 'oak #d3bf97')
          chair(g.at(0, 0.576, Math.PI - 0.12 * k), '#435c69')
        }
        for (let k = 0; k < 3; k++)
          chairStack(f.at(1.507 + 1.134 * k, z, 0.047 * k), 4 + row, k === 1 ? '#777b68' : '#3a5c73')
      }
      trolley(f.at(3.237, -4.281, -0.222), true, c)
    } else {
      for (let k = -1; k <= 1; k++)
        for (const s of sides) benchSeat(f.at(k * 2.046 + 0.664, s * 1.04, s > 0 ? 0 : Math.PI))
      for (const t of sides)
        for (let k = 0; k < 3; k++) {
          const g = f.at(4.593 + 1.034 * t * 0.45, k * 1.252 - 1.493)
          potStack(g, 0.641, 2 + k, '#9d8c72')
          g.block(0, 0, 0.621, 0.621, 0.691)
        }
      trolley(f.at(-4.603, 1.511, -1.23), true, c)
      for (const t of [0.103, 3.171]) cabinet(f.at(t, -r + 0.631), 2.412, 0.575, 0.911, '#838b85')
    }
  } else {
    if (j) {
      for (let k = 0; k < 2; k++)
        for (const s of sides)
          frameCart(f.at(1.536 + 3.023 * k, 2.197 * s, 0.061 * s), 2 * k + (s === 1 ? 1 : 0))
      for (let i = 0; i < 3; i++) frameCart(f.at(-4.653, 2.831 - 1.264 * i, 0.051), i + 4)
      tableCart(f.at(2.723, -4.456, 0.072))
    } else {
      for (let row = 0; row < 3; row++)
        for (let k = 0; k < 4; k++)
          chairStack(
            f.at(0.743 + k * 1.162, 2.503 - row * 1.694, -0.083),
            5 + (row % 2),
            k % 2 ? '#386074' : '#334757',
          )
      for (let i = 0; i < 3; i++) tableCart(f.at(-3.289, 2.365 - i * 1.39, 0.064 * i))
      rack(f.at(2.087, -r + 0.758), 3.258, 0.727, 'boxes', false)
    }
    rack(f.at(q - 0.797, 0.124, -half), 2.598, 0.684, j ? 'bins' : 'towels')
  }
  f.target(xEntry, -r + 1.191, i === 0 ? 0.086 : i === 1 ? 0.391 : 0.369, 0.189)
}

// Sample objects for an interpreted hands-on woodworking room. These
// are finished student-scale objects, not replicas of a class project.
function exhibit(f, i) {
  if (i === 3) {
    modelBridge(f.at(-0.038, 0.023, -0.198))
    book(f.at(0.828, -0.229, 0.42), 0.211, '#447473', 0.017, 0.258)
  } else if (i === 0) {
    smallHouse(f.at(-0.311, -0.039, 0.372), 0.412)
    smallHouse(f.at(0.203, 0.054, -0.336), 0.273, 'oak #b68048')
    book(f.at(0.666, 0.005, 0.34), 0.248, '#37707c', 0.022, 0.344)
  } else if (i === 1) {
    const x = f.at(0.326, 0, -0.098)
    x.box(0, 0.101, 0, 0.524, 0.203, 0.302, 'oak #ba834c')
    x.box(0, 0.219, 0, 0.541, 0.055, 0.32, 'oak #d6b88b')
    x.box(0, 0.25, 0, 0.452, 0.014, 0.231, 'oak #9a6942')
    for (const k of sides)
      for (let j = 0; j < 3; j++) x.box(k * 0.249, 0.059 + j * 0.058, 0, 0.038, 0.028, 0.307, 'oak #ecd2a5')
    x.box(0, 0.153, 0.159, 0.041, 0.088, 0.011, 'metal #bea074')
    for (let j = 0; j < 3; j++)
      f.box(-0.47, 0.029 + j * 0.056, -0.031, 0.638, 0.055, 0.181, j % 2 ? oak : maple, 0.073 * j)
  } else {
    const r = seed('bowl-' + i)
    for (let j = -1; j < 2; j++) {
      const p = f.at(0.52 * j, (r() - 0.5) * 0.272)
      turnedBowl(p, 0.273 + r() * 0.143)
    }
  }
}
export function studio(f) {
  const left = f.at(-5.316, -2.18, half)
  rack(left.at(-1.55, 0), 2.784, 0.736, 'timber')
  rack(left.at(1.55, 0), 2.796, 0.736, 'timber')
  wallMark(left.at(0, -0.489, 0, 2.953), 3.029, 'Woodshop', bayColor[2])
  const end = f.at(0.787, 5.363, Math.PI)
  cabinet(end, 5.49, 0.702, 0.943, 'oak #bb874f')
  samples(end.at(0, -0.386, 0, 1.943), 2.712)
  for (const s of sides) {
    print(end.at(s * 2.145, -0.542, 0, 1.922), 0.885, 1.205, s + 1, 'rail')
    end.box(s * 0.892, 1.944, -0.495, 0.075, 0.616, 0.216, iron)
    exhibit(end.at(s * 1.35, 0, 0, 0.943), s + 1)
  }
  const screenWall = f.at(5.921, -1.33, -half)
  screen(screenWall.at(0, 0, 0, 2.123), 2.116, 'Woodshop')
  cabinet(screenWall.at(0, 0.4), 2.51, 0.596, 0.912, '#6b7373')
  for (const s of sides) print(screenWall.at(1.971 * s, 0, 0, 2.132), 0.963, 0.974, s + 1)
  const stations = [
    [-2.399, -1.462],
    [1.345, -1.462],
    [-1.364, 1.493],
    [2.301, 1.493],
  ]
  for (let i = 0; i < stations.length; i++) {
    const [x, z] = stations[i]
    const g = f.at(x, z)
    workTable(g)
    exhibit(g.at(0, 0, i % 2 ? 0 : Math.PI, 0.856), i)
    for (const s of sides) {
      const t = i % 2 === 0 ? -1 : 1
      chair(g.at(s * 0.605, 0.812 * t, 0.083 * s * t), i % 2 ? '#8c7058' : '#524f4a', 'stool')
    }
    if (i === 1 || i === 2) carton(g.at(-0.328, 0.018, 0.017, 0.252), 0.613, 0.441, 0.307, i + 1)
  }
  for (const k of [-1, 1]) easel(f.at(-3.301 + k * 0.873, -4.629))
  for (let i = -1; i <= 1; i++)
    f.box(-3.307, 0.872, -4.625 + i * 0.103, 3.099, 0.064, 0.092, i === 1 ? maple : oak, 0.012)
  trolley(f.at(4.421, -2.139, 0.062), true, '#7c7663')
  print(f.at(-2.432, -5.924, 0, 1.864), 1.328, 1.032)
  f.target(3.504, -4.867, -0.586, 0.164)
}
export function store(f) {
  for (const i of [0, 1]) {
    const low = f.at(-3.04 + 2.275 * i, 5.318, Math.PI)
    rack(low, 2.112, 0.779, i === 1 ? 'bins' : 'boxes')
  }
  iceBin(f.at(0.946, 5.467, Math.PI))
  rack(f.at(2.239, 5.318, Math.PI), 1.324, 0.779, 'boxes')
  for (const s of sides)
    rack(f.at(-3.88, -1.395 + s * 1.608, half), 2.947, 0.687, s === 1 ? 'boxes' : 'timber')
  const g = f.at(-0.612, 1.364)
  trolley(g.at(0.146, 0, -0.29), true, '#5f7278')
  wallMark(f.at(-0.662, 5.66, Math.PI, 2.832), 2.483, 'Storage', bayColor[2])
  f.target(-1.43, -4.743, 0.2, 0.076)
}

// A small, illustrative storage mezzanine reached by a continuous exposed
// timber stair. Navigation follows actual tread heights. The area beneath
// the deck is an enclosed cabinet, so it cannot be walked through at grade.
export function landing(f, w, d) {
  const height = 2.491,
    run = 3.798,
    n = 15,
    tread = run / n,
    rise = height / n
  const z = d / 2,
    x = 0.216,
    gap = 1.46
  const rail = 'metal #46545a'
  const spread = [x - gap / 2, x + gap / 2]
  const block = (g, width, depth) => g.block(0, 0, width, depth, height + 1.062)
  const deck = f.at(0, 0, 0, height)
  f.box(0, height - 0.136, 0, w, 0.211, d, 'oak #a37345')
  sequence(-w * 0.5 + 0.125, w * 0.5 - 0.125, 16, (t) =>
    f.box(t, height - 0.021, 0, w / 16 - 0.004, 0.042, d, 'oak #c59c72'),
  )
  f.box(0, (height - 0.221) * 0.5, 0, w - 0.086, height - 0.221, d - 0.118, '#696658')
  f.model.rises.push({ x: f.x, z: f.z, w: w + 0.004, d: d + 0.004, a: 0, height })
  const middle = f.at(x, z + run / 2)
  f.model.rises.push({
    x: middle.x,
    z: middle.z,
    w: gap,
    d: run,
    a: 0,
    height,
    sample: (_, v) => rise * Math.max(1, Math.min(n, Math.ceil((run / 2 - v) / tread))),
  })
  function cupboard(g, length, count) {
    const span = length / count
    for (let j = 0; j < count; j++) {
      const p = g.at((j + 0.5) * span - length * 0.5, 0)
      p.box(0, 1.187, 0, span - 0.019, 2.252, 0.075, 'oak #ae835d')
      const u = (j % 2 ? -1 : 1) * (span / 2 - 0.078)
      p.rod([u, 0.934, 0.073], [u, 1.168, 0.073], 0.017, rail)
      for (const y of [0.938, 1.163]) p.rod([u, y, 0.038], [u, y, 0.079], 0.016, rail)
    }
  }
  cupboard(f.at(-w / 2, 0.037, -half), d - 0.107, 4)
  cupboard(f.at((spread[0] - w / 2) * 0.5, z), w / 2 + spread[0], 2)
  function fence(g, width) {
    sequence(-width / 2 + 0.036, width / 2 - 0.036, Math.max(2, Math.ceil(width / 0.93) + 1), (t) => {
      g.box(t, height + 0.528, 0, 0.056, 1.066, 0.056, rail)
      g.box(t, height + 0.025, 0, 0.112, 0.047, 0.103, iron)
    })
    for (const y of [0.161, 0.576, 1.063]) g.box(0, height + y, 0, width, 0.043, 0.05, rail)
    g.box(0, height + 1.104, 0, width + 0.021, 0.046, 0.069, maple)
    block(g, width, 0.11)
  }
  fence(f.at(-w / 2 + 0.055, 0.013, half), d - 0.171)
  for (const s of sides) {
    const edge = x + (s * gap) / 2
    const end = s * (w * 0.5 - 0.108)
    fence(f.at((edge + end) * 0.5, z - 0.043), Math.abs(end - edge))
    const beam = f.at(edge, z)
    // The underside backs onto a closed cupboard. Fill the triangular
    // sides as well as the tall end to match the collision boundary.
    const side = f.at(edge - s * 0.042, z)
    side.poly(
      [
        [0, 0.011, 0],
        [0, height - 0.086, 0],
        [0, 0.057, run],
      ],
      'oak #a97a4c',
    )
    side.box(0, 0.049, run * 0.5, 0.086, 0.09, run, 'oak #795438')
    for (let j = 0; j < 4; j++) {
      const t = 0.346 + 0.673 * j
      const h = height * (1 - (t + 0.31) / run) - 0.182
      const door = side.at(s * 0.022, t, s * half, 0.113)
      door.box(0, h * 0.5, 0, 0.654, h, 0.032, 'oak #bd8d5d')
      const u = j % 2 === 0 ? -0.248 : 0.248
      const y = Math.min(0.966, h - 0.121)
      door.rod([u, y - 0.081, 0.056], [u, y + 0.081, 0.056], 0.021, rail)
      for (const k of sides) door.rod([u, y + 0.077 * k, 0.015], [u, y + 0.077 * k, 0.056], 0.016, rail)
    }
    beam.beam([0, height - 0.129, 0], [0, 0.09, run], 0.095, 'oak #966a4a', 0.211)
    for (const j of [0, 5, 10, 15]) {
      const y = height - j * rise
      beam.box(0, y + 0.536, j * tread, 0.048, 1.075, 0.048, rail)
    }
    for (const y of [0.51, 1.04]) beam.rod([0, height + y, 0], [0, y, run], 0.042, rail)
    block(beam.at(0, run * 0.5), 0.092, run)
  }
  for (let j = 0; j < n; j++) {
    const y = (n - j) * rise
    const b = f.at(x, z + (j + 0.5) * tread)
    b.box(0, y - 0.022, 0, gap - 0.017, 0.044, tread + 0.022, 'oak #cca070')
    b.box(0, y - rise * 0.607, tread * 0.5 - 0.028, gap - 0.042, rise * 0.846, 0.031, 'oak #956543')
    b.box(0, y - 0.008, tread * 0.5 - 0.018, gap - 0.124, 0.018, 0.028, 'rubber #3c3933')
  }
  const boxes = deck.at(-1.168, -0.543, 0.127)
  carton(boxes, 0.564, 0.493, 0.383, 2)
  carton(boxes.at(0, 0.022, -0.126, 0.383), 0.437, 0.421, 0.311, 3)
  tub(deck.at(-0.489, -0.579, -0.126), 0.662, 0.478, 0.339)
  // Tall bounds keep the low floor and lifted landing in the same
  // collision grid, while leaving the walking area on the deck clear.
  f.block(-0.818, -0.547, 1.339, 0.561, height + 0.679)
  f.target(0.485, -0.626, -0.441, 0.412)
}
