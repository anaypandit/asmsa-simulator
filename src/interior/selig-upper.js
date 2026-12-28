import { frame, half } from './model.js'
import { westLeaf } from '../selig-stair.js'
import { steel } from './furniture.js'

// The diagram fixes the ordering of doors. The long view from the
// east landing constrains their offsets, ceiling grid and cross section.
// Only the two nearest door surrounds have both corners in full view.
export const upperHall = { rear: -0.896, lawn: 1.032, end: 12.375, stair: 14.125 }
const T = 2.329,
  first = 13.19,
  pitch = 0.6096,
  mid = 0.068
const wall = 'plaster #f1f0ec',
  skirt = 'stone #635d56',
  enamel = 'metal #e7e4df'

function exitFace(ctx, w, h) {
  ctx.fillStyle = '#f6faff'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#08b589'
  ctx.font = 'bold ' + Math.round(h * 1.094) + 'px Arial, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.save()
  ctx.translate(w * 0.532, h * 0.556)
  ctx.scale(0.52, 1)
  ctx.fillText('EXIT', 0, 0, w * 1.404)
  ctx.restore()
  ctx.fillStyle = '#11ae90'
  ctx.beginPath()
  for (const [x, y] of [
    [0.087, 0.403],
    [0.143, 0.403],
    [0.09, 0.504],
    [0.143, 0.606],
    [0.087, 0.606],
    [0.035, 0.504],
  ])
    ctx.lineTo(x * w, y * h)
  ctx.fill()
}
function overheadSign(g, x) {
  const s = g.at(x - 0.023, mid, half)
  s.box(0, T - 0.109, 0, 0.32, 0.216, 0.042, 'metal #686b6e')
  s.box(0, T - 0.002, 0, 0.118, 0.028, 0.061, 'metal #555756')
  for (const dir of [-1, 1]) {
    const f = s.at(0, dir * 0.021, dir === 1 ? 0 : Math.PI)
    f.panel(0, T - 0.11, 0.002, 0.308, 0.206, 'selig-lit-exit', exitFace, 0, 0, true)
    f.box(0, T - 0.216, 0.002, 0.008, 0.005, 0.003, 'glow #ea8277')
  }
}
function ceiling(g, x0, x1, bay) {
  const center = (x0 + x1) / 2,
    width = x1 - x0
  const { lawn, rear } = upperHall
  // Stop the acoustical ceiling above the first tread, clear of the
  // ascending flight. Its vertical edge meets the higher stair ceiling.
  g.box(center, T + 0.03, mid, width, 0.06, lawn - rear - 0.14, 'plaster #ecebe7')
  g.block(center, mid, width, lawn - rear - 0.149, T + 0.065, 0, T, 'soffit')
  if (bay) {
    const H = g.room.height
    g.box(x1 - 0.035, (H + T) / 2, mid, 0.07, H - T, lawn - rear - 0.136, wall)
    g.block(x1 - 0.035, mid, 0.07, lawn - rear - 0.136, H, 0, T, 'soffit')
  }
  const lobby = g.model.floor.rooms.find((r) => r.selig === 'lift')
  const over = (x) => (x > lobby.x0 && x < lobby.x1 ? frame(g.model, 0, 0, 0, 0, lobby) : g)
  for (let j = -2; j < 51; j++) {
    const x = first - j * pitch
    if (x + pitch / 2 >= x0 && x + pitch / 2 < x1)
      g.box(x + pitch / 2, T - 0.001, mid, 0.008, 0.005, 1.796, '#bdbdbb')
    if (x < x0 || x > x1) continue
    if (j % 4 === 0) {
      g.box(x, T - 0.002, mid, 0.597, 0.014, 0.599, 'metal #aaa9a5')
      over(x).box(x, T - 0.013, mid, 0.57, 0.006, 0.556, 'glow #fffcfb')
      g.light(x, T - 0.084, mid, 3.872, 1.565, '#fffdfb', 'panel')
    }
    if (j % 8 === 2) {
      const r = g.at(x, -0.492)
      r.cyl(0, T - 0.006, 0, 0.051, 0.015, '#d1d2ce')
      r.cyl(0, T - 0.032, 0, 0.01, 0.051, steel)
      r.cyl(0, T - 0.057, 0, 0.027, 0.009, 'metal #96938c')
    }
  }
  for (const s of [-1, 1]) g.box(center, T - 0.001, mid + (s * pitch) / 2, width, 0.005, 0.008, '#bdbdbb')
  for (const x of [14.365, 0.168, -16.125]) if (x >= x0 && x < x1) overheadSign(over(x), x)
  if (!bay) {
    for (const x of [first - pitch, first - pitch * 2.746, -4.498]) {
      const r = g.at(x, mid)
      r.cyl(0, T - 0.018, 0, 0.145, 0.037, '#deded7')
      r.cyl(0, T - 0.04, 0, 0.092, 0.031, '#e3e2df')
      r.cyl(0, T - 0.056, 0, 0.063, 0.009, '#b7b7b2')
      r.cyl(0, T - 0.062, 0, 0.049, 0.007, '#eeefeb')
    }
  }
}
function stoneFloor(g, x0, x1) {
  const center = (x0 + x1) / 2,
    width = x1 - x0
  const joint = 'metal #aca290'
  for (const s of [-1, 1]) {
    g.box(center, 0.003, mid + s * 0.775, width, 0.006, 0.257, 'sealed #8e8a81')
    g.box(center, 0.005, mid + s * 0.645, width, 0.005, 0.007, joint)
  }
  g.box(center, 0.002, mid, width, 0.003, 0.004, joint)
  for (let k = 0; k < 23; k++) {
    const x = 12.87 - k * 1.524
    if (x > x0 && x <= x1) g.box(x, 0.002, mid, 0.004, 0.003, 1.283, joint)
  }
}

