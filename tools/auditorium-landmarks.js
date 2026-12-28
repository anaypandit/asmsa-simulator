// Selig Auditorium in three photographs of the dedication.
// Each target uses the original pixel grid. The two extra cameras
// are for checking the geometry from elsewhere in the gallery.
import assert from 'node:assert/strict'
export const [rear, side] = [
  {
    label: 'chapel-rear',
    pose: [-0.212592, 1.52348, -8.430486, 0.055503, 0.077776, -0.010359],
    lens: [1280, 960, 927.602443, 634.27289, 498.098667],
  },
  {
    label: 'chapel-side',
    pose: [0.972154, 1.346163, -4.783926, -0.137123, -0.209268, 0.006629],
    lens: [1024, 682.5, 772.184589, 504.358715, 343.551669],
  },
]
const references = [
  {
    screen: [
      [805, 1090],
      [1143, 1090],
      [1142, 1305],
      [807, 1307],
    ],
    rose: [967, 896, 146, 148],
    speaker: [
      [543, 1242],
      [1398, 1237],
    ],
    ring: [
      [
        [25, 1147],
        [1877, 1132],
      ],
      [
        [388, 1124],
        [1539, 1116],
      ],
      [
        [549, 1116],
        [1382, 1108],
      ],
      [
        [650, 1110],
        [1288, 1106],
      ],
    ],
    cup: [
      [
        [350, 429],
        [1571, 423],
      ],
      [
        [528, 621],
        [1399, 619],
      ],
      [
        [636, 727],
        [1298, 725],
      ],
    ],
    lamp: [
      [
        [642, 211],
        [1266, 206],
      ],
      [
        [743, 469],
        [1183, 467],
      ],
      [
        [795, 615],
        [1134, 611],
      ],
    ],
    vent: [
      [
        [149, 733],
        [1778, 731],
      ],
      [
        [387, 835],
        [1546, 829],
      ],
      [
        [522, 888],
        [1410, 881],
      ],
    ],
    ribs: [
      [
        [12, 634, 1275],
        [120, 440, 1470],
        [240, 288, 1623],
        [350, 187, 1729],
        [470, 97, 1822],
        [585, 31, 1890],
      ],
      [
        [350, 876, 1047],
        [470, 610, 1319],
        [585, 477, 1454],
        [646, 425, 1509],
        [700, 386, 1547],
        [822, 324, 1610],
        [972, 271, 1664],
        [1015, 261, 1674],
        [1118, 242, 1690],
        [1200, 238, 1697],
      ],
      [
        [585, 787, 1147],
        [646, 683, 1249],
        [700, 618, 1314],
        [822, 523, 1414],
        [972, 458, 1482],
        [1015, 444, 1496],
        [1118, 424, 1509],
        [1200, 419, 1519],
      ],
      [
        [700, 865, 1070],
        [822, 727, 1209],
        [972, 674, 1262],
      ],
    ],
  },
  {
    screen: [
      [1177, 1143],
      [1524, 1141],
      [1531, 1369],
      [1177, 1369],
    ],
    rose: [1340, 945, 146, 145],
    speaker: [
      [915, 1295],
      [1787, 1290],
    ],
    ring: [
      [
        [130, 1210],
        [2446, 1181],
      ],
      [
        [622, 1181],
        [2011, 1169],
      ],
      [
        [835, 1170],
        [1826, 1161],
      ],
      [
        [947, 1165],
        [1720, 1156],
      ],
      [
        [1026, 1161],
        [1657, 1156],
      ],
    ],
    cup: [
      [
        [635, 434],
        [1976, 389],
      ],
      [
        [836, 624],
        [1807, 600],
      ],
      [
        [947, 734],
        [1714, 720],
      ],
      [
        [1029, 805],
        [1648, 795],
      ],
    ],
    lamp: [
      [
        [957, 206],
        [1626, 184],
      ],
      [
        [1067, 463],
        [1552, 448],
      ],
      [
        [1135, 608],
        [1515, 598],
      ],
    ],
    vent: [
      [
        [380, 740],
        [2251, 696],
      ],
      [
        [658, 856],
        [2000, 832],
      ],
      [
        [814, 914],
        [1863, 900],
      ],
      [
        [916, 950],
        [1774, 943],
      ],
    ],
    ribs: [
      [
        [35, 905, 1717],
        [170, 665, 1972],
        [315, 487, 2156],
        [453, 359, 2291],
        [633, 230, 2423],
        [800, 147, 2519],
      ],
      [
        [453, 930, 1719],
        [633, 717, 1941],
        [800, 596, 2069],
        [918, 535, 2134],
        [1087, 474, 2198],
        [1228, 445, 2229],
        [1329, 435, 2241],
      ],
      [
        [633, 1021, 1649],
        [800, 842, 1833],
        [918, 772, 1907],
        [1087, 705, 1978],
        [1228, 674, 2009],
      ],
      [
        [800, 1005, 1677],
        [918, 914, 1775],
        [1087, 839, 1853],
        [1228, 812, 1882],
      ],
      [
        [800, 1195, 1487],
        [918, 1090, 1594],
      ],
    ],
  },
  {
    screen: [
      [685, 346],
      [1039, 347],
      [1037, 571],
      [690, 571],
    ],
    rose: [856, 141, 153, 156],
    speaker: [
      [422, 500],
      [1310, 498],
    ],
    ring: [
      [
        [317, 349],
        [1534, 360],
      ],
      [
        [455, 354],
        [1331, 359],
      ],
      [
        [540, 356],
        [1210, 361],
      ],
    ],
  },
]
const mean = (group) =>
  Object.fromEntries(
    ['x', 'y', 'z'].map((key) => [key, group.reduce((v, p) => v + p[key], 0) / group.length]),
  )
