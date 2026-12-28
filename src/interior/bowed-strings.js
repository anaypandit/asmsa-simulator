import { Matrix4, Vector3 } from 'three'

import { tailor } from '../character-mesh.js'
import { clothing } from '../character-material.js'

// Two silent, original instruments. Work in metres. Y runs along the
// fingerboard from the tail to the scroll and Z rises over the bridge.
// The carved edges are wider than the ribs, with a narrow waist between
// the bouts. The lengths and the players' actions are illustrative.
const ribs = [
  [0, 0.014],
  [0.007, 0.047],
  [0.021, 0.075],
  [0.049, 0.098],
  [0.073, 0.102],
  [0.101, 0.097],
  [0.129, 0.075],
  [0.14, 0.076],
  [0.145, 0.064],
  [0.156, 0.056],
  [0.181, 0.055],
  [0.204, 0.058],
  [0.215, 0.064],
  [0.218, 0.073],
  [0.228, 0.069],
  [0.262, 0.084],
  [0.286, 0.085],
  [0.312, 0.078],
  [0.335, 0.056],
  [0.349, 0.031],
  [0.354, 0.012],
]
const dark = '#261d1b',
  ebony = '#231e21',
  wood = '#b55821'
function shell({ loft, pipe, oval }, node, viola) {
  const amber = viola ? '#b65c25' : '#d57a2a'
  loft(
    node,
    viola ? '#733318' : '#93431c',
    ribs.map(([y, w]) => [y, w - 0.002, -0.015, 0.015]),
    { power: 0.174, n: 10 },
  )
  for (const s of [-1, 1]) {
    const plate = ribs.map(([y, w]) => {
      const arch = 0.012 * Math.sin((Math.PI * y) / 0.355)
      return [
        y,
        w,
        s * 0.0165 - (s < 0 ? arch + 0.002 : 0.002),
        s * 0.0165 + (s > 0 ? arch + 0.002 : 0.002),
      ]
    })
    loft(node, s > 0 ? amber : wood, plate, {
      n: 14,
      power: 0.79,
      bend(v, a, i) {
        const [, w] = ribs[i]
        const rim = Math.abs(v.x) / w
        v.shade = 1.138 - 0.4 * rim
        // A shallow crown falls away towards the edges.
        if (s * v.z > 0.019) v.z -= s * 0.008 * rim ** 2
      },
    })
    const edge = ribs.map(([y, w]) => [s * (w - 0.001), y, 0.017])
    pipe(node, '#8b451a', edge, 0.0014, 0.0025, 1, 4)
    pipe(
      node,
      '#e59540',
      edge.map(([x, y]) => [x, y, -0.017]),
      0.0016,
      0.0024,
      1,
      4,
    )
    // The sound holes and their small round eyes follow the spruce top.
    const sound = [
      [0.046, 0.125, 0.019],
      [0.039, 0.124, 0.022],
      [0.034, 0.131, 0.024],
      [0.032, 0.145, 0.025],
      [0.031, 0.17, 0.026],
      [0.028, 0.181, 0.026],
      [0.022, 0.183, 0.027],
    ]
    pipe(
      node,
      dark,
      sound.map(([x, y, z]) => [s * x, y, z]),
      0.0022,
      0.002,
      1,
      4,
    )
    for (const [x, y, z] of [sound[0], sound.at(-1)])
      oval(node, dark, s * x, y, z, 0.0047, 0.0047, 0.0021, 0.83)
  }
  // Bridge, tailpiece, neck, fingerboard, pegbox and four pegs.
  loft(
    node,
    '#e7ba79',
    [
      [0.155, 0.021, 0.025, 0.029],
      [0.159, 0.021, 0.025, 0.066],
    ],
    { power: 0.24, n: 8 },
  )
  for (const s of [-1, 1]) oval(node, '#753815', s * 0.011, 0.157, 0.049, 0.004, 0.0029, 0.006)
  loft(
    node,
    ebony,
    [
      [0.003, 0.012, 0.017, 0.022],
      [0.067, 0.016, 0.035, 0.043],
      [0.112, 0.021, 0.041, 0.047],
    ],
    { power: 0.46 },
  )
  oval(node, ebony, 0.041, 0.052, 0.032, 0.049, 0.034, 0.012, 0.816, 10)
  oval(node, ebony, 0.04, 0.051, 0.041, 0.043, 0.031, 0.006, 1.07, 10)
  loft(
    node,
    '#dc9e54',
    [
      [0.319, 0.018, -0.014, 0.006],
      [0.351, 0.018, -0.016, 0.023],
      [0.366, 0.016, 0.003, 0.027],
      [0.483, 0.012, -0.003, 0.014],
    ],
    { n: 9 },
  )
  loft(
    node,
    ebony,
    [
      [0.221, 0.021, 0.041, 0.051],
      [0.359, 0.017, 0.022, 0.033],
      [0.49, 0.012, 0.012, 0.021],
    ],
    { n: 8, power: 0.453 },
  )
  loft(
    node,
    wood,
    [
      [0.483, 0.015, -0.009, 0.017],
      [0.556, 0.011, -0.036, -0.011],
      [0.58, 0.01, -0.038, -0.011],
    ],
    { power: 0.45 },
  )
  for (let i = 0; i < 4; i++) {
    const s = i % 2 ? 1 : -1,
      y = 0.496 + i * 0.017,
      z = 0.002 - 0.006 * i
    pipe(
      node,
      ebony,
      [
        [s * -0.016, y, z],
        [s * 0.03, y, z],
      ],
      0.0032,
    )
    oval(node, dark, s * 0.031, y, z, 0.005, 0.009, 0.007)
    const q = i - 1.5
    pipe(
      node,
      '#e6cfaa',
      [
        [q * 0.011, 0.102, 0.047],
        [q * 0.011, 0.158, 0.068],
        [q * 0.006, 0.485, 0.022],
      ],
      0.00068,
      0.00068,
      1,
      3,
    )
  }
  oval(node, wood, 0, 0.576, -0.024, 0.02, 0.019, 0.018, 1, 10)
  for (const s of [-1, 1]) {
    oval(node, '#813516', s * 0.016, 0.577, -0.025, 0.0066, 0.011, 0.011)
    oval(node, amber, s * 0.021, 0.577, -0.025, 0.0042, 0.007, 0.007)
  }
}
function bow({ pipe }, stick) {
  const part = (color, points, a, b) => pipe(stick, color, points, a, b, 1, 5)
  part(
    '#f3e2bf',
    [
      [-0.65, 0, 0],
      [0.031, 0, 0],
    ],
    0.0044,
    0.0014,
  )
  part(
    '#774026',
    [
      [0.084, 0, 0.022],
      [0.012, 0, 0.022],
      [-0.201, 0, 0.014],
      [-0.38, 0, 0.01],
      [-0.55, 0, 0.013],
      [-0.654, 0, 0.019],
      [-0.65, 0, 0.002],
    ],
    0.0037,
    0.0032,
  )
  part(
    ebony,
    [
      [0.043, 0, 0.011],
      [-0.006, 0, 0.011],
    ],
    0.008,
    0.012,
  )
  part(
    '#c7b7a3',
    [
      [0.044, 0, 0.022],
      [0.052, 0, 0.022],
    ],
    0.0058,
    0.0058,
  )
  part(
    '#41332d',
    [
      [-0.011, 0, 0.022],
      [-0.072, 0, 0.02],
    ],
    0.0053,
    0.0053,
  )
  part(
    '#cdaf85',
    [
      [-0.072, 0, 0.02],
      [-0.103, 0, 0.019],
    ],
    0.0047,
    0.0047,
  )
}

