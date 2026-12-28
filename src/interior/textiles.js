import { PlaneGeometry, SphereGeometry } from 'three'

const { abs, cos, sin, PI } = Math
const arc = PI * 0.5

// Unit-width surfaces use the panel's X and Y for width and length.
// Displacement along its normal remains in metres. This lets a short
// throw and a long coverlet wrap a mattress with the same bend radius.
function quilt(x, y, runner) {
  const a = abs(x * 2),
    side = Math.sign(x),
    v = 0.5 - y
  const r = runner ? 0.071 : 0.061
  const bend = Math.max(0, Math.min(1, (a - 0.6) / 0.14))
  const drop = Math.max(0, (a - 0.74) / 0.26)
  const edge = runner ? 0.46 : 0.451
  const along = 8.3 * v + side * 1.69
  const wave = sin(2.8 * along + 0.35 * sin(along)) + 0.38 * sin(6.5 * along - x)
  const flare = drop * (0.011 + 0.008 * wave)
  const u = side * (edge * Math.min(1, a / 0.6) + r * sin(arc * bend) + flare)
  // A lightly compressed pad with broad quilting, bias creases, and
  // shorter wrinkles where the fabric turns over the mattress seam.
  const diagonal = sin(13 * x + 19 * y + 1.77 * sin(13 * y + x))
  const fold = sin(37 * x - 6 * y + 2 * sin(13 * y)) * 0.0028 + 0.0031 * diagonal
  const loft = (1 - a * a) * (0.006 + 0.0025 * sin(along)) + a * a * 0.005 * wave
  const rim = Math.pow(abs(y * 2), 13)
  const z =
    (loft + fold) * (1 - drop) -
    r * (1 - cos(arc * bend)) -
    drop * ((runner ? 0.269 : 0.238) + 0.014 * wave) -
    rim * (runner ? 0.019 : 0.048)
  return [u, y + 0.004 * sin(13 * x + v) + 0.014 * rim * sin(x * 6), z]
}

function gathered(x, y, hand) {
  const u = 0.5 + hand * x,
    v = 0.5 - y
  // The leading edge arcs diagonally from the rod to a gathered tie.
  // Keep the pleats on the same cloth coordinates as the opening narrows.
  const t = Math.min(1, v / 0.844)
  const tail = Math.max(0, (v - 0.844) / 0.156)
  // Ease into the tie with a continuous tangent so the diagonal
  // weave does not reverse just above the narrowest part.
  const inside =
    0.023 +
    0.832 * (0.36 * t + 0.64 * t * t + 1.64 * (Math.max(0, t - 0.86) / 0.14) ** 2 * (1 - t)) -
    0.026 * tail * tail
  const outside = 0.985 - 0.034 * t * t * (3 - 2 * t) + 0.013 * tail * tail
  const gathered = inside + (outside - inside) * u
  const phase = 2 * PI * (11 * u + 0.21 * sin(15 * u + 4 * v) + 0.048 * cos(18 * v))
  const fold = (0.024 * sin(phase) + 0.005 * cos(phase * 2)) * (outside - inside)
  const depth = 0.017 + 0.036 * sin(t * PI) + fold + 0.008 * tail * sin(21 * u)
  return [hand * (gathered - 0.5), y + 0.004 * tail * tail * cos(phase), depth]
}

