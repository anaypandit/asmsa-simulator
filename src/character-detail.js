import * as T from 'three'
import { portrait } from './character-head.js'
import { shirt } from './character-clothes.js'
import { tailor } from './character-mesh.js'

// The back row of an auditorium fits in a single draw call. Close to
// the lens, batch more detailed faces and indoor clothing in a second
// draw using the same joints. Cache each cut and sleeve combination.
const patterns = new Map()
const joints = ['chest', 'head', 'eyes', 'crown', 'hips']
const boneList = (rig) => [
  ...joints.map((key) => rig[key]),
  ...rig.sides.flatMap(({ arm, elbow, wrist }) => [arm, elbow, wrist]),
  rig.tie ?? rig.head,
]

function pattern({ style, jacket, short }) {
  const key = style + (!jacket ? 0 : short ? 3 : 6)
  if (!patterns.has(key)) {
    const fabric = tailor()
    const rig = Object.fromEntries(joints.map((name, slot) => [name, { slot }]))
    rig.tie = { slot: 11 }
    const colors = {
      Skin: { color: '#fff', finish: 1 },
      Hair: { color: '#fff', finish: 2 },
      Jacket: { color: '#fff', finish: 4 },
      short,
    }
    const detail = { ...fabric, visitor: true, handQueue: [] }
    if (jacket) {
      rig.sides = [-1, 1].map((s, i) => ({
        s,
        arm: { slot: 5 + i * 3 },
        elbow: { slot: 6 + i * 3 },
        wrist: { slot: 7 + i * 3 },
      }))
      shirt(detail, rig, colors)
    }
    portrait(detail, rig, colors, style)
    patterns.set(key, fabric.geometry())
  }
  return patterns.get(key)
}

// Allocate space only when the camera actually comes near someone. Keep
// this buffer when the user changes floor, rotates or swaps photo views.
function reserve(source, capacity) {
  const result = new T.BufferGeometry()
  for (const [name, a] of Object.entries(source.attributes)) {
    const buffer = new a.array.constructor(capacity * a.itemSize)
    result.setAttribute(name, new T.BufferAttribute(buffer, a.itemSize).setUsage(T.DynamicDrawUsage))
  }
  const Index = capacity < 65536 ? Uint16Array : Uint32Array
  result.setIndex(new T.BufferAttribute(new Index(capacity * 6), 1).setUsage(T.DynamicDrawUsage))
  return result
}

function append(geo, rig, start, first, ranges) {
  const { skin, hair, jacket } = rig.portrait
  const src = pattern(rig.portrait)
  const attrs = geo.attributes
  const remap = boneList(rig).map((bone) => bone.slot)
  const yarn = new T.Color(jacket)
  const fibre = new T.Color(hair)
  // Fixed trim, skin, brows, corneas, four cloth finishes and three haircuts.
  const tones = [null, new T.Color(skin), fibre, null, yarn, yarn, yarn, yarn, fibre, fibre, fibre]
  const n = src.attributes.position.count
  for (const [name, a] of Object.entries(src.attributes)) {
    attrs[name].array.set(a.array, start * a.itemSize)
  }
  const slots = attrs.skinIndex.array
  const color = attrs.color.array
  const lids = joints.indexOf('eyes'),
    head = joints.indexOf('head')
  let active
  for (let i = start; i < start + n; i++) {
    // The cornea and both lids share the blinking joint and follow
    // vertical gaze together. The templates use the joint order above.
    // Restrict jaw movement to the lower face. The neck uses a blend
    // of spine and head weights and must stay connected to the collar.
    const slot = slots[i * 4]
    const jaw =
      slot === head &&
      attrs.finish.getX(i) === 1 &&
      attrs.skinWeight.getX(i) === 1 &&
      attrs.position.getY(i) < 1.582
    if (slot === lids || jaw) {
      if (!active || active.jaw !== jaw) {
        active = { rig, first: i, jaw, x: 0, y: 0 }
        ranges.push(active)
      }
      active.end = i + 1
    } else active = undefined
    slots[i * 4] = remap[slots[i * 4]]
    slots[i * 4 + 1] = remap[slots[i * 4 + 1]]
    const dye = tones[attrs.finish.array[i]]
    if (!dye) continue
    // A plain shirt uses the same pattern, with the low bit set on both cuts.
    if (dye === yarn && !rig.portrait.stripe) attrs.finish.array[i] |= 1
    color[3 * i] *= dye.r
    color[3 * i + 1] *= dye.g
    color[3 * i + 2] *= dye.b
  }
  const index = src.index.array
  for (let i = 0; i < index.length; i++) geo.index.array[first + i] = start + index[i]
  return [start + n, first + index.length]
}

