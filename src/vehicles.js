import { world } from './layout.js'
import { surface } from './landings.js'

// Original, unbranded street scenery. A stable model and paint choice
// per stall keeps the day, night, map and reflection passes in agreement.
// Width, length, height, wheelbase, wheel radius, rear and front corners
// of the glazing at belt and roof, and shoulder height. All in metres.
const profiles = [
  [1.823, 4.39, 1.47, 2.647, 0.318, -1.569, -0.896, 0.398, 1.145, 0.941], // sedan
  [1.87, 4.397, 1.679, 2.679, 0.348, -2.033, -1.712, 0.481, 1.21, 1.012], // SUV
  [1.787, 4.068, 1.516, 2.55, 0.312, -1.875, -1.449, 0.399, 1.162, 0.935], // hatch
  [1.82, 4.405, 1.553, 2.69, 0.325, -2.028, -1.575, 0.355, 1.092, 0.959], // wagon
  [1.861, 4.414, 1.701, 2.798, 0.347, -0.649, -0.562, 0.544, 1.217, 1.063], // short truck
]
const finishes = [
  '#912c21',
  '#e3e8e7',
  '#486d7c',
  '#36434c',
  '#f0efeb',
  '#92a1aa',
  '#415e7b',
  '#d4d5d3',
  '#24394b',
  '#908d87',
  '#303035',
  '#c7c6c4',
  '#59605f',
  '#9c403b',
  '#eff0ef',
  '#444343',
  '#44635c',
  '#d4dde0',
  '#6e7174',
  '#d3c4ae',
]
export function parkedCar(x, z, a, profile) {
  const code = Math.imul(Math.round(x * 937), 139879) ^ Math.imul(Math.round(z * 716), -458789)
  const type = profile ?? [0, 0, 1, 1, 2, 0, 3, 1, 4, 3][(code >>> 3) % 10]
  const [w, d, h] = profiles[type]
  return {
    x,
    z,
    a,
    y: surface(x, z),
    w: w + 0.076,
    d,
    h,
    type,
    paint: finishes[(code >>> 11) % finishes.length],
  }
}
// Fit the body to all four contact patches, including crossfall.
// Independent tire positions account for residual changes in surface.
export function suspension(car) {
  const [w, , , span, r] = profiles[car.type]
  const dx = w / 2 - 0.107,
    dz = span / 2
  const wheels = []
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      const u = s * dx,
        v = t * dz
      const [x, z] = world(car, u, v)
      wheels.push({ u, v, s, y: surface(x, z) })
    }
  const [a, b, c, d] = wheels.map((p) => p.y)
  const y = (a + b + c + d) * 0.25
  const roll = Math.atan((c + d - a - b) / (4 * dx)),
    pitch = -Math.atan((b + d - a - c) / (4 * dz))
  const cr = Math.cos(roll),
    sr = Math.sin(roll),
    cp = Math.cos(pitch),
    sp = Math.sin(pitch)
  const point = (u, v, h) => {
    const right = u * cr - h * sr,
      up = u * sr + h * cr
    const [x, z] = world(car, right, up * sp + v * cp)
    return [x, y + cp * up - sp * v, z]
  }
  return { wheels, r, pitch, roll, point }
}

const black = '#202325',
  alloy = '#c6c7c6'
