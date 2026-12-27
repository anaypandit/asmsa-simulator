import { half } from './model.js'
import { book, navy, paper, steel } from './furniture.js'

// An original woven star motif for the blue-green chairs in P0496.
// Physical repeat stays similar on the ends of the short and long bays.
// Leave the field transparent so the upholstery shows between stitches.
function weave(f, w, h, side = 0, pitch = 0) {
  const nx = Math.round(w / 0.079)
  const ny = Math.round(h / 0.078)
  const paint = (g, W, H) => {
    // Clip the upper row to the rake of each upholstered arm.
    if (side) {
      g.beginPath()
      g.moveTo(0, side > 0 ? H * 0.227 : 0)
      g.lineTo(W, side < 0 ? H * 0.227 : 0)
      g.lineTo(W, H)
      g.lineTo(0, H)
      g.closePath()
      g.clip()
    }
    g.scale(W / nx, H / ny)
    g.lineCap = 'round'
    for (let j = 0; j <= ny; j++) {
      for (let i = -1; i <= nx; i++) {
        const x = i + 0.5 * (j % 2)
        g.save()
        g.translate(x, j)
        g.rotate((i + j) % 2 ? 0.044 : -0.044)
        for (let k = 0; k < 8; k++) {
          g.rotate(Math.PI / 4)
          g.beginPath()
          g.moveTo(0, 0.052)
          g.lineTo(k % 2 ? -0.047 : 0.047, 0.19)
          g.lineTo(0, k % 2 ? 0.387 : 0.329)
          g.lineWidth = k % 2 ? 0.066 : 0.057
          g.strokeStyle = k % 2 ? '#97b4ac' : '#beb699'
          g.stroke()
          if (k % 2) {
            g.fillStyle = '#71918e'
            g.fillRect(-0.03, 0.421, 0.065, 0.079)
          }
        }
        g.fillStyle = '#cab887'
        g.fillRect(-0.055, -0.055, 0.11, 0.11)
        g.restore()
      }
    }
  }
  f.panel(0, 0, 0, w, h, 'lobby-weave-' + nx + '-' + ny + '-' + side, paint, 0, pitch)
}

const wool = 'fabric #42747b'
const cushion = 'fabric #406363'
const wood = 'oak #633724'

function feet(f, w, d, height) {
  for (const i of [-1, 1]) {
    for (const j of [-1, 1]) {
      const leg = f.at(i * (w / 2 - 0.068), j * (d / 2 - 0.069))
      leg.cyl(0, (height + 0.002) / 2, 0, 0.035, height - 0.002, steel)
      leg.cyl(0, 0.007, 0, 0.045, 0.014, 'metal #585953')
    }
  }
}

export function clubSeat(f, w, underLanding = false) {
  feet(f, w, 0.844, 0.112)
  f.soft(0, 0.216, 0, w - 0.024, 0.215, 0.832, wool)
  f.soft(0, 0.429, -0.326, w - 0.011, 0.64, 0.199, wool)
  weave(f.at(0, -0.426, Math.PI, 0.422), w - 0.112, 0.568)
  weave(f.at(0, 0.417, 0, 0.214), w - 0.317, 0.139)
  for (const s of [-1, 1]) {
    const arm = f.at(s * (w / 2 - 0.075), 0)
    arm.soft(0, 0.3215, 0.045, 0.15, 0.428, 0.743, wool)
    arm.soft(0, 0.535, 0.039, 0.149, 0.146, 0.74, wool, 0, 0.188)
    weave(arm.at(s * 0.076, 0.025, s * half, 0.39), 0.609, 0.485, s)
    weave(arm.at(0, 0.417, 0, 0.316), 0.122, 0.313)
    weave(arm.at(0, 0.0529, 0, 0.6076), 0.124, 0.628, 0, 0.188 - half)
  }
  const seats = w > 1.35 ? 2 : 1
  const span = (w - 0.301) / seats
  for (let i = 0; i < seats; i++) {
    const q = f.at(span * (i - (seats - 1) / 2), 0)
    q.soft(0, 0.378, 0.099, span - 0.006, 0.147, 0.636, cushion, 0, -0.029)
    q.soft(0, 0.57, -0.222, span - 0.012, 0.313, 0.157, wool, 0, -0.134)
    weave(q.at(0, -0.1432, 0, 0.5806), span - 0.09, 0.254, 0, -0.134)
    q.box(0, 0.403, 0.416, span - 0.044, 0.007, 0.008, 'fabric #537778')
  }
  if (!underLanding) f.block(0, 0, w, 0.852, 0.758)
  f.shade(0, 0, w - 0.069, 0.773, 0.57)
}

// A low hollow side table. The panel facing the glass is solid,
// while the two short ends remain open under the books.
export function endTable(f, w, d, { books = false, underLanding = false } = {}) {
  feet(f, w, d, 0.086)
  for (const s of [-1, 1]) f.box(0, 0.229, s * (d / 2 - 0.016), w, 0.262, 0.032, wood)
  f.box(0, 0.098, 0, w, 0.031, d, wood)
  f.box(0, 0.37, 0, w + 0.013, 0.035, d + 0.013, 'oak #744331')
  if (!underLanding) f.block(0, 0, w + 0.013, d + 0.013, 0.389)
  f.shade(0, 0, w, d, 0.44)
  if (books) {
    book(f.at(-0.103, -0.123, 0.122, 0.389), 0.168, navy, 0.027, 0.227)
    book(f.at(-0.108, -0.118, 0.336, 0.417), 0.153, paper, 0.022, 0.201)
    book(f.at(0.087, 0.147, -0.074, 0.389), 0.202, '#85442c', 0.041)
    book(f.at(0.106, 0.156, -0.319, 0.431), 0.186, '#232e43', 0.026)
    book(f.at(0.189, -0.127, -0.045, 0.389), 0.149, '#d2c09f', 0.008, 0.203)
  }
}

// The armchairs turn the corner at the end table. Their backs fill
// the shallow bay under the first return, inside the lower glass.
export function loungeCorner(f) {
  const row = f.at(1.482, 0, -half)
  // The stair rail already owns the footprint of the under-landing
  // seats. Only their projecting corner reaches the lobby walkway.
  clubSeat(row.at(-0.951, 0), 1.601, true)
  endTable(row.at(0.083, 0), 0.424, 0.771, { underLanding: true })
  clubSeat(row.at(0.847, 0), 1.063, true)
  row.block(-1.626, 0, 0.252, 0.852, 0.758)
  endTable(f.at(1.637, -2.164, -half), 0.641, 0.782, { books: true })
  clubSeat(f.at(0.703, -2.225), 1.028)
  endTable(f.at(-0.081, -2.277), 0.491, 0.728)
  clubSeat(f.at(-0.88, -2.225), 1.052)
}
