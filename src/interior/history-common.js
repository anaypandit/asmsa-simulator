import { mounted } from './mounts.js'
import { frame, half, seed } from './model.js'
import { returnStair } from './stairs.js'
import { residential } from './history-life.js'
import { learning } from './history-learning.js'
import { storage } from './history-archive.js'
import { cedarDetail } from './history-cedar.js'
import { diningRooms } from './history-dining.js'
import { ink, planter, book } from './furniture.js'
import {
  brass,
  bronze,
  walnut,
  oakTrim,
  stone,
  plaster,
  plaque,
  clock,
  bench,
  pendant,
  dado,
  trimFloor,
  print,
  sides,
  lamp,
} from './history-details.js'

function corridor(f, w, d, H) {
  const j = f.room.era
  const color = ['#78918a', '#aa8d73', '#738181', '#7a9081', '#988674', '#74868a', '#7d8f85'][j - 1]
  const pine = f.room.building === 'pine' && j > 3
  dado(f, pine ? '#a76151' : color)
  for (const s of sides) {
    if (pine) {
      const x = (w / 2 - 0.617) * s
      f.box(x, 0.002, 0, 0.559, 0.004, d - 0.019, 'tile #8198ae')
      for (let i = 0; i < 23; i++)
        f.box(x, 0.005, (i - 11) * 1.538, 0.314, 0.003, 0.314, i % 3 ? 'tile #b2bcc2' : 'tile #485975')
    }
    const u = w * 0.5 - 0.165
    f.box(s * u, 0.002, 0, 0.103, 0.004, d - 0.018, 'stone #787563')
    f.box(s * (u - 0.121), 0.002, 0, 0.023, 0.004, d - 0.018, '#866b50')
  }
  const n = Math.ceil(d / 3.78)
  for (let i = 0; i < n; i++) {
    const z = d * ((i + 0.5) / n - 0.5)
    const g = f.at(0, z)
    if (j <= 3) pendant(g, H, 0.431, 0.21)
    else {
      g.box(0, H - 0.054, 0, 0.384, 0.093, 1.262, bronze)
      g.box(0, H - 0.108, 0, 0.324, 0.042, 1.192, 'glow #fff6df')
      for (const s of sides) g.box(0, H - 0.131, s * 0.433, 0.338, 0.009, 0.036, brass)
      g.light(0, H - 0.16, 0, 2.616, 0.872)
    }
    if (i && i % 2 === 0) {
      const h = H - 0.109
      g.box(0, h, 0, w - 0.119, 0.187, 0.218, 'plaster #e0d3bd')
      for (const s of sides) {
        g.box(0, h - 0.072, 0.114 * s, w - 0.147, 0.022, 0.018, bronze)
        g.box((w * 0.5 - 0.159) * s, 0.5 * (H + 2.413), 0, 0.157, H - 2.413, 0.216, stone)
      }
    }
  }
  if (d > 14) {
    const sign = f.at(0, 1.81, 0, H - 0.337)
    for (const x of sides) sign.cyl(x * 0.548, 0.205, 0, 0.012, 0.329, brass)
    sign.box(0, 0, 0, 1.367, 0.212, 0.046, '#384d48')
    for (const s of sides)
      sign.label(
        0,
        0,
        s * 0.025,
        1.277,
        0.168,
        'Floor ' + j + '   ·   ' + f.room.name,
        null,
        '#f3dfba',
        s < 0 ? Math.PI : 0,
      )
  }
  f.target(0.086, d * 0.5 - 2.143, Math.PI - 0.021, 0.109)
}

