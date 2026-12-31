import { Euler, Vector3 } from 'three'

// DSC1-0829 as displayed at 1023 × 681. A fit to visible worktops,
// screens and keyboards constrains this view, not the room survey.
function local(p, x, y, z) {
  return new Vector3(x, y, z).applyEuler(new Euler(p.pitch || 0, p.a || 0, p.roll || 0, 'YXZ')).add(p)
}

export function digitalMarks({ select, at, trace }) {
  const table = (left, near) =>
    select(
      (p) =>
        p.h === 0.03 && p.w > 1.2 && p.w < 1.23 && p.z > 1.69 === left && p.x > 3.6 && p.x > 4.5 === near,
    )
  const left = table(true, true),
    right = table(false, true),
    next = table(true, false)
  const top = (p, x, z) => local(p, (x * p.w) / 2, p.h / 2, (z * p.d) / 2)
  const edge = (p, s) => [-1, 1].map((i) => top(p, i, s))
  trace('Near desk, outside', edge(left, 1), [
    [107, 679],
    [225, 508],
    [290, 404],
    [334, 351],
  ])
  trace('Near pair, centre seam', edge(left, -1), [
    [681, 414],
    [669, 358],
  ])
  trace(
    'Table join',
    [top(left, -1, 1), top(right, 1, 1)],
    [
      [333, 351],
      [667, 358],
      [997, 364],
    ],
  )
  trace('Next desk, outside', edge(next, 1), [
    [311, 350],
    [354, 286],
  ])
  trace('Next pair, centre seam', edge(next, -1), [
    [646, 358],
    [639, 275],
  ])
  for (const [s, label, near, far, keys] of [
    [
      -1,
      'Left',
      [608, 253],
      [591, 176],
      [
        [366, 490],
        [433, 495],
        [388, 418],
        [454, 420],
      ],
    ],
    [
      1,
      'Right',
      [792, 225],
      [739, 159],
      [
        [958, 485],
        [887, 477],
        [941, 409],
        [879, 407],
      ],
    ],
  ]) {
    const sameSide = (p) => p.x > 4.6 && s * (1.642 - p.z) > 0
    const monitor = select((p) => sameSide(p) && p.w === 0.547 && p.h === 0.372)
    const board = select((p) => sameSide(p) && p.w === 0.279 && p.d === 0.115)
    const rim = (x, y) => local(monitor, (s * x * monitor.w) / 2, (y * monitor.h) / 2, (-s * monitor.d) / 2)
    at(label + ' display, upper near', rim(-1, 1), ...near)
    at(label + ' display, upper far', rim(1, 1), ...far)
    if (s === 1) at('Right display, lower near', rim(-1, -1), 786, 457)
    else trace('Left display, near edge', [rim(-1, 1), rim(-1, -1)], [[580, 464]])
    for (const [i, [u, v]] of keys.entries())
      at(label + ' keyboard, corner ' + (i + 1), top(board, s * (i < 2 ? -1 : 1), i % 2 ? -1 : 1), u, v)
  }
}
