import { half, seed } from './model.js'
import { pot } from './teach-studios.js'

const poppy = 'fabric #c95631',
  trim = 'fabric #963f25',
  dye = 'fabric #ce5c36',
  walnut = 'oak #705035',
  iron = 'metal #302e2e'

// Rows of offset steps in the woven cushion covers, visible across the
// seating group. A single tile is shared by both faces of every pillow.
function weave(g, w, h) {
  const swatches = ['#df9247', '#eee8d8', '#9eaa65', '#f4ecdb', '#87a8b0', '#eee4cb', '#9d9384', '#efe2cb']
  g.fillStyle = '#eee5d0'
  g.fillRect(0, 0, w, h)
  for (let i = -4; i < 18; i++) {
    g.beginPath()
    for (let j = 0; j < 17; j++) {
      const u = (j - 0.31) / 14,
        v = (i + Math.abs((j % 4) - 2) * 0.46) / 13
      g.lineTo(u * w, v * h)
    }
    for (let j = 16; j >= 0; j--)
      g.lineTo(((j - 0.31) / 14) * w, ((i + 1.11 + Math.abs((j % 4) - 2) * 0.46) / 13) * h)
    g.closePath()
    g.fillStyle = swatches[(i + 8) % 8]
    g.fill()
  }
  const rnd = seed('lounge')
  for (let y = 0; y < h; y += 2) {
    for (let x = 0; x < w; x += 2) {
      g.fillStyle = rnd() > 0.5 ? 'rgba(255,250,225,.26)' : 'rgba(35,21,12,.21)'
      g.fillRect(x + (y % 4) * 0.35, y, 1.25, 1.94)
    }
  }
  g.strokeStyle = '#956c5199'
  g.lineWidth = 2
  g.strokeRect(1, 1, w - 2, h - 2)
}

function toss(f, s, print) {
  const a = -s * 0.92
  const p = f.at(0, 0, a)
  if (print) {
    for (const side of [1, -1])
      p.panel(
        0,
        0,
        0,
        0.461,
        0.412,
        'lounge-weave',
        weave,
        side > 0 ? 0 : Math.PI,
        -side * 0.314,
        false,
        'toss',
        0.188,
      )
  } else p.rounded(0, 0, 0, 0.381, 0.364, 0.164, 'fabric #b74e2a', 0, -0.329, 0.188 * s)
}

function seat(f, double = false, pair = false) {
  const w = double ? 1.941 : 1.148,
    span = w - 0.346,
    n = double ? 2 : 1,
    delta = span / n
  for (const side of [-1, 1]) {
    const x = side * (w / 2 - 0.0875)
    for (const s of [-1, 1]) {
      f.box(side * (w / 2 - 0.122), 0.067, s * 0.348, 0.078, 0.134, 0.083, 'oak #412d24')
      f.shade(side * (w / 2 - 0.122), s * 0.348, 0.13, 0.136, 0.47)
      f.welt(x + s * 0.087, 0.568, 0, 0.0072, 0.875, 0.948, trim)
    }
    f.armrest(x, 0.568, 0, 0.175, 0.875, 0.948, poppy)
  }
  f.soft(0, 0.218, -0.043, span + 0.004, 0.203, 0.809, poppy)
  f.soft(0, 0.586, -0.38, span + 0.036, 0.794, 0.175, poppy, 0, -0.055)
  f.rod([-w / 2 + 0.164, 0.982, -0.398], [w / 2 - 0.164, 0.982, -0.398], 0.007, trim)
  for (let i = 0; i < n; i++) {
    const x = delta * (i + 0.5 - n * 0.5)
    const q = f.at(x, 0)
    q.soft(0, 0.391, 0.059, delta - 0.006, 0.174, 0.682, dye, 0, 0.037)
    q.soft(0, 0.727, -0.215, delta - 0.002, 0.541, 0.193, dye, 0, -0.132)
    q.rod([-0.438 * delta, 0.445, 0.399], [0.438 * delta, 0.445, 0.399], 0.006, trim)
    // The cord dips a little under the pressure of a loose back pad.
    let tick
    for (let j = 0; j <= 12; j++) {
      const u = j / 12 - 0.5,
        v = [delta * 0.799 * u, 0.996 - 0.001 * u * u, -0.246]
      if (tick) q.rod(tick, v, 0.006, trim)
      tick = v
    }
    // The front rim is deeper than a dining chair. Let the shoes
    // project past the upholstered plinth.
    const place = q.at(double ? (i === 0 ? 0.037 : -0.037) : 0, 0.139).seat(0.468, 'sofa')
    place.forward = 0.468
  }
  if (pair) {
    toss(f.at(-0.348, 0.068, 0, 0.67), -1, true)
    toss(f.at(0.338, 0.051, 0, 0.642), 1, false)
  } else toss(f.at(-span * 0.5 + 0.051, 0.115, 0, 0.676), -1, true)
  f.block(0, 0, w, 0.95, 1)
  f.shade(0, 0, w - 0.019, 0.933, 0.617)
}

