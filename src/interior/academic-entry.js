// A100 image 4 was taken looking back from the east side of the lift
// core. These coordinates are in the first floor's frame, in metres.
import { half } from './model.js'
import { alumniHall, missionSign } from './alumni.js'
import { desk as receptionDesk } from './reception-desk.js'
import { book, print, planter, table } from './furniture.js'

const bronze = 'metal #342d28',
  light = 'metal #d0c7b5'
const cell = 2.438 / 4

// Two bands of tubes behind a prismatic diffuser. Shift the contrast
// toward the edges, where the cover meets the darker metal tray.
function diffuser(g, W, H) {
  const wash = g.createLinearGradient(0, 0, 0, H)
  for (const [t, c] of [
    [0, '#bfbdad'],
    [0.063, '#e1e2dd'],
    [0.19, '#fdfef8'],
    [0.245, '#fffffc'],
    [0.365, '#eeedea'],
    [0.498, '#dfe2dd'],
    [0.62, '#e7ebe6'],
    [0.75, '#fffefb'],
    [0.906, '#f5f6ef'],
    [1, '#cfccc3'],
  ])
    wash.addColorStop(t, c)
  g.fillStyle = wash
  g.fillRect(0, 0, W, H)
  const ends = g.createLinearGradient(0, 0, W, 0)
  for (const [t, c] of [
    [0, '#786d5b4a'],
    [0.057, '#7f7a6600'],
    [0.949, '#7c796800'],
    [1, '#5f59464a'],
  ])
    ends.addColorStop(t, c)
  g.fillStyle = ends
  g.fillRect(0, 0, W, H)
  g.fillStyle = '#91948a18'
  for (let j = 1; j < H; j += 4) for (let i = 1; i < W; i += 4) g.fillRect(i + (j % 3), j, 1.2, 1.7)
}
diffuser.pixels = 480

function lighting(f, H) {
  const [x0, z0] = f.room.ceilingOrigin
  const tile = (i, j) => f.at(x0 - cell * i, z0 + cell * j, 0, H)
  // Two-by-four foot diffusers and four square return grilles. Four
  // diffusers face the wall displays and one crosses the circulation path.
  for (const [i, j] of [
    [1, 0.5],
    [1, 3.5],
    [5, -3.5],
    [9, 0.5],
    [9, 3.5],
  ]) {
    const q = tile(i, j)
    q.box(0, -0.012, 0, 1.215, 0.023, 0.604, light)
    q.box(0, -0.024, 0, 1.177, 0.005, 0.569, 'glow #e4e2d8')
    q.panel(0, -0.027, 0, 1.171, 0.564, 'prismatic', diffuser, 0, half, true)
    q.light(0, -0.052, 0, 3.331, i === 9 ? 1.678 : 0.871, '#f5f7fa')
  }
  for (const [i, j] of [
    [2.5, -0.5],
    [7.5, -0.5],
    [2.5, 6.5],
    [7.5, 6.5],
  ]) {
    const q = tile(i, j)
    q.box(0, -0.01, 0, 0.601, 0.018, 0.601, 'metal #88847c')
    q.cyl(0, -0.022, 0, 0.342, 0.011, bronze)
    for (let k = 0; k < 4; k++) {
      const diam = 0.311 - k * 0.052
      q.cyl(0, -0.032 - k * 0.006, 0, diam, 0.006, k === 3 ? '#dbd9d0' : '#c9c6bd')
    }
  }
  const air = tile(5, 6.5)
  air.box(0, -0.009, 0, 1.208, 0.017, 0.603, 'metal #787b79')
  for (let i = -7; i <= 7; i++) air.box(0, -0.024, 0.037 * i, 1.158, 0.018, 0.027, '#bcb9ac', 0, 0.24)
  for (const i of [-1, 0, 1]) air.box(i * 0.578, -0.018, 0, 0.021, 0.018, 0.591, light)
  for (const [x, z] of [
    [-0.68, 3.513],
    [-5.143, 3.478],
    [-0.707, 6.746],
    [-5.016, 6.557],
    [-2.947, 5.45],
  ]) {
    const q = f.at(x, z, 0, H)
    q.cyl(0, -0.006, 0, 0.089, 0.011, light)
    q.cyl(0, -0.015, 0, 0.038, 0.015, bronze)
    q.cyl(0, -0.029, 0, 0.019, 0.022, 'metal #a48872')
    q.cyl(0, -0.045, 0, 0.033, 0.004, light)
  }
  for (const [x, z] of [
    [0.089, 2.521],
    [-0.81, 2.148],
  ]) {
    const q = f.at(x, z, 0, H)
    q.cyl(0, -0.017, 0, 0.127, 0.034, '#d6d3c5')
    q.cyl(0, -0.042, 0, 0.114, 0.022, '#b5afa4')
    q.ball(0, -0.057, 0, 0.097, 0.084, 0.097, 'metal #292925')
  }
}

