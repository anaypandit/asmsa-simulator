import { archPoint, chapelBays, chapelRibs, rearLancet, sideLancet, tracery, courtDoor } from '../lancet.js'
import { half, seed, sequence } from './model.js'
import { luncheon } from './luncheon.js'
import {
  deckOutline,
  ceilingBlocks,
  galleryFront,
  galleryBend,
  galleryDoors,
  bridgeDoor,
  passageDoor,
  passageWidth,
} from './vault-stair.js'

// Selig Auditorium. East Harding's photographs show the wood gallery
// beneath the cross gable and the circular window above the presentation
// end. The ribs fit two photographs of the completed gallery.
// The room offsets below are in metres from the centre of the nave.
const cream = 'plaster #eeeae2'
const pale = 'plaster #f5f2eb'
const stone = 'stone #767a70'
const fillet = '#d9d2c7'
const brass = 'metal #ba9451'
const gilt = 'metal #d1a451'
const black = 'metal #28292d'
const glass = 'view #dce3e4'
const walnut = 'oak #795238'
const offWhite = '#fbf9f2'
const front = 10.078,
  spring = 4.405,
  radius = 5.127
const signs = [-1, 1]

// Solid spandrels and deep jambs let light through the curved parts too.
// A pane always faces local +z, so the same detail works on all three walls.
function windows(f, halfWidth, H, centres, profile, low = 0, west = false) {
  const { radius: r, rise, spring: top, sill } = profile
  const width = 2 * r
  const bay = (a, b, base) => f.box((a + b) / 2, (H + base) / 2, 0, b - a, H - base, 0.206, cream)
  const mid = 1.2 - courtDoor.z,
    near = mid - courtDoor.span / 2,
    far = mid + courtDoor.span / 2
  const solid = (a, b) => {
    if (!west || a > near || b < far) return bay(a, b, low)
    bay(a, near, low)
    bay(near, far, 2.603)
    bay(far, b, low)
  }
  let last = -halfWidth
  for (const x of centres) {
    solid(last, x - r)
    const q = f.at(x, 0)
    q.box(0, (sill + low) / 2, 0, width, sill - low, 0.206, cream)
    // A single inset pane behind the spandrels lets the view shader
    // sample the same outdoor render up to the very tip of the arch.
    q.box(
      0,
      (sill + top + rise) / 2,
      -0.042,
      width,
      top + rise - sill,
      0.013,
      profile === sideLancet ? 'view #fff7e8 figured' : glass,
    )
    q.box(0, sill - 0.045, 0.049, width + 0.21, 0.09, 0.29, fillet)
    q.box(0, sill - 0.016, 0.053, width + 0.23, 0.032, 0.32, pale)
    for (const s of signs) {
      q.box(s * (r + 0.015), (top + sill) / 2, 0.033, 0.084, top - sill, 0.189, pale)
      q.box(s * (r - 0.017), (top + sill) / 2, -0.018, 0.042, top - sill, 0.096, fillet)
      const curve = (t, d) => {
        const [a, h] = archPoint(r, rise, t)
        return [s * a, top + h, d]
      }
      const surface = (vertices, mat) => q.poly(s === 1 ? vertices : vertices.reverse(), mat)
      for (let j = 0; j < 16; j++) {
        const u = j / 16,
          v = (j + 1) / 16
        const a = curve(u, 0.103),
          b = curve(v, 0.103)
        surface([a, [a[0], H, 0.103], [b[0], H, 0.103], b], cream)
        surface([a, b, curve(v, -0.105), curve(u, -0.105)], fillet)
        q.beam(curve(u, 0.073), curve(v, 0.073), 0.082, pale)
        q.beam(curve(u, -0.029), curve(v, -0.029), 0.046, fillet)
      }
    }
    tracery(profile, ([a, h], [b, k], w, rail) => {
      const z = rail ? -0.026 : 0.02
      q.beam([a, h, z], [b, k, z], w, rail ? '#a29d95' : pale)
    })
    q.model.windows.push({
      x: q.x,
      z: q.z,
      a: q.a,
      w: width,
      base: sill,
      head: top + rise,
      room: f.room.id,
    })
    last = x + r
  }
  solid(last, halfWidth)
  if (low || sill < 0.2) return
  for (const [a, b] of west
    ? [
        [-halfWidth, near],
        [far, halfWidth],
      ]
    : [[-halfWidth, halfWidth]]) {
    f.box((a + b) / 2, 0.063, 0.117, b - a, 0.126, 0.029, stone)
    f.box((a + b) / 2, 0.131, 0.119, b - a, 0.017, 0.032, fillet)
  }
  if (west) {
    const d = -5.105 - courtDoor.x
    const q = f.at(mid, -d / 2)
    q.box(0, 2.664, 0, courtDoor.span, 0.123, d, cream)
    q.block(0, 0, courtDoor.span, d, 2.725, 0, 2.603, 'soffit')
    q.cyl(0, 2.59, 0, 0.236, 0.04, 'glow #fff4df')
    q.light(0, 2.535, 0, 1.763, 0.783)
    for (const sign of signs) {
      const x = (sign * courtDoor.span) / 2
      q.box(x, 1.306, 0, 0.206, 2.612, d + 0.203, cream)
      q.box(x - sign * 0.113, 0.068, 0, 0.029, 0.136, d + 0.217, stone)
    }
  }
}

