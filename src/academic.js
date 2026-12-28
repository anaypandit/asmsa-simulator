import { deckSurface } from './gallery-floor.js'
import { galleryFurniture } from './gallery-seats.js'
import { wallLetters } from './cic-lettering.js'
import { wallSpots, wallBed, signSoil, signLevel } from './cic-plaza.js'
import { perforated } from './ramp-rail.js'
import {
  avenueLights,
  lessonPier,
  plazaGlass,
  galleryBays as opening,
  galleryFace,
  galleryReturn,
  hallSideLights,
  hallGalleryDoor,
  hallFront,
  hallFrame,
  studioSlots,
  studioClerestories,
} from './cic-glazing.js'
import { cicTerrace } from './cic-terrace.js'
import { rearBay, workshopWindows } from './cic-back.js'
import { diagonalAxis, diagonalSteps } from './cic-diagonal.js'
import {
  hallEdge,
  hallPier,
  cicDoorLine,
  highWalk,
  officeHead,
  officeLights,
  officeSill,
  officeSlots,
} from './cic-lobby.js'
import { lobbyFace, porch } from './cic-porch.js'
import { treadFinish } from './pavement-finish.js'
import { lowerCic } from './roofs.js'
import {
  cicSign,
  surface,
  foundation,
  signEdge,
  signStart,
  signReturn,
  signRim,
  signHead,
} from './landings.js'
import { academicAxis, cicAxis, blocks, local, world, driveEnclosure } from './layout.js'
import { frame, hydrant, colors as C, range, span } from './construction.js'

