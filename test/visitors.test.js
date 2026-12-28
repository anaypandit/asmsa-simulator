import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Quaternion, Scene, Vector3 } from 'three'
import { buildingById } from '../src/interior/catalog.js'
import { buildLevel } from '../src/interior/level.js'
import { setViewpoint } from '../src/viewpoints.js'
import { indoorViews, photoPlace } from '../src/interior/viewpoints.js'
import { visitors } from '../src/interior/visitors.js'

function enter(id, level, setup) {
  const building = buildingById(id)
  const floor = building.floors.find((f) => f.id === level)
  return { building, floor, ...buildLevel(floor, setup), p: { x: -999, z: 999 }, eyeMode: true }
}

// Outside the floor plan the portal traversal includes every room. This
// lets us inspect the whole batch, including people behind closed doors.
function overview() {
  const eye = new PerspectiveCamera(66, 1.6, 0.038, 184)
  eye.position.set(-999, 1.6, 999)
  return eye
}

// Walk only the active indices. Hidden skeletons can still have transforms
// from the previous floor, including other rooms at the same coordinates.
function occupants(mesh, place) {
  const { geometry, skeleton } = mesh
  const { position, skinIndex } = geometry.attributes
  const roots = skeleton.bones.map((b) => {
    while (b.parent !== mesh) b = b.parent
    return b
  })
  const seats = new Map(),
    feet = new Set(),
    v = new Vector3()
  mesh.updateMatrixWorld(true)
  for (const i of new Set(geometry.index.array.subarray(0, geometry.drawRange.count))) {
    const joint = skinIndex.getX(i),
      root = roots[joint]
    if (!seats.has(root)) {
      const { x, z } = root.position
      const seat = [
        place.model.conductor,
        ...(place.model.service || []),
        ...place.model.seats,
        ...place.model.beyond.flatMap((b) => b.seats),
      ].find((s) => s?.x === x && s.z === z)
      assert.ok(seat && seat.y < 0.51, 'Each visitor must use a modeled seat, counter or platform')
      assert.equal(root.rotation.y, seat.a)
      seats.set(root, seat)
    }
    if (position.getY(i) < 0.001 && skeleton.bones[joint].name === 'Heel') {
      const seat = seats.get(root)
      const layer = place.model.beyond.find((b) => b.seats.includes(seat))
      const floor = layer ? layer.offset : (seat.floor ?? place.nav.upright(seat.x, seat.z))
      mesh.getVertexPosition(i, v)
      assert.ok(Math.abs(v.y - floor) < 0.0001, 'Both soles should be flat on the floor')
      feet.add(joint)
    }
  }
  assert.equal(feet.size, 2 * seats.size)
  assert.equal(new Set(seats.values()).size, seats.size)
  return seats
}

test('Visitor batches follow the active floor and use separate seats and work positions', () => {
  const eye = overview()
  for (const compact of [true, false]) {
    const people = visitors(compact)
    let mesh
    for (const [id, floor, rooms] of [
      ['student-center', 'residence-1', ['cafe', 's1hub']],
      ['student-center', 'residence-2', ['reading', 's2hub', 'n2hub']],
      ['cic', 'community', ['oaklawn', 'rehearsal']],
      ['auditorium', 'chapel', ['nave']],
      ['selig-hall', 'common', ['union']],
      ['academic-building', 'academic-1', ['a1-ceramics-0']],
    ]) {
      const scene = new Scene(),
        place = enter(id, floor)
      people.update(scene, place, eye, 1, true)
      mesh ??= scene.children[0]
      assert.ok(mesh.isSkinnedMesh && mesh.visible)
      assert.equal(scene.children.length, floor === 'residence-1' ? 2 : 1)
      assert.equal(mesh.parent, scene)
      assert.ok(mesh.geometry.index.count / 3 < (compact ? 18000 : 36000))
      const seats = occupants(mesh, place)
      assert.ok(seats.size <= (compact ? 6 : 12))
      assert.deepEqual(new Set([...seats.values()].map((s) => s.room)), new Set(rooms))
      if (scene.children[1]) {
        const extras = occupants(scene.children[1], place)
        assert.ok(extras.size <= (compact ? 6 : 12))
        for (const seat of extras.values()) assert.ok(['cafe', 'n1rear', 'atrium'].includes(seat.room))
        assert.equal(new Set([...seats.values(), ...extras.values()]).size, seats.size + extras.size)
      }
    }
    people.dispose()
    assert.equal(mesh.parent, null)
  }
})

