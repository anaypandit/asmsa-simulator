import { officeDrainage } from './office-roof.js'
import { drawFlagWall } from './flag-walk.js'
import { drawCourtStair } from './path-stairs.js'
import { drawReturn, drawStreetBed, drawCheek, sideFlight, shortFlight } from './pine-landing.js'
import { treadFinish } from './pavement-finish.js'
import { landingDoor } from './office-stair.js'
import { metalStairs } from './stair-metal.js'
import { officeWalk, officeHandrails } from './landings.js'
import { localTime } from './sun.js'
import * as T from 'three'
import { TAU, random, surface } from './campus.js'
import { paint, circle } from './paint.js'
import { driveRail } from './office-drive.js'
import {
  courtInset,
  officeCourtBays,
  officeCourtRows,
  officeVents,
  wallFittings,
  highScreenEnd,
  officeEntry,
  officeWing,
  shelf,
} from './office-entry.js'
import { cabAxis, officeFixtures, screenCap } from './layout.js'
import { frame, colors as C } from './construction.js'

// Model the low, dark fill in the Pine Street bed as chipped bark.
// The 1.6 m patch has broad variations in tone under smaller flecks.
// No photo pixels are used in the texture.
function streetFill(art) {
  const rand = random(19943)
  const map = paint(384, 384, (g, size) => {
    g.fillStyle = '#503c2e'
    g.fillRect(0, 0, size, size)
    const tones = ['#896c4d', '#412f20', '#a28367', '#593e2c', '#745336', '#35281d', '#604a39', '#70563e']
    for (let i = 0; i < 9370; i++) {
      const x = rand() * size,
        y = rand() * size,
        angle = rand() * Math.PI
      const len = 1.3 + rand() * 9.6,
        wid = 0.4 + rand() * 2.3
      g.setTransform(Math.cos(angle), Math.sin(angle), -Math.sin(angle), Math.cos(angle), x, y)
      g.fillStyle = '#211609a9'
      g.fillRect(-len, -wid + 0.71, 2 * len, wid * 2)
      g.fillStyle = tones[i % tones.length]
      g.fillRect(-len, -wid, 2 * len, wid * 1.78)
      g.fillStyle = '#c3ab842e'
      g.fillRect(-len, -wid, len * 1.73, 0.69)
    }
    g.resetTransform()
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  const mat = new T.MeshLambertMaterial({ map })
  return (ring, y) =>
    art.poly(
      ring.map(([x, z]) => [x, y - 206, z]),
      '#e8daca',
      mat,
      ring.map(([x, z]) => [(x + 0.42 * z) / 1.73, (z - 0.42 * x) / 1.73]),
    )
}

function clockFace() {
  return new T.MeshLambertMaterial({
    map: paint(512, 512, (g) => {
      g.translate(256, 256)
      circle(g, 0, 0, 256, '#757578')
      circle(g, 0, 0, 253, '#bbb9b2')
      circle(g, 0, 0, 250, '#dededa')
      circle(g, 0, 0, 243, '#f7f7f5')
      const tint = g.createRadialGradient(245, 239, 59, 256, 256, 246)
      tint.addColorStop(0, '#fff')
      tint.addColorStop(0.9, '#f8f9fa')
      tint.addColorStop(1, '#e1e2e4')
      circle(g, 0, 0, 243, tint)
      // Thin, evenly spaced strokes on the four cardinal marks.
      // Draw the narrow capitals rather than relying on an installed font.
      g.strokeStyle = '#292633'
      g.lineWidth = 5.9
      g.lineCap = 'butt'
      const stroke = (x, u = x, h = 31) => {
        g.beginPath()
        g.moveTo(x, -185 - h)
        g.lineTo(u, -185 + h)
        g.stroke()
      }
      for (let i = 0; i < 12; i++) {
        if (i === 0 || i === 9) {
          const mid = i === 0 ? -11 : 6
          stroke(mid - 11, mid + 11)
          stroke(mid + 11, mid - 11)
          stroke(i === 0 ? 9 : -14)
          if (i === 0) stroke(21)
        } else if (i === 3) {
          for (const x of [-12, 0, 12]) stroke(x)
        } else if (i === 6) {
          stroke(-17, -6)
          stroke(5, -6)
          stroke(15)
        } else stroke(0, 0, 29)
        g.rotate(TAU / 12)
      }
    }),
  })
}

// The four faces share a single texture. Repaint at most once per minute.
function clockHands(dial) {
  const background = dial.map.image
  const map = paint(512, 512, () => {})
  const ctx = map.image.getContext('2d')
  dial.map = dial.emissiveMap = map
  const shaded = new T.Color('#4e6382'),
    backlit = new T.Color('#fff9e9')
  let last
  map.anisotropy = 8
  // A stroke is under one pixel wide from the upper lawn. A bright
  // white dial can swamp the ink in the mip average before tone mapping.
  // Recover the fractional ink coverage for these small footprints,
  // retaining a continuous white backlight without a binary alpha test.
  dial.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      float radius=max(length(dFdx(vMapUv)),length(dFdy(vMapUv)))*512.;
      float distant=smoothstep(2.,10.,radius);
      float ink=clamp((.92-sampledDiffuseColor.g)*1.11,0.,1.);
      float coverage=ink*(1.-smoothstep(.52,1.,ink));
      outgoingLight*=1.-distant*min(.86,coverage*1.927);
      #include <opaque_fragment>
    `,
    )
  }
  return (now, glow) => {
    if (glow != null) {
      dial.color.setScalar(1.073 - 0.918 * glow)
      dial.emissive
        .copy(shaded)
        .lerp(backlit, glow)
        .multiplyScalar(1 + glow * 1.41)
    }
    const t = Math.floor(now.getTime() / 60000)
    if (last === t) return
    last = t
    const { hour, minute } = localTime(now)
    ctx.save()
    ctx.drawImage(background, 0, 0)
    ctx.translate(256, 256)
    ctx.lineCap = 'round'
    for (const [angle, len, w] of [
      [((hour + minute / 60) * TAU) / 12, 151, 19],
      [(minute * TAU) / 60, 206, 15],
    ]) {
      ctx.save()
      ctx.rotate(angle)
      ctx.strokeStyle = '#232535'
      ctx.fillStyle = '#232535'
      ctx.beginPath()
      ctx.moveTo(0, -len)
      ctx.lineTo(w * 0.41, -len * 0.81)
      ctx.lineTo(w * 0.55, -len * 0.42)
      ctx.lineTo(w * 0.45, 53)
      ctx.lineTo(-w * 0.45, 53)
      ctx.lineTo(-w * 0.55, -len * 0.42)
      ctx.lineTo(-w * 0.41, -len * 0.81)
      ctx.closePath()
      ctx.fill()
      circle(ctx, 0, -len * 0.706, w * 0.72, '#232535')
      ctx.restore()
    }
    circle(ctx, 0, 0, 15, '#242934')
    ctx.restore()
    map.needsUpdate = true
  }
}

// The small lower stair window and the bands above the clear lights
// are diffuse. Keep the frames sharp, scatter the light at the seal
// and let the lit room show through the film at dusk.
function officeFilm(art) {
  const mat = art.simple.clone()
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.officeGlow = { value: art.glass.emissive }
    shader.vertexShader =
      'varying vec2 officeFilmUv;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        officeFilmUv=position.xy;
      `,
      )
    shader.fragmentShader =
      'varying vec2 officeFilmUv; uniform vec3 officeGlow;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        float inset=.5-max(abs(officeFilmUv.x),abs(officeFilmUv.y));
        float edge=smoothstep(.005,.129,inset);
        float light=smoothstep(.025,.91,officeGlow.r);
        vec3 milky=vec3(.924,.869,.647)*(.786+.209*edge);
        milky*=.987+.063*officeFilmUv.y;
        vec3 compressed=outgoingLight/(1.+.356*max(outgoingLight.g-.27,0.));
        outgoingLight=mix(compressed*(.847+.188*edge),milky,light);
        #include <opaque_fragment>
      `,
      )
  }
  return mat
}

function endCap(F, wall, simple) {
  const lip = (_, v) => 214.183 + 0.08586 * v
  // The brick ends at a level flashing. The metal infill above it
  // follows the raking soffit and turns onto the Pine Street side.
  F.shed(12.455, 12.501, -4.924, 4.038, 213.061, lip, '#bfab90', simple)
  wall.panel(-0.443, 8.969, 213.041, 213.066, 0.063, '#716452')
  for (let j = 0; j <= 7; j++) {
    const v = -4.913 + 1.276 * j
    wall.panel(v, 0.018, 213.064, lip(0, v) - 0.016, 0.048, '#857764')
  }
  // Two rows of paired short trays. The flat plates and centre
  // outriggers replace the tie rods on the generic slatted canopy.
  for (const h of [211.524, 212.961]) {
    for (const side of [-1, 1]) {
      const v = -3.492 + side * 0.586
      wall.panel(v, 1.163, h - 0.067, h - 0.024, 0.707, '#abb1b6')
      wall.panel(v, 1.159, h - 0.115, h - 0.036, 0.064, '#e2e0d7', simple, 0.693)
      wall.panel(v, 1.153, h - 0.124, h - 0.115, 0.047, '#777a7d', simple, 0.696)
    }
    for (const v of [-4.659, -3.492, -2.325]) {
      wall.panel(v, 0.038, h - 0.108, h + 0.019, 0.725, '#acb1b4')
      wall.panel(v, 0.048, h - 0.018, h + 0.064, 0.239, '#68727b')
    }
  }
  for (const v of [-4.677, -2.301]) wall.panel(v, 0.043, 205.684, 213.066, 0.065, '#7d888d', simple, 0.131)
  wall.panel(-3.49, 2.39, 205.666, 205.72, 0.197, '#b4afaa')
  wall.panel(-3.49, 2.369, 209.161, 209.223, 0.193, '#b6c2c3')
  wall.panel(-3.49, 2.369, 209.978, 210.042, 0.188, '#919b9d')
}

export function administration(art) {
  const F = frame(art, cabAxis),
    G = frame(art)
  const { box, shed, wall, bar } = F
  const { masonry, simple, flush } = art
  const block = '#e4dabf',
    tan = '#bfab8b',
    band = '#776956',
    aluminum = '#9dabae',
    reveal = '#555c61'
  const brick = (u1, u2, v1, v2) => {
    shed(u1, u2, v1, v2, 200.47, (u, v) => 214.23 + v * 0.08586, block)
    box(u1 - 0.009, u2 + 0.009, v1 - 0.008, v2 + 0.011, 200.42, 205.89, tan, art.buffBrick)
    box(u1 - 0.024, u2 + 0.024, v1 - 0.018, v2 + 0.016, 209.8, 209.98, '#c6a993', masonry)
  }
  brick(-11.406, -3.356, -4.87, 8.65)
  brick(-3.376, 5.748, -4.92, 6.43)
  brick(5.728, 12.46, -4.92, 4.032)
  const court = wall('z-', -4.92)
  const green = '#5b725c'
  court.panel(0.52, 23.868, 210.824, 213.053, 0.061, '#6c6b71', art.wave)
  court.panel(0.52, 23.868, 213.053, 213.8, 0.068, band)
  // Two long glazed bays bookend narrow vertical stacks and downspouts.
  court.panel(9.97, 5.09, 205.7, 213.36, 0.139, '#b5ada3')
  court.pane(9.97, 4.951, 205.813, 209.18, {
    columns: 5,
    rails: [207.671, 208.861],
    trim: aluminum,
    offset: 0.139,
    sill: false,
  })
  court.pane(9.97, 4.951, 210.026, 213.029, {
    columns: 5,
    rails: [211.335, 212.344],
    trim: aluminum,
    offset: 0.139,
    sill: false,
  })
  for (const h of [207.748, 208.911, 211.412, 212.99]) shelf(court, 9.97, 5.029, 5, h, 0.953)
  for (const { u, width, count } of officeCourtBays) {
    court.panel(u, width + 0.104, 205.86, 213.06, 0.086, green, art.wave)
    for (const [bottom, bar, head] of officeCourtRows) {
      court.pane(u, width, bottom, head, {
        columns: count,
        trim: aluminum,
        frame: 0.052,
        tint: '#879a92',
        rails: [bar],
        offset: 0.098,
        sill: false,
      })
      court.panel(u, width + 0.096, bottom - 0.064, bottom + 0.009, 0.183, aluminum, simple, 0.096)
    }
  }
  // The single glazed leaf visible beside the screen has no matching
  // opening on the floor above. The public lobby is farther west.
  const { u: door, width, base, rail, head } = courtInset
  court.pane(door, width, base, head, {
    trim: aluminum,
    tint: '#395358',
    frame: 0.077,
    rails: [rail],
    offset: 0.048,
    sill: false,
  })
  court.panel(door, width, base, base + 0.16, 0.095, aluminum, simple, 0.053)
  court.panel(door + 0.36, 0.029, base + 0.864, base + 1.248, 0.06, reveal, simple, 0.131)
  officeDrainage(F, G)
  const upper = wall('x+', 12.46)
  // Split the corner glazing into the clear, screened and opaque
  // bands visible in the school's photograph looking along the stair.
  const film = officeFilm(art)
  endCap(F, upper, simple)
  const sideTrim = '#a4abb5'
  upper.panel(-3.551, 2.733, 205.628, 213.241, 0.098, sideTrim)
  for (const [lo, hi, pale, rail] of [
    [205.71, 207.801, false, 0],
    [207.874, 209.211, true, 208.654],
    [210.039, 211.402, false, 0],
    [211.453, 212.736, true, 212.313],
  ]) {
    upper.pane(-3.492, 2.317, lo, hi, {
      columns: 2,
      offset: 0.125,
      rails: [rail],
      trim: sideTrim,
      sill: false,
      tint: pale ? '#b4cdce' : '#3c474c',
    })
    if (pale)
      for (const side of [-1, 1]) {
        upper.panel(-3.492 + side * 0.574, 1.047, lo + 0.047, rail - 0.05, 0.018, '#a2c2ba', film, 0.172)
        upper.panel(-3.492 + side * 0.574, 1.047, rail + 0.053, hi - 0.048, 0.018, '#849f9a', film, 0.172)
      }
  }
  upper.panel(-3.487, 2.384, 209.215, 210.038, 0.084, '#9ea5a8', simple, 0.126)
  upper.pane(2.908, 1.774, 205.734, 208.659, {
    columns: 2,
    tint: '#688295',
    rails: [207.873],
    trim: '#8b9094',
  })
  // A narrow casing and light sill around the two blue lower lights.
  upper.panel(2.908, 1.924, 205.645, 205.746, 0.146, '#a69f90')
  upper.panel(2.908, 1.935, 208.682, 208.741, 0.088, '#8f8980')
  upper.panel(2.908, 1.866, 208.656, 208.688, 0.085, '#605950')
  for (const v of [2.462, 3.352]) {
    upper.panel(v, 0.811, 205.781, 207.828, 0.018, '#9cdfe0', film, 0.047)
    upper.panel(v, 0.811, 207.926, 208.622, 0.018, '#a2dddf', film, 0.047)
  }
  upper.panel(2.979, 1.156, 210.005, 212.184, 0.065, '#847f78')
  upper.panel(2.979, 1.182, 212.18, 212.292, 0.112, '#b3aaa2')
  upper.panel(2.979, 1.176, 212.164, 212.181, 0.106, '#736e65')
  upper.pane(landingDoor.v, landingDoor.width, landingDoor.sill, landingDoor.head, {
    tint: '#263b45',
    trim: '#45474e',
    offset: 0.067,
    sill: false,
    frame: 0.084,
  })
  upper.panel(landingDoor.v, 0.792, 210.059, 210.254, 0.049, '#656b69', simple, 0.115)
  upper.panel(landingDoor.v, 0.789, 211.949, 212.057, 0.049, '#525b60', simple, 0.115)
  upper.panel(2.963, 0.636, 210.96, 211.009, 0.037, '#373c3c', simple, 0.207)
  upper.panel(2.519, 0.046, 210.871, 211.157, 0.079, reveal, simple, 0.191)
  upper.panel(2.898, 1.105, 210.017, 210.055, 0.254, '#898d8e')
  upper.panel(0.223, 0.382, 212.773, 213.039, 0.028, '#515459')

  officeWing(art, F)
  officeEntry(art)
  flush(null, 'administration')

  // These objects sit outside the windows. Keep them in the backdrop
  // when the indoor eye hides the masonry and curtain walls.
  driveRail(F)
  // The screen extends farther on the clock end and steps up by half
  // a metre before turning back toward the wall.
  box(-10.87, 4.116, -7.54, -7.193, 205.38, 206.912, block, masonry)
  box(-10.87, highScreenEnd, -7.54, -7.193, 206.9, 207.479, block, masonry)
  box(highScreenEnd - 0.004, 4.165, -7.606, -7.172, 206.912, 207.01, C.limestone)
  box(-10.91, highScreenEnd + 0.039, -7.603, -7.142, 207.475, 207.58, C.limestone)
  box(-10.87, -10.494, -7.556, -4.819, 205.38, 207.477, block, masonry)
  box(-10.91, -10.445, -7.144, -4.84, 207.475, 207.58, C.limestone)
  const [a, b, c, d, f, top] = screenCap
  box(a + 0.051, b - 0.046, c + 0.049, d, f, top - 0.076, block, masonry)
  box(a, b, c, d, top - 0.076, top, '#dacfb9')
  box(a + 0.024, b - 0.028, c + 0.038, d, top - 0.114, top - 0.076, '#9d876f')
  box(3.777, 4.119, -7.517, -5.713, 205.38, 206.919, block, masonry)
  box(3.709, 4.162, -7.53, -5.684, 206.918, 207.016, C.limestone)
  // The aerial photograph shows a row of fan tops just below the
  // screen. Their size and the service fittings on the wall are estimates.
  for (const u of [-9.18, -7.573, -5.815, -4.13, -2.459, -0.735, 1.066, 2.784]) {
    box(u - 0.56, u + 0.56, -7.092, -5.946, 205.678, 206.829, '#716e67', art.wave)
    box(u - 0.57, u + 0.57, -7.116, -5.935, 206.827, 206.918, '#939795')
    F.part(u, -6.512, 206.933, 0.892, 0.892, 0.029, '#24292b', simple, 0, 'cyl')
    for (let j = -3; j <= 3; j++)
      box(u - 0.431, u + 0.431, -6.529 + j * 0.128, -6.492 + j * 0.128, 206.946, 206.966, '#777b7b')
  }
  for (const [i, u] of wallFittings.entries()) {
    const w = i === 7 ? 0.163 : 0.231
    court.panel(u, w, 206.612, 207.141, 0.148, '#51565a')
    court.panel(u, w + 0.012, 207.139, 207.168, 0.165, '#737777')
    court.panel(u, w - 0.028, 206.64, 207.097, 0.018, '#5f6567', simple, 0.148)
    court.panel(u - 0.056, 0.032, 206.948, 207.015, 0.023, '#b7b1a6', simple, 0.166)
    for (const t of [-0.044, 0.044]) {
      const x = u + t
      bar([x, -5.001, 205.794], [x, -5.001, 206.631], 0.029, '#756f66', 'cyl')
    }
  }
  const screen = wall('z-', -7.54)
  for (const { u, width, sill, head } of officeVents) {
    screen.panel(u, width + 0.064, sill - 0.031, head + 0.031, 0.035, '#c4b89d')
    screen.panel(u, width, sill, head, 0.012, '#655f50', simple, 0.031)
    const spacing = (head - sill) / 11
    for (let j = 0; j < 11; j++) {
      const y = sill + spacing * j
      screen.panel(u, width - 0.014, y + 0.003, y + 0.039, 0.026, '#9b9783', simple, 0.04)
      screen.panel(u, width - 0.014, y + 0.036, y + 0.044, 0.013, '#bbb39a', simple, 0.061)
    }
  }
  // Three lines of shallow relief are visible in B and C. Keep the
  // marks abstract where the lettering cannot be resolved.
  for (const [y, w] of [
    [207.328, 0.407],
    [207.196, 0.879],
    [207.062, 0.528],
  ]) {
    const n = Math.round(w / 0.054)
    for (let i = 0; i < n; i++) {
      const t = -9.39 + ((i - (n - 1) * 0.5) * w) / n
      screen.panel(t, 0.034, y - 0.028, y + 0.026, 0.028, '#685c49', simple, 0.024)
    }
  }
  drawFlagWall(G)
  drawCourtStair(G)
  for (const [axis, side, plane, t, y, reach] of officeFixtures) {
    const face = (axis === cabAxis ? F : G).wall(side, plane)
    const low = 206 + y
    if (reach) {
      const under = side === 'x+'
      const c = under ? '#adadb1' : '#504f54'
      const width = under ? 0.124 : 0.228
      face.panel(t, width - 0.024, low - 0.057, low + 0.113, 0.054, c)
      face.panel(t, width, low + 0.005, low + 0.091, reach + 0.012, c, simple, 0.031)
      face.panel(
        t,
        width + 0.009,
        low - 0.011,
        low + 0.023,
        reach - 0.013,
        under ? '#cac6b9' : '#66686e',
        simple,
        0.058,
      )
      face.panel(t, width - 0.024, low - 0.019, low - 0.01, 0.081, '#f7f5e9', art.light, reach - 0.04)
      continue
    }
    face.panel(t, 0.281, low - 0.182, low + 0.213, 0.156, '#474741', simple, -0.024)
    face.panel(t, 0.183, low - 0.016, low + 0.134, 0.274, '#504f4c', simple, 0.046)
    face.panel(t, 0.314, low, low + 0.157, 0.273, '#646662', simple, 0.141)
    face.panel(t, 0.259, low - 0.051, low + 0.063, 0.173, '#bec4bf', simple, 0.249)
    face.panel(t, 0.231, low - 0.064, low + 0.009, 0.151, '#ffffff', art.light, 0.254)
  }
  // Raised landing with a second flight that widens at the driveway.
  for (const [x1, x2, z1, z2, y] of officeWalk) {
    G.box(x1, x2, z1, z2, 200.344, 206 + y - 0.042, '#b6a891', treadFinish)
    G.box(x1, x2 + 0.009, z1, z2 + 0.014, 206 + y - 0.042, 206 + y, '#c6bfb3', treadFinish)
  }
  for (const step of [...shortFlight, ...sideFlight]) drawReturn(G, ...step, treadFinish)
  drawStreetBed(G, treadFinish, streetFill(art), random(4118))
  drawCheek(G, treadFinish)
  for (const [[x, z, y], [u, v, end]] of officeHandrails) {
    const side = x !== u
    const steel = '#676e70'
    for (const h of side ? [0.521, 0.976] : [0.17, 0.53, 0.976])
      G.bar([x, z, y + h], [u, v, end + h], h > 0.9 ? 0.054 : 0.04, steel, 'cyl')
    // Fix every post to a tread or the driveway rather than using a
    // linear slope under the rail. Keep the foot clear of the nosing.
    for (const t of side ? [0, 1] : [0, 0.41, 1]) {
      const a = x + (u - x) * t,
        b = z + (v - z) * t,
        base = 206 + surface(a, b)
      const top = y + (end - y) * t + 0.988
      G.bar([a, b, base - 0.038], [a, b, base + 0.013], 0.106, reveal, 'cyl')
      for (const s of [-1, 1])
        G.bar([a + 0.039 * s, b, base + 0.013], [a + 0.039 * s, b, base + 0.019], 0.012, '#a0a6a7', 'cyl')
      G.bar([a, b, base], [a, b, top], 0.056, steel, 'cyl')
      G.bar([a, b, top], [a, b, top + 0.009], 0.056, '#868984', 'cyl')
    }
  }

  // Clock tower and recessed vertical strips. Hands follow Hot Springs time.
  shed(-14.14, -11.08, 1.68, 4.62, 213.78, (u, v) => 220.05 - 0.00484 * u + 0.09646 * v, '#d4b8a0', simple)
  const clock = clockFace()
  for (const [side, k, t] of [
    ['x+', -11.08, 3.15],
    ['x-', -14.14, 3.15],
    ['z+', 4.62, -12.61],
    ['z-', 1.68, -12.61],
  ]) {
    const cl = wall(side, k)
    const mid = 218.922
    // White face and separate perimeter. The two October views
    // suggest about 1.86 m across the lit area and the
    // November front view gives a little over 2 m over the trim.
    const diameter = 1.96
    cl.panel(t, 0.213, 214.33, mid - 0.927, 0.029, '#a28c76')
    for (const s of [-1, 1]) cl.panel(t + s * 0.092, 0.019, 214.33, mid - 0.974, 0.042, '#796355')
    cl.panel(
      t,
      diameter + 0.092,
      mid - diameter / 2 - 0.046,
      mid + diameter / 2 + 0.046,
      0.074,
      '#9ea2aa',
      simple,
      0.04,
      'disk',
    )
    cl.panel(t, diameter, mid - diameter / 2, mid + diameter / 2, 0.056, '#fff', clock, 0.11, 'disk')
    if (side[0] === 'z') {
      for (const q of [-1, 1]) cl.panel(t + q * 0.353, 0.09, 214.35, 217.056, 0.057, '#af9572')
      cl.panel(t, 1.171, 216.92, 217.203, 0.082, '#d9caa8')
    }
  }
  metalStairs(art, F)
  flush()
  return clockHands(clock)
}
