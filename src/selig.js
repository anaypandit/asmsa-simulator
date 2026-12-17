import * as T from 'three'
import { chapelFlight } from './landings.js'
import { seligAxis, chapelAxis } from './layout.js'
import { paint, stroke, circle } from './paint.js'
import { frame, colors as C } from './construction.js'

function tracery() {
  return new T.MeshLambertMaterial({
    map: paint(512, 512, (g) => {
      g.translate(256, 256)
      circle(g, 0, 0, 256, '#273334')
      circle(g, 0, 0, 222, '#526055')
      circle(g, 0, 0, 209, '#1e3033')
      for (let j = 0; j < 12; j++) {
        g.rotate(Math.PI / 6)
        g.beginPath()
        g.moveTo(0, -206)
        g.bezierCurveTo(84, -159, 46, -86, 0, -40)
        g.bezierCurveTo(-46, -86, -84, -159, 0, -206)
        g.fillStyle = j % 2 ? '#253d47' : '#3c4640'
        g.strokeStyle = '#998565'
        g.lineWidth = 5
        g.fill()
        g.stroke()
        stroke(
          g,
          [
            [0, -54],
            [0, -187],
          ],
          '#7d7563',
          4,
        )
      }
      circle(g, 0, 0, 41, '#a99568')
      circle(g, 0, 0, 32, '#56666a')
    }),
  })
}

