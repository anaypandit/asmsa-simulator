import { academicLawn } from './academic-lawn.js'
import { junction } from './whittington.js'
import { seligBeds } from './alumni.js'
import { northSlope } from './parking.js'
import { bluffs, bankZ, sectionAt } from './bluff.js'
import { northWalk } from './north-walk.js'
import { cicSign } from './landings.js'
import { plazaPlanters, stairPoint, curveOut, curveIn, plazaPoint, bayCuts } from './cic-plaza.js'
import { gardenWalls } from './garden-walls.js'
import { plantings } from './frontage.js'
import { foliage } from './foliage.js'
import { random, surface as ground, world, PI, TAU } from './campus.js'
import { academicAxis, cicAxis, cabAxis, legacyAxis, pineAxis, seligAxis } from './layout.js'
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
  function bush(x, z, h, d = h * 1.25, tall = false, y = ground(x, z)) {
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
    const [x, z] = world(cabAxis, -10.453 + j * 1.271, -7.736)
    bush(x, z, 0.199 + rnd() * 0.224)
  }
  for (let j = 0; j < 13; j++) bush(29.72 + rnd() * 1.58, -23.51 + 0.66 * j, 0.47 + rnd() * 0.49)
  for (let j = 0; j < 14; j++) {
    const x = 30.91 + j * 1.19
    // Use the wider bed beside the return. The strip between the
    // entrance wall and the front paving is too narrow for shrubs.
    if (Math.abs(x - 38.9) > 2.34)
      bush(29.32 + (j % 2) * 0.327, -14.35 + 0.443 * j, 0.38 + rnd() * 0.21, 0.58)
  }
  for (let i = 0; i < 26; i++) {
    const x = -3.74 - rnd() * 5.12,
      z = 22.12 + rnd() * 6.69
    bush(x, z, 0.53 + rnd() * 1.04)
    if (i % 3 === 1) flowers(x + 0.42, z, 0.41)
  }
  art.flush()

  gardenWalls(art)
  northWalk(art)
  // Shrub slope, rock lines, mixed native beds and a spiral herb bed.
  // A broad line of boulders holds the foot of the shrub bed. At the
  // higher levels the stone courses become smaller and more irregular.
  function tuft(x, z, height) {
    const y = ground(x, z)
    for (let k = 0; k < (low ? 7 : 13); k++) {
      const a = k * 2.4 + rnd() * 0.3,
        s = Math.sin(a),
        c = Math.cos(a)
      const d = height * (0.18 + rnd() * 0.48)
      const h = height * (0.56 + 0.54 * rnd())
      const tip = [x + s * d, y + h * 0.76, z + c * d]
      const bend = [x + s * d * 0.6, y + h * 0.91, z + c * d * 0.6]
      const across = (pt, w) => [pt[0] + w * c, pt[1], pt[2] - w * s]
      const base = [x + s * d * 0.29, y - 0.07, z + c * d * 0.29]
      const tint = pick(['#567638', '#90a34a', '#5b7f42', '#6f8d36', '#315a27'])
      art.poly([across(base, 0.033), across(base, -0.033), across(bend, -0.024), across(bend, 0.024)], tint)
      art.poly([across(bend, 0.024), across(bend, -0.024), tip], tint)
    }
  }
  for (let k = 0; k < 11; k++) {
    const z = -29.48 + k * 0.79,
      x = -3.23 - 0.09 * rnd() - 0.14 * Math.max(0, -z - 27)
    rock(x, z, 0.94 + rnd() * 0.27)
    tuft(x - 0.4, z + 0.13, 0.62 + rnd() * 0.31)
    if (k % 2 === 1) flowers(x - 0.51, z - 0.12, 0.66, 8, '#f6e7ce')
  }
  for (let j = 0; j < 3; j++) {
    const x = -4.97 - j * 1.27
    for (let i = 0; i < 22; i++) {
      const z = -30.03 + i * 0.4
      rock(x + rnd() * 0.17, z, 0.35 + rnd() * 0.31)
      if (i % 3 === 1) tuft(x - 0.31, z, 0.47 + rnd() * 0.36)
      if (i % 4 === 1) flowers(x - 0.24, z, 0.61, 7)
    }
  }
  for (let j = 0; j < 7; j++) {
    const z = -29.38 + j * 1.27
    bush(-5.81 - rnd() * 0.46, z, 0.68 + rnd() * 0.51)
    if (j % 2 === 0) bush(-8.54 + rnd() * 0.38, z, 1.28 + rnd() * 0.69)
    bush(-4.23, z, 0.46 + rnd() * 0.23)
    flowers(-4.58, z + 0.28, 0.59)
  }
  for (let j = 0; j < 8; j++) {
    const x = -7.74 + j * 0.64
    rock(x, -29.83, 0.77 + rnd() * 0.39)
    if (j % 3 === 0) bush(x, -30.31, 0.61 + rnd() * 0.64)
    if (j % 2 === 0) flowers(x, -30.92, 0.59)
  }
  // Low planting pockets along the wall behind the herb spiral.
  for (let j = 0; j < 39; j++) {
    const z = -39.51 + j * 0.209,
      x = -6.72 + 0.73 * rnd()
    rock(-5.79 + 0.34 * Math.sin(z * 1.2), z, 0.24 + 0.18 * rnd())
    if (j % 5 === 1) bush(x, z, 0.58 + rnd() * 0.47)
    else if (j % 2 === 0) tuft(x + 0.23, z, 0.38 + 0.38 * rnd())
    else flowers(x, z, 0.55, 6)
  }
  const center = [-3.49, -34.6],
    base = ground(...center)
  // Follow the actual curvature with the ends of the blocks. The
  // spiral loses one course at a time from its centre to its open end.
  const bricks = ['#b3946e', '#c1a887', '#8e8168', '#a7967a']
  const twist = 11.82
  function polar(angle, r, y) {
    return [center[0] + r * Math.sin(angle), base + y, center[1] + r * Math.cos(angle)]
  }
  function segment(a) {
    const r = 0.211 + a / twist
    return [a + 1.58, r, 0.091 + 0.27 * (1 - a / 12.58) ** 2]
  }
  function soil(a, inner) {
    const [t, r, y] = segment(a)
    const d = inner ? Math.max(0, r - 0.48) : r - 0.05
    return polar(t, d, inner ? y + 0.031 : y)
  }
  const count = 9 * 34
  for (let i = 0; i < count; i++) {
    const a = (i * 12.58) / count,
      b = ((i + 1) * 12.58) / count
    const A = soil(a, 0),
      B = soil(b, 0)
    art.poly([A, B, soil(b, 1), soil(a, 1)], '#554337')
    art.poly([A, B, [B[0], base - 0.094, B[2]], [A[0], base - 0.094, A[2]]], '#513d2b')
  }
  for (let j = 0; j < 5; j++) {
    let a = j % 2 ? 0.31 : 0,
      i = 0
    while (a < 12.52) {
      const [angle, r, y] = segment(a)
      if (j * 0.096 > y + 0.052) break
      const b = Math.min(12.66, a + 0.212 / Math.hypot(r + 0.008 / r, 1 / twist))
      const [u, d] = segment(b)
      const [x, , z] = polar(angle, r, 0),
        [X, , Z] = polar(u, d, 0)
      const direction = Math.atan2(z - Z, X - x)
      shape(
        'box',
        (x + X) / 2,
        base + 0.022 + j * 0.097,
        (z + Z) / 2,
        Math.hypot(x - X, z - Z) - 0.006,
        0.095,
        0.161,
        pick(bricks),
        direction,
        simple,
        0,
        0.011 * rnd(),
      )
      if (j === 0) {
        const [fx, , fz] = polar(angle, Math.max(0, r - 0.28), 0)
        if (i % 4 === 2) tuft(fx, fz, 0.38 + 0.5 * y)
        if (i % 5 === 1) flowers(fx, fz, 0.63 + y * 0.4, 7)
        if (i % 4 === 0) fan(fx, base + y + 0.072, fz, 0.3, 0.33, angle, pick(colors), 3)
      }
      a = b
      i++
    }
  }
  // Low water dish next to the spiral.
  shape('cyl', -4.13, base + 0.097, -35.92, 0.72, 0.201, 0.72, '#726154')
  shape('cyl', -4.13, base + 0.201, -35.92, 0.65, 0.015, 0.65, '#496468', 0, art.glass)
  for (let i = 0; i < 34; i++) {
    const a = (i * TAU) / 34
    const x = center[0] + Math.sin(a) * 1.67,
      z = center[1] + Math.cos(a) * 1.67
    if (z < -35.59 && x < -3.56) continue
    shape('box', x, ground(x, z) - 0.003, z, 0.221, 0.098, 0.342, pick(bricks), a + 0.044 * rnd())
  }
  const label = art.sign('POLLINATOR GARDEN', '#305243', '#fff3d6', 5.5)
  const sx = -2.92,
    sz = -32.5,
    y = ground(sx, sz)
  shape('box', sx, y + 0.38, sz, 0.047, 0.9, 0.065, '#453935')
  shape('box', sx, y + 0.82, sz, 0.96, 0.24, 0.067, '#315641', 0.22)
  shape('plane', sx + 0.01, y + 0.82, sz + 0.04, 0.94, 0.175, 1, 'white', 0.22, label)
  art.flush()

  // The terrace under these plants shares the ground material with the lawn.
  // Dense low hedge and a line of separated shrubs beside the east wall.
  for (let i = 0; i < 14; i++) {
    const [x, z] = world(academicAxis, 18.57 + i * 0.401, 10.75 + rnd() * 0.58)
    bush(x, z, 0.71 + rnd() * 0.48, 1.18)
  }
  for (let i = 0; i < 7; i++) {
    const [x, z] = world(academicAxis, 25.78, 7.59 - i * 0.946)
    bush(x, z, 0.39 + rnd() * 0.44, 0.64 + rnd() * 0.29)
  }
  for (let i = 0; i < 8; i++) {
    const [x, z] = world(academicAxis, 19.7 + i * 0.439, 12.44 + rnd() * 0.26)
    bush(x, z, 0.46 + rnd() * 0.29, 0.924)
  }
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
  for (const i of [-3.816, -3.058, -2.29, -1.41, -0.719, 0.408]) {
    const [x, z] = world(cicSign, i, 0.76)
    bush(x, z, 0.28 + rnd() * 0.13, 0.455)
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
  // Foundation beds along the two wings in the upper court. The paving
  // slopes down toward the lounge, independently of the eave line.
  for (const side of [-1, 1]) {
    for (let j = 0; j < 32; j++) {
      const x = -79.68 + 1.17 * j
      const z = side * Math.max((x < -51.8 ? 12.56 : 11.17) - 0.22 * rnd(), 3.82 - 0.116 * x)
      bush(x, z, 0.47 + rnd() * 0.42, 1.02 + rnd() * 0.48)
      if (j % 3 === 2) tuft(x - 0.44, z - side * 0.56, 0.4 + rnd() * 0.32)
    }
    bush(-80.862, 13.877 * side, 1.508, 1.12, true)
    for (let j = 0; j < 11; j++)
      tuft(-81.631 + rnd() * 0.792, (14.279 + j * 0.442) * side, 0.38 + rnd() * 0.31)
  }
  art.flush()
  // Small mixed bed at the recessed bay. Plant species and treatment
  // are uncertain. The scan only records an irregular low cluster.
  for (let i = 0; i < 5; i++) {
    const [x, z] = world(pineAxis, 9.944 + i * 0.564, 8.411 + rnd() * 0.654)
    bush(x, z, 0.978 + rnd() * 0.762, 1.158)
  }
  // Foundations beside the southwest light well and the rock apron
  // between the Pine Terrace parking wall and the upper verge.
  for (let j = 0; j < 7; j++)
    bush(...world(cicAxis, -42.29, -30.396 + 0.697 * j), 1.47 + rnd() * 0.57, 1.806)
  for (let j = 0; j < 14; j++) bush(...world(cicAxis, -39.248 + 0.61 * j, -24.606), 0.57 - 0.019 * j, 0.632)
  for (let j = 0; j < 4; j++) bush(...world(cicAxis, -46.112 + 0.631 * j, -33.018), 0.684, 0.932)
  const fill = ['#87807c', '#756e63', '#928777', '#615a54', '#a09a8c', '#726459']
  for (let j = 0; j < 43; j++)
    for (let k = 0; k < 8; k++) {
      const [x, z] = world(cicAxis, -55.617 - k * 0.737 + rnd() * 0.439, -4.819 + j * 0.754 + rnd() * 0.59)
      const w = 0.478 + rnd() * 0.434
      shape(
        'bud',
        x,
        ground(x, z) + w * 0.116,
        z,
        w * 1.277,
        w * 0.87,
        w * 1.024,
        pick(fill),
        rnd() * PI,
        simple,
        rnd() * 0.694,
        rnd() * 0.736,
      )
    }
  // Irregular pockets where turf and brush reach the brow of the cut.
  for (const line of bluffs) {
    const limit = line === bluffs[0] ? 48 : 9
    for (let i = 0; i < limit; i++) {
      const x = line[0][0] + rnd() * (line.at(-1)[0] - line[0][0])
      const row = sectionAt(line, x)
      const z = bankZ(row, row[7]) + 0.352 + rnd() * 0.849
      bush(x, z, 0.34 + rnd() * 0.616, 0.72 + rnd() * 0.825)
      if (i % 2) tuft(x + 0.29, z - 0.212, 0.51)
    }
  }
  // The stone bank runs alongside Alumni Lane below the loading court.
  // Set the lower and upper limits separately at each station.
  const grey = ['#8a867f', '#b8b2a7', '#8b847b', '#c5beb0', '#a69f8f', '#716d68']
  for (let i = 1; i < northSlope.length; i++) {
    const [a, l, h] = northSlope[i - 1],
      [b, m, n] = northSlope[i]
    const nx = Math.ceil((b - a) / 0.676)
    for (let k = 0; k < nx; k++) {
      const t = (k + 0.22 + 0.53 * rnd()) / nx
      const x = a + (b - a) * t
      const lo = l + (m - l) * t,
        hi = h + (n - h) * t
      const nz = Math.ceil((hi - lo) / 0.611)
      for (let j = 0; j < nz; j++) {
        const z = lo + 0.318 + ((hi - lo - 0.67) * (j + 0.14 + rnd() * 0.72)) / nz
        const w = 0.429 + rnd() * 0.443
        shape(
          'bud',
          x + 0.23 * rnd() - 0.115,
          ground(x, z) + 0.079,
          z,
          w * 1.337,
          w * 0.789,
          w,
          pick(grey),
          rnd() * PI,
          simple,
          rnd() * 0.562,
          rnd() * 0.765,
        )
      }
    }
  }
  for (const [a, b, v] of seligBeds) {
    for (let u = a + 0.412; u < b - 0.164; u += 0.797) {
      const [x, z] = world(seligAxis, u, v + 0.742 + rnd() * 0.137)
      const top = a < 0 ? 207.521 : 206.004
      const height = Math.min(1.795, Math.max(0.461, top - 206 - ground(x, z))) + 0.194 * rnd()
      bush(x, z, height, 1.294 + 0.219 * rnd())
    }
  }
  streetEdges(art)
  junction(art, bush)
  // Two sloped planting pockets between the stepped recesses at the CIC.
  for (const i of [0, 2]) {
    for (const [u, v] of [
      [0.201, 0.264],
      [0.157, 0.723],
      [0.481, 0.518],
      [0.741, 0.262],
      [0.806, 0.739],
    ]) {
      const a = bayCuts[i] + (bayCuts[i + 1] - bayCuts[i]) * v
      const [x, z] = plazaPoint(curveIn + (curveOut(a) - 0.197 - curveIn) * u, a)
      bush(x, z, 0.325 + 0.167 * rnd(), 0.428 + 0.255 * rnd(), false, -12.076 - 1.086 * u)
    }
  }
  for (const [inner, back, front, start, end] of plazaPlanters) {
    for (let j = 0; j < 5; j++) {
      const f = 0.2 + j * 0.153
      const v = (inner + back + (front - back) * f) * 0.5
      const [x, z] = stairPoint(start + (end - start) * f, v)
      const y = -12.126,
        d = 0.28 + 0.31 * f
      bush(x, z, 0.35, d, false, y)
      for (let k = 0; k < 5; k++) {
        const angle = rnd() * TAU,
          r = d * 0.39 * rnd()
        const a = x + Math.cos(angle) * r,
          b = z + Math.sin(angle) * r
        const t = y + 0.315 + 0.128 * rnd()
        beam([a, y, b], [a, t, b], 0.013, '#426127')
        shape('bud', a, t, b, 0.092, 0.083, 0.11, k % 2 ? '#ac3540' : '#d85849', angle)
      }
    }
  }
  academicLawn(art, bush, rnd, fan)
  fixtures(art)
}
