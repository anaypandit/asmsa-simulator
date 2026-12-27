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

function chart(g, w, h) {
  const dark = '#26302b',
    red = '#c95532',
    blue = '#314b76'
  g.scale(w / 1860, h / 1000)
  g.fillStyle = '#fffef9'
  g.fillRect(0, 0, 1860, 1000)
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  const text = (s, x, y, size, color, width) => {
    g.fillStyle = color
    g.font = '600 ' + size + 'px Arial, sans-serif'
    g.fillText(s, x, y, width)
  }
  text('PERIODIC TABLE OF THE ELEMENTS', 925, 66, 81, dark, 1390)
  text('GROUP', 127, 44, 34, dark, 129)
  text('PERIOD', 89, 107, 24, dark, 94)
  const heads = new Set()
  for (const [j, row] of rows.entries()) {
    const y = 122 + j * 94 + (j > 6 ? 17 : 0)
    if (j < 7) text(j + 1, 27, y + 53, 29, dark, 31)
    else text(j === 7 ? '*    Lanthanides' : '**    Actinides', 195, y + 54, 32, dark, 259)
    let z = first[j]
    for (const [i, symbol] of row.split(' ').entries()) {
      if (symbol === '.') continue
      const x = 54 + i * 99
      if (!heads.has(i)) {
        if (i !== 0 && i !== 17) text(i + 1, x + 49, y - 21, 32, red, 82)
        heads.add(i)
      }
      g.strokeStyle = '#979e92'
      g.lineWidth = 2.3
      g.strokeRect(x, y, 99, 94)
      const series = symbol[0] === '*'
      const color = gases.has(symbol) ? red : symbol === 'Br' || symbol === 'Hg' ? blue : dark
      if (series) text(z + '–' + (z + 14), x + 49, y + 21, 22, dark, 78)
      else text(z, x + 78, y + 16, 24, '#555c59', 39)
      text(symbol, x + 49, y + 55, 62, color, 88)
      z += series ? 15 : 1
    }
  }
  text('1', 103, 78, 33, red, 74)
  text('18', 1786, 79, 33, red, 74)
  for (const x of [15, 1845])
    for (const y of [18, 983]) {
      g.fillStyle = '#777c76'
      g.beginPath()
      g.arc(x, y, 9, 0, Math.PI * 2)
      g.fill()
    }
}

export function elements(f) {
  f.box(0, 1.955, 0, 3.104, 1.54, 0.017, '#b4b3a5')
  f.panel(0, 1.955, 0.011, 3.099, 1.537, 'chem-elements', chart)
}
