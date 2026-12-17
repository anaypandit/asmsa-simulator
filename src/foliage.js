import { crownBrush } from './crowns.js'
import * as T from 'three'
import { PI, TAU, trees, ground, random, clamp } from './campus.js'
import { paint } from './paint.js'

// Make a spray of leaves at several scales. Stems stay opaque and the
// irregular outline survives minification much better than isolated leaves.
function spray(airy = false) {
  const rng = random(90413)
  const map = paint(512, 512, (g, w) => {
    g.translate(w * 0.5, w * 0.53)
    g.lineCap = 'round'
    function branch(x, y, a, len, width, depth) {
      const u = x + len * Math.cos(a),
        v = y + len * Math.sin(a)
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(u, v)
      g.strokeStyle = depth > 1 ? '#6d553d' : '#867960'
      g.lineWidth = width
      g.stroke()
      if (depth) {
        const n = airy ? (depth === 3 ? 3 : 2) : depth === 2 ? 5 : 4
        for (let i = 0; i < n; i++) {
          const t = 0.52 + (i * 0.48) / n + rng() * 0.09
          const side = i % 2 ? 1 : -1
          branch(
            x + (u - x) * t,
            y + (v - y) * t,
            a + side * (0.25 + rng() * 0.95),
            len * (0.46 + 0.28 * rng()),
            width * 0.64,
            depth - 1,
          )
        }
      } else {
        const f = 168 + 55 * rng() - y * 0.096
        for (let i = 0; i < 10; i++) {
          const dx = x + (u - x) * i * 0.1,
            dy = y + (v - y) * i * 0.1
          const tilt = a + (i % 2 ? 1 : -1) * (0.42 + 0.8 * rng())
          const l = (4.8 + rng() * 8.4) * (airy ? 0.61 : 1)
          const tone = f + rng() * 52 - 23
          g.fillStyle = 'rgb(' + tone + ',' + (tone + 1) + ',' + (tone - 5 - rng() * 17) + ')'
          g.beginPath()
          g.ellipse(
            dx + Math.cos(tilt) * l * 0.76,
            dy + Math.sin(tilt) * l * 0.76,
            l,
            l * (0.32 + 0.33 * rng()),
            tilt,
            0,
            TAU,
          )
          g.fill()
        }
      }
    }
    for (let j = 0; j < (airy ? 6 : 13); j++) {
      const a = j * 2.4 - PI / 2
      branch(0, 0, a, 68 + rng() * 43, 2.8, 3)
    }
  })
  map.anisotropy = 2
  const mat = new T.MeshLambertMaterial({ map, side: T.DoubleSide, alphaTest: airy ? 0.32 : 0.42 })
  if (airy) mat.userData.openCrown = true
  // Leaves catch some light from behind. Soften the shading discontinuity
  // between overlapping leaf clusters, particularly when viewed from below.
  mat.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      `
    #include <normal_fragment_begin>
    vec3 upLeaf=normalize(mat3(viewMatrix)*vec3(0.,1.,0.));
    normal=normalize(normal*.52+upLeaf*.64);
   `,
    )
  }
  return mat
}

