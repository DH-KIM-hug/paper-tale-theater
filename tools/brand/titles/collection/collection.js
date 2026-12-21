(() => {
  'use strict';
  const books = window.proofBooks;
  const byId = id => document.getElementById(id);
  const catalogue = new Map(books.map(b => [b.id,b]));
  const ids = buttons => Array.from(buttons, el => el.dataset.mode);
  const modes = ids(document.querySelectorAll('[data-mode]'));
  const visible = books.filter(b => !b.studyOnly);
  const drafts = books.filter(b => b.studyOnly);
  // Open with contrasting letter shapes, then follow the app's catalogue order.
  const opening = ['kkultteok','cinderella','lion_mouse','bremen','little_mermaid','turnip'];
  const rank = b => opening.includes(b.id) ? opening.indexOf(b.id) : opening.length;
  const fresh = visible.filter(b => !b.sample).sort((a,b)=>rank(a)-rank(b));
  const first = visible.filter(b => b.sample);
  const kinds = { old:'기존 글씨', proposed:'새 글씨' };
  const languageName = { ko:'한글', en:'영어' };
  const sections = new Map();
  const group = (key, name, list) => {
    if (list.length) sections.set(key, { name, list });
  };
  // Start with the newly lettered covers. Keep the three earlier proofs together.
  group('all','전체',[...fresh,...first]);
  group('fresh','새로 만든',fresh);
  group('sample','앞서 본',first);
  for (const [key,name] of Object.entries({
    aesop:'이솝 우화', korean:'한국 전래', world:'외국 전래', original:'창작 동화',
    animal:'동물 동화', princess:'공주 동화', christmas:'크리스마스'
  })) group(key,name,visible.filter(b => b.origin === key || b.also.includes(key)));
  group('study','출시 보류',drafts);

  const spread = byId('spread'), choices = byId('choices'), shelf = byId('books');
  const storageKey = 'paper.cover-comparison.20261220';
  let lang, mode, section, active, saved = {}, stored = true;
  try {
    const data = JSON.parse(localStorage.getItem(storageKey) || '{}');
    for (const [key,value] of Object.entries(data)) {
      const [l,id] = key.split('/');
      if (key===l+'/'+id && Object.hasOwn(languageName,l) && catalogue.has(id) && Object.hasOwn(kinds,value)) {
        saved[key] = value;
      }
    }
  } catch { stored = false; }

  const el = (name, attrs = {}, children = []) => {
    const item = document.createElement(name);
    for (const [k,v] of Object.entries(attrs)) item.setAttribute(k,v);
    item.append(...children);
    return item;
  };
  const icon = name => {
    const s = document.createElementNS('http://www.w3.org/2000/svg','svg');
    s.setAttribute('class','icon');
    s.setAttribute('aria-hidden','true');
    const use = document.createElementNS(s.namespaceURI, 'use');
    use.setAttribute('href','#'+name);
    s.append(use);
    return s;
  };
  const nameOf = (book,l=lang) => l === 'ko' ? book.title : book.english;
  const label = (key) => sections.get(key).name+' '+sections.get(key).list.length+'권';
  const currentBooks = () => sections.get(section).list;
  const pressed = (btn,on) => btn.setAttribute('aria-pressed', String(on));
  const assets = window.proofAssets;
  const source = (book,kind) => {
    const ext = lang === 'en' ? '_en' : '';
    const file = book.id + (kind === 'art' ? '_card.webp' :
      kind === 'old' ? '_lt'+ext+'.webp' : ext+(kind==='ink'?'_solid':'')+'.svg');
    if (assets) return assets[file];
    if (file.endsWith('webp')) return '../../../../assets/thumbs/'+file;
    return (book.sample?'../cover-study/':'')+'letters/'+file;
  };
  const keyOf = book => lang+'/'+book.id;
  const status = txt => { byId('status').textContent = txt; };
  for (const id of ['languages','spread-languages']) {
    const controls = byId(id);
    controls.className = 'languages';
    controls.setAttribute('role','group');
    controls.setAttribute('aria-label','제목 언어');
    for (const [key,title] of [['ko','한글'],['en','English']]) {
      controls.append(el('button',{'data-lang':key,lang:key},[title]));
    }
  }
  for (const key of sections.keys()) byId('section').add(new Option(label(key),key));

  function updateHash() {
    if (!/^https?:$/.test(location.protocol)) return;
    const data = new URLSearchParams();
    if (lang !== 'ko') data.set('lang',lang);
    if (mode !== 'pair') data.set('view',mode);
    if (section !== 'all') data.set('group',section);
    if (spread.open) data.set('book',active.id);
    history.replaceState(null,'',location.pathname+location.search+(data.toString()?'#'+data:''));
  }

  function readHash() {
    const hash = location.hash.slice(1);
    const data = new URLSearchParams(hash);
    lang = data.get('lang') === 'en' ? 'en' : 'ko';
    const view = data.get('view') || hash;
    mode = modes.includes(view) ? view : 'pair';
    const group = data.get('group') || hash;
    section = sections.has(group) ? group : 'all';
    const book = catalogue.get(data.get('book'));
    if (choices.open) choices.close();
    if (spread.open && !book) spread.close();
    if (book && !currentBooks().includes(book)) section = book.studyOnly ? 'study' : 'all';
    redraw();
    if (book) enlarge(book);
  }

  function cover(book, kind, large) {
    const flat = kind === 'ink';
    const plate = el(large?'div':'button',{class:'plate '+kind});
    if (!large) {
      plate.dataset.open = book.id;
      plate.setAttribute('aria-haspopup','dialog');
      plate.setAttribute('aria-label',nameOf(book)+' '+(kinds[kind]||'글씨')+' 크게 비교하기');
    }
    const img = (type, alt) => el('img',{class:type,alt,
      loading:large?'eager':'lazy',draggable:'false',decoding:'async',src:source(book,type)});
    if (!flat) plate.append(img('art',''));
    const mark = img(kind,large?nameOf(book):'');
    mark.className = 'mark';
    if (kind==='proposed') {
      const [x,y,w,h] = book.place[lang==='ko'?0:1];
      for (const [k,v] of Object.entries({x,y,w,h})) mark.style.setProperty('--'+k,v+'%');
    }
    plate.append(mark);
    return plate;
  }

  function pair(book, large = false) {
    return Object.entries(kinds).map(([kind,caption]) => {
      const choice = el('button',{class:'pick','data-choose':book.id,'data-kind':kind,
        'aria-label':nameOf(book)+' '+caption+' 선택'},[icon('tick'),caption]);
      pressed(choice,saved[keyOf(book)]===kind);
      return el('div',{class:'option'},[cover(book,kind,large),choice]);
    });
  }

  function article(book) {
    const both = mode==='pair'||mode==='shelf';
    const title = el('button',{'data-open':book.id,'aria-haspopup':'dialog',
      'aria-label':nameOf(book)+' 크게 비교하기'},[
      el('span',{lang},[nameOf(book)]),icon('zoom')
    ]);
    const art = both ? el('div',{class:'duo'},pair(book)) : cover(book,mode==='ink'?'ink':'proposed');
    return el('article',{'data-id':book.id},[el('h2',{},[title]),art]);
  }

  function redraw() {
    document.querySelectorAll('[data-lang]').forEach(b=>pressed(b,b.dataset.lang===lang));
    document.querySelectorAll('[data-mode]').forEach(b=>pressed(b,b.dataset.mode===mode));
    byId('section').value = section;
    byId('section-name').textContent = label(section);
    const jump = byId('jump');
    jump.replaceChildren(new Option('책 찾기',''));
    for (const b of currentBooks()) jump.add(new Option(nameOf(b),b.id));
    const guide = {
      pair:'표지를 눌러 크게 보고, 아래에서 글씨를 골라 보세요.',
      shelf:'아이패드 책장 크기예요. 한 장에 가로 200픽셀, 세로 150픽셀이에요.',
      new:'새 글씨를 올린 표지예요. 표지를 누르면 기존 글씨와 나란히 볼 수 있어요.',
      ink:'색을 뺀 새 글씨예요. 글씨를 누르면 표지에서 비교할 수 있어요.'
    };
    byId('instruction').textContent = section==='study' ?
      '출시를 미룬 동화예요. 앱 책장에는 보이지 않아요.' : guide[mode];
    shelf.dataset.view = mode;
    shelf.classList.toggle('solo',currentBooks().length===1);
    shelf.replaceChildren(...currentBooks().map(article));
    byId('count').textContent = Object.keys(saved).length;
  }

  function enlarge(book) {
    active = book;
    const list = currentBooks();
    byId('title').textContent = nameOf(book);
    byId('title').lang = lang;
    byId('position').textContent = list.length>1 ?
      (list.indexOf(book)+1)+' / '+list.length : (book.studyOnly?'출시 보류':'');
    byId('big').replaceChildren(...pair(book,true));
    byId('idea').textContent = lang==='ko'?book.idea:'';
    for (const name of ['previous','next']) byId(name).disabled = list.length===1;
    if (!spread.open) spread.showModal();
    spread.scrollTop = 0;
    updateHash();
  }
  function turn(diff) {
    const list = currentBooks();
    if (list.length>1) enlarge(list[(list.indexOf(active)+diff+list.length)%list.length]);
  }
  function choose(id, kind) {
    const book = catalogue.get(id), k = keyOf(book);
    if (saved[k] === kind) delete saved[k];
    else saved[k] = kind;
    try {
      localStorage.setItem(storageKey, JSON.stringify(saved));
      stored = true;
    } catch { stored = false; }
    document.querySelectorAll('[data-choose]').forEach(btn=>{
      if (btn.dataset.choose===id) pressed(btn,saved[k]===btn.dataset.kind);
    });
    byId('count').textContent = Object.keys(saved).length;
    status(nameOf(book)+' '+(saved[k]?kinds[saved[k]]+' 선택':'선택 해제'));
  }

  function selected() {
    return ['ko','en'].flatMap(l => books.filter(b=>saved[l+'/'+b.id]).map(b=>({
      book:b, l, kind:saved[l+'/'+b.id], title:nameOf(b,l)+(b.studyOnly?' (출시 보류)':'')
    })));
  }

  function summary() {
    const picks = selected();
    const target = byId('summary');
    target.replaceChildren();
    byId('storage').textContent = stored ?
      '선택한 내용은 이 브라우저에만 저장돼요.' : '지금은 창을 닫으면 선택이 사라져요. 목록을 파일로 저장해 주세요.';
    byId('review-help').hidden = !picks.length;
    byId('save-txt').disabled = !picks.length;
    if (!picks.length) {
      target.append(el('p',{class:'empty'},['표지 아래에서 기존 글씨나 새 글씨를 고르면 여기에 모여요.']));
    }
    for (const l of ['ko','en']) {
      const entries = picks.filter(p=>p.l===l);
      if (!entries.length) continue;
      target.append(el('h3',{},[languageName[l]+' '+entries.length+'권']));
      for (const {book,kind,title} of entries) {
        const line = el('button',{class:'line', 'data-review':book.id,'data-l':l},[
          el('span',{lang:l},[title]),el('span',{class:kind},[kinds[kind]])
        ]);
        target.append(line);
      }
    }
    choices.showModal();
    choices.scrollTop = 0;
  }

  byId('save-txt').onclick = () => {
    const rows = selected().map(p=>[languageName[p.l],p.title,kinds[p.kind]].join('\t'));
    const out = new Blob(['\uFEFF동화 표지 비교\n\n언어\t제목\t선택\n'+rows.join('\n')+'\n'],
      {type:'text/plain;charset=utf-8'});
    const link = el('a',{href:URL.createObjectURL(out),download:'동화 표지 선택.txt'});
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),5000);
  };

  function switchView() {
    const area = byId('mast').getBoundingClientRect().bottom;
    const near = Array.from(shelf.children).find(a=>a.getBoundingClientRect().bottom>area+28);
    const retain = near && scrollY>area && currentBooks().some(b=>b.id===near.dataset.id);
    redraw();
    if (retain) shelf.querySelector('[data-id="'+near.dataset.id+'"]').scrollIntoView();
    else window.scrollTo(0,0);
    if (spread.open) enlarge(active);
    else updateHash();
  }
  document.addEventListener('click',event=>{
    const btn=event.target.closest('button');
    if (!btn) return;
    const d = btn.dataset;
    if (d.lang && d.lang!==lang) { lang=d.lang; switchView(); }
    if (d.mode && d.mode!==mode) { mode=d.mode; switchView(); }
    if (d.open) enlarge(catalogue.get(d.open));
    if (d.choose) choose(d.choose,d.kind);
    if (d.review) {
      const book = catalogue.get(d.review);
      choices.close();
      lang = d.l;
      if (!currentBooks().includes(book)) section = book.studyOnly?'study':'all';
      redraw();
      enlarge(book);
    }
    if (btn.classList.contains('close')) btn.closest('dialog').close();
  });
  byId('section').onchange = e => {
    section = e.target.value;
    redraw();
    window.scrollTo(0,0);
    updateHash();
  };
  byId('jump').onchange = e => {
    const book = catalogue.get(e.target.value);
    e.target.value = '';
    if (book) enlarge(book);
  };
  byId('next').onclick = ()=>turn(1);
  byId('previous').onclick = ()=>turn(-1);
  byId('saved').onclick = summary;
  byId('up').onclick = ()=>{ window.scrollTo(0,0); byId('mast').querySelector('button').focus(); };
  spread.onkeydown = event => {
    if (event.key==='ArrowRight') turn(1);
    if (event.key==='ArrowLeft') turn(-1);
  };
  spread.onclose = updateHash;
  for (const dialog of [spread,choices]) {
    dialog.onclick = e => {
      if (e.target!==dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dialog.close();
    };
  }
  window.addEventListener('hashchange',readHash);
  readHash();
})();
