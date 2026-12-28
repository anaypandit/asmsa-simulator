import { half } from './model.js'
import { coil, movingParts, phasePlot, plot, scanHead } from './cart-motion.js'

const black = '#1b1e25',
  plug = '#313137',
  nickel = 'brushed #bcc3cb',
  alloy = 'brushed #d4d7dc'
function stripe(g, w, h) {
  g.fillStyle = '#ecd438'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#42321e'
  for (let n = 0; n <= 120; n++) {
    const x = (n * w) / 120
    g.fillRect(x, 0, n % 10 ? 1 : 2, h * (n % 5 ? 0.29 : 0.61))
    if (n % 10 === 0) {
      g.font = 'bold ' + h * 0.55 + 'px Arial'
      g.fillText(String(n), x + 4, h * 0.93)
    }
  }
}
stripe.pixels = 1600

// Slotted extrusion with the scale on one rim and adjustable feet.
// Frame X follows the table length on both sides of the room.
export function runway(q, color, run, offset = 0) {
  const t = q.at(0, 0, 0, 0.083)
  if (run) q.model.instrument = { x: t.x, y: t.y, z: t.z, room: q.room.id }
  t.box(0, -0.01, 0, 1.2, 0.02, 0.103, nickel)
  for (const s of [-1, 1]) {
    t.box(0, -0.012, 0.052 * s, 1.2, 0.006, 0.002, '#3a4450')
    t.box(0, -0.019, 0.053 * s, 1.2, 0.004, 0.004, nickel)
    t.box(0, -0.006, 0.053 * s, 1.2, 0.008, 0.004, alloy)
    t.box(0, 0.001, 0.0435 * s, 1.2, 0.003, 0.019, alloy)
    t.box(0, 0.001, 0.0267 * s, 1.2, 0.003, 0.013, alloy)
    t.box(0, 0.001, 0.033 * s, 1.2, 0.001, 0.004, '#7c8590')
    const foot = q.at(0.504 * s, 0)
    foot.box(0, 0.055, 0, 0.039, 0.016, 0.166, black)
    for (const v of [-0.072, 0.072]) {
      foot.cyl(0, 0.011, v, 0.032, 0.022, 'rubber #25252a')
      foot.cyl(0, 0.035, v, 0.012, 0.031, nickel)
      foot.cyl(0, 0.069, v, 0.022, 0.013, plug)
      foot.cyl(0, 0.083, v, 0.009, 0.016, nickel)
    }
    const stop = t.at(s * 0.569, 0)
    for (const v of [-0.044, 0.044]) {
      stop.box(0, 0.017, v, 0.013, 0.034, 0.016, alloy)
      stop.cylinder(0.0069 * s, 0.019, v, 0.007, 0.003, 0.007, plug, half, half)
    }
    stop.box(0, 0.034, 0, 0.013, 0.01, 0.105, alloy)
    if (run) {
      stop.rod([0, 0.032, 0], [-s * 0.01, 0.017, 0], 0.003, nickel)
      coil(t.at(0, 0, 0, 0.017), s)
    }
  }
  t.panel(0, 0.00259, -0.043, 1.195, 0.012, 'cart-scale', stripe, 0, -half)
  t.block(0, 0, 1.201, 0.169, 0.04, 0, -0.083)
  const c = t.at(offset, 0)
  if (run) movingParts(t, { kind: 'mass' }, () => cart(c, color, true))
  else cart(c, color, false)
}

function cart(c, color, springs) {
  for (const side of [-1, 1]) {
    for (const s of [-1, 1]) {
      c.cylinder(s * 0.049, 0.0102, side * 0.029, 0.0204, 0.0065, 0.0204, black, 0, half)
      c.cylinder(s * 0.049, 0.0102, side * 0.0325, 0.0086, 0.0014, 0.0086, '#b3b6bb', 0, half)
    }
  }
  c.soft(0, 0.021, 0, 0.15, 0.0295, 0.065, color)
  c.box(0, 0.0355, 0, 0.139, 0.002, 0.049, color)
  for (const s of [-1, 1]) {
    c.soft(0, 0.038, 0.026 * s, 0.148, 0.009, 0.011, color)
    c.soft(s * 0.066, 0.037, 0, 0.016, 0.01, 0.058, color)
    for (const v of [-0.018, 0.018]) {
      c.soft(0.075 * s, 0.021, v, 0.003, 0.012, 0.017, black)
      c.cyl(0.066 * s, 0.042, v, 0.004, 0.001, '#632e37')
    }
    c.box(0.075 * s, 0.021, 0, 0.003, 0.008, 0.008, black)
    if (springs) c.rod([0.075 * s, 0.017, 0], [0.084 * s, 0.017, 0], 0.004, nickel)
    for (let i = -1; i <= 1; i++)
      c.box(i * 0.005, 0.022, 0.0326 * s, 0.003, 0.004, 0.0009, i ? '#d7dcdd' : '#b8f474')
    c.box(0, 0.016, 0.0325 * s, 0.038, 0.002, 0.0008, '#d8ced2')
  }
  c.cyl(0.066, 0.042, 0, 0.007, 0.002, black)
  c.cyl(0.066, 0.0431, 0, 0.004, 0.001, '#9aca81')
}

