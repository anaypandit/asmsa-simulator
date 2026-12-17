import { stations } from './plaza-walk.js'

export function perforated(simple) {
  const screen = simple.clone()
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
   float shade=max(abs(fract(meshGrid.x)-.5),abs(fract(meshGrid.y)-.5));
   float fade=smoothstep(.22,.63,max(fwidth(meshGrid.x),fwidth(meshGrid.y)));
   diffuseColor.a=mix(smoothstep(.354,.424,shade),.39,fade);
  `,
      )
  }
  return screen
}

// Four panels between the stair planter and the bend. Another run
// curves down to the sidewalk. Sample the ramp's actual outer edge, so
// the base, infill, grab rail and walking surface share the same slopes.
export function rampRail({ beam, poly, simple, masonry }) {
  const sections = stations.filter((_, i) => i !== 6 && i !== 7 && i !== 8).map((row) => row[1])
  const screen = perforated(simple)
  const frame = '#535150',
    rail = '#88837a'
  for (let i = 1; i < sections.length; i++) {
    const [x, y, z] = sections[i - 1],
      [u, h, v] = sections[i]
    const dx = u - x,
      dz = v - z,
      len = Math.hypot(dx, dz)
    const p = (t, dy, s = 0) => [
      x + dx * t + (dz * s) / len,
      y + (h - y) * t + dy,
      z + dz * t - (dx * s) / len,
    ]
    // Masonry remains visible below the screen at the bend.
    if (i < 6) {
      for (const side of [-0.086, 0.086])
        poly(
          [p(0, -0.05, side), p(1, -0.05, side), p(1, -1.94, side), p(0, -1.94, side)],
          '#908879',
          masonry,
        )
      for (const t of [0, 1])
        poly(
          [p(t, -0.053, -0.086), p(t, -0.053, 0.086), p(t, -1.36, 0.086), p(t, -1.36, -0.086)],
          '#938b7d',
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
    poly([p(t0, 0.167), p(t1, 0.167), p(t1, 0.946), p(t0, 0.946)], '#414443', screen)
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
