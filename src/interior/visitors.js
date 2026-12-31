import { bowedSet } from './bowed-strings.js'
import { deskSlots, relaxWrist } from './desk-hands.js'
import { settleHair } from '../character-head.js'
import { closeFaces, copyFigure } from '../character-detail.js'
import { tailor } from '../character-mesh.js'
import { garmentShade, clothing } from '../character-material.js'
import { clamp, seed } from './model.js'
import { sightLines, viewCone } from './sight.js'
import { roomLayout } from './setups.js'
import { lunchSeats } from './luncheon.js'
import { shields } from './lab-glasses.js'
import { seatedActor } from './visitors-pose.js'

// Only these shared spaces have illustrative seating groups. The numbers
// select actual furniture in authoring order, after filtering by chair
// style and floor height. They imply no real occupancy or schedule.
// Each row gives room, chair style, activity, base seats and desktop extras.
const groups = {
  'student-center/residence-1': [
    ['cafe', 'chair', 'talk', [24, 26, 56, 58], [25, 9, 11, 43, 45, 57]],
    ['s1hub', 'chair', 'talk', [3, 7]],
    ['atrium', 'sofa', 'listen', [1, 3], [], 1],
    ['cafe', 'chair', 'talk', [12], [38, 54, 7, 32, 47, 52], 1],
    // From the halls the lounges are visible beyond their open ends.
    // They are outside the café sightline, so reuse the same actors.
    ['n1lounge', 'sofa', 'listen', [2, 4], [0]],
    ['n1lounge', 'chair', 'talk', [0, 1]],
    ['s1lounge', 'sofa', 'listen', [2], [3]],
    ['s1lounge', 'chair', 'talk', [2, 3]],
  ],
  'student-center/residence-2': [
    ['reading', 'office', 'study', [3, 4]],
    ['reading', 'stack', 'read', [0, 1]],
    ['reading', 'shelf', 'browse', [], [0]],
    ['s2hub', 'chair', 'talk', [1], [3, 2]],
    ['n2hub', 'chair', 'talk', [0], [2, 3]],
  ],
  'student-center/residence-3': [
    ['n3hub', 'chair', 'talk', [1, 3], [2]],
    ['s3hub', 'chair', 'study', [0, 2], [1]],
  ],
  'cic/community': [
    ['oaklawn', 'banquet', 'talk', [18, 21, 43, 46], [19, 24, 27, 36, 39]],
    // Both rooms share the existing batch. Seats beyond the doorway
    // fill the spare slots when the banquet hall is out of sight.
    ['rehearsal', 'dark', 'listen', [2, 10, 17, 24, 8, 31], [5, 12, 26, 28, 33, 11]],
  ],
  'cic/ensemble': [
    ['oaklawn-music', 'dark', 'listen', [20, 0, 7, 25, 32], [13, 2, 11, 15, 17, 28]],
    ['oaklawn-music', 'dark', 'listen', [9, 21, 4, 18, 23, 14], [3, 6, 10, 22, 24, 30], 1],
    ['oaklawn', 'banquet', 'talk', [18, 21, 43, 46], [19, 24, 27, 36, 39]],
    ['rehearsal', 'dark', 'listen', [2, 10, 17, 24, 8, 31], [5, 12, 26, 28, 33, 11]],
  ],
  'cic/technology': [
    ['strings', 'dark', 'violin', [0]],
    ['strings', 'office', 'viola', [0]],
    ['computing', 'sled', 'study', [8, 13, 12, 7], [11, 3, 0, 9]],
    ['projects', 'sled', 'study', [1, 7], [4, 10]],
    ['digital', 'office', 'study', [0, 2, 4, 3], [5, 7]],
    ['fabrication', 'operator', 'photograph', [0]],
    ['fabrication', 'observer', 'photograph', [0]],
  ],
  'auditorium/luncheon': lunchSeats.map(([base, extra], band) => [
    'nave',
    'folding',
    'talk',
    base,
    extra,
    band,
  ]),
  'auditorium/chapel': [
    ['nave', 'folding', 'listen', [31, 32, 85, 86, 109, 110], [23, 39, 40, 93, 95, 52]],
  ],
  'selig-hall/common': [
    ['union', 'sofa', 'type', [2]],
    ['union', 'sofa', 'page', [4]],
    ['union', 'sofa', 'listen', [5, 8], [13]],
  ],
  'academic-building/academic-1': [
    ['a1-ceramics-0', 'chair', 'paint', [1, 5, 6], [2]],
    ['a1-ceramics-0', 'wheel', 'throw', [0]],
  ],
  'academic-building/academic-2': [['bay', 'dark', 'study', [1, 4, 8, 11, 13], [0, 6, 14]]],
  'academic-building/academic-3': [
    ['lift3', 'sofa', 'phone', [0]],
    ['lift3', 'sofa', 'type', [3]],
    ['lift3', 'sofa', 'page', [2]],
    ['lift3', 'sofa', 'listen', [], [1]],
    ['a3-japanese', 'dark', 'study', [1], [6, 12, 5]],
    ['a3-japanese', 'instructor', 'explain', [0]],
    ['a3-japanese', 'dark', 'study', [7, 15], [13]],
    ['a3-classroom-3', 'dark', 'study', [2, 3, 9], [8, 13]],
    ['a3-art', 'art', 'canvas', [1, 2, 5], [0, 3], 1],
    ['a3-drawing', 'art', 'sketch', [0, 4, 1], [5, 3], 1],
  ],
  'academic-building/academic-4': [
    ['a4-classroom-0', 'dark', 'study', [0, 3, 5, 8], [2, 9]],
    // The cart station is visible from the hall. Leave the near seat
    // at that desk open so the experiment can be viewed from the aisle.
    ['a4-physics-6', 'lab', 'graph', [4, 8, 0, 10, 2], [5, 3, 7, 9]],
    ['a4-physics-5', 'bench', 'explain', [0], [], 1],
    ['a4-physics-5', 'demonstration', 'study', [2, 4, 9], [1, 6], 1],
  ],
  'academic-building/academic-5': [
    ['a5-math-1', 'instructor', 'explain', [0]],
    ['a5-math-1', 'math', 'study', [0, 2, 1, 3, 7], [4, 5, 6]],
    ['a5-math-7', 'dark', 'study', [0, 4, 5, 3, 6], [1, 2, 9], 1],
    ['a5-math-7', 'portrait', 'pose', [0], [], 1],
  ],
}

