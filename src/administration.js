import { drawFlagWall } from './flag-walk.js'
import { drawCourtStair } from './path-stairs.js'
import { drawReturn, drawStreetBed, drawCheek, sideFlight, shortFlight } from './pine-landing.js'
import { treadFinish } from './pavement-finish.js'
import { landingDoor } from './office-stair.js'
import { metalStairs } from './stair-metal.js'
import { officeWalk, officeHandrails } from './landings.js'
import { localTime } from './sun.js'
import * as T from 'three'
import { TAU, random, surface } from './campus.js'
import { paint, circle } from './paint.js'
import { driveRail } from './office-drive.js'
import {
  courtInset,
  officeCourtBays,
  officeCourtRows,
  officeVents,
  wallFittings,
  highScreenEnd,
  officeEntry,
  officeWing,
  shelf,
} from './office-entry.js'
import { cabAxis, officeFixtures, screenCap } from './layout.js'
import { frame, colors as C } from './construction.js'

// Model the low, dark fill in the Pine Street bed as chipped bark.
// The 1.6 m patch has broad variations in tone under smaller flecks.
// No photo pixels are used in the texture.
function streetFill(art) {
  const rand = random(19943)
  const map = paint(384, 384, (g, size) => {
    g.fillStyle = '#503c2e'
    g.fillRect(0, 0, size, size)
    const tones = ['#896c4d', '#412f20', '#a28367', '#593e2c', '#745336', '#35281d', '#604a39', '#70563e']
    for (let i = 0; i < 9370; i++) {
      const x = rand() * size,
        y = rand() * size,
        angle = rand() * Math.PI
      const len = 1.3 + rand() * 9.6,
        wid = 0.4 + rand() * 2.3
      g.setTransform(Math.cos(angle), Math.sin(angle), -Math.sin(angle), Math.cos(angle), x, y)
      g.fillStyle = '#211609a9'
      g.fillRect(-len, -wid + 0.71, 2 * len, wid * 2)
      g.fillStyle = tones[i % tones.length]
      g.fillRect(-len, -wid, 2 * len, wid * 1.78)
      g.fillStyle = '#c3ab842e'
      g.fillRect(-len, -wid, len * 1.73, 0.69)
    }
    g.resetTransform()
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  const mat = new T.MeshLambertMaterial({ map })
  return (ring, y) =>
    art.poly(
      ring.map(([x, z]) => [x, y - 206, z]),
      '#e8daca',
      mat,
      ring.map(([x, z]) => [(x + 0.42 * z) / 1.73, (z - 0.42 * x) / 1.73]),
    )
}

function clockFace() {
  return new T.MeshLambertMaterial({
    map: paint(512, 512, (g) => {
      g.translate(256, 256)
      circle(g, 0, 0, 256, '#757578')
      circle(g, 0, 0, 253, '#bbb9b2')
      circle(g, 0, 0, 250, '#dededa')
      circle(g, 0, 0, 243, '#f7f7f5')
      const tint = g.createRadialGradient(245, 239, 59, 256, 256, 246)
      tint.addColorStop(0, '#fff')
      tint.addColorStop(0.9, '#f8f9fa')
      tint.addColorStop(1, '#e1e2e4')
      circle(g, 0, 0, 243, tint)
      g.font = '68px Georgia,serif'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillStyle = '#272d34'
      for (let i = 0; i < 12; i++) {
        if (i % 3 === 0) {
          g.save()
          g.scale(0.61, 1.074)
          g.fillText(['XII', 'III', 'VI', 'IX'][i / 3], 0, -169)
          g.restore()
        } else g.fillRect(-5.6, -215, 11.2, 57)
        g.rotate(TAU / 12)
      }
    }),
  })
}

// The four faces share a single texture. Repaint at most once per minute.
function clockHands(dial) {
  const background = dial.map.image
  const map = paint(512, 512, () => {})
  const ctx = map.image.getContext('2d')
  dial.map = dial.emissiveMap = map
  const shaded = new T.Color('#4e6382'),
    backlit = new T.Color('#fff9e9')
  let last
  map.anisotropy = 4
  return (now, glow) => {
    if (glow != null) {
      dial.color.setScalar(0.935 - 0.78 * glow)
      dial.emissive
        .copy(shaded)
        .lerp(backlit, glow)
        .multiplyScalar(1 + glow * 1.41)
    }
    const t = Math.floor(now.getTime() / 60000)
    if (last === t) return
    last = t
    const { hour, minute } = localTime(now)
    ctx.save()
    ctx.drawImage(background, 0, 0)
    ctx.translate(256, 256)
    ctx.lineCap = 'round'
    for (const [angle, len, w] of [
      [((hour + minute / 60) * TAU) / 12, 148, 18],
      [(minute * TAU) / 60, 205, 13],
    ]) {
      ctx.save()
      ctx.rotate(angle)
      ctx.strokeStyle = '#232535'
      ctx.fillStyle = '#232535'
      ctx.beginPath()
      ctx.moveTo(0, -len)
      ctx.lineTo(w * 0.41, -len * 0.81)
      ctx.lineTo(w * 0.55, -len * 0.42)
      ctx.lineTo(w * 0.45, 38)
      ctx.lineTo(-w * 0.45, 38)
      ctx.lineTo(-w * 0.55, -len * 0.42)
      ctx.lineTo(-w * 0.41, -len * 0.81)
      ctx.closePath()
      ctx.fill()
      circle(ctx, 0, -len * 0.706, w * 0.72, '#232535')
      ctx.restore()
    }
    circle(ctx, 0, 0, 15, '#242934')
    ctx.restore()
    map.needsUpdate = true
  }
}

export function administration(art) {
  const F = frame(art, cabAxis),
    G = frame(art)
  const { box, shed, wall, bar } = F
  const { masonry, simple, flush } = art
  const block = '#e4dabf',
    tan = '#bfab8b',
    band = '#776956',
    aluminum = '#9dabae',
    reveal = '#555c61'
  const brick = (u1, u2, v1, v2) => {
    shed(u1, u2, v1, v2, 200.47, (u, v) => 214.23 + v * 0.08586, block)
    box(u1 - 0.009, u2 + 0.009, v1 - 0.008, v2 + 0.011, 200.42, 205.89, tan, art.buffBrick)
    box(u1 - 0.024, u2 + 0.024, v1 - 0.018, v2 + 0.016, 209.8, 209.98, '#cfb691', masonry)
  }
  brick(-11.406, -3.356, -4.87, 8.65)
  brick(-3.376, 5.748, -4.92, 6.43)
  brick(5.728, 12.46, -4.92, 4.032)
  const court = wall('z-', -4.92)
  const green = '#5b725c'
  court.panel(0.52, 23.868, 210.64, 213.053, 0.061, '#6c6b71', art.wave)
  court.panel(0.52, 23.868, 213.053, 213.8, 0.068, band)
  // Two long glazed bays bookend narrow vertical stacks and downspouts.
  court.panel(9.97, 5.09, 205.7, 213.36, 0.139, '#b5ada3')
  court.pane(9.97, 4.951, 205.813, 209.18, {
    columns: 5,
    rails: [207.671, 208.861],
    trim: aluminum,
    offset: 0.139,
    sill: false,
  })
  court.pane(9.97, 4.951, 210.026, 213.029, {
    columns: 5,
    rails: [211.335, 212.344],
    trim: aluminum,
    offset: 0.139,
    sill: false,
  })
  for (const h of [207.748, 208.911, 211.412, 212.99]) shelf(court, 9.97, 5.029, 5, h, 0.953)
  for (const { u, width, count } of officeCourtBays) {
    court.panel(u, width + 0.104, 205.86, 213.06, 0.086, green, art.wave)
    for (const [bottom, bar, head] of officeCourtRows) {
      court.pane(u, width, bottom, head, {
        columns: count,
        trim: aluminum,
        frame: 0.052,
        tint: '#879a92',
        rails: [bar],
        offset: 0.098,
        sill: false,
      })
      court.panel(u, width + 0.096, bottom - 0.064, bottom + 0.009, 0.183, aluminum, simple, 0.096)
    }
  }
  // The single glazed leaf visible beside the screen has no matching
  // opening on the floor above. The public lobby is farther west.
  const { u: door, width, base, rail, head } = courtInset
  court.pane(door, width, base, head, {
    trim: aluminum,
    tint: '#395358',
    frame: 0.077,
    rails: [rail],
    offset: 0.048,
    sill: false,
  })
  court.panel(door, width, base, base + 0.16, 0.095, aluminum, simple, 0.053)
  court.panel(door + 0.36, 0.029, base + 0.864, base + 1.248, 0.06, reveal, simple, 0.131)
  for (const u of [-10.09, -7.716, -3.493, 1.611, 7.29, 12.39]) {
    court.panel(u, 0.146, 205.74, 213.27, 0.183, reveal)
    bar([u, -5.01, 213.18], [u, -6.17, 213.64], 0.141, reveal)
    court.panel(u, 0.32, 205.64, 206.16, 0.28, '#a69276')
  }
  const upper = wall('x+', 12.46)
  // Split the corner glazing into the clear, screened and opaque
  // bands visible in the school's photograph looking along the stair.
  const sideTrim = '#a4abb5'
  upper.panel(-3.551, 2.733, 205.628, 213.241, 0.098, sideTrim)
  for (const [lo, hi, pale, rail] of [
    [205.71, 207.801, false, 0],
    [207.874, 209.211, true, 208.654],
    [210.039, 211.402, false, 0],
    [211.453, 212.736, true, 212.313],
  ]) {
    upper.pane(-3.492, 2.317, lo, hi, {
      columns: 2,
      offset: 0.125,
      rails: [rail],
      trim: sideTrim,
      sill: false,
      tint: pale ? '#b4cdce' : '#3c474c',
    })
    if (pale)
      for (const side of [-1, 1]) {
        upper.panel(-3.492 + side * 0.574, 1.047, lo + 0.047, rail - 0.05, 0.018, '#afc9c8', simple, 0.172)
        upper.panel(-3.492 + side * 0.574, 1.047, rail + 0.053, hi - 0.048, 0.018, '#96aba9', simple, 0.172)
      }
  }
  upper.panel(-3.487, 2.384, 209.215, 210.038, 0.084, '#c0c4cb', simple, 0.126)
  for (const y of [211.414, 212.742]) upper.shade(-3.493, 2.427, y, 0.748, '#a8b3ba')
  upper.pane(2.908, 1.774, 205.734, 208.659, {
    columns: 2,
    tint: '#688295',
    rails: [207.873],
    trim: reveal,
  })
  for (const v of [2.462, 3.352]) {
    upper.panel(v, 0.811, 205.781, 207.828, 0.018, '#6b8999', simple, 0.047)
    upper.panel(v, 0.811, 207.926, 208.622, 0.018, '#6e8996', simple, 0.047)
  }
  upper.panel(2.979, 1.275, 210.005, 212.229, 0.069, '#686768')
  upper.pane(landingDoor.v, landingDoor.width, landingDoor.sill, landingDoor.head, {
    tint: '#263b45',
    trim: '#45474e',
    offset: 0.067,
    sill: false,
    frame: 0.084,
  })
  upper.panel(landingDoor.v, 0.792, 210.059, 210.254, 0.049, '#656b69', simple, 0.115)
  upper.panel(landingDoor.v, 0.789, 211.949, 212.057, 0.049, '#525b60', simple, 0.115)
  upper.panel(2.963, 0.636, 210.96, 211.009, 0.037, '#373c3c', simple, 0.207)
  upper.panel(2.519, 0.046, 210.871, 211.157, 0.079, reveal, simple, 0.191)
  upper.panel(2.898, 1.105, 210.017, 210.055, 0.254, '#898d8e')
  upper.panel(0.223, 0.382, 212.773, 213.039, 0.028, '#515459')

  officeWing(art, F)
  officeEntry(art)
  flush(null, 'administration')

  // These objects sit outside the windows. Keep them in the backdrop
  // when the indoor eye hides the masonry and curtain walls.
  driveRail(F)
  // The screen extends farther on the clock end and steps up by half
  // a metre before turning back toward the wall.
  box(-10.87, 4.116, -7.54, -7.193, 205.38, 206.912, block, masonry)
  box(-10.87, highScreenEnd, -7.54, -7.193, 206.9, 207.479, block, masonry)
  box(highScreenEnd - 0.004, 4.165, -7.606, -7.172, 206.912, 207.01, C.limestone)
  box(-10.91, highScreenEnd + 0.039, -7.603, -7.142, 207.475, 207.58, C.limestone)
  box(-10.87, -10.494, -7.556, -4.819, 205.38, 207.477, block, masonry)
  box(-10.91, -10.445, -7.144, -4.84, 207.475, 207.58, C.limestone)
  const [a, b, c, d, f, top] = screenCap
  box(a + 0.051, b - 0.046, c + 0.049, d, f, top - 0.076, block, masonry)
  box(a, b, c, d, top - 0.076, top, '#dacfb9')
  box(a + 0.024, b - 0.028, c + 0.038, d, top - 0.114, top - 0.076, '#9d876f')
  box(3.777, 4.119, -7.517, -5.713, 205.38, 206.919, block, masonry)
  box(3.709, 4.162, -7.53, -5.684, 206.918, 207.016, C.limestone)
  // The aerial photograph shows a row of fan tops just below the
  // screen. Their size and the service fittings on the wall are estimates.
  for (const u of [-9.18, -7.573, -5.815, -4.13, -2.459, -0.735, 1.066, 2.784]) {
    box(u - 0.56, u + 0.56, -7.092, -5.946, 205.678, 206.829, '#716e67', art.wave)
    box(u - 0.57, u + 0.57, -7.116, -5.935, 206.827, 206.918, '#939795')
    F.part(u, -6.512, 206.933, 0.892, 0.892, 0.029, '#24292b', simple, 0, 'cyl')
    for (let j = -3; j <= 3; j++)
      box(u - 0.431, u + 0.431, -6.529 + j * 0.128, -6.492 + j * 0.128, 206.946, 206.966, '#777b7b')
  }
  for (const [i, u] of wallFittings.entries()) {
    const w = i === 7 ? 0.163 : 0.231
    court.panel(u, w, 206.612, 207.141, 0.148, '#51565a')
    court.panel(u, w + 0.012, 207.139, 207.168, 0.165, '#737777')
    court.panel(u, w - 0.028, 206.64, 207.097, 0.018, '#5f6567', simple, 0.148)
    court.panel(u - 0.056, 0.032, 206.948, 207.015, 0.023, '#b7b1a6', simple, 0.166)
    for (const t of [-0.044, 0.044]) {
      const x = u + t
      bar([x, -5.001, 205.794], [x, -5.001, 206.631], 0.029, '#756f66', 'cyl')
    }
  }
  const screen = wall('z-', -7.54)
  for (const { u, width, sill, head } of officeVents) {
    screen.panel(u, width + 0.064, sill - 0.031, head + 0.031, 0.035, '#c4b89d')
    screen.panel(u, width, sill, head, 0.012, '#655f50', simple, 0.031)
    const spacing = (head - sill) / 11
    for (let j = 0; j < 11; j++) {
      const y = sill + spacing * j
      screen.panel(u, width - 0.014, y + 0.003, y + 0.039, 0.026, '#9b9783', simple, 0.04)
      screen.panel(u, width - 0.014, y + 0.036, y + 0.044, 0.013, '#bbb39a', simple, 0.061)
    }
  }
  // Three lines of shallow relief are visible in B and C. Keep the
  // marks abstract where the lettering cannot be resolved.
  for (const [y, w] of [
    [207.328, 0.407],
    [207.196, 0.879],
    [207.062, 0.528],
  ]) {
    const n = Math.round(w / 0.054)
    for (let i = 0; i < n; i++) {
      const t = -9.39 + ((i - (n - 1) * 0.5) * w) / n
      screen.panel(t, 0.034, y - 0.028, y + 0.026, 0.028, '#685c49', simple, 0.024)
    }
  }
  drawFlagWall(G)
  drawCourtStair(G)
  for (const [axis, side, plane, t, y] of officeFixtures) {
    const face = (axis === cabAxis ? F : G).wall(side, plane)
    const low = 206 + y
    face.panel(t, 0.281, low - 0.182, low + 0.213, 0.156, '#474741', simple, -0.024)
    face.panel(t, 0.183, low - 0.016, low + 0.134, 0.274, '#504f4c', simple, 0.046)
    face.panel(t, 0.314, low, low + 0.157, 0.273, '#646662', simple, 0.141)
    face.panel(t, 0.259, low - 0.051, low + 0.063, 0.173, '#bec4bf', simple, 0.249)
    face.panel(t, 0.231, low - 0.064, low + 0.009, 0.151, '#ffffff', art.light, 0.254)
  }
  // Raised landing with a second flight that widens at the driveway.
  for (const [x1, x2, z1, z2, y] of officeWalk) {
    G.box(x1, x2, z1, z2, 200.344, 206 + y - 0.042, '#b6a891', treadFinish)
    G.box(x1, x2 + 0.009, z1, z2 + 0.014, 206 + y - 0.042, 206 + y, '#c6bfb3', treadFinish)
  }
  for (const step of [...shortFlight, ...sideFlight]) drawReturn(G, ...step, treadFinish)
  drawStreetBed(G, treadFinish, streetFill(art), random(4118))
  drawCheek(G, treadFinish)
  for (const [[x, z, y], [u, v, end]] of officeHandrails) {
    const side = x !== u
    const steel = '#676e70'
    for (const h of side ? [0.521, 0.976] : [0.17, 0.53, 0.976])
      G.bar([x, z, y + h], [u, v, end + h], h > 0.9 ? 0.054 : 0.04, steel, 'cyl')
    // Fix every post to a tread or the driveway rather than using a
    // linear slope under the rail. Keep the foot clear of the nosing.
    for (const t of side ? [0, 1] : [0, 0.41, 1]) {
      const a = x + (u - x) * t,
        b = z + (v - z) * t,
        base = 206 + surface(a, b)
      const top = y + (end - y) * t + 0.988
      G.bar([a, b, base - 0.038], [a, b, base + 0.013], 0.106, reveal, 'cyl')
      for (const s of [-1, 1])
        G.bar([a + 0.039 * s, b, base + 0.013], [a + 0.039 * s, b, base + 0.019], 0.012, '#a0a6a7', 'cyl')
      G.bar([a, b, base], [a, b, top], 0.056, steel, 'cyl')
      G.bar([a, b, top], [a, b, top + 0.009], 0.056, '#868984', 'cyl')
    }
  }

  // Clock tower and recessed vertical strips. Hands follow Hot Springs time.
  shed(-14.14, -11.08, 1.68, 4.62, 213.78, (u, v) => 220.05 - 0.00484 * u + 0.09646 * v, '#cdb898', simple)
  const clock = clockFace()
  for (const [side, k, t] of [
    ['x+', -11.08, 3.15],
    ['x-', -14.14, 3.15],
    ['z+', 4.62, -12.61],
    ['z-', 1.68, -12.61],
  ]) {
    const cl = wall(side, k)
    const mid = 218.922
    // White face and separate perimeter. The two October views
    // suggest about 1.86 m across the lit area and the
    // November front view gives a little over 2 m over the trim.
    const diameter = 1.96
    cl.panel(t, 0.213, 214.33, mid - 0.927, 0.029, '#a68e67')
    for (const s of [-1, 1]) cl.panel(t + s * 0.092, 0.019, 214.33, mid - 0.974, 0.042, '#9a815d')
    cl.panel(
      t,
      diameter + 0.092,
      mid - diameter / 2 - 0.046,
      mid + diameter / 2 + 0.046,
      0.074,
      '#c0c4c0',
      simple,
      0.04,
      'disk',
    )
    cl.panel(t, diameter, mid - diameter / 2, mid + diameter / 2, 0.056, '#fff', clock, 0.11, 'disk')
    if (side[0] === 'z') {
      for (const q of [-1, 1]) cl.panel(t + q * 0.353, 0.09, 214.35, 217.056, 0.057, '#af9572')
      cl.panel(t, 1.171, 216.92, 217.203, 0.082, '#d9caa8')
    }
  }
  metalStairs(art, F)
  flush()
  return clockHands(clock)
}
