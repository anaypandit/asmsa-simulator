import assert from 'node:assert/strict'

// ASMSA twin-room photograph. The room assignment, bed pair and
// items hidden behind the seated student are illustrations.
export function twinMarks({ model, room, pieces, select, at }) {
  const { x, z, w, head } = model.windows.find((p) => p.room === room.id)
  const wall = select((p) => p.z === z && p.x < x && p.w > 2 && p.h === room.height)
  at('Plaster return', { x: wall.x - wall.w / 2 + wall.d / 2, y: wall.h, z: z + wall.d / 2 }, 162, 90)
  for (const [side, u] of [
    [-1, 610],
    [1, 861],
  ])
    at('Window head ' + side, { x: x + (side * w) / 2, y: head, z: z + wall.d / 2 }, u, 118)
  const cross = select((p) => p.h === 0.04 && p.y > 1.8 && p.z < z + 0.02 && p.w > 0.78 && p.w < 1)
  at('Sash meeting rail', { x: cross.x, y: cross.y, z: cross.z + cross.d / 2 }, 704, 242)
  for (const [top, left, y, right, v] of [
    [true, 181, 111, 441, 120],
    [false, null, null, 442, 283],
  ]) {
    const r = select((p) => p.mat === 'oak #65371f' && p.y > 2 === top)
    if (top) at('Poster rail left', { x: r.x - r.w / 2, y: r.y, z: r.z + r.d / 2 }, left, y)
    at(top ? 'Poster rail right' : 'Poster base', { x: r.x + r.w / 2, y: r.y, z: r.z + r.d / 2 }, right, v)
  }
  const atlas = model.panels.find((p) => p.key === 'double-atlas')
  for (const [s, u, v] of [
    [1, 106, 93],
    [-1, 101, 343],
  ])
    at('Atlas ' + s, { x: atlas.x, y: atlas.y + (atlas.h * s) / 2, z: atlas.z - atlas.w / 2 }, u, v)
  const rack = pieces.filter((p) => p.w === 0.742 && p.h === 0.022).sort((a, b) => b.y - a.y)
  assert.equal(rack.length, 5)
  for (const [i, [left, y, right, v]] of [
    [452, 267, 649, 264],
    [455, 371, 650, 363],
    [null, null, 651, 472],
    [null, null, 653, 574],
  ].entries()) {
    const r = rack[i]
    const edge = (s) => ({ x: r.x + (s * r.w) / 2, y: r.y + r.h / 2, z: r.z + r.d / 2 })
    if (left) at('Rack left ' + i, edge(-1), left, y)
    at('Rack right ' + i, edge(1), right, v)
  }
  const posts = pieces
    .filter((p) => p.mat === 'metal #2a2926' && p.h > 1.89 && p.x < rack[0].x)
    .sort((a, b) => a.z - b.z)
  for (const [i, [u, v]] of [
    [444, 230],
    [452, 225],
  ].entries()) {
    const p = posts[i]
    at('Upright ' + i, { x: p.x, y: p.h, z: p.z }, u, v)
  }
  const tray = select((p) => p.mat === 'oak #ca914f' && p.w === 0.306)
  for (const [s, u] of [
    [-1, 511],
    [1, 589],
  ])
    at(
      'Tray ' + s,
      { x: tray.x + (tray.w * s) / 2, y: tray.y + tray.h / 2, z: tray.z + tray.d / 2 },
      u,
      242,
    )
  const flask = select((p) => p.mat === '#abb950' && p.h === 0.031)
  at('Flask cap', { ...flask, y: flask.y + flask.h / 2 }, 469, 309)
  const mirror = select((p) => p.mat === 'metal #b89054' && p.w === 0.18 && p.h === 0.019)
  at('Mirror', mirror, 597, 400)
  const shade = select((p) => p.kind === 'shadeCone' && p.w === 0.144 && p.x < rack[0].x)
  at('Clamp light', shade, 415, 250)
  const board = select((p) => p.mat === 'oak #372b23' && p.w === 0.56)
  for (const [s, u, v] of [
    [-1, 706, 268],
    [1, 826, 267],
  ]) {
    const h = board.h / 2,
      d = board.d / 2,
      t = board.pitch
    at(
      'Corkboard ' + s,
      {
        x: board.x + (s * board.w) / 2,
        y: board.y + h * Math.cos(t) - d * Math.sin(t),
        z: board.z + h * Math.sin(t) + d * Math.cos(t),
      },
      u,
      v,
    )
  }
  const desk = select((p) => p.w === 1.24 && p.h === 0.044 && p.z < 13)
  at('Desk corner', { x: desk.x - desk.w / 2, y: desk.y + desk.h / 2, z: desk.z + desk.d / 2 }, 670, 514)
  const lamp = select((p) => p.mat === 'metal #bebeb1' && p.w === 0.209)
  at('Desk lamp', lamp, 811, 405)
  const joint = select((p) => p.w === 0.031 && p.h === 0.023 && p.z < 13)
  at('Lamp pivot', joint, 870, 391)
}
