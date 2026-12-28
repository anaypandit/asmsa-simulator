import { pocket } from './sink.js'
import { half } from './model.js'

const china = 'glaze #f1efe8',
  chrome = 'brushed #c7cdce',
  satin = 'metal #b1b8b7'
const rubber = '#373939'

// Counter and bowl use the same datum at the bottom of the rim.
// The underside of the ceramic is visible from a low viewpoint.
function waste(f, wall) {
  f.trap(0, -0.109, -0.069, 0.04, 0.218, 0.178, chrome)
  f.cyl(0, -0.005, 0, 0.071, 0.016, satin)
  f.cyl(0, -0.066, 0, 0.047, 0.015, chrome)
  f.cylinder(0, -0.106, -(wall + 0.141) / 2, 0.04, wall - 0.141, 0.04, chrome, 0, half)
  f.cylinder(0, -0.106, -wall + 0.008, 0.081, 0.019, 0.081, satin, 0, half)
  f.cylinder(0, -0.106, -0.153, 0.05, 0.024, 0.05, satin, 0, half)
}

function mixer(f, length, handle) {
  f.cyl(0, 0.006, 0, 0.054, 0.012, chrome)
  f.cyl(0, 0.068, 0, 0.043, 0.121, chrome)
  f.cyl(0, 0.131, 0, 0.038, 0.012, satin)
  f.soft(0, 0.109, length * 0.478, 0.044, 0.026, length + 0.024, chrome, 0, -0.065)
  f.cyl(0, 0.099, length, 0.024, 0.025, chrome)
  f.cyl(0, 0.086, length, 0.02, 0.002, rubber)
  if (handle === 'pair') {
    for (const s of [-1, 1]) {
      f.cyl(0.101 * s, 0.024, 0, 0.042, 0.049, chrome)
      f.soft(0.121 * s, 0.051, 0, 0.079, 0.013, 0.027, satin)
      f.cyl(0.101 * s, 0.058, 0, 0.012, 0.002, s < 0 ? '#b14a37' : '#497596')
    }
  } else if (handle === 'sensor') {
    f.box(0, 0.057, 0.02, 0.018, 0.024, 0.005, rubber)
    f.cylinder(0, 0.057, 0.022, 0.009, 0.004, 0.009, 'glaze #345260', 0, half)
  } else {
    f.cyl(0, 0.14, 0, 0.038, 0.012, chrome)
    f.soft(0, 0.15, 0.03, 0.035, 0.012, 0.108, chrome, 0, -0.085)
    f.box(0, 0.14, 0.021, 0.017, 0.005, 0.005, '#5d7e9b')
  }
}

// The fixture frame lies on the worktop over the drain. The dimensions
// describe the insert. The surrounding counter is cut to the same rim.
export function lavatory(at, w, d, { oval = false, wall, handle, depth = 0.143, reach = 0.132 } = {}) {
  const f = pocket(at, w, d, depth, oval ? 'oval' : 'rectangle')
  const middle = -0.477 * depth,
    bottom = middle - 0.418 * depth
  if (oval) f.oval(0, middle, 0, w, depth, d, china)
  else f.vanity(0, middle, 0, w, depth, d, china)
  f.cyl(0, bottom + 0.001, 0, 0.055, 0.003, chrome)
  f.cyl(0, bottom + 0.003, 0, 0.036, 0.004, rubber)
  f.cyl(0, bottom + 0.006, 0, 0.032, 0.004, satin)
  const tap = f.at(0, -d * 0.5 - 0.039)
  mixer(tap, reach, handle)
  if (wall) waste(f.at(0, 0, 0, middle - 0.492 * depth), wall)
  return f
}

// Cast wall-hung unit. The rear of the deck and the small triangular
// brackets sit at the face of the wall. All offsets are local metres.
export function wallSink(f, w, d, top, options = {}) {
  const color = options.color || china
  const back = -d / 2
  const z = 0.044,
    cut = d - 0.161
  f.box(0, top - 0.025, 0, w, 0.05, d, color)
  f.box(0, top + 0.025, back + 0.015, w, 0.086, 0.03, color)
  f.soft(0, top - 0.056, d / 2 - 0.018, w, 0.076, 0.037, color)
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.019)
    f.soft(x, top - 0.066, -0.005, 0.039, 0.086, d - 0.014, color)
    f.box(x, top - 0.119, back + 0.024, 0.031, 0.182, 0.05, satin)
    f.rod([x, top - 0.18, back + 0.025], [x, top - 0.084, 0.016], 0.024, satin)
  }
  lavatory(f.at(0, z, 0, top), w - 0.103, cut, { wall: d / 2 + z, oval: true, ...options })
}