test('Visitors are optional, animated in place and yield to the player and camera', () => {
  const people = visitors(false),
    scene = new Scene(),
    eye = overview()
  const place = enter('student-center', 'residence-1')
  people.update(scene, place, eye, 1, false)
  assert.equal(scene.children.length, 0)
  people.update(scene, place, eye, 1, true)
  const [mesh] = scene.children
  const [root, seat] = occupants(mesh, place).entries().next().value
  const head = root.getObjectByName('Head'),
    first = head.quaternion.clone()
  people.update(scene, place, eye, 2, true)
  assert.ok(first.angleTo(head.quaternion) > 0.001)
  assert.equal(occupants(mesh, place).get(root), seat)
  eye.position.set(seat.x, 1.6, seat.z)
  people.update(scene, place, eye, 3, true)
  assert.ok(!occupants(mesh, place).has(root))
  place.eyeMode = false
  place.p = { x: seat.x, z: seat.z - 1 }
  eye.position.z += 1
  people.update(scene, place, eye, 4, true)
  assert.ok(!occupants(mesh, place).has(root))
  people.update(scene, place, overview(), 5, false)
  assert.equal(mesh.visible, false)
  assert.equal(mesh.geometry.drawRange.count, 0)
  for (const [building, level] of [
    ['selig-hall', 'selig-1'],
    ['woodshop', 'woodshop-floor'],
    ['hospital-steps', 'main-history-1'],
  ]) {
    people.update(scene, enter(building, level), overview(), 6, true)
    assert.equal(mesh.visible, false)
  }
  people.dispose()
})

test('Looking down from the auditorium gallery preserves the audience and its floor height', () => {
  for (const compact of [true, false]) {
    const people = visitors(compact)
    const scene = new Scene()
    const eye = overview()
    for (const setup of [undefined, 'luncheon']) {
      const nave = enter('auditorium', 'chapel', setup)
      const gallery = enter('auditorium', 'chapel-balcony', setup)
      const at = (place) => {
        eye.position.set(0.121, 1.618 + gallery.floor.base - place.floor.base, -5.397)
        eye.lookAt(0, 1.4 + nave.floor.base - place.floor.base, 11)
        people.update(scene, place, eye, 0, true)
        const batches = setup === 'luncheon' ? 2 : 1
        assert.equal(scene.children.length, batches)
        const seats = scene.children.flatMap((mesh) => [...occupants(mesh, place)])
        assert.equal(seats.length, batches * (compact ? 6 : 12))
        assert.equal(new Set(seats.map(([, s]) => s)).size, seats.length)
        if (setup === 'luncheon') {
          const tables = new Set(
            seats.map(([, s]) => Math.round(s.x / 3.17) + 10 * Math.round((s.z - 0.479) / 3.09)),
          )
          assert.equal(tables.size, 9)
        }
        return seats.map(([root, s]) => [root.id, s.x, s.z])
      }
      assert.deepEqual(at(nave), at(gallery))
    }
    people.dispose()
  }
})
test('Reading bay and central gallery share café seats without duplicating actors', () => {
  const people = visitors(false)
  const scene = new Scene()
  for (const id of ['residence-2', 'residence-3']) {
    const a = enter('student-center', id)
    const eye = overview()
    const r = a.floor.rooms.find((r) => r.stair && r.stack === 'library')
    eye.position.set(r.x, 1.608, r.z)
    eye.lookAt(-33, -3, 0)
    people.update(scene, a, eye, 0, true)
    assert.equal(scene.children.length, 2)
    const occupied = scene.children.flatMap((mesh) => [...occupants(mesh, a).values()])
    assert.equal(new Set(occupied).size, occupied.length)
    assert.ok(occupied.some((s) => s.room === 'cafe'))
    assert.ok(occupied.every((s) => s.room !== 'n1rear'))
    assert.ok(occupied.length <= 24)
  }
  people.dispose()
})

