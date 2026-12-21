// 글줄은 글자 단위로 그린다. 장식은 낱말의 기준선과 실제 폭을 따라가므로
// 언어가 바뀌어도 같은 사물과 같은 낱말이 한 덩어리로 읽힌다.
import { letter, kerning } from '../pen.mjs'
import { books } from '../books.mjs'
import { editions } from './editions.mjs'
import { decorate } from './marks.mjs'

const num = n => +n.toFixed(2)
const signs = '*~+^'
export const titleText = rows => rows.map(row => row.text.replace(/[*~+^]/g, '')).join(' ')

function drawRow(row, pen, lang, colors, y) {
  const en = lang === 'en'
  const flags = new Set()
  const glyphs = []
  let x = 0, prev = '', plain = ''
  for (const char of row.text) {
    if (signs.includes(char)) {
      if (flags.has(char)) flags.delete(char)
      else flags.add(char)
      continue
    }
    if (char === ' ') {
      x += en ? 30 : 23
      prev = ''
      continue
    }
    plain += char
    const g = letter(char, lang, pen, true)
    const factor = flags.has('+') ? 1.13 : flags.has('~') ? (en ? .76 : .75) : 1
    const w = g.advance * factor
    const ink = colors[flags.has('^') ? 2 : flags.has('*') ? 1 : 0]
    if (!ink) throw new Error('색이 지정되지 않은 글자 ' + row.text)
    if (en) x += kerning(prev, char) * factor
    const center = x + w / 2
    glyphs.push({char, g, ink, factor, center, w})
    x += w + (en ? 5.1 : 5.9)
    prev = char
  }
  if (flags.size) throw new Error('조판 기호를 확인하세요 ' + row.text)
  const width = x - (en ? 5.1 : 5.9)
  const amplitude = { brush: 2.3, round: 2.8, quill: 1.6, crayon: 3.4, nib: 1.8 }[pen]
  const shapes = glyphs.map((glyph, index) => {
    const {g, factor, center, ink} = glyph
    const t = center / width
    const curve = -4 * t * (1 - t) * row.arch - (t - .5) * row.rise
    const angle = Math.atan2(4 * (t * 2 - 1) * row.arch - row.rise, width) * 180 / Math.PI
    const roll = amplitude * Math.sin(2.2 * index + .15 * row.rise - .81)
    const shift = amplitude * Math.sin(2.77 * index + 1.08)
    const base = (en ? 89 : 62) * (1 - factor) + curve + shift
    glyph.y = base
    const turn = num(angle * .73 + roll)
    const skew = num(-g.slant * 49)
    const transform = `translate(${num(center)} ${num(base + 50 * factor)}) rotate(${turn}) scale(${num(factor * g.width)} ${factor}) skewX(${skew}) translate(${num(-g.advance / (2 * g.width))} -50)`
    glyph.outline = `<path transform="${transform}" d="${g.path}"/>`
    return `<g fill="#${ink}">${glyph.outline}</g>`
  }).join('')
  const transform = `translate(${num(row.x - width * row.size / 2)} ${num(y + row.dy)}) scale(${row.size})`
  return { transform, glyphs, plain, shapes, behind: [], above: [], patterns: [] }
}

function anchor(rows, word) {
  const key = word.replaceAll(' ', '')
  const row = rows.find(r => r.plain.includes(key))
  if (!row) throw new Error('장식 자리 없음 ' + key + ' ' + rows.map(r => r.plain))
  const start = row.plain.indexOf(key)
  const letters = row.glyphs.slice(start, start + key.length)
  const a = letters[0], b = letters.at(-1)
  const left = a.center - a.w / 2, right = b.center + b.w / 2
  return {row, letters, left, right, width: right - left}
}

function ornaments(rows, id, en, paper) {
  const definitions = []
  const find = (ko, eng) => anchor(rows, en ? eng : ko)
  const place = (part, art, along, y, scale = 1, rotation = 0, behind = false) => {
    const { row, left, width } = part
    const x = num(left + along * width)
    const rendered = `<g transform="translate(${x} ${y}) rotate(${rotation}) scale(${scale})">${art}</g>`
    row[behind ? 'behind' : 'above'].push(rendered)
  }
  const clip = (part, paint) => {
    const key = 'letters' + definitions.length
    definitions.push(`<clipPath id="${key}">${part.letters.map(g => g.outline).join('')}</clipPath>`)
    const design = paint(part.width, part.letters)
    part.row.patterns.push(`<g clip-path="url(#${key})"><g transform="translate(${num(part.left)} 0)">${design}</g></g>`)
  }
  decorate(id, { en, paper, find, place, clip })
  return definitions.join('')
}

// 같은 색지를 한 번 더 찍은 그늘과, 밝은 하늘 아래에서만 쓰는 얇은 종이 여백.
function edge(kind) {
  const radius = { cut: 5.8, frost: 4.6, plain: 0, sky: 0, light: 3.3 }[kind]
  const paper = kind === 'frost' ? '#f0faff' : '#fff5dd'
  const outline = radius ? `<feGaussianBlur in="SourceAlpha" stdDeviation="${num(radius * .76)}" result="soft"/>
    <feComponentTransfer in="soft" result="rim"><feFuncA type="linear" slope="10" intercept="-.63"/></feComponentTransfer>
    <feFlood flood-color="${paper}" result="paper"/>
    <feComposite in="paper" in2="rim" operator="in" result="edge"/>` : ''
  const alpha = radius ? 'rim' : 'SourceAlpha'
  return `<filter id="finish" x="-20%" y="-40%" width="140%" height="180%" color-interpolation-filters="sRGB">
    ${outline}
    <feOffset in="${alpha}" dx=".5" dy="2.2" result="lift"/>
    <feFlood flood-color="${kind === 'sky' ? '#08152b' : '#4d2519'}" flood-opacity="${kind === 'sky' ? .50 : .23}" result="shade"/>
    <feComposite in="shade" in2="lift" operator="in" result="shadow"/>
    <feMerge><feMergeNode in="shadow"/>${radius ? '<feMergeNode in="edge"/>' : ''}<feMergeNode in="SourceGraphic"/></feMerge>
  </filter>`
}

export function compose(id, lang, paper = false) {
  const book = editions[id]
  const en = lang === 'en'
  const colors = (paper && book.paper ? book.paper : book.inks).split(' ')
  const lines = book[lang]
  const pen = book.pen || books[id].pen
  let top = 0
  const rows = lines.map((line, index) => {
    if (index) {
      const prev = lines[index - 1]
      const gap = en && /[gjpqy]/.test(prev.text) ? 130 : 108
      top += prev.size * gap + 10
    }
    return drawRow(line, pen, lang, colors, top)
  })
  const defs = ornaments(rows, id, en, paper)
  const groups = rows.map(row => `<g transform="${row.transform}">${row.behind.join('')}${row.shapes}${row.patterns.join('')}${row.above.join('')}</g>`).join('')
  const kind = paper ? 'plain' : book.finish
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-650 -200 1300 700">
    <title>${titleText(lines)}</title><defs>${defs}${edge(kind)}</defs>
    <g id="ink" filter="url(#finish)">${groups}</g></svg>`
}
