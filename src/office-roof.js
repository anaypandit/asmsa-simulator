// The low edges drain toward the upper lawn. The bright break in
// the aerial returns includes the narrow projecting channel. The
// roof surface ends at its inner lip. All elevations are NAVD88.
export const officeEave = {
  start: -12.27,
  end: 13.36,
  line: -5.724,
  height: (u, v) => 214.405 + 0.0017 * u + 0.08586 * v,
}
export const lobbyEave = {
  start: -1.021,
  end: 8.885,
  line: 29.018,
  height: (_, z) => 212.109 + 0.08349 * z,
}
export const officeSpacing = 0.4064
export const officePipes = [-10.09, -7.716, -3.493, 1.611, 7.29, 12.39]
export const officeElbow = [-5.074, 212.845]
export const roofVent = [-5.306, -3.315, 0.172]
const casing = '#555963'
const seam = '#89868b'

// The outer face catches light as one continuous fold. Build its
// return and shadowed bottom separately, leaving the channel open.
function trough(F, { start, end, line, height }) {
  const rim = (u) => height(u, line)
  const edge = (u, [reach, level]) => [u, line - reach, rim(u) + level]
  const profile = [
    [-0.002, -0.019],
    [0.022, -0.03],
    [0.022, -0.142],
    [0.171, -0.142],
    [0.187, -0.022],
    [0.174, -0.005],
    [0.202, -0.003],
    [0.209, -0.027],
    [0.193, -0.164],
    [-0.002, -0.164],
  ]
  const colors = ['#605f64', '#494850', '#514e50', '#605c5f', seam, '#a4a5a9', seam, '#86858b', '#6a696a']
  for (const [i, c] of colors.entries()) {
    const a = profile[i],
      b = profile[i + 1]
    F.face([edge(start, a), edge(end, a), edge(end, b), edge(start, b)], c)
  }
  for (const u of [start + 0.008, end - 0.008])
    F.box(u - 0.011, u + 0.011, line - 0.203, line + 0.002, rim(u) - 0.164, rim(u) - 0.005, seam)
  for (let i = 0, n = Math.ceil((end - start) / 1.227); i < n; i++) {
    const u = start + ((end - start) * (i + 0.5)) / n
    F.box(u - 0.023, u + 0.023, line - 0.186, line + 0.005, rim(u) - 0.063, rim(u) - 0.052, '#636167')
  }
}

// Two photos resolve a short white penetration and a much lower
// dark spot alongside. The projected positions constrain the first
// to the upper pan. The exact boot profile and purpose are unknown.
function vent({ part }) {
  const [u, v, h] = roofVent
  const roof = officeEave.height(u, v)
  part(u, v, roof + 0.011, 0.179, 0.169, 0.038, '#615f65', undefined, 0, 'cyl')
  part(u, v, roof + 0.033, 0.1, 0.1, 0.043, '#535156', undefined, 0, 'cyl')
  part(u, v, roof + (h + 0.046) * 0.5, 0.078, 0.078, h - 0.046, '#e0dfda', undefined, 0, 'cyl')
  part(u, v, roof + h + 0.001, 0.061, 0.061, 0.004, '#434044', undefined, 0, 'cyl')
  const next = v - 0.253
  part(u, next, officeEave.height(u, next) + 0.013, 0.117, 0.13, 0.038, '#5b595e', undefined, 0, 'cyl')
}

function join(F, eave, u, origin) {
  const v = eave.line - 0.107,
    y = eave.height(u, eave.line)
  const knee = y - 0.427
  const joint = [u, v, knee]
  F.bar(origin, joint, 0.133, casing)
  F.box(u - 0.067, u + 0.067, v - 0.066, v + 0.066, knee - 0.064, y - 0.145, casing)
  F.box(u - 0.081, u + 0.081, v - 0.079, v + 0.079, y - 0.213, y - 0.161, '#696870')
}

export function officeDrainage(F, G) {
  trough(F, officeEave)
  trough(G, lobbyEave)
  vent(F)
  for (const u of officePipes) {
    const [v, y] = officeElbow
    join(F, officeEave, u, [u, v, y])
    // An offset below each corrugated upper panel clears the
    // brick and sill. Two small straps return to the wall.
    const w = v - 0.158
    F.box(u - 0.068, u + 0.068, v - 0.065, v + 0.066, 210.996, y + 0.069, casing)
    F.bar([u, v, 211.054], [u, w, 210.886], 0.132, casing)
    F.box(u - 0.068, u + 0.068, w - 0.066, w + 0.066, 206.081, 210.944, casing)
    for (const low of [206.82, 209.846]) {
      F.box(u - 0.079, u + 0.079, w - 0.078, w + 0.075, low, low + 0.042, '#79787c')
      F.box(u - 0.031, u + 0.031, w + 0.072, -4.919, low + 0.009, low + 0.033, '#58575c')
    }
    F.box(u - 0.112, u + 0.112, w - 0.113, w + 0.108, 205.681, 206.128, '#9b8d7b')
    F.box(u - 0.087, u + 0.087, w - 0.085, w + 0.085, 206.085, 206.187, '#75716a')
  }
  for (const [x, z] of [
    [0.144, 29.622],
    [5.845, 29.56],
  ]) {
    const v = z - 0.103
    G.box(x - 0.076, x + 0.076, v - 0.069, v + 0.069, 205.41, 213.753, casing)
    join(G, lobbyEave, x, [x, v, 213.686])
  }
}
