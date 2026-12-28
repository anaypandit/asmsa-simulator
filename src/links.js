import { roomLayout } from './interior/setups.js'
import { buildingById } from './interior/catalog.js'
import { gardenStops } from './pollinators.js'
import { lighting } from './options.js'
import { projects } from './changes.js'
import { roomViews } from './interior/viewpoints.js'
import { viewpoints } from './viewpoints.js'
import { sites, bounds } from './campus.js'

// Stable public locations. Names can change without breaking old bookmarks.
export const destinations = [
  'student-center',
  'administration',
  'selig-hall',
  'auditorium',
  'academic-building',
  'cic',
  'pine-wing',
  'cedar-wing',
  'pollinator-garden',
  'residence-court',
  'hospital-steps',
  'greenhouse',
]
const live = 'https://anaypandit.github.io/asmsa-simulator/'

export function interiorLink(building, room, setup) {
  const event = roomLayout(building.id, setup)
  return live + '#inside/' + building.id + '/' + room.id + (event ? '/' + event.id : '')
}

export function destinationLink(site) {
  if (site.bed) return live + '#visit/pollinator-garden/' + site.bed
  const code = destinations[site.id]
  if (code) return live + '#visit/' + code
  return live + '#pin/' + site.x.toFixed(4) + '/' + site.z.toFixed(4)
}

// Only indices from this exact point-cloud revision may be linked. Never
// silently interpret an old pair in a differently sampled scan.
export const scanRevision = 'f37e00a1',
  extendedRevision = '9a13721d'
const primaryCount = 733677,
  combinedCount = 981761
export const sampleSpan = { indices: [332803, 237457], feet: true }
export function measurementLink({ indices, feet }) {
  const id = indices.some((i) => i >= primaryCount) ? extendedRevision : scanRevision
  return live + '#measure/' + id + '/' + indices.join('-') + (feet ? 'ft' : 'm')
}

export const viewpointLink = (shot) => live + '#view/' + shot.code

// Keep these units stable across releases. Millimetres and microradians
// describe the virtual camera, independent of the physical survey accuracy.
const orbitUnits = [1000, 1000, 1000, 1e6, 1e6, 1000]
const pointCode = (v) => Math.round(v * 1e6)
export function orbitLink({ site, pose, light, layer, split }) {
  const place = !site
    ? 'campus'
    : site.project
      ? site.code
      : (destinations[site.id] ?? ['pin', pointCode(site.x), pointCode(site.z)].join('~'))
  const { x, y, z, yaw, pitch, d } = pose
  const heading = Math.atan2(Math.sin(yaw), Math.cos(yaw))
  const view = [x, y, z, heading, pitch, d].map((v, i) => Math.round(v * orbitUnits[i]))
  return live + '#orbit/' + place + '/' + [...view, light, layer, split ?? 'off'].join('~')
}
const integer = (v) => /^-?\d{1,9}$/.test(v)
function readOrbit(place, values) {
  if (!place || !values) return null
  const fields = values.split('~')
  if (fields.length !== 9 || !fields.slice(0, 6).every(integer)) return null
  const [x, y, z, yaw, pitch, d] = fields.slice(0, 6).map((v, i) => Number(v) / orbitUnits[i])
  if (
    x < -550 ||
    x > 350 ||
    y < -210 ||
    y > 150 ||
    z < -320 ||
    z > 365 ||
    Math.abs(yaw) > 3.141594 ||
    pitch < 0.19 ||
    pitch > 1.54 ||
    d < 12 ||
    d > 2200
  )
    return null
  const [light, layer, compare] = fields.slice(6)
  if (!lighting.includes(light)) return null
  const split = compare === 'off' ? null : Number(compare)
  if (split !== null && (!integer(compare) || split < 0 || split > 100)) return null
  const orbit = { pose: { x, y, z, yaw, pitch, d }, light, layer, split }
  const project = projects.find((p) => p.code === place)
  if (project) {
    if (!['base', 'outline'].includes(layer) && !(project.preview && layer === 'design')) return null
    return { mode: 'changes', project, orbit }
  }
  if (!['labels', 'clean'].includes(layer)) return null
  const mode = split === null ? 'aerial' : 'scan'
  if (place === 'campus') return { mode, orbit }
  const site = sites[destinations.indexOf(place)]
  if (site) return { mode, site, orbit }
  const pin = place.split('~')
  if (pin.length !== 3 || pin[0] !== 'pin' || !pin.slice(1).every(integer)) return null
  const px = Number(pin[1]) / 1e6,
    pz = Number(pin[2]) / 1e6
  if (px < bounds[0] || px > bounds[2] || pz < bounds[1] || pz > bounds[3]) return null
  return { mode, orbit, pin: { x: px, z: pz } }
}

export function readLink(hash) {
  if (hash.length > 128 || !hash.startsWith('#')) return null
  const [mode, a, b, rest, extra] = hash.slice(1).split('/')
  if (rest !== undefined) {
    if (mode !== 'inside' || !roomLayout(a, rest) || extra !== undefined) return null
    const building = buildingById(a)
    return building.rooms.has(b) ? { mode, building, room: b, setup: rest } : null
  }
  if (mode === 'inside') {
    if (a === undefined) return { mode }
    const building = buildingById(a)
    const room = building?.previousRooms?.get(b) ?? b ?? building?.entry
    if (building?.rooms.has(room)) return { mode, building, room }
    return null
  }
  if (['visit', 'map'].includes(mode) && a === 'pollinator-garden' && b !== undefined) {
    const site = gardenStops.find((s) => s.bed === b)
    return site ? { mode, site } : null
  }
  if (mode === 'orbit') return readOrbit(a, b)
  if (mode === 'measure' && (a === scanRevision || a === extendedRevision) && b) {
    const pair = /^(0|[1-9]\d{0,5})-(0|[1-9]\d{0,5})(ft|m)$/.exec(b)
    if (!pair || pair[1] === pair[2]) return null
    const indices = [Number(pair[1]), Number(pair[2])]
    const count = a === scanRevision ? primaryCount : combinedCount
    if (indices.some((i) => i >= count)) return null
    return { mode, measurement: { indices, feet: pair[3] === 'ft' } }
  }
  if (mode === 'changes' && a !== undefined && b === undefined) {
    const project = projects.find((p) => p.code === a)
    return project ? { mode, project } : null
  }
  if (mode === 'view' && b === undefined) {
    const shot = a === undefined ? viewpoints[0] : [...viewpoints, ...roomViews].find((s) => s.code === a)
    return shot ? { mode, shot } : null
  }
  if (a === undefined && ['aerial', 'map', 'tour', 'changes', 'scan', 'measure'].includes(mode))
    return { mode }
  if (b === undefined && ['visit', 'aerial', 'map', 'scan', 'measure'].includes(mode)) {
    const site = sites[destinations.indexOf(a)]
    return site ? { mode, site } : null
  }
  if (mode !== 'pin' || ![a, b].every((k) => /^-?\d{1,3}(\.\d{1,6})?$/.test(k))) return null
  const x = Number(a),
    z = Number(b)
  if (x < bounds[0] || x > bounds[2] || z < bounds[1] || z > bounds[3]) return null
  return { mode, x, z }
}