function flask(f, paint, wide) {
  const d = wide ? 0.094 : 0.075,
    h = wide ? 0.237 : 0.21
  f.cyl(0, 0.017, 0, d - 0.007, 0.034, 'metal #716f6d')
  f.cyl(0, h * 0.5 + 0.009, 0, d, h, paint)
  f.ball(0, h + 0.006, 0, d, 0.031, d, paint)
  f.cyl(0, h + 0.03, 0, d * 0.86, 0.037, 'metal #3a4247')
  f.cyl(0, h + 0.049, 0, d * 0.7, 0.009, paint)
  f.rod([0, h + 0.056, 0], [0.033, h + 0.069, 0], 0.009, '#c9d0ce')
}

function highTable(f) {
  const top = 1.073
  f.cyl(0, top - 0.018, 0, 0.946, 0.036, walnut)
  f.cyl(0, top - 0.037, 0, 0.952, 0.014, 'metal #433934')
  f.cyl(0, top - 0.063, 0, 0.311, 0.051, iron)
  f.cyl(0, 0.656, 0, 0.058, 0.76, iron)
  f.cyl(0, 0.258, 0, 0.126, 0.097, iron)
  for (let i = 0; i < 4; i++) {
    const q = f.at(0, 0, i * half + 0.371)
    q.beam([0, 0.33, 0], [0, 0.057, 0.314], 0.041, iron, 0.057)
    q.cyl(0, 0.029, 0.314, 0.054, 0.058, iron)
  }
  f.block(0, 0, 0.864, 0.864, top)
  f.shade(0, 0, 0.689, 0.689, 0.46)
  flask(f.at(0.232, -0.101, 0, top), 'metal #dd7540')
  flask(f.at(0.097, -0.062, 0, top), 'metal #65a3af', true)
}

function stool(f) {
  f.cyl(0, 0.736, 0, 0.36, 0.047, 'oak #594738')
  f.cyl(0, 0.699, 0, 0.314, 0.051, iron)
  for (let i = 0; i < 4; i++) {
    const q = f.at(0, 0, half * i)
    q.rod([0.098, 0.687, 0.098], [0.151, 0.009, 0.151], 0.027, iron)
    q.rod([-0.134, 0.249, 0.134], [0.134, 0.249, 0.134], 0.019, iron)
    q.cyl(0.151, 0.008, 0.151, 0.033, 0.016, '#1e1919')
  }
  f.block(0, 0, 0.357, 0.357, 0.76)
  f.shade(0, 0, 0.385, 0.361, 0.39)
}

