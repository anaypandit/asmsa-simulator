import * as T from 'three'
import { ground, hillSurface, inflate } from './elevation.js'
import { hillCover } from './hillside-data.js'
import { gravelRoad, wheelTrack, nearLine, meadowClearance, shelter } from './upland.js'
import { inside } from './layout.js'
import { random, TAU } from './campus.js'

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
