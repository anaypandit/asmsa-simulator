// Whittington block, adapted from the City's historical assessment,
// PDF pp. 182–188. The wings of the elevation step at different points
// from the internal partitions. A pair of rooms often spans fewer than
// two of the window groups. Preserve the stack at the north end and
// the narrow blind bay on the courtyard side, even on the upper floors.
const bedroom = ['Former residence room', 'twin']
const suite = ['Former suite', 'twin']
const office = ['Office', 'office']
const study = ['Study room', 'study']

function pair(onHall, prefix, edge, a, b, split, settings = {}) {
  onHall(prefix + '0', bedroom, edge, a, split, { recess: 1, ...settings })
  onHall(prefix + '1', bedroom, edge, split, b, { recess: -1, ...settings })
}

// The façade steps at measured piers. Interior partitions often miss
// these by half a bay, particularly on 1. Clip the exterior to the
// projected partition interval and keep fixtures inside the shallow
// portion of every stepped room. The return faces have no windows.
const elevation = [
  [-46.75, -34.39, 5.95],
  [-34.39, -23.86, 6.35],
  [-23.86, -8.03, 5.98],
  [-8.03, 6.95, 6.78],
  [6.95, 23, 5.98],
  [23, 33.07, 6.36],
  [33.07, 45.84, 5.06],
]
function alongStreet(onHall) {
  return (id, program, z0, z1, settings = {}) => {
    const steps = elevation.filter(([lo, hi]) => lo < z1 && hi > z0)
    const depths = steps.map(([, , x]) => x)
    const edge = Math.max(...depths)
    if (steps.length === 1) {
      onHall(id, program, edge, z0, z1, settings)
      return
    }
    const outline = [[1.39, z0]]
    for (const [lo, hi, x] of steps) outline.push([x, Math.max(z0, lo)], [x, Math.min(z1, hi)])
    outline.push([1.39, z1])
    onHall(id, program, edge, z0, z1, { ...settings, outline, setback: edge - Math.min(...depths) })
  }
}

// Divisions across the long Whittington wall, in hall coordinates
// on pp. 182–188 (decreasing sheet coordinate). See docs/plan-control.csv.
// A single exterior and entry are shared, even where line weights and
// drafting distortions differ. Breaks within the printed line are merged.
const upper = [
  null,
  null,
  [
    -40.65, -34.72, -29.7, -25.11, -20.89, -16.51, -12.26, -8.03, 0.63, 6.25, 10.35, 14.5, 18.7, 23, 27.83,
    33.07, 39.12,
  ],
  [
    -40.53, -34.95, -29.9, -25.3, -20.94, -16.71, -12.33, -8.03, 0.28, 5.96, 10.4, 14.68, 18.71, 23.36,
    27.84, 33.07, 38.75,
  ],
  [
    -40.58,
    -35.31,
    -30.1,
    -25.18,
    -20.87,
    -16.62,
    -12.28,
    -8.03,
    null,
    5.66,
    10.04,
    14.44,
    18.9,
    23.29,
    27.96,
    33.07,
  ],
  [
    -40.05,
    -34.39,
    -29.39,
    -25.17,
    -20.77,
    -16.53,
    -12.02,
    -8.03,
    null,
    6.08,
    10.49,
    14.42,
    18.76,
    23.36,
    27.91,
    33.07,
  ],
  [
    -40.4, -34.94, -31.01, -25.18, -20.73, -16.55, -12.13, -8.03, 0.59, 5.93, 10.41, 14.59, 18.95, 23.23,
    28.03, 33.39,
  ],
  [
    -40.46, -35.11, -29.84, -25.4, -20.99, -16.63, -12.28, -8.03, -3.33, 5.87, 10.35, 14.47, 18.75, 23.18,
    28.02, 33.07,
  ],
]
export function streetRooms(L, onHall) {
  const front = alongStreet(onHall)
  if (L === 1) {
    front('street-0-0', office, -46.75, -40.1)
    front('street-0-1', office, -40.1, -31.95)
    front('street-1-0', study, -31.95, -25.5)
    front('street-1-1', office, -25.5, -19.14)
    front('street-2-0', ['Former workroom', 'office'], -19.14, -12.61)
    front('street-2-1', office, -12.61, -7.58)
    front('office', office, -7.58, -4.434)
    front('visitor', study, 3.228, 10.47)
    front('street-3-1', office, 10.47, 14.73)
    front('street-3-2', office, 14.73, 19.18)
    front('seminar', ['Research seminar', 'classroom'], 19.18, 28.35)
    front('research', ['Research laboratory', 'classroom'], 28.35, 45.84)
    return
  }
  const stops = [-46.75, ...upper[L], 45.84]
  function bays(group, index, first = 0) {
    const [lo, mid, hi] = stops.slice(index, index + 3)
    front('street-' + group + '-' + first, bedroom, lo, mid, { recess: 1 })
    front('street-' + group + '-' + (first + 1), bedroom, mid, hi, { recess: -1 })
  }
  bays(0, 0)
  bays(1, 2)
  bays(2, 4)
  bays(2, 6, 2)
  const [start, divider, end] = stops.slice(8, 11)
  if (divider === null) front('front-suite', ['Front lounge', 'sitting'], start, end)
  else if (L === 7) {
    front('street-study', study, start, divider)
    front('front-suite', suite, divider, end, { suite: true })
  } else {
    front('front-suite', suite, start, divider, { suite: true })
    front('street-suite', bedroom, divider, end)
  }
  bays(3, 10)
  bays(3, 12, 2)
  bays(4, 14)
  if (L < 4) bays(5, 16)
  else front('street-5-0', suite, stops[16], 45.84, { suite: true })
}

