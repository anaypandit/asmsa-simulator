import test from 'node:test'
import assert from 'node:assert/strict'
import { buildingById } from '../src/interior/catalog.js'
import { buildLevel } from '../src/interior/level.js'
import { PerspectiveCamera, Vector3 } from 'three'
import { indoorViews } from '../src/interior/viewpoints.js'
import { lifeMarks } from '../tools/lab-landmarks.js'
import { setViewpoint } from '../src/viewpoints.js'
import { contains } from '../src/interior/model.js'

const building = buildingById('academic-building')
const biology = 'a2-biology-1'
const chemistry = 'a2-chemistry-7'
const { floor } = building.rooms.get(biology)
const { model, nav } = buildLevel(floor)

test('Both lab teaching walls, the bench aisles and the approaches beyond the L are walkable', () => {
  for (const [room, stations, count] of [
    [
      biology,
      [
        [-15.447, -3.64],
        [-11.426, -4.372],
        [-8.483, -4.799],
        [-2.523, -5.298],
      ],
      7,
    ],
    [
      chemistry,
      [
        [2.473, 1.131],
        [5.038, 3.266],
        [7.637, 0.324],
        [11.599, 4.079],
        [6.035, 6.225],
      ],
      14,
    ],
  ]) {
    for (const [x, z] of stations) {
      assert.ok(nav.open(x, z, 0.32), room)
      assert.ok(nav.route(nav.targets.get(room), { x, z }).length, room)
    }
    const seats = model.seats.filter((s) => s.room === room)
    assert.equal(seats.length, count)
    assert.ok(seats.every((s) => s.style === 'stool'))
    for (const edge of floor.parts)
      for (const door of edge.doors) {
        if (door.to !== room && door.from !== room) continue
        const dx = 0.563 * Math.sin(edge.a),
          dz = 0.563 * Math.cos(edge.a)
        const a = { x: door.x + dx, z: door.z + dz }
        const b = { x: door.x - dx, z: door.z - dz }
        assert.ok(nav.canWalk(a, b) && nav.canWalk(b, a), room)
      }
  }
})

test('The 2 by 4 ft lab fixtures stay inside the stepped ceiling outlines and clear one another', () => {
  for (const id of [biology, chemistry]) {
    const room = floor.rooms.find((r) => r.id === id)
    const panels = model.pieces.filter(
      (p) => p.room === id && p.y > room.height - 0.05 && p.mat.startsWith('glow '),
    )
    assert.ok(panels.length > 4)
    for (const p of panels) {
      assert.ok(Math.abs(p.w - 1.219) < 0.075 && Math.abs(p.d - 0.61) < 0.075)
      for (const x of [p.x - p.w / 2, p.x, p.x + p.w / 2])
        for (const z of [p.z - p.d / 2, p.z, p.z + p.d / 2]) assert.ok(contains(room.points, x, z))
      for (const q of panels) {
        if (p === q) continue
        assert.ok(Math.abs(p.x - q.x) >= p.w || Math.abs(p.z - q.z) >= p.d)
      }
    }
  }
})

test('Olive insets are whole 12-inch tiles aligned to each lab floor', () => {
  const pitch = 2.438 / 8
  for (const id of [biology, chemistry]) {
    const room = floor.rooms.find((r) => r.id === id)
    const tiles = model.polygons.filter(
      (p) => p.room === id && p.mat.startsWith('vct ') && p.vertices.every(([, y]) => y > 0 && y < 0.01),
    )
    assert.ok(tiles.length > 0)
    for (const { vertices } of tiles) {
      assert.equal(vertices.length, 4)
      for (let i = 0; i < vertices.length; i++) {
        const [x, , z] = vertices[i],
          [u, , v] = vertices[(i + 1) % 4]
        assert.ok(contains(room.points, x, z))
        assert.ok(Math.abs(Math.hypot(x - u, z - v) - pitch) < 0.005)
        const [ox, oz] = room.floorOrigin || [0, 0]
        for (const coord of [x - ox, z - oz])
          assert.ok(Math.abs(coord - pitch * Math.round(coord / pitch)) < 0.003)
      }
    }
  }
})

test('The chemistry chart is mounted beside the whiteboard and includes both detached series', () => {
  const panels = model.panels.filter((p) => p.room === chemistry)
  const chart = panels.find((p) => p.key === 'chem-elements')
  const board = panels.find((p) => p.key.startsWith('board-'))
  assert.equal(board.a, chart.a)
  assert.ok(board.z - board.w / 2 > chart.z + chart.w / 2)
  assert.ok(Math.abs(board.x - chart.x) < 0.1)
  const labels = new Set()
  chart.paint(
    {
      scale() {},
      fillRect() {},
      strokeRect() {},
      beginPath() {},
      arc() {},
      fill() {},
      fillText(s) {
        if (typeof s === 'string' && /^[A-Z][a-z]?$/.test(s)) labels.add(s)
      },
    },
    640,
    320,
  )
  assert.equal(labels.size, 118)
  for (const element of ['H', 'La', 'Lu', 'Ac', 'Lr', 'Og']) assert.ok(labels.has(element))
})

