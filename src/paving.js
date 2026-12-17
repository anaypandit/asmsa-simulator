import { formerPaving } from './frontage.js'
import { planted, soilStations } from './plaza-walk.js'
import { entryBeds } from './pine-entry.js'
import { bankGrass, verge, gutter } from './pine-walls.js'
import { district, border } from './valley.js'
import * as T from 'three'
import {
  TAU,
  random,
  trees,
  cars,
  tables,
  paths,
  roads,
  crossings,
  widths,
  lots,
  buildings,
} from './campus.js'
import { halfWidth, halfDepth } from './elevation.js'
import { plazaPoint, terrainBed } from './landings.js'
import { cicAxis } from './layout.js'
import { landscape, ridges } from './relief.js'
import {
  drives,
  cedarLines,
  lowerPavement,
  medianIslands,
  lotApron,
  channel,
  boulevardGrass,
  warningPads,
  apronEdge,
  lawnPanels,
  mulchBeds,
  hardscape,
  parkingRows,
  rings,
  plazaCentre,
} from './grounds.js'
import { paint, stroke, circle, plot, blur } from './paint.js'

function area(g, line, color) {
  g.beginPath()
  for (const [x, z] of line) g.lineTo(x, z)
  g.closePath()
  g.fillStyle = color
  g.fill()
}
function joints(g, line) {
  let next = 1.04
  for (let j = 1; j < line.length; j++) {
    const [x, z] = line[j - 1],
      [u, v] = line[j]
    const len = Math.hypot(u - x, v - z)
    for (; next < len; next += 2.66) {
      plot(
        g,
        x + ((u - x) * next) / len,
        z + ((v - z) * next) / len,
        -Math.atan2(v - z, u - x),
        0.051,
        line.width - 0.03,
        '#4b443973',
      )
    }
    next -= len
  }
}

