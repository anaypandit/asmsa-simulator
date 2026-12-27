import { contextRoofs } from './neighbors.js'
import { valley, gridNorth } from './elevation.js'
import { bounds, clamp, surface, PI, sites, obstacles } from './campus.js'
import { blocks, buildings, inside, local, projections } from './layout.js'
import { westContact } from './selig-stair.js'

// Landmark heights in the same local frame as the roof geometry. Keep the
// marker slightly above the modeled feature to avoid obscuring its outline.
const tops = [22.91, 15.56, 14.03, 15.72, 13.08, 1.31, 15.1, 12.84, 3.46, 11.61, 19.14, 18.04]
const sizes = [81, 66, 69, 56, 86, 73, 88, 85, 38, 71, 112, 54]
const boxes = [...buildings, ...projections, ...contextRoofs]
// An overhead click should choose the same roof as a downward ray.
// The projecting Pine connector overlaps the low annex behind the hospital.
const overhead = [...boxes].sort((a, b) => b.y + b.h - (a.y + a.h))
const nearField = {
  center: 0,
  tower: 0,
  'glazed bay': 0,
  wing: 9,
  lounge: 9,
  cabEnd: 1,
  cab: 1,
  clock: 1,
  selig: 2,
  chapel: 3,
  link: 3,
  academic: 4,
  cic: 5,
  bridge: 6,
  greenhouse: 11,
}
function siteOf(b) {
  if (!b || b.kind === 'context') return null
  return sites[b.landmark ?? nearField[b.kind]]
}
export function siteAt(x, z) {
  return siteOf(overhead.find((b) => inside(b, x, z)))
}
export function anchor(s) {
  return { x: s.tx ?? s.x, z: s.tz ?? s.z, y: tops[s.id] ?? surface(s.x, s.z) + 0.3 }
}
export function framing(s, aspect, h = 800) {
  // Look up the long hill, with the academic campus in the foreground.
  // On a short screen keep the far marker under the toolbar.
  if (!s) {
    if (aspect < 1) {
      const t = clamp((aspect - 0.46) / 0.48, 0, 1)
      return {
        x: 68,
        z: 10,
        y: 6,
        yaw: -1.33 + 0.23 * t,
        pitch: 0.777 - 0.218 * t,
        d: Math.min(589, Math.max(223, 197 / aspect)),
      }
    }
    const t = clamp((aspect - 1) / 0.65, 0, 1),
      low = clamp((580 - h) / 210, 0, 1)
    return {
      x: 49 - 18 * t,
      z: -12,
      y: 6,
      yaw: -0.864 + 0.318 * t,
      pitch: 0.543 - 0.022 * t - 0.073 * low,
      d: Math.max(181 + 30 * low, (288 + 27 * low) / aspect),
    }
  }
  if (s.project) {
    const w = aspect * h
    if (s.concept) return planExtent(s, w, h)
    const foot = w <= 520 ? 218 : h <= 500 ? (s.preview ? 135 : 119) : s.preview ? 224 : 188
    const header = w <= 760 || h <= 500 ? 64 : 91
    const top = header + (s.preview && w < 850 && h > 500 ? 45 : 0)
    const available = Math.max(110, h - foot - top)
    const factor = 2 * Math.tan(((aspect < 1 ? 60 : 51) * PI) / 360)
    const radius = Math.max(s.w, s.r)
    const d = Math.min(
      540,
      Math.max(
        s.d,
        s.preview
          ? Math.max(
              ((s.fitWidth ?? 22) * h) /
                (factor * Math.max(80, w * 0.5 - (s.fitWidth ? (w <= 520 ? 59 : 67) : 61))),
              ((s.fitHeight ?? 13.6) * h) / (factor * available * 0.448),
            ) + 8
          : radius * (h / (factor * Math.min(w * 0.295, available * 0.44)) + Math.cos(s.pitch)),
      ),
    )
    // Shift along the image's vertical axis. The area of interest stays
    // centered between the navigation bar and the source caption.
    const shift = (((foot - top) * 0.5) / h) * d * factor
    const flat = shift * Math.sin(s.pitch)
    // The parking-side gable sits closer to the camera. Allow for its
    // perspective and the compass on a portrait display.
    const side = s.fitWidth ? ((d * factor) / h) * clamp(w * 0.069, 31, 74) : 0
    return {
      x: s.x - flat * Math.sin(s.yaw) - side * Math.cos(s.yaw),
      z: s.z - flat * Math.cos(s.yaw) + side * Math.sin(s.yaw),
      y: s.y + (s.preview ? 0.84 : 0) - shift * Math.cos(s.pitch),
      yaw: s.yaw,
      pitch: s.pitch,
      d,
    }
  }
  const { x, z, y } = anchor(s)
  const scale = aspect < 1 ? Math.min(1.56, 1 / Math.pow(aspect, 0.57)) : 1
  return {
    x,
    z,
    y: (surface(x, z) + y) * 0.5,
    yaw: s.yaw,
    pitch: s.id === 8 ? 0.79 : 0.528,
    d: (sizes[s.id] ?? 49) * scale,
  }
}
export function stepOrbit(current, goal, dt, reduced = false) {
  const k = reduced ? 1 : 1 - Math.exp(-dt * 7.4)
  let moved = false
  for (const key of ['x', 'z', 'y', 'yaw', 'pitch', 'd']) {
    let delta = goal[key] - current[key]
    if (key === 'yaw') delta = Math.atan2(Math.sin(delta), Math.cos(delta))
    if (delta !== 0) {
      moved = true
      current[key] = Math.abs(delta) < 0.00005 || reduced ? goal[key] : current[key] + delta * k
    }
  }
  return moved
}
export function pan(goal, right, forward, project = false) {
  const c = Math.cos(goal.yaw),
    s = Math.sin(goal.yaw)
  const x = clamp(goal.x - c * right + s * forward, project ? -412 : bounds[0], bounds[2])
  const z = clamp(goal.z + s * right + c * forward, bounds[1], project ? 156 : bounds[3])
  // Preserve the height above the terrain when panning a framed roof or
  // a pair of lidar points. The coarser grid smooths individual steps.
  goal.y += valley(x, z) - valley(goal.x, goal.z)
  goal.x = x
  goal.z = z
}
export function rotate(goal, turn, rise) {
  goal.yaw += turn
  goal.pitch = clamp(goal.pitch + rise, 0.19, PI * 0.49)
}
export function lens(q, aspect) {
  const fov = aspect < 1 ? 60 : 51
  const dy = q.d * Math.sin(q.pitch),
    flat = q.d * Math.cos(q.pitch)
  const x = q.x - flat * Math.sin(q.yaw),
    z = q.z - flat * Math.cos(q.yaw)
  let y = q.y + dy
  // Preserve the focus even when a neighboring roof rises into the boom.
  // Blend up over a few metres at the edges rather than popping between heights.
  const raise = (top, weight) => {
    y += (Math.max(y, top) - y) * weight
  }
  raise(valley(x, z) + 6.4, 1)
  if (x > -406 && x < 210 && Math.abs(z) < 148) {
    raise(surface(x, z) + 6.1, 1)
    for (const b of boxes) {
      if (!inside(b, x, z, 10)) continue
      const [u, v] = local(b, x, z)
      const gap = Math.max(0, Math.abs(u) - b.w / 2, Math.abs(v) - b.d / 2)
      const k = clamp((10 - gap) / 7.8, 0, 1)
      raise(b.y + b.h + (b.kind === 'chapel' ? 10 : 4.4), k * k * (3 - 2 * k))
    }
  }
  const pitch = Math.atan2(y - q.y, flat),
    yaw = q.yaw
  const S = Math.sin(yaw),
    C = Math.cos(yaw),
    s = Math.sin(pitch),
    c = Math.cos(pitch)
  return {
    x,
    y,
    z,
    yaw,
    pitch,
    fov,
    aspect,
    focus: { x: q.x, y: q.y, z: q.z, d: q.d },
    f: [S * c, -s, C * c],
    r: [-C, 0, S],
    u: [S * s, c, C * s],
    tan: Math.tan((fov * PI) / 360),
  }
}
export function project(l, p) {
  const x = p.x - l.x,
    y = p.y - l.y,
    z = p.z - l.z
  const dot = (a) => a[0] * x + a[1] * y + a[2] * z
  const depth = dot(l.f)
  if (depth < 0.2) return null
  return {
    x: 0.5 + (0.5 * dot(l.r)) / (depth * l.tan * l.aspect),
    y: 0.5 - (0.5 * dot(l.u)) / (depth * l.tan),
    depth,
  }
}
// Clip in world coordinates before projection. At high zoom the camera
// can pass over a corner while the rest of a proposal is still in view.
export function projectOutline(l, polygon) {
  const near = 0.21
  const distance = (p) => (p.x - l.x) * l.f[0] + (p.y - l.y) * l.f[1] + (p.z - l.z) * l.f[2]
  const result = []
  let first = polygon.at(-1),
    a = distance(first)
  for (const second of polygon) {
    const b = distance(second)
    if (a < near !== b < near) {
      const t = (near - a) / (b - a)
      result.push(
        project(l, {
          x: first.x + (second.x - first.x) * t,
          y: first.y + (second.y - first.y) * t,
          z: first.z + (second.z - first.z) * t,
        }),
      )
    }
    if (b >= near) result.push(project(l, second))
    first = second
    a = b
  }
  return result
}
function rayBox(origin, dir, b) {
  const [u, v] = local(b, origin.x, origin.z),
    c = Math.cos(b.a),
    s = Math.sin(b.a)
  let start = 0,
    end = Infinity
  for (const [val, delta, r] of [
    [u, c * dir[0] - s * dir[2], b.w * 0.5],
    [v, s * dir[0] + c * dir[2], b.d * 0.5],
    [origin.y - b.y - b.h * 0.5, dir[1], b.h * 0.5],
  ]) {
    if (Math.abs(delta) < 1e-10) {
      if (Math.abs(val) > r) return Infinity
      continue
    }
    const a = (-r - val) / delta,
      d = (r - val) / delta
    start = Math.max(start, Math.min(a, d))
    end = Math.min(end, Math.max(a, d))
    if (start > end) return Infinity
  }
  return start
}
// Use the same camera basis used to lay out labels. Building hits select
// their public viewpoint. Ground hits never place the player on a roof.
function sightline(l, x, y) {
  const a = (x - 0.5) * 2 * l.tan * l.aspect,
    b = (0.5 - y) * 2 * l.tan
  return l.f.map((v, i) => v + l.r[i] * a + l.u[i] * b)
}
export function pick(l, x, y) {
  return firstHit(l, sightline(l, x, y), 850, 0.44)
}

