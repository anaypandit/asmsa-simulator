import { mounted } from './mounts.js'
import { half, seed, sequence } from './model.js'
import {
  boardStand,
  maple,
  paper,
  oak,
  navy,
  steel,
  ink,
  teal,
  moss,
  table,
  chair,
  planter,
  book,
  print,
  cabinet,
  sofa,
  computer,
  screen,
  stacks,
  cup,
  lineLight,
  ring,
} from './furniture.js'

const walnut = 'oak #6e4f3c',
  blue = 'fabric #374b64',
  rich = 'oak #b08c61'
const chairs = ['#284864', '#323e4d', '#527277', '#586760']
function palette(f) {
  return chairs[Math.floor(seed(f.room.id)() * chairs.length)]
}
function journal(f) {
  book(f, 0.21, '#ac713a', 0.019, 0.258)
  f.rod([-0.065, 0.025, -0.04], [0.077, 0.025, 0.067], 0.009, '#49423a')
}
function pad(f, w, d) {
  const tint = ['#978875', '#758b84', '#858682', '#786e68'][Math.floor(seed(f.room.id)() * 4)]
  f.box(0, 0.004, 0, w, 0.008, d, 'carpet ' + tint)
  for (const i of [-1, 1]) {
    f.box(i * (w / 2 - 0.074), 0.009, 0, 0.026, 0.004, d - 0.12, 'fabric #cabca6')
    f.box(0, 0.009, i * (d / 2 - 0.074), w - 0.12, 0.004, 0.026, 'fabric #cabca6')
  }
}

export function topicBoard(f, w, name) {
  f = mounted(f, 0.03)
  const h = Math.min(1.131, w * 0.65)
  f.box(0, 0, 0, w + 0.063, h + 0.067, 0.06, 'metal #7b7d7b')
  f.box(0, 0, 0.034, w, h, 0.018, '#f3f4ec')
  f.box(0, -h / 2 - 0.021, 0.064, w - 0.05, 0.021, 0.102, steel)
  f.panel(0, 0, 0.045, w * 0.957, h * 0.924, 'agenda' + name, (g, W, H) => {
    g.fillStyle = '#edf0ed'
    g.fillRect(0, 0, W, H)
    g.fillStyle = '#243244'
    g.textAlign = 'left'
    g.font = 'italic ' + 0.102 * H + 'px Georgia, serif'
    g.fillText(name, 0.055 * W, 0.177 * H, 0.77 * W)
    const list = ['Research', 'Sketch', 'Prototype', 'Review']
    g.font = 'italic ' + 0.077 * H + 'px Georgia, serif'
    for (let i = 0; i < 4; i++) {
      const y = (0.349 + i * 0.158) * H
      g.fillStyle = i === 2 ? '#ab5548' : '#24566a'
      g.fillText('0' + (i + 1) + '   ' + list[i], 0.078 * W, y, 0.322 * W)
      g.beginPath()
      g.moveTo(0.463 * W, y - 0.025 * H)
      g.lineTo((0.71 + Math.sin(1.234 * i) * 0.147) * W, y - 0.037 * H)
      g.strokeStyle = g.fillStyle
      g.lineWidth = 0.018 * H
      g.stroke()
    }
    g.beginPath()
    g.ellipse(0.206 * W, 0.645 * H, 0.162 * W, 0.082 * H, -0.05, 0, 2 * Math.PI)
    g.strokeStyle = '#b74541'
    g.stroke()
  })
  for (const [j, c] of [teal, ink, '#963336'].entries())
    f.rod([0.186 * j, -h / 2, 0.094], [0.186 * j + 0.143, -h / 2, 0.094], 0.021, c)
}
export function discussion(f, length, depth = 1.203, color = maple, style = 'office', count = 0) {
  const n = count || Math.max(1, Math.floor(length / 0.82)),
    tint = palette(f)
  table(f, length, depth, 0.748, color)
  for (const s of [-1, 1]) {
    sequence(-length / 2 + 0.439, length / 2 - 0.439, n, (x, i) => {
      const q = f.at(x, s * (depth / 2 + 0.348), s > 0 ? Math.PI : 0)
      chair(q, tint, style)
      if (i === 1 && s === -1) journal(f.at(x, -depth / 2 + 0.223, 0.178, 0.751))
      if (i + 1 === n && s === 1) cup(f.at(x, depth / 2 - 0.218, 0, 0.751), navy)
    })
  }
  if (depth > 1) for (const s of [-1, 1]) chair(f.at(s * (length / 2 + 0.382), 0, -s * half), tint, style)
}
function backboard(f, w) {
  if (f.model.floor.id !== 'academic-5' && f.room.id !== 's2front') return f
  const end = boardStand(f, w)
  end.box(0, 1.596, -0.036, 0.437, 0.252, 0.036, ink)
  return end
}

