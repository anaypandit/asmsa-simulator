import { mounted } from './mounts.js'
import { cabAxis, local } from '../layout.js'
import { frame, sequence, half, seed } from './model.js'
import { ink, navy, steel, chair, book, cup, table, planter } from './furniture.js'

export const black = 'metal #444646',
  pearl = 'stone #e4e1da',
  timber = 'oak #c19363'
export const linen = 'oak #d6b890',
  bronze = 'metal #b29464',
  led = 'glow #fff4cf'
export const plan = (f, u, v, r = 0) => frame(f.model, u, v, r, 0, f.room)
// Pine and the court return are offset from the long wing by 30°.
export const pine = (f, x, z, r = 0) => plan(f, ...local(cabAxis, x, z), r - cabAxis.a)

export function downlight(f, H, radius = 2.5) {
  f.cyl(0, H - 0.019, 0, 0.198, 0.04, black)
  f.cyl(0, H - 0.041, 0, 0.155, 0.009, led)
  f.light(0, H - 0.104, 0, radius, 0.91)
}

// A small suspended timber baffle with flush strips of warm light.
export function raft(f, w, d, H) {
  const n = Math.round(w / 0.125)
  for (const s of [-1, 1]) f.box(0, H - 0.047, d * 0.323 * s, w, 0.094, 0.061, black)
  for (let i = 0; i < n; i++) {
    const t = w * ((i + 0.5) / n - 0.5)
    f.box(t, H - 0.13, 0, (w / n) * 0.742, 0.116, d, i % 3 === 1 ? 'oak #b4865c' : timber)
    if (i === 2 || i === n - 3) f.box(t, H - 0.192, 0, 0.052, 0.017, d - 0.143, led)
  }
  f.light(0, H - 0.263, 0, d * 0.52 + 1, 0.91)
}

// The sign face, colours and quiet line drawings are original artwork.
export function welcomePanel(f, w, h, caption) {
  f.box(0, 0, 0, w + 0.03, h + 0.032, 0.056, black)
  f.panel(
    0,
    0,
    0.029,
    w,
    h,
    'cab-title-' + caption,
    (g, W, H) => {
      const grad = g.createLinearGradient(0, 0, W, H)
      grad.addColorStop(0, '#0b293b')
      grad.addColorStop(1, '#214b5d')
      g.fillStyle = grad
      g.fillRect(0, 0, W, H)
      for (let j = 0; j < 18; j++) {
        g.strokeStyle = j === 7 ? '#cbb485' : '#51a0ab94'
        g.lineWidth = Math.max(1, H * 0.0027)
        g.beginPath()
        for (let i = 0; i <= 120; i++) {
          const t = i / 120
          const x = t * W
          const y =
            H *
            (0.892 +
              0.028 * j -
              0.484 * Math.pow(t, 3) +
              0.042 * Math.sin(10 * t + j * 0.11) +
              0.031 * Math.cos(17 * t - 1.7))
          g.lineTo(x, y)
        }
        g.stroke()
      }
      g.textAlign = 'left'
      g.textBaseline = 'middle'
      g.fillStyle = '#f8f6ec'
      g.font = '600 ' + Math.round(H * 0.272) + 'px Arial'
      g.fillText('ASMSA', 0.085 * W, 0.343 * H, 0.742 * W)
      g.fillStyle = '#eac27d'
      g.fillRect(0.088 * W, 0.53 * H, 0.121 * W, 0.012 * H)
      g.fillStyle = '#faf5e9'
      g.font = '500 ' + Math.round(H * 0.092) + 'px Arial'
      g.fillText(caption, 0.086 * W, 0.687 * H, 0.789 * W)
    },
    0,
    0,
    true,
  )
}

// Mount on the room side of a solid wall, with a recessed kick and a
// narrow perimeter reveal. Stop at the timber trim before any glazing.
export function battens(f, w, H) {
  const n = Math.max(3, Math.round(w / 0.095))
  f.box(0, H * 0.5, 0, w, H - 0.031, 0.023, '#614a35')
  sequence(-w / 2 + 0.046, w / 2 - 0.046, n, (x, i) => {
    f.box(
      x,
      (H + 0.093) / 2,
      0.026,
      0.074,
      H - 0.156,
      0.049,
      ['oak #b28357', timber, 'oak #c99a67', timber][i % 4],
    )
  })
  f.box(0, 0.065, 0.021, w, 0.13, 0.047, black)
  f.box(0, H - 0.063, 0.063, w, 0.086, 0.058, black)
  f.box(0, H - 0.108, 0.07, w - 0.094, 0.011, 0.025, led)
}

