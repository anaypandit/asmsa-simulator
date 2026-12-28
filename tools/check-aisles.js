// Exercise the transition from free movement to following a route.
// Run node tools/check-aisles.js [walks-per-room] [seed] after npm ci.
import assert from 'node:assert/strict'
import { directory } from '../src/interior/catalog.js'
import { buildLevel } from '../src/interior/level.js'
import { roomLayouts } from '../src/interior/setups.js'
import { seed } from '../src/interior/model.js'
import { follow } from '../src/walk.js'

const walks = Number(process.argv[2] || 12)
assert.ok(Number.isSafeInteger(walks) && walks > 0, 'Choose a positive number of walks per room')
const key = process.argv[3] || '111'
const random = seed('Pass ' + key)
const steps = [0.01666, 0.033, 0.04167, 0.00714]
let starts = 0,
  runs = 0,
  corrections = 0,
  checked = 0
for (const building of directory) {
  const setups = [undefined, ...roomLayouts.filter((q) => q.site === building.id).map((q) => q.id)]
  for (const floor of building.floors)
    for (const setup of setups) {
      const { nav, model } = buildLevel(floor, setup)
      for (const [id, entry] of nav.targets)
        for (let k = 0; k < walks; k++) {
          starts++
          const label = [building.id, setup, id, 'walk', k].filter((s) => s != null).join(' ')
          const p = { x: entry.x, z: entry.z }
          let angle = random() * 2 * Math.PI,
            contact = false
          for (let i = 0; i < 28; i++) {
            const distance = 0.074 + random() * 0.157,
              previous = { ...p }
            nav.move(p, distance * Math.sin(angle), distance * Math.cos(angle))
            if (model.stairs.some((s) => s.crossed(p, previous))) {
              // A level change is handled by stepInside, not floor navigation.
              contact = false
              break
            }
            const moved = Math.hypot(p.x - previous.x, p.z - previous.z)
            assert.ok(nav.open(p.x, p.z), label + ' left the floor')
            assert.ok(moved < distance + 0.013, label + ' pushed past an overhead object')
            if (moved < distance - 0.00021) {
              contact = true
              if (random() < 0.135) break
              angle += random() * 1.2 - 0.6
            } else if (random() < 0.048) angle += random() * 4 - 2
          }
          if (!contact) continue
          checked++
          if (nav.nearest(p, 0.9, true) < 0) corrections++
          const point = nav.closest(p, 3)
          const goal = k % 9 && point ? point : entry
          const line = nav.route(p, goal)
          assert.ok(line.length, label + ' failed to find a return route')
          for (const dt of steps) {
            const walker = { ...p, face: 0, yaw: 0 }
            const trail = line.slice(1)
            for (let frame = 0; frame < 10000 && trail.length; frame++) {
              assert.ok(
                follow(walker, trail, dt * 2.57, dt, true, nav.move, 1.33),
                label + ' stalled during playback',
              )
              assert.ok(nav.open(walker.x, walker.z), label + ' hit an obstacle')
            }
            assert.ok(
              !trail.length && Math.hypot(walker.x - goal.x, walker.z - goal.z) < 0.01,
              label + ' missed the destination',
            )
            runs++
          }
        }
    }
}
console.log(
  'Seed',
  key,
  '·',
  starts,
  'starts ·',
  checked,
  'near obstacles ·',
  corrections,
  'without an immediate connection ·',
  runs,
  'return walks',
)
