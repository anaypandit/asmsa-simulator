import { landingGlass, lawnWindow, seligBays } from './selig-glazing.js'
import {
  archPoint,
  chapelBays,
  chapelPiers,
  chapelFloor,
  rearLancet,
  sideLancet,
  tracery,
  courtDoor,
  wingDoor,
  wingLights,
  dressingLight,
  courtPosts,
  wingSteps,
} from './lancet.js'
import {
  loadingEdge,
  sideSteps,
  stairLeft,
  stairRight,
  stairBank,
  yardTreads,
  yardFlight,
} from './auditorium.js'
import { drawCut } from './cut-faces.js'
import { drawServiceWalk } from './service-walk.js'
import { chapelFlight, seligSteps, seligReturns } from './landings.js'
import { treadFinish } from './pavement-finish.js'
import { westStair as westModel } from './selig-stair.js'
import { seligAxis, chapelAxis, chapelCanopy } from './layout.js'
import { frame, colors as C } from './construction.js'

// The 2021 contractor photographs show a tall three-part gallery window
// under the cross and paired lights in the side bays. These stone
// reveals and the proportions of the tracery are visual estimates.
function chapelWindows(f, art) {
  const trim = '#ddd5c4',
    hood = '#c5bba5',
    shade = '#aaa390'
  function lance(wall, x, profile, edge, louver = false) {
    const { radius, sill, spring, rise, divisions } = profile
    const point = (x0, y, d) => [...wall.uv(x + x0, d), chapelFloor + y]
    const panel = (u, width, lo, hi, d, paint, mat = art.simple, start = 0) =>
      wall.panel(x + u, width, chapelFloor + lo, chapelFloor + hi, d, paint, mat, start)
    const lintel = divisions === 3
    const depth = lintel ? 0.142 : divisions === 2 ? 0.094 : 0.079
    const tint = louver ? '#27323a' : divisions === 1 ? '#27292d' : lintel ? '#303738' : '#67716b'
    const material = louver ? art.simple : art.glass
    const pane = 0.038
    panel(0, 2 * radius, sill, spring, pane, tint, material)
    panel(0, 2 * (radius + edge), sill - edge, sill, depth + 0.042, shade)
    panel(0, 2 * (radius + edge) + 0.069, sill - 0.056, sill, depth + 0.088, trim)
    for (const side of [-1, 1]) {
      panel(side * (radius + edge * 0.5), edge, sill, spring, depth, trim)
      panel(side * (radius + 0.018), 0.044, sill, spring, 0.05, shade, art.simple, 0.027)
      for (let i = 0; i < 3; i++) {
        const h = sill + (0.19 + i * 0.328) * (spring - sill)
        panel(
          side * (radius + edge * 1.17),
          edge * 0.35,
          h - edge * 0.62,
          h + edge * 0.62,
          depth - 0.011,
          trim,
        )
      }
      const n = divisions === 1 ? 6 : 14
      const top = (t, q, d) => {
        const [u, h] = archPoint(radius + q, rise + q, t)
        return point(side * u, spring + h, d)
      }
      for (let i = 0; i < n; i++) {
        const a = i / n,
          b = (i + 1) / n
        f.face([point(0, spring, pane), top(a, 0, pane), top(b, 0, pane)], tint, material)
        f.face([top(a, 0, depth), top(b, 0, depth), top(b, edge, depth), top(a, edge, depth)], trim)
        for (const q of [0, edge])
          f.face([top(a, q, 0), top(b, q, 0), top(b, q, depth), top(a, q, depth)], q ? hood : shade)
        if (divisions > 1) {
          f.bar(top(a, edge, depth), top(b, edge, depth), lintel ? 0.102 : 0.079, hood)
          f.bar(top(a, edge * 0.96, depth + 0.029), top(b, edge * 0.96, depth + 0.029), 0.036, trim)
        }
      }
      if (divisions > 1)
        panel(side * (radius + edge), 0.245, spring - 0.065, spring + 0.047, depth + 0.108, hood)
    }
    if (divisions > 1)
      tracery(profile, ([u, h], [v, j], w, rail) => {
        const d = rail ? pane + 0.012 : pane + 0.045
        f.bar(point(u, h, d), point(v, j, d), w, rail ? '#5a5650' : trim)
      })
    else if (louver) {
      for (let h = sill + 0.092; h < spring; h += 0.132)
        panel(0, 2 * radius, h, h + 0.042, 0.052, '#595f60', art.simple, 0.026)
    } else {
      for (const t of [-0.085, 0.085])
        panel(t, 0.016, sill, spring + 0.108, 0.011, '#686059', art.simple, pane)
      for (let h = sill + 0.124; h < spring; h += 0.169)
        panel(0, 2 * radius, h, h + 0.014, 0.01, '#625c54', art.simple, pane)
    }
  }
  const rear = f.wall('z-', -9.08)
  lance(rear, 0.03, rearLancet, 0.386)
  lance(rear, 0.03, { radius: 0.191, sill: 9.758, spring: 11.095, rise: 0.286, divisions: 1 }, 0.182, true)
  for (const x of [-2.92, 0.03, 2.97])
    lance(rear, x, { radius: 0.266, sill: -0.084, spring: 0.755, rise: 0.363, divisions: 1 }, 0.156)
  // Short buttresses and the weathered masonry belt below the gallery.
  // Keep the projection shallow within the existing wall collision.
  rear.panel(0.03, 10.6, 201.62, 204.07, 0.051, '#afa18a')
  rear.panel(0.03, 10.62, 204.07, 205.39, 0.054, '#b9ac96', art.masonry)
  rear.panel(0.03, 10.67, 205.39, 205.59, 0.172, '#afa38d')
  for (const [x, w] of [
    [-2.86, 0.55],
    [0.03, 1.14],
  ]) {
    rear.panel(x, w + 0.31, 204.077, 205.381, 0.088, hood)
    rear.pane(x, w, 204.37, 205.225, {
      offset: 0.079,
      tint: '#222728',
      trim: '#504b42',
      columns: 2,
      frame: 0.031,
      reveal: 0.017,
      sill: false,
    })
  }
  for (const x of [-4.62, 4.71]) {
    for (const [width, lo, hi, depth] of [
      [1.052, 201.621, 205.291, 0.244],
      [0.903, 205.29, 209.184, 0.206],
      [0.788, 209.18, 211.28, 0.172],
    ]) {
      rear.panel(x, width, lo, hi, depth, '#d7c4a5', art.masonry)
      rear.panel(x, width + 0.048, hi - 0.14, hi, depth + 0.041, hood)
      f.face(
        [
          [x - width / 2, -9.078, hi + 0.193],
          [x + width / 2, -9.078, hi + 0.193],
          [x + width / 2, -9.08 - depth - 0.024, hi],
          [x - width / 2, -9.08 - depth - 0.024, hi],
        ],
        trim,
      )
    }
  }
  for (const side of [-1, 1]) {
    const wall = side < 0 ? f.wall('x-', -5.23) : f.wall('x+', 5.48)
    for (const t of chapelBays(side)) lance(wall, t, sideLancet, 0.205)
  }
}

