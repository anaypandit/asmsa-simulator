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
const mapName = (r, limit, lines) => {
  const text = labels[r.kind] || r.name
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
    if (Math.max(prefix.length, suffix.length) <= limit) return [prefix, suffix]
    if (
      words[0].length <= limit &&
      !['North', 'West', 'East', 'South', 'Upper', 'Lower'].includes(words[0])
    )
      return [words[0]]
  }
  return []
}
export function projection(width, height, floor, mode, place, focus) {
  const whole = mode === 'plan',
    mini = mode === 'mini'
  const fit = Math.min((width - 27) / floor.w, (height - 27) / floor.d)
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
function stairDrawing(g, point, scale, stairs, symbols) {
  // Positive yaw turns +z toward +x. Each painted flight occupies
  // just its own lane and runs from the floor to the return landing.
  const marked = new Set()
  for (const s of stairs) {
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
    if (!marked.has(s.room)) {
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

export function drawPlan(c, mode, place, floor = place.floor, selected = place?.room, points, focus) {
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
  const { stairs, actions, furniture } = wayfinding(floor)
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
  const symbols = []
  for (const e of floor.parts) {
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
        symbols.push({ p: point(opening.x, opening.z), txt: opening.route ? '↔' : '↗' })
    }
    g.stroke()
  }
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  stairDrawing(g, point, scale, stairs, symbols)
  for (const action of actions) {
    const p = point(action.x, action.z)
    const level = action.kind !== 'link'
    if (symbols.some((s) => Math.hypot(s.p[0] - p[0], s.p[1] - p[1]) < (mini ? 11 : 14))) continue
    symbols.push({ p, txt: level ? '↕' : '↔', level })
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
      const marks = symbols.map((s) => s.p)
      if (onFloor) marks.push(point(place.p.x, place.p.z))
      const mid = [0, -space, space].find(
        (shift) =>
          Math.abs(shift) + space * 0.5 < d * 0.49 &&
          !marks.some(
            ([u, v]) =>
              Math.abs(u - x) < labelWidth * 0.5 + 12 && Math.abs(v - z - shift) < space * 0.5 + 10,
          ),
      )
      if (mid === undefined) continue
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
    const size = mini ? 6 : 7.7
    g.beginPath()
    g.arc(x, y, size, 0, Math.PI * 2)
    g.fillStyle = level ? '#3d4b69' : '#176a63'
    g.fill()
    g.lineWidth = 1
    g.strokeStyle = '#fff'
    g.stroke()
    g.font = '700 ' + (mini ? 10 : 13) + 'px Arial'
    g.fillStyle = '#fff'
    g.fillText(txt, x, y + 0.3)
  }
  if (plan && selected) {
    const [x, z] = point(selected.x, selected.z)
    if (
      Math.min(selected.w, selected.d) * scale < 24 ||
      !contains(selected.points, selected.x, selected.z)
    ) {
      const t = points?.get(selected.id) || selected
      g.beginPath()
      g.arc(...(t === selected ? [x, z] : point(t.x, t.z)), 5.5, 0, Math.PI * 2)
      g.fillStyle = '#a3591a'
      g.fill()
      g.strokeStyle = '#fff'
      g.lineWidth = 2
      g.stroke()
    }
  }
  if (onFloor) {
    if (place.trail.length) route(g, point, place.p, place.trail)
    positionMarker(g, point, place.p, mini)
  }
}
export function pickRoom(c, floor, x, y, focus) {
  const hit = mapPoint(c, 'plan', null, x, y, floor, focus)
  return roomAt(floor, hit.x, hit.z)
}
