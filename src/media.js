// The capture tools import the same data directly. In the browser
// the offline file has every image inline, while Pages can reuse a
// texture across visits and only request a room's finishes on entry.
import * as surfaces from './interior/finish-data.js'
import { previews as buildings } from './interior/previews-data.js'
import { previews as scenes } from './preview-data.js'

/* global STREAM_MEDIA */
export const finishes = typeof STREAM_MEDIA === 'undefined' ? surfaces : {}
export const interiors = typeof STREAM_MEDIA === 'undefined' ? buildings : {}
export const views = typeof STREAM_MEDIA === 'undefined' ? scenes : {}

// The atlas generators export raw RIFF data. Other sources already
// have an image URL or a key in the hosted preview collection.
export function webp(source = '') {
  return source.startsWith('UklG') ? 'data:image/webp;base64,' + source : source
}

export let survey
let previews, request
export function installMedia(data) {
  survey = data.survey
  previews = data.previews
  Object.assign(finishes, data.finishes)
  Object.assign(interiors, data.interiors)
  Object.assign(views, data.views)
}

// The directory, gallery and photography studio share one WebP index.
// Keep every button usable by number or name during the transfer.
async function album(reload = false) {
  const response = await fetch(previews, { cache: reload ? 'reload' : 'default' })
  if (!response.ok) throw Error('Preview collection unavailable')
  return response.json()
}
export function previewImage(img, source) {
  if (!source) return
  if (!source.startsWith('@')) {
    img.src = webp(source)
    return
  }
  request ??= album()
    .catch(async () => {
      if (globalThis.navigator?.onLine === false)
        await new Promise((resolve) => addEventListener('online', resolve, { once: true }))
      return album(true)
    })
    .catch(() => {
      request = null
      return {}
    })
  request.then((index) => {
    const url = webp(index[source] || '')
    if (url.startsWith('data:image/webp;base64,')) img.src = url
  })
}