function fill(geo, actors, mask, ranges) {
  ranges.length = 0
  let start = 0,
    first = 0
  for (let i = 0; i < actors.length; i++) {
    if (mask & (1 << i)) [start, first] = append(geo, actors[i].rig, start, first, ranges)
  }
  for (const a of [...Object.values(geo.attributes), geo.index]) {
    a.clearUpdateRanges()
    a.addUpdateRange(0, a === geo.index ? first : start * a.itemSize)
    a.needsUpdate = true
  }
  geo.setDrawRange(0, first)
}

// Follow a prop with the eyes after applying the pose, including head
// rotation and the independent height and width of the figure. The
// projection of an 11 mm radius onto the lid approximates eye rotation.
const eyeCentre = new T.Vector3(0, 0.096, 0.082)
const direction = new T.Vector3()

export function gazeOffset(rig, out) {
  if (!rig.fixation) return out.set(0, 0)
  const target = rig.origin.localToWorld(direction.copy(rig.fixation))
  rig.head.worldToLocal(target).sub(eyeCentre).normalize()
  if (target.z <= 0) return out.set(0, 0)
  return out.set(target.x * 11, target.y * 11).clampLength(0, 5.15)
}

// A few uneven syllables, then a pause. Drive the jaw from the same
// simulation clock as the hands so a still scene never keeps talking.
// The lower face reuses the two offset bytes in 1/16 millimetre units.
function speech(time) {
  if (!Number.isFinite(time)) return 0
  const phrase = T.MathUtils.smoothstep(Math.sin(2.05 * time + 0.32), -0.84, -0.16)
  const beat =
    Math.sin(18.31 * time + 0.31) +
    0.425 * Math.sin(24.57 * time + 1.69) +
    0.247 * Math.sin(7.83 * time - 0.45)
  return 6.86 * phrase * T.MathUtils.smoothstep(beat, -0.944, 1.37)
}

const offset = new T.Vector2()
function follow(geometry, ranges, reset = false) {
  const a = geometry.attributes.eyeOffset
  if (!reset) a.clearUpdateRanges()
  for (const range of ranges) {
    if (range.jaw) offset.set(speech(range.rig.speechTime), 0)
    else gazeOffset(range.rig, offset)
    const x = Math.round(16 * offset.x),
      y = Math.round(16 * offset.y)
    if (x === range.x && y === range.y) continue
    for (let j = range.first; j < range.end; j++) a.setXY(j, x, y)
    range.x = x
    range.y = y
    if (!reset) a.addUpdateRange(range.first * 2, (range.end - range.first) * 2)
    a.needsUpdate = true
  }
}

