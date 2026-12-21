// NODE_PATH에 playwright-core가 있고 Chrome과 cwebp를 쓸 수 있는 곳에서 실행.
// 첫 인자는 출력 폴더다. 기존 삽화와 _lt 원본은 열거나 수정하지 않는다.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
import { books } from './books.mjs'
import { compose, titleText } from './compose.mjs'

const tales = Function(readFileSync(new URL('../../../tales/catalog.js', import.meta.url), 'utf8') + ';return TALES')()
const ready = tales.filter(t => t.ready)
assert.deepEqual(Object.keys(books).sort(), ready.map(t => t.id).sort())
for (const t of ready) {
  assert.equal(titleText(books[t.id].ko), t.title)
  assert.equal(titleText(books[t.id].en), t.en.title)
}
const { chromium } = createRequire(import.meta.url)('playwright-core')
const out = resolve(process.argv[2] || fileURLToPath(new URL('./type', import.meta.url)))
mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  const names = []
  for (const [id, book] of Object.entries(books)) {
    for (const lang of ['ko', 'en']) {
      for (const surface of book.sky ? ['paper', 'cover'] : ['cover']) {
        const src = compose(id, lang, surface)
        const result = await page.evaluate(async src => {
          document.body.innerHTML = src
          const svg = document.querySelector('svg')
          const { x, y, width, height } = svg.querySelector('#ink').getBBox()
          const pad = 4
          const w = width + pad * 2, h = height + pad * 2
          const canvas = document.createElement('canvas')
          canvas.width = 768
          canvas.height = Math.ceil(canvas.width * h / w)
          svg.setAttribute('viewBox', [x - pad, y - pad, w, h].join(' '))
          svg.setAttribute('width', canvas.width)
          svg.setAttribute('height', canvas.height)
          const uri = URL.createObjectURL(new Blob([svg.outerHTML], { type: 'image/svg+xml' }))
          const im = new Image()
          im.src = uri
          await im.decode()
          const c = canvas.getContext('2d')
          c.drawImage(im, 0, 0)
          URL.revokeObjectURL(uri)
          const data = c.getImageData(0, 0, canvas.width, canvas.height).data
          let ink = 0
          for (let j = 3; j < data.length; j += 4) {
            if (!data[j]) continue
            ink += data[j]
            const i = (j - 3) / 4, col = i % canvas.width, row = Math.floor(i / canvas.width)
            if (col === 0 || col === canvas.width - 1 || row === 0 || row === canvas.height - 1)
              throw new Error('여백 부족 ' + svg.querySelector('title').textContent)
          }
          if (ink < 255 * canvas.width * canvas.height * .07) throw new Error('빈 글씨 ' + svg.querySelector('title').textContent)
          return { png: canvas.toDataURL().split(',')[1], svg: svg.outerHTML }
        }, src)
        const name = id + (lang === 'ko' ? '' : '_en') + (surface === 'paper' ? '_paper' : '')
        const webp = execFileSync('cwebp', ['-quiet', '-lossless', '-m', '5', '-o', '-', '--', '-'],
          { input: Buffer.from(result.png, 'base64'), maxBuffer: 8e6 })
        writeFileSync(join(out, name + '.webp'), webp)
        if (process.argv.includes('--svg')) writeFileSync(join(out, name + '.svg'), result.svg)
        names.push(name)
      }
    }
  }
  const paper = Object.keys(books).filter(id => books[id].sky)
  writeFileSync(join(out, 'paper.js'), 'const paperColors = new Set(' + JSON.stringify(paper) + ')\n')
  console.log(ready.length + '편, 두 언어, 밝은 종이 위의 색상 변형 포함 ' + names.length + '개')
} finally {
  await browser.close()
}