export function aerialTarget(l, x, y) {
  const dir = sightline(l, x, y)
  if (dir[1] >= -0.032) return null
  const depth = firstHit(l, dir, l.focus.d * 3, 0.61, true)
  if (!depth) return null
  return { x: l.x + dir[0] * depth, y: l.y + dir[1] * depth, z: l.z + dir[2] * depth, depth }
}

// The ray parameter is forward depth, not Euclidean length. A hit keeps
// its projected pixel if both the eye and the orbit center scale about
// that hit by the same ratio. A moving midpoint also translates them on
// the hit's horizontal plane, without changing the orbit's heading.
export function steerOrbit(q, aspect, factor, cursor, projectSite = false, measuring = false) {
  const d = clamp(q.d * factor, 12, measuring ? 1600 : Math.max(620, q.d))
  if (!cursor) {
    q.d = d
    return
  }
  const { x, y, toX = x, toY = y } = cursor
  if (d === q.d && toX === x && toY === y) return
  const l = lens(q, aspect)
  const dir = sightline(l, x, y)
  const hit = aerialTarget(l, x, y)
  const depth = hit?.depth ?? q.d
  const mid = hit && [hit.x, hit.y, hit.z]
  const ratio = d / q.d
  const to = sightline(l, toX, toY)
  // Do not chase a near-horizontal ray toward the horizon. At grazing
  // angles translate along the screen plane at the original depth.
  const along = dir[1] < -0.225 && to[1] < -0.225 ? dir[1] / to[1] : 1
  const move = (v, i) =>
    v + (hit ? (mid[i] - v) * (1 - ratio) : 0) + ratio * depth * (dir[i] - to[i] * along)
  const limitX = (x) => clamp(x, projectSite ? -412 : bounds[0], bounds[2])
  const limitZ = (z) => clamp(z, bounds[1], projectSite ? 156 : bounds[3])
  q.x = limitX(move(q.x, 0))
  q.z = limitZ(move(q.z, 2))
  const g = valley(q.x, q.z)
  q.y = clamp(move(q.y, 1), g - d * 0.12, g + 32 + d * 0.06)
  q.d = d
  if (!hit) return
  // Close to a roof or bank the boom can lift. Intersect the raised
  // lens with the original plane again. Keep a correction only when it
  // reduces the screen error and stay clear of the horizon.
  let eye = lens(q, aspect)
  const error = (camera) => {
    const p = project(camera, hit)
    return p ? Math.hypot((p.x - toX) * aspect, p.y - toY) : Infinity
  }
  let residual = error(eye)
  for (let i = 0; i < 5 && residual > 0.00003; i++) {
    const ray = sightline(eye, toX, toY)
    if (ray[1] > -0.15 || eye.y <= hit.y) break
    const t = (hit.y - eye.y) / ray[1]
    const dx = hit.x - eye.x - t * ray[0],
      dz = hit.z - eye.z - t * ray[2]
    if (Math.hypot(dx, dz) > d * 0.24) break
    const moved = { ...q, x: limitX(q.x + dx), z: limitZ(q.z + dz) }
    eye = lens(moved, aspect)
    const next = error(eye)
    if (next >= residual) break
    residual = next
    q.x = moved.x
    q.z = moved.z
  }
}

