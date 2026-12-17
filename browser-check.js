// Runs against the actual offline build. No dev server or external assets.
import { chromium, firefox, webkit } from 'playwright-core'
import assert from 'node:assert/strict'
import { sites } from './src/campus.js'

const url = new URL('ASMSA-Simulator.html', import.meta.url).href
const errors = []
const engine = process.argv[2] ?? 'chrome'
assert.ok(['chrome', 'firefox', 'webkit'].includes(engine), 'Expected chrome, firefox or webkit')
console.log('Checking ' + engine)
async function launch(flat = false) {
  if (!flat && engine === 'firefox') return firefox.launch()
  if (!flat && engine === 'webkit') return webkit.launch()
  return chromium.launch({ channel: 'chrome', args: flat ? ['--disable-webgl'] : [] })
}
async function load(browser, phone = false) {
  const page = await browser.newPage({
    viewport: phone ? { width: 390, height: 844 } : { width: 1280, height: 800 },
    hasTouch: phone,
  })
  page.setDefaultTimeout(14000)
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
  // macOS WebKit uses Option–Tab for all controls under default keyboard navigation.
  await page.keyboard.press(engine === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab')
  assert.equal(await page.evaluate(() => document.activeElement.id), 'play')
  await page.keyboard.press('Enter')
  assert.ok(await page.isVisible('#mini'))
  await page.keyboard.press('Escape')
  await page.check('#reduce')
  assert.ok(await page.isDisabled('#walkers'))
  await page.uncheck('#reduce')
  await page.uncheck('#walkers')
  await page.check('#walkers')
  await page.click('#menu')
  for (let i = 0; i < 4; i++) await page.click('#next')
  await page.click('#custom')
  await page.locator('.swatch').nth(1).click()
  await page.check('#cap')
  await page.click('#rotate')
  await page.click('#done')
  await page.click('#openMap')
  await page.click('#startTour')
  await page.waitForSelector('#visit')
  assert.equal(await page.textContent('#visitName'), sites[0].name)
  await page.click('#continueTour')
  assert.ok((await page.textContent('#guidance')).includes('Selig Hall'))
  await page.click('#stop')
  await page.keyboard.press('r')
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
  if (engine === 'chrome') {
    const device = await mobile.context().newCDPSession(mobile)
    const gesture = (type, touchPoints) => device.send('Input.dispatchTouchEvent', { type, touchPoints })
    const position = () => mobile.locator('#radar').evaluate((c) => c.toDataURL())
    await mobile.waitForTimeout(120)
    const initial = await position()
    const pad = await mobile.locator('#stick').boundingBox()
    const x = pad.x + pad.width / 2,
      y = pad.y + pad.height / 2
    await gesture('touchStart', [{ x, y, id: 1 }])
    await gesture('touchMove', [{ x, y: y - 42, id: 1 }])
    await mobile.waitForTimeout(430)
    await gesture('touchEnd', [])
    assert.notEqual((await position()) === initial, true, 'Dragging the joystick moves the player')
    await mobile.tap('#settings')
    await mobile.check('#overhead')
    await mobile.locator('#preferences .close').tap()
    const overhead = () => mobile.locator('#flat').evaluate((c) => c.toDataURL())
    await mobile.waitForTimeout(280)
    const before = await overhead()
    await gesture('touchStart', [
      { x: 140, y: 390, id: 1 },
      { x: 230, y: 390, id: 2 },
    ])
    await gesture('touchMove', [
      { x: 95, y: 390, id: 1 },
      { x: 275, y: 390, id: 2 },
    ])
    await gesture('touchEnd', [])
    await mobile.waitForTimeout(160)
    assert.notEqual(before === (await overhead()), true, 'Pinch to zoom')
    await mobile.tap('#settings')
    await mobile.uncheck('#overhead')
    await mobile.locator('#preferences .close').tap()
    await device.detach()
  }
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
if (engine === 'chrome') {
  const fallback = await launch(true)
  try {
    const page = await load(fallback)
    assert.ok(await page.isVisible('#flat'))
    await page.click('#play')
    await page.keyboard.press('m')
    await page.click('#startTour')
    await page.waitForSelector('#visit')
    await page.click('#endTour')
    assert.ok(await page.isHidden('#visit'))
    await page.keyboard.press('m')
    await page.locator('#locations button').nth(3).click()
    await page.click('#teleport')
    assert.ok((await page.textContent('#notice')).includes('Auditorium'))
    console.log('No-WebGL fallback passed')
  } finally {
    await fallback.close()
  }
}
assert.deepEqual(errors, [])
