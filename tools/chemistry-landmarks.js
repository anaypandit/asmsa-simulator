import { Euler, Vector3 } from 'three'

// Marks from ASMSA DSC2_0131, displayed at 1,024 × 683. Only measure
// the visible spans of rails and slender rods. People and reflected
// images are omitted. Neither the room assignment nor the dimensions
// of the obscured area follow from these correspondences.
export function benchMarks({ at, trace, select }) {
  const point = (p, x = 0, y = 0, z = 0) =>
    new Vector3(x, y, z).applyEuler(new Euler(p.pitch || 0, p.a || 0, p.roll || 0, 'YXZ')).add(p)
  const corner = (p, u, v, w) => point(p, (u * p.w) / 2, (v * p.h) / 2, (w * p.d) / 2)
  const left = select(
    (p) => Math.abs(p.w - 1.517) < 1e-5 && p.mat === 'oak #ae6b33' && p.y > 2.4 && p.x > 6,
  )
  const right = select(
    (p) => Math.abs(p.w - 1.517) < 1e-5 && p.mat === 'oak #ae6b33' && p.y > 2.4 && p.x < 6,
  )
  const base = select(
    (p) => Math.abs(p.w - 1.517) < 1e-5 && p.mat === 'oak #ae6b33' && p.y < 1.7 && p.x < 6,
  )
  at('Cabinet left edge', corner(left, -1, 1, 1), 504, 133)
  at('Cabinet joint', corner(right, -1, 1, 1), 832, 123)
  trace(
    'Top rail',
    [corner(left, -1, 1, 1), corner(right, 1, 1, 1)],
    [
      [577, 131],
      [748, 126],
      [1011, 116],
    ],
  )
  trace(
    'Bottom rail',
    [corner(base, -1, -1, 1), corner(base, 1, -1, 1)],
    [
      [962, 321],
      [1018, 321],
    ],
  )
  const edge = select((p) => p.x > 9.9 && p.x < 10 && p.y > 1.5 && p.w === 0.06 && p.z > 7)
  trace(
    'Window jamb',
    [corner(edge, -1, -1, 1), corner(edge, -1, 1, 1)],
    [
      [73, 96],
      [57, 271],
      [44, 390],
    ],
  )
  const support = select((p) => p.mat === 'metal #8a7359' && p.h === 0.8)
  trace(
    'Upright',
    [corner(support, 0, -1, 0), corner(support, 0, 1, 0)],
    [
      [364, 2],
      [359, 220],
      [351, 490],
    ],
  )
  at(
    'Stand nut',
    select((p) => p.kind === 'hexBase' && p.mat === 'metal #9e9282'),
    352,
    518,
  )
  const feet = (a) => select((p) => p.kind === 'footCast' && Math.abs(p.a - a) < 1e-5)
  at('Left foot', corner(feet(1.1604), 0.835, -1, 0), 185, 622)
  at('Right foot', corner(feet(2.5306), 0.835, -1, 0), 493, 605)
  const middle = select((p) => p.mat === '#e5e0cf' && p.h === 0.556 && p.x < 7.7)
  trace(
    'Tube',
    [corner(middle, 0, 1, 0), corner(middle, 0, -1, 0)],
    [
      [502, 30],
      [505, 167],
      [506, 262],
    ],
  )
  at(
    'Orange ring',
    select((p) => p.mat === 'glaze #e36731' && p.x < 7.7),
    536,
    355,
  )
  const flask = select((p) => p.kind === 'conicalFlask' && p.z < 5)
  at('Flask rim', corner(flask, 0, 1, 0), 507, 475)
  const measure = select((p) => p.kind === 'measure' && p.z < 5)
  at('Pouring lip', corner(measure, 0, 1, 0), 205, 370)
  const foot = select((p) => p.kind === 'hexBase' && p.w === 0.106)
  at('Yellow foot', corner(foot, 0, 1, 0), 184, 551)
  const bottle = select((p) => p.kind === 'bottle')
  at('Vial shoulder', point(bottle, 0, 0.023, 0), 936, 529)
  // The visible foot is on the near side of the curved base.
  at('Vial base', point(bottle, 0.0121, -bottle.h / 2, -0.023), 941, 604)
}
