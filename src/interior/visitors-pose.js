import { benchHands } from './bench-hands.js'
import { goggles } from './lab-glasses.js'
import { bookGrip, holdBook } from './book-grip.js'
import { Euler, MathUtils, Matrix4, Quaternion, Vector3 } from 'three'
import { playStrings } from './bowed-strings.js'
import { studioTool, atStudio, easelTool, atEasel } from './pottery.js'
import { choices, person } from '../avatar.js'
import { ballCap } from '../character-head.js'
import { thigh, shin, sole } from '../stride.js'

// Fictional visitors. Vary stature, clothes and hair independently. No
// external character assets or reference images are used for these figures.
const outfits = [
  // skin, hair, cut, shirt, trousers, short sleeves, height, detail
  [1, 0, 1, '#326761', '#354457', true, 0.961, 'glasses'],
  [4, 1, 2, '#9e4e36', '#303b46', false, 1.027],
  [2, 3, 0, '#415879', '#544f41', false, 0.995, 'cap'],
  [0, 1, 0, '#bd9355', '#354153', true, 0.983, 'stripe'],
  [5, 2, 1, '#6e4663', '#435570', false, 0.974],
  [3, 0, 2, '#4e6063', '#53453e', true, 1.011, 'glasses'],
  [0, 1, 1, '#a95c46', '#3c434a', true, 0.945, 'stripe'],
  [1, 4, 2, '#52654b', '#4b5968', false, 1.039],
  [3, 1, 0, '#2e4e62', '#585248', false, 0.969, 'glasses'],
  [5, 0, 0, '#873847', '#373e4d', true, 1.028, 'cap'],
  [2, 4, 1, '#496e82', '#41403f', false, 1.004],
  [4, 1, 2, '#b78b46', '#435268', true, 0.987, 'stripe'],
  // Additional visitors for the wind ensemble and café.
  [2, 1, 0, '#b73934', '#364651', true, 0.967],
  [0, 2, 0, '#282936', '#353748', true, 0.971, 'glasses'],
  [3, 2, 1, '#23885d', '#4d4d43', true, 1.003],
  [4, 0, 0, '#40526e', '#50453c', false, 0.969, 'stripe'],
  [1, 0, 1, '#677f8f', '#30313a', true, 0.976],
  [5, 1, 0, '#497660', '#3a3b43', true, 1.043, 'glasses'],
  [3, 4, 1, '#806289', '#4d4b4b', true, 1.022],
  [2, 0, 1, '#b87c39', '#353950', false, 0.97, 'stripe'],
  [4, 2, 0, '#42435a', '#5d5348', false, 1.001],
  [0, 3, 2, '#305e65', '#433d3b', true, 0.958, 'glasses'],
  [1, 1, 2, '#6f3e39', '#504733', false, 0.993],
  [5, 0, 0, '#465852', '#333740', false, 1.039],
]

function dress(fabric, index) {
  const [skin, hair, cut, Jacket, Pants, short, height, detail] = outfits[index]
  const colors = {
    Skin: { color: choices.Skin[skin], finish: 1 },
    Hair: { color: choices.Hair[hair], finish: 2 },
    Jacket: detail === 'stripe' ? { color: Jacket, finish: 4 } : Jacket,
    Pants,
    short,
  }
  // The back of a trouser leg becomes its underside at a right angle.
  // Flatten it against the front rim of a chair, particularly for shorter
  // figures whose thighs slope more steeply down towards the knee.
  const handQueue = []
  const rig = person(
    {
      ...fabric,
      handQueue,
      loft(bind, tint, levels, options) {
        if (tint === Pants) {
          const limit = -0.074 - 0.24 * (height - 1)
          for (const row of levels) if (row[0] > 0.63 && row[0] < 0.8) row[2] = Math.max(row[2], limit)
        }
        fabric.loft(bind, tint, levels, options)
      },
    },
    colors,
    cut,
  )
  if (detail === 'cap') ballCap(fabric, rig, colors)
  if (detail === 'glasses') {
    const ink = '#252b32'
    for (const s of [-1, 1]) {
      const rim = []
      for (let j = 0; j <= 10; j++) {
        const a = (j * Math.PI) / 5
        rim.push([
          s * (0.034 + 0.022 * Math.cos(a)),
          1.629 + 0.014 * Math.sin(a),
          0.108 - 0.006 * Math.cos(a),
        ])
      }
      fabric.pipe(rig.head, ink, rim, 0.0016)
      fabric.pipe(
        rig.head,
        ink,
        [
          [s * 0.055, 1.632, 0.103],
          [s * 0.079, 1.633, 0.083],
          [s * 0.082, 1.632, 0.009],
        ],
        0.0019,
      )
    }
    fabric.pipe(
      rig.head,
      ink,
      [
        [-0.013, 1.631, 0.115],
        [0, 1.634, 0.117],
        [0.013, 1.631, 0.115],
      ],
      0.0019,
    )
  }
  if (!short) {
    for (const s of [-1, 1]) {
      fabric.pipe(
        rig.chest,
        '#cdc8bc',
        [
          [s * 0.042, 1.422, 0.11],
          [s * 0.046, 1.38, 0.119],
          [s * 0.041, 1.27 + s * 0.012, 0.128],
        ],
        0.0028,
      )
    }
  }
  const hands = fabric.count()
  let second
  for (const [i, { s, wrist, grip }] of rig.sides.entries()) {
    if (i) second = fabric.count()
    handQueue[i]()
    const x = wrist.station.x
    for (let j = 0; j < 4; j++) {
      const z = -0.036 + j * 0.018
      const tip = [0.717, 0.702, 0.696, 0.704][j]
      fabric.pipe(
        grip,
        colors.Skin,
        [
          [x + s * 0.005, 0.771, z],
          [x + s * 0.006, 0.744, z],
          [x - s * 0.003, tip + 0.016, z, 0.92],
          [x - s * 0.014, tip, z, 0.5],
        ],
        0.0097,
        0.0084,
        0.88 + j * 0.032,
        3,
      )
    }
  }
  return { rig, height, short, hands, second, skin: colors.Skin, cap: detail === 'cap' }
}

// The feet sit flat on the floor with a slight stagger. Solve each knee
// from the seat height and the lengths of the existing walking skeleton.
const musician = (seat) => seat.room === 'rehearsal' || seat.room === 'oaklawn-music'
function sit(actor, seat, floor) {
  const { rig, height, index } = actor
  const { origin, hips } = rig
  const narrow = seat.style === 'folding'
  origin.scale.set((narrow ? 0.839 : 0.938) + (index % 3) * 0.021, height, 0.934 + (index % 4) * 0.017)
  origin.position.set(seat.x, floor, seat.z)
  origin.rotation.y = seat.a
  // Ease the shoulders down and tuck the chin slightly in a seated pose.
  rig.head.position.y = rig.head.station.y - rig.chest.station.y - (seat.room === 'lift3' ? 0.007 : 0.026)
  rig.head.scale.set(1.046, 1.021, 1.025)
  hips.position.set(0, (seat.y - floor) / height + 0.111, -0.023)
  const down = hips.position.y - sole
  for (const { s, leg, knee, foot, arm } of rig.sides) {
    arm.position.set(s * 0.19, arm.station.y - rig.chest.station.y - 0.016, 0.014)
    // Music stands have a tripod directly in front of each chair.
    const relaxed = seat.room === 'union' && Math.abs(seat.a) === Math.PI / 2
    const forward = relaxed
      ? s < 0
        ? 0.592
        : 0.392
      : (seat.forward ??
          (musician(seat) ? 0.292 : seat.watch != null ? 0.484 + 0.079 * Math.sin(index * 2) : 0.416)) +
        0.031 * s * Math.cos(3.412 * index + 0.34)
    const cosine = (down * down + forward * forward - thigh * thigh - shin * shin) / (2 * thigh * shin)
    const angle = Math.acos(MathUtils.clamp(cosine, -1, 1))
    const upper =
      -Math.atan2(forward, down) - Math.atan2(shin * Math.sin(angle), thigh + shin * Math.cos(angle))
    const spread =
      seat.style === 'math'
        ? 0.017
        : relaxed
          ? s < 0
            ? 0.044
            : 0.163
          : seat.style === 'wheel'
            ? 0.591
            : 0.051 + 0.041 * (index % 3)
    leg.rotation.set(upper, s * spread, 0, 'YXZ')
    knee.rotation.x = angle
    foot.rotation.x = -upper - angle
  }
}

