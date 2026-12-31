import { stations } from './plaza-walk.js'
import { offsets } from './plaza-coping.js'
import { stoneFinish, treadFinish } from './pavement-finish.js'
import { datum } from './elevation.js'

export function perforated(simple, rail = false, stair = false) {
  const screen = simple.clone()
  if (stair) screen.defines = { OFFICE_SCREEN: 1 }
  if (rail) screen.defines = { RAMP_SCREEN: 1 }
  screen.transparent = true
  screen.forceSinglePass = true
  screen.depthWrite = false
  screen.userData.skipShadow = true
  // Fade the perforations to their average opacity before they alias.
  screen.onBeforeCompile = (s) => {
    const vary = 'varying vec2 meshGrid;\n'
    s.vertexShader =
      vary +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
   #include <begin_vertex>
   meshGrid=vec2(dot(position.xz,vec2(normal.z,-normal.x)),position.y)/.018;
  `,
      )
    s.fragmentShader =
      vary +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
   #include <color_fragment>
   vec2 cell=abs(fract(meshGrid)-.5);
   float shade=${rail ? 'length(cell)*1.12' : 'max(cell.x,cell.y)'};
   float fade=smoothstep(.165,.45,max(fwidth(meshGrid.x),fwidth(meshGrid.y)));
   #ifdef OFFICE_SCREEN
   // Finer expanded metal on the two stair flights. Solid edges are
   // separate steel strips. Filter to open area as the holes get small.
   diffuseColor.a=mix(smoothstep(.233,.313,shade),.702,fade);
   #else
   diffuseColor.a=mix(smoothstep(.354,.424,shade),${rail ? '.62' : '.39'},fade);
   #endif
  `,
      )
  }
  return screen
}

// Four panels between the stair planter and the bend. Another run
// curves down to the sidewalk. Sample the ramp's actual outer edge, so
// the base, infill, grab rail and walking surface share the same slopes.
export function rampRail({ beam, poly, simple }) {
  const sections = stations.filter((_, i) => i !== 6 && i !== 7 && i !== 8).map((row) => row[1])
  const screen = perforated(simple, true)
  const frame = '#5c5b59',
    rail = '#aaa49c'
  const miters = offsets(sections.map(([x, , z]) => [x, z]))
  let distance = 0
  for (let i = 1; i < sections.length; i++) {
    const [x, y, z] = sections[i - 1],
      [u, h, v] = sections[i]
    const dx = u - x,
      dz = v - z,
      len = Math.hypot(dx, dz)
    const p = (t, dy, s = 0) =>
      t === 0
        ? miters[i - 1](y + dy, s)
        : t === 1
          ? miters[i](h + dy, s)
          : [x + dx * t + (dz * s) / len, y + (h - y) * t + dy, z + dz * t - (dx * s) / len]
    // Masonry remains visible below the screen at the bend.
    if (i < 6) {
      for (const side of [-0.086, 0.086])
        poly(
          [p(0, -0.05, side), p(1, -0.05, side), p(1, -1.94, side), p(0, -1.94, side)],
          '#b4afa3',
          treadFinish,
        )
      facing(poly, p, y, h, len, distance)
      distance += len
      for (const t of [0, 1])
        poly(
          [p(t, -0.053, -0.086), p(t, -0.053, 0.086), p(t, -1.36, 0.086), p(t, -1.36, -0.086)],
          '#938b7d',
          stoneFinish,
        )
    } else {
      poly(
        [p(0, -0.052, -0.114), p(1, -0.052, -0.114), p(1, -1.68, -0.114), p(0, -1.68, -0.114)],
        '#9c9185',
      )
    }
    for (const side of [-0.117, 0.117])
      poly([p(0, 0.038, side), p(1, 0.038, side), p(1, -0.094, side), p(0, -0.094, side)], '#b2aa99')
    poly([p(0, 0.038, -0.117), p(1, 0.038, -0.117), p(1, 0.038, 0.117), p(0, 0.038, 0.117)], '#c7bcaa')
    if (i === sections.length - 1)
      poly([p(1, 0.038, -0.117), p(1, 0.038, 0.117), p(1, -0.244, 0.117), p(1, -0.244, -0.117)], '#afaa98')
    if (i === 1) continue
    const t0 = 0.073 / len,
      t1 = 1 - t0
    poly([p(t0, 0.167), p(t1, 0.167), p(t1, 0.946), p(t0, 0.946)], '#4f5353', screen)
    for (const d of [0.155, 0.964]) beam(p(t0, d), p(t1, d), 0.041, frame)
    beam(p(0, 1.074), p(1, 1.074), 0.043, frame)
    beam(p(0, 0.926, 0.097), p(1, 0.926, 0.097), 0.047, rail, 'cyl')
    for (const t of [t0, t1]) {
      beam(p(t, 0.137), p(t, 0.987), 0.036, frame)
      for (const d of [0.266, 0.862]) beam(p(t, d), p(t === t0 ? 0 : 1, d), 0.024, frame)
    }
    for (const t of i === 2 ? [0, 1] : [1]) {
      beam(p(t, -0.006), p(t, 1.084), 0.041, frame)
      beam(p(t, 0.86), p(t, 0.86, 0.097), 0.025, frame)
      beam(p(t, 0.86, 0.097), p(t, 0.924, 0.097), 0.025, frame)
    }
  }
}

// The ramp rests on larger, grey masonry units. Keep the bed joints
// level, trim the top course to the slope, and carry the bond through
// the slight changes of direction. Module and mortar are estimates.
function facing(poly, p, y, h, len, distance) {
  const width = 0.4064,
    course = 0.2032,
    gap = 0.005
  const tones = ['#86847e', '#948e85', '#888785', '#797873', '#86837b', '#898682', '#7d7974']
  for (let j = 0; j < 8; j++) {
    const low = 192.308 - datum + j * course + gap
    const high = low + course - 2 * gap
    if (low >= y - 0.084) break
    const at = (t, height, s = -0.096) => p(t, height - y - t * (h - y), s)
    const k = (j % 2) * 0.5
    for (let i = Math.floor(distance / width - k); (i + k) * width < distance + len; i++) {
      const a = (i + k) * width - distance + gap,
        b = a + width - 2 * gap
      const left = Math.max(0, a / len)
      const right = Math.min(1, b / len, (y - 0.084 - low) / (y - h))
      if (right - left < 0.002) continue
      const upper = (t) => Math.min(high, y + t * (h - y) - 0.084)
      const plate = [at(left, low), at(right, low), at(right, upper(right))]
      const cut = (y - 0.084 - high) / (y - h)
      if (cut > left && cut < right) plate.push(at(cut, high))
      plate.push(at(left, upper(left)))
      const tone = tones[(3 * i + j * j + 4 * j + 7) % tones.length]
      poly(plate, tone, stoneFinish)
      if (cut > left) {
        const t = Math.min(right, cut)
        poly(
          [at(left, high), at(t, high), at(t, high, -0.086), at(left, high, -0.086)],
          '#aaa598',
          stoneFinish,
        )
      }
      for (const t of [left, right])
        poly(
          [at(t, low), at(t, upper(t)), at(t, upper(t), -0.086), at(t, low, -0.086)],
          '#68675f',
          stoneFinish,
        )
    }
  }
}
