import * as T from 'three'
import { flagpoles, surface, TAU } from './campus.js'
import { paint } from './paint.js'

// Drawn locally from the national and state flag descriptions. The blue
// fabric in the older school photo is indistinct. Use plain lettering.
function cloth(index) {
  return paint(768, 432, (g, w, h) => {
    const white = '#fffdf1',
      blue = '#162e63',
      red = '#b51d38'
    function star(x, y, r, fill, turn = 0) {
      g.beginPath()
      for (let i = 0; i < 10; i++) {
        const a = (i * TAU) / 10 + turn,
          d = i % 2 ? 0.382 * r : r
        g.lineTo(x + Math.sin(a) * d, y - Math.cos(a) * d)
      }
      g.closePath()
      g.fillStyle = fill
      g.fill()
    }
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    if (index === 1) {
      g.fillStyle = white
      g.fillRect(0, 0, w, h)
      g.fillStyle = red
      for (let i = 0; i < 13; i += 2) g.fillRect(0, (i * h) / 13, w, h / 13)
      const cw = 0.4 * w,
        ch = (7 * h) / 13
      g.fillStyle = blue
      g.fillRect(0, 0, cw, ch)
      for (let r = 0; r < 9; r++)
        for (let c = (r % 2) + 1; c <= 11; c += 2)
          star((c * cw) / 12, ((r + 1) * ch) / 10, h * 0.031, white)
    } else if (index === 0) {
      g.fillStyle = '#c41d35'
      g.fillRect(0, 0, w, h)
      const diamond = (width, height, col) => {
        g.beginPath()
        g.moveTo(w / 2 - width, h / 2)
        g.lineTo(w / 2, h / 2 - height)
        g.lineTo(w / 2 + width, h / 2)
        g.lineTo(w / 2, h / 2 + height)
        g.closePath()
        g.fillStyle = col
        g.fill()
      }
      diamond(351, 201, blue)
      diamond(268, 153, white)
      for (let i = -6; i <= 6; i++) star(w / 2 + i * 50.2, 39 + Math.abs(i) * 29.5, 19, white)
      for (let i = -6; i < 6; i++) star(w / 2 + (i + 0.5) * 46.3, 393 - Math.abs(i + 0.5) * 27, 19, white)
      star(384, 118, 33, blue)
      star(384, 304, 33, blue)
      for (const x of [305, 463]) star(x, 269, 30, blue, Math.PI)
      g.fillStyle = blue
      g.font = 'bold 64px Georgia'
      g.fillText('ARKANSAS', 384, 211, 357)
    } else {
      g.fillStyle = '#163967'
      g.fillRect(0, 0, w, h)
      g.font = 'bold 146px Georgia'
      g.fillStyle = '#fbe8b3'
      g.fillText('ASMSA', w / 2, h / 2)
    }
    // A white hoist tape, reinforced fly and two narrow rows of stitching.
    g.fillStyle = '#ece8d7'
    g.fillRect(0, 0, 15, h)
    g.fillStyle = '#191c253f'
    g.fillRect(15, 0, 2, h)
    g.lineWidth = 1
    for (const inset of [4.5, 10.5]) {
      g.strokeStyle = '#1d263647'
      g.strokeRect(4.5, inset, w - inset - 4.5, h - 2 * inset)
      g.setLineDash([4, 3])
      g.strokeStyle = '#fffdee6f'
      g.strokeRect(5.5, inset + 1, w - inset - 6.5, h - 2 * inset - 2)
      g.setLineDash([])
    }
    // Fine crossing yarns disappear naturally at distant mip levels.
    for (let i = 0; i < w; i += 3) {
      g.fillStyle = i % 2 ? '#0709150d' : '#ffffff10'
      g.fillRect(i, 0, 1, h)
      if (i < h) g.fillRect(0, i, w, 1)
    }
  })
}

