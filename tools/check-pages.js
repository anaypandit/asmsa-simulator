// Run after build.js. Restore the original script, image strings and
// survey from the Pages files and compare the whole offline document.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'

const live = process.argv.includes('--live')
const root = 'https://anaypandit.github.io/asmsa-simulator/'
const digest = (bytes, encoding = 'hex') => createHash('sha256').update(bytes).digest(encoding)
async function read(path) {
  const bytes = readFileSync(new URL('../docs/' + path.split('?')[0], import.meta.url))
  if (live) {
    const response = await fetch(new URL(path === 'index.html' ? '' : path, root))
    assert.ok(response.ok, path + ' returned ' + response.status)
    assert.equal(digest(Buffer.from(await response.arrayBuffer())), digest(bytes), path)
  }
  return bytes
}

const offline = readFileSync(new URL('../ASMSA-Simulator.html', import.meta.url), 'utf8')
const page = (await read('index.html')).toString('utf8')
const pattern = /\.\/assets\/[\w-]+\.(?:webp|json|bin)\?v=[\da-f]{16}/g
const urls = new Set(page.match(pattern))
const files = new Map()
await Promise.all(
  [...urls].map(async (path) => {
    const bytes = await read(path)
    assert.equal(digest(bytes).slice(0, 16), path.split('?v=')[1], path)
    files.set(path, bytes)
  }),
)
function asset(path) {
  assert.ok(files.has(path), 'Missing asset ' + path)
  return files.get(path)
}
const encoded = page.match(/<script>ASMSALoader\.launch\((.+)\);ASMSALoader=undefined<\/script>/)[1]
const { finishes, interiors, views, previews, survey } = JSON.parse(encoded)
const thumbnails = JSON.parse(asset(previews).toString('utf8'))
const webp = 'data:image/webp;base64,'
for (const [name, path] of Object.entries(finishes)) finishes[name] = webp + asset(path).toString('base64')
for (const group of [interiors, views]) {
  for (const [name, key] of Object.entries(group)) {
    assert.ok(thumbnails[key], name)
    group[name] = thumbnails[key]
  }
}
let restored = page
  .replace(encoded, () => JSON.stringify({ finishes, interiors, views }))
  .replace(pattern, (path) => {
    const isSurface =
      path.startsWith('./assets/oakBark.') ||
      path.startsWith('./assets/pineStone.') ||
      path.startsWith('./assets/woodChips.')
    return (isSurface ? webp : '') + asset(path).toString('base64')
  })
for (const { url, size, sha256 } of survey) {
  const bytes = asset(url)
  assert.equal(size, bytes.length, url)
  assert.equal(sha256, digest(bytes, 'base64'), url)
  const key = url.includes('/scan.') ? 'scan' : 'hill'
  const tag = 'id="' + key + 'Bytes">'
  restored = restored.replace(tag, () => tag + bytes.toString('base64'))
}
assert.equal(digest(restored), digest(offline), 'Hosted and standalone content differ')
const start = (html) =>
  gzipSync(html.slice(0, html.indexOf('<script type="application/octet-stream"'))).length
const webBytes = start(page),
  offlineBytes = start(offline)
assert.ok(webBytes < offlineBytes, 'The hosted build should have a smaller initial transfer')
console.log(
  live ? 'Live Pages' : 'Local Pages',
  files.size,
  'assets verified against standalone',
  digest(offline),
)
console.log('Gzipped bytes through launch', webBytes, 'hosted and', offlineBytes, 'standalone')
