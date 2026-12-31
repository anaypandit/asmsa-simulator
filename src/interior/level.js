import { cabInterior, liftStops } from './cab.js'
import { cicRoom } from './cic-rooms.js'
import { seligRoom } from './selig-rooms.js'
import { adminRoom } from './admin-rooms.js'
import { academicRoom } from './academic-rooms.js'
import { historical } from './history.js'
import { layersFor } from './stairs.js'
import { fitness } from './fitness.js'
import { workspaces } from './workspaces.js'
import { circulation } from './circulation.js'
import { community } from './community.js'
import { teaching } from './teaching.js'
import { workshopDetail } from './workshops.js'
import { bounds, frame, newModel, rectangle } from './model.js'
import { structure } from './shell.js'
import { navigation } from './walking.js'
import { residence } from './residence-rooms.js'
import { vault } from './vault.js'
import { galleryFlight } from './vault-stair.js'

// A floor is compiled only on demand. Switching rooms on that level
// preserves all meshes, spatial indices and the contact light map.
export function populate(floor, rooms, setup) {
  const model = newModel(floor)
  model.setup = setup
  structure(model, rooms)
  // Keep partition walls when objects on their far side are culled.
  for (const part of model.pieces) part.shell = true
  for (const part of model.panels) part.shell = true
  for (const room of rooms || floor.rooms) {
    const a = room.angle || 0
    const swap = Math.abs(Math.sin(a)) > 0.7
    // An L-shaped room may have an entrance notch or an attached
    // passage. Keep the furniture group on its usable rectangle.
    const fit = room.fit ? bounds(rectangle(...room.fit)) : room
    const w = swap ? fit.d : fit.w,
      d = swap ? fit.w : fit.d
    const f = frame(model, fit.x, fit.z, a, 0, room)
    if (room.kind === 'elevator') cabInterior(model, room)
    else if (room.kind === 'vault') vault(f)
    else if (room.kind === 'balcony') galleryFlight(f)
    else if (cicRoom(f, w, d, room.height)) continue
    else if (adminRoom(f, w, d, room.height)) continue
    else if (seligRoom(f, w, d, room.height)) continue
    else if (residence(f, w, d, room.height)) continue
    else if (community(f, w, d, room.height)) continue
    else if (academicRoom(f, w, d, room.height)) continue
    else if (circulation(f, w, d, room.height)) continue
    else if (workspaces(f, w, d, room.height)) continue
    else if (teaching(f, w, d, room.height)) continue
    else if (room.kind.startsWith('hist-')) historical(f, w, d, room.height)
    else if (room.kind.startsWith('wc-')) fitness(f, w, d, room.height)
    else if (room.kind.startsWith('ws-')) workshopDetail(f, w, d, room.height)
  }
  liftStops(model, rooms || floor.rooms)
  return model
}
// Keep only lightweight wayfinding data for floors viewed on the map.
// The stair crossing closures retain scene references, so omit them here.
const regularPlans = new WeakMap()
// Alternate footprints get independent diagram caches. A walk on a
// different floor may still carry the earlier layout's share link.
const eventPlans = new Map(['luncheon', 'ensemble', 'reception'].map((k) => [k, new WeakMap()]))
export function wayfinding(floor, known, setup = known?.setup) {
  const guides = eventPlans.get(setup) ?? regularPlans
  if (guides.has(floor)) return guides.get(floor)
  const model = known || populate(floor, undefined, setup)
  const stairs = model.stairs.map(
    ({
      room,
      sign,
      w,
      steps,
      straight,
      lastOnLanding,
      terminal,
      travel,
      treads,
      foot,
      turn,
      base,
      start,
      heading,
      middle,
    }) => ({
      room,
      sign,
      w,
      // A straight flight includes the two floor edges among its risers.
      steps: straight || lastOnLanding ? steps - 1 : steps,
      travel,
      treads,
      ...(terminal
        ? {
            additional: {
              w,
              heading,
              steps: terminal.steps - 1,
              treads: terminal.run,
              start: terminal.start,
              localOnly: true,
            },
          }
        : {}),
      foot,
      turn,
      base,
      start,
      heading,
      middle,
    }),
  )
  const actions = model.actions.filter((a) => a.kind !== 'exit')
  // Furniture footprints on the enlarged diagram use the same obstacles
  // as walking. Do not retain the scene graph or the navigation grid.
  const furniture = model.obstacles
    .filter((o) => !['wall', 'exit', 'rail'].includes(o.kind) && o.bottom < 1.98)
    .map(({ x, z, w, d, a, h }) => ({ x, z, w, d, a, h }))
  const data = { stairs, actions, furniture }
  guides.set(floor, data)
  return data
}

export function buildLevel(floor, setup) {
  const model = populate(floor, undefined, setup)
  wayfinding(floor, model)
  const nav = navigation(model)
  // Only visible portions of neighbouring levels share the active scene.
  // Their collision surfaces switch at the turn of the stairs.
  const layers = floor.viewOf ? [{ floor: floor.viewOf }] : layersFor(floor)
  model.beyond = []
  for (const layer of layers) {
    const offset = layer.floor.base - floor.base
    const adjacent = populate(layer.floor, layer.rooms, setup)
    if (floor.viewOf) {
      // A balcony is a different walking plane in the same room. Keep
      // the full hall's lighting domain, including seats under the rail.
      const { floor, lights, windows, shadows, obstacles } = adjacent
      model.lightSpace = { floor, lights, windows, shadows, obstacles }
    }
    model.beyond.push({
      offset,
      lights: adjacent.lights,
      windows: adjacent.windows,
      source: layer.floor.id,
      owner: layer.rooms?.[0].stack,
      seats: adjacent.seats,
    })
    for (const key of ['pieces', 'panels']) {
      for (const part of adjacent[key]) {
        part.y += offset
        part.layer = layer.floor.id
        part.owner = layer.rooms?.[0].stack
        model[key].push(part)
      }
    }
    for (const p of adjacent.polygons)
      model.polygons.push({
        ...p,
        layer: layer.floor.id,
        vertices: p.vertices.map(([x, y, z]) => [x, y + offset, z]),
      })
  }
  return { model, nav }
}
