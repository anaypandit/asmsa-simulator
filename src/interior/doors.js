import { sliders, sliderLeaf, sliderOpening, sliderPosition } from './sliders.js'
import * as T from 'three'
import { clamp, frame } from './model.js'

const metal = 'metal #b5afa5',
  trim = 'metal #4b4d4b',
  glass = 'glass #c1d3d4'
const movingWidth = (d, twin) => (d.w - 0.156) / (twin ? 2 : 1)
const pivotAt = (d, side) => side * (d.w * 0.5 - 0.069)
const privacy = new Set([
  'bedroom',
  'double',
  'bath',
  'bathSuite',
  'health',
  'laundry',
  'wc-bath',
  'admin-wash',
  'ag-wash',
  'ws-wash',
])
const common = new Set([
  'corridor',
  'passage',
  'techLobby',
  'hub',
  'atrium',
  'landing',
  'admin-hall',
  'admin-gallery',
  'admin-court',
])

// Select a free swing arc in the furnished model. Prefer to open into
// the destination. If neither reveal is clear, keep a simple open frame.
// The leaves open automatically, with no new key or action to learn.
export function doorLayouts(model, nav) {
  if (nav.doors) return nav.doors
  const byId = new Map(model.floor.rooms.map((r) => [r.id, r]))
  const result = []
  const openings = model.innerDoors ? model.openings.concat(model.innerDoors) : model.openings
  for (const d of openings) {
    if (d.external || !['door', 'glass', 'frame'].includes(d.style) || d.w > 2.765) continue
    const from = byId.get(d.from),
      to = byId.get(d.to)
    if (!from || !to || from.handmade || to.handmade) continue
    const c = Math.cos(d.a),
      s = Math.sin(d.a)
    const twin = d.w > 1.39
    const width = movingWidth(d, twin)
    const discreet =
      privacy.has(from.kind) ||
      privacy.has(to.kind) ||
      d.style === 'frame' ||
      from.kind.startsWith('hist-') ||
      to.kind.startsWith('hist-')
    // Avoid opening across the fixture line in the shallow shared
    // baths. The door can usually tuck into the bedroom recess.
    const preferred = d.swingOut || common.has(to.kind) || to.kind === 'bath' ? d.side : -d.side
    // A sweep in an empty alcove can still leave its panel lying
    // across another doorway. Keep those thresholds clear as well.
    const adjacent = model.openings.filter(
      (edge) => edge !== d && Math.hypot(edge.x - d.x, edge.z - d.z) < 0.5 * (d.w + edge.w) + width + 0.58,
    )
    const stairs = model.stairs.filter((t) => Math.hypot(t.x - d.x, t.z - d.z) < d.w / 2 + width + 1.762)
    const clear = (side, dir, angle) => {
      for (let step = 0; step <= 10; step++) {
        const t = step / 10,
          a = angle * t
        for (let test = 1; test <= 4; test++) {
          const u = pivotAt(d, side) - side * width * test * 0.25 * Math.cos(a)
          const v = dir * (Math.sin(a) * width * test * 0.25 + Math.min(1, t * 2) * 0.142)
          const x = d.x + c * u + s * v,
            z = d.z - s * u + c * v
          if (!nav.open(x, z, 0.034)) return false
          if (step === 10)
            for (const e of adjacent) {
              const dx = x - e.x,
                dz = z - e.z
              const ec = Math.cos(e.a),
                es = Math.sin(e.a)
              if (
                Math.abs(dx * es + dz * ec) < 0.851 &&
                Math.abs(dx * ec - dz * es) < Math.min(0.51, e.w / 2 - 0.076)
              )
                return false
            }
          if (step === 10)
            for (const flight of stairs) {
              // For a door within the stairwell only the flight's
              // approach is on this storey. Its leave point is on
              // the next storey. A return flight has its own record.
              const sx = Math.sin(flight.heading),
                sz = Math.cos(flight.heading)
              for (const lane of d.from === d.to ? [flight] : [flight, flight.leave]) {
                const dx = x - lane.x,
                  dz = z - lane.z
                const run = dx * sx + dz * sz
                if (run > -0.369 && run < 1.358 && Math.abs(dx * sz - dz * sx) < 0.361) return false
              }
            }
        }
      }
      return true
    }
    let layout
    // Opposite bedroom doors have a narrow shared corridor. Prefer
    // an inward quarter turn to two overlapping arcs out in the hall.
    const keepSide =
      d.residenceTrim ||
      !!to.studentSpace ||
      (to.kind === 'bedroom' && to.recess) ||
      (to.kind === 'bath' && from.recess)
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 2; j++) {
        const quarterTurn = d.quarterTurn || d.ajar || d.residenceTrim || d.storefront ? 0 : 1
        const angle = (keepSide ? j : i) === quarterTurn ? Math.PI / 2 : Math.PI
        const dir = (keepSide ? i : j) ? -preferred : preferred
        const sides = [-1, 1].filter((h) => clear(h, dir, angle))
        if (sides.length < (twin ? 2 : 1)) continue
        const hinge = to.recess
          ? (to.bathJamb ? -1 : 1) * Math.sign(to.mirror * Math.cos(to.angle - d.a))
          : (d.hinge ?? 0)
        layout = {
          d,
          c,
          s,
          angle,
          dir,
          width,
          private: discreet,
          leaves: twin ? sides : [sides.includes(hinge) ? hinge : sides[0]],
        }
        break
      }
      if (layout) break
    }
    if (layout) result.push(layout)
  }
  return result
}