// Small physical details are repeated geometry. Display and keycap
// markings reuse each bitmap across all six stations.
function caps(g, w, h) {
  g.save()
  g.scale(w / 880, h / 286)
  g.fillStyle = '#13151a'
  g.fillRect(0, 0, 880, 286)
  const key = (x, y, width, height, name) => {
    g.fillStyle = '#51545a'
    g.fillRect(x, y, width, height)
    g.fillStyle = '#24262d'
    g.fillRect(x + 1, y + 2, width - 2, height - 4)
    g.fillStyle = '#eef1f2'
    g.font = '13px Arial'
    g.fillText(name, x + 5, y + 15, width - 7)
  }
  const rows = [
    'Esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12',
    '` 1 2 3 4 5 6 7 8 9 0 − = ⌫',
    'Tab Q W E R T Y U I O P [ ] |',
    'Caps A S D F G H J K L : " Enter',
    'Shift Z X C V B N M , . / Shift',
    'Ctrl ◆ Alt _ Alt ≡ Ctrl',
  ]
  for (const [i, r] of rows.entries()) {
    let x = 8
    const y = i ? 19 + i * 41 : 8
    const items = r.split(' ')
    for (const [j, name] of items.entries()) {
      const width =
        i === 0
          ? 41
          : name === '_'
            ? 263
            : j === items.length - 1
              ? 596 - x
              : ['Tab', 'Alt', 'Ctrl', '◆', '≡'].includes(name)
                ? 53
                : name === 'Caps'
                  ? 64
                  : name === 'Shift'
                    ? 84
                    : 39
      key(x, y, width - 3, i ? 37 : 32, name === '_' ? '' : name)
      x += width
    }
  }
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 4; i++) {
      if (i === 2 && j !== 1) continue
      key(
        608 + j * 38,
        [60, 101, 183, 224][i],
        35,
        37,
        ['Ins Home PgUp', 'Del End PgDn', '_ ↑ _', '← ↓ →'][i].split(' ')[j],
      )
    }
  for (const [i, r] of ['Num / × −', '7 8 9 +', '4 5 6', '1 2 3 ↵', '0 _ .'].entries())
    for (const [j, s] of r.split(' ').entries())
      if (s !== '_')
        key(732 + j * 36, 60 + i * 41, s === '0' ? 69 : 33, s === '+' || s === '↵' ? 78 : 37, s)
  g.restore()
}
caps.pixels = 1024

export function wire(f, pts, color = black, d = 0.004) {
  let last
  for (const p of pts) {
    if (last) f.rod(last, p, d, color)
    last = p
  }
}

function strip(f) {
  f.soft(0, 0.029, 0, 0.244, 0.057, 0.117, black)
  f.soft(0, 0.029, 0.058, 0.244, 0.054, 0.005, nickel)
  for (const u of [-0.078, -0.017, 0.044]) {
    f.soft(u, 0.029, 0.061, 0.054, 0.041, 0.005, plug)
    for (const s of [-1, 1]) {
      for (const b of [-1, 1])
        f.box(u + s * 0.013 + b * 0.004, 0.034, 0.064, 0.0034, 0.01, 0.001, '#090910')
      f.cylinder(u + s * 0.013, 0.022, 0.064, 0.004, 0.001, 0.004, '#070812', 0, half)
    }
  }
  f.soft(0.094, 0.029, 0.061, 0.028, 0.038, 0.006, plug)
  f.box(0.094, 0.029, 0.065, 0.012, 0.018, 0.004, '#cf3928')
  for (let i = -5; i < 6; i++) f.box(0.082 + 0.004 * i, 0.0576, 0, 0.0028, 0.001, 0.066, '#090c13')
  f.block(0, 0, 0.244, 0.126, 0.058)
}

