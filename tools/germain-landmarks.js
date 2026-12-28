import { writingLeaf } from '../src/interior/paper-shapes.js'
const path = writingLeaf(false).attributes.position
const outline = [
  ...new Map(
    Array.from({ length: path.count }, (_, i) => i)
      .filter((i) => path.getY(i) > 0.4871)
      .map((i) => [[path.getX(i), path.getZ(i)].join('-'), [path.getX(i), path.getZ(i)]]),
  ).values(),
].sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]))
function writingEdge(p) {
  const c = Math.cos(p.a),
    s = Math.sin(p.a)
  const top = outline.map(([x, z]) => ({
    x: p.x + c * x * p.w + s * z * p.d,
    z: p.z - s * x * p.w + c * z * p.d,
    y: p.y + p.h / 2,
  }))
  return [...top, top[0]]
}
// The two nominal 70 mm views were taken within four minutes on
// 15 September 2021. Coordinates are on the 1080 × 720 image area.
// Only the room is registered. The people, tumbler and hanging paper
// can move and are not used as fixed points.
export const secondClass = {
  label: 'folds, second angle',
  pose: [1.933601, 1.470371, 3.692724, 0.989292, -0.130798, -0.016274],
  lens: [1080, 720, 2056.351, 540, 360],
}
export function germainMarks(second = false) {
  return ({ pieces, select, at, trace }) => {
    const mark = (name, p, a, b) => {
      const uv = second ? b : a
      if (uv) at(name, p, ...uv)
    }
    const line = (name, path, a, b) => {
      const marks = second ? b : a
      if (marks?.length) trace(name, path, marks)
    }
    const near = (x, y) => Math.abs(x - y) < 0.0001
    const top = select((p) => p.h === 0.041 && p.w > 2 && p.z > 7.6)
    const sill = select((p) => p.h === 0.057 && p.y < 1.06 && p.w > 2 && p.w < 4)
    const stiles = pieces
      .filter((p) => p.h === 1.786 && p.w === 0.055 && p.mat.includes('363c40'))
      .sort((a, b) => b.x - a.x)
    const middle = select((p) => p.h === 1.767 && p.w === 0.062)
    for (const [i, [p, a, b]] of [
      [stiles[0], [122, 257], [75, 177]],
      [middle, [225, 264], [180, 184]],
      [stiles[2], [490, 283], [453, 201]],
      [stiles[3], null, [648, 214]],
      [stiles[4], [902, 320], [895, 232]],
    ].entries()) {
      mark('Window post ' + (i + 1), { x: p.x, z: p.z - p.d / 2, y: sill.y + sill.h / 2 }, a, b)
    }
    mark('Far rail at jamb', { x: stiles[0].x, y: top.y, z: top.z - top.d / 2 }, [115, 95], [71, 7])
    mark('Far rail at center', { x: middle.x, y: top.y, z: top.z - top.d / 2 }, [220, 91], [175, 0])
    const pier = select((p) => near(p.w, 0.76) && near(p.d, 0.462))
    const vertical = (x, z) => [
      { x, y: 1.066, z },
      { x, y: 2.45, z },
    ]
    line(
      'Pier edge',
      vertical(pier.x + pier.w / 2, pier.z - pier.d / 2),
      [
        [287, 87],
        [292, 268],
      ],
      [[247, 187]],
    )
    const uprights = pieces.filter((p) => p.h === 0.405 && p.w === 0.034).sort((a, b) => b.x - a.x)
    const print = (i, y) => {
      const p = uprights[i]
      return { x: p.x + (0.5 - i) * p.w, y: p.y + (y * p.h) / 2, z: p.z - p.d / 2 }
    }
    mark('Print top left', print(0, 1), [298, 111], [247, 17])
    mark('Print top right', print(1, 1), [361, 110], [309, 12])
    mark('Print bottom right', print(1, -1), [364, 216], [315, 127])
    mark('Print bottom left', print(0, -1), [299, 214], [250, 125])
    const small = select((p) => p.mat === '#292938' && near(p.w, 0.2))
    mark('Small frame on return', small, [51, 188], [1, 102])
    const note = select((p) => p.mat === '#f5f3ec' && p.w > 0.217 && p.w < 0.226 && p.z > 7.07)
    mark('Lower print', { x: note.x, y: note.y + note.h / 2, z: note.z }, [328, 233], [290, 151])
    // Trace around the visible rounded edge rather than assuming a sharp
    // corner behind the laminate. Several desks are partly occluded.
    const desks = pieces.filter((p) => p.kind === 'fieldDesk' && p.h === 0.004)
    const leaf = (i, a, b) => line('Desktop ' + (i + 1), writingEdge(desks[i]), a, b)
    leaf(
      0,
      [
        [144, 370],
        [157, 373],
      ],
      [
        [83, 300],
        [94, 304],
      ],
    )
    leaf(
      1,
      [
        [395, 392],
        [408, 398],
      ],
      null,
    )
    leaf(
      3,
      [
        [892, 473],
        [916, 480],
        [975, 487],
      ],
      [
        [885, 409],
        [927, 416],
        [984, 420],
      ],
    )
    leaf(
      5,
      [
        [85, 431],
        [146, 441],
      ],
      [
        [59, 378],
        [112, 370],
      ],
    )
    leaf(
      6,
      [
        [310, 485],
        [390, 495],
      ],
      [
        [228, 430],
        [293, 443],
      ],
    )
    leaf(
      11,
      [
        [267, 650],
        [159, 613],
        [6, 605],
      ],
      [
        [145, 641],
        [82, 613],
        [5, 594],
      ],
    )
    leaf(
      20,
      [
        [974, 668],
        [995, 698],
        [1044, 621],
      ],
      [
        [985, 669],
        [1008, 702],
        [1054, 591],
      ],
    )
  }
}
