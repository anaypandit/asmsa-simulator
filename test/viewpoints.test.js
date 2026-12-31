import assert from 'node:assert/strict'
import test from 'node:test'
import { PerspectiveCamera, Vector3 } from 'three'
import { viewpoints, setViewpoint, photoPoint, indoorEyeHeight } from '../src/viewpoints.js'
import {
  photoPlace,
  indoorViews,
  roomViews,
  designViews,
  historyViews,
  frameForRoom,
} from '../src/interior/viewpoints.js'
import { outsideEye } from '../src/interior/view.js'
import { roomAt } from '../src/interior/model.js'
import { previews } from '../src/preview-data.js'
import { viewpointLink, readLink } from '../src/links.js'
import { sites, blocked, surface } from '../src/campus.js'
import { navigatorTo } from '../src/route.js'
import { localTime, solarPosition } from '../src/sun.js'
import { nextLight, daylight, exposureValue } from '../src/daylight.js'

test('Photo time uses Central timestamps and keeps the October offset correction explicit', () => {
  const expected = new Map([
    ['clock', '6:16 PM'],
    ['pine', '7:53 PM'],
    ['stairs', '10:51 AM'],
    ['panorama', '10:26 AM'],
    ['overlook', '1:23 PM'],
  ])
  for (const shot of viewpoints) {
    assert.equal(shot.light === 'Photo', expected.has(shot.code))
    assert.equal(Boolean(shot.captured), expected.has(shot.code))
    if (!shot.captured) continue
    const date = new Date(shot.captured)
    assert.equal(localTime(date).label, expected.get(shot.code))
    assert.equal(
      solarPosition(date).elevation > 0,
      expected.get(shot.code).endsWith('AM') || shot.code === 'overlook',
    )
    assert.equal(!!shot.estimated, shot.code === 'overlook')
    assert.equal(nextLight(shot.light, false), 'Day')
    expected.delete(shot.code)
  }
  assert.equal(expected.size, 0)
  assert.equal(viewpoints[0].light, 'Cloudy')
})

test('Every photo link identifies a static reference and a reachable place to walk', () => {
  assert.equal(new Set(viewpoints.map((v) => v.code)).size, 12)
  assert.deepEqual(Object.keys(previews).sort(), [...viewpoints, ...roomViews].map((v) => v.code).sort())
  assert.equal(readLink('#view').shot, viewpoints[0])
  for (const hash of [
    '#view/',
    '#view/__proto__',
    '#view/clock/more',
    '#view/https://other.test/',
    '#view/wrong',
  ])
    assert.equal(readLink(hash), null)
  for (const shot of viewpoints) {
    assert.deepEqual(readLink(new URL(viewpointLink(shot)).hash), { mode: 'view', shot })
    const source = new URL(shot.url)
    assert.equal(source.protocol, 'https:')
    assert.ok(
      ['www.asmsa.org', 'blog.mcelroymetal.com', 'i0.wp.com', 'www.polkstanleywilcox.com'].includes(
        source.host,
      ),
    )
    const bytes = Buffer.from(previews[shot.code], 'base64')
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP')
    const [x, y, z] = shot.pose
    const here = shot.walk ? { x, z } : sites[shot.site]
    assert.equal(blocked(here.x, here.z, 0.8), false, shot.code)
    assert.ok(navigatorTo(sites[shot.site])(here).length)
    if (shot.walk) assert.ok(y - surface(x, z) > 1.2 && y - surface(x, z) < 2.25)
  }
})

test('Photo framing projects the optical axis to the fitted principal point, including zoom and pan', () => {
  const camera = new PerspectiveCamera(46, 1, 0.08, 3200)
  for (const shot of [...viewpoints, ...roomViews]) {
    const [w, h, , cx, cy] = shot.lens
    for (const crop of [
      { scale: 1, u: 0.5, v: 0.5 },
      { scale: 2, u: 0.28, v: 0.39 },
    ]) {
      const { scale, u, v } = crop
      setViewpoint(camera, shot, crop)
      camera.updateMatrixWorld()
      const centre = new Vector3(0, 0, 0.5).unproject(camera).sub(camera.position).normalize()
      const { yaw, pitch } = photoPoint(shot, crop)
      const tilt = 0.095 - pitch
      const walking = new Vector3(
        Math.sin(yaw) * Math.cos(tilt),
        Math.sin(tilt),
        Math.cos(yaw) * Math.cos(tilt),
      )
      assert.ok(centre.distanceTo(walking) < 1e-9, shot.code)
      if (shot.cameraHeight && shot.optics) {
        const guide = photoPoint(shot, crop, indoorEyeHeight)
        const forward = camera.getWorldDirection(new Vector3())
        const focusPoint = centre.clone().multiplyScalar(shot.optics[1] / centre.dot(forward))
        focusPoint.y += shot.cameraHeight - indoorEyeHeight
        const elevation = 0.095 - guide.pitch
        const look = new Vector3(
          Math.sin(guide.yaw) * Math.cos(elevation),
          Math.sin(elevation),
          Math.cos(guide.yaw) * Math.cos(elevation),
        )
        assert.ok(look.distanceTo(focusPoint.normalize()) < 1e-9, shot.code + ' standing eye')
      }
      const focus = new Vector3(0, 0, -31).applyMatrix4(camera.matrixWorld).project(camera)
      assert.ok(Math.abs(focus.x - 2 * (cx / w - u) * scale) < 1e-9)
      assert.ok(Math.abs(focus.y + 2 * (cy / h - v) * scale) < 1e-9)
      assert.ok(Math.abs(camera.aspect - w / h) < 1e-9)
    }
  }
})