// Both the overview and the perspective ground material use these polygons.
// Only the high-resolution material gets aggregate, joints and painted lines.
export function paving(g, diagram = false) {
  g.lineJoin = g.lineCap = 'round'
  const asphalt = diagram ? '#c3cabc' : '#6a6c6b'
  const stone = diagram ? '#fff9e8' : '#dad3c5'
  const concrete = diagram ? '#f6f0df' : '#d5cbbb'
  for (const [x, z, w, d, a] of lots) plot(g, x, z, a, w, d, diagram ? '#cdd1c2' : '#777774')
  for (const line of drives) stroke(g, line, asphalt, line.width)
  area(g, formerPaving, asphalt)
  area(g, lowerPavement, diagram ? '#c3cabc' : '#626568')
  if (!diagram)
    for (const [x, z, count, a, pitch = 2.83] of parkingRows) {
      g.save()
      g.translate(x, z)
      g.rotate(-a)
      for (let j = 0; j <= count; j++) plot(g, (j - count * 0.5) * pitch, 0, 0, 0.114, 5.06, '#e6e4d3')
      g.restore()
    }
  for (const [i, road] of roads.entries()) {
    // Pine, Cedar and Whittington have curbs. Alumni Lane and the
    // entrance to Pine Terrace have different shoulders.
    const edge = [2.68, 3.294, 3.16, 0.66, 1.01][i]
    stroke(g, road, stone, widths[i] + edge)
    if (!diagram) stroke(g, road, '#a29e92', widths[i] + 0.41)
  }
  if (!diagram) {
    area(g, channel, stone)
    g.strokeStyle = stone
    g.lineWidth = 2.4
    g.stroke()
  }
  for (const [j, line] of hardscape.entries()) {
    area(g, line, concrete)
    if (!diagram && j !== 9) {
      g.save()
      g.clip()
      g.translate(...line[0])
      g.rotate(j >= 7 ? -0.1165 : j === 5 ? -0.524 : 0)
      for (let k = -12; k <= 12; k++) {
        plot(g, k * 3.06, 0, 0, 0.045, 90, '#56483164')
        plot(g, 0, k * 3.06, 0, 90, 0.045, '#56483164')
      }
      g.restore()
    }
  }
  for (const line of [...medianIslands, ...entryBeds]) {
    area(g, line, diagram ? '#ede6d5' : entryBeds.includes(line) ? '#d7ceba' : '#bcb6af')
    g.strokeStyle = stone
    g.lineWidth = 0.263
    g.stroke()
    if (!diagram) {
      g.save()
      g.clip()
      const gravel = random(18)
      const xx = line.map((p) => p[0]),
        zz = line.map((p) => p[1])
      const x = Math.min(...xx),
        z = Math.min(...zz),
        w = Math.max(...xx) - x,
        h = Math.max(...zz) - z
      for (let j = 0; j < w * h * 12; j++)
        circle(
          g,
          x + gravel() * w,
          z + gravel() * h,
          0.073 + gravel() * 0.05,
          gravel() > 0.47 ? '#877b675e' : '#fff7e28c',
        )
      g.restore()
    }
  }
  for (const [x, z, a] of tables) if (x > 0) plot(g, x, z, a, 2.39, 2.327, concrete)
  for (const line of mulchBeds) area(g, line, diagram ? '#91ae70' : '#73543d')
  if (!diagram) {
    g.save()
    // Worn grass in the July aerial. Vary the edge, leaving the paths clear.
    const wear = random(271)
    g.translate(-61.1, 0.97)
    g.scale(1.97, 0.75)
    const patch = g.createRadialGradient(0, 0, 1, 0, 0, 6.1)
    patch.addColorStop(0, '#cfae80e0')
    patch.addColorStop(0.56, '#dbbc91d3')
    patch.addColorStop(0.77, '#d4b78dbb')
    patch.addColorStop(1, '#d0b47800')
    circle(g, 0, 0, 6.1, patch)
    for (let i = 0; i < 330; i++) {
      const t = wear() * TAU,
        r = 5.86 * Math.sqrt(wear())
      circle(
        g,
        Math.cos(t) * r,
        Math.sin(t) * r,
        0.08 + wear() * 0.6,
        wear() < 0.56 ? '#b89a7334' : '#f2d5ac3b',
      )
    }
    g.restore()
  }
  for (const [j, panel] of lawnPanels.entries()) {
    // The inner turf island has a rounded edge. Leave the wall-side
    // corners on the other panel square.
    if (j) {
      area(g, panel, diagram ? '#b5d395' : '#91a855')
      continue
    }
    const mid = ([a, b], [x, z]) => [(a + x) * 0.5, (b + z) * 0.5]
    g.beginPath()
    g.moveTo(...mid(panel[0], panel.at(-1)))
    for (const [k, p] of panel.entries()) g.quadraticCurveTo(...p, ...mid(p, panel[(k + 1) % panel.length]))
    g.fillStyle = diagram ? '#b5d395' : '#91a855'
    g.fill()
  }
  // Paint a shared border first so paths can meet without dark rings.
  const visible = paths.filter((l) => l.width > 0)
  if (!diagram) for (const l of visible) stroke(g, l, '#625c4266', l.width + 0.21)
  for (const l of visible) stroke(g, l, stone, l.width + (diagram ? 0.19 : 0))
  if (!diagram) for (const l of visible) joints(g, l)
  // Reconnect side streets over the curb stripes.
  for (const line of drives.slice(0, 6)) stroke(g, line, asphalt, line.width)
  for (const [i, line] of roads.entries()) stroke(g, line, asphalt, widths[i])
  area(g, channel, asphalt)
  area(g, gutter, asphalt)
  area(g, lotApron, stone)
  for (const lawn of [bankGrass, verge, ...boulevardGrass]) area(g, lawn, diagram ? '#b5d395' : '#859c51')
  if (!diagram) {
    for (const [i, line] of roads.entries()) {
      g.save()
      const strip = new Path2D()
      for (const p of line) strip.lineTo(...p)
      // The wheel tracks are intentionally subtle and continuous through bends.
      g.strokeStyle = '#292d3115'
      g.lineWidth = widths[i] - 0.5
      g.stroke(strip)
      g.strokeStyle = '#a9a49d22'
      g.lineWidth = widths[i] - 0.98
      g.stroke(strip)
      if (i === 1) {
        for (const shoulder of cedarLines) stroke(g, shoulder, '#e1dfd2', 0.134)
        const lanes = line.slice(0, -2)
        stroke(g, lanes, '#dcb257', 0.322)
        stroke(g, lanes, '#656665', 0.119)
      }
      if (i === 2 || i === 0) {
        const stripe =
          i === 2 ? [[142.12, -55.4], ...line.slice(5)] : line.slice(0, -1).concat([[139.65, 8.69]])
        stroke(g, stripe, '#dbb759', 0.34)
        stroke(g, stripe, '#676565', 0.128)
      }
      g.restore()
    }
  }
  for (const [x, z, a, span, width] of crossings) {
    g.save()
    g.translate(x, z)
    g.rotate(-a)
    const n = Math.floor(span / 0.92)
    for (let j = 0; j < n; j++)
      plot(g, 0, ((j + 0.5 - n * 0.5) * span) / n, 0, width, 0.47, diagram ? '#fdfcf5' : '#eeeadd')
    g.restore()
  }
  if (!diagram) {
    stroke(g, apronEdge, '#d19a39', 0.163)
    for (const pad of [
      ...warningPads,
      [141.37, 16.02, 1.69, 1.72, 0.64],
      [141.16, 20.63, 1.69, 1.72, 0.64],
    ]) {
      plot(g, ...pad, '#e9b955')
    }
  }
  circle(g, 0, 0, 9.91, concrete)
  circle(g, 0, 0, 9.65, stone)
  for (const l of rings) stroke(g, l, diagram ? '#bfae97' : '#af9981', 0.47)
  circle(g, ...plazaCentre, 4.44, diagram ? stone : '#b0a18f')
  circle(g, ...plazaCentre, 4.01, concrete)
  if (!diagram) {
    // A second arc of square pavers marks the head of the stairs.
    for (let i = 0; i <= 13; i++) {
      const a = -1.17 + i * 0.139
      plot(g, ...plazaPoint(6.409, a), cicAxis.a - a, 0.569, 0.587, '#a3988d')
    }
    for (let i = 0; i < 22; i++) {
      const theta = (i * TAU) / 22
      plot(
        g,
        plazaCentre[0] + Math.cos(theta) * 4.32,
        plazaCentre[1] + Math.sin(theta) * 4.32,
        -theta,
        0.56,
        0.27,
        '#786d62',
      )
    }
    for (let i = -8; i <= 8; i++) {
      const theta = (i * TAU) / 32
      plot(g, Math.cos(theta) * 9.37, Math.sin(theta) * 9.37, -theta, 1.01, 0.047, '#675e50a8')
    }
    for (const [x, z, h, r] of trees) {
      blur(g, x, z, r * 1.29, '#142619a6')
      circle(g, x, z, h > 8 ? 0.71 : 0.67, '#6a503c')
      blur(g, x, z, 0.92, '#362827de')
    }
    for (const { x, z, w, d, a } of buildings) {
      for (let n = 20; n > 0; n--) plot(g, x, z, a, w + 0.012 * n * n, d + 0.012 * n * n, '#1f211d0c')
    }
    for (const { x, z, w, d, a } of cars) {
      for (let n = 9; n > 0; n--) plot(g, x, z, a, w + n * 0.11, d + n * 0.11, '#11111718')
    }
  }
}