test('Players take their instruments only in the rehearsal studio, including after switching rooms', () => {
  const place = enter('cic', 'community')
  const scene = new Scene()
  for (const compact of [false, true]) {
    const people = visitors(compact)
    const eye = new PerspectiveCamera(58, 1, 0.038, 184)
    const visit = (room) => {
      const a = place.nav.targets.get(room)
      eye.position.set(a.x, 1.55, a.z)
      eye.rotation.set(0, Math.PI + a.yaw, 0, 'YXZ')
      eye.updateMatrixWorld()
      people.update(scene, { ...place, p: a }, eye, 2.81, true)
      scene.updateMatrixWorld()
      const mesh = scene.children[0]
      const seats = occupants(mesh, place)
      assert.deepEqual(new Set([...seats.values()].map((s) => s.room)), new Set([room]))
      const g = mesh.geometry
      const instruments = new Set()
      for (const i of g.index.array.subarray(0, g.drawRange.count)) {
        const bone = mesh.skeleton.bones[g.attributes.skinIndex.getX(i)]
        if (bone.name === 'Origin') instruments.add(bone)
      }
      return instruments.size
    }
    const n = visit('rehearsal')
    assert.ok(n > 0)
    assert.equal(visit('oaklawn'), 0)
    assert.equal(visit('rehearsal'), n)
    people.dispose()
  }
})

test('The rehearsal has one conductor and two disjoint sets of players that leave with the layout', () => {
  const active = enter('cic', 'community', 'ensemble'),
    normal = enter('cic', 'community')
  const { conductor } = active.model
  for (const compact of [true, false]) {
    const people = visitors(compact),
      scene = new Scene(),
      eye = overview()
    people.update(scene, normal, eye, 0, true)
    assert.equal(scene.children.length, 1)
    people.update(scene, active, eye, 0, true)
    scene.updateMatrixWorld(true)
    assert.equal(scene.children.length, 2)
    const [first, other] = scene.children
    const all = scene.children.flatMap((mesh) => [...occupants(mesh, active).values()])
    assert.equal(all.length, compact ? 12 : 24)
    assert.ok(all.every((p) => p.room === 'oaklawn-music'))
    assert.equal(new Set(all).size, all.length)
    assert.ok(all.includes(conductor))
    // The tip of the baton is attached to the knuckles. Sample its arc
    // through a downbeat and check both feet still touch the platform.
    const g = first.geometry
    const tip = g.index.array
      .subarray(0, g.drawRange.count)
      .find(
        (i) =>
          g.attributes.position.getX(i) < -0.47 &&
          first.skeleton.bones[g.attributes.skinIndex.getX(i)].name === 'Knuckles',
      )
    assert.ok(Number.isInteger(tip))
    const v = new Vector3()
    let low = Infinity,
      high = -Infinity
    for (const t of [0, 0.236, 0.398, 0.465, 0.739, 1.38, 2.06, 3.5]) {
      people.update(scene, active, eye, t, true)
      scene.updateMatrixWorld(true)
      occupants(first, active)
      first.getVertexPosition(tip, v)
      low = Math.min(v.y, low)
      high = Math.max(v.y, high)
    }
    assert.ok(low > conductor.y + 1.02 && high - low > 0.56)
    people.update(scene, normal, eye, 4, true)
    assert.equal(other.visible, false)
    assert.ok(!first.geometry.index.array.subarray(0, g.drawRange.count).includes(tip))
    occupants(first, normal)
    people.update(scene, active, eye, 5, false)
    assert.ok(scene.children.every((p) => !p.visible))
    people.dispose()
    assert.equal(scene.children.length, 0)
  }
})