// Find the desktop under the fingertips. A closed book, laptop keyboard
// or pottery mat raises one hand a little above the other.
function desktop(pieces, seat, side, layer, offset) {
  const c = Math.cos(seat.a),
    s = Math.sin(seat.a)
  const x = seat.x + s * 0.394 + c * side * 0.114,
    z = seat.z + c * 0.394 - s * side * 0.114
  let top = 0.728
  for (const p of pieces) {
    if (p.room !== seat.room || p.layer !== layer || Math.abs(p.pitch) > 0.1) continue
    const h = p.y - offset + p.h / 2
    if (h <= top || h > 0.813) continue
    const u = Math.cos(p.a) * (x - p.x) - Math.sin(p.a) * (z - p.z)
    const v = Math.sin(p.a) * (x - p.x) + Math.cos(p.a) * (z - p.z)
    if (Math.abs(u) < p.w / 2 + 0.092 && Math.abs(v) < p.d / 2 + 0.092) top = h
  }
  return top + offset
}

function arrange({ building, floor, model, nav }, compact) {
  if (building.group !== 'campus') return null
  const capacity = compact ? 6 : 12
  // Reuse a second batch for the denser dining and rehearsal scenes.
  // Its seat choices are disjoint, including across the library bay.
  const bands = []
  function add(id, seats, layer, offset, owner) {
    const event = roomLayout(building.id, model.setup)?.floor === id
    // Decorations alone leave the normal café visitors in place.
    const rows = (event && groups[building.id + '/' + model.setup]) || groups[building.id + '/' + id]
    if (!rows || !seats?.length) return
    // Keep the same clothes and poses when crossing the gallery stair.
    // The café and library can be seen together through the reading bay.
    const start =
      id === 'residence-1' ? 0 : id === 'residence-2' ? capacity - 2 : Math.floor(seed(id)() * 12)
    // A second floor can be appended after the diners and both lounges.
    // Keep actor indices local to this floor. The final two slots above
    // the dining room belong to the students at the window tables.
    const previous = bands.map((batch) => batch.length)
    for (const [room, style, activity, base, extra = [], band = 0] of rows) {
      const standing =
        activity === 'read' ||
        activity === 'browse' ||
        activity === 'explain' ||
        activity === 'pose' ||
        activity === 'photograph'
      const chairs = seats.filter(
        (s) =>
          s.room === room &&
          (style === 'art'
            ? s.board
            : s.style === style &&
              (standing ? s.y === 0 : s.y > (style === 'sled' ? 0.41 : 0.43) && s.y < 0.51)),
      )
      const order = compact ? base : base.concat(extra)
      const places = (bands[band] ??= [])
      for (const i of order) {
        const local = places.length - (previous[band] ?? 0)
        let actor = (start + local) % capacity
        // The laptop and paperback travel with actors 4 and 5. The
        // students behind classroom doors use the remaining slots.
        // Reserve the fourth slot in the extra batch for the student
        // carrying a book. On ordinary days that slot stays empty.
        if (room === 'a5-math-7') actor = activity === 'pose' ? 3 : [1, 4, 5, 0, 2, 6, 8, 10][local]
        if (room === 'a4-physics-5') actor = local
        if (room === 'union') actor = (local + 4) % capacity
        if (id === 'academic-3' && !band) {
          // The smaller class still has the same instructor. Swap the
          // corresponding seat without moving the laptop or sketchbook.
          actor = (local + 3) % capacity
          const instructor = compact ? 1 : 11
          if (actor === instructor) actor = 0
          else if (!actor) actor = instructor
        }
        if (room === 'oaklawn-music') {
          // Leave slot 1 in the first batch for the standing conductor.
          actor = local + (!band && local > 0 ? 1 : 0)
        }
        // Four brushes and one turning wheel share the existing batch.
        // Slot 1 holds the conductor's baton on a different floor.
        if (activity === 'paint') actor = [2, 0, 4, 3][order.indexOf(i)]
        if (activity === 'throw') actor = 5
        // The second batch alternates brushes and sticks of charcoal.
        if (activity === 'canvas' || activity === 'sketch')
          actor = order.indexOf(i) * 2 + Number(activity === 'sketch')
        if (room === 'digital') actor = (compact ? [0, 1, 2, 4] : [0, 7, 8, 10, 11, 1])[order.indexOf(i)]
        if (activity === 'photograph') actor = style === 'operator' ? (compact ? 5 : 4) : compact ? 3 : 5
        if (activity === 'violin') actor = 4
        if (activity === 'viola') actor = 5
        // The lobby and dining room share a sight line. Slots 0–2
        // in this batch remain with the three people at the servery.
        if (band && (room === 'cafe' || room === 'atrium')) actor = local + 3
        const raw = chairs[i]
        if (!raw) continue
        const seat = offset ? { ...raw, y: raw.y + offset } : raw
        const { x, z, a } = seat
        const table =
          standing || seat.board || seat.lesson || activity === 'listen' || room === 'strings'
            ? null
            : [-1, 1].map((side) => desktop(model.pieces, seat, side, layer, offset))
        places.push({
          seat,
          actor,
          activity,
          table,
          visibleIn: owner || seat.room,
          offset,
          floor: offset || (seat.floor ?? nav.upright(x, z)),
          toeX: x + Math.sin(a) * (raw.y === 0 ? 0.09 : 0.42),
          toeZ: z + Math.cos(a) * (raw.y === 0 ? 0.09 : 0.42),
        })
      }
    }
  }
  add(floor.id, model.seats, undefined, 0)
  for (const layer of model.beyond) {
    if (!layer.seats.length) continue
    const owner = floor.viewOf
      ? floor.main
      : floor.rooms.find((r) => r.stair && r.stack === layer.owner)?.id
    if (owner) add(layer.source, layer.seats, layer.source, layer.offset, owner)
  }
  const places = bands[0]
  if (!places?.length) return null
  if (model.service) {
    const helpers = (bands[1] ??= [])
    model.service.forEach((seat, actor) => {
      helpers.push({
        seat,
        actor,
        activity: seat.activity,
        visibleIn: seat.room,
        offset: 0,
        floor: seat.y,
        toeX: seat.x,
        toeZ: seat.z,
      })
    })
  }
  if (model.chemists) {
    const group = (bands[1] ??= [])
    for (const [i, seat] of model.chemists.entries())
      group.push({
        seat,
        actor: i ? 4 : 0,
        activity: 'chemistry',
        visibleIn: seat.room,
        offset: 0,
        floor: seat.y,
        toeX: seat.x,
        toeZ: seat.z,
      })
  }
  if (model.conductor) {
    const seat = model.conductor
    places.splice(1, 0, {
      seat,
      actor: 1,
      activity: 'conduct',
      visibleIn: seat.room,
      offset: 0,
      floor: seat.y,
      toeX: seat.x,
      toeZ: seat.z,
    })
  }
  return { bands, inspect: sightLines(model) }
}

