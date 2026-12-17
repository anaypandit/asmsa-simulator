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
  })
}

// Integrate short strips of fixed length from the hoist toward the fly.
// The top and bottom edges encounter the gust at slightly different times.
// This preserves the fabric's length, even as the free edge drops in a lull.
export function courtFlags(scene, art) {
  const across = 22,
    down = 7
  const sheets = flagpoles.map(([x, z, alt], i) => {
    const y = surface(x, z),
      top = alt - 206,
      l = top - y
    art.shape('cyl', x, y + l / 2 - 0.066, z, 0.103, l + 0.13, 0.103, '#d7dcdd')
    art.shape('cyl', x, y + 0.064, z, 0.276, 0.196, 0.276, '#b2bdbe')
    art.shape('ball', x, top + 0.071, z, 0.157, 0.157, 0.157, '#d0b479')
    art.shape('cyl', x - 0.077, y + l / 2 + 0.07, z, 0.013, l - 0.32, 0.013, '#efe7c9')
    const mesh = new T.Mesh(
      new T.PlaneGeometry(1, 1, across, down),
      new T.MeshLambertMaterial({ map: cloth(i), side: T.DoubleSide }),
    )
    mesh.position.set(x - 0.072, top - 0.105, z)
    mesh.geometry.boundingSphere = new T.Sphere(new T.Vector3(-0.72, -0.75, 0), 2.12)
    mesh.receiveShadow = true
    mesh.geometry.attributes.position.setUsage(T.DynamicDrawUsage)
    scene.add(mesh)
    return mesh.geometry
  })
  let last = -1
  function tick(t) {
    if (t >= last && t - last < 0.029) return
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
          const heading = 0.49 + 0.48 * Math.sin(wave) + 0.17 * Math.sin(2.19 * wave + v)
          const dip =
            1.05 - wind + 0.11 * s + 0.126 * Math.cos(wave) + 0.057 * Math.sin(t * 4.6 + v + s * 3.4)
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
