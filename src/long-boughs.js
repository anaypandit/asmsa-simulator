import { ground } from './elevation.js'
import { random } from './campus.js'

// The trees across the clock roof have long clear trunks. A branch
// reaching over the slope can be several metres to one side of its foot.
// Keep the measured end clusters separate from the inferred path to them.
export function longBoughs(art, tree, fan, rng, low) {
  const [x, z, h, , { cx, cz, peak, low: bottom, clumps, name }] = tree
  const pine = name.startsWith('stand')
  const side = name === 'overlookSide'
  const base = ground(x, z)
  const green = pine
    ? ['#24321a', '#354827', '#455d2a', '#587638', '#76933f', '#829e50']
    : ['#243619', '#354e24', '#526a29', '#6a7e37', '#829839', '#8f9948']
  const gray = pine ? '#615142' : '#453727'
  const width = (pine ? 0.024 : 0.026) * h
  const phase = rng() * 6.283
  const drift = (y) => {
    const k = Math.max(0, (y - base) / h)
    const r = k * k * (pine ? 0.64 : 0.92 * Math.max(0.085, Math.min(1, (k - 0.51) * 2.56)))
    return [
      x + (cx - x) * r + 0.089 * k * Math.sin(y * 0.76 + phase),
      y,
      z + (cz - z) * r + 0.124 * k * Math.sin(y * 0.851 - phase),
    ]
  }
  const trunkTop = peak - 0.814
  const bole = (a, b, w, t = gray) => art.beam(a, b, w, t, 'trunk')
  let a = drift(base - 0.63)
  for (let i = 1; i <= 7; i++) {
    const b = drift(base + ((trunkTop - base) * i) / 7)
    art.beam(a, b, width * (1.04 - i * 0.114), gray, i <= 4 ? 'cyl' : 'trunk')
    a = b
  }
  for (let i = 0; i < 6; i++) {
    const t = phase + i * 1.047
    bole(
      [x + width * 0.89 * Math.cos(t), base - 0.25, z + width * 0.89 * Math.sin(t)],
      drift(base + 0.72),
      width * 0.46,
    )
  }
  // Sparse dry spurs below the live whorls in the two street views.
  if (pine)
    for (let j = 0; j < 12; j++) {
      const y = base + 2.73 + rng() * (bottom - base + 2.61)
      const [u, , v] = drift(y)
      const t = j * 2.4 + phase,
        d = 0.27 + rng() ** 2 * 1.12
      const tip = [u + d * Math.sin(t), y + 0.06 + (rng() - 0.46) * 1.05, v + d * Math.cos(t)]
      bole([u, y, v], tip, 0.053 + 0.064 * rng())
      if (d > 0.81)
        bole(
          tip,
          [tip[0] + 0.22 * Math.sin(t + 0.38), tip[1] + 0.23, tip[2] + 0.24 * Math.cos(t + 0.38)],
          0.037,
        )
    }
  for (const [u, y, v, r] of clumps) {
    const end = [u, y, v]
    const rank = (y - bottom) / (peak - bottom)
    const seed = rng()
    const tint = green[Math.min(5, Math.floor(rank * 3.86 + seed * 1.98))]
    const reach = Math.hypot(u - x, v - z)
    const foot = drift(Math.min(trunkTop, y - 0.31 - reach * (pine ? 0.225 : 0.586) - seed * 0.548))
    const bend = 0.57 + seed * 0.17
    const mid = foot.map((k, i) => k + (end[i] - k) * bend)
    mid[0] += (seed - 0.5) * 0.46
    mid[2] += (rng() - 0.5) * 0.46
    mid[1] -= pine ? 0.246 : 0.023
    const thick = (pine ? 0.058 : 0.045) * (0.62 + r * 0.41 + reach * 0.119)
    const t = rng() * 6.283
    if (low) bole(foot, end, thick)
    else {
      bole(foot, mid, thick)
      bole(mid, end, thick * 0.635, '#48372c')
    }
    // Only a few low returns are present in the two large hillside
    // crowns. Keep those branch ends, but taper the sprays below the
    // dense foliage as seen in the view across Administration.
    const leafRadius = pine
      ? r
      : side
        ? r * (1.31 - 0.31 * Math.min(1, rank / 0.35))
        : r * (0.192 + 0.808 * Math.min(1, rank / 0.27))
    const spread = leafRadius * (low ? 2.82 : 2.16) * (pine ? 1 : 0.834)
    fan(u, y, v, spread, spread * (pine ? 0.825 : 0.927), t, tint, low ? 2 : 3)
    if (!low)
      for (let j = 0; j < 3; j++) {
        const angle = t + j * 2.094
        const tip = [
          u + leafRadius * 0.685 * Math.cos(angle),
          y + leafRadius * (rng() - 0.355) * 0.94,
          v + leafRadius * 0.665 * Math.sin(angle),
        ]
        bole(end, tip, 0.026)
        fan(
          ...tip,
          leafRadius * 1.486,
          leafRadius * (pine ? 1.03 : 1.44),
          angle,
          green[Math.min(5, Math.floor(rank * 3.99 + rng() * 2.07))],
          2,
        )
      }
  }
}

// A close, leafy screen below the clock in the October 2024 photograph.
// The July aerial shows the edge of the green strip. The sparse March
// returns do not resolve the shrubs, so placement and height are estimates.
export function overlookShrubs(art, fan, low) {
  const rng = random(793)
  const swatches = ['#293914', '#354815', '#556722', '#71852a', '#85972d']
  for (let i = 0; i < 18; i++) {
    const x = -26.44 + i * 0.405
    const z = 103.69 - i * 0.096 + 0.34 * (rng() - 0.5)
    const base = ground(x, z)
    const top =
      15.36 +
      0.141 * Math.cos((i - 4) * 0.631) -
      0.03 * Math.max(0, i - 6) +
      0.129 * (rng() - 0.5) +
      0.223 * Math.max(0, Math.min(1, (14 - i) / 5)) -
      0.044 * Math.max(0, Math.min(1, (i - 12) / 3))
    const y = top - 0.443
    art.beam([x, base - 0.19, z], [x, y, z], 0.079, '#44361d', 'trunk')
    for (let j = 0; j < (low ? 12 : 22); j++) {
      const a = 2.4 * j + 0.18 * rng()
      const d = Math.sqrt(rng()) * 0.608
      const u = x + d * Math.cos(a),
        v = z + d * Math.sin(a)
      const h = y + 0.441 * (rng() - 0.48) - 0.43 * d
      art.beam([x, base + 0.216, z], [u, h + 0.03, v], 0.019, '#4f4520', 'trunk')
      const s = rng() * 0.417 + (low ? 0.843 : 0.683)
      const light = Math.min(4, Math.max(0, Math.floor(1.585 + (h - y) * 4 + rng() * 2.11)))
      fan(u, h, v, s, s * 1.135, a, swatches[light], low ? 2 : 3)
    }
  }
}