// Fingers contact the instrument independently of the sleeve. Keep
// the fingertips rigid in that frame, blending the heel of the palm
// back to the moving wrist as the elbow opens through a stroke.
function playingHand({ loft, pipe, joint }, parent, skin, left) {
  const wrist = joint('Wrist blend', parent, 0, 0, 0)
  const palm = left
    ? // height over strings, half breadth, centre X, radius, centre Y
      [
        [-0.072, 0.023, -0.066, 0.023, 0.378],
        [-0.053, 0.031, -0.059, 0.027, 0.388],
        [-0.034, 0.038, -0.049, 0.024, 0.403],
        [-0.012, 0.042, -0.044, 0.019, 0.417],
        [0.013, 0.039, -0.039, 0.016, 0.43],
        [0.026, 0.031, -0.036, 0.009, 0.432],
      ]
    : // In bow coordinates the broad axis of the hand follows the stick.
      [
        [-0.04, 0.023, -0.075, 0.024, 0.012],
        [-0.023, 0.029, -0.063, 0.027, 0.007],
        [-0.004, 0.037, -0.055, 0.021, 0.003],
        [0.019, 0.041, -0.041, 0.021, 0.002],
        [0.043, 0.038, -0.024, 0.018, 0],
        [0.053, 0.032, -0.018, 0.011, 0],
      ]
  const base = left ? new Vector3(-0.059, 0.388, -0.053) : new Vector3(0.007, -0.063, -0.023)
  const bind = (x, y, z) => [parent, wrist, Math.min(1, Math.max(0, (z - (left ? 0.013 : 0.043)) / -0.066))]
  loft(
    bind,
    skin,
    palm.map(([h, r, , d, u]) => [h, r, -d, d, u]),
    {
      n: 9,
      power: 0.855,
      bend(p, a, i) {
        const x = p.x,
          y = p.y,
          z = p.z,
          c = palm[i][2]
        p.x = left ? c + z : x
        p.y = left ? x : c - z
        p.z = y
      },
    },
  )
  for (let i = 0; i < 4; i++) {
    const d = (i - 1.5) * 0.018
    if (left) {
      const y = 0.43 + d
      const top = [0.039, 0.047, 0.052, 0.047][i]
      const end = 0.031 - 0.002 * i
      pipe(
        parent,
        skin,
        [
          [-0.042, y, 0.009, 1.08],
          [-0.032, y, 0.031],
          [-0.018, y + 0.005, top],
          [-0.006, y + 0.006, top - 0.003, 0.95],
          [0.002, y + 0.006, end + 0.004, 0.9],
          [0.003, y + 0.006, end, 0.5],
        ],
        0.009,
        0.008,
        0.955,
        6,
      )
    } else {
      const x = -d,
        tilt = [0, 0.002, -0.001, -0.006][i]
      const end = [0.032, 0.011, 0.005, 0.013][i]
      pipe(
        parent,
        skin,
        [
          [x, -0.027, 0.038, 1.12],
          [x, -0.008, 0.046],
          [x + tilt, 0.009, 0.043],
          [x + tilt, 0.016, 0.032],
          [x + tilt, 0.014, end + 0.007, 0.88],
          [x + tilt, 0.01, end, 0.5],
        ],
        0.009,
        0.008,
        0.95,
        6,
      )
    }
  }
  if (left)
    pipe(
      bind,
      skin,
      [
        [-0.047, 0.409, -0.034, 1.54],
        [-0.021, 0.428, -0.028, 1.35],
        [0.003, 0.442, -0.021],
        [0.024, 0.451, -0.009, 0.95],
        [0.027, 0.46, 0.013, 0.77],
        [0.026, 0.462, 0.019, 0.37],
      ],
      0.015,
      0.012,
      0.89,
      8,
    )
  else
    pipe(
      bind,
      skin,
      [
        [-0.022, -0.058, -0.004, 1.44],
        [-0.03, -0.047, -0.008, 1.225],
        [-0.021, -0.029, -0.005],
        [-0.017, -0.015, 0.008, 0.82],
        [-0.014, -0.006, 0.015, 0.45],
      ],
      0.013,
      0.01,
      0.89,
      8,
    )
  return { base, wrist, centre: left ? new Vector3(-0.039, 0.43, 0.013) : new Vector3(0, -0.021, 0.044) }
}

