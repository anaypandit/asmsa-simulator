import test from 'node:test'
import assert from 'node:assert/strict'
import { solarPosition, localTime } from '../src/sun.js'
import { gridNorth } from '../src/elevation.js'

test('The tower uses Hot Springs civil time through both daylight saving transitions', () => {
  for (const [stamp, label] of [
    ['2026-01-04T06:00Z', '12:00 AM'],
    ['2026-03-08T07:59Z', '1:59 AM'],
    ['2026-03-08T08:00Z', '3:00 AM'],
    ['2026-07-04T17:30Z', '12:30 PM'],
    ['2026-11-01T06:59Z', '1:59 AM'],
    ['2026-11-01T07:00Z', '1:00 AM'],
  ])
    assert.equal(localTime(new Date(stamp)).label, label)
})

test('The sun travels from east to west and casts shadows north at local solar noon', () => {
  const [nx, nz] = gridNorth
  const sample = (stamp) => {
    const { dir, elevation } = solarPosition(new Date(stamp))
    assert.ok(Math.abs(Math.hypot(...dir) - 1) < 1e-8)
    return { north: nx * dir[0] + nz * dir[2], east: -nz * dir[0] + nx * dir[2], elevation }
  }
  const summer = sample('2026-06-21T18:14Z'),
    winter = sample('2026-12-21T18:11Z')
  for (const position of [summer, winter]) {
    assert.ok(Math.abs(position.east) < 0.01 && position.north < 0)
  }
  assert.ok(Math.abs(summer.elevation - 78.92) < 0.15)
  assert.ok(Math.abs(winter.elevation - 32.04) < 0.15)
  const morning = sample('2026-03-20T12:21Z'),
    evening = sample('2026-03-21T00:20Z')
  assert.ok(morning.east > 0.999 && evening.east < -0.999)
  assert.ok(Math.abs(morning.elevation) < 0.5 && Math.abs(evening.elevation) < 0.5)
  assert.ok(sample('2028-02-29T06:12Z').elevation < -60)
})
