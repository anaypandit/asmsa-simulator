import { pinboard } from './teach-details.js'
import { half, sequence, seed } from './model.js'
import { chair, ink, maple, oak, paper, planter, ring, steel, table } from './furniture.js'

// A low platform changes the walking surface, including under the feet
// of the avatars. Keep its local frame for the furnishings on the deck.
function deck(f, w, d, h, mat, edge) {
  f.box(0, h * 0.5, 0, w, h, d, mat)
  f.box(0, h - 0.021, d * 0.5, w, 0.039, 0.018, edge)
  const { x, z, a } = f
  f.model.rises.push({ x, z, a, w, d, height: h + f.y })
  f.shade(0, 0, w, d, 0.37)
  return f.at(0, 0, 0, h)
}

// The wide projected welcome slide in the architect's rendering uses
// the whole front elevation. This illustration is drawn from the same
// column rhythm and materials as the simulator's CIC facade.
function welcome(g, w, h) {
  g.scale(w / 900, h / 506)
  const rect = (x, y, W, H, c) => {
    g.fillStyle = c
    g.fillRect(x, y, W, H)
  }
  const poly = (c, ...pts) => {
    g.fillStyle = c
    g.beginPath()
    pts.forEach(([x, y]) => g.lineTo(x, y))
    g.closePath()
    g.fill()
  }
  rect(0, 0, 900, 506, '#ecece0')
  const rand = seed('ridge')
  for (let k = 0; k < 3; k++) {
    const points = []
    for (let x = 0; x <= 900; x += 3)
      points.push([x, 305 + 35 * k + 16 * Math.sin(x * 0.011 + k) + 19 * Math.cos(0.02 * x) + rand() * 9])
    poly(['#c1cbbb', '#a9baad', '#749487'][k], ...points, [900, 506], [0, 506])
  }
  rect(0, 464, 900, 42, '#687b72')
  poly('#7b5241', [36, 250], [307, 192], [579, 290], [579, 447], [36, 422])
  poly('#bc8565', [36, 250], [307, 192], [307, 456], [36, 431])
  poly('#6d8978', [309, 162], [593, 273], [593, 367], [309, 310])
  for (let k = 0; k < 6; k++) {
    const x = 319 + k * 46,
      y = 202 + k * 15
    poly('#334745', [x, y], [x + 32, y + 12], [x + 32, y + 69], [x, y + 57])
  }
  poly('#37424c', [19, 146], [277, 69], [351, 108], [351, 349], [19, 307])
  poly('#526369', [19, 146], [277, 69], [277, 337], [19, 307])
  for (let k = 0; k < 8; k++) {
    const x = 40 + k * 27,
      y = 171 - k * 7,
      end = 278 + k * 1.62
    poly('#bdcfd1', [x, y], [x + 25, y - 6], [x + 25, end + 1.5], [x, end])
    rect(x, y + 26 - k * 2, 25, 1.8, '#476063')
    rect(x, end - 28, 25, 1.8, '#476063')
  }
  poly('#455759', [46, 329], [238, 342], [238, 444], [46, 431])
  for (let k = 0; k < 6; k++) rect(57 + k * 27, 343 + k * 1.4, 22, 85, '#afc6bd')
  for (let k = 0; k < 4; k++) rect(72 - k * 6, 430 + k * 10, 189 + 12 * k, 8, '#d8d2bf')
  rect(0, 483, 900, 23, '#1b4556')
  g.textAlign = 'right'
  g.fillStyle = '#193b55'
  g.font = '700 67px Georgia'
  g.fillText('ASMSA', 836, 118)
  rect(699, 143, 136, 4, '#bc8e3b')
  g.font = '500 32px Arial'
  g.fillText('Oaklawn Foundation', 836, 204)
  g.fillText('Community Center', 836, 243)
}
function projection(g, w) {
  const h = (w * 9) / 16
  g.box(0, 0, 0.014, w + 0.105, h + 0.108, 0.09, ink)
  g.box(0, 0.5 * h + 0.096, 0.034, w + 0.304, 0.134, 0.159, 'metal #80817a')
  g.panel(0, 0, 0.061, w, h, 'oaklawn-welcome', welcome, 0, 0, true)
  for (const s of [-1, 1]) {
    const x = (w * 0.5 + 0.594) * s
    g.box(x, 0.3, 0.144, 0.353, 0.762, 0.378, '#28282b')
    g.box(x, 0.3, 0.346, 0.348, 0.754, 0.022, 'fabric #161619')
    g.box(x, -0.005, 0.359, 0.056, 0.037, 0.004, 'metal #bab6ae')
  }
}
function forumCeiling(f, w, d, H) {
  // Dark recessed channels between the tile rafts. Six wide luminous
  // hoops, seen in the concept and echoed by the fair photographs.
  const wide = (w - 0.76) / 2,
    deep = (d - 0.79) / 3
  for (const side of [-1, 1])
    for (const row of [-1, 0, 1]) {
      const q = f.at(side * wide * 0.5, deep * row)
      const width = wide - 0.34,
        depth = deep - 0.35
      q.box(0, H - 0.114, 0, width, 0.219, depth, '#514e4a')
      q.box(0, H - 0.224, 0, width - 0.044, 0.041, depth - 0.044, 'tile #e3ded2')
      for (let i = -2; i <= 2; i++)
        for (let j = -1; j <= 1; j++) {
          const x = i * width * 0.195,
            z = j * depth * 0.34
          q.cyl(x, H - 0.247, z, 0.235, 0.038, 'metal #878681')
          q.cyl(x, H - 0.269, z, 0.177, 0.011, 'glow #fff3d6')
          if (i % 2 === 0) q.light(x, H - 0.292, z, 3.11, 0.45)
        }
      for (const s of [-1, 1]) {
        const vent = q.at(s * width * 0.304, -depth * 0.36)
        vent.box(0, H - 0.248, 0, 0.622, 0.018, 0.612, '#6f716e')
        for (let k = 0; k < 5; k++)
          vent.box(0, H - 0.265 - k * 0.013, 0, 0.562 - k * 0.1, 0.017, 0.552 - k * 0.1, 'metal #a19e93')
      }
      ring(q, 2.37, H - 0.24, 1.46)
    }
  for (const side of [-1, 1]) {
    const h = side > 0 ? 0.151 : 0.315
    f.box(0, H - 0.16, side * (d * 0.5 - 0.25), w - 0.441, 0.315, 0.31, 'plaster #cecabe')
    f.box(side * (w * 0.5 - 0.25), H - h * 0.5, 0, 0.31, h, d - 0.232, 'plaster #cecabe')
  }
}
function banquetSeat(f) {
  f.seat(0.482, 'banquet')
  // Simple sled frames keep the many identical padded seats inexpensive.
  const legs = 'metal #756e61',
    cloth = 'fabric #8b8579'
  for (const s of [-1, 1]) {
    const x = s * 0.21
    f.beam([x, 0.032, -0.209], [x, 0.445, -0.169], 0.023, legs)
    f.beam([x, 0.032, 0.217], [x, 0.445, 0.165], 0.023, legs)
    f.box(x, 0.02, 0.004, 0.028, 0.04, 0.453, legs)
    f.beam([x, 0.397, -0.18], [x, 0.638, -0.216], 0.021, legs)
  }
  f.box(0, 0.444, 0, 0.463, 0.076, 0.448, cloth)
  f.soft(0, 0.754, -0.228, 0.456, 0.414, 0.067, cloth, 0, -0.128)
  f.block(0, -0.019, 0.473, 0.485, 0.97)
}
function eventTable(f, random, k) {
  const radius = 0.893
  table(f, 2 * radius, 2 * radius, 0.752, k % 3 ? 'oak #b78f66' : 'oak #be976a', true)
  f.cyl(0, 0.422, 0, 0.182, 0.549, 'metal #534e49')
  for (let i = 0; i < 6; i++) {
    const g = f.at(0, 0, (i * Math.PI) / 3).at(0, -1.123 - random() * 0.113, (random() - 0.5) * 0.145)
    banquetSeat(g)
  }
  if (k % 4 === 0) {
    const a = f.at(0.18, 0.467, 0.28, 0.752)
    a.box(0, 0.007, 0, 0.243, 0.014, 0.312, '#1f475c')
    a.box(0.019, 0.015, 0.019, 0.197, 0.002, 0.253, paper)
    a.rod([-0.076, 0.025, -0.058], [-0.054, 0.025, 0.129], 0.009, '#e1aa3b')
  }
}
function forumStage(f, w, d, H) {
  // Two open risers continue round the short ends of the platform.
  const stage = f.at(w * 0.5 - 0.131, 0, -half)
  const length = Math.min(9.13, d * 0.38)
  deck(stage.at(0, 1.61), length + 0.644, 3.22, 0.156, 'oak #866145', 'metal #968573')
  const top = deck(stage.at(0, 1.45, 0, 0.156), length, 2.9, 0.156, 'oak #b38860', 'metal #ac9470')
  for (let i = 0; i < 4; i++) banquetSeat(top.at(-0.37 + i * 0.957, -0.014))
  const q = top.at(-length * 0.303, 0.498)
  q.box(0, 0.042, 0, 0.767, 0.084, 0.597, 'oak #805834')
  q.box(0, 0.568, 0, 0.654, 1.039, 0.455, 'oak #966237')
  q.box(0, 0.584, 0.228, 0.545, 0.875, 0.021, 'oak #b97f4b')
  q.box(0, 1.119, 0, 0.778, 0.084, 0.605, oak, 0, -0.156)
  q.box(0, 1.161, 0, 0.682, 0.019, 0.526, '#282c2d', 0, -0.156)
  q.rod([0.275, 1.192, 0.215], [0.275, 1.444, 0.144], 0.017, ink)
  q.rod([0.275, 1.444, 0.144], [0.165, 1.475, -0.089], 0.015, ink)
  q.rod([0.165, 1.475, -0.089], [0.134, 1.479, -0.162], 0.042, ink)
  q.block(0, 0, 0.779, 0.598, 1.49)
  for (const s of [-1, 1]) {
    // Both projections fit between the pair of gallery doors.
    projection(stage.at(s * 4.286, 0, 0, H * 0.576), 5.753)
    planter(stage.at(s * (length * 0.5 + 1.332), 1.245), 1.61, 35 + s)
    for (const k of [0, 1, 2]) {
      const a = stage.at(s * (d * 0.5 - 1.37 - k * 0.79), 0)
      a.box(0, H * 0.46, 0.027, 0.714, H * 0.596, 0.067, 'fabric #b5ab9d')
      a.block(0, 0.034, 0.714, 0.069, H * 0.755, 0, H * 0.16)
    }
  }
}
export function oaklawn(f, w, d, H) {
  forumCeiling(f, w, d, H)
  forumStage(f, w, d, H)
  const random = seed(f.room.id)
  // Preserve two aisles along the long walls and keep the third of
  // the room immediately in front of the lectern clear for speakers.
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 4.198
    sequence(-d * 0.38, d * 0.38, 7, (z, j) => {
      if (i === 3 && Math.abs(z) < 6.884) return
      eventTable(f.at(x, z, 0.19 + random() * 0.34), random, i * 7 + j)
    })
  }
  f.target(-5.142, d * 0.5 - 2.246, Math.PI - 0.568, 0.038)
}

