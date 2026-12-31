import { alignThreshold, thresholdView } from '../automatic-door.js'
import { setViewpoint, indoorEyeHeight } from '../viewpoints.js'
import { visitors } from './visitors.js'
import { peopleLight } from './people-light.js'
import { optics } from './optics.js'
import * as T from 'three'
import { world } from '../layout.js'
import { datum } from '../elevation.js'
import { cameraRay } from '../camera.js'
import { avatar } from '../avatar.js'
import { paint } from '../paint.js'
import { assembly, roomEnvironment } from './scene.js'
import { roomAt, clamp } from './model.js'

import { hiddenShell } from './visibility.js'
// The outside view and interior share a perspective matrix. Render the
// surroundings from that eye point without the enclosing exterior, then
// clear only depth before rendering the room's surfaces and real openings.
export function outsideEye(cam, inner, place) {
  const { building, floor } = place
  const { axis } = building
  const [x, z] = world(axis, inner.position.x, inner.position.z)
  cam.position.set(x, inner.position.y + floor.base - datum, z)
  cam.rotation.set(inner.rotation.x, inner.rotation.y + axis.a, inner.rotation.z, 'YXZ')
  cam.fov = inner.fov
  cam.aspect = inner.aspect
  if (inner.view?.enabled) {
    cam.view ??= {}
    Object.assign(cam.view, inner.view)
  } else if (cam.view) cam.view.enabled = false
  cam.updateProjectionMatrix()
  return hiddenShell(building.id, inner.position)
}
export function indoorView(renderer, compact, prefs) {
  const eye = new T.PerspectiveCamera(66, 1, 0.038, 184)
  const actor = avatar()
  const light = peopleLight()
  light.attach(actor.root.material)
  const people = visitors(compact, light)
  // The mirror target has no depth resolve for analytic shoe shadows.
  // Keep a low-resolution approximation only in that reflected view.
  const contact = new T.Mesh(
    new T.PlaneGeometry(1.46, 1.18),
    new T.MeshBasicMaterial({
      depthWrite: false,
      transparent: true,
      map: paint(64, 64, (g) => {
        const fill = g.createRadialGradient(32, 32, 0, 32, 32, 32)
        fill.addColorStop(0, '#181415ab')
        fill.addColorStop(0.61, '#1513133b')
        fill.addColorStop(1, '#19161500')
        g.fillStyle = fill
        g.fillRect(0, 0, 64, 64)
      }),
    }),
  )
  contact.visible = false
  contact.rotation.x = -Math.PI / 2
  const target = new T.Vector3(),
    dir = new T.Vector3()
  const env = roomEnvironment(renderer)
  let pass
  const route = new T.InstancedMesh(
    new T.CylinderGeometry(0.067, 0.067, 0.009, 12),
    new T.MeshBasicMaterial({ color: '#ffc14b' }),
    450,
  )
  route.frustumCulled = false
  let exterior = true,
    photograph = false
  let stage,
    entrance,
    current,
    previousRoute,
    zoom = 3,
    retreated = false,
    smooth = 0,
    markerX = 0,
    markerZ = 0
  function dropLevel() {
    if (!stage) return
    light.use(null)
    stage.dispose()
    current = stage = null
    previousRoute = null
  }
  // Crossing a landing can reuse the same color, depth and lighting
  // targets. Release those buffers on leaving the building.
  function release() {
    dropLevel()
    pass?.dispose()
    pass = null
  }
  function dispose() {
    release()
    env.dispose()
    people.dispose()
    actor.root.skeleton.dispose()
    actor.root.geometry.dispose()
    actor.root.material.dispose()
    contact.material.map.dispose()
    for (const mesh of [contact, route]) {
      mesh.geometry.dispose()
      mesh.material.dispose()
    }
    route.dispose()
  }
  function camera(place, dt, time, aspect, environment, shot, crop, frame, timed, minute) {
    const { model, nav, p, eyeMode, trail } = place
    photograph = Boolean(shot)
    const changedRoom = model !== current
    if (changedRoom) {
      dropLevel()
      current = model
      entrance = model.openings.find((d) => d.automatic)
      pass ??= optics(renderer, compact)
      stage = assembly(model, compact, env, pass.outdoor, nav)
      light.use(stage.uniforms)
      stage.scene.add(actor.root, contact, route)
      actor.customize(prefs)
      zoom = place.zoom
      smooth = nav.upright(p.x, p.z)
    }
    const y = nav.upright(p.x, p.z)
    smooth +=
      prefs.reduced || Math.abs(y - smooth) > 0.32 ? y - smooth : (y - smooth) * (1 - Math.exp(-dt * 17))
    const rot = p.pitch
    const approach =
      entrance &&
      !shot &&
      !frame &&
      thresholdView(p.x - entrance.x, p.z - entrance.z, p.yaw, place.zoom, true)
    if (!shot && eye.view?.enabled) eye.clearViewOffset()
    eye.aspect = aspect
    eye.fov = eyeMode
      ? T.MathUtils.radToDeg(
          2 * Math.atan(Math.tan(T.MathUtils.degToRad(aspect < 0.86 ? 39 : 33)) / place.lensZoom),
        )
      : aspect < 0.86
        ? 78
        : 68
    eye.updateProjectionMatrix()
    actor.root.visible = !eyeMode && !shot
    if (changedRoom || eyeMode) retreated = false
    if (shot) setViewpoint(eye, shot, crop)
    else if (place.experiment) {
      // Keep the cart over the open part of the view, above the
      // scrubber. Portrait views look farther down the length of the rail.
      const tall = aspect < 0.94
      const track = place.model.instrument
      if (tall) eye.position.set(track.x + 0.904, track.y + 0.871, track.z + 0.414)
      else eye.position.set(track.x + 0.278, track.y + 0.559, track.z + 0.756)
      eye.fov = tall
        ? Math.min(89, (2 * Math.atan(0.378 / aspect) * 180) / Math.PI)
        : Math.max(44, Math.min(77, (2 * Math.atan(0.891 / aspect) * 180) / Math.PI))
      eye.lookAt(track.x, track.y, track.z)
      eye.setViewOffset(aspect, 1, 0, place.experiment.center, aspect, 1)
    } else if (eyeMode) {
      eye.position.set(p.x, smooth + indoorEyeHeight + p.jump, p.z)
      eye.rotation.set(-rot + 0.095, p.yaw + Math.PI, 0, 'YXZ')
      if (frame) {
        // Shift the room's vanishing point into the open part of the
        // screen. Keep the camera upright to preserve straight walls.
        const narrow = aspect < 0.86
        eye.fov = narrow ? Math.min(86, frame.fov + 18) : frame.fov
        const x = narrow ? 0 : -aspect * frame.shift
        eye.setViewOffset(aspect, 1, x, narrow ? frame.lower : 0, aspect, 1)
      }
    } else {
      const pivot = 1.092 + 0.209 * (1 - T.MathUtils.smoothstep(rot, -0.235, 0.21))
      target.set(p.x, smooth + pivot + p.jump * 0.68, p.z)
      cameraRay(p.yaw, clamp(rot, -0.235, 0.87), dir)
      let length = nav.cameraLength(target, dir, approach?.boom ?? place.zoom)
      // A moving cab is temporarily an enclosed room. Keep a trailing
      // camera on the passenger side even when facing the rear mirror.
      if (place.ride && place.room.elevator) {
        const e = place.room.elevator,
          s = Math.sin(e.yaw),
          c = Math.cos(e.yaw)
        const outward = dir.x * s + dir.z * c
        if (outward > 0) {
          const margin = (e.x - target.x) * s + (e.z - target.z) * c - 0.227
          length = Math.min(length, Math.max(0.025, margin / outward))
        }
      }
      zoom = Math.min(length, zoom + dt * 7.35)
      // A nearer shoulder pivot keeps a visible figure under low beams.
      // At the last metre ease into the same position as walking at eye
      // level. The wider threshold on portrait screens keeps a sightline
      // beside the backpack. Leave a small deadband to avoid flashing
      // the figure on alternate treads.
      const retreat = 1.194 + 0.228 * (1 - T.MathUtils.smoothstep(aspect, 0.53, 1.12))
      const amount = T.MathUtils.smoothstep(zoom, retreat * 0.52, retreat + 0.08)
      // Fade over time so a wall holding the camera at a fixed distance
      // cannot leave a stippled silhouette in the middle of the room.
      const fade = actor.coverage
      const shift = changedRoom || prefs.reduced || zoom < retreat * 0.87 ? 1 : dt * 9.8
      retreated = zoom < retreat + (retreated ? 0.159 : 0)
      fade.value = retreated ? Math.max(0, fade.value - shift) : Math.min(1, fade.value + shift)
      actor.root.visible = actor.coverage.value > 0.01
      eye.position.copy(target).addScaledVector(dir, zoom * amount)
      eye.position.y += (indoorEyeHeight - pivot + 0.32 * p.jump) * (1 - amount)
      eye.rotation.set(-rot + 0.064 + 0.031 * (1 - amount), p.yaw + Math.PI, 0, 'YXZ')
    }
    if (approach)
      alignThreshold(eye, approach, 0, rot, smooth + indoorEyeHeight + p.jump, eyeMode ? place.lensZoom : 1)
    // Rebuild the trail only after turning a corner. Drop markers that
    // have passed the walker along the current segment.
    if (!trail?.length) {
      route.count = 0
      previousRoute = null
    } else if (previousRoute !== trail[0] || Math.hypot(markerX - p.x, markerZ - p.z) > 0.4) {
      previousRoute = trail[0]
      markerX = p.x
      markerZ = p.z
      let from = p,
        offset = 0.31
      route.count = 0
      const m = new T.Matrix4()
      for (const to of trail) {
        const dx = to.x - from.x,
          dz = to.z - from.z,
          d = Math.hypot(dx, dz)
        while (offset < d && route.count < 450) {
          const x = from.x + (dx * offset) / d,
            z = from.z + (dz * offset) / d
          route.setMatrixAt(route.count++, m.makeTranslation(x, nav.upright(x, z) + 0.035, z))
          offset += 0.59
        }
        from = to
        offset -= d
      }
      route.instanceMatrix.needsUpdate = true
    }
    stage.relight(renderer, place.building.axis, environment, p, timed)
    stage.doors.update(p, eye, dt, prefs.reduced, place.ride)
    pass.contacts.clear()
    const occupied = prefs.walkers && !prefs.reduced && !place.experiment
    people.update(stage.scene, place, eye, time, occupied, pass.contacts)
    const labTime = place.experiment?.at ?? (prefs.reduced || photograph ? 4 : (time + 4) % 10)
    exterior = stage.update(eye, stage.reflectors, minute, labTime)
    if (!eyeMode || (!photograph && stage.reflectors?.visible())) {
      contact.position.set(p.x, y + 0.027, p.z)
      contact.material.opacity = Math.max(0.2, 1 - p.jump)
      actor.root.position.set(p.x, y + p.jump, p.z)
      actor.root.rotation.y = eyeMode ? p.yaw : p.face
      const c = Math.cos(actor.root.rotation.y),
        s = Math.sin(actor.root.rotation.y)
      actor.animate(
        time,
        p.gait,
        p.jump,
        prefs.reduced,
        (u, v) => nav.upright(p.x + c * u + s * v, p.z - s * u + c * v) - y,
      )
    }
    if (actor.root.visible) pass.contacts.player(actor, p, y)
    pass.begin(environment, time, photograph, timed, eye, occupied)
    return eye
  }
  function draw(backdrop) {
    if (stage.reflectors?.visible()) {
      const visible = actor.root.visible,
        fade = actor.coverage.value
      try {
        actor.root.visible = contact.visible = !photograph
        actor.coverage.value = 1
        stage.reflectors.draw(renderer, eye, backdrop)
      } finally {
        actor.root.visible = visible
        contact.visible = false
        actor.coverage.value = fade
      }
    }
    if (stage.sun.shadow.needsUpdate) renderer.shadowMap.needsUpdate = true
    pass.resolve(stage.scene, eye, stage.supports)
  }
  function pick(place, u, v) {
    const pos = eye.position
    const ray = new T.Vector3(u * 2 - 1, 1 - v * 2, 0.5).unproject(eye).sub(pos).normalize()
    if (ray.y >= -0.014) return
    const { nav, model } = place
    for (let t = 0.086; t <= 53; t += 0.054) {
      const x = pos.x + ray.x * t,
        z = pos.z + ray.z * t
      if (pos.y + t * ray.y <= nav.upright(x, z)) {
        if (roomAt(model.floor, x, z)) return { x, z }
        return
      }
      if (!roomAt(model.floor, x, z)) return
    }
  }
  return {
    camera,
    draw,
    release,
    dispose,
    pick,
    customize: actor.customize,
    visibleOutside: () => exterior,
  }
}