// Position is the moving hinge. The slight offset keeps the panel
// clear of its jamb when it folds flush to the wall.
export function hingeAt({ d, dir, angle, c, s }, side, amount, out) {
  const u = pivotAt(d, side)
  const v = dir * 0.142 * Math.min(amount * 2, 1)
  out.a = d.a + side * dir * angle * amount
  out.x = d.x + c * u + s * v
  out.z = d.z - s * u + c * v
  return out
}

export function restingPanels(doors, add) {
  // Proximity opens a door before a walker or camera can touch it.
  // Reserve the actual open position when planning or moving.
  for (const door of doors)
    for (const side of door.leaves) {
      const { x, z, a } = hingeAt(door, side, 1, {})
      const w = door.width
      add({
        x: x - side * w * 0.5 * Math.cos(a),
        z: z + side * w * 0.5 * Math.sin(a),
        a,
        w,
        d: 0.048,
        bottom: 0,
        h: door.d.h - 0.08,
        kind: 'leaf',
      })
    }
}

function leaf(door, side, box) {
  const h = door.d.h - 0.098,
    w = door.width
  const wood =
    door.d.finish || (door.d.style === 'glass' ? trim : door.private ? 'oak #956b4a' : 'oak #c69c73')
  const rect = (x, y, z, W, H, D, mat, round) => box(-side * x, y, z, W, H, D, mat, round)
  // Door coordinates run from its hinge to its latch.
  const band = (l, r, y, height, mat = wood) => rect((l + r) / 2, y + 0.016, 0, r - l, height, 0.048, mat)
  if (door.private || door.d.residenceTrim) {
    band(0, w, h / 2, h)
    if (door.d.residenceTrim) {
      // Keep the closer on the hall face as the leaf turns. The
      // shallow housing clears the jamb with the leaf folded back.
      const z = door.d.side
      rect(0.195, h - 0.061, z * 0.047, 0.265, 0.075, 0.044, 'metal #808186')
      rect(0.195, h - 0.057, z * 0.07, 0.251, 0.049, 0.005, 'metal #afb1b6')
      rect(0.222, h - 0.011, z * 0.051, 0.288, 0.012, 0.022, trim)
      rect(0.077, h - 0.016, z * 0.051, 0.019, 0.031, 0.02, trim)
    } else
      for (const sign of [-1, 1]) rect(w / 2, 0.193, sign * 0.025, w - 0.034, 0.327, 0.006, 'metal #a19580')
  } else {
    const clear = door.d.style === 'glass'
    const l = clear ? 0.078 : w * 0.52,
      r = w - (clear ? 0.078 : w * 0.177)
    const bottom = clear ? 0.183 : h * 0.539,
      top = h - 0.137
    band(0, l, h / 2, h)
    band(r, w, h / 2, h)
    band(l, r, bottom / 2, bottom)
    band(l, r, (top + h) / 2, h - top)
    rect((l + r) / 2, (bottom + top) / 2 + 0.016, 0, r - l, top - bottom, 0.009, glass)
    for (const x of [l, r]) rect(x, (bottom + top) / 2 + 0.016, 0, 0.022, top - bottom, 0.053, trim)
    for (const y of [bottom, top]) rect((l + r) / 2, y + 0.016, 0, r - l, 0.023, 0.053, trim)
  }
  if (door.d.storefront) {
    // The deep push bar joins the two stiles and moves with the leaf.
    const z = door.d.side
    rect(w / 2, 1.101, 0, w, 0.181, 0.068, wood)
    rect(w / 2, 1.114, z * 0.061, w - 0.092, 0.071, 0.054, 'metal #514b43')
    rect(w / 2, 1.109, z * 0.089, w - 0.103, 0.042, 0.006, 'metal #776b60')
    for (const y of [0.87, 1.337]) rect(w - 0.109, y, -z * 0.067, 0.028, 0.025, 0.088, wood)
    rect(w - 0.109, 1.104, -z * 0.112, 0.03, 0.496, 0.03, 'metal #85786a')
    rect(0.172, h - 0.046, z * 0.04, 0.286, 0.061, 0.057, trim)
    return
  }
  for (const y of [0.191, h / 2, h - 0.153]) rect(0, y, 0, 0.025, 0.114, 0.057, metal)
  for (const sign of [-1, 1]) {
    const x = w - 0.081
    if (door.d.residenceTrim) {
      // Round escutcheon and lever stay with the turning panel.
      const latch = x + 0.019
      const height = 0.971
      rect(latch, height, sign * 0.029, 0.083, 0.083, 0.012, metal, true)
      rect(latch, height, sign * 0.041, 0.052, 0.052, 0.015, metal, true)
      rect(latch, height, sign * 0.057, 0.029, 0.029, 0.035, metal, true)
      rect(latch - 0.043, height, sign * 0.077, 0.117, 0.019, 0.025, metal)
      rect(latch - 0.092, height, sign * 0.069, 0.019, 0.018, 0.022, metal)
      continue
    }
    rect(x, 0.998, sign * 0.028, 0.042, 0.181, 0.013, metal)
    rect(x, 0.996, sign * 0.052, 0.02, 0.024, 0.041, metal)
    rect(x - 0.053, 0.996, sign * 0.078, 0.127, 0.022, 0.023, metal)
  }
}

