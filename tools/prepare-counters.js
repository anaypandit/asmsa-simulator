// Render the simulator's own rooms into two WebP albums. Ignore the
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
    import {labProbes} from './src/interior/lab-probes.js'
    import {counterProbes} from './src/interior/counter-probes.js'
    import {directions,faceFov} from './src/reflection-faces.js'
    import {warmFinishes} from './src/interior/finishes.js'
    window.capture=async(labs)=>{
      const probes=labs?labProbes:counterProbes.map(p=>['serving',...p])
      const canvas=document.querySelector('canvas')
      const n=labs?144:192
      canvas.style.width=canvas.style.height=n+'px'
      const album=document.createElement('canvas')
      album.width=n*directions.length
      album.height=n*probes.length
      const g=album.getContext('2d',{alpha:false})
      const view=createView(canvas,{light:'Day',walkers:false,reduced:true})
      const p={...home,jump:0,face:home.yaw}
      if(!await warmFinishes()) throw Error('Failed to decode a room texture')
      const f=n*.5/Math.tan(faceFov*Math.PI/360)
      let photoRoom
      for(const [j,[code,x,y,z]] of probes.entries()){
        const reference=indoorViews.find(s=>s.code===code)
        for(const [i,[dx,dy,dz]] of directions.entries()){
          const photo={...reference,pose:[x,y,z,dy?Math.PI:Math.atan2(dx,dz),dy*Math.PI*.5,0],
            lens:[n,n,f,n*.5,n*.5]}
          photoRoom=photoPlace(photo,photoRoom)
          if(photoRoom.p.x!==x||photoRoom.p.z!==z)throw Error(code+' reflection point is obstructed')
          const state={mode:'photo',photo,photoRoom,photoLight:'Day',p,tour:0}
          view.render(state,.016,0)
          view.render(state,.016,0)
          g.drawImage(canvas,i*n,j*n,n,n)
        }
      }
      return album.toDataURL('image/webp',labs?.813:.884)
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
          contents: "export const counterData='', labData=''",
        }))
      },
    },
  ],
  bundle: true,
  write: false,
  target: 'es2020',
})
const browser = await chromium.launch({ channel: 'chrome' })
async function album(name, label) {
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
  const data = await page.evaluate((labs) => window.capture(labs), name === 'labData')
  await page.close()
  assert.deepEqual(errors, [])
  assert.ok(data.startsWith('data:image/webp;base64,') && data.length > 8000)
  const bytes = data.split(',')[1]
  console.log(label + ' reflection map', Buffer.byteLength(bytes, 'base64'), 'bytes')
  return ['export const ' + name + ' =', "  '" + bytes.match(/.{1,128}/g).join("' +\n  '") + "'", ''].join(
    '\n',
  )
}
try {
  const cafe = await album('counterData', 'Café room')
  const labs = await album('labData', 'Laboratories')
  writeFileSync(
    'src/interior/counter-data.js',
    '// Rendered from the simulator by tools/prepare-counters.js.\n' + cafe + labs,
  )
} finally {
  await browser.close()
}
