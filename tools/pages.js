// Generate the hosted references from the exact bytes used by the
// standalone simulator. Relative paths also work under a Pages subpath.
import { createHash } from 'node:crypto'
import { oakBark, pineStone, woodChips } from '../src/pavement-data.js'
import { reflections } from '../src/reflections-data.js'
import { counterData, labData } from '../src/interior/counter-data.js'

export function pagesAssets(bundle, { finishes, interiors, views }, scan) {
  const files = new Map()
  function emit(name, bytes) {
    const file = 'assets/' + name
    if (files.has(file)) throw Error('Duplicate asset ' + file)
    const version = createHash('sha256').update(bytes).digest('hex').slice(0, 16)
    files.set(file, bytes)
    return './' + file + '?v=' + version
  }
  function image(key, source) {
    const bytes = Buffer.from(source.replace(/^data:image\/webp;base64,/, ''), 'base64')
    if (bytes.toString('ascii', 8, 12) !== 'WEBP') throw Error('Invalid WebP ' + key)
    return emit(key + '.webp', bytes)
  }
  // Keep the six maps shared by the paths, lawns and stairs in the
  // first frame. Give the other large textures their own cache entries.
  for (const [key, source] of Object.entries({
    oakBark,
    pineStone,
    woodChips,
    reflections,
    counterData,
    labData,
  })) {
    if (!source || !bundle.includes(source)) throw Error('Expected embedded texture ' + key)
    const url = image(key, source)
    bundle = bundle.replaceAll(source, () => url)
  }
  const index = {}
  function thumbnails(group, data) {
    return Object.fromEntries(
      Object.entries(data).map(([name, source]) => {
        const key = '@' + group + '/' + name
        index[key] = source
        return [name, key]
      }),
    )
  }
  const media = {
    finishes: Object.fromEntries(Object.entries(finishes).map(([key, value]) => [key, image(key, value)])),
    interiors: thumbnails('rooms', interiors),
    views: thumbnails('frames', views),
    previews: emit('previews.json', Buffer.from(JSON.stringify(index))),
    survey: Object.entries(scan).map(([name, bytes]) => ({
      url: emit(name + '.bin', bytes),
      size: bytes.length,
      sha256: createHash('sha256').update(bytes).digest('base64'),
    })),
  }
  return { files, bundle, media }
}
