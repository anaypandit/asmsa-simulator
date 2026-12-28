import test from 'node:test'
import assert from 'node:assert/strict'
import { Object3D } from 'three'
import { cartMass, springRate, span, trackSample, moveLab } from '../src/interior/cart-motion.js'
import { indoorViews, photoPlace } from '../src/interior/viewpoints.js'

const shot = indoorViews.find((s) => s.code === 'physics')
const { model, nav, room } = photoPlace(shot)
const track = model.instrument
const close = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) < tol, a + ' differs from ' + b)

test('The 243 g instrument, plotted trace and timeline share the same ideal two-spring motion', () => {
  assert.equal(cartMass, 0.243)
  close(trackSample(0.5).x, 0.247)
  close(trackSample(1.5).x, -0.247)
  close(trackSample(0.5).force, -0.59239, 0.00005)
  const energy = (cartMass * trackSample(0).v ** 2) / 2
  for (let i = 0; i <= span * 50; i++) {
    const t = i / 50,
      h = 0.000001
    const { x, v, a, force } = trackSample(t)
    close(force, cartMass * a)
    close(force, -2 * springRate * x)
    close((cartMass * v * v) / 2 + springRate * x * x, energy)
    close((trackSample(t + h).x - trackSample(t - h).x) / (2 * h), v, 1e-8)
    close((trackSample(t + h).v - trackSample(t - h).v) / (2 * h), a, 1e-8)
    close(x, trackSample(t + span).x)
  }
})

test('Both coils stay pinned to the track and follow the cart, including at the direction changes', () => {
  const moving = model.pieces.filter((p) => p.experiment)
  const parts = [...new Set(moving.map((q) => q.experiment))].map((p) => [new Object3D(), p])
  assert.deepEqual(parts.map(([, p]) => p.kind).sort(), ['cursor', 'mass', 'spring', 'spring'])
  assert.ok(moving.every((p) => p.room === room.id))
  const block = moving.find((q) => q.w === 0.15 && q.kind === 'soft')
  close(block.x, track.x)
  close(block.z, track.z)
  const wheels = moving.filter((q) => q.w === 0.0204)
  assert.equal(wheels.length, 4)
  for (const wheel of wheels) close(wheel.y - 0.0102, track.y)
  for (const t of [0, 4, 0.5, 0.71, 1, 1.5, 5.082, span, 0]) {
    moveLab(parts, t)
    const { x } = trackSample(t)
    for (const [mesh, p] of parts) {
      const shift = mesh.position
      if (p.kind === 'mass') {
        close(shift.x, x)
        assert.ok(Math.abs(x) + block.w / 2 < 0.56)
      } else if (p.kind === 'spring') {
        assert.ok(mesh.scale.x > 0)
        const pin = track.x + p.side * 0.559
        close(p.axis, pin)
        close(pin * mesh.scale.x + shift.x, pin)
        const hitch = track.x + p.side * 0.084
        close(hitch * mesh.scale.x + shift.x, hitch + x)
      } else {
        const dx = 0.801 * p.w * (t / span - 0.4)
        close(shift.x, dx * Math.cos(p.a))
        close(shift.z, -dx * Math.sin(p.a))
      }
    }
  }
  for (const [mesh] of parts) mesh.visible = false
  const before = parts.map(([m]) => m.position.clone())
  moveLab(parts, 0.5)
  parts.forEach(([m], i) => assert.ok(before[i].equals(m.position)))
})

test('Six usable stations leave the door and approach to the working cart clear', () => {
  const panels = model.panels.filter((p) => p.room === room.id)
  assert.equal(panels.filter((p) => p.key === 'cart-scale').length, 6)
  assert.equal(panels.filter((p) => p.key === 'lab-keys').length, 6)
  assert.equal(panels.filter((p) => p.key === 'cart-graph' || p.key === 'cart-phase').length, 6)
  assert.equal(model.seats.filter((p) => p.room === room.id && p.style === 'lab').length, 12)
  assert.equal(room.id, 'a4-physics-6')
  assert.equal(track.room, room.id)
  assert.equal(nav.open(track.x, track.z), false)
  const enter = nav.targets.get(room.id)
  const photo = { x: shot.pose[0], z: shot.pose[2] }
  for (const p of [enter, photo]) {
    assert.ok(Math.hypot(p.x - track.x, p.z - track.z) < 2.67)
    assert.ok(nav.open(p.x, p.z))
    assert.ok(nav.route(p, nav.targets.get('a4-out')).length)
  }
  const { x, z } = model.openings.find((o) => o.to === room.id)
  assert.ok(nav.canWalk({ x: x - 0.5, z }, { x: x + 0.5, z }, 0.31))
})
