import test from 'node:test'
import assert from 'node:assert/strict'
import { BufferGeometry, Float32BufferAttribute, Mesh, Raycaster, Vector3 } from 'three'
import { blocked, sites, surface, dist, trees, ground } from '../src/campus.js'
import { local, world, chapelAxis } from '../src/layout.js'
import { loadingEdge, stairBank, yardFlight } from '../src/auditorium.js'
import { frame } from '../src/construction.js'
import { serviceFlight, drawServiceWalk } from '../src/service-walk.js'
import { terrainBed } from '../src/landings.js'
import { patch } from '../src/relief.js'
import { navigatorTo } from '../src/route.js'
import { follow } from '../src/walk.js'

test('All three flights beside Selig descend in even steps between the approach levels', () => {
  const lawn = (v) => world(chapelAxis, 6.16, v)
  const service = (v) => world(chapelAxis, 10.087, v)
  const yard = (u) => world(chapelAxis, u, 26.22)
  for (const [pos, from, to, count] of [
    [lawn, 20.36, 21.31, 3],
    [service, 22.89, 24.76, 6],
    [yard, 14.06, 17.21, 10],
  ]) {
    let steps = 0
    let previous = surface(...pos(from))
    for (let a = from; a < to; a += 0.013) {
      const p = pos(a)
      assert.ok(!blocked(...p, 0.416))
      const y = surface(...p)
      const d = previous - y
      if (d > 0.07) {
        assert.ok(d > 0.114 && d < 0.176)
        steps++
      } else assert.ok(Math.abs(d) < 0.018)
      previous = y
    }
    assert.equal(steps, count)
  }
  for (const wall of [loadingEdge, stairBank]) {
    for (const { a, b } of wall.spans) assert.ok(blocked((a.x + b.x) / 2, (a.z + b.z) / 2, 0.316))
  }
})

test('The service stair and its return cover the ground mesh and match the walker at both resolutions', () => {
  const vertices = []
  const G = frame(
    {
      beam() {},
      poly(points) {
        for (let i = 2; i < points.length; i++) vertices.push(...points[0], ...points[i - 1], ...points[i])
      },
    },
    chapelAxis,
  )
  drawServiceWalk(G, undefined, yardFlight)
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3))
  const slab = new Mesh(geometry)
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0))
  const { first, pitch, count } = serviceFlight
  const samples = [
    [9.64, 18.75],
    [10.13, 21.04],
    [9.66, 25.36],
    [10.05, 26.813],
    [11.14, 26.368],
    [13.78, 26.126],
  ]
  for (let i = 0; i < count; i++)
    for (const u of [9.336, 9.499, 9.972, 10.282])
      for (const delta of [-0.006, 0.006, 0.13]) samples.push([u, first + i * pitch + delta])
  for (const tolerance of [0.024, 0.06]) {
    const soil = new Mesh(patch(48, -16, terrainBed, tolerance))
    for (const [u, v] of samples) {
      const [x, z] = world(chapelAxis, u, v)
      ray.ray.origin.set(x, 30, z)
      const floor = ray.intersectObject(slab)[0].point.y
      assert.ok(Math.abs(floor - surface(x, z)) < 0.002)
      assert.ok(ray.intersectObject(soil)[0].point.y < floor - 0.001)
    }
  }
})

test('Directions use the service stair in both directions without cutting across the soil', () => {
  const at = (u, v) => {
    const [x, z] = world(chapelAxis, u, v)
    return { x, z, face: 0, yaw: 0 }
  }
  const top = at(9.62, 18.37)
  const foot = at(13.52, 26.18)
  for (const [source, destination] of [
    [top, foot],
    [foot, top],
  ]) {
    const walker = { ...source }
    const route = navigatorTo(destination)(walker)
    const levels = new Set()
    for (let i = 0; i < 240 && route.length; i++) {
      assert.ok(follow(walker, route, 3.85 / 30, 1 / 30))
      const [u, v] = local(chapelAxis, walker.x, walker.z)
      if (v > serviceFlight.first && v < serviceFlight.first + serviceFlight.pitch * 5) {
        assert.ok(u > serviceFlight.left + 0.08 && u < 10.47)
        levels.add(surface(walker.x, walker.z))
      }
    }
    assert.equal(levels.size, 5)
    assert.ok(dist(walker, destination) < 0.01)
  }
})

test('A walker can cross the service stair edging diagonally from the narrow planting bed', () => {
  const at = (u, v) => surface(...world(chapelAxis, u, v))
  for (let u = 9.18; u < 9.57; u += 0.026)
    for (let v = 22.18; v < 25.11; v += 0.033)
      for (const dv of [-0.0919, 0, 0.0919]) {
        const du = dv === 0 ? 0.13 : 0.0919
        assert.ok(Math.abs(at(u, v) - at(u + du, v + dv)) < 0.225)
      }
})

test('The side landing stays on the upper surface of the cut and drains down to the bank', () => {
  for (const [v, expected] of [
    [17.5, 0.45],
    [18.25, 0.44],
    [19, 0.38],
    [20.5, 0.16],
    [21.25, 0.09],
    [22, 0],
    [22.75, -0.08],
  ]) {
    const h = surface(...world(chapelAxis, 8.52, v))
    assert.ok(Math.abs(h - expected) < 0.08, 'unexpected dip at ' + v)
  }
})

test('The Cedar Wing and the Student Center connect via the short flight in both directions', () => {
  for (const [a, b] of [
    [7, 0],
    [0, 7],
  ]) {
    const p = { ...sites[a], yaw: 0, face: 0 }
    const route = navigatorTo(sites[b])(p).slice(1)
    const treads = new Set()
    let length = 0
    while (route.length && length < 146) {
      const prev = { ...p }
      assert.ok(follow(p, route, 3.85 / 30, 1 / 30))
      const [u, v] = local(chapelAxis, p.x, p.z)
      if (u > yardFlight.start && u < 16.905 && v > 25 && v < 27) {
        assert.ok(v > 26.02 && v < 26.51)
        treads.add(surface(p.x, p.z))
      }
      const step = dist(prev, p)
      assert.ok(step > 0)
      length += step
    }
    assert.equal(treads.size, 9)
    assert.ok(dist(p, sites[b]) < 0.01)
  }
})

test('The individually fitted crowns stay above their trunks, including on the slope', () => {
  const fitted = trees.filter((t) => t[4]?.clumps)
  assert.equal(fitted.length, 18)
  let n = 0
  for (const [x, z, h, r, crown] of fitted) {
    assert.ok(crown.low > ground(x, z) + 1.5)
    assert.ok(Math.abs(crown.peak - ground(x, z) - h) < 0.002)
    assert.ok(Math.hypot(x - crown.cx, z - crown.cz) < r)
    for (const [u, y, v, width] of crown.clumps) {
      assert.ok(y >= crown.low && y <= crown.peak && width > 0)
      assert.ok(Math.hypot(u - crown.cx, v - crown.cz) < r * 2)
      n++
    }
  }
  assert.equal(n, 1349)
})
