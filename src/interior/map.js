import { roomEdges } from './setups.js'
import { wayfinding } from './level.js'
import { clamp, roomAt, contains } from './model.js'

const halls = new Set([
  'admin-bend',
  'admin-lift',
  'admin-stair',
  'admin-court',
  'admin-gallery',
  'admin-hall',
  'corridor',
  'landing',
  'passage',
  'hub',
  'officeHub',
  'glassTower',
  'musicHall',
  'tower',
  'avenueGallery',
  'seligStair',
  'seligLobby',
  'hist-hall',
  'hist-pass',
  'hist-landing',
  'hist-stair',
  'hist-lift',
  'ag-niche',
  'ag-entry',
  'ag-elevator',
])
const utilities = new Set([
  'admin-break',
  'admin-copy',
  'admin-archive',
  'admin-supply',
  'admin-storage',
  'admin-wash',
  'bath',
  'bathSuite',
  'laundry',
  'kitchen',
  'sc-kitchen',
  'sc-pantry',
  'servery',
  'archive',
  'ws-wash',
  'ws-passage',
  'ws-store',
  'hist-wash',
  'hist-kitchen',
  'hist-servery',
  'hist-archive',
  'hist-stores',
  'hist-laundry',
  'linen',
  'supportShop',
  'ag-plant',
  'ag-wash',
  'ag-stock',
  'ag-copy',
  'ag-mail',
  'ag-pantry',
])
const isResidential = (r) => ['bedroom', 'double', 'hist-twin', 'hist-single'].includes(r.kind)
const isQuiet = (r) => halls.has(r.kind) || utilities.has(r.kind) || isResidential(r)
function mapColor(r, active) {
  if (active) return '#f7d492'
  if (isResidential(r)) return '#eef2f2'
  if (halls.has(r.kind)) return '#fcfcfa'
  if (utilities.has(r.kind)) return '#e1e2de'
  if (
    [
      'lounge',
      'reading',
      'library',
      'libraryAnnex',
      'towerBay',
      'admin-east',
      'wellbeing',
      'union',
      'study',
    ].includes(r.kind)
  )
    return '#cfe2d5'
  if (
    [
      'admin-board',
      'admin-office',
      'admin-admissions',
      'admin-interview',
      'admin-suite',
      'admin-upper',
      'office',
      'meeting',
      'officeBoard',
      'helpDesk',
      'ag-office',
      'ag-reception',
    ].includes(r.kind)
  )
    return '#d9dce7'
  return '#d0e0eb'
}
const labels = {
  landing: 'Stairs',
  academicLobby: 'Lobby',
  officeHub: 'Lobby',
  musicHall: 'Gallery',
  techLobby: 'Technology',
  cafe: 'Dolphin Bay',
  atrium: 'Lobby',
  oaklawn: 'Oaklawn',
  library: 'Sugg Library',
  glassTower: 'Tower',
  vault: 'Auditorium',
  seligStair: 'Stairs',
  maker: 'Maker Space',
}
const hallSections = { 'oaklawn-plaza': 'Plaza end', 'oaklawn-music': 'Music end' }
const mapName = (r, limit, lines) => {
  const text = hallSections[r.id] || labels[r.kind] || r.name
  // A number keeps adjacent teaching rooms distinct at phone scale.
  // Once there is space, show it alongside the full subject.
  if (r.classCode && limit >= r.classCode.length) {
    if (text.length <= limit && lines >= 2) return [text, r.classCode]
    if (text.length > limit) {
      const words = text.split(' ')
      const split = words.findIndex(
        (_, i) =>
          i > 0 && words.slice(0, i).join(' ').length <= limit && words.slice(i).join(' ').length <= limit,
      )
      if (split > 0 && lines >= 3)
        return [words.slice(0, split).join(' '), words.slice(split).join(' '), r.classCode]
      return [r.classCode]
    }
  }
  if (text.length <= limit) return [text]
  const words = text.split(' ')
  if (words.length > 1) {
    const prefix = words.slice(0, -1).join(' '),
      suffix = words.at(-1)
    if (lines >= 2 && Math.max(prefix.length, suffix.length) <= limit) return [prefix, suffix]
    if (
      words[0].length <= limit &&
      !['North', 'West', 'East', 'South', 'Upper', 'Lower'].includes(words[0])
    )
      return [words[0]]
  }
  return []
}
// The bounding box center of a turning corridor or a notched lobby can
// belong to a different room. Use the arrival, or the closest inside
// midpoint on a horizontal section through the room.
export function planAnchor(room) {
  if (contains(room.points, room.x, room.z)) return room
  if (room.arrival && contains(room.points, room.arrival[0], room.arrival[1]))
    return { x: room.arrival[0], z: room.arrival[1] }
  const levels = [...new Set(room.points.map((p) => p[1]))].sort((a, b) => a - b)
  let d = Infinity,
    best = room
  for (let i = 1; i < levels.length; i++) {
    const z = (levels[i - 1] + levels[i]) / 2
    const cross = []
    for (let j = 0; j < room.points.length; j++) {
      const [a, b] = room.points[j],
        [c, e] = room.points[(j + 1) % room.points.length]
      if (b > z !== e > z) cross.push(a + ((c - a) * (z - b)) / (e - b))
    }
    cross.sort((a, b) => a - b)
    for (let k = 1; k < cross.length; k += 2) {
      const x = (cross[k] + cross[k - 1]) / 2
      const distance = Math.hypot(x - room.x, z - room.z)
      if (distance < d && contains(room.points, x, z)) {
        best = { x, z }
        d = distance
      }
    }
  }
  return best
}
export function projection(width, height, floor, mode, place, focus) {
  const whole = mode === 'plan',
    mini = mode === 'mini'
  const margin = clamp(Math.min(width, height) * 0.117, 16, 27)
  const fit = Math.min((width - margin) / floor.w, (height - margin) / floor.d)
  const zoom = whole ? clamp(focus?.zoom ?? 1, 1, 12) : 1
  const scale = whole
    ? fit * zoom
    : mini
      ? width / 20
      : clamp(Math.min(width, height) / (place.zoom * 6.7), 8, 78)
  const cx =
    whole && zoom > 1
      ? clamp(focus.x, floor.x - floor.w / 2, floor.x + floor.w / 2)
      : whole
        ? floor.x
        : place.p.x
  const cz =
    whole && zoom > 1
      ? clamp(focus.z, floor.z - floor.d / 2, floor.z + floor.d / 2)
      : whole
        ? floor.z
        : place.p.z
  return {
    scale,
    cx,
    cz,
    point: (x, z) => [(x - cx) * scale + width / 2, (z - cz) * scale + height / 2],
    local: (u, v) => ({ x: (u - width / 2) / scale + cx, z: (v - height / 2) / scale + cz }),
  }
}
export function mapPoint(canv, mode, place, x, y, floor = place.floor, focus) {
  const rect = canv.getBoundingClientRect()
  const { local } = projection(rect.width, rect.height, floor, mode, place, focus)
  return local(x - rect.left, y - rect.top)
}
function positionMarker(g, point, p, mini) {
  const [x, z] = point(p.x, p.z)
  g.save()
  g.translate(x, z)
  g.rotate(Math.PI - p.yaw)
  const r = mini ? 9 : 10
  g.beginPath()
  g.moveTo(0, -r * 2.77)
  g.lineTo(r * 1.201, -r * 0.806)
  g.lineTo(-r * 1.201, -r * 0.806)
  g.closePath()
  g.fillStyle = '#2768ec55'
  g.fill()
  g.beginPath()
  g.arc(0, 0, r, 0, 2 * Math.PI)
  g.fillStyle = '#2265d9'
  g.shadowColor = '#12395288'
  g.shadowBlur = 5
  g.fill()
  g.shadowBlur = 0
  g.strokeStyle = 'white'
  g.lineWidth = 2.2
  g.stroke()
  g.fillStyle = 'white'
  g.beginPath()
  g.moveTo(0, -5.57)
  g.lineTo(4.9, 3.67)
  g.lineTo(0, 1.682)
  g.lineTo(-4.9, 3.67)
  g.closePath()
  g.fill()
  g.restore()
}
function route(g, point, p, trail) {
  g.beginPath()
  g.moveTo(...point(p.x, p.z))
  for (const q of trail) g.lineTo(...point(q.x, q.z))
  g.lineWidth = 6
  g.strokeStyle = '#ffffffe2'
  g.stroke()
  g.lineWidth = 3
  g.strokeStyle = '#2271d8'
  g.stroke()
  g.beginPath()
  g.arc(...point(trail.at(-1).x, trail.at(-1).z), 5, 0, Math.PI * 2)
  g.fillStyle = '#225ba4'
  g.fill()
}
// Draw in screen space so the path stays legible on small plans and
// reserve its path before placing text, arrows and door symbols.
function previewLine(g, point, line, marks, width, height, onFloor) {
  const points = line.map((q) => point(q.x, q.z))
  const first = points[0],
    last = points.at(-1)
  g.beginPath()
  g.moveTo(...first)
  for (let i = 1; i < points.length; i++) g.lineTo(...points[i])
  g.lineWidth = 6.8
  g.strokeStyle = '#fffffff5'
  g.stroke()
  g.lineWidth = 3.7
  g.strokeStyle = '#1b61cd'
  g.stroke()
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1],
      dx = points[i][0] - x,
      dy = points[i][1] - y
    const len = Math.hypot(dx, dy)
    const n = Math.ceil(len / 7)
    for (let j = 0; j < n; j++) {
      const u = x + (dx * j) / n,
        v = y + (dy * j) / n
      if (u > -12 && u < width + 12 && v > -12 && v < height + 12) marks.push([u, v, 4.7])
    }
    if (len < 42) continue
    const arrows = Math.ceil(len / 95)
    g.save()
    g.translate(x, y)
    g.rotate(Math.atan2(dy, dx))
    g.lineWidth = 1.7
    g.strokeStyle = '#fff'
    for (let j = 0; j < arrows; j++) {
      const x = (len * (j + 0.5)) / arrows
      g.beginPath()
      g.moveTo(x - 2, -2.4)
      g.lineTo(x + 0.7, 0)
      g.lineTo(x - 2, 2.4)
      g.stroke()
    }
    g.restore()
  }
  const marker = ([x, y], r, fill, stroke) => {
    marks.push([x, y, r])
    g.beginPath()
    g.arc(x, y, r, 0, 2 * Math.PI)
    g.fillStyle = fill
    g.fill()
    g.lineWidth = 2.2
    g.strokeStyle = stroke
    g.stroke()
  }
  if (!onFloor) marker(first, 4.1, '#fff', '#1b61cd')
  marker(last, 5.8, '#174c9d', '#fff')
}
function stairDrawing(g, point, scale, stairs, symbols) {
  // Positive yaw turns +z toward +x. Each painted flight occupies
  // just its own lane and runs from the floor to the return landing.
  const marked = new Set()
  for (const s of stairs) {
    // Draw the last flight in S-1 without offering another floor.
    if (s.additional) stairDrawing(g, point, scale, [s.additional], symbols)
    const { x, z } = s.start
    const w = s.w * 0.435 * scale,
      h = (s.treads ?? s.travel) * scale
    const [u, v] = point(x, z)
    const r = h + w
    if (u + r < 0 || v + r < 0 || u - r > g.canvas.width || v - r > g.canvas.height) continue
    if (w > 3) {
      g.save()
      g.translate(u, v)
      g.rotate(-s.heading)
      g.fillStyle = '#8a9cb96b'
      g.fillRect(-w / 2, 0, w, h)
      g.strokeStyle = '#45546db3'
      g.lineWidth = Math.min(1.4, w * 0.077)
      g.beginPath()
      for (let i = 0; i <= s.steps; i += Math.max(1, Math.ceil((s.steps * 2.6) / h))) {
        g.moveTo(-w / 2, (h * i) / s.steps)
        g.lineTo(w / 2, (h * i) / s.steps)
      }
      g.stroke()
      g.restore()
    }
    if (!s.localOnly && !marked.has(s.room)) {
      marked.add(s.room)
      const dual = stairs.some((q) => q.room === s.room && q.sign !== s.sign)
      symbols.push({
        p: point(s.middle.x, s.middle.z),
        txt: dual ? '↕' : s.sign > 0 ? '↑' : '↓',
        level: true,
      })
    }
  }
}
function dimensions(c, mode) {
  if (mode === 'mini') {
    const W = 156,
      H = 156
    return [W, H, c.width / W]
  }
  const W = c.clientWidth,
    H = c.clientHeight
  if (mode === 'plan') {
    const ratio = Math.min(2, window.devicePixelRatio || 1)
    const w = Math.max(1, Math.round(W * ratio)),
      h = Math.max(1, Math.round(H * ratio))
    if (c.width !== w || c.height !== h) {
      c.width = w
      c.height = h
    }
  }
  return [W, H, c.width / W]
}

