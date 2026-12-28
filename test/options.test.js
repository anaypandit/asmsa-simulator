import test from 'node:test'
import assert from 'node:assert/strict'
import { preferences, travelSpeed, walkSpeed } from '../src/options.js'
import { choices } from '../src/avatar.js'
import { advanceStride, newStride } from '../src/stride.js'

function memory(seed = null) {
  let data = seed
  return {
    getItem() {
      return data
    },
    setItem(_, v) {
      data = v
    },
    removeItem() {
      data = null
    },
  }
}

test('Walking pace changes manual and automatic travel and keeps the sprint override', () => {
  assert.equal(travelSpeed(false, false, 1, false), 3.85)
  assert.equal(travelSpeed(true, false, 0, true), walkSpeed)
  assert.equal(travelSpeed(true, false, 0.5, false), 0.725)
  assert.equal(travelSpeed(true, true, 1.4, false), 8.3)
  assert.equal(travelSpeed(true, false, 0, false), 0)
  const gait = newStride()
  let strikes = 0
  for (let i = 0; i < 600; i++) if (advanceStride(gait, 1 / 60, walkSpeed / 60, false)) strikes++
  assert.ok(strikes >= 19 && strikes <= 22)
})
test('Remembering settings is opt-in and stores no route, sound or device fallback', () => {
  const store = memory()
  const open = (reduce = false) => preferences(choices, reduce, () => store)
  const { prefs, save } = open()
  Object.assign(prefs, {
    x: 42,
    z: 16,
    sound: true,
    flat: true,
    walk: true,
    turn: 160,
    light: 'Local',
    Jacket: 3,
    cap: true,
    cut: 1,
    elevators: true,
  })
  assert.equal(save(), true)
  assert.equal(store.getItem(), null)
  prefs.remember = true
  assert.equal(save(), true)
  const keys = Object.keys(JSON.parse(store.getItem()))
  assert.deepEqual(
    keys.sort(),
    [
      'eye',
      'hints',
      'walkers',
      'cap',
      'cut',
      'walk',
      'reduced',
      'elevators',
      'turn',
      'light',
      ...Object.keys(choices),
    ].sort(),
  )
  const replay = open(true)
  assert.ok(replay.prefs.reduced && replay.prefs.elevators)
  assert.ok(replay.prefs.remember && replay.prefs.walk && replay.prefs.cap)
  assert.ok(!replay.prefs.sound && !replay.prefs.flat)
  assert.equal(replay.prefs.Jacket, 3)
  assert.equal(replay.prefs.cut, 1)
  assert.equal(replay.prefs.turn, 160)
  assert.equal(replay.prefs.light, 'Local')
  replay.prefs.remember = false
  assert.equal(replay.save(), true)
  assert.equal(store.getItem(), null)
  assert.equal(open().prefs.remember, false)
})
test('Invalid or unavailable local storage does not stop play or silently discard a saved setup', () => {
  for (const seed of [
    '{',
    'null',
    '[]',
    '{}',
    '{"Jacket":-1,"cut":3,"cap":1,"sound":true,"turn":null,"light":"Holiday","Skin":99}',
  ]) {
    const { prefs } = preferences(choices, false, () => memory(seed))
    assert.equal(prefs.remember, false)
    assert.ok(
      !prefs.sound &&
        !prefs.cap &&
        prefs.turn === 100 &&
        prefs.Jacket === 0 &&
        prefs.Skin === 0 &&
        prefs.cut === 0,
    )
    assert.equal(prefs.light, 'Day')
  }
  const blocked = preferences(choices, false, () => {
    throw new Error('unavailable')
  })
  assert.equal(blocked.save(), true)
  blocked.prefs.remember = true
  assert.equal(blocked.save(), false)
  assert.equal(blocked.prefs.remember, false)
  const store = memory('{"walk":true}')
  const loaded = preferences(choices, false, () => store)
  store.removeItem = () => {
    throw new Error('read only')
  }
  loaded.prefs.remember = false
  assert.equal(loaded.save(), false)
  assert.equal(loaded.prefs.remember, true)
})