export function terrain(scene, low) {
  const city = district(scene, low)
  const rnd = random(498)
  const map = paint(low ? 2048 : 4096, low ? 1472 : 2944, (g, w, h) => {
    g.scale(w / (2 * halfWidth), h / (2 * halfDepth))
    g.translate(halfWidth, halfDepth)
    g.fillStyle = '#829950'
    g.fillRect(-halfWidth, -halfDepth, halfWidth * 2, halfDepth * 2)
    for (let i = 0; i < 2600; i++) {
      const x = (rnd() - 0.5) * halfWidth * 2,
        z = (rnd() - 0.5) * halfDepth * 2
      blur(g, x, z, 2 + rnd() * 12, rnd() < 0.49 ? '#eddf872b' : '#28553333')
    }
    g.save()
    g.rotate(0.09)
    for (let i = -99; i < 166; i += 4.9) {
      g.fillStyle = '#4451280d'
      g.fillRect(i, -47, 2.45, 107)
    }
    g.restore()
    paving(g)
    border(g, city)
  })
  const noise = paint(512, 512, (g, w) => {
    const data = g.createImageData(w, w)
    // Different scales of gravel, smaller grass and leaves. Mipmapping
    // keeps surface texture from shimmering at shallow viewing angles.
    for (let j = 0; j < data.data.length; j += 4) {
      const n = rnd(),
        f = rnd()
      const value = 191 + n * 64
      data.data[j] = value
      data.data[j + 1] = f * 255
      data.data[j + 2] = rnd() < 0.035 ? rnd() * 255 : 128
      data.data[j + 3] = 255
    }
    g.putImageData(data, 0, 0)
  })
  noise.colorSpace = T.NoColorSpace
  noise.wrapS = noise.wrapT = T.RepeatWrapping
  const mat = new T.MeshLambertMaterial({ map })
  mat.onBeforeCompile = (s) => {
    s.uniforms.grit = { value: noise }
    s.fragmentShader =
      'uniform sampler2D grit;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        vec2 metre = vMapUv * vec2(416.,288.);
        vec3 speck = texture2D(grit,metre*.226).rgb;
        vec3 dirt = texture2D(grit,metre*.037).rgb;
        float lawn = smoothstep(.02,.084,diffuseColor.g - diffuseColor.r);
        float tone = 1. + (speck.r-.875)*1.18 + (dirt.r-.875)*.5;
        tone += (speck.b-.5)*.5;
        tone += lawn*((dirt.g-.5)*.27+(speck.g-.5)*.54);
        diffuseColor.rgb *= tone;`,
      )
  }
  landscape(scene, mat, terrainBed, low)
  plantingBank(scene, mat)
  ridges(scene)
  return map.image
}

// Carry the exact same albedo and granular surface over the top of the
// retaining wall. The other side of the wall is the lower, paved turn.
function plantingBank(scene, mat) {
  const attrs = [],
    uv = []
  function tri(vertices) {
    for (const [x, y, z] of vertices) {
      attrs.push(x, y, z)
      uv.push(0.5 + x / (2 * halfWidth), 0.5 - z / (2 * halfDepth))
    }
  }
  for (const { vertices } of planted) tri(vertices)
  function skirt(a, b) {
    const c = [a[0], a[1] - 1.498, a[2]],
      d = [b[0], b[1] - 1.498, b[2]]
    tri([a, b, c])
    tri([c, b, d])
    tri([b, a, c])
    tri([b, c, d])
  }
  for (let i = 1; i < soilStations.length; i++) skirt(soilStations[i - 1][1], soilStations[i][1])
  skirt(...soilStations[0])
  skirt(...soilStations.at(-1))
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(attrs, 3))
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geometry.computeVertexNormals()
  const mesh = new T.Mesh(geometry, mat)
  mesh.receiveShadow = true
  scene.add(mesh)
}
