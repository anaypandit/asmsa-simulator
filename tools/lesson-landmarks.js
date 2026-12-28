import { Euler, Vector3 } from 'three'
import { cicAxis, local } from '../src/layout.js'
import { lowWalk } from '../src/cic-lobby.js'
import { churchPole, parishPole } from '../src/junction.js'

// ASMSA Public Relations, September 30 2025. The width is 1080 px.
// Both angles share the same desk, folding stand, wall and street.
// Lenses are fitted separately. No pixels of the originals are included.
export const secondLesson = {
  label: 'strings, second angle',
  pose: [17.293, 1.43456, -6.464494, 2.598664, -0.466333, -0.007222],
  lens: [1080, 720, 681.981954, 540, 360],
}
export function lessonMarks(second = false) {
  return ({ select, pieces, at, trace }) => {
    const point = (name, p, a, b) => {
      const xy = second ? b : a
      if (xy) at(name, p, ...xy)
    }
    const line = (name, p, q, first, next) => trace(name, [p, q], second ? next : first)
    const corner = (p, x, y, z) =>
      new Vector3((p.w * x) / 2, (p.h * y) / 2, (p.d * z) / 2)
        .applyEuler(new Euler(p.pitch || 0, p.a || 0, p.roll || 0, 'YXZ'))
        .add(p)
    const bar = select((p) => p.h === 0.013 && p.w === 1.668 && p.y < 1)
    const middle = select((p) => p.w === 0.069 && p.h > 2.9)
    const sides = pieces.filter((p) => p.w === 0.042 && p.h > 2.9).sort((a, b) => a.x - b.x)
    const [west, east] = sides
    const upright = (p, x, y) => ({ x: p.x + x * p.w * 0.5, y, z: p.z + p.d * 0.5 })
    point('Low window rail', { ...middle, y: bar.y, z: bar.z + bar.d * 0.5 }, [403, 307], [448, 278])
    point('Bottom of post', upright(middle, 0, 0.021), [412, 440], [459, 411])
    line(
      'Center upright',
      upright(middle, 0, 0.045),
      upright(middle, 0, 1.75),
      [
        [372, 8],
        [390, 181],
      ],
      [
        [428, 5],
        [438, 150],
      ],
    )
    line(
      'End of glazing',
      upright(east, -1, 0.14),
      upright(east, -1, 1.82),
      [
        [579, 10],
        [577, 133],
      ],
      [
        [641, 8],
        [636, 126],
      ],
    )
    line(
      'Left reveal',
      upright(west, 1, 0.14),
      upright(west, 1, 1.95),
      [
        [48, 5],
        [122, 312],
      ],
      [
        [103, 4],
        [174, 290],
      ],
    )
    line(
      'Rail at left',
      corner(bar, -1, 1, 1),
      corner(bar, 1, 1, 1),
      [
        [135, 353],
        [362, 309],
      ],
      [
        [351, 286],
        [416, 274],
      ],
    )
    const head = select((p) => p.w === 0.602 && p.h === 0.333)
    const foot = select((p) => p.h === 0.062 && p.w === 0.074)
    point('Tripod hub', { ...foot, y: foot.y - foot.h * 0.5 }, [480, 499], [524, 475])
    point('Stand upper left', corner(head, -1, 1, 1), [404, 195], [447, 159])
    line('Tray top', corner(head, -1, 1, 1), corner(head, 1, 1, 1), [[557, 215]], [[564, 175]])
    const lip = select((p) => p.w === 0.602 && p.h === 0.012)
    point('Tray lower left', corner(lip, -1, -1, 0.2), [361, 284], [406, 254])
    point('Tray lower right', corner(lip, 1, -1, 0.2), [526, 319], [577, 293])
    const deck = select((p) => p.w === 1.368 && p.h === 0.036)
    const panel = select((p) => p.w === 0.03 && p.d > 0.72 && p.x < 19)
    point('Near desk corner', corner(deck, -1, 1, 1), [595, 305], [647, 281])
    point('End panel front', corner(panel, -1, -1, 1), [591, 503], [636, 485])
    point('End panel rear', corner(panel, -1, -1, -1), [476, 422], [524, 394])
    line(
      'Front lip',
      corner(deck, -1, 1, 1),
      corner(deck, 1, 1, 1),
      [
        [696, 279],
        [758, 261],
      ],
      [
        [740, 258],
        [795, 243],
      ],
    )
    const pc = select((p) => p.w === 0.349 && p.h === 0.209)
    point('Display left', corner(pc, -1, 1, 1), [620, 211], [679, 179])
    point('Display right', corner(pc, 1, 1, 1), [681, 201], [745, 169])
    const base = select((p) => p.w === 0.345 && p.h === 0.024)
    line('Keyboard edge', corner(base, -1, 1, 1), corner(base, 1, 1, 1), [[691, 275]], [[772, 242]])
    point('Keyboard right', corner(base, 1, 1, 1), [739, 263], [806, 236])
    point(
      'Fan hub',
      select((p) => p.w === 0.03 && p.h === 0.03 && p.mat === '#597f86'),
      [690, 201],
      [748, 167],
    )
    const mug = select((p) => p.w === 0.088 && p.h === 0.009)
    point('Mug rim', mug, [721, 228], [784, 196])
    const print = select((p) => p.w > 0.32 && p.w < 0.34 && p.h > 0.44)
    point('Print lower left', corner(print, -1, -1, 1), [862, 89], [947, 49])
    point('Print lower right', corner(print, 1, -1, 1), [933, 92], [1032, 53])
    const hooks = pieces.filter((p) => p.h === 0.103 && p.w === 0.055).sort((a, b) => a.z - b.z)
    point('Upper hook', hooks[0], [971, 88], [1074, 48])
    point('Lower hook', hooks[1], [1052, 118])
    point(
      'Wall plate',
      select((p) => p.w === 0.074 && p.h === 0.119),
      [1069, 335],
    )
    // Project the poles in the street model through the actual windows.
    for (const [pole, one, two] of [
      [
        churchPole,
        [
          [287, 116],
          [281, 64],
        ],
        [
          [346, 80],
          [340, 38],
        ],
      ],
      [
        parishPole,
        [
          [555, 158],
          [556, 45],
        ],
        [
          [612, 124],
          [619, 28],
        ],
      ],
    ]) {
      const [x, z] = local(cicAxis, ...pole)
      line(
        pole === churchPole ? 'Crossing pole' : 'Avenue pole',
        { x, z, y: 191 - lowWalk },
        { x, z, y: 201 - lowWalk },
        one,
        two,
      )
    }
  }
}