function coffeeTable(f) {
  const w = 1.08,
    d = 0.761,
    top = 0.468
  for (const s of [-1, 1]) {
    for (const j of [-1, 1]) {
      const q = f.at(s * (w * 0.5 - 0.082), j * 0.311)
      q.box(0, (top - 0.041) * 0.5, 0, 0.083, top - 0.041, 0.083, walnut)
      q.shade(0, 0, 0.15, 0.15, 0.39)
    }
    f.box(0, top - 0.081, s * 0.309, w - 0.101, 0.081, 0.046, walnut)
    f.box(s * (w * 0.5 - 0.082), top - 0.081, 0, 0.047, 0.081, d - 0.097, walnut)
  }
  f.box(0, top - 0.022, 0, w, 0.044, d, walnut)
  f.shade(0, 0, w - 0.116, d - 0.086, 0.307)
  f.block(0, 0, w, d, top)
  const cup = f.at(0.024, -0.271, 0.312, top),
    white = 'metal #f6f0e5'
  cup.cyl(0, 0.049, 0, 0.073, 0.098, white)
  cup.ball(0, 0.096, 0, 0.1, 0.073, 0.1, white)
  cup.cyl(0, 0.186, 0, 0.1, 0.176, white)
  cup.cyl(0, 0.269, 0, 0.109, 0.024, 'metal #b9aea5')
  cup.cyl(0, 0.283, 0, 0.105, 0.012, '#f4efee')
  cup.cyl(0, 0.291, 0, 0.081, 0.009, '#dbcbd2')
  cup.cyl(0.019, 0.327, 0, 0.009, 0.093, '#bca48d')
  cup.soft(-0.083, 0.159, 0, 0.025, 0.151, 0.027, white)
  for (const t of [0.094, 0.231]) cup.soft(-0.062, t, 0, 0.061, 0.021, 0.029, white)
}

// Abstract studies stand in for individual student works. Colours and
// silhouettes come from the visible shelf, not the identities of artists.
function prism(f) {
  const colors = ['#ab4546', '#ef8831', '#f7d041', '#73ab51', '#4186a9', '#6a5081']
  const tilt = -0.516
  f.soft(0, 0.013, 0, 0.184, 0.026, 0.115, iron)
  f.rod([0, 0.026, 0], [0, 0.112, 0], 0.011, 'metal #bda877')
  const cx = 0.009,
    cy = 0.14
  for (let i = 0; i < 6; i++) {
    const y = (i - 2.5) * 0.034
    const width = 0.103 + 0.048 * Math.sin(0.877 + i * 1.31)
    f.soft(
      cx - y * Math.sin(tilt),
      cy + y * Math.cos(tilt),
      0.009,
      width,
      0.036,
      0.054,
      'metal ' + colors[i],
      0,
      0,
      tilt,
    )
  }
}
function casework(f) {
  const w = 2.024,
    casing = 'oak #3c3033',
    glass = 'glass #ccdfe9 cabinet'
  f.box(0, 0.321, 0, w - 0.063, 0.642, 0.408, casing)
  for (const s of [-1, 1]) {
    f.box(0.495 * s, 0.33, 0.206, 0.966, 0.583, 0.015, 'oak #4f3c39')
    f.box(0.07 * s, 0.379, 0.226, 0.012, 0.122, 0.022, 'metal #b9a17a')
    f.box(s * (w / 2 - 0.015), 1.279, 0, 0.009, 1.167, 0.413, glass)
    for (const j of [-1, 1]) f.box(s * (w / 2 - 0.018), 1.279, 0.21 * j, 0.027, 1.204, 0.027, iron)
  }
  for (const y of [0.649, 1.913]) {
    f.box(0, y, 0, w + 0.04, 0.067, 0.462, casing)
    f.box(0, y - 0.012, 0.233, w + 0.04, 0.016, 0.012, 'metal #75689a')
  }
  f.box(0, 1.276, 0.215, w - 0.049, 1.216, 0.008, glass)
  f.box(0, 1.276, 0.221, 0.008, 1.216, 0.008, 'metal #766a71')
  for (const y of [1.072, 1.472]) {
    f.box(0, y, 0, w - 0.038, 0.011, 0.402, glass)
    f.box(0, y, 0.201, w - 0.046, 0.006, 0.007, '#90a9ac')
    for (const end of [-1, 1]) {
      f.box(end * (w / 2 - 0.033), y - 0.016, 0, 0.025, 0.024, 0.391, 'metal #aeb2b2')
    }
  }
  const enamel = ['#974a3a', '#67947d', '#2c657f', '#e0b877', '#ead0a3', '#e17436']
  for (let i = 0; i < 3; i++) {
    const q = f.at(0, 0, 0, [0.6825, 1.0775, 1.4775][i])
    for (let j = 0; j < 5; j++) {
      const g = q.at((j - 2) * 0.382, 0.046 * Math.sin(i + j), 0.297 * j)
      if (i === 0 && j === 4) prism(g)
      else {
        const kind = (i + j * 5) % 3
        const color = 'metal ' + enamel[(i * 7 + j) % enamel.length]
        pot(g, kind === 1 ? 0.24 : kind === 0 ? 0.135 : 0.162, kind, color)
      }
    }
  }
  f.box(0, 1.851, 0.123, 1.976, 0.034, 0.043, iron)
  f.box(0, 1.831, 0.123, 1.951, 0.009, 0.031, 'glow #fff4ea')
  f.light(0, 1.781, 0.125, 1.439, 0.478, '#ffefda', true)
  f.block(0, 0, w + 0.041, 0.46, 1.945)
  f.shade(0, 0, w, 0.491, 0.55)
}