function meeting(f, w, d, H) {
  const shallow = d < 4.6
  const wood = f.room.id === 'board' ? walnut : maple
  const long = d > w + 0.1
  const length = Math.min(5.338, (long ? d : w) - (shallow ? 2.988 : 3.35))
  const depth = shallow ? 0.955 : Math.min(1.422, Math.min(w, d) - 3.294)
  const q = f.at(0, shallow ? -0.123 : 0, long ? -half : 0)
  const span = long ? w : d
  const arm = long ? d : w
  discussion(q, length, depth, wood)
  const end = backboard(q.at(-arm / 2 + 0.182, 0, half), Math.min(span - 0.436, 3.373))
  screen(end.at(0, 0, 0, 1.596), Math.min(span * 0.643, 2.43), 'ASMSA')
  if (!shallow) {
    const base = end.at(0, 0.317)
    cabinet(base, Math.min(3.297, span * 0.57), 0.518, 0.717, wood)
    planter(base.at(1.036, 0, 0, 0.731), 0.53)
    if (long) topicBoard(q.at(0, span / 2 - 0.139, Math.PI, 1.497), 2.431, 'Discussion')
    else topicBoard(q.at(arm / 2 - 0.14, 0, -half, 1.497), 2.431, 'Discussion')
    if (span > 5.25) {
      for (const s of [-1, 1]) {
        planter(q.at(-arm / 2 + 0.626, s * (span / 2 - 0.712)), 1.47, 5 + s)
        const a = q.at(arm * 0.304, s * (span / 2 - 0.799), s > 0 ? Math.PI : 0)
        table(a, 1.441, 0.712, 0.764, wood)
        for (let j = 0; j < 4; j++) cup(a.at((j - 1.5) * 0.208, 0.092, 0, 0.768))
      }
    }
    lineLight(q, length * 0.844, H, 0.345)
  }
  if (long) f.target(0.31, d / 2 - 0.771, Math.PI, 0.179)
  else f.target(w / 2 - 0.819, shallow ? 0.934 : d / 2 - 1.04, -half - 0.433, 0.183)
}

function workstation(f, wood = maple, monitor = true) {
  table(f, 1.731, 0.782, 0.756, wood)
  if (monitor) computer(f.at(0.107, -0.202, 0.063, 0.758), 'ASMSA', true)
  book(f.at(-0.551, -0.012, -0.21, 0.758), 0.235, '#3d6565', 0.052)
  journal(f.at(-0.479, 0.053, -0.29, 0.812))
  cup(f.at(0.633, -0.162, 0, 0.758), '#e2cb9e')
  chair(f.at(-0.037, 0.683, Math.PI + 0.11), '#39454e', 'office')
  const pedestal = f.at(-0.624, 0)
  pedestal.box(0, 0.323, 0, 0.418, 0.577, 0.62, '#a49f95')
  for (const j of [0, 1]) {
    pedestal.box(0, 0.211 + j * 0.264, 0.315, 0.408, 0.251, 0.035, '#d1cfc4')
    pedestal.box(0, 0.275 + j * 0.264, 0.34, 0.156, 0.03, 0.027, steel)
  }
}

