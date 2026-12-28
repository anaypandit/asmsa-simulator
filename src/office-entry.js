import { courtStair, stepAxis } from './path-stairs.js'
import { frame, span } from './construction.js'
import { streetPorch, lawnPorch } from './layout.js'

// Coordinates in local campus metres. The return across Pine is parallel
// to the street here. Two photographs from opposite sides resolve the
// different pane counts and the shorter row of shades on the front.
export const officeGlazing = [
  { side: 'z+', plane: 45.79, from: 1.69, to: 7.624, columns: 6, reach: 0.494 },
  { side: 'x+', plane: 8.213, from: 42.084, to: 45.066, columns: 3, reach: 0.531 },
  { side: 'x-', plane: -0.16, from: 36.676, to: 44.117, columns: 8, reach: 0.837 },
]
// Carry the west glass down beside the parallel outside stair. Reuse
// the same stepped sills from both sides. The lower stops are estimates.
export const pineLights = []
const west = officeGlazing.find((g) => g.side === 'x-')
const bay = (west.to - west.from) / west.columns
for (let i = 0; i < west.columns; i++) {
  const start = west.from + i * bay
  const base = 206 + courtStair(stepAxis, start) + 0.048
  const top = 205.126
  if (top - base < 0.219) continue
  pineLights.push({
    center: start + bay / 2,
    width: bay - 0.052,
    base,
    top,
    rails: base < 204 ? [204.177] : [],
  })
}
// The highest row is close to the soffit. Airborne returns are strongest
// on the sloped tops of the shelves, so draw their outer lips below this.
export const officeShelves = [207.671, 208.859, 211.321, 212.901]

// Estimated centres in the clock-tower wing's own frame. The upper
// end pair is narrower and clears a raised ledge. See the two
// independent readings in test/office-screen.test.js.
export const officeVents = [
  ...Array.from({ length: 8 }, (_, j) => ({
    u: 3.334 - 1.45 * j,
    width: 0.687,
    sill: 205.943,
    head: 206.575,
  })),
  ...[-8.887, -9.848].map((u) => ({ u, width: 0.553, sill: 206.162, head: 206.764 })),
]
export const highScreenEnd = -8.003

// Five equal bays. Two door leaves occupy the west pair, below a
// single transom. Use the same layout indoors and outside.
const mid = 2.986,
  pitch = 5.059 / 5
export const lawnFront = {
  z: 29.67,
  mid,
  width: pitch * 5,
  door: mid - pitch * 1.5,
  opening: pitch * 2,
  sill: 205.72,
  rail: 207.883,
  head: 208.559,
}
// The fan centres are offset from their wall fittings. Only the
// fittings sit in the narrow masonry gaps, visible especially in D.
export const wallFittings = [2.431, 0.941, -0.737, -1.936, -3.889, -5.162, -6.55, -7.902]
const bronze = '#908773',
  silver = '#b6c0bf',
  reveal = '#514c42',
  dark = '#6b6457'

export function shelf(wall, mid, width, columns, y, reach, left = false) {
  const from = mid - width / 2,
    to = mid + width / 2
  // Shallow box section and a projecting rim, joined to the vertical
  // mullions by outriggers. The uphill shelves reach farther out.
  const drop = left ? 0.084 : 0.05
  const actual = reach + 0.083
  for (let j = 1; j <= 6; j++) {
    const a = (j - 0.48) / 6
    wall.panel(
      mid,
      width + 0.15,
      y - 0.079 - drop * a,
      y - drop * a,
      actual / 7.82,
      silver,
      undefined,
      (actual * (j - 1)) / 6,
    )
  }
  wall.panel(
    mid,
    width + 0.197,
    y - drop - 0.114,
    y - drop + 0.01,
    0.067,
    '#d3d5cc',
    undefined,
    actual - 0.047,
  )
  span(from, to, columns, (t, i) => {
    if (i % 2 === 1 && i !== columns) return
    wall.panel(t, 0.041, y - 0.165, y - 0.079, actual, dark)
  })
}

