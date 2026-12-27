import { bedroomWindow, cornerLight, studyProjection, studyWindow } from '../wing-bays.js'
import { rectangle, half } from './model.js'
import { room, link } from './plan.js'
import { wingHall } from './student-wing.js'

// Upper junctions of the residential wings and library, June 2024
// plans FA3 and FA4. v measures outward from the centre of the tower.
// The stagger of the two private baths reverses across the tower.
// Room uses and furniture in this model do not identify occupants.
const west = -23.65,
  east = -9.56,
  left = -17.706,
  right = -15.855
const screen = -14.438
const quiet = 'carpet #958e8b',
  stone = 'stone #a49e8e',
  tile = 'tile #d5d3c8',
  wood = 'wood #b29677'

export function upperBays(f, L, s, frontWindows, studyPanes) {
  const [cross, outer] = wingHall(s)
  const north = s < 0,
    slug = (north ? 'n' : 's') + L
  const side = north ? 'North' : 'South'
  const k = north ? 25.42 : 25.57
  const point = (x, v) => [x, s * v]
  const rect = (a, b, c, d) => [a, north ? -d : c, b, north ? -c : d]
  function add(id, name, kind, box, opts = {}) {
    let points
    if (Array.isArray(box[0])) {
      points = box.map(([x, v]) => point(x, v))
      if (north) points.reverse()
    } else points = rectangle(...rect(...box))
    return room(f, slug + id, name, kind, points, { windows: false, ...opts })
  }
  const join = (a, b, width, at, style) =>
    link(f, slug + a, slug + b, width, at ? point(...at) : null, style)
  const painted = (a, b, width, at) => {
    const l = join(a, b, width, at, 'door')
    l.finish = 'oak #c7945e'
    return l
  }
  const frame = (a, b, width, at) => join(a, b, width, at, 'frame')
  const open = (a, b) => join(a, b, 0, null, 'open')
  const avenue = L === 2 ? 'reading' : 'gallery'
  // The landing extends beyond the stair bulkhead as far as the
  // first bedroom wall. The narrow return has a full-height window.
  const shoulder = north ? 6.588 : 6.812
  add(
    'way',
    side + ' passage',
    'corridor',
    [
      [left, 5.64],
      [east, 5.64],
      [east, shoulder],
      [right, shoulder],
      [right, cross],
      [left, cross],
    ],
    {
      floor: stone,
      fit: rect(left, right, 5.64, cross),
      windows: frontWindows,
      // The short return is visible past the guard over the bookcases.
      stack: L === 3 ? 'library' : undefined,
      gallerySeat: L === 3 ? { x: east - 2.516, z: s * shoulder, side: s } : null,
    },
  )
  link(f, slug + 'way', avenue, 0, null, 'open')
  add('cross', side + ' cross hall', 'corridor', [west, screen, cross, outer], { floor: stone })
  open('way', 'cross')
  if (L === 2) {
    // A shelf run and a door are visible at both ends in the library
    // album. The early alarm sheet doesn't give these walls. The
    // end rooms and the depth left for them are interpretations.
    const end = 14.82
    const work = 'support'
    const monitor = (edge, a, b) => {
      if (edge.other?.id !== slug + work || Math.abs(edge.z + end) > 0.003 || edge.dx < 0.99 || b - a < 2)
        return false
      return [
        {
          mid: b - a - 0.766,
          width: 1.417,
          base: 0.132,
          head: 2.734,
          columns: 1,
          rails: [2.239],
          style: 'black',
        },
      ]
    }
    add('rear', north ? 'Reference desk' : 'Reading room', 'libraryAnnex', [west, left, 5.64, end], {
      interiorWindows: north ? monitor : null,
      windows: studyPanes,
      stack: 'library',
      lamps: false,
      ceiling: 'plaster #faf9f4',
      floor: 'carpet #999887',
    })
    add(
      work,
      north ? 'Library office' : 'Library workroom',
      north ? 'ag-office' : 'ag-stock',
      [west, left, end, cross],
      {
        floor: 'carpet #999887',
        angle: north ? 0 : Math.PI,
        studentSpace: north ? 'libraryOffice' : 'libraryStorage',
        keywords: 'Sugg library books processing',
        basis: 'Use estimated',
      },
    )
    const backDoor = painted('rear', work, 1.016, [left - (north ? 1.124 : 0.877), end])
    if (north) backDoor.transom = { head: 2.734, style: 'black', columns: 1, rails: [] }
    link(f, slug + 'rear', avenue, 0, null, 'open')
    const opening = join('way', 'rear', 1.182, [left, north ? 6.82 : 7.754], 'glass')
    opening.sidelight = { run: north ? -2.712 : 2.712, head: 2.734, columns: 2, rails: [2.227] }
  } else {
    // The third floor has a full suite and laundry facing the cross
    // hall in place of the reading room below. Its two beds in each
    // room use the same metre-scale furnishings as the long wings.
    const rearEnd = 14.164,
      turn = (rearEnd + 5.64) / 2
    const reach = west + 2.021,
      recess = 1.283
    add('rear-bath', 'Shared bath', 'bath', [reach, left, turn - recess, turn + recess], {
      angle: half,
      shared: true,
      compact: true,
      floor: 'stone #dfdcd4',
    })
    for (const j of [-1, 1]) {
      const id = j < 0 ? 'rear-a' : 'rear-b'
      const near = j < 0 ? 5.64 : rearEnd
      const notch = turn + j * recess
      const corners = [
        [west, near],
        [left, near],
        [left, notch],
        [reach, notch],
        [reach, turn],
        [west, turn],
      ]
      if (j > 0) corners.reverse()
      add(id, 'Twin room', 'bedroom', corners, {
        floor: wood,
        windows: studyPanes,
        angle: half,
        mirror: -s * j,
        recess,
        galleryPair: true,
        compact: true,
        closetDepth: 2.021,
        pair: slug + 'rear',
      })
      painted('way', id, 0.965, [left, notch + j * 1.213])
      frame(id, 'rear-bath', 0.934, [left - 1.518, notch])
    }
    add('laundry', 'Laundry', 'laundry', [west, -19.867, rearEnd, cross], {
      floor: 'rubber #898579',
      windows: studyPanes,
      angle: north ? Math.PI : 0,
      studentSpace: 'laundry',
    })
    add('linen', 'Utility closet', 'ag-stock', [-19.867, left, rearEnd, cross], {
      angle: north ? Math.PI : 0,
      floor: 'sealed #bab3a4',
      studentSpace: 'linen',
    })
    painted('cross', 'laundry', 1.069, [-20.648, cross])
    painted('way', 'linen', 1.09, [left, 15.226])
  }
  // Front rooms have a broad entry, a wardrobe recess and their own
  // bathroom instead of the common vanity in the middle of a pair.
  // In the north pair, the first bath touches the exterior wall.
  // Both southern sheets reverse the order and shorten that bath.
  const [in0, in1, out0, out1] = north ? [10.079, 11.784, 13.194, 14.483] : [10.171, 11.857, 12.839, 14.592]
  const px = north ? -12.761 : -12.855
  const dorm = {
    windows: frontWindows,
    floor: wood,
    compact: true,
    studentSpace: 'wide',
    keywords: 'wide duplex accessible plan private bath',
  }
  const bath = {
    floor: tile,
    studentSpace: 'wide-bath',
    keywords: 'bath shower wider suite',
    reverse: !north,
  }
  for (const first of [true, false]) {
    const near = first ? shoulder : cross,
      split = first ? in0 : out1
    const far = first ? in1 : out0,
      wall = first ? out0 : in1
    const outside = first === north
    const reach = outside ? right : east
    const polygon = [
      [right, near],
      [east, near],
      [east, split],
      [px, split],
      [px, far],
      [right, far],
    ]
    if (!outside) {
      polygon[2] = [east, far]
      polygon[3] = [px, far]
      polygon[4] = [px, split]
      polygon[5] = [right, split]
    }
    if (!first) polygon.reverse()
    const wide = first ? 'wide-a' : 'wide-b',
      wash = first ? 'private-a' : 'private-b'
    add(wide, 'Wide bedroom', 'bedroom', polygon, {
      ...dorm,
      fit: rect(right, east, Math.min(near, split), Math.max(near, split)),
      angle: outside ? Math.PI : 0,
      closet: Math.abs(far - split),
      closetWidth: Math.abs(reach - px),
    })
    const a = outside ? px : right,
      b = outside ? east : px
    add(wash, 'Private bath', 'bath', [a, b, Math.min(split, wall), Math.max(split, wall)], {
      ...bath,
      windows: outside ? frontWindows : false,
      angle: outside ? 0 : Math.PI,
    })
    const door = split + (first ? -0.94 : 0.94)
    painted('way', wide, 1.1, [right, door])
    // Account for the second desk beside the shorter south bay.
    frame(wide, wash, 1.073, [north ? a + 0.987 : b - (first ? 0.987 : 1.456), split])
  }

  // The far corner has a small living area beside a separate room, a
  // washroom, and storage. Room names here describe the modeled use.
  const split = -17.524,
    divider = -20.107,
    back = 22.219
  const outerWindow = (edge, a, b) => {
    if (Math.abs(edge.dx) < 0.99 || Math.abs(Math.abs(edge.z) - k) > 0.01) return false
    const x = cornerLight
    const mid = (x - edge.x) / edge.dx - a
    if (mid < 0.76 || mid >= b - a - 0.76) return false
    const { low, high, width, rails } = bedroomWindow(L)
    return [
      {
        mid,
        width,
        base: low - f.base,
        head: high - f.base,
        rails: rails.map((y) => y - f.base),
        split: 0.226 / edge.dx,
        style: 'blind',
      },
    ]
  }
  const angle = north ? 0 : Math.PI
  add('studio', 'Residential studio', 'apartment', [west, divider, outer, k], {
    floor: wood,
    angle,
    studentSpace: 'studio',
    windows: outerWindow,
    keywords: 'suite single bed',
  })
  add('sitting', 'Sitting room', 'lounge', [divider, split, outer, back], {
    floor: wood,
    angle,
    studentSpace: 'sitting',
  })
  add('studio-bath', 'Bath', 'bath', [divider, split, back, k], {
    floor: tile,
    angle,
    studentSpace: 'wide-bath',
  })
  painted('cross', 'sitting', 1.049, [-19.132, outer])
  frame('sitting', 'studio', 1.051, [divider, 20.364])
  frame('sitting', 'studio-bath', 0.93, [-19.194, back])
  add('store', L === 2 ? 'Hall storage' : 'Linen room', 'ag-stock', [split, screen, outer, back], {
    angle,
    studentSpace: 'linen',
    floor: 'sealed #c6bba6',
  })
  add('utility', 'Utility room', 'supportShop', [split, screen, back, k], {
    angle,
    studentSpace: 'utility',
    floor: 'sealed #b5b1a7',
  })
  painted('cross', 'store', 1.09, [-16.655, outer])
  painted('store', 'utility', 1.055, [-16.623, back])

  // ASMSA's dedication names the two second-floor lounges. It doesn't
  // establish the compass assignments or the present furniture.
  const title = L === 3 ? side + ' commons' : north ? 'Abernathy Theater Room' : 'Wes Burton lounge'
  add('hub', title, 'hub', [screen, east, cross, k], {
    floor: quiet,
    windows: frontWindows,
    angle,
    studentSpace: 'commons',
    basis: L === 2 ? 'Side estimated' : undefined,
    keywords:
      side +
      ' study lounge common room ' +
      (L === 2 ? (north ? 'cinema theatre movie' : 'media room') : 'club'),
  })
  open('cross', 'hub')
  const { x, z, width } = studyProjection
  const aperture = studyWindow(L)
  add('alcove', 'Window study', 'towerBay', [east, x, z - width / 2, z + width / 2], {
    lamps: false,
    floor: quiet,
    windows: (e, a, b) => [
      {
        mid: (b - a) / 2,
        width: b - a - 0.072,
        columns: e.dz > 0.99 ? 4 : 2,
        base: aperture.low - f.base,
        head: aperture.high - f.base,
        rails: e.dz > 0.99 ? [] : [aperture.outer - f.base],
        pairs: e.dz > 0.99 ? [aperture.outer - f.base, aperture.inner - f.base] : null,
        style: 'black',
      },
    ],
  })
  open('hub', 'alcove')
}
