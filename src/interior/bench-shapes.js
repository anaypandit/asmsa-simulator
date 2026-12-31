import { CylinderGeometry, ExtrudeGeometry, LatheGeometry, Shape, Vector2 } from 'three'

// Original profiles inferred from the two oblique bench views. The
// measured cylinder has a pouring lip. The conical flask rolls out at
// its neck and the visible surface inside turns up towards the glass.
// Each pair below is a radius and height in nominal millimetres.
const profiles = {
  conicalFlask: [
    [0, 0],
    [24, 0],
    [28, 0.6],
    [31, 2],
    [32, 4.5],
    [32, 7],
    [31.5, 10],
    [13.7, 71],
    [12.7, 75],
    [12.3, 80],
    [12.3, 102],
    [13.1, 104],
    [14.8, 105],
    [15.2, 106.5],
    [14.5, 108.1],
    [13, 108.8],
    [11.4, 108.4],
    [11, 107],
    [10.9, 104],
    [10.9, 97],
  ],
  sample: [
    [0, 0],
    [26, 0],
    [29, 0.9],
    [30.3, 2.5],
    [30.4, 4.4],
    [30.1, 7.2],
    [17.9, 49.3],
    [17.6, 49.7],
    [17.3, 48.7],
    [16.1, 48],
    [11, 47.96],
    [0, 47.96],
  ],
  measure: [
    [0, 0],
    [11, 0],
    [12.9, 0.9],
    [13.2, 2.1],
    [13.2, 207.3],
    [13.6, 209.2],
    [15.8, 211.6],
    [16, 213],
    [15.5, 214.5],
    [14.4, 215],
    [13.6, 214.4],
    [11.9, 210],
    [11.7, 207.3],
    [11.7, 199],
  ],
  bottle: [
    [0, 0],
    [21, 0],
    [24.8, 0.6],
    [26.8, 1.9],
    [27, 3.5],
    [27, 67],
    [26.4, 70],
    [24.2, 74],
    [17.1, 80.1],
    [15.8, 83],
    [15.8, 92],
    [0, 92],
  ],
  sleeve: [
    [24.7, 0],
    [27.1, 0],
    [27.35, 0.5],
    [27.35, 49.5],
    [27.1, 50],
    [24.7, 50],
  ],
  bead: [
    [12, 0],
    [13.4, 0.4],
    [14.5, 1.3],
    [15, 3],
    [14.8, 4.3],
    [14, 5.5],
    [12, 6],
    [10.8, 5.65],
    [10, 4.6],
    [9.8, 2.2],
    [10.6, 0.65],
    [12, 0],
  ],
}

function casting() {
  // A foot stays level at the end of the taper, with two raised
  // shoulders either side of the thinner cast section.
  const path = new Shape()
  path.moveTo(-0.5, 0.438)
  path.quadraticCurveTo(-0.469, 0.483, -0.36, 0.457)
  path.lineTo(0.285, 0.137)
  path.lineTo(0.338, 0.216)
  path.quadraticCurveTo(0.465, 0.254, 0.479, 0.113)
  path.lineTo(0.479, -0.469)
  path.lineTo(0.319, -0.469)
  path.lineTo(0.303, -0.369)
  path.lineTo(-0.465, -0.063)
  path.lineTo(-0.5, -0.063)
  path.closePath()
  // Form the bevel at the actual aspect ratio, before normalizing.
  const profile = new Shape(path.getPoints(4).map(({ x, y }) => new Vector2(4.16 * x, y)))
  const geo = new ExtrudeGeometry(profile, {
    depth: 0.684,
    bevelThickness: 0.066,
    bevelSize: 0.056,
    bevelSegments: 3,
    curveSegments: 4,
  })
  geo.computeBoundingBox()
  const { min, max } = geo.boundingBox
  const sx = max.x - min.x,
    sy = max.y - min.y,
    sz = max.z - min.z
  return geo.center().scale(1 / sx, 1 / sy, 1 / sz)
}

export function benchShape(kind, compact) {
  if (kind === 'footCast') return casting()
  if (kind === 'hexBase') return new CylinderGeometry(0.489, 0.5, 1, 6)
  const pairs = profiles[kind]
  if (!pairs) return
  const w = 2 * Math.max(...pairs.map(([r]) => r))
  const h = Math.max(...pairs.map(([, y]) => y))
  const outline = pairs.map(([r, y]) => new Vector2(r / w, y / h - 0.5))
  return new LatheGeometry(outline, compact ? 20 : 36)
}
