import { half } from './model.js'
import { sofa, table, lineLight, book, planter, print } from './furniture.js'

function lobby(f, w, d, H) {
  const dark = 'oak #613d2a'
  const x = w / 2 - 1.882
  for (const sign of [-1, 1]) {
    const g = f.at(sign * x, 0)
    lineLight(g.at(0, 0.015, half), 3.768, H, 0.25)
    // Leave a continuous passage beside each sofa. A gap just under
    // the walking width left a tiny isolated pocket by the end table.
    sofa(g.at(sign * 0.151, -1.832), 1.932, 'fabric #54666b')
    const t = g.at(sign * 0.151, -0.714)
    table(t, 1.607, 0.542, 0.415, dark)
    book(t.at(0.393, 0.052, 0.12, 0.418), 0.194, '#ab7535')
    planter(g.at(-sign * 1.342, -1.805), 1.551)
    print(g.at(sign * 0.151, -2.466, 0, 1.841), 1.642, 0.819, sign + 7)
  }
  const center = f.at(0, 1.733)
  lineLight(center, 5.017, H, 0.116)
  center.label(0, 1.931, -0.918, 3.388, 0.363, 'S E L I G    A U D I T O R I U M', '#584a39', '#eee2c8')
  center.label(0, 1.526, -0.917, 1.347, 0.205, '‹    Seating    ›', '#655842', '#fff6da')
  f.target(-4.12, 1.671, half, 0.102)
}
export function community(f, w, d, H) {
  switch (f.room.kind) {
    case 'chapelLobby':
      lobby(f, w, d, H)
      break
    case 'stage':
      f.target(1.05, 0.017, Math.PI - 0.106, 0.113)
      break
    default:
      return false
  }
  return true
}
