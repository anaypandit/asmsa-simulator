import test from 'node:test'
import assert from 'node:assert/strict'
import { stridePose, newStride, advanceStride, strideLength } from '../src/stride.js'
import { surface, sites, home } from '../src/campus.js'
import { navigatorTo } from '../src/route.js'
import { follow } from '../src/walk.js'

// Forward kinematics independent of the inverse solver. Measure the
// rotated sole against the actual surface under each corner of the shoe.
function checkShoe(hip, leg, level) {
  const lower = leg.upper + leg.knee,
    tilt = lower + leg.ankle
  const z = -0.416 * Math.sin(leg.upper) - 0.401 * Math.sin(lower)
  const reach = 0.416 * Math.cos(leg.upper) + 0.401 * Math.cos(lower)
  const y = hip - reach * Math.cos(leg.bank)
  assert.ok(Math.abs(reach * Math.sin(leg.bank) - leg.side) < 0.0001)
  assert.ok(leg.knee >= 0 && leg.knee <= 2.44)
  assert.ok(Math.hypot(z - leg.z, y - leg.y) < 0.0001)
  let low = Infinity
  for (const u of [-0.061, 0.061])
    for (const v of [-0.099, 0.045, 0.193]) {
      const x = leg.x + Math.cos(leg.roll) * u + 0.1095 * Math.sin(leg.roll)
      const base = Math.sin(leg.roll) * u - 0.1095 * Math.cos(leg.roll)
      const p = z + Math.cos(tilt) * v + Math.sin(tilt) * base
      const h = y - Math.sin(tilt) * v + Math.cos(tilt) * base
      const g = level(x, p)
      if (Math.abs(g) > 0.35) continue
      low = Math.min(low, h - g)
    }
  assert.ok(low >= -0.004, 'A shoe clipped a tread by ' + (-low).toFixed(4) + ' m')
  if (leg.contact) assert.ok(low < 0.005, 'A planted foot hovered above the surface')
}
test('The heel and toe hold their planted point during a steady stride', () => {
  for (const speed of [0.22, 0.94, 1.66, 2.18, 3.85, 5.92, 8.3]) {
    const gait = { ...newStride(), speed }
    let last,
      contacts = 0
    const dt = 1 / 120
    for (let i = 0; i < 600; i++) {
      if (advanceStride(gait, dt, dt * speed, false)) contacts++
      const pose = stridePose(gait)
      for (const leg of pose.legs) checkShoe(pose.hip, leg, () => 0)
      const l = pose.legs[0]
      if (last?.contact && l.contact) {
        const tip = last.pitch + l.pitch < 0 ? -0.099 : 0.193
        const anchor = (q) => q.z - 0.1095 * Math.sin(q.pitch) + tip * Math.cos(q.pitch)
        assert.ok(Math.abs(anchor(l) - anchor(last) + speed * dt) < 0.0001)
      }
      last = l
    }
    assert.ok(Math.abs(contacts - (10 * speed) / strideLength(speed)) < 1.01)
  }
})
test('A walk transfers weight through both feet and a run through a short flight', () => {
  for (const speed of [0, 1.45, 3.85, 8.3]) {
    const counts = new Set()
    for (let i = 0; i < 100; i++) {
      const pose = stridePose({ ...newStride(), phase: i / 100, speed })
      counts.add(pose.legs.filter((leg) => leg.contact).length)
    }
    assert.deepEqual([...counts].sort(), speed === 0 ? [2] : speed === 1.45 ? [1, 2] : [0, 1])
  }
})
test('A blocked key stops footsteps and jumping gives one landing', () => {
  for (const dt of [1 / 12, 1 / 30, 1 / 60]) {
    const gait = newStride()
    for (let t = 0; t < 0.68; t += dt) advanceStride(gait, dt, 3.85 * dt, false)
    const { phase } = gait
    for (let t = 0; t < 1.33; t += dt) assert.equal(advanceStride(gait, dt, 0, false), false)
    assert.equal(gait.phase, phase)
    assert.equal(gait.speed, 0)
    const pose = stridePose(gait)
    for (const l of pose.legs) checkShoe(pose.hip, l, () => 0)
    for (let t = 0; t < 0.68; t += dt) assert.equal(advanceStride(gait, dt, dt * 8.3, true), false)
    assert.equal(advanceStride(gait, dt, dt * 3.85, false), true)
    assert.equal(advanceStride(gait, dt, 0, false), false)
  }
})

test('Both soles clear the surveyed hillside and the path to the CIC', () => {
  const to = navigatorTo(sites[5])
  for (const start of [home, sites[4], sites[10]]) {
    for (const speed of [3.85, 8.3])
      for (const fps of [12, 30, 60]) {
        const gait = newStride(),
          path = to(start),
          dt = 1 / fps
        assert.ok(path.length)
        const p = { x: start.x, z: start.z, face: start.yaw, yaw: start.yaw }
        let frames = 0
        while (path.length) {
          const { x, z } = p
          assert.ok(follow(p, path, speed * dt, dt, false))
          const c = Math.cos(p.face),
            s = Math.sin(p.face)
          const base = surface(p.x, p.z)
          const level = (u, v) => surface(p.x + c * u + s * v, p.z - s * u + c * v) - base
          advanceStride(gait, dt, Math.hypot(p.x - x, p.z - z), false)
          const pose = stridePose(gait, level)
          for (const l of pose.legs) checkShoe(pose.hip, l, level)
          assert.ok(++frames < 6000)
        }
      }
  }
})
test('Reduced motion suppresses head bounce while retaining slope contact', () => {
  const level = (x, z) => 0.12 * x - 0.09 * z
  const pose = stridePose(newStride(), level, 0, true)
  for (const leg of pose.legs) checkShoe(pose.hip, leg, level)
  const heights = Array.from(
    { length: 240 },
    (_, i) => stridePose({ ...newStride(), phase: i / 240, speed: 3.85 }, undefined, 0, true).hip,
  )
  assert.ok(Math.max(...heights) - Math.min(...heights) < 0.002)
})