export function academic(art) {
  const { wall, box, part } = frame(art, academicAxis)
  const { glass, masonry, flush } = art
  const tan = '#dac099',
    trim = '#51473e',
    dark = '#24212a'
  // The upper wall steps out in two bands. In the plaza photograph, a
  // splayed brick sill leads back to the horizontal window. The narrow
  // lower strips run continuously down the two sides of each panel.
  function bays(direction, at, intervals, east = false) {
    const side = wall(direction, at)
    const underside = 211.612,
      sill = 213.228,
      head = 215.039
    const [first] = intervals[0],
      last = intervals.at(-1)[1]
    const stripWidth = 0.614
    for (let i = 0; i < intervals.length; i++) {
      const [a, b] = intervals[i],
        mid = (a + b) / 2,
        w = b - a
      const below = direction === 'z+' && !east && i === 2 ? 203.75 : 194.963
      side.panel(mid, w, below, underside, 0.053, '#483e31')
      side.panel(mid, w - 2 * stripWidth, below, underside, 0.104, tan, masonry)
      for (const dir of [-1, 1]) {
        const center = mid + (dir * (w - stripWidth)) / 2
        side.panel(center, stripWidth, below, underside, 0.061, dark)
        side.panel(center, stripWidth - 0.048, below + 0.033, underside - 0.023, 0.071, '#1b1825', glass)
        for (let j = 0; j < 8; j++) {
          const y = 196.777 + j * 1.94
          if (y < below) continue
          side.panel(center, stripWidth - 0.003, y, y + (j % 2 ? 0.043 : 0.028), 0.079, trim)
        }
        if (direction === 'x+' && below < 198) {
          // Dark grilles on the short face, visible in the 2020 image.
          side.panel(center, 0.541, 198.24, 199.221, 0.088, '#45443e')
          span(198.26, 199.19, 9, (y) => side.panel(center, 0.525, y, y + 0.034, 0.121, '#8d8274'))
        }
      }
      const edge = i === 0 ? a - 0.28 : 0.5 * (a + intervals[i - 1][1]) + 0.052
      const right = i === intervals.length - 1 ? b + 0.28 : 0.5 * (b + intervals[i + 1][0]) - 0.052
      const upper = (edge + right) / 2,
        width = right - edge
      side.panel(upper, width, underside, 212.862, 0.493, tan, masonry)
      side.panel(upper, width, underside - 0.014, underside + 0.087, 0.551, '#dfc7a4')
      side.panel(upper, width, head, 216.719, 0.481, tan, masonry)
      side.panel(upper, width, head - 0.032, head + 0.081, 0.525, '#beaa8b')
      side.pane(mid, w - 0.151, sill - 0.107, head + 0.024, {
        columns: direction === 'x-' ? 4 : 5,
        tint: '#241f24',
        trim: '#4d453b',
        offset: 0.058,
        frame: 0.042,
        reveal: 0.04,
        sill: false,
      })
      const corner = (t, d, y) => [...side.uv(t, d), y]
      const { face } = frame(art, academicAxis)
      face(
        [
          corner(a, 0.46, 212.838),
          corner(b, 0.46, 212.838),
          corner(b, 0.063, sill),
          corner(a, 0.063, sill),
        ],
        '#c6ad88',
        masonry,
      )
      for (const [j, k] of [
        [edge, a + 0.072],
        [b - 0.072, right],
      ])
        side.panel((j + k) * 0.5, k - j, 212.823, head, 0.464, tan, masonry)
      if (i === 0) continue
      const prev = intervals[i - 1][1]
      const spread = a - prev
      if (spread > 1.79) {
        side.panel((a + prev) * 0.5, spread, 192.8, 216.72, 0.419, tan, masonry)
      } else {
        side.panel((a + prev) * 0.5, spread, 193.51, underside, 0.117, tan, masonry)
        side.panel((a + prev) * 0.5, 0.1, underside, 216.74, 0.337, '#ac9676', masonry)
      }
    }
    for (const [t, d] of [
      [first, -1],
      [last, 1],
    ])
      side.panel(t + d * 0.332, 0.665, 192.7, 216.696, 0.441, tan, masonry)
  }
  // The end-to-end section differs on the short elevations. Their
  // projecting central pier is a little over three metres wide.
  for (const block of [blocks.academicWest, blocks.academicEast]) {
    const [u, v] = local(academicAxis, block.x, block.z)
    const a = u - block.w * 0.5,
      b = u + block.w * 0.5,
      c = v - block.d * 0.5,
      d = v + block.d * 0.5
    box(a, b, c, d, 192.53, 216.66, tan, masonry)
    for (const x of [a, b])
      for (const z of [c, d]) {
        part(x, z, 204.868, 1.161, 1.152, 23.668, tan, masonry)
      }
    const east = block === blocks.academicEast
    const pattern = east
      ? [
          [2.456, 8.429],
          [9.237, 16.365],
          [17.142, 23.523],
        ]
      : [
          [-21.317, -14.711],
          [-14.039, -7.106],
          [-6.332, 0.194],
        ]
    bays('z-', c, pattern, east)
    bays('z+', d, pattern, east)
    if (east) {
      // Light metal letters, just below the lower ventilation grille,
      // on the Whittington side of the southeastern corner.
      const address = wall('x+', b)
      address.letters(3.266, 4.732, 198.126, 0.464, 'ACADEMIC BUILDING', '#806e56', 0.113)
      address.letters(3.291, 4.732, 198.153, 0.464, 'ACADEMIC BUILDING', '#d2cfc7', 0.138)
      bays(
        'x+',
        b,
        [
          [-10.977, -3.934],
          [-0.711, 6.358],
        ],
        true,
      )
    } else
      bays('x-', a, [
        [-5.971, 1.022],
        [4.236, 11.221],
      ])
  }
  // Rooftop plant enclosure and two offsets at the drop-off. The
  // connector and its piers are drawn with the street edges.
  box(-4.38, 1.48, -4.1, 2.03, 216.58, 219.917, '#aa9d8c', masonry)
  box(3.01, 8.98, -4.1, 2.03, 216.58, 220.13, '#a39983', masonry)
  for (const u of [-1.45, 5.99]) {
    const grille = wall('z+', 2.04)
    grille.panel(u, 4.98, 217.42, 219.51, 0.057, '#73746c')
    for (let j = 0; j < 15; j++)
      grille.panel(u, 5.07, 217.45 + j * 0.14, 217.49 + j * 0.14, 0.128, '#a2a29a')
  }
  box(-7.11, 1.59, 12.41, 23.79, 199.03, 203.68, tan, masonry)
  for (const [dir, x] of [
    ['x-', -7.11],
    ['x+', 1.59],
  ]) {
    const upper = wall(dir, x)
    upper.pane(18.27, 8.35, 200.86, 202.93, { columns: 6, trim, tint: '#3c3d3b' })
    upper.panel(18.27, 9, 202.94, 203.31, 0.28, tan, masonry)
  }
  const front = wall('z+', 23.79)
  front.pane(-2.76, 6.84, 200.86, 202.93, { columns: 5, tint: '#2b3639', trim })
  front.panel(-2.71, 8.74, 198.96, 199.36, 0.17, '#b4a693')
  const portico = wall('z+', 12.55)
  portico.pane(-2.78, 7.56, 195.46, 198.94, {
    columns: 6,
    rails: [197.83],
    offset: 0.4,
    trim: '#96887b',
    tint: '#27383d',
  })
  portico.door(-2.76, 2.24, 195.52, 2.91, 0.562, trim)
  for (const z of [14.79, 18.4, 21.95]) part(-2.73, z, 199.018, 1.1, 0.29, 0.036, '#ffebbc', art.light)
  flush(null, 'academic-building')
}

