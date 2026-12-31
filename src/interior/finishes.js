import { studioLights, panels as studioPanels, clearVase, studioFinish } from './studio-light.js'
import { bindingsAtlas } from './printed-media.js'
import { flightSurface, flightLight, sconces } from './sconce-light.js'
import { lightVolume } from './irradiance.js'
import { windowMaterial } from './optics.js'
import * as T from 'three'
import { paint } from '../paint.js'
import { seed } from './model.js'
import { benchWindows, benchHighlights } from './bench-daylight.js'
import { atlasCoordinates } from '../reflection-faces.js'
import { counterProbes, counterShader } from './counter-probes.js'
import {
  labProbes,
  labShader,
  cabinet,
  glassware,
  chartUniforms,
  polishSteel,
  polishResin,
} from './lab-probes.js'
import { counterData, labData } from './counter-data.js'
import { finishes as files, webp } from '../media.js'

const specs = {
  // Physical repeat in metres and mean albedo of the source texture.
  // Retain its grain and highlights when applying the finish schedule.
  walnut: [0.781, '#9f9080', 0.535],
  oak: [1, '#e2cbb4', 0.48],
  wood: [1.942, '#b88862', 0.34],
  deck: [1.89, '#997752', 0.55],
  vinyl: [3.37, '#b88862', 0.328],
  slats: [1.47, '#997752', 0.42],
  sealed: [2, '#896d57', 0.245],
  stone: [2, '#896d57', 0.35],
  stoneCast: [0.936, '#b7b7b7', 0.806],
  plaster: [1, '#8e877a', 0.93],
  stairPaint: [0.39, '#8e877a', 0.742],
  riserPaint: [4.02, '#8e877a', 0.286],
  leather: [0.3, '#969380', 0.57],
  rubber: [2, '#202125', 0.74],
  studs: [0.4064, '#b87455', 0.387],
  quartz: [0.824, '#bcb9b3', 0.274],
  ceramic: [1.197, '#a29f9a', 0.509],
  tile: [2.438, '#deddd8', 0.92],
  vct: [2.438, '#dcdad5', 0.303],
  ribbed: [2.4384, '#888683', 0.93],
  carpet: [2.44, '#929292', 0.95],
  weave: [1.22, '#929292', 0.94],
  fabric: [0.66, '#bfbfbd', 0.92],
  denim: [0.5, '#c1c2ba', 0.85],
  dots: [0.665, '#93a3a2', 0.87],
  lozenge: [0.694, '#888463', 0.91],
  resin: [1.052, '#858587', 0.31],
  brushed: [0.836, '#b6b6b4', 0.183],
  mesh: [0.304, '#b5b5b5', 0.48],
  perforated: [0.462, '#c7c6c3', 0.42],
  fitness: [1.2192, '#b3b3b4', 0.79],
  grano: [1.016, '#bababa', 0.67],
  books: [1.6, '#dcdcdc', 0.8],
  brick: [1.63, '#d7c9b7', 0.87],
}
const textures = new Map()
// Staggered slate-look ceramic. Clip the grain separately for each
// rectangle and wrap the split tiles at the sides of the sheet.
function porcelain(g, W, H, rnd) {
  const w = W / 2,
    h = H / 4
  const cell = (x, y, r) => {
    g.save()
    g.translate(x, y)
    g.beginPath()
    g.rect(0.78, 0.78, w - 1.56, h - 1.56)
    g.clip()
    const gray = 153 + Math.round(r() * 11)
    g.fillStyle = 'rgb(' + [gray + 3, gray, gray - 5].join(',') + ')'
    g.fillRect(0, 0, w, h)
    const slope = (r() < 0.41 ? 1 : -1) * (0.27 + 0.48 * r())
    for (let i = 0; i < 169; i++) {
      const a = (r() * 2 - 0.5) * h
      const x = (r() - 0.44) * w
      const L = w * (0.16 + r())
      const s = slope + (r() - 0.5) * 0.54
      const dy = r() * 32 - 16
      const light = r() > 0.33
      g.strokeStyle = light ? '#fff9ea' : '#403c3b'
      for (let j = 0; j < (i < 12 ? 10 : 2); j++) {
        const delta = (r() - 0.5) * (i < 12 ? 12 : 3)
        const b = a + delta
        g.globalAlpha = 0.007 + r() * 0.038
        g.lineWidth = i < 12 && j < 3 ? 5 + r() * 18 : 0.3 + 0.8 * r()
        g.beginPath()
        g.moveTo(x, b)
        g.bezierCurveTo(
          x + L * 0.33,
          b + L * s * 0.33 + dy,
          x + L * 0.71,
          b + L * s * 0.71 - dy,
          x + L,
          b + L * s,
        )
        g.stroke()
      }
    }
    g.globalAlpha = 0.16
    g.lineWidth = 1
    g.strokeStyle = '#645e55'
    g.strokeRect(1.2, 1.2, w - 2.4, h - 2.4)
    for (let i = 0; i < 1340; i++) {
      g.fillStyle = r() > 0.58 ? '#dedcd6' : '#676561'
      g.fillRect(r() * w, r() * h, 0.5 + r(), 0.55 + r() * 0.57)
    }
    g.restore()
  }
  g.fillStyle = '#e7e1d8'
  g.fillRect(0, 0, W, H)
  for (let i = 0; i < 4; i++) {
    const a = i % 2 ? w / 2 : 0
    for (let j = 0; j < 2; j++) {
      const key = String(rnd())
      cell(a + j * w, i * h, seed(key))
      if (a && j === 1) cell(-a, i * h, seed(key))
    }
  }
}
// Low circular bosses on the walking surface of the Academic stairs.
// Build the albedo and the tangent normal from the same radial profile.
// 16 rows per sheet, one-inch spacing estimated from A100 photo 8.
function rubberSheet(g, w, h, normal, rnd) {
  const data = g.createImageData(w, h)
  const colors = data.data
  const grain = Array.from({ length: 256 }, () => rnd() * 7 - 3.5)
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const x = (i % 32) - 15.5,
        y = (j % 32) - 15.5
      const r = Math.hypot(x, y)
      const t = Math.min(1, Math.max(0, (r - 6) / 4))
      const edge = 4 * t * (1 - t)
      const k = (j * w + i) * 4
      if (normal) {
        const m = (0.81 * edge) / r
        const dx = m * x + (rnd() - 0.5) * 0.077,
          dy = -m * y + (rnd() - 0.5) * 0.077
        const scale = 127 / Math.hypot(1, dx, dy)
        colors[k] = 128 + scale * dx
        colors[k + 1] = 128 + scale * dy
        colors[k + 2] = 128 + scale
      } else {
        const delta =
          (1 - t) * 16 -
          19 * edge +
          (rnd() - 0.5) * 9 +
          grain[(j >> 5) * 16 + (i >> 5)] +
          2 * Math.sin(i * 0.293 + j * 0.101) -
          2.18
        colors[k] = 184 + delta
        colors[k + 1] = 116 + delta
        colors[k + 2] = 85 + delta
      }
      colors[k + 3] = 255
    }
  g.putImageData(data, 0, 0)
}
function finishPattern(type) {
  const rnd = seed(type)
  if (type === 'books') return paint(1024, 1024, (g, w, h) => bindingsAtlas(g, w, h, rnd))
  return paint(512, 512, (g, W, H) => {
    const rect = (color, x, y, w, h) => {
      g.fillStyle = color
      g.fillRect(x, y, w, h)
    }
    if (type === 'studs' || type === 'studsNormal') return rubberSheet(g, W, H, type === 'studsNormal', rnd)
    if (type === 'walnut') {
      // Aged gallery wood. Directional pores, changes in stain and
      // narrow bands of darker heartwood follow one continuous grain.
      const surface = g.createImageData(W, H)
      const gray = new Float32Array(W * H).fill(155)
      const drift = Float32Array.from(
        { length: H },
        (_, y) =>
          4 * Math.sin((2 * Math.PI * y) / H) +
          Math.sin((6 * Math.PI * y) / H) +
          0.5 * Math.sin((26 * Math.PI * y) / H),
      )
      for (const [sx, sy, amount] of [
        [64, 128, 32],
        [32, 64, 36],
        [16, 256, 40],
        [8, 64, 29],
        [4, 32, 48],
        [2, 128, 42],
        [1, 16, 46],
        [1, 4, 36],
      ]) {
        const n = W / sx
        const field = Float32Array.from({ length: (n * H) / sy }, () => amount * (rnd() - 0.5))
        for (let y = 0; y < H; y++) {
          const a = Math.floor(y / sy) * n,
            b = (a + n) % field.length,
            t = (y % sy) / sy
          for (let x = 0; x < W; x++) {
            const u = ((x + W + drift[y]) % W) / sx
            const i = Math.floor(u),
              j = (i + 1) % n,
              s = u - i
            gray[y * W + x] +=
              (1 - t) * (field[a + i] * (1 - s) + field[a + j] * s) +
              t * (field[b + i] * (1 - s) + field[b + j] * s)
          }
        }
      }
      for (let i = 0; i < gray.length; i++) {
        const v = gray[i] + (rnd() - 0.5) * 36
        surface.data[4 * i] = v
        surface.data[4 * i + 1] = v * 0.904
        surface.data[4 * i + 2] = v * 0.79
        surface.data[4 * i + 3] = 255
      }
      g.putImageData(surface, 0, 0)
    } else if (type === 'stoneCast') {
      // Cast stair treads show broad variations in curing, tiny grains
      // and occasional pinholes. Generate an even, seamless repeat.
      const surface = g.createImageData(W, H)
      const gray = new Float32Array(W * H).fill(183)
      for (const size of [128, 64, 32, 16, 8, 4, 2, 1]) {
        const n = W / size
        const jump = size > 16 ? 7 : size > 1 ? 10 : 25
        const field = Float32Array.from({ length: n * n }, () => jump * (rnd() - 0.5))
        for (let j = 0; j < H; j++) {
          const y = Math.floor(j / size)
          const a = y * n,
            b = ((y + 1) % n) * n
          const t = j / size - y
          for (let i = 0; i < W; i++) {
            const x = Math.floor(i / size),
              right = (x + 1) % n
            const u = i / size - x
            gray[j * W + i] +=
              (1 - t) * ((1 - u) * field[a + x] + u * field[a + right]) +
              t * ((1 - u) * field[b + x] + u * field[b + right])
          }
        }
      }
      for (const [i, v] of gray.entries()) {
        surface.data[4 * i] = surface.data[4 * i + 1] = surface.data[4 * i + 2] = v
        surface.data[4 * i + 3] = 255
      }
      g.putImageData(surface, 0, 0)
      for (let i = 0; i < 1532; i++) {
        const x = rnd() * W,
          y = rnd() * H,
          r = 0.24 + 1.42 * rnd() ** 6
        rect('#fffffb46', x, y + r, r * 1.48, r * 0.72)
        rect('#372c2259', x, y, r * 1.51, r)
      }
    } else if (type === 'quartz') {
      // A continuous slab, with scattered stone chips and fine pale
      // inclusions. The flecks have no repeated grout lines.
      const shades = ['#807b707c', '#faf8ec9a', '#5c585368', '#e0dcce9c', '#887f746f', '#fffdfadc']
      rect('#c2bfb9', 0, 0, W, H)
      for (let i = 0; i < 57000; i++) {
        const x = rnd() * W,
          y = rnd() * H,
          r = 0.21 + 1.66 * rnd() ** 4
        const c = shades[Math.floor(rnd() * shades.length)]
        rect(c, x, y, 1.586 * r, r)
        if (r > 1.1) rect(c, x + 0.411 * r, y - 0.26 * r, r * 0.896, r * 1.6)
      }
    } else if (type === 'resin') {
      // Rounded swirls left by glassware and fine scratches on a dark
      // worktop. Repeat the ends so they stay continuous at tile edges.
      rect('#858587', 0, 0, W, H)
      for (let i = 0; i < 5100; i++)
        rect(rnd() < 0.5 ? '#ffffff1c' : '#0b060412', W * rnd(), H * rnd(), 1.15, 0.86)
      for (let i = 0; i < 110; i++) {
        const x = W * rnd(),
          y = H * rnd(),
          length = 2 + rnd() ** 3 * 115
        const a = (rnd() - 0.5) * (rnd() < 0.3 ? 0.3 : 5.2)
        const u = length * Math.cos(a),
          v = length * Math.sin(a)
        g.lineWidth = 0.18 + 0.69 * rnd() ** 2
        g.strokeStyle = i % 5 === 0 ? '#fff8f063' : i % 3 ? '#f6eddd36' : '#392f3433'
        for (const s of [x, x + (x < W / 2 ? W : -W)])
          for (const t of [y, y + (y < H / 2 ? H : -H)]) {
            g.beginPath()
            g.moveTo(s, t)
            g.quadraticCurveTo(s + u * 0.52 + v * 0.113, t + v * 0.52 - u * 0.113, s + u, t + v)
            g.stroke()
          }
      }
      for (let j = 0; j < 11; j++) {
        const r = 8 + rnd() * 31
        const x = r + (W - 2 * r) * rnd(),
          y = r + (H - 2 * r) * rnd()
        const a = rnd() * 6.28
        g.lineWidth = 0.47
        g.strokeStyle = '#f9f4e628'
        g.beginPath()
        g.arc(x, y, r, a, a + 0.7 + rnd() * 3.31)
        g.stroke()
      }
    } else if (type === 'brushed') {
      // Long, fine abrasive strokes interrupt the reflections on the
      // steel counters. Keep edges continuous across repeats.
      for (let j = 0; j < H; j++) {
        const gray = Math.round(177 + 14 * (rnd() - 0.5))
        rect('rgb(' + [gray, gray, gray - 2].join(',') + ')', 0, j, W, 1)
        for (let k = 0; k < 6; k++) {
          const x = rnd() * W,
            w = 13 + rnd() * 128
          const color = rnd() < 0.5 ? '#fff1' : '#1214120b'
          rect(color, x, j, w, 1)
          if (x + w > W) rect(color, x - W, j, w, 1)
        }
      }
    } else if (type === 'mesh' || type === 'perforated') {
      // A staggered pattern repeats across the whole rail. The Oaklawn
      // screen reads as approximately 18 × 15 mm on the rectified photo.
      const coarse = type === 'perforated'
      const nx = coarse ? 26 : 32,
        ny = coarse ? 30 : 32
      const radius = coarse ? 6.76 : 5.37
      rect('#c8c7c2', 0, 0, W, H)
      g.globalCompositeOperation = 'destination-out'
      g.fillStyle = 'black'
      g.beginPath()
      for (let row = 0; row < ny; row++)
        for (let col = 0; col <= nx; col++) {
          const x = ((col + 0.5 * (row % 2)) * W) / nx,
            y = ((row + 0.5) * H) / ny
          g.moveTo(x + radius, y)
          g.arc(x, y, radius, 0, Math.PI * 2)
        }
      g.fill()
      g.globalCompositeOperation = 'source-over'
    } else if (type === 'fitness' || type === 'grano') {
      // Rolled athletic flooring (48 in) and granulated lobby tile
      // (40 in). Colored rubber chips are procedural, at material scale.
      const gym = type === 'fitness'
      rect(gym ? '#c2c2c4' : '#bdbdbd', 0, 0, W, H)
      const palette = gym
        ? ['#323338', '#5b5a60', '#ededeb', '#45464a', '#949495']
        : ['#595a5d', '#979796', '#efedeb', '#ecece9', '#827e79']
      for (let k = 0; k < (gym ? 16930 : 7631); k++) {
        const x = rnd() * W,
          y = rnd() * H,
          s = 0.57 + rnd() * (gym ? 2.71 : 2.02)
        g.fillStyle = palette[Math.floor(rnd() * palette.length)]
        g.beginPath()
        g.moveTo(x, y)
        g.lineTo(x + s * 0.74, y - s * 0.193)
        g.lineTo(x + s, y + s * 0.695)
        g.lineTo(x + s * 0.164, y + s)
        g.fill()
      }
      rect('#67676057', 0, 0, 0.72, H)
      if (!gym) rect('#67676057', 0, 0, W, 0.72)
    } else if (type === 'ceramic') porcelain(g, W, H, rnd)
    else if (type === 'vct') {
      // A small joint, flecked composition tile and a satin wax finish.
      // Eight cells match the one-foot inserts in both fitted labs.
      const pitch = W / 8
      rect('#aba9a1', 0, 0, W, H)
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 8; j++) {
          g.save()
          g.translate((i + 0.5) * pitch, (j + 0.5) * pitch)
          g.rotate((((i + j) % 2) * Math.PI) / 2)
          const tone = 215 + Math.round(rnd() * 10)
          rect(
            'rgb(' + [tone, tone - 1, tone - 5].join(',') + ')',
            -pitch / 2 + 0.36,
            -pitch / 2 + 0.36,
            pitch - 0.72,
            pitch - 0.72,
          )
          for (let n = 0; n < 155; n++) {
            const x = (rnd() - 0.5) * (pitch - 6)
            const y = (rnd() - 0.5) * (pitch - 3)
            rect(rnd() > 0.52 ? '#625a450e' : '#ffffff32', x, y, 0.43 + rnd() * 2.59, rnd() + 0.47)
          }
          g.restore()
        }
    } else if (type === 'tile') {
      rect('#dcdad3', 0, 0, W, H)
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++) {
          rect('#979993', i * 128, j * 128, 128, 128)
          rect('#edece7', i * 128 + 1, j * 128 + 1, 126, 126)
          rect(['#dededa', '#dbdbd7', '#e0dfd9'][Math.floor(rnd() * 3)], i * 128 + 3, j * 128 + 3, 122, 122)
        }
      for (let j = 0; j < 16900; j++)
        rect('rgba(34,34,30,.12)', rnd() * W, rnd() * H, 0.7 + rnd() * 1.8, 0.96)
    } else if (type === 'ribbed') {
      // Quarter-turned carpet tiles. Carry the accent yarn across a tile
      // and interrupt it with the dark loops of the main pile.
      rect('#494946', 0, 0, W, H)
      const pitch = W / 4
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++) {
          g.save()
          g.translate((i + 0.5) * pitch, (j + 0.5) * pitch)
          if ((i + j) % 2) g.rotate(Math.PI / 2)
          const offset = Math.floor(36 * rnd()),
            field = (rnd() - 0.48) * 17
          for (let y = 0; y < pitch - 1; y++) {
            const k = (y + offset) % 38
            const v = 125 + field + 45 * (rnd() - 0.49) + (k < 6 ? 35 : k < 10 ? -18 : k > 31 ? 15 : 0)
            const amber = k === 1 || k === 15 || k === 24 || k === 25
            rect(
              'rgb(' + (amber ? [v + 58, v + 37, v - 1] : [v + 2, v + 2, v + 4]).join(',') + ')',
              -pitch / 2,
              y - pitch / 2,
              pitch - 1,
              1,
            )
            for (let x = 0; x < 37; x++)
              rect(
                rnd() < 0.51 ? '#fff2' : '#0003',
                -pitch / 2 + rnd() * (pitch - 5),
                y - pitch / 2,
                rnd() * 4 + 0.18,
                1,
              )
          }
          g.restore()
        }
    } else if (type === 'carpet') {
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++) {
          g.save()
          g.translate(i * 128 + 64, j * 128 + 64)
          if ((i + j) % 2) g.rotate(Math.PI / 2)
          const l = 128 + rnd() * 36
          for (let k = -64; k < 64; k++) {
            const v = l + (rnd() - 0.5) * 54
            rect('rgb(' + [v, v, v].join(',') + ')', -64, k, 128, 1)
            for (let n = 0; n < 60; n++)
              rect(rnd() < 0.5 ? '#fff4' : '#0002', -64 + rnd() * 122, k, rnd() * 6 + 0.2, 1)
          }
          g.restore()
        }
    } else if (type === 'brick') {
      rect('#aaa192', 0, 0, W, H)
      for (let j = 0; j < 24; j++)
        for (let i = -1; i < 8; i++) {
          const v = 204 + Math.floor(rnd() * 32)
          const x = i * 64 + (j % 2) * 32,
            y = (j * 512) / 24
          rect('#fff7d4', x + 0.7, y + 0.8, 62, 19.5)
          rect('rgb(' + [v, v - 13, v - 30].join(',') + ')', x + 1, y + 1.4, 61.4, 18)
        }
    } else {
      rect('#bfbfbd', 0, 0, W, H)
      if (type === 'lozenge') {
        // Offset diamonds woven into the lounge seating. Keep whole
        // repeats along both axes to avoid seams at the corners.
        rect('#4c5141', 0, 0, W, H)
        for (let j = 0; j <= 16; j++)
          for (let i = -1; i <= 16; i++) {
            const x = i * 32 + 16 * (j % 2),
              y = j * 32
            g.beginPath()
            g.moveTo(x, y - 30)
            g.lineTo(x + 15, y)
            g.lineTo(x, y + 30)
            g.lineTo(x - 15, y)
            g.fillStyle = ['#ac9956', '#92a488', '#9a8851', '#7c886b'][(i + 2 * j + 4) % 4]
            g.fill()
            g.strokeStyle = '#443e31'
            g.lineWidth = 1.9
            g.stroke()
            rect('#ffffff30', x - 9, y - 1, 17, 2)
          }
      }
      if (type === 'dots') {
        // Patterned seating in the lobby. Wrap the staggered repeat
        // over the edges, including the rings cut by a tile boundary.
        rect('#96a6a5', 0, 0, W, H)
        for (let i = -1; i <= 8; i++)
          for (let j = -1; j <= 8; j++) {
            const x = i * 64 + (j & 1) * 32,
              y = j * 64
            const k = (((i + 8) % 8) + ((j + 8) % 8) * 3) % 4
            g.fillStyle = ['#6a8580', '#677671', '#38494d', '#607b7d'][k]
            g.strokeStyle = ['#b7d399', '#dfdcb0', '#8ba79d', '#c9e3df'][k]
            g.lineWidth = k === 2 ? 5 : 7
            g.beginPath()
            g.arc(x, y, 16 + (k % 2) * 4, 0, Math.PI * 2)
            g.fill()
            g.stroke()
            g.fillStyle = k === 0 ? '#7c9978' : '#485050'
            g.fillRect(x + 28, y - 3, 6, 8)
          }
      }
      for (let j = 0; j < 512; j += 2) {
        rect('#ffffff1e', 0, j, W, 1)
        rect('#00000019', j, 0, 1, H)
      }
    }
    const data = g.getImageData(0, 0, W, H)
    for (let i = 0; i < data.data.length; i += 4) {
      const n = (rnd() + rnd() - 1) * (type === 'fabric' ? 64 : 22)
      for (let k = 0; k < 3; k++) data.data[i + k] += n
    }
    g.putImageData(data, 0, 0)
  })
}
const decoding = []
// Data URLs still decode asynchronously. Start with a one-pixel sample
// of the physical finish so a cold room never flashes black. A normal
// map starts level. WebGL texture storage is immutable after upload.
function imageTexture(type, normal, url) {
  const swatch = document.createElement('canvas')
  swatch.width = swatch.height = 1
  const g = swatch.getContext('2d')
  g.fillStyle = normal ? '#8080ff' : specs[type][1]
  g.fillRect(0, 0, 1, 1)
  const t = new T.Texture(swatch)
  t.needsUpdate = true
  const image = new Image()
  decoding.push(
    new Promise((resolve) => {
      image.onload = () => {
        t.dispose()
        t.image = image
        t.needsUpdate = true
        resolve(true)
      }
      image.onerror = () => resolve(false)
      image.src = url
    }),
  )
  return t
}
function album(key, data) {
  if (!textures.has(key)) {
    const t = imageTexture('brushed', false, webp(data))
    t.colorSpace = T.SRGBColorSpace
    textures.set(key, t)
  }
  return textures.get(key)
}
export async function warmFinishes() {
  if (counterData) album('counterMap', counterData)
  if (labData) album('labMap', labData)
  for (const type of Object.keys(specs)) {
    if (files[type]) texture(type)
    if (files[type + 'Normal']) texture(type, true)
  }
  return (await Promise.all(decoding)).every(Boolean)
}
export function texture(type, normal = false) {
  const key = type + (normal ? 'Normal' : '')
  if (textures.has(key)) return textures.get(key)
  const t = files[key] ? imageTexture(type, normal, files[key]) : finishPattern(key)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.colorSpace = normal ? T.NoColorSpace : T.SRGBColorSpace
  t.anisotropy = 4
  textures.set(key, t)
  return t
}
// Compact three-channel lighting field. R records contact occlusion, G
// marks the light cast by interior fixtures, and B fades over the first
// few metres from the windows. The window component follows time of day.
// A polished bench often shows a lamp behind the camera, where a
// screen-space reflection has no samples. Draw the actual luminous
// rectangles in plan. Green distinguishes the two sides of a wall.
function panelImage(model) {
  const rooms = model.floor.rooms.filter((r) => r.floor?.startsWith('vct '))
  if (!rooms.length) return {}
  const panels = model.pieces.filter(
    (p) =>
      p.kind === 'box' &&
      p.mat === 'glow #fffced' &&
      p.w > 1 &&
      p.d > 0.4 &&
      rooms.some((r) => p.room === r.id),
  )
  if (!panels.length) return {}
  const x = Math.min(...rooms.map((r) => r.x0)) - 1,
    z = Math.min(...rooms.map((r) => r.z0)) - 1
  const canvas = document.createElement('canvas'),
    scale = 22
  canvas.width = Math.ceil((Math.max(...rooms.map((r) => r.x1)) + 1 - x) * scale)
  canvas.height = Math.ceil((Math.max(...rooms.map((r) => r.z1)) + 1 - z) * scale)
  const g = canvas.getContext('2d')
  g.fillStyle = '#000'
  g.fillRect(0, 0, canvas.width, canvas.height)
  g.scale(scale, scale)
  g.translate(-x, -z)
  for (const [i, room] of rooms.entries()) {
    const code = Math.round((255 * (i + 1)) / rooms.length)
    g.beginPath()
    for (const [u, v] of room.points) g.lineTo(u, v)
    g.closePath()
    g.fillStyle = 'rgb(0,' + code + ',0)'
    g.fill()
    g.fillStyle = 'rgb(255,' + code + ',0)'
    for (const p of panels)
      if (p.room === room.id) {
        g.save()
        g.translate(p.x, p.z)
        g.rotate(-p.a)
        g.fillRect(-p.w * 0.5, -p.d * 0.5, p.w, p.d)
        g.restore()
      }
  }
  const map = new T.CanvasTexture(canvas)
  map.flipY = false
  return {
    labImage: { value: map },
    labFrame: { value: new T.Vector4(x, z, scale / canvas.width, scale / canvas.height) },
    labHeight: { value: panels[0].y - panels[0].h / 2 },
  }
}

