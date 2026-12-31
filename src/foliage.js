import { meadowClearance, buildingClearing } from './upland.js'
import { groveBranches } from './understory.js'
import { visibleTree } from './district-returns.js'
import { cedarBed } from './district-yard.js'
import { hillsideBrush } from './brush.js'
import { lawnTrees, isLawnTree, meshData, wood } from './court-trees.js'
import { barkFinish } from './bark.js'
import { sprigFinish } from './lawn-sprigs.js'
import { broadleaf, broadleafGeometry } from './broadleaf.js'
import { longBoughs, overlookShrubs } from './long-boughs.js'
import { pineFinish, pineGeometry } from './pine-canopy.js'
import { crownBrush, crownGeometry } from './crowns.js'
import * as T from 'three'
import { PI, TAU, trees, ground, surface, blocked, random, clamp } from './campus.js'
import { canopy } from './canopy.js'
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
// Mixed hardwoods beyond the two Pine Street cuts. The open crowns
// show the darker leaf litter through their lower branches.
const hardwood = [
  ['#304329', '#546535', '#80904c', '#a8ad59'],
  ['#38402c', '#4b592f', '#737d3d', '#a19b57'],
  ['#293927', '#485a38', '#6d8249', '#959d4a'],
  ['#32412a', '#52693e', '#818c42', '#a2a750'],
  ['#37412e', '#505f39', '#77804a', '#aba058'],
]
const oak = [
  ['#324829', '#526b2e', '#879643', '#b2b84b'],
  ['#1e402d', '#365737', '#6f9040', '#9dac50'],
  ['#2d492f', '#476c3d', '#759648', '#adbc59'],
  ['#263d28', '#526b3c', '#748938', '#a5b252'],
  ['#344728', '#5b7138', '#88923e', '#b7b660'],
  ['#263c33', '#335e42', '#4c763e', '#749653'],
]
// campus.js sets stems behind the retained edges and measures peak
// heights from the walking surface there. Carry those crowns back over
// their survey peaks. Requiring the same radius and elevation avoids
// selecting an adjacent tree when the bank has several near a stem.
export function bankCrown([x, z, h, r]) {
  const lane = x >= -90.29 && x < -15.68 && z > -69.1 && z < -60.481
  const drive = x > 52 && x < 68 && z > 52 && z < 93
  // At the two parking strips, only the overhangs have shifted roots.
  const strip =
    (x > -195 && x < -182 && z >= 30 && z < 35.5) || (x > -55.1 && x < -9.47 && z > 41.23 && z < 47.91)
  if (!lane && !drive && !strip) return null
  const foot = surface(x, z),
    peak = foot + h
  const sample = canopy.find(
    ([u, v, up, radius]) =>
      radius === r &&
      (!strip || u !== x || v !== z) &&
      Math.hypot(u - x, v - z) < 3 &&
      Math.abs(ground(u, v) + up - peak) < 0.01,
  )
  if (!sample) return null

  // The lower fork and tips on the high side need room above the walk.
  // The first branch typically clears about a third of the tree height.
  let high = foot
  for (let i = 0; i < 16; i++) {
    const a = (TAU * i) / 16
    const u = x + 0.7 * r * Math.cos(a),
      v = z + 0.7 * r * Math.sin(a)
    if (!blocked(u, v, 0.24)) high = Math.max(high, surface(u, v))
  }
  const lift = clamp((high + 2.37 - foot - h * 0.315) / 0.685, 0, h * 0.396)
  return { x: sample[0], z: sample[1], base: foot + lift, h: h - lift, lane, peak }
}

