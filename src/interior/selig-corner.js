import { frame, seed } from './model.js'
import { cup, ink, paper, steel } from './furniture.js'
import { postcard } from './selig-details.js'

// One sample room. These offsets describe the arrangement in ASMSA's
// 2022 photo, independent of the repeatable furniture in the other rooms.
function brushed(g, w, h) {
  const tone = g.createLinearGradient(0, 0, w, h * 0.351)
  for (const [t, c] of [
    [0, '#716f6d'],
    [0.183, '#999998'],
    [0.52, '#797879'],
    [0.751, '#93918e'],
    [1, '#c1bcb1'],
  ])
    tone.addColorStop(t, c)
  g.fillStyle = tone
  g.fillRect(0, 0, w, h)
  const rnd = seed('brushed')
  for (let y = 0; y < h; y++) {
    g.fillStyle = rnd() < 0.5 ? '#ffffff0a' : '#201e1e0d'
    g.fillRect(0, y, w, 1)
  }
}
function brew(q) {
  const white = '#f8f6f2'
  q.soft(0, 0.017, 0, 0.178, 0.034, 0.296, white)
  q.soft(0, 0.158, -0.069, 0.179, 0.292, 0.158, white)
  q.soft(0, 0.164, -0.149, 0.145, 0.251, 0.034, 'glaze #acb2b5')
  for (let j = 0; j < 4; j++) q.box(0.089, 0.116 - j * 0.026, -0.031, 0.003, 0.007, 0.031, '#d1ceca')
  q.soft(0, 0.249, 0.058, 0.169, 0.103, 0.128, white)
  q.cyl(0, 0.248, 0.099, 0.155, 0.104, white)
  q.cyl(0, 0.308, 0.091, 0.162, 0.018, white)
  q.cyl(0, 0.319, 0.092, 0.132, 0.008, '#c8c4b9')
  q.cyl(0, 0.193, 0.101, 0.036, 0.018, steel)
  for (let i = -2; i <= 2; i++) q.box(i * 0.025, 0.035, 0.083, 0.005, 0.002, 0.087, '#d0cec7')
}
function spoons(f) {
  f.cyl(0, 0.082, 0, 0.092, 0.164, '#9c2722', 0.12)
  f.cyl(0, 0.165, 0, 0.11, 0.006, '#781e19')
  for (let j = -1; j <= 1; j++) {
    const x = 0.029 + j * 0.026
    f.rod([0, 0.129, 0], [x, 0.255, j * 0.013], 0.012, 'oak #c99355')
    f.ball(x, 0.267, j * 0.013, 0.044, 0.062, 0.013, 'oak #e4b575', 0.6 * j, 0, -0.243 - j * 0.13)
    f.ball(x, 0.27, j * 0.013 + 0.006, 0.026, 0.034, 0.006, 'oak #c69360', 0.6 * j, 0, -0.243 - j * 0.13)
  }
}
export function kitchenette(q) {
  const dark = 'metal #211e1f'
  q.soft(0, 0.43, -0.018, 0.536, 0.802, 0.489, ink)
  q.soft(0, 0.412, 0.234, 0.535, 0.776, 0.062, dark)
  q.panel(0, 0.411, 0.266, 0.523, 0.758, 'selig-brushed', brushed)
  q.soft(0, 0.822, 0.234, 0.535, 0.043, 0.065, dark)
  q.box(0, 0.837, 0.003, 0.545, 0.015, 0.497, dark)
  q.box(0, 0.786, 0.266, 0.065, 0.014, 0.002, ink)
  q.box(0, 0.786, 0.267, 0.048, 0.004, 0.001, 'metal #6c6462')
  for (const s of [-1, 1]) q.soft(s * 0.23, 0.843, 0.245, 0.077, 0.011, 0.031, dark)
  // A paper landscape, clipped along its top edge.
  q.panel(-0.132, 0.581, 0.282, 0.242, 0.202, 'selig-mountain', postcard, 0, -0.147)
  q.block(0, 0, 0.542, 0.532, 0.848)
  q.shade(0, 0, 0.565, 0.541, 0.73)
  const top = q.at(0, 0, 0, 0.846)
  brew(top.at(0.159, 0.02))
  const bottle = top.at(0.015, 0.042)
  bottle.cyl(0, 0.149, 0, 0.096, 0.295, 'metal #252224', 0.121)
  bottle.ball(0, 0.084, 0.054, 0.083, 0.137, 0.037, 'metal #a09c99')
  bottle.ball(0, 0.072, 0.073, 0.044, 0.057, 0.023, ink)
  bottle.cyl(0, 0.309, 0, 0.119, 0.049, dark)
  bottle.soft(0, 0.347, 0, 0.078, 0.034, 0.061, ink)
  spoons(top.at(-0.119, -0.036))
  cup(top.at(-0.101, 0.086, Math.PI), '#e8deba')
  // Pale stack of drawers between the instrument and the refrigerator.
  const k = q.at(-0.463, -0.226)
  k.soft(0, 0.303, 0, 0.334, 0.571, 0.384, 'fabric #a2abad')
  k.soft(0, 0.594, 0, 0.345, 0.033, 0.397, '#c9d1d5')
  for (const h of [0.116, 0.301, 0.486]) {
    k.soft(0, h, 0.193, 0.33, 0.178, 0.034, 'fabric #c5cbcc')
    k.soft(0, h + 0.041, 0.215, 0.111, 0.018, 0.018, 'metal #707574')
  }
  k.block(0, 0, 0.344, 0.411, 0.61)
  k.shade(0, 0, 0.361, 0.421, 0.63)
}