function plaque(g, w, h) {
  const ink = '#5e555e'
  g.fillStyle = '#efe9e6'
  g.fillRect(0, 0, w, h)
  g.strokeStyle = '#c7b89d'
  g.lineWidth = w * 0.007
  g.strokeRect(w * 0.051, h * 0.045, w * 0.898, h * 0.91)
  g.fillStyle = ink
  g.fillRect(w * 0.33, h * 0.142, w * 0.34, h * 0.024)
  const rnd = seed('mount')
  for (let i = 0; i < 15; i++) {
    if (i === 5 || i === 11) continue
    for (let j = 0; j < 6; j++)
      g.fillRect((0.147 + j * 0.12) * w, (0.254 + 0.038 * i) * h, (0.064 + 0.042 * rnd()) * w, h * 0.0062)
  }
  g.fillStyle = '#c2a16c'
  g.beginPath()
  g.arc(0.5 * w, 0.874 * h, 0.049 * w, 0, Math.PI * 2)
  g.fill()
}

function mounts(f) {
  for (let i = 0; i < 3; i++) {
    const w = i === 2 ? 0.226 : 0.352,
      h = i === 2 ? 0.286 : 0.425
    const q = f.at(0.103, [2.051, 1.513, 1.088][i], half, i === 2 ? 1.677 : 1.482)
    q.box(0, 0, 0, w, h, 0.055, 'oak #3f3534')
    q.panel(0, 0, 0.029, w - 0.052, h - 0.052, 'studio-caption', plaque)
  }
}

function windows(f, w) {
  for (const win of f.model.windows) {
    if (win.room !== f.room.id) continue
    const u = f.x - win.x
    const q = f.at(u, f.z - win.z)
    const n = u < w / 2 ? 63 : 36
    const top = 2.95,
      step = 0.0254,
      bottom = top - n * step
    q.box(0, win.base - 0.047, 0.13, 0.592, 0.089, 0.062, walnut)
    q.box(0, win.base - 0.009, 0.091, 0.626, 0.034, 0.208, 'oak #4b3126')
    q.box(0, win.base - 0.105, 0.129, 0.574, 0.035, 0.044, walnut)
    q.box(0, 2.987, 0.117, 0.59, 0.061, 0.072, iron)
    for (let i = 0; i < n; i++)
      q.box(0, top - step * i, 0.127, win.w - 0.023, 0.0038, 0.035, 'metal #625e63', 0, 0.695)
    q.box(0, bottom, 0.128, win.w - 0.023, 0.019, 0.037, 'metal #4f4845')
    for (const s of [-1, 1]) q.cyl(s * 0.152, (top + bottom) / 2, 0.141, 0.0032, top - bottom, '#c7bea7')
  }
  f.box(w / 2, 0.068, 0.122, w - 0.181, 0.132, 0.018, walnut)
}

// Local origin at the southeast corner. The 2024 level-three lobby
// fits this arrangement. No room number is visible in the photographs.
export function sittingRoom(f, w) {
  windows(f, w)
  mounts(f)
  casework(f.at(0.339, 3.737, half))
  highTable(f.at(4.061, 0.794))
  stool(f.at(3.287, 0.698, 0.54))
  stool(f.at(4.733, 1.039, 0.897))
  seat(f.at(3.406, 1.731, -0.339), false, true)
  seat(f.at(1.986, 3.69, 1.74), true)
  seat(f.at(5.297, 3.951, -1.328), true)
  coffeeTable(f.at(3.278, 3.199, 0.063))
  f.target(3.893, 7.091, -3.038, 0.185)
}
