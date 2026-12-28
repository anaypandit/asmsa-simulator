import assert from 'node:assert/strict'
import test from 'node:test'
import { Box3, Euler, Matrix4, Ray, Vector3 } from 'three'
import { seatedActor } from '../src/interior/visitors-pose.js'
import { tailor } from '../src/character-mesh.js'
import { cameraRay } from '../src/camera.js'
import { buildingById } from '../src/interior/catalog.js'
import { buildLevel } from '../src/interior/level.js'
import { contains } from '../src/interior/model.js'

const building = buildingById('academic-building')
const painting = 'a3-art',
  drawing = 'a3-drawing',
  work = 'a3-studio'
const rooms = [painting, drawing, work]
const { floor } = building.rooms.get(painting)
const { model, nav } = buildLevel(floor)

test('The studio entrances, work surfaces and at least one side of every art chair are accessible', () => {
  for (const id of rooms) {
    const start = nav.targets.get(id)
    assert.ok(nav.cameraLength({ ...start, y: 1.092 }, cameraRay(start.yaw, start.pitch), 3.1) > 1.5)
    assert.ok(nav.route(start, nav.targets.get('a3-reading-4')).length, id)
    for (const seat of model.seats.filter((s) => s.room === id)) {
      assert.ok(['chair', 'board', 'easel'].includes(seat.style))
      if (seat.style !== 'chair') {
        assert.ok(seat.board && nav.open(seat.x, seat.z), id + ' standing station')
        continue
      }
      assert.ok(
        [-1, 1].some((side) => {
          const x = seat.x + side * 0.625 * Math.cos(seat.a),
            z = seat.z - side * 0.625 * Math.sin(seat.a)
          return nav.open(x, z, 0.26) && nav.closest({ x, z }, 0.19)
        }),
        id,
      )
    }
  }
  for (const o of model.openings) {
    if (!rooms.includes(o.from) && !rooms.includes(o.to)) continue
    const dx = 0.563 * Math.sin(o.a),
      dz = 0.563 * Math.cos(o.a)
    const a = { x: o.x + dx, z: o.z + dz },
      b = { x: o.x - dx, z: o.z - dz }
    assert.ok(nav.canWalk(a, b, 0.312) && nav.canWalk(b, a, 0.312), o.from + ' to ' + o.to)
  }
  // Sink, cart lane, flat files, easel aisles, standing board and both racks.
  for (const [x, z] of [
    [13.163, 0.038],
    [9.987, 2.262],
    [11.373, 5.741],
    [20.74, -5.98],
    [18.401, -9.794],
    [17.867, -6.717],
    [23.778, -6.799],
  ]) {
    assert.ok(nav.open(x, z, 0.3), String([x, z]))
    const route = nav.route(nav.targets.get(work), { x, z })
    assert.ok(route.length && nav.canWalk(route.at(-1), { x, z }), String([x, z]))
  }
})

test('The continuous vinyl floor, accent squares and recessed troffers stay on the studio grids', () => {
  const pitch = 2.438 / 8
  const aligned = (t) => Math.abs(t - pitch * Math.round(t / pitch)) < 0.003
  for (const id of rooms) {
    const { room } = building.rooms.get(id)
    assert.equal(room.floor, building.rooms.get(work).room.floor)
    const tiles = model.polygons.filter(
      (p) => p.room === id && p.mat.startsWith('vct ') && p.mat !== room.floor,
    )
    assert.equal(new Set(tiles.map((p) => p.mat)).size, 3)
    for (const { vertices } of tiles) {
      for (const [x, y, z] of vertices) {
        assert.ok(contains(room.points, x, z))
        assert.ok(aligned(x) && aligned(z) && y > 0 && y < 0.005)
      }
    }
    const lights = model.pieces.filter(
      (p) => p.room === id && p.mat === 'glow #fffced' && p.y > room.height - 0.05,
    )
    assert.ok(lights.length > 4)
    for (const p of lights) {
      assert.ok(aligned(p.x) && aligned(p.z))
      for (const i of [-1, 1])
        for (const j of [-1, 1]) assert.ok(contains(room.points, p.x + (i * p.w) / 2, p.z + (j * p.d) / 2))
    }
  }
})

test('The studio wash counter is open beneath both rims and has a shared swivel faucet and trap', () => {
  const fixture = (kind) => model.pieces.filter((p) => p.room === painting && p.kind === kind)
  const bowls = fixture('basin')
  assert.equal(bowls.length, 2)
  assert.equal(fixture('spout').length, 1)
  assert.equal(fixture('trap').length, 1)
  const [spout] = fixture('spout')
  assert.ok(spout.z < bowls[0].z && Math.abs(spout.x - (bowls[0].x + bowls[1].x) / 2) < 0.125)
  for (const b of bowls) {
    const rim = b.y + b.h / 2 - 0.026
    assert.ok(
      !fixture('box').some(
        (p) =>
          Math.abs(p.y - rim) < p.h / 2 && Math.abs(p.x - b.x) < p.w / 2 && Math.abs(p.z - b.z) < p.d / 2,
      ),
    )
  }
})

