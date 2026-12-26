import test from 'node:test'
import assert from 'node:assert/strict'
import { surface, blocked, dist } from '../src/campus.js'
import { terraceLine, terraceBarriers, cicTerrace } from '../src/cic-terrace.js'
import { cicAxis, world } from '../src/layout.js'
import { datum } from '../src/elevation.js'
import { clear, navigatorTo } from '../src/route.js'
import { follow } from '../src/walk.js'

const point = (u, v) => {
  const [x, z] = world(cicAxis, u, v)
  return { x, z }
}
test('The curved CIC flight shares every tread with the walking surface', () => {
  const decks = []
  cicTerrace({
    bar() {},
    face(ps) {
      if (ps.every((p) => p[2] === ps[0][2])) decks.push(ps)
    },
  })
  assert.equal(terraceLine.length, 11)
  for (const [i, [x, z]] of terraceLine.entries()) {
    const y = datum + surface(x, z)
    assert.ok(Math.abs(y - (197.013 - i * 0.16)) < 0.001)
    assert.ok(!blocked(x, z))
    const deck = decks[i]
    const [u, v] = world(
      cicAxis,
      deck.reduce((sum, p) => sum + p[0] / 4, 0),
      deck.reduce((sum, p) => sum + p[1] / 4, 0),
    )
    assert.ok(!blocked(u, v))
    assert.ok(Math.abs(deck[0][2] - datum - surface(u, v)) < 0.001)
  }
  for (const b of terraceBarriers) assert.ok(blocked(b.x, b.z))
})

test('Walkers can ascend and descend the west landing between the two rails', () => {
  const a = point(-14.45, -12.94),
    b = point(-13.71, -18.5)
  for (const [from, to] of [
    [a, b],
    [b, a],
  ]) {
    const player = { ...from, yaw: 0, face: 0 }
    const path = navigatorTo(to)(player)
    assert.ok(path.length > 1)
    let length = 0
    for (let i = 1; i < path.length; i++) {
      assert.ok(clear(path[i - 1], path[i]))
      length += dist(path[i - 1], path[i])
    }
    assert.ok(length < 7)
    for (let n = 0; n < 160 && path.length; n++) assert.ok(follow(player, path, 0.14, 0.022))
    assert.ok(dist(player, to) < 0.05)
  }
})

test('Pine Street has a raised, open-backed soil bed below the Academic Building', () => {
  assert.ok(blocked(119.25, 27.17))
  assert.ok(!blocked(119.25, 27.81))
  assert.ok(!blocked(119.25, 26.68))
  assert.ok(Math.abs(surface(119.25, 27.81) + datum - 194.04) < 0.04)
  assert.ok(Math.abs(surface(119.25, 26.68) + datum - 193.32) < 0.04)
  assert.ok(clear({ x: 119.25, z: 30.86 }, { x: 119.25, z: 27.86 }))
})