function storefront(f, H) {
  for (const s of [-1, 1]) {
    const x = -2.765 + s * 1.685
    const pier = f.at(x, 9.959)
    const brick = 'brick #c09564'
    pier.box(0, H / 2, 0, 0.319, H, 0.464, brick)
    pier.box(0, 0.043, 0, 0.323, 0.086, 0.468, 'metal #6f6152')
    pier.block(0, 0, 0.323, 0.468, H)
    // Brick continues both ways into the vestibule reveals.
    pier.box(0, H / 2, 0.775, 0.313, H, 1.089, brick)
    pier.block(0, 0.775, 0.313, 1.089, H)
    const sign = pier.at(0, -0.233, Math.PI, 1.681)
    sign.box(0, 0, 0.012, 0.286, 0.29, 0.024, s < 0 ? '#b4a893' : bronze)
    sign.box(0, 0, 0.026, 0.241, 0.247, 0.004, '#e4ddcf')
    sign.label(0, 0.027, 0.029, 0.22, 0.09, s > 0 ? 'ASMSA' : 'Visitors', null, '#3a3433')
    sign.label(0, -0.046, 0.029, 0.215, 0.057, s > 0 ? 'Academic Building' : 'Welcome', null, '#5d564b')
    // The lower glazing runs uninterrupted beneath the upper lights.
    const wing = f.at(s === 1 ? 0.035 : -5.5445, 11.122)
    const width = s === 1 ? 2.116 : 2.075
    wing.box(0, 2.272, 0, width, 0.234, 0.237, bronze)
    wing.box(0, 2.384, -0.12, width, 0.013, 0.005, 'metal #5d5851')
    for (const t of [-1, 1]) {
      wing.box(t * (width * 0.5 - 0.029), 1.61, 0, 0.065, 3.092, 0.213, bronze)
    }
  }
  const bar = f.at(-2.765, 9.96, Math.PI)
  bar.box(0, 2.267, 0, 3.053, 0.241, 0.245, bronze)
  bar.box(0, 2.39, 0.114, 3.041, 0.014, 0.02, 'metal #6f6961')
  for (const s of [-1, 1]) {
    bar.box(s * 0.923, 1.59, 0.009, 0.061, 3.154, 0.224, bronze)
    bar.box(s * 1.229, 1.099, 0.014, 0.567, 0.081, 0.152, bronze)
    bar.box(s * 1.231, 0.115, 0.015, 0.579, 0.224, 0.164, bronze)
    bar.box(s * 1.225, 3.074, 0.012, 0.581, 0.201, 0.168, bronze)
  }
  // Red exit lettering hung below the grid. Face it inward.
  const sign = f.at(-2.765, 9.402, Math.PI)
  sign.cyl(0, H - 0.013, 0, 0.144, 0.026, light)
  sign.cyl(0, H - 0.044, 0, 0.041, 0.048, light)
  sign.box(0, H - 0.178, 0, 0.396, 0.236, 0.085, '#c1baae')
  sign.box(0, H - 0.178, 0.048, 0.373, 0.214, 0.016, '#e6dbbf')
  sign.label(0, H - 0.178, 0.059, 0.357, 0.212, 'EXIT', null, '#ed361f', 0, true)
  missionSign(f)
}
// Rounded one-piece tub chairs along the return glazing. The arc of
// the back slopes outward and drops as it comes around the cushion.
function tubSeat(q, tone) {
  for (const s of [-1, 1])
    for (const t of [-1, 1]) q.cyl(s * 0.235, 0.095, t * 0.217, 0.044, 0.19, 'metal #595650')
  q.cyl(0, 0.239, -0.017, 0.735, 0.166, tone, 0.699)
  q.tubShell(0, 0.516, -0.061, 0.921, 0.685, 0.798, tone)
  q.soft(0, 0.366, 0.053, 0.639, 0.139, 0.624, tone, 0, -0.024)
  q.soft(0, 0.35, 0.301, 0.57, 0.127, 0.152, tone, 0, -0.024)
  q.block(0, -0.03, 0.89, 0.801, 0.861)
  q.shade(0, -0.018, 0.807, 0.739, 0.48)
  q.at(0, 0.113).seat(0.42, 'sofa')
}