// A pair of circular arcs join at the ridge. The gold bands are
// concentric with the plaster. Fix the ribs to the exterior pier
// stations and use their fitted section for every hanging point.
const ribSpring = 3.588
const ribSpan = 4.801
const ribRise = 9.261 - ribSpring
const shift = (ribRise ** 2 - ribSpan ** 2) / (2 * ribSpan)
const vaultRadius = radius + shift
const arcAngle = Math.acos(shift / vaultRadius)
function section(t, s) {
  const a = t * arcAngle
  return [s * (vaultRadius * Math.cos(a) - shift), ribSpring + vaultRadius * Math.sin(a)]
}
function ceiling(f) {
  const ribs = chapelRibs.map((v) => v - 1.2)
  for (const s of signs) {
    for (let i = 0; i < 28; i++) {
      const [a, b] = section(i / 28, s),
        [u, v] = section((i + 1) / 28, s)
      const roll = Math.atan((v - b) / (u - a))
      const nx = -Math.sin(roll),
        ny = Math.cos(roll)
      const dx = (a + u) / 2,
        dy = (b + v) / 2
      const len = Math.hypot(a - u, b - v)
      const ribbon = (z, d, h, t, mat, margin = 0.012) =>
        f.box(dx + t * nx, dy + t * ny, z, len + margin, h, d, mat, 0, 0, roll)
      // Continue the lower rib down its bracket. The ceiling between
      // ribs ends on the cornice above all nine pointed window heads.
      if (i >= 3) ribbon(0, 20.29, 0.175, 0.084, cream, 0.024)
      for (const z of ribs) {
        if (i < 4 && s < 0 && z === ribs[0]) continue
        ribbon(z, 0.317, 0.324, -0.144, pale)
        ribbon(z, 0.201, 0.038, -0.308, gilt, 0.003)
        ribbon(z, 0.109, 0.016, -0.327, brass, 0.003)
      }
    }
    // The cornice stops at the opening to the upper bridge.
    const spans =
      s < 0
        ? [
            [-10.14, bridgeDoor - 1.91],
            [bridgeDoor - 0.49, 10.14],
          ]
        : [[-10.14, 10.14]]
    for (const [a, b] of spans) {
      const q = f.at(0, (a + b) / 2)
      const start = section(3 / 28, 1)[1]
      q.box(s * 5.105, (spring + start) / 2, 0, 0.119, start - spring + 0.042, b - a, cream)
      q.box(s * 5.088, spring - 0.027, 0, 0.112, 0.054, b - a, fillet)
      q.box(s * 5.073, spring + 0.014, 0, 0.133, 0.046, b - a, pale)
      q.box(s * 5.101, spring - 0.085, 0, 0.074, 0.068, b - a, pale)
    }
    for (const z of ribs) {
      if (s < 0 && z === ribs[0]) continue
      const q = f.at(s * radius, z, -s * half)
      q.box(0, 3.577, 0.137, 0.324, 0.07, 0.279, pale)
      q.box(0, 3.573, 0.306, 0.204, 0.059, 0.044, gilt)
      for (const [h, w, d, col] of [
        [3.528, 0.444, 0.359, pale],
        [3.474, 0.505, 0.373, fillet],
        [3.429, 0.48, 0.346, pale],
        [3.382, 0.437, 0.325, fillet],
        [3.346, 0.425, 0.311, pale],
      ])
        q.box(0, h, d / 2 - 0.017, w, 0.064, d, col)
      // The curved plaster console returns into the wall at both ends.
      const edge = (i, x) => {
        const a = (i * half) / 12
        return [x, 3.102 + 0.212 * Math.sin(a), 0.049 + 0.244 * (1 - Math.cos(a))]
      }
      for (let i = 0; i < 12; i++) {
        for (const [a, b, mat] of [
          [-0.183, -0.11, pale],
          [-0.11, 0.11, gilt],
          [0.11, 0.183, pale],
        ]) {
          q.poly([edge(i, a), edge(i, b), edge(i + 1, b), edge(i + 1, a)], mat)
        }
      }
      for (const s of signs) {
        const x = 0.183 * s
        q.poly(
          [[x, 3.102, -0.01], ...Array.from({ length: 13 }, (_, i) => edge(i, x)), [x, 3.314, -0.01]],
          pale,
        )
      }
      q.box(0, 3.094, 0.032, 0.365, 0.028, 0.093, fillet)
    }
  }
}

function heightAt(x) {
  return ribSpring + Math.sqrt(vaultRadius ** 2 - (Math.abs(x) + shift) ** 2)
}
function ceilingFixture(f, x, z) {
  const y = heightAt(x)
  const roll = Math.atan((heightAt(x + 0.005) - heightAt(x - 0.005)) / 0.01)
  const box = (u, h, v, w, H, d, col) =>
    f.box(
      x + u * Math.cos(roll) - h * Math.sin(roll),
      y + u * Math.sin(roll) + h * Math.cos(roll),
      z + v,
      w,
      H,
      d,
      col,
      0,
      0,
      roll,
    )
  if (Math.abs(x) > 4) {
    box(0, -0.011, 0, 0.269, 0.035, 0.43, fillet)
    box(0, -0.034, 0, 0.231, 0.013, 0.41, '#4a4744')
    sequence(-0.177, 0.177, 8, (t) => box(0, -0.046, t, 0.207, 0.011, 0.019, '#a49f96'))
    return
  }
  const disk = (t, d, h, mat) =>
    f.cylinder(x - Math.sin(roll) * t, y + Math.cos(roll) * t, z, d, h, d, mat, 0, 0, roll)
  if (Math.abs(x) < 2) {
    disk(-0.023, 0.211, 0.056, '#a29c89')
    disk(-0.049, 0.182, 0.018, 'glow #fffad8')
    return
  }
  disk(-0.029, 0.23, 0.071, black)
  disk(-0.073, 0.172, 0.024, brass)
  const p = f.at(x, z)
  const middle = 4.467
  const ring = (a) => [0.221 * Math.cos(a), middle, 0.221 * Math.sin(a)]
  for (let j = 0; j < 24; j++) {
    const angle = (j * Math.PI) / 12
    p.beam(ring(angle), ring(angle + Math.PI / 12), 0.041, black, 0.054)
    const w = Math.cos(angle),
      d = Math.sin(angle)
    if (j % 8 === 0) p.rod([0.047 * w, y - 0.052, 0.047 * d], ring(angle), 0.011, '#827e75')
    if (j % 3) continue
    // Alternating drops, as in the restoration lighting close-up.
    const q = p.at(w * 0.208, d * 0.208, half - angle, middle)
    const offset = j % 6 ? 0.075 : -0.089
    q.cyl(0, offset, 0, 0.038, 0.817, 'glow #fff5da')
    for (const side of signs) {
      q.box(side * 0.017, offset, 0, 0.007, 0.812, 0.013, brass)
      q.cyl(0, offset + 0.403 * side, 0, 0.048, 0.029, brass)
    }
    q.cyl(0, 0, 0, 0.058, 0.053, black)
  }
  p.light(0, middle, 0, 3.9, 1.19, '#ffebc5')
}