const byDepth = (a, b) => a.z - b.z
function halfRib(pieces, arch) {
  // Follow the actual axes of the brass strips. The long boxes on the
  // nave are aligned along X. Short beams above the stage follow Y.
  const line = []
  for (const p of pieces.sort((a, b) => a.y - b.y)) {
    const x = arch ? p.h * Math.sin(p.pitch) * Math.sin(p.a) : p.w * Math.cos(p.roll) * Math.sign(p.roll)
    const y = arch ? p.h * Math.cos(p.pitch) : p.w * Math.abs(Math.sin(p.roll))
    if (!line.length) line.push({ x: p.x - x / 2, y: p.y - y / 2, z: p.z })
    line.push({ x: p.x + x / 2, y: p.y + y / 2, z: p.z })
  }
  return line
}
export const auditoriumMarks =
  (angle) =>
  ({ model, at, trace }) => {
    const ref = references[angle]
    const parts = model.pieces.filter((p) => p.room === 'nave')
    const group = (match) => parts.filter(match)
    const one = (match) => {
      const found = group(match)
      assert.equal(found.length, 1, String(match))
      return found[0]
    }
    const screen = one((p) => p.mat === '#191e22' && p.w > 4)
    const disc = model.panels.find((p) => p.key === 'selig-rosette')
    const [u, v, w, h] = ref.rose
    for (const [i, [x, y]] of [
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1],
    ].entries()) {
      at(
        'Screen frame',
        { x: screen.x + (x * screen.w) / 2, y: screen.y + (y * screen.h) / 2, z: screen.z - screen.d / 2 },
        ...ref.screen[i],
      )
    }
    for (const s of [-1, 1]) {
      at('Round glass side', { ...disc, x: disc.x + (s * disc.w) / 2 }, u - (s * w) / 2, v)
      at('Round glass height', { ...disc, y: disc.y + (s * disc.h) / 2 }, u, v - (s * h) / 2)
      const k = Number(s < 0)
      const half = (match) => group((p) => (p.x - 0.125) * s > 0 && match(p)).sort(byDepth)
      const [speaker] = half((p) => p.mat === 'fabric #2b2d2f')
      at('Speaker grille', speaker, ...ref.speaker[k])
      const pendants = half((p) => p.mat === 'metal #28292d' && p.w === 0.041 && p.d === 0.054)
      assert.equal(pendants.length, 120)
      const rings = Array.from({ length: 5 }, (_, i) => mean(pendants.slice(i * 24, i * 24 + 24)))
      const paired = (name, values, targets, first = 5 - targets.length) => {
        assert.equal(values.length, 5)
        for (const [i, pair] of targets.entries()) at(name, values[first + i], ...pair[k])
      }
      paired('Pendant ring', rings, ref.ring)
      if (!ref.ribs) continue
      paired(
        'Pendant mount',
        half((p) => p.w === 0.23 && p.h === 0.071),
        ref.cup,
      )
      paired(
        'Recessed light',
        half((p) => p.mat === 'glow #fffad8' && p.w === 0.182),
        ref.lamp,
        angle === 1 ? 1 : 2,
      )
      paired(
        'Vent',
        half((p) => p.mat === '#4a4744' && p.w === 0.231),
        ref.vent,
      )
      const feet = half((p) => p.mat === 'metal #d1a451' && p.w === 0.204 && p.h === 0.059)
      const ledges = half((p) => p.mat === 'plaster #f5f2eb' && p.w === 0.444)
      const caps = angle
        ? [
            [
              [434, 1339],
              [2241, 1331],
            ],
            [
              [668, 1292],
              [2015, 1284],
            ],
            [
              [809, 1262],
              [1884, 1256],
            ],
          ]
        : [
            [
              [238, 1256],
              [1697, 1246],
            ],
            [
              [420, 1223],
              [1519, 1210],
            ],
          ]
      for (const [i, pair] of caps.entries()) {
        const p = feet.at(i - caps.length)
        const ledge = ledges.at(i - caps.length)
        at('Rib at capital', { ...p, y: ledge.y + ledge.h * 0.5, x: p.x - s * p.d * 0.5 }, ...pair[k])
      }
      // The lowest visible gold at this bay returns to the wall below
      // the pale capital. Trace the centre of the underside separately.
      if (angle === 1) {
        const plane = feet.at(-2).z
        const bracket = model.polygons.filter(
          (p) =>
            p.room === 'nave' &&
            p.mat === 'metal #d1a451' &&
            p.vertices[0][0] * s > 0 &&
            Math.abs(p.vertices[0][2] - plane) < 0.12,
        )
        assert.equal(bracket.length, 12)
        const path = bracket.map(({ vertices: [[x, y]] }) => ({ x, y, z: plane })).sort((a, b) => a.y - b.y)
        const [x, y] = bracket.at(-1).vertices[2]
        trace('Carved return', [...path, { x, y, z: plane }], [[k ? 2021 : 667, 1329]])
      }
      const strips = half((p) => p.mat === 'metal #ba9451' && p.d === 0.109)
      const planes = [...new Set(strips.map((p) => p.z))].slice(1 - ref.ribs.length)
      const arch = half((p) => p.mat === 'metal #d1a451' && p.w === 0.126)
      for (const [i, marks] of ref.ribs.entries()) {
        const end = i === ref.ribs.length - 1
        const rib = end ? arch : strips.filter((p) => p.z === planes[i])
        assert.equal(rib.length, end ? 22 : 28)
        trace(
          end ? 'Presentation arch' : 'Vault rib',
          halfRib(rib, end),
          marks.map((row) => [row[1 + k], row[0]]),
        )
      }
    }
    // The easel and four larger balloons are visible in the two
    // foreground views. The lectern appears in the school's image.
    if (angle !== 1) {
      const points = angle
        ? [
            [718, 659],
            [595, 695],
            [621, 805],
            [1211, 784],
            [1218, 717],
          ]
        : [
            [814, 1394],
            [697, 1428],
            [711, 1537],
            [1288, 1522],
            [1298, 1457],
          ]
      const easel = one((p) => p.mat === 'fabric #c7af89' && p.h === 0.03)
      at('Covered easel', { ...easel, y: easel.y + easel.h / 2 }, ...points[0])
      for (const [i, size] of [0.513, 0.459, 0.587, 0.49].entries()) {
        const p = one((p) => p.kind === 'ball' && p.w === size)
        at('Balloon', p, ...points[1 + i])
      }
      if (angle === 2)
        at(
          'Lectern top',
          one((p) => p.mat === 'metal #938c80' && p.w === 0.7),
          882,
          706,
        )
    }
    const edge = (p, near = 1) =>
      [-1, 1].map((s) => ({ x: p.x + (s * p.w) / 2, y: p.y + p.h / 2, z: p.z + (near * p.d) / 2 }))
    if (angle < 2) {
      const cap = one((p) => p.mat.startsWith('walnut ') && p.w > 7 && p.d === 0.288)
      trace(
        'Walnut cap',
        edge(cap),
        angle
          ? [
              [325, 1483],
              [1240, 1481],
              [2200, 1487],
            ]
          : [
              [124, 2313],
              [912, 2313],
              [1800, 2310],
            ],
      )
      if (angle) {
        const glass = one((p) => p.mat === '#e3eff9' && p.w > 7)
        trace('Glass top', edge(glass), [
          [440, 1434],
          [1240, 1430],
          [2133, 1434],
        ])
      }
    }
  }
