import * as T from 'three'
import { courtyardBeds } from './court-shrubs.js'
import { fronds } from './screen-detail.js'
import { random, TAU, surface } from './campus.js'
import { stoneFinish } from './pavement-finish.js'

// Botanical forms for close viewing. The same few plant meshes recur
// at different heights, rotations and tints. Only the flowers are drawn
// separately, so a bed of hundreds of stems costs a handful of batches.
function plantMesh(draw) {
  const vertices = [],
    colors = []
  function tri(a, b, c, va = 1, vb = va, vc = vb) {
    vertices.push(...a, ...b, ...c)
    for (const value of [va, vb, vc]) colors.push(value * (0.875 + 0.116 * value), value, value * 0.953)
  }
  function leaf(x, y, z, angle, length, rise, width, light) {
    const c = Math.cos(angle),
      s = Math.sin(angle)
    const t = length * 0.486,
      h = rise * 0.714 + width * 0.43
    const a = [x, y, z],
      b = [x + c * t, y + h, z + s * t]
    const l = [x + c * t - width * s, y + h - width * 0.36, z + s * t + width * c]
    const r = [x + c * t + width * s, y + h - width * 0.51, z + s * t - width * c]
    const tip = [x + c * length, y + rise, z + s * length]
    tri(a, l, b, light * 0.59, light * 0.89, light * 1.33)
    tri(b, l, tip, light * 1.33, light * 0.89, light * 1.02)
    tri(a, b, r, light * 0.58, light * 1.07, light * 0.739)
    tri(b, tip, r, light * 1.07, light * 1.3, light * 0.739)
  }
  draw(tri, leaf)
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  return geometry
}
function bushMesh(low, upright) {
  const rng = random(upright ? 773 : 931)
  const n = low ? 58 : 186
  const geometry = plantMesh((tri, leaf) => {
    const width = (t) =>
      upright ? Math.max(0.012, 0.436 * (1 - t) ** 0.678) : Math.sqrt(Math.max(0.002, t - t * t)) * 0.87
    const at = (t, a, r) => [r * Math.cos(a), t, r * Math.sin(a)]
    // A subdued center keeps the shrub opaque from a distance. Irregular
    // outer leaves break up the outline and catch the sun at their tips.
    let prev
    const steps = low ? 5 : 8,
      edges = low ? 8 : 12
    for (let j = 0; j <= steps; j++) {
      const t = j / steps
      const ring = Array.from({ length: edges }, (_, k) => {
        const r = width(t) * (0.78 + rng() * 0.235)
        return at(t * 0.929 - 0.02, ((k + (j % 2) * 0.47) * TAU) / edges, r)
      })
      if (prev)
        for (let i = 0; i < edges; i++) {
          const j = (i + 1) % edges,
            level = (0.247 + t * 0.49) * (0.7 + rng() * 0.619)
          tri(prev[i], ring[i], ring[j], level * 0.873, level, level)
          tri(prev[i], ring[j], prev[j], level * 0.825, level * 1.11, level * 0.92)
        }
      prev = ring
    }
    for (let k = 0; k < n; k++) {
      const t = 0.044 + rng() * 0.87,
        angle = k * 2.39996
      const base = at(t, angle, width(t) * (0.746 + rng() * 0.274))
      const factor = (0.67 + rng() * 0.89) * (0.667 + t * 0.607)
      const reach = (low ? 0.18 : 0.121) * (0.57 + 0.7 * rng())
      leaf(
        ...base,
        angle - 0.883 + rng() * 1.766,
        reach * (upright ? 0.67 : 1),
        0.136 * rng() + (upright ? 0.056 : -0.016),
        reach * (upright ? 0.38 : 0.467),
        factor,
      )
    }
  })
  return fronds(geometry, n, 4, low ? 12 : 25)
}
function sedgeMesh(low) {
  const rng = random(942)
  const n = low ? 14 : 34,
    steps = low ? 4 : 7
  const geometry = plantMesh((tri) => {
    for (let k = 0; k < n; k++) {
      const a = k * 2.4 + rng() * 0.218,
        s = Math.sin(a),
        c = Math.cos(a)
      const foot = 0.11 * rng(),
        reach = 0.12 + rng() * 0.365
      const top = (0.884 + rng() * 0.271) * (1 - reach * 0.733),
        drop = 0.385 + rng() * 0.455
      const w = 0.018 + rng() * 0.029,
        light = 0.758 + rng() * 0.68
      let left, right
      for (let j = 0; j <= steps; j++) {
        const t = j / steps,
          d = foot + reach * t ** 1.7
        const y = -0.056 + top * (1 - (1 - t) ** 2) - drop * reach * t ** 3
        const r = w * (1 - 0.99 * t * t)
        const u = [d * s - r * c, y - r * 0.212, d * c + r * s],
          v = [d * s + r * c, y + r * 0.32, d * c - r * s]
        const value = light * (0.23 + 1.006 * t)
        if (j > 0) {
          tri(left, u, right, value * 0.772, value, value * 0.723)
          tri(right, u, v, value * 0.693, value, value * 0.934)
        }
        left = u
        right = v
      }
    }
  })
  return fronds(geometry, n, 2 * steps, low ? 6 : 11)
}
function stalks(low, wide) {
  const rng = random(664)
  return plantMesh((tri, leaf) => {
    const n = low ? 3 : 6
    for (let j = 0; j < n; j++) {
      const angle = 2.39996 * j
      const length = 0.533 + rng() * 0.424
      const x = 0.184 * Math.cos(angle),
        z = 0.184 * Math.sin(angle)
      const foot = [x * 0.32, -0.035, z * 0.32]
      tri(foot, [x - 0.006, length, z], [x + 0.006, length, z], 0.232, 0.871, 0.984)
      tri(foot, [x, length, z - 0.008], [x, length, z + 0.008], 0.262, 0.87, 0.85)
      for (let k = 0; k < (low ? 5 : 8); k++) {
        const t = 0.19 + k * (low ? 0.142 : 0.093)
        const d = rng() * 0.121 + 0.182 - t * 0.111
        leaf(
          x * (0.32 + t * 0.68),
          length * t,
          z * (0.32 + t * 0.68),
          k * 2.39 + angle,
          d,
          0.021 + 0.139 * rng(),
          d * (wide ? 0.534 : 0.178),
          0.638 + t * 0.71,
        )
      }
    }
  })
}
function blossom(low) {
  const rng = random(3749)
  return plantMesh((tri, leaf) => {
    const n = low ? 6 : 11
    for (let k = 0; k < n; k++) {
      const a = (k * TAU) / n
      leaf(0, 0, 0, a, 0.39 + rng() * 0.143, -0.08 - rng() * 0.178, 0.103, 0.8 + rng() * 0.56)
    }
  })
}
export function boulder(seed, low, detail = low ? 1 : 2) {
  const geo = new T.IcosahedronGeometry(0.5, detail)
  const a = geo.getAttribute('position')
  const p = new T.Vector3()
  // Apply the same displacement to coincident vertices to leave no gaps.
  for (let i = 0; i < a.count; i++) {
    p.fromBufferAttribute(a, i)
    const { x, y, z } = p
    const wobble =
      0.055 * Math.sin(seed + x * 7 + z * 13) * Math.cos(z * 8 - y * 9 + seed) +
      0.057 * Math.sin(3 * x + 9 * z + 21 * y + seed) +
      0.04 * Math.cos(31 * x + 27 * y + seed)
    const f = (x ** 4 + y ** 4 + z ** 4) ** -0.25 * 0.5 * (0.944 + wobble)
    a.setXYZ(i, x * f + y * 0.218, y * f + x * 0.097, z * f - y * 0.091)
  }
  geo.computeVertexNormals()
  return geo
}