function fixtures(f) {
  const rows = chapelBays(1).map((v) => v - 1.2 + 0.102)
  for (const s of signs)
    for (const z of rows) {
      ceilingFixture(f, s * 1.586, z)
      ceilingFixture(f, s * 3.163, z)
      ceilingFixture(f, s * 4.332, z)
    }
  for (const z of rows) f.light(0, 6.21, z, 4.7, 0.94)
  for (const x of [-2.61, -1.205, 0, 1.205, 2.61]) {
    const h = heightAt(x)
    f.rod([x, h + 0.072, 8.765], [x, h - 0.176, 8.765], 0.04, fillet)
    f.cylinder(x, h - 0.215, 8.754, 0.155, 0.243, 0.155, offWhite, 0, 0.225, -x * 0.121)
    f.cylinder(x - x * 0.014, h - 0.343, 8.726, 0.138, 0.023, 0.138, 'glow #fff8da', 0, 0.225, -x * 0.121)
  }
}

function oakDoors(end, open = false) {
  // The two-leaf door into the hall sits between the recess and
  // west storage. The opening under the rail is wider.
  const scale = open ? 1 : passageWidth / 2.216
  if (!open) end.box(0, 1.183, 0.132, 2.34 * scale, 2.366, 0.071, '#473b35')
  for (const sign of signs) {
    const q = open ? end.at(sign * 1.029, 0.629, -sign * half) : end.at(sign * 0.553 * scale, 0.179)
    if (open) q.block(0, 0, 1.098, 0.092, 2.289, 0, 0, 'wall')
    q.box(0, 1.143, 0, 1.099 * scale, 2.28, 0.036, walnut)
    for (const col of signs)
      for (const [h, H] of [
        [0.428, 0.634],
        [1.243, 0.779],
        [1.953, 0.419],
      ]) {
        q.box(col * 0.244 * scale, h, 0.022, 0.409 * scale, H, 0.022, 'oak #583720')
        q.box(col * 0.244 * scale, h, 0.037, 0.373 * scale, H - 0.036, 0.019, 'oak #916246')
        q.box(col * 0.244 * scale, h, 0.052, 0.319 * scale, H - 0.092, 0.017, walnut)
      }
    q.box(-sign * 0.457 * scale, 0.99, 0.034, 0.109, 0.311, 0.022, brass)
    q.rod([-sign * 0.457 * scale, 1.05, 0.05], [-sign * 0.457 * scale, 1.05, 0.132], 0.036, brass)
    q.rod([-sign * 0.457 * scale, 1.05, 0.131], [-sign * 0.332 * scale, 1.05, 0.131], 0.026, brass)
    end.box(sign * 1.236 * scale, 1.397, 0.191, 0.206 * scale, 2.794, 0.18, pale)
    end.box(sign * 1.236 * scale, 2.664, 0.21, 0.27 * scale, 0.089, 0.191, fillet)
  }
  end.box(0, 2.486, 0.175, 2.536 * scale, 0.239, 0.15, pale)
  end.box(0, 2.339, 0.188, 2.423 * scale, 0.103, 0.129, walnut)
  if (open) {
    for (const s of signs) end.box(s * 1.074, 1.158, 0, 0.081, 2.309, 0.211, walnut)
    end.box(0, 2.55, 0, 2.17, 0.48, 0.15, cream)
  } else end.block(0, 0.156, 2.66 * scale, 0.256, 2.8)
}

// A carved, pointed opening in the old wood balustrade. The depth of
// the opening is visible at eye level when walking beneath the gallery.
function spindle(q, spacing) {
  const side = spacing / 2
  const post = side * 0.387
  // Vertical boards frame an inset panel. The return at the sill and
  // each end of the arch is exposed on both sides of the gallery.
  q.box(0, 3.19, 0, spacing, 0.092, 0.118, 'walnut #4e392b')
  for (const s of signs) {
    q.box(s * (side - post / 2), 3.544, 0, post, 0.623, 0.118, 'walnut #503b2e')
    for (const face of signs) {
      q.box(s * (side - 0.008), 3.493, face * 0.067, 0.016, 0.72, 0.017, 'walnut #211510')
      q.box(s * (side - 0.019), 3.496, face * 0.061, 0.007, 0.674, 0.008, 'walnut #66422b')
      q.box(s * (side - post + 0.004), 3.421, face * 0.062, 0.009, 0.38, 0.009, 'walnut #281a10')
    }
    const edge = (i, z) => {
      const [x, y] = archPoint(side - post, 0.154, i / 6)
      return [x * s, 3.612 + y, z]
    }
    const head = [[0, 3.849, 0.059], [s * (side - post), 3.849, 0.059], edge(0, 0.059)]
    for (let j = 0; j < 6; j++) {
      const a = edge(j, 0.059),
        b = edge(j + 1, 0.059)
      head.push(b)
      q.poly([a, b, edge(j + 1, -0.059), edge(j, -0.059)], 'walnut #301f17')
      for (const face of signs)
        q.beam(edge(j, 0.062 * face), edge(j + 1, 0.062 * face), 0.009, 'walnut #2b1a14')
    }
    q.poly(head, 'walnut #503b2e')
    q.poly(
      head.map(([x, h]) => [x, h, -0.059]),
      'walnut #503b2e',
    )
  }
  for (const face of signs) {
    q.box(0, 3.233, face * 0.068, spacing - 0.04, 0.012, 0.02, 'walnut #251511')
    q.box(0, 3.155, face * 0.067, spacing - 0.04, 0.013, 0.014, 'walnut #160f0c')
  }
}

