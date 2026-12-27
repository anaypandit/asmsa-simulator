import { frame, half } from './model.js'

const trim = 'metal #515150',
  satin = 'metal #b4b3ac',
  shadow = '#22282b',
  edge = 'metal #dad7cd',
  lit = 'glow #ffedc4'
const offset = (r, e) => Math.cos(e.yaw) * (r.x - e.x) - Math.sin(e.yaw) * (r.z - e.z)

// Centre the fittings on the car, not the doorway. The two differ
// substantially on the Academic plan, which uses side-opening doors.
function linedWall(f, w, H, finish, rear) {
  const n = Math.max(2, Math.round(w / 0.758))
  f.box(0, H / 2, 0, w, H, 0.048, trim)
  for (let i = 0; i < n; i++) {
    const x = w * ((i + 0.5) / n - 0.5)
    f.box(x, 0.558, 0.026, w / n - 0.007, 0.803, 0.022, satin)
    f.box(x, (1.008 + H) / 2, 0.026, w / n - 0.007, H - 1.028, 0.022, finish)
  }
  f.box(0, 0.146, 0.039, w, 0.019, 0.025, edge)
  f.box(0, 0.992, 0.039, w, 0.032, 0.027, trim)
  f.box(0, 0.968, 0.039, w, 0.015, 0.023, edge)
  if (rear) {
    f.box(0, 1.689, 0.05, w - 0.252, 1.078, 0.023, trim)
    f.mirror(0, 1.689, 0.069, w - 0.282, 1.048)
  }
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.175)
    f.rod([x, 0.913, 0.036], [x, 0.913, 0.136], 0.032, trim)
    f.rod([x, 0.913, 0.136], [x - s * 0.071, 0.913, 0.136], 0.042, edge)
  }
  f.rod([-w / 2 + 0.174, 0.913, 0.136], [w / 2 - 0.174, 0.913, 0.136], 0.041, satin)
  f.block(0, 0.071, w, 0.144, 0.959, 0, 0, 'rail')
}

function keypad(f, labels, here) {
  const rows = Math.ceil(labels.length / 2),
    mid = 1.267
  f.box(0, 1.318, 0, 0.336, 1.094, 0.022, trim)
  f.box(0, 1.318, 0.014, 0.307, 1.052, 0.012, satin)
  f.box(0, 1.686, 0.021, 0.249, 0.167, 0.012, shadow)
  f.label(0, 1.686, 0.029, 0.208, 0.152, here, null, '#ffdfa2', 0, true)
  for (let i = 0; i < labels.length; i++) {
    const x = ((i % 2) - 0.5) * 0.14,
      y = mid + 0.117 * ((rows - 1) / 2 - Math.floor(i / 2))
    f.cylinder(x, y, 0.026, 0.077, 0.017, 0.077, here === labels[i] ? lit : trim, 0, half)
    f.cylinder(x, y, 0.036, 0.057, 0.017, 0.057, shadow, 0, half)
    f.label(x, y, 0.046, 0.049, 0.043, labels[i], null, '#faf4e8', 0, true)
  }
  for (let i = 0; i < 3; i++) f.box(0, 0.891 + 0.019 * i, 0.022, 0.156, 0.006, 0.008, trim)
}
export function cabInterior(model, r) {
  const e = r.elevator
  const f = frame(model, e.x, e.z, e.yaw, 0, r)
  const turn = Math.abs(Math.sin(e.yaw)) > 0.7
  const W = (turn ? r.d : r.w) - 0.231,
    D = (turn ? r.w : r.d) - 0.23
  const H = 2.592,
    dx = offset(r, e)
  const car = f.at(dx, -0.118 - D / 2)
  const finish = e.line ? 'oak #98755b' : e.landing.startsWith('lift-') ? 'plaster #b8ae98' : 'oak #ad8256'
  const level = model.floor.label
  car.box(0, H + 0.035, 0, W + 0.097, 0.09, D + 0.094, satin)
  car.box(0, H - 0.014, 0, W - 0.114, 0.024, D - 0.121, trim)
  car.box(0, H - 0.032, 0, W - 0.19, 0.022, D - 0.207, 'glow #fff4db')
  for (let i = -1; i <= 1; i++) car.box((i * (W - 0.19)) / 4, H - 0.05, 0, 0.019, 0.02, D - 0.18, satin)
  car.box(0, H - 0.048, 0, W - 0.108, 0.024, 0.023, satin)
  car.light(0, H - 0.136, 0, W - 0.154, D - 0.224)
  linedWall(car.at(0, -D / 2), W, H, finish, true)
  for (const s of [-1, 1]) {
    linedWall(car.at((s * W) / 2, 0, -s * half), D - 0.061, H, finish)
    const start = e.width / 2 + 0.04
    const width = W / 2 + s * dx - start
    const x = s * (start + width / 2)
    f.box(x, H / 2, -0.117, width, H, 0.024, satin)
    f.box(x, 0.082, -0.133, width, 0.164, 0.028, trim)
  }
  f.box(dx, (e.head + H) / 2, -0.123, W, H - e.head, 0.027, satin)
  keypad(f.at(-e.width / 2 - 0.32, -0.141, Math.PI), e.labels, level)
  // Aim through the actual aperture from the rear of the car.
  f.target(dx * 0.51, -D * 0.698 - 0.06, Math.atan2(-dx * 0.51, D * 0.72 + 0.617), 0.093)
}

