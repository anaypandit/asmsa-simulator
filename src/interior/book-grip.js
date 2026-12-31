import { Color, Quaternion, Vector3 } from 'three'
// The left hand braces the spine. The right palm supports the lower
// corner. Both wrists turn through a quarter turn so the thumbs can
// curl round to the back and the fingers rest across the cover.
const wrists = [
  { x: 0.158, y: 1.045, z: 0.181, tilt: -0.174 },
  { x: 0.166, y: 1.167, z: 0.176, tilt: 0.314 },
]

// Place the knuckle joint at the front of the book. The wrist is
// farther back, so the palm rounds the edge instead of hyperextending.
for (const [i, wrist] of wrists.entries()) {
  const angle = (i ? 1 : -1) * Math.asin((0.231 - wrist.z) / 0.087)
  wrist.roll = new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), angle)
  wrist.back = wrist.roll.clone().invert()
}

export function holdBook({ rig, height }, arms) {
  for (const [i, { x, y, z, tilt }] of wrists.entries()) {
    arms[i](rig, true, x, y / height, z, -Math.PI / 2 - tilt, Math.PI / 2, false, 0, i ? 0.668 : 0.578)
    rig.sides[i].wrist.quaternion.multiply(wrists[i].roll)
    rig.sides[i].grip.rotation.z = 0
  }
}

export function bookGrip({ loft, pipe }, { rig, skin }, touch) {
  const nail = { color: new Color(skin.color).lerp(new Color('#e8b3a1'), 0.117), finish: 1 }
  for (const [i, { s, grip, wrist }] of rig.sides.entries()) {
    // Bind in millimetres from the wrist, along the hand, across it
    // toward the thumb, then out from the cover. Taper the back of the
    // hand at the heel of the palm and curve the row of knuckles.
    const point = new Vector3()
    function align(v) {
      point.copy(v).sub(wrist.station).applyQuaternion(wrists[i].back).add(wrist.station)
      v.x = point.x
      v.y = point.y
      v.z = point.z
    }
    const x = (z) => wrist.station.x + s * (z / 1000 - wrists[i].z)
    const section = ([d, low, high, back, front, tone]) => [
      wrist.station.y - d / 1000,
      (high - low) / 2000,
      wrist.station.z + back / 1000,
      wrist.station.z + front / 1000,
      x((high + low) / 2),
      tone,
    ]
    const baseDepth = wrists[i].z * 1000
    loft(
      wrist,
      skin,
      [
        [86, 222, 235, -17, 23, 0.89],
        [80, 221, 237, -30, 32, 0.981],
        [74, 217.8, 239, -36, 34, 1.03],
        [68, 217.3, 242, -39, 36, 1.02],
        [56, 216.1, 244, -38, 39, 0.987],
        [43, 215.68, 245, -38, 39, 1.02],
        [33, 206, 244, -35, 37, 1.04],
        [23, 188, 236, -34, 36, 0.97],
        [10, baseDepth - 12, 221, -30, 33, 0.97],
        [0, baseDepth - 21, baseDepth + 25, -27, 28, 0.85],
        [-16, baseDepth - 24, baseDepth + 14, -21, 25, 0.6],
      ].map(section),
      {
        n: touch ? 12 : 14,
        power: 0.831,
        bend(v) {
          const t = (0.859 - v.y) * 1000,
            w = (v.z + 0.009) * 1000
          if (t > 66) v.y += (Math.max(-0.001, 0.000012 * w * w - 0.00011 * w) * (t - 66)) / 24
          if (t > 30 && t < 88 && s * v.x > 0.27) {
            const tendon = Math.cos(((w - 9) * Math.PI) / 9)
            v.x += s * 0.0015 * tendon
            v.shade *= 1 + 0.089 * tendon
          }
          align(v)
        },
      },
    )
    // The pads touch the raised ink. Small changes in angle and length
    // distinguish the two grips and let the outer fingers relax.
    for (let j = 0; j < 4; j++) {
      const base = [65, 72, 75, 71][j]
      const length = [57, 69, 77, 70][j] + (i ? 1 : -1)
      const joint = [-28.5, -9.9, 9.3, 27.5][j]
      const spread = (i ? [-4.7, -5.5, -2.3, 3.8] : [-8.7, -3.8, -0.7, 8.1])[j]
      const size = [0.862, 0.978, 1.054, 0.997][j]
      const middle = [0.4, 0.45, 0.46, 0.5][j]
      const row = (f, lower, upper, r, tone) => {
        const c = joint + spread * f + (i ? -2.75 : 1.8) * Math.sin(f * Math.PI)
        return section([
          base + length * f,
          lower,
          lower + (upper - lower) * size,
          c - size * r,
          c + size * r,
          tone,
        ])
      }
      const pad = (i ? 216.14 : 216.28) + (i ? [1, 0.1, 0, 0.25] : [0.1, 0, 0.84, 1.1])[j]
      const profile = [
        row(1, pad + 3, pad + 7, 1.6, 0.84),
        row(0.975, pad + 1, pad + 10, 4.5, 0.91),
        row(0.93, pad, pad + 12.3, 6.8, 0.97),
        row(0.821, pad + 0.3, pad + 13.65, 7.3, 1.01),
        row(0.709, pad + 1, pad + 15.5, 7.6, 1),
        row(middle + 0.084, pad + 1.4, pad + 18.26, 8.51, 0.83),
        row(middle, pad + 2, pad + 20.4, 8.97, 0.983),
        row(middle - 0.06, pad + 1.9, pad + 19, 8.89, 0.948),
        row(0.139, pad + 0.6, pad + 22.3, 9.6, 0.93),
        row(0.026, pad + 0.46, pad + 25, 10.46, 1.114),
        row(-0.198, pad + 0.6, pad + 21.3, 10.5, 0.86),
      ]
      loft(grip, skin, touch ? profile.filter((_, k) => k !== 1 && k !== 4) : profile, {
        n: 8,
        power: 0.91,
        bend: align,
      })
      const plate = (f, h, r, tone) => row(f, pad + 6 * size, pad + 6 * size + h - 6, r, tone)
      loft(
        grip,
        nail,
        [
          plate(0.961, 11.78, 2.52, 1.14),
          plate(0.925, 13.26, 4.27, 1.09),
          plate(0.849, 14.68, 4.49, 0.943),
          plate(0.805, 14.779, 3.15, 0.812),
          plate(0.793, 14.452, 1.58, 0.683),
        ],
        { n: touch ? 4 : 8, power: 0.822, bend: align },
      )
    }

    const theta = wrists[i].tilt,
      dx = Math.cos(theta),
      dy = Math.sin(theta)
    const thumb = [
      [148, 15, 204, 1.03],
      [145, 25, 193, 0.96],
      [141, 32, 177, 0.83],
      [136, 38, 162, 0.72],
      [128, 43, 149, 0.634],
      [114, 46, 143, 0.57],
      [101, 47, 143, 0.45],
      [96, 47, 145, 0.27],
    ].map(([u, v, z, r]) => {
      const delta = wrists[i].x * 1000 - u
      point.set(x(z), 0.859 - (delta * dx + v * dy) / 1000, -0.009 + (v * dx - delta * dy) / 1000)
      align(point)
      return [...point.toArray(), r]
    })
    pipe(wrist, skin, thumb, 0.0165, 0.017, 0.967, touch ? 6 : 8)
  }
}
