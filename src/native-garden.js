import { random, surface, world, PI, TAU } from './campus.js'
import { eastBedHeight } from './alumni.js'
import { frame } from './construction.js'
import { seligAxis } from './layout.js'
import { spiralCenter } from './garden-beds.js'
import { stoneFinish, treadFinish } from './pavement-finish.js'

// Eight display areas described in ASMSA’s Garden Guide. The StoryMap
// is the source for the composition of the beds and the visual details.
// Flowering times are combined in one illustrative growing season.
export function nativeGarden(art, plants, low) {
  const { shape, beam } = art
  const { stone, blades, shrub, wild } = plants
  const rnd = random(202011)
  const choose = (items) => items[Math.floor(rnd() * items.length)]
  const rocks = ['#94847b', '#978776', '#a28a72', '#968266', '#b6a48d', '#6e5f56', '#745b48']
  const pale = ['#e7a8c4', '#bb8db9', '#ffdead', '#eeefdc', '#ab9dd8']
  const yellow = ['#ffbf2a', '#d99421', '#f3d755', '#ffd04b']
  function sign(x, z, y, h, w, text, a = PI / 2, c = '#245749') {
    shape('box', x, y + h * 0.442, z, 0.042, h + 0.12, 0.046, '#8c7653', a)
    shape('box', x, y + h, z, w, w * 0.439, 0.035, c, a)
    const front = art.sign(text, c, '#fcfaee', 5.34)
    shape(
      'plane',
      x + Math.sin(a) * 0.0189,
      y + h,
      z + Math.cos(a) * 0.0189,
      w * 0.95,
      w * 0.178,
      1,
      'white',
      a,
      front,
    )
  }
  function house(x, z, y, h, a) {
    shape('cyl', x, y + h * 0.47, z, 0.035, h, 0.035, '#828482')
    shape('cyl', x, y + h * 0.341, z, 0.121, 0.473, 0.121, '#9c9f91')
    shape('box', x, y + h, z, 0.195, 0.357, 0.186, '#78654f', a)
    shape(
      'box',
      x + 0.097 * Math.sin(a),
      y + h + 0.021,
      z + 0.097 * Math.cos(a),
      0.167,
      0.256,
      0.013,
      '#b59569',
      a,
    )
    shape(
      'cyl',
      x + 0.108 * Math.sin(a),
      y + h + 0.071,
      z + 0.108 * Math.cos(a),
      0.055,
      0.018,
      0.055,
      '#31281b',
      a,
      art.simple,
      PI * 0.5,
    )
    shape('box', x, y + h + 0.173, z, 0.236, 0.033, 0.278, '#675e4f', a, art.simple, 0.172)
  }
  function tag(x, z, y) {
    const yaw = rnd() * 0.64 + 1.1
    shape('box', x, y + 0.091, z, 0.021, 0.21, 0.017, '#9c9b87', yaw)
    shape('box', x, y + 0.199, z, 0.201, 0.057, 0.018, '#d1d2bd', yaw, art.simple, -0.5)
  }
  function smallTree(x, z, h, w) {
    const y = surface(x, z)
    const fork = [x + 0.07, y + h * 0.43, z - 0.05]
    beam([x, y - 0.203, z], fork, h * 0.047, '#645039', 'trunk')
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4,
        r = 0.252 * w + 0.071 * rnd()
      const b = [x + r * Math.cos(a), y + h * (0.643 + rnd() * 0.229), z + r * Math.sin(a)]
      beam(fork, b, 0.051, '#68523f', 'trunk')
      shrub(
        b[0],
        b[2],
        h * 0.379,
        w * 0.669,
        b[1] - h * 0.155,
        false,
        choose(['#6f8926', '#5d8c37', '#436d2c']),
      )
    }
  }

  // Shrub Slope. Large stones stand at the foot of the bank. Two
  // levels of smaller stones pass between a pair of narrow step runs.
  // These are garden edging rather than a separate pedestrian path.
  const sizes = [0.628, 0.808, 1.046, 0.725, 0.929, 1.014, 0.949, 0.764, 1.063, 0.73, 0.693]
  let z0 = -20.94
  for (const [j, size] of sizes.entries()) {
    const z = z0 - size * 0.491
    const x = -2.957 - 0.13 * rnd() - 0.158 * Math.max(0, -z - 27.4)
    const h = j === 3 || j === 9 ? 0.36 : 0.463 + rnd() * 0.219
    stone(x, z, 0.798 + rnd() * 0.126, h, size * 1.209, choose(rocks), rnd() * 0.274, 0.344, 0.341)
    if (j % 3 === 0) blades(x + 0.116, z - size * 0.38, 0.337, 0.481, 0.342)
    z0 -= size * 0.962
  }
  for (let i = 0; i < 28; i++) {
    const z = -21.27 - i * 0.29
    const x = -3.566 - 0.326 * rnd()
    const y = surface(x, z)
    blades(x, z, 0.544 + 0.347 * rnd(), 0.424 + 0.283 * rnd(), y, choose(['#456f30', '#617b35', '#4e792a']))
    if (i % 3 === 0)
      wild(x + 0.169, z, 0.644, 0.306, choose(['#9786c7', '#8a77bc', '#eae9d1']), 3, false, y, 0.112)
  }
  for (const x of [-4.78, -6.931]) {
    for (let i = 0; i < 31; i++) {
      const z = -21.296 - i * 0.266 + rnd() * 0.045
      if (Math.min(Math.abs(z + 23.32), Math.abs(z + 27.382)) < 0.345) continue
      const u = x + 0.094 * Math.sin(z * 1.94) + 0.14 * rnd()
      stone(
        u,
        z,
        0.364,
        0.196 + rnd() * 0.173,
        0.26 + rnd() * 0.274,
        choose(rocks),
        rnd(),
        surface(u, z),
        0.318,
      )
    }
  }
  for (const z of [-23.32, -27.382]) {
    for (let i = 0; i < 9; i++) {
      const x = -4.06 - i * 0.367,
        top = surface(x - 0.152, z) + 0.087
      shape('box', x, top - 0.241, z, 0.386, 0.474, 0.571 + rnd() * 0.119, '#786150', 0, stoneFinish)
      shape(
        'box',
        x,
        top - 0.016,
        z,
        0.407,
        0.064,
        0.673,
        choose(['#b79f7e', '#c2b497', '#b9a77e']),
        0,
        treadFinish,
      )
    }
  }
  for (const [x, z, h, w] of [
    [-8.428, -21.744, 2.296, 2.039],
    [-6.105, -22.31, 1.02, 1.22],
    [-5.872, -24.48, 0.819, 1.375],
    [-5.792, -26.662, 0.658, 1.034],
    [-6.442, -28.893, 1.313, 1.523],
    [-8.43, -25.291, 1.059, 1.375],
    [-8.227, -26.72, 0.573, 1.192],
    [-5.113, -25.459, 0.48, 0.626],
  ]) {
    shrub(x, z, h, w, surface(x, z) - 0.23 * h)
  }
  smallTree(-5.491, -21.886, 2.674, 1.858)
  for (let i = 0; i < 19; i++) {
    const x = -4.206 - 0.328 * rnd(),
      z = -21.4 - i * 0.427
    if (Math.min(Math.abs(z + 23.32), Math.abs(z + 27.38)) > 0.411)
      wild(x, z, 0.38 + rnd() * 0.33, 0.517, choose(pale), low ? 2 : 4)
  }

  // A fieldstone circle at the turn. Fit the open side to the walk,
  // with paving toward the slope and a dark shallow water bowl below.
  const [cx, cz] = spiralCenter
  const base = surface(cx, cz)
  const materials = ['#ad9170', '#bba382', '#95896e', '#b2a58c', '#a59478']
  const segment = (a) => [a + 1.58, 0.208 + a / 11.993, 0.129 + 0.253 * (1 - a / 12.58) ** 2]
  const polar = (a, r, h) => [cx + Math.sin(a) * r, base + h, cz + Math.cos(a) * r]
  function soil(a, inner) {
    const [t, r, y] = segment(a)
    return polar(t, Math.max(0, r - (inner ? 0.478 : 0.06)), y + (inner ? 0.021 : 0))
  }
  for (let i = 0; i < 126; i++) {
    const a = (i * 12.58) / 126,
      b = ((i + 1) * 12.58) / 126,
      A = soil(a, 0),
      B = soil(b, 0)
    art.poly([A, B, soil(b, 1), soil(a, 1)], '#554337', stoneFinish)
    art.poly([A, B, [B[0], base - 0.15, B[2]], [A[0], base - 0.15, A[2]]], '#54402d')
  }
  for (let j = 0; j < 5; j++) {
    let a = j % 2 ? 0.31 : 0,
      i = 0
    while (a < 12.53) {
      const [t, r, y] = segment(a)
      if (j * 0.091 > y + 0.051) break
      const b = Math.min(12.66, a + 0.244 / Math.hypot(r + 0.008 / r, 1 / 11.993))
      const [u, d] = segment(b)
      const [x, , z] = polar(t, r, 0),
        [X, , Z] = polar(u, d, 0)
      shape(
        'box',
        (x + X) * 0.5,
        base + 0.013 + j * 0.091,
        (z + Z) * 0.5,
        Math.hypot(x - X, z - Z) - 0.005,
        0.088,
        0.167,
        choose(materials),
        Math.atan2(z - Z, X - x),
        stoneFinish,
        0,
        0.021 * rnd(),
      )
      if (!j) {
        const [fx, , fz] = polar(t, Math.max(0, r - 0.261), 0)
        if (i % 4 === 2) blades(fx, fz, 0.323, 0.354, base + y - 0.036)
        if (i % 5 === 0) wild(fx, fz, 0.331, 0.256, choose(pale), 3, false, base + y - 0.021, 0.064)
        if (i % 13 === 4) tag(fx, fz, base + y - 0.03)
      }
      a = b
      i++
    }
  }
  shape('cyl', cx, base + 1.031, cz, 0.031, 1.738, 0.031, '#697069')
  shape('cyl', cx, base + 1.902, cz, 0.137, 0.126, 0.137, '#426c55')
  const dishX = cx - 0.125,
    dishZ = cz - 1.211,
    water = surface(dishX, dishZ)
  shape('cyl', dishX, water + 0.118, dishZ, 0.622, 0.201, 0.622, '#463c33')
  shape('cyl', dishX, water + 0.221, dishZ, 0.628, 0.04, 0.628, '#1f2629')
  shape('cyl', dishX, water + 0.242, dishZ, 0.559, 0.013, 0.559, '#4b656f', 0, art.glass)
  for (let j = 0; j < 17; j++) {
    const a = j * 0.382
    stone(
      dishX + 0.339 * Math.cos(a),
      dishZ + 0.339 * Math.sin(a),
      0.156,
      0.125,
      0.188,
      choose(rocks),
      a,
      water + 0.043,
    )
  }
  for (let i = 0; i < 37; i++) {
    const a = (i * TAU) / 37
    const x = cx + Math.sin(a) * 1.485,
      z = cz + Math.cos(a) * 1.485
    if ((x < cx - 0.49 && z < cz - 0.31) || Math.hypot(x - dishX, z - dishZ) < 0.501) continue
    shape(
      'box',
      x,
      surface(x, z) - 0.015,
      z,
      0.197,
      0.086,
      0.335,
      choose(materials),
      a + 0.032 * rnd(),
      stoneFinish,
    )
  }
  sign(-2.805, -34.512, surface(-2.805, -34.512), 0.717, 0.695, 'POLLINATOR GARDEN', 1.167)

  // River oats, coneflowers, scarlet wildflowers, a lattice and pots
  // separate the prairie, hummingbird and Zen beds along the high wall.
  for (let i = 0; i < 42; i++) {
    const z = -30.363 - rnd() * 2.146,
      x = -4.86 - rnd() * 1.946
    if (Math.hypot(x - cx, z - cz) < 1.632) continue
    if (i % 3 === 0) blades(x, z, 0.676, 0.696)
    else wild(x, z, 0.522 + rnd() * 0.401, 0.44, choose(['#bf2231', '#a9232a', '#c13a34']), 5, true)
  }
  house(-6.84, -31.864, surface(-6.84, -31.864), 1.51, PI / 2)
  for (let i = 0; i < 29; i++) {
    const x = -2.62 - rnd() * 3.46,
      z = -34.92 - rnd() * 1.546
    if (z < -35.846 && x > -3.116) continue
    if (i % 4 === 1) blades(x, z, 0.721 + rnd() * 0.424, 0.542)
    else
      wild(
        x,
        z,
        0.49 + rnd() * 0.769,
        0.418,
        i % 3 === 1 ? '#ca97ad' : choose(yellow),
        3,
        false,
        surface(x, z),
        0.101,
      )
  }
  for (let i = 0; i < 7; i++) {
    const z = -36.451 - i * 0.165
    const y = surface(-7.13, z)
    if (i % 2 === 0) shape('box', -7.13, y + 0.614, z, 0.034, 1.389, 0.033, '#364336')
    beam([-7.13, y + 0.16 + i * 0.182, -36.414], [-7.13, y + 0.16 + i * 0.182, -37.446], 0.028, '#364336')
  }
  const x = -5.93,
    z = -37.26,
    y = surface(x, z)
  shape('cyl', x, y + 0.271, z, 0.828, 0.583, 0.828, '#8b6b4e')
  shape('cyl', x, y + 0.567, z, 0.779, 0.018, 0.779, '#41372c')
  for (let i = 0; i < 2; i++) shape('cyl', x, y + 0.125 + i * 0.334, z, 0.842, 0.025, 0.842, '#535245')
  for (let i = 0; i < 16; i++) {
    const a = (i * TAU) / 16
    beam(
      [x + 0.411 * Math.sin(a), y + 0.013, z + 0.411 * Math.cos(a)],
      [x + 0.411 * Math.sin(a), y + 0.558, z + 0.411 * Math.cos(a)],
      0.017,
      '#564633',
    )
  }
  wild(x, z, 0.541, 0.653, '#f4eadd', 5, true, y + 0.554)
  for (let i = 0; i < 12; i++) {
    const a = -6.949 + rnd() * 0.841,
      b = -35.732 - rnd() * 3.96
    if (Math.hypot(a - x, b - z) > 0.545) blades(a, b, 0.33 + rnd() * 0.166, 0.414)
  }
  tag(-5.294, -37.09, surface(-5.294, -37.09))
  art.flush()

  const at = (u, v) => world(seligAxis, u, v)
  const facing = seligAxis.a
  // The Monarch bed has a continuous short hedge under the windows.
  // The taller, broad-leaved stems are in front, next to the walk.
  for (let i = 0; i < 17; i++) {
    const [x, z] = at(-16.534 + i * 0.731, -5.325)
    const y = surface(x, z)
    shrub(x, z, 0.942 + rnd() * 0.164, 1.061, y, false, choose(['#668626', '#507321', '#5b7e28']))
    if (i < 1 || i > 15) continue
    for (let j = 0; j < 2; j++) {
      const [a, b] = at(-16.534 + i * 0.731 + rnd() * 0.419, -5.849 + rnd() * 0.141)
      const h = i === 7 || i === 9 || i === 14 ? 1.43 + rnd() * 0.326 : 0.23 + rnd() * 0.624
      if (j === 1) blades(a, b, 0.386 + rnd() * 0.363, 0.486)
      else
        wild(
          a,
          b,
          h,
          0.573,
          choose(['#e48042', '#ede0db', '#e6ba97', '#efc431']),
          3,
          true,
          surface(a, b),
          0.067,
        )
      if (!j && i % 3 === 0) tag(a + 0.113, b - 0.19, surface(a, b))
    }
  }
  {
    const [x, z] = at(-11.126, -5.992)
    sign(x, z, surface(x, z), 0.742, 0.457, 'Monarch Garden', PI + facing, '#35725c')
    const [a, b] = at(-12.61, -5.889)
    house(a, b, surface(a, b), 1.381, PI + facing - 0.238)
  }
  // Diana Patch is on the opposite side of the walk. Leave the narrow
  // concrete run clear between the garden and the dark planting bed.
  smallTree(7.74, -51.472, 2.872, 1.918)
  smallTree(11.237, -50.742, 2.156, 1.324)
  const flowerRow = (u, v, h, colors) => {
    const [x, z] = at(u, v)
    if (h > 0.581 || rnd() > 0.32) wild(x, z, h, 0.415, choose(colors), 3, h > 0.882, surface(x, z), 0.074)
    else blades(x, z, h, 0.457)
  }
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 18; i++) {
      const u = -13.128 + i * 0.454 + 0.218 * rnd()
      const v = -8.623 - j * 0.425 - rnd() * 0.173
      const [x, z] = at(u, v)
      if (z < -52.528 || x > 12.23 || z > -47.885 || (x < 4.42 && z < -51.77)) continue
      flowerRow(u, v, j === 2 ? 0.764 + 1.024 * rnd() : 0.239 + rnd() * 0.472, pale)
      if (j === 0 && i % 4 === 0) tag(x - 0.096, z + 0.11, surface(x, z))
    }
  }
  for (let i = 0; i < 3; i++) {
    const [x, z] = at(-8.027 + i * 0.591, -9.121)
    const y = surface(x, z)
    let prev
    for (let k = 0; k < 10; k++) {
      const a = (k * PI) / 9
      const p = [x + 0.287 * Math.cos(a), y - 0.049 + 0.846 * Math.sin(a), z]
      if (k > 0) beam(prev, p, 0.013, '#394234')
      prev = p
    }
  }
  sign(10.286, -48.915, surface(10.286, -48.915), 0.71, 0.418, 'Diana Patch', facing + 0.183)
  art.flush()

  const { box, part } = frame(art, seligAxis)
  // A small raised mulch pocket, ending at the porch coping, is visible
  // in the school photograph of the Diana Patch. The cabinet and its
  // color are interpreted from the returns under the first window.
  box(-4.763, -2.738, -7.852, -5.29, 205.004, 206.051, '#825044', stoneFinish)
  box(-4.778, -4.693, -7.863, -6.163, 205.842, 206.113, '#c6b9a4', treadFinish)
  box(-4.91, -2.747, -5.912, -5.012, 205.795, 206.18, '#c8b99f', treadFinish)
  box(-5.439, -4.485, -5.842, -4.978, 206.152, 207.291, '#667664')
  for (let j = 0; j < 17; j++)
    box(-5.343, -4.576, -5.872, -5.829, 206.281 + j * 0.051, 206.308 + j * 0.051, '#48524a')
  box(-5.465, -4.464, -5.88, -4.948, 207.28, 207.339, '#808b80')
  for (let j = 0; j < 68; j++) {
    const [x, z] = at(-4.581 + rnd() * 1.645, -5.96 - rnd() * 1.693)
    stone(
      x,
      z,
      0.096 + rnd() * 0.1,
      0.051,
      0.133,
      choose(['#8e4d39', '#79442f', '#824030', '#703921']),
      rnd() * PI,
      0.04,
    )
  }
  // Alternating fired-clay squares and dark mulch, below the east wing.
  const tiles = ['#c78356', '#b97652', '#d39870', '#d2906b', '#d29566', '#c7895d']
  // The pavers and the pavement fall together. No risers between tiles.
  const edge = 0.3048
  for (let i = 0; i < 32; i++) {
    const u = 4.3 + (i + 0.5) * edge
    const y = eastBedHeight(u)
    part(u, -5.362, 206 + y + 0.004, 0.305, 0.151, 0.349, '#b3a28f', treadFinish, 0, 'box', 0, -0.00842)
    part(u, -7.285, 206 + y + 0.012, 0.305, 0.115, 0.046, '#b28965', treadFinish, 0, 'box', 0, -0.00842)
    if (i % 5 === 3) {
      const [a, b] = at(u, -5.11)
      const h = 0.49 + rnd() * 0.18
      for (let j = -1; j < 2; j++) {
        const [x, z] = at(u + 0.289 * j, -5.205)
        beam([a, y + 0.094, b], [x, y + h, z], 0.045, '#563f33', 'trunk')
      }
      const [x, z] = at(u, -5.261)
      shrub(x, z, 0.696, 1.289, y + h - 0.141, false, choose(['#506b2d', '#516133', '#48662b']))
    }
    for (let j = 0; j < 6; j++) {
      const v = -5.43 - (j + 0.5) * edge
      const [a, b] = at(u, v)
      if ((i + j) % 2 === 0)
        part(
          u,
          v,
          206 + y - 0.006,
          edge - 0.006,
          edge - 0.006,
          0.061,
          choose(tiles),
          treadFinish,
          0,
          'box',
          0,
          -0.00842,
        )
      else {
        if (rnd() < 0.242) flowerRow(u, v, 0.132 + rnd() * 0.231, pale)
        if (j === 5 && i % 6 === 2) tag(a, b, y)
      }
    }
  }
  {
    const [x, z] = at(4.49, -6.944)
    sign(x, z, surface(x, z), 0.586, 0.513, 'Checkerboard', PI + facing)
  }
  art.flush()
}
