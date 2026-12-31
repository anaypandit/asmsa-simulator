import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Color, PerspectiveCamera, Vector3 } from 'three'
import {
  officeEave,
  lobbyEave,
  officePipes,
  officeElbow,
  officeDrainage,
  officeSpacing,
  roofVent,
} from '../src/office-roof.js'
import { facets } from '../src/roofs.js'
import { coordinates } from '../src/standing-seam.js'
import { cabAxis, world, officeLights } from '../src/layout.js'
import { streetBed, bedRim } from '../src/pine-landing.js'
import { viewpoints, setViewpoint } from '../src/viewpoints.js'
import { daylight } from '../src/daylight.js'
import { buildLevel } from '../src/interior/level.js'
import { buildingById } from '../src/interior/catalog.js'
import { clearOpening, lensReach } from '../src/interior/window-rooms.js'
import { wash, returnWall } from '../src/interior/office-return.js'
import { datum } from '../src/elevation.js'

const rows = readFileSync(new URL('../docs/view-control.csv', import.meta.url), 'utf8')
  .trim()
  .split(/\r?\n/)
  .slice(1)
  .map((r) => r.split(','))
const mark = (name, k) =>
  rows
    .find((r) => r[0] === name && Number(r[1]) === k)
    .slice(2, 5)
    .map(Number)
const localPoint = (u, v, h) => {
  const [x, z] = world(cabAxis, u, v)
  return [x, h - datum, z]
}
const same = (p, q) => assert.ok(Math.hypot(...p.map((x, i) => x - q[i])) < 0.00002, p + ' vs ' + q)
function screen(code, pos, width) {
  const shot = viewpoints.find((s) => s.code === code)
  const camera = new PerspectiveCamera()
  setViewpoint(camera, shot)
  camera.updateMatrixWorld()
  const { x, y } = new Vector3(...pos).project(camera)
  return [((1 + x) * width) / 2, ((1 - y) * width * shot.lens[1]) / (2 * shot.lens[0])]
}

test('All six views reference the same four clock faces and the current wall fittings', () => {
  const front = localPoint(-12.61, 1.542, 218.922)
  const back = localPoint(-12.61, 4.758, 218.922)
  const left = localPoint(-14.278, 3.15, 218.922)
  const right = localPoint(-10.942, 3.15, 218.922)
  for (const [name, i, one, two] of [
    ['courtyard', 19, front, right],
    ['clock', 1, front, right],
    ['pine', 1, back, right],
    ['stairs', 1, right, front],
    ['panorama', 40, right, back],
    ['overlook', 6, left, back],
  ]) {
    same(mark(name, i), one)
    same(mark(name, i + 1), two)
  }
  for (const [j, i] of [6, 5, 4, 9].entries()) {
    const [x, z, y] = officeLights[i]
    same(mark('clock', 25 + j), [x, y, z])
  }
  for (const [j, i] of [2, 3, 1].entries())
    same(mark('clock', 16 + j), localPoint(officePipes[i], ...officeElbow))
  for (const [j, i] of [4, 2, 1].entries()) {
    const [x, z] = streetBed[i]
    same(mark('pine', 17 + j), [x, bedRim - datum, z])
  }
})

test('The Administration pans continue through both steps and drain into an open channel', () => {
  const sheets = facets.filter((p) => ['officeMetal', 'lobbyMetal'].includes(p.finish))
  assert.equal(sheets.length, 4)
  assert.ok(officeSpacing > 0.397 && officeSpacing < 0.415)
  for (const [i, panel] of sheets.entries()) {
    const { points, cross, uv } = coordinates(panel, officeSpacing)
    const eave = i === 3 ? lobbyEave : officeEave
    assert.equal(cross, 0)
    for (const [j, [u, v, y]] of points.entries()) {
      assert.ok(Math.abs(y - eave.height(u, v)) < 0.00001)
      assert.ok(Math.abs(uv[j][0] * officeSpacing - u) < 0.00001)
    }
    if (i === 0 || i === 3) {
      assert.ok(Math.abs(points[0][1] - eave.line) < 1e-6)
      assert.ok(Math.abs(points[1][0] - eave.end) < 1e-6)
    } else {
      const previous = coordinates(sheets[i - 1], officeSpacing).points
      same(points[0], previous[3])
    }
  }
  const simulate = ({ line, start, end, height }) => {
    const pipes = [],
      faces = []
    return {
      pipes,
      faces,
      part() {},
      box(x0, x1, z0, z1, y0, y1) {
        assert.ok(x1 > x0 && z1 > z0 && y1 > y0)
      },
      bar(a, b) {
        const [u, v, y] = b
        assert.ok(u > start && u < end)
        assert.ok(v < line - 0.02 && v > line - 0.18)
        assert.ok(y < height(u, line) - 0.164 && y > a[2])
        pipes.push(a)
      },
      face(pts) {
        faces.push(pts)
      },
    }
  }
  const office = simulate(officeEave),
    lobby = simulate(lobbyEave)
  // The shorter offsets clear the lower brickwork and are separate
  // from the elbows that lead up to the gutter.
  const check = office.bar
  office.bar = (a, b) => {
    if (b[2] > a[2]) check(a, b)
  }
  officeDrainage(office, lobby)
  assert.equal(lobby.pipes.length, 2)
  assert.deepEqual(
    office.pipes,
    officePipes.map((u) => [u, ...officeElbow]),
  )
  for (const [eave, { faces }] of [
    [officeEave, office],
    [lobbyEave, lobby],
  ]) {
    const y0 = eave.height(eave.start, eave.line)
    const outside = Math.min(...faces.flat().map((p) => p[1]))
    assert.ok(eave.line - outside > 0.17 && eave.line - outside < 0.25)
    const bed = faces.find((p) => p[0][1] - p[3][1] > 0.14)
    assert.ok(bed && bed[0][2] < y0 - 0.1 && bed[0][2] > y0 - 0.17)
  }
})

