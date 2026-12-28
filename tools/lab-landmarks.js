import assert from 'node:assert/strict'

// The source is ASMSA's March 2022 laboratory picture, 2048 × 1462.
// Compare the actual corners after each change. Skip the upper corner
// outside the photograph and the rear worktop edge hidden by equipment.
export function lifeMarks({ model, room, at }) {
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
