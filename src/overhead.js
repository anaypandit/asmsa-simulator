import { clamp, cars, props, sites, trees, lamps } from './campus.js'
import { plot, circle } from './paint.js'
import { siteAt } from './orbit.js'

// This projection is used for both painting and picking, in CSS pixels.
// The walker stays at the centre regardless of orientation or pixel ratio.
export function planScale(width, height, zoom) {
  return (15 * zoom) / Math.min(width, height)
}

function localMarkers(unit) {
  return clamp(1.8 / unit, 9, 13.5)
}
export function targetAt(w, h, x, z, p, zoom) {
  const unit = planScale(w, h, zoom)
  const atX = p.x + (x - w / 2) * unit,
    atZ = p.z + (z - h / 2) * unit
  const radius = Math.max(15, localMarkers(unit)) * unit
  let near,
    d = radius
  for (const site of sites) {
    const dist = Math.hypot(atX - site.tx, atZ - site.tz)
    if (dist < d) {
      near = site
      d = dist
    }
  }
  return { x: atX, z: atZ, site: near ?? siteAt(atX, atZ) }
}

const short = [
  'Student Center',
  'Administration',
  'Selig Hall',
  'Auditorium',
  'Academic Building',
  'CIC',
  'Pine Wing',
  'Cedar Wing',
  'Native garden',
  'Upper court',
  'Former hospital',
  'Greenhouse',
]
const compact = new Map(sites.map((s, i) => [s.name, short[i]]))
compact.set('Cedar Street parking', 'Cedar parking')
compact.set('Pine Street parking', 'Pine parking')
compact.set('Administration landing', 'CAB landing')
compact.set('Administration stair', 'CAB stair')
export function shortName(name) {
  return compact.get(name) ?? name
}

// Collision shapes stay visible under tree crowns. On the walking map,
// paint the narrow railings and benches over the paths, and distinguish
// vehicle footprints from low walls. Omit these from the small radar.
const propsAndCars = [...props, ...cars]
const trunks = [...trees, ...lamps]
export function obstaclesOnPlan(g, x, z, w, h) {
  for (const b of propsAndCars) {
    if (Math.abs(b.x - x) > w / 2 + 24 || Math.abs(b.z - z) > h / 2 + 24) continue
    if (b.paint) {
      plot(g, b.x + 0.16, b.z + 0.18, b.a, b.w + 0.28, b.d + 0.28, '#57645270')
      plot(g, b.x, b.z, b.a, b.w, b.d, '#f9faf6')
      plot(g, b.x, b.z, b.a, b.w - 0.22, b.d - 0.22, '#6d7f86')
      plot(g, b.x, b.z, b.a, b.w - 0.44, b.d * 0.48, '#a6b9ba')
    } else {
      const color = ['hedge', 'planting', 'bed'].includes(b.kind)
        ? '#587756'
        : b.kind === 'seat'
          ? '#996545'
          : '#7f7e6e'
      plot(g, b.x, b.z, b.a, Math.max(0.3, b.w), Math.max(0.3, b.d), color)
    }
  }
  for (const [u, v, t] of trunks)
    if (Math.abs(x - u) <= w / 2 && Math.abs(z - v) <= h / 2)
      circle(g, u, v, t > 8 ? 0.36 : 0.25, '#515a42')
}

export function planMarkers(g, p, unit, width, height) {
  const r = localMarkers(unit) * unit,
    font = r * 1.14
  const marks = sites
    .map((s) => ({ x: s.tx, z: s.tz, s }))
    .filter(({ x, z }) => Math.abs(x - p.x) <= width / 2 + r && Math.abs(z - p.z) <= height / 2 + r)
  const taken = marks.map(({ x, z }) => [x, z, r * 1.2, r * 1.2])
  taken.push([p.x, p.z, Math.max(3, 13 * unit), Math.max(3, 13 * unit)])
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  for (const { x, z, s } of marks) {
    circle(g, x, z, r + 1.55 * unit, '#fffbed')
    circle(g, x, z, r, s.legacy ? '#4e5360' : '#19425b')
    g.fillStyle = 'white'
    g.font = 'bold ' + r * 1.15 + 'px sans-serif'
    g.fillText(s.id + 1, x, z + 0.065 * r)
  }
  g.font = 'bold ' + font + 'px sans-serif'
  g.lineWidth = 3.35 * unit
  g.lineJoin = 'round'
  g.strokeStyle = '#fffef6'
  g.fillStyle = '#123549'
  for (const mark of marks) {
    const { x, z, s } = mark
    const names = unit > 0.2 ? [short[s.id]] : [s.name, short[s.id]]
    labels: for (const name of names) {
      const half = g.measureText(name).width / 2 + 2 * unit
      const sx = clamp(x, p.x - width / 2 + half + 4 * unit, p.x + width / 2 - half - 4 * unit)
      if (Math.abs(sx - x) > half * 0.78) continue
      for (const sy of [z + 2.14 * r, z - 2.14 * r]) {
        if (
          Math.abs(sy - p.z) > height / 2 - font ||
          taken.some(([a, b, w, h]) => Math.abs(sx - a) < w + half && Math.abs(sy - b) < h + 0.7 * font)
        )
          continue
        g.strokeText(name, sx, sy)
        g.fillText(name, sx, sy)
        taken.push([sx, sy, half, 0.78 * font])
        break labels
      }
    }
  }
}