export function creativity(art) {
  const { wall, part, box, shed, grade } = frame(art, cicAxis)
  const { masonry, simple, flush } = art
  const clay = '#b88d71',
    lightClay = '#d3ad86',
    metal = '#70737d',
    slate = '#525058'
  const green = '#63897d',
    greenLight = '#83a596',
    greenDark = '#3f6059'
  const trim = '#acaca1',
    wood = '#7f6750'
  // Warm masonry projects above the Whittington pavement. Set the upper
  // room back from the street but cantilever it above the plaza.
  box(hallEdge, 17.17, cicDoorLine, 17.69, 191.25, 198.35, clay, masonry)
  box(hallPier.left, hallPier.right, hallPier.front, cicDoorLine, 194.2, 198.212, clay, masonry)
  const backRoof = (u) => 206.1 + 0.0973 * u
  shed(-15.91, hallEdge + 0.03, cicDoorLine, 17.58, 193.89, backRoof, green, simple)
  const hallPanels = art.wave.clone()
  hallPanels.onBeforeCompile = art.wave.onBeforeCompile
  hallPanels.defines = { ...hallPanels.defines, HALL_RIB: 1 }
  shed(hallEdge, 17.17, -15.15, 17.92, 198.36, (u) => 207.55 - 0.08431 * u, slate, hallPanels)
  const soffit = simple.clone()
  soffit.userData.cicSoffit = true
  box(hallEdge - 0.01, 17.18, -15.16, 17.91, 198.21, 198.4, '#615041', soffit)
  const plaza = wall('z-', -15.15),
    main = wall('z-', cicDoorLine)
  // In the school's avenue view the sill is level, while the head and
  // ribbed green spandrel both fall toward the street, following the roof.
  // The eight panes are separate so the glazing can pick up local light.
  const { left, right, head, cap } = hallFront
  const sill = highWalk
  const { face, bar } = frame(art, cicAxis)
  const strip = (a, b, lo, hi, d, col) => {
    face(
      [
        [a, -15.15 - d, lo(a)],
        [a, -15.15 - d, hi(a)],
        [b, -15.15 - d, hi(b)],
        [b, -15.15 - d, lo(b)],
      ],
      col,
    )
  }
  strip(
    left - 0.126,
    right + 0.126,
    () => sill - 0.102,
    (t) => cap(t) + 0.099,
    0.047,
    '#24292f',
  )
  strip(left, right, head, cap, 0.113, green)
  range(left, right, 34, (t) => plaza.panel(t, 0.031, head(t), cap(t), 0.043, greenDark, simple, 0.113))
  hallFrame(
    (t, w, a, b) => plaza.panel(t, w - 0.015, a, b, 0.034, '#507480', art.glass, 0.062),
    (t, w, a, b, major) =>
      plaza.panel(t, w, a, b, major ? 0.227 : 0.114, major ? '#908d7e' : trim, simple, 0.104),
  )
  for (const level of [() => sill, head]) {
    bar([left, -15.331, level(left)], [right, -15.331, level(right)], 0.091, trim)
  }
  for (const [direction, k] of [
    ['x+', 17.17],
    ['x-', hallEdge],
  ]) {
    const elevation = wall(direction, k)
    const top = 207.47 - 0.08431 * k
    span(-15.13, 17.9, 8, (v) => elevation.panel(v, 0.08, 198.4, top, 0.07, '#3d4147'))
  }
  // Narrow vertical light visible beside the rear end of the overhang.
  part(hallEdge - 0.06, -12.08, 201.051, 0.085, 0.046, 5.679, '#ffdf94', art.light)
  // The mullions in the corner office continue in the plane of the
  // technology windows along the plaza. Leave a broad central post.
  box(17.17, 20.47, cicDoorLine, -6.548, 195.247, 198.25, clay, masonry)
  for (const [a, b, n] of plazaGlass.bays) {
    main.pane((a + b) * 0.5, b - a, plazaGlass.sill, plazaGlass.head, {
      columns: n,
      trim,
      rails: plazaGlass.rails,
      tint: '#4c696a',
    })
  }
  main.panel(17.136, 0.193, 195.247, 198.245, 0.167, trim)
  main.panel(19.59, 0.798, 195.318, 198.231, 0.037, green)
  for (const u of [19.222, 19.619, 19.946]) main.panel(u, 0.049, 195.307, 198.232, 0.113, greenDark)
  // The concrete landing beside the last stepped bay wraps to the name wall.
  const A = [12.02, signRim(12.02), signLevel],
    Q = [signHead, signRim(signHead), signLevel],
    T = [signHead, signEdge(signHead), signLevel]
  const B = [signStart, signReturn, signSoil(signStart)]
  const C0 = [signStart, signEdge(signStart), signSoil(signStart)],
    D = [17.22, signEdge(17.22), signLevel]
  const E = [17.22, cicDoorLine + 0.01, signLevel],
    F = [12.02, cicDoorLine + 0.01, signLevel]
  face([A, Q, T, F], '#cec3b3')
  face([T, D, E, F], '#cec3b3')
  face([Q, B, C0, T], '#694833')
  face([F, A, [A[0], A[1], 193.54], [F[0], F[1], 193.54]], '#aa9883')
  const down = ([u, v]) => [u, v, 192.16]
  const lift = ([u, v, h]) => [u, v, h + 0.016]
  face([A, Q, down(Q), down(A)], '#8f795f')
  face([B, C0, down(C0), down(B)], '#aca08f')
  bar(lift(B), lift(C0), 0.139, '#c7b9a5')
  for (const [a, b] of officeLights) {
    main.pane((a + b) / 2, b - a, officeSill, officeHead, { trim: wood, tint: '#364949', sill: false })
    main.panel((a + b) / 2, b - a + 0.116, officeSill - 0.071, officeSill - 0.009, 0.128, '#8f6548')
  }
  for (const [a, b] of officeSlots)
    main.pane((a + b) / 2, b - a, 195.361, officeHead, {
      trim: wood,
      tint: '#677975',
      sill: false,
      frame: 0.036,
      rails: [195.865],
    })
  main.panel(4.343, 17.314, 197.479, 197.784, 0.042, '#9e7557', masonry)
  for (const t of [-4.38, -1.54, 1.32, 4.18, 7.04, 9.9, 12.76, 15.62]) {
    part(t, -11.981, 198.178, 0.047, 6.163, 0.064, '#655b50')
    for (const z of [-14.31, -10.081]) part(t + 0.19, z, 198.186, 0.137, 0.168, 0.038, '#ffe6a7', art.light)
  }
  part((17.17 + hallEdge) / 2, -15.164, 198.204, 17.17 - hallEdge, 0.048, 0.042, '#f0ce92', art.light)
  part(hallEdge + 0.014, -13.606, 198.205, 0.052, 3.147, 0.042, '#f0ce92', art.light)
  // The Whittington side has a recessed upper gallery with an open
  // railing. Returns behind the face at ~199.55 m and the offset green
  // piers agree with the five openings in the overhead photograph.
  box(17.1, 20.47, -6.548, 17.34, 191.32, 198.68, clay, masonry)
  box(17.1, 20.47, cicDoorLine, -6.548, 191.32, 195.252, clay, masonry)
  box(20.115, 20.47, -9.79, cicDoorLine, 191.32, 195.252, clay, masonry)
  box(17.1, 20.47, galleryReturn.z, -6.548, 198.21, 198.68, clay, masonry)
  // The red hydrant and yellow pad appear in both street and aerial views.
  hydrant(art, frame(art, cicAxis), 23.582, 16.715)
  shed(17.1, galleryFace, -9.79, 20.14, 202.14, (u) => 204.85 - 0.0887 * u, green, simple)
  const street = wall('x+', 20.47)
  street.panel(3.775, 27.13, 192.36, 194.76, 0.034, '#af795c', art.buffBrick)
  street.panel(4.89, 23.67, 198.61, 198.88, 0.07, lightClay, masonry)
  // In the upper gallery the cladding sits behind the street brick.
  const balcony = wall('x+', galleryFace)
  const greenPiers = [
    [-9.79, opening[0][0]],
    ...opening.map(([, b], i) => [b, opening[i + 1]?.[0] ?? 20.14]),
  ]
  for (const [i, [a, b]] of greenPiers.entries()) {
    const bottom =
      i === 0 ? 194.74 : i === greenPiers.length - 1 || i === greenPiers.length - 2 ? 192.42 : 198.74
    box(lessonPier, galleryFace, a - 0.018, b, bottom, 202.63, green)
    if (i === greenPiers.length - 1)
      box(17.13, galleryFace + 0.046, b - 0.27, b + 0.016, 198.67, 202.38, green)
    range(a, b, Math.max(1, Math.round((b - a) / 0.4572)), (t) => {
      balcony.panel(t, 0.042, bottom, 202.54, 0.064, greenDark)
    })
    for (const t of [a, b]) balcony.panel(t, 0.076, bottom, 202.56, 0.074, greenLight)
  }
  for (let i = 0; i < 66; i++) {
    balcony.panel(-9.69 + i * 0.4572, 0.036, 202.17, 202.97, 0.067, greenDark)
  }
  const interior = wall('x+', 17.22)
  interior.panel(5.579, 29.184, highWalk, 202.13, 0.035, '#78847b')
  box(17.12, 20.449, galleryReturn.z, 20.14, 198.632, highWalk - 0.006, '#946d55', masonry)
  deckSurface(art, frame(art, cicAxis))
  interior.door(-7.992, 1.188, highWalk, 2.272, 0.044)
  interior.door(hallGalleryDoor.z, hallGalleryDoor.w, highWalk, hallGalleryDoor.head, 0.044)
  for (const { z, w, base, head } of hallSideLights)
    interior.pane(z, w, highWalk + base, highWalk + head, {
      offset: 0.048,
      trim: '#b3b4b0',
      tint: '#50646d',
    })
  const screen = perforated(simple)
  function guard(side, a, b, count) {
    const t = (a + b) / 2,
      w = b - a
    // The guard is a series of framed metal screens hung from posts.
    const rail = '#5b5556',
      pitch = w / count
    for (const y of [199.647, 200.56]) side.panel(t, w, y, y + 0.052, 0.115, rail)
    span(a, b, count, (v) => side.panel(v, 0.055, highWalk, 200.611, 0.135, rail))
    range(a, b, count, (v) => {
      side.panel(v, pitch - 0.126, 199.726, 200.435, 0.009, '#59585e', screen, 0.053, 'plane')
      for (const s of [-1, 1]) {
        side.panel(v + s * (pitch / 2 - 0.07), 0.031, 199.699, 200.464, 0.042, rail, simple, 0.037)
      }
      for (const y of [199.699, 200.433])
        side.panel(v, pitch - 0.134, y, y + 0.031, 0.042, rail, simple, 0.037)
    })
  }
  // The short side of the gallery faces the sign. The outside
  // corner post continues below the parapet in IMG_2869.
  const endWall = wall('z-', galleryReturn.z + 0.164)
  guard(endWall, galleryReturn.a, galleryReturn.b, galleryReturn.count)
  box(17.195, 20.056, galleryReturn.z - 0.035, galleryReturn.z + 0.135, 199.478, highWalk, '#ac866c')
  box(17.167, 20.293, -9.881, -9.789, 202.117, 203.034, green)
  range(17.21, 20.268, 7, (x) => part(x, -9.912, 202.58, 0.054, 0.077, 0.892, greenDark))
  part(18.683, -9.672, 202.081, 2.827, 0.058, 0.046, '#ffdd8b', art.light)
  part(18.693, -9.584, 202.123, 2.943, 0.323, 0.022, '#c59f6b')
  for (const [a, b, count] of opening) {
    const w = b - a,
      t = (b + a) / 2
    street.panel(t, w, 198.65, 199.47, 0.139, '#986c51', masonry)
    street.panel(t, w + 0.11, 199.47, highWalk, 0.188, '#af8563')
    guard(balcony, a, b, count)
    box(17.22, 20.33, a, b, 202.1, 202.161, '#776956')
    part(19.27, t, 202.05, 0.06, w * 0.69, 0.046, '#ffda89', art.galleryFloor?.lamps ?? art.light)
    for (const v of [a - 0.106, b + 0.106]) part(19.917, v, 200.83, 0.723, 0.19, 2.55, '#514b40')
  }
  galleryFurniture((x, y, z, w, h, d, color, a, cyl) =>
    part(x, z, highWalk + y, w, d, h, color, simple, a, cyl ? 'cyl' : 'box'),
  )
  // Eleven independent horizontal shades stand just below the brick
  // band. The thin paired straps at their ends return to the wall.
  for (const { a, b, slot, sill, head, rails } of avenueLights) {
    const t = (a + b) / 2,
      w = b - a
    street.pane(t, w, sill, head, {
      trim: '#927459',
      tint: slot ? '#85918c' : '#716454',
      sill: false,
      frame: 0.046,
      rails,
    })
    street.panel(t, w + 0.126, sill - 0.131, sill - 0.019, 0.159, '#86523c', masonry)
    street.panel(t, w + 0.17, 198.138, 198.182, 0.983, '#9ca19f')
    street.panel(t, w + 0.186, 198.115, 198.205, 0.082, '#b6bab5', simple, 0.957)
    for (const s of [a + 0.027, b - 0.027]) {
      street.panel(s, 0.036, 198.091, 198.14, 0.971, '#747779')
      street.panel(s, 0.044, 198.034, 198.142, 0.19, '#626769')
    }
  }
  for (const v of [-2.43, 9.831]) {
    const low = grade(20.66, v) - 0.038
    street.panel(v, 0.188, low, 199.67, 0.158, greenDark, simple, 0.172)
    street.panel(v, 0.223, 199.49, 199.682, 0.34, greenDark)
    for (let y = low + 0.39; y < 199.44; y += 1.412) street.panel(v, 0.209, y, y + 0.026, 0.357, '#47544b')
  }
  for (const v of [4.98, 7.36]) {
    street.panel(v, 0.392, 198.272, 198.975, 0.03, '#453426', simple, 0.079)
    span(198.28, 198.942, 3, (y) => street.panel(v, 0.431, y, y + 0.058, 0.134, clay))
  }
  for (const v of [-1.62, 9.15, 10.41]) {
    part(20.573, v, 198.68, 0.218, 0.218, 0.104, '#bcb4a9', simple, 0, 'cyl', 0, Math.PI / 2)
    part(20.636, v, 198.68, 0.056, 0.056, 0.03, '#534c48', simple, 0, 'cyl', 0, Math.PI / 2)
  }
  // Uphill elevation has a long metal screen, window strip and brick infill.
  const uphill = wall('x-', -15.91)
  uphill.panel(4.398, 26.342, 195.18, 203.7, 0.044, lightClay, masonry)
  uphill.panel(-0.98, 2.61, 195.06, 204.41, 0.081, green)
  uphill.pane(-0.98, 1.49, 195.43, 203.27, { columns: 2, rows: 3, offset: 0.1, trim })
  for (const { z, w, sill, head, rail } of studioSlots) {
    uphill.panel(z, 1.283, lowerCic(-15.91, z) - 0.063, 204.41, 0.081, green)
    uphill.pane(z, w, sill, head, { offset: 0.106, trim: C.graphite, rails: [rail], tint: '#405a60' })
  }
  const studio = wall('z+', 17.58)
  for (const { x, w, sill, head } of studioClerestories)
    studio.pane(x, w, sill, head, { offset: 0.063, trim: C.graphite, tint: '#3d555b' })
  uphill.pane(-5.69, 5.69, 200.77, 202.84, { columns: 5, trim: C.graphite, tint: '#405a60' })
  uphill.panel(4.1, 6.98, 196.61, 202.21, 0.16, '#aaa99e')
  range(0.74, 7.47, 16, (v) => uphill.panel(v, 0.046, 196.7, 202.19, 0.225, '#c1c4b9'))
  // The laser records a low continuous plane and only a few traces of
  // the wall below. Use a plain enclosure and leave its function unspecified.
  shed(-19.36, -15.87, 6.83, 17.58, 195.92, (u, v) => lowerCic(u, v) - 0.083, '#b99575', masonry)
  box(-19.391, -19.34, 6.81, 17.6, 196.09, 197.17, '#928676')
  for (let i = 0; i <= 18; i++) {
    const v = 6.855 + i * 0.594
    bar([-19.396, v, 197.166], [-19.396, v, lowerCic(-19.36, v) - 0.139], 0.039, greenDark)
  }
  const rearCover = wall('x-', -19.36)
  for (let i = 0; i < 18; i++) {
    const t = 7.152 + i * 0.594
    rearCover.panel(t, 0.572, 197.145, lowerCic(-19.36, t - 0.286) - 0.141, 0.025, green)
  }
  // An indoor view over the annex still needs its roof and shading.
  flush(null, 'cic')
  for (const { shadeStart: a, shadeEnd: b, shadeHeight: y } of studioClerestories) {
    // An air gap separates the screen from the glass. Place the
    // brackets on the jambs, clear of the pane in the studio view.
    const metal = '#a6b0b4'
    for (let i = 0; i < 5; i++) {
      const top = y + 0.048 - 0.017 * i
      studio.panel((a + b) / 2, b - a, top - 0.044, top, 0.116, metal, simple, 0.195 + 0.156 * i)
    }
    studio.panel((a + b) / 2, b - a + 0.032, y - 0.078, y + 0.008, 0.067, metal, simple, 0.891)
    for (const x of [a + 0.038, b - 0.038]) {
      studio.panel(x, 0.071, y - 0.076, y + 0.017, 0.921, metal, simple, 0.014)
      bar([...studio.uv(x, 0.092), y - 0.522], [...studio.uv(x, 0.844), y - 0.052], 0.029, metal, 'cyl')
    }
  }
  flush()
  // Free-standing green box on the round gravel island beyond the lot.
  const boxBase = grade(-20.37, 20.943)
  box(-21.31, -19.39, 20.235, 21.73, boxBase - 0.12, boxBase + 0.101, '#b8afa5')
  box(-21.22, -19.49, 20.29, 21.646, boxBase + 0.095, boxBase + 1.721, '#354c48')
  box(-21.27, -19.45, 20.31, 20.938, boxBase + 1.719, boxBase + 2.048, '#394f50')
  box(-21.31, -19.37, 20.223, 20.985, boxBase + 2.042, boxBase + 2.134, '#45605d')
  box(-21.286, -19.447, 20.967, 21.686, boxBase + 1.718, boxBase + 1.817, '#405956')
  for (const edge of driveEnclosure) {
    const section = frame(art, edge)
    const w = edge.w / 2,
      d = edge.d / 2
    if (edge.screen) {
      section.box(-w - 0.025, w + 0.025, -d, d, 194.731, edge.top - 0.07, '#394c4e')
      range(-w, w, 9, (t) => section.part(t, d, 195.8, 0.124, 0.093, 1.456, '#68766f'))
    } else {
      section.box(-w - 0.056, w + 0.055, -d, d, 194.02, edge.top - 0.077, '#b28c71', masonry)
      section.box(-w - 0.118, w + 0.119, -d - 0.042, d + 0.042, edge.top - 0.093, edge.top, '#b9afa3')
    }
  }
  workshopWindows(frame(art, cicAxis))
  lobbyFace(frame(art, cicAxis), trim)
  flush(null, 'cic')
  cicTerrace(frame(art, cicAxis), treadFinish)
  diagonalSteps(frame(art, diagonalAxis), art, treadFinish)
  porch(frame(art, cicAxis), art, backRoof, treadFinish)
  rearBay(frame(art, cicAxis), art)
  flush()
  const rear = wall('z+', 17.92)
  rear.pane(1.5, 10.28, 200.5, 204.6, { columns: 7, rows: 2, offset: 0.08, trim: metal })
  flush(null, 'cic')
  // The name wall and the planting behind it are visible from inside.
  // March returns place this narrow strip below the window by about
  // 0.26 m. Keep it in the exterior pass when the shell is hidden.
  box(17.08, 17.28, signEdge(17.1), cicDoorLine, 192.16, 195.04, clay, masonry)
  const base = 195.015
  face(
    [
      [17.11, cicDoorLine, base],
      [17.11, signEdge(17.11), base],
      [20.233, signEdge(20.233), base],
      [20.233, cicDoorLine, base],
    ],
    '#715238',
  )
  // Freestanding masonry name wall along the lower step garden. This is
  // lettering, not a scan of the school seal.
  const sign = frame(art, cicSign),
    half = cicSign.w / 2
  const marker = art.buffBrick.clone()
  marker.onBeforeCompile = art.buffBrick.onBeforeCompile
  marker.userData.nameWall = true
  sign.box(-half, half, -0.257, 0.257, 192.16, 195.23, '#ddc59a', marker)
  sign.box(-half - 0.035, half + 0.035, -0.291, 0.291, 195.23, 195.32, '#e7d6b8')
  art.register('inscription', wallLetters())
  const letters = simple.clone()
  letters.userData.nameWall = true
  sign.part(0, 0.27, 193.659, 1, 1, 1, '#83755f', letters, 0, 'inscription')
  const signGrade = (u, v) => foundation(...world(cicSign, u, v)) + 206
  // Segment the edging to follow the slope of the street apron.
  for (let i = 1; i < wallBed.length - 2; i++) {
    const [a, b] = wallBed[i - 1],
      [c, d] = wallBed[i]
    const n = Math.ceil(Math.hypot(c - a, d - b) / 0.26)
    const edge = (j) => {
      const u = a + ((c - a) * j) / n,
        v = b + ((d - b) * j) / n
      return [u, v, signGrade(u, v) - 0.003]
    }
    for (let j = 0; j < n; j++) {
      const p = edge(j),
        q = edge(j + 1)
      sign.bar(p, q, 0.084, '#998b78')
      sign.face([p, q, [q[0], q[1], q[2] - 0.132], [p[0], p[1], p[2] - 0.132]], '#746151')
    }
  }
  for (const offset of wallSpots) {
    const floor = surface(...world(cicSign, offset, 0.63)) + 206
    sign.part(offset, 0.63, floor + 0.123, 0.064, 0.064, 0.25, '#33392e')
    sign.part(offset, 0.63, floor + 0.242, 0.184, 0.16, 0.09, '#414536', simple, 0, 'box', 0.37)
    sign.part(offset, 0.61, floor + 0.28, 0.163, 0.083, 0.029, '#ffeaca', art.light)
  }
  flush()
}
