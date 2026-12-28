import { wallGap } from './mounts.js'
// Original classroom diagram. The source view shows the group labels,
// element symbols and a pair of detached rows through the bottom edge.
// Keep this readable at desk height, including all 118 atomic numbers.
const rows = [
  'H . . . . . . . . . . . . . . . . He',
  'Li Be . . . . . . . . . . B C N O F Ne',
  'Na Mg . . . . . . . . . . Al Si P S Cl Ar',
  'K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr',
  'Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe',
  'Cs Ba * Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn',
  'Fr Ra ** Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og',
  '. . . La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu',
  '. . . Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr',
]
const first = [1, 3, 11, 19, 37, 55, 87, 57, 89]
const gases = new Set('H He N O F Ne Cl Ar Kr Xe Rn'.split(' '))

// Abridged standard atomic weights, CIAAW 2024. These are the central
// values at the published precision. A dash means there is no standard
// atomic weight for this element. Index by atomic number, including the
// detached rows, rather than by print order on the chart.
export const weights = [
  '',
  ...[
    '1.0080 4.0026',
    '6.94 9.0122 10.81 12.011 14.007 15.999 18.998 20.180',
    '22.990 24.305 26.982 28.085 30.974 32.06 35.45 39.95',
    '39.098 40.078 44.956 47.867 50.942 51.996 54.938 55.845 58.933 58.693 63.546 65.38 69.723 72.630 74.922 78.971 79.904 83.798',
    '85.468 87.62 88.906 91.222 92.906 95.95 — 101.07 102.91 106.42 107.87 112.41 114.82 118.71 121.76 127.60 126.90 131.29',
    '132.91 137.33 138.91 140.12 140.91 144.24 — 150.36 151.96 157.25 158.93 162.50 164.93 167.26 168.93 173.05 174.97 178.49 180.95 183.84 186.21 190.23 192.22 195.08 196.97 200.59 204.38 207.2 208.98 — — —',
    '— — — 232.04 231.04 238.03 — — — — — — — — — — — — — — — — — — — — — — — — — —',
  ]
    .join(' ')
    .split(' '),
]
const groups = 'IA IIA IIIB IVB VB VIB VIIB VIIIB VIIIB VIIIB IB IIB IIIA IVA VA VIA VIIA VIIIA'.split(' ')

function chart(g, w, h) {
  const dark = '#202320',
    red = '#c34a2b',
    blue = '#303f73'
  g.scale(w / 1860, h / 1000)
  g.fillStyle = '#fffef8'
  g.fillRect(0, 0, 1860, 1000)
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  const text = (s, x, y, size, color, width, weight = 500) => {
    g.fillStyle = color
    g.font = weight + ' ' + size + 'px Arial, sans-serif'
    g.fillText(s, x, y, width)
  }
  text('PERIODIC TABLE OF THE ELEMENTS', 938, 64, 83, dark, 1362, 600)
  text('GROUP', 117, 44, 32, dark, 128, 600)
  g.save()
  g.translate(31, 112)
  g.rotate(Math.PI / 2)
  text('PERIOD', 0, 0, 25, dark, 123, 600)
  g.restore()
  const heads = new Set()
  for (const [j, row] of rows.entries()) {
    const y = 105 + j * 94 + (j > 6 ? 30 : 0)
    if (j < 7) text(j + 1, 32, y + 55, 32, dark, 29, 600)
    else text(j === 7 ? '*   Lanthanides' : '**   Actinides', 191, y + 51, 31, dark, 264, 600)
    let z = first[j]
    for (const [i, symbol] of row.split(' ').entries()) {
      if (symbol === '.') continue
      const x = 55 + i * 99
      if (!heads.has(i)) {
        if (i === 0 || i === 17) {
          text(i + 1, x + 24, y - 18, 31, red, 37, 600)
          text(groups[i], x + 68, y - 18, 26, dark, 53)
        } else {
          text(i + 1, x + 50, y - 47, 30, red, 66, 600)
          text(groups[i], x + 50, y - 17, 24, dark, 79, 600)
        }
        heads.add(i)
      }
      g.strokeStyle = '#8a8b81'
      g.lineWidth = 1.65
      g.strokeRect(x, y, 99, 94)
      const series = symbol[0] === '*'
      const color = gases.has(symbol) ? red : symbol === 'Br' || symbol === 'Hg' ? blue : dark
      if (series) text(z + '–' + (z + 14), x + 49, y + 17, 21, dark, 82)
      else {
        text(z, x + 76, y + 13, 22, '#3e413e', 39, 600)
        text(weights[z], x + 49, y + 83, 18, '#9e472c', 91)
      }
      text(symbol, x + 49, y + 48, 60, color, 88, 500)
      z += series ? 15 : 1
    }
  }
  // The short legend fits in the open center between the group headers.
  text('ATOMIC NUMBER', 429, 168, 20, dark, 184, 600)
  text('SYMBOL', 668, 168, 20, dark, 132, 600)
  text('ABRIDGED STANDARD ATOMIC WEIGHT', 984, 168, 20, '#9e472c', 388, 600)
  for (const x of [15, 930, 1845])
    for (const y of [15, 984]) {
      g.fillStyle = '#767571'
      g.beginPath()
      g.arc(x, y, 9, 0, Math.PI * 2)
      g.fill()
    }
}
chart.pixels = 1860

export function elements(f) {
  const depth = wallGap(f)
  if (depth > 0.009)
    for (const x of [-1.216, 1.216]) f.box(x, 1.934, -depth / 2, 0.046, 1.423, depth, '#817e76')
  f.box(0, 1.934, 0, 3.093, 1.56, 0.017, '#b4b3a5')
  f.panel(0, 1.934, 0.011, 3.088, 1.557, 'chem-elements', chart)
}
