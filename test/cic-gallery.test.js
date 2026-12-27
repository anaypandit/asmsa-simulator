import test from 'node:test'
import assert from 'node:assert/strict'
import { buildingById } from '../src/interior/catalog.js'
import { buildLevel } from '../src/interior/level.js'
import { galleryTables, galleryChairs, galleryFurniture } from '../src/gallery-seats.js'
import { coordinates, standingSeam } from '../src/standing-seam.js'
import { facets } from '../src/roofs.js'
import { daylight } from '../src/daylight.js'
import { galleryFloor } from '../src/gallery-floor.js'

const floor = buildingById('cic').floors[1]
const { nav, model } = buildLevel(floor)
const objects = model.obstacles.filter((o) => o.room === 'terrace')

test('Both upper gallery doors lead to a straight passage at least 90 cm wide in the model', () => {
  const x = 17.82
  const doors = floor.links.filter((d) => d.to === 'terrace')
  assert.equal(doors.length, 2)
  for (const {
    at: [u, z],
  } of doors) {
    assert.ok(nav.canWalk({ x: u - 0.59, z }, { x, z }, 0.45))
    assert.ok(nav.canWalk({ x, z }, { x: u - 0.59, z }, 0.45))
  }
  assert.ok(nav.canWalk({ x, z: -8.21 }, { x, z: 19.4 }, 0.45))
})

test('The outside furniture has matching indoor collisions and clears the gallery rails and fins', () => {
  const render = []
  galleryFurniture(
    () => {},
    (x, z, w, d, h, a) => render.push({ x, z, w, d, h, a }),
  )
  const items = objects.filter((o) => o.kind === 'furniture')
  assert.equal(galleryTables.length, 2)
  assert.equal(galleryChairs.length, 5)
  assert.equal(items.length, 7)
  assert.deepEqual(
    render,
    items.map(({ x, z, w, d, h, a }) => ({ x, z, w, d, h, a })),
  )
  function reach(o, x, z) {
    return Math.abs(o.c * x - o.s * z) * o.hw + Math.abs(o.s * x + o.c * z) * o.hd
  }
  for (const a of items) {
    assert.equal(nav.open(a.x, a.z), false)
    for (const b of objects) {
      if (a === b) continue
      const axes = [
        [a.c, -a.s],
        [a.s, a.c],
        [b.c, -b.s],
        [b.s, b.c],
      ]
      assert.ok(
        axes.some(
          ([x, z]) => Math.abs((a.x - b.x) * x + (a.z - b.z) * z) > reach(a, x, z) + reach(b, x, z),
        ),
        'overlap at ' + a.x + ', ' + a.z,
      )
    }
  }
})

test('All seven CIC roof panels use the same pan spacing as the physical seams', () => {
  const metal = facets.filter((p) => ['slate', 'patina'].includes(p.finish))
  assert.equal(metal.length, 7)
  assert.deepEqual(
    metal.map((p) => coordinates(p, 0.4572).cross),
    [1, 1, 1, 1, 0, 1, 1],
  )
  for (const panel of metal) {
    const { points, cross, uv } = coordinates(panel, 0.4572)
    for (const [i, p] of points.entries()) {
      assert.ok(Math.abs(uv[i][0] * 0.4572 - p[cross]) < 1e-8)
      assert.ok(Math.abs(uv[i][1] - p[1 - cross]) < 1e-8)
    }
  }
})

test('The gallery can switch between overcast and lit dusk without retaining the previous exposure', () => {
  const deck = galleryFloor(),
    seam = standingSeam()
  function lamps(overcast) {
    const env = daylight('Dusk', new Date(0), false, overcast)
    deck.light(env)
    seam.light(env)
    return deck.lamps.color.r
  }
  const lit = lamps(false)
  assert.ok(lit > lamps(true))
  assert.equal(lit, lamps(false))
})
