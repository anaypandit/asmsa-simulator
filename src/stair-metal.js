import { perforated } from './ramp-rail.js'
import { officeRuns, stairLandings, officeDecks, stairBed } from './office-stair.js'
import { driveEnd, rockToe, rockHeight } from './office-drive.js'
import { random } from './campus.js'

// Reuse the exact tread heights from the walker. The stair remains open
// below the two flights, with a sheet of perforated steel between posts.
export function metalStairs(art, F) {
  const { box, part, face, bar } = F
  const metal = '#545760',
    edge = '#727984',
    trim = '#484a54'
  const mesh = perforated(art.simple)
  for (const [a, b, y] of officeDecks) {
    const landing = b - a > 0.308
    box(12.548, 14.207, a, b + 0.003, y - (landing ? 0.166 : 0.071), y - 0.016, metal)
    box(12.542, 14.219, a - 0.012, b, y - 0.017, y, '#8d9298')
    if (!landing) box(12.544, 14.214, a - 0.026, a + 0.026, y - 0.045, y + 0.002, edge)
  }
  function rail(points, n) {
    const [[x, z, y], [u, v, h]] = points
    const at = (t, d = 0) => [x + (u - x) * t, z + (v - z) * t, y + (h - y) * t + d]
    for (let j = 0; j <= n; j++) {
      const a = j / n
      bar(at(a, -0.067), at(a, 1.057), 0.049, trim)
      if (j === n) continue
      const b = (j + 1) / n
      face([at(a, 0.129), at(b, 0.129), at(b, 0.952), at(a, 0.952)], '#555461', mesh)
    }
    for (const d of [0.124, 0.947, 1.058])
      bar(
        at(0, d),
        at(1, d),
        d === 1.058 ? 0.049 : 0.037,
        d === 1.058 ? edge : trim,
        d === 1.058 ? 'cyl' : 'box',
      )
  }
  for (const [j, [a, b]] of officeRuns.entries()) {
    const low = stairLandings[j][2],
      high = stairLandings[j + 1][2]
    for (const u of [12.563, 14.169]) {
      for (const x of [u - 0.049, u + 0.049])
        face(
          [
            [x, a, low - 0.194],
            [x, b, high - 0.194],
            [x, b, high + 0.112],
            [x, a, low + 0.112],
          ],
          metal,
        )
      for (const y of [-0.176, 0.099]) bar([u, a, low + y], [u, b, high + y], 0.114, metal)
      rail(
        [
          [u, a, low],
          [u, b, high],
        ],
        4,
      )
    }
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
        )
    } else {
      box(12.462, 14.296, a - 0.088, b + 0.115, y - 0.29, y - 0.016, '#beb5a4')
    }
  }
  for (const [a, b, y] of stairLandings.slice(1)) {
    const z = (a + b) * 0.5
    bar([12.471, z, y - 1.012], [14.144, z, y - 0.094], 0.129, metal)
    box(12.45, 12.564, z - 0.102, z + 0.102, y - 1.128, y - 0.84, trim)
  }
  // Ramp of mixed-size stones below the metal stair. Follow the shallow
  // slope in the scan. The actual stones were not individually measured.
  const rng = random(553007)
  const palette = ['#706866', '#837875', '#625e60', '#92867d', '#706e72', '#928b8b', '#5e5551']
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
      art.simple,
      rng() * 3.142,
      i % 2 ? 'bud' : 'ball',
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
