import { clothing } from './character-material.js'
import { newStride, stridePose } from './stride.js'
import { tailor } from './character-mesh.js'
import { skeleton, poseBody, shoeProfile } from './character-rig.js'
import { clothes } from './character-clothes.js'
import { portrait, ballCap, hairStyle, settleHair } from './character-head.js'
import { backpack } from './character-pack.js'

export const choices = {
  Jacket: ['#234d74', '#a6483e', '#34665b', '#754567', '#d99b35', '#333e4a'],
  Backpack: ['#cb8732', '#35465c', '#308786', '#a04f44', '#906ba2', '#e4d6bc'],
  Skin: ['#b27b5d', '#edbb94', '#da9e73', '#885039', '#59362c', '#f3cfb1'],
  Hair: ['#332423', '#17171c', '#9b5034', '#deab53', '#6b452f', '#aea6a4'],
}
export function person(fabric, colors, style = 0) {
  const rig = skeleton(fabric)
  if (style === 1 || fabric.wardrobe) rig.tie = fabric.joint('Hair tie', rig.head, 0, 1.686, -0.123)
  const start = clothes(fabric, rig, colors)
  const first = fabric.handQueue ? start : fabric.count()
  portrait(fabric, rig, colors, style)
  if (fabric.compact)
    rig.portrait = {
      first,
      last: fabric.count(),
      style,
      skin: colors.Skin.color,
      hair: colors.Hair.color,
      jacket: fabric.handQueue ? (colors.Jacket.color ?? colors.Jacket) : null,
      stripe: colors.Jacket.finish === 4,
      short: colors.short,
    }
  if (colors.Backpack) backpack(fabric, rig, colors)
  return rig
}

export function avatar() {
  // Each swatch stores one base dye. The mesh retains the tailoring,
  // baked occlusion and lighter folds when a new swatch is selected.
  const fabric = tailor()
  const outfit = { Pants: '#39495b' }
  for (const [key, colors] of Object.entries(choices)) outfit[key] = { key, color: colors[0] }
  const rig = person({ ...fabric, wardrobe: true }, outfit)
  const base = fabric.count()
  const styles = []
  for (const style of [0, 1, 2]) {
    const first = fabric.count()
    hairStyle(fabric, rig, outfit.Hair, style)
    styles.push([first, fabric.count()])
  }
  const hatStart = fabric.count()
  ballCap(fabric, rig, outfit)
  const coverage = { value: 1 }
  const cap = { value: 0 }
  const material = clothing(coverage, cap)
  const { mesh: root, dye } = fabric.finish(material)
  const sole = shoeProfile(root.geometry, rig)
  const idle = newStride()
  const { geometry } = root
  // Select one cut and the optional cap in a single draw call. The
  // same skeleton and palette stay bound across wardrobe changes.
  const indices = geometry.index
  const ends = indices.array.slice(base)
  let active = 0,
    worn = false
  geometry.setDrawRange(0, styles[0][1])
  function customize(opts) {
    const style = Number.isInteger(opts.cut) && styles[opts.cut] ? opts.cut : 0
    if (style !== active || Boolean(opts.cap) !== worn) {
      active = style
      worn = Boolean(opts.cap)
      const [first, end] = styles[active]
      indices.array.set(ends.subarray(first - base, end - base), base)
      const top = base + end - first
      if (worn) indices.array.set(ends.subarray(hatStart - base), top)
      const count = top + (worn ? ends.length + base - hatStart : 0)
      geometry.setDrawRange(0, count)
      indices.clearUpdateRanges()
      indices.addUpdateRange(base, count - base)
      indices.needsUpdate = true
    }
    cap.value = opts.cap ? 1 : 0
    rig.crown.scale.setScalar(opts.cap ? 0.865 : 1)
    const colors = {}
    for (const [key, values] of Object.entries(choices)) colors[key] = values[opts[key]] ?? values[0]
    dye(colors)
  }
  function animate(time, gait, jump, reduced, level) {
    const pose = stridePose(gait || idle, level, jump, reduced, sole)
    poseBody(rig, pose, time, reduced)
    settleHair(rig, (gait || idle).phase * 2 * Math.PI, reduced ? 0 : pose.amount)
    return pose
  }
  return { root, animate, customize, coverage, sides: rig.sides }
}
