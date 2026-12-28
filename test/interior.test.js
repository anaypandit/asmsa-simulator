import test from 'node:test'
import assert from 'node:assert/strict'
import { datum } from '../src/elevation.js'
import { atWestDoor } from '../src/selig-stair.js'
import { blocked, home, sites, footing } from '../src/campus.js'
import { interiorLink, readLink } from '../src/links.js'
import { navigatorTo } from '../src/route.js'
import { directory, buildingById, buildingAt } from '../src/interior/catalog.js'
import { frame, roomAt } from '../src/interior/model.js'
import { buildLevel } from '../src/interior/level.js'
import { doorLayouts, restingPanels } from '../src/interior/doors.js'
import { sightLines } from '../src/interior/sight.js'
import {
  entrances,
  threshold,
  nearby,
  insideThreshold,
  crossingPoint,
  walkingDoor,
} from '../src/interior/portals.js'
import { stepInside, visit, canWalkTo, walkToRoom, stopInside } from '../src/interior/visit.js'

test('Building directory keeps the dated, historical and proposed spaces distinct', () => {
  assert.equal(new Set(directory.map((b) => b.id)).size, directory.length)
  for (const site of sites) {
    if (site.id === 8) assert.equal(buildingAt(site.id), undefined)
    else assert.ok(buildingAt(site.id), site.name)
  }
  for (const b of directory) {
    assert.match(b.source, /^https:\/\//)
    assert.ok(b.evidence && b.summary && b.rooms.has(b.entry))
    for (const id of b.highlights) assert.ok(b.rooms.has(id), id)
    if (b.site != null) assert.equal(b.group === 'history', sites[b.site].legacy)
    if (b.group === 'project') assert.equal(b.site, null)
    assert.equal(new Set(b.floors.map((f) => f.id)).size, b.floors.length)
    assert.equal(
      b.rooms.size,
      b.floors.reduce((n, f) => n + f.rooms.length, 0),
    )
  }
  assert.deepEqual(
    buildingById('student-center').floors.map((f) => f.label),
    ['B2', 'B1', '1', '2', '3'],
  )
  const academic = buildingById('academic-building').floors
  assert.deepEqual(
    academic.map((f) => f.label),
    ['B', '1', '2', '3', '4', '5'],
  )
  assert.deepEqual(
    academic.map((f) => f.rooms.filter((r) => r.stair).length),
    [1, 2, 2, 2, 2, 2],
  )
  assert.deepEqual(
    academic.map((f) => Math.round((f.base - academic[1].base) * 10000)),
    [-42672, 0, 45720, 86360, 127000, 167640],
  )
  assert.equal(buildingById('cic').floors.length, 2)
  assert.equal(buildingById('wellness').group, 'project')
  assert.equal(buildingById('greenhouse').group, 'survey')
  assert.equal(buildingById('woodshop').group, 'project')
  for (const id of ['hospital-steps', 'cedar-wing', 'pine-wing'])
    assert.equal(buildingById(id).group, 'history')
})

test('Every interior and every room link round-trips through the strict fragment reader', () => {
  assert.deepEqual(readLink('#inside'), { mode: 'inside' })
  for (const b of directory) {
    assert.equal(readLink('#inside/' + b.id).room, b.entry)
    for (const { room } of b.rooms.values()) {
      const url = new URL(interiorLink(b, room))
      const link = readLink(url.hash)
      assert.ok(link && link.mode === 'inside' && link.building === b && link.room === room.id, url.hash)
    }
  }
  for (const h of [
    '#inside/',
    '#inside/wellness/nonexistent',
    '#inside/unknown',
    ' #inside',
    '#inside/cic/oaklawn/1',
    '#inside/__proto__',
    '#inside/%00',
    '#inside/cic/constructor',
  ])
    assert.equal(readLink(h), null, h)
})

// A wide unframed edge need not be open along its entire length. The
// lectern is centred on the stage, and the loft has an open guard edge.
function crosses(nav, d, e) {
  for (let i = 0; i <= 10; i++) {
    const t = (d.w - 0.69) * (i / 10 - 0.5)
    const x = d.x + e.dx * t,
      z = d.z + e.dz * t
    const l = { x: x - e.dz * 0.388, z: z + e.dx * 0.388 }
    const r = { x: x + e.dz * 0.388, z: z - e.dx * 0.388 }
    if (nav.open(l.x, l.z) && nav.canWalk(l, r) && nav.nearest(l, 0.234) >= 0 && nav.nearest(r, 0.234) >= 0)
      return true
  }
  return false
}
for (const b of directory)
  test(b.name + ' has reachable rooms, thresholds, actions and valid geometry', () => {
    for (const f of b.floors) {
      const { model, nav } = buildLevel(f)
      assert.deepEqual(nav.missing, [], f.id)
      const main = nav.targets.get(f.main || f.rooms[0].id)
      assert.ok(main)
      for (const r of f.rooms) {
        const target = nav.targets.get(r.id)
        assert.ok(nav.open(target.x, target.z) && roomAt(f, target.x, target.z) === r, r.id)
        const path = nav.route(main, target)
        assert.ok(path.length >= 2, 'Route to ' + r.id)
        const y = nav.upright(target.x, target.z)
        assert.ok(Number.isFinite(y), r.name)
        // Include headroom and the actual first-person pitch. A valid
        // standing spot beside a wall can still give a useless first view.
        const tilt = target.pitch - 0.095
        const facing = {
          x: Math.sin(target.yaw) * Math.cos(tilt),
          y: -Math.sin(tilt),
          z: Math.cos(target.yaw) * Math.cos(tilt),
        }
        const view = nav.cameraLength({ ...target, y: y + 1.608 }, facing, 1)
        assert.ok(view > 0.86, 'Clear eye-level view in ' + r.id)
      }
      const ways = new Map()
      for (const e of f.parts)
        for (const d of e.doors) {
          if (d.external) continue
          const key = d.from + ' / ' + d.to
          if (d.style !== 'open') {
            const x = -e.dz * 0.563,
              z = e.dx * 0.563
            const near = { x: d.x + x, z: d.z + z },
              far = { x: d.x - x, z: d.z - z }
            assert.ok(nav.canWalk(near, far) && nav.canWalk(far, near), 'Through the middle of ' + key)
          }
          ways.set(key, ways.get(key) || crosses(nav, d, e))
        }
      for (const [name, valid] of ways) assert.ok(valid, name)
      for (const a of model.actions) {
        assert.ok(nav.nearest(a, 1.18) >= 0, a.room + ' · ' + a.label)
        if (a.kind === 'floor') assert.ok(b.rooms.has(a.to))
        if (a.kind === 'link') {
          const [dest, room] = a.to.split('/')
          assert.ok(buildingById(dest)?.rooms.has(room), a.to)
        }
      }
      assert.ok(
        model.pieces.every(
          (p) =>
            p.w > 0 &&
            p.d > 0 &&
            p.h > 0 &&
            Number.isFinite(p.x + p.y + p.z + p.w + p.d + p.h + p.a + p.pitch + p.roll) &&
            p.mat,
        ),
        f.id,
      )
      // Check the edges of every ceiling light, including custom
      // strips beside notches, angled partitions and corridor returns.
      for (const p of model.pieces) {
        if (p.layer || p.h >= 0.26 || !p.mat.startsWith('glow')) continue
        const r = b.rooms.get(p.room)?.room
        if (!r || p.y < r.height - 0.834) continue
        const g = frame(model, p.x, p.z, p.a)
        for (const u of [-0.5, 0, 0.5])
          for (const v of [-0.5, 0, 0.5]) {
            const destination = roomAt(f, ...g.point(u * p.w, v * p.d))
            // Bays of the sheds and woodshop share an uninterrupted
            // sloping roof. The enclosing structure spans multiple zones.
            const shared = r.handmade && destination?.handmade && r.kind.startsWith('ws-')
            assert.ok(
              destination === r || shared,
              f.id + ' · light in ' + r.id + ' crosses into ' + destination?.id,
            )
          }
      }
      assert.ok(
        model.polygons.every(
          (p) => p.vertices.length >= 3 && p.vertices.every((q) => q.every(Number.isFinite)),
        ),
      )
      assert.ok(
        model.panels.every(
          (p) =>
            p.w > 0 &&
            p.h > 0 &&
            Number.isFinite(p.x + p.y + p.z + p.a) &&
            (typeof p.paint === 'function' ||
              (typeof p.paint === 'string' && p.paint.startsWith('data:image/webp;base64,UklG'))),
        ),
      )
      const sight = sightLines(model)
      for (const pane of model.windows) {
        const p = nav.targets.get(pane.room)
        assert.ok(p, pane.room)
        const view = sight(p.x, p.z, Math.atan2(pane.x - p.x, pane.z - p.z), 0.14)
        assert.ok(view.exterior && view.rooms.has(pane.room), 'Exterior glass in ' + pane.room)
      }
      restingPanels(nav.doors, (panel) => {
        assert.ok(!nav.open(panel.x, panel.z, 0.014), 'An open door still has solid geometry')
      })
      for (const s of model.stairs) {
        assert.ok(
          nav.open(s.x, s.z) && nav.canWalk(s, s.foot) && nav.canWalk(s.foot, s.turn),
          'Stair approach ' + s.room,
        )
      }
      for (const door of doorLayouts(model, nav)) {
        assert.ok(
          !door.d.external && door.width > 0.56 && door.width < 1.42,
          door.d.from + ' to ' + door.d.to,
        )
      }
    }
  })

test('The residence wings have walkable closet bays, matching window openings and shared fixtures', () => {
  const b = buildingById('student-center')
  for (const floor of b.floors.slice(-3)) {
    const { nav, model } = buildLevel(floor)
    for (const r of floor.rooms.filter((r) => r.recess)) {
      const c = Math.cos(r.angle)
      const x = r.x - r.mirror * c * (r.w / 2 - r.recess + 0.388)
      const z = r.z + c * (-r.d / 2 + r.closetDepth / 2 + 0.16)
      assert.ok(nav.open(x, z) && nav.route(nav.targets.get(r.id), { x, z }).length, 'Wardrobe in ' + r.id)
      assert.ok(
        model.windows.some((t) => t.room === r.id),
        'Daylight in ' + r.id,
      )
      assert.ok(
        nav.doors.some((t) => t.d.to === r.id),
        'Door to ' + r.id,
      )
    }
    for (const r of floor.rooms.filter((r) => r.kind === 'bath')) {
      assert.equal(nav.doors.filter((t) => t.d.to === r.id).length, r.shared ? 2 : 1)
      assert.equal(model.mirrors.filter((m) => m.room === r.id).length, r.shared ? 2 : 1)
    }
  }
})

function clearApron(p, door) {
  // The flat navigation grid blocks the entire stair footprint. Two
  // real landings occupy the same cell above it, with their own rails.
  return door.seligLevel == null ? !blocked(p.x, p.z, 0.392) : atWestDoor(p, door.seligLevel)
}

test('All street, courtyard and upper landing doors can be approached on foot and crossed from either side', () => {
  const route = navigatorTo(home)
  for (const entry of entrances) {
    if (entry.building.group === 'project') continue
    const { floor, door } = entry
    const outside = threshold(entry)
    assert.ok(outside && clearApron(outside, door), door.from)
    assert.ok(route(outside).length, door.from)
    assert.ok(nearby(outside)?.entry === entry, door.from)
    const { nav } = buildLevel(floor)
    const inside = insideThreshold(entry, nav)
    assert.ok(nav.open(inside.x, inside.z) && nav.nearest(inside, 0.35) >= 0)
    assert.equal(roomAt(floor, inside.x, inside.z).id, door.from)
    assert.ok(Math.hypot(inside.x - door.x, inside.z - door.z) < 1.4)
  }
})

const idle = () => 0
function step(a, dt, key = idle, flat = false) {
  stepInside(
    a,
    dt,
    key,
    { x: 0, y: 0 },
    true,
    { flat, reduced: flat },
    () => {},
    () => {},
  )
}
function altitude(a) {
  return a.floor.base + a.nav.upright(a.p.x, a.p.z)
}
test('A walk into a physical doorway preserves its side, elevation and facing both ways', () => {
  let doors = 0
  for (const entry of entrances) {
    const { building: b, door, floor, yaw, inward } = entry
    if (b.group === 'project') continue
    const { nav } = buildLevel(floor)
    const depth = door.seligLevel == null ? 0.468 : 0.69
    const out = {
      x: entry.x - Math.sin(yaw) * depth,
      z: entry.z - Math.cos(yaw) * depth,
      yaw,
      seligLevel: door.seligLevel,
    }
    assert.equal(walkingDoor(null, out, 0.05, 1), null)
    assert.equal(walkingDoor(null, { ...out, yaw: yaw + Math.PI / 2 }, 1, 0), null)
    assert.equal(walkingDoor(null, { ...out, jump: 0.6 }, 1, 0), null)
    if (b.group === 'history') {
      assert.equal(walkingDoor(null, out, 1, 0), null)
    } else {
      assert.ok(walkingDoor(null, out, 1, 0)?.entry === entry, door.id || b.id)
      doors++
    }
    const to = crossingPoint(entry, 0, nav)
    assert.equal(roomAt(floor, to.x, to.z)?.id, door.from)
    const place = { floor, room: b.rooms.get(door.from).room }
    const from = {
      x: door.x + 0.402 * Math.sin(inward),
      z: door.z + 0.402 * Math.cos(inward),
      yaw: inward + Math.PI,
    }
    assert.ok(walkingDoor(place, from, 1, 0)?.entry === entry, door.id || b.id)
    assert.equal(walkingDoor(place, { ...from, yaw: inward }, 1, 0), null)
    for (const offset of [-0.177, 0, 0.177]) {
      const x = crossingPoint(entry, offset)
      const y = crossingPoint(entry, offset, nav)
      assert.ok(clearApron(x, door) && nav.open(y.x, y.z))
      const rise = floor.base + nav.upright(y.x, y.z) - datum - footing(x)
      assert.ok(Math.abs(rise) < 0.2, b.id + ' ' + door.id + ' step ' + rise)
      const delta = (y.x - door.x) * Math.cos(inward) - (y.z - door.z) * Math.sin(inward)
      assert.ok(Math.abs(delta - offset) < 0.001, b.id + ' ' + door.id + ' offset ' + delta)
    }
  }
  assert.ok(doors >= 22)
})

test('Every stair can be walked both ways without a discontinuity at the floor change', () => {
  for (const b of directory)
    for (const floor of b.floors) {
      if (!floor.rooms.some((r) => r.stair)) continue
      const scene = buildLevel(floor)
      for (const s of scene.model.stairs) {
        const a = visit(b, s.room, { ...scene, floor }, null, {
          x: s.x,
          z: s.z,
          yaw: s.heading,
          pitch: 0.1,
        })
        const { p } = a
        for (const target of [s.foot, s.turn, s.far, ...(s.via || []), s.leave]) {
          const dist = () => Math.hypot(target.x - p.x, target.z - p.z)
          let i = 0
          while (dist() > 0.047 && i++ < 175) {
            p.yaw = Math.atan2(target.x - p.x, target.z - p.z)
            const start = altitude(a)
            step(a, 0.016, (k) => Number(k === 'KeyW'))
            assert.ok(Math.abs(altitude(a) - start) < 0.201, 'Riser in ' + s.room)
          }
          assert.ok(dist() < 0.05, 'Landing in ' + s.room)
        }
        assert.equal(a.room.id, s.to)
      }
    }
})

test('Room guidance uses stairs across floors and cancels cleanly on manual input', () => {
  for (const [id, from, to] of [
    ['student-center', 'tower', 'gallery'],
    ['student-center', 'n3lounge', 's1wi0bath'],
    ['student-center', 'n1wi0a', 'n3stair'],
    ['student-center', 's2way', 'tower'],
    ['academic-building', 'entry', 'crossing5'],
    ['academic-building', 'crossing4', 'entry'],
    ['academic-building', 'east-stair0', 'crossing5'],
    ['academic-building', 'a1-ceramics-0', 'east-stair0'],
    ['administration', 'pine-lobby', 'commons'],
    ['selig-hall', 'union', 'selig-3'],
    ['cic', 'plaza', 'rehearsal'],
    ['cic', 'oaklawn', 'technology'],
  ]) {
    const building = buildingById(id)
    const a = visit(building, from)
    assert.ok(canWalkTo(a, building.rooms.get(to).floor))
    assert.ok(walkToRoom(a, to, 'Destination'))
    step(a, 0.04, (k) => Number(k === 'KeyS'))
    assert.ok(!a.goal && !a.trail.length)
    assert.ok(walkToRoom(a, to, 'Destination'))
    let n = 0
    while (a.goal && n++ < 3500) {
      const before = altitude(a)
      step(a, 0.033, idle, id === 'cic')
      assert.ok(Math.abs(altitude(a) - before) < 0.31, from + ' → ' + to)
    }
    assert.equal(a.room.id, to)
    assert.ok(!a.goal)
    stopInside(a)
  }
})

import { findRooms } from '../src/interior/search.js'
import { previews } from '../src/interior/previews-data.js'
import { projects } from '../src/changes.js'
import { wayfinding } from '../src/interior/level.js'

test('A group of identical room names keeps its highlighted example and total', () => {
  const [hit] = findRooms('dorm')
  assert.equal(hit.r.id, 'n1wi0a')
  assert.equal(hit.total, hit.f.rooms.filter((room) => room.name === hit.r.name).length)
})

test('Previews, search aliases and current building names point to real destinations in the model', () => {
  for (const [term, id, room] of [
    ['foosball', 'selig-hall', 'commons'],
    ['air hockey', 'selig-hall', 'commons'],
    ['billiards', 'selig-hall', 'union'],
    ['vending admin', 'administration', 'branch1'],
    ['exhibits admin', 'administration', 'pine-lobby'],
    ['student center vending', 'student-center', 'n3hub'],
    ['DOLPHIN bay cafe', 'student-center', 'cafe'],
    ['dorm', 'student-center'],
    ['Faris Hall', 'student-center'],
    ['Nichols', 'student-center'],
    ['CIC', 'cic', 'oaklawn'],
    ['Morris studio', 'cic', 'rehearsal'],
    ['IT help desk', 'cic', 'it'],
    ['Student Success', 'cic', 'success'],
    ['MakerSpace', 'cic', 'make'],
    ['Selig Hall', 'selig-hall', 'union'],
    ['St. Joseph’s', 'hospital-steps'],
    ['gym', 'wellness', 'gym'],
    ['Alumni Hall', 'wellness'],
    ['floor 2 biology', 'academic-building', 'a2-biology-0'],
    ['Administration', 'administration', 'welcome'],
  ]) {
    const hit = findRooms(term)[0]
    assert.equal(hit?.b.id, id, term)
    if (room) assert.equal(hit.r.id, room, term)
  }
  assert.ok(findRooms('dorm').some((hit) => hit.total > 1))
  assert.deepEqual(findRooms('  '), [])
  assert.deepEqual(findRooms('no such place xyz'), [])
  for (const b of directory) {
    assert.ok(previews[b.id]?.startsWith('data:image/webp;base64,'))
    const data = Buffer.from(previews[b.id].split(',')[1], 'base64')
    assert.ok(data.length > 3000 && data.toString('ascii', 8, 12) === 'WEBP')
  }
  for (const p of projects)
    if (p.interior) {
      assert.equal(buildingById(p.interior).group, p.roof ? 'history' : 'project')
    }
  const area = readLink('#changes/greenhouse-option').project
  assert.equal(area.shapes[0].length, 4)
  assert.equal(area.status, 'Possible site')
  assert.ok(!area.interior)
  assert.equal(buildingById('greenhouse').group, 'survey')
})

test('Map symbols and physical flights agree, including floors viewed before entry', () => {
  for (const b of directory)
    for (const f of b.floors) {
      if (!f.rooms.some((r) => r.stair)) continue
      const guide = wayfinding(f)
      for (const stair of guide.stairs) {
        assert.ok(Number.isFinite(stair.steps) && stair.steps > 0)
        const target = f.rooms.find((r) => r.id === stair.room)
        assert.ok(stair.sign > 0 ? target.up : target.down)
        assert.ok(!stair.crossed)
      }
      const { model } = buildLevel(f)
      assert.equal(guide.stairs.length, model.stairs.length)
      assert.equal(guide.actions.length, model.actions.filter((a) => a.kind !== 'exit').length)
    }
})
