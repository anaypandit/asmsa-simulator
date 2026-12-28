import {
  median,
  upperMedian,
  walkEdge,
  oldSite,
  avenueCurb,
  placeFront,
  placeBack,
  placeFar,
  cornerLights,
  placePoles,
  placeMarkers,
  placeSigns,
  signPosts,
  pinePole,
  pineSign,
  pineLimit,
  churchPole,
  parishPole,
  pineHydrant,
} from './junction.js'
import { westGlass, wingHedges } from './presbyterian-wing.js'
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
  for (const line of [
    median,
    upperMedian,
    walkEdge,
    placeFront,
    placeBack,
    placeFar,
    avenueCurb,
    oldSite,
  ]) {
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
  streetSigns(art)
  crossingWires(art, f)
  islandFixtures(art, f, bush)
  wingHedges(art)
  hydrant(art, f, ...pineHydrant)
  const inlet = frame(art, { x: 141.348, z: 14.802, a: 0.122 })
  const floor = inlet.grade(0, 0)
  inlet.part(0, 0, floor + 0.011, 0.803, 1.254, 0.041, '#282729')
  for (let i = -8; i <= 8; i++) inlet.part(0, i * 0.07, floor + 0.046, 0.821, 0.031, 0.032, '#635f58')
  for (const u of [-0.4, 0, 0.4]) inlet.part(u, 0, floor + 0.048, 0.045, 1.283, 0.045, '#5c5852')
  for (const [x, z, h] of signPosts) {
    const y = grade(x, z),
      wide = h > 6.3
    const d = h > 10 ? 0.271 : wide ? 0.183 : 0.078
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
    if (side === 'x-') westGlass(c, arch)
    else arch(c, side, k, -15.548, 5.873, 195.38, 8.024, glass)
    const face = wall(side, k)
    for (const dir of [-1, 1]) {
      arch(c, side, k, -15.548 + dir * 4.885, 1.228, 195.236, 4.25)
      face.panel(-15.55 + dir * 3.743, 0.737, 191.245, 202.38, 0.482, limestone, m)
      face.panel(-15.55 + dir * 3.743, 0.888, 202.271, 202.414, 0.537, light)
      if (side === 'x+') face.panel(-15.55 + dir * 1.315, 0.099, 195.39, 202.742, 0.144, '#b9b6b1')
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
  // The opposite elevation is visible from the aerial camera.
  const east = wall('x+', 10.645)
  range(-7.06, 21.114, 7, (t) => {
    for (let j = 0; j < 2; j++)
      east.pane(t, 2.152, 193.029 + j * 3.809, 195.37 + j * 3.809, {
        columns: 3,
        trim: '#ddd9ce',
        frame: 0.069,
        tint: '#4b5354',
      })
  })
  east.panel(7.027, 28.174, 196.073, 196.216, 0.148, light)
}

// Original low-poly symbols. The crossing, direction arrow and two
// green blades sit on the narrow post, next to the wooden utility pole.
function streetSigns(art) {
  const [x, z] = pineSign
  const paper = '#f4f3e9',
    ink = '#1b2626',
    metal = '#777872'
  for (const [text, y, w, a] of [
    ['Pine', 194.481, 0.945, 0.389],
    ['Whittington Ave', 194.781, 1.249, -1.19],
  ]) {
    const f = frame(art, { x, z, a })
    f.part(0, 0, y, w, 0.077, 0.246, paper)
    f.part(0, 0, y, w - 0.023, 0.089, 0.214, '#247355')
    for (const s of [-1, 1])
      f.wall(s > 0 ? 'z+' : 'z-', 0.047 * s).letters(0, w - 0.085, y, 0.191, text, paper, 0.002)
  }
  // The stop panel faces eastbound traffic on Pine. Its rear is the
  // pale octagon visible from Whittington.
  const stop = frame(art, { x: x - 0.174, z: z + 0.088, a: -1.129 })
  for (const level of [193.84, 194.17]) stop.bar([0, -0.26, level], [0, 0.07, level], 0.044, metal)
  const vertices = (r, d) =>
    Array.from({ length: 8 }, (_, i) => {
      const a = (Math.PI * (i + 0.5)) / 4
      return [r * Math.cos(a), d, 194.032 + r * Math.sin(a)]
    })
  stop.face(vertices(0.434, 0.064), metal)
  stop.face(vertices(0.43, 0.071), paper)
  stop.face(vertices(0.402, 0.075), '#b93330')
  stop.wall('z+', 0.078).letters(0, 0.64, 194.032, 0.238, 'STOP', paper, 0.002)
  const f = frame(art, { x, z, a: Math.PI - 0.149 })
  const y = 193.723
  const panel = [
    [-0.395, -0.359],
    [0.395, -0.359],
    [0.395, 0.066],
    [0, 0.435],
    [-0.395, 0.066],
  ]
  const yellow = '#e5e963'
  for (const [scale, d, c] of [
    [1, 0.058, metal],
    [0.985, 0.064, yellow],
    [0.937, 0.071, ink],
    [0.89, 0.076, yellow],
  ])
    f.face(
      panel.map(([u, v]) => [u * scale, d, y + v * scale]),
      c,
    )
  f.part(0, 0.058, y - 0.558, 0.752, 0.039, 0.313, metal)
  f.part(0, 0.082, y - 0.558, 0.736, 0.016, 0.304, yellow)
  const sign = f.wall('z+', 0.095)
  const line = (a, b, c, d, w) => sign.rod(a, y + b, c, y + d, 0.006, w, ink)
  line(0.131, -0.477, -0.114, -0.642, 0.055)
  line(-0.114, -0.642, -0.077, -0.516, 0.049)
  line(-0.114, -0.642, 0.018, -0.641, 0.049)
  for (const [u, h] of [
    [0.107, 0.499],
    [-0.117, 0.381],
  ]) {
    const limb = (a, b, c, d, w) => line(u + a * h, b * h - 0.262, u + c * h, d * h - 0.262, w * h)
    f.part(
      u - 0.063 * h,
      0.105,
      y - 0.262 + 0.915 * h,
      0.167 * h,
      0.04,
      0.168 * h,
      ink,
      art.simple,
      0,
      'ball',
    )
    limb(0, 0.391, -0.048, 0.78, 0.156)
    limb(-0.03, 0.71, 0.172, 0.49, 0.082)
    limb(-0.035, 0.72, -0.213, 0.505, 0.079)
    limb(-0.213, 0.505, -0.251, 0.474, 0.079)
    limb(-0.01, 0.469, -0.202, 0.029, 0.104)
    limb(-0.017, 0.388, 0.192, 0.033, 0.105)
  }
  const limit = frame(art, { x: pineLimit[0], z: pineLimit[1], a: 2.559 })
  limit.part(0, 0, 194.453, 0.622, 0.065, 0.837, metal)
  limit.part(0, 0.045, 194.453, 0.595, 0.03, 0.814, paper)
  limit.part(0, 0.065, 194.453, 0.565, 0.018, 0.779, ink)
  limit.part(0, 0.081, 194.453, 0.544, 0.022, 0.756, paper)
  const speed = limit.wall('z+', 0.093)
  speed.letters(0, 0.476, 194.736, 0.127, 'SPEED', ink, 0.005)
  speed.letters(0, 0.444, 194.587, 0.126, 'LIMIT', ink, 0.005)
  speed.letters(0, 0.477, 194.308, 0.394, '25', ink, 0.005)
  limit.part(0, 0, 194.991, 0.649, 0.052, 0.234, ink)
  limit.part(0, 0.039, 194.991, 0.627, 0.033, 0.207, '#e7cf45')
  speed.letters(0, 0.562, 194.989, 0.164, 'SCHOOL', ink, 0.003)
}

// The arm of the light at the church end of the crossing sits just over
// 200.6 m. Each hanging wire is an estimated parabola between its supports.
function crossingWires(art, { bar, part }) {
  const [a, b] = pinePole
  const [u, v] = churchPole
  const wood = '#735746',
    steel = '#838282',
    dark = '#333536'
  // The pole outside the education wing is visible in both views
  // through the CIC lesson window. A robust fit to 77 returns locates
  // the long low span. The higher arm has a much sparser outline.
  const [px, pz] = parishPole
  const from = [u - 0.101, v, 199.119],
    to = [px - 0.137, pz, 198.168]
  for (let i = 0; i < 12; i++)
    bar(cable(from, to, 1.004, i / 12), cable(from, to, 1.004, (i + 1) / 12), 0.034, dark, 'cyl')
  bar([156.954, 51.176, 203.56], [159.198, 50.875, 203.6], 0.138, wood)
  for (const s of [-1, 1]) {
    bar([px, pz, 202.893], [px + s * 0.667, 51.053 - 0.089 * s, 203.566], 0.052, steel)
    part(px + s * 0.764, 51.053 - s * 0.102, 203.666, 0.118, 0.114, 0.164, dark, art.simple, 0, 'cyl')
  }
  bar([px, pz, 203.545], [px, 51.063, 203.563], 0.116, steel)
  part(px + 0.347, pz - 0.033, 196.437, 0.292, 0.563, 0.223, '#6a655b', art.simple, 0.149)
  bar([px, pz, 196.422], [px + 0.29, pz, 196.422], 0.131, wood)
  part(px - 0.123, pz, 198.172, 0.131, 0.234, 0.113, dark)
  bar([u, v - 1.423, 202.33], [u, v + 1.217, 202.33], 0.137, wood)
  bar([u - 1.088, v, 203.349], [u + 1.316, v, 203.349], 0.122, wood)
  for (const sign of [-1, 1]) {
    bar([u, v, 202.54], [u + sign * 0.87, v, 203.346], 0.05, steel)
    bar([u, v, 201.7], [u, v + sign * 0.836, 202.33], 0.049, steel)
  }
  bar([u, v, 199.717], [151.872, 12.049, 200.57], 0.073, steel, 'cyl')
  bar([u, v, 200.364], [151.928, 12.067, 200.69], 0.084, steel, 'cyl')
  bar([151.928, 12.067, 200.69], [150.91, 12.01, 200.69], 0.087, steel, 'cyl')
  part(150.682, 12.023, 200.661, 0.753, 0.383, 0.172, '#777974')
  part(150.682, 12.023, 200.564, 0.619, 0.317, 0.047, '#ffedd5', art.light)
  for (const [offset, level, sag] of [
    [-1.16, 202.455, 0.427],
    [-0.3, 202.438, 0.518],
    [0.31, 202.53, 0.341],
    [1.066, 202.425, 0.532],
    [0, 199.145, 0.714],
    [0.093, 197.94, 0.366],
  ]) {
    const x = level > 201
    const start = [a, b + offset, x ? 203.227 : level]
    const end = [u, v + offset, level]
    if (x) part(u, v + offset, 202.433, 0.122, 0.123, 0.237, dark, art.simple, 0, 'cyl')
    for (let j = 0; j < 8; j++)
      bar(cable(start, end, sag, j / 8), cable(start, end, sag, (j + 1) / 8), x ? 0.018 : 0.027, dark)
    if (level < 198) {
      for (const t of [0.108, 0.861]) {
        const [x, z, h] = cable(start, end, sag, t)
        part(x, z, h, 0.563, 0.163, 0.209, dark, art.simple, 0.18)
        part(x - 0.017, z - 0.087, h, 0.212, 0.023, 0.071, '#c67c32', art.simple, 0.18)
      }
    }
  }
}

function cable(start, end, slack, t) {
  const mix = (i) => start[i] * (1 - t) + end[i] * t
  return [mix(0), mix(1), mix(2) - 4 * t * (1 - t) * slack]
}

function islandFixtures(art, { part, grade, bar }, bush) {
  const pale = '#d1cbbd',
    silver = '#8f938d',
    wood = '#68503a',
    wire = '#343638'
  const levels = placePoles.map(([x, z, h]) => [x, z, grade(x, z) + h])
  for (const [x, z, cap] of levels) {
    bar([x - 1.416, z, cap - 0.361], [x + 1.303, z, cap - 0.361], 0.148, wood)
    for (const s of [-1, 1]) bar([x, z, cap - 1.077], [x + s * 0.977, z, cap - 0.344], 0.052, silver)
    for (const dx of [-1.16, -0.34, 0.986])
      part(x + dx, z, cap - 0.206, 0.129, 0.124, 0.235, wire, art.simple, 0, 'cyl')
    part(x, z, grade(x, z) + 0.445, 0.281, 0.28, 0.084, pale, art.simple, 0, 'cyl')
  }
  levels.push([churchPole[0], churchPole[1], 203.693])
  for (let i = 0; i < 3; i++) {
    const [x, z, h] = levels[i],
      [a, b, top] = levels[i + 1]
    for (const dx of [-1.16, -0.34, 0.986, 0]) {
      const dy = dx === 0 ? -4.274 : -0.115
      const sag = [0.052, 0.553, 0.921][i]
      const at = (t) => cable([x + dx, z, h + dy], [a + dx, b, top + dy], sag, t)
      for (let j = 0; j < 8; j++) bar(at(j / 8), at((j + 1) / 8), dx === 0 ? 0.033 : 0.019, wire)
    }
  }
  // The two short spans carry a pair of cylinders above the walk.
  for (const y of [195.183, 198.433]) {
    bar([149.834, -50.684, y], [150.043, -46.412, y], 0.237, wood)
    bar([149.56, -50.684, y], [149.767, -46.412, y], 0.174, wood)
  }
  for (const [x, z] of [
    [149.887, -49.287],
    [149.977, -47.838],
  ]) {
    part(x, z, 195.737, 0.643, 0.643, 1.001, '#968572', art.simple, 0, 'cyl')
    for (const dy of [195.303, 195.841, 196.226])
      part(x, z, dy, 0.676, 0.677, 0.037, silver, art.simple, 0, 'cyl')
    bar([x, z, 196.244], [x, z, 198.569], 0.03, wire)
  }
  for (const [x, z] of placeMarkers) {
    const y = grade(x, z)
    const f = frame(art, { x, z, a: 0.068 })
    f.part(0, 0, y + 0.59, 0.129, 0.129, 1.21, silver, art.simple, 0, 'cyl')
    f.part(0, 0, y + 1.582, 0.103, 1.004, 0.595, '#182b25')
    f.part(0, 0, y + 1.861, 0.315, 0.307, 0.103, '#182b25', art.simple, Math.PI / 2, 'cyl', Math.PI / 2)
    f.part(0, 0, y + 1.281, 0.109, 0.825, 0.091, '#182b25')
    const panel = f.wall('x-', -0.052)
    const brass = '#bcaa68'
    for (const dy of [1.318, 1.841]) panel.panel(0, 0.914, y + dy, y + dy + 0.021, 0.014, brass)
    for (const dz of [-0.463, 0.463]) panel.panel(dz, 0.022, y + 1.323, y + 1.858, 0.014, brass)
    // Indicate weathered lettering without inventing a transcription.
    for (let i = 0; i < 7; i++) {
      const h = y + 1.37 + i * 0.059
      for (const s of [-1, 1])
        panel.panel(0.183 * s, 0.293 + 0.038 * Math.sin(i * 3.7 + s), h, h + 0.018, 0.011, '#9e905a')
    }
  }
  for (const [x, z, h] of placeSigns.slice(0, 2)) {
    const y = grade(x, z) + h
    part(x, z, y - 0.303, 0.356, 0.061, 0.64, '#adada4', art.simple, -0.177)
    part(x - 0.01, z + 0.038, y - 0.303, 0.342, 0.021, 0.602, '#ebe9dc', art.simple, -0.177)
    part(x - 0.013, z + 0.051, y - 0.14, 0.219, 0.026, 0.056, '#a25342', art.simple, -0.177)
  }
  const [x, z, h] = placeSigns[2]
  const y = grade(x, z) + h
  const sign = frame(art, { x, z, a: -2.45 })
  sign.part(0, 0, y - 0.34, 0.659, 0.654, 0.084, pale, art.simple, 0, 'cyl', Math.PI / 2)
  sign.part(0, 0.019, y - 0.34, 0.622, 0.622, 0.087, '#bf4231', art.simple, 0, 'cyl', Math.PI / 2)
  sign.part(0, 0.071, y - 0.34, 0.508, 0.013, 0.127, '#fff9ec')
  const pole = frame(art, { x: 154.972, z: -36.646, a: 0 })
  const base = pole.grade(0, 0)
  pole.part(0, 0, base + 0.054, 2.12, 2.112, 0.229, '#b5a17c', art.simple, 0, 'cyl')
  pole.part(0, 0, base + 0.167, 1.794, 1.791, 0.022, '#684b39', art.simple, 0, 'cyl')
  for (const [u, v, r] of [
    [153.33, -50.337, 0.77],
    [152.973, -47.812, 0.383],
    [153.012, -43.367, 0.54],
    [154.986, -43.812, 0.426],
    [152.763, -49.226, 0.33],
  ])
    bush(u, v, r, 1.035)
  for (const [x, z, a] of [
    [156.883, -20.809, 0.334],
    [162.677, -16.643, -0.51],
  ]) {
    const f = frame(art, { x, z, a })
    const y = f.grade(0, 0)
    for (let i = -2; i < 3; i++) f.part(i * 0.133, 0, y + 0.765, 0.123, 1.872, 0.074, '#827356')
    for (const s of [-1, 1]) {
      f.part(s * 0.619, 0, y + 0.451, 0.271, 1.881, 0.077, '#85765b')
      for (const t of [-1, 1])
        f.bar([s * 0.614, 0.65 * t, y - 0.108], [s * 0.106, 0.65 * t, y + 0.723], 0.096, wood)
      f.part(0, s * 0.651, y + 0.374, 1.455, 0.117, 0.106, wood)
    }
  }
}
