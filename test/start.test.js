import { test } from 'node:test'
import assert from 'node:assert/strict'
import { inflateSync } from 'node:zlib'
import { navigationData } from '../tools/navigation.js'
import { blocked, steep, connected, sites } from '../src/campus.js'
import { routeCosts } from '../src/route.js'
import { getRoom } from '../src/interior/visit.js'
import { photoPlace } from '../src/interior/viewpoints.js'
import { tours, titleSwipe, previewCadence } from '../src/start.js'

test('Every start view has a walkable current destination and an original reference', () => {
  const names = new Set()
  for (const { site, shot, source, title } of tours) {
    assert.ok(!names.has(title))
    names.add(title)
    if (shot) {
      const a = photoPlace(shot)
      assert.equal(a.building.group, 'campus')
      assert.ok(a.nav.open(a.p.x, a.p.z))
      assert.equal(getRoom(a).id, shot.room)
      assert.deepEqual([a.p.x, a.p.z], [shot.pose[0], shot.pose[2]])
      assert.match(shot.url, /^https:/)
    } else {
      assert.ok(sites.includes(site))
      assert.ok(!site.legacy && !blocked(site.x, site.z))
      assert.equal(source.site, site.id)
      assert.match(source.url, /^https:/)
    }
  }
})
test('Swipe previews only on deliberate horizontal drags', () => {
  assert.equal(titleSwipe(-92, 12, 400), 1)
  assert.equal(titleSwipe(100, -44, 1300), -1)
  assert.equal(titleSwipe(7, 9, 320), 0)
  assert.equal(titleSwipe(-120, 150, 1024), 0)
})
test('The standalone build preserves every slope, access and route cost sample', () => {
  const masks = navigationData()
  for (const [name, bytes] of [
    ['CAMPUS_SLOPES', steep],
    ['CAMPUS_REACH', connected],
    ['CAMPUS_COST', routeCosts()],
  ]) {
    const packed = Buffer.from(JSON.parse(masks[name]), 'base64')
    assert.ok(packed.length < bytes.length * 0.12)
    const decoded = inflateSync(packed)
    assert.ok(decoded.equals(bytes), name)
  }
})

test('The title idles after decoding and repaints immediately on navigation', () => {
  const cadence = previewCadence()
  for (const [still, count] of [
    [false, 30],
    [true, 1],
  ]) {
    cadence.wake()
    let drawn = 0
    for (let i = 0; i < 180; i++) {
      if (cadence.next((i * 1000) / 60, still) && i >= 120) drawn++
    }
    assert.equal(drawn, count)
    cadence.wake()
    assert.equal(cadence.next(3000, still), true)
  }
})