function marker(g) {
  const q = g.at(14.455, 0.927, half)
  const level = g.model.floor.label
  q.box(0, 1.523, -0.01, 0.134, 0.178, 0.02, '#303031')
  q.panel(0, 1.552, 0.002, 0.113, 0.096, 'selig-level-' + level, (ctx, w, h) => {
    ctx.font = Math.round(h * 0.94) + 'px Arial, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#ffffff'
    ctx.fillText(level, w / 2, h * 0.532)
  })
  q.label(0, 1.476, 0.001, 0.092, 0.031, 'LEVEL ' + level, null, '#ffffff')
}
function pier(g, x, z, w, d, material = wall) {
  g.box(x, T * 0.5, z, w, T, d, material)
  g.box(x, 0.063, z, w + 0.012, 0.126, d + 0.014, skirt)
  g.block(x, z, w + 0.012, d + 0.014, T, 0, 0, 'wall')
}
function cabinet(g, x, y, z, dir) {
  const f = g.at(x, z, dir, y)
  f.box(0, 0, 0, 0.484, 0.974, 0.102, enamel)
  f.box(0, 0, 0.051, 0.441, 0.93, 0.014, '#85857e')
  f.box(0, 0, 0.059, 0.429, 0.916, 0.018, '#e5e1db')
  f.box(0, 0.156, 0.069, 0.202, 0.41, 0.004, 'metal #575e5d')
  f.box(0, 0.156, 0.072, 0.191, 0.399, 0.003, 'glass #8c969e')
  for (const s of [-1, 1]) f.box(-0.163, s * 0.064, 0.081, 0.014, 0.011, 0.031, steel)
  f.box(-0.163, 0, 0.099, 0.012, 0.136, 0.017, steel)
  f.block(0, 0, 0.486, 0.149, 0.5 + y, 0, y - 0.486, 'wall')
}

function plates(g) {
  const doors = g.model.openings.filter((d) => d.from === g.room.id && d.residenceTrim)
  for (const d of doors) {
    const north = d.z < 0
    const q = g.at(d.x, d.z, north ? 0 : Math.PI)
    // Placards reflect a room type only. Door numbers and residents
    // are not inferred from this one view.
    const label = d.to.startsWith('wash') ? 'Bath' : d.to.startsWith('storage') ? 'Storage' : 'Room'
    const s = ['n1', 'n4', 'n5', 's0', 's2'].includes(d.to.slice(-2)) ? -1 : 1
    const p = q.at(s * (d.w / 2 + (north ? 0.158 : 0.194)), 0.098)
    p.box(0, 1.509, -0.01, 0.171, 0.184, 0.026, '#504f52')
    p.box(0, 1.484, 0.004, 0.164, 0.095, 0.004, '#727174')
    p.label(-0.033, 1.572, 0.01, 0.085, 0.035, label, null, '#fdfdfd')
  }
}

function endDoor(g) {
  const door = g.model.openings.find((d) => d.seligLevel != null)
  const q = g.at(door.x + 0.115, door.z, half)
  q.box(0, 1.138, -0.017, 1.584, 2.306, 0.024, 'plaster #939598')
  q.box(0, 1.085, 0, 1.309, 2.17, 0.081, '#767571')
  q.box(0, 1.059, 0.036, door.w - 0.063, 2.111, 0.057, 'metal #535b64')
  for (const { x, y, w, h } of westLeaf) {
    q.box(x, y, 0.063, w + 0.034, h + 0.034, 0.014, '#424749')
    q.box(x, y, 0.072, w, h, 0.011, 'metal #656e77')
    q.box(x, y, 0.081, w - 0.032, h - 0.032, 0.013, 'metal #565f6c')
  }
  q.box(0, 0.957, 0.077, 0.912, 0.105, 0.067, 'metal #343435')
  q.box(0, 0.966, 0.135, 0.841, 0.061, 0.067, 'metal #bebbb3')
  q.block(0, 0.049, 1.309, 0.16, 2.17, 0, 0, 'wall')
}
export function residentialHall(f) {
  const { model, room } = f
  const g = frame(model, 0, 0, 0, 0, room)
  const bay = room.hallBay
  const x0 = room.x0,
    x1 = bay ? 14.51 : room.x1
  ceiling(g, x0, x1, bay)
  stoneFloor(g, x0, x1)
  plates(g)
  if (bay) {
    pier(g, 14.276, 1.148, 0.24, 0.427)
    // The short painted return masks the edge of the first handrail.
    pier(g, 14.406, 1.081, 0.059, 0.524, 'plaster #bbb6b5')
    // Approximate bounce off the stair landing and opposing reveals.
    g.light(14.232, 1.824, -0.314, 2.224, 0.997, '#fff8f5')
    g.light(13.622, 1.612, 0.679, 1.853, 1.494, '#fff8f0')
    marker(g)
    return
  }
  // The pairs rise behind, and clear of, the door surrounds. The
  // spacing far down the corridor is estimated from the floor joints.
  for (const x of [11.734, 8.321, 3.236, -3.004, -7.192, -11.017]) {
    for (const s of [-1, 1]) {
      if (x === 3.236 && s > 0) continue
      // Move the estimated lawn-side pier clear of the storage jamb.
      const center = x === -3.004 && s > 0 ? -2.851 : x - 0.1175
      pier(g, center, mid + s * 0.812, 0.235, 0.173)
    }
  }
  cabinet(g, 10.593, 0.818, -0.776, 0)
  cabinet(g, 0.643, 0.88, 1.271, Math.PI)
  endDoor(g)
  g.target(upperHall.end - 1.99, 0.073, -half, 0.066)
}
