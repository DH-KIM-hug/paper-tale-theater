/* 빨간 암탉 — 세계 민담(The Little Red Hen). 기획: tales/red_hen/PLAN.md (2026-10-30). 그림 접두어 hen_ (assets/v3w/hen_*.webp, 137장)
   장면 10: 원작 7장(1 누가 심어 줄래? … 7 누가 먹어 줄래?) + 다음 날 아침 에필로그 3장(8 우리도 할게! · 9 다 같이 ○○ · 10 다 같이 냠냠).
   두 번째 요리: 샌드위치·피자·팬케이크 중 무작위(놀이·자동 재생 모두). 시험용 ?dish=sandwich|pizza|pancake. 개발용 ?from=1~10 (그 장면부터).
   조작(모두 T.ask: 안내와 누르기를 함께 연다): 1장 감정 고르기 · 2장 씨앗 자루 톡(재미) · 5장 재료 찾기 ×2 · 8장 순서 카드 ×3(넷째는 저절로) · 9장 재료 찾기 ×3 · 10장 인사 톡.
   낱말: 한국어 모드는 한국어 이름만, 영어 모드는 영어 이름만(대사표 narration.js / narration_en.js). 낱말 꼬리표(hen_prop_tag + 글자)는 자막 끄기와 상관없이 보인다.
   녹음 전: narration_el.js 가 없으면 말풍선만 읽을 만큼 띄우고 소리 없이 넘어간다(TTS 없음).
   배경 음악: 1장 바흐 첼로 피치카토 · 8장 아침의 기분 · 10장 빈 행진곡(sounds/sfx/classical_*.mp3, 배움 장면에서는 끈다). 끝 = finale_fairy.
   세로 화면(2026-12-08 사용자 결정 '가로 자리 그대로 + 부드러운 시점 이동'): 인물·소품은 가로와 같은 좌표·크기에 두고(예전 세로 전용 좌표 X(가로, 세로)와
   층 밀기 setView(lx)는 없앴다), 세로에서 보이는 무대 폭(폰 약 500~630, 아이패드 약 780) 안에서 장면 안 사건이 바뀔 때마다 카메라를 그쪽으로 옮긴다(see).
   세로 전용으로 남긴 것: 5·9장 재료 칸 자리, 8장 순서 카드 자리(암탉과 함께 한 화면에 들어오게). */
