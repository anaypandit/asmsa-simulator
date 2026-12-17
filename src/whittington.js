import {
  median,
  upperMedian,
  walkEdge,
  oldSite,
  avenueCurb,
  cornerLights,
  signPosts,
  pinePole,
  pineHydrant,
} from './junction.js'
import { frame, range, span, hydrant } from './construction.js'

export const hall = { x: 178, z: -76, a: 0.081 }

// St. Mary of the Springs faces the bend in Central Avenue. Fit the two
// roof planes separately from the round dome and from the lower rear wing.
// The white woodwork and four tripartite windows follow the diocesan view.
export function saintMary(art, gable) {
  const f = frame(art, hall)
  const { box, part, bar, face, wall } = f
  const brick = '#925349',
    ivory = '#f2eee2',
    gray = '#aea699',
    bronze = '#513635',
    green = '#799f8c',
    zinc = '#64756e',
    glass = '#263b40',
    light = '#ddd8ca'
  const { masonry, simple } = art
  const x0 = -10.31,
    x1 = 6.955,
    peak = 203.998
  gable(f, -7.34, 19.985, x0, x1, 199.021, peak, green, brick, false)
  for (const u of [x0, x1]) {
    const end = u < 0 ? u - 0.128 : u + 0.128
    box(end - 0.032, end + 0.032, -7.322, 19.993, 198.845, 199.07, '#38473f')
    box(u - 0.11, u + 0.11, -7.36, 20.01, 198.662, 198.858, ivory)
    // Standing rows of green tile on both pitches.
    for (let j = 0; j < 42; j++) {
      const k = j / 42,
        x = u + ((x0 + x1) * 0.5 - u) * k,
        y = 199.01 + (peak - 199.01) * k
      bar([x, -7.33, y], [x, 19.952, y], 0.042, '#618473')
    }
  }
  const front = wall('x-', -9.873)
  front.panel(4.1, 22.84, 198.56, 198.805, 0.523, light)
  function topArch(F, t, y, r, col, width, d) {
    const at = (a) => [...F.uv(t + Math.cos(a) * r, d), y + Math.sin(a) * r]
    for (let j = 0; j < 16; j++) bar(at((j * Math.PI) / 16), at(((j + 1) * Math.PI) / 16), width, col)
  }
  function arch(F, t, r, y0, y1, d, fill, edge) {
    const pts = [
      [...F.uv(t + r, d), y0],
      [...F.uv(t - r, d), y0],
    ]
    for (let j = 0; j <= 16; j++)
      pts.push([...F.uv(t - r * Math.cos((j * Math.PI) / 16), d), y1 + r * Math.sin((j * Math.PI) / 16)])
    face(pts, fill)
    topArch(F, t, y1, r, ivory, edge, d + 0.042)
    for (const s of [-1, 1]) F.panel(t + s * r, edge, y0, y1, d + 0.095, ivory)
    F.panel(t, 2 * r + 0.22, y0 - 0.123, y0 + 0.058, d + 0.143, ivory)
  }
  span(-6.938, 15.234, 4, (t) => {
    front.panel(t, 0.81, 191.15, 198.663, 0.154, brick, masonry)
    front.panel(t, 0.929, 196.206, 196.349, 0.212, ivory)
    front.panel(t, 0.885, 198.257, 198.47, 0.237, brick, masonry)
  })
  range(-6.938, 15.234, 4, (t) => {
    arch(front, t, 1.349, 193.342, 196.697, 0.069, glass, 0.127)
    topArch(front, t, 196.697, 0.749, ivory, 0.115, 0.156)
    for (const s of [-1, 1]) {
      front.panel(t + s * 0.761, 0.116, 193.392, 196.697, 0.194, ivory)
      for (const h of [194.394, 195.536, 196.688])
        front.panel(t + 1.066 * s, 0.623, h - 0.052, h + 0.052, 0.19, ivory)
    }
    for (const a of [Math.PI / 4, Math.PI / 2, Math.PI * 0.75]) {
      const pt = (r) => [...front.uv(t + r * Math.cos(a), 0.145), 196.697 + r * Math.sin(a)]
      bar(pt(0.707), pt(1.361), 0.105, ivory)
    }
    for (let i = 1; i < 4; i++) front.panel(t, 1.432, 193.37 + i * 0.836, 193.417 + i * 0.836, 0.111, zinc)
    front.panel(t, 0.047, 193.37, 197.4, 0.115, zinc)
    front.panel(t, 0.272, 197.939, 198.276, 0.209, ivory)
  })
  // Northern addition and the smaller hipped roof behind the nave.
  const rear = wall('x-', -10.109)
  for (let j = 0; j < 4; j++) {
    const t = -18.343 + j * 2.472
    rear.pane(t, 1.091, 192.007, 195.401, { rows: 3, trim: ivory, tint: '#41545b' })
    rear.panel(t, 1.336, 195.372, 195.53, 0.217, ivory)
  }
  const cornice = '#ced2cb'
  box(-10.488, -10.072, -19.704, -7.411, 196.768, 197.23, '#433e3d')
  box(-10.572, -10.065, -19.735, -7.395, 197.22, 197.291, gray)
  const A = [-7.482, -12.411, 197.07],
    B = [2.343, -12.411, 197.07],
    C = [-2.679, -7.413, 200.209]
  face([A, B, C], green)
  face([A, [-7.482, -7.413, 197.07], C], green)
  face([B, [2.343, -7.413, 197.07], C], green)

  const u = -8.394,
    v = 18.927
  box(-11.578, -5.217, 15.673, 22.128, 190.576, 201.401, brick, masonry)
  for (const [y, w, h, col] of [
    [201.212, 6.721, 0.263, light],
    [201.472, 6.674, 0.369, ivory],
    [201.953, 6.601, 0.688, light],
    [202.305, 6.851, 0.175, ivory],
    [202.416, 6.961, 0.099, zinc],
  ])
    part(u, v, y, w, w, h, col)
  const portal = wall('x-', -11.578)
  portal.pane(v, 1.874, 192.422, 195.603, { columns: 2, trim: bronze, tint: '#49282b' })
  for (const d of [-1, 1]) {
    portal.panel(v + d * 1.127, 0.407, 192.346, 196.683, 0.414, ivory)
    portal.panel(v + d * 1.127, 0.563, 192.237, 192.65, 0.483, light)
    portal.panel(v + d * 1.127, 0.553, 195.871, 196.262, 0.512, light)
    portal.panel(v + d * 0.448, 0.81, 192.462, 195.51, 0.119, bronze)
    for (let j = 0; j < 3; j++)
      portal.panel(v + d * 0.448, 0.652, 192.65 + j * 0.916, 193.421 + j * 0.916, 0.15, '#4d2b28')
  }
  portal.panel(v, 2.758, 195.605, 196.779, 0.421, ivory)
  portal.panel(v, 3.066, 196.718, 196.908, 0.495, light)
  const crown = [[...portal.uv(v - 1.534, 0.422), 196.76]]
  for (let i = 0; i <= 18; i++) {
    const t = (i / 9 - 1) * 1.536,
      p = [...portal.uv(v + t, 0.422), 196.89 + 0.664 * (1 - (t / 1.536) ** 2)]
    bar(crown.at(-1), p, 0.137, ivory)
    crown.push(p)
  }
  face(crown, light)
  for (let j = 0; j < 8; j++) {
    const x = -15.13 + 0.356 * j
    const y = 191.408 + j * 0.141
    box(x, x + 0.364, v - 1.88, v + 1.88, 190.82, y, gray)
    for (const d of [-1, 1]) part(x + 0.18, v + d * 2.01, y - 0.119, 0.365, 0.31, 0.714, light)
  }
  box(-12.332, -11.522, v - 1.936, v + 1.936, 190.93, 192.41, gray)
  // Eight-sided white belfry and shallow dome. The scan resolves its
  // circular footprint at about 206.82 m, and the cross at 210.91 m.
  const oct = (r, y) => part(u, v, y, r * 2, r * 2, 0.16, ivory, simple, 0, 'cyl')
  for (let j = 0; j < 8; j++) {
    const a = (Math.PI * j) / 4,
      d = 2.237,
      x = u + d * Math.cos(a),
      z = v - d * Math.sin(a)
    const b = frame(art, { x: f.point(x, z, 0)[0], z: f.point(x, z, 0)[2], a: hall.a + a })
    const panel = b.wall('x+', 0.093)
    b.part(0, 0, 204.551, 0.19, 1.956, 4.457, ivory)
    arch(panel, 0, 0.436, 203.126, 205.308, 0.03, '#756f64', 0.109)
    for (let i = 0; i < 10; i++)
      panel.panel(0, 0.898, 203.188 + 0.211 * i, 203.289 + 0.211 * i, 0.095, cornice)
    b.part(0, 0, 206.541, 0.359, 2.024, 0.139, light)
  }
  oct(2.564, 206.731)
  part(u, v, 206.855, 5.127, 5.127, 0.119, zinc, simple, 0, 'cyl')
  const dome = (i, j) => {
    const a = (i * Math.PI) / 12,
      b = (j * Math.PI) / 18,
      r = 2.177 * Math.cos(b)
    return [u + r * Math.cos(a), v + r * Math.sin(a), 206.871 + 1.477 * Math.sin(b)]
  }
  for (let i = 0; i < 24; i++)
    for (let j = 0; j < 9; j++) {
      face([dome(i, j), dome(i + 1, j), dome(i + 1, j + 1), dome(i, j + 1)], green)
      if (i % 2 === 0) bar(dome(i, j), dome(i, j + 1), 0.046, zinc)
    }
  part(u, v, 208.428, 0.658, 0.658, 0.284, zinc, simple, 0, 'cyl')
  part(u, v, 208.737, 0.425, 0.425, 0.373, '#4d514e', simple, 0, 'cyl')
  part(u, v, 209.867, 0.107, 0.121, 2.106, '#353a38')
  part(u, v, 210.272, 0.102, 1.052, 0.124, '#353a38')
}