export function terminal(f, phase, run, side) {
  // A matte all-in-one display, weighted foot and pivot.
  f.soft(0, 0.0075, -0.086, 0.268, 0.015, 0.195, black)
  f.beam([0, 0.01, -0.148], [0, 0.228, -0.116], 0.063, plug, 0.033)
  f.box(0, 0.241, -0.115, 0.132, 0.117, 0.048, black)
  f.soft(0, 0.244, -0.078, 0.522, 0.331, 0.045, black)
  f.box(0, 0.259, -0.055, 0.508, 0.287, 0.003, '#2c343d')
  f.panel(
    0,
    0.259,
    -0.053,
    0.501,
    0.281,
    phase ? 'cart-phase' : 'cart-graph',
    phase ? phasePlot : plot,
    0,
    0,
    true,
  )
  if (run) scanHead(f.at(0, -0.053, 0, 0.259), 0.501, 0.281)
  f.box(0, 0.1, -0.055, 0.112, 0.0027, 0.001, '#6e727c')
  f.cylinder(0.233, 0.099, -0.054, 0.004, 0.002, 0.004, '#b8e6d0', 0, half)
  f.cylinder(0, 0.327, -0.101, 0.054, 0.002, 0.054, '#333942', 0, half)
  f.cylinder(0, 0.327, -0.102, 0.047, 0.002, 0.047, plug, 0, half)
  for (let i = 0; i < 4; ++i) {
    f.box(0, 0.35 + 0.0057 * i, -0.101, 0.32, 0.002, 0.002, '#0b0e14')
    f.box(0, 0.124 + 0.004 * i, -0.101, 0.348, 0.002, 0.002, '#0b0e14')
  }
  if (phase) {
    f.soft(0, 0.419, -0.072, 0.071, 0.033, 0.027, black)
    f.cylinder(0, 0.419, -0.058, 0.017, 0.005, 0.017, '#090a12', 0, half)
    f.cylinder(0, 0.419, -0.055, 0.011, 0.002, 0.011, '#424865', 0, half)
  }
  f.block(0, -0.09, 0.524, 0.225, 0.432)
  const k = f.at(-0.01, 0.129, phase ? -0.094 : 0.022)
  k.soft(0, 0.008, 0, 0.442, 0.016, 0.147, black)
  k.panel(0, 0.0162, 0, 0.436, 0.142, 'lab-keys', caps, 0, -half)
  f.ball(0.309, 0.016, 0.137, 0.065, 0.036, 0.101, black)
  f.box(0.309, 0.032, 0.115, 0.006, 0.006, 0.016, '#545861')
  f.box(0.309, 0.033, 0.128, 0.002, 0.001, 0.03, '#0b0d14')
  const s = -side
  strip(f.at(0.469 * s, -0.177, -0.085 * s))
  // Terminate the network drop just below the back rail of the desk.
  f.box(-0.367, -0.312, -0.362, 0.087, 0.104, 0.032, '#cec6ae')
  f.box(-0.367, -0.301, -0.343, 0.023, 0.021, 0.01, '#49423a')
  f.box(-0.367, -0.301, -0.329, 0.017, 0.014, 0.019, '#d0b36b')
  f.box(-0.362, -0.17, -0.361, 0.018, 0.207, 0.019, nickel)
  wire(f, [
    [0.017, 0.01, 0.052],
    [0.027, 0.004, 0.024],
    [0.211, 0.003, 0.019],
    [0.261, 0.003, -0.004],
    [0.217, 0.003, -0.116],
    [0.128, 0.069, -0.118],
    [0.107, 0.147, -0.106],
  ])
  wire(f, [
    [0.312, 0.011, 0.095],
    [0.308, 0.008, 0.072],
    [0.299, 0.003, 0.019],
    [0.231, 0.003, -0.051],
    [0.231, 0.003, -0.079],
    [0.262, 0.069, -0.099],
    [0.242, 0.121, -0.108],
  ])
  wire(
    f,
    [
      [0, 0.153, -0.11],
      [0.077, 0.036, -0.155],
      [0.126, 0.003, -0.205],
      [0.235, 0.003, -0.242],
      [0.381 * s, 0.003, -0.252],
      [0.424 * s, 0.027, -0.225],
    ],
    '#25252b',
  )
  wire(
    f,
    [
      [-0.051, 0.117, -0.108],
      [-0.071, 0.019, -0.177],
      [-0.082, 0.005, -0.202],
      [-0.143, 0.005, -0.271],
      [-0.269, 0.005, -0.293],
      [-0.316, 0.005, -0.317],
      [-0.351, 0.005, -0.355],
      [-0.364, 0.002, -0.374],
      [-0.373, -0.008, -0.384],
      [-0.374, -0.028, -0.392],
      [-0.381, -0.116, -0.398],
      [-0.404, -0.267, -0.403],
      [-0.415, -0.339, -0.382],
      [-0.424, -0.361, -0.34],
      [-0.409, -0.361, -0.31],
      [-0.387, -0.346, -0.302],
      [-0.369, -0.309, -0.308],
      [-0.367, -0.301, -0.327],
    ],
    '#d7ab21',
    0.0054,
  )
}