// Exterior window previews normally omit moving parts. The storefront's inner
// pair stays shut until the walker is inside the airlock. Project those
// same stiles, push bars and handles through the outer glass.
export function entrancePreview(model) {
  const first = model.pieces.length
  for (const d of model.openings) {
    if (!d.storefront && !d.automatic) continue
    const base = frame(model, d.x, d.z, d.a, 0.003, { id: d.from })
    for (const side of [-1, 1]) {
      if (d.storefront) {
        const pivot = base.at(pivotAt(d, side), 0)
        leaf({ d, width: movingWidth(d, true) }, side, pivot.box)
      } else {
        const dx = Math.cos(d.a) * side * d.automatic.travel
        const dz = -Math.sin(d.a) * side * d.automatic.travel
        sliderLeaf({ d }, side, (...args) => {
          base.box(...args)
          model.pieces.at(-1).slide = { dx, dz }
        })
      }
    }
  }
  for (let i = first; i < model.pieces.length; i++) model.pieces[i].entrance = true
}

// In the residence corridor, walking parallel to the walls should
// not open a row of doors. A turn towards a threshold starts the
// swing sooner, while backing or strafing into it still works. On
// the room side allow for the full swept radius of the moving leaf.
export function doorApproach({ d, c, s }, p, eye) {
  const progress = (point, walker) => {
    const dx = point.x - d.x,
      dz = point.z - d.z
    const across = Math.abs(dx * c - dz * s)
    const depth = dx * s + dz * c
    const dist = Math.hypot(Math.max(0, across - d.w * 0.5), depth)
    if (d.storefront && depth * d.side <= 0) return clamp((2.11 - dist) / 0.913, 0, 1)
    if (!d.residenceTrim) return clamp((2.447 - dist) / 1.044, 0, 1)
    if (depth * d.side <= 0) return clamp((1.862 - dist) / 0.716, 0, 1)
    if (!walker) return clamp((0.421 - dist) / 0.273, 0, 1)
    const face = p.face ?? p.yaw ?? 0
    const toward = -d.side * (Math.sin(face) * s + Math.cos(face) * c)
    const alignment = clamp((toward - 0.56) * 2.6, 0, 1) * clamp((0.921 - across) * 2.348, 0, 1)
    const reach = 0.81 + 0.637 * alignment
    return clamp((reach - dist) / (reach - 0.452), 0, 1)
  }
  return Math.max(progress(p, true), progress(eye, false))
}