// Use a finer step around paths, stairs, and close objects on foot.
// A foreground trunk, wall or parked car must not send the player to
// the road behind it. A distant skyline is only scenery.
const foreground = obstacles.filter((item) => !boxes.includes(item))
export function onFootRay(origin, dir, avatar) {
  if (avatar && rayBox(origin, dir, avatar) < Infinity) return null
  let range = 92
  for (const item of foreground) {
    if (Math.hypot(origin.x - item.x, origin.z - item.z) > range + Math.hypot(item.w, item.d)) continue
    const box = item.y == null ? { ...item, y: surface(item.x, item.z) } : item
    const contact = rayBox(origin, dir, box)
    if (contact > 0.12 && contact < range) range = contact
  }
  return firstHit(origin, dir, range, 0.121, false, true)
}

function firstHit(l, dir, range, spacing, raw = false, walking = false) {
  let length = range,
    block
  for (const box of boxes) {
    let d = rayBox(l, dir, box)
    if (walking && box === blocks.seligStair && d < length) d = westContact(l, dir, d, length)
    if (d < length) {
      length = d
      block = box
    }
  }
  const sample = (t) => ({ x: l.x + dir[0] * t, z: l.z + dir[2] * t })
  const above = (t) => {
    const v = sample(t)
    return l.y + dir[1] * t - surface(v.x, v.z)
  }
  // While zooming we only need the ray depth. Skip empty air above the
  // campus and reserve the detailed surface intersection for the ground.
  const start = raw && dir[1] < 0 ? clamp((60 - l.y) / dir[1], 0, length) : 0
  for (let t = start; t <= length; t = Math.min(t + spacing, length)) {
    if (above(t) > 0) {
      if (t === length) break
      continue
    }
    let lo = Math.max(0, t - spacing),
      hi = t
    for (let j = 0; j < 9; j++) {
      const mid = (hi + lo) / 2
      if (above(mid) > 0) lo = mid
      else hi = mid
    }
    return raw ? hi : sample(hi)
  }
  if (block) {
    if (raw) return length
    const site = siteOf(block)
    return site ? { site } : null
  }
  return null
}

