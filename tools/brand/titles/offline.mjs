// 인터넷 연결 없이 한 파일만 열어 비교할 수 있는 판본. 동화 본문과 음성은 넣지 않는다.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join, resolve } from 'node:path'
import { books } from './books.mjs'
import { titleText } from './compose.mjs'
import { editions } from './storybook/editions.mjs'

const out = resolve(process.argv[2] || fileURLToPath(new URL('../../../assets/raw/titles/preview', import.meta.url)))
mkdirSync(out, { recursive: true })
const read = name => readFileSync(new URL(name, import.meta.url))
const data = (name, kind = 'webp') => 'data:image/' + kind + ';base64,' + read(name).toString('base64')
const pack = {}
const tales = []
for (const [id, book] of Object.entries(books)) {
  tales.push({ id, title: titleText(book.ko), en: { title: titleText(book.en) } })
  const cover = '../../../assets/thumbs/' + id
  const files = [cover + '_card.webp']
  for (const lang of ['', '_en']) {
    files.push(cover + '_lt' + lang + '.webp', 'type/' + id + lang + '.webp')
    if (book.sky) files.push('type/' + id + lang + '_paper.webp')
    files.push('illustrated/' + id + lang + '.svg')
    if (editions[id].paper) files.push('illustrated/' + id + lang + '_paper.svg')
  }
  for (const url of files) pack[url] = data(url, url.endsWith('.svg') ? 'svg+xml' : 'webp')
}

const css = read('review.css').toString().replace(/@font-face\s*\{[^}]+\}/, '')
const scripts = [
  'const TALES = ' + JSON.stringify(tales),
  'window.titleBundle = ' + JSON.stringify(pack),
  ...['placement.js', 'type/paper.js', 'storybook/placement.js', 'illustrated/paper.js', 'review.js'].map(f => read(f).toString()),
].join(';\n')
const html = read('index.html').toString()
  .replace(/<link rel="stylesheet" href="review\.css(?:\?[^"]*)?">/, () => '<style>' + css + '</style>')
  .replace(/\.\.\/\.\.\/\.\.\/assets\/icons\/favicon-\d+\.png/g, f => data(f, 'png'))
  .replace(/<script src=[\s\S]+<\/script>/, () => '<script>' + scripts + '</script>')
const file = join(out, 'tale-titles.html')
writeFileSync(file, html)
console.log(file)
