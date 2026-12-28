import { DoubleSide } from 'three'
import { frame, range, span } from './construction.js'

// The church turns another 6.4 degrees from the avenue. Both roof normals
// put the local angle near 0.2285 radians. Keep the three measured envelopes
// for the walk boundary and overhead camera, including the low south end.
export const church = { x: 170, z: 42, a: 0.2285 }
const north = [church, -10.026, 10.645, -7.253, 5.331, 201.08, '#f2fff4']
const middle = [church, -11.116, 10.689, 5.328, 21.323, 201.08, '#effdf2']
const south = [church, -13.197, 10.66, 21.32, 33.331, 197.344, '#ecf8ef']
export const educationWing = [north, middle, south]

// Two groups of three narrow lights face the CIC in ASMSA's DSC1_0175.
// Sill returns cluster near 193.8 and 197.1 m. Their spacing changes at
// each step in the wall. Sash divisions and the far end are estimates.
const stone = '#e2dfd4',
  bronze = '#383935',
  sill = '#cecabe'
export function educationWall(art, f, section, base) {
  const [, u, back, start, end, top, color] = section
  const depth = 0.238
  const wall = f.wall('x-', u + depth)
  const blocks = (a, b, low, high) => f.box(u, u + depth, a, b, low, high, color, art.fieldstone)
  f.box(u + depth, back, start, end, base, top - 0.21, color, art.fieldstone)
  const slots =
    section === north
      ? [-3.86, -2.336, -0.812, 1.04, 2.564, 4.088]
      : section === middle
        ? [7.61, 10.526, 13.457, 15.991, 18.863]
        : [22.114, 24.19, 25.714, 28.16, 29.684, 31.208]
  const width = section === middle ? 1.283 : 0.862
  let bottom = base
  for (const low of section === south ? [193.738] : [193.728, 197.032]) {
    const high = low + 1.881
    blocks(start, end, bottom, low)
    let from = start
    for (const t of slots) {
      if (section === middle && low < 196 && t === slots.at(-1)) continue
      const a = t - width / 2,
        b = t + width / 2
      blocks(from, a, low, high)
      // Recess the entire sash behind the masonry so the jambs occlude
      // the outer edges of the panes at the oblique view from the office.
      const glass = section === north || (section === middle && low > 196) ? art.darkGlass : art.glass
      wall.panel(t, width, low, high, 0.034, '#374142', glass, 0.024)
      for (const z of [a, b]) wall.panel(z, 0.084, low, high, 0.099, bronze)
      if (section === middle) wall.panel(t, 0.048, low, high, 0.109, bronze)
      for (const h of [low + 0.028, high - 0.028]) wall.panel(t, width, h - 0.029, h + 0.029, 0.106, bronze)
      wall.panel(t, width, low + 0.493, low + 0.561, 0.121, '#6c6a60')
      wall.panel(t, width + 0.146, low - 0.115, low, depth + 0.094, sill)
      wall.panel(t, width + 0.162, high, high + 0.133, depth + 0.044, stone)
      from = b
    }
    blocks(from, end, low, high)
    bottom = high
  }
  blocks(start, end, bottom, top - 0.21)
  const front = f.wall('x-', u)
  front.panel((start + end) / 2, end - start, top - 0.449, top - 0.306, 0.083, sill)
  if (section === middle) {
    for (const t of [5.811, 20.728]) {
      front.panel(t, 0.827, base, top - 0.275, 0.201, '#f5fff6', art.fieldstone)
      front.panel(t, 0.922, top - 0.404, top - 0.255, 0.265, stone)
    }
    sideDoor(f)
  }
  if (section === north) stair(f)
}

// A thin paved apron starts flush with the sidewalk and rises slightly
// over the grass. Keep the sides closed on the sloping verge.
function apron(f, start, end, a, b, height) {
  const point = (u, v) => {
    const y = f.grade(u, v)
    return [u, v, u === start ? y + 0.013 : Math.min(height, y + 0.087)]
  }
  const foot = ([u, v, h]) => [u, v, h - 0.159]
  const n = Math.ceil((end - start) / 0.516)
  for (let i = 0; i < n; i++) {
    const p = start + ((end - start) * i) / n,
      q = start + ((end - start) * (i + 1)) / n
    f.face([point(p, a), point(p, b), point(q, b), point(q, a)], '#c7c5bf')
    for (const v of [a, b]) {
      const A = point(p, v),
        B = point(q, v)
      f.face([A, foot(A), foot(B), B], '#b3afa7')
    }
  }
}

// The short flight next to the sanctuary rises back toward the wing.
// The shallow cover follows the ledge returns at 196.2–196.4 m.
function stair(f) {
  const { box, bar, wall } = f
  const top = 192.856
  apron(f, -11.594, -7.723, -11.836, -10.376, 191.895)
  box(-10.051, -7.718, -8.581, -7.225, 191.45, top, '#bfbab0')
  for (let i = 0; i < 6; i++) {
    const z = -10.411 + i * 0.305
    box(-10.051, -7.718, z, z + 0.307, 191.431, top - (6 - i) * 0.153, '#c8c4bd')
  }
  const door = wall('z-', -7.253)
  door.door(-8.894, 1.517, top, 2.667, 0, bronze)
  box(-10.179, -7.725, -8.816, -7.208, 196.14, 196.311, '#686961')
  box(-10.158, -7.732, -8.794, -7.239, 196.054, 196.146, stone)
  for (const x of [-9.957, -7.906]) {
    bar([x, -8.54, top], [x, -8.54, 196.066], 0.078, bronze)
    bar([x, -10.261, 191.923], [x, -10.261, 192.92], 0.048, bronze)
    bar([x, -10.261, 192.92], [x, -8.534, 193.78], 0.055, bronze)
    bar([x, -8.534, 193.78], [x, -7.25, 193.78], 0.055, bronze)
  }
}

