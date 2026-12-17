import { frame } from './construction.js'
import { pineAxis, pinePiers as piers } from './layout.js'

// The 2015 oblique view in the feasibility study shows a plain end wall,
// five structural bays and the change from ribbons to pairs of windows.
// Four horizontal clusters in the 2025 scan are about 3.24 m apart.
// Interior planes, individual lights and lower infill are estimates.
const levels = [
  [207.306, 208.98],
  [210.527, 212.187],
  [213.774, 215.417],
  [217.016, 218.715],
]
export function pineExterior(art) {
  const { box, wall, part } = frame(art, pineAxis)
  const { masonry } = art
  const buff = '#d7c19c',
    trim = '#423e3a',
    cap = '#b59e7d',
    graphite = '#292e33'
  box(-15.12, 21.97, -8.813, 6.346, 195.84, 219.682, buff, masonry)
  box(-18.6, -15.109, -1.43, 7.51, 196.09, 219.638, buff, masonry)
  box(-21.76, -17.99, -0.19, 7.56, 196.26, 222.293, buff, masonry)
  box(21.93, 31.41, -2.04, 1.76, 195.812, 219.685, buff, masonry)
  // The narrow outer sides are solid, with masonry returns along the
  // two long elevations. Floors behind glass are never navigable.
  for (const u of [-14.868, 21.698]) box(u - 0.28, u + 0.28, -9.532, 7.957, 196.029, 219.683, buff, masonry)

  function upperSide(dir, k) {
    const edge = wall(dir, k)
    const bottom = 205.661
    let base = bottom
    const width = 37.01,
      mid = 3.47
    for (const [j, [sill, head]] of levels.entries()) {
      edge.panel(mid, width, base, sill, 0.682, buff, masonry)
      edge.panel(mid, width, base - 0.049, base + 0.146, 0.829, cap)
      edge.panel(mid, width, sill - 0.134, sill + 0.014, 0.726, '#e0cbae')
      // Shallow separate reveals where daylight reaches the deep sills.
      for (let i = 0; i < 5; i++) {
        const a = piers[i],
          b = piers[i + 1],
          center = (a + b) / 2
        const split = j === 1 || j === 2
        edge.panel(a, 0.561, sill - 0.009, head + 0.003, 0.681, buff, masonry)
        if (i === 4) edge.panel(b, 0.559, sill - 0.009, head + 0.003, 0.677, buff, masonry)
        if (split) edge.panel(center, 2.321, sill - 0.025, head + 0.012, 0.681, buff, masonry)
        for (const s of split ? [-1, 1] : [0]) {
          const t = center + s * 2.253
          const w = split ? 2.267 : 6.755
          edge.pane(t, w, sill + 0.021, head - 0.026, {
            columns: split ? 2 : 6,
            tint: '#28272d',
            trim,
            frame: 0.049,
            reveal: 0.052,
            sill: false,
          })
          edge.panel(t, w + 0.02, sill + 0.384, sill + 0.412, 0.096, '#45403b')
        }
      }
      base = head
    }
    edge.panel(mid, width, base - 0.037, 219.687, 0.691, buff, masonry)
    edge.panel(mid, width, base - 0.119, base + 0.063, 0.841, cap)
  }
  box(-15.118, 21.972, -8.832, 7.294, 205.553, 219.721, buff, masonry)
  upperSide('z+', 7.29)
  upperSide('z-', -8.833)
  box(-15.068, 21.919, -9.486, -8.796, 196.11, 205.604, buff, masonry)
  const back = wall('z-', -9.48)
  for (let i = 0; i < 5; i++) {
    const m = (piers[i] + piers[i + 1]) * 0.5
    back.pane(m, 6.087, 203.047, 205.203, { columns: 5, tint: '#353735', trim, sill: false })
    back.panel(m, 6.427, 202.944, 203.057, 0.179, cap)
  }
  const base = wall('z+', 6.341)
  for (const t of piers) base.panel(t, 0.739, 196.011, 205.715, 1.613, buff, masonry)
  for (let i = 0; i < 5; i++) {
    const m = (piers[i] + piers[i + 1]) * 0.5
    const L = i === 4 ? 6.342 : 6.55
    if (i === 2 || i === 4) {
      base.pane(m, L, i === 2 ? 198.941 : 198.586, 202.88, {
        columns: 5,
        rails: [201.692],
        trim,
        tint: graphite,
        sill: false,
        offset: 0.107,
      })
      base.panel(m, L + 0.061, 198.113, i === 2 ? 198.945 : 198.598, 0.263, cap, masonry)
    } else {
      base.panel(m, L + 0.16, 196.847, 202.887, 0.184, '#bcaa86', masonry)
      base.panel(m, L + 0.09, 202.553, 202.995, 1.118, '#cfbc9f', masonry)
    }
    base.pane(m, 6.59, 203.098, 205.551, {
      columns: 6,
      rails: [204.825],
      trim,
      frame: 0.055,
      tint: '#1d272e',
      offset: 0.59,
      sill: false,
    })
    base.panel(m, 6.645, 202.849, 203.1, 1.147, cap)
  }
  box(-15.055, 21.976, 6.239, 8.021, 205.393, 205.652, '#c0ae91')
  for (const v of [1.706, 5.959]) {
    const stair = wall('x-', -21.76)
    for (let j = 0; j < 6; j++) stair.panel(v, 1.052, 206.132 + j * 0.121, 206.227 + j * 0.121, 0.042, trim)
  }
  // A narrow glazed link spans the setback before the older wing.
  const connection = wall('z+', 1.753)
  connection.pane(26.864, 8.811, 199.507, 218.94, {
    columns: 8,
    trim,
    tint: '#33353a',
    frame: 0.052,
    rails: [203, 205.684, 209.021, 212.261, 215.507],
    sill: false,
  })
  for (const [y, h] of [
    [199.413, 0.239],
    [205.587, 0.294],
    [218.908, 0.748],
  ])
    connection.panel(26.84, 9.54, y, y + h, 0.221, '#b9b09d')
  for (const m of [22.46, 31.279]) connection.panel(m, 0.436, 196.193, 219.614, 0.197, buff, masonry)
  // The small round cap near the west half of the roof is also visible
  // in the school's overhead view.
  part(0.356, -5.349, 220.023, 1.221, 1.167, 0.632, '#ada79b', art.simple, 0, 'cyl')
  part(0.356, -5.349, 220.442, 0.82, 0.823, 0.348, '#74726a', art.simple, 0, 'cyl')
  part(0.356, -5.349, 220.704, 1.009, 1.023, 0.201, '#c9c5b8', art.simple, 0, 'cyl')
}