test('The short penetration appears in both views over the Administration roof', () => {
  const [u, v, h] = roofVent
  const base = localPoint(u, v, officeEave.height(u, v))
  for (const [code, width, x, y] of [
    ['stairs', 1500, 838, 354.6],
    ['panorama', 980, 302.55, 189.56],
  ]) {
    const [a, b] = screen(code, base, width)
    assert.ok(Math.hypot(a - x, b - y) < 3.2, code)
    const above = screen(code, [base[0], base[1] + h, base[2]], width)
    assert.ok(above[1] < b - 1, code)
  }
})

test('Office windows preserve the outer sightline through the lounge and its return in the notch', () => {
  const floor = buildingById('administration').floors[2]
  const { model } = buildLevel(floor)
  const panes = model.pieces.filter((p) => p.room === 'office-end3' && clearOpening(p))
  assert.equal(panes.length, 2)
  assert.ok(panes.some((p) => p.x === 12.46))
  assert.ok(panes.some((p) => p.z === returnWall.a))
  assert.ok(returnWall.b > returnWall.a)
  assert.ok(!clearOpening({ ...panes[0], mat: 'view #fff diffuse' }))
  assert.ok(!clearOpening({ ...panes[0], shell: false }))
  const shot = viewpoints.find((p) => p.code === 'stairs')
  const d = new Date(shot.captured)
  const plain = daylight('Photo', d, false, false, shot.exposure)
  const matched = daylight('Photo', d, false, false, shot.exposure, shot.balance)
  assert.ok(plain.direction.distanceTo(matched.direction) < 1e-6)
  assert.ok(plain.power > matched.power)
  const sky = wash(new Color(), matched)
  const night = wash(new Color(), daylight('Night', d))
  assert.ok(night.r < sky.r && night.g < sky.g && night.b < sky.b)
  assert.equal(lensReach(1.6, 640), 1)
  assert.ok(lensReach(4, 720) > 1.9)
  assert.ok(lensReach(12, 3000) < 3)
})

test('Door leaves, desk chairs and the visible guest seat leave both upper offices connected', () => {
  const floor = buildingById('administration').floors[2],
    { model, nav } = buildLevel(floor)
  for (const id of ['director', 'n33']) {
    const room = floor.rooms.find((r) => r.id === id)
    const door = model.openings.find((p) => p.to === id)
    const seats = model.seats.filter((p) => p.room === id)
    assert.equal(seats.filter((p) => p.style === 'office').length, 1)
    assert.equal(seats.length, id === 'director' ? 7 : 6)
    assert.ok(Math.abs(Math.abs(door.x - 9.068) - 0.61) < 0.002)
    let positions = 0
    for (let x = room.x0; x <= room.x1; x += 0.035)
      for (let z = room.z0; z <= room.z1; z += 0.035) {
        if (!nav.open(x, z, 0.258)) continue
        positions++
        assert.ok(nav.nearest({ x, z }, 0.5, true) >= 0, [id, x, z].join(' '))
      }
    assert.ok(positions > 3000)
  }
  const guest = model.seats.find((p) => p.room === 'director' && p.z < -2 && p.z > -3)
  const [x, y] = screen('stairs', localPoint(guest.x, guest.z, floor.base + guest.y + 0.354), 1500)
  assert.ok(Math.hypot(x - 618, y - 595) < 4.5)
})
