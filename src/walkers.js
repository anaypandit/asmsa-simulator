import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { paths, surface, clamp, blocked, PI } from './campus.js'
import { choices } from './avatar.js'

// Local scenery only. Each figure follows part of a public exterior path.
// Positions are deterministic and have no relationship to real people.
const routes = [
  // path, first and last point, offset in metres, stride speed, clothing
  [1, 0, -1, 12, 1.14, 1],
  [1, 0, -1, 71, 1.33, 2],
  [6, 1, 6, 16, 1.28, 4],
  [5, 0, -1, 5, 1.21, 3],
  [13, 1, -1, 26, 1.18, 0],
  [17, 0, -1, 50, 1.35, 4],
  [19, 1, -1, 17, 1.16, 1],
  [24, 0, -1, 46, 1.14, 2],
  [20, 0, -1, 18, 1.26, 3],
]
function track([index, first, last, offset, speed, color], id) {
  const points = paths[index].slice(first, last === -1 ? undefined : last + 1)
  let length = 0
  const segments = points.slice(1).map(([a, b], i) => {
    const [x, z] = points[i]
    const d = Math.hypot(a - x, b - z)
    const seg = { x, z, dx: (a - x) / d, dz: (b - z) / d, start: length, end: length + d }
    length += d
    return seg
  })
  function at(distance) {
    const v = clamp(distance, 0, length)
    const seg = segments.find((s) => s.end >= v) || segments.at(-1)
    return { x: seg.x + (v - seg.start) * seg.dx, z: seg.z + (v - seg.start) * seg.dz }
  }
  return { at, length, phase: offset, speed, color, id, detour: 0 }
}
export function createWalkers(scene, shadowMaterial) {
  const actors = routes.map(track)
  // Articulated pieces are batched, including eye and shoe details. No
  // per-character draw calls or shadow-map updates are needed.
  const pieces = new T.InstancedMesh(
    new RoundedBoxGeometry(1, 1, 1, 1, 0.17),
    new T.MeshLambertMaterial(),
    actors.length * 30,
  )
  pieces.receiveShadow = true
  const shade = shadowMaterial.clone()
  shade.opacity = 0.7
  const shadows = new T.InstancedMesh(new T.PlaneGeometry(1.22, 0.88), shade, actors.length)
  for (const mesh of [pieces, shadows]) {
    // Reflection previews render the static scene before the first step.
    // Empty instance buffers must not draw at the origin by the tower.
    mesh.count = 0
    mesh.frustumCulled = false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    scene.add(mesh)
  }
  const obj = new T.Object3D()
  const color = new T.Color()
  return (state, opts, camera, dt, light) => {
    const active =
      opts.walkers &&
      !opts.reduced &&
      state.mode !== 'avatar' &&
      state.mode !== 'photo' &&
      light !== 'Night'
    pieces.visible = shadows.visible = active
    if (!active) return
    pieces.count = shadows.count = 0
    for (const actor of actors) {
      const { at, length, speed, id } = actor
      const cycle = length + 1.35
      actor.phase = (actor.phase + dt * speed) % (cycle * 2)
      const reverse = actor.phase >= cycle
      const t = actor.phase % cycle
      const d = reverse ? length - t : t
      const point = at(d)
      const separation = Math.hypot(point.x - camera.x, point.z - camera.z)
      if (separation > 85) continue
      const ahead = at(d + 0.82),
        behind = at(d - 0.82)
      const angle = Math.atan2(ahead.x - behind.x, ahead.z - behind.z)
      const turn = clamp((t - length) / 1.35, 0, 1)
      const heading = angle + (reverse ? PI : 0) + turn * turn * (3 - 2 * turn) * PI
      const cos = Math.cos(heading),
        sin = Math.sin(heading)
      const player = state.p
      const near = state.mode === 'play' ? Math.hypot(point.x - player.x, point.z - player.z) : Infinity
      // Keep the gap between the follow camera and the player clear as well.
      // Otherwise an oncoming walker can fill the frame after a teleport.
      const dx = camera.x - player.x,
        dz = camera.z - player.z
      const span = Math.max(0.001, dx * dx + dz * dz)
      const tEye = clamp(((point.x - player.x) * dx + (point.z - player.z) * dz) / span, 0, 1)
      const gap =
        state.mode === 'play'
          ? Math.hypot(point.x - player.x - dx * tEye, point.z - player.z - dz * tEye)
          : Infinity
      const streetView = state.mode === 'play' && opts.eye
      const giveWay = clamp(streetView ? (5 - near) / 3.2 : (3.35 - gap) / 2.15, 0, 1)
      actor.detour += (giveWay - actor.detour) * (1 - Math.exp(-dt * 8))
      const lateral = (id % 2 ? 1 : -1) * (0.18 + actor.detour * (streetView ? 1.21 : 0.88))
      const sx = point.x + Math.cos(angle) * lateral,
        sz = point.z - Math.sin(angle) * lateral
      const clear = !blocked(sx, sz, 0.28)
      const x = clear ? sx : point.x,
        z = clear ? sz : point.z
      const y = surface(x, z)
      if (Math.hypot(x - player.x, z - player.z) < 0.64 && state.mode === 'play') continue
      const height = 0.88 + 0.035 * (id % 4)
      // Keep a life-size figure when crossing the camera. At eye level,
      // allow extra personal space in case a wall prevented the detour.
      if (Math.hypot(camera.x - x, camera.z - z) < (streetView ? 1.23 : 2.25) && camera.y < y + 3) continue
      if (
        state.mode === 'play' &&
        !streetView &&
        tEye > 0 &&
        tEye < 1 &&
        Math.hypot(x - player.x - dx * tEye, z - player.z - dz * tEye) < 0.59 &&
        camera.y < y + 4
      )
        continue
      const scale = height
      const stride = Math.min(1, Math.max(0, length - t) * 1.6, t * 1.6)
      const step = actor.phase * 4.33
      const swing = Math.sin(step) * stride
      const lift = Math.abs(Math.cos(step)) * 0.039 * stride
      const jacket = choices.Jacket[actor.color],
        skin = choices.Skin[(3 + id * 5) % 6],
        hair = choices.Hair[(1 + id * 3) % 5],
        bag = choices.Backpack[(id + 1) % 6],
        navy = '#27364c',
        ivory = '#fff2d7'
      function part(u, v, w, width, h, depth, tint, tilt = 0) {
        obj.position.set(
          x + (u * cos + w * sin) * scale,
          y + (v + lift) * scale,
          z + (w * cos - u * sin) * scale,
        )
        obj.rotation.set(tilt, heading, 0, 'YXZ')
        obj.scale.set(width * scale, h * scale, depth * scale)
        obj.updateMatrix()
        pieces.setMatrixAt(pieces.count, obj.matrix)
        pieces.setColorAt(pieces.count++, color.set(tint))
      }
      obj.position.set(x, y + 0.06, z)
      obj.rotation.set(-PI / 2, heading, 0, 'YXZ')
      obj.scale.setScalar(scale)
      obj.updateMatrix()
      shadows.setMatrixAt(shadows.count++, obj.matrix)
      part(0, 1.04, 0, 0.45, 0.567, 0.34, jacket)
      part(0, 0.81, 0, 0.432, 0.09, 0.333, navy)
      part(0, 1.365, 0, 0.21, 0.17, 0.19, skin)
      part(0, 1.59, 0.037, 0.46, 0.45, 0.423, skin)
      part(0, 1.79, 0.007, 0.51, 0.256, 0.483, hair)
      part(0, 1.62, -0.139, 0.48, id % 3 === 1 ? 0.61 : 0.29, 0.21, hair)
      part(0, 1.08, -0.225, 0.387, 0.472, 0.212, bag)
      part(0, 0.99, -0.348, 0.337, 0.197, 0.061, bag)
      if (id % 4 === 3) {
        part(0, 1.9, 0, 0.56, 0.17, 0.52, jacket)
        part(0, 1.82, 0.235, 0.54, 0.047, 0.33, jacket)
      }
      for (const side of [-1, 1]) {
        const a = side * swing
        part(0.092 * side, 1.6, 0.248, 0.037, 0.05, 0.019, '#241c23')
        part(0.14 * side, 1.103, 0.158, 0.054, 0.407, 0.062, bag)
        part(0.107 * side, 0.477, a * 0.151, 0.184, 0.676, 0.218, navy, -a * 0.46)
        part(
          0.107 * side,
          0.097 + Math.max(0, -side * Math.cos(step)) * 0.091 * stride,
          0.047 + a * 0.298,
          0.196,
          0.157,
          0.299,
          ivory,
        )
        part(0.27 * side, 1.052, -0.08 * a, 0.148, 0.464, 0.211, jacket, a * 0.405)
        part(0.27 * side, 0.79, -0.175 * a, 0.13, 0.156, 0.153, skin)
      }
    }
    pieces.instanceMatrix.needsUpdate = true
    if (pieces.instanceColor) pieces.instanceColor.needsUpdate = true
    shadows.instanceMatrix.needsUpdate = true
  }
}
