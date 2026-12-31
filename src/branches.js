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

// The returns constrain the tips. Estimate the hidden branches by
// grouping nearby tips into radial scaffolds at different heights.
// A longer reach attaches lower on the stem. Keeping that height in
// the grouping avoids tying distant branch ends together across gaps.
export function scaffolds([x, z, h, , crown]) {
  const foot = ground(x, z)
  const groups = new Map()
  const min = Math.min(crown.low - foot, Math.max(2.18, h * 0.146))
  const tiers = Math.max(1.494, h * 0.157)
  const sides = h > 11 ? 6 : 5
  for (const tip of crown.clumps) {
    const [a, y, b, r] = tip
    const reach = Math.hypot(a - x, b - z)
    const lift = Math.max(min, y - foot - 0.91 * reach - 0.87 * r - h * 0.083)
    const tier = Math.floor((lift - min) / tiers)
    const angle = Math.atan2(b - z, a - x) / (2 * Math.PI)
    const sector = Math.floor(sides * (angle + 1) + tier * 0.377) % sides
    const key = tier * sides + sector
    let group = groups.get(key)
    if (!group) {
      group = { tips: [], attach: lift }
      groups.set(key, group)
    }
    group.tips.push(tip)
    group.attach = Math.min(group.attach, lift)
  }
  for (const [key, group] of groups) {
    const bottom = Math.min(...group.tips.map((t) => t[1])) - foot
    const room = Math.min(0.802, bottom - group.attach - 0.14)
    group.attach += Math.max(0, room) * (0.516 + 0.453 * Math.sin(217.54 * key + h))
  }
  return [...groups.values()].sort((a, b) => a.attach - b.attach)
}