function standPage(g, w, h) {
  g.fillStyle = '#f1efe3'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#373a36'
  g.textAlign = 'center'
  g.font = '500 ' + Math.round(h * 0.052) + 'px Georgia'
  g.fillText('Ensemble', w * 0.5, h * 0.117)
  g.fillStyle = '#797b77'
  // Blank manuscript paper. The two leaves on each rack share the print.
  for (let j = 0; j < 8; j++)
    for (let i = 0; i < 5; i++) g.fillRect(w * 0.066, h * (0.185 + j * 0.096 + i * 0.009), w * 0.87, 1.05)
}
function stand(f, h, open) {
  const pitch = -0.336
  f.cyl(0, h * 0.493, 0, 0.027, h * 0.962, 'metal #454340')
  f.cyl(0, 0.302, 0, 0.045, 0.514, ink)
  f.cyl(0, 0.569, 0, 0.069, 0.037, ink)
  for (let i = 0; i < 3; i++) {
    const a = f.at(0, 0, (2 * Math.PI * i) / 3)
    a.beam([0, 0.188, 0], [0, 0.028, 0.235], 0.026, ink, 0.042)
    a.box(0, 0.021, 0.227, 0.045, 0.038, 0.066, 'rubber #242427')
  }
  f.soft(0, h + 0.077, 0, 0.515, 0.333, 0.019, '#202125', 0, pitch)
  f.box(0, h - 0.071, 0.093, 0.509, 0.018, 0.071, 'metal #24252a', 0, pitch)
  if (open)
    for (const i of [-1, 1]) {
      f.panel(0.111 * i, h + 0.08, 0.012, 0.215, 0.298, 'morris-fold', standPage, 0, pitch)
    }
  f.block(0, 0.015, 0.513, 0.329, h + 0.247)
}
function uprightPiano(q) {
  const piano = 'metal #2b2928'
  q.box(0, 0.622, -0.132, 1.495, 1.198, 0.323, piano)
  q.box(0, 1.249, -0.119, 1.526, 0.059, 0.376, '#1f2020')
  q.box(0, 0.692, 0.131, 1.471, 0.099, 0.339, piano)
  q.box(0, 0.882, 0.053, 1.391, 0.18, 0.037, '#15171b', 0, -0.237)
  q.box(0, 0.8, 0.095, 1.209, 0.03, 0.043, 'oak #51412d')
  q.box(0, 1.131, 0.032, 0.173, 0.036, 0.008, 'metal #dec586')
  q.box(0, 0.088, 0.014, 1.462, 0.079, 0.138, piano)
  for (const i of [-1, 1]) {
    q.box(0.704 * i, 0.36, 0.244, 0.084, 0.642, 0.103, piano)
    q.box(0.7 * i, 0.719, 0.153, 0.086, 0.172, 0.33, piano)
    q.box(0.693 * i, 0.08, 0.131, 0.134, 0.1, 0.409, piano)
    q.cyl(0.7 * i, 0.035, 0.22, 0.063, 0.064, 'metal #a6925c')
  }
  for (const i of [-1, 0, 1])
    q.box(i * 0.081, 0.075, 0.148, 0.042, 0.021, 0.136, 'metal #d6a85a', 0, -0.064)
  const step = 1.258 / 52
  for (let i = 0; i < 52; i++) {
    const x = (i - 25.5) * step
    q.box(x, 0.755, 0.192, step - 0.0015, 0.031, 0.206, '#f2f0e3')
    if (![1, 4].includes(i % 7) && i < 51) q.box(x + step / 2, 0.784, 0.154, 0.014, 0.035, 0.122, ink)
  }
  q.block(0, 0, 1.508, 0.642, 1.287)
  q.soft(0.093, 0.486, 0.732, 0.792, 0.073, 0.376, 'leather #363636')
  for (const s of [-1, 1])
    for (const k of [-1, 1]) {
      q.box(0.093 + s * 0.337, 0.227, 0.732 + 0.132 * k, 0.048, 0.455, 0.047, ink)
    }
  q.block(0.093, 0.732, 0.799, 0.383, 0.525)
}
function strings(q, scale) {
  // Turned waist, arched top and an ebony fingerboard. Profiles are
  // mirrored about the bridge so mixed-size instruments share a pattern.
  const heights = [
    [0, 0.04],
    [0.014, 0.132],
    [0.038, 0.166],
    [0.103, 0.202],
    [0.17, 0.209],
    [0.224, 0.191],
    [0.265, 0.159],
    [0.278, 0.166],
    [0.289, 0.124],
    [0.345, 0.103],
    [0.383, 0.124],
    [0.406, 0.147],
    [0.431, 0.14],
    [0.495, 0.172],
    [0.551, 0.166],
    [0.599, 0.141],
    [0.639, 0.088],
    [0.651, 0.048],
    [0.68, 0.036],
  ]
  const y = 0.162,
    t = 0.062 * scale
  const shell = heights
    .map(([h, x]) => [x, h])
    .concat(
      heights
        .slice()
        .reverse()
        .map(([h, x]) => [-x, h]),
    )
  const outline = (i, d) => [shell[i][0] * scale, shell[i][1] * scale + y, d * t]
  for (const k of [-1, 1])
    q.poly(
      shell.map((_, i) => outline(i, k)),
      'oak #b05c25',
    )
  for (let i = 0; i < shell.length; i++) {
    const j = (i + 1) % shell.length
    q.poly([outline(i, -1), outline(i, 1), outline(j, 1), outline(j, -1)], 'oak #854022')
    q.beam(outline(i, 1), outline(j, 1), 0.006, '#502b24')
  }
  q.cyl(0, 0.083, 0, 0.013, 0.165, steel)
  const wood = 'oak #62311f'
  q.box(0, y + 0.833 * scale, -0.002, 0.061 * scale, 0.404 * scale, 0.044 * scale, wood)
  q.box(
    0,
    y + 0.712 * scale,
    0.043 * scale,
    0.069 * scale,
    0.555 * scale,
    0.024 * scale,
    '#252127',
    0,
    -0.098,
  )
  q.box(
    0,
    y + 0.15 * scale,
    0.082 * scale,
    0.065 * scale,
    0.242 * scale,
    0.021 * scale,
    '#282329',
    0,
    0.124,
  )
  q.box(0, y + 0.316 * scale, 0.088 * scale, 0.105 * scale, 0.022, 0.069 * scale, maple)
  q.cylinder(0, y + 1.082 * scale, 0.002, 0.098 * scale, 0.072 * scale, 0.08 * scale, wood, 0, 0, half)
  for (let i = 0; i < 4; i++) {
    const s = i % 2 === 0 ? -1 : 1
    const x = (i - 1.5) * 0.012 * scale
    q.rod([x, y + 0.245 * scale, 0.099 * scale], [x, y + 0.323 * scale, 0.123 * scale], 0.0017, steel)
    q.rod(
      [x, y + 0.313 * scale, 0.123 * scale],
      [x * 0.66, y + 0.941 * scale, 0.039 * scale],
      0.0017,
      steel,
    )
    const h = y + (0.925 + i * 0.033) * scale
    q.rod([0, h, 0], [s * 0.064 * scale, h, 0], 0.009, ink)
    q.ball(s * 0.068 * scale, h, 0, 0.031, 0.025, 0.014, ink)
  }
  for (const s of [-1, 1]) {
    const x = s * 0.081 * scale
    q.rod([x - 0.014 * s, y + 0.241 * scale, t], [x + 0.012 * s, y + 0.375 * scale, t], 0.008, ink)
    q.box(s * 0.155, 0.039, 0, 0.021, 0.074, 0.382, ink)
    q.rod([s * 0.155, 0.046, -0.166], [0, 0.647 * scale, -0.12], 0.025, ink)
    q.rod([s * 0.155, 0.075, 0.064], [s * 0.155, 0.278, 0.114 * scale], 0.022, ink)
  }
  q.block(0, 0, 0.43 * scale, 0.42, y + 1.117 * scale)
}
function tallSeat(f) {
  f.cyl(0, 0.665, 0, 0.419, 0.064, 'leather #393738')
  f.cyl(0, 0.697, 0, 0.354, 0.018, maple)
  const metal = 'metal #98948c'
  for (let i = 0; i < 4; i++) {
    const leg = f.at(0, 0, i * half + 0.785)
    leg.rod([0, 0.031, 0.212], [0, 0.652, 0.142], 0.025, metal)
    leg.cyl(0, 0.019, 0.212, 0.032, 0.038, ink)
  }
  for (let j = 0; j < 16; j++) {
    const q = f.at(0, 0, (j * Math.PI) / 8)
    q.box(0, 0.246, 0.185, 0.076, 0.017, 0.017, metal)
  }
  f.block(0, 0, 0.422, 0.422, 0.71)
}

