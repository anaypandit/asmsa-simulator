import { MathUtils } from 'three'

// At desk height the elbow can double back on itself. The outside of
// the bend needs a longer arc than the crease on the inside. Use a
// broader transition and extra material at the point of the elbow.
export function seatedSleeve({ loft }, chest, { s, arm, elbow, wrist }, { Jacket, Skin, short }) {
  const bind = (x, y, z) => {
    if (y > 1.304)
      return [
        arm,
        chest,
        // The sleeve crown hangs off the shoulder seam. Pin its upper
        // edge to the collarbone even when the hand is raised.
        Math.min(
          1,
          MathUtils.smoothstep(0.264 - s * x, 0, 0.125) * MathUtils.smoothstep(y, 1.304, 1.422) +
            MathUtils.smoothstep(y, 1.368, 1.457) * 0.77,
        ),
      ]
    if (y < 0.935 && short) return [elbow, wrist, MathUtils.smoothstep(0.914 - y, 0, 0.066)]
    const arc = 0.052 + 0.056 * MathUtils.smoothstep(-z, -0.01, 0.087)
    return [arm, elbow, MathUtils.smoothstep(1.122 - y, -arc, arc)]
  }
  const upper = [
    [1.289, 0.064, -0.081, 0.052, 0.216 * s],
    [1.339, 0.065, -0.077, 0.058, 0.21 * s],
    [1.379, 0.065, -0.071, 0.061, 0.2 * s],
    [1.412, 0.063, -0.07, 0.062, 0.192 * s],
    [1.431, 0.056, -0.065, 0.055, 0.186 * s],
    [1.445, 0.046, -0.06, 0.048, 0.174 * s],
    [1.455, 0.033, -0.05, 0.04, 0.163 * s],
    [1.461, 0.014, -0.029, 0.018, 0.15 * s],
  ]
  if (short) {
    loft(
      bind,
      Skin,
      [
        // Tuck the wrist inside each palm and emerge above its upper
        // edge. Coincident surfaces here flicker when the hand turns.
        [0.841, 0.0198, -0.0351, 0.0184, 0.23 * s, 0.98],
        [0.864, 0.024, -0.042, 0.022, 0.23 * s],
        [0.898, 0.0276, -0.0491, 0.0211, 0.23 * s, 0.989],
        [0.94, 0.031, -0.054, 0.021, 0.229 * s],
        [0.993, 0.04, -0.07, 0.023, 0.227 * s],
        [1.043, 0.047, -0.082, 0.026, 0.225 * s],
        [1.08, 0.045, -0.083, 0.024, 0.224 * s],
        [1.105, 0.044, -0.087, 0.015, 0.223 * s, 0.97],
        [1.122, 0.044, -0.09, 0.011, 0.222 * s],
        [1.143, 0.043, -0.086, 0.016, 0.221 * s, 0.982],
        [1.176, 0.048, -0.079, 0.021, 0.22 * s],
        [1.206, 0.054, -0.076, 0.033, 0.22 * s],
        [1.247, 0.055, -0.075, 0.036, 0.217 * s, 0.94],
        [1.29, 0.053, -0.071, 0.036, 0.216 * s, 0.65],
      ],
      {
        n: 12,
        power: 0.949,
        bend(v, a) {
          const muscle = Math.sin(a * 2 + 0.75 * s) * Math.sin(Math.max(0, v.y - 0.898) * 14)
          v.x += 0.00165 * muscle
          v.shade *= 1 + 0.035 * muscle
        },
      },
    )
  }
  const hem = short
    ? [
        [1.244, 0.059, -0.076, 0.053, 0.216 * s, 0.73],
        [1.246, 0.066, -0.084, 0.063, 0.216 * s, 1.05],
        [1.251, 0.066, -0.085, 0.063, 0.216 * s, 0.97],
        [1.254, 0.065, -0.083, 0.062, 0.216 * s, 0.842],
        [1.259, 0.065, -0.084, 0.062, 0.216 * s, 1.02],
      ]
    : [
        [0.862, 0.029, -0.044, 0.024, 0.23 * s, 0.536],
        [0.864, 0.036, -0.049, 0.032, 0.23 * s, 0.876],
        [0.869, 0.037, -0.05, 0.033, 0.23 * s, 0.934],
        [0.904, 0.043, -0.059, 0.035, 0.231 * s, 0.831],
        [0.909, 0.044, -0.06, 0.036, 0.231 * s, 0.676],
        [0.917, 0.052, -0.072, 0.046, 0.231 * s, 0.93],
        [0.931, 0.054, -0.078, 0.048, 0.231 * s, 1.06],
        [0.949, 0.054, -0.075, 0.044, 0.23 * s, 0.82],
        [0.966, 0.058, -0.081, 0.046, 0.23 * s, 1.03],
        [0.995, 0.058, -0.083, 0.044, 0.229 * s, 0.968],
        [1.059, 0.065, -0.092, 0.045, 0.226 * s],
        [1.088, 0.062, -0.094, 0.039, 0.223 * s, 0.87],
        [1.106, 0.064, -0.103, 0.036, 0.222 * s, 1.04],
        [1.122, 0.064, -0.111, 0.033, 0.222 * s, 0.982],
        [1.14, 0.062, -0.105, 0.036, 0.221 * s, 0.97],
        [1.166, 0.063, -0.091, 0.039, 0.22 * s, 0.83],
        [1.184, 0.065, -0.088, 0.047, 0.22 * s, 1.06],
        [1.205, 0.063, -0.085, 0.045, 0.218 * s, 0.937],
        [1.234, 0.066, -0.087, 0.054, 0.216 * s],
      ]
  loft(bind, Jacket, [...hem, ...upper], {
    n: 14,
    bend(v, a, i) {
      const roll = 1.45 * Math.cos(3 * a + 0.9 * i) + Math.sin(5 * a + 0.51 * i)
      const fold = (short ? 0.87 : v.y < 0.914 ? 0.075 : 1) * (1 - MathUtils.smoothstep(v.y, 1.329, 1.44))
      v.x += 0.00178 * fold * roll * Math.sin(a)
      v.z += 0.00205 * fold * roll * Math.cos(a)
      v.y +=
        (1 - MathUtils.smoothstep(v.y, 1.332, 1.442)) *
        ((short ? 0.012 : 0.005) * Math.sin(2 * a + s * 0.39) + 0.0037 * fold * Math.cos(3 * a + i * 0.32))
      const atTop = MathUtils.smoothstep(v.y, 1.33, 1.453)
      const crease =
        Math.cos(a * 4 + s * (v.y - 1.31) * 12) * MathUtils.smoothstep(v.y, 1.28, 1.34) * (1 - atTop)
      v.shade *= 1 - 0.058 * atTop + 0.131 * crease
      v.z += 0.004 * crease * Math.cos(a)
      v.x += 0.004 * crease * Math.sin(a)
      v.y -= 0.0085 * atTop * Math.max(0, s * Math.sin(a))
      v.shade *= (0.788 + 0.212 * MathUtils.smoothstep(s * v.x, 0.143, 0.218)) * (1 + fold * 0.051 * roll)
    },
  })
}
