// Build miniature previews from the simulator with no third-party imagery.
// A fixed time keeps the clock hands repeatable.
import { chromium } from 'playwright-core'
import { build } from 'esbuild'
import { writeFileSync } from 'node:fs'
import { strict as assert } from 'node:assert'
import { viewpoints } from '../src/viewpoints.js'
import { roomViews } from '../src/interior/viewpoints.js'
const frames = [...viewpoints, ...roomViews]
const [option, name, path, scale = '1500'] = process.argv.slice(2)
const width = Number(scale)
const cover = option === '--covers'
if (option && !cover) {
  assert.ok(
    option === '--capture' &&
      frames.some((p) => p.code === name) &&
      path?.endsWith('.png') &&
      Number.isInteger(width) &&
      width >= 320 &&
      width <= 2048,
    'Use node tools/prepare-views.js --capture <view code> <output.png> [width from 320 to 2048]',
  )
}

const source = await build({
  stdin: {
    contents: `
   import {createView} from './src/view.js'
   import {home} from './src/campus.js'
   import {viewpoints} from './src/viewpoints.js'
   import {roomViews,photoPlace} from './src/interior/viewpoints.js'
   import {warmFinishes} from './src/interior/finishes.js'
   window.preview=async({name,width,cover})=>{
     const canvas=document.querySelector('canvas')
     const view=createView(canvas,{light:'Day',walkers:false,reduced:true})
     const p={...home,jump:0,face:home.yaw}
     const out=document.createElement('canvas')
     out.width=160
     out.height=106
     const g=out.getContext('2d',{alpha:false})
     g.imageSmoothingQuality='high'
     if(!await warmFinishes())throw new Error('Finish decode failed')
     if(cover){
       return Object.fromEntries([['landscape',1152,720],['portrait',360,780]].map(([orientation,w,h])=>{
         canvas.style.width=w+'px'
         canvas.style.height=h+'px'
         view.resize()
         view.render({mode:'title',p,tour:0},.016,0)
         view.render({mode:'title',p,tour:0},.016,0)
         out.width=w
         out.height=h
         // Soften the still slightly. The live renderer replaces the
         // preview with full detail when its first frame is ready.
         g.filter='blur(1.7px)'
         g.drawImage(canvas,-4,-4,w+8,h+8)
         return [orientation,out.toDataURL('image/webp',.66).split(',')[1]]
       }))
     }
     let photoRoom
     const shots=[...viewpoints,...roomViews].filter(p=>!name||p.code===name)
     return Object.fromEntries(shots.map(photo=>{
       const [w,h]=photo.lens
       const size=name?width:540
       canvas.style.width=size+'px'
       canvas.style.height=Math.round(size*h/w)+'px'
       view.resize()
       photoRoom=photo.room ? photoPlace(photo,photoRoom) : null
       const state={mode:'photo',photo,photoRoom,photoLight:photo.light,p,tour:0}
       view.render(state,.016,0)
       if(photoRoom||name)view.render(state,.016,0)
       if(name)return [name,canvas.toDataURL("image/png").split(",")[1]]
       const sw=Math.min(canvas.width,canvas.height*out.width/out.height)
       const sh=sw*out.height/out.width
       g.drawImage(canvas,(canvas.width-sw)/2,(canvas.height-sh)/2,sw,sh,0,0,out.width,out.height)
       return [photo.code,out.toDataURL('image/webp',.8).split(',')[1]]
     }))
   }
  `,
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  target: 'es2020',
})
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 700, height: 500 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 750))
  })
  await page.route('**/*', (r) => r.abort())
  await page.clock.setFixedTime(new Date('2025-09-30T14:13:00Z'))
  await page.setContent('<canvas></canvas>')
  await page.addScriptTag({ content: source.outputFiles[0].text })
  const views = await page.evaluate((settings) => window.preview(settings), { name, width, cover })
  assert.deepEqual(errors, [])
  if (cover) {
    for (const type of ['landscape', 'portrait']) {
      const bytes = Buffer.from(views[type], 'base64')
      assert.ok(bytes.length > 5000 && bytes.toString('ascii', 8, 12) === 'WEBP')
      writeFileSync('src/start-' + type + '.webp', bytes)
      console.log(type, bytes.length, 'bytes')
    }
  } else if (name) {
    const bytes = Buffer.from(views[name], 'base64')
    assert.equal(bytes.toString('ascii', 1, 4), 'PNG')
    writeFileSync(path, bytes)
    console.log(name, bytes.readUInt32BE(16), bytes.readUInt32BE(20), 'px', path)
  } else {
    let size = 0
    const output = [
      '// Generated from the game itself by tools/prepare-views.js.',
      'export const previews = {',
    ]
    for (const { code } of frames) {
      const data = views[code]
      const bytes = Buffer.from(data, 'base64')
      assert.ok(bytes.length > 900 && bytes.toString('ascii', 8, 12) === 'WEBP', code)
      size += bytes.length
      output.push(
        '  ' + JSON.stringify(code) + ":\n    '" + data.match(/.{1,128}/g).join("' +\n    '") + "',",
      )
    }
    output.push('}', '')
    writeFileSync('src/preview-data.js', output.join('\n'))
    console.log(frames.length, 'previews', size, 'bytes')
  }
} finally {
  await browser.close()
}
