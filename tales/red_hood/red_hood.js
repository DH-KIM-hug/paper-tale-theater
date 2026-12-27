/* 빨간 모자 — 목업(소리 없음). 기획: TALES_PLAN_2.md §9
   엄마와 한 약속을 깜빡한 빨간 모자가 늑대의 꾀에 넘어가 할머니와 함께 늑대 배 속에 갇히지만, 사냥꾼이 가위로 구해 주고 돌을 채운다(2026-12-14 원작 결말, VISUAL_PLAN.md §15).
   조작: 담기(톡 ×3) · 새끼손가락 · 걷기(쓱) · 색 맞춰 꽃병에(골라요 ×6) · 노크 · 다른 곳 찾기(골라요 ×3) · 창문 · 사냥꾼(가위) · 돌멩이 · 나눠 주기 */
(() => {
  const AS = '../../assets/v3w/';
  const GROUND = 505;
  const ASP = { apple: 0.9286, basket: 1.0222, bread: 1.2479, flower_blue: 0.7891, flower_red: 0.7875, flower_yellow: 0.7629, frame: 0.8729,
    granny_home: 0.8575, granny_pop: 0.8640, granny_tea: 0.6613, hood_hide: 0.7705, hood_joy: 0.7599, hood_knock: 0.7253,
    hood_pick: 0.9378, hood_surprise: 0.6674, hood_walk: 0.6526, hood_walk2: 0.6693, hood_wonder: 0.6272, hood_wonder_l: 0.6272, hunter_laugh: 0.6687,
    hunter_tickle: 0.7593, hunter_walk: 0.5861, mama: 0.4933, milk: 0.4470, vase_blue: 0.9068, vase_red: 0.9094, vase_yellow: 0.9067,
    wardrobe: 0.7023, wolf_flee: 1.4077, wolf_granny: 1.0447, wolf_hiccup: 0.8826, wolf_jump: 1.1224, wolf_peek: 0.8881,
    wolf_run: 1.5403, wolf_sleep: 1.0934, wolf_whisper: 1.2990,
    /* 2026-12-14 원작 결말 새 그림 */
    wolf_full: 1.0917, wolf_heavy: 0.8167, wolf_fall: 2.356, hunter_scissors: 0.6867, hood_carry: 0.655, stone: 1.305, granny_stand: 0.5033, };
  /* 2026-10-20 새 그림은 그림 크기(세로 픽셀)가 옛 그림과 달라서, 옛 그림과 같은 픽셀 축척이 되도록 높이에 곱하는 비율 */
  const RS = { basket: 0.901, flower_blue: 0.941, flower_red: 0.820, granny_home: 0.804, granny_pop: 0.910, /* 2026-10-20 크기 일관성: 할머니 튀어나옴(pop)이 차 마실 때(tea)보다 15% 작아서 tea 와 같은 0.910 으로 */ granny_tea: 0.910, hood_hide: 0.735,
    hood_joy: 0.946, hood_knock: 0.781, hood_pick: 0.771, hood_surprise: 0.890, hood_walk: 0.887, hood_walk2: 0.887, /* 2026-10-20 크기 일관성: walk2 는 walk 와 같은 몸 높이로 (0.800 → 0.887, 옛 0.800 은 화면에서 10% 작았다) */ hood_wonder: 0.950, hood_wonder_l: 0.950,
    hunter_tickle: 0.892, hunter_walk: 0.931, mama: 0.933, milk: 0.863, vase_blue: 0.904, vase_red: 0.944, vase_yellow: 0.964,
    wardrobe: 0.734, wolf_granny: 0.652, wolf_hiccup: 0.550, wolf_jump: 0.494, wolf_peek: 0.596,
    /* 2026-12-14 크기 일관성(§4-1): 가위 든 사냥꾼은 걷는 사냥꾼과 같은 모자 폭(.931), 돌 나르는 빨간 모자는 두건 폭을 hood_joy 에 맞춤(.913).
       늑대는 방 안 네 자세(sleep·full·heavy·fall)를 코(남색 원) 지름 20 으로 맞춤: 침대 그림이 방 그림 침대를 덮는 크기(sleep 255·full 267)에 휘청 305·쓰러짐 150 을 맞췄다(RS 없음) */
    hunter_scissors: 0.931, hood_carry: 0.913, granny_stand: 0.910, /* 서 있는 할머니: granny_tea 와 같은 안경 폭 */ };
  const BGS = ['bed', 'cottage', 'door', 'flowers', 'kitchen', 'room', 'shortcut', 'table', 'trail', 'tree'];
  /* 2026-10-23 화려한 다층 재기획(VISUAL_PLAN.md): 장면 키(읽어 주기 BGKEY 포함)는 그대로, 그림만 v2·라이트박스.
     부엌 식탁·집 문·오두막·침대·액자·옷장·창·식탁은 옛 그림과 겹쳐 같은 자리(±1%). 늑대(4장)·지름길(6장 아래 칸)은 라이트박스 */
  /* 2026-10-23 사용자 결정: 숲길(trail)·꽃밭(flowers)·늑대 숲(tree 라이트박스)은 옛 그림으로 되돌림(짝 소품·빛 점·어둠 막도 뺌) */
  const BGV = { bed: 'bed_v2', cottage: 'cottage_v2', door: 'door_v2', kitchen: 'kitchen_v2', room: 'room_v3', shortcut: 'shortcut_lb', table: 'table_v3' };
  /* 층 소품(rh_layer_*, 누름 없음) 그림 폭/높이 */
  const LAR = { fern_front: 1.0267, branch_leaves: 1.01, flowers_front: 1.0967, bird: .9833, butterfly: 1.2033, herbs: .67, plant_pot: .7967, trees_sil: .8533, grass_sil: 5.6962 };
  const NF = new Set(['apple', 'basket', 'bread', 'flower_blue', 'flower_red', 'flower_yellow', 'milk', 'vase_blue', 'vase_red', 'vase_yellow', 'wardrobe', 'stone']); // 얼굴 없는 새 그림(파일 이름 끝에 nf)
  const CUTS = ['tail', 'whisper', 'dash', 'gulp', 'granwolf', 'jumpup', 'snip', 'stones'];   // 2026-12-14: 딸꾹질 컷(hiccup) 대신 배 가르기(snip)·돌 채우기(stones)
  /* 할머니 방(room_v3) 원작 결말 자리: 침대 속 늑대(발끝 가운데), 늑대 배(돌·빨간 모자가 드나드는 곳), 돌멩이 더미(옷장 앞 바닥) */
  const RM = { bed: [848, 442], belly: [858, 300], floor: [770, 512], pile: [[160, 530], [222, 534], [190, 498]], hunter: 590, snipX: 640, hood: 400, granny: 270, back: -90 };   // back: 늑대가 깰 때 세 사람이 물러서는 거리   // 침대 그림(늑대 포함)이 방 그림 침대(무대 x 690~1003, 아래 442)를 덮게
  const bgSrc = k => AS + 'rh_bg_' + (BGV[k] || k) + '.webp', cutSrc = k => AS + 'rh_cut_' + k + '.webp';
  const BGBOX = { x: -40, y: -24, w: 1080, h: 1080 * 992 / 1760 };
  const C = { bean: '#A93B32', ink: '#2E241C' };
  /* 할머니 사진 소품: 침실 그림 속 빈 액자(무대 x 752~899, y 2~154)를 덮는다 [가운데 x, 아래 y, 크기] (2026-10-23, 옛 805,278 은 액자 아래 벽에 떠 있었다) */
  // 베개 위에 누운 늑대의 바닥점. 읽어 주기와 귀·눈·입 놀이에서 같은 자리를 쓴다.
  const BED_WOLF = [365, 302, { look: 'granny', to: 'left' }];
  const BED_HOOD = [640, 510, { look: 'wonderL', to: 'left' }];
  const FRAME = [825, 162, .88];

  /* 여러 자세를 겹쳐 두고 look()으로 하나만 보인다. 자세: [파일, 키, 그림이 원래 보는 쪽] — 발끝 가운데가 (0,0) */
  const ACTORS = [];   // 누르는 대상이 아닌 배우·소품은 누름을 받지 않는다(마지막 장 빨간 모자가 할머니·사냥꾼 그림에 가려 안 눌리던 것, 2026-10-22). 대상만 live() 로 연다
  const quiet = () => ACTORS.forEach(a => { a.pos.style.pointerEvents = 'none'; });
  const live = a => { a.pos.style.pointerEvents = 'auto'; return a.pos; };
  function mk(T, poses) {
    const looks = {};
    const a = T.actor(T.world, -400, GROUND, g => {
      Object.entries(poses).forEach(([k, [f, h, nat]]) => {
        const hh = h * (RS[f] || 1), w = hh * ASP[f], wrap = T.el('g', { filter: 'url(#pp)' }, g);
        T.el('image', { href: AS + 'rh_' + f + (NF.has(f) ? 'nf' : '') + '.webp', x: -w / 2, y: -hh, width: w, height: hh, preserveAspectRatio: 'none' }, wrap);
        wrap.style.display = 'none'; looks[k] = { wrap, h, nat, w };
      });
    });
    a.want = 'left';
    a.pos.style.pointerEvents = 'none'; ACTORS.push(a);
    a.turn = d => { a.want = d; a.face(looks[a.cur].nat === d ? 'left' : 'right'); };
    a.look = (k, d) => {
      Object.entries(looks).forEach(([n, l]) => { l.wrap.style.display = n === k ? '' : 'none'; });
      a.cur = k; a.h = looks[k].h; a.w = looks[k].w; a.turn(d || a.want);   // a.w: 세로 시점(see)이 재는 그림 폭
    };
    a.look(Object.keys(poses)[0]);
    return a;
  }
  const prop = (T, f, h) => mk(T, { a: [f, h, 'left'] });
  function put(T, a, x, y = GROUND, { look, to, s = 1 } = {}) {
    T.world.appendChild(a.pos); a.pos.getAnimations().forEach(n => n.cancel()); a.pos.style.display = ''; a.pos.style.opacity = '';
    a.setScale(s); if (look) a.look(look, to); else if (to) a.turn(to);
    a.place(x, y); a.body.style.transform = '';
    return a;
  }
  const hide = a => { a.pos.style.display = 'none'; };

  /* ---- 층 소품: 누름 없음. 앞 가림 층은 T.fx(배우 위), 중간 층은 T.bg(배우 뒤). (cx, y) = 가운데·발끝, top 이면 윗변 ---- */
  const LY = {};
  function layer(T, k, cx, y, h, { front = true, flip = false, top = false, name } = {}) {
    const w = h * LAR[k], g = T.el('g', { style: 'pointer-events:none' }, front ? T.fx : T.bg);
    if (flip) g.setAttribute('transform', `translate(${2 * cx},0) scale(-1,1)`);
    const inner = T.el('g', { filter: 'url(#pp)' }, g);
    T.el('image', { href: AS + 'rh_layer_' + k + '.webp', x: cx - w / 2, y: top ? y : y - h, width: w, height: h, preserveAspectRatio: 'none' }, inner);
    inner.style.transformBox = 'fill-box'; inner.style.transformOrigin = top ? '50% 0%' : '50% 100%';
    if (name) LY[name] = inner;
    return inner;
  }
  const sway = (g, deg, ms, delay = 0) => { g.animate([{ rotate: `${-deg}deg` }, { rotate: `${deg}deg` }, { rotate: `${-deg}deg` }], { duration: ms, delay, iterations: Infinity, easing: 'ease-in-out' }); return g; };
  const lyHop = (name, dy = 6, ms = 250) => { const g = LY[name]; if (g && g.isConnected) g.animate([{ translate: '0 0' }, { translate: `0 ${-dy}px` }, { translate: '0 0' }], { duration: ms, easing: 'ease-out', composite: 'add' }); };
  /* 나비: 날갯짓(scaleX 1↔.3) + 가로 ±dx 사인 곡선 (가운데로 들어오지 않게 dx 작게) */
  function butterfly(T, cx, cy, h, dx = 50, ms = 6000, name) {
    const outer = T.el('g', { style: 'pointer-events:none' }, T.fx);
    const g = layer(T, 'butterfly', 0, 0, h, { top: true }); outer.appendChild(g.parentNode);
    g.style.transformOrigin = '50% 50%';
    g.animate([{ scale: '1 1' }, { scale: '.3 1' }, { scale: '1 1' }], { duration: 260, iterations: Infinity });
    const k = [0, .25, .5, .75, 1].map((t, i) => ({ transform: `translate(${cx + Math.sin(t * Math.PI * 2) * dx}px, ${cy + (i % 2 ? -14 : 0)}px)` }));
    outer.animate(k, { duration: ms, iterations: Infinity, easing: 'ease-in-out' });
    if (name) LY[name] = outer;
    return outer;
  }
  /* 라이트박스 빛 점: 호박색 작은 원이 깜빡 (장면이 바뀌면 T.clear 로 지워진다) */
  function glowDots(T, n, pick) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const [x, y] = pick(i), r = 3 + Math.random();
      const g = T.el('g', { style: 'pointer-events:none' }, T.fx);
      T.el('circle', { cx: x, cy: y, r: r + 3, fill: '#F2B366', opacity: .45 }, g); T.el('circle', { cx: x, cy: y, r, fill: '#FFE3A8' }, g);
      g.animate([{ opacity: .3 }, { opacity: 1 }, { opacity: .3 }], { duration: 2000 + Math.random() * 2000, delay: Math.random() * 1500, iterations: Infinity });
      out.push(g);
    }
    return out;
  }
  /* 장면별 층 소품 (VISUAL_PLAN §3~§7). 세로 화면 가운데(x 285~715)에는 앞 가림 층을 두지 않는다 */
  function dress(T, key, P, { bird = false } = {}) {
    Object.keys(LY).forEach(k => delete LY[k]);
    if (key === 'kitchen') { sway(layer(T, 'herbs', 150, -24, 150, { top: true }), 1.5, 7000); sway(layer(T, 'herbs', 880, -24, 150, { top: true, flip: true }), 1.5, 7000, 1500); }
    if (key === 'door') {
      layer(T, 'bird', 300, 100, 34, { front: false, name: 'bird' });
      layer(T, 'fern_front', 980, 590, 120);
      butterfly(T, 860, 245, 26, 50);
    }
    if (key === 'cottage') {
      layer(T, 'fern_front', 262, 445, 54); layer(T, 'flowers_front', 700, 445, 45);
      if (bird) layer(T, 'bird', 560, 232, 15, { front: false, name: 'bird' });
    }
    if (key === 'bed') layer(T, 'plant_pot', 60, 545, 150);
    if (key === 'room') layer(T, 'plant_pot', 20, 545, 150);
    if (key === 'table') { sway(layer(T, 'herbs', 120, -24, 150, { top: true }), 1.5, 7000); layer(T, 'plant_pot', 960, 545, 150); }
  }
  /* 6장 분할 화면: 위 꽃밭(낮)·아래 지름길(해질녘 라이트박스). 아래 칸 풀 띠·빛 점은 배우 위 */
  function splitDress(T) {
    [140, 500, 860].forEach((x, i) => layer(T, 'grass_sil', x, 605, 70, { flip: i === 1 }));
    glowDots(T, 6, i => [i % 2 ? 20 + Math.random() * 190 : 790 + Math.random() * 190, 300 + Math.random() * 70]);
    return glowDots(T, 2, i => [-60 - i * 80, 330 + i * 30]);
  }
  /* 작은 소품도 손가락이 닿게: 투명한 누르는 자리를 깐다(발끝 가운데가 0,0). 화면 짧은 변 80px 이상 (2026-10-22) */
  function widen(T, a, w = 100, h = 100) {
    /* 2026-12-08: 무대 1단위가 화면 몇 px 인지 재서 짧은 변이 화면 86px 이상이 되게 키운다(세로 폰에서 96 단위가 78px 이었다). 보이지 않는 영역이라 그림은 그대로 */
    try { const sv = T.world.ownerSVGElement, b = sv.getBoundingClientRect(); if (b.width) { const u = /meet/.test(sv.getAttribute('preserveAspectRatio') || '') ? Math.min(b.width / 1000, b.height / 560) : Math.max(b.width / 1000, b.height / 560); w = Math.max(w, 86 / u); h = Math.max(h, 86 / u); } } catch (e) { /* 그대로 */ }
    const r = T.el('rect', { x: -w / 2, y: -h, width: w, height: h, fill: '#000', 'fill-opacity': 0 }, a.pos);
    a.pos.insertBefore(r, a.pos.firstChild); return a;
  }

  function bgImage(T, key, { x = BGBOX.x, y = BGBOX.y, w = BGBOX.w, h = BGBOX.h, parent } = {}) {
    return T.el('image', { href: bgSrc(key), x, y, width: w, height: h, preserveAspectRatio: 'none' }, parent || T.bg);
  }
  let clipN = 0;
  function panel(T, key, y0, y1, shift = 0) {
    const id = 'rhclip' + (++clipN), g = T.el('g', {}, T.bg);
    const cp = T.el('clipPath', { id, clipPathUnits: 'userSpaceOnUse' }, g);
    T.el('rect', { x: -40, y: y0, width: 1080, height: y1 - y0 }, cp);
    const inner = T.el('g', { 'clip-path': `url(#${id})` }, g);
    bgImage(T, key, { y: y0 + (y1 - y0) / 2 - BGBOX.h / 2 + shift, parent: inner });
  }
  const hot = (T, cx, cy, r) => T.el('circle', { cx, cy, r, fill: '#fff', 'fill-opacity': .01 }, T.world);
  const hotRect = (T, x, y, w, h) => T.el('rect', { x, y, width: w, height: h, rx: 18, fill: '#fff', 'fill-opacity': .01 }, T.world);
  const ring = (T, cx, cy, r) => T.el('ellipse', { cx, cy, rx: r, ry: r * .8, fill: 'none', stroke: '#E8703A', 'stroke-width': 6, 'stroke-dasharray': '14 8' }, T.world);
  const knock = T => AudioFX.sfx('knock') || T.tone([300, 200], .08, { type: 'square', vol: .12 });
  const popSfx = T => AudioFX.sfx('pop') || T.tone([500, 800], .12, { vol: .12 });


  /* 다른 곳 찾기: 처음부터 부드럽게 빛나는 고리, 3초 멈추면 손가락, 틀리면 더 크게 튀어 오르고, 두 번 틀리면 큰 화살표 + 더 넓은 눌림 */
  function findSpot(T, spots, prompt, onWrongTap) {
    return new Promise(res => {
      const g = T.el('g', { 'pointer-events': 'none' }, T.world);
      const fx = spots.map(sp => {
        const r = T.el('ellipse', { cx: sp.at[0], cy: sp.at[1], rx: sp.r + 12, ry: (sp.r + 12) * .85, fill: '#FFE082', 'fill-opacity': .22, stroke: '#FFB300', 'stroke-width': 5, 'stroke-opacity': .85 }, g);
        r.style.transformBox = 'fill-box'; r.style.transformOrigin = 'center';
        const an = r.animate([{ transform: 'scale(.92)', opacity: .55 }, { transform: 'scale(1.08)', opacity: 1 }], { duration: 900, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
        return { sp, r, an };
      });
      const hand = T.el('image', { href: '../../assets/ui/guide-hand.svg', width: 100, height: 100, opacity: 0 }, g);
      const arrow = T.el('path', { d: 'M0 0 L34 -44 L14 -44 L14 -96 L-14 -96 L-14 -44 L-34 -44 Z', fill: '#FFC107', stroke: '#8A4B12', 'stroke-width': 6, 'stroke-linejoin': 'round', opacity: 0 }, g);
      const hit = T.el('rect', { x: -40, y: -30, width: 1080, height: 720, fill: '#fff', 'fill-opacity': .01 }, T.world);
      hit.classList.add('findhit');
      hit.__spots = () => fx.map(f => f.sp.at);
      let wrong = 0, done = false, idle, talk = false, bob = null, abob = null;
      const target = () => fx[0];
      const aim = () => {
        const t = target(); if (!t) return;
        const [x, y] = t.sp.at;
        hand.setAttribute('x', x - 25); hand.setAttribute('y', y - 20); hand.setAttribute('opacity', 1);
        bob && bob.cancel(); bob = hand.animate([{ translate: '5px 9px' }, { translate: '0 0' }], { duration: 650, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
        if (wrong >= 2) {
          arrow.setAttribute('transform', `translate(${x},${y - t.sp.r - 16})`); arrow.setAttribute('opacity', 1);
          abob && abob.cancel(); abob = arrow.animate([{ translate: '0 0' }, { translate: '0 -18px' }], { duration: 500, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
        }
      };
      const rearm = () => { clearTimeout(idle); hand.setAttribute('opacity', 0); bob && bob.cancel(); idle = setTimeout(() => { if (!done) aim(); }, 3000); };
      const say2 = t => { if (talk) return; talk = true; T.say(t).finally(() => { talk = false; }); };
      const hitR = () => wrong >= 2 ? 84 : 64;
      rearm();
      const promptT = setTimeout(() => !done && say2(prompt), 12000);
      T.autoDo(1800, () => { // 자동 재생: 첫 번째 다른 곳을 대신 누른다
        if (done) return;
        const [x, y] = fx[0].sp.at, m = hit.ownerSVGElement.createSVGPoint(); m.x = x; m.y = y;
        const q = m.matrixTransform(T.world.getScreenCTM());
        hit.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: q.x, clientY: q.y, pointerId: 1, isPrimary: true }));
      });
      const spotsAt = (x, y) => {
        let best = null, bd = 1e9;
        fx.forEach(f => { const d = Math.hypot(x - f.sp.at[0], y - f.sp.at[1]); if (d < bd) { bd = d; best = f; } });
        return best && bd <= Math.max(hitR(), best.sp.r + 10) ? best : null;
      };
      hit.addEventListener('pointerdown', e => {
        e.stopPropagation(); if (done) return;
        const m = hit.ownerSVGElement.createSVGPoint(); m.x = e.clientX; m.y = e.clientY;
        const w = m.matrixTransform(T.world.getScreenCTM().inverse());
        const f = spotsAt(w.x, w.y);
        if (f) {
          done = true; clearTimeout(idle); clearTimeout(promptT); bob && bob.cancel(); abob && abob.cancel();
          AudioFX.ding(); g.remove(); hit.remove(); res(f.sp.key); return;
        }
        wrong++; AudioFX.miss(); onWrongTap && onWrongTap(); rearm();
        fx.forEach(q => { q.an.cancel(); q.r.setAttribute('stroke-width', 8); q.r.setAttribute('fill-opacity', .4);
          q.an = q.r.animate([{ transform: 'scale(1)', opacity: .7 }, { transform: 'scale(1.3)', opacity: 1 }], { duration: 600, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' }); });
        const t = target(); t.r.animate([{ translate: '0 0' }, { translate: '0 -22px' }, { translate: '0 0' }, { translate: '0 -12px' }, { translate: '0 0' }], { duration: 700 });
        aim();
        if (wrong === 1) say2('이불 말고, 얼굴을 자세히 봐요.'); else if (wrong === 2) say2('얼굴에서 이상한 곳을 눌러 봐요!');
      });
    });
  }

  async function run(T) {
    /* 시작 음악 (2026-10-28): 첫 장면 시작에 12초 깔고, 첫 장면 전환에서 끈다. 읽어 주기는 음량 .25 */
    /* 2026-11-02 사용자 지시: 시작 음악 intro_adventure(웅장한 모험 음악, 첫 장면에 안 맞음) → 클래식 바흐 〈미뉴에트 G장조〉. 픽사베이 녹음(Music_For_Videos) 처음 12초, sounds/CREDITS.md */
    let afterIntro = null; // 시작 음악이 끝나면 한 번 — 배경 음악 켜기 (아래 ElevenLabs 배경 음악에서 채운다)
    const intro = (() => {
      let h = null, on = true;
      const stop = () => { on = false; try { h && h.stop(.8); h = null; } catch (e) { /* 무시 */ } try { afterIntro && afterIntro(); } catch (e) { /* 무시 */ } };
      const go = (delay = 0) => {
        const f = () => { try { if (!on) return; const o = { vol: T.reading() ? .25 : .3, loop: false, fadeIn: .5, dur: 12 }; h = AudioFX.ambient('classical_bach_minuet_g', o); if (!h) setTimeout(() => { try { if (on) h = AudioFX.ambient('classical_bach_minuet_g', o); } catch (e) { /* 무시 */ } }, 900); } catch (e) { /* 무시 */ } };
        if (delay) setTimeout(f, delay); else f();
        setTimeout(() => { try { afterIntro && afterIntro(); } catch (e) { /* 무시 */ } }, delay + 11000); // 시작 음악이 끝날 무렵 배경 음악
      };
      try { const sc0 = T.sceneCard; if (sc0) T.sceneCard = function (...a) { stop(); return sc0.apply(this, a); }; } catch (e) { /* 무시 */ }
      return { go, stop };
    })();
    const { sleep, say, camSnap } = T;
    /* 효과음 (2026-10-28): 시간·장소 단서만 실제 소리, 나머지는 만화·악기 소리. 읽어 주기에서는 부드러운 배경 소리만(vol ≤ .2, dur ≤ 4) */
    const sfx = (n, v) => { try { return AudioFX.sfx(n, v); } catch (e) { return false; } };
    const amb = (n, o) => { try { return AudioFX.ambient(n, o); } catch (e) { return null; } };
    const stopAmb = f => { try { AudioFX.stopAmbient(f); } catch (e) { /* 무시 */ } };
    /* 맨 끝 축하 음악(2026-10-31 사용자 지시): 팥죽과 같은 픽사베이 녹음 finale_happy(9.5초, sounds/CREDITS.md). 내레이션 동안은 엔진이 자동으로 낮춘다(ambient 덕킹). 곡 끝까지 기다린 뒤 끈다 */
    let finaleEnd = 0;
    const finaleMusic = () => { try { elOff(1.5); const o = { vol: T.reading() ? .3 : .5, loop: false, fadeIn: .2, dur: 9.5 }; finaleEnd = Date.now() + 9500; if (!AudioFX.ambient('finale_happy', o)) setTimeout(() => { try { AudioFX.ambient('finale_happy', o); } catch (e) { /* 무시 */ } }, 900); } catch (e) { /* 무시 */ } };
    const finaleWait = () => (finaleEnd ? sleep(Math.max(0, Math.min(6000, finaleEnd - Date.now() - 600))) : Promise.resolve());
    /* ---------- 배경 음악·새 효과음 (2026-11-21 ElevenLabs, sounds/CREDITS.md 'ElevenLabs') ----------
       바순·오보에·클라리넷·피치카토 숲길 곡(el_red_hood_bgm). 늑대가 할머니 집에 먼저 간 때부터 빨간 모자를 삼킬 때까지(돌멩이 장면도)는 살금살금 변주(el_red_hood_tense, 악당 약음 트롬본), 사냥꾼부터 다시 본 곡.
       시작 음악이 끝나면(첫 장면 넘김 또는 11초 뒤) 깔려 끝까지 되풀이한다. 내레이션 동안은 엔진이 낮추고(DUCK), 읽어 주기는 더 작게(놀이 .26·읽어 주기 .21).
       클래식 한 토막·대금 같은 다른 음악 동안은 비켜 주고(elDip), 크게 치는 소리 때 잠깐 낮추고(elHit), 끝 음악이 나오면 끈다(elOff) */
    const EL_MAIN = 'el_red_hood_bgm';
    try { AudioFX.preloadMusic(['el_red_hood_bgm', 'el_red_hood_tense']); AudioFX.preloadSfx(['el_tiger_sneak']); } catch (e) { /* 무시 */ }
    const elVol = () => (T.reading() ? .21 : .26);
    let elTok = 0, elName = '', elWant = EL_MAIN, elIntro = false, elDone = false, elDipTo = 0, elHeld = false;
    const elNow = () => { try { return AudioFX.bgmNow && AudioFX.bgmNow(); } catch (e) { return null; } };
    const elBgm = n => { try { elName = n; const tok = ++elTok; let k = 0; // 아직 못 불러왔으면 1초마다 다시(최대 12번). 켜질 때 비켜 주는 중이면 그대로 낮춘다
      const go = () => { if (tok !== elTok || elDone) return; let h = null; try { h = AudioFX.bgm(n, { vol: elVol(), fadeIn: 2.5, xfade: 2 }); } catch (e) { return; }
        if (h) { const left = elDipTo - Date.now(); if (elHeld) h.dip(0); else if (left > 0) h.dip(left / 1000); return; } if (++k < 12) setTimeout(go, 1000); }; go(); } catch (e) { /* 무시 */ } };
    const elDip = sec => { elDipTo = Math.max(elDipTo, Date.now() + sec * 1000); const h = elNow(); if (h && !elHeld) try { h.dip(sec); } catch (e) { /* 무시 */ } };
    const elHit = (sec = 1.4) => { const h = elNow(); if (h && !elHeld && Date.now() > elDipTo) try { h.dip(sec, .3, .05); } catch (e) { /* 무시 */ } };
    const elHold = on => { elHeld = !!on; const h = elNow(); if (!h) return; try { if (on) h.dip(0); else h.setVol(h.vol(), 1.5); } catch (e) { /* 무시 */ } };
    const elOff = (f = 2) => { elDone = true; elTok++; try { AudioFX.stopBgm(f); } catch (e) { /* 무시 */ } };
    const elFor = n => { if (elDone) return; elWant = n; if (elIntro && n !== elName) elBgm(n); };
    afterIntro = () => { if (elIntro || elDone) return; elIntro = true; elBgm(elWant); };
    const elfx = (n, v, alt) => { try { if (T.reading()) v *= .8; if (AudioFX.sfx(n, v)) return true; } catch (e) { /* 무시 */ } if (alt) try { alt(); } catch (e) { /* 무시 */ } return false; };
    try { AudioFX.preloadSfx(['classical_bach_minuet_g', 'birds_chirp_1', 'bee_buzz', 'marimba_1', 'marimba_2', 'marimba_3', 'marimba_4', 'marimba_5', 'tiptoe_pizz', 'peek_pop', 'ding_glock', 'question', 'zip_away', 'whistle_down', 'surprise_sting', 'sleepy_tuba', 'pop_appear', 'party_horn', 'knock', 'pop', 'whoosh', 'door', 'creak', 'thud', 'finale_happy',
      /* 2026-12-14 원작 결말: 꿀꺽·코골이·가위·튀어나옴·돌·휘청·쿵 */ 'gulp', 'el_snore', 'el_scissor_snip', 'pop_out', 'el_stone_plop', 'whistle_wobble', 'el_big_bonk', 'boing_steps_2']); } catch (e) { /* 무시 */ }
    /* 클래식 한 토막(2026-10-31 사용자 지시): sounds/sfx/classical_<곡>.mp3 18초, CREDITS.md. 내레이션 동안 엔진이 자동으로 낮춘다(ambient 덕킹). 장면이 바뀌면 이 동화의 배경 소리 정리가 같이 끈다 */
    const classical = n => { try { elDip(18); const o = { vol: T.reading() ? .2 : .27, loop: false, fadeIn: .6, dur: 18 }; if (!AudioFX.ambient('classical_' + n, o)) setTimeout(() => { try { AudioFX.ambient('classical_' + n, o); } catch (e) { /* 무시 */ } }, 900); } catch (e) { /* 무시 */ } };
    try { AudioFX.preloadSfx(['classical_moment_musical3']); } catch (e) { /* 무시 */ }
    { const sc0 = T.sceneCard; if (sc0) T.sceneCard = function (...a) { stopAmb(.5); try { if (blackEl) blackEl.style.opacity = '0'; } catch (e) { /* 무시 */ } return sc0.apply(this, a); }; } // 장면이 바뀌면 배경 소리를 끈다(암전도 걷는다)
    if (T.fx) T.fx.style.pointerEvents = 'none'; // 효과 글자(pop)가 누르는 대상을 덮어 누름을 가로채지 않게 (2026-10-22)
    const pan = (cx = 500) => camSnap(T.viewWidth() < 990 ? cx : 500, 280, 1);
    const scene = (key, cx) => { T.clear(); bgImage(T, key); dress(T, key, T.viewWidth() < 990); pan(cx); quiet(); lastSee = null; };

    let runDots = [];
    /* 지름길 빛 점 둘이 늑대 뒤를 따라 오른쪽으로 흘러간다(늑대와 같은 2400ms) */
    const followDots = ds => ds.forEach((g, i) => g.animate([{ translate: '0 0' }, { translate: `${700 + i * 120}px 0` }], { duration: 2400, easing: 'ease-in', fill: 'forwards', composite: 'add' }));
    const loads = [...BGS.map(k => T.preload(bgSrc(k))), ...CUTS.map(k => T.preload(cutSrc(k)))];
    await Promise.race([Promise.all(loads), new Promise(r => setTimeout(r, 4000))]);

    const hood = mk(T, { joy: ['hood_joy', 230, 'left'], walk: ['hood_walk', 230, 'right'], walk2: ['hood_walk2', 230, 'right'],
      pick: ['hood_pick', 230, 'left'], knock: ['hood_knock', 230, 'left'], wonder: ['hood_wonder', 230, 'left'], wonderL: ['hood_wonder_l', 230, 'left'], /* 2026-11-24 왼쪽을 보는 갸웃 그림(같은 비율 1.00, 같은 크기): 침대 속 늑대에게 인사 */
      surprise: ['hood_surprise', 230, 'left'], carry: ['hood_carry', 230, 'right'] });   // 2026-12-14: 옷장 숨기(hide) 대신 돌 나르기(carry, 오른쪽을 봄)
    const mama = mk(T, { a: ['mama', 270, 'left'] });
    const granny = mk(T, { home: ['granny_home', 230, 'left'], pop: ['granny_pop', 230, 'left'], tea: ['granny_tea', 230, 'left'], stand: ['granny_stand', 230, 'right'] });   // stand: 2026-12-14 늑대 배에서 나온 뒤(터짐 그림 없이)
    /* 늑대 full(배부른 잠)·sleep 은 침대까지 그린 그림이라 방 그림 침대에 겹친다(RM.bed). heavy 는 오른쪽(달아나는 쪽), fall 은 머리가 왼쪽 */
    const wolf = mk(T, { peek: ['wolf_peek', 430, 'left'], whisper: ['wolf_whisper', 210, 'left'], granny: ['wolf_granny', 405, 'left'],
      run: ['wolf_run', 150, 'right'], sleep: ['wolf_sleep', 255, 'left'], full: ['wolf_full', 267, 'left'], heavy: ['wolf_heavy', 305, 'right'],
      fall: ['wolf_fall', 150, 'left'], jump: ['wolf_jump', 430, 'left'] });
    const hunter = mk(T, { walk: ['hunter_walk', 290, 'left'], scissors: ['hunter_scissors', 290, 'right'], laugh: ['hunter_laugh', 290, 'left'] });
    const stones = [0, 1, 2].map(() => prop(T, 'stone', 46));   // 돌멩이 더미(옷장 앞 바닥) → 늑대 배로
    T.faces({ hood, mama, granny, wolf, hunter }); // 말하는 인물 얼굴(세로 휴대폰 대사 상자)
    const basket = prop(T, 'basket', 100), bread = prop(T, 'bread', 62), milk = prop(T, 'milk', 105), apple = prop(T, 'apple', 62);
    const frame = prop(T, 'frame', 200);
    widen(T, bread, 96, 96); widen(T, milk, 96, 110); widen(T, apple, 96, 96);
    widen(T, hood, 180, 180);   // 2026-12-08: 끝 장면 다시 약속(세로 .8 배)에서 375 폭 폰 누르는 영역이 79px 이었다 → 발 쪽에 투명 영역(누를 때만 열린다)

    /* ================= 원작 결말(2026-12-14, VISUAL_PLAN.md §15): 놀이·읽어 주기가 함께 쓰는 연출 =================
       fast(읽어 주기에서 장면이 순식간에 놓이는 중 또는 화면이 꺼진 때)면 움직임 없이 끝 자리만 놓는다 */
    const quick = () => T.reading() && (T.readInstant() || document.hidden);
    /* 암전: 무대 위(말풍선·컷 아래)에 검은 막. 삼키는 순간은 보이지 않고 '꿀꺽!' 글자와 소리만 */
    let blackEl = null;
    const blackout = (on, word, ms = 380) => {
      try {
        const host = document.getElementById('stageWrap') || document.body;
        if (!blackEl || !blackEl.isConnected) {
          blackEl = document.createElement('div');
          blackEl.style.cssText = 'position:absolute;inset:0;z-index:35;background:#140E0A;opacity:0;pointer-events:none;display:grid;place-items:center;transition:opacity .38s ease';
          const t = document.createElement('div');
          t.style.cssText = 'color:#F6ECD8;font-weight:900;font-size:clamp(40px,13vmin,120px);letter-spacing:.12em;transform:scale(.6);transition:transform .45s cubic-bezier(.3,1.6,.5,1)';
          blackEl.appendChild(t); host.appendChild(blackEl);
        }
        const t = blackEl.firstChild; if (on) t.textContent = word ? T.tr(word) : '';
        blackEl.style.transition = `opacity ${ms / 1000}s ease`; void blackEl.offsetWidth;
        blackEl.style.opacity = on ? '1' : '0'; t.style.transform = on ? 'scale(1)' : 'scale(.6)';
      } catch (e) { /* 무시 */ }
      return document.hidden ? Promise.resolve() : sleep(ms + 40);
    };
    const roomWolf = look => put(T, wolf, ...(look === 'heavy' ? RM.floor : look === 'fall' ? [RM.floor[0] + 30, RM.floor[1] + 4] : RM.bed), { look, to: look === 'heavy' ? 'right' : 'left' });
    const putPile = () => stones.forEach((st, i) => put(T, st, ...RM.pile[i]));
    const pileHot = () => hotRect(T, 95, 435, 195, 125);   // 돌멩이 더미 누르는 자리(가로 폰 약 90px)
    /* 사냥꾼이 가위로 싹둑 세 번(한 번 누르면 저절로) */
    const snipSnip = async () => {
      if (!quick()) await hunter.move(RM.snipX, 510, 450);
      else hunter.place(RM.snipX, 510);
      for (let i = 0; i < 3; i++) {
        sfx('el_scissor_snip', .75); if (quick()) continue;
        hunter.wiggle(4, 260); wolf.wiggle(2, 260); T.pop(RM.belly[0] - 50 + i * 40, RM.belly[1] - 95 - i * 12, '싹둑!');
        await sleep(480);
      }
    };
    /* 빨간 모자가 늑대 배(침대 속)에서 폴짝 → 바닥으로 */
    const hoodOut = async () => {
      wolf.look('sleep', 'left');   // 배가 꺼진 잠
      put(T, hood, RM.belly[0], RM.belly[1] + 40, { look: 'joy', to: 'left' });
      sfx('pop_out', .6); setTimeout(() => sfx('pop_appear', .5), 220);
      if (quick()) { hood.place(RM.hood, 512); hunter.place(RM.hunter, 510); return; }
      hunter.move(RM.hunter, 510, 400);
      hood.pos.animate([{ opacity: 0 }, { opacity: 1 }], 200);
      T.pop(RM.belly[0] - 30, RM.belly[1] - 170, '폴짝!');
      if (PV()) see([[RM.hood - 85, RM.hood + 85], [RM.hunter - 93, RM.hunter + 93]], null, 900);   // 세로: 빨간 모자가 내려앉을 자리와 사냥꾼
      await Promise.all([hood.move(RM.hood, 512, 800, 'ease-in-out'), hood.hop(90, 800)]);
    };
    /* 이어서 할머니도 영차 → 바닥(빨간 모자 왼쪽). 다 나오면 서 있는 자세로 */
    const grannyOut = async () => {
      put(T, granny, RM.belly[0], RM.belly[1] + 40, { look: 'pop', to: 'left' });
      sfx('pop_out', .55); setTimeout(() => sfx('pop_appear', .5), 220);
      if (quick()) { granny.place(RM.granny, 510); granny.look('stand', 'right'); return; }
      granny.pos.animate([{ opacity: 0 }, { opacity: 1 }], 200);
      T.pop(RM.belly[0] - 30, RM.belly[1] - 170, '영차!');
      if (PV()) see([[RM.granny - 60, RM.granny + 60], hood], null, 1000);   // 세로: 할머니가 내려앉을 자리와 빨간 모자
      await Promise.all([granny.move(RM.granny, 510, 1000, 'ease-in-out'), granny.hop(80, 1000)]);
      granny.look('stand', 'right');
    };
    /* 할머니가 빨간 모자를 꼭: 빨간 모자가 할머니 곁으로 */
    const hugUp = async () => {
      hood.turn('left');
      if (PV()) see([granny, [RM.granny + 115 - 85, RM.granny + 115 + 85]], null, quick() ? 0 : 600);   // 세로: 할머니와 안기는 빨간 모자
      if (quick()) { hood.place(RM.granny + 115, 512); return; }
      await hood.move(RM.granny + 115, 512, 500); await Promise.all([hood.hop(24, 380), granny.hop(14, 380)]);
    };
    /* 돌멩이 세 개가 늑대 배로 '쏙'(한 번 누르면 저절로) */
    const fillStones = async () => {
      hood.look('carry', 'right');
      for (const [i, st] of stones.entries()) {
        if (!st.pos.isConnected || st.pos.style.display === 'none') continue;
        if (quick()) { hide(st); continue; }
        T.world.appendChild(st.pos);
        await Promise.all([st.move(RM.belly[0] - 12 + i * 12, RM.belly[1] + 6, 560, 'ease-in'), st.hop(70, 560)]);
        hide(st); sfx('el_stone_plop', .65); wolf.hop(6, 220); T.pop(RM.belly[0] + 40, RM.belly[1] - 100 - i * 12, '쏙!');
        await sleep(200);
      }
      sfx('el_stone_plop', .5); wolf.look('full', 'left'); hood.look('joy', 'right');
    };
    /* 세 사람은 왼쪽으로 물러선다 */
    const stepBack = () => {
      const B = RM.back;
      if (PV()) see([[RM.granny + B - 55, RM.granny + B + 55], [RM.hunter + B - 93, RM.hunter + B + 93]], null, quick() ? 0 : 700);   // 세로: 물러선 세 사람
      if (quick()) { granny.place(RM.granny + B, 510); hood.place(RM.hood + B, 512); hunter.place(RM.hunter + B, 510); hunter.look('scissors', 'right'); return; }
      hunter.look('scissors', 'right');
      return Promise.all([granny.move(RM.granny + B, 510, 600), hood.move(RM.hood + B, 512, 600), hunter.move(RM.hunter + B, 510, 600)]);
    };
    /* 깬 늑대가 일어나 휘청 */
    const wolfWake = () => {
      roomWolf('heavy'); sfx('whistle_wobble', .5);
      if (PV()) see([wolf], null, quick() ? 0 : 800);
      if (!quick()) { wolf.pos.animate([{ opacity: 0 }, { opacity: 1 }], 200); wolf.wiggle(8, 900); }
    };
    const wolfWobble = () => { if (!quick()) { wolf.wiggle(10, 800); setTimeout(() => wolf.wiggle(12, 700), 850); } };
    /* 쿵! 넘어짐(잠깐 누운 그림). 2026-12-14 사용자 결정 "늑대는 도망쳐도 될 거 같긴 해": 죽지 않고 다시 일어나 숲으로 도망친다 */
    const FALL_MS = () => ((typeof englishOn === 'function' && englishOn()) ? 2000 : 2500);   // '쿵!'/'Thud!' 낭독 시각(받아쓰기 낱말 시각으로 잼)
    const wolfFall = () => {
      roomWolf('fall'); sfx('el_big_bonk', .7); setTimeout(() => sfx('thud', .6), 120); elHit(1.6);
      if (!quick()) { T.shake(); T.pop(RM.floor[0], RM.floor[1] - 150, '쿵!'); }
    };
    /* 무거운 배를 끌고 뒤뚱뒤뚱 오른쪽(숲 쪽) 밖으로. 걸음마다 기우뚱하고 통통 소리 */
    const wolfFlee = async () => {
      roomWolf('heavy'); wolf.place(RM.floor[0], RM.floor[1]);
      if (quick()) { hide(wolf); return; }
      sfx('boing_steps_2', .5);
      if (PV()) see([[RM.floor[0] - 40, RM.floor[0] + 160]], null, 900, { skip: [wolf] });
      const tilt = wolf.body.animate([{ rotate: '-6deg' }, { rotate: '6deg' }, { rotate: '-6deg' }], { duration: 560, iterations: Infinity, easing: 'ease-in-out' });
      const bob = setInterval(() => wolf.hop(8, 260), 300);
      try { await wolf.move(1260, RM.floor[1], 3800, 'linear'); } finally { clearInterval(bob); tilt.cancel(); }
      hide(wolf);
      if (PV() && !quick()) see([granny, hood, hunter], null, 900);   // 세로: 늑대가 나가면 남은 세 사람 쪽으로
    };
    const cheer = () => {
      sfx('ding_glock', .55);   // 사냥꾼은 가위 든 자세 그대로(웃는 그림은 머리가 커서 크기가 널뛴다)
      if (PV()) see([granny, hood, hunter], null, quick() ? 0 : 800);
      if (!quick()) { T.pop(RM.hood + RM.back, 230, '야호!'); hood.hop(36, 450); granny.hop(20, 450); hunter.hop(16, 450); }
    };

    /* 세로 화면(2026-12-08 사용자 결정 '가로 자리 그대로 + 부드러운 시점 이동', 본보기 elves_shoemaker.js):
       세로에서는 무대 1000×560 의 가운데 폭(viewWidth: 폰 약 430~500)만 보인다. 사건이 바뀔 때 see() 로 카메라를 그쪽으로 옆으로만 옮긴다(확대 1, 무대 끝에 막힐 때만 1.02~1.08).
       가로(meet)에서는 아무것도 하지 않는다 */
    const PV = () => T.viewWidth() < 990;
    const ALL = [hood, mama, granny, wolf, hunter, frame, ...stones];   // 할머니 사진 액자·돌멩이도 반만 걸리지 않게
    const VPAD = 6;
    const spanOf = (it, other = false) => {
      if (Array.isArray(it)) return it;
      if (typeof it === 'number') return [it - 14, it + 14];
      if (it && it.look && it.pos && it.pos.isConnected && it.pos.style.display !== 'none' && (!other || +getComputedStyle(it.pos).opacity > .05)) { const hw = (it.w || 80) * (it.scale || 1) / 2; return [it.x - hw, it.x + hw]; }
      return null;
    };
    const union = list => list.map(it => spanOf(it)).filter(Boolean).reduce((u, s) => (u ? [Math.min(u[0], s[0]), Math.max(u[1], s[1])] : [s[0], s[1]]), null);
    let lastSee = null;
    function seeAt(must, want, o, z) {
      const W = T.viewWidth() / z, hw = W / 2, M = union(must);
      if (!M) return { c: 500, bad: false };
      const lo = Math.max(hw, M[1] - hw + VPAD), hi = Math.min(1000 - hw, M[0] + hw - VPAD);
      if (lo > hi) return { c: Math.min(Math.max((M[0] + M[1]) / 2, hw), 1000 - hw), bad: true };
      const U = want ? union([...must, ...want]) : M;
      let c = Math.min(Math.max((U[0] + U[1]) / 2, lo), hi);
      const others = ALL.filter(a => !must.includes(a) && !(o.skip || []).includes(a)).map(a => spanOf(a, true)).filter(Boolean);
      const isPart = ([l, r], cc) => { const L = cc - hw, R = cc + hw; return ((l < L + 2 && r > L + 1) || (r > R - 2 && l < R - 1)) && !(l >= L && r <= R); };
      for (let k = 0; k < 3; k++) {
        let moved = false;
        for (const [l, r] of others) {
          if (!isPart([l, r], c)) continue;
          const cand = [r - hw + VPAD, l + hw - VPAD, l - hw - 2, r + hw + 2].filter(v => v >= lo && v <= hi);
          if (!cand.length) continue;
          const best = cand.sort((a, b) => Math.abs(a - c) - Math.abs(b - c))[0];
          if (Math.abs(best - c) > .5) { c = best; moved = true; }
        }
        if (!moved) break;
      }
      return { c, bad: others.some(s => isPart(s, c)) };
    }
    function seeCZ(must, want, o = {}) {
      const r1 = seeAt(must, want, o, 1);
      if (!r1.bad) return { c: r1.c, z: 1 };
      for (const z of [1.02, 1.04, 1.06, 1.08]) { const r = seeAt(must, want, o, z); if (!r.bad) return { c: r.c, z }; }
      return { c: r1.c, z: 1 };
    }
    let camBusy = 0;
    const see = (must, want = null, dur = 1100, o = {}) => {
      lastSee = [must, want, o];
      if (!PV()) return Promise.resolve();
      const { c, z } = seeCZ(must, want, o);
      try { if (new URLSearchParams(location.search).get('camlog')) (window.__esCam = window.__esCam || []).push({ c: Math.round(c), z, W: Math.round(T.viewWidth()), must: union(must), want: want && union(want) }); } catch (e) { /* 무시 */ }
      if (camBusy) { try { const cam = document.getElementById('cam'), m = new DOMMatrix(getComputedStyle(cam).transform); cam.getAnimations().forEach(a => a.cancel()); if (m.a > 0) T.camSnap((500 - m.e) / m.a, (280 - m.f) / m.a, m.a); } catch (e) { /* 무시 */ } }
      if (!dur || document.hidden) { T.camSnap(c, 280, z); return Promise.resolve(); }
      camBusy++;
      return T.camTo(c, 280, z, dur).finally(() => { camBusy--; });
    };
    /* 화면을 돌리면: 세로가 되면 마지막 시점으로, 가로가 되면 무대 전체로(확대 장면은 그 장면 코드가 다시 잡는다) */
    try { matchMedia('(orientation: portrait)').addEventListener('change', () => setTimeout(() => { if (PV()) { if (lastSee) { const v = seeCZ(...lastSee); T.camSnap(v.c, 280, v.z); } } else if (lastSee) T.camSnap(500, 280, 1); }, 120)); } catch (e) { /* 무시 */ }

    /* ================= 읽어 주기 (docs/READ_MODE.md): 대본 read_script_el.json 의 동사 → 놀이판 연출을 감싼 얇은 함수 =================
       장면 자리·자세·크기는 놀이판 그 장면 그대로(FIX). 대본 좌표는 놀이판 그림과 맞지 않는 곳이 있어 FIX 가 우선한다. */
    const READ_ACTS = (() => {
      const RP = T.viewWidth() < 990, TY = 336, tr = T.tr;
      const A = { hood, wolf, mama, granny, hunter };
      const BGKEY = { home: 'kitchen', promise: 'door', path: 'trail', wolf: 'tree', flowers: 'flowers', cottage: 'cottage', bed: 'bed', gulp: 'bed', hunter: 'room', stones: 'room', table: 'table' };   // 2026-12-14: 옷장 장면 대신 꿀꺽(침실에서 시작해 암전 뒤 방)·사냥꾼·돌멩이
      const CX = { wolf: 560, bed: RP ? 470 : 590, gulp: RP ? 470 : 590, hunter: 620, stones: 500, table: 540 };
      const CARDS = { cottage: '', bed: '' };
      const LOOKMAP = { hood: { spin: 'joy', promise: 'joy', flowers: 'pick', hug: 'joy', stand: 'joy', walk: 'walk' }, wolf: { stand: 'jump' } };
      /* 놀이판 자리: [x, y, {look, to, s}] */
      const FIX = {
        home: { mama: [RP ? 340 : 290, 510, { to: 'right', s: RP ? .8 : 1 }], hood: [RP ? 645 : 700, 510, { look: 'joy', to: 'left', s: RP ? .8 : 1 }] },
        promise: { mama: [400, 510, { look: 'a', to: 'right' }], hood: [600, 510, { look: 'joy', to: 'left' }] },
        path: { hood: [380, 515, { look: 'walk', to: 'right', s: .95 }] },
        wolf: { wolf: [650, 500, { look: 'peek', to: 'left' }], hood: [400, 510, { look: 'wonder', to: 'right' }] },
        flowers: { hood: [RP ? 340 : 270, 330, { look: 'pick', to: 'right', s: .75 }] },
        split: { hood: [500, 268, { look: 'pick', to: 'right', s: .62 }], wolf: [-200, 535, { look: 'run', to: 'right' }] },
        bed: { wolf: BED_WOLF, hood: BED_HOOD },
        cottage: { hood: [470, 366, { look: 'knock', to: 'left', s: .34 }] },
        table: { granny: [RP ? 625 : 650, 510, { look: 'tea', to: 'left', s: RP ? .8 : 1 }], hood: [RP ? 385 : 400, 510, { look: 'joy', to: 'right', s: RP ? .8 : 1 }], hunter: [RP ? 712 : 770, 510, { look: 'laugh', to: 'left', s: RP ? .8 : 1 }] },   // 2026-12-08 세로 사냥꾼도 .8(크기 일관성), 커진 만큼 오른쪽으로(할머니와 덜 겹치게)
      };
      let key = '', vases = [], packing = null, splitDots = [];
      const rI = () => T.readInstant();
      const nums = s => String(s).split(',').map(Number);
      const isRoom = () => key === 'room' || key === 'hunter' || key === 'stones';
      const here = a => a.pos.isConnected && a.pos.style.display !== 'none';
      const build = k => {
        key = k; vases = [];
        stopAmb(.6);
        { const ra = { kitchen: ['birds_chirp_1', .12], path: ['birds_chirp_1', .15], flowers: ['bee_buzz', .12], split: ['bee_buzz', .1] }[k]; if (ra) { const kk = k; if (!amb(ra[0], { vol: ra[1], dur: 4, fadeIn: 1 })) setTimeout(() => { if (key === kk) amb(ra[0], { vol: ra[1], dur: 3, fadeIn: 1 }); }, 1500); } } // 장소 소리는 작게, 잠깐만
        if (k === 'split') {
          T.clear();
          panel(T, 'flowers', 0, 272, 40); panel(T, 'shortcut', 288, 560, -20);
          T.el('rect', { x: -40, y: 270, width: 1080, height: 20, fill: '#F6ECD8' }, T.bg);
          T.el('rect', { x: -40, y: 290, width: 1080, height: 5, fill: '#000', 'fill-opacity': .18 }, T.bg);
          splitDots = splitDress(T);
          camSnap(500, 280, 1); quiet(); return;
        }
        if (k === 'cottage') { T.clear(); bgImage(T, 'cottage'); dress(T, 'cottage', RP, { bird: true }); camSnap(480, (T.viewWidth() < 990) ? 310 : 300, (T.viewWidth() < 990) ? 2.2 : 1.3); quiet(); return; }
        scene(BGKEY[k], CX[k]);
        if (k === 'home') { // 바구니와 식탁 위 음식 (담기는 basket:fill)
          put(T, basket, 500, 505); put(T, bread, 370, TY); put(T, milk, 440, TY); put(T, apple, 510, TY);
        }
        if (k === 'bed') put(T, frame, FRAME[0], FRAME[1], { s: FRAME[2] }); // 그림 속 빈 액자 안에 진짜 할머니 사진
        if (k === 'flowers') {
          ['yellow', 'red', 'blue'].forEach((c, i) => { const v = prop(T, 'vase_' + c, 104); v.color = c; v.bq = []; put(T, v, 380 + i * 120, 535); vases.push(v); });
        }
        if (k === 'table') { put(T, bread, 480, 296); put(T, milk, 555, 296); put(T, apple, 630, 296); }
        /* 2026-12-14 원작 결말(놀이판과 같은 자리) */
        if (k === 'gulp') {   // 8장 끝 그대로: 침대 속 늑대 할머니와 놀란 빨간 모자 → 첫 줄에서 암전
          put(T, frame, FRAME[0], FRAME[1], { s: FRAME[2] }); put(T, wolf, ...BED_WOLF); put(T, hood, 640, 510, { look: 'surprise', to: 'left' });
          see([wolf, hood], null, 0);
        }
        if (k === 'hunter') { roomWolf('full'); put(T, hunter, 1150, 510, { look: 'walk', to: 'left' }); see([[428, 580], [702, 925]], null, 0, { skip: [wolf] }); }
        if (k === 'stones') {
          roomWolf('sleep'); putPile();
          put(T, granny, RM.granny, 510, { look: 'stand', to: 'right' }); put(T, hunter, RM.hunter, 510, { look: 'scissors', to: 'right' }); put(T, hood, RM.hood, 512, { look: 'carry', to: 'right' });
          see([...stones, hood], null, 0);
        }
      };
      const walkLooks = a => { let n = 0; const iv = setInterval(() => { n++; a.look(n % 2 ? 'walk2' : 'walk'); }, 350); return () => clearInterval(iv); };
      const actorVerb = (n, a) => (op, spec) => {
        if (op === 'at') {
          let [x, y = 505] = nums(spec); let o = {};
          const f = FIX[key] && FIX[key][n];
          if (f) { [x, y, o] = f; }
          else if (isRoom() && n === 'wolf') { roomWolf(a.cur === 'heavy' || a.cur === 'fall' || a.cur === 'sleep' ? a.cur : 'full'); return; }
          else if (isRoom() && n === 'hunter' && x >= 900) x = 1150;
          put(T, a, x, y, o);
          return;
        }
        if (op === 'look') {
          const k = (LOOKMAP[n] && LOOKMAP[n][spec]) || spec;
          if (n === 'hood' && spec === 'spin') { a.look('joy'); return a.hop(40, 500); }
          if (n === 'wolf' && isRoom()) { if (k === 'heavy') return wolfWake(); if (k === 'fall') return wolfFall(); roomWolf(k); return; }   // 방 안 늑대: 침대(full·sleep)·바닥(heavy·fall) 자리
          if (n === 'hunter' && k === 'scissors') { a.look('scissors', 'right'); if (RP) see([hunter, wolf], null, rI() ? 0 : 700); return; }
          a.look(k); return;
        }
        if (op === 'to') { a.turn(spec); return; }
        if (op === 'hide') { hide(a); return; }
        if (op === 'hop') { a.hop(30, 420); popSfx(T); return; }
        if (op === 'walk') {
          let [x, y = a.y] = nums(spec);
          if (rI()) { a.place(x, y); return; }
          if (n === 'hunter' && isRoom()) x = RM.hunter;
          if (n === 'wolf') { AudioFX.sfx('whoosh', .6); if (key === 'split') followDots(splitDots); return a.move(x, y === 480 || y === 470 ? 535 - (key === 'split' ? 0 : 15) : y, key === 'split' ? 2400 : 1300, 'ease-in'); }
          const dx = x - a.x;
          if (n === 'hood') {
            a.look('walk', dx >= 0 ? 'right' : 'left');
            const stop = walkLooks(a);
            return a.move(x, y, Math.max(600, Math.abs(dx) * 6)).finally(stop);
          }
          if (n === 'hunter') { a.look('walk', 'left'); return a.move(x, y, 1200); }
          return a.move(x, y, 900);
        }
      };
      const CUTH = { tail: [2600], whisper: [2600], dash: [2400, 'whoosh'], gulp: [2600], granwolf: [2600], jumpup: [2600, 'thud'], snip: [2600, 'pop_out'], stones: [2600, 'tiptoe_pizz'] }; // 잠자리용: pow 대신 부드러운 소리
      const acts = {
        set(k) {
          if (rI()) { build(k); return; }
          return T.sceneCard(CARDS[k] != null ? CARDS[k] : '', () => build(k));
        },
        cam(a, y, z) {
          if (a === 'snap') { camSnap(+y, +arguments[3] || 280, +arguments[3] ? 1 : 1); return; }
          return;
        },
        basket(op) {
          if (op !== 'fill' || rI()) return;
          return (async () => {
            for (const it of [bread, milk, apple]) {
              popSfx(T); await it.move(500, 480, 450, 'ease-in'); hide(it); basket.hop(14, 260);
            }
          })();
        },
        hood_on() { },
        pinky() { popSfx(T); hood.hop(36, 450); lyHop('bird', 10, 300); if (mama.pos.isConnected && here(mama)) mama.hop(20, 450); if (key === 'table') granny.hop(20, 450); },
        flowers(op) {
          if (op !== 'pick') return;
          hood.hop(16, 420); popSfx(T);
          const seq = ['red', 'yellow', 'blue', 'blue', 'red', 'yellow'];
          (async () => { // 말과 동시에 여섯 송이를 같은 색 꽃병에 (놀이판 짝 맞추기를 저절로)
            for (const col of seq) {
              if (key !== 'flowers') return;
              const answer = vases.find(v => v.color === col); if (!answer) return;
              const fl = prop(T, 'flower_' + col, 130); put(T, fl, 500, 340); fl.pos.animate([{ opacity: 0 }, { opacity: 1 }], 150);
              await fl.move(answer.x, 440, 380, 'ease-in'); hide(fl);
              const n = answer.bq.length;
              const f2 = prop(T, 'flower_' + col, 70 + n * 16); put(T, f2, answer.x + (n % 2 ? 22 : -22) * (1 + n * .4), 440 - n * 6);
              answer.bq.push(f2); T.world.appendChild(answer.pos); answer.hop(14, 260); popSfx(T);
              await sleep(120);
            }
          })();
        },
        vases() { },
        door(op) { if (op === 'knock') return (async () => { for (let k = 0; k < 3; k++) { hood.hop(8, 200); lyHop('bird', 6, 250); await sleep(260); } })(); },
        window(op) { if (op === 'knock') knock(T); },
        /* 원작 결말(2026-12-14): 암전·방·가위·안기·돌·물러서기·기뻐하기. 화면이 꺼지면 움직임 없이 끝 자리만(quick) */
        blackout(op, word) { const on = op === 'in'; if (on) elHit(1.6); return blackout(on, on ? word : '', on ? 380 : 600); },
        room(look) { key = 'room'; scene('room', 620); hide(hood); roomWolf(look || 'full'); see([wolf], null, 0); },
        snip() { return snipSnip(); },
        hug() { return hugUp(); },
        stones(op) { if (op === 'fill') { if (RP) see([wolf], null, rI() ? 0 : 700); return fillStones(); } },
        back() { return stepBack(); },
        cheer() { cheer(); },
        snacks(op) {
          if (op !== 'share') return;
          const plan = [[bread, granny], [milk, hood], [apple, hunter]];
          return (async () => {
            for (const [it, who] of plan) { popSfx(T); await it.move(who.x, who.y - 105 * (who.sc || 1), 520); who.hop(20, 300); }
          })();
        },
        cut(k) {
          const [hold, sfx] = CUTH[k] || [2600];
          return T.cutImage([{ src: cutSrc(k), sfx, hold }], { hold });
        },
        fx(n) {
          if (n === 'knock') knock(T);
          else if (n === 'whoosh') AudioFX.sfx('whoosh', .6);
          else if (n === 'pow') sfx('thud', .4); // 잠자리용: 센 소리 대신
          else if (n === 'ding') AudioFX.ding && AudioFX.ding();
          else popSfx(T);
        },
        pop(spec) { const a = String(spec).split(','); T.pop(+a[0], +a[1], tr(a.slice(2).join(',')), ['쿨쿨…', '드르렁…'].includes(a.slice(2).join(',')) ? '#5C6BC0' : undefined); },
      };
      Object.keys(A).forEach(n => { acts[n] = actorVerb(n, A[n]); });
      /* 이름이 겹치는 동사: wolf:wobble·wolf:fall / granny:out / hood:out 은 배우 동사에 얹는다(2026-12-14) */
      const wv = acts.wolf; acts.wolf = (op, spec) => {
        if (op === 'wobble') { wolfWobble(); return; }
        if (op === 'fall') { if (quick()) wolfFall(); else setTimeout(wolfFall, FALL_MS()); return; }   // '쿵!' 낭독에 맞춰(기다리지 않음)
        if (op === 'flee') { wolfFlee(); return; }   // 뒤뚱뒤뚱 숲으로(기다리지 않음, 화면이 꺼져 있으면 곧바로 사라짐)
        return wv(op, spec);
      };
      const gv = acts.granny; acts.granny = (op, spec) => (op === 'out' ? grannyOut() : gv(op, spec));
      const hv = acts.hood; acts.hood = (op, spec) => (op === 'on' ? popSfx(T) : op === 'out' ? hoodOut() : hv(op, spec));
      /* cam:snap:x,y,z 는 콜론으로 잘려 cam('snap','480,310,2.2') 로 온다. cam:wide / cam:620 */
      acts.cam = (a, spec) => {
        if (a === 'snap') { const [x, y, z] = nums(spec); camSnap(x, !(T.viewWidth() < 990) && z > 1.3 ? 300 : y, (T.viewWidth() < 990) ? z : Math.min(z, 1.3)); return; }
        if (a === 'wide') { if (key === 'cottage') return; camSnap(RP ? (CX[key] || 500) : 500, 280, 1); return; }
        const x = +a; if (RP && key === 'hunter' && here(wolf)) { see([[428, 580], [702, 925]], null, 0, { skip: [wolf] }); return; }   // 세로(2026-12-08): 창문과 코 고는 늑대를 한 화면에
        if (!isNaN(x)) camSnap(RP ? x : 500, 280, 1);
      };
      acts.vases = () => { };
      acts.pinky = acts.pinky;
      return acts;
    })();
    /* 읽어 주기 효과음 동사 (2026-10-28 사용자 결정: 놀이판과 같은 효과음). 대본 before/after 에 sfx:이름:음량, sfxs:이름들:간격ms:음량 으로 넣는다.
       기다리지 않고(null 반환), 실패해도 낭독을 막지 않는다. 낭독 전에 장면이 순식간에 놓이는 중(readInstant)에는 울리지 않는다. */
    if (READ_ACTS && typeof READ_ACTS === 'object') {
      READ_ACTS.sfx = (n, v) => { try { if (!T.readInstant()) AudioFX.sfx(n, +v || .55); } catch (e) { /* 무시 */ } return null; };
      READ_ACTS.sfxs = (list, step, v) => { try { if (T.readInstant()) return null; String(list).split(',').forEach((n, i) => setTimeout(() => { try { AudioFX.sfx(n, +v || .55); } catch (e) { /* 무시 */ } }, i * (+step || 260))); } catch (e) { /* 무시 */ } return null; };
    }
    if (READ_ACTS && typeof READ_ACTS === 'object') READ_ACTS.finale = () => { finaleMusic(); return null; }; // 끝 축하 음악 (2026-10-31 사용자 지시)
    if (READ_ACTS && typeof READ_ACTS === 'object') { // 짧은 배경 소리·동물 소리 동사: amb:이름:음량:초, animal:이름:음량
      READ_ACTS.amb = (n, v, d) => { try { if (!T.readInstant()) AudioFX.ambient(n, { vol: +v || .15, dur: +d || 3, fadeIn: 1 }); } catch (e) { /* 무시 */ } return null; };
      READ_ACTS.animal = (n, v) => { try { if (!T.readInstant()) AudioFX.animal(n, +v || .4); } catch (e) { /* 무시 */ } return null; };
    }
    if (T.reading()) intro.go(300); // 시작 음악 (읽어 주기)
    /* 살금살금 변주(2026-11-21, 2026-12-14 원작 결말): 늑대가 할머니 집에 먼저 간 때부터 빨간 모자를 삼킬 때까지와 돌멩이 장면. 놀이는 장면 카드 이름으로, 읽어 주기는 세트 이름(set:<키>)으로 고른다
       (읽어 주기 장면 이름은 놀이와 달라 둘 다 본다. 이름 없는 넘김('')은 지금 곡 그대로) */
    {
      const TENSE = ['늑대가 먼저', '이상해요', '꿀꺽!', '돌멩이'], CALM = ['심부름', '약속', '숲길', '늑대', '꽃밭', '사냥꾼', '차 마시기'];   // 2026-12-14: 옷장 대신 꿀꺽!(암전), 돌멩이는 살금살금
      const has = (L, x) => L.some(k => k === x || (T.tr && T.tr(k) === x));
      const sc2 = T.sceneCard; T.sceneCard = function (label, ...a) { try { const l = String(label || ''); if (has(TENSE, l)) elFor('el_red_hood_tense'); else if (has(CALM, l)) elFor(EL_MAIN); } catch (e) { /* 무시 */ } return sc2.call(this, label, ...a); };
      if (READ_ACTS && typeof READ_ACTS === 'object' && typeof READ_ACTS.set === 'function') {
        const set0 = READ_ACTS.set, TK = ['split', 'cottage', 'bed', 'gulp', 'stones'];
        READ_ACTS.set = function (k, ...a) { try { if (TK.includes(k)) elFor('el_red_hood_tense'); else if (k === 'hunter' || k === 'table' || k === 'home' || k === 'promise' || k === 'path' || k === 'wolf' || k === 'flowers') elFor(EL_MAIN); } catch (e) { /* 무시 */ } return set0.call(this, k, ...a); };
      }
    }
    if (READ_ACTS && typeof READ_ACTS === 'object') READ_ACTS.classical = n => { try { if (!T.readInstant()) classical(n); } catch (e) { /* 무시 */ } return null; }; // 클래식 읽기 동사 classical:<곡>
    if (T.reading()) { const rr = await T.readPlay(READ_ACTS); await finaleWait(); elOff(2); stopAmb(.5); return rr; }

    /* --- 1. 바구니 싸기 --- */
    scene('kitchen');
    const P = T.viewWidth() < 990; /* 세로 화면은 약 430 폭만 보인다 */
    put(T, mama, P ? 340 : 290, 510, { to: "right", s: P ? .8 : 1 });
    put(T, hood, P ? 645 : 700, 510, { look: "joy", to: "left", s: P ? .8 : 1 });
    put(T, basket, 500, 505);
    const TABLE_Y = 336; // 그림 속 식탁 윗면(무대 x 300~570, y≈327)
    put(T, bread, 370, TABLE_Y); put(T, milk, 440, TABLE_Y); put(T, apple, 510, TABLE_Y);
    await T.curtain(true);
    intro.go(); // 시작 음악 (놀이)
    await say('어느 날, 집에서 엄마가 빨간 모자에게 바구니를 건넸어요.');
    await say('엄마가 빨간 모자에게 말했어요. "할머니가 아프시단다. 맛있는 걸 가져다 드리렴."');
    let askG1 = '빵, 우유, 사과를 바구니에 담아요!'; // 안내는 첫 번째 누름에만 (T.ask)
    const askOnce1 = f => { const g = askG1; askG1 = null; return g ? T.ask(g, f) : f(); };
    const pack = [[bread, '하나!'], [milk, '둘!'], [apple, '셋!']];
    for (const [it, word] of pack) {
      await askOnce1(() => T.tap(live(it), { prompt: '톡! 바구니에 담아요.' }));
      it.pos.style.pointerEvents = 'none';
      sfx('marimba_' + (pack.findIndex(q => q[0] === it) + 1), .6) || popSfx(T); T.pop(it.x, it.y - 130, word); // 하나, 둘, 셋: 한 음씩
      await it.move(500, 480, 450, 'ease-in');
      hide(it); basket.hop(14, 260);
    }
    await say('셋! 바구니가 가득 찼어요.');
    await say('엄마가 빨간 모자를 머리에 씌워 주었어요. 빨간 모자가 한 번 빙글 돌았어요.');
    await say('할머니 댁은 숲 건너 저쪽, 꼬불꼬불 숲길 끝에 있었지요.');
    await hood.hop(40, 500);

    /* --- 2. 약속 --- */
    await T.sceneCard('약속', () => {
      scene('door');
      put(T, mama, 400, 510, { look: 'a', to: 'right' });
      put(T, hood, 600, 510, { look: 'joy', to: 'left' });
    }, hood.pos);
    await say('"길에서 벗어나면 안 돼. 모르는 사람과 이야기하지도 마."');
    await say('"네, 엄마! 약속해요."');
    await T.tap(live(hood), { prompt: '빨간 모자를 톡! 새끼손가락을 걸어요.' });
    popSfx(T); T.pop(500, 200, '약속!');
    lyHop('bird', 10, 300); setTimeout(() => lyHop('bird', 10, 300), 320);
    await Promise.all([hood.move(535, 510, 500, 'ease-out'), hood.hop(36, 450), mama.hop(20, 450)]);   // 2026-11-02 싱크: 새끼손가락이 닿게 엄마 곁으로
    await say('엄마와 빨간 모자는 새끼손가락을 걸었어요.');
    await say('빨간 모자는 바구니를 달랑달랑 흔들며 집을 나섰어요.');

    /* --- 3. 숲길 --- */
    await T.sceneCard('숲길', () => {
      scene('trail');
      put(T, hood, 380, 515, { look: 'walk', to: 'right', s: .95 });
    }, hood.pos);
    amb('birds_chirp_1', { vol: .25, dur: 4 }); // 숲 새소리
    classical('moment_musical3'); // 콧노래 부르며 숲길 산책: 슈베르트 〈악흥의 순간〉 3번(피아노) 18초
    await say('빨간 모자는 콧노래를 부르며 숲길을 걸어요.'); // 숲길은 저절로 (2026-10-19)
    await say('새들은 짹짹, 다람쥐는 쪼르르! 숲은 참 평화로웠지요.');
    let step = 0;
    const trailStep = _ => {
      step++; hood.look(step % 2 ? 'walk2' : 'walk');
      hood.move(hood.x + 55, 515 + step * 2, 420); hood.hop(14, 380);
      AudioFX.sfx('step_grass', .4);
    };
    // 저절로 (2026-10-19 톡 조작 정리)
    for (let i = 1; i <= 3; i++) { await trailStep(i); await sleep(600); }
    await sleep(500);
    sfx('peek_pop', .6);
    await Promise.all([T.cutImage([{ src: cutSrc('tail'), hold: 2600 }], { hold: 2600 }), say('어, 나무 뒤에서 뭔가 보슬보슬한 게 살짝 보였어요. 꼬리였나 봐요!')]);   // 2026-11-02 싱크: 컷이 대사 동안 보이게

    /* --- 4. 늑대의 꾀 --- */
    await T.sceneCard('늑대', () => {
      scene('tree', 560);
      put(T, wolf, 650, 500, { look: 'peek', to: 'left' });
      put(T, hood, 400, 510, { look: 'wonder', to: 'right' });
    }, wolf.pos);
    elfx('el_tiger_sneak', .6) || sfx('tiptoe_pizz', .6); // 늑대가 슬그머니 (악당 약음 금관 녹음, 2026-11-21)
    await say('나무 옆에서 늑대가 슬그머니 나왔어요. "빨간 모자 아가씨, 어디 가니?"');
    await say('"할머니 댁에 가요." 빨간 모자가 대답했어요.');
    await say('늑대는 입맛을 쩝쩝 다시며 눈을 번뜩였어요.');
    await Promise.all([T.cutImage([{ src: cutSrc('whisper'), hold: 2600 }], { hold: 2600 }), say('"꽃을 따 가면 할머니가 참 좋아하실 텐데~"')]);
    hood.look('joy'); await hood.hop(34, 420);
    sfx('ding_glock', .5); // 꽃을 따 가자는 생각
    await say('"좋은 생각이에요!" 빨간 모자는 엄마와 한 약속을 깜빡하고 말았어요.');
    await say('빨간 모자는 숲길을 벗어나 꽃밭으로 들어갔어요.');

    /* --- 5. 꽃밭: 같은 색 꽃병에 --- */
    await T.sceneCard('꽃밭', () => {
      scene('flowers');
      hood.pos.style.display = 'none'; wolf.pos.style.display = 'none';
    }, hood.pos);
    const bouquet = T.el('g', {}, T.world);
    const colors = ['yellow', 'red', 'blue'];
    const NAME = { red: '빨간', yellow: '노란', blue: '파란' };
    const vases = colors.map((c, i) => {
      const v = prop(T, 'vase_' + c, 104); v.color = c; v.bq = [];
      widen(T, v, 100, 110); put(T, v, 380 + i * 120, 535); return v;
    });
    put(T, hood, P ? 340 : 270, 330, { look: 'pick', to: 'right', s: .75 }); // 2026-10-20 세로 화면에서 왼쪽 밖으로 잘리던 것
    amb('bee_buzz', { vol: .2, dur: 3 }); // 벌 윙윙
    sfx('question', .6);
    let askG2 = '꽃밭에 알록달록 꽃이 가득해요. 꽃을 같은 색 꽃병에 쏙쏙 담아요!'; // 안내는 첫 번째 누름에만 (T.ask)
    const askOnce2 = f => { const g = askG2; askG2 = null; return g ? T.ask(g, f) : f(); };
    const seq = ['red', 'yellow', 'blue', 'blue', 'red', 'yellow'];
    for (const [i, col] of seq.entries()) {
      const fl = prop(T, 'flower_' + col, 130);
      put(T, fl, 500, 340);
      fl.pos.animate([{ opacity: 0 }, { opacity: 1 }], 300);
      await fl.hop(30, 400);
      const answer = vases.find(v => v.color === col);
      await askOnce2(() => T.choose(vases.map(v => ({ el: live(v), ok: v === answer,
        onWrong: async () => { v.wiggle(8, 380); AudioFX.miss && AudioFX.miss(); } })), {
        prompt: `${NAME[col]} 꽃이에요! 같은 색 꽃병을 톡!`, where: '꽃이랑 색깔이 같은 꽃병이 어디 있을까?', who: `${NAME[col]} 꽃병이에요! 반짝이는 꽃병을 눌러 봐요!` }));
      popSfx(T);
      await fl.move(answer.x, 440, 420, 'ease-in');
      hide(fl);
      const n = answer.bq.length;
      const f2 = prop(T, 'flower_' + col, 70 + n * 16); put(T, f2, answer.x + (n % 2 ? 22 : -22) * (1 + n * .4), 440 - n * 6);
      bouquet.appendChild(f2.pos); answer.bq.push(f2); T.world.appendChild(answer.pos);
      answer.hop(14, 260);
      T.pop(answer.x + (n % 2 ? 50 : -50), 360 - (n > 1 ? 40 : 0), ['하나!', '둘!', '셋!', '넷!', '다섯!', '여섯!'][i]);
      await sleep(300);
    }
    await say('꽃병마다 꽃다발이 활짝! 빨간 모자는 꽃을 따느라 시간 가는 줄 몰랐어요.');

    /* --- 6. 늑대가 먼저 (분할 화면) --- */
    await T.sceneCard('늑대가 먼저', () => {
      T.clear();
      panel(T, 'flowers', 0, 272, 40); panel(T, 'shortcut', 288, 560, -20);
      T.el('rect', { x: -40, y: 270, width: 1080, height: 20, fill: '#F6ECD8' }, T.bg);
      T.el('rect', { x: -40, y: 290, width: 1080, height: 5, fill: '#000', 'fill-opacity': .18 }, T.bg);
      pan(); lastSee = null;
      put(T, hood, 500, 268, { look: 'pick', to: 'right', s: .62 });
      put(T, wolf, -200, 535, { look: 'run', to: 'right' });
      runDots = splitDress(T);
    }, wolf.pos);
    hood.hop(16, 420);
    sfx('zip_away', .6); followDots(runDots); // 늑대가 지름길로 쌩 (2026-11-02 싱크: 대사와 함께 달린다)
    await Promise.all([say('위에서는 빨간 모자가 꽃을 따요. 아래에서는 늑대가 지름길로 달려가요!'), wolf.move(1200, 535, 2400, 'ease-in')]);
    await T.cutImage([{ src: cutSrc('dash'), sfx: 'zip_away', hold: 2400 }], { hold: 2400 });
    await T.sceneCard('', () => { T.clear(); bgImage(T, 'cottage'); dress(T, 'cottage', P); lastSee = null; camSnap(480, (T.viewWidth() < 990) ? 310 : 300, (T.viewWidth() < 990) ? 2.2 : 1.3); hide(hood); hide(wolf); }, wolf.pos); // 꿀꺽: 새는 놀라 날아간 뒤라 없다
    await say('늑대는 빨간 모자보다 먼저 할머니 집에 가려 했어요.');
    knock(T); setTimeout(() => sfx('whistle_down', .5), 1300); // 똑똑똑, 꿀꺽은 만화 소리로
    await Promise.all([say('똑똑똑… 문이 닫히고… 꿀꺽!'), T.cutImage([{ src: cutSrc('gulp'), hold: 2600 }], { hold: 2600 })]);   // 2026-11-02 싱크: 꿀꺽 컷이 대사 동안
    await T.sceneCard('', () => { scene('bed', 590); put(T, frame, FRAME[0], FRAME[1], { s: FRAME[2] }); put(T, wolf, ...BED_WOLF); see([wolf], null, 0); }, wolf.pos);   // 빈 액자 안에 할머니 사진(뒤 장면과 같게). 세로: 침대 속 늑대가 온전히(액자는 반만 걸리지 않게 화면 밖으로)
    await say('늑대는 할머니의 잠옷을 입고 침대에 누웠어요.');
    await say('"흐흐, 이제 빨간 모자만 기다리면 되겠군." 늑대는 이불을 코까지 끌어올렸어요.');

    /* --- 7. 할머니 집 --- */
    await T.sceneCard('', () => {
      /* 가로: 이 장면은 안에서 확대 전환이 없어 1.5까지 허용(2026-10-24 사용자 판단) — 작은 빨간 모자가 묻히지 않게 */
      T.clear(); bgImage(T, 'cottage'); dress(T, 'cottage', P, { bird: true }); lastSee = null; camSnap(480, (T.viewWidth() < 990) ? 310 : 320, (T.viewWidth() < 990) ? 2.2 : 1.5);
      put(T, hood, 470, 366, { look: 'knock', to: 'left', s: .34 });
    }, wolf.pos);
    /* 누르는 영역(2026-11-24 아스트라 A): 눈에 보이는 문짝 전체와 빨간 모자를 함께 덮는 투명 영역 하나. 문을 눌러도, 빨간 모자를 눌러도 노크가 난다 (세로 휴대폰에서도 짧은 변 80px 이상) */
    await say('꽃을 다 딴 빨간 모자는 다시 숲길을 걸어갔어요.');
    const doorHot = hotRect(T, 438, 262, 112, 108);
    await T.ask('빨간 모자는 숲속 할머니 집에 도착했어요. 문을 톡 두드려요!', () => T.tap(doorHot, { prompt: '문을 톡! 똑똑똑 두드려요.' }));
    doorHot.remove();
    for (let k = 0; k < 3; k++) { knock(T); T.pop(560, 250, '똑!'); lyHop('bird', 6, 250); await hood.hop(8, 200); }
    await say('"들어오렴~" 안에서 쉰 목소리가 들렸어요.');
    await say('빨간 모자는 문을 열고 침대 곁으로 다가갔어요.');

    /* --- 8. 이상한 할머니 --- */
    await T.cutImage([{ src: cutSrc('granwolf'), hold: 2600 }], { hold: 2600 });
    await T.sceneCard('이상해요', () => {
      scene('bed', P ? 470 : 590);
      put(T, wolf, ...BED_WOLF); /* 침대 매트리스 위로(2026-11-24 아스트라 C: 양탄자 앞이 아니라 침대 속 할머니로 읽히게) */
      put(T, frame, FRAME[0], FRAME[1], { s: FRAME[2] }); // 그림 속 빈 액자 안에 진짜 할머니 사진
      put(T, hood, ...BED_HOOD); // 왼쪽 침대 속 늑대를 본다
      see([wolf, hood], null, 0);   // 세로: 침대 속 늑대와 빨간 모자를 한 화면에(2026-12-08)
    }, wolf.pos);
    await say('"할머니, 저 왔어요!" 그런데 침대에 누운 할머니가 어딘가 이상해요.');
    const [WX, WG] = BED_WOLF, WHt = 405 * RS.wolf_granny, WW = WHt * ASP.wolf_granny;
    const px = f => WX - WW / 2 + f * WW, py = f => WG - WHt + f * WHt;
    const parts = {
      ear: { at: [px(.35), py(.14)], r: 32, q: '"할머니, 귀가 왜 이렇게 커요?"', a: '"네 말을 잘 들으려고 그렇지~"', w: '뾰족 귀!' },
      eye: { at: [px(.61), py(.26)], r: 28, q: '"할머니, 눈이 왜 이렇게 노랗고 커요?"', a: '"너를 잘 보려고 그렇지~"', w: '노란 눈!' },
      /* 입: 그림에서 잰 주둥이(크림) x .60~.84·y .34~.44, 안경 아래끝 y .35 — 원이 안경을 덮지 않게 주둥이 가운데로 내리고 작게 (2026-10-27) */
      mouth: { at: [px(.75), py(.40)], r: 24, q: '"할머니, 입이 왜 이렇게 길어요?"', a: '"너와 이야기를 나누려고 그렇지~"', w: '긴 입!' },
    };
    const left = Object.keys(parts);
    const PROMPT = '사진 속 할머니와 달라 보이는 곳을 톡!';
    sfx('question', .6);
    let askG4 = '벽에 걸린 진짜 할머니 사진과 비교해서 다른 곳을 찾아봐요!'; // 안내는 첫 번째 찾기에만 (T.ask)
    const askOnce4 = f => { const g = askG4; askG4 = null; return g ? T.ask(g, f) : f(); };
    /* 세로(2026-12-08): 벽 사진은 늑대·빨간 모자와 한 화면에 들어가지 않으므로, 안내가 '벽에 걸린 진짜 할머니 사진'을 말할 때 사진 쪽으로 옮겼다가 늑대로 돌아온다.
       찾기를 먼저 누르면 바로 멈춘다 */
    let photoTour = PV();
    if (photoTour) (async () => {
      await sleep(250); if (!photoTour) return; await see([frame], [hood], 900);
      await sleep(1300); if (!photoTour) return; await see([wolf, hood], null, 900); photoTour = false;
    })();
    const endTour = () => { if (photoTour) { photoTour = false; return see([wolf, hood], null, 500); } return Promise.resolve(); };
    while (left.length) {
      const p = parts[await askOnce4(() => findSpot(T, left.map(k => ({ key: k, ...parts[k] })), PROMPT, () => wolf.wiggle(4, 400)))];
      const got = { key: left.find(k => parts[k] === p) };
      left.splice(left.indexOf(got.key), 1);
      ring(T, p.at[0], p.at[1], p.r + 8);
      /* 세로(2026-12-08): 부위로 2배 당기면 빨간 모자가 화면 밖으로 나가 묻는 사람이 안 보였다 → 세로는 확대 없이 늑대와 빨간 모자를 함께 둔다. 가로는 그대로 */
      if (P) await endTour(); else await T.camTo(475, 276, 1.1, 600);
      popSfx(T); T.pop(WX + WW / 2 + 100, p.at[1] + 55, p.w);
      await say(p.q); await say(p.a);
      if (P) await see([wolf, hood], null, 500); else await T.camTo(590, 280, 1, 500);
      if (!left.length) break;
      await say('빨간 모자는 고개를 갸웃했어요. 또 이상한 곳이 있나 봐요.');
    }
    wolf.wiggle(8, 500); T.pop(WX + WW / 2 + 100, py(.40) + 55, '어흥!');
    await say('"어흥! 내가 누군지 알겠니?"'); /* 세 곳을 모두 찾은 뒤에 정체를 드러낸다(2026-11-24 아스트라) */
    hood.look('surprise'); hood.hop(30, 350);
    await say('빨간 모자는 깜짝 놀랐어요. 이 사람은 할머니가 아니에요!');

    /* --- 9. 꿀꺽! (2026-12-14 원작 결말, VISUAL_PLAN.md §15) ---
       옷장에 숨던 장면 대신 늑대가 빨간 모자도 삼킨다. 삼키는 순간은 보이지 않게: 덤벼드는 컷 → 암전 + '꿀꺽!' → 밝아지면 배가 빵빵한 늑대가 침대에서 코를 곤다 */
    await T.cutImage([{ src: cutSrc('jumpup'), sfx: 'surprise_sting', hold: 2200 }], { hold: 2200 });
    elFor('el_red_hood_tense');
    await blackout(true, '꿀꺽!');
    sfx('gulp', .75); setTimeout(() => sfx('whistle_down', .5), 500); elHit(1.6);
    await say('늑대가 벌떡 일어나 빨간 모자도 꿀꺽 삼켜 버렸어요!');
    scene('room', 620); hide(hood); roomWolf('full'); see([wolf], null, 0);
    await blackout(false, '', 600);
    sfx('el_snore', .55); T.pop(760, 250, '드르렁…', '#5C6BC0');
    await say('배가 빵빵해진 늑대는 침대에 누워 드르렁드르렁 코를 골았어요.');
    sfx('sleepy_tuba', .45); await sleep(300);

    /* --- 10. 사냥꾼: 창문 톡 → 사냥꾼이 들어와 가위로 싹둑(사냥꾼 톡) → 빨간 모자·할머니가 나온다 --- */
    await T.sceneCard('사냥꾼', () => { pan(620); see([[428, 580], [702, 925]], null, 0, { skip: [wolf] }); }, wolf.pos);   // 세로(2026-12-08): 창문과 코 고는 늑대를 한 화면에
    const windowHot = P ? hotRect(T, 428, 140, 152, 170) : hotRect(T, 420, 140, 160, 170);   // 세로: 코 고는 늑대와 함께 볼 때 왼쪽 끝 2단위가 화면 밖이라 8 좁힘(화면 약 124px)
    sfx('el_snore', .45);
    await T.ask('창밖으로 지나가던 사냥꾼이 코 고는 소리를 들었어요. 창문을 톡톡 두드려 봐요!', () => T.tap(windowHot, { prompt: '창문을 톡!' }));
    windowHot.remove();
    knock(T); T.pop(500, 120, '똑똑!');
    put(T, hunter, 1150, 510, { look: 'walk', to: 'left' });
    await say('"이상한 코골이네? 할머니 댁에 무슨 일이 있나?" 사냥꾼이 방 안으로 들어왔어요.');
    await hunter.move(RM.hunter, 510, 1200);
    hunter.look('scissors', 'right');   // 침대 속 늑대 쪽(오른쪽)을 본다
    if (P) see([hunter, wolf], null, 700);
    await say('"늑대잖아! 배가 이렇게 불룩한 걸 보니, 할머니를 삼켰구나!"');
    /* 한 번 누르면 싹둑 세 번은 저절로(사냥꾼이 자른다, 아이는 사냥꾼을 누른다) */
    await T.ask('사냥꾼 아저씨를 톡! 커다란 가위로 늑대 배를 싹둑싹둑 잘라요.', () => T.tap(live(hunter), { prompt: '사냥꾼 아저씨를 톡! 커다란 가위로 늑대 배를 싹둑싹둑 잘라요.' }));
    hunter.pos.style.pointerEvents = 'none';
    await Promise.all([snipSnip(), say('사냥꾼은 커다란 가위로 늑대 배를 싹둑싹둑 잘랐어요.')]);
    await T.cutImage([{ src: cutSrc('snip'), sfx: 'pop_out', hold: 2600 }], { hold: 2600 });
    await Promise.all([hoodOut(), say('그러자 빨간 모자가 폴짝 뛰어나왔어요!')]);
    hood.turn('right');   // 사냥꾼 아저씨를 본다
    await say('"아, 무서웠어요! 늑대 배 속은 정말 깜깜했어요!"');
    await Promise.all([grannyOut(), say('이어서 할머니도 영차, 밖으로 나왔어요. 둘 다 다친 데 없이 멀쩡했어요!')]);
    await Promise.all([hugUp(), say('"아이고, 우리 강아지!" 할머니는 빨간 모자를 꼭 끌어안았어요.')]);

    /* --- 10-4. 돌멩이: 빨간 모자가 돌을 가져온다 → 돌멩이 톡(세 개가 저절로 배에 쏙) → 깬 늑대가 쿵 --- */
    await T.sceneCard('돌멩이', () => {
      scene('room', 500); roomWolf('sleep'); putPile();
      put(T, granny, RM.granny, 510, { look: 'stand', to: 'right' });
      put(T, hunter, RM.hunter, 510, { look: 'scissors', to: 'right' });
      put(T, hood, RM.hood, 512, { look: 'carry', to: 'right' });
      see([...stones, hood], null, 0);
    }, hood.pos);
    sfx('tiptoe_pizz', .55);
    await say('빨간 모자는 얼른 밖에서 커다란 돌멩이를 가져왔어요.');
    const stoneHot = pileHot();
    await T.ask('돌멩이를 톡! 늑대 배에 쏙쏙 채워 넣어요.', () => T.tap(stoneHot, { prompt: '돌멩이를 톡! 늑대 배에 쏙쏙 채워 넣어요.' }));
    stoneHot.remove();
    await T.cutImage([{ src: cutSrc('stones'), sfx: 'tiptoe_pizz', hold: 2600 }], { hold: 2600 });
    if (P) see([wolf], null, 700);   // 세로: 돌이 들어가는 늑대 배 쪽
    await fillStones();
    await stepBack();
    wolfWake();
    await say('잠에서 깬 늑대가 벌떡 일어나 달아나려고 했어요.');
    wolfWobble();
    await say('"어이쿠, 배가 왜 이렇게 무겁지?"');
    await Promise.all([say('돌멩이가 너무 무거워서 늑대는 쿵! 넘어졌어요.'), sleep(FALL_MS()).then(wolfFall)]);   // '쿵!' 소리에 맞춰 넘어진다(말 다음 행동)
    await Promise.all([say('늑대는 무거운 배를 끌고 뒤뚱뒤뚱 숲으로 도망쳤어요. 그 뒤로 다시는 나타나지 않았어요.'), sleep(500).then(wolfFlee)]);   // 2026-12-14: 죽음 대신 도망
    elFor(EL_MAIN); cheer();
    await say('빨간 모자와 할머니와 사냥꾼은 모두 기뻐했어요.');

    /* --- 11. 차 마시기 --- */
    await T.sceneCard('차 마시기', () => {
      scene('table', 540);
      put(T, granny, P ? 625 : 650, 510, { look: 'tea', to: 'left', s: P ? .8 : 1 });
      put(T, hood, P ? 385 : 400, 510, { look: 'joy', to: 'right', s: P ? .8 : 1 });
      put(T, bread, 480, 296); put(T, milk, 555, 296); put(T, apple, 630, 296); // 그림 속 식탁 윗면
      [bread, milk, apple].forEach(a => T.world.appendChild(a.pos));
      put(T, hunter, P ? 712 : 770, 510, { look: 'laugh', to: 'left', s: P ? .8 : 1 });   // 2026-12-14: 카드 안에서 놓는다(아래 첫 줄 동안 사냥꾼이 없던 것)
    }, granny.pos);
    await say('이제 안심한 세 사람은 침대 곁에서 식탁으로 자리를 옮겼어요.');   // 읽어 주기 장면 잇기 줄을 놀이에도(2026-12-14)
    let askG3 = '할머니 집 식탁에서 모두 함께 차를 마셔요. 바구니 속 간식을 한 가지씩 나눠 줘요!'; // 안내는 첫 번째 누름에만 (T.ask)
    const askOnce3 = f => { const g = askG3; askG3 = null; return g ? T.ask(g, f) : f(); };
    const share = [[bread, granny, '할머니!', '빵은 할머니께 톡!'], [milk, hood, '빨간 모자!', '우유는 빨간 모자 톡!'], [apple, hunter, '아저씨!', '사과는 사냥꾼 아저씨 톡!']];
    put(T, hunter, P ? 712 : 770, 510, { look: 'laugh', to: 'left', s: P ? .8 : 1 });   // 2026-12-08 크기 일관성: 세로에서 사냥꾼만 .72 라 빨간 모자·할머니(.8)보다 10% 작았다 → 같은 .8, 커진 만큼 오른쪽(695→712)으로 할머니와 덜 겹치게
    for (const [it, who, word, pr] of share) {
      await askOnce3(() => T.tap(live(it), { prompt: pr }));
      it.pos.style.pointerEvents = 'none'; // 옮겨 놓은 간식이 뒤에 눌러야 할 빨간 모자를 덮지 않게
      popSfx(T); T.pop(who.x, 250, word);
      await it.move(who.x - (who === hood ? 0 : 0), who.y - 105, 520);
      who.hop(20, 300);
    }
    await say('"모두 고마워요!" 할머니는 활짝 웃었어요.');
    await say('"엄마 말을 안 들어서 큰일 날 뻔했어요." 빨간 모자는 고개를 푹 숙였어요.');   // 읽어 주기 인물 대사를 놀이에도(2026-12-14)
    await say('"이제 약속을 꼭 지킬게요. 길에서 벗어나지 않고, 모르는 사람과는 이야기하지 않을래요."');
    await T.tap(live(hood), { prompt: '빨간 모자를 톡! 다시 약속해요.' });
    popSfx(T); T.pop(hood.x, 200, '약속!');
    await Promise.all([hood.hop(40, 500), granny.hop(20, 500)]);
    T.confetti(); finaleMusic();
    await say('빨간 모자는 새끼손가락을 걸고, 오늘 일을 오래오래 기억했어요.');
    await finaleWait();
    elOff(2); T.finale(); stopAmb(.8);
    return '빨간 모자가 약속을 꼭 지켜요!';
  }

  Tale.mount({ title: '빨간 모자', subtitle: '할머니 댁 가는 숲길', read: true, run: T => run(Tale.api) });
})();