export function music(f, w, d, H) {
  const podium = d * 0.219
  const platform = deck(f.at(0, podium), 1.58, 1.231, 0.159, 'carpet #91362c', 'metal #682d2c')
  tallSeat(platform.at(0.391, 0.242))
  const bin = f.at(1.221, podium + 0.454)
  bin.cyl(0, 0.23, 0, 0.353, 0.461, '#333437')
  bin.cyl(0, 0.457, 0, 0.382, 0.033, ink)
  bin.cyl(0, 0.474, 0, 0.321, 0.005, '#17151a')
  bin.block(0, 0, 0.386, 0.386, 0.479)
  stand(platform.at(-0.153, -0.413), 1.075, true)
  // Arrange players in curved sections, leaving a sightline to the
  // conductor and room to cross behind the last row.
  const random = seed(147)
  for (const s of [-1, 1]) {
    for (const [i, [r, n, spacing]] of [
      [2.57, 3, 0.387],
      [4.195, 4, 0.259],
      [5.85, 4, 0.192],
      [6.963, 3, 0.126],
    ].entries()) {
      for (let j = 0; j < n; j++) {
        const angle = s * (j + 1) * spacing
        const seat = f.at(0, podium, -angle).at(0, -r)
        chair(seat.at(0, 0, (random() - 0.5) * 0.08), '#57595a', 'dark')
        stand(seat.at(0, 0.473, Math.PI), 0.813 + random() * 0.185, (i + j) % 3 !== 2)
      }
    }
  }
  uprightPiano(f.at(w * 0.5 - 1.094, -d * 0.5 + 0.493, -0.081))
  for (const i of [0, 1, 2])
    strings(
      f.at(-w * 0.5 + 0.754 + i * 0.862, -d * 0.5 + 0.519, 0.325 - i * 0.112),
      i === 0 ? 1.58 : i === 1 ? 1.188 : 1,
    )
  // The podium backs onto the curved lobby return. Keep the fabric
  // absorbers opposite the vertical windows, clear of both entries.
  const panel = f.at(-w * 0.5 + 0.153, 0, half)
  for (const z of [-0.871, 0.403, 1.677, 2.951, 4.225]) {
    panel.box(z, 2.18, -0.063, 0.842, 1.317, 0.051, '#6a635b')
    panel.box(z, 2.18, 0, 0.987, 1.415, 0.083, 'fabric #c9c4bb')
    panel.block(z, 0.007, 0.987, 0.095, 2.899, 0, 1.473)
  }
  for (const x of [-3.443, 0, 3.443]) {
    for (const z of [-3.819, -0.77, 2.278, 4.446]) {
      if ((x < -1 && z > 1.8) || (x < 1 && z > 4)) continue
      f.box(x, H - 0.029, z, 0.627, 0.057, 1.225, 'metal #a3a094')
      f.box(x, H - 0.057, z, 0.581, 0.023, 1.174, 'glow #fff8eb')
      f.light(x, H - 0.105, z, 3.531, 1.081)
    }
  }
  for (const s of [-1, 1])
    for (const j of [-1, 0, 1]) {
      if (s < 0 && j > 0) continue
      const grille = f.at(s * w * 0.186, j * d * 0.319)
      grille.box(0, H - 0.026, 0, 0.493, 0.056, 0.241, 'metal #c5c6bf')
      for (let i = 0; i < 6; i++)
        grille.box(0, H - 0.055, (i - 2.5) * 0.027, 0.407, 0.006, 0.016, '#4d504e')
    }
  f.target(-4.383, -0.541, half - 0.085, 0.127)
}