function passage(f, w, d) {
  const code = f.room.id.split('-').slice(1).join('-')
  if (code === 'bridge') {
    // A glazed side of the former connector faces Pine Street.
    for (const s of sides) f.box(0, 0.002, s * (d / 2 - 0.326), w - 0.22, 0.003, 0.085, oakTrim)
    const g = f.at(-w / 2 + 0.122, 0, half)
    for (const z of [-2.817, 0, 2.817]) print(g.at(z, 0, 0, 1.626), 1.437, 1.078, z ? 1 : 0)
    bench(g.at(0, 0.324), 1.969)
    f.target(0.254, d / 2 - 1.034, Math.PI + 0.028, 0.154)
    return
  }
  dado(f, '#839183')
  if (w > 4.32) {
    for (const s of sides) {
      const g = f.at(s * (w / 2 - 0.132), 0, -s * half)
      if (code === 'cedar-link' && s === 1) continue
      bench(g.at(0, 0.316), Math.min(2.129, d * 0.441))
      print(g.at(0, 0, 0, 1.614), 1.607, 0.881, s > 0 ? 1 : 0)
      if (d > 9) {
        for (const k of sides) bench(g.at(k * 3.44, 0.316), 2.019)
      }
    }
  }
  f.target(0, 1.011 - d * 0.5, 0.061, 0.151)
}
function elevator(f, w, d, H) {
  const g = f.at(0, -d / 2 + 0.128)
  const h = Math.min(H - 0.241, 2.744)
  g.box(0, h / 2, 0.05, 2.435, h, 0.132, stone)
  g.box(0, 1.126, 0.125, 1.758, 2.247, 0.029, ink)
  for (const s of sides) {
    g.box(s * 0.405, 1.088, 0.151, 0.799, 2.172, 0.051, 'metal #978976')
    for (let j = 0; j < 3; j++) g.box(s * (0.143 + 0.189 * j), 1.093, 0.178, 0.012, 2.148, 0.006, bronze)
    g.box(0.914 * s, 1.126, 0.146, 0.113, 2.242, 0.149, bronze)
    g.box(0.996 * s, 1.105, 0.168, 0.047, 2.193, 0.111, brass)
    g.box(0.496 * s, 0.141, 0.179, 0.621, 0.234, 0.016, bronze)
  }
  g.box(0, 2.231, 0.166, 2.061, 0.131, 0.114, bronze)
  g.box(0, 0.009, 0.224, 1.866, 0.018, 0.174, brass)
  plaque(g.at(0, 0.132, 0, h - 0.209), 1.021, 'Floor ' + f.room.era, 0.226, 'stone')
  g.box(1.115, 1.124, 0.127, 0.107, 0.318, 0.062, brass)
  for (const h of [1.058, 1.194]) g.cylinder(1.115, h, 0.164, 0.052, 0.016, 0.052, ink, 0, half)
  g.block(0, 0.123, 2.429, 0.214, h)
  g.action(0, 1.221, 'floors', 'View historical floors')
  for (const s of sides) {
    if (w > 6) {
      bench(g.at(s * w * 0.338, 0.398), 1.463, 'fabric #6c5452')
      print(g.at(s * w * 0.338, 0.019, 0, 1.599), 1.119, 0.788, s < 0 ? 2 : 0)
    } else planter(g.at(s * (w / 2 - 0.617), 0.431), 1.245, 13)
  }
  f.target(0.251, d * 0.5 - 0.47, Math.PI + 0.093, 0.119)
}

// These aligned shafts are reconstructed with a level half-landing
// and two flights per floor. Their dimensions are illustrative.
function galleryStair(f, w, d, H) {
  const pine = f.room.building === 'pine'
  const g = pine ? f.at(0.186, 0, half) : f.at(0, 1.627)
  const width = pine ? 2.828 : 3.284
  const span = pine ? d : w
  const rise = f.room.up?.rise
  const end = pine ? 4.656 : 4.487
  const steps = 11,
    travel = 2.904
  returnStair(g, { w: width, travel, land: 1.317, steps, metal: 'metal #77644e', tread: stone })
  const turn = g.at(0, -end + 0.14)
  if (rise) {
    // Infill the shared open-tread geometry with closed stone risers.
    const h = rise / (2 * steps)
    for (const s of sides)
      for (let i = 0; i < steps; i++) {
        const y = (s < 0 ? 0 : rise / 2) + (i + 0.5) * h
        const z = (s < 0 ? 0 : -travel) + s * ((i * travel) / steps + 0.019)
        g.box(s * width * 0.25, y, z, width * 0.5 - 0.105, h + 0.003, 0.033, 'stone #bea78b')
      }
    const next = f.room.up.label
    plaque(turn.at(0, 0, 0, rise / 2 + 0.877), 1.154, 'Floor ' + next, 0.239)
    for (const s of sides) {
      const light = mounted(g.at(s * (span * 0.5 - 0.131), -3.512, -s * half, rise / 2 + 0.845), 0.0275)
      light.box(0, 0, 0, 0.187, 0.516, 0.055, bronze)
      light.cyl(0, 0.038, 0.074, 0.121, 0.304, 'glow #ffe6bb')
      for (const y of [-0.13, 0.209]) light.cyl(0, y, 0.074, 0.154, 0.039, brass)
      light.light(0, 0, 0.161, 2.298, 0.687)
    }
  }
  const home = g.at(0, pine ? 2.053 : 0.558)
  pendant(home, H, 0.447, 0.224)
  if (pine) {
    plaque(g.at(0, 4.154, Math.PI, 1.803), 1.732, 'Floor ' + f.room.era, 0.286)
    // Keep the frame on the solid side of the landing, clear of
    // the two openings into the wings.
    print(g.at(1.582, 3.285, -half, 1.503), 1.072, 0.733, 2)
  }
  g.target(
    pine ? -0.065 : rise ? -0.448 : 0.384,
    pine ? 3.361 : 0.735,
    Math.PI + (pine ? 0.011 : rise ? -0.041 : 0.022),
    rise ? -0.022 : pine ? 0.372 : 0.605,
  )
}

