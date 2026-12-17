import { neighbors } from './neighbors.js'
import { legacy } from './legacy.js'
import { academic, creativity } from './academic.js'
import { selig } from './selig.js'
import { administration } from './administration.js'
import { residences } from './residences.js'
import { roofs } from './construction.js'
import { stairways } from './stairs.js'

export function architecture(art) {
  residences(art)
  const updateClock = administration(art)
  selig(art)
  academic(art)
  creativity(art)
  legacy({ ...art, glass: art.darkGlass })
  roofs(art)
  stairways(art)
  neighbors(art)
  return updateClock
}