// Sixteen hand-read landmarks on 988 px wide copies of the two
// photographs in VIEWPOINTS.md. A reprojection checks the framing.
// It cannot establish the physical dimensions or a room assignment.
test('The two lab cameras keep the fitted cabinet seams, chart and worktops in frame', () => {
  const eye = new PerspectiveCamera(46, 1, 0.08, 144)
  for (const s of indoorViews.filter((v) => ['life', 'elements'].includes(v.code))) {
    setViewpoint(eye, s)
    eye.updateMatrixWorld()
    const W = 988,
      H = (W / s.lens[0]) * s.lens[1]
    const geometry = [...model.pieces, ...model.panels].filter((p) => p.room === s.room)
    const positions =
      s.code === 'life'
        ? [
            ['tall-bay/right-top', -16.946 + 0.493, 2.568, -7.25 + 4.4985 - 0.095, 134, 232],
            ['rear-door/seam1', -16.946 + 0.51, 2.567, -7.25 + 3.295 - 0.095, 281, 235],
            ['rear-door/seam2', -16.946 + 0.51, 2.567, -7.25 + 2.093 - 0.095, 406, 235],
            ['back-counter', -16.946 + 3.901 + 0.601, 0.921, -7.25 + 4.405 - 0.095, 151, 475],
            ['near-counter-far', -16.946 + 7.215 - 0.6295, 0.921, -7.25 + 4.405 - 0.095, 151, 553],
            ['near-counter-front', -16.946 + 7.215 + 0.6295, 0.921, -7.25 + 4.405 - 0.095, 151, 689],
            ['first-return/end', -16.946 + 4.287 + 0.4, 2.623, -7.25 + 0.477 + 0.021 + 0.036, 840, 138],
            ['turret-cap', -16.946 + 7.215 + 0.075, 0.921 + 0.348, -7.25 + 2.656 - 0.095 - 0.206, 900, 403],
          ]
        : [
            ['back-corner', 1.222, 3.24, -1.226, 678, 73],
            ['whiteboard/right-top', 1.284, 2.687, -1.298 + 6.318 - 1.9835, 69, 150],
            ['chart/left-top', 1.278, 1.955 + 0.7685, -1.298 + 2.291 + 1.5495, 143, 149],
            ['chart/right-top', 1.278, 1.955 + 0.7685, -1.298 + 2.291 - 1.5495, 591, 149],
            ['chart/right-bottom', 1.278, 1.955 - 0.7685, -1.298 + 2.291 - 1.5495, 599, 373],
            ['first-cabinet/top', 1.15 + 0.123, 2.552, -1.298 + 0.514 + 0.005 + 0.036, 613, 173],
            ['cabinet/base', 1.15 + 0.123, 1.601, -1.298 + 0.514 + 0.005 + 0.036, 614, 309],
            ['keypad', 1.15 + 5.655 + 1.162, 0.926 + 0.205, -1.298 + 3.077 - 0.288, 924, 520],
          ]

    for (const [name, x, y, z, tx, ty] of positions) {
      const p = new Vector3(x, y, z).project(eye)
      const dx = Math.round(((1 + p.x) * W) / 2) - tx,
        dy = Math.round(((1 - p.y) * H) / 2) - ty
      assert.ok(Math.max(Math.abs(dx), Math.abs(dy)) <= 9, name + ' drifted by ' + dx + ', ' + dy + ' px')
      // Also require the model to cover the spot. A saved pose alone
      // cannot detect a cabinet that was moved after the camera fit.
      const distance = Math.min(
        ...geometry.map((q) => {
          const c = Math.cos(q.a || 0),
            t = Math.sin(q.a || 0)
          const u = (x - q.x) * c - (z - q.z) * t,
            v = (z - q.z) * c + (x - q.x) * t
          return Math.hypot(
            Math.max(0, Math.abs(u) - q.w / 2),
            Math.max(0, Math.abs(v) - (q.d || 0) / 2),
            Math.max(0, Math.abs(y - q.y) - q.h / 2),
          )
        }),
      )
      assert.ok(distance < 0.049, name + ' displaced by ' + distance + ' m')
    }
  }
})

test('The Life Sciences camera lines up with cabinetry, counters, lights, inlays and equipment', () => {
  const shot = indoorViews.find((s) => s.code === 'life')
  const camera = new PerspectiveCamera(46, 1, 0.08, 144)
  setViewpoint(camera, shot)
  camera.updateMatrixWorld()
  const points = []
  const [W, H] = shot.lens
  function mark(key, v, u, t) {
    const p = new Vector3(...v).project(camera)
    const dx = ((1 + p.x) * W) / 2 - (u * W) / 2048,
      dy = ((1 - p.y) * H) / 2 - (t * H) / 1462
    points.push({ key, err: Math.hypot(dx, dy) })
  }
  lifeMarks({
    model,
    room: floor.rooms.find((r) => r.id === biology),
    at: (key, { x, y, z }, u, v) => mark(key, [x, y, z], u, v),
  })
  points.sort((a, b) => a.err - b.err)
  const median = (points[26].err + points[27].err) / 2
  assert.equal(points.length, 54)
  assert.ok(median < 3.2, 'median projection error ' + median)
  for (const { key, err } of points) assert.ok(err < 9.2, key + ' missed by ' + err + ' px')
})
