import { exit, level, link, room, cab } from './plan.js'

// Match the outer frame, the narrow low window and the two-storey
// projecting bay in student-tower.js. The top level has its own
// taller ceiling below the butterfly roof.
export function tower(f, L) {
  const id = L < 0 ? 'tower' : L === 0 ? 'lower-landing' : 'lift' + L
  const bay = L === 1 || L === 2
  const H = L === 3 ? 225.345 - f.base : f.height
  const windows = (edge, start, end) => {
    if (edge.dz < 0.99 || edge.x < -0.5 || L < 0 || bay) return false
    return [
      {
        mid: (end - start) / 2,
        width: L === 0 ? 2.316 : 2.91,
        base: L === 0 ? 0.906 : 220.634 - f.base,
        head: L === 0 ? 3.202 : H - 0.055,
        columns: L === 0 ? 2 : 4,
        rails: L === 0 ? [] : [223.424, 223.817, 224.857].map((y) => y - f.base),
      },
    ]
  }
  // The fire-alarm drawings separate a shallow lift lobby from a
  // walled northern dogleg. The enclosed span south of the lobby
  // carries the lifts, not another public sitting room.
  const north = -1.756,
    south = 1.756,
    back = -7.108,
    east = -0.44
  const fit = [back, north, east, south]
  const wing = L > 0 ? 3.603 : south
  const outline =
    L < 0
      ? fit
      : L === 0
        ? [-9.56, north, east, south]
        : [
            [-9.56, -wing],
            [back, -wing],
            [back, north],
            [east, north],
            [east, south],
            [back, south],
            [back, wing],
            [-9.56, wing],
          ]
  const step = 'tower-stair-' + f.label.toLowerCase()
  const shared = { stack: 'public-tower', height: H, lamps: false }
  room(f, step, 'Tower stair', 'tower-stair', [back, -5.44, east, north], {
    ...shared,
    windows: false,
    stair: true,
    floor: 'stone #a59e90',
    wall: 'plaster #dedcd4',
    ceiling: 'plaster #e9e4d9',
    keywords: 'switchback staircase steps',
  })
  room(f, id, L < 0 ? 'Glass tower' : 'Tower landing', L < 0 ? 'glassTower' : 'tower', outline, {
    ...shared,
    fit,
    windows,
    floor: 'stone #aba18f',
    keywords: 'lift elevator hall lobby',
    ceiling: L === 3 ? 'deck #b77239' : 'plaster #efece4',
  })
  // FA-3, 2nd floor. One clear gap at the east end of the south
  // partition, roughly 95/380 of the lobby length back from the glass.
  cab(f, id, [-3.538, south, -0.738, 4.543], [-2.138, south, Math.PI, 1.202])
  const opening = link(f, id, step, 1.213, [-6.124, north], 'door')
  opening.finish = 'metal #797c7a'
  if (L < 0) exit(f, id, -0.44, 0, 2.124, { id: 'court', clear: 2.18, transom: { columns: 2, rails: [] } })
  if (bay) {
    const depth = 1.437
    room(f, id + '-bay', 'Courtyard overlook', 'towerBay', [-0.44, -1.756, -0.44 + depth, 1.756], {
      stack: 'public-tower',
      lamps: false,
      ceiling: 'plaster #efece4',
      windows: (e, a, b) => {
        const front = e.dz > 0.99
        const mid = (L === 1 ? 216.387 : 217.672) - f.base
        const outer = (L === 1 ? 214.334 : 218.503) - f.base
        const inner = (L === 1 ? 215.753 : 219.727) - f.base
        return [
          {
            mid: (b - a) / 2,
            width: b - a - 0.078,
            base: L === 1 ? 0.211 : 0.039,
            head: H - 0.046,
            columns: front ? 4 : 1,
            rails: front ? [mid] : [mid, outer],
            pairs: front ? [outer, inner] : null,
          },
        ]
      },
    })
    link(f, id, id + '-bay', 0, null, 'open')
  }
}
// The courtyard is nearly seven metres below the main dining floor.
// B1 is a partial level. The sizes of support spaces and their link
// with the public stair are illustrative and carry no room assignments.
export function lower(L) {
  const low = L < 0
  const f = level(
    low ? 'lower' : 'mezzanine',
    low ? 'B2' : 'B1',
    low ? 'Lower courtyard' : 'Intermediate landing',
    low ? 206.44 : 209.85,
    low ? 3.192 : 3.218,
    { main: low ? 'tower' : 'lower-landing', finish: 'stone #c7c1b4' },
  )
  tower(f, L)
  if (!low) {
    // The partial storey on FA-1 has an offset back wall under the
    // north side of the Student Center. The long access leg and the
    // division into walkable areas are an interpretation of the drawing.
    const opts = {
      windows: false,
      floor: 'sealed #a7a29c',
      wall: 'plaster #d5d2c9',
      basis: 'Estimated layout',
    }
    const service = { ...opts, lamps: false, ceiling: 'sealed #bab9b1' }
    const bay = (id, name, box, studentSpace, angle = 0) =>
      room(f, id, name, 'supportShop', box, { ...service, studentSpace, angle })
    const west = -23.65,
      bend = -17.291,
      spine = -16.271,
      right = -11.659,
      east = -9.56
    const back = -25.42,
      north = -20.18,
      elbow = -16.233,
      notch = -13.94,
      end = -8.244
    bay('service-hall', 'Lower hall', [right, north, east, 1.756], 'passage')
    bay('housekeeping', 'Stockroom', [bend, notch, right, end], 'stores', Math.PI / 2)
    bay('service-turn', 'Cross passage', [bend, elbow, right, notch], 'passage')
    bay('tower-stock', 'Supplies', [west, elbow, bend, notch], 'stores', Math.PI / 2)
    bay('tower-shop', 'Workroom', [west, north, spine, elbow], 'workroom', Math.PI / 2)
    bay('tower-plant', 'Plant room', [spine, north, right, elbow], 'plant')
    const split = -17.886
    bay('tower-supply', 'Supply room', [west, back, split, north], 'stores')
    bay('tower-maintenance', 'Maintenance', [split, back, right, north], 'plant')
    bay('tower-service', 'Service bay', [right, back, east, north], 'side')
    link(f, 'lower-landing', 'service-hall', 1.516, [-9.56, 0.02])
    link(f, 'service-hall', 'housekeeping', 1.258, [right, -11.058])
    link(f, 'service-hall', 'tower-service', 1.137)
    link(f, 'service-hall', 'service-turn', 0, null, 'open')
    link(f, 'service-hall', 'tower-plant', 1.179, [right, -17.131])
    link(f, 'service-turn', 'tower-stock', 1.405)
    link(f, 'tower-stock', 'tower-shop', 1.716, [-20.108, elbow])
    link(f, 'tower-shop', 'tower-supply', 1.422, [-20.203, north])
    link(f, 'tower-supply', 'tower-maintenance', 1.117, [split, -22.141])
  }
  return f
}
