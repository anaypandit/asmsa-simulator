import * as T from 'three'
import { ground } from './elevation.js'
import { planFoot, lotPoint, lotSpaces, frontage, lights, chargers } from './little-pine.js'

// A schematic layer matching the amber Wellness Center illustration.
// The road, canopy, collision data and original survey all stay intact.
const edge = '#8a4b21',
  gold = '#ffc454',
  pale = '#fff4c3',
  dark = '#213740'
const parking = '#4b6873',
  center = '#506d76',
  lane = '#364f5d'
const metal = '#52656a',
  ev = '#47d9c3'
const mid = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t)
const shift = (p, h) => [p[0], p[1], p[2] + h]
export function parkingGeometry() {
  const vertices = [],
    colors = []
  const cache = new Map()
  function tri(p, q, r, ink) {
    let color = cache.get(ink)
    if (!color) {
      color = new T.Color(ink)
      cache.set(ink, color)
    }
    for (const pt of [p, r, q]) {
      const { x, y, z } = lotPoint(...pt)
      vertices.push(x, y, z)
      colors.push(color.r, color.g, color.b)
    }
  }
  function face(a, b, c, d, ink) {
    tri(a, b, c, ink)
    tri(c, d, a, ink)
  }
  function divide(a, b, max) {
    return Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / max))
  }
  // Split long stripes and curbs so they follow the same slope as the pad.
  function strip(a, b, c, d, ink, max = 2.25) {
    const nx = Math.max(divide(a, b, max), divide(d, c, max))
    const nz = Math.max(divide(a, d, max), divide(b, c, max))
    for (let j = 1; j <= nz; j++) {
      const e = mid(a, d, (j - 1) / nz),
        f = mid(b, c, (j - 1) / nz)
      const g = mid(b, c, j / nz),
        h = mid(a, d, j / nz)
      for (let i = 1; i <= nx; i++) {
        const u = (i - 1) / nx,
          v = i / nx
        face(mid(e, f, u), mid(e, f, v), mid(h, g, v), mid(h, g, u), ink)
      }
    }
  }
  function rect(x, z, w, d, y, ink) {
    strip([x, z, y], [x + w, z, y], [x + w, z + d, y], [x, z + d, y], ink)
  }
  function block(x, z, w, d, y, h, ink, lid = ink) {
    const ring = [
      [x - w / 2, z - d / 2, y],
      [x + w / 2, z - d / 2, y],
      [x + w / 2, z + d / 2, y],
      [x - w / 2, z + d / 2, y],
    ]
    for (let i = 0; i < 4; i++) {
      const a = ring[i],
        b = ring[(i + 1) % 4]
      strip(a, b, shift(b, h), shift(a, h), ink)
    }
    rect(x - w / 2, z - d / 2, w, d, y + h, lid)
  }
  function line(x, z, u, v, width, height, ink) {
    const r = (width * 0.5) / Math.hypot(u - x, v - z)
    const dx = (v - z) * r,
      dz = (x - u) * r
    strip(
      [x + dx, z + dz, height],
      [u + dx, v + dz, height],
      [u - dx, v - dz, height],
      [x - dx, z - dz, height],
      ink,
    )
  }
  // Main pad with a recess opposite the entrance. The outer 5-foot
  // strips end at the two curb ramps on the 30-foot driveway.
  for (const [z0, z1] of [
    [0, 6],
    [6, 18],
    [18, 36],
    [36, 54],
    [54, 72],
    [72, 90],
    [90, 102],
    [102, 111],
    [111, 120],
  ]) {
    strip([0, z0, 0], [frontage(z0), z0, 0], [frontage(z1), z1, 0], [0, z1, 0], lane)
  }
  rect(-3.27, 21.27, 3.27, 77.46, 0, lane)
  block(-3.27, 60, 0.56, 77.46, -1.8, 2.02, edge, gold)
  for (const [z, dir] of [
    [18, 1],
    [102, -1],
  ]) {
    const origin = [0, z + dir * 3.27, 0]
    const outer = (i, r = 3.27) => [
      -3.27 + r * Math.cos((i * Math.PI) / 24),
      z + dir * r * Math.sin((i * Math.PI) / 24),
      0,
    ]
    for (let i = 0; i < 12; i++) {
      const a = outer(i),
        b = outer(i + 1)
      tri(origin, a, b, lane)
      face(a, b, shift(b, 0.22), shift(a, 0.22), edge)
      face(
        shift(a, 0.22),
        shift(b, 0.22),
        shift(outer(i + 1, 3.81), 0.22),
        shift(outer(i, 3.81), 0.22),
        gold,
      )
    }
  }
  for (const [z, t] of [
    [0, 44],
    [74, 120],
  ]) {
    const a = [frontage(z), z, 0.11],
      b = [frontage(t), t, 0.11]
    const c = [b[0] + 5, t, 0.11],
      d = [a[0] + 5, z, 0.11]
    strip(a, d, c, b, '#e8bb78')
    strip(a, b, shift(b, -1.95), shift(a, -1.95), edge)
    strip(d, c, shift(c, -0.2), shift(d, -0.2), edge)
    for (let v = z + 5; v < t; v += 5) line(frontage(v), v, frontage(v) + 5, v, 0.089, 0.166, edge)
    const ramp = z === 0 ? 40.9 : 77.1
    rect(frontage(ramp) + 0.4, ramp - 1, 4.1, 2, 0.205, gold)
    for (let i = 0; i < 6; i++) rect(frontage(ramp) + 0.55 + i * 0.67, ramp - 0.82, 0.23, 1.67, 0.24, edge)
  }
  strip(
    [frontage(44), 44, 0.01],
    [frontage(44) + 5, 44, 0.01],
    [frontage(74) + 5, 74, 0.01],
    [frontage(74), 74, 0.01],
    lane,
  )
  // The roadside section is a cut face. Do not invent a grade transition
  // where the road in the older scan falls below the proposed entrance.
  for (let z = 0; z < 120; z += 3) {
    const a = [frontage(z) + 5, z, -0.09],
      b = [frontage(z + 3) + 5, z + 3, -0.09]
    const foot = (p) => {
      const { x, y, z } = lotPoint(...p)
      return shift(p, Math.min(-0.45, (ground(x, z) - y) / planFoot) - 0.28)
    }
    face(a, b, foot(b), foot(a), '#71442d')
  }
  // Stormwater bed beside the first row. Stone sizes are illustrative.
  for (let i = 0; i < 24; i++) {
    const at = (j, r = 7) => [
      91 + Math.sign(Math.cos((j * Math.PI) / 12)) * 14 + r * Math.cos((j * Math.PI) / 12),
      -8 + r * Math.sin((j * Math.PI) / 12),
      -0.22,
    ]
    const a = at(i),
      b = at(i + 1)
    tri([91, -8, -0.25], a, b, '#776445')
    face(a, b, shift(b, 0.56), shift(a, 0.56), edge)
    face(shift(a, 0.56), shift(b, 0.56), shift(at(i + 1, 7.5), 0.56), shift(at(i, 7.5), 0.56), gold)
  }
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 12; i++) {
      const x = 74 + i * 3.1 + Math.sin(i * j),
        z = -12.6 + j * 3 + Math.cos(i) * 0.72
      block(
        x,
        z,
        2.31,
        2.34,
        -0.5,
        0.66 + Math.sin(i + 3 * j) * 0.22,
        edge,
        (i + j) % 3 ? '#c99d56' : '#ffe3a1',
      )
    }
  // D1 and D2 use opposite exposed sides. D3 shows two rails, 3 ft high.
  for (const [v, low, high] of [
    [-0.5, -4, 0.4],
    [120.5, -0.7, 3.8],
  ]) {
    const end = frontage(v)
    block(end / 2, v, end, 1, low, high - low, edge, gold)
    for (let j = 0; j <= 14; j++) block((end * j) / 14, v, 0.235, 0.235, high, 3, dark)
    for (const h of [1.5, 3]) block(end / 2, v, end, 0.255, high + h - 0.13, 0.26, dark, pale)
  }
  // The middle island ends have quarter-rounds on a nine-foot radius.
  for (const dir of [-1, 1]) {
    const x = 52.23 + dir * 22.5
    block(x + 4.5 * dir, 60, 9, 18, 0, 0.34, edge, '#d29c4a')
    block(x + 9 * dir, 60, 0.48, 18, 0, 0.68, edge, gold)
    for (const side of [-1, 1]) {
      const z = 60 + 9 * side
      const curve = (k, r = 9) => [
        x + dir * r * Math.cos((k * Math.PI) / 20),
        z + side * r * Math.sin((k * Math.PI) / 20),
        0.34,
      ]
      for (let i = 0; i < 10; i++) {
        const a = curve(i),
          b = curve(i + 1)
        tri([x, z, 0.34], a, b, '#d29c4a')
        face(shift(a, -0.34), shift(b, -0.34), shift(b, 0.34), shift(a, 0.34), edge)
        face(
          shift(a, 0.34),
          shift(b, 0.34),
          shift(curve(i + 1, 8.51), 0.34),
          shift(curve(i, 8.51), 0.34),
          gold,
        )
      }
    }
  }
  // These numbers identify C100 bays in the diagram only. Read them
  // from the driveway, which is at the bottom of the opening view.
  const digits = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg']
  const strokes = {
    a: [0, 0, 1, 0],
    b: [1, 0, 1, 1],
    c: [1, 1, 1, 2],
    d: [0, 2, 1, 2],
    e: [0, 1, 0, 2],
    f: [0, 0, 0, 1],
    g: [0, 1, 1, 1],
  }
  function label(id, x, z) {
    const chars = String(id)
    for (const [i, c] of Array.from(chars).entries()) {
      const u = x - 1.03,
        v = z + 0.55 + 0.82 * (chars.length - 1) - i * 1.64
      for (const k of digits[c]) {
        const [a, b, r, s] = strokes[k]
        line(u + b, v - a * 1.06, u + s, v - r * 1.06, 0.248, 0.189, '#dbefec')
      }
    }
  }
  for (const [id, x, z, dir] of lotSpaces) {
    if (id !== 1) label(id, x, z - dir * 6.4)
    rect(x - 4.5, z - 9, 9, 18, 0.042, id === 1 ? '#196994' : id <= 11 || id >= 22 ? parking : center)
    rect(x - 4.5, z - 9, 0.36, 18, 0.132, pale)
    if ([1, 12, 17, 22].includes(id)) rect(x + 4.14, z - 9, 0.36, 18, 0.132, pale)
    block(x, z + dir * 8.31, 6, 0.55, 0.05, 0.48, edge, gold)
  }
  // Striped access aisle with an original pavement pictogram.
  for (let i = 0; i < 8; i++) {
    const x = 99.22,
      z = i * 3.2 - 6
    const a = Math.max(0, -z),
      b = Math.min(6.89, 18 - z)
    if (a < b) line(x + a, z + a, x + b, z + b, 0.4, 0.17, pale)
  }
  const symbol = (a) => [93.95 + 2.19 * Math.cos(a), 11.96 + 2.19 * Math.sin(a)]
  for (let i = 0; i < 21; i++) {
    const t = 0.17 + i * 0.244
    line(...symbol(t), ...symbol(t + 0.244), 0.48, 0.19, pale)
  }
  block(93.28, 6.71, 1.43, 1.43, 0.12, 0.16, pale)
  line(93.32, 7.64, 94.04, 10.85, 0.71, 0.22, pale)
  line(93.71, 8.87, 95.88, 8.87, 0.56, 0.23, pale)
  line(94, 10.84, 96.5, 10.84, 0.74, 0.24, pale)
  line(96.2, 10.56, 97.46, 13.6, 0.67, 0.25, pale)
  block(94.35, -1, 0.23, 0.23, 0, 6.52, metal)
  block(94.35, -1, 1.34, 0.18, 5.1, 1.92, '#198bc9', pale)
  // Two vehicle chargers between adjacent bays and twin-head lanterns.
  for (const x of chargers) {
    block(x, 60, 1.72, 1.72, 0.06, 1.2, metal)
    block(x, 60, 1.15, 1.12, 1.1, 5.18, dark, ev)
    block(x, 60, 1.33, 1.35, 3, 2.14, ev, pale)
    block(x, 60, 1, 1.46, 3.46, 1.3, dark)
    for (const s of [-1, 1]) block(x + s * 0.86, 60, 0.21, 0.34, 1.6, 3, metal)
  }
  for (const x of lights) {
    block(x, 60, 1.85, 1.85, 0.27, 1.26, metal, gold)
    block(x, 60, 0.49, 0.49, 1.45, 18.6, dark)
    for (const s of [-1, 1]) {
      block(x, 60 + s * 1.75, 0.46, 3.5, 19.4, 0.48, metal)
      block(x, 60 + s * 3.4, 1.55, 3.1, 19.36, 0.84, dark, metal)
      block(x, 60 + s * 3.4, 1.26, 2.85, 19.23, 0.19, pale)
    }
  }
  // One way around the island, toward stall 11 on entry.
  for (const [z, dir] of [
    [30, -1],
    [90, 1],
  ]) {
    line(52.23 - dir * 11, z, 52.23 + dir * 9, z, 0.68, 0.16, pale)
    const tip = [52.23 + dir * 15, z, 0.16]
    tri(tip, [52.23 + dir * 8, z - 2.27, 0.16], [52.23 + dir * 8, z + 2.27, 0.16], pale)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  return g
}
