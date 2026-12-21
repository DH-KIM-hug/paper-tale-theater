(() => {
  'use strict';
  const books = [
    {
      id: 'patjuk',
      title: ['팥죽할멈과 호랑이', 'The Tiger and the Red Bean Porridge'],
      previousPlace: [[49, 4, 70, 36.3], [45.8, 3.9, 69, 23]],
      place: [[48.4, 3.6, 71, 39.3], [45.4, 3.2, 70, 22]],
      copy: [
        '‘과’에서 잠깐 숨을 고르고, 커다란 ‘호랑이’가 성큼 앞으로 나와요.',
        '작은 THE와 AND THE 사이에서 TIGER가 등을 둥글게 세웠어요.'
      ]
    },
    {
      id: 'rapunzel',
      title: ['라푼젤', 'Rapunzel'],
      previousPlace: [[33.7, 5, 47, 43], [38.1, 6.2, 54, 30]],
      place: [[35.2, 6.1, 47.5, 37.5], [39.5, 5.5, 55.7, 26]],
      copy: [
        '‘라’의 긴 세로획이 부드럽게 감기고, ‘푼’과 ‘젤’의 받침 끝이 살짝 들려요.',
        'R의 다리와 p의 긴 세로획이 차례로 내려와 머리카락처럼 휘어져요.'
      ]
    },
    {
      id: 'red_car',
      title: ['나의 빨간 자동차', 'My Red Car'],
      previousPlace: [[50, 3.5, 63, 36.5], [50, 3.7, 63, 36]],
      place: [[50, 3.6, 64, 35.2], [50, 3.6, 61, 35.6]],
      copy: [
        '‘빨간’에만 차체 색을 썼어요. 둥근 ‘자동차’ 세 글자가 언덕을 살짝 넘어가요.',
        '조그만 My에서 시작해 커다란 Car까지, 글자가 둥근 차 지붕을 따라 이어져요.'
      ]
    }
  ];
  const byId = id => document.getElementById(id);
  const shelf = byId('books');
  const dialog = byId('detail');
  const src = file => window.titleAssets?.[file] || file;
  const thumb = file => src('../../../../assets/thumbs/' + file + '.webp');
  const labels = { old: '앱 표지', plain: '직전 시안', proposed: '새 표지', solid: '글씨만' };
  const initialView = () => {
    const name = location.hash.slice(1);
    return ['pair', 'revision', 'shelf', 'ink'].includes(name) ? name : 'proof';
  };
  let lang = 0, mode = initialView();
  let current = 0, vertical = false, compareWith = 'old';

  function cover(index, kind, enlarge = true) {
    const book = books[index];
    const custom = kind === 'proposed' || kind === 'plain';
    const alt = vertical && !lang && book.id === 'rapunzel' && kind !== 'old';
    const suffix = lang ? '_en' : alt ? '_vertical' : '';
    const name = (kind === 'plain' ? 'plain-' : '') + book.id + suffix + (kind === 'solid' ? '_solid' : '');
    const mark = kind === 'old' ? thumb(book.id + '_lt' + suffix) : src('letters/' + name + '.svg');
    const prior = kind === 'plain';
    const place = prior && book.previousPlace ? book.previousPlace : book.place;
    const [x, top, w, h] = alt ? (prior ? [26, 5, 26, 89] : [25.5, 6.2, 26.5, 86]) : place[lang];
    const pos = custom ? `--x:${x}%;--top:${top}%;--w:${w}%;--h:${h}%` : '';
    const tag = enlarge ? 'button' : 'div';
    const attrs = enlarge ? `data-cover="${index}" data-kind="${kind}" aria-label="${book.title[lang]} ${labels[kind]} 크게 비교하기"` : '';
    const image = kind === 'solid' ? '' : `<img class="art" src="${thumb(book.id + '_card')}" alt="">`;
    return `<${tag} class="cover ${kind}" ${attrs} style="${pos}">${image}<img class="mark" src="${mark}" alt="${book.title[lang]}"></${tag}>`;
  }

  function spread(index, enlarge = true) {
    const standard = mode === 'ink' ? 'solid' : mode === 'revision' ? 'plain' : 'old';
    const kinds = [mode === 'shelf' ? compareWith : standard, 'proposed'];
    return kinds.map(k => `<div><div class="sub">${labels[k]}</div>${cover(index, k, enlarge)}</div>`).join('');
  }

  function render() {
    shelf.dataset.view = mode === 'revision' ? 'pair' : mode;
    document.querySelectorAll('[data-lang],nav [data-view]').forEach(el => {
      const on = el.hasAttribute('data-lang') ? el.dataset.lang === (lang ? 'en' : 'ko') : el.dataset.view === mode;
      el.setAttribute('aria-pressed', String(on));
    });
    shelf.innerHTML = books.map((book, i) => {
      const heading = `<div class="name"><span class="number">0${i + 1}</span><h2 lang="${lang ? 'en' : 'ko'}">${book.title[lang]}</h2></div>`;
      if (mode === 'shelf') {
        const examples = ['proposed', 'old', 'plain'].map(kind =>
          `<div><div class="sub">${labels[kind]}</div>${cover(i, kind)}</div>`
        ).join('');
        return `<article class="book" aria-label="${book.title[lang]}">${examples}</article>`;
      }
      const toggle = !lang && book.id === 'rapunzel'
        ? `<button type="button" class="switch">${vertical ? '가로로' : '세로로'} 배치해 보기</button>` : '';
      const intro = `<p class="copy">${book.copy[lang]}</p>${toggle}`;
      const layout = mode === 'pair' || mode === 'revision'
        ? heading + `<div class="both">${spread(i)}</div>` + intro
        : mode === 'ink' ? cover(i, 'solid') + heading + intro
        : cover(i, 'proposed') + heading + intro + `<div class="secondary"><div>글씨만</div>${cover(i, 'solid')}</div>`;
      return `<article class="book">${layout}</article>`;
    }).join('');
  }

  function show(index) {
    current = (index + books.length) % books.length;
    byId('book-title').textContent = books[current].title[lang];
    byId('spread').innerHTML = spread(current, false);
    if (!dialog.open) dialog.showModal();
  }

  document.querySelectorAll('header button').forEach(button => {
    button.onclick = () => {
      if (button.dataset.lang) lang = Number(button.dataset.lang === 'en');
      if (button.dataset.view) {
        mode = button.dataset.view;
        if (location.protocol === 'http:' || location.protocol === 'https:') {
          const hash = mode === 'proof' ? '' : '#' + mode;
          history.replaceState(null, '', location.pathname + location.search + hash);
        }
      }
      render();
    };
  });
  shelf.onclick = event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.classList.contains('switch')) {
      vertical = !vertical;
      render();
      shelf.querySelector('.switch').focus({ preventScroll: true });
    } else if (button.hasAttribute('data-cover')) {
      compareWith = button.dataset.kind === 'plain' ? 'plain' : 'old';
      show(Number(button.dataset.cover));
    }
  };
  byId('prev').onclick = () => show(current - 1);
  byId('next').onclick = () => show(current + 1);
  byId('close').onclick = () => dialog.close();
  dialog.onkeydown = event => {
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  };
  dialog.onclick = event => {
    if (event.target !== dialog) return;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
  };
  window.addEventListener('hashchange', () => {
    if (dialog.open) dialog.close();
    mode = initialView();
    render();
  });
  render();
})();
