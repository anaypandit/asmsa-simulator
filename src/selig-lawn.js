import { endWindows, rearWindows, landingGlass, lawnWindow, seligBays } from './selig-glazing.js'

const plane = 5.01
const depth = 0.173

// The woven shades read dark head-on. At an angle the glazing picks
// up the sunlit buff walls across the lawn, particularly in the morning
// panorama. Let the room and its moving reflection show through.
function shadeMaterial(simple) {
  const fabric = simple.clone()
  fabric.transparent = true
  fabric.opacity = 0.66
  fabric.depthWrite = false
  fabric.userData.skipShadow = true
  fabric.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      outgoingLight *= .42;
      #if NUM_DIR_LIGHTS > 0
        vec3 eye = normalize(vViewPosition);
        vec3 ray = reflect(-eye, normal);
        float low = 1.-smoothstep(.15,.56,abs(inverseTransformDirection(ray,viewMatrix).y));
        float sunlit = max(0.,-dot(ray,directionalLights[0].direction));
        float oblique = 1.-smoothstep(.63,.98,dot(eye,normal));
        outgoingLight += vec3(.179,.131,.086)*directionalLights[0].color*low*sunlit*sunlit*oblique;
      #endif
      #include <opaque_fragment>
    `,
    )
  }
  return fabric
}

// Split the outer brickwork around the existing openings so the bronze
// frames sit inside the reveals. Both the rooms and the weather envelope
// use the same window centers and lintel heights.
function openings({ box, wall }, front, { masonry, simple }, buff) {
  const east = wall('x+', 16.96)
  const west = wall('x-', -16.96),
    rear = wall('z-', -4.9)
  box(-16.96 + depth, 16.96 - depth, -4.9 + depth, plane - depth, 201.93, 216.09, buff, masonry)
  const fabric = shadeMaterial(simple)
  // The October and November 2024 photographs show a mix of drawn and
  // raised shades. Approximate drops keep a view into the shared spaces.
  const shades = [
    [],
    [0.32, 0, 0.35, 0, 0.24, 0.59, 0.26, 0.72, 0.4],
    [0.29, 0.72, 0.35, 0.16, 0.61, 0.96, 0.84, 0.49, 0.81],
    [0.73, 0.83, 0.61, 0.39, 0.75, 0.96, 0.89, 0.53, 0.63],
  ]
  const levels = [201.93, 209.36, 212.59, 216.09]
  function row(side, start, end, level, bays, drops) {
    const pier = (a, b, lo, hi) => side.panel((a + b) / 2, b - a, lo, hi, depth, buff, masonry, -depth)
    const low = levels[level - 1],
      high = levels[level]
    let from = start
    for (const [index, { x, width, base, head, rail, columns = 1 }] of bays.entries()) {
      const left = x - width / 2 - 0.026,
        right = x + width / 2 + 0.026
      pier(from, left, low, high)
      pier(left, right, low, base - 0.018)
      pier(left, right, head + 0.023, high)
      from = right
      side.pane(x, width, base, head, {
        offset: -depth,
        columns,
        trim: '#332f2c',
        tint: ['#393b36', '#545850', '#374042', '#48483f'][(index + level) % 4],
        frame: 0.048,
        reveal: 0.058,
        sill: false,
      })
      if (rail != null)
        side.panel(x, width, rail - 0.012, rail + 0.012, 0.049, '#39342f', simple, 0.045 - depth)
      side.panel(x, width + 0.153, base - 0.109, base - 0.018, depth + 0.105, '#d6cbb7', simple, -depth)
      const drop = drops[index]
      if (!drop) continue
      const hem = head - (head - base) * drop
      const tint = ['#786952', '#635947', '#857457'][(level + index) % 3]
      side.panel(x, width - 0.061, hem, head - 0.02, 0.006, tint, fabric, 0.07 - depth, 'plane')
      side.panel(x, width - 0.051, hem, hem + 0.022, 0.011, '#463f34', simple, 0.071 - depth)
    }
    pier(from, end, low, high)
  }
  for (const level of [1, 2, 3]) {
    row(
      front,
      -16.96,
      16.96,
      level,
      seligBays[level].map((x) => lawnWindow(level, x)),
      shades[level],
    )
    // The panorama and the construction view toward the chapel show
    // solid brick around the corner from the tall stair glazing.
    row(rear, -16.96, 16.96, level, rearWindows(level), [])
    row(west, -4.9 + depth, plane - depth, level, endWindows(level, false), [])
    const side = endWindows(level, true)
    row(east, -4.9 + depth, plane - depth, level, side, level === 3 ? [0.56, 0.79] : [])
  }
}

// The two tall lights serve different landing heights. The pale stone
// frame projects beyond the brick and wraps a solid center spandrel.
function stairBay(front, pale, simple) {
  const x = landingGlass
  front.panel(x, 2.047, 207.98, 215.245, 0.061, '#c4bba9')
  for (const d of [-1, 1]) {
    front.panel(x + d * 0.937, 0.209, 207.973, 215.224, 0.221, pale)
    front.panel(x + d * 0.826, 0.042, 208.115, 215.106, 0.143, '#aa9e89')
  }
  front.panel(x, 2.098, 215.106, 215.248, 0.238, pale)
  front.panel(x, 1.684, 210.436, 211.595, 0.152, '#ded6ca')
  for (const [base, head, rail] of [
    [208.23, 210.416, 210.02],
    [211.68, 215.1, 214.19],
  ]) {
    front.pane(x, 1.576, base, head, {
      offset: 0.069,
      columns: 2,
      rails: [rail],
      tint: '#374547',
      trim: '#302f2a',
      frame: 0.049,
      sill: false,
    })
    front.panel(x, 1.746, base - 0.127, base - 0.026, 0.282, '#d7cdb8')
    front.panel(x, 1.646, base - 0.164, base - 0.128, 0.107, '#a99e89', simple, 0.089)
  }
}

function trim(F, front, pale) {
  // The bands sit at the window heads. The first-floor course is
  // wider, below the wall lettering. They turn the east corner.
  for (const [y, h] of [
    [208.703, 0.376],
    [211.977, 0.163],
    [215.066, 0.173],
  ])
    F.box(-16.994, 16.994, -4.934, 5.044, y, y + h, pale)
  for (const t of [-12.478, -5.903, 0.931, 8.122, 13.105]) {
    front.panel(t, 0.107, 206.612, 215.734, 0.139, '#725845')
    F.bar([t, 5.09, 215.697], [t, 5.499, 216.026], 0.115, '#705a49')
    F.bar([t, 5.08, 206.696], [t, 5.251, 206.593], 0.108, '#745947')
    for (const y of [206.894, 209.238, 212.284, 215.407])
      front.panel(t, 0.138, y, y + 0.056, 0.155, '#514337')
  }
  // Small inset grilles in the brick and the larger register beside
  // the lower window are clear in the contractor's lawn photograph.
  for (const x of [1.522, 3.653, 5.13]) {
    for (const y of [211.726, 215.43]) {
      front.panel(x, 0.376, y - 0.104, y + 0.104, 0.026, '#e5d6bb')
      front.panel(x, 0.251, y - 0.042, y + 0.042, 0.039, '#786b55')
      front.panel(x, 0.263, y - 0.007, y + 0.011, 0.057, '#bdb19b')
    }
  }
  for (const x of [0.066, 7.844, 16.627]) {
    front.panel(x, 0.389, 211.786, 211.913, 0.129, '#746e62')
    front.panel(x, 0.341, 211.816, 211.871, 0.141, '#ede7d0')
  }
  front.panel(3.961, 0.986, 207.968, 208.553, 0.034, '#dfd1b5')
  front.panel(3.961, 0.891, 208.014, 208.507, 0.053, '#665847')
  for (let k = 0; k < 5; k++) {
    const y = 208.047 + k * 0.099
    front.panel(3.961, 0.897, y, y + 0.039, 0.083, '#b2a78e')
  }
  front.letters(4.935, 6.077, 209.692, 1.049, 'HELEN SELIG HALL', '#b1a186', 0.047)
  front.letters(4.899, 6.077, 209.725, 1.049, 'HELEN SELIG HALL', '#8f8371', 0.083)
}

export function seligLawn(F, art, buff, pale) {
  const front = F.wall('z+', plane)
  openings(F, front, art, buff)
  trim(F, front, pale)
  stairBay(front, pale, art.simple)
  return front
}
