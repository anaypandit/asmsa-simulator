import { courtLandscape } from './court-landscape.js'
import { academicLawn } from './academic-lawn.js'
import { junction } from './whittington.js'
import { nativeGarden } from './native-garden.js'
import { nursery } from './nursery.js'
import { northSlope } from './parking.js'
import { bluffs, bankZ, sectionAt } from './bluff.js'
import { northWalk } from './north-walk.js'
import { cicSign } from './landings.js'
import { officeBed } from './cic-lobby.js'
import { diagonalShrubs } from './cic-diagonal.js'
import {
  plazaPlanters,
  wallShrubs,
  signRim,
  signEdge,
  signSoil,
  stairPoint,
  curveOut,
  curveIn,
  plazaPoint,
  bayCuts,
} from './cic-plaza.js'
import { gardenWalls } from './garden-walls.js'
import { plantings } from './frontage.js'
import { foliage } from './foliage.js'
import { random, surface as ground, world, PI, TAU } from './campus.js'
import { academicAxis, cicAxis, cabAxis, legacyAxis, pineAxis } from './layout.js'
import { fixtures } from './fixtures.js'
import { streetEdges } from './edges.js'
import { officeStones } from './grounds.js'
import { boulderFinish } from './pavement-finish.js'

// The photographs identify the garden types and their general locations.
// The individual rocks, plants and seasonal flowers here are illustrations.
export function garden(art, low) {
  const { shape, beam, simple } = art
  const fan = foliage(art, low)
  const plants = nursery(art, low)
  const rnd = random(3057),
    pick = (a) => a[Math.floor(rnd() * a.length)]
  const stone = ['#857363', '#9c866f', '#a7a292', '#b0997e', '#74665b', '#998470']
  const blooms = ['#fec642', '#f28e2c', '#e76f5b', '#fcde79', '#ebd2ec', '#ac78c9', '#d682a5', '#fbf3d5']
  function rock(x, z, w, y = ground(x, z)) {
    plants.stone(x, z, w, w * (0.6 + rnd() * 0.25), w * 0.87, pick(stone), rnd() * PI, y)
  }
  function bush(x, z, h, d = h * 1.25, tall = false, y = ground(x, z)) {
    plants.shrub(x, z, h, d, y, tall)
  }
  function flowers(x, z, w, n = 9, c = pick(blooms)) {
    plants.wild(x, z, w, w * 0.933, c, n, false, ground(x, z), 0.084)
  }
  function courtBush(x, z, h, d = h * 1.25, tall = false) {
    plants.courtShrub(x, z, h, d, ground(x, z), tall)
  }
  // The low stone border returns behind the stair and continues up the
  // slope. Taller evergreens flank the Student Center on the CAB side.
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const z = s * (9.26 + i * 2.08)
      courtBush(-3.99, z, s > 0 ? 1.91 + i * 0.19 : 0.97 + rnd() * 0.47, 1.2 + rnd() * 0.35, s > 0)
    }
    for (let i = 0; i < 22; i++) {
      const z = s * (8.32 + i * 0.553)
      for (let j = 0; j < 2; j++) rock(-3.25 - rnd() * 0.36, z + rnd() * 0.42, 0.24 + rnd() * 0.3)
      if (i % 2 === 0) courtBush(-3.56, z, 0.32 + rnd() * 0.39)
      if (i % 3 === 1) flowers(-3.34, z, 0.37, 5)
    }
  }
  // Four irregular clusters in the photographs, separated by the
  // screen grilles and stones. The raised end opens onto a paved apron.
  for (const [u, v, height] of [
    [2.13, -7.96, 0.628],
    [-0.425, -8.02, 0.674],
    [-3.845, -7.944, 0.549],
    [-6.27, -8.01, 0.502],
  ]) {
    for (const [du, dv, h] of [
      [0.264, 0.155, 0.69],
      [-0.237, -0.116, 0.81],
      [0, 0, 1],
    ]) {
      const [x, z] = world(cabAxis, u + du, v + dv)
      courtBush(x, z, height * h, 0.35 + 0.188 * rnd())
    }
  }
  // The boulder next to the stair has broad, irregular planes. Sink
  // the base of each stone below the mulch, with a worn, flatter top.
  const rng = random(948),
    chip = random(709)
  for (const [i, b] of officeStones.entries()) {
    const y = ground(b.x, b.z)
    const color = i === 0 ? '#686565' : i === 1 ? '#817975' : stone[i % stone.length]
    // Split shared edges only once. Keep the broad fracture planes,
    // with smaller, uneven chips around the shoulders of the larger stones.
    const flakes = new Map()
    function edge(a, c) {
      if (flakes.get(a)?.has(c)) return flakes.get(a).get(c)
      if (flakes.get(c)?.has(a)) return flakes.get(c).get(a)
      if (!flakes.has(a)) flakes.set(a, new Map())
      const t = 0.26 + 0.47 * chip(),
        d = Math.min(0.034, 0.106 * Math.hypot(...c.map((v, k) => v - a[k])))
      const m = c.map((v, k) => a[k] + t * (v - a[k]) + d * (2 * chip() - 1))
      flakes.get(a).set(c, m)
      return m
    }
    function face(a, c, d, depth = i || low ? 1 : 2) {
      if (!depth) return art.poly([a, c, d], color, boulderFinish)
      const p = edge(a, c),
        q = edge(c, d),
        r = edge(d, a)
      face(a, p, r, depth - 1)
      face(p, c, q, depth - 1)
      face(r, q, d, depth - 1)
      face(p, q, r, depth - 1)
    }

    const outline = Array.from({ length: 14 }, (_, j) => {
      const theta = ((j + 0.46 * rng()) * TAU) / 14
      const u = Math.cos(theta),
        v = Math.sin(theta)
      const square = (Math.abs(u) ** 4 + Math.abs(v) ** 4) ** -0.25
      return [u, v, square * (0.865 + 0.151 * rng())]
    })
    let below
    for (const [radius, level] of [
      [0.84, -0.19],
      [1, 0.12],
      [0.98, 0.41],
      [0.94, 0.72],
      [0.825, 0.84],
      [0.64, 0.92],
    ]) {
      const ring = outline.map(([u, v, s]) => {
        const r = radius * s * (0.46 + 0.078 * rng())
        const [x, z] = world(b, b.w * u * r, b.d * v * r)
        return [x, y + b.h * (level + 0.084 * (rng() - 0.5) + 0.074 * u), z]
      })
      if (below) {
        for (const [j, point] of below.entries()) {
          const k = (j + 1) % ring.length
          face(point, ring[j], ring[k])
          face(point, ring[k], below[k])
        }
      }
      below = ring
    }
    const top = [b.x, y + b.h * 0.93, b.z]
    for (const [j, point] of below.entries()) face(point, top, below[(j + 1) % below.length])
  }
  for (const [u, v, r] of [
    [11.86, -6.47, 0.21],
    [11.31, -6.13, 0.18],
    [10.84, -6.64, 0.235],
    [9.59, -5.33, 0.32],
    [8.28, -5.15, 0.26],
  ]) {
    const [x, z] = world(cabAxis, u, v)
    fan(x, ground(x, z) + r * 0.17, z, r * 1.42, r, rng() * PI, '#708c35', 5)
  }
  for (let j = 0; j < 13; j++) courtBush(29.72 + rnd() * 1.58, -23.51 + 0.66 * j, 0.47 + rnd() * 0.49)
  for (let j = 0; j < 14; j++) {
    const x = 30.91 + j * 1.19
    // Use the wider bed beside the return. The strip between the
    // entrance wall and the front paving is too narrow for shrubs.
    if (Math.abs(x - 38.9) > 2.34)
      // Keep the short side approach to the covered landing clear.
      courtBush(
        j < 5 ? 27.014 + 0.507 * j : 29.32 + (j % 2) * 0.327,
        j < 5 ? -16.578 + 0.25 * j : -14.35 + 0.443 * j,
        0.38 + rnd() * 0.21,
        0.58,
      )
  }
  for (let i = 0; i < 26; i++) {
    const x = -3.74 - rnd() * 5.12,
      z = 22.12 + rnd() * 6.69
    courtBush(x, z, 0.53 + rnd() * 1.04)
    if (i % 3 === 1) flowers(x + 0.42, z, 0.41)
  }
  // Mixed planting on the exposed bank behind the flag wall.
  // Keep the bases and the full width of the concrete walk clear.
  const bed = random(6308)
  for (const [x, z, w] of [
    [-3.36, 21.691, 0.549],
    [-3.247, 22.37, 0.807],
    [-3.396, 23.51, 0.616],
    [-2.948, 25.926, 0.582],
    [-3.38, 26.238, 0.871],
    [-3.385, 28.896, 0.923],
    [-3.05, 29.041, 0.479],
    [-3.467, 32.375, 0.532],
  ]) {
    plants.stone(
      x,
      z,
      w,
      w * 0.738,
      w * 0.82,
      stone[Math.floor(bed() * stone.length)],
      bed() * PI,
      ground(x, z) - w * 0.113,
    )
  }
  for (const [x, z, h] of [
    [-2.808, 21.81, 0.52],
    [-3.085, 24.879, 0.576],
    [-2.864, 27.37, 0.447],
    [-3.274, 30.126, 0.646],
    [-3.665, 31.911, 0.504],
    [-3.691, 33.186, 0.47],
  ]) {
    courtBush(x, z, h, 1.26 * h)
    for (let j = 0; j < 3; j++) {
      const u = x + 0.154 + bed() * 0.076,
        v = z + 0.458 * (bed() - 0.5)
      plants.wild(
        u,
        v,
        h * 0.912,
        h * 0.75,
        j === 1 ? '#efbabb' : '#dc7892',
        low ? 3 : 8,
        false,
        ground(u, v),
        0.084,
      )
    }
  }
  for (let j = 0; j < (low ? 21 : 47); j++) {
    const z = 21.31 + 12.046 * bed(),
      x = -2.51 - (z > 30 ? 0.493 : 0) - 0.654 * bed()
    plants.blades(x, z, 0.116 + bed() * 0.171, 0.143 + bed() * 0.261)
  }
  art.flush()

  gardenWalls(art)
  northWalk(art)
  nativeGarden(art, plants, low)
  const tuft = plants.blades

  // The terrace under these plants shares the ground material with the lawn.
  // Low planting below the Academic Building letters. Preserve the
  // random sequence for the shrubs in the rest of the garden.
  for (let i = 0; i < 14; i++) {
    const [x, z] = world(academicAxis, 18.57 + i * 0.401, 10.75 + rnd() * 0.58)
    courtBush(x, z, 0.676 + rnd() * 0.409, 1.28)
  }
  for (let i = 0; i < 7; i++) {
    const [x, z] = world(academicAxis, 25.78, 7.59 - i * 0.946)
    courtBush(x, z, 0.091 + rnd() * 0.125, 0.815 + rnd() * 0.384)
  }
  for (let i = 0; i < 8; i++) {
    const [x, z] = world(academicAxis, 19.7 + i * 0.439, 12.44 + rnd() * 0.26)
    courtBush(x, z, 0.345 + rnd() * 0.28, 1.044)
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
  for (const i of wallShrubs) {
    const [x, z] = world(cicSign, i, 0.76)
    bush(x, z, 0.28 + rnd() * 0.13, 0.455)
  }
  for (let j = 0; j < 6; j++) {
    const u = 13.897 + j * 0.266
    const [x, z] = world(cicAxis, u, j % 2 ? signRim(u) + 0.405 : signEdge(u) - 0.551)
    bush(x, z, 0.273 + (j % 3) * 0.074, 0.538, false, signSoil(u) - 206 - 0.024)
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
  courtLandscape(art, low, bush, tuft)
  // Foundation beds along the two wings in the upper court. The paving
  // slopes down toward the lounge, independently of the eave line.
  for (const side of [-1, 1]) {
    for (let j = 0; j < 32; j++) {
      const x = -79.68 + 1.17 * j
      const z = side * Math.max((x < -51.8 ? 12.966 : 11.504) - 0.29 * rnd(), 3.82 - 0.116 * x)
      bush(x, z, 0.35 + rnd() * 0.37, 0.81 + rnd() * 0.48)
      if (j % 3 === 2) tuft(x - 0.44, z - side * 0.56, 0.4 + rnd() * 0.32)
    }
    bush(-80.862, 13.877 * side, 1.508, 1.12, true)
    for (let j = 0; j < 11; j++)
      tuft(-81.591 + rnd() * 0.825, (14.279 + j * 0.442) * side, 0.38 + rnd() * 0.31)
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
      plants.courtShrub(x, z, 0.352 + 0.165 * rnd(), 0.612 + 0.274 * rnd(), -12.076 - 1.086 * u)
    }
  }
  for (const [inner, back, front, start, end] of plazaPlanters) {
    for (let j = 0; j < 5; j++) {
      const f = 0.2 + j * 0.153
      const v = (inner + back + (front - back) * f) * 0.5
      const [x, z] = stairPoint(start + (end - start) * f, v)
      const y = -12.126,
        d = 0.28 + 0.31 * f
      plants.courtShrub(x, z, 0.35, d, y)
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
  academicLawn(art, plants.courtShrub, rnd, fan)
  // The dusk photo resolves a line of shrubs beneath the office lights.
  // Individual crowns and spacing in the shade of the canopy are estimates.
  for (const [u, h] of [
    [-3.794, 0.801],
    [-2.681, 0.542],
    [-1.572, 0.655],
    [-0.625, 0.388],
    [1.839, 0.516],
    [3.914, 0.488],
    [5.152, 0.495],
    [6.258, 0.634],
    [8.849, 0.356],
    [10.191, 0.587],
    [11.883, 0.862],
  ])
    bush(
      ...world(cicAxis, u, officeBed.front + 0.703),
      h,
      0.472 + h * 0.351,
      false,
      officeBed.top - 206.068,
    )
  // The view through the corner glass shows foliage and exposed soil.
  // Approximate low groups set back behind the stone cap.
  for (const [u, v, h, w] of [
    [17.54, -9.672, 0.236, 0.394],
    [17.791, -10.014, 0.349, 0.732],
    [18.498, -9.84, 0.443, 0.614],
    [18.869, -9.487, 0.354, 0.587],
    [19.238, -9.59, 0.311, 0.419],
    [19.728, -9.114, 0.247, 0.359],
  ])
    bush(...world(cicAxis, u, v), h, w, false, 195.003 - 206)
  diagonalShrubs(bush)
  fixtures(art)
}
