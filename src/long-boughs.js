import { Color, Vector3, CatmullRomCurve3, MeshPhongMaterial, DoubleSide } from 'three'
import { meshData, wood } from './court-trees.js'
import { ground } from './elevation.js'
import { random } from './campus.js'
import { trunkVines } from './pine-canopy.js'
import { fronds } from './screen-detail.js'

// The trees across the clock roof have long clear trunks. A branch
// reaching over the slope can be several metres to one side of its foot.
// Keep the measured end clusters separate from the inferred path to them.
export function longBoughs(art, tree, leaf, timber, rng, low) {
  const [x, z, h, , { cx, cz, peak, low: bottom, clumps, name }] = tree
  const pine = name.startsWith('stand')
  const side = name === 'overlookSide'
  const base = ground(x, z)
  const green = pine
    ? ['#3c452d', '#48572b', '#5d7439', '#6a813f', '#788f45', '#789746']
    : ['#243619', '#354e24', '#526a29', '#6a7e37', '#829839', '#8f9948']
  const gray = pine ? '#57483c' : '#63533e'
  // The relative widths are estimates from the visible shafts.
  const girth = name === 'stand3' ? 0.025 : name === 'stand2' ? 0.015 : 0.02
  const width = (pine ? girth : 0.026) * h
  const phase = rng() * 6.283
  const drift = (y) => {
    const k = Math.max(0, (y - base) / h)
    const r = k * k * (pine ? 0.64 : 0.92 * Math.max(0.085, Math.min(1, (k - 0.51) * 2.56)))
    return [
      x + (cx - x) * r + (pine ? 0.211 : 0.089) * k * Math.sin(y * 0.76 + phase),
      y,
      z + (cz - z) * r + 0.124 * k * Math.sin(y * 0.851 - phase),
    ]
  }
  const trunkTop = peak - 0.814
  const bole = (a, b, w, t = gray) => art.beam(a, b, w, t, 'trunk')
  const geo = meshData()
  const joints = [],
    radii = []
  for (let j = -1; j <= 10; j++) {
    const s = Math.max(0, j / 10)
    const y = j < 0 ? base - 0.511 : base + s * (trunkTop - base)
    joints.push(new Vector3(...drift(y)))
    radii.push(width * (j < 0 ? 0.745 : 0.448 * Math.sqrt(1 - 0.974 * s) + 0.13 * Math.exp(-17 * s)))
  }
  const trunk = wood(geo, joints, radii, low ? 8 : 13, low ? 11 : 22, new Color(gray), phase, base)
  const key = 'stem-' + name
  const stemAt = (y) => trunk.getPoint((1 + (10 * (y - base)) / (trunkTop - base)) / 11).toArray()
  if (name === 'stand3') trunkVines(geo, stemAt, base, low)
  // Sparse dry spurs below the live whorls in the two street views.
  if (pine)
    for (let j = 0; j < 12; j++) {
      const y = base + 2.73 + rng() * (bottom - base + 2.61)
      const [u, , v] = stemAt(y)
      const t = j * 2.4 + phase,
        d = 0.27 + rng() ** 2 * 1.12
      const tip = [u + d * Math.sin(t), y + 0.06 + (rng() - 0.46) * 1.05, v + d * Math.cos(t)]
      const r = 0.021 + 0.024 * rng()
      const start = new Vector3(u, y, v),
        end = new Vector3(...tip)
      const bend = start.clone().lerp(end, 0.59)
      bend.y -= 0.069 * d
      const points = [start, bend, end],
        sizes = [r, r * 0.631, 0.011]
      if (d > 0.81) {
        points.push(
          end.clone().add(new Vector3(0.22 * Math.sin(t + 0.38), 0.23, 0.24 * Math.cos(t + 0.38))),
        )
        sizes.push(0.005)
      }
      wood(geo, points, sizes, low ? 3 : 5, (points.length - 1) * (low ? 1 : 2), new Color(gray), t)
    }
  const spurs = random(Math.round(-401 * x + 629 * z))
  for (const [u, y, v, r] of clumps) {
    const end = [u, y, v]
    const rank = (y - bottom) / (peak - bottom)
    const seed = rng()
    const tint =
      green[Math.min(5, Math.floor(rank * (pine ? 2.85 : 3.86) + seed * 1.98 + (pine ? 0.86 : 0)))]
    const reach = Math.hypot(u - x, v - z)
    const foot = stemAt(Math.min(trunkTop, y - 0.31 - reach * (pine ? 0.225 : 0.586) - seed * 0.548))
    const bend = pine ? 0.358 + 0.329 * seed : 0.57 + seed * 0.17
    const mid = foot.map((k, i) => k + (end[i] - k) * bend)
    mid[0] += (seed - 0.5) * (pine ? 0.823 : 0.46)
    mid[2] += (rng() - 0.5) * (pine ? 0.663 : 0.46)
    mid[1] -= pine ? 0.043 + 0.43 * spurs() : 0.023
    const thick = (pine ? 0.041 : 0.045) * (0.62 + r * 0.41 + reach * 0.119)
    const t = rng() * 6.283
    if (low) bole(foot, end, thick)
    else {
      bole(foot, mid, thick)
      bole(mid, end, thick * 0.635, '#48372c')
    }
    if (pine && reach > 0.899 && rank < 0.71) {
      const l = 0.181 + 0.57 * spurs()
      const joint = new Vector3(...(low ? foot : mid)).lerp(new Vector3(...end), l)
      const a = (u - x) / reach,
        b = (v - z) / reach
      for (const side of [-1, 1]) {
        const d = side * (0.138 + 0.524 * spurs())
        const tip = joint
          .clone()
          .add(new Vector3(d * b + a * 0.147, 0.327 * spurs() - 0.131, -d * a + b * 0.147))
        const elbow = joint.clone().lerp(tip, 0.573)
        elbow.y -= 0.057
        wood(geo, [joint, elbow, tip], [0.019, 0.01, 0.003], 3, 2, new Color(gray), t)
      }
    }
    // The October photograph shows a mostly exposed eastern trunk and
    // a sparser pine beside it. Keep the lower measured returns on
    // thin branches. Taper these sprays below the dense crowns.
    const opening =
      name === 'stand3'
        ? Math.min(1, Math.max(0.09, (y - 11.2) * 0.244))
        : name === 'stand2'
          ? 0.569 + 0.297 * rank
          : 0.774 + 0.207 * rank
    const leafRadius = pine
      ? r * opening
      : side
        ? r * (1.31 - 0.31 * Math.min(1, rank / 0.35))
        : r * (0.192 + 0.808 * Math.min(1, rank / 0.27))
    const space = pine ? Math.min(1, Math.max(0, Math.min(peak - y, y - bottom) / r - 0.764)) : 1
    const spread = leafRadius * (low ? 1.29 : 1.193) * (pine ? 0.998 : 0.879)
    art.shape(
      pine ? 'needles' : 'bankTips',
      u,
      y,
      v,
      spread,
      leafRadius * (pine ? 0.759 + 0.237 * space : 0.86),
      spread * 0.936,
      tint,
      t,
      leaf,
      space * (pine ? 0.423 : 0.13) * Math.cos(t),
      space * (pine ? 0.369 : 0.148) * Math.sin(t),
    )
  }
  art.register(key, geo.finish())
  art.shape(key, 0, 0, 0, 1, 1, 1, '#fff', 0, timber)
}