export function brochures(f) {
  const hues = [navy, '#9b543d', '#43776d']
  for (const i of [-1, 0, 1]) {
    const p = f.at(i * 0.139, 0, 0, 0.142)
    p.box(0, 0, 0, 0.116, 0.272, 0.027, hues[i + 1], -0.023, -0.159)
    p.box(0, 0.091, -0.001, 0.074, 0.011, 0.004, '#ebe7d8')
    p.box(-0.014, 0.067, 0.003, 0.043, 0.007, 0.004, '#edd6a2')
  }
  f.box(0, 0.025, 0.023, 0.444, 0.05, 0.056, steel)
  for (const x of [-0.217, 0.217]) f.box(x, 0.076, 0.01, 0.014, 0.151, 0.083, steel)
  f.box(0, 0.117, 0.047, 0.445, 0.073, 0.008, 'glass #dce5e2')
}

export function loungeSet(f, deep = false) {
  for (const s of [-1, 1]) {
    const q = f.at(s * 0.876, 0, -s * 0.407)
    const cloth = deep ? 'fabric #214358' : 'fabric #456878'
    q.soft(0, 0.309, 0.016, 0.797, 0.292, 0.678, cloth)
    q.soft(0, 0.456, 0.027, 0.684, 0.154, 0.593, cloth)
    q.soft(0, 0.66, -0.279, 0.788, 0.586, 0.17, cloth, 0, -0.096)
    for (const t of [-1, 1]) {
      q.soft(t * 0.343, 0.493, 0.003, 0.137, 0.348, 0.659, cloth)
      for (const o of [-1, 1]) q.cyl(t * 0.279, 0.107, o * 0.248, 0.05, 0.214, black)
    }
    q.block(0, 0, 0.787, 0.73, 0.965)
    q.shade(0, 0, 0.741, 0.653)
  }
  table(f.at(0, 0.066), 0.594, 0.594, 0.437, linen, true)
  book(f.at(0, 0.061, 0.317, 0.437), 0.161, navy, 0.024)
}

export function cafe(f, { chairs = 3, diameter = 0.891, color = navy, offset = 0, plant = false } = {}) {
  table(f, diameter, diameter, 0.746, linen, true, false)
  f.block(0, 0, diameter * 0.887, diameter * 0.887, 0.746)
  for (let i = 0; i < chairs; i++) {
    const q = f.at(0, 0, offset + (i * 2 * Math.PI) / chairs).at(0, -diameter / 2 - 0.354)
    chair(q, color, 'soft')
  }
  if (plant) planter(f.at(0, 0, 0, 0.746), 0.333)
  else book(f.at(0.044, 0, -0.217, 0.746), 0.163, '#45685f', 0.017, 0.223)
}

// Maple conference top, cable hatches, recessed apron and steel feet.
// Align the long axis with local X.
export function conferenceTable(f, w, d, n, heads = true) {
  const top = 0.757
  f.soft(0, top - 0.038, 0, w, 0.076, d, linen)
  f.box(0, top - 0.103, 0, w - 0.297, 0.073, d - 0.218, 'oak #ad8256')
  for (const s of [-1, 1]) {
    const x = s * w * 0.312
    f.box(x, 0.058, 0, 0.192, 0.116, d * 0.69, black)
    f.soft(x, 0.362, 0, 0.148, 0.603, d * 0.558, 'metal #837d71')
    f.soft(x * 0.867, top + 0.002, 0, 0.395, 0.008, 0.142, black)
    f.box(x * 0.867, top + 0.007, 0, 0.368, 0.005, 0.112, steel)
    if (heads) chair(f.at(s * (w / 2 + 0.416), 0, -s * half), '#394248', 'office')
    const side = f.at(0, 0, s > 0 ? Math.PI : 0)
    const run = (w - 0.928) * 0.5
    sequence(-run, run, n, (x, i) => {
      chair(side.at(x, -d / 2 - 0.401, 0.048 * Math.sin(i * 3 + s)), '#333b41', 'office')
      if ((i + (s > 0 ? 1 : 0)) % 3 !== 1) return
      const q = side.at(x, -d * 0.5 + 0.208, i % 2 ? 0.123 : -0.205, top)
      book(q, 0.206, '#374e5a', 0.012, 0.263)
      q.box(0.153, 0.007, 0, 0.009, 0.013, 0.15, ink)
      if (i === 1) cup(q.at(-0.212, 0.158))
    })
  }
  f.block(0, 0, w, d, top)
  f.shade(0, 0, w - 0.256, d - 0.21, 0.34)
}

