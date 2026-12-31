import { MathUtils } from 'three'

// On a raised arm the top of an overlapping sleeve exposes its end cap.
// Cut out four rows along each side of the body and sew each edge to
// the corresponding sleeve. Columns advance from front to back.
export function armholes({ chest, sides }, short) {
  // row, column, x/y/z at the shoulder, fraction drawn up by the arm
  const cut = [
    [11, 4, 0.157, 1.392, 0.079, 0.12],
    [12, 4, 0.155, 1.419, 0.071, 0.08],
    [13, 4, 0.149, 1.44, 0.055, 0.05],
    [13, 5, 0.151, 1.455, 0.031, 0.03],
    [13, 6, 0.153, 1.46, 0.001, 0.025],
    [13, 7, 0.151, 1.456, -0.033, 0.03],
    [13, 8, 0.148, 1.444, -0.06, 0.05],
    [12, 8, 0.157, 1.423, -0.079, 0.08],
    [11, 8, 0.16, 1.391, -0.092, 0.12],
    [10, 8, 0.16, 1.356, -0.094, 0.16],
    [9, 8, 0.16, 1.321, -0.078, 0.211],
    [9, 7, 0.164, 1.292, -0.046, 0.235],
    [9, 6, 0.167, 1.282, -0.009, 0.254],
    [9, 5, 0.165, 1.294, 0.031, 0.235],
    [9, 4, 0.159, 1.319, 0.062, 0.211],
    [10, 4, 0.156, 1.356, 0.081, 0.16],
  ]
  const edge = new Map(),
    rings = {}
  for (const { s, arm } of sides) {
    const ring = (rings[s] = [])
    cut.forEach(([row, column, x, y, z, pull], k) => {
      const stitch = {
        x: s * (x + (short ? 0 : 0.004)),
        y: y + (short ? 0 : 0.003),
        z: z * (short ? 1 : 1.038),
        bind: [chest, arm, pull],
        shade: 0.96 - 0.18 * pull,
      }
      edge.set(row * 24 + (s > 0 ? column : 24 - column), stitch)
      ring[(s * k + 16) % 16] = stitch
    })
  }
  return {
    rings,
    opening: (i, j) => i > 9 && i <= 13 && ((j >= 4 && j < 8) || (j >= 16 && j < 20)),
    shape(v, i, j) {
      const stitch = edge.get(i * 24 + j)
      if (!stitch) return false
      Object.assign(v, stitch, { stitch })
      return true
    },
  }
}

