import { gridNorth } from './elevation.js'

const latitude = (34.51911 * Math.PI) / 180,
  longitude = -93.05814
const central = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Chicago',
  hourCycle: 'h23',
  hour: '2-digit',
  minute: '2-digit',
})

export function localTime(instant) {
  const [hour, minute] = central.format(instant).split(':').map(Number)
  return {
    hour,
    minute,
    label: (hour % 12 || 12) + ':' + String(minute).padStart(2, '0') + (hour < 12 ? ' AM' : ' PM'),
  }
}

// Approximate solar position at the courtyard. NOAA's fractional-year
// equations use UTC here, so the device time zone does not enter the angle.
export function solarPosition(instant) {
  const { cos, sin, PI } = Math
  const year = instant.getUTCFullYear()
  const start = Date.UTC(year, 0, 1)
  const y = (2 * PI * (instant.getTime() - start - 43200000)) / (Date.UTC(year + 1, 0, 1) - start)
  const equation =
    229.18 *
    (0.000075 + 0.001868 * cos(y) - 0.032077 * sin(y) - 0.014615 * cos(2 * y) - 0.040849 * sin(2 * y))
  const delta =
    0.006918 -
    0.399912 * cos(y) +
    0.070257 * sin(y) -
    0.006758 * cos(2 * y) +
    0.000907 * sin(2 * y) -
    0.002697 * cos(3 * y) +
    0.00148 * sin(3 * y)
  const mins = instant.getUTCHours() * 60 + instant.getUTCMinutes() + equation + 4 * longitude
  const ha = ((mins / 4 - 180) * PI) / 180
  const east = -cos(delta) * sin(ha)
  const north = cos(latitude) * sin(delta) - sin(latitude) * cos(delta) * cos(ha)
  const up = sin(latitude) * sin(delta) + cos(latitude) * cos(delta) * cos(ha)
  const [nx, nz] = gridNorth
  const dir = [nx * north - nz * east, up, nz * north + nx * east]
  const elevation = (Math.asin(up) * 180) / PI
  return { dir, elevation }
}