function cushion() {
  // Flatten the equator to a sewn edge and soften the four corners.
  const geo = new SphereGeometry(0.5, 32, 18)
  const p = geo.attributes.position
  const ease = (v, n) => Math.sign(v) * Math.pow(abs(v), n)
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) * 2,
      y = p.getY(i) * 2,
      z = p.getZ(i) * 2
    const a = Math.atan2(x, z)
    if (abs(y) > 0.999999) {
      p.setXYZ(i, 0, 0.437 * y, 0)
      continue
    }
    const lip = Math.exp(-y * y * 38)
    const taper = Math.pow(1 - y * y, 0.214)
    const wrinkle = 0.033 * cos(17 * a + 2 * y) + 0.022 * sin(24 * a + y * 6)
    const scale = 0.483 * taper * (1 + lip * 0.032 + wrinkle * (1 - abs(y)))
    const loft = 1 - 0.126 * y * y * y * y + (1 - abs(y)) * (0.1 * cos(4 * a) + wrinkle)
    p.setXYZ(i, ease(sin(a), 0.39) * scale, ease(y, 0.843) * 0.5 * loft, ease(cos(a), 0.39) * scale)
  }
  // Spread a printed pattern over the two broad faces. Uniform
  // angular UVs would stretch a small ring across the whole cushion.
  const uv = geo.attributes.uv
  for (let i = 0; i < p.count; i++) {
    const u = uv.getX(i)
    const side = u < 0.5 ? 0.25 : 0.75
    const sign = u < 0.5 ? 1 : -1
    const x = p.getX(i),
      y = p.getY(i)
    const spread = (1 - 0.4 * Math.abs(2 * y) ** 3) * 0.858
    uv.setXY(i, u + spread * (side + sign * x * 0.49 - u), uv.getY(i) * 0.19 + 0.81 * (0.5 + y))
  }
  geo.computeVertexNormals()
  // The spherical UV seam keeps separate texture coordinates. Weld
  // its lighting normals as well as those at the two gathered poles.
  const n = geo.attributes.normal
  for (let j = 0; j <= 18; j++) {
    const l = j * 33,
      r = l + 32
    if (!j || j === 18) {
      for (let i = l; i <= r; i++) n.setXYZ(i, 0, j === 0 ? 1 : -1, 0)
      continue
    }
    const x = n.getX(l) + n.getX(r),
      y = n.getY(l) + n.getY(r),
      z = n.getZ(l) + n.getZ(r)
    const d = Math.hypot(x, y, z) || 1
    for (const i of [l, r]) n.setXYZ(i, x / d, y / d, z / d)
    p.setXYZ(r, p.getX(l), p.getY(l), p.getZ(l))
  }
  return geo
}

// A shirt folded over a chair back. Roll the top over the seat rail
// and let both edges flare slightly below the seat.
function chairBack(x, y) {
  const t = 0.5 - y,
    u = x * 2
  const a = Math.min(t / 0.21, 1) * PI
  const pleat = 0.012 * sin(29 * x + 4 * y) + 0.006 * cos(59 * x - 8 * y) + 0.006 * sin(11 * x - 3 * y)
  const hem = t ** 8 * (0.014 * sin(13 * u) + 0.014 * cos(4 * u))
  return [
    x * (1 - 0.041 * t + 0.031 * sin(7 * y + 2 * x)) + 0.015 * t * sin(11 * y + 2 * x),
    0.362 + 0.095 * sin(a) - Math.max(0, t - 0.21) * 1.105 + hem,
    -0.058 * cos(a) + t * (0.032 + pleat * 1.64) + pleat * 0.3 + 0.012 * sin(PI * t),
  ]
}

export function textileGeometry(style) {
  if (style === 'pillow') return cushion()
  if (style === 'toss') {
    // Two gently puffed faces meet along a sewn square. Keep the print
    // attached to the cloth as it gathers near the corners.
    const surface = new PlaneGeometry(1, 1, 32, 32)
    const p = surface.attributes.position
    for (let i = 0; i < p.count; i++) {
      const u = 2 * p.getX(i),
        v = 2 * p.getY(i),
        U = u * u,
        V = v * v
      const crease = 0.017 * sin(13 * u + 3 * v) + 0.009 * sin(27 * v + 2 * u) + 0.014 * sin(8 * v + 14 * u)
      const x = u * 0.5 * (0.929 + 0.071 * V)
      const y = v * 0.5 * (0.924 + 0.076 * U) - 0.037 * (1 - U) * V
      const z =
        Math.sqrt(Math.max(0, (1 - U) * (1 - V))) *
        (0.477 + crease - 0.051 * Math.exp(-38 * (u + 0.24 * v) ** 2))
      p.setXYZ(i, x, y, z)
    }
    surface.computeVertexNormals()
    return surface
  }
  if (style === 'leaf') {
    // A page resting against the binding. The long outer corner falls
    // back toward the book, keeping the whole sheet attached at x=0.
    const paper = new PlaneGeometry(1, 1, 24, 8)
    const p = paper.attributes.position
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) + 0.5,
        v = p.getY(i),
        k = 0.645 + 0.132 * v
      p.setXYZ(
        i,
        u * (0.168 + k * u * 0.827),
        v,
        0.17 * (u - 0.332 * u * u - 0.18 * u ** 3 + 0.075 * v * u),
      )
    }
    paper.computeVertexNormals()
    return paper
  }
  const curtain = style === 'gather-l' || style === 'gather-r'
  const geo = curtain
    ? new PlaneGeometry(1, 1, 72, 24)
    : new PlaneGeometry(1, 1, 40, style === 'throw' ? 14 : 36)
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i)
    const xyz =
      style === 'shirt'
        ? chairBack(x, y)
        : curtain
          ? gathered(x, y, style === 'gather-r' ? 1 : -1)
          : quilt(x, y, style === 'throw')
    p.setXYZ(i, ...xyz)
  }
  geo.computeVertexNormals()
  return geo
}