test('The reflector points at the still life, visible from each chair around the tilted boards', () => {
  const seats = model.seats.filter((p) => p.room === drawing && p.style === 'chair')
  assert.equal(seats.length, 6)
  const pieces = model.pieces.filter((p) => p.room === drawing && !p.shell)
  const boards = model.panels.filter(
    (p) => p.room === drawing && p.key.startsWith('drawing-') && p.pitch < 0,
  )
  assert.equal(boards.filter((p) => p.pitch > -0.3).length, seats.length)
  assert.ok(boards.some((p) => p.pitch < -1.3 && p.pitch > -1.48))
  const rotation = (p) => new Euler(p.pitch, p.a, p.roll, 'YXZ')
  const dish = pieces.find((p) => p.kind === 'bowl' && p.w > 0.4)
  const lamp = new Ray(new Vector3().copy(dish), new Vector3(0, 1, 0).applyEuler(rotation(dish)))
  assert.ok(lamp.distanceToPoint(new Vector3(20.693, 1.019, -10.548)) < 0.05)
  // Retain the actual tilt, height and heading of each solid. A ray
  // against a full rectangular easel footprint would hide the subject.
  const solids = pieces
    .filter((p) => p.y + p.h / 2 > 0.85)
    .map((p) => ({
      local: new Matrix4().makeRotationFromEuler(rotation(p)).setPosition(p.x, p.y, p.z).invert(),
      box: new Box3().setFromCenterAndSize(new Vector3(), new Vector3(p.w, p.h, p.d)),
    }))
  const targets = [
    new Vector3(20.447, 1.02, -10.587), // vase
    new Vector3(20.876, 1, -10.632), // cube
    new Vector3(21.059, 0.875, -10.355), // fruit
  ]
  for (const s of [...seats, { ...nav.targets.get(drawing), y: 0.829 }]) {
    const eye = new Vector3(s.x, s.y + 0.779, s.z)
    for (const point of targets) {
      const d = eye.distanceTo(point)
      const ray = new Ray(eye, point.clone().sub(eye).normalize())
      for (const { local, box } of solids) {
        const sight = ray.clone().applyMatrix4(local)
        const hit = sight.intersectBox(box, new Vector3())
        assert.ok(!hit || hit.distanceTo(sight.origin) >= d - 0.25, 'blocked at ' + s.x + ', ' + s.z)
      }
    }
  }
})

test('Brush and pencil tips lift from their own tilted sheet and meet a hand at every height', () => {
  const order = [
    [1, 4, 5, 0, 3],
    [0, 4, 1, 5, 3],
  ]
  for (const [k, id] of [painting, drawing].entries()) {
    const stations = model.seats.filter((s) => s.room === id && s.board)
    for (const [i, j] of order[k].entries()) {
      const seat = stations[j],
        panel = seat.board
      assert.ok(
        model.panels.some(
          (p) =>
            p.x === panel.x &&
            p.y === panel.y &&
            p.z === panel.z &&
            p.a === panel.a &&
            p.pitch === panel.pitch,
        ),
      )
      const artist = seatedActor(tailor(true), 2 * i + k, 1)
      const { rig, art, pinch, writing } = artist
      const wrist = rig.sides[writing > 0 ? 1 : 0].wrist
      const tip = new Vector3(),
        hand = new Vector3()
      const origin = new Vector3().copy(panel)
      const turn = new Euler(panel.pitch, panel.a, 0, 'YXZ')
      const local = new Matrix4().makeRotationFromEuler(turn).transpose()
      const grip = seat.style === 'board' ? 0.063 : k ? 0.082 : 0.125
      let near = 1,
        far = 0
      for (let n = 0; n < 113; n++) {
        artist.pose({ seat, activity: k ? 'sketch' : 'canvas', floor: 0 }, n * 0.109)
        rig.origin.updateMatrixWorld(true)
        art.getWorldPosition(tip).sub(origin).applyMatrix4(local)
        assert.ok(Math.abs(tip.x) < 0.16 && Math.abs(tip.y) < 0.14)
        near = Math.min(near, tip.z)
        far = Math.max(far, tip.z)
        art.localToWorld(tip.set(0, grip, 0))
        assert.ok(pinch.getWorldPosition(hand).distanceTo(tip) < 1e-6)
        pinch.localToWorld(tip.set(writing * 0.048, 0.002, -0.111))
        assert.ok(wrist.getWorldPosition(hand).distanceTo(tip) < 1e-5)
        if (seat.style === 'board') {
          for (const { elbow } of rig.sides) {
            elbow.getWorldPosition(tip).sub(origin).applyMatrix4(local)
            assert.ok(tip.z > 0.039 || tip.y < -0.26, 'Elbow must clear the tilted pad')
          }
        }
      }
      assert.ok(near >= 0 && near < 0.001 && far > 0.024)
    }
  }
})