function railSection(q, w, n) {
  q.box(0, 2.947, -0.014, w + 0.01, 0.304, 0.086, walnut)
  for (const [h, H, d, mat] of [
    [2.86, 0.06, 0.228, 'oak #603e23'],
    [2.941, 0.048, 0.206, 'oak #986e45'],
    [3.093, 0.135, 0.196, 'walnut #67432f'],
    [3.841, 0.015, 0.147, 'walnut #21150d'],
    [3.853, 0.014, 0.162, 'walnut #321e11'],
  ])
    q.box(0, h, 0, w + 0.014, H, d, mat)
  // The two balcony sightlines pick out the far edge of the cap,
  // the carved cutouts just below it and a separate clear guard.
  q.box(0, 3.878, 0.059, w + 0.014, 0.036, 0.288, 'walnut #623817')
  q.box(0, 3.865, 0.198, w + 0.014, 0.018, 0.019, 'walnut #412611')
  q.box(0, 3.894, 0.194, w + 0.014, 0.005, 0.004, 'walnut #311d14')
  const spacing = w / n
  for (let i = 0; i < n; i++) spindle(q.at((i + 0.5) * spacing - w / 2, 0), spacing)
  const channel = 'metal #909895'
  q.box(0, 3.128, -0.153, w, 0.057, 0.044, 'walnut #734d32')
  q.box(0, 3.588, -0.153, w, 0.922, 0.012, 'glass #d5e4e8 rail')
  const panels = n > 1 ? 6 : 1
  if (panels > 1)
    sequence(-w * 0.41, w * 0.41, panels, (x) => {
      q.box(x, 3.586, -0.153, 0.005, 0.928, 0.014, channel)
      q.box(x - 0.008, 3.586, -0.153, 0.004, 0.928, 0.012, 'glass #a8c7cd')
      q.box(x, 3.145, -0.158, 0.044, 0.06, 0.058, channel)
    })
  q.box(0, 4.049, -0.153, w, 0.012, 0.017, 'metal #91b0c5')
  q.box(0, 4.055, -0.153, w, 0.003, 0.019, '#e3eff9')
}

function gallery(f) {
  const end = f.at(0, -10.15)
  windows(end, 5.23, 9.65, [-0.095], rearLancet, 1.166)
  // Small low lancets below the triple window, partially covered by
  // the stair. Their outer geometry is already in the campus model.
  windows(end, 5.23, 1.166, [-3.045, -0.095, 2.845], {
    radius: 0.266,
    sill: 0.067,
    spring: 0.755,
    rise: 0.363,
    divisions: 1,
  })
  // The restoration views show two pairs of doors below the balcony.
  oakDoors(end.at(-0.095, galleryDoors - end.z), true)
  const passage = f.at(-5.23, passageDoor - f.z, half)
  oakDoors(passage)
  passage.box(0, 2.494, 0.267, 0.823, 0.188, 0.037, '#17374d')
  passage.label(0, 2.494, 0.287, 0.793, 0.164, 'Selig Hall', null, '#fffefa')
  passage.action(0, 0.625, 'link', 'Continue to Selig Hall', 'selig-hall/passage', Math.PI)
  // The gallery connection is a single leaf, above and slightly
  // behind the lower pair. Its position and joinery are approximate.
  const bridge = f.at(-5.23, bridgeDoor - f.z, half, 3.102)
  bridge.box(0, 1.074, 0.185, 1.132, 2.148, 0.155, walnut)
  for (const s of signs) {
    bridge.box(s * 0.594, 1.111, 0.184, 0.116, 2.222, 0.225, pale)
    bridge.box(s * 0.541, 1.082, 0.282, 0.041, 2.164, 0.041, 'oak #553520')
    for (const [h, H] of [
      [0.492, 0.757],
      [1.562, 1.124],
    ]) {
      bridge.box(s * 0.244, h, 0.266, 0.427, H, 0.022, 'oak #57371f')
      bridge.box(s * 0.244, h, 0.28, 0.384, H - 0.047, 0.018, 'oak #976944')
      bridge.box(s * 0.244, h, 0.29, 0.335, H - 0.095, 0.013, walnut)
    }
  }
  bridge.box(0, 2.187, 0.189, 1.354, 0.126, 0.245, pale)
  bridge.box(0, 2.302, 0.312, 1.39, 0.106, 0.279, fillet)
  bridge.box(0, 2.37, 0.348, 1.428, 0.049, 0.312, pale)
  bridge.box(0.449, 1.009, 0.312, 0.083, 0.184, 0.021, brass)
  bridge.rod([0.449, 1, 0.32], [0.449, 1, 0.376], 0.028, brass)
  bridge.rod([0.449, 1, 0.376], [0.338, 1, 0.376], 0.021, brass)
  bridge.label(0, 1.615, 0.309, 0.661, 0.166, 'Selig Hall')
  // The carved rail curves back to each wall. The glass guard was
  // added on the balcony side during restoration.
  const rail = end.at(0, galleryFront - end.z)
  const lip = 3.712,
    bend = galleryBend
  const arc = (s, t) => [s * (lip + bend * Math.sin(t)), bend * (Math.cos(t) - 1)]
  const run = [
    [-5.14, -bend],
    arc(-1, half),
    arc(-1, half / 2),
    [-lip, 0],
    [lip, 0],
    arc(1, half / 2),
    arc(1, half),
    [5.14, -bend],
  ]
  for (let i = 1; i < run.length; i++) {
    const [x, z] = run[i - 1],
      [u, v] = run[i]
    const q = rail.at((x + u) / 2, (z + v) / 2, -Math.atan2(v - z, u - x))
    railSection(q, Math.hypot(u - x, v - z), i === 4 ? 22 : 1)
  }
  const outline = [
    [-5.14, end.z - galleryFront - 0.003],
    ...run,
    [5.14, end.z - galleryFront - 0.003],
    ...deckOutline(rail),
  ]
  rail.poly(
    outline.map(([x, z]) => [x, 3.102, z]),
    'wood #795236',
  )
  rail.poly(
    outline.map(([x, z]) => [x, 2.79, z]),
    pale,
  )
  ceilingBlocks(rail)
  for (const x of [-4.2, -1.3, 1.4, 4.2]) {
    rail.cyl(x, 2.779, -1.05, 0.239, 0.032, fillet)
    rail.cyl(x, 2.757, -1.05, 0.199, 0.017, 'glow #fff7df')
    rail.light(x, 2.741, -1.05, 1.664, 0.61)
  }
}