export function officeEntry(art) {
  const G = frame(art)
  const { simple, masonry } = art
  // Stone facing stops at a horizontal sill below the metal head. The
  // seams of the upper panels run to the sloping cap, even at the corner.
  const top = (_, z) => 211.935 + 0.08349 * z
  G.shed(-0.16, 8.213, 29.67, 45.79, 200.53, top, '#e6d5b9', masonry)
  G.shed(-0.182, 8.228, 29.647, 45.812, 213.043, top, '#b9ad92', simple)
  G.box(-0.196, 8.249, 29.628, 45.828, 212.991, 213.061, '#a8987b')
  G.box(-0.179, 8.235, 29.657, 45.812, 209.787, 209.959, '#c6ab85', masonry)
  G.box(-0.174, 8.231, 29.85, 45.81, 200.495, 205.69, '#c1ae8d', art.buffBrick)
  for (const x of [-0.183, 8.232]) {
    const face = G.wall(x < 0 ? 'x-' : 'x+', x)
    span(29.743, 45.737, 8, (t) => face.panel(t, 0.015, 213.056, top(0, t) - 0.073, 0.012, bronze))
  }
  // The projecting end wall of the long wing aligns with the laser
  // returns at u = -11.41. A recessed glazed strip joins it to this block.
  G.shed(
    8.09,
    10.811,
    34.033,
    39.281,
    200.53,
    (x, z) => 214.177 + 0.08586 * (0.5 * (x - 18) + 0.866 * (z - 29)),
    '#dbcaad',
    masonry,
  )
  const join = G.wall('z+', 39.281)
  join.panel(9.422, 2.348, 201.372, 213.253, 0.049, '#a8aaa3')
  for (const [lo, hi] of [
    [201.52, 205.297],
    [205.762, 209.64],
    [210.037, 213.19],
  ]) {
    join.pane(9.422, 2.249, lo, hi, {
      columns: 3,
      trim: silver,
      tint: '#406573',
      offset: 0.047,
      reveal: 0.063,
      frame: 0.058,
      rails: [lo + (lo > 209 ? 1.46 : 2.112), hi - 0.79],
      sill: false,
    })
  }
  const street = G.wall('z+', 45.79)
  span(0.068, 8.027, 4, (t) =>
    street.panel(t, 0.015, 213.056, top(0, 45.79) - 0.035, 0.013, bronze, simple, 0.022),
  )
  const blue = '#557381'
  for (const { side, plane, from, to, columns, reach } of officeGlazing) {
    const wall = G.wall(side, plane)
    const mid = (from + to) / 2
    const width = to - from
    const left = side === 'x-'
    const streetward = side === 'z+'
    const pane = (lo, hi, dividers) => {
      wall.pane(mid, width, lo, hi, {
        columns,
        rails: dividers,
        trim: silver,
        tint: blue,
        reveal: 0.068,
        frame: 0.058,
        sill: false,
        offset: 0.034,
      })
    }
    pane(205.719, 208.864, [207.649])
    pane(209.947, 212.918, [211.312, 212.146])
    wall.panel(mid, width + 0.08, 208.896, 209.911, 0.082, streetward ? '#888c92' : '#8a908f')
    wall.panel(mid, width + 0.127, 209.908, 209.952, 0.114, reveal)
    wall.panel(mid, width + 0.098, 205.131, 205.693, 0.109, '#8c8e8c')
    for (const y of officeShelves) {
      if (left && y < 208) continue
      shelf(wall, mid, width, columns, y, reach, left)
    }
    if (!left) pane(201.566, 205.126, [204.177])
    else
      for (const light of pineLights)
        wall.pane(light.center, light.width, light.base, light.top, {
          rails: light.rails,
          trim: silver,
          tint: blue,
          reveal: 0.068,
          frame: 0.058,
          sill: false,
          offset: 0.034,
        })
  }

  // A dark circular inset is visible in the masonry. Use a plain disk
  // where the school photograph does not resolve the emblem.
  street.panel(0.863, 1.35, 208.962, 210.312, 0.045, '#81735d', simple, 0.044, 'disk')
  street.panel(0.863, 1.251, 209.012, 210.263, 0.038, '#d9d2bd', simple, 0.099, 'disk')
  street.panel(0.863, 1.17, 209.052, 210.222, 0.032, '#4e5351', simple, 0.15, 'disk')
  street.door(4.556, 2.059, 201.529, 2.745, 0.146, silver)
  // Courtyard lobby, one level higher and partly in the shade of the wing.
  const { z, mid, width, door, opening, sill, rail, head } = lawnFront
  const lobby = G.wall('z-', z)
  const glazing = { trim: silver, tint: '#657983', frame: 0.059, sill: false }
  lobby.pane(mid, width, 210.07, 212.875, { ...glazing, columns: 5, rails: [211.373, 212.246] })
  lobby.pane(mid + pitch, 3 * pitch, sill + 0.055, head, { ...glazing, columns: 3, rails: [rail] })
  lobby.pane(door, opening, rail, head, { ...glazing, offset: 0.021 })
  lobby.pane(door, opening, sill, rail, {
    ...glazing,
    columns: 2,
    frame: 0.087,
    tint: '#223e45',
    offset: 0.031,
  })
  lobby.panel(door, opening + 0.087, sill, sill + 0.166, 0.143, silver, simple, 0.03)
  for (const side of [-1, 1]) {
    const u = door + side * 0.124
    lobby.panel(u, 0.033, sill + 0.792, sill + 1.284, 0.049, '#d6d3c2', simple, 0.19)
    for (const y of [sill + 0.829, sill + 1.251])
      lobby.panel(u, 0.033, y - 0.016, y + 0.016, 0.093, silver, simple, 0.103)
  }
  for (const t of [-0.5, 0.5]) {
    const x = door + t * pitch
    lobby.panel(x, 0.923, 206.565, 206.646, 0.042, '#b9b7ae', simple, 0.141)
    lobby.panel(x, 0.913, rail - 0.097, rail - 0.041, 0.043, '#6b726c', simple, 0.129)
  }
  lobby.panel(door, opening + 0.083, rail - 0.041, rail + 0.042, 0.145, silver, simple, 0.045)
  for (const y of [205.7, 209.98]) lobby.panel(mid, width + 0.082, y + 2.92, y + 4.064, 0.109, '#b5aea2')
  for (const h of [211.384, 212.934]) shelf(lobby, mid, width + 0.031, 5, h, 0.682)
  // The upper lobby band is a series of separate facing panels.
  // The lower door pair is recessed under a dark ribbed canopy.
  const panelMid = 2.986
  span(0.431, 5.54, 5, (t) => lobby.panel(t, 0.018, 208.638, 209.744, 0.029, '#787b79', simple, 0.105))
  lobby.panel(panelMid, 5.147, 209.729, 209.771, 0.088, '#706d66', simple, 0.071)
  lobby.panel(panelMid, 5.153, 209.771, 210.008, 0.059, '#a5a29c', simple, 0.086)
  lobby.panel(panelMid, 5.142, 210.006, 210.073, 0.097, '#8b8b89', simple, 0.063)
  for (const [x, z] of [
    [0.144, 29.622],
    [5.845, 29.56],
  ]) {
    G.box(x - 0.089, x + 0.082, z - 0.176, z, 205.41, 213.789, '#625d55')
    G.bar([x, z - 0.056, 213.738], [x, z - 0.838, 214.317], 0.165, '#8f8980')
  }
  span(0.42, 5.48, 10, (x) =>
    G.bar(
      [x, 29.622, lawnPorch(x, 29.622) - 0.196],
      [x, 27.572, lawnPorch(x, 27.572) - 0.196],
      0.042,
      '#79736c',
    ),
  )
  for (const wall of [street, lobby]) {
    const view = wall === street
    const mid = view ? 4.442 : 2.986
    const width = view ? 7.157 : 5.059
    for (let j = 0; j < 5; j++) {
      const [x, z] = wall.uv(mid + ((j - 2) * width) / 5.188, view ? 1.568 : 1.745)
      G.part(
        x,
        z,
        view ? streetPorch(x, z) - 0.211 : lawnPorch(x, z) - 0.205,
        0.209,
        0.209,
        0.045,
        '#fffdf4',
        art.light,
        0,
        'cyl',
      )
    }
  }
}

