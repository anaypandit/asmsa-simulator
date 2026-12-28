import { diningFront, diningLights } from '../layout.js'
import { loungeHeight, loungeProfile } from '../roofs.js'
import { half, sequence } from './model.js'
import { steel } from './furniture.js'
import { diningDuct } from './dining-details.js'
import { diningBeam, libraryOverhang } from './reading-bay.js'

const iron = 'metal #46423d'
const flange = 'metal #655f55'
const sides = [-1, 1]

// The courtyard frame has two door pairs. Their transoms split into
// narrower lights than the central run. Cut every staggered rail at its
// own two mullions instead of leaving gaps at the edges of the doors.
function endWall(f) {
  const face = diningFront.x - f.x
  const span = diningFront.width
  const panes = f.model.windows
    .filter((p) => p.room === f.room.id && Math.abs(p.x - diningFront.x) < 0.01)
    .sort((a, b) => a.z - b.z)
  let index = 0
  for (const pane of panes) {
    const n = Math.round(pane.w / (span / diningLights.length))
    const pitch = (pane.w - 0.058) / n
    for (let i = 0; i < n; i++) {
      const z = pane.z - f.z + pitch * (i + 0.5 - n / 2)
      for (const rail of diningLights[index++].rails) {
        f.box(face + 0.089, rail, z, 0.113, 0.046, pitch, 'metal #5b594e')
        f.box(face + 0.148, rail + 0.018, z, 0.013, 0.014, pitch, steel)
      }
    }
  }
  for (const z of diningFront.posts.slice(1, -1)) {
    const q = f.at(face + 0.187, z - f.z, half)
    q.cyl(0, 4.046, 0, 0.242, 8.092, flange)
    q.block(0, 0, 0.242, 0.242, 8.092, 0, 0, 'wall')
    q.cyl(0, 0.055, 0, 0.28, 0.11, iron)
    q.box(0, 8.05, 0, 0.32, 0.072, 0.283, iron)
    for (const s of sides) {
      q.box(s * 0.192, 8.018, 0.04, 0.117, 0.076, 0.119, iron)
      for (const d of [-0.027, 0.027])
        q.cylinder(s * 0.192 + d, 8.018, 0.109, 0.034, 0.026, 0.034, steel, 0, half)
    }
    for (const s of sides) {
      const plate = q.at(s * 0.169, 0.124)
      plate.box(0, 3.164, 0, 0.105, 0.194, 0.02, iron)
      for (const h of [3.1, 3.163, 3.226]) plate.cylinder(0, h, 0.015, 0.028, 0.017, 0.028, steel, 0, half)
    }
  }
  // Keep the fixed portion of each closer on the stationary transom.
  for (const door of diningFront.doors) {
    const q = f.at(face + 0.055, door - f.z, half)
    for (const s of sides) {
      const x = s * (diningFront.clear / 2 - 0.256)
      const y = diningFront.doorHead + 0.044
      q.box(x, y, 0.147, 0.292, 0.074, 0.074, flange)
      q.beam([x, y, 0.167], [x - 0.194 * s, y - 0.029, 0.061], 0.019, iron)
    }
  }
  f.box(face + 0.191, 3.173, 0, 0.23, 0.205, span - 0.17, iron)
  f.box(face + 0.153, 8.047, 0, 0.175, 0.057, span - 0.305, steel)
  f.rod([face + 0.119, 7.979, -7.246], [face + 0.119, 7.979, 7.246], 0.049, flange)
  for (const y of [3.066, 3.278]) f.box(face + 0.177, y, 0, 0.291, 0.027, span - 0.102, flange)
  f.box(face + 0.317, 3.16, 0, 0.022, 0.021, span - 0.284, steel)
  sequence(-span / 2 + 0.626, span / 2 - 0.626, 13, (z) => {
    const axis = (t) => [face + 0.364 + 0.88 * t, 3.158 - 0.475 * t, z]
    f.rod(axis(-0.086), axis(0.076), 0.108, iron)
    f.rod(axis(0.075), axis(0.086), 0.107, steel)
    f.rod(axis(0.085), axis(0.089), 0.078, 'glow #ffeaba')
  })
}

