/* 커다란 순무 — 임시 도형(그레이박스) 버전. 기획: TALES_PLAN_2.md §4
   할아버지 혼자서는 안 뽑히는 순무. 할머니 → 손녀 → 강아지 → 고양이 → 생쥐까지 차례로 불러 다 함께 "영차!"
   학습: 순서 기억(6단계) · 크기 서열 · 많을수록 힘이 세다 · 작은 힘도 필요하다.
   웃음 컷: 엉덩방아 · 개와 고양이 째려보기 · "너무 작아" · 쑥! 벌렁 도미노 */
(() => {
  const C = { pine: '#3F6B4F', leaf: '#6E9A5B', cream: '#F6ECD8', gold: '#D9A94E', bark: '#6B4A32', bean: '#A93B32',
    indigo: '#1F2A56', persimmon: '#E8703A', amber: '#F2B366', snow: '#F4F6FA', ink: '#2E241C', pink: '#E8A0A0',
    skin: '#EDC9A0', soil: '#8A6440', soilDark: '#6E4E32', spring: '#DCE8C8', summer: '#F2DFA8' };

  /* ================= 페이퍼아트 그림 (assets/v3w/tn_*.webp) =================
     null이거나 파일을 못 불러오면 그 자리는 아래 임시 도형(그레이박스)으로 그린다. 새 그림이 나오면 여기 한 줄만 바꾸면 된다.
     배경은 장면마다 한 장을 무대에 꽉 채워 깐다. 순무 앞 흙(soilFront)은 같은 배경 그림을 아래쪽만 오려 앞에 한 번 더 깐다 → 이음매가 없다. */
  const AS = '../../assets/';
  const BG = {
    /* 화려한 다층 재기획(VISUAL_PLAN.md, 2026-10-23): v2 7장. 흙선·문·헛간 지붕선·쥐구멍은 옛 그림과 겹쳐 같은 자리라 좌표 그대로.
       울타리 v2 는 가운데 빈 벽판을 울타리로 이었다(덤불이 그 앞을 가린다) */
    garden: 'v3w/tn_bg_garden_v2.webp', lowangle: 'v3w/tn_bg_lowangle_v2.webp', door: 'v3w/tn_bg_door_v2.webp', fence: 'v3w/tn_bg_fence_v2.webp',
    barn: 'v3w/tn_bg_barn_v3.webp', mouse: 'v3w/tn_bg_mouse_v2.webp', feast: 'v3w/tn_bg_feast_v2.webp',
  };
  /* 라이트박스(해 질 녘 텃밭 = 여섯이 다 함께 마지막 당기기, 잔치 밤 = 다 함께 먹는 끝): 같은 자리의 그림을 위에 겹쳐 1.2초 크로스페이드 */
  const LB = { garden: 'v3w/tn_lb_garden_dusk.webp', feast: 'v3w/tn_lb_feast_night.webp' };
  /* 층 소품 tn_layer_*: [이름, 가운데 x, 발끝 y(top 이면 위 끝), 높이, 폭/높이, top, 뒤집기, mid]. mid = 배경 바로 위(배우 뒤), 아니면 근경(배우 앞, 누름 없음).
     세로 화면 가운데(285~715) 밖. 깃발줄은 그림에 이미 가운데 줄이 있어 양 위 모서리에 */
  const LAYERS = {
    garden: [['sunflowers', 950, 470, 260, 1.005, false, false, true], ['grass_front', 30, 590, 90, 1.4033]],
    lowangle: [['bean_vine_top', 60, -24, 240, .5683, true]],
    door: [['grass_front', 980, 590, 90, 1.4033, false, true]],
    fence: [['fence_flowers', 120, 430, 150, 1.1683, false, false, true]],
    barn: [['pumpkins', 40, 590, 110, 1.2417], ['bunting', 160, -24, 80, 3.629, true], ['bunting', 840, -24, 80, 3.629, true, true]],
    mouse: [['grass_front', 30, 590, 90, 1.4033]],
    feast: [['bunting', 160, -24, 80, 3.629, true], ['bunting', 840, -24, 80, 3.629, true, true], ['pumpkins', 980, 590, 110, 1.2417, false, true]],
  };
  /* 배우·소품·컷 (인물·동물은 모두 왼쪽을 본다)
     - 인물 6명 × (stand·pull·fall·cheer) 24장(2026-10, tn2_*): pull은 두 팔(앞발)을 앞으로 뻗은 빈손 — 앞사람 허리에 닿게 LINE_X를 맞췄다. fall=엉덩방아·벌렁, cheer=뽑고 기뻐함. 배지는 stand 그림. 강아지는 크림색에 파란 멜빵
     - dog_jump: 새 그림(jump5)이 오른쪽을 봐서 좌우로 뒤집어 저장 · watering_can: 물방울(코드가 그림)을 지우고 주둥이가 순무 쪽(오른쪽)으로 뒤집음
     - sprout: 밑에 깔린 받침 덩어리를 잘라 내고 잎 + 흰 머리만
     - cow · pig: 고르기 배지의 틀린 답. 토끼와 거북이 관객 그림(rab_aud_*)을 같이 쓴다
     - cut_pop: 다시 뽑은 쑥! 컷(tn_cut_pop2 — 얼굴 없는 순무 하나가 쑥, 여섯이 벌렁). 영~·차~ 두 컷은 코드 컷(순무는 그림)
     - bush(덤불, 마젠타 키잉) · table(잔치 상) · soup_bowl(국 그릇): 코드 도형을 대신하는 그림. 씨앗 그림(tn_seed)은 연두 덩어리로 나와 안 씀 */
  const ART = {
    turnip: 'v3w/tn_turnip.webp', sprout: 'v3w/tn_sprout.webp', pot: 'v3w/tn_pot.webp', watering_can: 'v3w/tn_watering_can.webp',
    seed: 'v3w/tn_seed3.webp', bush: 'v3w/tn_bush.webp', table: 'v3w/tn_table.webp', soup_bowl: 'v3w/tn_soup_bowl.webp',
    grandpa_stand: 'v3w/tn2_grandpa_stand.webp', grandpa_pull: 'v3w/tn2_grandpa_pull.webp', grandpa_fall: 'v3w/tn2_grandpa_fall.webp', grandpa_cheer: 'v3w/tn2_grandpa_cheer.webp',
    grandma_stand: 'v3w/tn2_grandma_stand.webp', grandma_pull: 'v3w/tn2_grandma_pull.webp', grandma_fall: 'v3w/tn2_grandma_fall.webp', grandma_cheer: 'v3w/tn2_grandma_cheer.webp',
    girl_stand: 'v3w/tn2_girl_stand.webp', girl_pull: 'v3w/tn2_girl_pull.webp', girl_fall: 'v3w/tn2_girl_fall.webp', girl_cheer: 'v3w/tn2_girl_cheer.webp',
    dog_stand: 'v3w/tn2_dog_stand.webp', dog_pull: 'v3w/tn2_dog_pull.webp', dog_fall: 'v3w/tn2_dog_fall.webp', dog_cheer: 'v3w/tn2_dog_cheer.webp',
    cat_stand: 'v3w/tn2_cat_stand.webp', cat_pull: 'v3w/tn2_cat_pull.webp', cat_fall: 'v3w/tn2_cat_fall.webp', cat_cheer: 'v3w/tn2_cat_cheer.webp', cat_jump: 'v3w/tn2_cat_jump.webp',
    mouse_stand: 'v3w/tn2_mouse_stand.webp', mouse_pull: 'v3w/tn2_mouse_pull.webp', mouse_fall: 'v3w/tn2_mouse_fall.webp', mouse_cheer: 'v3w/tn2_mouse_cheer.webp',
    dog_jump: 'v3w/tn_dog_jump5.webp', cat_sit: 'v3w/tn_cat_sit.webp', girl_badge: 'v3w/tn2_girl_stand.webp', dog_badge: 'v3w/tn2_dog_stand.webp', cow: 'v3w/rab_aud_cow.webp', pig: 'v3w/rab_aud_pig.webp',
    cut_glare: 'v3w/tn_cut_glare5.webp', cut_pop: 'v3w/tn_cut_pop2nf.webp',
    /* 2026-10-29 코드 도형 → 그림: 씨앗 구멍·물방울·어질 별·배지 원판 */
    seed_hole: 'v3w/tn_seed_hole.webp', drop: 'v3w/cm_drop.webp', dizzy: 'v3w/cm_dizzy_stars.webp', badge_plate: 'v3w/cm_badge_plate.webp',
  };
  const artOK = {}, bgOK = {};
  const artUrl = k => (ART[k] && artOK[k] !== false ? AS + ART[k] : null);
  const bgUrl = k => (BG[k] && bgOK[k] !== false ? AS + BG[k] : null);
  function origin(n, x, y) { n.style.transformBox = 'view-box'; n.style.transformOrigin = `${x}px ${y}px`; return n; }
  /* 그림 한 장: (x,y)가 왼쪽 위인 w×h 상자 */
  function pic(T, g, key, x, y, w, h, { shadow = true } = {}) {
    const u = artUrl(key); if (!u) return null;
    const wrap = T.el('g', shadow ? { filter: 'url(#pp)' } : {}, g);
    T.el('image', { href: u, x, y, width: w, height: h, preserveAspectRatio: 'none' }, wrap);
    return wrap;
  }
  /* 인물 자세 그림: [키(배율 1, 무대 단위), 발끝 가운데 x(폭 비율), 폭/높이]. 발끝 가운데가 (0,0).
     한 인물의 자세끼리는 같은 원본 배율(머리 크기)로 맞춰서 자세가 바뀌어도 튀지 않는다.
     (할아버지 당기기만 머리가 조금 커서 .95배, 고양이 앉기는 머리가 커서 머리 크기에 맞춤) */
  const SPR = {
    grandpa_stand: [184.0, 0.476, 0.4724],
    grandpa_pull: [181.4, 0.546, 0.8620],
    grandpa_fall: [148.2, 0.530, 1.2098],
    grandpa_cheer: [183.1, 0.602, 0.7730],
    grandma_stand: [168.0, 0.443, 0.4589],
    grandma_pull: [162.0, 0.506, 0.7560],
    grandma_fall: [132.2, 0.460, 1.2196],
    grandma_cheer: [167.6, 0.434, 0.6792],
    girl_stand: [120.0, 0.306, 0.5398],
    girl_pull: [113.9, 0.411, 0.8253],
    girl_fall: [88.8, 0.401, 1.3027],
    girl_cheer: [118.0, 0.382, 0.7133],
    dog_stand: [86.0, 0.519, 0.9443],
    dog_pull: [79.8, 0.757, 1.0890],
    dog_fall: [83.1, 0.523, 0.9489],
    dog_cheer: [88.4, 0.227, 0.8734],
    cat_stand: [82.0, 0.538, 0.9964],
    cat_pull: [78.1, 0.554, 1.0862],
    cat_fall: [82.3, 0.536, 1.0391],
    cat_cheer: [83.0, 0.614, 0.9885],
    cat_jump: [80.1, 0.62, 1.0239], // 2026-11-24 지붕에서 뛰어내리기: 높이 = 서기 82.0 × 0.977(같은 부위로 잰 값), 기준 x = 몸통 가운데, 그림 아래끝 = 앞발(내려앉을 때 앞발이 풀밭에 닿는다). 서기와 같이 왼쪽을 봐서 뒤집지 않는다
    mouse_stand: [44.0, 0.334, 0.8159],
    mouse_pull: [42.4, 0.368, 0.9440],
    mouse_fall: [40.1, 0.532, 1.0553],
    mouse_cheer: [45.4, 0.679, 0.8483],
    dog_jump: [96, .5, 1.2046], cat_sit: [78, .5, .9567],
  };
  const FLIP = {};
  const LOOKS = { grandpa: ['stand', 'pull', 'fall', 'cheer'], grandma: ['stand', 'pull', 'fall', 'cheer'], girl: ['stand', 'pull', 'fall', 'cheer'], dog: ['stand', 'pull', 'fall', 'cheer', 'jump'], cat: ['stand', 'pull', 'fall', 'cheer', 'sit', 'jump'], mouse: ['stand', 'pull', 'fall', 'cheer'] };
  /* 배경 그림: 무대 1000×560을 덮고 가장자리를 조금 더 덮는다 (그림 비율 1760:992) */
  const BG_EDGE = { garden: ['#93c4e1', '#754937'], lowangle: ['#76be5a', '#5d3e2d'], door: ['#6cb0e4', '#7d8a42'], fence: ['#7ebce3', '#90a444'],
    barn: ['#69b5e0', '#53793c'], mouse: ['#fad070', '#d19462'], feast: ['#fb8450', '#d1832c'] };
  const BGBOX = { x: -40, y: -24, w: 1080, h: 1080 * 992 / 1760 };
  function bgImage(T, key) {
    const u = bgUrl(key); if (!u) return null;
    const { x, y, w, h } = BGBOX, [top, bot] = BG_EDGE[key];
    T.el('rect', { x: -1400, y: -1400, width: 3800, height: 1400 + y + h / 2, fill: top }, T.bg);
    T.el('rect', { x: -1400, y: y + h / 2, width: 3800, height: 2000, fill: bot }, T.bg);
    const im = T.el('image', { href: u, x, y, width: w, height: h, preserveAspectRatio: 'none' }, T.bg);
    const fg = fgLayer(T); fg.innerHTML = '';
    (LAYERS[key] || []).forEach(([n, lx, ly, lh, asp, top, flip, mid]) => {
      const lw = lh * asp, g = T.el('g', { class: mid ? 'tn-mid' : 'tn-front', 'pointer-events': 'none', transform: `translate(${lx} ${ly})${flip ? ' scale(-1 1)' : ''}` }, mid ? T.bg : fg);
      T.el('image', { href: AS + `v3w/tn_layer_${n}.webp`, x: -lw / 2, y: top ? 0 : -lh, width: lw, height: lh, filter: 'url(#pp)' }, g);
    });
    return im;
  }
  /* 근경 층: 배우(world) 앞·효과(fx) 뒤, 누름 없음. 장면 그림을 깔 때마다 비운다 */
  function fgLayer(T) {
    let g = document.getElementById('tnFg');
    if (!g || !g.isConnected) { g = T.el('g', { id: 'tnFg', 'pointer-events': 'none' }); T.fx.parentNode.insertBefore(g, T.fx); }
    return g;
  }
  /* 장면 그림(배경·오려 붙인 앞 흙)을 라이트박스로 크로스페이드. 배우 뒤 층 소품(mid)은 함께 걷는다 */
  function lbFade(T, key, ms = 1200) {
    const u = bgUrl(key); if (!u || !LB[key]) return;
    document.querySelectorAll('#cam image').forEach(im => {
      if (im.getAttribute('href') !== u) return;
      const n = im.cloneNode(); n.setAttribute('href', AS + LB[key]); im.after(n);
      if (ms) n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms, easing: 'ease-in-out' });
    });
    T.bg.querySelectorAll('.tn-mid').forEach(g => { if (ms) g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, fill: 'forwards' }); else g.setAttribute('opacity', 0); });
  }
  /* 같은 배경 그림을 y0 아래만 오려 world 맨 위에 깐다 (순무·생쥐가 흙 속에 묻혀 보이게). 아래로 넘친 곳은 바닥 색으로 */
  let clipN = 0;
  function bgFront(T, key, y0, { x0 = -1400, x1 = 2400 } = {}) {
    const u = bgUrl(key); if (!u) return null;
    const id = 'tnclip' + (++clipN), g = T.el('g', {}, T.world);
    const cp = T.el('clipPath', { id, clipPathUnits: 'userSpaceOnUse' }, g);
    T.el('rect', { x: x0, y: y0, width: x1 - x0, height: 2000 }, cp);
    const inner = T.el('g', { 'clip-path': `url(#${id})` }, g);
    T.el('rect', { x: -1400, y: BGBOX.y + BGBOX.h - 2, width: 3800, height: 2000, fill: BG_EDGE[key][1] }, inner);
    T.el('image', { href: u, x: BGBOX.x, y: BGBOX.y, width: BGBOX.w, height: BGBOX.h, preserveAspectRatio: 'none' }, inner);
    g.style.pointerEvents = 'none';   // 앞에 덮는 흙 그림은 누르는 대상(쥐구멍의 생쥐 등)을 가로채지 않는다
    return g;
  }

  /* ================= 인물 (모두 왼쪽을 본다. 발끝 = 0,0) ================= */
  const DRAW = {
    grandpa(T, g) {
      const { paper, el } = T;
      paper(g, [
        ['rect', { x: -18, y: -62, width: 14, height: 62, rx: 5, fill: C.bark }], ['rect', { x: 4, y: -62, width: 14, height: 62, rx: 5, fill: C.bark }],
        ['rect', { x: -22, y: -10, width: 20, height: 10, rx: 4, fill: C.ink }], ['rect', { x: 0, y: -10, width: 20, height: 10, rx: 4, fill: C.ink }],
        ['rect', { x: -30, y: -134, width: 60, height: 80, rx: 20, fill: C.pine }],
        ['rect', { x: -30, y: -72, width: 60, height: 8, fill: C.gold }],
        ['circle', { cx: 0, cy: -156, r: 26, fill: C.skin }],
        ['ellipse', { cx: -6, cy: -138, rx: 20, ry: 16, fill: C.snow }],
        ['path', { d: 'M-28 -164 Q0 -196 28 -164 Z', fill: C.bark }], ['rect', { x: -34, y: -168, width: 64, height: 7, rx: 3, fill: C.bark }],
      ]);
      el('circle', { cx: -13, cy: -156, r: 3.5, fill: C.ink }, g);
      el('circle', { cx: -26, cy: -150, r: 6, fill: '#D99A7A' }, g);
      el('path', { d: 'M-6 -118 L-56 -104', stroke: C.pine, 'stroke-width': 17, 'stroke-linecap': 'round' }, g);
      el('circle', { cx: -60, cy: -103, r: 9, fill: C.skin }, g);
    },
    grandma(T, g) {
      const { paper, el } = T;
      paper(g, [
        ['rect', { x: -14, y: -24, width: 10, height: 24, fill: C.bark }], ['rect', { x: 4, y: -24, width: 10, height: 24, fill: C.bark }],
        ['path', { d: 'M-24 -96 L24 -96 L38 -18 L-38 -18 Z', fill: C.persimmon }],
        ['path', { d: 'M-18 -80 L10 -80 L14 -26 L-22 -26 Z', fill: C.cream }],
        ['rect', { x: -24, y: -124, width: 48, height: 36, rx: 14, fill: C.snow }],
        ['circle', { cx: 0, cy: -142, r: 23, fill: C.skin }],
        ['path', { d: 'M-26 -140 A26 26 0 0 1 26 -140 L34 -118 L20 -128 L-24 -134 Z', fill: C.bean }],
      ]);
      el('circle', { cx: -11, cy: -142, r: 3.5, fill: C.ink }, g);
      el('path', { d: 'M-16 -130 Q-10 -125 -4 -130', stroke: C.ink, 'stroke-width': 2.5, fill: 'none', 'stroke-linecap': 'round' }, g);
      el('circle', { cx: -4, cy: -134, r: 4, fill: C.pink, opacity: .8 }, g);
      el('path', { d: 'M-4 -110 L-48 -98', stroke: C.snow, 'stroke-width': 14, 'stroke-linecap': 'round' }, g);
      el('circle', { cx: -52, cy: -97, r: 8, fill: C.skin }, g);
    },
    girl(T, g) {
      const { paper, el } = T;
      paper(g, [
        ['rect', { x: -12, y: -26, width: 9, height: 26, fill: C.skin }], ['rect', { x: 3, y: -26, width: 9, height: 26, fill: C.skin }],
        ['rect', { x: -14, y: -6, width: 12, height: 6, rx: 3, fill: C.bean }], ['rect', { x: 2, y: -6, width: 12, height: 6, rx: 3, fill: C.bean }],
        ['path', { d: 'M-12 -78 L12 -78 L28 -22 L-28 -22 Z', fill: C.bean }],
        ['circle', { cx: 18, cy: -96, r: 10, fill: '#5A3D29' }],
        ['circle', { cx: 0, cy: -96, r: 20, fill: C.skin }],
        ['path', { d: 'M-20 -98 A20 20 0 0 1 20 -98 L20 -90 Q4 -106 -16 -96 Z', fill: '#5A3D29' }],
      ]);
      el('circle', { cx: -9, cy: -96, r: 3.2, fill: C.ink }, g);
      el('circle', { cx: -4, cy: -88, r: 4, fill: C.pink, opacity: .8 }, g);
      el('path', { d: 'M-2 -70 L-36 -60', stroke: C.bean, 'stroke-width': 11, 'stroke-linecap': 'round' }, g);
      el('circle', { cx: -39, cy: -59, r: 6.5, fill: C.skin }, g);
    },
    dog(T, g) {
      const { paper, el } = T;
      paper(g, [
        ...[-30, -14, 16, 32].map(x => ['rect', { x: x - 5, y: -28, width: 11, height: 28, rx: 4, fill: '#9C6A3E' }]),
        ['path', { d: 'M40 -48 Q58 -64 56 -86', stroke: '#B07A4A', 'stroke-width': 9, fill: 'none', 'stroke-linecap': 'round' }],
        ['ellipse', { cx: 4, cy: -40, rx: 42, ry: 21, fill: '#B07A4A' }],
        ['circle', { cx: -36, cy: -62, r: 21, fill: '#B07A4A' }],
        ['ellipse', { cx: -54, cy: -56, rx: 14, ry: 10, fill: '#D9B48A' }],
        ['ellipse', { cx: -26, cy: -66, rx: 8, ry: 17, fill: C.bark, transform: 'rotate(18 -26 -66)' }],
      ]);
      el('circle', { cx: -66, cy: -59, r: 4.5, fill: C.ink }, g);
      el('circle', { cx: -42, cy: -70, r: 3.5, fill: C.ink }, g);
      el('rect', { x: -28, y: -50, width: 14, height: 6, rx: 3, fill: C.bean }, g);
    },
    cat(T, g) {
      const { paper, el } = T;
      paper(g, [
        ...[-20, -6, 16, 28].map(x => ['rect', { x: x - 4, y: -22, width: 9, height: 22, rx: 4, fill: '#C8913E' }]),
        ['path', { d: 'M30 -34 Q52 -40 46 -82', stroke: C.gold, 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round' }],
        ['ellipse', { cx: 6, cy: -32, rx: 32, ry: 17, fill: C.gold }],
        ['path', { d: 'M-40 -60 L-36 -80 L-24 -64 Z M-18 -64 L-10 -80 L-6 -58 Z', fill: C.gold }],
        ['circle', { cx: -24, cy: -50, r: 18, fill: C.gold }],
      ]);
      [-2, 10, 22].forEach(x => el('rect', { x, y: -46, width: 5, height: 14, rx: 2, fill: C.persimmon }, g));
      const eyes = el('g', {}, g);
      el('circle', { cx: -32, cy: -54, r: 3.2, fill: C.ink }, eyes); el('circle', { cx: -18, cy: -54, r: 3.2, fill: C.ink }, eyes);
      el('circle', { cx: -27, cy: -45, r: 2.5, fill: C.pink }, g);
      el('path', { d: 'M-34 -44 L-50 -46 M-34 -41 L-50 -38', stroke: C.ink, 'stroke-width': 1.5 }, g);
    },
    mouse(T, g) {
      const { paper, el } = T;
      paper(g, [
        ['path', { d: 'M20 -10 Q36 0 46 -16', stroke: C.pink, 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }],
        ['ellipse', { cx: 4, cy: -15, rx: 20, ry: 14, fill: '#9A938C' }],
        ['circle', { cx: -14, cy: -22, r: 11, fill: '#9A938C' }],
        ['circle', { cx: -8, cy: -35, r: 9, fill: '#9A938C' }],
      ]);
      el('circle', { cx: -8, cy: -35, r: 5, fill: C.pink }, g);
      el('circle', { cx: -26, cy: -21, r: 3, fill: C.pink }, g);
      el('circle', { cx: -17, cy: -25, r: 2.4, fill: C.ink }, g);
      [-2, 8].forEach(x => el('rect', { x, y: -4, width: 5, height: 4, rx: 2, fill: C.pink }, g));
    },
    cow(T, g) {
      T.paper(g, [
        ['rect', { x: -40, y: -46, width: 14, height: 46, fill: C.cream }], ['rect', { x: 26, y: -46, width: 14, height: 46, fill: C.cream }],
        ['rect', { x: -50, y: -100, width: 100, height: 64, rx: 26, fill: C.cream }],
        ['circle', { cx: 10, cy: -80, r: 16, fill: C.ink }],
        ['rect', { x: -78, y: -122, width: 42, height: 50, rx: 18, fill: C.cream }],
        ['ellipse', { cx: -58, cy: -80, rx: 18, ry: 12, fill: C.pink }],
        ['path', { d: 'M-74 -120 L-80 -134 M-42 -120 L-36 -134', stroke: C.gold, 'stroke-width': 6, 'stroke-linecap': 'round' }],
      ]);
      T.el('circle', { cx: -66, cy: -104, r: 3.5, fill: C.ink }, g);
    },
    pig(T, g) {
      T.paper(g, [
        ...[-30, -12, 12, 30].map(x => ['rect', { x: x - 5, y: -24, width: 11, height: 24, rx: 4, fill: '#E39A95' }]),
        ['ellipse', { cx: 0, cy: -44, rx: 44, ry: 28, fill: C.pink }],
        ['circle', { cx: -36, cy: -56, r: 22, fill: C.pink }],
        ['path', { d: 'M-44 -76 L-40 -90 L-30 -76 Z', fill: '#E39A95' }],
        ['ellipse', { cx: -56, cy: -52, rx: 9, ry: 11, fill: '#E39A95' }],
      ]);
      T.el('circle', { cx: -44, cy: -62, r: 3.2, fill: C.ink }, g);
    },
  };
  const CAST = [
    { key: 'grandpa', name: '할아버지', h: 184 },
    { key: 'grandma', name: '할머니', h: 168 },
    { key: 'girl', name: '손녀', h: 120 },
    { key: 'dog', name: '강아지', h: 86 },
    { key: 'cat', name: '고양이', h: 82 },
    { key: 'mouse', name: '생쥐', h: 44 },
  ];
  const LINE_X = [335, 427, 490, 575, 638, 683];
  const PULL_DEG = [22, 18, 15, 13, 11, 9];
  const GROUND = 480;
  const POSE = {
    stand: () => 'translate(0px,0px) rotate(0deg) scale(1,1)',
    pull: d => `translate(0px,0px) rotate(${d}deg) scale(1,1)`,
    sit: k => ['dog', 'cat', 'mouse'].includes(k) ? 'translate(0px,0px) rotate(8deg) scale(1.05,.8)' : 'translate(0px,6px) rotate(16deg) scale(1,.66)',
    flop: k => ({ dog: 'translate(0px,-70px) rotate(180deg) scale(1,1)', cat: 'translate(0px,-58px) rotate(180deg) scale(1,1)',
      mouse: 'translate(0px,-34px) rotate(180deg) scale(1,1)' })[k] || 'translate(0px,-30px) rotate(80deg) scale(1,1)',
  };

  /* ================= 순무 ================= */
  /* 순무 그림: 알뿌리 폭 190, 보라 윗선이 y=-36 (임시 도형과 같은 자리) → 흙 높이·뽑히는 높이 계산은 그대로 */
  const TURNIP_W = 190 / .566, TURNIP_H = TURNIP_W / .906; // 새 그림: 알뿌리 폭 .566, 알뿌리 윗선 높이 .5, 가로 가운데 .493
  function drawTurnip(T, g) {
    const { paper, el } = T;
    if (artUrl('turnip')) {
      const leaves = el('g', {}, g); origin(leaves, 0, 40); // 흔들기: 알뿌리 가운데쯤을 축으로 통째로
      pic(T, leaves, 'turnip', -.493 * TURNIP_W, -36 - .5 * TURNIP_H, TURNIP_W, TURNIP_H);
      el('rect', { x: -130, y: -250, width: 260, height: 290, fill: '#fff', opacity: 0 }, g);
      return leaves;
    }
    paper(g, [
      ['path', { d: 'M-8 140 Q0 190 6 210 Q10 180 8 140 Z', fill: C.cream }],
      ['ellipse', { cx: 0, cy: 60, rx: 110, ry: 95, fill: C.snow }],
      ['path', { d: 'M-104 34 Q-100 -34 0 -36 Q100 -34 104 34 Q60 10 0 12 Q-60 10 -104 34 Z', fill: C.bean }],
    ]);
    const leaves = el('g', {}, g);
    [[-42, 170, C.pine], [-20, 200, C.leaf], [0, 214, C.pine], [20, 196, C.leaf], [42, 172, C.pine]].forEach(([a, L, f]) =>
      paper(leaves, [['path', { d: `M0 -30 Q-44 ${-30 - L * .55} 0 ${-30 - L} Q44 ${-30 - L * .55} 0 -30 Z`, fill: f, transform: `rotate(${a} 0 -30)` }],
        ['path', { d: `M0 -30 L0 ${-30 - L * .8}`, stroke: '#2f5a3f', 'stroke-width': 3, transform: `rotate(${a} 0 -30)` }]]));
    el('rect', { x: -130, y: -250, width: 260, height: 290, fill: '#fff', opacity: 0 }, g); // 누르기 쉬운 넓은 자리
    leaves.style.transformBox = 'view-box'; leaves.style.transformOrigin = '0 -30px';
    return leaves;
  }

  /* ================= 배경 ================= */
  function sky(T, fill) { const r = T.el('rect', { x: -400, y: -400, width: 1800, height: 1400, fill }, T.bg); r.style.transition = 'fill 1.2s'; return r; }
  function cabin(T, p, x, y, s = 1) {
    const g = T.el('g', { transform: `translate(${x},${y}) scale(${s})` }, p);
    T.paper(g, [
      ['rect', { x: -80, y: -100, width: 160, height: 100, fill: C.bark }],
      ['path', { d: 'M-100 -96 L0 -170 L100 -96 Z', fill: C.bean }],
      ['rect', { x: -60, y: -76, width: 36, height: 30, fill: C.amber }], ['rect', { x: 14, y: -64, width: 34, height: 64, fill: '#4E3524' }],
    ]);
    for (let i = 1; i < 5; i++) T.el('rect', { x: -80, y: -100 + i * 20, width: 160, height: 3, fill: '#4E3524' }, g);
    return g;
  }
  function gardenBG(T, { season = 'summer', far = true } = {}) {
    const { paper, el } = T, b = T.bg;
    if (bgImage(T, 'garden')) { // 그림: 봄빛은 그림 위에 곱하기로 얹는 연두 한 겹(여름이 되며 걷힌다), 해님 반짝은 그림 속 해 위의 빛
      const skyR = el('rect', { x: -1400, y: -1400, width: 3800, height: 3400, fill: '#CFE6B8', opacity: season === 'spring' ? .6 : 0 }, b);
      skyR.style.mixBlendMode = 'multiply'; skyR.style.pointerEvents = 'none'; skyR.style.transition = 'opacity .45s';
      const sun = el('circle', { cx: 130, cy: 38, r: 40, fill: '#FFF1B8', opacity: 0 }, b);
      sun.style.transition = 'r .6s';
      return { skyR, sun, art: true };
    }
    const skyR = sky(T, season === 'spring' ? C.spring : C.summer);
    const sun = el('circle', { cx: 150, cy: 105, r: 44, fill: '#F6D98A' }, b);
    sun.style.transition = 'r .6s, fill .6s';
    paper(b, [['path', { d: 'M-300 400 Q150 290 460 370 Q760 300 1300 380 V700 H-300 Z', fill: '#8FAE82' }]]);
    if (far) cabin(T, b, 890, 420, .8);
    for (let i = 0; i < 9; i++) paper(b, [['rect', { x: 20 + i * 30, y: 360, width: 12, height: 80, rx: 5, fill: C.bark }]]);
    paper(b, [['rect', { x: 10, y: 380, width: 270, height: 10, fill: C.bark }]]);
    paper(b, [['rect', { x: -300, y: 430, width: 1600, height: 400, fill: C.soil }]]);
    for (let i = 0; i < 3; i++) el('rect', { x: -300, y: 448 + i * 22, width: 1600, height: 6, fill: C.soilDark, opacity: .5 }, b);
    return { skyR, sun };
  }
  function soilFront(T, y = GROUND) {
    const art = bgFront(T, 'garden', y - 2); if (art) return art;
    return T.paper(T.world, [['path', { d: `M-300 ${y - 2} Q205 ${y - 16} 700 ${y - 2} L1300 ${y - 2} V900 H-300 Z`, fill: C.soil }],
      ['rect', { x: -300, y: y + 30, width: 1600, height: 6, fill: C.soilDark, opacity: .5 }]]);
  }
  function lowAngleBG(T) {
    const { paper, el } = T;
    if (bgImage(T, 'lowangle')) return true;
    sky(T, '#CFE0E6');
    el('circle', { cx: 860, cy: 90, r: 40, fill: '#F6D98A' }, T.bg);
    [[200, 120], [620, 70]].forEach(([x, y]) => paper(T.bg, [['ellipse', { cx: x, cy: y, rx: 70, ry: 24, fill: C.snow }], ['ellipse', { cx: x + 40, cy: y - 12, rx: 40, ry: 22, fill: C.snow }]]));
    paper(T.bg, [['rect', { x: -300, y: 500, width: 1600, height: 300, fill: C.soil }]]);
  }
  /* 문 그림: 그림 속 문짝(무대 x 298~371, y 249~370, 손잡이가 왼쪽 → 경첩은 오른쪽)을 같은 그림에서 오려 따로 두고,
     뒤에 어두운 문간을 깐다. 열면 문짝이 오른쪽 경첩 쪽으로 접힌다 */
  const DOOR = { x0: 298, x1: 371, y0: 249, y1: 370 };
  function doorBG(T) {
    const { paper, el } = T, b = T.bg;
    if (bgImage(T, 'door')) {
      el('rect', { x: DOOR.x0, y: DOOR.y0, width: DOOR.x1 - DOOR.x0, height: DOOR.y1 - DOOR.y0, fill: '#2E1F16' }, b);
      const id = 'tnclip' + (++clipN), door = el('g', {}, b);
      const cp = el('clipPath', { id, clipPathUnits: 'userSpaceOnUse' }, b);
      el('rect', { x: DOOR.x0, y: DOOR.y0, width: DOOR.x1 - DOOR.x0, height: DOOR.y1 - DOOR.y0 }, cp);
      el('image', { href: bgUrl('door'), x: BGBOX.x, y: BGBOX.y, width: BGBOX.w, height: BGBOX.h, preserveAspectRatio: 'none', 'clip-path': `url(#${id})` }, door);
      door.style.transformBox = 'view-box'; door.style.transformOrigin = `${DOOR.x1}px 0px`; door.style.transition = 'transform .6s';
      return door;
    }
    sky(T, C.summer);
    paper(b, [['rect', { x: -300, y: 470, width: 1600, height: 300, fill: '#B9A25A' }]]);
    paper(b, [['rect', { x: 60, y: 120, width: 560, height: 360, fill: C.bark }], ['path', { d: 'M20 130 L340 -20 L660 130 Z', fill: C.bean }]]);
    for (let i = 1; i < 9; i++) paper(b, [['rect', { x: 50, y: 120 + i * 40, width: 580, height: 12, rx: 6, fill: '#5A3D29' }]]);
    paper(b, [['rect', { x: 110, y: 200, width: 90, height: 80, fill: C.amber }], ['rect', { x: 110, y: 236, width: 90, height: 6, fill: C.bark }]]);
    paper(b, [['rect', { x: 266, y: 270, width: 128, height: 210, fill: '#2E1F16' }]]);
    const door = paper(b, [['rect', { x: 266, y: 270, width: 128, height: 210, fill: '#4E3524' }], ['circle', { cx: 372, cy: 380, r: 7, fill: C.gold }]]);
    door.style.transformBox = 'view-box'; door.style.transformOrigin = '266px 0px'; door.style.transition = 'transform .6s';
    return door;
  }
  function fenceBG(T) {
    const { paper, el } = T, b = T.bg;
    if (bgImage(T, 'fence')) return true;
    sky(T, '#D6E6DA');
    paper(b, [['rect', { x: -300, y: 440, width: 1600, height: 400, fill: C.leaf }]]);
    for (let i = 0; i < 9; i++) paper(b, [['path', { d: `M${-20 + i * 130} 520 V190 L${40 + i * 130} 150 L${100 + i * 130} 190 V520 Z`, fill: i % 2 ? C.cream : '#EADBB8' }]]);
    paper(b, [['rect', { x: -300, y: 250, width: 1600, height: 26, fill: C.bark }], ['rect', { x: -300, y: 410, width: 1600, height: 26, fill: C.bark }]]);
  }
  function barnBG(T) {
    const { paper, el } = T, b = T.bg;
    if (bgImage(T, 'barn')) return true;
    sky(T, '#CFE0E6');
    el('circle', { cx: 150, cy: 90, r: 38, fill: '#F6D98A' }, b);
    paper(b, [['path', { d: 'M40 600 L130 300 L870 300 L960 600 Z', fill: C.bean }]]);
    for (let i = 0; i < 7; i++) el('rect', { x: 120 + i * 120, y: 300, width: 8, height: 300, fill: '#8E2F28' }, b);
    paper(b, [['path', { d: 'M80 310 L500 170 L920 310 L880 330 L500 205 L120 330 Z', fill: C.bark }]]);
    paper(b, [['path', { d: 'M360 600 V430 H640 V600 Z', fill: '#5A2A22' }], ['path', { d: 'M360 430 L640 600 M640 430 L360 600', stroke: C.cream, 'stroke-width': 10 }]]);
  }
  function mouseBG(T) {
    const { paper, el } = T, b = T.bg;
    if (bgImage(T, 'mouse')) return true; // 쥐구멍: 무대 (497,460) 둘레
    sky(T, C.summer);
    for (let i = 0; i < 16; i++) {
      const x = -40 + i * 70, h = 240 + (i % 3) * 70;
      paper(b, [['path', { d: `M${x} 470 Q${x + 12} ${470 - h / 2} ${x + 34} ${470 - h} Q${x + 28} ${470 - h / 2} ${x + 40} 470 Z`, fill: i % 2 ? C.leaf : C.pine }]]);
    }
    paper(b, [['rect', { x: -300, y: 440, width: 1600, height: 400, fill: C.soil }]]);
    paper(b, [['ellipse', { cx: 170, cy: 440, rx: 150, ry: 90, fill: C.soilDark }], ['ellipse', { cx: 150, cy: 420, rx: 110, ry: 60, fill: '#9C7550' }]]);
    paper(b, [['ellipse', { cx: 880, cy: 450, rx: 130, ry: 80, fill: C.soilDark }], ['ellipse', { cx: 900, cy: 430, rx: 90, ry: 50, fill: '#9C7550' }]]);
    paper(b, [['ellipse', { cx: 520, cy: 470, rx: 110, ry: 34, fill: '#2E1F16' }]]);
  }
  function feastBG(T) {
    const { paper, el } = T, b = T.bg;
    if (bgImage(T, 'feast')) return true;
    sky(T, '#F2B98A');
    el('circle', { cx: 250, cy: 300, r: 80, fill: C.persimmon, opacity: .8 }, b);
    paper(b, [['path', { d: 'M-300 390 Q200 320 500 360 Q800 320 1300 380 V700 H-300 Z', fill: '#7E8E5A' }]]);
    cabin(T, b, 880, 420, .9);
    paper(b, [['rect', { x: -300, y: 440, width: 1600, height: 400, fill: '#B9A25A' }]]);
  }

  /* 화면 고정 배지 (카메라 영향 없음) */
  const BADGE = { girl: ['girl_badge', .54], dog: ['dog_badge', .9444], cat: ['cat_sit', .9567], cow: ['cow', 207 / 271], pig: ['pig', 257 / 320] };
  function badge(T, x, y, r, key, s) {
    const g = T.el('g', { transform: `translate(${x},${y})` }, document.getElementById('stage'));
    pic(T, g, 'badge_plate', -r - 4, -r - 4, 2 * r + 8, 2 * r + 8); // 크림 원판 + 금테 그림
    const ak = BADGE[key];
    if (ak && artUrl(ak[0])) { // 그림 배지: 원 안 1.4r 상자에 맞춘다
      const [k, as] = ak, box = r * 1.4, w = as > 1 ? box : box * as, h = as > 1 ? box / as : box;
      pic(T, g, k, -w / 2, -h / 2 + 4, w, h);
      return g;
    }
    const inner = T.el('g', { transform: `translate(${key === 'dog' || key === 'cat' || key === 'pig' ? 6 : 12},${r * .62}) scale(${s})` }, g);
    DRAW[key](T, inner);
    return g;
  }
  function stars(T, x, y) {
    const g = T.el('g', {}, T.fx);
    pic(T, g, 'dizzy', -38, -20, 76, 39.7); // 어질 별 셋 그림(600×313)
    g.animate([{ transform: `translate(${x}px,${y}px) rotate(0deg)` }, { transform: `translate(${x}px,${y}px) rotate(360deg)` }], { duration: 1100, iterations: Infinity });
    return g;
  }

  /* ================= 소리 ================= */
  const bark = (T, v) => AudioFX.animal('dog', v) || (T.tone([520, 380], .12, { type: 'square', vol: .12 }), T.tone([540, 400], .12, { type: 'square', vol: .12, when: .2 }));
  const meow = (T, v) => AudioFX.animal('cat', v) || T.tone([700, 900], .5, { type: 'sine', vol: .14 });
  const moo = T => AudioFX.animal('cow') || T.tone([150, 105], .9, { type: 'sawtooth', vol: .12 });
  const oink = T => AudioFX.animal('pig') || T.tone([260, 200], .25, { type: 'square', vol: .1 });
  const squeak = T => { if (AudioFX.sfx('mouse_squeak_1', .7)) return; T.tone([1800, 2400], .08, { type: 'sine', vol: .12 }); T.tone([1900, 2500], .08, { type: 'sine', vol: .12, when: .14 }); };
  const giggle = T => AudioFX.sfx('giggle_xylo', .5) || [0, .12, .24, .36].forEach((w, i) => T.tone([620 - i * 40, 520 - i * 40], .1, { type: 'triangle', vol: .12, when: w }));
  /* "영차" 합창: 당기는 인원수만큼 목소리가 겹친다 */
  const chorus = (T, n) => { for (let i = 0; i < n; i++) T.tone([200 + i * 55, 160 + i * 45], .32, { type: 'triangle', vol: .07, when: i * .025 }); AudioFX.sfx('step_grass', .25); if ((chorus.k = (chorus.k || 0) + 1) % 2) AudioFX.sfx('el_pull_strain', .32 + Math.min(n, 6) * .04); }; // 영차 두 번에 한 번 끄응 늘어나는 소리(2026-11-21)
  const thud = T => AudioFX.sfx('thud') || T.tone([120, 60], .25, { type: 'sine', vol: .25 });

  /* ================= 이야기 ================= */
  /* 누르는 자리 넓히기(2026-10-22): 화면에서 짧은 변이 min px 보다 작으면 투명 사각을 대상 안에 깔아 min px 로 키운다. 눌리는 곳 크기만 바뀌고 그림은 그대로 */
  function padHit(T, el, min = 88) {
    try {
      if (el.__pad) { el.__pad.remove(); el.__pad = null; }
      const m = el.getScreenCTM(); if (!m) return;
      const sc = Math.hypot(m.a, m.b) || 1, bb = el.getBBox();
      const w = Math.max(bb.width, min / sc), h = Math.max(bb.height, min / sc);
      if (w === bb.width && h === bb.height) return;
      el.__pad = T.el('rect', { x: bb.x + bb.width / 2 - w / 2, y: bb.y + bb.height / 2 - h / 2, width: w, height: h, fill: '#000', 'fill-opacity': 0 }, el);
    } catch (e) { /* 크기를 못 재면 그대로 둔다 */ }
  }
  /* 세로 화면 고르기 카드(2026-12-08): 엔진 카드 줄(#choiceTray)은 카드를 한 줄에 똑같이 나눠서, 잔치의 차례 맞히기(6장·5장)는 폭이 55~68px 로
     누르는 영역 최소 80px(CLAUDE.md §2) 아래였다. 엔진은 그대로 두고 이 동화에서만: 한 줄 폭이 80px 아래면 ① 간격만 줄여 보고(4장, 폭 375) ② 그래도 모자라면
     3장씩 두 줄로 감는다(index.html 의 .tn-tight·.tn-two). 두 줄일 때 카드 높이는 대사 상자 자리(두 줄 88px)를 비우고 남는 높이를 나눠 정하고(80~132px),
     모자라면 카드 줄을 화면 아래 6px 까지 내린다. 그래도 대사 상자와 겹치면(키 낮은 폰) 대사 상자를 겹친 만큼 위로 올린다. 한 줄일 때·가로·아이패드는 엔진 그대로 */
  function trayFit() {
    const tray = document.getElementById('choiceTray'), bub = document.getElementById('bubble'), stage = document.getElementById('stageWrap');
    if (!tray || !bub || !stage || tray.dataset.tnFit) return;
    tray.dataset.tnFit = '1';
    const MIN = 80, SP = 8, ROWGAP = 8, BUB2 = 88, LOW = 'calc(env(safe-area-inset-bottom, 0px) + 6px)';
    const fit = () => {
      const bs = [...tray.querySelectorAll('.ct-b')];
      tray.classList.remove('tn-two', 'tn-tight'); tray.style.bottom = ''; bub.style.marginTop = '';
      bs.forEach(b => { b.style.height = ''; b.style.minHeight = ''; });
      if (tray.hidden || !bs.length || !matchMedia('(orientation: portrait)').matches) return;
      if (bs[0].offsetWidth >= MIN) return;
      tray.classList.add('tn-tight');
      if (bs[0].offsetWidth >= MIN) return;
      tray.classList.remove('tn-tight'); tray.classList.add('tn-two');
      const h0 = bs[0].offsetHeight, stageB = stage.getBoundingClientRect().bottom, bubTop0 = stageB + innerHeight * .025;
      const room = () => (tray.getBoundingClientRect().bottom - (bubTop0 + BUB2 + SP) - ROWGAP) / 2;
      let h = room();
      if (h < MIN) { tray.style.bottom = LOW; h = room(); }
      h = Math.round(Math.max(MIN, Math.min(h0, h)));
      bs.forEach(b => { b.style.height = h + 'px'; b.style.minHeight = '0'; });
      if (!bub.hidden && bub.offsetParent) {   // 말풍선은 뜰 때 크기 애니메이션이 있어 offset 으로 잰다
        const bubB = bub.offsetParent.getBoundingClientRect().top + bub.offsetTop + bub.offsetHeight;
        const over = Math.ceil(bubB + SP - tray.getBoundingClientRect().top);
        if (over > 0) bub.style.marginTop = -over + 'px';
      }
    };
    new MutationObserver(fit).observe(tray, { childList: true, attributes: true, attributeFilter: ['hidden'] });
    new MutationObserver(fit).observe(bub, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'class'] });
    addEventListener('resize', fit);
  }

  async function run(T) {
    if (!T.reading()) trayFit();
    /* 시작 음악 (2026-10-28): 첫 장면 시작에 12초 깔고, 첫 장면 전환에서 끈다. 읽어 주기는 음량 .25 */
    const intro = (() => {
      let h = null, on = true;
      const stop = () => { on = false; try { h && h.stop(.8); h = null; } catch (e) { /* 무시 */ } };
      const go = (delay = 0) => {
        const f = () => { try { if (!on) return; const o = { vol: T.reading() ? .25 : .3, loop: false, fadeIn: .5, dur: 12 }; h = AudioFX.ambient('intro_cozy2', o); if (!h) setTimeout(() => { try { if (on) h = AudioFX.ambient('intro_cozy2', o); } catch (e) { /* 무시 */ } }, 900); } catch (e) { /* 무시 */ } };
        if (delay) setTimeout(f, delay); else f();
      };
      try { const sc0 = T.sceneCard; if (sc0) T.sceneCard = function (...a) { stop(); return sc0.apply(this, a); }; } catch (e) { /* 무시 */ }
      return { go, stop };
    })();
    if (T.fx) T.fx.style.pointerEvents = 'none';   // 효과 글자(pop)가 누르는 대상을 덮지 않게
    const { el, sleep, say, actor, camTo, camWide, camSnap, josa } = T;
    const ask = (text, start) => T.ask(text, start);   // 안내 + 조작. 옛 순무 전용 겹침 막기는 audio.js 취소 수정(2026-10-29)으로 필요 없어져 뺐다
    /* ---------- 효과음 (2026-10-28 SFX 배선): 놀이=만화 효과음, 읽어 주기=조용한 장소 소리만 ---------- */
    try { AudioFX.preloadSfx(['intro_cozy2', 'finale_happy', 'birds_chirp_1', 'pot_boil', 'whistle_down', 'comic_brass', 'drumroll_crash']); } catch (e) { /* 소리 없이도 진행 */ }
    const isRead = () => { try { return !!T.reading(); } catch (e) { return false; } };
    let ambTok = 0; // 장면이 바뀌면 이전 재시도는 버린다
    const amb = (n, vol = .28, dur = 4) => { try { AudioFX.stopAmbient(.4); if (isRead()) { vol = vol * .8; dur = Math.min(dur, 5); } const tok = ++ambTok; if (!AudioFX.ambient(n, { vol, dur })) setTimeout(() => { if (tok === ambTok) { try { AudioFX.ambient(n, { vol, dur }); } catch (e) { /* 무시 */ } } }, 900); } catch (e) { /* 무시 */ } };
    const sfx = (n, v = .9) => { try { if (isRead()) v *= .8; if (AudioFX.sfx(n, v) === false) console.warn('[sfx] 아직 못 불러옴:', n); } catch (e) { /* 무시 */ } };
    const stopAmb = () => { ambTok++; try { AudioFX.stopAmbient(.5); } catch (e) { /* 무시 */ } };
    /* 맨 끝 축하 음악(2026-10-31 사용자 지시): 팥죽과 같은 finale_happy(9.5초, sounds/CREDITS.md). 내레이션 동안은 엔진이 자동으로 낮춘다(ambient 덕킹). 끝 화면 전에 곡 끝까지 기다린다 */
    let finaleEnd = 0;
    const finaleMusic = () => { try { const o = { vol: isRead() ? .3 : .5, loop: false, fadeIn: .2, dur: 9.5 }; finaleEnd = Date.now() + 9500; if (!AudioFX.ambient('finale_happy', o)) setTimeout(() => { try { AudioFX.ambient('finale_happy', o); } catch (e) { /* 무시 */ } }, 900); } catch (e) { /* 무시 */ } };
    const finaleWait = () => (finaleEnd ? T.sleep(Math.max(0, Math.min(6000, finaleEnd - Date.now() - 600))) : Promise.resolve());

    /* 그림 미리 불러오기: 배우·순무·첫 배경을 기다리고(최대 4초) 나머지는 뒤에서. 못 불러온 그림은 그레이박스로 */
    const loads = {};
    Object.keys(BG).filter(k => BG[k]).forEach(k => { loads['bg_' + k] = T.preload(AS + BG[k]).then(ok => { bgOK[k] = ok; }); });
    Object.keys(ART).filter(k => ART[k]).forEach(k => { loads[k] = T.preload(AS + ART[k]).then(ok => { artOK[k] = ok; }); });
    await Promise.race([Promise.all([loads.bg_garden, loads.turnip, loads.sprout, ...Object.keys(SPR).map(k => loads[k])].filter(Boolean)), new Promise(r => setTimeout(r, 4000))]);

    /* 배우: 안쪽 '자세' 층을 따로 두어 기울기·벌렁을 hop과 겹치지 않게 한다.
       그림이 있으면 자세 그림(서기·당기기·앉기·뛰기)을 겹쳐 두고 look()으로 하나만 보인다. 기울기·찌그러짐은 그대로 코드가 한다 */
    const cast = {};
    CAST.forEach(c => {
      let lean;
      const looks = {};
      const a = actor(T.world, -300, GROUND, g => {
        lean = el('g', {}, g);
        lean.style.transformBox = 'view-box'; lean.style.transformOrigin = '0 0'; lean.style.transition = 'transform .28s ease-out';
        LOOKS[c.key].forEach(l => {
          const k = c.key + '_' + l; if (!artUrl(k)) return;
          const [h, fx, as] = SPR[k], w = h * as;
          looks[l] = pic(T, lean, k, -w * fx, -h, w, h);
          if (FLIP[k]) looks[l].setAttribute('transform', 'scale(-1,1)');
          looks[l].style.display = 'none';
        });
        if (!Object.keys(looks).length) DRAW[c.key](T, lean);
      });
      const home = looks.stand ? 'stand' : looks.pull ? 'pull' : null;
      Object.assign(a, c, { lean, art: !!home, home });
      a.pose = tf => { a.lean.style.transform = tf; };
      a.look = l => {
        if (!a.art) return;
        const want = looks[l] ? l : home;
        Object.entries(looks).forEach(([n, p]) => { p.style.display = n === want ? '' : 'none'; });
        a.cur = want; a.h = SPR[c.key + '_' + want][0];
      };
      /* 털썩 앉기: 앉은 그림이 있으면 그 그림(할아버지·고양이), 없으면 지금 그림을 코드로 눌러 앉힌다 */
      a.sitDown = () => { a.before = a.cur; if (looks.fall) { a.look('fall'); a.pose(POSE.stand()); } else a.pose(POSE.sit(c.key)); };
      a.standUp = () => { if (a.cur === 'fall') a.look(a.before); a.pose(POSE.stand()); };
      a.look(home);
      a.pose(POSE.stand());
      cast[c.key] = a;
    });
    const line = CAST.map(c => cast[c.key]);
    /* 쥐구멍 빼꼼: 당기기 그림의 왼쪽 '고양이 꼬리 조각'은 구멍에서는 어색하니 가린다 (나오면서 푼다) */
    const mouseClip = on => {
      const m = cast.mouse; if (!m.art) return;
      if (!on) { m.lean.removeAttribute('clip-path'); return; }
      const [h, fx, as] = SPR.mouse_pull, id = 'tnclip' + (++clipN), cp = el('clipPath', { id, clipPathUnits: 'userSpaceOnUse' }, m.lean);
      el('rect', { x: -fx * h * as + .37 * h * as, y: -h - 10, width: 400, height: h + 20 }, cp);
      m.lean.setAttribute('clip-path', `url(#${id})`);
    };
    const put = (a, x, y = GROUND, s = 1, look) => { T.world.appendChild(a.pos); a.face('left'); a.setScale(s); a.place(x, y); a.look(look || a.home); a.pose(POSE.stand()); a.body.style.transform = ''; };
    /* 대사 연출: 목소리 주인에게 카메라가 가고 화자·청자가 마주 본다 (그림은 모두 왼쪽을 본다 → face('left') = 원래 방향) */
    const onStage = k => cast[k].pos.isConnected && cast[k].x > -40;
    const HEAR = { grandpa: 'grandma', grandma: 'grandpa', girl: 'grandma', dog: 'girl', cat: 'dog', mouse: 'cat' };
    T.faceArt({ cat: '../../assets/v3w/tn2_cat_face.webp', dog: '../../assets/v3w/tn2_dog_face.webp', grandma: '../../assets/v3w/tn2_grandma_face.webp', grandpa: '../../assets/v3w/tn2_grandpa_face.webp' }); // 말풍선 얼굴 전용 그림(2026-11-22): 첫 그림이 얼굴이 아니거나 무대에 없을 때도 같은 얼굴
    T.director({
      cast,
      listener: (r, last) => r === 'grandma' && onStage('girl') ? 'girl' : r === 'cat' && onStage('mouse') ? 'mouse'
        : onStage(HEAR[r]) ? HEAR[r] : (last !== r ? last : null),
      camTo: () => Promise.resolve(), // 세로 화면(2026-12-08): 말하는 인물 확대는 쓰지 않는다(시점은 아래 see 가 맡는다). 마주 보기·대사 상자 얼굴은 그대로. 가로는 원래 확대가 없다
    });
    const voiceLine = (k, delay = 0) => { const u = Narrator.voiceLine(k); return u && setTimeout(() => AudioFX.voice(u), delay); };

    /* ================= 세로 화면 시점 (2026-12-08 사용자 결정: 가로 자리 그대로 + 부드러운 시점 이동) =================
       세로 화면은 무대 양옆이 잘려 보이는 폭(T.viewWidth)이 폰 약 500~630, 아이패드 약 780 이다.
       인물·소품은 가로와 같은 좌표에 두고(예전 세로 전용 좌표·전체 축소는 없앴다), 사건이 바뀔 때마다 카메라를 그쪽으로 옆으로만 부드럽게 옮긴다(확대 1).
       see(꼭, 되도록, 시간): '꼭'(인물·[왼, 오] 범위·x 숫자)이 모두 화면 안에 들어오게 하고, 남는 폭은 '되도록' 쪽으로 기울인다.
       그 자리에 다른 인물이 반만 걸리면 다 넣거나 다 빼도록 조금 민다. 무대 끝에 막혀 안 될 때만 1.02~1.08 배로 아주 조금 당긴다.
       가로에서는 아무것도 하지 않는다. 읽어 주기에서 화면이 꺼져 있으면 바로 옮긴다(낭독은 카메라를 기다리지 않는다).
       (본보기: tales/elves_shoemaker/elves_shoemaker.js 의 see) */
    const P = () => T.viewWidth() < 990;
    const VPAD = 6;
    const rInstantNow = () => { try { return !!T.readInstant(); } catch (e) { return false; } };   // 읽어 주기 장면 차리기(책장에 덮인 동안): 움직임 없이 바로
    const poseDx = a => { const m = /translate\((-?[\d.]+)px/.exec((a.lean && a.lean.style.transform) || ''); return m ? +m[1] : 0; };
    /* 인물의 지금 자세 그림 상자(무대 x 범위). x 를 주면 그 자리에 섰을 때의 범위(이동 중인 인물의 도착 자리) */
    const boxOf = (a, x = a.x) => {
      const sp = SPR[a.key + '_' + a.cur] || SPR[a.key + '_stand'], w = sp[0] * sp[2], s = a.scale || 1, dx = poseDx(a);
      const l = -w * sp[1] + dx, r = w * (1 - sp[1]) + dx;
      return (a.flip || 1) < 0 ? [x - s * r, x - s * l] : [x + s * l, x + s * r];
    };
    const isCast = it => !!(it && it.key && it.lean && it.pos);
    const spanOf = (it, other = false) => {
      if (Array.isArray(it)) return it;
      if (typeof it === 'number') return [it - 14, it + 14];
      if (isCast(it) && it.pos.isConnected && it.x > -60 && it.x < 1060 && (!other || +getComputedStyle(it.pos).opacity > .05)) return boxOf(it);
      return null;
    };
    const union = list => list.map(it => spanOf(it)).filter(Boolean).reduce((u, s) => (u ? [Math.min(u[0], s[0]), Math.max(u[1], s[1])] : [s[0], s[1]]), null);
    function seeAt(must, want, o, z) {
      const hw = T.viewWidth() / z / 2, M = union(must);
      if (!M) return { c: 500, bad: false };
      const lo = Math.max(hw, M[1] - hw + VPAD), hi = Math.min(1000 - hw, M[0] + hw - VPAD);
      if (lo > hi) return { c: Math.min(Math.max((M[0] + M[1]) / 2, hw), 1000 - hw), bad: true };
      const U = want ? union([...must, ...want]) : M;
      let c = Math.min(Math.max((U[0] + U[1]) / 2, lo), hi);
      if (o.raw) return { c, bad: false };   // 줄지어 당기는 인물들은 그림이 서로 겹쳐 있어 '반 걸림 피하기'를 하면 오히려 덜 보인다 → 되도록 많이 보이는 자리 그대로
      const others = Object.values(cast).filter(a => !must.includes(a) && !(o.skip || []).includes(a)).map(a => spanOf(a, true)).filter(Boolean);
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
      if (!r1.bad || o.flat) return { c: r1.c, z: 1 };
      for (const z of [1.02, 1.04, 1.06, 1.08]) { const r = seeAt(must, want, o, z); if (!r.bad) return { c: r.c, z }; }
      return { c: r1.c, z: 1 };
    }
    let lastSee = null, camBusy = 0, seeTok = 0, seeP = null;
    let landCam = [500, 280, 1], zoomCam = null;   // 가로에서 잡는 화면(돌렸을 때 돌아갈 자리) · 세로 첫 장면의 가까이 보기
    const view = { c: 500, z: 1 };                   // 세로에서 지금 향하는 시점(효과 글자 자리 계산용)
    const see = (must, want = null, dur = 1000, o = {}) => {
      seeTok++; lastSee = [must, want, o]; zoomCam = null;
      if (!P()) return Promise.resolve();
      const { c, z } = seeCZ(must, want, o);
      if (dur && Math.abs(c - view.c) < 1 && z === view.z) return camBusy && seeP ? seeP : Promise.resolve(); // 이미 그 자리(또는 그리로 가는 중)
      view.c = c; view.z = z;
      try { if (new URLSearchParams(location.search).get('camlog')) (window.__tnCam = window.__tnCam || []).push({ c: Math.round(c), z, W: Math.round(T.viewWidth()), must: union(must), want: want && union(want), dur }); } catch (e) { /* 검수용(?camlog=1) */ }
      /* 앞 이동이 아직 도는 중이면 지금 보이는 자리에서 멈추고 거기서 이어 간다(엔진 camTo 는 마지막으로 끝난 자리에서 출발하므로 겹치면 화면이 튄다) */
      if (camBusy) { try { const cam = document.getElementById('cam'), m = new DOMMatrix(getComputedStyle(cam).transform); cam.getAnimations().forEach(a => a.cancel()); if (m.a > 0) T.camSnap((500 - m.e) / m.a, (280 - m.f) / m.a, m.a); } catch (e) { /* 무시 */ } }
      if (!dur || rInstantNow() || (isRead() && document.hidden)) { T.camSnap(c, 280, z); return Promise.resolve(); }
      camBusy++;
      return (seeP = T.camTo(c, 280, z, dur).finally(() => { camBusy--; }));
    };
    /* 차례로 훑기: [꼭, 되도록, 시간, 뒤 쉼] 을 순서대로. 그 사이 다른 see 가 끼어들면 남은 순서는 버린다. 낭독·진행은 기다리지 않는다 */
    const tour = async (...legs) => {
      let tok = null;
      for (const [must, want, dur, rest, o] of legs) {
        if (tok !== null && tok !== seeTok) return;
        const p = see(must, want, dur, o || {}); tok = seeTok;
        await p; if (rest) await T.sleep(rest);
      }
    };
    /* 세로: 효과 글자(영차! 반짝! 등) 자리를 지금 향하는 화면 폭 안으로. 가로는 그대로 */
    const vx = (x, m = 76) => { if (!P()) return x; const h = T.viewWidth() / 2 / view.z; return h < m ? view.c : Math.min(Math.max(x, view.c - h + m), view.c + h - m); };
    /* 화면을 돌리면: 세로가 되면 마지막 시점으로, 가로가 되면 가로 화면 그대로 */
    try { matchMedia('(orientation: portrait)').addEventListener('change', () => setTimeout(() => {
      if (!P()) { T.camSnap(...landCam); return; }
      if (zoomCam) { T.camSnap(...zoomCam); view.c = zoomCam[0]; view.z = zoomCam[2]; } else if (lastSee) { const v = seeCZ(...lastSee); view.c = v.c; view.z = v.z; T.camSnap(v.c, 280, v.z); }
    }, 120)); } catch (e) { /* 무시 */ }

    let turnip, leaves, rise = 0;
    turnip = actor(T.world, 0, 0, g => { leaves = drawTurnip(T, g); });
    turnip.pos.id = 'turnip';
    /* 새싹 그림: 순무 배우 안에 겹쳐 두고 무럭무럭 앞부분에만 보인다 (폭 260, 흰 머리 밑이 흙선 조금 아래) */
    const sprout = pic(T, turnip.body, 'sprout', -115, 8 - 230 / .916, 230, 230 / .916);
    const showSprout = on => { if (!sprout) return; sprout.style.display = on ? '' : 'none'; leaves.style.display = on ? 'none' : ''; };
    showSprout(false);
    const putTurnip = (x, y, s) => { T.world.appendChild(turnip.pos); turnip.setScale(s); turnip.place(x, y); turnip.body.style.transform = ''; };
    const wobble = () => leaves.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(6deg)' }, { transform: 'rotate(0deg)' }], { duration: 420 });

    /* 옆 모습 텃밭: 순무 + 흙 + 앞에서 n명 */
    const TX = 205;
    /* 세로 시점에 쓰는 자리: 순무 알뿌리(누르는 곳), 줄 끝 두 명(새로 붙는 인물과 잡히는 인물) */
    const BULB = () => [TX - 104, TX + 104];
    const LN = { raw: true };   // 텃밭 줄 장면용 see 옵션
    const LANDED = [72, 262];   // 뽑혀 날아가 떨어진 순무의 알뿌리(잎은 가로에서도 무대 왼쪽 끝에 걸린다)
    /* 잔치 자리(가로와 같은 여섯 자리 FX): 왼쪽 셋·오른쪽 셋, 가운데 솥 */
    let seatsNow = [];
    const POT = [430, 570];
    const seatSide = k => seatsNow.slice(k ? 3 : 0, k ? 6 : 3);   // 0 = 상 왼쪽 셋, 1 = 오른쪽 셋
    const sideOf = a => (seatsNow.indexOf(a) >= 3 ? 1 : 0);
    const seeSeat = (a, dur = 900) => see(seatSide(sideOf(a)), null, dur);
    const seeAll = () => tour([seatSide(0), null, 1000, 500], [seatSide(1), null, 1900, 300]);   // 여섯 명을 왼쪽부터 오른쪽까지 훑는다
    const lineEnd = n => (n > 1 ? [line[n - 1], line[n - 2]] : n ? [line[0]] : [BULB()]);
    /* 순무부터 줄 끝까지가 보이는 폭보다 긴가(세로 폰에서 다섯·여섯 명) */
    const lineWide = n => { if (!P() || !n) return false; const s = spanOf(line[n - 1]); return !!s && s[1] - (TX - 104) + 2 * VPAD > T.viewWidth(); };
    function sideView(n) {
      T.clear(); gardenBG(T);
      putTurnip(TX, GROUND - rise, 1);
      soilFront(T);
      for (let i = 0; i < n; i++) { put(line[i], LINE_X[i], GROUND, 1, 'pull'); line[i].pose(POSE.pull(4)); }
      landCam = [500, 280, 1]; camSnap(500, 280, 1);
      see(lineEnd(n), [BULB()], 0, LN); // 세로 화면(양옆이 잘림): 줄 끝(새로 붙은 인물)이 꼭 보이고, 남는 폭은 순무 쪽으로
    }
    /* 당기기 한 판: 톡톡톡 ×5, 끝나면 순무가 한 뼘 올라온다 */
    async function pullRound(n, gain, prompt, lead) {
      const pullStep = i => {
        chorus(T, n);
        for (let k = 0; k < n; k++) { const a = line[k]; setTimeout(() => { a.pose(POSE.pull(PULL_DEG[k])); setTimeout(() => a.pose(POSE.pull(4)), 260); }, k * 70); } // 앞사람일수록 더 젖히고, 쉬는 동안에도 뒤로 기대어 붙잡고 있는다
        wobble();
        T.pop(vx(i % 2 ? 640 : 360), 180, '영차!', C.bean);
      };
      const tapIt = () => { see([BULB()], line.slice(0, n), 900, LN); return T.tap(turnip.pos, { prompt }); }; // 세로: 누를 순무가 보이게 (안내와 동시에 눌린다)
      await (lead ? ask(lead, tapIt) : tapIt()); // 한 번 톡 → 영차 다섯 번 저절로 (2026-10-19)
      if (lineWide(n)) tour([lineEnd(n), line.slice(0, n), 1500, 100, LN], [[BULB()], line.slice(0, n), 800, 0, LN]); // 세로: 줄이 화면보다 길면 당기는 동안 순무에서 줄 끝까지 훑고, 순무가 올라올 때 돌아온다
      for (let i = 1; i <= 5; i++) { pullStep(i); await sleep(420); }
      await sleep(400);
      rise += gain;
      await turnip.move(TX, GROUND - rise, 500, 'cubic-bezier(.3,1.6,.5,1)');
    }
    async function callChoice(okKey, noKey, { q, where, who, okSound, noSound }) {
      const left = Math.random() < .5;
      const sc = { girl: 1.25, cow: .72, dog: 1.2, cat: 1.25, pig: 1.2 };
      const bOk = badge(T, left ? 250 : 750, 320, 92, okKey, sc[okKey]);
      const bNo = badge(T, left ? 750 : 250, 320, 92, noKey, sc[noKey]);
      T.fitRow([bOk, bNo]); // 세로 화면: 보이는 폭 안으로
      await ask(q, () => T.choose([
        { el: bOk, ok: true },
        { el: bNo, ok: false, onWrong: async () => { noSound && noSound(); await T.anim(bNo, [{ translate: '0 0' }, { translate: '-10px 0' }, { translate: '10px 0' }, { translate: '0 0' }], 400); } },
      ], { prompt: q, where, who }));
      okSound && okSound();
      await T.anim(bOk, [{ translate: '0 0' }, { translate: '0 -24px' }, { translate: '0 0' }], 420);
      bOk.remove(); bNo.remove();
    }

    /* ================= 읽어 주기 (docs/READ_MODE.md): 대본 read_script_el.json 의 동사 → 놀이판 연출을 감싼 얇은 함수 =================
       장면 '모양(view)' 은 놀이판의 장면 그림을 그대로 쓴다: spring(씨 뿌리기·무럭무럭 텃밭) · garden(옆모습 텃밭 sideView) · lowangle(할아버지 혼자 영차)
       · fence(덤불 강아지) · barn(헛간 지붕 고양이) · mouse(쥐구멍) · feast(잔치). 대본 set 은 spring/summer/feast 뿐이라
       cast:grandpa:at:…,pull(로우앵글)·cast:dog:hide·cast:cat:at:…,sit·cast:mouse:hide 가 놀이판의 그 장면 그림을 차린다.
       텃밭(옆모습)에서는 인물 크기 1·발끝 GROUND 로 맞춘다(대본 좌표의 .7 은 로우앵글 크기). */
    const R = { view: '', bgp: null, hole: null, seed: null, step: 0, can: null, bush: null, steam: null, ui: null, flopped: false, pot: null };
    const rInstant = () => T.readInstant();
    const rNum = s => String(s).split(',').map(v => (v === '' || isNaN(+v) ? v : +v));
    const onLine = () => line.filter(a => a.pos.isConnected && a.x > -40 && a.x < 1040);
    const camGo = (c, dur = 700) => (rInstant() ? camSnap(...c) : camTo(...c, dur));
    /* 장면 모양마다 세로에서 처음 볼 곳(가로는 늘 무대 전체). 인물·소품 자리는 가로와 같다 */
    const viewSee = (dur = 700) => {
      const on = k => (cast[k].pos.isConnected && cast[k].x > -40 && cast[k].x < 1040 ? [cast[k]] : []);
      if (R.view === 'garden') { const n = onLine().length; return see(lineEnd(n), [BULB()], dur, LN); }
      if (R.view === 'spring') return see([...on('grandpa'), [384, 520]], null, dur);
      if (R.view === 'lowangle') return see([...on('grandpa'), [268, 572]], null, dur);
      if (R.view === 'fence') return see([...on('dog'), 520], [[270, 770]], dur);
      if (R.view === 'barn') return see([...on('cat'), [596, 700]], null, dur);
      if (R.view === 'mouse') return see([[440, 560]], [[600, 690]], dur);
      if (R.view === 'feast') return see(seatSide(0), null, dur);
      return see([500], null, dur);
    };
    const resetMisc = () => { if (R.steam) { clearInterval(R.steam); R.steam = null; } if (R.ui) { R.ui.remove(); R.ui = null; } R.bush = null; R.flopped = false; };
    const toGarden = n => { resetMisc(); sideView(n); R.view = 'garden'; };
    /* 다른 장면 모양에서 텃밭으로: 책장을 한 번 넘긴다 (놀이판의 sceneCard(null, sideView(n)) 와 같다) */
    const gardenTurn = (n, extra) => T.sceneCard(null, () => { toGarden(n); extra && extra(); });
    const lineUp = async n => {
      if (R.view !== 'garden') { if (rInstant()) toGarden(n); else await gardenTurn(n); return; }
      const moves = [];
      for (let i = 0; i < n; i++) {
        const a = line[i];
        if (!a.pos.isConnected || a.x > 1040) put(a, 1080, GROUND, 1, 'pull');
        a.look('pull'); a.pose(POSE.pull(4)); a.face('left');
        if (Math.abs(a.x - LINE_X[i]) > 2) moves.push(rInstant() ? (a.place(LINE_X[i], GROUND), null) : a.move(LINE_X[i], GROUND, 700));
      }
      see(n > 1 ? [boxOf(line[n - 1], LINE_X[n - 1]), boxOf(line[n - 2], LINE_X[n - 2])] : [boxOf(line[0], LINE_X[0])], [BULB()], 700, { skip: line.slice(0, n), raw: true }); // 세로: 줄 끝에 붙는 인물의 도착 자리가 보이게(기다리지 않는다)
      await Promise.all(moves.filter(Boolean));
    };
    const pullRead = async n => {
      if (R.view === 'lowangle') { // 놀이판 pullGrandpa: 할아버지 혼자 다섯 번
        for (let i = 1; i <= 5; i++) { chorus(T, 1); wobble(); cast.grandpa.pose(POSE.pull(18)); setTimeout(() => cast.grandpa.pose(POSE.stand()), 260); T.pop(vx(i % 2 ? 700 : 560), 300, '영차!', C.bean); await sleep(420); }
        return;
      }
      /* 세로: 줄이 화면보다 길면 순무에서 줄 끝까지 훑고 순무로 돌아온다. 다 들어오면 순무와 줄이 함께 보이는 자리 그대로 */
      if (lineWide(n)) tour([[BULB()], line.slice(0, n), 500, 100, LN], [lineEnd(n), line.slice(0, n), 1200, 100, LN], [[BULB()], line.slice(0, n), 700, 0, LN]);
      else see([BULB()], line.slice(0, n), 600, LN);
      for (let i = 1; i <= 5; i++) { // 놀이판 pullRound 의 누르기 없는 판
        chorus(T, n);
        for (let k = 0; k < n; k++) { const a = line[k]; setTimeout(() => { a.pose(POSE.pull(PULL_DEG[k])); setTimeout(() => a.pose(POSE.pull(4)), 260); }, k * 70); }
        wobble();
        T.pop(vx(i % 2 ? 640 : 360), 180, '영차!', C.bean);
        await sleep(420);
      }
      await sleep(400);
    };
    /* 무럭무럭: 놀이판 waterStep 과 같은 6단계(물 · 해 번갈아). 1~2 물·해, 3 싹 → 잎, 6 다 자람 */
    const growStep = (kind) => {
      const i = Math.min(6, ++R.step), s = .3 + i * (.7 / 6);
      turnip.body.style.transition = 'transform .45s cubic-bezier(.3,1.6,.5,1)';
      turnip.body.style.transform = `scale(${s / .3})`;
      if (R.bgp && R.bgp.art) R.bgp.skyR.setAttribute('opacity', (.6 * (1 - i / 6)).toFixed(2));
      if (i === 3 && sprout) { showSprout(false); AudioFX.sfx('pop'); }
      if (kind === 'water') {
        if (!R.can || !R.can.isConnected) {
          R.can = el('g', { opacity: 0 }, T.fx);
          const canArt = pic(T, R.can, 'watering_can', -60, -50, 120, 120 / 1.226);
          if (canArt) {
            const cid = 'tnclip' + (++clipN), cp = el('clipPath', { id: cid, clipPathUnits: 'userSpaceOnUse' }, R.can), ch = 120 / 1.226;
            el('rect', { x: -60, y: -50, width: .855 * 120, height: ch }, cp); el('rect', { x: -60, y: -50, width: 120, height: .55 * ch }, cp);
            canArt.setAttribute('clip-path', `url(#${cid})`);
          } else T.paper(R.can, [['rect', { x: -34, y: -24, width: 60, height: 44, rx: 8, fill: C.pine }], ['path', { d: 'M24 -10 L64 -34 L68 -26 L28 0 Z', fill: C.pine }]]);
          R.can.dataset.art = canArt ? '1' : '';
        }
        const art = R.can.dataset.art === '1';
        R.can.setAttribute('transform', art ? 'translate(352,208) rotate(28)' : 'translate(330,230) rotate(28)');
        R.can.animate([{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 900 });
        for (let d = 0; d < 5; d++) {
          const dr = el('image', { href: AS + ART.drop, x: (art ? 394 : 395) + d * 9 - 4.8, y: (art ? 240 : 290) - 7, width: 9.6, height: 14, preserveAspectRatio: 'none' }, T.fx); // 물방울 그림(411×600)
          dr.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(150px)', opacity: 0 }], { duration: 600, delay: d * 70 }).finished.then(() => dr.remove());
        }
        AudioFX.sfx('splash', .4) || AudioFX.splash();
      } else if (kind === 'sun') {
        if (R.bgp && R.bgp.art) { R.bgp.sun.setAttribute('r', 40 + i * 5); R.bgp.sun.animate([{ opacity: 0 }, { opacity: .8 }, { opacity: .35 }], { duration: 700, fill: 'forwards' }); }
        else if (R.bgp) R.bgp.sun.setAttribute('r', 44 + i * 6);
        T.tone([520, 780], .3, { type: 'sine', vol: .12 });
        T.pop(vx(150), 200, '반짝!', C.persimmon);
      }
      return sleep(700);
    };
    const growDone = () => { turnip.body.style.transition = ''; turnip.body.style.transform = ''; turnip.setScale(1); showSprout(false); };
    const R_SPREAD = [0, 6, 16, 32, 46, 54];
    const CAST_OP = {
      at(a, spec) {
        let [x, y = GROUND, s = 1, look] = rNum(spec);
        if (typeof s === 'string') { look = s; s = 1; }
        if (a.key === 'grandpa' && look === 'pull' && R.view !== 'lowangle') { // 놀이판 3장: 순무 로우앵글
          resetMisc(); T.clear(); lowAngleBG(T);
          putTurnip(420, 480, 1.6);
          if (!bgFront(T, 'lowangle', 484)) T.paper(T.world, [['rect', { x: -300, y: 498, width: 1600, height: 300, fill: C.soil }]]);
          R.view = 'lowangle';
        }
        if (a.key === 'cat' && look === 'sit') { // 놀이판 7장: 헛간 지붕 위 고양이 (그림자처럼 어둡게 → 내려오며 밝아진다)
          resetMisc(); T.clear(); barnBG(T); R.view = 'barn';
          if (bgOK.barn !== false && BG.barn) { put(a, 655, 129, 1.2, 'sit'); a.pose('translate(0px,0px) rotate(14deg) scale(1,1)'); } else put(a, 700, 242, 1.9);
          a.lean.style.filter = 'brightness(.15)';
          return;
        }
        if (R.view === 'garden' || R.view === 'spring') { // 텃밭: 같은 크기, 같은 땅
          y = GROUND; s = 1;
          if (R.view === 'spring' && turnip.pos.isConnected && Math.abs(x - turnip.x) < 120) x = 560; // 싹 위에 서지 않게 (놀이판 자리)
        }
        put(a, x, y, s, look);
      },
      walk(a, spec) {
        const [x, y = a.y, ms = 900] = rNum(spec);
        const gy = R.view === 'garden' ? GROUND : y;
        if (rInstant()) { a.place(x, gy); return; }
        see([boxOf(a, x)], onLine().filter(m => m !== a), Math.max(600, Math.min(1100, ms)), { skip: [a] }); // 세로: 걸어갈 곳이 보이게 따라간다(자리는 가로와 같다)
        return a.move(x, gy, ms);
      },
      look(a, l, dir) { a.look(l); a.pose(POSE.stand()); if (dir) a.face(dir); },
      sitdown: a => a.sitDown(),
      standup: a => a.standUp(),
      hop: a => a.hop(24, 360),
      hide(a) {
        if (a.key === 'dog') { // 놀이판 6장: 울타리 앞 덤불 뒤에 숨은 강아지
          resetMisc(); T.clear(); fenceBG(T); R.view = 'fence';
          put(a, 520, 510, 1.8, 'jump');
          if (artUrl('bush')) pic(T, T.world, 'bush', 270, 315, 500, 500 * 414 / 520);
          else T.paper(T.world, [['circle', { cx: 440, cy: 470, r: 90, fill: C.pine }], ['circle', { cx: 560, cy: 450, r: 110, fill: C.leaf }], ['circle', { cx: 670, cy: 480, r: 80, fill: C.pine }], ['rect', { x: 300, y: 500, width: 480, height: 80, fill: C.leaf }]]);
          R.bush = T.world.lastChild;
          return;
        }
        if (a.key === 'mouse') { // 놀이판 8장: 쥐구멍에서 머리만 빼꼼
          resetMisc(); T.clear(); mouseBG(T); R.view = 'mouse';
          if (bgOK.mouse !== false && BG.mouse) { put(a, 487, 452, 2.1); bgFront(T, 'mouse', 397); mouseClip(true); }
          else { put(a, 520, 540, 3); T.paper(T.world, [['path', { d: 'M380 482 Q520 468 660 482 L700 600 L340 600 Z', fill: C.soil }]]); }
          return;
        }
        a.pos.remove();
      },
    };
    const READ_ACTS = {
      set(k) {
        if (k === 'spring' && !R.sawSpring) { R.sawSpring = 1; amb('birds_chirp_1'); } else if (k === 'feast') amb('pot_boil', .25, 4); else stopAmb();
        if (k === 'spring') { // 놀이판 1장: 봄 텃밭, 구멍과 씨앗
          resetMisc(); T.clear(); R.view = 'spring'; R.step = 0; rise = 0;
          R.bgp = gardenBG(T, { season: 'spring' });
          R.hole = pic(T, el('g', {}, T.world), 'seed_hole', 430 - 46, 470 - 28.6, 92, 57.2); // 씨앗 구멍 그림(600×373)
          R.seed = el('g', {}, T.world);
          if (!pic(T, R.seed, 'seed', -22, -28, 44, 56)) T.paper(R.seed, [['ellipse', { cx: 0, cy: 0, rx: 19, ry: 25, fill: C.bark }], ['ellipse', { cx: -6, cy: -8, rx: 6, ry: 9, fill: '#9C7550' }]]);
          R.seed.setAttribute('transform', 'translate(496,378)');
          return;
        }
        if (k === 'summer') {
          if (R.view === 'spring' && !rInstant()) { if (R.bgp && R.bgp.art) R.bgp.skyR.setAttribute('opacity', 0); return; } // 같은 텃밭에서 계절만 바뀐다
          if (R.view !== 'garden') { line.forEach(a => a.pos.remove()); toGarden(0); }
          return;
        }
        if (k === 'feast') { resetMisc(); T.clear(); feastBG(T); R.view = 'feast'; }
      },
      seed: async a => {
        if (a !== 'plant' || !R.seed) return;
        await T.anim(R.seed, [{ transform: 'translate(496px,378px)' }, { transform: 'translate(462px,330px)' }, { transform: 'translate(430px,468px) scale(.6)' }], { duration: 600, easing: 'ease-in' });
        R.seed.remove(); R.seed = null;
        AudioFX.sfx('pop');
        if (R.hole) R.hole.style.opacity = '.45'; // 흙을 덮었다
      },
      sprout(a) {
        if (a !== 'show') return;
        if (R.hole) { R.hole.remove(); R.hole = null; } if (R.seed) { R.seed.remove(); R.seed = null; }
        R.step = 0; rise = 0;
        putTurnip(430, GROUND, .3); showSprout(true);
        soilFront(T);
      },
      water: () => growStep('water'),
      sun: () => growStep('sun'),
      async grow(a) {
        if (a === 'sprout') { putTurnip(430, GROUND, .3); showSprout(true); return; }
        if (a === 'leaves') { while (R.step < 3) await growStep(R.step % 2 ? 'sun' : 'water'); return; }
        if (a === 'big') { while (R.step < 6) await growStep(R.step % 2 ? 'sun' : 'water'); await sleep(400); growDone(); }
      },
      async turnip(a, b) {
        if (a === 'at') return; // 순무 자리는 장면 모양(옆모습 TX · 로우앵글)이 정한다 — 심어 둔 순무는 옮기지 않는다
        if (a === 'wobble') { if (R.view === 'garden') see([BULB()], onLine(), 700, LN); wobble(); await sleep(450); return; }
        if (a === 'rise') {
          rise += +b || 0;
          if (rInstant()) { turnip.place(TX, GROUND - rise); return; }
          await turnip.move(TX, GROUND - rise, 500, 'cubic-bezier(.3,1.6,.5,1)');
          return;
        }
        if (a === 'out') { // 쑥! 순무가 줄 왼쪽으로 날아가 떨어진다 (놀이판 그대로)
          const landX = 110;
          T.world.appendChild(turnip.pos);
          turnip.pos.removeAttribute('transform');
          turnip.pos.animate([
            { transform: `translate(${TX}px,${GROUND - rise - 22}px) rotate(0deg)` },
            { transform: `translate(${landX + 50}px,150px) rotate(-40deg)` },
            { transform: `translate(${landX}px,372px) rotate(-80deg)` },
          ], { duration: 900, easing: 'ease-in-out', fill: 'forwards' });
          await sleep(300);
        }
      },
      cast(id, op, ...args) {
        const a = cast[id];
        if (!a || !CAST_OP[op]) { console.warn('[read] cast 동사 모름:', id, op); return; }
        return CAST_OP[op](a, ...args);
      },
      line: n => lineUp(+n),
      pull: n => { if (+n === 6 && R.view !== 'lowangle') lbFade(T, 'garden', rInstant() ? 0 : 1200); return pullRead(+n); },
      async grandpa(a) {
        if (a !== 'fall') return;
        if (!rInstant()) sfx('whistle_down', .7);
        const g = cast.grandpa;
        g.sitDown();
        see([boxOf(g, g.x + 80)], R.view === 'lowangle' ? [[268, 572]] : [BULB()], 500, { skip: [g] }); // 세로: 엉덩방아 찧는 자리가 보이게
        await g.move(g.x + 80, g.y, 350, 'ease-out');
        await sleep(300);
        thud(T); T.shake(); T.pop(vx(g.x - 90), R.view === 'lowangle' ? 340 : g.y - 160, '쿵!');
        const st = stars(T, g.x, g.y - (R.view === 'lowangle' ? 105 : 150));
        setTimeout(() => st.remove(), 2600);
      },
      async flop(a) { // 생쥐부터 할아버지까지 벌렁 도미노
        see([LANDED, line[0]], line, 1300, LN); // 세로: 날아가 떨어진 순무와 넘어지는 줄 앞쪽
        for (let k = 5; k >= 0; k--) {
          const m = line[k]; if (!m.pos.isConnected) continue;
          m.look('fall'); m.pose(`translate(${R_SPREAD[k]}px,0px)`);
          AudioFX.sfx('bonk', .5) || T.tone([300 - k * 20, 120], .2, { type: 'triangle', vol: .15 });
          await sleep(200);
        }
        await sleep(300);
        thud(T); T.shake(); R.flopped = true;
      },
      async cheer() {
        see(onLine(), null, 1000, LN); // 세로: 만세 하는 줄 전체(생쥐까지)
        onLine().forEach((m, k) => setTimeout(() => { m.look('cheer'); m.pose(R.flopped ? `translate(${R_SPREAD[line.indexOf(m)]}px,0px)` : POSE.stand()); m.hop(26, 380); }, k * 110));
        await sleep(700);
      },
      sit: () => { line.slice(0, 5).forEach(m => { if (m.pos.isConnected) m.sitDown(); }); if (R.view === 'garden') see(onLine(), null, 900, LN); },
      async dog(a) { // 덤불에서 뛰어나와 오른쪽 풀밭에 내려앉는다
        if (a !== 'bushout') return;
        const d = cast.dog;
        T.world.appendChild(d.pos);
        if (d.art) d.face('right');
        see([boxOf(d, 840)], [[270, 770]], 800, { skip: [d] }); // 세로: 내려앉는 풀밭 쪽으로 따라간다
        await d.move(680, 300, 400, 'ease-out');
        await d.move(840, 540, 400, 'ease-in');
        d.hop(30);
      },
      async cat(a) { // 지붕 끝에서 풀밭으로 폴짝
        if (a !== 'roofdown') return;
        const c = cast.cat;
        c.lean.style.transition = 'transform .28s ease-out, filter .6s';
        c.lean.style.filter = '';
        await c.hop(40);
        c.pose(POSE.stand());
        await c.move(700, 300, 320, 'ease-out');
        await c.move(640, 480, 380, 'ease-in');
        await c.hop(16, 260);
        c.lean.style.transition = 'transform .28s ease-out';
      },
      async mouse(a) { // 쥐구멍에서 쪼르르
        if (a !== 'holeout') return;
        const m = cast.mouse;
        mouseClip(false); squeak(T);
        m.face('right');
        T.world.appendChild(m.pos);
        await m.move(560, 360, 300, 'ease-out');
        await m.move(640, 520, 300, 'ease-in');
        T.pop(vx(640), 300, '찍찍!', C.bark);
      },
      bush(a) {
        if (a !== 'rustle' || !R.bush) return;
        R.bush.animate([{ translate: '0 0' }, { translate: '-6px 0' }, { translate: '6px 0' }, { translate: '0 0' }], { duration: 400, iterations: 2 });
      },
      async cut(k) {
        if (k === 'glare') {
          if (!rInstant()) sfx('comic_brass', .6);
          const g = artUrl('cut_glare') && T.cutImage([{ src: artUrl('cut_glare'), hold: 2200 }], { hold: 2200, onShow: () => voiceLine('cut_glare', 300) });
          await (g || T.cut(svg => {
            const dogG = T.el('g', { transform: 'translate(70,262) scale(-2.3,2.3)' }, svg); DRAW.dog(T, dogG);
            const catG = T.el('g', { transform: 'translate(350,262) scale(2.5)' }, svg); DRAW.cat(T, catG);
            voiceLine('cut_glare', 300);
          }, { hold: 2200 }));
          return;
        }
        const cutTurnip = (svg, y, s, word) => {
          T.el('rect', { x: 0, y: 220, width: 400, height: 80, fill: C.soil }, svg);
          const tg = T.el('g', { transform: `translate(200,${y}) scale(${s})` }, svg); drawTurnip(T, tg);
          T.el('rect', { x: 0, y: 236, width: 400, height: 64, fill: C.soil, opacity: y > 180 ? 1 : 0 }, svg);
          T.el('text', { x: 200, y: 64, 'text-anchor': 'middle', 'font-size': 64, fill: C.bean, stroke: '#fff', 'stroke-width': 9, 'paint-order': 'stroke', 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: T.tr(word) }, svg);
        };
        if (k === 'heave') { // 영~ 차~ 두 장 (코드 컷)
          if (!rInstant()) sfx('drumroll_crash', .8);
          await T.cut(svg => cutTurnip(svg, 230, .6, '영~'), { hold: 1100 });
          await T.cut(svg => cutTurnip(svg, 190, .6, '차~'), { hold: 1100 });
          return;
        }
        if (k === 'pop') await ((artUrl('cut_pop') && T.cutImage([{ src: artUrl('cut_pop'), sfx: () => { BGK.dip(2.2, .3); BGK.fx('el_turnip_pop', 1, () => AudioFX.pow()); }, hold: 2000 }], { hold: 2000 })) || T.cut(svg => cutTurnip(svg, 140, .6, '쑥!'), { hold: 1500, sfx: () => { BGK.dip(2.2, .3); BGK.fx('el_turnip_pop', 1, () => AudioFX.pow()); } }));
      },
      vo(k) {
        if (k === 'squeak_mouse') squeak(T);
        voiceLine(k);
      },
      async feast(a, n) {
        if (a === 'table') { // 놀이판 10장 자리 그대로 (양쪽 세 명씩. 세로도 같은 자리, 시점만 옮긴다)
          const FX = [110, 220, 330, 670, 780, 890], SEAT_S = { grandpa: 1, grandma: 1, girl: 1.1, dog: 1.1, cat: 1.2, mouse: 1.5 };
          const seats = line.slice().sort(() => Math.random() - .5);
          pic(T, T.world, 'table', 360, 376, 280, 280 / 2.346) || T.paper(T.world, [['rect', { x: 390, y: 400, width: 220, height: 20, rx: 6, fill: C.bark }], ['rect', { x: 410, y: 420, width: 16, height: 90, fill: C.bark }], ['rect', { x: 574, y: 420, width: 16, height: 90, fill: C.bark }]]);
          R.pot = artUrl('pot') ? el('g', {}, T.world) : T.paper(T.world, [['path', { d: 'M446 350 H554 Q556 400 500 402 Q444 400 446 350 Z', fill: C.ink }], ['rect', { x: 438, y: 342, width: 124, height: 12, rx: 6, fill: '#4a3a30' }], ['ellipse', { cx: 500, cy: 344, rx: 50, ry: 8, fill: C.snow }]]);
          pic(T, R.pot, 'pot', 430, 402 - 140 / 1.01, 140, 140 / 1.01);
          seats.forEach((m, i) => { put(m, FX[i], 510, SEAT_S[m.key], m.key === 'cat' ? 'sit' : null); if (i < 3) m.face('right'); });
          seatsNow = seats;
          /* 세로: 상 왼쪽 셋에서 시작해 첫 대사 동안 오른쪽 셋까지 천천히 훑고 솥으로 온다 */
          if (P()) { see(seatSide(0), null, 0); const tok = seeTok; T.sleep(2600).then(() => { if (tok === seeTok && R.view === 'feast') tour([seatSide(1), null, 2600, 600], [[POT], [seatsNow[2], seatsNow[3]], 1300]); }); }
          R.steam = setInterval(() => { const s = el('circle', { cx: 480 + Math.random() * 40, cy: 330, r: 8, fill: C.snow, opacity: .7 }, T.fx); s.animate([{ transform: 'translateY(0)', opacity: .7 }, { transform: 'translateY(-60px)', opacity: 0 }], { duration: 1400 }).finished.then(() => s.remove()); }, 400);
          return;
        }
        if (a === 'soup') { // 한 그릇씩 저절로 (놀이판 냄비 톡톡의 누르기 없는 판)
          const cnt = +n || 6, NUM = ['하나', '둘', '셋', '넷', '다섯', '여섯'];
          see([POT], [seatsNow[2], seatsNow[3]], 800); // 세로: 국을 뜨는 솥
          R.ui = el('g', {}, document.getElementById('stage'));
          const dots = line.map((_, i) => el('circle', { cx: 380 + i * 48, cy: 118, r: 17, fill: C.cream, stroke: C.gold, 'stroke-width': 5 }, R.ui));
          for (let i = 1; i <= cnt; i++) {
            const m = line[i - 1];
            const bowl = T.el('g', {}, T.world);
            if (!pic(T, bowl, 'soup_bowl', -25, -17, 50, 50 * 119 / 153)) T.paper(bowl, [['path', { d: 'M-22 -8 H22 Q20 14 0 15 Q-20 14 -22 -8 Z', fill: C.snow }], ['ellipse', { cx: 0, cy: -8, rx: 22, ry: 5, fill: C.amber }]]);
            const ty = m.y - m.h * m.scale * .55;
            bowl.animate([{ transform: 'translate(500px,330px)' }, { transform: `translate(${(500 + m.x) / 2}px,200px)` }, { transform: `translate(${m.x}px,${ty}px)` }], { duration: 600, easing: 'ease-in-out', fill: 'forwards' });
            if (dots[i - 1]) dots[i - 1].setAttribute('fill', C.persimmon);
            T.tone(523 + i * 40, .2, { type: 'triangle', vol: .16 });
            setTimeout(() => { m.hop(20, 300); T.pop(vx(m.x, 60), m.y - m.h * m.scale - 90, NUM[i - 1], C.pine); }, 600);
            await sleep(750);
          }
          await sleep(500);
          seeAll(); // 세로: 여섯 명이 한 그릇씩 든 모습을 왼쪽부터 훑는다(다음 대사는 기다리지 않는다)
          return;
        }
        if (a === 'eat') {
          see([POT], [seatsNow[2], seatsNow[3]], 1200); // 세로: 솥과 상으로 돌아온다
          lbFade(T, 'feast', rInstant() ? 0 : 1200);
          line.forEach((m, i) => setTimeout(() => { m.hop(18, 320); T.tone(440 + i * 30, .12, { type: 'triangle', vol: .1 }); }, i * 150));
          T.confetti(); AudioFX.sfx('bell', .5);
          setTimeout(() => { if (R.steam) { clearInterval(R.steam); R.steam = null; } if (R.ui) { R.ui.remove(); R.ui = null; } }, 4000);
        }
      },
      fx(n) {
        if (n === 'bark') return bark(T);
        if (n === 'meow') return meow(T);
        if (n === 'chorus') return chorus(T, 6);
        if (n === 'step') return AudioFX.sfx('step_grass', .4);
        if (AudioFX.hasSting && AudioFX.hasSting(n)) return AudioFX.sting(n);
        if (AudioFX[n]) AudioFX[n]();
      },
      pop(spec) { const [x, y, ...w] = String(spec).split(','); T.pop(vx(+x), +y, w.join(','), C.bean); },
      confetti: () => T.confetti(),
      cam(a) {
        if (a === 'wide') { landCam = [500, 280, 1]; if (!P()) return camGo([500, 280, 1]); viewSee(700); return null; } // 세로: 그 장면에서 볼 곳으로(기다리지 않는다)
        const [x, y, z = 1] = rNum(a);
        return camGo([x, y, z]);
      },
      finale: () => { if (!rInstant()) finaleMusic(); return null; }, // 맨 끝 축하 음악(2026-10-31 사용자)
    };
    /* ---------- 배경 음악 (2026-11-21 ElevenLabs, sounds/CREDITS.md 'ElevenLabs') ----------
       본 곡(el_turnip_bgm)은 시작 음악이 끝나면(또는 첫 장면이 바뀌면) 깔려 끝까지 되풀이한다. 놀이 0.24·읽어 주기 0.14, 내레이션 동안은 엔진이 더 낮춘다(DUCK).
       클래식 한 토막(classical_*)·다른 녹음 음악(AudioFX.music)이 나오는 동안은 비켜 주고(dip), 끝 축하 음악(finale_*)에서 끈다.
       BGK.to(이름): 변주로 바꾸기(시작 음악 전이면 기다렸다가 그 곡으로), BGK.dip(초, 배율): 큰 타격음 동안 잠깐 낮추기, BGK.off(): 끄기 */
    const BGK = (() => {
      const rd = () => { try { return !!T.reading(); } catch (e) { return false; } };
      const VOL = () => (rd() ? 0.14 : 0.24);
      const INTRO = /^intro_/, END_MUSIC = null;
      let tok = 0, cur = '', want = 'el_turnip_bgm', held = 0, started = false, ended = false;
      const now = () => { try { return AudioFX.bgmNow && AudioFX.bgmNow(); } catch (e) { return null; } };
      const on = n => { if (ended) return; cur = n; started = true; const t = ++tok; let k = 0; // 아직 못 불러왔으면 1초마다 다시(최대 12번)
        const go = () => { if (t !== tok || ended) return; let h = null; try { h = AudioFX.bgm(n, { vol: VOL(), fadeIn: 2.5, xfade: 2 }); } catch (e) { return; } if (h) { if (held > 0) h.dip(0); return; } if (++k < 12) setTimeout(go, 1000); }; go(); };
      const dip = (sec, lv = 0) => { const h = now(); if (h) try { h.dip(sec, lv); } catch (e) { /* 무시 */ } };
      const hold = () => { held++; dip(0); };
      const release = () => { if (held > 0 && --held === 0) { const h = now(); if (h) try { h.setVol(h.vol(), 1.5); } catch (e) { /* 무시 */ } } };
      const once = f => { let d = false; return () => { if (!d) { d = true; f(); } }; };
      const off = (f = 2) => { ended = true; tok++; held = 0; try { AudioFX.stopBgm(f); } catch (e) { /* 무시 */ } };
      const start = () => { if (!started) on(want); };
      const to = n => { want = n; if (started && n !== cur) on(n); };
      try {
        AudioFX.preloadMusic(['el_turnip_bgm']); AudioFX.preloadSfx(['el_turnip_pop', 'el_pull_strain', 'mouse_squeak_1', 'giggle_xylo']);
        const amb0 = AudioFX.ambient, mus0 = AudioFX.music;
        AudioFX.ambient = function (name, o) {
          const h = amb0.apply(this, arguments);
          try {
            if (h && INTRO.test(name)) { const s0 = h.stop; h.stop = function () { start(); return s0.apply(this, arguments); }; }
            else if (h && /^finale_/.test(name)) off(1.5);
            else if (h && /^classical_/.test(name)) { hold(); const r = once(release); const s0 = h.stop; h.stop = function () { r(); return s0.apply(this, arguments); }; setTimeout(r, ((o && o.dur) || 18) * 1000); }
          } catch (e) { /* 무시 */ }
          return h;
        };
        AudioFX.music = function (name) {
          const h = mus0.apply(this, arguments);
          try { if (h) { if (END_MUSIC && END_MUSIC.test(name)) off(1.5); else { hold(); const r = once(release); h.done.then(r, r); const s0 = h.stop; h.stop = function () { r(); return s0.apply(this, arguments); }; } } } catch (e) { /* 무시 */ }
          return h;
        };
      } catch (e) { /* 소리 없이도 진행 */ }
      setTimeout(start, 16000); // 시작 음악을 못 불러왔어도 곧 깔린다
      const fx = (n, v, alt) => { try { if (rd()) v *= .8; if (AudioFX.sfx(n, v)) return true; } catch (e) { /* 무시 */ } if (alt) try { alt(); } catch (e) { /* 무시 */ } return false; }; // 새 효과음(못 불러왔으면 alt)
      return { to, dip, off, start, fx, main: 'el_turnip_bgm' };
    })();
    if (T.reading()) intro.go(300); // 시작 음악 (읽어 주기)
    if (T.reading()) { const rr = await T.readPlay(READ_ACTS); await finaleWait(); stopAmb(); BGK.off(2); return rr; }

    /* --- 1. 씨 뿌리기 (텃밭 봄) --- */
    let bgp = gardenBG(T, { season: 'spring' });
    put(cast.grandpa, 560);
    const hole = pic(T, el('g', {}, T.world), 'seed_hole', 430 - 46, 470 - 28.6, 92, 57.2); // 씨앗 구멍 그림(600×373)
    const seed = el('g', {}, T.world);
    el('circle', { cx: 0, cy: 0, r: 46, fill: '#fff', opacity: 0 }, seed);
    if (!pic(T, seed, 'seed', -22, -28, 44, 56)) T.paper(seed, [['ellipse', { cx: 0, cy: 0, rx: 19, ry: 25, fill: C.bark }], ['ellipse', { cx: -6, cy: -8, rx: 6, ry: 9, fill: '#9C7550' }]]); // 첫 탭 목표라 눈에 띄게 크게
    seed.setAttribute('transform', 'translate(496,378)');
    landCam = [500, 340, 1.3]; zoomCam = [500, 360, 1.5]; // 첫 장면만 가까이(씨앗이 첫 누르기라 크게): 가로 1.3배, 세로 1.5배
    if (P()) { camSnap(...zoomCam); view.c = 500; view.z = 1.5; } else camSnap(...landCam);
    await T.curtain(true);
    amb('birds_chirp_1');
    intro.go(); // 시작 음악 (놀이)
    await say('봄이 왔어요. 할아버지가 텃밭에 구멍을 팠어요.');
    await ask('"순무야, 크게 자라라." 씨앗을 톡 눌러 봐요!', () => T.tap(seed, { prompt: '씨앗을 톡 눌러 봐요!' }));
    await T.anim(seed, [{ transform: 'translate(496px,378px)' }, { transform: 'translate(462px,330px)' }, { transform: 'translate(430px,468px) scale(.6)' }], { duration: 600, easing: 'ease-in' });
    seed.remove();
    AudioFX.sfx('pop'); T.pop(430, 400, '쏙!', C.pine);
    hole.style.opacity = '.45'; // 흙을 덮었다
    await say('씨앗이 흙 속으로 쏙 들어갔어요.');

    /* --- 2. 무럭무럭 (봄 → 여름) --- */
    await T.sceneCard('무럭무럭', () => {
      hole.remove();
      putTurnip(430, GROUND, .3); showSprout(true);
      soilFront(T);
      T.world.appendChild(cast.grandpa.pos);
      landCam = [500, 280, 1]; camSnap(500, 280, 1);
      see([cast.grandpa, [300, 560]], null, 0); // 세로: 할아버지와 다 자란 순무 잎(264~598)·물뿌리개(292~412)가 들어오는 자리
    }, cast.grandpa.pos);
    await say('파란 싹이 났어요! 물도 주고 햇볕도 줘요.'); // 물주기는 저절로 (2026-10-19)
    const can = el('g', { opacity: 0 }, T.fx);
    const canArt = pic(T, can, 'watering_can', -60, -50, 120, 120 / 1.226); // 샤워기 머리 가운데 ≈ (46,-7). 그림 속 물방울(오른쪽 아래)은 코드 물방울과 겹치니 오려 낸다
    if (canArt) {
      const cid = 'tnclip' + (++clipN), cp = el('clipPath', { id: cid, clipPathUnits: 'userSpaceOnUse' }, can), ch = 120 / 1.226;
      el('rect', { x: -60, y: -50, width: .855 * 120, height: ch }, cp); el('rect', { x: -60, y: -50, width: 120, height: .55 * ch }, cp);
      canArt.setAttribute('clip-path', `url(#${cid})`);
    }
    if (!canArt) T.paper(can, [['rect', { x: -34, y: -24, width: 60, height: 44, rx: 8, fill: C.pine }], ['path', { d: 'M24 -10 L64 -34 L68 -26 L28 0 Z', fill: C.pine }], ['path', { d: 'M-34 -14 Q-60 -4 -34 12', stroke: C.pine, 'stroke-width': 7, fill: 'none' }]]);
    const mix = (a, b, k) => '#' + [0, 2, 4].map(o => Math.round(parseInt(a.substr(1 + o, 2), 16) * (1 - k) + parseInt(b.substr(1 + o, 2), 16) * k).toString(16).padStart(2, '0')).join('');
    const waterStep = i => {
      const s = .3 + i * (.7 / 6);
      turnip.body.style.transition = 'transform .45s cubic-bezier(.3,1.6,.5,1)';
      turnip.body.style.transform = `scale(${s / .3})`;
      if (bgp.art) bgp.skyR.setAttribute('opacity', (.6 * (1 - i / 6)).toFixed(2)); else bgp.skyR.style.fill = mix(C.spring, C.summer, i / 6);
      if (i === 3 && sprout) { showSprout(false); AudioFX.sfx('pop'); T.pop(vx(430), 300, '쑥쑥!', C.pine); } // 싹 → 순무 잎
      if (i % 2) {
        can.setAttribute('transform', canArt ? 'translate(352,208) rotate(28)' : 'translate(330,230) rotate(28)');
        can.animate([{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 900 });
        for (let d = 0; d < 5; d++) {
          const dr = el('image', { href: AS + ART.drop, x: (canArt ? 394 : 395) + d * 9 - 4.8, y: (canArt ? 240 : 290) - 7, width: 9.6, height: 14, preserveAspectRatio: 'none' }, T.fx); // 물방울 그림(411×600)
          dr.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(150px)', opacity: 0 }], { duration: 600, delay: d * 70 }).finished.then(() => dr.remove());
        }
        AudioFX.sfx('splash', .4) || AudioFX.splash();
      } else {
        if (bgp.art) {
          bgp.sun.setAttribute('r', 40 + i * 5);
          bgp.sun.animate([{ opacity: 0 }, { opacity: .8 }, { opacity: .35 }], { duration: 700, fill: 'forwards' });
        } else {
          bgp.sun.setAttribute('r', 44 + i * 6);
          bgp.sun.animate([{ opacity: 1 }, { opacity: .6 }, { opacity: 1 }], { duration: 500 });
        }
        T.tone([520, 780], .3, { type: 'sine', vol: .12 });
        T.pop(vx(150), 200, '반짝!', C.persimmon);
      }
    };
    // 저절로 (2026-10-19 톡 조작 정리)
    for (let i = 1; i <= 6; i++) { await waterStep(i); await sleep(700); }
    await sleep(600);
    turnip.body.style.transition = ''; turnip.body.style.transform = ''; turnip.setScale(1);
    await say('여름이 되었어요. 순무 잎이 할아버지 키만큼 자랐어요!');

    /* --- 3. 영차! 혼자서 (순무 로우앵글) --- */
    await T.sceneCard('영차!', () => {
      T.clear(); lowAngleBG(T);
      putTurnip(420, 480, 1.6);
      if (!bgFront(T, 'lowangle', 484)) T.paper(T.world, [['rect', { x: -300, y: 498, width: 1600, height: 300, fill: C.soil }]]);
      camSnap(500, 280, 1); see([[580, 736], [268, 572]], null, 0); // 세로: 순무 알뿌리(268~572)와 할아버지(580~736)
      put(cast.grandpa, 665, 500, 1, 'pull'); // 순무 잎을 꽉 잡은 그림 — 앞 장면(텃밭, 크기 1)과 같은 크기, 두 손이 오른쪽 잎 끝에 닿게 (2026-11-02 그림·대사 맞춤: 옛 .7 은 작아 보이고 손이 잎에 안 닿았다)
    }, cast.grandpa.pos);
    const pullGrandpa = i => {
      chorus(T, 1); wobble();
      cast.grandpa.pose(POSE.pull(18)); setTimeout(() => cast.grandpa.pose(POSE.stand()), 260);
      T.pop(vx(i % 2 ? 700 : 560), 300, '영차!', C.bean);
    };
    await ask('할아버지가 순무 잎을 꽉 잡았어요. 톡 눌러서 영차!', () => T.tap(cast.grandpa.pos, { prompt: '할아버지를 톡 눌러서 영차!' })); // 한 번 누르면 나머지는 저절로 (2026-10-19)
    for (let i = 1; i <= 5; i++) { await pullGrandpa(i); await sleep(420); }
    await sleep(300);
    await say('순무는 꿈쩍도 안 해요.');
    sfx('whistle_down', .7); // 넘어지는 동안 휘리릭, 쿵은 그 뒤
    cast.grandpa.sitDown();
    see([boxOf(cast.grandpa, 770)], [[268, 572]], 700, { skip: [cast.grandpa] }); // 세로: 엉덩방아 찧는 자리(오른쪽)로 따라간다
    await cast.grandpa.move(770, 500, 350, 'ease-out'); await sleep(500);
    await sleep(P() ? 300 : 0); // 세로: 시점이 다 온 뒤에 쿵 (예전 화면 맞추기 0.3초와 같은 박자)
    stopAmb();
    thud(T); T.shake(); T.pop(cast.grandpa.x - 90, 340, '쿵!'); // 머리 왼쪽 위
    const st1 = stars(T, 770, 350); // (킥킥 기계음은 뺐다: 할아버지 "아이코!"와 겹침)
    await say('아이코! 할아버지가 엉덩방아를 찧었어요.');
    st1.remove();

    /* --- 4. 할머니~! (오두막 문 앞 → 텃밭) --- */
    let door;
    const GPX = 720, GMX = 560, DGY = 450, DS = .8; // 새 그림은 문이 작다(높이 121) → 사람도 줄여 앞마당에 세운다. 세로도 같은 자리(2026-12-08)
    await T.sceneCard('할머니~!', () => {
      T.clear(); door = doorBG(T);
      put(cast.grandpa, GPX, DGY, DS, 'stand');
      camSnap(500, 280, 1);
      see([cast.grandpa, [DOOR.x0 - 12, DOOR.x1 + 12]], null, 0); // 세로: 부르는 할아버지와 할머니가 나올 문이 함께 보이게
    }, cast.grandpa.pos);
    await say('혼자서는 안 되겠어요. 할아버지가 할머니를 불러요!');
    cast.grandpa.hop(20);
    T.pop(vx(620), 230, '할머니~!', C.bean); voiceLine('call_grandma');
    await sleep(600);
    AudioFX.sfx('door');
    door.style.transform = 'scaleX(.15)';
    if (bgOK.door !== false && BG.door) {
      // 그림: 문간(발끝 y=370)에 문보다 작게 나타나서, 앞마당으로 달려 나오며 커진다
      put(cast.grandma, (DOOR.x0 + DOOR.x1) / 2, DOOR.y1, .55, 'stand');
      cast.grandma.face('right');
      await sleep(400);
      const g = cast.grandma, from = `translate(${g.x}px,${g.y}px) scale(${-.55},.55)`, to = `translate(${GMX}px,${DGY}px) scale(${-DS},${DS})`;
      g.pos.removeAttribute('transform');
      await T.anim(g.pos, [{ transform: from }, { transform: to }], { duration: 900, easing: 'ease-in-out' });
      g.pos.style.transform = ''; g.scale = DS; g.place(GMX, DGY);
    } else {
      put(cast.grandma, 330, DGY, DS);
      T.world.insertBefore(cast.grandma.pos, T.world.firstChild);
      await sleep(400);
      cast.grandma.face('right'); // 2026-10-20 문 그림이 없을 때도 오른쪽(할아버지 쪽)을 보고 달려온다
      await cast.grandma.move(GMX, DGY, 900);
    }
    await say('할머니가 달려왔어요. "같이 해 봐요!"');
    await T.sceneCard(null, () => sideView(2), cast.grandma.pos);
    await pullRound(2, 12, '순무를 톡 눌러서 영차!', '할머니가 할아버지 허리를 잡고, 톡! 영차!');
    await say('순무가 한 뼘 올라왔어요! 그래도 안 뽑혀요.');

    /* --- 5. 손녀 (텃밭 옆 모습, 줄이 길어짐) --- */
    await T.sceneCard('손녀', () => sideView(2), cast.grandma.pos);
    const q5 = '할머니가 가족을 한 명 더 부르려고 해요. 손녀는 어디 있을까요?';
    await callChoice('girl', 'cow', { q: q5, okSound: () => T.tone([660, 880], .2, { type: 'triangle', vol: .14 }), noSound: () => moo(T),
      where: '음매~ 소는 풀을 먹고 있대요. 사람 친구를 먼저 불러요!', who: '손녀예요! 반짝이는 친구를 눌러 봐요!' });
    /* 2026-11-24 흐름 수정: 고른 뒤 할머니가 먼저 "손녀야~!" 부르고(녹음 첫 조각 1.3초), 그 부름을 듣고 손녀가 달려와 허리를 잡는다.
       예전에는 손녀가 먼저 와서 자리를 잡은 뒤에 부르는 소리가 나왔다. 같은 녹음 한 줄을 쓰고 움직임만 대사 안으로 옮겼다 */
    put(cast.girl, 1080);
    cast.girl.look('pull'); const girlBox = boxOf(cast.girl, LINE_X[2]); cast.girl.look('stand');
    see([cast.grandma, girlBox], [BULB()], 900, LN); // 세로: 부르는 할머니와 손녀가 와서 붙을 자리
    T.pop(vx(cast.grandma.x + 10), 200, '손녀야~!', C.bean);
    await Promise.all([say('"손녀야~!" 손녀가 할머니 허리를 잡았어요. 영차!'), (async () => {
      await sleep(1300);
      await cast.girl.move(LINE_X[2], GROUND, 900);
      cast.girl.look('pull'); cast.girl.pose(POSE.pull(4));
    })()]);
    await pullRound(3, 12, '순무를 톡 눌러서 영차!');
    await say('조금 더 올라왔어요! 누가 더 도와줄까요?');

    /* --- 6. 멍멍! (울타리 너머 강아지 눈높이) --- */
    await T.sceneCard('멍멍!', () => {
      T.clear(); fenceBG(T);
      put(cast.dog, 520, 510, 1.8, 'jump');
      if (artUrl('bush')) pic(T, T.world, 'bush', 270, 315, 500, 500 * 414 / 520); // 덤불 그림(세이지 세 겹): 강아지 머리까지 다 가린다
      else if (bgOK.fence !== false && BG.fence) { // 그림 배경: 덤불도 배경 그림의 세이지 초록 세 겹으로 오린 종이처럼 (뒤 진하게 → 앞 연하게)
        const bushG = T.el('g', {}, T.world);
        T.paper(bushG, [[ 'circle', { cx: 430, cy: 470, r: 92, fill: '#4F6B4C' }], ['circle', { cx: 560, cy: 440, r: 112, fill: '#4F6B4C' }], ['circle', { cx: 680, cy: 478, r: 84, fill: '#4F6B4C' }], ['rect', { x: 338, y: 470, width: 430, height: 160, fill: '#4F6B4C' }]]);
        T.paper(bushG, [['circle', { cx: 400, cy: 510, r: 70, fill: '#6D8A62' }], ['circle', { cx: 500, cy: 486, r: 84, fill: '#6D8A62' }], ['circle', { cx: 620, cy: 492, r: 82, fill: '#6D8A62' }], ['circle', { cx: 715, cy: 520, r: 60, fill: '#6D8A62' }], ['rect', { x: 330, y: 520, width: 445, height: 110, fill: '#6D8A62' }]]);
        T.paper(bushG, [['circle', { cx: 450, cy: 545, r: 52, fill: '#93AB80' }], ['circle', { cx: 548, cy: 530, r: 60, fill: '#93AB80' }], ['circle', { cx: 650, cy: 546, r: 54, fill: '#93AB80' }], ['rect', { x: 398, y: 545, width: 305, height: 90, fill: '#93AB80' }]]);
      } else T.paper(T.world, [['circle', { cx: 440, cy: 470, r: 90, fill: C.pine }], ['circle', { cx: 560, cy: 450, r: 110, fill: C.leaf }], ['circle', { cx: 670, cy: 480, r: 80, fill: C.pine }], ['rect', { x: 300, y: 500, width: 480, height: 80, fill: C.leaf }]]);
      camSnap(500, 280, 1);
      see([cast.dog], [[270, 770]], 0); // 세로: 덤불(270~770)과 그 뒤 강아지
    });
    const bush = T.world.lastChild;
    const rustle = () => bush.animate([{ translate: '0 0' }, { translate: '-6px 0' }, { translate: '6px 0' }, { translate: '0 0' }], { duration: 400, iterations: 2 });
    rustle(); bark(T);
    const q6 = '덤불 뒤에서 멍멍! 누구일까요?';
    await callChoice('dog', 'cat', { q: q6, okSound: () => bark(T), noSound: () => { meow(T); setTimeout(() => { rustle(); bark(T); }, 900); },
      where: '멍멍 하고 우는 친구는 누굴까? 다시 들어 봐요.', who: '강아지예요! 반짝이는 친구를 눌러 봐요!' });
    T.world.appendChild(cast.dog.pos);
    if (cast.dog.art) cast.dog.face('right'); // 오른쪽으로 뛰어나온다
    see([boxOf(cast.dog, 840)], [[270, 770]], 800, { skip: [cast.dog] }); // 세로: 내려앉는 풀밭 쪽으로 따라간다(자리는 가로와 같다)
    await cast.dog.move(680, 300, 400, 'ease-out');
    await cast.dog.move(840, 540, 400, 'ease-in');
    cast.dog.hop(30);
    await say('강아지가 뛰어나왔어요. "나도 도울게요!"');
    await T.sceneCard(null, () => sideView(4), cast.dog.pos);
    T.pop(vx(560), 330, '꼭!', C.bean);
    await say('강아지가 손녀 치마를 꼭 붙잡았어요. 영차!');
    await pullRound(4, 12, '순무를 톡 눌러서 영차!');

    /* --- 7. 야옹! (헛간 지붕 로우앵글) --- */
    await T.sceneCard('야옹!', () => {
      T.clear(); barnBG(T);
      if (bgOK.barn !== false && BG.barn) { put(cast.cat, 655, 129, 1.2, 'sit'); cast.cat.pose('translate(0px,0px) rotate(14deg) scale(1,1)'); } // 그림(2026-10-21 다시 쟀다): 지붕 윗선이 환기탑 오른쪽에서 y = 129 + .425 (x - 666) 으로 내려간다 → 그 선 위에 엉덩이, 비탈을 따라 살짝 기울인다
      else put(cast.cat, 700, 242, 1.9);
      cast.cat.lean.style.filter = 'brightness(.15)';
      camSnap(500, 280, 1);
      see([cast.cat, [596, 700]], null, 0); // 세로: 지붕 위 고양이와 내려앉을 풀밭(640)
    });
    meow(T);
    const q7 = '헛간 지붕에서 야옹! 누구일까요?';
    await callChoice('cat', 'pig', { q: q7, okSound: () => meow(T), noSound: () => { oink(T); setTimeout(() => meow(T), 900); },
      where: '야옹 하고 우는 친구는 누굴까? 다시 들어 봐요.', who: '고양이예요! 반짝이는 친구를 눌러 봐요!' });
    cast.cat.lean.style.transition = 'transform .28s ease-out, filter .6s';
    cast.cat.lean.style.filter = '';
    await cast.cat.hop(40);
    const catDown = (async () => { // 지붕 끝에서 풀밭으로 폴짝 뛰어내린다
      cast.cat.look('jump'); cast.cat.pose(POSE.stand()); // 뛰는 동안만 뛰기 그림
      await cast.cat.move(700, 300, 320, 'ease-out');
      await cast.cat.move(640, 480, 380, 'ease-in');
      cast.cat.look('stand'); // 내려앉으면 서기 그림
      await cast.cat.hop(16, 260);
    })();
    await say('고양이가 지붕에서 폴짝 내려왔어요.');
    await catDown;
    cast.cat.lean.style.transition = 'transform .28s ease-out';
    await T.sceneCard(null, () => sideView(5), cast.cat.pos);
    // 째려보기: 강아지는 뒤(고양이 쪽)로 돌아보고, 고양이는 아직 꼬리를 안 잡고 서서 강아지를 본다 (2026-11-02 그림·대사 맞춤)
    cast.dog.face('right'); cast.cat.look('stand'); cast.cat.pose(POSE.stand()); cast.cat.place(cast.cat.x + 45, cast.cat.y); // 얼굴이 겹치지 않게 한 걸음 떨어져서
    see([cast.dog, cast.cat], line.slice(0, 5), 0, LN); // 세로: 째려보는 둘이 꼭 보이고 남는 폭은 줄 앞쪽으로
    await say('어? 강아지랑 고양이가 서로 째려봐요.');
    sfx('comic_brass', .6);
    const glare = artUrl('cut_glare') && T.cutImage([{ src: artUrl('cut_glare'), hold: 2200 }], { hold: 2200, onShow: () => voiceLine('cut_glare', 300) });
    await (glare || T.cut(svg => {
      const dogG = T.el('g', { transform: 'translate(70,262) scale(-2.3,2.3)' }, svg); DRAW.dog(T, dogG);
      const catG = T.el('g', { transform: 'translate(350,262) scale(2.5)' }, svg); DRAW.cat(T, catG);
      T.el('path', { d: 'M226 96 L212 116 L230 124 L214 146 L232 154 L218 176', stroke: '#FFD54F', 'stroke-width': 7, fill: 'none', 'stroke-linejoin': 'round' }, svg);
      T.el('text', { x: 200, y: 60, 'text-anchor': 'middle', 'font-size': 56, fill: C.bean, stroke: '#fff', 'stroke-width': 8, 'paint-order': 'stroke', 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: T.tr('째릿!') }, svg);
      voiceLine('cut_glare', 300);
    }, { hold: 2200 }));
    cast.cat.place(cast.cat.x - 45, cast.cat.y); cast.dog.face('left'); cast.cat.look('pull'); cast.cat.pose(POSE.pull(4)); // 다시 줄을 서서 꼬리를 잡는다
    await say('"흥, 알았어!" 그래도 고양이가 강아지 꼬리를 꼭 잡았어요.');
    await pullRound(5, 10, '순무를 톡 눌러서 영차!');

    /* --- 8. 아주 작은 생쥐 (생쥐 눈높이) --- */
    for (let k = 0; k < 5; k++) line[k].sitDown();
    see(line.slice(0, 5), null, 900, LN); // 세로: 순무 쪽에서 주저앉은 다섯으로
    await sleep(450);
    await say('휴우, 모두 지쳐서 털썩 주저앉았어요.');
    await T.sceneCard('아주 작은 생쥐', () => {
      T.clear(); mouseBG(T);
      if (bgOK.mouse !== false && BG.mouse) { put(cast.mouse, 487, 452, 2.1); bgFront(T, 'mouse', 397); mouseClip(true); } // 쥐구멍(아치 입구 x 453~520, y 360~397)에서 머리만 빼꼼
      else {
        put(cast.mouse, 520, 540, 3);
        T.paper(T.world, [['path', { d: 'M380 482 Q520 468 660 482 L700 600 L340 600 Z', fill: C.soil }]]);
      }
      camSnap(500, 280, 1);
      see([[440, 560]], [[600, 690]], 0); // 세로: 쥐구멍(453~520)과 생쥐가 달려 나올 자리(640)
    });
    squeak(T);
    padHit(T, cast.mouse.pos);
    await ask('흙구멍에서 찍찍 소리가 나요. 톡 눌러 봐요!', () => T.tap(cast.mouse.pos, { prompt: '흙구멍의 생쥐를 톡!' }));
    mouseClip(false); squeak(T);
    cast.mouse.face('right'); // 2026-10-20 쪼르르 달려 나올 때 오른쪽을 본다 (왼쪽을 보고 오른쪽으로 걷지 않게)
    T.world.appendChild(cast.mouse.pos);
    await cast.mouse.move(560, 360, 300, 'ease-out');
    await cast.mouse.move(640, 520, 300, 'ease-in');
    T.pop(vx(640), 300, '찍찍!', C.bark); voiceLine('squeak_mouse');
    await say('아주 작은 생쥐가 쪼르르 나왔어요.');
    await T.sceneCard(null, () => {
      sideView(5); for (let k = 0; k < 5; k++) line[k].sitDown();
      put(cast.mouse, 1060);
      see([cast.cat, boxOf(cast.mouse, LINE_X[5])], line.slice(0, 5), 0, LN); // 세로: 생쥐가 와서 설 줄 끝이 꼭 보이고 남는 폭은 앉은 줄 쪽으로
    }, cast.cat.pos);
    await cast.mouse.move(LINE_X[5], GROUND, 700);
    await say('"너무 작아서 안 될 거야~"');
    giggle(T);
    for (let k = 0; k < 5; k++) setTimeout(() => line[k].hop(16, 300), k * 90);
    T.pop(vx(440), 220, '하하하!', C.persimmon);
    await sleep(800);
    cast.mouse.hop(40);
    await say('"나도 할래요!" 생쥐가 고양이 꼬리를 꼭 잡았어요.');
    for (let k = 0; k < 5; k++) line[k].standUp();
    cast.mouse.look('pull'); cast.mouse.pose(POSE.pull(4));
    await sleep(400);

    /* --- 9. 쑥! (다 함께 톡톡) --- */
    lbFade(T, 'garden'); // 해 질 녘 라이트박스: 마지막 당기기
    const heaveStep = i => {
      const p = i / 4;
      line.forEach(a => a.pose(POSE.pull(6 + p * 20)));
      turnip.place(TX, GROUND - rise - p * 22);
      chorus(T, 6); wobble(); T.pop(vx(460), 170, i % 2 ? '영~' : '차!', C.bean);
    };
    // 한 번 톡 하면 네 번의 영차가 저절로 (2026-11-24 아스트라)
    await ask('순무를 톡 눌러 봐요. 다 함께 영차!', () => { see([BULB()], line, 1000, LN); return T.tap(turnip.pos, { prompt: '순무를 톡 눌러 봐요. 다 함께 영차!' }); }); // 세로: 누를 순무가 보이게
    if (lineWide(6)) see(lineEnd(6), line, 1700, LN); // 세로: 여섯이 당기는 동안 순무에서 줄 끝 생쥐까지 훑는다
    for (let i = 1; i <= 4; i++) { heaveStep(i); await sleep(500); }
    const cutTurnip = (svg, y, s, word) => {
      T.el('rect', { x: 0, y: 220, width: 400, height: 80, fill: C.soil }, svg);
      const tg = T.el('g', { transform: `translate(200,${y}) scale(${s})` }, svg); drawTurnip(T, tg);
      T.el('rect', { x: 0, y: 236, width: 400, height: 64, fill: C.soil, opacity: y > 180 ? 1 : 0 }, svg);
      T.el('text', { x: 200, y: 64, 'text-anchor': 'middle', 'font-size': 64, fill: C.bean, stroke: '#fff', 'stroke-width': 9, 'paint-order': 'stroke', 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: T.tr(word) }, svg);
    };
    voiceLine('cut_heave', 150);
    sfx('drumroll_crash', .8);
    await T.cut(svg => cutTurnip(svg, 230, .6, '영~'), { hold: 1100 });
    await T.cut(svg => cutTurnip(svg, 190, .6, '차~'), { hold: 1100 });
    // 쑥! 은 그림 컷(얼굴 없는 순무가 흙을 튀기며 쑥, 여섯이 벌렁) — 없으면 코드 컷
    await ((artUrl('cut_pop') && T.cutImage([{ src: artUrl('cut_pop'), sfx: () => { BGK.dip(2.2, .3); BGK.fx('el_turnip_pop', 1, () => AudioFX.pow()); }, hold: 2000 }], { hold: 2000 })) || T.cut(svg => cutTurnip(svg, 140, .6, '쑥!'), { hold: 1500, sfx: () => { BGK.dip(2.2, .3); BGK.fx('el_turnip_pop', 1, () => AudioFX.pow()); } }));
    /* 순무가 날아가고, 생쥐부터 할아버지까지 벌렁 도미노. 세로 화면도 가로와 같은 자리(줄 왼쪽 110)에 떨어지고, 시점이 줄 끝에서 순무 쪽으로 도미노를 따라간다 */
    const SPREAD = [0, 6, 16, 32, 46, 54];
    const landX = 110;
    see([LANDED, boxOf(line[0])], line, 1300, LN);
    T.world.appendChild(turnip.pos);
    turnip.pos.removeAttribute('transform');
    turnip.pos.animate([
      { transform: `translate(${TX}px,${GROUND - rise - 22}px) rotate(0deg)` },
      { transform: `translate(${landX + 50}px,150px) rotate(-40deg)` },
      { transform: `translate(${landX}px,372px) rotate(-80deg)` },
    ], { duration: 900, easing: 'ease-in-out', fill: 'forwards' });
    for (let k = 5; k >= 0; k--) {
      const a = line[k];
      a.look('fall'); a.pose(`translate(${SPREAD[k]}px,0px)`); // 넘어진 그림이 넓어서 뒤쪽일수록 조금씩 벌려 겹침을 줄인다
      AudioFX.sfx('bonk', .5) || T.tone([300 - k * 20, 120], .2, { type: 'triangle', vol: .15 });
      await sleep(200);
    }
    await sleep(300);
    thud(T); T.shake();
    T.pop(vx(520), 260, '벌렁!', C.persimmon); voiceLine('flop');
    await sleep(900);
    await say('쑥! 커다란 순무가 뽑혔어요! 모두 벌렁 넘어졌어요.');
    T.confetti();
    for (let k = 0; k < 6; k++) setTimeout(() => { line[k].look('cheer'); line[k].pose(`translate(${SPREAD[k]}px,0px)`); line[k].hop(26, 380); }, k * 110);
    see(line, null, 1000, LN); // 세로: 만세 하는 여섯(생쥐까지)
    await sleep(900);
    await say('작은 생쥐까지 모두 힘을 모았더니 뽑혔어요!');

    /* --- 10. 순무 잔치 (노을 식탁) --- */
    const FX = [110, 220, 330, 670, 780, 890];
    const SEAT_S = { grandpa: 1, grandma: 1, girl: 1.1, dog: 1.1, cat: 1.2, mouse: 1.5 };
    const seats = line.slice().sort(() => Math.random() - .5);
    let pot;
    await T.sceneCard('순무 잔치', () => {
      amb('pot_boil', .25, 4);
      T.clear(); feastBG(T);
      // 잔치 상: 그림(낮은 상, 520×162)이면 윗판이 솥 밑(y≈402)에 오게, 없으면 판+다리 도형
      const tbl = pic(T, T.world, 'table', 360, 376, 280, 280 / 2.346) || T.paper(T.world, [['rect', { x: 390, y: 400, width: 220, height: 20, rx: 6, fill: C.bark }], ['rect', { x: 410, y: 420, width: 16, height: 90, fill: C.bark }], ['rect', { x: 574, y: 420, width: 16, height: 90, fill: C.bark }]]);
      pot = artUrl('pot') ? el('g', {}, T.world) : T.paper(T.world, [['path', { d: 'M446 350 H554 Q556 400 500 402 Q444 400 446 350 Z', fill: C.ink }], ['rect', { x: 438, y: 342, width: 124, height: 12, rx: 6, fill: '#4a3a30' }], ['ellipse', { cx: 500, cy: 344, rx: 50, ry: 8, fill: C.snow }]]);
      pic(T, pot, 'pot', 430, 402 - 140 / 1.01, 140, 140 / 1.01); // 그림: 순무국 솥 (김은 그림 + 코드)
      el('rect', { x: 420, y: 300, width: 160, height: 110, fill: '#fff', opacity: 0 }, pot);
      /* 세로 화면도 가로와 같은 자리(2026-12-08): 예전 세로 전용 두 줄 배치(뒷줄이 상 뒤 언덕 높이에 떠 보였다)는 없앴다.
         상 왼쪽 셋에서 시작해 첫 대사 동안 솥으로, 차례 맞히기 안내 때 오른쪽 셋으로 시점을 옮겨 여섯을 다 보여 준다 */
      seats.forEach((a, i) => { put(a, FX[i], 510, SEAT_S[a.key], a.key === 'cat' ? 'sit' : null); if (i < 3) a.face('right'); });
      seatsNow = seats;
      camSnap(500, 280, 1);
      see(seatSide(0), null, 0);
    });
    const steam = setInterval(() => { const s = el('circle', { cx: 480 + Math.random() * 40, cy: 330, r: 8, fill: C.snow, opacity: .7 }, T.fx); s.animate([{ transform: 'translateY(0)', opacity: .7 }, { transform: 'translateY(-60px)', opacity: 0 }], { duration: 1400 }).finished.then(() => s.remove()); }, 400);
    see([POT], [seats[2], seats[3]], 1500); // 세로: 왼쪽 셋 → 솥
    await say('맛있는 순무국을 끓였어요.');
    /* 차례대로 톡 (order): 틀리면 "나는 다음이야~" 하고 다음 차례가 반짝인다.
       세로 화면은 여섯이 한 화면에 다 안 들어온다 → 고르기는 화면 아래 카드로 하고(엔진 #choiceTray, 5장 넘으면 두 줄: trayFit), 시점은 방금 맞힌 인물 쪽 자리(왼쪽 셋·오른쪽 셋)에 둔다 */
    const done = new Set();
    for (let k = 0; k < 6; k++) {
      const good = line[k];
      const q = k === 0 ? '맨 처음은 누구였지?' : `${josa(line[k - 1].name, '이/가')} 잡은 다음은 누구?`;
      const opts = line.filter(a => !done.has(a)).map(a => ({ el: a.pos, ok: a === good, onWrong: async () => {
        seeSeat(a, 700); // 세로: "나는 다음이야~" 하는 인물 쪽으로
        a.hop(24, 360);
        await say(`${a.name}: "나는 다음이야~"`);
        good.pos.style.filter = 'url(#hintGlow)';
        good.pos.animate([{ translate: '0 0' }, { translate: '0 -12px' }, { translate: '0 0' }], { duration: 900, iterations: 3 });
        seeSeat(good, 900); // 세로: 반짝이는 다음 차례 쪽으로
      } }));
      /* 세로: 무대 속 인물도 그대로 눌린다 → 누르는 자리를 키운다(옆 자리와 겹치지 않게 자리 간격 110 안에서, 최대 88px). 장면 카드가 막 걷힌 직후엔 화면 배율이 바뀌는 중일 수 있어 1초 뒤 한 번 더 잰다 */
      const unpad = () => line.forEach(a => { if (a.pos.__pad) { a.pos.__pad.remove(); a.pos.__pad = null; } });
      const pad = () => { if (P()) opts.forEach(o => { try { const m = o.el.parentNode.getScreenCTM(); padHit(T, o.el, Math.min(88, 106 * Math.hypot(m.a, m.b))); } catch (e) { /* 그대로 */ } }); };
      let padT = 0;
      if (k === 0) see(seatSide(1), null, 1500); // 세로: 솥 → 오른쪽 셋 (첫 안내 동안 여섯을 다 보여 준다)
      /* 아래 카드는 인물 그림 상자로 만든다 → 넓힌 누르는 자리(투명 사각)는 카드가 만들어진 뒤에 붙여야 카드 속 그림이 작아지지 않는다 */
      await ask(k === 0 ? '누가 먼저 순무를 잡았지? 차례대로 톡 눌러 봐요!' : q, () => { unpad(); const r = T.choose(opts, { prompt: q, who: `${josa(good.name, '이에요/예요')}! 반짝이는 친구를 눌러 봐요!` }); pad(); padT = setTimeout(pad, 1000); return r; });
      clearTimeout(padT);
      done.add(good);
      good.pos.style.filter = '';
      await seeSeat(good, 800); // 세로: 맞힌 인물이 있는 쪽으로 옮긴 뒤에 폴짝·번호표 (같은 쪽이면 그대로)
      good.hop(30, 400);
      const ty = good.y - good.h * good.scale - 34;
      const tag = T.paper(T.fx, [['circle', { cx: good.x, cy: ty, r: 22, fill: C.cream, stroke: C.gold, 'stroke-width': 4 }]]);
      el('text', { x: good.x, y: ty + 9, 'text-anchor': 'middle', 'font-size': 26, fill: C.bean, 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: k + 1 }, tag);
      T.tone(392 + k * 60, .25, { type: 'triangle', vol: .16 });
    }
    await say('와! 할아버지, 할머니, 손녀, 강아지, 고양이, 생쥐! 차례를 다 기억했어요.');
    [...T.fx.children].forEach(n => n.remove());
    line.forEach(a => { if (a.pos.__pad) { a.pos.__pad.remove(); a.pos.__pad = null; } });

    /* 한 그릇씩 톡 나눠 주기 (counter: 여섯 그릇 · 여섯 명) */
    const ui = el('g', {}, document.getElementById('stage'));
    const dots = [0, 1, 2, 3, 4, 5].map(i => el('circle', { cx: 380 + i * 48, cy: 118, r: 17, fill: C.cream, stroke: C.gold, 'stroke-width': 5 }, ui));
    const NUM = ['하나', '둘', '셋', '넷', '다섯', '여섯'];
    padHit(T, pot);
    const soupStep = i => {
      const a = line[i - 1];
      const bowl = T.el('g', {}, T.world);
      if (!pic(T, bowl, 'soup_bowl', -25, -17, 50, 50 * 119 / 153)) T.paper(bowl, [['path', { d: 'M-22 -8 H22 Q20 14 0 15 Q-20 14 -22 -8 Z', fill: C.snow }], ['ellipse', { cx: 0, cy: -8, rx: 22, ry: 5, fill: C.amber }]]);
      const ty = a.y - a.h * a.scale * .55;
      bowl.animate([{ transform: 'translate(500px,330px)' }, { transform: `translate(${(500 + a.x) / 2}px,200px)` }, { transform: `translate(${a.x}px,${ty}px)` }], { duration: 600, easing: 'ease-in-out', fill: 'forwards' });
      dots[i - 1].setAttribute('fill', C.persimmon);
      T.tone(523 + i * 40, .2, { type: 'triangle', vol: .16 });
      setTimeout(() => { a.hop(20, 300); T.pop(vx(a.x, 60), a.y - a.h * a.scale - 90, NUM[i - 1], C.pine); }, 600); // 머리 위 (얼굴을 가리지 않게). 세로: 화면 밖 인물의 숫자는 그쪽 화면 끝에
    };
    // 한 번 톡 하면 여섯 그릇이 차례로 저절로 (2026-11-24 아스트라)
    await ask('냄비를 톡 눌러 봐요. 여섯 친구의 그릇에 순무국을 담아요!', () => { see([POT], [seats[2], seats[3]], 900); return T.tap(pot, { prompt: '냄비를 톡 눌러 봐요!' }); }); // 세로: 누를 냄비가 보이게
    for (let i = 1; i <= 6; i++) { soupStep(i); await sleep(750); }
    T.finale();
    await sleep(1200);
    seeAll(); // 세로: 한 그릇씩 든 여섯을 왼쪽부터 오른쪽까지 훑는다(대사는 기다리지 않는다)
    await say('여섯 그릇, 여섯 명! 딱 맞아요.');
    see([POT], [seats[2], seats[3]], 1300); // 세로: 솥과 상으로 돌아와 끝
    line.forEach((a, i) => setTimeout(() => { a.hop(18, 320); T.tone(440 + i * 30, .12, { type: 'triangle', vol: .1 }); }, i * 150));
    T.pop(500, 230, '냠냠!', C.persimmon);
    T.confetti(); AudioFX.sfx('bell', .5); finaleMusic(); // 맨 끝 축하 음악(2026-10-31 사용자)
    lbFade(T, 'feast'); // 잔치 밤 라이트박스
    await say('모두 함께 맛있게 먹었답니다.');
    await finaleWait(); stopAmb();
    clearInterval(steam); ui.remove(); BGK.off(1.5);
    return '작은 힘도 모이면 커다란 힘이 돼요!';
  }

  /* ================= 세로 화면 도우미 (이 동화 안에서만) =================
     세로 화면은 무대 양옆이 잘린다(보이는 폭 = T.viewWidth(), 폰에서 약 500).
     2026-12-08: 누를 대상을 화면에 맞추려고 카메라를 옮기거나 물러서던(줌아웃) 자동 보정은 없앴다. 시점은 run 안의 see 가 사건마다 옮긴다.
     여기에는 화면 고정 배지를 보이는 폭 안에 놓는 fitRow 만 남긴다. 가로 화면(보이는 폭 1000)에서는 아무것도 하지 않는다. */
  function portraitGuard(api) {
    const T = Object.create(api);
    const portrait = () => api.viewWidth() < 990;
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
    return T;
  }

  Tale.mount({ title: '커다란 순무', subtitle: '다 함께 영차!', read: true, run: T => run(portraitGuard(Tale.api)) });
})();
