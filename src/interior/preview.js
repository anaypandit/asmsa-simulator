import { previewCache, previewLegs } from './trip-steps.js'
import { prepareTrip } from './trips.js'

export { previewCache, previewLegs }

// Follow the very same doors, stair turns and elevator choices used by
// indoorLeg. Between floors yield to the UI. Closing or changing the
// selection can abandon this generator without moving the avatar.
export function* previewTrip(here, player, building, id, prefs, cache = previewCache()) {
  const legs = yield* prepareTrip(here, player, building, id, prefs, cache)
  return yield* previewLegs(here, player, legs, prefs, cache)
}