export function liveDoors(scene, materials, model, nav) {
  const doors = doorLayouts(model, nav).map((layout) => ({ ...layout }))
  doors.push(...sliders(model))
  const hinge = {}
  const buffers = new Map(),
    geometry = new T.BoxGeometry()
  let disc
  const pose = new T.Matrix4(),
    matrix = new T.Matrix4(),
    local = new T.Object3D()
  for (const door of doors) {
    const { leaves } = door
    door.parts = leaves.map((side) => {
      const parts = []
      const build = door.sliding ? sliderLeaf : leaf
      build(door, side, (x, y, z, w, h, depth, finish, round = false) => {
        const { mat, color } = materials.find(finish)
        const key = mat.id * 2 + Number(round)
        if (round && !disc) disc = new T.CylinderGeometry(0.5, 0.5, 1, 18).rotateX(Math.PI / 2)
        if (!buffers.has(key)) buffers.set(key, { colors: [], mat, shape: round ? disc : geometry })
        const b = buffers.get(key)
        local.position.set(x, y, z)
        local.scale.set(w, h, depth)
        local.updateMatrix()
        parts.push({ b, idx: b.colors.length, m: local.matrix.clone() })
        b.colors.push(color)
      })
      return { side, parts }
    })
    door.amount = -1
  }
  for (const b of buffers.values()) {
    const m = new T.InstancedMesh(b.shape, b.mat, b.colors.length)
    b.colors.forEach((color, i) => m.setColorAt(i, color))
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    m.frustumCulled = false
    m.receiveShadow = true
    scene.add(m)
    b.mesh = m
  }
  function update(p, eye, dt, reduced, ride) {
    for (const door of doors) {
      const { d } = door
      const t = door.sliding ? 0 : doorApproach(door, p, eye.position)
      let wanted = door.sliding
        ? sliderOpening(door, p, ride, reduced, dt)
        : reduced
          ? Number(t > 0.12)
          : t * t * (3 - 2 * t)
      // The servery photograph looks through a partly open leaf.
      // Proximity still takes priority as the player walks through.
      if (d.ajar) wanted += d.ajar * (1 - wanted)
      if (d.ajarOn && d.ajarOn === model.setup) wanted = 1
      const closed = door.amount > wanted
      const factor = 1 - Math.exp(-dt * 8)
      let amount =
        closed && !reduced && !(door.sliding && (ride || d.automatic))
          ? door.amount + (wanted - door.amount) * factor
          : wanted
      if (Math.abs(amount - wanted) < 0.002) amount = wanted
      if (door.amount === amount) continue
      door.amount = amount
      if (d.automatic && materials.aperture) materials.aperture.value.w = d.automatic.travel * amount
      for (const { side, parts } of door.parts) {
        if (door.sliding) sliderPosition(door, side, amount, hinge)
        else hingeAt(door, side, amount, hinge)
        pose.makeRotationY(hinge.a)
        pose.setPosition(hinge.x, 0.003, hinge.z)
        for (const { b, idx, m } of parts) {
          b.mesh.setMatrixAt(idx, matrix.multiplyMatrices(pose, m))
          b.dirty = true
        }
      }
    }
    for (const b of buffers.values()) {
      if (!b.dirty) continue
      b.mesh.instanceMatrix.needsUpdate = true
      b.dirty = false
    }
  }
  function dispose() {
    geometry.dispose()
    disc?.dispose()
    for (const { mesh } of buffers.values()) mesh.dispose()
  }
  return { update, dispose }
}
