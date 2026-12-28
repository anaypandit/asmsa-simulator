import assert from 'node:assert/strict'
import test from 'node:test'
import { directory } from '../src/interior/catalog.js'
import { populate } from '../src/interior/level.js'

// A direct check of the rendered panels catches an obstructed window
// even if the map, floor polygon and walkable area all still agree.
test('Wall prints and classroom boards clear the exterior window openings', () => {
  let checked = 0
  for (const building of directory)
    for (const floor of building.floors) {
      const model = populate(floor)
      const speakers = model.pieces.filter((p) => p.kind === 'soft' && p.mat === '#e4e0d5' && p.h === 0.384)
      for (const piece of [...model.panels, ...speakers]) {
        // Ignore door labels, gathered curtains, small accessories,
        // angled work surfaces and cards standing freely on desks.
        if (
          piece.shell ||
          piece.surface?.startsWith('gather-') ||
          // Include the reduced-size residence hall wayfinding plaques.
          piece.h < 0.122 ||
          piece.w < 0.148 ||
          piece.y < 0.57 ||
          Math.abs(piece.pitch) > 0.38
        )
          continue
        checked++
        for (const win of model.windows) {
          if (win.borrowed || win.room !== piece.room || Math.abs(Math.cos(win.a - piece.a)) < 0.995)
            continue
          const dx = piece.x - win.x,
            dz = piece.z - win.z
          const depth = dx * Math.sin(win.a) + dz * Math.cos(win.a)
          if (depth < -0.02 || depth > 0.266) continue
          const t = dx * Math.cos(win.a) - dz * Math.sin(win.a)
          const overlap = Math.min(win.w / 2, t + piece.w / 2) - Math.max(-win.w / 2, t - piece.w / 2)
          const height =
            Math.min(win.head, piece.y + piece.h / 2) - Math.max(win.base, piece.y - piece.h / 2)
          assert.ok(
            overlap < 0.034 || height < 0.069 || overlap * height < 0.011,
            [building.id, piece.room, piece.key, win.x, win.z].join(' '),
          )
        }
      }
    }
  assert.ok(checked > 3500)
})
