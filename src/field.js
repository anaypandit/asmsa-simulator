import { hillSurface as ground } from './elevation.js'

// Approximate 2025 topsoil and seed area, ASMSA 2033 Facilities Plan p. 17.
// Its labeled area sets the scale. Registration is described in SOURCES.md.
// This shape does not describe final grading, a fence or a sports boundary.
export const seeding = [
  [-392.36, -16.42],
  [-387.11, -20.82],
  [-372.52, -27.57],
  [-360.8, -32.07],
  [-342.34, -35.23],
  [-313.96, -47.59],
  [-306.88, -48.55],
  [-296.32, -42.36],
  [-282.89, -28.17],
  [-278.92, -18.1],
  [-262.46, -5.17],
  [-265.17, -4.95],
  [-265.61, -3.13],
  [-265.03, 0.27],
  [-253.91, 14.11],
  [-251.08, 20.38],
  [-250.04, 27.95],
  [-252.79, 36.67],
  [-256.77, 44.1],
  [-265.85, 50.9],
  [-272.86, 52.35],
  [-282.26, 49.96],
  [-300.66, 57.86],
  [-309.15, 60.81],
  [-317.17, 60.69],
  [-328.21, 64.83],
  [-342.91, 65.09],
  [-352.45, 60.48],
  [-370.37, 37.55],
  [-376.52, 29.36],
  [-380.85, 21.6],
  [-376.01, 17.77],
  [-382.24, 9.09],
  [-387.05, 11.66],
  [-387.26, 1.7],
  [-391.75, -7.03],
]

// Drape short segments over the pre-construction hillside. A straight line
// between distant samples would run through the bank on the Pine side.
export const fieldOutline = seeding.flatMap(([a, b], i) => {
  const [u, v] = seeding[(i + 1) % seeding.length]
  const count = Math.ceil(Math.hypot(u - a, v - b) / 1.9)
  return Array.from({ length: count }, (_, j) => {
    const x = a + ((u - a) * j) / count
    const z = b + ((v - b) * j) / count
    return { x, z, y: ground(x, z) + 0.16 }
  })
})
