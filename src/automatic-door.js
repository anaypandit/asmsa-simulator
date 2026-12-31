// A001 shows two sliding leaves on the room side of fixed sidelights
// at 2108A. Keep the original outer exit and its broad approach region.
// The channel, section dimensions and timing are estimates in metres
// and seconds. Coordinates face into the building from the street.
export const academicEntrance = {
  x: -2.76,
  z: 12.55,
  base: 195.52,
  width: 2.24,
  clear: 2.195,
  head: 3.17,
  frame: 3.05,
  travel: 0.728,
  track: 0.098,
  depth: 2.59,
}

const bronze = 'metal #393330',
  edge = 'metal #51483f',
  seal = 'metal #221f1d',
  rail = 'metal #998e7d'

// Every stationary section is shared by the exterior and the room.
// A view surface behind the travelling leaves carries the image of
// the space beyond even when both panels have left the opening.
export function automaticFrame({ width, clear, head, frame, travel }, box) {
  const jamb = travel + 0.045
  box(0, clear / 2, 0, width, clear, 0.012, 'view #fff opening')
  box(0, (head + clear) / 2, 0, width, head - clear, 0.012, 'view #fff opening')
  box(0, head - 0.026, 0, frame, 0.052, 0.102, bronze)
  box(0, (head + clear) / 2, 0, 0.046, head - clear, 0.084, edge)
  for (const s of [-1, 1]) {
    const run = frame / 2 - jamb,
      mid = s * (jamb + run / 2)
    box(s * (frame / 2 - 0.028), head / 2, 0, 0.056, head, 0.109, bronze)
    box(s * jamb, head / 2, 0, 0.051, head, 0.097, bronze)
    box(mid, 0.077, 0, run, 0.154, 0.089, bronze)
    box(mid, 0.151, 0, run, 0.018, 0.092, edge)
    box(mid, 1.028, 0, run, 0.058, 0.082, bronze)
  }
  // Header, cover strip, underside guide and activation housings.
  box(0, clear + 0.075, 0.036, frame, 0.202, 0.218, bronze)
  box(0, clear - 0.026, 0.036, frame, 0.016, 0.221, edge)
  box(0, clear - 0.036, 0.095, frame - 0.029, 0.006, 0.052, seal)
  for (const s of [-1, 1]) {
    box(0, clear + 0.043, 0.036 + s * 0.128, 0.286, 0.067, 0.043, seal)
    box(0, clear + 0.047, 0.036 + s * 0.151, 0.244, 0.037, 0.006, 'metal #262c2c')
  }
  box(0, 0.004, 0.054, frame - 0.038, 0.035, 0.239, rail)
  for (const v of [-0.044, -0.018, 0.006, 0.096, 0.143]) box(0, 0.021, v, frame - 0.044, 0.004, 0.009, edge)
}

// Local origin at the meeting stile. Both leaves run behind the fixed
// glass. Leave room inside the brick reveals for the trailing stiles.
export function automaticLeaf({ travel, track, clear }, side, box) {
  const w = travel + 0.044,
    base = 0.023,
    top = clear - 0.043
  const piece = (x, y, width, height, depth, mat) => box(side * x, y, track, width, height, depth, mat)
  const h = top - base,
    mid = base + h / 2
  piece(w / 2, mid, w - 0.081, h - 0.109, 0.01, 'glass #c1d3d4')
  piece(0.005, mid, 0.009, h, 0.032, seal)
  for (const x of [0.034, w - 0.026]) {
    piece(x, mid, 0.052, h, 0.047, bronze)
    piece(x, mid, 0.038, h - 0.016, 0.049, edge)
  }
  piece(w / 2, base + 0.079, w - 0.012, 0.158, 0.046, bronze)
  piece(w / 2, top - 0.047, w - 0.012, 0.094, 0.046, bronze)
  piece(w / 2, 1.028, w - 0.011, 0.066, 0.046, bronze)
  for (const y of [base + 0.158, 0.995, 1.061, top - 0.093]) piece(w / 2, y, w - 0.095, 0.014, 0.038, edge)
}