// A second landing near the change in roof height. The rail top is
// about 0.9 m above the flat slab in the March 2025 returns.
function sideDoor(f) {
  const { box, wall, bar } = f
  const u = middle[1],
    top = 192.856
  apron(f, -15.315, -13.563, 19.769, 20.951, 192.278)
  box(-12.87, u, 17.29, 20.945, 192.1, top, '#b5b1a8')
  const face = wall('x-', u)
  face.door(18.863, 1.726, top, 2.617, 0.02, bronze)
  face.panel(18.863, 2.149, 195.556, 195.674, 1.187, '#656961')
  face.panel(18.863, 2.094, 195.491, 195.561, 1.149, stone)
  for (const v of [17.823, 19.903]) bar([u + 0.017, v, 196.205], [u - 1.08, v, 195.647], 0.047, bronze)
  span(17.338, 19.746, 3, (z) => bar([-12.803, z, top], [-12.803, z, 193.766], 0.043, bronze))
  for (const y of [193.265, 193.766]) {
    bar([-12.803, 17.338, y], [-12.803, 19.746, y], 0.045, bronze)
    bar([-12.803, 17.338, y], [u, 17.338, y], 0.045, bronze)
  }
  for (let i = 0; i < 3; i++)
    box(-13.59 + 0.241 * i, -13.348 + 0.241 * i, 19.771, 20.951, 192.012, 192.393 + 0.154 * i, sill)
}

// The National Register records a large round-arched window on each
// side. On the west the low sill and three broad lights are visible
// from the lesson room. Retain the original spring line and arch radius.
export function westGlass(c, arch) {
  const x = -7.728,
    t = -15.548,
    width = 5.873
  const face = c.wall('x-', x)
  arch(c, 'x-', x, t, width, 193.773, 9.631, '#394849', [-1 / 3, 1 / 3])
  range(t - width / 2, t + width / 2, 3, (z, i) => {
    face.panel(z, 1.889, 193.825, 200.419, 0.063, ['#344144', '#3f4d4c', '#354244'][i])
    face.panel(z, 1.889, 193.842, 195.459, 0.072, '#303d3f')
  })
  for (const h of [195.472, 197.127, 198.786]) face.panel(t, width, h, h + 0.081, 0.121, '#747973')
  for (const s of [-1, 1]) face.panel(t + s * (width / 6), 0.118, 193.787, 203.145, 0.157, '#b6b7ad')
  face.panel(t, width + 0.474, 193.587, 193.792, 0.308, stone)
  // Radial limestone blocks above the moulding.
  const radial = (a, r) => [...face.uv(t + Math.cos(a) * r, 0.104), 200.467 + Math.sin(a) * r]
  range(0, Math.PI, 21, (angle, i) => {
    const a = angle - 0.071,
      b = angle + 0.071
    c.face(
      [radial(a, 3.012), radial(b, 3.012), radial(b, 3.293), radial(a, 3.293)],
      ['#c6c2b8', '#bcb7ae', '#d5d1c4', '#c5bfb6'][i % 4],
    )
  })
}

// Use the nursery's existing low, broad-leaf form. Size each clump
// independently to stay inside the verge as the sidewalk converges.
export function wingHedges(art) {
  const { part, grade } = frame(art, church)
  // Use solid centres for the shadow pass. Individual leaves use their
  // baked vertex shading without adding shadow casters or passes.
  const foliage = art.leaves.clone()
  foliage.vertexColors = true
  foliage.side = DoubleSide
  foliage.userData.skipShadow = true
  const greens = ['#75944c', '#678344', '#79974e', '#739249', '#6d8f45']
  for (const [u, start, end, n, h, depth] of [
    [-10.026, -6.59, -1.24, 6, 1.167, 1.032],
    [-10.026, -0.76, 4.881, 6, 1.294, 1.327],
    [-11.116, 5.577, 7.942, 3, 1.028, 0.988],
    [-13.197, 27.562, 30.768, 3, 1.029, 1.22],
  ]) {
    range(start, end, n, (v, i) => {
      const w = Math.min(depth, 0.558 + 0.114 * (v + 6.59)),
        x = u - w * 0.428,
        y = grade(x, v) - 0.074,
        height = h + 0.071 * Math.sin(v * 2.41),
        angle = (i % 2 ? Math.PI : 0) + 0.127 * Math.sin(v * 7.3)
      part(x, v, y + height * 0.441, w * 0.612, 1.012, height * 0.793, '#2e4221', art.simple, angle, 'ball')
      part(x, v, y, w, 1.589, height, greens[i % greens.length], foliage, angle, 'bramble')
    })
  }
}