(() => {
  const AS = '../../assets/v3w/';
  const src = k => AS + k + '.webp';
  const FL = 490;                                   // 바닥(발끝 y)
  const INK = '#2E241C', FONT = "'Pretendard Variable', Pretendard, sans-serif";
  const QS = (() => { try { return new URLSearchParams(location.search); } catch (e) { return new URLSearchParams(''); } })();
  const L = typeof RH_LINES !== 'undefined' ? RH_LINES : {};
  const artOK = {};
  let curBg = '';

  /* ---------- 크기(HT): 같은 부위를 재서 맞춘 높이(CLAUDE.md §4-1, 2026-10-31 그림 도착 뒤)
     인물 그림은 높이 600 으로 오려져 있다. 기준 높이(PLAN 크기표, 암탉 서기 = 170): 암탉 170 · 병아리 60(0.35) · 고양이 앉기 119(0.7) · 개 앉기 145(0.85) · 돼지 서기 145(0.85).
     재는 부위: 암탉 = 볼 동그라미 지름(서기 40px), 병아리 = 볼 지름(서기 54.5), 고양이 = 귀 안쪽 분홍 높이(앉기 98), 개 = 볼 지름(앉기 35.5), 돼지 = 코 높이(서기 138/599).
     HT = 기준 × (기준 부위 / 자세 부위). 엿보기(peek) 그림은 얼굴이 크게 그려져 같은 방식이 크게 빗나가 사진을 견주어 고쳤다(개 91→100, 돼지 116→118), 돼지 두 발 서기는 코가 비스듬해 작게 잡혀(211) 머리 크기를 사진으로 견주어 172. */
  const HT = {
    hen_hen_stand: 170, hen_hen_hold_sack: 170, hen_hen_sad: 172, hen_hen_determined: 174, hen_hen_sow: 156, hen_hen_water: 174, hen_hen_look_up: 160, hen_hen_cut: 158,
    hen_hen_carry: 184, hen_hen_ask: 170, hen_hen_knead: 168, hen_hen_butter: 170, hen_hen_sit_wait: 146, hen_hen_bread: 186, hen_hen_speak_calm: 162, hen_hen_eat: 170,
    hen_hen_happy: 189, hen_hen_point: 164, hen_hen_place: 158, hen_hen_pour: 162, hen_hen_wave: 189,
    hen_chick_stand: 60, hen_chick_look_up: 59, hen_chick_hop: 61, hen_chick_carry: 56, hen_chick_eat: 43,
    hen_cat_sit: 119, hen_cat_lie_fence: 100, hen_cat_yawn: 120, hen_cat_peek: 75, hen_cat_sniff: 120, hen_cat_raise: 121, hen_cat_run: 115, hen_cat_stand_help: 119, hen_cat_eat: 120,
    hen_dog_sit: 145, hen_dog_lie: 84, hen_dog_peek: 100, hen_dog_sniff: 135, hen_dog_raise: 145, hen_dog_run: 154, hen_dog_stand_help: 154, hen_dog_eat: 143,
    hen_pig_stand: 145, hen_pig_mud: 174, hen_pig_peek: 118, hen_pig_sniff: 164, hen_pig_raise: 179, hen_pig_run: 193, hen_pig_stand_help: 172, hen_pig_eat: 176,
    /* 소품(암탉 = 170 기준, PLAN 크기표) */
    hen_prop_seed_sack: 85, hen_prop_sun: 96, hen_prop_sprout: 51, hen_prop_wheat_young: 119, hen_prop_wheat_gold: 221, hen_prop_wheat_cut: 62, hen_prop_wheat_bundle: 120,
    hen_prop_flour_bin: 120, hen_prop_mill_sails: 190, hen_prop_oven_closed: 230, hen_prop_oven_open: 230, hen_prop_bread: 64, hen_prop_smell: 120,
    hen_prop_bowl_flour: 70, hen_prop_bowl_dough: 70, hen_prop_tin: 40, hen_prop_plate: 34, hen_prop_cup: 34, hen_prop_tag: 50,
    hen_prop_table_kitchen: 190, hen_prop_table_long: 196, hen_prop_shelf: 112, hen_prop_bow_red: 22, hen_prop_bow_blue: 22, hen_prop_bow_green: 22,
    hen_fg_flower_bush: 150, hen_fg_grass_tuft: 90, hen_fg_wheat_ears: 170, hen_fg_pot_plant: 120, hen_fg_hanging_pans: 120,
  };
  /* 2026-10-31: 기획의 '암탉 약 170' 은 아이패드 화면에서 작아 보여 모든 인물·소품을 같은 비율로 1.2 배(G). 비율(크기표)은 그대로 */
  const G = 1.2;
  Object.keys(HT).forEach(k => { if (!/mill_sails|prop_tag/.test(k)) HT[k] = Math.round(HT[k] * G); });
  /* ASP.txt (post_tale.py, 2026-10-31). preload 가 실제 비율로 다시 덮는다 */
  const ASP = {
    hen_hen_stand: .7633, hen_hen_hold_sack: .8067, hen_hen_sad: .7217, hen_hen_determined: .8233, hen_hen_sow: .9567, hen_hen_water: .9117, hen_hen_look_up: .8467, hen_hen_cut: .9967,
    hen_hen_carry: 1.0333, hen_hen_ask: .8867, hen_hen_knead: .8083, hen_hen_butter: .8383, hen_hen_sit_wait: .8333, hen_hen_bread: .7367, hen_hen_speak_calm: .77, hen_hen_eat: .8333,
    hen_hen_happy: .8633, hen_hen_point: .9, hen_hen_place: .97, hen_hen_pour: .9467, hen_hen_wave: .85,
    hen_chick_stand: .9833, hen_chick_look_up: .9617, hen_chick_hop: .9533, hen_chick_carry: .9133, hen_chick_eat: 1.4433,
    hen_cat_sit: .745, hen_cat_lie_fence: 1.5789, hen_cat_yawn: .7583, hen_cat_peek: .8433, hen_cat_sniff: 1.0567, hen_cat_raise: .825, hen_cat_run: .8533, hen_cat_stand_help: .7367, hen_cat_eat: .755,
    hen_dog_sit: .8833, hen_dog_lie: 1.7476, hen_dog_peek: .8683, hen_dog_sniff: 1.095, hen_dog_raise: .93, hen_dog_run: .865, hen_dog_stand_help: .8033, hen_dog_eat: .8783,
    hen_pig_stand: 1.5025, hen_pig_mud: .8867, hen_pig_peek: 1.19, hen_pig_sniff: 1.4633, hen_pig_raise: 1.0033, hen_pig_run: .885, hen_pig_stand_help: .9233, hen_pig_eat: .96,
    hen_prop_seed_sack: .96, hen_prop_sun: 1.0267, hen_prop_sprout: .6683, hen_prop_wheat_young: .6467, hen_prop_wheat_gold: .48, hen_prop_wheat_cut: 2.0134, hen_prop_wheat_bundle: .825,
    hen_prop_watering_can: 1.07, hen_prop_flour_bin: .8683, hen_prop_flour_bin_empty: 1.2, hen_prop_mill_sails: .99, hen_prop_shelf: 3.8298,
    hen_prop_ing_flour: .9467, hen_prop_ing_water: .945, hen_prop_ing_butter: 1.6667, hen_prop_ing_tomato: 1.02, hen_prop_ing_cheese: 1.0867, hen_prop_ing_lettuce: .965, hen_prop_ing_egg: 1.1283,
    hen_prop_ing_milk: .49, hen_prop_ing_corn: .7867, hen_prop_ing_strawberry: .8, hen_prop_ing_banana: 1.1733, hen_prop_ing_honey: .9067,
    hen_prop_bowl_flour: 1.3383, hen_prop_bowl_dough: 1.3233, hen_prop_tin: 2.2005, hen_prop_oven_closed: .785, hen_prop_oven_open: .785, hen_prop_bread: 1.2267, hen_prop_bread_slice: 2.1378,
    hen_prop_plate: 3.5433, hen_prop_smell: .6717, hen_prop_window_frame: 1.4, hen_prop_layer_lettuce: 2.1687, hen_prop_layer_tomato: 2.795, hen_prop_layer_cheese: 2.1277, hen_prop_layer_egg: 3.0612,
    hen_prop_sandwich_piece: 1.1833, hen_prop_pizza_dough: 1.3183, hen_prop_pizza_layer_sauce: 1.3183, hen_prop_pizza_layer_cheese: 1.335, hen_prop_pizza_layer_corn: 1.3, hen_prop_pizza_whole: 1.3,
    hen_prop_pizza_slice: .9333, hen_prop_fry_pan: 3.4615, hen_prop_pancake_stack: 1.5306, hen_prop_pancake_layer_strawberry: 3.9301, hen_prop_pancake_layer_banana: 3.321, hen_prop_pancake_layer_honey: 1.6187,
    hen_prop_pancake_piece: 1.3667, hen_prop_card_seed: .9467, hen_prop_card_wheat: .7267, hen_prop_card_flour: .755, hen_prop_card_bread: .8983, hen_prop_card_pizza: .795, hen_prop_card_pancake: .84,
    hen_prop_card_slot: .7783, hen_prop_face_sad: .7417, hen_prop_face_happy: .74, hen_prop_tag: 2.2059, hen_prop_bow_red: 1.1767, hen_prop_bow_blue: 1.1533, hen_prop_bow_green: 1.27,
    hen_prop_table_long: 2.148, hen_prop_cup: 1.2867, hen_prop_table_kitchen: 1.7613,
    hen_fg_flower_bush: 1.5762, hen_fg_grass_tuft: .98, hen_fg_wheat_ears: .7933, hen_fg_pot_plant: .845, hen_fg_hanging_pans: 1.2317,
  };
  /* 보는 쪽(그림을 보고 정함, 2026-10-31). 정면은 방향을 못 바꾼다 */
  const NAT = {
    hen_hen_stand: 'left', hen_hen_hold_sack: 'left', hen_hen_sad: 'left', hen_hen_determined: 'front', hen_hen_sow: 'left', hen_hen_water: 'left', hen_hen_look_up: 'left', hen_hen_cut: 'left',
    hen_hen_carry: 'right', hen_hen_ask: 'left', hen_hen_knead: 'left', hen_hen_butter: 'left', hen_hen_sit_wait: 'right', hen_hen_bread: 'front', hen_hen_speak_calm: 'right', hen_hen_eat: 'left',
    hen_hen_happy: 'front', hen_hen_point: 'left', hen_hen_place: 'right', hen_hen_pour: 'right', hen_hen_wave: 'front',
    hen_chick_stand: 'left', hen_chick_look_up: 'left', hen_chick_hop: 'front', hen_chick_carry: 'right', hen_chick_eat: 'left',
    hen_cat_sit: 'left', hen_cat_lie_fence: 'left', hen_cat_yawn: 'front', hen_cat_peek: 'right', hen_cat_sniff: 'left', hen_cat_raise: 'left', hen_cat_run: 'right', hen_cat_stand_help: 'left', hen_cat_eat: 'left',
    hen_dog_sit: 'left', hen_dog_lie: 'left', hen_dog_peek: 'right', hen_dog_sniff: 'left', hen_dog_raise: 'left', hen_dog_run: 'right', hen_dog_stand_help: 'left', hen_dog_eat: 'left',
    hen_pig_stand: 'left', hen_pig_mud: 'left', hen_pig_peek: 'right', hen_pig_sniff: 'left', hen_pig_raise: 'left', hen_pig_run: 'right', hen_pig_stand_help: 'left', hen_pig_eat: 'left',
  };
  /* 그림 안 자리(그림 폭·높이 비율, 왼쪽 위 0,0 — 뒤집기 전 그림 기준): 병아리 리본(머리 위) · 들고 오는 재료(앞발) · 먹는 음식(입 앞) */
  const BOW = { hen_chick_stand: [.44, .07], hen_chick_look_up: [.6, .06], hen_chick_hop: [.5, .05], hen_chick_carry: [.5, .05], hen_chick_eat: [.33, .15] };
  const HOLD = { hen_dog_run: [.9, .38], hen_cat_run: [.92, .42], hen_pig_run: [.94, .38], hen_chick_carry: [.5, -.08],
    hen_hen_eat: [.12, .36], hen_cat_eat: [.18, .46], hen_dog_eat: [.13, .43], hen_pig_eat: [.22, .5], hen_chick_eat: [.1, .5] };   // 고양이·개·돼지가 먹는 조각은 입 앞에 떠 있지 않고 앞발 사이에(2026-10-31 사용자: 케이크 붕 뜸)

  /* ---------- 두 번째 요리(PLAN §두 번째 요리) ---------- */
  const DISHES = {
    sandwich: { bring: ['tomato', 'cheese', 'lettuce'], cells: ['lettuce', 'tomato', 'cheese', 'egg'], ask: ['lettuce', 'tomato', 'cheese'], card: 'hen_prop_card_bread', cut: 'hen_cut_sandwich', piece: 'hen_prop_sandwich_piece' },
    pizza: { bring: ['tomato', 'cheese', 'corn'], cells: ['tomato', 'cheese', 'corn', 'strawberry'], ask: ['tomato', 'cheese', 'corn'], card: 'hen_prop_card_pizza', cut: 'hen_cut_pizza', piece: 'hen_prop_pizza_slice' },
    pancake: { bring: ['strawberry', 'honey', 'banana'], cells: ['strawberry', 'banana', 'honey', 'tomato'], ask: ['strawberry', 'banana', 'honey'], card: 'hen_prop_card_pancake', cut: 'hen_cut_pancake', piece: 'hen_prop_pancake_piece' },
  };
  const LAYER = { sandwich: { lettuce: 'hen_prop_layer_lettuce', tomato: 'hen_prop_layer_tomato', cheese: 'hen_prop_layer_cheese', egg: 'hen_prop_layer_egg' },
    pizza: { tomato: 'hen_prop_pizza_layer_sauce', cheese: 'hen_prop_pizza_layer_cheese', corn: 'hen_prop_pizza_layer_corn' },
    pancake: { strawberry: 'hen_prop_pancake_layer_strawberry', banana: 'hen_prop_pancake_layer_banana', honey: 'hen_prop_pancake_layer_honey' } };
  const ING = id => 'hen_prop_ing_' + id;
  const WORDKO = { water: '물', flour: '밀가루', butter: '버터', bread: '빵', tomato: '토마토', cheese: '치즈', lettuce: '상추', egg: '달걀', milk: '우유', corn: '옥수수',
    strawberry: '딸기', banana: '바나나', honey: '꿀', sandwich: '샌드위치', pizza: '피자', pancake: '팬케이크' };

  /* ================= 그림 ================= */
  function sprite(T, parent, f, x, y, w, h) {
    if (artOK[f] !== false) return T.el('image', { href: src(f), x, y, width: w, height: h, preserveAspectRatio: 'none' }, parent);
    return T.el('rect', { x, y, width: w, height: h, rx: 10, fill: '#D9A94E' }, parent);   // 그림을 못 불러오면 빈 종이 자리
  }
  const fitWH = (f, bw, bh) => { const a = ASP[f] || 1; return bw / bh > a ? [bh * a, bh] : [bw, bw / a]; };
  const pic = (T, parent, f, cx, cy, bw, bh = bw) => { const [w, h] = fitWH(f, bw, bh); return sprite(T, parent, f, cx - w / 2, cy - h / 2, w, h); };
  /* 바닥(cx, 발끝 by)에 높이 h 로 세운다 */
  const stand = (T, parent, f, cx, by, h = HT[f], o = {}) => { const g = T.el('g', { filter: 'url(#pp)', 'pointer-events': 'none', ...o }, parent); const w = h * (ASP[f] || 1); sprite(T, g, f, cx - w / 2, by - h, w, h); g.dataset.f = f; return g; };
  const BGBOX = { x: -40, y: -24, w: 1080, h: 1080 * 902 / 1600 };
  /* 빛 층(CLAUDE.md §7-1 빛 예외): 광원에서 멀수록 흐려지는 둥근 빛 */
  function glow(T, parent, cx, cy, r, color = '#F2B366', a = .85) {
    const svg = T.world.ownerSVGElement, id = 'rhGlow' + color.replace('#', '') + String(a).replace('.', '');
    if (!svg.querySelector('#' + id)) {
      let defs = svg.querySelector('defs#rhDefs'); if (!defs) { defs = T.el('defs', {}, svg); defs.id = 'rhDefs'; }
      const g = T.el('radialGradient', { id }, defs);
      T.el('stop', { offset: '0', 'stop-color': color, 'stop-opacity': a }, g); T.el('stop', { offset: '.45', 'stop-color': color, 'stop-opacity': a * .45 }, g); T.el('stop', { offset: '1', 'stop-color': color, 'stop-opacity': 0 }, g);
    }
    return T.el('circle', { cx, cy, r, fill: `url(#${id})`, 'pointer-events': 'none' }, parent);
  }

  /* ================= 배우 ================= */
  function mk(T, poses, deco) {
    const looks = {};
    let holdG, decoG;
    const a = T.actor(T.world, -400, FL, g => {
      Object.entries(poses).forEach(([k, f]) => {
        const h = HT[f], w = h * (ASP[f] || 1), wrap = T.el('g', { filter: 'url(#pp)' }, g);
        sprite(T, wrap, f, -w / 2, -h, w, h);
        wrap.style.display = 'none'; looks[k] = { wrap, h, w, f, nat: NAT[f] || 'front' };
      });
      decoG = T.el('g', { filter: 'url(#pp)' }, g); holdG = T.el('g', { filter: 'url(#pp)' }, g);
    });
    a.want = 'left'; a.item = null;
    a.turn = d => { a.want = d; const n = looks[a.cur].nat; a.face(n === 'front' || n === d ? 'left' : 'right'); };
    const at = ([fx, fy]) => { const l = looks[a.cur]; return [-l.w / 2 + fx * l.w, -l.h + fy * l.h]; };
    const drawHold = () => {
      holdG.innerHTML = ''; if (!a.item) return;
      const p = HOLD[looks[a.cur].f]; if (!p) return;
      const [x, y] = at(p); pic(T, holdG, a.item.f, x, y, a.item.s, a.item.s);
    };
    const drawDeco = () => { decoG.innerHTML = ''; if (!deco) return; const p = BOW[looks[a.cur].f]; if (!p) return; const [x, y] = at(p); pic(T, decoG, deco, x, y, HT[deco] * 1.3, HT[deco]); };
    a.look = (k, d) => { Object.entries(looks).forEach(([n, l]) => { l.wrap.style.display = n === k ? '' : 'none'; }); a.cur = k; a.h = looks[k].h; a.w = looks[k].w; drawDeco(); drawHold(); a.turn(d || a.want); };
    a.hold = (f, s = 44) => { a.item = f ? { f, s } : null; drawHold(); };
    a.holdAt = () => { const p = HOLD[looks[a.cur].f] || [.5, .5]; const [x, y] = at(p); return [a.x + x * a.flip * a.scale, a.y + y * a.scale]; };
    a.look(Object.keys(poses)[0]);
    a.pos.style.pointerEvents = 'none';            // 인물 그림은 누름을 받지 않는다(인사 톡은 따로 hit 상자로)
    return a;
  }
  const hide = a => { a.pos.style.display = 'none'; };
  function put(T, a, x, y, { look, to, s = 1, parent } = {}) {
    (parent || T.world).appendChild(a.pos); a.pos.getAnimations().forEach(n => n.cancel()); a.pos.style.display = ''; a.pos.style.opacity = '';
    a.setScale(s); a.x = x; if (look) a.look(look, to || a.want); else a.turn(to || a.want);
    a.place(x, y); a.body.style.transform = ''; a.body.style.opacity = '';
    return a;
  }
  /* 누르는 상자: 종이 칸(보이는 판) + 투명 판. 대상 그룹 g 를 arm 한다 */
  function hitZone(T, parent, cx, cy, w, h) {
    const g = T.el('g', {}, parent);
    T.el('rect', { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: 12, fill: '#000', 'fill-opacity': 0 }, g);
    return g;
  }

  async function run(T) {
    const { sleep, tr } = T;
    T.cardSpeed(.6);
    const GAP = 600;
    const line = k => L[k] || k;
    const say = async k => { spkSee(line(k)); await T.say(line(k)); await sleep(GAP); };
    const RD = T.reading();
    const isP = () => T.viewWidth() < 990;
    let P = isP();                                  // 장면을 차릴 때마다 다시 잰다
    let NARROW = P && T.viewWidth() < 700;          // 좁은 세로(폰): 세로 전용으로 남긴 재료 칸·카드 자리를 쓴다(아이패드 세로는 가로 자리로도 한 화면에 들어온다)
    /* 누르는 영역: 세로 화면에서 짧은 변 86px 이상(무대 1단위가 화면 몇 px 인지 재서 키운다, §2). 가로는 그대로. 칸 간격(104)보다 크게는 키우지 않는다 */
    const UPX = () => { try { const sv = T.world.ownerSVGElement, r = sv.getBoundingClientRect(); if (!r.width) return 1; return Math.max(r.width / 1000, r.height / 560); } catch (e) { return 1; } };
    const H = (n, cap = 104) => (P ? Math.max(n, Math.min(cap, 86 / UPX())) : n);
    const setView = () => {
      P = isP(); NARROW = P && T.viewWidth() < 700;
      T.fx.style.pointerEvents = 'none';
      [T.bg, T.world, T.fx].forEach(g => g.removeAttribute('transform'));
      T.camSnap(500, 280, 1); camC = 500; camZ = 1;
    };
    /* 세로 시점 see(꼭, 되도록, 시간): '꼭'(인물·[왼, 오] 범위·x 숫자)이 모두 화면 안에 들어오게 하고, 남는 폭은 '되도록' 쪽으로 기울인다(본보기 elves_shoemaker·byeoljubu).
       확대 1 그대로 옆으로만 옮긴다(전체 축소 없음). 다른 인물이 반만 걸리면 다 넣거나 다 빼도록 조금 밀고, 무대 끝에 막히면 1.02~1.08 배까지만 당긴다.
       가로(meet)에서는 아무것도 하지 않는다. 읽어 주기에서 화면이 꺼져 있으면 바로 옮긴다(낭독을 막지 않음) */
    const VPAD = 6;
    let camC = 500, camZ = 1;                      // 카메라가 가는 곳(움직이는 중이어도 도착 자리)
    const spanOf = (it, other = false) => {
      if (Array.isArray(it)) return it;
      if (typeof it === 'number') return [it - 14, it + 14];
      if (it && it.look && it.pos && it.pos.isConnected && it.pos.style.display !== 'none' && (!other || +getComputedStyle(it.pos).opacity > .05)) { const hw = (it.w || 80) * (it.scale || 1) / 2; return [it.x - hw, it.x + hw]; }
      return null;
    };
    const union = list => list.map(it => spanOf(it)).filter(Boolean).reduce((u, s) => (u ? [Math.min(u[0], s[0]), Math.max(u[1], s[1])] : [s[0], s[1]]), null);
    let lastSee = null;
    function seeAt(must, want, o, z) {
      const W = T.viewWidth() / z, hw = W / 2, M0 = union(must);
      if (!M0) return { c: 500, bad: false };
      const M = [Math.max(VPAD, M0[0]), Math.min(1000 - VPAD, M0[1])];   // 무대 끝 밖으로 나간 그림 끝은 가로에서도 안 보이므로 무대 안까지만
      const others = ALL.filter(a => !must.includes(a) && !(o.skip || []).includes(a)).map(a => spanOf(a, true)).filter(Boolean).map(([l, r]) => [Math.max(0, l), Math.min(1000, r)]).filter(([l, r]) => r - l > 1);   // 무대 밖(0·1000 너머)은 가로에서도 안 보이므로 무대 안까지만
      const isPart = ([l, r], cc) => { const Lx = cc - hw, Rx = cc + hw; return ((l < Lx + 2 && r > Lx + 1) || (r > Rx - 2 && l < Rx - 1)) && !(l >= Lx && r <= Rx); };
      const lo = Math.max(hw, M[1] - hw + VPAD), hi = Math.min(1000 - hw, M[0] + hw - VPAD);
      if (lo > hi) { const c0 = Math.min(Math.max((M[0] + M[1]) / 2, hw), 1000 - hw); return { c: c0, bad: true, part: others.some(s => isPart(s, c0)) }; }
      const U = want ? union([...must, ...want]) : M;
      let c = Math.min(Math.max((U[0] + U[1]) / 2, lo), hi);
      for (let k = 0; k < 3; k++) {
        let moved = false;
        for (const [l, r] of others) {
          if (!isPart([l, r], c)) continue;
          const cand = [r - hw + VPAD, l + hw - VPAD, l - hw - 2, r + hw + 2].filter(v => v >= Math.max(hw, lo - VPAD) && v <= Math.min(1000 - hw, hi + VPAD));   // 걸린 인물을 다 빼거나 넣을 수 있으면 여백(VPAD)은 양보한다
          if (!cand.length) continue;
          const best = cand.sort((a, b) => Math.abs(a - c) - Math.abs(b - c))[0];
          if (Math.abs(best - c) > .5) { c = best; moved = true; }
        }
        if (!moved) break;
      }
      const pt = others.some(s => isPart(s, c));
      return { c, bad: pt, part: pt };
    }
    function seeCZ(must, want, o = {}) {
      const r1 = seeAt(must, want, o, 1);
      if (!r1.bad) return { c: r1.c, z: 1 };
      for (const z of [1.02, 1.04, 1.06, 1.08]) { const r = seeAt(must, want, o, z); if (!r.bad) return { c: r.c, z }; }
      if (r1.part) for (const z of [1.02, 1.04, 1.06, 1.08]) { const r = seeAt(must, want, o, z); if (!r.part) return { c: r.c, z }; }
      return { c: r1.c, z: 1 };
    }
    let camBusy = 0;
    const see = (must, want = null, dur = 1100, o = {}) => {
      lastSee = [must, want, o];
      if (!isP()) return Promise.resolve();
      const { c, z } = seeCZ(must, want, o);
      camC = c; camZ = z;
      if (QS.get('camlog')) (window.__rhCam = window.__rhCam || []).push({ c: Math.round(c), z, W: Math.round(T.viewWidth()), must: union(must), want: want && union(want), sc: (window.__rh || {}).scene, o: ALL.filter(x => !must.includes(x)).map(x => spanOf(x, true)).filter(Boolean).map(v => v.map(Math.round)) });   // 검수용(?camlog=1)
      /* 앞 이동이 아직 도는 중이면 지금 보이는 자리에서 멈추고 거기서 이어 간다(엔진 camTo 는 마지막으로 끝난 자리에서 출발하므로 겹치면 화면이 튄다) */
      if (camBusy) { try { const cam = document.getElementById('cam'), m = new DOMMatrix(getComputedStyle(cam).transform); cam.getAnimations().forEach(a => a.cancel()); if (m.a > 0) T.camSnap((500 - m.e) / m.a, (280 - m.f) / m.a, m.a); } catch (e) { /* 무시 */ } }
      if (!dur || (RD && (document.hidden || T.readInstant()))) { T.camSnap(c, 280, z); return Promise.resolve(); }
      camBusy++;
      return T.camTo(c, 280, z, dur).finally(() => { camBusy--; });
    };
    const camNow = () => { try { const m = new DOMMatrix(getComputedStyle(document.getElementById('cam')).transform); if (m.a > 0) return { x: (500 - m.e) / m.a, z: m.a }; } catch (e) { /* 무시 */ } return null; };
    const camView = () => { const n = camNow(); if (!n) return [0, 1000]; const hw = T.viewWidth() / 2 / n.z; return [n.x - hw, n.x + hw]; };
    /* 말하는 인물이 화면 밖이면 그쪽으로(놀이·읽어 주기 공통 안전망). 녹음 파일 이름 앞 배역(hen_…, cat_…)으로 말하는 인물을 안다 */
    let ROLE = {};
    const REV = {}; Object.entries(L).forEach(([k, v]) => { if (!(v in REV)) REV[v] = k; });
    const roleOf = t => {
      try {
        if (REV[t] && typeof RH_ROLES !== 'undefined' && RH_ROLES[REV[t]]) return RH_ROLES[REV[t]];   // 대사표 배역(narration.js RH_ROLES)
        let u = (typeof NARRATION_CLIPS !== 'undefined' && NARRATION_CLIPS[t]) || '';
        if (typeof u !== 'string') u = (u && u.c) || '';
        if (!u && typeof NARRATION_CLIPS_EN !== 'undefined' && NARRATION_CLIPS_EN[t]) u = NARRATION_CLIPS_EN[t].c || '';
        const m = /\/([a-z]+)_[0-9a-f]{6,}\.mp3/.exec(u); return m ? m[1] : null;
      } catch (e) { return null; }
    };
    const spkSee = text => {
      if (!isP()) return;
      const who = ROLE[roleOf(text)];
      const list = [].concat(who || []).filter(a => a.pos.isConnected && a.pos.style.display !== 'none' && +getComputedStyle(a.pos).opacity > .05);
      if (!list.length) return;
      const hwT = T.viewWidth() / 2 / camZ, s = union(list), Lx = camC - hwT, Rx = camC + hwT;   // 지금 옮겨 가는 중이면 도착 자리로 따진다
      const tol = s ? Math.max(2, (s[1] - s[0]) * .08) : 2;   // 말하는 인물이 8% 안쪽으로만 걸리면 그대로(꼬리 끝 정도)
      if (s && s[0] >= Lx - tol && s[1] <= Rx + tol) return;
      const prev = lastSee ? [...(lastSee[0] || []), ...(lastSee[1] || [])].filter(x => !list.includes(x)) : null;
      see(list, prev && prev.length ? prev : null, 900);
    };
    /* 화면을 돌리면: 세로가 되면 마지막 시점으로, 가로가 되면 무대 전체로 */
    try { matchMedia('(orientation: portrait)').addEventListener('change', () => setTimeout(() => { if (isP()) { if (lastSee) { const v = seeCZ(...lastSee); camC = v.c; T.camSnap(v.c, 280, v.z); } } else { camC = 500; T.camSnap(500, 280, 1); } }, 120)); } catch (e) { /* 무시 */ }
    const bgImage = key => { curBg = key; return T.el('image', { href: src(key), x: BGBOX.x, y: BGBOX.y, width: BGBOX.w, height: BGBOX.h, preserveAspectRatio: 'none' }, T.bg); };
    const fg = (f, x, by, h, flip) => { const g = stand(T, T.fx, f, x, by, h); if (flip) g.setAttribute('transform', `translate(${2 * x} 0) scale(-1 1)`); return g; };

    /* ---- 소리 ---- */
    const playS = (n, v) => { try { return n.startsWith('animals/') ? AudioFX.animal(n.slice(8), v) : AudioFX.sfx(n, v); } catch (e) { return false; } };
    const cue = (names, v = .6) => { for (const n of [].concat(names)) if (playS(n, v)) return true; return false; };
    AudioFX.preloadSfx(['paper_turn', 'ding', 'ding_glock', 'ding_glock_2', 'pop', 'pop_appear', 'whoosh', 'slide_up', 'slide_down', 'whistle_up', 'whistle_down', 'harp_gliss', 'harp_gliss_2', 'chime_up',
      'xylo_up', 'shimmer', 'sparkle', 'toot_kazoo', 'yawn', 'water_pour_1', 'dig_soil_1', 'chop', 'rattle', 'drum', 'knock', 'door', 'bell', 'fire_crackle', 'steam_hiss', 'chomp', 'chomp_2', 'step_grass',
      'marimba_1', 'marimba_2', 'marimba_3', 'marimba_4', 'tada', 'party_horn', 'doop', 'duckling_peep', 'birds_chirp_1', 'paper_up', 'paper_down', 'squelch', 'cymbal', 'swish', 'hop']);
    ['rooster', 'cat', 'dog', 'pig'].forEach(n => { try { AudioFX.animal(n, 0); } catch (e) { /* */ } });
    const peep = () => cue(['duckling_peep', 'pop'], .35);

    /* ---- 그림 불러오기 ---- */
    const BGS = ['hen_bg_yard', 'hen_bg_yard_morning', 'hen_bg_field', 'hen_bg_field_gold', 'hen_bg_mill', 'hen_bg_kitchen', 'hen_bg_kitchen_lb'];
    const loads = [];
    [...BGS, ...Object.keys(ASP)].forEach(k => { const pr = T.preload(src(k)); loads.push(pr.then(ok => { artOK[k] = ok; if (ok && pr.img && pr.img.naturalHeight && ASP[k]) ASP[k] = pr.img.naturalWidth / pr.img.naturalHeight; })); });
    await Promise.race([Promise.all(loads), sleep(5000)]);

    /* ---- 인물 ---- */
    const pz = (who, ps) => Object.fromEntries(ps.map(p => [p, `hen_${who}_${p}`]));
    const hen = mk(T, pz('hen', ['stand', 'hold_sack', 'sad', 'determined', 'sow', 'water', 'look_up', 'cut', 'carry', 'ask', 'knead', 'butter', 'sit_wait', 'bread', 'speak_calm', 'eat', 'happy', 'point', 'place', 'pour', 'wave']));
    const chicks = ['red', 'blue', 'green'].map(c => mk(T, pz('chick', ['stand', 'look_up', 'hop', 'carry', 'eat']), 'hen_prop_bow_' + c));
    const cat = mk(T, pz('cat', ['sit', 'lie_fence', 'yawn', 'peek', 'sniff', 'raise', 'run', 'stand_help', 'eat']));
    const dog = mk(T, pz('dog', ['sit', 'lie', 'peek', 'sniff', 'raise', 'run', 'stand_help', 'eat']));
    const pig = mk(T, pz('pig', ['stand', 'mud', 'peek', 'sniff', 'raise', 'run', 'stand_help', 'eat']));
    const FRS = [cat, dog, pig];
    const ALL = [hen, ...chicks, ...FRS];
    ROLE = { hen, cat, dog, pig, chick: chicks, chorus3: FRS };   // chorus3 = 친구 셋 합창 '난 싫어!'
    T.faceArt({ dog: '../../assets/v3w/hen_dog_face.webp', hen: '../../assets/v3w/hen_hen_face.webp', pig: '../../assets/v3w/hen_pig_face.webp' }); // 말풍선 얼굴 전용 그림(2026-11-22): 첫 그림이 얼굴이 아니거나 무대에 없을 때도 같은 얼굴
    T.faces({ hen, chick: chicks[0], cat, dog, pig }); // 말하는 인물 얼굴(세로 휴대폰 대사 상자). 병아리는 셋이 같은 그림이라 첫째
    ALL.forEach(hide);
    const cast = list => list.forEach(([a, x, y, o]) => put(T, a, x, y, o));
    const chicksAt = (xs, y, o = {}) => chicks.forEach((c, i) => { if (xs[i] == null) hide(c); else put(T, c, xs[i], y, { look: 'stand', ...o }); });
    const chicksLook = (k, d) => chicks.forEach(c => c.look(k, d));
    const chicksHop = () => { chicks.forEach((c, i) => setTimeout(() => c.hop(14, 320), i * 90)); peep(); };

    /* ---- 같은 배경 이어 가기(사탕 마녀 cont 방식): 무대 사본을 얹어 흐리게 지우고, 인물은 새 자리로 걸어간다 ---- */
    const ACT = new Set(ALL.map(a => a.pos));
    const shown = a => a.pos.isConnected && a.pos.style.display !== 'none';
    const tfm = (x, y, f, s) => `translate(${x}px,${y}px) scale(${f * s},${s})`;
    const cont = async (fn, ms = 800) => {
      const was = new Map(ALL.map(a => [a, { vis: shown(a), x: a.x, y: a.y, s: a.scale, f: a.flip, par: a.pos.parentNode }]));
      const snap = Ly => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('pointer-events', 'none'); [...Ly.children].forEach(n => { if (!ACT.has(n)) g.appendChild(n.cloneNode(true)); }); g.querySelectorAll('.tap-target').forEach(n => n.classList.remove('tap-target')); return g; };
      const sb = snap(T.bg), sw = snap(T.world), sf = snap(T.fx);
      const c0 = isP() ? camNow() : null;
      fn();
      if (c0 && lastSee) { T.camSnap(c0.x, 280, c0.z); see(lastSee[0], lastSee[1], Math.max(ms, 1000), lastSee[2]); }   // 세로: 앞 장면 시점에서 새 장면 시점으로 부드럽게
      T.bg.appendChild(sb); T.world.insertBefore(sw, [...T.world.children].find(n => ACT.has(n)) || null); T.fx.appendChild(sf);
      const jobs = [sb, sw, sf].map(g => g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' }).finished.then(() => g.remove()));
      for (const a of ALL) {
        const w = was.get(a), n = shown(a);
        if (w.vis && n && a.pos.parentNode === T.world && w.par === T.world) {
          if (Math.abs(w.x - a.x) + Math.abs(w.y - a.y) < 2 && Math.abs(w.s - a.scale) < .01) continue;
          const dur = Math.max(ms, Math.min(1500, Math.hypot(a.x - w.x, a.y - w.y) * 2.4));
          jobs.push(a.pos.animate([{ transform: tfm(w.x, w.y, a.flip, w.s) }, { transform: tfm(a.x, a.y, a.flip, a.scale) }], { duration: dur, easing: 'ease-in-out' }).finished);
        } else if (!w.vis && n) jobs.push(a.pos.animate([{ opacity: 0 }, { opacity: 1 }], ms).finished);
      }
      await Promise.all(jobs);
    };
    const KITCHEN = /^hen_bg_kitchen/;
    const next = (label, bg, fn) => ((KITCHEN.test(bg) && KITCHEN.test(curBg) && !document.hidden) ? cont(fn) : T.sceneCard(label, fn));

    /* ---- 낱말 꼬리표: 크림 종이 꼬리표 + 그 판의 말 한 줄(자막 끄기와 상관없이 보인다), 낱말 소리와 함께 ---- */
    async function word(k, x, y) {
      const g = T.el('g', { 'pointer-events': 'none' }, T.fx), label = tr(WORDKO[k]);
      const w = Math.max(118, 34 + label.length * (/[a-z]/.test(label) ? 15 : 26)), h = 52;
      const half = isP() ? T.viewWidth() / 2 - 12 : 490, cc = isP() ? camC : 500, xx = Math.max(cc - half + w / 2, Math.min(cc + half - w / 2, x));   // 세로: 카메라가 가는 곳 안에
      const inner = T.el('g', { filter: 'url(#pp)' }, g);
      sprite(T, inner, 'hen_prop_tag', xx - w / 2, y - h / 2, w, h);
      T.el('text', { x: xx + w * .05, y: y + 9, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 800, fill: INK, 'font-family': FONT, 'letter-spacing': '1px', text: label }, g);
      g.style.transformBox = 'fill-box'; g.style.transformOrigin = 'center';
      g.animate([{ transform: 'scale(.3) rotate(-8deg)', opacity: 0 }, { transform: 'scale(1.08) rotate(2deg)', opacity: 1, offset: .6 }, { transform: 'scale(1) rotate(0)', opacity: 1 }], { duration: 380, easing: 'ease-out' });
      cue('ding_glock', .45);
      const t0 = Date.now();
      await say('W_' + k);
      await sleep(Math.max(0, 2000 - (Date.now() - t0)));
      g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).finished.then(() => g.remove());
    }
    /* 날아가기: 그림 f 가 (x0,y0)에서 (x1,y1)로 포물선 */
    const fly = (f, x0, y0, x1, y1, size = 70, ms = 650) => {
      const g = T.el('g', { 'pointer-events': 'none' }, T.fx), ig = T.el('g', { filter: 'url(#pp)' }, g); pic(T, ig, f, 0, 0, size);
      cue('whistle_up', .3);
      const a = g.animate([{ transform: `translate(${x0}px,${y0}px) scale(1)` }, { transform: `translate(${(x0 + x1) / 2}px,${Math.min(y0, y1) - 90}px) scale(1.05) rotate(160deg)`, offset: .5 }, { transform: `translate(${x1}px,${y1}px) scale(.7) rotate(360deg)` }], { duration: ms, easing: 'ease-in', fill: 'forwards' });
      return a.finished.then(() => g.remove());
    };
    const bob = n => n.animate([{ translate: '0 0' }, { translate: '0 -6px' }, { translate: '0 0' }], { duration: 900, iterations: Infinity });
    const wiggle = n => n.animate([{ translate: '0 0' }, { translate: '-8px 0' }, { translate: '8px 0' }, { translate: '0 0' }], 360).finished;
    /* 재료 칸: Sand 종이 칸 + 재료 그림. 칸 상자만 누름을 받는다 */
    function cell(parent, id, cx, cy, w = 100, h = 100) {
      const g = hitZone(T, parent, cx, cy, H(w), H(h));
      const pg = T.el('g', { filter: 'url(#pp)', 'pointer-events': 'none' }, g);
      T.el('rect', { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: 14, fill: '#E9DCC0' }, pg);
      pic(T, pg, ING(id), cx, cy + 2, w * .8, h * .8);
      return { id, el: g, cx, cy };
    }
    /* 찾기 한 회전: 암탉 부탁(안내) + 칸 고르기. 오답 = 뿅 + 흔들림 + "그건 ○○예요." + 힌트 한 줄(두 번째부터 정답 반짝 — 엔진 choose) */
    async function find(cells, id, wrongSay) {
      const ask = line('ASK_' + id);
      const opts = cells.map(c => ({ el: c.el, ok: c.id === id, c,
        onWrong: async () => { cue('doop', .4) || cue('pop', .3); await wiggle(c.el); if (wrongSay && wrongSay[c.id]) { await say(wrongSay[c.id]); see([hen, cellSpan(cells)], null, 800); } else { await say('NO_' + c.id); await say('HINT_' + id); } } }));   // 친구가 말하느라 카메라가 옮겨 갔으면 칸으로 돌아온다
      const r = await T.ask(ask, () => T.choose(opts, { prompt: ask }));
      cue('ding', .5);
      return r.c;
    }

    /* ---- 배경 음악(2026-10-31 사용자 곡 선택, sounds/sfx/classical_*.mp3 약 27초 토막을 되풀이): 이야기만 흐르는 세 곳에만 낮게.
       1장 오프닝 = bach_cello_pizz · 8장 다음 날 아침(친구들 오기 전) = morning_mood_flute · 10장 잔치(교훈 줄 뒤~인사 톡) = vienna_march.
       배움(꼬리표·찾기·카드) 동안은 끈다. 내레이션 동안은 엔진이 ambient 를 자동으로 낮춘다. 파일이 없으면 조용히 진행 ---- */
    const BGM = { open: 'classical_bach_cello_pizz', morning: 'classical_morning_mood_flute', feast: 'classical_vienna_march' };
    try { AudioFX.preloadSfx([...Object.values(BGM), 'finale_fairy']); } catch (e) { /* 음악 없이 */ }
    let bgmH = null;
    const bgm = k => {
      try {
        if (bgmH) { bgmH.stop(1.2); bgmH = null; }
        elHold(!!k); if (afterIntro) afterIntro(); // ElevenLabs 배경 음악: 클래식이 나오는 동안은 비켜 준다
        if (!k) return;
        const o = { vol: T.reading() ? .13 : .16, loop: true, fadeIn: 1 };
        bgmH = AudioFX.ambient(BGM[k], o);
        if (!bgmH) setTimeout(() => { if (!bgmH) try { bgmH = AudioFX.ambient(BGM[k], o); } catch (e) { /* */ } }, 900);
      } catch (e) { /* 음악 없이 */ }
    };
    /* 맨 끝 축하 음악: 서양 명작 동화와 같은 finale_fairy(9.5초, 커밋 7ef85621). 곡 끝까지 기다렸다 끝 화면 */
    let finaleEnd = 0;
    const finaleMusic = () => { try { bgm(null); elOff(1.5); const o = { vol: .5, loop: false, fadeIn: .2, dur: 9.5 }; finaleEnd = Date.now() + 9500; if (!AudioFX.ambient('finale_fairy', o)) setTimeout(() => { try { AudioFX.ambient('finale_fairy', o); } catch (e) { /* */ } }, 900); } catch (e) { /* */ } };
    const finaleWait = () => (finaleEnd ? sleep(Math.max(0, Math.min(6000, finaleEnd - Date.now() - 600))) : Promise.resolve());
    let afterIntro = null;
    /* ---------- 배경 음악·새 효과음 (2026-11-21 ElevenLabs, sounds/CREDITS.md 'ElevenLabs') ----------
       기타·피들·틴 휘슬 시골 농장 곡(el_red_hen_bgm). 시작 음악이 따로 없어 첫 bgm 부름(1장 바흐 첼로)과 함께 켜고, 클래식 세 곡(bach_cello_pizz·morning_mood_flute·vienna_march)이 나오는 동안은 0까지 낮췄다가(elHold) 그 곡이 꺼지면 다시 올린다. 방앗간은 맷돌 가는 소리(el_mill_grind).
       끝까지 되풀이한다. 내레이션 동안은 엔진이 낮추고(DUCK), 읽어 주기는 더 작게(놀이 .24·읽어 주기 .19).
       클래식 한 토막·대금 같은 다른 음악 동안은 비켜 주고(elDip), 크게 치는 소리 때 잠깐 낮추고(elHit), 끝 음악이 나오면 끈다(elOff) */
    const EL_MAIN = 'el_red_hen_bgm';
    try { AudioFX.preloadMusic(['el_red_hen_bgm']); AudioFX.preloadSfx(['el_mill_grind']); } catch (e) { /* 무시 */ }
    const elVol = () => (T.reading() ? .19 : .24);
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

    const dishQ = QS.get('dish');
    let DISH = DISHES[dishQ] ? dishQ : Object.keys(DISHES)[Math.floor(Math.random() * 3)];
    let D = DISHES[DISH];
    const cutPic = async (id, hold = 3400) => { if (await T.preload(src(id))) { cue(['slide_up'], .5); await T.cutImage([{ src: src(id), hold }]); } };

    /* ================= 장면 차리기 ================= */
    let S = {};   // 지금 장면의 소품
    /* 1·10장 마당 */
    function yard(bg = 'hen_bg_yard') {
      T.clear(); bgImage(bg); S = {};
    }
    /* 부엌(5·6·7·9장): 창(유리 안쪽 x 605~940, y 16~236)으로 바깥 친구들이 보인다. 창살은 위에 다시 그린다 */
    const WIN = { x0: 605, x1: 940, y0: 16, y1: 236, mx: [760, 779], my: [94, 106] };
    function kitchen(bg = 'hen_bg_kitchen') {
      T.clear(); bgImage(bg); S = {};
      const id = 'rhWin' + Math.random().toString(36).slice(2, 7), cp = T.el('clipPath', { id }, T.world);
      T.el('rect', { x: WIN.x0, y: WIN.y0, width: WIN.x1 - WIN.x0, height: WIN.y1 - WIN.y0 }, cp);
      S.win = T.el('g', { 'clip-path': `url(#${id})`, 'pointer-events': 'none' }, T.world);
      S.bars = T.el('g', { filter: 'url(#pp)', 'pointer-events': 'none' }, T.world);
      T.el('rect', { x: WIN.mx[0], y: WIN.y0, width: WIN.mx[1] - WIN.mx[0], height: WIN.y1 - WIN.y0, fill: '#6E4A2E' }, S.bars);
      T.el('rect', { x: WIN.x0, y: WIN.my[0], width: WIN.x1 - WIN.x0, height: WIN.my[1] - WIN.my[0], fill: '#6E4A2E' }, S.bars);
      S.mid = T.el('g', {}, T.world);   // 탁자·선반·오븐(인물 뒤)
    }
    const winPut = (a, x, look, to, s = .62) => put(T, a, x, WIN.y1 + 8, { look, to, s, parent: S.win });

    /* ================= 1. 누가 심어 줄래? ================= */
    async function s1() {
      const set = () => {
        yard(); setView();
        fg('hen_fg_flower_bush', 30, 590, 150); fg('hen_fg_grass_tuft', 985, 585, 90);
        put(T, cat, 330, 308, { look: 'lie_fence', to: 'left' });
        put(T, dog, 705, 394, { look: 'lie', to: 'left' });
        put(T, pig, 870, 530, { look: 'mud', to: 'left' });
        put(T, hen, 530, 482, { look: 'hold_sack', to: 'left' });
        chicksAt([430, 382, 334], 505, { to: 'right' });
        see([hen, ...chicks], null, 0);
      };
      return set;
    }
    async function p1() {
      cue('animals/rooster', .5); bgm('open');
      await say('A1');
      chicksHop();
      await say('A2');
      hen.look('hold_sack', 'left');
      await say('A3');
      hen.look('stand', 'left'); cue('yawn', .4) || cue('slide_down', .4); cat.look('lie_fence', 'left');
      see([cat], [hen], 1000);
      await say('A4'); cue('toot_kazoo', .35);
      hen.look('stand', 'right'); cue('animals/dog', .3);
      see([dog], [hen], 1000);
      await say('A5'); cue('toot_kazoo', .35);
      cue('animals/pig', .3);
      see([pig], [hen], 1000);
      await say('A6'); cue('toot_kazoo', .35);
      bgm(null);   // 배움(감정 고르기) 동안은 음악을 끈다
      /* 감정 고르기: 암탉 머리 위 얼굴 카드 둘(자리는 판마다 바뀜) */
      const ord = Math.random() < .5 ? ['sad', 'happy'] : ['happy', 'sad'];
      const cw = 84, ch = 112, cy = hen.y - hen.h - 72;
      see([hen, [hen.x - 64 - cw / 2 - 4, hen.x + 64 + cw / 2 + 4]], chicks, 900);   // 누르기 직전: 얼굴 카드 둘과 암탉
      cue('ding_glock_2', .45);
      const cards = ord.map((k, i) => {
        const cx = hen.x + (i ? 1 : -1) * 64, g = hitZone(T, T.fx, cx, cy, H(cw + 6), H(ch + 6));
        const pg = T.el('g', { filter: 'url(#pp)', 'pointer-events': 'none' }, g); pic(T, pg, 'hen_prop_face_' + k, cx, cy, cw, ch);
        g.style.transformBox = 'fill-box'; g.style.transformOrigin = 'center';
        g.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 380, easing: 'ease-out' });
        return { el: g, ok: k === 'sad', k };
      });
      T.fx.style.pointerEvents = '';
      hen.look('stand', 'left');
      const opts = cards.map(c => ({ el: c.el, ok: c.ok, onWrong: async () => { cue('doop', .4); await wiggle(c.el); await say('A7w'); } }));
      await T.ask(line('A7'), () => T.choose(opts, { prompt: line('A7') }));
      T.fx.style.pointerEvents = 'none';
      cards.forEach(c => c.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }).finished.then(() => c.el.remove()));
      hen.look('sad', 'left'); cue('whistle_down', .35);
      see([hen, ...chicks], null, 900);
      await say('A8');
      hen.look('determined'); hen.hop(10, 300); cue('xylo_up', .5);
      await say('A9');
      chicksLook('hop'); chicksHop();
      await say('A10');
      chicksLook('stand', 'right');
      await sleep(500);
    }

    /* ================= 2. 씨를 심고 물을 줘요 ================= */
    const ROW = () => [360, 460, 560, 660, 760, 860];
    const ROWY = 452;
    function s2() {
      return () => {
        T.clear(); bgImage('hen_bg_field'); S = {}; setView();
        S.plants = T.el('g', {}, T.world);
        fg('hen_fg_grass_tuft', 990, 585, 90);
        S.sack = hitZone(T, T.world, 330, FL - 40, H(96, 150), H(96, 150));   // 혼자 있는 대상이라 작은 세로 화면(375)에서도 86px 까지 키운다
        stand(T, S.sack, 'hen_prop_seed_sack', 330, FL + 4);
        put(T, hen, 230, FL + 8, { look: 'stand', to: 'right' });
        chicksAt([140, 100, 60], FL + 40, { to: 'right' });
        see([hen, ...chicks, [282, 378]], null, 0);
      };
    }
    const sunPatch = () => {   // 배경에 그려진 해를 하늘색 종이로 덮고(같은 하늘 한 장), 움직이는 해 소품을 그 자리에 놓는다
      T.el('circle', { cx: 74, cy: 29, r: 48, fill: '#ACDAF3' }, T.bg);   // 배경 해(x 29~120, y -15~75)
    };
    async function p2() {
      hen.look('stand', 'right');
      await say('B1');
      const sb = bob(S.sack);
      await T.ask(line('B1a'), () => T.tap(S.sack, { prompt: line('B1a') }));
      sb.cancel(); cue('drum', .4) || cue('knock', .4);
      S.sack.style.display = 'none'; hen.look('hold_sack', 'right'); await sleep(500);
      await T.say('암탉은 씨앗 자루를 열었어요.');
      /* 심기: 걸으며 씨를 뿌리고, 지나간 자리마다 싹 */
      hen.look('sow', 'right');
      const xs = ROW(), plants = [];
      const walk = hen.move(xs[xs.length - 1] + 40, hen.y, 3600, 'linear');
      see([[xs[xs.length - 1] - 50, xs[xs.length - 1] + 130]], null, 3600);   // 걸어가는 암탉을 따라(도착 자리)
      const sayP = say('B2');
      for (const x of xs) {
        await sleep(3600 / xs.length);
        cue('dig_soil_1', .3) || cue('pop', .3);
        const g = T.el('g', {}, S.plants); plants.push({ x, g });
        stand(T, g, 'hen_prop_sprout', x, ROWY);
        g.animate([{ transform: 'scale(1,0)', transformOrigin: `${x}px ${ROWY}px` }, { transform: 'scale(1,1)', transformOrigin: `${x}px ${ROWY}px` }], 300);
      }
      await walk;
      /* 물 주기: 물뿌리개 자세로 돌아오며 쪼르르 */
      hen.look('water', 'left'); cue(['water_pour_1', 'water_drip'], .45);
      const back = hen.move(260, hen.y, 3000, 'linear');
      see([[150, 370]], null, 3000);
      await sayP;
      const wp = word('water', hen.x - 70, hen.y - 210);
      await back; await wp; await sleep(300);
      hen.look('stand', 'right');
      /* 해가 하늘을 건너가며(저녁 한 번) 싹 → 작은 밀 → 황금 밀 */
      sunPatch();
      const sun = T.el('g', { 'pointer-events': 'none' }, T.bg); stand(T, sun, 'hen_prop_sun', 0, 0, 96);
      const dusk = T.el('rect', { x: -60, y: -40, width: 1120, height: 650, fill: '#F4A261', opacity: 0, 'pointer-events': 'none' }, T.bg);
      const sayB3 = say('B3');
      see([[ROW()[0] - 64, ROW()[ROW().length - 1] + 64]], null, 1400);   // 자라는 밀밭
      cue(['shimmer', 'chime_up'], .35);
      sun.animate([{ transform: 'translate(74px,77px)' }, { transform: 'translate(500px,30px)', offset: .5 }, { transform: 'translate(1010px,160px)' }], { duration: 3600, easing: 'ease-in-out', fill: 'forwards' });
      dusk.animate([{ opacity: 0 }, { opacity: 0 }, { opacity: .38 }, { opacity: 0 }], { duration: 4200, fill: 'forwards' });
      const grow = async f => { cue('slide_up', .4); plants.forEach(p => { p.g.innerHTML = ''; stand(T, p.g, f, p.x, ROWY); p.g.animate([{ transform: 'scale(1,.6)', transformOrigin: `${p.x}px ${ROWY}px` }, { transform: 'scale(1,1)', transformOrigin: `${p.x}px ${ROWY}px` }], 420); }); };
      await sleep(1800); await grow('hen_prop_wheat_young');
      await sleep(1800); await grow('hen_prop_wheat_gold');
      sun.animate([{ transform: 'translate(-80px,120px)' }, { transform: 'translate(74px,77px)' }], { duration: 900, fill: 'forwards' });
      await sayB3;
      await cutPic('hen_cut_grow');
      hen.look('look_up', 'right'); chicksLook('look_up', 'right');
      see([hen, ...chicks], [[360, 560]], 0);   // 컷 뒤
      chicksHop(); await say('B4');
      await say('B5');
      await sleep(400);
    }

    /* ================= 3. 누가 베어 줄래? ================= */
    const ROW3 = () => [600, 700, 800, 900];
    function s3() {
      return () => {
        T.clear(); bgImage('hen_bg_field_gold'); S = {}; setView();
        S.plants = ROW3().map(x => ({ x, g: stand(T, T.world, 'hen_prop_wheat_gold', x, ROWY) }));
        /* 울타리 뒤 친구 셋(앉거나 서서 넘겨다봄): 오른쪽(암탉)을 본다. 배경에서 오린 울타리 나무를 앞에 다시 얹어 가로대 사이로 몸이 보이게 */
        [[pig, 390], [dog, 240], [cat, 140]].forEach(([a, x]) => put(T, a, x, 293, { look: a === pig ? 'stand' : 'sit', to: 'right', s: .9 }));
        T.el('image', { href: src('hen_layer_fence_gold'), x: BGBOX.x + 212 * BGBOX.w / 1600, y: BGBOX.y + 365 * BGBOX.w / 1600, width: 498 * BGBOX.w / 1600, height: 113 * BGBOX.w / 1600, 'pointer-events': 'none' }, T.world);
        put(T, hen, 520, FL + 8, { look: 'stand', to: 'left' });
        chicksAt([440, 400, 360], FL + 40, { to: 'right' });
        fg('hen_fg_wheat_ears', 975, 590, 170);
        see([hen, ...FRS], null, 0);
      };
    }
    async function p3() {
      hen.look('stand', 'left');
      see([hen, ...FRS], null, 900);   // 묻는 암탉과 울타리 뒤 친구 셋(폰 세로는 양끝이 몇 단위 걸릴 수 있다)
      await say('C1');
      FRS.forEach(f => f.hop(6, 260));
      see(FRS, [hen], 900);
      await say('C2'); cue('toot_kazoo', .4);
      FRS.forEach(f => f.turn('left'));
      hen.look('determined');
      see([hen, ...chicks], null, 900);
      await say('C3');
      /* 베기: 밀 포기마다 다가가 싹둑 → 누운 밀 → 밀단 */
      const sayC4 = say('C4');
      hen.look('cut', 'right');
      for (const p of S.plants) {
        see([[p.x - 165, p.x + 70]], null, 600, { skip: [hen] });   // 다음 밀 포기와 그 앞으로 가는 암탉(지금 자리의 암탉은 반 걸림 검사에서 뺀다)
        await hen.move(p.x - 70, hen.y, 600, 'ease-in-out');
        cue(['chop', 'swish'], .45);
        p.g.remove(); p.g = stand(T, T.world, 'hen_prop_wheat_cut', p.x + 10, FL - 12);
        T.world.appendChild(hen.pos);
        await sleep(350);
      }
      await sayC4;
      S.plants.forEach(p => p.g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards' }));
      const bx = S.plants[0].x + 40;
      const bundle = stand(T, T.world, 'hen_prop_wheat_bundle', bx, FL - 4);
      bundle.animate([{ transform: 'translateY(-30px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], 400);
      T.world.appendChild(hen.pos); chicks.forEach(c => T.world.appendChild(c.pos));
      cue('rattle', .4);
      hen.look('happy'); chicksLook('hop'); chicksHop();
      /* 병아리가 말한다(밀단과 함께). 2026-12-09 재점검: 폰 세로는 병아리(325~475)·밀단(580~700)·암탉(732~928)이 보이는 폭(약 504)에 함께 안 들어가
         암탉이 오른쪽 끝에 19%, 강아지가 왼쪽 끝에 31% 걸렸다. 암탉이 함께 안 들어가는 폭이면 암탉은 화면 밖으로 다 빼고(이 줄은 병아리 말),
         남는 폭은 울타리 뒤 강아지 쪽으로 기울여 강아지를 되도록 많이(폰 약 77%, 앞쪽 머리는 다 보임). 아이패드 세로·가로는 예전 그대로 */
      const hU = union([...chicks, hen]);
      if (isP() && hU && T.viewWidth() < hU[1] - hU[0] + 12) see([...chicks, [bx - 60, bx + 60]], [[dog.x - 70, dog.x]], 1000, { skip: [dog] });
      else see([...chicks, [bx - 70, bx + 70]], [hen], 1000);
      await say('C5');
      setTimeout(() => chicksHop(), 400);
      await sleep(900);
      chicksLook('stand', 'right');
    }

    /* ================= 4. 방앗간 — 밀가루! ================= */
    /* 배경의 풍차 탑(x 150~252, 꼭대기 지붕 y 42, 밑 y 213)은 기획보다 작다 → 날개를 탑에 맞춰 줄인다(지름 190, 중심 = 지붕 위 축 215,88) */
    const MILL = { hx: 215, hy: 88, door: [214, 214] };
    function s4() {
      return () => {
        T.clear(); bgImage('hen_bg_mill'); S = {}; setView();
        const sh = HT.hen_prop_mill_sails, sw = sh * ASP.hen_prop_mill_sails;
        S.sails = T.el('g', { filter: 'url(#pp)', 'pointer-events': 'none' }, T.bg);
        sprite(T, S.sails, 'hen_prop_mill_sails', MILL.hx - sw / 2, MILL.hy - sh / 2, sw, sh);
        S.sails.style.transformBox = 'view-box'; S.sails.style.transformOrigin = `${MILL.hx}px ${MILL.hy}px`;
        S.spin = S.sails.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 9000, iterations: Infinity });
        put(T, cat, 250, 548, { look: 'lie_fence', to: 'left' });
        put(T, dog, 430, 552, { look: 'lie', to: 'left' });
        put(T, pig, 610, 560, { look: 'mud', to: 'left' });
        put(T, hen, 830, 472, { look: 'carry', to: 'left' });
        chicksAt([900, 935, 968], 480, { to: 'left' }); /* 2026-11-02: 오른쪽 끝 병아리가 화면 밖으로 잘리지 않게 */
        fg('hen_fg_grass_tuft', 1000, 600, 80);
        see([hen], [pig], 0);
      };
    }
    async function p4() {
      hen.look('carry', 'left');
      await say('D1');
      FRS.forEach(f => f.hop(6, 260));
      see(FRS, null, 1000);
      await say('C2'); cue('toot_kazoo', .4);
      see([hen], [pig], 1000);
      await say('D2');
      /* 길을 따라 풍차로(멀어질수록 작게 — 원근에 따른 크기만) */
      const steps = setInterval(() => cue('step_grass', .25), 420);
      const path = [[760, 400, .85], [560, 335, .68], [380, 280, .55], [255, 222, .42]];
      for (const [x, y, s] of path) { see([[x - 130, x + 130]], null, 1100, { skip: [hen] }); const sc = hen.scale; const a = hen.pos.animate([{ transform: tfm(hen.x, hen.y, hen.flip, sc) }, { transform: tfm(x, y, hen.flip, s) }], { duration: 1100, easing: 'linear' }); await a.finished; hen.setScale(s); hen.place(x, y); }
      clearInterval(steps);
      /* 방앗간: 날개가 빨라지고 덜컹덜컹 */
      S.spin.updatePlaybackRate(4); cue(['el_mill_grind', 'drum'], .75);
      const thud = setInterval(() => cue(['knock', 'drum'], .3), 600), grind = setInterval(() => cue('el_mill_grind', .6), 2300); // 맷돌 가는 소리(2026-11-21 녹음)
      hen.look('stand', 'right');
      see([[110, 330], hen], null, 800);   // 방앗간
      const bin = T.el('g', { 'pointer-events': 'none' }, T.world);
      stand(T, bin, 'hen_prop_flour_bin_empty', MILL.door[0] + 46, MILL.door[1] + 6, 46);
      await say('D3');
      clearInterval(thud); clearInterval(grind); cue('rattle', .5);
      await cutPic('hen_cut_mill');
      bin.innerHTML = ''; stand(T, bin, 'hen_prop_flour_bin', MILL.door[0] + 46, MILL.door[1] + 6, 50);
      S.spin.updatePlaybackRate(1);
      await word('flour', MILL.door[0] + 46, MILL.door[1] - 80);
      hen.look('happy'); cue('harp_gliss', .45);
      await say('D4');
      await sleep(400);
    }

    /* ================= 5·6·7·9장 부엌 ================= */
    const KS = 1.12;                          // 부엌은 가까이(인물·소품 같은 비율로 크게)
    const KP = KS * G;                        // 부엌 소품 높이 배율
    const FK = 500;                           // 부엌 바닥
    /* 탁자: 판 윗면 y(그림 높이의 17% 아래) */
    function table(cx, w, by = FK) { const h = w / ASP.hen_prop_table_kitchen; stand(T, S.mid, 'hen_prop_table_kitchen', cx, by, h); return by - h * .83; }
    function oven(cx, by = FK, open = false, s = KS) { if (S.oven) S.oven.remove(); S.oven = stand(T, S.mid, open ? 'hen_prop_oven_open' : 'hen_prop_oven_closed', cx, by, HT.hen_prop_oven_closed * s); S.ovenAt = [cx, by, s]; return S.oven; }
    const ovenWin = () => { const [cx, by, s] = S.ovenAt, h = HT.hen_prop_oven_closed * s; return [cx, by - h * .6]; };
    /* 암탉은 탁자 뒤에 선다(발이 탁자에 가려, 반죽하는 손이 탁자 윗면에 온다) */
    const behind = top => top + 12 * KS;   // 발끝이 탁자 윗판 뒤에 숨는 높이(판 아래는 다리 사이가 비어 있다)
    const BOWLX = () => 500;

    function s5() {
      return () => {
        kitchen('hen_bg_kitchen'); setView();
        stand(T, S.mid, 'hen_prop_shelf', 255, 212 + 119, 119);   // 벽 선반(판 윗면 y 212, 세 칸이 판 위에)
        S.top = table(600, 380);
        oven(880);
        S.bowl = stand(T, S.mid, 'hen_prop_bowl_flour', BOWLX(), S.top + 6, 70 * KP); S.bowl.style.display = 'none';
        S.bowl0 = T.el('g', {}, S.mid); stand(T, S.bowl0, 'hen_prop_bowl_flour', BOWLX(), S.top + 6, 70 * KP);
        S.bowl0.querySelector('image').style.clipPath = 'inset(28% 0 0 0)';   // 빈 그릇: 밀가루 더미 윗부분을 잘라 낸다
        put(T, hen, 655, behind(S.top), { look: 'stand', to: 'left', s: KS });
        T.world.appendChild(S.mid);   // 탁자가 암탉 앞
        chicksAt([720, 757, 794], S.top + 4, { to: 'left', s: KS });
        fg('hen_fg_pot_plant', -10, 590, 130);
        /* 선반 칸(누르는 대상): 가로 = 선반 판 위 세 칸(120~390). 세로 = 같은 선반 판 위에서 오른쪽(암탉 쪽)으로 모아(298~506, 밀가루가 암탉 쪽) 묻는 암탉과 한 화면에 */
        S.cellsG = T.el('g', {}, T.world);
        const pos = NARROW ? [[506, 164], [402, 164], [298, 164]] : [[120, 164], [255, 164], [390, 164]];   // 세로: 마지막까지 남는 버터 칸을 왼쪽 끝에(반죽하는 암탉과 겹치지 않게)
        const ids = ['flour', 'water', 'butter'];
        S.cells = ids.map((id, i) => cell(S.cellsG, id, pos[i][0], pos[i][1], 104, 100));
        see([hen], [[WIN.x0, WIN.x1]], 0);
      };
    }
    const cellSpan = cells => [Math.min(...cells.map(c => c.cx)) - 56, Math.max(...cells.map(c => c.cx)) + 56];
    async function p5() {
      hen.look('stand', 'right');
      /* 창밖으로 친구 셋이 지나가며 거절(부엌 안을 한 번 본다) */
      [[pig, 470], [dog, 360], [cat, 260]].forEach(([a, x]) => winPut(a, x + 150, 'run', 'right', .68));
      const pass = Promise.all(FRS.map((a, i) => a.move(a.x + 420, a.y, 5200, 'linear')));
      await say('E1');
      FRS.forEach(f => f.turn('left'));
      see([[WIN.x0, WIN.x1]], [hen], 900);   // 창밖 친구들
      await say('C2'); cue('toot_kazoo', .4);
      FRS.forEach(f => f.turn('right'));
      see([hen, ...chicks], null, 900);
      await say('E2');
      chicksLook('hop'); chicksHop();
      await say('E3');
      await pass; FRS.forEach(hide);
      chicksLook('stand', 'left');
      /* 찾기 1·2: 밀가루 → 물 (찾은 칸은 비운다) */
      hen.look('ask', 'left');
      see([hen, cellSpan(S.cells)], null, 1000);   // 누르기 직전: 묻는 암탉과 선반 칸
      const into = async (c, after) => { c.el.style.visibility = 'hidden'; await fly(ING(c.id), c.cx, c.cy, BOWLX(), S.top - 20, 74); after(); };
      let c = await find(S.cells, 'flour');
      await into(c, () => { cue('rattle', .5); S.bowl0.style.display = 'none'; S.bowl.style.display = ''; });
      await word('flour', BOWLX(), S.top - 120);
      c = await find(S.cells.filter(x => x.id !== 'flour'), 'water');
      await into(c, () => { cue(['water_pour_1', 'water_drip'], .5); });
      await word('water', BOWLX(), S.top - 120);
      /* 반죽(저절로): 그릇을 치우고 반죽하는 자세(그림 속 반죽이 탁자 위에 온다) */
      S.cells.forEach(x => { x.el.style.pointerEvents = 'none'; });
      hen.move(BOWLX() + 40, hen.y, 500); S.bowl.style.display = 'none';
      hen.look('knead', 'left'); hen.place(hen.x, S.top + 6 + hen.h * hen.scale * .08);   // 그림 속 반죽이 탁자 윗면에 오게
      const kn = setInterval(() => { hen.body.animate([{ transform: 'scale(1,1)' }, { transform: 'scale(1.03,.97)' }, { transform: 'scale(1,1)' }], 400); cue('marimba_1', .3); }, 520);
      await say('E6');
      clearInterval(kn);
      /* 버터(이름만): 버터 칸이 사라지고 암탉 손에 */
      const bc = S.cells.find(x => x.id === 'butter'); bc.el.style.visibility = 'hidden';
      const tin = stand(T, S.mid, 'hen_prop_tin', BOWLX() - 70, S.top + 8, 40 * KP);
      hen.look('butter', 'left'); cue('swish', .4);
      await say('E7');
      await word('butter', hen.x - 60, S.top - 150);
      hen.look('stand', 'right');
      await say('E8');
      see([[760, 1000]], [hen], 900);   // 오븐에 쏙
      if (S.oven) { const [ox, oy] = ovenWin(); tin.remove(); await fly('hen_prop_tin', BOWLX() - 70, S.top - 10, ox, oy, 60); cue('door', .5) || cue('knock', .5); cue('fire_crackle', .4); }
      else { tin.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }); cue('door', .5); }
      await sleep(500);
    }

    /* ================= 6. 빵이 구워져요 (늦은 오후, 오븐 빛) ================= */
    function s6() {
      return () => {
        kitchen('hen_bg_kitchen_lb'); setView();
        oven(870, FK, false, KS);
        stand(T, S.mid, 'hen_prop_shelf', 255, 212 + 119, 119);
        put(T, hen, 630, FK + 4, { look: 'sit_wait', to: 'right', s: KS });
        chicksAt([540, 495, 450], FK + 30, { look: 'look_up', to: 'right', s: KS });
        fg('hen_fg_pot_plant', -10, 590, 130);
        see([hen, ...chicks], [[750, 990]], 0);
      };
    }
    async function p6() {
      const [ox, oy] = ovenWin();
      const gl = glow(T, S.mid, ox, oy, 150, '#F2B366', .9); S.mid.insertBefore(gl, S.mid.firstChild);
      gl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1200, fill: 'forwards' });
      const gl2 = glow(T, T.fx, ox, oy, 60, '#FBF3D5', .75); gl2.animate([{ opacity: .6 }, { opacity: 1 }, { opacity: .6 }], { duration: 1600, iterations: Infinity });
      cue('fire_crackle', .3); cue('shimmer', .35);
      see([[750, 990]], [hen], 1000);   // 빛나는 오븐과 기다리는 암탉
      await say('F1');
      see([hen, ...chicks], null, 900);
      peep(); chicks.forEach(c => c.hop(8, 260));
      await say('F2');
      await say('F3');
      see([[750, 990]], [hen], 700);
      await sleep(700);
      cue('bell', .6) || cue('ding', .6);
      oven(...S.ovenAt.slice(0, 2), true, S.ovenAt[2]); T.world.appendChild(hen.pos); chicks.forEach(c => T.world.appendChild(c.pos));
      await cutPic('hen_cut_oven');
      gl2.remove();
      hen.look('bread'); hen.move(hen.x - 30, FK + 4, 400); cue('harp_gliss', .5); cue('chime_up', .4);
      chicksLook('hop', 'right'); chicksHop();
      see([[hen.x - 30 - 90, hen.x - 30 + 90]], chicks, 0);   // 컷 뒤: 빵을 든 암탉(도착 자리)
      await say('F4');
      await word('bread', hen.x, hen.y - 230);
      /* 냄새 선이 창으로, 창밖 친구들이 코를 킁킁 */
      const sm = T.el('g', { 'pointer-events': 'none' }, T.fx);
      [0, 1, 2].forEach(i => { const g = T.el('g', {}, sm); stand(T, g, 'hen_prop_smell', 0, 0, 100); g.animate([{ transform: `translate(${hen.x - 20 + i * 30}px,${hen.y - 170}px)`, opacity: 0 }, { opacity: .95, offset: .3 }, { transform: `translate(${720 + i * 50}px,${120}px)`, opacity: 0 }], { duration: 2600, delay: i * 500, iterations: 2 }); });
      cue('harp_gliss_2', .35);
      winPut(cat, 670, 'sniff', 'left', .78); winPut(dog, 790, 'sniff', 'left', .72); winPut(pig, 895, 'sniff', 'left', .6);
      FRS.forEach(f => { f.pos.animate([{ opacity: 0 }, { opacity: 1 }], 600); });
      see(FRS, [hen], 1200);   // 냄새 선을 따라 창밖 친구들
      const sn = setInterval(() => { FRS.forEach((f, i) => setTimeout(() => f.hop(6, 240), i * 120)); cue('toot_kazoo', .2); }, 900);
      await say('F5');
      clearInterval(sn); sm.remove();
      await sleep(300);
    }

    /* ================= 7. 누가 먹어 줄래? ================= */
    function s7() {
      return () => {
        kitchen('hen_bg_kitchen_lb'); setView();
        oven(1010, FK, false, KS);
        S.top = table(580, 420);
        S.food = T.el('g', {}, S.mid);
        stand(T, S.food, 'hen_prop_plate', 580, S.top + 8, 30 * KP);
        S.bread = stand(T, S.food, 'hen_prop_bread', 580, S.top - 2, 64 * KP);
        put(T, hen, 290, FK + 6, { look: 'speak_calm', to: 'right', s: KS });
        chicksAt([470, 690, 735], S.top + 6, { look: 'stand', to: 'right', s: KS });
        chicks[1].turn('left'); chicks[2].turn('left');
        T.world.appendChild(S.mid); chicks.forEach(c => T.world.appendChild(c.pos)); T.world.appendChild(hen.pos);
        fg('hen_fg_pot_plant', -10, 590, 130);
        winPut(cat, 675, 'raise', 'left', .85); winPut(dog, 800, 'raise', 'left', .78); winPut(pig, 900, 'raise', 'left', .64);
        see([[hen.x - hen.w * hen.scale / 2 + 12, 620]], [cat, chicks[1]], 0, { skip: [hen, ...FRS, ...chicks] });   // 묻는 암탉·빵과 창밖 고양이를 함께(폰 세로는 암탉 꼬리 끝·창밖 친구가 몇 단위 걸려도 둘 다 보이게)
      };
    }
    async function p7() {
      hen.look('speak_calm', 'right');
      await say('G1');
      see([cat], [hen], 800, { skip: [hen] }); cat.hop(10, 260); cue('pop', .4); await say('G2');   // 대답하는 친구 쪽으로 차례로
      see([dog], [cat], 700); dog.hop(10, 260); cue('pop', .45); await say('G3');
      see([pig], [dog], 700); pig.hop(10, 260); cue('pop', .5); await say('G4');
      see([hen], [[540, 620]], 1000);
      await say('G5');
      await say('G6');
      /* 먹기: 빵 조각을 들고 냠냠(조각은 코드로 붙임) */
      S.bread.remove(); S.bread = stand(T, S.food, 'hen_prop_bread', 580, S.top - 2, 48 * KP);
      hen.look('eat', 'right'); hen.hold('hen_prop_bread', 40);
      chicksLook('eat'); chicks[0].turn('right'); chicks[1].turn('left'); chicks[2].turn('left');
      see([hen, chicks[0], [540, 620]], [chicks[1], chicks[2]], 900);
      const nom = setInterval(() => cue(['chomp', 'marimba_2'], .3), 700);
      await say('G7');
      clearInterval(nom);
      await cutPic('hen_cut_eat');
      /* 친구들은 머쓱하게 고개를 숙인다(앉은 자세로 조금 내려앉음) */
      [[cat, 'sit'], [dog, 'sit'], [pig, 'stand']].forEach(([a, k]) => { a.look(k, 'left'); a.place(a.x, a.y + 14); });
      cue('whistle_down', .3);
      see(FRS, null, 0);   // 컷 뒤: 창밖 친구들
      await say('G8');
      hen.hold(null);
      await sleep(700);
    }

    /* ================= 8. 다음 날 아침 — 우리도 할게! ================= */
    function s8() {
      return () => {
        yard('hen_bg_yard_morning'); setView();
        fg('hen_fg_flower_bush', -30, 590, 150);
        put(T, hen, 250, FL, { look: 'bread' });
        chicksAt([170, 130, 90], FL + 20, { to: 'right' });
        FRS.forEach(hide);
        see([hen, ...chicks], null, 0);
      };
    }
    async function p8() {
      cue('animals/rooster', .45); cue('birds_chirp_1', .3);
      bgm('morning');
      await say('H1');
      await say('H2');
      bgm(null);
      /* 셋이 재료를 들고 달려온다(재료 그림은 앞발에 코드로 붙임) */
      const stops = [500, 655, 825];
      const runners = [[dog, D.bring[0]], [cat, D.bring[1]], [pig, D.bring[2]]];
      runners.forEach(([a, ing], i) => { put(T, a, 1100 + i * 120, FL, { look: 'run', to: 'left' }); a.hold(ING(ing), 54); });
      const steps = setInterval(() => cue('step_grass', .3), 260);
      see([[stops[0] - 80, stops[0] + 80]], [hen, [stops[1], stops[2] + 100]], 1700);   // 달려오는 친구들(도착 자리)
      await Promise.all(runners.map(([a], i) => sleep(i * 300).then(() => a.move(stops[i], FL, 1700, 'ease-out'))));
      clearInterval(steps);
      const bringLine = { 0: 'H3_' + D.bring[0], 1: 'H4_' + D.bring[1], 2: 'H5_' + D.bring[2] };
      hen.look('stand', 'right');
      for (let i = 0; i < 3; i++) {
        const [a, ing] = runners[i];
        see([a], [i ? runners[i - 1][0] : hen], 800);   // 재료를 내미는 친구
        a.hop(10, 280);
        await say(bringLine[i]);
        const [ix, iy] = a.holdAt();
        await word(ing, ix, iy - 70);
      }
      hen.look('happy'); cue('xylo_up', .5); chicksHop();
      see([hen], [dog], 1000);
      await say('H6_' + DISH);
      /* 재료는 내려놓고 앉아서 본다 */
      runners.forEach(([a]) => a.hold(null));
      dog.look('sit', 'left'); cat.look('sit', 'left'); pig.look('stand', 'left');
      see([dog], [hen], 900);
      await say('H7');
      hen.look('point', 'right');
      see([hen], [dog], 900);
      await say('H8');
      /* 순서 카드: 빈 칸 넷(위) + 섞인 카드 넷(아래) */
      const order = ['hen_prop_card_seed', 'hen_prop_card_wheat', 'hen_prop_card_flour', D.card];
      let mix; do { mix = [0, 1, 2, 3].sort(() => Math.random() - .5); } while (mix.every((v, i) => v === i));
      const CW = 84, CH = 112;
      const slotXY = i => (NARROW ? [200 + i * 96, 150] : [290 + i * 112, 205]);   // 좁은 세로: 빈 칸 줄과 카드 2×2 를 암탉 옆으로 모아 한 화면에
      const cardXY = j => (NARROW ? [[330, 450][j % 2], [300, 425][j >> 1]] : [290 + j * 112, 405]);
      cast([[dog, 750, FL, { look: 'sit', to: 'left' }], [pig, 950, FL + 14, { look: 'mud', to: 'left' }], [cat, 850, FL + 4, { look: 'sit', to: 'left' }]]); put(T, hen, 175, FL, { look: 'point', to: 'right' }); chicksAt([235, 120, 75], FL + 30, { to: 'right' });
      const cardSpan = () => { const xs = [0, 1, 2, 3].flatMap(i => [slotXY(i)[0], cardXY(i)[0]]); return [Math.min(...xs) - CW / 2 - 4, Math.max(...xs) + CW / 2 + 4]; };
      see([hen, ...chicks, cardSpan()], null, 700);
      const slots = T.el('g', { 'pointer-events': 'none' }, T.fx);
      [0, 1, 2, 3].forEach(i => { const [x, y] = slotXY(i); pic(T, T.el('g', { filter: 'url(#pp)' }, slots), 'hen_prop_card_slot', x, y, CW + 4, CH + 4); });
      cue('paper_turn', .5);
      const cards = mix.map((k, j) => {
        const [x, y] = cardXY(j), g = hitZone(T, T.fx, x, y, H(CW + 6), H(CH + 6));
        const pg = T.el('g', { filter: 'url(#pp)', 'pointer-events': 'none' }, g); pic(T, pg, order[k], x, y, CW, CH);
        g.animate([{ transform: 'translateY(-30px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 400, delay: j * 90, fill: 'backwards' });
        return { el: g, k, x, y };
      });
      T.fx.style.pointerEvents = '';
      const slide = async (c, i) => {
        const [x, y] = slotXY(i);
        c.el.style.pointerEvents = 'none';
        await c.el.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${x - c.x}px,${y - c.y}px)` }], { duration: 500, easing: 'ease-in-out', fill: 'forwards' }).finished;
        cue('paper_down', .4) || cue('ding_glock', .4);
      };
      const PROMPT = ['H9', 'H10', 'H11'], HINT = ['H9h', 'H10h', 'H11h'];
      for (let i = 0; i < 3; i++) {
        const left = cards.filter(c => c.k >= i);
        const opts = left.map(c => ({ el: c.el, ok: c.k === i, c, onWrong: async () => { cue('doop', .4); await wiggle(c.el); await say(HINT[i]); } }));
        const r = await T.ask(line(PROMPT[i]), () => T.choose(opts, { prompt: line(PROMPT[i]) }));
        cue('ding', .5);
        await slide(r.c, i);
      }
      T.fx.style.pointerEvents = 'none';
      await sleep(300); await slide(cards.find(c => c.k === 3), 3);
      /* 왼쪽부터 가리키며 */
      const sayH = say('H12_' + DISH);
      for (let i = 0; i < 4; i++) { const c = cards.find(x => x.k === i); c.el.animate([{ translate: '0 0' }, { translate: '0 -12px' }, { translate: '0 0' }], 420); cue('marimba_' + (i + 1), .4); await sleep(560); }
      await sayH;
      chicksHop(); FRS.forEach(f => f.hop(10, 300));
      await sleep(700);
    }

    /* ================= 9. 다 같이 (샌드위치 · 피자 · 팬케이크) ================= */
    const standWH = (parent, f, cx, by, w, h) => { const g = T.el('g', { filter: 'url(#pp)', 'pointer-events': 'none' }, parent); sprite(T, g, f, cx - w / 2, by - h, w, h); return g; };
    const SLH = 74;                           // 샌드위치 빵 조각 높이(폭 ≈ 158)
    const PZH = 120, PKH = 110;               // 피자 반죽·팬케이크 높이
    const PLATE = () => [700, S.top];
    function s9() {
      return () => {
        kitchen('hen_bg_kitchen'); setView();
        table(250, 400); S.top = table(650, 400);
        const [px] = PLATE();
        S.dish = T.el('g', {}, S.mid);
        S.base = T.el('g', {}, S.dish);
        put(T, hen, 830, behind(S.top), { look: 'stand', to: 'left', s: KS });
        put(T, cat, 75, FK, { look: 'stand_help', to: 'right', s: KS });
        put(T, dog, 575, behind(S.top) - 6, { look: 'stand_help', to: 'right', s: KS });
        put(T, pig, 968, behind(S.top) + 10, { look: 'stand_help', to: 'left', s: KS });
        T.world.appendChild(S.mid);
        chicksAt([560, 600, 790], S.top + 6, { to: 'right', s: KS }); chicks[2].turn('left');
        T.world.appendChild(cat.pos);
        /* 재료 칸: 가로 = 왼쪽 탁자 위 네 칸. 세로 = 묻는 암탉·접시와 한 화면에 들어오게 오른쪽 위 한 줄(인물 머리 위, 2026-12-08) */
        S.cellsG = T.el('g', {}, T.world);
        const pos = P ? [[560, 53], [665, 53], [770, 53], [875, 53]] :
           [[115, S.top - 50], [235, S.top - 50], [355, S.top - 50], [475, S.top - 50]];
        S.cells = D.cells.map((id, i) => cell(S.cellsG, id, pos[i][0], pos[i][1], 104, 100));
        if (DISH !== 'pancake') stand(T, S.base, 'hen_prop_plate', px, S.top + 10, 30 * KP);
        if (DISH === 'sandwich') stand(T, S.base, 'hen_prop_bread_slice', px, S.top - 2, SLH);
        if (DISH === 'pizza') stand(T, S.base, 'hen_prop_pizza_dough', px, S.top - 2, PZH);
        if (DISH === 'pancake') { S.bowlD = stand(T, S.base, 'hen_prop_bowl_dough', px, S.top + 6, 70 * KP); }
        see([hen, [px - 80, px + 80]], [dog], 0);
      };
    }
    async function p9() {
      const [px] = PLATE();
      let stackY = S.top - 2 - SLH * .5;   // 샌드위치 빵 윗면(가운데)
      const LAYW = 160;
      const addLayer = (id) => {
        const f = LAYER[DISH][id]; if (!f) return;
        if (DISH === 'sandwich') { const h = LAYW / ASP[f] * .55; standWH(S.dish, f, px, stackY + h * .5, LAYW, h); stackY -= h * .42; }   // 얹힌 층은 옆에서 본 것처럼 납작하게
        else if (DISH === 'pizza') { const g = stand(T, S.dish, f, px, S.top - 2, PZH); g.dataset.layer = id; }
        else if (DISH === 'pancake') {
          if (id === 'honey') { S.base.innerHTML = ''; stand(T, S.base, 'hen_prop_pancake_layer_honey', px, S.top + 8, PKH * ASP.hen_prop_pancake_stack / ASP.hen_prop_pancake_layer_honey); }   // 꿀이 흐르는 팬케이크(과일 층은 그 위에 그대로)
          else { const w = 120, h = w / ASP[f], g = stand(T, S.dish, f, px + (id === 'banana' ? 14 : -14), S.panTop + h * (id === 'banana' ? .75 : .35), h); g.dataset.layer = id; }
        }
      };
      /* 팬케이크: 먼저 반죽(밀가루·우유·달걀) → 팬에 지글 → 두 장 쌓임 */
      if (DISH === 'pancake') {
        hen.look('knead', 'left');
        await say('I0_pancake');
        hen.look('place', 'left'); cue('pop', .4);
        await say('I_egg');
        await word('egg', px, S.top - 130);
        hen.look('knead', 'left'); const kn = setInterval(() => cue('marimba_1', .3), 500); await sleep(1200); clearInterval(kn);
        S.base.innerHTML = ''; stand(T, S.base, 'hen_prop_fry_pan', px, S.top + 4, 52);
        cue('steam_hiss', .4) || cue('fire_crackle', .4);
        await say('I0b_pancake');
        S.base.innerHTML = ''; stand(T, S.base, 'hen_prop_pancake_stack', px, S.top + 8, PKH); S.panTop = S.top + 8 - PKH * .72;
        cue('pop_appear', .5) || cue('pop', .5);
      }
      if (DISH === 'pizza') { hen.look('knead', 'left'); await say('I0_pizza'); }
      hen.look('ask', 'left');
      see([hen], [dog, pig], 900);
      await say('I1_' + DISH);
      FRS.forEach(f => f.look('stand_help'));
      if (isP() && !RD) { await see([cat], [dog], 1100); await sleep(500); }   // 세로: '얘들아' 하고 부른 친구들(왼쪽 끝 고양이까지) 차례로 보여 준다
      const wrongSay = DISH === 'pizza' ? { strawberry: 'I_nostraw' } : DISH === 'pancake' ? { tomato: 'I_notomato' } : null;
      let left = S.cells.slice();
      for (const id of D.ask) {
        hen.look('ask', 'left');
        see([hen, cellSpan(left)], null, 1000);   // 누르기 직전: 묻는 암탉과 재료 칸
        const c = await find(left, id, wrongSay);
        left = left.filter(x => x !== c);
        c.el.style.visibility = 'hidden';
        chicks.forEach((k, i) => setTimeout(() => k.hop(8, 240), i * 80));
        await fly(ING(id), c.cx, c.cy, px, S.top - 30, 70);
        hen.look('place', 'left');
        cue('pop', .4 + D.ask.indexOf(id) * .1); addLayer(id);
        if (DISH === 'pancake' && id === 'honey') { cue('slide_down', .4); await say('I_honeydrip'); }
        await word(id, px, S.top - 150);
      }
      /* 남은 칸 */
      const rest = left[0];
      if (DISH === 'sandwich') {
        rest.el.style.visibility = 'hidden'; hen.look('happy');
        await say('I_egg');
        hen.look('place', 'left'); await fly(ING('egg'), rest.cx, rest.cy, px, S.top - 30, 70); cue('pop', .7); addLayer('egg');
        await word('egg', px, S.top - 150);
        await say('I_top');
        await fly('hen_prop_bread_slice', hen.x - 40, hen.y - 120, px, stackY, 110);
        stand(T, S.dish, 'hen_prop_bread_slice', px, stackY + SLH * .55, SLH); cue('pop', .8);
        await word('bread', px, S.top - 170);
      } else {
        const who = DISH === 'pizza' ? cat : dog;
        see([who], null, 1000); who.hop(12, 300);
        rest.el.animate([{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(30px)' }], { duration: 500, fill: 'forwards' });
        cue('giggle_xylo', .4) || cue('pop', .4);
        await say(DISH === 'pizza' ? 'I_nextstraw' : 'I_nexttomato');
      }
      if (DISH === 'pizza') {   // 오븐에 넣고 띵
        hen.look('stand', 'right');
        see([hen, [px - 80, px + 80]], null, 1000);
        await say('E8');
        S.dish.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' });
        cue('door', .4); await sleep(1300); cue('bell', .6) || cue('ding', .6);
        S.dish.getAnimations().forEach(a => a.cancel());
        [...S.dish.children].forEach(n => { if (n !== S.base) n.remove(); });
        S.base.innerHTML = ''; stand(T, S.base, 'hen_prop_plate', px, S.top + 10, 30 * KP); stand(T, S.base, 'hen_prop_pizza_whole', px, S.top - 2, PZH);
      }
      hen.look('happy'); chicksLook('hop'); chicksHop(); FRS.forEach(f => f.hop(12, 300));
      cue('cymbal', .3); cue('chime_up', .5);
      see([hen, [px - 80, px + 80]], [dog, pig, ...chicks], 1000);
      await say('I_done_' + DISH);
      await cutPic(D.cut);
      await word(DISH, px, S.top - 170);
      chicksLook('stand', 'right');
      await sleep(300);
    }

    /* ================= 10. 다 같이 냠냠 ================= */
    function s10() {
      return () => {
        yard(); setView();
        const tw = 520, tx = 730, th = tw / ASP.hen_prop_table_long;
        S.tableTop = FL + 6 - th * .92;
        /* 2026-11-02 그림-대사 맞춤: 암탉도 식탁 왼쪽 끝에 둘러앉는다(식탁 뒤, 접시·우유 컵), 병아리는 식탁 왼쪽 옆. 친구들은 그만큼 오른쪽으로 */
        put(T, hen, 525, S.tableTop + 30, { look: 'stand', to: 'right' });
        put(T, cat, 650, S.tableTop + 34, { look: 'eat', to: 'left' }); cat.hold(D.piece, 48);
        put(T, dog, 780, S.tableTop + 40, { look: 'eat', to: 'left' }); dog.hold(D.piece, 48);
        put(T, pig, 905, S.tableTop + 52, { look: 'eat', to: 'left' }); pig.hold(D.piece, 48);
        S.tab = stand(T, T.world, 'hen_prop_table_long', tx, FL + 6, th);
        S.onTab = T.el('g', {}, T.world);
        [665, 785, 900].forEach(x => { stand(T, S.onTab, 'hen_prop_plate', x, S.tableTop + 14, 24); stand(T, S.onTab, 'hen_prop_cup', x + 38, S.tableTop + 10, 34); });
        stand(T, S.onTab, 'hen_prop_plate', hen.x + 10, S.tableTop + 14, 24); /* 암탉 접시 — 컵은 우유를 따를 때 놓는다 */
        chicksAt([440, 400, 360], FL + 36, { look: 'stand', to: 'right' });
        fg('hen_fg_flower_bush', 0, 590, 150);
        see([hen, ...chicks], [cat], 0);
      };
    }
    async function p10() {
      await say('J1');
      /* 우유: 따르는 자세(우유병 그림 포함) + 컵 */
      hen.look('pour', 'right'); cue(['water_pour_1', 'water_drip'], .4);
      see([hen, [hen.x, hen.x + hen.w * .45 + 30]], [cat], 800);
      stand(T, T.world, 'hen_prop_cup', hen.x + hen.w * .45, S.tableTop + 10, 34); /* 식탁 위 암탉 컵에 따른다(식탁 앞에 놓여 줄기 끝을 받는다) */
      await say('J2');
      await word('milk', hen.x + 20, hen.y - 230);
      hen.look('stand', 'right');
      const nom = (a, k, prev) => { see([a], [prev], 900); a.hop(8, 260); cue(['chomp', 'chomp_2'], .35); return say(k); };   // 말하는 친구 쪽으로 차례로
      await nom(cat, 'J3', hen); await nom(dog, 'J4', cat); await nom(pig, 'J5', dog);
      see([hen, cat], [dog, ...chicks], 1300);
      bgm('feast');   // 냠냠 뒤 ~ 인사 톡 (끝 교훈 줄 J6 은 2026-12-08 뺌, 사용자: 교훈 줄 어색)
      /* 인사 톡: 암탉(투명 상자) */
      const hz = hitZone(T, T.world, hen.x, hen.y - 85, H(140), H(190)); hz.style.pointerEvents = 'all';
      see([hen], [cat], 700);   // 누르기 직전
      const hb = bob(hz);
      T.world.appendChild(hz);
      await T.ask(line('J7'), () => T.tap(hz, { prompt: line('J7') }));
      hb.cancel(); hz.remove();
      hen.look('wave'); cue('animals/rooster', .5);
      T.confetti(); finaleMusic();
      ALL.forEach((a, i) => { if (shown(a)) setTimeout(() => a.hop(20, 380), i * 70); });
      see([hen, cat], [dog, pig], 1000);
      await say('J8');
      await sleep(1500);
      await finaleWait();
    }

    /* ================= 차례대로 ================= */
    const SC = [[1, '누가 심어 줄래?', 'hen_bg_yard', s1, p1], [2, '씨를 심고 물을 줘요', 'hen_bg_field', s2, p2], [3, '누가 베어 줄래?', 'hen_bg_field_gold', s3, p3],
      [4, '방앗간 — 밀가루!', 'hen_bg_mill', s4, p4], [5, '누가 빵을 만들어 줄래?', 'hen_bg_kitchen', s5, p5], [6, '빵이 구워져요', 'hen_bg_kitchen_lb', s6, p6],
      [7, '누가 먹어 줄래?', 'hen_bg_kitchen_lb', s7, p7], [8, '다음 날 아침 — 우리도 할게!', 'hen_bg_yard_morning', s8, p8],
      [9, { sandwich: '다 같이 샌드위치', pizza: '다 같이 피자', pancake: '다 같이 팬케이크' }[DISH], 'hen_bg_kitchen', s9, p9], [10, '다 같이 냠냠', 'hen_bg_yard', s10, p10]];
    /* ================= 읽어 주기 (docs/READ_MODE.md · read_script_el.json) =================
       조작(톡·찾기·카드 고르기)은 모두 빼고 같은 그림 위에서 이야기만 읽는다. 장면 차리기는 놀이판의 s1~s10 을 그대로 부르고,
       찾기·카드는 저절로 이뤄지게 한다. 두 번째 요리는 판마다 무작위(window.__READ.chosen[0], ?mix=pizza 로 고정).
       배경에서 도는 일(씨 심기·밀 베기·냄새 선 등)은 verb 가 Promise 를 돌려주지 않고 시작만 한다. 장면이 바뀌면 tok 를 올려 멈춘다 */
    if (T.reading()) {
      const inst = () => T.readInstant();
      let tok = 0, rs = { iv: [] };
      const every = (fn, ms) => { const i = setInterval(fn, ms); rs.iv.push(i); return i; };
      const stopAll = () => { rs.iv.forEach(clearInterval); rs = { iv: [] }; };
      const actor = a => (cmd, k, d) => {
        if (cmd === 'look') a.look(k, d || a.want);
        else if (cmd === 'turn') a.turn(k);
        else if (cmd === 'hop') { if (!inst()) a.hop(10, 300); }
        return null;
      };
      const R = {
        set(n) {
          tok++; stopAll();
          const ch = window.__READ && window.__READ.chosen && window.__READ.chosen[0];
          if (ch && DISHES[ch]) { DISH = ch; D = DISHES[ch]; }
          ALL.forEach(a => { try { a.hold(null); a.pos.getAnimations().forEach(x => x.cancel()); } catch (e) { /* */ } });
          if (+n === 1) return SC[0][3]().then(f => f());   // 1장 차리기만 async
          SC[+n - 1][3]()();
          return null;
        },
        hen: actor(hen), cat: actor(cat), dog: actor(dog), pig: actor(pig),
        chicks(cmd, k, d) { if (cmd === 'look') chicksLook(k, d); else if (cmd === 'hop' && !inst()) chicksHop(); return null; },
        friends(cmd, k) { if (cmd === 'hop') { if (!inst()) FRS.forEach(f => f.hop(6, 260)); } else if (cmd === 'turn') FRS.forEach(f => f.turn(k)); return null; },
        cue(n, v) { if (!inst()) cue(n.replace('~', '/'), +v || .4); return null; },
        bgm(k) { bgm(k === 'off' ? null : k); return null; },
        word(k) { if (inst()) return null; return word(k, hen.x, hen.y - 230); },
        cut(id) { if (inst()) return null; return cutPic(id); },
        /* 2장 */
        field(cmd) {
          if (inst()) return null;
          const t = tok;
          if (cmd === 'sack') { if (S.sack) S.sack.style.display = 'none'; hen.look('hold_sack', 'right'); cue('drum', .4) || cue('knock', .4); }
          else if (cmd === 'sow') {
            hen.look('sow', 'right');
            const xs = ROW(); rs.plants = [];
            const walk = hen.move(xs[xs.length - 1] + 40, hen.y, 3600, 'linear');
            see([[xs[xs.length - 1] - 50, xs[xs.length - 1] + 130]], null, 3600);
            rs.sowP = (async () => {
              for (const x of xs) {
                await sleep(3600 / xs.length); if (t !== tok) return;
                cue('dig_soil_1', .3) || cue('pop', .3);
                const g = T.el('g', {}, S.plants); rs.plants.push({ x, g });
                stand(T, g, 'hen_prop_sprout', x, ROWY);
                g.animate([{ transform: 'scale(1,0)', transformOrigin: `${x}px ${ROWY}px` }, { transform: 'scale(1,1)', transformOrigin: `${x}px ${ROWY}px` }], 300);
              }
              await walk;
            })();
          } else if (cmd === 'water') {
            return (async () => {
              await rs.sowP; if (t !== tok) return;
              hen.look('water', 'left'); cue(['water_pour_1', 'water_drip'], .45);
              see([[150, 370]], null, 2400);
              await hen.move(260, hen.y, 2400, 'linear'); if (t !== tok) return;
              await word('water', hen.x - 70, hen.y - 210);
              hen.look('stand', 'right');
            })();
          } else if (cmd === 'grow') {
            sunPatch();
            const sun = T.el('g', { 'pointer-events': 'none' }, T.bg); stand(T, sun, 'hen_prop_sun', 0, 0, 96);
            const dusk = T.el('rect', { x: -60, y: -40, width: 1120, height: 650, fill: '#F4A261', opacity: 0, 'pointer-events': 'none' }, T.bg);
            see([[ROW()[0] - 64, ROW()[ROW().length - 1] + 64]], null, 1400);
            cue(['shimmer', 'chime_up'], .35);
            sun.animate([{ transform: 'translate(74px,77px)' }, { transform: 'translate(500px,30px)', offset: .5 }, { transform: 'translate(1010px,160px)' }], { duration: 3600, easing: 'ease-in-out', fill: 'forwards' });
            dusk.animate([{ opacity: 0 }, { opacity: 0 }, { opacity: .38 }, { opacity: 0 }], { duration: 4200, fill: 'forwards' });
            const gw = f => { cue('slide_up', .4); (rs.plants || []).forEach(p => { p.g.innerHTML = ''; stand(T, p.g, f, p.x, ROWY); p.g.animate([{ transform: 'scale(1,.6)', transformOrigin: `${p.x}px ${ROWY}px` }, { transform: 'scale(1,1)', transformOrigin: `${p.x}px ${ROWY}px` }], 420); }); };
            (async () => {
              await sleep(1800); if (t !== tok) return; gw('hen_prop_wheat_young');
              await sleep(1800); if (t !== tok) return; gw('hen_prop_wheat_gold');
              sun.animate([{ transform: 'translate(-80px,120px)' }, { transform: 'translate(74px,77px)' }], { duration: 900, fill: 'forwards' });
            })();
          }
          return null;
        },
        /* 3장: 밀 베기는 이야기 줄과 함께 시작하고, 다음 줄 앞에서 끝낸다 */
        reap(cmd) {
          if (inst()) return null;
          const t = tok;
          if (cmd === 'start') {
            hen.look('cut', 'right');
            rs.reapP = (async () => {
              for (const p of S.plants) {
                see([[p.x - 165, p.x + 70]], null, 600, { skip: [hen] });
                await hen.move(p.x - 70, hen.y, 600, 'ease-in-out'); if (t !== tok) return;
                cue(['chop', 'swish'], .45);
                p.g.remove(); p.g = stand(T, T.world, 'hen_prop_wheat_cut', p.x + 10, FL - 12);
                T.world.appendChild(hen.pos);
                await sleep(350);
              }
            })();
            return null;
          }
          return (async () => {
            await rs.reapP; if (t !== tok) return;
            S.plants.forEach(p => p.g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards' }));
            const bx = S.plants[0].x + 40;
            const bundle = stand(T, T.world, 'hen_prop_wheat_bundle', bx, FL - 4);
            bundle.animate([{ transform: 'translateY(-30px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], 400);
            T.world.appendChild(hen.pos); chicks.forEach(c => T.world.appendChild(c.pos));
            cue('rattle', .4); hen.look('happy'); chicksLook('hop'); chicksHop();
            const hU = union([...chicks, hen]);   // 놀이판과 같이(2026-12-09): 폰 세로는 암탉을 화면 밖으로 다 빼고 울타리 뒤 강아지 쪽으로
            if (isP() && hU && T.viewWidth() < hU[1] - hU[0] + 12) see([...chicks, [bx - 60, bx + 60]], [[dog.x - 70, dog.x]], 1000, { skip: [dog] });
            else see([...chicks, [bx - 70, bx + 70]], [hen], 1000);
          })();
        },
        /* 4장 방앗간 */
        mill(cmd) {
          if (cmd === 'walk') {
            const path = [[760, 400, .85], [560, 335, .68], [380, 280, .55], [255, 222, .42]];
            if (inst()) { const [x, y, s] = path[path.length - 1]; hen.setScale(s); hen.place(x, y); see([[110, 330], hen], null, 0); return null; }
            const t = tok;
            return (async () => {
              const steps = every(() => cue('step_grass', .25), 420);
              for (const [x, y, s] of path) {
                if (t !== tok) return;
                see([[x - 130, x + 130]], null, 1000, { skip: [hen] });
                const sc = hen.scale;
                await hen.pos.animate([{ transform: tfm(hen.x, hen.y, hen.flip, sc) }, { transform: tfm(x, y, hen.flip, s) }], { duration: 1000, easing: 'linear' }).finished;
                hen.setScale(s); hen.place(x, y);
              }
              clearInterval(steps);
            })();
          }
          if (inst()) return null;
          if (cmd === 'grind') {
            S.spin.updatePlaybackRate(4); cue(['el_mill_grind', 'drum'], .6);
            every(() => cue(['knock', 'drum'], .3), 600); every(() => cue('el_mill_grind', .5), 2300); // 맷돌 가는 소리(2026-11-21 녹음)
            hen.look('stand', 'right');
            see([[110, 330], hen], null, 800);
            S.bin = T.el('g', { 'pointer-events': 'none' }, T.world);
            stand(T, S.bin, 'hen_prop_flour_bin_empty', MILL.door[0] + 46, MILL.door[1] + 6, 46);
          } else if (cmd === 'flour') {
            rs.iv.forEach(clearInterval); rs.iv = []; cue('rattle', .5);
            if (S.bin) { S.bin.innerHTML = ''; stand(T, S.bin, 'hen_prop_flour_bin', MILL.door[0] + 46, MILL.door[1] + 6, 50); }
            S.spin.updatePlaybackRate(1);
            return word('flour', MILL.door[0] + 46, MILL.door[1] - 80);
          }
          return null;
        },
        /* 5장 부엌: 반죽 */
        k5(cmd) {
          if (inst()) return null;
          const t = tok;
          if (cmd === 'pass') {
            [[pig, 470], [dog, 360], [cat, 260]].forEach(([a, x]) => winPut(a, x + 150, 'run', 'right', .68));
            rs.passP = Promise.all(FRS.map(a => a.move(a.x + 420, a.y, 5200, 'linear')));
            see([hen], [[WIN.x0, WIN.x1]], 900);
          } else if (cmd === 'passEnd') {
            return (async () => { await rs.passP; if (t !== tok) return; FRS.forEach(hide); chicksLook('stand', 'left'); hen.look('ask', 'left'); see([hen, cellSpan(S.cells)], null, 900); })();
          } else if (cmd === 'bring') {
            return (async () => {
              hen.look('ask', 'left');
              for (const id of ['flour', 'water']) {
                const c = S.cells.find(x => x.id === id); c.el.style.visibility = 'hidden';
                await fly(ING(id), c.cx, c.cy, BOWLX(), S.top - 20, 74); if (t !== tok) return;
                if (id === 'flour') { cue('rattle', .5); S.bowl0.style.display = 'none'; S.bowl.style.display = ''; } else cue(['water_pour_1', 'water_drip'], .5);
                await word(id, BOWLX(), S.top - 120); if (t !== tok) return;
              }
            })();
          } else if (cmd === 'knead') {
            hen.move(BOWLX() + 40, hen.y, 500); S.bowl.style.display = 'none';
            hen.look('knead', 'left'); hen.place(hen.x, S.top + 6 + hen.h * hen.scale * .08);
            every(() => { hen.body.animate([{ transform: 'scale(1,1)' }, { transform: 'scale(1.03,.97)' }, { transform: 'scale(1,1)' }], 400); cue('marimba_1', .3); }, 520);
          } else if (cmd === 'butter') {
            rs.iv.forEach(clearInterval); rs.iv = [];
            const bc = S.cells.find(x => x.id === 'butter'); if (bc) bc.el.style.visibility = 'hidden';
            S.tin = stand(T, S.mid, 'hen_prop_tin', BOWLX() - 70, S.top + 8, 40 * KP);
            hen.look('butter', 'left'); cue('swish', .4);
          } else if (cmd === 'butterWord') {
            return word('butter', hen.x - 60, S.top - 150).then(() => hen.look('stand', 'right'));
          } else if (cmd === 'oven') {
            see([[760, 1000]], [hen], 900);
            return (async () => {
              if (S.oven) { const [ox, oy] = ovenWin(); S.tin.remove(); await fly('hen_prop_tin', BOWLX() - 70, S.top - 10, ox, oy, 60); cue('door', .5) || cue('knock', .5); cue('fire_crackle', .4); }
              else { S.tin.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }); cue('door', .5); }
            })();
          }
          return null;
        },
        /* 6장 오븐 */
        k6(cmd) {
          if (inst()) return null;
          const t = tok;
          if (cmd === 'glow') {
            const [ox, oy] = ovenWin();
            const gl = glow(T, S.mid, ox, oy, 150, '#F2B366', .9); S.mid.insertBefore(gl, S.mid.firstChild);
            gl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1200, fill: 'forwards' });
            rs.gl2 = glow(T, T.fx, ox, oy, 60, '#FBF3D5', .75); rs.gl2.animate([{ opacity: .6 }, { opacity: 1 }, { opacity: .6 }], { duration: 1600, iterations: Infinity });
            cue('fire_crackle', .3); cue('shimmer', .35);
            see([[750, 990]], [hen], 1000);
          } else if (cmd === 'open') {
            return (async () => {
              cue('bell', .6) || cue('ding', .6);
              oven(...S.ovenAt.slice(0, 2), true, S.ovenAt[2]); T.world.appendChild(hen.pos); chicks.forEach(c => T.world.appendChild(c.pos));
              await cutPic('hen_cut_oven'); if (t !== tok) return;
              if (rs.gl2) rs.gl2.remove();
              see([[hen.x - 30 - 90, hen.x - 30 + 90]], chicks, 0);
              hen.look('bread'); hen.move(hen.x - 30, FK + 4, 400); cue('harp_gliss', .5); cue('chime_up', .4);
              chicksLook('hop', 'right'); chicksHop();
            })();
          } else if (cmd === 'smell') {
            const sm = rs.sm = T.el('g', { 'pointer-events': 'none' }, T.fx);
            [0, 1, 2].forEach(i => { const g = T.el('g', {}, sm); stand(T, g, 'hen_prop_smell', 0, 0, 100); g.animate([{ transform: `translate(${hen.x - 20 + i * 30}px,${hen.y - 170}px)`, opacity: 0 }, { opacity: .95, offset: .3 }, { transform: `translate(${720 + i * 50}px,${120}px)`, opacity: 0 }], { duration: 2600, delay: i * 500, iterations: 2 }); });
            cue('harp_gliss_2', .35);
            winPut(cat, 670, 'sniff', 'left', .78); winPut(dog, 790, 'sniff', 'left', .72); winPut(pig, 895, 'sniff', 'left', .6);
            FRS.forEach(f => { f.pos.animate([{ opacity: 0 }, { opacity: 1 }], 600); });
            see(FRS, [hen], 1200);
            every(() => { FRS.forEach((f, i) => setTimeout(() => f.hop(6, 240), i * 120)); cue('toot_kazoo', .2); }, 900);
          } else if (cmd === 'smellEnd') { rs.iv.forEach(clearInterval); rs.iv = []; if (rs.sm) rs.sm.remove(); }
          return null;
        },
        /* 7장 */
        k7(cmd) {
          if (inst()) return null;
          if (cmd === 'eat') {
            S.bread.remove(); S.bread = stand(T, S.food, 'hen_prop_bread', 580, S.top - 2, 48 * KP);
            hen.look('eat', 'right'); hen.hold('hen_prop_bread', 40);
            chicksLook('eat'); chicks[0].turn('right'); chicks[1].turn('left'); chicks[2].turn('left');
            see([hen, chicks[0], [540, 620]], [chicks[1], chicks[2]], 900);
            every(() => cue(['chomp', 'marimba_2'], .3), 700);
          } else if (cmd === 'eatEnd') { rs.iv.forEach(clearInterval); rs.iv = []; return cutPic('hen_cut_eat'); }
          else if (cmd === 'shy') {
            [[cat, 'sit'], [dog, 'sit'], [pig, 'stand']].forEach(([a, k]) => { a.look(k, 'left'); a.place(a.x, a.y + 14); });
            cue('whistle_down', .3);
            see(FRS, null, 900);
          } else if (cmd === 'shyEnd') hen.hold(null);
          return null;
        },
        /* 8장 다음 날 아침 */
        k8(cmd, a1) {
          if (inst()) return null;
          const t = tok;
          if (cmd === 'run') {
            cue('animals/rooster', .45); cue('birds_chirp_1', .3);
            const stops = [500, 655, 825];
            const runners = rs.runners = [[dog, D.bring[0]], [cat, D.bring[1]], [pig, D.bring[2]]];
            runners.forEach(([a, ing], i) => { put(T, a, 1100 + i * 120, FL, { look: 'run', to: 'left' }); a.hold(ING(ing), 54); });
            const steps = setInterval(() => cue('step_grass', .3), 260);
            see([[stops[0] - 80, stops[0] + 80]], [hen, [stops[1], stops[2] + 100]], 1700);
            return Promise.all(runners.map(([a], i) => sleep(i * 300).then(() => a.move(stops[i], FL, 1700, 'ease-out')))).then(() => { clearInterval(steps); hen.look('stand', 'right'); });
          }
          if (cmd === 'hopWord') {
            const [a, ing] = rs.runners[+a1];
            see([a], [+a1 ? rs.runners[+a1 - 1][0] : hen], 800);
            a.hop(10, 280);
            const [ix, iy] = a.holdAt();
            return word(ing, ix, iy - 70);
          }
          if (cmd === 'sit') { rs.runners.forEach(([a]) => a.hold(null)); dog.look('sit', 'left'); cat.look('sit', 'left'); pig.look('stand', 'left'); }
          else if (cmd === 'cards') {
            const order = ['hen_prop_card_seed', 'hen_prop_card_wheat', 'hen_prop_card_flour', D.card];
            const CW = 84, CH = 112;
            const slotXY = i => (NARROW ? [200 + i * 96, 150] : [290 + i * 112, 205]);
            cast([[dog, 750, FL, { look: 'sit', to: 'left' }], [pig, 950, FL + 14, { look: 'mud', to: 'left' }], [cat, 850, FL + 4, { look: 'sit', to: 'left' }]]); put(T, hen, 175, FL, { look: 'point', to: 'right' }); chicksAt([235, 120, 75], FL + 30, { to: 'right' });
            see([hen, ...chicks, [slotXY(0)[0] - CW / 2 - 4, slotXY(3)[0] + CW / 2 + 4]], null, 700);
            const slots = T.el('g', { 'pointer-events': 'none' }, T.fx);
            [0, 1, 2, 3].forEach(i => { const [x, y] = slotXY(i); pic(T, T.el('g', { filter: 'url(#pp)' }, slots), 'hen_prop_card_slot', x, y, CW + 4, CH + 4); });
            cue('paper_turn', .5);
            rs.cards = [];
            return (async () => {
              for (let i = 0; i < 4; i++) {
                if (t !== tok) return;
                const [x, y] = slotXY(i), g = T.el('g', { 'pointer-events': 'none' }, T.fx), pg = T.el('g', { filter: 'url(#pp)' }, g);
                pic(T, pg, order[i], x, y, CW, CH);
                g.style.transformBox = 'fill-box'; g.style.transformOrigin = 'center';
                g.animate([{ transform: 'translateY(-30px) scale(.6)', opacity: 0 }, { transform: 'translateY(0) scale(1)', opacity: 1 }], 400);
                rs.cards.push(g); cue('paper_down', .4) || cue('ding_glock', .4);
                await sleep(650);
              }
            })();
          } else if (cmd === 'bounce') {
            (async () => { for (let i = 0; i < 4; i++) { if (t !== tok) return; const c = rs.cards && rs.cards[i]; if (c) c.animate([{ translate: '0 0' }, { translate: '0 -12px' }, { translate: '0 0' }], 420); cue('marimba_' + (i + 1), .4); await sleep(560); } })();
          }
          return null;
        },
        /* 9장 두 번째 요리 */
        k9(cmd, id) {
          const px = PLATE()[0];
          if (cmd === 'init') { rs.stackY = S.top - 2 - SLH * .5; return null; }
          if (inst()) return null;
          const t = tok;
          const LAYW = 160;
          const addLayer = (lid) => {
            const f = LAYER[DISH][lid]; if (!f) return;
            if (DISH === 'sandwich') { const h = LAYW / ASP[f] * .55; standWH(S.dish, f, px, rs.stackY + h * .5, LAYW, h); rs.stackY -= h * .42; }
            else if (DISH === 'pizza') { const g = stand(T, S.dish, f, px, S.top - 2, PZH); g.dataset.layer = lid; }
            else if (DISH === 'pancake') {
              if (lid === 'honey') { S.base.innerHTML = ''; stand(T, S.base, 'hen_prop_pancake_layer_honey', px, S.top + 8, PKH * ASP.hen_prop_pancake_stack / ASP.hen_prop_pancake_layer_honey); }
              else { const w = 120, h = w / ASP[f], g = stand(T, S.dish, f, px + (lid === 'banana' ? 14 : -14), S.panTop + h * (lid === 'banana' ? .75 : .35), h); g.dataset.layer = lid; }
            }
          };
          if (cmd === 'add') {
            return (async () => {
              const c = S.cells.find(x => x.id === id); if (c) c.el.style.visibility = 'hidden';
              see([hen, [px - 80, px + 80]], null, 800);
              chicks.forEach((k, i) => setTimeout(() => k.hop(8, 240), i * 80));
              await fly(ING(id), c ? c.cx : hen.x, c ? c.cy : hen.y - 100, px, S.top - 30, 70); if (t !== tok) return;
              hen.look('place', 'left'); cue('pop', .5); addLayer(id);
              if (DISH === 'pancake' && id === 'honey') cue('slide_down', .4);
            })();
          }
          if (cmd === 'word') return word(id, px, S.top - (id === 'bread' ? 170 : 150));
          if (cmd === 'eggword') { hen.look('place', 'left'); cue('pop', .4); return word('egg', px, S.top - 130); }
          if (cmd === 'knead') { hen.look('knead', 'left'); every(() => cue('marimba_1', .3), 500); }
          else if (cmd === 'pan') { rs.iv.forEach(clearInterval); rs.iv = []; S.base.innerHTML = ''; stand(T, S.base, 'hen_prop_fry_pan', px, S.top + 4, 52); cue('steam_hiss', .4) || cue('fire_crackle', .4); }
          else if (cmd === 'stack') { S.base.innerHTML = ''; stand(T, S.base, 'hen_prop_pancake_stack', px, S.top + 8, PKH); S.panTop = S.top + 8 - PKH * .72; cue('pop_appear', .5) || cue('pop', .5); }
          else if (cmd === 'top') {
            return (async () => {
              await fly('hen_prop_bread_slice', hen.x - 40, hen.y - 120, px, rs.stackY, 110); if (t !== tok) return;
              stand(T, S.dish, 'hen_prop_bread_slice', px, rs.stackY + SLH * .55, SLH); cue('pop', .8);
            })();
          } else if (cmd === 'rest') {
            const rest = S.cells.find(x => x.el.style.visibility !== 'hidden' && !D.ask.includes(x.id));
            see([DISH === 'pizza' ? cat : dog], null, 1000); (DISH === 'pizza' ? cat : dog).hop(12, 300);
            if (rest) rest.el.animate([{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(30px)' }], { duration: 500, fill: 'forwards' });
            cue('giggle_xylo', .4) || cue('pop', .4);
          } else if (cmd === 'oven') {
            see([hen, [px - 80, px + 80]], null, 1000);
            return (async () => {
              S.dish.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' });
              cue('door', .4); await sleep(1300); if (t !== tok) return; cue('bell', .6) || cue('ding', .6);
              S.dish.getAnimations().forEach(a => a.cancel());
              [...S.dish.children].forEach(n => { if (n !== S.base) n.remove(); });
              S.base.innerHTML = ''; stand(T, S.base, 'hen_prop_plate', px, S.top + 10, 30 * KP); stand(T, S.base, 'hen_prop_pizza_whole', px, S.top - 2, PZH);
            })();
          } else if (cmd === 'done') {
            hen.look('happy'); chicksLook('hop'); chicksHop(); FRS.forEach(f => f.hop(12, 300));
            cue('cymbal', .3); cue('chime_up', .5);
            see([hen, [px - 80, px + 80]], [dog, pig, ...chicks], 1000);
          }
          return null;
        },
        /* 10장 */
        k10(cmd, a1) {
          if (inst()) return null;
          if (cmd === 'pour') { see([hen, [hen.x, hen.x + hen.w * .45 + 30]], [cat], 800); hen.look('pour', 'right'); cue(['water_pour_1', 'water_drip'], .4); rs.cup = stand(T, T.world, 'hen_prop_cup', hen.x + hen.w * .45, S.tableTop ? S.tableTop + 10 : FL + 10, 34); }
          else if (cmd === 'pourEnd') { hen.look('stand', 'right'); } /* 컵은 식탁 위에 그대로 */
          else if (cmd === 'nom') { const a = { cat, dog, pig }[a1]; see([a], [{ cat: hen, dog: cat, pig: dog }[a1]], 900); a.hop(8, 260); cue(['chomp', 'chomp_2'], .35); }
          else if (cmd === 'finale') {
            bgm(null);
            hen.look('wave'); cue('animals/rooster', .5);
            T.confetti(); finaleMusic();
            ALL.forEach((a, i) => { if (shown(a)) setTimeout(() => a.hop(20, 380), i * 70); });
            see([hen, cat], [dog, pig], 1000);
          }
          return null;
        },
        settle() { stopAll(); return null; },
      };
      const en = (() => { try { return typeof englishOn === 'function' && englishOn(); } catch (e) { return false; } })();
      const getJ = f => fetch(f, { cache: 'no-cache' }).then(r => (r.ok ? r.json() : null)).catch(() => null);
      const sc = (en && await getJ('read_script_en.json')) || await getJ('read_script_el.json');
      let list = null, idx = 0;
      const RW = Object.create(T);
      RW.say = (t, o) => { spkSee(t); return T.say(t, o); };   // 세로: 말하는 인물이 화면 밖이면 그쪽으로(엔진 readPlay 는 this 의 say 를 쓴다)
      /* 부엌이 이어지는 장면(5·6·7)은 책장을 넘기지 않고 같은 배경 위에서 잇는다 */
      RW.sceneCard = (label, change, focus) => {
        idx++;
        if (!list && sc && Array.isArray(sc.scenes)) { const ch = (window.__READ && window.__READ.chosen) || []; list = sc.scenes.filter(x => !x.variant || x.variant === ch[(x.round || 1) - 1]); }
        const nx = list && list[idx];
        const nbg = nx && nx.set != null && SC[+nx.set - 1] ? SC[+nx.set - 1][2] : null;
        if (nbg && KITCHEN.test(nbg) && KITCHEN.test(curBg) && !document.hidden) return cont(change);
        return T.sceneCard(label, change, focus);
      };
      try { const rr = await T.readPlay.call(RW, R); await finaleWait(); try { AudioFX.stopAmbient(.5); } catch (e) { /* */ } return rr; } finally { bgm(null); elOff(2); stopAll(); }
    }

    const from = Math.max(1, Math.min(10, +QS.get('from') || 1));
    window.__rh = { dish: DISH, scene: 0 };
    let first = true;
    for (const [n, label, bg, mkSet, play] of SC) {
      if (n < from) continue;
      const set = await mkSet();
      window.__rh.scene = n;
      if (first) { set(); await T.curtain(true); first = false; if (n > 1) bgm(null); } // ?from= 로 중간부터: 배경 음악만 켠다
      else await next(tr(label), bg, set);
      window.__rh.ready = n;
      await play();
    }
    window.__rh.scene = 11;
    bgm(null); elOff(2); try { AudioFX.stopAmbient(1); } catch (e) { /* */ }
    T.finale(); await sleep(1200);
    return '일할 때 같이 하면 먹을 때도 같이 먹어요.';
  }

  Tale.mount({ title: '빨간 암탉', subtitle: '', read: true, run: T => run(Tale.api) });
})();
