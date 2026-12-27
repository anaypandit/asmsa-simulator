import * as T from 'three'
import { pineStone } from './pavement-data.js'
import { paint } from './paint.js'
import { random } from './campus.js'

// Uneven stone courses along Pine. A repeating procedural tile avoids
// individual draw calls and preserves the course direction through bends.
export function roughStone() {
  const rnd = random(97814)
  const map = paint(512, 512, (g, w) => {
    g.fillStyle = '#6d665b'
    g.fillRect(0, 0, w, w)
    for (let j = 0; j < 12; j++) {
      const height = w / 12
      const count = 6 + Math.floor(rnd() * 4)
      const edges = Array.from({ length: count }, (_, i) => ((i + rnd() * 0.63) * w) / count)
      for (let i = 0; i < count; i++) {
        const a = edges[i],
          b = i < count - 1 ? edges[i + 1] : edges[0] + w
        const z = height * j,
          L = b - a
        const outline = [
          [a + 2, z + 7],
          [a + rnd() * 9 + 10, z + 2],
          [b - 11, z + 1],
          [b - 2, z + 3 + rnd() * 11],
          [b - 3, z + height * 0.75],
          [b - 6 - rnd() * 10, z + height - 2],
          [a + L * 0.41, z + height - 1],
          [a + 4, z + height - 6],
          [a + 1, z + height * 0.47],
        ]
        const shift = 122 + Math.floor(rnd() * 110)
        const tone =
          'rgb(' +
          shift +
          ',' +
          Math.round(shift * (0.882 + rnd() * 0.103)) +
          ',' +
          Math.round(shift * (0.765 + rnd() * 0.19)) +
          ')'
        for (const x of [0, -w]) {
          if (x < 0 && b < w) continue
          g.beginPath()
          for (const [u, v] of outline) g.lineTo(x + u, v)
          g.closePath()
          g.fillStyle = tone
          g.fill()
          g.save()
          g.clip()
          const shade = g.createLinearGradient(0, z, 0, z + height)
          shade.addColorStop(0, '#fff4df65')
          shade.addColorStop(0.22, '#fff7d80d')
          shade.addColorStop(0.84, '#322d2922')
          shade.addColorStop(1, '#281e1988')
          g.fillStyle = shade
          g.fillRect(x + a, z, L, height)
          for (let k = 0; k < 9; k++) {
            g.fillStyle = k % 2 ? '#f8e8d326' : '#39272128'
            g.beginPath()
            const q = x + a + (((k * 59 + (i % 7) * 17) % 71) * L) / 71,
              p = z + ((k * 13 + 3 * i) % 40)
            g.moveTo(q - 9, p)
            g.lineTo(q + 4, p + 2)
            g.lineTo(q + 21, p + 10 - k)
            g.lineTo(q + 7, p + 8)
            g.fill()
          }
          g.restore()
        }
      }
    }
    const data = g.getImageData(0, 0, w, w)
    for (let i = 0; i < data.data.length; i += 4) {
      const shift = (rnd() + rnd() - 1) * 42
      for (let j = 0; j < 3; j++) data.data[i + j] += shift
    }
    g.putImageData(data, 0, 0)
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  const m = new T.MeshLambertMaterial({ map })
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace(
      '#include <uv_vertex>',
      '#include <uv_vertex>\nvMapUv=vec2(dot(position.xz,vec2(.8660254,-.5)),position.y)/3.14;',
    )
  }
  return m
}

// Split rock with pale weathering on the cut along Pine. This uses
// the CC0 Stone Wall material in docs/MATERIALS.md. Keep the orientation
// continuous through the bend and stretch the texture along the course
// to match the larger, more irregular stones visible in the photograph.
export function pineMasonry() {
  const material = new T.MeshLambertMaterial()
  const loaded = { value: false }
  const texture = new T.TextureLoader().load(pineStone, () => {
    loaded.value = true
  })
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.anisotropy = 3
  material.onBeforeCompile = (s) => {
    s.uniforms.pineStoneMap = { value: texture }
    s.uniforms.pineStoneReady = loaded
    s.vertexShader =
      'varying vec2 course;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      course=vec2(dot(position.xz,vec2(.915,-.404)),position.y);
    `,
      )
    s.fragmentShader =
      'uniform sampler2D pineStoneMap; uniform bool pineStoneReady; varying vec2 course;\n' +
      s.fragmentShader.replace(
        '#include <normal_fragment_begin>',
        `
      #include <normal_fragment_begin>
      if(pineStoneReady){
        vec2 uvStone=course/vec2(2.854,2.044);
        vec3 rock=texture2D(pineStoneMap,uvStone).rgb;
        vec3 stain=texture2D(pineStoneMap,uvStone*vec2(.362,.784)).rgb;
        float dark=1.-smoothstep(.452,.699,stain.r);
        float tone=clamp(rock.g*2.73-.67,.14,1.65);
        diffuseColor.rgb*=mix(vec3(1.061,.996,.936),vec3(.47,.502,.393),dark)*tone;
        vec2 slope=(rock.rb-rock.gg)*2.01;
        vec3 vertical=mat3(viewMatrix)*vec3(0.,1.,0.);
        normal=normalize(normal+vertical*slope.y+cross(vertical,normal)*slope.x);
      }
    `,
      )
  }
  return material
}