function helpDesk(f, w, d, H) {
  const counter = f.at(0.388, -0.488)
  cabinet(counter, 2.167, 0.779, 0.965, 'oak #bf8b58')
  counter.box(0, 0.464, 0.434, 2.146, 0.689, 0.032, '#1a4250')
  counter.box(0, 0.832, 0.446, 2.129, 0.014, 0.017, 'metal #ddbb81')
  counter.label(0, 0.46, 0.454, 1.844, 0.303, 'IT  /  Help desk', null, paper)
  computer(counter.at(0.471, 0.108, Math.PI, 0.965), '', false)
  chair(counter.at(0.424, -0.827, 0.117), '#474a4d', 'office')
  const laptop = counter.at(-0.381, 0.065, -0.243, 0.967)
  laptop.soft(0, 0.013, 0, 0.343, 0.023, 0.246, 'metal #55575b')
  laptop.box(0, 0.026, 0, 0.304, 0.004, 0.129, ink)
  laptop.box(0, 0.131, -0.132, 0.342, 0.224, 0.015, ink, 0, -0.182)
  laptop.box(0, 0.13, -0.124, 0.311, 0.192, 0.006, '#465069', 0, -0.182)
  const wall = f.at(0, -d / 2 + 0.129)
  cabinet(wall.at(0, 0.306), 2.732, 0.511, 0.877, maple)
  wall.label(0, 1.864, 0.026, 2.173, 0.382, 'Information Technology', navy, paper)
  const printers = wall.at(-0.782, 0.274, 0, 0.878)
  printers.soft(0, 0.143, 0, 0.518, 0.286, 0.372, '#b5bab8')
  printers.box(0, 0.277, 0, 0.537, 0.082, 0.416, '#343d3e')
  printers.box(0, 0.183, 0.191, 0.375, 0.067, 0.021, ink)
  printers.box(0, 0.156, 0.211, 0.294, 0.018, 0.196, paper)
  for (let i = 0; i < 4; i++)
    wall.soft(0.58, 0.895 + i * 0.038, 0.318, 0.355, 0.035, 0.252, i % 2 ? ink : '#adb3ba')
  wall.light(0, 2.194, 0.446, 1.984, 0.74)
  for (const x of [-1.147, 1.147]) chair(f.at(x, 1.072, x > 0 ? -half : half), navy, 'soft')
  print(f.at(w / 2 - 0.128, 1.238, -half, 1.544), 1.37, 0.855, 1)
  planter(f.at(-w / 2 + 0.456, d / 2 - 0.566), 1.597)
  lineLight(f.at(0, -0.499), 2.657, H, 0.756)
  f.target(-0.173, d / 2 - 0.681, Math.PI - 0.095, 0.194)
}

function office(f, w, d, H) {
  const compact = w < 5
  const warm = palette(f) === chairs[0] ? walnut : rich
  if (compact) {
    const side = seed(f.room.id)() > 0.5 ? 1 : -1
    const a = f.at(0, -d / 2 + 0.642)
    workstation(a, warm)
    if (d >= 4.6) {
      stacks(f.at(side * (w / 2 - 0.306), 0.072, -side * half), 1.686, 1.839, 5)
      chair(f.at(-side * (w / 2 - 0.683), 0.58, -0.521 * side), navy, 'soft')
      print(f.at(-side * (w / 2 - 0.121), 0.196, side * half, 1.611), 1.272, 0.89, 2)
      if (d > 6) {
        table(f.at(-side * (w / 2 - 0.575), 1.357), 0.684, 0.684, 0.662, walnut, true)
        planter(f.at(side * (w / 2 - 0.628), d / 2 - 0.628), 1.44)
      }
    } else {
      cabinet(f.at(-side * (w / 2 - 0.388), 0.04, side * half), 1.513, 0.456, 0.751, '#b3b5af')
      print(f.at(-side * (w / 2 - 0.12), 0, side * half, 1.543), 1.169, 0.741, 6)
      planter(f.at(-side * (w / 2 - 0.346), 0.477, 0, 0.763), 0.643)
    }
    f.target(0.014, d / 2 - 0.538, Math.PI, 0.209)
    return
  }
  const executive = f.room.kind === 'executive'
  if (executive) {
    discussion(f.at(0, 0.008), w - 3.741, 1.251)
    ring(f, 2.025, H, 0.442)
    for (const s of [-1, 1]) {
      planter(f.at(s * (w / 2 - 0.712), -d / 2 + 0.718), 1.741, s + 12)
      const q = f.at(s * (w / 2 - 1.532), d / 2 - 1.06)
      table(q, 0.848, 0.848, 0.516, walnut, true)
      for (const k of [-1, 1]) chair(q.at(k * 0.767, 0, -k * half), navy, 'soft')
    }
    f.target(1.268, d / 2 - 0.688, Math.PI + 0.324, 0.166)
    return
  }
  const count = d > 7 ? 3 : d > 4.5 ? 2 : 1
  for (const s of [-1, 1]) {
    const side = f.at(s * (w / 2 - 0.579), 0, -s * half)
    sequence(-d / 2 + 1.271, d / 2 - 1.271, count, (x) => {
      const q = side.at(x, 0)
      workstation(q, warm)
      if (s < 0 && f.room.id === 'a5-office-0') return
      if (count < 3) print(q.at(0, -0.456, 0, 1.857), 1.357, 0.627, 4 + s)
      else {
        q.box(0, 1.72, -0.281, 1.736, 0.04, 0.341, warm)
        for (let i = 0; i < 8; i++)
          q.box(-0.692 + i * 0.068, 1.883, -0.277, 0.061, 0.286, 0.234, [navy, '#d7cfc5', '#885958'][i % 3])
        planter(q.at(0.57, -0.226, 0, 1.745), 0.415)
      }
    })
  }
  if (d > 6) {
    const centre = f.at(0, -0.612)
    pad(centre, 3.653, 3.568)
    table(centre, 1.401, 1.401, 0.748, 'oak #ccb392', true)
    for (let k = 0; k < 4; k++) {
      const a = k * half + 0.347
      chair(centre.at(1.071 * Math.sin(a), 1.071 * Math.cos(a), Math.PI + a), teal, 'soft')
    }
  }
  const back = f.at(0, -d / 2 + 0.469)
  cabinet(back, 3.1, 0.53, 0.853, warm)
  for (let j = 0; j < 4; j++)
    book(back.at(0.773 - 0.041 * j, 0.024, 0, 0.862 + j * 0.047), 0.246, j % 2 ? teal : navy, 0.043)
  planter(back.at(-1.093, -0.004, 0, 0.859), 0.729)
  f.target(-0.383, d / 2 - 0.563, Math.PI - 0.199, 0.19)
}

