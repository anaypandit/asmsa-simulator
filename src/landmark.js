import { sites } from './campus.js'
import { buildings, local } from './layout.js'

// Keep the walking label, aerial picker and 2D map tied to the same wall.
const nearField = {
  center: 0,
  tower: 0,
  'glazed bay': 0,
  wing: 9,
  lounge: 9,
  cabEnd: 1,
  cab: 1,
  clock: 1,
  selig: 2,
  chapel: 3,
  link: 3,
  academic: 4,
  cic: 5,
  bridge: 6,
  greenhouse: 11,
}
export function siteOf(b) {
  if (!b || b.kind === 'context') return null
  return sites[b.landmark ?? nearField[b.kind]]
}

const facades = buildings.map((b) => ({ b, site: siteOf(b), reach: Math.hypot(b.w, b.d) / 2 }))
// A tour stop can be on the opposite side of the lawn from the building
// it faces. Near walls use distance to the actual rotated footprint.
export function besideBuilding(x, z, limit = 6) {
  let closest = limit * limit,
    place
  for (const { b, site, reach } of facades) {
    if (!site || Math.abs(x - b.x) > reach + limit || Math.abs(z - b.z) > reach + limit) continue
    const [u, v] = local(b, x, z)
    const du = Math.max(0, Math.abs(u) - b.w / 2),
      dv = Math.max(0, Math.abs(v) - b.d / 2)
    const dd = du * du + dv * dv
    if (dd < closest) {
      closest = dd
      place = site
    }
  }
  // The courtyard is a destination in its own right, but someone at
  // the outward-facing residence windows is next to the Student Center.
  return place === sites[9] ? sites[0] : place
}