export function vehicles(art, cars, preview = null) {
  const { shape, poly, beam, darkGlass } = art
  for (const car of cars) {
    const { a, type, paint } = car
    const [width, length, H, span, r, back, rear, front, nose, belt] = profiles[type]
    const { wheels, pitch, roll, point: p } = suspension(car)
    const W = width / 2,
      D = length / 2,
      L = span / 2
    const truck = type === 4,
      tall = type === 1 || truck
    const arc = r + 0.053,
      edge = belt - 0.103,
      middle = tall ? 0.261 : 0.206
    const face = (pts, c, mat) =>
      poly(
        pts.map((k) => p(...k)),
        c,
        mat,
      )
    const line = (from, to, size, c) => beam(p(...from), p(...to), size, c)
    const box = (u, v, y, w, d, h, c) => shape('box', ...p(u, v, y), w, h, d, c, a, undefined, pitch, roll)
    const panel = (d1, d2, c, mat) => face([d1[0], d1[1], d2[1], d2[0]], c, mat)
    const row = (w, v, h) => [
      [-w, v, h],
      [w, v, h],
    ]
    // Rubber, rim, hub and five spokes. The center of each wheel
    // follows its local grade even where the asphalt is slightly crowned.
    for (const { u, v, s, y } of wheels) {
      const center = p(u, v, r)
      const adjust = y + r - 0.009 - center[1]
      function onRim(d, dh = 0, dv = 0) {
        const q = p(u + s * d, v + dv, r + dh)
        q[1] += adjust
        return q
      }
      for (const [d, radius, thickness, tint] of [
        [0, r, 0.208, '#202123'],
        [0.101, r * 0.697, 0.018, alloy],
        [0.113, r * 0.575, 0.012, '#414448'],
        [0.123, 0.076, 0.02, '#a1a5a7'],
      ]) {
        shape(
          'cyl',
          ...onRim(d),
          2 * radius,
          thickness,
          2 * radius,
          tint,
          a,
          undefined,
          pitch,
          roll + Math.PI / 2,
        )
      }
      for (let j = 0; j < 5; j++) {
        const q = (j * 2 * Math.PI) / 5
        const spoke = (k, b) => onRim(0.124, Math.sin(q + b) * r * k, Math.cos(q + b) * r * k)
        poly(
          [spoke(0.155, -0.419), spoke(0.636, -0.142), spoke(0.636, 0.142), spoke(0.155, 0.419)],
          '#b5babd',
        )
      }
    }
    box(0, 0, 0.324, width - 0.451, length - 0.292, 0.178, black)
    const trim = tall ? '#434746' : paint
    for (const s of [-1, 1]) {
      // Wheel openings are cut into the sides, with dark recessed wells.
      const points = [[-D + 0.132, middle + 0.077]]
      for (const t of [-1, 1]) {
        const hub = t * L
        const arch = [[hub - arc, middle]]
        for (let i = 0; i <= 8; i++) {
          const q = (Math.PI * i) / 8
          arch.push([hub - arc * Math.cos(q), r + arc * Math.sin(q)])
        }
        arch.push([hub + arc, middle])
        points.push(...arch)
        for (let i = 1; i < arch.length; i++) {
          const [v, h] = arch[i - 1],
            [w, k] = arch[i]
          panel(
            [
              [s * (W - 0.183), v, h],
              [s * (W + 0.008), v, h],
            ],
            [
              [s * (W - 0.183), w, k],
              [s * (W + 0.008), w, k],
            ],
            black,
          )
          const lip = ([m, n]) => [s * (W + 0.012), m, n]
          line(lip(arch[i - 1]), lip(arch[i]), tall ? 0.041 : 0.025, trim)
        }
      }
      points.push([D - 0.159, middle + 0.057])
      for (let i = 1; i < points.length; i++) {
        const edgeAt = ([v, h]) => [
          [s * W, v, h],
          [s * W, v, edge],
        ]
        const [v, h] = points[i - 1],
          [w, k] = points[i]
        if (w > v + 0.001) panel(edgeAt([v, h]), edgeAt([w, k]), paint)
        if (w > v + 0.759) box(s * W, (v + w) * 0.5, middle + 0.038, 0.029, w - v, 0.079, trim)
      }
      const shoulder = (v, h = belt) => [
        [s * W, v, edge],
        [s * (W - 0.062), v, h],
      ]
      const aft = -D + 0.132,
        fore = D - 0.159,
        hood = belt - 0.046
      panel(shoulder(aft), shoulder(nose), paint)
      panel(shoulder(nose), shoulder(fore, hood), paint)
      // Angled bumper corners carry the lights around the body.
      for (const t of [-1, 1]) {
        const v = t < 0 ? aft : fore
        const y = middle + (t === 1 ? 0.057 : 0.077)
        const end = D * t,
          high = t < 0 ? belt - 0.014 : hood - 0.065
        const lip = t === 1 ? '#d6e5e5' : '#a32b28'
        panel(
          [
            [s * W, v, y],
            [s * W, v, edge],
          ],
          [
            [s * (W - 0.183), end, y + 0.018],
            [s * (W - 0.183), end, high - 0.11],
          ],
          paint,
        )
        panel(
          shoulder(v, t < 0 ? belt : hood),
          [
            [s * (W - 0.183), end, high - 0.11],
            [s * (W - 0.183), end, high],
          ],
          paint,
        )
        face(
          [
            [s * (W - 0.183), end, high],
            [s * (W - 0.062), v, t < 0 ? belt : hood],
            [s * (W - 0.183), v, t < 0 ? belt : hood],
          ],
          paint,
        )
        line([s * (W + 0.006), v, edge - 0.047], [s * (W - 0.171), end, high - 0.096], 0.098, lip)
        box(s * (W - 0.344), end, high - 0.103, 0.337, 0.027, 0.137, lip)
        box(
          s * (W - 0.336),
          end + t * 0.014,
          high - 0.074,
          0.299,
          0.021,
          0.033,
          t < 0 ? '#f46549' : '#f4f4e5',
        )
        box(s * (W - 0.211), end + t * 0.018, high - 0.124, 0.047, 0.021, 0.078, '#d99245')
      }
      // Recessed hints of panel seams and handles below the side glass.
      for (const v of truck ? [-0.491, 0.826] : [-0.053, 0.864]) {
        line(
          [s * (W + 0.004), v, edge - 0.012],
          [s * (W + 0.004), v - 0.047, middle + 0.104],
          0.011,
          '#42464a',
        )
      }
      for (const v of truck ? [-0.296] : [-0.831, 0.158]) {
        box(s * (W + 0.005), v, edge - 0.06, 0.021, 0.203, 0.053, '#33373a')
        box(s * (W + 0.026), v - 0.013, edge - 0.046, 0.024, 0.183, 0.033, alloy)
      }
    }
    // Short faceted hoods, trunk lids and inset grilles.
    const cowl = W - 0.062
    for (const t of [-1, 1]) {
      const isRear = t < 0,
        v = t * D,
        offset = isRear ? 0.132 : 0.159
      const y = middle + (isRear ? 0.077 : 0.057),
        hi = isRear ? belt - 0.014 : belt - 0.111
      const band = hi - 0.11
      panel(row(W - 0.183, v, y + 0.018), row(W - 0.183, v, band), paint)
      panel(row(W - 0.183, v, band), row(W - 0.183, v, hi), paint)
      box(0, v, y + 0.07, width - 0.319, 0.039, 0.104, black)
      box(0, v + t * 0.018, y + 0.139, width - 0.392, 0.044, 0.024, alloy)
      if (!isRear) {
        box(0, v + 0.011, hi - 0.144, 0.751, 0.041, 0.213, '#222426')
        for (let j = 0; j < 3; j++)
          box(0, v + 0.034, hi - 0.074 - j * 0.054, 0.702, 0.023, 0.014, '#8c9493')
        box(0, v + 0.013, y + 0.148, 0.916, 0.037, 0.104, black)
      } else {
        box(0, v - 0.019, hi - 0.084, 0.744, 0.031, 0.037, alloy)
        box(0, v - 0.031, hi - 0.111, 0.125, 0.034, 0.068, '#3a4244')
      }
      const plate = isRear ? hi - 0.256 : y + 0.214
      box(0, v + t * 0.022, plate, 0.357, 0.028, 0.178, '#364045')
      box(0, v + t * 0.041, plate, 0.313, 0.019, 0.148, '#e3e6e3')
      box(0, v + t * 0.053, plate + 0.049, 0.301, 0.012, 0.022, '#547288')
      const end = t * (D - offset)
      panel(row(W - 0.183, v, hi), row(W - 0.183, end, isRear ? belt : belt - 0.046), paint)
      const near = isRear ? back : nose
      panel(row(cowl, end, isRear ? belt : belt - 0.046), row(cowl, near, belt), paint)
      if (truck && isRear) {
        box(0, -1.422, belt + 0.018, width - 0.383, 1.131, 0.042, '#35393d')
        for (let j = -4; j < 5; j++) box(j * 0.137, -1.398, belt + 0.049, 0.035, 1.081, 0.016, '#535657')
        for (const s of [-1, 1]) box(s * (cowl - 0.016), -1.388, belt + 0.067, 0.113, 1.496, 0.147, paint)
        box(0, -2.091, belt + 0.065, width - 0.208, 0.153, 0.118, paint)
      }
    }

    const cap = W - (type === 0 ? 0.236 : 0.196)
    const top = H - 0.066,
      wind = '#2b414e'
    const roofRear = rear + 0.133,
      roofFront = front - 0.097
    panel(row(cap, rear, top), row(cap - 0.084, roofRear, H), paint)
    panel(row(cap - 0.084, roofRear, H), row(cap - 0.084, roofFront, H), paint)
    panel(row(cap - 0.084, roofFront, H), row(cap, front, top), paint)
    for (const s of [-1, 1]) {
      const sb = [s * cowl, back, belt],
        sf = [s * cowl, nose, belt]
      const tb = [s * cap, rear, top],
        tf = [s * cap, front, top]
      const b = [s * (cap - 0.084), roofRear, H],
        f = [s * (cap - 0.084), roofFront, H]
      face([sb, sf, tf, tb], wind, darkGlass)
      face([tb, b, f, tf], paint)
      line(sb, sf, 0.045, '#b9bdb9')
      line(tb, tf, 0.064, paint)
      for (const [p, q] of [
        [sb, tb],
        [sf, tf],
      ])
        line(p, q, 0.081, paint)
      // Dark center post with a narrow quarter light on longer roofs.
      if (!truck) line([s * cowl, -0.056, belt], [s * cap, -0.146, top], 0.089, black)
      if (type === 1 || type === 3) {
        line([s * cowl, -1.057, belt], [s * cap, -1.073, top], 0.075, black)
        for (const v of [roofRear + 0.208, roofFront - 0.154])
          box(s * (cap - 0.106), v, H + 0.023, 0.084, 0.159, 0.083, black)
        box(
          s * (cap - 0.106),
          (roofRear + roofFront) * 0.5,
          H + 0.067,
          0.068,
          roofFront - roofRear - 0.109,
          0.048,
          alloy,
        )
      }
      line([s * cowl, 0.808, belt + 0.055], [s * (W + 0.062), 0.827, belt + 0.12], 0.056, black)
      box(s * (W + 0.074), 0.848, belt + 0.14, 0.175, 0.144, 0.099, paint)
      box(s * (W + 0.079), 0.766, belt + 0.146, 0.134, 0.021, 0.071, '#55707b')
    }
    for (const [v, z] of [
      [back, rear],
      [nose, front],
    ]) {
      panel(row(cowl, v, belt), row(cap, z, top), wind, darkGlass)
      line(...row(cowl, v, belt), 0.049, black)
      line(...row(cap, z, top), 0.055, paint)
    }
    if (type !== 0 && type !== 4) {
      box(0, rear, top + 0.028, 2 * cap + 0.056, 0.188, 0.054, paint)
      box(0, rear - 0.098, top + 0.014, 0.31, 0.026, 0.034, '#a72f25')
    }
  }
  art.flush(preview)
}
