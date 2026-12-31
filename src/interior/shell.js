import { automaticFrame } from '../automatic-door.js'
import { roomEdges } from './setups.js'
import { frame, clamp, contains, sequence, half } from './model.js'

const bright = 'metal #c6c7bf'
const dark = 'metal #363c40'
const glass = 'glass #bcd2d7'
const cream = 'plaster #ebe7de'

function sill(f, w, bottom, top, depth, paint, other, left = 0, right = 0) {
  if (top - bottom <= 0.0001 || w <= 0.0001) return
  const y = (bottom + top) / 2
  // A convex post needs its plaster and both skirting profiles to
  // meet at their own depth. Inside turns already overlap out of sight.
  const shift = (right - left) / 2,
    extra = right + left,
    face = depth / 2
  f.box(shift * face, y, 0, w + extra * face, top - bottom, depth, paint)
  if (other && other !== paint) f.box(0, y, -depth / 2 - 0.002, w, top - bottom, 0.005, other)
  if (bottom === 0) {
    for (const s of other ? [-1, 1] : [1]) {
      // There is no floor edge across an open stair shaft. The
      // ordinary skirting would float halfway up its facing wall.
      if ((s === 1 ? paint : other)?.startsWith('stairPaint ')) continue
      f.box(
        shift * (face + 0.0145),
        0.066,
        s * (depth / 2 + 0.007),
        w + extra * (face + 0.0145),
        0.132,
        0.015,
        '#645e55',
      )
      f.box(
        shift * (face + 0.023),
        0.014,
        s * (depth / 2 + 0.017),
        w + extra * (face + 0.023),
        0.028,
        0.012,
        '#56534e',
      )
    }
  }
}
// Glass is transparent in the indoor scene. The view behind each pane
// comes from a second camera at the same height and bearing on campus.
function panes(f, w, base, head, style, depth, columns, rails, exterior, spec = {}) {
  const h = head - base,
    y = (base + head) / 2
  const trim =
    style === 'lounge'
      ? 'metal #9a9a8e'
      : style === 'black'
        ? dark
        : style === 'cafe'
          ? 'metal #88857a'
          : style === 'warm'
            ? 'metal #857760'
            : bright
  const vertical = style === 'curtain' || style === 'cafe'
  const m = spec.frame ?? (style === 'cafe' ? 0.058 : vertical ? 0.084 : 0.055)
  if (exterior && spec.film) {
    const split = clamp(spec.film.bottom, base, head)
    if (split > base) f.box(0, (base + split) * 0.5, 0, w + 0.002, split - base, 0.012, 'view #ffffff')
    if (split < head)
      f.box(
        0,
        (head + split) * 0.5,
        0,
        w + 0.002,
        head - split,
        0.012,
        'view ' + spec.film.color + ' diffuse',
      )
  } else f.box(0, y, 0, w + 0.002, h, 0.012, exterior ? 'view #ffffff' : glass)
  f.box(0, base - 0.015, 0.035, w + 0.073, 0.049, depth + 0.164, base > 0.25 ? '#dfdad0' : bright)
  for (const yy of [base + 0.026, head - 0.026]) f.box(0, yy, 0, w, 0.057, depth, trim)
  // Asymmetric operable lights in the residence wings. If a room
  // wall divides a bay, keep only the part on this side of the wall.
  const cut = Math.max(-w / 2, Math.min(w / 2, spec.split || 0))
  const partial = spec.split && h < 1.79
  const seal = (x, y, width) => f.box(x, y, 0.009, width, 0.04, spec.railDepth ?? depth - 0.018, trim)
  for (const t of rails) {
    if (t <= base + 0.105 || t >= head - 0.105) continue
    if (partial) {
      const run = w / 2 + Math.abs(cut)
      seal((-Math.sign(cut) * (w - run)) / 2, t, run)
    } else seal(0, t, w)
  }
  if (spec.split && Math.abs(cut) < w / 2 - 0.062) {
    const top = !partial && rails.length ? rails[0] : head
    f.box(cut, (base + top) / 2, 0, 0.041, top - base, depth - 0.014, trim)
  }
  if (spec.steps) {
    const step = (w - m) / spec.steps.length
    spec.steps.forEach((t, i) => seal((i - 1) * step, t, step))
  }
  if (spec.pairs) {
    seal(0, spec.pairs[1], w / 2)
    for (const sign of [-1, 1]) seal(sign * w * 0.375, spec.pairs[0], w * 0.25)
  }
  const n = columns || Math.max(1, Math.round(w / (vertical ? 1.1 : 1.34)))
  sequence((-w + m) * 0.5, (w - m) * 0.5, n + 1, (x, i) => {
    f.box(x, y, 0, m, h, spec.jamb ?? depth, trim)
    if (spec.jamb) return
    if (i === 0 || i === n) f.box(x, y, 0.018, m + 0.034, h + 0.024, depth + 0.06, trim)
    else if (vertical) f.box(x, y, 0.071, 0.069, h, 0.151, trim)
  })
  // Keep the exterior rhythm at washrooms. A translucent-looking
  // lower panel screens the fixture without losing the clerestory.
  if (exterior && (f.room.kind === 'ag-wash' || f.room.kind === 'bath') && base < 1.913) {
    const top = Math.min(2.027, head)
    f.box(0, (base + top) / 2, 0.027, w - 0.045, top - base, 0.011, 'plaster #c6d2cf')
    f.box(0, top, 0.036, w - 0.041, 0.021, 0.024, trim)
  }
  if (style === 'blind') {
    const fall = f.room.windowStudy ? 0.08 : Math.min(0.43, h * 0.38)
    f.box(0, head - 0.045, 0.152, w + 0.04, 0.101, 0.103, bright)
    for (let i = 0; i < Math.floor(fall / 0.04); i++)
      f.box(0, head - 0.118 - i * 0.04, 0.158, w - 0.064, 0.019, 0.068, '#d6d3c6', 0, 0.33)
    f.cyl(w * 0.5 - 0.062, head - 0.563, 0.167, 0.006, 1.12, '#e8e3dc')
  }
}
function door(f, w, h, external, style, name, inside, reverse, link, solid, thickness, pad = 0, frame) {
  const steel = external || style === 'glass'
  const trim =
    frame ||
    (style === 'residence'
      ? 'plaster #e8e8e7'
      : style === 'aluminium'
        ? bright
        : link
          ? 'oak #5c3d29'
          : steel
            ? 'metal #515c60'
            : 'metal #575656')
  const sides = external ? [1] : [-1, 1]
  if (frame) {
    const x = -(w / 2 - 0.061)
    f.box(x, 1.028, 0, 0.017, 0.166, 0.092, 'metal #ae9c8b')
    f.box(x + 0.008, 1.031, 0.004, 0.008, 0.061, 0.034, '#3c3530')
    for (const y of [0.966, 1.09])
      f.cylinder(x + 0.009, y, 0, 0.01, 0.009, 0.01, 'metal #625e59', 0, 0, Math.PI / 2)
    f.box(0.286, h - 0.104, 0.039, 0.351, 0.073, 0.093, 'metal #8d7e73')
    f.rod([0.121, h - 0.041, 0], [0.241, h - 0.041, -0.117], 0.017, bright)
    // A small toggle is visible just past the green stop in photo 8.
    const j = w / 2 + 0.054
    f.box(j + 0.019, h / 2, 0.074, 0.14, h, 0.004, 'plaster #edece5')
    f.box(j, 1.227, 0.078, 0.069, 0.113, 0.007, 'metal #9c8377')
    f.box(j, 1.227, 0.082, 0.021, 0.025, 0.012, '#504139')
    f.box(j, 1.227, 0.089, 0.009, 0.015, 0.009, '#74604d', 0, 0.287)
    for (const y of [1.193, 1.261]) f.cyl(j, y, 0.08, 0.004, 0.006, bright)
  }
  for (const k of [-1, 1]) {
    f.box(k * (w / 2 - 0.029), h / 2, 0, 0.058, h, frame ? 0.148 : 0.203, trim)
    f.box(
      k * (w / 2 - 0.061),
      h / 2,
      frame ? 0.019 : 0.029,
      0.014,
      h,
      frame ? 0.085 : 0.112,
      frame || bright,
    )
  }
  f.box(0, h - 0.032, 0, w, 0.066, frame ? 0.148 : 0.206, trim)
  f.box(0, 0.008, 0, w, 0.016, 0.21, style === 'residence' ? 'metal #8f8e88' : bright)
  if (external) {
    const n = w >= 1.5 || link === 'auditorium/nave' ? 2 : 1
    for (let i = 0; i < n; i++) {
      const t = -w / 2 + ((i + 0.5) * w) / n
      if (solid) {
        f.box(t, h / 2, 0, w / n - 0.031, h - 0.035, 0.068, 'metal #9d9f96')
        f.box(t, 0.126, 0.039, w / n - 0.041, 0.207, 0.014, trim)
        f.box(t, h - 0.103, 0.053, w / n - 0.087, 0.117, 0.042, trim)
        const u = t + w / n / 2 - 0.147
        f.box(u, 1.019, 0.06, 0.12, 0.204, 0.042, bright)
        f.rod([u, 1.019, 0.057], [u, 1.019, 0.14], 0.033, trim)
        f.rod([u, 1.019, 0.14], [u - 0.133, 1.019, 0.14], 0.029, trim)
        continue
      }
      if (link) {
        const leaf = f.at(t, 0.021)
        const sign = i === 1 ? -1 : 1
        leaf.box(0, h / 2, 0, w / n - 0.008, h - 0.042, 0.077, 'oak #764d30')
        for (const col of [-1, 1]) {
          for (const [y, H] of n === 2
            ? [
                [0.428, 0.634],
                [1.243, 0.779],
                [1.953, 0.419],
              ]
            : [
                [0.492, 0.757],
                [1.562, 1.124],
              ]) {
            const x = (col * 0.216 * w) / n
            leaf.box(x, y, 0.042, (0.351 * w) / n, H, 0.025, 'oak #583720')
            leaf.box(x, y, 0.054, (0.312 * w) / n, H - 0.047, 0.021, 'oak #976944')
            leaf.box(x, y, 0.063, (0.267 * w) / n, H - 0.095, 0.017, 'oak #75472d')
          }
        }
        const u = sign * ((w / n) * 0.5 - 0.144)
        const brass = 'metal #ba9451'
        leaf.box(u, 1.001, 0.075, 0.084, 0.234, 0.034, brass)
        leaf.rod([u, 1.03, 0.083], [u, 1.03, 0.152], 0.031, brass)
        leaf.rod([u, 1.03, 0.152], [u - sign * 0.123, 1.03, 0.152], 0.025, brass)
        continue
      }
      f.box(t, h / 2, 0, w / n, h - 0.033, 0.025, 'view #fff')
      for (const delta of [-1, 1])
        f.box(t + delta * ((w / n) * 0.5 - 0.029), h / 2, 0.015, 0.061, h - 0.034, 0.082, trim)
      f.box(t, 0.108, 0.012, w / n, 0.21, 0.071, trim)
      if (style !== 'aluminium') f.box(t, 1.04, 0.024, w / n, 0.082, 0.074, trim)
      f.box(t, h - 0.118, 0.016, w / n, 0.111, 0.089, trim)
      const j = t + (i === 1 ? -1 : 1) * ((w / n) * 0.5 - 0.132)
      for (const b of [0.877, 1.36]) f.rod([j, b, 0.046], [j, b, 0.164], 0.021, bright)
      f.rod([j, 0.842, 0.164], [j, 1.397, 0.164], 0.03, bright)
    }
  }
  for (const s of sides) {
    if (frame) continue
    const g = f.at(0, s * 0.093, s < 0 ? Math.PI : 0)
    if (style === 'residence') {
      for (const t of [-1, 1]) g.box(t * (w / 2 - 0.028), 1.05, 0.012, 0.056, 2.1, 0.006, trim)
      g.box(0, h - 0.012, 0.012, w, 0.06, 0.006, trim)
      continue
    }
    for (const t of [-1, 1]) g.box((t * w) / 2, h / 2, 0, 0.092, h + 0.081, 0.024, trim)
    g.box(0, h + 0.005, 0, w + 0.081, 0.071, 0.025, trim)
    if (external && !link) {
      if (name !== false) {
        // Put a compact sign on the interior face, clear of raised
        // mullions and the cover plate of a glazed door.
        g.box(0, h + 0.117, 0.058, 0.38, 0.19, 0.09, 'metal #a7aba7')
        g.box(0, h + 0.117, 0.105, 0.352, 0.17, 0.012, '#fbfaf1')
        g.label(0, h + 0.117, 0.113, 0.314, 0.165, 'EXIT', null, '#cf3829', 0, true)
      }
      continue
    }
    const text = link ? name : s === inside ? name : reverse
    if (text) {
      const wide = clamp(0.22 + text.length * 0.049, 0.65, Math.min(w + 0.093, 1.77))
      const depth = 0.033 + pad,
        face = thickness / 2 - 0.093 + depth
      g.box(0, h + 0.165, face - depth / 2, wide, 0.194, depth, external ? '#275949' : '#17374d')
      g.label(0, h + 0.165, face + 0.001, wide - 0.033, 0.174, text, null, '#fffefa')
      if (!external) g.box(-wide / 2 + 0.014, h + 0.165, face + 0.002, 0.024, 0.19, 0.01, '#e5b14d')
    }
  }
}
function windowsFor(room, edge, start, end) {
  const w = end - start
  if (room.windows === false || (w < 0.78 && !edge.doors[0]?.automatic)) return []
  const style = typeof room.windows === 'function' ? room.windows(edge, start, end) : room.windows
  if (!style && style !== undefined) return []
  if (Array.isArray(style)) return style
  const type = style || 'regular'
  const H = room.height
  if (type === 'curtain' || type === 'cafe')
    return [
      {
        mid: w / 2,
        width: w - 0.16,
        base: 0.07,
        head: H - 0.14,
        style: type,
        rails:
          type === 'cafe' ? [2.62, 3.18, 4.04, 5.56, 7.06] : H > 4 ? [2.42, 3.36, H - 1.34] : [H - 0.83],
      },
    ]
  if (type === 'high') return [{ mid: w / 2, width: w - 0.45, base: H - 1.12, head: H - 0.19 }]
  const n = Math.max(1, Math.round(w / 3.15))
  const list = []
  sequence((w / n) * 0.5, w - (w / n) * 0.5, n, (mid) =>
    list.push({
      mid,
      width: Math.min(w / n - 0.5, type === 'narrow' ? 0.88 : 1.54),
      style: type,
      base: 0.776,
      head: Math.min(H - 0.29, 2.59),
    }),
  )
  return list
}
// A room tucked under a mezzanine shares its lower partitions with a
// taller hall. Cap walls and door heads alike at the underside of the deck.
function wallHeight(room, other) {
  if (other?.openAir) return room.height
  return Math.min(
    room.partitionHeight ?? Infinity,
    other?.partitionHeight ?? Infinity,
    Math.max(room.height, other?.height || 0),
  )
}
function span(model, edge, at, start, end, thickness, paint, reverse) {
  const w = end - start,
    { room, other } = edge
  if (w < 0.0001) return
  const mid = (start + end) / 2
  const f = at.at(mid, 0),
    H = wallHeight(room, other)
  const partition = other && !other.openAir
  const spans = partition
    ? room.interiorWindows?.(edge, start, end) || []
    : windowsFor(room, edge, start, end)
  if (partition && w > 0.185) {
    const glass = edge.doors.find((d) => d.style === 'glass')
    if (glass?.sidelight) {
      const { run, head, columns, rails } = glass.sidelight
      const reach = glass.t + (Math.sign(run) * glass.w) / 2
      const lo = Math.max(start, reach + Math.min(run, 0)),
        hi = Math.min(end, reach + Math.max(run, 0))
      if (hi - lo > 0.18)
        spans.push({
          mid: (lo + hi) / 2 - start,
          width: hi - lo,
          base: 0.088,
          head,
          columns,
          rails,
          style: 'black',
        })
    } else if (glass && w > 0.49)
      spans.push({
        mid: w / 2,
        width: w - 0.04,
        base: 0.17,
        head: Math.min(room.height, other.height) - 0.21,
        style: 'black',
      })
  }
  let left = 0
  const solid = (lo, hi) => {
    if (hi <= lo) return
    let l = 0,
      r = 0
    if (!other && room.miters) {
      const [x, z] = edge.point(start + lo)
      const [u, v] = edge.point(start + hi)
      for (const p of room.miters) {
        if (Math.hypot(p.x - x, p.z - z) < 0.001) l = p.run
        if (Math.hypot(p.x - u, p.z - v) < 0.001) r = p.run
      }
    }
    sill(at.at(start + (lo + hi) / 2, 0), hi - lo, 0, H, thickness, paint, reverse, l, r)
    // Collision walls include the glass and window frames. Only a
    // floor-to-ceiling piece of solid wall can hide a reflection.
    if (partition && !/^(glass|view|mesh) /.test(paint)) {
      const [x, z] = at.point(start + lo, 0),
        [u, v] = at.point(start + hi, 0)
      model.partitions.push({ x, z, u, v, h: H })
    }
  }
  const ordered = spans.sort((a, b) => a.mid - b.mid)
  for (const spec of ordered) {
    const {
      mid,
      width,
      base = 0.85,
      head = H - 0.24,
      style = 'regular',
      columns,
      rails = [head - 0.465],
    } = spec
    const lo = Math.max(left, mid - width / 2),
      hi = Math.min(w, mid + width / 2)
    if (hi - lo < 0.185 || head <= base) continue
    solid(left, lo)
    const wallFrame = at.at(start + (lo + hi) / 2, 0)
    const upper = Math.min(H, head)
    sill(wallFrame, hi - lo, 0, base, thickness, paint, reverse)
    sill(wallFrame, hi - lo, upper, H, thickness, paint, reverse)
    // Recessed exterior windows keep their own jambs. Lights,
    // reflections and shades must all refer to the glass plane.
    const g = spec.reveal ? wallFrame.at(0, spec.reveal) : wallFrame
    if (spec.reveal) {
      const y = (upper + base) / 2
      const d = spec.reveal + 0.067
      for (const sign of [-1, 1])
        wallFrame.box(sign * (hi - lo + 0.096) * 0.5, y, d * 0.5, 0.097, upper - base + 0.096, d, paint)
      for (const h of [base - 0.021, upper + 0.021])
        wallFrame.box(0, h, d * 0.5, hi - lo + 0.003, 0.044, d, paint)
    }
    if (spec.install) spec.install(g, hi - lo, base, upper)
    else
      panes(
        g,
        hi - lo,
        base,
        upper,
        style,
        spec.reveal ? 0.093 : thickness,
        columns,
        rails,
        !other && !spec.interior,
        spec,
      )
    if (other)
      model.internalPanes.push({ x: g.x, z: g.z, a: g.a, w: hi - lo, room: room.id, other: other.id })
    // A roofed terrace is another navigable room. Its common wall
    // still admits daylight through the glass facing the lobby.
    if (!partition || spec.terraceLight)
      model.windows.push({
        x: g.x,
        z: g.z,
        a: g.a,
        w: hi - lo,
        base,
        head: upper,
        room: spec.terraceLight && other ? other.id : room.id,
        borrowed: !!spec.interior,
        ...(spec.terraceLight ? { transmittance: spec.terraceLight } : {}),
        ...(spec.film ? { transmittance: spec.film.transmission } : {}),
      })
    left = hi
  }
  solid(left, w)
  const wall = { x: f.x, z: f.z, w, d: thickness, a: f.a, h: H, external: !other }
  model.walls.push(wall)
  f.block(0, 0, w, thickness, H, 0, 0, 'wall')
}
function plaque(room) {
  if (!room?.classCode) return room?.name
  return room.classCode + ' · ' + (room.name.split(' · ')[1] || room.name)
}