// Solve shoulder and elbow together. Targeting the wrist in chair space
// lets the body breathe or turn while the hands rest on the table or lap.
function reach({ s, arm, elbow, wrist, grip }) {
  const upper = elbow.position.clone().normalize()
  const forearm = wrist.position.clone().normalize()
  const a = elbow.position.length(),
    b = wrist.position.length()
  const start = new Vector3(),
    axis = new Vector3(),
    pole = new Vector3(),
    bend = new Vector3()
  const q = new Quaternion(),
    p = new Quaternion(),
    turn = new Euler(),
    up = new Vector3(0, 1, 0)
  return (rig, lap, x, y, z, pitch, yaw, sketch = false, twist = 1.29, spread = 0.26, elbowHeight = 0) => {
    const { chest, hips } = rig
    start.copy(arm.position).applyQuaternion(chest.quaternion).add(hips.position)
    axis.set(s * x, y, z).sub(start)
    const d = MathUtils.clamp(axis.length(), Math.abs(a - b) + 0.001, a + b - 0.001)
    axis.normalize()
    const along = (a * a - b * b + d * d) / (2 * d)
    // A low drafting board leaves room outside the shoulder for
    // the elbow. Keep the sleeve above the sloping desk edge.
    if (sketch) pole.set(s * 1.54, -0.721, -0.54)
    else pole.set(s * (lap ? spread : 0.255), -1, lap ? -0.736 : -0.94)
    pole.addScaledVector(axis, -pole.dot(axis)).normalize()
    const radius = Math.sqrt(Math.max(0, a * a - along * along))
    if (elbowHeight) {
      // The possible elbows form a circle perpendicular to the
      // shoulder-wrist line. Intersect it with a horizontal plane.
      // Keep the outward solution so that the forearm can rest
      // on the worktop while the wrist stays over its actual keys.
      const horizontal = Math.hypot(axis.x, axis.z)
      if (horizontal > 0.001 && radius > 0.0001) {
        const vertical = MathUtils.clamp(
          (elbowHeight - start.y - axis.y * along) / (radius * horizontal),
          -1,
          1,
        )
        const side = s * Math.sqrt(Math.max(0, 1 - vertical ** 2))
        pole.set(
          (side * axis.z - vertical * axis.x * axis.y) / horizontal,
          vertical * horizontal,
          (-side * axis.x - vertical * axis.z * axis.y) / horizontal,
        )
      }
    }
    bend.copy(axis).multiplyScalar(along).addScaledVector(pole, radius)
    axis.multiplyScalar(d).sub(bend)
    q.setFromUnitVectors(upper, bend.normalize())
    p.setFromUnitVectors(forearm, axis.normalize())
    arm.quaternion.copy(chest.quaternion).invert().multiply(q)
    elbow.quaternion.copy(q).invert().multiply(p)
    wrist.quaternion.copy(p).invert()
    q.setFromEuler(turn.set(pitch, -s * twist, 0))
    q.premultiply(p.setFromAxisAngle(up, -s * yaw))
    wrist.quaternion.multiply(q)
    grip.rotation.z = -s * 0.086
  }
}

// A few players hold a woodwind upright at rest during the rehearsal.
// Both hands meet the bore in the seated frame. Keeping this short
// index range separate lets the same rig take a seat in any other room.
function woodwind({ pipe, loft }, origin, index, band) {
  if (!band && ![0, 2, 4, 6, 9, 11].includes(index)) return
  const brass = band ? index % 3 === 0 : index === 4 || index === 9
  const tube = brass ? '#bc8536' : '#202022'
  const fittings = brass ? '#ffd877' : '#d6d8d6'
  const z = (y) => 0.397 - 0.176 * y
  const profile = (tint, levels, n = 6) =>
    loft(
      origin,
      tint,
      levels.map(([y, r, shade = 1]) => [y, r, z(y) - r, z(y) + r, 0, shade]),
      { n },
    )
  if (brass) {
    // Turn the lower bow up to a widening bell, clear of the stand.
    pipe(
      origin,
      tube,
      [
        [0, 0.966, 0.178, 0.53],
        [0, 0.947, 0.223, 0.65],
        [0, 0.883, z(0.883), 0.76],
        [0, 0.67, z(0.67), 1.06],
        [0, 0.529, z(0.529), 1.44],
        [0, 0.488, 0.319, 1.58],
        [0, 0.473, 0.361, 1.71],
        [0, 0.506, 0.394, 1.79],
        [0, 0.602, 0.398, 1.97],
        [0, 0.649, 0.404, 2.94],
      ],
      0.021,
      0.021,
      1,
      7,
    )
    pipe(
      origin,
      fittings,
      [
        [0, 0.643, 0.403],
        [0, 0.655, 0.405],
      ],
      0.064,
      0.064,
      1.12,
      8,
    )
    pipe(
      origin,
      '#48301d',
      [
        [0, 0.651, 0.405],
        [0, 0.656, 0.405],
      ],
      0.057,
      0.057,
      1,
      8,
    )
    pipe(
      origin,
      '#282422',
      [
        [0, 0.956, 0.193],
        [0, 0.978, 0.137, 0.62],
      ],
      0.011,
      0.011,
      1,
      5,
    )
  } else {
    profile(
      tube,
      [
        [0.422, 0.053, 0.54],
        [0.432, 0.053],
        [0.471, 0.031],
        [0.537, 0.019],
        [0.938, 0.016],
        [0.968, 0.019],
        [1.009, 0.014],
        [1.077, 0.007],
      ],
      7,
    )
    for (const y of [0.43, 0.535, 0.932, 0.994])
      profile(
        fittings,
        [
          [y, y === 0.43 ? 0.054 : 0.02],
          [y + 0.006, y === 0.43 ? 0.054 : 0.02],
        ],
        5,
      )
  }
  for (const s of [-1, 1]) {
    const h = s < 0 ? 0.633 : 0.809
    pipe(
      origin,
      fittings,
      [
        [0.021 * s, h - 0.068, z(h - 0.068)],
        [0.018 * s, h + 0.059, z(h + 0.059)],
      ],
      0.004,
      0.004,
      1,
      4,
    )
    profile(
      fittings,
      [
        [h - 0.014, 0.024],
        [h - 0.002, 0.024],
      ],
      5,
    )
  }
}
// A quiet conducting gesture for the Oaklawn rehearsal. Both shoes
// stay planted on the dais. The baton is attached to the fingers and
// the two elbows are solved from the wrist positions, as for players.
function baton(fabric, rig) {
  const hand = rig.sides[0].grip
  const x = hand.station.x
  fabric.pipe(
    hand,
    '#644736',
    [
      [x + 0.042, 0.742, -0.012],
      [x - 0.037, 0.74, -0.009],
    ],
    0.009,
  )
  fabric.pipe(
    hand,
    '#fff8e8',
    [
      [x - 0.035, 0.74, -0.009],
      [x - 0.371, 0.75, -0.01, 0.43],
    ],
    0.0052,
  )
}
// A separate draw range lets the rehearsal and café reuse the same
// visitors. The aprons and caps disappear with the service line.
function uniform(fabric, rig, index, lab = false) {
  const { loft, pipe } = fabric,
    { chest } = rig
  const color = lab ? '#2a2a2e' : index === 1 ? '#202428' : '#364451'
  if (!lab) ballCap(fabric, rig, { Jacket: index === 1 ? '#e68b86' : '#303237' })
  loft(
    chest,
    color,
    [
      [0.715, 0.184, 0.125, 0.168, 0, 0.75],
      [0.764, 0.187, 0.102, 0.166],
      [0.898, 0.189, 0.082, 0.144],
      [1.003, 0.177, 0.073, 0.131],
      [1.05, 0.156, 0.05, 0.132],
      [1.247, 0.134, 0.083, 0.132],
      [1.356, 0.118, 0.095, 0.136],
    ],
    lab
      ? {
          n: 20,
          power: 0.65,
          bend(v) {
            const fold = Math.cos(41 * v.x + 3.2 * v.y) * Math.sin(8.3 * v.y + 1.9 * v.x)
            v.z += 0.0043 * fold
            v.shade *= 0.913 + 0.084 * fold
          },
        }
      : { n: 8, power: 0.58 },
  )
  for (const s of [-1, 1]) {
    pipe(
      chest,
      color,
      lab
        ? [
            [s * 0.092, 1.35, 0.125],
            [s * 0.102, 1.392, 0.115],
            [s * 0.094, 1.443, 0.092],
            [s * 0.095, 1.476, 0.058],
            [s * 0.088, 1.491, 0.021],
            [s * 0.089, 1.492, -0.033],
            [s * 0.084, 1.473, -0.074],
            [s * 0.068, 1.444, -0.104],
            [0, 1.438, -0.114],
          ]
        : [
            [s * 0.091, 1.35, 0.123],
            [s * 0.117, 1.419, 0.101],
            [s * 0.109, 1.45, 0.058],
            [s * 0.104, 1.449, -0.055],
          ],
      lab ? 0.014 : 0.012,
      lab ? 0.004 : 0.009,
    )
    pipe(
      chest,
      color,
      [
        [s * 0.109, 1.033, 0.101],
        [s * 0.179, 1.027, 0.036],
        [s * 0.179, 1.029, -0.065],
        [s * 0.074, 1.04, -0.131],
        [0, 1.04, -0.141],
      ],
      0.013,
      0.009,
    )
  }
  pipe(
    chest,
    '#656c71',
    [
      [-0.084, 0.984, 0.146],
      [0.084, 0.984, 0.146],
    ],
    0.004,
  )
}