export function junction(art, bush) {
  const f = frame(art)
  const { bar, grade, box, part } = f
  const pale = '#e7decc',
    ash = '#a79984',
    gray = '#757674',
    iron = '#343934'
  // Sample the crown at short intervals so the edges follow the survey
  // grade. Thin curbs slope continuously along each open street.
  for (const line of [median, upperMedian, walkEdge, avenueCurb, oldSite]) {
    const wall = line === oldSite,
      raised = line === median || line === upperMedian
    const radius = wall ? 0.34 : raised ? 0.211 : 0.137
    for (let i = 1; i < line.length; i++) {
      const [x, z] = line[i - 1],
        [u, v] = line[i]
      const n = Math.ceil(Math.hypot(u - x, v - z) / 1.68)
      const p = (t) => {
        const a = x + (u - x) * t,
          b = z + (v - z) * t
        return [a, b, grade(a, b) + (wall ? 0.823 : raised ? 0.029 : -0.006)]
      }
      for (let j = 0; j < n; j++) {
        const a = p(j / n),
          b = p((j + 1) / n)
        bar(a, b, radius, wall ? '#d9d8ce' : ash)
        if (wall) {
          for (const dy of [0.267, 0.573, 0.88, 1.197])
            bar([a[0], a[1], a[2] - dy], [b[0], b[1], b[2] - dy], 0.314, '#dfddd1')
        }
      }
    }
  }
  const metal = '#767973'
  for (const [x, z, h, reach, a] of cornerLights) {
    const F = frame(art, { x, z, a })
    const y = grade(x, z),
      top = y + h
    F.part(0, 0, y + h * 0.5, 0.193, 0.19, h + 0.22, '#666963', art.simple, 0, 'trunk')
    F.part(0, 0, y + 0.247, 0.371, 0.37, 0.564, ash, art.simple, 0, 'cyl')
    F.bar([0, 0, top - 1.04], [reach * 0.7, 0, top - 0.152], 0.069, metal, 'cyl')
    F.bar([0, 0, top - 0.513], [reach, 0, top], 0.094, gray, 'cyl')
    F.part(reach, 0, top - 0.088, 0.82, 0.324, 0.211, '#515654')
    F.part(reach, 0, top - 0.19, 0.587, 0.284, 0.072, '#ece4cd', art.light)
  }
  // The tall, narrow cluster sits between the two crossings. The
  // hydrant position in the adjacent verge is estimated.
  const [px, pz, height] = pinePole
  const postBase = grade(px, pz)
  const postTop = postBase + height
  part(px, pz, postBase + height * 0.5, 0.284, 0.284, height + 0.2, '#705339', art.simple, 0, 'trunk')
  part(px - 0.128, pz + 0.136, postBase + 3.412, 0.091, 0.091, 6.934, '#c1bcb1', art.simple, 0, 'cyl')
  for (const h of [3.87, 6.18, 8.55])
    part(px, pz, postBase + h, 0.263, 0.263, 0.108, metal, art.simple, 0, 'cyl')
  bar([px, pz - 1.27, postTop - 0.27], [px, pz + 1.42, postTop - 0.27], 0.143, '#7d6043')
  for (const dz of [-1.16, -0.3, 0.31, 1.29])
    part(px, pz + dz, postTop - 0.124, 0.126, 0.125, 0.228, '#504f49', art.simple, 0, 'cyl')
  const corner = frame(art, { x: px, z: pz, a: 0.14 })
  for (const [y, len, a] of [
    [3.175, 0.944, 0],
    [3.52, 1.21, 1.865],
  ]) {
    corner.part(0, 0, postBase + y, len, 0.091, 0.244, '#dedccc', art.simple, a)
    corner.part(0, 0, postBase + y, len - 0.023, 0.103, 0.217, '#387160', art.simple, a)
  }
  hydrant(art, f, ...pineHydrant)
  const inlet = frame(art, { x: 141.348, z: 14.802, a: 0.122 })
  const floor = inlet.grade(0, 0)
  inlet.part(0, 0, floor + 0.011, 0.803, 1.254, 0.041, '#282729')
  for (let i = -8; i <= 8; i++) inlet.part(0, i * 0.07, floor + 0.046, 0.821, 0.031, 0.032, '#635f58')
  for (const u of [-0.4, 0, 0.4]) inlet.part(u, 0, floor + 0.048, 0.045, 1.283, 0.045, '#5c5852')
  for (const [x, z, h] of signPosts) {
    const y = grade(x, z),
      wide = h > 6.3
    const d = wide ? 0.183 : 0.078
    part(x, z, y + h * 0.5, d, d, h + 0.18, wide ? '#7c7163' : iron, art.simple, 0, wide ? 'trunk' : 'cyl')
  }
  // Paired low brick piers on the gravel island. Inscription and type
  // are representative and have no function as game controls.
  const island = frame(art, { x: 149.322, z: -106.99, a: -0.291 })
  const H = island.grade(0, 0)
  island.box(-1.22, 1.22, -0.213, 0.213, H - 0.246, H + 0.936, '#9d5a42', art.masonry)
  island.box(-1.2, 1.2, -0.266, 0.266, H + 0.919, H + 1.004, pale)
  island.part(0, 0.236, H + 0.559, 1.842, 0.119, 0.627, '#8c644f')
  const face = island.wall('z+', 0.296)
  face.letters(0, 1.678, H + 0.663, 0.158, 'CENTRAL AVENUE', pale, 0.009)
  face.letters(0, 1.514, H + 0.417, 0.137, 'HISTORIC DISTRICT', pale, 0.009)
  for (const u of [-1.156, 1.156]) {
    island.part(u, 0, H + 0.362, 0.368, 0.58, 1.426, '#99523c', art.masonry)
    island.part(u, 0, H + 1.134, 0.461, 0.673, 0.17, '#d9c4a8')
  }
  for (const s of [-1, 1]) {
    const fence = frame(art, { x: 150.36, z: -109.906, a: -0.355 })
    fence.part(0, 0, H + 3.498, 2.067, 0.073, 0.81, iron)
    fence.part(0, 0.045 * s, H + 3.491, 1.933, 0.036, 0.68, '#426661')
  }
  // The school-zone placard faces entering traffic from the junction.
  const speed = frame(art, { x: 131.121, z: -79.16, a: 3.14 })
  const y = speed.grade(0, 0)
  speed.part(0, 0, y + 2.563, 0.682, 0.073, 1.057, metal)
  speed.part(0, 0.044, y + 2.566, 0.624, 0.037, 0.993, pale)
  speed.part(0, 0.072, y + 2.944, 0.623, 0.038, 0.218, '#d8d452')
  const s = speed.wall('z+', 0.107)
  s.letters(0, 0.486, y + 2.943, 0.134, 'SCHOOL', iron, 0.007)
  s.letters(0, 0.528, y + 2.687, 0.094, 'SPEED LIMIT', iron, 0.007)
  s.letters(0, 0.485, y + 2.348, 0.392, '25', iron, 0.007)
  // Main facade foundation border, sign on paired metal posts.
  const c = frame(art, hall)
  const sy = c.grade(-12.289, 4.439)
  for (const t of [2.556, 6.322]) c.part(-12.289, t, sy + 0.916, 0.104, 0.098, 1.829, gray)
  c.part(-12.29, 4.439, sy + 1.155, 0.108, 3.875, 1.381, '#604f46')
  box(130.42, 130.995, -79.283, -78.957, y - 0.091, y + 0.18, ash)
  for (let i = 0; i < 18; i++) {
    const [x, , z] = c.point(-10.909, -5.921 + 1.157 * i, 0)
    bush(x, z, 0.48 + (i % 3) * 0.089, 1.052)
  }
  art.flush()
}