// The short low wing on the courtyard side is open beneath its roof.
// Use the same doors as the room plan, with estimated dark frames
// and awning hardware. Roof levels follow the March survey.
function courtSide(G, art, buff, pale) {
  const { masonry, simple } = art
  const { box, wall, face, bar } = G
  const beamDark = '#4b4943'
  const { x, z, span, w, h } = courtDoor
  const outside = x
  const near = z - span / 2 - 0.103,
    far = z + span / 2 + 0.103
  box(outside, -5.22, near, far, 205.74, 209.19, buff, masonry)
  const trim = (wall, t, width, n) => {
    wall.panel(t, width + 0.251, 206.494, 206.54 + h + 0.122, 0.079, pale)
    wall.panel(t, width + 0.118, 206.51, 206.54 + h + 0.059, 0.096, beamDark)
    wall.pane(t, width - 0.049, 206.589, 206.54 + h - 0.041, {
      columns: n,
      rails: [207.556],
      offset: 0.093,
      trim: '#413e37',
      tint: '#53635d',
      frame: 0.061,
      sill: false,
    })
    wall.panel(t, width - 0.014, 206.54, 206.728, 0.185, beamDark)
    wall.panel(t, width + 0.312, 206.47, 206.539, 0.264, pale)
    for (const u of n === 1 ? [t + 0.394] : [t - 0.139, t + 0.139]) {
      wall.panel(u, 0.027, 207.275, 207.911, 0.044, C.aluminum, simple, 0.245)
      for (const y of [207.341, 207.857])
        wall.panel(u, 0.025, y, y + 0.031, 0.088, C.aluminum, simple, 0.173)
    }
  }
  trim(wall('x-', outside), z, w, 2)
  trim(wall('z-', 11.47), wingDoor, 1.092, 1)
  // A low pitched hood meets the lighter, shallower sheet awning.
  const cap = (u, r) => [u, r, 209.432 + 0.371 * (u + 6.033)]
  const edge = [cap(-6.782, near), cap(-6.782, far), cap(-5.185, far), cap(-5.185, near)]
  face(edge, '#7d7769')
  for (let i = 0; i < 4; i++) {
    const a = edge[i],
      b = edge[(i + 1) % 4]
    face([a, b, [b[0], b[1], 209.108], [a[0], a[1], 209.108]], buff, masonry)
    bar(a, b, 0.087, pale)
  }
  box(-6.789, -5.21, near, far, 209.039, 209.115, pale)
  const b = z - 1.184,
    d = z + 1.184
  const level = (u, v) => [u, v, 209.066 + 0.047 * (u + 7.224)]
  // Leave the posts, canopy and steps visible through the interior
  // glazing even when the exterior masonry is culled.
  art.flush(null, 'auditorium')
  const awning = [level(-8.556, b), level(-8.556, d), level(-6.77, d), level(-6.77, b)]
  face(awning, '#8e8878')
  for (let i = 0; i < 4; i++) bar(awning[i], awning[(i + 1) % 4], 0.109, beamDark)
  for (let i = 1; i < 8; i++) {
    const v = b + (i * (d - b)) / 8
    bar(level(-8.548, v), level(-6.77, v), 0.031, '#aca795')
  }
  for (const v of courtPosts.vs) {
    const u = courtPosts.u
    box(u - 0.048, u + 0.048, v - 0.049, v + 0.049, 206.452, 209.006, beamDark)
    box(u - 0.086, u + 0.086, v - 0.085, v + 0.085, 206.449, 206.607, pale)
    bar([u, v, 208.636], [u + 0.443, v, 208.965], 0.059, beamDark)
  }
  // The porch returns to the walk on the west. A corner pier
  // supports the roof while leaving the short side approach open.
  box(-9.184, -8.979, 9.243, 9.449, 206.312, 209.052, buff, masonry)
  box(-9.211, -8.941, 9.209, 9.481, 206.306, 206.581, pale)
  for (const [l, r, a, b, y] of wingSteps) {
    box(l, r, a, b, 205.927, 206 + y - 0.03, '#a39a89', treadFinish)
    box(l - 0.012, r, a, b, 206 + y - 0.03, 206 + y, '#c5bcb1', treadFinish)
  }
  for (let i = 1; i < 3; i++) {
    const u = -9.177 + i * 1.322
    box(u, u + 0.01, 9.362, 11.475, 206.522, 206.529, '#8a8177')
  }
  box(-9.467, -5.201, 9.155, 9.241, 208.917, 209.157, beamDark)
  for (const u of [-8.742, -7.047, -5.614])
    box(u - 0.047, u + 0.047, 9.219, 11.47, 208.839, 208.956, beamDark)
  for (const [u, v] of [
    [-7.432, z],
    [-7.475, 10.344],
  ]) {
    box(u - 0.184, u + 0.184, v - 0.089, v + 0.089, 208.845, 208.958, beamDark)
    box(u - 0.164, u + 0.164, v - 0.074, v + 0.074, 208.834, 208.852, '#fff4db')
  }
  art.flush()
}