// Utensils are bound to the same knuckles as the handle, so a
// change in the reaching pose carries the full utensil with it.
function counterProp(fabric, rig, index) {
  if (index < 2) uniform(fabric, rig, index)
  const hand = rig.sides[0].grip
  if (index === 1) {
    fabric.pipe(
      hand,
      '#393b40',
      [
        [-0.238, 0.797, -0.016],
        [-0.231, 0.669, 0.001],
      ],
      0.013,
      0.012,
      1,
      6,
    )
    fabric.pipe(
      hand,
      '#d1d3d3',
      [
        [-0.231, 0.674, 0.001],
        [-0.223, 0.531, 0.016],
        [-0.24, 0.457, 0.026],
      ],
      0.007,
      0.006,
      1,
      6,
    )
    fabric.oval(hand, '#b1b7bd', -0.24, 0.457, 0.026, 0.013, 0.054, 0.033, 1.13)
  } else if (index === 2) {
    const base = [-0.164, 0.671, 0.008, 0.74],
      rim = [-0.285, 0.714, 0.044]
    fabric.pipe(hand, '#ebecdc', [base, rim], 0.044, 0.044, 1, 10)
    fabric.pipe(
      hand,
      '#357991',
      [
        [-0.208, 0.687, 0.021, 0.86],
        [-0.245, 0.7, 0.032, 0.96],
      ],
      0.045,
      0.045,
      1,
      10,
    )
    fabric.pipe(hand, '#d0d4ce', [rim, [-0.292, 0.716, 0.046]], 0.048, 0.048, 1, 10)
  }
}

function stand(actor, spot, time, dip) {
  const { rig, height } = actor
  const { origin, hips, head, chest, sides } = rig
  origin.scale.set(0.992, height, 0.977)
  origin.position.set(spot.x, spot.y, spot.z)
  origin.rotation.y = spot.a
  hips.position.set(0, hips.station.y - (thigh + shin) * (1 - Math.cos(dip)), 0)
  for (const { leg, knee, foot, arm, s } of sides) {
    leg.rotation.set(-dip, 0, 0, 'YXZ')
    knee.rotation.x = dip * 2
    foot.rotation.x = -dip
    arm.position.set(0.201 * s, arm.station.y - chest.station.y, 0)
  }
  head.position.y = head.station.y - chest.station.y
  head.scale.setScalar(1)
  rig.eyes.scale.y = 0.08 + 0.92 * MathUtils.smoothstep(Math.abs((time % 4.8) - 1.921), 0.013, 0.082)
}

// A visitor leans over the table to read the scale. The apparatus is
// shown at rest. The forward hand tracks its upper edge as weight shifts.
function inspectBench(actor, seat, t, arms, fixation) {
  const { rig, height } = actor
  const turn = Math.sin(t * 0.914),
    look = MathUtils.smoothstep(Math.sin(t * 0.719 - 0.8), -0.32, 0.93)
  const lift = 0.009 * Math.cos(t * 1.23)
  stand(actor, seat, t, 0.167 + 0.026 * turn)
  const h = height * 0.941
  rig.origin.scale.set(0.916, h, 0.923)
  rig.chest.rotation.set(0.177 + lift, -0.087 * turn, 0.011 * turn)
  rig.head.rotation.set(0.288 + 0.19 * look, 0.046 + 0.16 * turn, -0.051 * turn)
  rig.fixation = fixation.set(0.081, (0.914 + 0.113 * look) / h, 0.445)
  arms[0](rig, true, 0.204166, 1.038201 / h, 0.351759, -1.58226, 0.48598, false, 0.66202, 0.7418)
  arms[1](rig, true, 0.079109, 0.941883 / h, 0.298467, -1.17092, 0.37124, false, 1.30845, 0.10749)
}

// Hands are placed in the same coordinate system as the glassware.
// Solve the arm through the elbow first. Then align the knuckles with
// the bench or the handle without rotating the forearm out of its cuff.
const upChem = new Vector3(0, 1, 0),
  handAxis = new Vector3(),
  distal = new Vector3(),
  across = new Vector3(),
  guide = new Vector3(),
  wristFrame = new Matrix4(),
  turnHand = new Quaternion(),
  undoRoot = new Quaternion()
