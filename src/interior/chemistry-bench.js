import { half } from './model.js'
import { pocket } from './sink.js'

// DSC2_0131, with the neighbouring angle DSC2_0178 as a cross-check.
// All objects here are scenery. Dimensions, colours and the contents
// of the vessels are estimates from the silhouettes in the pictures.
const glass = 'glass #e8f6ff glassware',
  bright = 'brushed #dce1dc',
  pewter = 'metal #9e9282',
  enamel = 'glaze #e9e4cf',
  cream = '#efe9dc',
  cast = 'stone #725541',
  oxide = 'stone #5c4638',
  yellow = 'glaze #f5b736'

// Each branch tapers down towards a level pad. All three feet touch
// the resin. The centre casting and the threaded collar clear it.
function stand(f) {
  for (const [i, a] of [1.1604, 2.5306, -1.409].entries()) {
    const span = i === 2 ? 0.17 : 0.238
    const arm = f.at(0, 0, a)
    arm.footCast(span / 2, 0.0265, 0, span, 0.053, 0.039, cast)
    arm.beam([0.022, 0.051, 0], [span * 0.8, 0.033, 0], 0.003, cast, 0.019)
    arm.box(span * 0.91, 0.0009, 0, span * 0.154, 0.0018, 0.037, oxide)
  }
  f.cyl(0, 0.043, 0, 0.068, 0.029, cast)
  f.cyl(0, 0.057, 0, 0.054, 0.005, oxide)
  f.hexBase(0, 0.063, 0, 0.033, 0.008, 0.033, pewter, 0.51)
  f.bead(0, 0.069, 0, 0.024, 0.005, 0.024, 'metal #9a7d62')
  f.cyl(0, 0.467, 0, 0.014, 0.8, 'metal #8a7359')
  f.cyl(0, 0.871, 0, 0.014, 0.008, pewter)
  f.block(0, 0, 0.06, 0.06, 0.875)
}

// One spring clip at each end of a cast double clamp. Opening the two
// jaws leaves a real gap for the clear tube, seen from both sides.
function clip(f) {
  f.cylinder(0, 0, -0.034, 0.019, 0.032, 0.019, pewter, 0, half)
  for (const s of [-1, 1]) {
    const p = (x, y, z) => [s * x, y, z]
    f.beam(p(0, 0, -0.03), p(0.011, -0.042, -0.017), 0.014, bright, 0.011)
    f.beam(p(0.011, -0.042, -0.017), p(0.012, -0.052, 0.006), 0.011, bright, 0.013)
    f.beam(p(0.012, -0.052, 0.006), p(0.015, -0.042, 0.023), 0.011, bright, 0.013)
    f.rod(p(0.012, -0.035, -0.005), p(0.012, -0.061, 0.008), 0.009, 'rubber #65594b')
    f.beam(p(0, 0, -0.033), p(0.038, 0.062, -0.058), 0.011, bright, 0.016)
    f.soft(...p(0.04, 0.064, -0.059), 0.039, 0.014, 0.025, pewter, 0, 0, -s * 0.544)
  }
  f.rod([-0.014, -0.042, -0.021], [0.014, -0.042, -0.021], 0.009, pewter)
}
function clamp(f) {
  f.soft(0, 0, 0, 0.055, 0.048, 0.051, 'metal #96836f')
  f.cylinder(0, 0, -0.035, 0.009, 0.037, 0.009, pewter, 0, half)
  f.soft(0, 0, -0.056, 0.053, 0.014, 0.011, oxide, 0, 0, 0.544)
  for (const [x, z] of [
    [-0.18, 0.063],
    [0.248, 0.103],
  ]) {
    f.beam([0, 0, 0], [x, 0, z - 0.043], 0.027, bright, 0.014)
    f.beam([0, -0.009, 0], [x, -0.01, z - 0.043], 0.008, pewter, 0.016)
    clip(f.at(x, z))
  }
}

function flask(f) {
  f.conicalFlask(0, 0.0544, 0, 0.064, 0.1088, 0.064, glass)
  f.sample(0, 0.0273, 0, 0.0608, 0.0497, 0.0608, 'glaze #f6d849')
  f.bead(0, 0.1065, 0, 0.0308, 0.0048, 0.0308, glass)
  for (let i = 0; i < 3; i++) {
    const q = f.at(0, 0, 2.847)
    const h = 0.041 + i * 0.012
    q.box(0, h, 0.0229 - i * 0.0035, 0.012, 0.00092, 0.0011, cream)
  }
  f.block(0, 0, 0.065, 0.065, 0.109)
}

function graduated(f) {
  f.hexBase(0, 0.004, 0, 0.106, 0.008, 0.106, yellow, 0.075)
  f.cyl(0, 0.019, 0, 0.036, 0.024, yellow)
  f.bead(0, 0.031, 0, 0.037, 0.004, 0.037, yellow)
  f.measure(0, 0.142, 0, 0.032, 0.221, 0.032, glass)
  for (let i = 0; i <= 40; i++) {
    const major = i % 5 === 0
    const tick = f.at(0, 0, Math.PI + 0.342)
    tick.box(
      -0.005,
      0.043 + i * 0.0045,
      0.0124,
      major ? 0.011 : 0.005,
      major ? 0.0011 : 0.00062,
      0.0007,
      '#b7ad95',
      -0.348,
    )
  }
  f.block(0, 0, 0.04, 0.04, 0.253)
}