function curtain(f, w, h, col, fall = 0.091) {
  const n = Math.ceil(w / 0.154)
  for (let k = 0; k < n; k++) {
    const x = (k / n - 0.5) * w,
      step = w / n
    for (let i = 0; i < 6; i++) {
      const edge = (t) => [x + (t * step) / 6, fall * (1 - Math.cos((t * Math.PI) / 3)) * 0.5]
      const [a, b] = edge(i),
        [u, v] = edge(i + 1)
      f.poly(
        [
          [a, 0.019, b],
          [u, 0.019, v],
          [u, h, v],
          [a, h, b],
        ],
        col,
      )
    }
  }
  f.block(0, fall * 0.5, w, fall, h)
}

function wardrobe(f) {
  const metal = 'metal #767d7e'
  for (const s of [-1, 1]) {
    const x = s * 0.966
    f.box(x, 0.116, 0, 0.048, 0.049, 0.593, metal)
    f.cyl(x, 0.883, 0, 0.036, 1.594, metal)
    for (const j of [-1, 1]) f.cylinder(x, 0.054, j * 0.218, 0.107, 0.052, 0.107, ink, 0, 0, half)
  }
  f.rod([-0.998, 1.669, 0], [0.998, 1.669, 0], 0.039, metal)
  f.rod([-0.954, 0.168, 0], [0.954, 0.168, 0], 0.036, metal)
  const rnd = seed('wardrobe')
  sequence(-0.783, 0.765, 11, (x, i) => {
    const top = f.at(x, 0, half - 0.15 + rnd() * 0.3, 1.54)
    const color = 'fabric ' + ['#34587e', '#392f37', '#65536b', '#85463d', '#bb9b66', '#315553'][i % 6]
    top.rod([0, 0, 0], [0, 0.133, 0], 0.011, steel)
    top.cylinder(0, 0.022, 0, 0.073, 0.047, 0.043, color)
    const l = 0.681 + rnd() * 0.497
    top.box(0, -l * 0.5, 0, 0.387, l, 0.111, color)
    for (const s of [-1, 1]) {
      top.beam([s * 0.169, -0.039, 0], [s * 0.251, -0.533, -0.023], 0.104, color, 0.095)
      top.box(s * 0.086, -0.246, 0.056, 0.022, 0.442, 0.009, color, 0, 0, -s * 0.117)
    }
  })
  f.block(0, 0, 2.045, 0.662, 1.687)
}

