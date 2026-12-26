// Metres in the character's local frame. The ankle is attached to the
// lower leg. Its hinge is 109.5 mm above the flat part of the sole.
export const thigh = 0.416,
  shin = 0.401,
  sole = 0.1095,
  hipWidth = 0.095,
  soleWidth = 0.061,
  pelvis = thigh + shin + sole
const minimumReach = 0.35 * (thigh + shin)

const tau = 2 * Math.PI
const limit = (x, a, b) => Math.max(a, Math.min(b, x))
const mix = (a, b, t) => a + (b - a) * t
function smooth(a, b, x) {
  const t = limit((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}
export function strideLength(speed) {
  const stepRate = mix(0.46 + speed * 0.392, 1.465 + (speed - 3.85) * 0.123, smooth(1.29, 3.42, speed))
  return speed / Math.max(0.46, stepRate)
}

export function newStride() {
  return { phase: 0, speed: 0, air: false, landing: 0 }
}
// Advance by the distance actually moved, including partial analog
// input and sliding along a wall. Half a cycle is one footfall.
export function advanceStride(gait, dt, distance, air) {
  if (dt <= 0) return false
  const speed = Math.min(8.3, distance / dt)
  const landed = gait.air && !air
  gait.air = air
  gait.landing = landed ? 1 : Math.max(0, gait.landing - dt * 5.9)
  const blend = 1 - Math.exp(-dt * (speed > gait.speed ? 25 : 19))
  gait.speed = mix(gait.speed, speed, blend)
  if (gait.speed < 0.015) gait.speed = 0
  if (air || distance < 0.0001) return landed
  if (landed) {
    gait.phase = gait.phase < 0.5 ? 0.5 : 0
    return true
  }
  const next = gait.phase + distance / Math.max(0.278, strideLength(speed))
  const step = Math.floor(2 * next) !== Math.floor(2 * gait.phase)
  gait.phase = next % 1
  return step
}

// A cubic with the requested velocities at the two endpoints.
function hermite(t, p, q, a, b) {
  return p + (q - p) * t * t * (3 - 2 * t) + t * (1 - t) * (a * (1 - t) - b * t)
}
function footCycle(phase, length, amount, run, sprint, steps) {
  // Stopping keeps the last phase. Rest both soles against the ground
  // even if the last moving frame was midway through a swing.
  if (!length) return { z: 0, pitch: 0, lift: 0, contact: true }
  // Linear travel through stance cancels forward motion in the world.
  // The heel lifts near toe-off. The foot folds under the hip in flight.
  // A walk includes two short double-support phases in each cycle.
  // A jog or sprint trades that overlap for a period of flight.
  const flat = Math.min(0.581 * length, 0.827 - 0.133 * run + 0.133 * sprint)
  const contact = mix(flat, Math.min(flat, 0.722 - 0.176 * run), steps)
  const duty = contact / length
  const front = contact * (0.48 - 0.09 * run - 0.04 * sprint),
    back = contact - front
  const heel = -0.236 + 0.123 * run + 0.068 * sprint
  const toe = 0.548 + 0.233 * run + 0.167 * sprint
  if (phase < duty) {
    const t = phase / duty
    const pitch = heel * (1 - smooth(0, 0.255, t)) + toe * smooth(0.606, 1, t)
    return { z: front - phase * length, pitch: pitch * amount, lift: 0, contact: true }
  }
  const t = (phase - duty) / (1 - duty)
  const swing = length - contact
  const behind = -back - Math.min(0.178, swing * 0.069)
  const ahead = front + Math.min(0.175, swing * 0.068)
  const z =
    t < 0.148
      ? hermite(t / 0.148, -back, behind, -swing * 0.148, 0)
      : t > 0.848
        ? hermite((t - 0.848) / 0.152, ahead, front, 0, -swing * 0.152)
        : mix(behind, ahead, smooth(0.148, 0.848, t))
  const high = toe + 0.104 + 0.471 * run + 0.182 * sprint
  const pitch = t < 0.24 ? mix(toe, high, smooth(0, 0.24, t)) : mix(high, heel, smooth(0.24, 0.84, t))
  const lift =
    (0.061 + 0.051 * steps + 0.105 * run + 0.148 * sprint) * Math.sin(Math.PI * t) ** 2 * (1.15 - 0.75 * t)
  return {
    z,
    pitch: pitch * amount,
    lift: lift * amount,
    contact: false,
    recovery: amount * smooth(0, 0.084, t) * smooth(0, 0.062, 1 - t),
  }
}

// Support both edges of the shoe. The grade sets the ankle pitch and
// roll on continuous pavement. A tread edge instead lifts the sole to
// the higher surface. Clip samples beyond a drop or a retaining wall.
function support(s, step, level, halfStep, tread) {
  const x = s * halfStep
  const z = step.z
  const back = level(x, z - 0.099),
    front = level(x, z + 0.193)
  const left = level(x - soleWidth, z + 0.04),
    right = level(x + soleWidth, z + 0.04)
  const middle = level(x, z + 0.04)
  const pitch =
    Math.abs((front + back) * 0.5 - middle) < 0.039
      ? limit(-Math.atan((front - back) / 0.292), -0.392, 0.392)
      : 0
  const roll =
    Math.abs((left + right) * 0.5 - middle) < 0.026
      ? limit(Math.atan((right - left) / (2 * soleWidth)), -0.32, 0.32)
      : 0
  const angle = pitch + step.pitch
  const pivot = step.pitch < 0 ? -0.099 : 0.193
  const ca = Math.cos(angle),
    sa = Math.sin(angle),
    sr = Math.sin(roll),
    cr = Math.cos(roll)
  // Rotate about the heel or toe while the other end is off the ground.
  const ankle = z + sole * cr * (sa - Math.sin(pitch)) + pivot * (Math.cos(pitch) - ca)
  const dx = (right - left) / (2 * soleWidth)
  const dz = (front - back) / 0.292
  const offPlane = (u, v, h) => Math.abs(h - middle - dx * u - dz * (v - z - 0.04)) > 0.0007
  let support = -Infinity
  let uneven = false
  for (const u of [-soleWidth, soleWidth])
    for (const v of [-0.099, 0.045, 0.193]) {
      const y = u * sr - sole * cr
      const a = u * cr + sole * sr
      const b = ankle + v * ca + y * sa
      const floor = level(x + a, b)
      uneven ||= offPlane(a, b, floor)
      support = Math.max(support, floor + v * sa - y * ca)
    }
  if (tread) {
    // A stair nosing can meet the curved toe or heel before the sole.
    // Compare the outer limits of the shoe with the local plane first.
    // On a gentle grade the six probes above are sufficient.
    const radius = 0.066 + sole * Math.abs(sr)
    const depth = sole * cr * sa
    const margin = Math.abs(0.067 * sr * sa)
    const near = ankle - 0.108 * Math.abs(ca) - Math.max(0, depth) - margin
    const far = ankle + 0.21 * Math.abs(ca) - Math.min(0, depth) + margin
    for (const u of [-radius, radius]) {
      uneven ||= offPlane(u, near, level(x + u, near)) || offPlane(u, far, level(x + u, far))
    }
    if (uneven || Math.max(Math.abs(dx), Math.abs(dz)) > 0.13) {
      // On steep grades the narrow heel lifts away from the rectangular
      // approximation. Reuse the plane on ramps and sample each point
      // against the real surface only when a seam or step requires it.
      support = -Infinity
      for (const [a, h, v] of tread) {
        const u = a * s
        const y = u * sr + h * cr
        const lateral = u * cr - h * sr
        const forward = ankle + v * ca + y * sa
        const floor = uneven
          ? level(x + lateral, forward)
          : middle + lateral * dx + (forward - z - 0.04) * dz
        support = Math.max(support, floor + v * sa - y * ca)
      }
    }
  }
  return {
    s,
    x,
    z: ankle,
    y: support + step.lift,
    pitch: angle,
    roll,
    ground: middle,
    contact: step.contact,
    recovery: step.recovery || 0,
  }
}

// First roll the entire leg toward its planted point. Solve the knee
// in that tilted plane, keeping +Z forward and the toes flat on a grade.
function bend(leg, hip) {
  leg.bank = Math.atan2(leg.side, hip - leg.y)
  const down = Math.hypot(hip - leg.y, leg.side)
  const reach = Math.hypot(down, leg.z)
  const d = limit(reach, minimumReach, thigh + shin - 0.0004)
  const cosine = (d * d - thigh * thigh - shin * shin) / (2 * thigh * shin)
  const knee = Math.acos(limit(cosine, -1, 1))
  const upper = -Math.atan2(leg.z, down) - Math.atan2(shin * Math.sin(knee), thigh + shin * Math.cos(knee))
  leg.upper = upper
  leg.knee = knee
  leg.ankle = leg.pitch - upper - knee
  leg.reach = d
}

// Return a complete pose for a fixed instant. This function is independent
// of rendering and can be checked on analytic inclines and surveyed stairs.
export function stridePose(gait, level = () => 0, jump = 0, reduced = false, tread) {
  const { speed, phase } = gait
  const amount = smooth(0, 0.938, speed)
  const run = smooth(1.772, 3.415, speed)
  const sprint = smooth(3.884, 8.283, speed)
  const length = strideLength(speed)
  const air = smooth(0.002, 0.342, jump)
  const angle = tau * phase
  const legs = []
  // Bring the feet in toward the midline in motion. The weight follows
  // the planted leg while both soles keep their world-space contacts.
  const halfStep = hipWidth - amount * (0.016 + 0.01 * run)
  const moving = -Math.sin(angle + 0.38 + 0.41 * run) * (0.026 - 0.012 * run)
  const sway = reduced ? 0 : mix(0.022, moving, amount) * (1 - air)

  const safe = (x, z) => limit(level(x, z), -0.35, 0.35)
  // The feet follow discrete treads, but the pelvis follows a weighted
  // average of the grade over the next half-step in either direction.
  // Shorten the stance and bend both knees before a steep ascent or
  // descent so the torso need not snap up when the rear toe lifts.
  let slope = 0,
    variation = 0,
    previous
  for (let i = -9; i <= 9; i++) {
    const h = safe(sway, 0.022 + i * 0.051)
    slope += (h * (10 - Math.abs(i))) / 100
    if (i > -9) variation += Math.abs(h - previous) * (1 - Math.abs(i - 0.5) / 9)
    previous = h
  }
  const steps = smooth(0.043, 0.169, variation) * amount
  for (const s of [-1, 1]) {
    const q = (phase + (s > 0 ? 0.5 : 0)) % 1
    const step = footCycle(q, length, amount, run, sprint, steps)
    // At rest the feet are staggered and the weight settles onto the
    // rear foot. Offset the target before sampling to keep both grounded.
    step.z -= s * 0.047 * (1 - amount)
    const target = support(s, step, safe, halfStep, tread)
    target.side = target.x - s * hipWidth - sway
    if (air) {
      target.z = mix(target.z, s < 0 ? 0.166 : -0.316, air)
      target.y = mix(target.y, s < 0 ? 0.295 : 0.356, air)
      target.pitch = mix(target.pitch, s < 0 ? 0.14 : 0.912, air)
      target.roll *= 1 - air
      target.contact = false
    }
    legs.push(target)
  }
  const swing = Math.sin(angle * 2 - 1.46 * (1 - run) + 0.2 * sprint)
  const standing = pelvis - 0.003,
    low = pelvis - 0.029 - 0.026 * run - 0.015 * sprint
  const drop = reduced ? 0 : mix(0.022, -0.029 - 0.012 * sprint, run) * swing
  let hip = mix(standing, low + drop, amount) + limit(slope, -0.136, 0.108) - steps * (0.108 - 0.067 * run)
  for (const leg of legs) {
    const maxDown = Math.sqrt(Math.max(0, (thigh + shin - 0.0008) ** 2 - leg.z ** 2 - leg.side ** 2))
    if (leg.contact) hip = Math.min(hip, leg.y + maxDown)
  }
  hip = mix(limit(hip, pelvis - 0.25, pelvis + 0.095), pelvis - 0.044, air)
  if (!reduced) hip -= 0.062 * Math.sin(Math.PI * gait.landing)
  for (const leg of legs) {
    // Ease out of full extension before touchdown, where the knee
    // would otherwise snap from locked to bent over just a few frames.
    const gap = 0.0008 + 0.017 * leg.recovery
    const extended = hip - Math.sqrt(Math.max(0, (thigh + shin - gap) ** 2 - leg.z ** 2 - leg.side ** 2))
    const width = 0.068 * leg.recovery
    const blend = width > 0 ? Math.max(0, width - Math.abs(extended - leg.y)) ** 2 / (4 * width) : 0
    const minDown = Math.sqrt(Math.max(0.141 ** 2, minimumReach ** 2 - leg.z ** 2 - leg.side ** 2))
    leg.y = Math.min(hip - minDown, leg.contact ? leg.y : Math.max(extended, leg.y) + blend)
    bend(leg, hip)
  }
  const lean = 0.026 * amount + 0.051 * steps + 0.09 * run + 0.088 * sprint + 0.077 * air
  const stride = Math.cos(angle + 0.24 + 0.466 * run) * amount
  return { hip, sway, lean, legs, amount, run, sprint, air, stride }
}
