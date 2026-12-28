import test from 'node:test'
import { readFileSync, existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import assert from 'node:assert/strict'
import { roomForPin } from '../src/taps.js'
import { navigatorTo } from '../src/route.js'
import { home } from '../src/campus.js'
import { readLink } from '../src/links.js'
import { directory } from '../src/interior/catalog.js'
import { projects } from '../src/changes.js'

const pages = [
  'README.md',
  'docs/INTERIORS.md',
  'docs/MATERIALS.md',
  'docs/SOURCES.md',
  'docs/SURVEY.md',
  'docs/VIEWPOINTS.md',
]
test('Guide links resolve to existing model destinations and files', () => {
  const hashes = new Set()
  for (const file of pages) {
    const source = readFileSync(file, 'utf8')
    for (const [, href] of source.matchAll(/\]\(([^)]+)\)/g)) {
      if (href.startsWith('https://anaypandit.github.io/asmsa-simulator/#')) {
        const hash = new URL(href).hash
        const ref = readLink(hash)
        assert.ok(ref, file + ' ' + href)
        if (ref.mode === 'pin' && !hashes.has(hash)) {
          assert.ok(roomForPin(ref.x, ref.z), 'Cannot stand at ' + href)
          assert.ok(navigatorTo(ref)(home).length, 'No route from courtyard to ' + href)
        }
        hashes.add(hash)
      } else if (!href.startsWith('http') && !href.startsWith('#')) {
        const local = resolve(dirname(file), href.split('#')[0])
        assert.ok(existsSync(local), file + ' missing ' + href)
      }
    }
  }
  for (const b of directory)
    assert.ok(
      [...hashes].some((h) => h.startsWith('#inside/' + b.id + '/')),
      b.id,
    )
  for (const project of projects) assert.ok(hashes.has('#changes/' + project.code), project.code)
})

test('The interior research guide accounts for every level and destination by date group', () => {
  const text = readFileSync('docs/INTERIORS.md', 'utf8')
  const totals = directory.reduce(
    (t, b) => {
      t.levels += b.floors.length
      t.rooms += b.rooms.size
      t[b.group] = (t[b.group] || 0) + b.rooms.size
      return t
    },
    { rooms: 0, levels: 0 },
  )
  assert.ok(
    text.includes(
      directory.length +
        ' entries, ' +
        totals.levels +
        ' levels and ' +
        totals.rooms.toLocaleString('en-US') +
        ' destinations',
    ),
  )
  assert.ok(text.includes('account for ' + totals.campus + ' destinations'))
  assert.ok(text.includes('accounts for ' + totals.history))
})