function computing(f, w, d) {
  const count = Math.max(2, Math.floor((d - 1.542) / 1.952))
  const side = w / 2 - (f.room.id === 'a5-computer-8' ? 1.633 : 1.132),
    n = Math.max(2, Math.floor(side / 1.141))
  const rng = seed(f.room.id)
  for (const s of [-1, 1]) {
    const col = f.at(s * (w * 0.25 + (f.room.id === 'a5-computer-8' ? -0.196 : 0.248)), 0)
    sequence(-d / 2 + 1.762, d / 2 - 1.864, count, (z, j) => {
      const q = col.at(0, z)
      table(q, side, 0.848, 0.754, 'oak #cfb694')
      sequence((-(n - 1) * side) / (n * 2), ((n - 1) * side) / (n * 2), n, (x, i) => {
        computer(q.at(x, -0.186, 0, 0.758), ['Coding', 'Systems', 'Studio'][(j + i) % 3], rng() > 0.392)
        chair(q.at(x, 0.618 + rng() * 0.092, Math.PI - 0.066 + rng() * 0.101), '#353f49', 'office')
        if (rng() > 0.702) book(q.at(x - 0.374, 0.139, 0.223, 0.756), 0.164, teal)
      })
      q.box(0, 0.486, -0.346, side - 0.115, 0.331, 0.021, 'metal #878988')
    })
    planter(f.at(s * (w / 2 - 0.54), -d / 2 + 0.621), 1.321)
  }
  const board =
    f.room.id === 'a5-computer-8'
      ? f.at(0, -d / 2 + 0.177)
      : backboard(f.at(0, -d / 2 + 0.166), Math.min(w - 0.273, 6.436))
  screen(
    board.at(0, 0, 0, 1.739),
    2.377,
    f.room.id === 'a5-computer-8' ? 'Mathematics' : 'Computer Science',
  )
  for (const s of [-1, 1]) topicBoard(board.at(s * 2.228, 0, 0, 1.627), 1.806, s < 0 ? 'Design' : 'Review')
  f.target(0.034, d / 2 - 0.683, Math.PI, 0.136)
}

