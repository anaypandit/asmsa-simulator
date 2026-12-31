import { Euler, Vector3 } from 'three'

// Visible marks in two images published by ASMSA. Both are close crops.
// An image fit tests this camera and these objects together. It cannot
// independently verify room size, room number or seating positions.
function local(p, x = 0, y = 0, z = 0) {
  return new Vector3(x, y, z).applyEuler(new Euler(p.pitch || 0, p.a || 0, p.roll || 0, 'YXZ')).add(p)
}
export function japaneseMarks({ model, select, at, trace }) {
  // DSC1_1114, 1024 by 683. Split and tray are partial lines, not points.
  const leaf = model.panels.find((p) => p.key === 'japanese-cities')
  const join = select((p) => p.mat === '#797b80' && Math.abs(p.x - leaf.x - 1.305) < 0.01)
  const tray = select((p) => p.w === 4.758 && p.h === 0.012)
  trace(
    'Joiner',
    [-1, 1].map((s) => local(join, 0, (s * join.h) / 2)),
    [
      [294, 10],
      [294, 59],
      [293, 125],
      [292, 163],
    ],
  )
  trace(
    'Tray lower edge',
    [-1, 1].map((s) => local(tray, (s * tray.w) / 2, -tray.h / 2, tray.d / 2)),
    [
      [260, 406],
      [471, 409],
      [850, 416],
      [883, 417],
    ],
  )
  // Center of the first character using the original panel canvas units.
  const point = (u, v) => local(leaf, leaf.w * (u / 2600 - 0.5), leaf.h * (0.5 - v / 1180))
  at('East, middle', point(435, 472), 453, 119)
  at('East, top', point(435, 423), 453, 101)
  at('East, bottom', point(435, 520), 453, 140)
}

export function motionMarks({ select, at, trace }) {
  // DSC2_0109, 683 by 1024. Use the solid tabletop, plate, pencils and
  // round ceiling fitting. The ball is shown at rest, the visitor moves.
  const plate = select((p) => p.mat === 'metal #363440' && p.h === 0.116)
  const slab = select(
    (p) =>
      p.mat === 'resin #282830' && Math.abs(p.x - plate.x) < 0.18 && p.z > plate.z && p.z < plate.z + 1,
  )
  const inset = select((p) => p.mat === '#242626' && p.x > 23)
  const blind = select((p) => p.mat === 'metal #68767e' && p.x > 21 && p.z < -11.8)
  const edge = (s, f) => local(s, (f * s.w) / 2, s.h / 2, -s.d / 2)
  at('Table, left', edge(slab, -1), 2, 766)
  at('Table, right', edge(slab, 1), 653, 751)
  trace(
    'Long edge',
    [-1, 1].map((s) => local(slab, -slab.w / 2, slab.h / 2, (s * slab.d) / 2)),
    [
      [159, 839],
      [324, 918],
      [550, 1021],
    ],
  )
  at('Left corner, scale plate', local(plate, -plate.w / 2, plate.h / 2, plate.d / 2), 395, 651)
  at('Right corner, scale plate', local(plate, plate.w / 2, plate.h / 2, plate.d / 2), 457, 652)
  at('Scale plate, foot', local(plate, 0, -plate.h / 2, plate.d / 2), 426, 761)
  for (const [color, tip, cap] of [
    ['#983bad', [459, 782], [336, 770]],
    ['#d96544', [553, 855], [358, 841]],
  ]) {
    const pencil = select((p) => p.mat === color && p.h === 0.126)
    at('Pencil, left', local(pencil, 0, 0.073, 0), ...cap)
    at('Pencil, right', local(pencil, 0, -0.075, 0), ...tip)
  }
  at('Ceiling inset', inset, 354, 30)
  trace(
    'Blind end',
    [-1, 1].map((s) => local(blind, (s * blind.w) / 2, -blind.h / 2)),
    [
      [61, 254],
      [157, 264],
    ],
  )
}
