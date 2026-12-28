import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { directory, buildingById } from '../src/interior/catalog.js'

test('The published directory counts and entry links match every building', () => {
  const guide = readFileSync(new URL('../docs/INTERIORS.md', import.meta.url), 'utf8')
  const table = guide.split('\n\n').find((block) => block.startsWith('| Model entry |'))
  const lines = table.split('\n').filter((s) => s.startsWith('| [') && s.includes('#inside/'))
  const listed = []
  for (const line of lines) {
    const [, links, , count] = line.split('|')
    for (const [, id, entry] of links.matchAll(/#inside\/([\w-]+)\/([\w-]+)/g)) {
      const building = buildingById(id)
      assert.ok(building?.rooms.has(entry), id + ' / ' + entry)
      assert.equal(Number.parseInt(count, 10), building.rooms.size, id)
      listed.push(id)
    }
  }
  assert.deepEqual(listed.sort(), directory.map((b) => b.id).sort())
  const count = (group) =>
    directory.filter((b) => !group || b.group === group).reduce((n, b) => n + b.rooms.size, 0)
  const floors = directory.reduce((n, b) => n + b.floors.length, 0)
  assert.ok(
    guide.includes(
      directory.length +
        ' entries, ' +
        floors +
        ' levels and ' +
        count().toLocaleString('en-US') +
        ' destinations',
    ),
  )
  assert.ok(guide.includes('campus entries account for ' + count('campus') + ' destinations'))
  assert.ok(guide.includes('historical group alone accounts for ' + count('history') + '.'))
})
