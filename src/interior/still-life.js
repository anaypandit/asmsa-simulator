import { half, seed } from './model.js'

// The still life in ASMSA DSC1-0870. Positions were inferred from a
// single low view with a 17 mm lens. A slightly offset cup, flared
// vase and small light are visible, but the tabletop outline on the
// photographer's side is unknown. Leave that corner clear for walking.
const height = 0.75116
const paint = 'metal #44464b',
  black = 'rubber #29292c'
const red = 'glaze #8a070a',
  lip = 'glaze #ab302a',
  inside = 'glaze #621111'
const glass = 'glass #f0ebdf glassware'
const leaves = ['#335323', '#475c25', '#445623', '#344b1e']

const outline = [
  [0, 0],
  [0, 0.247],
  [0.907, 0.65],
  [1.378, 0.65],
  [1.378, 0],
]
// Fine fibres and the fixed tabletop lighting live in one reusable
// paper texture. Cast the short occlusion from the plate and vase
// away from the low LED. It stays with the objects as the eye moves.
function sweepPaper(g, w, h) {
  g.scale(w / 1.378, h / 0.65)
  g.beginPath()
  g.moveTo(0, 0)
  for (const xy of outline.slice(1)) g.lineTo(...xy)
  g.closePath()
  g.clip()
  g.fillStyle = '#35343f'
  g.fillRect(0, 0, 1.378, 0.65)
  function pool(x, z, width, depth, angle, colors) {
    g.save()
    g.translate(x, z)
    g.rotate(angle)
    g.scale(width, depth)
    const light = g.createRadialGradient(0, 0, 0, 0, 0, 1)
    for (const [d, col] of colors) light.addColorStop(d, col)
    g.fillStyle = light
    g.fillRect(-1, -1, 2, 2)
    g.restore()
  }
  pool(0.27, 0.059, 0.507, 0.416, 0.17, [
    [0, '#92a6cf80'],
    [1, '#57699000'],
  ])
  pool(0.868, 0.329, 0.74, 0.171, -0.275, [
    [0, '#ffc294'],
    [0.31, '#e9b583ac'],
    [0.714, '#ad6f4c22'],
    [1, '#97594700'],
  ])
  pool(0.866, 0.334, 0.319, 0.117, -0.34, [
    [0, '#fff8dc'],
    [0.54, '#ffe5bfdf'],
    [1, '#f5b47600'],
  ])
  pool(0.809, 0.363, 0.201, 0.073, -0.285, [
    [0, '#fff9eede'],
    [0.68, '#fedeb66c'],
    [1, '#edb17c00'],
  ])
  pool(0.584, 0.261, 0.153, 0.135, 0.053, [
    [0, '#05040a'],
    [0.708, '#050409fc'],
    [0.87, '#06040abb'],
    [1, '#19131700'],
  ])
  pool(0.526, 0.288, 0.216, 0.136, -0.243, [
    [0, '#080607da'],
    [0.56, '#0f0911b8'],
    [1, '#211b1c00'],
  ])
  pool(0.669, 0.389, 0.083, 0.018, -0.343, [
    [0, '#1a1721d9'],
    [0.587, '#1b1722d0'],
    [1, '#13101a00'],
  ])
  pool(0.715, 0.373, 0.045, 0.046, 0, [
    [0, '#25150c'],
    [0.639, '#5b3b20e2'],
    [0.737, '#75907d89'],
    [1, '#f9e0cd00'],
  ])
  pool(1.095, 0.18, 0.056, 0.167, 0, [
    [0, '#100d12'],
    [0.716, '#120d13c6'],
    [1, '#1e171900'],
  ])
  // The black paper leaves a small triangle of pale tabletop visible.
  g.fillStyle = '#dbe1e8'
  g.beginPath()
  g.moveTo(0, 0)
  g.lineTo(0.131, 0)
  g.lineTo(0, 0.19)
  g.closePath()
  g.fill()
  g.fillStyle = '#211b1d49'
  g.fillRect(0.743, 0.387, 0.306, 0.0009)
  const random = seed('sweep paper')
  for (let i = 0; i < 10700; i++) {
    g.fillStyle = i % 2 ? '#0403141c' : '#fcf4dd17'
    g.fillRect(0.19 + 0.903 * random(), 0.431 * random(), 0.0006 + 0.0016 * random(), 0.0007)
  }
}
sweepPaper.pixels = 966

