import { officeWalk } from './landings.js'
import { localTime } from './sun.js'
import * as T from 'three'
import { TAU } from './campus.js'
import { paint, circle, stroke } from './paint.js'
import { cabAxis, officeLights } from './layout.js'
import { frame, span, range, colors as C } from './construction.js'

function clockFace() {
  return new T.MeshBasicMaterial({
    map: paint(512, 512, (g) => {
      g.translate(256, 256)
      circle(g, 0, 0, 256, '#bbbbb3')
      circle(g, 0, 0, 252, '#fcfbf2')
      g.font = '58px Georgia,serif'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillStyle = '#272d34'
      for (let i = 0; i < 12; i++) {
        if (i % 3 === 0) g.fillText(['XII', 'III', 'VI', 'IX'][i / 3], 0, -194)
        else g.fillRect(-4.6, -218, 9.2, 49)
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
  dial.map = map
  let last
  return (now) => {
    const t = Math.floor(now.getTime() / 60000)
    if (last === t) return
    last = t
    const { hour, minute } = localTime(now)
    ctx.save()
    ctx.drawImage(background, 0, 0)
    ctx.translate(256, 256)
    ctx.lineCap = 'round'
    for (const [angle, len, w] of [
      [((hour + minute / 60) * TAU) / 12, 128, 16],
      [(minute * TAU) / 60, 178, 11],
    ]) {
      ctx.save()
      ctx.rotate(angle)
      stroke(
        ctx,
        [
          [0, 39],
          [0, -len],
        ],
        '#202a32',
        w,
      )
      circle(ctx, 0, -len * 0.716, w * 0.72, '#202a32')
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
  const { box, shed, part, wall, bar } = F
  const { masonry, simple, flush } = art
  const block = '#e3d2b3',
    tan = '#c29e75',
    band = '#776956',
    aluminum = '#9dabae',
    reveal = '#555c61'
  const brick = (u1, u2, v1, v2) => {
    shed(u1, u2, v1, v2, 200.47, (u, v) => 214.23 + v * 0.08586, block)
    box(u1 - 0.009, u2 + 0.009, v1 - 0.008, v2 + 0.011, 200.42, 205.89, tan, masonry)
    box(u1 - 0.024, u2 + 0.024, v1 - 0.018, v2 + 0.016, 209.8, 209.98, '#cfb691', masonry)
  }
  brick(-13.1, -3.356, -4.87, 8.65)
  brick(-3.376, 5.748, -4.92, 6.43)
  brick(5.728, 12.46, -4.92, 4.032)
  const court = wall('z-', -4.92)
  const green = '#526b63'
  court.panel(-0.38, 25.82, 210.64, 213.38, 0.035, band)
  for (let j = 0; j < 14; j++)
    court.panel(-0.38, 25.77, 210.82 + j * 0.171, 210.846 + j * 0.171, 0.062, '#8c806b')
  // Two long six-light bays bookend narrow vertical stacks and downspouts.
  court.panel(9.97, 5.09, 205.7, 213.36, 0.139, '#b5ada3')
  court.pane(9.97, 4.951, 205.93, 209.18, { columns: 5, rails: [208.3], trim: aluminum, offset: 0.139 })
  court.pane(9.97, 4.951, 210.06, 213.17, { columns: 5, rails: [212.35], trim: aluminum, offset: 0.139 })
  court.shade(9.97, 5.07, 208.52, 1.09)
  court.shade(9.97, 5.07, 212.41, 1.11)
  for (const t of [-9.164, -8.123, -2.241, 0.66, 3.334, 5.095]) {
    court.panel(t, 1.19, 205.86, 213.1, 0.076, green)
    for (let i = 0; i < 12; i++)
      court.panel(t, 1.11, 208.89 + i * 0.145, 208.908 + i * 0.145, 0.099, '#839188')
    for (const y of [205.87, 210.76])
      court.pane(t, t < -7 ? 0.896 : 1.09, y, y + 2.038, {
        trim: reveal,
        tint: '#879a92',
        rails: [y + 1.592],
        offset: 0.098,
        sill: false,
      })
  }
  for (const u of [-10.09, -7.246, -3.12, 1.74, 7.29, 12.39]) {
    court.panel(u, 0.146, 205.74, 213.27, 0.183, reveal)
    bar([u, -5.01, 213.18], [u, -6.17, 213.64], 0.141, reveal)
    court.panel(u, 0.32, 205.64, 206.16, 0.28, '#a69276')
  }
  const upper = wall('x+', 12.46)
  upper.pane(-3.61, 2.317, 205.83, 209.23, { columns: 2, offset: 0.084, rails: [208.27], trim: aluminum })
  upper.pane(-3.61, 2.317, 210.02, 213.02, {
    columns: 2,
    offset: 0.084,
    rails: [211.512, 212.655],
    trim: aluminum,
  })
  upper.pane(2.81, 1.773, 205.69, 208.708, { columns: 2, tint: '#587486', rails: [208.22] })
  upper.pane(2.82, 0.96, 210.02, 212.166, { tint: '#253744', trim: reveal })
  upper.panel(2.82, 1.373, 210.015, 212.456, 0.066, '#776e65', simple, -0.046)
  upper.panel(-3.6, 2.416, 209.228, 210.006, 0.091, aluminum)
  for (const y of [208.3, 211.51, 212.68]) upper.shade(-3.615, 2.399, y, 0.701)
  upper.panel(-0.49, 0.45, 212.83, 213.04, 0.21, aluminum)

  // Downhill elevation. Each section recedes by a different amount.
  for (const [v, t, n] of [
    [8.65, -8.227, 9.746],
    [6.43, 1.186, 9.124],
    [4.032, 9.094, 6.732],
  ]) {
    const pine = wall('z+', v)
    pine.panel(t, n, 210.73, 213.46, 0.078, band)
    for (let j = 0; j < 15; j++) pine.panel(t, n, 210.78 + j * 0.165, 210.806 + j * 0.165, 0.083, '#9b8e75')
    if (v === 6.43) {
      for (const u of [-1.974, 0.968, 4.012]) {
        pine.panel(u, 1.24, 205.86, 213.35, 0.11, green)
        for (const y of [206.58, 210.83])
          pine.pane(u, 1.1, y, y + 2.45, { offset: 0.117, trim: reveal, rails: [y + 1.78], sill: false })
      }
    } else {
      const x = v === 8.65 ? -5.535 : 10.109
      for (const y of [205.989, 210.165]) {
        pine.pane(x, v === 8.65 ? 3.029 : 3.916, y, y + 3.03, {
          columns: v === 8.65 ? 3 : 4,
          rails: [y + 2.21],
          offset: 0.096,
          trim: aluminum,
        })
        pine.shade(x, v === 8.65 ? 3.146 : 4.008, y + 2.24, 1.03)
      }
      if (v === 8.65) {
        pine.panel(-9.399, 1.433, 205.879, 213.367, 0.112, green)
        for (const y of [206.713, 210.918])
          pine.pane(-9.399, 1.243, y, y + 2.256, {
            trim: reveal,
            offset: 0.12,
            rails: [y + 1.948],
            sill: false,
          })
        pine.panel(-7.257, 1.242, 201.26, 204.583, 0.105, '#6c5748')
        pine.panel(-7.257, 0.991, 201.37, 204.406, 0.119, '#55483b')
        pine.panel(-7.664, 0.049, 202.446, 202.867, 0.181, aluminum)
      }
    }
  }
  for (const [u, v1, v2] of [
    [-3.356, 6.47, 8.64],
    [5.748, 4.07, 6.41],
  ]) {
    const turn = wall('x+', u)
    for (const y of [206.019, 210.215]) {
      turn.pane((v1 + v2) / 2, v2 - v1 - 0.28, y, y + 2.96, {
        trim: aluminum,
        columns: 2,
        rails: [y + 2.14],
      })
    }
  }
  // The screen extends farther on the clock end and steps up by half
  // a metre before turning back toward the wall.
  box(-10.87, 4.116, -7.54, -7.193, 205.38, 206.912, block, masonry)
  box(-10.87, -8.493, -7.54, -7.193, 206.9, 207.438, block, masonry)
  box(-8.501, 4.165, -7.606, -7.172, 206.912, 207.01, C.limestone)
  box(-10.91, -8.44, -7.603, -7.142, 207.44, 207.537, C.limestone)
  box(-10.87, -10.494, -7.556, -4.819, 205.38, 207.446, block, masonry)
  box(3.777, 4.119, -7.517, -4.901, 205.38, 206.919, block, masonry)
  box(3.709, 4.162, -7.53, -4.818, 206.918, 207.016, C.limestone)
  const screen = wall('z-', -7.54)
  range(-10.61, 3.92, 8, (t) => {
    screen.panel(t, 0.729, 205.888, 206.59, 0.034, '#b1a28c')
    for (let j = 0; j < 10; j++)
      screen.panel(t, 0.659, 205.919 + j * 0.064, 205.951 + j * 0.064, 0.049, '#8d8474')
  })
  flush()

  // Corner return perpendicular to Pine Street with the two glass entries.
  G.shed(-0.16, 8.56, 29.67, 45.79, 200.53, (_, z) => 211.92 + 0.08349 * z, block)
  const lobby = G.wall('z-', 29.67)
  const street = G.wall('z+', 45.79)
  const glassSide = G.wall('x+', 8.56)
  for (const [x, z, y] of officeLights) {
    G.part(x, z, 206 + y + 0.074, 0.314, 0.286, 0.157, '#777572')
    G.part(x, z, 206 + y - 0.033, 0.282, 0.265, 0.069, '#ffffff', art.light)
  }
  for (const elevation of [lobby, street]) {
    const view = elevation === street
    const center = view ? 4.442 : 2.986
    const clear = view ? 7.157 : 5.059
    for (const y of view ? [201.496, 205.7, 209.98] : [205.7, 209.98]) {
      elevation.pane(center, clear, y + 0.09, y + (view ? 3.62 : 2.895), {
        columns: view ? 7 : 6,
        rails: [y + (view ? 2.339 : 2.053)],
        trim: aluminum,
        tint: '#657983',
      })
      elevation.panel(
        center,
        clear + 0.082,
        y + (view ? 3.63 : 2.92),
        y + 4.064,
        0.17,
        view ? '#ada998' : '#a8a193',
      )
      if (view && y > 205) elevation.shade(center, clear + 0.05, y + 2.34, 0.99)
    }
    const floor = view ? 201.529 : 205.72
    elevation.door(view ? 4.386 : 1.915, view ? 2.194 : 2.042, floor, 2.839, 0.13)
    const reach = view ? 1.976 : 2.153
    for (let j = 0; j < 5; j++) {
      const [x, z] = elevation.uv(center + ((j - 2) * clear) / 5.188, reach - 0.408)
      G.part(x, z, floor + (view ? 2.799 : 2.753), 0.209, 0.209, 0.045, '#fffdf4', art.light, 0, 'cyl')
    }
  }
  for (const y of [201.6, 205.7, 209.98]) {
    glassSide.pane(43.715, 2.634, y + 0.1, y + 3.63, { columns: 3, trim: aluminum, rails: [y + 2.365] })
    if (y > 205) glassSide.shade(43.715, 2.734, y + 2.375, 0.688)
  }
  // Raised landing and return toward the uphill driveway. The front
  // slab follows the profile used for walking. Its plate is left blank
  // where the Pine Street photograph does not resolve the inscription.
  for (const [x1, x2, z1, z2, y] of officeWalk) {
    G.box(x1, x2, z1, z2, 200.344, 206 + y - 0.042, '#b6a891')
    G.box(x1, x2 + 0.009, z1, z2 + 0.014, 206 + y - 0.042, 206 + y, '#d9cdb5')
  }
  G.part(7.147, 50.084, 200.945, 4.258, 2.322, 1.282, '#cec2a8', simple, -0.054)
  G.part(7.147, 50.084, 201.589, 4.298, 2.368, 0.091, '#dacdb4', simple, -0.054)
  for (const x of [-2.479, 4.916]) {
    for (const h of [0.17, 0.53, 0.976])
      G.bar([x, 48.58, 201.496 + h], [x, 50.06, 200.858 + h], 0.054, reveal, 'cyl')
    for (const t of [0, 0.5, 1]) {
      const at = 48.58 + 1.48 * t,
        y = 201.496 - 0.638 * t
      G.bar([x, at, y - 0.14], [x, at, y + 0.992], 0.056, reveal, 'cyl')
    }
  }
  const endWall = G.wall('x-', -0.16)
  for (const z of [32.45, 36.25, 40.25, 44.01]) {
    for (const y of [206.41, 210.67]) endWall.pane(z, 1.2, y, y + 2.47, { trim: reveal, tint: '#5d7674' })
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
    cl.panel(t, 0.213, 214.33, mid - 0.927, 0.029, '#a68e67')
    cl.panel(t, 2.063, mid - 1.0315, mid + 1.0315, 0.074, '#a9a89f', simple, 0.04, 'disk')
    cl.panel(t, 1.963, mid - 0.9815, mid + 0.9815, 0.056, '#fff', clock, 0.11, 'disk')
    if (side[0] === 'z') {
      for (const q of [-1, 1]) cl.panel(t + q * 0.353, 0.09, 214.35, 217.056, 0.057, '#af9572')
      cl.panel(t, 1.171, 216.92, 217.203, 0.082, '#d9caa8')
    }
  }
  flush()
  // Open metal stair with intermediate and top landings, facing the lawn.
  const dark = '#5d6468'
  for (const [start, y0, z1, y1, count] of [
    [-5.32, 205.633, -2.213, 207.795, 12],
    [-1.167, 207.795, 2.096, 210.01, 13],
  ]) {
    for (let j = 0; j < count; j++) {
      const v = start + ((z1 - start) * (j + 0.5)) / count
      part(13.347, v, y0 + ((y1 - y0) * (j + 1)) / count, 1.602, (z1 - start) / count + 0.019, 0.085, dark)
    }
    for (const u of [12.614, 14.174]) {
      bar([u, start, y0], [u, z1, y1], 0.167, dark)
      for (const height of [0.14, 0.51, 0.93, 1.04])
        bar([u, start, y0 + height], [u, z1, y1 + height], 0.043, dark, 'cyl')
      span(0, 1, 6, (t) =>
        part(u, start + (z1 - start) * t, y0 + (y1 - y0) * t + 0.51, 0.035, 0.045, 1.073, dark),
      )
    }
  }
  for (const [z, y] of [
    [-1.69, 207.795],
    [2.967, 210.01],
  ]) {
    const depth = z < 0 ? 1.116 : 1.794
    part(13.347, z, y - 0.073, 1.758, depth, 0.158, dark)
    for (const h of [0.13, 0.51, 0.94, 1.04]) part(14.174, z, y + h, 0.045, depth, 0.045, dark)
    for (const w of [-0.478, 0, 0.478]) part(14.174, z + w * depth, y + 0.519, 0.049, 0.053, 1.042, dark)
    for (const k of [-1, 1]) part(13.31, z + k * depth * 0.434, y - 0.18, 1.836, 0.11, 0.21, reveal)
  }
  for (const h of [0.13, 0.52, 0.94, 1.041])
    bar([12.45, 3.823, 210.01 + h], [14.174, 3.823, 210.01 + h], 0.046, dark)
  for (const z of [-1.64, 2.82])
    bar([12.491, z, z < 0 ? 206.92 : 209.14], [14.11, z, z < 0 ? 207.7 : 209.909], 0.106, dark)
  flush()
  return clockHands(clock)
}
