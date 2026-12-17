import { projects } from './changes.js'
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

export function destinationLink(site) {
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

export function readLink(hash) {
  if (hash.length > 88 || !hash.startsWith('#')) return null
  const [mode, a, b, rest] = hash.slice(1).split('/')
  if (rest !== undefined) return null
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
    const shot = a === undefined ? viewpoints[0] : viewpoints.find((s) => s.code === a)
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