export function selig(art) {
  const F = frame(art, seligAxis),
    G = frame(art, chapelAxis)
  const { masonry, simple, glass, flush } = art
  const buff = '#e6d6b6',
    pale = '#f0e7d2',
    dark = '#453d32'
  F.box(-16.96, 16.96, -4.9, 5.01, 201.93, 216.09, buff, masonry)
  F.box(-17.08, 17.08, -5.02, 5.11, 215.75, 216.11, '#a59880')
  F.box(-17.02, 17.02, -4.97, 5.09, 206.25, 206.68, '#d3c0a0')
  F.box(-2.48, 0.59, -1.27, 5.21, 215.88, 219.91, buff, masonry)
  F.part(-0.72, 3.1, 220.41, 1.09, 0.86, 0.93, '#9c9c92')
  for (const s of [-1, 1]) {
    const side = F.wall(s > 0 ? 'z+' : 'z-', s > 0 ? 5.01 : -4.9)
    for (const y of [209.53, 212.65]) side.panel(0, 34.06, y, y + 0.12, 0.087, pale)
    for (const t of [-15.21, 15.18]) {
      side.panel(t, 2.38, 206.71, 215.73, 0.129, pale)
      side.pane(t, 1.65, 206.84, 215.42, {
        offset: 0.132,
        tint: '#374547',
        trim: C.graphite,
        rows: 3,
        rails: [207.85, 210.63, 213.81],
      })
      side.panel(t, 1.8, 209.37, 209.85, 0.31, C.cap)
      side.panel(t, 1.8, 212.58, 213.01, 0.31, C.cap)
    }
    for (const [index, t] of [-12.14, -9.1, -5.96, -2.85, 0.18, 3.27, 6.34, 9.45, 12.44].entries()) {
      for (const y of [207.08, 210.28, 213.44]) {
        const tint = ['#393b36', '#545850', '#374042', '#48483f'][(index + Math.round(y)) % 4]
        side.pane(t, 1.18, y, y + 1.57, {
          rails: [y + 1.12],
          trim: dark,
          tint,
          frame: 0.055,
          reveal: 0.051,
        })
      }
    }
    for (const t of [-16.76, -7.48, 1.55, 8.04, 16.74]) side.panel(t, 0.1, 206.58, 215.79, 0.15, '#817359')
    const hip = F.wall(s > 0 ? 'x+' : 'x-', s * 16.96)
    for (const t of [-3.09, 0, 3.09])
      for (const y of [207.06, 210.34, 213.42]) {
        hip.pane(t, 1.24, y, y + 1.6, { rails: [y + 1.16], trim: dark, tint: '#485151' })
      }
  }
  const front = F.wall('z+', 5.01)
  front.letters(4.81, 6.27, 209.11, 0.57, 'HELEN SELIG HALL', '#4c463e', 0.126)
  for (const u of [-9.9, 9.51]) {
    F.face(
      [
        [u - 1.03, 3.76, 217.06],
        [u + 1.03, 3.76, 217.06],
        [u, 3.76, 217.86],
      ],
      '#3d3c39',
    )
    for (const d of [-1, 1])
      F.face(
        [
          [u + 1.06 * d, 3.88, 217.02],
          [u, 3.88, 217.94],
          [u, 1.76, 218.07],
        ],
        '#685e50',
      )
  }
  const passage = G.wall('z+', -4.68)
  G.box(-11.63, -5.18, -8.12, -4.68, 202.42, 212.47, buff, masonry)
  passage.pane(-8.18, 5.18, 209.42, 211.98, { columns: 5, tint: '#505b56', trim: '#746754' })
  flush()
  const { box, bar, wall, face } = G
  box(-5.23, 5.48, -9.08, 11.48, 201.59, 213.49, buff, masonry)
  box(-9.19, 9.24, 11.47, 16.59, 201.29, 209.72, buff, masonry)
  box(-9.19, -5.21, 9.38, 11.49, 201.29, 209.05, buff, masonry)
  box(-9.31, 9.36, 11.32, 16.74, 209.54, 209.77, pale)
  box(-3.57, 3.72, 11.42, 15.39, 209.67, 213.72, buff, masonry)
  // Both ends of the old chapel have a stepped parapet above the slate.
  function gable(v, x, rise, w, top, trim) {
    const peak = top
    face(
      [
        [x - w, v, rise],
        [x + w, v, rise],
        [x, v, peak],
      ],
      buff,
      masonry,
    )
    for (const s of [-1, 1]) {
      bar([x + s * w, v, rise], [x, v, peak], trim, pale)
      bar([x + s * w, v, rise - 0.19], [x, v, peak - 0.19], 0.119, '#b6a78f')
    }
  }
  for (const v of [-9.07, 11.49]) {
    gable(v, 0.03, 213.49, 5.4, 220.27, 0.2)
    const outer = v < 0 ? -9.42 : 11.97
    for (const s of [-1, 1]) {
      const lower = 0.03 + s * 5.52
      face(
        [
          [lower, outer, 213.35],
          [0.03, outer, 220.25],
          [0.03, outer, 221.07],
          [lower, outer, 214.15],
        ],
        buff,
        masonry,
      )
      bar([lower, outer, 214.04], [0.03, outer, 221.07], 0.24, pale)
      bar([lower, outer, 213.19], [lower, outer, 214.09], 0.33, pale)
      face(
        [
          [lower, outer, 214.05],
          [0.03, outer, 221.06],
          [0.03, v, 220.18],
          [lower, v, 213.21],
        ],
        pale,
      )
    }
    box(-0.065, 0.127, outer - 0.09, outer + 0.09, 221.01, 222.39, pale)
    box(-0.45, 0.51, outer - 0.095, outer + 0.095, 221.83, 222.02, pale)
  }
  gable(15.4, 0.07, 213.69, 3.68, 218.52, 0.213)
  for (const s of [-1, 1]) {
    const t = s * 3.75 + 0.07
    bar([t, 15.7, 214.51], [0.07, 15.7, 219.21], 0.23, pale)
    face(
      [
        [t, 15.61, 213.64],
        [t, 15.61, 214.1],
        [0.07, 15.61, 218.92],
        [0.07, 15.61, 218.22],
      ],
      buff,
      masonry,
    )
  }
  const rose = wall('z+', 15.39)
  rose.panel(0.07, 2.75, 211.81, 214.56, 0.082, pale, simple, 0.025, 'disk')
  rose.panel(0.07, 2.37, 212, 214.37, 0.08, '#b5a588', simple, 0.101, 'disk')
  rose.panel(0.07, 2.12, 212.13, 214.25, 0.08, '#fff', tracery(), 0.172, 'disk')
  for (const s of [-1, 1]) {
    const side = wall(s > 0 ? 'x+' : 'x-', s > 0 ? 5.48 : -5.23)
    for (const v of [-7.36, -3.01, 1.37, 5.78, 9.26]) {
      side.panel(v, 0.43, 205.6, 213.51, 0.28, '#c9b899', masonry)
      side.panel(v, 0.51, 213.43, 213.66, 0.36, pale)
    }
    for (const t of [-5.18, -0.84, 3.57, 7.7]) {
      side.panel(t, 1.35, 210.42, 211.77, 0.085, pale, simple, 0, 'disk')
      side.panel(t, 1.06, 210.56, 211.62, 0.095, '#52606a', glass, 0.044, 'disk')
      side.pane(t, 1.09, 207.13, 211.01, { rows: 3, trim: dark, tint: '#48535a', columns: 2 })
    }
    side.panel(0.97, 20.67, 213.18, 213.48, 0.31, '#b1a186')
  }
  const lobby = wall('z+', 16.59)
  for (const t of [-7.51, -5.49, 7.14])
    lobby.pane(t, 1.27, 207.57, 209.06, { trim: '#897c67', tint: '#58615b' })
  for (const [a, b, y, width] of chapelFlight) {
    box(-0.21 - width, -0.21 + width, a, b, 205.74, 206 + y - 0.028, '#b4a993')
    box(-0.21 - width, -0.21 + width, a, b + 0.016, 206 + y - 0.028, 206 + y, '#e4d9c6')
  }
  // A single dark door and canopy under the rose window.
  lobby.panel(-0.21, 1.42, 206.46, 208.84, 0.11, '#483625')
  lobby.panel(-0.21, 1.2, 206.52, 208.72, 0.116, '#584132')
  for (let j = 0; j < 4; j++)
    lobby.panel(-0.21, 0.99, 207.43 + 0.295 * j, 207.68 + 0.295 * j, 0.134, '#324239', glass)
  lobby.panel(-0.67, 0.049, 207.23, 207.54, 0.19, C.aluminum)
  lobby.panel(-0.21, 1.51, 206.45, 206.54, 0.28, C.limestone)
  lobby.panel(-0.22, 2.86, 209.07, 209.22, 1.13, dark)
  for (const x of [-1.51, 1.09]) {
    for (const v of [17.39, 17.56]) box(x - 0.033, x + 0.033, v - 0.033, v + 0.033, 206.4, 209.11, dark)
    box(x - 0.063, x + 0.063, 16.57, 17.72, 208.97, 209.09, dark)
  }
  for (const s of [-1, 1]) {
    const x = -0.21 + s * 0.964
    G.part(x, 19.57, 206.55, 0.44, 0.44, 0.29, '#d9c5a1', simple, 0, 'trunk', Math.PI)
    G.part(x, 19.57, 206.69, 0.47, 0.47, 0.056, '#ead7ba', simple, 0, 'cyl')
    G.part(x, 19.57, 206.72, 0.386, 0.386, 0.013, '#69503c', simple, 0, 'cyl')
    for (let j = 0; j < 13; j++) {
      const t = j * 2.4,
        d = j * 0.016
      G.part(
        x + Math.sin(t) * d,
        19.57 + Math.cos(t) * d,
        206.852 - d * 0.51,
        0.178,
        0.127,
        0.186,
        j % 2 ? '#647734' : '#8f9a44',
        simple,
        t,
        'bud',
        0.3,
      )
    }
  }
  flush()
}
