// Runs against the actual offline build. No dev server or external assets.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { sites } from './src/campus.js'

const url = new URL('ASMSA-Simulator.html', import.meta.url).href
const errors = []
async function launch(flat = false) {
  return chromium.launch({ channel: 'chrome', args: flat ? ['--disable-webgl'] : [] })
}
async function load(browser, phone = false) {
  const page = await browser.newPage({
    viewport: phone ? { width: 390, height: 844 } : { width: 1280, height: 800 },
    hasTouch: phone,
  })
  page.setDefaultTimeout(8000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error' && !m.text().includes('creating WebGL context')) errors.push(m.text())
  })
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push('Unexpected request ' + r.url())
  })
  await page.goto(url)
  await page.locator('#splash').waitFor({ state: 'hidden' })
  return page
}
const browser = await launch()
try {
  const page = await load(browser)
  assert.ok(await page.isVisible('#world'), 'Expected WebGL2')
  for (let i = 0; i < 4; i++) await page.click('#next')
  await page.click('#custom')
  await page.locator('.swatch').nth(1).click()
  await page.check('#cap')
  await page.click('#rotate')
  await page.click('#done')
  await page.click('#play')
  const radar = () => page.locator('#radar').evaluate((c) => c.toDataURL())
  const before = await radar()
  await page.keyboard.down('Shift')
  await page.keyboard.down('w')
  await page.keyboard.press('Space')
  await page.waitForTimeout(700)
  await page.keyboard.up('w')
  await page.keyboard.up('Shift')
  assert.notEqual(before === (await radar()), true, 'Movement should change minimap')
  await page.mouse.move(510, 460)
  await page.mouse.down()
  await page.mouse.move(735, 428, { steps: 5 })
  await page.mouse.up()
  await page.mouse.wheel(0, -100)
  await page.keyboard.press('r')
  for (const site of sites) {
    await page.keyboard.press('m')
    await page.locator('#locations button').nth(site.id).click()
    assert.ok((await page.textContent('#detail')).includes(site.name))
    await page.click('#teleport')
    assert.ok((await page.textContent('#notice')).includes(site.name))
  }
  await page.keyboard.press('r')
  await page.click('#mini')
  await page.locator('#pins button').nth(5).click()
  await page.click('#path')
  await page.waitForSelector('#direction')
  assert.ok((await page.textContent('#guidance')).includes('Creativity'))
  await page.click('#follow')
  assert.equal(await page.textContent('#follow'), 'Pause walk')
  await page.keyboard.down('a')
  await page.waitForFunction(() => document.querySelector('#follow').textContent === 'Auto-walk')
  await page.keyboard.up('a')
  await page.click('#stop')
  await page.keyboard.press('r')
  await page.keyboard.press('m')
  await page.locator('#locations button').first().click()
  await page.click('#path')
  await page.click('#follow')
  await page.waitForSelector('#trip', { state: 'hidden' })
  assert.match(await page.textContent('#notice'), /Arrived/)
  await page.keyboard.press('m')
  const box = await page.locator('#atlas').boundingBox()
  await page.mouse.click(box.x + box.width * 0.66, box.y + box.height * 0.83)
  assert.ok((await page.textContent('#detail')).includes('Dropped pin'))
  await page.click('#teleport')
  await page.click('#light')
  await page.click('#light')
  assert.equal(await page.textContent('#light'), 'Night')
  await page.keyboard.press('Escape')
  await page.check('#overhead')
  await page.locator('#preferences .close').click()
  assert.ok(await page.isVisible('#flat'))
  await page.close()
  console.log('Desktop, presets, pin, route, lighting and overhead passed')
  const mobile = await load(browser, true)
  await mobile.tap('#play')
  await mobile.tap('#run')
  assert.equal(await mobile.getAttribute('#run', 'aria-pressed'), 'true')
  await mobile.tap('#jump')
  await mobile.tap('#mapBtn')
  await mobile.locator('#locations button').nth(2).tap()
  await mobile.tap('#path')
  await mobile.waitForSelector('#direction')
  await mobile.setViewportSize({ width: 844, height: 390 })
  await mobile.tap('#stop')
  await mobile.tap('#settings')
  await mobile.tap('#menu')
  assert.ok(await mobile.isVisible('#play'))
  console.log('Touch and orientation change passed')
} finally {
  await browser.close()
}
const fallback = await launch(true)
try {
  const page = await load(fallback)
  assert.ok(await page.isVisible('#flat'))
  await page.click('#play')
  await page.keyboard.press('m')
  await page.locator('#locations button').nth(3).click()
  await page.click('#teleport')
  assert.ok((await page.textContent('#notice')).includes('Auditorium'))
  console.log('No-WebGL fallback passed')
} finally {
  await fallback.close()
}
assert.deepEqual(errors, [])