function dropper(f) {
  f.bottle(0, 0.046, 0, 0.054, 0.092, 0.054, 'glaze #a97c20')
  f.sleeve(0, 0.041, 0, 0.0547, 0.05, 0.0547, '#f5e8d6')
  const label = f.at(0, 0, Math.PI - 0.503)
  for (const u of [-0.006, 0.006])
    for (const y of [-0.006, 0.006])
      label.box(
        u,
        0.041 + y,
        0.0273,
        0.016,
        0.00175,
        0.0011,
        '#c44c3a',
        u * 21,
        0,
        Math.sign(u * y) * -0.773,
      )
  f.cyl(0, 0.099, 0, 0.043, 0.022, enamel)
  f.cyl(0, 0.114, 0, 0.013, 0.011, cream)
  f.soft(0, 0.111, 0.018, 0.013, 0.016, 0.009, enamel)
  f.cylinder(0, 0.124, 0.012, 0.041, 0.012, 0.041, enamel, 0, -0.536)
  f.cylinder(0, 0.132, 0.009, 0.014, 0.011, 0.014, cream, 0, -0.536)
  f.block(0, 0, 0.055, 0.055, 0.14)
}

// Camera-facing scale, open collar and a separate handle. The rod and
// the narrow lower glass stem are on the same axis all the way down.
function tube(f, short = false) {
  const h = short ? 0.258 : 0.268
  f.cyl(0, h + 0.313, 0, 0.016, 0.59, glass)
  f.cyl(0, h + 0.314, 0, 0.007, 0.589, '#eae6d9')
  const scale = f.at(0, 0, Math.PI + (short ? -0.59 : 0), h)
  scale.box(0, 0.309, 0.0065, 0.0067, 0.556, 0.0011, '#e5e0cf')
  for (let i = 1; i <= 58; i++) {
    const major = i % 5 === 0
    scale.box(0.002, 0.027 + i * 0.00942, 0.0072, major ? 0.008 : 0.0032, 0.00088, 0.0007, '#6e6e61')
  }
  f.bead(0, h + 0.609, 0, 0.021, 0.006, 0.021, glass)
  f.cyl(0, h - 0.062, 0, 0.011, 0.105, glass)
  f.cyl(0, h - 0.143, 0, 0.0064, 0.06, glass)
  f.cyl(0, h - 0.115, 0, 0.008, 0.005, enamel)
  f.cyl(0, h, 0, 0.019, 0.048, glass)
  scale.rod([-0.036, 0, 0], [0.034, 0, 0], 0.022, enamel)
  scale.rod([0.032, 0, 0], [0.043, 0, 0], 0.022, 'glaze #e36731')
  scale.rod([-0.033, 0, 0], [-0.022, 0, 0], 0.027, cream)
  for (let i = 0; i < 6; i++) scale.rod([i * 0.003 + 0.003, 0, 0], [i * 0.003 + 0.004, 0, 0], 0.024, cream)
  f.block(0, 0, 0.018, 0.018, h + 0.613, 0, h - 0.172)
}

// A folded sheet under the glass and a curled edge at its near side.
// The per-vertex folds are geometry, including in the free walk.
function cloth(f) {
  const cols = 27,
    rows = 9
  function vertex(i, j) {
    const x = i / cols,
      z = j / rows,
      crease = x + 0.139 * z
    const peak = (k, s) => Math.exp(-(((crease - k) / s) ** 2))
    const ripple = (0.027 * peak(0.548, 0.056) + 0.008 * peak(0.319, 0.028)) * (1 - z) ** 4
    const drift = 0.0022 * Math.sin(5.83 * i + 1.3 * j)
    const side = i === 0 || i === cols
    const seam = (j === 0 ? 0.0027 : side ? 0.001 : 0) * Math.sin(0.82 * i + 0.533 * j)
    return [
      0.386 * (x - 0.5) + drift * 0.267,
      0.004 + ripple + 0.0006 * Math.sin(i * 1.192 - j * 0.38) + Math.abs(seam),
      0.303 * (z - 0.5) + seam,
    ]
  }
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const a = vertex(i, j),
        b = vertex(i + 1, j),
        c = vertex(i + 1, j + 1),
        d = vertex(i, j + 1)
      f.poly([a, d, c], cream)
      f.poly([a, c, b], cream)
      if (!j) f.poly([b, [b[0], 0, b[2]], [a[0], 0, a[2]], a], '#e0dacf')
    }
  }
  f.box(0, 0.0015, 0, 0.383, 0.003, 0.3, '#ebe9de')
}

