(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const books = window.shelfBooks;
  const views = [...document.querySelectorAll('[data-view]')];
  const kinds = [...document.querySelectorAll('[data-kind]')];
  const dialog = document.querySelector('dialog');
  const key = 'paperTheater.letters.review7';
  const marks = new Set();
  let saved = true;
  try {
    const ids = JSON.parse(localStorage.getItem(key) || '[]');
    for (const {id} of books) if (ids.includes(id)) marks.add(id);
  } catch { saved = false; }
  const params = new URLSearchParams(location.hash.slice(1));
  let view = views.find(b=>b.dataset.view===params.get('view'))?.dataset.view || 'new';
  let only = params.has('marked') && marks.size>0;
  let book, kind, opener;
  const current = () => only ? books.filter(b=>marks.has(b.id)) : books;
  const number = b => String(books.indexOf(b)+1).padStart(2,'0');
  const descriptions = {
    new:'표지를 누르면 기존 글씨와 번갈아 볼 수 있어요.',
    pair:'같은 그림에 왼쪽은 기존 글씨, 오른쪽은 새 글씨를 얹었어요.',
    shelf:'아이패드 가로 책장과 같은 200 × 150 픽셀로 놓았어요.',
    ink:'새 글씨만 모았어요. 누르면 표지 위에서도 볼 수 있어요.'
  };
  const labels = {old:'기존 표지',new:'새 표지',ink:'글씨만'};

  function node(tag, attrs={}, ...content) {
    const elem=document.createElement(tag);
    for (const [name,value] of Object.entries(attrs)) elem.setAttribute(name,String(value));
    elem.append(...content);
    return elem;
  }
  function address() {
    if (!/^https?:$/.test(location.protocol)) return;
    const q = new URLSearchParams();
    if (view!=='new') q.set('view',view);
    if (only) q.set('marked','1');
    if (dialog.open && book) {
      q.set('book',book.id);
      if (kind!=='new') q.set('kind',kind);
    }
    history.replaceState(null,'', location.pathname+location.search+(q.toString() ? '#'+q : ''));
  }

  function frame(b, version, large=false) {
    const ink = version==='ink';
    const url = version==='old' ? 'assets/thumbs/'+b.id+'_lt.webp' : PTLettering.src(b.id,false);
    const asset = src => window.shelfAssets?.[src.split('?')[0]] || '../../../../'+src;
    const picture = node(large?'div':'button',{class:'cover '+version});
    if (!large) {
      picture.setAttribute('aria-label',b.title+' '+labels[version]+' 크게 보기');
      picture.setAttribute('aria-haspopup','dialog');
      picture.addEventListener('click',()=>open(b,version,picture));
    }
    if (!ink) picture.append(node('img',{class:'art',alt:'',src:asset('assets/thumbs/'+b.id+'_card.webp'),draggable:false}));
    const img = node('img',{class:'type',alt:large?b.title:'',src:asset(url),draggable:false});
    if (ink) {
      if (b.id==='kkultteok' || b.id==='ugly_duckling') picture.classList.add('sky');
      else if (b.id==='patjuk' || PTLettering.paperStyle(url)) picture.classList.add('night');
    } else img.style.cssText=PTLettering.cardStyle(url);
    picture.append(img);
    return picture;
  }
  function caption(b) {
    const button=node('button',{
      class:'mark','aria-label':b.title+' 다시 볼 책에 표시','aria-pressed':marks.has(b.id)
    }, $('keep').firstElementChild.cloneNode(true));
    button.onclick=()=>toggle(b);
    return node('div',{class:'caption'},node('span',{class:'num'},number(b)),node('h2',{},b.title),button);
  }
  function render() {
    views.forEach(el=>el.setAttribute('aria-pressed',el.dataset.view===view));
    const list=current();
    $('rows').className=view;
    $('rows').replaceChildren();
    for (const b of list) {
      const row=node('section',{id:'cover-'+b.id});
      if (view==='pair') {
        const pair=node('div',{class:'duo'});
        for (const v of ['old','new']) pair.append(node('figure',{},frame(b,v),node('figcaption',{},labels[v])));
        row.append(caption(b),pair,node('p',{class:'idea'},b.idea));
      } else row.append(frame(b,view==='ink'?'ink':'new'),caption(b));
      $('rows').append(row);
    }
    if (!list.length) $('rows').append(node('p',{class:'empty'},'아직 표시한 책이 없어요. 전체 표지에서 책갈피를 눌러 보세요.'));
    status();
    address();
  }
  function status() {
    $('count').textContent=marks.size;
    $('filter').setAttribute('aria-pressed',only);
    $('filter').setAttribute('aria-label',(only?'전체로 돌아가기':'다시 볼 책만 보기')+' · '+marks.size+'권');
    $('copy').hidden=!(only&&marks.size);
    $('summary').textContent=only ? '다시 볼 책 '+marks.size+'권　'+(saved?'이 브라우저에만 저장돼요.':'이 창을 닫으면 표시가 사라져요.') :
       '한글 표지 '+books.length+'권　'+descriptions[view];
  }
  function toggle(b) {
    if (marks.has(b.id)) marks.delete(b.id); else marks.add(b.id);
    try { localStorage.setItem(key,JSON.stringify([...marks])); } catch { saved=false; }
    if (dialog.open) $('keep').setAttribute('aria-pressed', marks.has(b.id));
    const mark=$('cover-'+b.id)?.querySelector('.mark');
    mark?.setAttribute('aria-pressed',marks.has(b.id));
    if (only&&!dialog.open) render(); else status();
  }
  function open(b,v,from) {
    book=b;
    kind=v;
    if (!dialog.open) {
      opener=from;
      dialog.showModal();
    }
    $('detail').textContent=number(b)+'　'+b.title;
    $('keep').setAttribute('aria-pressed',marks.has(b.id));
    $('preview').replaceChildren(frame(b,v,true));
    $('note').textContent=b.idea;
    kinds.forEach(el=>el.setAttribute('aria-pressed',el.dataset.kind===v));
    $('next').disabled=$('back').disabled=current().every(item=>item===book);
    address();
  }
  function advance(delta) {
    const list=current();
    if (!list.length) return;
    const index=books.indexOf(book);
    // 표시를 지우고도 이웃한 책으로 바로 이동할 수 있다.
    const next=delta>0 ? list.find(b=>books.indexOf(b)>index)||list[0] :
      [...list].reverse().find(b=>books.indexOf(b)<index)||list[list.length-1];
    open(next,kind);
  }
  for (const b of books) $('find').append(node('option',{value:b.id},number(b)+'　'+b.title));
  $('find').onchange=()=>{
    const target=books.find(b=>b.id===$('find').value);
    $('find').selectedIndex=0;
    if (!target) return;
    if (only&&!marks.has(target.id)) {only=false;render();}
    $('cover-'+target.id).scrollIntoView({block:'center'});
    open(target,view==='ink'?'ink':'new',$('find'));
  };
  $('filter').onclick=()=>{only=!only;render();window.scrollTo(0,0);};
  $('copy').onclick=async ()=>{
    const list=current().map(b=>number(b)+' '+b.title).join('\n');
    try {
      await navigator.clipboard.writeText(list);
      $('copy').textContent='복사했어요';
      setTimeout(()=>$('copy').textContent='책 목록 복사',1600);
    } catch { window.prompt('책 목록을 복사해 주세요.',list.replaceAll('\n',', ')); }
  };
  $('top').onclick=()=>window.scrollTo(0,0);
  views.forEach(el=>el.onclick=()=>{
    if (view===el.dataset.view) return;
    const first=[...$('rows').children].find(r=>r.getBoundingClientRect().bottom>document.querySelector('header').offsetHeight+40);
    const anchor=scrollY>100 ? first?.id : null;
    view=el.dataset.view;
    render();
    if (anchor) $(anchor)?.scrollIntoView({block:'start'}); else window.scrollTo(0,0);
  });
  $('back').onclick=()=>advance(-1);
  $('next').onclick=()=>advance(1);
  $('keep').onclick=()=>toggle(book);
  $('close').onclick=()=>dialog.close();
  dialog.onclose=()=>{
    if (only) render();
    const active=$('cover-'+book.id);
    if (active && !active.contains(opener)) {
      active.scrollIntoView({block:'center'});
      active.querySelector('.cover')?.focus({preventScroll:true});
    } else if (opener?.isConnected) opener.focus({preventScroll:true});
    else $('filter').focus({preventScroll:true});
    book=null;
    address();
  };
  dialog.addEventListener('keydown',e=>{
    if (e.key==='ArrowLeft'||e.key==='ArrowRight') {
      e.preventDefault();
      advance(e.key==='ArrowRight'?1:-1);
    }
  });
  dialog.onclick=e=>{
    const r=dialog.getBoundingClientRect();
    if(e.target===dialog && (e.clientX<r.x || e.clientX>r.right || e.clientY<r.y || e.clientY>r.bottom))dialog.close();
  };
  kinds.forEach(el=>el.onclick=()=>open(book,el.dataset.kind));
  let start;
  $('preview').onpointerdown=e=>{start=e.isPrimary ? [e.clientX,e.clientY] : null;};
  $('preview').onpointercancel=()=>{start=null;};
  $('preview').onpointerup=e=>{
    if (!start) return;
    const dx=e.clientX-start[0],dy=e.clientY-start[1];
    start=null;
    if (Math.abs(dx)>50&&Math.abs(dx)>1.5*Math.abs(dy)) advance(dx<0?1:-1);
  };
  render();
  const chosen=current().find(b=>b.id===params.get('book'));
  if (chosen) open(chosen,kinds.find(el=>el.dataset.kind===params.get('kind'))?.dataset.kind||'new');
})();