function squareStudy(f, wood) {
  table(f, 1.49, 1.49, 0.748, wood, true)
  for (let j = 0; j < 4; j++) {
    const q = f.at(0, 0, j * half + 0.609)
    chair(q.at(0, 1.041, Math.PI - 0.033), j % 2 ? teal : moss, 'soft')
    if (j === 1) journal(q.at(0.016, 0.492, -0.146, 0.751))
    if (j === 3) book(q.at(0.071, 0.271, -0.078, 0.751), 0.17, navy)
  }
}
function study(f, w, d) {
  const reading = f.room.kind === 'reading',
    clubs = f.room.kind === 'clubs'
  const shallow = d < 4.4
  if (w < 3.54 && d > 6) {
    sideGallery(f, w, d, true)
    return
  }
  if (w <= 6.589) {
    squareStudy(f.at(0, -0.13), reading ? walnut : maple)
    if (w > 4.3 && d > 4.5) {
      stacks(f.at(-w / 2 + 0.357, -0.346, half), 2.347, 1.472, 4)
      topicBoard(f.at(w / 2 - 0.128, 0, -half, 1.476), 2.005, 'Ideas')
      planter(f.at(w / 2 - 0.553, -d / 2 + 0.586), 1.454)
    } else print(f.at(w / 2 - 0.13, 0.124, -half, 1.54), 1.558, 0.791, 4)
    f.target(-0.191, d / 2 - 0.459, Math.PI - 0.093, 0.227)
    return
  }
  const deep = d > 6
  for (const s of [-1, 1]) {
    const x = s * w * 0.237
    if (!reading) {
      squareStudy(f.at(x, deep ? 1.309 : -0.049), clubs ? walnut : maple)
    } else {
      const base = f.at(x, -0.083)
      table(base, 2.302, 0.837, 0.745, walnut)
      for (const j of [-1, 1])
        for (const t of [-1, 1]) chair(base.at(0.652 * j, 0.71 * t, t < 0 ? 0 : Math.PI), navy, 'soft')
      for (let i = 0; i < 4; i++)
        book(base.at(-0.734, 0.019, 0.113 * i, 0.747 + 0.04 * i), 0.207, i % 2 ? navy : teal, 0.038)
    }
    if (deep) sofa(f.at(x, -d / 2 + 1.056), 2.394, blue)
    if (reading || clubs) {
      stacks(f.at(s * (w / 2 - 0.319), 0, -s * half), d - 1.193, 1.777, 5)
    } else if (deep) {
      table(f.at(x, -d / 2 + 2.223), 1.738, 0.679, 0.431, walnut)
      planter(f.at(s * (w / 2 - 0.672), -d / 2 + 0.737), 1.55)
    }
    // The glazed portion of the north club room extends past the left table.
    if (clubs && f.room.id !== 's1rear' && (f.room.id !== 'n3rear' || s > 0))
      print(f.at(s * 2.59, -d / 2 + 0.129, 0, 1.66), 1.359, 0.831, s + 5)
  }
  if (!shallow || clubs) {
    if (clubs) topicBoard(f.at(-2.853, d / 2 - 0.131, Math.PI, 1.62), 2.527, 'Club projects')
    else {
      const x = f.room.id.endsWith('rear') ? (f.room.id.startsWith('n') ? 3.339 : -3.339) : 0
      topicBoard(backboard(f.at(x, -d / 2 + 0.184), 2.833).at(0, 0, 0, 1.62), 2.527, 'Research')
    }
  }
  f.target(0, d / 2 - 0.486, Math.PI + 0.276, 0.169)
}

