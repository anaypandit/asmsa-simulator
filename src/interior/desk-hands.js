import { BufferAttribute, Color, DynamicDrawUsage, Vector3, Quaternion } from 'three'
import { hinge } from '../character-rig.js'

const forearm = new Vector3(),
  roll = new Quaternion()
// Distribute pronation along the forearm. Rotating about the line
// through elbow and wrist leaves the latter fixed, and applying the
// inverse to the hand keeps each fingertip on its contact point.
export function relaxWrist({ sides }) {
  for (const { elbow, wrist } of sides) {
    forearm.copy(wrist.position).normalize()
    const q = wrist.quaternion
    const along = forearm.x * q.x + forearm.y * q.y + forearm.z * q.z
    const phi = 2 * Math.atan2(along, q.w)
    roll.setFromAxisAngle(forearm, 0.47 * (phi - 2 * Math.PI * Math.round(phi / (2 * Math.PI))))
    elbow.quaternion.multiply(roll)
    q.premultiply(roll.invert())
  }
}

// Keep the contact points of the distant hand. Arch each finger
// individually from the knuckle to its pad. At phone resolution the
// nail and two intermediate rings would be smaller than a pixel.
const skin = { color: '#ffffff', finish: 1 }
const nails = { color: new Color(1.265, 1.18, 1.15), finish: 1 }
function rest({ loft, pipe }, { s, elbow, wrist, grip }, touch) {
  const centre = wrist.station.x
  const base = hinge(elbow, wrist, 0.881, 0.033)
  loft(
    base,
    skin,
    [
      [0.758, 0.009, -0.034, 0.021, centre + 0.003 * s, 0.8],
      [0.77, 0.016, -0.045, 0.028, centre + 0.003 * s, 0.989],
      [0.78, 0.019, -0.048, 0.031, centre + 0.002 * s, 1.036],
      [0.794, 0.021, -0.047, 0.034, centre, 1],
      [0.816, 0.0235, -0.044, 0.035, centre - 0.002 * s],
      [0.841, 0.0235, -0.04, 0.025, centre - 0.001 * s, 1],
      [0.864, 0.024, -0.042, 0.022, centre, 1],
      [0.898, 0.0254, -0.0464, 0.0194, centre, 0.989],
    ],
    {
      n: 12,
      power: 0.949,
      bend(v) {
        if (v.y < 0.81) {
          const u = (v.z + 0.004) * 100
          v.y += (Math.min(0.007, 0.000369 * u * u) * (0.81 - v.y)) / 0.05
          v.shade *= 1 + 0.045 * Math.cos(v.z * 337)
        }
      },
    },
  )
  const p = (x, y, z, r = 1) => [centre + s * x, y, z, r]
  pipe(
    wrist,
    skin,
    [
      p(-0.006, 0.833, 0.015, 1.11),
      p(-0.014, 0.818, 0.027, 1.16),
      p(-0.018, 0.803, 0.036),
      p(-0.02, 0.792, 0.039, 0.76),
      p(-0.021, 0.78, 0.037, 0.776),
      p(-0.022, 0.767, 0.032, 0.625),
      p(-0.022, 0.764, 0.031, 0.308),
    ],
    0.0145,
    0.0148,
    0.93,
    touch ? 5 : 7,
  )
  for (let j = 0; j < 4; j++) {
    const z = -0.036 + j * 0.018
    const tip = [0.717, 0.702, 0.696, 0.704][j]
    const arch = [0.003, 0.007, 0.009, 0.006][j] + 0.0011 * s
    const wide = [0.84, 0.974, 1, 0.965][j]
    const sway = (j - 1.5) * 0.00156
    const l = 0.772 - tip
    const curve = [
      p(-0.003, 0.797, z * 0.814, 0.67),
      p(0.003, 0.781, z * 0.904, 1.113),
      p(0.0057, 0.77, z * 0.955, 1.168),
      p(0.004 + arch * 0.65, 0.771 - l * 0.23, z + sway, 0.958),
      p(0.003 + arch, 0.772 - l * 0.405, z + sway, 1.023),
      p(0.001 + arch, 0.772 - l * 0.502, z + 0.9 * sway, 0.956),
      p(-0.003, tip + 0.017, z, 0.897),
      p(-0.008, tip + 0.008, z, 0.794),
      p(s === 1 ? -0.0136 : -0.0147, tip + 0.0018, z, 0.519),
      p(s === 1 ? -0.016 : -0.01646, tip - 0.00024, z, 0.177),
    ]
    pipe(
      grip,
      skin,
      touch ? curve.filter((_, k) => k !== 3 && k !== 5) : curve,
      0.00913 * wide,
      0.00897 * wide,
      0.952 + j * 0.018,
      6,
    )
    if (!touch)
      pipe(
        grip,
        nails,
        [
          p(0.00278, tip + 0.0139, z, 0.62),
          p(-0.00034, tip + 0.0096, z),
          p(-0.0038, tip + 0.00545, z, 0.762),
        ],
        0.00128,
        0.00464 * wide,
        0.984,
        4,
      )
  }
}

// The near face and shirt replace a larger number of triangles than
// these hands use. Keep the existing index budget and reserve just two
// or three pairs per batch. Transfer their skin weights and colour once
// when the camera picks a new group at the front of the room.
export function deskSlots(fabric, actors, limit, touch) {
  const rig = actors[0].rig
  const slots = []
  for (let i = 0; i < limit; i++) {
    const first = fabric.count()
    for (const side of rig.sides) rest(fabric, side, touch)
    slots.push({ first, end: fabric.count() })
  }
  const basic = actors.at(-1).withStudy
  const replaced = Math.min(
    ...actors.map(({ rig, hands, last }) => rig.portrait.last - rig.portrait.first + last - hands),
  )
  const capacity = basic + limit * Math.max(0, slots[0].end - slots[0].first - replaced)
  return (geometry) => {
    const source = geometry.index.array
    const indices = new BufferAttribute(new source.constructor(capacity), 1).setUsage(DynamicDrawUsage)
    geometry.setIndex(indices)
    const { skinIndex, color } = geometry.attributes
    for (const a of [skinIndex, color]) a.setUsage(DynamicDrawUsage)
    const { first, end } = slots[0]
    for (const slot of slots) slot.start = source[slot.first]
    const n = 1 + Math.max(...source.subarray(first, end)) - slots[0].start
    const local = skinIndex.array.slice(4 * slots[0].start, 4 * (slots[0].start + n))
    const tone = color.array.slice(3 * slots[0].start, 3 * (slots[0].start + n))
    function append(index, actor, count) {
      const slot = slots[index],
        { start } = slot
      if (slot.actor !== actor) {
        const pigment = new Color(actor.skin.color)
        const base = actor.rig.origin.slot
        for (let i = 0; i < n; i++) {
          const j = i + start
          skinIndex.setXY(j, base + local[4 * i], base + local[4 * i + 1])
          color.setXYZ(j, pigment.r * tone[3 * i], pigment.g * tone[3 * i + 1], pigment.b * tone[3 * i + 2])
        }
        for (const a of [skinIndex, color]) {
          a.addUpdateRange(start * a.itemSize, n * a.itemSize)
          a.needsUpdate = true
        }
        slot.actor = actor
      }
      indices.array.set(source.subarray(slot.first, slot.end), count)
      return count + slot.end - slot.first
    }
    return { indices, original: source, append }
  }
}
