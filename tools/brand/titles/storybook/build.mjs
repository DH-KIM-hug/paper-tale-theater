// 모양과 글자를 함께 조판해 자체 포함 SVG로 내보낸다. 원본 표지는 읽지 않는다.
import { createRequire } from 'node:module'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { strict as assert } from 'node:assert'
import { editions } from './editions.mjs'
import { compose, titleText } from './compose.mjs'
const { chromium } = createRequire(import.meta.url)('playwright-core')
const tales = Function(readFileSync(new URL('../../../../tales/catalog.js', import.meta.url), 'utf8') + ';return TALES')()
const live = tales.filter(t => t.ready)
if (!process.argv.includes('--sample')) assert.deepEqual(Object.keys(editions).sort(), live.map(t => t.id).sort())
const dir = resolve(process.argv[2] || fileURLToPath(new URL('../illustrated/', import.meta.url)))
mkdirSync(dir, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
let count = 0
try {
  const page = await browser.newPage()
  for (const [id, spec] of Object.entries(editions)) {
    const tale = live.find(t => t.id === id)
    if (!tale) throw new Error('목록에 없는 동화 ' + id)
    for (const lang of ['ko','en']) {
      assert.equal(titleText(spec[lang]), (lang === 'ko' ? tale : tale.en).title)
      for (const paper of spec.paper ? [false,true] : [false]) {
        const src = compose(id, lang, paper)
        assert(!/NaN|undefined|Infinity|<image|<script/.test(src), id)
        const svg = await page.evaluate(async src => {
          document.body.innerHTML = src
          const el = document.querySelector('svg')
          const { x,y,width,height } = el.querySelector('#ink').getBBox()
          const pad = 48
          const w = Math.ceil(width + pad * 2), h = Math.ceil(height + pad * 2)
          el.setAttribute('viewBox', [Math.floor(x-pad), Math.floor(y-pad), w, h].join(' '))
          el.setAttribute('width', 768)
          el.setAttribute('height', Math.ceil(768 * h / w))
          const im = new Image()
          im.src = URL.createObjectURL(new Blob([el.outerHTML], { type:'image/svg+xml' }))
          await im.decode()
          URL.revokeObjectURL(im.src)
          const canvas = document.createElement('canvas')
          canvas.width = im.naturalWidth
          canvas.height = im.naturalHeight
          const ctx = canvas.getContext('2d')
          ctx.drawImage(im,0,0)
          const pixels = ctx.getImageData(0,0,canvas.width,canvas.height).data
          let total = 0, left = canvas.width, top = canvas.height, right = 0, bottom = 0
          for (let j=3; j<pixels.length; j+=4) {
            if (pixels[j]<20) continue
            const pos = (j-3)/4, x = pos%canvas.width, y = Math.floor(pos/canvas.width)
            if (!x || !y || x===canvas.width-1 || y===canvas.height-1) throw new Error('글씨 잘림 ' + el.querySelector('title').textContent)
            left = Math.min(left,x); top = Math.min(top,y)
            right = Math.max(right,x+1); bottom = Math.max(bottom,y+1)
            total++
          }
          if (total < .06*canvas.width*canvas.height) throw new Error('빈 글씨')
          // getBBox 엔진별로 빠지는 둥근 획 끝과 얇은 받침까지 반영한다.
          const u = w / canvas.width
          const trimW = Math.ceil((right-left) * u) + 10, trimH = Math.ceil((bottom-top) * u) + 10
          el.setAttribute('viewBox', [Math.floor(x-pad+left*u)-5,Math.floor(y-pad+top*u)-5,trimW,trimH].join(' '))
          el.setAttribute('height', Math.ceil(768 * trimH / trimW))
          return el.outerHTML
        },src)
        const file = id + (lang === 'en' ? '_en' : '') + (paper ? '_paper' : '') + '.svg'
        writeFileSync(join(dir, file), svg.replace(/^[ \t]+\n/gm, '') + '\n')
        count++
      }
    }
  }
  const dark = Object.keys(editions).filter(id => editions[id].paper)
  writeFileSync(join(dir, 'paper.js'), 'const illustratedPaper = new Set(' + JSON.stringify(dark) + ')\n')
  console.log(Object.keys(editions).length + '편 한영 표지·종이용 글씨 ' + count + '개')
} finally {
  await browser.close()
}
