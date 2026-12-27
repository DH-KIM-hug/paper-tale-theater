/* 유니콘을 찾아서 — 창작 동화. 기획: tales/unicorn/PLAN.md (2026-10-22), 그림 작업표: tools/app/gen/jobs_unicorn.json
   조작 4번: 1장 꽃 선물 고르기(7색 중 하나, 고르기 1회 — 2026-10-22 블록 대신) · 2장 구름 톡 · 4장 가시 세기(가시마다 톡 → 직접 쏙 뽑기, 목소리만 하나·둘·셋 — 2026-10-28) · 10장 유니콘 인사 톡. 연타 없음, 줄거리 선택 없음. 교훈 대사 없음(끝 글자만).
   시선(PLAN 장면표): 1 아이→구름(앞모습 위 보기) · 2 양→아이 · 3 아이→양 · 4 사슴→아이 · 5 아이→사슴 뿔 · 6 말→간식 · 7 말→아이 · 8 아이→땅(왼쪽으로 걸음) · 9 아이 뒤돌아봄(유니콘 뒷모습) · 10 유니콘→아이(정면).
   그림이 보는 쪽(NAT): 양·사슴·말·유니콘(서기)은 왼쪽, 아이 걷기·슬픔·지침은 오른쪽, 아이 서기·안기는 앞모습, 아이 돌아봄은 뒷모습(고개를 오른쪽 어깨 너머로), 유니콘 뒷모습은 오른쪽 위로 걸어가는 뒷모습.
   그래서 아이는 왼쪽, 동물은 오른쪽에 두고 서로 마주 본다. 도망·이동하는 인물은 가는 쪽을 본다(뒤집기).
   시안(목업) 모드: 그림 파일이 없으면 같은 크기·자리에 종이 자리표시(색 도형 + 한글 이름표)를 그린다. 파일(assets/v3w/uc_*.webp)이 생기면 코드를 고치지 않아도 그림으로 바뀐다
   (ASP 는 preload 가 실제 비율로 덮어쓴다; HT 는 같은 부위 폭으로 다시 잰다 — 아래 '그림 도착 뒤 맞출 것').
   세로(2026-12-08 사용자 결정 '가로 자리 그대로 + 부드러운 시점 이동'): 옛 세로 전용 좌표 X(가로, 세로)와 월드 축소(PS 배)는 없앴다.
   인물·소품은 가로와 같은 자리·크기에 두고, 세로에서 보이는 무대 폭(폰 약 500~630, 아이패드 약 780)만큼 카메라를 사건 쪽으로 옮긴다(see, 본보기 tales/elves_shoemaker).
   2026-10-22 연출 재기획 그림 반영: 배경 uc_bg2_* · 다현이 공주 옷 uc_kid2_* · 컷 uc_cut2_* · 숨은 유니콘은 장소별 전신 자세 + 가리는 물체(z 순서, 반투명 없음)
   · 중간 소품 uc_mid_* · 앞 가림 조각 uc_fg_*. 옛 uc_hint_*·uc_prop_waterfall·uc_bg_*·uc_kid_*·uc_cut_* 는 쓰지 않는다(파일만 둠, 자리표시 함수에 이름이 남아 있음).
   z 순서: 배경 → 중간 소품 → 숨은 유니콘 → 가림 → 인물 → 앞 가림. 남은 확인: 사슴 가시 자리 THORN, 말 입·간식 자리 */
