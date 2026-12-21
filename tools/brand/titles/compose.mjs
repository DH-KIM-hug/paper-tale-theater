import { books } from './books.mjs'
import { letter, kerning } from './pen.mjs'

export function titleText(lines) {
  return lines.map(line => line.text.replace(/[*~+]/g, '')).join(' ')
}

function arrange(line, lang, pen) {
  let accent = false, small = false, big = false, previous = '', x = 0
  const glyphs = []
  const en = lang === 'en'
  for (const char of line.text) {
    if (char === '*') { accent = !accent; continue }
    if (char === '~') { small = !small; continue }
    if (char === '+') { big = !big; continue }
    if (char === ' ') {
      previous = ''
      x += en ? 25 : 26
      continue
    }
    const glyph = letter(char, lang, pen)
    const size = big ? 1.1 : small ? (en ? .81 : .79) : 1
    const advance = glyph.advance * size
    if (en) x += kerning(previous, char) * size
    else if (previous && '와과을의'.includes(char)) x += 2.5
    else if (previous === '악' && char === '대') x += 3
    glyphs.push({ ...glyph, char, accent, size, x, advance })
    x += advance + (en ? 1.8 : 3.4)
    previous = char
  }
  if (accent || small || big) throw new Error('짝이 맞지 않는 조판 기호 ' + line.text)
  return { ...line, glyphs, length: x }
}

const num = n => +n.toFixed(2)
function drawLine(line, top, lang, inks, pen) {
  const { glyphs, size, length, arch, rise } = line
  const sway = { brush: 1.1, round: 1.3, quill: .7, crayon: 2.3, nib: .7 }[pen]
  const outline = glyphs.map((g, i) => {
    const x = g.x + .5 * g.advance
    const t = x / length
    const y = (lang === 'en' ? 90 : 66) * (1 - g.size) - 4 * t * (1 - t) * arch - (t - .5) * rise
    const angle = Math.atan2(4 * (t * 2 - 1) * arch - rise, length) * 180 / Math.PI
    const roll = sway * Math.sin(2.34 * i + .71)
    const shift = sway * Math.sin(3.12 * i + 1.1)
    const ink = inks[Number(g.accent)] || inks[0]
    return `<path fill="#${ink}" transform="translate(${num(x)} ${num(y + shift + 50 * g.size)}) rotate(${num(angle * .72 + roll)}) scale(${num(g.size * g.width)} ${g.size}) skewX(${num(-g.slant * 57)}) translate(${num(-g.advance / (2 * g.size * g.width))} -50)" d="${g.path}"/>`
  })
  return `<g transform="translate(${num(line.x - length * size / 2)} ${num(top)}) scale(${size})">${outline.join('')}</g>`
}

// 제목은 삽화와 독립된 글자다. 어두운 그림에서는 밝은 잉크로 바꿔 찍는다.
export function compose(id, lang = 'ko', surface = 'cover') {
  const book = books[id], en = lang === 'en'
  const palette = surface === 'paper' ? book.ink : book.sky || book.ink
  const inks = palette.split(' ')
  const lines = book[lang].map(row => arrange(row, lang, book.pen))
  let top = 0
  const body = lines.map((line, i) => {
    if (i) {
      const tails = en && /[gjpqy]/.test(lines[i - 1].text)
      top += (tails ? 126 : 103) * lines[i - 1].size + 10
    }
    return drawLine(line, top, lang, inks, book.pen)
  }).join('')
  const w = Math.ceil(Math.max(...lines.map(l => l.length * l.size + 2 * Math.abs(l.x))) + 72)
  const h = Math.ceil(top + lines.at(-1).size * (en ? 126 : 101)) + 72
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${-w / 2} -36 ${w} ${h}"><title>${titleText(book[lang])}</title><g id="ink">${body}</g></svg>`
}
