import { half, sequence, seed } from './model.js'
import { paper, ink, steel, cup, chair, table, cabinet, planter } from './furniture.js'
import {
  sides,
  walnut,
  oakTrim,
  sage,
  glaze,
  brass,
  pendant,
  plaque,
  print,
  clock,
} from './history-details.js'

const pale = '#ede5cb',
  nickel = 'metal #a7a8a1',
  greenTile = 'tile #608174'
function tray(f, i) {
  f.soft(0, 0.013, 0, 0.445, 0.027, 0.262, i % 2 ? '#85a399' : '#bb7c4e')
  f.soft(0, 0.028, 0, 0.414, 0.013, 0.227, i % 2 ? '#779084' : '#b27246')
  f.cyl(-0.064, 0.044, 0, 0.208, 0.021, paper)
  f.cyl(-0.064, 0.056, 0, 0.166, 0.006, pale)
  f.box(0.087, 0.042, 0, 0.056, 0.012, 0.163, paper)
  f.box(0.093, 0.051, 0.006, 0.012, 0.008, 0.136, steel)
  f.cyl(0.161, 0.094, -0.063, 0.065, 0.123, '#ebd8ae')
}
function lunch(f, j) {
  const color = j % 3 ? '#536f68' : '#986248'
  table(f, 1.957, 1.016, 0.758, 'oak #be955f')
  for (const s of sides)
    for (const t of sides) {
      const side = f.at(0, 0, s === 1 ? 0 : Math.PI),
        offset = t * 0.493
      chair(side.at(offset, 0.812, Math.PI + t * 0.064), color, 'soft')
      if ((j + t + s) % 3 === 0) tray(side.at(offset, 0.294, 0.062 * t, 0.761), j)
    }
  const caddy = f.at(0, 0, 0, 0.76)
  caddy.box(0, 0.078, 0, 0.166, 0.156, 0.077, nickel)
  caddy.box(0, 0.159, 0, 0.136, 0.026, 0.033, pale)
  for (const k of sides) caddy.cyl(0.133 * k, 0.061, 0, 0.048, 0.122, steel)
}

function dining(f, w, d, H) {
  // Allow space at the angled transition to the Pine cafeteria.
  for (const s of sides) {
    const wall = f.at(s * (w * 0.5 - 0.121), 0, -s * half)
    wall.box(0, 0.444, 0, d - 6.404, 0.783, 0.031, 'oak #936a45')
    wall.box(0, 0.845, 0.039, d - 6.404, 0.081, 0.061, walnut)
    sequence(-9.042, 10.564, 6, (z, i) => {
      const g = f.at(s * 2.249, z)
      lunch(g, i + (s < 0 ? 1 : 0))
      pendant(g, H, 0.482, 0.426)
      if (s < 0) print(wall.at(z, 0, 0, 1.588), 1.531, 1.012, i % 3)
    })
    f.box(1.066 * s, 0.002, 0.83, 0.066, 0.004, 24.714, '#907250')
  }
  const end = f.at(1.558, d * 0.5 - 0.492, Math.PI)
  cabinet(end, 4.251, 0.553, 0.936, walnut)
  plaque(end.at(0, -0.325, 0, 1.786), 2.599, 'Dining room', 0.281)
  for (const x of [-1.461, 1.461])
    for (let j = 0; j < 3; j++) {
      const g = end.at(x + j * 0.222, 0.021, 0, 0.936)
      for (let i = 0; i < 6; i++) g.cyl(0, 0.01 + i * 0.021, 0, 0.188, 0.021, paper)
    }
  f.target(0.197, 12.493, Math.PI + 0.131, 0.159)
}

