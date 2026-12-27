import * as T from 'three'
import { scatterDetail } from './screen-detail.js'
import { ground, hillSurface, inflate } from './elevation.js'
import { hillCover, lowGrowth } from './hillside-data.js'
import {
  gravelRoad,
  wheelTrack,
  nearLine,
  meadowClearance,
  shelter,
  greenhouse,
  driveExit,
  upperRoutes,
  pad,
  entryFlare,
  lotHead,
  buildingClearing,
} from './upland.js'
import { inside } from './layout.js'
import { contains } from './interior/model.js'
import { blur } from './paint.js'
import { random, TAU, trees } from './campus.js'

// An interpretation of the uneven July vegetation. Short tufts bend
// out from a darker center. One set of blade shapes is reused across
// the open area. Their color and density follow the cover classes.
function tuft() {
  const p = [],
    color = [],
    n = []
  const rnd = random(925)
  for (let j = 0; j < 9; j++) {
    const a = j * 2.399 + 0.16 * rnd()
    const dx = Math.cos(a),
      dz = Math.sin(a)
    const r = 0.16 + 0.36 * rnd(),
      width = 0.032 + 0.034 * rnd()
    const x = r * dx,
      z = r * dz,
      h = 0.4 + 0.6 * rnd()
    p.push(
      x - width * dz,
      0,
      z + width * dx,
      x + width * dz,
      0,
      z - width * dx,
      x + 0.23 * dx,
      h,
      z + 0.23 * dz,
    )
    color.push(0.61, 0.59, 0.46, 0.61, 0.64, 0.46, 1.29, 1.23, 1.054)
    for (let i = 0; i < 3; i++) n.push(0.14 * dx, 0.99, 0.14 * dz)
  }
  const geo = new T.BufferGeometry()
  for (const [key, raw] of [
    ['position', p],
    ['color', color],
    ['normal', n],
  ])
    geo.setAttribute(key, new T.Float32BufferAttribute(raw, 3))
  return geo
}
export function clearingDetail(scene, low) {
  const rnd = random(246183)
  const cover = inflate(hillCover)
  const spot = new T.Object3D(),
    color = new T.Color()
  const blades = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  blades.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      '#include <normal_fragment_begin>\n normal*=gl_FrontFacing?1.:-1.;',
    )
  }
  const stems = tuft()
  const matrix = (geo, mat, count) => {
    const mesh = new T.InstancedMesh(geo, mat, count)
    mesh.count = 0
    mesh.receiveShadow = true
    scatterDetail(mesh, geo === stems ? 0.236 : 0.184)
    scene.add(mesh)
    return () => {
      spot.updateMatrix()
      mesh.setColorAt(mesh.count, color)
      mesh.setMatrixAt(mesh.count++, spot.matrix)
    }
  }
  const density = low ? 1.37 : 3.53
  const straw = new T.Color(0xc7b164)
  const hues = [0x99904e, 0xa29c55, 0xaead60, 0x98a951, 0x749240, 0x62863a, 0x537738, 0x486434]
  // Keep small batches so camera frustum culling can skip the whole
  // field from the main campus and render only near sections on foot.
  for (let u = -398; u < -258; u += 35) {
    const tries = Math.floor(35 * 96 * density)
    const place = matrix(stems, blades, tries)
    for (let i = 0; i < tries; i++) {
      const x = u + 35 * rnd(),
        z = -39 + 96 * rnd()
      if (meadowClearance(x, z) < -2) continue
      const v = cover[Math.floor((x + 400) * 2) + Math.floor((z + 60) * 2) * 360]
      if (v === 0 || (v < 4 && rnd() > [0, 0.02, 0.14, 0.44][v])) continue
      if (
        x > -302 &&
        (inside(shelter, x, z, 0.2) || nearLine(gravelRoad, x, z, 2.06) || nearLine(wheelTrack, x, z, 1.41))
      )
        continue
      const y = ground(x, z)
      if (hillSurface(x, z) - y > 0.065) continue
      const shade = 0.61 + 0.67 * rnd()
      color.setHex(hues[v]).multiplyScalar(shade)
      if (rnd() < 0.072) color.lerp(straw, 0.59)
      const len = (0.4 + 0.69 * rnd()) * (0.135 + v * 0.018)
      spot.scale.set(0.21 + rnd() * 0.24, len, 0.243 + rnd() * 0.191)
      spot.rotation.set(0, TAU * rnd(), 0)
      spot.position.set(x, y - 0.045, z)
      place()
    }
  }
  const count = low ? 2440 : 6230
  const scatter = matrix(
    new T.DodecahedronGeometry(1, 0),
    new T.MeshLambertMaterial({ flatShading: true }),
    count,
  )
  // The two piles are relief surfaces. Pebbles give scale without
  // changing the measured profile used for the collision surface.
  for (let i = 0; i < count; i++) {
    const west = i % 2 === 0
    const x = (west ? -326 : -300) + rnd() * 20,
      z = (west ? 1 : -15) + rnd() * 18
    const y = hillSurface(x, z)
    if (y - ground(x, z) < 0.065) continue
    const r = 0.048 + 0.18 * rnd() ** 4
    spot.position.set(x, y - 0.018, z)
    spot.scale.set(r, 0.67 * r * (0.43 + rnd()), 0.92 * r)
    spot.rotation.set(0.51 * rnd(), TAU * rnd(), 0.18 + rnd() * 0.7)
    color.setHex(west ? 0xbab4a2 : 0x968b7b).multiplyScalar(0.5 + 0.68 * rnd())
    scatter()
  }
}

