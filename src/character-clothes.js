import { MathUtils } from 'three'
import { hipWidth, pelvis, thigh, sole } from './stride.js'
import { seatedSleeve } from './character-sleeve.js'
import { hinge } from './character-rig.js'

const trim = '#293440',
  thread = '#d7d6c7',
  ivory = '#f2ead8'

// Fold the sleeves around the actual elbow line. The cuffs sit above the
// wrist so the hands can swing independently during a run.
function sleeve(
  { loft, pipe, oval, compact, handQueue },
  chest,
  { s, arm, elbow, wrist, grip },
  { Jacket, Skin, short },
) {
  const skin = (x, y) => {
    if (short && y < 0.912) return [elbow, wrist, MathUtils.smoothstep(0.912 - y, 0, 0.058)]
    if (y > 1.31) return [arm, chest, MathUtils.smoothstep(0.213 - s * x, 0, 0.1)]
    return [arm, elbow, MathUtils.smoothstep(1.122 - y, -0.064, 0.064)]
  }
  const levels = [
    [0.875, 0.043, -0.055, 0.031, s * 0.232, 0.69],
    [0.913, 0.053, -0.065, 0.043, s * 0.232, 0.72],
    [0.923, 0.061, -0.079, 0.048, s * 0.232],
    [0.94, 0.059, -0.072, 0.048, s * 0.231, 0.87],
    [0.976, 0.065, -0.088, 0.049, s * 0.231],
    [1.066, 0.068, -0.096, 0.046, s * 0.226],
    [1.099, 0.063, -0.092, 0.038, s * 0.223, 0.82],
    [1.122, 0.067, -0.096, 0.038, s * 0.222],
    [1.164, 0.062, -0.09, 0.044, s * 0.22, 0.87],
    [1.185, 0.068, -0.089, 0.05, s * 0.22],
    [1.318, 0.075, -0.089, 0.07, s * 0.212],
    [1.382, 0.076, -0.087, 0.076, s * 0.207],
    [1.434, 0.065, -0.076, 0.068, s * 0.196],
    [1.455, 0.047, -0.054, 0.045, s * 0.18],
    [1.465, 0.018, -0.032, 0.02, s * 0.17],
  ]
  const light = short ? [10, 11, 12, 14] : [0, 2, 5, 7, 10, 12, 14]
  if (short) {
    const armSkin = [
      [0.854, 0.023, -0.041, 0.019, 0.23 * s, 0.92],
      [1.036, 0.049, -0.081, 0.024, 0.225 * s],
      [1.119, 0.046, -0.08, 0.021, 0.222 * s],
      [1.173, 0.052, -0.081, 0.031, 0.221 * s],
      [1.292, 0.059, -0.084, 0.046, 0.217 * s, 0.8],
      [1.355, 0.056, -0.076, 0.048, 0.21 * s, 0.65],
    ]
    if (!compact) {
      armSkin.splice(
        1,
        0,
        [0.872, 0.027, -0.042, 0.02, 0.23 * s],
        [0.905, 0.032, -0.051, 0.019, 0.229 * s],
        [0.945, 0.035, -0.061, 0.022, 0.228 * s],
        [1.006, 0.046, -0.076, 0.029, 0.226 * s],
      )
      armSkin.splice(
        6,
        0,
        [1.07, 0.049, -0.085, 0.024, 0.224 * s],
        [1.094, 0.048, -0.084, 0.022, 0.223 * s],
      )
      armSkin.splice(
        9,
        0,
        [1.142, 0.046, -0.081, 0.025, 0.222 * s],
        [1.154, 0.048, -0.081, 0.027, 0.221 * s],
      )
      armSkin.splice(
        12,
        0,
        [1.2, 0.054, -0.082, 0.037, 0.22 * s],
        [1.246, 0.053, -0.081, 0.036, 0.218 * s, 0.94],
      )
    }
    loft(skin, Skin, armSkin)
    if (compact && handQueue) oval(elbow, Skin, 0.222 * s, 1.122, -0.026, 0.046, 0.048, 0.046, 0.93)
    levels[10] = [1.249, 0.068, -0.091, 0.068, 0.217 * s, 0.86]
  }
  loft(
    skin,
    Jacket,
    compact ? levels.filter((v, i) => light.includes(i)) : short ? levels.slice(10) : levels,
    {
      bend(v, a, i) {
        if (!compact && i > 1 && i < 11) {
          v.y += 0.009 * Math.cos(a + i * 0.7) + 0.006 * Math.sin(2 * a + i * 0.83)
          const fold = Math.cos(a * 4 + i) + 0.51 * Math.sin(a * 3 - i * 1.3)
          v.z += 0.0032 * fold
          v.x += 0.0029 * Math.cos(a * 4 - i)
          v.shade += 0.071 * fold
        }
        if (s * v.x < 0.186) v.shade *= 0.62
      },
    },
  )
  // Visitors can draw a different grip for a specific activity.
  // Group the relaxed hands at the end of the figure in that case.
  if (handQueue) handQueue.push(drawHand)
  else drawHand()

  function drawHand() {
    const hand = hinge(elbow, wrist, 0.859, 0.029)
    const palm = 0.23 * s
    loft(
      hand,
      Skin,
      [
        [0.758, 0.017, -0.018, 0.012, palm, 0.66],
        [0.769, 0.022, -0.046, 0.028, palm, 0.96],
        [0.801, 0.027, -0.049, 0.034, palm],
        [0.855, 0.026, -0.043, 0.021, palm, 0.96],
        [0.886, 0.021, -0.034, 0.01, palm, 0.79],
      ],
      { n: compact ? 6 : 12 },
    )
    const curl = hinge(wrist, grip, 0.772, 0.015)
    if (compact) {
      // Seated visitors provide four articulated fingers after this
      // palm. Keep the simplified finger pad only for distant walkers.
      if (!handQueue)
        loft(
          curl,
          Skin,
          [
            [0.709, 0.01, -0.032, 0.016, palm - 0.022 * s, 0.8],
            [0.727, 0.016, -0.038, 0.021, palm - 0.008 * s],
            [0.763, 0.02, -0.042, 0.022, palm],
            [0.778, 0.019, -0.04, 0.022, palm],
          ],
          { n: 6 },
        )
      pipe(
        wrist,
        Skin,
        [
          [palm - 0.01 * s, 0.826, 0.018],
          [palm - 0.02 * s, 0.784, 0.036, 0.69],
          [palm - 0.022 * s, 0.764, 0.032, 0.36],
        ],
        0.016,
      )
      return
    }
    for (let i = 0; i < 4; i++) {
      const z = -0.036 + i * 0.018
      const length = [0.054, 0.069, 0.076, 0.068][i]
      pipe(
        curl,
        Skin,
        [
          [palm, 0.784, z, 1.08],
          [palm + 0.004 * s, 0.758, z],
          [palm - 0.003 * s, 0.778 - length * 0.65, z - 0.002, 0.98],
          [palm - 0.016 * s, 0.778 - length, z - 0.003, 0.72],
          [palm - 0.02 * s, 0.776 - length, z - 0.003, 0.25],
        ],
        0.012,
        0.009,
        0.89 + i * 0.03,
      )
    }
    pipe(
      wrist,
      Skin,
      [
        [palm - 0.007 * s, 0.836, 0.016],
        [palm - 0.016 * s, 0.809, 0.032],
        [palm - 0.018 * s, 0.781, 0.043, 0.69],
        [palm - 0.024 * s, 0.768, 0.043, 0.32],
      ],
      0.018,
      0.015,
    )
    // Soft contrast at the double-stitched wrist seam.
    oval(elbow, Jacket, 0.232 * s, 0.877, -0.012, 0.045, 0.006, 0.046, 0.84)
  }
}