// Project each head after animation, including the film offset of a
// cropped photograph. A telephoto view can put a distant subject in the
// foreground. Hysteresis keeps small movements from swapping the mesh.
export function closeFaces(parent, actors, limit) {
  const point = new T.Vector3()
  const forward = new T.Vector3()
  const towardEye = new T.Vector3()
  let visible = 0
  const scores = new Float32Array(actors.length),
    ranges = []
  let faces
  function select(mask, eye, busy) {
    if (!mask || !eye?.isPerspectiveCamera) return 0
    eye.updateMatrixWorld()
    const focal = 0.5 * eye.projectionMatrix.elements[5]
    let selected = 0
    for (let i = 0; i < actors.length; i++) {
      if (!(mask & (1 << i))) continue
      const { head } = actors[i].rig
      head.getWorldPosition(point)
      point.y += 0.097
      // A telephoto classroom view often contains several nearer heads
      // facing away. Reserve detail for visible eyes before the nearest
      // backs of heads, preserving the distance threshold and hysteresis.
      forward.setFromMatrixColumn(head.matrixWorld, 2).normalize()
      towardEye.setFromMatrixPosition(eye.matrixWorld).sub(point).normalize()
      const facing = T.MathUtils.smoothstep(forward.dot(towardEye), -0.25, 0.69)
      point.applyMatrix4(eye.matrixWorldInverse)
      if (point.z > -0.06) continue
      const size = (0.224 * focal) / -point.z
      const score = size * (visible & (1 << i) ? 1.28 : 1)
      if (score < 0.052) continue
      point.applyMatrix4(eye.projectionMatrix)
      if (Math.abs(point.x) > 1 + size / eye.aspect || Math.abs(point.y) > 1 + size * 1.55) {
        // A visitor can be looking down at a book or keyboard. Keep
        // sleeves and working hands together when the head leaves the
        // top of the frame. Distant rows stay on their normal budget.
        if (!(busy & (1 << i)) || score < 0.112) continue
        let seen = false
        for (const { grip } of actors[i].rig.sides) {
          grip.getWorldPosition(point).applyMatrix4(eye.matrixWorldInverse)
          if (point.z > -0.06) continue
          point.applyMatrix4(eye.projectionMatrix)
          if (Math.abs(point.x) < 1.15 && Math.abs(point.y) < 1.15) {
            seen = true
            break
          }
        }
        if (!seen) continue
      }
      scores[i] = score * (1 + 1.33 * facing)
      selected |= 1 << i
    }
    let picked = 0
    for (let i = 0; i < limit && selected; i++) {
      let best = 0,
        bit = 0
      for (let j = 0; j < actors.length; j++)
        if (selected & (1 << j) && scores[j] > best) {
          bit = 1 << j
          best = scores[j]
        }
      picked |= bit
      selected &= ~bit
    }
    return picked
  }
  function update(mask, eye, busy = 0) {
    const next = select(mask, eye, busy)
    if (visible === next) {
      if (next) follow(faces.geometry, ranges)
      return next
    }
    visible = next
    if (!next) {
      faces.visible = false
      faces.geometry.setDrawRange(0, 0)
      return 0
    }
    let total = 0,
      example
    for (let i = 0; i < actors.length; i++)
      if (next & (1 << i)) {
        example = pattern(actors[i].rig.portrait)
        total += example.attributes.position.count
      }
    if (!faces || total > faces.geometry.attributes.position.count) {
      const geometry = reserve(example, T.MathUtils.ceilPowerOfTwo(total))
      if (faces) {
        faces.geometry.dispose()
        faces.geometry = geometry
      } else {
        faces = new T.SkinnedMesh(geometry, parent.material)
        faces.name = 'Nearby faces'
        faces.frustumCulled = false
        faces.receiveShadow = parent.receiveShadow
        faces.castShadow = parent.castShadow
        faces.bind(parent.skeleton, parent.bindMatrix)
        parent.add(faces)
      }
    }
    faces.visible = true
    fill(faces.geometry, actors, next, ranges)
    follow(faces.geometry, ranges, true)
    return next
  }
  parent.geometry.addEventListener('dispose', () => {
    if (!faces) return
    faces.removeFromParent()
    faces.geometry.dispose()
    faces = null
    visible = 0
  })
  return update
}

// Copy exactly one face. The detailed mesh never overlaps its substitute,
// including during a blink. Glasses, hats and handheld objects stay in
// the original group.
export function copyFigure(indices, source, offset, actor, end, detail) {
  let first = actor.first
  if (detail) {
    const p = actor.rig.portrait
    indices.set(source.subarray(first, p.first), offset)
    offset += p.first - first
    first = p.last
  }
  indices.set(source.subarray(first, end), offset)
  return offset + end - first
}