// The boards run across the slope, perpendicular to the smaller steel
// members. Fit the deck to each measured break in the roof profile.
function boards(f, cuts, edge, top) {
  for (let i = 1; i < cuts.length; i++) {
    const a = cuts[i - 1],
      b = cuts[i]
    const point = (x, s) => [x, top(x), edge(s, x) + s * 0.029]
    f.poly([point(a, -1), point(b, -1), point(b, 1), point(a, 1)], f.room.ceiling)
    const pitch = Math.atan2(top(a) - top(b), b - a)
    const n = Math.ceil((b - a) / 0.624)
    const step = (b - a) / n
    for (let j = 0; j < n; j++) {
      const x = a + (j + 0.5) * step
      const center = (edge(1, x) + edge(-1, x)) / 2
      const width = edge(1, x) - edge(-1, x)
      f.box(
        x,
        top(x) - 0.013,
        center,
        width + 0.033,
        0.03,
        step / Math.cos(pitch) + 0.003,
        f.room.ceiling,
        half,
        pitch,
      )
      // Narrow, recessed seams read even from the opposite wall.
      if (step > 0.3)
        for (const k of [-2, -1, 0, 1]) {
          const seam = x + (step * k) / 4
          f.box(seam, top(seam) - 0.028, center, width - 0.037, 0.006, 0.012, '#663d20', half, pitch)
        }
    }
  }
}

// Each transverse girder frames a bay with five smaller joists.
// Leave the deep web visible between the two steel flanges.
function joists(f, frames, cuts, top) {
  for (let j = 1; j < frames.length; j++) {
    const x = frames[j - 1] + 0.041,
      y = frames[j] - 0.041
    const run = [x, ...cuts.filter((t) => t > x && t < y), y]
    for (const z of [-4.551, -2.276, 0, 2.276, 4.551]) {
      for (let i = 1; i < run.length; i++) {
        const a = run[i - 1],
          b = run[i]
        const chord = (drop, width, height, mat) =>
          f.beam([a, top(a) - drop, z], [b, top(b) - drop, z], width, mat, height)
        chord(0.128, 0.048, 0.202, iron)
        chord(0.226, 0.12, 0.02, flange)
        chord(0.051, 0.129, 0.03, iron)
      }
    }
  }
}

// Cut the upper wall boards to the same roof profile as the joists.
// The final long bay spans two changes in slope.
function panelBoards(f, width, bottom) {
  const limit = width / 2
  const c = Math.cos(f.a)
  const breaks = loungeProfile.map(([x]) => (x - f.x) / c).filter((x) => Math.abs(x) < limit)
  const run = [-limit, ...breaks, limit]
  const head = (x) => loungeHeight(f.x + x * c) - f.model.floor.base - 0.212
  const wood = 'slats #99572b'
  for (const s of sides) {
    const z = s * 0.0285
    for (let i = 1; i < run.length; i++) {
      const a = run[i - 1],
        b = run[i]
      f.poly(
        [
          [a, bottom, z],
          [b, bottom, z],
          [b, head(b), z],
          [a, head(a), z],
        ],
        wood,
      )
    }
    const x = s * limit
    f.poly(
      [
        [x, bottom, z],
        [x, bottom, -z],
        [x, head(x), -z],
        [x, head(x), z],
      ],
      wood,
    )
  }
}