function leanOverBench(actor, seat, time, arms, fixation) {
  const { rig, index } = actor
  const { origin, chest, head, sides } = rig
  const observer = index === 4
  const phase = observer ? 0.58 : 0
  const breath = Math.sin(time * 1.348 + phase)
  const h = observer ? 1.008 : 1.035
  stand(actor, seat, time + phase, (observer ? 0.245 : 0.27) + breath * 0.008)
  origin.scale.set(h, h, h)
  chest.rotation.set(
    (observer ? 0.704 : 0.832) + 0.008 * breath,
    observer ? 0.021 : -0.002,
    observer ? -0.028 : 0.028,
  )
  head.rotation.set(
    (observer ? 0.215 : 0.008) + 0.018 * Math.cos(time * 1.371),
    observer ? 0.22 : 0.066,
    observer ? -0.149 : 0.023,
  )
  function local(v, x, y, z) {
    return v
      .set(seat.glassX + x - seat.x, seat.slab + y, seat.glassZ + z - seat.z)
      .applyAxisAngle(upChem, -seat.a)
      .multiplyScalar(1 / h)
  }
  rig.fixation = local(fixation, 0.002, observer ? 0.068 : 0.265, 0.008)
  function hand(i, hold, x, y, z, dx, dy, dz, spread) {
    const { s, wrist, grip } = sides[i]
    local(guide, x, y, z)
    arms[i](rig, true, s * guide.x, guide.y, guide.z, 0, 0, false, 0, spread)
    // Bind-space -Y points to the fingertips. The thumb sits on the
    // positive Z side, with the back of the hand facing outward.
    distal.set(-dx, -dy, -dz).normalize()
    if (hold) {
      handAxis.crossVectors(distal, upChem).normalize()
      across.crossVectors(handAxis, distal)
    } else {
      across.crossVectors(upChem, distal).normalize().multiplyScalar(s)
      handAxis.crossVectors(distal, across)
    }
    turnHand.setFromRotationMatrix(wristFrame.makeBasis(handAxis, distal, across))
    turnHand.premultiply(undoRoot.copy(origin.quaternion).invert())
    wrist.quaternion.multiply(turnHand)
    grip.rotation.z = 0
  }
  if (observer) {
    hand(0, false, -0.124, 0.055, 0.223, 0.4, -0.216, -0.91, 0.18)
    hand(1, false, -0.337, 0.0547, 0.136, 0.829, -0.21, -0.56, 2.925)
  } else {
    hand(0, true, 0.148, 0.2054, -0.002, -0.96, 0.296, -0.023, 1.354)
    hand(1, false, 0.057, 0.0595, 0.204, -0.138, -0.229, -0.934, 0.218)
  }
}

function describe(actor, seat, t, arms, fixation) {
  const { rig, height } = actor
  const beat = Math.sin(t * 1.87)
  const raise = MathUtils.smoothstep(Math.cos(t * 0.77), -0.872, 0.676)
  const turn = Math.sin(t * 1.047)
  stand(actor, seat, t, 0.082 + 0.011 * beat)
  rig.chest.rotation.set(0.021 + 0.012 * beat, turn * 0.151, -0.012 * turn)
  rig.head.rotation.set(0.088 - 0.042 * raise, turn * 0.146, 0.027 * beat)
  rig.fixation = fixation.set(1.237 * turn, 1.181 / height, 3.376)
  for (const [i, move] of arms.entries()) {
    const tilt = i ? -beat : beat
    move(
      rig,
      true,
      0.154 + (0.142 + (i ? 0.04 : -0.018) + 0.026 * tilt) * raise,
      (1.034 + raise * (0.347 + 0.024 * tilt)) / height,
      0.26 + (i ? 0.001 : 0.123) * raise,
      -1.761 - (i ? 1.207 : 0.936) * raise,
      -0.127 + 0.153 * tilt,
      false,
      i ? 1.42 : 0.403,
      i ? -0.23 : -0.025,
    )
  }
}

// Alternate between the class and the two similar triangles. The
// teaching mat is 11 mm high and the screen stands proud of the wall.
function explain(actor, seat, t, arms, fixation) {
  const { rig, height } = actor
  const raise = MathUtils.smoothstep(Math.sin(t * 0.81), -0.272, 0.76)
  const turn = MathUtils.smoothstep(Math.sin(t * 0.81 + 0.76), 0.18, 0.986)
  const trace = Math.sin(t * 1.58)
  stand(actor, seat, t, 0.092 + 0.013 * trace)
  rig.origin.position.y += seat.floor
  rig.chest.rotation.set(0.032 + 0.017 * trace, -0.417 * turn, -0.022 * raise)
  rig.head.rotation.set(0.063 + turn * 0.241, -0.791 * turn + Math.sin(0.91 * t) * 0.169, 0.028 * trace)
  rig.fixation = fixation.set(-0.62 * turn, (1.21 + 0.112 * trace) / height, 3.48 - 3.425 * turn)
  arms[0](
    rig,
    true,
    0.207 + 0.372 * raise,
    (1.038 + raise * (0.27 + 0.14 * trace)) / height,
    0.325 - 0.19 * raise,
    -1.9,
    0.173 - 1.26 * raise,
    false,
    0.237,
  )
  arms[1](
    rig,
    true,
    0.114 + 0.026 * trace,
    (1.056 + 0.049 * trace) / height,
    0.269,
    -1.712,
    0.57,
    false,
    0.285,
  )
}

function trigonometry({ rig, height }, seat, arms, fixation, t, breath, glance) {
  const { lesson } = seat
  const work = lesson === 'work'
  const writing = lesson === 'notebook'
  const keys = lesson === 'keys'
  const calculating = lesson === 'calculate'
  const lean = work ? 0.286 : writing ? 0.534 : keys ? 0.118 : calculating ? 0.19 : 0.023
  const look = seat.watch != null ? MathUtils.clamp(seat.watch, -1.21, 1.21) : 0
  const lift = seat.watch != null ? MathUtils.smoothstep(Math.cos(t * 0.634), -0.573, 0.149) : 0
  rig.chest.rotation.set(lean + breath, 0.027 + 0.302 * lift * look, -0.015)
  rig.head.rotation.set(
    (keys ? 0.436 : 0.767) * (1 - lift) - 0.045 * lift - lean + 0.041 * glance,
    0.077 * Math.sin(t) + 0.614 * lift * look,
    0.016,
  )
  rig.fixation = fixation.set(
    3.61 * lift * Math.sin(look),
    ((keys ? 0.873 : 0.751) + 0.687 * lift) / height,
    0.543 + 3.12 * lift * Math.cos(look),
  )
  for (const [i, arm] of arms.entries()) {
    const stroke = keys ? Math.sin(15.424 * t + 2.27 * i) : Math.sin(t * 2.216)
    const tap = calculating && i === 0
    const x = keys ? 0.094 : tap ? 0.041 : work ? 0.112 : 0.138
    const z = writing ? 0.499 : keys ? 0.453 : tap ? 0.38 : calculating ? 0.406 : 0.357
    const h = keys ? 0.83 : tap ? 0.829 : calculating ? 0.803 : 0.809
    arm(rig, false, x, (h + 0.015 + 0.004 * stroke) / height, z + 0.01 * stroke, -1.426, 0.285)
  }
}

