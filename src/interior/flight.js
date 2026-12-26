import { clamp } from './model.js'
import { steel } from './furniture.js'

// The frame origin is the outer threshold of the flight and +z leads
// into the room. Generate both surfaces from the same riser schedule.
// A recessed entrance uses negative heights below the main floor.
export function entryFlight(
  f,
  { w, land, travel, height, count, finish = 'stone #a99f8e', enclosed = false },
) {
  const tread = travel / count,
    rise = height / count,
    L = land + travel
  const body = Math.min(0, height) - 0.144,
    metal = 'metal #535652'
  const place = (z, span, h) => {
    f.box(0, (body + h) / 2, z, w, h - body, span, finish)
    f.box(0, h - 0.025, z + span / 2 - 0.023, w, 0.053, 0.066, metal)
    f.box(0, h - 0.003, z + span / 2 - 0.039, w, 0.012, 0.035, 'metal #d4c8a7')
  }
  place(land / 2, land, height)
  for (let i = 0; i < count; i++) place(land + (i + 0.5) * tread, tread + 0.001, height - (i + 1) * rise)
  const q = f.at(0, L / 2)
  f.model.rises.push({
    x: q.x,
    z: q.z,
    w: w + 0.001,
    d: L + 0.001,
    a: q.a,
    recess: height < 0,
    sample: (x, z) => height - clamp(Math.ceil((z + L / 2 - land) / tread), 0, count) * rise,
  })
  for (const side of [-1, 1]) {
    const x = (w / 2 - (enclosed ? 0.176 : 0.081)) * side
    const z0 = land - tread / 2,
      z1 = z0 + travel
    for (let i = 0; i <= count; i++) {
      if (i % 3 === 0 || i === count)
        f.cyl(x, 0.487 + height - i * rise, z0 + i * tread, 0.049, 0.981, metal)
    }
    for (const high of [0.188, 0.327, 0.459, 0.596, 0.73, 0.977]) {
      const h = height + high
      f.rod([x, h, 0.146], [x, h, z0], high > 0.9 ? 0.057 : 0.02, high > 0.9 ? steel : metal)
      f.rod([x, h, z0], [x, high, z1], high > 0.9 ? 0.057 : 0.02, high > 0.9 ? steel : metal)
      f.rod([x, high, z1], [x, high, L + 0.14], high > 0.9 ? 0.057 : 0.02, high > 0.9 ? steel : metal)
    }
    f.cyl(x, height + 0.485, 0.221, 0.042, 0.968, metal)
    q.block(x, 0.052, 0.056, L - 0.047, Math.max(0, height) + 1, 0, Math.min(0, height), 'rail')
  }
}
