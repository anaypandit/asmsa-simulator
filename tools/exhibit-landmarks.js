import { Euler, Vector3 } from 'three'
import { cabAxis, world } from '../src/layout.js'

// February 4 2025, DSC_0669 and DSC_0674. Pixel readings at half
// resolution. The displays are original so only compare their surrounds.
export const secondExhibitView = {
  label: 'exhibits, second angle',
  pose: [-16.508135, 1.712964, 3.180318, -2.390277, -0.002767, -0.048538],
  lens: [1024, 731.5, 739.225, 601.083, 301.334],
}
export function exhibitMarks(second = false) {
  return ({ model, at, trace }) => {
    const parts = model.pieces.filter((p) => p.room === 'office-stair1' && !p.layer)
    const match = (mat) => parts.filter((p) => p.mat === mat).sort((p, q) => p.y - q.y)
    const corner = (p, u, v, z) =>
      new Vector3((u * p.w) / 2, (v * p.h) / 2, (z * p.d) / 2)
        .applyEuler(new Euler(p.pitch || 0, p.a || 0, p.roll || 0, 'YXZ'))
        .add(p)
    const sills = match('oak #cc995b').filter((p) => p.h === 0.04 && p.d > 0.4)
    const covers = match('plaster #b7a68c')
    for (const [i, x, y, u, v] of second
      ? [
          [1, 650, 303, 654, 401],
          [3, 909, 27, 909, 121],
        ]
      : [
          [0, 378, 527, 378, 634],
          [2, 689, 229, 686, 328],
          [3, 820, 101, 815, 197],
        ]) {
      at('Recess ' + (i + 1), corner(covers[i], -1, 1, 1), x, y)
      at('Sill ' + (i + 1), corner(sills[i], -1, 1, 1), u, v)
    }
    at('High return', corner(covers[3], 1, 1, 1), ...(second ? [1020, 33] : [930, 117]))
    const line = (name, p, v, z, marks) => trace(name, [corner(p, -1, v, z), corner(p, 1, v, z)], marks)
    if (second) {
      line('Low opening', covers[0], 1, 1, [
        [635, 441],
        [716, 431],
      ])
      line('Second opening', covers[1], 1, 1, [
        [687, 300],
        [763, 295],
      ])
      line('Third opening', covers[2], 1, 1, [
        [925, 161],
        [1017, 159],
      ])
      line('Middle sill', sills[2], 1, 1, [
        [915, 250],
        [1006, 245],
      ])
      line('Upper sill', sills[3], 1, 1, [
        [980, 122],
        [1020, 122],
      ])
    } else {
      line('Low sill', sills[0], 1, 1, [
        [420, 630],
        [540, 614],
        [676, 603],
      ])
      line('Second sill', sills[1], 1, 1, [
        [588, 475],
        [650, 471],
        [814, 457],
        [872, 452],
      ])
      line('Second opening', covers[1], 1, 1, [
        [589, 370],
        [754, 368],
        [894, 367],
      ])
      line('Third opening', covers[2], 1, 1, [
        [733, 232],
        [801, 236],
        [896, 243],
      ])
      line('High sill', sills[3], 1, 1, [
        [885, 202],
        [930, 205],
      ])
    }
    const fascia = match('metal #94948b').find((p) => p.h > 7 && p.d > 0.4)
    const face = (v, z) => corner(fascia, -1, v, z)
    trace(
      'Stringer top',
      [face(-1, -1), face(1, -1)],
      second
        ? [
            [4, 414],
            [340, 217],
            [409, 176],
            [719, 3],
          ]
        : [
            [145, 288],
            [300, 212],
            [580, 83],
            [758, 2.5],
          ],
    )
    trace(
      'Stringer foot',
      [face(-1, 1), face(1, 1)],
      second
        ? [
            [4, 530.5],
            [452, 256],
            [580, 178],
            [794, 54.5],
          ]
        : [
            [304, 322],
            [504, 221],
            [714, 115.5],
            [838, 54.5],
          ],
    )
    const posts = match('metal #aaa89d').filter((p) => p.h === 1.116 && world(cabAxis, p.x, p.z)[0] > 1)
    for (const [i, u, v] of second
      ? [
          [3, 409, 177],
          [4, 673, 29],
        ]
      : [
          [3, 291, 217],
          [4, 581, 83],
        ])
      at('Guard post', corner(posts[i], 0, -1, 0), u, v)
    const steps = match('stoneCast #d1c3ac')
    const marks = second
      ? [
          [342, 192],
          [410, 156],
          [467, 121],
          [526, 88],
          [584, 55],
          [640, 24],
        ]
      : [
          [145, 267],
          [218, 231],
          [289, 197],
          [356, 166],
          [420, 136],
          [481, 107],
          [538, 80],
          [596, 55],
          [650, 31],
          [702, 7],
        ]
    for (const [i, [u, v]] of marks.entries())
      at('Tread ' + i, corner(steps[i + (second ? 12 : 11)], 1, 1, 1), u, v)
    const base = match('oak #9d633f')[0]
    line(
      'Baseboard',
      base,
      1,
      1,
      second
        ? [
            [673, 624],
            [771, 603],
          ]
        : [
            [525, 716],
            [674, 688],
            [779, 673],
            [871, 655],
          ],
    )
  }
}