function sneaker({ loft, pipe, compact }, { s, foot, knee }, { Jacket }) {
  const x = hipWidth * s
  const low = hinge(knee, foot, sole + 0.034, 0.036)
  loft(
    low,
    thread,
    [
      [0.063, 0.04, -0.053, 0.05, x, 0.54],
      [0.119, 0.039, -0.044, 0.042, x],
      [0.18, 0.044, -0.053, 0.041, x, 0.59],
    ],
    { n: compact ? 6 : 14 },
  )
  // Set the rubber tread flush with the heel and toe points of the
  // gait solver. The midsole curves up around the front of the shoe.
  if (!compact) {
    for (const [b, f, w] of [
      [-0.099, -0.063, 0.047],
      [-0.059, -0.014, 0.049],
      [-0.009, 0.027, 0.042],
      [0.034, 0.068, 0.053],
      [0.072, 0.106, 0.057],
      [0.11, 0.149, 0.059],
      [0.153, 0.193, 0.049],
    ]) {
      loft(
        foot,
        trim,
        [
          [0, w, b, f, x],
          [0.011, w + 0.001, b - 0.002, f + 0.002, x],
        ],
        { n: 12, power: 0.53 },
      )
    }
  }
  loft(
    foot,
    ivory,
    [
      [compact ? 0 : 0.006, 0.059, -0.099, 0.193, x, 0.53],
      [0.009, 0.061, -0.102, 0.2, x, 0.7],
      [0.013, 0.062, -0.103, 0.205, x],
      [0.036, 0.061, -0.102, 0.204, x, 0.93],
      [0.039, 0.057, -0.099, 0.195, x, 0.64],
    ],
    {
      n: compact ? 8 : 24,
      power: 0.58,
      bend(v) {
        v.y += 0.016 * MathUtils.smoothstep(v.z, 0.193, 0.204)
        v.x = x + (v.x - x) * (0.87 + 0.127 * MathUtils.smoothstep(v.z, 0.04, 0.12))
      },
    },
  )
  loft(
    foot,
    '#475463',
    [
      [0.033, 0.056, -0.097, 0.191, x, 0.8],
      [0.054, 0.058, -0.097, 0.193, x],
      [0.074, 0.055, -0.092, 0.164, x],
      [0.09, 0.054, -0.085, 0.112, x],
      [0.128, 0.046, -0.076, 0.062, x, 0.69],
    ],
    { n: compact ? 8 : 18, power: 0.72 },
  )
  if (compact) {
    pipe(
      foot,
      thread,
      [
        [x - 0.032, 0.086, 0.104],
        [x, 0.102, 0.093],
        [x + 0.032, 0.086, 0.104],
      ],
      0.006,
    )
    return
  }
  loft(
    foot,
    Jacket,
    [
      [0.038, 0.048, -0.103, -0.041, x, 0.74],
      [0.082, 0.054, -0.094, 0.012, x],
      [0.119, 0.047, -0.085, 0.029, x],
    ],
    { n: 12, power: 0.57 },
  )
  pipe(
    foot,
    thread,
    [
      [x - 0.017, 0.101, -0.09],
      [x, 0.124, -0.085],
      [x + 0.017, 0.101, -0.09],
    ],
    0.004,
  )
  pipe(
    foot,
    '#83929c',
    [
      [x + s * 0.053, 0.05, -0.046],
      [x + s * 0.056, 0.07, 0.013],
      [x + s * 0.056, 0.05, 0.097],
    ],
    0.0075,
    0.006,
  )
  for (let i = 0; i < 5; i++) {
    const z = 0.063 + i * 0.017,
      y = 0.127 - i * 0.0103
    pipe(
      foot,
      thread,
      [
        [x - 0.03, y - 0.005, z - 0.006],
        [x, y + 0.004, z],
        [x + 0.03, y - 0.009, z + 0.006],
      ],
      0.0026,
    )
  }
}

