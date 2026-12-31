import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { pagesAssets } from '../tools/pages.js'
import { oakBark, pineStone, woodChips } from '../src/pavement-data.js'
import { reflections } from '../src/reflections-data.js'
import { labData, counterData } from '../src/interior/counter-data.js'
import { finishes, interiors, views, installMedia, previewImage, webp } from '../src/media.js'
import { scanSource, combinedScan, loadSurvey, surveyReady } from '../src/scan.js'
import { cancelSurvey, waitForSurvey } from '../src/survey-loader.js'

const read = (file) => readFileSync(new URL('../src/' + file, import.meta.url))
const raw = { scan: read('scan.bin'), hill: read('hill.bin') }
const embedded = [oakBark, pineStone, woodChips, reflections, labData, counterData]
const { files, media, bundle } = pagesAssets(embedded.join('\n'), { finishes, interiors, views }, raw)
const asset = (url) => files.get(url.split('?')[0].slice(2))

test('Pages reuses the exact WebPs with a single shared gallery and room preview request', async (t) => {
  const same = (url, source) => {
    assert.match(url, /^\.\/assets\/\w+\.webp\?v=[0-9a-f]{16}$/)
    assert.ok(asset(url).equals(Buffer.from(source.split(',').pop(), 'base64')))
  }
  bundle.split('\n').forEach((url, i) => same(url, embedded[i]))
  for (const [name, url] of Object.entries(media.finishes)) same(url, finishes[name])
  const reads = t.mock.method(globalThis, 'fetch', async (path) => new Response(asset(path)))
  installMedia({ previews: media.previews })
  assert.equal(reads.mock.callCount(), 0)
  const tasks = []
  for (const group of ['views', 'interiors'])
    for (const [key, reference] of Object.entries(media[group])) {
      const ready = Promise.withResolvers()
      const img = {
        set src(url) {
          ready.resolve(url)
        },
      }
      previewImage(img, reference)
      tasks.push(
        ready.promise.then((url) =>
          assert.ok(url === webp((group === 'views' ? views : interiors)[key]), key),
        ),
      )
    }
  await Promise.all(tasks)
  assert.equal(reads.mock.callCount(), 1)
})

test('The survey stays optional, verifies both files, retries and retains every offline sample', async (t) => {
  const document = globalThis.document
  const failed = Promise.withResolvers(),
    recovered = Promise.withResolvers()
  const elements = {
    surveyWait: { hidden: true },
    surveyStatus: {},
    surveyCancel: {},
    surveyRetry: {
      set hidden(v) {
        if (!v) failed.resolve()
      },
    },
  }
  globalThis.document = { getElementById: (id) => elements[id] }
  t.after(() => {
    cancelSurvey()
    if (document) globalThis.document = document
    else delete globalThis.document
  })
  let condition = 'hold'
  const requests = t.mock.method(globalThis, 'fetch', async (path, { signal }) => {
    if (condition === 'hold')
      return new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason)))
    const bytes = asset(path)
    if (path.includes('hill.bin')) {
      if (condition === 'fail') return new Response(null, { status: 503 })
      if (condition === 'stale') return new Response(Buffer.alloc(bytes.length))
    }
    return new Response(bytes)
  })
  installMedia({ survey: media.survey })
  assert.equal(requests.mock.callCount(), 0)
  assert.ok(waitForSurvey(() => assert.fail('Canceled action ran')))
  assert.ok(waitForSurvey(() => assert.fail('Canceled switch ran')))
  assert.equal(requests.mock.callCount(), 2)
  cancelSurvey()
  assert.ok(elements.surveyWait.hidden)
  condition = 'stale'
  await assert.rejects(loadSurvey(new AbortController().signal), /Survey changed/)
  condition = 'fail'
  assert.ok(waitForSurvey(recovered.resolve))
  await failed.promise
  assert.ok(!surveyReady())
  condition = 'ok'
  elements.surveyRetry.onclick()
  await recovered.promise
  assert.ok(elements.surveyWait.hidden && surveyReady())
  assert.ok(!waitForSurvey(() => assert.fail('Already loaded')))
  const expected = combinedScan(raw.scan.toString('base64'), raw.hill.toString('base64'))
  const actual = scanSource()
  assert.deepEqual(actual.tones, expected.tones)
  assert.deepEqual(actual.positions, expected.positions)
})
