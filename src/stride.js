// Metres in the character's local frame. The ankle is attached to the
// lower leg. Its hinge is 109.5 mm above the flat part of the sole.
const thigh = 0.34,
  shin = 0.34,
  sole = 0.1095,
  hipWidth = 0.12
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
function footCycle(phase, length, amount, run, sprint) {
  // Linear travel through stance cancels forward motion in the world.
  // The heel lifts near toe-off. The foot folds under the hip in flight.
  const contact = Math.min(0.581 * length, 0.555 + 0.105 * run + 0.103 * sprint)
  const duty = length ? contact / length : 0.581
  const front = contact * (0.48 - 0.09 * run - 0.04 * sprint),
    back = contact - front
  const heel = -0.167 + 0.054 * run + 0.068 * sprint
  const toe = 0.443 + 0.307 * run + 0.198 * sprint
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
  const lift = (0.061 + 0.105 * run + 0.148 * sprint) * Math.sin(Math.PI * t) ** 2 * (1.15 - 0.75 * t)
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
function support(s, step, level) {
  const x = s * hipWidth
  const z = step.z
  const back = level(x, z - 0.099),
    front = level(x, z + 0.193)
  const left = level(x - 0.082, z + 0.04),
    right = level(x + 0.082, z + 0.04)
  const middle = level(x, z + 0.04)
  const pitch =
    Math.abs((front + back) * 0.5 - middle) < 0.039
      ? limit(-Math.atan((front - back) / 0.292), -0.392, 0.392)
      : 0
  const roll =
    Math.abs((left + right) * 0.5 - middle) < 0.026
      ? limit(Math.atan((right - left) / 0.164), -0.32, 0.32)
      : 0
  const angle = pitch + step.pitch
  const pivot = step.pitch < 0 ? -0.099 : 0.193
  const ca = Math.cos(angle),
    sa = Math.sin(angle),
    sr = Math.sin(roll),
    cr = Math.cos(roll)
  // Rotate about the heel or toe while the other end is off the ground.
  const ankle = z + sole * cr * (sa - Math.sin(pitch)) + pivot * (Math.cos(pitch) - ca)
  let support = -Infinity
  for (const u of [-0.082, 0.082])
    for (const v of [-0.099, 0.045, 0.193]) {
      const y = u * sr - sole * cr
      const floor = level(x + u * cr + sole * sr, ankle + v * ca + y * sa)
      support = Math.max(support, floor + v * sa - y * ca)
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

// Solve the knee in the sagittal plane. With forward along +Z, a bent
// knee has positive rotation and the upper leg rotates toward -X angles.
function bend(leg, hip) {
  const down = hip - leg.y
  const reach = Math.hypot(down, leg.z)
  const d = limit(reach, 0.235, thigh + shin - 0.0004)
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
export function stridePose(gait, level = () => 0, jump = 0, reduced = false) {
  const { speed, phase } = gait
  const amount = smooth(0, 0.938, speed)
  const run = smooth(1.772, 3.415, speed)
  const sprint = smooth(3.884, 8.283, speed)
  const length = strideLength(speed)
  const air = smooth(0.002, 0.342, jump)
  const angle = tau * phase
  const legs = []
  const safe = (x, z) => limit(level(x, z), -0.35, 0.35)
  for (const s of [-1, 1]) {
    const q = (phase + (s > 0 ? 0.5 : 0)) % 1
    const step = footCycle(q, length, amount, run, sprint)
    const target = support(s, step, safe)
    if (air) {
      target.z = mix(target.z, s < 0 ? 0.166 : -0.316, air)
      target.y = mix(target.y, s < 0 ? 0.295 : 0.356, air)
      target.pitch = mix(target.pitch, s < 0 ? 0.14 : 0.912, air)
      target.roll *= 1 - air
      target.contact = false
    }
    legs.push(target)
  }
  const swing = Math.sin(angle * 2 - 0.94 * (1 - run) + 0.2 * sprint)
  const standing = 0.785,
    low = 0.746 - 0.02 * run - 0.012 * sprint
  const drop = reduced ? 0 : mix(0.022, -0.029 - 0.012 * sprint, run) * swing
  const floorWeight = legs.map((leg) => Math.max(0, Math.min(1, 1.1 - Math.abs(leg.z) * 1.8)))
  const slope =
    (legs[0].ground * floorWeight[0] + legs[1].ground * floorWeight[1]) / (floorWeight[0] + floorWeight[1])
  let hip = mix(standing, low + drop, amount) + limit(slope, -0.136, 0.108)
  for (const leg of legs) {
    const maxDown = Math.sqrt(Math.max(0, (thigh + shin - 0.0008) ** 2 - leg.z ** 2))
    if (leg.contact) hip = Math.min(hip, leg.y + maxDown)
  }
  hip = mix(limit(hip, 0.536, 0.849), 0.745, air)
  if (!reduced) hip -= 0.062 * Math.sin(Math.PI * gait.landing)
  for (const leg of legs) {
    // Ease out of full extension before touchdown, where the knee
    // would otherwise snap from locked to bent over just a few frames.
    const gap = 0.0008 + 0.017 * leg.recovery
    const extended = hip - Math.sqrt(Math.max(0, (thigh + shin - gap) ** 2 - leg.z ** 2))
    const width = 0.068 * leg.recovery
    const blend = width > 0 ? Math.max(0, width - Math.abs(extended - leg.y)) ** 2 / (4 * width) : 0
    const minDown = Math.sqrt(Math.max(0.141 ** 2, 0.235 ** 2 - leg.z ** 2))
    leg.y = Math.min(hip - minDown, leg.contact ? leg.y : Math.max(extended, leg.y) + blend)
    bend(leg, hip)
  }
  const lean = 0.026 * amount + 0.09 * run + 0.088 * sprint + 0.077 * air
  const stride = Math.cos(angle + 0.52 + 0.436 * run) * amount
  return { hip, lean, legs, amount, run, sprint, air, stride }
}