test('Each indoor view starts in the named space with a walkable path back to its entrance', () => {
  assert.equal(indoorViews.length, 36)
  let previous
  assert.equal(designViews.length, 8)
  for (const [i, view] of designViews.entries()) {
    assert.equal(view.building, 'wellness')
    assert.equal(new URL(view.url).hash, i < 4 ? '#page=48' : '#page=49')
    assert.equal(view.design, true)
  }
  assert.equal(historyViews.length, 9)
  for (const view of historyViews) {
    assert.equal(view.history, true)
    assert.equal(new URL(view.url).host, 'www.hotspringsar.gov')
    assert.equal(new URL(view.url).hash, '#page=' + view.page)
  }
  const flickr = {
    strings: '55091386842',
    digital: '53369542823',
    studio: '53369348951',
    writing: '55092632005',
    painting: '54334880325',
    drawing: '55092264546',
    study: '55092264466',
    physics: '54334463616',
    chemistry: '55092472158',
    motion: '55092631155',
    japanese: '55092263231',
    trig: '54333561157',
    folds: '51862700509',
  }
  for (const shot of roomViews) {
    assert.deepEqual(readLink(new URL(viewpointLink(shot)).hash), { mode: 'view', shot })
    const src = new URL(shot.url)
    assert.equal(src.protocol, 'https:')
    if (flickr[shot.code])
      assert.equal(src.href, 'https://www.flickr.com/photos/armathsciarts/' + flickr[shot.code] + '/')
    else if (shot.film) {
      assert.equal(shot.code, 'commons')
      assert.equal(src.href, 'https://www.youtube.com/watch?v=RAeD1ZfKx4Y&t=93s')
    } else if (shot.sheet) {
      assert.ok(['reception', 'westflight'].includes(shot.code))
      assert.equal(shot.sheet, 'A100')
      assert.equal(
        shot.url,
        'https://ualr.edu/procurement/wp-content/uploads/sites/238/2025/06/ASMSA-FB-25-005-LittlePine_QuestionsAnswers-06.06.2025.pdf#page=1',
      )
    } else if (!shot.history)
      assert.ok(['www.asmsa.org', 'eastharding.com', 'www.polkstanleywilcox.com'].includes(src.host))
    const bytes = Buffer.from(previews[shot.code], 'base64')
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP')
    const a = photoPlace(shot, previous)
    const [x, y, z] = shot.pose
    assert.equal(a.building.id, shot.building)
    assert.equal(roomAt(a.floor, x, z)?.id, shot.room)
    assert.equal(a.eyeMode, true)
    const point = photoPoint(shot)
    assert.equal(a.p.yaw, point.yaw)
    assert.equal(a.p.pitch, point.pitch)
    for (const room of [shot.room, ...(shot.also || [])]) {
      assert.ok(a.building.rooms.has(room))
      assert.ok(frameForRoom(shot.building, room))
    }
    assert.equal(a.p.x, x)
    assert.equal(a.p.z, z)
    assert.ok(a.nav.open(x, z), shot.code)
    const cameraHeight = y - a.nav.upright(x, z)
    const heights = {
      landing: 2.211,
      writing: 1.231,
      motion: 0.965,
      chemistry: 1.078,
      japanese: 1.14,
      studio: 0.8989634,
    }
    if (Object.hasOwn(heights, shot.code)) {
      assert.equal(shot.cameraHeight, heights[shot.code])
      assert.ok(Math.abs(cameraHeight - shot.cameraHeight) < 0.001)
    } else assert.ok(Math.abs(cameraHeight - 1.608) < 0.24, shot.code)
    assert.ok(a.nav.route(a.p, a.nav.targets.get(shot.room)).length, shot.code)
    if (previous?.floor === a.floor) {
      assert.equal(a.model.setup, shot.setup ?? null)
      assert.equal(previous.model === a.model, previous.model.setup === a.model.setup)
      assert.notEqual(previous.p, a.p)
    }
    previous = a
  }
})

test('Window view shares photo perspective and releases the crop on resuming a walk', () => {
  const eye = new PerspectiveCamera(60, 1, 0.038, 184),
    outside = new PerspectiveCamera(45, 1, 0.1, 3000)
  const shot = indoorViews.find((s) => s.code === 'library')
  const a = photoPlace(shot)
  setViewpoint(eye, shot, { scale: 3, u: 0.76, v: 0.45 })
  outsideEye(outside, eye, a)
  for (const i of [0, 5, 8, 9])
    assert.ok(Math.abs(outside.projectionMatrix.elements[i] - eye.projectionMatrix.elements[i]) < 1e-12)
  eye.clearViewOffset()
  outsideEye(outside, eye, a)
  assert.ok(!outside.view?.enabled)
  assert.equal(outside.projectionMatrix.elements[8], 0)
  assert.equal(outside.projectionMatrix.elements[9], 0)
})

test('Camera exposure changes the brightness of the dated shots without moving the sun', () => {
  const values = { stairs: 12.63, panorama: 14.58, overlook: 13.63, clock: 4.34, pine: 3.63 }
  const rigs = {}
  for (const v of viewpoints) {
    if (v.light !== 'Photo') {
      assert.equal(v.exposure, undefined)
      continue
    }
    assert.ok(Math.abs(exposureValue(v.exposure) - values[v.code]) < 0.02)
    const time = new Date(v.captured)
    const env = daylight('Photo', time, false, false, v.exposure)
    assert.deepEqual(env.direction, daylight('Photo', time).direction)
    assert.deepEqual(daylight('Local', time, false, false, v.exposure), daylight('Local', time))
    rigs[v.code] = env
  }
  assert.ok(rigs.stairs.power > rigs.panorama.power)
  assert.ok(rigs.pine.fill > rigs.clock.fill)
})
