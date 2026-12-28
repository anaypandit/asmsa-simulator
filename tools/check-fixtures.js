import assert from 'node:assert/strict'
import { directory } from '../src/interior/catalog.js'
import { populate } from '../src/interior/level.js'
import { roomLayouts } from '../src/interior/setups.js'
import { checkFixtures } from './fixture-check.js'

let pieces = 0,
  doors = 0,
  floors = 0
const problems = []
for (const building of directory) {
  const setups = [undefined, ...roomLayouts.filter((q) => q.site === building.id).map((q) => q.id)]
  for (const floor of building.floors)
    for (const setup of setups) {
      const { count, doors: n, detached, blocked } = checkFixtures(populate(floor, undefined, setup))
      pieces += count
      doors += n
      floors++
      if (detached.length || blocked.length) problems.push({ floor: floor.id, setup, detached, blocked })
    }
}
console.log(
  `Checked ${pieces} indoor pieces and ${doors} doorways across ${floors} level and layout combinations.`,
)
assert.deepEqual(problems, [])