test('Service props follow the hands and disappear with their visitors', () => {
  for (const compact of [true, false]) {
    const people = visitors(compact),
      scene = new Scene(),
      place = enter('student-center', 'residence-1'),
      eye = overview()
    people.update(scene, place, eye, 0, true)
    const mesh = scene.getObjectByName('Additional visitors')
    const workers = [...occupants(mesh, place)].filter(([, p]) => p.activity)
    assert.deepEqual(workers.map(([, p]) => p.activity).sort(), ['drink', 'serve', 'till'])
    const hands = workers.map(([root]) =>
      root.getObjectsByProperty('name', 'Knuckles').map((b) => [b, b.getWorldPosition(new Vector3())]),
    )
    const moved = hands.map(() => 0)
    const v = new Vector3()
    for (let i = 1; i <= 12; i++) {
      people.update(scene, place, eye, i / 3, true)
      mesh.updateMatrixWorld(true)
      hands.forEach((pair, k) => {
        for (const [b, from] of pair) moved[k] = Math.max(moved[k], b.getWorldPosition(v).distanceTo(from))
      })
    }
    for (const distance of moved) assert.ok(distance > 0.003 && distance < 0.65, 'Reach ' + distance)
    const initial = mesh.geometry.drawRange.count
    for (const [root, position] of workers) {
      eye.position.set(position.x, 1.54, position.z)
      people.update(scene, place, eye, 4, true)
      assert.ok(!occupants(mesh, place).has(root))
      assert.ok(mesh.geometry.drawRange.count < initial)
    }
    people.update(scene, place, overview(), 4, false)
    assert.equal(mesh.geometry.drawRange.count, 0)
    people.dispose()
  }
})

test('The studio shares a batch with the rest of campus without carrying tools between buildings', () => {
  const eye = overview()
  const studio = enter('academic-building', 'academic-1')
  const classroom = enter('academic-building', 'academic-3')
  for (const compact of [false, true]) {
    const scene = new Scene()
    const people = visitors(compact)
    const inspect = (place) => {
      people.update(scene, place, eye, 1.874, true)
      const mesh = scene.children[0]
      const g = mesh.geometry
      const bones = new Set()
      for (const v of g.index.array.subarray(0, g.drawRange.count)) {
        const b = mesh.skeleton.bones[g.attributes.skinIndex.getX(v)]
        if (b.name === 'Wheel' || b.name === 'Glaze brush') bones.add(b)
      }
      return [...bones].map((b) => b.name)
    }
    const n = compact ? 3 : 4
    assert.equal(inspect(studio).filter((v) => v === 'Glaze brush').length, n)
    assert.equal(inspect(studio).filter((v) => v === 'Wheel').length, 1)
    assert.equal(inspect(classroom).length, 0)
    assert.equal(inspect(studio).length, n + 1)
    people.update(scene, studio, eye, 1.874, false)
    assert.ok(!scene.children[0].visible)
    people.dispose()
  }
})

test('The hall camera sees the lounge through the open boundary and reuses the café actors', () => {
  const shot = indoorViews.find((v) => v.code === 'lounge'),
    place = photoPlace(shot)
  const eye = overview()
  setViewpoint(eye, shot)
  eye.updateMatrixWorld(true)
  for (const compact of [true, false]) {
    const scene = new Scene(),
      people = visitors(compact)
    people.update(scene, place, eye, 2, true)
    const mesh = scene.children[0]
    const seats = occupants(mesh, place)
    assert.equal(seats.size, compact ? 4 : 5)
    assert.equal([...seats.values()].filter((q) => q.style === 'chair').length, 2)
    assert.ok([...seats.values()].every((q) => q.room === 'n1lounge'))
    const side = [...seats].find(([, q]) => Math.abs(q.watch) > 0.6)
    assert.ok(side)
    const look = new Vector3(0, 0, 1).applyQuaternion(
      side[0].getObjectByName('Head').getWorldQuaternion(new Quaternion()),
    )
    assert.ok(look.x > 0.45, 'The side seat faces the screen')
    people.update(scene, place, eye, 3, false)
    assert.equal(mesh.geometry.drawRange.count, 0)
    people.dispose()
  }
})

