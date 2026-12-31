import { ground, datum } from './elevation.js'
import { roofCuts } from './roof-edges.js'
import { coordinates } from './standing-seam.js'
import { world, origin } from './layout.js'
import { officeSpacing } from './office-roof.js'
import { facets } from './roofs.js'

export const colors = {
  buff: '#dfcba6',
  limestone: '#ece1ca',
  sandstone: '#bd8e60',
  trim: '#e4dfcf',
  bronze: '#524b43',
  graphite: '#364047',
  aluminum: '#a1a29c',
  cap: '#c3c0b6',
  blue: '#4a707e',
  green: '#607873',
  dark: '#202e32',
  zinc: '#6f7979',
}
const C = colors
export function range(start, end, count, fn) {
  for (let i = 0; i < count; i++) fn(start + ((i + 0.5) * (end - start)) / count, i)
}
export function span(from, to, count, fn) {
  for (let i = 0; i <= count; i++) fn(from + ((to - from) * i) / count, i)
}
// Local drawing coordinates are (u,v,NAVD88 height). Walls use the
// unrotated coordinate along the face and a positive outward offset.
export function frame(art, axis = origin) {
  const { shape, beam, poly, simple, masonry, glass } = art
  function point(u, v, y) {
    const [x, z] = world(axis, u, v)
    return [x, y - datum, z]
  }
  const grade = (u, v) => ground(...world(axis, u, v)) + datum
  function part(u, v, y, w, d, h, col, material = simple, turn = 0, type = 'box', pitch = 0, roll = 0) {
    if (w <= 0 || d <= 0 || h <= 0) return
    shape(type, ...point(u, v, y), w, h, d, col, axis.a + turn, material, pitch, roll)
  }
  function box(u1, u2, v1, v2, low, high, col, mat = simple) {
    part((u1 + u2) / 2, (v1 + v2) / 2, (low + high) / 2, u2 - u1, v2 - v1, high - low, col, mat)
  }
  function face(points, col, material = simple) {
    poly(
      points.map((q) => point(...q)),
      col,
      material,
    )
  }
  function bar(a, b, w, col, type = 'box', mat = simple) {
    beam(point(...a), point(...b), w, col, type, mat)
  }
  // A solid wall with a sloped top for a shed roof. Ends and sides
  // meet the underside of the fascia so no brick floats through a roof.
  function shed(u1, u2, v1, v2, low, high, col, mat = masonry) {
    const corners = [
      [u1, v1],
      [u2, v1],
      [u2, v2],
      [u1, v2],
    ]
    for (let i = 0; i < 4; i++) {
      const A = corners[i],
        B = corners[(i + 1) % 4]
      const sample = (t) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]
      // A single quad would bridge the two high corners where the roof
      // changes slope, cutting through the valley of the Student Center.
      const error = high(...sample(0.5)) - (high(...A) + high(...B)) * 0.5
      const n = Math.abs(error) > 0.014 ? Math.ceil(Math.hypot(A[0] - B[0], A[1] - B[1])) : 1
      for (let j = 0; j < n; j++) {
        const a = sample(j / n),
          b = sample((j + 1) / n)
        face(
          [
            [...a, low],
            [...a, high(...a)],
            [...b, high(...b)],
            [...b, low],
          ],
          col,
          mat,
        )
      }
    }
  }
  function wall(side, k) {
    const across = side[0] === 'x',
      sign = side[1] === '+' ? 1 : -1
    const angle = across ? (sign * Math.PI) / 2 : sign === 1 ? 0 : Math.PI
    function uv(t, q = 0) {
      return across ? [k + sign * q, t] : [t, k + sign * q]
    }
    function panel(t, w, y1, y2, depth, col, mat = simple, offset = 0, type = 'box', roll = 0) {
      part(
        ...uv(t, offset + depth * 0.5),
        (y1 + y2) * 0.5,
        w,
        depth,
        y2 - y1,
        col,
        mat,
        angle,
        type,
        0,
        roll,
      )
    }
    function rod(t1, y1, t2, y2, offset, w, col, type = 'box') {
      bar([...uv(t1, offset), y1], [...uv(t2, offset), y2], w, col, type)
    }
    function pane(
      t,
      w,
      y1,
      y2,
      {
        columns = 1,
        rows = 1,
        rails = [],
        trim = C.graphite,
        tint = C.blue,
        reveal = 0.07,
        offset = 0,
        sill = true,
        frame = 0.062,
      } = {},
    ) {
      // Layer the glazing, dark gasket, visible mullions and a sill.
      panel(t, w + 0.056, y1 - 0.03, y2 + 0.03, 0.036, '#293336', simple, offset - 0.02)
      panel(t, w, y1, y2, 0.033, tint, glass, offset + 0.011)
      const at = offset + 0.039
      span(t - w * 0.5, t + w * 0.5, columns, (x) => panel(x, frame, y1, y2, reveal, trim, simple, at))
      span(y1, y2, rows, (y) => panel(t, w + frame, y - frame / 2, y + frame / 2, reveal, trim, simple, at))
      for (const y of rails)
        if (y > y1 && y < y2) panel(t, w, y - 0.029, y + 0.029, reveal + 0.011, trim, simple, at)
      if (sill) panel(t, w + 0.16, y1 - 0.092, y1 - 0.019, reveal + 0.157, C.cap, simple, offset)
    }
    function door(t, width, low, height, offset = 0, trim = C.aluminum) {
      pane(t, width, low, low + height, {
        columns: 2,
        rails: [low + 2.16],
        offset,
        trim,
        tint: '#223e45',
        frame: 0.087,
        sill: false,
      })
      panel(t, width + 0.13, low, low + 0.168, 0.142, trim, simple, offset)
      for (const s of [-1, 1])
        panel(t + s * 0.123, 0.037, low + 0.82, low + 1.39, 0.057, C.trim, simple, offset + 0.132)
    }
    function letters(t, width, y, h, text, col = '#343a3d', offset = 0.06) {
      const mat = art.sign(text, null, col, width / h)
      mat.userData.lettering = true
      panel(t, width, y - h / 2, y + h / 2, 0.011, '#fff', mat, offset, 'plane')
    }
    function shade(t, w, y, projection = 1.02, col = C.zinc) {
      // Slatted sun shades with two diagonal ties.
      for (let i = 0; i < 5; i++)
        panel(t, w, y - 0.031, y + 0.031, projection * 0.128, col, simple, projection * (i + 0.45) * 0.2)
      for (const side of [-1, 1]) {
        const x = t + side * w * 0.434
        panel(x, 0.056, y - 0.067, y + 0.019, projection + 0.07, col)
        bar([...uv(x, 0.055), y + 0.69], [...uv(x, projection - 0.04), y], 0.031, col, 'cyl')
      }
      panel(t, w + 0.07, y - 0.068, y + 0.038, 0.078, col, simple, projection)
    }
    return { panel, rod, pane, door, letters, shade, uv, angle }
  }
  return { part, box, face, bar, shed, grade, point, wall }
}

