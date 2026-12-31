// Both lawns show pale areas in the city's 2025 image. The broad patch
// between the two residence wings persists in summer. Only a much subtler
// change in grass color remains on the lower lawn in the July aerial.
// Coordinates describe estimates of the outline, never a walking surface.
const upper = [
  [-71.32, 0, 0],
  [-69.2, -2.9, 2.69],
  [-66, -3.52, 5.6],
  [-63, -3.71, 6.37],
  [-59.94, -3.46, 7.11],
  [-57, -3.19, 6.29],
  [-55.6, -2.917, 5.5],
  [-54, -2.1, 3.85],
  [-52.86, 1.82, 1.82],
]
const lower = [
  [9.58, 3.21, 3.24],
  [12.16, 1.34, 6.049],
  [16.13, 3.006, 8.31],
  [20.66, 5.17, 10.62],
  [25.92, 7.25, 13.18],
  [31.73, 10.28, 16.76],
  [36.09, 12.66, 17.48],
  [38.57, 15.13, 15.13],
]
const rim = [
  [3.64, 19.83, 19.91],
  [6.34, 18.16, 20.99],
  [11.7, 15.43, 18.02],
  [16.22, 12.34, 14.26],
  [18.96, 12.03, 12.04],
]
// The lower bank facing Whittington dries unevenly under the tree.
// Keep some green down the slope and feather out before the hedge.
// This is a seasonal impression from August, not a vegetation survey.
const bank = [
  [126.6, 45.4, 45.4],
  [128.1, 38.2, 50.1],
  [130.2, 35.7, 51.8],
  [133.5, 32.4, 52.4],
  [137.4, 32.7, 52.2],
  [140.1, 32.6, 54.2],
  [143.2, 36.6, 52.3],
  [145.1, 45.1, 45.1],
]
const smooth = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v))
const mix = (a, b, t) => a + (b - a) * t
// Noise in metres keeps clumps fixed when the detail window moves.
function corner(i, j) {
  let h = Math.imul(i, 31723937) ^ Math.imul(j, 15755921)
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b)
  return ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1
}
function texture(x, z, scale) {
  x *= scale
  z *= scale
  const i = Math.floor(x),
    j = Math.floor(z),
    u = smooth(x - i)
  const a = mix(corner(i, j), corner(i + 1, j), u)
  const b = mix(corner(i, j + 1), corner(i + 1, j + 1), u)
  return mix(a, b, smooth(z - j))
}
function depth(cross, x, z) {
  if (x <= cross[0][0] || x >= cross.at(-1)[0]) return -1
  let i = 1
  while (cross[i][0] < x) i++
  const a = cross[i - 1],
    b = cross[i],
    u = (x - a[0]) / (b[0] - a[0])
  return Math.min(z - mix(a[1], b[1], u), mix(a[2], b[2], u) - z)
}
const cache = new Map()
function stamp(g, cross, x0, z0, w, d, strength) {
  let canvas = cache.get(cross)
  if (!canvas) {
    canvas = document.createElement('canvas')
    const density = cross === upper ? 16 : 9
    const W = (canvas.width = w * density),
      H = (canvas.height = d * density)
    const ctx = canvas.getContext('2d')
    const image = ctx.createImageData(W, H),
      pixels = image.data
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        const x = x0 + (i + 0.5) / density,
          z = z0 + (j + 0.5) / density
        const drift = texture(x, z, 0.63),
          fine = texture(x, z, 5.43),
          tuft = texture(x, z, 2.322)
        const r = depth(
          cross,
          x + 0.58 * tuft + 0.72 * drift + 0.18 * fine,
          z + 0.86 * drift + 0.41 * tuft + 0.28 * fine,
        )
        if (r <= -0.98) continue
        const soil = texture(x, z, 0.301)
        const seed = corner(i, j)
        const grain = 0.73 * soil + 0.51 * drift + 0.54 * tuft + 0.728 * fine + 0.286 * seed
        const alpha = smooth((r + 0.891) / 2.968) * (0.857 + 0.14 * grain)
        const k = 4 * (i + W * j)
        if (cross === upper) {
          // Strongest on the parking side. Break up the bare center with
          // individual green tufts and leave an irregular, fine transition.
          const dry = smooth((r - 0.39) * 0.316 + 0.42 + 0.236 * grain - 0.34 * smooth((x + 65) / 10))
          pixels[k] = 143 + 52 * dry + 12 * grain
          pixels[k + 1] = 142 + 25 * dry + 10 * grain
          pixels[k + 2] = 74 + 29 * dry + 6 * grain
          pixels[k + 3] = 255 * strength * alpha
        } else if (cross === bank) {
          const wear = smooth(0.553 + 0.249 * grain + 0.413 * soil + 0.227 * drift)
          pixels[k] = 150 + 22 * grain + 18 * wear
          pixels[k + 1] = 134 + 15 * grain
          pixels[k + 2] = 89 + 14 * grain
          pixels[k + 3] = 255 * strength * alpha * (0.467 + 0.53 * wear)
        } else {
          pixels[k] = 148 + 19 * grain
          pixels[k + 1] = 142 + 14 * grain
          pixels[k + 2] = 71 + 7 * grain
          pixels[k + 3] = 255 * strength * alpha
        }
      }
    ctx.putImageData(image, 0, 0)
    cache.set(cross, canvas)
  }
  g.drawImage(canvas, x0, z0, w, d)
}

