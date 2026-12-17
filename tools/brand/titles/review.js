(() => {
  const $ = id => document.getElementById(id)
  const shelf = $('shelf'), reader = $('detail')
  const library = new Map(TALES.map(tale => [tale.id, tale]))
  const books = Object.keys(illustratedBoxes).map(id => library.get(id))
  const variants = {
    old: { label: '기존 글씨' },
    new: { label: '손글씨', dir: 'type/', ext: '.webp', boxes: titleBoxes, dark: paperColors },
    illustrated: { label: '그림 글씨', dir: 'illustrated/', ext: '.svg', boxes: illustratedBoxes, dark: illustratedPaper },
  }
  const views = {
    pair: ['old', 'illustrated'],
    all: ['old', 'new', 'illustrated'],
    hand: ['old', 'new'],
    illustrated: ['illustrated'],
    new: ['new'],
    old: ['old'],
  }
  const defaults = { view: 'pair', surface: 'cover', lang: 'ko' }
  const state = { ...defaults }
  const text = t => state.lang === 'ko' ? t.title : t.en.title
  const thumbs = '../../../assets/thumbs/'
  let current = -1

  function picture(tale, key, large) {
    const id = tale.id
    const paper = state.surface === 'paper'
    const lang = state.lang === 'en' ? '_en' : ''
    const variant = variants[key]
    const altInk = paper && variant.dark?.has(id) ? '_paper' : ''
    const source = variant.dir
      ? variant.dir + id + lang + altInk + variant.ext
      : thumbs + id + '_lt' + lang + '.webp'
    const frame = document.createElement('span')
    frame.className = 'picture'
    if (variant.boxes) {
      const [x, y, w, h] = variant.boxes[id][lang ? 1 : 0]
      frame.style.cssText = '--x:' + x + '%;--y:' + y + '%;--w:' + w + '%;--h:' + h + '%'
    }
    function image(name, url) {
      const img = new Image()
      img.className = name
      img.alt = ''
      if (!large) img.loading = 'lazy'
      // iPad에서 잠깐 연결이 끊겼을 때에는 빠진 그림 하나만 다시 받는다.
      let retry = !window.titleBundle && /^https?:$/.test(location.protocol)
      img.onerror = () => {
        if (!img.isConnected) return
        if (retry) {
          retry = false
          img.src = url + '?retry=1'
          return
        }
        $('problem').textContent = '그림을 열지 못했어요. ' + text(tale)
        $('problem').hidden = false
        frame.textContent = text(tale)
      }
      img.src = window.titleBundle ? window.titleBundle[url] : url
      frame.append(img)
    }
    if (!paper) image('art', thumbs + id + '_card.webp')
    image('type', source)
    return frame
  }

  function displayShelf() {
    const keys = views[state.view]
    $('problem').hidden = true
    Object.assign(document.body.dataset, state, { panels: keys.length })
    const legend = document.createElement('div')
    for (const key of keys) {
      const span = document.createElement('span')
      span.textContent = variants[key].label
      legend.append(span)
    }
    $('key').replaceChildren(legend, legend.cloneNode(true), legend.cloneNode(true))
    const row = document.createDocumentFragment()
    books.forEach((tale, i) => {
      const btn = document.createElement('button')
      btn.className = 'pair'
      btn.dataset.id = tale.id
      btn.setAttribute('aria-label', text(tale) + ' 크게 비교하기')
      btn.setAttribute('aria-haspopup', 'dialog')
      for (const key of keys) btn.append(picture(tale, key, false))
      btn.onclick = () => openBook(i)
      row.append(btn)
    })
    shelf.replaceChildren(row)
  }

  function openBook(index) {
    current = (index + books.length) % books.length
    const tale = books[current]
    $('name').textContent = text(tale)
    $('name').lang = state.lang
    $('position').textContent = (current + 1) + ' / ' + books.length
    $('switchSurface').textContent = state.surface === 'cover' ? '글씨만' : '표지'
    $('switchLang').textContent = state.lang === 'ko' ? 'English' : '한국어'
    const keys = views[state.view]
    const comparison = state.view === 'new' ? views.hand : views.pair
    const spread = keys.length > 1 ? keys : comparison
    $('spread').replaceChildren(...spread.map(key => {
      const figure = document.createElement('figure')
      const caption = document.createElement('figcaption')
      caption.textContent = variants[key].label
      figure.append(picture(tale, key, true), caption)
      return figure
    }))
    if (!reader.open) reader.showModal()
    saveState()
  }

  function saveState() {
    const params = new URLSearchParams()
    if (reader.open) params.set('book', books[current].id)
    for (const key of Object.keys(state)) params.set(key, state[key])
    try { history.replaceState(null, '', '#' + params) } catch { /* 로컬 파일 미리보기 */ }
  }

  function syncControls() {
    $('view').value = state.view
    for (const input of document.querySelectorAll('header input')) {
      input.checked = input.value === state[input.name]
    }
  }

  function choose(key, value) {
    state[key] = value
    syncControls()
    displayShelf()
    if (reader.open) openBook(current)
    else saveState()
  }

  function restoreState() {
    const params = new URLSearchParams(location.hash.slice(1))
    Object.assign(state, defaults)
    for (const option of $('view').options) {
      if (option.value === params.get('view')) state.view = option.value
    }
    for (const input of document.querySelectorAll('header input')) {
      if (input.value === params.get(input.name)) state[input.name] = input.value
    }
    syncControls()
    displayShelf()
    const index = books.findIndex(t => t.id === params.get('book'))
    if (index >= 0) openBook(index)
    else if (reader.open) reader.close()
  }

  document.querySelector('header').addEventListener('change', e => choose(e.target.name, e.target.value))
  $('previous').onclick = () => openBook(current - 1)
  $('next').onclick = () => openBook(current + 1)
  $('switchLang').onclick = () => choose('lang', state.lang === 'ko' ? 'en' : 'ko')
  $('switchSurface').onclick = () => choose('surface', state.surface === 'paper' ? 'cover' : 'paper')
  $('close').onclick = () => reader.close()
  reader.addEventListener('click', e => {
    if (e.target === reader) reader.close()
  })
  reader.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') openBook(current - 1)
    if (e.key === 'ArrowRight') openBook(current + 1)
  })
  reader.addEventListener('close', () => {
    saveState()
    const card = shelf.children[current]
    card?.focus({ preventScroll: true })
    card?.scrollIntoView({ block: 'nearest' })
  })
  $('count').textContent = books.length + '편'
  window.addEventListener('hashchange', restoreState)
  restoreState()
})()
