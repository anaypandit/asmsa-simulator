import { groves } from './branches-data.js'
import { ground } from './elevation.js'

// Keep trunk, twig clusters and canopy extents together. Heights in the
// generated file are absolute in the game's reference frame. A leaning
// crown need not be concentric with the collision boundary of its trunk.
export function individualTree(name) {
  const [x, z, packed] = groves[name]
  const clumps = []
  let peak = -Infinity,
    low = Infinity,
    sx = 0,
    sz = 0,
    spread = 0
  for (let i = 0; i < packed.length; i += 4) {
    const u = packed[i] / 100,
      v = packed[i + 1] / 100
    const y = packed[i + 2] / 100,
      r = packed[i + 3] / 100
    peak = Math.max(peak, y + 0.76 * r)
    low = Math.min(low, y - 0.76 * r)
    clumps.push([u, y, v, r])
    sx += u
    sz += v
  }
  const cx = sx / clumps.length,
    cz = sz / clumps.length
  for (const [a, , b, r] of clumps) spread += (a - cx) ** 2 + (b - cz) ** 2 + r * r * 0.6
  const radius = 1.43 * Math.sqrt(spread / clumps.length)
  return [x, z, peak - ground(x, z), radius, { name, cx, cz, low, peak, clumps }]
}

// The spacing of return clusters guides the shape of the boughs.
// Use a tapered branching tree between the estimated stem and the crown.
// Work from the hanging ends inward, joining nearby clumps into forks.
export function branches(art, tree, palette, bark, fan, rng, low) {
  const [x, z, h, , crown] = tree
  const { beam } = art
  const foot = ground(x, z)
  const lawn = crown.name.startsWith('court')
  const small = crown.name === 'plazaBed'
  // The reddish tree opposite the clock has a notably open crown in
  // the September photo. Keep the surveyed branch ends but break up
  // the foliage there into small sprays joined by thin rising twigs.
  const byOffice = crown.name === 'court4'
  const fine = crown.name === 'court1' || byOffice || crown.name === 'court3'
  const shaft = Math.min(
    lawn ? 0.201 : crown.name === 'pineCorner' ? 0.68 : 0.49,
    h * (lawn ? 0.026 : 0.034),
  )
  const fork = [x, foot + Math.min((crown.low - foot) * 0.71, h * (small ? 0.13 : 0.217)), z]
  const line = (a, b, w) => beam(a, b, w, bark, 'trunk')
  beam([x, foot - 0.25, z], fork, shaft * (byOffice ? 1.446 : 1.126), bark, 'stem')
  for (let i = 0; i < 5; i++) {
    const a = i * 1.257 + rng() * 0.14
    line(
      [x + Math.cos(a) * shaft * 0.87, foot - 0.189, z + Math.sin(a) * shaft * 0.87],
      [x, foot + 0.64, z],
      shaft * 0.52,
    )
  }
  const tips = []
  for (const [u, y, v, r] of crown.clumps) {
    const rank = (y - crown.low) / (crown.peak - crown.low)
    const tint = palette[Math.max(0, Math.min(3, Math.floor(rank * 3.13 + 0.26 + rng() * 0.71)))]
    const a = rng() * 6.283
    const end = [u, y, v]
    tips.push({ point: end, weight: 1 })
    if (fine) {
      const n = low ? 4 : 7
      for (let i = 0; i < n; i++) {
        const angle = a + i * 2.4
        const reach = r * (0.41 + 0.75 * rng())
        const up = r * ((byOffice ? -0.181 : 0.156) + 0.902 * rng())
        const tip = [u + Math.cos(angle) * reach, y + up, v + Math.sin(angle) * reach]
        const elbow = [0.42 * u + 0.58 * tip[0], y + 0.391 * up, 0.53 * v + 0.47 * tip[2]]
        line(end, elbow, 0.014)
        line(elbow, tip, 0.009)
        const size = (0.385 + 0.446 * rng()) * (low ? 1.28 : 1)
        fan(...tip, size, size * 0.84, angle, tint, low ? 2 : 3)
        if (!low) fan(...elbow, size * 0.643, size * 0.591, angle + 0.72, tint, 2)
      }
      continue
    }
    const reach = lawn ? 2.42 : 2.64
    fan(u, y, v, reach * r, 2.06 * r, a, tint, low ? 2 : 3)
    if (!low) {
      for (let j = 0; j < 2; j++) {
        const b = a + 3.14 * j
        const leaf = [u + Math.sin(b) * r * 0.6, y + r * (rng() * 0.61 - 0.22), v + Math.cos(b) * r * 0.61]
        line(end, leaf, shaft * (lawn ? 0.057 : 0.048))
        fan(...leaf, r * 1.46, r * 1.35, b + 1.31, tint, 2)
      }
    }
  }
  let twigs = tips
  while (twigs.length > 1) {
    const next = []
    // A constrained nearest-pair pass avoids a central ball of intersecting
    // sticks. Each inward step also drops toward the first fork.
    while (twigs.length) {
      const a = twigs.pop()
      let min = Infinity,
        match = -1
      for (let j = 0; j < twigs.length; j++) {
        const b = twigs[j],
          delta = a.point.map((c, i) => c - b.point[i])
        const d = delta[0] ** 2 + delta[2] ** 2 + 0.49 * delta[1] ** 2
        if (d < min) {
          min = d
          match = j
        }
      }
      if (match < 0) {
        next.push(a)
        break
      }
      const b = twigs.splice(match, 1)[0]
      const weight = a.weight + b.weight
      const mid = a.point.map((v, i) => (v * a.weight + b.point[i] * b.weight) / weight)
      const t = weight === crown.clumps.length ? 1 : 0.16 + rng() * 0.164
      // Keep low branches above pedestrians and push the bends into the
      // crown instead of dropping straight from the outermost leaves.
      mid[1] = Math.min(mid[1], Math.min(a.point[1], b.point[1]) + 0.13)
      const point = mid.map((v, i) => v + (fork[i] - v) * t)
      for (const q of [a, b]) {
        const w =
          shaft * Math.max(0.078, Math.sqrt(q.weight / crown.clumps.length) * (byOffice ? 1.357 : 0.92))
        const bend = point.map((v, i) => v + (q.point[i] - v) * 0.53)
        const offset = (rng() - 0.5) * Math.min(0.4, 0.2 * Math.sqrt(min))
        bend[0] += offset
        bend[2] -= offset * 0.56
        if (!low && q.weight >= 3) {
          line(point, bend, w)
          line(bend, q.point, w * 0.81)
        } else line(point, q.point, w)
      }
      next.push({ point, weight })
    }
    twigs = next
  }
}
