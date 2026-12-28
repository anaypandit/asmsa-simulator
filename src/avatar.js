import { clothing } from './character-material.js'
import { newStride, stridePose } from './stride.js'
import { tailor } from './character-mesh.js'
import { skeleton, poseBody, shoeProfile } from './character-rig.js'
import { clothes } from './character-clothes.js'
import { portrait, ballCap } from './character-head.js'
import { backpack } from './character-pack.js'

export const choices = {
  Jacket: ['#234d74', '#a6483e', '#34665b', '#754567', '#d99b35', '#333e4a'],
  Backpack: ['#cb8732', '#35465c', '#308786', '#a04f44', '#906ba2', '#e4d6bc'],
  Skin: ['#bc794f', '#f3bf8c', '#df9d66', '#8b4c2d', '#5a352b', '#f8d8b9'],
  Hair: ['#332423', '#17171c', '#9b5034', '#deab53', '#6b452f', '#aea6a4'],
}
export function person(fabric, colors, style = 0) {
  const rig = skeleton(fabric)
  clothes(fabric, rig, colors)
  portrait(fabric, rig, colors, style)
  if (colors.Backpack) backpack(fabric, rig, colors)
  return rig
}

export function avatar() {
  // Each swatch stores one base dye. The mesh retains the tailoring,
  // baked occlusion and lighter folds when a new swatch is selected.
  const fabric = tailor()
  const outfit = { Pants: '#39495b' }
  for (const [key, colors] of Object.entries(choices)) outfit[key] = { key, color: colors[0] }
  const rig = person(fabric, outfit)
  const plain = fabric.count()
  ballCap(fabric, rig, outfit)
  const capped = fabric.count()
  const coverage = { value: 1 }
  const cap = { value: 0 }
  const material = clothing(coverage, cap)
  const { mesh: root, dye } = fabric.finish(material)
  const sole = shoeProfile(root.geometry, rig)
  root.geometry.setDrawRange(0, plain)
  const idle = newStride()
  function customize(opts) {
    root.geometry.setDrawRange(0, opts.cap ? capped : plain)
    cap.value = opts.cap ? 1 : 0
    rig.crown.scale.setScalar(opts.cap ? 0.865 : 1)
    const colors = {}
    for (const [key, values] of Object.entries(choices)) colors[key] = values[opts[key]] ?? values[0]
    dye(colors)
  }
  function animate(time, gait, jump, reduced, level) {
    const pose = stridePose(gait || idle, level, jump, reduced, sole)
    poseBody(rig, pose, time, reduced)
    return pose
  }
  return { root, animate, customize, coverage, sides: rig.sides }
}