// Integrate short strips of fixed length from the hoist toward the fly.
// The top and bottom edges encounter the gust at slightly different times.
// This preserves the fabric's length, even as the free edge drops in a lull.
export function courtFlags(scene, art) {
  const across = 22,
    down = 7
  art.register('mast', new T.CylinderGeometry(0.301, 0.5, 1, 16))
  const sheets = flagpoles.map(([x, z, alt], i) => {
    const y = surface(x, z),
      top = alt - 206,
      l = top - y
    const post = (type, dx, dy, dz, width, height, color, depth = width) => {
      art.shape(type, x + dx, y + dy, z + dz, width, height, depth, color)
    }
    post('mast', 0, l * 0.5 - 0.039, 0, 0.139, l + 0.078, '#c9cdcb')
    post('cyl', 0, -0.092, 0, 0.327, 0.35, '#98978f')
    post('cyl', 0, 0.086, 0, 0.333, 0.018, '#a9aba5')
    post('mast', 0, 0.125, 0, 0.293, 0.061, '#cbcdcb')
    post('cyl', 0, 0.166, 0, 0.177, 0.034, '#9e9f9b')
    post('cyl', 0, l - 0.02, 0, 0.108, 0.068, '#9a9d9a')
    post('ball', 0, l + 0.073, 0, 0.146, 0.146, '#ceb478')
    // Model the slack return line, cleat and the two clips on the
    // hoist separately. Keep the line clear of the taper at the base.
    const P = (dx, dy, dz = 0) => [x + dx, y + dy, z + dz]
    const line = (a, b, w = 0.008, color = '#e3dfc7') => art.beam(a, b, w, color, 'cyl')
    line(P(-0.049, l - 0.025), P(-0.105, l - 0.065), 0.025, '#767976')
    line(P(-0.105, l - 0.065), P(-0.105, 1.35))
    line(P(-0.097, 1.347, 0.021), P(-0.129, 2.32, 0.018))
    line(P(-0.129, 2.32, 0.018), P(-0.102, l - 0.073, 0.011))
    post('box', -0.074, 1.36, 0, 0.052, 0.084, '#969898', 0.035)
    line(P(-0.098, 1.28), P(-0.098, 1.438), 0.021, '#868882')
    for (let j = 0; j < 4; j++)
      line(P(-0.093, 1.308 + 0.025 * j, -0.026), P(-0.095, 1.317 + 0.025 * j, 0.027), 0.012)
    for (const dy of [l - 0.118, l - 0.097 - (i === 1 ? 0.98 : 0.94)])
      line(P(-0.105, dy), P(-0.139, dy), 0.022, '#968466')
    const mesh = new T.Mesh(
      new T.PlaneGeometry(1, 1, across, down),
      new T.MeshLambertMaterial({ map: cloth(i), side: T.DoubleSide }),
    )
    mesh.position.set(x - 0.136, top - 0.105, z)
    mesh.geometry.boundingSphere = new T.Sphere(new T.Vector3(-0.72, -0.75, 0), 2.12)
    mesh.receiveShadow = true
    mesh.geometry.attributes.position.setUsage(T.DynamicDrawUsage)
    scene.add(mesh)
    return mesh.geometry
  })
  let last = -1,
    previous
  function tick(t, still = false) {
    if (previous === still && t >= last && t - last < 0.029) return
    previous = still
    last = t
    const wind = 0.505 + 0.183 * Math.sin(t * 1.78) + 0.124 * Math.sin(t * 2.51)
    sheets.forEach((geo, i) => {
      const pos = geo.attributes.position
      const length = i === 1 ? 1.86 : 1.51
      for (let r = 0; r <= down; r++) {
        const v = r / down
        let x = 0,
          y = -v * (i === 1 ? 0.98 : 0.94),
          z = 0
        for (let c = 0; c <= across; c++) {
          pos.setXYZ(r * (across + 1) + c, x, y, z)
          const s = c / across
          const wave = 7.73 * s - 4.3 * t + 0.81 * v + i * 0.94
          const heading =
            (still ? -0.184 : -0.806) + 0.491 * Math.sin(wave) + 0.163 * Math.sin(2.19 * wave + v)
          const dip = still
            ? 1.326 + 0.157 * Math.sin(wave + 0.44) + 0.097 * Math.cos(1.89 * wave)
            : 1.05 - wind + 0.11 * s + 0.126 * Math.cos(wave) + 0.057 * Math.sin(t * 4.6 + v + s * 3.4)
          const edge = length / across
          x -= edge * Math.cos(dip) * Math.cos(heading)
          z += edge * Math.cos(dip) * Math.sin(heading)
          y -= edge * Math.sin(dip)
        }
      }
      pos.needsUpdate = true
      geo.computeVertexNormals()
    })
  }
  tick(0)
  return tick
}
