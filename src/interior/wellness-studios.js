import { frame, half } from './model.js'
import { ft } from './wellness.js'

// A4.01 type G1, A10.02 view 1 and A10.03 view 5. The doors are
// shown down. The narrow glazed passage doors beside them remain usable.
const aluminium = 'metal #afb0aa',
  charcoal = 'metal #353936'
function overhead(g) {
  const h = 10 * ft,
    w = 14 * ft
  const side = w / 2 + 0.059
  for (const sign of [-1, 1]) {
    const x = sign * side
    g.box(x, 1.871, 0.117, 0.082, 3.742, 0.095, aluminium)
    g.box(x - 0.023 * sign, 1.862, 0.156, 0.029, 3.697, 0.044, charcoal)
    g.box(x, 3.487, 0.183, 0.149, 0.336, 0.13, 'metal #676762')
    for (const y of [0.32, 1.52, 2.47, 3.017])
      g.box(x + 0.044 * sign, y, 0.129, 0.125, 0.063, 0.076, charcoal)
    g.rod([sign * 0.558, 3.477, 0.201], [sign * 1.641, 3.477, 0.201], 0.157, 'metal #737575')
    for (let i = 0; i < 21; i++)
      g.rod(
        [sign * (0.64 + i * 0.046), 3.477, 0.201],
        [sign * (0.652 + i * 0.046), 3.477, 0.201],
        0.162,
        'metal #4a4a4b',
      )
  }
  g.rod([-side - 0.11, 3.477, 0.201], [side + 0.11, 3.477, 0.201], 0.062, charcoal)
  for (let i = 0; i <= 5; i++) {
    const y = i === 0 ? 0.053 : Math.min(i * 2 * ft, h - 0.025)
    g.box(0, y, 0.113, w + 0.027, 0.067, 0.047, aluminium)
    if (i === 0 || i === 5) continue
    g.box(0, y - 0.042, 0.105, w, 0.019, 0.024, 'metal #626561')
    for (const s of [-1, -0.5, 0, 0.5, 1]) {
      g.box(s * (w / 2 - 0.031), y, 0.139, 0.066, 0.129, 0.023, aluminium)
      g.rod(
        [s * (w / 2 - 0.031) - 0.039, y, 0.163],
        [s * (w / 2 - 0.031) + 0.039, y, 0.163],
        0.026,
        charcoal,
      )
    }
  }
  g.box(0, 0.077, 0.108, w, 0.136, 0.051, aluminium)
}

// Original flame illustration for the timber lining, after the
// placement and proportions of the graphic in A10.03, elevation 8.
function flame(g, W, H) {
  g.scale(W / 640, H / 960)
  g.fillStyle = '#d7c8b6'
  g.beginPath()
  g.moveTo(284, 926)
  g.bezierCurveTo(42, 785, 84, 616, 143, 496)
  g.bezierCurveTo(151, 583, 166, 611, 193, 615)
  g.bezierCurveTo(159, 436, 325, 422, 274, 208)
  g.bezierCurveTo(427, 307, 453, 514, 413, 609)
  g.bezierCurveTo(461, 579, 478, 511, 472, 477)
  g.bezierCurveTo(602, 720, 463, 881, 361, 921)
  g.bezierCurveTo(429, 738, 296, 714, 337, 581)
  g.bezierCurveTo(220, 680, 230, 796, 284, 926)
  g.fill()
}
function westWall(f, H) {
  const a = frame(f.model, 0.138, 69.54 * ft, half, 0, f.room)
  const w = (78.785 - 60.3) * ft - 0.061
  for (let j = -4; j <= 4; j++) {
    const x = (j * w) / 9
    a.box(x, H / 2, 0, w / 9 - 0.005, H - 0.03, 0.06, 'oak #644435')
    a.box(x, 2.412, 0.029, w / 9, 0.009, 0.006, '#302219')
  }
  const h = 3.942
  const sign = a.at(-1.079, 0.062)
  for (const s of [-1, 1]) sign.beam([s * 1.584, 0.111, 0], [0, h, 0], 0.105, 'metal #bba48e')
  sign.box(0, 0.102, 0, 3.16, 0.101, 0.068, 'metal #bba48e')
  sign.panel(0, 1.649, 0.023, 1.825, 3.051, 'wellness-flame', flame)
}
export function studioTrim(f, H, west) {
  const at = (x, z, a = 0) => frame(f.model, x * ft, z * ft, a, 0, f.room)
  overhead(at(west ? 21.465 : 43.115, 49.26))
  if (west) {
    westWall(f, H)
    const track = at(32.1, 66.93, -half)
    // The folded wall parks at the ends of this top track.
    track.box(0, 3.043, 0, 26.184 * ft, 0.083, 0.206, aluminium)
    track.box(0, 2.995, 0, 26.182 * ft, 0.027, 0.057, charcoal)
  } else {
    // Paint wraps the two equipment bays, including the returns.
    const gold = 'plaster #d9ae58'
    for (const [x, a] of [
      [39.33, half],
      [55.14, -half],
    ]) {
      const jamb = at(x, 82.396, a)
      jamb.box(0, H / 2, -0.087, 0.851, H, 0.037, gold)
      jamb.box(0, 1.49, -0.109, 0.823, 2.973, 0.015, 'plaster #c6933d')
    }
    const soffit = at(48.45, 81.015, Math.PI)
    soffit.box(0, (H + 8 * ft) / 2, 0.092, 15.81 * ft, H - 8 * ft, 0.048, gold)
    const east = at(64.8, 67.185, -half)
    east.box(0, (H + 3.07) / 2, 0.086, 15.8 * ft, H - 3.07, 0.05, gold)
  }
}