function violin(fabric, viola, skin) {
  const anchor = fabric.joint('String player', null, 0, 0, 0)
  const body = fabric.joint(viola ? 'Viola' : 'Violin', anchor, 0, 0, 0)
  const stick = fabric.joint('Bow', body, 0, 0, 0)
  shell(fabric, body, viola)
  bow(fabric, stick)
  const right = playingHand(fabric, stick, skin, false)
  const left = playingHand(fabric, body, skin, true)
  return { anchor, body, stick, viola, left, right }
}

// Only allocate these vertices when the lesson first comes into view.
// Both rigid sets fit in one indexed draw. As either chair is vacated
// the remaining half of the index buffer can be drawn without repacking.
export function bowedSet(light, a, b) {
  const fabric = tailor(true)
  const student = violin(fabric, false, a)
  const split = fabric.count()
  const instructor = violin(fabric, true, b)
  const total = fabric.count()
  const { mesh } = fabric.finish(clothing())
  light?.attach(mesh.material)
  mesh.name = 'Bowed instruments'
  function show(scene, mask) {
    if (!mask) {
      mesh.removeFromParent()
      mesh.visible = false
      return
    }
    if (mesh.parent !== scene) scene.add(mesh)
    mesh.visible = true
    const first = mask & 1 ? 0 : split
    mesh.geometry.setDrawRange(first, (mask & 2 ? total : split) - first)
  }
  return { mesh, violin: student, viola: instructor, show }
}