// At the stacks the book and shelf remain stationary. Move the eyes
// across the spread and reach to the actual page or the row of spines.
function atShelf(actor, spot, time, arms, browse) {
  const { rig, index, height } = actor
  const t = time + index * 2.07
  const look = Math.sin(t * 0.716)
  const up = MathUtils.smoothstep(Math.sin(0.527 * t), 0.64, 0.98)
  const dip = browse ? 0.181 + 0.155 * Math.sin(0.94 * t) : 0.088
  stand(actor, spot, t, dip)
  rig.chest.rotation.set(
    (browse ? 0.167 : 0.165) - 0.041 * up + 0.017 * look,
    0.037 * look,
    0.014 * Math.sin(t),
  )
  rig.head.rotation.set((browse ? 0.281 : 0.492) - 0.368 * up, 0.114 * look, 0.027 * look)
  for (let i = 0; i < 2; i++) {
    if (browse) {
      if (i) arms[i](rig, false, 0.176 + 0.075 * look, 1.094 / height, 0.33, -1.114, 0.264)
      else arms[i](rig, false, 0.242, 0.836 / height, 0.087, -0.062, 0.418)
    } else {
      const trace = i === index % 2 ? Math.sin(t * 1.26) : 1
      arms[i](rig, false, 0.122 + 0.066 * trace, 1.379 / height, 0.411 + 0.025 * look, -1.364, 0.304)
    }
  }
}

// Work on the near side of the glass. Target hand heights in metres
// above the modeled floor so stature never changes the counter height.
function atCounter(actor, spot, time, arms) {
  const { rig, height, index } = actor
  const t = time + index * 1.593
  const reach = 0.5 + 0.5 * Math.sin(t * 1.544),
    turn = Math.sin(t * 0.58)
  stand(actor, spot, t, 0.086 + 0.054 * reach)
  const tap = spot.activity === 'till'
  const pouring = spot.activity === 'drink'
  const amount = MathUtils.smoothstep(reach, 0.401, 0.982)
  const toward = tap ? 0.146 : -0.271
  rig.chest.rotation.set(0.049 + amount * 0.199, turn * 0.117 + toward * (1 - amount), 0.014 * turn)
  rig.head.rotation.set(-0.062 + 0.342 * amount, turn * 0.124 + toward * 1.46 * (1 - amount), 0.028 * turn)
  if (pouring) {
    arms[0](rig, false, 0.085, 1.231 / height, 0.358, -1.326, 0.721)
    arms[1](rig, false, 0.113, (1.241 + 0.075 * amount) / height, 0.351 + 0.071 * amount, -1.407, 0.182)
  } else {
    const h = tap ? 1.103 : 1.011
    arms[0](
      rig,
      false,
      0.136 - (tap ? 0.067 : 0.096) * amount,
      (h + 0.117 - 0.094 * amount) / height,
      0.224 + amount * (tap ? 0.164 : 0.186),
      -1.386,
      tap ? 0.122 : 0.338,
    )
    arms[1](rig, false, 0.097 + 0.033 * turn, (1.038 + 0.021 * turn) / height, 0.221, -1.47, 0.714)
  }
}

function lead(actor, spot, time, arms) {
  const { rig } = actor
  const { head, chest } = rig
  const arc = time * 2.941,
    low = Math.max(0, Math.sin(arc * 2 - 0.917)) ** 2
  const wide = Math.cos(arc)
  stand(actor, spot, time, 0.104 + 0.083 * low)
  chest.rotation.set(0.028 + low * 0.056, -0.146 + 0.157 * wide, 0.024 * wide)
  head.rotation.set(-0.006 + 0.039 * low, 0.154 * Math.cos(arc * 0.497), -0.03 * wide)
  arms[0](
    rig,
    false,
    0.271 + 0.186 * wide,
    1.563 - 0.422 * low,
    0.361 + 0.036 * wide,
    -1.11 + 0.826 * low,
    0.56 + 0.32 * wide,
  )
  arms[1](
    rig,
    false,
    0.297 + 0.096 * Math.sin(arc),
    1.214 + 0.163 * Math.sin(arc - 0.312),
    0.358,
    -1.21,
    0.71,
  )
}

// Keep the computer and paperback in the existing visitor draw. Each
// gets a small independent range. Coordinates are measured from the
// sitter, with the keyboard laid along the slope of the thighs.
function homework({ loft, pipe }, actor, portrait = false) {
  const { rig, index, height } = actor
  const bind = rig.origin
  const plate = (tint, x, y, z, w, h, d, pitch = 0, roll = 0) => {
    const ax = Math.sin(pitch),
      bx = Math.cos(pitch)
    const az = Math.sin(roll),
      bz = Math.cos(roll)
    loft(
      bind,
      tint,
      [
        [0, 1, -1, 1],
        [1, 1, -1, 1],
      ],
      {
        n: 4,
        bend(v, a, j) {
          const du = a < Math.PI ? w / 2 : -w / 2,
            dv = a === 0 || a > Math.PI ? d / 2 : -d / 2
          const dh = (j - 0.5) * h
          const dy = du * az + dh * bz
          v.x = x + du * bz - dh * az
          v.y = (y + dy * bx - dv * ax - (index === 4 ? 0.026 : 0)) / height
          v.z = z + dy * ax + dv * bx
        },
      },
    )
  }
  if (portrait) {
    // Original navy volume with a linen spine and a sewn curve design.
    // This closed book occupies the same index range as the other props.
    const c = '#162c4e',
      jade = '#38a39e',
      gold = '#f6c862'
    const y = 1.127,
      z = 0.1855
    const part = (ink, x, v, d, w, h, t) => plate(ink, x, y + v, z + d, w, h, t)
    part('#efe7d9', 0, 0, 0, 0.224, 0.304, 0.048)
    for (const s of [-1, 1]) part(c, 0, 0, s * 0.026, 0.236, 0.314, 0.006)
    part('#14716e', 0.113, 0, 0, 0.014, 0.315, 0.059)
    part('#247e7e', 0.092, 0, 0.029, 0.029, 0.314, 0.002)
    for (const v of [-0.135, 0.131]) part(gold, 0.089, v, 0.031, 0.035, 0.006, 0.002)
    for (let i = 1; i <= 14; i++) {
      const j = i / 14
      pipe(
        bind,
        i % 3 === 0 ? '#fcf8d5' : i % 3 === 1 ? jade : gold,
        [
          [-0.089, (y - 0.055 + 0.155 * j) / height, z + 0.031],
          [-0.089 + 0.16 * j, (y - 0.055) / height, z + 0.031],
        ],
        0.00129,
        0.0012,
        0.96,
        4,
      )
    }
    part(gold, -0.014, 0.123, 0.031, 0.145, 0.006, 0.002)
    return
  }
  if (index === 3) {
    // Both hands cradle the case. The glass faces the reader, with the
    // lower edge tilted in toward the body. No account data or artwork.
    const tilt = 0.3033
    const part = (color, x, y, z, w, h, d) =>
      plate(
        color,
        x,
        0.78675 + y * Math.cos(tilt) - z * Math.sin(tilt),
        0.34505 + y * Math.sin(tilt) + z * Math.cos(tilt),
        w,
        h,
        d,
        tilt,
      )
    part('#385154', 0, 0, 0, 0.084, 0.161, 0.012)
    part('#16272b', 0, 0, -0.006, 0.08, 0.156, 0.002)
    part('#8baab4', 0, 0.001, -0.007, 0.073, 0.145, 0.002)
    part('#2e393e', 0.022, 0.057, 0.007, 0.034, 0.034, 0.007)
    part('#171c21', 0.03, 0.065, 0.011, 0.012, 0.012, 0.003)
    part('#181c20', 0.014, 0.05, 0.011, 0.012, 0.012, 0.003)
    for (let i = 0; i < 3; i++) {
      part('#ebeae7', 0, 0.05 - i * 0.049, -0.009, 0.062, 0.035, 0.0015)
      for (let j = 0; j < 3; j++)
        part(
          '#597078',
          0.005 - j * 0.002,
          0.057 - j * 0.006 - i * 0.049,
          -0.01,
          0.039 + j * 0.005,
          0.002,
          0.001,
        )
    }
  } else if (index === 4) {
    const tilt = 0.151
    plate('#b5bdc9', 0, 0.636, 0.276, 0.346, 0.016, 0.23, tilt)
    plate('#343c46', 0, 0.639, 0.317, 0.31, 0.005, 0.119, tilt)
    plate('#89949f', 0, 0.657, 0.211, 0.121, 0.004, 0.062, tilt)
    for (let i = -1; i <= 1; i++) {
      const dz = i * 0.026
      plate('#7b818a', 0, 0.642 - dz * 0.152, 0.318 + dz, 0.29, 0.002, 0.003, tilt)
    }
    plate('#717881', 0, 0.72, 0.412, 0.342, 0.226, 0.011, 0.209)
    plate('#b3bdc9', 0, 0.72, 0.418, 0.339, 0.223, 0.004, 0.209)
    plate('#152637', 0, 0.723, 0.405, 0.322, 0.205, 0.004, 0.209)
    plate('#8eafbe', 0, 0.721, 0.401, 0.291, 0.173, 0.002, 0.209)
    // A document with a sidebar and a small illustrated study. Offset
    // each layer along the normal of the lid to avoid sparkling strips.
    const screen = (color, x, y, w, h, d = 0) => {
      const a = 0.209,
        v = -0.0016 - 0.00072 * d
      plate(
        color,
        x,
        0.721 + Math.cos(a) * y - Math.sin(a) * v,
        0.401 + Math.sin(a) * y + Math.cos(a) * v,
        w,
        h,
        0.00078,
        a,
      )
    }
    screen('#253945', 0, 0.076, 0.29, 0.019)
    screen('#475d6c', 0.119, -0.009, 0.052, 0.151)
    screen('#f0ece4', -0.027, -0.009, 0.16, 0.148)
    for (let i = 0; i < 5; i++) screen('#bac6c7', 0.119, 0.049 - 0.019 * i, 0.037, 0.005, 1)
    screen('#566878', -0.009, 0.046, 0.083, 0.007, 1)
    screen('#e49b62', -0.027, 0.016, 0.125, 0.032, 1)
    for (let i = 0; i < 7; i++)
      screen('#708490', -0.026, -0.011 - 0.009 * i, 0.105 + ((i * 7) % 6) * 0.003, 0.0025, 1)
    for (let i = 0; i < 13; i++) {
      const x = (i - 6) * 0.021
      plate('#77818a', x, 0.642, 0.318, 0.0012, 0.0015, 0.115, tilt)
    }
    plate('#e9c877', 0.113, 0.801, 0.439, 0.061, 0.024, 0.003, 0.209)
  } else {
    // A shallow V at the binding, with rows of gray type on each page.
    const tilt = -0.901
    for (const s of [-1, 1]) {
      plate('#813e2e', s * 0.079, 0.812, 0.326, 0.158, 0.027, 0.219, tilt, s * 0.118)
      plate('#f5eacf', s * 0.079, 0.822, 0.313, 0.151, 0.019, 0.211, tilt, s * 0.118)
      for (let j = -2; j <= 2; j++) {
        const dz = j * 0.028
        plate(
          '#a19d91',
          s * 0.079,
          0.83 + 0.784 * dz,
          0.303 + 0.621 * dz,
          0.109,
          0.002,
          0.007,
          tilt,
          s * 0.118,
        )
      }
    }
  }
}

