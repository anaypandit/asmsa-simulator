import { Euler, Vector3 } from 'three'

// East Harding, 2-3-scaled.jpeg. This photograph has no room number.
// Test the shape of the repeated fittings with a reachable comparison
// camera in one of the estimates, without assigning a historical room.
export const vanityView = {
  label: 'Selig vanity',
  room: 'wash-2-2',
  pose: [3.725, 1.521, 3.599, 2.7807963, -0.3028, -0.022],
  lens: [590, 442, 431.626, 295, 221],
}

export function vanityMarks({ select, at, trace }) {
  const one = (match) => select((p) => !p.layer && match(p))
  const corner = (p, u, v, w) =>
    new Vector3(u * p.w * 0.5, v * p.h * 0.5, w * p.d * 0.5)
      .applyEuler(new Euler(p.pitch || 0, p.a || 0, p.roll || 0, 'YXZ'))
      .add(p)
  const start = one((p) => p.d === 0.575 && p.w > 0.4)
  const end = one((p) => p.d === 0.575 && p.w < 0.2)
  const side = one((p) => p.h === 0.097 && p.w === 0.024)
  const back = one((p) => p.h === 0.097 && p.d === 0.024)
  const mirror = one((p) => p.h === 0.824 && p.d === 0.028)
  const wall = one((p) => p.h === 1.197 && p.w > 0.6 && p.w < 0.7)
  const left = one((p) => p.h === 1.197 && p.w < 0.1)
  const plate = one((p) => p.w === 0.071 && p.h === 0.115)
  const tap = one((p) => p.w === 0.054 && p.h === 0.012)
  const eye = one((p) => p.kind === 'ball' && p.w === 0.149)
  const cupboard = one((p) => p.h === 0.749 && p.w < 0.2)
  at('Counter by doorway', corner(start, -1, 1, 1), 244, 205)
  at('Counter outside', corner(end, 1, 1, 1), 344, 292)
  at('Counter at wall', corner(end, 1, 1, -1), 479, 262)
  at('Door-side edge', corner(start, -1, -1, 1), 244, 209)
  at('Outer edge', corner(end, 1, -1, 1), 344, 300)
  at('Back edge', corner(end, 1, -1, -1), 479, 270)
  at('Splash inside', corner(back, -1, 1, -1), 335, 176)
  at('Splash return', corner(side, 1, 1, 1), 243, 188)
  at('Splash end', corner(back, 1, 1, -1), 482, 237)
  at('Wall tile inside', corner(wall, 1, 1, 1), 338, 139)
  at('Wall tile at trim', corner(wall, -1, 1, 1), 238, 147)
  at('Wall tile opposite', corner(left, -1, 1, 1), 28, 164)
  at('Outlet', corner(plate, 0, 0, 1), 295, 161)
  at('Faucet', corner(tap, 0, -1, 0), 401, 234)
  at('Mirror bottom left', corner(mirror, -1, -1, 1), 381, 190)
  at('Mirror bottom right', corner(mirror, 1, -1, 1), 461, 223)
  at('Mirror top left', corner(mirror, -1, 1, 1), 389, 10)
  trace(
    'Mirror right',
    [corner(mirror, 1, 1, 1), corner(mirror, 1, -1, 1)],
    [
      [480, 0],
      [470, 139],
    ],
  )
  trace(
    'Cabinet side',
    [corner(cupboard, 1, 1, -1), corner(cupboard, 1, -1, -1)],
    [
      [462, 428],
      [468, 366],
      [478, 271],
    ],
  )
  trace(
    'Door sill',
    [corner(left, -1, -1, 1), corner(wall, -1, -1, 1)],
    [
      [85, 365],
      [242, 327],
    ],
  )
  at('Dispenser window', corner(eye, 0, 0, 1), 488, 122)
}
