// Exercise delayed and interrupted requests through an actual Pages subpath.
// The server exposes only the static build on this machine's loopback address.
import { chromium, webkit, firefox } from 'playwright-core'
import assert from 'node:assert/strict'
import { extname, join } from 'node:path'
import { readFileSync, existsSync } from 'node:fs'
import { createServer } from 'node:http'
import { measurementLink, sampleSpan } from '../src/links.js'
const engine = process.argv[2] ?? 'chrome'
assert.ok(['chrome', 'firefox', 'webkit'].includes(engine), 'Expected chrome, firefox or webkit')
const mobile = process.argv.includes('--phone'),
  noGL = process.argv.includes('--flat')
assert.ok(!noGL || engine === 'chrome', 'Use Chrome for the no-WebGL check')
const pending = [],
  requests = []
let failSurvey = 0,
  failPreviews = 1,
  delaySurvey = false,
  holdChips = !noGL
const server = createServer((req, res) => {
  const path = req.url.split('?')[0].slice('/asmsa-simulator/'.length)
  if (
    !req.url.startsWith('/asmsa-simulator/') ||
    !/^((assets\/[a-zA-Z0-9_-]+\.(webp|json|bin))|index\.html)$/.test(path)
  )
    return res.writeHead(404).end()
  requests.push(path)
  const filename = join('docs', path)
  if (!existsSync(filename)) return res.writeHead(404).end()
  const data = readFileSync(filename)
  const send = () => {
    if (res.destroyed) return
    const headers = {
      'Cache-Control': 'no-store',
      'Content-Type': {
        '.bin': 'application/octet-stream',
        '.html': 'text/html;charset=utf-8',
        '.json': 'application/json',
        '.webp': 'image/webp',
      }[extname(filename)],
    }
    if ((failSurvey && path.endsWith('/hill.bin')) || (failPreviews && path.endsWith('/previews.json'))) {
      if (path.endsWith('.bin')) failSurvey--
      if (path.endsWith('.json')) failPreviews--
      return res.writeHead(503, headers).end()
    }
    res.writeHead(200, headers).end(data)
  }
  if ((delaySurvey && path.endsWith('.bin')) || (holdChips && path === 'assets/woodChips.webp'))
    pending.push(send)
  else send()
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const base = 'http://127.0.0.1:' + server.address().port + '/asmsa-simulator/'
const url = base + 'index.html'
function flush() {
  delaySurvey = false
  while (pending.length) pending.shift()()
}
let b
try {
  b =
    engine === 'chrome'
      ? await chromium.launch({ channel: 'chrome', args: noGL ? ['--disable-webgl'] : [] })
      : await (engine === 'webkit' ? webkit : firefox).launch()
  const page = await b.newPage({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 800 },
    hasTouch: mobile,
  })
  page.setDefaultTimeout(24000)
  const errors = []
  page.on('console', (m) => {
    if (/THREE.WebGLProgram: Shader Error|INVALID_OPERATION|too many texture image units/i.test(m.text()))
      errors.push(m.text().slice(0, 210))
  })
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 210)))
  page.on('request', (r) => {
    if (!/^(file|blob|data):/.test(r.url()) && !r.url().startsWith(base)) errors.push(r.url().slice(0, 100))
  })
  const click = (sel) => (mobile ? page.tap(sel) : page.click(sel))
  const visible = (sel) => page.waitForSelector(sel)
  const jump = async (hash) => {
    await page.goto(url + hash, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('#splash[hidden]', { state: 'attached' })
  }
  const allThumbs = () =>
    page.waitForFunction(() => {
      const a = Array.from(document.querySelectorAll('#contactSheet img'))
      return a.length > 0 && a.every((e) => e.complete && e.naturalWidth > 0)
    })
  try {
    await jump('')
    assert.equal(await page.isVisible('#flat'), noGL)
    assert(!requests.some((p) => /\.bin|\.json/.test(p)), 'survey and thumbnails deferred')
    console.log('Start', requests.length)
    if (holdChips) {
      // This optional sample must not delay first movement or the directory.
      await visible('#openInside')
      assert.ok(requests.includes('assets/woodChips.webp') && pending.length === 1)
    }
    await click('#openInside')
    await visible('#directory')
    if (holdChips) {
      holdChips = false
      flush()
      console.log('Opened the directory while the planting texture was pending')
    }
    await page.waitForFunction(() => document.querySelector('#directory img')?.naturalWidth > 0)
    await click('#interiors .close')
    await click('#photoViews')
    await visible('#photoFrame')
    await allThumbs()
    await click('#photoInside')
    await allThumbs()
    await click('#photoHistory')
    await allThumbs()
    await click('#photoDesign')
    await allThumbs()
    assert.equal(requests.filter((p) => p.endsWith('.json')).length, 2)
    console.log('All previews')
    if (!noGL) {
      await jump('#inside/cic/fabrication')
      await visible('#floorBtn')
      await jump('#aerial')
      await visible('#compare')
      delaySurvey = true
      await click('#compare')
      await visible('#surveyWait')
      await click('#measure')
      await visible('#surveyWait')
      await click('#surveyCancel')
      assert(await page.isHidden('#surveyWait'))
      await click('#compare')
      await visible('#surveyWait')
      await click('#leaveAir')
      assert(await page.isHidden('#surveyWait'))
      flush()
      await jump('#aerial/cic')
      await page.waitForLoadState('networkidle')
      assert(await page.isHidden('#scanKey'))
      assert(await page.isHidden('#rulerCard'))
      requests.length = 0
      await click('#measure')
      await visible('#rulerCard')
      await click('#rulerExample')
      await visible('#rulerCopy')
      assert.match(await page.textContent('#rulerDetail'), /Rise 70\.5 ft/)
      await click('#rulerDone')
      await click('#compare')
      await visible('#scanKey')
      assert.equal(requests.filter((r) => r.endsWith('.bin')).length, 2)
      console.log('Cancel, retrigger and reuse survey')
    }
    failSurvey = 1
    requests.length = 0
    await page.goto(url + '?new=1' + new URL(measurementLink(sampleSpan)).hash)
    await visible('#surveyRetry')
    await click('#surveyRetry')
    if (noGL) {
      await visible('#rangeText')
      assert.match(await page.textContent('#rangeText'), /70\.5 ft/)
    } else {
      await visible('#rulerCopy')
      assert.match(await page.textContent('#rulerDetail'), /Rise 70\.5 ft/)
    }
    console.log('Retry and direct measurement')
    if (!noGL) {
      requests.length = 0
      await page.goto(url + '?new=2#scan/greenhouse')
      await visible('#scanKey')
      assert.equal(await page.getAttribute('#divider', 'aria-valuenow'), '50')
      assert.match(await page.textContent('#airTitle'), /Greenhouse/i)
      await page.goto(
        url + '?new=2' + new URL(measurementLink({ indices: [843246, 845030], feet: false })).hash,
      )
      await visible('#rulerCopy')
      assert.match(await page.textContent('#rulerValue'), /11\.1 m/)
      assert.equal(requests.filter((r) => r.endsWith('.bin')).length, 2)
      await page.goto(url + '?new=3#orbit/campus/0~1000~5000~45000~600000~120000~Day~labels~19')
      await visible('#scanKey')
      assert.equal(await page.getAttribute('#divider', 'aria-valuenow'), '19')
      console.log('Deep scan, ruler and orbit')
    }
    assert.deepEqual(errors, [])
    console.log('PASS', engine, { noGL, mobile })
  } catch (e) {
    console.log('errors', errors, requests)
    throw e
  }
} finally {
  flush()
  await b?.close()
  server.close()
}
