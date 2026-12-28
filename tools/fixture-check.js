// Geometric smoke tests for the artwork. These use Three's coordinates
// and object axes, independently of the coarser player collision map.
import { Box3, Euler, Matrix4, Vector3 } from 'three'
import { OBB } from 'three/addons/math/OBB.js'
import { textileGeometry } from '../src/interior/textiles.js'

const tolerance = 0.01
const cloth = new Map()
const corner = new Vector3()
const angles = new Euler()
const matrix = new Matrix4()
const unit = new Box3(new Vector3(-0.5, -0.5, -0.5), new Vector3(0.5, 0.5, 0.5))

function extent(p) {
  const bounds = new Box3()
  if (p.vertices) {
    for (const point of p.vertices) bounds.expandByPoint(corner.set(...point))
    return bounds
  }
  if (p.surface && p.surface !== 'letters') {
    // Blankets hang down the sides of the bed. A flat plane at the top
    // misses the folds and the things sitting on them.
    if (!cloth.has(p.surface)) {
      const geometry = textileGeometry(p.surface)
      geometry.computeBoundingBox()
      cloth.set(p.surface, geometry.boundingBox)
      geometry.dispose()
    }
    bounds.copy(cloth.get(p.surface))
  } else {
    bounds.copy(unit)
    if (!p.kind) bounds.min.z = bounds.max.z = 0
  }
  matrix.makeRotationFromEuler(angles.set(p.pitch || 0, p.a || 0, p.roll || 0, 'YXZ'))
  matrix.scale(corner.set(p.w, p.h, p.d || 1))
  matrix.setPosition(p.x, p.y, p.z)
  return bounds.applyMatrix4(matrix)
}

// Join groups of neighbouring bounds. Any chain ending at the floor,
// ceiling or shell is plausible support. A gap here warrants inspection.
// A pass cannot prove true surface contact on a curved or hollow mesh.
function separated(items) {
  const parent = Int32Array.from(items, (_, i) => i)
  const size = new Int32Array(items.length).fill(1)
  const grounded = Uint8Array.from(items, (o) => o.fixed)
  function root(i) {
    while (i !== parent[i]) {
      parent[i] = parent[parent[i]]
      i = parent[i]
    }
    return i
  }
  function join(i, j) {
    let a = root(i),
      b = root(j)
    if (a === b || (grounded[a] && grounded[b])) return
    if (size[a] < size[b]) [a, b] = [b, a]
    parent[b] = a
    size[a] += size[b]
    grounded[a] |= grounded[b]
  }
  for (let i = 0; i < items.length; i++) {
    const { min, max } = items[i].bounds
    for (let j = i + 1; j < items.length; j++) {
      const other = items[j].bounds
      if (other.min.x > max.x + tolerance) break
      if (
        min.y > other.max.y + tolerance ||
        min.z > other.max.z + tolerance ||
        max.y + tolerance < other.min.y ||
        max.z + tolerance < other.min.z
      )
        continue
      join(i, j)
    }
  }
  const groups = new Map()
  for (let i = 0; i < items.length; i++) {
    const j = root(i)
    if (grounded[j]) continue
    if (!groups.has(j)) groups.set(j, [])
    groups.get(j).push(items[i].piece)
  }
  return [...groups.values()]
}

function describe(p) {
  const at = p.vertices?.[0] || [p.x, p.y, p.z]
  return [p.room, p.mat || p.key || 'polygon', at.map((t) => t.toFixed(3)).join(',')].join(' ')
}

function doorway(opening) {
  // Allow for the jamb and threshold. Keep the test within the
  // doorway so objects above the lintel or outside the trim can stay.
  const from = (opening.threshold || 0) + 0.18
  // Bespoke arches include their own returns, parked leaves and hardware.
  // For those, check the central three quarters of the opening below
  // the spring of the arch. Use the actual jamb inset on normal doors.
  const arch = opening.style === 'arch'
  const to = (opening.threshold || 0) + Math.min(arch ? 2.04 : 2.11, opening.h - 0.08)
  const halfWidth = arch ? opening.w * 0.375 : opening.w / 2 - 0.068
  if (halfWidth <= 0 || to <= from) return
  const o = new OBB()
  o.center.set(opening.x, (from + to) / 2, opening.z)
  o.halfSize.set(halfWidth, (to - from) / 2, 0.16)
  o.rotation.setFromMatrix4(matrix.makeRotationY(opening.a))
  return o
}

