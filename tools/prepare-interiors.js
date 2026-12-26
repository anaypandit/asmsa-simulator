// Render every directory card from the same geometry used during a visit.
// No reference photographs or remote files are used.
import { chromium } from 'playwright-core'
import { build } from 'esbuild'
import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { directory } from '../src/interior/catalog.js'

const source = await build({
  stdin: {
    contents: `
    import { buildingById } from './src/interior/catalog.js'
    import { warmFinishes } from './src/interior/finishes.js'
    import { visit } from './src/interior/visit.js'
    import { createView } from './src/view.js'
    import { home } from './src/campus.js'
    import { newStride } from './src/stride.js'
    import { choices } from './src/avatar.js'
    const settings={ light:'Day', reduced:true, walkers:false }
    for(const key in choices)settings[key]=0
    const canvas=document.querySelector('canvas')
    const view=createView(canvas,settings)
    const out=document.createElement('canvas')
    out.width=524
    out.height=262
    const ctx=out.getContext('2d',{alpha:false})
    ctx.imageSmoothingQuality='high'
    const state={mode:'play',p:{...home,gait:newStride(),jump:0,vy:0,speed:0,face:home.yaw,pitch:.095}, zoom:6,lensZoom:1}
    window.capture=async (id,room,location)=>{
      if(!await warmFinishes())throw new Error('Finish decode failed')
      const building=buildingById(id)
      state.indoor=visit(building,room??building.entry)
      if(location)Object.assign(state.indoor.p,location)
      view.render(state,.016,.016)
      await document.fonts.ready
      await new Promise(requestAnimationFrame)
      await new Promise(requestAnimationFrame)
      view.render(state,.016,.032)
      ctx.drawImage(canvas,0,0,out.width,out.height)
      return out.toDataURL('image/webp',.82)
    }
    `,
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  target: 'es2020',
})
const frames = {
  'student-center': ['cafe', { x: -38.1, z: 0, yaw: Math.PI / 2, pitch: -0.16 }],
  'academic-building': ['a2-biology-0'],
  administration: ['branch2'],
  'shop-east': ['exhibits'],
  wellness: ['gym'],
}
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 1048, height: 524 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 750))
  })
  await page.route('**/*', (r) => r.abort())
  await page.clock.setFixedTime(new Date('2025-09-30T14:13:00Z'))
  await page.setContent('<style>body{margin:0}canvas{width:100vw;height:100vh}</style><canvas></canvas>')
  await page.addScriptTag({ content: source.outputFiles[0].text })
  const previews = {}
  for (const { id } of directory) {
    const data = await page.evaluate((args) => window.capture(...args), [id, ...(frames[id] || [])])
    const bytes = Buffer.from(data.split(',')[1], 'base64')
    assert.ok(bytes.length > 3000 && bytes.toString('ascii', 8, 12) === 'WEBP', id)
    previews[id] = data
    console.log(id, bytes.length)
  }
  assert.deepEqual(errors, [])
  writeFileSync(
    'src/interior/previews-data.js',
    '// Created with tools/prepare-interiors.js from simulator views.\nexport const previews = ' +
      JSON.stringify(previews, null, 2) +
      '\n',
  )
} finally {
  await browser.close()
}
