// 표지용 글씨의 펜촉. 글자 중심선 위를 따라 움직일 때 방향과 필압에 따라
// 양쪽 가장자리를 그린다. 글자의 끝과 굽은 부분은 먹이 살짝 더 남는다.
import { hangul, displayHangul } from './hangul.mjs'
import { latin, kern } from './latin.mjs'

const pens = {
  // 굵기, 세로·가로 획의 대비, 펜을 기울이는 정도, 붓을 떼는 힘, 글자 폭
  brush:  [13.4, .22, .032, .27, 1.00],
  round:  [14.3, .07, .015, .10, 1.02],
  quill:  [12.3, .24, .075, .21,  .94],
  crayon: [14.5, .10, .045, .14,  .96],
  nib:    [13.2, .15, .004, .18,  .93],
}
const fine = new Set('할핼헨탉찾별렐흥숲형베팥술젤텔짱혜물북름')
const wide = new Set('이아사소오자그니기구나무리토')
const round = v => Number(v.toFixed(1))
const xy = (x, y) => round(x) + ' ' + round(y)

function strokes(d) {
  const parts = d.match(/[MLQC]|-?\d+(?:\.\d+)?/g)
  const lines = []
  let k = 0, points
  const take = () => [Number(parts[k++]), Number(parts[k++])]
  while (k < parts.length) {
    const mode = parts[k++]
    if (mode === 'M') {
      points = [take()]
      lines.push(points)
      continue
    }
    const n = { L: 1, Q: 2, C: 3 }[mode]
    if (!n) throw new Error('지원하지 않는 획 ' + d)
    const controls = [points.at(-1), ...Array.from({ length: n }, take)]
    let length = 0
    for (let j = 1; j <= n; j++) {
      length += Math.hypot(controls[j][0] - controls[j - 1][0], controls[j][1] - controls[j - 1][1])
    }
    const count = Math.max(1, Math.ceil(length / (n === 1 ? 11 : n === 2 ? 6 : 4)))
    for (let j = 1; j <= count; j++) {
      const t = j / count
      let c = controls
      while (c.length > 1) {
        c = c.slice(1).map(([x, y], p) => [c[p][0] * (1 - t) + x * t, c[p][1] * (1 - t) + y * t])
      }
      points.push(c[0])
    }
  }
  // ㄹ과 ㅌ의 꺾이는 곳에서 펜촉이 잘려 보이지 않도록 모서리를 둥글게 잇는다.
  const runs = []
  for (const line of lines) {
    let start = 0
    for (let j = 1; j < line.length - 1; j++) {
      const [a, b] = line[j - 1], [x, y] = line[j], [c, d] = line[j + 1]
      const cosine = ((x - a) * (c - x) + (y - b) * (d - y)) /
        (Math.hypot(x - a, y - b) * Math.hypot(c - x, d - y))
      if (cosine < .66) {
        runs.push(line.slice(start, j + 1))
        start = j
      }
    }
    runs.push(line.slice(start))
  }
  return runs
}

function ink(points, width, contrast, release) {
  const length = [0]
  for (let j = 1; j < points.length; j++) {
    length.push(length[j - 1] + Math.hypot(points[j][0] - points[j - 1][0], points[j][1] - points[j - 1][1]))
  }
  const total = length.at(-1)
  const left = [], right = []
  let r0, r1
  for (let j = 0; j < points.length; j++) {
    const [x, y] = points[j]
    const [a, b] = points[Math.max(0, j - 1)]
    const [c, d] = points[Math.min(points.length - 1, j + 1)]
    const distance = Math.hypot(c - a, d - b) || 1
    const nx = (d - b) / distance, ny = (a - c) / distance
    const t = length[j] / total
    const pressure = 1 + .07 * Math.sin(5.2 * t + .5) - release * t ** 5
    const radius = width * .5 * (total <= 3 ? 1.23 : pressure * (1 + contrast * (nx * nx - ny * ny + nx * ny)))
    if (!j) r0 = radius
    r1 = radius
    left.push(xy(x + nx * radius, y + ny * radius))
    right.push(xy(x - nx * radius, y - ny * radius))
  }
  const cap = r => 'A' + xy(r, r) + ' 0 0 1 '
  return 'M' + left.join(' ') + cap(r1) + right.reverse().join('L') + cap(r0) + left[0] + 'Z'
}

// 글자와 펜이 같으면 윤곽도 같다. 수백 개의 표지를 만들 때 다시 그리지 않는다.
const cache = new Map()
export function letter(char, lang, pen, display = false) {
  const key = lang + ':' + pen + ':' + char + ':' + display
  if (cache.has(key)) return cache.get(key)
  const en = lang === 'en'
  const data = (en ? latin : display ? displayHangul : hangul)[char]
  if (!data) throw new Error('글자가 없습니다 ' + key)
  const [size, contrast, slant, release, width] = pens[pen]
  const weight = en ? 1.04 : '빨황'.includes(char) ? .7 : fine.has(char) ? .8 : wide.has(char) ? 1.04 : .92
  // 표지의 큰 제목은 공간이 넉넉한 글자만 더 굵게 쓴다.
  let nib = size * weight, proportion = width
  if (display) {
    const thin = fine.has(char) || '골곱달놀락란람랑부밤백준콘콩젤을일호항'.includes(char)
    const narrow = '갚공과까끼녀데동돼된루맨멘베생설속순염와완왕운윈잠장전정제지차치타탕텔푼해'.includes(char)
    const thickness = en ? ('aeBgmw'.includes(char) ? 17.3 : 18.65)
      : '빨황흥'.includes(char) ? 11.15
      : thin ? 13.5 : narrow ? 14.85 : wide.has(char) ? 19.3 : 17.1
    nib = thickness * ({ round: 1.065, crayon: 1.035, brush: 1.01, quill: .98, nib: 1.02 })[pen]
    proportion *= en ? 1.08 : 1.02
  }
  const path = strokes(data.path).map(line => ink(line, nib, contrast * (display ? .8 : 1), release * (display ? .72 : 1))).join('')
  const shape = { width: proportion, advance: data.advance * proportion, slant, path }
  cache.set(key, shape)
  return shape
}

export function kerning(first, second) {
  return kern[first + second] || 0
}