// The small southern flight ends at a gallery door. This remains a
// floor selector without claiming a route through the closed tower.
function towerLanding(f, d) {
  const g = f.at(0, -d / 2 + 0.108)
  const height = 0.576,
    run = 1.185,
    first = 0.817,
    gap = 1.738
  const stair = g.at(0, first + run / 2)
  const rise = (p, depth, sample) =>
    f.model.rises.push({ x: p.x, z: p.z, w: gap, d: depth, a: p.a, height, sample })
  rise(g.at(0, first * 0.5), first + 0.008)
  rise(stair, run, (_, v) => (height / 4) * Math.max(1, Math.min(4, Math.ceil(2 - (4 * v) / run))))
  g.box(0, height * 0.5, first * 0.5, gap, height, first, stone)
  for (let i = 0; i < 4; i++) {
    const h = height - (i * height) / 4,
      z = first + ((i + 0.5) * run) / 4
    g.box(0, h * 0.5, z, gap, h, run / 4, stone)
    g.box(0, h - 0.008, z + 0.122, gap - 0.104, 0.019, 0.037, bronze)
  }
  for (const s of sides) {
    const side = g.at(s * gap * 0.5, 0)
    for (const z of [0.064, first, first + run]) {
      const y = z > first ? 0 : height
      side.box(0, y + 0.488, z, 0.05, 0.977, 0.049, bronze)
    }
    for (const y of [0.473, 0.966]) {
      side.rod([0, y + height, 0.061], [0, y + height, first], 0.04, brass)
      side.rod([0, y + height, first], [0, y, first + run], 0.04, brass)
    }
    side.block(0, (first + run) * 0.5, 0.072, first + run, 1.565)
  }
  g.box(0, 1.641, 0.03, 1.806, 2.384, 0.064, walnut)
  for (const s of sides) {
    g.box(0.388 * s, 1.603, 0.071, 0.754, 2.034, 0.022, oakTrim)
    g.box(0.388 * s, 1.149, 0.087, 0.619, 0.866, 0.029, walnut)
    g.box(0.388 * s, 2.083, 0.087, 0.618, 0.859, 0.03, '#99a49c')
    g.box(0.388 * s, 1.632, 0.132, 0.679, 0.082, 0.066, brass)
  }
  plaque(g.at(0, 0.077, 0, 2.732), 1.365, 'Floor guide', 0.176, 'wood')
  g.action(0, 0.514, 'floors', 'View historical floors')
  f.target(0.042, d / 2 - 0.532, Math.PI + 0.019, 0.234)
}
function medallion(f, r) {
  // Inlaid stone rings and eight alternating wedges.
  f.cyl(0, 0.003, 0, 2 * r, 0.005, 'stone #5e6657')
  f.cyl(0, 0.006, 0, 1.906 * r, 0.004, 'stone #d8bf93')
  f.cyl(0, 0.009, 0, 1.763 * r, 0.004, 'stone #907558')
  f.cyl(0, 0.012, 0, 1.68 * r, 0.004, 'stone #d1bfa2')
  for (let i = 0; i < 8; i++) {
    const g = f.at(0, 0, (i * Math.PI) / 4)
    const tip = [0, 0.016, r * (i % 2 ? 0.616 : 0.785)],
      base = [0, 0.016, 0]
    for (const s of sides)
      g.poly([tip, base, [s * r * 0.127, 0.016, r * 0.231]], s > 0 ? 'stone #995d43' : 'stone #526459')
  }
}