export function drawPlan(
  c,
  mode,
  place,
  floor = place.floor,
  selected = place?.room,
  points,
  focus,
  preview,
) {
  const [W, H, dpr] = dimensions(c, mode)
  if (W < 2 || H < 2) return
  const g = c.getContext('2d')
  const mini = mode === 'mini',
    plan = mode === 'plan'
  const { point, scale } = projection(W, H, floor, mode, place, focus)
  const onFloor = floor === place?.floor
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  g.fillStyle = plan ? '#eef0f2' : '#a9c0b4'
  g.fillRect(0, 0, W, H)
  if (!mini) {
    const gap = plan ? 17 : 38
    g.fillStyle = plan ? '#d5d9dc' : '#90ada0'
    for (let x = 0; x < W; x += gap) for (let y = 0; y < H; y += gap) g.fillRect(x, y, 1.18, 1.18)
  }
  g.lineJoin = 'round'
  g.lineCap = 'round'
  const visible = []
  for (const room of floor.rooms) {
    const [x, z] = point(room.x, room.z)
    const w = room.w * scale,
      d = room.d * scale
    if (x + w / 2 < 0 || x - w / 2 > W || z + d / 2 < 0 || z - d / 2 > H) continue
    g.beginPath()
    room.points.forEach(([u, v], i) => {
      const q = point(u, v)
      if (!i) g.moveTo(...q)
      else g.lineTo(...q)
    })
    g.closePath()
    g.fillStyle = mapColor(room, room === selected)
    g.fill()
    visible.push({ room, x, z, w, d })
  }
  const setup = preview?.setup ?? (place?.building?.floors.includes(floor) ? place.model?.setup : undefined)
  const { stairs, actions, furniture } = wayfinding(floor, undefined, setup)
  if (plan ? focus?.zoom > 1 && scale >= 12 : onFloor) {
    for (const o of plan ? furniture : place.model.obstacles) {
      if (['wall', 'exit'].includes(o.kind) || o.bottom > 1.981) continue
      const [x, y] = point(o.x, o.z)
      const w = o.w * scale,
        d = o.d * scale,
        r = Math.max(w, d)
      if (x + r < 0 || x - r > W || y + r < 0 || y - r > H) continue
      g.save()
      g.translate(x, y)
      g.rotate(-o.a)
      g.fillStyle = plan
        ? o.h > 1.325
          ? '#46576948'
          : '#45546825'
        : o.h > 1.325
          ? '#53636f78'
          : '#53636f45'
      g.fillRect(-w * 0.5, -d * 0.5, w, d)
      g.restore()
    }
  }
  const candidates = []
  for (const e of roomEdges(floor, setup)) {
    if (e.counter) continue
    let start = 0
    g.strokeStyle = e.other ? '#78838c' : '#374652'
    g.lineWidth = e.other ? clamp(scale * 0.124, 0.98, 2.81) : clamp(scale * 0.172, 1.657, 4.11)
    g.beginPath()
    for (const opening of [...e.doors, { t: e.len, w: 0 }]) {
      const end = opening.t - opening.w / 2
      if (end - start > 0.04) {
        g.moveTo(...point(...e.point(start)))
        g.lineTo(...point(...e.point(end)))
      }
      start = opening.t + opening.w / 2
      if (opening.external)
        candidates.push({ p: point(opening.x, opening.z), txt: opening.route ? '↔' : '↗' })
    }
    g.stroke()
  }
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  stairDrawing(g, point, scale, stairs, candidates)
  for (const action of actions) {
    const p = point(action.x, action.z)
    const level = action.kind !== 'link'
    candidates.push({ p, txt: level ? '↕' : '↔', level })
  }
  // Resolve touching entrance and stair markers as the plan scales.
  // Reserve space for the player and selection without moving a door.
  const radius = mini ? 6 : plan ? clamp(4.65 + scale * 0.39, 5.6, 7.7) : 7.7
  const marks = [],
    symbols = []
  const clear = ([x, y], gap) => marks.every(([a, b, r]) => Math.hypot(a - x, b - y) > gap + r + 1.65)
  if (onFloor) marks.push([...point(place.p.x, place.p.z), mini ? 9 : 10])
  let dot = null
  if (plan && preview) previewLine(g, point, preview.line, marks, W, H, onFloor)
  else if (plan && selected) {
    const t = planAnchor(selected)
    if (Math.min(selected.w, selected.d) * scale < 24 || t !== selected) {
      const target = points?.get(selected.id)
      const center = target && contains(selected.points, target.x, target.z) ? target : t
      const pos = point(center.x, center.z)
      if (clear(pos, 5.5)) dot = pos
    }
  }
  for (const item of candidates) {
    const [x, y] = item.p
    if (x < radius || y < radius || x > W - radius || y > H - radius || !clear(item.p, radius)) continue
    if (dot && Math.hypot(dot[0] - x, dot[1] - y) < radius + 7.15) continue
    symbols.push(item)
    marks.push([x, y, radius])
  }
  if (!mini) {
    const size = clamp(scale * 0.94, 10, 14)
    for (const row of visible) {
      const { room: r, x, z, w, d } = row
      if ((isQuiet(r) && r !== selected && scale < 16) || d < 14 || w < 18 || !contains(r.points, r.x, r.z))
        continue
      const font = r === selected || !isQuiet(r) ? size : size * 0.91
      g.font =
        (r === selected ? '700 ' : '550 ') + font + 'px -apple-system,BlinkMacSystemFont,Arial,sans-serif'
      const names = mapName(r, Math.floor((w - 6) / (0.526 * font)), Math.floor((d - 6) / font))
      if (!names.length || names.length * font + 6 > d) continue
      const space = names.length * font + 3
      const labelWidth = Math.min(w - 5, Math.max(...names.map((n) => g.measureText(n).width)))
      if (x - labelWidth * 0.5 < 2 || x + labelWidth * 0.5 > W - 2) continue
      const inside = (dx, dy) => contains(r.points, r.x + dx / scale, r.z + dy / scale)
      const adjust = Math.min(space, (d - space) * 0.433)
      const mid = [0, -adjust, adjust].find(
        (shift) =>
          Math.abs(shift) + space * 0.5 < d * 0.49 &&
          z + shift - space * 0.5 > 2 &&
          z + shift + space * 0.5 < H - 2 &&
          (r.points.length === 4 ||
            [-0.5, 0, 0.5].every(
              (f) =>
                inside(labelWidth * f, shift - space * 0.5) && inside(labelWidth * f, shift + space * 0.5),
            )) &&
          !(
            dot &&
            r !== selected &&
            Math.abs(dot[0] - x) < labelWidth * 0.5 + 8 &&
            Math.abs(dot[1] - z - shift) < space * 0.5 + 8
          ) &&
          !marks.some(
            ([u, v, rad]) =>
              Math.abs(u - x) < labelWidth * 0.5 + rad + 2 &&
              Math.abs(v - z - shift) < space * 0.5 + rad + 2,
          ),
      )
      if (mid === undefined) continue
      if (r === selected) dot = null
      for (let j = 0; j < names.length; j++) {
        const y = z + mid + (j - (names.length - 1) / 2) * (font + 0.7)
        g.lineWidth = 3
        g.strokeStyle = mapColor(r, r === selected)
        g.strokeText(names[j], x, y, w - 5)
        g.fillStyle = names[j] === r.classCode && j ? '#4b5662' : '#243442'
        g.fillText(names[j], x, y, w - 5)
      }
    }
  }
  for (const {
    p: [x, y],
    txt,
    level,
  } of symbols) {
    const size = radius
    g.beginPath()
    g.arc(x, y, size, 0, Math.PI * 2)
    g.fillStyle = level ? '#3d4b69' : '#176a63'
    g.fill()
    g.lineWidth = 1
    g.strokeStyle = '#fff'
    g.stroke()
    g.font = '700 ' + Math.round(size * 1.69) + 'px Arial'
    g.fillStyle = '#fff'
    g.fillText(txt, x, y + 0.3)
  }
  if (dot) {
    g.beginPath()
    g.arc(...dot, 5.5, 0, Math.PI * 2)
    g.fillStyle = '#a3591a'
    g.fill()
    g.strokeStyle = '#fff'
    g.lineWidth = 2
    g.stroke()
  }
  if (onFloor) {
    if (place.trail.length && !preview) route(g, point, place.p, place.trail)
    positionMarker(g, point, place.p, mini)
  }
}
export function pickRoom(c, floor, x, y, focus) {
  const hit = mapPoint(c, 'plan', null, x, y, floor, focus)
  return roomAt(floor, hit.x, hit.z)
}