function notes(f) {
  f.box(0, 0.0016, 0, 0.216, 0.0032, 0.278, cream)
  for (let j = 0; j < 15; j++) {
    const a = j % 3 === 0
    f.box(-0.018, 0.00342, j * 0.013 - 0.101, a ? 0.123 : 0.159, 0.0003, a ? 0.0016 : 0.00073, '#737172')
  }
  f.rod([0.02, 0.007, 0.073], [0.194, 0.007, 0.094], 0.008, yellow)
  for (let i = 0; i < 4; i++) {
    const x = 0.06 + 0.006 * i
    f.rod([x, 0.007, 0.067 + x * 0.121], [x + 0.004, 0.007, 0.067 + x * 0.121], 0.0098, bright)
  }
}

function sinkEdge(f) {
  const h = 0.153
  // Leave the base cabinetry and slab supporting all four flanges.
  const g = pocket(f.at(0, 0, Math.PI), 0.656, 0.173, h)
  g.basin(0, -0.431 * h, 0, 0.656, h, 0.173, 'resin #393534')
  g.cyl(0, -0.874 * h, 0, 0.048, 0.012, pewter)
  g.cyl(0, -0.832 * h, 0, 0.037, 0.002, oxide)
  const tap = g.at(-0.301, -0.125, 1.002)
  tap.cyl(0, 0.007, 0, 0.071, 0.014, pewter)
  tap.cyl(0, 0.07, 0, 0.039, 0.127, 'brushed #b4a987')
  tap.spout(0, 0.3225, 0.08765, 0.032, 0.645, 0.202, 'brushed #baaf8d')
  tap.cyl(0, 0.125, 0, 0.044, 0.062, 'metal #cab999')
  tap.rod([0, 0.117, 0], [0.043, 0.09, 0.028], 0.014, pewter)
  tap.cyl(0, 0.515, 0.1753, 0.041, 0.054, pewter)
  tap.block(0, 0.08, 0.092, 0.242, 0.645)
}

export function studyBench(top) {
  sinkEdge(top.at(0.431, -0.308))
  notes(top.at(1.019, 0.203, -0.082))
  const fold = top.at(0.83, -0.006, -0.193)
  for (let i = 0; i < 3; i++) fold.soft(0, 0.001 + i * 0.00194, 0, 0.153, 0.002, 0.147, cream, 0.012 * i)
  cloth(top.at(0.357, 0.136, 0.125))
  const mount = top.at(0.58, 0.068)
  stand(mount)
  clamp(mount.at(0, 0, 0, 0.752))
  graduated(mount.at(0.248, 0.103, 0, 0.0004))
  tube(mount.at(0.248, 0.103), true)
  const centre = mount.at(-0.18, 0.063)
  flask(centre.at(0, 0, 0, 0.004))
  tube(centre)
  dropper(top.at(-0.041, -0.016))
  // Two standing visitors. These are not additional seats or obstacles.
  const here = (x, z, angle) => {
    const [u, v] = centre.point(x, z)
    return {
      room: top.room.id,
      style: 'chemistry',
      x: u,
      z: v,
      y: 0,
      a: Math.PI + angle,
      glassX: centre.x,
      glassZ: centre.z,
      slab: top.y,
    }
  }
  top.model.chemists = [here(0.199, 0.655, 0.153), here(-0.424, 0.666, -0.275)]
}

// Rounded glassware and the small yellow stands are visible through
// the first cupboard. The count on each shelf is inferred.
export function windowDishes(f, w, rnd, chemistry, row) {
  const n = w > 1 ? 4 : 2
  for (let j = 0; j < n; j++) {
    const side = f.at(((j - (n - 1) / 2) * (w - 0.142)) / n, -0.206 + 0.032 * rnd())
    if ((!row && j === 0) || (row === 1 && j > 1)) {
      side.bowl(0, 0.036, 0, 0.263, 0.072, 0.257, enamel)
      side.bowl(0, 0.049, 0, 0.263, 0.072, 0.257, cream)
    } else if (row === 2) {
      for (const u of [-0.077, 0.075]) {
        // A glass lying on its side with its base facing the aisle.
        side.measure(u, 0.065, 0, 0.13, 0.221, 0.13, glass, 0.04 * rnd(), -half)
      }
    } else {
      for (const u of [-0.079, 0.078]) {
        const h = 0.147 + 0.064 * rnd()
        side.conicalFlask(u, h / 2, 0, h * 0.59, h, h * 0.59, glass)
        if (row === 1) side.hexBase(u, 0.01, 0.092, 0.082, 0.02, 0.082, yellow, 0.24)
      }
    }
  }
}

export function dryingGlass(f) {
  for (const [i, j] of [
    [0, 1],
    [0, 2],
    [1, 0],
    [1, 3],
    [2, 1],
    [2, 2],
    [3, 0],
    [3, 2],
    [3, 3],
  ]) {
    const g = f.at((j - 1.5) * 0.124, 0.103, 0, (i - 1.5) * 0.153 + 0.0675)
    // The bore follows the slope of the peg and ends above its tip.
    g.measure(0, 0, 0, 0.076, 0.164, 0.076, glass, 0, Math.PI + Math.atan2(0.128, 0.096))
  }
}