export function selig(art) {
  const F = frame(art, seligAxis),
    G = frame(art, chapelAxis)
  const { masonry, simple, flush } = art
  const buff = '#e6d6b6',
    pale = '#f0e7d2',
    dark = '#453d32'
  F.box(-16.96, 16.96, -4.9, 5.01, 201.93, 216.09, buff, masonry)
  F.box(-17.08, 17.08, -5.02, 5.11, 215.75, 216.11, '#a59880')
  F.box(-17.02, 17.02, -4.97, 5.09, 206.25, 206.68, '#d3c0a0')
  F.box(-2.48, 0.59, -1.27, 5.21, 215.88, 219.91, buff, masonry)
  F.part(-0.72, 3.1, 220.41, 1.09, 0.86, 0.93, '#9c9c92')
  rearElevation(F, art, pale, dark)
  westOpenings(F, art)
  {
    const side = F.wall('z+', 5.01)
    for (const y of [209.53, 212.65]) side.panel(0, 34.06, y, y + 0.12, 0.087, pale)
    // Only the east end has stacked glazing. The two wide panes
    // correspond to different intermediate landings on the stairs.
    side.panel(landingGlass, 2.19, 207.99, 215.44, 0.09, pale)
    for (const [base, head, rail] of [
      [208.23, 210.416, 210.02],
      [211.68, 215.1, 214.19],
    ]) {
      side.pane(landingGlass, 1.576, base, head, {
        offset: 0.101,
        columns: 2,
        rails: [rail],
        tint: '#374547',
        trim: C.graphite,
        frame: 0.049,
      })
    }
    for (const y of [208.126, 211.576]) side.panel(landingGlass, 1.776, y, y + 0.128, 0.261, C.cap)
    for (const level of [1, 2, 3]) {
      for (const [index, x] of seligBays[level].entries()) {
        const { width, base, head, rail } = lawnWindow(level, x)
        side.pane(x, width, base, head, {
          rails: [rail],
          trim: dark,
          tint: ['#393b36', '#545850', '#374042', '#48483f'][(index + level) % 4],
          frame: 0.055,
          reveal: 0.051,
        })
      }
    }
    for (const t of [-12.478, -5.903, 0.931, 8.122, 13.105])
      side.panel(t, 0.112, 206.58, 215.79, 0.15, '#746959')
    const hip = F.wall('x+', 16.96)
    // The partial basement opens onto the low ground at the east end.
    // The end wall and elevation agree with the Union level. The door
    // leaf and the size of the glazing are interpretations.
    hip.panel(-3.72, 1.32, 203.515, 205.832, 0.106, '#cbbda8', simple)
    hip.panel(-3.72, 1.191, 203.538, 205.76, 0.067, dark, simple, 0.097)
    hip.pane(-3.72, 1.087, 203.826, 205.665, {
      frame: 0.076,
      trim: '#484039',
      offset: 0.164,
      reveal: 0.05,
      tint: '#435053',
      rails: [204.557],
      sill: false,
    })
    hip.panel(-3.72, 1.122, 203.526, 203.762, 0.036, '#696356', simple, 0.17)
    hip.panel(-4.105, 0.033, 204.368, 204.761, 0.056, '#dfdedb', simple, 0.298)
    for (const y of [204.382, 204.733])
      hip.panel(-4.105, 0.042, y, y + 0.024, 0.112, '#898b81', simple, 0.223)
    F.box(16.96, 17.259, -4.387, -3.062, 203.403, 203.569, '#c6bca9', treadFinish)
    for (const t of [-3.09, 0, 3.09])
      for (const y of [207.06, 210.34, 213.42]) {
        hip.pane(t, 1.24, y, y + 1.6, { rails: [y + 1.16], trim: dark, tint: '#485151' })
      }
  }
  const front = F.wall('z+', 5.01)
  // The 2024 view across the clock tower resolves lettering between
  // the two lower rows. Exact type and spacing are approximations.
  front.letters(4.98, 7.699, 209.986, 0.807, 'HELEN SELIG HALL', '#9d8b72', 0.078)
  front.letters(4.95, 7.699, 210.013, 0.807, 'HELEN SELIG HALL', '#544d42', 0.105)
  front.panel(3.39, 0.983, 207.97, 208.536, 0.092, '#736956')
  for (let k = 0; k < 7; k++)
    front.panel(3.39, 0.94, 207.993 + k * 0.072, 208.024 + k * 0.072, 0.122, '#ac9d80')
  // The two shallow canopies follow separate planes. The eastern one
  // sits about 1.15 m lower over a recessed landing on the chapel side.
  for (const [u, z, y, a, b, h] of [
    [-15.12, 7.148, 206.53, -16.91, -13.17, 209.04],
    [15.79, 7.118, 205.407, 14.004, 17.36, 207.84],
  ]) {
    front.door(u, 1.92, y, 2.235, 0.134, '#48443f')
    front.panel(u, 2.12, y + 2.223, y + 2.32, 0.113, '#5f5749')
    F.box(a, b, z - 0.087, z + 0.056, h - 0.144, h + 0.015, '#4b504f')
    for (const t of [a + 0.112, b - 0.112]) {
      F.bar([t, 5.16, h - 0.47], [t, z - 0.354, h - 0.092], 0.055, '#403f39')
      F.bar([t, 5.04, h + 0.03], [t, z, h - 0.093], 0.074, '#414649')
    }
  }
  // Keep both exterior stairs visible from inside, including through
  // the conference room window when the Selig facade is hidden.
  flush(null, 'selig-hall')
  westStair(F)
  // Cap the narrow cut in the half-metre terrain mesh at the masonry.
  // Its grid is rotated relative to these walls.
  for (const [a, b, from, to, base, y] of seligReturns)
    F.box(a, b, from, to, 206 + base, 206 + y, '#c5bfb6', treadFinish)
  for (const [from, to, y] of seligSteps) {
    F.box(14.285, 17.265, from, to, 205.025, 206 + y - 0.036, '#aa9b88', treadFinish)
    F.box(14.285, 17.265, from - 0.016, to, 206 + y - 0.036, 206 + y, '#c6bfb3', treadFinish)
  }
  for (const u of [14.077, 17.281]) {
    F.box(u - 0.052, u + 0.052, 4.991, 7.125, 206.423, 206.552, buff, masonry)
    F.box(u - 0.049, u + 0.049, 6.916, 7.048, 206.552, 207.763, '#46474a')
  }
  F.box(16.92, 17.353, 4.56, 5.136, 204.94, 206.55, buff, masonry)
  for (const t of [14.304, 17.227]) {
    F.box(t - 0.118, t + 0.118, 4.96, 9.18, 204.94, 206.49, buff, masonry)
    F.box(t - 0.14, t + 0.14, 4.98, 9.218, 206.49, 206.555, '#dfd1b4')
    F.bar([t, 5.22, 207.34], [t, 9.08, 207.34], 0.057, '#454c4d', 'cyl')
    for (const v of [5.26, 6.99, 9.032]) F.bar([t, v, 206.54], [t, v, 207.34], 0.052, '#454c4d', 'cyl')
  }
  flush()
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
  flush(null, 'selig-hall')
  const { box, bar, wall, face } = G
  box(-5.23, 5.48, -9.08, 11.48, 201.59, 213.49, buff, masonry)
  box(-9.19, 9.24, 11.47, 16.59, 201.29, 209.72, buff, masonry)
  courtSide(G, art, buff, pale)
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
    // The cross is above the far gable. The nearer ridge ends in a
    // short stone block in the November 2024 panorama and in the scan.
    if (v < 0) {
      box(-0.213, 0.275, -9.214, -8.796, 221.02, 221.438, pale)
      box(-0.065, 0.127, -9.117, -8.912, 221.328, 222.553, pale)
      box(-0.45, 0.51, -9.127, -8.903, 222.17, 222.344, pale)
    } else box(-0.157, 0.221, 11.225, 11.921, 221.005, 221.391, pale)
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
  rose.panel(0.07, 2.565, 211.903, 214.468, 0.069, '#b5a588', simple, 0.094, 'disk')
  rose.panel(0.07, 2.497, 211.937, 214.434, 0.07, '#d5c3a5', simple, 0.137, 'disk')
  rose.panel(0.07, 1.985, 212.193, 214.178, 0.06, '#252a2a', simple, 0.192, 'disk')
  rose.panel(0.07, 1.857, 212.257, 214.114, 0.069, '#293735', simple, 0.224, 'disk')
  for (let k = 0; k < 24; k++) {
    const angle = (k * Math.PI) / 12
    const at = (r) => [0.07 + Math.cos(angle) * r, 15.573, 213.186 + Math.sin(angle) * r]
    bar(at(1.023), at(1.237), 0.012, '#b19d7e')
  }
  // A later school photograph shows the restored patterned window.
  // Approximate the radial lead and shield with our own geometry.
  const glassPoint = (x, y, d = 0.304) => [0.07 + x, 15.39 + d, 213.186 + y]
  const ring = (t, r, d) => glassPoint(Math.cos(t) * r, Math.sin(t) * r, d)
  for (let k = 0; k < 24; k++) {
    const a = (k * Math.PI) / 12,
      b = a + Math.PI / 12
    const inner = (r) => [ring(a, r), ring(b, r)]
    const pane = (t) => ['#212f39', '#304548', '#314343', '#23343e'][t % 4]
    face(
      [ring(a, 0.887, 0.281), ring(b, 0.887, 0.281), ring(b, 0.681, 0.281), ring(a, 0.681, 0.281)],
      pane(k),
    )
    face(
      [glassPoint(0, 0, 0.286), ring(a, 0.646, 0.286), ring(b, 0.646, 0.286)],
      k === 0 || k === 11 || k === 12 || k === 23 ? '#665332' : '#303c39',
    )
    bar(...inner(0.668), 0.032, '#9b9b8d')
    bar(...inner(0.909), 0.043, '#1d2628')
    if (k % 2 === 0) bar(ring(a, 0.655), ring(a, 0.91), 0.033, '#777873')
  }
  for (const sign of [-1, 1]) {
    const rim = [
      [0, 0.511],
      [0.18, 0.374],
      [0.416, 0.339],
      [0.374, 0.012],
      [0.327, -0.137],
      [0.203, -0.316],
      [0, -0.47],
    ]
    const at = ([u, v]) => glassPoint(sign * u, v, 0.334)
    for (let i = 1; i < rim.length; i++) bar(at(rim[i - 1]), at(rim[i]), 0.06, '#c1bfa7')
    bar(at([0, 0.02]), at([0.284, -0.211]), 0.043, '#c1bfa7')
    bar(at([0.387, 0]), at([0.9, 0]), 0.034, '#888878')
    for (const y of [-1, 1]) bar(at([0.291, 0.235 * y]), at([0.487, 0.426 * y]), 0.022, '#848377')
  }
  bar(glassPoint(0, 0.51, 0.334), glassPoint(0, 0.02, 0.334), 0.044, '#c7c5b2')
  for (const s of [-1, 1]) {
    const side = wall(s > 0 ? 'x+' : 'x-', s > 0 ? 5.48 : -5.23)
    for (const { v, upper, depth, base, width } of chapelPiers.filter((pier) => pier.s === s)) {
      // The first west pier meets the top of the link. Project the
      // remaining masonry from the sloping ground below the windows.
      if (!upper) {
        side.panel(v, width, base, 208.111, depth + 0.053, '#c9b899', masonry)
        side.panel(v, 0.561, 208.058, 208.17, depth + 0.09, pale)
      }
      const foot = upper ? 212.47 : 208.163
      side.panel(v, 0.454, foot, 213.235, depth, '#cdbb9e', masonry)
      side.panel(v, 0.492, 213.179, 213.366, depth + 0.04, pale)
    }
    side.panel(0.97, 20.67, 213.18, 213.48, 0.31, '#b1a186')
  }
  chapelWindows(G, art)
  const lobby = wall('z+', 16.59)
  lobby.panel(0, 18.47, 205.63, 206.214, 0.142, '#d6d0c1')
  lobby.panel(0, 18.53, 209.51, 209.717, 0.217, '#574d41')
  // Two pairs in the 2021 exterior and the school drawing. The
  // outermost pane is occluded in the more recent lawn panorama.
  for (const t of wingLights) {
    lobby.panel(t, 1.639, 207.383, 209.032, 0.137, pale)
    for (const d of [-1, 1])
      for (const y of [207.524, 208.15, 208.777])
        lobby.panel(t + d * 0.806, 0.318, y, y + 0.251, 0.152, '#e6d6bf')
    lobby.pane(t, 1.224, 207.453, 208.895, {
      trim: '#403a37',
      tint: '#485047',
      columns: 1,
      rows: 1,
      offset: 0.12,
      frame: 0.042,
    })
  }
  const returnWall = wall('z-', 11.47)
  returnWall.panel(dressingLight, 1.639, 207.383, 209.032, 0.137, pale)
  returnWall.pane(dressingLight, 1.224, 207.453, 208.895, {
    trim: '#403a37',
    tint: '#485047',
    offset: 0.12,
    frame: 0.042,
  })
  for (const t of [-8.893, 8.97]) lobby.panel(t, 0.109, 206.196, 209.674, 0.194, '#473e35')
  for (const [a, b, y, width] of chapelFlight) {
    box(-0.21 - width, -0.21 + width, a, b, 205.74, 206 + y - 0.028, '#b4a993', treadFinish)
    box(-0.21 - width, -0.21 + width, a, b + 0.016, 206 + y - 0.028, 206 + y, '#c6bfb3', treadFinish)
  }
  drawCut(art, loadingEdge, { wall: '#ab9e87', cap: '#d3cabb', edge: '#887868', material: treadFinish })
  drawCut(art, stairBank, { wall: '#aca18d', cap: '#d3cabb', edge: '#887868', material: treadFinish })
  drawServiceWalk(G, treadFinish, yardFlight)
  const { left, right } = yardFlight
  for (const [a, b, level] of yardTreads) {
    box(a, b, left, right, 203.201, 206 + level - 0.037, '#aea18b', treadFinish)
    box(a, b + 0.012, left, right, 206 + level - 0.038, 206 + level, '#c6bfb3', treadFinish)
  }
  box(10.868, 12.481, 16.581, 19.314, 206.273, 206.458, '#979083')
  box(10.869, 12.482, 16.579, 19.314, 206.458, 206.506, '#b1b1a5')
  box(12.401, 12.496, 16.579, 19.314, 206.495, 206.599, '#c5bcaa')
  for (const v of [16.59, 17.94, 19.29]) {
    box(10.961, 12.411, v, v + 0.013, 206.505, 206.511, '#7e786e')
  }
  for (const v of [16.79, 19.055]) bar([11.027, v, 204.758], [12.364, v, 206.308], 0.132, '#686962')
  for (const [a, b, y0, y1] of sideSteps) {
    const l = stairLeft,
      r = stairRight
    const A = [l, a, 206 + y0],
      B = [r, a, 206 + y0],
      C = [r, b, 206 + y1],
      D = [l, b, 206 + y1]
    face([A, B, C, D], '#c6bfb3', treadFinish)
    face([D, C, [r, b, 205.581], [l, b, 205.581]], '#b1a592', treadFinish)
    for (const [p, q] of [
      [A, D],
      [B, C],
    ])
      face([p, q, [q[0], b, 205.581], [p[0], a, 205.581]], '#b2ac9b', treadFinish)
    bar(D, C, 0.023, '#e1d8c8')
  }
  // Full-height glazing, dark side trim and an open landing after the
  // preservation work. The dark ribs run out from the lobby wall.
  lobby.panel(-0.21, 1.31, 206.46, 208.84, 0.11, '#514339')
  lobby.panel(-0.252, 1.116, 206.52, 208.765, 0.116, '#3c382d')
  lobby.pane(-0.279, 0.934, 206.65, 208.683, {
    trim: '#383630',
    tint: '#696962',
    frame: 0.067,
    offset: 0.123,
    sill: false,
  })
  lobby.panel(-0.279, 1.012, 206.79, 206.812, 0.218, '#85857d')
  lobby.panel(0.187, 0.049, 207.19, 207.536, 0.258, C.aluminum)
  lobby.panel(0.664, 0.117, 207.55, 207.66, 0.044, dark)
  lobby.panel(-0.21, 1.376, 206.452, 206.54, 0.267, C.limestone)
  for (let i = 0; i <= 7; i++) {
    const x = -1.223 + i * 0.356
    const upper = (v) => 209.236 + 0.013 * x - 0.047 * (v - 17.66) + 0.037
    bar([x, 16.614, upper(16.614)], [x, 18.426, upper(18.426)], 0.076, '#4a4941')
  }
  for (const x of chapelCanopy.posts) {
    for (const v of [18.094, 18.316]) {
      box(x - 0.036, x + 0.036, v - 0.036, v + 0.036, 206.44, 209.036, '#34362f')
      box(x - 0.047, x + 0.047, v - 0.047, v + 0.047, 206.459, 206.531, dark)
    }
    box(x - 0.064, x + 0.064, 16.57, 18.382, 208.978, 209.14, dark)
  }
  flush(null, 'auditorium')
}

