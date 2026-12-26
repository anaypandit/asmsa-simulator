import { wingPlan, wingWindows } from '../wing-bays.js'
import { exit, link, room } from './plan.js'

const { west, stair, stairEnd, loungeEnd, jog, seam, east } = wingPlan

// West elevation. Use the three unequal lights in court-ends.js, with
// their alternating cross rails and the separate narrow stair strip.
function endGlass(f, s, L) {
  const shift = s < 0 ? 0 : -0.116
  const rib = 16.421 + shift,
    middle = 18.003 + shift,
    end = 19.377 + shift
  const steps = s < 0 ? 22.344 : 22.239
  const side = [215.239, 218.149, 221.243]
  const panes = [
    [s < 0 ? 14.73 : 14.837, rib - 0.096, side],
    [rib + 0.096, middle, [214.41, 216.46, 219.283, 222.47]],
    [middle, end, side],
  ]
  if (L > 1) panes.push([end, 20.847 + shift, side])
  return (e, start) => {
    if (Math.abs(e.dz) < 0.99) return false
    const enclosure = Math.abs(e.x - stair) < 0.01
    if (!enclosure && Math.abs(e.x - west) > 0.01) return false
    if (enclosure && L === 1) return false
    const lights = enclosure ? [[steps - 0.67, steps + 0.67, [217.03, 220.23]]] : panes
    return lights.map(([a, b, cross]) => ({
      mid: (s * (a + b) * 0.5 - e.z) / e.dz - start,
      width: b - a,
      style: 'black',
      columns: 1,
      base: 0.048,
      head: Math.min(f.height - 0.04, (enclosure ? 223.375 : 223.328) - f.base),
      rails: (enclosure ? cross : [...cross, 217.32, 220.296]).map((y) => y - f.base),
    }))
  }
}

// The two long walls slide past one another at the jog. Intersect
// the shared façade openings with each room's exposed edge.
function sideGlass(f, L, inner, outer, near, far) {
  const facades = [
    [inner, wingWindows(false, false, L)],
    [outer, wingWindows(false, true, L)],
    [near, wingWindows(true, false, L)],
    [far, wingWindows(true, true, L)],
  ]
  return (e, start, end) => {
    if (Math.abs(e.dx) < 0.99) return false
    const wall = facades.find(([v]) => Math.abs(v - Math.abs(e.z)) < 0.01)
    if (!wall) return false
    const panes = []
    for (const { x, width, low, high, columns, rails, lounge } of wall[1]) {
      const mid = (x - e.x) / e.dx - start
      if (mid <= 0 || mid >= end - start) continue
      panes.push({
        mid,
        width,
        base: low - f.base,
        head: high - f.base,
        columns,
        rails: rails.map((y) => y - f.base),
        style: lounge ? 'black' : 'blind',
      })
    }
    return panes
  }
}

