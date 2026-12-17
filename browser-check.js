// Runs against the actual offline build. No dev server or external assets.
import { chromium, firefox, webkit } from 'playwright-core'
import assert from 'node:assert/strict'
import { sites } from './src/campus.js'
import { destinationLink, viewpointLink } from './src/links.js'
import { viewpoints } from './src/viewpoints.js'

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
  page.setDefaultTimeout(24000)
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
async function checkPins(page) {
  const covered = await page.locator('.airPin').evaluateAll((els) =>
    els
      .filter((el) => {
        const { x, y, width, height } = el.getBoundingClientRect()
        return !el.contains(document.elementFromPoint(x + width / 2, y + height / 2))
      })
      .map((el) => el.title),
  )
  assert.deepEqual(covered, [], 'All ten markers should be available')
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
  await page.locator('#preferences .close').click()
  await page.keyboard.press('v')
  await checkPins(page)
  // A real render check, including WebKit's drawing-buffer scale.
  const sample = () =>
    page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => {
            const canvas = document.createElement('canvas')
            canvas.width = 64
            canvas.height = 32
            const ctx = canvas.getContext('2d')
            ctx.drawImage(document.querySelector('#world'), 0, 0, 64, 32)
            resolve([...ctx.getImageData(0, 0, 64, 32).data])
          }),
        ),
    )
  const model = await sample()
  await page.click('#compare')
  await page.waitForSelector('#scanKey')
  assert.equal(await page.getAttribute('#divider', 'aria-valuenow'), '50')
  assert.ok(await page.isHidden('#markers'))
  const compare = await sample()
  const changed = [0, 0]
  for (let i = 0; i < model.length; i += 4) {
    if (
      Math.abs(compare[i] - model[i]) +
        Math.abs(compare[i + 1] - model[i + 1]) +
        Math.abs(compare[i + 2] - model[i + 2]) >
      30
    )
      changed[Math.floor(i / 128) % 2]++
  }
  assert.ok(
    changed[0] < 40 && changed[1] > 750,
    'Expected lidar on the right only. Changed pixels ' + changed,
  )
  await page.mouse.move(640, 368)
  await page.mouse.down()
  await page.mouse.move(940, 375, { steps: 5 })
  await page.mouse.up()
  assert.equal(await page.getAttribute('#divider', 'aria-valuenow'), '73')
  await page.locator('#divider').focus()
  await page.keyboard.press('Home')
  assert.equal(await page.getAttribute('#divider', 'aria-valuenow'), '0')
  await page.keyboard.press('ArrowRight')
  assert.equal(await page.getAttribute('#divider', 'aria-valuenow'), '2')
  await page.keyboard.press('End')
  assert.equal(await page.getAttribute('#divider', 'aria-valuenow'), '100')
  await page.keyboard.press('l')
  await checkPins(page)
  await page.click('#updates')
  assert.ok(await page.isVisible('#changeArea'))
  assert.ok(await page.isHidden('#markers'))
  assert.match(await page.textContent('#airTitle'), /Wellness Center/)
  assert.match(await page.textContent('#land'), /Landmarks/)
  await page.keyboard.press(']')
  assert.match(await page.textContent('#airTitle'), /New Charter Field/)
  await page.click('#land')
  await checkPins(page)
  await page.click('#airNext')
  assert.equal(await page.textContent('#airTitle'), sites[0].name)
  await page.mouse.click(640, 564)
  assert.equal(await page.textContent('#airTitle'), 'Dropped pin')
  await page.click('#land')
  assert.match(await page.textContent('#notice'), /Dropped pin/)
  await page.click('#fly')
  await page.click('#labels')
  assert.ok(await page.isHidden('#markers'))
  await page.click('#labels')
  await page.keyboard.press(']')
  await page.keyboard.press(']')
  assert.equal(await page.textContent('#airTitle'), sites[1].name)
  await page.keyboard.press('Home')
  await page.locator('.airPin').nth(5).click()
  await page.keyboard.press('m')
  assert.ok((await page.textContent('#detail')).includes(sites[5].name))
  await page.click('#atlasIn')
  assert.ok(await page.isEnabled('#atlasOut'))
  const frame = await page.locator('#atlas').boundingBox()
  const start = () =>
    page
      .locator('#pins button')
      .nth(0)
      .evaluate((el) => el.style.left)
  const mapStart = await start()
  await page.mouse.move(frame.x + frame.width * 0.22, frame.y + frame.height * 0.71)
  await page.mouse.down()
  await page.mouse.move(frame.x + frame.width * 0.34, frame.y + frame.height * 0.71, { steps: 3 })
  await page.mouse.up()
  assert.notEqual(await start(), mapStart, 'Pan moves map pins')
  await page.click('#atlasFit')
  assert.ok(await page.isDisabled('#atlasOut'))
  await page.click('#inspect')
  assert.equal(await page.textContent('#airTitle'), sites[5].name)
  await page.keyboard.press('Escape')
  assert.ok(await page.isVisible('#mini'))
  await page.keyboard.press('r')
  await page.keyboard.press('Escape')
  console.log('Aerial navigation, ground selection and map gestures passed')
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
  // Exercise both copy flows without changing the computer's clipboard.
  await page.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText(value) {
          window.testLink = value
        },
      },
      configurable: true,
    }),
  )
  await page.click('#copyPlace')
  await page.waitForFunction(() => window.testLink?.includes('#pin/'))
  await page.click('#teleport')
  await page.keyboard.press('c')
  assert.ok(await page.isChecked('#eye'))
  await page.keyboard.press('Equal')
  await page.keyboard.press('c')
  assert.ok(!(await page.isChecked('#eye')))
  await page.click('#light')
  await page.click('#light')
  assert.equal(await page.textContent('#light'), 'Night')
  await page.keyboard.press('p')
  await page.waitForSelector('#photoFrame')
  for (const shot of viewpoints) {
    assert.equal(await page.textContent('#photoName'), shot.title)
    assert.equal(await page.getAttribute('#photoSource', 'href'), shot.url)
    const rect = await page.locator('#world').boundingBox()
    assert.ok(Math.abs(rect.width / rect.height - shot.lens[0] / shot.lens[1]) < 0.002)
    assert.equal(await page.locator('#contactSheet [aria-pressed=true]').count(), 1)
    await page.keyboard.press('ArrowRight')
  }
  await page.locator('#contactSheet button').nth(1).click()
  await page.click('#photoCopy')
  assert.equal(await page.evaluate(() => window.testLink), viewpointLink(viewpoints[1]))
  const fullShot = await sample()
  await page.click('#photoIn')
  assert.notDeepEqual(fullShot, await sample())
  await page.keyboard.press('Digit0')
  assert.equal(await page.textContent('#photoFit'), '1×')
  await page.click('#photoLight')
  await page.keyboard.press('Escape')
  assert.equal(await page.textContent('#light'), 'Night')
  const screen = await page.locator('#world').boundingBox()
  assert.equal(screen.width, page.viewportSize().width)
  assert.equal(screen.height, page.viewportSize().height)
  await page.keyboard.press('Escape')
  await page.selectOption('#lighting', 'Local')
  assert.match(await page.textContent('#light'), /^[0-9]{1,2}:[0-9]{2} (AM|PM)$/)
  await page.locator('#preferences .close').click()
  await page.goto(url + '#aerial/selig-hall')
  await page.waitForFunction(() => document.getElementById('airTitle').textContent === 'Helen Selig Hall')
  await page.goto(url + '#changes')
  await page.waitForSelector('#airStory')
  await page.goto(url + '#map/cic')
  await page.waitForSelector('#map[open]')
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: null }))
  await page.click('#copyPlace')
  await page.waitForSelector('#placeUrl')
  assert.equal(await page.inputValue('#placeUrl'), destinationLink(sites[5]))
  await page.goto(url + '#view/pine')
  await page.waitForSelector('#photoWalk')
  await page.click('#photoCopy')
  await page.waitForSelector('#photoUrl')
  assert.equal(await page.inputValue('#photoUrl'), viewpointLink(viewpoints[3]))
  await page.click('#photoWalk')
  assert.match(await page.textContent('#notice'), /Pine Street/)
  await page.goto(url + '#scan/administration')
  await page.waitForSelector('#scanKey')
  assert.equal(await page.textContent('#airTitle'), sites[1].name)
  await page.click('#updates')
  assert.ok(await page.isHidden('#divider'))
  await page.goto(url + '#visit/academic-building')
  await page.waitForFunction(() =>
    document.querySelector('#notice').textContent.includes('Academic Building'),
  )
  await page.keyboard.press('Escape')
  await page.check('#overhead')
  await page.locator('#preferences .close').click()
  assert.ok(await page.isVisible('#flat'))
  await page.close()
  console.log('Desktop, presets, pin, route, lighting and overhead passed')
  const mobile = await load(browser, true)
  await mobile.tap('#photoViews')
  await mobile.tap('#photoFrame')
  assert.equal(await mobile.textContent('#photoFit'), '2×')
  await mobile.tap('#photoFit')
  await mobile.tap('#photoPrev')
  assert.equal(await mobile.textContent('#photoName'), viewpoints.at(-1).title)
  await mobile.tap('#photoBack')
  await mobile.tap('#overview')
  await checkPins(mobile)
  await mobile.tap('#compare')
  assert.ok(await mobile.isVisible('#divider'))
  const portrait = mobile.viewportSize()
  for (const viewport of [portrait, { width: 320, height: 568 }, { width: 568, height: 320 }]) {
    await mobile.setViewportSize(viewport)
    const handle = mobile.locator('#divider > span')
    await mobile.locator('#divider').focus()
    await mobile.keyboard.press('Home')
    for (let steps = 0; steps <= 10; steps++) {
      if (steps) await mobile.keyboard.press('PageUp')
      const rect = await handle.boundingBox()
      const cx = rect.x + rect.width * 0.5
      const expected = Math.max(25, Math.min(viewport.width - 25, steps * 0.1 * viewport.width))
      assert.ok(
        Math.abs(cx - expected) < 1,
        'Divider handle is detached at ' + viewport.width + ' / ' + steps,
      )
      assert.ok(
        await handle.evaluate((el) => {
          const r = el.getBoundingClientRect()
          return el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))
        }),
        'Divider is covered on ' + viewport.width + ' / ' + steps,
      )
    }
    for (let k = 0; k < 5; k++) await mobile.keyboard.press('PageDown')
  }
  await mobile.setViewportSize(portrait)
  await mobile.tap('#compare')
  await mobile.locator('.airPin').nth(9).tap()
  assert.equal(await mobile.textContent('#airTitle'), sites[9].name)
  await mobile.tap('#leaveAir')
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
  await mobile.tap('#mini')
  await mobile.selectOption('#landmarkSelect', '5')
  assert.match(await mobile.textContent('#detail'), /Creativity/)
  await mobile.locator('#map .close').tap()
  await mobile.tap('#fly')
  await checkPins(mobile)
  await mobile.tap('#leaveAir')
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
    await page.goto(url + '#scan/cic')
    await page.waitForSelector('#map[open]')
    assert.ok((await page.textContent('#detail')).includes(sites[5].name))
    await page.goto(url + '#changes')
    await page.waitForSelector('#projectNotes')
    await page.goto(url + '#view/cic')
    await page.waitForSelector('#photos')
    assert.ok(await page.isVisible('#flat'))
    assert.ok(await page.isHidden('#photoLight'))
    assert.match(await page.textContent('#photoMode'), /map/)
    await page.click('#photoWalk')
    assert.match(await page.textContent('#notice'), /Creativity/)
    console.log('No-WebGL fallback passed')
  } finally {
    await fallback.close()
  }
}
assert.deepEqual(errors, [])
