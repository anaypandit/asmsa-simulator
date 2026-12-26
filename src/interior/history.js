import { finish } from './plan.js'
import { plans } from './history-plan.js'
import { decorate } from './history-common.js'

export const history = plans().map((building) =>
  finish({ ...building, group: 'history', main: building.entry }),
)
export function historical(f, w, d, H) {
  if (!f.room?.kind?.startsWith('hist-')) return false
  return decorate(f, w, d, H)
}
