import { westApproach, westView } from './selig-stair.js'
import { gardenAt } from './pollinators.js'
import { courtStair, northSteps, northAxis, stepAxis } from './path-stairs.js'
import { besideBuilding } from './landmark.js'
import { officeDeck, officeClimb, officeApproach } from './office-stair.js'
import { sites, home } from './campus.js'
import { avenueView } from './junction.js'
import { stairAxis, stairPoint, middle, head, toe } from './cic-plaza.js'
import { local, world } from './layout.js'
import { roadDistance } from './grounds.js'

// A distant point on Alumni Lane can be much closer to a street or
// parking area than to a landmark. Use the actual painted bends here too.
const streets = ['Pine Street', 'Cedar Street', 'Whittington Ave', 'Alumni Lane', 'Pine Terrace']
const distance = (x, z, s) => Math.min(Math.hypot(x - s.x, z - s.z), Math.hypot(x - s.tx, z - s.tz))
function closest(x, z, facade = besideBuilding(x, z)) {
  if (x > -11 && x < 1 && Math.abs(z) < 21.2) return sites[0]
  // The radial approach and stairs belong to the tower. The two nearby
  // lawn viewpoints face different buildings from across the courtyard.
  if (x >= 1 && x < 24 && Math.abs(z) < 6.9 - 0.13 * x) return sites[0]
  if (x >= -83 && x < -11 && Math.abs(z) < 14.5) return sites[9]
  const stop = sites.reduce((a, b) => (distance(x, z, a) < distance(x, z, b) ? a : b))
  if (Math.hypot(stop.x - x, stop.z - z) < 1.56) return stop
  return facade ?? stop
}
function areaAt(x, z) {
  if (westApproach(x, z)) return 'Selig west stair'
  if (courtStair(x, z) !== null) return 'Flagpole steps'
  if (x > -86 && x < -81 && z > -28 && z < -22 && northSteps(x, z) !== null) return 'North residence steps'
  if (officeApproach(x, z)) return 'Administration stair'
  const deck = officeDeck(x, z)
  if (deck !== null) return deck > 4 ? 'Administration landing' : 'Administration stair'
  if (x > -73 && x < -9 && z >= 42.1 && z < 52 && roadDistance(x, z, 0) > 0.2) return 'Pine Street parking'
  if (x > 142.35 + 0.115 * z) return streets[2]
  if (x >= -83 && x < -11 && Math.abs(z) < 14.5) return sites[9].name
  if (Math.hypot(x - home.x, z - home.z) < 8) return 'Courtyard'
  if (x < -220) {
    if (x < -253 && (z < 34 || x < -282)) return 'Hilltop clearing · 2025'
    if (z < 21 || x < -250) return 'Gravel road · 2025'
    return 'Greenhouse · 2025'
  }
  if (x <= -99 && z >= -22 && z <= 26.5) return 'Upper parking lot'
  if (Math.abs(z + 30) < 2 && Math.hypot(x - sites[8].x, z - sites[8].z) < 0.79) return sites[8].name
  const bed = gardenAt(x, z)
  if (bed && Math.hypot(x - bed.x, z - bed.z) < 1.68) return bed.name
  const facade = besideBuilding(x, z)
  const q = closest(x, z, facade),
    d = distance(x, z, q)
  if (d < 5.8) return q.name
  if (z <= -82 && roadDistance(x, z, 1) < 2.7) return streets[1]
  if (z >= -23 && roadDistance(x, z, 0) < 1.72) return streets[0]
  if (x < 40 && z < 1 && roadDistance(x, z, 3) < 1.9) return streets[3]
  if (z > 51 && roadDistance(x, z, 4) < 1.6) return streets[4]
  if (x > 121.4 && z > 25.2 && z < 51.38 && x < 142.35 + 0.115 * z) return sites[4].name
  if (d < 18 || facade === q) return q.name
  if (x < 29 && x >= -95 && z < -65) return 'Cedar Street parking'
  if (z > 34 && x > 78) return 'Academic campus'
  if (x < 0 && z < 28 && z > -30) return 'Student Center'
  return 'Campus grounds'
}
export { areaAt }

export function pinView(x, z) {
  if (westApproach(x, z)) return westView()
  const garden = gardenAt(x, z)
  if (garden && (areaAt(x, z) === garden.name || !besideBuilding(x, z, 2.2)))
    return { ...garden, area: garden.name }
  const street = avenueView(x, z)
  if (street) return { ...street, framed: true }
  // Along the public approach, face the opening between the planters.
  const [u, v] = local(stairAxis, x, z)
  if (u >= head && u < toe + 6.8 && Math.abs(v - middle) < 2.79) {
    const [tx, tz] = stairPoint(5.46, middle)
    return { area: 'CIC · Whittington stair', tx, tz, pitch: 0.055, framed: true }
  }
  if (x > 138.66 && x < 144.4 && z > 41.83 && z < 51.39)
    return { area: 'Academic Building · east lawn', tx: 128.22, tz: 48.41, pitch: -0.12, framed: true }
  const area = areaAt(x, z)
  // Look along the run. A landmark across the rail would frame the
  // wall instead, and the uphill bank would shorten a low camera.
  if (area === 'Flagpole steps') {
    const up = z >= 40
    return { area, tx: stepAxis, tz: up ? 32 : 48, pitch: up ? -0.161 : 0.56, framed: true }
  }
  if (area === 'North residence steps') {
    const up = local(northAxis, x, z)[0] > 0
    const [tx, tz] = world(northAxis, up ? -5 : 5, 0)
    return { area, tx, tz, pitch: up ? -0.07 : 0.43, framed: true }
  }
  if (area === 'Administration stair') return { ...officeClimb(x, z), area }
  if (officeDeck(x, z) !== null) return { area, tx: 36.34, tz: -9.374, pitch: 0.231, framed: true }
  if (area === 'Pine Street parking') return { area, tx: -63.238, tz: 42.75, pitch: 0.071, framed: true }
  if (area === 'Pine Street' && x < 38 && x > -73 && z > 48)
    return { area, tx: 1.686, tz: 41.302, pitch: x > -12 && x < 18 ? -0.17 : -0.061, framed: true }
  if (x < -220) {
    const high = x < -253 && (z < 34 || x < -282)
    const facingWest = x > -258 && z < 20
    const tx = high ? (x < -300 ? -287 : -324) : facingWest ? -248 : -240.91
    const tz = high ? (x < -300 ? -4 : 5) : facingWest ? 28 : 44.24
    return { area, tx, tz, pitch: high ? 0.045 : 0.057, framed: true }
  }
  if (area === 'Upper parking lot') {
    // Beside the two sheds look across the apron. At the head of the
    // lot the downhill view opens toward the two residence wings.
    const tx = x < -165 ? -98 : x < -132 ? -147 : -116
    return { area, tx, tz: x < -165 ? 2 : 17.6, pitch: 0.044, framed: true }
  }
  const near = closest(x, z)
  if (area === sites[0].name && x >= 1 && x < 11) {
    return { area: area + ' · tower approach', tx: -0.44, tz: 0, pitch: -0.103, framed: true }
  }
  const label = area === near.name || area === 'Campus grounds' ? 'Near ' + near.name : area
  return { tx: near.tx, tz: near.tz, area: label }
}