function jeans(fabric, hips, side, { Pants }) {
  const { loft, pipe, compact } = fabric
  const { leg, knee, s } = side
  const line = pelvis - thigh
  const bendKnee = hinge(leg, knee, line, 0.083)
  function bind(x, y) {
    if (y < 0.77) return bendKnee(x, y)
    return [leg, hips, MathUtils.smoothstep(y, 0.807, 0.925)]
  }
  const rows = [
    [0.131, 0.061, -0.068, 0.053, 0.096 * s, 0.72],
    [0.15, 0.064, -0.068, 0.059, 0.096 * s, 0.87],
    [0.168, 0.061, -0.066, 0.054, 0.095 * s, 0.8],
    [0.195, 0.067, -0.075, 0.059, 0.096 * s],
    [0.22, 0.064, -0.069, 0.055, 0.095 * s, 0.85],
    [0.33, 0.073, -0.091, 0.057, 0.094 * s],
    [0.392, 0.071, -0.086, 0.063, 0.092 * s],
    [0.45, 0.068, -0.07, 0.068, 0.092 * s, 0.93],
    [0.486, 0.069, -0.074, 0.074, 0.091 * s, 0.82],
    [0.511, 0.066, -0.074, 0.075, 0.091 * s],
    [0.538, 0.071, -0.073, 0.081, 0.09 * s, 1.04],
    [0.586, 0.073, -0.079, 0.087, 0.089 * s, 0.84],
    [0.689, 0.082, -0.089, 0.095, 0.088 * s],
    [0.783, 0.089, -0.106, 0.1, 0.085 * s, 0.91],
    [0.873, 0.091, -0.125, 0.097, 0.078 * s, 0.87],
    [0.921, 0.084, -0.112, 0.089, 0.077 * s, 0.67],
    [0.987, 0.075, -0.084, 0.074, 0.072 * s, 0.59],
  ]
  loft(bind, Pants, compact ? rows.filter((v, i) => [0, 3, 5, 8, 10, 12, 14, 16].includes(i)) : rows, {
    power: 0.9,
    bend(v, a, i) {
      if (!compact && i > 0 && i < 13) {
        v.y += Math.cos(a * 1.8 + i * 0.67) * 0.009 + 0.008 * Math.sin(a + i)
        v.z += 0.0043 * Math.sin(a * 3 + i)
        v.x += 0.0025 * Math.sin(a * 4 - i)
        v.shade += 0.081 * Math.cos(a * 7 + i * 0.5)
        if (i >= 7 && i <= 10) v.shade += 0.145 * Math.cos(a)
      }
      if (s * v.x < 0.055) v.shade *= 0.73
    },
  })
  if (!compact)
    pipe(
      bind,
      Pants,
      rows.slice(0, -1).map(([y, w, b, f, c]) => [c + s * w, y, (b + f) / 2]),
      0.0025,
      0.0025,
      0.59,
      4,
    )
}