// A1.01 canopy plan and the A5.01 ceiling plan. This is the extent
// of the project preview. Existing hills remain visible at its edges.
export function fieldTerrace(f) {
  const g = frame(f.model, 0, 0, 0, 0, f.room)
  const pt = (x, z, h) => [x * ft, h, z * ft]
  const white = 'metal #cfcac2',
    trim = 'metal #454845',
    h = 10.17 * ft
  const canopies = [
    [
      [0, 39.3],
      [58, 39.3],
      [60.4, 49.28],
      [0, 49.28],
    ],
    [
      [58, 39.3],
      [74.3, 31.05],
      [78.8, 40.2],
      [60.4, 49.28],
    ],
  ]
  for (const roof of canopies) {
    const panel = roof.map(([x, z]) => pt(x, z, h))
    g.poly(panel, 'deck #c8c7bd')
    g.poly(roof.map(([x, z]) => pt(x, z, h + 0.19)).reverse(), white)
    for (let j = 0; j < 4; j++) {
      const a = roof[j],
        b = roof[(j + 1) % 4]
      g.beam(pt(...a, h + 0.09), pt(...b, h + 0.09), 0.211, trim, 0.11)
    }
  }
  for (const x of [0.49, 13.81, 29.04, 35.57, 50.65]) {
    const p = g.at(x * ft, 44.3 * ft)
    p.box(0, h - 0.041, 0, 0.071, 0.091, 9.91 * ft, trim)
  }
  for (const x of [7.11, 21.46, 32.11, 43.1, 57.2]) {
    const p = g.at(x * ft, 44.3 * ft)
    p.box(0, h - 0.043, 0, 0.089, 0.085, 1.255, trim)
    p.box(0, h - 0.091, 0, 0.067, 0.022, 1.226, 'glow #fcf3df')
    p.light(0, h - 0.124, 0, 3.912, 0.644, '#ffefd5')
  }
  const joint = 'stone #8a857a'
  for (let i = 0; i <= 7; i++) {
    const x = -0.05 + i * 8.31
    g.box(x * ft, 0.002, 40.78 * ft, 0.012, 0.005, 16.63 * ft, joint)
  }
  for (const z of [40.85, 49.11, 57.22]) {
    const x1 = z > 50 ? -0.28 : 60.91
    g.box(((x1 - 9.86) * ft) / 2, 0.002, z * ft, (x1 + 9.86) * ft, 0.005, 0.012, joint)
  }
  const pts = f.room.points
  // Flush change in paving indicates where the diagram stops.
  for (const i of [0, 1, 9, 10, 11, 12]) {
    const a = pts[i],
      b = pts[(i + 1) % pts.length]
    g.beam([a[0], 0.004, a[1]], [b[0], 0.004, b[1]], 0.105, 'stone #aaa092', 0.011)
  }
  g.target(50.152 * ft, 35.97 * ft, -1.026, 0.114)
}