function rig(f, w, H) {
  const dark = 'metal #3b3a3a'
  f.rod([-w / 2, H - 0.159, 0], [w / 2, H - 0.159, 0], 0.053, dark)
  for (const s of [-1, 1]) f.cyl(s * w * 0.437, H - 0.086, 0, 0.04, 0.174, dark)
  sequence(-w * 0.391, w * 0.391, 5, (x) => {
    const light = f.at(x, 0, -x * 0.104, H - 0.32)
    light.cyl(0, 0.056, 0, 0.034, 0.216, dark)
    light.rod([0, 0.016, 0.087], [0, -0.134, -0.092], 0.183, ink)
    light.rod([0, -0.128, -0.086], [0, -0.151, -0.114], 0.207, dark)
    light.rod([0, -0.151, -0.114], [0, -0.156, -0.121], 0.149, 'glow #ffe8bc')
    for (const s of [-1, 1])
      light.box(s * 0.117, -0.187, -0.173, 0.011, 0.125, 0.159, dark, -s * 0.316, 0.183)
    light.light(0, -0.333, -1.662, 1.446, 0.587)
  })
}

export function drama(f, w, d, H) {
  const width = w - 0.684,
    depth = Math.min(d * 0.349, 2.734)
  const q = f.at(0, -d * 0.5 + 0.159)
  const stage = deck(q.at(0, depth * 0.5), width, depth, 0.145, 'wood #6b4933', 'rubber #38332f')
  // A blackout lining behind the folds covers the rear glazing.
  q.box(0, H * 0.5, 0.027, width, H - 0.117, 0.021, 'fabric #27232a')
  q.box(0, H - 0.133, 0.311, width + 0.127, 0.197, 0.596, '#2a2427')
  curtain(q.at(0, 0.043, 0, 0.146), width, H - 0.349, 'fabric #3f3941', 0.124)
  for (const s of [-1, 1]) {
    q.box(s * (width * 0.5 - 0.065), H - 0.116, 0.787, 0.156, 0.224, 1.481, '#372e35')
    curtain(q.at(s * width * 0.417, 0.394, 0, 0.146), width * 0.169, H - 0.381, 'fabric #6b2b32', 0.147)
    curtain(
      q.at(s * (width * 0.5 - 0.014), 1.021, -s * half, 0.146),
      0.961,
      H - 0.349,
      'fabric #453542',
      0.074,
    )
    const cube = stage.at(s * width * 0.279, 0.094, s * 0.417)
    cube.box(0, 0.244, 0, 0.491, 0.488, 0.491, 'oak #744f37')
    cube.box(0, 0.49, 0, 0.507, 0.021, 0.507, maple)
    cube.box(0, 0.393, 0.246, 0.136, 0.035, 0.008, '#271d1a')
    cube.block(0, 0, 0.511, 0.511, 0.51)
    for (const t of [-1, 1])
      stage.box(s * width * 0.167, 0.003, 0.178, 0.034, 0.006, 0.244, '#eac565', t * 0.784)
  }
  q.box(0, H - 0.242, 0.433, width + 0.098, 0.323, 0.35, 'fabric #422531')
  rig(q.at(0, depth + 0.232), width - 0.424, H)
  wardrobe(f.at(-w * 0.5 + 0.534, 0.351, half))
  pinboard(f.at(w * 0.5 - 0.148, 0.33, -half), 2.331)
  const count = w >= 7.75 ? 3 : 2
  for (const s of [-1, 1]) {
    for (let i = 0; i < count; i++)
      chair(
        f.at(s * (1.007 + i * 0.738), d * 0.278 + 0.092 * i, Math.PI + s * 0.084 * i),
        '#393940',
        'dark',
      )
  }
  f.target(0.012, d * 0.5 - 0.721, Math.PI - 0.048, 0.191)
}