function wall(model, edge) {
  const { room, other } = edge
  const at = frame(model, edge.x, edge.z, edge.a, 0, room)
  if (edge.counter) {
    // A built-in counter divides these spaces at waist height. Its
    // worktops already provide the collision surfaces. Leave sight
    // lines above them open from both sides.
    const [x, z] = edge.point(edge.len / 2)
    model.internalPanes.push({ x, z, a: edge.a, w: edge.len, room: room.id, other: other.id })
    return
  }
  const thickness = other && !other.openAir ? 0.144 : 0.206
  const paint = (!other && room.exteriorPaint?.(edge)) || room.wall || cream,
    reverse = other && (other.wall || cream)
  if (room.openAir && !other) {
    // A preview ends at the edge of its surveyed or drawn apron. Use
    // the real exterior view through the whole boundary, including sky.
    const q = at.at(edge.len / 2, 0)
    q.box(0, room.height / 2, 0, edge.len + 0.008, room.height, 0.01, 'view #fff')
    q.block(0, 0, edge.len, 0.03, room.height, 0, 0, 'wall')
    return
  }
  if (other?.openAir && other.height > room.height) {
    at.box(
      edge.len / 2,
      (room.height + other.height) / 2,
      0,
      edge.len + 0.003,
      other.height - room.height,
      0.014,
      'view #fff',
    )
  }
  // A short recess cut into a hand-built tall side wall can use
  // the regular glazed door and threshold on its outer edge.
  if (room.handmade && !other && edge.doors[0]?.recessHeight) {
    const face = { ...room, height: edge.doors[0].recessHeight, handmade: false, windows: false }
    return wall(model, { ...edge, room: face })
  }
  if (room.handmade && !other) {
    const f = at.at(edge.len / 2, 0)
    model.walls.push({ x: f.x, z: f.z, w: edge.len, d: thickness, a: f.a, h: room.height, external: true })
    f.block(0, 0, edge.len, thickness, room.height, 0, 0, 'wall')
    return
  }
  let start = 0
  for (const d of edge.doors) {
    const left = d.t - d.w / 2
    span(model, edge, at, start, left, thickness, paint, reverse)
    const lift = d.threshold || 0
    const g = at.at(d.t, 0, 0, lift),
      H = d.top || wallHeight(room, other)
    const h = Math.min(room.height, other?.height || Infinity)
    const open = d.style === 'open',
      arch = d.style === 'arch' || open
    const high = arch
      ? Math.min(h, d.clear ?? h)
      : Math.min(h - lift - 0.32, d.clear || (d.external ? 2.59 : 2.272))
    if (lift > 0) sill(at.at(d.t, 0), d.w, 0, lift, thickness, paint, reverse)
    if (d.transom) {
      const head = d.transom.head ?? H - lift - 0.14
      if (!d.automatic)
        panes(
          g,
          d.w,
          high,
          head,
          d.transom.style,
          thickness,
          d.transom.columns,
          d.transom.rails,
          d.external,
        )
      sill(g, d.w, head, H - lift, thickness, paint, reverse)
    } else if (high + lift < H) sill(g, d.w, high, H - lift, thickness, paint, reverse)
    if (d.automatic) automaticFrame(d.automatic, g.box)
    else if (!arch) {
      const caption = d.plaque !== false
      door(
        g,
        d.w,
        high,
        d.external,
        d.residenceTrim ? 'residence' : d.aluminiumTrim ? 'aluminium' : d.style,
        caption && (d.route ? d.label : plaque(other)),
        1,
        caption && plaque(room),
        d.route,
        d.solid,
        thickness,
        d.plaquePad,
        d.frame,
      )
    }
    model.openings.push({ ...d, a: edge.a, h: high })
    if (other?.openAir && d.style === 'glass') {
      model.windows.push({
        x: g.x,
        z: g.z,
        a: g.a,
        w: d.w,
        base: lift + 0.18,
        head: lift + (d.transom?.head ?? high),
        room: room.id,
      })
    }
    if (d.external) {
      g.block(0, 0, d.w, thickness, high, 0, 0, 'exit')
      g.action(
        0,
        0.54,
        d.route ? 'link' : 'exit',
        d.label || 'Go outside',
        d.route || d.id || 'main',
        Math.PI,
      )
      if (!d.route && !d.solid)
        model.windows.push({
          x: g.x,
          z: g.z,
          a: g.a,
          w: d.w,
          base: lift + 0.18,
          head: lift + (d.transom?.head ?? high),
          room: room.id,
        })
      if (d.w > 1.15 && !d.route && !lift && d.style !== 'aluminium' && d.seligLevel == null) {
        const first = model.pieces.length
        g.box(0, 0.009, 0.872, Math.min(d.w + 0.14, 2.36), 0.018, 1.27, 'rubber #373935')
        for (let i = 0; i < 17; i++)
          g.box(0, 0.0195, 0.32 + i * 0.068, d.w - 0.087, 0.003, 0.008, '#565653')
        // The mat sits inside the room. Keep it in the exterior preview.
        if (d.automatic) for (let i = first; i < model.pieces.length; i++) model.pieces[i].entrance = true
      }
    }
    start = d.t + d.w / 2
  }
  span(model, edge, at, start, edge.len, thickness, paint, reverse)
}
function tiledLights(f, r) {
  const H = r.height
  const [x0, z0, x1, z1] = r.fit || [r.x0, r.z0, r.x1, r.z1]
  const w = x1 - x0,
    d = z1 - z0
  f = f.at((x0 + x1) * 0.5 - r.x, (z0 + z1) * 0.5 - r.z)
  const long = w > d
  const n = Math.max(1, Math.ceil(w / 4.5)),
    m = Math.max(1, Math.ceil(d / 4.3))
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const x = w * ((i + 0.5) / n - 0.5),
        z = d * ((j + 0.5) / m - 0.5)
      const q = f.at(x, z, long ? half : 0)
      // In a notched or tapered room a rectangular grid can project
      // through a partition, or even outside the facade. Check the
      // fixture's footprint with space for the inside face of the wall.
      if (
        [-0.406, 0.406].some((u) => [-0.712, 0, 0.712].some((v) => !contains(r.points, ...q.point(u, v))))
      )
        continue
      q.box(0, H - 0.016, 0, 0.61, 0.033, 1.222, 'metal #a2a3a2')
      q.box(0, H - 0.033, 0, 0.551, 0.021, 1.157, 'glow #fff8e8')
      for (const k of [-1, 1]) q.box(k * 0.159, H - 0.045, 0, 0.013, 0.008, 1.153, '#eeeade')
      q.light(0, H - 0.074, 0, 2.88, 0.9)
    }
}
function shell(model, r) {
  const H = r.height
  const f = frame(model, r.x, r.z, 0, 0, r)
  const mat =
    r.earlierFloor && r.earlierFloor.setup === model.setup
      ? r.earlierFloor.material
      : r.floor || model.floor.finish || 'stone #c7c0b6'
  const ceiling = r.ceiling || 'tile #f1efe7'
  // Horizontal slabs meet at a precise common edge even where the
  // footprint is oblique (the tapered dining room, for example).
  const vertices = r.points.map(([u, v]) => [u, 0, v])
  const g = frame(model, 0, 0, 0, 0, r)
  if (!r.customFloor) g.poly(vertices.slice().reverse(), mat, r.floorOrigin)
  if (!r.handmade) {
    if (!r.customCeiling)
      g.poly(
        vertices.map(([x, , z]) => [x, H, z]),
        ceiling,
        r.ceilingOrigin,
      )
    if (r.lamps !== false) tiledLights(f, r)
  }
}
export function structure(model, subset) {
  for (const r of subset || model.floor.rooms) shell(model, r)
  for (const e of roomEdges(model.floor, model.setup)) {
    const first = model.pieces.length
    if (!subset) wall(model, e)
    else if (subset.includes(e.room) || subset.includes(e.other)) {
      const last = e.other && (!subset.includes(e.room) || !subset.includes(e.other))
      wall(model, last ? { ...e, doors: [] } : e)
    }
    // From outdoors the near facade is already drawn by the exterior
    // model. Keep the far wall and its window reveals visible behind it.
    if (!e.other)
      for (let i = first; i < model.pieces.length; i++)
        if (!model.pieces[i].entrance) model.pieces[i].envelope = e.a
  }
}
