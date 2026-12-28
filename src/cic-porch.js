import {
  cicDoorLine,
  crossEnd,
  crossStart,
  deckFront,
  hallEdge,
  lobbyGlassEnd,
  highApproach,
  highWalk,
  lobbyDoor,
  lobbyWidth,
  stairJambs,
  stairTransom,
  lowWalk,
  officeBed,
  turnEdge,
  turnEntry,
  turnHeight,
} from './cic-lobby.js'
import { range } from './construction.js'

// A continuous glazed line under the uphill wing, behind the outdoor
// stairs. The upper door looks out over the lower pair. The mullion
// spacing and the soffit behind the projecting hall are estimates.
export function lobbyFace({ wall }, trim) {
  const face = wall('z-', cicDoorLine)
  face.pane(-13.033, 5.064, 195.346, 203.327, {
    columns: 1,
    rails: [197.964, 199.496, highWalk + stairTransom, 202.415],
    tint: '#4b6569',
    trim,
    sill: false,
  })
  for (const x of stairJambs.slice(0, -1))
    face.panel(x, 0.062, 195.346, 203.327, 0.07, trim, undefined, 0.039)
  face.pane((lobbyGlassEnd - 10.465) / 2, lobbyGlassEnd + 10.465, 195.346, 203.327, {
    columns: 6,
    rails: [197.99, 199.496, 202.415],
    trim,
    tint: '#536973',
    sill: false,
  })
  for (const h of [lowWalk, highWalk]) {
    const width = lobbyWidth / 2
    for (const s of [-1, 1]) {
      const t = lobbyDoor + s * width * 0.5
      face.door(t, width - 0.039, h, 2.831, 0.129, trim)
      face.panel(t, width, h + 0.018, h + 0.139, 0.069, '#63645f', undefined, 0.211)
    }
  }
}

// Keep the outdoor frame, light strip and exposed stairs visible from
// inside. Only the glazed backing belongs to the removable building shell.
export function porch(f, art, backRoof, finish) {
  const { box, bar, part, shed, face } = f
  const green = '#63897d',
    shade = '#3f6059',
    ridge = '#7b988b',
    trim = '#494643'
  const head = 203.762
  for (const [left, a, b] of [
    [-15.91, -12.36, -10.112],
    [-11.586, -10.112, -9.196],
    [-15.91, -9.196, cicDoorLine],
  ]) {
    shed(left, hallEdge + 0.03, a, b, head, backRoof, green, art.simple)
    box(left, hallEdge + 0.03, a, b, head - 0.059, head + 0.027, shade)
  }
  // A ribbed post stands free of the glazing in the school's dusk photo.
  box(-15.916, -15.376, -12.36, -10.112, 195.075, head, green)
  range(-12.305, -10.146, 6, (v) => {
    part(-15.362, v, 199.447, 0.039, 0.041, 8.727, shade)
    part(-15.931, v, 199.447, 0.034, 0.043, 8.727, ridge)
  })
  range(-15.88, hallEdge - 0.13, 28, (u) => {
    const h = backRoof(u) - head
    part(u, -12.371, head + h / 2, 0.041, 0.067, h, shade)
  })
  box(-15.389, -15.311, -12.179, -12.027, 197.614, head, '#c8ae81')
  box(-15.312, -15.264, -12.131, -12.051, 197.628, head, '#ffe6a2', art.light)
  box(-15.324, hallEdge - 0.07, -12.131, -12.051, head - 0.091, head - 0.056, '#ffe6a2', art.light)
  // The shadow line and deep fascia below the rail are also visible
  // through the stair glazing. The street side has a similar reveal.
  box(crossEnd, hallEdge, -12.096, cicDoorLine, 198.408, highWalk - 0.174, '#736e65')
  box(crossEnd, hallEdge, -12.104, -12.084, 198.412, highWalk - 0.149, '#49494c', art.wave)
  box(crossEnd, hallEdge, -12.107, deckFront, highWalk - 0.157, highWalk - 0.024, '#958370')
  box(crossEnd, hallEdge, -12.09, -12.039, 198.363, 198.415, '#ffe6a3', art.light)
  for (const x of [-9.801, -7.056]) {
    part(x, -10.58, 198.384, 0.168, 0.168, 0.051, '#fff2ce', art.light)
    part(x, -10.58, head - 0.078, 0.182, 0.182, 0.047, '#fff2ce', art.light)
  }
  // The opening in the roof lets the scan reach the turning landing.
  // Above the broad seats the last flight runs across the line of sight.
  box(turnEntry, crossStart, turnEdge, cicDoorLine, 194.84, turnHeight - 0.146, '#a39888', finish)
  // The dusk view shows a continuous soffit beneath the upper flight.
  const bottom = (x, v, y) => [x, v, y - 0.203]
  const a = bottom(crossStart, turnEdge, turnHeight),
    b = bottom(crossEnd, turnEdge, highWalk),
    c = bottom(crossEnd, cicDoorLine, highWalk),
    d = bottom(crossStart, cicDoorLine, turnHeight)
  const raised = ([x, z, y]) => [x, z, y + 0.189]
  face([a, b, c, d], '#b5a896', finish)
  for (const [p, q] of [
    [a, b],
    [c, d],
  ])
    face([p, q, raised(q), raised(p)], '#ab9e8c', finish)
  highApproach({
    slab(a, b, u, v, y) {
      box(a, b, u, v, y - 0.188, y, '#d2c6b2', finish)
      if (y > turnHeight && a < crossEnd) box(a - 0.001, a + 0.047, u, v, y - 0.021, y + 0.001, '#e0d5bf')
    },
    rail: (a, b, w) => bar(a, b, w, trim, w > 0.05 ? 'cyl' : 'box'),
  })
  // Low buff masonry and a thin stone cap under the office strip.
  const { left, right, front, top } = officeBed
  box(left, right, front, cicDoorLine, 193.451, top - 0.083, '#b68e6c', art.masonry)
  box(left, right, front + 0.167, cicDoorLine, top - 0.089, top - 0.068, '#674f3c')
  box(left, right + 0.023, front - 0.026, front + 0.198, top - 0.087, top, '#d2bd9b')
  box(right - 0.182, right + 0.023, front + 0.198, cicDoorLine, top - 0.087, top, '#d2bd9b')
}