function tabletop(f) {
  const top = f.at(-3.88, 2.666)
  const points = outline
  const corners = (y) => points.map(([x, z]) => [x, y, z])
  const lo = corners(height - 0.035),
    hi = corners(height)
  top.poly(hi, '#383840')
  top.panel(0.689, height + 0.00035, 0.325, 1.378, 0.65, 'studio-paper', sweepPaper, 0, -half, true)
  top.poly([...lo].reverse(), '#c2bfb7')
  for (let i = 0; i < points.length; i++) {
    const j = (i + 1) % points.length
    top.poly([hi[i], lo[i], lo[j], hi[j]], '#aaa397')
    top.beam(lo[i], lo[j], 0.017, paint, 0.021)
  }
  for (const x of [0.051, 0.946, 1.327]) {
    for (const z of [0.049, x < 0.1 ? 0.213 : 0.599]) {
      const q = top.at(x, z)
      q.box(0, 0.361, 0, 0.029, 0.716, 0.033, paint)
      q.soft(0, 0.023, 0, 0.034, 0.046, 0.037, black)
      q.cyl(0, 0.678, 0, 0.044, 0.058, paint)
    }
  }
  top.box(0.689, 0.694, 0.046, 1.318, 0.046, 0.024, paint)
  top.box(0.689, 0.694, 0.207, 1.318, 0.046, 0.024, paint)
  for (const x of [0.946, 1.327]) top.box(x, 0.694, 0.324, 0.024, 0.046, 0.546, paint)
  // Mark the full rear edge, squared right end and angled near edge.
  top.block(0.689, 0.1235, 1.378, 0.247, height)
  top.block(1.1425, 0.325, 0.471, 0.65, height)
  const edge = top.at(0.4535, 0.4485, -Math.atan2(0.403, 0.907))
  edge.block(0, -0.11, Math.hypot(0.403, 0.907), 0.22, height)
  top.block(0.719, 0.323, 0.373, 0.23, height)
  top.shade(0.713, 0.194, 1.477, 0.452, 0.44)
  top.shade(1.111, 0.462, 0.631, 0.519, 0.37)
  // Spring clips keep a dark sweep on the table.
  for (let i = 0; i < 3; i++) {
    const a = top.at(1.355, 0.12 + 0.167 * i, half, height)
    a.soft(0, 0.006, 0.018, 0.039, 0.013, 0.025, black)
    a.soft(0, -0.017, 0.032, 0.038, 0.044, 0.008, paint)
    a.soft(0, -0.038, 0.019, 0.031, 0.008, 0.024, black)
    for (const s of [-1, 1]) {
      a.rod([s * 0.016, 0.011, 0.006], [s * 0.009, 0.025, -0.021], 0.0019, paint)
      a.rod([s * 0.016, -0.043, 0.009], [s * 0.009, -0.061, -0.018], 0.0019, paint)
    }
    a.rod([-0.009, 0.025, -0.021], [0.009, 0.025, -0.021], 0.0019, paint)
    a.rod([-0.009, -0.061, -0.018], [0.009, -0.061, -0.018], 0.0019, paint)
  }
}

// Tapered sections share the rings all around the vessel. The inner
// wall of the empty cup folds back from the lip to its shallow floor.
function profile(f, n, sections) {
  const point = ([r, y], i) => [r * Math.cos((i * 2 * Math.PI) / n), y, r * Math.sin((i * 2 * Math.PI) / n)]
  for (let i = 0; i < n; i++)
    for (let j = 1; j < sections.length; j++) {
      const a = sections[j - 1],
        b = sections[j]
      f.poly([point(a, i), point(b, i), point(b, i + 1), point(a, i + 1)], b[2])
    }
}