// A freestanding folding chair with a gently raked back and a thin metal
// perimeter. The lecture layout is one possible use of the open floor.
function foldingChair(q) {
  const back = 'leather #36373b'
  q.seat(0.48, 'folding')
  q.soft(0, 0.449, 0, 0.455, 0.062, 0.432, 'leather #34353b', 0, 0.043)
  q.soft(0, 0.743, -0.236, 0.445, 0.194, 0.047, back, 0, -0.146)
  q.box(0, 0.418, 0, 0.417, 0.027, 0.402, black)
  q.rod([-0.203, 0.12, -0.133], [0.203, 0.12, -0.133], 0.022, black)
  q.rod([-0.203, 0.39, 0.134], [0.203, 0.39, 0.134], 0.021, black)
  for (const s of signs) {
    const t = 0.203 * s
    q.rod([t, 0.021, 0.196], [t, 0.418, -0.163], 0.025, black)
    q.rod([t, 0.021, -0.231], [t, 0.393, 0.137], 0.021, black)
    q.rod([t, 0.419, -0.163], [t, 0.8, -0.246], 0.024, black)
    q.cyl(t, 0.017, 0.196, 0.035, 0.034, 'rubber #29282a')
    q.cyl(t, 0.017, -0.231, 0.034, 0.034, 'rubber #29282a')
    q.ball(t, 0.246, -0.008, 0.039, 0.031, 0.031, 'metal #8a8784')
  }
  q.shade(0, -0.026, 0.514, 0.534, 0.43)
}
function seating(f) {
  const rnd = seed('assembly')
  for (const side of signs) {
    sequence(-4.237, 5.611, 10, (z) => {
      for (let i = 0; i < 6; i++) {
        const x = side * (1.082 + 0.553 * i)
        const q = f.at(x, z + (rnd() - 0.5) * 0.045, (rnd() - 0.5) * 0.034)
        foldingChair(q)
      }
      f.block(side * 2.463, z - 0.021, 3.236, 0.492, 0.842)
    })
  }
}

// Approximate the palette, segmented rim and shield of the round window
// in the dedication photographs. The hills and open book are our own
// illustration, not a scan or a reproduction of the official seal.
function rosette(g, w, h) {
  g.save()
  g.translate(w / 2, h / 2)
  g.scale(w / 2, h / 2)
  const glass = g.createLinearGradient(-0.8, 0.5, 0.7, -0.72)
  for (const [t, color] of [
    [0, '#004636'],
    [0.27, '#078254'],
    [0.58, '#005d4d'],
    [0.83, '#21c0a2'],
    [1, '#056953'],
  ])
    glass.addColorStop(t, color)
  const gold = '#ffda60'
  const lead = '#0e181d'
  function pane(fill, stroke = lead, width = 0.012) {
    g.closePath()
    g.fillStyle = fill
    g.fill()
    g.strokeStyle = stroke
    g.lineWidth = width
    g.stroke()
  }
  function ring(r, fill) {
    g.beginPath()
    g.arc(0, 0, r, 0, 2 * Math.PI)
    pane(fill)
  }
  ring(0.993, lead)
  ring(0.982, '#123728')
  ring(0.957, glass)
  ring(0.738, '#153e31')
  ring(0.721, '#192849')
  for (let i = 0; i < 20; i++) {
    g.rotate(Math.PI / 10)
    g.beginPath()
    g.moveTo(0, 0)
    g.arc(0, 0, 0.703, 0, Math.PI / 10)
    pane(['#201c41', '#281f41', '#17204a', '#101a37'][i % 4], '#263055', 0.005)
  }
  // The four principal bars divide the surrounding inscription.
  for (let i = 0; i < 4; i++) {
    g.rotate(Math.PI / 2)
    g.fillStyle = lead
    g.fillRect(-0.019, -0.979, 0.038, 0.273)
  }
  for (const sign of [-1, 1]) {
    g.save()
    g.scale(sign, 1)
    g.strokeStyle = gold
    g.lineWidth = 0.021
    g.beginPath()
    g.moveTo(0.085, 0.636)
    g.quadraticCurveTo(0.618, 0.428, 0.558, -0.194)
    g.stroke()
    for (let i = 0; i < 8; i++) {
      g.save()
      const a = -0.321 + i * 0.219
      g.translate(0.569 * Math.cos(a), 0.579 * Math.sin(a))
      g.rotate(a + 0.15)
      g.beginPath()
      g.moveTo(-0.032, 0.122)
      g.quadraticCurveTo(0.126, 0.006, 0.076, -0.127)
      g.quadraticCurveTo(-0.04, -0.079, -0.032, 0.122)
      pane(i % 2 ? '#edaf29' : gold, '#bb8329', 0.006)
      g.restore()
    }
    g.restore()
  }
  g.beginPath()
  g.moveTo(0, -0.602)
  for (const s of [1, -1]) {
    if (s < 0) g.moveTo(0, -0.602)
    g.quadraticCurveTo(s * 0.139, -0.385, s * 0.457, -0.349)
    g.quadraticCurveTo(s * 0.447, 0.223, 0, 0.502)
    g.lineTo(0, -0.602)
  }
  pane(glass, gold, 0.038)
  for (const s of [1, -1]) {
    g.beginPath()
    g.moveTo(0, 0.298)
    g.quadraticCurveTo(s * 0.142, 0.216, s * 0.252, 0.218)
    g.lineTo(s * 0.32, -0.117)
    g.quadraticCurveTo(s * 0.146, -0.17, 0, -0.021)
    pane(s > 0 ? '#ffd862' : '#eb9b28', '#233464', 0.016)
    g.beginPath()
    g.moveTo(0, 0.221)
    g.quadraticCurveTo(s * 0.078, 0.143, s * 0.224, 0.166)
    g.lineTo(s * 0.292, -0.175)
    g.quadraticCurveTo(s * 0.146, -0.182, 0, -0.039)
    pane(s > 0 ? '#ffeda1' : '#ffe373', '#a96028', 0.006)
  }
  g.fillStyle = gold
  for (const s of signs) {
    g.save()
    g.translate(0.832 * s, -0.089)
    g.beginPath()
    for (let i = 0; i < 10; i++) {
      const angle = 0.2 * Math.PI * i
      const r = i % 2 ? 0.024 : 0.065
      g.lineTo(r * Math.sin(angle), -r * Math.cos(angle))
    }
    pane(gold, '#82701e', 0.004)
    g.restore()
  }
  g.fillStyle = gold
  for (const [t, span, s] of [
    ['ARKANSAS SCHOOL FOR', 2.435, 1],
    ['MATHEMATICS • SCIENCES • ARTS', 2.959, -1],
  ]) {
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    for (const [i, c] of Array.from(t).entries()) {
      g.save()
      g.rotate(s * span * (i / (t.length - 1) - 0.5))
      // Draw with a larger working font to avoid subpixel font rounding.
      g.translate(0, -s * 0.836)
      g.scale(0.001, 0.001)
      g.font = 'bold ' + (s > 0 ? 141 : 120) + 'px Georgia, serif'
      g.fillText(c, 0, 0, 104)
      g.restore()
    }
  }
  const gleam = g.createRadialGradient(0.433, -0.653, 0.02, 0.42, -0.64, 0.67)
  gleam.addColorStop(0, 'rgba(197,255,207,.46)')
  gleam.addColorStop(0.52, 'rgba(96,225,154,.123)')
  gleam.addColorStop(1, 'rgba(120,212,160,0)')
  ring(0.959, gleam)
  const random = seed('lead')
  for (let j = 0; j < 7700; j++) {
    const t = random() * Math.PI * 2,
      r = Math.sqrt(random()) * 0.944
    g.fillStyle = random() < 0.62 ? 'rgba(239,244,239,.11)' : 'rgba(3,23,39,.17)'
    g.fillRect(Math.cos(t) * r, Math.sin(t) * r, 0.012, 0.018)
  }
  g.restore()
}