// Model each wing in increasing distance from the court. Widths of
// the two corridors and the shared rooms follow the published outlines.
// Private rooms are anonymous examples with illustrative fittings.
export function wing(f, L, s) {
  const north = s < 0
  const side = north ? 'North' : 'South'
  const slug = (north ? 'n' : 's') + L
  const place = (x, v) => [x, s * v]
  const add = (id, name, kind, a, b, c, d, extra = {}) =>
    room(f, slug + id, name, kind, [a, north ? -d : c, b, north ? -c : d], extra)
  const join = (from, to, w, at, style) => link(f, slug + from, slug + to, w, at, style)

  const inner = north ? 13.55 : 13.67,
    outer = north ? 26.85 : 26.98
  const near = north ? 12.09 : 12.24,
    far = north ? 25.42 : 25.57
  const westNear = north ? 19.37 : 19.26,
    westFar = north ? 20.956 : 20.84
  const mid = (near + far) / 2,
    eastNear = mid - 0.797,
    eastFar = mid + 0.797
  const turnNear = eastNear + (L === 3 ? 0.34 : 0)
  const windows = sideGlass(f, L, inner, outer, near, far)
  const endWindows = endGlass(f, s, L)
  const facesHall = north ? Math.PI : 0
  const hall = { windows: false, wing: true, floor: 'stone #a49e8e' }
  add('walk', side + ' wing', 'corridor', seam, east, eastNear, eastFar, hall)
  add('turn', side + ' landing', 'corridor', jog, seam, turnNear, westFar, hall)
  add('end', side + ' hall', 'corridor', west, jog, westNear, westFar, { ...hall, windows: endWindows })
  join('walk', 'hub', 0, null, 'open')
  join('walk', 'turn', 0, null, 'open')
  join('turn', 'end', 0, null, 'open')

  add('lounge', side + ' lounge', 'lounge', west, loungeEnd, inner, westNear, {
    angle: facesHall,
    windows: (e, a, b) => (Math.abs(e.dz) > 0.99 ? endWindows(e, a) : windows(e, a, b)),
    lamps: false,
    endLounge: true,
    ceiling: 'plaster #efe4d1',
    floor: 'wood #ab8562',
  })
  join('end', 'lounge', 1.36, place(west + 3.85, westNear), 'glass')
  add('stair', side + ' stair', 'wingStair', stair, stairEnd, westFar, outer, {
    angle: north ? 0 : Math.PI,
    stack: side + ' stair',
    stair: true,
    lamps: false,
    windows: endWindows,
  })
  join('end', 'stair', 1.202, place(west + 0.802, westFar))
  if (L === 1) {
    const transom = { style: 'black', columns: 1, rails: [], head: f.height - 0.04 }
    exit(f, slug + 'end', west, north ? -20.177 : 20.061, 1.112, {
      id: slug + 'west',
      clear: 2.114,
      transom,
    })
    exit(f, slug + 'stair', stair, north ? -22.344 : 22.239, 1.157, {
      id: slug + 'steps',
      clear: 2.114,
      transom,
    })
  }

  // The typical cross section goes from the two closets at the
  // windows to the shower and WC, then through the two side doors to
  // the twin basins against the corridor. The larger outer bays and the
  // single at the turn have a different footprint. Plans, pp. 27–29.
  function suite(key, hall, ax, bx, front, back, single = 0) {
    const jogRoom = single === -1
    const pivot = single === 1 ? ax : jogRoom ? bx : (ax + bx) / 2
    const wall = jogRoom ? back : front
    const other = jogRoom ? front : back
    const dir = Math.sign(other - wall)
    const depth = Math.abs(front - back)
    const bathDepth = jogRoom ? Math.min(3.02, depth - 1.694) : single ? 3.249 : depth - 2.021
    const bend = wall + dir * bathDepth
    const bath = single === 1 ? 'wi0bath' : jogRoom ? 'jogbath' : key + 'bath'
    const width = jogRoom ? 2.244 : single ? 2.537 : 2.566
    const recess = single ? width : width / 2
    const angle = dir * s > 0 ? Math.PI : 0
    const entry = single ? Math.min(1.356, bathDepth - 1.518) : 1.512
    add(
      bath,
      single ? 'Bath' : 'Shared bath',
      'bath',
      pivot - (width / 2) * (1 - single),
      pivot + (width / 2) * (1 + single),
      Math.min(wall, bend),
      Math.max(wall, bend),
      {
        compact: true,
        windows: jogRoom ? windows : false,
        angle,
        shared: !single,
        staff: jogRoom,
        floor: 'stone #dfdcd4',
      },
    )
    for (const k of single ? [single] : [-1, 1]) {
      const outside = k === -1 ? ax : bx
      const id = single ? key : key + (k === -1 ? 'a' : 'b')
      const pts = [
        place(outside, wall),
        place(pivot + recess * k, wall),
        place(pivot + recess * k, bend),
        place(pivot, bend),
        place(pivot, other),
        place(outside, other),
      ]
      if (-k * s * dir < 0) pts.reverse()
      const mirror = k * (s * dir > 0 ? -1 : 1)
      room(f, slug + id, jogRoom ? 'Single room' : 'Twin room', 'bedroom', pts, {
        floor: 'wood #b29677',
        windows,
        compact: true,
        angle,
        mirror,
        recess,
        closetDepth: depth - bathDepth,
        staff: jogRoom,
        pair: key,
      })
      const door = single ? 1.22 : 1.224
      join(hall, id, 0.965, place(pivot + k * (recess + door), front))
      join(id, bath, 0.934, place(pivot + k * recess, wall + entry * dir), 'frame')
    }
  }

  const halfway = (stairEnd + jog) / 2
  suite('wo1', 'end', stairEnd, halfway, westFar, outer)
  suite('wo2', 'end', halfway, jog, westFar, outer)
  suite('wi0a', 'end', loungeEnd, halfway, westNear, inner, 1)
  suite('wi1', 'end', halfway, jog, westNear, inner)
  for (let i = 0; i < 3; i++) {
    const a = seam + ((east - seam) * i) / 3,
      b = seam + ((east - seam) * (i + 1)) / 3
    suite('ei' + i, 'walk', a, b, eastNear, near)
    suite('eo' + i, 'walk', a, b, eastFar, far)
  }

  // On the third floor the common room switches sides with the wider
  // bay. The handbook describes laundry on every floor. Its position
  // beside this common room is an approximation.
  const laundry = { floor: 'rubber #797875', windows }
  if (L === 3) {
    suite('wi0b', 'turn', jog, seam, turnNear, inner, -1)
    const wall = jog + 3.1
    add('quiet', 'Quiet common', 'study', jog, wall, westFar, outer, {
      floor: 'wood #ab8562',
      angle: north ? 0 : Math.PI,
      windows,
      wingLiving: true,
    })
    add('laundry', 'Laundry', 'laundry', wall, seam, westFar, outer, {
      ...laundry,
      angle: (s * Math.PI) / 2,
    })
    join('turn', 'quiet', 1.16)
    join('turn', 'laundry', 1.12, place((wall + seam) / 2 + s * 0.28, westFar))
  } else {
    suite('wi0b', 'turn', jog, seam, westFar, outer, -1)
    const wall = jog + 3.966
    add('laundry', 'Laundry', 'laundry', jog, wall, inner, turnNear, { ...laundry, angle: facesHall })
    add('quiet', 'Supplies', 'ag-stock', wall, seam, inner, turnNear, {
      floor: 'rubber #797875',
      windows: false,
      angle: facesHall,
    })
    join('turn', 'laundry', 1.12, place((jog + wall) / 2 + s * 0.47, turnNear))
    join('turn', 'quiet', 1.04)
  }
}