// The Cedar side steps down along the hill. The center window stack
// stands proud of the wall and has its own low porch under the eave.
// Window spacing is an interpretation of the oblique street view.
function rearElevation({ wall, box, part, bar }, art, pale, dark) {
  const rear = wall('z-', -4.9)
  for (const s of [-1, 1]) {
    for (const t of [4.134, 7.486, 10.81, 14.19]) {
      for (const y of [207.047, 210.275, 213.407]) {
        rear.pane(s * t, 1.208, y, y + 1.592, {
          rails: [y + 1.086],
          trim: dark,
          tint: y > 212 ? '#405153' : '#404341',
          frame: 0.053,
          reveal: 0.056,
        })
      }
    }
    const outlet = s > 0 ? 203.886 : 206.348
    rear.panel(s * 16.718, 0.119, outlet, 215.85, 0.136, '#625743')
    bar([s * 16.718, -4.966, outlet + 0.071], [s * 16.718, -5.246, outlet - 0.127], 0.119, '#625743')
    box(
      s * 16.718 - 0.168,
      s * 16.718 + 0.168,
      -5.63,
      -5.021,
      outlet - 0.562,
      outlet - 0.177,
      '#b9b1a4',
      treadFinish,
    )
    bar([s * 16.718, -4.966, 215.713], [s * 16.718, -5.306, 216.052], 0.133, '#766854')
  }
  box(-1.743, 1.741, -6.191, -4.87, 204.254, 217.094, pale, art.masonry)
  box(-1.829, 1.821, -6.394, -4.876, 216.688, 217.016, '#c8bda7')
  box(-1.819, 1.808, -6.375, -4.888, 216.584, 216.702, '#ece3cf')
  const panel = wall('z-', -6.191)
  for (const s of [-1, 1]) {
    panel.panel(s * 1.525, 0.317, 205.114, 216.662, 0.112, '#d3c9b0')
    panel.panel(s * 1.519, 0.439, 216.29, 216.533, 0.161, pale)
    panel.panel(s * 1.523, 0.441, 207.508, 207.727, 0.157, '#ece3d5')
  }
  for (const [i, y] of [208.426, 211.543, 214.604].entries()) {
    const high = y + 1.491
    panel.panel(0, 1.836, y - 0.152, high + 0.143, 0.056, '#b5ad9c')
    panel.pane(0, 1.525, y, high, {
      offset: 0.06,
      trim: '#393c38',
      tint: i === 1 ? '#404746' : '#364043',
      columns: 2,
      rails: [y + 1.086],
      frame: 0.059,
    })
    panel.panel(0, 1.902, high + 0.098, high + 0.201, 0.184, pale)
  }
  // Four isolated returns above the shallow bay agree with the
  // masonry cross visible from the Cedar Street side of the hall.
  part(0.007, -6.035, 217.919, 0.22, 0.23, 1.586, '#e7e1d4')
  part(0.007, -6.035, 218.282, 0.921, 0.235, 0.189, '#e8e1d5')
  part(0.007, -6.022, 217.242, 0.448, 0.438, 0.234, '#b2a58d')
  panel.door(0.005, 1.795, 205.072, 2.206, 0.028, '#433f36')
  panel.panel(0.005, 2.17, 205.019, 205.093, 0.309, '#d1c2a9')
  for (const u of [-1.452, 1.451]) {
    part(u, -7.949, 206.18, 0.118, 0.133, 2.431, '#474940')
    part(u, -7.949, 205.167, 0.22, 0.224, 0.329, '#beb39f')
    bar([u, -7.94, 206.877], [u, -7.424, 207.403], 0.058, '#4c4d42')
  }
  part(0, -8.099, 207.391, 3.267, 0.135, 0.145, '#655d4d')
  box(1.631, 3.086, -8.347, -5.124, 204.509, 206.455, '#aea896', art.masonry)
  box(1.593, 3.121, -8.362, -5.087, 206.454, 206.562, '#cbc3af')
}

