import { plantings } from './frontage.js'
import { foliage } from './foliage.js'
import { random, ground, world, PI, TAU } from './campus.js'
import { cabAxis, legacyAxis } from './layout.js'
import { fixtures } from './fixtures.js'
import { streetEdges } from './edges.js'

// The photographs identify the garden types and their general locations.
// The individual rocks, plants and seasonal flowers here are illustrations.
export function garden(art, low) {
  const { shape, beam, simple } = art
  const fan = foliage(art, low)
  const rnd = random(3057),
    pick = (a) => a[Math.floor(rnd() * a.length)]
  const stone = ['#857363', '#9c866f', '#a7a292', '#b0997e', '#74665b', '#998470']
  const colors = ['#436321', '#5a8032', '#648347', '#366144', '#667b32', '#48633c']
  const blooms = ['#fec642', '#f28e2c', '#e76f5b', '#fcde79', '#ebd2ec', '#ac78c9', '#d682a5', '#fbf3d5']
  function rock(x, z, w, y = ground(x, z)) {
    shape(
      'ball',
      x,
      y + w * 0.16,
      z,
      w * (0.72 + rnd() * 0.39),
      w * (0.39 + rnd() * 0.47),
      w,
      pick(stone),
      rnd() * PI,
      simple,
      rnd() * 0.37,
      rnd() * 0.51,
    )
  }
  function bush(x, z, h, d = h * 1.25, tall = false) {
    const y = ground(x, z)
    const col = pick(colors)
    if (tall) {
      shape('cone', x, y + h * 0.44, z, d * 0.91, h, d * 0.87, '#2f4935', rnd() * PI)
      for (let i = 0; i < 7; i++) {
        const a = i * 2.4,
          k = (1 - i / 8) * d * 0.29
        const c = i > 4 ? '#658342' : col
        fan(
          x + k * Math.cos(a),
          y + h * (0.29 + i * 0.093),
          z + k * Math.sin(a),
          0.75 * d * (1 - i * 0.078),
          h * 0.56,
          a,
          c,
          low ? 2 : 3,
        )
      }
    } else {
      shape('crown', x, y + h * 0.37, z, d * 0.86, h * 0.97, d * 0.81, '#34512a', rnd() * PI)
      for (let j = 0; j < 4; j++) {
        const a = j * 2.4,
          k = d * 0.31
        fan(
          x + Math.cos(a) * k,
          y + h * (0.38 + rnd() * 0.24),
          z + Math.sin(a) * k,
          d * 0.875,
          h * 1.16,
          a,
          col,
          low ? 2 : 3,
        )
      }
    }
  }
  function flowers(x, z, w, n = 9, c = pick(blooms)) {
    const base = ground(x, z)
    fan(x, base + w * 0.21, z, w * 1.34, w * 0.77, rnd() * PI, pick(colors), 3)
    for (let j = 0; j < n; j++) {
      const a = 2.4 * j,
        d = w * 0.45 * Math.sqrt(rnd()),
        h = w * (0.37 + rnd() * 0.52)
      const u = x + d * Math.cos(a),
        v = z + d * Math.sin(a),
        y = ground(u, v)
      const tip = [u, y + h, v],
        size = 0.052 + 0.024 * rnd()
      beam([x * 0.26 + u * 0.74, Math.min(base, y) - 0.055, z * 0.26 + v * 0.74], tip, 0.013, '#627132')
      shape('bud', ...tip, size * 1.48, size * 0.85, size * 1.33, c, a)
      shape('bud', u, y + h + size * 0.3, v, size * 0.62, size * 0.68, size * 0.54, '#905022')
      if (j % 2 === 0)
        shape(
          'bud',
          u + 0.04,
          y + h * 0.68,
          v,
          size * 0.97,
          size * 2.2,
          size * 0.41,
          pick(colors),
          a,
          simple,
          0.89,
        )
    }
  }

  // The low stone border returns behind the stair and continues up the
  // slope. Taller evergreens flank the Student Center on the CAB side.
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const z = s * (9.26 + i * 2.08)
      bush(-3.99, z, s > 0 ? 1.91 + i * 0.19 : 0.97 + rnd() * 0.47, 1.2 + rnd() * 0.35, s > 0)
    }
    for (let i = 0; i < 22; i++) {
      const z = s * (8.32 + i * 0.553)
      for (let j = 0; j < 2; j++) rock(-3.25 - rnd() * 0.36, z + rnd() * 0.42, 0.24 + rnd() * 0.3)
      if (i % 2 === 0) bush(-3.56, z, 0.32 + rnd() * 0.39)
      if (i % 3 === 1) flowers(-3.34, z, 0.37, 5)
    }
  }
  for (let j = 0; j < 12; j++) {
    const [x, z] = world(cabAxis, -8.6 + j * 1.21, -6.97)
    bush(x, z, 0.37 + rnd() * 0.38)
  }
  for (let j = 0; j < 42; j++) {
    const [x, z] = world(cabAxis, 13.62 + rnd() * 1.21, -4.38 + rnd() * 9.16)
    rock(x, z, 0.42 + rnd() * 0.37)
  }
  for (let j = 0; j < 13; j++) bush(29.72 + rnd() * 1.58, -23.51 + 0.66 * j, 0.47 + rnd() * 0.49)
  for (let j = 0; j < 14; j++) {
    const x = 30.91 + j * 1.19
    if (Math.abs(x - 38.9) > 2.34) bush(x, -8.02, 0.52 + rnd() * 0.28)
  }
  for (let i = 0; i < 26; i++) {
    const x = -3.74 - rnd() * 5.12,
      z = 22.12 + rnd() * 6.69
    bush(x, z, 0.53 + rnd() * 1.04)
    if (i % 3 === 1) flowers(x + 0.42, z, 0.41)
  }
  art.flush()

  // Shrub slope, rock lines, mixed native beds and a spiral herb bed.
  for (let j = 0; j < 3; j++) {
    const x = -3.56 - 1.35 * j
    for (let k = 0; k < 12; k++) rock(x + rnd() * 0.12, -31.54 + k * 0.85, 0.74 + rnd() * 0.49)
  }
  for (let j = 0; j < 13; j++) {
    const z = -31.09 + j * 0.68
    bush(-4.45 - rnd() * 0.33, z, 0.52 + rnd() * 0.67)
    bush(-6.32 - rnd() * 0.77, z, 0.83 + rnd() * 0.95)
    flowers(-3.01, z, 0.52 + rnd() * 0.41)
    flowers(-5.6, z, 0.43, 6)
  }
  for (let j = 0; j < 14; j++) {
    const x = -8.13 + j * 0.378
    rock(x, -29.08, 0.55 + rnd() * 0.49)
    if (j % 3 === 0) bush(x, -29.68, 0.62 + rnd() * 0.87)
    if (j % 2 === 0) flowers(x, -30.66, 0.51)
  }
  for (let j = 0; j < 27; j++) {
    const x = -6.9 + rnd() * 1.62,
      z = -39.61 + rnd() * 6.98
    if (j % 4 === 0) bush(x, z, 0.46 + rnd() * 0.63)
    flowers(x, z, 0.45, 5)
  }
  const center = [-3.49, -34.6],
    base = ground(...center)
  shape('cyl', center[0], base + 0.052, center[1], 2.46, 0.28, 2.46, '#594334')
  for (let i = 0; i < 55; i++) {
    const r = 0.185 + (1.14 * i) / 54,
      a = 11.73 * Math.sqrt(i / 54)
    const x = center[0] + r * Math.sin(a),
      z = center[1] + r * Math.cos(a)
    const y = base + 0.28 + 0.216 * (1 - i / 54)
    const len = 0.12 + Math.sqrt(i / 54) * 0.14
    shape('box', x, y - 0.199, z, len, 0.46, 0.161, pick(stone), a)
    shape('box', x, y + 0.02, z, len * 1.08, 0.075, 0.202, '#b89f7c', a)
    if (i % 3 === 0) flowers(x + 0.28 * Math.sin(a), z + 0.28 * Math.cos(a), 0.46, 5)
  }
  for (let i = 0; i < 34; i++) {
    const a = (i * TAU) / 34
    const x = center[0] + Math.sin(a) * 1.67,
      z = center[1] + Math.cos(a) * 1.67
    shape('box', x, ground(x, z) + 0.01, z, 0.24, 0.107, 0.36, '#9d8c78', a)
  }
  const label = art.sign('POLLINATOR GARDEN', '#305243', '#fff3d6', 5.5)
  const sx = -2.92,
    sz = -32.5,
    y = ground(sx, sz)
  shape('box', sx, y + 0.38, sz, 0.047, 0.9, 0.065, '#453935')
  shape('box', sx, y + 0.82, sz, 0.96, 0.24, 0.067, '#315641', 0.22)
  shape('plane', sx + 0.01, y + 0.82, sz + 0.04, 0.94, 0.175, 1, 'white', 0.22, label)
  art.flush()

  // Small foundation beds visible from the lower plaza.
  for (let k = 0; k < 28; k++) {
    const x = 111.38 + k * 0.6
    const z = 61.4 - (x - 112) * 0.174
    bush(x, z - rnd() * 0.55, 0.44 + rnd() * 0.72)
  }
  for (let i = 0; i < 23; i++) {
    const a = i * 0.206 + 0.19
    const x = 118.5 + 2.53 * Math.cos(a),
      z = 59.39 + 1.74 * Math.sin(a)
    flowers(x, z, 0.44, 5)
  }
  for (let i = 0; i < 9; i++) {
    const x = 141.27 + 0.22 * i,
      z = 70.71 + i * 0.65
    bush(x, z, 0.53)
    flowers(x + 0.31, z, 0.39, 4)
  }
  for (const [a, b, c, d, height] of plantings) {
    const count = Math.ceil(Math.hypot(c - a, d - b) / 1.31)
    for (let j = 0; j <= count; j++) {
      const f = j / count
      const [x, z] = world(legacyAxis, a + f * (c - a), b + f * (d - b))
      bush(x, z, height * (0.85 + rnd() * 0.24), 1.51 + rnd() * 0.43)
    }
  }
  art.flush()
  streetEdges(art)
  fixtures(art)
}
