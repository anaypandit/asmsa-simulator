import { art, ceramics } from './teach-studios.js'
import { maker, engineering, dspace } from './teach-fabrication.js'
import { geology } from './teach-geology.js'
import { classroom } from './teach-class.js'
import { wetLab, physics } from './teach-labs.js'
import { music, oaklawn, drama } from './teach-stage.js'

export function teaching(f, w, d, H) {
  switch (f.room.kind) {
    case 'music':
      music(f, w, d, H)
      return true
    case 'oaklawn':
      oaklawn(f, w, d, H)
      return true
    case 'biology':
    case 'chemistry':
      wetLab(f, w, d, H)
      return true
    case 'geology':
      geology(f, w, d)
      return true
    case 'physics':
      physics(f, w, d)
      return true
    case 'classroom':
    case 'math':
    case 'language':
    case 'digital':
      classroom(f, w, d, H)
      return true
    case 'maker':
      maker(f, w, d)
      return true
    case 'engineering':
      engineering(f, w, d)
      return true
    case 'dspace':
      dspace(f, w, d)
      return true
    case 'art':
      art(f, w, d)
      return true
    case 'ceramics':
      ceramics(f, w, d)
      return true
    case 'drama':
      drama(f, w, d, H)
      return true
    default:
      return false
  }
}
