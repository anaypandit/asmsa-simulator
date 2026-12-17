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
]
const live = 'https://anaypandit.github.io/asmsa-simulator/'

export function destinationLink(site) {
  const code = destinations[site.id]
  if (code) return live + '#visit/' + code
  return live + '#pin/' + site.x.toFixed(4) + '/' + site.z.toFixed(4)
}

export const viewpointLink = (shot) => live + '#view/' + shot.code

export function readLink(hash) {
  if (hash.length > 88 || !hash.startsWith('#')) return null
  const [mode, a, b, rest] = hash.slice(1).split('/')
  if (rest !== undefined) return null
  if (mode === 'view' && b === undefined) {
    const shot = a === undefined ? viewpoints[0] : viewpoints.find((s) => s.code === a)
    return shot ? { mode, shot } : null
  }
  if (a === undefined && ['aerial', 'map', 'tour', 'changes', 'scan'].includes(mode)) return { mode }
  if (b === undefined && ['visit', 'aerial', 'map', 'scan'].includes(mode)) {
    const site = sites[destinations.indexOf(a)]
    return site ? { mode, site } : null
  }
  if (mode !== 'pin' || ![a, b].every((k) => /^-?\d{1,3}(\.\d{1,6})?$/.test(k))) return null
  const x = Number(a),
    z = Number(b)
  if (x < bounds[0] || x > bounds[2] || z < bounds[1] || z > bounds[3]) return null
  return { mode, x, z }
}
