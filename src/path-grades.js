import { academicWell } from './pine-terrace.js'
import { paths } from './grounds.js'
import { ground, datum } from './elevation.js'
import { bankZ } from './pine-street.js'
import { local, world } from './layout.js'
import { shops, shopAxis, shopAprons } from './shops.js'

// The western shed sits above a falling cross-slope. The ground-only
// model interpolates past the door sills. Join the measured slabs to
// their thresholds with planar ramps fading into the asphalt beyond.
const garageRamps = shopAprons.map(([a, b]) => {
  const [left, v] = local(shopAxis, ...a)
  const [right] = local(shopAxis, ...b)
  const shop = shops.find((s) => s.left < left && s.right > right)
  const y = shop.floor - datum - 0.008
  const apron = shop.front - v
  const length = apron + 1.72
  const slope = (ground(...world(shopAxis, (left + right) / 2, shop.front - length)) - y) / length
  return { left, right, front: shop.front, y, slope, apron }
})
function garageGrade(x, z, base) {
  const [u, v] = local(shopAxis, x, z)
  let sum = 0,
    total = 0
  for (const { left, right, front, y, slope, apron } of garageRamps) {
    const d = front - v
    const mix = ease(
      Math.min(
        (u - left + 1.27) / 1.27,
        (right - u + 1.27) / 1.27,
        (d + 1.4) / 0.74,
        (apron + 2.44 - d) / 1.94,
      ),
    )
    if (!mix) continue
    sum += mix * (y + slope * Math.max(0, d - 0.075))
    total += mix
  }
  return total > 1 ? sum / total : sum + (1 - total) * base
}
export const atGarage = (x, z) => x > -166 && x < -105 && z > 11 && z < 22

// Bare-earth returns include curbs, planting beds and the ground beside
// walkways. Fit a longitudinal grade along each paved centreline instead.
// Stations carry a tangent plane with zero crossfall. A compact kernel
// joins adjacent planes at bends and junctions without seams.
const bins = new Map()
const key = (x, z) => Math.floor(x / 4) + 1024 * Math.floor(z / 4)
const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))
function profile(id) {
  const line = paths[id]
  const stations = []
  let length = 0
  for (let i = 1; i < line.length; i++) {
    const [x, z] = line[i - 1],
      [u, v] = line[i]
    const d = Math.hypot(u - x, v - z)
    if (d < 1e-5) continue
    stations.push({ x, z, tx: (u - x) / d, tz: (v - z) / d, at: length })
    length += d
  }
  const count = Math.ceil(length / 0.48),
    pitch = length / count
  const samples = []
  let j = 0
  for (let i = 0; i <= count; i++) {
    const t = i * pitch
    while (j + 1 < stations.length && stations[j + 1].at <= t) j++
    const a = stations[j],
      x = a.x + (t - a.at) * a.tx,
      z = a.z + (t - a.at) * a.tz
    // The two walks on Pine run at different levels on either side of
    // the rail. Connect the upper walk directly to the entrance landing.
    let h = ground(x, z)
    // On the bank side of Pine Street the height grid mixes in the
    // hillside. Take the clear strip by the curb and smooth it along
    // the path, leaving the width of each slab on the same plane.
    if (id === 13) h = ground(x, bankZ(x) + 0.28) + 0.021
    if (id === 17 && x > 79 && x < 98) {
      // Preserve the top of the retaining wall along the academic walk.
      // The bare-earth grid blends the lower window well into this path.
      const edge = academicWell.line
      for (let j = 1; j < edge.length; j++) {
        const a = edge[j - 1],
          b = edge[j]
        if (x < a.x || x > b.x) continue
        const top = a.high + ((b.high - a.high) * (x - a.x)) / (b.x - a.x)
        h += (top - h) * ease((x - 79.7) / 2.5) * ease((97.6 - x) / 3.15)
      }
    }
    if (id === 50) h = -9.84 - 0.657 * ease(t / 12.4)
    if (id === 14 && z >= 29 && z <= 35.3) h = -0.212
    if (id === 26 && t > 8 && t < 18) h = 7.12 - 1.29 * ease((t - 9) / 8)
    samples.push({ x, z, h, tx: a.tx, tz: a.tz })
  }
  const at = (i) => samples[Math.min(count, Math.max(0, i))]
  const smooth = samples.map((p, i) => {
    let sum = 0,
      weight = 0
    for (let k = -7; k <= 7; k++) {
      const w = (1 - (k * k) / 64) ** 2
      sum += w * at(i + k).h
      weight += w
    }
    return sum / weight
  })
  const edge = line.width / 2,
    r = edge + 1.57
  for (let i = 0; i <= count; i++) {
    const { x, z, tx, tz } = samples[i]
    if ((id === 0 || id === 2 || id === 3) && Math.hypot(x, z) < 9) continue
    if (id === 26 && x > -34.4) continue
    const lo = Math.max(0, i - 2),
      hi = Math.min(i + 2, count)
    const slope = (smooth[hi] - smooth[lo]) / ((hi - lo) * pitch)
    const p = { x, z, y: smooth[i], dx: slope * tx, dz: slope * tz, edge, inv: 1 / (r * r) }
    for (let a = Math.floor((x - r) / 4); a <= Math.floor((x + r) / 4); a++)
      for (let b = Math.floor((z - r) / 4); b <= Math.floor((z + r) / 4); b++) {
        const k = a + 1024 * b
        if (!bins.has(k)) bins.set(k, [])
        bins.get(k).push(p)
      }
  }
}
// Dedicated stairs, bridges and their landings have their own profiles.
for (const id of [
  0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 13, 14, 15, 17, 19, 20, 21, 24, 25, 26, 29, 30, 31, 33, 38, 41, 42, 47,
  50,
])
  profile(id)

export function walkGrade(x, z, base) {
  if (atGarage(x, z)) return garageGrade(x, z, base)
  const local = bins.get(key(x, z))
  if (!local) return base
  let total = 0,
    sum = 0,
    nearest = Infinity
  for (const p of local) {
    const dx = x - p.x,
      dz = z - p.z,
      d2 = dx * dx + dz * dz,
      q = 1 - d2 * p.inv
    if (q <= 0) continue
    const w = q * q * q
    sum += w * (p.y + p.dx * dx + p.dz * dz)
    total += w
    nearest = Math.min(nearest, Math.sqrt(d2) - p.edge)
  }
  if (!total) return base
  let influence = ease((1.57 - nearest) / 1.16)
  if (Math.abs(z) < 10 && x > -5 && x < 10) influence *= ease((Math.hypot(x, z) - 8.98) / 0.86)
  // The narrow lawn between the end wall and the flagpoles carries
  // the east-west route around the residence wing. Feather its bank
  // over the full available width so this crossing stays passable.
  if (x < -1.35 && x > -5 && z > 21 && z < 31)
    influence *= 1 - ease((-x - 1.35) / 0.81) * ease((z - 21) / 3) * ease((31 - z) / 3)
  return base + (sum / total - base) * influence
}