function sidePanel(f, len, s) {
  // Recess the boards behind the faces of the cylindrical uprights.
  panelBoards(f.at(0, -s * 0.03), len - 0.105, 3.232)
  f.box(0, 3.159, -s * 0.12, len - 0.088, 0.185, 0.147, iron)
  f.box(0, 3.269, -s * 0.095, len - 0.183, 0.044, 0.053, 'glow #ffcd7a')
  f.box(0, 3.269, -s * 0.123, len - 0.211, 0.012, 0.009, 'glow #ffe8ab')
  f.box(0, 3.132, -s * 0.205, len - 0.174, 0.016, 0.028, steel)
  f.box(0, 3.053, -s * 0.109, len - 0.167, 0.029, 0.229, flange)
  f.box(0, 3.029, -s * 0.041, len - 0.188, 0.021, 0.044, 'glow #ffe2a3')
  sequence(-len / 2 + 0.395, len / 2 - 0.395, Math.round(len / 1.39) + 1, (x) => {
    f.box(x, 3.125, -s * 0.251, 0.053, 0.043, 0.108, iron)
    f.cylinder(x, 3.083, -s * 0.329, 0.098, 0.157, 0.098, iron, 0, s * 0.832)
    f.cylinder(x, 3.032, -s * 0.386, 0.103, 0.017, 0.103, steel, 0, s * 0.832)
    f.cylinder(x, 3.024, -s * 0.394, 0.077, 0.009, 0.077, 'glow #fff3cd', 0, s * 0.832)
  })
  f.box(0, 5.356, -s * 0.102, len - 0.165, 0.106, 0.114, iron)
  f.box(0, 5.299, -s * 0.131, len - 0.182, 0.024, 0.185, flange)
  for (const j of sides) {
    const u = j * (len / 2 - 0.169)
    f.box(u, 3.151, -s * 0.206, 0.106, 0.197, 0.022, iron)
    for (const y of [3.091, 3.156, 3.221]) f.cylinder(u, y, -s * 0.226, 0.026, 0.021, 0.026, steel, 0, half)
    const e = j * (len / 2 - 0.09)
    f.poly(
      [
        [e, 5.303, -s * 0.122],
        [e - j * 0.24, 5.303, -s * 0.122],
        [e, 5.117, -s * 0.122],
      ],
      iron,
    )
    f.light(j * 1.426, 3.09, -s * 0.46, 2.983, 0.57)
  }
}

// A small bright core is glimpsed between staggered tiers of overlapping
// brushed leaves. Flatter upper leaves shade the narrow, folded skirt.
function pendant(f, drop) {
  const cap = 'metal #756f62'
  f.cyl(0, drop - 0.036, 0, 0.12, 0.074, cap)
  f.rod([0, drop - 0.042, 0], [0, 0.024, 0], 0.009, iron)
  for (let j = 0; j < 3; j++) {
    const g = f.at(0, 0, (j * 2 * Math.PI) / 3)
    g.rod([0, drop - 0.039, 0.037], [0, 0.181, 0.151], 0.004, cap)
  }
  f.cyl(0, 0.257, 0, 0.148, 0.055, cap)
  f.ball(0, 0.002, 0, 0.241, 0.377, 0.241, 'glow #fff2b1')
  f.cyl(0, -0.198, 0, 0.169, 0.109, 'glow #ffedaa')
  const plates = [
    [0.105, 0.242, -1.08, 0.121],
    [0.159, 0.207, -1.02, 0.137],
    [0.211, 0.166, -1.046, 0.141],
    [0.242, 0.109, -1.015, 0.139],
    [0.259, 0.045, -0.924, 0.131],
    [0.256, -0.018, -0.858, 0.117],
    [0.232, -0.094, 0.576, 0.146],
    [0.192, -0.164, 0.478, 0.141],
    [0.123, -0.222, 0.386, 0.127],
  ]
  for (const [tier, [radius, y, angle, length]] of plates.entries()) {
    const width = tier < 6 ? radius * 0.73 + 0.017 : radius * 0.654 + 0.008
    for (let i = 0; i < 8; i++) {
      const q = f.at(0, 0, ((i + (tier % 2) / 2) * Math.PI) / 4 + 0.083)
      // Each row seats on the curved frame inside the leaves.
      if (tier > 0 && i % 2 === 0) {
        const [prev, height] = plates[tier - 1]
        const rib = f.at(0, 0, (i * Math.PI) / 4 + 0.241)
        rib.beam([0, height, prev - 0.022], [0, y, radius - 0.022], 0.009, cap)
      }
      const finish = ['metal #ebdfc2', 'metal #b9a787', 'metal #f7e6ba'][(i + tier) % 3]
      q.reflector(0, y, radius, width, length, 0.029, finish, 0, angle)
      if (tier > 0 && tier < 6) {
        // A line of reflected light follows the underside of the fold.
        const t = -0.29 * length
        q.reflector(
          0,
          y + t * Math.cos(angle) - 0.002 * Math.sin(angle),
          radius + t * Math.sin(angle) + 0.002 * Math.cos(angle),
          width * 0.721,
          length * 0.155,
          0.014,
          'glow #fff2cb',
          0,
          angle,
        )
      }
    }
  }
  f.light(0, -0.2, 0, 3.94, 1.21)
}

