(() => {
  const $ = id => document.getElementById(id)
  const shelf = $('shelf'), reader = $('detail')
  const library = new Map(TALES.map(tale => [tale.id, tale]))
  const books = Object.keys(titleBoxes).map(id => library.get(id))
  const state = { view: 'pair', surface: 'cover', lang: 'ko' }
  const text = t => state.lang === 'ko' ? t.title : t.en.title
  const thumbs = '../../../assets/thumbs/'
  let current = -1

  function picture(tale, fresh, large) {
    const id = tale.id
    const paper = state.surface === 'paper'
    const lang = state.lang === 'en' ? '_en' : ''
    const altInk = paper && paperColors.has(id) ? '_paper' : ''
    const source = fresh
      ? 'type/' + id + lang + altInk + '.webp'
      : thumbs + id + '_lt' + lang + '.webp'
    const frame = document.createElement('span')
    frame.className = 'picture'
    if (fresh) {
      const [x, y, w, h] = titleBoxes[id][lang ? 1 : 0]
      frame.style.cssText = '--x:' + x + '%;--y:' + y + '%;--w:' + w + '%;--h:' + h + '%'
    }
    function image(name, url) {
      const img = new Image()
      img.className = name
      img.alt = ''
      if (!large) img.loading = 'lazy'
      img.addEventListener('error', () => {
        $('problem').textContent = '그림을 열지 못했어요. ' + text(tale)
        $('problem').hidden = false
        frame.textContent = text(tale)
      }, { once: true })
      img.src = window.titleBundle ? window.titleBundle[url] : url
      frame.append(img)
    }
    if (!paper) image('art', thumbs + id + '_card.webp')
    image('type', source)
    return frame
  }

  function displayShelf() {
    Object.assign(document.body.dataset, state)
    const row = document.createDocumentFragment()
    books.forEach((tale, i) => {
      const btn = document.createElement('button')
      btn.className = 'pair'
      btn.dataset.id = tale.id
      btn.setAttribute('aria-label', text(tale) + ' 크게 비교하기')
      btn.setAttribute('aria-haspopup', 'dialog')
      if (state.view !== 'new') btn.append(picture(tale, false, false))
      if (state.view !== 'old') btn.append(picture(tale, true, false))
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
    $('spread').replaceChildren(...[false, true].map(fresh => {
      const figure = document.createElement('figure')
      const caption = document.createElement('figcaption')
      caption.textContent = fresh ? '새 글씨' : '기존 글씨'
      figure.append(picture(tale, fresh, true), caption)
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

  function choose(key, value) {
    if (!document.querySelector('input[name="' + key + '"][value="' + value + '"]')) return
    state[key] = value
    document.querySelector('input[name="' + key + '"][value="' + value + '"]').checked = true
    displayShelf()
    if (reader.open) openBook(current)
    else saveState()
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
  const params = new URLSearchParams(location.hash.slice(1))
  for (const input of document.querySelectorAll('input')) {
    if (input.value === params.get(input.name)) {
      input.checked = true
      state[input.name] = input.value
    }
  }
  $('count').textContent = books.length + '편'
  displayShelf()
  const index = books.findIndex(t => t.id === params.get('book'))
  if (index >= 0) openBook(index)
})()