// Keep the west doors closed. Only the exterior stair is walkable.
function westOpenings({ wall }, art) {
  const west = wall('x-', -16.96)
  for (const i of [0, 2, 4]) {
    const y = westModel.levels[i]
    west.panel(-0.012, 1.391, y, y + 2.29, 0.104, '#67665d')
    west.pane(-0.01, 1.162, y + 0.046, y + 2.18, {
      offset: 0.11,
      frame: 0.064,
      trim: '#302e29',
      tint: '#303e41',
      rails: [y + 0.759],
      sill: false,
    })
    west.panel(-0.01, 1.13, y + 0.04, y + 0.243, 0.043, '#747673', art.simple, 0.149)
    for (const h of [0.846, 1.176])
      west.panel(0.428, 0.035, y + h - 0.018, y + h + 0.018, 0.099, '#868c85', art.simple, 0.145)
    west.rod(0.428, y + 0.818, 0.428, y + 1.204, 0.247, 0.034, '#bdc2bc', 'cyl')
    west.panel(-0.012, 1.517, y + 2.262, y + 2.364, 0.198, '#d1c8b2')
  }
  for (const y of [207.067, 210.283, 213.408])
    west.pane(-3.164, 1.178, y, y + 1.578, { rails: [y + 1.139], tint: '#3d4545', trim: '#4d493e' })
}
function westStair({ box, bar, part, grade }) {
  const steel = '#292e2d',
    tread = '#81847f'
  const { inside, outside, end, near, far, levels, flights } = westModel
  function rail(p, q) {
    const up = (pt, y) => [pt[0], pt[1], pt[2] + y]
    const n = Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / 0.151)
    for (const y of [0.163, 1.059]) bar(up(p, y), up(q, y), 0.046, steel)
    for (let j = 0; j <= n; j++) {
      const a = p.map((c, k) => c + ((q[k] - c) * j) / n)
      const post = j === 0 || j === n || j === Math.floor(n / 2)
      bar(up(a, post ? -0.081 : 0.163), up(a, 1.056), post ? 0.045 : 0.019, steel)
    }
    bar(up(p, -0.094), up(q, -0.094), 0.161, '#353b38')
  }
  for (const z of [near, far]) {
    for (const [x, top] of [
      [end, levels[3]],
      [outside, levels[3]],
      [inside, levels[4]],
    ]) {
      const base = grade(x, z) + 0.079
      part(x, z, base - 0.128, 0.346, 0.351, 0.239, '#998b74', treadFinish)
      bar([x, z, base], [x, z, top], 0.126, steel)
      part(x, z, base, 0.231, 0.241, 0.032, '#464840')
      for (const dx of [-0.09, 0.09])
        for (const dz of [-0.09, 0.09]) part(x + dx, z + dz, base + 0.021, 0.023, 0.023, 0.017, '#777268')
    }
    for (const y of [levels[1], levels[3]]) {
      bar([end, z, y - 0.818], [end + 0.609, z, y - 0.151], 0.076, steel)
      bar([outside, z, y - 0.818], [outside - 0.614, z, y - 0.151], 0.076, steel)
    }
  }
  for (const i of [0, 2, 4]) {
    const y = levels[i]
    box(inside, -16.934, near, far, y - (i === 0 ? 0.262 : 0.137), y, tread, treadFinish)
    for (const z of [near, far]) if (i || z === near) rail([inside, z, y], [-17.033, z, y])
    if (i === 4) rail([inside, -0.012, y], [inside, far, y])
    if (i === 0) rail([inside, near, y], [inside, -0.012, y])
  }
  for (const h of [levels[1], levels[3]]) {
    box(end, outside, near, far, h - 0.154, h, tread, treadFinish)
    rail([end, near, h], [end, far, h])
    for (const z of [near, far]) rail([end, z, h], [outside, z, h])
  }
  for (const f of flights) {
    const { a, b, steps, direction } = f
    const start = levels[f.outer],
      finish = levels[f.wall]
    for (const z of [a, b]) {
      rail([outside, z, start], [inside, z, finish])
      bar([outside, z, start - 0.216], [inside, z, finish - 0.216], 0.142, '#3a3d3a')
      const grip = z + (z === a ? 0.077 : -0.077)
      bar([outside, grip, start + 0.978], [inside, grip, finish + 0.978], 0.04, '#545853', 'cyl')
      for (const [x, y] of [
        [outside, start],
        [(inside + outside) * 0.5, (start + finish) * 0.5],
        [inside, finish],
      ])
        bar([x, z, y + 0.978], [x, grip, y + 0.978], 0.033, steel, 'cyl')
    }
    for (const { left, right, y, lip } of steps) {
      box(left, right, a, b, y - 0.071, y, tread, treadFinish)
      if (y === levels[f.i]) continue
      // Rolled edge and a narrow grip strip on the uphill side.
      part(lip + direction * 0.009, (a + b) / 2, y - 0.034, 0.028, b - a, 0.073, '#acaeaa')
      part(lip + direction * 0.052, (a + b) / 2, y + 0.0015, 0.044, b - a - 0.139, 0.004, '#474945')
    }
  }
}
