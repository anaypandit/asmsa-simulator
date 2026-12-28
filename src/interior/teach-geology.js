import { half, seed } from './model.js'
import { table, book, chair, cabinet, steel, paper, ink, maple, navy } from './furniture.js'
import { board, notes, pencils } from './teach-details.js'

const specimens = ['#998f84', '#c5a284', '#e6e2d2', '#a78365', '#525458', '#766952', '#bea595', '#685b53']
// Faceted rock samples with irregular silhouettes. A specimen is
// a physical object on a tray and casts its own shadow.
function specimen(f, w, h, rng, c) {
  const n = 7,
    base = [],
    mid = [],
    top = []
  const point = (i, r, y) => [
    Math.sin((i * 2 * Math.PI) / n) * w * r,
    y,
    Math.cos((i * 2 * Math.PI) / n) * w * r,
  ]
  for (let i = 0; i < n; i++) {
    base.push(point(i, 0.28 + rng() * 0.114, 0))
    mid.push(point(i, 0.393 + rng() * 0.135, h * (0.225 + rng() * 0.308)))
    top.push(point(i, 0.132 + rng() * 0.15, h * (0.65 + rng() * 0.344)))
  }
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n
    f.poly([base[i], base[j], mid[j], mid[i]], 'stone ' + c)
    f.poly([mid[i], mid[j], top[j], top[i]], 'stone ' + c)
    f.poly([top[i], top[j], [0.038 * w, h, -0.047 * w]], 'stone ' + c)
  }
}
function casework(g, rng) {
  cabinet(g, 3.914, 0.691, 0.879, 'oak #a97446')
  for (const i of [-1, 0, 1]) {
    const q = g.at(i * 1.281, -0.039, 0, 0.881)
    q.box(0, 0.733, -0.261, 1.26, 1.463, 0.052, '#5d554b')
    for (const j of [-1, 1]) q.box(j * 0.614, 0.729, 0, 0.039, 1.455, 0.541, maple)
    for (let j = 0; j < 5; j++) {
      q.box(0, 0.025 + j * 0.35, 0, 1.217, 0.048, 0.515, maple)
      if (j === 4) break
      for (let k = -1; k <= 1; k++) {
        const a = q.at(k * 0.367, -0.029, rng() * 0.12, 0.049 + j * 0.35)
        specimen(
          a,
          0.161 + rng() * 0.097,
          0.11 + rng() * 0.116,
          rng,
          specimens[Math.floor(rng() * specimens.length)],
        )
        a.box(0, 0.031, 0.193, 0.175, 0.066, 0.01, paper, 0, -0.182)
        for (let j = 0; j < 3; j++)
          a.box(0, 0.028 + j * 0.011, 0.201, 0.09 + 0.052 * rng(), 0.004, 0.003, ink)
      }
      q.box(0, 0.337 + j * 0.35, -0.016, 1.158, 0.021, 0.063, steel)
      q.box(0, 0.322 + j * 0.35, -0.016, 1.149, 0.014, 0.048, 'glow #fff2d1')
    }
    q.box(0, 0.729, 0.242, 1.194, 1.405, 0.019, 'glass #bccfd3')
    q.cylinder(0.513, 0.768, 0.262, 0.03, 0.047, 0.03, steel, 0, half)
    q.box(0, 0.719, 0.267, 0.027, 1.406, 0.038, 'metal #58595c')
  }
  g.block(0, 0, 3.914, 0.643, 2.36, 0, 0.88)
}
function tray(f, rng) {
  f.box(0, 0.012, 0, 0.633, 0.019, 0.38, 'fabric #34536a')
  for (let i = 0; i < 4; i++) f.box((i - 1.5) * 0.207, 0.031, 0, 0.012, 0.057, 0.392, maple)
  for (let j = -1; j <= 1; j++) f.box(0, 0.031, 0.19 * j, 0.628, 0.057, 0.012, maple)
  for (let i = -1; i <= 1; i++)
    for (const j of [-1, 1]) {
      specimen(
        f.at(i * 0.207, j * 0.094, rng(), 0.022),
        0.092 + 0.05 * rng(),
        0.044 + 0.063 * rng(),
        rng,
        specimens[Math.floor(rng() * 8)],
      )
    }
}
export function geology(f, w, d) {
  const rng = seed(f.room.id)
  const wall = f.at(0, -d / 2 + 0.209)
  board(wall, 4.436)
  casework(f.at(w / 2 - 0.511, 0, -half), rng)
  const poster = f.at(-w / 2 + 0.177, -0.136, half)
  poster.box(0, 1.619, 0, 3.214, 1.667, 0.054, steel)
  poster.panel(0, 1.619, 0.029, 3.162, 1.616, 'strata', (g, W, H) => {
    g.fillStyle = '#e7e4d7'
    g.fillRect(0, 0, W, H)
    g.fillStyle = '#394549'
    g.font = '600 ' + H * 0.069 + 'px Arial'
    g.fillText('Folds in sedimentary rock', W * 0.072, H * 0.152)
    for (const [i, c] of [
      '#b49265',
      '#555750',
      '#d6c6ad',
      '#a15838',
      '#c89662',
      '#797161',
      '#513e3c',
      '#dcac82',
      '#84644f',
    ].entries()) {
      g.fillStyle = c
      g.beginPath()
      for (let j = 0; j <= 88; j++) {
        const t = j / 88
        g.lineTo(
          (0.072 + t * 0.856) * W,
          H *
            (0.334 +
              i * 0.049 +
              (0.082 + 0.002 * i) * Math.sin(t * 12 + 0.406) +
              0.039 * Math.cos(t * 5.1)),
        )
      }
      g.lineTo(0.928 * W, H * 0.899)
      g.lineTo(0.072 * W, H * 0.899)
      g.fill()
    }
  })
  cabinet(poster.at(0, 0.326), 3.492, 0.53, 0.846, 'oak #9d734d')
  const stone = f.at(-w / 2 + 0.483, -0.132, half, 0.847)
  for (let k = 0; k < 7; k++)
    specimen(
      stone.at(0.446 * (k - 3), 0, rng()),
      0.227 + rng() * 0.138,
      0.128 + rng() * 0.174,
      rng,
      specimens[k],
    )
  for (const s of [-1, 1]) {
    const bench = f.at(s * 1.344, -0.177, s * half)
    table(bench, d - 3.342, 0.967, 0.914, 'stone #494745')
    for (const m of [-1, 1]) {
      tray(bench.at(m * 0.739, 0, 0.041 * m, 0.917), rng)
      for (const t of [-1, 1]) chair(bench.at(m * 0.751, t * 0.737, t === 1 ? Math.PI : 0), navy, 'stool')
      if (m > 0) notes(bench.at(0.553, 0.337, 0.228, 0.918))
      else book(bench.at(-0.624, -0.298, 0.062, 0.917), 0.166, navy, 0.051, 0.183)
    }
    pencils(bench.at(0.023, 0.01, 0, 0.918))
  }
  f.target(0.047, d / 2 - 0.647, Math.PI + 0.209, 0.209)
}