export function nursery(art, low) {
  const { shape, register } = art,
    rng = random(65001)
  const leaf = new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true })
  leaf.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      `
      #include <normal_fragment_begin>
      vec3 sky=mat3(viewMatrix)*vec3(0.,1.,0.);
      normal=normalize(normal*.499+sky*.738);
    `,
    )
  }
  register('bramble', bushMesh(low, false))
  register('cedar', bushMesh(low, true))
  register('sedge', sedgeMesh(low))
  register('lance', stalks(low, false))
  register('milkweed', stalks(low, true))
  register('corolla', blossom(low))
  for (let k = 0; k < 3; k++) register('stone' + k, boulder(k * 73 + 9, low))
  const green = ['#638235', '#5c8238', '#758c39', '#4d732f', '#628340', '#486c31', '#597638']
  const choose = (list) => list[Math.floor(rng() * list.length)]
  let beds
  // Both models consume the same palette, rotation and scale samples so a
  // change in foreground detail leaves every other planting in place.
  const shrub = (...args) => placeShrub(false, ...args)
  const courtShrub = (...args) => placeShrub(true, ...args)
  function placeShrub(close, x, z, h, d, y, tall = false, c = choose(green), a = rng() * TAU) {
    const depth = d * (0.807 + rng() * 0.191)
    const roll = (rng() - 0.5) * 0.136
    if (close) {
      beds ??= courtyardBeds(art, low)
      return beds(x, y - 0.044 * h, z, d, h, depth, c, a, roll, tall)
    }
    shape(tall ? 'cedar' : 'bramble', x, y - 0.044 * h, z, d, h, depth, c, a, leaf, 0, roll)
  }
  function stone(x, z, w, h, d, c, a = 0, y = surface(x, z), raised = 0.273) {
    shape(
      'stone' + Math.floor(3 * rng()),
      x,
      y + h * raised,
      z,
      w,
      h,
      d,
      c,
      a,
      stoneFinish,
      (rng() - 0.5) * 0.224,
      (rng() - 0.5) * 0.271,
    )
  }
  function blades(x, z, h, w = h * 0.912, y = surface(x, z), color = choose(green)) {
    shape('sedge', x, y, z, w, h, w, color, rng() * TAU, leaf)
  }
  function bloom(x, y, z, d, col, center = '#834924') {
    shape('corolla', x, y, z, d, d, d, col, rng() * TAU, leaf, (rng() - 0.5) * 0.665, (rng() - 0.5) * 0.661)
    shape('bud', x, y + d * 0.027, z, d * 0.34, d * 0.218, d * 0.34, center, rng() * TAU)
  }
  function wild(x, z, h, w, color, n = 4, wide = false, y = surface(x, z), d = 0.082) {
    shape(wide ? 'milkweed' : 'lance', x, y, z, w, h, w, choose(green), rng() * TAU, leaf)
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996,
        r = w * (0.144 + rng() * 0.315)
      const X = x + Math.cos(a) * r,
        Z = z + Math.sin(a) * r,
        Y = y + h * (0.67 + 0.33 * rng())
      art.beam([x, y - 0.03, z], [X, Y, Z], 0.006 + h * 0.004, '#647234')
      bloom(X, Y, Z, d * (0.7 + rng() * 0.57), color)
    }
  }
  return { shrub, courtShrub, stone, blades, bloom, wild }
}
