import { wingPlan } from '../wing-bays.js'

// Each wing and the central pavilion has an independent exterior.
// The shared building frame lets us use the same cut for an indoor
// camera and the simplified furnishings seen through a distant pane.
const parts = ['student-center', 'north-wing', 'south-wing']
export function studentSection(x, z) {
  return x < wingPlan.east + 0.07 && Math.abs(z) > 11.7 ? (z < 0 ? 2 : 3) : 1
}
export function hiddenShell(id, p) {
  return id === 'student-center' ? parts[studentSection(p.x, p.z) - 1] : id
}
export function hiddenSection(shell) {
  return parts.indexOf(shell) + 1
}
export function showBuilding(shell, selected) {
  return shell !== selected && !(selected === 'student-center' && ['student-tower', 'cafe'].includes(shell))
}