export function tintGrass(g, near) {
  if (near(136, 44, 16)) stamp(g, bank, 124, 30, 24, 27, 0.91)
  if (near(-62, 1.6, 14)) stamp(g, upper, -74, -6, 24, 15, 1.013)
  if (near(22, 10, 20)) stamp(g, lower, 7, -1, 34, 21, 0.203)
  if (near(11, 16, 13)) stamp(g, rim, 1, 10, 20, 14, 0.237)
}

// A seasonal crossfade between the growth seen in the city's July
// image and the drier straw visible in ASMSA's December photograph.
// Fixed lighting presets keep the summer lawn.
export function dormantGrass(setting, instant) {
  if (setting !== 'Photo' && setting !== 'Local') return 0
  const winter = Date.UTC(instant.getUTCFullYear(), 0, 10)
  const days = Math.abs(instant.getTime() - winter) / 86400000
  return 1 - smooth((Math.min(days, 365.25 - days) - 32) / 67)
}

// Lower-lawn wear follows the sloping band in the ground photograph.
// Vary the cover on the ground and on the tips of individual clumps.
export const winterShader = `
  uniform float dormancy,lawnDay;
  vec3 turfTint(vec2 site,float edgeOffset,float grain) {
    float bareBand=abs(site.y-(.521*site.x-2.43));
    float reach=smoothstep(9.58,13.2,site.x)*(1.-smoothstep(19.35,22.047,site.x)
                    +smoothstep(26.,33.,site.x)*(1.-smoothstep(34.,38.57,site.x)));
    float wear=reach*(1.-smoothstep(1.73,3.022,bareBand+edgeOffset));
    vec2 toe=(site-vec2(24.,1.24))*vec2(.205,.216);
    float amber=1.-smoothstep(.30,1.16,dot(toe,toe)+.133*edgeOffset);
    vec3 cold=mix(vec3(1.103,1.,.694),vec3(1.955,1.192,3.972),wear);
    cold=mix(cold,vec3(2.199,1.107,1.152),amber);
    // November panorama. The straw-colored strip passes below the
    // southern tree, bends toward the arcing walk and fades before the
    // next trunk. Feather this into the thinner summer wear layer.
    vec2 hill = site-vec2(22.76,10.702);
    vec2 uv=vec2(hill.x-.385*hill.y,.319*hill.x+hill.y);
    float surround=smoothstep(5.12,8.03,site.y+edgeOffset*.583)*(1.-smoothstep(15.37,20.13,site.y))
                 *smoothstep(6.,10.1,site.x)*(1.-smoothstep(25.5,28.33,site.x+.394*edgeOffset));
    vec2 ring=uv*vec2(.357,.249);
    float thin=1.-smoothstep(.207,1.957,dot(ring,ring)+.448*edgeOffset);
    vec3 stem=mix(vec3(4.551,2.753,2.153),vec3(5.662,3.233,4.33),thin);
    // The amber façade lights make dry blades look greener than sunlit straw.
    cold=mix(cold,mix(vec3(.866,1.048,.633),stem,lawnDay),surround);
    return mix(vec3(1.),cold*(1.+grain),dormancy);
  }
`