const X = new Vector3(),
  Y = new Vector3(),
  Z = new Vector3()
const grip = new Vector3(),
  matrix = new Matrix4(),
  inverse = new Matrix4()
function hold(rig, arm, side, body, hand, pitch, yaw) {
  grip.copy(hand.centre)
  if (side < 0) grip.multiplyScalar(1 / body.scale.x).add(hand.wrist.parent.position)
  grip.applyQuaternion(body.quaternion).multiplyScalar(body.scale.x).add(body.position)
  const reach = -0.087 * Math.sin(pitch)
  const { scale } = rig.origin
  arm(
    rig,
    false,
    (side * grip.x) / scale.x + reach * Math.sin(yaw),
    grip.y / scale.y + 0.087 * Math.cos(pitch),
    grip.z / scale.z - reach * Math.cos(yaw),
    pitch,
    yaw,
  )
  const delta = hand.wrist.position
  delta.set(
    side * reach * Math.sin(yaw) * scale.x,
    0.087 * Math.cos(pitch) * scale.y,
    -reach * Math.cos(yaw) * scale.z,
  )
  delta.applyMatrix4(inverse)
  if (side > 0) delta.multiplyScalar(1 / body.scale.x)
  delta.add(hand.centre).sub(hand.base)
}

// Rotate the pair together about the collar. The hair slides across the
// strings at a fixed station between bridge and fingerboard, perpendicular
// to their run. The arm solver follows the frog throughout the stroke.
export function playStrings({ rig }, arms, t, { anchor, body, stick, viola, left, right }) {
  const {
    hips,
    chest,
    head,
    origin: { scale },
  } = rig
  const time = t + (viola ? 0.309 : 0)
  const breath = Math.sin(time * 1.72)
  chest.rotation.set(0.068 + 0.012 * breath, -0.049, 0.011 * breath)
  head.rotation.set(0.092 + 0.02 * Math.sin(time * 1.19), 0.264 + Math.sin(time * 0.85) * 0.057, 0.216)
  anchor.position.copy(rig.origin.position)
  anchor.quaternion.copy(rig.origin.quaternion)
  const size = viola ? 1.082 : 1
  body.scale.setScalar(size)
  const bearing = 0.7 + 0.013 * breath
  Y.set(Math.sin(bearing), -0.096 + 0.015 * Math.sin(1.6 * time), Math.cos(bearing)).normalize()
  X.set(-Math.cos(bearing), 0, Math.sin(bearing)).applyAxisAngle(Y, 0.473)
  Z.crossVectors(X, Y)
  body.quaternion.setFromRotationMatrix(matrix.makeBasis(X, Y, Z))
  body.position.set(0.037, (hips.position.y + head.position.y) * scale.y - 0.033 + 0.004 * breath, 0.048)
  const draw = 0.32 + 0.099 * Math.sin(2.337 * time + 0.23 * Math.sin(1.614 * time))
  stick.position.set(draw, 0.192, 0.0634)
  stick.scale.setScalar(1 / size)
  inverse.copy(matrix).transpose()
  hold(rig, arms[1], 1, body, left, -2.178, 0.126)
  hold(rig, arms[0], -1, body, right, -2.354 + (draw - 0.32) * 2.27, 0.222 - (draw - 0.32) * 1.32)
}