// Examples of the glossy broad leaves close to the photographer.
// Bend each blade along and across the central rib. Keep the stem
// and the leaves together so they cast a single coherent shadow.
function hedgeSpray(low) {
  const rng = random(4074)
  const geo = meshData()
  const stem = wood(
    geo,
    [new Vector3(), new Vector3(0.017, 0.167, 0.028), new Vector3(-0.018, 0.304, 0.047)],
    [0.0068, 0.004, 0.0028],
    3,
    low ? 2 : 3,
    new Color('#b9905a'),
    1.66,
  )
  const n = low ? 7 : 10
  const core = geo.index.length
  for (let i = 1; i <= n; i++) {
    const t = 1 - (1 - i / n) ** 1.977
    const origin = stem.getPoint(t)
    const length = 0.073 + 0.05 * rng()
    const width = length * (0.146 + 0.077 * rng())
    const angle = i * 2.398 + 0.37 * rng()
    const tilt = -0.479 + 1.161 * t + 0.937 * rng()
    const along = new Vector3(Math.cos(angle), tilt, Math.sin(angle)).normalize()
    const across = new Vector3(Math.sin(angle), 0, -Math.cos(angle)).applyAxisAngle(along, rng() - 0.47)
    const normal = along.clone().cross(across)
    const shade = new Color('#edffb3').multiplyScalar(0.461 + 1.018 * rng() + 0.537 * t)
    function blade(f, u) {
      const p = origin.clone().addScaledVector(along, length * f)
      p.addScaledVector(across, width * u)
      p.addScaledVector(normal, length * f * (0.449 - 0.563 * f) + Math.abs(u) * width * 0.213)
      const slope = normal
        .clone()
        .addScaledVector(along, f * 0.84 - 0.368)
        .addScaledVector(across, -0.541 * u)
        .normalize()
      geo.add(p, slope, u, f, shade, u === 0 ? 1.111 : 0.816, along)
    }
    const k = geo.offset()
    blade(0, 0)
    for (const u of [-1, 0, 1]) blade(0.427, u)
    for (const u of [-1, 0, 1]) blade(0.764, u * 0.792)
    blade(1, 0)
    geo.index.push(
      k,
      k + 1,
      k + 2,
      k,
      k + 2,
      k + 3,
      k + 1,
      k + 4,
      k + 2,
      k + 2,
      k + 4,
      k + 5,
      k + 2,
      k + 5,
      k + 3,
      k + 3,
      k + 5,
      k + 6,
      k + 4,
      k + 7,
      k + 5,
      k + 5,
      k + 7,
      k + 6,
    )
  }
  // Keep the leader and alternating leaves at distance. The full
  // geometry is drawn at the shrub, including through a zoomed lens.
  const blades = geo.index.splice(core)
  for (let j = 0; j < n; j++) {
    const k = (n - 1 - ((3 * j) % n)) * 24
    geo.index.push(...blades.slice(k, k + 24))
  }
  return fronds(geo.finish().toNonIndexed(), n, 8, 3)
}