const limit = (n) => Math.min(1, Math.max(0, n))

// Depth in the door frame is negative on the street side.
// The motor completes its stroke even when a walker stops. A close
// approach overrides the timer for a sprint, late frame or spawn.
export function automaticOpening(drive, across, depth, dt, reduced) {
  const x = Math.abs(across),
    z = Math.abs(depth)
  const range = depth < 0 ? 2.84 : 2.23
  const sensed = x < 0.6 * academicEntrance.width && z < range
  // A long sprint frame can cover another 75 cm before the outdoor
  // crossing test. Open fully before that last step.
  const ready = depth < 0 ? 1.3 : 1.03
  const clearance = x < academicEntrance.width / 2 ? limit((range - z) / (range - ready)) : 0
  if (sensed) drive.hold = 1.12
  else drive.hold = Math.max(0, (drive.hold ?? 0) - dt)
  const open = drive.hold > 0
  const t =
    reduced || drive.stroke == null
      ? Number(open)
      : Math.max(clearance, limit(drive.stroke + (open ? dt / 1.068 : -dt / 1.538)))
  drive.stroke = t
  return t * t * (3 - 2 * t)
}

function falloff(d, inner, outer) {
  const t = limit((outer - d) / (outer - inner))
  return t * t * (3 - 2 * t)
}

// A walker crosses between two existing collision limits. Approach
// the sill from each limit with the eye only, keeping the near plane
// outside the glass. Pull in the follow camera before entering the
// short airlock and ease shoulders past the edge of an open leaf.
export function thresholdView(across, depth, yaw, zoom, inside) {
  const distance = Math.abs(depth),
    offset = Math.abs(across),
    reach = inside ? 3.98 : 5.92
  if (distance >= reach || offset > 1.558) return
  const forward = Math.cos(yaw)
  const aligned = falloff(offset, 0.94, 1.558) * falloff(1 - Math.abs(forward), 0.37, 0.728)
  if (!aligned) return
  const near = aligned * falloff(distance, 0.54, 2.072)
  const shift = inside ? Math.min(0.357, distance - 0.095) : Math.min(0.404, distance - 0.128)
  return {
    boom: zoom - (zoom - 0.438) * aligned * falloff(distance, 0.965, reach),
    x: -Math.sign(across) * Math.max(0, offset - 0.317) * 0.77 * near,
    z: (inside ? 1 : -1) * near * Math.max(0, shift),
    // Hold the projected size of the inner frame across the small gap
    // required by the two near clipping planes.
    gap: Math.max(0, -forward) * (inside ? -0.1 : 0.144),
    distance,
    near,
  }
}

export function alignThreshold(camera, approach, axis, pitch, eyeHeight, magnification = 1) {
  const { x, z, near, distance, gap } = approach
  if (!near) return
  const c = Math.cos(axis),
    s = Math.sin(axis)
  const f = Math.tan(((camera.aspect < 0.86 ? 39 : 33) * Math.PI) / 180) / magnification
  const k = academicEntrance.depth / (academicEntrance.depth + gap)
  camera.fov += ((360 / Math.PI) * Math.atan(f * k) - camera.fov) * near
  camera.updateProjectionMatrix()
  // Keep the corners of a wide-angle near plane on the viewer's side,
  // including a wide screen at minimum magnification.
  const radius = Math.tan((camera.fov * Math.PI) / 360)
  const minimum = 0.012 + camera.near * Math.hypot(1, radius, camera.aspect * radius)
  const shift = Math.sign(z) * Math.min(Math.abs(z), Math.max(0, distance - minimum))
  camera.position.x += c * x + s * shift
  camera.position.z += c * shift - s * x
  camera.position.y += (eyeHeight - camera.position.y) * near
  camera.rotation.x += (0.095 - pitch - camera.rotation.x) * near
}
