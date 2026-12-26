// The Morris rehearsal room looks over a rising annex roof. The three
// upright windows appear in the ensemble photograph. The upper plan
// and two strips of laser returns over the rear elevation guide the
// clerestories. All glass edges and rail heights are approximations.
export const studioSlots = [
  { z: 8.1, sill: 199.57 },
  { z: 11.94, sill: 199.82 },
  { z: 15.69, sill: 200.08 },
].map(({ z, sill }) => ({ z, sill, w: 0.94, rail: 201.01, head: 201.67 }))

export const studioClerestories = [
  { x: -11.99, w: 2.06, shadeStart: -13.06, shadeEnd: -10.89 },
  { x: -6.88, w: 2.06, shadeStart: -8.26, shadeEnd: -5.74 },
].map((light) => ({ ...light, sill: 201.31, head: 202.04, shadeHeight: 202.25 }))
