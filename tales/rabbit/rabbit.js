/* 토끼와 거북이 — 페이퍼아트 그림 버전 (그림이 아직 없는 것은 임시 도형). 기획: TALES_PLAN.md §3
   숲속 동물 관객석(8마리, 언제든 톡 하면 일어나 울음소리) + 두 시점 교차(쌩쌩 토끼 / 엉금엉금 거북이).
   3~4세 순화: 진 토끼를 놀리지 않는다 — 토끼가 먼저 축하하고 다 같이 잔치로 끝난다.
   - 배경: 장면마다 한 장(assets/v3w/rab_bg_*.webp)을 무대 전체에 깐다.
   - 배우: 같은 배우 틀(발끝 = 배우 y) 안에 그림(<image>)을 넣는다. 톡 대상·크기·방향·폴짝은 그대로. */
(() => {
  const C = { cream: '#F6ECD8', gold: '#D9A94E', persimmon: '#E8703A', bean: '#A93B32', bark: '#6B4A32', pine: '#3F6B4F',
    indigo: '#1F2A56', lav: '#8B7BB8', snow: '#F4F6FA', amber: '#F2B366', leaf: '#6E9A5B', ink: '#2E241C', pink: '#E8A0A0',
    sky: '#F2DFA8', grass: '#7c9a58', dirt: '#d9b98a', line: '#cbbfa8' };

  /* ---------- 작은 도우미 ---------- */
  const tween = (ms, fn, ease = t => t) => new Promise(res => {
    const t0 = performance.now();
    const f = now => { const t = Math.min(1, (now - t0) / ms); fn(ease(t)); t < 1 ? requestAnimationFrame(f) : res(); };
    requestAnimationFrame(f);
  });
  const easeOut = t => 1 - (1 - t) * (1 - t);
  const easeInOut = t => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const show = (n, on) => n.setAttribute('opacity', on ? 1 : 0);

  /* ================= 완성 그림 목록 =================
     null = 쓸 그림이 없어 임시 도형으로 그린다. 새 파일이 나오면 여기 한 줄만 바꾸면 된다.
     거북이·잠자는 토끼는 마젠타 배경으로 다시 뽑은 파일 (tools/gpu_night/jobs_green_redo.json).
     rabbit_sleep: 그림 속 이불은 크림색 천이지만 대사가 '나뭇잎 이불'이라 임시 도형 나뭇잎 이불을 그 위에 그대로 덮는다
     부엉이: aud_owl 그림에 다른 동물 둘이 같이 그려져 있어 owl_post(가방 멘 부엉이)를 관객석에도 쓴다
     메달: rab_medal 위쪽의 엉뚱한 노란 덩어리는 잘라내고 리본+메달만 webp로 만들었다 */
  const ART = {
    /* 화려한 다층 재기획(VISUAL_PLAN.md, 2026-10-23): 배경 v2 9장 + 라이트박스 3장(꿈·시상식 dream, 쉿·꼬끼오 dusk, 잔치 party).
       문·돌멩이·시상대·언덕 능선·벤치는 옛 그림과 겹쳐 ±2% 안이라 코드 좌표 그대로. 지도(map)는 길 점선 좌표 때문에 옛 그림 유지.
       개울 v2: 수면이 그림 세로 52%(무대 y≈293)까지 올라와 거북이(y 341~492)·물고기가 모두 물 안, 좌우 둑 사이를 건넌다 */
    bg_village: 'v3w/rab_bg_village_v2.webp', bg_alley: 'v3w/rab_bg_alley_v2.webp', bg_stands: 'v3w/rab_bg_stands_v2.webp', bg_start: 'v3w/rab_bg_start_v2.webp',
    bg_map: 'v3w/rab_bg_map.webp', bg_shade: 'v3w/rab_bg_shade_v2.webp', bg_dream: 'v3w/rab_lb_dream.webp',
    bg_grass_low: 'v3w/rab_bg_grass_low_v2.webp', bg_stream: 'v3w/rab_bg_stream_v2.webp', bg_hill: 'v3w/rab_bg_hill_v2.webp', bg_finish: 'v3w/rab_bg_finish_v2.webp',
    bg_party: 'v3w/rab_lb_party.webp',
    rabbit_stand: 'v3w/rab_rabbit_tease_c.webp', rabbit_run: 'v3w/rab_rabbit_run_c.webp', rabbit_wake: 'v3w/rab_rabbit_wake_c.webp', rabbit_congrats: 'v3w/rab_rabbit_congrats_c.webp',
    rabbit_sleep: 'v3w/rab_rabbit_sleep_c.webp',
    turtle_walk: 'v3w/rab_turtle_walk.webp', turtle_swim: 'v3w/rab_turtle_swim.webp', turtle_medal: 'v3w/rab_turtle_medal.webp',
    raccoon: 'v3w/rab_raccoon.webp', owl_post: 'v3w/rab_owl_post.webp',
    aud_duck: 'v3w/rab_aud_duck.webp', aud_cow: 'v3w/rab_aud_cow.webp', aud_pig: 'v3w/rab_aud_pig.webp', aud_rooster: 'v3w/rab_aud_rooster.webp',
    aud_sheep: 'v3w/rab_aud_sheep.webp', aud_dog: 'v3w/rab_aud_dog5.webp', aud_cat: 'v3w/rab_aud_cat.webp', aud_owl: 'v3w/rab_owl_post.webp',
    carrot_trophy: 'v3w/rab_carrot_trophy.webp', medal: 'v3w/rab_medal.webp',
    // 경주 막대·지도 말: 크림색 동그란 종이 속 토끼(머리·목도리)·거북이 — 둘이 한 짝 (토끼 원판은 거북이 원판 색·크기에 맞춰 PIL로 만듦)
    icon_rabbit: 'v3w/rab_icon_rabbit_c.webp', icon_turtle: 'v3w/rab_icon_turtle.webp',
    // cut_photo: 다시 뽑은 그림 — 무대처럼 둘 다 오른쪽으로 달리고, 앞선 거북이가 결승 테이프를 끊는다
    cut_wake: 'v3w/rab_cut_wake.webp', cut_dash: 'v3w/rab_cut_dash.webp', cut_photo: 'v3w/rab_cut_photo.webp',
    /* 2026-10-04 코드 도형을 대신하는 새 그림 (jobs_svg.json): 노을 배경(그림 속 닭은 울타리로 메움 — 무대 닭은 배우), 결승 기둥+깃발(판은 비어 있어 글자는 코드),
       시상대(숫자는 코드), 나뭇잎 이불, 해님·구름, 개울 물고기 셋, 잔치 악기 8종, 초대장 봉투 */
    bg_dusk: 'v3w/rab_lb_dawn.webp', finish_post: 'v3w/rab_finish_post.webp', podium: 'v3w/rab_podium.webp',
    leaf_blanket: 'v3w/rab_leaf_blanket.webp', sun_small: 'v3w/rab_sun_small.webp', cloud_small: 'v3w/rab_cloud_small.webp',
    fish_orange: 'v3w/rab_fish_orange.webp', fish_gold: 'v3w/rab_fish_gold.webp', fish_lavender: 'v3w/rab_fish_lavender.webp',
    ins_tambourine: 'v3w/rab_ins_tambourine.webp', ins_drum: 'v3w/rab_ins_drum.webp', ins_xylophone: 'v3w/rab_ins_xylophone.webp', ins_horn: 'v3w/rab_ins_horn.webp',
    ins_bell: 'v3w/rab_ins_bell.webp', ins_snare: 'v3w/rab_ins_snare.webp', ins_jingle: 'v3w/rab_ins_jingle.webp', ins_flute: 'v3w/rab_ins_flute.webp',
    envelope: 'v3w/rab_envelope.webp',
    /* 2026-10-29 코드 도형을 대신하는 그림 (jobs_svgfix.json): 결승선 체크 띠·결승 테이프(성한 것/끊어진 것)·골목 문 뒤 구멍·음표·배지 원판·응원 금별 */
    finish_band: 'v3w/rab_finish_band.webp', tape: 'v3w/rab_tape.webp', tape_broken: 'v3w/rab_tape_broken.webp', hole: 'v3w/rab_hole.webp',
    note: 'v3w/cm_note.webp', badge_plate: 'v3w/cm_badge_plate.webp', star_one: 'ui/star_one.webp',
  };
  const A = p => '../../assets/' + p;
  /* 배경 그림 둘레 색 [위, 아래] — 세로 화면에서 물러설 때(줌아웃) 그림 밖을 채운다 */
  const EDGE = { bg_village: ['#64bb67', '#e8bd8c'], bg_alley: ['#7cb270', '#8e9843'], bg_stands: ['#81a559', '#8da44b'], bg_start: ['#6f905f', '#d8ae7f'],
    bg_map: ['#58a3d4', '#adab3c'], bg_shade: ['#56b3f6', '#7e953a'], bg_dream: ['#202343', '#d79f60'],
    bg_grass_low: ['#61a155', '#b5754f'], bg_stream: ['#f6e492', '#197682'], bg_hill: ['#51afea', '#779f3b'], bg_finish: ['#55a6df', '#e5ad74'], bg_party: ['#2e3532', '#c58c40'],
    bg_dusk: ['#fcb334', '#d8aa43'] };
  const BGX = { x: -40, y: -22, width: 1080, height: 605, preserveAspectRatio: 'xMidYMid slice' }; // 장면 그림 자리 (무대 1000×560 전체)
  /* 장면 그림 한 장을 무대 전체에 (없으면 false → 임시 도형 배경) */
  function artBG(T, key, parent = T.bg) {
    if (!ART[key]) return false;
    const [top, bot] = EDGE[key] || [C.sky, C.grass];
    T.el('rect', { x: -1200, y: -1200, width: 3400, height: 1480, fill: top }, parent);
    T.el('rect', { x: -1200, y: 280, width: 3400, height: 1600, fill: bot }, parent);
    const img = T.el('image', { href: A(ART[key]), ...BGX }, parent);
    if (parent === T.bg && FRONT[key]) FRONT[key](T);
    return img;
  }
  /* 앞 가림 층 소품(rab_layer_*): 배우 앞(T.fx)에 깔고 누름은 받지 않는다. 세로 화면 가운데(x 285~715)는 비운다.
     카메라가 따라가는 언덕·마지막 한 발에는 두지 않는다(개울만 물결 띠). x·y: 가운데·발끝(top 이면 위 끝) */
  const LAYER_ASP = { water_front: 4.0229, reeds_front: .7878, flower_bush_front: 1.4572, branch_top: 1.3178, grass_front: 1.3246, lantern_string: 2.7694 };
  function layer(T, k, x, y, h, { top = false, flip = false, parent = T.fx } = {}) {
    const w = h * LAYER_ASP[k], g = T.el('g', { 'pointer-events': 'none', transform: `translate(${x} ${y})${flip ? ' scale(-1 1)' : ''}` }, parent);
    T.el('image', { href: A(`v3w/rab_layer_${k}.webp`), x: -w / 2, y: top ? 0 : -h, width: w, height: h, filter: 'url(#pp)' }, g);
    return g;
  }
  const lanterns = (T, h) => { layer(T, 'lantern_string', 170, -22, h, { top: true }); layer(T, 'lantern_string', 830, -22, h, { top: true, flip: true }); };
  const FRONT = {
    bg_village: T => layer(T, 'flower_bush_front', 40, 590, 110),
    bg_stands: T => { lanterns(T, 120); layer(T, 'grass_front', 980, 590, 90); },
    bg_start: T => layer(T, 'grass_front', 30, 590, 90),
    bg_shade: T => layer(T, 'branch_top', 900, -22, 200, { top: true, flip: true }), // 왼쪽 위 하늘은 해님·구름 자리라 오른쪽 위에
    bg_grass_low: T => layer(T, 'grass_front', 990, 590, 90),
    bg_party: T => lanterns(T, 110),
    /* 개울: 왼쪽 둑 갈대 + 진한 물결 띠 세 장을 이어 무대 아래를 덮고 좌우로 천천히 흔든다 → 거북이 발·물고기가 물에 잠긴다 */
    bg_stream: T => {
      layer(T, 'reeds_front', -25, 590, 210);
      const wave = T.el('g', { 'pointer-events': 'none' }, T.fx), h = 120, w = h * LAYER_ASP.water_front;
      [-1, 0, 1].forEach(i => layer(T, 'water_front', 500 + i * (w - 70), 600, h, { flip: i === 0, parent: wave }));
      try { wave.animate([{ transform: 'translateX(-15px)' }, { transform: 'translateX(15px)' }], { duration: 5200, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' }); } catch (e) { /* 정지 */ }
    },
  };
  /* 배경 그림 속 물건(문·돌멩이)을 톡 대상으로: 같은 그림을 그 모양으로 오려 겹친다 → 반짝임(armGlow)이 그 물건에 생긴다 */
  let clipN = 0;
  function artPiece(T, key, shape, parent = T.world) {
    const g = T.el('g', {}, parent), id = 'artClip' + (++clipN);
    const cp = T.el('clipPath', { id }, T.el('defs', {}, g));
    T.el(shape[0], shape[1], cp);
    T.el('image', { href: A(ART[key]), ...BGX, 'clip-path': `url(#${id})` }, g);
    return g;
  }
  /* 배우 그림: 발끝(0,0) 기준 w×h 상자 안에 아래·가운데 맞춤. flip: 그림이 코드가 가정한 쪽(오른쪽)과 반대를 볼 때 */
  function sprite(T, g, key, w, h, { flip = false, dx = 0, dy = 0 } = {}) {
    if (!ART[key]) return null;
    const wrap = T.el('g', { filter: 'url(#pp)', transform: `translate(${dx} ${dy})${flip ? ' scale(-1 1)' : ''}` }, g);
    T.el('image', { href: A(ART[key]), x: -w / 2, y: -h, width: w, height: h, preserveAspectRatio: 'xMidYMax meet' }, wrap);
    return wrap;
  }
  /* 그림 컷 (없으면 null → 부른 쪽이 임시 컷) */
  const cutArt = (T, key, sfx, hold, onShow) => (ART[key] ? T.cutImage([{ src: A(ART[key]), sfx, hold }], { hold, onShow }) : null);
  let loops = [];
  const every = (ms, fn) => { const h = setInterval(fn, ms); loops.push(h); return h; };
  const stopLoops = () => { loops.forEach(clearInterval); loops = []; };

  /* ================= 주인공 그림 (오른쪽을 보고 서 있다, 발끝 0,0) ================= */
  function drawRabbit(T, g) {
    const { el, paper } = T;
    const W = { fill: C.snow, stroke: C.line, 'stroke-width': 2 };
    const root = el('g', {}, g);
    const legsStand = paper(root, [['ellipse', { cx: -18, cy: -8, rx: 30, ry: 10, ...W }], ['ellipse', { cx: 24, cy: -7, rx: 16, ry: 8, ...W }]]);
    const legsRun = paper(root, [['ellipse', { cx: -54, cy: -24, rx: 30, ry: 10, transform: 'rotate(-25 -54 -24)', ...W }], ['ellipse', { cx: 50, cy: -18, rx: 18, ry: 8, transform: 'rotate(20 50 -18)', ...W }]]);
    show(legsRun, 0);
    paper(root, [
      ['circle', { cx: -40, cy: -46, r: 13, ...W }],
      ['ellipse', { cx: -4, cy: -50, rx: 38, ry: 42, ...W }],
      ['ellipse', { cx: 12, cy: -44, rx: 18, ry: 26, fill: C.cream }],
      ['ellipse', { cx: 26, cy: -58, rx: 9, ry: 20, transform: 'rotate(-25 26 -58)', ...W }],
    ]);
    const head = el('g', {}, root);
    const ears = paper(head, [
      ['ellipse', { cx: 4, cy: -170, rx: 12, ry: 38, transform: 'rotate(-12 4 -170)', ...W }],
      ['ellipse', { cx: 4, cy: -168, rx: 5, ry: 27, transform: 'rotate(-12 4 -170)', fill: C.pink }],
      ['ellipse', { cx: 32, cy: -168, rx: 12, ry: 38, transform: 'rotate(10 32 -168)', ...W }],
      ['ellipse', { cx: 32, cy: -166, rx: 5, ry: 27, transform: 'rotate(10 32 -168)', fill: C.pink }],
    ]);
    const face = paper(head, [['circle', { cx: 20, cy: -110, r: 32, ...W }], ['circle', { cx: 36, cy: -97, r: 6, fill: C.pink, opacity: .7 }], ['circle', { cx: 51, cy: -106, r: 4.5, fill: C.pink }]]);
    const eyes = {
      open: el('g', {}, face), half: el('g', {}, face), closed: el('g', {}, face), wide: el('g', {}, face),
    };
    el('circle', { cx: 34, cy: -116, r: 5.5, fill: C.ink }, eyes.open); el('circle', { cx: 36, cy: -118, r: 2, fill: '#fff' }, eyes.open);
    el('path', { d: 'M28.5 -116 A5.5 5.5 0 0 0 39.5 -116 Z', fill: C.ink }, eyes.half); el('path', { d: 'M27 -116 H41', stroke: C.ink, 'stroke-width': 2.5 }, eyes.half);
    el('path', { d: 'M28 -117 Q34 -110 40 -117', stroke: C.ink, 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }, eyes.closed);
    el('circle', { cx: 34, cy: -117, r: 9, fill: '#fff', stroke: C.ink, 'stroke-width': 2 }, eyes.wide); el('circle', { cx: 36, cy: -117, r: 4, fill: C.ink }, eyes.wide);
    const smile = el('path', { d: 'M40 -98 Q45 -92 50 -98', stroke: C.ink, 'stroke-width': 2.5, fill: 'none', 'stroke-linecap': 'round' }, face);
    const yawn = el('ellipse', { cx: 45, cy: -95, rx: 5, ry: 7, fill: C.bean }, face);
    const p = {
      root, head, ears, eyes, smile, yawn,
      setEyes(k) { const e0 = k === 'drowsy' ? 'closed' : k; Object.entries(eyes).forEach(([n, e]) => show(e, n === e0)); }, // drowsy = 선 채로 눈만 감음
      pose(k) { show(legsStand, k !== 'run'); show(legsRun, k === 'run'); root.setAttribute('transform', k === 'run' ? 'rotate(12)' : ''); },
      mouth(k) { show(smile, k !== 'yawn'); show(yawn, k === 'yawn'); },
      sleepy(on) { head.setAttribute('transform', on ? 'rotate(14 20 -90)' : ''); },
      ears(k) { ears.setAttribute('transform', `translate(0 -132) scale(1 ${k}) translate(0 132)`); },
    };
    p.setEyes('open'); p.mouth('smile');
    p.bobEl = root;
    /* 그림: 자세마다 한 장. 코드는 '오른쪽을 본다'고 가정 → 왼쪽을 보는 그림(tease·congrats)은 뒤집어 넣는다.
       그림이 없는 자세(지금은 잠)는 위 임시 도형을 대신 보인다 */
    const artG = el('g', {}, g), imgs = {}, lids = {};
    for (const [k, [key, w, h, o]] of Object.entries(RABBIT_ART)) {
      const s = sprite(T, artG, key, w, h, o); if (!s) continue;
      imgs[k] = s;
      if (RABBIT_LIDS[k]) lids[k] = eyelids(T, s, w, h, RABBIT_LIDS[k]);
    }
    if (!Object.keys(imgs).length) return p;
    const st = { pose: 'stand', eyes: 'open', cheer: false };
    const upd = () => {
      const want = st.cheer ? 'congrats' : st.pose === 'run' ? 'run' : st.eyes === 'closed' ? 'sleep' : st.eyes === 'wide' ? 'wake' : 'stand';
      const k = imgs[want] ? want : want === 'sleep' ? null : imgs.stand ? 'stand' : null;
      Object.entries(imgs).forEach(([n, s]) => { s.style.display = n === k ? '' : 'none'; });
      // 감은 눈꺼풀: 잠자는 그림은 늘 (그림 속 눈이 떠 있다), 선 그림은 졸 때(drowsy)만
      Object.entries(lids).forEach(([n, l]) => { l.style.display = n === k && (n === 'sleep' || st.eyes === 'drowsy') ? '' : 'none'; });
      root.style.display = k ? 'none' : '';
    };
    p.lids = () => lids.stand || null; // 부엉이 자장가: 선 채로 눈이 스르르 감긴다 (눈꺼풀을 서서히 보인다)
    const wrapM = (name, fn) => { const o = p[name]; p[name] = (...a) => { o(...a); fn(...a); upd(); }; };
    wrapM('setEyes', k => { st.eyes = k; });
    wrapM('pose', k => { st.pose = k; st.cheer = false; });
    wrapM('ears', k => artG.setAttribute('transform', `scale(1 ${(1 + (k - 1) * .4).toFixed(3)})`)); // 쭉~: 그림을 위로 늘인다 (발끝 고정)
    p.congrats = on => { st.cheer = on; upd(); };
    p.bobEl = g;
    upd();
    return p;
  }
  /* 토끼 그림 자세: [그림, 상자 폭, 상자 높이, 옵션] — 임시 도형 토끼(키 약 208)에 맞춘 크기 */
  const RABBIT_ART = {
    stand: ['rabbit_stand', 151, 208, { flip: true }], run: ['rabbit_run', 150, 166, { dy: -6 }], wake: ['rabbit_wake', 175, 198],
    congrats: ['rabbit_congrats', 159, 202, { flip: true }], sleep: ['rabbit_sleep', 216, 190],
  };
  /* 감은 눈꺼풀 (그림 원본 픽셀 좌표): 선 그림(tease)은 두 눈, 잠자는 그림(sleep)은 눈을 뜨고 그려져 있어 늘 덮는다 */
  const RABBIT_LIDS = {}; // 2026-10-20 새 토끼 그림: 눈꺼풀 좌표가 안 맞아 끔 (잠 그림은 눈이 이미 감겨 있음)
  function eyelids(T, wrap, w, h, { size: [iw, ih], face, line, eyes }) {
    const s = Math.min(w / iw, h / ih), x0 = -w / 2 + (w - iw * s) / 2, y0 = -h + (h - ih * s);
    const g = T.el('g', { transform: `translate(${x0.toFixed(2)} ${y0.toFixed(2)}) scale(${s.toFixed(4)})` }, wrap);
    eyes.forEach(([cx, cy, rx, ry]) => {
      T.el('ellipse', { cx, cy, rx, ry, fill: face }, g);
      T.el('path', { d: `M${cx - rx * .78} ${cy - ry * .05} Q${cx} ${cy + ry * .62} ${cx + rx * .78} ${cy - ry * .05}`, stroke: C.ink, 'stroke-width': line, fill: 'none', 'stroke-linecap': 'round' }, g);
    });
    g.style.display = 'none';
    return g;
  }

  function drawTurtle(T, g) {
    const { el, paper } = T;
    const root = el('g', {}, g);
    paper(root, [['path', { d: 'M-58 -22 L-82 -14 L-58 -10 Z', fill: C.leaf }]]);
    const legsA = paper(root, [['ellipse', { cx: -44, cy: -10, rx: 14, ry: 12, fill: C.leaf }], ['ellipse', { cx: 30, cy: -10, rx: 14, ry: 12, fill: C.leaf }]]);
    const legsB = paper(root, [['ellipse', { cx: -26, cy: -10, rx: 14, ry: 12, fill: C.leaf }], ['ellipse', { cx: 48, cy: -10, rx: 14, ry: 12, fill: C.leaf }]]);
    const neck = paper(root, [['rect', { x: 36, y: -52, width: 38, height: 22, rx: 11, fill: C.leaf }]]);
    const headG = paper(root, [
      ['circle', { cx: 86, cy: -48, r: 24, fill: C.leaf }],
      ['circle', { cx: 95, cy: -56, r: 4.8, fill: C.ink }], ['circle', { cx: 96.5, cy: -57.5, r: 1.8, fill: '#fff' }],
      ['circle', { cx: 96, cy: -41, r: 5, fill: C.pink, opacity: .75 }],
      ['path', { d: 'M92 -38 Q100 -32 107 -39', stroke: C.ink, 'stroke-width': 2.5, fill: 'none', 'stroke-linecap': 'round' }],
    ]);
    paper(root, [
      ['ellipse', { cx: 0, cy: -22, rx: 66, ry: 12, fill: '#B98F4A' }],
      ['path', { d: 'M-62 -24 Q-58 -92 0 -94 Q58 -92 62 -24 Z', fill: C.pine }],
      ['path', { d: 'M-16 -76 L16 -76 L26 -56 L16 -36 L-16 -36 L-26 -56 Z', fill: '#5E8A4A' }],
      ['path', { d: 'M-52 -30 Q-50 -60 -34 -66 L-30 -40 Z', fill: '#5E8A4A' }],
      ['path', { d: 'M52 -30 Q50 -60 34 -66 L30 -40 Z', fill: '#5E8A4A' }],
    ]);
    const medal = paper(root, [
      ['path', { d: 'M46 -50 L56 -26 L66 -50', stroke: C.persimmon, 'stroke-width': 6, fill: 'none' }],
      ['circle', { cx: 56, cy: -22, r: 13, fill: C.gold, stroke: '#b98f4a', 'stroke-width': 3 }],
      ['text', { x: 56, y: -16, 'text-anchor': 'middle', 'font-size': 16, fill: C.bean, 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: '1' }],
    ]);
    show(medal, 0);
    /* 그림(걷기·헤엄·메달) — 걷기·헤엄은 오른쪽을 보고, 메달은 정면. 없으면 위 임시 도형 */
    const artG = el('g', {}, g), imgs = {};
    for (const [k, [key, w, h, o]] of Object.entries(TURTLE_ART)) { const s = sprite(T, artG, key, w, h, o); if (s) imgs[k] = s; }
    /* 목 쭉~ (걷기 그림): 머리 조각만 오려 위·앞으로 밀고, 그 사이를 목 색 띠로 잇는다 (그림 전체를 옆으로 늘리지 않는다, 2026-11-02) */
    let neckArt = null;
    if (imgs.walk) {
      const [, bw, bh] = TURTLE_ART.walk, IW = 585, IH = 378, s = Math.min(bw / IW, bh / IH), href = A(ART.turtle_walk), n = ++neckN;
      const ng = el('g', { transform: `translate(${(-IW * s / 2).toFixed(2)} ${(-IH * s).toFixed(2)}) scale(${s.toFixed(4)})` }, imgs.walk);
      const HEAD = 'M392 35 H585 V172 L470 184 L420 152 L414 112 L392 100 Z';
      const defs = el('defs', {}, ng);
      el('path', { d: HEAD }, el('clipPath', { id: 'tNeckH' + n }, defs));
      el('path', { d: 'M-10 -10 H600 V390 H-10 Z ' + HEAD, 'clip-rule': 'evenodd' }, el('clipPath', { id: 'tNeckB' + n }, defs));
      el('image', { href, width: IW, height: IH, 'clip-path': `url(#tNeckB${n})` }, ng);
      const band = el('path', { stroke: '#92AE57', 'stroke-width': 64, 'stroke-linecap': 'round', fill: 'none' }, ng);
      const headG = el('g', {}, ng);
      el('image', { href, width: IW, height: IH, 'clip-path': `url(#tNeckH${n})` }, headG);
      const base = imgs.walk.querySelector('image');
      neckArt = k => {
        const on = k > 1.001, t = Math.min(1, (k - 1) / 2.4), dx = 95 * t, dy = -70 * t;
        ng.style.display = on ? '' : 'none'; base.style.display = on ? 'none' : '';
        headG.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`);
        band.setAttribute('d', `M452 182 L${(470 + dx).toFixed(1)} ${(150 + dy).toFixed(1)}`);
      };
      neckArt(1);
    }
    const st = { swim: false, medal: false, tilt: 0, step: 0, neck: 1 };
    const upd = () => {
      const want = st.medal ? 'medal' : st.swim ? 'swim' : 'walk';
      const k = imgs[want] ? want : imgs.walk ? 'walk' : null;
      Object.entries(imgs).forEach(([n, s]) => { s.style.display = n === k ? '' : 'none'; });
      root.style.display = k ? 'none' : '';
      artG.setAttribute('transform', `rotate(${st.tilt}) translate(0 ${st.step ? -3 : 0})${neckArt ? '' : ` scale(${(1 + (st.neck - 1) * .12).toFixed(3)} 1)`}`);
      if (neckArt) neckArt(k === 'walk' ? st.neck : 1);
      show(medal, st.medal && !(k === 'medal'));
    };
    upd();
    return {
      root, medal, bobEl: g,
      step(k) { legsA.setAttribute('transform', `translate(${k ? 8 : -6} ${k ? -4 : 0})`); legsB.setAttribute('transform', `translate(${k ? -6 : 8} ${k ? 0 : -4})`); st.step = k; upd(); },
      neck(k) {
        neck.setAttribute('transform', `translate(36 0) scale(${k} 1) translate(-36 0)`);
        headG.setAttribute('transform', `translate(${38 * (k - 1)} ${-6 * (k - 1)})`);
        st.neck = k; upd();
      },
      tilt(deg) { root.setAttribute('transform', `rotate(${deg})`); st.tilt = deg; upd(); },
      swim(on) { st.swim = on; upd(); },
      wearMedal(on) { st.medal = on; upd(); },
    };
  }
  let neckN = 0;
  /* 임시 도형 거북이(폭 약 190)에 맞춘 크기. 메달 그림은 머리 폭을 걷기 그림과 같게(걷기 머리 160px×.3077 = 49 ↔ 메달 머리 108px×.456) — 2026-11-02 다시 잼 (예전 126×147 은 0.7배로 작아 보였다) */
  const TURTLE_ART = { walk: ['turtle_walk', 180, 123, { dx: 12 }], swim: ['turtle_swim', 190, 112, { dx: 12 }], medal: ['turtle_medal', 164, 115] };

  /* 너구리 심판 — 그림에는 커다란 북이 함께 있다. 돌려주는 값: 그림 속 북 자리 [cx, cy, r] (발끝 기준) */
  function drawRaccoon(T, g) {
    if (sprite(T, g, 'raccoon', 230, 170)) return [52, -61, 56];
    const { paper } = T;
    paper(g, [
      ['path', { d: 'M-30 -40 Q-80 -50 -84 -100 Q-70 -80 -34 -60 Z', fill: '#7d7a76' }],
      ['rect', { x: -26, y: -24, width: 14, height: 24, rx: 5, fill: C.ink }], ['rect', { x: 12, y: -24, width: 14, height: 24, rx: 5, fill: C.ink }],
      ['ellipse', { cx: 0, cy: -60, rx: 36, ry: 42, fill: '#9a9690' }], ['ellipse', { cx: 0, cy: -52, rx: 22, ry: 28, fill: C.cream }],
      ['path', { d: 'M-24 -140 L-32 -168 L-8 -150 Z M24 -140 L32 -168 L8 -150 Z', fill: '#7d7a76' }],
      ['circle', { cx: 0, cy: -125, r: 32, fill: '#9a9690' }],
      ['path', { d: 'M-30 -130 Q0 -112 30 -130 L28 -118 Q0 -104 -28 -118 Z', fill: C.ink }],
      ['circle', { cx: -12, cy: -123, r: 4, fill: '#fff' }], ['circle', { cx: 12, cy: -123, r: 4, fill: '#fff' }],
      ['ellipse', { cx: 0, cy: -108, rx: 12, ry: 9, fill: C.cream }], ['circle', { cx: 0, cy: -111, r: 4, fill: C.ink }],
      ['rect', { x: -30, y: -100, width: 60, height: 10, fill: C.bean }], // 심판 띠
    ]);
  }

  /* ================= 관객 동물 8마리 ================= */
  /* 자장가: 미리 렌더한 실제 악기 연주(sounds/sfx/lullaby_a·b = 마림바, _2 = 피아노, tools/dev/render_melody.py)를 한 소절씩 틀고,
     음표 표시·눈 감김은 음 시작 시각(박 격자 그대로)에 맞춘다. 곡을 아직 못 받았으면 첫 음에서 합성 오르골로 대신한다 */
  const LULL_SRC = { a: 'E4:.5 E4:.5 G4:2 E4:.5 E4:.5 G4:2 E4:.5 G4:.5 C5:1 B4:1 A4:.5 A4:.5 G4:2', b: 'A4:.5 A4:.5 C5:2 A4:.5 A4:.5 C5:2 A4:.5 C5:.5 F5:1 E5:1 D5:.5 D5:.5 C5:3' };
  const LULL_BEAT = .65;
  const lullPick = () => (Math.random() < .5 ? '' : '_2'); // 마림바 / 피아노 — 두 소절은 같은 악기
  function lullVoice(T, which, ver) {
    let rec = false, box = null;
    return (n, d, i) => {
      if (i === 0) rec = AudioFX.sfx('lullaby_' + which + ver, .9);
      if (rec) return;
      box = box || T.timbre('box'); box(T.hz(n), d, 0, .22);
    };
  }
  const KINDS = ['duck', 'cow', 'pig', 'rooster', 'sheep', 'dog', 'cat', 'owl'];
  const SPEC = {
    duck: { name: '오리', word: '꽥꽥!', body: C.snow, arm: C.snow, leg: C.persimmon },
    cow: { name: '소', word: '음매~', body: C.snow, arm: C.snow, leg: C.ink },
    pig: { name: '돼지', word: '꿀꿀!', body: C.pink, arm: C.pink, leg: '#d98a8a' },
    rooster: { name: '닭', word: '꼬끼오!', body: C.snow, arm: C.snow, leg: C.gold },
    sheep: { name: '양', word: '매애~', body: C.cream, arm: '#4a3a30', leg: '#4a3a30' },
    dog: { name: '강아지', word: '멍멍!', body: '#C8955A', arm: '#C8955A', leg: C.bark },
    cat: { name: '고양이', word: '야옹~', body: C.amber, arm: C.amber, leg: C.amber },
    owl: { name: '부엉이', word: '부엉!', body: C.bark, arm: '#5a3d29', leg: C.gold },
  };
  const CRY = {
    duck: T => [0, .22].forEach(w => { T.tone([640, 430], .13, { type: 'sawtooth', vol: .13, when: w }); T.tone([1280, 860], .13, { type: 'square', vol: .04, when: w }); }),
    cow: T => { T.tone([165, 110], 1, { type: 'sawtooth', vol: .12 }); T.tone([330, 220], 1, { type: 'triangle', vol: .08 }); },
    pig: T => [0, .22].forEach(w => { T.tone([150, 95], .15, { type: 'square', vol: .15, when: w }); T.tone([300, 180], .15, { type: 'sawtooth', vol: .06, when: w }); }),
    rooster: T => { T.tone(520, .12, { type: 'sawtooth', vol: .11 }); T.tone(700, .12, { type: 'sawtooth', vol: .11, when: .14 }); T.tone([900, 990], .36, { type: 'sawtooth', vol: .11, when: .28 }); T.tone([990, 620], .3, { type: 'sawtooth', vol: .11, when: .64 }); },
    sheep: T => { T.tone([520, 430], .12, { type: 'sawtooth', vol: .1 }); for (let i = 0; i < 8; i++) T.tone(i % 2 ? 390 : 430, .08, { type: 'sawtooth', vol: .1, when: .1 + i * .07 }); },
    dog: T => [0, .25].forEach(w => T.tone([560, 260], .14, { type: 'square', vol: .14, when: w })),
    cat: T => { T.tone([480, 820], .25, { type: 'triangle', vol: .2 }); T.tone([820, 420], .4, { type: 'triangle', vol: .2, when: .25 }); },
    owl: T => { T.tone([420, 380], .3, { type: 'sine', vol: .25 }); T.tone([380, 330], .5, { type: 'sine', vol: .25, when: .45 }); },
  };
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  /* 잔치 연주: [음 높이(Hz), 악기] — 다장조 5음계(도레미솔라) 두 옥타브를 연주자마다 하나씩. 낮은 소·거북이 ~ 높은 고양이 */
  const BAND = {
    cow: [261.6, 'drum'], turtle: [293.7, 'bass'], pig: [329.6, 'xylo'], dog: [392, 'drum'], sheep: [440, 'bell'],
    rabbit: [523.3, 'pluck'], owl: [587.3, 'flute'], duck: [659.3, 'tamb'], rooster: [784, 'horn'], cat: [880, 'bell'],
  };
  const INSTR = {
    xylo: (T, f, w) => { T.tone(f, .38, { type: 'triangle', vol: .2, when: w }); T.tone(f * 4, .08, { type: 'sine', vol: .05, when: w }); },
    bell: (T, f, w) => { T.tone(f, .9, { type: 'sine', vol: .17, when: w }); T.tone(f * 2, .5, { type: 'sine', vol: .05, when: w }); T.tone(f * 2.76, .3, { type: 'sine', vol: .04, when: w }); },
    horn: (T, f, w) => { T.tone(f, .4, { type: 'sawtooth', vol: .06, when: w }); T.tone(f, .4, { type: 'triangle', vol: .13, when: w }); },
    flute: (T, f, w) => { T.tone(f, .5, { type: 'sine', vol: .22, when: w }); T.tone(f * 2, .3, { type: 'sine', vol: .03, when: w }); },
    drum: (T, f, w) => { T.tone([f * 1.6, f], .3, { type: 'sine', vol: .3, when: w }); T.tone(f, .24, { type: 'triangle', vol: .1, when: w }); },
    tamb: (T, f, w) => { T.tone(f, .26, { type: 'triangle', vol: .17, when: w }); [0, .06].forEach(d => T.tone(4200, .05, { type: 'square', vol: .02, when: w + d })); },
    pluck: (T, f, w) => { T.tone([f * 1.03, f], .32, { type: 'triangle', vol: .2, when: w }); T.tone(f * 2, .12, { type: 'sine', vol: .05, when: w }); },
    bass: (T, f, w) => { T.tone(f, .45, { type: 'triangle', vol: .18, when: w }); T.tone(f / 2, .45, { type: 'sine', vol: .12, when: w }); },
  };
  /* 잔치 악기 (임시 도형) */
  const INS = {
    duck: [['circle', { cx: 36, cy: -46, r: 16, fill: C.gold }], ['circle', { cx: 36, cy: -46, r: 10, fill: C.cream }]],
    cow: [['rect', { x: 20, y: -54, width: 38, height: 30, rx: 4, fill: C.bean }], ['ellipse', { cx: 39, cy: -54, rx: 19, ry: 6, fill: C.cream }]],
    pig: [['rect', { x: 18, y: -44, width: 8, height: 22, fill: C.persimmon }], ['rect', { x: 28, y: -42, width: 8, height: 18, fill: C.gold }], ['rect', { x: 38, y: -40, width: 8, height: 14, fill: C.leaf }], ['rect', { x: 48, y: -38, width: 8, height: 10, fill: C.lav }]],
    rooster: [['path', { d: 'M14 -64 L42 -76 L52 -90 L54 -58 L42 -66 L16 -58 Z', fill: C.gold }]],
    sheep: [['path', { d: 'M28 -30 Q28 -56 40 -58 Q52 -56 52 -30 Z', fill: C.gold }], ['circle', { cx: 40, cy: -28, r: 4, fill: C.bark }]],
    dog: [['rect', { x: 22, y: -48, width: 32, height: 20, rx: 4, fill: C.persimmon }], ['ellipse', { cx: 38, cy: -48, rx: 16, ry: 5, fill: C.cream }]],
    cat: [['path', { d: 'M34 -70 V-40', stroke: C.bean, 'stroke-width': 2 }], ['circle', { cx: 34, cy: -40, r: 7, fill: C.gold }], ['circle', { cx: 44, cy: -48, r: 6, fill: C.gold }], ['circle', { cx: 26, cy: -50, r: 6, fill: C.gold }]],
    owl: [['rect', { x: 6, y: -70, width: 50, height: 9, rx: 4, fill: C.lav, transform: 'rotate(20 6 -70)' }]],
  };
  const INS_ART = { duck: 'tambourine', cow: 'drum', pig: 'xylophone', rooster: 'horn', sheep: 'bell', dog: 'snare', cat: 'jingle', owl: 'flute' }; // 동물 → 악기 그림 (INS 도형과 같은 짝)
  /* 관객 그림: 손을 번쩍 든 응원 자세 한 장. 앉기/일어서기는 발끝 기준으로 살짝 키워서 (공중에 뜨지 않게) */
  function drawAnimalArt(T, g, k) {
    const { el, paper } = T;
    const legs = el('g', {}, g), up = el('g', {}, g);
    sprite(T, up, 'aud_' + k, k === 'owl' ? 150 : 118, k === 'owl' ? 108 : 118);
    const armsDown = el('g', {}, up), armsUp = el('g', {}, up), shh = el('g', {}, up);
    const bag = k === 'owl' ? el('g', {}, up) : null; // 그림 부엉이는 이미 가방을 멨다
    // 잔치 악기: 그림(손 옆 60×56 상자)이 있으면 그림, 없으면 임시 도형
    const ik = 'ins_' + INS_ART[k];
    const instr = ART[ik] ? el('g', { transform: 'translate(14 4)' }, up) : paper(up, INS[k], { transform: 'translate(14 4)' });
    if (ART[ik]) el('image', { href: A(ART[ik]), x: 10, y: -78, width: 60, height: 56, preserveAspectRatio: 'xMidYMid meet', filter: 'url(#pp)' }, instr);
    show(instr, 0);
    return { legs, up, armsDown, armsUp, shh, bag, instr, art: true };
  }
  function drawAnimal(T, g, k) {
    if (ART['aud_' + k]) return drawAnimalArt(T, g, k);
    const { el, paper } = T, s = SPEC[k];
    const legs = paper(g, [['rect', { x: -18, y: -26, width: 10, height: 26, rx: 4, fill: s.leg }], ['rect', { x: 8, y: -26, width: 10, height: 26, rx: 4, fill: s.leg }]]);
    const up = el('g', {}, g);
    const stroke = [C.snow, C.cream].includes(s.body) ? { stroke: C.line, 'stroke-width': 2 } : {};
    // 몸 뒤쪽 장식
    if (k === 'rooster') paper(up, [['ellipse', { cx: 30, cy: -58, rx: 10, ry: 24, fill: C.pine, transform: 'rotate(25 30 -58)' }], ['ellipse', { cx: -30, cy: -58, rx: 10, ry: 24, fill: C.bean, transform: 'rotate(-25 -30 -58)' }]]);
    if (k === 'cat') paper(up, [['path', { d: 'M24 -14 Q58 -20 50 -60', stroke: C.persimmon, 'stroke-width': 9, fill: 'none', 'stroke-linecap': 'round' }]]);
    const armsDown = paper(up, [['ellipse', { cx: -30, cy: -30, rx: 8, ry: 16, fill: s.arm, ...stroke }], ['ellipse', { cx: 30, cy: -30, rx: 8, ry: 16, fill: s.arm, ...stroke }]]);
    if (k === 'sheep') paper(up, [[-18, -40, 18], [18, -40, 18], [0, -52, 18], [0, -24, 20], [-20, -20, 14], [20, -20, 14]].map(([cx, cy, r]) => ['circle', { cx, cy, r, fill: C.cream, stroke: C.line, 'stroke-width': 2 }]));
    else paper(up, [['ellipse', { cx: 0, cy: -32, rx: 30, ry: 30, fill: s.body, ...stroke }],
      ...(k === 'owl' ? [['ellipse', { cx: 0, cy: -28, rx: 18, ry: 20, fill: '#e9d3b0' }]] : []),
      ...(k === 'cow' ? [['ellipse', { cx: -12, cy: -40, rx: 9, ry: 7, fill: C.bark }], ['ellipse', { cx: 14, cy: -22, rx: 8, ry: 6, fill: C.bark }]] : []),
      ...(k === 'dog' || k === 'cat' ? [['ellipse', { cx: 0, cy: -26, rx: 16, ry: 18, fill: C.cream }]] : []),
    ]);
    const armsUp = paper(up, [['ellipse', { cx: -34, cy: -84, rx: 8, ry: 20, fill: s.arm, transform: 'rotate(-25 -34 -84)', ...stroke }], ['ellipse', { cx: 34, cy: -84, rx: 8, ry: 20, fill: s.arm, transform: 'rotate(25 34 -84)', ...stroke }]]);
    show(armsUp, 0);
    const H = [];
    const eyes = (y = -82, dx = 10) => [['circle', { cx: -dx, cy: y, r: 3.8, fill: C.ink }], ['circle', { cx: dx, cy: y, r: 3.8, fill: C.ink }]];
    switch (k) {
      case 'duck': H.push(['circle', { cx: 0, cy: -76, r: 24, fill: C.snow, stroke: C.line, 'stroke-width': 2 }], ['ellipse', { cx: 0, cy: -67, rx: 15, ry: 6, fill: C.persimmon }], ...eyes(-82, 9)); break;
      case 'cow': H.push(['ellipse', { cx: -31, cy: -84, rx: 12, ry: 7, fill: C.bark }], ['ellipse', { cx: 31, cy: -84, rx: 12, ry: 7, fill: C.bark }],
        ['path', { d: 'M-22 -94 L-18 -112 L-10 -98 Z M22 -94 L18 -112 L10 -98 Z', fill: C.cream, stroke: C.bark, 'stroke-width': 2 }],
        ['circle', { cx: 0, cy: -78, r: 26, fill: C.snow, stroke: C.line, 'stroke-width': 2 }], ['ellipse', { cx: -10, cy: -92, rx: 8, ry: 6, fill: C.bark }],
        ['ellipse', { cx: 0, cy: -63, rx: 18, ry: 11, fill: C.pink }], ['circle', { cx: -6, cy: -63, r: 2.6, fill: C.ink }], ['circle', { cx: 6, cy: -63, r: 2.6, fill: C.ink }], ...eyes(-82, 11)); break;
      case 'pig': H.push(['path', { d: 'M-24 -92 L-20 -110 L-6 -98 Z M24 -92 L20 -110 L6 -98 Z', fill: '#d98a8a' }], ['circle', { cx: 0, cy: -78, r: 26, fill: C.pink }],
        ['ellipse', { cx: 0, cy: -69, rx: 12, ry: 9, fill: '#d98a8a' }], ['circle', { cx: -4, cy: -69, r: 2.4, fill: C.ink }], ['circle', { cx: 4, cy: -69, r: 2.4, fill: C.ink }], ...eyes(-86, 11)); break;
      case 'rooster': H.push(['circle', { cx: -8, cy: -102, r: 7, fill: C.bean }], ['circle', { cx: 0, cy: -106, r: 8, fill: C.bean }], ['circle', { cx: 8, cy: -102, r: 7, fill: C.bean }],
        ['circle', { cx: 0, cy: -78, r: 24, fill: C.snow, stroke: C.line, 'stroke-width': 2 }], ['ellipse', { cx: 0, cy: -60, rx: 5, ry: 8, fill: C.bean }],
        ['path', { d: 'M-7 -76 L0 -64 L7 -76 Z', fill: C.gold }], ...eyes(-84, 9)); break;
      case 'sheep': H.push(['ellipse', { cx: -23, cy: -80, rx: 10, ry: 5, fill: '#4a3a30' }], ['ellipse', { cx: 23, cy: -80, rx: 10, ry: 5, fill: '#4a3a30' }],
        ['ellipse', { cx: 0, cy: -74, rx: 16, ry: 21, fill: '#4a3a30' }],
        ['circle', { cx: -13, cy: -95, r: 11, fill: C.cream }], ['circle', { cx: 0, cy: -100, r: 12, fill: C.cream }], ['circle', { cx: 13, cy: -95, r: 11, fill: C.cream }],
        ['circle', { cx: -6, cy: -78, r: 3.6, fill: '#fff' }], ['circle', { cx: 6, cy: -78, r: 3.6, fill: '#fff' }], ['circle', { cx: -6, cy: -77, r: 1.8, fill: C.ink }], ['circle', { cx: 6, cy: -77, r: 1.8, fill: C.ink }]); break;
      case 'dog': H.push(['circle', { cx: 0, cy: -78, r: 25, fill: '#C8955A' }],
        ['ellipse', { cx: -25, cy: -74, rx: 9, ry: 20, fill: C.bark, transform: 'rotate(15 -25 -74)' }], ['ellipse', { cx: 25, cy: -74, rx: 9, ry: 20, fill: C.bark, transform: 'rotate(-15 25 -74)' }],
        ['ellipse', { cx: 0, cy: -66, rx: 13, ry: 10, fill: C.cream }], ['ellipse', { cx: 0, cy: -71, rx: 5, ry: 4, fill: C.ink }], ...eyes(-84, 10)); break;
      case 'cat': H.push(['path', { d: 'M-24 -88 L-20 -112 L-4 -98 Z M24 -88 L20 -112 L4 -98 Z', fill: C.amber }], ['circle', { cx: 0, cy: -78, r: 25, fill: C.amber }],
        ['path', { d: 'M-6 -100 V-92 M0 -102 V-92 M6 -100 V-92', stroke: C.persimmon, 'stroke-width': 3 }],
        ['path', { d: 'M-4 -71 L4 -71 L0 -66 Z', fill: C.bean }],
        ['path', { d: 'M-8 -68 L-30 -72 M-8 -64 L-30 -62 M8 -68 L30 -72 M8 -64 L30 -62', stroke: C.ink, 'stroke-width': 1.5 }],
        ['ellipse', { cx: -10, cy: -82, rx: 3, ry: 5, fill: C.ink }], ['ellipse', { cx: 10, cy: -82, rx: 3, ry: 5, fill: C.ink }]); break;
      case 'owl': H.push(['path', { d: 'M-24 -90 L-18 -112 L-8 -98 Z M24 -90 L18 -112 L8 -98 Z', fill: C.bark }], ['circle', { cx: 0, cy: -78, r: 26, fill: C.bark }],
        ['circle', { cx: -11, cy: -80, r: 12, fill: '#e9d3b0' }], ['circle', { cx: 11, cy: -80, r: 12, fill: '#e9d3b0' }],
        ['circle', { cx: -11, cy: -80, r: 7, fill: '#fff' }], ['circle', { cx: 11, cy: -80, r: 7, fill: '#fff' }],
        ['circle', { cx: -11, cy: -80, r: 3.6, fill: C.ink }], ['circle', { cx: 11, cy: -80, r: 3.6, fill: C.ink }],
        ['path', { d: 'M-4 -70 L0 -61 L4 -70 Z', fill: C.gold }]); break;
    }
    paper(up, H);
    const shh = paper(up, [['ellipse', { cx: 18, cy: -50, rx: 7, ry: 17, fill: s.arm, transform: 'rotate(-40 18 -50)', ...stroke }], ['rect', { x: -2, y: -72, width: 6, height: 16, rx: 3, fill: C.cream, stroke: C.line }]]);
    show(shh, 0);
    const bag = k === 'owl' ? paper(up, [['path', { d: 'M-24 -60 L24 -20', stroke: C.bark, 'stroke-width': 4 }], ['rect', { x: 8, y: -30, width: 32, height: 24, rx: 5, fill: C.persimmon }], ['rect', { x: 12, y: -38, width: 22, height: 12, fill: C.cream }]]) : null;
    if (bag) show(bag, 0);
    const instr = paper(up, INS[k]);
    show(instr, 0);
    show(legs, 0);
    return { legs, up, armsDown, armsUp, shh, bag, instr };
  }

  function makeAudience(T) {
    const A = {};
    // 세로 화면: 응원 글자가 보이는 폭 밖(화면 양끝)으로 잘려 나가지 않게 안쪽으로 모은다
    const inView = x => {
      if (!T.portrait()) return x;
      const c = T.camera, half = T.viewWidth() / 2 / Math.max(c.z, .1) - 80;
      return Math.max(c.x - half, Math.min(c.x + half, x));
    };
    KINDS.forEach(k => {
      let parts;
      const a = T.actor(null, 0, 0, g => { parts = drawAnimal(T, g, k); });
      Object.assign(a, { kind: k, parts, name: SPEC[k].name, word: SPEC[k].word, cheering: false });
      a.stand = () => { parts.up.setAttribute('transform', parts.art ? 'scale(1.12)' : 'translate(0 -22)'); show(parts.legs, 1); show(parts.armsDown, 0); show(parts.armsUp, 1); show(parts.shh, 0); };
      a.sit = () => { parts.up.setAttribute('transform', ''); show(parts.legs, 0); show(parts.armsDown, 1); show(parts.armsUp, 0); };
      a.hush = on => { show(parts.shh, on); show(parts.armsDown, !on); show(parts.armsUp, 0); if (on) T.pop(a.x, a.y - 140 * a.scale, '쉿!', C.indigo); };
      a.cry = () => AudioFX.animal(k) || CRY[k](T); // 실제 녹음 우선, 없으면 합성음
      a.cheer = async (word, keep) => {
        if (a.cheering) return; a.cheering = true;
        a.stand(); a.cry(); a.hop(14, 320);
        if (word !== '') T.pop(inView(a.x), a.y - 150 * a.scale, word || a.word, C.bean);
        await T.sleep(1100);
        if (!keep && !a.stay) a.sit();
        a.cheering = false;
      };
      /* 응원 완료 표시: 일어선 채로 머리 위에 금별 (응원석에서 모두 눌러야 넘어간다) */
      a.done = () => {
        a.stay = true; a.stand(); a.cry(); a.hop(18, 340);
        T.pop(inView(a.x), a.y - 150 * a.scale, a.word, C.bean);
        if (a.star) return;
        const h = k === 'owl' ? 142 : 152;
        a.star = T.el('g', { transform: `translate(0 ${-h})` }, a.body);
        const s = T.paper(a.star, [['image', { href: '../../assets/' + ART.star_one, x: -25, y: -25, width: 50, height: 50 }]]); // 금별 그림
        s.style.transformBox = 'fill-box'; s.style.transformOrigin = 'center';
        T.anim(s, [{ transform: 'scale(0) rotate(-90deg)' }, { transform: 'scale(1.35) rotate(10deg)' }, { transform: 'scale(1) rotate(0)' }], 480);
      };
      a.undone = () => { a.stay = false; if (a.star) { a.star.remove(); a.star = null; } };
      a.reset = () => { a.undone(); a.sit(); show(parts.shh, 0); show(parts.instr, 0); if (parts.bag) show(parts.bag, 0); a.face('left'); a.cheering = false; };
      // 언제든 톡: 이야기 중에도 일어나 울음소리 (조작 대기 중인 대상이면 엔진에 맡긴다)
      a.pos.classList.add('tap-target');
      a.pos.addEventListener('pointerdown', e => { if (a.pos.classList.contains('armed')) return; e.stopPropagation(); a.cheer(); });
      a.reset();
      A[k] = a;
    });
    return A;
  }

  /* ================= 효과 ================= */
  function speedLines(T, n = 12, dur = 520) {
    for (let i = 0; i < n; i++) {
      const y = 60 + Math.random() * 440, w = 160 + Math.random() * 260;
      const r = T.el('rect', { x: 0, y, width: w, height: 4 + Math.random() * 6, rx: 3, fill: C.snow, opacity: .85 }, T.fx);
      r.animate([{ transform: 'translateX(1100px)' }, { transform: `translateX(${-w - 100}px)` }], { duration: dur + Math.random() * 200, delay: Math.random() * 150, easing: 'linear', fill: 'both' })
        .finished.then(() => r.remove());
    }
  }
  function puff(T, x, y) {
    for (let i = 0; i < 5; i++) {
      const c = T.el('circle', { cx: x, cy: y, r: 10 + Math.random() * 10, fill: C.dirt, opacity: .9 }, T.fx);
      c.animate([{ transform: 'translate(0,0)', opacity: .9 }, { transform: `translate(${-40 - Math.random() * 60}px,${-10 - Math.random() * 30}px)`, opacity: 0 }], { duration: 600, fill: 'forwards' }).finished.then(() => c.remove());
    }
  }
  function floatText(T, x, y, text, color = C.indigo, size = 40) {
    const t = T.el('text', { x, y, 'font-size': size, fill: color, 'font-family': "'Pretendard Variable', Pretendard, sans-serif", stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke', text }, T.fx);
    t.animate([{ transform: 'translate(0,0)', opacity: 0 }, { opacity: 1, offset: .2 }, { transform: 'translate(30px,-90px)', opacity: 0 }], { duration: 2000, fill: 'forwards' }).finished.then(() => t.remove());
  }
  function noteShape(T, x, y, color = C.bean) {
    const g = T.el('g', {}, T.fx);
    T.el('image', { href: A(ART.note), x: x - 9, y: y - 34, width: 31, height: 41, filter: 'url(#pp)' }, g); // 음표 그림 (색은 그림 한 가지)
    g.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${-20 + Math.random() * 40}px,-80px)`, opacity: 0 }], { duration: 1500, fill: 'forwards' }).finished.then(() => g.remove());
  }
  /* 골목 동그란 문 뒤 어두운 구멍 (rab_hole 600×440 의 어두운 속을 문 크기 타원으로 오려 낸다) */
  let holeN = 0;
  function holeArt(T, x, y) {
    const id = 'rabHole' + (++holeN), g = T.el('g', {}, T.bg);
    T.el('ellipse', { cx: x, cy: y, rx: 24, ry: 28 }, T.el('clipPath', { id }, g));
    T.el('image', { href: A(ART.hole), x: x - 305 * .22, y: y - 268 * .22, width: 600 * .22, height: 440 * .22, 'clip-path': `url(#${id})` }, g);
    return g;
  }
  /* 길 위 결승선 체크 띠 (세로로 눕힘: 무대 x 760~788, y 400~508) */
  function finishBand(T) {
    const g = T.el('g', { transform: 'translate(774 454) rotate(90)', filter: 'url(#pp)' }, T.bg);
    T.el('image', { href: A(ART.finish_band), x: -54, y: -13, width: 108, height: 25, preserveAspectRatio: 'none' }, g);
    return g;
  }
  /* 결승 테이프 (무대 x 790, y 376~476 세로): 처음엔 rab_tape 한 장, snap() 하면 rab_tape_broken 의 두 조각으로 바뀌고
     top·bot 이 각자 위 끝(376)·아래 끝(476)을 축으로 벌어진다 (부른 쪽이 transform 을 준다) */
  let tapeN = 0;
  function tapeArt(T) {
    const n = ++tapeN, rot = 'translate(790 426) rotate(90)';
    const whole = T.el('g', { transform: rot, filter: 'url(#pp)' }, T.world);
    T.el('image', { href: A(ART.tape), x: -55, y: -13, width: 110, height: 26, preserveAspectRatio: 'none' }, whole);
    const half = (k, cx, cw) => {
      const g = T.el('g', { opacity: 0 }, T.world), inner = T.el('g', { transform: rot, filter: 'url(#pp)' }, g), id = `rabTape${n}${k}`;
      T.el('rect', { x: cx, y: -30, width: cw, height: 60 }, T.el('clipPath', { id }, inner));
      T.el('image', { href: A(ART.tape_broken), x: -55, y: -20, width: 110, height: 40, 'clip-path': `url(#${id})` }, inner);
      return g;
    };
    const top = half('t', -60, 61.6), bot = half('b', 1.6, 60);
    return { top, bot, snap: () => { whole.style.display = 'none'; top.setAttribute('opacity', 1); bot.setAttribute('opacity', 1); } };
  }
  /* 소리 퀴즈 카드 (화면 고정 UI — 카메라 영향 없음): 동물 그림이 든 동그란 종이. slot 0 = 왼쪽, 1 = 오른쪽.
     세로 화면은 보이는 폭이 좁아 둘이 나란히 들어가게 줄인다 */
  function voiceBadge(T, k, slot) {
    const vw = T.viewWidth(), pt = vw < 990;
    const s = pt ? Math.min(1, (vw - 36) / 4 / 80) : 1, dx = pt ? 80 * s + 8 : 230;
    const g = T.el('g', { transform: `translate(${500 + (slot ? dx : -dx)},${pt ? 440 : 420}) scale(${s.toFixed(3)})` }, document.getElementById('stage'));
    T.el('image', { href: A(ART.badge_plate), x: -84, y: -84, width: 168, height: 168, filter: 'url(#pp)' }, g); // 크림 원판 + 금테 (그림)
    if (ART['aud_' + k]) T.el('image', { href: A(ART['aud_' + k]), x: -62, y: -66, width: 124, height: 124, preserveAspectRatio: 'xMidYMid meet' }, g);
    else { const p = drawAnimal(T, T.el('g', { transform: 'translate(0 50) scale(.95)' }, g), k); show(p.legs, 1); }
    return g;
  }
  let stepN = 0; // 엉금엉금 발소리(2026-11-21 ElevenLabs 시범): 두 걸음에 한 번만 녹음 소리, 못 불러왔으면 합성음
  const footstep = T => { if (stepN++ % 2) return; try { if (AudioFX.sfx('el_turtle_step', T.reading() ? .4 : .55)) return; } catch (e) { /* 합성음으로 */ } T.tone([120, 80], .14, { type: 'sine', vol: .3 }); };
  const snore = (T, k) => T.tone(k ? [140, 210] : [210, 130], .7, { type: 'sine', vol: .07 });

  /* ================= 경주 지도 막대 (화면 고정, 카메라 영향 없음) ================= */
  const ICON_D = 38; // 그림 말 지름 (막대 기준). 지도에서는 TOK.s 배로 키운다
  const iconArt = (T, g, key, D = ICON_D) => { // 금빛 테두리를 둘러 밝은 길·막대 위에서도 또렷하게
    if (!ART[key]) return false;
    T.el('image', { href: A(ART[key]), x: -D / 2, y: -D / 2, width: D, height: D, filter: 'url(#pp)' }, g);
    T.el('circle', { r: D / 2 - 1.2, fill: 'none', stroke: C.gold, 'stroke-width': 2.4 }, g);
    return true;
  };
  function iconRabbit(T, g, D) {
    if (iconArt(T, g, 'icon_rabbit', D)) return;
    T.paper(g, [['ellipse', { cx: -5, cy: -14, rx: 4, ry: 11, fill: C.snow, stroke: C.line }], ['ellipse', { cx: 5, cy: -14, rx: 4, ry: 11, fill: C.snow, stroke: C.line }],
      ['circle', { cx: 0, cy: 2, r: 11, fill: C.snow, stroke: C.line, 'stroke-width': 2 }], ['circle', { cx: 4, cy: 0, r: 2.2, fill: C.ink }], ['circle', { cx: 10, cy: 4, r: 2, fill: C.pink }]]);
  }
  function iconTurtle(T, g, D) {
    if (iconArt(T, g, 'icon_turtle', D)) return;
    T.paper(g, [['circle', { cx: 16, cy: 2, r: 6, fill: C.leaf }], ['path', { d: 'M-15 7 Q-15 -11 0 -11 Q15 -11 15 7 Z', fill: C.pine }], ['circle', { cx: 18, cy: 0, r: 1.6, fill: C.ink }]]);
  }
  function makeBar(T) {
    document.getElementById('raceBar')?.remove();
    const ui = document.getElementById('stage');
    const g = T.el('g', { id: 'raceBar', 'pointer-events': 'none' }, ui);
    g.style.transition = 'opacity .5s'; g.style.opacity = 0;
    T.paper(g, [['rect', { x: 196, y: 484, width: 608, height: 62, rx: 18, fill: C.cream, stroke: C.gold, 'stroke-width': 4 }]]);
    const X0 = 250, X1 = 750, Y = [502, 529];
    Y.forEach(y => T.el('line', { x1: X0, x2: X1, y1: y, y2: y, stroke: '#e1cfa6', 'stroke-width': 7, 'stroke-linecap': 'round' }, g));
    T.el('rect', { x: X0 - 22, y: 490, width: 5, height: 48, fill: C.bark }, g);
    T.el('path', { d: `M${X0 - 17} 490 L${X0} 497 L${X0 - 17} 504 Z`, fill: C.leaf }, g);
    T.el('rect', { x: X1 + 18, y: 488, width: 5, height: 52, fill: C.bark }, g);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) T.el('rect', { x: X1 + 23 + c * 8, y: 488 + r * 8, width: 8, height: 8, fill: (r + c) % 2 ? C.snow : C.ink }, g);
    const mk = (draw, y) => { const o = T.el('g', {}, g); o.style.transform = `translate(${X0}px,${y}px)`; const inner = T.el('g', {}, o); draw(T, inner, T.viewWidth() < 990 ? 54 : ICON_D); return { o, inner, y }; }; // 세로 화면은 막대가 줄어드니 말을 크게
    const rb = mk(iconRabbit, Y[0]), tb = mk(iconTurtle, Y[1]);
    const place = (ic, p, dur) => { ic.o.style.transition = `transform ${dur}ms ease-out`; ic.o.style.transform = `translate(${X0 + (X1 - X0) * p}px,${ic.y}px)`; };
    return {
      show(on) {
        // 세로 화면은 양옆이 잘리니, 보이는 폭 안에 들어오게 막대를 줄인다 (가로는 그대로)
        const k = Math.min(1, (T.viewWidth() - 20) / 620);
        if (k < 1) g.setAttribute('transform', `translate(500 546) scale(${k.toFixed(3)}) translate(-500 -546)`); else g.removeAttribute('transform');
        g.style.opacity = on ? 1 : 0;
      },
      set(r, t, dur = 700) { if (r != null) place(rb, r, dur); if (t != null) place(tb, t, dur); },
      pulse(which) { (which === 'r' ? rb : tb).inner.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.7)' }, { transform: 'scale(1)' }], { duration: 700, iterations: 3 }); },
      remove() { g.remove(); },
    };
  }

  /* ================= 배경 ================= */
  function sky(T, color = C.sky) { T.el('rect', { x: -300, y: -300, width: 1600, height: 1200, fill: color }, T.bg); }
  function tree(T, parent, x, y, s = 1, col = C.pine) {
    T.paper(parent, [['rect', { x: x - 12 * s, y: y - 90 * s, width: 24 * s, height: 90 * s, fill: C.bark }],
      ['circle', { cx: x, cy: y - 120 * s, r: 52 * s, fill: col }], ['circle', { cx: x - 36 * s, cy: y - 92 * s, r: 34 * s, fill: col }], ['circle', { cx: x + 38 * s, cy: y - 94 * s, r: 34 * s, fill: col }]]);
  }
  function house(T, parent, x, gy, roof, wall) {
    const g = T.el('g', {}, parent);
    T.paper(g, [['rect', { x: x - 90, y: gy - 150, width: 180, height: 150, fill: wall }],
      ['path', { d: `M${x - 112} ${gy - 142} L${x} ${gy - 238} L${x + 112} ${gy - 142} Z`, fill: roof }],
      ['rect', { x: x + 44, y: gy - 124, width: 32, height: 32, fill: C.amber, stroke: C.bark, 'stroke-width': 4 }]]);
    T.el('rect', { x: x - 42, y: gy - 124, width: 84, height: 124, rx: 12, fill: C.ink }, g);
    const door = T.paper(g, [['rect', { x: x - 42, y: gy - 124, width: 84, height: 124, rx: 12, fill: C.bark }], ['circle', { cx: x + 26, cy: gy - 60, r: 6, fill: C.gold }],
      ['rect', { x: x - 30, y: gy - 110, width: 60, height: 40, rx: 6, fill: '#5a3d29' }]]);
    return { g, door, x };
  }
  function villageBG(T) {
    if (artBG(T, 'bg_village')) return;
    sky(T);
    T.el('circle', { cx: 880, cy: 110, r: 46, fill: '#F6D98A' }, T.bg);
    T.paper(T.bg, [['path', { d: 'M-200 330 Q150 220 420 300 Q700 210 1200 310 V600 H-200 Z', fill: '#b9a25a' }]]);
    T.paper(T.bg, [['rect', { x: -200, y: 380, width: 1400, height: 400, fill: C.grass }]]);
    T.paper(T.bg, [['path', { d: 'M-200 520 Q300 440 520 470 Q800 500 1200 440 V480 Q800 540 520 510 Q300 480 -200 560 Z', fill: C.dirt }]]);
    house(T, T.bg, 120, 400, C.bean, C.cream); house(T, T.bg, 870, 400, C.pine, '#efe0bd');
    tree(T, T.bg, 330, 390, .9); tree(T, T.bg, 640, 385, .8, C.leaf);
  }
  function standsBG(T) {
    if (artBG(T, 'bg_stands')) return;
    sky(T);
    T.paper(T.bg, [['path', { d: 'M-200 240 Q300 170 600 230 Q850 180 1200 220 V600 H-200 Z', fill: '#a9b56a' }]]);
    [80, 260, 740, 930].forEach((x, i) => tree(T, T.bg, x, 240, .8, i % 2 ? C.leaf : C.pine));
    T.paper(T.bg, [['rect', { x: -200, y: 250, width: 1400, height: 400, fill: C.grass }]]);
    // 깃발 줄
    T.el('path', { d: 'M-20 110 Q500 190 1020 110', stroke: C.bark, 'stroke-width': 3, fill: 'none' }, T.bg);
    for (let i = 0; i < 14; i++) { const x = 20 + i * 72, y = 110 + Math.sin(i / 13 * Math.PI) * 58; T.el('path', { d: `M${x - 14} ${y} L${x + 14} ${y} L${x} ${y + 26} Z`, fill: [C.persimmon, C.gold, C.lav, C.leaf][i % 4] }, T.bg); }
    // 관객석 (나무 의자 두 줄)
    [[330, 190], [480, 50]].forEach(([y]) => T.paper(T.bg, [['rect', { x: 40, y, width: 920, height: 18, rx: 6, fill: '#a57b4f' }], ['rect', { x: 40, y: y + 18, width: 920, height: 14, fill: C.bark }],
      ...[80, 320, 560, 800].map(x => ['rect', { x: x + 30, y: y + 32, width: 16, height: 60, fill: C.bark }])]));
  }
  function startBG(T) {
    if (artBG(T, 'bg_start')) return;
    sky(T);
    T.paper(T.bg, [['path', { d: 'M-200 260 Q300 200 600 250 Q850 210 1200 240 V600 H-200 Z', fill: '#a9b56a' }]]);
    [60, 950].forEach(x => tree(T, T.bg, x, 300, .9));
    T.paper(T.bg, [['rect', { x: 120, y: 300, width: 760, height: 20, rx: 6, fill: '#a57b4f' }], ['rect', { x: 120, y: 318, width: 760, height: 14, fill: C.bark }]]);
    T.paper(T.bg, [['rect', { x: -200, y: 340, width: 1400, height: 400, fill: C.grass }], ['rect', { x: -200, y: 420, width: 1400, height: 110, fill: C.dirt }]]);
    [440, 485].forEach(y => T.el('rect', { x: -200, y, width: 1400, height: 4, fill: C.cream, opacity: .8 }, T.bg));
    T.paper(T.bg, [['rect', { x: 150, y: 170, width: 14, height: 300, fill: C.bark }], ['rect', { x: 836, y: 170, width: 14, height: 300, fill: C.bark }],
      ['rect', { x: 140, y: 176, width: 720, height: 50, rx: 10, fill: C.bean }], ['rect', { x: 430, y: 182, width: 140, height: 38, rx: 8, fill: C.cream }],
      ['text', { x: 500, y: 212, 'text-anchor': 'middle', 'font-size': 30, fill: C.bean, 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: T.tr('출발') }]]);
  }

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
    const { el, paper, sleep, say, actor, camTo, camSnap, camWide } = T;
    /* ---------- 효과음 (2026-10-28 SFX 배선): 놀이=만화 효과음, 읽어 주기=조용한 장소 소리만 ---------- */
    try { AudioFX.preloadSfx(['intro_playful', 'birds_chirp_1', 'birds_chirp_2', 'stream_1', 'crickets_night_1', 'sleepy_tuba', 'tiptoe_pizz', 'ding_glock']); } catch (e) { /* 소리 없이도 진행 */ }
    /* 클래식 한 토막(2026-10-31 사용자 지시): sounds/sfx/classical_<곡>.mp3 18초, CREDITS.md. 내레이션 동안 엔진이 자동으로 낮춘다(ambient 덕킹). 장면이 바뀌면 이 동화의 배경 소리 정리가 같이 끈다 */
    /* classical('off'): 18초가 다 안 됐어도 서서히 끈다(토끼 낮잠 대사 밑에 빠른 캉캉이 남던 것, 2026-11-01 사용자 음악 점검) */
    let clH = null, clT = 0;
    const classical = n => { try { const bh = AudioFX.bgmNow && AudioFX.bgmNow(); if (bh) bh.dip(n === 'off' ? .01 : 18); if (n === 'off') { clearTimeout(clT); clH && clH.stop(1.2); clH = null; return; } const o = { vol: T.reading() ? .2 : .27, loop: false, fadeIn: .6, dur: 18 }; if (!(clH = AudioFX.ambient('classical_' + n, o))) clT = setTimeout(() => { try { clH = AudioFX.ambient('classical_' + n, o); } catch (e) { /* 무시 */ } }, 900); } catch (e) { /* 무시 */ } };
    try { AudioFX.preloadSfx(['classical_cancan']); } catch (e) { /* 무시 */ }
    const isRead = () => { try { return !!T.reading(); } catch (e) { return false; } };
    let ambTok = 0; // 장면이 바뀌면 이전 재시도는 버린다
    const amb = (n, vol = .28, dur = 4) => { try { AudioFX.stopAmbient(.4); if (isRead()) { vol = vol * .8; dur = Math.min(dur, 5); } const tok = ++ambTok; if (!AudioFX.ambient(n, { vol, dur })) setTimeout(() => { if (tok === ambTok) { try { AudioFX.ambient(n, { vol, dur }); } catch (e) { /* 무시 */ } } }, 900); } catch (e) { /* 무시 */ } };
    const sfx = (n, v = .9) => { try { if (isRead()) v *= .8; if (AudioFX.sfx(n, v) === false) console.warn('[sfx] 아직 못 불러옴:', n); } catch (e) { /* 무시 */ } };
    const stopAmb = () => { ambTok++; try { AudioFX.stopAmbient(.5); } catch (e) { /* 무시 */ } };
    /* ---------- 배경 음악·새 효과음 (2026-11-21 ElevenLabs 시범, sounds/CREDITS.md 'ElevenLabs') ----------
       배경 음악은 시작 음악(intro_playful 12초) 뒤에 깔려 끝까지 되풀이한다. 내레이션 동안 엔진이 낮추고(DUCK), 읽어 주기는 더 작게.
       다른 음악(캉캉·잔치 연주) 동안은 dip 으로 비켜 준다. 결승 장면만 짧은 변주(el_rabbit_finish) */
    try { AudioFX.preloadMusic(['el_rabbit_bgm', 'el_rabbit_finish']); AudioFX.preloadSfx(['el_turtle_step', 'el_carrot_crunch', 'el_run_patter', 'el_start_drum', 'el_ribbon_snap', 'el_fanfare', 'el_jingle', 'el_camera_click', 'applause_1']); } catch (e) { /* 무시 */ }
    const BGM_VOL = () => (isRead() ? .22 : .28);
    let bgmTok = 0;
    const bgm = (n = 'el_rabbit_bgm') => { try { const tok = ++bgmTok; let k = 0; // 아직 못 불러왔으면 1초마다 다시(최대 12번)
      const go = () => { if (tok !== bgmTok) return; try { if (AudioFX.bgm(n, { vol: BGM_VOL(), fadeIn: 2.5 })) return; } catch (e) { return; } if (++k < 12) setTimeout(go, 1000); }; go(); } catch (e) { /* 무시 */ } };
    const bgmDip = (sec, level = 0) => { try { const h = AudioFX.bgmNow && AudioFX.bgmNow(); if (h) h.dip(sec, level); } catch (e) { /* 무시 */ } };
    const bgmOff = (f = 2) => { bgmTok++; try { AudioFX.stopBgm(f); } catch (e) { /* 무시 */ } };
    /* 맨 끝 축하 음악(2026-12-08 사용자 결정): 다른 동화와 같은 finale_happy(9.5초, sounds/CREDITS.md). 배경 음악은 끄고, 내레이션 동안은 엔진이 낮춘다(ambient 덕킹). 곡 끝 무렵까지 기다렸다 끝 화면 */
    try { AudioFX.preloadSfx(['finale_happy']); } catch (e) { /* 무시 */ }
    let finaleEnd = 0;
    const finaleMusic = () => { try { bgmOff(1.5); const o = { vol: isRead() ? .3 : .5, loop: false, fadeIn: .2, dur: 9.5 }; finaleEnd = Date.now() + 9500; if (!AudioFX.ambient('finale_happy', o)) setTimeout(() => { try { AudioFX.ambient('finale_happy', o); } catch (e) { /* 무시 */ } }, 900); } catch (e) { /* 무시 */ } };
    const finaleWait = () => (finaleEnd ? sleep(Math.max(0, Math.min(6000, finaleEnd - Date.now() - 600))) : Promise.resolve());
    const elfx = (n, v, alt) => { try { if (isRead()) v *= .8; if (AudioFX.sfx(n, v)) return true; } catch (e) { /* 무시 */ } if (alt) try { alt(); } catch (e) { /* 무시 */ } return false; };
    { // 합성음뿐이던 팡파르·반짝 소리를 녹음으로 (이 동화 페이지에서만)
      const fan0 = AudioFX.fanfare, jin0 = AudioFX.jingle;
      AudioFX.fanfare = () => elfx('el_fanfare', .85, fan0);
      AudioFX.jingle = () => elfx('el_jingle', .8, jin0);
    }
    let introDone = false; afterIntro = () => { if (introDone) return; introDone = true; bgm(); };
    const camClick = () => elfx('el_camera_click', .9, () => AudioFX.poke()); // 결승 사진 찰칵
    const SCENE_AMB = { '초대장 돌리기': ['birds_chirp_2', .25, 3], '개울': ['stream_1', .28, 4], '숲속 잔치': ['crickets_night_1', .25, 4] }; // 장면 카드 이름 → 장소 소리 (장면 처음 몇 초만)
    const wrap = T.root.querySelector('#stageWrap');
    stopLoops();
    const bar = makeBar(T);
    const aud = makeAudience(T);
    const race = { r: 0, t: 0 };
    const setRace = (r, t, dur) => { if (r != null) race.r = r; if (t != null) race.t = t; bar.set(r, t, dur); };

    let rp, tp;
    const rabbit = actor(null, 0, 0, g => { rp = drawRabbit(T, g); });
    const turtle = actor(null, 0, 0, g => { tp = drawTurtle(T, g); });
    const faceL = a => a.face('right'), faceR = a => a.face('left'); // 그림이 오른쪽을 보고 있어서 뒤집힌 이름
    /* 대사 연출: 목소리 주인에게 카메라가 가고 서로 마주 본다.
       토끼·거북이 그림은 오른쪽을 보고 있으니, 연출에는 face 방향을 뒤집어 넘긴다 */
    const mirror = a => new Proxy(a, { get: (o, k) => (k === 'face' ? d => o.face(d === 'right' ? 'left' : 'right') : o[k]) });
    T.faceArt({ rabbit: '../../assets/v3w/rab_rabbit_face.webp', turtle: '../../assets/v3w/rab_turtle_face.webp' }); // 말풍선 얼굴 전용 그림(2026-11-22): 첫 그림이 얼굴이 아니거나 무대에 없을 때도 같은 얼굴
    T.director({
      cast: { rabbit: mirror(rabbit), turtle: mirror(turtle), duck: aud.duck, cow: aud.cow, pig: aud.pig, dog: aud.dog, sheep: aud.sheep },
      listener: r => (r === 'rabbit' ? 'turtle' : r === 'turtle' ? 'rabbit' : null),
      noFace: ['duck', 'cow', 'pig', 'dog', 'sheep'],
      /* 2026-12-08 세로 화면: 말하는 인물 확대(카메라)는 시점 이동(see)과 싸워 인물이 잘리므로 카메라만 뺀다(서로 마주 보기·얼굴은 그대로).
         가로에서는 원래도 카메라를 움직이지 않았다 */
      camTo: () => Promise.resolve(),
    });
    const vo = k => { const u = Narrator.voiceLine(k); return u && AudioFX.voice(u); }; // 말풍선 없는 소리 대사
    const put = (a, x, y, s = a.scale, parent = T.world) => { parent.appendChild(a.pos); a.setScale(s); a.place(x, y); return a; };
    const seat = list => list.forEach(([k, x, y, s]) => { const a = aud[k]; a.reset(); put(a, x, y, s); });
    const rabbitReset = () => { rp.pose('stand'); rp.setEyes('open'); rp.mouth('smile'); rp.sleepy(false); rp.ears(1); faceR(rabbit); };
    const turtleReset = () => { tp.step(0); tp.neck(1); tp.tilt(0); tp.swim(false); faceR(turtle); };
    const walk = (ms, gap = 260) => { let k = 0; const h = setInterval(() => { tp.step(k++ % 2); footstep(T); }, gap); setTimeout(() => { clearInterval(h); tp.step(0); }, ms); };
    const scene = (label, fn) => T.sceneCard(label, () => { stopLoops(); T.clear(); camSnap(500, 280, 1); const sa = SCENE_AMB[label]; if (sa) amb(...sa); else stopAmb(); if (label === '마지막 한 발') bgm('el_rabbit_finish'); else if (label === '시상식') bgm(); fn(); });
    /* ================= 세로 화면 시점 (2026-12-08 사용자 결정: 가로 자리 그대로 + 부드러운 시점 이동) =================
       세로 화면은 무대 양옆이 잘려 보이는 폭(T.viewWidth)이 폰 약 500~630, 아이패드 약 780 이다.
       인물·소품은 가로와 같은 좌표에 두고(예전 세로 전용 좌표 PX·전체 축소 fitZ 는 없앴다), 사건이 바뀔 때마다 카메라를 그쪽으로 옆으로만 부드럽게 옮긴다(확대 1).
       see(꼭, 되도록, 시간): '꼭'(배우·[왼, 오] 범위·x 숫자)이 모두 화면 안에 들어오게 하고, 남는 폭은 '되도록' 쪽으로 기울인다.
       그 자리에 다른 배우가 반만 걸리면 다 넣거나 다 빼도록 조금 민다. 무대 끝에 막혀 안 될 때만 1.02~1.08 배로 아주 조금 당긴다.
       가로에서는 아무것도 하지 않는다. 읽어 주기에서 화면이 꺼져 있거나 장면을 차리는 중이면 바로 옮긴다(낭독은 카메라를 기다리지 않는다).
       (본보기: tales/elves_shoemaker/elves_shoemaker.js 의 see) */
    const P = () => T.viewWidth() < 990;
    const QS = new URLSearchParams(location.search);
    const VPAD = 6;
    let raccA = null; // 너구리 심판 배우(장면마다 새로 만든다)
    const ALL = () => [rabbit, turtle, ...Object.values(aud), raccA].filter(Boolean);
    const isActor = it => !!(it && it.pos && it.body && typeof it.place === 'function');
    /* 배우의 지금 그림 상자(무대 x 범위): 배우 틀 안 그림 상자 × 크기 × 방향 (폭 값이 따로 없는 배우라 그림 상자를 잰다) */
    const boxA = a => {
      let b = null; try { b = a.body.getBBox(); } catch (e) { b = null; }
      if (!b || !b.width) b = { x: -60, width: 120 };
      const s = a.scale || 1, f = a.flip || 1, l = a.x + f * s * b.x, r = a.x + f * s * (b.x + b.width);
      return [Math.min(l, r), Math.max(l, r)];
    };
    const spanOf = (it, other = false) => {
      if (Array.isArray(it)) return it;
      if (typeof it === 'number') return [it - 14, it + 14];
      if (isActor(it) && it.pos.isConnected && it.x > -60 && it.x < 1060 && (!other || +getComputedStyle(it.pos).opacity > .05)) return boxA(it);
      return null;
    };
    const union = list => list.map(it => spanOf(it)).filter(Boolean).reduce((u, s) => (u ? [Math.min(u[0], s[0]), Math.max(u[1], s[1])] : [s[0], s[1]]), null);
    let lastSee = null;
    function seeAt(must, want, o, z) {
      const W = T.viewWidth() / z, hw = W / 2, M = union(must);
      if (!M) return { c: 500, bad: false };
      const lo = Math.max(hw, M[1] - hw + VPAD), hi = Math.min(1000 - hw, M[0] + hw - VPAD);
      if (lo > hi) return { c: Math.min(Math.max((M[0] + M[1]) / 2, hw), 1000 - hw), bad: true };
      const U = want ? (union([...must, ...want]) || M) : M;
      let c = Math.min(Math.max((U[0] + U[1]) / 2, lo), hi);
      /* 반만 걸린 배우: 다 넣을 수 있으면 넣고, 아니면 다 뺀다(꼭 보일 것은 지킨다) */
      const others = ALL().filter(a => !must.includes(a) && !(o.skip || []).includes(a)).map(a => spanOf(a, true)).filter(Boolean);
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
      if (!P()) return Promise.resolve();
      const { c, z } = seeCZ(must, want, o);
      if (QS.get('camlog')) (window.__esCam = window.__esCam || []).push({ c: Math.round(c), z, W: Math.round(T.viewWidth()), must: union(must), want: want && union(want) });   // 검수용(?camlog=1)
      /* 앞 이동이 아직 도는 중이면 지금 보이는 자리에서 멈추고 거기서 이어 간다(엔진 camTo 는 마지막으로 끝난 자리에서 출발하므로 겹치면 화면이 튄다) */
      if (camBusy) { try { const cam = document.getElementById('cam'), m = new DOMMatrix(getComputedStyle(cam).transform); cam.getAnimations().forEach(a => a.cancel()); if (m.a > 0) camSnap((500 - m.e) / m.a, (280 - m.f) / m.a, m.a); } catch (e) { /* 무시 */ } }
      if (!dur || (isRead() && (document.hidden || T.readInstant()))) { camSnap(c, 280, z); return Promise.resolve(); }
      camBusy++;
      return camTo(c, 280, z, dur).finally(() => { camBusy--; });
    };
    /* 화면을 돌리면: 세로가 되면 마지막 시점으로, 가로가 되면 무대 전체로 */
    try { matchMedia('(orientation: portrait)').addEventListener('change', () => setTimeout(() => { if (P()) { if (lastSee) { const v = seeCZ(...lastSee); camSnap(v.c, 280, v.z); } } else camSnap(500, 280, 1); }, 120)); } catch (e) { /* 무시 */ }
    /* 걷기·헤엄·오르기에서 거북이를 따라가는 시점 (세로만) */
    const follow = (x, dur = 500) => see([x], null, dur);
    /* 무대 1단위가 화면 몇 px 인지 (누르는 자리 크기 재기, §2) */
    const UPX = () => { try { const sv = T.world.ownerSVGElement, r = sv.getBoundingClientRect(); if (!r.width) return 1; return /meet/.test(sv.getAttribute('preserveAspectRatio') || '') ? Math.min(r.width / 1000, r.height / 560) : Math.max(r.width / 1000, r.height / 560); } catch (e) { return 1; } };

    /* ================= 읽어 주기 (docs/READ_MODE.md): 대본 read_script_el.json 의 동사 → 놀이판 그림·배우·관객·막대를 감싼 얇은 함수 =================
       조작(톡·고르기)은 없다. 장면 세트(set)는 놀이판 scene() 처럼 무대를 비우고 배경을 새로 깐다. 관객은 세트마다 놀이판 자리(RSEAT)에 앉는다 */
    const R = { set: '', lying: false, covered: false, clouded: false, tapeBroken: false, podium: false, zzz: [], tneck: 1 };
    const RD = {}; // 세트마다 새로 그리는 것: houses, blanket, cloud, dim, carrot, bite, tapeTop, tapeBot, fish, sunG
    const nums = s => String(s).split(',').map(Number);
    /* 읽어 주기 '와, 거북이가 토끼를 앞질렀어요!'(쉿 살금살금, turtle:walk:760,472): 세로(2026-12-09)는 640 까지만 간다.
       760 이면 잠든 토끼(282~498)와 거북이가 보이는 폭(폰 약 504)에 함께 안 들어가 토끼가 화면 밖으로 빠졌다. 가로는 대본 그대로 760 */
    const rTipX = (x, y) => (P() && R.set === 'shade' && x === 760 && y === 472 ? 640 : x);
    const instant = () => T.readInstant();
    const PART = [['rooster', 190, 388, .75], ['sheep', 320, 388, .75], ['cat', 680, 388, .75], ['owl', 810, 388, .75],
      ['duck', 140, 488, .95], ['cow', 270, 488, .95], ['pig', 730, 488, .95], ['dog', 860, 488, .95]];
    const RSEAT = { // 세트별 관객 자리 [x, y, s] — 놀이판 장면과 같은 자리
      stands: Object.fromEntries([['rooster', 185, 330, .95], ['sheep', 315, 330, .95], ['cat', 700, 330, .95], ['owl', 830, 330, .95],
        ['duck', 170, 505, 1.2], ['cow', 390, 505, 1.2], ['pig', 610, 505, 1.2], ['dog', 830, 505, 1.2]].map(([k, x, y, s]) => [k, [x, y, s]])),
      start: { duck: [45, 408, .55], cow: [120, 392, .55], pig: [195, 400, .55], cat: [868, 400, .55], dog: [925, 395, .55], rooster: [985, 415, .55] },
      shade: { owl: [640, 244, .8] }, // 자장가 부엉이만 (중간 응원 동물은 뺐다, 2026-10-23)
      dusk: { rooster: [300, 474, 1.5] },
      finish: Object.fromEntries(KINDS.map((k, i) => [k, [[50, 125, 200, 275, 655, 725, 875, 945][i], 408, .5]])),
      party: Object.fromEntries(PART.map(([k, x, y, s]) => [k, [x, y, s]])),
    };
    const audHere = k => aud[k].pos.isConnected;
    const seatOne = k => { // 이 세트의 자리에 앉힌다 (이미 있으면 그대로)
      if (audHere(k)) return true;
      const p = (RSEAT[R.set] || {})[k]; if (!p) return false;
      const a = aud[k]; a.reset(); put(a, ...p);
      if (R.set === 'party') show(a.parts.instr, 1);
      return true;
    };
    const audList = k => (k === 'all' ? KINDS.filter(n => audHere(n) || (RSEAT[R.set] || {})[n]) : [k]);
    const zzzOff = () => { R.zzz.forEach(clearInterval); R.zzz = []; };
    const zzzOn = () => {
      zzzOff();
      R.zzz.push(setInterval(() => floatText(T, rabbit.x - 60, rabbit.y - 150 * rabbit.scale, 'Z', C.indigo, 30 + Math.random() * 12), 1000));
      let k = 0; R.zzz.push(setInterval(() => snore(T, k++ % 2), 1800));
    };
    /* 나뭇잎 이불: 덮으면 토끼 몸 위로 (놀이판: 220,470 → 토끼 발끝 근처, 1.3배) */
    const blanketTo = (t, s0 = 1) => {
      const k = rabbit.scale / 1.5, ex = rabbit.x + 5 * k, ey = rabbit.y - 48 * k, es = 1.3 * k; // 토끼 크기에 비례 (놀이판 1.5배 토끼 = 이불 1.3배)
      RD.blanket.setAttribute('transform', `translate(${220 + (ex - 220) * t} ${470 + (ey - 470) * t}) rotate(${-8 * t}) scale(${s0 + (es - s0) * t})`);
    };
    const DRAW = {
      village: () => villageBG(T),
      alley: () => {
        artBG(T, 'bg_alley');
        RD.houses = [[193, 316], [392, 316], [601, 316], [807, 316]].map(([x, y]) => {
          holeArt(T, x, y);
          const door = artPiece(T, 'bg_alley', ['ellipse', { cx: x, cy: y, rx: 27, ry: 31 }], T.bg);
          return { door, x, hinge: x - 27, ay: 400, ky: 280 };
        });
      },
      stands: () => standsBG(T),
      start: () => {
        startBG(T);
        let dr = null;
        raccA = actor(T.world, ART.raccoon ? 745 : 900, ART.raccoon ? 492 : 474, g => { dr = drawRaccoon(T, g); }, { scale: ART.raccoon ? 1 : .95 });
        RD.drumAt = dr ? [745 + dr[0], 492 + dr[1] - dr[2] - 20] : [730, 300];
      },
      map: () => { artBG(T, 'bg_map'); },
      hill: () => artBG(T, 'bg_hill'),
      grass_low: () => { artBG(T, 'bg_grass_low'); RD.rock = artPiece(T, 'bg_grass_low', ['ellipse', { cx: 515, cy: 322, rx: 158, ry: 82 }]); },
      stream: () => {
        artBG(T, 'bg_stream');
        RD.fish = [['orange', 130, 470], ['gold', 90, 500], ['lavender', 330, 520]].map(([n, x, y]) =>
          actor(T.world, x, y, g => el('image', { href: A(ART['fish_' + n]), x: -34, y: -21, width: 68, height: 42, preserveAspectRatio: 'xMidYMid meet', filter: 'url(#pp)' }, g), { scale: 1.2 }));
      },
      shade: () => {
        artBG(T, 'bg_shade');
        const skyG = el('g', { transform: 'translate(238 55) scale(.6) translate(-140 -120)' }, T.bg);
        RD.sunG = el('g', {}, skyG); el('image', { href: A(ART.sun_small), x: 65, y: 45, width: 150, height: 150, filter: 'url(#pp)' }, RD.sunG);
        RD.cloud = el('g', {}, skyG); el('image', { href: A(ART.cloud_small), x: 50, y: 81, width: 200, height: 97, filter: 'url(#pp)' }, RD.cloud);
        RD.cloud.setAttribute('transform', `translate(${R.clouded ? 0 : -420} 0)`);
        RD.dim = el('rect', { x: -300, y: -300, width: 1600, height: 1200, fill: '#2E2440', opacity: R.clouded ? .22 : 0, 'pointer-events': 'none' }, T.fx);
      },
      dream: () => {
        artBG(T, 'bg_dream');
        const num = (x, y, t, size) => ['text', { x, y, 'text-anchor': 'middle', 'font-size': size, fill: C.gold, 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: t }];
        paper(T.bg, [num(502, 372, '1', 56)]); paper(T.bg, [num(429, 372, '2', 46)]); paper(T.bg, [num(575, 376, '3', 42)]);
        RD.carrot = el('g', { transform: 'translate(790 474)', opacity: 0 }, T.world);
        const m = el('mask', { id: 'biteMaskR', maskUnits: 'userSpaceOnUse', x: -300, y: -600, width: 600, height: 700 }, el('defs', {}, RD.carrot));
        el('rect', { x: -300, y: -600, width: 600, height: 700, fill: '#fff' }, m);
        RD.bite = el('g', { opacity: 0 }, m);
        [[74, -330, 28], [66, -300, 20], [78, -358, 18]].forEach(([cx, cy, r]) => el('circle', { cx, cy, r, fill: '#000' }, RD.bite));
        sprite(T, el('g', { mask: 'url(#biteMaskR)' }, RD.carrot), 'carrot_trophy', 164, 404);
      },
      dusk: () => artBG(T, 'bg_dusk'),
      finish: () => {
        artBG(T, 'bg_finish');
        finishBand(T);
        const s = 440 / 884, w = 770 * s, x0 = 800 - 38 * s;
        el('image', { href: A(ART.finish_post), x: x0, y: 60, width: w, height: 440, filter: 'url(#pp)' }, el('g', { transform: `matrix(-1,0,0,1,${(2 * x0 + w).toFixed(1)},0)` }, T.world));
        el('text', { x: (x0 + w - 405 * s).toFixed(1), y: 60 + 195 * s + 11, 'text-anchor': 'middle', 'font-size': 30, fill: C.bean, 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: T.tr('결승') }, T.world);
        const tp = tapeArt(T); RD.tapeTop = tp.top; RD.tapeBot = tp.bot; RD.tapeSnap = tp.snap;
        if (R.tapeBroken) { tp.snap(); RD.tapeTop.setAttribute('transform', 'rotate(-70 790 376)'); RD.tapeBot.setAttribute('transform', 'rotate(70 790 476)'); }
      },
      party: () => artBG(T, 'bg_party'),
    };
    const NO_BAR = ['village', 'alley', 'stands', 'start', 'dream', 'party'];
    const aim = (x, y, z, dur = 800) => (instant() ? camSnap(x, y, z) : camTo(x, y, z, dur));
    const READ_ACTS = {
      set(k) {
        stopLoops(); zzzOff(); T.clear(); camSnap(500, 280, 1);
        Object.keys(RD).forEach(n => delete RD[n]);
        rabbit.pos.remove(); turtle.pos.remove();
        rabbitReset(); turtleReset(); R.lying = false; R.podium = false; R.tneck = 1;
        R.set = k;
        if (k === 'dream') sfx('sleepy_tuba', .6); // 쿨쿨 잠든 바로 다음 장면
        if (k === 'village' && !R.sawVillage) { R.sawVillage = 1; amb('birds_chirp_1'); } else if (k === 'alley') amb('birds_chirp_2', .25, 3); else if (k === 'grass_low') amb('stream_1', .28, 4); else if (k === 'party') amb('crickets_night_1', .25, 4); else stopAmb();
        if (k === 'finish' && !R.finMus) { R.finMus = 1; bgm('el_rabbit_finish'); } else if (k === 'party') bgm(); // 결승 변주 → 잔치에서 본 곡
        (DRAW[k] || (() => artBG(T, 'bg_' + k)))();
        if (k === 'shade') { // 이불은 배우보다 앞, 덮은 뒤라면 덮인 자리로
          RD.blanket = el('g', { transform: 'translate(220 470)' }, T.world);
          el('image', { href: A(ART.leaf_blanket), x: -110, y: -70, width: 220, height: 129, filter: 'url(#pp)' }, RD.blanket);
        }
        if (NO_BAR.includes(k)) bar.show(false);
      },
      cam(a) {
        if (a === 'wide') return instant() ? camSnap(500, 280, 1) : camWide(700);
        const [x, y, z] = nums(a); return aim(x, y, z || 1);
      },
      rabbit(a, b) {
        if (a === 'at') { const [x, y, s] = nums(b); put(rabbit, x, y, s || rabbit.scale); if (R.covered && RD.blanket && R.set === 'shade') { blanketTo(1); T.world.appendChild(RD.blanket); } return; }
        if (a === 'hide') { rabbit.pos.remove(); return; }
        if (a === 'face') { (b === 'left' ? faceL : faceR)(rabbit); return; }
        if (a === 'hop') { AudioFX.hop(); return rabbit.hop(50, 400); }
        if (a === 'ears') { const to = +b, from = R.rears || 1; R.rears = to; if (instant()) return rp.ears(to); return tween(300, t => rp.ears(from + (to - from) * t)); }
        if (a === 'eyes') {
          if (b === 'open') { R.lying = false; rp.sleepy(false); rp.setEyes('open'); return; }
          if (R.lying || b === 'sleep') { rp.setEyes('closed'); return; }
          rp.setEyes('drowsy'); return;
        }
        if (a === 'pose') {
          rp.congrats && rp.congrats(false);
          if (b === 'run') { R.lying = false; rp.pose('run'); return; }
          if (b === 'sleep') { R.lying = true; rp.pose('stand'); rp.setEyes('closed'); rp.sleepy(true); return; }
          if (b === 'wake') { R.lying = false; rp.pose('stand'); rp.sleepy(false); rp.setEyes('wide'); rabbit.hop(40, 400); return; }
          if (b === 'congrats') { R.lying = false; rp.pose('stand'); rp.setEyes('open'); rp.congrats && rp.congrats(true); return; }
          R.lying = false; rp.pose('stand'); rp.sleepy(false); rp.setEyes('open'); return;
        }
        if (a === 'walk') {
          const [x, y, ms] = nums(b);
          if (!rabbit.pos.isConnected) put(rabbit, rabbit.x, rabbit.y);
          if (Math.abs(x - rabbit.x) > 4) (x < rabbit.x ? faceL : faceR)(rabbit);
          let hopper = null;
          if (st0() !== 'run' && ms >= 600) { AudioFX.hop(); rabbit.hop(50, 380); hopper = setInterval(() => rabbit.hop(50, 380), 400); }
          return rabbit.move(x, y, ms, ms <= 500 ? 'ease-in' : 'ease-in-out').then(() => clearInterval(hopper));
        }
      },
      turtle(a, b) {
        if (a === 'at') { const [x, y, s] = nums(b); put(turtle, x, y, s || turtle.scale); return; }
        if (a === 'hide') { turtle.pos.remove(); return; }
        if (a === 'face') { (b === 'left' ? faceL : faceR)(turtle); return; }
        if (a === 'hop') return turtle.hop(16, 400);
        if (a === 'neck') { const to = +b, from = R.tneck; R.tneck = to; if (instant()) return tp.neck(to); if (to > 2) T.tone([180, 700], .5, { type: 'triangle', vol: .2 }); return tween(to > from ? 500 : 300, t => tp.neck(from + (to - from) * easeOut(t))); }
        if (a === 'tilt') { tp.tilt(+b); return; }
        if (a === 'swim') { tp.swim(b !== 'off'); return; }
        if (a === 'medal') { tp.wearMedal(true); return; }
        if (a === 'walk') { const [x0, y, ms] = nums(b), x = rTipX(x0, y); if (x0 === 760 && y === 472 && !instant()) sfx('ding_glock', .8); if (!turtle.pos.isConnected) put(turtle, turtle.x, turtle.y); walk(ms); return turtle.move(x, y, ms, 'linear'); }
        if (a === 'steps') { // 놀이판 '한 발 한 발' (누르기 없이 저절로)
          return (async () => {
            const n = +b || 4, dx = R.set === 'grass_low' ? 22 : 36;
            for (let i = 0; i < n; i++) {
              tp.step(i % 2); footstep(T);
              turtle.move(turtle.x + dx, turtle.y, 380); follow(turtle.x + dx + 100, 380);
              setRace(null, Math.min(.19, race.t + .01), 400);
              await sleep(420);
            }
            tp.step(0);
          })();
        }
        if (a === 'rock') { // 돌멩이 넘기 (놀이판 R9 그대로)
          return (async () => {
            const top = [540, 300], down = [720, 505];
            tp.tilt(-22); walk(1800, 200); follow(down[0] - 90, 1700);
            await turtle.move(...top, 900);
            tp.tilt(18);
            await turtle.move(...down, 800);
            tp.tilt(0);
          })();
        }
        if (a === 'swimacross') { // 개울 세 번 헤엄 (물고기와 함께)
          return (async () => {
            const sw = setInterval(() => tp.step(Math.random() < .5 ? 1 : 0), 160), x0 = turtle.x, y0 = turtle.y;
            for (let i = 1; i <= 3; i++) {
              AudioFX.splash();
              for (let k = 0; k < 5; k++) { const c = el('circle', { cx: turtle.x + 60, cy: turtle.y - 40, r: 5 + k * 2, fill: 'none', stroke: C.snow, 'stroke-width': 3 }, T.fx); c.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${k * 10}px,-140px)`, opacity: 0 }], { duration: 1200, delay: k * 120, fill: 'both' }).finished.then(() => c.remove()); }
              await Promise.all([turtle.move(x0 + i * 185, y0 - (i % 2) * 16, 800), follow(x0 + i * 185, 800), ...(RD.fish || []).map((f, k) => f.move(f.x + 185, f.y + (k - 1) * 8, 850))]);
            }
            clearInterval(sw); tp.step(0);
          })();
        }
        if (a === 'climb') { // 언덕 오르기: 그림 길을 따라 언덕마루로, 멀어질수록 작아진다
          return (async () => {
            const x0 = turtle.x, y0 = turtle.y, s0 = turtle.scale, B = [560, 272], s1 = .78;
            tp.tilt(-12);
            await tween(2600, p => { turtle.scale = s0 + (s1 - s0) * p; turtle.place(x0 + (B[0] - x0) * p, y0 + (B[1] - y0) * p); const s = Math.floor(p * 14); if (s !== R.cstep) { R.cstep = s; tp.step(s % 2); footstep(T); } });
            tp.step(0); tp.tilt(0);
          })();
        }
        if (a === 'tiptoe') { // 쉿, 살금살금: 자는 토끼 앞을 다섯 걸음
          if (!instant()) sfx('tiptoe_pizz', .8);
          return (async () => {
            for (let i = 0; i < 5; i++) {
              tp.step(i % 2); T.tone(880 + (i % 2) * 110, .08, { type: 'triangle', vol: .12 });
              see([[turtle.x + 100 - 110, turtle.x + 100 + 120]], [rabbit], 700, { skip: [turtle] }); // 세로: 살금살금 거북이를 따라간다
              await turtle.move(turtle.x + 100, turtle.y, 700, 'ease-in-out');
              await sleep(150);
            }
            tp.step(0); bar.pulse('t');
          })();
        }
      },
      aud(k, a, w) {
        const list = audList(k).filter(seatOne);
        if (a === 'sit') { list.forEach(n => { aud[n].undone(); aud[n].stood = false; aud[n].sit(); show(aud[n].parts.shh, 0); }); return; }
        if (a === 'stand') { list.forEach(n => { aud[n].stood = true; aud[n].stand(); }); return; }
        if (a === 'hush') { list.forEach(n => aud[n].hush(true)); return; }
        if (a === 'cry') { list.forEach(n => { aud[n].cry(); aud[n].hop(20, 400); }); return; }
        if (a === 'cheer') {
          if (k === 'all') list.forEach((n, i) => setTimeout(() => aud[n].cheer(i % 3 ? '' : null, aud[n].stood), i * 140));
          else list.forEach(n => aud[n].cheer(w, aud[n].stood));
          return;
        }
        if (a === 'wave') { // 파도타기 두 바퀴
          return (async () => { for (let r = 0; r < 2; r++) for (const n of list) { const x = aud[n]; x.stand(); T.tone(400 + KINDS.indexOf(n) * 60, .12, { type: 'triangle', vol: .12 }); setTimeout(() => x.sit(), 350); await sleep(140); } await sleep(400); })();
        }
      },
      owl(a) {
        const o = aud.owl;
        if (a === 'post') { o.reset(); o.stand(); show(o.parts.bag, 1); put(o, instant() ? 70 : -80, 283, .85); if (!instant()) return o.move(70, 283, 900); return; }
        if (a === 'lullaby') { // 브람스 자장가 한 소절 (마림바·피아노), 음표가 부엉이 둘레로
          seatOne('owl');
          return T.playMelody(T.parseSong(LULL_SRC.a), { beat: LULL_BEAT,
            voice: lullVoice(T, 'a', lullPick()), onNote: i => { noteShape(T, o.x - 60 - (i % 6) * 30, o.y - 50, C.indigo); if (i % 3 === 0) o.wiggle(8, 500); } });
        }
      },
      doors(a) { // 골목 네 집: 부엉이가 날아가 똑똑, 문이 열리며 동물이 얼굴을 내민다
        if (a !== 'open' || !RD.houses) return;
        const o = aud.owl;
        return (async () => {
          for (let i = 0; i < 4; i++) {
            const h = RD.houses[i], an = aud[['duck', 'cow', 'pig', 'dog'][i]];
            see([[h.x - 190, h.x + 62]], null, 500); // 세로: 부엉이가 찾아가는 집마다
            await o.move(h.x - 120, 283, 500);
            if (!AudioFX.sfx('knock')) T.tone([200, 130], .08, { type: 'square', vol: .25 });
            T.pop(h.x, h.ky, '똑똑!', C.bark);
            await tween(300, t => h.door.setAttribute('transform', `translate(${h.hinge} 0) scale(${1 - .8 * t} 1) translate(${-h.hinge} 0)`));
            an.reset(); put(an, h.x, h.ay, .95); an.cheer('');
            await sleep(350);
          }
        })();
      },
      blanket(a) {
        if (!RD.blanket) return;
        R.covered = true; T.world.appendChild(RD.blanket);
        if (instant()) return blanketTo(1);
        AudioFX.slide();
        return tween(900, t => blanketTo(t), easeInOut);
      },
      cloud(a) {
        if (!RD.cloud) return;
        R.clouded = true; AudioFX.swish();
        return tween(1200, t => { RD.cloud.setAttribute('transform', `translate(${-420 + 420 * t} 0)`); RD.dim.setAttribute('opacity', .22 * t); }, easeInOut);
      },
      zzz: a => (a === 'off' ? zzzOff() : zzzOn()),
      dream(a) {
        if (!RD.carrot) return;
        if (a === 'carrot') { AudioFX.bell(); return T.anim(RD.carrot, [{ opacity: 0, transform: 'translate(790px,520px) scale(.6)' }, { opacity: 1, transform: 'translate(790px,474px) scale(1)' }], 600).then(() => { RD.carrot.setAttribute('opacity', 1); }); }
        if (a === 'bite') { show(RD.bite, 1); rabbit.hop(40, 400); }
      },
      drum: () => { bgmDip(1.6, .25); elfx('el_start_drum', 1, () => AudioFX.boom()); T.shake(); }, // 출발 북(2026-11-21 사용자: 더 크고 힘 있게) — 배경 음악은 잠깐 비켜 준다
      race: s => { const [r, t] = nums(s); setRace(r, t, instant() ? 0 : 700); },
      bar: a => bar.show(a === 'show'),
      tape: () => {
        R.tapeBroken = true; if (!RD.tapeTop) return;
        elfx('el_ribbon_snap', .9); AudioFX.pop(); RD.tapeSnap();
        return tween(500, t => { RD.tapeTop.setAttribute('transform', `rotate(${-70 * t} 790 376)`); RD.tapeBot.setAttribute('transform', `rotate(${70 * t} 790 476)`); });
      },
      photo: () => { // 찰칵! 하얀 빛 한 번
        T.tone([1800, 900], .06, { type: 'square', vol: .12 });
        const f = el('rect', { x: -300, y: -300, width: 1600, height: 1200, fill: '#fff', 'pointer-events': 'none' }, T.fx);
        return T.anim(f, [{ opacity: .9 }, { opacity: 0 }], 450).then(() => f.remove());
      },
      podium: () => {
        R.podium = true;
        el('image', { href: A(ART.podium), x: 410, y: 369, width: 180, height: 131, filter: 'url(#pp)' }, T.world);
        el('text', { x: 498, y: 478, 'text-anchor': 'middle', 'font-size': 50, fill: C.bean, 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: '1' }, T.world);
      },
      medal: () => { // 메달이 날아와 거북이 목에
        const m = el('g', { transform: 'translate(730 420)' }, T.world); sprite(T, m, 'medal', 100, 130, { dy: 56 });
        const ex = turtle.x + 73 * turtle.scale / 1.25, ey = turtle.y - 28 * turtle.scale / 1.25;
        AudioFX.jingle();
        return tween(900, t => m.setAttribute('transform', `translate(${730 + (ex - 730) * t} ${420 + (ey - 420) * t - Math.sin(t * Math.PI) * 120}) scale(${1 - .65 * t})`), easeInOut)
          .then(() => { m.remove(); AudioFX.ding(); T.confetti(); });
      },
      party: () => { // 터키 행진곡: 음마다 맡은 친구가 자기 악기로 (누르기 없이)
        const cast = { ...aud, rabbit, turtle };
        const colorOf = k => [C.bean, C.gold, C.persimmon, C.lav][(Object.keys(BAND).indexOf(k)) % 4];
        const MARCH = T.parseSong('B4:1 A4:1 G#4:1 A4:1 C5:4 D5:1 C5:1 B4:1 C5:1 E5:4 F5:1 E5:1 D#5:1 E5:1 B5:1 A5:1 G#5:1 A5:1 B5:1 A5:1 G#5:1 A5:1 C6:4');
        const WHO = ['pig', 'pig', 'pig', 'pig', 'dog', 'sheep', 'sheep', 'sheep', 'sheep', 'cat', 'rooster', 'rooster', 'rooster', 'rooster', 'duck', 'duck', 'duck', 'duck', 'rabbit', 'rabbit', 'rabbit', 'rabbit', 'owl'];
        return T.playMelody(MARCH, { beat: .17, voice: (n, d, i) => INSTR[BAND[WHO[i]][1]](T, T.hz(n), 0), onNote: i => {
          const k = WHO[i], a = cast[k]; if (!a || !a.pos.isConnected) return;
          a.hop(k === 'rabbit' ? 36 : 24, 320);
          noteShape(T, a.x + 30, a.y - (k === 'rabbit' ? 150 : 120) * a.scale, colorOf(k));
        } });
      },
      cut(k) {
        const spec = { wake: ['cut_wake', 'hop', 2200], dash: ['cut_dash', 'whoosh', 2800], photo: ['cut_photo', camClick, 2600] }[k];
        if (!spec) return;
        return cutArt(T, ...spec, k === 'dash' ? () => setTimeout(() => AudioFX.whoosh(), 1800) : undefined);
      },
      vo: k => { vo(k); },
      fx(n) {
        if (n === 'footstep') return footstep(T);
        if (KINDS.includes(n) || n === 'rooster') return AudioFX.animal(n) || (CRY[n] && CRY[n](T));
        if (n === 'win') { if (!instant()) setTimeout(() => bgm(), 2600); return AudioFX.fanfare ? AudioFX.fanfare() : AudioFX.sting('win'); } // 1등 팡파르 뒤 본 곡으로
        if (n === 'chomp' && R.set === 'dream') return elfx('el_carrot_crunch', .9, () => AudioFX.chomp()); // 꿈속 당근 아삭
        if (n === 'whoosh' && R.set === 'start' && !instant()) setTimeout(() => elfx('el_run_patter', .6), 150); // 출발: 다다다
        AudioFX[n] && AudioFX[n]();
      },
      pop(spec) { const [x, y, ...w] = String(spec).split(','); T.pop(+x, +y, w.join(','), /영차|쭈욱/.test(w.join(',')) ? C.pine : C.bean); },
      speedlines: () => { speedLines(T, 14, 450); puff(T, rabbit.x - 30, rabbit.y - 10); },
      confetti: () => T.confetti(),
    };
    const st0 = () => (rp.root.getAttribute('transform') === 'rotate(12)' ? 'run' : 'stand');
    /* 읽어 주기 세로 시점 (2026-12-08): 대본의 cam(가로용 좌표)은 세로에서 쓰지 않고, 줄마다 읽기 직전에 지금 볼 것(rFoc, 없으면 무대 위 토끼·거북이)으로 옆으로 옮긴다.
       동사(걷기·북·메달·당근 등)가 rFoc 를 바꾼다. 낭독은 카메라를 기다리지 않는다(화면이 꺼져 있으면 see 가 바로 옮긴다) */
    let rFoc = null;
    const rCast = () => [rabbit, turtle].filter(a => a.pos.isConnected && a.x > -60 && a.x < 1060);
    const rAim = (dur = 900) => { if (!P()) return null; const c = rCast(), must = rFoc || c; return see(must.length ? must : [500], rFoc ? c : null, instant() ? 0 : dur); };
    {
      const after = (name, fn) => { const o = READ_ACTS[name]; READ_ACTS[name] = (...a) => { const r = o(...a); try { if (P()) fn(...a); } catch (e) { /* 무시 */ } return r; }; };
      const cam0 = READ_ACTS.cam; READ_ACTS.cam = a => { if (!P()) return cam0(a); rFoc = null; return rAim(); };
      after('set', () => { rFoc = null; });
      after('rabbit', (a, b) => {
        if (a === 'walk') { const [x, , ms] = nums(b); if (x > -60 && x < 1060) { rFoc = [[x - 80, x + 80]]; see(rFoc, rCast().filter(q => q !== rabbit), instant() ? 0 : ms, { skip: [rabbit] }); } else rFoc = null; }
        else if (a === 'at' || a === 'pose') rFoc = null;
      });
      after('turtle', (a, b) => {
        if (a === 'walk') { const [x0, y, ms] = nums(b), x = rTipX(x0, y); rFoc = [turtle]; see([[x - 120, x + 130]], rCast().filter(q => q !== turtle), instant() ? 0 : ms, { skip: [turtle] }); }
        else if (['steps', 'rock', 'swimacross', 'climb', 'tiptoe'].includes(a)) rFoc = [turtle];
        else if (a === 'at') rFoc = null;
      });
      after('aud', k => { if (k !== 'all' && aud[k] && aud[k].pos.isConnected) rFoc = [...rCast(), aud[k]]; });
      after('owl', a => { rFoc = a === 'post' ? [[0, 200]] : [aud.owl, ...rCast()]; });
      after('doors', () => { rFoc = null; });
      after('drum', () => { if (raccA && raccA.pos.isConnected) rFoc = [raccA]; });
      after('medal', () => { rFoc = null; }); // 메달은 거북이에게 날아가니 토끼·거북이(시상대 둘레) 그대로
      after('dream', a => { if (a === 'carrot') rFoc = [rabbit, [708, 872]]; });
      after('cloud', () => { rFoc = [[180, 300], ...rCast()]; });
      after('tape', () => { rFoc = [[510, 830]]; });
    }
    if (T.reading()) { const say0 = T.say; T.say = function (t, o) {
      if (P() && R.set === 'start' && raccA && raccA.pos.isConnected && /너구리|raccoon/i.test(String(t))) rFoc = [raccA]; // 출발선: '너구리 심판이 북을 가져왔어요' 줄에는 심판 쪽으로(대본에 동사가 없는 줄)
      rAim(); return say0.call(this, t, o);
    }; } // 줄마다 읽기 직전에 시점
    /* 시상대가 있으면 거북이는 시상대 위 (놀이판 자리) */
    { const at0 = READ_ACTS.turtle; READ_ACTS.turtle = (a, b) => (a === 'at' && R.podium ? put(turtle, 490, 402, 1.25) : at0(a, b)); }
    /* 꿈속 토끼는 시상대 1등 자리 (놀이판 자리) */
    { const at0 = READ_ACTS.rabbit; READ_ACTS.rabbit = (a, b) => (a === 'at' && R.set === 'dream' ? put(rabbit, 502, 314, .9) : at0(a, b)); }
    if (T.reading()) intro.go(300); // 시작 음악 (읽어 주기)
    if (READ_ACTS && typeof READ_ACTS === 'object') READ_ACTS.classical = n => { try { if (!T.readInstant()) classical(n); } catch (e) { /* 무시 */ } return null; }; // 클래식 읽기 동사 classical:<곡>
    if (READ_ACTS && typeof READ_ACTS === 'object') READ_ACTS.finale = () => { try { if (!T.readInstant()) finaleMusic(); } catch (e) { /* 무시 */ } return null; }; // 읽어 주기 맨 끝 축하 음악(대본 마지막 줄 before: finale)
    if (T.reading()) { const rr = await T.readPlay(READ_ACTS); await finaleWait(); stopAmb(); bgmOff(3); return rr; }

    /* ===== 1막 — 경주를 열자 ===== */
    /* --- 1. 숲속 마을 아침 --- */
    villageBG(T);
    const gy1 = ART.bg_village ? 500 : 470; // 그림 마을: 앞쪽 풀밭 길
    turtleReset(); rabbitReset();
    put(turtle, 200, gy1, 1.25);
    put(rabbit, 1150, gy1, 1);
    see([turtle, [turtle.x + 10, 330 + 125]], null, 0); // 세로: 거북이가 걸어갈 길(200→330)까지
    await T.curtain(true);
    amb('birds_chirp_1');
    intro.go(); // 시작 음악 (놀이)
    walk(2600);
    turtle.move(330, gy1, 2600, 'linear');
    await say('숲속 마을에 아침이 왔어요.');
    await say('해님이 방긋 떠오르고, 새들이 짹짹 노래했어요.');
    await say('거북이가 엉금엉금 산책해요.');
    turtle.hop(16, 400);
    await tween(300, t => tp.neck(1 + t * .6)); // 인사는 거북이 목소리로 (겹치던 합성음 뺌)
    await say('"안녕! 나는 거북이야."');
    tp.neck(1);
    faceL(rabbit);
    see([[700 - 80, 700 + 80], turtle], null, 1140); // 세로: 토끼가 깡충깡충 들어올 자리(700)와 거북이
    for (let i = 0; i < 3; i++) { AudioFX.hop(); rabbit.hop(60, 380); await rabbit.move(rabbit.x - 150, gy1, 380); }
    await say('깡충깡충 토끼도 왔어요.');
    AudioFX.hop(); rabbit.hop(50, 400);
    await say('"안녕! 나는 깡충 토끼야!"');
    await say('토끼는 거북이의 짧은 다리를 보고 킥킥 웃었어요.');
    rabbit.hop(30, 300);
    await say('토끼가 말했어요. "느림보야, 나랑 달리기 할래?"');
    turtle.hop(12, 300);
    await say('거북이가 방긋 웃었어요. "좋아!"');
    await say('"나는 느리지만, 끝까지 갈 거야."');
    await say('"숲속 친구들한테 응원해 달라고 하자!"');

    /* --- 2. 초대장 돌리기 --- */
    let houses;
    const owl = aud.owl;
    await scene('초대장 돌리기', () => {
      if (artBG(T, 'bg_alley')) {
        // 그림 속 동그란 문 네 개: 문 뒤 어두운 구멍 + 문 조각(같은 그림을 오려 겹침) = 톡 대상
        houses = [[193, 316], [392, 316], [601, 316], [807, 316]].map(([x, y]) => {
          holeArt(T, x, y);
          const door = artPiece(T, 'bg_alley', ['ellipse', { cx: x, cy: y, rx: 27, ry: 31 }], T.bg);
          // 문 조각은 배경 그림 전체를 오려 낸 것이라 누르는 자리가 문 크기뿐이다 → 문 둘레에 투명 타원을 더 깔아 짧은 변 80px 이상 (2026-10-22)
          const hit = T.el('ellipse', { cx: x, cy: y, rx: 50, ry: 56, fill: '#000', 'fill-opacity': 0 }, T.bg);
          return { g: door, door, hit, x, hinge: x - 27, ay: 400, ky: 280 };
        });
      } else {
        sky(T);
        T.paper(T.bg, [['rect', { x: -200, y: 470, width: 1400, height: 300, fill: C.dirt }], ['rect', { x: -200, y: 520, width: 1400, height: 300, fill: C.grass }]]);
        houses = [[130, C.bean, C.cream], [375, C.pine, '#efe0bd'], [625, C.lav, C.snow], [870, C.persimmon, '#efe0bd']].map(([x, r, w]) => house(T, T.bg, x, 470, r, w));
      }
      owl.reset(); owl.stand(); show(owl.parts.bag, 1);
      put(owl, -80, ART.bg_alley ? 283 : 340, .85);
      see([[0, 300]], null, 0); // 세로: 부엉이가 날아 들어오는 왼쪽
    });
    await Promise.all([say('부엉이 우체부가 초대장을 가져왔어요.'), owl.move(70, ART.bg_alley ? 283 : 340, 1400)]); // 대사와 함께 날아 들어온다
    const guests = ['duck', 'cow', 'pig', 'dog'];
    const CRY_MS = { duck: 1150, cow: 2000, pig: 850, dog: 1350 }; // 녹음 길이 (소리를 다 듣고 나서 묻는다)
    const cryAt = (h, a) => { a.cry(); T.anim(h.g, [{ translate: '0 0' }, { translate: '-4px 0' }, { translate: '4px 0' }, { translate: '0 0' }], 400); };
    for (let i = 0; i < 4; i++) {
      const h = houses[i], k = guests[i], a = aud[k];
      if (P()) see([[h.x - 190, h.x + 62]], null, 900); // 세로: 부엉이(문 왼쪽)·문·나올 동물 자리를 확대 없이 한 화면에
      else camTo(h.x - 40, 300, 1.3, 900);
      if (P() && h.hit) { const r = Math.max(50, 46 / UPX()); h.hit.setAttribute('rx', r.toFixed(1)); h.hit.setAttribute('ry', Math.max(56, r).toFixed(1)); } // 세로(확대 없음): 문 누르는 자리를 화면에서 짧은 변 90px 넘게
      await owl.move(h.x - 120, h.ay ? 283 : 340, 900);
      await T.ask(i === 0 ? '문을 톡 두드려 봐요. 누가 나올까?' : '이번 집도 문을 톡!', () => T.tap(h.hit || h.door, { prompt: '문을 톡 두드려 봐요!' }));
      if (!AudioFX.sfx('knock')) { T.tone([200, 130], .08, { type: 'square', vol: .25 }); T.tone([200, 130], .08, { type: 'square', vol: .25, when: .2 }); }
      else setTimeout(() => AudioFX.sfx('knock'), 220);
      T.pop(h.x, h.ky || 380, '똑똑!', C.bark);
      await sleep(900);
      /* 먼저 문 뒤에서 울음소리만 들려주고 → 둘 중에서 골라요 (틀리면 소리를 다시 들려준다) */
      cryAt(h, a);
      await sleep(CRY_MS[k] + 250);
      const decoy = rnd(['duck', 'cow', 'pig', 'rooster', 'sheep', 'dog', 'cat'].filter(x => x !== k));
      const okLeft = Math.random() < .5;
      const bOk = voiceBadge(T, k, okLeft ? 0 : 1), bNo = voiceBadge(T, decoy, okLeft ? 1 : 0);
      const replay = e => { e.stopPropagation(); cryAt(h, a); }; // 문을 다시 누르면 소리를 또 들려준다
      (h.hit || h.door).addEventListener('pointerdown', replay);
      await T.ask('누구 목소리일까요? 둘 중에서 골라 봐요!', () => T.choose([
        { el: bOk, ok: true },
        { el: bNo, ok: false, onWrong: async () => { await T.anim(bNo, [{ translate: '0 0' }, { translate: '-8px 0' }, { translate: '8px 0' }, { translate: '0 0' }], 360); cryAt(h, a); await sleep(CRY_MS[k] + 200); } },
      ], { prompt: '누구 목소리일까요? 둘 중에서 골라 봐요!', where: '잘 들었지요? 누구 목소리일까요?', who: `${T.josa(a.name, '이에요/예요')}! 반짝이는 친구를 눌러 봐요!` }));
      (h.hit || h.door).removeEventListener('pointerdown', replay); if (h.hit) h.hit.remove();
      bNo.remove();
      await T.anim(bOk, [{ opacity: 1 }, { opacity: 0 }], 300);
      bOk.remove();
      AudioFX.pop();
      const hg = h.hinge ?? h.x - 42;
      await tween(400, t => h.door.setAttribute('transform', `translate(${hg} 0) scale(${1 - .8 * t} 1) translate(${-hg} 0)`));
      a.reset(); put(a, h.x, h.ay || 474, h.ay ? .95 : 1);
      a.cheer();
      await say(`${T.josa(a.name, '이었어요/였어요')}!`);
      const env = ART.envelope ? el('g', {}, T.fx) : paper(T.fx, [['rect', { x: -22, y: -15, width: 44, height: 30, rx: 3, fill: C.cream, stroke: C.bark, 'stroke-width': 2 }], ['path', { d: 'M-22 -15 L0 3 L22 -15', stroke: C.bean, 'stroke-width': 3, fill: 'none' }]]);
      if (ART.envelope) el('image', { href: A(ART.envelope), x: -26, y: -15, width: 52, height: 30, filter: 'url(#pp)' }, env); // 그림 봉투
      await T.anim(env, [{ transform: `translate(${owl.x}px,${owl.y - 60}px)` }, { transform: `translate(${a.x + 30}px,${a.y - 60}px) rotate(360deg)` }], 700);
      AudioFX.ding(); env.remove();
    }
    if (P()) see([[300 - 60, 700 + 60]], null, 900); else await camWide(900); // 세로: 닭·양·고양이가 설 자리(300~700)
    /* 닭·양·고양이도 앞마당으로 깡충 들어와 봉투를 받는다 (대사와 함께, 2026-11-02) */
    const late = [['rooster', 300, 540, -140], ['sheep', 500, 548, -140], ['cat', 700, 540, 1140]];
    late.forEach(([k, x, y, x0]) => { const a = aud[k]; a.reset(); put(a, x0, y, .95); a.hop(20, 400); a.move(x, y, 900); });
    owl.move(500, ART.bg_alley ? 250 : 320, 800);
    await Promise.all([say('닭이랑 양이랑 고양이도 초대장을 받았어요!'), (async () => {
      await sleep(950);
      for (const [k] of late) {
        const a = aud[k], env = el('g', {}, T.fx);
        if (ART.envelope) el('image', { href: A(ART.envelope), x: -26, y: -15, width: 52, height: 30, filter: 'url(#pp)' }, env);
        else paper(env, [['rect', { x: -22, y: -15, width: 44, height: 30, rx: 3, fill: C.cream, stroke: C.bark, 'stroke-width': 2 }]]);
        await T.anim(env, [{ transform: `translate(${owl.x}px,${owl.y - 60}px)` }, { transform: `translate(${a.x + 30}px,${a.y - 60}px) rotate(360deg)` }], 600);
        AudioFX.ding(); env.remove(); a.stand(); a.hop(14, 320);
      }
    })()]);

    /* --- 3. 관객석 모이기 --- */
    const SEATS = (ART.bg_stands // 그림 관객석: 뒷줄은 긴 의자 위, 앞줄은 앞마당
      ? [['rooster', 185, 330, .95], ['sheep', 315, 330, .95], ['cat', 700, 330, .95], ['owl', 830, 330, .95],
        ['duck', 170, 505, 1.2], ['cow', 390, 505, 1.2], ['pig', 610, 505, 1.2], ['dog', 830, 505, 1.2]]
      : [['rooster', 200, 330, 1.05], ['sheep', 400, 330, 1.05], ['cat', 600, 330, 1.05], ['owl', 800, 330, 1.05],
        ['duck', 170, 480, 1.3], ['cow', 390, 480, 1.3], ['pig', 610, 480, 1.3], ['dog', 830, 480, 1.3]]);
    await scene('응원석', () => {
      standsBG(T);
      seat(SEATS.map(([k, x, y, s], i) => [k, i % 2 ? 1150 : -150, y, s]));
      see([[315 - 60, 700 + 60]], null, 0); // 세로: 가운데 자리부터 (전체 축소 없이)
    });
    await Promise.all(SEATS.map(async ([k, x, y], i) => { await sleep(i * 180); aud[k].hop(20, 400); await aud[k].move(x, y, 1100); }));
    await say('동물 친구들이 응원하러 모였어요!');
    await say('친구들이 벌떡 일어나 응원해요!');
    /* 세로: 화면에 다 안 들어오니 왼쪽 자리부터 오른쪽으로 차례로 일어나고 시점이 따라간다(가로는 예전 차례 그대로) */
    const cheerOrder = P() ? [...KINDS].sort((a, b) => aud[a].x - aud[b].x) : KINDS;
    for (const k of cheerOrder) { see([aud[k]], null, 800); aud[k].done(); await sleep(900); } // 여덟 친구가 차례로 벌떡 (저절로) — 울음소리가 겹치지 않게 하나씩 천천히 (260→900ms, 2026-10-19)
    await sleep(700);
    see([[315 - 60, 700 + 60]], null, 1100); // 세로: 다시 가운데로
    await say('와, 신나는 응원 소리!');
    await say('모두 응원석에 옹기종기 앉아 두근두근 경주를 기다렸지요.');
    KINDS.forEach(k => { aud[k].undone(); aud[k].sit(); });

    /* --- 4. 준비 운동 --- */
    await scene('준비 운동', () => {
      startBG(T);
      seat(ART.bg_start ? [['pig', 50, 405, .55], ['sheep', 118, 390, .55], ['cat', 905, 395, .55]] // 그림: 양옆 덤불 앞
        : [['pig', 260, 318, .55], ['sheep', 420, 318, .55], ['cat', 740, 318, .55]]);
      rabbitReset(); turtleReset();
      put(rabbit, 370, ART.bg_start ? 490 : 478, 1); put(turtle, 560, ART.bg_start ? 492 : 480, 1.3);
      see([rabbit, turtle], null, 0);
    });
    await say('달리기 전에 준비 운동을 해요.');
    const stretchR = async () => { AudioFX.sfx('slide_up', .45); rabbit.hop(20, 400); await tween(300, t => rp.ears(1 + .35 * t)); T.pop(rabbit.x, 250, '쭉!', C.persimmon); await sleep(500); await tween(300, t => rp.ears(1.35 - .35 * t)); };
    const stretchT = async () => { T.tone([180, 700], .5, { type: 'triangle', vol: .2 }); await tween(500, t => tp.neck(1 + 2.4 * easeOut(t))); T.pop(turtle.x + 200, 340, '쭈욱~', C.pine); await sleep(700); };
    await say('토끼가 귀를 쭉~');
    await stretchR();
    see([turtle, [turtle.x, turtle.x + 250]], [rabbit], 900); // 세로: 늘어날 목과 '쭈욱~' 글자 쪽
    await say('거북이는 목을 쭉~');
    await stretchT(); // 목은 늘인 채로 다음 대사까지 (대사가 끝나고 돌아온다)
    aud.pig.cheer('하하!'); vo('laugh_pig'); await say('와, 거북이 목이 쭈욱~ 길어졌어요!');
    AudioFX.pop(); await tween(300, t => tp.neck(3.4 - 2.4 * t));

    /* --- 5. 요이~ 땅! --- */
    let drum, drumAt = [730, 300];
    await scene('요이~ 땅!', () => {
      startBG(T);
      seat(ART.bg_start ? [['duck', 45, 408, .55], ['cow', 120, 392, .55], ['dog', 905, 395, .55], ['rooster', 970, 415, .55]]
        : [['duck', 220, 318, .55], ['cow', 380, 318, .55], ['dog', 620, 318, .55], ['rooster', 780, 318, .55]]);
      rabbitReset(); turtleReset();
      put(rabbit, 230, ART.bg_start ? 488 : 470, .95); put(turtle, 440, ART.bg_start ? 490 : 472, 1.2);
      let dr = null;
      const racc = raccA = actor(T.world, ART.raccoon ? 745 : 900, ART.raccoon ? 492 : 474, g => { dr = drawRaccoon(T, g); }, { scale: ART.raccoon ? 1 : .95 });
      see([rabbit, turtle], null, 0);
      if (dr) { // 그림 속 북만 오려 겹친 조각이 톡 대상 (반짝임이 북에 생긴다)
        const [cx, cy, r] = [racc.x + dr[0], racc.y + dr[1], dr[2]], id = 'drumClip';
        drum = el('g', {}, T.world); drumAt = [cx, cy - r - 20];
        el('circle', { cx, cy, r }, el('clipPath', { id }, el('defs', {}, drum)));
        sprite(T, el('g', { transform: `translate(${racc.x} ${racc.y})` }, el('g', { 'clip-path': `url(#${id})` }, drum)), 'raccoon', 230, 170);
      } else drum = paper(T.world, [['rect', { x: 668, y: 470, width: 10, height: 10, fill: C.bark }], ['rect', { x: 782, y: 470, width: 10, height: 10, fill: C.bark }],
        ['rect', { x: 660, y: 360, width: 140, height: 112, rx: 12, fill: C.bean }], ['path', { d: 'M660 400 L683 440 L706 400 L729 440 L752 400 L775 440 L800 400', stroke: C.gold, 'stroke-width': 5, fill: 'none' }],
        ['ellipse', { cx: 730, cy: 360, rx: 70, ry: 18, fill: C.cream, stroke: C.bark, 'stroke-width': 3 }]]);
    });
    see([raccA], [turtle], 1100); // 세로: 북을 든 너구리 심판 쪽으로
    await say('너구리 심판이 커다란 북을 가져왔어요.');
    await say('친구들은 모두 숨을 죽이고 두근두근 북을 바라보았어요.');
    await T.ask('준비~ 북을 톡 치면 출발해요!', () => T.tap(drum, { prompt: '큰 북을 톡 쳐 봐요!' }));
    bgmDip(1.6, .25); elfx('el_start_drum', 1, () => AudioFX.boom()); T.shake(); T.pop(...drumAt, '땅!', C.bean); // 큰 북 둥! (배경 음악 잠깐 낮춤)
    ['duck', 'cow', 'dog', 'rooster'].forEach((k, i) => setTimeout(() => aud[k].cheer('', true), i * 150)); // 응원 글자는 없이 소리·몸짓만 ('땅!'을 가리지 않게)
    rp.pose('run'); AudioFX.whoosh(); setTimeout(() => elfx('el_run_patter', .7), 150); speedLines(T, 14, 450); puff(T, rabbit.x - 30, 460);
    if (P()) see([[470 - 120, 470 + 130]], [[620, 1000]], 700); else camTo(360, 330, 1.12, 250); // 세로: 쌩 달려 나가는 오른쪽 길과 엉금 한 발 거북이
    walk(700);
    await Promise.all([rabbit.move(1250, rabbit.y, 450, 'ease-in'), turtle.move(470, turtle.y, 700)]);
    if (!P()) await camWide(400);
    await say('토끼는 쌩~ 거북이는 엉금 한 발!');
    ['duck', 'cow', 'dog', 'rooster'].forEach(k => aud[k].sit());

    // 경주 지도 (내려다보기)
    const PATH = ART.bg_map // 그림 지도 속 점선 길 (출발 깃발 → 돌멩이 → 개울 → 언덕 → 큰 나무 → 결승 깃발)
      ? [[40, 233], [75, 234], [122, 259], [169, 257], [216, 229], [264, 215], [311, 235], [358, 262], [400, 258], [440, 254], [500, 246], [547, 216], [594, 184], [642, 188], [689, 198], [736, 234], [784, 260], [831, 267], [878, 258], [925, 244], [955, 246]]
      : [[110, 450], [250, 400], [390, 430], [520, 330], [640, 280], [760, 330], [870, 230], [910, 150]];
    const segL = PATH.slice(1).map((p, i) => Math.hypot(p[0] - PATH[i][0], p[1] - PATH[i][1]));
    const total = segL.reduce((a, b) => a + b, 0);
    const at = f => { let d = f * total; for (let i = 0; i < segL.length; i++) { if (d <= segL[i]) { const u = d / segL[i]; return [PATH[i][0] + (PATH[i + 1][0] - PATH[i][0]) * u, PATH[i][1] + (PATH[i + 1][1] - PATH[i][1]) * u]; } d -= segL[i]; } return PATH[PATH.length - 1]; };
    let tokR, tokT;
    const TOK = !ART.icon_rabbit ? { s: 2.2, r: -22, t: 18 } : { s: 1.8, r: -36, t: 34 }; // 토끼는 길 위, 거북이는 길 아래 (2026-12-08: 세로도 물러서지 않으니 같은 크기)
    await scene('경주 지도', () => {
      if (!artBG(T, 'bg_map')) {
      sky(T, '#e9d3a8');
      paper(T.bg, [['rect', { x: 60, y: 60, width: 880, height: 440, rx: 20, fill: C.cream, stroke: C.gold, 'stroke-width': 6 }]]);
      T.el('path', { d: 'M' + PATH.map(p => p.join(' ')).join(' L'), stroke: C.dirt, 'stroke-width': 30, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, T.bg);
      T.el('path', { d: 'M' + PATH.map(p => p.join(' ')).join(' L'), stroke: C.cream, 'stroke-width': 3, 'stroke-dasharray': '10 10', fill: 'none' }, T.bg);
      paper(T.bg, [['path', { d: 'M230 385 Q250 355 275 375 Q285 395 230 395 Z', fill: '#9a948a' }]]); // 돌멩이
      paper(T.bg, [['path', { d: 'M300 470 Q380 410 360 380 Q440 420 470 350 L500 360 Q470 440 400 470 Z', fill: '#8BA4C9' }]]); // 개울
      paper(T.bg, [['ellipse', { cx: 640, cy: 300, rx: 110, ry: 60, fill: C.leaf }]]); tree(T, T.bg, 660, 270, .45); // 언덕과 나무
      paper(T.bg, [['rect', { x: 906, y: 90, width: 6, height: 70, fill: C.bark }], ['rect', { x: 912, y: 90, width: 40, height: 26, fill: C.bean }]]);
      paper(T.bg, [['rect', { x: 100, y: 410, width: 6, height: 50, fill: C.bark }], ['rect', { x: 106, y: 410, width: 30, height: 20, fill: C.leaf }]]);
      }
      tokR = el('g', {}, T.world); iconRabbit(T, tokR); tokT = el('g', {}, T.world); iconTurtle(T, tokT);
      const [rx, ry] = at(.08), [tx, ty] = at(.02);
      tokR.style.transform = `translate(${rx}px,${ry + TOK.r}px) scale(${TOK.s})`; tokT.style.transform = `translate(${tx}px,${ty + TOK.t}px) scale(${TOK.s})`;
      setRace(.08, .02, 0); bar.show(true);
      see([[20, 200]], null, 0); // 세로: 지도 전체를 줄여 담지 않고 출발 깃발(왼쪽)부터. 대사에 맞춰 결승 깃발까지 훑어 본다
    });
    const moveTok = (tok, f, dy, ms) => { const [x, y] = at(f); tok.style.transition = `transform ${ms}ms ease-in-out`; tok.style.transform = `translate(${x}px,${y + dy}px) scale(${TOK.s})`; };
    let tourOn = true;
    if (P()) (async () => { await sleep(1300); if (tourOn) see([[680, 1000]], null, 2600); })(); // 세로: 돌멩이·개울·언덕을 지나 결승 깃발까지 천천히
    await say('여기는 경주 지도예요. 돌멩이, 개울, 언덕을 지나 깃발까지!');
    tourOn = false;
    see([[20, 360]], null, 1300); // 세로: 다시 출발 쪽 말 둘에게
    moveTok(tokR, .3, TOK.r, 1200); setRace(.3, null, 1200); AudioFX.whoosh();
    await sleep(1300);
    moveTok(tokT, .04, TOK.t, 1200); setRace(null, .04, 1200);
    await say('아래 막대를 보면 누가 앞서는지 알 수 있어요.');

    /* ===== 2막 — 쌩쌩 토끼, 엉금엉금 거북이 ===== */
    /* --- 6. 토끼 시점: 쌩쌩 --- */
    let far, near, bob;
    await scene('쌩쌩 토끼', () => {
      far = el('g', {}, T.bg); far.style.transition = 'transform .7s cubic-bezier(.2,.8,.3,1)';
      near = el('g', {}, T.world); near.style.transition = 'transform .7s cubic-bezier(.2,.8,.3,1)';
      if (ART.bg_hill) { // 가로줄 없는 풀밭 언덕 그림을 1.35배로 키워 두고 그 안에서 옆으로 미끄러진다 (예전 숲길 그림은 가로 띠 네 장으로 나뉘어 보였다)
        const pan = el('g', { transform: 'translate(-60 -100) scale(1.35)' }, far);
        artBG(T, 'bg_hill', pan);
        // 언덕 위 나무 그늘: 세 번째 톡(near -2700)에 오른쪽 위로 가지가 미끄러져 들어온다 (나무 그늘 장면과 같은 가지 층, 2026-11-02)
        layer(T, 'branch_top', 3600, -22, 230, { top: true, flip: true, parent: near });
        layer(T, 'branch_top', 3060, -22, 170, { top: true, parent: near });
      } else {
      sky(T, '#F6E3B0');
      for (let i = 0; i < 6; i++) paper(far, [['path', { d: `M${i * 700 - 200} 380 Q${i * 700 + 100} 200 ${i * 700 + 400} 380 Z`, fill: i % 2 ? '#b9a25a' : '#a9b56a' }]]);
      paper(T.bg, [['rect', { x: -300, y: 370, width: 1600, height: 400, fill: C.grass }], ['rect', { x: -300, y: 440, width: 1600, height: 60, fill: C.dirt }]]);
      for (let i = 0; i < 16; i++) paper(near, [['ellipse', { cx: i * 230 + 60, cy: 540, rx: 70, ry: 40, fill: i % 2 ? C.pine : C.leaf }]]);
      for (let i = 0; i < 12; i++) tree(T, near, i * 300 + 150, 420, .6, i % 2 ? C.leaf : C.pine);
      // 언덕 위 나무 그늘 (마지막에 보인다)
      paper(near, [['path', { d: 'M2800 450 Q3150 250 3500 450 Z', fill: C.leaf }]]); tree(T, near, 3150, 330, 1.4);
      }
      rabbitReset(); rp.pose('run');
      put(rabbit, ART.bg_hill ? 330 : 300, ART.bg_hill ? 505 : 468, 1.1);
      camSnap(T.portrait() ? 360 : 470, 300, 1.12);
    });
    bob = rp.bobEl.animate([{ translate: '0 0' }, { translate: '0 -14px' }], { duration: 200, iterations: Infinity, direction: 'alternate' });
    every(900, () => speedLines(T, 5, 420));
    classical('cancan'); // 쌩쌩 달리는 토끼: 오펜바흐 〈캉캉〉(오케스트라) 18초
    // 한 번 톡 하면 달리기가 세 번 저절로 이어진다 (2026-11-24 아스트라)
    await T.ask('화면을 톡 눌러요. 토끼가 쌩쌩 달려가요!', () => T.tap(wrap, { prompt: '화면을 톡 눌러요. 토끼가 쌩쌩 달려가요!' }));
    for (let i = 1; i <= 3; i++) {
      // 그림: 3번 눌러 -390 → 1.35배 그림 안에 머문다
      far.style.transform = `translateX(${(ART.bg_hill ? -130 : -280) * i}px)`; near.style.transform = `translateX(${-900 * i}px)`;
      AudioFX.countBeat && AudioFX.countBeat(i);
      AudioFX.whoosh(); elfx('el_run_patter', .55); speedLines(T, 16, 480); rabbit.hop(70, 500); T.pop(rabbit.x + 60, 300, '쌩!', C.persimmon);
      const cx = T.portrait() ? 370 : 490; // 세로 화면은 토끼 쪽으로
      camTo(cx, 300, 1.2, 180).then(() => camTo(cx - 20, 300, 1.12, 300));
      setRace(.3 + .1 * i, null, 700);
      await sleep(i < 3 ? 700 : 200);
    }
    await sleep(900);
    stopLoops(); bob.cancel(); rp.pose('stand');
    await rabbit.move(ART.bg_hill ? 470 : 430, ART.bg_hill ? 505 : 440, 500);
    await say('금세 언덕 위 나무 그늘까지 왔어요.');
    faceL(rabbit); rp.setEyes('open');
    await say('뒤를 돌아보니… 거북이는 안 보여요!');
    await say('"거북이는 아직 한참 멀었겠지? 히히."');
    faceR(rabbit); rp.mouth('yawn'); rp.setEyes('half'); // 하품은 토끼 목소리로 (겹치던 합성음 뺌)
    classical('off');
    await say('"하암~ 한숨 자고 가도 되겠다~"');

    /* --- 7. 토끼 재우기 --- */
    let blanket, sunG, cloud, dim;
    await scene('나무 그늘', () => {
      const shade = artBG(T, 'bg_shade');
      if (!shade) sky(T, '#F6D9A0');
      // 해님·구름은 임시 도형 (그림 배경에서는 왼쪽 위 하늘 조각에 작게)
      const skyG = shade ? el('g', { transform: 'translate(238 55) scale(.6) translate(-140 -120)' }, T.bg) : T.bg;
      if (ART.sun_small) { sunG = el('g', {}, skyG); el('image', { href: A(ART.sun_small), x: 65, y: 45, width: 150, height: 150, filter: 'url(#pp)' }, sunG); } // 그림 해님 (가운데 140,120)
      else {
        sunG = paper(skyG, [['circle', { cx: 140, cy: 120, r: 58, fill: '#F6C85A' }]]);
        for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; el('rect', { x: 140 + Math.cos(a) * 72 - 8, y: 120 + Math.sin(a) * 72 - 3, width: 16, height: 6, rx: 3, fill: '#F6C85A', transform: `rotate(${a * 57.3} ${140 + Math.cos(a) * 72} ${120 + Math.sin(a) * 72})` }, sunG); }
      }
      if (!shade) {
        paper(T.bg, [['rect', { x: -300, y: 430, width: 1600, height: 400, fill: C.grass }]]);
        paper(T.bg, [['rect', { x: 640, y: 40, width: 100, height: 440, fill: C.bark }], ['path', { d: 'M720 250 Q820 230 980 250 L980 266 Q820 250 730 272 Z', fill: C.bark }]]);
        paper(T.bg, [['circle', { cx: 700, cy: 20, r: 190, fill: C.pine }], ['circle', { cx: 480, cy: 60, r: 120, fill: C.leaf }], ['circle', { cx: 930, cy: 80, r: 140, fill: C.leaf }]]);
      }
      if (ART.cloud_small) { cloud = el('g', {}, skyG); el('image', { href: A(ART.cloud_small), x: 50, y: 81, width: 200, height: 97, filter: 'url(#pp)' }, cloud); } // 그림 구름 (해를 가리러 온다)
      else cloud = paper(skyG, [['circle', { cx: 100, cy: 130, r: 44, fill: '#E7E3F0' }], ['circle', { cx: 150, cy: 105, r: 56, fill: '#E7E3F0' }], ['circle', { cx: 205, cy: 132, r: 42, fill: '#E7E3F0' }], ['rect', { x: 90, y: 128, width: 130, height: 46, rx: 22, fill: '#E7E3F0' }]]);
      cloud.setAttribute('transform', 'translate(-420 0)');
      const o = aud.owl; o.reset(); put(o, ...(shade ? [640, 244, .8] : [870, 252, .95])); // 그림: 큰 나무 가지 끝
      // 응원 동물(돼지·양)은 뺐다: 잠재우는 장면에는 자장가 부엉이만 (2026-10-23 사용자 지시, 중간중간 응원 동물 없앰)
      rabbitReset(); rp.setEyes('half'); faceL(rabbit);
      put(rabbit, 520, 488, 1.5);
      blanket = el('g', { transform: 'translate(220 470)' }, T.world);
      if (ART.leaf_blanket) el('image', { href: A(ART.leaf_blanket), x: -110, y: -70, width: 220, height: 129, filter: 'url(#pp)' }, blanket); // 그림 나뭇잎 이불
      else paper(blanket, [['path', { d: 'M-100 0 Q-40 -70 100 -10 Q40 60 -100 0 Z', fill: C.leaf }], ['path', { d: 'M-100 0 Q0 -10 100 -10 M-40 -4 L-10 -30 M0 -6 L30 -30 M-40 -4 L-10 20 M0 -6 L34 18', stroke: C.pine, 'stroke-width': 4, fill: 'none' }]]);
      dim = el('rect', { x: -300, y: -300, width: 1600, height: 1200, fill: '#2E2440', opacity: 0, 'pointer-events': 'none' }, T.fx);
      see([[110, 330], rabbit], null, 0); // 세로: 나뭇잎 이불과 토끼가 함께
    });
    bar.show(true);
    await say('토끼를 푹 재워 줄까요?');
    await T.ask('먼저 나뭇잎 이불을 톡!', () => T.tap(blanket, { prompt: '나뭇잎 이불을 톡 눌러 봐요!' }));
    AudioFX.slide();
    await tween(900, t => blanket.setAttribute('transform', `translate(${220 + 305 * t} ${470 - 30 * t}) rotate(${-8 * t}) scale(${1 + .3 * t})`), easeInOut);
    rp.mouth('yawn'); T.tone([400, 200], .8, { type: 'sine', vol: .12 });
    await say('포근포근~ 이불을 덮어 줬어요.');
    rp.mouth('smile');
    /* 브람스 〈자장가〉(1868, 공개 곡) — 마림바·피아노 소리. 먼저 한 소절을 들려주고, 부엉이를 톡 누르면 다음 소절이 흘러간다 */
    const LULL1 = T.parseSong(LULL_SRC.a), LULL2 = T.parseSong(LULL_SRC.b);
    const lullVer = lullPick(); // 이번 판은 마림바나 피아노 (두 소절 같은 악기)
    const lullNote = i => { noteShape(T, aud.owl.x - 60 - (i % 6) * 30, aud.owl.y - 50, C.indigo); if (i % 3 === 0) aud.owl.wiggle(8, 500); };
    see([aud.owl, rabbit], [[aud.owl.x - 240, aud.owl.x]], 1100); // 세로: 자장가 부르는 부엉이(음표는 왼쪽으로 퍼진다)와 토끼
    await say('부엉이가 자장가를 불러 줘요. 잘 들어 봐요.');
    await T.playMelody(LULL1, { beat: LULL_BEAT, voice: lullVoice(T, 'a', lullVer), onNote: lullNote });
    await sleep(400);
    await say('이번에는 부엉이를 톡 눌러 봐요. 자장가가 이어져요!');
    await T.holdMelody(LULL2, { beat: LULL_BEAT, tapStart: true, target: aud.owl.pos, voice: lullVoice(T, 'b', lullVer), onNote: lullNote });
    T.pop(aud.owl.x, aud.owl.y - 130, '부엉 부엉~', C.indigo);
    rp.sleepy(true);
    // 자장가를 들으면 눈이 스르르 감긴다: 선 그림에는 감은 눈꺼풀이 없어(RABBIT_LIDS 끔) 눈 감은 잠 그림으로 바꾼다 (2026-11-02)
    rp.setEyes('closed');
    await say('부엉 부엉~ 토끼 눈이 스르르 감겨요.');
    see([[180, 300], rabbit], null, 1100); // 세로: 하늘 왼쪽의 해님과 토끼
    await T.ask('마지막으로 해님을 톡! 구름이 해를 가려 줘요.', () => T.tap(sunG, { prompt: '해님을 톡 눌러 봐요!' }));
    AudioFX.swish();
    await tween(1200, t => { cloud.setAttribute('transform', `translate(${-420 + 420 * t} 0)`); dim.setAttribute('opacity', .22 * t); }, easeInOut);
    rp.setEyes('closed');
    const zzz = () => every(1000, () => floatText(T, rabbit.x - 60, rabbit.y - 230, 'Z', C.indigo, 34 + Math.random() * 14));
    zzz(); let sk = 0; every(1800, () => snore(T, sk++ % 2));
    await say('토끼가 쿨쿨 잠이 들었어요.');
    sfx('sleepy_tuba', .6);

    /* --- 8. 토끼의 꿈 --- */
    let carrot, bite, biteAt = [830, 230];
    await scene('토끼의 꿈', () => {
      bar.show(false);
      const dream = artBG(T, 'bg_dream');
      if (dream) { // 그림 시상대는 숫자가 없다 → 2·1·3을 칸마다 찍는다 (임시 글자)
        const num = (x, y, t, size) => ['text', { x, y, 'text-anchor': 'middle', 'font-size': size, fill: C.gold, 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: t }];
        paper(T.bg, [num(502, 372, '1', 56)]);
        paper(T.bg, [num(429, 372, '2', 46)]);
        paper(T.bg, [num(575, 376, '3', 42)]);
      } else {
      sky(T, '#E6DDF2');
      for (let i = 0; i < 12; i++) el('circle', { cx: 80 + (i * 83) % 860, cy: 90 + (i * 57) % 300, r: 4, fill: C.gold }, T.bg);
      paper(T.bg, [['rect', { x: -300, y: 470, width: 1600, height: 300, fill: '#CFC6E6' }]]);
      paper(T.bg, [['rect', { x: 180, y: 400, width: 120, height: 70, fill: C.lav }], ['rect', { x: 300, y: 350, width: 200, height: 120, fill: C.gold }], ['rect', { x: 500, y: 420, width: 120, height: 50, fill: C.persimmon }],
        ['text', { x: 400, y: 430, 'text-anchor': 'middle', 'font-size': 60, fill: C.cream, 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: '1' }]]);
      }
      rabbitReset(); rp.setEyes('open');
      put(rabbit, dream ? 502 : 400, dream ? 314 : 352, dream ? .9 : .95);
      // 거대한 당근 트로피 (한 입 먹으면 마스크로 뜯긴 자리를 만든다)
      if (ART.carrot_trophy) { // 그림: 발끝(790,474) 기준, 마스크도 트로피 자리 좌표로
        carrot = el('g', { transform: 'translate(790 474)' }, T.world);
        const m = el('mask', { id: 'biteMask', maskUnits: 'userSpaceOnUse', x: -300, y: -600, width: 600, height: 700 }, el('defs', {}, carrot));
        el('rect', { x: -300, y: -600, width: 600, height: 700, fill: '#fff' }, m);
        bite = el('g', { opacity: 0 }, m);
        // 그림(281×494)은 상자 164 폭에 맞춰 높이 288 — 당근 몸통은 발끝 기준 x -35~41 · y -212~-113. 한 입은 토끼 쪽(왼쪽) 위 가장자리 (2026-11-02 다시 잼)
        [[-38, -186, 17], [-33, -164, 12], [-40, -205, 11]].forEach(([cx, cy, r]) => el('circle', { cx, cy, r, fill: '#000' }, bite));
        sprite(T, el('g', { mask: 'url(#biteMask)' }, carrot), 'carrot_trophy', 164, 404);
        biteAt = [600, 190];
        see([rabbit, [708, 872]], null, 0); // 세로: 1등 자리 토끼와 당근 트로피(790)를 한 화면에
        return;
      }
      const defs = el('defs', {}, T.world);
      const m = el('mask', { id: 'biteMask', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: 1000, height: 560 }, defs);
      el('rect', { x: 0, y: 0, width: 1000, height: 560, fill: '#fff' }, m);
      bite = el('g', { opacity: 0 }, m);
      [[836, 220, 26], [826, 250, 20], [840, 190, 18]].forEach(([cx, cy, r]) => el('circle', { cx, cy, r, fill: '#000' }, bite));
      carrot = el('g', {}, T.world);
      const cm = el('g', { mask: 'url(#biteMask)' }, carrot);
      paper(cm, [['path', { d: 'M770 160 Q750 100 740 70 M790 160 Q790 90 800 60 M810 160 Q830 100 850 80', stroke: C.leaf, 'stroke-width': 16, fill: 'none', 'stroke-linecap': 'round' }],
        ['path', { d: 'M730 160 Q790 140 850 160 L800 420 Q790 440 780 420 Z', fill: C.persimmon }],
        ['path', { d: 'M750 220 L790 214 M760 280 L800 276 M770 340 L796 338', stroke: '#c45a2b', 'stroke-width': 5 }]]);
      paper(carrot, [['path', { d: 'M720 410 Q790 480 860 410 Z', fill: C.gold }], ['rect', { x: 770, y: 440, width: 40, height: 20, fill: C.gold }], ['rect', { x: 740, y: 458, width: 100, height: 16, rx: 5, fill: '#b98f4a' }]]);
      // 몽글몽글 구름 테두리
      for (let x = 0; x <= 1000; x += 90) { el('circle', { cx: x, cy: 0, r: 60, fill: C.snow }, T.fx); el('circle', { cx: x, cy: 560, r: 60, fill: C.snow }, T.fx); }
      for (let y = 60; y < 560; y += 90) { el('circle', { cx: 0, cy: y, r: 60, fill: C.snow }, T.fx); el('circle', { cx: 1000, cy: y, r: 60, fill: C.snow }, T.fx); }
    });
    AudioFX.bell();
    await say('토끼가 꿈을 꿔요. 꿈속에서 1등을 했어요!');
    await T.ask('상으로 커다란 당근을 받았어요. 당근을 톡!', () => T.tap(carrot, { prompt: '커다란 당근을 톡 눌러 봐요!' }));
    if (ART.carrot_trophy) { // 트로피를 토끼 코앞으로 내밀어 준다 → 토끼 쪽 가장자리를 아삭 (2026-11-02)
      AudioFX.slide && AudioFX.slide();
      await tween(500, t => carrot.setAttribute('transform', `translate(${790 - 140 * t} ${474 - 50 * t})`), easeOut);
    }
    elfx('el_carrot_crunch', .9, () => AudioFX.chomp()); show(bite, 1); T.pop(...biteAt, '아삭!', C.persimmon); rabbit.hop(40, 400);
    await say('"아삭! 음~ 맛있다!"');
    /* 꿈에서 깨어 진짜 모습으로: 나무 그늘 그림 위에 나뭇잎 이불 덮고 자는 토끼를 겹쳐 서서히 보인다 (대사 전에, 2026-11-02) */
    if (ART.bg_shade && ART.rabbit_sleep) {
      const real = el('g', { opacity: 0, 'pointer-events': 'none' }, T.fx);
      artBG(T, 'bg_shade', real);
      const sr = el('g', { transform: 'translate(520 488) scale(-1.5 1.5)' }, real); // 나무 그늘 장면과 같은 자리·방향(머리 왼쪽)
      sprite(T, sr, 'rabbit_sleep', ...RABBIT_ART.sleep.slice(1, 3), RABBIT_ART.sleep[3] || {});
      const bl = el('g', { transform: 'translate(525 440) rotate(-8) scale(1.3)' }, real);
      if (ART.leaf_blanket) el('image', { href: A(ART.leaf_blanket), x: -110, y: -70, width: 220, height: 129, filter: 'url(#pp)' }, bl);
      el('rect', { x: -1200, y: -1200, width: 3400, height: 3000, fill: '#2E2440', opacity: .22 }, real);
      await T.anim(real, [{ opacity: 0 }, { opacity: 1 }], 700);
      real.setAttribute('opacity', 1);
      see([[350, 690]], null, 1000); // 세로: 나무 아래 잠든 진짜 토끼(520) 쪽으로
      every(1000, () => floatText(T, 460, 230, 'Z', C.indigo, 34 + Math.random() * 14));
    }
    let sk2 = 0; every(1800, () => snore(T, sk2++ % 2));
    await say('하지만 진짜 토끼는 나무 아래에서 드르렁 쿨쿨~');

    /* --- 9. 거북이 시점: 돌멩이 --- */
    let rock;
    const low = !!ART.bg_grass_low; // 그림: 길 한가운데 큰 돌멩이 (540,322 둘레)
    const R9 = low ? { y: 500, x0: 130, dx: 36, s: 1.3, top: [540, 300], down: [720, 505], pop: [540, 232] } : { y: 480, x0: 150, dx: 46, s: 1.6, top: [640, 372], down: [790, 480], pop: [700, 290] };
    await scene('엉금엉금 거북이', () => {
      if (low) {
        artBG(T, 'bg_grass_low');
        rock = artPiece(T, 'bg_grass_low', ['ellipse', { cx: 515, cy: 322, rx: 158, ry: 82 }]);
        turtleReset(); put(turtle, R9.x0, R9.y, R9.s);
        see([turtle], [[357, 673]], 0); // 세로: 거북이와 앞쪽 돌멩이
        bar.show(true); setRace(race.r, race.t, 0);
        return;
      }
      sky(T);
      paper(T.bg, [['path', { d: 'M-300 340 Q100 300 400 335 Q700 300 1300 330 V800 H-300 Z', fill: '#a9b56a' }]]);
      paper(T.bg, [['rect', { x: -300, y: 350, width: 1600, height: 400, fill: C.grass }]]);
      paper(T.bg, [['ellipse', { cx: 540, cy: 352, rx: 130, ry: 20, fill: '#8fae66' }]]);
      // 중간 돌멩이
      paper(T.world, [['ellipse', { cx: 300, cy: 420, rx: 26, ry: 14, fill: '#b3aca0' }], ['ellipse', { cx: 520, cy: 400, rx: 18, ry: 10, fill: '#b3aca0' }]]);
      rock = paper(T.world, [['path', { d: 'M580 482 Q570 380 660 350 Q760 330 810 400 Q840 450 820 482 Z', fill: '#9a948a' }], ['path', { d: 'M620 380 Q660 360 700 366', stroke: '#c9c2b6', 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round' }]]);
      turtleReset(); put(turtle, 150, 480, 1.6);
      see([turtle], null, 0);
      // 거북이 눈높이 전경: 커다란 풀잎·꽃·조약돌
      for (let i = 0; i < 5; i++) paper(T.fx, [['path', { d: `M${-40 + i * 34} 560 Q${-10 + i * 30} 300 ${30 + i * 26} ${120 + i * 30} Q${30 + i * 34} 330 ${10 + i * 34} 560 Z`, fill: i % 2 ? C.pine : C.leaf }]]);
      for (let i = 0; i < 4; i++) paper(T.fx, [['path', { d: `M${930 + i * 30} 560 Q${940 + i * 20} 320 ${900 + i * 28} ${140 + i * 36} Q${960 + i * 28} 330 ${960 + i * 30} 560 Z`, fill: i % 2 ? C.leaf : C.pine }]]);
      paper(T.fx, [['path', { d: 'M880 560 Q870 360 880 200', stroke: C.pine, 'stroke-width': 10, fill: 'none' }], ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => ['ellipse', { cx: 880 + Math.cos(i * .785) * 40, cy: 190 + Math.sin(i * .785) * 40, rx: 26, ry: 14, fill: C.snow, transform: `rotate(${i * 45} ${880 + Math.cos(i * .785) * 40} ${190 + Math.sin(i * .785) * 40})` }]), ['circle', { cx: 880, cy: 190, r: 22, fill: C.gold }]]);
      paper(T.fx, [['ellipse', { cx: 330, cy: 570, rx: 90, ry: 40, fill: '#8a8478' }], ['ellipse', { cx: 700, cy: 575, rx: 70, ry: 34, fill: '#9a948a' }]]);
      bar.show(true); setRace(race.r, race.t, 0);
    });
    await say('그동안 거북이는? 엉금엉금 걷고 있어요.');
    await say('엉금엉금, 한 발 또 한 발. 거북이는 한 번도 쉬지 않았어요.');
    let st = 0;
    const stepWalk = i => {
      tp.step(st++ % 2); footstep(T); turtle.move(R9.x0 + i * R9.dx, R9.y, 380); follow(R9.x0 + 100 + i * R9.dx, 380);
      setRace(null, .04 + i * .02, 400);
    };
    await T.ask('화면을 톡! 한 발 한 발 걸어요.', () => T.tap(wrap, { prompt: '화면을 톡 눌러 봐요!' })); // 한 번 누르면 나머지는 저절로 (2026-10-19)
    for (let i = 1; i <= 6; i++) { stepWalk(i); await sleep(420); }
    await sleep(500); tp.step(0);
    see([turtle, [R9.top[0] - 180, R9.top[0] + 130]], null, 700); // 세로: 거북이와 돌멩이 전체
    await T.ask('어? 커다란 돌멩이예요! 돌멩이를 톡 해서 넘어가요!', () => T.tap(rock, { prompt: '돌멩이를 톡 눌러 봐요!' }));
    T.pop(...R9.pop, '영차!', C.pine);
    tp.tilt(-22); walk(1800, 200);
    follow(R9.down[0] - 90, 1700);
    await turtle.move(...R9.top, 900);
    tp.tilt(18);
    await turtle.move(...R9.down, 800);
    tp.tilt(0); setRace(null, .2, 600);
    await say('영차! 돌멩이를 넘었어요!');

    /* --- 10. 거북이 시점: 개울 --- */
    const fish = [];
    const brook = !!ART.bg_stream; // 그림 개울: 물은 y 430 아래
    const R10 = brook ? { x0: 200, y: 492, fish: [[130, 470], [90, 500], [330, 520]] } : { x0: 160, y: 420, fish: [[90, 360], [40, 470], [200, 490]] };
    await scene('개울', () => {
      if (brook) { artBG(T, 'bg_stream'); } else {
      sky(T);
      paper(T.bg, [['path', { d: 'M-300 250 H130 L90 600 H-300 Z', fill: C.grass }], ['path', { d: 'M1300 250 H880 L930 600 H1300 Z', fill: C.grass }]]);
      paper(T.bg, [['rect', { x: -300, y: 244, width: 1600, height: 400, fill: '#9fb3d9', opacity: .95 }]]);
      el('rect', { x: -300, y: 330, width: 1600, height: 300, fill: '#7f96c7' }, T.bg);
      el('rect', { x: -300, y: 430, width: 1600, height: 200, fill: '#6f86b8' }, T.bg);
      el('path', { d: 'M-300 244 ' + Array.from({ length: 20 }, (_, i) => `Q${-270 + i * 80} 234 ${-220 + i * 80} 244 T${-140 + i * 80} 244`).join(' '), stroke: C.snow, 'stroke-width': 4, fill: 'none' }, T.bg);
      paper(T.bg, [['rect', { x: -300, y: 520, width: 1600, height: 100, fill: '#8a7a60' }], ...[80, 260, 470, 690, 900].map((x, i) => ['ellipse', { cx: x, cy: 522, rx: 30 + i % 2 * 12, ry: 14, fill: '#9a948a' }])]);
      [40, 110, 900, 960].forEach(x => paper(T.bg, [['path', { d: `M${x} 540 Q${x - 10} 380 ${x + 6} 250`, stroke: C.pine, 'stroke-width': 8, fill: 'none' }], ['ellipse', { cx: x + 6, cy: 250, rx: 7, ry: 22, fill: C.bark }]]));
      }
      [[C.persimmon, 'orange'], [C.gold, 'gold'], [C.lav, 'lavender']].map(([c, n], i) => [c, n, ...R10.fish[i]]).forEach(([c, n, x, y]) => {
        // 그림 물고기(오른쪽을 본다 — 도형과 같은 쪽), 없으면 임시 도형
        const f = actor(T.world, x, y, g => (ART['fish_' + n] ? el('image', { href: A(ART['fish_' + n]), x: -34, y: -21, width: 68, height: 42, preserveAspectRatio: 'xMidYMid meet', filter: 'url(#pp)' }, g)
          : paper(g, [['path', { d: 'M-22 0 L-38 -12 L-38 12 Z', fill: c }], ['ellipse', { cx: 0, cy: 0, rx: 24, ry: 13, fill: c }], ['circle', { cx: 12, cy: -3, r: 3, fill: C.ink }]])), { scale: 1.2 });
        fish.push(f);
      });
      turtleReset(); tp.swim(true); put(turtle, R10.x0, R10.y, 1.35);
      see([turtle], null, 0);
      bar.show(true);
    });
    let sw = every(160, () => tp.step(Math.random() < .5 ? 1 : 0));
    await say('앗, 개울이에요! 거북이는 헤엄을 잘 쳐요.');
    let swimQ = Promise.resolve(); // 빨리 여러 번 눌러도 한 번에 한 칸씩 (움직임이 겹쳐 뒤로 튀지 않게)
    const stepSwim = i => {
      AudioFX.splash(); swimQ = swimQ.then(() => Promise.all([turtle.move(R10.x0 + i * 185, R10.y - (i % 2) * (brook ? 16 : 30), 800), follow(R10.x0 + i * 185, 800),
        ...fish.map((f, k) => f.move(f.x + 185, f.y + (k - 1) * 8, 850))]));
      for (let b = 0; b < 5; b++) { const c = el('circle', { cx: turtle.x + 60, cy: turtle.y - 40, r: 5 + b * 2, fill: 'none', stroke: C.snow, 'stroke-width': 3 }, T.fx); c.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${b * 10}px,-140px)`, opacity: 0 }], { duration: 1200, delay: b * 120, fill: 'both' }).finished.then(() => c.remove()); }
      setRace(null, .2 + i * .06, 800);
    };
    await T.ask('화면을 톡! 헤엄쳐요.', () => T.tap(wrap, { prompt: '화면을 톡 눌러 봐요!' })); // 한 번 누르면 나머지는 저절로 (2026-10-19)
    for (let i = 1; i <= 3; i++) { stepSwim(i); await sleep(700); }
    await swimQ; await sleep(600); clearInterval(sw); tp.step(0);
    await say('첨벙첨벙, 거북이는 물살을 가르며 헤엄쳤어요.');
    await say('물고기랑 같이 개울을 건넜어요!');
    tp.swim(false);

    /* --- 11. 거북이 시점: 언덕 → 분할 화면 --- */
    const slopeY = x => 540 - .336 * (x + 50);
    const hill = !!ART.bg_hill; // 그림 언덕: 거북이는 그림 속 풀밭 길을 따라 언덕 위(먼 곳)로 오른다
    /* 그림 언덕은 길이 화면 아래 가운데에서 먼 언덕마루로 올라간다 → 길 위에서 출발해 멀어질수록 작아진다.
       (예전: 옆 비탈 직선을 따라가서 오른쪽 숲속 나무 위로 올라가 버렸다) */
    const HILL = { a: [300, 528], b: [560, 272], s0: 1.3, s1: .78, tilt: -12 };
    const hillAt = p => hill ? [HILL.a[0] + (HILL.b[0] - HILL.a[0]) * p, HILL.a[1] + (HILL.b[1] - HILL.a[1]) * p, HILL.s0 + (HILL.s1 - HILL.s0) * p]
      : [190 + 580 * p, slopeY(190 + 580 * p), 1.3];
    await scene('언덕', () => {
      if (hill) { artBG(T, 'bg_hill'); } else {
      sky(T, '#F6D9A0');
      paper(T.bg, [['path', { d: 'M-300 600 L-50 540 L1050 170 L1300 170 V800 H-300 Z', fill: C.leaf }]]);
      for (let i = 0; i < 6; i++) el('path', { d: `M${-50 + i * 190} ${slopeY(-50 + i * 190) + 30} l40 ${-13} l30 40`, stroke: C.pine, 'stroke-width': 5, fill: 'none', opacity: .6 }, T.bg);
      tree(T, T.bg, 960, 205, .7);
      }
      turtleReset(); tp.tilt(hill ? HILL.tilt : -18.6); put(turtle, ...hillAt(0));
      see([turtle], null, 0);
      if (!hill) paper(T.fx, [['path', { d: 'M-20 560 Q0 420 30 330 Q40 440 60 560 Z', fill: C.pine }], ['path', { d: 'M40 560 Q70 450 110 400 Q90 480 100 560 Z', fill: C.leaf }]]);
      bar.show(true);
    });
    await say('이번엔 높은 언덕이에요.');
    let lastStep = -1;
    const yo = new Set();
    /* 톡 누를 때마다 한 칸씩 들어오므로, 칸마다 move()를 새로 걸면 움직임이 겹쳐 뒤로 튄다 →
       목표 위치만 바꾸고 매 프레임 부드럽게 따라가게 한다 */
    const climb = { tgt: 0, cur: 0, on: true };
    const climbLoop = () => { climb.cur += (climb.tgt - climb.cur) * .14; const [x, y, s] = hillAt(climb.cur); turtle.scale = s; turtle.place(x, y); if (climb.on) requestAnimationFrame(climbLoop); };
    requestAnimationFrame(climbLoop);
    const stepClimb = i => { const p = i / 6;
      climb.tgt = p; const [x, y] = hillAt(p); follow(x + 40, 300);
      const s = Math.floor(p * 16); if (s !== lastStep) { lastStep = s; tp.step(s % 2); footstep(T); }
      [.3, .7].forEach(m => { if (p >= m && !yo.has(m)) { yo.add(m); T.pop(x + 60, y - 160 * hillAt(p)[2] / 1.3 - 80, '영차!', C.pine); /* 거북이가 뒤따라 올라오며 풍선에 들어가지 않게 머리 위로 */ } });
      setRace(null, .38 + .17 * p, 100);
    };
    await T.ask('화면을 톡! 영차영차 올라가요.', () => T.tap(wrap, { prompt: '화면을 톡 눌러 봐요!' })); // 한 번 누르면 나머지는 저절로 (2026-10-19)
    for (let i = 1; i <= 6; i++) { stepClimb(i); await sleep(380); }
    await sleep(500); climb.on = false; climb.cur = 1; turtle.place(...hillAt(1).slice(0, 2));
    tp.step(0);
    await say('영차! 언덕 꼭대기에 올라왔어요.');
    await say('언덕을 오른 거북이가 토끼가 자는 나무 곁에 왔어요.');

    let guide;
    await scene('쉿, 살금살금', () => {
      const defs = el('defs', {}, T.world);
      const cp = (id, y, h) => { const c = el('clipPath', { id }, defs); el('rect', { x: 0, y, width: 1000, height: h }, c); };
      cp('splitTop', -400, 676); cp('splitBot', 284, 700); // 세로 화면에서 멀리 물러서도 칸 밖이 비지 않게 위·아래로 늘여 둔다
      const top = el('g', { 'clip-path': 'url(#splitTop)' }, T.world), bot = el('g', { 'clip-path': 'url(#splitBot)' }, T.world);
      /* 위아래가 한 곳으로 보이게: 나무 그늘 그림 한 장을 위아래에 똑같은 자리·크기로 깔고, 가운데를 종이 띠로 나눈다
         (위 = 언덕 꼭대기 큰 나무 밑 토끼, 아래 = 같은 언덕 비탈을 지나가는 거북이). 나무 밑동(그림 1600×902의 약 790,572)이 y 255에 오게 */
      const oneBG = ART.bg_shade ? parent => { const k = 1.15 * .675, w = 1600 * k, h = 902 * k;
        el('rect', { x: -300, y: -400, width: 1600, height: 400, fill: EDGE.bg_shade[0] }, parent);
        el('rect', { x: -300, y: 0, width: 1600, height: 900, fill: EDGE.bg_shade[1] }, parent);
        el('image', { href: A(ART.bg_shade), x: (500 - 790 * k).toFixed(1), y: (255 - 572 * k).toFixed(1), width: w.toFixed(1), height: h.toFixed(1) }, parent); } : null;
      if (oneBG) oneBG(top);
      else {
        el('rect', { x: 0, y: 0, width: 1000, height: 280, fill: '#F6D9A0' }, top);
        paper(top, [['rect', { x: 0, y: 230, width: 1000, height: 60, fill: C.leaf }], ['rect', { x: 600, y: 0, width: 70, height: 240, fill: C.bark }], ['circle', { cx: 630, cy: -10, r: 150, fill: C.pine }], ['circle', { cx: 440, cy: 10, r: 90, fill: C.leaf }]]);
      }
      rabbitReset(); rp.setEyes('closed'); rp.sleepy(true); faceR(rabbit);
      put(rabbit, 500, 264, 1.45, top);
      const leaf2 = el('g', { transform: 'translate(545 214) rotate(-6) scale(.92)' }, top); // 대사의 '나뭇잎 이불' (그림 속 크림색 이불 위에)
      if (ART.leaf_blanket) el('image', { href: A(ART.leaf_blanket), x: -110, y: -70, width: 220, height: 129, filter: 'url(#pp)' }, leaf2);
      else paper(leaf2, [['path', { d: 'M-100 0 Q-40 -70 100 -10 Q40 60 -100 0 Z', fill: C.leaf }]]);
      aud.owl.reset(); put(aud.owl, 830, 262, .75, top);
      if (ART.bg_hill) { // 아래 칸은 거북이가 오르는 풀밭 비탈 (꽃이 있는 쪽이 보이게 그림을 아래로 내린다)
        el('rect', { x: -300, y: 284, width: 1600, height: 600, fill: EDGE.bg_hill[1] }, bot);
        el('image', { href: A(ART.bg_hill), x: -40, y: 98, width: 1080, height: 605, preserveAspectRatio: 'xMidYMid slice' }, bot);
      } else if (oneBG) oneBG(bot);
      else {
      el('rect', { x: 0, y: 280, width: 1000, height: 280, fill: C.sky }, bot);
      paper(bot, [['rect', { x: 0, y: 470, width: 1000, height: 100, fill: C.grass }], ['path', { d: 'M0 480 Q250 440 500 470 Q750 500 1000 460 V560 H0 Z', fill: C.leaf }]]);
      }
      if (!oneBG && !ART.bg_hill) [180, 420, 700].forEach(x => paper(bot, [['path', { d: `M${x} 480 Q${x - 6} 420 ${x} 390`, stroke: C.pine, 'stroke-width': 5, fill: 'none' }], ['circle', { cx: x, cy: 388, r: 12, fill: C.amber }]]));
      turtleReset(); put(turtle, 110, 472, 1.2, bot);
      paper(T.world, [['rect', { x: -10, y: 274, width: 1020, height: 12, fill: C.cream, stroke: C.gold, 'stroke-width': 3 }]]);
      /* 토끼 바로 아래를 가리키는 점선: 거북이가 이 줄을 지나는 순간이 '앞질렀다'는 뜻 */
      guide = el('path', { d: 'M500 292 V520', stroke: C.cream, 'stroke-width': 6, 'stroke-dasharray': '1 14', 'stroke-linecap': 'round', fill: 'none', opacity: .75 }, T.world);
      see([rabbit], [turtle], 0); // 세로: 물러서지 않고 위 칸의 잠든 토끼부터. 대사에 맞춰 아래 칸 거북이로 옮긴다
      bar.show(true);
    });
    const zzz2 = () => every(1100, () => floatText(T, rabbit.x - 40, rabbit.y - 150, 'Z', C.indigo, 28));
    zzz2(); let sk3 = 0; every(1800, () => snore(T, sk3++ % 2));
    let tipGo = false; // 살금살금이 시작되면 아래 '거북이로 옮기기'는 하지 않는다(그 사이 시점은 걸음마다 따라간다)
    if (P()) setTimeout(() => { if (!tipGo) see([turtle], [rabbit], 1200); }, 1500); // 세로: '아래에는 거북이!'에 맞춰
    await say('위에는 쿨쿨 자는 토끼, 아래에는 거북이!');
    await say('쉿, 조용히 지나가요~ 살금살금.');
    sfx('tiptoe_pizz', .8); tipGo = true;
    /* 세로(2026-12-09 재점검): 다섯째 걸음(860)까지 가면 위 칸 잠든 토끼(343~657)와 거북이(766~982)가 보이는 폭(폰 약 504)에 함께 안 들어가
       토끼가 왼쪽 끝에 반만 걸렸다. 넷째 걸음(710)도 토끼·거북이·부엉이(773~886)가 한 화면에 안 들어간다.
       세로에서는 셋째 걸음(560, 토끼 아래 점선을 막 지나 거북이 머리가 토끼 발끝보다 앞)에서 멈춰 '앞질렀어요' 때 토끼·거북이를 다 보고 부엉이는 화면 밖으로. 가로는 그대로 다섯 걸음 */
    const TIPN = P() ? 3 : 5;
    for (let i = 0; i < TIPN; i++) {
      tp.step(i % 2); T.tone(880 + (i % 2) * 110, .08, { type: 'triangle', vol: .12 });
      see([[110 + (i + 1) * 150 - 110, 110 + (i + 1) * 150 + 120]], [rabbit], 700, { skip: [turtle] }); // 세로: 살금살금 거북이를 따라가며 토끼 아래를 지나는 순간을 함께
      if (i === 2) setTimeout(() => { guide.animate([{ opacity: .75, strokeWidth: 6 }, { opacity: 1, strokeWidth: 16 }, { opacity: .75, strokeWidth: 6 }], { duration: 700 }); }, 380); // 거북이가 토끼 바로 아래를 지나는 순간
      await turtle.move(110 + (i + 1) * 150, 472, 700, 'ease-in-out');
      setRace(null, .55 + (i + 1) * (.2 / TIPN), 600);
      await sleep(150);
    }
    tp.step(0); bar.pulse('t'); sfx('ding_glock', .8);
    await say('와, 거북이가 토끼를 앞질렀어요!');

    /* ===== 3막 — 결승선 ===== */
    /* --- 12. 꼬끼오! --- */
    await scene('꼬끼오!', () => {
      if (!artBG(T, 'bg_dusk')) { // 그림 노을(해·언덕·울타리·풀밭)이 없으면 임시 도형
        sky(T, C.amber);
        el('rect', { x: -300, y: -300, width: 1600, height: 420, fill: '#F6C27A' }, T.bg);
        paper(T.bg, [['circle', { cx: 780, cy: 380, r: 90, fill: C.persimmon }]]);
        paper(T.bg, [['path', { d: 'M-300 380 Q200 320 600 370 Q900 330 1300 370 V800 H-300 Z', fill: '#8a8f4a' }]]);
        paper(T.bg, [['rect', { x: -300, y: 470, width: 1600, height: 20, fill: C.bark }], ['rect', { x: -300, y: 420, width: 1600, height: 16, fill: C.bark }], ...[60, 240, 760, 940].map(x => ['rect', { x, y: 390, width: 22, height: 170, fill: '#5a3d29' }])]);
        paper(T.bg, [['rect', { x: -300, y: 490, width: 1600, height: 100, fill: C.grass }]]);
      }
      seat([['rooster', 500, 474, 2.1]]);
      see([aud.rooster], null, 0);
      bar.show(true); setRace(race.r, .9, 0);
    });
    await say('해가 뉘엿뉘엿 지고 있어요.');
    await T.ask('닭을 톡 눌러서 토끼를 깨워 줄까요?', () => T.tap(aud.rooster.pos, { prompt: '닭을 톡 눌러 봐요!' }));
    aud.rooster.stand(); aud.rooster.cry(); aud.rooster.hop(20, 400);
    T.pop(500, 150, '꼬끼오!', C.bean);
    await sleep(1400); aud.rooster.sit();
    await say('그때 닭이 큰 소리로 울었어요. 꼬끼오!');
    vo('wake_rabbit'); // 컷 속 토끼 외침 (말풍선 없음)
    await (cutArt(T, 'cut_wake', 'hop', 2200) || T.cut(svg => {
      const g = el('g', { transform: 'translate(170 330) scale(1.35)' }, svg);
      const p = drawRabbit(T, g); p.setEyes('wide'); p.ears(1.2); p.mouth('yawn');
      el('text', { x: 310, y: 110, 'text-anchor': 'middle', 'font-size': 80, fill: C.bean, stroke: '#fff', 'stroke-width': 10, 'paint-order': 'stroke', 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: T.tr('앗!') }, svg);
    }, { sfx: 'hop', hold: 2200 }));
    // 컷이 끝나면 무대에도 깬 토끼가 있다: 닭은 왼쪽으로 비켜서고, 토끼는 놀란 얼굴로 닭 쪽을 본다 (2026-11-02)
    const roosterAside = aud.rooster.move(330, 474, 600);
    rabbitReset(); rp.setEyes('wide'); faceL(rabbit); put(rabbit, 720, 486, 1.3); rabbit.hop(40, 400);
    see([rabbit], null, 600, { skip: [aud.rooster] }); // 세로: 벌떡 일어난 토끼(720) 쪽으로
    roosterAside.then(() => see([rabbit], null, 500)); // 비켜선 닭(330)이 화면 끝에 반만 걸리지 않게 다 넣거나 다 뺀다
    await say('토끼가 벌떡 일어났어요! "앗, 내가 잠들었네!"');
    bar.pulse('t');
    await say('막대를 봐요! 거북이가 결승선 코앞이에요!');

    /* --- 13. 마지막 한 발 --- */
    let tapeTop, tapeBot, tapeSnap;
    await scene('마지막 한 발', () => {
      if (artBG(T, 'bg_finish')) { // 그림 결승 문은 멀리 있다 → 관객은 길 양옆, 결승 기둥·테이프는 임시 도형으로 앞에
        seat(KINDS.map((k, i) => [k, [50, 125, 200, 275, 655, 725, 875, 945][i], 408, .5]));
      } else {
      sky(T, '#F6D9A0');
      paper(T.bg, [['rect', { x: -300, y: 250, width: 1600, height: 110, fill: '#a57b4f' }], ['rect', { x: -300, y: 330, width: 1600, height: 14, fill: C.bark }]]);
      paper(T.bg, [['rect', { x: -300, y: 344, width: 1600, height: 400, fill: C.grass }], ['rect', { x: -300, y: 400, width: 1600, height: 110, fill: C.dirt }]]);
      seat(KINDS.map((k, i) => [k, 70 + i * 122, 336, .55]));
      }
      finishBand(T);
      if (ART.finish_post) {
        /* 그림 결승 기둥+체크 깃발(770×884, 기둥이 왼쪽 끝 x 12~63, 빈 판 x 258~553 · y 115~275): 기둥 높이 440(y 60~500)에 맞추면 깃발이 383 폭이라
           무대 오른쪽 밖으로 나가므로 좌우를 뒤집어 깃발이 길 위(왼쪽)로 나부끼게 한다. 기둥 가운데가 x 800. 글자는 빈 판에 코드로 */
        const s = 440 / 884, w = 770 * s, x0 = 800 - 38 * s;
        el('image', { href: A(ART.finish_post), x: x0, y: 60, width: w, height: 440, filter: 'url(#pp)' }, el('g', { transform: `matrix(-1,0,0,1,${(2 * x0 + w).toFixed(1)},0)` }, T.world));
        el('text', { x: (x0 + w - 405 * s).toFixed(1), y: 60 + 195 * s + 11, 'text-anchor': 'middle', 'font-size': 30, fill: C.bean, 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: T.tr('결승') }, T.world);
      } else {
        paper(T.world, [['rect', { x: 800, y: 60, width: 18, height: 440, fill: C.bark }]]);
        paper(T.world, [['rect', { x: 818, y: 70, width: 170, height: 64, fill: C.snow }], ...Array.from({ length: 24 }, (_, i) => ['rect', { x: 818 + (i % 8) * 21.25, y: 70 + Math.floor(i / 8) * 21.3, width: 21.25, height: 21.3, fill: (i + Math.floor(i / 8)) % 2 ? C.ink : C.snow }]),
          ['rect', { x: 845, y: 84, width: 116, height: 38, rx: 8, fill: C.cream }], ['text', { x: 903, y: 113, 'text-anchor': 'middle', 'font-size': 30, fill: C.bean, 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: T.tr('결승') }]]);
      }
      turtleReset(); put(turtle, 540, 476, 1.5);
      rabbitReset(); rp.pose('run'); put(rabbit, -200, 472, 1);
      ({ top: tapeTop, bot: tapeBot, snap: tapeSnap } = tapeArt(T));
      see([turtle], [[760, 820]], 0); // 세로: 거북이와 결승 테이프
      bar.show(true); setRace(.6, .92, 0);
    });
    KINDS.forEach((k, i) => setTimeout(() => aud[k].cheer(i % 3 ? '' : null, true), i * 120));
    await say('응원하던 친구들이 모두 일어났어요!');
    if (ART.cut_dash) { // 그림 컷 한 장으로: 쌩(첫 효과음) … 쌩(1.8초 뒤 두 번째 효과음)
      let t2;
      await cutArt(T, 'cut_dash', 'whoosh', 2800, () => { t2 = setTimeout(() => { AudioFX.whoosh(); setRace(.8, null, 800); }, 1800); });
      clearTimeout(t2); setRace(.8, null, 800);
    } else {
    await T.cut(svg => {
      for (let i = 0; i < 10; i++) el('rect', { x: 0, y: 30 + i * 26, width: 140 + (i % 3) * 60, height: 6, fill: C.snow }, svg);
      const g = el('g', { transform: 'translate(230 250) rotate(10)' }, svg); const p = drawRabbit(T, g); p.pose('run');
      el('text', { x: 90, y: 90, 'text-anchor': 'middle', 'font-size': 64, fill: C.bean, stroke: '#fff', 'stroke-width': 10, 'paint-order': 'stroke', 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: T.tr('쌩쌩!') }, svg);
    }, { sfx: 'whoosh', hold: 1800 });
    setRace(.8, null, 800);
    await T.cut(svg => {
      for (let i = 0; i < 12; i++) el('rect', { x: 0, y: 20 + i * 24, width: 200 + (i % 3) * 60, height: 8, fill: C.snow }, svg);
      const g = el('g', { transform: 'translate(230 350) scale(1.6) rotate(10)' }, svg); const p = drawRabbit(T, g); p.pose('run'); p.setEyes('wide');
    }, { sfx: 'whoosh', hold: 1600 });
    }
    // 대사와 함께 토끼가 왼쪽 밖에서 달려 들어온다 (거북이 뒤까지, 2026-11-02)
    AudioFX.whoosh(); speedLines(T, 8, 600);
    const rIn = rabbit.move(250, 472, 1600, 'ease-out');
    see([[250 - 80, 250 + 80], turtle], null, 1400); // 세로: 달려 들어오는 토끼와 한 발 남은 거북이
    await say('토끼가 쌩쌩 달려와요! 거북이는 딱 한 발 남았어요.');
    await rIn;
    await T.ask('거북이를 톡! 마지막 한 발!', () => T.tap(turtle.pos, { prompt: '거북이를 톡 눌러서 마지막 한 발!' }));
    walk(1800, 450);
    speedLines(T, 10, 900);
    setTimeout(() => {
      elfx('el_ribbon_snap', .9); AudioFX.pop(); T.pop(790, 330, '골인!', C.bean); tapeSnap();
      tween(500, t => { tapeTop.setAttribute('transform', `rotate(${-70 * t} 790 376)`); tapeBot.setAttribute('transform', `rotate(${70 * t} 790 476)`); });
    }, 1150);
    see([[650 - 140, 650 + 140], [760, 820]], [[430 - 80, 430 + 80]], 2000); // 세로: 결승선으로 가는 거북이·끊어지는 테이프, 뒤따르는 토끼
    await Promise.all([turtle.move(650, 476, 2000, 'ease-out'), rabbit.move(430, 472, 2100, 'ease-out')]);
    setRace(.95, 1, 500);
    rp.pose('stand');
    await (cutArt(T, 'cut_photo', camClick, 2600) || T.cut(svg => {
      el('rect', { x: 40, y: 30, width: 320, height: 240, rx: 6, fill: C.snow }, svg);
      el('rect', { x: 56, y: 46, width: 288, height: 190, fill: C.sky }, svg);
      el('rect', { x: 56, y: 190, width: 288, height: 46, fill: C.dirt }, svg);
      el('path', { d: 'M250 60 V236', stroke: C.bean, 'stroke-width': 5, 'stroke-dasharray': '10 6' }, svg);
      const gr = el('g', { transform: 'translate(120 222) scale(.7)' }, svg); drawRabbit(T, gr).pose('run');
      const gt = el('g', { transform: 'translate(170 226) scale(.85)' }, svg); drawTurtle(T, gt);
      el('text', { x: 200, y: 262, 'text-anchor': 'middle', 'font-size': 26, fill: C.bark, 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: T.tr('찰칵!') }, svg);
    }, { sfx: camClick, hold: 2600 }));
    await say('사진을 보니… 거북이 코끝이 먼저 닿았어요!');
    AudioFX.fanfare && AudioFX.fanfare(); T.confetti();
    setTimeout(() => AudioFX.sfx('applause_1', .4), 900); // 짝짝짝 (2026-11-21)
    turtle.hop(30, 500);
    await say('거북이가 1등이에요!');
    KINDS.forEach(k => aud[k].sit());

    /* --- 14. 시상식 --- */
    let medal, racc;
    await scene('시상식', () => {
      bar.show(false);
      standsBG(T);
      seat(KINDS.map((k, i) => [k, ART.bg_stands ? [150, 215, 280, 345, 670, 735, 800, 865][i] : 90 + i * 117, 330, .72]));
      if (ART.podium) { // 그림 시상대(834×607: 윗면 y 12~264, 앞판 크림 x 100~720 · y 290~560) 180 폭 — 거북이 발끝 y 402가 윗면에 오게, 숫자는 앞판에 코드로
        el('image', { href: A(ART.podium), x: 410, y: 369, width: 180, height: 131, filter: 'url(#pp)' }, T.world);
        el('text', { x: 498, y: 478, 'text-anchor': 'middle', 'font-size': 50, fill: C.bean, 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: '1' }, T.world);
      } else paper(T.world, [['rect', { x: 410, y: 400, width: 180, height: 100, fill: C.gold }], ['text', { x: 500, y: 470, 'text-anchor': 'middle', 'font-size': 56, fill: C.cream, 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: '1' }]]);
      turtleReset(); put(turtle, 490, 402, 1.25);
      rabbitReset(); put(rabbit, 150, 500, 1);
      racc = raccA = actor(T.world, 860, 500, g => drawRaccoon(T, g), { scale: ART.raccoon ? .9 : .95 });
      see([rabbit, turtle], null, 0); // 세로: 2등 자리로 올 토끼와 1등 자리 거북이부터
      if (ART.medal) { medal = el('g', { transform: 'translate(730 420)' }, T.world); sprite(T, medal, 'medal', 100, 130, { dy: 56 }); return; } // 그림 메달 (리본 위끝~메달 아래끝이 임시 도형과 같은 자리)
      medal = paper(T.world, [['path', { d: 'M-30 -70 L0 -10 L30 -70', stroke: C.persimmon, 'stroke-width': 12, fill: 'none' }], ['circle', { cx: 0, cy: 10, r: 44, fill: C.gold, stroke: '#b98f4a', 'stroke-width': 6 }],
        ['text', { x: 0, y: 28, 'text-anchor': 'middle', 'font-size': 48, fill: C.bean, 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: '1' }]], { transform: 'translate(730 420)' });
    });
    await say('시상식이에요! 응원하던 친구들이 파도타기를 해요.');
    if (P()) setTimeout(() => see([[640, 900]], null, 1400), 1100); // 세로: 파도타기가 오른쪽 자리로 넘어갈 때 따라간다
    for (let w = 0; w < 2; w++) for (const k of KINDS) { const a = aud[k]; a.stand(); T.tone(400 + KINDS.indexOf(k) * 60, .12, { type: 'triangle', vol: .12 }); setTimeout(() => a.sit(), 350); await sleep(140); }
    await sleep(400);
    /* 세로(2026-12-09 재점검): 거북이(392~617)·메달(680~780)·너구리 심판(756~963)은 보이는 폭(폰 약 504)에 함께 안 들어가 심판이 오른쪽 끝에 25%만 걸렸다.
       세로에서 셋이 함께 안 들어가는 폭(폰)이면 심판이 뒤로 한 걸음(860 → 905) 비켜서 화면 밖으로 다 빠지게 한다(메달·거북이는 그대로 다 보임).
       아이패드 세로처럼 셋이 다 들어가는 폭이면 그대로 둔다. 가로는 그대로 */
    { const u = union([turtle, racc]); if (P() && u && T.viewWidth() < u[1] - u[0] + 2 * VPAD) await racc.move(905, 500, 450); }
    see([turtle, [680, 780]], [racc], 1100); // 세로: 메달과 거북이, 너구리 심판은 되도록
    await T.ask('메달을 톡! 거북이 목에 걸어 줘요.', () => T.tap(medal, { prompt: '반짝반짝 메달을 톡 눌러 봐요!' }));
    AudioFX.jingle();
    await tween(900, t => medal.setAttribute('transform', `translate(${730 + (563 - 730) * t} ${420 + (374 - 420) * t - Math.sin(t * Math.PI) * 120}) scale(${1 - .65 * t})`), easeInOut);
    medal.remove(); tp.wearMedal(true); turtle.hop(24, 400);
    AudioFX.ding(); T.confetti();
    await say('반짝반짝, 금메달이에요!');
    await say('거북이는 반짝반짝 메달을 목에 걸고 활짝 웃었어요.');
    rabbit.hop(10, 300);
    see([[330 - 80, 330 + 80], turtle], null, 1200, { skip: [rabbit] }); // 세로: 다가오는 토끼와 거북이
    await rabbit.move(330, 500, 1200);
    rp.congrats && rp.congrats(true); // 손을 내밀어 축하하는 그림
    await say('토끼가 다가와 말했어요.');
    await say('"축하해! 다음엔 나도 쉬지 않고 열심히 할게."');
    await Promise.all([rabbit.hop(30, 400), turtle.hop(20, 400)]);
    T.pop(420, 330, '짝짝짝!', C.persimmon);
    await say('거북이도 말했어요. "고마워! 우리 또 같이 달리자!"');
    KINDS.forEach((k, i) => setTimeout(() => aud[k].cheer(i % 3 ? '' : '와아!'), i * 140));
    await sleep(1400);

    /* --- 15. 숲속 잔치 --- */
    await scene('숲속 잔치', () => {
      if (artBG(T, 'bg_party')) { // 그림: 초롱·깃발·작은 무대가 있는 저녁 숲 잔치 — 모두 모래빛 마당(y 380~500) 위에
        seat([['rooster', 190, 388, .75], ['sheep', 320, 388, .75], ['cat', 680, 388, .75], ['owl', 810, 388, .75],
          ['duck', 140, 488, .95], ['cow', 270, 488, .95], ['pig', 730, 488, .95], ['dog', 860, 488, .95]]);
      } else {
      sky(T, '#1c2550');
      el('circle', { cx: 880, cy: 90, r: 40, fill: C.cream }, T.bg);
      [[90, 60], [230, 120], [420, 70], [600, 130], [760, 50], [960, 170], [40, 200]].forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 3.5, fill: C.cream }, T.bg));
      paper(T.bg, [['path', { d: 'M-300 330 Q200 280 500 320 Q800 280 1300 320 V800 H-300 Z', fill: '#2a3a4a' }], ['rect', { x: -300, y: 380, width: 1600, height: 400, fill: '#34503f' }]]);
      [[0, 150, 1000, 150, 230], [0, 260, 1000, 260, 330]].forEach(([x1, y1, x2, y2, cy]) => {
        el('path', { d: `M${x1} ${y1} Q500 ${cy} ${x2} ${y2}`, stroke: C.bark, 'stroke-width': 3, fill: 'none' }, T.bg);
        for (let i = 1; i < 10; i++) { const t = i / 10, x = x1 + (x2 - x1) * t, y = (1 - t) * (1 - t) * y1 + 2 * t * (1 - t) * cy + t * t * y2;
          el('circle', { cx: x, cy: y + 14, r: 22, fill: C.amber, opacity: .25 }, T.bg); paper(T.bg, [['rect', { x: x - 10, y: y, width: 20, height: 28, rx: 9, fill: [C.amber, C.persimmon, C.gold][i % 3] }]]); }
      });
      seat([['rooster', 150, 340, .75], ['sheep', 320, 340, .75], ['cat', 680, 340, .75], ['owl', 850, 340, .75],
        ['duck', 100, 520, .95], ['cow', 260, 520, .95], ['pig', 740, 520, .95], ['dog', 900, 520, .95]]);
      }
      KINDS.forEach(k => show(aud[k].parts.instr, 1));
      rabbitReset(); put(rabbit, 420, 480, .95);
      turtleReset(); tp.wearMedal(true); put(turtle, 580, 486, 1.15);
      see([rabbit, turtle], null, 0); // 세로: 물러서지 않고 가운데 주인공 둘부터
    });
    T.finale();
    await say('밤이 되었어요. 숲속 잔치가 열렸어요!');
    const cast = { ...aud, rabbit, turtle };
    const colorOf = k => [C.bean, C.gold, C.persimmon, C.lav][(Object.keys(BAND).indexOf(k)) % 4];
    const hopNote = (k, y = 120) => {
      const a = cast[k]; if (!a) return;
      a.hop(k === 'rabbit' ? 36 : 24, 320);
      if (k === 'turtle') tween(250, t => tp.neck(1 + Math.sin(t * Math.PI) * 1.2));
      noteShape(T, a.x + 30, a.y - (k === 'turtle' || k === 'rabbit' ? 150 : y) * a.scale, colorOf(k));
    };
    const playNote = k => { const [f, ins] = BAND[k]; INSTR[ins](T, f, 0); hopNote(k); };
    /* 모차르트 〈터키 행진곡〉 주제(1783, 공개 곡). 음마다 맡은 친구가 자기 악기로 연주한다 */
    const MARCH = T.parseSong('B4:1 A4:1 G#4:1 A4:1 C5:4 D5:1 C5:1 B4:1 C5:1 E5:4 F5:1 E5:1 D#5:1 E5:1 B5:1 A5:1 G#5:1 A5:1 B5:1 A5:1 G#5:1 A5:1 C6:4');
    const WHO = ['pig', 'pig', 'pig', 'pig', 'dog', 'sheep', 'sheep', 'sheep', 'sheep', 'cat', 'rooster', 'rooster', 'rooster', 'rooster', 'duck', 'duck', 'duck', 'duck', 'rabbit', 'rabbit', 'rabbit', 'rabbit', 'owl'];
    const marchVoice = (n, d, i) => INSTR[BAND[WHO[i]][1]](T, T.hz(n), 0);
    const marchHop = i => hopNote(WHO[i]);
    await say('먼저 들어 봐요! 신나는 행진곡이에요.');
    await T.playMelody(MARCH, { beat: .17, voice: marchVoice, onNote: marchHop });
    await sleep(500);
    // 한 번 톡 하면 나머지는 저절로 함께 연주 (음마다 누르던 followMelody 는 너무 힘들어서 뺌 — 2026-11-01)
    see([cast.pig], [rabbit, turtle], 1000); // 세로: 누를 돼지와 주인공 둘
    await T.ask('이번에는 친구들을 톡톡 눌러서 같이 연주해요!', () => T.tap(cast.pig.pos, { prompt: '이번에는 친구들을 톡톡 눌러서 같이 연주해요!' }));
    await sleep(300);
    bgmDip(7); // 친구들 연주 동안 배경 음악은 비켜 준다
    T.playMelody(MARCH, { beat: .17, voice: marchVoice, onNote: i => { marchHop(i); if (MARCH[i][1] >= 4) ['pig', 'dog', 'rooster', 'turtle', 'owl', 'cat'].forEach(k => cast[k].hop(30, 380)); } });
    if (P()) { await sleep(2400); see([[90, 380]], null, 1400); await sleep(3400); } else await sleep(5800); // 세로: 함께 연주하는 왼쪽 친구들도 보여 준다
    see([rabbit, turtle], null, 1100);
    AudioFX.sfx('cheer', .6);
    T.confetti();
    stopLoops(); stopAmb();
    finaleMusic(); // 맨 끝 축하 음악(stopAmb 뒤에 켠다)
    await say('모두 함께 신나는 잔치를 했답니다.');
    await finaleWait();
    KINDS.forEach(k => show(aud[k].parts.instr, 0));
    bar.remove();
    bgmOff(3);
    return '천천히, 꾸준히, 끝까지!';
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
      const s = w.height / 560, c = api.camera; // 세로(slice): 무대 높이 560이 화면 높이에 맞는다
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
    T.fitTo = async (nodes, { dur = 600, pad = 22, minZ = 1 } = {}) => { // 2026-12-08: 물러서지(전체 축소) 않고 옆으로만
      if (!portrait()) return;
      nodes = [].concat(nodes).filter(inCam); if (!nodes.length) return;
      const b = worldBox(nodes); if (!b) return;
      const vw = api.viewWidth(), c = api.camera, vert = c.z > 1.001; // z ≤ 1이면 세로는 늘 무대 전체가 보인다
      const hx = vw / 2 / c.z, hy = 280 / c.z;
      if (b.x1 - b.x0 + 2 * pad > 2 * hx) return; // 2026-12-08: 화면보다 넓은 상자(배경 그림을 오려 낸 돌멩이처럼 잘림 상자가 무대 전체인 조각)는 옮기지 않는다 — 누르기 전 시점은 동화가 see 로 맞춘다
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

  Tale.mount({ title: '토끼와 거북이', subtitle: '누가 먼저 도착할까?', read: true, run: T => run(portraitGuard(Tale.api)) });
})();
