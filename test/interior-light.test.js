import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3 } from 'three'
import { lightGrid } from '../src/interior/irradiance.js'
import { indoorViews, photoPlace } from '../src/interior/viewpoints.js'
import { auditorium } from '../src/interior/court.js'
import { buildLevel } from '../src/interior/level.js'
import { setViewpoint } from '../src/viewpoints.js'
import { nextLight, exposureValue } from '../src/daylight.js'
import { localTime, solarPosition } from '../src/sun.js'

test('A pane clears its own surround and the next partition stops skylight and bounce', () => {
  for (const compact of [false, true])
    for (const shift of [0, 0.09, 0.22]) {
      const sample = (obstacles) => {
        const g = lightGrid(
          {
            floor: { x0: -1 + shift, z0: -2, w: 7, d: 4, rooms: [{ height: 3.11 }] },
            lights: [],
            windows: [{ x: 0, z: 0, a: Math.PI / 2, w: 1.72, base: 0.64, head: 2.4 }],
            obstacles: obstacles.map(([x, bottom]) => ({
              x,
              z: 0,
              a: Math.PI / 2,
              w: 4,
              d: 0.15,
              h: 3.11,
              kind: 'wall',
              bottom,
            })),
          },
          compact,
        )
        const cell = Math.floor((2.435 - g.x0) / g.step) + g.w * Math.floor(-g.z0 / g.step)
        const voxel = cell + g.w * g.d * Math.floor((1.393 - g.bottom) / g.step)
        return [g.data[4 * voxel + 1], g.bounce[2 * cell + 1]]
      }
      const open = sample([]),
        framed = sample([[0, 0]])
      const walled = sample([
          [0, 0],
          [1.48, 0],
        ]),
        lintel = sample([
          [0, 0],
          [1.48, 2.12],
        ])
      for (const channel of [0, 1]) {
        assert.ok(open[channel] > 48)
        assert.ok(framed[channel] > open[channel] * 0.89)
        assert.ok(walled[channel] < framed[channel] * 0.24)
        assert.ok(lintel[channel] > framed[channel] * 0.82)
      }
    }
})

test('Selig Auditorium keeps the same light field at the balcony and on the main floor', () => {
  const [nave, balcony] = auditorium.floors
  for (const setup of [undefined, 'luncheon']) {
    const lower = buildLevel(nave, setup).model
    const upper = buildLevel(balcony, setup).model
    assert.notEqual(upper.floor.base, lower.floor.base)
    assert.equal(upper.lightSpace.floor, nave)
    assert.ok(upper.lightSpace.windows.length >= 9)
    const below = lightGrid(lower)
    const above = lightGrid(upper.lightSpace)
    assert.deepEqual(above, below)
  }
})

test('Indoor views distinguish uncertain lighting studies from capture dates', () => {
  const expected = new Map([
    ['union', ['2:45 AM', 6.966]],
    ['suite', ['3:13 PM', 9.937]],
    ['life', ['1:55 PM', 7.421]],
    ['elements', ['1:17 PM', 5.925]],
    ['landing', ['3:07 PM', 7.433]],
    ['digital', ['1:45 PM', 9.293]],
    ['studio', ['1:52 PM', 6.955]],
    ['robotics', ['3:50 PM', 7.585]],
    ['exhibits', ['3:31 PM', 6.907]],
    ['reslife', ['3:34 PM', 5.726]],
    ['painting', ['10:04 AM', 5.966]],
    ['writing', ['8:19 AM', 6.966]],
    ['drawing', ['10:27 AM', 7.644]],
    ['study', ['10:42 AM', 5.971]],
    ['physics', ['1:55 PM', 6.644]],
    ['japanese', ['2:03 PM', 6.293]],
    ['chemistry', ['2:24 PM', 5.322]],
    ['motion', ['2:21 PM', 6.966]],
    ['trig', ['9:10 AM', 7.966]],
    ['folds', ['3:34 PM', 9.293]],
  ])
  for (const shot of indoorViews) {
    const record = expected.get(shot.code)
    assert.equal(shot.light === 'Photo', !!record)
    assert.equal(Boolean(shot.captured ?? shot.lightStudy), !!record)
    assert.equal(Boolean(shot.lightStudy), ['motion', 'chemistry', 'digital', 'studio'].includes(shot.code))
    if (shot.lightStudy) {
      assert.equal(shot.captured, undefined)
      if (['digital', 'studio'].includes(shot.code)) {
        assert.equal(shot.date, 'Oct 10, 2022')
        assert.equal(Date.parse(shot.lightStudy) - Date.parse(shot.sourceClock), 12 * 60 * 60 * 1000)
      } else assert.equal(shot.date, 'Uploaded Feb 2026')
    }
    assert.equal(
      Boolean(shot.flash),
      ['life', 'suite', 'robotics', 'exhibits', 'reslife', 'folds', 'digital'].includes(shot.code),
    )
    if (!record) continue
    const date = new Date(shot.captured ?? shot.lightStudy)
    assert.equal(localTime(date).label, record[0])
    assert.equal(solarPosition(date).elevation > 0, shot.code !== 'union')
    assert.equal(Boolean(shot.estimated), shot.code !== 'landing')
    assert.ok(Math.abs(exposureValue(shot.exposure) - record[1]) < 0.01)
    assert.equal(nextLight(shot.light, false), 'Day')
    expected.delete(shot.code)
  }
  assert.equal(expected.size, 0)
})

test('The Oaklawn sign sits above the guard and the lights and steps align with the school photograph', () => {
  const shot = indoorViews.find((v) => v.code === 'landing')
  const { model: m } = photoPlace(shot)
  const eye = new PerspectiveCamera(60, 1, 0.038, 184)
  setViewpoint(eye, shot, { scale: 1, u: 0.5, v: 0.5 })
  eye.updateProjectionMatrix()
  eye.updateMatrixWorld()
  // Pixel targets are visual readings of the 1041 by 744 reference.
  const project = ({ x, y, z }) => {
    const p = new Vector3(x, y, z).project(eye)
    return [(p.x + 1) * 520.5, (1 - p.y) * 372]
  }
  const panels = m.panels.filter((p) => p.room === shot.room)
  for (const [label, x, y] of [
    ['OAKLAWN FOUNDATION', 968, 155],
    ['COMMUNITY CENTER', 968, 170],
  ]) {
    const [u, v] = project(panels.find((p) => p.key.startsWith(label)))
    assert.ok(Math.hypot(u - x, v - y) < 9)
    assert.ok(v < 211)
  }
  const lights = m.pieces
    .filter((p) => p.room === shot.room && p.kind === 'cylinder' && p.mat.startsWith('glow'))
    .map(project)
  for (const [x, y] of [
    [498, 75],
    [675, 36],
    [801, 82],
    [934, 36],
    [361, 76],
  ]) {
    assert.ok(lights.some(([u, v]) => Math.hypot(u - x, v - y) < 14))
  }
  const steps = m.pieces
    .filter(
      (p) => p.room === 'plaza' && p.mat.startsWith('stone') && p.h === 0.042 && p.y > -0.525 && p.y <= 0,
    )
    .sort((a, b) => b.y - a.y)
  assert.equal(steps.length, 4)
  for (const [i, p] of steps.entries()) {
    const [u, v] = project({ x: p.x - p.d / 2, y: p.y + p.h / 2, z: p.z - p.w / 2 })
    assert.ok(Math.abs(v - [504, 572, 653, 742][i]) < 8)
    assert.ok(Math.abs(u - [135, 122, 101, 77][i]) < 21)
  }
  assert.ok(m.windows.some((w) => w.room === shot.room && w.transmittance > 0))
})
