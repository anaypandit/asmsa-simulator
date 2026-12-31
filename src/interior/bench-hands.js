import { Color } from 'three'
import { hinge } from '../character-rig.js'

// The string starts under the tip of the forefinger. The other hand
// rests on the folded top edge. Coordinates are in the visitor's own
// frame so the cord and hands can leave the scene together.
export const line = [
  [-0.1095, 1.1383, 0.4262],
  [-0.093, 1.022, 0.424],
  [-0.066, 0.8616, 0.4213],
]
export function benchHands({ loft, pipe }, actor, compact, gloves = false) {
  const { rig } = actor
  const skin = gloves ? { color: '#3567bb', finish: 11 } : actor.skin
  const nail = { color: new Color(skin.color).lerp(new Color('#f3ddd0'), 0.33), finish: 1 }
  const cord = compact ? 0.00122 : 0.00098
  if (!gloves) pipe(rig.origin, '#f1ce33', line, cord, cord, 1, 5)
  for (const { s, wrist, elbow } of rig.sides) {
    const x = wrist.station.x
    const hold = s < 0 && (!gloves || actor.index === 0)
    const p = (dx, y, z, r = 1) => [x + dx * s, y, z, r]
    loft(
      hinge(elbow, wrist, gloves ? 0.883 : 0.881, gloves ? 0.029 : 0.033),
      skin,
      [
        [0.757, 0.01, -0.032, 0.021, x, 0.81],
        [0.766, 0.014, -0.041, 0.027, x + 0.002 * s, 0.92],
        [0.776, 0.019, -0.046, 0.031, x + 0.003 * s],
        [0.787, 0.021, -0.047, 0.032, x + 0.002 * s],
        [0.809, 0.023, -0.044, 0.034, x],
        [0.831, 0.022, -0.041, 0.029, x - 0.001 * s],
        [0.849, 0.022, -0.039, 0.023, x],
        gloves ? [0.864, 0.026, -0.044, 0.023, x] : [0.864, 0.024, -0.042, 0.022, x],
        ...(gloves
          ? [
              [0.879, 0.028, -0.049, 0.024, x, 0.94],
              [0.888, 0.03, -0.052, 0.025, x],
              [0.89, 0.0295, -0.051, 0.024, x, 0.887],
              [0.91, 0.032, -0.054, 0.025, x, 0.977],
              [0.918, 0.032, -0.055, 0.025, x, 0.742],
              [0.921, 0.0345, -0.056, 0.027, x, 1.098],
              [0.924, 0.031, -0.052, 0.023, x, 0.768],
            ]
          : [[0.898, 0.0254, -0.0464, 0.0194, x]]),
      ],
      {
        // Match the section and bone weighting of the bare forearm.
        n: 12,
        power: 0.949,
        bend(v, a) {
          if (gloves && v.y > 0.857) {
            const p = Math.min(1, (v.y - 0.857) * 26)
            v.y += p * (0.0047 * Math.cos(2 * a + s) + 0.0028 * Math.sin(a))
            v.shade *= 1 + p * 0.044 * Math.sin(4 * a + s * 5)
          }
          if (v.y < 0.842) v.shade *= 1 + 0.034 * Math.cos(v.z * 309)
        },
      },
    )
    const thumb = hold
      ? [
          p(-0.002, 0.837, 0.009, 1.04),
          p(-0.014, 0.819, 0.022, 1.24),
          p(-0.023, 0.797, 0.03, 1.09),
          p(-0.032, 0.783, 0.032, 0.897),
          p(-0.041, 0.768, 0.027, 0.826),
          p(-0.046, 0.759, 0.021, 0.78),
          p(-0.045, 0.754, 0.02, 0.47),
          p(-0.044, 0.752, 0.02, 0.07),
        ]
      : [
          p(-0.008, 0.837, 0.008),
          p(-0.013, 0.818, 0.025, 1.22),
          p(-0.022, 0.804, 0.037),
          p(-0.028, 0.791, 0.041, 0.927),
          p(-0.029, 0.778, 0.044, 0.84),
          p(-0.025, 0.76, 0.046, 0.711),
          p(-0.024, 0.755, 0.045, 0.33),
          p(-0.023, 0.754, 0.045, 0.09),
        ]
    if (gloves && hold) {
      for (const v of thumb) v[0] += s * 0.011
    }
    if (gloves && !hold)
      for (const v of thumb) {
        const shift = Math.min(1, (0.837 - v[1]) / 0.043)
        v[0] += s * 0.0147 * shift
        v[2] += 0.007 * shift
      }
    pipe(wrist, skin, thumb, 0.0137, 0.0141, 0.971, compact ? 6 : 9)
    for (let i = 0; i < 4; i++) {
      const z = -0.0365 + i * 0.0187,
        k = [0.84, 0.947, 1, 0.97][i]
      const u = i === 3 && hold
      const tip = [0.728, 0.715, 0.707, 0.709][i]
      const level = hold ? 0.76 - 0.0034 * i : tip
      const curl = hold ? (u ? -0.038 : -0.046) : -0.009
      const endZ = hold ? z * 0.837 : z + (i - 1.5) * 0.0028
      const pad = hold ? level + (u ? -0.003 : 0.012) : level - 0.004
      const finger = [
        p(-0.001, 0.8, z * 0.827, 0.67),
        p(0.004, 0.783, z * 0.916, 1.113),
        p(0.006, 0.771, z * 0.962, 1.119),
        p(0.005, 0.757, z, 0.994),
        p(hold ? -0.001 : 0.004, hold ? 0.743 : level + 0.031, z, 0.965),
        p(hold ? -0.009 : 0.002, hold ? 0.738 : level + 0.025, z, 0.891),
        p(hold ? -0.019 : 0, hold ? 0.738 : level + 0.014, endZ, 0.875),
        p(hold ? -0.032 : -0.005, hold ? level - 0.008 : level + 0.005, endZ, 0.842),
        p(curl, pad, endZ, 0.716),
        p(curl - 0.003, pad + (hold ? 0.002 : -0.004), endZ, 0.441),
        p(curl - 0.004, pad + (hold ? 0.003 : -0.005), endZ, 0.094),
      ]
      if (gloves && hold) {
        // Leave room for the barrel between curled index and middle
        // fingers. The upper fingertip rests on its collar.
        const gap = [0, 0, -0.0043, 0.0178][i]
        for (let j = 1; j < finger.length; j++) finger[j][2] += gap * Math.min(1, j / 5)
      }
      pipe(wrist, skin, finger, 0.00945 * k, 0.00922 * k, 0.935 + 0.02 * i, compact ? 6 : 8)
      if (compact || hold || gloves) continue
      const cap = [
        p(0.005, level + 0.006, endZ, 0.6),
        p(0.001, level - 0.001, endZ),
        p(-0.005, pad - 0.004, endZ, 0.78),
      ]
      pipe(wrist, nail, cap, 0.0012, 0.0041 * k, 0.92, 5)
    }
  }
}