function top({ loft, pipe, oval, compact, visitor }, { chest, hips }, { Jacket, short }) {
  const zip = hinge(chest, hips, 0.944, 0.074)
  const levels = [
    [0.918, 0.175, -0.137, 0.118, 0, 0.65],
    [0.942, 0.178, -0.139, 0.116, 0, 0.72],
    [0.97, 0.175, -0.135, 0.111, 0, 0.8],
    [0.982, 0.189, -0.146, 0.122],
    [1.027, 0.185, -0.145, 0.129],
    [1.056, 0.174, -0.135, 0.124, 0, 0.88],
    [1.093, 0.181, -0.13, 0.126],
    [1.147, 0.171, -0.121, 0.12],
    [1.239, 0.174, -0.126, 0.119],
    [1.298, 0.182, -0.133, 0.125],
    [1.364, 0.19, -0.127, 0.119],
    [1.411, 0.209, -0.11, 0.101],
    [1.442, 0.193, -0.093, 0.087, 0, 0.9],
    [1.457, 0.16, -0.083, 0.08, 0, 0.64],
    [1.481, 0.097, -0.079, 0.073, 0, 0.54],
    [1.485, 0.051, -0.058, 0.063, 0, 0.36],
  ]
  const simple = [0, 3, 7, 10, 12, 14, 15]
  if (compact) levels[0] = [0.918, 0.186, -0.142, 0.127, 0, 0.73]
  if (short) {
    levels[14] = [1.466, 0.088, -0.074, 0.078, 0, 0.89]
    levels[15] = [1.471, 0.06, -0.058, 0.06, 0, 0.65]
    if (!compact)
      levels.splice(
        15,
        0,
        [1.468, 0.079, -0.072, 0.076, 0, 0.96],
        [1.4685, 0.076, -0.069, 0.075, 0, 0.65],
        [1.47, 0.075, -0.069, 0.075, 0, 0.92],
        [1.473, 0.063, -0.06, 0.067, 0, 0.94],
        [1.47, 0.06, -0.058, 0.063, 0, 0.64],
      )
  }
  loft(zip, Jacket, compact ? levels.filter((v, i) => simple.includes(i)) : levels, {
    n: compact ? 12 : visitor ? 26 : 32,
    power: 0.8,
    bend(v, a, i) {
      if (short && v.y > 1.405) {
        const t = MathUtils.smoothstep(v.y, 1.405, 1.465)
        v.y -= 0.021 * t * Math.max(0, Math.cos(a)) ** 2
        v.z += 0.009 * t * Math.max(0, Math.cos(a)) ** 4
      }
      if (!compact && i >= 3 && i < 12) {
        const ripple = 0.006 * Math.sin(7 * a + i * 0.48)
        v.z += ripple + 0.003 * Math.sin(4 * a + i)
        v.x += 0.003 * Math.sin(6 * a + i * 0.7)
        v.y += 0.008 * Math.sin(3 * a + i) + 0.009 * Math.sin(a * 2)
        v.shade += 0.095 * Math.cos(5 * a + i * 0.5)
      }
      if (visitor) {
        const underArm = MathUtils.smoothstep(Math.abs(v.x), 0.124, 0.177)
        const back = MathUtils.smoothstep(-v.z, 0.066, 0.091)
        v.shade *= 1 - 0.241 * Math.max(underArm, back)
      } else if (v.z < -0.079 || Math.abs(v.x) > 0.137) v.shade *= 0.68
    },
  })
  if (short) return
  // A folded fleece hood rolls from the collar over the top of the pack.
  const collar = []
  for (let i = 0; i <= 18; i++) {
    const a = 0.26 + (i / 18) * (Math.PI * 2 - 0.52)
    collar.push([
      0.117 * Math.sin(a),
      1.447 - 0.041 * Math.cos(a) + 0.025 * Math.sin(a) ** 2,
      -0.028 + 0.124 * Math.cos(a),
      0.67 + 0.38 * Math.sin(a) ** 2,
    ])
  }
  pipe(chest, Jacket, collar, 0.043, 0.048, 0.89, compact ? 5 : visitor ? 9 : 12)
  if (compact) {
    pipe(
      zip,
      trim,
      [
        [0, 0.91, 0.128],
        [0, 1.014, 0.135],
        [0, 1.255, 0.129],
        [0, 1.39, 0.118],
      ],
      0.006,
    )
    return
  }
  pipe(
    chest,
    Jacket,
    collar.map(([x, y, z, w]) => [x * 0.955, y + 0.024, z * 1.07, w]),
    0.028,
    0.029,
    1.05,
    visitor ? 6 : 9,
  )
  loft(
    chest,
    ivory,
    [
      [1.399, 0.009, 0.073, 0.103, 0, 0.43],
      [1.413, 0.021, 0.061, 0.107, 0, 0.62],
      [1.43, 0.039, 0.049, 0.103, 0, 0.73],
      [1.453, 0.058, 0.037, 0.096, 0, 0.86],
      [1.475, 0.064, 0.021, 0.084, 0, 0.81],
      [1.485, 0.068, 0.009, 0.079, 0, 0.8],
      [1.49, 0.066, 0.007, 0.078, 0, 0.76],
      [1.492, 0.064, 0.008, 0.077, 0, 0.89],
      [1.497, 0.059, 0.005, 0.071, 0, 0.87],
      [1.497, 0.053, 0.003, 0.056, 0, 0.62],
    ],
    {
      n: visitor ? 16 : 24,
      power: 0.72,
      bend(v, a) {
        v.y -= 0.013 * Math.cos(a) * Math.max(0, (v.y - 1.44) / 0.057)
      },
    },
  )
  // The zipper tape follows both edges of the open jacket before
  // turning in behind the folded collar. This hides the raw end caps.
  for (const s of [-1, 1]) {
    const line = [
      [0.003 * s, 1.385, 0.115, 0.41],
      [0.009 * s, 1.405, 0.117, 0.735],
      [0.021 * s, 1.429, 0.116, 0.835],
      [0.041 * s, 1.451, 0.107, 1],
      [0.065 * s, 1.474, 0.094, 1.13],
      [0.085 * s, 1.49, 0.067, 1.27],
      [0.097 * s, 1.498, 0.038, 0.93],
      [0.099 * s, 1.489, 0.009, 0.35],
    ]
    pipe(chest, Jacket, line, 0.018, 0.016, 0.98, 10)
    pipe(
      chest,
      trim,
      line.map(([x, y, z, w]) => [x - s * w * 0.011, y, z + 0.007 * w, w]),
      0.0032,
      0.0026,
      0.91,
      7,
    )
  }
  const track = levels
    .slice(0, -4)
    .map(([y, , , f], i) => [
      0,
      y,
      f + 0.005 + (i >= 3 ? 0.006 * Math.sin(i * 0.48) + 0.003 * Math.sin(i) : 0),
    ])
  pipe(zip, trim, track, 0.0058, 0.006, 0.61)
  pipe(
    zip,
    '#9f9a8e',
    track.map(([x, y, z]) => [x, y, z + 0.004]),
    0.0017,
    0.0025,
  )
  oval(chest, '#393839', 0, 1.39, 0.125, 0.0053, 0.009, 0.0038, 1, visitor ? 6 : 12)
  pipe(
    chest,
    '#8c8980',
    [
      [0, 1.393, 0.127],
      [0.003, 1.381, 0.135],
      [0.006, 1.365, 0.135],
    ],
    0.0035,
    0.0017,
    0.86,
    7,
  )
  for (const s of [-1, 1]) {
    const cord = [
      [s * 0.045, 1.437, 0.119],
      [s * 0.045, 1.431, 0.128],
      [s * 0.045, 1.419, 0.133],
      [s * 0.046, 1.403, 0.132],
      [s * 0.048, 1.37, 0.129],
      [s * 0.044, 1.326, 0.134],
      [s * 0.043, 1.299, 0.136],
      [s * 0.046, 1.249 + 0.016 * s, 0.132],
    ]
    if (!visitor) {
      oval(chest, '#4e535b', s * 0.045, 1.437, 0.12, 0.008, 0.007, 0.005, 0.8)
      oval(chest, trim, s * 0.045, 1.437, 0.124, 0.0047, 0.0042, 0.002, 0.7)
      pipe(chest, thread, cord, 0.0026, 0.0026, 0.81, 7)
    }
    if (!visitor) oval(chest, '#aaa79f', ...cord.at(-1), 0.003, 0.009, 0.003)
    pipe(
      zip,
      Jacket,
      [
        [s * 0.143, 1.009, 0.085],
        [s * 0.129, 1.044, 0.095],
        [s * 0.102, 1.096, 0.112],
        [s * 0.082, 1.135, 0.113],
      ],
      0.006,
      0.005,
      0.52,
    )
  }
}

export function clothes(fabric, rig, colors) {
  fabric.loft(rig.hips, colors.Pants, [
    [0.813, 0.009, -0.022, 0.018, 0, 0.43],
    [0.837, 0.059, -0.063, 0.061, 0, 0.68],
    [0.856, 0.081, -0.086, 0.076, 0, 0.8],
    [0.88, 0.121, -0.105, 0.09, 0, 0.89],
    [0.922, 0.161, -0.12, 0.106],
    [1.006, 0.147, -0.107, 0.102, 0, 0.59],
  ])
  for (const side of rig.sides) {
    jeans(fabric, rig.hips, side, colors)
    sneaker(fabric, side, colors)
  }
  const first = fabric.count()
  shirt(fabric, rig, colors)
  return first
}

export function shirt(fabric, rig, colors) {
  top(fabric, rig, colors)
  const cut = fabric.visitor ? seatedSleeve : sleeve
  for (const side of rig.sides) cut(fabric, rig.chest, side, colors)
}
