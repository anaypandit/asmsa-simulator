import { chapelAxis } from '../layout.js'
import { exit, finish, level, link, room } from './plan.js'

const campus = 'campus'

function chapel() {
  const f = level('chapel', '1', 'Restored chapel', 206.54, 3.01, { main: 'nave', finish: 'stone #9f9485' })
  const tall = { height: 9.31, handmade: true, wall: 'plaster #eeeae2' }
  room(f, 'nave', 'Selig Auditorium', 'vault', [-5.105, -8.95, 5.355, 11.35], tall)
  room(f, 'stage', 'Stage', 'stage', [-3.3, 11.35, 3.55, 14.65], tall)
  room(
    f,
    'lobby',
    'Lobby',
    'chapelLobby',
    [
      [-9.19, 11.35],
      [-3.3, 11.35],
      [-3.3, 14.65],
      [3.55, 14.65],
      [3.55, 11.35],
      [9.24, 11.35],
      [9.24, 16.59],
      [-9.19, 16.59],
    ],
    {
      lamps: false,
      windows: (edge, start, end) => {
        if (edge.dx > -0.95) return false
        return [-7.614, -5.415, 5.225]
          .map((t) => ({ mid: edge.x - t - start, width: 1.224, base: 0.911, head: 2.355, rails: [] }))
          .filter((t) => t.mid > 0.6 && t.mid < end - start - 0.6)
      },
    },
  )
  link(f, 'nave', 'stage', 0, null, 'open')
  for (const t of [-4.125, 4.375]) link(f, 'nave', 'lobby', 1.35, [t, 11.35])
  exit(f, 'lobby', -0.23, 16.59, 1.21)
  return f
}
const auditoriumMain = chapel()
function balcony() {
  const f = level('chapel-balcony', '2', 'Wood gallery', auditoriumMain.base + 3.102, 5.92, {
    main: 'balcony',
    viewOf: auditoriumMain,
  })
  // Match the curve of the rail and the measured offset of the nave.
  room(
    f,
    'balcony',
    'Balcony',
    'balcony',
    [
      [-5.015, -8.95],
      [5.265, -8.95],
      [5.265, -6.617],
      [4.99, -6.617],
      [4.842, -6.259],
      [4.484, -6.111],
      [-4.234, -6.111],
      [-4.592, -6.259],
      [-4.74, -6.617],
      [-5.015, -6.617],
    ],
    { customFloor: true, handmade: true },
  )
  return f
}
export const auditorium = finish({
  id: 'auditorium',
  site: 3,
  name: 'Selig Auditorium',
  short: 'Auditorium',
  group: campus,
  axis: chapelAxis,
  entry: 'nave',
  highlights: ['nave', 'balcony', 'stage', 'lobby'],
  summary:
    'Walk under the gold-edged vault of the former chapel. Turn from the stage to see the wood gallery and its tall lancet window.',
  evidence:
    'The restored auditorium opened in 2022. Contractor photographs guide the arches, fixtures and platform. The seating, lobby geometry and colored glass are interpretations.',
  source: 'https://eastharding.com/education-k12/',
  floors: [auditoriumMain, balcony()],
})