// A narrow rolled edge catches the rectangular lamps. Keep the clear
// centre hollow at every diameter, including the rim of the saucer.
function rim(f, r, y, w, h, color) {
  profile(f, 40, [
    [r - w * 0.42, y - h * 0.5],
    [r, y - h * 0.23, color],
    [r, y + h * 0.255, color],
    [r - w * 0.328, y + h * 0.5, color],
    [r - w, y + h * 0.177, color],
  ])
}

function ceramic(table) {
  const plate = table.at(-3.30386, 2.92461)
  plate.bowl(0, 0.01545, 0, 0.2492, 0.0309, 0.2492, red)
  rim(plate, 0.124615, 0.03086, 0.00283, 0.0034, 'glaze #ae8561')
  plate.cyl(0, 0.008, 0, 0.13, 0.008, '#750e0c')
  const f = table.at(-3.29643, 2.94476, -0.655)
  f.cyl(0, 0.014, 0, 0.09715, 0.005, red)
  profile(f, 36, [
    [0.04858, 0.014],
    [0.0491, 0.021, red],
    [0.0527, 0.097, 'glaze #921414'],
    [0.0584, 0.12345, red],
    [0.0545, 0.12345, lip],
    [0.049, 0.095, inside],
    [0.045, 0.018, 'glaze #591110'],
  ])
  f.cyl(0, 0.017, 0, 0.091, 0.004, 'glaze #611517')
  rim(f, 0.0591, 0.12345, 0.0047, 0.0034, lip)
  // Glazed C handle, turned toward the left softbox.
  let last
  for (let i = 0; i <= 17; i++) {
    const t = 1.742 * (i / 8.5 - 1)
    const p = [-0.052 - 0.022 * Math.cos(t), 0.094 + 0.018 * Math.sin(t), 0.001]
    if (last) f.rod(last, p, 0.0086, red)
    last = p
  }
}

const scarlet = ['#721006', '#991a0d', '#b91309', '#ca1d11', '#f03b1a', '#e62610']
function bloom(f, r, tilt, random) {
  // Overlapping, serrated fans form four layers on each carnation.
  // Random curl, height and hue keep the rim from becoming a disc.
  const leaf = (x, y, z) => [
    r * x,
    r * (y * Math.cos(tilt) - z * Math.sin(tilt)),
    r * (y * Math.sin(tilt) + z * Math.cos(tilt)),
  ]
  f.ball(...leaf(0, -0.48, 0), 0.49 * r, 0.58 * r, 0.49 * r, '#495e1f')
  f.ball(0, 0, 0, 1.326 * r, 0.919 * r, 1.326 * r, '#a92615')
  for (let j = 0; j < 4; j++) {
    const n = [15, 11, 8, 5][j]
    for (let i = 0; i < n; i++) {
      const t = (2 * Math.PI * (i + 0.33 * j)) / n
      const angle = t + 0.11 * random()
      const radius = 1.043 - 0.213 * j - 0.109 * random()
      const h = 0.078 + 0.193 * j + 0.133 * random()
      const curl = 0.08 + 0.35 * random()
      const color = scarlet[2 + Math.floor(4 * random())]
      const u = (i + j) % 3
      const petal = (offset, d, y) => {
        const a = angle + (offset * Math.PI) / n
        return leaf(Math.cos(a) * d * radius, y, Math.sin(a) * d * radius)
      }
      const root = petal(0, 0.31, -0.317 + 0.094 * j)
      const a = petal(-1.36, 0.809, h - 0.294)
      const b = petal(1.36, 0.811, h - 0.257)
      const fold = petal(-0.08, 0.891, h - 0.18)
      const c = petal(-1.42, 0.921, h - 0.025)
      const d = petal(-0.89, 1 + 0.037 * random(), h + 0.137 * curl)
      const e = petal(-0.231, 0.911, h - 0.071 * random())
      const m = petal(0.082, 1.025, h + 0.075)
      const k = petal(0.763, 0.938, h - 0.067 * random())
      const l = petal(1.603, 0.98, h + 0.156 * curl)
      const rim = scarlet[2 + ((i + 2 * j) % 4)]
      // Frill the leading edge with small secondary folds. Use the
      // same random variables for the neighbouring raised ridges.
      const c1 = petal(-1.213, 0.994, h + curl * 0.126)
      const c2 = petal(-1.008, 0.946, h - curl * 0.026)
      const k1 = petal(0.416, 0.987, h + curl * 0.027)
      const k2 = petal(1.192, 0.956, h - curl * 0.065)
      f.poly([root, a, fold, b], scarlet[u])
      f.poly([a, c, c1, c2, fold], color)
      f.poly([c2, d, fold], rim)
      f.poly([d, e, fold], rim)
      f.poly([e, m, k1, k, fold], color)
      f.poly([k, k2, l, b, fold], scarlet[1 + ((i + j) % 5)])
    }
  }
}

