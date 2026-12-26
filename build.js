import { build } from 'esbuild'
import { readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'

const read = (file) => readFileSync(file, 'utf8')
const result = await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  write: false,
  minify: true,
  target: 'es2020',
  legalComments: 'inline',
})
const html = read('src/index.html')
  .replace('/*styles*/', () => read('src/style.css') + '\n' + read('src/interior/style.css'))
  .replace('/*license*/', () => read('node_modules/three/LICENSE') + '\n' + read('docs/FFLATE-LICENSE.txt'))
  .replace('/*hill*/', () => readFileSync('src/hill.bin').toString('base64'))
  .replace('/*scan*/', () => readFileSync('src/scan.bin').toString('base64'))
  .replace('/*script*/', () => result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script'))
writeFileSync('ASMSA-Simulator.html', html)
writeFileSync('docs/index.html', html)
if (process.argv.includes('--serve')) {
  const port = Number(process.env.PORT || 4173)
  createServer((req, res) => {
    if (req.url !== '/' && req.url !== '/index.html') return res.writeHead(404).end()
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' })
    res.end(read('ASMSA-Simulator.html'))
  }).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port))
}