function lounge(f) {
  const seat = 'fabric #53818a'
  tubSeat(f.at(0.253, 8.531, -1.944), seat)
  tubSeat(f.at(0.211, 7.26, -1.936), 'fabric #4b6f79')
  const sofa = f.at(-6.048, 5.908, half)
  const wool = 'fabric #55514c'
  for (const x of [-0.883, 0.883])
    for (const z of [-0.324, 0.324]) sofa.cyl(x, 0.071, z, 0.041, 0.142, bronze)
  sofa.soft(0, 0.225, 0, 1.996, 0.215, 0.845, wool)
  sofa.soft(0, 0.525, -0.306, 1.977, 0.587, 0.228, wool, 0, -0.083)
  for (const s of [-1, 1]) {
    const q = sofa.at(s * 0.427, 0.054)
    sofa.soft(s * 0.915, 0.409, 0.08, 0.165, 0.411, 0.648, wool)
    q.soft(0, 0.383, 0.035, 0.831, 0.139, 0.632, 'fabric #686461', 0, -0.058)
    q.soft(0, 0.64, -0.21, 0.828, 0.398, 0.147, 'fabric #5c5754', 0, -0.184)
    q.box(0, 0.395, 0.35, 0.794, 0.008, 0.009, 'fabric #817971')
    q.seat(0.44, 'sofa')
  }
  sofa.block(0, 0, 1.997, 0.845, 0.854)
  sofa.shade(0, 0, 1.9, 0.793, 0.47)
  const end = f.at(-6.102, 7.26, half)
  table(end, 0.573, 0.569, 0.436, 'oak #785037')
  for (let i = 0; i < 3; i++)
    book(
      end.at(0.121 - 0.033 * i, -0.021, 0.033 * i, 0.438 + i * 0.028),
      0.221,
      ['#394352', '#e2dacd', '#4a6d64'][i],
    )
  if (f.model.setup !== 'reception') planter(f.at(-6.098, 4.574), 1.257)
  const pier = f.at(0.907, 7.341)
  pier.box(0, 1.595, 0, 0.327, 3.19, 0.661, 'plaster #ae9278')
  pier.block(0, 0, 0.327, 0.661, 3.19)
  pier.box(0, 0.061, 0, 0.346, 0.122, 0.677, '#584b43')
  const wall = f.at(1.074, 5.671, -half)
  wall.box(0, 1.731, 0.023, 1.882, 1.624, 0.046, bronze)
  wall.box(1.02, 1.563, 0.012, 0.179, 0.094, 0.024, 'metal #806544')
  wall.label(1.02, 1.563, 0.025, 0.152, 0.077, 'ASMSA', null, '#e6ceb0')
  wall.mirror(0, 1.731, 0.052, 1.828, 1.568)
  // A round mirror faces diagonally back over the chairs.
  const round = f.at(0.562, 7.794, -2.823)
  f.rod([0.904, 2.394, 7.658], [0.582, 2.357, 7.823], 0.025, bronze)
  round.rod([0, 2.354, -0.073], [0, 2.354, 0], 0.491, bronze)
  round.mirror(0, 2.354, 0.006, 0.463, 0.463, 1, 0.01, true).curvature = 0.52
  const room = f.at(-6.563, 8.426, half, 1.471)
  room.box(0, 0, 0.015, 0.31, 0.218, 0.03, 'metal #766752')
  room.label(0, 0.042, 0.035, 0.26, 0.101, '2105A', null, '#fff4d9')
  room.label(0, -0.056, 0.035, 0.26, 0.062, 'English and history', null, '#fff4d9')
}

