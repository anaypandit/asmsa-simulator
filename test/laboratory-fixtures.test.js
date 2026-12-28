import test from 'node:test'
import assert from 'node:assert/strict'
import { indoorViews, photoPlace } from '../src/interior/viewpoints.js'
import { instrumentShell } from '../src/interior/instrument-shell.js'
import { directions } from '../src/reflection-faces.js'
import { labProbes } from '../src/interior/lab-probes.js'
import { labData } from '../src/interior/counter-data.js'
import { contains } from '../src/interior/model.js'

const { model, room, nav } = photoPlace(indoorViews.find((p) => p.code === 'life'))
const parts = model.pieces.filter((p) => p.room === room.id && !p.shell)
test('Both teaching laboratories have complete reflection captures taken from clear positions', () => {
  const album = Buffer.from(labData, 'base64')
  assert.equal(album.toString('ascii', 8, 12), 'WEBP')
  const tag = album.toString('ascii', 12, 16)
  assert.ok(['VP8X', 'VP8 '].includes(tag))
  const w = tag === 'VP8X' ? album.readUIntLE(24, 3) + 1 : album.readUInt16LE(26) & 0x3fff
  const h = tag === 'VP8X' ? album.readUIntLE(27, 3) + 1 : album.readUInt16LE(28) & 0x3fff
  assert.equal(w, 144 * directions.length)
  assert.equal(h, 144 * labProbes.length)
  assert.deepEqual(
    labProbes.map(([code]) => code),
    ['life', 'life', 'life', 'elements', 'elements', 'elements'],
  )
  for (const [code, x, y, z] of labProbes) {
    const id = indoorViews.find((p) => p.code === code).room
    const r = model.floor.rooms.find((p) => p.id === id)
    assert.ok(contains(r.points, x, z))
    assert.ok(nav.open(x, z, 0.33) && nav.ceiling(x, z) > y)
    for (const [dx, dy, dz] of directions)
      assert.ok(nav.cameraLength({ x, y, z }, { x: dx, y: dy, z: dz }, 0.1) > 0.099)
  }
})

for (const code of ['life', 'elements'])
  test(code + ' ceiling sheets meet, cover the stepped room and line up with all light frames', () => {
    const { model, room } = photoPlace(indoorViews.find((p) => p.code === code))
    const parts = model.pieces.filter((p) => p.room === room.id && !p.shell)
    const sheets = model.polygons.filter((p) => p.mat === room.ceiling && p.room === room.id)
    assert.equal(sheets.length, 2)
    function area(points) {
      return (
        Math.abs(
          points.reduce((total, [x, z], i) => {
            const [nextX, nextZ] = points[(i + 1) % points.length]
            return total + x * nextZ - z * nextX
          }, 0),
        ) * 0.5
      )
    }
    let sum = 0
    for (const p of sheets) {
      assert.ok(p.vertices.every(([, y]) => y === room.height))
      sum += area(p.vertices.map(([x, , z]) => [x, z]))
    }
    assert.ok(Math.abs(sum - area(room.points)) < 0.0001)
    const seam = Math.max(...sheets[0].vertices.map((v) => v[2]))
    assert.equal(seam, Math.min(...sheets[1].vertices.map((v) => v[2])))
    for (const { x, z } of parts.filter((p) => p.mat === 'glow #fffced')) {
      const [ox, oz] = sheets[z < seam ? 0 : 1].origin
      const cell = 2.438 / 4
      const u = (x - ox) / cell,
        v = (z - oz) / cell
      assert.ok(Math.abs(u - Math.round(u)) < 0.00001 && Math.abs(v - Math.floor(v) - 0.5) < 0.00001)
    }
    const tiles = model.polygons.filter((p) => p.room === room.id && p.mat.startsWith('vct '))
    assert.ok(tiles.length > 60)
    for (const p of tiles) assert.deepEqual(p.origin, room.floorOrigin)
  })

test('The microscope castings use finite geometry and stay together through all workstation turns', () => {
  for (const type of [true, false]) {
    const geo = instrumentShell(type)
    geo.computeBoundingBox()
    const { min, max } = geo.boundingBox
    for (const name of ['position', 'normal']) assert.ok(geo.attributes[name].array.every(Number.isFinite))
    for (const key of ['x', 'y', 'z'])
      assert.ok(min[key] >= -0.512 && max[key] <= 0.512 && max[key] - min[key] > 0.91)
    geo.dispose()
  }
  const frames = parts.filter((q) => q.kind === 'scopeFrame')
  assert.ok(frames.length >= 5)
  for (const p of frames) {
    const local = (dx, dy, dz) => {
      const c = Math.cos(p.a),
        s = Math.sin(p.a)
      return (q) =>
        Math.hypot(q.x - p.x - dx * c - dz * s, q.y - p.y - dy, q.z - p.z + dx * s - dz * c) < 0.0001
    }
    assert.ok(parts.some((q) => q.kind === 'scopeHead' && local(0, 0.191, 0.085)(q)))
    assert.ok(parts.some((q) => q.kind === 'soft' && local(0, -0.186, 0.054)(q)))
    assert.ok(model.panels.some((q) => q.key === 'microscope-back' && local(0, -0.018, -0.1054)(q)))
    for (const side of [-1, 1]) {
      assert.ok(
        model.panels.some((q) => q.key === 'microscope-dial' && local(side * 0.0751, -0.07, -0.065)(q)),
      )
    }
  }
})
test('The bench instruments sit on the countertop and clear the window cupboards', () => {
  const fronts = parts.filter((p) => p.mat === 'glass #d5e8e8 cabinet')
  const cabinets = parts.filter((p) => p.mat === 'glass #d7ecea cabinet' && p.a === 0)
  assert.equal(fronts.length, 2)
  assert.ok(cabinets.length >= 6)
  for (const face of fronts) {
    const feet = parts.find((p) => p.w === 0.302 && p.h === 0.022 && Math.abs(face.x - p.x) < 0.001)
    const run = parts.find(
      (p) => p.mat.startsWith('resin ') && p.d === 0.672 && Math.abs(p.z - feet.z) < 0.001,
    )
    assert.ok(Math.abs(feet.y - feet.h / 2 - run.y - run.h / 2) < 0.0005)
    const sensor = parts.find(
      (p) => p.kind === 'cylinder' && p.h === 0.224 && Math.abs(p.x - face.x + 0.089) < 0.001,
    )
    assert.ok(sensor.z > cabinets[0].z + 0.08)
  }
})
