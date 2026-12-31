// Harris Architecture, sheet A001. Moving clockwise around a room,
// replace its outside square corner with the two short jamb returns
// and diagonal face of the post. Coordinates here locate the wall
// axes, 103 mm behind the visible face of the finish. The southeast
// post has a wider lining. The north notch has a deeper west return.
const end = [
  [1.222, 0],
  [1.222, 0.201],
  [0.872, 0.201],
  [0.201, 0.876],
  [0.201, 1.222],
  [0, 1.222],
]
const southEast = [
  [1.102, 0],
  [1.102, 0.725],
  [0.72, 1.108],
  [0, 1.108],
]
const notch = [
  [1.36, 0],
  [1.36, 0.203],
  [1.223, 0.203],
  [0.678, 0.759],
  [0.678, 1.563],
  [0, 1.563],
]
const northWest = [
  [1.22, 0],
  [1.22, 0.119],
  [0.872, 0.119],
  [0.201, 0.793],
  [0.201, 1.098],
  [0, 1.098],
]
const sites = [
  [-22.59, -7.25, 1, 1, northWest],
  [-22.59, 12.55, 1, -1, end],
  [1.15, -12.22, 1, 1, notch],
  [24.88, -12.22, -1, 1, end],
  [24.88, 7.67, -1, -1, southEast],
]

export function cornerPosts(floor) {
  for (const room of floor.rooms) {
    const pts = room.points
    const joints = []
    room.points = pts.flatMap(([x, z], i) => {
      const site = sites.find(([u, v]) => u === x && v === z)
      if (!site) return [[x, z]]
      const [, , sx, sz, profile] = site
      const wall = profile.map(([u, v]) => [x + u * sx, z + v * sz])
      joints.push(...wall)
      const prev = pts[(i + pts.length - 1) % pts.length]
      return prev[1] === z ? wall : wall.reverse()
    })
    if (!joints.length) continue
    const outline = room.points
    // Negative turns have a visible outside corner on the room side.
    // At each return, carry both finishes to the bisector. Mark only
    // the post joints, leaving wall cuts at doors and glass unchanged.
    for (const p of joints) {
      const i = outline.indexOf(p)
      const [x, z] = p
      const [a, b] = outline[(i - 1 + outline.length) % outline.length]
      const [c, d] = outline[(i + 1) % outline.length]
      const u = Math.atan2(z - b, x - a),
        v = Math.atan2(d - z, c - x)
      const run = Math.max(0, Math.tan((u - v) * 0.5))
      if (run > 0.001) (room.miters ??= []).push({ x, z, run })
    }
  }
}
