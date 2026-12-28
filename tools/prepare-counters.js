// Bake the simulator's own room into a small WebP album. Ignore the
// previous output, or every regeneration would reflect the last one.
import { chromium } from 'playwright-core'
import { build } from 'esbuild'
import { writeFileSync } from 'node:fs'
import { strict as assert } from 'node:assert'

const src = await build({
  stdin: {
    contents: `
    import {createView} from './src/view.js'
    import {home} from './src/campus.js'
    import {indoorViews,photoPlace} from './src/interior/viewpoints.js'
    import {counterProbes} from './src/interior/counter-probes.js'
    import {directions,faceFov} from './src/reflection-faces.js'
    import {warmFinishes} from './src/interior/finishes.js'
    window.capture=async()=>{
      const canvas=document.querySelector('canvas')
      const n=192
      canvas.style.width=canvas.style.height=n+'px'
      const album=document.createElement('canvas')
      album.width=n*directions.length
      album.height=n*counterProbes.length
      const g=album.getContext('2d',{alpha:false})
      const reference=indoorViews.find(s=>s.code==='serving')
      const view=createView(canvas,{light:'Day',walkers:false,reduced:true})
      const p={...home,jump:0,face:home.yaw}
      if(!await warmFinishes()) throw Error('Failed to decode a room texture')
      const f=n*.5/Math.tan(faceFov*Math.PI/360)
      let photoRoom
      for(const [j,[x,y,z]] of counterProbes.entries()){
        for(const [i,[dx,dy,dz]] of directions.entries()){
          const photo={...reference,pose:[x,y,z,dy?Math.PI:Math.atan2(dx,dz),dy*Math.PI*.5,0],
            lens:[n,n,f,n*.5,n*.5]}
          photoRoom=photoPlace(photo,photoRoom)
          if(photoRoom.p.x!==x||photoRoom.p.z!==z)throw Error('Counter reflection point is obstructed')
          const state={mode:'photo',photo,photoRoom,photoLight:'Day',p,tour:0}
          view.render(state,.016,0)
          view.render(state,.016,0)
          g.drawImage(canvas,i*n,j*n,n,n)
        }
      }
      return album.toDataURL('image/webp',.884)
    }
    `,
    resolveDir: process.cwd(),
  },
  plugins: [
    {
      name: 'skip-old-probes',
      setup(builder) {
        builder.onResolve({ filter: /counter-data\.js$/ }, () => ({ path: 'empty', namespace: 'generate' }))
        builder.onLoad({ filter: /.*/, namespace: 'generate' }, () => ({
          contents: "export const counterData=''",
        }))
      },
    },
  ],
  bundle: true,
  write: false,
  target: 'es2020',
})
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 500, height: 500 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text().slice(0, 1750))
  })
  await page.route('**/*', (r) => r.abort())
  await page.clock.setFixedTime(new Date('2025-09-30T14:13:00Z'))
  await page.setContent('<style>body{margin:0}</style><canvas></canvas>')
  await page.addScriptTag({ content: src.outputFiles[0].text })
  const data = await page.evaluate(() => window.capture())
  assert.deepEqual(errors, [])
  assert.ok(data.startsWith('data:image/webp;base64,') && data.length > 8000)
  const bytes = data.split(',')[1]
  writeFileSync(
    'src/interior/counter-data.js',
    [
      '// Rendered from the simulator by tools/prepare-counters.js.',
      'export const counterData =',
      "  '" + bytes.match(/.{1,128}/g).join("' +\n  '") + "'",
      '',
    ].join('\n'),
  )
  console.log('Café room reflection map', Buffer.byteLength(bytes, 'base64'), 'bytes')
} finally {
  await browser.close()
}