(() => {
  const AS = '../../assets/v3w/';
  const ASP = {
    uc_kid_stand: 0.6017, uc_unicorn_stand: 1.0233, uc_sheep_cry: 1.0883, uc_deer_hurt: 1.1233,
    uc_horse_hungry: 1.3617, uc_prop_block_red: 1.0233, uc_prop_cloud: 2.2785, uc_prop_thorn: 0.4233,
    uc_prop_thorn_bush: 1.355, uc_prop_waterfall: 0.5067, uc_prop_rainbow: 1.7274, uc_prop_basket: 1.0367,
    uc_prop_horn_bands: 5.0, uc_kid_walk: 0.6067, uc_kid_sad: 0.5817, uc_kid_tired: 0.585,
    uc_kid_turn: 0.5717, uc_kid_hug: 0.66, uc_unicorn_back: 0.75, uc_hint_tail: 0.79,
    uc_hint_silhouette: 1.0083, uc_hint_tree_gap: 0.1883, uc_hint_spray_eye: 1.1167, uc_hint_horn_tip: 0.365,
    uc_sheep_jump: 1.2683, uc_sheep_happy: 1.09, uc_deer_relief: 0.7933, uc_horse_happy: 1.2433,
    uc_prop_block_yellow: 1.0233, uc_prop_block_blue: 1.015,
    /* 2026-10-22 연출 재기획 그림(PLAN §9): 다현이 공주 옷 · 숨는 자세 · 중간 소품 · 앞 가림 조각 */
    uc_kid2_stand: 0.565, uc_kid2_walk: 0.5983, uc_kid2_sad: 0.5517, uc_kid2_tired: 0.5517, uc_kid2_turn: 0.5417, uc_kid2_turn3: 0.5633, uc_kid2_turn4: 0.53, uc_kid2_hug: 0.6633, uc_kid2_wave: 0.6567,
    uc_unicorn_hide_cloud: 1.18, uc_unicorn_peek_cloud_horn: 0.9083, uc_unicorn_peek_tree: 0.9633, uc_unicorn_peek_spray: 1.015, uc_unicorn_hide_bush: 1.7274,
    uc_mid_sheep_home: 1.3433, uc_mid_bush_corner: 1.3867, uc_mid_moon_halo: 1.085,
    uc_fg_grass_flowers: 1.3833, uc_fg_cloud_hill: 2.4862, uc_fg_cloud_bank: 0.7333, uc_fg_cloud_wisp: 2.8846, uc_fg_tree_trunk: 0.6183, uc_fg_pine_branch: 1.5,
    uc_fg_spray: 0.835, uc_fg_spray2: 1.9313, uc_fg_bare_branch: 1.5598, uc_fg_fern_night: 1.315,
    /* 1장 꽃 선물(꿀떡이 꽃 그림 재사용, 2026-10-22) */
    cf4_prop_flower_tulip_red: 0.4614, cf4_prop_flower_poppy_orange: 0.6114, cf4_prop_flower_tulip_yellow: 0.5243, cf4_prop_flower_cosmos_pink: 0.6257,
    cf4_prop_flower_wild_purple: 0.8686, cf4_prop_flower_bell_blue: 0.6114, cf4_prop_flower_daisy_white: 0.5643,
  };
  /* 높이(px, scale 1). 인물·동물은 같은 부위 폭으로 맞춘다: 아이 머리 폭 기준 / 양·사슴·말·유니콘 몸통 폭 기준.
     기획 비율: 유니콘 = 말 = 조랑말(아이 어깨 높이 이상, 서면 뿔까지 아이의 1.2배), 양은 유니콘 키의 절반(등이 아이 허리), 사슴은 유니콘과 비슷한 크기.
     그림이 오면 자세마다 같은 부위 폭을 재서 다시 맞춘다 (지금은 자리표시용 값) */
  const HT = {
    uc_kid_stand: 230, uc_kid_walk: 239, uc_kid_sad: 234, uc_kid_tired: 237, uc_kid_turn: 241, uc_kid_hug: 230,   /* 모자 챙 폭을 서기와 같게 잰 값(2026-10-22) */
    uc_unicorn_stand: 270, uc_unicorn_back: 272, uc_horse_hungry: 212, uc_horse_happy: 233,                       /* 말은 유니콘과 몸길이 같게(폭 286 : 277) */
    uc_sheep_cry: 148, uc_sheep_jump: 125, uc_sheep_happy: 148,                                                    /* 같은 털뭉치 폭, 서면 등이 아이 허리 */
    uc_deer_hurt: 221, uc_deer_relief: 250,
    uc_prop_block_red: 56, uc_prop_block_yellow: 56, uc_prop_block_blue: 56, uc_prop_cloud: 120, uc_prop_thorn: 54, uc_prop_thorn_bush: 100,
    uc_prop_waterfall: 300, uc_prop_rainbow: 200, uc_prop_basket: 66, uc_prop_horn_bands: 40,
    uc_hint_tail: 90, uc_hint_silhouette: 150, uc_hint_tree_gap: 260, uc_hint_spray_eye: 70, uc_hint_horn_tip: 110,
    /* 다현이(공주 옷, 2026-10-22): 머리카락 덩어리 폭(위 절반의 갈색 조각 폭)을 서기와 같게 잰 값. 돌아봄은 옆얼굴이라 머리카락 높이로 */
    uc_kid2_stand: 230, uc_kid2_walk: 237, uc_kid2_sad: 236, uc_kid2_tired: 240, uc_kid2_turn: 244, uc_kid2_turn3: 228, uc_kid2_turn4: 251, uc_kid2_hug: 230, uc_kid2_wave: 238,
    /* 숨는 자세(§8-3): 눈·얼굴 크기와 다리 길이를 서기(270)와 나란히 놓고 맞춘 값. 덤불 자세는 낮고 길게 엎드려 그림 높이가 작다 */
    uc_unicorn_peek_tree: 270, uc_unicorn_peek_spray: 268, uc_unicorn_peek_cloud_horn: 282, uc_unicorn_hide_cloud: 245, uc_unicorn_hide_bush: 160,
    uc_mid_sheep_home: 280, uc_mid_bush_corner: 260, uc_mid_moon_halo: 330,
    uc_fg_grass_flowers: 240, uc_fg_cloud_hill: 125, uc_fg_cloud_bank: 300, uc_fg_cloud_wisp: 92, uc_fg_tree_trunk: 560, uc_fg_pine_branch: 240,
    uc_fg_spray: 330, uc_fg_spray2: 150, uc_fg_bare_branch: 260, uc_fg_fern_night: 180,
    /* 꽃: 아이 무릎 높이(아이 230 의 0.43). 일곱 송이 모두 같은 높이 */
    cf4_prop_flower_tulip_red: 100, cf4_prop_flower_poppy_orange: 100, cf4_prop_flower_tulip_yellow: 100, cf4_prop_flower_cosmos_pink: 100,
    cf4_prop_flower_wild_purple: 100, cf4_prop_flower_bell_blue: 100, cf4_prop_flower_daisy_white: 100,
  };
  /* 꽃 선물 7색(그림 → 색 이름). 매번 하나가 정답 */
  const FLOWER = { red: 'cf4_prop_flower_tulip_red', orange: 'cf4_prop_flower_poppy_orange', yellow: 'cf4_prop_flower_tulip_yellow', pink: 'cf4_prop_flower_cosmos_pink',
    purple: 'cf4_prop_flower_wild_purple', blue: 'cf4_prop_flower_bell_blue', white: 'cf4_prop_flower_daisy_white' };
  const COLOR_KO = { red: '빨간', orange: '주황', yellow: '노란', pink: '분홍', purple: '보라', blue: '파란', white: '하얀' };
  /* 그림이 보는 쪽 (PLAN §5-1 표; 실제 그림을 눈으로 본 뒤 고친다) */
  const NAT = {
    uc_kid_walk: 'right', uc_kid_sad: 'right', uc_kid_tired: 'right', uc_kid_turn: 'right', uc_kid_stand: 'front', uc_kid_hug: 'front',
    uc_unicorn_stand: 'left', uc_unicorn_back: 'right', uc_sheep_cry: 'left', uc_sheep_jump: 'left', uc_sheep_happy: 'left',
    uc_deer_hurt: 'left', uc_deer_relief: 'left', uc_horse_hungry: 'left', uc_horse_happy: 'left', uc_hint_silhouette: 'left',
    /* 2026-10-22 새 그림(눈으로 본 쪽): 다현이 걷기·돌아봄·지침(고개 숙여 오른쪽 아래를 봄, 발끝도 오른쪽 — 2026-10-22 다시 봄)은 오른쪽, 서기·슬픔·안기·손 흔들기는 앞모습. 숨는 자세 다섯은 모두 왼쪽 */
    uc_kid2_walk: 'right', uc_kid2_turn: 'right', uc_kid2_turn3: 'right', uc_kid2_turn4: 'right', uc_kid2_tired: 'right', uc_kid2_stand: 'front', uc_kid2_sad: 'front', uc_kid2_hug: 'front', uc_kid2_wave: 'front',
    uc_unicorn_hide_cloud: 'left', uc_unicorn_peek_cloud_horn: 'left', uc_unicorn_peek_tree: 'left', uc_unicorn_peek_spray: 'left', uc_unicorn_hide_bush: 'left',
  };
  const FL = 490;                       // 바닥(발끝 y)
  const BGS = ['uc_bg2_hill', 'uc_bg2_cloudland', 'uc_bg2_night_forest', 'uc_bg2_waterfall', 'uc_bg2_dusk_road', 'uc_bg2_moon_night'];   // 2026-10-22 화려한 다층 배경(옛 uc_bg_* 는 쓰지 않음)
  const CUTS = ['uc_cut2_sheep_jump', 'uc_cut2_thorns', 'uc_cut2_turn', 'uc_cut2_hug'];   // 공주 옷 컷
  /* 주인공 모습(이름 설정 2판 G3): 다현이(A) 남자아이판이면 uc_kid2b_*·uc_cut2b_*·uc_bedb_* (engine/names.js LOOK_ART).
     자세 높이(HT)는 원래 그림 값을 그대로 쓴다 — 2026-11-07 tools/app/gen/post_look.py 뒤, 같은 자세의 원래·반대 그림을 몸 실루엣(아래 55%)과 얼굴 폭으로 겹쳐 재니
     배율이 모두 0.97~1.03(CLAUDE.md §4-1)이었다. 보는 쪽(NAT)도 같다(post_look.py 의 좌우 판정에서 뒤집힌 그림 없음) */
  const art = k => { try { return typeof Names !== 'undefined' ? Names.art('unicorn', k) : k; } catch (e) { return k; } };
  const src = k => AS + art(k) + '.webp';
  const FILL = { red: '#A93B32', orange: '#E8703A', yellow: '#D9A94E', pink: '#E79AB4', purple: '#7B4F8C', blue: '#3E7CB1', white: '#F4F6FA' };
  const BGBOX = { x: -40, y: -24, w: 1080, h: 1080 * 902 / 1600 };
  const artOK = {}, bgOK = {};          // preload 결과(그림이 실제로 있는지) — 없으면 자리표시
  const CREAM = '#F6ECD8', INK = '#2E241C', FONT = "'Pretendard Variable', Pretendard, sans-serif";
  const RAIN = ['#A93B32', '#E8703A', '#D9A94E', '#3F6B4F', '#3E7CB1', '#1F2A56', '#7B4F8C'];

  /* ================= 자리표시(그림이 없을 때) ================= */
  const NAMES = {
    uc_kid_stand: '아이 서기', uc_kid_walk: '아이 걷기', uc_kid_sad: '아이 아쉬움', uc_kid_tired: '아이 지침', uc_kid_turn: '아이 돌아봄', uc_kid_hug: '아이 안기',
    uc_unicorn_stand: '유니콘', uc_unicorn_back: '유니콘 뒷모습', uc_sheep_cry: '양 울음', uc_sheep_jump: '양 뛰기', uc_sheep_happy: '양 웃음',
    uc_deer_hurt: '사슴 아픔', uc_deer_relief: '사슴 웃음', uc_horse_hungry: '말 배고픔', uc_horse_happy: '말 웃음',
    uc_prop_block_red: '빨간 조각', uc_prop_block_yellow: '노란 조각', uc_prop_block_blue: '파란 조각', uc_prop_cloud: '구름 섬', uc_prop_thorn: '가시', uc_prop_thorn_bush: '가시 덤불',
    uc_prop_waterfall: '폭포', uc_prop_rainbow: '무지개', uc_prop_basket: '간식 바구니', uc_prop_horn_bands: '무지개 띠',
    uc_hint_tail: '(힌트) 꼬리', uc_hint_silhouette: '(힌트) 구름 실루엣', uc_hint_tree_gap: '(힌트) 나무 틈', uc_hint_spray_eye: '(힌트) 물보라 눈', uc_hint_horn_tip: '(힌트) 뿔 끝',
  };
  function placeholder(T, parent, f, w, h) {
    const g = T.el('g', {}, parent);
    const R = (x, y, ww, hh, rx, fill, extra = {}) => T.el('rect', { x, y, width: ww, height: hh, rx, fill, ...extra }, g);
    const C = (cx, cy, r, fill) => T.el('circle', { cx, cy, r, fill }, g);
    const E = (cx, cy, rx, ry, fill) => T.el('ellipse', { cx, cy, rx, ry, fill }, g);
    const Pth = (d, fill, extra = {}) => T.el('path', { d, fill, ...extra }, g);
    const label = (txt, cx, cy, fill = INK, fs) => {
      const t = T.el('text', { x: 0, y: 0, 'text-anchor': 'middle', 'font-size': fs || Math.max(10, Math.min(16, h * .07)), 'font-weight': 700, fill, 'font-family': FONT, text: T.tr(txt) }, g);
      t.classList.add('phl'); t.dataset.cx = cx; t.dataset.cy = cy; t.setAttribute('transform', `translate(${cx},${cy})`);
    };
    const nm = NAMES[f] || f;
    const kid = /^uc_kid_(.+)$/.exec(f);
    if (kid) {
      const pose = kid[1], r = Math.min(h * .2, w * .22);
      R(w / 2 - r * 1.2, 2 * r - 4, r * 2.4, h * .38, 10, '#D9A94E');
      R(w / 2 - r * 1.1, 2 * r + h * .34, r * 1.0, h - (2 * r + h * .34), 4, '#6B4A32'); R(w / 2 + r * .1, 2 * r + h * .34, r * 1.0, h - (2 * r + h * .34), 4, '#6B4A32');
      if (pose === 'hug') [-1, 1].forEach(s => R(w / 2 + s * (w * .3) - 5, 2 * r - 2, 10, h * .3, 5, '#F3D9B8', { transform: `rotate(${s * 70} ${w / 2 + s * r * 1.1} ${2 * r})` }));
      C(w / 2, r + 2, r, '#F3D9B8'); Pth(`M${w / 2 - r} ${r + 2} Q${w / 2} ${-r * .5} ${w / 2 + r} ${r + 2}Z`, '#6B4A32');
      const dx = pose === 'stand' || pose === 'hug' || pose === 'turn' ? 0 : r * .25;
      [-1, 1].forEach(s => C(w / 2 + s * r * .35 + dx, r + 4, 2.6, INK));
      label(nm, w / 2, 2 * r + h * .2, INK, Math.max(10, Math.min(14, w / 4)));
      return g;
    }
    if (/^uc_(unicorn|horse|deer|sheep)_/.test(f)) {
      const who = f.split('_')[1], lying = f === 'uc_deer_hurt', back = f === 'uc_unicorn_back';
      const col = { unicorn: '#F4F6FA', horse: '#8A5A38', deer: '#6B4A32', sheep: '#F4F6FA' }[who];
      const bh = h * (lying ? .5 : who === 'sheep' ? .5 : .38), by = h - bh - (lying ? 0 : h * .22);
      E(w * .55, by + bh / 2, w * .34, bh / 2, col);
      if (!lying) [.3, .42, .62, .74].forEach(k => R(w * k, by + bh * .6, Math.max(4, w * .035), h - by - bh * .6, 2, who === 'sheep' ? '#6B4A32' : INK));
      const hx = back ? w * .6 : w * .2, hy = lying ? h * .45 : who === 'sheep' ? by : h * .22;
      C(hx, hy, Math.max(12, h * (who === 'sheep' ? .14 : .1)), who === 'sheep' ? CREAM : col);
      if (who === 'unicorn') { Pth(`M${hx - 4} ${hy - h * .1} L${hx + 4} ${hy - h * .1} L${hx} ${hy - h * .26}Z`, CREAM); RAIN.forEach((c, i) => R(hx + 8 + i * 5, hy - h * .08, 5, h * .26, 1, c)); }
      if (who === 'deer') { Pth(`M${hx + 4} ${hy - h * .08} l-6 ${-h * .1} m6 ${h * .1} l8 ${-h * .1}`, 'none', { stroke: '#6B4A32', 'stroke-width': 3 }); }
      if (who === 'horse') C(hx + 16, hy - 6, 6, '#3E7CB1');
      if (!back) C(hx - 5, hy - 2, 2.4, INK);
      label(nm, w * .55, by + bh / 2 + 4, who === 'horse' || who === 'deer' ? CREAM : INK, Math.max(10, Math.min(15, h * .06)));
      return g;
    }
    switch (f) {
      case 'uc_prop_block_red': case 'uc_prop_block_yellow': case 'uc_prop_block_blue':
        R(0, h * .12, w, h * .88, 5, f.endsWith('red') ? '#A93B32' : f.endsWith('yellow') ? '#D9A94E' : '#3E7CB1'); R(0, 0, w, h * .14, 3, 'rgba(46,36,28,.25)'); label(nm, w / 2, h * .66, CREAM, 10); break;
      case 'uc_prop_cloud': E(w / 2, h * .62, w * .48, h * .36, '#F4F6FA'); E(w * .35, h * .4, w * .2, h * .26, '#F4F6FA'); E(w * .62, h * .34, w * .24, h * .3, '#F4F6FA'); label(nm, w / 2, h * .7, INK, 13); break;
      case 'uc_prop_thorn': Pth(`M${w * .15} ${h} L${w / 2} 0 L${w * .85} ${h}Z`, '#6B4A32'); break;
      case 'uc_prop_thorn_bush': E(w / 2, h * .6, w * .46, h * .38, '#3F6B4F'); E(w * .32, h * .5, w * .26, h * .3, '#3F6B4F'); label(nm, w / 2, h * .66, CREAM, 12); break;
      case 'uc_prop_waterfall': [0, 1, 2].forEach(i => R(w * (.1 + i * .3), 0, w * .22, h * (.9 - i * .06), 4, '#F4F6FA')); label(nm, w / 2, h * .5, INK, 13); break;
      case 'uc_prop_rainbow': RAIN.forEach((c, i) => Pth(`M${w * .04 + i * 10} ${h} A${w * .46 - i * 10} ${h * .96 - i * 10} 0 0 1 ${w * .96 - i * 10} ${h}`, 'none', { stroke: c, 'stroke-width': 10 })); break;
      case 'uc_prop_basket': Pth(`M${w * .1} ${h * .5} L${w * .9} ${h * .5} L${w * .78} ${h} L${w * .22} ${h}Z`, '#D9A94E'); [.3, .5, .7].forEach(k => C(w * k, h * .42, w * .09, k === .5 ? '#A93B32' : '#E8703A')); label(nm, w / 2, h * .78, INK, 10); break;
      case 'uc_prop_horn_bands': RAIN.forEach((c, i) => R(w * (.04 + i * .135), h * .2, w * .1, h * .6, 3, c)); break;
      case 'uc_hint_tail': RAIN.forEach((c, i) => R(w * (.08 + i * .12), h * .1, w * .09, h * .8, 2, c)); break;
      case 'uc_hint_silhouette': E(w * .5, h * .55, w * .4, h * .28, CREAM); C(w * .14, h * .3, h * .12, CREAM); Pth(`M${w * .1} ${h * .2} L${w * .14} 0 L${w * .18} ${h * .2}Z`, CREAM); break;
      case 'uc_hint_tree_gap': R(w * .3, 0, w * .4, h, 2, '#F4F6FA'); RAIN.slice(0, 3).forEach((c, i) => R(w * (.34 + i * .1), 0, w * .08, h * .2, 1, c)); break;
      case 'uc_hint_spray_eye': [[.3, .6, .18], [.6, .5, .22], [.5, .8, .14]].forEach(([x, y, r]) => C(w * x, h * y, w * r, '#F4F6FA')); C(w * .55, h * .5, w * .13, '#1F2A56'); C(w * .59, h * .46, w * .035, '#F4F6FA'); break;
      case 'uc_hint_horn_tip': Pth(`M${w * .3} ${h} L${w * .5} ${h * .15} L${w * .7} ${h}Z`, CREAM); Pth(`M${w * .5} 0 L${w * .56} ${h * .1} L${w * .66} ${h * .14} L${w * .56} ${h * .2} L${w * .5} ${h * .3} L${w * .44} ${h * .2} L${w * .34} ${h * .14} L${w * .44} ${h * .1}Z`, '#D9A94E'); break;
      default:
        if (/^cf4_prop_flower_/.test(f)) { const c = Object.keys(FLOWER).find(k => FLOWER[k] === f); R(w / 2 - 3, h * .4, 6, h * .6, 3, '#3F6B4F'); C(w / 2, h * .28, Math.min(w, h) * .28, FILL[c] || '#E8703A'); break; }
        R(0, 0, w, h, Math.min(w, h) * .2, '#D9A94E'); label(nm, w / 2, h / 2, INK, 13);
    }
    return g;
  }
  function sprite(T, parent, f, x, y, w, h) {
    if (artOK[f]) return T.el('image', { href: src(f), x, y, width: w, height: h, preserveAspectRatio: 'none' }, parent);
    const g = placeholder(T, T.el('g', { transform: `translate(${x},${y})` }, parent), f, w, h);
    return g.parentNode;
  }
  const BGPH = {
    uc_bg_hill: { sky: '#F6ECD8', gnd: '#3F6B4F', name: '집 앞 언덕', shapes: () => [['circle', { cx: 150, cy: 120, r: 46, fill: '#D9A94E' }], ['rect', { x: 100, y: 330, width: 120, height: 90, fill: '#F6ECD8' }], ['ellipse', { cx: 780, cy: 130, rx: 90, ry: 34, fill: '#F4F6FA' }]] },
    uc_bg_cloudland: { sky: '#F6ECD8', gnd: '#F4F6FA', name: '구름 나라', shapes: () => [['circle', { cx: 150, cy: 100, r: 40, fill: '#D9A94E' }], ['ellipse', { cx: 520, cy: 160, rx: 80, ry: 30, fill: '#F4F6FA' }], ['ellipse', { cx: 840, cy: 230, rx: 70, ry: 26, fill: '#F4F6FA' }]] },
    uc_bg_night_forest: { sky: '#1F2A56', gnd: '#3F6B4F', name: '별빛 숲', shapes: () => [...[80, 240, 640, 820].map(x => ['rect', { x, y: 190, width: 36, height: 230, fill: '#3F6B4F' }]), ...[160, 520, 900].map(x => ['circle', { cx: x, cy: 380, r: 8, fill: '#F2B366' }])] },
    uc_bg_waterfall: { sky: '#F6ECD8', gnd: '#3F6B4F', name: '무지개 폭포', shapes: () => [['rect', { x: 640, y: 40, width: 380, height: 380, fill: '#7A8B74' }], ['ellipse', { cx: 840, cy: 470, rx: 150, ry: 36, fill: '#F4F6FA' }]] },
    uc_bg_dusk_road: { sky: '#F2B366', gnd: '#6B4A32', name: '빈 길', shapes: () => [['rect', { x: -40, y: 330, width: 1080, height: 80, fill: '#1F2A56' }], ['rect', { x: 80, y: 200, width: 24, height: 220, fill: '#2E241C' }]] },
    uc_bg_moon_night: { sky: '#1F2A56', gnd: '#6B4A32', name: '달밤', shapes: () => [['circle', { cx: 820, cy: 120, r: 60, fill: '#F6ECD8' }], ...[60, 200, 360, 560, 900].map(x => ['circle', { cx: x, cy: 380, r: 40, fill: '#3F6B4F' }])] },
  };
  function bgImage(T, key) {
    if (bgOK[key]) return T.el('image', { href: src(key), x: BGBOX.x, y: BGBOX.y, width: BGBOX.w, height: BGBOX.h, preserveAspectRatio: 'none' }, T.bg);
    const d = BGPH[key] || BGPH[key.replace('bg2_', 'bg_')], g = T.el('g', {}, T.bg);
    T.el('rect', { x: BGBOX.x, y: BGBOX.y, width: BGBOX.w, height: BGBOX.h, fill: d.sky }, g);
    T.el('rect', { x: BGBOX.x, y: 412, width: BGBOX.w, height: 200, fill: d.gnd }, g);
    d.shapes().forEach(([t, a]) => T.el(t, a, g));
    T.el('text', { x: 500, y: 52, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#6B4A32', 'font-family': FONT, opacity: .85, text: '(그림 자리) 배경: ' + d.name }, g);
    return g;
  }

  /* ================= 배우·소품 ================= */
  /* poses = { 이름: [그림, 높이] }. a.look(자세, 방향) — 그림이 보는 쪽이 다르면 뒤집는다(앞모습은 뒤집지 않는다). 기본 방향은 오른쪽 */
  function mk(T, poses) {
    const looks = {};
    const a = T.actor(T.world, -400, FL, g => {
      Object.entries(poses).forEach(([k, [f, h]]) => {
        const w = h * (ASP[f] || 1), wrap = T.el('g', { filter: 'url(#pp)' }, g);
        sprite(T, wrap, f, -w / 2, -h, w, h);
        wrap.style.display = 'none'; looks[k] = { wrap, h, w, nat: NAT[f] || 'front' };
      });
    });
    a.want = 'right';
    const place0 = a.place;      // 자리표시의 글자는 뒤집히지 않게 거꾸로 되돌린다
    a.place = (nx, ny) => { place0(nx, ny); a.pos.querySelectorAll('.phl').forEach(t => t.setAttribute('transform', `translate(${t.dataset.cx},${t.dataset.cy}) scale(${a.flip},1)`)); };
    a.turn = d => { a.want = d; const n = looks[a.cur].nat; a.face(n === 'front' || n === d ? 'left' : 'right'); };
    a.look = (k, d) => {
      Object.entries(looks).forEach(([n, l]) => { l.wrap.style.display = n === k ? '' : 'none'; });
      a.cur = k; a.h = looks[k].h; a.w = looks[k].w; a.turn(d || a.want);
    };
    a.look(Object.keys(poses)[0]);
    return a;
  }
  const prop = (T, f, h) => mk(T, { a: [f, h || HT[f]] });
  function put(T, a, x, y, { look, to, s = 1 } = {}) {
    T.world.appendChild(a.pos); a.pos.getAnimations().forEach(n => n.cancel()); a.pos.style.display = ''; a.pos.style.opacity = '';
    a.setScale(s); if (look) a.look(look, to || 'right'); else a.turn(to || 'right');
    a.place(x, y); a.body.style.transform = ''; a.body.style.filter = ''; a.body.style.opacity = '';
    return a;
  }
  const hide = a => { a.pos.style.display = 'none'; };
  const fadeIn = (a, ms = 600) => a.pos.animate([{ opacity: 0 }, { opacity: 1 }], ms);
  const fadeOut = async (T, a, ms = 450) => { await T.anim(a.pos, [{ opacity: 1 }, { opacity: 0 }], ms); hide(a); a.pos.style.opacity = ''; };
  const glow = (a, ms = 900) => { a.body.style.filter = 'url(#hintGlow)'; setTimeout(() => { a.body.style.filter = ''; }, ms); };
  const wiggleEl = (T, n) => T.anim(n, [{ translate: '0 0' }, { translate: '-8px 0' }, { translate: '8px 0' }, { translate: '0 0' }], 360);
  const bob = n => n.animate([{ translate: '0 0' }, { translate: '0 -5px' }, { translate: '0 0' }], { duration: 900, iterations: 3 });
  const sfx = (name, vol, fb) => AudioFX.sfx(name, vol) || (fb && fb());
  const sparkleSfx = T => AudioFX.sfx('sparkle') || T.tone([700, 1400], .3, { vol: .15 });
  const hopLoop = async (a, ms, h = 4) => { const end = Date.now() + ms; while (Date.now() < end - 400) await a.hop(h, 460); };
  const drive = (a, x, y, ms, ease = 'linear', h = 4) => Promise.all([a.move(x, y, ms, ease), hopLoop(a, ms, h)]);
  const stepSfx = (vol = .22, every = 700) => { const one = () => sfx('step_grass', vol); one(); const id = setInterval(one, every); return () => clearInterval(id); };
  /* 누르는 자리 넓히기: 화면 크기 w×h 투명 사각을 그림 뒤에 깐다 (세로에서는 PS 배 줄어드는 만큼 키운다) */
  function hitBox(T, a, w = 100, h = 100) {
    const lw = w / a.scale, lh = h / a.scale;
    const r = T.el('rect', { x: -lw / 2, y: -lh, width: lw, height: lh, fill: '#000', 'fill-opacity': 0 }, a.pos);
    a.pos.insertBefore(r, a.body); a.hit = a.pos; a.hitRect = r;
    return a;
  }
  const unhit = a => { if (a.hitRect) { a.hitRect.remove(); a.hitRect = null; } a.hit = null; };

  /* 무지개 폭포 배경(uc_bg2_waterfall)에서 잰 자리(월드 좌표): 물줄기 x 800~925·위 35·떨어지는 자리 y≈355, 호수 수면 위 가장자리 y≈430(물보라 밑) */
  const FALL = { x: 862, l: 803, r: 922, top: 36, base: 356, lake: 430 };
  /* 2026-10-28: 배경 층(T.bg)에 그린다 — 세로 화면에서 월드만 줄어들 때도 배경 폭포 발에 그대로 붙는다.
     옛 물줄기 띠(세로 흰 막대)는 사용자가 '이상한 흰 줄'로 봐서 뺐다. 떨어지는 자리 물보라 퐁퐁만 남긴다 */
  function fallsAnim(T) {
    const g = T.el('g', { filter: 'url(#pp)', 'pointer-events': 'none' }, T.bg);
    for (let i = 0; i < 9; i++) {                       // 물보라 조각 퐁퐁: 물보라 양쪽 덩이 위에서 동그란 종이가 튀어 올랐다 사라진다(가운데 유니콘 머리 자리는 비움)
      if (i >= 3 && i <= 5) continue;
      const x = FALL.l - 30 + i * 22, c = T.el('circle', { cx: x, cy: FALL.lake - 95, r: 6 + (i % 3) * 3, fill: i % 2 ? '#F4F6FA' : '#CFE8F6' }, g);
      c.style.transformBox = 'fill-box'; c.style.transformOrigin = 'center';
      const dx = (i - 4) * 7, dur = 1100 + (i % 3) * 200;
      c.animate([{ transform: 'translate(0px,0px) scale(.3)', opacity: 0 }, { transform: `translate(${dx * .5}px,-26px) scale(1)`, opacity: 1, offset: .45 },
        { transform: `translate(${dx}px,-6px) scale(.8)`, opacity: 0 }], { duration: dur, iterations: Infinity, delay: -(i * 173) % dur, easing: 'ease-out' });
    }
    return g;
  }

  const S = {
    L0: "언덕 위에 다현이가 서 있어요. 하늘을 올려다보고 있어요.",
    L1: "진짜 유니콘을 만나고 싶어요.",
    /* 1장 꽃 선물(색별): F_ASK_색 · F_OK_색, 주워 넣기 F_PICK. 마지막 장면 F_END_색. 오답 목소리는 extra retry_색 */
    ...Object.fromEntries(Object.entries(COLOR_KO).flatMap(([c, k]) => [
      ['F_ASK_' + c, `유니콘에게 줄 ${k} 꽃을 찾아 볼까요? 톡, 눌러 봐요.`],
      ['F_OK_' + c, `맞았어요! ${k} 꽃이에요.`],
      ['F_END_' + c, `다현이는 바구니 속 ${k} 꽃을 유니콘 갈기에 살며시 꽂아 주었어요.`]])),
    F_PICK: "다현이는 바람에 떨어진 꽃 한 송이를 살며시 주워 바구니에 쏙 넣었어요.",
    L3: "다현이는 구름 나라로 올라가 보기로 했어요.",
    L4: "구름 섬에 양 한 마리가 혼자 앉아 있어요.",
    L5: "훌쩍… 집에 어떻게 가지…",
    L6: "양이 앉은 구름을 톡, 눌러 봐요.",
    L7: "양이 폴짝 뛰어내렸어요!",
    L8: "같이 가자!",
    L9: "다현이와 양은 손을 잡고 구름 길을 걸었어요.",
    L10: "고마워! 이제 집이 보여!",
    L11: "양은 집으로 돌아갔어요. 유니콘은 아직 보이지 않아요.",
    L12: "밤이 되자, 다현이는 별빛 숲으로 들어갔어요.",
    L13: "아야, 아야…",
    L14: "사슴 다리에 가시가 박혔어요. 가시를 톡, 눌러 봐요. 살살 빼 줄게요.",
    L15: "가시 세 개를 모두 뺐어요!",
    L16: "고마워! 이제 하나도 안 아파.",
    L17: "다현이는 사슴의 작은 뿔을 가만히 보았어요.",
    L18: "유니콘은… 아니구나.",
    L19M: "숲을 지나는 사이 어느새 아침이 밝았어요.",   // 2026-11-24 흐름 수정: 밤 숲 → 낮 폭포(그림) 사이 시간 잇기
    L19: "폭포 위에 무지개가 떠 있어요. 말 한 마리가 서 있어요.",
    L20: "꼬르륵…",
    L21: "말은 다현이의 간식 바구니를 보고 있어요.",
    L22: "자, 같이 먹자.",
    L23: "말은 간식을 냠냠 맛있게 먹었어요.",
    L24: "고마워! 정말 맛있었어.",
    L25: "너도… 유니콘은 아니구나.",
    L26: "해가 지고, 길은 텅 비었어요.",
    L27: "진짜 유니콘은… 없나 봐.",
    L28: "다현이는 땅만 보며 터벅터벅 걸었어요.",
    L29: "그때, 뒤에서 작은 소리가 났어요.",
    L30: "다현이 뒤에 누가 왔을까요?",
    L31: "달빛 아래, 하얀 유니콘이 서 있었어요.",
    L32: "나는 계속 여기 있었어.",
    L33: "네가 친절한 걸 다 보고 있었어.",
    L34: "유니콘…!",
    L35: "유니콘을 톡, 눌러서 인사해요.",
    L36: "다현이는 유니콘을 꼭 안았어요.",
    H1: "다음 날 아침, 다현이는 유니콘과 함께 집 앞 언덕으로 돌아왔어요.",
    H2: "고마워, 정말 예뻐!",
  };

  async function run(T) {
    const { sleep, camSnap, tr } = T;
    T.cardSpeed(.6);
    /* 쉼: 대사 사이 GAP, 장면 끝 SCENE_END (2026-10-28 사용자: '대사 사이 대기가 너무 길다' → 3200·7500 에서 줄임. 읽어 주기 엔진 700·1500 과 같은 결) */
    const GAP = 600, SCENE_END = 1500;
    const say = async text => { await T.say(text); await sleep(GAP); };
    const vo = k => { const u = Narrator.voiceLine(k); return u && AudioFX.voice(u); };
    const voWait = async k => { const p = vo(k); if (p) await Promise.race([p, sleep(4000)]); };
    let P = T.viewWidth() < 990;                   // 세로 화면(고르기 꽃 자리만 세로용 두 줄을 쓴다)
    const refreshP = () => { P = T.viewWidth() < 990; };
    /* 장면 시작 시점(home): 장면 배치 함수가 home(꼭, 되도록) 으로 적어 두면, 책장 넘김 안(시간 0)이나 이어 가기(cont) 뒤에 그 시점으로 옮긴다 */
    let HOME = null;
    const home = (must, want = null, o = {}) => { HOME = [must, want, o]; };
    const card = (t, fn, f) => T.sceneCard(t, () => { refreshP(); HOME = null; fn(); if (HOME) see(HOME[0], HOME[1], 0, HOME[2]); }, f);
    /* 같은 배경 이어 가기(2026-10-29 사용자: '같은 배경인데 왜 책장이 넘어가지?'): CONT 동안 scene() 은 배경을 지우지 않고,
       카메라는 CONT_MS 동안 부드럽게 옮긴다(cont 가 home 시점으로). curKey = 지금 깔린 배경 */
    let CONT = false, CONT_MS = 700, curKey = null;
    /* 장면 시작: 월드·효과 층은 변환 없이(가로와 같은 자리·크기), 카메라는 무대 전체(세로는 home 이 곧 사건 쪽으로 옮긴다) */
    const setView = () => {
      T.fx.style.pointerEvents = 'none';
      [T.world, T.fx].forEach(g => g.removeAttribute('transform'));
      T.bg.style.transform = '';
      if (!CONT) camSnap(500, 280, 1);
    };
    /* ---- 세로 시점 see(꼭, 되도록, 시간) — 본보기 tales/elves_shoemaker 의 P·spanOf·union·seeAt·seeCZ·see 를 옮겨 왔다 ----
       '꼭'(인물·[왼, 오] 범위·x 숫자)이 모두 화면 안에 들어오게 하고, 남는 폭은 '되도록' 쪽으로 기울인다. 확대 1 그대로 옆으로만(전체 축소 없음).
       다른 인물이 화면 끝에 반만 걸리면 다 넣거나 다 뺀다(SEEALL: 인물만. 숨은 유니콘·구름·가림 조각 같은 큰 소품은 반 걸림을 따지지 않는다).
       가로(meet)에서는 아무것도 하지 않는다. 읽어 주기에서 화면이 꺼져 있으면 바로 옮긴다(기다리지 않음) */
    const Pnow = () => T.viewWidth() < 990;
    const VPAD = 6;
    const spanOf = (it, other = false) => {
      if (Array.isArray(it)) return it;
      if (typeof it === 'number') return [it - 14, it + 14];
      if (it && it.look && it.pos && it.pos.isConnected && it.pos.style.display !== 'none' && (!other || +getComputedStyle(it.pos).opacity > .05)) { const hw = (it.w || 80) * (it.scale || 1) / 2; return [it.x - hw, it.x + hw]; }
      return null;
    };
    const union = list => list.map(it => spanOf(it)).filter(Boolean).reduce((u, s) => (u ? [Math.min(u[0], s[0]), Math.max(u[1], s[1])] : [s[0], s[1]]), null);
    let lastSee = null, SEEALL = () => [];
    function seeAt(must, want, o, z) {
      const W = T.viewWidth() / z, hw = W / 2, M = union(must);
      if (!M) return { c: 500, bad: false };
      const lo = Math.max(hw, M[1] - hw + VPAD), hi = Math.min(1000 - hw, M[0] + hw - VPAD);
      if (lo > hi) return { c: Math.min(Math.max((M[0] + M[1]) / 2, hw), 1000 - hw), bad: true };
      const U = want ? (union([...must, ...want]) || M) : M;
      let c = Math.min(Math.max((U[0] + U[1]) / 2, lo), hi);
      const others = SEEALL().filter(a => !must.includes(a) && !(o.skip || []).includes(a)).map(a => spanOf(a, true)).filter(Boolean);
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
      if (!Pnow()) return Promise.resolve();
      const { c, z } = seeCZ(must, want, o);
      if (/camlog/.test(location.search)) (window.__ucCam = window.__ucCam || []).push({ c: Math.round(c), z, W: Math.round(T.viewWidth()), must: union(must), want: want && union(want), t: Date.now() });   // 검수용(?camlog=1)
      if (camBusy) { try { const cam = document.getElementById('cam'), m = new DOMMatrix(getComputedStyle(cam).transform); cam.getAnimations().forEach(a => a.cancel()); if (m.a > 0) camSnap((500 - m.e) / m.a, (280 - m.f) / m.a, m.a); } catch (e) { /* 무시 */ } }
      if (!dur || (T.reading() && document.hidden)) { camSnap(c, 280, z); return Promise.resolve(); }
      camBusy++;
      return T.camTo(c, 280, z, dur).finally(() => { camBusy--; });
    };
    /* 화면을 돌리면: 세로가 되면 마지막 시점으로, 가로가 되면 무대 전체로 */
    try { matchMedia('(orientation: portrait)').addEventListener('change', () => setTimeout(() => { if (Pnow()) { if (lastSee) { const v = seeCZ(...lastSee); camSnap(v.c, 280, v.z); } } else camSnap(500, 280, 1); }, 120)); } catch (e) { /* 무시 */ }
    /* 누르는 영역: 세로 화면에서 짧은 변 86px 이상(무대 1단위가 화면 몇 px 인지 잰다). 가로는 예전 값 그대로 */
    const UPX = () => { try { const sv = T.world.ownerSVGElement, r = sv.getBoundingClientRect(); if (!r.width) return 1; return /meet/.test(sv.getAttribute('preserveAspectRatio') || '') ? Math.min(r.width / 1000, r.height / 560) : Math.max(r.width / 1000, r.height / 560); } catch (e) { return 1; } };
    /* 소리 큐: 놀이에서만 만화 소리, 읽어 주기에서는 장면 시작 배경 소리(낮은 볼륨·4초 이내)만 */
    const amb = (name, v = .28, d = 4) => { try { const rd = T.reading(); AudioFX.ambient(name, { vol: rd ? Math.min(v, .18) : v, dur: rd ? Math.min(d, 4) : d }); } catch (e) { /* 소리 없이 */ } };
    /* 맨 끝 축하 음악(2026-10-31 사용자 지시): Pixabay 녹음 finale_fairy(9.5초, sounds/CREDITS.md). 내레이션 동안은 엔진이 자동으로 낮춘다(ambient 덕킹). 곡 끝까지 기다렸다가 끝 처리 */
    let finaleEnd = 0;
    const finaleMusic = () => { try { const o = { vol: T.reading() ? .3 : .5, loop: false, fadeIn: .2, dur: 9.5 }; finaleEnd = Date.now() + 9500; if (!AudioFX.ambient('finale_fairy', o)) setTimeout(() => { try { AudioFX.ambient('finale_fairy', o); } catch (e) { /* */ } }, 900); } catch (e) { /* */ } };
    const finaleWait = () => (finaleEnd ? new Promise(r => setTimeout(r, Math.max(0, Math.min(6000, finaleEnd - Date.now() - 600)))) : Promise.resolve());
    /* 잠자리 장면(2026-11-01 사용자 결정, engine/bedtime.js): 누르기 없는 큰 그림 한 장 — 창밖 언덕의 유니콘 뿔이 반짝, 하늘에 별 하나가 켜진다.
       자리(u, v)는 그림 안 비율: 가로 uc_bed_wide · 세로 uc_bed_tall 을 따로 잰 것. 반짝임·별빛은 조명이라 그라데이션(CLAUDE.md 7-1) */
    const BED = { wide: src('uc_bed_wide'), tall: src('uc_bed_tall'), tallX: .6, tallY: .42, focus: { w: [.45, .5], t: [.55, .5] }, horn: { w: [.815, .363], t: [.764, .276] }, star: { w: [.735, .33], t: [.66, .235] } };
    let bedB = null;
    const bed = {
      open() { bedB = Bedtime.open(T, BED); },
      async star() {
        const B = bedB; if (!B) return;
        const hg = B.glow(BED.horn, B.ih * .05, '#FFF6D8', 0);
        hg.animate([{ opacity: 0 }, { opacity: 1 }, { opacity: .2 }], { duration: document.hidden ? 1 : 1400, easing: 'ease-in-out', fill: 'forwards' });
        sparkleSfx(T);
        if (!document.hidden) await sleep(900);
        /* 별: 종이 반짝이 한 조각(네 갈래, 달 금빛 한 색) + 뒤의 별빛 */
        const [x, y] = B.at(BED.star), r = B.ih * .022, sg = B.glow(BED.star, r * 3.2, '#F6D27A', 0);
        const st = T.el('path', { d: `M${x} ${y - r}Q${x + r * .18} ${y - r * .18} ${x + r} ${y}Q${x + r * .18} ${y + r * .18} ${x} ${y + r}Q${x - r * .18} ${y + r * .18} ${x - r} ${y}Q${x - r * .18} ${y - r * .18} ${x} ${y - r}Z`, fill: '#F6D27A', opacity: 0 });
        B.put(st);
        B.fade(sg, .9, 1200); B.fade(st, 1, 900); cue('chime_up', .35);
      },
      dim() { if (bedB) bedB.dim(.4, 3000); },
      end() { return bedB ? bedB.end(3500) : null; },
    };
    const cue = (name, v) => { try { return AudioFX.sfx(name, T.reading() ? v * .8 : v); } catch (e) { return false; } };
    /* 양 울음 '메~' (sounds/animals/sheep 두 가지를 번갈아): 양이 나올 때·뛰어내릴 때·집이 보일 때·인사할 때. 읽어 주기는 ×0.8 */
    const baa = (v, d = 0) => setTimeout(() => { try { AudioFX.animal('sheep', T.reading() ? v * .8 : v); } catch (e) { /* */ } }, d);
    /* 여는 음악(사용자 고름: 밝은 어쿠스틱 기타 12초, 대사 밑으로 저절로 낮아짐). 첫 장면이 바뀌면 scene() 의 stopAmbient 가 끈다 */
    const intro = () => {
      const go = () => { try { return AudioFX.ambient('intro_unicorn_guitar', { vol: T.reading() ? .25 : .3, loop: false, fadeIn: .5, dur: 12 }); } catch (e) { return true; } };
      if (!go()) setTimeout(go, 900);   // 아직 못 받았으면 한 번 더
    };
    const SCENE_AMB = { uc_bg2_hill: 'birds_chirp_1', uc_bg2_night_forest: 'crickets_night_1', uc_bg2_waterfall: 'waterfall', uc_bg2_moon_night: 'crickets_night_2' };
    /* 돌려주는 값: 같은 배경을 이어 가면 true (배경·폭포 물보라·배경 소리를 그대로 둔다) */
    const scene = key => {
      if (CONT && key === curKey) { setView(); return true; }
      curKey = key;
      try { AudioFX.stopAmbient(.5); } catch (e) { /* */ } T.clear(); bgImage(T, key); setView(); if (SCENE_AMB[key]) amb(SCENE_AMB[key], key === 'uc_bg2_waterfall' ? .22 : .28);
      return false;
    };
    /* 별빛 숲 큰 나무(위끝이 잘린 둥치)·솔가지: 가로와 같은 자리·크기(세로도 월드를 줄이지 않으므로 둥치 위끝은 화면 위 밖, 가지 밑동은 무대 오른쪽 밖) */
    const trunkAt = () => put(T, FG.tree_trunk, 70, FL + 40);
    const pineAt = () => put(T, FG.pine_branch, 900, 210);
    const H = n => (P ? Math.max(n, 86 / UPX()) : n);   // 세로에서 화면 86px 이상(가로는 예전 값 그대로)
    AudioFX.preloadSfx(['finale_fairy', 'paper_down', 'paper_up', 'swish', 'whoosh', 'knock', 'sparkle', 'tada', 'step_grass', 'pop', 'cushion', 'ding', 'birds_chirp_1', 'crickets_night_1', 'crickets_night_2', 'waterfall', 'question', 'ding_glock', 'boing', 'stomach_growl', 'horse_neigh_1', 'harp_gliss', 'shimmer', 'intro_unicorn_guitar', 'party_horn', 'pull_pop', 'chime_up', 'classical_brahms_lullaby_box']);
    /* 클래식 한 토막(2026-10-31 사용자 지시): sounds/sfx/classical_<곡>.mp3 18초, CREDITS.md. 내레이션 동안 엔진이 자동으로 낮춘다(ambient 덕킹). 장면이 바뀌면 이 동화의 배경 소리 정리가 같이 끈다 */
    const classical = n => { try { const o = { vol: T.reading() ? .2 : .27, loop: false, fadeIn: .6, dur: 18 }; if (!AudioFX.ambient('classical_' + n, o)) setTimeout(() => { try { AudioFX.ambient('classical_' + n, o); } catch (e) { /* 무시 */ } }, 900); } catch (e) { /* 무시 */ } };
    try { AudioFX.preloadSfx(['classical_arabesque_box']); } catch (e) { /* 무시 */ }
    const loads = [];
    BGS.forEach(k => loads.push(T.preload(src(k)).then(ok => { bgOK[k] = ok; })));
    Object.keys(ASP).forEach(k => { const pr = T.preload(src(k)); loads.push(pr.then(ok => { artOK[k] = ok; if (ok && pr.img && pr.img.naturalHeight) ASP[k] = pr.img.naturalWidth / pr.img.naturalHeight; })); });
    CUTS.forEach(k => T.preload(src(k)));
    await Promise.race([Promise.all(loads), new Promise(r => setTimeout(r, 4000))]);   // 진짜 4초(검증 화면 건너뛰기의 빠른 sleep 에 지지 않게 — 그림이 다 받아진 뒤 장면을 그린다)
    const pz = (who, ps, pre = who) => Object.fromEntries(ps.map(p => [p, ['uc_' + pre + '_' + p, HT['uc_' + pre + '_' + p]]]));
    /* 다현이(공주 옷, PLAN §13). 뒤돌아보기(turn)는 2026-10-29 새 그림 uc_kid2_turn4: 걸어가던(왼쪽 안쪽) 3/4 뒷모습, 고개만 오른쪽 어깨 너머 옆얼굴로 유니콘 쪽을 본다
       (turn3 은 몸 옆모습·얼굴 정면이라 '이상'). 머리카락 덩어리 폭(서기와 같은 120)으로 높이 251 */
    const kid = mk(T, { ...pz('kid', ['stand', 'walk', 'sad', 'tired'], 'kid2'), turn: ['uc_kid2_turn4', HT.uc_kid2_turn4], ...pz('kid', ['hug', 'wave'], 'kid2') });
    /* 유니콘: 서기·뒷모습 + 장소별 숨는 자세 다섯(PLAN §8-2). 가리는 물체는 z 순서로 덮는다(반투명 없음) */
    const uni = mk(T, { ...pz('unicorn', ['stand', 'back']), ...pz('unicorn', ['hide_cloud', 'peek_cloud_horn', 'peek_tree', 'peek_spray', 'hide_bush']) });
    const sheep = mk(T, pz('sheep', ['cry', 'jump', 'happy']));
    const deer = mk(T, pz('deer', ['hurt', 'relief']));
    const horse = mk(T, pz('horse', ['hungry', 'happy']));
    const flowers = Object.fromEntries(Object.entries(FLOWER).map(([c, f]) => [c, prop(T, f)]));   // 1장 꽃밭(누름: 고르기 동안만)
    const cloud = prop(T, 'uc_prop_cloud'), bush = prop(T, 'uc_prop_thorn_bush'), rainbow = prop(T, 'uc_prop_rainbow');
    const basket = prop(T, 'uc_prop_basket'), bands = prop(T, 'uc_prop_horn_bands');
    const thorns = [0, 1, 2].map(() => prop(T, 'uc_prop_thorn'));
    /* 중간 소품(P1)·앞 가림 조각(P2b·P4): 누름을 받지 않는다 */
    const deco = k => { const a = prop(T, 'uc_' + k); a.pos.style.pointerEvents = 'none'; return a; };
    const sheepHome = deco('mid_sheep_home'), cbush = deco('mid_bush_corner'), halo = deco('mid_moon_halo');
    const FG = Object.fromEntries(['grass_flowers', 'cloud_hill', 'cloud_bank', 'cloud_wisp', 'tree_trunk', 'pine_branch', 'spray2', 'bare_branch', 'fern_night'].map(k => [k, deco('fg_' + k)]));
    const ALL = [kid, uni, sheep, deer, horse, ...Object.values(flowers), cloud, bush, rainbow, basket, bands, ...thorns, sheepHome, cbush, halo, ...Object.values(FG)];
    ALL.forEach(hide);
    /* 반 걸림을 따지는 인물: 숨은 유니콘(가림 뒤 뿔·꼬리만 보임)은 빼고, 서 있는 유니콘만 넣는다 */
    SEEALL = () => [kid, sheep, deer, horse, ...(uni.cur === 'stand' || uni.cur === 'back' ? [uni] : [])];
    /* 숨은 유니콘의 보이는 조각 자리(월드 x 범위, 가로 그림에서 잰 값) */
    const PEEK = { tree: [88, 182], cloudHill: [640, 950] };
    T.faceArt({ sheep: '../../assets/v3w/uc_sheep_face.webp', deer: '../../assets/v3w/uc_deer_face.webp', horse: '../../assets/v3w/uc_horse_face.webp', uni: '../../assets/v3w/uc_uni_face.webp', kid: '../../assets/v3w/' + art('uc_kid2_face') + '.webp' }); // 말풍선 얼굴 전용 그림(2026-11-22): 첫 그림이 얼굴이 아니거나 무대에 없을 때도 같은 얼굴
    T.director(null);
    /* 같은 배경에서 다음 장면으로 이어 가기 (책장 넘김 없음). fn = 그 장면의 배치(scene() 포함).
       배치 전후를 견주어: 그대로인 것은 두고, 걷는 인물(walk)은 새 자리로 걸어가고, 사라질 것은 흐려지고, 새로 놓일 것은 나타난다.
       숨은 유니콘처럼 걷지 않는 것이 자리를 바꾸면 흐려졌다가(가림 조각이 다 나타난 뒤) 새 자리에서 나타난다.
       keep = 지금 자리를 지킬 인물(다음 대사에서 곧 걸어가는 경우) */
    const WALKERS = [kid, sheep, deer, horse];
    const cont = async (fn, { keep = [], walk = [], ms = 700 } = {}) => {
      const was = new Map(ALL.map(a => [a, { vis: a.pos.isConnected && a.pos.style.display !== 'none' && a.pos.style.opacity !== '0', x: a.x, y: a.y }]));
      ALL.forEach(hide);
      CONT = true; CONT_MS = ms; HOME = null;
      try { fn(); } finally { CONT = false; }
      const now = a => a.pos.isConnected && a.pos.style.display !== 'none';
      /* 세로 시점: 자리를 지킬 인물은 지금 자리로 되돌린 뒤, 걸어갈 인물은 도착 자리로 재서 home 시점으로 같이 옮긴다 */
      keep.forEach(a => { const w = was.get(a); if (w && w.vis && now(a)) a.place(w.x, w.y); });
      if (HOME) see(HOME[0], HOME[1], Math.max(ms, 900), HOME[2]);
      const ph1 = [], swap = [];
      for (const a of ALL) {
        const w = was.get(a), n = now(a);
        if (w.vis && n) {
          if (keep.includes(a)) { a.place(w.x, w.y); continue; }
          if (Math.abs(w.x - a.x) + Math.abs(w.y - a.y) < 2) continue;
          const nx = a.x, ny = a.y;
          if (WALKERS.includes(a) || walk.includes(a)) {
            const k = a.cur, d = a.want; a.place(w.x, w.y);
            const go = nx >= w.x ? 'right' : 'left';   // 가는 쪽을 보고 걷다가, 닿으면 장면의 자세·방향으로
            if (a === kid) a.look('walk', go); else a.turn(go);
            ph1.push((async () => { const st = stepSfx(.15, 600); await drive(a, nx, ny, ms, 'ease-in-out', 4); st(); a.look(k, d); })());
          } else { a.place(w.x, w.y); swap.push([a, nx, ny]); }
        } else if (w.vis && !n) { a.pos.style.display = ''; ph1.push(fadeOut(T, a, ms)); }
        else if (!w.vis && n && a.pos.style.opacity !== '0') ph1.push(T.anim(a.pos, [{ opacity: 0 }, { opacity: 1 }], ms));
      }
      swap.forEach(([a]) => ph1.push(T.anim(a.pos, [{ opacity: 1 }, { opacity: 0 }], ms * .6).then(() => { a.pos.style.opacity = '0'; })));
      await Promise.all(ph1);
      await Promise.all(swap.map(async ([a, x, y]) => { a.place(x, y); await T.anim(a.pos, [{ opacity: 0 }, { opacity: 1 }], ms * .8); a.pos.style.opacity = ''; }));
    };
    /* 놀이판 장면 시작: 배경이 같으면 넘김 없이 이어 가고, 다르면(또는 화면을 돌렸으면) 책장 넘김 */
    const next = (label, key, fn, focus, opt) => {
      const p0 = P; refreshP();
      if (key === curKey && P === p0 && !document.hidden) return cont(fn, typeof opt === 'function' ? opt() : opt);
      return card(label, fn, focus);
    };
    /* 사슴 다리의 가시 자리(사슴 가운데 x·바닥 y 기준 오프셋, 누운 사슴 그림 도착 뒤 다시 잰다) */
    const THORN = [[-52, -42], [-72, -35], [-92, -28]];
    const POPY = a => FL - a.h - 30;      // 말풍선 글자: 머리 위쪽 (인물 얼굴을 가리지 않는다)
    const stepTo = async (a, x, ms, h = 4) => { const st = stepSfx(.2, 600); await drive(a, x, FL, ms, 'linear', h); st(); };

    /* ================= 읽어 주기 (docs/READ_MODE.md): read_script_el.json 의 동사 → 아래 놀이판 연출을 감싼 얇은 함수 =================
       set 은 놀이판의 그 장면 자리·자세·가림 조각을 그대로 놓는다(같은 배경이 두 번 나오면 나온 순서로 구분: hill1·hill2 …).
       그래서 set 직후(T.readInstant()) enter 의 at·look·fg 동사는 놓여 있는 것을 건드리지 않는다. 세로도 가로와 같은 x 를 쓰고(옛 PMAP 없앰, 2026-12-08), 시점만 옮긴다(home·follow·걷기). */
    const inst = () => T.readInstant();
    const rGift = flowers.red, RCLOUD_TOP = FL - 170, RMANE = () => [-uni.w * .14, -uni.h * .64];
    /* 11장 꽃 꽂기 (2026-11-02 싱크): 다현이가 유니콘 코앞까지 걸어가 바구니를 내려놓고, 바구니에서 꽃을 꺼내 손을 뻗어 갈기에 꽂는다
       (옛: 멀리 선 채 허공에서 꽃이 날아가고 바구니가 없었다). alive() 가 거짓이면(장면이 넘어감) 멈춘다 */
    const giveFlower = async (g, alive = () => true) => {
      kid.look('walk', 'right'); sfx('paper_up', .4);
      see([[uni.x - 315, uni.x - 115], uni], null, 900);   // 세로: 걸어갈 자리·바구니 놓을 자리·유니콘
      await kid.move(uni.x - 185, FL, 900, 'ease-in-out'); if (!alive()) return false;
      kid.look('stand');
      put(T, basket, kid.x - 95, FL, { look: 'a' }); fadeIn(basket, 300);
      put(T, g, basket.x, FL - 30, { look: 'a', s: .55 }); fadeIn(g, 300); T.world.insertBefore(g.pos, basket.pos);
      await g.move(basket.x, FL - 120, 450, 'ease-out'); if (!alive()) return false;
      T.world.appendChild(g.pos); kid.look('wave');   // 손을 유니콘 쪽(오른쪽)으로 뻗는다
      const m = RMANE();
      await g.move(uni.x + m[0], FL + m[1], 1100, 'ease-in-out');
      return alive();
    };
    const SHORT = { uc_bg2_hill: 'hill', uc_bg2_cloudland: 'cloudland', uc_bg2_night_forest: 'forest', uc_bg2_waterfall: 'waterfall', uc_bg2_dusk_road: 'dusk', uc_bg2_moon_night: 'moon' };
    let rTag = '', rTok = 0, rPicked = false; const rSeen = {};
    const px = x => x;   // 옛 세로 좌표 바꾸기(PMAP)는 없앴다: 가로 x 그대로
    /* 장면마다 같은 시점 잡기(놀이·읽어 주기 같이 씀) */
    const VIEW = {
      hill: () => home([kid, basket], [470]),
      cloudland1: () => home([cloud, sheep], [kid]),
      cloudland2: () => home([kid, sheep]),
      forest: kidX => home([PEEK.tree, [kidX - 71, kidX + 71]], [deer]),
      forest2: () => home([kid, deer], [PEEK.tree]),
      waterfall: kidX => (kidX < 150 ? home([horse], [[kidX - 71, kidX + 71]]) : home([[kidX - 71, kidX + 71]], [horse])),   // 6장 첫머리: 말을 온전히(아이는 곧 왼쪽에서 걸어 들어온다), 그 뒤 아이·말
      dusk: () => home([kid]),
      moon1: () => home([kid, [607, 883]]),
      moon2: () => home([kid, uni], [[699, 1000]]),
      hill2: () => home([kid, uni]),
    };
    /* 읽어 주기 follow:x,ms (대본의 옛 세로 카메라 동사) → 그 순간 봐야 할 것으로 */
    /* 무지개 폭포 첫 문장(2026-12-09): 말(왼쪽 끝은 여백 없이 화면 끝까지 허용)과 무지개 앞쪽(517~800)을 꼭, 무지개 전체는 되도록.
       말 왼쪽 끝을 VPAD 만큼 안으로 잡아 두어야, 바로 왼쪽의 아이(179~321)를 화면 밖으로 다 빼는 자리까지 밀 수 있다(작은 폰 375 폭에서 아이가 29% 걸리던 것) */
    const waterfallFirst = () => { const hs = spanOf(horse); return hs ? [[[hs[0] + VPAD, Math.max(hs[1], 800)]], [rainbow]] : [[horse, [517, 800]], [rainbow]]; };
    const RFOL = {
      'cloudland2:660': () => [[[489, 780]], [sheepHome]], 'waterfall1:840': () => waterfallFirst(), 'waterfall1:420': () => [[kid, horse]],
      'waterfall2:840': () => [[[700, 960]]], 'waterfall2:420': () => [[kid], [horse]], 'dusk1:430': () => [[[364, 496]]],
      'moon1:430': () => [[[434, 566], [607, 900]]], 'moon1:545': () => [[[434, 566], [607, 900]]],
    };
    const num = s => { s = String(s).trim(); const m = /^FL([+-]\d+)?$/.exec(s); return m ? FL + (m[1] ? +m[1] : 0) : +s; };
    const aft = (a, fn) => { const p = a._mv; return p ? p.then(fn) : fn(); };
    const rwalk = (a, x, y, ms, ease = 'linear') => {   /* 걷기는 기다리지 않는다(말하는 동안 걷는다). 같은 배우의 다음 동사가 끝나기를 기다린다 */
      if (inst()) { a.place(x, y); return null; }
      const st = stepSfx(.2, 600);
      const p = (async () => { await (ease === 'linear' ? drive(a, x, y, ms, 'linear', 4) : a.move(x, y, ms, ease)); st(); })().finally(() => { if (a._mv === p) a._mv = null; });
      a._mv = p; return null;
    };
    let rDeerSeen = 0;
    const rDeer = () => { if (rDeerSeen === rTok) return; rDeerSeen = rTok; see([kid, deer], [PEEK.tree], 1100); };   // 읽어 주기 세로: 아픈 사슴과 아이(한 번만)
    const rPick = async () => {   /* 떨어진 꽃을 주워 바구니에 쏙 */
      kid.hop(8, 300); sfx('pop', .4);
      await rGift.move(basket.x, FL - 150, 600, 'ease-out');
      rGift.setScale(.7); T.world.appendChild(basket.pos);
      await rGift.move(basket.x + 4, FL - 22, 450, 'ease-in');
      T.pop(basket.x, FL - 120, tr('쏙!')); sfx('paper_down', .4);
    };
    const forestL = (kidLook, kidX) => {
      scene('uc_bg2_night_forest');
      put(T, uni, 30, FL - 10, { look: 'peek_tree', to: 'right' });
      trunkAt();
      put(T, bush, 840, FL - 6, { look: 'a' });
      put(T, deer, 690, FL, { look: kidLook === 'walk' ? 'hurt' : 'relief', to: 'left' });
      put(T, kid, kidX, FL, { look: kidLook, to: 'right' });
      pineAt(); put(T, FG.fern_night, 70, 600);
      if (kidLook === 'walk') VIEW.forest(400); else VIEW.forest2();   // 세로: 둥치 뒤에서 엿보는 유니콘 얼굴과 아이(걸어 들어갈 자리), 되도록 사슴
    };
    let sprayBox = null; const UNI_SINK = 88;   // 물보라 속 유니콘을 거품 속으로 내리는 깊이(월드 px)
    const fallsL = (kidX, withBasket) => {
      const same = scene('uc_bg2_waterfall');
      /* 폭포에 붙은 것(물보라 퐁퐁·무지개·물보라 속 유니콘·물보라 조각)은 배경 층에 둔다(세로 화면에서도 배경 폭포 발과 맞게) */
      put(T, rainbow, 690, 400, { look: 'a' });
      /* 숨은 유니콘(2026-10-29 사용자: 물보라를 고친 뒤 '너무 잘 보임'): 물보라 거품 속에 몸을 묻고 뿔 끝과 갈기 한 가닥만 거품 위로 살짝.
         대사는 유니콘을 말하지 않는다(찾는 아이만 보는 숨은 그림) — 10장 '나는 계속 여기 있었어'에서 밝혀진다.
         거품 밑으로 내려간 몸은 거품 아래끝(수면)에서 잘라 호수 위로 비치지 않게 한다: id 없는 겹 svg 창(책장 넘김 복제에서도 그대로 잘림) */
      if (!same || !sprayBox || !sprayBox.isConnected) sprayBox = T.el('svg', { x: 0, y: 0, width: 1100, height: FALL.lake + 6, overflow: 'hidden' }, T.bg);
      put(T, uni, FALL.x + 43, FALL.lake + 22 + UNI_SINK, { look: 'peek_spray', to: 'left', s: .62 });
      put(T, FG.spray2, FALL.x, FALL.lake + 24);                                              // 아래가 둥근 거품 줄(네모 아님) — 폭포 떨어지는 자리 수면 위
      T.bg.appendChild(rainbow.pos); T.bg.appendChild(sprayBox); sprayBox.appendChild(uni.pos); T.bg.appendChild(FG.spray2.pos);
      if (!same) fallsAnim(T);   // 이어 가면 물보라 퐁퐁은 이미 돈다
      put(T, horse, 470, FL, { look: 'hungry', to: 'left' });
      put(T, kid, kidX, FL, { look: 'walk', to: 'right' });
      put(T, basket, kid.x + 85, FL, { look: 'a' }); if (!withBasket) hide(basket);
      put(T, FG.grass_flowers, 30, 600);   // 아이(250)와 겹치지 않게 왼쪽 모서리
      VIEW.waterfall(kidX);   // 세로: 아이(들어오는 자리)와 되도록 말
    };
    const LAYOUT = {
      hill1() {
        scene('uc_bg2_hill');
        put(T, uni, 800, 188, { look: 'hide_cloud', to: 'left', s: .6 });
        put(T, FG.cloud_hill, 790, 195);
        put(T, kid, 300, FL, { look: 'stand' });
        put(T, basket, kid.x + 85, FL, { look: 'a' });
        put(T, rGift, 470, FL + 6, { look: 'a' });   /* 바람에 떨어진 꽃 (대본에 동사가 없어 첫 kid:hop 뒤 저절로 주워 넣는다) */
        put(T, FG.grass_flowers, 110, 600);
        VIEW.hill();
      },
      cloudland1() {
        scene('uc_bg2_cloudland');
        put(T, uni, 1060, FL + 30, { look: 'peek_cloud_horn', to: 'left' });
        put(T, FG.cloud_bank, 985, FL + 60);
        put(T, cloud, 620, FL - 50, { look: 'a' });
        put(T, sheep, cloud.x, RCLOUD_TOP + 18, { look: 'cry', to: 'left' });
        put(T, kid, 280, FL, { look: 'walk', to: 'right' });
        put(T, FG.cloud_wisp, 110, 600);
        VIEW.cloudland1();
      },
      cloudland2() {
        scene('uc_bg2_cloudland');
        put(T, uni, 935, FL + 2, { look: 'peek_cloud_horn', to: 'left' });
        put(T, sheepHome, 880, FL + 6);
        put(T, kid, 150, FL, { look: 'walk', to: 'right' });
        put(T, sheep, kid.x + 150, FL, { look: 'happy', to: 'right' });
        put(T, FG.cloud_wisp, 110, 600);
        VIEW.cloudland2();
      },
      forest1() { forestL('walk', 200); },
      forest2() { forestL('sad', 400); },
      waterfall1() { fallsL(60, false); },
      waterfall2() { fallsL(250, true); },
      dusk1() {
        scene('uc_bg2_dusk_road');
        put(T, FG.bare_branch, 150, 236);   // 가지 밑동(그림 왼쪽 위)이 무대 왼쪽 밖
        put(T, kid, 760, FL, { look: 'tired', to: 'left' });
        VIEW.dusk();
      },
      moon1() {
        scene('uc_bg2_moon_night');
        put(T, uni, 745, FL - 5, { look: 'hide_bush', to: 'right' });
        put(T, cbush, 930, FL + 20);
        put(T, kid, 640, FL, { look: 'tired', to: 'left' });
        put(T, FG.fern_night, 70, 600);
        VIEW.moon1();
      },
      moon2() {
        scene('uc_bg2_moon_night');
        put(T, halo, 878, 86 + HT.uc_mid_moon_halo / 2); T.bg.appendChild(halo.pos); halo.pos.style.opacity = 0;
        put(T, kid, 420, FL, { look: 'stand' });
        put(T, uni, 720, FL, { look: 'stand', to: 'left' }); if (!CONT) uni.pos.style.opacity = 0;
        VIEW.moon2();
      },
      hill2() {
        scene('uc_bg2_hill');
        put(T, kid, 360, FL, { look: 'walk', to: 'right' });
        put(T, uni, 640, FL, { look: 'stand', to: 'left' });
        put(T, FG.grass_flowers, 110, 600);
        VIEW.hill2();
        const tok = rTok;   /* 대본에 동사가 없어: 첫 줄을 읽는 동안 기다렸다가 바구니 속 빨간 꽃을 갈기에 꽂아 준다 */
        setTimeout(async () => {
          if (tok !== rTok || rTag !== 'hill2') return;
          if (!await giveFlower(rGift, () => tok === rTok)) return;
          const m = RMANE();
          glow(uni, 1200); sparkleSfx(T); T.pop(uni.x + m[0], FL + m[1] - 70, tr('반짝!'), '#D9A94E');
        }, 4200);
      },
    };
    const ACTS = { kid, uni, sheep, deer, horse };
    const actorVerb = name => (verb, a1, a2) => {
      const a = ACTS[name];
      if (verb === 'look') { if (inst()) return; return aft(a, () => a.look(a1, a2)); }
      if (verb === 'at') {
        if (inst()) return; const [x, y] = String(a1).split(',').map(num);
        return aft(a, () => { put(T, a, px(x), isNaN(y) ? FL : y); if (name === 'uni' && rTag === 'moon1') T.world.insertBefore(a.pos, cbush.pos); });   // 사박사박: 유니콘은 덤불 뒤에서 나온다
      }
      if (verb === 'turn') return aft(a, () => a.turn(a1));
      if (verb === 'walk') {
        const [x, y, ms] = String(a1).split(',').map(num); if (name === 'uni' && !T.readInstant()) BGK.fx('el_hoof_trot', .45);
        if (name === 'kid' && !inst()) { const RW_ = { hill1: [], cloudland1: [cloud], waterfall1: [horse], moon2: [uni] }[rTag]; if (RW_) see([[x - 75, x + 75], ...RW_], null, Math.min(+y || 900, 1600)); }   // 세로: 아이가 걸어갈 자리 쪽으로
        return name === 'uni' ? rwalk(a, px(x), y, ms, 'ease-in-out') : rwalk(a, px(x), FL, y);
      }
      if (verb === 'hop') {
        if (inst()) return;
        if (name === 'sheep' && rTag === 'cloudland2' && !rSeen.baaHome) { rSeen.baaHome = 1; baa(.55, 300); }   // 집이 보여 신난 양
        if (name === 'kid' && rTag === 'hill1' && !rPicked) { rPicked = true; see([kid, basket], [470], 1000); setTimeout(() => { if (rTag === 'hill1') rPick(); }, 2300); }   // 세로: 하늘 구름에서 아이·바구니로 돌아온다
        if (name === 'deer' && rTag === 'forest1') rDeer();
        if (name === 'horse' && a1) return aft(a, async () => { for (let i = 0; i < +a1; i++) await a.hop(8, 520); });
        return aft(a, () => a.hop(name === 'kid' ? 10 : 8, 380));
      }
      if (verb === 'hide') return aft(a, () => hide(a));
      if (verb === 'front') { if (name === 'kid') sfx('paper_up', .5); T.world.appendChild(a.pos); if (name === 'uni') T.world.appendChild(FG.fern_night.pos); return; }
      if (verb === 'glow') return aft(a, () => glow(a, 1500));
      if (verb === 'fade') { if (a.pos.style.opacity !== '0') return glow(a, 1500); a.pos.style.opacity = ''; fadeIn(a, 1400); return; }   // 이어 온 장면이면 이미 서 있다
      if (verb === 'wiggle') return aft(a, () => a.wiggle(3, 300));
      if (verb === 'jump') {   /* 구름에서 포물선으로 뛰어내림 (놀이판 그대로) */
        const land = kid.x + 150, sx = a.x, sy = a.y;
        sfx('whoosh', .4); baa(.6, 1200);   // 내려앉고 메~
        const p = (async () => { await a.move((sx + land) / 2 + 30, sy - 40, 250, 'ease-out'); await a.move(land, FL, 650, 'ease-in'); })().finally(() => { if (a._mv === p) a._mv = null; });
        a._mv = p; return;
      }
      if (verb === 'behind') { baa(.5); return aft(a, () => T.world.insertBefore(a.pos, sheepHome.pos)); }   // 인사하고 집으로(메~)
      console.warn('[read] 모르는 동사', name, verb);
    };
    const R = {
      set(key) {
        refreshP();
        const k = SHORT[key]; rSeen[k] = (rSeen[k] || 0) + 1; rTag = k + rSeen[k]; rTok++;
        const lay = () => { HOME = null; ALL.forEach(a => { hide(a); a._mv = null; }); (LAYOUT[rTag] || (() => console.warn('[read] 장면 모름', rTag)))(); };
        if (rCont) { rCont = false; return cont(lay, RCONT_OPT[rTag] ? RCONT_OPT[rTag]() : {}); }   // 같은 배경: 넘김 없이 이어 감(아래 RW.sceneCard)
        lay(); if (HOME) see(HOME[0], HOME[1], 0, HOME[2]);
        if (rTag === 'hill1') { intro(); const tok = rTok; setTimeout(() => { if (tok === rTok && !rPicked) see([PEEK.cloudHill], null, 1500); }, 5200); }   // 세로: 둘째 줄(하늘의 구름) 동안 구름 속 꼬리 쪽으로
        if (rTag === 'cloudland1') baa(.45, 1500);   // 구름 섬에 혼자 앉은 양
        if (rTag === 'forest1') { const tok = rTok; setTimeout(() => { if (tok === rTok) rDeer(); }, 8500); }   // 세로: 셋째 줄(아픈 사슴을 만났어요) 무렵 사슴 쪽으로
      },
      kid: actorVerb('kid'), uni: actorVerb('uni'), sheep: actorVerb('sheep'), deer: actorVerb('deer'), horse: actorVerb('horse'),
      finale() { finaleMusic(); },   // 맨 끝 축하 음악(2026-10-31 사용자 지시)
      cam() { /* 카메라는 set 이 정한다 (cam:wide = 장면 기본, cam:moon = moon2 레이아웃) */ },
      follow(a) { if (inst()) return; const [x, ms] = String(a).split(',').map(Number); const f = RFOL[rTag + ':' + x]; const [m, w] = f ? f() : [[[x - 150, x + 150]]]; see(m, w || null, ms || 800); },   // 세로 시점(가로는 그대로)
      cloud() {}, bush() {}, rainbow() {}, home() {}, cbush() {},
      halo(verb) { if (verb === 'fade') { halo.pos.style.opacity = ''; fadeIn(halo, 2400); } },
      basket(verb, a1) {
        if (verb === 'show') { put(T, basket, kid.x + 85, FL, { look: 'a' }); fadeIn(basket, 400); T.world.appendChild(FG.grass_flowers.pos); return; }
        if (verb === 'move') { const [x, ms] = String(a1).split(',').map(Number); sfx('paper_up', .5); return basket.move(px(x), FL, ms || 1000, 'ease-in-out'); }
        if (verb === 'hide') return fadeOut(T, basket, 600);
      },
      async thorns(verb) {
        if (verb === 'show') {
          rDeer();
          thorns.forEach((t, i) => { put(T, t, deer.x + THORN[i][0], FL + THORN[i][1], { look: 'a' }); fadeIn(t, 500); });
          return;
        }
        for (let i = 0; i < 3; i++) {   /* 쏙, 쏙, 쏙 (놀이판 가시 빼기, 숫자 목소리 없이) */
          deer.wiggle(3, 300);
          const t = thorns[i], tx = t.x, ty = t.y;
          sfx('pull_pop', .64, () => sfx('pop', .5));   // 읽기 볼륨 = 놀이 ×0.8
          await T.anim(t.pos, [{ transform: `translate(${tx}px,${ty}px)`, opacity: 1 }, { transform: `translate(${tx - 30}px,${ty - 80}px)`, opacity: 0 }], 650);
          hide(t); await sleep(250);
        }
        sfx('chime_up', .4);
      },
      fg(name, a1) { if (a1 === 'wiggle' && FG[name]) return wiggleEl(T, FG[name].pos); },
      cut(n) { return T.cutImage([{ src: src(n), hold: n.endsWith('hug') ? 3000 : 2600 }]); },
      pop(spec) {
        const parts = String(spec).split(','), first = parts[0].trim();
        if (ACTS[first]) {
          const a = ACTS[first], txt = parts.slice(1).join(',').trim();
          if (first === 'sheep') return T.pop(a.x, POPY(a) - 90, tr(txt), txt === '훌쩍…' ? '#3E7CB1' : undefined);
          if (first === 'horse') return T.pop(a.x - (txt === '냠냠' ? 10 : 20), POPY(a) - (txt === '냠냠' ? 50 : 40), tr(txt));
          if (first === 'uni') return T.pop(a.x + 40, FL - HT.uc_unicorn_stand - 100, tr(txt), '#D9A94E');
          return T.pop(a.x, POPY(a), tr(txt));
        }
        const x = rTag === 'moon1' ? 830 : +first;
        T.pop(x, num(parts[1]), tr(parts.slice(2).join(',').trim()));
      },
      vo(k) { vo(k); },
      fx(n) {
        if (n === 'boing') return AudioFX.sfx('boing', .5);
        if (n === 'sparkle') return sparkleSfx(T);
        if (n === 'tada') return sfx('tada', .4) || sparkleSfx(T);
        if (n === 'paper_up') return sfx('paper_up', .5);
        if (n === 'pop') return sfx('pop', .5);
        if (n === 'whoosh') return sfx('whoosh', .4);
        return sfx(n);
      },
      confetti() { T.confetti(); },   // 안는 순간 소리는 대본 snd:chime_up (옛 tada·파티 나팔은 2026-10-29 사용자 '별로')
      bed(v) { return bed[v] ? bed[v]() : null; },   // 잠자리 장면: bed:open|star|dim|end
    };
    /* 읽어 주기 소리 큐 (2026-10-28): 대본 동사 snd:<이름>:<볼륨>:<지연ms> · amb:<이름>:<볼륨>:<초> */
    R.snd = (n, v = .7, d = 0) => { try { +d > 0 ? setTimeout(() => cue(n, +v), +d) : cue(n, +v); } catch (e) { /* */ } };
    R.amb = (n, v = .2, d = 4) => { try { AudioFX.ambient(n, { vol: +v, dur: Math.min(+d, 5) }); } catch (e) { /* */ } };
    /* 같은 배경이 이어지는 장면(구름 나라→길 찾기, 별빛 숲→사슴의 뿔, 무지개 폭포→간식 나누기, 사박사박→진짜 유니콘)은
       책장을 넘기지 않는다(2026-10-29 사용자). 엔진 readPlay 는 장면마다 this.sceneCard 를 부르므로, 동화 쪽에서 감싼 T(RW)를 넘겨
       다음 장면 배경(대본의 card → set)이 지금 배경과 같으면 넘김 없이 차리기(set → cont)만 한다 */
    let rCont = false;
    const RCONT_OPT = { cloudland2: () => ({ keep: [kid, sheep] }), moon2: () => ({ keep: [kid, uni] }) };   // 세로도 가로처럼 둘 다 제자리(옛 세로 걷기는 축소 구도용)
    const CARDSET = {};
    if (T.reading()) await Promise.all(['read_script_el.json', 'read_script_en.json'].map(f => fetch(f, { cache: 'no-cache' }).then(r => (r.ok ? r.json() : null))
      .then(j => { if (j && Array.isArray(j.scenes)) j.scenes.forEach(s => { if (s.card) CARDSET[s.card] = s.set; }); }).catch(() => {})));
    const RW = Object.create(T);
    RW.sceneCard = (label, change, focus) => {
      if (CARDSET[label] && CARDSET[label] === curKey && (T.viewWidth() < 990) === P && !document.hidden) { rCont = true; if (change) change(); rCont = false; return Promise.resolve(); }
      return T.sceneCard(label, change, focus);
    };
    /* ---------- 배경 음악 (2026-11-21 ElevenLabs, sounds/CREDITS.md 'ElevenLabs') ----------
       본 곡(el_unicorn_bgm)은 시작 음악이 끝나면(또는 첫 장면이 바뀌면) 깔려 끝까지 되풀이한다. 놀이 0.22·읽어 주기 0.13, 내레이션 동안은 엔진이 더 낮춘다(DUCK).
       클래식 한 토막(classical_*)·다른 녹음 음악(AudioFX.music)이 나오는 동안은 비켜 주고(dip), 끝 축하 음악(finale_*)에서 끈다.
       BGK.to(이름): 변주로 바꾸기(시작 음악 전이면 기다렸다가 그 곡으로), BGK.dip(초, 배율): 큰 타격음 동안 잠깐 낮추기, BGK.off(): 끄기 */
    const BGK = (() => {
      const rd = () => { try { return !!T.reading(); } catch (e) { return false; } };
      const VOL = () => (rd() ? 0.18 : 0.22);
      const INTRO = /^intro_/, END_MUSIC = null;
      let tok = 0, cur = '', want = 'el_unicorn_bgm', held = 0, started = false, ended = false;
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
        AudioFX.preloadMusic(['el_unicorn_bgm']); AudioFX.preloadSfx(['el_hoof_trot']);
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
      return { to, dip, off, start, fx, main: 'el_unicorn_bgm' };
    })();
    if (R && typeof R === 'object') R.classical = n => { try { if (!T.readInstant()) classical(n); } catch (e) { /* 무시 */ } return null; }; // 클래식 읽기 동사 classical:<곡>
    if (T.reading()) return T.readPlay.call(RW, R).then(async r => { await finaleWait(); return r; }).finally(() => { try { AudioFX.stopAmbient(); } catch (e) { /* */ } BGK.off(2); });

    /* ===== 1. 설렘 (배움 놀이: 꽃 선물 색 고르기 — 첫 조작) — 멀리서 넓게 ===== */
    const ANS = Object.keys(FLOWER)[Math.floor(Math.random() * 7)];   // 오늘 유니콘에게 줄 꽃 색(7색 중 하나)
    scene('uc_bg2_hill');
    /* 하늘의 구름 덩이(배경 구름 띠 아래, 지평선 위 y≈200): 다현이가 올려다보는 쪽. 유니콘은 그 구름 속에 숨어 꼬리 끝만 보인다 */
    put(T, uni, 800, 188, { look: 'hide_cloud', to: 'left', s: .6 });    // 먼 하늘(원근으로만 작게): 꼬리 끝 7줄만 구름 위로
    put(T, FG.cloud_hill, 790, 195);
    put(T, kid, 300, FL, { look: 'stand' });
    put(T, basket, kid.x + 85, FL, { look: 'a' });
    /* 꽃: 정답 + 다른 색. 가로는 한 줄 5송이(누르는 자리 100×120 = 화면 137×164px).
       세로는 아이 오른쪽에 2줄×2송이(한 화면에 아이·바구니와 같이 들어가게, 누르는 자리 128 이상 = 화면 86px 이상, 2026-12-08 가로 자리 그대로 시점 이동에 맞춤) */
    const others = Object.keys(FLOWER).filter(c => c !== ANS).sort(() => Math.random() - .5);
    const picks = [ANS, ...others.slice(0, P ? 3 : 4)].sort(() => Math.random() - .5);
    const PHB = H(128), PCOL = Math.max(140, PHB + 4);
    const spots = P ? [[505, FL + 16], [505 + PCOL, FL + 16], [505, FL - 130], [505 + PCOL, FL - 130]] : [470, 575, 680, 785, 890].map(x => [x, FL + 6]);
    picks.forEach((c, i) => { put(T, flowers[c], spots[i][0], spots[i][1], { look: 'a' }); hitBox(T, flowers[c], P ? PHB : 100, P ? PHB : 120); });
    const SPOTS = P ? [505 - PHB / 2, 505 + PCOL + PHB / 2] : [420, 940];
    put(T, FG.grass_flowers, 110, 600);
    see([kid, basket], [SPOTS], 0);   // 세로: 아이·바구니, 되도록 꽃
    await T.curtain(true);
    intro();
    await say(S.L0);
    await say('파란 하늘에 하얀 구름이 두둥실 떠가고, 풀잎은 살랑살랑 흔들렸어요.');
    see([PEEK.cloudHill], null, 1500);   // 세로: 아이가 바라는 하늘 쪽(구름 속 꼬리)
    await say(S.L1);
    see([kid, SPOTS], null, 1100);       // 세로: 꽃 고르기 — 아이와 꽃이 한 화면에
    picks.forEach(c => bob(flowers[c].pos));
    cue('question', .6);
    await T.ask(S['F_ASK_' + ANS], () => T.choose(picks.map(c => ({
      el: flowers[c].hit, ok: c === ANS,
      onWrong: async () => { await wiggleEl(T, flowers[c].hit); await voWait('retry_' + ANS); },
    })), { prompt: S['F_ASK_' + ANS] }));
    picks.forEach(c => unhit(flowers[c]));
    const gift = flowers[ANS];
    glow(gift, 1200); cue('ding_glock', .8) || sparkleSfx(T); T.pop(gift.x, gift.y - 140, tr('반짝!'));
    await say(S['F_OK_' + ANS]);
    /* 떨어진 꽃을 주워 바구니에 쏙: 꽃이 아이 앞을 지나 바구니로 날아가 반쯤 잠긴다(바구니가 꽃 줄기를 가린다) */
    kid.hop(8, 300); sfx('pop', .4);
    see([kid, basket, gift], [SPOTS], 700);   // 세로: 꽃이 바구니로 날아가는 동안 아이·바구니(남은 꽃은 되도록)
    const pickSay = say(S.F_PICK);
    await gift.move(basket.x, FL - 150, 600, 'ease-out');
    gift.setScale(.7); T.world.appendChild(basket.pos);
    await gift.move(basket.x + 4, FL - 22, 450, 'ease-in');
    T.pop(basket.x, FL - 120, tr('쏙!')); sfx('paper_down', .4);
    await pickSay;
    kid.hop(10, 320);
    await say(S.L3);
    await say('다현이는 간식 바구니를 들고 사뿐사뿐 언덕을 올라갔어요.');
    await sleep(SCENE_END);

    /* ===== 2. 구름 나라 (재미 톡 1: 구름) — 아이 눈높이, 가까이 ===== */
    const CLOUD_TOP = FL - 170;               // 양 구름 윗면(바닥보다 170 위, 떠 있음). 밑면은 FL-50
    await card(tr('구름 나라'), () => {
      scene('uc_bg2_cloudland');
      put(T, uni, 1060, FL + 30, { look: 'peek_cloud_horn', to: 'left' });   // 구름 둑(오른쪽이 높다) 위로 뿔·귀만, 발굽은 둑 밑에
      put(T, FG.cloud_bank, 985, FL + 60);
      put(T, cloud, 620, FL - 50, { look: 'a' });
      put(T, sheep, cloud.x, CLOUD_TOP + 18, { look: 'cry', to: 'left' });
      put(T, kid, 280, FL, { look: 'walk', to: 'right' });
      put(T, FG.cloud_wisp, 110, 600);
      VIEW.cloudland1();   // 세로: 구름 섬의 양(아이는 화면이 넓으면 같이)
    }, kid.pos);
    await say(S.L4);
    await say('양은 길을 잃어 훌쩍훌쩍 울고 있었어요.');
    baa(.45);
    T.pop(sheep.x, POPY(sheep) - 90, tr('훌쩍…'), '#3E7CB1');
    await say(S.L5);
    hitBox(T, cloud, H(260), H(160));
    bob(cloud.pos);
    await T.ask(S.L6, () => T.tap(cloud.hit, { prompt: S.L6 }));
    unhit(cloud); AudioFX.sfx('cushion', .7);
    await T.cutImage([{ src: src('uc_cut2_sheep_jump'), hold: 2600 }]);
    sheep.look('jump', 'left'); cue('boing', .6) || sfx('whoosh', .4);
    const land = kid.x + 150, sx = sheep.x, sy = sheep.y;     // 포물선: 위로 40(0.25초) → 아래로 210(0.65초)
    const sayJump = say(S.L7);
    see([kid, [land - 85, land + 85]], [cloud], 900);   // 세로: 뛰어내려 아이 곁에 내려앉는 자리
    await sheep.move((sx + land) / 2 + 30, sy - 40, 250, 'ease-out');
    await sheep.move(land, FL, 650, 'ease-in');
    sheep.look('happy', 'left'); sheep.hop(14, 380); setTimeout(() => sheep.hop(14, 380), 420); T.pop(land, FL - 200, tr('폴짝!')); baa(.6, 300);
    kid.look('walk', 'right'); kid.hop(10, 320);
    await sayJump;
    await sleep(SCENE_END);

    /* ===== 3. 길 찾기 — 옆에서 트래킹, 양의 집에 닿아 헤어진다 ===== */
    /* 같은 구름 나라: 넘김 없이 이어 간다. 다현이·양은 선 자리에서 곧 함께 걸어간다 */
    await next(tr('길 찾기'), 'uc_bg2_cloudland', () => {
      scene('uc_bg2_cloudland');
      put(T, uni, 935, FL + 2, { look: 'peek_cloud_horn', to: 'left' });  // 양의 집 지붕 왼쪽 위로 뿔·귀만
      put(T, sheepHome, 880, FL + 6);
      put(T, kid, 150, FL, { look: 'walk', to: 'right' });
      put(T, sheep, kid.x + 150, FL, { look: 'happy', to: 'left' });
      put(T, FG.cloud_wisp, 110, 600);
      VIEW.cloudland2();
    }, kid.pos, { keep: [kid, sheep] });
    await say(S.L8);
    kid.hop(10, 300);
    sheep.turn('right');                                  // 둘 다 가는 쪽(오른쪽)을 본다 — 양이 앞서고 손을 잡는다
    const endX = 700, stop3 = stepSfx(.2, 600);
    const l9 = say(S.L9);
    see([[endX - 140 - 71, endX + 80]], [sheepHome], 2500);   // 세로: 함께 걸어가는 둘을 따라 양의 집 쪽으로
    await Promise.all([drive(kid, endX - 140, FL, 2500, 'linear', 5), drive(sheep, endX, FL, 2500, 'linear', 5)]);
    stop3(); await l9;
    await say('구름 길은 폭신폭신, 걸을 때마다 발밑이 통통 튀었어요.');
    sheep.turn('left'); sheep.hop(18, 400); cue('ding_glock', .8) || sparkleSfx(T); baa(.55, 600);
    await say(S.L10);
    sheep.look('happy', 'right'); await sheep.move(790, FL, 600, 'ease-out');
    sheep.turn('left'); sheep.hop(10, 320); baa(.5);       // 집 앞에서 아이 쪽을 보고 인사(메~)
    kid.look('wave'); kid.hop(10, 320);
    const l11 = say(S.L11);
    await sleep(900);
    sheep.turn('right'); T.world.insertBefore(sheep.pos, sheepHome.pos);   // 집 뒤로 들어간다(사라지는 대신 z 로 숨김)
    await sheep.move(880, FL, 800, 'ease-in'); hide(sheep);
    await l11;
    await sleep(SCENE_END);

    /* ===== 4. 별빛 숲 (배움 놀이 2: 세기 — 가시마다 톡 3회, 목소리만) — 낮게, 둥치 사이로 ===== */
    const forest = forestL;   // 둥치 뒤에서 얼굴 반쪽·눈 하나(읽어 주기와 같은 배치)
    await card(tr('별빛 숲'), () => forest('walk', 200), kid.pos);
    const l12 = say(S.L12);
    await stepTo(kid, 400, 1200);
    await l12;
    await say('별빛이 반짝반짝, 나뭇잎 사이로 쏟아져 내렸어요.');
    see([kid, deer], [PEEK.tree], 900);   // 세로: 아파하는 사슴과 아이(가시를 뺄 자리)
    await say(S.L13);
    deer.hop(4, 500);
    thorns.forEach((t, i) => { put(T, t, deer.x + THORN[i][0], FL + THORN[i][1], { look: 'a' }); fadeIn(t, 500); });
    /* 가시 빼기(2026-10-28 사용자 지시: 아이가 가시마다 직접 톡 → 그 가시가 쏙 뽑힌다). 하나 · 둘 · 셋 은 목소리만, 화면 숫자 글자 없음.
       가시끼리 가까워 누르는 상자가 겹치므로 지금 차례 가시만 누름을 받는다 */
    for (let i = 0; i < 3; i++) {
      const t = thorns[i];
      thorns.forEach((o, j) => { o.pos.style.pointerEvents = j === i ? '' : 'none'; });
      hitBox(T, t, H(110), H(100));
      const b = t.pos.animate([{ translate: '0 0' }, { translate: '0 -5px' }, { translate: '0 0' }], { duration: 900, iterations: Infinity });
      if (i === 0) await T.ask(S.L14, () => T.tap(t.hit, { prompt: S.L14 }));
      else await T.tap(t.hit, { prompt: S.L14 });
      b.cancel(); unhit(t);
      deer.wiggle(3, 300);
      sfx('pull_pop', .8, () => sfx('pop', .5));
      const v = voWait('n' + (i + 1)), tx = t.x, ty = t.y;
      await T.anim(t.pos, [{ transform: `translate(${tx}px,${ty}px)`, opacity: 1, offset: 0 },
        { transform: `translate(${tx + 6}px,${ty - 4}px)`, opacity: 1, offset: .25 },     // 살짝 당겨지고
        { transform: `translate(${tx - 30}px,${ty - 80}px)`, opacity: 0, offset: 1 }], 700);   // 쏙 빠진다
      hide(t); await v;
    }
    thorns.forEach(o => { o.pos.style.pointerEvents = ''; });
    sfx('chime_up', .5, () => sparkleSfx(T));
    await sleep(300);
    await T.cutImage([{ src: src('uc_cut2_thorns'), hold: 2600 }]);   // 컷: 가시를 다 뺀 모습(빠진 가시가 풀밭에 놓여 있음)
    await say(S.L15);
    deer.look('relief', 'left'); deer.hop(10, 400);
    await say(S.L16);
    await say('가시를 뺀 뒤에도, 다현이는 숲에서 사슴 곁에 있었어요.');
    await sleep(SCENE_END);

    /* ===== 5. 사슴의 뿔 · 아쉬움 — 같은 세트, 가까이 ===== */
    await next(tr('사슴의 뿔'), 'uc_bg2_night_forest', () => forest('sad', 400), kid.pos);   // 같은 숲: 넘김 없이
    await say(S.L17);
    await sleep(500);   // 뿔을 가만히 보는 쉼
    await say(S.L18);
    await say('사슴은 고개를 끄덕끄덕 인사하고, 사뿐사뿐 숲속으로 돌아갔어요.');
    await sleep(SCENE_END);

    /* ===== 6. 무지개 폭포 — 옆에서 넓게. 폭포는 배경 안(PLAN §5) ===== */
    const falls = fallsL;
    await card(tr('무지개 폭포'), () => falls(60, false), kid.pos);
    await say(S.L19M);   // 밤이 지나 아침(폭포 그림은 낮, 뒤 '해가 지고'와 이어지게)
    await say('쏴아아, 커다란 폭포 소리가 들려왔어요.');
    see([[179, 321]], [horse], 800);
    await stepTo(kid, 250, 800);
    put(T, basket, kid.x + 85, FL, { look: 'a' }); fadeIn(basket, 400); T.world.appendChild(FG.grass_flowers.pos);
    const l19 = say(S.L19);
    /* 세로: 폭포 위 무지개 → 말. 2026-12-09 재점검: 무지개만 보던 시점(517~925)은 말(325~614)이 왼쪽 끝에 반만 걸렸고, 말 쪽으로 옮기는 것도 둘째 문장보다 늦었다(3.2초).
       첫 문장은 말을 다 넣고 무지개를 되도록(폰 세로는 무지개 오른쪽 끝이 조금 잘림, 아이는 화면 밖), 둘째 문장 '말 한 마리가 서 있어요'(녹음 2.7초)에 맞춰 아이·말로 */
    see(...waterfallFirst(), 1600); setTimeout(() => see([kid, horse], null, 1600), 2300);
    await l19;
    await say('물방울이 반짝반짝 튀고, 무지개는 알록달록 빛났지요.');
    horse.hop(6, 500); cue('stomach_growl', .6); T.pop(horse.x - 20, POPY(horse) - 40, tr('꼬르륵…'));
    await say(S.L20);
    await say(S.L21);
    await sleep(SCENE_END);

    /* ===== 7. 간식 나누기 — 같은 세트 ===== */
    await next(tr('간식 나누기'), 'uc_bg2_waterfall', () => falls(250, true), kid.pos);   // 같은 폭포: 넘김 없이
    kid.hop(10, 320);
    await say(S.L22);
    sfx('paper_up', .5);
    await basket.move(horse.x - 160, FL, 1000, 'ease-in-out');
    horse.look('happy', 'left'); cue('horse_neigh_1', .5);
    const l23 = say(S.L23);
    T.pop(horse.x - 10, POPY(horse) - 50, tr('냠냠')); sfx('pop', .4);
    for (let i = 0; i < 3; i++) await horse.hop(8, 520);
    fadeOut(T, basket, 600);
    await l23;
    await say(S.L24);
    kid.look('sad', 'right');
    await say(S.L25);
    await say('말은 히힝 인사하고, 다그닥다그닥 무지개 너머로 달려갔어요.');
    see([[700, 960]], null, 1400);   // 세로: 폭포 쪽(물보라 속에 숨은 유니콘)으로 갔다가(1.4초) 잠깐 본다
    await sleep(P ? 1900 : 600);
    see([kid], [horse], 1200);
    await sleep(SCENE_END);

    /* ===== 8. 빈 길 (조용히) — 멀리서 넓게, 여백. 유니콘 없음 ===== */
    await card(tr('빈 길'), () => {
      scene('uc_bg2_dusk_road');
      put(T, FG.bare_branch, 150, 236);   // 가지 밑동이 무대 왼쪽 밖(떠 있는 가지 고침 2026-10-28)
      put(T, kid, 760, FL, { look: 'tired', to: 'left' });     // 아이는 땅을 보며 왼쪽으로 걷는다 (뒤돌아보지 않음)
      VIEW.dusk();
    }, kid.pos);
    await sleep(1500);   // 조용한 빈 길(장면 박자)
    await say(S.L26);
    await say('바람만 휘이잉, 마른 나뭇가지를 흔들고 지나갔어요.');
    await sleep(400);
    await say(S.L27);
    await sleep(400);
    const l28 = say(S.L28), stop8 = stepSfx(.15, 1000);
    see([[364, 496]], null, 3000);   // 세로: 터벅터벅 걷는 아이를 따라
    await drive(kid, 430, FL, 3000, 'linear', 2);       // 지친 걸음 110px/초(최대 3초)
    stop8(); await l28;
    await say('다리는 무겁고, 눈은 자꾸 깜빡깜빡 감겼어요.');
    await sleep(SCENE_END + 500);

    /* ===== 9. 사박사박 — 아이 눈높이, 길모퉁이 ===== */
    await card(tr('사박사박'), () => {
      scene('uc_bg2_moon_night');
      put(T, uni, 745, FL - 5, { look: 'hide_bush', to: 'right' });   // 머리는 덤불 속, 엉덩이·꼬리 7색만
      put(T, cbush, 930, FL + 20);
      put(T, kid, 640, FL, { look: 'tired', to: 'left' });
      put(T, FG.fern_night, 70, 600);
      VIEW.moon1();   // 세로: 아이와 덤불 속 유니콘 꼬리
    }, kid.pos);
    const l29 = say(S.L29), stop9 = stepSfx(.15, 1000);
    see([[434, 566], [607, 900]], null, 1000);   // 세로: 아이가 걸어갈 자리와 뒤에서 나올 유니콘 자리(덤불 왼쪽)·'사박' 글자
    await drive(kid, 500, FL, 1000, 'linear', 2);
    stop9(); await l29;
    await say('사박, 사박. 조용한 발소리가 점점 가까워졌어요.');
    await sleep(300);
    vo('steps');   // 녹음 한 조각에 '사박…' 세 번(0.2·1.6·3.0초) — 말풍선을 거기에 맞춘다(옛: 조각을 세 번 틀어 아홉 번)
    for (let i = 0; i < 3; i++) { T.pop(830, FL - 345, tr('사박, 사박')); await sleep(i < 2 ? 1400 : 1200); }
    /* 2026-10-29 구도 바꿈('뒷모습 여전히 이상'): 뒤돌아보는 그림을 쓰지 않는다. 다현이가 모르는 사이 유니콘이 덤불 뒤에서 먼저 나오고(아이들이 먼저 본다),
       "누가 왔을까요?" 뒤에 다현이가 옆모습으로 돌아서며 만남 컷. 유니콘은 덤불이 뒷다리를 가리게(z: 덤불 아래) 둘 사이를 띄워 선다 */
    uni.look('stand', 'left'); uni.place(930, FL); T.world.insertBefore(uni.pos, cbush.pos);   // 덤불 바로 뒤(뿔 끝만 보임)에서 시작
    see([kid, [607, 900]], null, 900, { skip: [uni] });   // 세로: 덤불 왼쪽으로 나올 유니콘 자리와 아이(지금 덤불 뒤의 유니콘은 반 걸림 검사에서 뺀다)
    BGK.fx('el_hoof_trot', .5); // 유니콘 걸음 따각(2026-11-21)
    await uni.move(760, FL, 1400, 'ease-in-out'); glow(uni, 1800);
    await say(S.L30);
    kid.look('walk', 'right'); kid.hop(10, 380); sfx('swish', .45);   // 휙 돌아선다(하프는 다음 장면 만남에)
    await sleep(700);
    await T.cutImage([{ src: src('uc_cut2_turn'), hold: 2600 }]);
    await sleep(SCENE_END);

    /* ===== 10. 진짜 유니콘 (인사 톡) — 가까이, 둘만 ===== */
    /* 같은 달밤: 넘김 없이 이어 간다. 가로는 둘 다 제자리, 세로는 카메라가 달 쪽으로 가며 다현이가 걸어가고 유니콘은 달빛 아래에 다시 나타난다 */
    await next(tr('진짜 유니콘'), 'uc_bg2_moon_night', () => {
      scene('uc_bg2_moon_night');
      put(T, halo, 878, 86 + HT.uc_mid_moon_halo / 2); T.bg.appendChild(halo.pos);   // 배경 층에 붙여 배경 달 둘레에
      halo.pos.style.opacity = 0;   // 달 둘레 7색 무리
      put(T, kid, 420, FL, { look: 'stand' });
      put(T, uni, 720, FL, { look: 'stand', to: 'left' }); if (!CONT) uni.pos.style.opacity = 0;   // 이어 가면 이미 걸어 나와 있다
      VIEW.moon2();   // 세로: 두 주인공(확대 1), 되도록 달 무리 쪽. 옛 세로 .6 배 축소·배경 1.6 배 확대는 없앴다(2026-12-08)
    }, uni.pos, { keep: [kid, uni] });
    cue('harp_gliss', .6) || cue('shimmer', .6);   // 만나는 순간: 잔잔한 마법 하프(옛 북 굴림은 사용자가 '이상'하다고 함)
    if (uni.pos.style.opacity === '0') { uni.pos.style.opacity = ''; fadeIn(uni, 1400); }
    glow(uni, 1500);
    halo.pos.style.opacity = ''; fadeIn(halo, 2400);
    classical('arabesque_box'); // 달빛 아래 하얀 유니콘: 드뷔시 〈아라베스크〉 1번(제목에 오르골 편곡이라고 적힌 녹음) 18초. 〈백조의 호수〉는 단조라 다시 만나 안는 기쁜 장면과 어긋나 바꿈(2026-11-01 사용자 음악 점검)
    await sleep(1500);
    await say(S.L31);
    await say(S.L32);
    await say(S.L33);
    await say('양에게도, 사슴에게도, 말에게도 말이야.');
    kid.hop(18, 420); sfx('tada', .4);
    await say(S.L34);
    await say('다현이의 눈이 반짝반짝 빛났어요. 가슴이 콩닥콩닥 뛰었지요.');
    hitBox(T, uni, H(260), H(300));
    bob(uni.pos);
    await T.ask(S.L35, () => T.tap(uni.hit, { prompt: S.L35 }));
    unhit(uni);
    glow(uni, 1400); AudioFX.sfx('shimmer', .7) || sparkleSfx(T);
    put(T, bands, uni.x - 95, FL - HT.uc_unicorn_stand - 34, { look: 'a' }); fadeIn(bands, 500);
    T.pop(uni.x + 40, FL - HT.uc_unicorn_stand - 100, tr('반짝!'), '#D9A94E');
    await sleep(1800);
    await T.anim(bands.pos, [{ opacity: 1 }, { opacity: 0 }], 600); hide(bands);
    await T.cutImage([{ src: src('uc_cut2_hug'), hold: 3000 }]);
    kid.look('hug'); T.world.appendChild(kid.pos);
    sfx('paper_up', .5);
    await kid.move(uni.x - 135, FL, 700, 'ease-out');
    T.confetti(); cue('chime_up', .5) || sparkleSfx(T);   // 안는 순간: 포근한 반짝 소리(2026-10-29 사용자: 옛 파티 나팔 '별로')
    for (let i = 0; i < 2; i++) await Promise.all([kid.hop(22, 480), uni.hop(14, 480)]);
    await say(S.L36);
    await sleep(SCENE_END);

    /* ===== 11. 집으로 — 1장과 같은 집 앞 언덕. 바구니 속 꽃을 유니콘 갈기에 꽂아 준다 ===== */
    await card(tr('집으로'), () => {
      scene('uc_bg2_hill');
      put(T, kid, 360, FL, { look: 'walk', to: 'right' });
      put(T, uni, 640, FL, { look: 'stand', to: 'left' });          // 다현이를 마주 본다
      put(T, FG.grass_flowers, 110, 600);
      VIEW.hill2();
    }, kid.pos);
    await say(S.H1);
    /* 갈기 자리(유니콘 서기 그림, 왼쪽을 봄): 그림 폭의 36%·높이의 36% — 꽃 밑동을 여기에 */
    const MANE = [-uni.w * .14, -uni.h * .64];
    const endSay = say(S['F_END_' + ANS]);
    await giveFlower(gift);   // 걸어가 바구니를 내려놓고 꽃을 꺼내 손을 뻗어 갈기에 (2026-11-02 싱크)
    finaleMusic(); glow(uni, 1200); sparkleSfx(T); T.pop(uni.x + MANE[0], FL + MANE[1] - 70, tr('반짝!'), '#D9A94E');
    await endSay;
    uni.hop(10, 420);
    await say(S.H2);
    kid.look('wave'); kid.hop(12, 360);
    await sleep(1500);
    try { await finaleWait(); AudioFX.stopAmbient(); } catch (e) { /* */ } BGK.off(1.5);

    /* ===== 12. 잠자리 (2026-11-01): 누르기 없음. 창밖 언덕에서 유니콘이 지켜보고, 뿔이 반짝·별 하나가 켜진다 ===== */
    await T.sceneCard('', () => bed.open());
    await say('그날 밤, 다현이는 포근한 이불 속에 누웠어요.');
    await say('"유니콘, 내일도 거기 있을 거지?"');
    await say('"그럼. 언제나 여기 있어."');
    const twinkle = bed.star();
    await say('창밖 언덕 위에서 유니콘 뿔이 반짝, 하늘에 별 하나가 켜졌어요.');
    await twinkle; bed.dim();
    await say('다현이는 친절한 마음을 꼭 안고 스르르 잠이 들었어요.');
    await bed.end();
    T.finale(); await sleep(1500);
    return '너도 누군가에게 친절하면, 너만의 유니콘을 만날 수 있어.';
  }

  Tale.mount({ title: '유니콘을 찾아서', subtitle: '', read: true, run: T => run(Tale.api) });
})();
