import { meadowClearance, buildingClearing } from './upland.js'
import { groveBranches } from './understory.js'
import { hillsideBrush } from './brush.js'
import { branches } from './branches.js'
import { longBoughs, overlookShrubs } from './long-boughs.js'
import { crownBrush, crownGeometry } from './crowns.js'
import * as T from 'three'
import { PI, TAU, trees, ground, random, clamp } from './campus.js'
import { lotClearing } from './little-pine.js'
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
  const { shape, beam } = art,
    fullLeaves = spray(),
    fineLeaves = spray(true)
  let leaves = fullLeaves
  const clusters = crownBrush(fineLeaves.map)
  art.register('leafMass', crownGeometry(low))
  let rng = random(8351)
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
  function tree(data, level, index) {
    const [x, z, h, r, crown] = data
    const base = ground(x, z)
    rng = random((Math.round(x * 100) * 16807) ^ (Math.round(z * 100) * 48271))
    const lawn = crown?.name.startsWith('court')
    leaves = lawn || crown?.name === 'flagBank' ? fineLeaves : fullLeaves
    let c = pick(oak)
    if (index === 1) c = ['#654334', '#8c4335', '#ad5946', '#cb855d']
    if (index === 2) c = ['#583d22', '#725630', '#998233', '#c39b3a']
    if (index === 4) c = ['#4d5522', '#59672f', '#78833c', '#adad50']
    if (crown?.name === 'flagBank') c = ['#41502c', '#526734', '#7a893c', '#a6b356']
    if (crown?.name === 'planter') c = ['#29401f', '#445d28', '#618438', '#88a745']
    if (crown?.name === 'island') c = ['#1c311b', '#284121', '#41592f', '#607d3e']
    if (crown?.name.startsWith('stand') || crown?.name.startsWith('overlook')) {
      leaves = fineLeaves
      return longBoughs(art, data, fan, rng, low)
    }
    if (crown) return branches(art, data, c, pick(bark), fan, rng, low)
    leaves = fineLeaves
    const trunk = pick(bark)
    const phase = rng() * TAU
    const girth = clamp((0.031 + 0.004 * Math.cos(phase)) * h, 0.15, 0.57)
    const fork = base + h * (0.269 + 0.17 * rng())
    const mid = [x + (rng() - 0.5) * girth * 2.43, fork, z + (rng() - 0.5) * girth * 2.43]
    const head = [x + r * 0.244 * Math.sin(phase), base + h * 0.86, z + r * 0.188 * Math.cos(phase)]
    const start = [x, base - 0.39, z]
    const join = (a, b, t) => a.map((v, j) => v * (1 - t) + b[j] * t)
    const n = level === 2 ? 11 : level === 1 ? 7 : 4
    beam(start, mid, girth, trunk, level ? 'stem' : 'trunk')
    beam(mid, head, girth * 0.681, trunk, 'trunk')
    if (level) {
      for (let i = 0; i < 5; i++) {
        const a = phase + i * 1.257
        const spread = girth * (0.732 + 0.283 * Math.cos(5 * phase + i))
        beam(
          [x + Math.sin(a) * spread, base - 0.161, z + Math.cos(a) * spread],
          join(start, mid, Math.min(0.74, (0.782 + 0.26 * Math.sin(a)) / (fork - start[1]))),
          girth * 0.49,
          trunk,
          'trunk',
        )
      }
    }
    if (!level || h > 9.8) {
      shape(
        'leafMass',
        x,
        base + h * 0.644,
        z,
        r * 0.785,
        0.324 * h,
        r * 0.728,
        c[1],
        phase,
        clusters,
        0.07,
        0.24,
      )
      shape(
        'leafMass',
        x + r * 0.06,
        base + h * 0.841,
        z - r * 0.063,
        r * 0.655,
        0.179 * h,
        r * 0.586,
        c[2],
        phase - 1.6,
        clusters,
        -0.184,
        -0.029,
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
        const start = join(mid, head, t * 0.454)
        beam(start, joint, girth * (0.46 - t * 0.25), trunk, 'trunk')
        beam(joint, [X, Y + l * 0.23, Z], girth * 0.185, trunk, 'trunk')
        if (level === 2 || (!low && i % 3 === 0)) {
          for (const side of [-1, 1]) {
            const end = [X + side * dz * 0.46, Y + l * (0.06 + rng() * 0.24), Z - side * dx * 0.48]
            beam(joint, end, girth * 0.116, trunk, 'trunk')
            fan(...end, w * 0.93, l * 0.99, a + side * 0.51, pick([color, color, c[1], c[2]]), low ? 1 : 2)
          }
        }
      }
      if (!level || h > 10) {
        const tilt = (rng() - 0.5) * 0.53,
          roll = (rng() - 0.5) * 0.51
        shape(
          'leafMass',
          X,
          Y,
          Z,
          w * 0.579,
          l * 0.6,
          w * 0.518,
          c[t > 0.64 ? 2 : 1],
          a,
          clusters,
          tilt,
          roll,
        )
        if (!level) beam(join(mid, head, t * 0.45), [X, Y, Z], girth * 0.263, trunk, 'trunk')
      }
      fan(X, Y, Z, w * 1.201, l * 1.18, a, color, level === 2 ? 3 : level || !low ? 2 : 1)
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
    const region = lotClearing(x, z)
      ? 'little-pine'
      : buildingClearing(x, z)
        ? 'wellness'
        : x >= -201 && x <= -163 && z >= 17 && z <= 36
          ? 'woodshop'
          : Math.floor(x / 88) + Math.floor(z / 66) * 16
    if (!rows.has(region)) rows.set(region, [])
    rows.get(region).push(i)
  }
  for (const [region, indices] of rows) {
    for (const i of indices) {
      const [x, z] = trees[i]
      const near =
        (x < -199 && meadowClearance(x, z) > -5.5) ||
        (x > -100 && x < 148 && Math.abs(z) < 48) ||
        (x > -10 && x < 60 && z < 85 && z > 50)
      const level = i < 14 ? 2 : near ? 1 : 0
      tree(trees[i], level, i)
    }
    art.flush(typeof region === 'string' ? region : null)
  }
  groveBranches(art, clusters, low)
  hillsideBrush(art, fullLeaves, low)
  leaves = fineLeaves
  overlookShrubs(art, fan, low)
  leaves = fullLeaves
  return fan
}