function slide(g, w, h) {
  // The projection is illustrative. Keep its whites less intense than
  // the daylight and leave a little light wash at the screen edges.
  const wash = g.createLinearGradient(0, 0, 0, h)
  wash.addColorStop(0, '#afbdcf')
  wash.addColorStop(0.56, '#c2cad2')
  wash.addColorStop(0.78, '#c8c8c6')
  g.fillStyle = wash
  g.fillRect(0, 0, w, h)
  const random = seed('springs')
  const layers = ['#bac2c7', '#aebabe', '#a9b4b6', '#9ea8ab', '#929ea3']
  for (const [i, color] of layers.entries()) {
    g.beginPath()
    g.moveTo(0, h)
    for (let j = 0; j <= 170; j++) {
      const x = j / 170
      const y =
        0.644 +
        i * 0.072 +
        0.052 * Math.cos(8 * x + i * 0.98) +
        0.025 * Math.sin(13 * x + 3 * i) +
        0.013 * Math.sin(31 * x + i) +
        0.009 * random()
      g.lineTo(w * x, h * y)
    }
    g.lineTo(w, h)
    g.fillStyle = color
    g.fill()
  }
  g.textAlign = 'center'
  g.fillStyle = '#616f7d'
  g.font = '500 ' + Math.round(0.151 * h) + 'px Georgia, serif'
  g.fillText('ASMSA', w * 0.5, h * 0.376)
  g.font = '500 ' + Math.round(0.04 * h) + 'px Arial, sans-serif'
  g.fillText('Hot Springs, Arkansas', w * 0.5, h * 0.464)
}