function booth(f, i) {
  const color = i % 3 === 0 ? 'fabric #8d5748' : 'fabric #4e746a'
  table(f, 0.872, 1.484, 0.751, 'oak #cdab78')
  for (const s of sides) {
    const g = f.at(0.949 * s, 0, -s * half)
    g.box(0, 0.216, 0, 1.574, 0.416, 0.527, walnut)
    g.box(0, 0.741, -0.262, 1.586, 0.782, 0.096, oakTrim)
    g.soft(0, 0.439, 0.013, 1.551, 0.141, 0.574, color)
    g.soft(0, 0.771, -0.191, 1.549, 0.593, 0.113, color, 0, -0.116)
    g.box(0, 1.102, -0.241, 1.591, 0.053, 0.128, oakTrim)
    for (const u of [-0.427, 0, 0.427])
      g.box(u, 0.805, -0.137, 0.011, 0.529, 0.013, 'fabric #c7ac83', 0, -0.116)
    g.block(0, 0, 1.606, 0.613, 1.145)
    g.shade(0, 0, 1.601, 0.516, 0.441)
  }
  if (i % 2) tray(f.at(-0.17, -0.251, half, 0.752), i)
  if (i % 3 === 1) cup(f.at(0.164, 0.438, 0, 0.754), paper)
}
function booths(f, w, d, H) {
  sequence(-w / 2 + 2.083, w / 2 - 2.083, 10, (x, i) => {
    const g = f.at(x, -d / 2 + 1.226)
    booth(g, i)
    pendant(g, H, 0.446, 0.483)
  })
  f.target(-w / 2 + 0.862, 0.913, half + 0.361, 0.239)
}
function dishes(f, w) {
  for (let k = -1; k <= 1; k++)
    for (const t of sides) {
      const p = f.at(k * w * 0.254, t * 0.19)
      for (let j = 0; j < 7; j++) p.cyl(0, 0.018 + j * 0.027, 0, 0.274, 0.034, paper)
    }
}