function atSofa(actor, activity, t, arms) {
  const { rig, height } = actor
  const typing = activity === 'type'
  const look = Math.sin(t * 0.581),
    shift = Math.sin(t * 1.24)
  const lean = (typing ? 0.146 : 0.198) + 0.021 * look
  rig.chest.rotation.set(lean, 0.045 * shift, -0.024)
  rig.head.rotation.set(
    (typing ? 0.767 : 0.953) - lean + 0.039 * shift,
    (typing ? 0.021 : 0) + 0.052 * look,
    0.023 * look,
  )
  for (let i = 0; i < 2; i++) {
    if (typing) {
      const phase = t * 6.05 + Math.PI * i
      arms[i](
        rig,
        true,
        0.108 + 0.02 * Math.sin(phase * 0.531),
        (0.711 + 0.008 * Math.sin(phase)) / height,
        0.22 + 0.012 * Math.cos(phase),
        -1.101,
        0.212,
      )
    } else {
      arms[i](rig, true, 0.191, (0.792 + 0.004 * shift) / height, 0.175, -1.614, 0.024)
    }
  }
}

// At the camera the viewfinder and the grip stay fixed as the
// photographer breathes. The observer rests one arm on the other.
function photograph(actor, seat, time, arms, fixation) {
  const { rig } = actor
  const d = seat.tripod
  const t = time * (d ? 1.27 : 0.92) + actor.index
  const breath = Math.sin(t)
  stand(actor, seat, t, d ? 0.076 : 0.045)
  // A taller student peers over the rear screen. Keep the feet on
  // the floor and the wrists on the camera as the shoulders rise.
  if (d) rig.origin.scale.set(1.028, 1.042, 1.001)
  const { x: sx, y: height, z: sz } = rig.origin.scale
  if (d) {
    const down = 0.5 - 0.5 * Math.cos(0.688 * t)
    rig.chest.rotation.set(0.281 + 0.047 * down + 0.006 * breath, 0.082, 0.025)
    rig.head.rotation.set(0.224 + 0.093 * down, 0.059 * Math.sin(0.68 * t) - 0.089, -0.071)
    rig.fixation = fixation.set(0.003, 1.346 / height, (d - 0.054) / sz)
    arms[0](rig, false, 0.136 / sx, 1.329 / height, (d - 0.082) / sz, -1.822, 0.105, false, 0.008)
    arms[1](rig, false, 0.115 / sx, 1.24 / height, (d + 0.062) / sz, -1.487, 0.875, false, -1.271)
  } else {
    const turn = Math.sin(0.76 * t)
    rig.chest.rotation.set(0.025 + 0.008 * breath, 0.052, -0.032)
    rig.head.rotation.set(0.214 + 0.033 * breath, -0.201 + 0.105 * turn, 0.028)
    rig.fixation = fixation.set(-0.632, 1.09 / height, 1.847)
    arms[0](rig, true, -0.039, 1.281, 0.253, -1.802, 1.784, false, 0.18, 0.488, 1.196)
    arms[1](rig, true, -0.041, 1.176, 0.229, -1.856, 1.85, false, -0.294, 0.483, 1.199)
  }
}