// The narrower gable extends over the presentation platform behind the
// tall main arch. The raised stone floor joins the two virtual rooms.
const screenWall = 13.938
// Both balcony views show the apron projecting into the nave, with
// the compass between the columns just in front of the lectern.
const edge = 7.218
function proscenium(f) {
  const h = 5.405,
    reach = 2.954
  const q = f.at(0, front, Math.PI)
  for (const s of signs) {
    q.box(s * 3.179, h / 2, -0.016, 0.45, h, 0.289, pale)
    q.box(s * 2.992, h / 2, 0.134, 0.079, h, 0.019, fillet)
    q.box(s * 3.17, 0.106, 0.123, 0.469, 0.212, 0.075, stone)
    q.box(s * 3.17, h, 0.099, 0.538, 0.124, 0.312, gilt)
    q.box(s * 3.15, h - 0.114, 0.079, 0.466, 0.114, 0.277, pale)
    q.block(s * 3.179, 0.004, 0.45, 0.306, h)
    for (let j = 0; j < 22; j++) {
      const pt = (i, p, z) => {
        const [x, y] = archPoint(reach + p, 3.297 + p, i / 22)
        return [x * s, h + y, z]
      }
      const a = pt(j, 0, 0.09),
        b = pt(j + 1, 0, 0.09)
      const ceiling = [a, b, pt(j + 1, 0, -3.88), pt(j, 0, -3.88)]
      q.poly(ceiling, pale)
      q.poly([a, [a[0], 9.64, 0.09], [b[0], 9.64, 0.09], b], cream)
      q.beam(pt(j, 0, 0.094), pt(j + 1, 0, 0.094), 0.086, pale)
      q.beam(pt(j, 0.115, 0.127), pt(j + 1, 0.115, 0.127), 0.126, gilt)
      q.beam(pt(j, 0.173, 0.17), pt(j + 1, 0.173, 0.17), 0.051, brass)
    }
    q.box(s * 3.175, h + 2.1, 0.049, 0.457, 4.224, 0.076, cream)
    // Short wall brackets and slim dark sound cabinets flanking the arch.
    const b = q.at(s * 4.473, 0.158, -s * 0.102)
    b.box(0, 3.041, -0.034, 0.094, 0.439, 0.173, black)
    q.box(s * 4.473, 3.041, -0.047, 0.157, 0.324, 0.211, black)
    b.soft(0, 3.028, 0.117, 0.337, 0.762, 0.239, '#191b20')
    b.box(0, 3.024, 0.241, 0.291, 0.711, 0.011, 'fabric #2b2d2f')
    b.box(0, 2.728, 0.25, 0.045, 0.018, 0.008, '#929088')
    for (let i = 0; i < 17; i++) b.box(0, 2.749 + 0.037 * i, 0.248, 0.284, 0.007, 0.007, '#222425')
  }
  const wall = f.at(-0.031, screenWall, Math.PI)
  const round = wall.at(-0.07, 0)
  for (const [size, z, d, mat] of [
    [2.108, 0.016, 0.046, fillet],
    [1.98, 0.061, 0.063, pale],
    [1.895, 0.089, 0.028, brass],
    [1.867, 0.11, 0.034, black],
  ])
    round.cylinder(0, 7.075, z, size, d, size, mat, 0, half)
  round.panel(0, 7.075, 0.131, 1.852, 1.852, 'selig-rosette', rosette, 0, 0, true)
  wall.box(0, 3.21, 0.16, 4.394, 2.811, 0.068, '#191e22')
  wall.panel(0, 3.21, 0.198, 4.28, 2.684, 'selig-slide', slide, 0, 0, true)
  wall.box(0, 4.685, 0.121, 4.572, 0.158, 0.229, pale)
  wall.box(0, 4.611, 0.218, 4.416, 0.018, 0.037, fillet)
  wall.box(0, 1.814, 0.16, 4.39, 0.048, 0.095, black)
  for (const s of signs) {
    wall.box(s * 2.115, 4.805, 0.049, 0.128, 0.258, 0.098, fillet)
    wall.rod([s * 2.11, 4.854, 0.026], [s * 2.11, 4.656, 0.181], 0.033, pale)
    // The painted conduit returns to each side in a long bend.
    // It is proud of the plaster and passes behind the screen cleats.
    const y = s === 1 ? 4.902 : 4.802
    const stroke = (a, b) => wall.rod([a[0] * s, a[1], 0.054], [b[0] * s, b[1], 0.054], 0.026, pale)
    stroke([1.997, y], [2.995, y])
    for (let i = 0; i < 7; i++) {
      const turn = (t) => [
        2.995 + 0.188 * Math.sin((half * t) / 7),
        y - 0.188 * (1 - Math.cos((half * t) / 7)),
      ]
      stroke(turn(i), turn(i + 1))
    }
    stroke([3.183, y - 0.188], [3.183, 1.86])
    for (const v of [2.035, 3.45, 4.504]) wall.box(s * 3.183, v, 0.055, 0.054, 0.025, 0.039, fillet)
    // Soft bounce from the stage wash and the side lancets. These
    // light samples add no extra visible fixtures to the historic wall.
    wall.light(2.145 * s, 2.912, 1.43, 4.325, 1.239, '#f8faff')
    wall.light(s * 2.44, 6.01, 1.284, 3.669, 0.939, '#fff7ed')
  }
  for (const y of [4.902, 4.802]) wall.rod([-2.1, y, 0.055], [2.1, y, 0.055], 0.024, pale)
  for (const x of [-1.982, -1.095, 0, 1.095, 1.982])
    wall.box(x, 4.778, 0.134, 0.04, 0.026, 0.083, 'metal #aaa8a0')
  wall.box(0, 0.223, 0.027, 6.69, 0.126, 0.062, stone)
  wall.light(0, 5.438, 1.349, 4.635, 1.39, '#fffdf5')
  wall.light(0, 7.512, 0.753, 3.61, 0.892, '#fff7e2')
  wall.light(0, 1.988, 1.233, 3.75, 0.98, '#e6f1ff')
}

// The restoration photo catches the low curved return at the left
// wing. Its partner on the other side follows the room drawing. Both
// open into the platform, leaving the two walls below the speakers solid.
function wingPortals(f) {
  const width = 1.176
  for (const s of signs) {
    const q = f.at(s * 3.425, 11.083, -s * half)
    q.box(0, 0.08, 0, width, 0.16, 0.165, stone)
    q.box(0, 0.157, -0.003, width, 0.013, 0.171, 'stone #959a8e')
    f.model.rises.push({ x: q.x, z: q.z, a: q.a, w: width, d: 0.161, height: 0.16 })
    for (const side of signs) {
      const x = side * (width / 2 + 0.004)
      q.box(x, 1.179, 0, 0.019, 2.358, 0.156, pale)
      q.box(x, 1.177, -0.082, 0.062, 2.354, 0.033, walnut)
    }
    const arc = (j, v) => {
      const u = j / 8 - 1
      return [u * width * 0.5, 2.537 - 0.196 * u * u, v]
    }
    for (let j = 0; j < 16; j++) {
      for (const v of [-0.074, 0.074]) {
        const a = arc(j, v),
          b = arc(j + 1, v)
        q.poly([a, [a[0], 3.012, v], [b[0], 3.012, v], b], cream)
      }
      q.poly([arc(j, -0.074), arc(j, 0.074), arc(j + 1, 0.074), arc(j + 1, -0.074)], pale)
      q.beam(arc(j, -0.079), arc(j + 1, -0.079), 0.042, walnut)
    }
    q.block(0, 0, width, 0.155, 3.01, 0, 2.34, 'soffit')
    const a = q.at(0, -0.097, Math.PI)
    a.box(0, 2.768, 0, 0.539, 0.158, 0.044, walnut)
    a.label(0, 2.768, 0.024, 0.496, 0.141, 'Stage', null, '#f0e7d3')
    // Park each leaf against the near return. The action space through
    // both arches is kept clear of the lectern and the nearby cabinets.
    const t = q.at(-s * 0.544, -0.636, s * half)
    t.box(0, 1.125, 0, 1.085, 2.25, 0.044, walnut)
    for (const x of [-0.261, 0.261])
      for (const [y, h] of [
        [0.438, 0.638],
        [1.501, 1.258],
      ]) {
        t.box(x, y, 0.021, 0.444, h, 0.027, 'oak #633f2a')
        t.box(x, y, 0.038, 0.387, h - 0.059, 0.024, 'oak #885e42')
      }
    t.box(s * 0.42, 1.036, 0.064, 0.126, 0.215, 0.021, brass)
    t.rod([s * 0.42, 1.037, 0.071], [s * 0.42, 1.037, 0.134], 0.029, brass)
    t.rod([s * 0.42, 1.037, 0.134], [s * 0.299, 1.037, 0.134], 0.023, brass)
    t.block(0, 0, 1.091, 0.066, 2.257, 0, 0, 'wall')
    for (const [a, b] of [
      [11.38, 11.69],
      [12.876, 15.141],
    ]) {
      f.box(s * 3.33, 0.224, (a + b) / 2 - 1.2, 0.049, 0.128, b - a, stone)
    }
  }
}