// A new landscape study for the public areas. Each set of leaves,
// ridgelines and brush marks is generated in the simulator.
export function vista(f, w, h, evening = false) {
  f = mounted(f, 0.0255)
  f.box(0, 0, 0, w, h, 0.051, 'oak #775338')
  f.box(0, 0, 0.024, w - 0.036, h - 0.036, 0.018, '#eee9da')
  f.panel(0, 0, 0.034, w - 0.177, h - 0.159, 'cab-landscape-' + evening, (g, W, H) => {
    const random = seed(evening ? 'sunset' : 'morning')
    const paint = g.createLinearGradient(0, 0, 0, H * 0.74)
    paint.addColorStop(0, evening ? '#6c828b' : '#88b3bf')
    paint.addColorStop(0.48, evening ? '#e9b07f' : '#e3d9b8')
    paint.addColorStop(1, evening ? '#f5d898' : '#eee6cc')
    g.fillStyle = paint
    g.fillRect(0, 0, W, H)
    for (let i = 0; i < 51; i++) {
      g.fillStyle = i % 2 ? '#ffffff10' : '#e8d5bd25'
      g.beginPath()
      g.ellipse(
        random() * W,
        random() * 0.46 * H,
        W * (0.01 + random() * 0.146),
        H * random() * 0.029,
        0,
        0,
        2 * Math.PI,
      )
      g.fill()
    }
    g.fillStyle = '#fff2c1'
    g.beginPath()
    g.arc(W * (evening ? 0.318 : 0.714), H * 0.284, H * 0.104, 0, Math.PI * 2)
    g.fill()
    const tones = evening
      ? ['#b6886d', '#a46d50', '#7f6256', '#555452', '#334649', '#213537']
      : ['#a0a797', '#849d91', '#638685', '#447373', '#30545a', '#1d363a']
    for (const [i, col] of tones.entries()) {
      const phase = random() * 8
      g.fillStyle = col
      g.beginPath()
      g.moveTo(-1, H)
      for (let x = 0; x <= W; x++) {
        const t = x / W
        const y =
          H *
          (0.427 +
            i * 0.104 +
            0.064 * Math.cos(t * 8 + phase) +
            0.021 * Math.sin(t * 29 + i) +
            0.009 * Math.sin(t * 83 + phase) -
            random() * 0.014 -
            (t - 0.5) ** 2 * 0.453)
        g.lineTo(x, y)
        if (i > 1 && random() < 0.299) {
          const height = random() ** 2 * H * (i - 1) ** 2 * 0.007
          g.lineTo(x + 0.321, y - height)
          g.lineTo(x + 0.856, y)
        }
      }
      g.lineTo(W, H)
      g.closePath()
      g.fill()
      if (i === 3) {
        g.fillStyle = evening ? '#ffc67e' : '#b0c8be'
        g.fillRect(0, 0.766 * H, W, 0.163 * H)
        for (let j = 0; j < 165; j++) {
          g.fillStyle = random() < 0.4 ? '#fff3d584' : '#50707668'
          g.fillRect(random() * W, (0.77 + random() * 0.132) * H, random() * 0.078 * W, H * 0.005)
        }
      }
    }
    for (let j = 0; j < W * H * 0.12; j++) {
      g.fillStyle = j % 2 ? '#fff4d516' : '#1b313619'
      g.fillRect(random() * W, random() * H, random() * 2.43, 0.8)
    }
  })
}