function lobby(f, w, d, H) {
  const a = w / 2,
    b = d / 2
  trimFloor(f, w, d, 'stone #635c4d')
  medallion(f, 1.372)
  pendant(f, H, 1.054, 0.503)
  for (const s of sides) {
    const g = f.at(s * (a - 0.132), 0, -s * half)
    g.box(0, 0.585, 0, d - 0.206, 1.157, 0.08, 'stone #aa9173')
    g.box(0, 1.166, 0.034, d - 0.217, 0.092, 0.109, walnut)
    g.box(0, 0.119, 0.044, d - 0.219, 0.227, 0.089, 'stone #745d48')
    g.box(0, H - 0.194, 0, d - 0.231, 0.33, 0.201, 'plaster #eadbbc')
    for (const z of [-2.833, 2.833]) {
      const p = g.at(z, 0.049)
      p.box(0, H / 2, 0, 0.387, H, 0.224, 'stone #d4c19e')
      p.box(0, 0.26, 0.046, 0.496, 0.52, 0.287, stone)
      for (const i of [-1, 0, 1]) p.box(i * 0.102, 1.795, 0.116, 0.049, 2.525, 0.036, '#b39c7b')
      p.box(0, H - 0.362, 0.066, 0.523, 0.306, 0.288, stone)
      p.box(0, H - 0.219, 0.084, 0.57, 0.059, 0.334, bronze)
      p.box(0, 1.869, 0.164, 0.142, 0.503, 0.095, bronze)
      p.cyl(0, 2.034, 0.229, 0.144, 0.362, 'glow #fff2c6')
      for (const y of [1.862, 2.211]) p.cyl(0, y, 0.229, 0.169, 0.031, brass)
      p.light(0, 2.032, 0.302, 1.829, 0.515)
    }
    for (const y of [H - 0.466, H - 0.282]) g.box(0, y, 0.117, d - 0.214, 0.044, 0.086, brass)
    if (s > 0) {
      const desk = g.at(0, 1.131)
      desk.box(0, 0.516, 0, 3.395, 1.024, 0.724, walnut)
      for (let j = -2; j <= 2; j++) {
        desk.box(j * 0.661, 0.525, 0.358, 0.619, 0.792, 0.042, oakTrim)
        desk.box(j * 0.661, 0.525, 0.382, 0.543, 0.723, 0.011, walnut)
      }
      desk.box(0, 0.134, 0.38, 3.436, 0.163, 0.076, walnut)
      desk.box(0, 1.038, 0, 3.569, 0.083, 0.869, stone)
      desk.block(0, -0.297, 3.6, 1.477, 1.335)
      desk.rod([-1.55, 0.243, 0.475], [1.55, 0.243, 0.475], 0.041, brass)
      for (const x of [-1.432, 0, 1.432]) desk.rod([x, 0.241, 0.348], [x, 0.241, 0.477], 0.034, brass)
      lamp(desk.at(-1.214, 0, 0, 1.079))
      book(desk.at(0.364, 0.113, 0.162, 1.08), 0.317, '#675046', 0.037, 0.24)
      plaque(g.at(0, 0.079, 0, 2.146), 3.492, 'Residential Life', 0.403)
      clock(g.at(0, 0.074, 0, 2.814), 0.523)
    } else {
      bench(g.at(0, 0.462), 3.391, 'fabric #69453a')
      print(g.at(0, 0.011, 0, 1.996), 2.025, 1.185)
    }
    for (const k of sides) planter(f.at(s * (a - 0.913), k * (b - 0.806)), 1.445, 11)
    const beam = f.at(0, s * (b - 0.206), s > 0 ? Math.PI : 0)
    beam.box(0, H - 0.207, 0, w - 0.173, 0.414, 0.237, plaster)
    beam.box(0, H - 0.422, 0.023, w - 0.143, 0.067, 0.276, stone)
    if (s < 0) plaque(beam.at(0, 0.127, 0, H - 0.207), 2.618, 'Whittington Avenue', 0.281)
    for (const x of [-1.771, 1.771]) pendant(f.at(x, s * 1.988), H, 0.445, 0.312)
  }
  f.target(-0.996, b - 0.491, Math.PI - 0.471, 0.163)
}

