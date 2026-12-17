import { pineAxis, cedarAxis, legacyAxis, chapelAxis, blocks, porchColumns } from './layout.js'
import { frame, range, span } from './construction.js'
import { PI, random } from './campus.js'

// Former hospital complex in its survey-era massing. Together the blocks
// explain the tight lawn edge, the downhill drive and the raised connector.
// The exterior patterns are an interpretation of public historical views.
export function legacy(art) {
  const { masonry, simple, glass, flush } = art
  const old = frame(art, legacyAxis)
  const cream = '#cdbb97',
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
  // Horizontal ribbon windows and the taller end tower of the Pine Wing.
  for (const name of ['pine', 'pineEnd', 'pineStep', 'pineLink']) shell(name, '#d9c59d')
  const pine = frame(art, pineAxis)
  const pineFace = pine.wall('z+', 7.94)
  for (const y of [206.92, 210.57, 214.07, 217.41]) {
    range(-15.09, 21.93, 6, (t) => {
      const split = y === 210.57 || y === 214.07
      for (const dir of split ? [-1, 1] : [0]) {
        const center = t + dir * 1.39
        const w = split ? 1.87 : 5.3
        pineFace.panel(center, w + 0.32, y - 0.31, y + 1.19, 0.039, '#998567')
        pineFace.pane(center, w, y - 0.12, y + 1.03, {
          columns: split ? 2 : 5,
          offset: 0.03,
          trim: dark,
          tint: tint(),
          frame: 0.044,
          sill: false,
        })
        pineFace.panel(center, w + 0.39, y + 1.08, y + 1.41, 0.258, cream, masonry)
      }
    })
  }
  span(-15.03, 21.88, 6, (t) => pineFace.panel(t, 0.52, 198.31, 206.36, 0.314, cream, masonry))
  range(-15.03, 21.88, 6, (t, i) => {
    const y = i % 3 ? 202.41 : 199.34
    pineFace.panel(t, 5.51, y, 204.41, 0.083, '#675c50')
    pineFace.pane(t, 5.31, y + 0.065, 204.17, {
      columns: 4,
      offset: 0.075,
      sill: false,
      trim: dark,
      tint: '#262829',
    })
    pineFace.panel(t, 5.84, 204.24, 205.93, 0.32, cream, masonry)
  })
  for (const [axis, k, a, b, n] of [
    ['x+', 21.97, -9.31, 7.88, 4],
    ['z-', -9.52, -15, 21.97, 9],
  ]) {
    const wall = pine.wall(axis, k)
    range(a, b, n, (t) => {
      for (let j = 0; j < 4; j++)
        wall.pane(t, 2.64, 206.53 + j * 3.56, 208.17 + j * 3.56, {
          columns: 3,
          trim: dark,
          tint: tint(),
          frame: 0.048,
        })
    })
  }
  const stair = pine.wall('x-', -21.76)
  for (let j = 0; j < 6; j++) stair.panel(4.31, 1.02, 205.88 + j * 0.144, 205.966 + j * 0.144, 0.041, dark)
  const connection = pine.wall('z+', 1.76)
  for (let j = 0; j < 6; j++)
    range(22.22, 30.74, 3, (t) =>
      connection.pane(t, 1.38, 199.55 + j * 3.43, 201.14 + j * 3.43, {
        columns: 2,
        trim: dark,
        tint: tint(),
      }),
    )
  flush()

  for (const name of ['cedar', 'cedarSide', 'cedarTower']) shell(name, '#d9c5a7')
  const cedar = frame(art, cedarAxis)
  cedar.box(-6.2, 7.92, 1.06, 9.41, 217.4, 218.38, '#b7aa96')
  cedar.box(7.29, 12.84, -5.7, 1.29, 213.93, 218.4, '#beae96')
  for (const t of [2.8, 6.86]) {
    cedar.part(t, -8.21, 215.88, 3.09, 3.49, 3.68, '#988c7b')
    for (const y of [214.83, 215.23, 215.63, 216.03, 216.43, 216.83, 217.23])
      cedar.part(t, -8.21, y, 3.16, 3.63, 0.1, '#635d56')
  }
  for (const [dir, k, a, b, n] of [
    ['x-', -11.47, -19.93, 17.35, 6],
    ['x+', 12.96, -19.93, 17.35, 6],
    ['z-', -19.93, -11.47, 12.96, 4],
    ['z+', 17.35, -11.47, 12.96, 4],
  ]) {
    const side = cedar.wall(dir, k)
    span(a + 0.38, b - 0.38, n, (t) => side.panel(t, 0.92, 195.09, 217.4, 0.35, cream, masonry))
    range(a + 0.38, b - 0.38, n, (t, i) => {
      for (let j = 0; j < 5; j++) {
        const y = 196.81 + j * 3.49
        side.pane(t, 4.29, y, y + 1.91, { columns: 4, trim: dark, tint: tint(), sill: false })
        side.panel(t, 4.73, y + 1.95, y + 2.28, 0.224, stone, masonry)
      }
      if (i % 2 === 0) side.panel(t, 0.72, 212.86, 216.13, 0.244, cream, masonry)
    })
  }
  flush()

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
  // Stepped utility block between the two wings, with a separate stack
  // visible behind the former chapel in the school's October 2025 view.
  for (const [a, b, c, d, y0, y1] of [
    [-24.91, -11.67, -7.84, 6.52, 216.16, 217.99],
    [-13.8, -7.46, -15.97, -8.24, 216.3, 224.05],
    [-11.68, -6.41, -8.28, 2.1, 215.98, 220.58],
    [-7.46, -1.06, -8.22, -1.64, 218.12, 224.06],
    [-11.68, -5.64, 2.09, 6.55, 216.17, 223.57],
    [-11.06, -8.02, -2.28, 2.12, 220.39, 223.09],
    [-1.27, 1.3, -43.03, -35.21, 219.54, 222.22],
    [-30.78, -27.5, 6.51, 33.8, 209.73, 212.74],
    [-35.25, -29.95, -5.05, -1.15, 213.38, 217.78],
    [-35.25, -29.95, 0.49, 4.29, 213.38, 217.78],
    [-33.95, -25.1, 4.59, 6.53, 213.14, 215.14],
    [-6.41, 1.83, 15.71, 19.33, 220.22, 224.62],
  ])
    old.box(a, b, c, d, y0, y1, sand, masonry)
  for (const v of [-7.89, 2.25]) old.box(2.78, 6.86, v, v + 4.44, 220.41, 223.09, cream, masonry)
  const chimney = frame(art, chapelAxis)
  chimney.box(15.81, 18.07, -10.69, -8.59, 209.1, 224.96, '#d0b58e', masonry)
  chimney.part(16.93, -9.64, 225.27, 1.08, 1.08, 0.55, '#453f37', simple, 0, 'cyl')
  chimney.part(16.93, -9.64, 225.74, 1.44, 1.44, 0.41, '#776c58', simple, 0, 'cone')
  // The street facade steps at both flanking bays. The laser sections
  // locate those changes of depth and the three crowns above the entrance.
  // Window groups and trim are interpreted from historical street photos.
  function frontage(u, a, b, n, mainEntry = false) {
    const main = old.wall('x+', u)
    const spacing = (b - a) / n
    range(a, b, n, (t, i) => {
      const tower = mainEntry && i !== 1
      const top = tower ? 223.1 : mainEntry ? 221.82 : 221.05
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
        main.panel(t, 0.23, 221.11, 222.45, 0.244, chalk)
        main.panel(t, 1.01, 221.87, 222.08, 0.244, chalk)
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
        main.panel(t, 0.61, y - 0.58, y - 0.43, 0.043, chalk)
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
  const rear = old.wall('x-', -36.82)
  for (let j = 0; j < 2; j++)
    range(6.33, 33.69, 7, (t) =>
      rear.pane(t, 2.5, 203.93 + j * 3.04, 205.64 + j * 3.04, { columns: 3, tint: tint(), trim: dark }),
    )
  const entrance = old.wall('x+', 8.71)
  entrance.pane(-1.05, 6.28, 196.16, 198.97, { columns: 6, rails: [198.33], tint: '#384845', trim: dark })
  entrance.door(-0.91, 2.03, 196.25, 2.71, 0.12, stone)
  for (const d of [-1, 1]) {
    const k = -0.92 + d * 3.14
    entrance.panel(k, 1.11, 195.51, 201.17, 0.46, '#dddbca')
    entrance.panel(k, 1.22, 200.82, 201.09, 0.55, '#e4e0d5')
    entrance.panel(k, 0.82, 201, 201.42, 0.34, '#e3e1d2')
    for (let j = -2; j <= 2; j++) entrance.panel(k + j * 0.18, 0.072, 196.83, 200.64, 0.52, '#c5c2b7')
  }
  entrance.panel(-0.92, 5.65, 198.97, 200.12, 0.48, '#d4d2c4')
  for (let j = 0; j < 16; j++) {
    const at = (t) => [9.27, -0.92 + 2.66 * Math.cos(t), 198.46 + 1.13 * Math.sin(t)]
    old.bar(at((j * PI) / 16), at(((j + 1) * PI) / 16), 0.226, '#f0e7d7')
  }
  old.box(12.46, 24.49, -7.21, 5.83, 199.22, 199.98, '#594f49')
  old.box(8.56, 12.48, -4.45, 2.96, 198.31, 199.04, '#877c6c')
  for (const c of porchColumns) art.shape('box', c.x, c.y + c.h * 0.5, c.z, c.w, c.h, c.d, '#534841', c.a)
  flush()
}