function casing(f, e, level, face) {
  const w = e.width,
    H = e.head
  for (const s of [-1, 1]) {
    f.box(s * (w / 2 + 0.038), H / 2, 0, 0.084, H, 0.327, trim)
    f.box(s * (w / 2 + 0.043), H / 2, 0.168, 0.079, H, 0.029, satin)
    f.box(s * (w / 2 + 0.024), H / 2, -0.17, 0.048, H, 0.022, edge)
    f.box(s * (w / 2 + 0.083), H / 2, 0.187, 0.009, H, 0.013, edge)
  }
  f.box(0, H + 0.052, 0, w + 0.182, 0.114, 0.343, satin)
  f.box(0, H - 0.008, 0, w + 0.066, 0.018, 0.266, trim)
  f.box(0, 0.008, 0, w + 0.157, 0.017, 0.318, satin)
  for (const u of [-0.112, -0.061, 0.061, 0.112]) f.box(0, 0.018, u, w + 0.052, 0.004, 0.013, trim)
  f.box(-w / 2 - 0.317, 1.172, 0.109, 0.144, 0.392, 0.121, trim)
  f.box(0, H + 0.244, 0.109, 0.482, 0.166, 0.125, trim)
  const buttons = f.at(-w / 2 - 0.317, 0.171)
  buttons.box(0, 1.172, 0, 0.172, 0.421, 0.036, trim)
  buttons.box(0, 1.172, 0.021, 0.152, 0.389, 0.019, satin)
  const order = e.labels.indexOf(level)
  for (const sign of [-1, 1]) {
    if ((!order && sign < 0) || (order === e.labels.length - 1 && sign > 0)) continue
    const h = 1.172 + sign * 0.082
    buttons.cylinder(0, h, 0.039, 0.082, 0.017, 0.082, trim, 0, half)
    buttons.cylinder(0, h, 0.049, 0.068, 0.012, 0.068, lit, 0, half)
    buttons.label(0, h, 0.059, 0.05, 0.043, sign > 0 ? '▲' : '▼', null, '#473429')
  }
  f.box(0, H + 0.244, face, 0.512, 0.191, 0.048, trim)
  f.box(0, H + 0.244, face + 0.026, 0.495, 0.176, 0.016, shadow)
  f.label(
    0,
    H + 0.244,
    face + 0.037,
    0.447,
    0.155,
    (e.line ? e.line + '   ·   ' : '') + level,
    null,
    '#ffdda1',
    0,
    true,
  )
}
export function liftStops(model, rooms) {
  for (const r of model.floor.rooms) {
    if (!r.elevator) continue
    const e = r.elevator,
      landing = rooms.find((q) => q.id === e.landing)
    const inside = rooms.includes(r)
    if (landing) {
      const hall = frame(model, e.x, e.z, e.yaw, 0, landing)
      if (r.kind !== 'admin-lift') casing(hall, e, model.floor.label, 0.181)
      hall.action(0, 1.063, 'floors', e.line ? 'Take elevator ' + e.line : 'Take elevator', r.id, Math.PI)
    }
    if (inside) {
      const car = frame(model, e.x, e.z, e.yaw, 0, r)
      car.action(0, -0.716, 'floors', 'Choose a floor', r.id)
    }
  }
}
