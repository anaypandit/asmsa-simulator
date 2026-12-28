import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { buildingById } from '../src/interior/catalog.js'
import { populate } from '../src/interior/level.js'
import { wingWindows, wingPlan, studentLevels } from '../src/wing-bays.js'
import { endWindows, rearWindows } from '../src/selig-glazing.js'
import { textileGeometry } from '../src/interior/textiles.js'
import { viewpoints, setViewpoint } from '../src/viewpoints.js'
import { PerspectiveCamera, Vector3 } from 'three'
import { entryWindow, entryBays } from '../src/wing-bays.js'
import { datum } from '../src/elevation.js'

const close = (a, b) => Math.abs(a - b) < 0.0001
test('All 138 long-wall openings fit their complete indoor surrounds on the corresponding level', () => {
  const b = buildingById('student-center')
  let count = 0
  for (const f of b.floors.slice(2)) {
    const L = +f.label,
      m = populate(f)
    assert.equal(f.base, studentLevels[L])
    for (const [east, outer, north, south] of [
      [false, false, 13.55, 13.67],
      [false, true, 26.85, 26.98],
      [true, false, 12.09, 12.24],
      [true, true, 25.42, 25.57],
    ]) {
      for (const z of [-north, south])
        for (const w of wingWindows(east, outer, L, Math.sign(z))) {
          const panes = m.windows.filter(
            (o) => close(o.x, w.x) && close(o.z, w.recess ? Math.sign(z) * w.recess : z),
          )
          assert.equal(panes.length, 1, [L, w.x, z].join(','))
          const p = panes[0]
          for (const [actual, expected] of [
            [p.w, w.width],
            [p.base + f.base, w.low],
            [p.head + f.base, w.high],
          ]) {
            assert.ok(close(actual, expected), [p.room, actual, expected].join(','))
          }
          count++
        }
    }
  }
  assert.equal(count, 138)
})

test('Long-wall sills follow the 91 plan marks more closely than uniform spacing', () => {
  const text = readFileSync(new URL('../docs/sill-control.csv', import.meta.url), 'utf8')
  const rows = text.trim().split(/\r?\n/).slice(1)
  const residuals = [],
    centered = []
  for (const line of rows) {
    const [page, side, wall, span, bay, start, end, mark] = line.split(',')
    const east = span === 'east'
    const a = east ? wingPlan.seam : wingPlan.stairEnd
    const d = (east ? wingPlan.east : wingPlan.jog) - a
    const x = a + ((+mark - start) / (end - start)) * d
    const openings = wingWindows(east, wall === 'outer', page - 26, side === 'north' ? -1 : 1)
    const nearest = Math.min(...openings.filter((o) => !o.lounge).map((o) => Math.abs(o.x - x)))
    residuals.push(nearest)
    centered.push(Math.abs(a + ((bay - 0.5) * d) / (east ? 6 : 4) - x))
  }
  const at = (a, q) => a.sort((x, y) => x - y)[Math.floor(q * (a.length - 1))]

  assert.equal(rows.length, 91)
  assert.ok(at(residuals, 0.5) < 0.05)
  assert.ok(at(residuals, 0.5) < 0.28 * at(centered, 0.5))
  assert.ok(at(residuals, 0.9) < 0.166)
  assert.ok(Math.max(...residuals) < 0.263)
})

test('East elevation projects to the 18 visible lights in the November 2024 panorama', () => {
  // Read both jambs, head and sill, plus a rail where visible. The
  // 3742 × 1500 original was cropped at (1280,197) to 1154 × 627,
  // then scaled to 973 pixels wide. These are marks used in fitting.
  const shot = viewpoints.find((v) => v.code === 'panorama')
  const lens = new PerspectiveCamera()
  setViewpoint(lens, shot)
  lens.updateProjectionMatrix()
  lens.updateMatrixWorld()
  const pixel = (z, y) => {
    const p = new Vector3(-9.48, y - datum, z).project(lens)
    return [(((p.x + 1) * 1871 - 1280) * 973) / 1154, (((1 - p.y) * 750 - 197) * 973) / 1154]
  }
  const markers = [
    [
      3,
      1,
      [
        [50, 74, 114, 142],
        [55, 79, 174, 204, 184],
        [62, 83, 255, 285, 266],
      ],
    ],
    [
      2,
      1,
      [
        [116, 139, 114, 141],
        [121, 144, 172, 200, 182],
        [127, 148, 251, 279, 261],
      ],
    ],
    [
      1,
      1,
      [
        [177, 198, 115, 141],
        [181, 202, 171, 198, 180],
        [186, 205, 247, 274, 257],
      ],
    ],
    [
      0,
      1,
      [
        [233, 254, 114, 140],
        [236, 257, 169, 195, 179],
        [241, 259, 242, 269, 252],
      ],
    ],
    [
      2,
      -1,
      [
        [585, 597, 116, 136],
        [585, 596, 158, 179, 166],
        [584, 594, 216, 237, 225],
      ],
    ],
    [
      3,
      -1,
      [
        [618, 630, 116, 136],
        [618, 629, 157, 178, 164],
        [617, 627, 213, 234, 222],
      ],
    ],
  ]
  const control = []
  for (const [index, sign, rows] of markers) {
    const z = entryBays[index] * sign
    for (const [i, [left, right, top, base, cross]] of rows.entries()) {
      const { width, high, low, rails } = entryWindow(3 - i)
      const [u0, u1] = [z - width / 2, z + width / 2]
        .map((val) => pixel(val, (high + low) / 2)[0])
        .sort((a, b) => a - b)
      const err = [u0 - left, u1 - right, pixel(z, high)[1] - top, pixel(z, low)[1] - base]
      if (cross) err.push(pixel(z, rails[0])[1] - cross)
      control.push(...err)
    }
  }

  assert.equal(control.length, 84)
  assert.ok(Math.max(...control.map(Math.abs)) < 3.81)
  assert.ok(Math.sqrt(control.reduce((a, x) => a + x * x, 0) / control.length) < 1.59)
})

