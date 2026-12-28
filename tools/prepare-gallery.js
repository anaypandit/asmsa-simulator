// Refresh the README images from the built standalone simulator.
import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

const url = pathToFileURL('ASMSA-Simulator.html').href
const browser = await chromium.launch({ channel: 'chrome' })
const errors = []
const page = await browser.newPage({ viewport: { width: 1440, height: 864 } })
page.setDefaultTimeout(12000)
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 400))
})
page.on('request', (r) => {
  if (!/^(file|blob|data):/.test(r.url())) errors.push(r.url())
})
await page.clock.setFixedTime(new Date('2026-12-23T20:35:00Z'))
const frames = [
  ['courtyard', '', '#play'],
  ['map', '#map/cic'],
  ['aerial', '#aerial'],
  ['scan', '#scan'],
  ['ruler', '#measure/f37e00a1/332803-237457ft'],
  ['viewpoints', '#view/courtyard'],
  ['library', '#inside/student-center/reading'],
  ['auditorium', '#inside/auditorium/nave'],
  ['twin', '#view/twin', '#photoWalk'],
  ['strings', '#view/strings', '#photoWalk'],
  ['physics', '#view/physics', '#photoWalk'],
  ['painting', '#view/painting', '#photoWalk'],
  ['single', '#view/suite', '#photoWalk'],
  ['cic', '#visit/cic', '#light'],
]
try {
  for (const [name, hash, click] of frames) {
    await page.goto(url + hash)
    await page.locator('#splash').waitFor({ state: 'hidden' })
    if (click) await page.click(click)
    if (hash.startsWith('#inside') || click === '#photoWalk') await page.waitForSelector('body.indoors')
    await page.mouse.move(1, 850)
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(name === 'cic' ? 3100 : 1900)
    assert.deepEqual(errors, [])
    assert.equal(await page.isVisible('#world'), true)
    console.log(name, await page.getAttribute('body', 'data-mode'), await page.textContent('#area'))
    await page.screenshot({ path: 'docs/' + name + '.jpg', quality: 92 })
  }
} finally {
  await browser.close()
}
