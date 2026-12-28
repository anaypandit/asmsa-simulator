import { MathUtils, Vector3 } from 'three'

// Keep the tool with its visitor. A wheel without a potter has no moving
// flecks, and there are never free-floating brushes in the empty room.
export function studioTool(fabric, actor) {
  const { rig, index } = actor
  if (index === 1) return
  if (index === 5) {
    const axle = fabric.joint('Wheel', rig.origin, 0, 0, 0)
    for (const [x, z, w] of [
      [0.116, 0.04, 0.041],
      [-0.137, -0.069, 0.017],
      [-0.021, 0.126, 0.027],
    ]) {
      fabric.pipe(
        axle,
        '#b47e62',
        [
          [x, 0, z],
          [x + w, 0.0002, z + 0.005, 0.55],
        ],
        0.0028,
        0.0024,
        1,
        3,
      )
    }
    return axle
  }
  const tool = fabric.joint('Glaze brush', rig.origin, 0, 0, 0)
  // The origin is the wet tip, local +Y points along the handle.
  fabric.pipe(
    tool,
    '#765343',
    [
      [0, 0, 0, 0.4],
      [0, 0.022, 0, 1],
      [0, 0.046, 0, 0.7],
    ],
    0.007,
    0.005,
    1,
    3,
  )
  fabric.pipe(
    tool,
    '#ebb33d',
    [
      [0, 0.042, 0],
      [0, 0.24, 0, 0.734],
    ],
    0.006,
    0.006,
    1,
    3,
  )
  return tool
}

const up = new Vector3(0, 1, 0),
  axis = new Vector3(),
  knuckle = new Vector3()

// Express the grip in physical chair coordinates. Invert the wrist pitch
// and yaw used by the arm solver to bring the knuckles to the tool.
function hold(rig, arm, s, x, y, z, pitch, yaw) {
  const { scale } = rig.origin
  const reach = -0.087 * Math.sin(pitch)
  arm(
    rig,
    false,
    (s * x) / scale.x + reach * Math.sin(yaw),
    y / scale.y + 0.087 * Math.cos(pitch),
    z / scale.z - reach * Math.cos(yaw),
    pitch,
    yaw,
  )
}

export function atStudio(actor, activity, arms, t) {
  const { rig, tool, index } = actor
  const wheel = activity === 'throw'
  const sway = Math.sin(t * 1.37)
  const lean = (wheel ? 0.382 : 0.111) + 0.017 * sway
  rig.chest.rotation.set(lean, 0.022 * Math.sin(t), -0.021 * sway)
  rig.head.rotation.set(
    (wheel ? 0.791 : 0.627) - lean + 0.022 * Math.cos(t * 1.08),
    0.042 * Math.sin(t * 0.94),
    0.04 * sway,
  )
  rig.eyes.scale.y = 0.09 + 0.91 * MathUtils.smoothstep(Math.abs((t % 4.71) - 2.33), 0.018, 0.094)
  const { scale } = rig.origin
  tool.scale.set(1 / scale.x, 1 / scale.y, 1 / scale.z)
  if (wheel) {
    // The circular head is rotationally symmetric. Small off-axis marks
    // turn on its face as the hands pass up and down the damp bowl.
    tool.position.set(0, 0.621 / scale.y, 0.601 / scale.z)
    tool.rotation.y = 2.75 * t + 0.113 * Math.sin(t * 2.14)
    for (const [i, s] of [-1, 1].entries()) {
      const y = 0.694 + 0.018 * Math.sin(t * 1.42 + s * 0.51)
      hold(rig, arms[i], s, s * (0.1299 + 0.439 * (y - 0.676)), y, 0.525, -1.546, 0.493)
      rig.sides[i].grip.rotation.z = -s * 0.311
    }
  } else {
    // Follow the inner lip of the bisque cup with an occasional lift.
    const lift = MathUtils.smoothstep(Math.sin(0.931 * t), 0.51, 0.938)
    const angle = 1.792 + 0.94 * Math.sin(2.075 * t + index * 0.623)
    const r = 0.049 - 0.015 * lift
    const x = r * Math.sin(-angle),
      y = 0.886 + 0.048 * lift,
      z = 0.552 + r * Math.cos(angle)
    tool.position.set(x / scale.x, y / scale.y, z / scale.z)
    axis.set(-0.338 + 0.121 * sway, 0.937, -0.324 + 0.086 * Math.cos(t)).normalize()
    tool.quaternion.setFromUnitVectors(up, axis)
    knuckle.set(x, y, z).addScaledVector(axis, 0.111)
    hold(rig, arms[0], -1, knuckle.x, knuckle.y, knuckle.z, -1.97, 0.374)
    hold(rig, arms[1], 1, 0.11, 0.863, 0.498, -1.59, 0.441)
    rig.sides[0].grip.rotation.z = 1.087
    rig.sides[1].grip.rotation.z = -0.392
  }
}