function vase(f) {
  profile(f, 24, [
    [0.0382, 0.004],
    [0.0397, 0.019, glass],
    [0.0344, 0.111, glass],
    [0.0264, 0.216, glass],
    [0.0266, 0.247, glass],
    [0.0298, 0.282, glass],
    [0.0313, 0.287, glass],
  ])
  f.cyl(0, 0.004, 0, 0.077, 0.008, glass)
  rim(f, 0.03979, 0.003, 0.0039, 0.006, 'glaze #c3a683')
  rim(f, 0.0325, 0.28699, 0.0031, 0.0048, 'glaze #d6c09f')
  f.cyl(0, 0.057, 0, 0.065, 0.102, 'glass #ecdfbf glassware')
  f.bead(0, 0.109, 0, 0.068, 0.0021, 0.068, glass)
  // A few reflected slivers mark the seams in the clear vessel.
  for (const [angle, thickness, coating] of [
    [-0.025, 0.00082, 'glaze #dac9ab'],
    [-2.46, 0.00061, 'glaze #f7ebd7'],
    [-0.281, 0.00043, 'glaze #ffebb7'],
  ]) {
    const a = f.at(0, 0, angle)
    a.rod([0, 0.009, 0.039], [0, 0.113, 0.0346], thickness, coating)
    a.rod([0, 0.113, 0.0346], [0, 0.217, 0.02635], thickness * 0.7, coating)
    a.rod([0, 0.217, 0.02635], [0, 0.247, 0.0266], thickness * 0.62, coating)
    a.rod([0, 0.247, 0.0266], [0, 0.285, 0.03], thickness * 0.92, coating)
  }
  // A bright lower meniscus and thin glints at the illuminated foot.
  for (const [x, z, h] of [
    [0.025, 0.027, 0.034],
    [0.008, 0.036, 0.078],
    [-0.022, -0.028, 0.09],
    [-0.032, -0.012, 0.074],
    [0.016, 0.032, 0.114],
  ]) {
    f.ball(x, h, z, 0.0018, 0.004, 0.0018, 'glow #fff5d6')
  }
  const random = seed('Studio carnations')
  for (const [i, [x, y, z, r, angle]] of [
    [-0.112, 0.318, 0.016, 0.049, -1.264],
    [-0.035, 0.4, 0.007, 0.045, -0.081],
    [-0.016, 0.374, 0.044, 0.046, 0.158],
    [0.057, 0.44, 0.068, 0.044, -1.717],
    [0.047, 0.371, 0.082, 0.037, -1.106],
  ].entries()) {
    const green = leaves[i % 4]
    const rim = [x * 0.191, 0.289, z * 0.201]
    const bend = [x * 0.52, 0.295 + (y - 0.29) * 0.427, z * 0.573]
    f.rod([-0.002 + z * 0.081, 0.008, -x * 0.109], rim, 0.0027, green)
    f.rod(rim, bend, 0.0035, green)
    f.rod(bend, [x, y, z], 0.004, green)
    // Tapered leaves fold along their central veins and bend out
    // of the narrow mouth before curving down from the spray.
    for (let j = 0; j < 2; j++) {
      const sign = j ? -1 : 1,
        a = 0.75 + 1.47 * i + j * 2.076
      const reach = 0.041 + 0.014 * Math.sin(0.3 + i * 2 + j)
      const sprig = f.at(rim[0], rim[2], a, 0.282 + 0.007 * j)
      const base = [0, 0, 0]
      const root = [0.003, 0.025, reach * 0.354]
      const outer = [-0.006, 0.034, reach * 0.432]
      const inner = [0.009, 0.036, reach * 0.41]
      const edge = [0.001, 0.041, reach * 0.691]
      const turn = [sign * 0.004, 0.037, reach * 0.843]
      const tip = [sign * 0.013, 0.008 + 0.024 * Math.sin(a), reach]
      sprig.poly([base, root, outer], green)
      sprig.poly([base, inner, root], leaves[(i + 1) % 4])
      sprig.poly([root, edge, outer], leaves[(i + 2) % 4])
      sprig.poly([root, inner, edge], green)
      sprig.poly([outer, edge, turn, tip], leaves[(i + 3) % 4])
      sprig.poly([edge, inner, turn], green)
    }
    const q = f.at(x, z, angle, y)
    bloom(q, r, [1.245, 0.68, 0.862, 0.594, 1.297][i], random)
    const u = x < 0 ? -1 : 1
    const tip = [bend[0] + u * 0.037, bend[1] + 0.023, bend[2] - 0.01]
    const a = [tip[0] - 0.009 * u, tip[1] - 0.011, tip[2] + 0.013]
    const b = [tip[0] - 0.01 * u, tip[1] - 0.009, tip[2] - 0.007]
    f.poly([rim, a, tip], green)
    f.poly([rim, tip, b], leaves[(i + 1) % 4])
    const lower = bend
    const mid = [bend[0] + 0.017 * u, bend[1] - 0.005, bend[2] + 0.004]
    const end = [bend[0] + 0.026 * u, bend[1] - 0.031, bend[2] + 0.011]
    const ridge = [mid[0] + u * 0.004, mid[1] - 0.008, mid[2] + 0.009]
    if (i === 1 || i === 3) {
      f.poly([lower, mid, ridge], green)
      f.poly([ridge, end, mid], leaves[(i + 2) % 4])
    }
  }
}