test('The same two seated readers appear from both sides of the café glazing', () => {
  for (const compact of [false, true]) {
    const people = visitors(compact),
      scene = new Scene()
    const read = (code) => {
      const shot = indoorViews.find((p) => p.code === code)
      const place = photoPlace(shot),
        eye = overview()
      setViewpoint(eye, shot)
      eye.updateMatrixWorld(true)
      people.update(scene, place, eye, 1, true)
      const seats = [...occupants(scene.children[0], place).values()]
      return seats
        .filter((p) => p.room === 'reading' && p.style === 'office')
        .map((p) => [p.x, p.z])
        .sort((a, b) => a[1] - b[1])
    }
    const lower = read('cafe')
    assert.equal(lower.length, 2)
    assert.deepEqual(read('library'), lower)
    assert.deepEqual(read('cafe'), lower)
    people.dispose()
  }
})
test('Library readers clear the planks as they reach for books and yield to the player', () => {
  const shot = indoorViews.find((p) => p.code === 'library'),
    place = photoPlace(shot),
    eye = overview()
  setViewpoint(eye, shot)
  eye.updateMatrixWorld(true)
  for (const compact of [false, true]) {
    const people = visitors(compact),
      scene = new Scene(),
      v = new Vector3()
    let reader
    for (const t of [0, 2, 4, 9, 17]) {
      people.update(scene, place, eye, t, true)
      const mesh = scene.children[0],
        { geometry: g, skeleton } = mesh
      const seats = occupants(mesh, place)
      const roots = skeleton.bones.map((b) => {
        while (b.parent !== mesh) b = b.parent
        return b
      })
      const reaching = new Set()
      for (const i of new Set(g.index.array.subarray(0, g.drawRange.count))) {
        const k = g.attributes.skinIndex.getX(i)
        const seat = seats.get(roots[k])
        if (seat?.room !== 'reading' || seat.y !== 0) continue
        mesh.getVertexPosition(i, v)
        const d = (v.x - seat.x) * Math.sin(seat.a) + (v.z - seat.z) * Math.cos(seat.a)
        if (d <= 0.4) continue
        const openBook = seat.style === 'stack'
        if (v.y < 1.301) {
          // The front of the books sits behind the timber lip. Allow the
          // hand of the browsing reader to touch those spines.
          const limit = openBook ? (v.y > 1.257 ? 0.459 : 0.509) : 0.454
          assert.ok(d <= limit, 'Arms and sleeves stay clear of the shelves')
        }
        if (skeleton.bones[k].name !== 'Knuckles' || d < 0.445) continue
        if (openBook) {
          reader = seat
          assert.ok(v.y > 1.319 && v.y < 1.39)
          if (d > 0.515) reaching.add(seat)
        } else if (v.y > 1 && v.y < 1.04) reaching.add(seat)
      }
      assert.equal(reaching.size, compact ? 2 : 3)
    }
    people.update(scene, { ...place, p: reader }, eye, 18, true)
    assert.ok(![...occupants(scene.children[0], place).values()].includes(reader))
    people.dispose()
  }
})

