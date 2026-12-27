// Use the simulator's exact source algorithms. Computing them here saves
// each visitor a campus-wide slope survey and route cost calculation.
import { deflateSync } from 'node:zlib'
import { steep, connected } from '../src/campus.js'
import { routeCosts } from '../src/route.js'

const pack = (bytes) => JSON.stringify(deflateSync(bytes, { level: 9 }).toString('base64'))
export function navigationData() {
  return {
    CAMPUS_SLOPES: pack(steep),
    CAMPUS_REACH: pack(connected),
    CAMPUS_COST: pack(routeCosts()),
  }
}