function lectern(q) {
  const alloy = 'metal #938c80'
  q.block(0, 0, 0.707, 0.503, 1.187)
  q.shade(0, 0, 0.748, 0.566, 0.444)
  q.soft(0, 0.035, 0, 0.655, 0.067, 0.485, alloy)
  q.box(0, 0.531, 0.027, 0.52, 0.97, 0.067, 'metal #d1ccc3')
  q.box(0, 1.085, 0, 0.7, 0.073, 0.528, alloy, 0, -0.234)
  q.box(0, 1.131, -0.004, 0.647, 0.019, 0.483, black, 0, -0.234)
  q.box(0, 1.096, -0.238, 0.665, 0.054, 0.028, '#5a5651', 0, -0.234)
  for (const s of signs) {
    q.cyl(0.267 * s, 0.545, 0, 0.067, 1.013, alloy)
    q.box(s * 0.26, 0.528, -0.075, 0.052, 0.961, 0.163, alloy)
  }
  q.box(-0.044, 1.147, 0.013, 0.272, 0.007, 0.319, '#fff9ee', 0, -0.234)
  q.cyl(-0.228, 1.212, 0.19, 0.081, 0.049, black)
  q.rod([-0.228, 1.223, 0.19], [-0.228, 1.465, 0.152], 0.012, black)
  q.rod([-0.228, 1.465, 0.152], [-0.131, 1.53, -0.058], 0.013, black)
  q.ball(-0.125, 1.536, -0.084, 0.039, 0.042, 0.069, '#262329', -0.345)
}

function stage(f) {
  const width = 6.698,
    length = screenWall - edge,
    mid = (screenWall + edge) * 0.5
  const [x, z] = f.point(0, mid)
  f.model.rises.push({ x, z, a: f.a, w: width, d: length, height: 0.16 })
  f.box(0, 0.077, mid, width, 0.154, length, 'stone #828b7d')
  f.box(0, 0.072, edge + 0.053, width, 0.142, 0.122, 'stone #626562')
  f.box(0, 0.145, edge + 0.038, width, 0.025, 0.097, 'stone #a6a797')
  // Nested marble lines and an eight-point compass on the front apron,
  // estimated from the school’s Oaklawn Foundation photograph.
  for (const [inset, mat, H] of [
    [0.093, 'stone #eac692', 0.156],
    [0.144, 'stone #b36b57', 0.158],
    [0.202, 'stone #8f9887', 0.16],
  ]) {
    f.box(0, H - 0.004, mid, width - 2 * inset, 0.008, length - 2 * inset, mat)
  }
  // The second border bends in slightly where the cream panel meets the green.
  for (const [extent, recess, mat, y] of [
    [2.594, 0, 'stone #bd7b65', 0.162],
    [2.537, 0.052, 'stone #e4c491', 0.164],
    [2.497, 0.094, 'stone #829084', 0.166],
    [2.296, 0.295, 'stone #d8cdb7', 0.168],
  ]) {
    const outline = []
    for (const s of signs) {
      sequence(0, 1, 28, (u) => {
        const t = s > 0 ? u : 1 - u
        const bay = 0.126 * Math.cos(2 * Math.PI * t) - 0.118
        outline.push([s * (extent + bay), y, screenWall - (2.62 - recess) * t - 0.048])
      })
    }
    f.poly(outline, mat)
  }
  const p = f.at(0, edge + 2.035, 0, 0.161)
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4
    const pt = (theta, r) => [r * Math.cos(theta), 0, r * Math.sin(theta)]
    for (const s of signs) {
      p.poly(
        [[0, 0, 0], pt(angle, 0.64), pt(angle + (s * Math.PI) / 8, 0.212)],
        s === 1 ? 'stone #dfb477' : 'stone #994f43',
      )
    }
  }
  p.cyl(0, 0, 0, 0.041, 0.006, 'stone #605244')
  const banquet = f.model.setup === 'luncheon'
  lectern(f.at(0.087, banquet ? 8.147 : 10.622, Math.PI, 0.16))
}

export function vault(f) {
  for (const side of signs) {
    const q = f.at(side * 5.23, 0, -side * half)
    const centres = chapelBays(side)
      .map((v) => side * (v - 1.2))
      .sort((a, b) => a - b)
    windows(q, 10.15, spring + 0.145, centres, sideLancet, 0, side < 0)
  }
  ceiling(f)
  fixtures(f)
  gallery(f)
  if (f.model.setup === 'luncheon') luncheon(f.at(0, -f.z), foldingChair)
  else seating(f)
  proscenium(f)
  wingPortals(f)
  stage(f)
  // Keep the trailing camera ahead of the gallery soffit on narrow screens.
  f.target(0, -4.768, 0, 0.051)
}