test('The lounge pair sit below the landing and face each other with clear space for their feet', () => {
  const shot = indoorViews.find((v) => v.code === 'lobby')
  const place = photoPlace(shot),
    eye = overview()
  setViewpoint(eye, shot)
  eye.updateMatrixWorld(true)
  for (const compact of [true, false]) {
    const scene = new Scene(),
      people = visitors(compact),
      v = new Vector3()
    for (const t of [0, 1.8, 3.1, 7.8, 14]) {
      people.update(scene, place, eye, t, true)
      const mesh = scene.getObjectByName('Additional visitors')
      const { geometry: g, skeleton } = mesh
      const seats = occupants(mesh, place)
      const pair = [...seats.values()].filter((s) => s.room === 'atrium')
      assert.equal(pair.length, 2)
      const inside = pair.find((s) => s.floor === 0)
      assert.ok(place.nav.upright(inside.x, inside.z) > 1.99)
      const roots = skeleton.bones.map((b) => {
        while (b.parent !== mesh) b = b.parent
        return b
      })
      let left = Infinity,
        right = -Infinity
      for (const i of new Set(g.index.array.subarray(0, g.drawRange.count))) {
        const k = g.attributes.skinIndex.getX(i)
        const seat = seats.get(roots[k])
        if (seat?.room !== 'atrium') continue
        mesh.getVertexPosition(i, v)
        assert.ok(v.y > -0.001 && v.y < 1.76 && v.x < -14.588)
        if (v.y > 0.21) continue
        if (seat === inside) left = Math.min(left, v.z)
        else right = Math.max(right, v.z)
      }
      assert.ok(isFinite(left - right) && left - right > 0.045, 'Space between shoes ' + (left - right))
    }
    people.update(scene, place, eye, 15, false)
    assert.ok(!scene.getObjectByName('Additional visitors').visible)
    people.dispose()
  }
})

test('A laptop and an open book stay with the side sofa readers, including on compact screens', () => {
  const shot = indoorViews.find((p) => p.code === 'union'),
    place = photoPlace(shot),
    eye = overview()
  setViewpoint(eye, shot)
  eye.updateMatrixWorld(true)
  const seats = place.model.seats.filter((s) => s.room === 'union')
  for (const compact of [true, false]) {
    const scene = new Scene(),
      people = visitors(compact),
      v = new Vector3()
    for (const time of [0.24, 0.61, 1.5, 7.11]) {
      people.update(scene, place, eye, time, true)
      const mesh = scene.children[0],
        { geometry: g, skeleton } = mesh
      const visible = occupants(mesh, place)
      assert.equal(visible.size, compact ? 4 : 5)
      const bindings = skeleton.bones.map((b) => {
        while (b.parent !== mesh) b = b.parent
        return visible.get(b)
      })
      const work = new Set()
      let gap = [1, 1]
      for (const i of new Set(g.index.array.subarray(0, g.drawRange.count))) {
        const k = g.attributes.skinIndex.getX(i),
          seat = bindings[k],
          bone = skeleton.bones[k].name
        if (bone === 'Origin') work.add(seat)
        if (bone !== 'Knuckles') continue
        mesh.getVertexPosition(i, v)
        if (seat === seats[2]) {
          // The keyboard tilts down toward the knees. At least one
          // fingertip on each hand should stay near the keycaps.
          const side = Number(v.x > seat.x)
          const keyGap = v.y - 0.623 + 0.152 * ((v.z - seat.z) / 0.934 - 0.276)
          gap[side] = Math.min(gap[side], keyGap)
        } else if (seat === seats[4]) {
          assert.ok(Math.abs(v.x - seat.x) > 0.142, 'Hands should hold the two outside edges')
        }
      }
      assert.ok(gap.every((h) => h >= -0.003 && h < 0.024))
      assert.deepEqual(work, new Set([seats[2], seats[4]]))
    }
    // When a reader yields to the camera, their equipment must go too.
    for (const seat of [seats[2], seats[4]]) {
      const p = { x: seat.x, z: seat.z + 0.602 }
      assert.ok(place.nav.open(p.x, p.z, 0.258))
      people.update(scene, { ...place, p }, eye, 8, true)
      const visible = occupants(scene.children[0], place)
      assert.ok(![...visible.values()].includes(seat))
    }
    people.update(scene, place, eye, 9, false)
    assert.equal(scene.children[0].geometry.drawRange.count, 0)
    people.dispose()
  }
})

