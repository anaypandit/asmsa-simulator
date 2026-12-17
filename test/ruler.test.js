import test from 'node:test'
import assert from 'node:assert/strict'
import { toUTM, datum } from '../src/elevation.js'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { lens, project } from '../src/orbit.js'
import { readScan, combinedScan } from '../src/scan.js'
import { scanRevision, extendedRevision, readLink, measurementLink, sampleSpan } from '../src/links.js'
import { pickReturn, returnAt, reading, spanBetween, frameSpan } from '../src/ranging.js'

const file = readFileSync(new URL('../src/scan.bin', import.meta.url))
const scan = readScan(file.toString('base64'))

test('Ruler picks only the front visible return and never guesses across empty space', () => {
  const camera = { x: 0, y: 0, z: 0, tan: 1, f: [0, 0, 1], r: [-1, 0, 0], u: [0, 1, 0] }
  const layers = {
    positions: new Float32Array([0, 0, 100, 0.1, 0, 30, 0, 0, -6, 0.01, 0, 68]),
    tones: new Uint8Array([0, 1, 2, 0]),
  }
  for (const scale of [0.8, 1, 2, 3]) {
    const point = pickReturn(layers, camera, 500, 500, 1000, 1000, scale)
    assert.equal(point.index, 1)
    // This synthetic point is not aligned to the source UTM lattice.
    assert.ok(Math.abs(point.z - 30) < 0.0071)
    assert.equal(pickReturn(layers, camera, 469, 500, 1000, 1000, scale), null)
    assert.equal(pickReturn(layers, camera, 506, 500, 1000, 1000, scale, 0), null)
  }
  assert.equal(returnAt(scan, -1), null)
  assert.equal(returnAt(scan, scan.tones.length), null)
})

function coordinateHash(scan) {
  const raw = Buffer.alloc(scan.positions.length * 4)
  for (let i = 0; i < scan.positions.length; i += 3) {
    const [e, n] = toUTM(scan.positions[i], scan.positions[i + 2])
    raw.writeInt32LE(Math.round(e * 100), i * 4)
    raw.writeInt32LE(Math.round(n * 100), (i + 1) * 4)
    raw.writeInt32LE(Math.round((scan.positions[i + 1] + datum) * 100), (i + 2) * 4)
  }
  return createHash('sha256').update(raw).digest('hex')
}

test('Uphill returns append without reindexing earlier locations and mixed links use the combined revision', () => {
  const hill = readFileSync(new URL('../src/hill.bin', import.meta.url))
  const both = combinedScan(file.toString('base64'), hill.toString('base64'))
  assert.equal(both.tones.length, 981761)
  assert.deepEqual(both.tones.subarray(0, scan.tones.length), scan.tones)
  const hash = coordinateHash(both)
  assert.equal(hash, '9a13721dd698ff728f9db00a9a85bd288d7f71ef7683e0adda6f9b66cb6c1c9f')
  assert.equal(hash.slice(0, 8), extendedRevision)
  for (let i = scan.tones.length; i < both.tones.length; i++) {
    const { x, z } = returnAt(both, i)
    assert.ok(x >= -432 && x < -208 && z >= -80 && z < 80)
  }
  for (const indices of [
    [0, 981760],
    [733677, 733676],
    [981760, 733677],
  ]) {
    const spec = { indices, feet: true }
    const hash = new URL(measurementLink(spec)).hash
    assert.ok(hash.includes(extendedRevision))
    assert.deepEqual(readLink(hash), { mode: 'measure', measurement: spec })
  }
  assert.equal(readLink('#measure/' + extendedRevision + '/0-981761m'), null)
  assert.ok(measurementLink(sampleSpan).includes(scanRevision))
})

test('Measurement links are pinned to the sampled cloud and reject invalid indices', () => {
  const digest = coordinateHash(scan)
  assert.equal(digest, 'f37e00a18847d8d7859ae09c8ec0282457477ace78a8e1b6820be20aae7054de')
  assert.equal(digest.slice(0, 8), scanRevision)
  for (const feet of [true, false]) {
    for (const indices of [[0, scan.tones.length - 1], [12, 765], sampleSpan.indices]) {
      const spec = { feet, indices }
      assert.deepEqual(readLink(new URL(measurementLink(spec)).hash), {
        mode: 'measure',
        measurement: spec,
      })
    }
  }
  for (const fragment of [
    '0-733677m',
    '003-2ft',
    '0-0ft',
    '1-12ft/extra',
    '3-6m-',
    '1-2',
    '1-0cm',
    '2.2-5ft',
    '1-7ft\n',
  ]) {
    assert.equal(readLink('#measure/' + scanRevision + '/' + fragment), null)
  }
  assert.equal(readLink('#measure/87654321/112-73m'), null)
})

test('The CIC to upper court example is reproducible across phone and desktop cameras', () => {
  const pair = sampleSpan.indices.map((i) => returnAt(scan, i))
  const span = spanBetween(...pair)
  assert.equal(span.rise, 21.5)
  assert.equal(reading(span.rise, true), '70.5 ft')
  assert.equal(reading(span.direct, false), '229.8 m')
  assert.equal(reading(span.horizontal, false), '228.8 m')
  assert.equal(spanBetween(pair[1], pair[0]).rise, -21.5)
  for (const [w, h] of [
    [1360, 768],
    [882, 640],
    [390, 844],
    [320, 568],
    [400, 510],
    [568, 320],
    [500, 400],
    [750, 600],
  ]) {
    const camera = lens(frameSpan(pair, w, h), w / h)
    for (const p of pair) {
      const q = project(camera, p)
      const x = q.x * w,
        y = q.y * h
      assert.ok(x > 60 && x < w - 60 && y > 80 && y < h - (h <= 500 ? 95 : w <= 581 ? 181 : 135))
      // Sub-pixel differences can select a neighboring ground return.
      // A roof or tree in front of either end would be many metres higher.
      const hit = pickReturn(scan, camera, x, y, w, h, 1)
      assert.ok(hit && Math.abs(hit.y - p.y) < 0.3)
    }
  }
})
