import test from 'node:test'
import assert from 'node:assert/strict'
import { areaAt, pinView } from '../src/places.js'
import { home, sites, blocked, dist, world, bounds } from '../src/campus.js'
import { shopAxis, shops, shopTop, existingFinish } from '../src/shops.js'
import { BufferAttribute, InstancedBufferAttribute, Color } from 'three'
import { shopFinish } from '../src/shop-finish.js'
import { shopPalette } from '../src/woodshop.js'
import { follow } from '../src/walk.js'
import { navigatorTo } from '../src/route.js'
import { datum } from '../src/elevation.js'
import { contextFootprints } from '../src/neighbors.js'
import { inside } from '../src/layout.js'

test('Both existing upper shops use the measured ridge line, pitch and three bay locations', () => {
  assert.equal(shops.length, 2)
  for (const b of shops) {
    assert.ok(Math.abs(b.right - b.left - 30.48) < 0.12)
    assert.ok(Math.abs(b.back - b.front - 12.192) < 0.05)
    assert.ok(Math.abs(shopTop(b, b.front) - shopTop(b, b.back)) < 1e-6)
    assert.ok(Math.abs(b.top - shopTop(b, b.front) - 0.51) < 0.017)
    const p = world(shopAxis, b.left + 1, b.front + 0.7)
    const footprint = contextFootprints.find((o) => inside(o, ...p))
    assert.ok(footprint)
    assert.ok(Math.abs(footprint.y + footprint.h + datum - b.top) < 1e-6)
    assert.equal(b.doors.length, 3)
    for (const x of b.doors) {
      assert.ok(blocked(...world(shopAxis, x, b.front + 0.14)))
      assert.ok(!blocked(...world(shopAxis, x, b.front - 1.08), 0.8))
    }
  }
})

test('Upper lot pins connect to the courtyard and all six aprons in both directions', () => {
  const end = { x: -199, z: -10 }
  assert.ok(!blocked(end.x, end.z, 0.8))
  assert.ok(blocked(bounds[0] - 0.01, end.z))
  const apron = shops.flatMap((b) =>
    b.doors.map((u) => {
      const [x, z] = world(shopAxis, u, b.front - 1.08)
      return { x, z }
    }),
  )
  const back = navigatorTo(end)
  for (const target of [home, ...apron]) {
    for (const [from, to, path] of [
      [end, target, navigatorTo(target)(end)],
      [target, end, back(target)],
    ]) {
      const p = { ...from, yaw: 0, face: 0 }
      assert.ok(path.length > 1)
      const trail = path.slice(1)
      for (let n = 0; trail.length && n < 1240; n++) assert.ok(follow(p, trail, 8.3 / 24, 1 / 24))
      assert.ok(dist(p, to) < 0.003)
    }
  }
})
test('Location labels follow the street bends and preserve each arrival name', () => {
  for (const s of sites) assert.equal(areaAt(s.x, s.z), s.name)
  for (const [x, z, label] of [
    [7.1, 0, 'Student Center'],
    [6.2, -3.8, 'Student Center'],
    [8.5, 4.9, 'Student Center'],
    [-198, -10, 'Upper parking lot'],
    [-154, 11.7, 'Upper parking lot'],
    [-36, -56, 'Alumni Lane'],
    [-70, -86.6, 'Cedar Street'],
    [93, 30.5, 'Pine Street'],
    [58, 79, 'Pine Terrace'],
    [154, 35, 'Whittington Ave'],
  ]) {
    assert.equal(areaAt(x, z), label)
    assert.ok(pinView(x, z).area.startsWith(label === 'Whittington Ave' ? 'Whittington' : label))
  }
})

test('The Woodshop preview repaints only the tagged sheds and restores both exactly', () => {
  const samples = (finish) =>
    new Float32Array(
      [finish.siding, finish.ribs, finish.trim, '#83878e'].flatMap((k) => new Color(k).toArray()),
    )
  const original = samples(existingFinish),
    painted = samples(shopPalette)
  const west = new InstancedBufferAttribute(original.slice(), 3),
    east = new BufferAttribute(original.slice(), 3)
  const other = new BufferAttribute(original.slice(), 3)
  const apply = shopFinish([
    { userData: { shell: 'shop-west' }, instanceColor: west },
    { userData: { shell: 'shop-east' }, geometry: { attributes: { color: east } } },
    { userData: { shell: 'studio' }, instanceColor: other },
  ])
  for (const preview of [true, true, false, true, false]) {
    apply(preview)
    assert.deepEqual(west.array, preview ? painted : original)
    assert.deepEqual(east.array, west.array)
    assert.deepEqual(other.array, original)
  }
  assert.equal(west.version, 4)
  assert.equal(east.version, 4)
  assert.equal(other.version, 0)
})
