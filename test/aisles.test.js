import test from 'node:test'
import assert from 'node:assert/strict'
import { buildingById } from '../src/interior/catalog.js'
import { buildLevel } from '../src/interior/level.js'
import { follow } from '../src/walk.js'

function navigation(site, id) {
  return buildLevel(buildingById(site).rooms.get(id).floor).nav
}

test('Oblique steps under a beam cannot push the walker to the side of an overhead object', () => {
  // Brush furniture under the gallery, the greenhouse frame and the
  // library mezzanine. These are positions reached with manual input.
  for (const [site, id, x, z] of [
    ['auditorium', 'store-west', -3.71484, -7.65336],
    ['academic-building', 'a5-math-9', 19.32376, -10.62238],
    ['greenhouse', 'plants', 4.24183, 0.66877],
    ['student-center', 'reading', -15.986222, -4.511879],
  ]) {
    const nav = navigation(site, id)
    assert.ok(nav.open(x, z))
    for (let i = 0; i < 32; i++) {
      const p = { x, z },
        a = (i * Math.PI) / 16
      nav.move(p, 0.077 * Math.cos(a), 0.077 * Math.sin(a))
      assert.ok(nav.open(p.x, p.z))
      // Allow 2 mm for following a rounded furniture corner.
      assert.ok(Math.hypot(p.x - x, p.z - z) < 0.079, id + ' direction ' + i)
    }
  }
})

test('Auto-walk rejoins the main grid after sidestepping behind rotated chairs or counters', () => {
  // Recorded while moving freely. Keep the precision of contact with
  // the furniture. Rounding to a centimetre can start inside a chair.
  for (const [site, id, x, z] of [
    ['student-center', 's1health', -16.39699, 14.1311702651],
    ['student-center', 's2support', -22.9537520873, 15.1461165945],
    ['academic-building', 'a5-math-5', 4.8566844127, -8.7927396312],
    ['academic-building', 'bay', -5.3295342352, 17.66745338],
    ['administration', 'board', -8.6831447414, 4.8171816722],
    ['hospital-steps', 'l2-street-4-0', 1.7414107629, 24.1055018948],
    ['hospital-steps', 'l1-street-0-1', 2.4493517134, -39.7782369635],
    ['hospital-steps', 'l1-street-3-1', 5.5093452287, 13.7299507183],
  ]) {
    const nav = navigation(site, id)
    const goal = nav.targets.get(id)
    assert.ok(nav.open(x, z), id)
    const line = nav.route({ x, z }, goal)
    assert.ok(line.length >= 2, id)
    for (let i = 1; i < line.length; i++) assert.ok(nav.canWalk(line[i - 1], line[i]), id)
    for (let hz of [30, 60, 144]) {
      const p = { x, z, face: 0, yaw: 0 },
        trail = line.slice(1)
      for (let i = 0; trail.length && i < hz * 15; i++) {
        assert.ok(follow(p, trail, 2.57 / hz, 1 / hz, true, nav.move, 1.33), id + ' at ' + hz + ' Hz')
        assert.ok(nav.open(p.x, p.z), id)
      }
      assert.equal(trail.length, 0, id)
      assert.ok(Math.hypot(p.x - goal.x, p.z - goal.z) < 0.01, id)
    }
  }
})