// A rotated rail can have a very large axis-aligned box. Use a
// separating-axis check in the doorway frame for the final decision.
function overlaps(o, p) {
  const body = new OBB()
  body.center.set(p.x, p.y, p.z)
  body.halfSize.set(p.w / 2, p.h / 2, p.kind ? p.d / 2 : 0.0005)
  matrix.makeRotationFromEuler(angles.set(p.pitch || 0, p.a || 0, p.roll || 0, 'YXZ'))
  body.rotation.setFromMatrix4(matrix)
  return o.intersectsOBB(body)
}

// Is the front of a flat sign, print or mirror embedded in a
// parallel solid? A thin finish on the reverse side of a wall can
// hide a print even when the wall centreline leaves enough space.
function checkPanels(model) {
  const buried = []
  let faces = 0
  const boxes = model.pieces.filter(
    (p) =>
      p.kind === 'box' &&
      !p.pitch &&
      !p.roll &&
      p.w > 0.04 &&
      p.h > 0.04 &&
      !/^(glass|view|mesh|perforated|water) /.test(p.mat),
  )
  for (const p of [...model.panels, ...model.mirrors]) {
    if (p.surface || p.pitch || p.roll || !p.w || !p.h) continue
    // The mosaic is a wall finish intended to run behind mirrors.
    if (p.key?.startsWith('wellness-mosaic-')) continue
    faces++
    const s = Math.sin(p.a),
      c = Math.cos(p.a)
    for (const q of boxes) {
      const x = p.x - q.x,
        z = p.z - q.z
      const d = x * s + z * c
      if (d > q.d / 2 - 0.00012 || d < -q.d / 2 - 0.001) continue
      const width = Math.min(p.w, q.w, 0.5 * (p.w + q.w) - Math.abs(x * c - z * s))
      const height = Math.min(p.h, q.h, 0.5 * (p.h + q.h) - Math.abs(p.y - q.y))
      if (width < 0.004 || height < 0.004 || Math.abs(Math.sin((q.a || 0) - p.a)) > 0.0001) continue
      const area = (width * height) / (p.w * p.h)
      if (area >= 0.05) buried.push([p.room, p.key || 'mirror', describe(q), Math.round(100 * area)])
    }
  }
  return { buried, faces }
}

export function checkFixtures(model) {
  const heights = new Map(model.floor.rooms.map((r) => [r.id, r.height]))
  const items = []
  for (const list of [model.pieces, model.panels, model.polygons])
    for (const piece of list) {
      const bounds = extent(piece)
      const top = heights.get(piece.room) ?? model.floor.height
      const fixed = piece.shell || bounds.min.y <= tolerance || bounds.max.y >= top - tolerance
      items.push({ piece, bounds, fixed })
    }
  items.sort((a, b) => a.bounds.min.x - b.bounds.min.x)
  const detached = separated(items).map((group) => [group.length, describe(group[0])])
  const blocked = []
  let doors = 0
  for (const opening of model.openings) {
    // Open boundaries can run straight across one continuous room.
    // Doors leading outside a level can have custom leaves of their own.
    if (!opening.to || opening.style === 'open') continue
    const o = doorway(opening)
    if (!o) continue
    doors++
    const range = o.halfSize.x + o.halfSize.z
    for (const { piece: p, bounds } of items) {
      if (bounds.min.x > o.center.x + range) break
      if (
        p.shell ||
        p.vertices ||
        bounds.max.x < o.center.x - range ||
        bounds.min.z > o.center.z + range ||
        bounds.max.z < o.center.z - range ||
        bounds.min.y > o.center.y + o.halfSize.y ||
        bounds.max.y < o.center.y - o.halfSize.y
      )
        continue
      if (overlaps(o, p)) blocked.push([opening.from, opening.to, describe(p)])
    }
  }
  return { count: items.length, doors, detached, blocked, ...checkPanels(model) }
}
