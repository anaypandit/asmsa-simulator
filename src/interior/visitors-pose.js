import { Euler, MathUtils, Quaternion, Vector3 } from 'three'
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
]

function dress(fabric, index) {
  const [skin, hair, cut, Jacket, Pants, short, height, detail] = outfits[index]
  const colors = { Skin: choices.Skin[skin], Hair: choices.Hair[hair], Jacket, Pants, short }
  // The back of a trouser leg becomes its underside at a right angle.
  // Flatten it against the front rim of a chair, particularly for shorter
  // figures whose thighs slope more steeply down towards the knee.
  const rig = person(
    {
      ...fabric,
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
  if (detail === 'stripe') {
    fabric.loft(
      rig.chest,
      '#d4cdbc',
      [
        [1.267, 0.189, -0.13, 0.123],
        [1.298, 0.191, -0.13, 0.123],
      ],
      { n: 12, power: 0.8 },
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
  for (const { s, wrist, grip, elbow } of rig.sides) {
    const x = wrist.station.x
    if (short) fabric.oval(elbow, colors.Skin, elbow.station.x, 1.122, -0.026, 0.046, 0.048, 0.046, 0.93)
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
      )
    }
  }
  return { rig, height, short, cap: detail === 'cap' }
}

// The feet sit flat on the floor with a slight stagger. Solve each knee
// from the seat height and the lengths of the existing walking skeleton.
function sit(actor, seat, floor) {
  const { rig, height, index } = actor
  const { origin, hips } = rig
  const narrow = seat.style === 'folding'
  origin.scale.set((narrow ? 0.839 : 0.938) + (index % 3) * 0.021, height, 0.934 + (index % 4) * 0.017)
  origin.position.set(seat.x, floor, seat.z)
  origin.rotation.y = seat.a
  // Ease the shoulders down and tuck the chin slightly in a seated pose.
  rig.head.position.y = rig.head.station.y - rig.chest.station.y - 0.026
  rig.head.scale.set(1.046, 1.021, 1.025)
  hips.position.set(0, (seat.y - floor) / height + 0.111, -0.023)
  const down = hips.position.y - sole
  for (const { s, leg, knee, foot, arm } of rig.sides) {
    arm.position.set(s * 0.19, arm.station.y - rig.chest.station.y - 0.016, 0.014)
    // Music stands have a tripod directly in front of each chair.
    const forward = (seat.room === 'rehearsal' ? 0.292 : 0.416) + 0.031 * s * Math.cos(3.412 * index + 0.34)
    const cosine = (down * down + forward * forward - thigh * thigh - shin * shin) / (2 * thigh * shin)
    const angle = Math.acos(MathUtils.clamp(cosine, -1, 1))
    const upper =
      -Math.atan2(forward, down) - Math.atan2(shin * Math.sin(angle), thigh + shin * Math.cos(angle))
    leg.rotation.set(upper, s * (0.051 + 0.041 * (index % 3)), 0, 'YXZ')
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
  return (rig, lap, x, y, z, pitch, yaw) => {
    const { chest, hips } = rig
    start.copy(arm.position).applyQuaternion(chest.quaternion).add(hips.position)
    axis.set(s * x, y, z).sub(start)
    const d = MathUtils.clamp(axis.length(), Math.abs(a - b) + 0.001, a + b - 0.001)
    axis.normalize()
    const along = (a * a - b * b + d * d) / (2 * d)
    pole.set(s * (lap ? 0.26 : 0.255), -1, lap ? -0.736 : -0.94)
    pole.addScaledVector(axis, -pole.dot(axis)).normalize()
    bend
      .copy(axis)
      .multiplyScalar(along)
      .addScaledVector(pole, Math.sqrt(Math.max(0, a * a - along * along)))
    axis.multiplyScalar(d).sub(bend)
    q.setFromUnitVectors(upper, bend.normalize())
    p.setFromUnitVectors(forearm, axis.normalize())
    arm.quaternion.copy(chest.quaternion).invert().multiply(q)
    elbow.quaternion.copy(q).invert().multiply(p)
    wrist.quaternion.copy(p).invert()
    q.setFromEuler(turn.set(pitch, -s * 1.29, 0))
    q.premultiply(p.setFromAxisAngle(up, -s * yaw))
    wrist.quaternion.multiply(q)
    grip.rotation.z = -s * 0.086
  }
}

export function seatedActor(fabric, index) {
  const first = fabric.count()
  const actor = { ...dress(fabric, index), index, first, last: fabric.count() }
  const { rig, height } = actor
  const arms = rig.sides.map(reach)
  let current
  actor.pose = ({ seat, floor, activity, table }, time) => {
    if (current !== seat) {
      sit(actor, seat, floor)
      current = seat
    }
    const reading = activity === 'study'
    const lap = activity === 'listen'
    const t = time * (0.93 + index * 0.017) + index * 4.817
    const breath = Math.sin(t * 1.61) * 0.008
    const glance = MathUtils.smoothstep(Math.sin(t * 0.753), 0.23, 0.96) * Math.sin(t * 0.46)
    const listen = lap ? -0.032 : reading ? 0.483 : 0.074
    const lean = (lap ? 0.048 : reading ? 0.163 : 0.138) + breath + 0.029 * Math.cos(index * 2.38)
    rig.chest.rotation.set(
      lean,
      (reading ? 0.046 : 0.135) * Math.sin(index * 1.38) + glance * 0.053,
      0.026 * Math.sin(index * 2.513) + breath * 0.43,
    )
    rig.head.rotation.set(
      listen - lean + 0.036 * Math.sin(t * 1.08),
      glance * (lap ? 0.11 : 0.26) + 0.119 * Math.sin(index * 4.21),
      0.028 * Math.sin(t * 0.55),
    )
    const blink = Math.abs((t % 4.71) - 2.33)
    rig.eyes.scale.y = 0.09 + 0.91 * MathUtils.smoothstep(blink, 0.018, 0.094)
    for (let i = 0; i < 2; i++) {
      const shift = Math.sin(index * 2.113 + i * 1.836)
      if (lap) {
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
