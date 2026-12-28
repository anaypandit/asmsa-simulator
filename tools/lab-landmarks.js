import assert from 'node:assert/strict'

// The source is ASMSA's March 2022 laboratory picture, 2048 × 1462.
// Compare the actual corners after each change. Skip the upper corner
// outside the photograph and the rear worktop edge hidden by equipment.
export function lifeMarks({ model, room, at }) {
  const { list, find, corner, mark } = helpers(model, room, at)
  // The full-height supply case and its three neighbours. Mark the
  // head and sill on both center joints and two joints between units.
  const bay = find((p) => p.w === 0.027 && p.h === 2.485 && Math.abs(p.z + 2.833) < 0.011)
  mark('bay head', corner(bay, 1, 1, 1), 276, 482)
  mark('bay foot', corner(bay, 1, -1, 1), 306, 1095)
  const rails = list.filter((p) => p.x < -16.4 && p.w === 1.195 && p.h === 0.044).sort((a, b) => b.z - a.z)
  const [bottom, top] = rails
  assert.ok(bottom.y < top.y)
  mark('sill', corner(bottom, -1, -1, 1), 290, 720)
  for (const [i, u, v, a, b] of [
    [0, 450, 485, 458, 708],
    [1, 582, 487, 592, 711],
    [2, 715, 486, 721, 703],
    [3, 842, 487, 849, 704],
  ]) {
    const k = i - (i % 2)
    mark('rear head ' + i, corner(rails[k + 1], i % 2, 1, 1), u, v)
    mark('rear sill ' + i, corner(rails[k], i % 2, -1, 1), a, b)
  }
  // The sink cuts across the far worktop. The long piece still ends
  // at the photographed corner beside the olive floor tiles.
  const far = find((p) => p.mat.startsWith('resin ') && p.w > 2 && p.d === 1.202),
    near = find((p) => p.w === 3.498 && p.d === 1.259)
  mark('far counter', corner(far, -1, 1, 1), 311, 988)
  mark('near counter rear', corner(near, -1, 1, -1), 312, 1146)
  mark('near counter front', corner(near, -1, 1, 1), 313, 1428)
  for (const [x, z, i, j, u, v] of [
    [-12.78, -4.16, 1, -1, 974, 13],
    [-12.78, -4.16, -1, 1, 619, 124],
    [-12.78, -4.16, -1, -1, 857, 137],
    [-15.22, -4.16, 1, 1, 559, 225],
    [-15.22, -4.16, 1, -1, 767, 234],
    [-15.22, -4.16, -1, 1, 526, 289],
    [-15.22, -4.16, -1, -1, 703, 297],
    [-12.78, -5.8, 1, 1, 1309, 38],
    [-12.78, -5.8, 1, -1, 1552, 57],
    [-12.78, -5.8, -1, -1, 1366, 161],
  ]) {
    const light = find((p) => p.mat === 'glow #fffced' && Math.hypot(x - p.x, z - p.z) < 0.07)
    mark('light ' + u, corner(light, i, -1, j), u, v)
  }
  for (const [width, i, j, u, v] of [
    [0.8, -1, 1, 1576, 333],
    [0.8, 1, 1, 1741, 285],
    [0.8, 1, -1, 1750, 667],
    [0.8, -1, -1, 1587, 678],
    [1.201, -1, 1, 1871, 245],
    [1.201, -1, -1, 1883, 665],
  ]) {
    const rail = find(
      (p) =>
        p.w === width && p.h === 0.044 && p.z < -6.85 && p.x < -11.04 && (j === 1 ? p.y > 2.4 : p.y < 1.7),
    )
    mark('window case ' + u, corner(rail, i, j, 1), u, v)
  }
  const tiles = model.polygons
    .filter((p) => p.room === room.id && p.mat === 'vct #82815d')
    .flatMap((p) => p.vertices)
  // The pattern repeats every four tiles. These are individual
  // corners on the two staggered lines of olive inserts in the aisle.
  for (const [i, j, u, v] of [
    [-52, -8, 269, 74],
    [-48, -8, 247, 137],
    [-44, -8, 222, 226],
    [-40, -8, 190, 356],
    [-49, -7, 132, 127],
    [-45, -7, 88, 207],
    [-41, -7, 22, 333],
    [-50, -7, 138, 115],
    [-46, -7, 98, 189],
    [-42, -7, 42, 302],
  ]) {
    const vertex = tiles.find(
      ([x, , z]) => Math.hypot(x + 0.288 - (i * 2.438) / 8, z + 0.136 - (j * 2.438) / 8) < 0.004,
    )
    assert.ok(vertex)
    mark('inlay ' + i, vertex, (u * 318) / 348, 1064 + (v * 318) / 348)
  }
  for (const [x, lid, i, j, u, v] of [
    [-9.7, 1, -1, -1, 401, 1121],
    [-9.7, 1, 1, -1, 724, 1098],
    [-9.7, 1, -1, 1, 434, 1165],
    [-9.7, 1, 1, 1, 784, 1136],
    [-9.7, 0, -1, 1, 449, 1274],
    [-9.7, 0, 1, 1, 794, 1241],
    [-12.67, 1, -1, 1, 344, 898],
    [-12.67, 1, 1, 1, 504, 896],
    [-12.67, 0, -1, 1, 351, 979],
    [-12.67, 0, 1, 1, 506, 971],
  ]) {
    const box = find((p) => Math.abs(p.x - x) < 0.03 && p.w === (lid ? 0.368 : 0.365))
    mark('cooler ' + u, corner(box, i, lid ? 1 : -1, j), u, v)
  }
  const cap = find((p) => p.h === 0.017 && p.w === 0.052),
    cup = find((p) => p.w === 0.117 && p.h === 0.188)
  mark('turret foot', [cap.x, 0.921, cap.z], 1878, 1115)
  mark('turret cap', corner(cap, 0, 1, 0), 1870, 840)
  mark('cup foot', corner(cup, 0, -1, 0), 2016, 1144)
  mark('cup rim', corner(cup, 0, 1, 0), 2013, 979)
}

