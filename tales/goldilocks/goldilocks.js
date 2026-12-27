/* 골디락스와 곰 세 마리 — 임시 도형(그레이박스) 버전. 기획: TALES_PLAN_2.md §1 (결정: 순화안 — 사과하고 화해)
   빈 곰 집에 들어간 골디락스가 죽·의자·침대를 하나씩 맛보고 앉아 보고 누워 본다.
   곰 가족이 돌아오자 아이가 크기대로 주인을 찾아 주고, 끝에 골디락스가 사과하고 아기 곰과 의자를 함께 고친다.
   학습: 크다·중간·작다(1 : 0.72 : 0.5 고정) · 일대일 짝짓기 · 뜨겁다/차갑다/딱 좋다 · "미안해요"
   웃음 컷: 앗 뜨거 혀 · 부르르 · 뿌지직 엉덩방아 · 치마 걸림 */
(() => {
  const C = { pine: '#3F6B4F', leaf: '#6E9A5B', cream: '#F6ECD8', gold: '#D9A94E', bark: '#6B4A32', bean: '#A93B32',
    indigo: '#1F2A56', persimmon: '#E8703A', amber: '#F2B366', snow: '#F4F6FA', ink: '#2E241C', pink: '#E8A0A0',
    skin: '#EDC9A0', log: '#B98A5E', logLine: '#8E6240', floor: '#8A6440', porridge: '#E9CFA0', tear: '#6FA8C8' };
  const SIZE = [1, .72, .5]; // 큰 · 중간 · 작은 — 곰·그릇·의자·침대 모두 같은 비율
  const SNAME = ['큰', '중간', '작은'];

  /* ================= 페이퍼아트 그림 (assets/v3w/gl_*.webp) =================
     null이거나 파일을 못 불러오면 그 자리는 아래 임시 도형(그레이박스)으로 그린다. 새 그림이 나오면 여기 한 줄만 바꾸면 된다.
     크기 비율(1 : .72 : .5)은 그림이 아니라 코드(SIZE)가 정한다 — 곰·그릇·의자·침대 그림은 모두 같은 기준 크기로 맞춰 두었다.
     - goldi_*: 머리카락 폭을 같게 맞춘 자세들 (걷기 그림은 꽃다발을 든다 → 꽃 따기는 그림 꽃다발로)
     - goldi_lie / goldi_lie_sleep: 누운 그림을 시계 방향으로 돌린 것(위에서 본 침대). *_sleep은 뜬 눈을 감은 눈으로 칠한 것
     - goldi_side / goldi_side_sleep: 누운 그림 그대로(옆에서 본 아기 곰 침대)
     - bowl / bowl_empty: 그림 속 김은 지우고(김은 코드가 그린다) 빈 그릇은 죽 자리를 그릇 안쪽 색으로
     - chair_small_back·seat·legL·legR: 작은 의자를 네 조각으로 (뿌지직 → 와르르, 고치기)
     - bed_*_blanket: 이불만 오린 한 장 (골디락스가 침대와 이불 사이에 눕는다)
     - bed_small: 다시 뽑은 그림(큰·중간 침대처럼 위에서 본 모습). 침대·이불과 별도로 바닥만 넣는다.
     - cut_crack: 의자 등판에 붙은 눈·볼을 지운 것. 치마 걸림 컷은 코드 그림 그대로 */
  const AS = '../../assets/';
  /* 화려한 다층 재기획(VISUAL_PLAN.md, 2026-10-23): 부엌·집 앞·침대 옆은 v2, 숲길은 새벽 라이트박스(통나무집 자리 그대로라 집 클립도 그대로),
     곰 가족이 돌아오는 첫 줄은 해 질 녘 집 앞 라이트박스(door_dusk). 집·문·창·난로·창문 자리는 옛 그림과 겹쳐 같음. 세기·고르기 장면(식탁·거실·침대 위)은 그대로 */
  const BG = { kitchen: 'v3w/gl_bg_kitchen_v2.webp', forest: 'v3w/gl_lb_forest_dawn.webp', door: 'v3w/gl_bg_door_v2.webp', door_dusk: 'v3w/gl_lb_door_dusk.webp', table: 'v3w/gl_bg_table.webp',
    living: 'v3w/gl_bg_living.webp', bed_top: 'v3w/gl_bg_bed_floor.webp', bed_side: 'v3w/gl_bg_bed_side_v2.webp' };
  const ART = {};
  ['goldi_walk', 'goldi_walk_empty', 'goldi_pick', 'goldi_tongue', 'goldi_sorry', 'goldi_surprised', 'goldi_sit', 'goldi_side', 'goldi_side_sleep', 'goldi_lie', 'goldi_lie_sleep',
    'bear_dad', 'bear_mom', 'bear_baby', 'bear_baby_cry', 'bowl', 'bowl_empty', 'chair_big', 'chair_mid', 'chair_small',
    'chair_small_back', 'chair_small_seat', 'chair_small_legL', 'chair_small_legR',
    'bed_big', 'bed_big_blanket', 'bed_mid', 'bed_mid_blanket', 'bed_small', 'bed_small_blanket',
    'cut_hot', 'cut_cold', 'cut_crack', 'cut_eyes',
    'bed_side_small', 'bed_side_blanket', 'bowl_top', 'bowl_top_empty', 'table_front', 'table', 'bear_paw', 'hammer', 'cut_skirt'].forEach(k => { ART[k] = `v3w/gl_${k}.webp`; });
  ART.cut_eyes = 'v3w/gl_cut_eyes2.webp';   // 다시 뽑은 눈 마주침 컷: 무대 순서(골디락스 · 아기 · 엄마 · 아빠)
  ART.flower_g = 'v3w/fc_flower.webp';      // 숲길 바닥에 핀 꽃 (따러 허리를 숙인다)
  ART.butterfly = 'v3w/fc_butterfly.webp';  // 숲길 나비는 여우와 두루미 그림을 작게
  /* 2026-10-29 코드 도형 → 그림: 김·얼음·방석·어질 별 */
  ART.steam = 'v3w/gl_steam.webp'; ART.ice = 'v3w/gl_ice.webp'; ART.cushion = 'v3w/gl_cushion.webp'; ART.dizzy = 'v3w/cm_dizzy_stars.webp';
  const artOK = {}, bgOK = {};
  const artUrl = k => (ART[k] && artOK[k] !== false ? AS + ART[k] : null);
  const bgUrl = k => (BG[k] && bgOK[k] !== false ? AS + BG[k] : null);
  /* 그림 상자 [x, y, w, h] (발끝·바닥 가운데 0,0, 무대 단위) — 변환 스크립트 conv_gl.py */
  const BOX = {
    goldi_walk: [-46.6, -152.5, 94.7, 152.5], goldi_walk_empty: [-33.8, -155.4, 96.5, 155.4], goldi_pick: [-46.7, -131.5, 120.3, 131.5], goldi_tongue: [-49.1, -159, 99, 159], goldi_sorry: [-46.4, -152.9, 95, 152.9],
    goldi_surprised: [-49.3, -142.8, 97.6, 142.8], goldi_sit: [-41.9, -151.1, 94.7, 151.1],
    goldi_side: [-165, -111.4, 172.7, 111.4], goldi_side_sleep: [-165, -104.4, 164.3, 104.4], // 옆 침대: 머리 왼쪽(베개), 머리 지름 93에 맞춤
    goldi_lie: [-45.9, -146.5, 91.8, 146.5], goldi_lie_sleep: [-46.7, -149.8, 93.2, 149.8],
    flower_g: [-17, -52, 34, 52],
    bear_dad: [-84.6, -225, 169.1, 225], bear_mom: [-84.4, -225, 168.9, 225], bear_baby: [-84.5, -225, 169.1, 225], bear_baby_cry: [-84.7, -225, 169.4, 225], // 새 그림은 높이 기준 225로 맞춤(폭은 그림 비율대로)
    bowl: [-85, -175, 170, 175], bowl_empty: [-76.8, -124.5, 153.5, 124.5], // 새 그릇 그림: 몸통 폭 170 기준(그림 속 김은 clipPath로 잘라 낸다), 빈 그릇은 다른 그림이라 조금 작게
    chair_big: [-88.6, -290, 177.2, 290], chair_mid: [-95.6, -290, 191.3, 290], chair_small: [-92.6, -290, 185.1, 290],
    bed_big: [-92.9, -261.5, 185.7, 261.5], bed_mid: [-78.7, -205.3, 157.4, 205.3], bed_small: [-82.5, -260, 164.9, 260], // 작은 침대: 큰 침대 그림 높이에 맞춤 (중간 침대보다 확실히 작게)
  };
  /* 작은 의자 네 조각: 조각마다 그림 크기가 달라(원본 의자 383×600 기준) 조립된 의자 위치에 맞게 따로 상자를 계산한다 */
  (() => {
    const K = 290 / 600, cx = 191.5;
    [['back', 397, 274, .894, 5, 0], ['seat', 397, 191, .965, 0, 224], ['legL', 397, 540, .55, 15, 303], ['legR', 324, 600, .55, 205, 270]].forEach(([k, pw, ph, sc, ox, oy]) => {
      BOX['chair_small_' + k] = [(ox - cx) * K, (oy - 600) * K, pw * sc * K, ph * sc * K];
    });
  })();
  const CHAIR_SEAT = [153, 185, 168];                        // 앉는 자리 높이 (기준 크기)
  /* 침대: 베개 가운데 x · 이불 윗단 y (기준 크기). 그림 폭 200 × 1.5 (세로 화면도 같은 크기) */
  const BED_PILLOW = { big: [-1.2, -172], mid: [2.5, -142.8], small: [.6, -177.3] };
  const GOLDI_BED = 1; // 서 있을 때와 누웠을 때 모두 머리 지름 93. 베개를 기준으로 눕힌다.
  const BOWL_RIM = () => (artUrl('bowl') ? 112 : 80);
  const TOPS5 = [[180, 420], [441, 614], [685, 806]];   // 5장 위에서 본 세 그릇의 가로 범위(숟가락 포함, 세로 시점용)
  function pic(T, g, key, { shadow = true, box } = {}) {
    const u = artUrl(key); if (!u) return null;
    const [x, y, w, h] = box || BOX[key];
    const wrap = T.el('g', shadow ? { filter: 'url(#pp)' } : {}, g);
    T.el('image', { href: u, x, y, width: w, height: h, preserveAspectRatio: 'none' }, wrap);
    return wrap;
  }
  /* 배경 그림: 무대 1000×560을 덮고 가장자리를 조금 더 덮는다 (그림 비율 1760:992). 그림 밖은 끝 색으로 */
  const BG_EDGE = { kitchen: ['#bb783c', '#e0b085'], forest: ['#d2a458', '#c9a46d'], door: ['#8cc9eb', '#99925d'], door_dusk: ['#efbb60', '#724836'], table: ['#6d5131', '#6a3d27'],
    living: ['#95633f', '#b58060'], bed_top: ['#bc7f45', '#bd7d3d'], bed_side: ['#e6ab44', '#b36740'] };
  /* 층 소품(gl_layer_*, 누름 없음): 폭/높이. 중간 층은 T.bg(배우 뒤), 앞 가림 층은 T.fx(배우 위). (cx, y) = 가운데·발끝, top 이면 윗변.
     세로 화면도 가로와 같은 자리(2026-12-08 세로 화면: 가로 좌표 그대로 + 부드러운 시점 이동) */
  const LASP = { fern_front: 1.0933, wildflowers_mid: 4.5226, branch_swirl: .7183, butterfly: 1.235, herb_garland: 1.325, quilt_curtain: .775, sil_branches: 1.0517 };
  const still = T => T.reading && T.reading() && T.readInstant && T.readInstant();
  function layer(T, k, cx, y, h, { front = false, flip = false, top = false } = {}) {
    const w = h * LASP[k], g = T.el('g', { style: 'pointer-events:none' }, front ? T.fx : T.bg);
    const inner = T.el('g', { filter: 'url(#pp)' }, g);
    if (flip) g.setAttribute('transform', `translate(${2 * cx},0) scale(-1,1)`);
    T.el('image', { href: AS + 'v3w/gl_layer_' + k + '.webp', x: cx - w / 2, y: top ? y : y - h, width: w, height: h, preserveAspectRatio: 'none' }, inner);
    inner.style.transformBox = 'fill-box'; inner.style.transformOrigin = top ? '50% 0%' : '50% 100%';
    return inner;
  }
  const sway = (T, g, deg, ms, delay = 0) => { if (!still(T)) g.animate([{ rotate: `${-deg}deg` }, { rotate: `${deg}deg` }, { rotate: `${-deg}deg` }], { duration: ms, delay, iterations: Infinity, easing: 'ease-in-out' }); return g; };
  /* 빛: 숨 쉬는 반투명 빛 (라이트박스의 해 둘레·창문).
     2026-10-28 사용자 결정(§7-1 빛 예외): 단색 원·네모가 아니라 광원 가운데가 가장 밝고 바깥으로 갈수록 투명해지는 방사형 */
  let glowN = 0;
  function glow(T, shape, attrs, parent) {
    const p = parent || T.bg, id = 'glGlow' + (++glowN), rg = T.el('radialGradient', { id }, p);
    [[0, '#FFF6D8', 1], [.45, '#FBF1C8', .6], [1, '#FBF1C8', 0]].forEach(([o, c, a]) => T.el('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, rg));
    const n = T.el(shape, { fill: `url(#${id})`, style: 'pointer-events:none', ...attrs }, p);
    if (!still(T)) n.animate([{ opacity: +attrs.opacity * .55 }, { opacity: +attrs.opacity }, { opacity: +attrs.opacity * .55 }], { duration: 4000, iterations: Infinity, easing: 'ease-in-out' });
    return n;
  }
  function dress(T, key) {
    if (key === 'forest') {   // 새벽 라이트박스: 해 둘레 빛, 위 모서리 실루엣 가지 그물
      glow(T, 'circle', { cx: 662, cy: 43, r: 120, opacity: .5 });   // 해 둘레: 해에서 흐려지는 햇무리
      sway(T, layer(T, 'sil_branches', 60, -24, 220, { front: true, top: true }), 1, 9000);
      sway(T, layer(T, 'sil_branches', 940, -24, 220, { front: true, top: true, flip: true }), 1, 9000, 2000);
    }
    if (key === 'door') {     // 집 앞 낮: 들꽃 띠(배우 뒤), 고사리·버섯과 소용돌이 잎 가지(앞), 나비
      [250, 750].forEach((x, i) => layer(T, 'wildflowers_mid', x, 556, 56, { flip: i === 1 }));
      layer(T, 'fern_front', 40, 592, 120, { front: true }); layer(T, 'fern_front', 970, 592, 120, { front: true, flip: true });
      sway(T, layer(T, 'branch_swirl', 935, -24, 180, { front: true, top: true }), 1, 8000);
      sway(T, layer(T, 'branch_swirl', 65, -24, 180, { front: true, top: true, flip: true }), 1, 8000, 1600);
      [[130, 300, 0], [880, 236, 1]].forEach(([x, y, i]) => {
        const b = layer(T, 'butterfly', x, y, 26, { front: true, flip: !!i });
        if (!still(T)) { b.animate([{ scale: '1 1' }, { scale: '.35 1' }, { scale: '1 1' }], { duration: 320 + i * 60, iterations: Infinity }); b.parentNode.animate([{ translate: '0 0' }, { translate: `${i ? -16 : 18}px -12px` }, { translate: '0 0' }], { duration: 3200 + i * 700, iterations: Infinity, easing: 'ease-in-out' }); }
      });
    }
    if (key === 'door_dusk') {   // 해 질 녘 집 앞 라이트박스: 창문 두 개에 빛, 위 모서리 실루엣 가지
      [[326, 208], [601, 208]].forEach(([x, y]) => glow(T, 'rect', { x: x - 40, y: y - 40, width: 144, height: 148, opacity: .9 }));   // 창 둘레까지 번지는 창빛(가운데 밝고 가장자리 투명). 2026-10-28 조금 더 잘 보이게(.55→.9, 번짐 22→40px)
      sway(T, layer(T, 'sil_branches', 60, -24, 220, { front: true, top: true }), 1, 9000);
      sway(T, layer(T, 'sil_branches', 940, -24, 220, { front: true, top: true, flip: true }), 1, 9000, 2000);
    }
    if (key === 'table') layer(T, 'herb_garland', 110, -24, 110, { front: true, top: true });   // 죽 세 그릇: 위 모서리 허브 엮음만
  }
  function bgImage(T, key, { dx = 0, parent } = {}) {
    const u = bgUrl(key); if (!u) return null;
    const w = 1080, h = w * 992 / 1760, x = -40 + dx, y = -24, p = parent || T.bg;
    const [top, bot] = BG_EDGE[key] || ['#cfe3ee', '#77693f'];
    if (!parent) {
      T.el('rect', { x: -1400, y: -1400, width: 3800, height: 1400 + y + h / 2, fill: top }, p);
      T.el('rect', { x: -1400, y: y + h / 2, width: 3800, height: 2000, fill: bot }, p);
      if (dx > 0) T.el('rect', { x: -1400, y: -1400, width: 1400 + x + 2, height: 3800, fill: '#4a3220' }, p); // 그림을 오른쪽으로 민 만큼 왼쪽은 통나무 벽 색
    }
    return T.el('image', { href: u, x, y, width: w, height: h, preserveAspectRatio: 'none' }, p);
  }

  /* ================= 인물 (앞모습. 발끝 = 0,0) ================= */
  /* 골디락스: 키 약 157. 돌려주는 값으로 표정·다리를 바꾼다 */
  function drawGoldiArt(T, g) {
    const { el } = T;
    const poses = {};
    ['walk', 'walk_empty', 'pick', 'tongue', 'sorry', 'surprised', 'sit', 'side', 'side_sleep', 'lie', 'lie_sleep'].forEach(k => { poses[k] = pic(T, g, 'goldi_' + k); });
    let mode = 'stand', face = 'smile', hold = true, bend = false;
    const STAND = { tongue: 'tongue', brr: 'surprised', o: 'surprised', sorry: 'sorry' }; // 웃음·기쁨·하품 = 걷기(꽃다발)
    const show = () => {
      const sleepy = face === 'sleep' || face === 'yawn';
      let n = mode === 'sit' ? 'sit' : mode === 'lie' ? (sleepy ? 'lie_sleep' : 'lie') : mode === 'side' ? (face === 'sleep' ? 'side_sleep' : 'side') : (bend ? 'pick' : STAND[face] || (hold ? 'walk' : 'walk_empty'));
      if (!poses[n]) n = 'walk';
      Object.entries(poses).forEach(([k, p]) => { if (p) p.style.display = k === n ? '' : 'none'; });
    };
    show();
    T.el('rect', { x: -48, y: -160, width: 96, height: 160, fill: '#fff', opacity: 0 }, g);
    const legs = el('g', {}, g), arms = el('g', {}, g);
    const hand = el('g', { display: 'none' }, g); // 꽃다발은 걷기 그림에 있다
    return { setFace: st => { face = st; show(); }, setMode: m => { mode = m; show(); }, setHold: h => { hold = h; show(); }, setBend: b => { bend = b; show(); }, legs, hand, arms, art: true };
  }
  function drawGoldi(T, g) {
    if (artUrl('goldi_walk')) return drawGoldiArt(T, g);
    const { paper, el } = T;
    paper(g, [
      ['ellipse', { cx: 0, cy: -110, rx: 38, ry: 40, fill: C.gold }],
      ['circle', { cx: -34, cy: -90, r: 14, fill: C.gold }], ['circle', { cx: 34, cy: -90, r: 14, fill: C.gold }],
      ['circle', { cx: -30, cy: -74, r: 11, fill: C.gold }], ['circle', { cx: 30, cy: -74, r: 11, fill: C.gold }],
    ]);
    const legs = el('g', {}, g);
    legs.style.transformBox = 'view-box'; legs.style.transformOrigin = '0px -34px';
    paper(legs, [
      ['rect', { x: -14, y: -36, width: 9, height: 32, fill: C.skin }], ['rect', { x: 5, y: -36, width: 9, height: 32, fill: C.skin }],
      ['rect', { x: -18, y: -7, width: 15, height: 7, rx: 3, fill: C.bark }], ['rect', { x: 3, y: -7, width: 15, height: 7, rx: 3, fill: C.bark }],
    ]);
    paper(g, [
      ['path', { d: 'M-20 -94 L20 -94 L42 -30 L-42 -30 Z', fill: C.bean }],
      ['path', { d: 'M-12 -80 L12 -80 L22 -36 L-22 -36 Z', fill: C.cream }],
    ]);
    const arms = el('g', {}, g);
    el('path', { d: 'M-18 -88 L-32 -54', stroke: C.bean, 'stroke-width': 9, 'stroke-linecap': 'round' }, arms);
    el('path', { d: 'M18 -88 L32 -54', stroke: C.bean, 'stroke-width': 9, 'stroke-linecap': 'round' }, arms);
    el('circle', { cx: -33, cy: -50, r: 6, fill: C.skin }, arms); el('circle', { cx: 33, cy: -50, r: 6, fill: C.skin }, arms);
    paper(g, [
      ['circle', { cx: 0, cy: -118, r: 25, fill: C.skin }],
      ['path', { d: 'M-26 -120 Q-22 -148 0 -146 Q22 -148 26 -120 Q14 -134 0 -131 Q-14 -134 -26 -120 Z', fill: C.gold }],
      ['circle', { cx: -16, cy: -141, r: 10, fill: C.gold }], ['circle', { cx: 0, cy: -147, r: 11, fill: C.gold }], ['circle', { cx: 16, cy: -141, r: 10, fill: C.gold }],
      ['path', { d: 'M20 -150 L8 -158 L8 -142 Z M20 -150 L32 -158 L32 -142 Z', fill: C.bean }],
    ]);
    const face = el('g', {}, g);
    const hand = el('g', { transform: 'translate(33,-52)' }, g); // 꽃다발 자리
    const setFace = st => {
      face.innerHTML = '';
      const f = (t, a) => el(t, a, face);
      const ink = { stroke: C.ink, 'stroke-width': 2.6, fill: 'none', 'stroke-linecap': 'round' };
      f('circle', { cx: -14, cy: -110, r: 4, fill: C.pink, opacity: .85 }); f('circle', { cx: 14, cy: -110, r: 4, fill: C.pink, opacity: .85 });
      const closed = () => { f('path', { d: 'M-13 -120 Q-9 -116 -5 -120', ...ink }); f('path', { d: 'M5 -120 Q9 -116 13 -120', ...ink }); };
      const squeeze = () => { f('path', { d: 'M-13 -123 L-6 -119 L-13 -115', ...ink }); f('path', { d: 'M13 -123 L6 -119 L13 -115', ...ink }); };
      const dots = (r = 3.2, dy = 0) => { f('circle', { cx: -9, cy: -120 + dy, r, fill: C.ink }); f('circle', { cx: 9, cy: -120 + dy, r, fill: C.ink }); };
      if (st === 'tongue') { squeeze(); f('ellipse', { cx: 0, cy: -104, rx: 7, ry: 5, fill: C.ink }); f('rect', { x: -5, y: -104, width: 10, height: 13, rx: 5, fill: '#E26B6B' }); }
      else if (st === 'brr') { squeeze(); f('path', { d: 'M-8 -104 L-4 -101 L0 -104 L4 -101 L8 -104', ...ink }); }
      else if (st === 'sleep') { closed(); f('path', { d: 'M-3 -104 Q0 -102 3 -104', ...ink }); }
      else if (st === 'yawn') { closed(); f('ellipse', { cx: 0, cy: -104, rx: 6, ry: 8, fill: C.ink }); }
      else if (st === 'o') { f('circle', { cx: -9, cy: -120, r: 5.5, fill: '#fff', stroke: C.ink, 'stroke-width': 2 }); f('circle', { cx: 9, cy: -120, r: 5.5, fill: '#fff', stroke: C.ink, 'stroke-width': 2 }); dots(2.6); f('ellipse', { cx: 0, cy: -104, rx: 4.5, ry: 6, fill: C.ink }); }
      else if (st === 'sorry') { dots(3, 2); f('path', { d: 'M-15 -125 L-5 -129 M15 -125 L5 -129', ...ink }); f('path', { d: 'M-6 -103 Q0 -107 6 -103', ...ink }); }
      else if (st === 'happy') { f('path', { d: 'M-13 -118 Q-9 -124 -5 -118', ...ink }); f('path', { d: 'M5 -118 Q9 -124 13 -118', ...ink }); f('path', { d: 'M-8 -107 Q0 -98 8 -107 Z', fill: C.bean }); }
      else { dots(); f('path', { d: 'M-7 -106 Q0 -100 7 -106', ...ink }); }
    };
    setFace('smile');
    return { setFace, legs, hand, arms };
  }

  /* 곰: 키 약 225(아빠 기준). kind: dad · mom · baby — 모양은 같고 크기(SIZE)와 옷만 다르다 */
  const BEAR = {
    dad: { name: '아빠 곰', fur: '#6B4A32', light: '#C9A27A', s: SIZE[0], voice: 120 },
    mom: { name: '엄마 곰', fur: '#8E6240', light: '#D9B48A', s: SIZE[1], voice: 240 },
    baby: { name: '아기 곰', fur: '#B0804F', light: '#EAD0A8', s: SIZE[2], voice: 520 },
  };
  function drawBear(T, g, kind) {
    const { paper, el } = T, b = BEAR[kind];
    if (artUrl('bear_' + kind)) { // 그림: 표정은 한 벌. 아기 곰만 우는 그림이 따로 있다
      const base = pic(T, g, 'bear_' + kind), cry = kind === 'baby' ? pic(T, g, 'bear_baby_cry') : null;
      if (cry) cry.style.display = 'none';
      T.el('rect', { x: -85, y: -228, width: 170, height: 228, fill: '#fff', opacity: 0 }, g);
      return { setFace: st => { if (!cry) return; cry.style.display = st === 'cry' ? '' : 'none'; base.style.display = st === 'cry' ? 'none' : ''; } };
    }
    paper(g, [
      ['circle', { cx: -36, cy: -206, r: 17, fill: b.fur }], ['circle', { cx: 36, cy: -206, r: 17, fill: b.fur }],
      ['circle', { cx: -36, cy: -206, r: 9, fill: b.light }], ['circle', { cx: 36, cy: -206, r: 9, fill: b.light }],
      ['rect', { x: -46, y: -54, width: 32, height: 54, rx: 14, fill: b.fur }], ['rect', { x: 14, y: -54, width: 32, height: 54, rx: 14, fill: b.fur }],
      ['ellipse', { cx: -60, cy: -104, rx: 17, ry: 38, fill: b.fur, transform: 'rotate(20 -60 -104)' }],
      ['ellipse', { cx: 60, cy: -104, rx: 17, ry: 38, fill: b.fur, transform: 'rotate(-20 60 -104)' }],
      ['ellipse', { cx: 0, cy: -98, rx: 64, ry: 62, fill: b.fur }],
      ['ellipse', { cx: 0, cy: -92, rx: 40, ry: 42, fill: b.light }],
      ['circle', { cx: 0, cy: -168, r: 48, fill: b.fur }],
      ['ellipse', { cx: 0, cy: -152, rx: 23, ry: 17, fill: b.light }],
    ]);
    if (kind === 'dad') paper(g, [['path', { d: 'M0 -124 L-24 -136 L-24 -112 Z M0 -124 L24 -136 L24 -112 Z', fill: C.bean }], ['circle', { cx: 0, cy: -124, r: 7, fill: C.bean }]]);
    if (kind === 'mom') paper(g, [['path', { d: 'M-32 -118 L32 -118 L42 -54 L-42 -54 Z', fill: C.persimmon }], ['circle', { cx: 40, cy: -214, r: 9, fill: C.pink }], ['circle', { cx: 40, cy: -214, r: 4, fill: C.gold }]]);
    if (kind === 'baby') paper(g, [['path', { d: 'M-40 -130 Q0 -110 40 -130 L36 -116 Q0 -96 -36 -116 Z', fill: C.pine }], ['path', { d: 'M18 -112 L30 -80 L40 -84 L30 -114 Z', fill: C.pine }]]);
    el('ellipse', { cx: 0, cy: -160, rx: 9, ry: 6, fill: C.ink }, g);
    const face = el('g', {}, g);
    const setFace = st => {
      face.innerHTML = '';
      const f = (t, a) => el(t, a, face);
      const ink = { stroke: C.ink, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' };
      if (st === 'o') {
        [-18, 18].forEach(x => { f('circle', { cx: x, cy: -182, r: 9, fill: '#fff', stroke: C.ink, 'stroke-width': 2.5 }); f('circle', { cx: x, cy: -182, r: 4.5, fill: C.ink }); });
        f('ellipse', { cx: 0, cy: -142, rx: 7, ry: 8, fill: C.ink });
      } else if (st === 'cry') {
        f('path', { d: 'M-26 -180 Q-18 -174 -10 -180', ...ink }); f('path', { d: 'M10 -180 Q18 -174 26 -180', ...ink });
        f('path', { d: 'M-10 -140 Q0 -150 10 -140 Z', fill: C.ink });
        [-20, 20].forEach(x => { const d = f('ellipse', { cx: x, cy: -168, rx: 5, ry: 8, fill: C.tear });
          d.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(30px)', opacity: 0 }], { duration: 900, iterations: Infinity }); });
      } else if (st === 'happy') {
        f('path', { d: 'M-26 -178 Q-18 -188 -10 -178', ...ink }); f('path', { d: 'M10 -178 Q18 -188 26 -178', ...ink });
        f('path', { d: 'M-12 -146 Q0 -132 12 -146 Z', fill: C.bean });
        f('circle', { cx: -30, cy: -160, r: 7, fill: C.pink, opacity: .7 }); f('circle', { cx: 30, cy: -160, r: 7, fill: C.pink, opacity: .7 });
      } else {
        f('circle', { cx: -18, cy: -180, r: 5.5, fill: C.ink }); f('circle', { cx: 18, cy: -180, r: 5.5, fill: C.ink });
        f('path', { d: 'M-10 -146 Q0 -138 10 -146', ...ink });
      }
    };
    setFace('smile');
    return { setFace };
  }

  /* ================= 소품 ================= */
  /* 옆에서 본 그릇 (바닥 = 0,0). 모두 같은 색 — 크기로만 주인을 찾는다 */
  function bowlSide(T, parent, x, y, s, { full = true } = {}) {
    const g = T.el('g', { transform: `translate(${x},${y}) scale(${s})` }, parent);
    if (artUrl('bowl') && artUrl('bowl_empty')) {
      T.el('rect', { x: -95, y: -120, width: 190, height: 130, fill: '#fff', opacity: 0 }, g);
      const fullP = pic(T, g, 'bowl'), emptyP = pic(T, g, 'bowl_empty');
      /* 새 그릇 그림엔 김이 그려져 있다 → 그릇 입구 위쪽을 잘라 내고 김은 코드가 그린다 */
      const cid = 'glBowlClip' + (bowlSide.n = (bowlSide.n || 0) + 1);
      T.el('rect', { x: -100, y: -113, width: 200, height: 130 }, T.el('clipPath', { id: cid }, g));
      fullP.setAttribute('clip-path', `url(#${cid})`);
      const setFull = v => { fullP.style.display = v ? '' : 'none'; emptyP.style.display = v ? 'none' : ''; };
      setFull(full);
      return { g, top: { setAttribute: (k, v) => { if (k === 'fill') setFull(v !== '#C9B48E'); } }, setFull };
    }
    T.el('rect', { x: -95, y: -80, width: 190, height: 90, fill: '#fff', opacity: 0 }, g);
    T.paper(g, [
      ['rect', { x: -30, y: -6, width: 60, height: 8, rx: 3, fill: C.bark }],
      ['path', { d: 'M-85 -62 H85 Q82 -2 0 0 Q-82 -2 -85 -62 Z', fill: C.cream }],
      ['path', { d: 'M-80 -40 Q0 -30 80 -40', stroke: C.bean, 'stroke-width': 8, fill: 'none' }],
    ]);
    const top = T.el('ellipse', { cx: 0, cy: -62, rx: 85, ry: 14, fill: full ? C.porridge : '#C9B48E' }, g);
    return { g, top, setFull(v) { top.setAttribute('fill', v ? C.porridge : '#C9B48E'); } };
  }
  /* 김 한 줄 */
  function steam(T, parent, x, y, s = 1) {
    /* 김 그림(454×600): 높이 72, 아래 가운데 = (x, y) */
    const p = T.el('g', { class: 'glSteam', opacity: .85, transform: `translate(${x},${y}) scale(${s})` }, parent);
    T.el('image', { href: AS + ART.steam, x: -27, y: -72, width: 54.5, height: 72, preserveAspectRatio: 'none' }, p);
    p.animate([{ translate: '0 0', opacity: .9 }, { translate: '0 -14px', opacity: .35 }, { translate: '0 0', opacity: .9 }], { duration: 1400 + Math.random() * 500, iterations: Infinity });
    return p;
  }
  /* 앞에서 본 의자 (바닥 가운데 = 0,0, 크기 s). setBroken(k): 0 = 멀쩡, 1 = 와르르 */
  function chair(T, parent, x, floorY, s, { cushion = false, tier } = {}) {
    const { el, paper } = T;
    const g = el('g', { transform: `translate(${x},${floorY}) scale(${s})` }, parent);
    el('rect', { x: -95, y: -300, width: 190, height: 305, fill: '#fff', opacity: 0 }, g);
    const ti = tier != null ? tier : s === 1 ? 0 : s > .6 ? 1 : 2, kn = ['big', 'mid', 'small'][ti];
    if (artUrl('chair_' + kn)) { // 그림: 작은 의자는 네 조각(등판·앉는 판·다리 둘)이라 부서지고 고쳐진다
      let parts = [], whole = null;
      const pieces = ['back', 'legL', 'legR', 'seat'].map(k => 'chair_small_' + k);
      if (ti === 2 && pieces.every(artUrl)) { // 멀쩡할 땐 통짜 그림, 부서지면 네 조각(조각 그림은 의자 위치에 맞게 따로 상자를 잡아 둠)
        whole = pic(T, g, 'chair_small');
        const ps = pieces.map(k => pic(T, g, k));
        ps.forEach(n => { n.style.display = 'none'; });
        parts = [[ps[0], -90, 150, -70, 0, -220], [ps[1], -40, 70, -85, -58, -75], [ps[2], 40, 70, 85, 58, -75], [ps[3], 0, 140, 8, 0, -150]];
      } else pic(T, g, 'chair_' + kn);
      const setBroken = k => {
        if (whole) { whole.style.display = k > 0 ? 'none' : ''; parts.forEach(([n]) => { n.style.display = k > 0 ? '' : 'none'; }); }
        parts.forEach(([n, dx, dy, r, cx, cy]) => n.setAttribute('transform', `translate(${dx * k},${dy * k}) rotate(${r * k} ${cx} ${cy})`));
      };
      return { g, s, x, floorY, seatTop: floorY - CHAIR_SEAT[ti] * s, setBroken, art: true };
    }
    const wood = ['#6B4A32', '#8E6240', '#B0804F'][tier != null ? tier : s === 1 ? 0 : s > .6 ? 1 : 2];
    const back = paper(g, [['rect', { x: -70, y: -290, width: 140, height: 140, rx: 14, fill: wood }], ['rect', { x: -48, y: -266, width: 96, height: 16, rx: 6, fill: C.ink, opacity: .25 }]]);
    const legL = paper(g, [['rect', { x: -66, y: -150, width: 16, height: 150, rx: 4, fill: wood }]]);
    const legR = paper(g, [['rect', { x: 50, y: -150, width: 16, height: 150, rx: 4, fill: wood }]]);
    const seat = paper(g, [['rect', { x: -82, y: -162, width: 164, height: 22, rx: 6, fill: wood }]]);
    let cush = null;
    if (cushion) cush = paper(g, [['rect', { x: -80, y: -206, width: 160, height: 50, rx: 24, fill: C.persimmon }], ['circle', { cx: -30, cy: -182, r: 5, fill: C.amber }], ['circle', { cx: 30, cy: -182, r: 5, fill: C.amber }]]);
    const parts = [[back, -90, 150, -70, 0, -220], [legL, -40, 70, -85, -58, -75], [legR, 40, 70, 85, 58, -75], [seat, 0, 140, 8, 0, -150]];
    const setBroken = k => parts.forEach(([n, dx, dy, r, cx, cy]) => n.setAttribute('transform', `translate(${dx * k},${dy * k}) rotate(${r * k} ${cx} ${cy})`));
    return { g, s, x, floorY, seatTop: floorY - (cushion ? 206 : 162) * s, setBroken };
  }
  /* 위에서 본 침대 (가운데 x, 아래 끝 y). 이불은 top 층에 따로 — 골디락스가 그 사이에 눕는다 */
  function bedTop(T, baseL, topL, cx, bottomY, s, kind) {
    const { el, paper } = T;
    const bn = { hard: 'big', soft: 'mid', quilt: 'small' }[kind];
    if (artUrl('bed_' + bn)) { // 그림: 침대 한 장 아래층 + 같은 그림에서 이불(윗단 아래)만 오려 낸 위층(발판까지 앞에 와서 골디락스가 그 사이에 눕는다)
      const k = s * 1.5, tf = `translate(${cx},${bottomY}) scale(${k})`;
      pic(T, el('g', { transform: tf }, baseL), 'bed_' + bn);
      const blanket = el('g', {}, topL);
      const [bx, by, bw, bh] = BOX['bed_' + bn], kk = bw / ({ big: 446, mid: 378, small: 399 })[bn];
      const FOLD = { big: [188, 252], mid: [152, 152], small: [196, 196] }[bn]; // 이불 윗단 (그림 픽셀 y: 왼쪽, 오른쪽)
      const cid = 'glBedClip' + (bedTop.n = (bedTop.n || 0) + 1), cg = el('g', { transform: tf }, blanket);
      const X0 = bx, Y = v => by + v * kk;
      el('polygon', { points: `${X0 - 4},${Y(FOLD[0])} ${X0 + bw + 4},${Y(FOLD[1])} ${X0 + bw + 4},${by + bh + 4} ${X0 - 4},${by + bh + 4}` }, el('clipPath', { id: cid }, cg));
      const clipped = el('g', { 'clip-path': `url(#${cid})` }, cg);
      pic(T, clipped, 'bed_' + bn);
      el('rect', { x: cx + bx * k - 6, y: bottomY + by * k - 6, width: bw * k + 12, height: bh * k + 12, fill: '#fff', opacity: 0 }, blanket);
      const [px, py] = BED_PILLOW[bn];
      // 얼굴이 이불 윗단보다 22 위에 오게 (누운 그림의 얼굴 가운데 ≈ 발끝 기준 -106)
      return { blanket, cx, s, headX: cx + px * k, headY: bottomY + py * k - 26 - 44 * GOLDI_BED, bottomY, span: [cx + bx * k, cx + (bx + bw) * k] };
    }
    const w = 200 * s, h = 300 * s, x0 = cx - w / 2, y0 = bottomY - h;
    paper(baseL, [['rect', { x: x0 - 10, y: y0 - 14, width: w + 20, height: h + 20, rx: 10, fill: s === 1 ? C.bark : s > .6 ? '#8E6240' : '#B0804F' }],
      ['rect', { x: x0, y: y0, width: w, height: h, rx: 6, fill: C.cream }],
      ['rect', { x: x0 + w * .14, y: y0 + h * .05, width: w * .72, height: h * .17, rx: 12 * s, fill: C.snow }]]);
    const blanket = el('g', {}, topL);
    const by = y0 + h * .4;
    if (kind === 'hard') paper(blanket, [['rect', { x: x0, y: by, width: w, height: bottomY - by, rx: 4, fill: C.pine }], ['rect', { x: x0, y: by, width: w, height: 14, fill: C.cream }]]);
    else if (kind === 'soft') paper(blanket, [['rect', { x: x0 - 6, y: by - 6, width: w + 12, height: bottomY - by + 10, rx: 30, fill: C.persimmon }],
      ...[0, 1, 2].map(i => ['ellipse', { cx: x0 + w * (.2 + i * .3), cy: by + 34, rx: w * .16, ry: 18, fill: C.amber }])]);
    else paper(blanket, [['rect', { x: x0, y: by, width: w, height: bottomY - by, rx: 8, fill: C.gold }],
      ...[0, 1].map(i => ['rect', { x: x0 + 10, y: by + 20 + i * 34, width: w - 20, height: 6, rx: 3, fill: C.bean }])]);
    el('rect', { x: x0 - 10, y: y0 - 14, width: w + 20, height: h + 20, fill: '#fff', opacity: 0 }, blanket);
    return { blanket, cx, s, headY: y0 + h * .06, bottomY, span: [x0 - 10, x0 + w + 10] };
  }
  function bouquetFlower(T, parent, i) {
    const cols = [C.persimmon, C.pink, C.amber];
    const g = T.el('g', { transform: `rotate(${(i - 1) * 22})` }, parent);
    T.el('path', { d: 'M0 0 L0 -26', stroke: C.pine, 'stroke-width': 3 }, g);
    T.paper(g, [...[0, 72, 144, 216, 288].map(a => ['circle', { cx: Math.cos(a * Math.PI / 180) * 7, cy: -30 + Math.sin(a * Math.PI / 180) * 7, r: 6, fill: cols[i % 3] }]),
      ['circle', { cx: 0, cy: -30, r: 4, fill: C.gold }]]);
    return g;
  }

  /* ================= 배경 ================= */
  function fill(T, color) { return T.el('rect', { x: -400, y: -400, width: 1800, height: 1400, fill: color }, T.bg); }
  function logWall(T, pm) {
    fill(T, pm ? '#C99A66' : C.log);
    for (let i = 0; i < 14; i++) T.el('rect', { x: -400, y: -40 + i * 38, width: 1800, height: 5, fill: C.logLine, opacity: .6 }, T.bg);
  }
  function windowAt(T, x, y, w, h, pm) {
    T.paper(T.bg, [['rect', { x: x - 10, y: y - 10, width: w + 20, height: h + 20, rx: 6, fill: C.bark }], ['rect', { x, y, width: w, height: h, fill: pm ? '#F2C38A' : '#CFE0E6' }]]);
    if (!pm) T.paper(T.bg, [['circle', { cx: x + w * .7, cy: y + h * .35, r: 18, fill: '#F6D98A' }]]);
    else T.paper(T.bg, [['circle', { cx: x + w * .3, cy: y + h * .7, r: 26, fill: C.persimmon }]]);
    T.el('rect', { x: x + w / 2 - 4, y, width: 8, height: h, fill: C.bark }, T.bg);
    T.el('rect', { x, y: y + h / 2 - 4, width: w, height: 8, fill: C.bark }, T.bg);
  }
  function floorAt(T, y, color = C.floor) {
    T.paper(T.bg, [['rect', { x: -400, y, width: 1800, height: 800, fill: color }]]);
    for (let i = 1; i < 5; i++) T.el('rect', { x: -400, y: y + i * 24, width: 1800, height: 3, fill: C.ink, opacity: .18 }, T.bg);
  }
  function kitchenBG(T, pm = false) {
    if (bgImage(T, 'kitchen')) { // 그림. 오후는 노을빛 색덮개
      if (pm) { const r = T.el('rect', { x: -1400, y: -1400, width: 3800, height: 3400, fill: '#F2A65A', opacity: .26 }, T.bg); r.style.mixBlendMode = 'multiply'; }
      return;
    }
    logWall(T, pm);
    windowAt(T, 690, 110, 180, 150, pm);
    // 난로와 솥
    T.paper(T.bg, [['rect', { x: 40, y: 250, width: 190, height: 225, rx: 10, fill: '#5A3D29' }], ['rect', { x: 70, y: 340, width: 130, height: 110, rx: 50, fill: C.ink }],
      ['path', { d: 'M90 450 Q110 380 135 430 Q150 370 175 450 Z', fill: C.persimmon }], ['rect', { x: 110, y: 60, width: 50, height: 195, fill: '#5A3D29' }]]);
    T.paper(T.bg, [['path', { d: 'M92 216 H178 Q176 256 135 258 Q94 256 92 216 Z', fill: C.ink }], ['rect', { x: 86, y: 208, width: 98, height: 12, rx: 5, fill: '#4a3a30' }]]);
    // 벽 선반과 그릇
    T.paper(T.bg, [['rect', { x: 330, y: 150, width: 260, height: 12, fill: C.bark }]]);
    [[370, 1], [450, .72], [520, .5]].forEach(([x, s]) => T.paper(T.bg, [['circle', { cx: x, cy: 150 - 34 * s, r: 34 * s, fill: C.cream }]]));
    floorAt(T, 470, pm ? '#94693F' : C.floor);
    if (pm) T.el('rect', { x: -400, y: -400, width: 1800, height: 1400, fill: C.amber, opacity: .18 }, T.bg);
  }
  /* 숲 그림 속 먼 통나무집: 그 자리만 오린 같은 그림 한 겹 → 코드가 살짝 키웠다 줄인다(어? 저기 집이!) */
  const CABIN = { x: 738, y: 268, box: [686, 208, 104, 66] };
  function forestBG(T, hx = 900) {
    const { paper, el } = T, b = T.bg;
    if (bgImage(T, 'forest')) {
      const house = el('g', { transform: `translate(${CABIN.x},${CABIN.y}) scale(1)` }, b);
      const inner = el('g', { transform: `translate(${-CABIN.x},${-CABIN.y})` }, house);
      const cp = el('clipPath', { id: 'glCabin' }, b); const [cx, cy, cw, ch] = CABIN.box; el('rect', { x: cx, y: cy, width: cw, height: ch, rx: 8 }, cp);
      bgImage(T, 'forest', { parent: inner }).setAttribute('clip-path', 'url(#glCabin)');
      Object.assign(house, { ax: CABIN.x, ay: CABIN.y, as: 1 });
      dress(T, 'forest');
      return house;
    }
    fill(T, '#DCE8C8');
    el('circle', { cx: 150, cy: 90, r: 40, fill: '#F6D98A' }, b);
    for (let i = 0; i < 12; i++) paper(b, [['path', { d: `M${-40 + i * 95} 400 L${10 + i * 95} ${170 + (i % 3) * 40} L${60 + i * 95} 400 Z`, fill: i % 2 ? C.pine : '#557F5E' }]]);
    // 먼 곳 통나무집 (걷다 보면 보인다)
    const house = el('g', { transform: `translate(${hx},392) scale(.55)`, opacity: .9 }, b);
    paper(house, [['rect', { x: -80, y: -100, width: 160, height: 100, fill: C.bark }], ['path', { d: 'M-100 -96 L0 -170 L100 -96 Z', fill: C.bean }], ['rect', { x: 14, y: -64, width: 34, height: 64, fill: '#4E3524' }], ['rect', { x: -60, y: -76, width: 36, height: 30, fill: C.amber }]]);
    paper(b, [['rect', { x: -400, y: 390, width: 1800, height: 600, fill: C.leaf }]]);
    paper(b, [['path', { d: 'M-400 520 Q200 470 500 480 Q800 470 1400 460 V530 Q800 540 500 530 Q200 540 -400 560 Z', fill: '#D9C58E' }]]);
    return house;
  }
  function forestFront(T) {
    const { paper } = T, w = T.world;
    if (bgUrl('forest')) return; // 그림: 버섯·꽃은 배경 앞쪽에 있다
    paper(w, [['rect', { x: 60, y: 470, width: 40, height: 120, rx: 14, fill: C.cream }], ['path', { d: 'M-10 490 Q80 360 170 490 Z', fill: C.bean }],
      ['circle', { cx: 50, cy: 450, r: 12, fill: C.cream }], ['circle', { cx: 110, cy: 430, r: 9, fill: C.cream }], ['circle', { cx: 130, cy: 468, r: 8, fill: C.cream }]]);
    paper(w, [['path', { d: 'M960 600 L960 400', stroke: C.pine, 'stroke-width': 10 }], ['path', { d: 'M960 420 Q900 380 940 350 Q960 330 980 350 Q1020 380 960 420 Z', fill: C.persimmon }],
      ['ellipse', { cx: 930, cy: 480, rx: 30, ry: 12, fill: C.leaf, transform: 'rotate(-30 930 480)' }]]);
    paper(w, [['path', { d: 'M820 600 Q840 520 870 600 Z', fill: C.pine }], ['path', { d: 'M180 600 Q200 540 230 600 Z', fill: C.pine }]]);
  }
  /* 그림 속 문: 아치 모양 그대로 오린 같은 그림 한 겹이 문짝 (왼쪽 경첩을 축으로 열린다) */
  const DOOR_D = 'M445 357 V228 Q445 181 495 181 Q546 181 546 228 V357 Z';
  function doorBG(T, key = 'door') {
    const { paper, el } = T, b = T.bg;
    if (bgImage(T, key)) {
      const inside = paper(b, [['path', { d: DOOR_D, fill: C.amber }]]);
      paper(b, [['path', { d: 'M455 357 V250 Q455 215 495 215 Q536 215 536 250 V357 Z', fill: '#E9A35A', opacity: .7 }]]);
      const door = el('g', {}, b);
      const cp = el('clipPath', { id: 'glDoor' }, b); el('path', { d: DOOR_D }, cp);
      bgImage(T, key, { parent: door }).setAttribute('clip-path', 'url(#glDoor)');
      el('path', { d: DOOR_D, fill: '#fff', opacity: 0 }, door);
      door.style.transformBox = 'view-box'; door.style.transformOrigin = '445px 0px'; door.style.transition = 'transform .9s ease-in-out';
      dress(T, key);
      return { door, inside };
    }
    fill(T, '#CFE0E6');
    // 아래에서 올려다본 통나무 벽: 위로 갈수록 좁아진다
    paper(b, [['path', { d: 'M-60 560 L130 -20 L870 -20 L1060 560 Z', fill: C.log }]]);
    for (let i = 0; i < 12; i++) { const y = 540 - i * 48, k = (560 - y) / 580; el('path', { d: `M${-60 + 190 * k} ${y} H${1060 - 190 * k}`, stroke: C.logLine, 'stroke-width': 6, opacity: .7 }, b); }
    paper(b, [['path', { d: 'M330 490 L360 70 Q500 10 640 70 L670 490 Z', fill: '#2E1F16' }]]);
    const inside = paper(b, [['path', { d: 'M345 490 L372 84 Q500 30 628 84 L655 490 Z', fill: C.amber }]]);
    const door = paper(b, [['path', { d: 'M345 490 L372 84 Q500 30 628 84 L655 490 Z', fill: '#5A3D29' }],
      ...[0, 1, 2, 3].map(i => ['rect', { x: 380 + i * 64, y: 100, width: 10, height: 380, fill: C.ink, opacity: .3 }]),
      ['circle', { cx: 610, cy: 300, r: 14, fill: C.gold }]]);
    el('rect', { x: 345, y: 40, width: 310, height: 450, fill: '#fff', opacity: 0 }, door);
    door.style.transformBox = 'view-box'; door.style.transformOrigin = '345px 0px'; door.style.transition = 'transform .9s ease-in-out';
    paper(b, [['rect', { x: -400, y: 490, width: 1800, height: 400, fill: C.leaf }], ['rect', { x: 300, y: 488, width: 400, height: 22, rx: 6, fill: '#8C7B6B' }]]);
    return { door, inside };
  }
  function tableTopBG(T) {
    const { paper, el } = T;
    if (bgImage(T, 'table')) { dress(T, 'table'); return; }
    fill(T, '#5A3D29');
    paper(T.bg, [['rect', { x: 20, y: 30, width: 960, height: 520, rx: 26, fill: C.log }]]);
    for (let i = 1; i < 8; i++) el('rect', { x: 20, y: 30 + i * 65, width: 960, height: 4, fill: C.logLine, opacity: .6 }, T.bg);
  }
  function bowlTop(T, parent, cx, cy, r) {
    const g = T.el('g', {}, parent);
    if (artUrl('bowl_top') && artUrl('bowl_top_empty')) { // 그림: 그릇 원(지름 2r)을 (cx,cy)에 맞춘다. 숟가락은 오른쪽으로 삐져 나온다. 다 먹으면 빈 그릇으로
      const put = (key, d, icx, icy, iw, ih) => { const k = 2 * r / d; return pic(T, g, key, { box: [cx - icx * k, cy - icy * k, iw * k, ih * k] }); };
      const full = put('bowl_top', 424, 214, 214, 465, 428), empty = put('bowl_top_empty', 464, 235, 235, 510, 469);
      empty.style.display = 'none';
      g.setEmpty = () => { full.style.display = 'none'; empty.style.display = ''; };
      return g;
    }
    T.paper(g, [['circle', { cx, cy, r, fill: C.cream }], ['circle', { cx, cy, r: r * .8, fill: C.porridge }]]);
    T.el('circle', { cx, cy, r: r * .9, fill: 'none', stroke: C.bean, 'stroke-width': 5 }, g);
    T.paper(g, [['rect', { x: cx + r * .9, y: cy - 6, width: r * .9, height: 12, rx: 6, fill: '#9A938C' }]]);
    return g;
  }
  function livingBG(T) {
    if (bgImage(T, 'living')) return;
    logWall(T);
    windowAt(T, 400, 90, 200, 150);
    T.paper(T.bg, [['rect', { x: 780, y: 110, width: 110, height: 90, fill: C.bark }], ['rect', { x: 792, y: 122, width: 86, height: 66, fill: C.cream }]]);
    // 액자 속 곰 가족 (큰 · 중간 · 작은 동그라미)
    [[808, 22], [838, 16], [862, 11]].forEach(([x, r]) => T.paper(T.bg, [['circle', { cx: x, cy: 176 - r, r, fill: C.bark }]]));
    floorAt(T, 470);
    T.paper(T.bg, [['ellipse', { cx: 500, cy: 520, rx: 420, ry: 40, fill: C.bean, opacity: .75 }]]);
  }
  function bedroomTopBG(T) {
    if (bgImage(T, 'bed_top')) return;
    fill(T, '#C0833F');
    for (let i = 0; i < 12; i++) T.el('rect', { x: -40 + i * 90 + (i % 3) * 7, y: -400, width: 4, height: 1400, fill: '#8E5A28', opacity: .35 }, T.bg);
  }
  function bedroomSideBG(T, wx = 80) {
    if (bgImage(T, 'bed_side', { dx: wx - 20 })) return; // 그림 속 창문(가운데 x≈95)이 wx+75에 오도록 민다
    logWall(T);
    windowAt(T, wx, 150, 150, 190);
    floorAt(T, 470);
  }
  /* 옆 탁자 (부엌 그림엔 탁자가 없다). 윗면 y = top, 폭 w. 그림은 다리를 잘라 낮게 구운 것 */
  function sideTable(T, x, top, w) {
    if (artUrl('table')) { const h = w * 257 / 520; return pic(T, T.world, 'table', { box: [x, top - h * .008, w, h] }); }
    return T.paper(T.world, [['rect', { x, y: top, width: w, height: 18, rx: 6, fill: C.bark }], ['rect', { x: x + 20, y: top + 18, width: 16, height: 110, fill: C.bark }], ['rect', { x: x + w - 36, y: top + 18, width: 16, height: 110, fill: C.bark }]]);
  }
  /* 앞쪽 식탁 (화면 폭 전체, 인물 앞에 온다). 윗단 y = top. 그림이면 윗단이 420이 아니라 440 — 그릇·곰 자리는 TABLE_TOP()으로 */
  const TABLE_TOP = () => (artUrl('table_front') ? 440 : 420);
  function tableFront(T, top) {
    if (artUrl('table_front')) { const w = 1100, h = w * 525 / 1400; return pic(T, T.world, 'table_front', { box: [-50, top - h * .011, w, h] }); }
    return T.paper(T.world, [['rect', { x: -400, y: top, width: 1800, height: 200, fill: C.bark }], ['rect', { x: -400, y: top, width: 1800, height: 14, fill: '#8E6240' }]]);
  }
  /* 옆에서 본 아기 곰 침대 (머리맡이 왼쪽). 그림: 매트리스 윗선 y≈398, 베개 x 359~410 */
  const BED_SIDE_ART = () => !!artUrl('bed_side_small');
  function bedSide(T) {
    const { paper, el } = T;
    if (BED_SIDE_ART()) return pic(T, T.world, 'bed_side_small', { box: [340, 290, 277.8, 198] });
    paper(T.world, [['rect', { x: 360, y: 300, width: 26, height: 190, rx: 8, fill: '#B0804F' }], ['rect', { x: 614, y: 360, width: 22, height: 130, rx: 8, fill: '#B0804F' }],
      ['rect', { x: 370, y: 396, width: 260, height: 40, rx: 8, fill: C.cream }], ['rect', { x: 366, y: 432, width: 268, height: 18, fill: '#B0804F' }],
      ['ellipse', { cx: 420, cy: 390, rx: 40, ry: 16, fill: C.snow }]]);
  }
  function blanketSide(T) {
    if (artUrl('bed_side_blanket')) { // 그림 이불: 골디락스 가슴부터 발판 앞까지 (탭 목표)
      const g = T.el('g', {}, T.world);
      pic(T, g, 'bed_side_blanket', { box: [432, 308, 187, 104] });
      T.el('rect', { x: 425, y: 285, width: 200, height: 160, fill: '#fff', opacity: 0 }, g);
      return g;
    }
    const g = T.paper(T.world, [['path', { d: 'M468 440 L468 380 Q540 356 630 380 L634 444 Z', fill: C.gold }], ['rect', { x: 490, y: 400, width: 130, height: 6, rx: 3, fill: C.bean }], ['rect', { x: 490, y: 420, width: 130, height: 6, rx: 3, fill: C.bean }]]);
    T.el('rect', { x: 380, y: 330, width: 260, height: 130, fill: '#fff', opacity: 0 }, g);
    return g;
  }

  /* ================= 소리 ================= */
  /* 2026-11-21 ElevenLabs·녹음 효과음 먼저, 못 불러왔으면 합성음 (sounds/CREDITS.md) */
  const giggle = T => AudioFX.sfx('giggle_xylo', .45 * (T.reading && T.reading() ? .75 : 1)) || [0, .12, .24, .36].forEach((w, i) => T.tone([620 - i * 40, 520 - i * 40], .1, { type: 'triangle', vol: .12, when: w }));
  const thud = T => AudioFX.sfx('thud') || T.tone([120, 60], .25, { type: 'sine', vol: .25 });
  const knock = T => AudioFX.sfx('knock') || (T.tone([220, 160], .08, { type: 'square', vol: .2 }), T.tone([220, 160], .08, { type: 'square', vol: .2, when: .18 }));
  const hot = T => { if (AudioFX.sfx('el_hot', .75 * (T.reading && T.reading() ? .75 : 1))) return; T.tone([500, 1300], .25, { type: 'triangle', vol: .14 }); T.tone([1300, 900], .2, { type: 'triangle', vol: .12, when: .25 }); };
  const brr = T => { if (AudioFX.sfx('el_shiver', .75 * (T.reading && T.reading() ? .75 : 1))) return; for (let i = 0; i < 8; i++) T.tone(i % 2 ? 300 : 340, .06, { type: 'square', vol: .07, when: i * .07 }); };
  const snore = T => { if (AudioFX.sfx('el_snore', .6 * (T.reading && T.reading() ? .75 : 1))) return; T.tone([140, 110], .6, { type: 'sine', vol: .12 }); T.tone([600, 900], .4, { type: 'sine', vol: .06, when: .7 }); };
  const blow = T => AudioFX.sfx('blow', .9) || T.tone([900, 300], .3, { type: 'sine', vol: .1 });

  /* ================= 이야기 ================= */
  async function run(T) {
    /* ---------- 배경 음악·새 효과음 (2026-11-21 ElevenLabs, sounds/CREDITS.md 'ElevenLabs') ----------
       숲속 통나무집 곡(el_goldilocks_bgm: 기타·리코더·바순·피치카토)이 시작 음악(intro_cozy) 뒤에 깔려 끝까지 되풀이한다. 자장가 가락 동안 비켜 주고, 끝 노래 〈곰 세 마리〉·끝 음악 앞에서 끈다.
       내레이션 동안 엔진이 낮추고(DUCK), 읽어 주기는 더 작게. 다른 음악(클래식·대금·노래) 동안은 dip 으로 비켜 주고, 끝 음악에서 끈다 */
    const bgmRd = () => { try { return !!T.reading(); } catch (e) { return false; } };
    const LULLABY = 'el_goldilocks_lullaby';
    // 브람스 자장가 첫 네 마디. 놀이에서는 두 번째 긴 솔의 여운에서 잠시 멈춘다.
    const THEME = { offset: 0, dur: 8.8, fade: .45 };
    const OPENING = { offset: 0, dur: 4.14, fade: .34 };
    const ANSWER = { offset: 3.88, dur: 4.92, fade: .45 };
    try { AudioFX.preloadMusic(['el_goldilocks_bgm', LULLABY]); AudioFX.preloadSfx(['el_hot', 'el_shiver', 'el_snore', 'giggle_xylo']); } catch (e) { /* 무시 */ }
    const BGM_VOL = () => (bgmRd() ? 0.21 : 0.26);
    let bgmTok = 0, bgmName = '', bgmDone = false, introDone = false;
    const bgm = (n = 'el_goldilocks_bgm') => { if (bgmDone) return; try { bgmName = n; const tok = ++bgmTok; let k = 0; // 아직 못 불러왔으면 1초마다 다시(최대 12번)
      const go = () => { if (tok !== bgmTok) return; try { if (AudioFX.bgm(n, { vol: BGM_VOL(), fadeIn: 2.5, xfade: 2 })) return; } catch (e) { return; } if (++k < 12) setTimeout(go, 1000); }; go(); } catch (e) { /* 무시 */ } };
    const bgmFor = n => { if (!introDone || bgmDone) return; if (n !== bgmName) bgm(n); }; // 시작 음악 전에는 바꾸지 않는다(끝나면 본 곡부터)
    const bgmDip = (sec, level = 0) => { try { const h = AudioFX.bgmNow && AudioFX.bgmNow(); if (h) h.dip(sec, level); } catch (e) { /* 무시 */ } };
    const bgmUp = () => { try { const h = AudioFX.bgmNow && AudioFX.bgmNow(); if (h) h.setVol(h.vol(), 1.5); } catch (e) { /* 무시 */ } };
    const bgmOff = (f = 2) => { bgmDone = true; bgmTok++; try { AudioFX.stopBgm(f); } catch (e) { /* 무시 */ } };
    const elfx = (n, v, alt) => { try { if (bgmRd()) v *= .8; if (AudioFX.sfx(n, v)) return true; } catch (e) { /* 무시 */ } if (alt) try { alt(); } catch (e) { /* 무시 */ } return false; };
    const afterIntro = () => { if (introDone) return; introDone = true; bgm(); }; // 시작 음악이 끝나면 한 번
    // Eleven Music 녹음에 맞춰 음표와 표정만 바꾼다. 첫 박자 앞에는 0.28초 여백이 있다.
    async function lullaby(section, onBeat) {
      const h = AudioFX.music(LULLABY, { ...section, vol: bgmRd() ? .34 : .64 });
      if (!h) return;
      const timers = [];
      if (onBeat) {
        for (let i = 0; i < 6; i++) {
          timers.push(setTimeout(() => onBeat(i), 280 + i * 650));
        }
      }
      try { await h.done; } finally { timers.forEach(clearTimeout); }
    }
    /* 시작 음악 (2026-10-28): 첫 장면 시작에 12초 깔고, 첫 장면 전환에서 끈다. 읽어 주기는 음량 .25 */
    const intro = (() => {
      let h = null, on = true;
      const stop = () => { on = false; try { h && h.stop(.8); h = null; } catch (e) { /* 무시 */ } try { afterIntro(); } catch (e) { /* 무시 */ } }; // 시작 음악이 끝나면 배경 음악
      const go = (delay = 0) => {
        const f = () => { try { if (!on) return; const o = { vol: T.reading() ? .25 : .3, loop: false, fadeIn: .5, dur: 12 }; h = AudioFX.ambient('intro_cozy', o); if (!h) setTimeout(() => { try { if (on) h = AudioFX.ambient('intro_cozy', o); } catch (e) { /* 무시 */ } }, 900); } catch (e) { /* 무시 */ } };
        if (delay) setTimeout(f, delay); else f();
        setTimeout(() => { try { afterIntro(); } catch (e) { /* 무시 */ } }, delay + 11000); // 시작 음악이 끝날 무렵 배경 음악
      };
      try { const sc0 = T.sceneCard; if (sc0) T.sceneCard = function (...a) { stop(); return sc0.apply(this, a); }; } catch (e) { /* 무시 */ }
      return { go, stop };
    })();
    const { el, sleep, say, actor, camTo, camSnap, josa } = T;
    /* ---------- 효과음 (2026-10-28 SFX 배선): 놀이=만화 효과음, 읽어 주기=조용한 장소 소리만 ---------- */
    try { AudioFX.preloadSfx(['finale_happy', 'intro_cozy', 'birds_chirp_1', 'birds_chirp_2', 'pot_boil', 'crickets_night_1', 'sleepy_tuba', 'tiptoe_pizz', 'surprise_sting', 'whistle_down', 'zip_away', 'ding_glock']); } catch (e) { /* 소리 없이도 진행 */ }
    const isRead = () => { try { return !!T.reading(); } catch (e) { return false; } };
    let ambTok = 0; // 장면이 바뀌면 이전 재시도는 버린다
    const amb = (n, vol = .28, dur = 4) => { try { AudioFX.stopAmbient(.4); if (isRead()) { vol = vol * .8; dur = Math.min(dur, 5); } const tok = ++ambTok; if (!AudioFX.ambient(n, { vol, dur })) setTimeout(() => { if (tok === ambTok) { try { AudioFX.ambient(n, { vol, dur }); } catch (e) { /* 무시 */ } } }, 900); } catch (e) { /* 무시 */ } };
    const cue = (n, v = .9) => { try { if (isRead()) v *= .8; const r = AudioFX.sfx(n, v); if (r === false) console.warn('[sfx] 아직 못 불러옴:', n); return r; } catch (e) { return false; } };
    const short = (n, vol = .6, dur = 2) => { try { if (isRead()) vol *= .8; AudioFX.ambient(n, { vol, loop: false, fadeIn: .05, dur }); } catch (e) { /* 무시 */ } }; // 긴 소리는 앞 몇 초만 (내레이션 밑에서 저절로 낮아지고 사라진다)
    const stopAmb = () => { ambTok++; try { AudioFX.stopAmbient(.5); } catch (e) { /* 무시 */ } };
    /* 맨 끝 축하 음악(2026-10-31 사용자 지시): 팥죽과 같은 픽사베이 녹음 finale_happy(9.5초, sounds/CREDITS.md). 내레이션 동안은 엔진이 자동으로 낮춘다 */
    let finaleEnd = 0;
    const finaleMusic = () => { try { bgmOff(1.5); const o = { vol: T.reading() ? .3 : .5, loop: false, fadeIn: .2, dur: 9.5 }; finaleEnd = Date.now() + 9500; if (!AudioFX.ambient('finale_happy', o)) setTimeout(() => { try { AudioFX.ambient('finale_happy', o); } catch (e) { /* 무시 */ } }, 900); } catch (e) { /* 무시 */ } };
    const finaleWait = () => (finaleEnd ? new Promise(r => setTimeout(r, Math.max(0, Math.min(6000, finaleEnd - Date.now() - 600)))) : Promise.resolve());
    /* 세로 화면(2026-12-08 사용자 결정 '가로 자리 그대로 + 부드러운 시점 이동'): 인물·소품은 가로와 같은 좌표에 둔다
       (예전 세로 전용 0.62배 축소 카메라·가로 자리 0.7배 모으기 X()·세로 전용 의자·침대·곰 자리는 없앴다).
       세로에서는 무대 1000 중 보이는 폭(T.viewWidth: 폰 약 400~500, 아이패드 약 780)만 보이므로, 장면 시작과 사건이 바뀔 때마다 카메라를 그쪽으로 옆으로만 부드럽게 옮긴다(see 아래) */
    const P = () => T.viewWidth() < 990;
    /* ---- 세로 시점 see(꼭, 되도록, 시간) (본보기: tales/elves_shoemaker, tales/kkultteok) ----
       '꼭'(배우·SVG 조각·[왼, 오] 범위·x 숫자)이 모두 화면 안에 들어오게 하고, 남는 폭은 '되도록' 쪽으로 기울인다. 확대 1 로 옆으로만(전체 축소 없음).
       그 자리에 다른 인물·소품이 반만 걸리면 다 넣거나 다 빼도록 조금 민다. 무대 끝에 막혀 안 될 때만 1.02~1.08 배로 아주 조금 당긴다.
       가로(meet)에서는 아무것도 하지 않는다. 읽어 주기에서 장면을 차리는 중(readInstant)이거나 화면이 꺼져 있으면 바로 옮긴다(낭독은 카메라를 기다리지 않는다) */
    const RDm = () => { try { return !!T.reading(); } catch (e) { return false; } };
    const instNow = () => { try { return RDm() && !!T.readInstant(); } catch (e) { return false; } };
    const VPAD = 6;
    /* 무대(world) 좌표에서 조각의 가로 범위: 그림 상자(getBBox)를 world 기준으로 옮겨 잰다(곰·골디락스·그릇·의자·침대 모두 같은 방법) */
    const wspan = n => {
      try {
        if (!n || !n.isConnected) return null;
        for (let p = n; p && p !== T.world && p !== T.fx; p = p.parentNode) if (p.style && p.style.display === 'none') return null;
        const b = n.getBBox(); if (!b || !b.width) return null;
        const m = T.world.getScreenCTM().inverse().multiply(n.getScreenCTM());
        const xs = [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].map(([x, y]) => m.a * x + m.c * y + m.e);
        return [Math.min(...xs), Math.max(...xs)];
      } catch (e) { return null; }
    };
    const spanOf = (it, other = false) => {
      if (Array.isArray(it)) return it;
      if (typeof it === 'number') return [it - 14, it + 14];
      if (it && it.pos) { if (!it.pos.isConnected || (other && +getComputedStyle(it.pos).opacity < .05)) return null; return it.span ? it.span() : wspan(it.pos); }   // 배우: 그림 상자 폭(숫자)으로 — 장면 전환 중(무대가 가려져 getBBox 를 못 잴 때)에도 잰다
      if (it && it.g && it.x != null && it.s != null) return it.g.isConnected ? [it.x - 92 * it.s, it.x + 92 * it.s] : null;   // 의자·그릇(가운데 x, 크기 s)
      if (it && it.g && it.g.getBBox) return wspan(it.g);
      if (it && it.getBBox) return wspan(it);
      return null;
    };
    const union = list => list.map(it => spanOf(it)).filter(Boolean).reduce((u, s) => (u ? [Math.min(u[0], s[0]), Math.max(u[1], s[1])] : [s[0], s[1]]), null);
    /* 이동 중인 배우의 도착 자리 */
    const at = (a, x) => { const s = spanOf(a) || [a.x - 50, a.x + 50], d = x - a.x; return [s[0] + d, s[1] + d]; };
    let lastSee = null, CAST = [], SEEX = [];   // CAST: 곰·골디락스, SEEX: 그 장면에서 반 걸림 검사에 더 넣을 소품(그릇·의자·침대)
    function seeAt(must, want, o, z) {
      const W = T.viewWidth() / z, hw = W / 2, M = union(must);
      if (!M) return { c: 500, bad: false };
      const lo = Math.max(hw, M[1] - hw + VPAD), hi = Math.min(1000 - hw, M[0] + hw - VPAD);
      if (lo > hi) return { c: Math.min(Math.max((M[0] + M[1]) / 2, hw), 1000 - hw), bad: true };
      const U = want ? union([...must, ...want]) || M : M;
      const ideal = Math.min(Math.max((U[0] + U[1]) / 2, lo), hi);
      /* 반만 걸린 인물·소품: 다 넣거나 다 빼는 자리를 고른다(꼭 보일 것은 지킨다). 상자 끝이 10 이하만 가려지는 것은 걸림으로 치지 않는다.
         후보 자리(가장자리에 화면 끝을 맞춘 자리들)를 모두 재서: 반 걸림 벌점 → '되도록'이 빠진 수 → 처음 자리에서 먼 정도 순으로 고른다 */
      const TOL = 10;
      const others = [...CAST, ...SEEX].filter(a => !must.includes(a) && !(o.skip || []).includes(a)).map(a => spanOf(a, true)).filter(Boolean);
      const wants = (want || []).map(it => spanOf(it)).filter(Boolean);
      const visOf = ([l, r], cc) => Math.min(r, cc + hw) - Math.max(l, cc - hw);
      const isPart = ([l, r], cc) => { const v = visOf([l, r], cc); return v > 2 && (r - l) - v > TOL; };
      const cand = [ideal, lo, hi];
      [...others, ...wants].forEach(([l, r]) => cand.push(r - hw + VPAD, l + hw - VPAD, l - hw - 2, r + hw + 2));
      let best = null;
      for (const cc of cand) {
        if (cc < lo - .01 || cc > hi + .01) continue;
        const pl = others.filter(sp => isPart(sp, cc)), miss = wants.filter(([l, r]) => (r - l) - visOf([l, r], cc) > TOL).length;
        const pen = pl.reduce((t, [l, r]) => { const v = Math.max(0, visOf([l, r], cc)); return t + 500 + 1000 * Math.min(v, (r - l) - v) / (r - l); }, 0);
        const sc = pen + miss * 50 + Math.abs(cc - ideal) * .05;
        if (!best || sc < best.sc) best = { c: cc, sc, parts: pl.length };
      }
      return { c: best.c, bad: best.parts > 0 };
    }
    function seeCZ(must, want, o = {}) {
      const r1 = seeAt(must, want, o, 1);
      if (!r1.bad) return { c: r1.c, z: 1 };
      for (const z of [1.02, 1.04, 1.06, 1.08]) { const r = seeAt(must, want, o, z); if (!r.bad) return { c: r.c, z }; }
      return { c: r1.c, z: 1 };
    }
    /* 지금 카메라가 향하는 곳(움직이는 중이면 도착 자리) */
    const camAim = () => {
      try {
        const cam = document.getElementById('cam'); let m = new DOMMatrix(getComputedStyle(cam).transform);
        const an = cam.getAnimations().find(a => a.playState === 'running');
        if (an) { const kf = an.effect.getKeyframes(); const t = kf.length && kf[kf.length - 1].transform; if (t) { const d = document.createElement('div'); d.style.transform = t; document.body.appendChild(d); m = new DOMMatrix(getComputedStyle(d).transform); d.remove(); } }
        return m.a > 0 ? { c: (500 - m.e) / m.a, y: (280 - m.f) / m.a, z: m.a } : { c: 500, y: 280, z: 1 };
      } catch (e) { return { c: 500, y: 280, z: 1 }; }
    };
    let camBusy = 0;
    const camQS = (() => { try { return !!new URLSearchParams(location.search).get('camlog'); } catch (e) { return false; } })();
    const stopCam = () => { if (!camBusy) return; try { const cam = document.getElementById('cam'), m = new DOMMatrix(getComputedStyle(cam).transform); cam.getAnimations().forEach(a => a.cancel()); if (m.a > 0) camSnap((500 - m.e) / m.a, (280 - m.f) / m.a, m.a); } catch (e) { /* 무시 */ } };
    const see = (must, want = null, dur = 1100, o = {}) => {
      lastSee = [must, want, o];
      if (!P()) return Promise.resolve();
      const { c, z } = seeCZ(must, want, o);
      const now = camAim();
      if (camQS) (window.__esCam = window.__esCam || []).push({ c: Math.round(c), z, W: Math.round(T.viewWidth()), must: union(must), want: want && union(want), dur, from: Math.round(now.c) });   // 검수용(?camlog=1)
      if (Math.abs(c - now.c) < 2 && Math.abs(z - now.z) < .005 && Math.abs(now.y - 280) < 2) return Promise.resolve();
      /* 앞 이동이 아직 도는 중이면 지금 보이는 자리에서 멈추고 거기서 이어 간다(엔진 camTo 는 마지막으로 끝난 자리에서 출발하므로 겹치면 화면이 튄다) */
      stopCam();
      if (!dur || instNow() || (RDm() && document.hidden)) { camSnap(c, 280, z); return Promise.resolve(); }
      camBusy++;
      return camTo(c, 280, z, dur).finally(() => { camBusy--; });
    };
    /* 세로: 함께 봐야 할 것이 화면 폭보다 넓을 때 차례로 옮겨 보여 준다(각 [꼭, 되도록, 머무는 ms]) */
    const tour = async list => { for (const [m, w, hold = 500] of list) { if (!P()) return; await see(m, w, 800); await sleep(hold); } };
    /* 세로에서 지금 보이는 무대 x 범위 안인지 */
    const inView = list => { const U = union(list); if (!U) return true; const v = camAim(), hw = T.viewWidth() / v.z / 2; return U[0] >= v.c - hw - 1 && U[1] <= v.c + hw + 1; };
    /* 말하는 인물이 화면 밖이면(2026-12-08 지시) 대사가 시작될 때 그쪽으로. 직전 시점의 '꼭'은 되도록 함께 */
    let noSpeakSee = false;
    const speakSee = a => {
      try {
        const cp = document.getElementById('cutPanel');
        if (!P() || noSpeakSee || !a || !a.pos || !a.pos.isConnected || +getComputedStyle(a.pos).opacity < .05 || (cp && !cp.hidden) || inView([a])) return;
        see([a], lastSee ? lastSee[0].filter(x => x !== a) : null, 900);
      } catch (e) { /* 무시 */ }
    };
    /* 화면을 돌리면: 세로가 되면 마지막 시점으로, 가로가 되면 무대 전체로(10장 첫머리 이불 확대만 그대로) */
    let closeUp = null;
    try { matchMedia('(orientation: portrait)').addEventListener('change', () => setTimeout(() => { try { document.getElementById('cam').getAnimations().forEach(a => a.cancel()); } catch (e) { /* 무시 */ } if (closeUp) { closeUp(); return; } if (P()) { if (lastSee) { const v = seeCZ(...lastSee); camSnap(v.c, 280, v.z); } } else camSnap(500, 280, 1); }, 120)); } catch (e) { /* 무시 */ }
    /* 의성어: 지금 카메라가 보여 주는(또는 옮겨 가는) 폭 안에 들어오게 x를 조인다 (세로 화면에서 '딱딱해!'가 왼쪽에 잘리던 것) */
    const pop = (x, y, w, c) => {
      const cam = P() ? camAim() : { c: T.camera.x, z: T.camera.z }, z = Math.max(1e-3, cam.z), half = T.viewWidth() / z / 2, m = Math.min(half - 10, (30 + [...w].length * 24) / Math.max(1, z));
      return T.pop(Math.min(cam.c + half - m, Math.max(cam.c - half + m, x)), y, w, c);
    };
    /* 장면 시작: 가로는 무대 전체, 세로는 '꼭'·'되도록'으로 바로 맞춘다(움직임 없이) */
    const view = (must = null, want = null) => { lastSee = null; SEEX = []; camSnap(500, 280, 1); if (must) see(must, want, 0); };
    const shuffle = a => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
    /* 그림 미리 불러오기: 첫 장면(부엌·곰·그릇) 그림만 기다리고(최대 2.5초) 나머지는 뒤에서. 못 불러온 그림은 그레이박스로 */
    const loads = {};
    Object.keys(BG).filter(k => BG[k]).forEach(k => { loads['bg_' + k] = T.preload(AS + BG[k]).then(ok => { bgOK[k] = ok; }); });
    Object.keys(ART).filter(k => ART[k]).forEach(k => { loads[k] = T.preload(AS + ART[k]).then(ok => { artOK[k] = ok; }); });
    await Promise.race([Promise.all(['bg_kitchen', 'goldi_walk', 'bear_dad', 'bear_mom', 'bear_baby', 'bowl', 'bowl_empty'].map(k => loads[k]).filter(Boolean)), new Promise(r => setTimeout(r, 2500))]);
    const cutArt = (key, draw, o = {}) => (artUrl(key) ? T.cutImage([{ src: artUrl(key), sfx: o.sfx, hold: o.hold || 2600 }], { hold: o.hold || 2600 }) : T.cut(draw, o));

    /* 배우: 안쪽 '자세' 층(lean)으로 눕기·기울기를 hop과 겹치지 않게 */
    const mk = draw => {
      let lean, api;
      const a = actor(T.world, -300, 500, g => {
        lean = el('g', {}, g);
        lean.style.transformBox = 'view-box'; lean.style.transformOrigin = '0 0'; lean.style.transition = 'transform .3s ease-out';
        api = draw(lean);
      });
      Object.assign(a, api, { lean });
      a.pose = tf => { a.lean.style.transform = tf || ''; };
      return a;
    };
    const goldi = mk(g => drawGoldi(T, g));
    goldi.name = '골디락스';
    /* 그림: 눕기(-90° 돌리기)는 누운 그림으로 바꾼다. 앉기·눕기 자세는 setMode */
    const gmode = m => { goldi.__mode = m; return goldi.setMode && goldi.setMode(m); };
    /* 세로 시점용 가로 범위(무대 단위): 서기·앉기·위에서 본 눕기 = 머리카락 폭 기준 96, 옆 침대에 누우면 머리 왼쪽 그림 상자(-165~+8). 곰은 그림 폭 170 */
    goldi.span = () => { const s = goldi.scale || 1; return goldi.__mode === 'side' ? [goldi.x - 165 * s, goldi.x + 8 * s] : [goldi.x - 48 * s, goldi.x + 48 * s]; };
    if (goldi.art) { const pose0 = goldi.pose; goldi.pose = tf => { if (/rotate/.test(tf || '')) { gmode('side'); pose0(''); } else { if (!tf) gmode('stand'); pose0(tf); } }; }
    const bears = {};
    ['dad', 'mom', 'baby'].forEach(k => { const b = bears[k] = mk(g => drawBear(T, g, k)); Object.assign(b, BEAR[k], { key: k }); b.span = () => [b.x - 85 * (b.scale || 1), b.x + 85 * (b.scale || 1)]; });
    const B = [bears.dad, bears.mom, bears.baby];
    /* 대사 연출: 목소리 주인에게 카메라. 모두 앞모습 그림이라 돌려세우지 않는다(noFace).
       골디락스는 아기 곰에게, 곰들은 골디락스에게 (골디락스가 없으면 곰 가족끼리) */
    /* 2026-12-08 세로 화면: 말하는 인물 확대(T.director)는 세로에서 시점 이동(see)과 싸워 인물이 잘리므로 쓰지 않는다
       (가로에서는 director 가 카메라를 움직이지 않았고 돌아보기도 noFace 로 꺼 두었으므로 T.faces 와 같다).
       세로: 배역 대사가 시작될 때 그 인물이 화면 밖이면 그쪽으로 옮긴다(speakSee) */
    CAST = [goldi, ...B];
    T.director(null);
    T.faces({ goldi: () => (speakSee(goldi), goldi), dad: () => (speakSee(bears.dad), bears.dad), mom: () => (speakSee(bears.mom), bears.mom), baby: () => (speakSee(bears.baby), bears.baby) });
    const vo = k => { const u = Narrator.voiceLine(k); return u && AudioFX.voice(u); }; // 말풍선 없는 소리 대사
    const cutVo = k => setTimeout(() => vo(k), 380);
    const put = (a, x, y, s = 1, parent = T.world) => {
      parent.appendChild(a.pos); a.setScale(B.includes(a) ? s * 1.08 : s); a.place(x, y); a.pose(''); a.body.style.transform = ''; a.pos.style.opacity = '';
      if (a.setFace) a.setFace('smile');
    };
    const headY = a => a.y - (a === goldi ? 150 : 215) * a.scale;
    /* 새 죽 그릇(섞인 자리)을 주인 곰 앞으로: 아빠 X170 · 엄마 X390 · 아기 X820, 골디락스 X610 자리는 비운다 */
    const toOwners = (list, ms) => Promise.all(list.map(b => { const nx = [170, 390, 820][b.i]; const a = T.anim(b.g, [{ transform: `translate(${b.x}px,${b.y}px) scale(${b.s})` }, { transform: `translate(${nx}px,${b.y}px) scale(${b.s})` }], { duration: ms, easing: 'ease-in-out' }); b.x = nx; return a; }));
    const CARD8 = [395, 605];   // 8장 가운데 그릇 동그라미(무대 x 500, 반지름 105)의 가로 범위
    /* 10장 첫머리 이불 확대: 가로는 예전 그대로(510, 340, 1.3배). 세로는 침대(340~)와 아래에서 쑥 나온 아기 곰 발(~760)이 함께 보이게 1~1.3배(예전 세로 1.8배는 발이 잘렸다) */
    const bedClose = (dur = 0) => {
      if (!P()) { closeUp = null; if (dur) return camTo(510, 340, 1.3, dur); camSnap(510, 340, 1.3); return Promise.resolve(); }
      const z = Math.max(1, Math.min(1.3, T.viewWidth() / 440));
      closeUp = () => bedClose(0); lastSee = null; stopCam();
      if (dur && !instNow() && !(RDm() && document.hidden)) return camTo(555, 340, z, dur);
      camSnap(555, 340, z); return Promise.resolve();
    };
    /* 10장 눈 마주침: 가로는 무대 전체로. 세로는 일어난 골디락스·아기 곰·엄마 곰·아빠 곰 얼굴까지 꼭(아빠 곰 몸 오른쪽 끝은 폰에서 조금 잘릴 수 있다) */
    const wakeView = () => { closeUp = null; if (!P()) return instNow() ? (camSnap(500, 280, 1), Promise.resolve()) : camTo(500, 280, 1, 700); return see([goldi, bears.baby, bears.mom, [880, 945]], [bears.dad], 700); };
    /* 해 질 녘 집 앞 라이트박스(곰 가족이 돌아오는 첫 줄): 곰 뒤 반투명 빛 타원은 떠 있는 노란 원판처럼 보여 뺐다(2026-10-24 사용자 결정, 곰은 밝은 마당 흙 위라 묻히지 않음) */
    let glows8 = [];
    const unglow8 = () => { glows8.forEach(n => n.remove()); glows8 = []; };
    const duskYard = () => {
      T.clear(); unglow8(); doorBG(T, 'door_dusk');
      B.forEach((b, i) => {
        put(b, 1180 + i * 130, 518, SIZE[i] * .8);
      });
      view([[566, 908]], [[445, 546]]);   // 세로: 곰이 걸어와 설 자리(600~840)와 문
    };
    const duskWalk = (ms = 2000) => { AudioFX.sfx('step_wood', .5); const xs = [840, 710, 600]; return Promise.all(B.map((b, i) => sleep(i * 150).then(() => b.move(xs[i], 518, ms, 'ease-out')))); };
    const stars = (x, y) => {
      const g = el('g', {}, T.fx);
      pic(T, g, 'dizzy', { box: [-38, -20, 76, 39.7] }); // 어질 별 셋 그림(600×313)
      g.animate([{ transform: `translate(${x}px,${y}px) rotate(0deg)` }, { transform: `translate(${x}px,${y}px) rotate(360deg)` }], { duration: 1100, iterations: Infinity });
      return g;
    };
    /* 아무 순서로나 다 톡 (각각 한 번씩) — 5초 지나면 남은 친구가 들썩인다 */
    async function tapAll(list, { prompt, onTap }) {
      const left = list.slice();
      while (left.length) {
        const nudge = setTimeout(() => left.forEach(a => a.pos.animate([{ translate: '0 0' }, { translate: '0 -14px' }, { translate: '0 0' }], { duration: 700, iterations: 2 })), 5000);
        const o = await T.choose(left.map(a => ({ el: a.pos, ok: true, a })), { prompt });
        clearTimeout(nudge);
        left.splice(left.indexOf(o.a), 1);
        await onTap(o.a);
      }
    }
    /* 짝 맞추기: 물건을 보여주고 → 주인 곰을 골라요 */
    async function whoseIs(item, owner, q, what, ref = null) {
      const i = B.indexOf(owner);
      return T.ask(q, () => T.choose(B.map(b => ({ el: b.pos, ok: b === owner, onWrong: async () => {
        see([b], ref ? [ref] : null, 600);   // 세로: 대답하는 곰에게(물건은 되도록 함께)
        b.setFace('o'); await b.wiggle(10, 500); b.setFace('smile');
        await say(`${b.name}: "내 ${what}${what === '그릇' ? '은' : '는'} 더 ${B.indexOf(b) < i ? '커요' : '작아요'}~"`);
      } })), { prompt: q, where: `${SNAME[i]} ${what}${what === '그릇' ? '은' : '는'} ${['가장 큰', '중간', '가장 작은'][i]} 곰 거예요.`,
        who: `${josa(owner.name, '이에요/예요')}! 반짝이는 곰을 눌러요.` }));
    }

    /* ================= 읽어 주기 (docs/READ_MODE.md): read_script_el.json 의 동사 → 놀이판 연출을 누르기 없이 감싼 얇은 함수 =================
       대본의 set 은 같은 이름이 여러 번 나온다 → 나온 순서로 놀이판 장면에 맞춘다
       kitchen: 1 곰 집 와이드 · 2 식탁 클로즈업 / table: 1 죽 세 그릇(위에서) · 2 곰 가족 귀가 · 3 새 죽 나눠 먹기 /
       living: 1 의자 세 개 · 2 의자 주인 · 3 부엌 오후(의자 고치기) / bed_side: 1 침대 세 개(위에서) · 2 누가 내 침대에(옆) */
    const rs = { n: {}, tag: '', bearsFn: null, goldiFn: null, steams: [], bowlsG: null, tops: [], chairs: [], beds: [], door: null, blanket: null, hammer: null, fix: null, tb: [], house: null, groundFlowers: [], butterfly: null,
      sitting: false, cush: null, lying: false, rWinX: 0, cam: null };
    const rInst = () => T.readInstant();
    const rHide = a => { try { a.pos.remove(); } catch (e) { /* 무시 */ } };
    const rWin = () => (bgUrl('bed_side') ? 10 : 80);   // 세로도 가로와 같은 창문 자리
    /* 장면 차리기: 가로는 무대 전체. 세로 시점(꼭, 되도록)은 함수로 맡겨 두고 'cam:wide'(곰·골디락스를 놓은 뒤)에서 맞춘다 */
    const rView = (home = null) => { rs.cam = [500, 280, 1]; rs.home = home; view(); };
    const rShowAll = (list) => list.forEach(a => { a.pos.style.opacity = ''; });
    const rSets = {
      kitchen1() {
        kitchenBG(T);
        const KY = bgUrl('kitchen') ? 10 : 0;
        sideTable(T, 680, 360 + KY, 260);
        SIZE.forEach((s, i) => bowlSide(T, T.world, 730 + i * 85, 372 + KY, s * .6));
        rs.bearsFn = () => { put(bears.dad, 280, 500 + KY); put(bears.mom, 470, 500 + KY, SIZE[1]); put(bears.baby, 620, 500 + KY, SIZE[2]); };
        rView(() => [B, [[680, 940]]]);
      },
      kitchen2() {
        kitchenBG(T);
        const TT = TABLE_TOP(), BY = TT + 30;
        rs.bearsFn = () => { put(bears.dad, 230, 478, 1.2); /* 아빠 곰 턱·입이 그릇 위로 보이게 올림(2026-11-02) */ put(bears.mom, 500, TT + 50, .86); put(bears.baby, 770, TT + 12, .6); };
        rs.bearsFn();
        tableFront(T, TT);
        rs.bowlsG = el('g', {}, T.world); rs.steams = [];
        [230, 500, 770].forEach((x, i) => {
          bowlSide(T, rs.bowlsG, x, BY, SIZE[i]);
          for (let k = 0; k < 2; k++) rs.steams.push(steam(T, rs.bowlsG, x + (k ? 1 : -1) * 92 * SIZE[i], BY - BOWL_RIM() * SIZE[i], SIZE[i] * .95));
        });
        rs.bearsFn = null;   // 이미 놓았다
        rView(() => [[bears.mom], [bears.dad, bears.baby]]);
      },
      forest1() {
        rs.house = forestBG(T, 900);
        rs.goldiFn = () => { put(goldi, 200, 505, 1.3); if (goldi.setHold) goldi.setHold(false); };
        rs.goldiFn();
        const butterfly = rs.butterfly = el('g', {}, T.world);
        const wings = artUrl('butterfly') ? pic(T, butterfly, 'butterfly', { box: [-22, -16, 44, 32] })
          : T.paper(butterfly, [['ellipse', { cx: -9, cy: 0, rx: 10, ry: 14, fill: C.persimmon }], ['ellipse', { cx: 9, cy: 0, rx: 10, ry: 14, fill: C.persimmon }], ['rect', { x: -2, y: -10, width: 4, height: 20, rx: 2, fill: C.ink }]]);
        wings.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(.3)' }, { transform: 'scaleX(1)' }], { duration: 300, iterations: Infinity });
        butterfly.style.transform = `translate(${120}px,260px)`;
        forestFront(T);
        rs.groundFlowers = [1, 2, 3].map(i => {
          const fg = el('g', { transform: `translate(${200 + i * 170 + 48},508)` }, T.world);
          if (!pic(T, fg, 'flower_g')) bouquetFlower(T, fg, i - 1);
          return fg;
        });
        rView(() => [[goldi], [[90, 150]]]);
      },
      door1() {
        rs.door = doorBG(T).door;
        rs.goldiFn = () => put(goldi, 740, 490, 1);
        rs.goldiFn(); rView(() => [[goldi, [445, 546]]]);
      },
      table1() {
        tableTopBG(T);
        const bx = [290, 520, 740], R = 110, BCY = 300;
        rs.tops = bx.map((x, i) => bowlTop(T, T.world, x, BCY, R * SIZE[i]));
        for (let k = 0; k < 4; k++) steam(T, rs.tops[0], bx[0] - 50 + k * 34, BCY + 20, 1.3);
        pic(T, rs.tops[1], 'ice', { box: [bx[1] - 37, BCY - 36, 70, 63.8] }); // 얼음 네 조각 그림(600×547)
        steam(T, rs.tops[2], bx[2], BCY + 10, .7);
        rs.goldiFn = () => put(goldi, 500, 600, 1.25);
        rs.goldiFn(); rView(() => [[TOPS5[0], TOPS5[1]], [goldi]]); SEEX = TOPS5;
      },
      table2() {
        const xs = shuffle([200, 500, 800]);
        rs.bearPos = B.map((b, i) => [xs[i], 530]);
        rs.kitchen8 = () => {
          T.clear(); unglow8(); kitchenBG(T);
          sideTable(T, 330, 330, 340);
          SIZE.forEach((s, i) => bowlSide(T, T.world, 255 + i * 85, 342, s * .6, { full: false }));
          rView(() => [[bears.dad], [[230, 530]]]);
        };
        if (bgUrl('door_dusk')) {   // 해 질 녘 집 앞 라이트박스: 첫 줄에 걸어 돌아오고, 다음 줄(아빠 곰 투덜)에서 부엌으로 넘긴다
          rs.dusk8 = 'yard';
          const dHome = () => [[[566, 908]], [[445, 546]]];
          rs.bearsFn = () => { duskYard(); rs.cam = [500, 280, 1]; rs.home = dHome; };
          duskYard(); rs.cam = [500, 280, 1]; rs.home = dHome;
          return;
        }
        rs.kitchen8();
        rs.bearsFn = () => B.forEach((b, i) => put(b, 1350, 530, SIZE[i]));   // 산책에서 돌아온다 (bears:walk 로 자리에 선다)
      },
      table3() {
        kitchenBG(T, true);
        const TT = TABLE_TOP();
        rs.bearsFn = () => { put(bears.dad, 170, 525, 1.15); put(bears.mom, 390, TT + 52, .82); put(bears.baby, 820, TT + 12, .6); [bears.dad, bears.mom, bears.baby].forEach(a => a.setFace('happy')); };
        rs.goldiFn = () => { put(goldi, 610, TT + 42, 1.1); goldi.setFace('happy'); };
        rs.goldiFn();
        tableFront(T, TT);
        const xs = [240, 500, 760];
        rs.tb = SIZE.map((s, i) => Object.assign(bowlSide(T, T.world, xs[i], TT + 70, s, { full: false }), { x: xs[i], y: TT + 70, s, i }));
        rView(() => [[bears.mom, goldi], [bears.dad, bears.baby]]); SEEX = rs.tb;
      },
      living1() {
        livingBG(T);
        rs.chairs = [chair(T, T.world, 190, 500, SIZE[0]), chair(T, T.world, 480, 500, SIZE[1], { cushion: true }), chair(T, T.world, 790, 500, SIZE[2])];
        rs.goldiFn = () => put(goldi, 640, 510, 1.08);
        rs.goldiFn(); rView(() => [[rs.chairs[0], rs.chairs[1]], [goldi]]); SEEX = rs.chairs;
      },
      living2() {
        livingBG(T);
        const cx9 = [120, 300, 450];
        rs.chairs = SIZE.map((s, i) => chair(T, T.world, cx9[i], 500, s, { cushion: i === 1, tier: i }));
        rs.chairs[2].setBroken(1);
        const xs = shuffle([610, 770, 910]);
        rs.bearsFn = () => B.forEach((b, i) => put(b, xs[i], 530, SIZE[i]));
        rView(() => [[bears.dad], [rs.chairs[0]]]); SEEX = rs.chairs;
      },
      living3() {
        kitchenBG(T, true);
        const lx = [330, 500, 650, 770, 910];
        rs.bearsFn = () => { put(bears.dad, lx[4], 510, SIZE[0]); put(bears.mom, lx[3], 510, SIZE[1]); put(bears.baby, lx[2], 515, SIZE[2]); bears.baby.setFace('cry'); };
        rs.goldiFn = () => { put(goldi, lx[0], 510, 1.08); goldi.setFace('sorry'); };
        rs.goldiFn();
        rs.fix = chair(T, T.world, lx[1], 510, SIZE[2]); rs.fix.setBroken(1);
        const hammer = rs.hammer = T.el('g', {}, T.fx);
        if (artUrl('hammer')) pic(T, T.el('g', { transform: 'rotate(-27)' }, hammer), 'hammer', { box: [-47.2, -25, 78, 102.5] });
        else T.paper(hammer, [['rect', { x: -5, y: -10, width: 10, height: 60, rx: 4, fill: C.bark }], ['rect', { x: -22, y: -24, width: 44, height: 18, rx: 4, fill: '#9A938C' }]]);
        hammer.setAttribute('transform', `translate(${rs.fix.x - 70},380) rotate(-30)`); hammer.style.opacity = '0'; hammer.style.pointerEvents = 'none';
        rView(() => [[goldi], [rs.fix, bears.baby]]); SEEX = [rs.fix];
      },
      bed_side1() {
        bedroomTopBG(T);
        const baseL = el('g', {}, T.world), midL = el('g', {}, T.world), topL = el('g', {}, T.world);
        const bxs = [190, 470, 790];
        const bY = bgUrl('bed_top') && artUrl('bed_big') ? 545 : 470;
        rs.beds = [bedTop(T, baseL, topL, bxs[0], bY, SIZE[0], 'hard'), bedTop(T, baseL, topL, bxs[1], bY, SIZE[1], 'soft'), bedTop(T, baseL, topL, bxs[2], bY, SIZE[2], 'quilt')];
        rs.goldiFn = () => put(goldi, 630, 540, GOLDI_BED, midL);
        rs.goldiFn(); rView(() => [[goldi], [rs.beds[1].span, rs.beds[2].span]]); SEEX = rs.beds.map(b => b.span);
      },
      bed_side2() {
        const winX = rs.rWinX = rWin();
        bedroomSideBG(T, winX); bedSide(T);
        rs.goldiFn = () => { put(goldi, BED_SIDE_ART() ? 518 : 548, BED_SIDE_ART() ? 385 : 386, GOLDI_BED); goldi.pose('rotate(-90deg)'); goldi.setFace('sleep'); };
        rs.goldiFn();
        rs.blanket = blanketSide(T);
        rView(() => [[goldi], [bears.baby]]);
      },
    };
    const rSet = key => {
      if (key === 'kitchen') { if (!rs.n.kitchen) amb('birds_chirp_1'); else if (rs.n.kitchen === 1) amb('pot_boil', .25, 3); else stopAmb(); } else if (key === 'forest') amb('birds_chirp_2', .25, 4); else if (key === 'table' && rs.n.table === 1) amb('crickets_night_1', .25, 4); else stopAmb();
      T.clear(); unglow8(); rs.dusk8 = null; closeUp = null; rs.n[key] = (rs.n[key] || 0) + 1; rs.tag = key + rs.n[key];
      rs.bearsFn = rs.goldiFn = null; rs.sitting = rs.lying = false; rs.steams = []; rs.cush = null;
      [goldi, ...B].forEach(rHide);
      (rSets[rs.tag] || (() => console.warn('[read] set 모름', rs.tag)))();
    };
    const rLast = new Set();
    const rFace = f => ({ hot: 'tongue', brr: 'brr', smile: 'smile', sleepy: 'yawn', sorry: 'sorry', happy: 'happy' }[f] || f);
    const rBack = async () => {   // 앉거나 누워 있던 자리에서 일어선다
      if (rs.cush) { rs.cush.remove(); rs.cush = null; }
      if (rs.sitting) { rs.sitting = false; gmode('stand'); goldi.setFace('smile'); if (!rInst()) await goldi.move(640, 510, 400); else goldi.place(640, 510); }
      if (rs.lying) { rs.lying = false; gmode('stand'); goldi.setScale(GOLDI_BED); goldi.setFace('smile'); goldi.place(630, 540); if (!rInst()) await sleep(200); }
    };
    const rSizeIdx = s => ({ big: 0, mid: 1, small: 2 }[s]);
    /* 세로: 장면의 기본 시점(rView 에 맡긴 꼭·되도록)으로. 읽어 주기 낭독은 카메라를 기다리지 않는다 */
    const rHome = (dur = 0) => { if (!P() || !rs.home || closeUp) return; const h = rs.home(); see(h[0], h[1] || null, rInst() ? 0 : dur); };
    const rSee = (m, w = null, dur = 700) => { see(m, w, rInst() ? 0 : dur); };
    const rDuskSwap = async () => {   // 해 질 녘 집 앞 → 부엌(곰은 바로 자리에)
      rs.dusk8 = null;
      const go = () => { rs.kitchen8(); B.forEach((b, i) => put(b, rs.bearPos[i][0], rs.bearPos[i][1], SIZE[i])); rHome(0); };
      if (rInst()) go(); else await T.sceneCard(null, go, bears.dad.pos);
    };
    const rBear = async (k, verb, a1, a2) => {
      if (rs.dusk8 === 'swap') await rDuskSwap();
      const b = bears[k]; if (!b) return console.warn('[read] 곰 모름', k);
      if (verb === 'wave') { rSee([b], B, 600); b.setFace('happy'); b.hop(24, 420); pop(b.x, headY(b) - 40, '안녕!', k === 'dad' ? C.bark : k === 'mom' ? C.persimmon : C.pine); return sleep(500); }
      if (verb === 'blow') { rSee([b], null, 500); b.setFace('o'); setTimeout(() => b.setFace('smile'), 500); blow(T); pop(b.x, 300, '후~', C.pine); return sleep(350); }
      if (verb === 'grumble') { b.setFace('o'); setTimeout(() => b.setFace('smile'), 1500); b.wiggle(8, 400); return; }
      if (verb === 'cry') { rSee([b], null, 600); b.setFace('cry'); AudioFX.babyCry(); return; }
      if (verb === 'hug') { rSee([b], [k === 'mom' ? bears.baby : goldi], 700); b.setFace('happy'); b.hop(20, 400); return; }
      if (verb === 'peek') { b.setFace('o'); b.hop(10, 300); return; }
      if (verb === 'stand') return;
      if (verb === 'at') { const [x, y] = String(a1).split(',').map(Number); put(b, x, (b.y > 0 && b.y < 700 && b.x > -100) ? b.y : 520, SIZE[2]); return; }
      if (verb === 'walk') {
        const [x, ms] = String(a1).split(',').map(Number);
        if (k === 'baby' && rs.tag === 'bed_side2' && !rInst()) cue('tiptoe_pizz', .8);
        AudioFX.sfx('step_wood', .5);
        rSee([at(b, x)], [goldi], 900);
        return b.move(x, b.y, ms || 1500);
      }
      console.warn('[read] 곰 동사 모름', k, verb);
    };
    const READ_ACTS = {
      set: key => {
        if (key === 'living' && rs.n.living === 1 && rs.tag === 'table2' && !rInst()) return T.sceneCard('의자 주인', () => rSet('living'));
        return rSet(key);
      },
      cam: a => {
        if (a === 'wide') { if (P() && rs.home) return rHome(700); const c = rs.cam || [500, 280, 1]; return rInst() ? camSnap(...c) : camTo(c[0], c[1], c[2], 700); }
        const [x, y, z] = String(a).split(',').map(Number); return rInst() ? camSnap(x, y, z || 1) : camTo(x, y, z || 1, 800);
      },
      bears: (verb, a1) => {
        if (verb === 'show') {
          if (rs.tag === 'bed_side2') { const wake = rs.wake; return; }
          if (rs.bearsFn) { rs.bearsFn(); rHome(0); } return;
        }
        if (verb === 'hide') { B.forEach(rHide); return; }
        if (verb === 'walk') {
          const [x, ms] = String(a1).split(',').map(Number);
          if (rs.dusk8 === 'yard') {   // 집 앞으로 걸어오는 동안 첫 줄을 읽는다(기다리지 않음)
            rs.dusk8 = 'swap';
            if (rInst()) { const xs = [840, 710, 600]; B.forEach((b, i) => b.place(xs[i], 518)); } else duskWalk(ms || 2000);
            return;
          }
          AudioFX.sfx('step_wood', .5);
          if (x > 1000) { B.forEach((b, i) => setTimeout(() => b.move(b.x + 900, b.y, 1400, 'ease-in'), i * 150)); return sleep(1400); }
          const ps = rs.bearPos || B.map(b => [b.x, b.y]);
          rSee([bears.dad], B.map((b, i) => at(b, ps[i][0])), 900);
          B.forEach((b, i) => { b.face && 0; b.move(ps[i][0], ps[i][1], ms || 1800, 'ease-out'); });
          return sleep(ms || 1800);
        }
        console.warn('[read] bears 동사 모름', verb);
      },
      bear: rBear_ => 0,
    };
    READ_ACTS.bear = (k, verb, ...rest) => rBear(k, verb, rest.join(':'));
    Object.assign(READ_ACTS, {
      async lullaby() {
        if (rInst()) return;
        bgmDip(0);
        try { await lullaby(THEME); } finally { bgmUp(); }
      },
      bowls: (verb, n) => {
        if (verb === 'steam') {
          if (rs.tag === 'kitchen2' && +n === 1) { const k = Math.floor(rs.steams.length * 2 / 3); rs.steams.splice(0, k).forEach(s => s.animate([{ opacity: .9 }, { opacity: 0 }], { duration: 600, fill: 'forwards' })); AudioFX.sfx('whoosh', .3); }
          return;
        }
        if (verb === 'fill') return (async () => {
          const order = [rs.tb[2], rs.tb[1], rs.tb[0]];
          for (let k = 0; k < 3; k++) {
            const good = order[k]; good.setFull(true);
            steam(T, good.g, 0, -BOWL_RIM(), 1); // 김은 그릇 안에(그릇과 같이 주인 앞으로 옮겨지게)
            T.tone(440 + k * 110, .25, { type: 'triangle', vol: .16 });
            await sleep(rInst() ? 0 : 600);
          }
          await toOwners(rs.tb, rInst() ? 1 : 600);
          rSee([goldi, [565, 655]], [bears.mom, bears.baby], 800);
          const gb = bowlSide(T, T.world, 610, TABLE_TOP() + 102, .55, { full: true });
          gb.g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
          [bears.dad, bears.mom, goldi, bears.baby].forEach((a, i) => setTimeout(() => { a.hop(20, 320); AudioFX.chomp(); }, i * 180));
          AudioFX.sfx('bell', .5);
        })();
      },
      flowers: (verb, n) => {
        if (verb !== 'pick') return;
        return (async () => {
          const NUM = ['하나', '둘', '셋'], tf = (x, y, k) => `translate(${x}px,${y}px) scale(${k})`;
          for (let i = 1; i <= 3; i++) {
            const nx = 200 + i * 170;
            rSee([at(goldi, nx), [nx + 50, nx + 125]], null, 700);
            goldi.move(nx, 505, 600); goldi.hop(18, 300);
            AudioFX.sfx('step_grass', .6) || T.tone(300, .1);
            const fx = nx + 85, fl = el('g', {}, T.world); fl.style.transform = tf(fx, 508, .01);
            if (!pic(T, fl, 'flower_g')) bouquetFlower(T, fl, 1);
            const gf = rs.groundFlowers[i - 1];
            setTimeout(() => { if (!goldi.art) goldi.lean.style.transform = 'rotate(26deg) scale(1,.9)'; setTimeout(() => { gf.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }); AudioFX.sfx('pop', .6) || T.tone(700, .1); pop(nx, 200 + (i % 2) * 70, `꽃 ${NUM[i - 1]}!`, C.persimmon); }, 260); setTimeout(() => { goldi.lean.style.transform = ''; }, 620); }, 620);
            rs.butterfly.animate([{ transform: rs.butterfly.style.transform }, { transform: `translate(${nx - 60}px,${230 - (i % 2) * 40}px)` }], { duration: 900, easing: 'ease-in-out', fill: 'forwards' });
            rs.butterfly.style.transform = `translate(${nx - 60}px,${230 - (i % 2) * 40}px)`;
            await sleep(650);
            fl.animate([{ transform: tf(fx, 508, .01) }, { transform: tf(fx, 508, 1.8) }], { duration: 350, easing: 'ease-out', fill: 'forwards' });
            await sleep(250);
            if (goldi.art) { goldi.setBend(true); setTimeout(() => goldi.setBend(false), 800); }
            await sleep(450);
            T.tone([600, 900], .12, { type: 'sine', vol: .1 });
            fl.animate([{ transform: tf(fx, 508, 1.8) }, { transform: tf(nx + 28, 430, .9) }], { duration: 450, easing: 'ease-in', fill: 'forwards' });
            await sleep(450); fl.remove();
            await sleep(500);
          }
          if (goldi.setHold) goldi.setHold(true);
          goldi.setFace('o');
          rSee([goldi, [CABIN.box[0], CABIN.box[0] + CABIN.box[2]]], null, 700);
          const h = rs.house, hx = h.ax != null ? h.ax : 900, hy = h.ay != null ? h.ay : 392, hs = h.as || .55;
          h.animate([{ transform: `translate(${hx}px,${hy}px) scale(${hs})` }, { transform: `translate(${hx}px,${hy}px) scale(${hs * 1.27})` }, { transform: `translate(${hx}px,${hy}px) scale(${hs})` }], { duration: 900 });
        })();
      },
      door: verb => { if (verb === 'open') { rs.door.style.transform = 'scaleX(.12)'; return sleep(rInst() ? 0 : 900); } },
      chair: verb => {
        if (verb === 'crack') return (async () => {
          const c = rs.chairs[2]; rSee([c], null, 500); if (!rInst()) cue('whistle_down', .7); AudioFX.sfx('chop') || AudioFX.bonk(); c.setBroken(1);
          goldi.setFace('o'); await goldi.move(c.x, 505, 250, 'ease-in');
          thud(T); T.shake();
          const st = stars(c.x, 340); setTimeout(() => st.remove(), 1800);
        })();
        if (verb === 'fix') return (async () => {
          rs.hammer.style.opacity = '1';
          const fix = rs.fix;
          rSee([fix, goldi, bears.baby], null, 700);
          for (let i = 1; i <= 5; i++) {
            knock(T);
            rs.hammer.animate([{ transform: `translate(${fix.x - 70}px,380px) rotate(-30deg)` }, { transform: `translate(${fix.x - 50}px,400px) rotate(20deg)` }, { transform: `translate(${fix.x - 70}px,380px) rotate(-30deg)` }], { duration: 300 });
            fix.setBroken(1 - i / 5);
            (i % 2 ? goldi : bears.baby).hop(16, 300);
            await sleep(450);
          }
          rs.hammer.remove();
        })();
      },
      blanket: verb => {
        if (verb !== 'lift') return;
        return (async () => {
          if (!rInst()) await bedClose(600);   // 가로는 예전 그대로 1.3배, 세로는 침대와 아기 곰이 함께 보이게
          rs.blanket.style.transition = 'transform .5s, opacity .5s'; rs.blanket.style.transform = 'translateY(-30px)'; rs.blanket.style.opacity = '.0';
          await sleep(400);
        })();
      },
      goldi: (verb, a1, a2) => {
        if (verb === 'hide') return rHide(goldi);
        if (verb === 'at') { if (rs.goldiFn) { rs.goldiFn(); rHome(0); } return; }
        if (verb === 'walk') return (async () => { AudioFX.sfx('step_grass', .6); rSee([at(goldi, 250)], [[90, 150]], 900); await goldi.move(250, goldi.y, 2000); })();
        if (verb === 'face') { goldi.setFace(rFace(a1)); if (a1 === 'hot') { hot(T); goldi.hop(30, 400); } if (a1 === 'brr') { brr(T); goldi.wiggle(6, 400); } return; }
        if (verb === 'knock') return (async () => { for (let k = 0; k < 2; k++) { goldi.hop(10, 250); await sleep(650); } })();
        if (verb === 'tiptoe') return (async () => {
          AudioFX.sfx('step_wood', .5);
          goldi.setFace('o');
          goldi.pos.style.transition = 'opacity .8s'; goldi.pos.style.opacity = '0';
          await goldi.move(495, 412, 900); goldi.pos.style.transition = '';
        })();
        if (verb === 'eat') return (async () => {
          const i = rSizeIdx(a1);
          rSee([TOPS5[i]], [goldi], 600);
          if (i === 2) { goldi.setFace('happy'); for (let k = 0; k < 3; k++) { AudioFX.chomp(); await sleep(450); } const t = rs.tops[2]; if (t.setEmpty) t.setEmpty(); else { const inner = t.querySelectorAll('circle')[1]; if (inner) inner.setAttribute('fill', '#C9B48E'); } [...t.querySelectorAll('.glSteam')].forEach(p => p.remove()); return; }
          goldi.hop(14, 300); AudioFX.chomp(); await sleep(500);
        })();
        if (verb === 'sit') return (async () => {
          await rBack(); const i = rSizeIdx(a1), c = rs.chairs[i];
          rSee([c], null, 600);
          AudioFX.hop(); gmode('sit'); goldi.place(c.x, c.seatTop + 38 * goldi.scale); rs.sitting = true;
          if (i === 0) { goldi.hop(40, 400); goldi.setFace('o'); goldi.legs.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(14deg)' }, { transform: 'rotate(-14deg)' }, { transform: 'rotate(0deg)' }], { duration: 600, iterations: 3 }); }
          if (i === 1) {
            goldi.setFace('o'); AudioFX.cushion();
            rs.cush = pic(T, T.world, 'cushion', { box: [c.x - 62, c.seatTop + 5, 124, 92.6] }); // 방석 그림(600×448)
            if (!rInst()) await goldi.move(c.x, goldi.y + 46, 600, 'ease-in'); else goldi.place(c.x, goldi.y + 46);
          }
          if (i === 2) { goldi.hop(16, 300); goldi.setFace('happy'); }
        })();
        if (verb === 'lie') return (async () => {
          await rBack(); const i = rSizeIdx(a1), bd = rs.beds[i];
          rSee([bd.span], null, 600);
          const s = GOLDI_BED; gmode('lie'); goldi.setScale(s); goldi.place(bd.headX != null ? bd.headX : bd.cx, bd.headY + 150 * s); rs.lying = true;
          goldi.setFace(i === 2 ? 'happy' : 'o');
          if (i === 0) { await goldi.hop(40, 380); AudioFX.bonk(); await goldi.hop(20, 300); AudioFX.bonk(); }
          if (i === 1) { goldi.body.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(9px)' }, { transform: 'translateY(4px)' }], { duration: 700, fill: 'forwards' }); AudioFX.cushion(); await sleep(700); goldi.body.getAnimations().forEach(a => a.cancel()); }
        })();
        if (verb === 'sleep') { if (rs.tag === 'bed_side2') { if (rs.goldiFn) rs.goldiFn(); } else { goldi.setFace('sleep'); if (!rInst()) cue('sleepy_tuba', .6); } return; }
        if (verb === 'wake') return (async () => {
          goldi.pose(''); goldi.setFace('o'); goldi.place(500, 400); goldi.hop(50, 450); if (rInst()) AudioFX.pop_out(); else if (cue('surprise_sting', .7) === false) AudioFX.pop_out();
          put(bears.dad, 910, 520, SIZE[0]); put(bears.mom, 790, 520, SIZE[1]); put(bears.baby, 690, 520, SIZE[2]);   // 세로도 가로와 같은 자리
          B.forEach(b => b.setFace('o'));
          rs.blanket.style.opacity = '';
          if (P()) wakeView(); else if (!rInst()) await camTo(500, 280, 1, 700);
        })();
        if (verb === 'run') return (async () => {
          const winX = rs.rWinX; if (rInst()) AudioFX.whoosh(); else if (cue('zip_away', .7) === false) AudioFX.whoosh();
          rSee([at(goldi, winX + 75), [winX + 10, winX + 160]], null, 700);
          await goldi.move(winX + 75, 470, 700, 'ease-in'); await goldi.move(winX + 75, 320, 300, 'ease-out');
        })();
        if (verb === 'turn') { rSee([at(goldi, rs.rWinX + 120)], [bears.baby], 600); return goldi.move(rs.rWinX + 120, 505, 400, 'ease-in'); }
        console.warn('[read] goldi 동사 모름', verb);
      },
      cut: k => {
        const F = { hot: svg => cutFace(T, svg, 'tongue', '앗 뜨거!'), cold: svg => cutFace(T, svg, 'brr', '부르르!'), crack: svg => cutCrack(T, svg), eyes: svg => cutEyes(T, svg), skirt: svg => cutSkirt(T, svg) };
        return cutArt('cut_' + k, F[k], { hold: { hot: 2000, cold: 2000, crack: 1800, eyes: 2400, skirt: 2200 }[k], sfx: k === 'crack' ? 'pow' : undefined });
      },
      vo: k => { const p = vo(k); return /^hi_/.test(k) ? p : undefined; },
      fx: n => {
        if (n === 'knock') return knock(T);
        if (n === 'creak') return AudioFX.sfx('creak') || T.tone([300, 180], .8, { type: 'sawtooth', vol: .08 });
        if (n === 'pow') return AudioFX.sfx('chop') || AudioFX.bonk();
        if (n === 'thud') { thud(T); T.shake(); return; }
        if (n === 'giggle') return giggle(T);
        if (n === 'snore') return snore(T);
        if (n === 'hammer') return knock(T);
        if (n === 'ding') return rInst() ? (AudioFX.sfx('ding') || AudioFX.ding()) : cue('ding_glock', .8) === false ? (AudioFX.sfx('ding') || AudioFX.ding()) : undefined;
        return AudioFX.sfx(n);
      },
      pop: spec => { const [x, y, ...w] = String(spec).split(','); pop(+x, +y, w.join(','), C.persimmon); },
      finale: () => { finaleMusic(); return null; }, // 끝 음악(2026-10-31). 놀이판은 끝 노래 〈곰 세 마리〉 녹음이 있어 따로 넣지 않음
    });
    if (T.reading()) intro.go(300); // 시작 음악 (읽어 주기)
    if (T.reading()) {
      const verbTimeoutMs = { lullaby: THEME.dur * 1000 + 1200 };
      const rr = await T.readPlay(READ_ACTS, { verbTimeoutMs }).finally(() => bgmOff(3));
      await finaleWait(); // 끝 음악이 끝날 때까지 기다림(화면을 꺼도 계속)
      stopAmb();
      return rr;
    }

    /* ---------- 1. 곰 집 아침 (부엌 와이드) ---------- */
    kitchenBG(T);
    const KY = bgUrl('kitchen') ? 10 : 0; // 그림 속 바닥(무대 y≈430~560) 위에 발이 닿게
    sideTable(T, 680, 360 + KY, 260);
    SIZE.forEach((s, i) => bowlSide(T, T.world, 730 + i * 85, 372 + KY, s * .6)); // 탁자 윗면 가운데에 놓이게 조금 내림
    put(bears.dad, 280, 500 + KY); put(bears.mom, 470, 500 + KY, SIZE[1]); put(bears.baby, 620, 500 + KY, SIZE[2]);
    view(B, [[680, 940]]);   // 세로: 곰 세 식구(되도록 그릇 탁자도)
    await T.curtain(true);
    amb('birds_chirp_1');
    intro.go(); // 시작 음악 (놀이)
    await say('숲속 통나무집에 곰 세 식구가 살았어요.');
    const hiBear = async b => {
      see([b], B, 600);
      const vp = vo('hi_' + b.key); b.setFace('happy'); b.hop(24, 420);
      pop(b.x, headY(b) - 40, '안녕!', b.key === 'dad' ? C.bark : b.key === 'mom' ? C.persimmon : C.pine);
      await Promise.all([vp, sleep(700)]); // 한 곰의 인사를 끝까지 듣고 다음 곰으로(2026-11-24 아스트라)
    };
    const first = (await T.ask('곰 가족을 톡 눌러서 인사해요!', () => T.choose(B.map(a => ({ el: a.pos, ok: true, a })), { prompt: '곰을 톡 눌러서 안녕!' }))).a; // 한 마리만 누르면 나머지는 저절로 (2026-10-19)
    for (const b of [first, ...B.filter(b => b !== first)]) await hiBear(b);
    await say('아빠 곰은 굵은 목소리, 아기 곰은 가느다란 목소리예요.');

    /* ---------- 2. 앗 뜨거 (식탁 클로즈업) ---------- */
    let bowlsG, steams = [];
    await T.sceneCard('앗 뜨거!', () => {
      amb('pot_boil', .25, 3);
      T.clear(); kitchenBG(T);
      const TT = TABLE_TOP(), BY = TT + 30; // 식탁 윗단 · 그릇 바닥 (곰 발은 식탁 뒤에 숨는다)
      put(bears.dad, 230, 478, 1.2); /* 아빠 곰 턱·입이 그릇 위로 보이게 올림(2026-11-02) */ put(bears.mom, 500, TT + 50, .86); put(bears.baby, 770, TT + 12, .6);
      tableFront(T, TT);
      bowlsG = el('g', {}, T.world);
      el('rect', { x: 100, y: 160, width: 800, height: BY - 150, fill: '#fff', opacity: 0 }, bowlsG);
      steams = [];
      [230, 500, 770].forEach((x, i) => {
        bowlSide(T, bowlsG, x, BY, SIZE[i]);
        for (let k = 0; k < 2; k++) steams.push(steam(T, bowlsG, x + (k ? 1 : -1) * 92 * SIZE[i], BY - BOWL_RIM() * SIZE[i], SIZE[i] * .95)); // 김은 그릇 양옆으로 (곰 얼굴을 가리지 않게)
      });
      view([bears.mom], [bears.dad, bears.baby]);   // 세로: 죽을 끓인 엄마 곰 가운데
    }, bears.mom.pos);
    await say('엄마 곰이 맛있는 죽을 끓였어요. 그런데 너무 뜨거워요!');
    /* 세로: 셋이 한 화면에 안 들어가 곰마다 두 번씩 이어 불고(아빠 → 엄마 → 아기) 시점이 따라간다. 가로는 그대로 돌아가며 */
    const blowStep = i => {
      const b = P() ? B[Math.floor((i - 1) / 2)] : B[(i - 1) % 3];
      if (P() && i % 2) see([b], null, 600);
      b.setFace('o'); setTimeout(() => b.setFace('smile'), 500);
      blow(T); pop(b.x, 300, '후~', C.pine);
      const s = steams.splice(Math.floor(Math.random() * steams.length), 1)[0];
      s && s.animate([{ opacity: .9 }, { opacity: 0 }], { duration: 400, fill: 'forwards' });
    };
    await T.ask('톡 눌러서 후후 불어 줘요!', () => T.tap(bowlsG, { prompt: '죽을 톡! 후후!' })); // 한 번 누르면 나머지는 저절로 (2026-10-19)
    for (let i = 1; i <= 6; i++) { await blowStep(i); await sleep(450); }
    await sleep(400);
    see([bears.mom], [bears.dad, bears.baby], 800);
    await say('후후, 후후! 곰 세 식구가 김이 모락모락 나는 죽을 불었어요.');
    await say('김이 줄었지만, 아직 뜨거워요.');
    await say('아빠 곰: "죽이 식을 동안 산책 다녀오자!"');
    await say('곰 가족은 뚜벅뚜벅, 사이좋게 숲으로 나갔어요.');
    B.forEach((b, i) => setTimeout(() => b.move(b.x + 900, b.y, 1400, 'ease-in'), i * 150));
    AudioFX.sfx('step_wood', .5);
    await sleep(1400);

    /* ---------- 3. 숲길 골디락스 (눈높이) ---------- */
    let area, butterfly, house, groundFlowers = [];
    await T.sceneCard('숲길', () => {
      amb('birds_chirp_2', .25, 4);
      T.clear(); house = forestBG(T, 900);
      put(goldi, 200, 505, 1.3); if (goldi.setHold) goldi.setHold(false); // 꽃을 따기 전엔 빈손
      butterfly = el('g', {}, T.world);
      const wings = artUrl('butterfly') ? pic(T, butterfly, 'butterfly', { box: [-22, -16, 44, 32] })
        : T.paper(butterfly, [['ellipse', { cx: -9, cy: 0, rx: 10, ry: 14, fill: C.persimmon }], ['ellipse', { cx: 9, cy: 0, rx: 10, ry: 14, fill: C.persimmon }], ['rect', { x: -2, y: -10, width: 4, height: 20, rx: 2, fill: C.ink }]]);
      wings.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(.3)' }, { transform: 'scaleX(1)' }], { duration: 300, iterations: Infinity });
      butterfly.style.transform = `translate(${120}px,260px)`;
      forestFront(T);
      groundFlowers = [1, 2, 3].map(i => {
        const fg = el('g', { transform: `translate(${200 + i * 170 + 48},508)` }, T.world);
        if (!pic(T, fg, 'flower_g')) bouquetFlower(T, fg, i - 1);
        return fg;
      });
      area = el('rect', { x: -400, y: -400, width: 1800, height: 1400, fill: '#fff', opacity: 0 }, T.world);
      view([goldi], [[90, 150]]);   // 세로: 골디락스와 나비
    }, goldi.pos);
    await say('숲속에는 금빛 머리 골디락스가 살았어요.');
    await say('골디락스는 콧노래를 흥얼흥얼, 깡충깡충 숲길을 걸었어요.');
    await say('꽃향기가 솔솔, 나비가 팔랑팔랑 날아다녔어요.');
    const NUM = ['하나', '둘', '셋'];
    // 걸어와 멈추면 발치에 꽃이 피고, 허리를 숙여 꺾으면 손으로 쏙 올라간다
    const pickFlower = async (nx, i) => {
      const fx = nx + 85, tf = (x, y, k) => `translate(${x}px,${y}px) scale(${k})`;
      const fl = el('g', {}, T.world); fl.style.transform = tf(fx, 508, .01);
      if (!pic(T, fl, 'flower_g')) bouquetFlower(T, fl, 1);
      await sleep(650);
      if (!fl.isConnected) return;
      fl.animate([{ transform: tf(fx, 508, .01) }, { transform: tf(fx, 508, 1.8) }], { duration: 350, easing: 'ease-out', fill: 'forwards' });
      await sleep(250);
      if (goldi.art) { goldi.setBend(true); setTimeout(() => goldi.setBend(false), 800); }
      else goldi.body.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(22deg)' }, { transform: 'rotate(22deg)' }, { transform: 'rotate(0)' }], { duration: 900, easing: 'ease-in-out' });
      await sleep(450);
      T.tone([600, 900], .12, { type: 'sine', vol: .1 });
      fl.animate([{ transform: tf(fx, 508, 1.8) }, { transform: tf(nx + 28, 430, .9) }], { duration: 450, easing: 'ease-in', fill: 'forwards' });
      await sleep(450);
      fl.remove();
    };
    const walkStep = i => {
      const nx = 200 + i * 170;
      see([at(goldi, nx), [nx + 50, nx + 125]], null, 700);   // 세로: 걸어갈 자리와 발치 꽃
      goldi.move(nx, 505, 600); goldi.hop(18, 300);
      AudioFX.sfx('step_grass', .6) || T.tone(300, .1);
      pickFlower(nx, i);
      const fl = groundFlowers[i - 1];
      setTimeout(() => { // 도착하면 허리를 숙여 꽃을 쏙 뽑는다
        if (!goldi.art) goldi.lean.style.transform = 'rotate(26deg) scale(1,.9)';
        setTimeout(() => {
          fl.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' });
          AudioFX.sfx('pop', .6) || T.tone(700, .1);
          pop(nx, 200 + (i % 2) * 70, `꽃 ${NUM[i - 1]}!`, C.persimmon);
        }, 260);
        setTimeout(() => { goldi.lean.style.transform = ''; }, 620);
      }, 620);
      butterfly.animate([{ transform: butterfly.style.transform }, { transform: `translate(${nx - 60}px,${230 - (i % 2) * 40}px)` }], { duration: 900, easing: 'ease-in-out', fill: 'forwards' });
      butterfly.style.transform = `translate(${nx - 60}px,${230 - (i % 2) * 40}px)`;
    };
    // 저절로 (2026-10-19 톡 조작 정리)
    for (let i = 1; i <= 3; i++) { await walkStep(i); await sleep(1000); }
    area.remove();
    if (goldi.setHold) goldi.setHold(true);
    await sleep(700);
    goldi.setFace('o');
    see([goldi, [CABIN.box[0], CABIN.box[0] + CABIN.box[2]]], null, 700);   // 세로: 먼 통나무집까지
    const hx = house.ax != null ? house.ax : 900, hy = house.ay != null ? house.ay : 392, hs = house.as || .55;
    house.animate([{ transform: `translate(${hx}px,${hy}px) scale(${hs})` }, { transform: `translate(${hx}px,${hy}px) scale(${hs * 1.27})` }, { transform: `translate(${hx}px,${hy}px) scale(${hs})` }], { duration: 900 });
    await say('꽃을 세 송이 땄어요. 어? 저기 통나무집이 있어요!');

    /* ---------- 4. 커다란 문 (로우앵글) ---------- */
    let door;
    await T.sceneCard('똑똑똑', () => {
      T.clear(); door = doorBG(T).door;
      put(goldi, 740, 490, 1);
      view([goldi, [445, 546]]);   // 세로: 골디락스와 문
    }, goldi.pos);
    await say('골디락스는 통나무집 문 앞으로 다가갔어요.');
    await T.ask('우와, 커다란 문이에요. 문을 톡 두드려 봐요.', () => T.tap(door, { prompt: '문을 톡! 똑똑 두드려요.' }));
    for (let k = 0; k < 2; k++) { knock(T); pop(560, 200 + k * 60, '똑똑!', C.bark); await sleep(650); }
    await say('골디락스: "계세요?"');
    await sleep(600);
    await say('아무 대답이 없어요.');
    AudioFX.sfx('creak') || T.tone([300, 180], .8, { type: 'sawtooth', vol: .08 });
    door.style.transform = 'scaleX(.12)';
    pop(500, 150, '삐걱~', C.bark);
    await sleep(900);
    goldi.setFace('o');
    await Promise.all([say('문이 삐걱 열렸어요. 골디락스가 살짝 들어가 봤어요.'), // 대사 뒷부분에 문 앞까지 걸어간다(2026-11-02 싱크 점검)
      sleep(1100).then(() => { AudioFX.sfx('step_wood', .5); return goldi.move(500, 455, 1500); })]);
    goldi.pos.style.transition = 'opacity .8s'; goldi.pos.style.opacity = '0';
    await goldi.move(495, 412, 900);
    goldi.pos.style.transition = '';

    /* ---------- 5. 죽 세 그릇 (식탁 하이앵글) ---------- */
    let tops = [];
    await T.sceneCard('죽 세 그릇', () => {
      T.clear(); tableTopBG(T);
      const bx = [290, 520, 740], R = 110, BCY = 300; // 새 배경: 왼쪽 토마토·오른쪽 도마가 있어 그릇은 가운데로 모으고 조금 내린다
      tops = bx.map((x, i) => bowlTop(T, T.world, x, BCY, R * SIZE[i]));
      for (let k = 0; k < 4; k++) steam(T, tops[0], bx[0] - 50 + k * 34, BCY + 20, 1.3);
      pic(T, tops[1], 'ice', { box: [bx[1] - 37, BCY - 36, 70, 63.8] }); // 얼음 네 조각 그림(600×547)
      steam(T, tops[2], bx[2], BCY + 10, .7);
      put(goldi, 500, 600, 1.25);   // 세로도 가로와 같은 자리(예전 세로 715 는 배경 그림 아래 띠에 섰다)
      view([TOPS5[0], TOPS5[1]], [goldi]);   // 세로: 큰·중간 그릇부터
    }, goldi.pos);
    /* 세로: 세 그릇이 한 화면에 안 들어가 대사 동안 큰·중간 → 중간·작은 그릇으로 옮겨 보여 준다(고르기는 아래 카드) */
    SEEX = TOPS5;
    await Promise.all([say('식탁 위에 죽이 세 그릇 있어요.'), tour([[[TOPS5[0], TOPS5[1]], [goldi], 1000], [[TOPS5[1], TOPS5[2]], [goldi], 300]])]);
    const q5 = '딱 좋은 죽은 어느 걸까요?';
    let cutHot = false, cutCold = false;
    await T.ask(q5, () => T.choose([
      { el: tops[0], ok: false, onWrong: async () => {
        see([TOPS5[0]], [goldi], 600);
        await say('골디락스는 제일 큰 그릇을 한 입 호록!');
        goldi.setFace('tongue'); hot(T); goldi.hop(30, 400); pop(300, 150, '앗 뜨거!', C.bean);
        if (!cutHot) { cutHot = true; await sleep(500); cutVo('cut_hot'); await cutArt('cut_hot', svg => cutFace(T, svg, 'tongue', '앗 뜨거!'), { hold: 2000 }); }
        await say('펄펄 너무 뜨거워요!'); giggle(T); goldi.setFace('smile');
      } },
      { el: tops[1], ok: false, onWrong: async () => {
        see([TOPS5[1], goldi], null, 600);
        await say('이번엔 중간 그릇을 한 입 호록!');
        goldi.setFace('brr'); brr(T); goldi.wiggle(6, 400); pop(500, 120, '으 차가워!', C.indigo);
        if (!cutCold) { cutCold = true; await sleep(500); cutVo('cut_cold'); await cutArt('cut_cold', svg => cutFace(T, svg, 'brr', '부르르!'), { hold: 2000 }); }
        await say('얼음처럼 너무 차가워요!'); giggle(T); goldi.setFace('smile');
      } },
      { el: tops[2], ok: true },
    ], { prompt: q5, where: '김이 펄펄 나면 뜨겁고, 얼음이 있으면 차가워요.', who: '김이 살짝 나는 작은 그릇이에요!' }));
    goldi.setFace('happy');
    see([TOPS5[2]], [goldi], 600);
    for (let k = 0; k < 3; k++) { AudioFX.chomp(); pop(760, 130, '냠냠!', C.persimmon); await sleep(500); }
    if (tops[2].setEmpty) tops[2].setEmpty();
    else { const inner = tops[2].querySelectorAll('circle')[1]; if (inner) inner.setAttribute('fill', '#C9B48E'); }
    [...tops[2].querySelectorAll('.glSteam')].forEach(p => p.remove()); // 김
    await say('딱 좋아요! 냠냠, 작은 그릇을 다 먹어 버렸어요.');

    /* ---------- 6. 의자 세 개 (거실 와이드) ---------- */
    let chairs = [], cushFront;
    const sitOn = (c, dy = 0) => { gmode('sit'); goldi.place(c.x, c.seatTop + 38 * goldi.scale + dy); };
    await T.sceneCard('의자 세 개', () => {
      T.clear(); livingBG(T);
      chairs = [chair(T, T.world, 190, 500, SIZE[0]), chair(T, T.world, 480, 500, SIZE[1], { cushion: true }), chair(T, T.world, 790, 500, SIZE[2])];
      put(goldi, 640, 510, 1.08);
      view([chairs[0], chairs[1]], [goldi]);   // 세로: 큰·중간 의자부터
    }, goldi.pos);
    SEEX = chairs;
    /* 세로: 세 의자가 한 화면에 안 들어가 대사 동안 큰·중간 → 중간·작은 의자와 골디락스로 옮겨 보여 준다(고르기는 아래 카드) */
    await Promise.all([say('이번엔 의자가 세 개 있어요.'), tour([[[chairs[0], chairs[1]], [goldi], 1000], [[chairs[1], chairs[2], goldi], null, 300]])]);
    const q6 = '딱 맞는 의자는 어느 걸까요?';
    const back = async () => { gmode('stand'); goldi.setFace('smile'); see([at(goldi, 640)], [chairs[1], chairs[2]], 600); await goldi.move(640, 510, 500); };
    await T.ask(q6, () => T.choose([
      { el: chairs[0].g, ok: false, onWrong: async () => {
        see([chairs[0]], null, 600);
        AudioFX.hop(); sitOn(chairs[0]); goldi.hop(40, 400);
        goldi.setFace('o');
        goldi.legs.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(14deg)' }, { transform: 'rotate(-14deg)' }, { transform: 'rotate(0deg)' }], { duration: 600, iterations: 3 });
        pop(chairs[0].x, 120, '달랑달랑~', C.persimmon);
        await say('영차! 골디락스는 제일 큰 의자에 기어올랐어요.');
        await say('너무 높아요! 다리가 달랑달랑.'); giggle(T); await back();
      } },
      { el: chairs[1].g, ok: false, onWrong: async () => {
        see([chairs[1]], [goldi], 600);
        sitOn(chairs[1]); goldi.setFace('o'); AudioFX.cushion();
        cushFront = pic(T, T.world, 'cushion', { box: [chairs[1].x - 62, chairs[1].seatTop + 5, 124, 92.6] }); // 방석 그림(600×448)
        cushFront.style.opacity = '0'; cushFront.style.transition = 'opacity .4s'; void cushFront.getBoundingClientRect(); cushFront.style.opacity = '1';
        await goldi.move(chairs[1].x, goldi.y + 46, 600, 'ease-in');
        pop(chairs[1].x, 180, '폭신~', C.persimmon);
        await say('중간 의자에는 털썩! 앉아 보았어요.');
        await say('너무 푹신해서 쏙 파묻혔어요!'); giggle(T);
        cushFront.remove(); await back();
      } },
      { el: chairs[2].g, ok: true },
    ], { prompt: q6, where: '너무 크지도, 너무 푹신하지도 않은 의자예요.', who: '작은 의자예요! 반짝이는 의자를 눌러요.' }));
    see([chairs[2]], null, 600);
    sitOn(chairs[2]); goldi.hop(16, 300); goldi.setFace('happy');
    await say('골디락스는 작은 의자에도 사뿐 앉아 보았어요.');
    await say('딱 맞아요! 그런데…');
    await sleep(300);
    cutVo('cut_crack');
    await cutArt('cut_crack', svg => cutCrack(T, svg), { hold: 1800, sfx: 'pow' });
    AudioFX.sfx('chop') || AudioFX.bonk();
    chairs[2].setBroken(1);
    goldi.setFace('o');
    cue('whistle_down', .7);
    await goldi.move(chairs[2].x, 505, 250, 'ease-in');
    thud(T); T.shake(); pop(chairs[2].x - 110, 300, '쿵!', C.bean);
    const st6 = stars(chairs[2].x, 340);
    giggle(T);
    await say('뿌지직! 작은 의자가 부서져서 엉덩방아를 찧었어요.');
    st6.remove();

    /* ---------- 7. 침대 세 개 (2층 하이앵글) ---------- */
    let beds = [], baseL, topL;
    const lieIn = bd => { const s = GOLDI_BED; gmode('lie'); goldi.setScale(s); goldi.place(bd.headX != null ? bd.headX : bd.cx, bd.headY + 150 * s); };
    await T.sceneCard('침대 세 개', () => {
      T.clear(); bedroomTopBG(T);
      baseL = el('g', {}, T.world); const midL = el('g', {}, T.world); topL = el('g', {}, T.world);
      const bxs = [190, 470, 790];   // 세로도 가로와 같은 자리·크기(예전 세로 전용 자리와 1.35배는 없앰)
      const bY = bgUrl('bed_top') && artUrl('bed_big') ? 545 : 470; // 그림: 침대 머리맡이 벽 쪽 바닥선에 닿게 조금 아래로
      beds = [bedTop(T, baseL, topL, bxs[0], bY, SIZE[0], 'hard'), bedTop(T, baseL, topL, bxs[1], bY, SIZE[1], 'soft'), bedTop(T, baseL, topL, bxs[2], bY, SIZE[2], 'quilt')];
      put(goldi, 630, 540, GOLDI_BED, midL);
      view([goldi], [beds[1].span, beds[2].span]);   // 세로: 말하는 골디락스와 중간·작은 침대
    }, goldi.pos);
    goldi.setFace('yawn');
    await say('하암, 졸려요. 위층에 침대가 세 개 있어요.');
    goldi.setFace('smile');
    SEEX = beds.map(b => b.span);
    await tour([[[beds[0].span], [beds[1].span], 400], [[goldi], [beds[1].span, beds[2].span], 100]]);   // 세로: 큰 침대도 보여 주고 돌아온다(고르기는 아래 카드)
    const q7 = '딱 좋은 침대는 어느 걸까요?';
    const backBed = async () => { gmode('stand'); goldi.setScale(GOLDI_BED); goldi.setFace('smile'); goldi.place(630, 540); see([goldi], [beds[1].span, beds[2].span], 600); await sleep(200); };
    await T.ask(q7, () => T.choose([
      { el: beds[0].blanket, ok: false, onWrong: async () => {
        see([beds[0].span], null, 600);
        lieIn(beds[0]); goldi.setFace('o');
        await goldi.hop(40, 380); AudioFX.bonk(); await goldi.hop(20, 300); AudioFX.bonk();
        pop(beds[0].cx, 130, '딱딱해!', C.bark);
        await say('너무 딱딱해요!'); await backBed();
      } },
      { el: beds[1].blanket, ok: false, onWrong: async () => {
        see([beds[1].span], [goldi], 600);
        lieIn(beds[1]); goldi.setFace('o');
        goldi.body.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(9px)' }, { transform: 'translateY(4px)' }], { duration: 700, fill: 'forwards' });
        AudioFX.cushion(); pop(beds[1].cx, 150, '푹신푹신~', C.persimmon);
        await say('너무 푹신해요!'); giggle(T);
        goldi.body.getAnimations().forEach(a => a.cancel()); await backBed();
      } },
      { el: beds[2].blanket, ok: true },
    ], { prompt: q7, where: '딱딱하지도, 너무 푹신하지도 않은 침대예요.', who: '작은 침대예요! 반짝이는 침대를 눌러요.' }));
    see([beds[2].span], null, 600);
    lieIn(beds[2]); goldi.setFace('happy');
    const lullNote = i => pop(beds[2].cx - 50 + (i % 5) * 26, 150 - (i % 3) * 14, '♪', C.indigo);
    bgmDip(0);
    try {
      await say('딱 좋아요! 자장가를 들려줄게요. 잘 들어 봐요.');
      await lullaby(OPENING, lullNote);
      const blanket = beds[2].blanket;
      const bob = blanket.animate([{ translate: '0 0' }, { translate: '0 -8px' }, { translate: '0 0' }], { duration: 900, iterations: Infinity, easing: 'ease-in-out' });
      try {
        await T.ask('이번에는 침대를 톡 눌러 봐요. 자장가가 이어져요!', () => T.tap(blanket, { timeout: 6000 }));
      } finally { bob.cancel(); }
      await lullaby(ANSWER, i => {
        lullNote(i);
        if (i === 2) { goldi.setFace('yawn'); pop(beds[2].cx, 180, '하암~', C.indigo); }
        if (i === 4) goldi.setFace('sleep');
      });
    } finally { bgmUp(); }
    goldi.setFace('sleep');
    snore(T); pop(beds[2].cx, 200, '쿨쿨', C.indigo);
    await say('골디락스는 쿨쿨 잠이 들었어요.');
    cue('sleepy_tuba', .6);

    /* ---------- 8. 곰 가족 귀가: 그릇 주인 찾기 (곰 눈높이) ---------- */
    const floor8 = 530;
    let tableBowls8 = [];
    const kitchen8 = () => {
      T.clear(); unglow8(); kitchenBG(T);
      sideTable(T, 330, 330, 340);
      const tx8 = shuffle([410, 500, 590]); // 빈 그릇 세 개가 뒤죽박죽 탁자 위에(2026-11-02 싱크 점검)
      tableBowls8 = SIZE.map((s, i) => bowlSide(T, T.world, tx8[i], 342, s * .6, { full: false }).g);
      shuffle([200, 500, 800]).forEach((x, i) => put(B[i], x, floor8, SIZE[i]));
      view([bears.dad], [[330, 670]]);   // 세로: 곧 말할 아빠 곰과 그릇 탁자
    };
    if (bgUrl('door_dusk')) {   // 해 질 녘 집 앞(라이트박스)으로 걸어 돌아온 뒤 부엌으로 넘긴다
      await T.sceneCard('곰 가족이 왔어요', () => { amb('crickets_night_1', .25, 4); duskYard(); }, bears.dad.pos);
      await Promise.all([say('그때 곰 가족이 산책에서 돌아왔어요.'), duskWalk()]);
      await sleep(300);
      await T.sceneCard(null, kitchen8, bears.dad.pos);
    } else {
      await T.sceneCard('곰 가족이 왔어요', kitchen8, bears.dad.pos);
      await say('그때 곰 가족이 산책에서 돌아왔어요.');
    }
    bears.dad.setFace('o');
    await say('아빠 곰: "누가 내 죽을 먹었지?"');
    await say('엄마 곰도 그릇을 들여다보며 고개를 갸웃갸웃 기울였어요.');
    bears.dad.setFace('smile');
    see([[360, 640]], B, 800);   // 세로: 탁자 위 뒤죽박죽 빈 그릇(곰은 반만 걸리지 않게 다 넣거나 다 뺀다)
    await say('그릇이 뒤죽박죽이에요. 주인을 찾아 줘요!');
    for (let i = 0; i < 3; i++) {
      const owner = B[i];
      const card = T.paper(T.fx, [['circle', { cx: 500, cy: 205, r: 105, fill: C.cream, stroke: C.gold, 'stroke-width': 8 }]]);
      card.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
      if (tableBowls8[i]) tableBowls8[i].style.display = 'none'; // 탁자 위 그릇을 집어 든다
      const bw = bowlSide(T, T.fx, 500, 250, SIZE[i], { full: false });
      bw.g.animate([{ opacity: 0, translate: '0 -40px' }, { opacity: 1, translate: '0 0' }], { duration: 400, easing: 'ease-out' });
      AudioFX.sfx('pop', .5);
      see([CARD8], B, 700);   // 세로: 가운데 그릇 동그라미(곰 고르기는 아래 카드)
      await whoseIs(bw.g, owner, `이 ${SNAME[i]} 그릇은 누구 거예요?`, '그릇', CARD8);
      const tx = owner.x, ty = floor8 + 14; // 새 그릇 그림은 더 커서 곰 얼굴·입을 안 가리게 발 앞으로(2026-11-02 싱크 점검)
      card.remove();
      see([owner], [CARD8], 600);
      await T.anim(bw.g, [{ transform: `translate(500px,250px) scale(${SIZE[i]})` }, { transform: `translate(${tx}px,${ty}px) scale(${SIZE[i]})` }], { duration: 600, easing: 'ease-in-out' });
      owner.hop(20, 360);
      if (i < 2) { owner.setFace('happy'); vo('mine_' + owner.key); pop(owner.x, headY(owner) - 30, '내 거!', C.pine); await sleep(900); }
    }
    see([bears.baby], [bears.mom], 600);
    bears.baby.setFace('cry'); AudioFX.babyCry();
    pop(bears.baby.x, headY(bears.baby) - 30, '으앙!', C.bean);
    await say('아기 곰: "내 죽을 다 먹어 버렸어!"');
    bears.mom.setFace('o');
    await say('누가 먹었을까요?');
    [...T.fx.children].forEach(n => n.remove());

    /* ---------- 9. 의자 주인 찾기 (거실 와이드) ---------- */
    let ch9 = [];
    await T.sceneCard('의자 주인', () => {
      T.clear(); livingBG(T);
      const cx9 = [120, 300, 450];   // 세로도 가로와 같은 자리·크기(예전 세로 전용 자리와 0.8배는 없앰)
      ch9 = SIZE.map((s, i) => chair(T, T.world, cx9[i], 500, s, { cushion: i === 1, tier: i }));
      ch9[2].setBroken(1);
      shuffle([610, 770, 910]).forEach((x, i) => put(B[i], x, 530, SIZE[i]));
      view(B, [ch9[2]]);   // 세로: 곰 가족(되도록 부서진 의자도)
    }, bears.baby.pos);
    SEEX = ch9;
    await say('의자도 뒤죽박죽! 아빠 곰이 으음, 눈살을 찌푸렸어요.');
    await say('의자도 누구 건지 찾아 줘요.');
    for (let i = 0; i < 2; i++) {
      const c = ch9[i];
      see([c], B, 800);   // 세로: 반짝이는 의자(곰 고르기는 아래 카드)
      c.g.style.filter = 'url(#hintGlow)';
      c.g.animate([{ translate: '0 0' }, { translate: '0 -16px' }, { translate: '0 0' }], { duration: 600, iterations: 2 });
      await whoseIs(c.g, B[i], `이 ${SNAME[i]} 의자는 누구 거예요?`, '의자', c);
      c.g.style.filter = '';
      see([B[i]], [c], 600);
      B[i].hop(20, 360); vo('chair_' + B[i].key); B[i].setFace('happy');
      pop(B[i].x, headY(B[i]) - 30, '내 의자!', C.pine);
      await sleep(900);
    }
    see([bears.baby], [ch9[2]], 600);
    ch9[2].g.animate([{ translate: '0 0' }, { translate: '-6px 0' }, { translate: '6px 0' }, { translate: '0 0' }], { duration: 400, iterations: 2 });
    bears.baby.setFace('cry'); AudioFX.babyCry();
    await say('아기 곰: "으앙, 내 의자가 부서졌어!"');
    see([at(bears.baby, 530), at(bears.mom, 595), ch9[2]], null, 700);   // 세로도 가로처럼 엄마 곰이 아기 곰에게 다가가 안는다
    bears.baby.move(530, 548, 600); bears.mom.move(595, 546, 600);
    bears.mom.hop(20, 400); bears.mom.setFace('happy');
    await sleep(700);
    await say('엄마 곰이 아기 곰을 꼭 안아 주었어요.');
    snore(T);
    B.forEach(b => b.setFace('o'));
    see(B, null, 800);
    await say('그런데 위층에서 쿨쿨 소리가 나요.');
    await say('곰 세 식구는 소리를 따라 위층으로 올라갔어요.');

    /* ---------- 10. 누가 내 침대에? (아기 곰 시점, 침대 머리맡) ---------- */
    let blanket, paw;
    const winX = bgUrl('bed_side') ? 10 : 80; // 그림: 배경 속 창문 자리(가운데 x≈winX+75). 세로도 가로와 같은 자리(예전에는 세로에서 배경을 오른쪽으로 밀었다)
    await T.sceneCard('누가 내 침대에?', () => {
      T.clear(); bedroomSideBG(T, winX);
      bedSide(T);
      put(goldi, BED_SIDE_ART() ? 518 : 548, BED_SIDE_ART() ? 385 : 386, GOLDI_BED); // 그림 침대: 머리가 베개(x≈385) 위에
      goldi.pose('rotate(-90deg)'); goldi.setFace('sleep');
      blanket = blanketSide(T);
      const pwx = 700;
      if (artUrl('bear_paw')) { paw = T.el('g', {}, T.fx); pic(T, paw, 'bear_paw', { box: [pwx - 60, 455, 120, 257] }); } // 그림 발: 아래에서 발가락이 쑥
      else paw = T.paper(T.fx, [['ellipse', { cx: pwx, cy: 560, rx: 70, ry: 60, fill: BEAR.baby.fur }], ['ellipse', { cx: pwx, cy: 540, rx: 30, ry: 22, fill: BEAR.baby.light }],
        ...[-34, 0, 34].map(d => ['circle', { cx: pwx + d, cy: 506, r: 12, fill: BEAR.baby.light }])]);
      bedClose(0);
    }, goldi.pos);
    const zz = setInterval(() => pop(420, 330, 'Z', C.indigo), 1600);
    snore(T);
    short('tiptoe_pizz', .6, 3.5);
    await say('아기 곰이 살금살금 가 보니, 누가 자고 있어요!');
    paw.animate([{ translate: '0 0' }, { translate: '-20px -20px' }, { translate: '0 0' }], { duration: 900 });
    await T.ask('이불을 톡 눌러 봐요.', () => T.tap(blanket, { prompt: '아기 곰이랑 이불을 톡!' }));
    clearInterval(zz);
    paw.remove(); closeUp = null;
    goldi.pose(''); goldi.setFace('o');
    goldi.pos.parentNode.appendChild(goldi.pos); // 이불 앞으로 벌떡 일어나 앉는다(이불에 가려 안 보이던 것, 2026-11-02 싱크 점검)
    goldi.place(500, 400); goldi.hop(50, 450);
    if (cue('surprise_sting', .7) === false) AudioFX.pop_out();
    pop(500, 300, '깜짝!', C.bean);
    put(bears.dad, 910, 520, SIZE[0]); put(bears.mom, 790, 520, SIZE[1]); put(bears.baby, 690, 520, SIZE[2]);   // 세로도 가로와 같은 자리(예전 세로는 세 곰이 포개졌다)
    B.forEach(b => b.setFace('o'));
    await wakeView();
    cutVo('cut_eyes');
    await cutArt('cut_eyes', svg => cutEyes(T, svg), { hold: 2400 });
    await say('골디락스와 곰 세 마리 눈이 딱 마주쳤어요!');
    await say('깜짝! 골디락스는 후다닥 창문으로 달려갔어요.');
    if (cue('zip_away', .7) === false) AudioFX.whoosh();
    see([at(goldi, winX + 75), [winX + 10, winX + 160]], null, 700);   // 세로: 창문으로 달려가는 골디락스
    await goldi.move(winX + 75, 470, 700, 'ease-in');
    await goldi.move(winX + 75, 320, 300, 'ease-out');
    cutVo('cut_skirt');
    await cutArt('cut_skirt', svg => cutSkirt(T, svg), { hold: 2200 });
    pop(winX + 80, 90, '앗!', C.bean);
    giggle(T);
    await say('창문으로 나가려다 치마가 딱 걸렸어요!');
    see([at(goldi, winX + 120)], [bears.baby], 600);
    await goldi.move(winX + 120, 505, 400, 'ease-in');
    goldi.setFace('sorry');
    await say('골디락스가 돌아서서 말했어요. "미안해요."');

    /* ---------- 11. 미안해요 · 함께 고치기 (부엌 오후) ---------- */
    let fix, hammer;
    await T.sceneCard('미안해요', () => {
      T.clear(); kitchenBG(T, true);
      const lx = [330, 500, 650, 770, 910];   // 세로도 가로와 같은 자리(골디락스 · 부서진 의자 · 아기 · 엄마 · 아빠)
      put(bears.dad, lx[4], 510, SIZE[0]); put(bears.mom, lx[3], 510, SIZE[1]);
      put(goldi, lx[0], 510, 1.08); goldi.setFace('sorry');
      fix = chair(T, T.world, lx[1], 510, SIZE[2]); fix.setBroken(1);
      put(bears.baby, lx[2], 515, SIZE[2]); bears.baby.setFace('cry');
      hammer = T.el('g', {}, T.fx);
      if (artUrl('hammer')) pic(T, T.el('g', { transform: 'rotate(-27)' }, hammer), 'hammer', { box: [-47.2, -25, 78, 102.5] }); // 새 망치 그림은 27° 기울어 있어 세우고, 머리 가운데가 (0,0)
      else T.paper(hammer, [['rect', { x: -5, y: -10, width: 10, height: 60, rx: 4, fill: C.bark }], ['rect', { x: -22, y: -24, width: 44, height: 18, rx: 4, fill: '#9A938C' }]]);
      hammer.setAttribute('transform', `translate(${fix.x - 70},380) rotate(-30)`); hammer.style.opacity = '0'; hammer.style.pointerEvents = 'none'; // 의자 누름을 가로막지 않게
      view([goldi], [fix, bears.baby]);   // 세로: 사과하는 골디락스(되도록 부서진 의자·아기 곰)
    }, goldi.pos);
    SEEX = [fix];
    await say('골디락스: "허락 없이 들어와서 미안해요."');
    bears.dad.setFace('happy');
    see([bears.dad], [bears.mom, bears.baby], 900);   // 세로: 대답하는 아빠 곰
    await say('아빠 곰: "괜찮아. 다음엔 똑똑 하고 기다려 줘."');
    goldi.setFace('smile');
    see([goldi, bears.baby], [fix], 900);   // 세로: 아기 곰에게 말하는 골디락스와 아기 곰
    await say('골디락스: "아기 곰 의자, 같이 고칠래?"');
    bears.baby.setFace('smile'); bears.baby.hop(20);
    hammer.style.opacity = '1';
    await T.ask('의자를 톡 눌러 봐요. 뚝딱뚝딱 고쳐요!', () => T.tap(fix.g, { prompt: '의자를 톡! 뚝딱뚝딱.' })); // 한 번 누르면 나머지 네 번은 저절로 (2026-11-24 아스트라)
    for (let i = 1; i <= 5; i++) {
      AudioFX.countBeat && AudioFX.countBeat(i);
      knock(T);
      hammer.animate([{ transform: `translate(${fix.x - 70}px,380px) rotate(-30deg)` }, { transform: `translate(${fix.x - 50}px,400px) rotate(20deg)` }, { transform: `translate(${fix.x - 70}px,380px) rotate(-30deg)` }], { duration: 300 });
      fix.setBroken(1 - i / 5);
      pop(fix.x, 250, '뚝딱!', C.bark);
      (i % 2 ? goldi : bears.baby).hop(16, 300);
      await sleep(i < 5 ? 450 : 200);
    }
    hammer.remove();
    await sleep(400);
    if (cue('ding_glock', .8) === false) AudioFX.sfx('ding') || AudioFX.ding();
    pop(fix.x, 130, '짠!', C.persimmon);
    goldi.setFace('happy'); bears.baby.setFace('happy');
    await say('뚝딱뚝딱, 쿵쿵! 골디락스와 곰 가족이 함께 의자를 고쳤어요.');
    await say('짠! 의자가 다 고쳐졌어요.');
    await say('아기 곰: "고마워! 우리 친구 하자!"');

    /* 새 죽 나눠 먹기: 작은 그릇부터 차례대로 톡 */
    let tb = [];
    await T.sceneCard(null, () => {
      T.clear(); kitchenBG(T, true);
      const TT = TABLE_TOP();
      put(bears.dad, 170, 525, 1.15); put(bears.mom, 390, TT + 52, .82); put(goldi, 610, TT + 42, 1.1); put(bears.baby, 820, TT + 12, .6);
      [bears.dad, bears.mom, goldi, bears.baby].forEach(a => a.setFace('happy'));
      tableFront(T, TT);
      const xs = shuffle([240, 500, 760]);
      tb = SIZE.map((s, i) => Object.assign(bowlSide(T, T.world, xs[i], TT + 70, s, { full: false }), { x: xs[i], y: TT + 70, s, i }));
      const bx = tb.slice().sort((a, b) => a.x - b.x);
      view([bx[0], bx[1]], [bears.mom]);   // 세로: 왼쪽 두 그릇과 엄마 곰부터
    }, goldi.pos);
    SEEX = tb;
    { /* 세로: 세 그릇이 한 화면에 안 들어가 대사 동안 오른쪽 두 그릇으로 옮겨 보여 준다(고르기는 아래 카드) */
      const bx = tb.slice().sort((a, b) => a.x - b.x);
      await Promise.all([say('엄마 곰이 새 죽을 끓였어요. 다 함께 먹어요!'), tour([[[bx[0], bx[1]], [bears.mom], 1000], [[bx[1], bx[2]], null, 200]])]);
    }
    const order = [tb[2], tb[1], tb[0]];
    const qs = ['가장 작은 그릇은 어느 걸까요?', '그다음은 중간 그릇!', '마지막은 가장 큰 그릇!'];
    const done = new Set();
    for (let k = 0; k < 3; k++) {
      const good = order[k];
      const pickBowl = () => T.choose(tb.filter(b => !done.has(b)).map(b => ({ el: b.g, ok: b === good, onWrong: async () => {
        see([b], null, 600);
        await T.anim(b.g, [{ translate: '0 0' }, { translate: '0 -20px' }, { translate: '0 0' }], 360);
        await say(`"나는 다음이야~"`);
      } })), { prompt: qs[k], where: `${SNAME[good.i]} 그릇을 찾아요.`, who: `${SNAME[good.i]} 그릇이 반짝반짝! 눌러 봐요.` });
      if (k === 0) await T.ask('가장 작은 그릇부터 차례대로 톡 눌러요.', pickBowl);
      else { await say(qs[k]); await pickBowl(); }
      done.add(good);
      see([[good.x - 85 * good.s - 56, good.x + 85 * good.s]], null, 600);   // 세로: 고른 그릇과 차례 표
      good.setFull(true);
      steam(T, good.g, 0, -BOWL_RIM(), 1); // 김은 그릇 안에(그릇과 같이 주인 앞으로 옮겨지게)
      const tag = T.paper(T.fx, [['circle', { cx: good.x - 85 * good.s - 30, cy: good.y - 40, r: 24, fill: C.cream, stroke: C.gold, 'stroke-width': 4 }]]);
      el('text', { x: good.x - 85 * good.s - 30, y: good.y - 30, 'text-anchor': 'middle', 'font-size': 28, fill: C.bean, 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: k + 1 }, tag);
      T.tone(440 + k * 110, .25, { type: 'triangle', vol: .16 });
    }
    T.finale();
    await say('작은 그릇, 중간 그릇, 큰 그릇! 차례대로 담았어요.');
    [...T.fx.children].forEach(n => n.remove());
    await toOwners(tb, 600); // 그릇을 저마다 주인 앞으로(2026-11-02 싱크 점검)
    const gb = bowlSide(T, T.world, 610, TABLE_TOP() + 102, .55, { full: true });
    gb.g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
    see([goldi, [565, 655]], [bears.mom, bears.baby], 800);
    await say('골디락스 그릇도 하나 더! 다 함께 냠냠.');
    [bears.dad, bears.mom, goldi, bears.baby].forEach((a, i) => setTimeout(() => { a.hop(20, 320); AudioFX.chomp(); }, i * 180));
    pop(500, 200, '냠냠!', C.persimmon);
    T.confetti(); AudioFX.sfx('bell', .5);
    await sleep(900);
    see([bears.mom, goldi], [bears.dad, bears.baby], 900);
    await say('골디락스와 곰 가족은 사이좋은 친구가 되었답니다.');
    bgmOff(1.5); // 끝 노래 〈곰 세 마리〉 앞에서 배경 음악을 끈다
    /* 세로: 부르는 곰에게 시점이 따라가고, 노랫말은 지금 보이는 가운데에(넘치면 줄여서) 띄운다. 가로는 그대로 */
    await gomSeMari(T, [bears.dad, bears.mom, bears.baby], goldi, { see: (m, w) => see(m, w, 600), cx: () => (P() ? camAim().c : 500), vw: () => T.viewWidth() / camAim().z });
    return '"미안해요" 하면 다시 친구가 될 수 있어요!';
  }

  /* 마지막 노래: 〈곰 세 마리〉 (작사·작곡 미상의 동요). 녹음 대신 우리 소리로 직접 연주하고, 부르는 곰이 폴짝 뛴다 */
  async function gomSeMari(T, [dad, mom, baby], goldi, cam = null) {
    const SEMI = { "도'": 12, 도: 0, 레: 2, 미: 4, 솔: 7, 라: 9 };
    const HZ = { "도'": 523.25, 도: 261.63, 레: 293.66, 미: 329.63, 솔: 392, 라: 440 };
    /* 음 이름:박자 (1 = 4분음표). 말하듯 짧게 붙다가 구절 끝에서 길게 늘어난다 */
    const LINES = [   // 악보(4/4 12마디) 그대로. 도' = 한 옥타브 위 도
      ['곰세마리가한집에있어', "도:1 도:.5 도:.5 도:1 도:1 미:1 솔:.5 솔:.5 미:1 도:1", null],
      ['아빠곰엄마곰애기곰', '솔:.5 솔:.5 미:1 솔:.5 솔:.5 미:1 도:1 도:1 도:2', [dad, dad, dad, mom, mom, mom, baby, baby, baby]],
      ['아빠곰은자상해', '솔:1 솔:1 미:1 도:1 솔:1 솔:1 솔:2', dad],
      ['엄마곰은다정해', '솔:1 솔:1 미:1 도:1 솔:1 솔:1 솔:2', mom],
      ['애기곰은너무귀여워', '솔:1 솔:1 미:1 도:1 솔:.5 솔:.5 솔:.5 라:.5 솔:2', baby],
      ['히쭉히쭉잘한다', "도':1 솔:1 도':1 솔:1 미:1 레:1 도:2", baby],
    ];
    const SHOW = ['곰 세 마리가 한 집에 있어', '아빠 곰 엄마 곰 애기 곰', '아빠 곰은 자상해', '엄마 곰은 다정해', '애기 곰은 너무 귀여워', '히쭉히쭉 잘한다'];
    const BEAT = .5;
    /* 미리 연주해 둔 녹음(sounds/sfx/gom_se_mari.mp3, tools/dev/render_gom_se_mari.py)의 음 시작 시각(초). 글자 색칠·곰 뛰기가 이 시각을 따른다 */
    const ONS = [[0.0,0.5,0.75,1.0,1.5,2.0,2.5,2.75,3.0,3.5],[4.02,4.27,4.52,5.02,5.27,5.52,6.02,6.52,7.02],[8.06,8.56,9.06,9.56,10.06,10.56,11.06],[12.1,12.6,13.1,13.6,14.1,14.6,15.1],[16.14,16.64,17.14,17.64,18.14,18.39,18.64,18.89,19.14],[20.18,20.68,21.18,21.68,22.18,22.68,23.18]];
    const SONG_END = 24.22;
    const svg = T.fx;
    const rec = AudioFX.sfx('gom_se_mari', .9); // 녹음이 아직 안 왔으면 false → 아래 음마다 합성
    const t0 = performance.now();
    const waitTo = sec => T.sleep(Math.max(0, t0 + sec * 1000 - performance.now()));
    for (let li = 0; li < LINES.length; li++) {
      const [syl, notes, who] = LINES[li];
      if (cam) { const a = Array.isArray(who) ? who[0] : who; if (a) cam.see([a], [goldi]); else cam.see([mom, goldi], [dad, baby]); }
      svg.replaceChildren();
      const shown = T.tr(SHOW[li]), en = shown !== SHOW[li];
      const parts = shown.split(' ');
      const tx = cam ? cam.cx() : 500;
      const t = T.el('text', { x: tx, y: 74, 'text-anchor': 'middle', 'font-size': 46, 'font-weight': 800, 'font-family': "'Pretendard Variable', Pretendard, sans-serif", 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 9 }, svg);
      const spans = []; let i = 0;
      if (en) parts.forEach((w, wi) => { const sp = T.el('tspan', { fill: C.pine }, t); sp.textContent = (wi ? ' ' : '') + w; spans.push(sp); });
      else parts.forEach((w, wi) => [...w].forEach((ch, ci) => {
        const sp = T.el('tspan', { fill: C.pine }, t); sp.textContent = (wi && !ci ? ' ' : '') + ch; spans.push(sp); i++;
      }));
      if (cam && cam.vw() < 990) try { const bw = t.getBBox().width, lim = cam.vw() * .92; if (bw > lim) t.setAttribute('transform', `translate(${tx},74) scale(${lim / bw}) translate(${-tx},-74)`); } catch (e) { /* 무시 */ }
      const seq = notes.split(' ').map(x => x.split(':'));
      for (let k = 0; k < seq.length; k++) {
        const hz = HZ[seq[k][0]];
        const last = k === seq.length - 1;
        const dur = BEAT * +seq[k][1];
        await waitTo(ONS[li][k]);
        if (!rec) {
          if (!AudioFX.note(SEMI[seq[k][0]], 0, .7)) { // 샘플도 안 왔으면 합성음으로
            T.tone(hz, dur * .9, { type: 'triangle', vol: .24 });
            T.tone(hz * 2, dur * .5, { type: 'sine', vol: .05 });
          }
          if (k === 0) AudioFX.note(SEMI[seq[k][0]] - 12, 0, .35);
        }
        const sp = spans[en ? Math.floor(k * spans.length / seq.length) : k];
        if (sp) sp.setAttribute('fill', C.bean);
        const a = Array.isArray(who) ? who[k] : who;
        if (cam && Array.isArray(who) && k > 0 && who[k] !== who[k - 1]) cam.see([who[k]], [goldi]);
        if (a) a.hop(last ? 26 : 16, 280); else if (dur >= BEAT) goldi.hop(12, 240);
      }
      if (li < LINES.length - 1) await waitTo(ONS[li + 1][0]); else await waitTo(SONG_END);
    }
    svg.replaceChildren();
    T.confetti();
    await T.sleep(600);
  }

  /* ================= 만화 컷 (400×300) ================= */
  function cutText(T, svg, word, y = 62) {
    T.el('text', { x: 200, y, 'text-anchor': 'middle', 'font-size': 56, fill: C.bean, stroke: '#fff', 'stroke-width': 9, 'paint-order': 'stroke', 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: T.tr(word) }, svg);
  }
  function cutFace(T, svg, face, word) {
    const g = T.el('g', { transform: 'translate(200,560) scale(3.3)' }, svg);
    drawGoldi(T, g).setFace(face);
    if (face === 'tongue') for (let k = 0; k < 3; k++) T.el('path', { d: `M${60 + k * 20} 140 q-8 -14 0 -28 q8 -14 0 -28`, stroke: C.snow, 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }, svg);
    else [[40, 1], [360, -1]].forEach(([x, d]) => T.el('path', { d: `M${x} 110 l${10 * d} 12 l${-10 * d} 12 l${10 * d} 12 l${-10 * d} 12`, stroke: C.snow, 'stroke-width': 5, fill: 'none' }, svg));
    cutText(T, svg, word);
  }
  function cutCrack(T, svg) {
    const c = chair(T, svg, 200, 290, .8);
    c.setBroken(.5);
    T.el('path', { d: 'M150 150 L180 176 L160 196 L196 226', stroke: '#FFD54F', 'stroke-width': 7, fill: 'none', 'stroke-linejoin': 'round' }, svg);
    T.el('path', { d: 'M250 150 L222 180 L246 198 L210 228', stroke: '#FFD54F', 'stroke-width': 7, fill: 'none', 'stroke-linejoin': 'round' }, svg);
    cutText(T, svg, '뿌지직!');
  }
  function cutEyes(T, svg) {
    const g = T.el('g', { transform: 'translate(80,420) scale(2)' }, svg);
    drawGoldi(T, g).setFace('o');
    [[240, 250, .55], [300, 270, .5], [360, 280, .4]].forEach(([x, y, s], i) => {
      const b = T.el('g', { transform: `translate(${x},${y + 10}) scale(${s})` }, svg);
      drawBear(T, b, ['dad', 'mom', 'baby'][i]).setFace('o');
    });
    T.el('path', { d: 'M130 170 L220 160', stroke: '#FFD54F', 'stroke-width': 6, 'stroke-dasharray': '10 8' }, svg);
    cutText(T, svg, '깜짝!', 56);
  }
  function cutSkirt(T, svg) {
    T.paper(svg, [['rect', { x: 60, y: 40, width: 280, height: 260, fill: C.bark }], ['rect', { x: 80, y: 60, width: 240, height: 240, fill: '#CFE0E6' }]]);
    T.paper(svg, [['path', { d: 'M150 60 L250 60 L300 250 L100 250 Z', fill: C.bean }], ['path', { d: 'M170 100 L230 100 L250 230 L150 230 Z', fill: C.cream }]]);
    T.el('rect', { x: 80, y: 250, width: 240, height: 50, fill: C.bark }, svg);
    T.paper(svg, [['circle', { cx: 290, cy: 250, r: 9, fill: '#9A938C' }], ['path', { d: 'M284 244 L304 236 L300 258 Z', fill: C.bean }]]);
    T.el('path', { d: 'M318 216 l18 -10 M322 236 l22 0 M318 256 l18 10', stroke: '#FFD54F', 'stroke-width': 6, 'stroke-linecap': 'round' }, svg);
    cutText(T, svg, '앗, 치마가!', 64);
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

  function withFat(api) {
    const T = Object.defineProperties({}, Object.getOwnPropertyDescriptors(api));   // 복사본(스프레드 {...T} 로 다시 복사해도 모든 함수가 따라온다)
    const of = { tap: a => [a[0]], mash: a => [a[0]], swipe: a => [a[0]], hold: a => [a[0]], choose: a => a[0].map(o => o.el), free: a => a[0].map(t => t.el) };
    Object.keys(of).forEach(k => { T[k] = (...a) => { of[k](a).forEach(e => fatten(e)); return api[k](...a); }; });
    return T;
  }

  Tale.mount({ title: '골디락스와 곰 세 마리', subtitle: '크다, 중간, 작다!', read: true, run: T => run(withFat(Tale.api)) });
})();
