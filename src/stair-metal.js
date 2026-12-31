import { boulder } from './nursery.js'
import { stoneFinish } from './pavement-finish.js'
import { perforated } from './ramp-rail.js'
import { officeRuns, stairLandings, officeDecks, stairBed } from './office-stair.js'
import { driveEnd, rockToe, rockHeight } from './office-drive.js'
import { random } from './campus.js'

// Reuse the exact tread heights from the walker. The stair remains open
// below the two flights, with a sheet of perforated steel between posts.
export function metalStairs(art, F) {
  const { box, part, face, bar } = F
  const metal = '#77797f',
    edge = '#a6a4a1',
    trim = '#737375'
  const mesh = perforated(art.simple, false, true)
  for (const [a, b, y] of officeDecks) {
    const landing = b - a > 0.308
    box(12.548, 14.207, a, b + 0.003, y - (landing ? 0.166 : 0.071), y - 0.016, metal)
    box(12.542, 14.219, a - 0.012, b, y - 0.017, y, '#8d9298')
    if (!landing) box(12.544, 14.214, a - 0.026, a + 0.026, y - 0.045, y + 0.002, edge)
  }
  function rail(points, n, skipEnd = false) {
    const [[x, z, y], [u, v, h]] = points
    const length = Math.hypot(u - x, v - z)
    const at = (t, d = 0) => [x + (u - x) * t, z + (v - z) * t, y + (h - y) * t + d]
    for (let j = 0; j <= n; j++) {
      const t = j / n
      if (j !== n || !skipEnd) {
        bar(at(t, -0.063), at(t, 1.086), 0.047, trim)
        bar(at(t, -0.05), at(t, 0.133), 0.058, edge)
      }
      if (j === n) continue
      // Each sheet sits inside its own angle frame, with daylight
      // between the lower angles and the stringer.
      const a = t + 0.053 / length,
        b = (j + 1) / n - 0.053 / length
      face([at(a, 0.17), at(b, 0.17), at(b, 1.009), at(a, 1.009)], '#8d8c8d', mesh)
      for (const s of [a, b]) {
        bar(at(s, 0.155), at(s, 1.022), 0.024, '#9b9997')
        for (const d of [0.179, 0.991])
          bar(at(s, d), at(s + ((s === a ? -1 : 1) * 0.045) / length, d), 0.022, trim)
      }
      for (const d of [0.164, 1.012]) bar(at(a, d), at(b, d), 0.029, '#989899')
    }
    bar(at(0, 1.081), at(1, 1.081), 0.047, edge)
  }

  function flight(a, b, low, high, u) {
    // The first riser meets a short flat end to the steel web, as
    // seen in the raised view. Carry both flanges to the deck plates.
    const mid = a + 0.162
    const end = b - 0.084
    const profile = [
      [a, low - 0.102],
      [mid, low - 0.102],
      [end, high - 0.264],
      [b, high - 0.264],
      [b, high + 0.016],
      [end, high + 0.016],
      [mid, low + 0.191],
      [a, low + 0.191],
    ]
    const L = profile.map(([v, y]) => [u - 0.055, v, y])
    const R = profile.map(([v, y]) => [u + 0.055, v, y])
    for (let j = 0; j < profile.length; j++) {
      const k = (j + 1) % profile.length
      face([L[j], R[j], R[k], L[k]], j >= 4 ? edge : metal)
    }
    for (const side of [L, R])
      for (let i = 0; i < 3; i++) face([side[i], side[i + 1], side[6 - i], side[7 - i]], metal)
    const lower = [u, mid, low + 0.185],
      upper = [u, end, high + 0.017]
    rail([lower, upper], 4)
    const topLanding = high === stairLandings.at(-1)[2]
    const inner = u < 13
    if (!topLanding || !inner) bar([u, end, high + 1.098], [u, b, high + 1.081], 0.047, edge)
    if (low > 206) {
      bar([u, a, low + 1.081], [u, mid, low + 1.266], 0.047, edge)
      bar([u, a, low + 0.149], [u, mid, low + 0.349], 0.036, trim)
    }
    // Separate rounded grab rail. Return the low end into the post
    // with a continuous bent tube rather than a bare cut end.
    const dir = u > 13 ? -1 : 1
    const x = u + dir * 0.082
    const start = low + 1.078,
      finish = high + 0.917
    const rod = (p, q, w = 0.039) => bar(p, q, w, '#a2a09b', 'cyl')
    rod([x, a + 0.058, start], [x, end, finish])
    if (topLanding) {
      rod([x, end, finish], [x, b + 0.038, finish])
      rod([x, b + 0.038, finish], [u, b + 0.038, finish - 0.048])
      rod([u, b + 0.038, finish - 0.048], [u, end, finish - 0.071])
    } else {
      const lip = officeRuns[1][0]
      rod([x, end, finish], [x, lip - 0.181, finish])
      rod([x, lip - 0.181, finish], [x, lip + 0.058, high + 1.078])
      rod([u, lip, finish - 0.024], [x, lip, finish - 0.024], 0.022)
      rod([x, lip, finish - 0.024], [x, lip, high + 1.046], 0.022)
    }
    if (low === stairLandings[0][2]) {
      const h = start
      const first = a - 0.208
      rod([x, a + 0.065, h], [x, first, h])
      let p = [x, first, h]
      for (let i = 1; i <= 8; i++) {
        const angle = (Math.PI * i) / 8
        const q = [x, first - 0.089 * Math.sin(angle), h - 0.089 * (1 - Math.cos(angle))]
        rod(p, q)
        p = q
      }
      rod(p, [x, mid, h - 0.178])
      rod([x, mid, h - 0.178], [u, mid, h - 0.178])
    }
    for (let i = 0; i <= 4; i++) {
      const t = i / 4
      const v = mid + (end - mid) * t
      const y = start + ((finish - start) * (v - a - 0.058)) / (end - a - 0.058)
      rod([u, v, y - 0.061], [x, v, y - 0.061], 0.018)
      rod([x, v, y - 0.061], [x, v, y], 0.018)
    }
  }
  for (const [j, [a, b]] of officeRuns.entries()) {
    const low = stairLandings[j][2],
      high = stairLandings[j + 1][2]
    for (const u of [12.563, 14.169]) flight(a, b, low, high, u)
  }
  for (const [j, [a, b, y]] of stairLandings.entries()) {
    const land = j > 0
    if (land) {
      box(12.481, 14.223, a, b, y - 0.232, y - 0.153, trim)
      for (const z of [a + 0.059, b - 0.065])
        box(12.463, 14.241, z - 0.047, z + 0.047, y - 0.294, y - 0.109, metal)
      rail(
        [
          [14.169, a, y],
          [14.169, b, y],
        ],
        j === 1 ? 1 : 2,
      )
      if (j === 1)
        rail(
          [
            [12.563, a, y],
            [12.563, b, y],
          ],
          1,
        )
      else
        rail(
          [
            [12.469, b, y],
            [14.169, b, y],
          ],
          2,
          true,
        )
    } else {
      box(12.462, 14.296, a - 0.088, b + 0.115, y - 0.29, y - 0.016, '#beb5a4')
    }
  }
  for (const [j, [a, b, y]] of stairLandings.entries()) {
    if (!j) continue
    if (j === 2) {
      for (const z of [a + 0.059, b - 0.065]) {
        bar([12.47, z, y - 0.508], [13.245, z, y - 0.18], 0.089, metal)
        box(12.45, 12.551, z - 0.094, z + 0.094, y - 0.574, y - 0.283, trim)
      }
      continue
    }
    const z = (a + b) * 0.5
    bar([12.471, z, y - 1.012], [14.144, z, y - 0.094], 0.129, metal)
    box(12.45, 12.564, z - 0.102, z + 0.102, y - 1.128, y - 0.84, trim)
  }
  // Ramp of mixed-size stones below the metal stair. Follow the shallow
  // slope in the scan. The actual stones were not individually measured.
  // Use two instanced stone shapes for the entire bank. Round only
  // the larger rocks that break the silhouette against the concrete.
  art.register('officeStone', boulder(362, true))
  art.register('officeChip', boulder(813, true, 0))
  const rng = random(553007)
  const palette = ['#837c77', '#9d9697', '#747173', '#aea398', '#7e8388', '#b4a9a9', '#736867']
  function within(u, v) {
    let inside = false
    for (let i = 0, j = stairBed.length - 1; i < stairBed.length; j = i++) {
      const [x, z] = stairBed[i],
        [a, b] = stairBed[j]
      if (z > v !== b > v && u < x + ((a - x) * (v - z)) / (b - z)) inside = !inside
    }
    return inside
  }
  function stone(i, u, v, y, w) {
    part(
      u,
      v,
      y,
      w * (0.72 + 0.351 * rng()),
      w,
      w * (0.53 + 0.518 * rng()),
      palette[Math.floor(rng() * palette.length)],
      stoneFinish,
      rng() * 3.142,
      i % 2 && w > 0.312 ? 'officeStone' : 'officeChip',
      rng() * 1.66,
      rng() * 1.11,
    )
  }
  for (let i = 0; i < 1373; i++) {
    const u = 12.434 + rng() * 3.294,
      v = -5.645 + 10.426 * rng()
    if (!within(u, v) || (u < 14.26 && v < -4.975)) continue
    const w = 0.167 + 0.246 * rng()
    stone(i, u, v, F.grade(u, v) + w * 0.054, w)
  }
  for (let i = 0; i < 920; i++) {
    const u = driveEnd + 0.084 + rng() * 8.671,
      v = 4.14 + 3.215 * rng()
    if (v > rockToe(u) - 0.096 || within(u, v)) continue
    const w = 0.149 + 0.223 * rng()
    stone(i, u, v, rockHeight(u, v) + w * 0.068, w)
  }
  for (let j = 0; j < 25; j++) {
    const toe = (f) => {
      const u = driveEnd + ((14.6 - driveEnd) * f) / 25
      const v = rockToe(u)
      return [u, v, rockHeight(u, v) + 0.066]
    }
    bar(toe(j), toe(j + 1), 0.14, '#aba699')
  }
  for (let i = 1; i < stairBed.length; i++) {
    const [a, b] = stairBed[i - 1],
      [c, d] = stairBed[i]
    const n = Math.ceil(Math.hypot(c - a, d - b) / 0.535)
    const p = (t) => {
      const u = a + (c - a) * t,
        v = b + (d - b) * t
      return [u, v, F.grade(u, v) + 0.07]
    }
    if (i >= 2) for (let j = 0; j < n; j++) bar(p(j / n), p((j + 1) / n), 0.164, '#bcb7ad')
  }
}
