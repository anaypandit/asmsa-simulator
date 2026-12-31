import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import { avatar, choices } from '../src/avatar.js'
import { closeFaces } from '../src/character-detail.js'
import { portrait } from '../src/character-head.js'
import { tailor } from '../src/character-mesh.js'
import { skeleton } from '../src/character-rig.js'
import { seatedActor } from '../src/interior/visitors-pose.js'

test('Turning a head exposes no bare patches above either temple at any detail level', () => {
  const material = new T.MeshBasicMaterial({ side: T.DoubleSide })
  const ray = new T.Raycaster()
  ray.far = 0.2
  for (const level of ['compact', 'near', 'wardrobe']) {
    for (const style of [0, 1, 2]) {
      const fabric = tailor(level === 'compact')
      const rig = skeleton(fabric)
      portrait(
        { ...fabric, visitor: level === 'near' },
        rig,
        {
          Skin: { color: '#fff', finish: 1 },
          Hair: { color: '#111', finish: 2 },
        },
        style,
      )
      const g = fabric.geometry()
      const mesh = new T.Mesh(g, material)
      // Trace toward the head axis. Include the scalp beneath the hair
      // and stop at the axis to exclude the far side of the head.
      for (const degrees of [69, 75, 81, 90]) {
        for (const s of [-1, 1]) {
          const a = T.MathUtils.degToRad(s * degrees)
          const direction = new T.Vector3(-Math.sin(a), 0, -Math.cos(a))
          for (const y of [1.684, 1.695, 1.711]) {
            ray.set(new T.Vector3(0, y, 0.005).addScaledVector(direction, -0.2), direction)
            const layers = ray.intersectObject(mesh).map(({ face }) => g.attributes.finish.getX(face.a))
            assert.ok(layers.includes(1))
            assert.equal(layers[0], 8 + style, [level, style, s * degrees, y].join(' '))
          }
        }
      }
      g.dispose()
    }
  }
  material.dispose()
})

function checkDye(g, style, hair) {
  const { finish, color } = g.attributes
  const pigment = new T.Color(hair)
  const seen = new Set()
  for (const i of g.index.array.subarray(0, g.drawRange.count)) {
    const tag = finish.getX(i)
    if (tag !== 2 && tag < 8) continue
    if (seen.has(tag)) continue
    seen.add(tag)
    const light = color.getX(i) / pigment.r
    assert.ok(light > 0)
    assert.ok(Math.abs(color.getY(i) - light * pigment.g) < 1e-5)
    assert.ok(Math.abs(color.getZ(i) - light * pigment.b) < 1e-5)
  }
  assert.deepEqual(seen, new Set([2, 8 + style]))
}

test('Hair and brows retain their dye when changing cut or switching a visitor to close detail', () => {
  const { root, customize } = avatar()
  for (const cut of [2, 1, 0]) {
    for (const Hair of [2, 1]) {
      customize({ cut, Hair })
      checkDye(root.geometry, cut, choices.Hair[Hair])
    }
  }
  root.geometry.dispose()
  root.skeleton.dispose()
  root.material.dispose()
  const fabric = tailor(true)
  const actors = Array.from({ length: 6 }, (_, i) => seatedActor(fabric, i, 0, true))
  const { mesh } = fabric.finish(new T.MeshBasicMaterial())
  const show = closeFaces(mesh, actors, 1)
  const eye = new T.PerspectiveCamera(55, 1.44, 0.02, 100)
  eye.position.set(0, 1.62, 2)
  for (const [i, { rig }] of actors.entries()) {
    assert.equal(show(1 << i, eye), 1 << i)
    const g = mesh.getObjectByName('Nearby faces').geometry
    checkDye(g, rig.portrait.style, rig.portrait.hair)
    assert.ok(g.drawRange.count / 3 < 15000)
  }
  mesh.geometry.dispose()
  mesh.skeleton.dispose()
  mesh.material.dispose()
})
