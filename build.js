import { build } from 'esbuild'
import { finishes, interiors, views } from './src/media.js'
import { navigationData } from './tools/navigation.js'
import { pagesAssets } from './tools/pages.js'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'

const read = (file) => readFileSync(file, 'utf8')
const result = await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  globalName: 'ASMSALoader',
  define: { ...navigationData(), STREAM_MEDIA: 'true' },
  write: false,
  minify: true,
  target: 'es2020',
  legalComments: 'inline',
})
const template = read('src/index.html')
  .replace('/*styles*/', () => read('src/style.css') + '\n' + read('src/interior/style.css'))
  .replace('/*license*/', () => read('node_modules/three/LICENSE') + '\n' + read('docs/FFLATE-LICENSE.txt'))
  .replace('/*portrait*/', () => readFileSync('src/start-portrait.webp').toString('base64'))
  .replace('/*landscape*/', () => readFileSync('src/start-landscape.webp').toString('base64'))

const survey = { scan: readFileSync('src/scan.bin'), hill: readFileSync('src/hill.bin') }
function page({ bundle, media }) {
  return template
    .replace('/*hill*/', () => (media.survey ? '' : survey.hill.toString('base64')))
    .replace('/*scan*/', () => (media.survey ? '' : survey.scan.toString('base64')))
    .replace('/*media*/', () => JSON.stringify(media).replace(/<\/script/gi, '<\\/script'))
    .replace('/*script*/', () => bundle.replace(/<\/script/gi, '<\\/script'))
}
const standalone = { bundle: result.outputFiles[0].text, media: { finishes, interiors, views } }
const pages = pagesAssets(standalone.bundle, standalone.media, survey)
mkdirSync('docs/assets', { recursive: true })
for (const [path, bytes] of pages.files) writeFileSync('docs/' + path, bytes)
writeFileSync('ASMSA-Simulator.html', page(standalone))
writeFileSync('docs/index.html', page(pages))
if (process.argv.includes('--serve')) {
  const port = Number(process.env.PORT || 4173)
  const mime = { webp: 'image/webp', bin: 'application/octet-stream', json: 'application/json' }
  createServer((req, res) => {
    const path = req.url.split('?')[0]
    const index = path === '/' || path === '/index.html'
    if (!index && !pages.files.has(path.slice(1))) return res.writeHead(404).end()
    const file = readFileSync(index ? 'docs/index.html' : 'docs' + path)
    const type = index ? 'text/html; charset=utf-8' : mime[path.split('.').pop()]
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' })
    res.end(file)
  }).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port))
}
