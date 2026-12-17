import { localTime } from './sun.js'
import * as T from 'three'
import { TAU } from './campus.js'
import { paint, circle, stroke } from './paint.js'
import { cabAxis } from './layout.js'
import { frame, span, range, colors as C } from './construction.js'

function clockFace() {
  return new T.MeshBasicMaterial({
    map: paint(512, 512, (g) => {
      g.translate(256, 256)
      circle(g, 0, 0, 256, '#bbbbb3')
      circle(g, 0, 0, 252, '#fcfbf2')
      g.font = '51px Georgia,serif'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillStyle = '#283139'
      for (const numeral of ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']) {
        g.fillText(numeral, 0, -191)
        g.rotate(TAU / 12)
      }
      for (let i = 0; i < 60; i++) {
        g.fillRect(-1.2, -240, 2.4, i % 5 ? 5 : 12)
        g.rotate(TAU / 60)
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
          [0, 22],
          [0, -len],
        ],
        '#202a32',
        w,
      )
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
  brick(-13.1, -2.13, -4.87, 8.65)
  brick(-2.15, 6.92, -4.92, 6.43)
  brick(6.89, 12.54, -4.92, 3.83)
  const court = wall('z-', -4.92)
  const green = '#5e7971'
  court.panel(-0.38, 25.82, 210.79, 213.28, 0.035, band)
  for (let j = 0; j < 14; j++)
    court.panel(-0.38, 25.77, 210.82 + j * 0.171, 210.846 + j * 0.171, 0.062, '#8c806b')
  // Two long six-light bays bookend narrow vertical stacks and downspouts.
  court.panel(9.68, 5.66, 205.7, 213.36, 0.139, '#b5ada3')
  court.pane(9.68, 5.55, 205.93, 209.18, { columns: 5, rails: [208.3], trim: aluminum, offset: 0.139 })
  court.pane(9.68, 5.55, 210.06, 213.17, { columns: 5, rails: [212.35], trim: aluminum, offset: 0.139 })
  court.shade(9.69, 5.65, 208.52, 1.09)
  court.shade(9.69, 5.65, 212.41, 1.11)
  for (const t of [-7.97, -6.24, -1.61, 0.88, 4.21, 5.94]) {
    court.panel(t, 1.19, 205.86, 213.1, 0.076, green)
    for (let i = 0; i < 12; i++)
      court.panel(t, 1.11, 208.89 + i * 0.145, 208.908 + i * 0.145, 0.099, '#839188')
    for (const y of [205.94, 210.86])
      court.pane(t, 1.09, y, y + 2.37, {
        trim: reveal,
        tint: '#879a92',
        rails: [y + 1.68],
        offset: 0.098,
        sill: false,
      })
  }
  for (const u of [-9.08, -5.29, -0.33, 3.26, 6.95, 12.4]) {
    court.panel(u, 0.146, 205.74, 213.27, 0.183, reveal)
    bar([u, -5.01, 213.18], [u, -6.17, 213.64], 0.141, reveal)
    court.panel(u, 0.32, 205.64, 206.16, 0.28, '#a69276')
  }
  const upper = wall('x+', 12.54)
  upper.pane(-3.66, 2.3, 205.96, 209.12, { columns: 2, offset: 0.084, rails: [208.27], trim: aluminum })
  upper.pane(-3.66, 2.3, 210.02, 213.17, { columns: 2, offset: 0.084, rails: [211.67], trim: aluminum })
  upper.pane(2.65, 1.94, 205.49, 209.15, { columns: 2, tint: '#587486', rails: [208.22] })
  upper.pane(2.63, 1.06, 210.02, 212.36, { tint: '#253744', trim: reveal })
  upper.panel(-0.49, 0.45, 212.83, 213.04, 0.21, aluminum)

  // Downhill elevation. Each section recedes by a different amount.
  for (const [v, t, n] of [
    [8.65, -7.63, 10.94],
    [6.43, 2.39, 9.05],
    [3.83, 9.73, 5.61],
  ]) {
    const pine = wall('z+', v)
    pine.panel(t, n, 210.73, 213.46, 0.078, band)
    for (let j = 0; j < 15; j++) pine.panel(t, n, 210.78 + j * 0.165, 210.806 + j * 0.165, 0.083, '#9b8e75')
    if (v === 6.43) {
      for (const u of [-0.33, 2.18, 4.8]) {
        pine.panel(u, 1.24, 205.86, 213.35, 0.11, green)
        for (const y of [206.58, 210.83])
          pine.pane(u, 1.1, y, y + 2.45, { offset: 0.117, trim: reveal, rails: [y + 1.78], sill: false })
      }
    } else {
      const x = v === 8.65 ? -4.15 : 9.81
      for (const y of [206.36, 210.25]) {
        pine.pane(x, v === 8.65 ? 3.38 : 4.34, y, y + 3.03, {
          columns: v === 8.65 ? 3 : 4,
          rails: [y + 2.21],
          offset: 0.096,
          trim: aluminum,
        })
        pine.shade(x, v === 8.65 ? 3.55 : 4.51, y + 2.24, 1.03)
      }
      if (v === 8.65) {
        for (const y of [206.6, 210.8]) pine.pane(-8.2, 1.17, y, y + 2.59, { trim: reveal })
        pine.pane(-5.05, 1.07, 201.63, 203.85, { trim: '#a69b87', tint: '#514b47' })
      }
    }
  }
  for (const [u, v1, v2] of [
    [-2.14, 6.47, 8.64],
    [6.91, 3.88, 6.41],
  ]) {
    const turn = wall('x+', u)
    for (const y of [206.47, 210.3]) {
      turn.pane((v1 + v2) / 2, v2 - v1 - 0.28, y, y + 2.96, {
        trim: aluminum,
        columns: 2,
        rails: [y + 2.14],
      })
    }
  }
  // Courtyard screen sits above the concealed lower service level.
  box(-8.84, 5.75, -6.51, -6.19, 205.42, 206.98, block, masonry)
  box(-8.91, 5.82, -6.55, -6.13, 206.98, 207.11, C.limestone)
  box(-8.84, -8.47, -6.54, -4.83, 205.62, 207.51, block, masonry)
  box(5.38, 5.75, -6.53, -4.91, 205.65, 206.98, block, masonry)
  const screen = wall('z-', -6.51)
  range(-8.12, 5.39, 8, (t) => screen.panel(t, 0.73, 205.91, 206.65, 0.038, '#a7967c', masonry))
  flush()

  // Corner return perpendicular to Pine Street with the two glass entries.
  G.shed(-0.16, 8.56, 29.67, 45.79, 200.53, (_, z) => 211.92 + 0.08349 * z, block)
  const lobby = G.wall('z-', 29.67)
  const street = G.wall('z+', 45.79)
  const glassSide = G.wall('x+', 8.56)
  for (const elevation of [lobby, street]) {
    for (const y of elevation === street ? [201.6, 205.7, 209.98] : [205.7, 209.98]) {
      elevation.pane(3.72, 6.38, y + 0.09, y + 3.62, {
        columns: 6,
        rails: [y + 2.39],
        trim: aluminum,
        tint: '#657983',
      })
      elevation.panel(3.72, 6.58, y + 3.63, y + 3.93, 0.17, '#ada998')
      if (y === 209.98) elevation.shade(3.74, 6.61, y + 2.34, 1.15)
    }
    const floor = elevation === street ? 201.61 : 205.72
    elevation.door(3.72, 2.43, floor, 2.85, 0.13)
    elevation.panel(3.78, 6.49, floor + 2.88, floor + 3.02, 1.56, '#919793')
  }
  for (const y of [201.6, 205.7, 209.98]) {
    glassSide.pane(44.21, 2.95, y + 0.1, y + 3.63, { columns: 3, trim: aluminum, rails: [y + 2.42] })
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
    cl.panel(t, 0.19, 214.51, 217.35, 0.025, '#907e68')
    cl.panel(t, 2.3, 217.16, 219.46, 0.044, '#70695d', simple, 0.04, 'disk')
    cl.panel(t, 2.21, 217.21, 219.42, 0.052, '#ffffff', clock, 0.09, 'disk')
    for (const q of [-1, 1]) cl.panel(t + q * 0.21, 0.042, 214.6, 217.47, 0.05, '#a99a82')
  }
  flush()
  // Open metal stair with intermediate and top landings, facing the lawn.
  const dark = '#5d6468'
  for (const [start, y0, z1, y1, count] of [
    [-4.92, 205.67, -1.39, 207.78, 12],
    [-0.43, 207.78, 2.23, 210.02, 12],
  ]) {
    for (let j = 0; j < count; j++) {
      const v = start + ((z1 - start) * (j + 0.5)) / count
      part(13.53, v, y0 + ((y1 - y0) * (j + 1)) / count, 1.69, (z1 - start) / count + 0.019, 0.085, dark)
    }
    for (const u of [12.71, 14.32]) {
      bar([u, start, y0], [u, z1, y1], 0.167, dark)
      for (const height of [0.14, 0.51, 0.93, 1.04])
        bar([u, start, y0 + height], [u, z1, y1 + height], 0.043, dark, 'cyl')
      span(0, 1, 6, (t) =>
        part(u, start + (z1 - start) * t, y0 + (y1 - y0) * t + 0.51, 0.035, 0.045, 1.073, dark),
      )
    }
  }
  for (const [z, y] of [
    [-0.93, 207.77],
    [2.88, 210.03],
  ]) {
    part(13.54, z, y - 0.09, 1.87, 1.3, 0.2, dark)
    part(14.35, z, y + 0.99, 0.061, 1.29, 0.059, dark)
    for (const w of [-0.56, 0, 0.56]) part(14.35, z + w, y + 0.51, 0.055, 0.055, 1.04, dark)
  }
  bar([12.55, 3.44, 211.01], [14.38, 3.44, 211.01], 0.052, dark)
  flush()
  return clockHands(clock)
}
