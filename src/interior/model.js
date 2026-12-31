// An interior is authored in metres in its building's local frame. The
// same description drives the renderer, walk tests, floor plan and radar.
// Coordinates in a room are relative to its centre, with +y up and +z
// facing the visitor. A positive yaw turns +z toward +x.
export const half = Math.PI * 0.5
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const mix = (a, b, t) => a + (b - a) * t
export const sequence = (a, b, n, fn) => {
  for (let i = 0; i < n; i++) fn(mix(a, b, n === 1 ? 0.5 : i / (n - 1)), i)
}
export function seed(value) {
  let n = 29
  for (const c of String(value)) n = Math.imul(n, 31) + c.charCodeAt(0)
  return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296
}
export function bounds(points) {
  const x = points.map((p) => p[0]),
    z = points.map((p) => p[1])
  const x0 = Math.min(...x),
    x1 = Math.max(...x),
    z0 = Math.min(...z),
    z1 = Math.max(...z)
  return { x0, x1, z0, z1, x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: x1 - x0, d: z1 - z0 }
}
export function contains(points, x, z) {
  let inRoom = false
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [a, b] = points[j],
      [c, d] = points[i]
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) inRoom = !inRoom
  }
  return inRoom
}
export function roomAt(floor, x, z) {
  return floor.rooms.find(
    (r) => x >= r.x0 && z >= r.z0 && x <= r.x1 && z <= r.z1 && contains(r.points, x, z),
  )
}
export function rectangle(x0, z0, x1, z1) {
  return [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ]
}
export function newModel(floor) {
  return {
    floor,
    pieces: [],
    obstacles: [],
    panels: [],
    polygons: [],
    shadows: [],
    lights: [],
    seats: [],
    walls: [],
    partitions: [],
    mirrors: [],
    internalPanes: [],
    openings: [],
    windows: [],
    actions: [],
    rises: [],
    stairs: [],
    targets: new Map(),
  }
}
export function frame(model, x = 0, z = 0, a = 0, y = 0, room = null) {
  const c = Math.cos(a),
    s = Math.sin(a)
  const point = (u, v) => [x + c * u + s * v, z - s * u + c * v]
  const xyz = ([u, h, v]) => [x + c * u + s * v, y + h, z - s * u + c * v]
  const at = (u, v, r = 0, h = 0) => frame(model, x + c * u + s * v, z - s * u + c * v, a + r, y + h, room)
  function primitive(kind) {
    return (u, h, v, w, height, d, mat, r = 0, pitch = 0, roll = 0) => {
      if (w <= 0 || height <= 0 || d <= 0) return
      model.pieces.push({
        kind,
        room: room?.id,
        x: x + c * u + s * v,
        y: y + h,
        z: z - s * u + c * v,
        w,
        h: height,
        d,
        mat,
        a: a + r,
        pitch,
        roll,
      })
    }
  }
  const box = primitive('box'),
    soft = primitive('soft'),
    ball = primitive('ball'),
    cylinder = primitive('cylinder')
  function cyl(u, h, v, diameter, height, mat, d = diameter) {
    cylinder(u, h, v, diameter, height, d, mat)
  }
  function beam(p, q, width, mat, depth = width, kind = 'box') {
    const A = xyz(p),
      B = xyz(q)
    const dx = B[0] - A[0],
      dy = B[1] - A[1],
      dz = B[2] - A[2]
    const length = Math.hypot(dx, dy, dz)
    if (length < 0.0001) return
    model.pieces.push({
      kind,
      room: room?.id,
      x: (A[0] + B[0]) / 2,
      y: (A[1] + B[1]) / 2,
      z: (A[2] + B[2]) / 2,
      w: width,
      h: length,
      d: depth,
      a: Math.atan2(dx, dz),
      pitch: Math.atan2(Math.hypot(dx, dz), dy),
      roll: 0,
      mat,
    })
  }
  const rod = (p, q, diameter, mat) => beam(p, q, diameter, mat, diameter, 'cylinder')
  function poly(vertices, mat, origin) {
    model.polygons.push({ room: room?.id, vertices: vertices.map(xyz), mat, origin })
  }
  // A surface can share its illustration with every matching copy in
  // the scene. A panel faces +z, and a positive pitch tips the top back
  // toward the observer (negative pi/2 lays the printed side up).
  function panel(u, h, v, w, height, key, paint, r = 0, pitch = 0, lit = false, surface = null, depth = 1) {
    model.panels.push({
      room: room?.id,
      x: x + c * u + s * v,
      y: y + h,
      z: z - s * u + c * v,
      w,
      h: height,
      key,
      paint,
      a: a + r,
      pitch,
      lit,
      surface,
      d: depth,
    })
  }
  function label(u, h, v, w, height, text, bg = '#16354b', fg = '#f9fbfd', r = 0, lit = false) {
    panel(
      u,
      h,
      v,
      w,
      height,
      [text, bg, fg, Math.round((10 * w) / height)].join('|'),
      (g, W, H) => {
        if (bg) {
          g.fillStyle = bg
          g.fillRect(0, 0, W, H)
        }
        const lines = text.split('\n')
        g.fillStyle = fg
        g.font =
          '600 ' +
          Math.round(
            Math.min((H * 0.58) / lines.length, W / (Math.max(...lines.map((l) => l.length)) * 0.59)),
          ) +
          'px Arial, sans-serif'
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        lines.forEach((line, i) =>
          g.fillText(
            line,
            W / 2,
            H * (0.51 + ((i - (lines.length - 1) / 2) * 0.85) / lines.length),
            W * 0.92,
          ),
        )
      },
      r,
      0,
      lit,
    )
  }
  function block(u, v, w, d, h = 1, r = 0, bottom = 0, kind = 'furniture') {
    const rect = {
      x: x + c * u + s * v,
      z: z - s * u + c * v,
      w,
      d,
      h: h + y,
      a: a + r,
      bottom: bottom + y,
      kind,
      room: room?.id,
    }
    model.obstacles.push(rect)
    return rect
  }
  function shade(u, v, w, d, opacity = 0.42, r = 0) {
    model.shadows.push({ x: x + c * u + s * v, z: z - s * u + c * v, w, d, a: a + r, opacity })
  }
  function light(u, h, v, radius = 2.5, power = 1, color = '#fff0d3', specular = false) {
    model.lights.push({
      x: x + c * u + s * v,
      z: z - s * u + c * v,
      y: h + y,
      radius,
      power,
      color,
      specular,
    })
  }
  function action(u, v, kind, label, to, r = 0) {
    model.actions.push({
      x: x + c * u + s * v,
      z: z - s * u + c * v,
      kind,
      label,
      to,
      yaw: a + r,
      room: room?.id,
    })
  }
  function mirror(u, h, v, w, height, count = 1, gap = 0.011, round = false) {
    const [cx, cz] = point(u, v)
    const pane = { x: cx, y: y + h, z: cz, w, h: height, a, room: room.id, count, gap, round }
    model.mirrors.push(pane)
    return pane
  }
  function seat(height, style, watch) {
    const seat = { x, z, a, y: y + height, room: room.id, style }
    if (watch) {
      const delta = Math.atan2(watch.x - x, watch.z - z) - a
      seat.watch = Math.atan2(Math.sin(delta), Math.cos(delta))
    }
    model.seats.push(seat)
    return seat
  }
  function target(u, v, r = Math.PI, pitch = 0.14) {
    // Some rooms turn a corner or continue into a much longer passage.
    // Their entry view can be set in plan coordinates independently of
    // the local work area and its orientation.
    if (room.arrival) {
      const [x, z, yaw, tilt] = room.arrival
      model.targets.set(room.id, { x, z, yaw, pitch: tilt ?? pitch })
      return
    }
    model.targets.set(room.id, { x: x + c * u + s * v, z: z - s * u + c * v, yaw: a + r, pitch })
  }
  return {
    at,
    point,
    xyz,
    mirror,
    roundMirror: (u, h, v, diameter) => mirror(u, h, v, diameter, diameter, 1, 0, true),
    seat,
    box,
    soft,
    cyl,
    cylinder,
    ball,
    cutout: primitive('cutout'),
    dispenser: primitive('dispenser'),
    pedestal: primitive('pedestal'),
    lid: primitive('lid'),
    rounded: primitive('rounded'),
    pillow: primitive('pillow'),
    armrest: primitive('armrest'),
    tubShell: primitive('tubShell'),
    welt: primitive('welt'),
    shadeCone: primitive('shadeCone'),
    soundBox: primitive('soundBox'),
    labBack: primitive('labBack'),
    schoolBack: primitive('schoolBack'),
    fieldDesk: primitive('fieldDesk'),
    foldedBird: primitive('foldedBird'),
    deskTop: primitive('deskTop'),
    deskRail: primitive('deskRail'),
    deskChair: primitive('deskChair'),
    chairRail: primitive('chairRail'),
    gear: primitive('gear'),
    channel: primitive('channel'),
    footCast: primitive('footCast'),
    hexBase: primitive('hexBase'),
    conicalFlask: primitive('conicalFlask'),
    sample: primitive('sample'),
    measure: primitive('measure'),
    bottle: primitive('bottle'),
    sleeve: primitive('sleeve'),
    bead: primitive('bead'),
    scopeHead: primitive('scopeHead'),
    scopeFrame: primitive('scopeFrame'),
    pebble: primitive('pebble'),
    reflector: primitive('reflector'),
    bowl: primitive('bowl'),
    basin: primitive('basin'),
    vanity: primitive('vanity'),
    oval: primitive('oval'),
    trap: primitive('trap'),
    spout: primitive('spout'),
    beam,
    rod,
    poly,
    panel,
    label,
    block,
    shade,
    light,
    action,
    target,
    x,
    y,
    z,
    a,
    model,
    room,
  }
}