// Northern stairs are continuous in the simulator. The assessment
// does not show a consistent descent to the ground floor. The first
// landing and the service volumes next to it are interpolated.
export function courtRooms(L, onHall) {
  onHall('court-n-0-0', ['North stairs', 'stair'], -7.18, -46.75, -42.63, {
    lamps: false,
    stair: true,
    stack: 'former north',
  })
  if (L === 1) {
    onHall('court-n-0-1', ['Former loading bay', 'stores'], -7.18, -42.63, -29.36, { windows: false })
    onHall('court-n-1-1', office, -6.49, -29.36, -24.84)
    onHall('court-n-2-0', office, -6.08, -24.84, -20.18)
    onHall('court-n-2-1', office, -6.08, -20.18, -15.94)
    return
  }
  if (L === 3) onHall('court-n-0-1', suite, -7.18, -42.63, -34.39, { suite: true })
  else {
    onHall('court-n-0-1', bedroom, -7.18, -42.63, -38.96, { recess: 1 })
    onHall('court-n-0-2', bedroom, -7.18, -38.96, -34.39, { recess: -1 })
  }
  pair(onHall, 'court-n-1-', -6.49, -34.39, -23.86, -29.24)
  if (L === 7) pair(onHall, 'court-n-2-', -6.08, -23.86, -15.94, -19.91)
  else onHall('court-n-2-0', L === 6 ? suite : bedroom, -6.08, -23.86, -15.94, { suite: true })

  if (L === 4 || L === 5) onHall('court-s-0', suite, -6.08, 6.44, 15.76, { suite: true })
  else pair(onHall, 'court-s-', -6.08, 6.44, 15.76, 10.96)
  // A crossed-out shaft occupies the interval before the last room.
  onHall('court-s-3', bedroom, -6.08, 18.33, 23)
  pair(onHall, 'court-bay-', -6.56, 23, 33.07, 28.24)
  if (L === 2) {
    onHall('court-end-0', bedroom, -6.91, 33.07, 39.24)
    onHall('court-end-1', bedroom, -6.91, 39.24, 45.84)
  } else onHall('court-end-0', bedroom, -6.91, 38.458, 45.84, { suite: true })
}

export function mainRedirects() {
  const old = new Map()
  for (let n = 1; n <= 7; n++) {
    const prefix = 'l' + n + '-'
    function redirect(from, to) {
      old.set(prefix + from, prefix + to)
    }
    if (n === 1) {
      redirect('street-2-2', 'street-2-1')
      redirect('street-3-0', 'visitor')
      redirect('court-n-0-2', 'court-n-0-1')
      redirect('court-n-1-0', 'court-n-0-1')
      redirect('court-n-1-2', 'court-n-1-1')
      continue
    }
    if (n === 4) redirect('wing-1', 'library')
    if (n === 7) redirect('street-suite', 'front-suite')
    if (n === 2 || n === 3 || n === 6) redirect('street-study', 'front-suite')
    if (n >= 4) redirect('street-5-1', 'street-5-0')
    if (n === 3) redirect('court-n-0-2', 'court-n-0-1')
    redirect('court-n-1-2', 'court-n-1-1')
    if (n < 7) redirect('court-n-2-1', 'court-n-2-0')
    if (n === 4 || n === 5) redirect('court-s-1', 'court-s-0')
    redirect('court-s-2', 'court-s-3')
    redirect('court-bay-2', 'court-bay-1')
    if (n !== 2) redirect('court-end-1', 'court-end-0')
    else redirect('court-end-2', 'court-end-1')
  }
  return old
}

// Pine is angled in the PDF. Projecting its cross-walls onto the long
// axis gives these stations after fitting to the exterior end walls.
// The fourth-floor plate is different. The three upper plates agree
// to within a line width. The bridge stays on the exterior survey axis.
const upperStations = [-15.12, -10.84, -6.93, -3.24, 0.16, 3.76, 7.64, 11.43, 15.28, 18.52, 21.97]
const fourthStations = [-15.12, -11.01, -7.13, -3.44, -0.01, 3.72, 7.23, 10.72, 14.37, 18.06, 21.97]
export function pineRow(L, row) {
  const stations = L === 4 ? fourthStations : upperStations
  const lounge = [null, null, null, null, 5, 7, 3, 1][L]
  for (let i = 0; i < 10; i++) {
    const lo = stations[i],
      hi = stations[i + 1]
    // Doors flank the paired returns at the inside end of each bay.
    const direction = i % 2 ? -1 : 1
    row('street-' + i, bedroom, lo, hi, 1, 'door', { paired: -direction })
    if (L === 4 && i >= 5) {
      if (i === 5) row('lounge', ['Lounge', 'sitting'], lo, stations[8], -1, 'arch')
      if (i === 8) row('mentor', suite, lo, stations[10], -1, 'door', { suite: true })
    } else if (i === lounge) row('lounge', ['Lounge', 'sitting'], lo, hi, -1, 'arch')
    else if (L === 6 && i === 2) row('advising', ['Former counseling office', 'office'], lo, hi, -1)
    else row('court-' + i, bedroom, lo, hi, -1, 'door', { paired: direction })
  }
}
export const pineRedirects = new Map([
  ['l4-court-5', 'l4-lounge'],
  ['l4-court-8', 'l4-mentor'],
  ['l5-court-7', 'l5-lounge'],
  ['l6-court-3', 'l6-lounge'],
])