// Fit every vertex, including the two ends of a narrow sidewalk. Work in
// camera coordinates so a tall screen can use the other long axis.
export function planExtent(site, w, h) {
  const points = [...site.shapes, ...(site.walks ?? [])].flat()
  const narrow = w <= 760 || h <= 500,
    short = w > 520 && h <= 500
  const top = short ? 64 : narrow ? 105 : 141,
    left = short ? 112 : 20,
    right = narrow ? 54 : 88,
    bottom = short ? 119 : w <= 520 ? 206 : 186
  const f = (0.5 * h) / Math.tan(((w < h ? 60 : 51) * PI) / 360)
  const pitch = site.concept ? 1.096 : 1.348
  const pose = (yaw) => {
    const S = Math.sin(yaw),
      C = Math.cos(yaw),
      s = Math.sin(pitch),
      c = Math.cos(pitch)
    const horizontal = [],
      vertical = [],
      depth = []
    for (const { x, y, z } of points) {
      const a = S * x + C * z
      horizontal.push(-C * x + S * z)
      vertical.push(a * s + c * y)
      depth.push(a * c - s * y)
    }
    const center = (values) => (Math.min(...values) + Math.max(...values)) * 0.5
    const extent = (values) => Math.max(...values) - Math.min(...values)
    const d =
      f *
        1.065 *
        Math.max(
          extent(horizontal) / Math.max(120, w - left - right),
          extent(vertical) / Math.max(94, h - top - bottom),
        ) +
      extent(depth) * 0.5
    const sideways = center(horizontal) + ((right - left) * 0.5 * d) / f
    const up = center(vertical) + ((top - bottom) * 0.5 * d) / f
    const ahead = center(depth)
    const along = up * s + ahead * c
    return {
      x: S * along - C * sideways,
      z: C * along + S * sideways,
      y: c * up - s * ahead,
      d,
      pitch,
      yaw,
    }
  }
  if (site.concept) {
    // Start with Pine on the left like the published north-up diagram.
    const north = Math.atan2(...gridNorth)
    const upright = pose(north),
      wide = pose(north - Math.PI * 0.5)
    return wide.d < upright.d * 0.9 ? wide : upright
  }
  const a = pose(-2.46),
    b = pose(-0.88)
  return a.d < b.d ? a : b
}
