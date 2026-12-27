import { legacyPlant, agedRear } from './service-roof.js'
import { cedarExterior } from './cedar.js'
import { pineExterior } from './pine.js'
import { legacyAxis, chapelAxis, blocks, porchColumns } from './layout.js'
import { frame, range } from './construction.js'
import { PI, random } from './campus.js'

// Former hospital complex in its survey-era massing. Together the blocks
// explain the tight lawn edge, the downhill drive and the raised connector.
// The exterior patterns are an interpretation of public historical views.
export function legacy(art) {
  const { masonry, simple, glass, flush } = art
  const old = frame(art, legacyAxis)
  const cream = '#c9bca1',
    sand = '#c2a881',
    stone = '#d1c5aa',
    dark = '#453e37',
    chalk = '#d0c5b0'
  const rnd = random(1927)
  const tint = () => ['#4a4446', '#4a4750', '#2b3132', '#42454a', '#383639'][Math.floor(5 * rnd())]
  function shell(name, shade, y = -0.12) {
    const b = blocks[name]
    const h = b.h + y
    art.shape('box', b.x, b.y + h * 0.5 - 1.5, b.z, b.w, h + 3, b.d, shade, b.a, masonry)
  }
  pineExterior(art)
  flush(null, 'pine-wing')

  cedarExterior(art)
  flush(null, 'cedar-wing')

  for (const name of [
    'hospitalNorth',
    'hospitalNorthBay',
    'hospital',
    'hospitalFacade',
    'hospitalSouthBay',
    'hospitalSouth',
    'hospitalEnd',
    'rear',
    'hospitalLink',
    'entry',
    'service',
  ])
    shell(name, cream, name === 'hospitalLink' ? -1.45 : -0.16)
  // Low roof tucked behind the offset of the Pine Wing link.
  // Horizontal returns at 199.4 m terminate at a higher L-shaped lip.
  // No opening or use can be established from the scan.
  old.box(-12.938, -6.859, 37.194, 45.684, 194.853, 199.405, sand, masonry)
  old.box(-12.945, -12.482, 37.183, 45.689, 199.36, 200.207, cream, masonry)
  old.box(-12.492, -6.896, 45.22, 45.689, 199.363, 200.185, cream, masonry)
  // Stepped utility block between the two wings, with a separate stack
  // visible behind the former chapel in the school's October 2025 view.
  for (const [a, b, c, d, y0, y1] of [
    [-24.91, -11.67, -7.84, 6.52, 216.16, 217.933],
    [-13.782, -7.686, -15.998, -8.664, 216.23, 224.042],
    [-11.68, -6.41, -8.28, 2.1, 215.98, 220.58],
    [-7.43, -1.08, -7.32, -1.82, 218.12, 224.021],
    [-11.68, -5.64, 2.09, 6.55, 216.17, 223.57],
    [-11.04, -8.46, -2.23, 1.73, 220.39, 223.09],
    [-1.27, 1.3, -43.03, -35.21, 219.54, 222.22],
    [-30.79, -27.73, 6.51, 33.7, 209.73, 212.73],
    [-33.95, -25.1, 4.59, 6.03, 213.14, 215.14],
    [-6.41, 1.83, 15.71, 19.33, 220.22, 224.62],
  ])
    old.box(a, b, c, d, y0, y1, sand, masonry)
  legacyPlant(art, old)
  const chimney = frame(art, chapelAxis)
  chimney.box(15.81, 18.07, -10.69, -8.59, 209.1, 224.96, '#d0b58e', masonry)
  chimney.part(16.93, -9.64, 225.008, 2.38, 2.227, 0.161, '#524337')
  chimney.part(16.93, -9.64, 225.346, 1.097, 1.097, 0.582, '#343436', simple, 0, 'cyl')
  chimney.part(16.93, -9.64, 225.645, 1.644, 1.644, 0.085, '#393938', simple, 0, 'cyl')
  chimney.part(16.93, -9.64, 225.843, 1.639, 1.639, 0.349, '#a8aeac', simple, 0, 'cone')
  for (const [wall, t] of [
    [chimney.wall('x-', 15.81), -9.64],
    [chimney.wall('z+', -8.59), 16.93],
  ]) {
    wall.rod(t, 222.74, t, 224.966, 0.035, 0.039, '#514939')
    wall.panel(t, 0.091, 222.65, 222.87, 0.092, '#514939')
  }
  // The street facade steps at both flanking bays. The laser sections
  // locate those changes of depth and the three crowns above the entrance.
  // Window groups and trim are interpreted from historical street photos.
  function frontage(u, a, b, n, mainEntry = false) {
    const main = old.wall('x+', u)
    const spacing = (b - a) / n
    range(a, b, n, (t, i) => {
      const tower = mainEntry && i !== 1
      const flanking = u === 6.35 || u === 6.36
      const top = tower ? 223.1 : mainEntry ? 221.82 : flanking ? 221.77 : 221.05
      const sides = spacing * 0.5 - 0.19
      main.panel(t, spacing - 0.04, 219.19, top - 0.19, 0.18, cream, masonry)
      for (const d of [-1, 1]) {
        const x = t + d * sides
        main.panel(x, 0.35, 194.9, top, 0.26, cream, masonry)
        main.panel(x, 0.45, top - 0.15, top + 0.04, 0.33, chalk)
        main.panel(x, 0.48, 214.18, 214.31, 0.34, chalk)
        main.panel(t + d * 0.94, 0.16, 195.2, top - 0.17, 0.085, stone, masonry)
        if (tower) {
          main.panel(x - d * 0.18, 0.78, 219.31, 223.53, 0.35, cream, masonry)
          main.panel(x - d * 0.18, 0.88, 223.47, 223.66, 0.44, chalk)
        }
      }
      if (tower) {
        main.panel(t, 0.23, 221.11, 222.45, 0.368, '#e4ddcb')
        main.panel(t, 1.01, 221.87, 222.08, 0.368, '#e4ddcb')
      }
      for (let j = 0; j < 7; j++) {
        const y = 198.03 + j * 3.217
        if (!j && mainEntry) continue
        main.pane(t, 1.82, y, y + 1.69, {
          columns: 2,
          rails: [y + 0.94],
          tint: tint(),
          trim: dark,
          frame: 0.057,
          sill: false,
        })
        main.panel(t, 1.98, y - 0.12, y - 0.02, 0.182, chalk)
        main.panel(t, 0.61, y - 0.58, y - 0.43, 0.045, '#e8e2d2')
        for (const side of [-1, 1]) {
          const x = t + side * spacing * 0.326
          main.panel(x, 0.64, y + 0.15, y + 1.57, 0.055, tint(), glass)
          main.panel(x, 0.672, y + 0.96, y + 1.01, 0.079, dark)
          main.panel(x, 0.79, y + 0.08, y + 0.17, 0.159, chalk)
        }
      }
    })
    main.panel((a + b) / 2, b - a, 195.53, 195.91, 0.34, stone)
    main.panel((a + b) / 2, b - a, 219.3, 219.51, 0.33, stone)
  }
  for (const args of [
    [5.95, -46.75, -34.39, 2],
    [6.35, -34.39, -23.86, 2],
    [5.98, -23.86, -8.03, 3],
    [6.78, -8.03, 6.95, 3, true],
    [5.98, 6.95, 23, 3],
    [6.36, 23, 33.07, 2],
    [5.06, 33.07, 45.84, 2],
  ])
    frontage(...args)
  for (const [x, a, b, n] of [
    [-7.18, -46.61, -34.42, 3],
    [-6.49, -34.38, -23.9, 3],
    [-6.08, -23.81, -15.96, 2],
    [-6.08, 6.54, 22.92, 4],
    [-6.56, 23.04, 33.02, 3],
    [-6.91, 33.14, 45.61, 3],
  ]) {
    const back = old.wall('x-', x)
    for (let j = 0; j < 7; j++) {
      const y = 198.03 + j * 3.217
      if (j === 6 && b <= -23.9) continue
      range(a, b, n, (t) => back.pane(t, 1.88, y, y + 1.7, { columns: 2, trim: dark, tint: tint() }))
    }
  }
  for (const [side, k] of [
    ['z-', -46.75],
    ['z+', 45.84],
  ]) {
    const wall = old.wall(side, k)
    for (let j = 0; j < 7; j++)
      range(-6.52, 4.96, 3, (t) =>
        wall.pane(t, 1.88, 198.03 + j * 3.217, 199.72 + j * 3.217, {
          columns: 2,
          tint: tint(),
          trim: dark,
        }),
      )
  }
  agedRear(art, old)
  const rear = old.wall('x-', -36.82)
  for (let j = 0; j < 2; j++)
    range(6.33, 33.69, 7, (t) =>
      rear.pane(t, 2.5, 203.93 + j * 3.04, 205.64 + j * 3.04, { columns: 3, tint: tint(), trim: dark }),
    )
  const entrance = old.wall('x+', 8.71)
  const mid = -0.604
  entrance.pane(mid, 5.68, 196.16, 198.97, { columns: 6, rails: [198.33], tint: '#384845', trim: dark })
  entrance.door(mid, 2.03, 196.25, 2.378, 0.12, '#94846c')
  // Projecting dressed stone, arch and stepped, fluted piers. The scan
  // determines the shoulder heights. Profiles and carving are approximate.
  const ivory = '#e2dfd4',
    light = '#efe9df',
    umber = '#443b35'
  for (const k of [-3.94, 2.739]) {
    old.box(7.878, 9.21, k - 0.539, k + 0.539, 195.51, 202.4, ivory)
    entrance.panel(k, 1.192, 195.51, 201.586, 0.572, ivory)
    entrance.panel(k, 1.278, 201.519, 201.726, 0.653, light)
    entrance.panel(k, 1.113, 201.726, 202.097, 0.588, '#d8d4c5')
    entrance.panel(k, 0.864, 201.978, 202.369, 0.602, light)
    entrance.panel(k, 0.634, 202.034, 202.289, 0.639, '#c3bdaa')
    entrance.panel(k, 0.504, 202.079, 202.271, 0.66, ivory)
    for (let j = -2; j <= 2; j++) {
      entrance.panel(k + j * 0.19, 0.067, 196.72, 201.36, 0.58, '#aca699')
      entrance.panel(k + j * 0.19 + 0.047, 0.049, 196.72, 201.36, 0.624, light)
    }
    entrance.panel(k, 1.231, 196.198, 196.83, 0.617, ivory)
    entrance.panel(k, 1.284, 196.771, 196.86, 0.682, light)
    for (const d of [-1, 1]) entrance.panel(k + d * 0.449, 0.138, 200.596, 201.616, 0.669, light)
  }
  entrance.panel(mid, 5.65, 198.97, 200.97, 0.41, ivory)
  entrance.panel(mid, 5.687, 200.394, 200.571, 0.544, light)
  entrance.panel(mid, 5.658, 200.976, 201.186, 0.515, light)
  for (let j = 0; j < 24; j++) {
    const at = (t) => [9.27, mid + 2.66 * Math.cos(t), 198.613 + 1.52 * Math.sin(t)]
    const t0 = (j * PI) / 24,
      t1 = ((j + 1) * PI) / 24
    old.bar(at(t0), at(t1), 0.224, light)
    const a = at(t0),
      b = at(t1)
    old.face(
      [
        [9.143, a[1], a[2]],
        [9.143, b[1], b[2]],
        [9.143, b[1], 198.5],
        [9.143, a[1], 198.5],
      ],
      '#796b57',
    )
  }
  entrance.panel(mid, 0.351, 199.892, 200.371, 0.727, light)

  // Bronze edge, pale fascia and a gridded soffit over the drive.
  old.box(12.46, 24.49, -7.21, 5.83, 199.269, 199.98, umber)
  old.box(12.435, 24.523, -7.244, 5.867, 199.237, 199.563, '#d2cbc0')
  old.box(12.411, 24.548, -7.263, 5.89, 199.573, 199.644, '#615348')
  old.box(12.445, 24.505, -7.244, 5.867, 199.892, 199.967, '#332b27')
  old.box(8.57, 12.48, -4.45, 2.96, 198.676, 198.968, '#827b70')
  old.box(8.554, 12.509, -4.463, 2.98, 198.72, 198.894, ivory)
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 10; j++) {
      const u = 13.078 + i * 1.2,
        v = -6.551 + j * 1.296
      old.part(u, v, 199.214, 1.187, 1.282, 0.057, '#ede9dc')
      if ([1, 4, 8].includes(i) && [1, 4, 7].includes(j)) {
        old.part(u, v, 199.177, 0.228, 0.228, 0.043, '#534b41', simple, 0, 'cyl')
        old.part(u, v, 199.158, 0.157, 0.157, 0.016, '#bea98a', simple, 0, 'cyl')
      }
    }
  for (const c of porchColumns) art.shape('box', c.x, c.y + c.h * 0.5, c.z, c.w, c.h, c.d, '#534841', c.a)
  flush(null, 'hospital-steps')
}
