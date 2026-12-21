(() => {
  'use strict';
  const $ = id=>document.getElementById(id);
  const rows = $('rows'), closer = $('closer');
  const list = window.storyList.map(entry=>({...window.proofBooks.find(b=>b.id===entry.id),...entry}));
  const modes = [...document.querySelectorAll('[data-mode]')];
  const layouts = {
    compare:'표지를 누르면 크게 볼 수 있어요. 같은 그림에 제목만 바꿨어요.',
    only:'새로 만든 한글 표지 여섯 권이에요. 표지를 누르면 다른 안과 번갈아 볼 수 있어요.',
    shelf:'아이패드 책장처럼 가로 200픽셀, 세로 150픽셀로 놓았어요.',
    ink:'삽화를 걷어 내고 글씨만 모았어요. 글씨를 누르면 표지 위에서 볼 수 있어요.'
  };
  let mode='compare', selected=0, book, kind;
  const current = b=>b.drawings[b.drawings.length>1 ? selected : 0];
  const label = item=>item==='app'?'기존 표지':item==='last'?'지난 시안':'이번 시안';
  const file = (b,item)=>{
    let folder='../../../../assets/thumbs/', name;
    if (item==='art') name=b.id+'_card.webp';
    else if (item==='app') name=b.id+'_lt.webp';
    else if (item==='last') {
      name=b.id+'.svg';
      folder=b.sample?'../cover-study/letters/':'../collection/letters/';
    } else {
      name=window.storyLetters[current(b)[0]][0];
      folder='letters/';
    }
    // Prefix with the item type because a past and a new title can have identical filenames.
    return window.storyAssets ? window.storyAssets[item+'/'+name] : folder+name;
  };
  function node(tag,attrs={},...content) {
    const elem=document.createElement(tag);
    for (const [key,value] of Object.entries(attrs)) elem.setAttribute(key,String(value));
    elem.append(...content);
    return elem;
  }
  function panel(b,item,large=false) {
    const blank=!large&&mode==='ink';
    const card=node(large?'div':'button',{class:'cover '+item+(blank?' ink':'')});
    if (!large) {
      card.setAttribute('aria-label',b.title+' '+label(item)+' 크게 보기');
      card.setAttribute('aria-haspopup','dialog');
      card.onclick=()=>open(b,item);
    }
    if (!blank) card.append(node('img',{src:file(b,'art'),class:'art',alt:'',draggable:false}));
    const img=node('img',{src:file(b,item),class:'mark',alt:large?b.title:'',draggable:false});
    if (!blank) {
      const [x,y,w,h] = item==='app' ? [50,3,84,36] : item==='last' ? b.place[0] :
          window.storyLetters[current(b)[0]].slice(1);
      Object.entries({x,y,w,h}).forEach(([key,n])=>img.style.setProperty('--'+key,n+'%'));
    }
    card.append(img);
    return card;
  }
  function updateURL() {
    if (!/^https?:$/.test(location.protocol)) return;
    const params=new URLSearchParams();
    if (mode!=='compare') params.set('view',mode);
    if (selected) params.set('pigs','village');
    if (closer.open) {
      params.set('book',book.id);
      if (kind!=='new') params.set('cover',kind);
    }
    history.replaceState(null,'',location.pathname+location.search+(String(params)?'#'+params:''));
  }
  function option(text,pressed,handler) {
    const b=node('button',{'aria-pressed':pressed},text);
    b.onclick=handler;
    return b;
  }
  function row(b) {
    const header=node('div',{class:'title'},node('h2',{},b.title));
    if(b.drawings.length>1) {
      const variants=node('div',{class:'variants',role:'group','aria-label':b.title+' 새 글씨'});
      b.drawings.forEach((v,i)=>{
        const btn=option(v[1],i===selected,()=>{
          if(i===selected) return;
          selected=i;
          const replacement=row(b);
          section.replaceWith(replacement);
          replacement.querySelector('button[aria-pressed=true]').focus({preventScroll:true});
          updateURL();
        });
        variants.append(btn);
      });
      header.append(variants);
    }
    const group=node('div',{class:'group'});
    const items=mode==='compare'||mode==='shelf'?['app','last','new']:['new'];
    for (const item of items) {
      const fig=node('figure',{class:'frame-'+item},panel(b,item));
      if (items.length>1) fig.append(node('figcaption',{},label(item)));
      group.append(fig);
    }
    const section=node('section',{'data-id':b.id},header,group,node('p',{class:'idea'},current(b)[2]));
    return section;
  }
  function draw() {
    for (const btn of modes) btn.setAttribute('aria-pressed',String(btn.dataset.mode===mode));
    $('tip').textContent=layouts[mode];
    rows.dataset.layout=mode;
    rows.replaceChildren(...list.map(row));
  }
  function open(nextBook,version) {
    book=nextBook;
    kind=version;
    $('name').textContent=book.title;
    $('preview').replaceChildren(panel(book,kind,true));
    const choices=$('switches');
    const views=[['app','기존 표지'],['last','지난 시안'],...book.drawings.map(v=>['new',book.drawings.length===1?'이번 시안':v[1]])];
    const focus=choices.contains(document.activeElement);
    choices.replaceChildren(...views.map(([value,caption],n)=>option(caption,
      kind===value&&(value!=='new'||book.drawings.length===1||selected===n-2),()=>{
        if(n>=2 && book.drawings.length>1 && selected!==n-2){
          selected=n-2;
          rows.firstElementChild.replaceWith(row(book));
        }
        open(book,value);
    })));
    $('note').textContent=kind==='new'?current(book)[2]:kind==='last'?book.idea:'앱에서 쓰는 표지예요.';
    if(!closer.open) closer.showModal();
    if(focus) choices.querySelector('[aria-pressed=true]').focus({preventScroll:true});
    closer.scrollTop=0;
    updateURL();
  }
  function flip(step) {
    open(list[(list.indexOf(book)+step+list.length)%list.length],kind);
  }
  function start() {
    const args=new URLSearchParams(location.hash.slice(1));
    mode=Object.hasOwn(layouts,args.get('view'))?args.get('view'):'compare';
    selected=Number(args.get('pigs')==='village');
    const b=list.find(b=>b.id===args.get('book'));
    draw();
    if (b) open(b,['app','last'].includes(args.get('cover'))?args.get('cover'):'new');
    else if(closer.open) closer.close();
  }
  for (const btn of modes) btn.onclick=()=>{
    if(mode===btn.dataset.mode)return;
    const top=document.querySelector('header').getBoundingClientRect().bottom;
    const near=[...rows.children].find(el=>el.getBoundingClientRect().bottom>top+32);
    mode=btn.dataset.mode;
    draw();
    if (near&&scrollY>top) rows.querySelector('[data-id="'+near.dataset.id+'"]').scrollIntoView();
    else scrollTo(0,0);
    updateURL();
  };
  $('close').onclick=()=>closer.close();
  $('back').onclick=()=>flip(-1);
  $('next').onclick=()=>flip(1);
  closer.onkeydown=e=>{
    if(e.key==='ArrowLeft') flip(-1);
    if(e.key==='ArrowRight') flip(1);
  };
  closer.onclick=e=>{
    if(e.target!==closer)return;
    const r=closer.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closer.close();
  };
  closer.onclose=updateURL;
  $('up').onclick=e=>{e.preventDefault();scrollTo(0,0);modes.find(b=>b.dataset.mode===mode).focus()};
  window.addEventListener('hashchange',start);
  start();
})();
