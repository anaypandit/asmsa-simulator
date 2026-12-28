import test from 'node:test'
import assert from 'node:assert/strict'
import { blocked, move, surface } from '../src/campus.js'
import { apronCover, cheek, stairReturn, streetBed, sideFlight, shortFlight } from '../src/pine-landing.js'

test('The two pavements at the Administration side entrance follow separate scan levels', () => {
  // March 2025 laser returns, rounded to the millimetre in plan and
  // centimetre in elevation. These constrain the fit, not a survey check.
  for (const [x, z, h] of [
    [9.91, 47.077, 201.27],
    [10.197, 46.619, 201.28],
    [10.916, 46.796, 201.29],
    [11.56, 46.872, 201.29],
    [11.647, 46.039, 201.29],
    [9.627, 46.021, 201.3],
    [9.729, 48.321, 200.77],
    [10.806, 48.114, 200.72],
    [11.113, 47.731, 200.79],
    [10.315, 48.428, 200.7],
    [10.613, 47.953, 200.75],
  ])
    assert.ok(Math.abs(surface(x, z) + 206 - h) < 0.046, 'Incorrect level near ' + [x, z])
  for (const x of [9.93, 10.56, 11.647]) {
    assert.ok(surface(x, 46.79) - surface(x, 47.88) > 0.42)
    for (const [start, end] of [
      [46.79, 47.88],
      [47.88, 46.79],
    ]) {
      const p = { x, z: start }
      assert.ok(!blocked(p.x, p.z))
      move(p, 0, end - start)
      assert.ok(Math.abs(p.z - end) > 0.51)
    }
  }
})

test('The side stair retains an open approach beside the diagonal planting bed', () => {
  for (const [i, [a, b]] of streetBed.entries()) {
    const [u, v] = streetBed[(i + 1) % streetBed.length]
    for (let j = 0; j <= 30; j++) assert.ok(blocked(a + ((u - a) * j) / 30, b + ((v - b) * j) / 30, 0.1))
  }
  for (const [i, [a, b]] of cheek.slice(1).entries()) {
    const [u, v] = cheek[i]
    for (let j = 0; j <= 30; j++) assert.ok(blocked(a + ((u - a) * j) / 30, b + ((v - b) * j) / 30, 0.1))
  }
  for (const [a, b] of sideFlight) {
    const x = (a + b) / 2
    assert.ok(!blocked(x, stairReturn(x) - 0.53))
    assert.ok(blocked(x, stairReturn(x) + 0.024))
  }
  // Count actual height changes including the final step to each apron.
  for (const [z, run] of [
    [46.535, shortFlight],
    [48.477, sideFlight],
  ]) {
    let y = surface(7.59, z),
      steps = 0
    for (let x = 7.6; x <= 9.43; x += 0.014) {
      const next = surface(x, z),
        d = y - next
      assert.ok(!blocked(x, z))
      if (d > 0.045) steps++
      assert.ok(d < 0.157 && d > -0.01)
      y = next
    }
    assert.equal(steps, run.length)
  }
})

test('The approach and tread returns have upward-facing textured pavement', () => {
  let area = 0
  apronCover(([[x, y, z], [a, b, c], [d, e, f]]) => {
    const twice = (z - c) * (x - d) - (x - a) * (z - f)
    assert.ok(twice > 0)
    for (const h of [y, b, e]) assert.ok(h > -5.71 && h < -4.55)
    area += twice / 2
  })
  assert.ok(area > 15 && area < 17)
})