export function foliage(art, low) {
  const { shape, beam } = art,
    fullLeaves = spray(),
    fineLeaves = spray(true)
  let leaves = fineLeaves
  const timber = barkFinish(true),
    brush = sprigFinish(art, low)
  const needles = pineFinish(brush)
  const broad = broadleaf(art, low, timber)
  art.register('needles', pineGeometry(low))
  art.register('bankTips', broadleafGeometry(low, 'bank'))
  const poles = []
  const bankSupports = new Map()
  const clusters = crownBrush(fineLeaves.map)
  art.register('leafMass', crownGeometry(low))
  let rng = random(8351),
    stand
  const pick = (a) => a[Math.floor(rng() * a.length)]
  function fan(x, y, z, w, h, a, c, n = 3, sprigs = null) {
    for (let i = 0; i < n; i++) {
      if (sprigs) {
        const span = Math.min(1.824, w * 0.396)
        const room = sprigs.peak - y
        const rise = Math.min(1.745, h * 0.417, room / 0.875)
        const tilt = clamp((room - 0.875 * rise) / (1.17 * span), 0, sprigs.tilt)
        shape(
          'bankTips',
          x,
          y,
          z,
          span,
          rise,
          span * 0.92,
          c,
          a + (i * PI) / n,
          brush,
          (rng() - 0.5) * 0.874 * tilt,
          (rng() - 0.5) * 0.811 * tilt,
        )
        continue
      }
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
  }
  function tree(data, level) {
    const [x, z, height, r, crown] = data
    const root = ground(x, z)
    rng = random((Math.round(x * 100) * 16807) ^ (Math.round(z * 100) * 48271))
    const wooded = (x >= -106 && x < 48 && z > 59) || (x > -66 && x < -6 && z > 25 && z < 49)
    const c = pick(wooded ? hardwood : oak)
    if (crown?.name.startsWith('stand') || crown?.name.startsWith('overlook'))
      return longBoughs(art, data, crown.name.startsWith('stand') ? needles : brush, timber, rng, low)
    if (crown) return broad(data)
    const bank = bankCrown(data)
    const base = bank?.base ?? root,
      h = bank?.h ?? height
    const cx = bank?.x ?? x,
      cz = bank?.z ?? z
    const tall = bank && height >= 11
    const depth = bank?.lane ? (tall ? 0.855 : 0.67) : 1
    if (bank) level = 1
    const trunk = pick(bark)
    const phase = rng() * TAU
    const girth = clamp((0.031 + 0.004 * Math.cos(phase)) * height, 0.15, 0.57)
    const fork = base + h * (tall ? 0.229 + 0.106 * rng() : 0.269 + 0.17 * rng())
    const mid = [x + (rng() - 0.5) * girth * 2.43, fork, z + (rng() - 0.5) * girth * 2.43]
    const head = [cx + r * 0.244 * Math.sin(phase), base + h * 0.86, cz + r * 0.188 * Math.cos(phase)]
    const start = [x, root - 0.39, z]
    const join = (a, b, t) => a.map((v, j) => v * (1 - t) + b[j] * t)
    const n = level === 2 ? 11 : level === 1 ? 7 : 4
    const close = level && x > -199
    const shoots = close ? { tilt: bank?.lane ? 0.407 : 1, peak: bank?.peak ?? Infinity } : null
    const anchors = []
    function shoot(from, to, a) {
      const bend = from.clone().lerp(to, 0.527)
      const span = from.distanceTo(to)
      if (span < 0.018) return
      bend.x += span * 0.116 * Math.cos(a)
      bend.z += span * 0.094 * Math.sin(a)
      bend.y -= span * 0.082
      wood(stand, [from, bend, to], [girth * 0.042, girth * 0.027, 0.004], 3, 2, paint, a)
    }
    const paint = close ? new T.Color(trunk).multiplyScalar(wooded ? 1.181 : 1.518) : null
    const vec = (p) => new T.Vector3(...p)
    let curve
    if (close) {
      const foot = [x, root, z]
      const lower = join(foot, mid, 0.5)
      lower[0] += 0.126 * girth * Math.cos(phase)
      lower[2] += 0.118 * girth * Math.sin(phase)
      curve = wood(
        stand,
        [start, foot, lower, mid, head].map(vec),
        [0.731, 0.503, 0.389, 0.302, 0.037].map((d) => d * girth),
        low ? 7 : 9,
        low ? 8 : 16,
        paint,
        phase,
        root,
      )
      if (x > -65 && x < -8 && z > 25 && z < 45)
        poles.push({
          x,
          z,
          base,
          at: (y) => curve.getPoint(0.25 + 0.5 * clamp((y - base) / (fork - base), 0, 1)).toArray(),
        })
    } else {
      beam(start, mid, girth, trunk, level ? 'stem' : 'trunk')
      beam(mid, head, girth * 0.681, trunk, 'trunk')
    }
    // Keep the new lower sprays on the existing stem or one of its
    // boughs. The trunk path can lean away from the measured peak.
    const branches = wooded ? [] : null
    if (wooded) {
      bankSupports.set(data, branches)
      for (let i = 1; i <= 8; i++)
        branches.push(
          curve
            ? curve.getPoint(0.46 + i * 0.0675).toArray()
            : i < 4
              ? join(start, mid, i / 4)
              : join(mid, head, (i - 4) / 4),
        )
    }
    if (level && !close) {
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
    if (!level || (!bank && h > 9.8)) {
      shape(
        'leafMass',
        cx,
        base + h * (close ? 0.651 : 0.644),
        cz,
        r * (close ? 0.717 : 0.785),
        (close ? 0.275 : 0.324) * h,
        r * (close ? 0.675 : 0.728),
        c[1],
        phase,
        clusters,
        0.07,
        0.24,
      )
      shape(
        'leafMass',
        cx + r * 0.06,
        base + h * 0.841,
        cz - r * 0.063,
        r * (close ? 0.598 : 0.655),
        (close ? 0.157 : 0.179) * h,
        r * (close ? 0.561 : 0.586),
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
      const X = cx + dx,
        Z = cz + dz * depth,
        Y = base + h * (0.533 + t * 0.329 + 0.051 * rng())
      const w = r * (0.82 + rng() * 0.38),
        l = h * (0.205 + rng() * 0.127)
      const color = c[t > 0.78 ? 3 : t > 0.29 ? 2 : 1]
      if (branches) branches.push([X, Y + (level ? l * (curve ? 0.189 : 0.23) : 0), Z])
      if (level) {
        const joint = [x + dx * 0.66, Y - l * 0.47, z + dz * 0.53]
        const start = join(mid, head, t * 0.454)
        if (curve) {
          const from = curve.getPoint(0.75 + t * 0.454 * 0.25)
          const reach = girth * (0.184 - 0.102 * t)
          const tip = vec([X, Y + l * 0.189, Z])
          // A long, offset limb bends gradually toward the crown. A
          // low horizontal fork would make a hard elbow above the path.
          if (tall) {
            const span = tip.distanceTo(from)
            const turn = from.clone().lerp(tip, 0.486 + 0.11 * Math.sin(a * 3))
            turn.x += span * 0.103 * Math.cos(2.42 * a)
            turn.z += span * 0.106 * Math.sin(1.313 * a)
            turn.y -= span * (0.018 + 0.071 * Math.cos(5.11 * a))
            turn.toArray(joint)
          } else {
            joint[0] = x + (X - x) * (0.603 + 0.072 * Math.cos(2 * a)) + dz * 0.156 * Math.sin(a * 1.895)
            joint[1] = Math.max(joint[1], from.y - 0.074)
            joint[2] = z + (Z - z) * (0.587 + 0.067 * Math.sin(2 * a)) - dx * 0.132 * Math.cos(a * 0.919)
          }
          const branch = wood(
            stand,
            [from, vec(joint), tip],
            [reach, reach * 0.677, 0.005],
            low ? 4 : 5,
            (low ? 2 : 4) * (tall ? 2 : 1),
            paint,
            a,
          )
          if (tall) {
            const at = branch.getPoint(0.822 + 0.046 * Math.sin(a * 7.41))
            fan(at.x, at.y, at.z, w * 1.124, l * 1.121, a + 0.77, c[t > 0.56 ? 2 : 1], 1, shoots)
          }
          anchors.push(tip, vec(joint))
        } else {
          beam(start, joint, girth * (0.46 - t * 0.25), trunk, 'trunk')
          beam(joint, [X, Y + l * 0.23, Z], girth * 0.185, trunk, 'trunk')
        }
        if (level === 2 || (!low && i % 3 === 0)) {
          for (const side of [-1, 1]) {
            const end = [X + side * dz * 0.46, Y + l * (0.06 + rng() * 0.24), Z - side * dx * 0.48 * depth]
            if (curve) {
              shoot(vec(joint), vec(end), a + side)
              anchors.push(vec(end))
            } else beam(joint, end, girth * 0.116, trunk, 'trunk')
            fan(
              ...end,
              w * 0.93,
              l * 0.99,
              a + side * 0.51,
              pick([color, color, c[1], c[2]]),
              low ? 1 : 2,
              h < 11 || bank ? shoots : null,
            )
          }
        }
      }
      if (!level || (!bank && h > 10)) {
        const tilt = (rng() - 0.5) * 0.53,
          roll = (rng() - 0.5) * 0.51
        shape(
          'leafMass',
          X,
          Y,
          Z,
          w * (curve ? 0.461 : 0.579),
          l * (curve ? 0.46 : 0.6),
          w * (curve ? 0.414 : 0.518),
          c[t > 0.64 ? 2 : 1],
          a,
          clusters,
          tilt,
          roll,
        )
        if (!level) beam(join(mid, head, t * 0.45), [X, Y, Z], girth * 0.263, trunk, 'trunk')
      }
      fan(X, Y, Z, w * 1.201, l * 1.18, a, color, level === 2 ? 3 : level || !low ? 2 : 1, shoots)
    }
    if (level) {
      for (let j = 0; j < (level === 2 ? 16 : 5); j++) {
        const a = phase + 2.4 * j,
          t = rng()
        const u = 0.84 * r * Math.sqrt(1 - t * t)
        // Place a terminal group directly beneath the returned peak.
        const tip =
          bank && j === 0
            ? [cx, bank.peak - h * 0.17 * 0.417 * 0.875, cz]
            : [cx + u * Math.sin(a), base + h * (0.58 + 0.39 * t), cz + u * Math.cos(a) * depth]
        if (curve) {
          const p = vec(tip)
          const anchor =
            bank && j === 0
              ? vec(head)
              : anchors.reduce((v, q) => (p.distanceToSquared(q) < p.distanceToSquared(v) ? q : v))
          shoot(anchor, p, a)
        }
        fan(...tip, 0.76 * r, h * 0.17, a, c[t > 0.7 ? 3 : t > 0.39 ? 2 : 1], 2, shoots)
      }
    }
  }
  // More branches around paths and vistas. Keep distant stands in regional
  // batches so they're culled together on mobile.
  lawnTrees(art, trees, low)
  art.flush()
  const rows = new Map()
  const regionAt = (x, z) => Math.floor(x / 88) + Math.floor(z / 66) * 16
  for (let i = 0; i < trees.length; i++) {
    const [x, z] = trees[i]
    const region = lotClearing(x, z)
      ? 'little-pine'
      : buildingClearing(x, z)
        ? 'wellness'
        : x >= -201 && x <= -163 && z >= 17 && z <= 36
          ? 'woodshop'
          : regionAt(x, z)
    if (!rows.has(region)) rows.set(region, [])
    rows.get(region).push(i)
  }
  for (const [region, indices] of rows) {
    stand = meshData()
    for (const i of indices) {
      if (isLawnTree(trees[i]) || !visibleTree(trees[i])) continue
      const [x, z] = trees[i]
      const near =
        (x < -199 && meadowClearance(x, z) > -5.5) ||
        (x > -100 && x < 148 && Math.abs(z) < 48) ||
        (x > -10 && x < 60 && z < 85 && z > 50)
      const level = i < 14 ? 2 : near ? 1 : 0
      tree(trees[i], level)
    }
    if (region === regionAt(-78, -105)) cedarBed(art, fineLeaves, low)
    if (stand.offset()) {
      art.register('standWood', stand.finish())
      shape('standWood', 0, 0, 0, 1, 1, 1, '#fff', 0, timber)
    }
    art.flush(typeof region === 'string' ? region : null)
  }
  groveBranches(art, clusters, low)
  hillsideBrush(art, fineLeaves, low, poles, timber, bankSupports)
  overlookShrubs(art, fan, brush, low)
  leaves = fullLeaves
  return fan
}