function hall(f, H) {
  const west = f.at(-6.602, 3.746)
  f.box(1.055, H - 0.026, 4.674, 0.076, 0.052, 6.079, 'plaster #c0ad99')
  west.box(0, H / 2, 0, 0.382, H, 0.608, 'plaster #86735f')
  west.block(0, 0, 0.382, 0.608, H)
  west.box(0, 0.057, 0, 0.397, 0.114, 0.626, '#554942')
  west.box(-1.773, H - 0.248, 0.023, 3.177, 0.496, 0.438, 'plaster #887767')
  west.box(-0.018, H - 0.226, -1.141, 0.423, 0.452, 1.948, 'plaster #796c5d')
  // The large solid face of the lift shaft is not visible in photo
  // 4. This small directory and the print are an interpretation.
  const front = f.at(-2.733, 1.71)
  front.box(0, 1.657, 0.024, 1.123, 0.826, 0.052, 'oak #725037')
  front.box(0, 1.651, 0.053, 1.068, 0.762, 0.013, 'metal #b2a68c')
  front.box(0, 1.649, 0.064, 1.021, 0.722, 0.016, '#35414a')
  front.label(0, 1.89, 0.074, 0.944, 0.108, 'Academic Building', null, '#eee7d3')
  const list = [
    '5    Mathematics',
    '4    Science and engineering',
    '3    Languages, humanities and art',
    '2    Biology and chemistry',
    '1    Academic commons',
  ]
  for (const [i, title] of list.entries()) {
    front.box(0, 1.823 - 0.111 * i, 0.075, 0.914, 0.004, 0.004, 'metal #d3b988')
    front.label(0, 1.77 - i * 0.111, 0.077, 0.93, 0.095, title, null, i === 4 ? '#ffd67c' : '#f3efe9')
  }
  if (f.model.setup !== 'reception') {
    planter(f.at(-3.542, 2.137), 1.44)
    print(f.at(1.068, 3.562, -half, 1.662), 1.347, 1.006, 9)
  }
}
export function groundLobby(g, H) {
  const f = g.at(-g.x, -g.z)
  lighting(f, H)
  storefront(f, H)
  alumniHall(f)
  lounge(f)
  hall(f, H)
  if (f.model.setup === 'reception') receptionDesk(f)
  f.target(-2.747, 9.266, Math.PI + 0.377, 0.164)
}
export function glassVestibule(g, H) {
  const f = g.at(-g.x, -g.z)
  f.box(-2.765, H - 0.015, 11.448, 1.198, 0.029, 0.612, light)
  f.box(-2.765, H - 0.034, 11.448, 1.155, 0.016, 0.578, 'glow #f7f7ee')
  f.light(-2.765, H - 0.05, 11.448, 2.97, 0.768)
  for (const s of [-1, 1]) {
    const x = -2.765 + s * 1.686
    f.box(x, H / 2, 11.42, 0.312, H, 2.26, 'brick #c09564')
    f.block(x, 11.42, 0.312, 2.26, H)
    f.box(x, 0.056, 11.42, 0.319, 0.112, 2.26, '#5c5046')
  }
  f.target(-2.761, 11.852, Math.PI, 0.115)
}
