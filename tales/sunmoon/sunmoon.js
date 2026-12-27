/* 해와 달이 된 오누이 (햇님 달님) — 배경·배우·소품·컷은 페이퍼아트 그림(아래 BG·ART 표), 그림이 없는 것만 임시 도형(그레이박스). 기획: TALES_PLAN.md §1 (3막 15장면)
   원작대로 엄마는 호랑이에게 잡아먹힌다(사용자 결정, 2026-09-29). 단, 먹는 장면은 보여주지 않고
   어둠 속 "어흥!" → 까만 화면 "꿀꺽…" 컷과 내레이션으로만 처리한다.
   호랑이는 헌 줄이 끊어져 수수밭에 엉덩방아 → 혹 달고 산으로 도망. 눈은 늘 동그랗고 순하다. */
(() => {
  const QS = (() => { try { return new URLSearchParams(location.search); } catch (e) { return new URLSearchParams(''); } })();
  const C = { cream: '#F6ECD8', gold: '#D9A94E', persimmon: '#E8703A', bean: '#A93B32', bark: '#6B4A32', pine: '#3F6B4F',
    indigo: '#1F2A56', lav: '#8B7BB8', snow: '#F4F6FA', amber: '#F2B366', ink: '#2E241C', pink: '#E8A0A0', skin: '#F3D2B0',
    stripe: '#4A2F1E', hair: '#3D2B1F', leaf: '#6E9A5B', stone: '#9A9186', night: '#16204a' };

  /* ================= 배경 그림 (페이퍼아트 한 장) =================
     장면마다 한 장(assets/v3w/sm_bg_*.webp)을 무대에 꽉 채워 깐다. 깊이는 그림 속 종이 층이 맡고 무대는 2D.
     값이 null이거나 파일을 못 불러오면 그 장면은 아래 그레이박스 도형으로 그린다.
     - 거의 까맣게 나온 넷은 낮 그림으로 다시 뽑아 밤으로 구웠다 (아래 tree · wellTop · door).
       sm_bg_hill_night_day(셋째 고개)는 쓰지 않는다: 바위가 작아 호랑이가 숨지 못하고, 세 고개가 같은 그림(hill0~2)이라 셋째만 바뀌면 어색하다
     - 세 고개는 바위 모양이 서로 다른 그림(금빛 / 노을 / 밤)이고, 각 그림 속 바위를 호랑이 가림막으로 쓴다(HILL_ROCKS).
     - backyard는 원본이 너무 어두워 밝기를 끌어올려 구웠다 (원본: assets/raw/v3).
     - 마지막 판(방·큰 나무·문)은 다시 뽑은 낮 그림(sm_bg_room2 · tree2 · door2)을 밤빛으로 구웠다 (스크래치 bake4.py · tree2fix.py) */
  const AS = '../../assets/';
  const BG = {
    /* 화려한 다층 재기획(VISUAL_PLAN.md, 2026-10-23): 초가집·세 고개·하늘 나라는 v2, 큰 나무·하늘 동아줄·수수밭은 라이트박스(lb).
       초가·문·감나무 자리와 큰 나무 기둥·가지·우물·초가(TREE_PX)는 옛 그림과 겹쳐 같다. 세 고개의 바위는 새 그림마다 HILL_ROCKS 를 다시 땄다.
       하늘 나라 밤은 구운 밤 그림 대신 코드 남색 장막(판단 1). 수수는 실루엣, 붉은 수숫대는 쓰지 않는다(판단 3) */
    cottage: 'v3w/sm_bg_cottage_v3b.webp',
    kitchen: 'v3w/sm_bg_kitchen.webp',
    hill0: 'v3w/sm_bg_hill_gold_v2.webp',
    hill1: 'v3w/sm_bg_hill_dusk_v2.webp',
    hill2: 'v3w/sm_bg_hill_night_v2.webp',
    room: 'v3w/sm_bg_room2_lamp.webp',  // 방 안 (노란 장판·닫힌 창호지 문·반닫이·이불·등잔) — 낮 그림을 등잔불 밤으로 구움, 그림 속 등잔 불꽃은 지웠다 (코드가 켠다)
    backyard: 'v3w/sm_bg_backyard2_night.webp', // 뒷마당: 초가 모퉁이·돌담·장독대·감나무 (그림 속 달리는 아이 셋을 지우고 달밤으로 구움)
    sky: 'v3w/sm_lb_sky_rope.webp',              // 구름 사이로 빛이 드는 밤하늘 (무대 뒤에 고정, 줄·구름·오누이만 위로 흐른다)
    sorghum: 'v3w/sm_lb_sorghum2.webp', // 수수밭 — 원본은 한낮이라 해 질 녘 보랏빛으로 구움 (줄이 끊어진 건 밤)
    heaven: 'v3w/sm_bg_heaven_v2.webp', heavenNight: null, // 밤 = 같은 그림을 푸른 밤으로 구운 것 (톡 하면 서서히 바뀜)         // 하늘 나라 — 그림 속 해·달은 지웠다 (해님·달님은 오누이 배우). 밤은 코드의 남색 장막
    /* 까맣게 나와 다시 뽑은 낮 그림(assets/raw/v3/*_day.png)을 밤으로 구운 것 (conv: 스크래치 bake_night.py).
       하늘은 푸른 밤, 종이 물건은 달빛 받은 연보라·크림 — 가장 어두운 곳도 남색(#24285a 쯤)까지만 */
    tree: 'v3w/sm_lb_tree_moon.webp',      // 큰 나무(가운데)·돌 우물(왼쪽)·초가(오른쪽) — 그림 속 아이 넷을 지우고 달밤으로 구움
    wellTop: 'v3w/sm_bg_well_top_night.webp', // 우물 속 (위에서 본 돌 우물)
    door: 'v3w/sm_bg_door2_lamp.webp',        // 닫힌 미닫이 창호지 문 (가운데 이음매에 고리) — 등잔불 색
  };
  /* ================= 배우·소품·컷 그림 (페이퍼아트, assets/v3w/sm_*.webp) =================
     null = 쓸 그림이 없어 임시 도형(그레이박스)으로 그린다. 새 파일이 나오면 여기 한 줄만 바꾸면 된다.
     - 엄마·오누이는 가족 사진을 바탕으로 다시 뽑은 새 모습 (2026-10-01): 엄마(분홍 저고리·회색 바지), 오빠(바가지 머리·파란 저고리),
       동생(양갈래·분홍 치마). 이전 모습 그림은 하나도 쓰지 않는다.
     - 오누이 나무 오르기(boy_gecko·girl_gecko): 도마뱀처럼 팔다리를 활짝 벌리고 기둥 앞면에 붙은 뒷모습 (고개를 돌려 얼굴이 보인다).
       오빠·동생이 따로 배우라 한 칸씩 번갈아 '영차' 하며 꼼지락꼼지락 기어오른다
     - 얼굴(boy_face·girl_face): sm_boy·sm_girl에서 머리만 오린 것 — 우물 그림자, 끝 장면 처음(오빠 해·동생 달)
     - 끝 장면: 바꾼 뒤 해님 = sun_girl(해 앞의 동생), 달님 = moon_boy(보름달 앞의 오빠)
     - 참기름 병(oil): 병에 붙어 나온 얼굴(눈·볼)을 지운 것. 동아줄 두 개는 줄 아래 붙어 나온 얼굴 덩어리를 잘라낸 것
     - 다시 뽑은 것: lamp_on / lamp_off(등잔: 얼굴 지우고, 불꽃만 지운 끈 등잔을 따로) · 동아줄 두 개(종이 공예판, 아래 얼굴 덩어리 잘라냄)
     - 못 써서 그레이박스로 두는 것:
       basket(떡에 얼굴, 떡 개수도 5개로 고정 — 엄마 바구니 그림으로 충분) ·
       cut_eye(두 번 다 호랑이 이마에 세 번째 눈) */
  const ART = {
    mom_wave: 'v3w/sm_mom_wave.webp', mom_basket: 'v3w/sm_mom_basket.webp',
    boy: 'v3w/sm_boy.webp', girl: 'v3w/sm_girl.webp', kids_hug: 'v3w/sm_kids_scared.webp', // 덜덜 떨 때: 둘이 껴안고 겁먹은 얼굴 (sm_kids_scared)
    boy_gecko: 'v3w/sm_boy_gecko.webp', girl_gecko: 'v3w/sm_girl_gecko.webp', // 도마뱀처럼 나무 오르기 (뒷모습)
    boy_face: 'v3w/sm_boy_face.webp', girl_face: 'v3w/sm_girl_face.webp',
    tiger: 'v3w/sm_tiger.webp', tiger_full: 'v3w/sm_tiger_full.webp', tiger_scarf: 'v3w/sm_tiger_scarf.webp',
    tiger_axe: 'v3w/sm_tiger_axe.webp', tiger_slip: 'v3w/sm_tiger_slip.webp', tiger_bump: 'v3w/sm_tiger_bump.webp',
    rope_good: 'v3w/sm_rope_good.webp', rope_bad: 'v3w/sm_rope_bad.webp', oil: 'v3w/sm_oil.webp',
    kids_rope: 'v3w/sm_kids_rope.webp', // 새 모습 오누이가 세로 금빛 동아줄을 오른다 (하늘 오르기)
    // 오색꿀떡 (흰 꿀떡 한 장의 명암을 살려 다섯 빛깔로 물들인 것) + 빈 나무 접시
    kkul_white: 'v3w/sm_kkul_white.webp', kkul_pink: 'v3w/sm_kkul_pink.webp', kkul_yellow: 'v3w/sm_kkul_yellow.webp',
    kkul_green: 'v3w/sm_kkul_green.webp', kkul_purple: 'v3w/sm_kkul_purple.webp', plate: 'v3w/sm_plate.webp',
    hand_mom: 'v3w/sm_hand_mom.webp', paw_tiger: 'v3w/sm_paw_tiger.webp', paw_flour: 'v3w/sm_paw_flour.webp', // 문틈 손 고르기
    bucket: 'v3w/sm_bucket.webp', // 두레박 (새끼줄에 매단 나무통)
    lamp_flame: 'v3w/sm_lamp_flame.webp', // 등잔 불꽃만 — 방 그림 속 등잔 심지 위에 켠다
    sun_girl: 'v3w/sm_sun_girl2.webp', moon_boy: 'v3w/sm_moon_boy2.webp', lamp_on: 'v3w/sm_lamp_on.webp', lamp_off: 'v3w/sm_lamp_off.webp',
    basket: null,
    cut_well: null, // sm_cut_well2는 오누이가 우물 옆 땅에 서 있어(나무 위가 아님, 호랑이도 없음) 내레이션과 어긋나 뺌 → jobs_cuts.json의 sm_cut_well3로 다시 뽑아 연결
    cut_snap: 'v3w/sm_cut_snap.webp', cut_eye: null, cut_bump: 'v3w/sm_cut_bump2.webp', // 수수밭 엉덩방아 컷 (옷 없는 호랑이, 땅에 놓인 낡은 줄)
    /* 2026-10-04 코드 도형을 대신하는 새 그림 (jobs_svg.json): 바꾸기 전 해·달 원판, 창호지 구멍 속 털·눈, 하늘 동아줄 출발 자리 나무 꼭대기(가지 위 실루엣 둘은 지움),
       우물 물(위에서 본 우물 한 장을 타원으로 오림), 남은 떡 빈 바구니, 종이 구름 두 빛깔, 귀 배지.
       cut_roar: 해 질 녘으로 나온 「어흥!」 컷을 셋째 고개(밤)에 맞춰 밤으로 굽고 해는 달로 (스크래치 g1).
       안 쓰는 새 그림: sm_cut_bump(엄마 옷 입은 호랑이 — 바로 앞 뚝 컷·수수밭 무대 호랑이는 옷이 없어 튄다), sm_cut_well3(우물 옆에 오빠가 또 서 있고 호랑이가 엄마 옷을 안 입음) */
    sun_plain: 'v3w/sm_sun_plain.webp', moon_plain: 'v3w/sm_moon_plain.webp',
    peek_fur: 'v3w/sm_peek_fur.webp', peek_eye: 'v3w/sm_peek_eye.webp',
    treetop: 'v3w/sm_treetop.webp', well_water: 'v3w/sm_well_water.webp', basket_empty: 'v3w/sm_basket_empty.webp',
    cloud_cream: 'v3w/sm_cloud_cream.webp', cloud_lilac: 'v3w/sm_cloud_lilac.webp', icon_ear: 'v3w/sm_icon_ear.webp',
    cut_roar: 'v3w/sm_cut_roar_night.webp',
    /* 2026-10-29 코드 도형을 대신하는 그림 (jobs_svgfix.json): 창호지 문 호랑이 그림자, 나무 참기름 줄기, 도끼 자국, 어질 별, 배지 원판 */
    tiger_shadow: 'v3w/sm_tiger_shadow.webp', oil_stream: 'v3w/sm_oil_stream.webp',
    axe_mark: 'v3w/sm_axe_mark.webp', dizzy: 'v3w/cm_dizzy_stars.webp', badge_plate: 'v3w/cm_badge_plate.webp',
  };
  const artOK = {};
  const artUrl = k => (ART[k] && artOK[k] !== false ? AS + ART[k] : null);
  /* 배우 그림: 발끝(0,0) 기준 w×h 상자 안에 아래·가운데 맞춤. flip: 그림이 코드가 가정한 쪽(왼쪽)과 반대를 볼 때
     (엔진 face('right')가 좌우를 뒤집으므로, 뒤집지 않은 그림 = 왼쪽을 본다) */
  function sprite(T, g, key, w, h, { flip = false, dx = 0, dy = 0, stretch = false } = {}) {
    const u = artUrl(key); if (!u) return null;
    const wrap = T.el('g', { filter: 'url(#pp)', transform: `translate(${dx} ${dy})${flip ? ' scale(-1 1)' : ''}` }, g);
    T.el('image', { href: u, x: -w / 2, y: -h, width: w, height: h, preserveAspectRatio: stretch ? 'none' : 'xMidYMax meet' }, wrap);
    return wrap;
  }
  /* 여러 자세 그림을 한 배우 안에 겹쳐 두고 하나만 보인다. 없는 자세는 기본(첫 자세)으로. 그림이 하나도 없으면 null */
  function poseArt(T, g, defs) {
    const imgs = {};
    let first = null;
    for (const [k, [key, w, h, o]] of Object.entries(defs)) { const s = sprite(T, g, key, w, h, o); if (s) { imgs[k] = s; first = first || k; } }
    if (!first) return null;
    const pa = { cur: first, has: k => !!imgs[k], el: k => imgs[k] };
    pa.set = k => { if (!imgs[k]) k = first; pa.cur = k; Object.entries(imgs).forEach(([n, s]) => { s.style.display = n === k ? '' : 'none'; }); };
    pa.set(first);
    return pa;
  }
  /* 그림 컷 (없으면 null → 부른 쪽이 임시 컷) */
  /* 문밖 호랑이 그림자 (창호지에 비친 실루엣 그림, 꼬리가 오른쪽 = 오누이 쪽을 본다) */
  function tigerShadow(T, doorArt) {
    const sil = T.el('g', { opacity: .3, transform: doorArt ? 'translate(-88 0)' : '', style: 'pointer-events:none' }, T.bg);
    T.el('image', { href: AS + ART.tiger_shadow, x: 595, y: 185, width: 260, height: 300, transform: 'translate(1450 0) scale(-1 1)' }, sil);
    return sil;
  }
  /* 나무 기둥을 타고 흐르는 참기름 줄기 두 가닥 (clip 상자가 위에서부터 열린다) */
  function oilArt(T, og) {
    const u = AS + ART.oil_stream; // 224×900 — 위쪽 넓은 깔때기는 clip(y 40) 위로 숨기고, 기둥에 맞게 가늘게 늘린다
    const g = T.el('g', { opacity: .88, filter: 'url(#pp)' }, og);
    T.el('image', { href: u, x: 628 - 36, y: -40, width: 72, height: 580, preserveAspectRatio: 'none' }, g);
    T.el('image', { href: u, x: 664 - 28, y: 0, width: 56, height: 440, preserveAspectRatio: 'none', transform: 'translate(1328 0) scale(-1 1)' }, g);
  }
  /* 머리 위 어질 별 (그림 한 장, 가운데 0,0) */
  function dizzyArt(T, p) { T.el('image', { href: AS + ART.dizzy, x: -65, y: -34, width: 130, height: 68, filter: 'url(#pp)' }, p); }
  const cutArt = (T, key, sfx, hold, onShow) => (artUrl(key) ? T.cutImage([{ src: artUrl(key), sfx, hold }], { hold, onShow }) : null);
  /* 동아줄 그림: 줄 끝 한 장(아래)을 그대로 두고, 그 위는 같은 그림의 윗부분(꼬임 주기만큼)을 하늘 끝까지 이어 붙인다.
     ROPE: [그림 폭, 높이, 이어 붙일 윗부분 높이(px, 꼬임 주기의 배수)] */
  const ROPE = { rope_good: [63, 385, 323], rope_bad: [71, 339, 165] };
  let ropeN = 0;
  function ropeArt(T, p, key, cx, bottom, k, top = -3400) {
    const u = artUrl(key); if (!u) return null;
    const [iw, ih, tile] = ROPE[key], w = iw * k, h = ih * k, th = tile * k, y0 = bottom - h;
    const id = 'smRope' + (++ropeN);
    const pat = T.el('pattern', { id, patternUnits: 'userSpaceOnUse', x: cx - w / 2, y: y0, width: w, height: th }, T.el('defs', {}, p));
    T.el('image', { href: u, x: 0, y: 0, width: w, height: h, preserveAspectRatio: 'none' }, pat);
    const g = T.el('g', { filter: 'url(#pp)' }, p);
    T.el('rect', { x: cx - w / 2, y: top, width: w, height: y0 - top + 1, fill: `url(#${id})` }, g);
    T.el('image', { href: u, x: cx - w / 2, y: y0, width: w, height: h, preserveAspectRatio: 'none' }, g);
    return g;
  }
  /* 크기 (무대 단위, 배우 scale 1): 자세가 바뀌어도 머리 크기가 튀지 않게 그림마다 맞춘 값 */
  const SZ = {
    /* 2026-10-20 크기 일관성: mom_basket 몸 높이가 wave의 약 75%였다(같은 1.0 배율에서 엄마가 줄어 보임) → 몸 높이 238로 맞춤 (바구니 자리 비율은 그대로) */
    mom_wave: [125, 240], mom_basket: [151, 240],
    boy: [71, 112], girl: [89, 140], kids_hug: [112, 131], boy_gecko: [100, 133], girl_gecko: [90, 119], kids_rope: [103, 164],
    // tiger_scarf = 엄마 옷(분홍 저고리·회색 치마) 입은 호랑이 (이름만 그대로)
    tiger: [150, 186], tiger_full: [192, 196], tiger_scarf: [175, 216], tiger_axe: [159, 196], tiger_slip: [192, 225], tiger_bump: [176, 203],
  };
  /* 나무 오르기 그림: 지운 기둥 가운데가 그림 폭의 어디였는지 (conv 결과) → 발끝 x=0이 기둥(줄) 가운데 */
  const ROPE_GAP = 128; // 줄·나무를 오를 때 동생 발끝이 오빠 발끝보다 이만큼 아래 (둘이 한 장인 그림은 이만큼 내려 단다)
  const bgOK = {};
  const bgUrl = k => (BG[k] && bgOK[k] !== false ? AS + BG[k] : null);
  /* 무대 꽉 채우기: 1000×560을 덮고 가장자리를 조금 더 덮는다 (그림 비율 1760:992 그대로) */
  const FULL = { x: -40, y: -24, w: 1080, h: 1080 * 992 / 1760 };
  const place = (T, p, u, box, attrs = {}) =>
    T.el('image', { href: u, x: box.x, y: box.y, width: box.w, height: box.h, preserveAspectRatio: 'none', ...attrs }, p);
  function bgImage(T, p, k, { flip = false, back = '#1a120c' } = {}) {
    const u = bgUrl(k); if (!u) return null;
    T.el('rect', { x: -1400, y: -1400, width: 3800, height: 3400, fill: back }, p);
    const g = T.el('g', flip ? { transform: 'matrix(-1,0,0,1,1000,0)' } : {}, p);
    place(T, g, u, FULL);
    if (p === T.bg) dress(T, k);
    return g;
  }
  /* 층 소품(sm_layer_*, 누름 없음): 폭/높이. 중간 층은 T.bg(배우 뒤), 앞 가림 층은 T.fx(배우 위). (cx, y) = 가운데·발끝, top 이면 윗변.
     앞 소품은 세로 화면 가운데(285~715) 밖 */
  const LASP = { pampas_front: 1.0217, maple_branch: .9667, chrysanthemum_mid: 3.8793, sorghum_front: .885, sil_pine: 1.0517 };
  const still = T => T.reading && T.reading() && T.readInstant && T.readInstant();
  function layer(T, k, cx, y, h, { front = false, flip = false, top = false } = {}) {
    const w = h * LASP[k], g = T.el('g', { style: 'pointer-events:none' }, front ? T.fx : T.bg);
    const inner = T.el('g', { filter: 'url(#pp)' }, g);
    if (flip) g.setAttribute('transform', `translate(${2 * cx},0) scale(-1,1)`);
    T.el('image', { href: AS + 'v3w/sm_layer_' + k + '.webp', x: cx - w / 2, y: top ? y : y - h, width: w, height: h, preserveAspectRatio: 'none' }, inner);
    inner.style.transformBox = 'fill-box'; inner.style.transformOrigin = top ? '50% 0%' : '50% 100%';
    return inner;
  }
  const sway = (T, g, deg, ms, delay = 0) => { if (!still(T)) g.animate([{ rotate: `${-deg}deg` }, { rotate: `${deg}deg` }, { rotate: `${-deg}deg` }], { duration: ms, delay, iterations: Infinity, easing: 'ease-in-out' }); return g; };
  function dress(T, k) {
    if (k === 'cottage') {
      [250, 750].forEach((x, i) => layer(T, 'chrysanthemum_mid', x, 590, 62, { flip: !!i }));
      sway(T, layer(T, 'maple_branch', 60, -24, 180, { front: true, top: true, flip: true }), 1, 8000);
    }
    if (k === 'hill0' || k === 'hill1' || k === 'hill2') {   // 바위(오른쪽)는 그림을 뒤집어 쓴다 → 억새는 양 끝 아래, 단풍 가지는 왼쪽 위만
      sway(T, layer(T, 'pampas_front', 30, 600, 130, { front: true }), 1.2, 6000);
      sway(T, layer(T, 'pampas_front', 985, 600, 130, { front: true, flip: true }), 1.2, 6000, 1500);
      if (k !== 'hill2') sway(T, layer(T, 'maple_branch', 50, -24, 180, { front: true, top: true, flip: true }), 1, 8000);
    }
    if (k === 'sorghum') {
      sway(T, layer(T, 'sorghum_front', 40, 600, 170, { front: true }), 1.5, 5000);
      sway(T, layer(T, 'sorghum_front', 965, 600, 170, { front: true, flip: true }), 1.5, 5000, 1200);
    }
    if (k === 'heaven') [250, 750].forEach((x, i) => layer(T, 'chrysanthemum_mid', x, 590, 56, { flip: !!i }));
    if (k === 'tree') {   // 달밤 큰 나무 라이트박스: 위 모서리 실루엣 소나무 가지
      sway(T, layer(T, 'sil_pine', 40, -30, 200, { front: true, top: true }), 1, 9000);
      sway(T, layer(T, 'sil_pine', 960, -30, 200, { front: true, top: true, flip: true }), 1, 9000, 2000);
    }
  }
  /* 같은 그림을 한 번 더, 모양(poly: 원본 1760×992 픽셀 좌표)대로 오려서 배우 앞에 둔다 = 그림 속 바위·장독 뒤에 숨기 */
  let clipN = 0;
  function bgCutout(T, p, u, box, poly, attrs = {}) {
    const id = 'smCut' + (++clipN), k = box.w / 1760;
    const cp = T.el('clipPath', { id }, p);
    T.el('polygon', { points: poly.map(([x, y]) => `${(box.x + x * k).toFixed(1)},${(box.y + y * k).toFixed(1)}`).join(' ') }, cp);
    const g = T.el('g', attrs, p);
    place(T, g, u, box, { 'clip-path': `url(#${id})` });
    return g;
  }
  /* 고개 그림(sm_bg_hill_dusk, 좌우 뒤집어 쓴다) 속 큰 바위 + 그 아래 땅 (원본 픽셀) */
  /* 닫힌 창호지 문 그림(BG.door, 1760×992): 가운데 이음매(고리)가 무대 x≈500. 들여다보기 장면은 오른쪽 문짝 창호지 가운데(원본 1050,330)를 가까이 */
  const DOOR_PEEK = (() => { const u = 1080 / 1760 * 2.4; return { x: 500 - 1050 * u, y: 300 - 330 * u, w: 1760 * u, h: 992 * u }; })();
  /* 큰 나무 그림(BG.tree, 1760×992) 속 자리 (원본 픽셀): 기둥 가운데·땅, 오른쪽 굵은 가지 윗면(오누이 자리), 기둥 가운데쯤, 달빛 */
  const TREE_PX = { trunk: [770, 690], branch: [1010, 305], trunkMid: [760, 520], moon: [1556, 112] };
  function treeArt(T, p, s, [px, py], [ax, ay]) {
    const u = bgUrl('tree'); if (!u) return null;
    const x = ax - px * s, y = ay - py * s;
    T.el('rect', { x: -1400, y: -1400, width: 5600, height: 3400, fill: '#34427f' }, p);   // 그림 밖: 위 하늘색
    T.el('rect', { x: -1400, y: y + 940 * s, width: 5600, height: 3400, fill: '#464c75' }, p); // 아래 땅색
    place(T, p, u, { x, y, w: 1760 * s, h: 992 * s });
    return { at: ([qx, qy]) => [x + qx * s, y + qy * s] };
  }
  /* 세 고개 그림마다 바위 모양이 달라 하나씩 (원본 픽셀, 좌우 뒤집기 전). 바위 아래 땅 끝까지 오려 호랑이 발이 안 보이게 */
  const HILL_ROCKS = [   // v2 그림(2026-10-23)에서 다시 땀
    [[35, 600], [60, 530], [150, 455], [250, 425], [300, 410], [380, 404], [440, 430], [500, 470], [525, 520], [550, 590], [600, 630], [640, 660], [650, 700], [650, 1060], [35, 1060]],
    [[80, 620], [100, 560], [160, 500], [250, 440], [300, 420], [380, 410], [440, 430], [495, 470], [530, 540], [555, 600], [620, 640], [665, 665], [670, 710], [670, 1060], [80, 1060]],
    [[45, 590], [70, 540], [130, 500], [290, 425], [390, 420], [450, 480], [500, 560], [530, 600], [600, 640], [650, 660], [660, 700], [660, 1060], [45, 1060]],
  ];

  /* ================= 작은 도우미 ================= */
  const origin = (n, x, y) => { n.style.transformBox = 'view-box'; n.style.transformOrigin = `${x}px ${y}px`; return n; };
  /* 세로·가로로 긴 세트를 움직이는 로컬 카메라 (엔진 camTo는 0..560 상자에 묶여 있어서) */
  function mkView(T, parent) {
    const g = T.el('g', {}, parent);
    origin(g, 0, 0);
    const tf = (cx, cy, z) => `translate(500px,280px) scale(${z}) translate(${-cx}px,${-cy}px)`;
    let cur = tf(500, 280, 1);
    g.style.transform = cur;
    g.__v = { cx: 500, cy: 280, z: 1 };   // 지금 향하는 자리 — 세로 시점(see)이 이 판 안 인물의 무대 자리를 셈할 때 쓴다
    g.to = async (cx, cy, z = 1, dur = 800) => {
      g.__v = { cx, cy, z };
      const to = tf(cx, cy, z);
      if (dur) await T.anim(g, [{ transform: cur }, { transform: to }], { duration: dur, easing: 'cubic-bezier(.35,0,.25,1)' });
      g.style.transform = to; cur = to;
    };
    return g;
  }
  const waveArm = (T, arm) => T.anim(arm, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-150deg)' }, { transform: 'rotate(-115deg)' },
    { transform: 'rotate(-150deg)' }, { transform: 'rotate(-115deg)' }, { transform: 'rotate(0deg)' }], 1100);
  const tremble = a => a.body.animate([{ translate: '0 0' }, { translate: '3px 0' }, { translate: '-3px 0' }], { duration: 110, iterations: Infinity });

  /* 소리 (동화 전용) */
  const momVoice = T => [659, 784, 880, 784, 659].forEach((f, i) => T.tone(f, .26, { type: 'sine', vol: .16, when: i * .17 }));
  const tigerVoice = T => { T.tone([130, 92], .5, { type: 'sawtooth', vol: .13 }); T.tone([170, 110], .4, { type: 'square', vol: .06, when: .35 }); T.tone([140, 88], .6, { type: 'sawtooth', vol: .13, when: .62 }); };
  const giggle = T => [880, 1046, 880, 1175, 988, 1318].forEach((f, i) => T.tone([f, f * 1.12], .08, { type: 'triangle', vol: .15, when: i * .1 }));
  const creak = T => AudioFX.sfx('creak') || (() => { T.tone([230, 160], .5, { type: 'sawtooth', vol: .08 }); T.tone([170, 250], .45, { type: 'sawtooth', vol: .06, when: .45 }); })();
  const kok = T => AudioFX.sfx('chop') || (() => { T.tone([1300, 800], .06, { type: 'square', vol: .12 }); T.tone([500, 300], .08, { type: 'triangle', vol: .12, when: .04 }); })();
  const yeongcha = (T, i) => T.tone([300 + i * 50, 520 + i * 50], .18, { type: 'triangle', vol: .16 });
  /* 말풍선 없는 소리 대사 (컷신 속 외침): narration.js의 VOICE_LINES */
  const cutVoice = (k, delay = 300) => { const u = Narrator.voiceLine(k); return u && setTimeout(() => AudioFX.voice(u), delay); };

  /* ================= 캐릭터 (임시 도형) ================= */
  /* 떡: 그림이면 흰 떡(분홍 꽃)·분홍 떡(초록 잎)을 i로 번갈아. (x,y)가 떡 가운데, 폭 26·s — 세기 쉽게 늘 떡 사이가 떨어지게 놓는다 */
  const KKUL = ['kkul_white', 'kkul_pink', 'kkul_yellow', 'kkul_green', 'kkul_purple'];
  function drawCake(T, p, x, y, s = 1, i = 0) {
    const k = KKUL[((i % 5) + 5) % 5], u = artUrl(k);
    if (u) {
      // 오색꿀떡: 폭 26·s (옛 떡 자리 그대로라 줄 간격·개수가 바뀌지 않는다), 둥근 꿀떡 비율 1.27
      const w = 26 * s, h = w / 1.274, g = T.el('g', { filter: 'url(#pp)' }, p);
      T.el('image', { href: u, x: x - w / 2, y: y - h / 2, width: w, height: h }, g);
      return g;
    }
    return T.paper(p, [['rect', { x: x - 12 * s, y: y - 8 * s, width: 24 * s, height: 16 * s, rx: 7 * s, fill: C.snow }],
      ['circle', { cx: x, cy: y - 1 * s, r: 3.5 * s, fill: C.pink }]]);
  }
  const cakeSpot = i => [-30 + 15 * i, -30 - (i % 2) * 9];

  function drawMom(T, g0, { basket = false } = {}) {
    const { el, paper } = T, P = {};
    const g = el('g', {}, g0); // 임시 도형 (그림이 있으면 숨긴다)
    paper(g, [
      ['path', { d: 'M-42 -112 L42 -112 L64 0 L-64 0 Z', fill: C.lav }],
      ['rect', { x: -54, y: -152, width: 18, height: 58, rx: 9, fill: C.cream }],
      ['circle', { cx: -45, cy: -94, r: 9, fill: C.skin }],
      ['rect', { x: -40, y: -158, width: 80, height: 54, rx: 16, fill: C.cream }],
      ['path', { d: 'M-2 -142 L-22 -118 M-2 -142 L12 -112', stroke: C.bean, 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }],
    ]);
    P.head = origin(el('g', {}, g), 0, -156);
    paper(P.head, [
      ['circle', { cx: 0, cy: -186, r: 32, fill: C.skin }],
      ['path', { d: 'M-33 -188 Q-32 -224 0 -224 Q32 -224 33 -188 Q20 -206 0 -206 Q-20 -206 -33 -188 Z', fill: C.hair }],
      ['circle', { cx: 30, cy: -210, r: 11, fill: C.hair }],
      ['circle', { cx: -11, cy: -186, r: 3.8, fill: C.ink }], ['circle', { cx: 11, cy: -186, r: 3.8, fill: C.ink }],
      ['circle', { cx: -19, cy: -175, r: 5.5, fill: C.pink, opacity: .85 }], ['circle', { cx: 19, cy: -175, r: 5.5, fill: C.pink, opacity: .85 }],
    ]);
    P.mouth = el('path', { d: 'M-8 -172 Q0 -166 8 -172', stroke: C.ink, 'stroke-width': 2.5, fill: 'none', 'stroke-linecap': 'round' }, P.head);
    P.smile = () => P.mouth.setAttribute('d', 'M-11 -174 Q0 -160 11 -174');
    P.scarf = paper(P.head, [['path', { d: 'M-37 -192 Q0 -240 37 -192 L39 -182 Q0 -218 -39 -182 Z', fill: C.snow }], ['path', { d: 'M32 -192 L54 -170 L40 -166 Z', fill: C.snow }]]);
    P.basket = el('g', { transform: 'translate(62,-96)', opacity: basket ? 1 : 0 }, g);
    el('rect', { x: -72, y: -84, width: 144, height: 116, fill: 'transparent' }, P.basket); // 누르기 쉬운 넓은 자리
    paper(P.basket, [['path', { d: 'M-40 -26 Q0 -84 40 -26', stroke: C.bark, 'stroke-width': 6, fill: 'none' }]]);
    P.cakes = [0, 1, 2, 3, 4].map(i => { const [x, y] = cakeSpot(i); const c = drawCake(T, P.basket, x, y); c.setAttribute('opacity', 0); return c; });
    paper(P.basket, [['path', { d: 'M-46 -28 H46 L36 12 H-36 Z', fill: C.gold }], ['path', { d: 'M-40 -14 H40 M-38 -2 H38', stroke: '#B88A3A', 'stroke-width': 3 }]]);
    P.setCakes = n => P.cakes.forEach((c, i) => c.setAttribute('opacity', i < n ? 1 : 0));
    P.arm = origin(paper(g, [['rect', { x: 36, y: -152, width: 18, height: 58, rx: 9, fill: C.cream }], ['circle', { cx: 45, cy: -94, r: 9, fill: C.skin }]]), 45, -146);
    /* 그림: 손 흔드는 엄마(정면) / 떡 바구니 든 엄마(그림은 오른쪽을 봄 → 뒤집어 넣는다).
       바구니 그림에는 떡이 늘 담겨 있어서 떡 칸(setCakes)은 임시 도형에서만 보인다 */
    P.art = poseArt(T, g0, { wave: ['mom_wave', ...SZ.mom_wave], basket: ['mom_basket', ...SZ.mom_basket, { flip: true }] });
    P.basketAt = [62, -96]; // 떡이 날아가 닿는 바구니 자리 (발끝 기준)
    P.holdBasket = on => { P.basket.setAttribute('opacity', on ? 1 : 0); if (P.art) P.art.set(on ? 'basket' : 'wave'); };
    if (P.art) {
      g.style.display = 'none';
      P.basketAt = [-SZ.mom_basket[0] * (.75 - .5), -SZ.mom_basket[1] * (1 - .60)]; // 그림 속 바구니 가운데 (뒤집힌 그림)
      P.arm = el('g', {}, g0); // 팔 흔들기는 그림에 없음 → 빈 그룹 (wave()가 몸을 살랑)
      P.holdBasket(basket);
    }
    return P;
  }
  /* 손 흔들기: 임시 도형은 팔을 돌리고, 그림은 몸을 살랑 */
  const wave = (T, a) => (a.P.art ? a.wiggle(5, 900) : waveArm(T, a.P.arm));

  function drawKid(T, g0, girl) {
    const { el, paper } = T, P = {};
    const g = el('g', {}, g0); // 임시 도형 (그림이 있으면 숨긴다)
    const top = girl ? C.pink : C.gold;
    if (girl) paper(g, [['path', { d: 'M-30 -66 L30 -66 L40 0 L-40 0 Z', fill: C.lav }]]);
    else paper(g, [['rect', { x: -26, y: -54, width: 22, height: 54, rx: 8, fill: C.cream }], ['rect', { x: 4, y: -54, width: 22, height: 54, rx: 8, fill: C.cream }],
      ['ellipse', { cx: -15, cy: -3, rx: 14, ry: 6, fill: C.bark }], ['ellipse', { cx: 15, cy: -3, rx: 14, ry: 6, fill: C.bark }]]);
    paper(g, [['rect', { x: -30, y: -98, width: 60, height: 48, rx: 14, fill: top }], ['rect', { x: -42, y: -94, width: 14, height: 42, rx: 7, fill: top }],
      ['circle', { cx: -35, cy: -52, r: 7, fill: C.skin }]]);
    P.head = origin(el('g', {}, g), 0, -98);
    drawKidFace(T, P.head, girl, 0, -126, 1);
    P.arm = origin(paper(g, [['rect', { x: 28, y: -94, width: 14, height: 42, rx: 7, fill: top }], ['circle', { cx: 35, cy: -52, r: 7, fill: C.skin }]]), 35, -90);
    /* 그림: 서서 손 흔들기(정면) / 나무·줄 오르기 / 꼭 껴안기(오빠 배우에 둘이 함께 — 그동안 동생 배우는 숨긴다) */
    const k = girl ? 'girl' : 'boy';
    const g2 = k + '_gecko';
    const defs = { stand: [k, ...SZ[k]], climb: [g2, ...SZ[g2]] }; // climb: 도마뱀처럼 기둥에 붙은 뒷모습 (각자 따로)
    if (!girl) {
      defs.hug = ['kids_hug', ...SZ.kids_hug, { dx: -55 }];
      // 줄 오르기: 둘이 한 장 (오빠 배우에). 그림 아래끝 = 동생 발끝 (오빠 발끝보다 ROPE_GAP 아래), 줄 가운데가 x=0
      defs.rope = ['kids_rope', ...SZ.kids_rope, { dx: SZ.kids_rope[0] * (.5 - .492), dy: ROPE_GAP }];
    }
    P.art = poseArt(T, g0, defs);
    P.pose = pk => {
      if (!P.art) return;
      if (pk === 'rope' && !artUrl('kids_rope')) pk = 'climb'; // 둘이 함께 오르는 그림이 없으면 따로따로 오르기 자세
      if (girl && (pk === 'hug' || pk === 'rope')) { g0.style.visibility = 'hidden'; return; }
      g0.style.visibility = '';
      P.art.set(pk);
    };
    if (P.art) { g.style.display = 'none'; P.arm = el('g', {}, g0); }
    return P;
  }
  /* 얼굴만 (해·달 얼굴, 우물 그림자에도 쓴다) */
  function drawKidFace(T, p, girl, cx, cy, s) {
    const f = T.el('g', { transform: `translate(${cx},${cy}) scale(${s})` }, p);
    /* 그림 얼굴 (서 있는 그림에서 머리만 오린 것): 얼굴 가운데가 (0,0) 쯤 오게 */
    const fu = artUrl(girl ? 'girl_face' : 'boy_face');
    if (fu) {
      const [w, h, y] = girl ? [93, 64, -44] : [73, 68, -46];
      T.el('image', { href: fu, x: -w / 2, y, width: w, height: h, filter: 'url(#pp)' }, f);
      return f;
    }
    const shapes = [
      ['circle', { cx: 0, cy: 0, r: 30, fill: C.skin }],
      ['path', { d: 'M-31 -2 Q-30 -34 0 -34 Q30 -34 31 -2 Q16 -18 0 -16 Q-16 -18 -31 -2 Z', fill: C.hair }],
      ['circle', { cx: -10, cy: 0, r: 3.8, fill: C.ink }], ['circle', { cx: 10, cy: 0, r: 3.8, fill: C.ink }],
      ['circle', { cx: -18, cy: 10, r: 5, fill: C.pink, opacity: .85 }], ['circle', { cx: 18, cy: 10, r: 5, fill: C.pink, opacity: .85 }],
      ['path', { d: 'M-7 13 Q0 19 7 13', stroke: C.ink, 'stroke-width': 2.5, fill: 'none', 'stroke-linecap': 'round' }],
    ];
    if (girl) shapes.splice(2, 0, ['circle', { cx: -32, cy: 4, r: 10, fill: C.hair }], ['circle', { cx: 32, cy: 4, r: 10, fill: C.hair }],
      ['rect', { x: -38, y: 12, width: 12, height: 6, rx: 3, fill: C.bean }], ['rect', { x: 26, y: 12, width: 12, height: 6, rx: 3, fill: C.bean }]);
    else shapes.splice(2, 0, ['circle', { cx: 0, cy: -36, r: 8, fill: C.hair }]);
    T.paper(f, shapes);
    return f;
  }

  /* 호랑이: 감빛 통통한 아기 호랑이, 짙은 갈색 줄무늬 조각, 크림 주둥이, 동그란 큰 눈, 분홍 볼 */
  function drawTiger(T, g0) {
    const { el, paper } = T, P = {};
    const g = el('g', {}, g0); // 임시 도형 (그림이 있으면 숨긴다)
    P.tail = paper(g, [['path', { d: 'M48 -40 Q110 -40 104 -100 Q100 -128 118 -140', stroke: C.persimmon, 'stroke-width': 16, fill: 'none', 'stroke-linecap': 'round' }],
      ['circle', { cx: 118, cy: -140, r: 10, fill: C.stripe }]]);
    paper(g, [['ellipse', { cx: -30, cy: -14, rx: 25, ry: 16, fill: C.persimmon }], ['ellipse', { cx: 30, cy: -14, rx: 25, ry: 16, fill: C.persimmon }]]);
    P.torso = origin(paper(g, [
      ['ellipse', { cx: 0, cy: -72, rx: 58, ry: 64, fill: C.persimmon }],
      ['ellipse', { cx: 0, cy: -64, rx: 36, ry: 44, fill: C.cream }],
      ...[[-1, -92], [1, -92], [-1, -58], [1, -58]].map(([s, y]) => ['path', { d: `M${s * 58} ${y} L${s * 38} ${y + 6} L${s * 56} ${y + 14} Z`, fill: C.stripe }]),
    ]), 0, -10);
    P.torso.style.transition = 'transform .5s cubic-bezier(.3,1.7,.5,1)';
    P.setBelly = n => { P.torso.style.transform = `scale(${1 + .17 * n},${1 + .07 * n})`; };
    P.axe = origin(el('g', { opacity: 0 }, g), 56, -80);
    paper(P.axe, [['rect', { x: 50, y: -176, width: 12, height: 104, rx: 5, fill: C.bark }], ['path', { d: 'M62 -176 L96 -186 Q104 -160 96 -136 L62 -146 Z', fill: '#B9B4AC' }]]);
    paper(g, [['ellipse', { cx: -54, cy: -88, rx: 15, ry: 23, fill: C.persimmon }], ['ellipse', { cx: 54, cy: -88, rx: 15, ry: 23, fill: C.persimmon }]]);
    P.head = origin(el('g', {}, g), 0, -120);
    paper(P.head, [
      ['circle', { cx: -44, cy: -214, r: 19, fill: C.persimmon }], ['circle', { cx: -44, cy: -214, r: 9, fill: C.pink }],
      ['circle', { cx: 44, cy: -214, r: 19, fill: C.persimmon }], ['circle', { cx: 44, cy: -214, r: 9, fill: C.pink }],
      ['ellipse', { cx: 0, cy: -168, rx: 66, ry: 58, fill: C.persimmon }],
      ['path', { d: 'M-14 -225 L0 -198 L14 -225 Z', fill: C.stripe }],
      ['path', { d: 'M-66 -178 L-44 -171 L-66 -162 Z', fill: C.stripe }], ['path', { d: 'M66 -178 L44 -171 L66 -162 Z', fill: C.stripe }],
      ['ellipse', { cx: 0, cy: -144, rx: 36, ry: 24, fill: C.cream }],
      ['circle', { cx: -24, cy: -180, r: 16, fill: '#fff' }], ['circle', { cx: 24, cy: -180, r: 16, fill: '#fff' }],
      ['circle', { cx: -24, cy: -179, r: 10, fill: C.ink }], ['circle', { cx: 24, cy: -179, r: 10, fill: C.ink }],
      ['circle', { cx: -20, cy: -183, r: 3.8, fill: '#fff' }], ['circle', { cx: 28, cy: -183, r: 3.8, fill: '#fff' }],
      ['path', { d: 'M-9 -156 Q0 -147 9 -156 Q0 -162 -9 -156 Z', fill: C.stripe }],
      ['circle', { cx: -42, cy: -150, r: 9, fill: C.pink, opacity: .9 }], ['circle', { cx: 42, cy: -150, r: 9, fill: C.pink, opacity: .9 }],
    ]);
    P.mouth = el('path', { d: 'M-12 -140 Q-6 -133 0 -140 Q6 -133 12 -140', stroke: C.ink, 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }, P.head);
    P.oMouth = () => P.mouth.setAttribute('d', 'M-7 -138 A7 8 0 1 0 7 -138 A7 8 0 1 0 -7 -138');
    // 엄마 옷 (분홍 저고리 + 회색 치마) — 이름은 scarf 그대로. 수건(머릿수건)은 이제 없다. 배와 함께 불어나게 몸통 안에
    P.scarf = paper(P.torso, [['path', { d: 'M-54 -40 Q-60 -4 -50 0 H50 Q60 -4 54 -40 Z', fill: '#6B6A70' }],
      ['path', { d: 'M-50 -118 Q0 -136 50 -118 L58 -44 H-58 Z', fill: '#F2B5B5' }], ['path', { d: 'M-4 -116 L-26 -70 M-4 -116 L14 -62', stroke: '#B03A5B', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' }]]);
    P.scarf.setAttribute('opacity', 0);
    P.bump = paper(P.head, [['circle', { cx: 16, cy: -226, r: 15, fill: '#F2A07A' }], ['path', { d: 'M8 -232 Q16 -240 24 -232', stroke: '#fff', 'stroke-width': 3, fill: 'none' }]]);
    P.bump.setAttribute('opacity', 0);
    /* 차림·자세: 코드가 호랑이 모습을 바꾸는 자리(엄마 옷 입기·도끼·미끄러짐·혹)에서 그림도 바뀐다.
       wear(k[, on]): 'scarf' | 'axe' | 'bump' — 임시 도형은 조각을 보이고, 그림은 자세를 고른다 */
    const st = { scarf: 0, axe: 0, bump: 0, slip: 0, belly: 1 };
    P.art = poseArt(T, g0, {
      stand: ['tiger', ...SZ.tiger], full: ['tiger_full', ...SZ.tiger_full], scarf: ['tiger_scarf', ...SZ.tiger_scarf],
      axe: ['tiger_axe', ...SZ.tiger_axe, { flip: true }], slip: ['tiger_slip', ...SZ.tiger_slip], bump: ['tiger_bump', ...SZ.tiger_bump],
    });
    const upd = () => {
      if (!P.art) return;
      const k = st.bump ? 'bump' : st.slip ? 'slip' : st.axe ? 'axe' : st.scarf ? 'scarf' : st.belly >= 3.3 ? 'full' : 'stand';
      P.art.set(k);
      // 떡을 먹을수록 선 그림을 옆으로 조금씩 불린다 (다 먹으면 배 볼록 그림으로)
      const e = P.art.el('stand');
      if (e) e.style.transform = k === 'stand' ? `scaleX(${(1 + .06 * (st.belly - 1)).toFixed(3)})` : '';
    };
    const part = { scarf: P.scarf, axe: P.axe, bump: P.bump };
    P.wear = (k, on = true) => { st[k] = on ? 1 : 0; part[k].setAttribute('opacity', on ? 1 : 0); upd(); };
    P.slip = on => { st.slip = on ? 1 : 0; upd(); };
    const setBelly0 = P.setBelly;
    P.setBelly = n => { setBelly0(n); st.belly = n; upd(); };
    /* 도끼 찍기: 임시 도형은 도끼를 휘두르고, 그림은 몸째 살짝 */
    P.chop = () => (P.art ? T.anim(P.art.el(P.art.cur), [{ rotate: '0deg' }, { rotate: '-7deg' }, { rotate: '0deg' }], 360)
      : T.anim(P.axe, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-40deg)' }, { transform: 'rotate(0deg)' }], 360));
    if (P.art) { g.style.display = 'none'; upd(); }
    return P;
  }
  const mk = (T, p, x, y, draw, s = 1, opt) => { let P; const a = T.actor(p, x, y, g => { P = draw(T, g, opt); }, { scale: s }); a.P = P; return a; };
  const mkMom = (T, p, x, y, s, opt) => mk(T, p, x, y, drawMom, s, opt);
  /* 오누이는 배경(엄마·집·나무)에 비해 작아 보여서 늘 KID 배로 키운다 — 배치 크기(scale)를 만드는 곳과 setScale 에서 한꺼번에 */
  const KID = 1.6;
  /* 2026-10-20 크기 일관성: 동생(누이)은 오빠보다 어리므로 키가 오빠보다 크면 안 된다. 그림 높이를 재면 동생이 약 12% 컸다 → 동생만 0.8배 */
  const GIRL_K = .8;
  const mkKid = (T, p, x, y, s, girl) => { const k = KID * (girl ? GIRL_K : 1); const a = mk(T, p, x, y, drawKid, s * k, girl); const ss = a.setScale; a.setScale = v => ss(v * k); return a; };
  const mkBoy = (T, p, x, y, s = 1) => mkKid(T, p, x, y, s, false);
  const mkGirl = (T, p, x, y, s = .9) => mkKid(T, p, x, y, s, true);
  const TIGERS = []; // 대사 연출용: 장면마다 새로 만든 호랑이 배우 (가장 최근에 무대에 있는 호랑이가 말한다)
  const mkTiger = (T, p, x, y, s = 1) => { const a = mk(T, p, x, y, drawTiger, s); TIGERS.push(a); return a; };

  function drawHouse(T, p, x, y, s = 1) {
    const g = T.el('g', { transform: `translate(${x},${y}) scale(${s})` }, p);
    T.paper(g, [
      ['rect', { x: -190, y: -20, width: 380, height: 26, fill: C.stone }],
      ['rect', { x: -160, y: -180, width: 320, height: 162, fill: '#EAD9B4' }],
      ...[-160, -8, 146].map(x0 => ['rect', { x: x0, y: -180, width: 14, height: 162, fill: C.bark }]),
      ['rect', { x: -125, y: -150, width: 84, height: 130, fill: C.cream, stroke: C.bark, 'stroke-width': 5 }],
      ['path', { d: 'M-83 -150 V-20 M-125 -108 H-41 M-125 -64 H-41', stroke: C.bark, 'stroke-width': 3 }],
      ['rect', { x: 36, y: -142, width: 84, height: 70, fill: C.cream, stroke: C.bark, 'stroke-width': 5 }],
      ['path', { d: 'M-222 -168 Q-200 -292 0 -302 Q200 -292 222 -168 Q0 -148 -222 -168 Z', fill: C.gold }],
      ['path', { d: 'M-150 -252 Q0 -278 150 -252 M-190 -210 Q0 -232 190 -210', stroke: '#B88A3A', 'stroke-width': 6, fill: 'none' }],
    ]);
    return g;
  }

  /* 화면 고정 배지 (카메라 영향 없음) */
  function badge(T, x, y, r, drawIcon) {
    const g = T.el('g', { transform: `translate(${x},${y})` }, document.getElementById('stage'));
    T.el('image', { href: AS + ART.badge_plate, x: -r - 4, y: -r - 4, width: 2 * r + 8, height: 2 * r + 8, filter: 'url(#pp)' }, g); // 크림 원판 + 금테 (그림)
    drawIcon(g);
    g.style.transformBox = 'fill-box'; g.style.transformOrigin = 'center';
    return g;
  }

  /* ================= 배경 ================= */
  function sky(T, p, fill, extra = {}) { return T.el('rect', { x: -1400, y: -1400, width: 5600, height: 3400, fill, ...extra }, p); }
  /* 2026-10-28 사용자 결정(§7-1 빛 예외): 하늘 꼭대기(하늘나라) 빛. 옛 단색 원(앰버 .5 둘, 크림 .8 하나)을 가운데가 밝고 바깥으로 투명해지는 방사형으로 */
  let skyGlowN = 0;
  function skyGlow(T, p) {
    const g = T.el('g', { style: 'pointer-events:none' }, p);
    [[-60, -2640, 360, C.amber, .5], [1060, -2640, 360, C.amber, .5], [500, -2720, 420, '#FBE7B0', .85]].forEach(([cx, cy, r, c, a]) => {
      const id = 'smSky' + (++skyGlowN), rg = T.el('radialGradient', { id }, g);
      [[0, c, a], [.5, c, a * .55], [1, c, 0]].forEach(([o, sc, op]) => T.el('stop', { offset: o, 'stop-color': sc, 'stop-opacity': op }, rg));
      T.el('circle', { cx, cy, r, fill: `url(#${id})` }, g);
    });
    return g;
  }
  function stars(T, p, list, r = 4) { list.forEach(([x, y]) => T.el('circle', { cx: x, cy: y, r, fill: C.cream, opacity: .9 }, p)); }
  function houseBG(T) {
    const { paper } = T, b = T.bg;
    if (bgImage(T, b, 'cottage', { back: '#5a3a14' })) return; // 초가집·울타리·감나무가 다 그림에 있다
    sky(T, b, '#F2E3B8');
    T.el('circle', { cx: 140, cy: 110, r: 50, fill: '#F6D98A' }, b);
    paper(b, [['path', { d: 'M-300 330 Q60 170 330 290 Q620 150 1300 300 V700 H-300 Z', fill: '#8FAE82' }]]);
    paper(b, [['path', { d: 'M-300 400 Q300 330 1300 390 V900 H-300 Z', fill: C.leaf }]]);
    paper(b, [['rect', { x: -300, y: 470, width: 1600, height: 500, fill: '#C9A86A' }]]);
    for (let i = 0; i < 7; i++) paper(b, [['rect', { x: 20 + i * 26, y: 380, width: 12, height: 100, rx: 5, fill: C.bark }]]);
    paper(b, [['rect', { x: 10, y: 405, width: 190, height: 10, fill: C.bark }]]);
    drawHouse(T, b, 690, 490, 1);
  }
  function kitchenBG(T) {
    const { paper, el } = T, b = T.bg;
    if (bgImage(T, b, 'kitchen', { back: '#cdb07c' })) return true; // 가마솥·부뚜막·상이 그림에 있다
    sky(T, b, '#E9D3A8');
    for (let i = 0; i < 6; i++) paper(b, [['rect', { x: -40 + i * 200, y: -20, width: 26, height: 420, fill: C.bark }]]);
    paper(b, [['rect', { x: -300, y: 60, width: 1600, height: 22, fill: C.bark }]]);
    paper(b, [['rect', { x: -300, y: 400, width: 1600, height: 500, fill: '#B98F4A' }]]);
    paper(b, [['path', { d: 'M820 400 V250 Q820 220 850 220 H990 Q1020 220 1020 250 V400 Z', fill: '#A0634A' }],
      ['ellipse', { cx: 920, cy: 222, rx: 96, ry: 26, fill: C.ink }], ['rect', { x: 900, y: 186, width: 40, height: 16, rx: 6, fill: C.ink }]]);
    [[880, 150], [930, 110], [900, 70]].forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 22, fill: C.cream, opacity: .7 }, b));
    paper(b, [['ellipse', { cx: 690, cy: 420, rx: 190, ry: 40, fill: C.bark }], ['rect', { x: 560, y: 420, width: 24, height: 90, fill: C.bark }],
      ['rect', { x: 800, y: 420, width: 24, height: 90, fill: C.bark }], ['ellipse', { cx: 690, cy: 410, rx: 190, ry: 36, fill: '#8A6040' }]]);
  }
  const HILL = [{ sky: '#F2C98A', far: '#C9A36A', near: '#A88A52', road: '#E6CFA0' }, { sky: '#E8906A', far: '#B06A5A', near: '#8C6048', road: '#D9B48A' },
    { sky: '#4A4A80', far: '#34386A', near: '#3E4466', road: '#8C88A8' }];
  /* 고개 그림: 좌우를 뒤집어 바위를 오른쪽(호랑이 자리)에 둔다. 길·팻말·바위가 다 그림에 있다.
     돌려주는 rock은 그림 속 바위를 오려 배우 앞에 둔 가림막 (호랑이가 그 뒤에서 불쑥) */
  function hillArt(T, n) {
    const b = T.bg, k = 'hill' + n;
    if (!bgImage(T, b, k, { flip: true, back: n === 2 ? '#0b0d1c' : '#1a0f06' })) return null;
    return bgCutout(T, T.world, bgUrl(k), FULL, HILL_ROCKS[n], { transform: 'matrix(-1,0,0,1,1000,0)' });
  }
  function hillBG(T, n) {
    const { paper, el } = T, b = T.bg, h = HILL[n];
    sky(T, b, h.sky);
    if (n < 2) el('circle', { cx: 150 + n * 40, cy: 150 + n * 110, r: 56, fill: n ? '#F2B366' : '#F6D98A' }, b);
    else { el('circle', { cx: 150, cy: 100, r: 36, fill: C.cream }, b); stars(T, b, [[300, 60], [420, 130], [560, 50], [860, 90], [960, 170], [60, 220]]); }
    paper(b, [['path', { d: 'M-300 330 Q150 120 480 280 Q760 140 1300 310 V700 H-300 Z', fill: h.far }]]);
    paper(b, [['path', { d: 'M-300 420 Q300 300 1300 400 V900 H-300 Z', fill: h.near }]]);
    paper(b, [['path', { d: 'M-300 540 Q200 470 560 490 Q860 505 1300 470 V600 Q860 560 560 560 Q200 560 -300 610 Z', fill: h.road }]]);
    [[40, 420], [960, 420]].forEach(([x, y]) => paper(b, [['rect', { x: x - 8, y: y - 20, width: 16, height: 40, fill: C.bark }], ['path', { d: `M${x - 50} ${y - 16} L${x} ${y - 150} L${x + 50} ${y - 16} Z`, fill: n === 2 ? '#2E4A3C' : C.pine }]]));
    paper(b, [['rect', { x: 165, y: 380, width: 10, height: 90, fill: C.bark }], ['rect', { x: 115, y: 380, width: 110, height: 44, rx: 6, fill: C.cream, stroke: C.bark, 'stroke-width': 4 }],
      ['text', { x: 170, y: 411, 'text-anchor': 'middle', 'font-size': 24, fill: C.bark, 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: T.tr(['첫째 고개', '둘째 고개', '셋째 고개'][n]) }]]);
  }
  function drawRock(T, p) { return T.paper(p, [['path', { d: 'M700 760 L702 470 Q695 368 800 352 Q920 344 936 440 L938 760 Z', fill: '#8A8278' }], ['path', { d: 'M740 400 Q800 380 860 392', stroke: '#A8A094', 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round' }]]); }
  function roomBG(T) {
    const { paper } = T, b = T.bg;
    if (bgImage(T, b, 'room', { back: '#3a2c2a' })) return true; // 방·창호지 문·반닫이·이불·등잔이 그림에 있다
    sky(T, b, '#C9A77A');
    paper(b, [['rect', { x: -300, y: 430, width: 1600, height: 500, fill: '#D9A060' }], ['rect', { x: -300, y: 424, width: 1600, height: 12, fill: C.bark }]]);
    paper(b, [['rect', { x: 250, y: 90, width: 250, height: 190, fill: C.night, stroke: C.bark, 'stroke-width': 10 }],
      ['circle', { cx: 440, cy: 140, r: 24, fill: C.cream }], ['path', { d: 'M375 90 V280 M250 185 H500', stroke: C.bark, 'stroke-width': 6 }]]);
  }
  function doorBG(T) {
    const { paper, el } = T, b = T.bg;
    if (bgImage(T, b, 'door', { back: '#8a7660' })) return true; // 그림: 닫힌 미닫이 창호지 문 (등잔불)
    sky(T, b, '#C9A77A');
    paper(b, [['rect', { x: -300, y: 470, width: 1600, height: 500, fill: '#D9A060' }]]);
    paper(b, [['rect', { x: 500, y: 60, width: 380, height: 420, fill: C.cream, stroke: C.bark, 'stroke-width': 14 }]]);
    for (let i = 1; i < 4; i++) el('rect', { x: 500 + i * 95 - 3, y: 60, width: 6, height: 420, fill: C.bark }, b);
    for (let i = 1; i < 5; i++) el('rect', { x: 500, y: 60 + i * 84 - 3, width: 380, height: 6, fill: C.bark }, b);
    el('rect', { x: 687, y: 60, width: 8, height: 420, fill: C.bark }, b);
  }

  /* 세로 화면 고르기 카드 자리(2026-12-08, 구두장이와 요정 것을 그대로 가져옴): 엔진 고르기 카드 줄(#choiceTray, 화면 아래 3svh, 카드 높이 최대 132px)이 대사 상자 아래를 덮었다
     (412×700: 두 줄 13px, 4장 영어 세 줄 42px). 카드가 뜨거나 대사 글이 바뀔 때마다 대사 상자 아래끝과 카드 줄 아래끝 사이를 재서
     카드 높이를 그 안에 맞춘다(사이 10px, 보통 최소 88px). 88px 로도 모자라면 차례로 ① 카드 줄을 화면 아래 6px 까지 내리고 ② 대사 상자를 무대 아래 틈만큼 올리고
     ③ 카드를 80px(누르는 영역 최소, CLAUDE.md §2)까지 줄이고 ④ 그래도 모자라면 대사 상자를 무대 아래쪽 위로 조금 더 올린다. 한 카드 줄 안에서 카드는 줄기만 한다. 무대 속 누르는 대상·엔진은 그대로 */
  function trayFit() {
    const tray = document.getElementById('choiceTray'), bub = document.getElementById('bubble'), stage = document.getElementById('stageWrap');
    if (!tray || !bub || tray.dataset.fit) return;
    tray.dataset.fit = '1';
    const SP = 10, MIN = 88, FLOOR = 80, LOW = 'calc(env(safe-area-inset-bottom, 0px) + 6px)';
    let st = null;   // 지금 카드 줄의 정한 값. 한 카드 줄 안에서는 카드가 줄기만 하고 다시 커지지 않는다(대사가 사라질 때 카드 크기가 널뛰지 않게)
    const fit = () => {
      const bs = [...tray.querySelectorAll('.ct-b')];
      bs.forEach(b => { b.style.height = ''; b.style.minHeight = ''; });
      tray.style.bottom = ''; bub.style.marginTop = '';
      if (tray.hidden || !bs.length || !matchMedia('(orientation: portrait)').matches) { st = null; return; }
      if (!st || st.b !== bs[0]) st = { b: bs[0], h: bs[0].offsetHeight, h0: bs[0].offsetHeight, low: false };
      const on = !bub.hidden && !!bub.offsetParent;
      const bubTop = () => bub.offsetParent.getBoundingClientRect().top + bub.offsetTop;   // 말풍선은 뜰 때 크기 애니메이션이 있어 offset 으로 잰다
      const room = () => tray.getBoundingClientRect().bottom - (bubTop() + bub.offsetHeight) - SP;
      if (on) {
        if (st.low) tray.style.bottom = LOW;
        let r = room();
        if (r < st.h) {
          if (r < MIN && !st.low) { st.low = true; tray.style.bottom = LOW; r = room(); }
          const slack = Math.max(0, bubTop() - (stage ? stage.getBoundingClientRect().bottom : bubTop()) - 4);   // 무대 아래 틈
          st.h = Math.min(st.h, r >= MIN ? r : r + slack >= MIN ? MIN : Math.max(FLOOR, r + slack));
        }
      }
      if (st.low) tray.style.bottom = LOW;
      if (st.h < st.h0) bs.forEach(b => { b.style.height = Math.round(st.h) + 'px'; b.style.minHeight = '0'; });
      if (on) { const over = Math.ceil(st.h - room()); if (over > 0) bub.style.marginTop = -over + 'px'; }   // 남는 겹침만큼 대사 상자를 올린다
    };
    new MutationObserver(fit).observe(tray, { childList: true, attributes: true, attributeFilter: ['hidden'] });
    new MutationObserver(fit).observe(bub, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'class'] });
    addEventListener('resize', fit);
  }

  /* ================= 이야기 ================= */
  async function run(T) {
    /* 시작 음악 (2026-10-28): 첫 장면 시작에 12초 깔고, 첫 장면 전환에서 끈다. 읽어 주기는 음량 .25 */
    let afterIntro = null; // 시작 음악이 끝나면 한 번 — 배경 음악 켜기 (아래에서 채운다)
    const intro = (() => {
      let h = null, on = true;
      const stop = () => { on = false; try { h && h.stop(.8); h = null; } catch (e) { /* 무시 */ } try { afterIntro && afterIntro(); } catch (e) { /* 무시 */ } };
      const go = (delay = 0) => {
        setTimeout(() => { try { afterIntro && afterIntro(); } catch (e) { /* 무시 */ } }, delay + 11000); // 시작 음악이 끝날 무렵 배경 음악
        const f = () => { try { if (!on) return; const o = { vol: T.reading() ? .25 : .3, loop: false, fadeIn: .5, dur: 12 }; h = AudioFX.ambient('intro_night', o); if (!h) setTimeout(() => { try { if (on) h = AudioFX.ambient('intro_night', o); } catch (e) { /* 무시 */ } }, 900); } catch (e) { /* 무시 */ } };
        if (delay) setTimeout(f, delay); else f();
      };
      try { const sc0 = T.sceneCard; if (sc0) T.sceneCard = function (...a) { stop(); return sc0.apply(this, a); }; } catch (e) { /* 무시 */ }
      return { go, stop };
    })();
    const { el, sleep, camTo, camWide, camSnap } = T;
    /* 짧은 소리 대사(귀 배지·컷 비명)가 끝난 뒤에 내레이션을 시작한다 — 엔진은 4초만 기다려서 긴 대사는 내레이터와 겹쳤다 */
    const say = async text => { await AudioFX.voiceIdle(10000); return T.say(text); };
    const stageWrap = T.root.querySelector('#stageWrap');
    if (!T.reading()) trayFit();   // 세로 고르기 카드가 대사 상자를 덮지 않게(놀이 모드만)
    document.body.classList.remove('sm-count', 'sm-notray');   // 떡 세기·줄 고르기 카드 표시(앞 회차에서 남았으면 지운다)
    /* ---------- 세로 화면(2026-12-08 사용자 결정 '가로 자리 그대로 + 부드러운 시점 이동') ----------
       인물·소품은 가로와 같은 좌표에 두고(예전 세로 전용 좌표 PT·T.portrait() 분기는 없앴다. 해·달 원판 자리 OX 만 남김),
       세로에서 보이는 무대 폭(viewWidth: 폰 약 480~630, 아이패드 약 780)만큼만 보이므로 장면 시작과 사건이 바뀔 때마다 카메라를 그쪽으로 옮긴다.
       see(꼭, 되도록, 시간, {skip}): '꼭'(인물·[왼, 오] 범위·x 숫자)이 모두 화면 안에 들어오게 하고 남는 폭은 '되도록' 쪽으로 기울인다. 확대 1 그대로 옆으로만 옮기고,
       무대 끝에 막혀 다른 인물이 반만 걸릴 때만 1.02~1.08 배. 가로(meet)에서는 아무것도 하지 않는다. 읽어 주기에서 화면이 꺼져 있으면 바로 옮긴다(기다리지 않음).
       뒷마당·나무·하늘(mkView 판) 안의 인물은 그 판의 카메라(__v)를 거쳐 무대 자리로 바꿔 잰다. 본보기: tales/elves_shoemaker */
    const P = () => T.viewWidth() < 990;
    const VPAD = 6;
    const aSpan = (a, other = false) => {
      try {
        if (!a || !a.pos || !a.pos.isConnected || !a.body) return null;
        if (a.body.style.visibility === 'hidden' || a.body.style.display === 'none') return null;
        let v = null;
        for (let n = a.pos; n && n.nodeType === 1 && n.id !== 'cam'; n = n.parentNode) {
          if (n.style && (n.style.display === 'none' || n.style.visibility === 'hidden')) return null;
          if (other && n.style && n.style.opacity !== '' && +n.style.opacity < .05) return null;
          if (n.__v && !v) v = n.__v;
        }
        const b = a.body.getBBox(); if (!b || !b.width) return null;
        const s = a.scale || 1, k = v ? v.z : 1, cx = a.x + (a.flip || 1) * s * (b.x + b.width / 2);
        const X = v ? 500 + k * (cx - v.cx) : cx, hw = b.width * s * k / 2;
        return [X - hw, X + hw];
      } catch (e) { return null; }
    };
    const spanOf = (it, other = false) => (Array.isArray(it) ? it : typeof it === 'number' ? [it - 14, it + 14] : aSpan(it, other));
    const union = list => list.map(it => spanOf(it)).filter(Boolean).reduce((u, sp) => (u ? [Math.min(u[0], sp[0]), Math.max(u[1], sp[1])] : [sp[0], sp[1]]), null);
    const others = (must, skip) => {   // 반 걸림 검사 대상: '꼭'에 없는 인물. 오누이는 가까이 붙어 있으면 한 덩어리로(한 명만 화면에 남지 않게)
      const out = [], use = a => a && !must.includes(a) && !skip.includes(a);
      const kb = use(boy) ? aSpan(boy, true) : null, kg = use(girl) ? aSpan(girl, true) : null;
      if (kb && kg && Math.max(kb[0], kg[0]) - Math.min(kb[1], kg[1]) < 90) out.push([Math.min(kb[0], kg[0]), Math.max(kb[1], kg[1])]);
      else { if (kb) out.push(kb); if (kg) out.push(kg); }
      [mom, ...TIGERS].forEach(a => { if (use(a)) { const sp = aSpan(a, true); if (sp) out.push(sp); } });
      return out.filter(([l, r]) => r > 0 && l < 1000);
    };
    let lastSee = null;
    function seeAt(must, want, o, z) {
      const Wv = T.viewWidth() / z, hw = Wv / 2, M = union(must);
      if (!M) return { c: 500, bad: false };
      const lo = Math.max(hw, M[1] - hw + VPAD), hi = Math.min(1000 - hw, M[0] + hw - VPAD);
      if (lo > hi) return { c: Math.min(Math.max((M[0] + M[1]) / 2, hw), 1000 - hw), bad: true };
      const U = want ? union([...must, ...want]) : M;
      let c = Math.min(Math.max((U[0] + U[1]) / 2, lo), hi);
      /* 반만 걸린 인물: 다 넣을 수 있으면 넣고, 아니면 다 뺀다(꼭 보일 것은 지킨다) */
      const oth = [...others(must, o.skip || []), ...(o.extra || [])];   // extra: 인물 대신 직접 준 범위(자세가 바뀌어 폭이 달라질 인물 등)
      const isPart = ([l, r], cc) => { const L = cc - hw, R = cc + hw; return ((l < L + 2 && r > L + 1) || (r > R - 2 && l < R - 1)) && !(l >= L && r <= R); };
      for (let k = 0; k < 3; k++) {
        let moved = false;
        for (const [l, r] of oth) {
          if (!isPart([l, r], c)) continue;
          const cand = [r - hw + VPAD, l + hw - VPAD, l - hw - 2, r + hw + 2].filter(v => v >= lo && v <= hi);
          if (!cand.length) continue;
          const best = cand.sort((a, b) => Math.abs(a - c) - Math.abs(b - c))[0];
          if (Math.abs(best - c) > .5) { c = best; moved = true; }
        }
        if (!moved) break;
      }
      return { c, bad: oth.some(sp => isPart(sp, c)) };
    }
    function seeCZ(must, want, o = {}) {
      const r1 = seeAt(must, want, o, 1);
      if (!r1.bad || o.noZoom) return { c: r1.c, z: 1 };
      for (const z of [1.02, 1.04, 1.06, 1.08]) { const r = seeAt(must, want, o, z); if (!r.bad) return { c: r.c, z }; }
      return { c: r1.c, z: 1 };
    }
    let camBusy = 0;
    const see = (must, want = null, dur = 1100, o = {}) => {
      lastSee = [must, want, o];
      if (!P()) return Promise.resolve();
      const { c, z } = seeCZ(must, want, o);
      if (QS.get('camlog')) (window.__smCam = window.__smCam || []).push({ c: Math.round(c), z, W: Math.round(T.viewWidth()), must: union(must), want: want && union(want), dur });   // 검수용(?camlog=1)
      /* 앞 이동이 아직 도는 중이면 지금 보이는 자리에서 멈추고 거기서 이어 간다(엔진 camTo 는 마지막으로 끝난 자리에서 출발하므로 겹치면 화면이 튄다) */
      if (camBusy) { try { const cam = document.getElementById('cam'), m = new DOMMatrix(getComputedStyle(cam).transform); cam.getAnimations().forEach(a => a.cancel()); if (m.a > 0) camSnap((500 - m.e) / m.a, (280 - m.f) / m.a, m.a); } catch (e) { /* 무시 */ } }
      if (!dur || (isReadNow() && document.hidden) || (T.readInstant && T.readInstant())) { camSnap(c, 280, z); return Promise.resolve(); }
      camBusy++;
      return camTo(c, 280, z, dur).finally(() => { camBusy--; });
    };
    /* 판(mkView) 안의 x → 무대 x (그 판이 지금 향하는 카메라 기준) */
    const vx = (v, x) => 500 + v.__v.z * (x - v.__v.cx);
    /* 세로 시점 묶음(놀이·읽어 주기 공통). 숫자는 가로 좌표 그대로의 무대 자리 */
    const SH = {
      kitchenMom: d => see([mom], [[559, 859]], d),                               // 2장: 엄마와 (들어가는 만큼) 떡 접시
      plate: (d = 900) => {   // 떡 접시(세는 동안). 바구니 든 엄마(183~398)까지 다 들어가면 함께, 안 들어가면 접시만
        const Wv = T.viewWidth();
        if (Wv >= 625 && Wv < 668) return see([[212, 398], [588, 830]], null, d, { skip: [mom] });   // 16:9 폰(보이는 폭 630쯤)은 15쯤 모자라다 → 엄마 등 쪽 끝만 조금(엄마 폭의 1할쯤) 걸치고 얼굴·바구니·접시를 한 화면에(떡이 바구니에 담기는 것이 보인다)
        return see([[585, 833]], [[183, 398]], d, { skip: [mom], extra: [[183, 398]] });
      },
      hillIn: d => see([[225, 375]], [[560, 850]], d, { skip: isReadNow() ? [] : TIGERS }),   // 고개: 걸어 들어올 엄마 자리(300)와 바위 앞. 읽어 주기는 숨은 호랑이가 바위 그림 앞에 놓여(대본의 tiger:at) 귀 끝이 비치므로 그쪽은 화면 밖에 둔다
      hillRock: (d = 800) => see([[685, 835]], [mom], d, { skip: TIGERS }),       // 바위 뒤에서 불쑥
      hillTalk: (d = 800) => see([[555, 705]], [mom], d, { skip: TIGERS }),       // 엄마 앞에 내려선 호랑이와 엄마
      hillTiger: (d = 700) => see([[555, 705]], null, d, { skip: TIGERS }),       // 호랑이만(엄마가 사라진 뒤)
      hillAway: (d = 1000) => see([[640, 960]], null, d, { skip: [mom, ...TIGERS] }), // 오른쪽 길로 떠난다
      doorShadow: d => see([[520, 720]], [boy, girl], d),                         // 창호지에 비친 호랑이 그림자
      doorKids: d => see([boy, girl], [[507, 700]], d),                           // 방 안 오누이(왼쪽)와 문
      doorPaw: (d = 900) => see([[410, 590]], [boy, girl], d),                    // 문틈으로 들어온 손
      doorHole: (d = 900) => see([[300, 700]], null, d, { skip: [girl], noZoom: true }), // 창호지 구멍(읽어 주기: 구멍 옆 동생은 그대로 두고, 화면 끝에 한 줄만 걸리는 오빠는 화면 밖으로)
      well: d => see([[378, 640], [720, 868]], null, d, { skip: TIGERS }),        // 우물 물(두 얼굴)과 들여다보는 호랑이 머리
      sorghum: d => see([[400, 600]], null, d, { skip: TIGERS }),
      sorghumAway: (d = 1600) => see([[640, 980]], null, d, { skip: TIGERS }),
    };
    /* 화면을 돌리면: 세로가 되면 마지막 시점으로, 가로가 되면 무대 전체로 */
    try { matchMedia('(orientation: portrait)').addEventListener('change', () => setTimeout(() => { if (P()) { if (lastSee) { const v = seeCZ(...lastSee); camSnap(v.c, 280, v.z); } } else camSnap(500, 280, 1); }, 120)); } catch (e) { /* 무시 */ }
    /* ---------- 효과음 (2026-10-28 SFX 배선): 놀이=만화 효과음, 읽어 주기=조용한 장소 소리만 ---------- */
    try { AudioFX.preloadSfx(['finale_korean', 'intro_night', 'fire_crackle', 'crickets_night_1', 'crickets_night_2', 'marimba_1', 'marimba_2', 'marimba_3', 'marimba_4', 'marimba_5', 'marimba_6', 'marimba_7', 'marimba_8', 'tada', 'whistle_down', 'whistle_wobble', 'shimmer', 'daegeum']); } catch (e) { /* 소리 없이도 진행 */ }
    const isRead = () => { try { return !!T.reading(); } catch (e) { return false; } };
    function isReadNow() { return isRead(); }
    let ambTok = 0; // 장면이 바뀌면 이전 재시도는 버린다
    const amb = (n, vol = .28, dur = 4) => { try { AudioFX.stopAmbient(.4); if (isRead()) { vol = vol * .8; dur = Math.min(dur, 5); } const tok = ++ambTok; if (!AudioFX.ambient(n, { vol, dur })) setTimeout(() => { if (tok === ambTok) { try { AudioFX.ambient(n, { vol, dur }); } catch (e) { /* 무시 */ } } }, 900); } catch (e) { /* 무시 */ } };
    const sfx = (n, v = .9) => { try { if (isRead()) v *= .8; const r = AudioFX.sfx(n, v); if (r === false) console.warn('[sfx] 아직 못 불러옴:', n); return r; } catch (e) { return false; } };
    const short = (n, vol = .6, dur = 2) => { try { if (isRead()) vol *= .8; AudioFX.ambient(n, { vol, loop: false, fadeIn: .05, dur }); } catch (e) { /* 무시 */ } }; // 긴 소리는 앞 몇 초만 (내레이션 밑에서 저절로 낮아지고 사라진다)
    /* 대금 한 소절(2026-10-29): 깜깜한 밤·하늘에 비는 순간처럼 조용하고 쓸쓸할 때만. 놀이 .3, 읽기 ×0.8. 기다리지 않는다 */
    const daeg = () => { try { bgmDip(7); const o = { vol: isRead() ? .24 : .3, loop: false, fadeIn: .3, dur: 6.5 }; if (!AudioFX.ambient('daegeum', o)) setTimeout(() => { try { AudioFX.ambient('daegeum', o); } catch (e) { /* 무시 */ } }, 900); } catch (e) { /* 무시 */ } };
    const stopAmb = () => { ambTok++; try { AudioFX.stopAmbient(.5); } catch (e) { /* 무시 */ } };
    /* ---------- 배경 음악·새 효과음 (2026-11-21 ElevenLabs 시범, sounds/CREDITS.md 'ElevenLabs') ----------
       가야금·대금 밤 곡(el_sunmoon_bgm)이 시작 음악(intro_night) 뒤에 깔려 되풀이한다. 호랑이가 문 앞에 온 때부터 나무 아래까지는
       조심조심 변주(el_sunmoon_tense), 하늘 동아줄부터 다시 본 곡. 밤 동화라 놀이 .24·읽어 주기 .19 로 토끼보다 작게, 내레이션 동안은 엔진이 더 낮춘다.
       대금 한 소절·끝 음악(finale_korean) 동안은 비켜 주고, 끝 음악이 나오면 끈다 */
    try { AudioFX.preloadMusic(['el_sunmoon_bgm', 'el_sunmoon_tense']); AudioFX.preloadSfx(['el_tiger_sneak', 'el_paper_poke', 'el_rope_snap', 'el_rope_descend', 'el_tree_climb', 'el_jingle']); } catch (e) { /* 무시 */ }
    const BGM_VOL = () => (isRead() ? .19 : .24);
    let bgmTok = 0, bgmName = '';
    const bgm = (n = 'el_sunmoon_bgm') => { try { bgmName = n; const tok = ++bgmTok; let k = 0; // 아직 못 불러왔으면 1초마다 다시(최대 12번)
      const go = () => { if (tok !== bgmTok) return; try { if (AudioFX.bgm(n, { vol: BGM_VOL(), fadeIn: 2.5, xfade: 2 })) return; } catch (e) { return; } if (++k < 12) setTimeout(go, 1000); }; go(); } catch (e) { /* 무시 */ } };
    const bgmDip = (sec, level = 0) => { try { const h = AudioFX.bgmNow && AudioFX.bgmNow(); if (h) h.dip(sec, level); } catch (e) { /* 무시 */ } };
    const bgmOff = (f = 2) => { bgmTok++; try { AudioFX.stopBgm(f); } catch (e) { /* 무시 */ } };
    let introDone = false; afterIntro = () => { if (introDone) return; introDone = true; bgm(); };
    const bgmFor = n => { if (!introDone) return; if (n !== bgmName) bgm(n); }; // 시작 음악 전에는 바꾸지 않는다(끝나면 본 곡부터)
    const elfx = (n, v, alt) => { try { if (isRead()) v *= .8; if (AudioFX.sfx(n, v)) return true; } catch (e) { /* 무시 */ } if (alt) try { alt(); } catch (e) { /* 무시 */ } return false; };
    { // 합성음뿐이던 반짝·팡파르를 녹음으로 (이 동화 페이지에서만). 전래동화라 금관 팡파르 대신 반짝 소리
      const fan0 = AudioFX.fanfare, jin0 = AudioFX.jingle;
      AudioFX.jingle = () => elfx('el_jingle', .8, jin0);
      AudioFX.fanfare = () => elfx('el_jingle', .9, fan0);
    }
    const tigerSneak = () => { if (!(T.readInstant && T.readInstant())) setTimeout(() => elfx('el_tiger_sneak', .7), 120); }; // 호랑이 불쑥 (악당 금관, 우스꽝스럽게)
    const ropeDown = () => elfx('el_rope_descend', .8, () => AudioFX.bell()); // 하늘에서 동아줄이 스르르
    const ropeSnap = () => elfx('el_rope_snap', .9, () => AudioFX.pow && AudioFX.pow()); // 썩은 동아줄 뚝
    const TENSE = ['똑똑똑', // 놀이 장면 이름(읽어 주기는 아래 READ_ACTS.set 의 세트 이름으로 바꾼다)
      '문틈으로 쑥', '창호지 구멍', '뒷마당', '우물가 큰 나무', '우물 속을 보니', '나무 아래 호랑이'];
    if (!isRead()) { const sc1 = T.sceneCard; T.sceneCard = function (label, ...a) { try { bgmFor(TENSE.includes(label) ? 'el_sunmoon_tense' : 'el_sunmoon_bgm'); } catch (e) { /* 무시 */ } return sc1.call(this, label, ...a); }; }
    /* 맨 끝 축하 음악(2026-10-31 사용자 지시): 전래동화 끝 음악 finale_korean(9.5초, sounds/CREDITS.md). 내레이션이 읽히는 동안은 엔진이 자동으로 낮춘다(ambient 덕킹).
       끝 화면 전에 곡 끝(페이드)까지 기다린다. 읽어 주기도 같은 곡(화면을 꺼도 끝까지 재생) */
    let finaleEnd = 0;
    const finaleMusic = () => { try { bgmOff(1.5); const o = { vol: T.reading() ? .3 : .5, loop: false, fadeIn: .2, dur: 9.5 }; finaleEnd = Date.now() + 9500; if (!AudioFX.ambient('finale_korean', o)) setTimeout(() => { try { AudioFX.ambient('finale_korean', o); } catch (e) { /* 무시 */ } }, 900); } catch (e) { /* 무시 */ } };
    const finaleWait = () => (finaleEnd ? sleep(Math.max(0, Math.min(6000, finaleEnd - Date.now() - 600))) : Promise.resolve());

    /* 배경 그림 미리 불러오기: 첫 장면 그림만 기다리고(최대 2.5초) 나머지는 뒤에서. 없는 파일은 그레이박스로 */
    const loads = {};
    Object.keys(BG).filter(k => BG[k]).forEach(k => { loads[k] = T.preload(AS + BG[k]).then(ok => { bgOK[k] = ok; }); });
    const artLoads = {};
    Object.keys(ART).filter(k => ART[k]).forEach(k => { artLoads[k] = T.preload(AS + ART[k]).then(ok => { artOK[k] = ok; }); });
    // 첫 장면 배우(엄마·오누이) 그림도 함께 기다린다 — 못 불러온 그림은 그레이박스로
    await Promise.race([Promise.all([loads.cottage, artLoads.mom_wave, artLoads.boy, artLoads.girl].filter(Boolean)), new Promise(r => setTimeout(r, 2500))]);

    /* ====== 1막 — 떡 고개 ====== */
    /* --- 1. 오막살이 아침 --- */
    houseBG(T);
    const mom = mkMom(T, T.world, 610, 500, 1, { basket: false });
    let boy = mkBoy(T, T.world, 235, 510), girl = mkGirl(T, T.world, 385, 510);   // 세로도 가로와 같은 자리(2026-12-08), 세로는 see 로 시점만 옮긴다
    /* 대사 연출: 목소리 주인에게 카메라가 가고 화자·청자가 마주 본다.
       mkView(뒷마당·나무·하늘) 안의 배우는 좌표계가 달라서 빼고, T.world에 바로 있는 배우만 잡는다 */
    TIGERS.length = 0;
    const onWorld = a => (a && a.pos.parentNode === T.world ? a : null);
    const tigerNow = () => onWorld([...TIGERS].reverse().find(a => a.pos.isConnected));
    T.faceArt({ mom: '../../assets/v3w/sm_mom_face.webp', tiger: '../../assets/v3w/sm_tiger_face.webp', boy: '../../assets/v3w/sm_boy_face.webp', girl: '../../assets/v3w/sm_girl_face.webp' }); // 말풍선 얼굴 전용 그림(2026-11-22): 첫 그림이 얼굴이 아니거나 무대에 없을 때도 같은 얼굴
    T.director({
      cast: { mom: () => onWorld(mom), boy: () => onWorld(boy), girl: () => onWorld(girl), tiger: tigerNow },
      listener: r => r === 'tiger' ? (onWorld(mom) ? 'mom' : 'boy') : r === 'mom' ? 'boy' : tigerNow() ? 'tiger' : r === 'boy' ? 'girl' : 'boy',
      camTo: () => { /* 세로(2026-12-08): 말하는 인물 쪽 확대는 하지 않는다 — 시점은 see 가 맡는다. 가로는 엔진이 원래 카메라를 움직이지 않는다 */ },
    });
    see([boy, girl], [mom], 0);   // 세로 1장: 오누이(왼쪽)와 엄마(오른쪽)
    /* ================= 읽어 주기 (docs/READ_MODE.md): read_script_el.json 의 동사 → 놀이판 연출을 누르기 없이 감싼 얇은 함수 =================
       장면 차리기(set)는 놀이판 그 장면의 배경·자리·카메라를 그대로 놓는다. 호랑이·엄마·오누이는 장면마다 놀이판 자리에 선다(대본의 at 좌표는 호랑이·엄마만 따른다).
       대본의 set:tree 는 두 번 나온다(오르기 → 참기름·도끼 장면). */
    /* 해·달 원판 자리: 가로 [260, 740]. 세로는 둘이 한 화면에 들어오게 보이는 폭 안으로 모은다(자리 바꾸기·낮밤 누르기가 한눈에 보여야 한다. 하늘에 뜬 것이라 배경과 어긋날 것이 없다) */
    const orbX = () => { const hv = T.viewWidth() / 2; return P() ? [Math.max(260, Math.round(500 - hv + 118)), Math.min(740, Math.round(500 + hv - 114))] : [260, 740]; };
    const rs = { n: {}, tag: '', tiger: null, plateCakes: [], given: 0, hidden: false, tx: 760, hideY: 662, peekY: 415, yard: null, hideJar: null, prowl: null,
      tree: null, tt: null, oil: null, bottle: null, refl: null, bucket: null, skyV: null, ropeGood: null, rope: null, step: 0, RX: 325, sunKid: null, moonKid: null, nightVeil: null, skyRect: null, starG: null,
      night: false, rrope: null, sorg: null, peek: null };
    const rInst = () => T.readInstant();
    const rTiger = mkTiger(T, T.world, 700, 610); rTiger.pos.remove();
    const rToBasket = i => {
      const [bx, by] = mom.P.art ? [0, -12] : cakeSpot(i), [ax, ay] = mom.P.basketAt;
      return [mom.x + mom.flip * (ax + bx) * mom.scale, mom.y + (ay + by) * mom.scale];
    };
    const rFly = async (x0, y0, x1, y1, s = 1.4, dur = 600, i = 0) => {
      const g = el('g', {}, T.fx); drawCake(T, g, 0, 0, s, i);
      const mx = (x0 + x1) / 2, my = Math.min(y0, y1) - 140;
      await T.anim(g, [{ transform: `translate(${x0}px,${y0}px)` }, { transform: `translate(${mx}px,${my}px) rotate(180deg)` }, { transform: `translate(${x1}px,${y1}px) rotate(360deg)` }], { duration: dur, easing: 'ease-in-out' });
      g.remove();
    };
    const rBasket = () => mom.P.setCakes(Math.max(0, Math.min(5, Math.ceil(5 * (6 - rs.given) / 6))));
    const rHandArt = (g, k, w, h) => { const u = artUrl(k); if (!u) return false; T.el('image', { href: u, x: -w / 2, y: -h / 2, width: w, height: h, filter: 'url(#pp)' }, g); return true; };
    /* 그림 나무 꼭대기 자리 · 마당 달리기 값 (놀이판과 같다) */
    const rTREE_S = 1.07, rTOP = bgUrl('tree') ? { b: [935, 154], g: [825, 164] } : { b: [540, -140], g: [440, -140] };
    const rCLIMB = bgUrl('tree') ? 85 : 140, rTREE_WIDE = bgUrl('tree') ? [700, 320] : [560, 90];
    const rYARD = bgUrl('backyard') ? { x: -40, y: -250, w: 1600, h: 1600 * 992 / 1760 } : null;
    const rYJ = rYARD ? { run1: 350, hide: [1365, 1322], hideY: 334, hideS: .7, out: [1425, 1360], run2: 30, prowl: [380, 1000] }
      : { run1: 320, hide: [1110, 1050], hideY: 510, hideS: 1, out: [1330, 1250], run2: 330, prowl: [520, 900] };
    const rJAR = [[1478, 500], [1580, 500], [1590, 515], [1603, 545], [1608, 585], [1598, 625], [1585, 645]];
    const rJAR_L = [[1455, 645], [1450, 600], [1452, 560], [1465, 520], [1475, 508]];
    const rJAR_FOOT = [[1585, 670], [1455, 670]];
    const rYardCam = nb => { const x = Math.max(500, nb + 180); return rYARD ? Math.min(x, rYARD.x + rYARD.w - 500) : x; };   // 세로도 가로와 같은 마당 카메라(끝 = 그림 끝 - 500)
    const rScramble = (a, dir, dur = 420) => T.anim(a.body, [{ transform: 'rotate(0deg) scale(1,1)' }, { transform: `rotate(${dir * 7}deg) scale(1.07,.9)` }, { transform: `rotate(${-dir * 5}deg) scale(.96,1.05)` }, { transform: 'rotate(0deg) scale(1,1)' }], { duration: dur, easing: 'ease-in-out' });
    const rBuildTree = kidsUp => {
      T.clear(); camSnap(500, 280, 1);
      const tree = rs.tree = mkView(T, T.world);
      const ta = treeArt(T, tree, rTREE_S, TREE_PX.trunk, [640, 570]); if (ta) dress(T, 'tree');
      if (ta) {
        const [mx, my] = ta.at(TREE_PX.moon); el('image', { href: AS + ART.moon_plain, x: mx - 41, y: my - 40, width: 82, height: 81, opacity: .95 }, tree);
        boy = mkBoy(T, tree, kidsUp ? rTOP.b[0] : 610, kidsUp ? rTOP.b[1] : 560, 1);
        girl = mkGirl(T, tree, kidsUp ? rTOP.g[0] : 560, kidsUp ? rTOP.g[1] : 560, .92);
        if (!kidsUp) see([boy, girl], null, 0);   // 세로: 나무 밑동의 오누이
        return;
      }
      sky(T, tree, C.indigo);
      el('circle', { cx: 120, cy: -200, r: 46, fill: C.cream }, tree);
      stars(T, tree, [[40, -500], [300, -250], [880, -520], [1000, -220], [-200, -100], [1250, -400], [-300, -560], [850, 40], [200, 80]]);
      T.paper(tree, [['path', { d: 'M-900 420 Q-300 300 400 380 Q1100 300 1900 420 V1400 H-900 Z', fill: '#3A4A5E' }]]);
      T.paper(tree, [['rect', { x: -900, y: 500, width: 2800, height: 900, fill: '#4E5A48' }]]);
      T.paper(tree, [['circle', { cx: 640, cy: -350, r: 230, fill: '#35604A' }], ['circle', { cx: 430, cy: -260, r: 150, fill: C.pine }], ['circle', { cx: 850, cy: -240, r: 160, fill: C.pine }]]);
      T.paper(tree, [['path', { d: 'M598 570 L612 -320 L668 -320 L684 570 Z', fill: C.bark }], ['path', { d: 'M620 -140 L360 -152 Q350 -140 362 -126 L620 -110 Z', fill: C.bark }]]);
      const well = el('g', {}, tree);
      T.paper(well, [['rect', { x: 170, y: 460, width: 200, height: 110, rx: 12, fill: C.stone }], ['ellipse', { cx: 270, cy: 462, rx: 100, ry: 22, fill: '#2E3A6E', stroke: '#B0A89C', 'stroke-width': 10 }],
        ['rect', { x: 180, y: 330, width: 12, height: 140, fill: C.bark }], ['rect', { x: 348, y: 330, width: 12, height: 140, fill: C.bark }], ['rect', { x: 160, y: 322, width: 220, height: 16, fill: C.bark }]]);
      boy = mkBoy(T, tree, kidsUp ? rTOP.b[0] : 610, kidsUp ? rTOP.b[1] : 560, 1);
      girl = mkGirl(T, tree, kidsUp ? rTOP.g[0] : 560, kidsUp ? rTOP.g[1] : 560, .92);
      if (!kidsUp) see([boy, girl], null, 0);
    };
    /* 세로 시점: 큰 나무 판(tree) — 놀이·읽어 주기 공통(판과 자리 값을 받아 쓴다) */
    const treeShot = {
      top: (tr, TOPv, d = 500) => see([[vx(tr, TOPv.g[0]) - 55, vx(tr, TOPv.b[0]) + 60]], null, d, { skip: [boy, girl] }),   // 가지 위(오른쪽)로 올라선 오누이
      wide1: (tr, TOPv, d = 1400) => see([[vx(tr, 420) - 60, vx(tr, 420) + 60], [vx(tr, TOPv.g[0]) - 35, vx(tr, TOPv.b[0]) + 35]], null, d, { skip: [boy, girl, ...TIGERS] }),   // 멀리서: 우물가로 오는 호랑이와 가지 위 오누이
      under: (tr, t, d = 0) => see([t, boy, girl], [[vx(tr, 860), vx(tr, 1030)]], d),   // 나무 아래 호랑이·가지 위 오누이·참기름 병
      oil: (tr, d = 900) => see([[vx(tr, 860), vx(tr, 1030)]], [[vx(tr, 640) - 85, vx(tr, 760) + 85], boy, girl], d, { skip: TIGERS }),   // 참기름 병(누를 것)과 미끄러지는 기둥
      kids: (d = 900) => see([boy, girl], null, d),   // 가지 위 오누이 가까이(호랑이가 걸리면 함께 넣는다)
      split: () => see([[390, 561]], null, 0, { skip: [mom, boy, girl, ...TIGERS] }),   // 위아래 나눈 화면(떠는 오누이 / 도끼 호랑이)
      near: (t, d = 900) => see([t, boy, girl], null, d),   // 도끼로 올라온 호랑이와 오누이
    };
    const rSets = {
      cottage() {
        houseBG(T);
        T.world.appendChild(mom.pos); mom.setScale(1); mom.place(610, 500); mom.face('left'); mom.P.holdBasket(false); mom.P.setCakes(0);
        boy = mkBoy(T, T.world, 235, 510); girl = mkGirl(T, T.world, 385, 510);
        see([boy, girl], [mom], 0);
      },
      kitchen() {
        const [dx, dy, ry] = kitchenBG(T) ? [19, -140, 34] : [0, 0, 26];
        T.world.appendChild(mom.pos); mom.setScale(1.4); mom.place(290, 545); mom.face('right'); mom.P.holdBasket(!mom.P.art); mom.P.setCakes(0);
        const plate = el('g', {}, T.world);
        el('rect', { x: 530 + dx, y: 290 + dy, width: 320, height: 160, fill: 'transparent' }, plate);
        if (!sprite(T, el('g', { transform: `translate(${690 + dx} ${400 + dy + 44})` }, plate), 'plate', 300, 120, { stretch: true }))
          T.paper(plate, [['ellipse', { cx: 690 + dx, cy: 400 + dy, rx: 110, ry, fill: C.snow, stroke: C.gold, 'stroke-width': 5 }]]);
        rs.plateCakes = [...Array(5)].map((_, k) => { const x = 590 + k * 50, y = 404; return { x: x + dx, y: y + dy, k, g: drawCake(T, plate, x + dx, y + dy, 1.6, k) }; });
        SH.kitchenMom(0);
      },
      hill(n) {
        let rock = null;
        if (bgUrl('hill' + n)) { rs.tx = 760; rs.hideY = 662; rs.peekY = 415; T.world.appendChild(rTiger.pos); rTiger.place(rs.tx, rs.hideY); rock = hillArt(T, n); }
        if (!rock) {
          hillBG(T, n); rs.tx = 820; rs.hideY = 610; rs.peekY = 480;
          T.world.appendChild(rTiger.pos); rTiger.place(rs.tx, rs.hideY);
          rock = drawRock(T, T.world); if (rs.tx !== 820) rock.setAttribute('transform', `translate(${rs.tx - 820} 0)`);
        }
        rTiger.face('left'); rs.tiger = rTiger;
        if (n === 0) { rTiger.P.setBelly(1); rs.given = 0; }
        T.world.appendChild(mom.pos); mom.setScale(1); mom.place(-120, 500); mom.face('right');
        SH.hillIn(0);
      },
      door() {
        const doorArt = doorBG(T);
        tigerShadow(T, doorArt);
        el('rect', { x: -1400, y: -1400, width: 3800, height: 3400, fill: C.amber, opacity: .12 }, T.fx);
        boy = mkBoy(T, T.world, 196, 540, 1.18); girl = mkGirl(T, T.world, 351, 540, 1.1);
        SH.doorKids(0);
      },
      backyard() {
        const yard = rs.yard = mkView(T, T.world); rs.hidden = false;
        if (rYARD) {
          sky(T, yard, '#162847');
          T.el('rect', { x: -1400, y: 330, width: 4400, height: 900, fill: '#bea08c' }, yard);
          place(T, yard, bgUrl('backyard'), rYARD);
          boy = mkBoy(T, yard, 260, 520, 1); girl = mkGirl(T, yard, 120, 520, .92);
          const jars = el('g', {}, yard);
          bgCutout(T, jars, bgUrl('backyard'), rYARD, [...rJAR, ...rJAR_FOOT, ...rJAR_L]);
          rs.hideJar = el('g', {}, jars);
          bgCutout(T, rs.hideJar, bgUrl('backyard'), rYARD, [...rJAR, ...rJAR_L]);
          see([boy, girl], null, 0);
          return;
        }
        sky(T, yard, C.indigo);
        el('circle', { cx: 900, cy: 90, r: 40, fill: C.cream }, yard);
        stars(T, yard, [[200, 60], [600, 120], [1300, 70], [1700, 140], [2100, 50], [2600, 110], [3000, 80]]);
        T.paper(yard, [['rect', { x: -800, y: 330, width: 4400, height: 100, fill: '#6E6680' }]]);
        T.paper(yard, [['rect', { x: -800, y: 420, width: 4400, height: 800, fill: '#5E6A58' }]]);
        drawHouse(T, yard, 0, 470, 1);
        boy = mkBoy(T, yard, 260, 520, 1); girl = mkGirl(T, yard, 120, 520, .92);
        const jars = el('g', {}, yard);
        T.paper(jars, [['rect', { x: 880, y: 500, width: 420, height: 34, rx: 8, fill: C.stone }]]);
        const jar = (x, h, w) => T.paper(jars, [['path', { d: `M${x - w * .35} 510 Q${x - w * .62} ${510 - h * .5} ${x - w * .32} ${510 - h} L${x + w * .32} ${510 - h} Q${x + w * .62} ${510 - h * .5} ${x + w * .35} 510 Z`, fill: '#7A4028' }]]);
        jar(950, 140, 150); jar(1210, 130, 140);
        rs.hideJar = el('g', {}, jars); rs.hideJar.appendChild(jar(1080, 200, 190));
        see([boy, girl], null, 0);
      },
      tree1() { rBuildTree(false); },
      tree2() {
        rBuildTree(true); rs.tree.to(...rTREE_WIDE, .58, 0);
        const t = rs.tt = mkTiger(T, rs.tree, 760, 560, 1.1); t.P.wear('scarf'); t.P.setBelly(2.4); rs.tiger = t;
        treeShot.under(rs.tree, t, 0);
        const oil = rs.oil = el('g', {}, rs.tree);
        const oc = el('clipPath', { id: 'oilRun' }, oil); oil.__clip = el('rect', { x: 560, y: 40, width: 170, height: 0 }, oc);
        const og = el('g', { 'clip-path': 'url(#oilRun)' }, oil);
        oilArt(T, og);
        rs.tree.insertBefore(oil, t.pos);
        const bottle = rs.bottle = el('g', {}, rs.tree);
        el('rect', { x: 860, y: 330, width: 170, height: 240, fill: 'transparent' }, bottle);
        if (sprite(T, el('g', { transform: 'translate(945 564)' }, bottle), 'oil', 127, 210)) {
          T.paper(bottle, [['rect', { x: 907, y: 486, width: 76, height: 36, rx: 6, fill: C.cream }], ['text', { x: 945, y: 512, 'text-anchor': 'middle', 'font-size': 21, fill: C.bark, 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: T.tr('참기름') }]]);
        } else T.paper(bottle, [['path', { d: 'M905 560 Q890 470 930 440 V390 H960 V440 Q1000 470 985 560 Z', fill: '#E0B560' }], ['rect', { x: 924, y: 368, width: 42, height: 26, rx: 6, fill: C.bark }]]);
        origin(bottle, 945, 470);
      },
      wellTop() {
        const art = bgImage(T, T.bg, 'wellTop', { back: '#25367f' });
        if (!art) { sky(T, T.bg, '#5E6A58'); T.paper(T.bg, [['circle', { cx: 500, cy: 290, r: 260, fill: C.stone }], ['circle', { cx: 500, cy: 290, r: 205, fill: '#5E574F' }]]); }
        const cp = el('clipPath', { id: 'wellWater' }, T.world);
        if (art) el('ellipse', { cx: 503, cy: 282, rx: 158, ry: 84 }, cp); else el('circle', { cx: 500, cy: 290, r: 190 }, cp);
        const water = el('g', { 'clip-path': 'url(#wellWater)' }, T.world);
        const wu = art && artUrl('well_water');
        if (wu) {
          const kx = 158 / 335, ky = 84 / 335;
          el('image', { href: wu, x: 503 - 506 * kx, y: 282 - 516 * ky, width: 1013 * kx, height: 1024 * ky, preserveAspectRatio: 'none' }, water);
          el('rect', { x: 150, y: 100, width: 700, height: 380, fill: '#1c2660', opacity: .42 }, water);
        } else {
          el('rect', { x: art ? 180 : 300, y: 90, width: art ? 640 : 400, height: 400, fill: '#2E3A6E' }, water);
          el('circle', { cx: 500, cy: 290, r: 150, fill: C.lav, opacity: .45 }, water);
        }
        rs.refl = origin(el('g', {}, water), 500, 290);
        drawKidFace(T, rs.refl, false, 450, 290, 1.5); drawKidFace(T, rs.refl, true, 560, 296, 1.4);
        const bucket = rs.bucket = el('g', {}, T.world);
        if (artUrl('bucket')) {
          el('path', { d: 'M0 -600 V-100', stroke: '#B79A62', 'stroke-width': 5, fill: 'none' }, bucket);
          T.el('image', { href: artUrl('bucket'), x: -34, y: -100, width: 68, height: 121, filter: 'url(#pp)' }, bucket);
        } else T.paper(bucket, [['path', { d: 'M0 -600 V-30', stroke: '#C9B48A', 'stroke-width': 5, fill: 'none' }], ['path', { d: 'M-34 -30 H34 L26 20 H-26 Z', fill: C.bark }]]);
        bucket.setAttribute('transform', 'translate(560,-120)');
        const t = mkTiger(T, T.world, 780, bgUrl('wellTop') ? 730 : 800, 1.5); t.P.wear('scarf'); rs.tiger = t;
        SH.well(0);
      },
      sky() {
        const skyV = rs.skyV = mkView(T, T.world); rs.step = 0;
        const BANDS = ['#1F2A56', '#2E3A6E', '#44478A', '#6A5E9E', '#9A82B0', '#D9A98A', '#F2C98A', '#F6DFA0'];
        if (!bgImage(T, T.bg, 'sky', { back: C.indigo })) {
          BANDS.forEach((c, i) => el('rect', { x: -1400, y: 700 - i * 450 - (i === BANDS.length - 1 ? 2000 : 0), width: 3800, height: i === 0 ? 1400 : 450 + (i === BANDS.length - 1 ? 2000 : 0), fill: c }, skyV));
          stars(T, skyV, [[80, 60], [900, 120], [200, -300], [760, -500], [60, -800], [940, -900], [400, -1100], [700, 250]]);
        }
        skyGlow(T, skyV);   // 하늘 꼭대기 빛: 단색 원 셋 → 반투명 방사형(2026-10-28)
        const [lf1, lf2, br] = bgUrl('sky') ? ['#8E93C4', '#7C82B6', '#4E4868'] : ['#35604A', C.pine, C.bark];
        const tu = artUrl('treetop');
        if (tu) el('image', { href: tu, x: -50, y: 246, width: 1100, height: 1100 * 805 / 1128, filter: 'url(#pp)' }, skyV);
        else T.paper(skyV, [['circle', { cx: 500, cy: 720, r: 300, fill: lf1 }], ['circle', { cx: 200, cy: 640, r: 160, fill: lf2 }], ['circle', { cx: 820, cy: 650, r: 170, fill: lf2 }], ['path', { d: 'M150 500 H850 V530 H150 Z', fill: br }]]);
        for (let k = 0; k < 6; k++) {
          const y = 255 - k * 450;
          [[-120, 0], [140, -20], [660, -10], [900, 10], [1120, -20]].forEach(([x, dy], j) => {
            if (!bgUrl('sky')) { el('ellipse', { cx: x, cy: y + dy, rx: 140, ry: 46, fill: j % 2 ? C.snow : '#DCD6EA', opacity: .95 }, skyV); return; }
            const cy = y + dy, cream = (j + k) % 2, f = cream ? '#F1E4C6' : '#CDBFD9';
            const cu = artUrl(cream ? 'cloud_cream' : 'cloud_lilac');
            if (cu) { const [iw, ih] = cream ? [557, 307] : [633, 349], w = 300, h = w * ih / iw; el('image', { href: cu, x: x - w / 2, y: cy + 26 - h, width: w, height: h, filter: 'url(#pp)' }, skyV); }
            else T.paper(skyV, [['path', { d: `M${x - 150} ${cy + 26} Q${x - 150} ${cy - 6} ${x - 112} ${cy - 4} Q${x - 96} ${cy - 44} ${x - 46} ${cy - 30} Q${x - 10} ${cy - 66} ${x + 40} ${cy - 36} Q${x + 92} ${cy - 50} ${x + 112} ${cy - 10} Q${x + 150} ${cy - 8} ${x + 152} ${cy + 26} Z`, fill: f }]]);
          });
        }
        const rg = rs.ropeGood = el('g', {}, skyV);
        el('rect', { x: 250, y: -200, width: 150, height: 700, fill: 'transparent' }, rg);
        if (!ropeArt(T, rg, 'rope_good', 325, 484, .59)) {
          T.paper(rg, [['path', { d: 'M325 -3400 V470', stroke: C.gold, 'stroke-width': 26, fill: 'none' }], ['ellipse', { cx: 325, cy: 470, rx: 26, ry: 18, fill: C.gold }]]);
          el('path', { d: 'M325 -3400 V460', stroke: '#B88A3A', 'stroke-width': 26, 'stroke-dasharray': '6 18', fill: 'none' }, rg);
        }
        [[292, 300], [360, 200], [300, 90], [355, 380]].forEach(([x, y]) => el('path', { d: `M${x} ${y - 14} L${x + 4} ${y - 4} L${x + 14} ${y} L${x + 4} ${y + 4} L${x} ${y + 14} L${x - 4} ${y + 4} L${x - 14} ${y} L${x - 4} ${y - 4} Z`, fill: '#FFF3C4' }, rg));
        boy = mkBoy(T, skyV, 440, 510, 1); girl = mkGirl(T, skyV, 580, 510, .92);
        rg.style.transform = 'translateY(-900px)';
        see([boy, girl, [300, 350]], null, 0);   // 세로: 오누이와 줄이 내려올 자리
      },
      sorghum() {
        const sorgArt = bgImage(T, T.bg, 'sorghum', { back: '#301a25' });
        if (!sorgArt) {
          sky(T, T.bg, '#8B7BB8');
          T.paper(T.bg, [['path', { d: 'M-300 360 Q200 200 600 300 Q850 180 1300 280 V700 H-300 Z', fill: '#4E5A70' }]]);
          T.paper(T.bg, [['rect', { x: -300, y: 470, width: 1600, height: 500, fill: '#7A6A48' }]]);
        }
        const s = rs.sorg = mkTiger(T, T.world, 500, 540, 1.2); s.P.wear('scarf'); s.P.setBelly(2.4); rs.tiger = s;
        const front = el('g', {}, T.world);
        for (let i = -3; i < 16 && !sorgArt; i++) {
          if (i >= 5 && i <= 9) continue;
          const x = -60 + i * 72, h = 300 + (i % 3) * 40;
          T.paper(front, [['path', { d: `M${x} 600 V${560 - h}`, stroke: C.pine, 'stroke-width': 7 }], ['ellipse', { cx: x, cy: 540 - h, rx: 16, ry: 32, fill: '#C98A3A' }]]);
        }
        SH.sorghum(0);
      },
      heaven() {
        const OX = orbX();
        const drawOrb = girlFace => (T2, g) => {
          const P = {};
          P.sun = T.el('g', {}, g);
          const su = artUrl('sun_plain'), mu = artUrl('moon_plain');
          if (su) T.el('image', { href: su, x: -124, y: -120, width: 248, height: 240, filter: 'url(#pp)' }, P.sun);
          else { for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; T.el('path', { d: `M${Math.cos(a - .12) * 84} ${Math.sin(a - .12) * 84} L${Math.cos(a) * 120} ${Math.sin(a) * 120} L${Math.cos(a + .12) * 84} ${Math.sin(a + .12) * 84} Z`, fill: C.amber }, P.sun); } T.paper(P.sun, [['circle', { r: 86, fill: C.gold }]]); }
          P.moon = T.el('g', {}, g);
          if (mu) T.el('image', { href: mu, x: -88, y: -89, width: 176, height: 179, filter: 'url(#pp)' }, P.moon);
          else T.paper(P.moon, [['circle', { r: 86, fill: C.snow }], ['circle', { cx: -50, cy: -40, r: 12, fill: '#DCD6EA' }], ['circle', { cx: 52, cy: 44, r: 9, fill: '#DCD6EA' }]]);
          T.el('rect', { x: -120, y: -120, width: 240, height: 240, fill: 'transparent' }, g);
          drawKidFace(T, g, girlFace, 0, 8, 1.6);
          P.set = s => { P.sun.setAttribute('opacity', s ? 1 : 0); P.moon.setAttribute('opacity', !s ? 1 : 0); };
          return P;
        };
        if (bgImage(T, T.bg, 'heaven', { back: C.indigo })) {
          const nu = bgUrl('heavenNight');
          rs.nightVeil = nu ? place(T, T.bg, nu, FULL) : el('rect', { x: -1400, y: -1400, width: 3800, height: 3400, fill: C.night, opacity: .62 }, T.bg);
          rs.nightVeil.__full = !!nu; rs.nightVeil.style.transition = 'opacity 1s'; rs.skyRect = null;
        } else { rs.nightVeil = null; rs.skyRect = sky(T, T.bg, C.indigo); rs.skyRect.style.transition = 'fill 1s'; }
        rs.starG = el('g', {}, T.bg); stars(T, rs.starG, [[80, 60], [420, 90], [560, 40], [640, 250], [930, 300], [60, 300], [360, 260]]);
        rs.starG.style.transition = 'opacity 1s';
        if (!rs.nightVeil) {
          T.paper(T.bg, [['path', { d: 'M-300 400 Q200 320 600 380 Q850 320 1300 380 V900 H-300 Z', fill: C.pine }]]);
          T.paper(T.bg, [['rect', { x: -300, y: 480, width: 1600, height: 500, fill: C.leaf }]]);
          drawHouse(T, T.bg, 800, 500, .6);
        }
        rs.sunKid = mk(T, T.world, OX[0], 170, drawOrb(false), .9); rs.moonKid = mk(T, T.world, OX[1], 170, drawOrb(true), .9);
        rs.sunKid.P.set(true); rs.moonKid.P.set(false); rs.OX = OX; rs.night = false; rs.swapped = false;
        boy = rs.sunKid; girl = rs.moonKid;
        see([[OX[0] - 112, OX[1] + 108]], null, 0, { skip: [boy, girl] });
      },
    };
    const rSetSky = day => {
      const nv = rs.nightVeil;
      if (nv) nv.style.opacity = day ? 0 : nv.__full ? 1 : .62; else if (rs.skyRect) rs.skyRect.style.fill = day ? '#F2DFA8' : C.indigo;
      rs.starG.style.opacity = day ? 0 : 1;
      const g = rs.swapped ? rs.moonKid : rs.sunKid, b = rs.swapped ? rs.sunKid : rs.moonKid;
      /* 바꾼 뒤: 동생 = 해님(moonKid), 오빠 = 달님(sunKid) */
      const girlSun = rs.moonKid, boyMoon = rs.sunKid;
      if (rs.swapped) { girlSun.body.style.opacity = day ? 1 : .7; boyMoon.body.style.opacity = day ? .7 : 1; }
    };
    const rSet = key => {
      T.clear(); camSnap(500, 280, 1);
      rs.n[key] = (rs.n[key] || 0) + 1; rs.tag = key;
      if (key === 'hill0' || key === 'hill1' || key === 'hill2') return rSets.hill(+key.slice(4));
      if (key === 'tree') return rs.n.tree === 1 ? rSets.tree1() : rSets.tree2();
      (rSets[key] || (() => console.warn('[read] set 모름', key)))();
    };
    /* 오누이 달리기 (뒷마당) */
    const rRun = async (dx, dur = 560) => {
      const nb = boy.x + dx, ng = girl.x + dx;
      AudioFX.whoosh();
      await Promise.all([boy.move(nb, 520, dur), girl.move(ng, 520, dur), boy.hop(24, dur), girl.hop(24, dur), rs.yard.to(rYardCam(nb), 280, 1, dur)]);
    };
    /* 세로 시점: 뒷마당 판 — 마당 카메라는 가로와 같고, 무대 위 시점만 옮긴다 */
    const yardShot = {
      jar: (yd, J, d = 700) => see([[vx(yd, J.hide[1]) - 45, vx(yd, J.hide[0]) + 60]], null, d, { skip: [boy, girl] }),   // 숨는 큰 장독
      prowl: (yd, J, d = 1300) => see([[vx(yd, J.prowl[1]) - 88, vx(yd, J.prowl[1]) + 88]], [[vx(yd, J.hide[1]) - 45, vx(yd, J.hide[0]) + 60]], d, { skip: [boy, girl, ...TIGERS] }),   // 두리번거리는 호랑이와 장독
      out: (yd, J, d = 700) => see([[vx(yd, J.out[1]) - 55, vx(yd, J.out[0]) + 60]], null, d, { skip: [boy, girl, ...TIGERS] }),   // 장독 앞으로 나온 오누이
    };
    const rClimb = async i => {
      const tree = rs.tree, gecko = !!(boy.P.art && artUrl('boy_gecko'));
      yeongcha(T, i); if (!rInst()) elfx('el_tree_climb', .6);
      const climbArt = gecko && i < 5;
      const by = i === 5 ? rTOP.b[1] : 560 - i * rCLIMB, gy = i === 5 ? rTOP.g[1] : by + (climbArt ? 96 : 80);
      if (climbArt) {
        boy.P.pose('climb'); girl.P.pose('climb');
        boy.move(618, by - 30, 420); rScramble(boy, i % 2 ? 1 : -1);
        setTimeout(() => { girl.move(664, gy - 30, 420); rScramble(girl, i % 2 ? -1 : 1); }, 230);
      } else {
        boy.P.pose('stand'); girl.P.pose('stand');
        boy.move(i === 5 ? rTOP.b[0] : 610, by, 420); girl.move(i === 5 ? rTOP.g[0] : 560, gy, 420);
        boy.hop(10, 420); girl.hop(10, 420);
      }
      tree.to(560, Math.max(bgUrl('tree') ? 112 : -1e9, Math.min(280, by - 60)), 1, 420);
      if (i === 5) treeShot.top(tree, rTOP);   // 세로: 오른쪽 가지 위로
      setTimeout(() => T.pop(i % 2 || i >= 4 ? 300 : 760, 200, '영차!', C.pine), 420); // 다 올라간 뒤에 띄운다. 4·5번째는 오누이가 오른쪽 가지 끝으로 가므로 왼쪽에
      await sleep(450);
    };
    const rCut = {
      roar: () => (cutArt(T, 'cut_roar', 'boom', 2400, () => cutVoice('cut_roar')) || T.cut(svg => {
        el('rect', { width: 400, height: 300, fill: '#0b0a1a' }, svg);
        const g = el('g', { transform: 'translate(200,300) scale(1.5)', opacity: .92 }, svg); drawTiger(T, g);
        el('text', { x: 200, y: 60, 'text-anchor': 'middle', 'font-size': 52, fill: C.persimmon, stroke: '#fff', 'stroke-width': 7, 'paint-order': 'stroke', 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: T.tr('어흥!') }, svg);
        cutVoice('cut_roar');
      }, { sfx: 'boom', hold: 2400 })),
      gulp: () => { AudioFX.gulp && AudioFX.gulp(); return T.cut(svg => { el('rect', { width: 400, height: 300, fill: '#0b0a1a' }, svg); el('text', { x: 200, y: 165, 'text-anchor': 'middle', 'font-size': 56, fill: C.cream, 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: T.tr('꿀꺽…') }, svg); }, { hold: 2200 }); },
      mimic: () => T.cut(svg => {
        const g = el('g', { transform: 'translate(200,290) scale(1)' }, svg);
        const P = drawTiger(T, g); P.wear('scarf'); P.setBelly(2.5);
        el('text', { x: 200, y: 44, 'text-anchor': 'middle', 'font-size': 30, fill: C.bean, stroke: '#fff', 'stroke-width': 6, 'paint-order': 'stroke', 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: T.tr('엄마 흉내 내야지~') }, svg);
        cutVoice('cut_mimic', 450);
      }, { sfx: 'whoosh', hold: 2600 }),
      creak: () => T.cut(svg => {
        if (!ropeArt(T, svg, 'rope_bad', 200, 150, .3, -20)) el('path', { d: 'M200 0 V120 Q210 150 196 180', stroke: '#9A8466', 'stroke-width': 7, fill: 'none', 'stroke-dasharray': '30 6' }, svg);
        const g = el('g', { transform: 'translate(200,300) scale(.85)' }, svg); const P = drawTiger(T, g); P.setBelly(2.4);
        el('text', { x: 200, y: 50, 'text-anchor': 'middle', 'font-size': 34, fill: C.bean, stroke: '#fff', 'stroke-width': 7, 'paint-order': 'stroke', 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: T.tr('삐걱… 삐걱…') }, svg);
        cutVoice('cut_creak', 500);
      }, { hold: 3300 }),
      snap: () => (cutArt(T, 'cut_snap', ropeSnap, 2800, () => cutVoice('cut_snap', 250)) || T.cut(svg => {
        const g = el('g', { transform: 'translate(200,320) scale(.85) rotate(12)' }, svg); const P = drawTiger(T, g); P.oMouth(); P.setBelly(2.4);
        el('text', { x: 200, y: 50, 'text-anchor': 'middle', 'font-size': 64, fill: C.bean, stroke: '#fff', 'stroke-width': 7, 'paint-order': 'stroke', 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: T.tr('뚝!') }, svg);
        cutVoice('cut_snap', 250);
      }, { sfx: 'pow', hold: 2800 })),
      bump: () => (cutArt(T, 'cut_bump', 'thud', 3000, () => cutVoice('cut_bump', 350)) || T.cut(svg => {
        const g = el('g', { transform: 'translate(200,300) scale(.8)' }, svg); const P = drawTiger(T, g); P.wear('bump'); P.oMouth(); P.setBelly(2.4);
        el('text', { x: 200, y: 50, 'text-anchor': 'middle', 'font-size': 44, fill: C.bean, stroke: '#fff', 'stroke-width': 7, 'paint-order': 'stroke', 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: T.tr('쿵! 엉덩방아') }, svg);
        cutVoice('cut_bump', 350);
      }, { sfx: 'thud', hold: 3000 })),
    };
    const rKid = who => (verb, a1) => {
      const k = who === 'boy' ? boy : girl;
      if (verb === 'at') return;
      if (verb === 'wave') { AudioFX.pop(); k.hop(26); wave(T, k); T.pop(k.x, k.y - 200, '안녕!', C.pine); return; }
      if (verb === 'hop') return k.hop(20);
      if (verb === 'pose') {
        if (a1 === 'rope' && who === 'boy') return (async () => {
          const GAP = boy.P.art ? ROPE_GAP : 140; rs.RX = boy.P.art ? 325 : 360; rs.GAP = GAP;
          see([[rs.RX - 82, rs.RX + 82]], null, 700, { skip: [boy, girl] });   // 세로: 동아줄을 가운데로 — 위로 긴 오르기는 세로 화면 그대로
          if (!rInst()) await Promise.all([boy.move(rs.RX, 330, 600), girl.move(rs.RX, 330 + GAP, 600)]); else { boy.place(rs.RX, 330); girl.place(rs.RX, 330 + GAP); }
          boy.P.pose('rope'); girl.P.pose('rope');
        })();
        if (a1 === 'rope') return;
        k.P.pose(a1);
        if (a1 === 'hug' && !rInst() && rs.tag === 'tree') { /* 덜덜 떤다 */ const tr = tremble(k); setTimeout(() => tr.cancel(), 2500); }
        return;
      }
      console.warn('[read] 오누이 동사 모름', who, verb);
    };
    const rTigerAct = (verb, a1, a2) => {
      const t = rs.tiger || rTiger;
      if (verb === 'at') {
        const [x, y] = String(a1).split(',').map(Number);
        if (rs.tag === 'backyard') return (async () => {
          const p = rs.prowl = mkTiger(T, rs.yard, rYJ.prowl[0], 530, 1); p.P.wear('scarf'); p.P.setBelly(2.4); p.face('right');
          if (rs.yard.__noop) return;
          yardShot.prowl(rs.yard, rYJ);
          await p.move(rYJ.prowl[1], 530, 1400);
          p.face('left'); await sleep(350); p.face('right'); await sleep(350); p.face('left');
          T.pop(rYARD ? rYJ.prowl[1] - 40 : 500, 170, '두리번두리번', C.bean);
        })();
        if (/^hill/.test(rs.tag)) { T.world.appendChild(rTiger.pos); rTiger.place(rs.tx, rs.hideY); return; }
        t.place(x, y); return;
      }
      if (verb === 'enter') {
        if (a1 === 'well') return (async () => {
          const tree = rs.tree;
          const zo = tree.to(...rTREE_WIDE, .58, rInst() ? 0 : 1400); treeShot.wide1(tree, rTOP, 1400); await zo;
          const tg = rs.tiger = mkTiger(T, tree, -300, 560, 1.1); tg.P.wear('scarf'); tg.P.setBelly(2.4); tg.face('right');
          await tg.move(420, 560, 1500);
        })();
        return (async () => {   // 고개 바위 뒤에서 불쑥
          await tiger_peek();
        })();
      }
      if (verb === 'belly') { t.P.setBelly(+a1); t.wiggle(4, 220); return; }
      if (verb === 'exit') {
        if (rs.tag === 'backyard') return (async () => {
          const p = rs.prowl; await p.move(rYJ.prowl[0] - 120, 530, 1300); p.pos.remove();
          boy.setScale(1); girl.setScale(.92);
          rs.yard.appendChild(boy.pos); rs.yard.appendChild(girl.pos);
          yardShot.out(rs.yard, rYJ);
          await Promise.all([boy.move(rYJ.out[0], 520, 500), girl.move(rYJ.out[1], 520, 500), boy.hop(30, 500), girl.hop(30, 500)]);
        })();
        if (rs.tag === 'sorghum') return (async () => { t.face('right'); AudioFX.whoosh(); SH.sorghumAway(); await Promise.all([t.move(1250, 380, 1800, 'ease-in'), T.anim(t.body, [{ transform: 'scale(1)' }, { transform: 'scale(.5)' }], 1800)]); })();
        return (async () => { t.face('right'); SH.hillAway(900); await Promise.all([t.move(1250, 500, 900, 'ease-in'), t.hop(30, 450)]); t.face('left'); })();
      }
      if (verb === 'wear') { t.P.wear(a1); return; }
      if (verb === 'face') { t.face(a1); return; }
      if (verb === 'walk') { const [x, y] = String(a1).split(',').map(Number); if (x > 1000 && /^hill/.test(rs.tag)) SH.hillAway(1300); return t.move(x, y, 1500, 'ease-in').then(() => t.face('left')); }
      if (verb === 'well') return;
      if (verb === 'bucket') return (async () => {
        const b = rs.bucket;
        await T.anim(b, [{ transform: 'translate(560px,-120px)' }, { transform: 'translate(600px,305px)' }], { duration: 700, easing: 'ease-in' });
        b.setAttribute('transform', 'translate(600,305)'); b.style.transform = '';
        AudioFX.splash(); T.pop(680, 260, '첨벙!', C.indigo);
        rs.refl.animate([{ scale: 1 }, { scale: '1.08 .9' }, { scale: '.94 1.06' }, { scale: 1 }], { duration: 700 });
        await sleep(600);
        giggle(T); T.pop(500, 120, '킥킥!', C.bean);
        await T.anim(rs.refl, [{ rotate: '0deg' }, { rotate: '-6deg' }, { rotate: '6deg' }, { rotate: '-4deg' }, { rotate: '0deg' }], 700);
      })();
      if (verb === 'lookup') { t.hop(30); return; }
      if (verb === 'oil' && a1 === 'slip') return (async () => {
        const tt = rs.tt;
        for (let k = 0; k < 2; k++) {
          await tt.move(640, 380, 700); AudioFX.slide(); T.pop(760, 180 + k * 30, k ? '쭈르륵!' : '미끌!', C.bean);
          await tt.move(640, 560, 380, 'ease-in'); AudioFX.thud(); tt.wiggle(10, 300); await sleep(250);
        }
      })();
      if (verb === 'axe') return rAxe();
      if (verb === 'rope') return (async () => { t.face('left'); await t.move(500, 250, 1600, 'ease-in-out'); })();
      if (verb === 'fall') return (async () => {
        if (!rInst()) sfx('whistle_down', .7);
        const ropeG = rs.rrope; if (ropeG) ropeG.remove();
        t.P.wear('bump'); t.P.oMouth(); t.P.setBelly(1.5);
        await t.move(500, 540, 450, 'ease-in');
        const stars3 = el('g', {}, T.fx);
        dizzyArt(T, stars3);
        stars3.animate([{ transform: 'translate(500px,245px) rotate(0)' }, { transform: 'translate(500px,245px) rotate(360deg)' }], { duration: 1200, iterations: 3 });
        setTimeout(() => stars3.remove(), 3700);
      })();
      console.warn('[read] 호랑이 동사 모름', verb, a1);
    };
    const tiger_peek = async () => {
      const TX = rs.tx;
      await sleep(rInst() ? 0 : 250);
      if (rInst()) return;
      if (P()) await SH.hillRock(700);   // 세로: 바위 쪽으로 먼저
      await rTiger.move(TX, rs.peekY, 380, 'ease-out'); await sleep(250);
      T.world.appendChild(rTiger.pos); AudioFX.hop();
      SH.hillTalk(800);   // 세로: 엄마 앞으로 내려서는 호랑이를 따라
      await Promise.all([rTiger.move(630, 500, 500), rTiger.hop(50, 500)]);
    };
    const rAxe = async () => {
      const tree = rs.tree, tt = rs.tt;
      if (!rInst()) { const zc = (bgUrl('tree') ? tree.to(800, 150, 1, 900) : tree.to(500, -200, 1, 900)); treeShot.kids(); await zc; }
      const split = el('g', {}, T.fx);
      const cpT = el('clipPath', { id: 'splitTop' }, split); el('rect', { x: -1400, y: -1400, width: 3800, height: 1676 }, cpT);
      const cpB = el('clipPath', { id: 'splitBot' }, split); el('rect', { x: -1400, y: 284, width: 3800, height: 1600 }, cpB);
      const top = el('g', { 'clip-path': 'url(#splitTop)' }, split), bot = el('g', { 'clip-path': 'url(#splitBot)' }, split);
      if (!treeArt(T, top, 1.6, TREE_PX.branch, [500, 262])) {
        sky(T, top, C.indigo); stars(T, top, [[120, 60], [880, 80], [300, 30], [760, 200]]);
        T.paper(top, [['circle', { cx: 500, cy: 40, r: 200, fill: '#35604A' }], ['path', { d: 'M180 250 H820 V282 H180 Z', fill: C.bark }]]);
      }
      const sb = mkBoy(T, top, 560, 256, .95), sg = mkGirl(T, top, 440, 256, .88);
      sb.P.pose('hug'); sg.P.pose('hug');
      const tr1 = tremble(sb), tr2 = tremble(sg);
      if (!treeArt(T, bot, 1.8, TREE_PX.trunkMid, [500, 480])) { sky(T, bot, '#2A3558'); T.paper(bot, [['rect', { x: 430, y: 280, width: 140, height: 400, fill: C.bark }]]); }
      const notches = el('g', {}, bot);
      for (let k = 0; k < 14; k++) el('image', { href: AS + ART.axe_mark, x: 440, y: 148 + k * 40, width: 30, height: 35, filter: 'url(#pp)' }, notches); // 도끼 자국 그림 (V자)
      const st = mkTiger(T, bot, 470, 580, .9); st.P.wear('scarf'); st.P.setBelly(2.4); st.P.wear('axe');
      el('rect', { x: -1400, y: 274, width: 3800, height: 12, fill: C.gold }, split);
      treeShot.split();
      let ny = 0;
      for (let k = 0; k < 7; k++) {
        kok(T); T.pop(640, 360, '콕!', C.bean); st.P.chop(); st.hop(12, 360);
        ny += 40; T.anim(notches, [{ transform: `translateY(${ny - 40}px)` }, { transform: `translateY(${ny}px)` }], 360);
        await sleep(640);
      }
      tr1.cancel(); tr2.cancel(); split.remove();
      tt.P.wear('axe'); tt.place(640, 240);
      const zw = tree.to(...rTREE_WIDE, .58, 900); treeShot.near(tt); await zw;
    };
    const READ_ACTS = {
      set: key => { if (introDone) { if (key === 'door' || key === 'backyard' || key === 'tree' || key === 'wellTop') bgmFor('el_sunmoon_tense'); else if (key === 'sky' || key === 'sorghum' || key === 'heaven') bgmFor('el_sunmoon_bgm'); }
        if (key === 'kitchen') amb('fire_crackle', .25, 3); else if (key === 'hill2') { amb('crickets_night_1', .25, 4); daeg(); } else if (key === 'backyard') amb('crickets_night_2', .25, 4); else stopAmb(); return rSet(key); },
      daeg: () => daeg(),
      cam: (a, b) => {
        if (P()) { if (/^hill/.test(rs.tag) && a !== 'wide' && a !== 'snap') return SH.hillTalk(600); return; }   // 세로: 대본의 가로용 카메라 대신 see 가 맡는다(확대 없음)
        if (a === 'wide') return rInst() ? camSnap(500, 280, 1) : camWide(600);
        if (a === 'snap') { const [x, y, z] = String(b).split(',').map(Number); return camSnap(x, y, z || 1); }
        let [x, y, z] = String(a).split(',').map(Number);
        if (z > 1.3) { x = 500; y = 320; z = 1.3; }
        return rInst() ? camSnap(x, y, z || 1) : camTo(x, y, z || 1, 600);
      },
      mom: (verb, a1) => {
        if (verb === 'at') { const [x, y] = String(a1).split(',').map(Number); mom.place(x, y); if (rs.tag === 'kitchen') SH.kitchenMom(0); return; }
        if (verb === 'face') { mom.face(a1); return; }
        if (verb === 'wave') { wave(T, mom); return; }
        if (verb === 'hide') { mom.pos.remove(); if (/^hill/.test(rs.tag)) SH.hillTiger(700); return; }
        if (verb === 'basket') { if (a1 === 'on') { mom.P.holdBasket(true); mom.P.setCakes(5); mom.P.smile && mom.P.smile(); if (rs.tag === 'kitchen') SH.kitchenMom(1000); } else { mom.P.holdBasket(false); mom.P.setCakes(0); } return; }
        if (verb === 'walk') {
          let [x, y] = String(a1).split(',').map(Number);
          if (/^hill/.test(rs.tag) && x < 1000) x = 300;
          if (x > 1000) mom.face('right');
          return mom.move(x, y, x > 1000 ? (rs.tag === 'cottage' ? 1800 : 1400) : 1500);
        }
        console.warn('[read] 엄마 동사 모름', verb);
      },
      boy: rKid('boy'), girl: rKid('girl'),
      tiger: rTigerAct,
      cake: (verb, n) => {
        if (verb !== 'fly') return;
        n = +n;
        return (async () => {
          if (rs.tag === 'kitchen') {
            if (P()) await SH.plate(800);   // 세로: 떡 접시 쪽으로(받은 뒤 mom:basket:on 에서 엄마에게 돌아간다)
            for (let i = 0; i < n && i < rs.plateCakes.length; i++) {
              const c = rs.plateCakes[i], [x1, y1] = rToBasket(i);
              if (rInst() || sfx('marimba_' + Math.min(8, i + 1), .8) === false) T.tone(500 + i * 90, .15, { type: 'triangle', vol: .18 });
              c.g.setAttribute('opacity', 0);
              await rFly(c.x, c.y, x1, y1, 1.8, 450, c.k);
              mom.P.setCakes(i + 1); mom.P.holdBasket(true); AudioFX.pop();
            }
            if (!rInst()) sfx('tada', .7);
            return;
          }
          const t = rs.tiger || rTiger;
          for (let k = 0; k < n; k++) {
            const [x0, y0] = rToBasket(Math.max(0, Math.min(4, Math.ceil((6 - rs.given) * 5 / 6) - 1)));
            rs.given++; rBasket();
            await rFly(x0, y0, t.x, t.y - 140, 1.4, 360, k);
            AudioFX.chomp();
          }
          AudioFX.gulp && AudioFX.gulp();
        })();
      },
      door: (verb, a1) => {
        if (verb === 'hand') return (async () => {
          const paw = rs.paw = el('g', { transform: 'translate(500,320)' }, T.world);
          if (!rHandArt(paw, 'paw_flour', 150, 160)) {
            T.paper(paw, [['ellipse', { cx: 0, cy: 10, rx: 70, ry: 62, fill: C.snow }], ['ellipse', { cx: 0, cy: 20, rx: 28, ry: 20, fill: C.pink }]]);
            [-40, -14, 14, 40].forEach(x => { el('ellipse', { cx: x, cy: -44, rx: 16, ry: 18, fill: C.snow, stroke: '#CFC8BA', 'stroke-width': 3 }, paw); el('path', { d: `M${x - 6} -58 L${x} -86 L${x + 6} -58 Z`, fill: C.ink }, paw); });
          }
          AudioFX.slide(); SH.doorPaw();
          await T.anim(paw, [{ transform: 'translate(500px,320px) scale(.1)' }, { transform: 'translate(500px,320px) scale(1.2)' }], { duration: 600, easing: 'cubic-bezier(.3,1.6,.5,1)' });
          paw.setAttribute('transform', 'translate(500,320) scale(1.2)'); paw.style.transform = '';
        })();
        if (verb === 'hole') return (async () => {
          if (rs.paw) { rs.paw.remove(); rs.paw = null; }
          SH.doorHole();
          const cp = el('clipPath', { id: 'peekHole' }, T.world), circ = el('circle', { cx: 500, cy: 300, r: 0 }, cp);
          const inside = el('g', { 'clip-path': 'url(#peekHole)' }, T.world);
          const fu = artUrl('peek_fur'), eu = artUrl('peek_eye');
          if (fu) el('image', { href: fu, x: 50, y: -123, width: 900, height: 900 * 964 / 1024, preserveAspectRatio: 'none' }, inside);
          else { el('rect', { x: 0, y: 0, width: 1000, height: 600, fill: C.persimmon }, inside); ['M180 60 L260 120 L170 150 Z', 'M820 60 L740 120 L830 150 Z', 'M470 30 L500 110 L530 30 Z'].forEach(d => el('path', { d, fill: C.stripe }, inside)); }
          const eye = rs.eye = origin(el('g', {}, inside), 500, 300);
          if (eu) el('image', { href: eu, x: 300, y: 111, width: 400, height: 377, filter: 'url(#pp)' }, eye);
          else { el('ellipse', { cx: 500, cy: 300, rx: 190, ry: 180, fill: '#fff' }, eye); el('circle', { cx: 500, cy: 310, r: 110, fill: C.ink }, eye); el('circle', { cx: 548, cy: 256, r: 34, fill: '#fff' }, eye); }
          const rim = el('circle', { cx: 500, cy: 300, r: 0, fill: 'none', stroke: '#E9DCC0', 'stroke-width': 18, 'stroke-dasharray': '10 6' }, T.world);
          AudioFX.poke(); elfx('el_paper_poke', .9); T.pop(620, 180, '콕!', C.bean);
          for (let r = 10; r <= 200; r += 10) { circ.setAttribute('r', r); rim.setAttribute('r', r); if (!rInst()) await sleep(16); }
        })();
        if (verb === 'eye') return (async () => {
          if (!rs.eye) return;
          for (let k = 0; k < 2; k++) { await T.anim(rs.eye, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(.08)' }, { transform: 'scaleY(1)' }], 320); await sleep(150); }
          T.pop(820, 120, '깜빡깜빡', C.pine);
        })();
      },
      kids: (verb, a1) => {
        if (verb === 'run') return (async () => {
          if (!rs.hidden) { for (let i = 1; i <= 2; i++) { await rRun(rYJ.run1); await sleep(150); } }
          else { for (let i = 1; i <= 3; i++) { await rRun(rYJ.run2); await sleep(150); } }
        })();
        if (verb === 'hide') return (async () => {
          AudioFX.slide();
          const yard = rs.yard, jarsG = rs.hideJar.parentNode;
          yard.insertBefore(boy.pos, jarsG); yard.insertBefore(girl.pos, jarsG);
          yardShot.jar(yard, rYJ);
          await Promise.all([boy.move(rYJ.hide[0], rYJ.hideY, 500), girl.move(rYJ.hide[1], rYJ.hideY, 500), boy.hop(40, 500), girl.hop(40, 500)]);
          boy.setScale(rYJ.hideS); girl.setScale(rYJ.hideS * .92); rs.hidden = true;
        })();
        if (verb === 'climb') return (async () => { for (let i = 1; i <= 5; i++) await rClimb(i); })();
        if (verb === 'top') return (async () => {
          const tree = rs.tree;
          if (rs.n.tree === 1 || rs.tag !== 'tree') { boy.P.pose('stand'); girl.P.pose('stand'); }
          boy.place(rTOP.b[0], rTOP.b[1]); girl.place(rTOP.g[0], rTOP.g[1]);
          const zo = tree.to(...rTREE_WIDE, .58, rInst() ? 0 : 1400);
          if (rs.n.tree === 1) treeShot.wide1(tree, rTOP, 1400); else treeShot.under(tree, rs.tt, 0);
          await zo;
        })();
        if (verb === 'rope') return (async () => {
          const RX = rs.RX, GAP = rs.GAP || ROPE_GAP;
          for (let i = 1; i <= 3; i++) { rs.step++; const by = 330 - rs.step * 450; AudioFX.whoosh(); yeongcha(T, rs.step); boy.move(RX, by, 650); girl.move(RX, by + GAP, 650); rs.skyV.to(500, by + 30, 1, 650); await sleep(700); }
        })();
      },
      clouds: () => (async () => {
        const RX = rs.RX, GAP = rs.GAP || ROPE_GAP;
        for (let i = 1; i <= 3; i++) { rs.step++; const by = 330 - rs.step * 450; AudioFX.whoosh(); yeongcha(T, rs.step); boy.move(RX, by, 650); girl.move(RX, by + GAP, 650); rs.skyV.to(500, by + 30, 1, 650); await sleep(700); }
        await sleep(500); AudioFX.fanfare();
      })(),
      oil: () => (async () => {
        const bottle = rs.bottle;
        if (!rInst()) { const zi = rs.tree.to(700, 300, .85, 900); treeShot.oil(rs.tree); await zi; }
        await T.anim(bottle, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-60deg)' }], 400);
        bottle.style.transform = 'rotate(-60deg)'; AudioFX.slide();
        for (let hgt = 0; hgt <= 540; hgt += 27) { rs.oil.__clip.setAttribute('height', hgt); await sleep(16); }
        T.pop(640, 110, '주르륵', C.gold);
      })(),
      rope: (verb) => {
        if (verb === 'good') return (async () => { ropeDown(); await T.anim(rs.ropeGood, [{ transform: 'translateY(-900px)' }, { transform: 'translateY(0)' }], { duration: 1500, easing: 'ease-out' }); rs.ropeGood.style.transform = 'translateY(0)'; AudioFX.jingle(); })();
        if (verb === 'bad') return (async () => {   // 호랑이도 하늘에 빌자 낡은 줄이 스르르
          const g = rs.rrope = el('g', {}, T.world);
          if (!ropeArt(T, g, 'rope_bad', 500, 300, .35)) T.paper(g, [['path', { d: 'M500 -3400 V260 Q515 320 493 380', stroke: '#9A8466', 'stroke-width': 8, fill: 'none', 'stroke-dasharray': '40 7' }]]);
          AudioFX.bell(); if (!rInst()) short('whistle_wobble', .6, 1.8);
          await T.anim(g, [{ transform: 'translateY(-700px)' }, { transform: 'translateY(0)' }], { duration: 1500, easing: 'ease-out' });
        })();
        if (verb === 'snap') return (async () => { creak(T); const g = rs.rrope; if (g) { T.anim(g, [{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-500px)', opacity: 0 }], { duration: 900 }); } })();
      },
      sky: verb => {
        if (verb === 'night') { rs.night = true; rSetSky(false); const nv = rs.nightVeil; if (!nv && rs.skyRect) rs.skyRect.style.fill = C.indigo; rs.starG.style.opacity = 1; if (nv) nv.style.opacity = nv.__full ? 1 : .62; AudioFX.bell(); return; }
        if (verb === 'day') return (async () => {
          if (rs.night && !rs.swapped) {   // "우리 바꾸자!" — 해와 달이 자리를 바꾼다
            AudioFX.swish && AudioFX.swish(); try { AudioFX.sfx('shimmer', .5); } catch (e) { /* 무시 */ }
            await Promise.all([rs.sunKid.move(rs.OX[1], 170, 1000), rs.moonKid.move(rs.OX[0], 170, 1000)]);
            rs.sunKid.P.set(false); rs.moonKid.P.set(true); rs.swapped = true;
          }
          rs.night = false;
          const nv = rs.nightVeil;
          if (nv) nv.style.opacity = 0; else if (rs.skyRect) rs.skyRect.style.fill = '#F2DFA8';
          rs.starG.style.opacity = 0;
          if (rs.swapped) { rs.moonKid.body.style.opacity = 1; rs.sunKid.body.style.opacity = .7; }
        })();
      },
      cut: k => (rCut[k] ? rCut[k]() : console.warn('[read] cut 모름', k)),
      fx: n => {
        if (n === 'pop_out') { tigerSneak(); return AudioFX.pop_out(); }
        if (n === 'chomp') return AudioFX.chomp();
        if (n === 'whoosh') return AudioFX.whoosh();
        if (n === 'gulp') return AudioFX.gulp && AudioFX.gulp();
        if (n === 'thud') return AudioFX.thud();
        if (n === 'pop') return AudioFX.pop();
        if (n === 'bell') return AudioFX.bell();
        if (n === 'jingle') return AudioFX.jingle();
        if (n === 'finale') { try { if (!T.readInstant()) finaleMusic(); } catch (e) { /* 무시 */ } return; }
        if (n === 'boom') return AudioFX.sfx('boom');
        if (n === 'knock') { [0, 260, 520].forEach(t => setTimeout(() => AudioFX.sfx('knock'), t)); return; }
        return AudioFX.sfx(n);
      },
      pop: spec => { const [x, y, ...w] = String(spec).split(','); T.pop(+x, +y, w.join(','), C.bean); },
      shake: () => T.shake(),
    };
    /* 읽어 주기 세로 시점: 동사가 없는 줄에서 시점을 바꿀 곳 — 세트 이름 → 그 세트가 놓인 뒤 몇 번째 줄(0부터). 한·영 대본의 줄 수·동사가 같다.
       말하기를 기다리게 하지 않는다(see 는 기다리지 않고, 화면이 꺼져 있으면 바로 놓는다) */
    const R_CUE = {
      cottage: { 4: () => see([mom], [boy, girl], 1000), 5: () => see([boy, girl], null, 1100) },   // "엄마가 말했어요" → 집에 남은 오누이
      door: { 1: () => SH.doorShadow(1100), 3: () => SH.doorKids(1100) },         // 문밖 호랑이 그림자 → 고개를 갸웃하는 오누이
    };
    if (T.reading()) {
      const say0 = T.say; let cueKey = '', cueN = 0;
      T.say = function (text, o) {
        const k = rs.tag + (rs.n[rs.tag] || 0);
        if (k !== cueKey) { cueKey = k; cueN = 0; }
        const f = (R_CUE[rs.tag] || {})[cueN++];
        if (f && P()) { try { f(); } catch (e) { /* 시점 실패는 무시 */ } }
        return say0.call(this, text, o);
      };
    }
    if (T.reading()) intro.go(300); // 시작 음악 (읽어 주기)
    if (T.reading()) { const rr = await T.readPlay(READ_ACTS); await finaleWait(); stopAmb(); bgmOff(2); return rr; }

    await T.curtain(true);
    intro.go(); // 시작 음악 (놀이)
    await say('옛날 옛날 산골 오막살이에 엄마와 오누이가 살았어요.');
    await say('오빠는 씩씩하고, 동생은 까르르 웃음이 많았지요.');
    await say('아침 해가 반짝 뜨자, 엄마는 부지런히 일하러 나갈 채비를 했어요.');
    for (const [ki, k] of [boy, girl].entries()) {
      const greet = () => T.tap(k.pos, { prompt: '오빠랑 동생을 톡 눌러서 "다녀오세요!" 해 봐요!' });
      await (ki === 0 ? T.ask('엄마가 일하러 가요. 오누이를 톡 눌러서 인사해요!', greet) : greet());
      AudioFX.pop(); k.hop(26); wave(T, k); T.pop(k.x, k.y - 200, '안녕!', C.pine);
      await sleep(500);
    }
    wave(T, mom);
    see([mom], [boy, girl], 900);   // 세로: 말하는 엄마 쪽으로(오누이도 들어가면 함께)
    await say('엄마가 말했어요. "문 꼭 잠그고 엄마 기다려라~"');
    await say('"다녀오세요!" 오누이는 손을 흔들흔들 인사했어요.');
    mom.face('right');
    await mom.move(1180, 500, 1800);

    /* --- 2. 떡 받아 오기 (부잣집 부엌) ---
       세 고개 수 놀이(2지선다): 부엌에서 떡 열 개를 세어 받으니, 세 고개 합이 늘 10(2026-10-30 사용자). 첫째 1~5개, 셋째 = 남은 떡 1~5개, 둘째 = 나머지(1~8개) */
    const NUMS = ['하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
    const CNT = ['한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열']; // "개" 앞에서는 한·두·세·네 (하나 개 ✕)
    const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    const TOTAL = 10;
    const ASKS = (() => { const a = rint(1, 5), c = Math.min(rint(1, 5), TOTAL - 1 - a); return [a, TOTAL - a - c, c]; })();
    let plateCakes = [];
    await T.sceneCard('부잣집 부엌', () => {
      amb('fire_crackle', .25, 3);
      T.clear();
      // 그림 부엌: 상 위의 그림 떡 접시를 이 접시가 덮는다 (떡이 줄면 그림 떡도 안 보이게)
      const [dx, dy, ry] = kitchenBG(T) ? [19, -140, 34] : [0, 0, 26];
      T.world.appendChild(mom.pos); mom.setScale(1.4); mom.place(290, 545); mom.face('right'); mom.P.holdBasket(!mom.P.art); mom.P.setCakes(0); // 그림: 첫 떡이 닿으면 바구니를 든다
      SH.kitchenMom(0);   // 세로: 엄마와 (들어가는 만큼) 떡 접시
      const plate = el('g', { id: 'plate' }, T.world);
      el('rect', { x: 530 + dx, y: 290 + dy, width: 320, height: 160, fill: 'transparent' }, plate);
      // 그림 나무 접시 (없으면 흰 접시)
      if (!sprite(T, el('g', { transform: `translate(${690 + dx} ${400 + dy + 44})` }, plate), 'plate', 300, 120, { stretch: true })) // 떡 열 개(다섯 개씩 두 줄)가 올라가게 넓게
        T.paper(plate, [['ellipse', { cx: 690 + dx, cy: 400 + dy, rx: 110, ry, fill: C.snow, stroke: C.gold, 'stroke-width': 5 }]]);
      plateCakes = [...Array(10)].map((_, k) => { const x = 590 + (k % 5) * 50 + (k >= 5 ? 0 : 0), y = k < 5 ? 404 : 372; // 열 개: 앞줄 다섯·뒷줄 다섯
        const g = drawCake(T, plate, x + dx, y + dy, 1.6, k);
        T.el('rect', { x: x + dx - 33, y: y + dy - 33, width: 66, height: 66, fill: '#000', 'fill-opacity': 0 }, g);   // 누르는 자리: 짧은 변 80px 이상 (2026-10-22)
        g.__noFat = true;   // 떡끼리 간격이 좁아 80px 로 넓히면 이웃과 크게 겹친다 — 위 66 사각까지만
        return { x: x + dx, y: y + dy, g }; });
    });
    await say('엄마는 부잣집에서 하루 종일 부지런히 일했어요.');
    const toBasket = i => {
      const [bx, by] = mom.P.art ? [0, -12] : cakeSpot(i), [ax, ay] = mom.P.basketAt;
      return [mom.x + mom.flip * (ax + bx) * mom.scale, mom.y + (ay + by) * mom.scale];
    };
    const fly = async (x0, y0, x1, y1, s = 1.4, dur = 600, i = 0) => {
      const g = el('g', {}, T.fx); drawCake(T, g, 0, 0, s, i);
      const mx = (x0 + x1) / 2, my = Math.min(y0, y1) - 140;
      await T.anim(g, [{ transform: `translate(${x0}px,${y0}px)` }, { transform: `translate(${mx}px,${my}px) rotate(180deg)` }, { transform: `translate(${x1}px,${y1}px) rotate(360deg)` }], { duration: dur, easing: 'ease-in-out' });
      g.remove();
    };
    let inBasket = 0;
    const showBasket = () => mom.P.setCakes(Math.min(5, Math.ceil(inBasket * 5 / TOTAL))); // 바구니 그림은 5칸 — 비율로 보여준다
    /* 세기 (2026-10-19): 접시 위 떡을 아이가 한 개씩 골라 누른다. 누를 때마다 "하나! 둘! …" — 하나에 하나씩 짝지어 세기 */
    const left = plateCakes.map((c, k) => ({ ...c, k }));
    SH.plate(900);   // 세로: 떡 접시(누를 것) 쪽으로. 떡은 화면 밖 엄마 바구니로 날아가고, 다 세면 엄마에게 돌아간다
    document.body.classList.add('sm-count');   // 세로 고르기 카드: 떡 열 장이 한 줄(폭 28px)이던 것을 폰 네 장씩·아이패드 두 줄로(index.html 의 동화 한정 CSS)
    for (let i = 1; i <= 10; i++) {
      const pickCake = () => {
        const opts = left.map(c => ({ el: c.g, ok: true, c }));
        const pr = T.choose(opts, { prompt: '떡을 하나씩 톡 눌러 봐요!' });
        opts.forEach(o => { if (o._tb) { o._tb.style.gridColumn = String(o.c.k % 5 + 1); o._tb.style.gridRow = o.c.k < 5 ? '2' : '1'; } });   // 세로 아이패드 카드 두 줄: 접시의 떡 자리 그대로(앞줄이 아래). 폰(한 줄 네 장)에서는 쓰이지 않는다
        return pr;
      };
      const pick = await (i === 1 ? T.ask('"수고했어요. 떡 가져가요!" 떡을 하나씩 톡! 세면서 담아요.', pickCake) : pickCake());
      const c = pick.c; left.splice(left.indexOf(c), 1); c.g.setAttribute('opacity', 0); c.g.style.pointerEvents = 'none';   // 사라진 떡이 이웃 떡 누름을 가로채지 않게
      const [x1, y1] = toBasket(i - 1);
      if (sfx('marimba_' + Math.min(8, i), .8) === false) T.tone(500 + i * 90, .15, { type: 'triangle', vol: .18 });
      Narrator.speak(NUMS[i - 1] + '!');
      T.pop(c.x, c.y - 90, NUMS[i - 1] + '!', C.bean);
      await fly(c.x, c.y, x1, y1, 1.8, 450, c.k).then(() => { inBasket = Math.round(TOTAL * i / 10); showBasket(); mom.P.holdBasket(true); AudioFX.pop(); });
    }
    document.body.classList.remove('sm-count');
    sfx('tada', .7);
    SH.kitchenMom(1000);   // 세로: 떡을 가득 받은 엄마에게
    await sleep(700);
    mom.P.smile();
    await say('떡을 바구니 가득 받았어요! "우리 아이들이 좋아하겠다!" 엄마는 서둘러 집으로 떠났어요.');

    /* 접시 고르기(2지선다): 화면 고정 접시 두 개. 떡 n개를 5개씩 줄 맞춰 놓고 아래에 숫자 */
    function cakePlate(n, x, y) {
      const g = el('g', { transform: `translate(${x},${y})` }, document.getElementById('stage'));
      T.paper(g, [['rect', { x: -150, y: -105, width: 300, height: 210, rx: 26, fill: C.cream, stroke: C.gold, 'stroke-width': 8 }]]);
      // 나무 접시 그림 (없으면 나무 쟁반 도형): 흰 떡이 잘 보이게
      if (!sprite(T, el('g', { transform: 'translate(0 66)' }, g), 'plate', 270, 110, { stretch: true }))
        T.paper(g, [['ellipse', { cx: 0, cy: 8, rx: 128, ry: 70, fill: '#B9844F', stroke: C.bark, 'stroke-width': 5 }]]);
      for (let k = 0; k < n; k++) {
        const row = Math.floor(k / 5), col = k % 5, inRow = Math.min(5, n - row * 5);
        drawCake(T, g, (col - (inRow - 1) / 2) * 48, (n > 5 ? -16 : 2) + row * 38, 1.55, k);
      }
      el('text', { y: 92, 'text-anchor': 'middle', 'font-size': 34, fill: C.bean, 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: String(n) }, g);
      return g;
    }
    /* 호랑이 말풍선: 떡 그림 n개 + 숫자 (숫자를 몰라도 그림으로 맞출 수 있게) */
    function askBubble(n) {
      const g = el('g', {}, document.getElementById('stage'));
      const cols = Math.min(5, n), rows = Math.ceil(n / 5), w = cols * 44 + 120, h = 60 + rows * 34;
      T.paper(g, [['rect', { x: 500 - w / 2, y: 18, width: w, height: h, rx: 22, fill: C.cream, stroke: C.gold, 'stroke-width': 6 }]]);
      for (let k = 0; k < n; k++) drawCake(T, g, 500 - w / 2 + 48 + (k % 5) * 44, 50 + Math.floor(k / 5) * 34, 1.45, k);
      el('text', { x: 500 + w / 2 - 38, y: 18 + h / 2 + 15, 'text-anchor': 'middle', 'font-size': 42, fill: C.bean, 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: String(n) }, g);
      return g;
    }
    /* 오답 개수: 정답과 1~3 차이, 범위 안 */
    const decoy = (n, max) => { const opts = [n - 1, n + 1, n - 2, n + 2, n + 3].filter(v => v >= 1 && v <= max && v !== n); return opts[Math.floor(Math.random() * Math.min(opts.length, 2))]; };
    async function pickPlate(n, max, where, guide) {
      const okLeft = Math.random() < .5;
      const good = cakePlate(n, okLeft ? 250 : 750, 400), bad = cakePlate(decoy(n, max), okLeft ? 750 : 250, 400);
      T.fitRow([good, bad]); // 세로 화면: 보이는 폭 안으로
      const choosePlate = () => T.choose([{ el: good, ok: true }, { el: bad, ok: false }], { prompt: '떡 접시를 골라 톡 눌러요!',
        where, who: '반짝이는 접시예요! 톡 눌러 봐요!' });
      await (guide ? T.ask(guide, choosePlate) : choosePlate());
      AudioFX.ding();
      await T.anim(good, [{ scale: '1' }, { scale: '1.12' }, { scale: '1' }], 360);
      good.remove(); bad.remove();
    }

    /* --- 3·4. 첫째·둘째·셋째 고개: 호랑이가 달라는 만큼 떡 접시 고르기 --- */
    const tiger = mkTiger(T, T.world, 700, 610);
    tiger.pos.remove(); // 미리 만들어만 두고, 고개 장면이 열릴 때(아래 sceneCard 안에서) 무대에 올린다 — 부엌에 호랑이가 비치지 않게
    let rock, given = 0, TX = 820, hideY = 610, peekY = 480;
    for (let n = 0; n < 3; n++) {
      await T.sceneCard(['첫째 고개', '둘째 고개', '셋째 고개'][n], () => {
        if (n === 2) { amb('crickets_night_1', .25, 4); daeg(); } else stopAmb(); // 깜깜한 밤 — 대금
        T.clear(); camSnap(500, 280, 1);
        rock = null;
        if (bgUrl('hill' + n)) {
          // 그림 속 바위(무대 x 630~990, 꼭대기 y≈230~250) 뒤: 귀 끝까지 숨도록 조금 더 아래에서 기다린다
          TX = 760; hideY = 662; peekY = 415;
          T.world.appendChild(tiger.pos); tiger.place(TX, hideY);
          rock = hillArt(T, n);
        }
        if (!rock) {
          hillBG(T, n);
          TX = 820; hideY = 610; peekY = 480;
          T.world.appendChild(tiger.pos); tiger.place(TX, hideY);
          rock = drawRock(T, T.world);
          if (TX !== 820) rock.setAttribute('transform', `translate(${TX - 820} 0)`);
        }
        T.world.appendChild(mom.pos); mom.setScale(1); mom.place(-120, 500); mom.face('right');
        SH.hillIn(0);   // 세로: 엄마가 걸어 들어올 자리와 바위 앞
      });
      const momWalk = mom.move(300, 500, 1500); // 고개를 넘는다는 말과 함께 걸어 들어온다
      if (n === 0) await say('해가 뉘엿뉘엿 지고 있어요. 엄마가 첫째 고개를 넘어요.');
      else if (n === 1) await say('하늘이 붉어졌어요. 엄마가 둘째 고개를 넘어요.');
      else await say('깜깜한 밤이 되었어요. 엄마가 셋째 고개를 넘어요.');
      await momWalk;
      await Promise.all([sleep(300), P() ? SH.hillRock(800) : null]);   // 세로: 호랑이가 숨은 바위 쪽으로 먼저 옮긴다
      AudioFX.pop_out(); tigerSneak();
      await tiger.move(TX, peekY, 380, 'ease-out');
      T.pop(TX, 190, n ? '또 왔어!' : '불쑥!', C.bean); // 호랑이가 다 솟은 뒤, 머리 위(250→190)에 띄워 귀를 덮지 않게
      await sleep(250);
      T.world.appendChild(tiger.pos); AudioFX.hop();
      const toTalk = SH.hillTalk(800);   // 세로: 엄마 앞으로 내려서는 호랑이를 따라 — 엄마와 호랑이가 한 화면에
      await Promise.all([tiger.move(630, 500, 500), tiger.hop(50, 500)]);
      if (P()) await toTalk; else await camTo(500, 320, 1.3, 600); // (기계음 으르렁은 뺐다: 호랑이 목소리 "어흥!"과 겹침)
      const ask = ASKS[n];
      if (n < 2) {
        await say(`"어흥! 떡 ${CNT[ask - 1]} 개 주면 안 잡아먹지!"`);
        if (!P()) await camWide(600);
        const bub = askBubble(ask);
        await pickPlate(ask, n === 0 ? 5 : 10, '호랑이 말풍선의 떡이랑 똑같이 생긴 접시를 골라요!', `호랑이가 떡 ${CNT[ask - 1]} 개를 달래요. 어느 접시를 줄까요?`);
        bub.remove();
      } else {
        await say('"어흥! 남은 떡 몽땅 주면 안 잡아먹지!"');
        if (!P()) await camWide(600);
        // 바구니에 남은 떡을 보여주고, 나머지는 몇 개인지 고른다
        const ui = document.getElementById('stage');
        const left = el('g', {}, ui);
        const w = Math.min(5, ask) * 50 + 80;
        const bu = artUrl('basket_empty'); // 그림 빈 바구니 (떡은 그 안에 코드로)
        if (bu) el('image', { href: bu, x: 500 - (w + 50) / 2, y: 28, width: w + 50, height: (w + 50) * 425 / 554, filter: 'url(#pp)' }, left);
        else T.paper(left, [['path', { d: `M${500 - w / 2} 40 H${500 + w / 2} L${500 + w / 2 - 24} 150 H${500 - w / 2 + 24} Z`, fill: '#C9975E', stroke: C.bark, 'stroke-width': 5 }]]);
        for (let k = 0; k < ask; k++) drawCake(T, left, 500 - (Math.min(5, ask) - 1) * 25 + (k % 5) * 50, 78 + Math.floor(k / 5) * 40, 1.5, k);
        await pickPlate(ask, 5, '바구니에 남은 떡이랑 똑같은 개수의 접시를 골라요!', '바구니에 남은 떡은 몇 개일까요? 세어 보고 접시를 골라요!');
        left.remove();
      }
      // 고른 만큼 호랑이에게 날아간다
      for (let k = 0; k < ask; k++) {
        const [x0, y0] = toBasket(Math.max(0, Math.min(4, Math.ceil((TOTAL - given) * 5 / TOTAL) - 1)));
        given++; inBasket = TOTAL - given; showBasket();
        T.pop(tiger.x - 60, tiger.y - 300, NUMS[k], C.bean);
        await fly(x0, y0, tiger.x, tiger.y - 140, 1.4, 360, k);
        AudioFX.chomp();
        tiger.P.setBelly(1 + (given / TOTAL) * 2.4);
        tiger.wiggle(4, 220);
      }
      AudioFX.gulp && AudioFX.gulp();
      await say([`호랑이는 떡 ${CNT[ASKS[0] - 1]} 개를 꿀꺽! 배가 볼록해졌어요.`, `떡 ${CNT[ASKS[1] - 1]} 개를 또 꿀꺽! 배가 더 볼록해졌어요.`, '남은 떡을 몽땅 꿀꺽! 배가 빵빵해졌어요!'][n]);
      if (n < 2) { AudioFX.whoosh(); tiger.face('right'); SH.hillAway(900); await Promise.all([tiger.move(1250, 500, 900, 'ease-in'), tiger.hop(30, 450)]); tiger.face('left'); mom.face('right'); await mom.move(1180, 500, 1400); }
    }

    /* --- 5. 떡이 떨어지자 (원작: 엄마를 잡아먹는다 — 화면에는 보여주지 않는다) --- */
    await say('엄마는 텅 빈 바구니를 꼭 끌어안고 부들부들 떨었어요.');
    await say('떡이 다 떨어지자 호랑이가 말했어요. "떡이 없으면 너를 잡아먹어야지!"');
    T.shake(); // 기계음 으르렁 대신 컷의 호랑이 목소리 "어흥!"
    await (cutArt(T, 'cut_roar', 'boom', 2400, () => cutVoice('cut_roar')) || T.cut(svg => {
      el('rect', { width: 400, height: 300, fill: '#0b0a1a' }, svg);
      el('circle', { cx: 320, cy: 70, r: 34, fill: C.cream, opacity: .8 }, svg);
      const g = el('g', { transform: 'translate(200,300) scale(1.5)', opacity: .92 }, svg);
      drawTiger(T, g);
      el('rect', { width: 400, height: 300, fill: '#0b0a1a', opacity: .55 }, svg);
      el('text', { x: 200, y: 60, 'text-anchor': 'middle', 'font-size': 52, fill: C.persimmon, stroke: '#fff', 'stroke-width': 7, 'paint-order': 'stroke', 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: T.tr('어흥!') }, svg);
      cutVoice('cut_roar');
    }, { sfx: 'boom', hold: 2400 }));
    mom.pos.remove();
    SH.hillTiger(700);   // 세로: 혼자 남은 호랑이
    AudioFX.gulp && AudioFX.gulp();
    await T.cut(svg => {
      el('rect', { width: 400, height: 300, fill: '#0b0a1a' }, svg);
      el('text', { x: 200, y: 165, 'text-anchor': 'middle', 'font-size': 56, fill: C.cream, 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: T.tr('꿀꺽…') }, svg);
    }, { hold: 2200 });
    await say('호랑이는 엄마를 꿀꺽 잡아먹고 말았어요.');
    tiger.P.wear('scarf');
    await T.cut(svg => {
      const g = el('g', { transform: 'translate(200,290) scale(1)' }, svg);
      const P = drawTiger(T, g); P.wear('scarf'); P.setBelly(2.5);
      el('text', { x: 200, y: 44, 'text-anchor': 'middle', 'font-size': 30, fill: C.bean, stroke: '#fff', 'stroke-width': 6, 'paint-order': 'stroke', 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: T.tr('엄마 흉내 내야지~') }, svg);
      cutVoice('cut_mimic', 450);
    }, { sfx: 'whoosh', hold: 2600 });
    await say('호랑이는 엄마 옷을 입고, 오누이가 기다리는 집으로 갔어요.');
    tiger.face('right');
    SH.hillAway(1300);
    await tiger.move(1250, 480, 1500, 'ease-in');
    tiger.face('left');

    /* ====== 2막 — 문 앞의 호랑이 ====== */
    /* (등잔에 불 켜는 장면은 뺐다) */

    /* --- 7. 문 앞 ① 목소리 --- */
    await T.sceneCard('똑똑똑', () => {
      T.clear(); const doorArt = doorBG(T);
      // 문밖 호랑이 그림자: 그림 문이면 오른쪽 가운데 문 창호지(무대 x 512~692)에 비친다
      tigerShadow(T, doorArt);
      el('rect', { x: -1400, y: -1400, width: 3800, height: 3400, fill: C.amber, opacity: .12 }, T.fx);
      T.world.appendChild(boy.pos); boy.setScale(1.18); boy.place(196, 540);
      T.world.appendChild(girl.pos); girl.setScale(1.1); girl.place(351, 540);
      SH.doorShadow(0);   // 세로: 먼저 창호지에 비친 호랑이 그림자(오누이가 다 들어가면 함께)
    });
    AudioFX.thud(); await sleep(250); AudioFX.thud(); // (기계음 호랑이 소리는 뺐다: 호랑이 목소리와 겹침)
    [0, 260, 520].forEach(t => setTimeout(() => AudioFX.sfx('knock'), t));
    await say('집에서는 오누이가 엄마를 기다리고 있었어요. 등잔불이 가물가물 흔들렸지요.');
    await say('똑똑똑. "얘들아~ 엄마 왔다. 문 열어라~" 걸걸한 목소리예요.');
    await say('오누이는 고개를 갸웃갸웃했어요. 엄마 목소리는 다정하고 부드러운데 말이에요.');
    SH.doorKids(1100);   // 세로: 귀 기울이는 오누이 쪽으로
    await say('두 목소리를 들어 봐요. 하나는 진짜 엄마, 하나는 가짜예요.');
    /* 진짜 목소리로 고르기: 엄마(재선)와 엄마 흉내 내는 호랑이(학철)가 같은 말을 한다.
       그림으로는 알 수 없게 두 배지는 똑같은 귀 모양 + 번호만, 엄마 쪽은 매번 섞는다. 누르면 다시 듣는다 */
    const callVoice = k => { const u = Narrator.voiceLine(k); return u && AudioFX.voice(u); };
    const callMom = () => callVoice('call_mom') || momVoice(T);
    const callTiger = () => callVoice('call_tiger') || tigerVoice(T);
    const earBadge = (x, num) => badge(T, x, 250, 80, g => {
      const eu = artUrl('icon_ear'); // 그림 귀(소리 물결까지 한 장), 번호는 코드
      if (eu) el('image', { href: eu, x: -45, y: -62, width: 90, height: 97, filter: 'url(#pp)' }, g);
      else {
        el('path', { d: 'M-8 -40 C-40 -40 -44 -6 -30 10 C-20 22 -22 34 -8 40 C6 44 14 30 8 18 C2 8 14 0 14 -14 C14 -30 4 -40 -8 -40Z', fill: C.pink }, g);
        el('path', { d: 'M-8 -22 C-22 -22 -24 -4 -14 6', stroke: C.bean, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, g);
        el('path', { d: 'M28 -18 Q40 0 28 18 M40 -28 Q58 0 40 28', stroke: C.lav, 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }, g);
      }
      el('text', { x: 0, y: 70, 'text-anchor': 'middle', 'font-size': 34, fill: C.bean, text: String(num) }, g);
    });
    const momFirst = Math.random() < .5;
    const b1 = earBadge(140, 1), b2 = earBadge(860, 2);
    const soft = momFirst ? b1 : b2, rough = momFirst ? b2 : b1;
    T.fitRow([b1, b2]); // 세로 화면: 보이는 폭 안으로
    const play = b => { AudioFX.stopNarration(); return b === soft ? callMom() : callTiger(); }; // 누르는 순간 내레이션을 멈춰 두 목소리가 겹치지 않게
    const hear = async b => { b.animate([{ scale: 1 }, { scale: 1.15 }, { scale: 1 }], { duration: 700 }); await play(b); };
    soft.addEventListener('pointerdown', () => play(soft)); rough.addEventListener('pointerdown', () => play(rough));
    await say('1번 목소리.'); await hear(b1);
    await say('2번 목소리.'); await hear(b2);
    await T.ask('진짜 엄마 목소리는 몇 번일까요?', () => T.choose([{ el: soft, ok: true },
      { el: rough, ok: false, onWrong: async () => { await say('"어흥~" 이건 호랑이가 흉내 낸 목소리예요!'); } }],
    { prompt: '진짜 엄마 목소리를 톡 골라 봐요! 다시 들으려면 한 번 더 눌러요.', where: '엄마 목소리는 다정하고 부드러웠어요. 다시 들어 봐요.', who: '반짝이는 쪽이 엄마 목소리예요!' }));
    soft.remove(); rough.remove();
    await say('맞아요! 진짜 엄마 목소리예요. 그런데 문밖 목소리는 걸걸했지요?');
    await say('오빠가 말했어요. "우리 엄마 목소리가 아니에요! 손을 보여 주세요!"');

    /* --- 8. 문 앞 ② 손 --- */
    await T.sceneCard('문틈으로 쑥', () => {
      T.clear();
      // 그림: 창호지 문 두 짝이 가운데(x 500)에서 만나고 그 틈이 살짝 벌어져 있다 (조금 가까이: 배율 1)
      // 그림: 닫힌 문 — 가운데 이음매(x 500)가 살짝 벌어져 그 틈으로 손이 들어온다
      see([[410, 590]], null, 0);   // 세로: 문 가운데 이음매(손이 들어오는 자리)
      if (bgImage(T, T.bg, 'door', { back: '#8a7660' })) return; // 이음매는 그림에 있다
      sky(T, T.bg, '#C9A77A');
      T.paper(T.bg, [['rect', { x: -300, y: -300, width: 790, height: 1200, fill: C.cream }], ['rect', { x: 510, y: -300, width: 790, height: 1200, fill: C.cream }]]);
      for (let i = -2; i < 7; i++) { el('rect', { x: -300, y: i * 110, width: 790, height: 7, fill: C.bark }, T.bg); el('rect', { x: 510, y: i * 110, width: 790, height: 7, fill: C.bark }, T.bg); }
      el('rect', { x: 490, y: -300, width: 20, height: 1200, fill: C.ink }, T.bg);
      el('rect', { x: -1400, y: -1400, width: 3800, height: 3400, fill: C.amber, opacity: .12 }, T.fx);
    });
    // 그림 손 (엄마 손·호랑이 발·밀가루 묻힌 발): 배지 가운데에. 없으면 아래 도형
    const handArt = (g, k, w, h) => { const u = artUrl(k); if (!u) return false; T.el('image', { href: u, x: -w / 2, y: -h / 2, width: w, height: h, filter: 'url(#pp)' }, g); return true; };
    const handMom = badge(T, 190, 320, 112, g => {
      if (handArt(g, 'hand_mom', 118, 176)) return;
      T.paper(g, [['ellipse', { cx: 0, cy: 22, rx: 38, ry: 42, fill: C.skin }],
        ...[-27, -9, 9, 27].map((x, i) => ['rect', { x: x - 7, y: -58 + Math.abs(i - 1.5) * 8, width: 14, height: 60, rx: 7, fill: C.skin }]),
        ['rect', { x: 30, y: -2, width: 13, height: 44, rx: 6.5, fill: C.skin, transform: 'rotate(-35 36 20)' }]]);
      [[-12, 20], [10, 34], [-4, 44], [16, 8], [-22, -30]].forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 4, fill: '#fff' }, g));
    });
    const handStripe = badge(T, 500, 320, 112, g => {
      if (handArt(g, 'paw_tiger', 138, 155)) return;
      T.paper(g, [['path', { d: 'M-60 10 L-66 0 L-58 -8 L-62 -20 L-50 -26 L-50 -40 L-36 -40 L-30 -54 L-16 -46 L0 -58 L14 -46 L30 -54 L36 -40 L50 -40 L50 -26 L62 -20 L58 -8 L66 0 L60 10 L62 30 Q50 72 0 74 Q-50 72 -62 30 Z', fill: C.persimmon }]]);
      [[-34, -34], [-12, -44], [12, -44], [34, -34]].forEach(([x, y]) => el('ellipse', { cx: x, cy: y, rx: 14, ry: 16, fill: C.persimmon, stroke: C.stripe, 'stroke-width': 3 }, g));
      ['M-50 0 L-20 8 L-48 18 Z', 'M50 0 L20 8 L48 18 Z', 'M-40 40 L-12 44 L-36 54 Z', 'M40 40 L12 44 L36 54 Z', 'M-8 -10 L0 16 L8 -10 Z'].forEach(d => el('path', { d, fill: C.stripe }, g));
    });
    const handFlour = badge(T, 810, 320, 112, g => {
      if (handArt(g, 'paw_flour', 156, 165)) return;
      T.paper(g, [['ellipse', { cx: 0, cy: 18, rx: 58, ry: 54, fill: C.snow, stroke: '#CFC8BA', 'stroke-width': 3 }]]);
      [[-36, -34], [-12, -46], [12, -46], [36, -34]].forEach(([x, y]) => {
        el('ellipse', { cx: x, cy: y, rx: 15, ry: 17, fill: C.snow, stroke: '#CFC8BA', 'stroke-width': 3 }, g);
        el('path', { d: `M${x - 6} ${y - 14} L${x} ${y - 42} L${x + 6} ${y - 14} Z`, fill: C.ink }, g);
      });
      el('ellipse', { cx: 0, cy: 24, rx: 24, ry: 18, fill: C.pink }, g);
      [[40, 44], [-44, 40]].forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 7, fill: C.persimmon }, g));
    });
    T.fitRow([handMom, handStripe, handFlour]); // 세로 화면: 보이는 폭 안으로
    await T.ask('진짜 엄마 손은 뭘까요? 잘 보고 골라 봐요!', () => T.choose([{ el: handMom, ok: true },
      { el: handStripe, ok: false, onWrong: async () => { await T.anim(handStripe, [{ scale: 1 }, { scale: 1.12 }, { scale: 1 }], 500); await say('"어? 털이 복슬복슬… 줄무늬도 있네!"'); } },
      { el: handFlour, ok: false, onWrong: async () => { await T.anim(handFlour, [{ scale: 1 }, { scale: 1.12 }, { scale: 1 }], 500); await say('"어? 하얗긴 한데… 뾰족한 발톱이 있네!"'); } }],
    { prompt: '진짜 엄마 손을 톡 골라 봐요!', where: '엄마 손은 손가락이 길쭉하고 떡가루가 묻어 있어요.', who: '반짝이는 손이 엄마 손이에요!' }));
    handMom.remove(); handStripe.remove(); handFlour.remove();
    await say('맞아요! 엄마 손은 부드럽고 떡가루가 묻어 있지요.');
    const paw = el('g', { transform: 'translate(500,320)' }, T.world);
    if (!handArt(paw, 'paw_flour', 150, 160)) { // 문틈으로 들어온 손 = 밀가루 묻힌 호랑이 발
      T.paper(paw, [['ellipse', { cx: 0, cy: 10, rx: 70, ry: 62, fill: C.snow }], ['ellipse', { cx: 0, cy: 20, rx: 28, ry: 20, fill: C.pink }]]);
      [-40, -14, 14, 40].forEach(x => { el('ellipse', { cx: x, cy: -44, rx: 16, ry: 18, fill: C.snow, stroke: '#CFC8BA', 'stroke-width': 3 }, paw); el('path', { d: `M${x - 6} -58 L${x} -86 L${x + 6} -58 Z`, fill: C.ink }, paw); });
      [[46, 50], [-50, 44], [0, 64]].forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 8, fill: C.persimmon }, paw));
    }
    AudioFX.slide();
    await T.anim(paw, [{ transform: 'translate(500px,320px) scale(.1)' }, { transform: 'translate(500px,320px) scale(1.2)' }], { duration: 600, easing: 'cubic-bezier(.3,1.6,.5,1)' });
    paw.setAttribute('transform', 'translate(500,320) scale(1.2)'); paw.style.transform = '';
    await say('그런데 문틈으로 들어온 손은… 하얀 밀가루 사이로 발톱이 쏙! 엄마 손이 아니에요!');

    /* --- 9. 문 앞 ③ 창호지 들여다보기 --- */
    let peekCircle, rim, eye, spot;
    await T.sceneCard('창호지 구멍', () => {
      T.clear();
      see([[300, 700]], null, 0);   // 세로: 구멍 자리
      // 그림: 창호지 문에 바짝 다가간 모습 (배율 1.25, 문 한 짝 가운데가 구멍 자리 x 500)
      // 그림: 닫힌 문의 창호지에 바짝 다가간 모습 (구멍 자리 500,300 = 오른쪽 가운데 문 창호지)
      if (bgUrl('door')) { el('rect', { x: -1400, y: -1400, width: 3800, height: 3400, fill: '#5a4a48' }, T.bg); place(T, T.bg, bgUrl('door'), DOOR_PEEK); }
      else {
        sky(T, T.bg, C.cream);
        for (let i = -6; i < 14; i++) el('rect', { x: -300 + i * 150, y: -300, width: 9, height: 1200, fill: C.bark }, T.bg);
        for (let i = -3; i < 8; i++) el('rect', { x: -300, y: i * 150 + 40, width: 1600, height: 9, fill: C.bark }, T.bg);
        el('rect', { x: -1400, y: -1400, width: 3800, height: 3400, fill: C.amber, opacity: .12 }, T.bg);
      }
      const cp = el('clipPath', { id: 'peekHole' }, T.world);
      peekCircle = el('circle', { cx: 500, cy: 300, r: 0 }, cp);
      const inside = el('g', { 'clip-path': 'url(#peekHole)' }, T.world);
      // 구멍 속: 그림 호랑이 털(1024² 한 장을 구멍보다 넓게 — 줄무늬 끝만 구멍 가장자리에 보인다) + 그림 눈(깜빡임은 눈 그룹의 scaleY 그대로)
      const fu = artUrl('peek_fur'), eu = artUrl('peek_eye');
      if (fu) el('image', { href: fu, x: 50, y: -123, width: 900, height: 900 * 964 / 1024, preserveAspectRatio: 'none' }, inside);
      else {
        el('rect', { x: 0, y: 0, width: 1000, height: 600, fill: C.persimmon }, inside);
        ['M180 60 L260 120 L170 150 Z', 'M820 60 L740 120 L830 150 Z', 'M150 380 L270 420 L160 470 Z', 'M850 380 L730 420 L840 470 Z', 'M470 30 L500 110 L530 30 Z'].forEach(d => el('path', { d, fill: C.stripe }, inside));
        el('circle', { cx: 230, cy: 520, r: 50, fill: C.pink, opacity: .9 }, inside);
      }
      eye = origin(el('g', {}, inside), 500, 300);
      if (eu) el('image', { href: eu, x: 300, y: 111, width: 400, height: 377, filter: 'url(#pp)' }, eye);
      else {
        el('ellipse', { cx: 500, cy: 300, rx: 190, ry: 180, fill: '#fff' }, eye);
        el('circle', { cx: 500, cy: 310, r: 110, fill: C.ink }, eye);
        el('circle', { cx: 548, cy: 256, r: 34, fill: '#fff' }, eye);
        el('circle', { cx: 458, cy: 358, r: 14, fill: '#fff' }, eye);
      }
      rim = el('circle', { cx: 500, cy: 300, r: 0, fill: 'none', stroke: '#E9DCC0', 'stroke-width': 18, 'stroke-dasharray': '10 6' }, T.world);
      spot = el('g', {}, T.world);
      el('rect', { x: 330, y: 170, width: 340, height: 260, fill: 'transparent' }, spot);
      el('circle', { cx: 500, cy: 300, r: 16, fill: C.bark, opacity: .35 }, spot);
    });
    await T.ask('문밖에 누가 있는지 보고 싶어요. 창호지를 손가락으로 콕 뚫어 볼까요?', () => T.tap(spot, { prompt: '창호지를 톡 눌러서 콕 뚫어 봐요!' }));
    AudioFX.poke(); elfx('el_paper_poke', .9); T.pop(620, 180, '콕!', C.bean); spot.remove();
    for (let r = 10; r <= 200; r += 10) { peekCircle.setAttribute('r', r); rim.setAttribute('r', r); await sleep(16); }
    await sleep(400);
    for (let k = 0; k < 2; k++) { await T.anim(eye, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(.08)' }, { transform: 'scaleY(1)' }], 320); await sleep(150); }
    T.pop(820, 120, '깜빡깜빡', C.pine);
    await say('구멍 너머에 커다랗고 동그란 눈이 깜빡깜빡! 호랑이예요!');
    await say('오빠가 속삭였어요. "쉿, 뒷문으로 살금살금 도망가자!"');

    /* --- 10. 뒷마당 도망 --- */
    let yard, hideJar, bigJar, prowl;
    /* 뒷마당 그림 한 장(왼쪽 초가 모퉁이 → 마당 → 오른쪽 돌 장독대·감나무)을 1600 폭으로 깔고 카메라가 따라간다.
       오누이는 마당(땅 y 520)을 달려 장독대 위, 맨 오른쪽 앞 큰 장독(무대 x 1283~1423) 뒤에 작아져서(원근) 숨는다. 그림 끝 x=1560 */
    const YARD = bgUrl('backyard') ? { x: -40, y: -250, w: 1600, h: 1600 * 992 / 1760 } : null;
    const YJ = YARD ? { run1: 350, hide: [1365, 1322], hideY: 334, hideS: .7, out: [1425, 1360], run2: 30, prowl: [380, 1000] }
      : { run1: 320, hide: [1110, 1050], hideY: 510, hideS: 1, out: [1330, 1250], run2: 330, prowl: [520, 900] };
    /* 맨 앞 큰 장독 (원본 픽셀): 뚜껑 → 어깨 → 몸통 → 밑동. 가림막은 밑동 아래 장독대 윗면까지 (발이 안 보이게) */
    const JAR = [[1478, 500], [1580, 500], [1590, 515], [1603, 545], [1608, 585], [1598, 625], [1585, 645]];
    const JAR_L = [[1455, 645], [1450, 600], [1452, 560], [1465, 520], [1475, 508]];
    const JAR_FOOT = [[1585, 670], [1455, 670]];
    const yardCam = nb => {   // 세로도 가로와 같은 마당 카메라(끝 = 그림 끝 - 500). 세로는 그 위에서 see 로 시점만 옮긴다
      const x = Math.max(500, nb + 180);
      return YARD ? Math.min(x, YARD.x + YARD.w - 500) : x;
    };
    await T.sceneCard('뒷마당', () => {
      amb('crickets_night_2', .25, 4);
      T.clear(); camSnap(500, 280, 1);
      yard = mkView(T, T.world);
      if (YARD) {
        // 그림 바깥 (왼쪽: 집 뒷문 자리, 오른쪽: 넓은 화면 여유) — 그림 가장자리 색에 맞춘 단색 띠
        sky(T, yard, '#162847');
        T.el('rect', { x: -1400, y: 330, width: 4400, height: 900, fill: '#bea08c' }, yard); // 그림 밖 땅 (그림 가장자리 색)
        place(T, yard, bgUrl('backyard'), YARD);
        boy = mkBoy(T, yard, 260, 520, 1); girl = mkGirl(T, yard, 120, 520, .92);
        // 그림 속 장독을 오려 배우 앞에: 가림막(밑동 아래 땅까지) + 누르는 장독(장독 모양만, 반짝임 테두리용)
        const jars = el('g', {}, yard);
        bigJar = bgCutout(T, jars, bgUrl('backyard'), YARD, [...JAR, ...JAR_FOOT, ...JAR_L]);
        hideJar = el('g', {}, jars);
        bgCutout(T, hideJar, bgUrl('backyard'), YARD, [...JAR, ...JAR_L]);
        see([boy, girl], null, 0);   // 세로: 뒷문 앞 오누이(마당 왼쪽)
        return;
      }
      sky(T, yard, C.indigo);
      el('circle', { cx: 900, cy: 90, r: 40, fill: C.cream }, yard);
      stars(T, yard, [[200, 60], [600, 120], [1300, 70], [1700, 140], [2100, 50], [2600, 110], [3000, 80]]);
      T.paper(yard, [['rect', { x: -800, y: 330, width: 4400, height: 100, fill: '#6E6680' }]]);
      T.paper(yard, [['rect', { x: -800, y: 420, width: 4400, height: 800, fill: '#5E6A58' }]]);
      drawHouse(T, yard, 0, 470, 1);
      T.paper(yard, [['rect', { x: 2010, y: 420, width: 220, height: 110, rx: 12, fill: C.stone }], ['ellipse', { cx: 2120, cy: 420, rx: 110, ry: 24, fill: '#2E3A6E', stroke: '#B0A89C', 'stroke-width': 10 }],
        ['rect', { x: 2020, y: 300, width: 12, height: 130, fill: C.bark }], ['rect', { x: 2208, y: 300, width: 12, height: 130, fill: C.bark }], ['rect', { x: 2000, y: 292, width: 240, height: 16, fill: C.bark }]]);
      T.paper(yard, [['rect', { x: 1430, y: 250, width: 10, height: 240, fill: C.bark }], ['rect', { x: 1800, y: 250, width: 10, height: 240, fill: C.bark }],
        ['path', { d: 'M1435 262 Q1620 300 1805 262', stroke: C.cream, 'stroke-width': 3, fill: 'none' }],
        ['rect', { x: 1480, y: 270, width: 90, height: 100, fill: C.snow }], ['rect', { x: 1600, y: 280, width: 80, height: 70, fill: C.lav }], ['rect', { x: 1700, y: 272, width: 70, height: 90, fill: C.gold }]]);
      T.paper(yard, [['rect', { x: 2530, y: -200, width: 90, height: 720, fill: C.bark }], ['circle', { cx: 2575, cy: -150, r: 200, fill: C.pine }], ['circle', { cx: 2440, cy: -20, r: 120, fill: '#35604A' }], ['circle', { cx: 2710, cy: -40, r: 130, fill: '#35604A' }]]);
      boy = mkBoy(T, yard, 260, 520, 1); girl = mkGirl(T, yard, 120, 520, .92);
      const jars = el('g', {}, yard);
      T.paper(jars, [['rect', { x: 880, y: 500, width: 420, height: 34, rx: 8, fill: C.stone }]]);
      const jar = (x, h, w) => T.paper(jars, [['path', { d: `M${x - w * .35} 510 Q${x - w * .62} ${510 - h * .5} ${x - w * .32} ${510 - h} L${x + w * .32} ${510 - h} Q${x + w * .62} ${510 - h * .5} ${x + w * .35} 510 Z`, fill: '#7A4028' }],
        ['rect', { x: x - w * .36, y: 500 - h, width: w * .72, height: 18, rx: 8, fill: '#5A2E1C' }]]);
      jar(950, 140, 150); jar(1210, 130, 140);
      hideJar = el('g', {}, jars);
      bigJar = jar(1080, 200, 190); hideJar.appendChild(bigJar);
      see([boy, girl], null, 0);
    });
    await say('오누이는 뒷문으로 살금살금 나왔어요.');
    const run2 = async (dx, dur = 560) => {
      const nb = boy.x + dx, ng = girl.x + dx;
      AudioFX.whoosh();
      await Promise.all([boy.move(nb, 520, dur), girl.move(ng, 520, dur), boy.hop(24, dur), girl.hop(24, dur), yard.to(yardCam(nb), 280, 1, dur)]);
    };
    const runYard1 = _ => run2(YJ.run1);
    // 저절로 (2026-10-19 톡 조작 정리)
    for (let i = 1; i <= 2; i++) { await runYard1(i); await sleep(150); }
    await sleep(700);
    // 숨는다는 말과 함께 장독 뒤로 (말 뒤에 숨으면 말하는 동안 장독 앞에 서 있다)
    const hiding = (async () => {
      await sleep(900); // '앗, 호랑이가 오는 소리!' 뒤 '숨어요'쯤
      AudioFX.slide();
      const jarsG = hideJar.parentNode;
      yard.insertBefore(boy.pos, jarsG); yard.insertBefore(girl.pos, jarsG);
      yardShot.jar(yard, YJ);   // 세로: 숨을 큰 장독 쪽으로
      // 장독대 위로 폴짝 → 큰 장독 뒤에 (그림 장독대는 안쪽이라 원근으로 작아진다)
      await Promise.all([boy.move(YJ.hide[0], YJ.hideY, 500), girl.move(YJ.hide[1], YJ.hideY, 500), boy.hop(40, 500), girl.hop(40, 500)]);
      boy.setScale(YJ.hideS); girl.setScale(YJ.hideS * .92);
    })();
    await say('앗, 호랑이가 오는 소리! 커다란 장독 뒤로 숨어요!');
    await hiding;
    await say('오누이는 숨을 꼭 참고 장독 뒤에 납작 붙어 있었어요. 가슴이 콩닥콩닥 뛰었지요.');
    await say('"오빠, 무서워…" 동생이 덜덜 떨며 오빠 손을 꼭 잡았어요.');
    prowl = mkTiger(T, yard, YJ.prowl[0], 530, 1);
    prowl.P.wear('scarf'); prowl.P.setBelly(2.4); prowl.face('right');
    yardShot.prowl(yard, YJ);   // 세로: 마당으로 들어오는 호랑이와 장독
    await prowl.move(YJ.prowl[1], 530, 1400);
    prowl.face('left'); await sleep(350); prowl.face('right'); await sleep(350); prowl.face('left');
    T.pop(YARD ? YJ.prowl[1] - 40 : 500, 170, '두리번두리번', C.bean);
    await say('"얘들아~ 어디 갔니?" 호랑이는 두리번두리번하다가 집 쪽으로 돌아갔어요.');
    await prowl.move(YJ.prowl[0] - 120, 530, 1300);
    prowl.pos.remove();
    boy.setScale(1); girl.setScale(.92);
    yard.appendChild(boy.pos); yard.appendChild(girl.pos); // 장독 앞으로 나온다
    yardShot.out(yard, YJ);
    await Promise.all([boy.move(YJ.out[0], 520, 500), girl.move(YJ.out[1], 520, 500), boy.hop(30, 500), girl.hop(30, 500)]);
    await say('휴~ 이제 우물가 큰 나무로 달려가요!');
    const runYard2 = _ => run2(YJ.run2);
    // 저절로 (2026-10-19 톡 조작 정리)
    for (let i = 1; i <= 3; i++) { await runYard2(i); await sleep(150); }
    await sleep(700);

    /* ====== 3막 — 하늘 동아줄 ====== */
    /* --- 11. 나무 오르기 + 우물 속 오누이? --- */
    let tree, well;
    /* 나무 꼭대기 오누이 자리: 그림 나무면 왼쪽 잎 덩어리 위 (무대 x 358~546, y ≈ -199) */
    /* 나무 꼭대기 오누이 자리: 그림 나무면 오른쪽 굵은 가지 위 (TREE_PX.branch 둘레, 무대 x 838~922 · y ≈ 160) */
    const TREE_S = 1.07; // 그림 나무 배율: 멀리서 본 나무(줌 .58)가 그림 한 장과 거의 같은 크기
    const TOP = bgUrl('tree') ? { b: [935, 154], g: [825, 164] } : { b: [540, -140], g: [440, -140] };
    const CLIMB_STEP = bgUrl('tree') ? 85 : 140;
    const TREE_WIDE = bgUrl('tree') ? [700, 320] : [560, 90]; // 나무 전체를 보는 카메라 자리 (그림 밖이 안 보이게) // 한 번 톡 할 때 오르는 높이 (그림 나무는 가지가 낮다)
    const buildTree = (kidsUp) => {
      T.clear(); camSnap(500, 280, 1);
      tree = mkView(T, T.world);
      /* 그림 나무: 기둥 가운데가 x 640·땅 y 570 → 우물은 왼쪽(x 100~330), 오른쪽 굵은 가지 위가 오누이 자리(TOP) */
      const ta = treeArt(T, tree, TREE_S, TREE_PX.trunk, [640, 570]); if (ta) dress(T, 'tree');
      if (ta) {
        const [mx, my] = ta.at(TREE_PX.moon); el('image', { href: AS + ART.moon_plain, x: mx - 41, y: my - 40, width: 82, height: 81, opacity: .95 }, tree);
        well = el('g', {}, tree); // 우물은 그림 속에
        boy = mkBoy(T, tree, kidsUp ? TOP.b[0] : 610, kidsUp ? TOP.b[1] : 560, 1);
        girl = mkGirl(T, tree, kidsUp ? TOP.g[0] : 560, kidsUp ? TOP.g[1] : 560, .92);
        if (!kidsUp) see([boy, girl], null, 0);   // 세로: 나무 밑동의 오누이
        return;
      }
      sky(T, tree, C.indigo);
      el('circle', { cx: 120, cy: -200, r: 46, fill: C.cream }, tree);
      stars(T, tree, [[40, -500], [300, -250], [880, -520], [1000, -220], [-200, -100], [1250, -400], [-300, -560], [850, 40], [200, 80]]);
      T.paper(tree, [['path', { d: 'M-900 420 Q-300 300 400 380 Q1100 300 1900 420 V1400 H-900 Z', fill: '#3A4A5E' }]]);
      T.paper(tree, [['rect', { x: -900, y: 500, width: 2800, height: 900, fill: '#4E5A48' }]]);
      T.paper(tree, [['circle', { cx: 640, cy: -350, r: 230, fill: '#35604A' }], ['circle', { cx: 430, cy: -260, r: 150, fill: C.pine }], ['circle', { cx: 850, cy: -240, r: 160, fill: C.pine }]]);
      T.paper(tree, [['path', { d: 'M598 570 L612 -320 L668 -320 L684 570 Z', fill: C.bark }], ['path', { d: 'M620 -140 L360 -152 Q350 -140 362 -126 L620 -110 Z', fill: C.bark }]]);
      well = el('g', {}, tree);
      T.paper(well, [['rect', { x: 170, y: 460, width: 200, height: 110, rx: 12, fill: C.stone }], ['ellipse', { cx: 270, cy: 462, rx: 100, ry: 22, fill: '#2E3A6E', stroke: '#B0A89C', 'stroke-width': 10 }],
        ['rect', { x: 180, y: 330, width: 12, height: 140, fill: C.bark }], ['rect', { x: 348, y: 330, width: 12, height: 140, fill: C.bark }], ['rect', { x: 160, y: 322, width: 220, height: 16, fill: C.bark }]]);
      boy = mkBoy(T, tree, kidsUp ? TOP.b[0] : 610, kidsUp ? TOP.b[1] : 560, 1);
      girl = mkGirl(T, tree, kidsUp ? TOP.g[0] : 560, kidsUp ? TOP.g[1] : 560, .92);
      if (!kidsUp) see([boy, girl], null, 0);
    };
    await T.sceneCard('우물가 큰 나무', () => buildTree(false));
    /* 도마뱀처럼 꼼지락: 한 칸 오르며 좌우로 살랑(번갈아 몇 도) + 살짝 납작했다 펴짐. 발끝(0,0)이 기준 */
    const scramble = (a, dir, dur = 420) => T.anim(a.body, [{ transform: 'rotate(0deg) scale(1,1)' }, { transform: `rotate(${dir * 7}deg) scale(1.07,.9)` },
      { transform: `rotate(${-dir * 5}deg) scale(.96,1.05)` }, { transform: 'rotate(0deg) scale(1,1)' }], { duration: dur, easing: 'ease-in-out' });
    const gecko = !!(boy.P.art && artUrl('boy_gecko'));
    const climbTree = i => {
      yeongcha(T, i); elfx('el_tree_climb', .6);
      // 그림: 오르는 동안은 둘이 따로 기둥 앞면(x 640)에 도마뱀처럼 붙어 — 오빠가 먼저 한 칸, 동생이 조금 뒤에 따라 한 칸. 꼭대기에서 다시 선다
      const climbArt = gecko && i < 5;
      const by = i === 5 ? TOP.b[1] : 560 - i * CLIMB_STEP, gy = i === 5 ? TOP.g[1] : by + (climbArt ? 96 : 80);
      let moving;
      if (climbArt) {
        boy.P.pose('climb'); girl.P.pose('climb');
        moving = Promise.all([boy.move(618, by - 30, 420), scramble(boy, i % 2 ? 1 : -1),
          sleep(230).then(() => Promise.all([girl.move(664, gy - 30, 420), scramble(girl, i % 2 ? -1 : 1)]))]);
      } else {
        boy.P.pose('stand'); girl.P.pose('stand');
        moving = Promise.all([boy.move(i === 5 ? TOP.b[0] : 610, by, 420), girl.move(i === 5 ? TOP.g[0] : 560, gy, 420), boy.hop(10, 420), girl.hop(10, 420)]);
      }
      tree.to(560, Math.max(bgUrl('tree') ? 112 : -1e9, Math.min(280, by - 60)), 1, 420); // 그림 나무: 그림 위끝(y≈-168) 밖이 안 보이게
      if (i === 5) treeShot.top(tree, TOP);   // 세로: 오른쪽 가지 위로 올라서는 오누이를 따라
      setTimeout(() => T.pop(i % 2 || i >= 4 ? 300 : 760, 200, '영차!', C.pine), 420); // 다 올라간 뒤에 띄운다. 4·5번째는 오누이가 오른쪽 가지 끝으로 가므로 왼쪽에
      return moving; // 동생은 0.23초 늦게 따라 오른다 — 다 오른 뒤에 다음 칸(안 기다리면 앞 칸 움직임이 꼭대기 자리를 덮어써 동생이 기둥 앞에 떠 있었다)
    };
    await T.ask('우물가에 커다란 나무가 있어요. 톡! 영차영차 올라가요.', () => T.tap(stageWrap, { prompt: '화면을 톡 눌러 봐요!' })); // 한 번 누르면 나머지는 저절로 (2026-10-19)
    for (let i = 1; i <= 5; i++) { await climbTree(i); await sleep(250); }
    await sleep(600);
    await say('오누이는 나무 꼭대기까지 올라갔어요!');
    { const zo = tree.to(...TREE_WIDE, .58, 1400); treeShot.wide1(tree, TOP, 1400); await zo; }   // 세로: 멀어지는 동안 우물가(호랑이가 올 자리)와 가지 위 오누이가 함께 보이는 쪽으로
    const tg = mkTiger(T, tree, -300, 560, 1.1);
    tg.P.wear('scarf'); tg.P.setBelly(2.4); tg.face('right');
    await tg.move(420, 560, 1500);
    await say('호랑이가 뒷마당에 왔어요. "옳지! 우물 속에 숨었구나!"');

    let refl, bucket, tHead;
    await T.sceneCard('우물 속을 보니', () => {
      T.clear(); camSnap(500, 280, 1);
      /* 그림: 위에서 본 돌 우물. 물은 그림 속 안쪽 바닥 타원(무대 가운데 ≈ 503,282)에 맞춰 타원으로 오린다.
         물 속 오누이 얼굴·톡 자리는 물 그룹 안의 원래 좌표(가운데 500,290) 그대로 */
      const art = bgImage(T, T.bg, 'wellTop', { back: '#25367f' });
      if (!art) {
        sky(T, T.bg, '#5E6A58');
        T.paper(T.bg, [['circle', { cx: 500, cy: 290, r: 260, fill: C.stone }], ['circle', { cx: 500, cy: 290, r: 205, fill: '#5E574F' }]]);
      }
      const cp = el('clipPath', { id: 'wellWater' }, T.world);
      if (art) el('ellipse', { cx: 503, cy: 282, rx: 158, ry: 84 }, cp); else el('circle', { cx: 500, cy: 290, r: 190 }, cp);
      const water = el('g', { 'clip-path': 'url(#wellWater)', transform: '' }, T.world);
      const wu = art && artUrl('well_water');
      if (wu) {
        // 그림 우물물(위에서 본 우물 1013×1024: 물 원 가운데 ≈ 506,516 · 반지름 ≈ 335)을 타원(503,282 · 158×84)에 맞춰 눌러 넣고(돌 테두리는 오려져 나간다) 밤빛을 한 겹
        const kx = 158 / 335, ky = 84 / 335;
        el('image', { href: wu, x: 503 - 506 * kx, y: 282 - 516 * ky, width: 1013 * kx, height: 1024 * ky, preserveAspectRatio: 'none' }, water);
        el('rect', { x: 150, y: 100, width: 700, height: 380, fill: '#1c2660', opacity: .42 }, water);
      } else {
        el('rect', { x: art ? 180 : 300, y: 90, width: art ? 640 : 400, height: 400, fill: '#2E3A6E' }, water);
        el('circle', { cx: 500, cy: 290, r: 150, fill: C.lav, opacity: .45 }, water);
        [[380, 170, 90], [620, 180, 80], [500, 130, 70]].forEach(([x, y, r]) => el('circle', { cx: x, cy: y, r, fill: C.pine, opacity: .75 }, water));
        stars(T, water, [[400, 360], [600, 390], [540, 420]]);
      }
      refl = origin(el('g', {}, water), 500, 290);
      el('rect', { x: 380, y: 200, width: 240, height: 170, fill: 'transparent' }, refl);
      drawKidFace(T, refl, false, 450, 290, 1.5); drawKidFace(T, refl, true, 560, 296, 1.4);
      bucket = el('g', {}, T.world);
      if (artUrl('bucket')) { // 그림 두레박: 통 바닥이 y 20, 그림 위끝(새끼줄)에서 위로는 같은 빛깔 줄을 이어 그린다
        el('path', { d: 'M0 -600 V-100', stroke: '#B79A62', 'stroke-width': 5, fill: 'none' }, bucket);
        T.el('image', { href: artUrl('bucket'), x: -34, y: -100, width: 68, height: 121, filter: 'url(#pp)' }, bucket);
      } else T.paper(bucket, [['path', { d: 'M0 -600 V-30', stroke: '#C9B48A', 'stroke-width': 5, fill: 'none' }], ['path', { d: 'M-34 -30 H34 L26 20 H-26 Z', fill: C.bark }], ['path', { d: 'M-30 -30 Q0 -64 30 -30', stroke: C.ink, 'stroke-width': 4, fill: 'none' }]]);
      bucket.setAttribute('transform', 'translate(560,-120)');
      const t = mkTiger(T, T.world, 780, bgUrl('wellTop') ? 730 : 800, 1.5);
      t.P.wear('scarf');
      tHead = t;
      SH.well(0);   // 세로: 우물 물(두 얼굴·누를 것)과 들여다보는 호랑이 머리
    });
    await say('호랑이가 우물 속을 들여다봤어요. 우물 물에 오누이 얼굴이 비쳤거든요!');
    await say('"두레박으로 건져야지~" 영차!');
    await T.anim(bucket, [{ transform: 'translate(560px,-120px)' }, { transform: 'translate(600px,305px)' }], { duration: 700, easing: 'ease-in' });
    bucket.setAttribute('transform', 'translate(600,305)'); bucket.style.transform = '';
    AudioFX.splash(); T.pop(680, 260, '첨벙!', C.indigo);
    refl.animate([{ scale: 1 }, { scale: '1.08 .9' }, { scale: '.94 1.06' }, { scale: 1 }], { duration: 700 });
    // 물만 담긴 두레박을 먼저 들어 올려 두 얼굴이 다 보이게 한 뒤 누르라고 한다 (2026-11-24 아스트라)
    bucket.style.pointerEvents = 'none';
    await T.anim(bucket, [{ transform: 'translate(600px,305px)' }, { transform: 'translate(640px,-120px)' }], { duration: 700, easing: 'ease-in-out' });
    bucket.setAttribute('transform', 'translate(640,-120)'); bucket.style.transform = '';
    await T.ask('첨벙! 두레박에는 물만 가득. 우물 속 오누이 얼굴을 톡 눌러 봐요!', () => T.tap(refl, { prompt: '우물에 비친 오누이 얼굴을 톡!' }));
    giggle(T); T.pop(500, 120, '킥킥!', C.bean);
    await T.anim(refl, [{ rotate: '0deg' }, { rotate: '-6deg' }, { rotate: '6deg' }, { rotate: '-4deg' }, { rotate: '0deg' }], 700);
    // 그림 컷: 우물을 들여다보는 호랑이 + 나무 위에서 킥킥 웃는 오누이 (그림이 없으면 건너뛴다)
    await cutArt(T, 'cut_well', null, 2400, () => setTimeout(() => giggle(T), 300));
    await say('나무 위에서 오누이가 그만 킥킥 웃고 말았어요.');
    tHead.hop(30);
    await say('"어? 위에서 웃음소리가?" 호랑이가 고개를 번쩍 들었어요.');

    /* --- 12. 참기름과 도끼 --- */
    let bottle, oil;
    await T.sceneCard('나무 아래 호랑이', () => {
      buildTree(true);
      tree.to(...TREE_WIDE, .58, 0);
      tiger.pos.remove();
      const t = mkTiger(T, tree, 760, 560, 1.1);
      t.P.wear('scarf'); t.P.setBelly(2.4);
      T.world.__t = t;
      /* 참기름: 나무 기둥을 타고 흘러내리는 반짝이는 기름 줄기 (끝이 뾰족한 호박빛 방울 + 밝은 줄 하이라이트, 반투명).
         위에서부터 흘러내리게 clip 상자를 아래로 늘린다 */
      oil = el('g', {}, tree);
      const oc = el('clipPath', { id: 'oilRun' }, oil); oil.__clip = el('rect', { x: 560, y: 40, width: 170, height: 0 }, oc);
      const og = el('g', { 'clip-path': 'url(#oilRun)' }, oil);
      // 기름 줄기 그림 두 가닥 (sm_oil_stream)
      oilArt(T, og);
      tree.insertBefore(oil, t.pos);
      bottle = el('g', {}, tree);
      el('rect', { x: 860, y: 330, width: 170, height: 240, fill: 'transparent' }, bottle);
      if (sprite(T, el('g', { transform: 'translate(945 564)' }, bottle), 'oil', 127, 210)) {
        // 그림 병 (얼굴 지운 자리)에 이름표
        T.paper(bottle, [['rect', { x: 907, y: 486, width: 76, height: 36, rx: 6, fill: C.cream }],
          ['text', { x: 945, y: 512, 'text-anchor': 'middle', 'font-size': 21, fill: C.bark, 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: T.tr('참기름') }]]);
      } else T.paper(bottle, [['path', { d: 'M905 560 Q890 470 930 440 V390 H960 V440 Q1000 470 985 560 Z', fill: '#E0B560' }], ['rect', { x: 924, y: 368, width: 42, height: 26, rx: 6, fill: C.bark }],
        ['rect', { x: 905, y: 470, width: 80, height: 40, rx: 6, fill: C.cream }],
        ['text', { x: 945, y: 499, 'text-anchor': 'middle', 'font-size': 22, fill: C.bark, 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: T.tr('참기름') }]]);
      origin(bottle, 945, 470);
      treeShot.under(tree, t, 0);   // 세로: 나무 아래 호랑이·가지 위 오누이·참기름 병
    });
    const tt = T.world.__t;
    await say('호랑이가 올려다보며 물었어요. "얘들아, 거기 어떻게 올라갔니?"');
    await say('오빠가 꾀를 냈어요. "참기름 바르고 올라왔지!"');
    { const zi = tree.to(700, 300, .85, 900); treeShot.oil(tree); await zi; }   // 세로: 참기름 병(누를 것)과 호랑이가 미끄러질 기둥
    await T.ask('참기름 병을 톡 눌러서 나무에 발라 줘요!', () => T.tap(bottle, { prompt: '참기름 병을 톡!' }));
    await T.anim(bottle, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-60deg)' }], 400);
    bottle.style.transform = 'rotate(-60deg)';
    AudioFX.slide();
    for (let hgt = 0; hgt <= 540; hgt += 27) { oil.__clip.setAttribute('height', hgt); await sleep(16); }
    T.pop(640, 110, '주르륵', C.gold);
    await sleep(400);
    for (let k = 0; k < 2; k++) {
      // 미끄러질 때도 엄마 옷 입은 그림 그대로 (옷 없는 tiger_slip 그림으로 바꾸지 않는다) — 몸 흔들기로 허우적 표현
      await tt.move(640, 380, 700);
      AudioFX.slide(); T.pop(760, 180 + k * 30, k ? '쭈르륵!' : '미끌!', C.bean);
      await tt.move(640, 560, 380, 'ease-in');
      AudioFX.thud(); tt.wiggle(10, 300);
      await sleep(250);
    }
    await say('미끌 쭈르륵! 호랑이는 자꾸자꾸 미끄러졌어요.');
    { const zc = (bgUrl('tree') ? tree.to(800, 150, 1, 900) : tree.to(500, -200, 1, 900)); treeShot.kids(); await zc; } // 가지 위 오누이 가까이
    await say('그때 동생이 깔깔 웃으며 말해 버렸어요. "도끼로 콕콕 찍고 올라왔지~"');
    await say('오빠가 "쉿!" 했지만… 벌써 들어 버렸어요!');

    // 분할 화면: 위 떠는 오누이 / 아래 도끼로 오르는 호랑이
    const split = el('g', {}, T.fx);
    const cpT = el('clipPath', { id: 'splitTop' }, split); el('rect', { x: -1400, y: -1400, width: 3800, height: 1676 }, cpT);
    const cpB = el('clipPath', { id: 'splitBot' }, split); el('rect', { x: -1400, y: 284, width: 3800, height: 1600 }, cpB);
    const top = el('g', { 'clip-path': 'url(#splitTop)' }, split), bot = el('g', { 'clip-path': 'url(#splitBot)' }, split);
    // 그림: 위 = 잎 덩어리 위의 오누이 (배율 2.2), 아래 = 나무 기둥 (배율 2.4, 기둥 가운데 x 500)
    if (!treeArt(T, top, 1.6, TREE_PX.branch, [500, 262])) {
      sky(T, top, C.indigo); stars(T, top, [[120, 60], [880, 80], [300, 30], [760, 200]]);
      T.paper(top, [['circle', { cx: 500, cy: 40, r: 200, fill: '#35604A' }], ['circle', { cx: 250, cy: 90, r: 120, fill: C.pine }], ['circle', { cx: 760, cy: 100, r: 130, fill: C.pine }],
        ['path', { d: 'M180 250 H820 V282 H180 Z', fill: C.bark }]]);
    }
    const sb = mkBoy(T, top, 560, 256, .95), sg = mkGirl(T, top, 440, 256, .88);
    sb.P.pose('hug'); sg.P.pose('hug'); // 그림: 둘이 꼭 껴안은 한 장 (오빠 배우에)
    const tr1 = tremble(sb), tr2 = tremble(sg);
    if (!treeArt(T, bot, 1.8, TREE_PX.trunkMid, [500, 480])) {
      sky(T, bot, '#2A3558');
      T.paper(bot, [['rect', { x: 430, y: 280, width: 140, height: 400, fill: C.bark }]]);
    }
    const notches = el('g', {}, bot);
    for (let k = 0; k < 14; k++) el('image', { href: AS + ART.axe_mark, x: 440, y: 148 + k * 40, width: 30, height: 35, filter: 'url(#pp)' }, notches); // 도끼 자국 그림 (V자)
    const st = mkTiger(T, bot, 470, 580, .9);
    st.P.wear('scarf'); st.P.setBelly(2.4); st.P.wear('axe');
    el('rect', { x: -1400, y: 274, width: 3800, height: 12, fill: C.gold }, split);
    treeShot.split();   // 세로: 나눈 화면 가운데(위 오누이·아래 호랑이)
    Narrator.speak('호랑이가 도끼로 콕콕 찍으며 올라와요! 오누이는 덜덜 떨었어요.');
    let ny = 0;
    for (let k = 0; k < 7; k++) {
      kok(T); T.pop(640, 360, '콕!', C.bean);
      st.P.chop();
      st.hop(12, 360);
      ny += 40; T.anim(notches, [{ transform: `translateY(${ny - 40}px)` }, { transform: `translateY(${ny}px)` }], 360);
      await sleep(640);
    }
    tr1.cancel(); tr2.cancel();
    split.remove();
    tt.P.wear('axe');
    tt.place(640, 240);
    { const zw = tree.to(...TREE_WIDE, .58, 900); treeShot.near(tt); await zw; }
    boy.P.pose('hug'); girl.P.pose('hug');
    const tr3 = tremble(boy), tr4 = tremble(girl);
    daeg(); // 하늘에 비는 오누이 — 대금
    await say('나무 꼭대기에서 오누이는 서로 꼭 붙어 있었어요.');
    await say('호랑이가 점점 가까이 올라와요. 오누이는 두 손을 모았어요.');
    await say('"하늘님, 튼튼한 동아줄을 내려 주세요!"');
    tr3.cancel(); tr4.cancel();
    boy.P.pose('stand'); girl.P.pose('stand');

    /* --- 13. 하늘 동아줄: 줄 고르기 + 구름 뚫고 오르기 --- */
    let skyV, ropeGood, ropeBad;
    const BANDS = ['#1F2A56', '#2E3A6E', '#44478A', '#6A5E9E', '#9A82B0', '#D9A98A', '#F2C98A', '#F6DFA0'];
    await T.sceneCard('하늘 동아줄', () => {
      T.clear(); camSnap(500, 280, 1);
      skyV = mkView(T, T.world);
      // 하늘 그림이 있으면 무대 뒤(bg)에 고정해 깔고, 줄·구름·오누이만 위로 흘러간다 (색 띠·별 대신)
      if (!bgImage(T, T.bg, 'sky', { back: C.indigo })) {
        BANDS.forEach((c, i) => el('rect', { x: -1400, y: 700 - i * 450 - (i === BANDS.length - 1 ? 2000 : 0), width: 3800, height: i === 0 ? 1400 : 450 + (i === BANDS.length - 1 ? 2000 : 0), fill: c }, skyV));
        stars(T, skyV, [[80, 60], [900, 120], [200, -300], [760, -500], [60, -800], [940, -900], [400, -1100], [700, 250]]);
      }
      skyGlow(T, skyV);   // 하늘 꼭대기 빛: 단색 원 셋 → 반투명 방사형(2026-10-28)
      // 나무 꼭대기 (출발 자리): 하늘 그림이면 앞 장면 그림 나무처럼 달빛 받은 연보라 잎
      const [lf1, lf2, br] = bgUrl('sky') ? ['#8E93C4', '#7C82B6', '#4E4868'] : ['#35604A', C.pine, C.bark];
      const tu = artUrl('treetop'); // 그림 나무 꼭대기(1128×805): 가지 윗면(그림 y≈250)이 오누이 발밑 y 505에 오게
      if (tu) el('image', { href: tu, x: -50, y: 246, width: 1100, height: 1100 * 805 / 1128, filter: 'url(#pp)' }, skyV);
      else T.paper(skyV, [['circle', { cx: 500, cy: 720, r: 300, fill: lf1 }], ['circle', { cx: 200, cy: 640, r: 160, fill: lf2 }], ['circle', { cx: 820, cy: 650, r: 170, fill: lf2 }],
        ['path', { d: 'M150 500 H850 V530 H150 Z', fill: br }]]);
      // 구름 6겹 (뒤쪽)
      for (let k = 0; k < 6; k++) {
        const y = 255 - k * 450;
        // 하늘 그림이 있으면 구름도 그림 속 구름 빛깔(크림·연보라)의 종이 구름 (둥근 윗면 + 납작한 아랫면 + 종이 그림자)
        [[-120, 0], [140, -20], [660, -10], [900, 10], [1120, -20]].forEach(([x, dy], j) => {
          if (!bgUrl('sky')) { el('ellipse', { cx: x, cy: y + dy, rx: 140, ry: 46, fill: j % 2 ? C.snow : '#DCD6EA', opacity: .95 }, skyV); return; }
          const cy = y + dy, cream = (j + k) % 2, f = cream ? '#F1E4C6' : '#CDBFD9';
          const cu = artUrl(cream ? 'cloud_cream' : 'cloud_lilac'); // 그림 종이 구름 (크림·연보라 번갈아), 아랫면이 cy+26
          if (cu) { const [iw, ih] = cream ? [557, 307] : [633, 349], w = 300, h = w * ih / iw; el('image', { href: cu, x: x - w / 2, y: cy + 26 - h, width: w, height: h, filter: 'url(#pp)' }, skyV); }
          else T.paper(skyV, [['path', { d: `M${x - 150} ${cy + 26} Q${x - 150} ${cy - 6} ${x - 112} ${cy - 4} Q${x - 96} ${cy - 44} ${x - 46} ${cy - 30} Q${x - 10} ${cy - 66} ${x + 40} ${cy - 36} Q${x + 92} ${cy - 50} ${x + 112} ${cy - 10} Q${x + 150} ${cy - 8} ${x + 152} ${cy + 26} Z`, fill: f }]]);
        });
      }
      ropeGood = el('g', {}, skyV);
      el('rect', { x: 250, y: -200, width: 150, height: 700, fill: 'transparent' }, ropeGood);
      if (!ropeArt(T, ropeGood, 'rope_good', 325, 484, .59)) {
        T.paper(ropeGood, [['path', { d: 'M325 -3400 V470', stroke: C.gold, 'stroke-width': 26, fill: 'none' }], ['ellipse', { cx: 325, cy: 470, rx: 26, ry: 18, fill: C.gold }]]);
        el('path', { d: 'M325 -3400 V460', stroke: '#B88A3A', 'stroke-width': 26, 'stroke-dasharray': '6 18', fill: 'none' }, ropeGood);
      }
      [[292, 300], [360, 200], [300, 90], [355, 380]].forEach(([x, y]) => el('path', { d: `M${x} ${y - 14} L${x + 4} ${y - 4} L${x + 14} ${y} L${x + 4} ${y + 4} L${x} ${y + 14} L${x - 4} ${y + 4} L${x - 14} ${y} L${x - 4} ${y - 4} Z`, fill: '#FFF3C4' }, ropeGood));
      ropeBad = el('g', {}, skyV);
      el('rect', { x: 600, y: -200, width: 150, height: 700, fill: 'transparent' }, ropeBad);
      if (!ropeArt(T, ropeBad, 'rope_bad', 675, 478, .35)) T.paper(ropeBad, [['path', { d: 'M675 -3400 V200 Q690 260 668 320 Q690 380 675 440', stroke: '#9A8466', 'stroke-width': 8, fill: 'none', 'stroke-dasharray': '40 7' }],
        ['path', { d: 'M675 440 L660 470 M675 440 L676 474 M675 440 L692 468 M671 250 L650 244 M680 330 L700 324', stroke: '#9A8466', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }],
        ['rect', { x: 664, y: 120, width: 22, height: 26, rx: 4, fill: '#7A6A52' }]]);
      boy = mkBoy(T, skyV, 440, 510, 1); girl = mkGirl(T, skyV, 580, 510, .92);
      see([boy, girl, [300, 350], [655, 695]], null, 0);   // 세로: 오누이와 줄 두 개가 내려올 자리(누를 것)
      ropeGood.style.transform = 'translateY(-900px)'; ropeBad.style.transform = 'translateY(-900px)';
      ropeBad.style.transformBox = 'fill-box'; ropeBad.style.transformOrigin = '50% 100%'; // 삐걱 흔들림이 줄 아래끝 기준으로 (멀리 휘청이지 않게)
    });
    ropeDown();
    await Promise.all([T.anim(ropeGood, [{ transform: 'translateY(-900px)' }, { transform: 'translateY(0)' }], { duration: 1500, easing: 'ease-out' }),
      T.anim(ropeBad, [{ transform: 'translateY(-900px)' }, { transform: 'translateY(0)' }], { duration: 1700, easing: 'ease-out' })]);
    document.body.classList.add('sm-notray');   // 세로 고르기 카드를 끈다: 하늘 끝까지 이어진 줄은 카드 안에서 가는 선으로만 보여 두 줄을 가릴 수 없다. 무대의 줄 두 개가 크게(폭 89px 이상) 보이고 그대로 눌린다
    await T.ask('하늘에서 줄이 두 개 내려왔어요! 어떤 줄을 잡을까요?', () => T.choose([{ el: ropeGood, ok: true },
      { el: ropeBad, ok: false, onWrong: async () => {
        creak(T); await T.anim(ropeBad, [{ rotate: '0deg' }, { rotate: '2deg' }, { rotate: '-2deg' }, { rotate: '0deg' }], 600);
        ropeGood.style.filter = 'url(#hintGlow)';
        await say('삐걱… 이 줄은 낡았어!');
      } }],
    { prompt: '굵고 반짝이는 튼튼한 줄을 톡 골라요!', where: '굵고 반짝반짝 튼튼한 줄을 찾아봐요!', who: '반짝이는 굵은 줄이 튼튼한 동아줄이에요!' }));
    document.body.classList.remove('sm-notray');
    AudioFX.jingle();
    T.anim(ropeBad, [{ transform: 'translateY(0)' }, { transform: 'translateY(-1400px)' }], { duration: 1200, easing: 'ease-in' }).then(() => ropeBad.remove());
    await say('맞아요! 굵고 반짝이는 새 동아줄이에요.');
    // 그림: 줄 오르기 자세로 동아줄(x 325)을 꼭 잡는다 (동생은 오빠 발밑에)
    const RX = boy.P.art ? 325 : 360, GAP = boy.P.art ? ROPE_GAP : 140;
    see([[RX - 82, RX + 82]], null, 700, { skip: [boy, girl] });   // 세로: 동아줄을 가운데로 — 위로 긴 오르기는 세로 화면 그대로 보인다
    await Promise.all([boy.move(RX, 330, 600), girl.move(RX, 330 + GAP, 600)]);
    boy.P.pose('rope'); girl.P.pose('rope'); // 줄에 닿으면 줄 오르기 그림으로
    await say('줄을 꼭 잡고, 영차영차 올라가요!');
    let step = 0;
    const climbRope = _ => {
      step++;
      const by = 330 - step * 450;
      AudioFX.whoosh(); yeongcha(T, step);
      boy.move(RX, by, 650); girl.move(RX, by + GAP, 650);
      skyV.to(500, by + 30, 1, 650);
      if (step === 3) Narrator.speak('구름을 뚫고 쑥쑥!');
    };
    // 저절로 (2026-10-19 톡 조작 정리)
    for (let i = 1; i <= 6; i++) { await climbRope(i); await sleep(700); }
    await sleep(900);
    AudioFX.fanfare();
    // 닿았다는 말과 함께 줄에서 내려 맨 위 구름(6겹째, 오른쪽 크림 구름 x≈660) 위에 선다
    const CLOUD6 = 255 - 5 * 450 - 10, onCloud = CLOUD6 - 70;
    await Promise.all([say('구름을 여섯 겹이나 뚫고, 오누이는 하늘 나라에 닿았어요!'), (async () => {
      await skyV.to(500, CLOUD6 - 150, 1, 700);
      boy.P.pose('stand'); girl.P.pose('stand');
      see([[563, 772]], [[RX - 20, RX + 20]], 700, { skip: [boy, girl] });   // 세로: 구름 위로 내려서는 오누이와 줄
      await Promise.all([boy.move(620, onCloud, 600), girl.move(720, onCloud, 600), boy.hop(40, 600), girl.hop(40, 600)]);
    })()]);

    /* --- 14. 뚝! (컷 3장 + 수수밭) --- */
    // 땅으로 내려다보면: 나무 꼭대기에 호랑이, 그 위로 낡은 줄이 스르르 (빌었다는 말과 함께)
    const tgSky = mkTiger(T, skyV, 560, 510, 1); tgSky.P.wear('scarf'); tgSky.P.setBelly(2.4); tgSky.face('right');
    const ropeOld = el('g', {}, skyV);
    if (!ropeArt(T, ropeOld, 'rope_bad', 675, 478, .35)) T.paper(ropeOld, [['path', { d: 'M675 -3400 V200 Q690 260 668 320 Q690 380 675 440', stroke: '#9A8466', 'stroke-width': 8, fill: 'none', 'stroke-dasharray': '40 7' }]]);
    ropeOld.style.transform = 'translateY(-900px)';
    await Promise.all([say('호랑이도 하늘에 빌었어요. 그랬더니 낡은 줄이 스르르 내려왔어요.'), (async () => {
      setTimeout(() => creak(T), 900);
      see([[472, 648], [655, 695]], [[RX - 20, RX + 20]], 1200, { skip: [boy, girl, ...TIGERS] });   // 세로: 나무 꼭대기 호랑이와 내려오는 낡은 줄
      await Promise.all([skyV.to(500, 280, 1, 1200), // 내려다보는 동안 줄도 함께 내려온다 (말하는 사이에 줄이 다 보이게)
        T.anim(ropeOld, [{ transform: 'translateY(-900px)' }, { transform: 'translateY(0)' }], { duration: 1800, easing: 'ease-out' })]);
      ropeOld.style.transform = '';
    })()]);
    short('whistle_wobble', .6, 1.8);
    const cutText = (svg, t, s = 40) => el('text', { x: 200, y: 50, 'text-anchor': 'middle', 'font-size': s, fill: C.bean, stroke: '#fff', 'stroke-width': 7, 'paint-order': 'stroke', 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: T.tr(t) }, svg);
    await T.cut(svg => {
      if (!ropeArt(T, svg, 'rope_bad', 200, 150, .3, -20)) el('path', { d: 'M200 0 V120 Q210 150 196 180', stroke: '#9A8466', 'stroke-width': 7, fill: 'none', 'stroke-dasharray': '30 6' }, svg);
      const g = el('g', { transform: 'translate(200,300) scale(.85)' }, svg); const P = drawTiger(T, g); P.setBelly(2.4); // 나무 위(도끼)·뚝·엉덩방아 그림과 같이 엄마 옷 없이
      cutText(svg, '삐걱… 삐걱…', 34);
      cutVoice('cut_creak', 500);
    }, { hold: 3300 });
    creak(T);
    await (cutArt(T, 'cut_snap', ropeSnap, 2800, () => cutVoice('cut_snap', 250)) || T.cut(svg => {
      el('path', { d: 'M200 0 V90 L190 100 M205 100 L212 92', stroke: '#9A8466', 'stroke-width': 7, fill: 'none' }, svg);
      const g = el('g', { transform: 'translate(200,320) scale(.85) rotate(12)' }, svg); const P = drawTiger(T, g); P.oMouth(); P.setBelly(2.4);
      cutText(svg, '뚝!', 64);
      cutVoice('cut_snap', 250);
    }, { sfx: 'pow', hold: 2800 }));
    sfx('whistle_down', .7); await sleep(900);
    await (cutArt(T, 'cut_bump', 'thud', 3000, () => cutVoice('cut_bump', 350)) || T.cut(svg => {
      for (let i = 0; i < 9; i++) el('path', { d: `M${20 + i * 45} 300 V${170 + (i % 3) * 16}`, stroke: C.pine, 'stroke-width': 6 }, svg);
      for (let i = 0; i < 9; i++) el('ellipse', { cx: 20 + i * 45, cy: 164 + (i % 3) * 16, rx: 12, ry: 22, fill: '#C98A3A' }, svg);
      const g = el('g', { transform: 'translate(200,300) scale(.8)' }, svg); const P = drawTiger(T, g); P.wear('bump'); P.oMouth(); P.setBelly(2.4);
      cutText(svg, '쿵! 엉덩방아', 44);
      cutVoice('cut_bump', 350);
    }, { sfx: 'thud', hold: 3000 }));
    let sorg;
    await T.sceneCard('수수밭', () => {
      stopAmb();
      T.clear(); camSnap(500, 280, 1);
      const sorgArt = bgImage(T, T.bg, 'sorghum', { back: '#301a25' });
      if (!sorgArt) {
        sky(T, T.bg, '#8B7BB8');
        T.paper(T.bg, [['path', { d: 'M-300 360 Q200 200 600 300 Q850 180 1300 280 V700 H-300 Z', fill: '#4E5A70' }]]);
        T.paper(T.bg, [['rect', { x: -300, y: 470, width: 1600, height: 500, fill: '#7A6A48' }]]);
      }
      sorg = mkTiger(T, T.world, 500, 540, 1.2);
      sorg.P.wear('bump'); sorg.P.setBelly(1.5); sorg.P.oMouth();
      SH.sorghum(0);
      const front = el('g', {}, T.world);
      for (let i = -3; i < 16 && !sorgArt; i++) { // 그림 수수밭이면 앞줄 수수도 그림에 있다
        if (i >= 5 && i <= 9) continue;
        const x = -60 + i * 72, h = 300 + (i % 3) * 40;
        T.paper(front, [['path', { d: `M${x} 600 V${560 - h}`, stroke: C.pine, 'stroke-width': 7 }], ['path', { d: `M${x} ${520 - h / 2} Q${x + 40} ${500 - h / 2} ${x + 56} ${530 - h / 2}`, stroke: C.leaf, 'stroke-width': 8, fill: 'none' }],
          ['ellipse', { cx: x, cy: 540 - h, rx: 16, ry: 32, fill: '#C98A3A' }]]);
      }
    });
    const stars3 = el('g', {}, T.fx);
    dizzyArt(T, stars3);
    stars3.animate([{ transform: 'translate(500px,245px) rotate(0)' }, { transform: 'translate(500px,245px) rotate(360deg)' }], { duration: 1200, iterations: 3 });
    await say('"아이코 내 엉덩이! 아이코 내 머리!" 호랑이 머리에 동그란 혹이 났어요.');
    stars3.remove();
    sorg.face('right');
    AudioFX.whoosh();
    SH.sorghumAway();   // 세로: 산속으로 달아나는 호랑이를 따라
    await Promise.all([sorg.move(1250, 380, 1800, 'ease-in'), T.anim(sorg.body, [{ transform: 'scale(1)' }, { transform: 'scale(.5)' }], 1800)]);
    await say('호랑이는 혹을 달고 산속으로 줄행랑! 다시는 오지 않았대요.');

    /* --- 15. 해와 달 (달님 톡 → 밤, 해님 톡 → 낮. 자유 놀이 없음) --- */
    let skyRect, nightVeil = null, starG, sunKid, moonKid, beam, isDay = false;
    const OX = orbX(); // 세로 화면: 해님·달님을 보이는 폭 안으로(2026-12-08 남김 — 하늘 원판 둘이 한 화면에 있어야 자리 바꾸기가 보인다)
    const drawOrb = (girlFace) => (T2, g) => {
      const P = {};
      P.sun = T.el('g', {}, g);
      const su = artUrl('sun_plain'), mu = artUrl('moon_plain'); // 그림 해·달 원판 (얼굴은 위에 코드로 얹는다)
      if (su) T.el('image', { href: su, x: -124, y: -120, width: 248, height: 240, filter: 'url(#pp)' }, P.sun);
      else {
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; T.el('path', { d: `M${Math.cos(a - .12) * 84} ${Math.sin(a - .12) * 84} L${Math.cos(a) * 120} ${Math.sin(a) * 120} L${Math.cos(a + .12) * 84} ${Math.sin(a + .12) * 84} Z`, fill: C.amber }, P.sun); }
        T.paper(P.sun, [['circle', { r: 86, fill: C.gold }]]);
      }
      P.moon = T.el('g', {}, g);
      if (mu) T.el('image', { href: mu, x: -88, y: -89, width: 176, height: 179, filter: 'url(#pp)' }, P.moon);
      else T.paper(P.moon, [['circle', { r: 86, fill: C.snow }], ['circle', { cx: -50, cy: -40, r: 12, fill: '#DCD6EA' }], ['circle', { cx: 52, cy: 44, r: 9, fill: '#DCD6EA' }]]);
      T.el('rect', { x: -120, y: -120, width: 240, height: 240, fill: 'transparent' }, g);
      const face = drawKidFace(T, g, girlFace, 0, 8, 1.6);
      // 그림 해님(동생 얼굴이 든 해): 동생이 해가 되면 이 한 장만 (그림 속 얼굴을 쓰니 얼굴 조각은 숨긴다)
      // 그림 달님(보름달 앞에 선 오빠): 오빠가 달이 되면 이 한 장만. 둘 다 얼굴·몸이 그림에 있어 얼굴 조각은 숨긴다
      // 바꾼 뒤: 해님 = 동생 얼굴이 든 해(sun_girl2), 달님 = 오빠 얼굴이 든 보름달(moon_boy2)
      // (바꾸기 전·후 해·달 생김새가 달라 보이지 않게, 두 번 모두 같은 해·달 원판 + 코드 얼굴을 쓴다)
      const sunArt = null, moonArt = null;
      P.set = s => {
        const art = s ? sunArt : moonArt;
        P.sun.setAttribute('opacity', s && !art ? 1 : 0); P.moon.setAttribute('opacity', !s && !art ? 1 : 0);
        face.style.display = art ? 'none' : '';
        if (sunArt) sunArt.style.display = s ? '' : 'none';
        if (moonArt) moonArt.style.display = s ? 'none' : '';
      };
      return P;
    };
    await T.sceneCard('해와 달', () => {
      stopAmb();
      T.clear(); camSnap(500, 280, 1);
      if (bgImage(T, T.bg, 'heaven', { back: C.indigo })) {
        // 하늘 그림(낮) 위에 밤 장막: 밤이면 남색으로 덮고 별을 띄운다
        // 밤 그림이 있으면 그 그림을 위에 겹쳐 두고 투명도로 낮↔밤 (없으면 남색 장막)
        const nu = bgUrl('heavenNight');
        nightVeil = nu ? place(T, T.bg, nu, FULL) : el('rect', { x: -1400, y: -1400, width: 3800, height: 3400, fill: C.night, opacity: .62 }, T.bg);
        nightVeil.__full = !!nu;
        nightVeil.style.transition = 'opacity 1s';
      } else {
        skyRect = sky(T, T.bg, C.indigo); skyRect.style.transition = 'fill 1s';
      }
      starG = el('g', {}, T.bg); stars(T, starG, [[80, 60], [420, 90], [560, 40], [640, 250], [930, 300], [60, 300], [360, 260]]);
      starG.style.transition = 'opacity 1s';
      if (!nightVeil) {
        T.paper(T.bg, [['path', { d: 'M-300 400 Q200 320 600 380 Q850 320 1300 380 V900 H-300 Z', fill: C.pine }]]);
        T.paper(T.bg, [['rect', { x: -300, y: 480, width: 1600, height: 500, fill: C.leaf }]]);
        drawHouse(T, T.bg, 800, 500, .6);
      }
      sunKid = mk(T, T.world, OX[0], 170, drawOrb(false), .9);   // 오빠 (처음엔 해)
      moonKid = mk(T, T.world, OX[1], 170, drawOrb(true), .9);   // 동생 (처음엔 달)
      sunKid.P.set(true); moonKid.P.set(false);
      boy = sunKid; girl = moonKid; // 대사 연출: 해·달이 된 오누이가 말한다
      see([[OX[0] - 112, OX[1] + 108]], null, 0, { skip: [boy, girl] });
    });
    T.confetti(); AudioFX.bell();
    await Promise.all([sunKid.hop(20), moonKid.hop(20)]);
    await say('하늘 나라에 간 오빠는 해님이, 동생은 달님이 되었어요.');
    await say('동생이 말했어요. "오빠, 나는 밤이 무서워요."');
    await say('"그럼 우리 바꾸자!"');
    await say('오빠는 싱긋 웃으며 기꺼이 자리를 바꿔 주었어요.');
    AudioFX.swish(); sfx('shimmer', .6);
    await Promise.all([sunKid.move(OX[1], 170, 1000), moonKid.move(OX[0], 170, 1000)]);
    sunKid.P.set(false); moonKid.P.set(true);
    const girlSun = moonKid, boyMoon = sunKid;
    const setSky = day => {
      isDay = day;
      if (nightVeil) nightVeil.style.opacity = day ? 0 : nightVeil.__full ? 1 : .62; else skyRect.style.fill = day ? '#F2DFA8' : C.indigo;
      starG.style.opacity = day ? 0 : 1;
      girlSun.body.style.opacity = day ? 1 : .7; boyMoon.body.style.opacity = day ? .7 : 1;
    };
    setSky(true);
    await say('그래서 동생은 해님, 오빠는 달님이 되었답니다.');
    T.finale();
    await T.ask('해님이나 달님을 톡 눌러 봐요! 낮이 되고, 밤이 돼요.', () => T.tap(boyMoon.pos)); setSky(false); AudioFX.bell(); boyMoon.hop(24); await sleep(1200); // 달님을 톡 → 밤
    await T.tap(girlSun.pos); setSky(true); AudioFX.jingle(); girlSun.hop(24); await sleep(1200); // 해님을 톡 → 낮
    setSky(true);
    finaleMusic();
    await say('해님 달님은 오늘도 하늘에서 우리를 환하게 비춰 준답니다.');
    await finaleWait();
    bgmOff(2);
    return '해님 달님이 늘 우리를 비춰 줘요!';
  }

  /* ================= 세로 화면 도우미 (이 동화 안에서만) =================
     세로 화면은 무대 양옆이 잘린다(보이는 폭 = T.viewWidth(), 폰에서 약 480~630).
     2026-12-08 사용자 결정: 인물·소품은 가로 좌표 그대로 두고, 시점은 동화 코드의 see(run 안)가 사건 쪽으로 부드럽게 옮긴다.
     예전의 '누를 대상이 화면 밖이면 카메라를 옮기고 안 들어가면 물러서기(전체 축소)'(fitTo)는 없앴다 — 누르기 전에 see 가 대상을 화면 안에 둔다.
     여기 남은 것: 화면 고정 고르기 카드(접시·귀·손)를 보이는 폭 안에 한 줄로 놓기(fitRow), 누르는 자리 넓히기(fatten).
     가로 화면(보이는 폭 1000)에서는 아무것도 하지 않는다. */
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
    const targetsOf = { tap: a => a[0], mash: a => a[0], swipe: a => a[0], hold: a => a[0], choose: a => a[0].map(o => o.el), free: a => a[0].map(t => t.el) };
    Object.keys(targetsOf).forEach(k => { T[k] = async (...a) => { [].concat(targetsOf[k](a)).forEach(e => fatten(e)); return api[k](...a); }; });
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

  Tale.mount({ title: '해와 달이 된 오누이', subtitle: '햇님 달님', read: true, run: T => run(portraitGuard(Tale.api)) });
})();
