// The simulation is ideal and frictionless. The two external springs act
// together. Their rate and travel are illustrative. The spring inside a
// cart's launcher plays no part in this experiment.
export const cartMass = 0.243
const omega = Math.PI
export const springRate = (cartMass * omega * omega) / 2
const amplitude = 0.247
const end = 0.559
const hitch = 0.084
const extent = end - hitch
export const span = 10
const traceLeft = 0.163
const traceWidth = 0.801

export function trackSample(t) {
  const phase = omega * t
  const x = amplitude * Math.sin(phase)
  const v = amplitude * omega * Math.cos(phase)
  const force = -2 * springRate * x
  return { x, v, a: force / cartMass, force }
}

// All the moving instances share their ordinary room visibility. Travel
// is along building X. Each coil extends about the pin at its fixed end.
// The screen cursor repeats after five cycles and stays in phase when
// a visitor leaves, comes back, or enables reduced motion.
export function moveLab(meshes, t) {
  const u = Math.min(1, Math.max(0, t / span))
  const { x } = trackSample(u * span)
  for (const [mesh, part] of meshes) {
    if (!mesh.visible) continue
    if (part.kind === 'mass') mesh.position.x = x
    else if (part.kind === 'cursor') {
      const d = part.w * traceWidth * (u - 0.4)
      mesh.position.x = d * Math.cos(part.a)
      mesh.position.z = -d * Math.sin(part.a)
    } else {
      const s = 1 - (part.side * x) / extent
      mesh.scale.x = s
      mesh.position.x = (1 - s) * part.axis
    }
  }
}

export function movingParts(f, part, render) {
  const a = f.model.pieces
  const start = a.length
  render()
  for (let i = start; i < a.length; ++i) a[i].experiment = part
}

// Build each helix once at equilibrium. Scaling a shared local frame
// keeps both ends attached, without uploading new vertices every tick.
export function coil(f, side) {
  const contact = side * end
  const axis = f.x + contact
  movingParts(f, { kind: 'spring', axis, side }, () => {
    let from = [contact, 0, 0]
    for (let i = 0; i <= 168; i++) {
      const angle = (i * Math.PI) / 4
      const x = contact - side * (0.016 + ((extent - 0.032) * i) / 168)
      const to = [x, 0.009 * Math.sin(angle), 0.009 * Math.cos(angle)]
      f.rod(from, to, 0.00192, 'metal #acb1b6')
      from = to
    }
    f.rod(from, [hitch * side, 0, 0], 0.00192, 'metal #acb1b6')
  })
}

export function scanHead(f, w, h) {
  const start = w * (traceLeft + 0.4 * traceWidth - 0.5)
  movingParts(f, { kind: 'cursor', a: f.a, w }, () => {
    f.box(start, -h * 0.026, 0.001, 0.00114, h * 0.796, 0.001, '#1b3757')
    f.box(start, h * 0.383, 0.001, 0.0055, h * 0.026, 0.001, '#143658')
  })
}

const palette = ['#4152b9', '#008d6a', '#358fc7']
export function plot(g, w, h, phase = false) {
  g.save()
  g.scale(w / 1200, h / 675)
  const rect = (x, y, a, b, c) => {
    g.fillStyle = c
    g.fillRect(x, y, a, b)
  }
  function text(x, y, s, c, size = 16, bold = false) {
    g.fillStyle = c
    g.font = (bold ? 'bold ' : '') + size + 'px Arial, sans-serif'
    g.fillText(s, x, y)
  }
  rect(0, 0, 1200, 675, '#eff3fa')
  rect(0, 0, 1200, 43, '#233452')
  text(20, 29, 'Motion lab', '#fff', 22, true)
  text(175, 28, phase ? 'Paired measurements' : 'Mass and springs', '#c8d9f9', 19)
  text(1032, 29, 'Run 04    •    50 Hz', '#d9e4ff', 17)
  rect(0, 43, 49, 605, '#536785')
  for (let i = 0; i < 6; i++) {
    rect(14, 66 + 43 * i, 19, 20, i === 1 ? '#9bf4e3' : '#98adcd')
    rect(17, 70 + 43 * i, 13, 3, '#eef7fa')
    rect(17, 76 + 43 * i, 8, 3, '#eef7fa')
  }
  const samples = Array.from({ length: 501 }, (_, i) => trackSample(i * 0.02))
  function graph(x, y, W, H, xlabel, ylabel, curve, color, N) {
    const baseline = y + H / 2
    rect(x, y, W, H, '#fff')
    for (let j = 0; j <= N; j++) rect(x + (j * W) / N, y, 1.4, H, '#d4dbe7')
    for (let j = 0; j <= 8; j++)
      rect(x, y + (j * H) / 8, W, j === 4 ? 1.9 : 1.3, j === 4 ? '#b6bfcc' : '#dce2eb')
    text(x - 114, baseline - 4, ylabel, '#33485d', 17, true)
    text(x - 17, baseline + 6, '0', '#697786', 14)
    if (xlabel) text(x + W * 0.46, y + H + 24, xlabel, '#475e75', 16)
    samples.forEach((sample, i) => {
      const [u, v] = curve(sample, i)
      const d = phase ? 4 : 3.6
      rect(x + W * u - d / 2, baseline - v * H * 0.409 - d / 2, d, d, color)
    })
  }
  if (phase) {
    const factor = 0.243
    graph(
      185,
      101,
      383,
      469,
      'Velocity (m/s)',
      'Position (m)',
      (p) => [0.5 + 0.5 * p.v, p.x / 0.29],
      palette[0],
      10,
    )
    graph(
      777,
      101,
      385,
      469,
      'Velocity (m/s)',
      'p (kg m/s)',
      (p) => [0.5 + 0.5 * p.v, (cartMass * p.v) / factor],
      palette[1],
      10,
    )
  } else {
    const x = traceLeft * 1200,
      W = traceWidth * 1200
    for (const [i, [label, slot, scale]] of [
      ['Position (m)', 'x', 0.25],
      ['Vel. (m/s)', 'v', 0.8],
      ['Accel. (m/s²)', 'a', 2.5],
    ].entries()) {
      graph(x, 86 + i * 182, W, 157, '', label, (p, j) => [j / 500, p[slot] / scale], palette[i], 20)
      text(x - 34, 98 + i * 182, String(scale), '#5b6f80', 14)
    }
    for (let i = 0; i < 11; i++) text(x + (W * i) / 10 - 3, 626, String(i), '#52657b', 15)
    text(614, 642, 'Time (s)', '#455970', 15)
  }
  rect(0, 648, 1200, 27, '#334763')
  text(64, 667, 'Dynamics     /     ' + (phase ? 'Phase space' : 'Harmonic motion'), '#fff', 14, true)
  text(990, 667, 'Interval     0.020 s', '#cee3f8', 15)
  g.restore()
}
plot.pixels = 1200
export const phasePlot = Object.assign((g, w, h) => plot(g, w, h, true), { pixels: 1200 })
