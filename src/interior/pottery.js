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
function hold(rig, arm, s, x, y, z, pitch, yaw, sketch = false) {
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
    sketch,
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

// The same joint carries the tip and handle. A graphite holder and a
// long flat brush have different lengths and balance points.
// The pinch point between the index finger and thumb is the origin
// of this joint. The wrist blends into the last few centimetres of the
// forearm as it rotates. The slots facing the left rows are left-handed.
function writingHand(fabric, actor) {
  const { index, rig, skin } = actor
  const s = (actor.writing = index === 5 || index === 7 || index === 9 ? 1 : -1)
  const palm = (actor.pinch = fabric.joint('Writing hand', rig.origin, 0, 0, 0))
  const { elbow, wrist } = rig.sides[s > 0 ? 1 : 0]
  // Bridge the cuff to the wrist in the ordinary bind pose.
  fabric.loft(
    (x, y) => [elbow, wrist, MathUtils.smoothstep(0.91 - y, 0, 0.047)],
    skin,
    [
      [0.839, 0.025, -0.039, 0.021, s * 0.23, 0.8],
      [0.859, 0.031, -0.043, 0.025, s * 0.23],
      [0.895, 0.035, -0.046, 0.026, s * 0.23, 0.85],
    ],
    { n: 7 },
  )
  const digit = (points, r = 0.01, d = 0.009) =>
    fabric.pipe(
      palm,
      skin,
      points.map(([x, y, z, w = 1]) => [s * x, y, z, w]),
      r,
      d,
      1,
      5,
    )
  digit(
    [
      [0.048, 0.002, -0.131, 0.79],
      [0.048, 0.002, -0.111, 0.97],
      [0.044, -0.006, -0.074, 1.1],
      [0.038, -0.015, -0.041, 1.06],
      [0.035, -0.017, -0.032, 0.69],
    ],
    0.029,
    0.032,
  )
  // Thumb pad, first fingertip and the bent middle finger meet the shaft.
  digit(
    [
      [0.032, 0.003, -0.085, 1.34],
      [0.006, -0.003, -0.053, 1.13],
      [-0.014, -0.008, -0.028],
      [-0.016, -0.005, -0.004, 0.93],
      [-0.013, -0.001, 0.003, 0.65],
    ],
    0.013,
    0.012,
  )
  digit([
    [0.024, 0.004, -0.056, 1.16],
    [0.019, 0.014, -0.024],
    [0.012, 0.012, 0.001],
    [0.01, 0.003, 0.015, 0.84],
    [0.01, -0.003, 0.017, 0.62],
  ])
  digit([
    [0.03, -0.004, -0.044, 1.05],
    [0.032, -0.011, 0.002],
    [0.019, -0.017, 0.014],
    [0.006, -0.016, 0.009, 0.83],
    [0.002, -0.015, 0.002, 0.44],
  ])
  for (let i = 0; i < 2; i++) {
    const x = 0.042 + 0.015 * i,
      z = -0.008 - 0.013 * i
    digit(
      [
        [x, -0.015, -0.051],
        [x + 0.006, -0.02, z],
        [x - 0.008, -0.037, z + 0.005],
        [x - 0.019, -0.035, z - 0.011, 0.82],
        [x - 0.021, -0.031, z - 0.019, 0.47],
      ],
      0.009,
      0.008,
    )
  }
}

export function easelTool(fabric, actor) {
  writingHand(fabric, actor)
  const { index, rig } = actor
  const lead = index % 2
  const tool = fabric.joint(lead ? 'Graphite pencil' : 'Studio brush', rig.origin, 0, 0, 0)
  function ferrule(a, b, r, color, ratio = 1) {
    fabric.pipe(
      tool,
      color,
      [
        [0, a, 0, ratio],
        [0, b, 0],
      ],
      r,
      r,
      1,
      3,
    )
  }
  if (lead) {
    ferrule(0, 0.005, 0.0028, '#343541', 0.18)
    ferrule(0.004, 0.017, 0.0047, '#caa276', 0.45)
    ferrule(0.017, 0.183, 0.0047, '#484353')
  } else {
    ferrule(0, 0.026, 0.007, ['#283e72', '#ad502c', '#417068', '#d7a035', '#8b3952'][index / 2], 0.54)
    ferrule(0.026, 0.058, 0.0062, '#c9c5bb')
    ferrule(0.058, 0.247, 0.0046, '#ad794a', 1.46)
  }
  return tool
}

export function atEasel(actor, seat, arms, t) {
  const { rig, art, index } = actor
  const sketch = index % 2
  const b = seat.board,
    yaw = seat.a
  const cs = Math.cos(yaw),
    sn = Math.sin(yaw)
  const cx = cs * (b.x - seat.x) - sn * (b.z - seat.z)
  const cz = sn * (b.x - seat.x) + cs * (b.z - seat.z)
  const desk = seat.style === 'board',
    standing = seat.style !== 'chair'
  const side = actor.writing,
    hand = side > 0 ? 1 : 0
  const turn = b.a - yaw,
    c = Math.cos(turn),
    s = Math.sin(turn)
  const sweep = Math.sin(t * (sketch ? 3.82 : 1.76))
  const arc = Math.sin(0.969 * t + index)
  const rest = MathUtils.smoothstep(Math.cos(0.826 * t), 0.56, 0.965)
  const u = (desk ? 0.035 : sketch ? side * 0.073 : 0.053) + 0.042 * arc + 0.024 * sweep
  const v =
    (desk ? 0.04 : sketch ? -0.024 : standing ? -0.049 : -0.019) +
    0.043 * Math.cos(t * 1.192) +
    0.029 * sweep
  // The pencil briefly leaves the sheet when the artist looks up.
  // Transform in the actual board plane, including the backward tilt.
  const n = 0.0004 + (desk ? 0.025 : 0.074) * rest
  const dz = v * Math.sin(b.pitch) + n * Math.cos(b.pitch)
  const x = cx + u * c + dz * s
  const y = b.y + v * Math.cos(b.pitch) - n * Math.sin(b.pitch) - rig.origin.position.y
  const z = cz + dz * c - u * s
  const look = Math.atan2(x, z)
  const facing = desk
    ? -0.055 + 0.061 * arc
    : sketch
      ? MathUtils.lerp(look, seat.watch, rest)
      : look + 0.144 * rest
  const lean =
    (desk ? 0.496 : standing ? 0.178 : sketch ? 0.347 : 0.269) + 0.024 * arc - (desk ? 0.056 : 0.125) * rest
  rig.chest.rotation.set(lean, facing * 0.32, -side * 0.024)
  rig.head.rotation.set(
    (desk ? 0.956 : standing ? 0.536 : 0.245) - lean + (0.028 * sweep - 0.082 * rest),
    0.68 * facing,
    0.031 * arc,
  )
  rig.eyes.scale.y = 0.09 + 0.91 * MathUtils.smoothstep(Math.abs((t % 4.27) - 1.891), 0.018, 0.094)
  const { scale } = rig.origin
  actor.pinch.scale.set(1 / scale.x, 1 / scale.y, 1 / scale.z)
  art.position.set(x / scale.x, y / scale.y, z / scale.z)
  if (desk) axis.set(-0.321 + 0.128 * arc, 1, -0.337 + 0.095 * sweep).normalize()
  else axis.set(side * (0.368 + 0.09 * arc), (standing ? 0.536 : -0.174) + 0.08 * sweep, -1).normalize()
  knuckle.set(x, y, z).addScaledVector(axis, desk ? 0.063 : sketch ? 0.082 : 0.125)
  // Bring the direction back into the artist’s nonuniform local frame
  // before rotating the shaft. Its length in metres stays constant.
  axis.divide(scale)
  art.scale.setScalar(axis.length())
  art.quaternion.setFromUnitVectors(up, axis.normalize())
  actor.pinch.position.copy(knuckle).divide(scale)
  arms[hand](
    rig,
    false,
    (side * knuckle.x + 0.048) / scale.x,
    (knuckle.y + 0.002) / scale.y,
    (knuckle.z - 0.111) / scale.z,
    -1.556,
    0.244,
    desk,
  )
  if (desk) hold(rig, arms[1], 1, 0.235, 1.071, 0.517, -1.404, 0.028, true)
  else if (standing) arms[1 - hand](rig, false, 0.237, 0.861 / scale.y, 0.137, -0.471, 0.188)
  else arms[1 - hand](rig, true, 0.127, 0.669 / scale.y, 0.193, -1.418, 0.184)
}