// The two long faces have different schedules. On the lawn side the
// wide pair is by the west turn, followed by three single bays. The
// separate transomed opening is at court level only. Share dimensions
// across the facade and room compiler so glass stays in its reveal.
export const officeCourtBays = [
  { u: -8.728, width: 1.446, count: 2 },
  { u: -2.855, width: 0.858, count: 1 },
  { u: 0.121, width: 0.858, count: 1 },
  { u: 3.113, width: 0.858, count: 1 },
]
export const officeCourtRows = [
  [206.456, 207.802, 208.556],
  [210.86, 212.052, 212.954],
]
export const courtInset = { u: 4.814, width: 0.99, base: 205.72, rail: 207.864, head: 208.79 }

// The change in depth faces the street. The lower photo from across
// Pine shows the glazing wrapping one return and ending before the other.
export const pineGlazing = [
  { v: 8.65, from: -11.406, to: -3.356, small: [-9.288], large: [-5.397, 3.041, 3] },
  { v: 6.43, from: -3.356, to: 5.748, small: [-1.79, 1.157, 4.165] },
  { v: 4.032, from: 5.748, to: 12.46, small: [], large: [10.239, 3.902, 4] },
]
export function officeWing(art, F) {
  const lowGreen = '#657c67',
    rib = '#6d7179',
    spandrel = '#92949b'
  const wide = (wall, mid, width, count, reach) => {
    wall.panel(mid, width + 0.15, 205.808, 213.185, 0.087, spandrel)
    for (const [a, b, dividers] of [
      [205.895, 209.255, [207.672, 208.823]],
      [209.978, 213.16, [211.336, 212.389]],
    ]) {
      wall.pane(mid, width, a, b, {
        columns: count,
        rails: dividers,
        offset: 0.118,
        trim: silver,
        frame: 0.054,
        sill: false,
      })
    }
    wall.panel(mid, width + 0.11, 209.217, 209.93, 0.044, spandrel, art.simple, 0.098)
    wall.panel(mid, width + 0.14, 209.914, 209.987, 0.058, dark, art.simple, 0.123)
    for (const y of officeShelves) shelf(wall, mid, width, count, y + 0.058, reach)
  }
  for (const { v, from, to, small, large } of pineGlazing) {
    const wall = F.wall('z+', v)
    const t = (from + to) / 2
    const top = 214.228 + v * 0.08586
    wall.panel(t, to - from, 213.19, top, 0.053, '#b7a587')
    const panelCount = Math.ceil((to - from) / 1.378)
    span(from + 0.04, to - 0.04, panelCount, (q) =>
      wall.panel(q, 0.012, 213.219, top - 0.056, 0.068, bronze),
    )
    wall.panel(t, to - from, 211.011, 213.274, 0.065, rib, art.wave)
    wall.panel(t, to - from + 0.022, 210.985, 211.026, 0.116, dark)
    if (large) wide(wall, ...large, 0.621)
    for (const x of small) {
      wall.panel(x, 1.338, 205.908, 211.122, 0.104, lowGreen, art.wave)
      for (const y of [206.811, 211.09]) {
        const tall = y > 210
        const end = y + (tall ? 1.961 : 1.811)
        wall.pane(x, 1.233, y, end, {
          columns: 2,
          offset: 0.112,
          trim: silver,
          frame: 0.042,
          rails: [end - 0.492],
          sill: false,
        })
        wall.panel(x, 1.303, y - 0.049, y - 0.022, 0.158, dark)
      }
      for (const side of [-1, 1]) wall.panel(x + 0.669 * side, 0.041, 205.914, 213.077, 0.126, '#959994')
    }
  }
  // White shelves wrap the first outside corner. The next setback
  // exposes a blank brick wall, apart from a small grille.
  const inner = F.wall('x+', -3.356)
  wide(inner, 7.685, 1.289, 2, 0.405)
  const outer = F.wall('x+', 5.748)
  outer.panel(5.23, 2.42, 211.012, 213.2, 0.059, rib, art.wave)
  outer.panel(5.23, 2.42, 213.2, 214.567, 0.041, '#b6a384')
  outer.panel(5.217, 0.234, 208.857, 209.124, 0.042, '#74695c', art.wave)
  // Light-and-dark jambs on the side of the projecting bay.
  const left = F.wall('x-', -11.406)
  left.panel(6.769, 3.737, 211.023, 213.158, 0.059, rib, art.wave)
  left.panel(6.769, 3.737, 213.158, 214.593, 0.053, '#ad9b79')
  left.panel(6.769, 3.737, 213.122, 213.176, 0.081, '#756956')
  left.panel(6.17, 0.396, 213.361, 213.743, 0.092, '#9e906f')
  for (const t of [213.444, 213.549]) {
    left.panel(6.17, 0.267, t, t + 0.063, 0.105, '#483e31')
    left.panel(6.17, 0.297, t + 0.062, t + 0.092, 0.139, '#afa27d')
  }
  left.panel(7.368, 0.34, 202.912, 203.273, 0.053, '#6e665c', art.wave)
}