// Leave navigation and picking unchanged. A camera backed up to a chair,
// or a player squeezing through a row, should still have a clear view.
function clear({ seat, toeX, toeZ }, { p, eyeMode }, eye) {
  const x = seat.x - eye.x,
    z = seat.z - eye.z
  if (x * x + z * z < 0.412 || (toeX - p.x) ** 2 + (toeZ - p.z) ** 2 < 0.048) return false
  if (eyeMode) return true
  const dx = p.x - eye.x,
    dz = p.z - eye.z
  const t = clamp((x * dx + z * dz) / Math.max(0.001, dx * dx + dz * dz), 0, 1)
  return (x - dx * t) ** 2 + (z - dz * t) ** 2 > 0.185
}

// Retain each skinned mesh when changing floors. Cull by portal
// visibility and repack its index buffer only when a group enters or leaves.
function batch(compact, band, light) {
  const fabric = tailor(true)
  const limit = compact ? 2 : 3
  const actors = Array.from({ length: compact ? 6 : 12 }, (_, i) => seatedActor(fabric, i, band, compact))
  const lenses = band ? shields(actors, light) : undefined
  const slots = deskSlots(fabric, actors, limit, compact)
  const book = actors.reduce((mask, actor) => (actor.book ? mask | (1 << actor.index) : mask), 0)
  const { mesh } = fabric.finish(clothing())
  light?.attach(mesh.material, true)
  for (const actor of actors) if (actor.cap) actor.rig.crown.scale.setScalar(0.78)
  const { geometry } = mesh
  const shade = garmentShade(geometry)
  const { color } = geometry.attributes
  for (let i = 0; i < color.count; i++) {
    const gain = 0.51 + 0.53 * shade[i]
    color.setXYZ(i, color.getX(i) * gain, color.getY(i) * gain, color.getZ(i) * gain)
  }
  const { indices, original, append } = slots(geometry)
  geometry.setDrawRange(0, 0)
  mesh.name = band ? 'Additional visitors' : 'Seated visitors'
  const details = closeFaces(mesh, actors, limit)
  let resting = 0,
    nearby = 0,
    visible = 0,
    held = 0
  function show(
    mask,
    instruments = 0,
    props = 0,
    homework = 0,
    bowed = 0,
    eye,
    desks = 0,
    wearing = false,
    gloved = 0,
  ) {
    mesh.visible = mask !== 0
    lenses?.show(mask & (gloved | Number(wearing)))
    // A person may put down a bow or pick up a notebook without
    // leaving the frame. Track both actions per person.
    const selection = mask | (instruments << 12) | (props << 24)
    const objects = homework | (bowed << 12) | (Number(wearing) << 24) | (gloved << 25)
    const carrying = props & book
    const detail = details(mask, eye, desks | carrying)
    const close = desks & detail
    if (visible === selection && held === objects && nearby === detail && resting === close) return
    nearby = detail
    resting = close
    let slot = 0
    visible = selection
    held = objects
    let count = 0
    for (const actor of actors) {
      const { index, last, hands, second, withInstrument, withProp, withStudy, writing } = actor
      const bit = 1 << index
      if (!(mask & bit)) continue
      // At an easel the writing hand wraps the tool. The other hand
      // retains its usual skinning and can rest on the desk or lap.
      const gripping = writing && homework & bit
      let end = instruments & bit ? withInstrument : last
      if ((close | carrying | bowed) & bit || (wearing && actor.withGoggles) || gloved & bit) end = hands
      if (gripping) end = writing > 0 ? second : hands
      count = copyFigure(indices.array, original, count, actor, end, detail & bit)
      if (close & bit) count = append(slot++, actor, count)
      if (gripping && writing < 0) {
        indices.array.set(original.subarray(second, last), count)
        count += last - second
      }
      if (props & bit) {
        indices.array.set(original.subarray(withInstrument, withProp), count)
        count += withProp - withInstrument
      }
      if (homework & bit && withStudy > withProp) {
        indices.array.set(original.subarray(withProp, withStudy), count)
        count += withStudy - withProp
      }
      if (gloved & bit) {
        indices.array.set(original.subarray(actor.apron, actor.gloves), count)
        count += actor.gloves - actor.apron
      }
      if (wearing && actor.withGoggles) {
        indices.array.set(original.subarray(withStudy, actor.withGoggles), count)
        count += actor.withGoggles - withStudy
      }
    }
    geometry.setDrawRange(0, count)
    indices.needsUpdate = true
  }
  return { mesh, actors, show, lenses }
}