// Low returns supported by multiple points within 1.26 m of the ground.
// Positions come from their centroid within each two-metre bin. The
// inferred plants stay clear of the modeled paths, drives and structures.
let brush
export function groveCover() {
  if (brush) return brush
  const data = inflate(lowGrowth)
  const cells = 112 * 80
  if (data.length !== 2 * cells) throw Error('Incomplete hillside cover')
  brush = []
  for (let i = 0; i < cells; i++) {
    if (!data[i]) continue
    const shift = data[i + cells]
    const x = (i % 112) * 2 - 424 + ((shift & 15) + 0.5) / 8
    const z = Math.floor(i / 112) * 2 - 80 + (Math.floor(shift / 16) + 0.5) / 8
    const distance = meadowClearance(x, z)
    if (x > -217 || distance < -38 || Math.abs(z) > 73) continue
    if (
      inside(shelter, x, z, 1.82) ||
      inside(greenhouse, x, z, 1.82) ||
      nearLine(driveExit, x, z, 4.32) ||
      nearLine(gravelRoad, x, z, 3.85) ||
      nearLine(wheelTrack, x, z, 2.93) ||
      upperRoutes.some((line) => nearLine(line, x, z, 2.45)) ||
      [pad, entryFlare, lotHead].some((poly) => contains(poly, x, z) || nearLine(poly, x, z, 1.51))
    )
      continue
    const h = data[i] * 0.1
    // A low branch can share a bin with the walkable verge. Keep
    // access open there and leave the full height to the banks.
    const height = distance > -1.27 ? Math.min(0.465, h) : h
    const r = Math.min(1.27, 0.291 + height * 0.417)
    brush.push({ x, z, h: height, r, design: buildingClearing(x, z) })
  }
  return brush
}

export function groveBranches(art, material, low) {
  const rng = random(872701)
  const palette = ['#536626', '#617839', '#364e21', '#687839', '#526132', '#465428']
  const rows = new Map()
  for (const b of groveCover()) {
    const id = b.design ? 'wellness' : Math.floor(b.x / 56) + 16 * Math.floor(b.z / 63)
    if (!rows.has(id)) rows.set(id, [])
    rows.get(id).push(b)
  }
  for (const [id, group] of rows) {
    for (const { x, z, h, r } of group) {
      const base = ground(x, z)
      const pick = () => palette[Math.floor(palette.length * rng())]
      const a = TAU * rng()
      const foot = [x, base - 0.19, z]
      // A tall, narrow patch reads as a sapling. Carry foliage on
      // open forks, leaving a little daylight along the stem. Bushes
      // keep their lower sprays and hard edges are avoided on slopes.
      const tall = h > 1.78
      const dy = tall ? 0.732 : 0.526
      const crownHeight = tall ? 0.277 : 0.447
      const sway = r * (tall ? 0.167 : 0.063)
      const cx = x + sway * Math.cos(a),
        cz = z + sway * Math.sin(a)
      const top = [cx, base + h * dy, cz]
      const fork = [x, base + h * (tall ? 0.365 : 0.212), z]
      const width = tall ? 0.684 : 0.86
      const radius = r * (width + 0.071 * rng())
      art.shape('leafMass', ...top, radius, h * crownHeight, radius * 0.905, pick(), a, material)
      if (h < 0.71) continue
      art.beam(foot, fork, h * 0.032, '#50432b', 'trunk')
      art.beam(fork, top, h * 0.025, '#5a4a31', 'trunk')
      for (let j = 0; j < (low ? 2 : 4); j++) {
        const t = a + j * 2.326
        const len = r * (0.49 + 0.218 * rng())
        const up = tall ? 0.374 + 0.291 * rng() : 0.268 + 0.245 * rng()
        const end = [x + len * Math.cos(t), base + h * up, z + len * Math.sin(t)]
        art.beam([x, base + h * (tall ? 0.213 : 0.115), z], end, h * 0.014, '#59482c', 'trunk')
        const l = r * (0.378 + 0.142 * rng())
        art.shape(
          'leafMass',
          ...end,
          l,
          Math.min(l * 1.21, h * (0.18 + 0.073 * rng())),
          l * 0.831,
          pick(),
          t,
          material,
          0.32 * (rng() - 0.46),
          0.17,
        )
      }
    }
    art.flush(id === 'wellness' ? id : null)
  }
}

// Tinted humus beneath stands of trees, drawn below all the roads
// and paving. Seed each patch independently so approaching the edge
// of the high-resolution ground window never re-rolls the pattern.
export function uplandFloor(g, near = () => true) {
  for (const { x, z, r } of groveCover()) if (near(x, z, r * 1.63)) blur(g, x, z, r * 1.63, '#3e301ab8')
  for (const [x, z, , r, crown] of trees) {
    if (crown || x > -209 || !near(x, z, r * 1.55)) continue
    const rng = random(Math.round(x * 3419 + z * 7341))
    blur(g, x, z, 1.252 * r, rng() > 0.4 ? '#674622ce' : '#4b431eca')
    for (let j = 0; j < 10; j++) {
      const u = x + (0.5 - rng()) * r * 1.54,
        v = z + (0.5 - rng()) * r * 1.53
      blur(g, u, v, r * (0.14 + 0.32 * rng()), j % 3 ? '#7b532872' : '#a38d4074')
    }
    if (!near(x, z, 2.37)) continue
    for (let j = 0; j < 68; j++) {
      const t = TAU * rng()
      const d = 2.23 * rng()
      const l = 0.023 + (0.042 + 0.011 * rng()) * rng()
      g.fillStyle = j % 3 ? '#c98d4f86' : '#512f199b'
      g.beginPath()
      g.ellipse(x + Math.cos(t) * d, z + Math.sin(t) * d, l, 0.47 * l, rng() * TAU, 0, TAU)
      g.fill()
    }
  }
}
