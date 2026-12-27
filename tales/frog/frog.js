/* 황소와 개구리 — 페이퍼아트 그림 버전 (그림이 아직 없는 것은 임시 도형). 기획: TALES_PLAN.md §2
   "누가 더 커?" 비교 놀이 → 엄마개구리 부풀리기 → 뻥! 풍선처럼 날아다니다 퐁당 → 폴짝 대회 → 밤 연못 합창.
   3~4세 순화: 개구리는 터져 다치지 않는다 — 공기가 빠지며 날아다니다 원래 크기로 돌아온다.
   - 배경: 장면마다 한 장(assets/v3w/frog_bg_*.webp)을 무대 전체에 깐다. 깊이감은 그림 속 종이 층이 맡는다.
   - 배우: 같은 배우 틀(발끝 = 배우 y) 안에 그림(<image>)을 넣는다. 톡 대상·크기·방향·폴짝은 그대로. */
(() => {
  const C = { pine: '#3F6B4F', leaf: '#6E9A5B', lily: '#5E8A4A', cream: '#F6ECD8', gold: '#D9A94E', bark: '#6B4A32',
    indigo: '#1F2A56', lav: '#8B7BB8', persimmon: '#E8703A', pink: '#E8A0A0', ink: '#2E241C', sky: '#F2DFA8', snow: '#F4F6FA' };

  /* ================= 완성 그림 목록 =================
     null = 쓸 그림이 없어 임시 도형으로 그린다. 새 파일이 나오면 여기 한 줄만 바꾸면 된다.
     초록 캐릭터는 마젠타 배경으로 다시 뽑은 파일 (tools/gpu_night/jobs_green_redo.json).
     lilypad: 다시 뽑은 연잎에 붙어 나온 눈·볼을 지우고(assets/v3/frog_lilypad.png) 연꽃만 남겼다
     baby_sleep: 그림은 눈을 뜨고 있어서, 그 위에 감은 눈꺼풀(임시 도형)을 덧댄다 (BABY_LIDS) */
  const ART = {
    /* 화려한 다층 재기획(VISUAL_PLAN.md, 2026-10-23): 연잎 5장(낮·밤)·기린 자·풀밭 바닥은 옛 그림과 겹쳐 같은 자리라 PADS 그대로.
       밤 연못은 라이트박스(달·반딧불 구멍), 풀밭은 황소 정체가 드러나는 순간만 해 질 녘 라이트박스로 1.5초 크로스페이드했다 돌아온다 */
    bg_pond: 'v3w/frog_bg_pond_v2.webp', bg_meadow: 'v3w/frog_bg_meadow_v2.webp', bg_chart: 'v3w/frog_bg_chart_v2.webp',
    bg_night: 'v3w/frog_lb_pond_night.webp', lb_meadow: 'v3w/frog_lb_meadow_sun.webp',
    mom: 'v3w/frog_mom.webp', mom_flying: 'v3w/frog_mom_flying.webp', mom_puffed: 'v3w/frog_mom_puffed.webp', mom_dizzy: 'v3w/frog_mom_dizzy.webp',
    baby_sleep: 'v3w/frog_baby_sleep_shut2.webp', baby_awake: 'v3w/frog_baby_awake2.webp', baby_cover: 'v3w/frog_baby_cover.webp', // 2026-10-04: 눈 감은 아기 그림(코 방울) — 눈꺼풀 덧그림(BABY_LIDS)은 예전 그림(frog_baby_sleep)일 때만
    /* 2026-10-04 코드 도형을 대신하는 새 그림 (jobs_svg.json): 삼촌 개구리(밤 합창), 퀴즈 배지 6종.
       꼬리·발굽·뿔은 황소 전체가 그려져 나와서 그 부위만 오렸다 (스크래치 g1/conv_g1.py) */
    uncle: 'v3w/frog_uncle.webp',
    icon_tail: 'v3w/frog_icon_tail.webp', icon_tree: 'v3w/frog_icon_tree.webp', icon_hoof: 'v3w/frog_icon_hoof.webp',
    icon_rock: 'v3w/frog_icon_rock.webp', icon_horn: 'v3w/frog_icon_horn.webp', icon_branch: 'v3w/frog_icon_branch.webp',
    tadpole: 'v3w/frog_tadpole.webp',
    lilypad: 'v3w/frog_lilypad.webp', // 위에서 본 둥근 연잎(480×354) — 물 위에 누운 모양으로 납작하게 눌러 깐다 (padAt)
    ox_stand: 'v3w/frog_ox_stand.webp', ox_kneel: 'v3w/frog_ox_kneel.webp', ox_jumpfail: 'v3w/frog_ox_jumpfail.webp',
    duck: 'v3w/frog_duck.webp', sheep: 'v3w/frog_sheep.webp',
    cut_monster: 'v3w/frog_cut_monster.webp', cut_pop: 'v3w/frog_cut_pop.webp', cut_fly: 'v3w/frog_cut_fly.webp',
    cut_splash: 'v3w/frog_cut_splash.webp', cut_jump: 'v3w/frog_cut_jump.webp',
  };
  const A = p => '../../assets/' + p;
  /* 어질 별 셋 그림 (2026-10-29 코드 도형 → 그림): 머리 위 (0,0) 가운데 */
  const dizzyStars = (T, g) => T.el('image', { href: A('v3w/cm_dizzy_stars.webp'), x: -38, y: -20, width: 76, height: 76 * 313 / 600, preserveAspectRatio: 'none', filter: 'url(#pp)' }, g);
  /* 배경 그림 둘레 색 [위, 아래] — 세로 화면에서 물러설 때(줌아웃) 그림 밖을 채운다 */
  const EDGE = { bg_pond: ['#8cc9e6', '#634b38'], bg_meadow: ['#7fc1eb', '#749447'], bg_chart: ['#eadac4', '#a9b068'], bg_night: ['#373267', '#ca9f51'] };
  /* 장면 그림 한 장을 무대 전체에 (없으면 false → 임시 도형 배경) */
  function artBG(T, key, parent = T.bg) {
    if (!ART[key]) return false;
    const [top, bot] = EDGE[key] || ['#F2DFA8', '#7c9a58'];
    T.el('rect', { x: -1200, y: -1200, width: 3400, height: 1480, fill: top }, parent);
    T.el('rect', { x: -1200, y: 280, width: 3400, height: 1600, fill: bot }, parent);
    const im = T.el('image', { href: A(ART[key]), x: -40, y: -22, width: 1080, height: 605, preserveAspectRatio: 'xMidYMid slice' }, parent);
    if (parent === T.bg) (LAYERS[key] || []).forEach(([n, x, y, h, asp, mid, o = {}]) => {
      const w = h * asp, g = T.el('g', { class: 'frog-layer', 'pointer-events': 'none', transform: `translate(${x} ${y})${o.flip ? ' scale(-1 1)' : ''}` }, mid ? T.bg : T.fx);
      const i = T.el('image', { href: A(`v3w/frog_layer_${n}.webp`), x: -w / 2, y: -h, width: w, height: h, filter: 'url(#pp)' }, g);
      if (o.dim) i.style.filter = 'brightness(.42) saturate(.7)'; // 밤: 앞 갈대는 실루엣처럼 어둡게
      if (o.fly) i.animate([{ transform: 'translate(0px,0px) rotate(-4deg)' }, { transform: 'translate(-14px,-10px) rotate(5deg)' }], { duration: 1600, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' });
    });
    return im;
  }
  /* 층 소품 frog_layer_*: [이름, 가운데 x, 발끝 y, 높이, 폭/높이, mid(배우 뒤), {flip, dim, fly}]. 앞 소품은 배우 앞(T.fx), 누름 없음, 세로 화면 가운데(285~715) 밖 */
  const LAYERS = {
    bg_meadow: [['wildflowers_mid', 500, 400, 90, 2.7439, true], ['grass_front', 30, 590, 100, 1.2883]],
    bg_pond: [['reeds_front', 30, 590, 230, .695], ['lily_front', 985, 590, 140, 1.3317], ['dragonfly', 880, 185, 50, 1.4967, false, { fly: true }]],
    bg_chart: [['fern_front', 30, 590, 110, 1.275]],
    bg_night: [['reeds_front', 30, 590, 230, .695, false, { dim: true }]],
  };
  /* 폴짝 대회처럼 카메라가 따라가거나 황소가 앞에 서는 장면: 앞 소품을 걷는다 */
  const noFront = T => T.fx.querySelectorAll('.frog-layer').forEach(g => g.remove());
  /* 풀밭 라이트박스(황소가 드러나는 순간): on 이면 해 질 녘 그림을 1.5초에 걸쳐 겹치고, off 면 걷는다 */
  function meadowSun(T, on, ms = 1500) {
    const base = T.bg.querySelector(`image[href="${A(ART.bg_meadow)}"]`); if (!base) return;
    let lb = T.bg.querySelector('.frog-lb');
    if (on && !lb) { lb = base.cloneNode(); lb.setAttribute('href', A(ART.lb_meadow)); lb.setAttribute('class', 'frog-lb'); base.after(lb); }
    if (!lb) return;
    const mids = [...T.bg.querySelectorAll('.frog-layer')];
    const a = on ? 0 : 1, b = on ? 1 : 0;
    lb.setAttribute('opacity', b); mids.forEach(g => g.setAttribute('opacity', a)); // 배우 뒤 들꽃 띠는 실루엣 하늘에서 걷는다
    if (ms) { lb.animate([{ opacity: a }, { opacity: b }], { duration: ms, easing: 'ease-in-out' }); mids.forEach(g => g.animate([{ opacity: b }, { opacity: a }], { duration: ms })); }
  }
  /* 배우 그림: 발끝(0,0) 기준 w×h 상자 안에 아래·가운데 맞춤. flip: 그림이 코드가 가정한 쪽과 반대를 볼 때 */
  function sprite(T, g, key, w, h, { flip = false, dx = 0 } = {}) {
    if (!ART[key]) return null;
    const wrap = T.el('g', { filter: 'url(#pp)', transform: `translate(${dx} 0)${flip ? ' scale(-1 1)' : ''}` }, g);
    T.el('image', { href: A(ART[key]), x: -w / 2, y: -h, width: w, height: h, preserveAspectRatio: 'xMidYMax meet' }, wrap);
    return wrap;
  }
  /* 여러 자세 그림을 한 배우 안에 겹쳐 두고 하나만 보인다. 없는 자세를 부르면 기본(첫 자세)으로 */
  function poseArt(T, g, defs) {
    const imgs = {};
    let first = null;
    for (const [k, [key, w, h, o]] of Object.entries(defs)) { const s = sprite(T, g, key, w, h, o); if (s) { imgs[k] = s; first = first || k; } }
    const set = k => { if (!imgs[k]) k = first; Object.entries(imgs).forEach(([n, s]) => { s.style.display = n === k ? '' : 'none'; }); };
    if (first) set(first);
    return first ? { set, has: k => !!imgs[k] } : null;
  }
  /* 그림 컷 (없으면 false → 부른 쪽이 임시 컷) */
  const cutArt = (T, list, hold = 2600) => {
    const l = list.filter(([k]) => ART[k]).map(([k, sfx, h]) => ({ src: A(ART[k]), sfx, hold: h || hold }));
    return l.length ? T.cutImage(l, { hold }) : null;
  };

  /* ================= 그림 도우미 (임시 도형) ================= */
  function drawFrog(T, g, { color = C.pine, sleepy = false } = {}) {
    const { el, paper } = T;
    const layers = paper(g, [
      ['ellipse', { cx: -26, cy: -8, rx: 16, ry: 8, fill: color }], ['ellipse', { cx: 26, cy: -8, rx: 16, ry: 8, fill: color }],
      ['ellipse', { cx: 0, cy: -32, rx: 40, ry: 30, fill: color }],
    ]);
    const inner = el('ellipse', { cx: 0, cy: -26, rx: 26, ry: 18, fill: C.cream }, layers); // 배판 (부풀면 벌어지는 안쪽 층)
    const eyes = el('g', {}, layers);
    [-17, 17].forEach(x => {
      el('circle', { cx: x, cy: -60, r: 12, fill: color }, eyes);
      el('circle', { cx: x, cy: -61, r: 9, fill: '#fff' }, eyes);
    });
    const pupils = el('g', {}, eyes);
    [-17, 17].forEach(x => el('circle', { cx: x, cy: -60, r: 4.5, fill: C.ink }, pupils));
    const lids = el('g', { opacity: sleepy ? 1 : 0 }, eyes);
    [-17, 17].forEach(x => el('path', { d: `M${x - 9} -61 Q${x} -54 ${x + 9} -61`, stroke: C.ink, 'stroke-width': 3, fill: color }, lids));
    [-26, 26].forEach(x => el('circle', { cx: x, cy: -38, r: 5, fill: C.pink, opacity: .8 }, layers));
    const mouth = el('path', { d: 'M-12 -40 Q0 -32 12 -40', stroke: C.ink, 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }, layers);
    const hands = el('g', { opacity: 0 }, layers); // 눈 가리기
    [-17, 17].forEach(x => el('ellipse', { cx: x, cy: -60, rx: 13, ry: 9, fill: color, stroke: '#2f5a3f', 'stroke-width': 2 }, hands));
    return { inner, lids, mouth, hands, pupils };
  }
  /* 아기 개구리: 자는·깬·눈 가린 그림. 코드가 쓰는 parts(lids·hands)의 opacity를 자세 바꾸기로 이어 준다.
     자는 그림은 눈을 뜨고 있어 감은 눈꺼풀을 덧댄다 */
  const BABY_LIDS = [[-18.4, -57], [13.4, -57]]; // frog_baby_sleep 상자(78×67) 안 눈 자리
  function drawBaby(T, g) {
    const shut = /sleep_shut/.test(ART.baby_sleep || ''); // 눈 감은 그림이면 눈꺼풀 덧그림이 필요 없다 (머리 크기를 깬 그림에 맞춘 상자 69×76)
    const p = poseArt(T, g, { awake: ['baby_awake', 69, 76], sleep: ['baby_sleep', ...(shut ? [69, 76] : [78, 67])], cover: ['baby_cover', 71, 73] });
    if (!p) return drawFrog(T, g, { color: C.leaf, sleepy: true });
    const st = { lids: 1, hands: 0 };
    const upd = () => p.set(st.hands ? 'cover' : st.lids ? 'sleep' : 'awake');
    const lidG = T.el('g', {}, g);
    if (!shut) BABY_LIDS.forEach(([x, y]) => {
      T.el('circle', { cx: x, cy: y, r: 9.6, fill: '#C2D05E' }, lidG);
      T.el('path', { d: `M${x - 6} ${y} Q${x} ${y + 5} ${x + 6} ${y}`, stroke: C.ink, 'stroke-width': 2.2, fill: 'none', 'stroke-linecap': 'round' }, lidG);
    });
    const knob = k => ({ setAttribute(a, v) { st[k] = +v; upd(); lidG.style.display = !st.hands && st.lids ? '' : 'none'; } });
    const parts = { lids: knob('lids'), hands: knob('hands') };
    upd();
    return parts;
  }
  /* 엄마개구리: 그림(기본·날기·부푼·어지러운)이 있으면 그림, 없으면 임시 도형. 그림은 정면이라 돌려세우지 않는다 */
  function drawMom(T, g) {
    // 상자 크기 = 원본 그림 크기 × 같은 배율 (자세를 바꿔도 몸 크기가 튀지 않게)
    const p = poseArt(T, g, { base: ['mom', 76, 94], flying: ['mom_flying', 80, 63], puffed: ['mom_puffed', 97, 93], dizzy: ['mom_dizzy', 74, 87] });
    if (p) return p;
    drawFrog(T, g);
    return { set() {}, has: () => false };
  }
  /* 황소 (왼쪽을 본다, 발끝 0,0). 자세: stand · kneel · jumpfail. 크기는 임시 도형 황소(높이 약 300)에 맞춤 */
  function drawOx(T, g, { dotted = false, pose = 'stand' } = {}) {
    const { paper, el } = T;
    if (!dotted) {
      const p = poseArt(T, g, { stand: ['ox_stand', 440, 300, { dx: -20 }], kneel: ['ox_kneel', 444, 244, { dx: -20 }], jumpfail: ['ox_jumpfail', 426, 314, { dx: -20 }] });
      if (p) { p.set(pose); return p; }
    }
    if (dotted) {
      el('path', { d: 'M-150 0 V-80 M150 0 V-80 M-110 0 V-80 M110 0 V-80 M-160 -80 Q-160 -230 0 -230 Q160 -230 160 -80 Z M-165 -190 Q-230 -200 -235 -150 Q-230 -110 -170 -120 M-215 -205 Q-225 -240 -200 -250',
        fill: 'rgba(107,74,50,.12)', stroke: C.bark, 'stroke-width': 5, 'stroke-dasharray': '14 10' }, g);
      return {};
    }
    paper(g, [
      ['rect', { x: -150, y: -80, width: 26, height: 80, rx: 8, fill: '#5a3d29' }], ['rect', { x: 124, y: -80, width: 26, height: 80, rx: 8, fill: '#5a3d29' }],
      ['rect', { x: -110, y: -80, width: 26, height: 80, rx: 8, fill: C.bark }], ['rect', { x: 84, y: -80, width: 26, height: 80, rx: 8, fill: C.bark }],
      ...[-150, -110, 84, 124].map(x => ['rect', { x: x - 2, y: -22, width: 30, height: 22, rx: 6, fill: C.ink }]), // 발굽
      ['rect', { x: -160, y: -230, width: 320, height: 160, rx: 70, fill: C.bark }],
      ['ellipse', { cx: 40, cy: -170, rx: 50, ry: 34, fill: '#8a6344' }],
      ['path', { d: 'M155 -190 Q200 -150 186 -90', stroke: '#5a3d29', 'stroke-width': 9, fill: 'none', 'stroke-linecap': 'round' }],
      ['ellipse', { cx: 186, cy: -84, rx: 12, ry: 16, fill: C.ink }],
      ['rect', { x: -250, y: -250, width: 110, height: 120, rx: 46, fill: C.bark }],
      ['path', { d: 'M-230 -245 Q-270 -290 -240 -300 M-160 -245 Q-120 -290 -150 -300', stroke: C.cream, 'stroke-width': 14, fill: 'none', 'stroke-linecap': 'round' }],
      ['ellipse', { cx: -238, cy: -150, rx: 34, ry: 24, fill: '#c9a07a' }],
      ['circle', { cx: -250, cy: -150, r: 4, fill: C.ink }], ['circle', { cx: -226, cy: -150, r: 4, fill: C.ink }],
      ['circle', { cx: -225, cy: -205, r: 8, fill: '#fff' }], ['circle', { cx: -227, cy: -205, r: 4, fill: C.ink }],
    ]);
    return { set() {}, has: () => false };
  }
  /* 황소 들여다보기 창: 무대의 황소(ox_stand, 발끝 at)와 똑같은 그림·자리를 창 안에서 크게 비춘다.
     PEEK: 부위별 [무대 좌표 가운데 x, y, 확대 배율] — 황소 그림 659×560이 발끝 기준 440×300 상자(dx -20)에 들어간 자리로 잰 값 */
  const PEEK = { tail: [660, 395, 3.2], hoof: [437, 497, 3.0], horn: [394, 255, 3.6] };
  function oxPeek(T, at) {
    const { el } = T, pt = () => T.viewWidth() < 990;
    const g = el('g', {}, T.world);
    // 창 밖: 같은 풀밭을 종이로 덮고 살짝 어둡게
    grassCover(T, g);
    el('rect', { x: -1200, y: -1200, width: 3400, height: 2960, fill: '#1c1a14', opacity: .45 }, g);
    const id = 'peekClip';
    const cp = el('clipPath', { id }, el('defs', {}, g));
    const hole = el('circle', { cx: 500, cy: 262, r: 210 }, cp);
    const win = el('g', { 'clip-path': `url(#${id})` }, g);
    const zoom = el('g', { opacity: 0 }, win); // 첫 문제 전에는 창을 비워 둔다 (황소 전체가 먼저 보이지 않게)
    grassCover(T, zoom);
    const ox = el('g', { transform: `translate(${at[0]} ${at[1]})` }, zoom);
    drawOx(T, ox);
    const ring = el('circle', { cx: 500, cy: 262, r: 210, fill: 'none', stroke: C.cream, 'stroke-width': 14, filter: 'url(#pp)' }, g);
    const place = () => { const r = pt() ? Math.min(170, T.viewWidth() / 2 - 16) : 210, cy = pt() ? 205 : 262;
      [hole, ring].forEach(n => { n.setAttribute('r', r); n.setAttribute('cy', cy); }); return [r, cy]; };
    return {
      async show(part, swap) {
        if (swap) { AudioFX.swish(); await T.anim(zoom, [{ opacity: 1 }, { opacity: 0 }], 250); }
        const [r, cy] = place(), [x, y, z0] = PEEK[part], z = z0 * r / 210;
        zoom.setAttribute('transform', `translate(500 ${cy}) scale(${z.toFixed(3)}) translate(${-x} ${-y})`);
        zoom.removeAttribute('opacity'); await T.anim(zoom, [{ opacity: 0 }, { opacity: 1 }], 300);
      },
      async hide() { await T.anim(g, [{ opacity: 1 }, { opacity: 0 }], 900); g.remove(); },
    };
  }
  /* 풀밭 그림을 다른 그룹 안에 한 번 더 (들여다보기 창 안·밖) */
  function grassCover(T, parent) { if (!artBG(T, 'bg_meadow', parent)) T.el('rect', { x: -1200, y: -1200, width: 3400, height: 2960, fill: '#7c9a58' }, parent); }
  const ANIMALS = {
    tadpole: { name: '올챙이', h: 36, draw: (T, g) => sprite(T, g, 'tadpole', 76, 43) || T.paper(g, [['path', { d: 'M18 -18 Q50 -30 60 -10 Q50 -2 18 -14', fill: '#2f4a3a' }], ['circle', { cx: 0, cy: -18, r: 18, fill: '#2f4a3a' }], ['circle', { cx: -6, cy: -22, r: 4, fill: '#fff' }]]) },
    frog: { name: '개구리', h: 72, draw: (T, g) => sprite(T, g, 'mom', 80, 75) || drawFrog(T, g) },
    duck: { name: '오리', h: 118, draw: (T, g) => sprite(T, g, 'duck', 116, 122) || T.paper(g, [['ellipse', { cx: 0, cy: -40, rx: 46, ry: 34, fill: C.snow }], ['circle', { cx: -30, cy: -92, r: 26, fill: C.snow }], ['path', { d: 'M-54 -92 L-80 -86 L-54 -80 Z', fill: C.persimmon }], ['circle', { cx: -36, cy: -98, r: 4, fill: C.ink }], ['rect', { x: -12, y: -8, width: 8, height: 10, fill: C.persimmon }], ['rect', { x: 8, y: -8, width: 8, height: 10, fill: C.persimmon }]]) },
    sheep: { name: '양', h: 150, draw: (T, g) => sprite(T, g, 'sheep', 190, 152) || T.paper(g, [['rect', { x: -44, y: -50, width: 14, height: 50, fill: C.ink }], ['rect', { x: 30, y: -50, width: 14, height: 50, fill: C.ink }], ['ellipse', { cx: 0, cy: -80, rx: 70, ry: 46, fill: C.cream }], ['circle', { cx: -40, cy: -110, r: 26, fill: C.cream }], ['circle', { cx: 30, cy: -112, r: 24, fill: C.cream }], ['ellipse', { cx: -70, cy: -104, rx: 22, ry: 28, fill: '#4a3a30' }], ['circle', { cx: -76, cy: -110, r: 4, fill: '#fff' }]]) },
    ox: { name: '황소', h: 300, draw: (T, g) => drawOx(T, g) },
  };

  /* ================= 배경 ================= */
  /* 세로 화면은 무대 양옆이 잘린다(보이는 폭 = T.viewWidth()) → 연잎을 가운데로 모아 준다. 가로는 k = 1 */
  const squeeze = T => Math.min(1, (T.viewWidth() / 2 - 60) / 250);
  /* 그림 속 연잎 자리 (발끝). 낮·밤 모두 한 줄에 다섯 장.
     START: 폴짝 대회 출발 자리 — 그림에 앞줄 연잎이 없어 임시 도형 연잎을 깐다 */
  const PADS = { day: [[170, 324], [333, 324], [497, 324], [661, 324], [826, 324]], night: [[236, 302], [383, 306], [524, 307], [670, 306], [813, 299]] };
  const START = [215, 440];
  /* 연잎: 그림(위에서 본 둥근 연잎)을 물 위에 누운 모양으로 납작하게 (발끝 x,y가 연잎 가운데). 그림이 없으면 임시 도형 */
  const padAt = (T, x, y, rx = 72) => (ART.lilypad ? T.el('image', { href: A(ART.lilypad), x: x - rx * 1.1, y: y - rx * .5, width: rx * 2.2, height: rx * 1.0, preserveAspectRatio: 'none', filter: 'url(#pp)' }, T.world) : null)
    || T.paper(T.world, [['ellipse', { cx: x, cy: y + 4, rx, ry: rx * .23, fill: C.lily }], ['path', { d: `M${x} ${y + 4} L${x + rx * .69} ${y - 8} L${x + rx * .76} ${y + 7} Z`, fill: '#6f9a9c' }]]);
  function pondBG(T, night = false, k = squeeze(T)) {
    if (artBG(T, night ? 'bg_night' : 'bg_pond')) return PADS[night ? 'night' : 'day'].map(p => [...p]); // 그림 속 연잎은 움직일 수 없다 — 세로 화면은 도우미가 카메라로 맞춘다
    const { el, paper } = T, b = T.bg;
    el('rect', { x: -200, y: -200, width: 1400, height: 1000, fill: night ? '#16204a' : C.sky }, b);
    if (night) {
      el('circle', { cx: 820, cy: 100, r: 44, fill: C.cream }, b);
      [[120, 80], [300, 50], [520, 110], [680, 60], [930, 150]].forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 4, fill: C.cream }, b));
    } else el('circle', { cx: 150, cy: 100, r: 46, fill: '#F6D98A' }, b);
    paper(b, [['path', { d: 'M-200 330 Q150 230 420 310 Q700 220 1200 320 V600 H-200 Z', fill: night ? '#2a355f' : '#b9a25a' }]]);
    paper(b, [['rect', { x: -200, y: 360, width: 1400, height: 400, fill: night ? '#243048' : '#7c9a58' }]]);
    paper(b, [['ellipse', { cx: 500, cy: 470, rx: 470, ry: 110, fill: night ? C.indigo : '#4f6f9a' }], ['ellipse', { cx: 500, cy: 470, rx: 400, ry: 80, fill: night ? '#2d3a6e' : C.lav }]]);
    return [[250, 470], [370, 492], [500, 468], [630, 492], [750, 470]].map(([x, y]) => {
      x = Math.round(500 + (x - 500) * k);
      const rx = Math.round(58 * Math.max(k, .7));
      paper(T.bg, [['ellipse', { cx: x, cy: y, rx, ry: 18, fill: C.lily }], ['path', { d: `M${x} ${y} L${x + rx * .69} ${y - 10} L${x + rx * .76} ${y + 4} Z`, fill: night ? '#243048' : C.lav }]]);
      return [x, y - 6];
    });
  }
  function grassBG(T) {
    if (artBG(T, 'bg_meadow')) return;
    const { el, paper } = T;
    el('rect', { x: -200, y: -200, width: 1400, height: 1000, fill: C.sky }, T.bg);
    paper(T.bg, [['rect', { x: -200, y: 440, width: 1400, height: 300, fill: '#7c9a58' }]]);
    for (let i = 0; i < 14; i++) {
      const x = -60 + i * 80, h = 240 + (i % 3) * 60;
      paper(T.bg, [['path', { d: `M${x} 560 Q${x + 14} ${560 - h / 2} ${x + 36} ${560 - h} Q${x + 30} ${560 - h / 2} ${x + 40} 560 Z`, fill: i % 2 ? C.leaf : C.pine }]]);
    }
    paper(T.bg, [['circle', { cx: 640, cy: 250, r: 26, fill: '#F6D98A' }], ['rect', { x: 637, y: 270, width: 6, height: 190, fill: C.pine }]]);
    paper(T.bg, [['ellipse', { cx: 300, cy: 300, rx: 12, ry: 10, fill: C.bean || '#A93B32' }], ['circle', { cx: 290, cy: 297, r: 3, fill: C.ink }]]); // 무당벌레
  }
  function chartBG(T) {
    if (artBG(T, 'bg_chart')) return 486; // 기린 키재기 앞 풀밭 윗면
    const { el, paper } = T;
    el('rect', { x: -200, y: -200, width: 1400, height: 1000, fill: C.cream }, T.bg);
    paper(T.bg, [['rect', { x: 200, y: 40, width: 600, height: 440, rx: 12, fill: '#efe0bd' }]]);
    for (let i = 0; i < 9; i++) el('rect', { x: 220, y: 450 - i * 48, width: i % 2 ? 40 : 70, height: 6, fill: C.gold }, T.bg);
    paper(T.bg, [['rect', { x: -200, y: 470, width: 1400, height: 200, fill: '#b98f4a' }]]);
  }

  /* 화면 고정 UI (카메라 영향 없음): 골라요 배지 */
  function badge(T, x, y, drawIcon) {
    const ui = document.getElementById('stage');
    const g = T.el('g', { transform: `translate(${x},${y})` }, ui);
    T.el('image', { href: A('v3w/cm_badge_plate.webp'), x: -74, y: -74, width: 148, height: 148, preserveAspectRatio: 'none', filter: 'url(#pp)' }, g); // 크림 원판+금테 그림
    drawIcon(g);
    return g;
  }
  /* 배지 속 그림: 그림이 있으면 그림(크림 원 안 100×100), 없으면 코드 도형 */
  const iconArt = (T, g, k) => ART['icon_' + k] && T.el('image', { href: A(ART['icon_' + k]), x: -50, y: -50, width: 100, height: 100, preserveAspectRatio: 'xMidYMid meet', filter: 'url(#pp)' }, g);
  const ICONS = {
    tail: (T, g) => T.el('path', { d: 'M-30 -40 Q20 -20 0 20 Q-10 40 10 44', stroke: C.bark, 'stroke-width': 10, fill: 'none', 'stroke-linecap': 'round' }, g) && T.el('ellipse', { cx: 12, cy: 46, rx: 12, ry: 16, fill: C.ink }, g),
    tree: (T, g) => T.el('rect', { x: -8, y: -6, width: 16, height: 50, fill: C.bark }, g) && T.el('circle', { cy: -24, r: 32, fill: C.pine }, g),
    hoof: (T, g) => T.el('path', { d: 'M-34 30 V-10 Q-34 -40 0 -40 Q34 -40 34 -10 V30 H10 V0 H-10 V30 Z', fill: C.ink }, g),
    rock: (T, g) => T.el('path', { d: 'M-44 30 Q-50 -20 -10 -34 Q40 -44 46 0 Q50 30 -44 30 Z', fill: '#8a8a8a' }, g),
    horn: (T, g) => T.el('path', { d: 'M-30 36 Q-40 -30 30 -40 Q-10 -20 -8 36 Z', fill: C.cream, stroke: C.bark, 'stroke-width': 4 }, g),
    branch: (T, g) => T.el('path', { d: 'M0 44 V-10 M0 10 L-30 -30 M0 -4 L28 -36', stroke: C.bark, 'stroke-width': 10, fill: 'none', 'stroke-linecap': 'round' }, g),
  };

  const moo = T => AudioFX.animal('cow') || (() => { T.tone([150, 105], .9, { type: 'sawtooth', vol: .12 }); T.tone([300, 210], .9, { type: 'triangle', vol: .08 }); })();
  const croak = (T, f = 330) => AudioFX.animal('frog', .7) || (() => { T.tone([f, f * .8], .12, { type: 'square', vol: .12 }); T.tone([f * .9, f * .7], .12, { type: 'square', vol: .1, when: .14 }); })();

  /* ================= 이야기 ================= */
  async function run(T) {
    /* 시작 음악 (2026-10-28): 첫 장면 시작에 12초 깔고, 첫 장면 전환에서 끈다. 읽어 주기는 음량 .25 */
    let afterIntro = null; // 시작 음악이 끝나면 한 번 — 배경 음악 켜기 (아래에서 채운다)
    const intro = (() => {
      let h = null, on = true;
      const stop = () => { on = false; try { h && h.stop(.8); h = null; } catch (e) { /* 무시 */ } try { afterIntro && afterIntro(); } catch (e) { /* 무시 */ } };
      const go = (delay = 0) => {
        const f = () => { try { if (!on) return; const o = { vol: T.reading() ? .25 : .3, loop: false, fadeIn: .5, dur: 12 }; h = AudioFX.ambient('intro_playful', o); if (!h) setTimeout(() => { try { if (on) h = AudioFX.ambient('intro_playful', o); } catch (e) { /* 무시 */ } }, 900); } catch (e) { /* 무시 */ } };
        if (delay) setTimeout(f, delay); else f();
        setTimeout(() => { try { afterIntro && afterIntro(); } catch (e) { /* 무시 */ } }, delay + 11000); // 시작 음악이 끝날 무렵 배경 음악
      };
      try { const sc0 = T.sceneCard; if (sc0) T.sceneCard = function (...a) { stop(); return sc0.apply(this, a); }; } catch (e) { /* 무시 */ }
      return { go, stop };
    })();
    const { el, sleep, say, actor, camTo, camWide, camSnap } = T;
    /* ---------- 효과음 (2026-10-28 SFX 배선): 놀이=만화 효과음, 읽어 주기=조용한 장소 소리만 ---------- */
    /* 끝은 축하 음악 대신 자장가(2026-10-31 사용자): 제목에 'Music Box Sleep Lullaby'라고 적힌 intro_night(12초)를 두 번 겹쳐 이은 frog_lullaby_long(21.5초).
       마지막 개구리 합창과 같이 시작해 잠드는 대사까지 이어진다(사용자: 개구리 우는 것과 노래를 같이). 내레이션 동안은 엔진이 낮춘다 */
    let lullEnd = 0;
    const LULL = 'frog_lullaby_long', LULL_S = 21.5;
    const lullaby = () => { try { bgmOff(2); const o = { vol: T.reading() ? .3 : .45, loop: false, fadeIn: .5, dur: LULL_S }; lullEnd = Date.now() + LULL_S * 1000; if (!AudioFX.ambient(LULL, o)) setTimeout(() => { try { AudioFX.ambient(LULL, o); } catch (e) { /* */ } }, 900); } catch (e) { /* */ } };
    const lullabyWait = () => (lullEnd ? sleep(Math.max(0, Math.min(8000, lullEnd - Date.now() - 600))) : Promise.resolve());
    try { AudioFX.preloadSfx(['intro_night', 'frog_lullaby_long', 'intro_playful', 'birds_chirp_1', 'birds_chirp_2', 'crickets_night_1', 'drumroll_crash', 'balloon_fly', 'whistle_down', 'whistle_up', 'boing_steps', 'sleepy_tuba']); } catch (e) { /* 소리 없이도 진행 */ }
    /* 클래식 한 토막(2026-10-31 사용자 지시): sounds/sfx/classical_<곡>.mp3 18초, CREDITS.md. 내레이션 동안 엔진이 자동으로 낮춘다(ambient 덕킹). 장면이 바뀌면 이 동화의 배경 소리 정리가 같이 끈다 */
    const classical = n => { try { bgmDip(18); const o = { vol: T.reading() ? .2 : .27, loop: false, fadeIn: .6, dur: 18 }; if (!AudioFX.ambient('classical_' + n, o)) setTimeout(() => { try { AudioFX.ambient('classical_' + n, o); } catch (e) { /* 무시 */ } }, 900); } catch (e) { /* 무시 */ } };
    try { AudioFX.preloadSfx(['classical_haydn_pizz']); } catch (e) { /* 무시 */ }
    /* ---------- 배경 음악·새 효과음 (2026-11-21 ElevenLabs, sounds/CREDITS.md 'ElevenLabs') ----------
       배경 음악은 시작 음악(12초) 뒤에 깔려 끝까지 되풀이한다(장면이 바뀌어도 이어짐). 내레이션 동안 엔진이 낮추고(DUCK), 읽어 주기는 더 작게.
       햇살 연못의 마림바·칼림바·피치카토 곡. 폴짝 대회 클래식 한 토막(하이든) 동안 dip, 황소 쿵은 또렷한 북소리(el_big_steps)로 치며 잠깐 낮춘다.
       밤 연못(개구리 합창·자장가)부터는 노래와 음이 부딪치지 않게 끈다. */
    try { AudioFX.preloadMusic(['el_frog_bgm']); AudioFX.preloadSfx(['el_big_steps']); } catch (e) { /* 무시 */ }
    const BGM_VOL = () => (T.reading() ? 0.21 : 0.26);
    let bgmTok = 0, bgmName = '';
    const bgm = (n = 'el_frog_bgm') => { try { bgmName = n; const tok = ++bgmTok; let k = 0; // 아직 못 불러왔으면 1초마다 다시(최대 12번)
      const go = () => { if (tok !== bgmTok) return; try { if (AudioFX.bgm(n, { vol: BGM_VOL(), fadeIn: 2.5, xfade: 2 })) return; } catch (e) { return; } if (++k < 12) setTimeout(go, 1000); }; go(); } catch (e) { /* 무시 */ } };
    const bgmDip = (sec, level = 0) => { try { const h = AudioFX.bgmNow && AudioFX.bgmNow(); if (h) h.dip(sec, level); } catch (e) { /* 무시 */ } };
    const bgmOff = (f = 2) => { bgmTok++; try { AudioFX.stopBgm(f); } catch (e) { /* 무시 */ } };
    const elfx = (n, v, alt) => { try { if (T.reading()) v *= .8; if (AudioFX.sfx(n, v)) return true; } catch (e) { /* 무시 */ } if (alt) try { alt(); } catch (e) { /* 무시 */ } return false; };
    let introDone = false; afterIntro = () => { if (introDone) return; introDone = true; bgm(); };
    const bgmFor = n => { if (!introDone) return; if (n !== bgmName) bgm(n); }; // 시작 음악 전에는 바꾸지 않는다(끝나면 본 곡부터)
    const oxThud = () => { bgmDip(1.6, .25); elfx('el_big_steps', 1, () => AudioFX.thud()); }; // 황소 쿵(배경 음악 잠깐 낮춤)
    const isRead = () => { try { return !!T.reading(); } catch (e) { return false; } };
    let ambTok = 0; // 장면이 바뀌면 이전 재시도는 버린다
    const amb = (n, vol = .28, dur = 4) => { try { AudioFX.stopAmbient(.4); if (isRead()) { vol = vol * .8; dur = Math.min(dur, 5); } const tok = ++ambTok; if (!AudioFX.ambient(n, { vol, dur })) setTimeout(() => { if (tok === ambTok) { try { AudioFX.ambient(n, { vol, dur }); } catch (e) { /* 무시 */ } } }, 900); } catch (e) { /* 무시 */ } };
    const sfx = (n, v = .9) => { try { if (isRead()) v *= .8; if (AudioFX.sfx(n, v) === false) console.warn('[sfx] 아직 못 불러옴:', n); } catch (e) { /* 무시 */ } };
    const short = (n, vol = .6, dur = 2) => { try { if (isRead()) vol *= .8; AudioFX.ambient(n, { vol, loop: false, fadeIn: .05, dur }); } catch (e) { /* 무시 */ } }; // 긴 소리는 앞 몇 초만 (내레이션 밑에서 저절로 낮아지고 사라진다)
    const stopAmb = () => { ambTok++; try { AudioFX.stopAmbient(.5); } catch (e) { /* 무시 */ } };

    // 세로 화면: 글자가 보이는 폭 밖으로 잘려 나가지 않게 안쪽으로 모은다
    const inV = x => { if (T.viewWidth() >= 990) return x; const h = T.viewWidth() / 2 / Math.max(aim.z, .1) - 70; return Math.max(aim.c - h, Math.min(aim.c + h, x)); };
    /* ---------- 세로 화면(2026-12-08 사용자 결정 '가로 좌표 그대로 + 부드러운 시점 이동') ----------
       인물·소품은 가로와 같은 좌표에 둔다(예전 세로 전용 가운데 모으기·전체 물러서기(줌아웃)는 없앴다). 세로에서는 보이는 무대 폭
       (T.viewWidth(): 폰 약 500~630, 아이패드 약 780)만큼만 보이므로 장면 시작과 사건이 바뀔 때마다 카메라를 그쪽으로 0.5~1.5초에 옮긴다(see).
       가로(meet)에서는 아무것도 하지 않는다(가로 모습 그대로). 본보기: tales/elves_shoemaker·tales/fox_crane 의 see. 배우 폭은 그림 상자(getBBox)로 잰다 */
    const RD = T.reading();
    const QS = (() => { try { return new URLSearchParams(location.search); } catch (e) { return new URLSearchParams(''); } })();
    const P = () => T.viewWidth() < 990;
    const VPAD = 6;
    let ALL = [];   // 반 걸림 검사 대상(장면마다 그 장면 인물로 채운다)
    let aim = { c: 500, z: 1 };   // 세로에서 카메라가 향하는 곳(이동 중이어도 도착 자리)
    const shown = a => !!(a && a.pos && a.pos.isConnected && a.pos.style.display !== 'none');
    /* 배우 폭: 그림 상자 × 배우 배율 × 몸 부풀기(엄마개구리 body 의 scale, 발끝 기준) */
    const actorSpan = a => {
      let b = null; try { b = a.body.getBBox(); } catch (e) { b = null; }
      if (!b || !b.width) return [a.x - 40, a.x + 40];
      const m = /scale\(\s*([\d.]+)/.exec(a.body.style.transform || ''), k = m ? +m[1] : 1;
      const s = (a.scale || 1) * k, f = a.flip || 1, x1 = a.x + f * s * b.x, x2 = a.x + f * s * (b.x + b.width);
      return [Math.min(x1, x2), Math.max(x1, x2)];
    };
    const spanOf = (it, other = false) => {
      if (Array.isArray(it)) return it;
      if (typeof it === 'number') return [it - 14, it + 14];
      if (it && it.body && it.pos) { if (!shown(it) || (other && +getComputedStyle(it.pos).opacity < .05)) return null; return actorSpan(it); }
      return null;
    };
    const union = list => list.map(it => spanOf(it)).filter(Boolean).reduce((u, s) => (u ? [Math.min(u[0], s[0]), Math.max(u[1], s[1])] : [s[0], s[1]]), null);
    /* 배우 a 가 x 에 섰을 때의 폭(뛰어가는 중인 인물은 도착 자리로 잰다) */
    const at = (a, x) => { const s = actorSpan(a); return [s[0] - a.x + x, s[1] - a.x + x]; };
    let lastSee = null;
    /* see(꼭, 되도록, 시간, o): '꼭'이 모두 화면 안에 들어오게 하고 남는 폭은 '되도록' 쪽으로 기울인다. 옆으로만 옮긴다(확대 1, 전체 축소 없음).
       그 자리에 다른 인물이 반만 걸리면 다 넣거나 다 빼도록 조금 민다. 그래도 안 될 때만 1.02~1.08 배로 아주 조금 당겨 본다. o.skip: 반 걸림 검사에서 뺄 것 */
    function seeAt(must, want, o, z) {
      const W = T.viewWidth() / z, hw = W / 2, M = union(must);
      if (!M) return { c: 500, bad: false };
      const lo = Math.max(hw, M[1] - hw + VPAD), hi = Math.min(1000 - hw, M[0] + hw - VPAD);
      if (lo > hi) return { c: Math.min(Math.max((M[0] + M[1]) / 2, hw), 1000 - hw), bad: true };
      const U = want ? union([...must, ...want]) || M : M;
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
      if (!union(must)) return Promise.resolve();   // 잴 것이 없으면(장면이 바뀌어 무대에서 빠진 인물 등) 그대로 둔다
      lastSee = [must, want, o];
      if (!P()) return Promise.resolve();
      const { c, z } = seeCZ(must, want, o);
      aim = { c, z };
      if (QS.get('camlog')) (window.__esCam = window.__esCam || []).push({ c: Math.round(c), z, W: Math.round(T.viewWidth()), must: union(must), want: want && union(want) });   // 검수용(?camlog=1)
      /* 앞 이동이 아직 도는 중이면 지금 보이는 자리에서 멈추고 거기서 이어 간다(엔진 camTo 는 마지막으로 끝난 자리에서 출발하므로 겹치면 화면이 튄다) */
      if (camBusy) { try { const cm = document.getElementById('cam'), m = new DOMMatrix(getComputedStyle(cm).transform); cm.getAnimations().forEach(a => a.cancel()); if (m.a > 0) camSnap((500 - m.e) / m.a, (280 - m.f) / m.a, m.a); } catch (e) { /* 무시 */ } }
      if (!dur || (RD && document.hidden) || T.readInstant()) { camSnap(c, 280, z); return Promise.resolve(); }
      camBusy++;
      return camTo(c, 280, z, dur).finally(() => { camBusy--; });
    };
    /* 화면을 돌리면: 세로가 되면 마지막 시점으로, 가로가 되면 무대 전체로 */
    try { matchMedia('(orientation: portrait)').addEventListener('change', () => setTimeout(() => { if (P()) { if (lastSee) { const v = seeCZ(...lastSee); aim = v; camSnap(v.c, 280, v.z); } } else { aim = { c: 500, z: 1 }; camSnap(500, 280, 1); } }, 120)); } catch (e) { /* 무시 */ }
    /* 지금 시점에서 list 가 보이는 몫(0~1) */
    const seenPart = list => { const U = union(list); if (!U || U[1] <= U[0]) return 1; const hw = T.viewWidth() / aim.z / 2; return Math.max(0, Math.min(U[1], aim.c + hw) - Math.max(U[0], aim.c - hw)) / (U[1] - U[0]); };
    /* 세로: 말하는 인물이 화면 밖이면(2026-12-08 지시) 대사가 시작될 때 그쪽으로. 직전 시점의 '꼭'은 되도록 함께 */
    const speakSee = a => {
      try {
        const cp = document.getElementById('cutPanel');
        if (!P() || !a || !shown(a) || (cp && !cp.hidden) || seenPart([a]) >= .7) return;
        see([a], lastSee ? lastSee[0].filter(x => x !== a) : null, 900, { skip: lastSee ? (lastSee[2].skip || []) : [] });
      } catch (e) { /* 무시 */ }
    };
    /* 조작을 열 때(portraitGuard): 누를 대상이 화면 밖으로 걸치면 그쪽으로(옆으로만) */
    T.seeHook = span => (seenPart([span]) >= .999 ? null : see([span], lastSee ? lastSee[0] : null, 700));
    /* 장면이 바뀌면 시점 기록을 새로(새 장면 첫 see 전까지 무대 가운데) */
    const seeReset = () => { lastSee = null; aim = { c: 500, z: 1 }; };
    /* --- 1. 연못의 아침: 아기 개구리 깨우기 --- */
    let pads = pondBG(T);
    let momArt;
    const mom = actor(T.world, pads[2][0], pads[2][1], g => { momArt = drawMom(T, g); }, { scale: 1.2 });
    mom.parts = null;
    const babyS = ART.bg_pond ? .8 : .6; // 그림 연잎이 커서 아기(임시 도형)도 조금 크게
    const babies = [0, 1, 3].map(i => {
      let parts;
      const a = actor(T.world, pads[i === 3 ? 4 : i][0], pads[i === 3 ? 4 : i][1], g => { parts = drawBaby(T, g); }, { scale: babyS });
      a.parts = parts;
      // 자고 있는 아기를 톡 누르는 자리: 그림(약 75px)보다 넓게 — 짧은 변 80px 이상 (2026-10-22)
      a.pos.insertBefore(T.el('rect', { x: -48, y: -105, width: 96, height: 105, fill: '#000', 'fill-opacity': 0 }, a.pos), a.body);
      return a;
    });
    /* 대사 연출: 목소리 주인에게 카메라가 가고 서로 마주 본다. 개구리는 정면 그림이라 돌려세우지 않는다 */
    let oxActor = null, oxArt = null;
    T.faceArt({ baby: '../../assets/v3w/frog_baby_face.webp', babyb: '../../assets/v3w/frog_baby_face.webp', babyc: '../../assets/v3w/frog_baby_face.webp', ox: '../../assets/v3w/frog_ox_face.webp' }); // 말풍선 얼굴 전용 그림(2026-11-22): 첫 그림이 얼굴이 아니거나 무대에 없을 때도 같은 얼굴
    /* 2026-12-08: 말하는 인물 확대(director 카메라)는 세로에서 시점 이동(see)과 싸워 황소 머리·아기가 잘리므로 끈다. 대신 말하는 인물이 화면 밖일 때만 see 로 옮긴다.
       가로에서는 director 가 원래 카메라를 움직이지 않았으므로(얼굴 띄우기·마주 보기만) 그대로다 */
    let spkRole = null;
    const castOf = { mom: () => mom, baby: () => babies[0], babyb: () => babies[1], babyc: () => babies[2], ox: () => oxActor };
    T.director({
      cast: { mom, baby: babies[0], babyb: babies[1], babyc: babies[2], ox: () => oxActor },
      listener: r => { spkRole = r; return r === 'mom' ? 'baby' : 'mom'; },
      noFace: ['mom', 'baby', 'babyb', 'babyc'],
      camTo: () => { const a = spkRole && castOf[spkRole] ? castOf[spkRole]() : null; setTimeout(() => speakSee(a), 0); },
    });
    const vo = k => { const u = Narrator.voiceLine(k); return u && AudioFX.voice(u); }; // 말풍선 없는 소리 대사
    /* ================= 읽어 주기 (docs/READ_MODE.md): read_script_el.json 의 동사 → 놀이판 그림·연출을 누르기 없이 감싼 얇은 함수 =================
       set 은 놀이판 장면 배경과 배우 자리를 깐다(연못·풀밭·키재기·밤 연못). 풀밭의 황소는 놀이판처럼 어두운 그림자로 먼저 보이다 들여다보기 창으로 부위를 보이고,
       마지막에 환히 드러난다. 엄마개구리 부풀기·날기·퐁당은 눌러서 하던 것을 저절로 한다. */
    const inst = () => T.readInstant();
    const rOn = a => a && a.pos.isConnected;
    const ROX = [520, ART.ox_stand ? 522 : 540];
    let rScene = '', rpads = pads, rMeadow = 0, rPond = 0, rSteps = 0, rMomJump = false, rox = null, rpeek = null, rPeekPart = '', runcle = null, rFly = null, rWhoosh = null, rSilh = false, rStars = null;
    const babyPos = () => (rScene === 'night' ? [0, 1, 3] : [0, 1, 4]).map(i => rpads[i]);
    const meadowX = i => (rMeadow >= 3 ? 120 : 20 + rSteps * 50) + i * 50;
    const stopFly = () => { if (rFly) { rFly.cancel(); rFly = null; } if (rWhoosh) { clearInterval(rWhoosh); rWhoosh = null; } };
    const momReset = () => { mom.body.style.transition = ''; mom.body.style.transform = ''; };
    const oxAt = () => (rMeadow >= 3 ? [760, 530] : ROX);
    const oxShow = pose => {
      if (!rox) { rox = actor(T.world, ...oxAt(), g => { oxArt = drawOx(T, g, { pose: 'stand' }); }, { scale: 1 }); oxActor = rox; }
      if (!rox.pos.isConnected) T.world.appendChild(rox.pos);
      const [x, y] = oxAt(); rox.place(x, y);
      if (pose && oxArt && oxArt.set) oxArt.set(pose);
      return rox;
    };
    const croakBaby = i => { AudioFX.animalNote('frog', [1.19, 1.0, 1.33][i], .85) || croak(T, 420); };
    /* 세로: 'cam:wide'(장면 첫 화면) 대신 그 장면의 주인공 쪽으로 */
    const rWide = () => {
      if (rScene === 'night') return see([mom, runcle].filter(shown), babies, 900);
      if (rScene === 'pond') return see([mom], [babies[0], babies[1]], 900);
      if (rScene === 'meadow') {
        if (rpeek) return see([[300, 700]], null, 900, { skip: ALL.slice() });   // 들여다보기 창은 무대 가운데
        if (rMeadow >= 3) return see([mom], babies.filter(shown), 900);
        if (rox && shown(rox) && !rSilh) return see([rox], babies.filter(shown), 900);
        return see(babies.filter(shown), rox && shown(rox) ? [rox] : null, 900);
      }
      return see([[300, 700]], null, 900);
    };
    /* 날아다니는 엄마개구리: 세로는 보이는 폭 안에서만(가로는 1 = 그대로). 전체 물러서기(줌아웃)는 쓰지 않는다 */
    const flyK = () => (P() ? Math.min(1, (T.viewWidth() / 2 - 95) / 320) : 1);
    /* 밤 합창: 세로는 한 화면에 다 안 들어가므로 앞 소절은 왼쪽(아기 둘·엄마), 뒤 소절은 오른쪽(엄마·아기·삼촌)으로 천천히 */
    const choirPan = (i, uncle) => {
      if (i === 0) see([babies[0], babies[1], mom], null, 1500);
      if (i === 7) see([mom, babies[2], uncle].filter(Boolean), null, 1500);
    };
    const rFx = {
      ribbit: () => croak(T, 400), splash: () => AudioFX.splash(), thud: () => oxThud(), whoosh: () => AudioFX.whoosh(),
      boing: () => AudioFX.sfx('hop') || AudioFX.hop(),
    };
    let rDrum = 0, rBoing = 0;
    const R = {
      set(key) {
        stopFly(); rScene = key; rpeek = null; rSilh = false; rMomJump = false; rStars = null; momReset();
        if (key === 'meadow') { rMeadow++; rSteps = rMeadow >= 2 ? 3 : 0; }
        if (key === 'pond' || key === 'night') rPond++;
        T.clear(); camSnap(500, 280, 1); seeReset(); ALL = [mom, ...babies];
        if (key === 'night') bgmOff(3); // 밤 연못 합창·자장가: 배경 음악 끄기
        if (key === 'night') amb('crickets_night_1'); else if (key === 'pond' && rPond === 1) amb('birds_chirp_1'); else if (key === 'meadow' && rMeadow === 1) amb('birds_chirp_2'); else stopAmb();
        momArt.set('base'); runcle = null;
        babies.forEach(b => { b.parts.lids.setAttribute('opacity', 0); b.parts.hands.setAttribute('opacity', 0); });
        if (key === 'pond' || key === 'night') {
          rpads = pondBG(T, key === 'night', 1);
          const front = key === 'pond' && rPond >= 3;   /* 연못가(부풀기)는 앞 연잎 */
          if (front && ART.bg_pond) padAt(T, 520, 500);
          T.world.appendChild(mom.pos); mom.place(...(front ? [520, 500] : [rpads[2][0], rpads[2][1]]));
          babies.forEach((b, i) => { T.world.appendChild(b.pos); b.setScale(babyS); b.place(...babyPos()[i]); });
        } else if (key === 'meadow') {
          grassBG(T);
          babies.forEach((b, i) => { T.world.appendChild(b.pos); b.setScale(.9); b.place(meadowX(i), 490); });
          ALL = [mom, ...babies]; see(babies, null, 0);
        } else if (key === 'chart') {
          rChartFloor = chartBG(T) || 470; rChart = [];
        }
      },
      babies(verb) {
        if (verb === 'pads') { babies.forEach((b, i) => { T.world.appendChild(b.pos); b.setScale(babyS); b.place(...babyPos()[i]); }); return; }
        if (verb === 'sleep') { babies.forEach(b => b.parts.lids.setAttribute('opacity', 1)); return; }
        if (verb === 'wake') {
          babies.forEach(b => b.parts.lids.setAttribute('opacity', 0));
          if (inst()) return;
          babies.forEach((b, i) => setTimeout(() => { b.hop(40); croakBaby(i); T.pop(inV(b.x), b.y - 80, '개굴!', C.pine); }, i * 260));
          return sleep(900);
        }
        if (verb === 'hide') { babies.forEach(b => { if (b.pos.isConnected) b.pos.remove(); }); return; }
        if (verb === 'run') {   /* 황소를 보고 깜짝 놀라 왼쪽으로 도망 */
          if (inst()) return;
          const ps = babies.map((b, i) => { b.hop(36, 360); return b.move(-90 - i * 20, 490, 900, 'ease-in'); });
          croak(T, 520);
          return Promise.all(ps).then(() => meadowSun(T, false));
        }
        if (verb === 'hop') {
          if (rScene === 'meadow' && rSteps < 3) {
            rSteps++;
            if (!inst() && rMeadow === 1 && !rBoing) { rBoing = 1; sfx('boing_steps', .7); }
            if (inst()) { babies.forEach((b, i) => b.place(meadowX(i), 490)); return; }
            babies.forEach((b, k) => setTimeout(() => { croak(T, 380 + k * 40); b.move(meadowX(k), 490, 420); b.hop(40, 420); }, k * 90));
            see([at(babies[0], meadowX(0)), at(babies[2], meadowX(2))], null, 500);
            return sleep(800);
          }
          if (inst()) return;
          babies.forEach((b, k) => setTimeout(() => { croak(T, 380 + k * 40); b.hop(rScene === 'meadow' ? 40 : 30, 420); }, k * 90));
          return sleep(600);
        }
        if (verb === 'pads') return;
        console.warn('[read] babies 동사 모름', verb);
      },
      baby(i, verb) { const b = babies[+i]; if (!b || verb !== 'hop') return; b.hop(32, 400); croakBaby(+i); },
      mom(verb, n) {
        if (verb === 'base') { stopFly(); momReset(); momArt.set('base'); mom.pos.removeAttribute('transform'); mom.place(mom.x, mom.y); return; }
        if (verb === 'at') { const [x, y] = String(n).split(',').map(Number); T.world.appendChild(mom.pos); mom.place(x, y); return; }
        if (verb === 'puffed') {
          const i = +n;
          if (i >= 5) momArt.set('puffed');
          if (!inst()) { T.tone([200 + i * 40, 420 + i * 40], .25, { type: 'sine', vol: .18 }); mom.body.style.transition = 'transform .35s cubic-bezier(.3,1.6,.5,1)'; }
          else mom.body.style.transition = '';
          mom.body.style.transform = `scale(${SIZES_R[i] * 1.08}, ${SIZES_R[i]})`;
          see([mom], [babies[1]], 600);   // 세로: 커지는 엄마가 화면 끝에 잘리지 않게
          if (i >= 8 && !inst()) { rShiver = mom.body.animate([{ translate: '0 0' }, { translate: '4px 0' }, { translate: '-4px 0' }], { duration: 120, iterations: Infinity }); }
          else if (i >= 8) rShiver = mom.body.animate([{ translate: '0 0' }, { translate: '4px 0' }, { translate: '-4px 0' }], { duration: 120, iterations: Infinity });
          return;
        }
        if (verb === 'flying') {
          if (rShiver) { rShiver.cancel(); rShiver = null; }
          momArt.set('flying'); if (!inst()) short('balloon_fly', .6, 2);
          mom.body.style.transition = 'transform 3s linear'; mom.body.style.transform = 'scale(1.6)';
          const fk = flyK(), FX = x => Math.round(500 + (x - 500) * fk);
          see([[500 - 150, 500 + 150]], null, 0);
          mom.pos.removeAttribute('transform');
          rFly = mom.pos.animate([
            { transform: `translate(${FX(520)}px,500px)` }, { transform: `translate(${FX(760)}px,220px) rotate(40deg)` }, { transform: `translate(${FX(300)}px,160px) rotate(-30deg)` },
            { transform: `translate(${FX(820)}px,380px) rotate(60deg)` }, { transform: `translate(${FX(200)}px,330px) rotate(-50deg)` }, { transform: `translate(${FX(520)}px,200px)` },
          ], { duration: 7000, iterations: Infinity, easing: 'ease-in-out' });
          rWhoosh = setInterval(() => T.tone([900, 300], .35, { type: 'sawtooth', vol: .06 }), 1000);
          return;
        }
        if (verb === 'dizzy') {
          stopFly(); if (rShiver) { rShiver.cancel(); rShiver = null; } momReset();
          mom.place(500, 468); see([mom], null, 0); momArt.set('dizzy'); if (!inst()) sfx('whistle_down', .7);
          if (!inst()) {
            const stars = el('g', { transform: 'translate(500,370)' }, T.fx);
            dizzyStars(T, stars);
            stars.animate([{ transform: 'translate(500px,370px) rotate(0)' }, { transform: 'translate(500px,370px) rotate(360deg)' }], { duration: 1200, iterations: 3 });
            [0, .15, .3].forEach(w => T.tone([700, 500], .12, { type: 'triangle', vol: .14, when: w }));
            setTimeout(() => stars.remove(), 3800);
          }
          return;
        }
        if (verb === 'hop') {
          if (rScene === 'meadow' && !rMomJump) {   /* 풀밭을 가로질러 멀리멀리 */
            rMomJump = true; croak(T, 460);
            const ws = rox && shown(rox) ? [at(mom, 470), [rox.x - 242, rox.x - 60]] : [at(mom, 470)];   // 뛰어간 자리 + 엎드린 황소 머리 쪽
            if (inst()) { mom.place(470, 470); see(ws, rox ? [rox] : null, 0); return; }
            see(ws, rox ? [rox] : null, 1000);
            mom.hop(90, 1000);
            return mom.move(470, 470, 1000, 'ease-out');
          }
          if (inst()) return;
          croak(T, 440); return mom.hop(36, 420);
        }
        console.warn('[read] mom 동사 모름', verb);
      },
      ox(verb, part) {
        if (verb === 'hide') { if (rox && rox.pos.isConnected) rox.pos.remove(); return; }
        if (verb === 'show') {
          if (!inst() && !rDrum) { rDrum = 1; sfx('drumroll_crash', .8); }
          const o = oxShow('stand'); rSilh = true; o.body.style.filter = 'brightness(.18)';   /* 아직 무엇인지 모르는 어두운 그림자 */
          if (!ALL.includes(o)) ALL.push(o);
          see([o], babies, 900);
          if (!inst()) fadeInR(o.pos);
          return;
        }
        if (verb === 'part') {
          const first = !rpeek;
          if (first) {
            see([[300, 700]], null, 600, { skip: ALL.slice() });   // 들여다보기 창은 무대 가운데
            oxShow('stand'); rox.body.style.filter = 'brightness(.18)'; rSilh = true;
            rpeek = oxPeek(T, ROX);
            babies.forEach(b => { if (b.pos.isConnected) T.world.appendChild(b.pos); });
          }
          const swap = !!rPeekPart; rPeekPart = part;
          return rpeek.show(part, swap);
        }
        if (verb === 'stand' || verb === 'kneel' || verb === 'jumpfail') {
          const hadPeek = !!rpeek;
          const o = oxShow(verb);
          if (hadPeek) { const p = rpeek; rpeek = null; rPeekPart = ''; o.body.style.filter = ''; rSilh = false; return (async () => { await p.hide(); T.world.appendChild(o.pos); await (P() ? see([o], babies.filter(shown), 900) : camTo(500, 280, 1, 900)); if (!inst()) meadowSun(T, true); })(); }
          if (rSilh) { o.body.style.filter = ''; rSilh = false; }
          if (!ALL.includes(o)) ALL.push(o);
          if (verb === 'stand' && rMeadow >= 3) see([mom, [o.x - 240, o.x + 100]], [o], 900);   // 폴짝 대회: '황소도 따라 뛰어 볼까요?' 엄마와 황소(머리 쪽은 꼭)
          if (verb === 'jumpfail' && !inst()) { sfx('whistle_up', .7); T.anim(o.pos, [{ translate: '0 0' }, { translate: '0 -14px' }, { translate: '0 0' }], 400); }
          return;
        }
        console.warn('[read] ox 동사 모름', verb);
      },
      chart(verb) {
        if (verb !== 'line') return;
        const spec = [['tadpole', 150, 1.5], ['frog', 310, 1.4], ['duck', 480, 1], ['sheep', 660, 1], ['ox', 850, .62]];
        /* 세로: 전체 물러서기 대신 줄을 따라 옆으로(새로 선 동물과 앞 동물이 함께 보이게) */
        ALL = []; let prev = null;
        return (async () => {
          for (const [k, x, s] of spec) {
            const a = actor(T.world, x, rChartFloor, g => ANIMALS[k].draw(T, g), { scale: s });
            ALL.push(a); see(prev ? [a, prev] : [a], null, prev ? 450 : 0); prev = a;
            if (!inst()) { fadeInR(a.pos, 300); a.hop(18, 300); await sleep(450); }
          }
        })();
      },
      uncle(verb) {
        if (verb !== 'show') return;
        if (!rOn(runcle)) { runcle = actor(T.world, rpads[4][0], rpads[4][1], g => sprite(T, g, 'uncle', 110, 108) || drawFrog(T, g, { color: '#58805a' }), { scale: 1.05 }); }
        if (!ALL.includes(runcle)) ALL.push(runcle);
        if (!inst()) fadeInR(runcle.pos);
      },
      cut(k) {
        const SF = { monster: ['cut_monster', 'surprise', 2600], pop: ['cut_pop', 'boom'], fly: ['cut_fly', 'whoosh', 2000], splash: ['cut_splash', 'splash', 2200], jump: ['cut_jump', 'boing', 2600] };
        const c = SF[k]; if (!c) return console.warn('[read] cut 모름', k);
        if (k === 'splash') { stopFly(); momReset(); mom.place(500, 468); see([mom], null, 0); }
        return cutArt(T, [c]);
      },
      vo(k) { const u = Narrator.voiceLine(k); return u && AudioFX.voice(u); },
      fx(n) { const f = rFx[n]; if (f) return f(); },
      pop(spec) {
        const [x, y, ...w] = String(spec).split(','), t = w.join(',');
        T.pop(inV(+x), +y, t, /퐁당/.test(t) ? C.indigo : /개굴/.test(t) ? C.pine : undefined);
      },
      cam(a) {
        if (a === 'wide' && P()) return rWide();   // 세로: 장면의 주인공 쪽으로(가로는 아래 그대로 무대 전체)
        if (a === 'wide') return inst() ? camSnap(500, 280, 1) : camTo(500, 280, 1, 700);
        const [x, y, z] = String(a).split(',').map(Number); return inst() ? camSnap(x, y, z || 1) : camTo(x, y, z || 1, 700);
      },
      chorus(verb) {
        const frogs = [babies[0], babies[1], mom, babies[2]];
        if (verb === 'sing') bgmOff(2); // 합창과 배경 음악이 부딪치지 않게
        if (verb === 'sing') {
          const uncle = runcle;
          const croakNote = (n, d = .4) => { const r = Math.pow(2, (T.semi(n) - 4) / 12); AudioFX.animalNote('frog', r, .75, 0, Math.min(d, .5)) || T.tone(T.hz(n), Math.min(d, .5), { type: 'triangle', vol: .22 }); };
          const bass = () => { AudioFX.animalNote('frog', .55, .6, 0, .6) || T.tone(130, .5, { type: 'triangle', vol: .2 }); if (uncle) uncle.hop(14, 300); };
          const TW = T.parseSong('C4:1 C4:1 G4:1 G4:1 A4:1 A4:1 G4:2 F4:1 F4:1 E4:1 E4:1 D4:1 D4:1 C4:2');
          return T.playMelody(TW, { beat: .5, voice: (n, d, i) => { croakNote(n, d); if (i === 0 || i === 7) bass(); }, onNote: i => { frogs[i % 4].hop(22, 300); choirPan(i, uncle); } });
        }
        if (verb === 'fade') { babies.forEach(b => b.parts.lids.setAttribute('opacity', 1)); see([babies[1], mom, babies[2]], null, 1500); if (!inst()) sfx('sleepy_tuba', .6); return; }
      },
    };
    const SIZES_R = [1, 1.35, 1.7, 2.05, 2.4, 2.75, 3.1, 3.4, 3.65];
    let rShiver = null, rChartFloor = 470, rChart = [];
    const fadeInR = (n, ms = 500) => n.animate([{ opacity: 0 }, { opacity: 1 }], ms);
    const READ_ACTS = { lullaby: () => { lullaby(); return null; }, set: R.set, babies: R.babies, baby: R.baby, mom: R.mom, ox: R.ox, chart: R.chart, uncle: R.uncle, cut: R.cut, vo: R.vo, fx: R.fx, pop: R.pop, cam: R.cam, chorus: R.chorus };
    if (T.reading()) intro.go(300); // 시작 음악 (읽어 주기)
    if (READ_ACTS && typeof READ_ACTS === 'object') READ_ACTS.classical = n => { try { if (!T.readInstant()) classical(n); } catch (e) { /* 무시 */ } return null; }; // 클래식 읽기 동사 classical:<곡>
    if (T.reading()) { const rr = await T.readPlay(READ_ACTS); await lullabyWait(); bgmOff(2); stopAmb(); return rr; }   // 자장가가 끝날 때까지(화면을 꺼도 계속)

    ALL = [mom, ...babies]; see([mom], [babies[0], babies[1]], 0);   // 세로: 엄마와 왼쪽 아기 둘부터(가로 자리 그대로)
    await T.curtain(true);
    amb('birds_chirp_1');
    intro.go(); // 시작 음악 (놀이)
    await say('연못에 아침이 왔어요. 아기 개구리들이 아직 쿨쿨 자고 있네요.');
    await say('햇살이 반짝, 연잎 위에 이슬이 또르르 굴러요.');
    for (const [bi, b] of babies.entries()) {
      await see([b], [mom], 900);   // 세로: 누를 아기 쪽으로(오른쪽 끝 아기는 엄마와 함께)
      const wake = () => T.tap(b.pos, { prompt: '자고 있는 아기 개구리를 톡 눌러 봐요!' });
      await (bi === 0 ? T.ask('아기 개구리들을 톡 눌러서 깨워 줄까요?', wake) : wake());
      b.parts.lids.setAttribute('opacity', 0); b.hop(40); T.pop(inV(b.x), b.y - 80, '개굴!', C.pine); AudioFX.animalNote('frog', [1.19, 1.0, 1.33][bi], .85) || croak(T, 420); // 깨울 때는 개구리 울음 효과음
      await sleep(300);
    }
    see([mom], babies, 900);
    await say('아기 개구리들이 기지개를 쭉, 눈을 깜빡깜빡 떴어요.');
    await say('엄마개구리가 말했어요. "얘들아, 멀리 가면 안 된다~"');

    /* --- 2. 풀밭 모험 --- */
    await T.sceneCard('풀밭', () => {
      amb('birds_chirp_2', .25, 3);
      T.clear(); grassBG(T);
      babies.forEach((b, i) => { T.world.appendChild(b.pos); b.setScale(.9); b.place(200 + i * 70, 490); });
      seeReset(); ALL = [...babies]; see(babies, null, 0);
    }, babies[1].pos);
    const hopStep = () => { see([at(babies[0], babies[0].x + 95), at(babies[2], babies[2].x + 95)], null, 500); // 세로 화면: 카메라가 아기들을 따라간다 (가로는 그대로)
      babies.forEach((b, k) => { setTimeout(() => { croak(T, 380 + k * 40); b.move(b.x + 95, 490, 420); b.hop(50, 420); }, k * 90); }); };
    await T.ask('아기 개구리들이 몰래 풀밭으로 나왔어요. 톡 눌러서 폴짝폴짝 가 볼까요?', () => T.tap(T.root.querySelector('#stageWrap'), { prompt: '화면을 톡! 폴짝폴짝!' })); // 한 번 누르면 나머지는 저절로 (2026-10-19)
    sfx('boing_steps', .7);
    for (let i = 1; i <= 5; i++) { hopStep(i); await sleep(700); }
    await sleep(500);

    /* --- 3. 이건 뭐지? (부분만 보이는 황소 퀴즈) ---
       무대 위 그 황소(같은 그림 ox_stand, 같은 자리)를 동그란 들여다보기 창으로 크게 비춘다 → 세 문제가 모두 한 황소.
       창 밖은 같은 풀밭을 어둡게 덮어 그 부위만 보인다. (예전 따로 뽑은 확대 그림 frog_q_* 는 황소가 저마다 달라 쓰지 않는다) */
    const OX_AT = [520, ART.ox_stand ? 522 : 540];
    let peek = null;
    await T.sceneCard('커다란 무언가', () => {
      T.clear(); grassBG(T);
      actor(T.world, ...OX_AT, g => drawOx(T, g), { scale: 1 });
      peek = oxPeek(T, OX_AT);
      camSnap(500, 280, 1); seeReset(); ALL = [];   // 들여다보기 창은 무대 가운데(세로 전용 창·배지 자리는 고르기 배치라 그대로)
    }, babies[1].pos);
    await say('어? 눈앞에 커다란 무언가가 있어요!');
    await say('아기 개구리들은 눈을 동그랗게 뜨고 멈춰 섰어요.');
    const quiz = [
      { part: 'tail', q: '이건 뭘까요? 꼬리일까요, 나무일까요?', ok: 'tail', no: 'tree', okName: '꼬리' },
      { part: 'hoof', q: '이번엔 뭘까요? 발굽일까요, 돌멩이일까요?', ok: 'hoof', no: 'rock', okName: '발굽' },
      { part: 'horn', q: '이건 뭘까요? 뿔일까요, 나뭇가지일까요?', ok: 'horn', no: 'branch', okName: '뿔' },
    ];
    for (const [qi, r] of quiz.entries()) {
      await peek.show(r.part, qi > 0);
      const left = Math.random() < .5;
      // 세로 화면은 무대 양옆이 잘리므로, 실제로 보이는 폭 안쪽 끝에 배지를 둔다 (창 아래 줄)
      const vw = T.viewWidth ? T.viewWidth() : 1000, pt = vw < 990;
      const L = pt ? 500 - Math.min(vw / 2 - 75, 115) : 500 - vw / 2 + 85, R = 1000 - L, by = pt ? 462 : 300;
      const bOk = badge(T, left ? L : R, by, g => iconArt(T, g, r.ok) || ICONS[r.ok](T, g));
      const bNo = badge(T, left ? R : L, by, g => iconArt(T, g, r.no) || ICONS[r.no](T, g));
      await T.ask(r.q, () => T.choose([{ el: bOk, ok: true }, { el: bNo, ok: false }], { prompt: r.q,
        where: '가운데 그림이랑 똑같이 생긴 쪽을 골라 봐요!', who: `${T.josa(r.okName, '이에요/예요')}! 반짝이는 걸 눌러 봐요!` }));
      bOk.remove(); bNo.remove();
      await say(`맞아요, ${T.josa(r.okName, '이에요/예요')}!`);
    }
    await peek.hide();
    sfx('drumroll_crash', .8);
    await (P() ? see([[300, 700]], null, 1600) : camTo(500, 280, 1, 1600));   // 세로: 무대 가운데 = 황소 전체(280~720)
    // 황소 발치에 있던 아기 개구리 셋이 깜짝 뛰어올랐다가 대사와 함께 왼쪽으로 폴짝폴짝 달아난다 (2026-11-02: 장면에 아기들이 없던 것)
    babies.forEach((b, i) => { T.world.appendChild(b.pos); b.setScale(.9); b.place(430 + i * 70, 536); }); // 황소 앞발 앞(양옆 앞 풀 층에 가리지 않는 가운데)
    T.shake(); moo(T); // 음매~는 황소 효과음으로
    meadowSun(T, true);
    babies.forEach(b => b.hop(60, 380));
    const flee = Promise.all(babies.map(async (b, i) => {
      await sleep(900 + i * 140);
      for (let k = 0; k < 4; k++) { if (!k) croak(T, 380 + i * 40); b.hop(46, 380); await b.move(b.x - 120, 536, 380); }
    }));
    await say('커다란 황소였어요! 아기 개구리들은 깜짝 놀라 도망쳤어요.');
    await flee;
    meadowSun(T, false);

    /* --- 4. 엄마! 괴물이에요! --- */
    await T.sceneCard('연못', () => {
      stopAmb();
      T.clear(); pads = pondBG(T);
      T.world.appendChild(mom.pos); mom.place(pads[2][0], pads[2][1]);
      babies.forEach((b, i) => { T.world.appendChild(b.pos); b.setScale(babyS); b.place(pads[[0, 1, 4][i]][0], pads[[0, 1, 4][i]][1]); });
      seeReset(); ALL = [mom, ...babies]; see([babies[0], mom], [babies[1]], 0);   // 세로: "엄마! 괴물을 봤어요!" 하는 아기와 엄마
    });
    babies.forEach(b => b.hop(30));
    await cutArt(T, [['cut_monster', 'surprise']], 2600); // 그림 컷: 아기들이 본 '괴물' (대사와 겹치면 연출 카메라가 못 돌아온다 → 따로)
    await say('아기 개구리들은 헐레벌떡 연못으로 돌아왔어요.');
    await say('"엄마! 산처럼 커다란 괴물을 봤어요!"');
    await say('아기 개구리들은 부들부들, 아직도 다리가 후들거렸어요.');
    await say('엄마개구리가 말했어요. "흥, 얼마나 컸는데?"');

    /* --- 5. 누가 더 커요? (비교 놀이) --- */
    let floor = 470;
    await T.sceneCard('키재기', () => { T.clear(); floor = chartBG(T) || 470; seeReset(); ALL = []; see([[300, 700]], null, 0); }, mom.pos);   // 세로: 기린 자가 가운데
    await say('누가 더 큰지 키를 재 볼까요?');
    const pairs = [['tadpole', 'frog'], ['frog', 'duck'], ['duck', 'sheep'], ['sheep', 'ox']];
    /* 세로(2026-12-08): 키를 견주는 둘은 한 화면에 함께 보여야 한다. 가로 자리(500 ± d)가 보이는 폭에 들어가면 가로 그대로 두고 시점만 옮기고,
       안 들어가면(폰 세로) 기린 자 양옆에 붙여 세운다 — 왼쪽 친구 오른끝 458, 오른쪽 친구 왼끝 612(기린 다리·꼬리 465~625를 비운다).
       그래도 넘치면 둘을 같은 비율로 조금 줄인다(둘의 크기 관계는 그대로). 예전 세로 배치(가운데 ±70 으로 모아 기린 앞에 겹침, 황소 차례 줌아웃)는 없앴다 */
    const GIR = [458, 612];
    for (const [small, big] of pairs) {
      // 작은 친구끼리는 크게 키워 키 차이가 보이게 (황소 차례는 그대로: 황소가 무대에 들어오는 크기)
      const hasSheep = small === 'sheep' || big === 'sheep', isOx = big === 'ox';
      const fk = isOx ? 1 : hasSheep ? 1.35 : 1.8;
      const d = isOx ? 160 : hasSheep ? 200 : 230;
      const bigLeft = Math.random() < .5;
      const mk = (k, x) => {
        const s = k === 'ox' ? .62 : fk; // 황소는 무대에 들어오게 줄여서
        const a = actor(T.world, x, floor, g => ANIMALS[k].draw(T, g), { scale: s });
        a.key = k; return a;
      };
      const A = mk(bigLeft ? big : small, 500 - d), B = mk(bigLeft ? small : big, 500 + d);
      const bigA = bigLeft ? A : B, smallA = bigLeft ? B : A;
      if (P()) {
        const room = T.viewWidth() - 2 * VPAD - 4, sa = actorSpan(A), sb = actorSpan(B);
        if (sb[1] - sa[0] > room) {
          const k = Math.min(1, (room - (GIR[1] - GIR[0])) / ((sa[1] - sa[0]) + (sb[1] - sb[0])));
          if (k < 1) { A.setScale(A.scale * k); B.setScale(B.scale * k); }
          const ta = actorSpan(A), tb = actorSpan(B);
          A.place(A.x + GIR[0] - ta[1], floor); B.place(B.x + GIR[1] - tb[0], floor);
        }
        ALL = [A, B]; see([A, B], null, 600);
      }
      await T.ask(`${T.josa(ANIMALS[A.key].name, '이랑/랑')} ${ANIMALS[B.key].name}, 누가 더 커요?`, () => T.choose([
        { el: bigA.pos, ok: true },
        { el: smallA.pos, ok: false, onWrong: async () => {
          // 틀리면 등을 맞대고 나란히 서서 차이를 보여준다
          const ax = A.x, bx = B.x;
          await Promise.all([A.move(470, floor, 500), B.move(560, floor, 500)]);
          await sleep(900);
          await Promise.all([A.move(ax, floor, 500), B.move(bx, floor, 500)]);
        } },
      ], { prompt: '누가 더 커요? 큰 친구를 눌러 봐요!',
        where: '둘이 나란히 섰어요. 머리가 더 높은 친구는 누구지?', who: `${T.josa(ANIMALS[big].name, '이/가')} 더 커요! 반짝이는 친구를 눌러 봐요!` }));
      // 이긴 친구의 소리 (오리는 꽥, 양은 매애 — 개구리 울음이 아니라)
      ({ ox: () => moo(T), frog: () => croak(T, 500), duck: () => AudioFX.animal('duck', .7), sheep: () => AudioFX.animal('sheep', .7) }[big] || (() => {}))();
      await bigA.hop(24);
      await say(`맞아요! ${T.josa(ANIMALS[big].name, '이/가')} 더 커요!`);
      A.pos.remove(); B.pos.remove();
    }
    if (!P()) camSnap(500, 280, 1);

    /* --- 6. 엄마개구리 부풀리기 --- */
    /* 세로(2026-12-08 사용자): 부풀며 황소와 견주는 동안 엄마개구리와 점선 황소 머리 쪽(왼쪽 위)이 한 화면에. 응원하는 아기가 화면 밖이면 그 대사 동안만 아기 쪽으로 */
    let dotOx = null;
    const OXHEAD = [230, 362];   // 점선 황소(520, 1.15배) 머리·뿔 무대 x
    const seeOx = (dur = 900) => see([OXHEAD, mom], [dotOx], dur, { skip: [dotOx] });
    await T.sceneCard('연못가', () => {
      T.clear(); pondBG(T);
      dotOx = actor(T.world, 520, 500, g => drawOx(T, g, { dotted: true }), { scale: 1.15 });
      if (ART.bg_pond) padAt(T, 520, 500); // 그림 연못: 엄마는 물 위 연잎에 (연잎 그림이 없으면 임시 도형 연잎)
      T.world.appendChild(mom.pos); mom.place(520, 500);
      const k = squeeze(T);
      const spots = ART.bg_pond ? [PADS.day[0], PADS.day[1], PADS.day[4]] : [150, 230, 860].map(x => [Math.round(500 + (x - 500) * k), 500]);
      babies.forEach((b, i) => { T.world.appendChild(b.pos); b.place(...spots[i]); });
      seeReset(); ALL = [mom, ...babies, dotOx]; seeOx(0);
    });
    await say('"흥, 나도 황소만큼 클 수 있어!" 엄마개구리가 숨을 크게 들이마셨어요.');
    const SIZES = [1, 1.35, 1.7, 2.05, 2.4, 2.75, 3.1, 3.4, 3.65];
    const cheer = { 2: '"아직 황소가 더 커요!"', 5: '"와, 양만큼 커졌다! 그래도 황소가 더 커요!"' };
    // 한 번 누르면 나머지는 저절로 커지고, 아기들의 응원은 한 줄씩 끝까지 들려준다 (2026-11-24 아스트라)
    await T.ask('엄마개구리를 톡 눌러 봐요. 얼마나 커질까요?', () => T.tap(mom.pos, { prompt: '엄마개구리를 톡톡 눌러 봐요!' }));
    for (let i = 1; i <= 8; i++) {
      AudioFX.countBeat && AudioFX.countBeat(i);
      T.tone([200 + i * 40, 420 + i * 40], .25, { type: 'sine', vol: .18 });
      mom.body.style.transition = 'transform .35s cubic-bezier(.3,1.6,.5,1)';
      mom.body.style.transform = `scale(${SIZES[i] * 1.08}, ${SIZES[i]})`;
      if (i >= 5) momArt.set('puffed'); // 부푼 그림이 있으면 (없으면 기본 그림을 키운 채로)
      if (cheer[i]) {
        const who = i === 2 ? babies[1] : babies[2];
        const away = P() && seenPart([who]) < .7;
        if (away) see([who, mom], null, 700, { skip: [dotOx] });   // 말하는 아기가 화면 밖이면 아기와 엄마를
        await Narrator.speak(cheer[i], { onSeg: T.faceSeg });   // 말풍선 얼굴(2026-11-22): 아기 개구리 얼굴
        if (away) seeOx(900);   // 다시 황소 머리와 엄마
      } else await sleep(450);
    }
    await sleep(500);

    /* --- 7. 부들부들 --- */
    const shiver = mom.body.animate([{ translate: '0 0' }, { translate: '4px 0' }, { translate: '-4px 0' }], { duration: 120, iterations: Infinity });
    babies.forEach(b => b.parts.hands.setAttribute('opacity', 1));
    await Promise.race([T.ask('엄마개구리가 부들부들 떨려요. 어어… 한 번 더 누르면 어떻게 될까?', () => T.tap(mom.pos)), sleep(8000)]);
    shiver.cancel();

    /* --- 8. 뻥! → 풍선처럼 날아다니다 퐁당 --- */
    vo('cut_pop'); // 컷 속 엄마개구리 비명 (말풍선 없음)
    await (cutArt(T, [['cut_pop', 'boom'], ['cut_fly', 'whoosh', 2000]]) || T.cut(svg => {
      T.el('circle', { cx: 200, cy: 150, r: 110, fill: C.pine }, svg);
      T.el('ellipse', { cx: 200, cy: 170, rx: 70, ry: 50, fill: C.cream }, svg);
      T.el('text', { x: 200, y: 175, 'text-anchor': 'middle', 'font-size': 90, fill: '#A93B32', stroke: '#fff', 'stroke-width': 10, 'paint-order': 'stroke', 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: T.tr('뻥!') }, svg);
    }, { sfx: 'boom' }));
    babies.forEach(b => b.parts.hands.setAttribute('opacity', 0));
    momArt.set('flying'); short('balloon_fly', .6, 2);
    mom.body.style.transition = 'transform 3s linear';
    mom.body.style.transform = 'scale(1.6)';
    // 세로 화면: 물러서지 않고(확대 1) 무대 가운데를 보며, 보이는 폭 안에서만 날아다닌다 (가로는 fk = 1)
    see([[500 - 150, 500 + 150]], null, 600);
    const fk = flyK(), FX = x => Math.round(500 + (x - 500) * fk);
    const fly = mom.pos.animate([
      { transform: `translate(${FX(520)}px,500px)` }, { transform: `translate(${FX(760)}px,220px) rotate(40deg)` }, { transform: `translate(${FX(300)}px,160px) rotate(-30deg)` },
      { transform: `translate(${FX(820)}px,380px) rotate(60deg)` }, { transform: `translate(${FX(200)}px,330px) rotate(-50deg)` }, { transform: `translate(${FX(520)}px,200px)` },
    ], { duration: 9000, iterations: Infinity, easing: 'ease-in-out' }); // 아이가 따라가 누를 수 있게 천천히 (3.6초 → 9초 한 바퀴, 2026-10-19)
    mom.pos.removeAttribute('transform');
    const whoosh = setInterval(() => T.tone([900, 300], .35, { type: 'sawtooth', vol: .06 }), 1000);
    // 움직이는 SVG 는 아이패드 Safari 에서 누른 자리 판정이 처음 자리에 남는다 → 화면 어디를 눌러도 지금 엄마개구리 자리(넉넉히)와 비교해 잡는다 (2026-10-20)
    const caught = T.ask('푸슈슈슉~ 엄마개구리가 풍선처럼 날아다녀요! 톡 눌러서 잡아 줘요!', () => T.tap(mom.pos, { prompt: '날아다니는 엄마개구리를 톡!' }));
    const near = e => {
      const r = mom.body.getBoundingClientRect(), pad = Math.max(40, r.width * .35);
      if (e.clientX < r.left - pad || e.clientX > r.right + pad || e.clientY < r.top - pad || e.clientY > r.bottom + pad) return;
      mom.pos.dispatchEvent(new PointerEvent('pointerdown', { bubbles: false })); // T.tap 이 정리까지 맡는다
    };
    document.addEventListener('pointerdown', near, true);
    await caught;
    document.removeEventListener('pointerdown', near, true);
    clearInterval(whoosh); fly.cancel();
    mom.body.style.transition = ''; mom.body.style.transform = '';
    mom.place(500, 468); momArt.set('dizzy'); sfx('whistle_down', .7); await sleep(900);
    await (cutArt(T, [['cut_splash', 'splash', 2200]]) || AudioFX.splash());
    T.pop(500, 400, '퐁당!', C.indigo);
    const stars = el('g', { transform: 'translate(500,370)' }, T.fx);
    dizzyStars(T, stars);
    stars.animate([{ transform: 'translate(500px,370px) rotate(0)' }, { transform: 'translate(500px,370px) rotate(360deg)' }], { duration: 1200, iterations: 3 });
    [0, .15, .3].forEach(w => T.tone([700, 500], .12, { type: 'triangle', vol: .14, when: w }));
    await say('엄마개구리는 원래 크기로 돌아왔어요. 어지러워도 깔깔깔 웃었답니다.');
    stars.remove();

    /* --- 9. 폴짝 대회 --- */
    await T.sceneCard('폴짝 대회', () => {
      T.clear(); pads = pondBG(T, false, 1); // 경주는 넓게 — 세로 화면은 카메라가 따라간다
      momArt.set('base');
      if (ART.bg_pond) padAt(T, ...START, 56);
      T.world.appendChild(mom.pos); mom.place(...(ART.bg_pond ? START : [120, 480]));
      // 그림 연못: 황소는 오른쪽 앞 얕은 물에 서 있다 (몸을 낮추고 말한다)
      noFront(T);
      oxActor = actor(T.world, ART.bg_pond ? 850 : 900, ART.bg_pond ? 546 : 520, g => { oxArt = drawOx(T, g, { pose: 'kneel' }); }, { scale: .55 });
      seeReset(); ALL = [mom, oxActor]; see([oxActor], [mom], 0);   // 세로: 말하는 황소부터(출발 자리의 엄마는 멀어 다음에)
    }, mom.pos);
    const ox = oxActor.pos;
    moo(T);
    await say('황소가 몸을 낮추고 다정하게 말했어요. "크지 않아도 괜찮아. 너는 폴짝 뛰기 선수잖아!"');
    await see([mom], [oxActor], 900);   // 세로: 출발 자리의 엄마개구리 쪽으로(누르기 전). 넓은 화면(아이패드)은 황소도 되도록
    let pi = 0;
    const padStep = () => {
      const [x, y] = pads[pi++]; croak(T, 360 + pi * 30);
      mom.pos.animate([{ transform: `translate(${mom.x}px,${mom.y}px) scale(1.2)` }, { transform: `translate(${(mom.x + x) / 2}px,${y - 120}px) scale(1.2)` }, { transform: `translate(${x}px,${y}px) scale(1.2)` }], { duration: 420, easing: 'ease-out' });
      see([at(mom, x)], [oxActor], 420); mom.place(x, y);   // 세로: 뛰어갈 연잎 쪽으로(황소는 되도록)
    };
    /* 연잎 다섯 장을 한 장씩 톡해서 폴짝(2026-10-31 사용자: 자동 말고 다 누르게) */
    for (let i = 1; i <= 5; i++) {
      await T.tap(mom.pos, { prompt: '엄마개구리를 톡 눌러서 폴짝!' });
      if (i === 1) classical('haydn_pizz'); // 연잎 위 폴짝폴짝: 하이든 F장조 소나타(제목에 바이올린 피치카토라고 적힌 편곡) 18초
      padStep(); await sleep(480);
    }
    await sleep(500);
    oxArt.set('stand');
    await say('황소도 따라 뛰어 볼까요? 하나, 둘…');
    await see([oxActor], [mom], 700); // 세로 화면: 황소 쪽으로
    oxArt.set('jumpfail'); sfx('whistle_up', .7);
    await T.anim(ox, [{ translate: '0 0' }, { translate: '0 -14px' }, { translate: '0 0' }], 400);
    oxThud(); T.shake(); T.pop(oxActor.x, oxActor.y - 190, '쿵!'); vo('ox_thud');
    oxArt.set('stand');
    await say('쿵! 황소는 폴짝 뛰지 못했어요. 누가 더 멀리 뛸까요? 개구리!');
    await say('아기 개구리들이 깔깔깔, 엄마개구리도 히히 웃었어요.');
    await cutArt(T, [['cut_jump', 'hop', 2600]]);

    /* --- 10. 밤 연못 합창 --- */
    bgmOff(3); // 밤 연못 합창·자장가: 배경 음악 끄기
    await T.sceneCard('밤 연못', () => {
      amb('crickets_night_1', .25, 4);
      T.clear(); pads = pondBG(T, true); seeReset();
      T.world.appendChild(mom.pos); mom.place(pads[2][0], pads[2][1]);
      [0, 1, 3].forEach((p, i) => { const b = babies[i]; T.world.appendChild(b.pos); b.place(pads[p][0], pads[p][1]); });
      const x = actor(T.world, pads[4][0], pads[4][1], g => sprite(T, g, 'uncle', 110, 108) || drawFrog(T, g, { color: '#58805a' }), { scale: 1.05 }); // 삼촌 (엄마보다는 작고 아기들보다 크게) 개구리 그림 (진초록·나비넥타이)
      x.pos.id = 'uncleFrog';
      T.world.__uncle = x;
      ALL = [mom, ...babies, x]; see([mom, x], babies, 0);   // 세로: 놀러 온 삼촌과 엄마(아기들은 되도록)
    }, mom.pos);
    const choir = [babies[0], babies[1], mom, babies[2], T.world.__uncle];
    /* 〈반짝반짝 작은 별〉을 개구리 울음소리로 부른다 (프랑스 전래 곡, 모차르트 변주곡으로 유명 — 작곡가 사후 70년이 지난 공개 곡).
       개굴 녹음은 '미'(E4)로 보고 음 높이만 비례해서 바꾼다. 아기들과 엄마가 번갈아 부르고, 삼촌은 낮은 받침음 */
    const frogs = choir.slice(0, 4), uncle = choir[4];
    const croakNote = (n, d = .4) => { const r = Math.pow(2, (T.semi(n) - 4) / 12); AudioFX.animalNote('frog', r, .75, 0, Math.min(d, .5)) || T.tone(T.hz(n), Math.min(d, .5), { type: 'triangle', vol: .22 }); };
    const bass = () => { AudioFX.animalNote('frog', .55, .6, 0, .6) || T.tone(130, .5, { type: 'triangle', vol: .2 }); uncle.hop(14, 300); };
    const TWINKLE = T.parseSong('C4:1 C4:1 G4:1 G4:1 A4:1 A4:1 G4:2 F4:1 F4:1 E4:1 E4:1 D4:1 D4:1 C4:2');
    const BAR = [0, 7]; // 받침음이 들어가는 음 번호
    const voice = (n, d, i) => { croakNote(n, d); if (BAR.includes(i)) bass(); };
    T.finale();
    await say('밤이 되었어요. 나비넥타이를 맨 삼촌 개구리가 놀러 왔어요. 개구리 가족이 노래를 불러요.');
    await T.playMelody(TWINKLE, { beat: .5, voice, onNote: i => { frogs[i % 4].hop(22, 300); choirPan(i, uncle); } });
    await sleep(500);   // 음마다 개구리 누르기(followMelody)는 뺐다(2026-10-31 사용자: 너무 힘듦)
    /* 끝: 온 가족이 한 번 더 함께 — 자장가도 같이 시작 */
    lullaby();
    see([babies[1], mom, babies[2]], null, 1500);   // 세로: 가운데 식구들
    T.playMelody(TWINKLE, { beat: .5, voice, onNote: () => choir.forEach(f => f.hop(18, 300)) });
    await sleep(7200);
    await say('개굴개굴~ 노래가 잦아들고, 개구리 가족은 쿨쿨 잠이 들었답니다.');
    await lullabyWait();
    bgmOff(2); stopAmb();
    return '개구리는 개구리대로 멋져요!';
  }

  /* ================= 세로 화면 도우미 (이 동화 안에서만) =================
     세로 화면은 무대 양옆이 잘린다(보이는 폭 = T.viewWidth(), 폰에서 약 430).
     조작을 기다리기 전에 누를 대상(카메라 안의 그림)이 화면 밖이면 카메라를 옆으로 옮기고,
     그래도 다 안 들어가면 살짝 물러서서(줌아웃) 모두 보이게 한다.
     장면이 바뀌면 이 도우미가 옮긴 카메라는 제자리로 돌려놓는다.
     가로 화면(보이는 폭 1000)에서는 아무것도 하지 않는다. */
  function portraitGuard(api) {
    const T = Object.create(api);
    const portrait = () => api.viewWidth() < 990;
    let guardCam = null;
    const inCam = n => n && n.closest && n.closest('#cam');
    function worldBox(nodes) {
      const w = document.getElementById('stageWrap').getBoundingClientRect();
      const s = w.height / 560; let c = api.camera; // 세로(slice): 무대 높이 560이 화면 높이에 맞는다
      try { const m = new DOMMatrix(getComputedStyle(document.getElementById('cam')).transform); if (m.a > 0) c = { x: (500 - m.e) / m.a, y: (280 - m.f) / m.a, z: m.a }; } catch (e) { /* 무시 */ }   // 이동 중이면 지금 보이는 자리로 잰다
      const wx = px => c.x + ((px - w.left - w.width / 2) / s) / c.z, wy = py => c.y + ((py - w.top - w.height / 2) / s) / c.z;
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      nodes.forEach(n => {
        const r = n.getBoundingClientRect(); if (!r.width && !r.height) return;
        x0 = Math.min(x0, wx(r.left)); x1 = Math.max(x1, wx(r.right)); y0 = Math.min(y0, wy(r.top)); y1 = Math.max(y1, wy(r.bottom));
      });
      return x0 < x1 ? { x0, x1, y0, y1 } : null;
    }
    T.portrait = portrait;
    /* 화면 고정 UI(#stage에 바로 붙은 카드·배지)를 보이는 폭 안에 한 줄로 다시 놓는다.
       gs: translate(x,y)로 놓인 그룹들. 원래 왼쪽→오른쪽 순서를 지키고, 넘치면 함께 줄인다. 세로 화면에서만 */
    T.fitRow = (gs, { gap = 16, margin = 12 } = {}) => {
      if (!portrait()) return;
      const vw = api.viewWidth();
      const at = g => (g.getAttribute('transform') || '').match(/translate\(\s*([-\d.]+)[ ,]+([-\d.]+)/) || [0, 0, 0];
      const items = gs.map(g => { const m = at(g), b = g.getBBox(); return { g, x: +m[1], y: +m[2], b }; }).sort((p, q) => p.x - q.x);
      const total = items.reduce((s, it) => s + it.b.width, 0) + gap * (items.length - 1);
      const k = Math.min(1, (vw - 2 * margin) / total);
      let x = 500 - total * k / 2;
      items.forEach(it => {
        const cx = x + it.b.width * k / 2 - (it.b.x + it.b.width / 2) * k;
        // 자리·크기는 바깥 틀(wrap)이 맡는다 → 카드 자신의 톡 커지는(scale) 애니메이션은 카드 가운데 기준 그대로
        const wrap = it.g._fitWrap || T.el('g', {}, it.g.parentNode);
        if (!it.g._fitWrap) { it.g.parentNode.insertBefore(wrap, it.g); wrap.appendChild(it.g); it.g._fitWrap = wrap; const rm = it.g.remove.bind(it.g); it.g.remove = () => { rm(); wrap.remove(); }; }
        wrap.setAttribute('transform', `translate(${cx.toFixed(1)},${it.y}) scale(${k.toFixed(3)})`);
        it.g.setAttribute('transform', 'translate(0,0)');
        it.g._x = cx; x += (it.b.width + gap) * k;
      });
    };
    /* nodes가 모두 보이게 카메라를 옮긴다 (세로 화면에서만) */
    T.fitTo = async (nodes, { dur = 600, pad = 22, minZ = .5 } = {}) => {
      if (!portrait()) return;
      nodes = [].concat(nodes).filter(inCam); if (!nodes.length) return;
      const b = worldBox(nodes); if (!b) return;
      /* 2026-12-08: 물러서기(줌아웃) 없이 동화의 시점 이동(see)으로 옆으로만 옮긴다 */
      if (T.seeHook) { await T.seeHook([b.x0, b.x1]); return; }
      const vw = api.viewWidth(), c = api.camera, vert = c.z > 1.001; // z ≤ 1이면 세로는 늘 무대 전체가 보인다
      const hx = vw / 2 / c.z, hy = 280 / c.z;
      if (b.x0 - pad >= c.x - hx && b.x1 + pad <= c.x + hx && (!vert || (b.y0 - pad >= c.y - hy && b.y1 + pad <= c.y + hy))) return;
      const z = Math.max(minZ, Math.min(c.z, vw / 2 / ((b.x1 - b.x0) / 2 + pad), vert ? 280 / ((b.y1 - b.y0) / 2 + pad) : 9));
      const nx = vw / 2 / z, ny = 280 / z;
      const x = Math.min(Math.max(c.x, b.x1 + pad - nx), b.x0 - pad + nx);
      const y = Math.min(Math.max(c.y, b.y1 + pad - ny), b.y0 - pad + ny);
      await api.camTo(x, y, z, dur);
      guardCam = api.camera;
    };
    const targetsOf = { tap: a => a[0], mash: a => a[0], swipe: a => a[0], hold: a => a[0], choose: a => a[0].map(o => o.el), free: a => a[0].map(t => t.el) };
    Object.keys(targetsOf).forEach(k => { T[k] = async (...a) => { await T.fitTo(targetsOf[k](a)); [].concat(targetsOf[k](a)).forEach(e => fatten(e)); return api[k](...a); }; });
    T.sceneCard = (label, change, focus) => api.sceneCard(label, () => {
      if (guardCam) { const c = api.camera; if (c.x === guardCam.x && c.y === guardCam.y && c.z === guardCam.z) api.camSnap(500, 280, 1); guardCam = null; }
      change && change();
    }, focus);
    return T;
  }

  /* 누르는 자리 넓히기 (2026-10-22): 화면에서 짧은 변이 84px 보다 작은 대상(g)에 투명 사각을 덧대 84px 이상으로 만든다.
     대상 가운데는 그대로(손가락 힌트 자리 불변). 조작을 열 때마다 지금 화면 배율로 다시 잰다. 클립된 그림 조각은 건드리지 않는다 */
  function fatten(el, min = 84) {
    try {
      if (!el || !(el instanceof SVGGElement) || el.__noFat) return;
      if (el.__fat) { el.__fat.remove(); el.__fat = null; }
      const r = el.getBoundingClientRect(); if (!r.width || !r.height || el.getAttribute('clip-path')) return;
      if (r.width >= min && r.height >= min) return;
      const m = el.getScreenCTM(), bb = el.getBBox(); if (!m || !bb.width || !bb.height) return;
      const sx = Math.hypot(m.a, m.b) || 1, sy = Math.hypot(m.c, m.d) || 1;
      const w = Math.max(bb.width, min / sx), h = Math.max(bb.height, min / sy);
      const rc = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      rc.setAttribute('x', bb.x + bb.width / 2 - w / 2); rc.setAttribute('y', bb.y + bb.height / 2 - h / 2);
      rc.setAttribute('width', w); rc.setAttribute('height', h); rc.setAttribute('fill', '#000'); rc.setAttribute('fill-opacity', 0);
      el.insertBefore(rc, el.firstChild); el.__fat = rc;
    } catch (e) { /* 넓히기 실패는 무시 */ }
  }

  Tale.mount({ title: '황소와 개구리', subtitle: '누가 더 클까?', read: true, run: T => run(portraitGuard(Tale.api)) });
})();