function led(f) {
  const tilt = -0.4886
  const q = f.at(-2.8047, 2.84965, -1.5042, 0.05978)
  q.soft(0, -0.006, -0.012, 0.234, 0.133, 0.023, black, 0, tilt)
  q.soft(0, 0, 0, 0.22, 0.117, 0.006, 'glow #fff8ed', 0, tilt)
  for (const s of [-1, 1]) {
    q.beam([s * 0.087, 0.018, -0.023], [s * 0.087, -0.057, -0.066], 0.009, black)
    q.soft(s * 0.087, -0.057, -0.065, 0.014, 0.006, 0.025, black)
  }
  q.rod([-0.088, -0.057, -0.065], [0.088, -0.057, -0.065], 0.006, paint)
  // A loose charging cable coils beside the panel, clear of the aisle.
  const lead = [
    [0, -0.037, -0.023],
    [0.009, -0.051, -0.054],
    [0.018, -0.056, -0.078],
  ]
  for (let i = 0; i <= 26; i++) {
    const a = (i / 26) * 10.717 - 0.835
    lead.push([-0.035 + 0.071 * Math.sin(a), -0.056 + (0.0027 * i) / 26, -0.135 + 0.047 * Math.cos(a)])
  }
  for (let i = 1; i < lead.length; i++) q.rod(lead[i - 1], lead[i], 0.0048, black)
  const [x, , z] = lead.at(-1)
  q.soft(x, -0.054, z, 0.023, 0.009, 0.012, black, -0.62)
  q.light(0, 0.037, 0.079, 0.752, 2.871, '#ffcfa0', true)
  for (const side of [-1, 1]) q.light(side * 0.081, 0.045, 0.043, 0.37, 0.631, '#ffe1b5', true)
}
export function stillLife(world) {
  tabletop(world)
  const table = world.at(0, 0, 0, height)
  ceramic(table)
  vase(table.at(-3.16487, 3.03882))
  led(table)
}