export function sideGallery(f, w, d, study = false) {
  const n = Math.floor(d / 4.103),
    hw = w / 2
  const positions = f.model.floor.parts
    .flatMap((e) => e.doors)
    .filter((a) => a.from === f.room.id || a.to === f.room.id)
  sequence(-d / 2 + 2.351, d / 2 - 2.351, n, (z, i) => {
    const [, where] = f.point(0, z)
    if (positions.some((p) => Math.abs(p.z - where) < 2.247)) return
    const q = f.at(hw - 0.695, z, -half)
    if (study) {
      table(q, 1.855, 0.658, 0.749, oak)
      chair(q.at(0, 0.613, Math.PI), teal, 'soft')
      book(q.at(0.465, 0, 0.356, 0.76), 0.192, navy)
    } else if (i % 2) {
      sofa(q, 2.531, blue)
      planter(q.at(1.831, 0), 1.271, i)
    } else {
      table(q, 0.787, 0.787, 0.515, rich, true)
      for (const s of [-1, 1]) chair(q.at(0.772 * s, 0, -s * half), '#4a696c', 'soft')
    }
  })
  f.target(-0.58, d / 2 - 1.141, Math.PI - 0.068, 0.116)
}
function lounge(f, w, d) {
  if (w < 3.54 && d > 6) {
    sideGallery(f, w, d)
    return
  }
  const quiet = f.room.kind === 'wellbeing'
  if (w < 6.23) {
    // The end lounge is glazed on two sides, with a dark television
    // pier, a wood credenza and the patterned chairs in the PSW photos.
    const isNorth = f.room.id.startsWith('n')
    const s = isNorth ? -1 : 1
    const end = f.at(s * (w / 2 - 0.163), 0, -s * half)
    end.box(0, 1.52, 0, d - 0.152, 3.04, 0.115, 'plaster #474e4e')
    screen(end.at(-0.413, 0.101, 0, 1.631), 1.795, 'Dolphin Bay')
    cabinet(end.at(-0.299, 0.334), 3.152, 0.445, 0.567, walnut)
    const center = f.at(-0.27 * s, -0.381, -s * half)
    table(center, 0.849, 0.849, 0.399, walnut, true)
    for (const j of [-1, 1]) sofa(center.at(0.762 * j, 0.832, Math.PI + 0.287 * j), 0.946, 'dots #898a53')
    const group = f.at(-s * (w / 2 - 0.677), d / 2 - 0.974, s * half)
    table(group, 0.983, 0.681, 0.744, paper)
    chair(group.at(0.08, 0.643, Math.PI + 0.21), teal)
    planter(f.at(s * (w / 2 - 0.772), -d / 2 + 0.728), 1.56)
    f.target(0.234, d / 2 - 0.552, Math.PI - 0.471 * s, 0.217)
    return
  }
  const deep = d > 6
  for (const s of [-1, 1]) {
    const q = f.at(s * w * 0.264, deep ? -1.371 : 0)
    pad(q, w * 0.36, deep ? 4.068 : 2.716)
    sofa(q.at(0, deep ? -1.47 : -1.024), Math.min(2.616, w * 0.308), quiet ? 'fabric #7f8f80' : blue)
    table(q.at(0, 0.053), 1.139, 0.663, 0.409, rich)
    journal(q.at(-0.137, 0.012, 0.054, 0.411))
    if (d >= 4.267)
      for (const k of [-1, 1]) sofa(q.at(0.788 * k, 1.173, Math.PI + 0.21 * k), 0.942, 'dots #607985')
    else for (const k of [-1, 1]) chair(q.at(0.811 * k, 0.892, Math.PI + 0.181 * k), teal, 'soft')
    if (deep) squareStudy(f.at(s * w * 0.263, 2.088), maple)
    planter(f.at(s * (w / 2 - 0.503), -d / 2 + 0.574), 1.454, s + 2)
    if (!deep) print(f.at(s * (w / 2 - 0.138), 0, -s * half, 1.621), 1.293, 0.914, s + 4)
  }
  if (!quiet && deep) screen(f.at(0, -d / 2 + 0.157, 0, 1.651), 1.744, 'Campus life')
  else if (quiet) planter(f.at(0, -d / 2 + 0.47), 1.831)
  f.target(-0.234, d / 2 - 0.552, Math.PI + 0.42, 0.21)
}
function archive(f, w, d) {
  for (const s of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      const q = f.at(s * (w / 2 - 0.586 - i * 1.775), -0.408, half)
      const width = d - 1.66
      q.box(0, 1.101, 0, width, 2.202, 0.51, '#645f54')
      for (let j = 0; j < 5; j++) {
        sequence(-(width / 2 - 0.31), width / 2 - 0.31, 6, (x, k) => {
          const p = q.at(x, 0)
          const c = (j + k) % 3 === 1 ? '#9fa5a5' : '#c4b290'
          p.box(0, 0.285 + 0.415 * j, 0, 0.491, 0.363, 0.591, c)
          p.box(0, 0.443 + 0.415 * j, 0, 0.493, 0.049, 0.603, '#d6c5a2')
          for (const y of [-1, 1]) {
            p.box(0, 0.286 + 0.415 * j, 0.298 * y, 0.269, 0.133, 0.011, paper)
            p.box(0, 0.373 + 0.415 * j, 0.301 * y, 0.126, 0.024, 0.013, ink)
          }
        })
        q.box(0, 0.086 + 0.415 * j, 0, width, 0.049, 0.675, steel)
      }
      q.block(0, 0, width, 0.651, 2.23)
    }
  }
  f.target(0.134, d / 2 - 0.749, Math.PI + 0.458, 0.162)
}
export function workspaces(f, w, d, H) {
  switch (f.room.kind) {
    case 'helpDesk':
      helpDesk(f, w, d, H)
      break
    case 'meeting':
      meeting(f, w, d, H)
      break
    case 'archive':
      archive(f, w, d)
      break
    case 'executive':
    case 'office':
      office(f, w, d, H)
      break
    case 'computer':
      computing(f, w, d)
      break
    case 'study':
    case 'clubs':
    case 'reading':
      study(f, w, d)
      break
    case 'reception':
    case 'wellbeing':
    case 'lounge':
      lounge(f, w, d)
      break
    case 'avenueGallery':
      sideGallery(f, w, d)
      break
    default:
      return false
  }
  return true
}
