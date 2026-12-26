import { MathUtils } from 'three'
import { pelvis, hipWidth, thigh, sole } from './stride.js'

// Bind poses face along +Z. Each joint is expressed in metres in the
// same space as the clothes so the leg solver and shoe agree exactly.
export function skeleton({ joint }) {
  const origin = joint('Origin', null, 0, 0, 0)
  const hips = joint('Pelvis', origin, 0, pelvis, 0)
  const chest = joint('Spine', hips, 0, pelvis, 0)
  const pack = joint('Pack', chest, 0, 1.404, -0.142)
  const head = joint('Head', chest, 0, 1.533, 0.016)
  const crown = joint('Crown', head, 0, 1.664, 0.015)
  const eyes = joint('Eyelids', head, 0, 1.629, 0.098)
  const sides = [-1, 1].map((s) => {
    const arm = joint('Arm', chest, 0.204 * s, 1.429, 0)
    const elbow = joint('Elbow', arm, 0.222 * s, 1.122, -0.026)
    const wrist = joint('Wrist', elbow, 0.23 * s, 0.859, -0.009)
    const grip = joint('Knuckles', wrist, 0.23 * s, 0.772, -0.009)
    const leg = joint('Thigh', hips, hipWidth * s, pelvis, 0)
    const knee = joint('Knee', leg, hipWidth * s, pelvis - thigh, 0)
    const foot = joint('Heel', knee, hipWidth * s, sole, 0)
    return { s, arm, elbow, wrist, grip, leg, knee, foot }
  })
  return { origin, hips, chest, head, eyes, crown, sides, pack }
}

export function hinge(from, to, center, span) {
  return (x, y) => [from, to, MathUtils.smoothstep(center - y, -span, span)]
}

// Read the actual tread and upturned toe in ankle coordinates once.
// Both sneakers have the same profile, mirrored across the midline.
export function shoeProfile(geometry, rig) {
  const { position, skinIndex } = geometry.attributes
  const { foot } = rig.sides[1]
  const points = []
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i) - foot.station.y
    if (y < 0 && skinIndex.getX(i) === foot.slot) {
      points.push([position.getX(i) - foot.station.x, y, position.getZ(i)])
    }
  }
  return points
}

export function poseBody(rig, pose, time, reduced = false) {
  const { hip, lean, amount, run, sprint, air, stride, legs } = pose
  const { chest, hips, head, sides } = rig
  hips.position.set(pose.sway, hip, 0)
  const rest = reduced ? 0 : (1 - amount) * (1 - air)
  const breath = Math.sin(time * 2.12) * rest
  chest.rotation.set(
    lean + 0.007 * breath,
    reduced ? 0 : -stride * (0.062 + 0.06 * run) + rest * 0.069,
    reduced ? 0 : (0.017 + Math.sin(time * 1.24) * 0.006) * rest + stride * 0.013,
  )
  // A brief look around between long still moments, without steering
  // the character or the camera. Walking returns the eyes to the path.
  const glance = Math.sin(time * 0.67) * MathUtils.smoothstep(Math.sin(time * 0.94), 0.08, 0.91)
  head.rotation.set(
    -lean * 0.7 + Math.cos(time * 1.35) * 0.017 * rest,
    glance * 0.189 * rest - chest.rotation.y * 0.79,
    -chest.rotation.z * 0.59,
  )
  // The bag hangs from the straps, with a small lag after each landing.
  const lift = reduced ? 0 : Math.max(0, pelvis - hip - 0.016) * amount
  rig.pack.position.y = 1.404 - pelvis + lift * 0.108
  rig.pack.rotation.x = 0.26 * lift
  rig.pack.rotation.z = reduced ? 0 : -0.023 * stride
  const blink = Math.abs(((time + 1.02) % 4.93) - 2.45)
  rig.eyes.scale.y = reduced ? 1 : 0.1 + 0.9 * MathUtils.smoothstep(blink, 0.013, 0.095)
  for (let i = 0; i < sides.length; i++) {
    const { s, arm, leg, knee, foot, elbow, wrist, grip } = sides[i]
    const target = legs[i]
    const swing = -stride * s * (0.337 + 0.378 * run + 0.31 * sprint)
    arm.rotation.x = (0.052 + 0.061 * amount + 0.33 * run + swing) * (1 - air) - air * s * 0.83
    arm.rotation.x += s * rest * 0.042
    arm.rotation.z = s * (0.052 - 0.018 * rest + air * 0.435 + run * 0.071 + breath * 0.008)
    // Pull the forward hand toward the chest, keeping the returning
    // fingers outside the day pack and its bottle pocket.
    const returning = MathUtils.smoothstep(swing, -0.17, 0.41)
    arm.rotation.z += s * run * returning * 0.056
    arm.rotation.y = -s * ((0.083 * amount + 0.16 * run) * (1 - returning) - returning * run * 0.093)
    elbow.rotation.x = -(0.163 + 0.206 * amount + 0.911 * run + 0.16 * sprint + air * 0.29)
    wrist.rotation.z = -0.115 * s
    grip.rotation.z = -s * (0.1 + 0.29 * amount + 0.55 * run + 0.16 * air)
    wrist.rotation.x = 0.1 + 0.04 * swing
    leg.rotation.set(target.upper, 0, target.bank, 'ZXY')
    knee.rotation.x = target.knee
    // Undo the bank before applying the slope in shoe coordinates.
    foot.rotation.set(-target.upper - target.knee, 0, -target.bank)
    foot.rotateX(target.pitch)
    foot.rotateZ(target.roll)
  }
}