// The position and width come from the same openings as the exterior.
// There is a narrow guide channel for the shade and a deeper stone ledge.
export function cornerWindow(f, win, art) {
  const q = frame(f.model, win.x, win.z, win.a, 0, f.room)
  const rear = win.a === 0
  const h = win.base + (rear ? 0.099 : 0.082)
  const drop = win.head + (rear ? 0.135 : 0.15)
  const casing = 'metal #393637'
  q.box(0, (h + win.base) / 2, 0.139, win.w + 0.057, h - win.base, 0.193, '#e5e0d7')
  q.box(0, h - 0.019, 0.136, win.w + 0.055, 0.038, 0.27, 'stone #b6a686')
  q.box(0, h + 0.04, 0.057, win.w, 0.08, 0.083, casing)
  q.box(0, drop, 0.16, rear ? win.w : win.w + 0.081, 0.109, 0.053, casing)
  q.box(0, drop - 0.113, 0.147, win.w - 0.095, 0.204, 0.027, 'fabric #dad8cf')
  q.box(0, drop - 0.209, 0.147, win.w - 0.087, 0.012, 0.03, steel)
  for (const s of [-1, 1]) {
    const x = s * (win.w * 0.5 - 0.029)
    q.box(x, (drop + h) / 2, 0.154, 0.065, drop - h, 0.022, casing)
    q.box(x + s * 0.022, (drop + h) / 2, 0.168, 0.011, drop - h, 0.009, 'metal #58564f')
  }
  const sill = q.at(0, 0.18, 0, h)
  if (rear) {
    // Small paperbacks, succulent, folded paper and a pair of snow globes.
    const row = sill.at(-0.498, 0)
    for (let i = 0; i < 5; i++) {
      const y = 0.183 + 0.018 * (i % 3),
        x = i * 0.034
      row.box(
        x,
        y * 0.5,
        0,
        0.031,
        y,
        0.143,
        ['#d97488', '#dbacbb', '#3c5972', '#202736', '#283552'][i],
        0,
        0,
        0.102,
      )
      row.box(x, y * 0.814, 0.073, 0.022, 0.011, 0.004, paper, 0, 0, 0.102)
      row.box(x, y * 0.173, 0.073, 0.022, 0.004, 0.004, '#c6b092', 0, 0, 0.102)
    }
    const pot = row.at(0.205, 0.01)
    pot.cyl(0, 0.052, 0, 0.091, 0.104, paper)
    pot.cyl(0, 0.105, 0, 0.09, 0.006, '#4f4939')
    for (const s of [-1, 0, 1]) pot.ball(0.014 * s, 0.117, 0, 0.04, 0.067, 0.05, '#779263', 0, 0, -s * 0.61)
    for (let i = 0; i < 3; i++)
      pot.ball(
        0.086 + 0.048 * i,
        0.022,
        0.012,
        0.064,
        0.046 + 0.015 * i,
        0.066,
        ['#bd7942', '#be8734', '#8cc73d'][i],
      )
    for (const s of [-1, 1]) {
      const x = 0.316 + s * 0.063
      sill.cyl(x, 0.013, 0, 0.097, 0.026, steel)
      sill.cyl(x, 0.037, 0, 0.033, 0.045, paper)
      sill.ball(x, 0.087, 0, 0.091, 0.091, 0.091, s < 0 ? 'glaze #9dc2cd' : 'glaze #f5b480')
      sill.ball(x - 0.017, 0.104, 0.036, 0.018, 0.012, 0.01, '#fffbea')
    }
    sill.soft(0.472, 0.025, 0.008, 0.092, 0.049, 0.076, ink)
    sill.box(0.474, 0.018, 0.047, 0.039, 0.012, 0.004, '#5ea5bf')
  } else {
    for (const s of [-1, 1]) {
      const x = -0.342 + s * 0.067
      sill.cyl(x, 0.031, 0, 0.052, 0.062, steel)
      sill.ball(x, 0.131, 0, 0.116, 0.145, 0.046, 'glaze #168c9a', -0.231)
      for (let j = 0; j < 4; j++)
        sill.ball(
          x + Math.sin(j * 1.73) * 0.029,
          0.098 + 0.02 * j,
          0.021,
          0.018,
          0.016,
          0.013,
          s === 1 ? '#e4deb1' : '#68c4bd',
        )
    }
    sill.ball(0.068, 0.08, 0, 0.106, 0.144, 0.099, 'glaze #a791bc')
    sill.cyl(0.068, 0.157, 0, 0.064, 0.044, 'glaze #9d88b5')
    sill.cyl(0.068, 0.18, 0, 0.07, 0.012, '#bbadc3')
    for (let i = 0; i < 2; i++) {
      const g = sill.at(0.264 + i * 0.095, 0, -0.071)
      g.box(0, 0.107, 0, 0.113, 0.223, 0.037, i === 0 ? paper : ink, 0, -0.113)
      g.panel(0, 0.11, 0.021, 0.092, 0.194, 'selig-atoms', art, 0, -0.113)
    }
    sill.box(0.473, 0.166, 0, 0.103, 0.332, 0.057, '#172b31', -0.122, -0.071)
  }
}