// At desk height the elbow can double back on itself. The outside of
// the bend needs a longer arc than the crease on the inside. Use a
// broader transition and extra material at the point of the elbow.
export function seatedSleeve(
  { loft },
  chest,
  { s, arm, elbow, wrist },
  { Jacket, Skin, short, shoulders },
) {
  const bind = (x, y, z) => {
    if (y < 0.935 && short) return [elbow, wrist, MathUtils.smoothstep(0.914 - y, 0, 0.066)]
    const arc = 0.052 + 0.056 * MathUtils.smoothstep(-z, -0.01, 0.087)
    return [arm, elbow, MathUtils.smoothstep(1.122 - y, -arc, arc)]
  }
  const seam = shoulders.rings[s]
  // Curves of increasing length run from the hem up over the deltoid.
  // The shortest strip is on the underside, just below the armpit.
  const upper = Array.from({ length: 6 }, () => [1.274, 0.062, -0.079, 0.058, 0.216 * s])
  if (short) {
    loft(
      bind,
      Skin,
      [
        // Tuck the wrist inside each palm and emerge above its upper
        // edge. Coincident surfaces here flicker when the hand turns.
        [0.841, 0.0198, -0.0351, 0.0184, 0.23 * s, 0.98],
        [0.864, 0.0235, -0.0415, 0.0215, 0.23 * s],
        [0.88, 0.025, -0.045, 0.0203, 0.23 * s, 0.952],
        [0.898, 0.0276, -0.0491, 0.0211, 0.23 * s, 0.989],
        [0.94, 0.0302, -0.052, 0.021, 0.229 * s],
        [0.975, 0.034, -0.06, 0.0214, 0.228 * s],
        [1.002, 0.038, -0.068, 0.023, 0.227 * s],
        [1.043, 0.041, -0.075, 0.025, 0.225 * s],
        [1.062, 0.042, -0.078, 0.024, 0.224 * s],
        [1.08, 0.0425, -0.08, 0.022, 0.224 * s],
        [1.1, 0.042, -0.082, 0.017, 0.223 * s, 0.987],
        [1.114, 0.043, -0.085, 0.013, 0.222 * s, 0.978],
        [1.122, 0.042, -0.086, 0.011, 0.222 * s],
        [1.131, 0.041, -0.085, 0.013, 0.222 * s],
        [1.143, 0.041, -0.082, 0.017, 0.221 * s, 0.982],
        [1.176, 0.045, -0.076, 0.021, 0.22 * s],
        [1.206, 0.0495, -0.076, 0.031, 0.22 * s],
        [1.236, 0.0525, -0.075, 0.035, 0.217 * s, 0.93],
        [1.253, 0.053, -0.074, 0.035, 0.217 * s, 0.762],
        [1.29, 0.053, -0.071, 0.036, 0.216 * s, 0.65],
      ],
      {
        n: 18,
        power: 0.979,
        bend(v, a) {
          // The ridge of the ulna stays straight. The extensor muscles
          // wrap from the thumb side of the wrist towards the elbow.
          const lobe = (y, d) => Math.exp(-(((v.y - y) / d) ** 2))
          const u = a * s - 3.41 * (1.126 - v.y)
          const fore = lobe(1.029, 0.085)
          const mass =
            0.0027 * fore * Math.sin(2 * u + 0.27) + 0.0017 * lobe(1.215, 0.064) * Math.sin(3 * u + 0.67)
          const bone = 0.0023 * lobe(0.889, 0.015) * Math.max(0, -Math.cos(a)) ** 3
          const taper = 0.00135 * fore * Math.sin(3 * u + 0.49)
          v.x += (mass + taper + bone) * Math.sin(a)
          v.z += (mass + bone) * Math.cos(a)
          v.shade *= 1 + mass * 13.1 + taper * 15.8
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
    n: 16,
    openTop: true,
    bend(v, a, i, j) {
      if (i === hem.length + upper.length - 1) {
        Object.assign(v, seam[j], { stitch: seam[j] })
        return
      }
      if (i >= hem.length) {
        const t = (i - hem.length) / (upper.length - 1),
          u = t * (1 - t)
        const edge = seam[j]
        const out = s * Math.sin(a),
          crown = (1 + out) * 0.5
        const front = Math.cos(a)
        const pleat = Math.sin(4 * a + s * t * 2.258 + 0.769 * s)
        v.x +=
          (edge.x - v.x) * t + s * (0.138 * crown ** 1.8 + 0.014 * front - 0.016 + 0.012 * pleat * out) * u
        v.y += (edge.y - v.y) * t + (0.142 * crown ** 1.85 + 0.007 * pleat - 0.019) * u
        v.z += (edge.z - v.z) * t + (0.014 + 0.009 * pleat) * front * u
        const move = MathUtils.smoothstep(t, 0.048, 1)
        v.bind = [arm, chest, move * (1 - edge.bind[2])]
      }
      const roll = 1.45 * Math.cos(3 * a + 0.9 * i) + Math.sin(5 * a + 0.51 * i)
      const cap = 1 - MathUtils.smoothstep(i, hem.length, hem.length + upper.length - 1)
      const fold = (short ? 0.87 : v.y < 0.914 ? 0.075 : 1) * cap
      v.x += 0.00178 * fold * roll * Math.sin(a)
      v.z += 0.00205 * fold * roll * Math.cos(a)
      v.y +=
        cap *
        ((short ? 0.012 : 0.005) * Math.sin(2 * a + s * 0.39) + 0.0037 * fold * Math.cos(3 * a + i * 0.32))
      const atTop = MathUtils.smoothstep(v.y, 1.33, 1.453)
      const crease =
        Math.cos(a * 4 + s * (v.y - 1.31) * 12) * MathUtils.smoothstep(v.y, 1.28, 1.34) * (1 - atTop)
      v.shade *= 1 - 0.058 * atTop + 0.131 * crease
      v.z += 0.004 * crease * Math.cos(a)
      v.x += 0.004 * crease * Math.sin(a)
      v.y -= 0.0035 * atTop * Math.max(0, s * Math.sin(a))
      v.shade *= (0.788 + 0.212 * MathUtils.smoothstep(s * v.x, 0.143, 0.218)) * (1 + fold * 0.051 * roll)
    },
  })
}