function helpers(model, room, at) {
  function mark(name, [x, y, z], u, v) {
    at(name, { x, y, z }, u, v)
  }
  const list = model.pieces.filter((p) => p.room === room.id && !p.shell)
  function find(check) {
    const p = list.find(check)
    assert.ok(p, String(check))
    return p
  }
  function corner(p, i, y, j) {
    const s = Math.sin(p.a),
      c = Math.cos(p.a),
      u = (i * p.w) / 2,
      v = (j * p.d) / 2
    return [p.x + c * u + s * v, p.y + (y * p.h) / 2, p.z - s * u + c * v]
  }
  return { list, find, corner, mark }
}

// Chemistry Olympiad, May 2024, 2048 × 1463. Work from the parts
// themselves, including the seams beside the other pieces of casework.
// People hide the lower left of the chart and much of the counter.
export function chemistryMarks({ model, room, at }) {
  const { list, find, corner, mark } = helpers(model, room, at)
  const sortX = (a, b) => a.x - b.x
  const panel = (key) => model.panels.find((p) => p.room === room.id && p.key.startsWith(key))
  const chart = panel('chem-elements')
  const board = panel('board-')
  mark('wall corner', [room.x0 + 0.072, room.height, room.z0 + 0.072], 1404, 154)
  mark('chart UL', corner(chart, -1, 1, 0), 297, 309)
  mark('chart UR', corner(chart, 1, 1, 0), 1225, 309)
  mark('chart LR', corner(chart, 1, -1, 0), 1243, 773)
  mark('whiteboard head', corner(board, 1, 1, 0), 140, 311)
  mark('whiteboard foot', corner(board, 1, -1, 0), 156, 818)
  const desk = find((p) => p.d === 0.801 && p.w > 2 && p.mat.startsWith('resin '))
  mark('desk edge', corner(desk, 1, 1, 1), 206, 919)
  const face = find((p) => Math.abs(p.h - 0.922) < 0.0001 && p.w === 0.023 && p.z > 3 && p.z < 3.16)
  mark('desk panel', corner(face, 1, -1, 1), 215, 1332)
  const fronts = list.filter((p) => p.z < -0.69 && p.h === 0.044 && p.mat === 'oak #ae6b33')
  const top = fronts.filter((p) => p.y > 2.4).sort(sortX)
  const bottom = fronts.filter((p) => p.y < 1.7).sort(sortX)
  mark('cabinet head', corner(top[0], -1, 1, 1), 1273, 361)
  mark('third cabinet head', corner(top[2], -1, 1, 1), 1671, 297)
  mark('fourth cabinet head', corner(top[3], -1, 1, 1), 2011, 233)
  mark('far base at appliance', corner(bottom[0], -1, -1, 1), 1277, 645)
  mark('cabinet underside', corner(bottom[3], -1, -1, 1), 2015, 657)
  const center = (p, q) => [(p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2]
  const barrels = list.filter((p) => p.h === 0.098 && p.z < -0.66 && p.mat === 'metal #27211b')
  const upper = barrels.filter((p) => p.y > 2).sort(sortX)
  const lower = barrels.filter((p) => p.y < 2).sort(sortX)
  for (const [i, u, v, a, b] of [
    [4, 1672, 370],
    [6, 2010, 316, 2015, 582],
  ]) {
    mark('upper hinge ' + i, center(upper[i - 1], upper[i]), u, v)
    // The lower hinge at the first seam is entirely covered.
    if (a) mark('lower hinge ' + i, center(lower[i - 1], lower[i]), a, b)
  }
  const pulls = list.filter((p) => p.w === 0.0125 && Math.abs(p.h - 0.118) < 1e-6 && p.z < -0.6).sort(sortX)
  at('left pull', pulls[4], 1811, 546)
  at('right pull', pulls[5], 1836, 534)
  const lamps = list.filter((p) => p.mat === 'glow #fffced' && p.x < 3.6).sort((a, b) => a.z - b.z)
  for (const [i, s, t, u, v] of [
    [1, -1, 1, 168, 83],
    [1, -1, -1, 419, 88],
    [1, 1, -1, 525, 3],
    [0, -1, 1, 965, 101],
    [0, -1, -1, 1179, 109],
    [0, 1, 1, 1139, 22],
    [0, 1, -1, 1384, 29],
  ])
    mark('panel ' + i + ' ' + s + ' ' + t, corner(lamps[i], s, -1, t), u, v)
  const vent = find((p) => p.mat === '#a5a298' && p.z < 2 && p.x < 4)
  for (const [s, t, u, v] of [
    [-1, 1, 774, 57],
    [-1, -1, 1034, 64],
    [1, 1, 856, 13],
    [1, -1, 1137, 21],
  ]) {
    mark('vent ' + s + ' ' + t, corner(vent, -t, -1, s), u, v)
  }
  const outlets = list
    .filter((p) => p.kind === 'soft' && p.mat === 'brushed #c7cacf' && p.z > 1.3 && p.z < 1.6)
    .sort(sortX)
  assert.equal(outlets.length, 2)
  const [far, near] = outlets
  for (const [s, j, t, u, v] of [
    [1, 1, 1, 1933, 1095],
    [1, -1, 1, 1935, 1267],
    [1, -1, -1, 1992, 1256],
    [-1, -1, 1, 1871, 1254],
    [-1, 1, 1, 1868, 1101],
  ])
    mark('near outlet ' + s + ' ' + j + ' ' + t, corner(near, s, j, t), u, v)
  mark('far outlet TL', corner(far, -1, 1, 1), 1164, 946)
  mark('far outlet TR', corner(far, 1, 1, -1), 1232, 945)
  mark('far outlet BL', corner(far, -1, -1, 1), 1164, 1035)
  mark('far outlet BR', corner(far, 1, -1, -1), 1233, 1031)
  const pad = panel('calculator')
  mark('calculator', corner(pad, 0, 0, 0), 1921, 1075)
  const cover = find((p) => p.w === 0.194 && p.d === 0.382)
  mark('housing back', corner(cover, -1, 1, -1), 1954, 948)
  mark('housing right', corner(cover, 1, 1, -1), 2044, 984)
  mark('housing nearest', corner(cover, 1, 1, 1), 1786, 997)
  mark(
    'housing base',
    corner(
      find((p) => p.w === 0.189 && p.d === 0.372),
      1,
      -1,
      1,
    ),
    1791,
    1244,
  )
  const wash = find((p) => p.mat === '#f8e14b')
  mark('wash bottle edge', corner(wash, 1, -1, 0), 1109, 1212)
  mark('wash bottle fill', corner(wash, 1, 1, 0), 1110, 1165)
  const cart = find((p) => p.w === 1.091 && p.y === 0.901)
  mark('cart rim', corner(cart, 1, 1, 1), 1226, 849)
  const oven = find((p) => p.w === 0.583 && p.mat === 'metal #c0c2bc')
  mark('machine head', corner(oven, -1, 1, 1), 1205, 642)
  mark('machine foot', corner(oven, -1, -1, 1), 1208, 807)
  mark('machine edge', corner(oven, 1, -1, 1), 1270, 812)
  const tile = model.polygons.find(
    (p) =>
      p.room === room.id &&
      p.mat === 'vct #82815d' &&
      Math.abs(p.vertices[0][0] - 3.893) < 0.074 &&
      Math.abs(p.vertices[0][2] - 3.324) < 0.074,
  )
  assert.ok(tile)
  mark('inset back', tile.vertices[0], 118, 1411)
  mark('inset front', tile.vertices[3], 136, 1445)
}