const bark = ['#534234', '#50453b', '#5f4c3b', '#493b31', '#624e3b']
const oak = [
  ['#324829', '#526b2e', '#879643', '#b2b84b'],
  ['#1e402d', '#365737', '#6f9040', '#9dac50'],
  ['#2d492f', '#476c3d', '#759648', '#adbc59'],
  ['#263d28', '#526b3c', '#748938', '#a5b252'],
  ['#344728', '#5b7138', '#88923e', '#b7b660'],
  ['#263c33', '#335e42', '#4c763e', '#749653'],
]
export function foliage(art, low) {
  const { shape, beam, simple } = art,
    fullLeaves = spray(),
    fineLeaves = spray(true)
  let leaves = fullLeaves
  const clusters = crownBrush()
  const rng = random(8351)
  const pick = (a) => a[Math.floor(rng() * a.length)]
  function fan(x, y, z, w, h, a, c, n = 3) {
    for (let i = 0; i < n; i++)
      shape(
        'plane',
        x,
        y,
        z,
        w,
        h,
        1,
        c,
        a + (i * PI) / n,
        leaves,
        (i % 2 ? 0.48 : -0.32) + rng() * 0.32,
        rng() * PI,
      )
  }
  function tree([x, z, h, r], level, index) {
    const base = ground(x, z)
    // The five small courtyard trees have open, forked crowns. They
    // should let the windows, lights and clock read through their branches.
    const lawn = index < 5
    leaves = lawn ? fineLeaves : fullLeaves
    let c = index === 2 ? ['#583d22', '#725630', '#998233', '#c39b3a'] : pick(oak)
    if (index === 1) c = ['#543e2d', '#663b32', '#8d5340', '#c88153']
    if (index === 4) c = ['#4d5522', '#59672f', '#78833c', '#adad50']
    const trunk = pick(bark)
    const phase = rng() * TAU
    const girth = clamp((lawn ? 0.029 : 0.033) * h, 0.15, 0.57)
    const fork = base + h * ((lawn ? 0.16 : 0.34) + 0.09 * rng())
    const mid = [x + (rng() - 0.5) * girth, fork, z + (rng() - 0.5) * girth]
    const n = level === 2 ? 11 : level === 1 ? 7 : 4
    if (level > 0) {
      beam([x, base - 0.58, z], mid, girth, trunk, 'trunk')
      beam(mid, [x + r * 0.14, base + h * 0.86, z - r * 0.12], girth * 0.72, trunk, 'trunk')
      for (let i = 0; i < 4; i++) {
        const a = phase + i * 1.57
        beam(
          [x + Math.sin(a) * girth * 0.7, base - 0.24, z + Math.cos(a) * girth * 0.7],
          [x, base + 0.62, z],
          girth * 0.54,
          trunk,
          'trunk',
        )
      }
    } else beam([x, base - 0.82, z], [x, base + 0.77 * h, z], girth, trunk, 'trunk')
    const limbs = []
    if (lawn) {
      const twigs = random(337 + index)
      for (let i = 0; i < 5; i++) {
        const a = phase + (i * TAU) / 5
        const dx = Math.sin(a) * r,
          dz = Math.cos(a) * r
        const k = 0.55 + 0.37 * twigs(),
          dy = base + h * (0.42 + 0.1 * twigs())
        const b = [x + dx * k * 0.67, dy, z + dz * k * 0.67]
        const t = twigs() * 0.21,
          start = [mid[0] + t * r * 0.14, fork + t * (base + h * 0.86 - fork), mid[2] - t * r * 0.12]
        const bend = [
          start[0] + dx * (0.06 + 0.1 * twigs()) + dz * 0.09,
          start[1] + 0.34 * (dy - start[1]),
          start[2] + dz * 0.18 - dx * 0.09,
        ]
        beam(start, bend, girth * (0.41 + twigs() * 0.12), trunk, 'trunk')
        beam(bend, b, girth * 0.32, trunk, 'trunk')
        limbs.push(b)
        for (const side of [-1, 1]) {
          const end = [
            x + dx * k + dz * side * 0.21,
            dy + h * (0.138 + 0.114 * twigs()),
            z + dz * k - dx * side * 0.21,
          ]
          beam(b, end, girth * 0.17, trunk, 'trunk')
          beam(
            end,
            [end[0] + dx * 0.194, end[1] + 0.56, end[2] + dz * 0.194],
            girth * 0.073,
            trunk,
            'trunk',
          )
        }
      }
    }
    if (!level || h > 9.8) {
      shape('crown', x, base + h * 0.69, z, r, 0.367 * h, r, c[0], phase, simple, 0.07, 0.24)
      for (let j = 0; j < 3; j++)
        shape(
          'plane',
          x,
          base + h * 0.695,
          z,
          r * 1.89,
          0.72 * h,
          1,
          c[1],
          phase + (PI * j) / 3,
          clusters,
          j === 2 ? 0.45 : -0.26,
          0,
        )
    }
    for (let i = 0; i < n; i++) {
      const a = phase + 2.4 * i,
        t = (i + 0.5) / n
      const dist = (0.6 + 0.09 * rng()) * r * Math.sqrt(1 - t * t * t)
      const dx = Math.cos(a) * dist,
        dz = Math.sin(a) * dist
      const X = x + dx,
        Z = z + dz,
        Y = base + h * (0.533 + t * 0.329 + 0.051 * rng())
      const w = r * (0.82 + rng() * 0.38),
        l = h * (0.205 + rng() * 0.127)
      const color = c[t > 0.78 ? 3 : t > 0.29 ? 2 : 1]
      if (level) {
        const joint = [x + dx * 0.66, Y - l * 0.47, z + dz * 0.53]
        const start = lawn
          ? limbs[Math.round(((i * 2.4) / TAU) * 5) % 5]
          : [x, fork + (t - 0.18) * h * 0.24, z]
        beam(start, joint, girth * (lawn ? 0.186 : 0.46 - t * 0.25), trunk, 'trunk')
        beam(joint, [X, Y + l * 0.23, Z], girth * 0.185, trunk, 'trunk')
        if (level === 2) {
          for (const side of [-1, 1]) {
            const end = [X + side * dz * 0.46, Y + l * (0.06 + rng() * 0.24), Z - side * dx * 0.48]
            beam(joint, end, girth * 0.116, trunk, 'trunk')
            fan(...end, w * 0.93, l * 0.99, a + side * 0.51, pick([color, color, c[1], c[2]]), low ? 1 : 2)
          }
        }
      }
      if (!level || h > 10) {
        const tilt = rng() * 0.54,
          roll = rng() * 0.53
        for (let j = 0; j < 3; j++)
          shape(
            'plane',
            X,
            Y,
            Z,
            w * 1.42,
            l * 1.39,
            1,
            c[t > 0.59 ? 3 : 2],
            a + (j * PI) / 3,
            clusters,
            j === 2 ? 1.22 : tilt * (j === 0 ? 1 : -1),
            roll,
          )
      }
      fan(X, Y, Z, w * 1.53, l * 1.75, a, color, level === 2 ? 3 : level || !low ? 2 : 1)
    }
    if (level) {
      for (let j = 0; j < (level === 2 ? 16 : 5); j++) {
        const a = phase + 2.4 * j,
          t = rng()
        const u = 0.84 * r * Math.sqrt(1 - t * t)
        fan(
          x + u * Math.sin(a),
          base + h * (0.58 + 0.39 * t),
          z + u * Math.cos(a),
          0.76 * r,
          h * 0.17,
          a,
          c[t > 0.7 ? 3 : t > 0.39 ? 2 : 1],
          2,
        )
      }
    }
  }
  // More branches around paths and vistas. Keep distant stands in regional
  // batches so they're culled together on mobile.
  const rows = new Map()
  for (let i = 0; i < trees.length; i++) {
    const [x, z] = trees[i]
    const region = Math.floor(x / 88) + Math.floor(z / 66) * 16
    if (!rows.has(region)) rows.set(region, [])
    rows.get(region).push(i)
  }
  for (const indices of rows.values()) {
    for (const i of indices) {
      const [x, z] = trees[i]
      const near = (x > -100 && x < 148 && Math.abs(z) < 48) || (x > -10 && x < 60 && z < 85 && z > 50)
      const level = i < 14 ? 2 : near ? 1 : 0
      tree(trees[i], level, i)
    }
    art.flush()
  }
  leaves = fullLeaves
  return fan
}