export function irradiance(scene, compact) {
  const model = scene.lightSpace || scene
  const { floor: f } = model
  const scale = Math.min(compact ? 15 : 24, (compact ? 1280 : 2048) / Math.max(f.w + 2, f.d + 2))
  const w = Math.ceil((f.w + 2) * scale),
    h = Math.ceil((f.d + 2) * scale),
    x = f.x0 - 1,
    z = f.z0 - 1
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const g = canvas.getContext('2d')
  g.fillStyle = '#ff0000'
  g.fillRect(0, 0, w, h)
  g.scale(scale, scale)
  g.translate(-x, -z)
  // Layered penumbrae for a wall edge or an object elevated on legs.
  function footprint(b, opacity, spread) {
    g.save()
    g.translate(b.x, b.z)
    g.rotate(-b.a)
    const steps = 5
    for (let i = 1; i <= steps; i++) {
      const r = (spread * i) / steps
      g.fillStyle = 'rgba(0,0,0,' + (opacity * (1.4 - (0.7 * i) / steps)) / steps + ')'
      g.beginPath()
      g.roundRect(-b.w / 2 - r, -b.d / 2 - r, b.w + 2 * r, b.d + 2 * r, r)
      g.fill()
    }
    g.restore()
  }
  for (const b of model.obstacles) {
    if (b.kind === 'exit' || b.bottom > 0.22) continue
    if (b.kind === 'wall') {
      footprint(b, 0.54, 0.84)
      footprint(b, 0.71, 0.207)
    } else footprint(b, 0.26 + Math.min(0.33, b.h * 0.141), 0.19 + Math.min(0.34, b.h * 0.115))
  }
  for (const b of model.shadows) footprint(b, b.opacity, 0.217)
  g.globalCompositeOperation = 'lighter'
  function pool(x, z, a, w, d, color, power) {
    g.save()
    g.translate(x, z)
    g.rotate(-a)
    g.scale(w, d)
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1)
    for (const k of [0, 0.22, 0.6, 1])
      gr.addColorStop(k, 'rgba(' + color + ',' + power * (1 - k) * (1 - k) + ')')
    g.fillStyle = gr
    g.fillRect(-1, -1, 2, 2)
    g.restore()
  }
  for (const p of model.windows) {
    const d = Math.min(8.72, 3.7 + 0.75 * (p.head - p.base) + p.w * 0.145)
    pool(p.x, p.z, p.a, d * 0.42 + p.w * 0.48, d, '0,0,255', p.transmittance ?? (p.borrowed ? 0.243 : 0.93))
  }
  for (const l of model.lights)
    pool(l.x, l.z, 0, l.radius * 1.7, l.radius * 1.7, '0,255,0', Math.min(1, l.power * 0.82))
  const map = new T.CanvasTexture(canvas)
  map.flipY = false
  const studioRect = studioLights(model, T)
  const uniforms = {
    ...lightVolume(model, compact),
    ...(studioRect ? { studioRect } : {}),
    studio: { value: Number(!!studioRect) },
    ...benchWindows(model, T),
    ...(!compact && panelImage(model)),
    lightOffset: { value: scene.floor.base - model.floor.base },
    interiorField: { value: map },
    interiorFrame: { value: new T.Vector4(x, z, scale / w, scale / h) },
    interiorDay: { value: 1 },
    windowTint: { value: new T.Color('#fff6df') },
  }
  if (counterData && model.floor.rooms.some((r) => r.id === 'n1rear' && r.kind === 'servery')) {
    uniforms.counterMap = { value: album('counterMap', counterData) }
    uniforms.counterCenters = { value: counterProbes.map((p) => new T.Vector3(...p)) }
  }
  // Other floors also reflect their own ceiling fixtures in the VCT.
  // Only these two rooms share the calibrated second-floor cube maps.
  if (labData && uniforms.labImage && model.floor.rooms.some((r) => r.id === 'a2-biology-1')) {
    uniforms.labMap = { value: album('labMap', labData) }
    uniforms.labCenters = { value: labProbes.map(([, x, y, z]) => new T.Vector3(x, y, z)) }
  }
  if (uniforms.counterMap) {
    // Store the highest bowl on each stack. They are close enough
    // to the steel that a coarse room capture misses their reflection.
    const stacks = new Map()
    for (const p of model.pieces) {
      if (p.room !== 'n1rear' || p.kind !== 'bowl') continue
      const key = p.x + ',' + p.z
      if (stacks.has(key) && stacks.get(key).y >= p.y) continue
      stacks.set(key, new T.Vector4(p.x, p.y, p.z, p.w * 0.5))
    }
    if (stacks.size) uniforms.dishRows = { value: [...stacks.values()] }
  }
  if (!compact) {
    const panels = model.lights.filter((l) => l.specular === 'panel').slice(0, 16)
    if (panels.length) uniforms.panels = { value: panels.map((l) => new T.Vector4(l.x, l.y, l.z, l.power)) }
    const emitters = model.lights.filter((l) => l.specular === true).slice(0, 24)
    if (emitters.length)
      uniforms.spots = { value: emitters.map((l) => new T.Vector4(l.x, l.y, l.z, l.power)) }
  }
  // The upper stair wraps in front of a single broad window. Keep
  // its highlight attached to the actual pane as the viewer moves.
  const sash = scene.pieces?.find((p) => p.room === 'terrace-landing' && p.mat.endsWith(' bay'))
  if (sash) {
    uniforms.sash = { value: new T.Vector3(sash.x, sash.y + uniforms.lightOffset.value, sash.z) }
    uniforms.sashExtent = { value: new T.Vector2(sash.w / 2, sash.h / 2) }
  }
  // The lobby cove is visible behind the camera when facing the
  // service desk. Use its actual light positions for the soft floor
  // reflections. This also works without the screen reflection pass.
  const cove = model.lights.filter((l) => l.specular === 'cove')
  if (cove.length) uniforms.cove = { value: cove.map((l) => new T.Vector4(l.x, l.y, l.z, l.power)) }
  const tubes = sconces(model, T)
  if (tubes) uniforms.stairLamps = tubes
  const washes = model.lights.filter((l) => l.specular === 'wash').slice(0, 6)
  if (washes.length) uniforms.washes = { value: washes.map((l) => new T.Vector4(l.x, l.y, l.z, l.power)) }
  return { uniforms, map }
}
function shade(shader, uniforms, repeat, normal, type) {
  Object.assign(shader.uniforms, uniforms)
  // Opaque finishes carry a specular mask in unused render-target
  // alpha. The floor wears a finish only at ground level. The marker
  // 17/255 identifies stainless panels, which reflect in any orientation.
  const lamps = (type === 'resin' || type === 'vct') && uniforms.labImage
  const cove = type === 'sealed' ? uniforms.cove?.value.length : 0
  const polish =
    { sealed: cove ? 0.673 : 1, vct: 0.619, stone: 0.536, ceramic: 0.281, wood: 0.634, vinyl: 0.842 }[
      type
    ] || 0
  const daylight = type === 'resin' && uniforms.benchPanes?.value.length
  const lab = (type === 'brushed' || type === 'resin') && uniforms.labMap
  const counters = (type === 'brushed' || type === 'glaze') && uniforms.counterMap
  const dishes = counters && uniforms.dishRows?.value.length
  const satin = type === 'satin' && uniforms.sash
  const spots = type === 'brushed' || type === 'glaze' || satin ? uniforms.spots?.value.length : 0
  const tubes = flightSurface(type) && uniforms.stairLamps
  const washes = type === 'plaster' ? uniforms.washes?.value.length : 0
  const panels = type === 'sealed' ? uniforms.panels?.value.length : 0
  const vary = 'varying vec3 hallPosition;\nuniform float lightOffset;\n'
  const uv = repeat
    ? `
    vec3 faceDirection = abs(normal);
    vec3 pos=position;
    #ifdef USE_INSTANCING
    vec3 dimensions = vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    // Pieces meeting along a cut share the texture origin even when
    // the worktop or panel is rotated with respect to the room.
    ${
      ['quartz', 'ceramic', 'walnut'].includes(type)
        ? 'pos=pos*dimensions+instanceMatrix[3].xyz*mat3(instanceMatrix)/max(dimensions,vec3(.0001));'
        : 'pos=pos*dimensions+instanceMatrix[3].xyz;'
    }
    #endif
    vec2 atlasUV = faceDirection.y>.62?pos.xz:faceDirection.x>faceDirection.z?pos.zy:pos.xy;
    // Horizontal tile sheets store their pattern origin in the polygon
    // UVs. Geometry and the lighting field stay in world coordinates.
    #ifndef USE_INSTANCING
    ${type === 'tile' || type === 'ceramic' || type === 'vct' ? 'atlasUV-=uv;' : ''}
    #endif
    vMapUv = atlasUV / ${repeat.toFixed(4)};
    #ifdef USE_INSTANCING
    ${type === 'walnut' ? 'if(faceDirection.y>.62 || (faceDirection.z>.62 && dimensions.x>dimensions.y*2.)) vMapUv=vMapUv.yx;' : ''}
    #endif
    ${type === 'slats' ? 'vMapUv = vMapUv.yx * vec2(.69,1.06);' : ''}
    ${
      type === 'books'
        ? `
      #ifdef USE_INSTANCING
        // Each tile contains five shelves. Keep spines on the board even
        // when adjacent bookcases use different shelf heights and widths.
        float bank = dot(instanceMatrix[3].xyz,vec3(.147,.958,.568));
        vMapUv.x += fract(bank*2.728);
        vMapUv.y = (position.y+.5+floor(fract(bank*3.7917)*5.))*.2;
      #endif
    `
        : ''
    }
    ${normal ? 'vNormalMapUv = vMapUv;' : ''}
  `
    : ''
  shader.vertexShader =
    vary +
    shader.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n' + uv).replace(
      '#include <project_vertex>',
      `
      #include <project_vertex>
      vec4 roomPoint=vec4(transformed,1.0);
      #ifdef USE_INSTANCING
      roomPoint = instanceMatrix * roomPoint;
      #endif
      hallPosition = (modelMatrix * roomPoint).xyz;
      hallPosition.y += lightOffset;
    `,
    )
  shader.fragmentShader =
    vary +
    `
    ${uniforms.studioRect && type === 'glaze' ? studioPanels : ''}
    ${cove ? 'uniform vec4 cove[' + cove + '];' : ''}
    ${spots ? 'uniform vec4 spots[' + spots + '];' : ''}
    ${satin ? 'uniform vec3 sash; uniform vec2 sashExtent;' : ''}
    ${panels ? 'uniform vec4 panels[' + panels + '];' : ''}
    ${tubes ? 'uniform vec4 stairLamps[' + tubes.value.length + '];' : ''}
    ${washes ? 'uniform vec4 washes[' + washes + '];' : ''}
    ${lamps ? 'uniform sampler2D labImage; uniform vec4 labFrame; uniform float labHeight;' : ''}
    ${daylight ? 'uniform vec4 benchWall; uniform vec4 benchPanes[' + daylight + ']; uniform vec4 benchExtents[' + daylight + '];' : ''}
    ${lab || counters ? atlasCoordinates : ''}
    ${counters ? counterShader : ''}
    ${lab ? labShader : ''}
    ${dishes ? 'uniform vec4 dishRows[' + dishes + '];' : ''}
    uniform vec4 interiorFrame;
    uniform sampler2D interiorField;
    uniform float interiorDay;
    uniform vec3 windowTint;
    uniform highp sampler3D lightVolume;
    uniform sampler2D diffuseReturn;
    uniform vec3 volumeScale,volumeOrigin;
  ` +
    shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
    vec3 viewpoint = cameraPosition + vec3(0.,lightOffset,0.);
    vec3 data=texture2D(interiorField,(hallPosition.xz-interiorFrame.xy)*interiorFrame.zw).rgb;
    vec3 n=inverseTransformDirection(normal,viewMatrix);
    vec3 grid=(hallPosition-volumeOrigin)*volumeScale;
    vec3 stepN=n*volumeScale;
    vec4 close=texture(lightVolume,(grid+.115*stepN).xzy);
    vec4 along=texture(lightVolume,(grid+.524*stepN).xzy);
    vec3 behind=texture(lightVolume,(grid-.294*stepN).xzy).rgb;
    vec2 direction=clamp((along.rg-behind.rg)*1.34,vec2(-.39),vec2(.45));
    vec2 incoming=max(vec2(0.),mix(close.rg,along.rg,.53)+direction*.723);
    float up=max(0.,n.y);
    float low=exp(-2.42*max(hallPosition.y,0.));
    float contact=1.-(1.-data.r)*(.038+.85*low);
    float occlusion=1.-.592*max(0.,along.b-.209*behind.b)-.108*close.b;
    float front=.987+.047*n.x-.031*n.z;
    float daylight=interiorDay;
    vec2 field=texture2D(diffuseReturn,grid.xz+.62*stepN.xz).rg;
    float temperature=(mix(close.a,along.a,.53)*255.-128.)/127.;
    vec3 lamplight=vec3(1.,.922,.817)+temperature*vec3(-.041,.073,.242);
    // Lit walls and work surfaces carry a little light back into the
    // space. Preserve warm electric light with a cool daylight fill.
    float lampResponse=.74+.26*smoothstep(-.94,.131,n.y);
    vec3 warm=lamplight*((.698*incoming.r+.087*data.g)*lampResponse+.095*up);
    vec3 bouncedLamp=mix(vec3(1.,.863,.72),lamplight,.581)*field.r;
    vec3 skylight=vec3(.681,.805,.965)+windowTint*.134;
    vec3 openSky=skylight*(.792*incoming.g+.142*data.b);
    vec3 bouncedSky=mix(skylight,vec3(.882,.849,.809),.675)*field.g;
    float gain=1.+.497*(1.-daylight);
    vec3 fill=vec3(.179,.191,.207)*(.867+.133*daylight);
    vec3 electric=gain*(warm+.31*bouncedLamp);
    vec3 sky=daylight*(openSky+.411*bouncedSky);
    vec3 roomLight=(fill + electric + sky)*occlusion*front;
    // Direct sunlight already includes a separate shadow test. Keep
    // the strength of that beam independent of the room's lamps.
    vec3 direct=reflectedLight.directDiffuse+reflectedLight.directSpecular;
    vec3 outgoingLamp=(outgoingLight-direct);
    // The intensity channel encodes E / (1+E). Let concentrated light
    // from warm short-range lamps lift the immediate work surface,
    // with a shoulder before full exposure and gentle room spill.
    float lightPool=smoothstep(.495,.861,close.r)*smoothstep(.56,.91,-temperature);
    vec3 nearLamp=vec3(.568,.435,.26)*lightPool*(.66+.34*max(0.,n.y));
    outgoingLight=contact*(outgoingLamp*(roomLight+nearLamp)+direct*.872);
    ${tubes ? flightLight(type, tubes) : ''}
    ${
      washes
        ? `
    // At the CIC the recessed downlights graze the side of a deep
    // header. A small cone falls on the wall, preserving the lettering.
    if(abs(n.y)<.762){
      float light=0.;
      for(int i=0;i<${washes};i++){
        vec3 v=washes[i].xyz-hallPosition;
        if(v.y<.01 || v.y>2.35)continue;
        float r2=max(.001,dot(v,v));
        vec3 beam=v*inversesqrt(r2);
        float spot=smoothstep(.64,.941,beam.y);
        light+=washes[i].w*spot*spot*max(0.,dot(n,beam))/(.089+r2);
      }
      outgoingLight+=diffuseColor.rgb*light*vec3(.936,.781,.389);
    }
    `
        : ''
    }

    ${
      counters
        ? `
    if(hallPosition.x<-14.871 && hallPosition.x>-21.28 && hallPosition.z>-16.103 && hallPosition.z<-5.641){
      vec3 incomingRay=normalize(hallPosition-viewpoint);
      float angle=1.-abs(dot(n,incomingRay));
      float fresnel=.658+.328*pow(clamp(angle,0.,1.),4.);
      float grain=${type === 'brushed' ? 'texture2D(map,vMapUv).r-.445' : '0.'};
      vec3 reflectedField=counterReflection(hallPosition,n,incomingRay,grain);
      vec3 reflectedColor=reflectedField*vec3(.965,.998,1.04)*(.745+.255*interiorDay);
      ${
        type === 'glaze'
          ? `
        float rim=pow(clamp(angle,0.,1.),2.7);
        outgoingLight=outgoingLight*1.17+reflectedColor*(.043+.773*rim);
        ${
          dishes
            ? `
        // Dish stacks occlude one another. The open top and the rolled
        // lip catch the lamps while the foot remains in partial shade.
        if(hallPosition.y<.966){
          for(int i=0;i<${dishes};i++){
            vec3 gap=dishRows[i].xyz-hallPosition;
            if(length(gap.xz)<dishRows[i].w+.0007){
              float cover=smoothstep(-.031,-.011,gap.y);
              outgoingLight*=mix(1.08,.371+.498*smoothstep(-.38,.482,n.y),cover);
            }
          }
        }
        `
            : ''
        }
      `
          : `
        ${
          dishes
            ? `
        if(n.y>.93 && abs(hallPosition.y-.721)<.006){
          vec3 ray=reflect(incomingRay,n);
          float hit=0.,shadow=0.;
          float norm=max(.004,dot(ray.xz,ray.xz));
          for(int j=0;j<${dishes};j++){
            vec3 delta=dishRows[j].xyz-hallPosition;
            shadow=max(shadow,1.-smoothstep(.034,.122,length(delta.xz)));
            float t=clamp(dot(ray.xz,delta.xz)/norm,.0,(delta.y+.028)/max(.013,ray.y));
            float fade=smoothstep(.035,.089,t*ray.y);
            float radius=dishRows[j].w*(.522+.487*fade);
            float dist=length(delta.xz-ray.xz*t);
            float blur=.012+.104*t;
            float profile=1.-smoothstep(radius-blur,radius+blur,dist);
            hit=max(hit,profile*(.86-.17*fade)*(1.-smoothstep(.26,.57,t)));
          }
          reflectedColor=mix(reflectedColor,vec3(.037,.108,.31),hit)*(1.-.54*shadow);
        }
        `
            : ''
        }
        // The eight-bit views compress the highlights. Recover contrast
        // at grazing angles while keeping a soft shoulder on pale tiles.
        float luminance=dot(reflectedColor,vec3(.2126,.7152,.0722));
        float slope=.633+1.624*smoothstep(.045,.318,luminance);
        if(hallPosition.y>2.)slope=mix(.618,.946,smoothstep(.063,.54,luminance));
        vec3 alloy=mix(vec3(1.),diffuseColor.rgb,.29);
        outgoingLight=outgoingLight*.078+contact*alloy*reflectedColor*slope*(1.345+grain*1.21)*fresnel;
      `
      }
    }
    `
        : ''
    }
    // Preserve gradients when the sun and an electric source overlap.
    // This is applied before quantization into the multisample texture.
    float intensity=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
    float surplus=max(0.,intensity-.563);
    outgoingLight*=1.-(surplus*surplus)/max(.0001,intensity*(.476+surplus));
    ${
      cove
        ? `
    if(n.y>.951 && abs(hallPosition.y)<.026 && viewpoint.y>.14){
      // The virtual image of each diffuse section stretches away
      // from the eye. Resolve distance in the plane across the ray
      // separately from the foreshortened length along it.
      vec3 ray=reflect(normalize(hallPosition-viewpoint),normalize(mix(vec3(0.,1.,0.),n,.376)));
      vec2 along=ray.xz/max(.001,length(ray.xz));
      float amount=0.;
      float softness=0.;
      for(int i=0;i<${cove};i++){
        vec3 source=cove[i].xyz-hallPosition;
        float d=source.y/max(.061,ray.y);
        vec2 diff=source.xz-d*ray.xz;
        float reach=length(source);
        float across=dot(diff,vec2(-along.y,along.x));
        float depth=dot(diff,along)*max(.061,ray.y);
        vec2 delta=vec2(across,depth*.748)/(.205+.083*reach);
        float blur=dot(delta,delta);
        amount+=cove[i].w*exp(-.69*blur)/(.912+.029*reach*reach);
        softness+=cove[i].w*exp(-.136*blur)/(1.211+.043*reach*reach);
      }
      float within=(1.-smoothstep(5.47,6.94,abs(hallPosition.z))) *
        (1.-smoothstep(6.056,7.89,abs(hallPosition.x-cove[1].x)));
      float sheen=(.238+.151*pow(1.-clamp(ray.y,0.,1.),2.))*(amount+.216*softness);
      outgoingLight+=within*contact*vec3(.967,.975,1.03)*sheen;
    }
    `
        : ''
    }
    ${
      panels
        ? `
    // A ceiling panel can be outside the view yet visible in the sealed
    // terrazzo. Project its virtual image across the plane of the floor.
    if(n.y > .94 && abs(hallPosition.y)<.036 && viewpoint.y>.13){
      vec3 ray=reflect(normalize(hallPosition-viewpoint),normalize(mix(vec3(0.,1.,0.),n,.24)));
      float sheen=0.;
      for(int i=0;i<${panels};i++){
        vec3 offset=panels[i].xyz-hallPosition;
        if(abs(offset.z)>1.02)continue;
        float dist=offset.y/max(.054,ray.y);
        vec2 delta=abs(offset.xz-dist*ray.xz);
        float blur=.105+.048*dist;
        vec2 glow=1.-smoothstep(vec2(.30-blur),vec2(.30+blur),delta);
        sheen+=glow.x*glow.y*panels[i].w/(1.+dist*dist*.019);
      }
      outgoingLight+=vec3(.325,.338,.349)*sheen*contact;
    }
    `
        : ''
    }
    ${
      lamps
        ? `
    if(n.y>.94 && viewpoint.y>hallPosition.y && hallPosition.y<labHeight) {
      vec3 ray=reflect(normalize(hallPosition-viewpoint),n);
      float path=(labHeight-hallPosition.y)/max(.067,ray.y);
      vec2 uv=(hallPosition.xz-labFrame.xy)*labFrame.zw;
      vec2 dest=uv+path*ray.xz*labFrame.zw;
      float blur=log2(1.+${type === 'vct' ? '1.68' : '0.93'}*path);
      vec2 panel=textureLod(labImage,dest,blur).rg;
      float room=textureLod(labImage,uv,0.).g;
      float allowed=1.-smoothstep(.063,.215,abs(room-panel.g));
      float grazing=.67+.54*pow(1.-clamp(ray.y,0.,1.),2.);
      float energy=panel.r*allowed*grazing*contact*(1.-smoothstep(5.,11.,path));
      outgoingLight+=vec3(.999,.975,.89)*${type === 'vct' ? '0.081' : '0.139'}*energy;
    }
    `
        : ''
    }
    ${daylight ? benchHighlights(daylight) : ''}
    ${
      lab
        ? `
       // The science rooms share a floor with other labs and lounges.
       // Keep the two room maps off those adjacent surfaces.
       bool insideWest=hallPosition.x>-16.946&&hallPosition.x< -3.91&&hallPosition.z>-7.25&&hallPosition.z<(hallPosition.x< -8.58?-.844:1.628);
       bool insideEast=hallPosition.x>1.15&&hallPosition.x<16.84&&hallPosition.z>(hallPosition.x>8.02?-.258:-1.298)&&hallPosition.z<7.67;
       if(insideWest||insideEast){
          ${type === 'brushed' ? polishSteel : polishResin}
       }
    `
        : ''
    }
    ${
      satin
        ? `
    {
      vec3 incident=normalize(hallPosition-viewpoint);
      vec3 direction=reflect(incident,n);
      float travel=(sash.z-hallPosition.z)/min(-.004,direction.z);
      vec2 offset=abs(hallPosition.xy+travel*direction.xy-sash.xy)-sashExtent;
      float width=.034+.097*max(0.,travel);
      float light=(1.-smoothstep(-width,width,max(offset.x,offset.y)))*step(.0,travel)*smoothstep(.0,.08,-direction.z);
      float fresnel=pow(1.-clamp(-dot(n,incident),0.,1.),3.);
      outgoingLight*=.573+.247*fresnel;
      outgoingLight+=vec3(.987,1.015,1.051)*(.334+.732*fresnel)*light*(.187+.823*daylight);
      outgoingLight+=vec3(.895,.722,.485)*.313*pow(max(0.,direction.y),6.);
    }
    `
        : ''
    }
    ${
      spots
        ? `
      // Project each real track light onto the reflection lobe.
      // The subtle ripples in sheet steel stretch its bright glints.
      vec3 eye=normalize(hallPosition-viewpoint);
      vec3 ray=reflect(eye,n);
      float gleam=0.;
      for(int i=0;i<${spots};i++){
         vec3 delta = spots[i].xyz-hallPosition;
         float d2=max(.07,dot(delta,delta));
         vec3 incomingDir=delta*inversesqrt(d2);
         vec3 miss=ray-incomingDir;
         float spread=dot(miss,miss);
         ${type === 'brushed' ? 'spread-=.873*miss.y*miss.y;' : ''}
         float core=1./(1.+spread*${type === 'brushed' ? '212.' : '532.'});
         gleam+=core*core*max(0.,dot(n,incomingDir))*spots[i].w/(1.+.238*d2);
      }
      outgoingLight+=vec3(1.,.931,.851)*gleam*(hallPosition.y>2.?1.87:6.124);
    `
        : ''
    }

    ${
      type === 'slats'
        ? `
      // Indirect light from the concealed strip along the base of each
      // timber panel. Use the panel's own height above the reveal.
      float spill=exp(-3.75*max(0.,(vUvStrip-.003)*4.388));
      outgoingLight+=diffuseColor.rgb*vec3(1.77,1.36,.735)*spill;
    `
        : ''
    }
    ${uniforms.studioRect ? studioFinish(type) : ''}
    #include <opaque_fragment>
    ${type === 'resin' ? 'gl_FragColor.a=1.-.557*smoothstep(.941,.988,n.y);' : type === 'brushed' ? 'gl_FragColor.a=17./255.;' : polish ? `gl_FragColor.a=1.-${polish.toFixed(4)}*smoothstep(.932,.99,n.y)*(1.-smoothstep(.016,.049,abs(hallPosition.y)));` : ''}
  `,
    )
  if (type === 'slats') {
    shader.vertexShader =
      'varying float vUvStrip;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvUvStrip=position.y+.5;',
      )
    shader.fragmentShader = 'varying float vUvStrip;\n' + shader.fragmentShader
  }
}
export function finishes(model, compact, environment, outdoor) {
  const { uniforms, map } = irradiance(model, compact)
  const entry = model.openings.find((d) => d.automatic)?.automatic
  const aperture = entry && { value: new T.Vector4(entry.x, entry.z - entry.track, entry.clear, 0) }
  const table = new Map(),
    values = new Map()
  function find(desc) {
    if (!desc) throw Error('Missing material')
    if (values.has(desc)) return values.get(desc)
    const [type, tint, coating] = desc.includes(' ') ? desc.split(' ') : ['plain', desc]
    const textured = type === 'view' && coating === 'figured'
    const entrance = type === 'view' && coating === 'opening'
    const diffusePane = type === 'view' && (coating === 'diffuse' || textured)
    const guard = type === 'glass' && coating === 'counter'
    const reading = type === 'glass' && coating === 'bay'
    const clear = type === 'glass' && coating === 'rail'
    const door = type === 'glass' && coating === 'cabinet'
    const vessel = type === 'glass' && coating === 'glassware'
    const key = vessel
      ? 'glassware'
      : clear
        ? 'glass rail'
        : door
          ? 'glass cabinet'
          : diffusePane || entrance
            ? 'view ' + coating
            : guard
              ? 'glass counter'
              : reading
                ? 'glass bay'
                : type
    const color = new T.Color(tint)
    const spec = specs[type]
    if (!table.has(key)) {
      let mat
      if (type === 'glow') mat = new T.MeshBasicMaterial({ toneMapped: false })
      else if (type === 'view' && outdoor)
        mat = windowMaterial(outdoor, diffusePane, textured, entrance && aperture)
      else if (type === 'glass' || type === 'view') {
        mat = new T.MeshPhongMaterial({
          opacity: clear ? 0.029 : 0.118,
          forceSinglePass: clear,
          transparent: true,
          depthWrite: false,
          shininess: 98,
          specular: '#e3f2f8',
          side: T.DoubleSide,
        })
        if (reading && outdoor?.glazing) {
          mat.onBeforeCompile = (shader) => {
            Object.assign(shader.uniforms, outdoor.glazing)
            shader.fragmentShader =
              'uniform vec4 wall,frame; uniform sampler2D pane;\n' +
              shader.fragmentShader.replace(
                '#include <opaque_fragment>',
                `
              if(wall.w>0.){
                vec3 eye=inverseTransformDirection(-normalize(vViewPosition),viewMatrix);
                vec3 glass=cameraPosition+eye*length(vViewPosition);
                float along=dot(vec2(wall.y,-wall.x),glass.xz);
                vec2 q=.5+(vec2(along,glass.y)-frame.xy)*vec2(-frame.z,frame.w);
                if(abs(dot(wall.xy,glass.xz)-wall.z)<.019 && all(lessThan(abs(q-.5),vec2(.5)))){
                  float edge=pow(clamp(1.-abs(dot(wall.xy,eye.xz)),0.,1.),2.);
                  vec3 room=texture2D(pane,q).rgb;
                  outgoingLight=mix(outgoingLight,room*vec3(.569,.705,.639),wall.w);
                  diffuseColor.a=mix(diffuseColor.a,.216+edge*.261,wall.w);
                }
              }
              #include <opaque_fragment>
            `,
              )
          }
          mat.customProgramCacheKey = () => 'library-glass'
        }
        if (vessel && uniforms.studioRect) clearVase(mat, uniforms)
        if ((door || vessel) && uniforms.labMap) {
          mat.onBeforeCompile = (shader) => {
            Object.assign(shader.uniforms, uniforms)
            shader.fragmentShader =
              atlasCoordinates +
              labShader +
              (uniforms.chartMap ? chartUniforms : '') +
              'uniform float interiorDay;\n' +
              shader.fragmentShader.replace(
                '#include <opaque_fragment>',
                (vessel ? glassware : cabinet) + '\n#include <opaque_fragment>',
              )
          }
          mat.customProgramCacheKey = () =>
            vessel ? 'glassware' : uniforms.chartMap ? 'cabinet-chart' : 'cabinet-glass'
        }
        if (guard && uniforms.counterMap) {
          mat.onBeforeCompile = (shader) => {
            Object.assign(shader.uniforms, uniforms)
            shader.fragmentShader =
              atlasCoordinates +
              counterShader +
              shader.fragmentShader.replace(
                '#include <opaque_fragment>',
                `
              vec3 eye=inverseTransformDirection(-normalize(vViewPosition),viewMatrix);
              vec3 n=inverseTransformDirection(normal,viewMatrix);
              vec3 positionInRoom=cameraPosition+eye*length(vViewPosition);
              float grazing=pow(clamp(1.-abs(dot(eye,n)),0.,1.),2.4);
              vec3 reflected=counterReflection(positionInRoom,n,eye,-.33);
              outgoingLight=.78*reflected+.118*vec3(.67,.88,.998);
              diffuseColor.a=.089+.467*grazing;
              #include <opaque_fragment>
            `,
              )
          }
          mat.customProgramCacheKey = () => 'counter-glass'
        }
      } else {
        const metal = type === 'metal' || type === 'brushed' || type === 'satin' || type === 'perforated'
        const opts = {
          roughness: spec
            ? spec[2]
            : type === 'glaze'
              ? 0.142
              : type === 'enamel'
                ? 0.268
                : metal
                  ? 0.31
                  : 0.65,
          metalness: type === 'brushed' ? 0.875 : metal ? 0.69 : 0.025,
          envMap: environment?.texture || null,
          envMapIntensity: type === 'glaze' ? 0.586 : type === 'enamel' ? 0.501 : metal ? 0.91 : 0.196,
        }
        const family =
          type === 'stairPaint' || type === 'riserPaint'
            ? 'plaster'
            : type === 'vinyl'
              ? 'wood'
              : type === 'weave'
                ? 'carpet'
                : type === 'slats'
                  ? 'deck'
                  : type === 'sealed'
                    ? 'stone'
                    : type
        const normal = family === 'studs' || !!files[family + 'Normal']
        if (spec) opts.map = texture(family)
        if (type === 'mesh' || type === 'perforated') {
          // At distance each mip texel covers several perforations.
          // Blend its open area continuously instead of turning an
          // entire section of the guard into an opaque steel plate.
          opts.alphaTest = 0.015
          opts.transparent = true
          opts.depthWrite = false
          opts.forceSinglePass = true
        }
        if (normal) {
          opts.normalMap = texture(family, true)
          opts.normalScale = new T.Vector2().setScalar(
            type === 'riserPaint'
              ? 1.133
              : type === 'weave'
                ? 0.158
                : type === 'plaster' || type === 'stairPaint'
                  ? 0.23
                  : type === 'vinyl'
                    ? 0.105
                    : type === 'sealed'
                      ? 0.105
                      : type === 'slats'
                        ? 0.32
                        : 0.53,
          )
        }
        mat = new T.MeshStandardMaterial(opts)
        mat.onBeforeCompile = (shader) => {
          shade(shader, uniforms, spec?.[0], normal, type)
          if (type === 'weave')
            shader.fragmentShader = shader.fragmentShader.replace(
              '#include <map_fragment>',
              'diffuseColor.rgb *= mix(vec3(.25),texture2D(map,vMapUv).rgb,.252);',
            )
          if (type === 'sealed' && uniforms.cove)
            shader.fragmentShader = shader.fragmentShader.replace(
              '#include <map_fragment>',
              'diffuseColor.rgb *= mix(vec3(.250,.153,.095),texture2D(map,vMapUv).rgb,.371);',
            )
          if (type === 'vinyl')
            shader.fragmentShader = shader.fragmentShader.replace(
              '#include <map_fragment>',
              'diffuseColor.rgb *= mix(vec3(.4793,.2462,.1221),texture2D(map,vMapUv).rgb,.167);',
            )
          if (type === 'plaster' || type === 'stairPaint' || type === 'riserPaint')
            shader.fragmentShader = shader.fragmentShader.replace(
              '#include <map_fragment>',
              'diffuseColor.rgb *= mix(vec3(.2705,.2423,.1946),texture2D(map,vMapUv).rgb,.103);',
            )
        }
        mat.customProgramCacheKey = () =>
          'hall-' +
          type +
          '-' +
          normal +
          (flightSurface(type) && uniforms.stairLamps
            ? '-tubes-' +
              uniforms.stairLamps.value.length +
              '-' +
              uniforms.stairLamps.left +
              '-' +
              uniforms.stairLamps.split
            : '') +
          (type === 'resin' && uniforms.benchPanes
            ? '-panes-' + uniforms.benchPanes.value.length + '-'
            : '') +
          (uniforms.studioRect && studioFinish(type) ? '-studio-' : '') +
          (uniforms.labMap && (type === 'brushed' || type === 'resin') ? '-lab-' : '-') +
          ((type === 'brushed' || type === 'glaze') && uniforms.counterMap
            ? 'counter-' + (uniforms.dishRows?.value.length || 0) + '-'
            : '') +
          (type === 'brushed' || type === 'glaze' || (type === 'satin' && uniforms.sash)
            ? 'specular-' + (uniforms.spots?.value.length || 0)
            : type === 'resin' || type === 'vct'
              ? Number(!!uniforms.labImage)
              : type === 'plaster'
                ? uniforms.washes?.value.length || 0
                : type === 'sealed'
                  ? (uniforms.panels?.value.length || 0) + '-cove-' + (uniforms.cove?.value.length || 0)
                  : 0)
      }
      table.set(key, mat)
    }
    if (spec) {
      const base = new T.Color(spec[1])
      color.r /= base.r
      color.g /= base.g
      color.b /= base.b
    }
    const value = { mat: table.get(key), color, type }
    values.set(desc, value)
    return value
  }
  function dispose() {
    map.dispose()
    uniforms.labImage?.value.dispose()
    uniforms.lightVolume.value.dispose()
    uniforms.diffuseReturn.value.dispose()
    for (const mat of table.values()) mat.dispose()
  }
  // Printed objects and textiles receive the same local light and
  // contact shading as the timber, metal and plaster next to them.
  function surface(mat) {
    mat.onBeforeCompile = (shader) => shade(shader, uniforms, 0, false, 'print')
    mat.customProgramCacheKey = () => 'hall-ink'
  }
  return { find, uniforms, dispose, surface, aperture }
}
