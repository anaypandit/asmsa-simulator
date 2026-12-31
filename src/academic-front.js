import { mountedLetters } from './cic-lettering.js'
import { academicBand, academicBays } from './academic-bays.js'
import { academicPosts, academicRoof } from './academic-corners.js'

const base = 192.53,
  soffit = 211.612,
  sill = 213.296,
  head = 215.082,
  parapet = 216.666,
  backing = 0.32
const levels = [195.52, 200.092, 204.156, 208.22]
const frameColor = '#51483f',
  seal = '#201f21'

export function academicFront(art, drawing, tan) {
  const { glass, masonry } = art
  const { wall, face, box, part } = drawing

  // Pull the solid cores back behind the plane of the glass. Leave a
  // recess on each side of the ground-floor vestibule and one at the
  // junction of the two wings by the overhead walk.
  // At ground level the east lobby window returns behind the outer
  // corner. A001 leaves a small masonry jamb at each end of the glass.
  box(-22.59 + backing, 1.01, -7.25 + backing, 11.05, base, parapet, tan, masonry)
  box(1.01, 1.46, -7.25 + backing, 7.792, base, parapet, tan, masonry)
  box(1.01, 1.46, 7.792, 11.05, 198.993, parapet, tan, masonry)
  box(1.01, 1.46, 7.792, 11.05, base, 195.58, tan, masonry)
  box(1.01, 1.46, 10.997, 11.05, 195.58, 198.993, tan, masonry)
  box(1.01, 1.46, 7.792, 10.997, 198.692, 198.993, '#746454')
  box(1.01, 1.16, 7.792, 10.997, 195.58, 198.692, '#263237')
  box(-22.59 + backing, -6.639, 11.05, 12.55 - backing, base, parapet, tan, masonry)
  box(-6.639, 1.15, 11.05, 12.55 - backing, 199.03, parapet, tan, masonry)
  box(1.15, 1.46, 11.05, 12.55 - backing, base, parapet, tan, masonry)
  box(1.615, 24.88 - backing, -12.22 + backing, 7.67 - backing, base, parapet, tan, masonry)
  box(0.84, 1.615, -11.36, -7.18, base, parapet, tan, masonry)
  box(1.46, 1.615, -7.25, 7.67 - backing, base, parapet, tan, masonry)
  box(1.46, 1.498, 7.67 - backing, 7.67, base, parapet, tan, masonry)
  // Each post has short square returns and one uninterrupted angled
  // face. The base runs into the grade and the top into the flat deck.
  for (const post of academicPosts) {
    for (let i = 1; i < post.length; i++) {
      const a = post[i - 1],
        b = post[i]
      face(
        [
          [...a, base],
          [...a, parapet],
          [...b, parapet],
          [...b, base],
        ],
        tan,
        masonry,
      )
    }
  }

  // A dark folded edge breaks the silhouette at the high end of the
  // coping. Keep these narrow faces independent of the measured deck.
  for (const east of [false, true]) {
    const line = academicRoof(east)
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1],
        b = line[i]
      part(
        (a[0] + b[0]) / 2,
        (a[1] + b[1]) / 2,
        217.154,
        Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.018,
        0.041,
        0.112,
        '#584845',
        art.simple,
        Math.atan2(a[1] - b[1], b[0] - a[0]),
      )
    }
  }

  // A001 indicates about 175 mm from face brick to glass. Treat the
  // dark strips as continuous glazing and mask the floor edges at the
  // same heights as the playable rooms. The bronze profiles, seals
  // and spandrel finishes are interpretations.
  function narrow(side, t, width, start, grille) {
    const bottom = levels[start] + 0.168
    const panel = (w, y, h, front, depth, color, material) =>
      side.panel(t, w, y, y + h, depth, color, material, front - depth)
    // Use a single face for flush spandrels and fine upper rails.
    // Retain solid extrusions for all the parts within arm's reach.
    const plate = (w, y, h, d, color) => {
      const a = side.uv(t - w / 2, d),
        b = side.uv(t + w / 2, d)
      const points = [
        [...a, y],
        [...b, y],
        [...b, y + h],
        [...a, y + h],
      ]
      face(side.angle > 0 ? points.reverse() : points, color)
    }
    const lite = width - 0.15
    panel(width, bottom - 0.07, soffit - bottom + 0.07, -0.201, 0.12, seal)
    panel(lite, bottom, soffit - bottom, -0.175, 0.03, '#1b1825', glass)
    for (const sign of [-1, 1])
      side.panel(
        t + (sign * (lite + 0.03)) / 2,
        0.034,
        bottom - 0.016,
        soffit,
        0.087,
        frameColor,
        undefined,
        -0.221,
      )
    panel(width, bottom - 0.088, 0.074, 0.022, 0.267, '#a59781')
    for (let j = start; j < levels.length; j++) {
      const y = levels[j],
        top = y + 3.043,
        next = j + 1 < levels.length ? levels[j + 1] + 0.168 : soffit
      plate(lite, top, next - top, -0.163, '#262428')
      for (const rail of [y + 0.168, y + 1.617, top]) {
        if (j === 0) panel(lite + 0.006, rail - 0.019, 0.038, -0.134, 0.046, frameColor)
        else plate(lite + 0.006, rail - 0.019, 0.038, -0.134, frameColor)
      }
    }
    if (!grille) return
    // Paired grille blades just above the lettering in the 2020
    // photograph. The lettering is visible in the 2026 ramp view.
    panel(lite, 198.24, 0.981, -0.108, 0.098, '#45443e')
    for (let j = 0; j < 10; j++) panel(lite - 0.034, 198.26 + j * 0.103, 0.036, -0.043, 0.079, '#948c7f')
  }

  function elevation(direction, at, bays) {
    const side = wall(direction, at)
    const end = direction[0] === 'x',
      slot = end ? 0.713 : 0.71
    const brick = (a, b, low, high, front = 0, color = tan) =>
      side.panel((a + b) / 2, b - a, low, high, backing + front, color, masonry, -backing)
    const corner = (t, d, y) => [...side.uv(t, d), y]
    const slope = (a, b, d1, d2, y1, y2, color) => {
      const points = [corner(a, d1, y1), corner(b, d1, y1), corner(b, d2, y2), corner(a, d2, y2)]
      if (direction === 'x+' || direction === 'z-') points.reverse()
      face(points, color, masonry)
    }
    for (let i = 0; i < bays.length; i++) {
      const [a, b] = bays[i]
      const entrance = bays === academicBays.westSouth && i === 2
      const bridge = bays === academicBays.westNorth && i === 2
      const start = entrance ? 2 : 0
      brick(a, b, entrance ? 199.03 : base, levels[start] + 0.092)
      brick(a + slot, b - slot, levels[start] + 0.092, soffit)
      narrow(side, a + slot / 2, slot, start, direction === 'x+')
      if (bridge) brick(b - slot, b, levels[0] + 0.092, levels[1] + 0.092)
      narrow(side, b - slot / 2, slot, bridge ? 1 : start, direction === 'x+')

      // The fifth floor steps over the long openings. Deep brick
      // reveals and an inclined sill return to the horizontal lights.
      // The end walls break around a wider central pier.
      const left = !end && i ? (a + bays[i - 1][1]) / 2 + 0.052 : a
      const right = !end && i + 1 < bays.length ? (b + bays[i + 1][0]) / 2 - 0.052 : b
      // The two classroom views inside Germain constrain the first
      // two rear openings. At the notch, the oblique plaza view shows
      // a shorter front jamb and a splayed return into the first one.
      const germain = bays === academicBays.eastSouth
      const [j, k] = academicBand(bays, i)
      const frontJamb = germain && i === 0 ? 1.972 : j
      const mid = (j + k) / 2
      brick(left, right, soffit, 212.862, 0.466)
      brick(left, right, head, parapet, 0.463)
      brick(left, frontJamb, 212.862, head, 0.466)
      if (frontJamb < j) {
        brick(frontJamb, j, 212.862, head, -0.016)
        face(
          [
            corner(frontJamb, 0.466, 212.862),
            corner(frontJamb, 0.466, head),
            corner(j, -0.016, head),
            corner(j, -0.016, 212.862),
          ],
          tan,
          masonry,
        )
      }
      brick(k, right, 212.862, head, 0.466)
      side.panel(mid, k - j, 212.862, sill, 0.303, '#80694e', masonry, -backing)
      slope(frontJamb, k, 0.466, -0.016, 212.862, sill, '#cdb692')
      side.panel(mid, k - j, head - 0.014, head + 0.016, 0.07, '#c8c0b1', undefined, 0.409)
      side.panel(
        (left + right) / 2,
        right - left,
        soffit,
        soffit + 0.054,
        0.065,
        '#eedbbc',
        undefined,
        0.429,
      )
      side.pane(mid, k - j - 0.046, sill, head, {
        columns: Math.round((k - j) / 1.35),
        tint: '#241f24',
        trim: frameColor,
        offset: -0.059,
        frame: 0.046,
        reveal: 0.055,
        sill: false,
      })
      if (!i) continue
      const prev = bays[i - 1][1]
      if (end) brick(prev, a, base, parapet, 0.406)
      else {
        if (entrance) brick(prev, -6.639, base, 199.03)
        brick(prev, a, entrance ? 199.03 : base, soffit)
        brick(left - 0.104, left, soffit, parapet, 0.255, '#b39a7a')
      }
    }
  }
  const { eastNorth, eastSouth, eastEnd, westNorth, westSouth, westEnd } = academicBays
  elevation('z-', -12.22, eastNorth)
  elevation('z+', 7.67, eastSouth)
  elevation('x+', 24.88, eastEnd)
  elevation('z-', -7.25, westNorth)
  elevation('z+', 12.55, westSouth)
  elevation('x-', -22.59, westEnd)
  box(0.19, 0.84, -7.25, -6.92, base, soffit, tan, masonry)
  box(0.19, 0.84, -7.711, -6.92, soffit, parapet, tan, masonry)
  box(0.19, 1.46, 12.22, 12.55, 199.03, parapet, tan, masonry)
  box(0.19, 1.46, 12.54, 12.997, soffit, parapet, tan, masonry)

  const address = wall('x+', 24.88)
  art.register('academic-letters', mountedLetters('ACADEMIC BUILDING', 7, 5.36))
  address.panel(3.291, 3.97, 198.02, 198.286, 0.034, '#aaadae', art.simple, 0.002, 'academic-letters')
}