// The historical links join distinct reconstructions. A pair of
// recessed timber doors obscures the neighbouring, solid shell behind
// the link until the simulator switches to the adjoining building.
function connectorDoors(f) {
  const { model, room } = f
  for (const { route, x, z, a, h, w, from } of model.openings) {
    if (!route || from !== room.id) continue
    const door = frame(model, x, z, a, 0, room)
    for (const s of sides) {
      const leaf = door.at(s * w * 0.25, 0.019)
      const inner = w * 0.5 - 0.121
      leaf.box(0, h * 0.5, 0, inner, h - 0.216, 0.009, walnut)
      leaf.box(0, 0.625, 0.007, inner - 0.103, 0.688, 0.015, oakTrim)
      leaf.box(0, 0.625, 0.016, inner - 0.172, 0.622, 0.012, walnut)
      leaf.box(0, 1.799, 0.012, inner - 0.156, 1.067, 0.021, brass)
      leaf.box(0, 1.799, 0.026, inner - 0.211, 1.019, 0.015, '#9bad9e')
      for (const k of [-1, 0, 1]) leaf.box(0, 1.799 + k * 0.25, 0.036, inner - 0.204, 0.023, 0.009, bronze)
    }
  }
}
function shades(f) {
  const { model, room } = f
  const pantry = room.kind === 'hist-kitchen' || room.kind === 'hist-servery'
  const random = seed([room.id, room.building])
  const lounge = room.kind === 'hist-sitting'
  if (!pantry && !lounge && room.kind !== 'hist-twin') return
  for (const pane of model.windows) {
    if (pane.room !== room.id) continue
    if (pantry && pane.head > 2.5) continue // leave the gallery doors visible
    const { x, z, a, w, head, base } = pane
    const clip = pantry ? 0.658 + random() * 0.056 : lounge ? 0.376 : 0.093 + random() * 0.249
    const shadeHeight = (head - base) * clip
    const g = frame(model, x, z, a, 0, room)
    const n = Math.ceil(w / 2.672)
    // Rolled canvas shades with a slender weighted bar at the hem.
    g.box(0, head + 0.022, 0.141, w + 0.114, 0.088, 0.093, bronze)
    for (let i = 0; i < n; i++) {
      const p = g.at(w * ((i + 0.5) / n - 0.5), 0.162)
      p.box(
        0,
        head - shadeHeight / 2,
        0,
        w / n - 0.032,
        shadeHeight,
        0.017,
        'fabric ' + (pantry ? '#d1c9ae' : '#dacfb3'),
      )
      p.box(0, head - shadeHeight, 0.009, w / n - 0.023, 0.037, 0.028, '#b6a88e')
      p.cyl(w / n / 2 - 0.053, head - 0.339, 0.031, 0.006, 0.663, '#d1bb91')
    }
  }
}
export function decorate(f, w, d, H) {
  // Fit desks and teaching walls inside the shallower part of stepped bays.
  if (f.room.setback) {
    // Follow the alcove rather than leaving a slot behind the bed.
    // This low seat represents the inferred joinery beneath the light.
    if (f.room.kind === 'hist-twin' && f.room.setback > 0.348) {
      const returns = f.room.points.filter(([x]) => x === f.room.x1).map(([, z]) => z)
      const len = returns[1] - returns[0] - 0.212
      const depth = f.room.setback - 0.098
      const seat = f.at((returns[0] + returns[1]) / 2 - f.room.z, -d / 2 + depth / 2 + 0.102)
      seat.box(0, 0.214, 0, len, 0.423, depth, walnut)
      seat.box(0, 0.431, 0, len, 0.065, depth + 0.039, oakTrim)
      seat.soft(0, 0.502, 0, len - 0.038, 0.087, depth - 0.029, 'fabric #657367')
      seat.block(0, 0, len, depth, 0.546)
    }
    d -= f.room.setback
    f = f.at(0, f.room.setback / 2)
  }
  if (f.room.building === 'pine') shades(f)
  if (f.model.floor.exits.some((e) => e.from === f.room.id && e.route)) connectorDoors(f)
  switch (f.room.kind.slice(5)) {
    case 'hall':
      corridor(f, w, d, H)
      break
    case 'pass':
      passage(f, w, d)
      break
    case 'lift':
      elevator(f, w, d, H)
      break
    case 'landing':
      towerLanding(f, d)
      break
    case 'stair':
      galleryStair(f, w, d, H)
      break
    case 'entry':
      lobby(f, w, d, H)
      break
    default:
      return (
        residential(f, w, d) ||
        learning(f, w, d) ||
        diningRooms(f, w, d, H) ||
        storage(f, w, d, H) ||
        cedarDetail(f, w, d, H)
      )
  }
  return true
}
