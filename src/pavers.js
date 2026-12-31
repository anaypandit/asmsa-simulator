import * as T from 'three'
import { random, bins } from './campus.js'
import { paint } from './paint.js'

// Rectangular, warm gray pavers inside the limestone ring in the school's
// upper-lawn photographs. Individual sizes, joint positions and colors
// are illustrative. Project onto x/z so the fan triangles share a pattern.
export function landingStone() {
  const rnd = random(891)
  const palette = [
    '#777775',
    '#908f86',
    '#91918a',
    '#898b83',
    '#817e73',
    '#a18c69',
    '#8c887b',
    '#868b87',
    '#908b80',
    '#9e8c73',
    '#827768',
    '#8c8984',
  ]
  const tile = paint(768, 768, (g, w) => {
    g.fillStyle = '#b4a992'
    g.fillRect(0, 0, w, w)
    for (let i = 0; i < 16; i++) {
      const offset = Math.floor(rnd() * 8) * 8
      for (let j = 0; j < 32; ) {
        const cells = Math.min(32 - j, 2 + Math.floor(rnd() * 3))
        const color = palette[Math.floor(rnd() * palette.length)]
        for (const wrap of [0, -w]) {
          const x = j * 24 + offset + wrap,
            y = i * 48
          g.fillStyle = color
          g.fillRect(x + 0.65, y + 0.66, cells * 24 - 1.35, 46.74)
          g.fillStyle = '#eae2cf54'
          g.fillRect(x + 1.1, y + 0.6, cells * 24 - 2.2, 1.15)
          g.fillRect(x + 0.5, y + 2, 1, 45)
        }
        j += cells
      }
    }
    // Large cloudy inclusions run across a stone at an angle. A second
    // field at grain size is apparent only when close to the entrance.
    const field = (n) => {
      const values = Float32Array.from({ length: n * n }, () => rnd() - 0.5)
      return (x, y) => {
        const u = (n * x) / w,
          v = (n * y) / w
        const i = Math.floor(u),
          j = Math.floor(v)
        const a = i % n,
          b = (i + 1) % n,
          c = (j % n) * n,
          d = ((j + 1) % n) * n
        return (
          ((1 - u + i) * values[a + c] + (u - i) * values[b + c]) * (1 - v + j) +
          ((1 - u + i) * values[a + d] + (u - i) * values[b + d]) * (v - j)
        )
      }
    }
    const vein = field(28),
      chips = field(124)
    const pixels = g.getImageData(0, 0, w, w)
    for (let i = 0; i < pixels.data.length; i += 4) {
      const x = (i / 4) % w,
        y = Math.floor(i / 4 / w)
      const drift = vein(x + y, y),
        grit = (rnd() + rnd() - 1) * 19 + 24 * chips(x, y) + 17 * drift
      pixels.data[i] += grit + drift * 7
      pixels.data[i + 1] += grit
      pixels.data[i + 2] += grit - drift * 9
    }
    g.putImageData(pixels, 0, 0)
  })
  tile.wrapT = tile.wrapS = T.RepeatWrapping
  tile.anisotropy = 6
  const stone = new T.MeshLambertMaterial({ map: tile, bumpMap: tile, bumpScale: 0.275 })
  stone.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace(
      '#include <uv_vertex>',
      `
      #include <uv_vertex>
      vMapUv = position.zx / 4.8768;
      vBumpMapUv=vMapUv;`,
    )
    // The apron has a separate surface from the lawn's shadow mask.
    // Keep soft contact under the tower sill and receptacle.
    const [x, z] = bins.find((row) => row[2] === 'court')
    s.fragmentShader = s.fragmentShader.replace(
      '#include <map_fragment>',
      `
      #include <map_fragment>
      vec2 apron=vMapUv.yx*4.8768;
      vec2 delta=max(vec2(0.),abs(apron-vec2(${x},${z}))-.308);
      float binShade=exp(-8.75*length(delta));
      float sillShade=exp(-5.67*max(0.,apron.x+.183))*(1.-smoothstep(5.31,5.74,abs(apron.y)));
      diffuseColor.rgb*=(1.-.68*binShade)*(1.-.32*sillShade);
      `,
    )
  }
  return stone
}