// Keep each workstation pose tied to its own chair, keyboard, display
// and mouse. A slight change of focus leads the breathing motion.
function atDisplay(
  { rig, height, short, index },
  { id, mouse, keys, screen },
  arms,
  t,
  breath,
  glance,
  fixation,
) {
  const { chest, head, origin } = rig
  const actorElbow = short ? (id === 0 ? 0.812 : 0.818) : 0.849
  const rest = id === 3
  const lookDown = 0.5 - 0.5 * Math.cos(0.8 * t)
  const onMouse = id === 0 || id === 2 || id === 3 || id === 7
  const lean = (rest ? 0.413 : id === 0 ? -0.047 : id === 2 ? 0.155 : id === 7 ? -0.071 : 0.215) + breath
  const angle = Math.atan2(screen[0], screen[1])
  chest.rotation.set(lean, angle * 0.382 + 0.019 * glance, rest ? -0.071 : Math.sin(t * 0.34) * 0.026)
  head.rotation.set(
    0.105 - lean + (id === 4 ? 0.14 * lookDown : 0.031 * glance),
    angle * 0.618 + 0.042 * glance,
    rest ? -0.107 : 0.026 * Math.cos(t * 0.58),
  )
  const { x: sx, z: sz } = origin.scale
  const readKeys = id === 4 && lookDown > 0.886
  const target = readKeys ? keys : screen
  rig.fixation = fixation.set(
    (target[0] + 0.067 * glance) / sx,
    (readKeys ? 0.761 : 1.051 + 0.021 * Math.cos(t * 0.77)) / height,
    target[1] / sz,
  )
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1
    if (i && rest) {
      // Left palm supports the cheek, with the elbow over the desk.
      arms[i](
        rig,
        false,
        0.13 / sx,
        1.016 / height,
        0.28 / sz,
        -3.117,
        0.064,
        false,
        0.153,
        0.26,
        0.783 / height,
      )
    } else if (!i && onMouse) {
      const q = 0.004 * Math.sin(t * 1.576)
      // The long fingers on the larger rig need 5 mm more room over the mouse shell.
      const palm = index === 1 ? 0.811 : 0.8063
      arms[i](
        rig,
        false,
        (-mouse[0] + 0.007 + q) / sx,
        (palm + breath * 0.087) / height,
        (mouse[1] - 0.084) / sz,
        -1.471,
        0.019,
        false,
        1.29,
        0.26,
        (actorElbow + 0.003) / height,
      )
    } else if (i && id === 7) {
      arms[i](rig, true, 0.134, 0.619 / height, 0.168, -1.476, 0.365)
    } else {
      const d = 0.003 * (1 + Math.cos(11.16 * t + 2.719 * i))
      const reach = keys[1] - 0.132 + 0.006 * Math.sin(t * 2.07 + 1.293 * i)
      arms[i](
        rig,
        false,
        (0.087 + s * keys[0] + 0.01 * Math.sin(t + i)) / sx,
        (0.81 + (short ? -0.0015 : 0) + d) / height,
        reach / sz,
        -1.43,
        0.234,
        false,
        1.29,
        0.26,
        actorElbow / height,
      )
    }
  }
}