export function visitors(compact, light) {
  const plans = new WeakMap()
  const pools = []
  let bows
  function update(scene, place, eye, time, enabled, contacts) {
    const { model } = place
    if (enabled && !plans.has(model)) plans.set(model, arrange(place, compact))
    const plan = enabled && plans.get(model)
    if (!plan) {
      bows?.show(scene, 0)
      for (const pool of pools) pool?.show(0)
      return
    }
    const [x, z, heading, span] = viewCone(eye)
    const { rooms } = plan.inspect(x, z, heading, span)
    const forwardX = Math.sin(heading),
      forwardZ = Math.cos(heading)
    let bowed = 0
    for (let i = 0; i < Math.max(pools.length, plan.bands.length); i++) {
      let pool = pools[i],
        desks = 0,
        props = 0,
        homework = 0,
        playing = 0,
        wearing = false,
        gloved = 0,
        mask = 0,
        instruments = 0
      for (const spot of plan.bands[i] || []) {
        // Prioritize seats on this floor, then use spare actors for sight
        // lines down into the auditorium or across the glazed reading bay.
        if (mask & (1 << spot.actor) || !rooms.has(spot.visibleIn)) continue
        if (spot.offset) {
          if ((spot.seat.x - x) ** 2 + (spot.seat.z - z) ** 2 > 27 ** 2) continue
        } else if (!clear(spot, place, eye.position)) continue
        if (span < Math.PI / 2 && (spot.seat.x - x) * forwardX + (spot.seat.z - z) * forwardZ < -0.8)
          continue
        pool ??= pools[i] = batch(compact, i, light)
        if (pool.mesh.parent !== scene) scene.add(pool.mesh)
        const actor = pool.actors[spot.actor]
        let instrument
        if (spot.seat.room === 'strings') {
          bows ??= bowedSet(light, pool.actors[4].skin, pool.actors[5].skin)
          bowed |= spot.activity === 'violin' ? 1 : 2
          instrument = bows[spot.activity]
          playing |= 1 << actor.index
        }
        actor.pose(spot, time, instrument)
        actor.rig.speechTime =
          spot.activity === 'explain' && spot.seat.style === 'instructor' ? time : undefined
        if (spot.activity === 'chemistry') {
          gloved |= 1 << actor.index
          relaxWrist(actor.rig)
        }
        if (spot.seat.style === 'bench') {
          wearing = true
          relaxWrist(actor.rig)
        }
        if (spot.activity === 'study' || spot.activity === 'graph' || spot.activity === 'photograph') {
          desks |= 1 << actor.index
          if (actor.short) relaxWrist(actor.rig)
        }
        settleHair(actor.rig)
        contacts?.visitor(actor.rig.sides, spot)
        if (
          spot.activity === 'type' ||
          spot.activity === 'page' ||
          spot.activity === 'phone' ||
          spot.seat.board
        )
          homework |= 1 << actor.index
        mask |= 1 << actor.index
        if (
          spot.activity === 'pose' ||
          spot.activity === 'conduct' ||
          spot.activity === 'paint' ||
          spot.activity === 'throw' ||
          spot.seat.activity
        )
          props |= 1 << actor.index
        else if (
          (spot.seat.room === 'rehearsal' || spot.seat.room === 'oaklawn-music') &&
          actor.withInstrument > actor.last
        )
          instruments |= 1 << actor.index
      }
      pool?.show(mask, instruments, props, homework, playing, eye, desks, wearing, gloved)
    }
    bows?.show(scene, bowed)
  }
  function dispose() {
    for (const pool of [...pools, bows]) {
      if (!pool) continue
      pool.lenses?.dispose()
      const { mesh } = pool
      mesh.removeFromParent()
      mesh.geometry.dispose()
      mesh.skeleton.dispose()
      mesh.material.dispose()
    }
    pools.length = 0
  }
  return { update, dispose }
}