test('The study group keeps phones, hands and shoes clear of hard surfaces', () => {
  const place = enter('academic-building', 'academic-3')
  const seats = place.model.seats.filter((q) => q.room === 'lift3')
  const bases = place.model.pieces.filter(
    (q) => q.room === 'lift3' && !q.shell && q.h > 0.18 && q.y < 0.25 && q.w > 0.7,
  )
  assert.equal(bases.length, 3)
  for (const compact of [true, false]) {
    const crowd = visitors(compact)
    const scene = new Scene(),
      eye = overview()
    const frame = (t) => {
      crowd.update(scene, place, eye, t, true)
      scene.updateMatrixWorld(true)
    }
    frame(0)
    const mesh = scene.getObjectByName('Seated visitors')
    const active = occupants(mesh, place)
    const {
      geometry: g,
      skeleton: { bones },
    } = mesh
    const seat = bones.map((j) => {
      while (j.parent !== mesh) j = j.parent
      return active.get(j)
    })
    const indices = [...new Set(g.index.array.subarray(0, g.drawRange.count))]
    const bone = (i) => g.attributes.skinIndex.getX(i)
    const atPhone = (i) => seat[bone(i)] === seats[0]
    const point = (i) => mesh.getVertexPosition(i, new Vector3())
    // Measure the actual skinned vertices against the first eight
    // corners of the case. No dependence on the artist's wrist angles.
    const corners = indices
      .filter((i) => atPhone(i) && bones[bone(i)].name === 'Origin')
      .sort((a, b) => a - b)
      .slice(0, 8)
      .map(point)
    assert.equal(corners.length, 8)
    const center = corners.reduce((c, v) => c.add(v), new Vector3()).multiplyScalar(1 / 8)
    const axes = [
      corners[1].clone().sub(corners[0]),
      corners[2].clone().sub(corners[1]),
      corners[4].clone().sub(corners[0]),
    ]
    const radii = axes.map((v) => v.length() / 2)
    axes.forEach((a) => a.normalize())
    const distance = (i) => {
      const v = point(i).sub(center)
      return Math.max(...axes.map((a, j) => Math.abs(a.dot(v)) - radii[j]))
    }
    for (const i of indices) {
      if (!seats.includes(seat[bone(i)])) continue
      const { x, y, z } = point(i)
      if (y > 0.31) continue
      for (const q of bases) {
        const dx = x - q.x,
          dz = z - q.z
        const u = dx * Math.cos(q.a) - dz * Math.sin(q.a),
          v = dx * Math.sin(q.a) + dz * Math.cos(q.a)
        assert.ok(Math.abs(u) > q.w / 2 || Math.abs(v) > q.d / 2, 'Keep shoes outside the plinth')
      }
    }
    for (const sign of [-1, 1]) {
      const joint = (name) =>
        bones.find((b, i) => seat[i] === seats[0] && b.name === name && Math.sign(b.station.x) === sign)
      const arm = ['Elbow', 'Wrist', 'Knuckles'].map(joint)
      const grips = arm.slice(1).map((b) => indices.filter((i) => bones[bone(i)] === b))
      for (let t = 0; t < 12; t += 0.217) {
        frame(t)
        const [elbow, wrist, fingers] = arm.map((b) => b.getWorldPosition(new Vector3()))
        assert.ok(wrist.clone().sub(elbow).angleTo(fingers.sub(wrist)) < 0.59)
        for (const ids of grips) {
          const gap = Math.min(...ids.map(distance))
          assert.ok(gap > -0.001 && gap < 0.0018, 'Each hand should cradle the case, gap ' + gap)
        }
      }
    }
    crowd.update(scene, place, eye, 0, false)
    assert.equal(mesh.geometry.drawRange.count, 0)
    crowd.dispose()
  }
})