function warmingCase(f, w, variant) {
  const rnd = seed(variant)
  const cap = 'metal #8a8e88'
  f.box(0, 0.459, 0, w, 0.887, 1.018, greenTile)
  f.box(0, 0.85, 0, w + 0.019, 0.126, 1.038, cap)
  f.box(0, 0.917, 0, w + 0.042, 0.042, 1.079, steel)
  f.box(0, 0.074, 0, w + 0.009, 0.134, 1.034, walnut)
  // The glass canopy and tray rails are modeled separately from the
  // counter, so the backs of the serving bays read clearly too.
  const n = Math.round(w / 1.552)
  for (let i = 0; i <= n; i++) {
    const x = w * (i / n - 0.5)
    f.cyl(x, 1.279, 0, 0.047, 0.769, steel)
    f.rod([x, 1.645, 0], [x, 1.611, 0.387], 0.035, steel)
    f.rod([x, 1.611, 0.387], [x, 1.201, 0.519], 0.035, steel)
    f.rod([x, 0.711, 0.439], [x, 0.811, 0.884], 0.037, steel)
    f.rod([x, 0.811, 0.884], [x, 0.811, 0.528], 0.027, steel)
    if (i === n) continue
    const g = f.at(x + w / (2 * n), 0)
    g.box(0, 1.411, 0.45, w / n - 0.047, 0.429, 0.016, glaze, 0, -0.313)
    for (const s of sides) {
      const p = g.at(s * 0.323, 0.014)
      p.soft(0, 0.96, 0, 0.596, 0.059, 0.632, nickel)
      p.soft(0, 0.986, 0, 0.519, 0.029, 0.552, '#55564e')
      if ((i + variant + s) % 3 === 0) {
        p.soft(0, 1.023, 0, 0.536, 0.073, 0.577, steel)
        p.box(0, 1.067, 0, 0.146, 0.043, 0.034, cap)
      } else {
        const color = ['#b97540', '#9ca654', '#bd8a37', '#bd6643'][(i + variant + 2 + s) % 4]
        for (let a = 0; a < 4; a++)
          for (let b = 0; b < 4; b++)
            p.ball(
              0.126 * (a - 1.5),
              1.044,
              0.128 * (b - 1.5),
              0.118,
              0.112,
              0.131,
              rnd() < 0.2 ? '#ddad5e' : color,
            )
      }
    }
  }
  f.box(0, 1.649, 0.071, w + 0.104, 0.112, 0.791, cap)
  f.box(0, 1.582, 0.226, w - 0.126, 0.022, 0.078, 'glow #fff6cf')
  for (const t of [0.556, 0.671, 0.787, 0.88]) f.rod([-w / 2, 0.811, t], [w / 2, 0.811, t], 0.032, steel)
  f.block(0, 0.177, w + 0.092, 1.431, 1.733)
}
function cafeteria(f, w, d, H) {
  const a = w / 2,
    b = d / 2
  const lanes = [
    [-7.324, 6.247],
    [4.443, 8.028],
  ]
  for (const [j, [x, span]] of lanes.entries()) {
    const g = f.at(x, 0.362)
    warmingCase(g, span, j)
    const back = f.at(x, -b + 0.562)
    cabinet(back, span, 0.682, 0.938, '#8a948a')
    dishes(back.at(span * 0.327, 0, 0, 0.937), 1.69)
    dishes(back.at(-span * 0.336, 0, 0, 0.937), 1.743)
    for (const t of sides) {
      const k = back.at(0.576 * t, 0, 0, 0.939)
      k.cyl(0, 0.008, 0, 0.341, 0.026, ink)
      k.cyl(0, 0.332, 0, 0.365, 0.631, steel)
      k.cyl(0, 0.647, 0, 0.392, 0.043, ink)
      k.cyl(0, 0.69, 0, 0.111, 0.096, nickel)
    }
    const sign = g.at(0, 0.024, 0, H - 0.561)
    plaque(sign, 2.346, j ? 'Cafeteria' : 'Serving line', 0.337)
    for (const s of sides) sign.cyl(0.825 * s, 0.356, 0, 0.015, 0.443, brass)
  }
  const side = f.at(a - 0.678, 0.041, -half)
  cabinet(side, 4.581, 0.851, 0.971, sage)
  for (let i = -1; i <= 1; i++) dishes(side.at(1.25 * i, 0.026, 0, 0.978), 1.315)
  clock(side.at(0, -0.526, 0, 1.919), 0.531)
  planter(f.at(-a + 0.641, b - 0.793), 1.302)
  f.target(-3.064, b - 0.477, Math.PI - 0.931, 0.225)
}
function kitchen(f, w, d) {
  const a = w / 2,
    b = d / 2
  for (const s of sides) {
    const g = f.at(s * (a - 0.836), -0.323, -s * half)
    g.box(0, 1.12, 0, 3.629, 2.24, 1.157, nickel)
    for (let i = -1; i <= 1; i++) {
      const p = g.at(i * 1.161, 0.585)
      p.box(0, 1.116, 0, 1.14, 1.991, 0.066, steel)
      p.box(0.392, 1.238, 0.085, 0.06, 0.633, 0.108, ink)
      for (let j = 0; j < 5; j++) p.box(0, 0.249 + 0.038 * j, 0.037, 0.893, 0.017, 0.012, '#505858')
    }
    g.block(0, 0.045, 3.683, 1.359, 2.272)
    const island = f.at(s * 2.491, 0.433)
    table(island, 2.972, 1.078, 0.94, nickel)
    dishes(island.at(-0.616, 0, 0, 0.94), 1.798)
    for (const t of sides) {
      const z = island.at(0.781, t * 0.237, 0, 0.941)
      z.cyl(0, 0.103, 0, 0.289, 0.199, steel)
      z.cyl(0, 0.201, 0, 0.252, 0.013, '#475255')
    }
  }
  const g = f.at(0, -b + 0.618)
  cabinet(g, 7.612, 0.888, 0.926, '#747f79')
  for (let t = -1; t <= 1; t++) {
    const p = g.at(t * 1.616, 0, 0, 0.923)
    p.soft(0, 0.014, 0, 1.467, 0.041, 0.622, nickel)
    p.soft(0, 0.037, 0, 1.354, 0.026, 0.573, '#647170')
    p.cyl(0, 0.196, -0.32, 0.042, 0.377, steel)
    p.rod([0, 0.389, -0.32], [0, 0.389, -0.021], 0.046, steel)
  }
  f.target(0.043, b - 0.536, Math.PI - 0.272, 0.276)
}
export function diningRooms(f, w, d, H) {
  switch (f.room.kind.slice(5)) {
    case 'dining':
      dining(f, w, d, H)
      break
    case 'booths':
      booths(f, w, d, H)
      break
    case 'servery':
      cafeteria(f, w, d, H)
      break
    case 'kitchen':
      kitchen(f, w, d)
      break
    default:
      return false
  }
  return true
}
