import * as T from 'three'
import { surface, trees, cars, props, clamp } from './campus.js'
import { buildings, projections } from './layout.js'
import { contextFootprints } from './neighbors.js'
import { facets } from './roofs.js'
import { datum } from './elevation.js'

// A coarse occupancy field for soft, stationary ambient shade. It is
// built entirely from game geometry on startup, independent of sun angle,
// window size and camera. The axes are x, z, height, all in metres.
const left = -120,
  near = -95,
  bottom = -17.5
const width = 300,
  depth = 220,
  height = 45

export function shadeVolume(compact) {
  const m = compact ? 1.25 : 0.625
  const nx = width / m,
    nz = depth / m,
    ny = height / m
  const slab = nx * nz
  const data = new Uint8Array(slab * ny)
  const beginX = (x) => clamp(Math.floor((x - left) / m), 0, nx - 1)
  const beginZ = (z) => clamp(Math.floor((z - near) / m), 0, nz - 1)
  const atX = (i) => left + (i + 0.5) * m
  const atZ = (j) => near + (j + 0.5) * m
  function column(index, from, to, strength = 255) {
    const lo = Math.max((from - bottom) / m, 0),
      hi = Math.min((to - bottom) / m, ny)
    for (let l = Math.floor(lo); l < hi; l++) {
      const coverage = Math.min(l + 1, hi) - Math.max(l, lo)
      const k = index + slab * l
      data[k] = Math.max(data[k], strength * coverage)
    }
  }
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      column(i + nx * j, bottom, surface(atX(i), atZ(j)))
    }
  // Use fractional occupancy at rotated walls to reduce grid stripes.
  function prism(b, solid) {
    const { x, z, a, h } = b,
      w = b.w * 0.5,
      d = b.d * 0.5
    if (h < 0.32 || w + d < 0.45) return
    const c = Math.cos(a),
      s = Math.sin(a)
    const r = Math.abs(c * w) + Math.abs(s * d) + 0.52 * m
    const t = Math.abs(c * d) + Math.abs(s * w) + 0.52 * m
    const y = b.y ?? surface(x, z)
    for (let j = beginZ(z - t); j <= beginZ(z + t); j++)
      for (let i = beginX(x - r); i <= beginX(x + r); i++) {
        const u = atX(i) - x,
          v = atZ(j) - z
        const side = Math.min(w - Math.abs(u * c - v * s), d - Math.abs(u * s + v * c))
        if (side < -0.5 * m) continue
        column(i + nx * j, solid ? bottom : y, y + h, 255 * Math.min(1, 0.5 + side / m))
      }
  }
  for (const b of buildings) prism(b, true)
  for (const b of contextFootprints) prism(b, true)
  for (const b of [...projections, ...props, ...cars]) prism(b, false)

  // Add thin eaves and sloped roof triangles beyond the occupied volume.
  for (const { vertices, thickness } of facets) {
    const [x, y, z] = vertices[0]
    for (let n = 1; n + 1 < vertices.length; n++) {
      const [u, v, w] = vertices[n],
        [a, b, c] = vertices[n + 1]
      const det = (u - x) * (c - z) - (a - x) * (w - z)
      if (Math.abs(det) < 0.026) continue
      const i1 = beginX(Math.max(x, u, a)),
        j1 = beginZ(Math.max(z, w, c))
      for (let j = beginZ(Math.min(z, w, c)); j <= j1; j++)
        for (let i = beginX(Math.min(x, u, a)); i <= i1; i++) {
          const dx = atX(i) - x,
            dz = atZ(j) - z
          const p = (dx * (c - z) - dz * (a - x)) / det,
            q = (dz * (u - x) - dx * (w - z)) / det
          if (p < 0 || q < 0 || p + q > 1) continue
          const peak = y + p * (v - y) + q * (b - y) - datum
          column(i + nx * j, peak - Math.max(thickness, 0.52), peak)
        }
    }
  }
  // Air and sky are visible through tree crowns. Give the individual
  // overhanging branches shade where they extend across the path.
  function shadeCrown(x, y, z, r, halfHeight) {
    if (x + r < left || z + r < near || x - r >= left + width || z - r >= near + depth) return
    for (let j = beginZ(z - r); j <= beginZ(z + r); j++)
      for (let i = beginX(x - r); i <= beginX(x + r); i++) {
        const k = 1 - ((atX(i) - x) ** 2 + (atZ(j) - z) ** 2) / (r * r)
        if (k <= 0) continue
        const d = halfHeight * Math.sqrt(k)
        column(i + nx * j, y - d, y + d, 106)
      }
  }
  for (const [x, z, h, r, crown] of trees) {
    if (crown) {
      for (const [u, y, v, radius] of crown.clumps) shadeCrown(u, y, v, radius * 1.21, radius)
    } else shadeCrown(x, surface(x, z) + h * 0.71, z, r, h * 0.32)
  }
  const tex = new T.Data3DTexture(data, nx, nz, ny)
  tex.format = T.RedFormat
  tex.generateMipmaps = true
  tex.magFilter = T.LinearFilter
  tex.minFilter = T.LinearMipmapNearestFilter
  tex.needsUpdate = true
  return tex
}

// Wider cones probe farther from the receiver. Sample along its normal to
// avoid shading flat walls by their own volume, then toward the open sky to
// catch the shadow of a canopy or elevated connector on the ground below.
export function ambientShader(compact) {
  return `
    uniform highp sampler3D massMap;
    float density(vec3 p,float lod) {
      return textureLod(massMap,(p.xzy-vec3(${left}.,${near}.,${bottom}))/vec3(${width}.,${depth}.,${height}.),lod).r;
    }
    float visibility(vec3 p,vec3 n) {
      vec2 bounds=min(p.xz-vec2(${left}.,${near}.),vec2(${left + width}.,${near + depth}.)-p.xz);
      float fade=smoothstep(0.,5.,min(bounds.x,bounds.y));
      if(fade==0.)return 1.;
      vec3 reach=n*.86+vec3(0.,.12,0.);
      float cover=${compact ? '0.' : '.54*density(p+reach*.7,0.)'};
      cover+=.64*density(p+reach*1.4,${compact ? '0.' : '1.'});
      cover+=.56*density(p+reach*2.8,${compact ? '1.' : '2.'});
      cover+=.39*density(p+reach*5.6,${compact ? '2.' : '3.'});
      cover+=max(n.y,0.)*.58*density(p+n*.9+vec3(0.,3.75,0.),${compact ? '1.' : '2.'});
      return mix(1.,.32+.68*exp(-cover*1.17),fade);
    }
  `
}