export function seatedActor(fabric, index, band = 0, touch = false) {
  const first = fabric.count()
  const actor = { ...dress(fabric, index + 12 * band), index, first, last: fabric.count() }
  const { rig, height } = actor
  woodwind(fabric, rig.origin, index, band)
  actor.withInstrument = fabric.count()
  if (!band && index === 1) baton(fabric, rig)
  if (band && index === 3) {
    homework(fabric, actor, true)
    bookGrip(fabric, actor, touch)
    actor.book = true
  }
  if (band && index < 3) counterProp(fabric, rig, index)
  if (!band && index < 6) actor.tool = studioTool(fabric, actor)
  actor.withProp = fabric.count()
  if (!band && index >= 3 && index <= 5) homework(fabric, actor)
  if (band && index < 10) actor.art = easelTool(fabric, actor)
  actor.withStudy = fabric.count()
  if (band && index === 0) {
    goggles(fabric, rig)
    benchHands(fabric, actor, touch)
    actor.withGoggles = fabric.count()
  }
  if (band && (index === 0 || index === 4)) {
    actor.apron = fabric.count()
    uniform(fabric, rig, index, true)
    goggles(fabric, rig, true)
    benchHands(fabric, actor, touch, true)
    actor.gloves = fabric.count()
  }
  const arms = rig.sides.map(reach)
  const fixation = new Vector3()
  let current
  actor.pose = ({ seat, floor, activity, table }, time, instrument) => {
    // These are points on the actual props in the visitor's local
    // frame. The brush moves independently of the upper body.
    rig.fixation = null
    if (seat.board) rig.fixation = actor.art.position
    else if (activity === 'type') rig.fixation = fixation.set(-0.026, 0.736, 0.401)
    else if (activity === 'page') rig.fixation = fixation.set(0.037 * Math.sin(time * 1.19), 0.827, 0.312)
    else if (activity === 'phone') rig.fixation = fixation.set(0, 0.787, 0.337)
    else if (seat.lesson === 'screen') rig.fixation = fixation.set(0, 0.836, 0.573)
    else if (seat.lesson === 'notes') rig.fixation = fixation.set(-0.033, 0.718, 0.423)
    if (band && index < 2) rig.crown.scale.setScalar(seat.activity ? 0.781 : 1)
    if (activity === 'read' || activity === 'browse') {
      current = null
      atShelf(actor, seat, time, arms, activity === 'browse')
      return
    }
    if (seat.style === 'chemistry') {
      current = null
      leanOverBench(actor, seat, time, arms, fixation)
      return
    }
    if (seat.style === 'bench') {
      current = null
      inspectBench(actor, seat, time, arms, fixation)
      return
    }
    if (activity === 'photograph') {
      current = null
      photograph(actor, seat, time, arms, fixation)
      return
    }
    if (activity === 'pose') {
      current = null
      stand(actor, seat, time, 0.067)
      const breath = Math.sin(time * 1.82)
      rig.chest.rotation.set(0.033 + 0.006 * breath, -0.092, 0.009)
      rig.head.rotation.set(0.037 + 0.013 * breath, 0.041 + 0.023 * Math.sin(time * 0.98), -0.034)
      rig.fixation = fixation.set(0, 1.496 / height, 2.61)
      holdBook(actor, arms)
      return
    }
    if (activity === 'explain') {
      current = null
      if (seat.room === 'a3-japanese') describe(actor, seat, time, arms, fixation)
      else explain(actor, seat, time, arms, fixation)
      return
    }
    if (activity === 'conduct') {
      current = null
      lead(actor, seat, time, arms)
      return
    }
    if (seat.activity) {
      current = null
      atCounter(actor, seat, time, arms)
      return
    }
    if (seat.board && seat.y === floor) {
      current = null
      stand(actor, seat, time, 0.084 + 0.017 * Math.cos(time))
    } else if (current !== seat) {
      sit(actor, seat, floor)
      current = seat
    }
    const reading = activity === 'study'
    const lap = activity === 'listen'
    const t = time * (0.93 + index * 0.017) + index * 4.817 + band * 1.883
    if (activity === 'paint' || activity === 'throw') return atStudio(actor, activity, arms, t)
    if (seat.board) return atEasel(actor, seat, arms, t)
    if (instrument) return playStrings(actor, arms, time, instrument)
    const breath = Math.sin(t * 1.61) * 0.008
    const glance = MathUtils.smoothstep(Math.sin(t * 0.753), 0.23, 0.96) * Math.sin(t * 0.46)
    // Turn the shoulders first when watching from a side seat, so
    // the head needs only a comfortable fraction of the viewing angle.
    const watching = seat.watch != null
    const twist = watching ? MathUtils.clamp(seat.watch, -1.242, 1.242) : 0
    const listen =
      seat.lesson === 'screen' ? 0.274 : watching ? -0.064 : lap ? -0.032 : reading ? 0.483 : 0.074
    const lean =
      (watching ? (index % 3 === 0 ? 0.26 : -0.102) : lap ? 0.048 : reading ? 0.163 : 0.138) +
      breath +
      0.029 * Math.cos(index * 2.38)
    rig.chest.rotation.set(
      lean,
      0.421 * twist + (reading ? 0.046 : 0.135) * Math.sin(index * 1.38) + glance * 0.053,
      0.026 * Math.sin(index * 2.513) + breath * 0.43,
    )
    rig.head.rotation.set(
      listen - lean + 0.036 * Math.sin(t * 1.08),
      0.579 * twist + glance * (lap ? 0.11 : 0.26) + 0.119 * Math.sin(index * 4.21),
      0.028 * Math.sin(t * 0.55),
    )
    const blink = Math.abs((t % 4.71) - 2.33)
    rig.eyes.scale.y = 0.09 + 0.91 * MathUtils.smoothstep(blink, 0.018, 0.094)
    if (seat.workstation) return atDisplay(actor, seat.workstation, arms, t, breath, glance, fixation)
    if (seat.worksheet) {
      // The right hand rests on a 10 mm pad. Leave the strip to the
      // left clear, with the calculator just outboard of the other hand.
      const y = actor.short ? 0.0487 : 0.0762
      for (let i = 0; i < 2; i++) {
        const drift = 0.005 * Math.sin(t * 1.124 + i)
        arms[i](
          rig,
          false,
          i ? 0.112 : 0.118,
          (0.751 + 0.01 * i) / height + y,
          0.312 + drift,
          actor.short ? -1.43 : -1.221,
          0.107,
        )
      }
      return
    }
    if (seat.style === 'math' && seat.lesson)
      return trigonometry(actor, seat, arms, fixation, t, breath, glance)
    if (seat.lesson) {
      const typing = seat.lesson === 'screen'
      const front = seat.look != null
      const down = MathUtils.smoothstep(Math.sin(0.71 * t), 0.532, 0.991)
      if (front) {
        const watch = seat.look
        const rest = seat.lesson === 'thinking'
        const slope = rest ? 0.23 : index % 2 ? -0.047 : 0.083
        rig.chest.rotation.set(slope + breath, 0.154 * watch, 0.019 * glance)
        rig.head.rotation.set(
          -slope - 0.048 + down * 0.248,
          0.467 * watch + 0.146 * glance,
          0.033 * Math.sin(t),
        )
        rig.fixation = fixation.set(4 * Math.sin(watch), 1.57 / height - down * 0.986, 4 * Math.cos(watch))
        if (rest) {
          for (let i = 0; i < 2; i++)
            arms[i](
              rig,
              false,
              0.058,
              (0.962 + 0.005 * glance) / height,
              0.351,
              -2.914,
              0.862,
              false,
              0.236,
            )
          return
        }
      }
      for (let i = 0; i < 2; i++) {
        const variation = Math.sin(3.15 * i + index * 2.143)
        if (typing) {
          const stroke = 0.004 * (1 + Math.cos(18.89 * t + 3.2 * i))
          arms[i](
            rig,
            false,
            0.101 + 0.014 * Math.sin(1.78 * t + i),
            (0.779 + 0.05 * (height - 1) + stroke) / height,
            0.352 + 0.016 * Math.sin(3.207 * t + 3 * i),
            -1.424,
            0.19,
          )
        } else if (front && i === (index % 2 === 0 ? 1 : 0) && index % 3 !== 0) {
          arms[i](rig, true, 0.138, 0.627 / height, 0.147, -1.487, 0.441)
        } else {
          arms[i](
            rig,
            false,
            0.091 + 0.011 * variation,
            0.043 + 0.7163 / height,
            0.316 + 0.011 * variation,
            -1.475,
            0.29,
          )
        }
      }
      return
    }
    if (activity === 'graph') {
      // Partners sit to either side of the screen. Turn each head
      // toward the graph, with occasional glances down to the keys.
      const face = Math.atan2(Math.sin(seat.screen), Math.cos(seat.screen))
      const glanceDown = MathUtils.smoothstep(Math.cos(0.911 * t), 0.61, 0.97)
      rig.chest.rotation.set(0.146 + breath, 0.32 * face, 0.018 * glance)
      rig.head.rotation.set(0.207 + 0.294 * glanceDown, 0.69 * face + 0.086 * glance, 0.019 * glance)
      for (const [i, { s }] of rig.sides.entries()) {
        const near = s * face > 0
        const tap = near ? 0.0064 * Math.cos(t * 6.739) : 0
        arms[i](
          rig,
          false,
          near ? 0.186 : 0.135,
          (near ? 0.84498 + 0.065 * (height - 1) + tap : 0.841 + 0.064 * (height - 1)) / height,
          near ? 0.377 : 0.306,
          -1.377,
          near ? 0.028 : 0.391,
        )
      }
      return
    }
    if (activity === 'phone') {
      rig.chest.rotation.set(0.141 + breath, 0.023 * glance, -0.016)
      rig.head.rotation.set(0.681 + 0.025 * glance, 0.022 * Math.sin(t), -0.036)
      for (const [i, side] of rig.sides.entries()) {
        const tap = 0.0011 * Math.sin(2.747 * t + i * 4.2)
        arms[i](rig, true, 0.0958, (0.8043 + tap) / height, 0.2552, -1.326, 0.217, false, 0.382, 0.094)
        side.grip.rotation.z = -side.s * 0.818
      }
      return
    }
    if (activity === 'listen' && seat.room === 'lift3') {
      rig.chest.rotation.set(0.165 + breath, 0.296, 0.087)
      rig.head.rotation.set(0.411 + 0.092 * glance, 0.538 + glance * 0.146, 0.082)
    }
    if (activity === 'type' || activity === 'page') return atSofa(actor, activity, t, arms)
    if (seat.room === 'union' && Math.abs(seat.a) === Math.PI / 2) {
      // The end cushion has an armrest on the sitter’s left. Drop
      // the elbow over the padding and turn towards the opposite wall.
      const lean = -0.161 + breath
      rig.chest.rotation.set(lean, 0.316 * twist, 0.094)
      rig.head.rotation.set(0.068 - 0.019 * glance, 0.696 * twist + 0.081 * glance, -0.065)
      arms[0](rig, true, 0.345, 0.758 / height, 0.22, -1.382, 0.073)
      arms[1](rig, true, 0.184, (0.742 + 0.018 * glance) / height, 0.232, -1.122, 0.497)
      return
    }
    for (let i = 0; i < 2; i++) {
      const shift = Math.sin(index * 2.113 + i * 1.836)
      if (musician(seat) && actor.withInstrument > actor.last) {
        const key = i === 0 ? 0.651 : 0.826
        arms[i](rig, true, 0.095, key + 0.015, 0.397 - 0.176 * key - 0.059, -1.426, 0.932)
        rig.sides[i].grip.rotation.z = -rig.sides[i].s * 0.361
      } else if (lap) {
        const folded = index % 3 !== 0
        const x = folded ? 0.079 : 0.119 + 0.022 * shift
        const y = (seat.y - floor + 0.196 + (folded ? 0.046 * i : 0.013)) / height
        arms[i](rig, true, x, y, 0.154 + 0.019 * shift, -1.438, folded ? 0.596 : 0.172)
      } else if (activity === 'talk' && (index + i * 2) % 4 === 0) {
        arms[i](rig, true, 0.151, 0.667 / height, 0.086, -1.412, 0.424)
      } else {
        const wave =
          activity === 'talk' && index % 3 === 1 && !i
            ? MathUtils.smoothstep(Math.sin(t * 1.11), 0.38, 1)
            : 0
        const y = (table[i] - floor + wave * 0.111) / height + (actor.short ? 0.055 : 0.085)
        const x = 0.136 + 0.027 * shift
        const z = (reading || seat.room === 'cafe' ? 0.287 : 0.321) + shift * 0.024 - wave * 0.045
        arms[i](
          rig,
          false,
          x,
          y,
          z,
          (actor.short ? -1.43 : -1.221) - wave * 0.527,
          (reading ? 0.098 : 0.336) + shift * 0.108,
        )
      }
    }
  }
  return actor
}