export function diningRoof(f, w) {
  const hw = w / 2
  const flare = (s) => diningFront.width / 2 + s * diningFront.center - 5.64
  const sideZ = (s, x) => s * (5.64 + (flare(s) * (hw - x)) / w) - f.z
  const top = (x) => loungeHeight(f.x + x) - f.model.floor.base - 0.201
  const section = [-hw, ...loungeProfile.map(([x]) => x - f.x).filter((x) => x > -hw && x < hw), hw]
  endWall(f)
  boards(f, section, sideZ, top)
  // The bay nearest the library is noticeably deeper in the two
  // interior photographs. The first two runs are approximately equal.
  const face = hw - libraryOverhang
  const frames = [-hw + 0.15, -3.297, 0.885, face - 0.862]
  frames.forEach((x, j) => {
    const span = sideZ(1, x) - sideZ(-1, x) - 0.09
    const H = top(x)
    f.box(x, H - 0.204, 0, 0.095, 0.364, span, iron)
    for (const dh of [0.048, 0.365]) f.box(x, H - dh, 0, 0.219, 0.043, span, flange)
    for (const s of sides) {
      const z = sideZ(s, x) - s * (j === 3 ? 0.36 : 0.201)
      f.cyl(x, (H - 0.355) / 2, z, 0.239, H - 0.349, flange)
      f.cyl(x, 0.029, z, 0.257, 0.058, iron)
      f.box(x, H - 0.403, z, 0.247, 0.044, 0.258, flange)
      f.block(x, z, 0.242, 0.242, H, 0, 0, 'wall')
      if (j === 3) {
        const a = s * Math.atan2(flare(s), w)
        const q = f.at(x + 0.401, sideZ(s, x + 0.401) - s * 0.133, a)
        panelBoards(q, 0.928, 3.162)
        q.box(-0.436, (H + 3.161) / 2, -s * 0.041, 0.081, H - 3.171, 0.075, iron)
        for (const y of [3.159, 5.356, H - 0.364]) q.box(0, y, -s * 0.086, 0.936, 0.151, 0.188, iron)
      } else {
        const mid = (x + frames[j + 1]) / 2
        const a = s * Math.atan2(flare(s), w)
        const q = f.at(mid, sideZ(s, mid) - s * 0.104, a)
        const panel = (frames[j + 1] - x) / Math.cos(a)
        sidePanel(q, panel, s)
      }
    }
  })
  joists(f, [...frames, face], section, top)
  for (const s of sides) {
    const front = [-hw + 0.162, top(-hw + 0.162) - 1.537, s * 5.784]
    const back = [face - 0.041, top(face - 0.041) - 1.041, s * 4.823]
    diningDuct(f, front, back, s, top)
    // Approximate centers fitted to the two opposite dining views.
    for (const [x, y, z] of [
      [-5.406, 5.612, 2.63],
      [-1.3, 5.567, 2.647],
      [3.029, 5.293, 2.619],
    ])
      pendant(f.at(x, s * z, 0, y), top(x) - y - 0.024)
  }
  diningBeam(f.at(face, -f.z, -half))
  return { hw, sideZ, flare }
}