// Follow the cable across each wall. Keep the end of one strip on
// the same mounting clip as the beginning of the following strip.
function strip(q, pts) {
  const n = pts.length - 1
  for (let i = 0; i < n; i++) {
    const a = pts[i],
      b = pts[i + 1]
    q.rod(a, b, 0.009, '#85bbba')
    const count = Math.ceil(Math.hypot(...a.map((u, j) => b[j] - u)) / 0.032)
    for (let k = 0; k < count; k++) {
      const [x, y, z] = a.map((u, j) => u + ((b[j] - u) * k) / count)
      q.ball(x, y, z, 0.016, 0.016, 0.016, 'glow #bbfffb')
    }
  }
}
export function ribbon(q) {
  const white = '#f0ede6'
  q.box(-0.946, 2.481, 0.112, 1.688, 0.036, 0.017, white)
  q.box(-0.893, 2.684, 0.118, 0.122, 0.125, 0.031, white)
  q.box(-0.888, 2.704, 0.136, 0.093, 0.036, 0.005, '#e3e0da')
  q.rod([-0.166, 0.117, 0.123], [-0.166, 2.794, 0.123], 0.019, white)
  q.rod([-0.124, 0.117, 2.229], [-0.124, 2.794, 2.229], 0.02, white)
  q.rod([-0.119, 0.163, 0.174], [-0.119, 0.163, 2.229], 0.019, white)
  q.rod([-4.476, 0.375, 0.119], [-1.803, 0.375, 0.119], 0.014, '#d4d2cc')
  for (let i = 0; i < 13; i++) {
    const p = (j) => [-1.793 + 0.008 * Math.sin(j * 1.922), 0.922 + 0.118 * j, 0.148]
    q.rod(p(i), p(i + 1), 0.005, '#777574')
  }
  q.soft(-1.789, 2.45, 0.168, 0.052, 0.072, 0.064, ink)
  strip(q, [
    [-1.761, 2.457, 0.164],
    [-1.689, 2.504, 0.142],
    [-1.199, 2.539, 0.135],
    [-0.346, 2.556, 0.135],
    [-0.137, 2.571, 0.137],
    [-0.148, 2.59, 0.637],
    [-0.163, 2.778, 0.646],
    [-0.192, 2.787, 2.014],
    [-0.192, 0.966, 2.014],
  ])
  q.light(-0.939, 2.433, 0.189, 2.07, 0.41, '#a1ece6')
  q.light(-0.174, 1.947, 2.073, 1.38, 0.35, '#a1ece6')
}
