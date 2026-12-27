// Browser builds can construct the terrain and exterior while the rest
// of the file arrives. The capture tools import the same data directly.
import * as surfaces from './interior/finish-data.js'
import { previews as buildings } from './interior/previews-data.js'
import { previews as scenes } from './preview-data.js'

/* global STREAM_MEDIA */
export const finishes = typeof STREAM_MEDIA === 'undefined' ? surfaces : {}
export const interiors = typeof STREAM_MEDIA === 'undefined' ? buildings : {}
export const views = typeof STREAM_MEDIA === 'undefined' ? scenes : {}

export function installMedia(data) {
  Object.assign(finishes, data.finishes)
  Object.assign(interiors, data.interiors)
  Object.assign(views, data.views)
}
