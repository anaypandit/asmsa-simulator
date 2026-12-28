import * as T from 'three'
import { closeFaces, copyFigure } from './character-detail.js'
import { clothing } from './character-material.js'
import { tailor } from './character-mesh.js'
import { ballCap, settleHair } from './character-head.js'
import { newStride, advanceStride, stridePose } from './stride.js'
import { poseBody, shoeProfile } from './character-rig.js'
import { paths, surface, clamp, blocked, PI } from './campus.js'
import { choices, person } from './avatar.js'

// Local scenery only. Each figure follows part of a public exterior path.
// Positions are deterministic and have no relationship to real people.
const routes = [
  // Path, trim at either end in metres, start offset, speed, outfit.
  // Use distances rather than vertex indices so smoothing a bend never
  // shortens a walk or strands a figure beside the same tree.
  [1, 0, 0, 12, 1.14, 1],
  [1, 0, 0, 71, 1.33, 2],
  [10, 1.2, 5.4, 16, 1.28, 4],
  [5, 0, 0, 5, 1.21, 3],
  [13, 7.55, 0, 26, 1.18, 0],
  [17, 0, 1.3, 50, 1.35, 4],
  [19, 2.59, 0, 17, 1.16, 1],
  [24, 0, 0, 46, 1.14, 2],
  [20, 1.3, 1.8, 18, 1.26, 3],
]
function track([index, first, last, offset, speed, color], id) {
  const points = paths[index]
  let length = 0,
    crossing,
    nearest = Infinity
  const segments = points.slice(1).map(([a, b], i) => {
    const [x, z] = points[i]
    const d = Math.hypot(a - x, b - z)
    const seg = { x, z, dx: (a - x) / d, dz: (b - z) / d, start: length, end: length + d }
    length += d
    if (index === 1 || index === 5) {
      const gap = Math.hypot(a - 23.68, b - 15.6)
      if (gap < nearest) {
        nearest = gap
        crossing = length - first
      }
    }
    return seg
  })
  length -= first + last
  function at(distance) {
    const v = first + clamp(distance, 0, length)
    const seg = segments.find((s) => s.end >= v) || segments.at(-1)
    return { x: seg.x + (v - seg.start) * seg.dx, z: seg.z + (v - seg.start) * seg.dz }
  }
  const lane = index === 1 ? 0.34 : 0.18
  return {
    at,
    length,
    phase: offset,
    speed,
    color,
    id,
    lane,
    offset: lane,
    pace: 1,
    crossing,
    yieldWay: index === 5,
  }
}
function paceAtJunction(actor, actors, dt) {
  // At the lawn intersection, let both walkers on the outer arc pass
  // before crossing their lanes. Stop short of the arc in either direction.
  let target = 1
  if (actor.yieldWay && actor.toJunction > 1.3 && actor.toJunction < 2.5) {
    const occupied = actors.some(
      (other) => !other.yieldWay && other.toJunction < 5.4 && other.toJunction > -1.05,
    )
    if (occupied) target = clamp((actor.toJunction - 1.74) * 1.7, 0, 1)
  }
  actor.pace += (target - actor.pace) * (1 - Math.exp(-dt * 11))
  return actor.pace
}
export function createWalkers(scene, shadowMaterial) {
  const actors = routes.map(track)
  // All figures and joints share one low-detail mesh. Only re-pack the
  // small index buffer when someone enters or leaves the visible set.
  const fabric = tailor(true)
  for (const actor of actors) {
    const { id, color } = actor
    const outfit = {
      Skin: { color: choices.Skin[(3 + id * 5) % 6], finish: 1 },
      Hair: { color: choices.Hair[(1 + id * 3) % 5], finish: 2 },
      Jacket: choices.Jacket[color],
      Backpack: [2, 5, 7].includes(id) ? null : choices.Backpack[(id + 1) % 6],
      short: id % 2 === 1 || id === 8,
      Pants: ['#2f3946', '#526780', '#525044', '#303537', '#887765'][id % 5],
    }
    actor.scale = 0.897 + (id % 4) * 0.039
    actor.width = actor.scale * (0.94 + 0.045 * ((id * 7) % 4))
    actor.gait = newStride()
    actor.gait.phase = (id * 0.423) % 1
    actor.first = fabric.count()
    actor.rig = person(fabric, outfit, id % 3)
    if (id % 4 === 3) {
      ballCap(fabric, actor.rig, outfit)
    }
    actor.last = fabric.count()
  }
  const { mesh } = fabric.finish(clothing())
  const sole = shoeProfile(mesh.geometry, actors[0].rig)
  for (const actor of actors) if (actor.id % 4 === 3) actor.rig.crown.scale.setScalar(0.78)
  const geometry = mesh.geometry,
    indices = geometry.index
  indices.setUsage(T.DynamicDrawUsage)
  const template = indices.array.slice()
  const details = closeFaces(mesh, actors, 2)
  let visible = 0,
    nearby = 0
  geometry.setDrawRange(0, 0)
  const shade = shadowMaterial.clone()
  shade.opacity = 0.62
  const shadows = new T.InstancedMesh(new T.PlaneGeometry(1, 1), shade, actors.length * 3)
  shadows.count = 0
  shadows.frustumCulled = false
  shadows.instanceMatrix.setUsage(T.DynamicDrawUsage)
  const stamp = new T.Matrix4()
  const right = new T.Vector3(),
    back = new T.Vector3(),
    up = new T.Vector3()
  scene.add(mesh, shadows)
  return (state, opts, camera, dt, light, eye) => {
    const active =
      opts.walkers &&
      !opts.reduced &&
      state.mode !== 'avatar' &&
      state.mode !== 'photo' &&
      light !== 'Night'
    mesh.visible = shadows.visible = active
    if (!active) return
    shadows.count = 0
    let mask = 0
    const onFoot = state.mode === 'play' && !state.indoor
    for (const actor of actors) {
      const { at, length, speed, id } = actor
      const ease = 0.46,
        walk = length + ease,
        cycle = walk + 1.35
      actor.phase = (actor.phase + dt * speed * paceAtJunction(actor, actors, dt)) % (cycle * 2)
      const reverse = actor.phase >= cycle
      const t = actor.phase % cycle
      // Ease the feet to rest while turning around. Derive the stride
      // from actual progress so they do not skate through the last step.
      const along =
        t < ease
          ? (t * t) / (2 * ease)
          : t > length
            ? length - Math.max(0, walk - t) ** 2 / (2 * ease)
            : t - ease / 2
      const d = reverse ? length - along : along
      const travel = actor.lastD === undefined ? speed * dt : Math.abs(d - actor.lastD)
      actor.lastD = d
      if (actor.crossing !== undefined) actor.toJunction = (actor.crossing - d) * (reverse ? -1 : 1)
      advanceStride(actor.gait, dt, travel / actor.width, false)
      const point = at(d)
      const separation = Math.hypot(point.x - camera.x, point.z - camera.z)
      if (separation > 85) continue
      const ahead = at(d + 0.82),
        behind = at(d - 0.82)
      const angle = Math.atan2(ahead.x - behind.x, ahead.z - behind.z)
      const turn = clamp((t - walk) / 1.35, 0, 1)
      const heading = angle + (reverse ? PI : 0) + turn * turn * (3 - 2 * turn) * PI
      const cos = Math.cos(heading),
        sin = Math.sin(heading)
      const player = state.p
      const near = onFoot ? Math.hypot(point.x - player.x, point.z - player.z) : Infinity
      // Keep the gap between the follow camera and the player clear as well.
      // Otherwise an oncoming walker can fill the frame after a teleport.
      const dx = camera.x - player.x,
        dz = camera.z - player.z
      const span = Math.max(0.001, dx * dx + dz * dz)
      const tEye = clamp(((point.x - player.x) * dx + (point.z - player.z) * dz) / span, 0, 1)
      const gap = onFoot
        ? Math.hypot(point.x - player.x - dx * tEye, point.z - player.z - dz * tEye)
        : Infinity
      const streetView = onFoot && opts.eye
      const giveWay = clamp(streetView ? (5 - near) / 3.2 : (3.35 - gap) / 2.15, 0, 1)
      const desired = actor.lane + giveWay * (streetView ? 1.21 : 0.88)
      actor.offset += (desired - actor.offset) * (1 - Math.exp(-dt * 8))
      const side = id % 2 ? 1 : -1
      const ux = side * Math.cos(angle),
        uz = -side * Math.sin(angle)
      // A planter can narrow the path by only a few centimetres. Find
      // the remaining space instead of snapping back to the centreline.
      const obstructed = (v) => blocked(point.x + ux * v, point.z + uz * v, 0.28)
      if (obstructed(actor.offset)) {
        let lo = 0,
          hi = actor.offset
        for (let i = 0; i < 6; i++) {
          const mid = (lo + hi) / 2
          if (obstructed(mid)) hi = mid
          else lo = mid
        }
        actor.offset = lo
      }
      const x = point.x + ux * actor.offset,
        z = point.z + uz * actor.offset
      const y = surface(x, z)
      if (Math.hypot(x - player.x, z - player.z) < 0.64 && onFoot) continue
      // Keep a life-size figure when crossing the camera. At eye level,
      // allow extra personal space in case a wall prevented the detour.
      if (Math.hypot(camera.x - x, camera.z - z) < (streetView ? 1.23 : 2.25) && camera.y < y + 3) continue
      if (
        onFoot &&
        !streetView &&
        tEye > 0 &&
        tEye < 1 &&
        Math.hypot(x - player.x - dx * tEye, z - player.z - dz * tEye) < 0.59 &&
        camera.y < y + 4
      )
        continue
      mask |= 1 << id
      const { scale, rig, gait } = actor
      rig.origin.position.set(x, y, z)
      rig.origin.rotation.y = heading
      rig.origin.scale.set(actor.width, scale, actor.width)
      const elevation = (u, v) => surface(x + cos * u + sin * v, z - sin * u + cos * v) - y
      const roll = clamp((elevation(0.22, 0) - elevation(-0.22, 0)) / 0.44, -0.46, 0.46)
      const pitch = clamp((elevation(0, 0.27) - elevation(0, -0.27)) / 0.54, -0.48, 0.48)
      const level =
        separation < 12
          ? (u, v) => elevation(u * actor.width, v * actor.width) / scale
          : (u, v) => ((roll * u + pitch * v) * actor.width) / scale
      const pose = stridePose(gait, level, 0, false, separation < 12 ? sole : undefined)
      poseBody(rig, pose, actor.phase / speed)
      settleHair(rig, actor.gait.phase * PI * 2, pose.amount)
      // The wide ambient shadow and small contacts conform to the slope.
      function contact(a, b, h, w, d) {
        right.set(cos, roll, -sin).multiplyScalar(w * scale)
        back.set(-sin, -pitch, -cos).multiplyScalar(d * scale)
        up.crossVectors(right, back).normalize()
        stamp.makeBasis(right, back, up)
        stamp.setPosition(
          x + actor.width * (a * cos + b * sin),
          y + h * scale + 0.034,
          z + actor.width * (b * cos - a * sin),
        )
        shadows.setMatrixAt(shadows.count++, stamp)
      }
      contact(0, 0, 0, 1.15, 0.97)
      if (separation < 28)
        for (const leg of pose.legs) {
          const toe = leg.z + 0.043
          const pressure = 1 - clamp((leg.y - 0.105 - leg.ground) * 5, 0, 0.96)
          contact(leg.x, toe, leg.ground, 0.4 * pressure, 0.53 * pressure)
        }
    }
    const detail = details(mask, eye)
    if (mask !== visible || detail !== nearby) {
      nearby = detail
      let count = 0
      for (const actor of actors) {
        if (!(mask & (1 << actor.id))) continue
        count = copyFigure(indices.array, template, count, actor, actor.last, detail & (1 << actor.id))
      }
      geometry.setDrawRange(0, count)
      indices.needsUpdate = true
      visible = mask
    }
    shadows.instanceMatrix.needsUpdate = true
  }
}