// A close, leafy screen below the clock in the October 2024 photograph.
// The July aerial shows the edge of the green strip. The sparse March
// returns do not resolve the shrubs, so placement and height are estimates.
export function overlookShrubs(art, fan, leaves, low) {
  const rng = random(793)
  const swatches = ['#1c240f', '#2d3406', '#434e0a', '#505809', '#5c7412', '#7c9224']
  const leaf = new MeshPhongMaterial({
    vertexColors: true,
    side: DoubleSide,
    specular: 0x343818,
    shininess: 29,
  })
  art.register('hedgeShoot', hedgeSpray(low))
  // The central dip leaves the upper windows visible in October.
  // Heights are estimates at the aerial strip, not measured stems.
  const roots = []
  const tops = [
    15.38, 15.48, 15.51, 15.69, 15.728, 15.807, 15.706, 15.414, 15.249, 15.236, 15.023, 14.967, 15.08,
    15.03, 14.99, 14.95, 14.87, 14.71,
  ]
  for (let i = 0; i < tops.length; i++) {
    const x = -26.44 + i * 0.405
    const z = 103.69 - i * 0.096 + 0.34 * (rng() - 0.5)
    const base = ground(x, z)
    const y = tops[i] - 0.441
    roots.push(new Vector3(x, y, z))
    art.beam([x, base - 0.19, z], [x, y, z], 0.076, '#44361d', 'trunk')
    for (let j = 0; j < (low ? 12 : 22); j++) {
      const a = 2.4 * j + 0.18 * rng()
      const d = Math.sqrt(rng()) * (i === 6 || i === 7 ? 0.496 : 0.608)
      const u = x + d * Math.cos(a),
        v = z + d * Math.sin(a)
      const h = y + 0.294 * (rng() - 0.47) - 0.253 * d
      art.beam([x, base + 0.216, z], [u, h, v], 0.019, '#4f4520', 'trunk')
      const s = rng() * 0.417 + (low ? 0.843 : 0.764)
      const light = Math.min(
        5,
        Math.max(0, Math.floor(2.287 + (h - y) * 3.474 + rng() * 2.69 + (i > 6 ? 0.829 : 0))),
      )
      fan(u, h, v, s * 0.733, s * 0.689, a, swatches[Math.max(0, light - 2)], low ? 3 : 4)
      const tilt = 0.157 + 1.179 * d + 0.257 * Math.cos(j * 3.421)
      const q = 0.108 * s * Math.sin(tilt)
      const px = u + q * Math.cos(a),
        py = h + 0.094 * s * Math.cos(tilt),
        pz = v + q * Math.sin(a)
      art.shape(
        'bankTips',
        px,
        py,
        pz,
        s * 0.224,
        s * 0.228,
        s * 0.221,
        swatches[light],
        a,
        leaves,
        0.554 * Math.sin(a),
        0.483 * Math.cos(a),
      )
      art.shape(
        'hedgeShoot',
        u,
        h,
        v,
        s,
        s,
        s,
        swatches[light],
        Math.PI * 0.5 - a,
        leaf,
        tilt,
        1.214 * rng() - 0.607,
      )
      if ((i * 71 + j * 31) % 19 === 0) {
        const end = [px, py, pz]
        art.beam([u, h, v], end, 0.007, '#775736', 'trunk')
        for (let b = -1; b <= 1; b++) {
          const tip = [px + 0.034 * b, py - 0.019 * Math.abs(b), pz + 0.009 * b]
          if (b) art.beam(end, tip, 0.004, '#804925', 'trunk')
          art.shape('bud', ...tip, 0.029, 0.036, 0.028, b === -1 ? '#ab5928' : '#d18a49', a + b)
        }
      }
    }
  }
  // The October photograph shows one long leafy branch arching
  // over a break in the hedge. Its depth and the small ochre tips
  // among the green foliage are visual estimates.
  const start = roots[8]
  const arch = new CatmullRomCurve3([
    start,
    new Vector3(-23.043, 15.124, 103.119),
    new Vector3(-22.56, 15.307, 103.107),
    new Vector3(-22.148, 15.126, 102.99),
  ])
  const n = low ? 15 : 26
  let last = start.toArray()
  for (let i = 1; i <= n; i++) {
    const t = i / n
    const p = arch.getPoint(t)
    const size = 0.43 + 0.343 * rng()
    art.beam(last, p.toArray(), 0.032 - 0.019 * t, '#664536', 'trunk')
    last = p.toArray()
    const a = i * 2.398
    art.shape(
      'hedgeShoot',
      ...last,
      size,
      size,
      size,
      swatches[3 + (i % 3)],
      a,
      leaf,
      0.121 + 1.465 * rng(),
      0.881 * rng() - 0.44,
    )
    art.shape(
      'bankTips',
      ...last,
      0.136,
      0.121,
      0.149,
      swatches[3 + (i % 2)],
      a,
      leaves,
      0.72 * Math.sin(a),
      0.44 * Math.cos(a),
    )
    if ((i * 23) % 13 < 3) {
      const tip = p
        .clone()
        .add(new Vector3(-0.079 + 0.11 * Math.sin(a), -0.092 + 0.051 * Math.sin(a * 2), 0.072))
      art.beam(last, tip.toArray(), 0.006, '#96542e', 'trunk')
      for (let k = 0; k < 4; k++) {
        const blossom = p.clone().lerp(tip, 0.321 + 0.218 * k)
        art.shape(
          'bud',
          blossom.x + 0.014 * Math.cos(k * 2.4),
          blossom.y,
          blossom.z,
          0.029,
          0.037,
          0.029,
          k % 2 ? '#c08146' : '#ae6330',
          i + k,
        )
      }
    }
  }
}