test('Selig’s side and rear openings follow the different public and bedroom floor drawings', () => {
  const b = buildingById('selig-hall')
  for (const f of b.floors.slice(1)) {
    const L = +f.label,
      m = populate(f)
    const rear = rearWindows(L)
    const jambs =
      L === 1
        ? [87, 202, 265, 328.5, 444.5, 691.5, 825.5, 923.5, 1053]
        : [104, 221, 351, 470, 722, 860, 960, 1093]
    const x0 = L === 1 ? 16 : 36,
      span = L === 1 ? 1121 : 1139
    assert.equal(rear.length, jambs.length)
    for (const [i, u] of jambs.entries()) {
      assert.ok(Math.abs(rear[i].x - ((33.92 * (u - x0)) / span - 16.96)) < 0.018)
    }
    for (const side of [-1, 0, 1]) {
      const row = side ? endWindows(L, side > 0) : rear
      for (const w of row) {
        // At the lower levels the glass link meets the eastern stair.
        if (side === 1 && L < 3 && w.x === 0) continue
        const p = m.windows.find((o) =>
          side ? close(o.x, 16.96 * side) && close(o.z, w.x) : close(o.x, w.x) && close(o.z, -4.9),
        )
        assert.ok(p && close(p.w, w.width) && close(p.head + f.base, w.head), [L, side, w.x].join(','))
        assert.ok(p.base + f.base >= w.base - 0.001)
        if (L > 1 && (!side || w.x < 0)) {
          assert.ok(p.base >= 0.84 && p.base < 0.89)
          assert.ok(p.head - p.base > 1.43)
        }
      }
    }
  }
})

test('Shared soft furnishings have no collapsed faces or reversed lighting normals', () => {
  for (const kind of ['pillow', 'gather-l', 'gather-r', 'shirt', 'quilt', 'throw']) {
    const g = textileGeometry(kind),
      p = g.attributes.position,
      n = g.attributes.normal
    let nMin = 1,
      flips = 0,
      area = 1000
    const read = (i) => new Vector3().fromBufferAttribute(p, g.index.array[i])
    for (let i = 0; i < p.count; i++)
      nMin = Math.min(nMin, new Vector3().fromBufferAttribute(n, i).length())
    for (let i = 0; i < g.index.count; i += 3) {
      const a = read(i),
        b = read(i + 1),
        c = read(i + 2)
      const norm = b.sub(a).cross(c.sub(a))
      area = Math.min(area, norm.length())
      const vector = new Vector3()
      for (let j = i; j < i + 3; j++) vector.add(new Vector3().fromBufferAttribute(n, g.index.array[j]))
      if (norm.dot(vector) < 0) flips++
    }
    assert.ok(area > 1e-6 && nMin > 0.999, kind)
    assert.equal(flips, 0, kind)
    g.dispose()
  }
})

// Mark the inside edges of the jambs and divider center in the original
// P0295 image (3152 px wide) and P0170 (3000 px wide). Perspective
// changes the width from bay to bay. Check which light is narrower.
test('The paired window lights restart at the jog on the courtyard elevations', () => {
  for (const [side, east, level, at, left, divider, right] of [
    [1, true, 2, 0, 2678, 2684, 2699],
    [1, true, 2, 1, 2589, 2600, 2607],
    [1, true, 2, 2, 2501, 2506, 2515],
    [1, true, 2, 3, 2434, 2443, 2447],
    [1, true, 1, 4, 2369, 2372, 2378],
    [1, false, 2, 2, 3077, 3101, 3115],
    [1, false, 2, 3, 2906, 2918, 2936],
    [-1, true, 1, 1, 2, 32, 97],
    [-1, true, 1, 2, 440, 484, 505],
  ]) {
    const p = wingWindows(east, false, level, side).filter((t) => !t.lounge)[at]
    const fraction = 0.5 - (side * p.split) / p.width
    assert.ok(
      Math.abs((divider - left) / (right - left) - fraction) < 0.086,
      [side, east, level, at].join('/'),
    )
  }
  const b = buildingById('student-center')
  for (const floor of b.floors.slice(2)) {
    const m = populate(floor)
    for (const side of [-1, 1])
      for (const q of wingWindows(true, false, +floor.label, side)) {
        const w = m.windows.find((t) => close(t.x, q.x) && t.z * side > 0 && t.z * side < 16)
        const vertical = m.pieces.filter(
          (p) => p.room === w.room && p.w === 0.041 && close(p.z, w.z) && close(p.x, w.x + q.split),
        )
        assert.equal(vertical.length, 1, w.room)
      }
  }
})