const finishes = {
  // Separately estimated on the two exposed eaves in the November view.
  // Use one pan origin across the three stepped sections on the long wing.
  officeMetal: ['#9b8d80', '#807d82', '#bbae9d', officeSpacing],
  lobbyMetal: ['#a59a8e', '#87848a', '#bbae9d', officeSpacing],
  metal: ['#85878f', '#828489', '#d1c4ad', 0.64],
  charcoal: ['#494e51', '#383d3f', '#7d7a67', 0.63],
  butterfly: ['#555955', '#423e39', '#a86943', 0.48],
  seligSteel: ['#716e61', '#7c7468', '#8c806d', 0.2286],
  shingle: ['#605f58', '#b9ae97', '#b9aa8d', 0],
  // October 2024 overlook, fitted across the west pitch. The same
  // narrow pans continue on the roof above the round window.
  chapel: ['#656466', '#353942', '#554d44', 0.31],
  // 18-inch nominal roof seam spacing inferred from repeated ridges.
  patina: ['#84aa9f', '#578274', '#588375', 0.4572],
  slate: ['#a6a8ad', '#575962', '#61646b', 0.4572],
  flat: ['#bfbdb6', '#aca89b', '#83847e', 0],
  bronze: ['#e2e1d7', '#393833', '#d7d6c9', 0],
  tar: ['#968f83', '#88847b', '#898478', 0],
  cap: ['#d4cbba', '#bcad97', '#918875', 0],
  stone: ['#cabca0', '#c1ad93', '#978677', 0],
}
function seams(art, panel, spacing, trim, { points, cross: j }) {
  const min = Math.min(...points.map((q) => q[j])),
    max = Math.max(...points.map((q) => q[j]))
  for (let pos = Math.ceil(min / spacing) * spacing; pos < max; pos += spacing) {
    const cut = []
    points.forEach((p, i) => {
      const q = points[(i + 1) % points.length]
      if (p[j] <= pos === q[j] <= pos) return
      const t = (pos - p[j]) / (q[j] - p[j])
      const [x, z] = world(panel.axis, p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t)
      cut.push([x, p[2] - datum + (q[2] - p[2]) * t + 0.017, z])
    })
    if (cut.length === 2) art.beam(cut[0], cut[1], 0.034, trim, 'box', art.coated?.ridge)
  }
}
export function roofs(art) {
  const exterior = roofCuts(facets)
  let last
  for (const panel of facets) {
    const { vertices, finish, thickness, group } = panel
    // Keep the surveyed plane for height checks. The narrow open
    // metal section over the café is built from bars in dining-pavilion.
    if (finish === 'grating') continue
    if (last !== group) art.flush()
    last = group
    const [clad, trim, soffit, spacing] = finishes[finish]
    // Keep the fan anchor fixed when reversing a polygon. Upward
    // winding matters even with DoubleSide: the shadow pass offsets
    // samples along the vertex normal, before face lighting is flipped.
    const reverse = ([head, ...tail]) => [head, ...tail.reverse()]
    const up =
      vertices.reduce((a, [x, , z], i) => {
        const [u, , v] = vertices[(i + 1) % vertices.length]
        return a + z * u - x * v
      }, 0) > 0
    const orient = (p) => (up ? p : reverse(p))
    const top = orient(vertices).map(([x, y, z]) => [x, y - datum, z])
    const bottom = top.map(([x, y, z]) => [x, y - thickness, z])
    const uv = spacing ? coordinates(panel, spacing) : null
    if (spacing && art.coated) art.poly(top, clad, art.coated.material, orient(uv.uv))
    else art.poly(top, clad)
    art.poly(reverse(bottom), soffit)
    for (let i = 0; i < top.length; i++) {
      const j = (i + 1) % top.length
      const edges = spacing ? exterior(panel, top[i], top[j], datum) : [[top[i], top[j]]]
      for (const [a, b] of edges) {
        // Two narrow folds break up the deep silvery fascia visible
        // across Pine Street. The soffit sits above its bottom edge.
        const fascia = group === 'Clock tower' || (group === 'Campus Administration' && a[1] > 5)
        const depth = fascia ? 0.38 : thickness
        const lower = ([x, y, z]) => [x, y - depth, z]
        art.poly([a, lower(a), lower(b), b], fascia ? '#8e898b' : trim)
        if (fascia)
          for (const offset of [0.152, 0.267, 0.368]) {
            const edge = ([x, y, z]) => [x, y - offset, z]
            art.beam(edge(a), edge(b), offset > 0.3 ? 0.029 : 0.018, offset > 0.3 ? '#83868c' : '#686b6d')
          }
        if (spacing || finish === 'shingle') art.beam(a, b, 0.055, trim)
      }
    }
    // Selig Hall's close-set folds stay on the filtered surface shader.
    if (spacing && finish !== 'seligSteel') seams(art, panel, spacing, trim, uv)
  }
  art.flush()
}

export function hydrant(art, { part, grade, bar }, u, v) {
  const base = grade(u, v)
  for (const [y, d, h, col] of [
    [0.37, 0.234, 0.79],
    [0.104, 0.31, 0.047],
    [0.692, 0.274, 0.053, '#a6a29a'],
    [0.795, 0.225, 0.092],
    [0.886, 0.088, 0.09, '#888177'],
  ])
    part(u, v, base + y, d, d, h, col ?? '#b02922', art.simple, 0, 'cyl')
  part(u, v, base + 0.81, 0.261, 0.261, 0.126, '#c74735', art.simple, 0, 'crown')
  const y = base + 0.461
  bar([u, v - 0.222, y], [u, v + 0.227, y], 0.148, '#ac3021', 'cyl')
  bar([u - 0.012, v, y], [u + 0.204, v, y], 0.162, '#a92921', 'cyl')
  for (const s of [-1, 1]) bar([u, v + s * 0.193, y], [u, v + s * 0.242, y], 0.177, '#98979a', 'cyl')
}