export function firstPresbyterian(art, c, gable, arch) {
  const limestone = '#cccac3',
    light = '#e7e5dc',
    metal = '#363937',
    glass = '#435666',
    red = '#9e2520'
  const m = art.fieldstone
  const { wall, box, part, bar } = c
  gable(c, -7.716, 10.44, -23.134, -8.203, 201.031, 206.486, '#687076', limestone, true)
  gable(c, -26.793, -18.453, -1.749, 5.741, 201.252, 204.432, '#626a70', limestone, false)
  for (const [u, z, w, d, h, tall] of [
    [-4.318, -25.752, 5.184, 5.166, 211.857, true],
    [7.484, -24.932, 5.112, 5.061, 202.851, false],
  ]) {
    const l = u - w / 2,
      b = u + w / 2,
      a = z - d / 2,
      e = z + d / 2
    box(l, b, a, e, 190.722, h - (tall ? 0.453 : 0.148), limestone, m)
    for (const [top, dep, thick, col] of [
      [193.114, 0.119, 0.172, '#b2aea6'],
      [h - 1.227, 0.076, 0.211, light],
      [h - 0.682, 0.134, 0.131, light],
    ]) {
      box(l - dep, b + dep, a - dep, e + dep, top - thick, top, col)
    }
    for (const j of [-1, 1]) {
      const x = u + (j * w) / 2,
        v = z + (j * d) / 2
      const high = tall ? 206.279 : h - 0.767
      for (const s of [-1, 1]) {
        const t = z + s * (d / 2 - 0.436)
        part(x, t, (high + 191.25) / 2, 0.663, 0.689, high - 191.25, '#cecac0', m)
        part(x, t, high - 0.116, 0.746, 0.777, 0.185, light)
        part(x, t, 193.099, 0.794, 0.801, 0.183, '#b8b6b0')
      }
      if (tall) {
        span(l + 0.376, b - 0.376, 4, (q) => part(q, v, h - 0.237, 0.735, 0.309, 0.474, limestone))
        span(a + 0.376, e - 0.376, 4, (q) => part(x, q, h - 0.237, 0.309, 0.735, 0.474, limestone))
      }
    }

    for (const [side, k, mid] of [
      ['x-', l, z],
      ['x+', b, z],
      ['z-', a, u],
      ['z+', e, u],
    ]) {
      const face = wall(side, k)
      if (tall) {
        for (const s of [-1, 1]) {
          const t = mid + s * 0.765
          arch(c, side, k, t, 1.096, 207.171, 2.962, '#272e34')
          for (let j = 0; j < 12; j++)
            face.panel(
              t,
              j >= 10 ? 0.761 : 1.032,
              207.186 + j * 0.222,
              207.262 + j * 0.222,
              0.172,
              '#63605b',
            )
          face.pane(mid + s * 0.586, 0.469, 197.715, 199.733, {
            frame: 0.045,
            tint: glass,
            trim: '#b3aea6',
          })
        }
        face.panel(mid, w + 0.088, 206.332, 206.611, 0.204, light)
        face.pane(mid, 0.276, 203.777, 205.171, { tint: glass, trim: metal, frame: 0.039 })
      } else {
        face.pane(mid, 1.058, 198.697, 200.728, { tint: glass, trim: '#b6b1a8', frame: 0.055 })
        face.panel(mid, 1.406, 200.716, 200.907, 0.136, light)
      }
      arch(c, side, k, mid, tall ? 0.984 : 1.131, 193.19, 2.897, glass)
    }
  }
  // West gable facing the old hospital. Stepped jambs flank the
  // large round-headed window visible from the academic plaza.
  for (const [side, k] of [
    ['x-', -7.728],
    ['x+', 10.456],
  ]) {
    arch(c, side, k, -15.548, 5.873, 195.38, 8.024, glass)
    const face = wall(side, k)
    for (const dir of [-1, 1]) {
      arch(c, side, k, -15.548 + dir * 4.885, 1.228, 195.236, 4.25)
      face.panel(-15.55 + dir * 3.743, 0.737, 191.245, 202.38, 0.482, limestone, m)
      face.panel(-15.55 + dir * 3.743, 0.888, 202.271, 202.414, 0.537, light)
      face.panel(-15.55 + dir * 1.315, 0.099, 195.39, 202.742, 0.144, '#b9b6b1')
      face.panel(-15.55 + dir * 4.871, 1.432, 194.92, 195.12, 0.158, light)
    }
  }
  const f = wall('z-', -26.799)
  const mid = 1.979
  arch(c, 'z-', -26.834, mid, 3.691, 198.325, 4.173, '#495e72')
  f.panel(mid, 4.013, 198.145, 198.336, 0.182, '#d2cfc8')
  for (const d of [-1, 1]) {
    f.panel(mid + d * 0.893, 0.117, 198.327, 201.965, 0.17, light)
    arch(c, 'z-', -26.789, mid + d * 2.573, 0.591, 193.965, 1.666, '#334043')
  }
  const p = (t) => [mid + Math.cos(t) * 0.891, -26.942, 200.103 + Math.sin(t) * 0.949]
  for (let i = 0; i < 16; i++) bar(p((Math.PI * i) / 16), p((Math.PI * (i + 1)) / 16), 0.09, light)
  // Painted double doors, radial transom and stone reveals.
  arch(c, 'z-', -26.889, mid, 2.072, 192.742, 3.469, '#293036')
  f.panel(mid, 2.325, 192.71, 195.095, 0.226, '#5e2822')
  f.panel(mid, 2.681, 195.182, 196.968, 0.048, limestone, m)
  f.panel(mid, 2.771, 196.935, 197.122, 0.236, light)
  for (const d of [-1, 1]) {
    f.panel(mid + d * 1.284, 0.255, 192.566, 197.168, 0.339, limestone, m)
    f.panel(mid + d * 0.527, 1.018, 192.728, 195.059, 0.315, red)
    for (const h of [193.245, 194.366]) {
      f.panel(mid + d * 0.527, 0.812, h - 0.403, h + 0.37, 0.322, '#711b1a')
      f.panel(mid + d * 0.527, 0.747, h - 0.361, h + 0.309, 0.34, '#a82b24')
    }
    f.panel(mid + d * 0.102, 0.051, 193.652, 193.97, 0.402, '#c5a46d')
  }
  box(-0.627, 4.459, -28.21, -26.762, 190.962, 192.75, light)
  for (let j = 0; j < 7; j++) {
    const v = -30.566 + j * 0.338,
      top = 191.783 + 0.138 * j
    box(-0.492, 4.39, v, v + 0.341, 190.948, top, '#c4c3bf')
    for (const x of [-0.494, 4.377])
      part(x, v + 0.165, (top + 191.501) / 2, 0.334, 0.341, top - 190.903, limestone, m)
  }
  for (const x of [-0.271, 1.944, 4.162]) {
    const a = [x, -30.371, 192.644],
      b = [x, -28.177, 193.674]
    bar(a, b, 0.054, metal, 'cyl')
    for (const q of [a, b]) bar(q, [q[0], q[1], q[2] - 1.096], 0.044, metal, 'cyl')
  }
  for (const [side, k, a, b, n] of [
    ['x-', -10.026, -7.05, 5.082, 3],
    ['x-', -11.116, 5.632, 21.012, 4],
    ['x+', 10.645, -7.06, 21.114, 7],
    ['x-', -13.197, 21.612, 33.137, 3],
  ]) {
    const end = a > 20
    const facade = wall(side, k)
    range(a, b, n, (t) => {
      for (let j = 0; j < (end ? 1 : 2); j++)
        facade.pane(t, 2.152, 193.029 + j * 3.809, 195.37 + j * 3.809, {
          columns: 3,
          trim: '#ddd9ce',
          frame: 0.069,
          tint: '#4b5354',
        })
    })
    if (!end) facade.panel((a + b) * 0.5, b - a, 196.073, 196.216, 0.148, light)
  }
}
