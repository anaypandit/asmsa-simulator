import {
  stairAxis,
  stairPoint,
  left,
  right,
  head,
  toe,
  pitch,
  high,
  low,
  plazaSteps,
  plazaPlanters,
  stepLights,
  plazaPoint,
  curveIn,
  curveOut,
  curveStart,
  curveEnd,
  bayCuts,
  bayLightHousings,
} from './cic-plaza.js'

// Looking uphill from Whittington, the right-hand flight has three
// pairs of recessed lights. The other two bays end behind a low wall.
export function plazaEntry(art, rnd) {
  const { beam, shape, poly, masonry, light } = art
  const concrete = '#c8bfb1',
    trim = '#d9cfc0',
    brick = '#b99570',
    metal = '#565659'
  const pos = (u, v, h) => {
    const [x, z] = stairPoint(u, v)
    return [x, h, z]
  }
  const polar = (r, a, h) => {
    const [x, z] = plazaPoint(r, a)
    return [x, h, z]
  }
  function block(x1, x2, z1, z2, y0, y1, c) {
    shape(
      'box',
      ...pos((x1 + x2) / 2, (z1 + z2) / 2, (y0 + y1) / 2),
      x2 - x1,
      y1 - y0,
      z2 - z1,
      c,
      stairAxis.a,
    )
  }
  // Eight nosings across a straight flight about 2.45 m wide.
  for (const { inner, outer, y } of plazaSteps) {
    block(inner, outer, left - 0.02, right + 0.02, y - 0.352, y, concrete)
    block(outer - 0.038, outer + 0.006, left - 0.01, right + 0.01, y - 0.017, y + 0.001, trim)
    block(outer - 0.066, outer - 0.049, left - 0.01, right + 0.01, y - 0.012, y + 0.001, '#998d80')
  }
  block(head - pitch - 0.33, head - pitch, left, right, high - 0.35, high, concrete)
  block(toe, toe + 0.458, left - 0.105, right + 0.105, low - 0.38, low, '#d6cdbd')
  for (const [edge, back, front, start, end] of plazaPlanters) {
    const side = Math.sign(edge)
    const cap = -12.041
    const corners = (inset, y) => [
      pos(start + inset, edge + side * inset, y),
      pos(end - inset, edge + side * inset, y),
      pos(end - inset, front - side * inset, y),
      pos(start + inset, back - side * inset, y),
    ]
    const out = corners(0, cap),
      opening = corners(0.192, cap),
      rocks = corners(0.192, cap - 0.096),
      foot = corners(0.022, low - 0.34)
    const bottom = corners(0, cap - 0.106)
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4
      poly([bottom[j], bottom[k], foot[k], foot[j]], brick, masonry)
      poly([out[j], out[k], bottom[k], bottom[j]], concrete)
      poly([out[j], out[k], opening[k], opening[j]], trim)
      poly([opening[j], opening[k], rocks[k], rocks[j]], '#776954')
    }
    poly(rocks, '#5d503f')
    for (let j = 0; j < 26; j++) {
      const f = (j + rnd()) / 26
      const u = start + 0.255 + (end - start - 0.51) * f
      const v = edge + side * 0.289 + (back + (front - back) * f - edge - side * 0.574) * rnd()
      shape('bud', ...pos(u, v, cap - 0.093), 0.147, 0.094, 0.141, j % 3 ? '#938472' : '#797069', rnd() * 5)
    }
    // Slender rail along the inside face, with a short return on each end.
    const v = edge - side * 0.079
    const rail = (u, y) => pos(u, v, y)
    const top = head - 0.033,
      lo = toe + 0.048
    const a = rail(top, high + 0.901),
      b = rail(lo, low + 0.928)
    beam(a, b, 0.047, metal, 'cyl')
    for (const [u, y, off] of [
      [top, high + 0.901, -0.252],
      [lo, low + 0.928, 0.241],
    ]) {
      beam(rail(u, y), rail(u + off, y), 0.047, metal, 'cyl')
      beam(rail(u + off, y), rail(u + off, y - 0.906), 0.044, metal, 'cyl')
    }
    for (let j = 0; j < 3; j++) {
      const f = 0.11 + 0.38 * j
      const u = top + (lo - top) * f
      const y = high + 0.899 - (high - low - 0.027) * f
      beam(rail(u, y), rail(u, y - 0.23), 0.029, metal, 'cyl')
      beam(
        rail(u, y - 0.23),
        pos(u, edge + side * 0.016, Math.min(cap - 0.036, y - 0.23)),
        0.029,
        metal,
        'cyl',
      )
    }
  }
  for (const { u, v, y } of stepLights) {
    block(u - 0.002, u + 0.011, v - 0.071, v + 0.071, y - 0.053, y + 0.053, '#51493e')
    shape('box', ...pos(u + 0.012, v, y), 0.007, 0.057, 0.103, '#ffdfa4', stairAxis.a, light)
    block(u + 0.009, u + 0.026, v - 0.061, v + 0.061, y + 0.013, y + 0.044, '#8e8270')
  }
  // A continuous curved concrete lip, raised above the street. The two
  // stepped recesses terminate behind it, interleaved with planted slopes.
  const recess = art.simple.clone()
  recess.userData.stepGarden = true
  const faceTop = -13.082
  const bedBack = -12.072
  const bedFront = -13.158
  const outer = (r) => r - 0.197
  for (let j = 0; j < 43; j++) {
    const p = (i) => curveStart + ((curveEnd - curveStart) * i) / 43
    const a = p(j),
      b = p(j + 1)
    const point = (a, h, k = 0) => polar(curveOut(a) - k, a, h)
    const eu = polar(curveIn, a, -12.066),
      ev = polar(curveIn, b, -12.066)
    poly([polar(curveIn - 0.368, a, -12.075), polar(curveIn - 0.368, b, -12.075), ev, eu], trim)
    poly([eu, ev, polar(curveIn, b, -12.764), polar(curveIn, a, -12.764)], concrete, recess)
    for (const off of [0, 0.2]) {
      poly(
        [
          point(a, faceTop, off),
          point(b, faceTop, off),
          point(b, low - 0.49, off),
          point(a, low - 0.49, off),
        ],
        off ? '#968877' : '#b9afa3',
      )
    }
    poly([point(a, faceTop), point(b, faceTop), point(b, faceTop, 0.2), point(a, faceTop, 0.2)], trim)
    if (j % 6 === 1) beam(point(a, faceTop - 0.016, -0.004), point(a, low - 0.28, -0.004), 0.011, '#968a80')
  }
  for (const [idx, lo] of bayCuts.entries()) {
    const hi = bayCuts[idx + 1]
    if (hi === undefined) break
    const garden = idx % 2 === 0
    // Keep the top and bottom flush with each adjoining run.
    const pt = (f, a, y) => polar(curveIn + (outer(curveOut(a)) - curveIn) * f, a, y)
    for (let i = 0; i < 8; i++) {
      const a = lo + ((hi - lo) * i) / 8,
        b = lo + ((hi - lo) * (i + 1)) / 8
      if (garden) {
        poly([pt(0, a, bedBack), pt(0, b, bedBack), pt(1, b, bedFront), pt(1, a, bedFront)], '#6f5440')
      } else {
        for (let j = 0; j < 4; j++) {
          const f = j * 0.25,
            e = f + 0.25
          const y = -12.389 - j * 0.308
          poly(
            [pt(f, a, y), pt(f, b, y), pt(e, b, y), pt(e, a, y)],
            j === 3 ? '#827361' : '#b5a99d',
            recess,
          )
          if (j > 0)
            poly([pt(f, a, y), pt(f, b, y), pt(f, b, y + 0.312), pt(f, a, y + 0.312)], '#b6a899', recess)
          poly(
            [
              pt(f, a, y + 0.305),
              pt(f, b, y + 0.305),
              pt(f + 0.015, b, y + 0.305),
              pt(f + 0.015, a, y + 0.305),
            ],
            trim,
          )
        }
        for (let k = 0; k < 5; k++) {
          const d = 0.076 + rnd() * 0.049
          shape(
            'bud',
            ...pt(0.776 + rnd() * 0.222, a + (b - a) * rnd(), -13.307),
            d,
            d * 0.57,
            d,
            k % 2 ? '#a29989' : '#756e68',
            rnd() * 5,
          )
        }
      }
    }
  }
  for (const { back, rim, lamp } of bayLightHousings) {
    beam(back, rim, 0.115, '#8c7356', 'cyl')
    beam(rim, lamp, 0.074, '#ffedbe', 'cyl', light)
  }
  for (const a of bayCuts) {
    const x = polar(curveIn, a, -12.011),
      y = polar(curveOut(a) - 0.127, a, faceTop - 0.013)
    beam(x, y, 0.151, trim)
    poly([x, y, polar(curveOut(a) - 0.127, a, low - 0.24), polar(curveIn, a, low - 0.24)], concrete, recess)
  }
}
