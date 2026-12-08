/* 크리스마스 전날 밤 — Clement C. Moore, "A Visit from St. Nicholas"(1823, 1844 판본). 기획: tales/night_before/PLAN.md (2026-11-26 확정).
   그림 접두어 nb_ (assets/v3w/nb_*.webp, 2026-11-28 post_tale.py·post_cuts.py 로 변환). 장면 12, 화자는 아빠(1인칭 '나').
   조작(모두 T.ask: 안내와 누르기를 함께 연다): 4장 창문 톡(재미) · 7장 위치말 '위' 고르기 · 9장 같은 색 찾기 ×2 · 10장 위치말 '속' 고르기(하나 누르면 넷 다 저절로) · 12장 썰매 인사 톡.
   읽어 주기: read_script_el.json / read_script_en.json 의 동사(set:n, b:이름, cut:id, music:곡) → 아래 READ_ACTS. 조작 자리는 저절로 진행한다.
   녹음 전(2026-11-28): narration_el.js 가 없으면 말풍선만 읽을 만큼 띄우고 소리 없이 넘어간다(TTS 없음). 읽어 주기도 같은 방식으로 끝까지 간다(RW.say).
   개발용 ?from=1~12 (그 장면부터).
   빛 상자 갈아 끼우기: 아래 BG_YARD / BG_SKY 한 줄만 바꾼다(2026-11-28 사용자 결정: 앞마당 빛 상자 nb_bg_yard_lb 는 합성 결과를 본 뒤 정하므로 지금은 일반 배경).
   크기(CLAUDE.md §4-1): 아빠 서기 DAD = 220 을 기준으로, 자세마다 같은 부위(아빠 = 얼굴 폭, 산타 = 앞쪽 볼 지름, 순록 = 귀 안쪽 길이)를 재서 높이를 맞췄다(HT).
   바깥(5~7, 12장)과 굴뚝 단면 거실(8, 11장)은 배경 속 집과 벽난로가 작게 그려져 있어, 그 장면의 모든 인물과 소품을 같은 비율(K)로 함께 줄인다(멀어 보이는 원근만 허용). */
(() => {
  const BG_YARD = 'nb_bg_yard';      // ← 앞마당 빛 상자가 합성 검수를 통과하면 'nb_bg_yard_lb' 로 바꾼다(5~7장)
  const BG_SKY = 'nb_bg_sky_lb';     // ← 12장 빛 상자판(검수 탈락이면 'nb_bg_sky')
  const AS = '../../assets/v3w/';
  /* 같은 이름으로 다시 그린 그림: 옛 그림이 캐시에 남지 않게(2026-11-28).
     2026-12-05: 거실 벽에 잘못 그려진 크림 원판(달처럼 보임)을 같은 벽지로 덮음(nb_bg_living), 누운·일어난 엄마·아빠 이불 왼쪽 끝의 흰 얼룩 테두리를 지움(크로마 찌꺼기) */
  const IMGV = { nb_dad_look_out: 'lo2', nb_bg_living: 'nd1', nb_mom_sleep: 'nd1', nb_dad_sleep: 'nd1', nb_dad_wake: 'nd1', nb_quilt_cover: 'q1', nb_quilt_back: 'q1', nb_cut_window_moon: 'h2' };
  const src = k => AS + k + '.webp' + (IMGV[k] ? '?v=' + IMGV[k] : '');
  const QS = (() => { try { return new URLSearchParams(location.search); } catch (e) { return new URLSearchParams(''); } })();
  const L = typeof NB_LINES !== 'undefined' ? NB_LINES : {};
  const MORAL = '모두에게 즐거운 크리스마스, 그리고 모두 포근히 잘 자요.';
  const artOK = {};

  /* ---------- 비율(ASP.txt). preload 가 실제 그림 비율로 다시 덮는다 ---------- */
  const ASP = {};
  'santa_stand_pack .7917 deer_stand .9617 mom_sleep 1.9438 kid1_sleep 1.7143 kid2_sleep 1.7208 mouse_sleep 1.115 dad_stand .4067 dad_sleep 1.875 dad_wake 1.2 dad_dash 1.0067 dad_open_window .8017 dad_look_out .4 dad_window_face .7583 dad_window_up .76 dad_turn .5267 dad_startled .4017 dad_peek .3683 dad_giggle .405 dad_relieved .3783 dad_watch_up .5283 dad_wave .5567 santa_drive .9717 santa_whistle .8233 santa_bound_down .8083 santa_land 1.055 santa_show_pack .7767 santa_laugh .78 santa_wink .8133 santa_fill 1.0633 santa_done .75 santa_finger_nose .8083 santa_rise .7817 santa_jump_sleigh .9233 santa_sleigh_wave 1.1583 deer_prance .6617 deer_run 1.425 deer_fly 1.22 deer_roof .8083 kid1_smile 1.7143 kid2_smile 1.7208 prop_sleigh 1.4917 prop_stocking_red .5883 prop_stocking_green .59 prop_stocking_blue .5883 prop_stocking_yellow .5867 prop_stocking_red_full .6117 prop_stocking_green_full .6167 prop_stocking_blue_full .6 prop_stocking_yellow_full .5867 prop_gift_a .8717 prop_gift_b .87 prop_gift_c .8717 prop_gift_d .8717 prop_shutter_l .5733 prop_shutter_r .575 prop_sash .975 prop_dream_bubble 1.1267 prop_card_cherry .765 prop_card_snowball .7667 prop_card_jelly .765 prop_marker_roof 3.7815 prop_marker_yard 3.7657 prop_marker_wall .3967 prop_marker_sock 3.75 prop_marker_shelf 3.7657 prop_marker_floor 3.7975 prop_ash_cloud 2.9412 prop_leaves 1.495 prop_snow_puff 1.1917 prop_holly 1.3383 prop_candle .7567 prop_lamb_toy 1.41 prop_harness_red 1.0983 prop_harness_green 1.0983 prop_harness_blue 1.0983 prop_harness_marigold 1.0967 prop_harness_plum 1.0983 prop_harness_persimmon 1.0533 prop_harness_lagoon 1.1017 prop_harness_pink 1.0983'
    .split(' ').reduce((k, v, i, a) => { if (i % 2) ASP['nb_' + a[i - 1]] = +v; return k; }, 0);

  /* ---------- 높이(HT, 장면 비율 K=1 기준) ----------
     아빠: 얼굴 폭(그림 px, 높이 600 그림, 누움 480) stand 136 · dash 159 · giggle 134 · look_out 127(2026-11-28 까치발 자세로 다시 그림) · peek 139 · relieved 132 · startled 139 · turn 133 · watch_up 128 · wave 130 ·
           window_face 240 · window_up 224 · sleep 206(높이 480) · wake 179. 덧문 열기(뒷모습)는 얼굴이 1/4만 보여 서기와 같게 둔다.
     산타(아빠의 0.7): 앞쪽 볼 지름(자동 측정 뒤 나란히 놓고 사진으로 고친 값) stand_pack 40 · drive 39 · whistle 40 · bound_down 40 · land 43 · show_pack 40 · laugh 40 · wink 39 · fill 40 · done 39 · finger_nose 38 · rise 38 · jump_sleigh 42 · sleigh_wave 42.
     순록(아빠의 0.42, 뿔 끝까지): 귀 안쪽 길이 stand 81 · roof 78 · prance 73 · run 73 · fly(귀가 접혀 사진으로 견줌) 73.
     엄마 머리 = 아빠 머리, 아이 머리 = 아빠의 0.85(PLAN 크기표). 소품은 PLAN 크기표 그대로 */
  const DAD = 220, SANTA = DAD * .7, DEER = DAD * .42;
  const HT = {};
  const DADFW = { stand: 136, dash: 159, giggle: 134, look_out: 127, open_window: 136, peek: 139, relieved: 132, startled: 139, turn: 133, watch_up: 128, wave: 130, window_face: 240, window_up: 224, sleep: 206, wake: 179 };
  Object.entries(DADFW).forEach(([p, fw]) => { HT['nb_dad_' + p] = Math.round((p === 'sleep' ? 480 : 600) * (136 * DAD / 600) / fw); });
  const SCK = { stand_pack: 40, drive: 39, whistle: 40, bound_down: 40, land: 43, show_pack: 40, laugh: 40, wink: 39, fill: 40, done: 39, finger_nose: 38, rise: 38, jump_sleigh: 41, sleigh_wave: 45 };   // 2026-11-28 나란히 놓고 머리 크기로 다시 봄(볼 자동 측정이 수염·코와 붙어 튄 값은 사진으로 고침)
  Object.entries(SCK).forEach(([p, c]) => { HT['nb_santa_' + p] = Math.round(SANTA * 40 / c); });
  const DEAR = { stand: 81, roof: 78, prance: 73, run: 73, fly: 73 };
  Object.entries(DEAR).forEach(([p, e]) => { HT['nb_deer_' + p] = Math.round(DEER * 81 / e); });
  Object.assign(HT, {
    nb_mom_sleep: Math.round(DAD * .512), nb_kid1_sleep: Math.round(DAD * .398), nb_kid1_smile: Math.round(DAD * .398), nb_kid2_sleep: Math.round(DAD * .41), nb_kid2_smile: Math.round(DAD * .41),
    nb_mouse_sleep: Math.round(DAD * .14 / 1.115),
    nb_prop_sleigh: Math.round(DAD * .9 / 1.4917), nb_prop_holly: 52, nb_prop_candle: 56, nb_prop_lamb_toy: 34, nb_prop_dream_bubble: 116,
    nb_prop_gift_a: 30, nb_prop_gift_b: 30, nb_prop_gift_c: 30, nb_prop_gift_d: 30, nb_prop_ash_cloud: 60, nb_prop_leaves: 90, nb_prop_snow_puff: 70,
  });
  ['red', 'green', 'blue', 'yellow'].forEach(c => { HT['nb_prop_stocking_' + c] = Math.round(DAD * .3); HT['nb_prop_stocking_' + c + '_full'] = Math.round(DAD * .31); });
  /* 보는 쪽(그림을 보고 정함). 정면은 방향을 못 바꾼다 */
  const NAT = {
    /* 2026-12-05 사진으로 다시 봄: window_face 는 얼굴이 왼쪽을 보고, turn 은 왼쪽으로 걷는 옆모습이라 'left'(뒤집어 오른쪽을 보게 할 수 있다) */
    nb_dad_stand: 'left', nb_dad_sleep: 'front', nb_dad_wake: 'right', nb_dad_dash: 'right', nb_dad_open_window: 'front', nb_dad_look_out: 'right', nb_dad_window_face: 'left', nb_dad_window_up: 'right',
    nb_dad_turn: 'left', nb_dad_startled: 'right', nb_dad_peek: 'right', nb_dad_giggle: 'right', nb_dad_relieved: 'right', nb_dad_watch_up: 'right', nb_dad_wave: 'right',
    nb_santa_stand_pack: 'left', nb_santa_drive: 'left', nb_santa_whistle: 'left', nb_santa_bound_down: 'front', nb_santa_land: 'left', nb_santa_show_pack: 'left', nb_santa_laugh: 'left',
    nb_santa_wink: 'left', nb_santa_fill: 'right', nb_santa_done: 'right', nb_santa_finger_nose: 'left', nb_santa_rise: 'front', nb_santa_jump_sleigh: 'right', nb_santa_sleigh_wave: 'left',
    nb_deer_stand: 'left', nb_deer_prance: 'left', nb_deer_run: 'left', nb_deer_fly: 'left', nb_deer_roof: 'left',
  };
  /* 순록 고삐(목걸이와 방울) 자리: 그림 폭·높이 비율(왼쪽 위 0,0, 왼쪽 보는 그림 기준) + 폭 비율 */
  const HARN = { nb_deer_stand: [.29, .5, .3], nb_deer_prance: [.36, .4, .42], nb_deer_run: [.2, .43, .2], nb_deer_fly: [.22, .42, .24], nb_deer_roof: [.29, .5, .34] };
  const REIN = ['red', 'green', 'blue', 'marigold', 'plum', 'persimmon', 'lagoon', 'pink'];
  /* 산타 그림 속 고삐가 잘린 가장자리(그림 px, 2026-12-05 알파 열 측정): W·H 그림 크기, ue 가장자리 열, uh 띠 안쪽 열, v0~v1 고삐 두 줄을 감싸는 높이, vm 가운데 */
  const REINP = {
    nb_santa_drive: { W: 583, H: 600, ue: 0, uh: 6, v0: 352, v1: 424, vm: 388.5 },
    nb_santa_sleigh_wave: { W: 695, H: 600, ue: 695, uh: 689, v0: 424, v1: 513, vm: 468.5 },
  };
  /* 산타 서기(stand_pack) 그림 속 부위(9장 묘사 반짝) */
  const PART = { fur: [.55, .62], pack: [.86, .4], eye: [.32, .22], cheek: [.2, .3], nose: [.32, .28], mouth: [.32, .34], beard: [.33, .42], belly: [.42, .7] };

  /* ================= 그림 ================= */
  function sprite(T, parent, f, x, y, w, h) {
    if (artOK[f] !== false) return T.el('image', { href: src(f), x, y, width: w, height: h, preserveAspectRatio: 'none' }, parent);
    return T.el('rect', { x, y, width: w, height: h, rx: 10, fill: '#D9A94E' }, parent);
  }
  /* 발끝(cx, by)에 높이 h 로 세운다(그림자 pp). top 이면 by 가 윗변 */
  const stand = (T, parent, f, cx, by, h = HT[f], { top = false, w } = {}) => {
    const g = T.el('g', { filter: 'url(#pp)', 'pointer-events': 'none' }, parent);
    const ww = w || h * (ASP[f] || 1); sprite(T, g, f, cx - ww / 2, top ? by : by - h, ww, h); return g;
  };
  const BGBOX = { x: -40, y: -24, w: 1080, h: 1080 * 902 / 1600 };
  const BED_POST = [[699, 262], [730, 262], [730, 470], [699, 470]];   // 부모 방 배경의 머리맡 오른쪽 기둥(그림 px 1095~1140 → 무대 699~730). 바로 오른쪽은 협탁
  /* 침대 전체를 덮는 큰 이불(2026-12-05 사용자 지적 "침대가 이불보다 너무 큼", A안). 누운 그림을 키우면 머리가 서 있는 아빠보다 커지므로(§4-1)
     인물 그림은 그대로 두고, 매트리스 전체(발치 끝 ~ 베개 아래)를 덮는 이불 그림을 따로 얹는다. 상자 = 무대 좌표 [x0, y0, x1, y1](그림을 이 상자에 맞춰 늘인다).
     cover: 둘이 누운 때(3장 앞부분) — 인물 앞에 얹어 몸을 덮고, 머리 쪽 금색 띠가 가슴께에 온다.
     back: 아빠가 이불을 젖힌 때(3장 일어남, 4장 엄마 혼자) — 엄마 쪽은 가슴까지 덮고 아빠 쪽은 낮게 젖혀져 있다. 일어난 아빠는 이 이불 앞에 앉고, 아래 띠(QSTRIP 아래)를 다시 얹어 다리를 덮는다 */
  const QBOX = { nb_quilt_cover: [206.5, 291.8, 657.1, 423], nb_quilt_back: [206.2, 292.2, 711.1, 423] };   // 그림 px → 배경 px(367~1033 / 366~1113, 468~658) → 무대. 아래는 3 늘려 발치 쪽 시트 끝(배경)이 이불 밑으로 비치지 않게
  const QSTRIP = 386;   // back 이불의 젖힌 금색 띠 아래선(배경 px 600)보다 조금 아래(띠 그림자 줄이 아빠 무릎 위에 금처럼 남지 않게). 일어난 아빠 그림의 곧게 잘린 아래 끝을 이 선 아래 이불 앞띠로 덮는다
  const WAKE_DY = 17;   // 일어난 아빠를 17 내려 그림 아래 끝(무대 390)이 앞띠(386~) 안에 들어가게. 크기는 그대로
  function glow(T, parent, cx, cy, r, color = '#F2B366', a = .5) {
    const svg = T.world.ownerSVGElement, id = 'nbGlow' + color.replace('#', '') + String(a).replace('.', '');
    if (!svg.querySelector('#' + id)) {
      let defs = svg.querySelector('defs#nbDefs'); if (!defs) { defs = T.el('defs', {}, svg); defs.id = 'nbDefs'; }
      const g = T.el('radialGradient', { id }, defs);
      T.el('stop', { offset: '0', 'stop-color': color, 'stop-opacity': a }, g); T.el('stop', { offset: '.5', 'stop-color': color, 'stop-opacity': a * .4 }, g); T.el('stop', { offset: '1', 'stop-color': color, 'stop-opacity': 0 }, g);
    }
    return T.el('circle', { cx, cy, r, fill: `url(#${id})`, 'pointer-events': 'none' }, parent);
  }
  /* 반짝 별(Honey 종이 한 조각, 0.5초) */
  function twinkle(T, x, y, s = 1) {
    const g = T.el('g', { 'pointer-events': 'none', filter: 'url(#pp)' }, T.fx);
    const r1 = 13 * s, r2 = 5.5 * s, pts = [];
    for (let i = 0; i < 10; i++) { const r = i % 2 ? r2 : r1, a = -Math.PI / 2 + i * Math.PI / 5; pts.push((x + r * Math.cos(a)).toFixed(1) + ',' + (y + r * Math.sin(a)).toFixed(1)); }
    T.el('polygon', { points: pts.join(' '), fill: '#F6D27A' }, g);
    g.style.transformBox = 'fill-box'; g.style.transformOrigin = 'center';
    g.animate([{ transform: 'scale(.2) rotate(0deg)', opacity: 0 }, { transform: 'scale(1.2) rotate(40deg)', opacity: 1, offset: .4 }, { transform: 'scale(.8) rotate(80deg)', opacity: 0 }], { duration: 900, easing: 'ease-out', fill: 'forwards' }).finished.then(() => g.remove(), () => g.remove());
  }

  /* ================= 배우 ================= */
  function mk(T, parent, poses, deco) {
    const looks = {};
    let decoG;
    const a = T.actor(parent, -600, 400, g => {
      Object.entries(poses).forEach(([k, f]) => {
        const h = HT[f], w = h * (ASP[f] || 1), wrap = T.el('g', { filter: 'url(#pp)' }, g);
        sprite(T, wrap, f, -w / 2, -h, w, h);
        wrap.style.display = 'none'; looks[k] = { wrap, h, w, f, nat: NAT[f] || 'front' };
      });
      decoG = T.el('g', { filter: 'url(#pp)' }, g);
    });
    a.want = 'left';
    a.turn = d => { a.want = d; const n = looks[a.cur].nat; a.face(n === 'front' || n === d ? 'left' : 'right'); };
    const drawDeco = () => {
      decoG.innerHTML = ''; if (!deco) return;
      const l = looks[a.cur], p = HARN[l.f]; if (!p) return;
      const w = l.w * p[2], h = w / (ASP[deco] || 1.1);
      sprite(T, decoG, deco, -l.w / 2 + p[0] * l.w - w / 2, -l.h + p[1] * l.h - h * .35, w, h);
    };
    a.look = (k, d) => { Object.entries(looks).forEach(([n, l]) => { l.wrap.style.display = n === k ? '' : 'none'; }); a.cur = k; a.h = looks[k].h; a.w = looks[k].w; drawDeco(); a.turn(d || a.want); };
    /* 그림 속 자리(fx, fy: 지금 자세 그림 비율, 그림 그대로 기준) → 무대 좌표(부모 기준) */
    a.at = (fx, fy) => { const l = looks[a.cur]; return [a.x + (-l.w / 2 + fx * l.w) * a.flip * a.scale, a.y + (-l.h + fy * l.h) * a.scale]; };
    a.look(Object.keys(poses)[0]);
    a.pos.style.pointerEvents = 'none';            // 인물 그림은 누름을 받지 않는다
    return a;
  }
  function put(a, x, y, { look, to, s } = {}) {
    a.pos.style.display = ''; a.pos.style.opacity = '';
    if (s != null) a.setScale(s);
    if (look) a.look(look, to || a.want); else if (to) a.turn(to);
    a.place(x, y); return a;
  }
  /* 투명 누름판(보이는 표식은 따로) */
  function hitZone(T, parent, cx, cy, w, h) {
    const g = T.el('g', {}, parent);
    T.el('rect', { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: 14, fill: '#000', 'fill-opacity': 0 }, g);
    return g;
  }

  async function run(T) {
    const { sleep, tr } = T;
    T.cardSpeed(.7);
    const GAP = 550;
    const line = k => L[k] || k;
    /* 세로 화면(2026-12-08 사용자 결정 '가로 자리 그대로 + 부드러운 시점 이동'): 예전 세로 전용 좌표 X(가로, 세로)·층 밀기 setView(lx)·fitX 는 없앴다.
       인물·소품은 가로와 같은 자리에 두고, 세로에서 보이는 무대 폭(viewWidth: 폰 약 500~630, 아이패드 약 780)만큼만 보이므로
       장면 시작·사건이 바뀔 때마다 카메라를 그쪽으로 부드럽게 옮긴다(see 아래, 본보기 elves_shoemaker). 가로 화면은 그대로다 */
    const isP = () => T.viewWidth() < 990;
    /* 누르는 판 최소 크기(CLAUDE.md §2 짧은 변 80px 이상, 여유 두고 88px): 무대 1단위 = 화면 몇 px 를 재서 world 단위로 */
    const stageK = () => { try { const sv = T.world.ownerSVGElement, r = sv.getBoundingClientRect(); if (!r.width) return 1; const m = /meet/.test(sv.getAttribute('preserveAspectRatio') || ''); return m ? Math.min(r.width / 1000, r.height / 560) : Math.max(r.width / 1000, r.height / 560); } catch (e) { return 1; } };
    const MINW = () => 88 / stageK();
    const big = n => Math.max(n, MINW());
    let FLV = 470;
    const setView = () => {
      [T.bg, T.world, T.fx].forEach(g => g.removeAttribute('transform'));
      T.camSnap(500, 280, 1);
    };
    /* 세로 시점 see(꼭, 되도록, 시간): '꼭'(인물·[왼, 오] 범위)이 모두 화면 안에 들어오게 하고, 남는 폭은 '되도록' 쪽으로 기울인다.
       확대 1 그대로 옆으로만 옮긴다(전체 축소 없음). 그 자리에 다른 인물이 반만 걸리면 다 넣거나 다 빼도록 조금 민다(반 잘림 방지).
       가로(meet)에서는 아무것도 하지 않는다. 이동 중인 것은 도착 자리를 [왼, 오] 로 넘긴다. 읽어 주기에서 화면이 꺼졌거나 책장이 덮인 동안은 바로 옮긴다(기다리지 않음).
       창 속 아빠(windowDad)는 창 사각형 폭, 썰매 팀 속 산타·순록은 팀 범위(teamSpan)로 잰다 */
    const VPAD = 6;
    const spanOf = (it, other = false) => {
      if (Array.isArray(it)) return it;
      if (typeof it === 'number') return [it - 14, it + 14];
      if (it && it.win) return it.win;
      if (it && it.look && it.pos && !it.inTeam && it.pos.isConnected && it.pos.style.display !== 'none' && (!other || +getComputedStyle(it.pos).opacity > .05)) { const hw = (it.w || 80) * (it.scale || 1) / 2; return [it.x - hw, it.x + hw]; }
      return null;
    };
    const union = list => list.map(it => spanOf(it)).filter(Boolean).reduce((u, s) => (u ? [Math.min(u[0], s[0]), Math.max(u[1], s[1])] : [s[0], s[1]]), null);
    const ALL = () => [S.mom, S.dad, S.santa, S.kid1, S.kid2].filter(a => a && !a.win && !a.inTeam);
    let lastSee = null;
    function seeAt(must, want, o, z) {
      const W = T.viewWidth() / z, hw = W / 2, M = union(must);
      if (!M) return { c: 500, bad: false };
      const lo = Math.max(hw, M[1] - hw + VPAD), hi = Math.min(1000 - hw, M[0] + hw - VPAD);
      if (lo > hi) return { c: Math.min(Math.max((M[0] + M[1]) / 2, hw), 1000 - hw), bad: true };
      const U = want ? union([...must, ...want]) : M;
      let c = Math.min(Math.max((U[0] + U[1]) / 2, lo), hi);
      const others = ALL().filter(a => !must.includes(a) && !(o.skip || []).includes(a)).map(a => spanOf(a, true)).filter(Boolean).map(([l, r]) => [Math.max(0, l), Math.min(1000, r)]).filter(([l, r]) => r - l > 1);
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
      if (!isP()) return Promise.resolve();
      const { c, z } = seeCZ(must, want, o);
      if (QS.get('camlog')) (window.__nbCam = window.__nbCam || []).push({ c: Math.round(c), z, W: Math.round(T.viewWidth()), must: union(must), want: want && union(want), sc: (window.__nb || {}).scene });   // 검수용(?camlog=1)
      /* 앞 이동이 아직 도는 중이면 지금 보이는 자리에서 멈추고 거기서 이어 간다(엔진 camTo 는 마지막으로 끝난 자리에서 출발하므로 겹치면 화면이 튄다) */
      if (camBusy) { try { const cam = document.getElementById('cam'), m = new DOMMatrix(getComputedStyle(cam).transform); cam.getAnimations().forEach(a => a.cancel()); if (m.a > 0) T.camSnap((500 - m.e) / m.a, (280 - m.f) / m.a, m.a); } catch (e) { /* 무시 */ } }
      if (!dur || document.hidden || T.readInstant()) { T.camSnap(c, 280, z); return Promise.resolve(); }
      camBusy++;
      return T.camTo(c, 280, z, dur).finally(() => { camBusy--; });
    };
    /* 함께 들어가면(아이패드 세로 등 넓은 화면) 둘 다, 안 들어가면 '꼭'만 가운데에(옆 사람 쪽으로 기울이다 주인공이 화면 끝에 몰리지 않게) */
    const seeOr = (must, extra, dur) => { const U = union([...must, ...extra]); return see(U && U[1] - U[0] <= T.viewWidth() - 2 * VPAD - 4 ? [...must, ...extra] : must, null, dur); };
    /* 화면을 돌리면: 세로가 되면 마지막 시점으로, 가로가 되면 무대 전체로 */
    try { matchMedia('(orientation: portrait)').addEventListener('change', () => setTimeout(() => { if (isP()) { if (lastSee) { const v = seeCZ(...lastSee); T.camSnap(v.c, 280, v.z); } } else T.camSnap(500, 280, 1); }, 120)); } catch (e) { /* 무시 */ }
    /* 썰매 팀(그룹 하나를 translate·rotate 로 옮김)이 (x, y, r) 에 있을 때의 무대 가로 범위. 인자를 빼면 지금 자리 */
    const teamSpan = (x, y, r) => {
      const t = S.team; if (!t) return null;
      if (x == null) [x, y, r] = t.to || [t.x, t.y, t.r];
      /* 그룹 getBBox 는 고삐 잇기(늘인 산타 그림을 오린 것)의 오리기 전 크기까지 잡아 쓰지 않는다. 순록·산타·썰매 상자로 잰다 */
      const m = new DOMMatrix().translate(x, y).rotate(r), xs = [];
      const box = (cx, hw, top, bot) => [[cx - hw, top], [cx + hw, top], [cx - hw, bot], [cx + hw, bot]].forEach(([px, py]) => xs.push(m.transformPoint(new DOMPoint(px, py)).x));
      [...t.deer, t.santa].forEach(a => box(a.x, a.w * a.scale / 2, a.y - a.h * a.scale, a.y));
      box(t.sx, t.sleighW / 2, -t.sleighW * .5, 6);
      return [Math.min(...xs), Math.max(...xs)];
    };
    /* 배경 한 조각을 오려 인물 앞에 다시 얹는다(침대 기둥 등): poly = [[x,y]...] */
    const bgFront = (key, poly, parent = T.world) => {
      const id = 'nbFront' + Math.random().toString(36).slice(2, 7), cp = T.el('clipPath', { id }, parent);
      T.el('polygon', { points: poly.map(p => p.join(',')).join(' ') }, cp);
      const g = T.el('g', { 'clip-path': `url(#${id})`, 'pointer-events': 'none' }, parent);
      T.el('image', { href: src(key), x: BGBOX.x, y: BGBOX.y, width: BGBOX.w, height: BGBOX.h, preserveAspectRatio: 'none' }, g);
      return g;
    };
    const bgImage = (key, parent = T.bg) => T.el('image', { href: src(key), x: BGBOX.x, y: BGBOX.y, width: BGBOX.w, height: BGBOX.h, preserveAspectRatio: 'none' }, parent);
    /* 큰 이불(QBOX 상자에 늘여 얹음, 종이 그림자 pp). y0 을 주면 그 선 아래만 오린 앞띠(그림자 없음: 같은 그림 위에 겹쳐 이음매가 보이지 않게).
       xMax 를 주면 그 선 오른쪽을 오린다(4장: 기둥 조각을 다시 얹지 않고 이불 끝을 기둥 왼쪽 선에서 끊는다. 4장은 달빛이 배경에 비쳐 기둥 조각만 색이 달라 보인다) */
    const quilt = (k, { y0, xMax } = {}) => {
      const [x0, qy0, x1, qy1] = QBOX[k];
      const g = T.el('g', y0 == null ? { filter: 'url(#pp)', 'pointer-events': 'none' } : { 'pointer-events': 'none' }, T.world);
      if (y0 != null || xMax != null) {
        const id = 'nbQ' + Math.random().toString(36).slice(2, 7), cp = T.el('clipPath', { id }, T.world);
        const cy = y0 == null ? qy0 - 8 : y0, cx1 = xMax == null ? x1 + 4 : xMax;
        T.el('rect', { x: x0 - 4, y: cy, width: cx1 - x0 + 4, height: qy1 - cy + 12 }, cp);
        g.setAttribute('clip-path', `url(#${id})`);
      }
      sprite(T, g, k, x0, qy0, x1 - x0, qy1 - qy0);
      return g;
    };
    const inst = () => T.reading() && T.readInstant();
    const hidden = () => document.hidden;

    /* ---- 소리 ---- */
    const sfx = (n, v = .5) => { try { if (T.reading()) v *= .75; return AudioFX.sfx(n, v); } catch (e) { return false; } };
    const SFX = ['el_nb_bed_spring', 'el_nb_candy_swirl', 'el_nb_chimney_slide', 'el_nb_clock_tick', 'el_nb_dash_whistle', 'el_nb_deer_names', 'el_nb_deer_prance', 'el_nb_drumroll_gallop', 'el_nb_embers',
      'el_nb_fly_up', 'el_nb_gift_pop_1', 'el_nb_gift_pop_2', 'el_nb_gift_pop_3', 'el_nb_gift_pop_4', 'el_nb_jelly_wobble', 'el_nb_moon_shimmer', 'el_nb_mouse_snore', 'el_nb_nod_tok', 'el_nb_realize_ding',
      'el_nb_roof_hooves', 'el_nb_roof_wrong', 'el_nb_shutters_open', 'el_nb_sleigh_hop', 'el_nb_sleigh_land', 'el_nb_sleigh_takeoff_bells', 'el_nb_snow_dust', 'el_nb_soot_poof', 'el_nb_sparkle_part',
      'el_nb_stifle_giggle', 'el_nb_thump_clatter', 'el_nb_up_chimney', 'el_nb_wave_bell', 'el_nb_whistle_santa', 'el_nb_wink_ting',
      'xm_bells_fade_away', 'xm_boing_cartoon', 'xm_boop_soft', 'xm_cymbal_tap', 'xm_ding_bell', 'xm_harp_gliss_down', 'xm_harp_gliss_up', 'xm_pizz_tiptoe', 'xm_sleigh_bells', 'xm_sleigh_glide',
      'xm_snare_roll_short', 'xm_snow_wind_soft', 'xm_star_twinkle', 'xm_triangle_ta_da', 'xm_whistle_slide_down', 'xm_whistle_slide_up', 'xm_wind_chime_snow', 'xm_woodblock_tok', 'xm_woodblock_tok3', 'xm_xylo_down3', 'xm_xylo_up_swirl'];
    try { AudioFX.preloadSfx(SFX); } catch (e) { /* 효과음 없이 */ }

    /* ---- 배경 음악(PLAN §장면별 곡 배정, 잠자리 동화라 잔잔한 판): 1~3 고요한 밤(오르골) · 4~5 The First Noel · 6~7 Deck the Halls · 8~9 Good King Wenceslas · 10~12 고요한 밤(하프) ---- */
    const TRACK = { 1: 'el_nb_silent_box', 2: 'el_nb_silent_box', 3: 'el_nb_silent_box', 4: 'el_nb_noel_moon', 5: 'el_nb_noel_moon', 6: 'el_nb_deck_sleigh', 7: 'el_nb_deck_sleigh',
      8: 'el_nb_wenceslas_jolly', 9: 'el_nb_wenceslas_jolly', 10: 'el_nb_silent_harp', 11: 'el_nb_silent_harp', 12: 'el_nb_silent_harp' };
    try { AudioFX.preloadMusic([...new Set(Object.values(TRACK))]); } catch (e) { /* 음악 없이 */ }
    const mVol = () => (T.reading() ? .16 : .2);
    let mTok = 0, mDone = false;
    const music = n => {
      if (mDone) return; const tok = ++mTok; let k = 0;
      const go = () => { if (tok !== mTok || mDone) return; let h = null; try { h = AudioFX.bgm(n, { vol: mVol(), fadeIn: 2.5, xfade: 2 }); } catch (e) { return; } if (!h && ++k < 12) setTimeout(go, 1000); };
      go();
    };
    const mNow = () => { try { return AudioFX.bgmNow && AudioFX.bgmNow(); } catch (e) { return null; } };
    const mDip = (sec, level = .25) => { const h = mNow(); if (h) try { h.dip(sec, level, .3); } catch (e) { /* 무시 */ } };
    const mOff = (f = 3) => { mDone = true; mTok++; try { AudioFX.stopBgm(f); } catch (e) { /* 무시 */ } };
    /* 맨 끝 축하 음악(2026-12-08 사용자 결정): 캐럴 「We Wish You a Merry Christmas」 잔잔한 판(el_es_wish_xmas, 글로켄슈필·첼레스타·방울, sounds/CREDITS.md) 앞 9.5초.
       "모두 모두 메리 크리스마스!"로 끝나는 시에 맞춤. 잠자리 동화라 다른 두 편보다 작게. 배경 음악은 끄고 마지막 줄 뒤(대사와 겹치지 않음)에 틀며, 곡 끝 무렵까지 기다렸다 끝 화면 */
    const FIN = 'el_es_wish_xmas';
    try { AudioFX.preloadMusic([FIN]); } catch (e) { /* 음악 없이 */ }
    let finaleEnd = 0;
    const finaleMusic = () => { try { mOff(2); const o = { vol: T.reading() ? .45 : .7, dur: 9.5, fade: 2 }; finaleEnd = Date.now() + 9500; if (!AudioFX.music(FIN, o)) setTimeout(() => { try { AudioFX.music(FIN, o); } catch (e) { /* 무시 */ } }, 900); } catch (e) { /* 무시 */ } };
    const finaleWait = () => (finaleEnd ? sleep(Math.max(0, Math.min(9000, finaleEnd - Date.now() - 1200))) : Promise.resolve());

    /* ---- 그림 불러오기 ---- */
    const BGS = ['nb_bg_living', 'nb_bg_living_tall', 'nb_bg_kids', 'nb_bg_parents', 'nb_bg_parents_open', BG_YARD, BG_SKY, ...Object.keys(QBOX)];
    const loads = [];
    [...BGS, ...Object.keys(ASP)].forEach(k => { const pr = T.preload(src(k)); loads.push(pr.then(ok => { artOK[k] = ok; if (ok && pr.img && pr.img.naturalHeight && ASP[k]) ASP[k] = pr.img.naturalWidth / pr.img.naturalHeight; })); });
    await Promise.race([Promise.all(loads), sleep(5000)]);
    ['nb_cut_window_moon', 'nb_cut_fly_up', 'nb_cut_chimney', 'nb_cut_santa_face', 'nb_cut_moon_sleigh'].forEach(k => T.preload(src(k)));
    /* 그림 컷 켜고 끄기: 2026-11-28 검수로 꺼 두었던 컷 셋(아이들이 깨어 창밖을 봄, 거실에 순록·침대, 아빠 얼굴이 무대와 다름)을
       같은 날 다섯 장 모두 무대 아빠 기준 그림을 참고로 다시 그려(원작대로: 아이·엄마는 자는 중이라 안 보임) 다시 켰다. 꺼야 하면 0 */
    const CUT_ON = { nb_cut_window_moon: 1, nb_cut_santa_face: 1, nb_cut_fly_up: 1, nb_cut_chimney: 1, nb_cut_moon_sleigh: 1 };
    const cut = async (id, sfxName) => { if (!CUT_ON[id]) return; if (sfxName) sfx(sfxName, .5); await T.cutImage([{ src: src(id), hold: T.reading() ? 4000 : 3600 }]); };

    let S = {};       // 지금 장면의 배우·소품
    T.faces({ santa: () => S.santa });   // 세로 휴대폰 대사 상자: 산타 대사에 산타 얼굴
    const pz = (who, ps) => Object.fromEntries(ps.map(p => [p, `nb_${who}_${p}`]));
    const DADP = ['stand', 'dash', 'open_window', 'look_out', 'turn', 'startled', 'peek', 'giggle', 'relieved', 'watch_up', 'wave'];
    const SANP = ['stand_pack', 'show_pack', 'laugh', 'wink', 'fill', 'done', 'finger_nose', 'rise', 'land', 'bound_down'];

    /* ---- 공통 차림 ---- */
    const clear = (bg, fl) => { T.clear(); S = { bg }; FLV = fl; bgImage(bg); setView(); };
    /* 창 속 얼굴(밖에서 본 아빠): 창 사각형으로 오린다 */
    const windowDad = (rect, look, cx, cy, k) => {
      const id = 'nbWin' + Math.random().toString(36).slice(2, 7), cp = T.el('clipPath', { id }, T.world);
      T.el('rect', { x: rect[0], y: rect[1], width: rect[2] - rect[0], height: rect[3] - rect[1] }, cp);
      const holder = T.el('g', { 'clip-path': `url(#${id})`, 'pointer-events': 'none' }, T.world);
      const d = mk(T, holder, pz('dad', ['window_face', 'window_up']));
      d.setScale(k); d.win = [rect[0], rect[2]];   // 세로 시점(see)은 창 폭으로 잰다
      /* 얼굴 가운데(그림 비율, 뒤집기 전)가 늘 창 가운데 (cx, cy)에 오게 자세를 바꿀 때마다 다시 놓는다(2026-12-05: window_face 를 뒤집어 오른쪽을 보게 하면서) */
      const FC = { window_face: [.433, .367], window_up: [.58, .37] }, lk = d.look;
      d.look = (n, dir) => {
        lk(n, dir);
        const f = 'nb_dad_' + n, h = HT[f] * k, w = h * ASP[f], c = FC[n] || [.5, .37], fx = d.flip === -1 ? 1 - c[0] : c[0];
        d.place(cx - (fx - .5) * w, cy + (1 - c[1]) * h);
      };
      d.look(look, 'right');
      return d;
    };
    /* 양말 넷(1, 8~11장): 선반 아래에 고리로 건다 */
    const SOCKC = ['red', 'green', 'blue', 'yellow'];
    const socks = (xs, top, k, full = false) => {
      S.sockG = T.el('g', { 'pointer-events': 'none' }, T.world);
      S.socks = xs.map((x, i) => { const f = 'nb_prop_stocking_' + SOCKC[i] + (full ? '_full' : ''); const g = stand(T, S.sockG, f, x, top, HT[f] * k, { top: true }); g.style.transformBox = 'fill-box'; g.style.transformOrigin = '50% 0%'; return { g, x, top, k, i }; });
    };
    const sockFill = i => { const s = S.socks[i]; s.g.remove(); const f = 'nb_prop_stocking_' + SOCKC[i] + '_full'; s.g = stand(T, S.sockG, f, s.x, s.top, HT[f] * s.k, { top: true }); s.g.style.transformBox = 'fill-box'; s.g.style.transformOrigin = '50% 0%'; s.g.animate([{ transform: 'scale(1,1)' }, { transform: 'scale(1.12,.92)' }, { transform: 'scale(1,1)' }], 380); };
    /* 눈 내리는 창(작은 흰 종이 점, 창 사각형 안에서만) */
    const snowWindow = rect => {
      const id = 'nbSnow' + Math.random().toString(36).slice(2, 7), cp = T.el('clipPath', { id }, T.bg);
      T.el('rect', { x: rect[0], y: rect[1], width: rect[2] - rect[0], height: rect[3] - rect[1] }, cp);
      const g = T.el('g', { 'clip-path': `url(#${id})`, 'pointer-events': 'none' }, T.bg);
      for (let i = 0; i < 14; i++) {
        const x = rect[0] + Math.random() * (rect[2] - rect[0]), r = 2 + Math.random() * 2.5;
        const c = T.el('circle', { cx: x, cy: rect[1] - 10, r, fill: '#F4F6FA' }, g);
        if (!inst()) c.animate([{ transform: 'translate(0px,0px)' }, { transform: `translate(${(Math.random() - .5) * 30}px,${rect[3] - rect[1] + 20}px)` }], { duration: 5000 + Math.random() * 4000, delay: -Math.random() * 8000, iterations: Infinity });
        else c.setAttribute('cy', rect[1] + Math.random() * (rect[3] - rect[1]));
      }
    };
    const living = () => {   // 1, 9, 10장 거실(FL 470)
      stand(T, T.world, 'nb_prop_holly', 660, 128, HT.nb_prop_holly);
      const em = glow(T, T.bg, 780, 385, 140, '#F2B366', .55); if (!inst()) em.animate([{ opacity: .75 }, { opacity: 1 }, { opacity: .75 }], { duration: 3000, iterations: Infinity });
      snowWindow([135, 72, 292, 255]);
      S.mouse = stand(T, T.world, 'nb_mouse_sleep', 520, 448, HT.nb_mouse_sleep);
    };
    const livingTall = () => { // 8, 11장 굴뚝 단면(K .7, FL 490)
      stand(T, T.world, 'nb_prop_holly', 640, 294, HT.nb_prop_holly * .7);
      const em = glow(T, T.bg, 710, 462, 100, '#F2B366', .55); if (!inst()) em.animate([{ opacity: .75 }, { opacity: 1 }, { opacity: .75 }], { duration: 3000, iterations: Infinity });
      snowWindow([180, 255, 296, 390]);
      stand(T, T.world, 'nb_mouse_sleep', 518, 499, HT.nb_mouse_sleep * .7);
    };
    const breathe = g => { if (!inst() && g) { g.style.transformBox = 'fill-box'; g.style.transformOrigin = '50% 100%'; g.animate([{ transform: 'scale(1,1)' }, { transform: 'scale(1.03,.96)' }, { transform: 'scale(1,1)' }], { duration: 2600, iterations: Infinity }); } };

    /* ---- 썰매 팀(5~7, 12장): 순록 여덟(둘씩 네 줄, 한 마리 크기 그대로) + 썰매 + 산타. 팀 그룹 하나를 통째로 옮긴다 ---- */
    const team = (dir, k, sp) => {
      const g = T.el('g', { 'pointer-events': 'none' }, T.world);
      const deer = [];
      const sgn = dir === 'left' ? 1 : -1;
      const DW = HT.nb_deer_stand * ASP.nb_deer_stand * k;
      const sleighW = HT.nb_prop_sleigh * ASP.nb_prop_sleigh * k, sleighH = HT.nb_prop_sleigh * k;
      const sx = sgn * (3 * sp + DW * .45 + sleighW * .5);
      /* 뒤 줄 먼저(위로 9, 뒤로 19 비켜 겹침) */
      for (const row of [1, 0]) for (let c = 0; c < 4; c++) {
        const i = c * 2 + row, d = mk(T, g, pz('deer', ['stand', 'prance', 'run', 'fly', 'roof']), 'nb_prop_harness_' + REIN[i]);
        d.setScale(k); d.look('stand', dir); d.place(sgn * (c * sp + row * 19 * k / .75), -row * 9 * k / .75); d.i = i; deer[i] = d;
      }
      const santa = mk(T, g, pz('santa', ['drive', 'whistle', 'jump_sleigh', 'sleigh_wave'])); santa.inTeam = true;   // 팀 그룹 안 좌표(see 는 teamSpan 으로)
      santa.setScale(k); santa.look('drive', dir); santa.place(sx - sgn * 8, -sleighH * .32);
      const sl = T.el('g', {}, g);
      if (dir === 'right') sl.setAttribute('transform', `translate(${2 * sx} 0) scale(-1 1)`);
      stand(T, sl, 'nb_prop_sleigh', sx, 6, sleighH);
      const t = { g, deer, santa, sx, sleighW, x: 0, y: 0, r: 0,
        at(x, y, r = 0) { t.x = x; t.y = y; t.r = r; t.to = [x, y, r]; g.style.transform = `translate(${x}px,${y}px) rotate(${r}deg)`; },
        async go(x, y, r, ms, easing = 'ease-in-out', mid) {
          if (inst() || hidden()) { t.at(x, y, r); return; }
          t.to = [x, y, r];   // 세로 시점(teamSpan)은 가는 중이면 도착 자리를 본다
          const from = { transform: `translate(${t.x}px,${t.y}px) rotate(${t.r}deg)` }, to = { transform: `translate(${x}px,${y}px) rotate(${r}deg)` };
          const kf = mid ? [from, { transform: `translate(${mid[0]}px,${mid[1]}px) rotate(${mid[2] || 0}deg)`, offset: .5 }, to] : [from, to];
          const a = g.animate(kf, { duration: ms, easing, fill: 'forwards' });
          try { await a.finished; } catch (e) { /* 취소 */ }
          t.at(x, y, r); try { a.cancel(); } catch (e) { /* 무시 */ }
        },
        pose(p, d) { deer.forEach(x => x.look(p, d || x.want)); },
        bob() { if (inst()) return; deer.forEach((x, i) => setTimeout(() => x.hop(8, 300), i * 60)); },
      };
      /* 고삐 잇기(2026-12-05 사용자 사진: 산타 손의 고삐가 그림 가장자리에서 끊겨 순록에 닿지 않음).
         새 그림 대신 산타 그림 속 고삐 끝의 좁은 띠(가장자리 6px)를 잘라 길게 늘여, 그림 가장자리의 고삐 끝에서 맨 뒤 순록 둘의 고삐 띠까지 잇는다.
         두께는 그대로(산타 그림 배율), 길이 방향으로만 늘인다. 고삐를 쥔 자세(drive, sleigh_wave)에서만 보인다 */
      const reinG = T.el('g', { 'pointer-events': 'none', filter: 'url(#pp)' }, g); g.insertBefore(reinG, santa.pos);
      t.rein = () => {
        reinG.innerHTML = '';
        const f = 'nb_santa_' + santa.cur, R = REINP[f]; if (!R || artOK[f] === false) return;
        const ts = [deer[6], deer[7]].map(d => { const hf = 'nb_deer_' + d.cur, p = HARN[hf] || [.29, .5]; return d.at(p[0], p[1]); });
        const P0 = santa.at(R.ue / R.W, R.vm / R.H), P1 = [(ts[0][0] + ts[1][0]) / 2, (ts[0][1] + ts[1][1]) / 2];
        const vx = P1[0] - P0[0], vy = P1[1] - P0[1], L = Math.hypot(vx, vy); if (L < 4) return;
        /* 길이 방향(u)은 순록 쪽으로 늘이고, 높이 방향(v)은 세로 그대로 둔다(기울여 밀기). 이음매에서 고삐 두 줄의 높이·간격이 그림 속 고삐 끝과 꼭 맞는다 */
        const dx = vx / L, dy = vy / L, s = HT[f] * santa.scale / R.H, au = L / (R.ue - R.uh);
        const m = [dx * au, dy * au, 0, s, P0[0] - dx * au * R.uh, P0[1] - dy * au * R.uh - s * R.vm].map(v => +v.toFixed(4));
        const id = 'nbRein' + Math.random().toString(36).slice(2, 7), cp = T.el('clipPath', { id }, reinG);
        T.el('rect', { x: Math.min(R.uh, R.ue), y: R.v0, width: Math.abs(R.ue - R.uh), height: R.v1 - R.v0 }, cp);
        const mg = T.el('g', { transform: `matrix(${m.join(' ')})`, 'clip-path': `url(#${id})` }, reinG);
        T.el('image', { href: src(f), x: 0, y: 0, width: R.W, height: R.H, preserveAspectRatio: 'none' }, mg);
      };
      const sLook = santa.look; santa.look = (k, d) => { sLook(k, d); t.rein(); };
      deer.forEach(x => { const dl = x.look; x.look = (k, d) => { dl(k, d); t.rein(); }; });
      t.rein();
      return t;
    };

    /* 세로 시점에 쓰는 범위(무대 x): 1장 벽난로·양말, 1장 창, 3·4장 덧문 창, 8·11장 굴뚝 통로, 9장 고르기 카드 셋 */
    const SOCKS1 = [600, 905], WIN1 = [135, 292], SHUT = [821, 976], CHIM = [640, 780];
    /* ================= 장면 차리기(놓기만, 움직임 없음) ================= */
    const SET = {
      1() { clear('nb_bg_living', 470); living(); socks([645, 720, 795, 870], 140, 1); breathe(S.mouse); see(SOCKS1, [[495, 545]], 0); },
      2() {
        clear('nb_bg_kids', 470);
        glow(T, T.bg, 468, 268, 70, '#F2B366', .45);
        S.kid1 = mk(T, T.world, pz('kid1', ['sleep', 'smile'])); S.kid2 = mk(T, T.world, pz('kid2', ['sleep', 'smile']));
        const lay = (a, f, fx, fy, hx, hy) => { const h = HT[f], w = h * ASP[f]; a.look('sleep', 'left'); a.place(hx - (fx - .5) * w, hy + (1 - fy) * h); };
        lay(S.kid1, 'nb_kid1_sleep', .708, .337, 292, 300); lay(S.kid2, 'nb_kid2_sleep', .284, .344, 648, 300);
        stand(T, T.world, 'nb_prop_lamb_toy', 815, 334, HT.nb_prop_lamb_toy);
        breathe(S.kid1.body); breathe(S.kid2.body);
        see([S.kid1], null, 0);   // 세로: 첫째 → (B1) 둘째 → (B2) 첫째의 꿈 방울 차례로(두 침대가 한 화면보다 넓다)
      },
      3() {
        clear('nb_bg_parents', 470);
        stand(T, T.world, 'nb_prop_candle', 778, 344, HT.nb_prop_candle);
        shutters();
        /* 2026-12-05 큰 이불: 쌓는 순서 = 엄마 → 젖힌 이불(back, 처음엔 숨김) → 아빠 → 덮은 이불(cover) → 젖힌 이불 앞띠(숨김) → 머리맡 기둥.
           누운 때는 cover 가 두 사람의 몸(그림 속 짧은 이불까지)을 덮고 머리·어깨만 베개 위로 보인다. 일어나면(B.wake) cover 를 숨기고 back 과 앞띠를 켠다 */
        S.mom = mk(T, T.world, pz('mom', ['sleep']));
        S.qBack = quilt('nb_quilt_back'); S.qBack.style.display = 'none';
        S.dad = mk(T, T.world, pz('dad', ['sleep', 'wake']));
        const lay = (a, k, f, fx, fy, hx, hy) => { const h = HT[f], w = h * ASP[f]; a.look(k, 'left'); a.place(hx - (fx - .5) * w, hy + (1 - fy) * h); };
        lay(S.mom, 'sleep', 'nb_mom_sleep', .708, .322, 590, 288); lay(S.dad, 'sleep', 'nb_dad_sleep', .742, .317, 648, 308);
        breathe(S.mom.body); breathe(S.dad.body);
        S.qCover = quilt('nb_quilt_cover');
        S.qStrip = quilt('nb_quilt_back', { y0: QSTRIP }); S.qStrip.style.display = 'none';
        S.post = bgFront('nb_bg_parents', BED_POST);   // 머리맡 기둥을 이불 앞에 다시 얹는다(젖힌 이불 오른쪽 끝·일어난 아빠 이불 끝이 기둥 뒤로 들어가게)
        see([S.mom, S.dad], [SHUT], 0);
      },
      4() {
        clear('nb_bg_parents', 470);
        stand(T, T.world, 'nb_prop_candle', 778, 344, HT.nb_prop_candle);
        S.mom = mk(T, T.world, pz('mom', ['sleep']));
        const h = HT.nb_mom_sleep, w = h * ASP.nb_mom_sleep; S.mom.look('sleep', 'left'); S.mom.place(590 - .208 * w, 288 + .678 * h); breathe(S.mom.body);
        S.qBack = quilt('nb_quilt_back', { xMax: BED_POST[0][0] });   // 아빠가 젖히고 나간 이불(엄마 쪽은 가슴까지 덮음). 엄마 그림 속 짧은 이불은 이 아래에 가린다. 오른쪽 끝은 기둥 왼쪽 선(699)에서 끊는다
        shutters();
        S.dad = put(mk(T, T.world, pz('dad', DADP)), 470, 474, { look: 'dash', to: 'right' });
        see([S.dad], [S.mom], 0);
      },
      5() { yard(); S.team.at(470 + 460, 482); see([S.dad], [[880, 1000]], 0); },
      6() { yard(); S.team.at(470, 482); see([teamSpan()], null, 0); },
      7() { yard(); S.team.at(470, 482); S.team.pose('run'); see([teamSpan()], null, 0); },
      8() {
        clear('nb_bg_living_tall', 490); livingTall(); socks([600, 670, 740, 810], 304, .7);
        S.dad = put(mk(T, T.world, pz('dad', DADP)), 115, 494, { look: 'turn', to: 'right', s: .7 });
        S.santa = mk(T, chimneyClip(), pz('santa', SANP)); S.santa.setScale(.7); S.santa.look('bound_down', 'left'); S.santa.place(705, -40); S.santa.pos.style.display = 'none';
        see([S.dad], [[180, 296]], 0);
      },
      9() {
        clear('nb_bg_living', 470); living(); socks([645, 720, 795, 870], 140, 1);
        /* 문틀 뒤에서 반만 내다보는 아빠(x 70). 2026-12-08: 세로도 가로 자리 그대로(문틀이 함께 보이게 카메라가 왼쪽 끝으로 간다, I11) */
        S.dad = put(mk(T, T.world, pz('dad', DADP)), 70, 474, { look: 'peek', to: 'right' });
        S.santa = put(mk(T, T.world, pz('santa', SANP)), 720, 470, { look: 'stand_pack', to: 'left' });
        seeOr([S.santa], [S.dad], 0);
      },
      10() {
        clear('nb_bg_living', 470); living(); socks([645, 720, 795, 870], 140, 1);
        S.dad = put(mk(T, T.world, pz('dad', DADP)), 70, 474, { look: 'giggle', to: 'right' });
        S.santa = put(mk(T, T.world, pz('santa', SANP)), 560, 470, { look: 'wink', to: 'left' });
        seeOr([S.santa], [S.dad], 0);   // 세로 폰: 아빠(문틀 옆)와 한 화면에 들지 않아 찡긋하는 산타를 가운데에, 안심하는 아빠는 J2 에서(아이패드 세로는 둘 다)
      },
      11() {
        clear('nb_bg_living_tall', 490); livingTall(); socks([600, 670, 740, 810], 304, .7, true);
        S.dad = put(mk(T, T.world, pz('dad', DADP)), 115, 494, { look: 'relieved', to: 'right', s: .7 });
        S.santa = mk(T, chimneyClip(), pz('santa', SANP)); S.santa.setScale(.7); put(S.santa, 640, 490, { look: 'finger_nose', to: 'left' });
        seeOr([S.santa, CHIM], [S.dad], 0);
      },
      12() {
        clear(BG_SKY, 470);
        S.dad = windowDad([92, 466, 170, 548], 'window_up', 128, 505, .75);
        S.team = team('right', .75, 70); S.team.pose('fly', 'right');
        S.santa = S.team.santa; S.santa.look('jump_sleigh', 'right');
        S.team.at(420, 330, -8);
        see([teamSpan(), S.dad], null, 0);
      },
    };
    /* 부모 방 덧문(닫힘): 창 안쪽 x 821~976, y 64~296 을 두 장이 반씩 덮는다. 누르는 묶음 = S.shut */
    function shutters() {
      const [x0, x1, y0, y1] = [821, 976, 64, 296], mid = (x0 + x1) / 2, hw = (x1 - x0) / 2;
      S.shut = T.el('g', {}, T.world);
      T.el('rect', { x: x0 - 22, y: y0 - 22, width: x1 - x0 + 44, height: y1 - y0 + 44, fill: '#000', 'fill-opacity': 0 }, S.shut);
      const one = (f, x, origin) => { const g = T.el('g', { filter: 'url(#pp)', 'pointer-events': 'none' }, S.shut); sprite(T, g, f, x, y0, hw, y1 - y0); g.style.transformBox = 'fill-box'; g.style.transformOrigin = origin; return g; };
      S.shL = one('nb_prop_shutter_l', x0, '0% 50%'); S.shR = one('nb_prop_shutter_r', mid, '100% 50%');
    }
    /* 굴뚝 단면(8, 11장): 굴뚝 통로(x 650~762)와 벽난로 입구 안에서만 산타가 보이게 오린다 */
    function chimneyClip() {
      const id = 'nbChim' + Math.random().toString(36).slice(2, 7), cp = T.el('clipPath', { id }, T.world);
      T.el('path', { d: 'M650 -80 H762 V372 H800 V560 H520 V372 H650 Z' }, cp);
      return T.el('g', { 'clip-path': `url(#${id})`, 'pointer-events': 'none' }, T.world);
    }
    /* 앞마당(5~7장, K .75): 창 속 아빠 + 썰매 팀 */
    function yard() {
      clear(BG_YARD, 482);
      S.dad = windowDad([152, 247, 236, 331], 'window_face', 193, 290, .75);
      S.team = team('left', .75, 72);
      S.santa = S.team.santa;
    }

    /* ================= 동작(놀이와 읽어 주기가 함께 쓴다). 조작 자리는 읽어 주기에서 '저절로' 동작으로 대신한다 ================= */
    const B = {
      /* 1 */
      tick() { sfx('el_nb_clock_tick', .35); sfx('el_nb_embers', .25); if (!isP() && !inst()) T.camTo(700, 300, 1.08, 7000); },
      snore() { sfx('el_nb_mouse_snore', .4); },
      sway() { sfx('xm_pizz_tiptoe', .35); if (inst()) return; S.socks.forEach((s, i) => s.g.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(-3deg)' }, { transform: 'rotate(0deg)' }], { duration: 1600, delay: i * 140 })); },
      chime() { sfx('xm_wind_chime_snow', .35); },
      /* 2 */
      dream() {
        sfx('el_nb_candy_swirl', .4); sfx('xm_xylo_up_swirl', .3);
        S.kid1.look('smile'); S.kid2.look('smile');
        [[250, 180], [720, 180]].forEach(([x, y], i) => {
          const g = T.el('g', { 'pointer-events': 'none' }, T.fx), ig = stand(T, g, 'nb_prop_dream_bubble', x, y, HT.nb_prop_dream_bubble);
          ig.style.transformBox = 'fill-box'; ig.style.transformOrigin = 'center';
          if (!inst()) { ig.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 600, delay: i * 250, fill: 'backwards', easing: 'ease-out' }); g.animate([{ transform: 'rotate(-3deg)' }, { transform: 'rotate(3deg)' }, { transform: 'rotate(-3deg)' }], { duration: 2400, iterations: Infinity }); }
        });
      },
      /* 3 */
      harp() { sfx('xm_harp_gliss_up', .3); },
      thump() {
        mDip(3, .3); sfx('el_nb_thump_clatter', T.reading() ? .35 : .5); setTimeout(() => sfx('xm_sleigh_bells', .3), 300);
        if (S.shL && !inst()) [S.shL, S.shR].forEach(g => g.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(3px)' }, { transform: 'translateX(0)' }], { duration: 300, iterations: 3 }));
      },
      /* 2026-12-05: 이불 오른쪽 끝(그림 오른쪽 끝)이 머리맡 기둥(699~730) 뒤에서 끝나게 왼쪽으로 옮김. 옛 자리는 이불이 기둥을 넘어 협탁까지 덮었다 */
      /* 2026-12-05 큰 이불: 덮은 이불을 젖힌 이불로 바꾸고, 앉은 아빠 그림의 아래 끝(곧은 이불 끝)은 젖힌 이불 앞띠가 덮는다(WAKE_DY 만큼 내려 앞띠 안으로) */
      wake() {
        if (S.qCover) { S.qCover.style.display = 'none'; S.qBack.style.display = ''; S.qStrip.style.display = ''; }
        S.dad.look('wake', 'right'); const h = HT.nb_dad_wake, w = h * ASP.nb_dad_wake; S.dad.place(722 - w / 2, 255 + WAKE_DY + (1 - .292) * h); sfx('el_nb_bed_spring', .4); sfx('xm_boing_cartoon', .35); if (!inst()) S.dad.hop(4, 360); },   // 튀는 높이 16 → 4: 더 높이 튀면 그림 아래 끝이 앞띠 위로 드러난다
      /* 4 */
      async dash() {
        sfx('el_nb_dash_whistle', .4);
        S.dad.look('dash', 'right');
        const hw = S.dad.w / 2; see([[735 - hw, 735 + hw]], [SHUT], 900);   // 세로: 창가로 달려가는 아빠를 따라(도착 자리)
        if (inst() || hidden()) { S.dad.place(735, 474); return; }
        await S.dad.move(735, 474, 900, 'ease-out');
      },
      async open() {   // 덧문 벌컥 → 창 쓱 → 달빛
        sfx('el_nb_shutters_open', .55);
        S.dad.look('open_window', 'right'); S.dad.place(898, 474); see([S.dad, SHUT], null, 600);
        const ob = bgImage('nb_bg_parents_open'); ob.style.opacity = 0;
        const gl = glow(T, T.bg, 900, 200, 260, '#FBF3D5', .5); gl.style.opacity = 0;
        const fade = [{ opacity: 0 }, { opacity: 1 }];
        if (inst() || hidden()) { ob.style.opacity = 1; gl.style.opacity = 1; S.shL.style.opacity = 0; S.shR.style.opacity = 0; }
        else {
          [S.shL, S.shR].forEach(g => g.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(.08)', opacity: .4 }], { duration: 420, easing: 'ease-in', fill: 'forwards' }));
          await ob.animate(fade, { duration: 600, fill: 'forwards' }).finished.catch(() => {});
          sfx('el_nb_moon_shimmer', .4); sfx('xm_harp_gliss_down', .3);
          await gl.animate(fade, { duration: 600, fill: 'forwards' }).finished.catch(() => {});
          await sleep(700);
        }
        S.dad.look('look_out', 'right'); S.dad.place(862, 458);   // 2026-12-05: 발끝 474 → 458. 두 손 아래끝(그림 .33)이 창턱 아래 모서리(313)에 매달려 보이던 것을 창턱 윗면(297)에 얹음. 2026-11-28: 까치발 자세로 다시 그려 두 손이 창턱에 얹히게(옛 자세는 손이 창턱보다 약 80 낮았다)
      },
      /* 5 */
      async arrive() {
        sfx('xm_sleigh_glide', .45); sfx('el_nb_sleigh_land', .4);
        see([teamSpan(470, 482, 0)], null, 2400);   // 세로: 달려오는 썰매 팀을 따라(도착 자리)
        S.team.bob(); await S.team.go(470, 482, 0, 2400, 'ease-out');
        sfx('xm_sleigh_bells', .3);
      },
      hopSanta() { if (!inst()) S.santa.hop(10, 320); sfx('xm_woodblock_tok', .3); },
      realize() { sfx('el_nb_realize_ding', .45); if (!inst()) S.dad.hop(8, 300); },
      /* 6 */
      cam6() { if (!isP() && !inst()) T.camTo(560, 330, 1.12, 1600); },
      gallop() { S.team.bob(); sfx('el_nb_drumroll_gallop', .3); },
      whistle() { S.santa.look('whistle', 'left'); sfx('el_nb_whistle_santa', .45); },
      async names(half) {
        S.santa.look('drive', 'left');
        const ids = +half ? [4, 5, 6, 7] : [0, 1, 2, 3];
        for (const i of ids) {
          const d = S.team.deer[i]; d.look('prance', 'left'); sfx('el_nb_deer_names', .35); sfx('el_nb_deer_prance', .25);
          const [hx, hy] = d.at(HARN.nb_deer_prance[0], HARN.nb_deer_prance[1]);
          if (!inst()) { const m = new DOMMatrix(S.team.g.style.transform || ''); const p = m.transformPoint(new DOMPoint(hx, hy)); twinkle(T, p.x, p.y, .8); d.hop(12, 300); }
          await sleep(inst() || hidden() ? 0 : 650);
          d.look('stand', 'left');
        }
      },
      raise() { if (!inst()) S.santa.hop(12, 300); sfx('xm_whistle_slide_up', .3); },
      runAll() { S.team.pose('run', 'left'); S.team.bob(); sfx('el_nb_drumroll_gallop', .4); },
      /* 7 */
      leaves() {
        sfx('xm_snow_wind_soft', .35); sfx('xm_whistle_slide_up', .3);
        if (inst()) return;
        const g = T.el('g', { 'pointer-events': 'none' }, T.fx); stand(T, g, 'nb_prop_leaves', 0, 0, HT.nb_prop_leaves);
        g.animate([{ transform: `translate(700px,480px) rotate(0deg)`, opacity: 0 }, { opacity: 1, offset: .2 }, { transform: `translate(250px,60px) rotate(-200deg)`, opacity: 0 }], { duration: 2600, easing: 'ease-out', fill: 'forwards' }).finished.then(() => g.remove(), () => g.remove());
      },
      async fly() {
        sfx('el_nb_fly_up', .45); sfx('xm_sleigh_bells', .3);
        S.team.pose('fly', 'left');
        see([teamSpan(ROOF[0], ROOF[1], ROOF[2])], [S.dad], 2400);   // 세로: 지붕으로 날아오르는 팀을 따라(도착 자리)
        await S.team.go(ROOF[0], ROOF[1], ROOF[2], 2400, 'ease-in-out', [420, 120, -16]);
        S.team.pose('roof', 'left'); sfx('el_nb_snow_dust', .3);
        if (!inst()) S.team.bob();
        S.dad.look('window_up', 'right');
      },
      hooves() { sfx('el_nb_roof_hooves', .35); S.dad.look('window_up', 'right'); },
      roofOK() {
        sfx('el_nb_roof_hooves', .6); const tm = S.team; tm.bob(); setTimeout(() => tm.bob(), 420);   // 장면이 빨리 넘어가면(검증 건너뛰기) S 가 비어 S.team 오류가 났다(2026-11-28)
        if (inst()) return;
        const g = T.el('g', { 'pointer-events': 'none' }, T.fx); const ig = stand(T, g, 'nb_prop_snow_puff', 158, 40, HT.nb_prop_snow_puff);
        ig.animate([{ transform: 'translateY(10px)', opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'translateY(-40px)', opacity: 0 }], { duration: 1600, fill: 'forwards' }).finished.then(() => g.remove(), () => g.remove());
        sfx('el_nb_snow_dust', .35);
      },
      /* 8 */
      turn() { S.dad.look('turn'); sfx('xm_woodblock_tok', .3); },
      hush() { mDip(2.2, 0); sfx('xm_snare_roll_short', .3); },
      async down() {
        const s = S.santa; s.pos.style.display = '';
        s.look('bound_down'); s.place(705, -40); see([CHIM], [S.dad], 500);
        sfx('el_nb_chimney_slide', .5);
        if (!(inst() || hidden())) await s.move(705, 490, 600, 'ease-in');
        s.look('land', 'left'); s.place(690, 490);
        sfx('el_nb_soot_poof', T.reading() ? .35 : .5);
        S.dad.look('startled', 'right');
        puff(700, 488, .7); seeOr([S.santa, CHIM], [S.dad], 700);
      },
      /* 9 */
      shine(part) {
        const p = PART[part]; if (!p || !S.santa) return;
        sfx(part === 'fur' || part === 'pack' ? 'xm_star_twinkle' : 'el_nb_sparkle_part', .35);
        if (inst()) return;
        const [x, y] = S.santa.at(p[0], p[1]); twinkle(T, x, y, 1.1);
        if (part === 'cheek') { const [x2, y2] = S.santa.at(.44, .32); twinkle(T, x2, y2, 1); }
      },
      showPack() { S.santa.look('show_pack', 'left'); sfx('xm_pizz_tiptoe', .3); },
      standPack() { S.santa.look('stand_pack', 'left'); },
      cards() {
        if (S.cards) return;
        sfx('xm_triangle_ta_da', .35);
        S.cards = ['cherry', 'snowball', 'jelly'].map((k, i) => {
          const cx = [385, 515, 645][i], cy = 236, g = hitZone(T, T.fx, cx, cy, big(118), big(150));   // 카드 사이 12px 이상(2026-11-28 검수)
          const pg = T.el('g', { 'pointer-events': 'none' }, g); stand(T, pg, 'nb_prop_card_' + k, cx, cy + 70, 140);
          g.style.transformBox = 'fill-box'; g.style.transformOrigin = 'center';
          if (!inst()) g.animate([{ transform: 'translateY(-30px) scale(.5)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: i * 120, easing: 'ease-out', fill: 'backwards' });
          return { k, el: g };
        });
      },
      laugh() {
        S.santa.look('laugh', 'left'); sfx('el_nb_jelly_wobble', .45);
        if (inst()) return;
        S.santa.body.animate([{ transform: 'scale(1,1)' }, { transform: 'scale(1.05,.95)' }, { transform: 'scale(.98,1.02)' }, { transform: 'scale(1.05,.95)' }, { transform: 'scale(1,1)' }], { duration: 1100, easing: 'ease-in-out' });
        const j = S.cards && S.cards.find(c => c.k === 'jelly');
        if (j) j.el.animate([{ transform: 'scale(1,1)' }, { transform: 'scale(1.1,.9)' }, { transform: 'scale(.94,1.06)' }, { transform: 'scale(1,1)' }], 900);
      },
      cardsOff() { if (!S.cards) return; S.cards.forEach(c => c.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }).finished.then(() => c.el.remove(), () => c.el.remove())); S.cards = null; },
      giggle() { S.dad.look('giggle', 'right'); sfx('el_nb_stifle_giggle', .4); if (!inst()) S.dad.body.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-4px)' }, { transform: 'translateY(0)' }], { duration: 300, iterations: 3 }); },
      /* 10 */
      wink() { S.santa.look('wink', 'left'); sfx('el_nb_wink_ting', .45); if (!inst()) S.santa.body.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-5deg)' }, { transform: 'rotate(0)' }], 600); },
      relieved() { S.dad.look('relieved', 'right'); sfx('xm_harp_gliss_up', .25); },
      async work() {
        sfx('xm_pizz_tiptoe', .35);
        S.santa.look('fill', 'right');
        const hw = S.santa.w * S.santa.scale / 2; see([[500 - hw, 500 + hw], SOCKS1], null, 900);   // 세로: 양말 앞으로 가는 산타와 양말 넷
        if (!(inst() || hidden())) await S.santa.move(500, 470, 700);
        else S.santa.place(500, 470);
      },
      async fill() {   // 선물 넷: 하나 쏙 → 셋 저절로 쏙쏙쏙
        for (let i = 0; i < 4; i++) {
          const s = S.socks[i], [hx, hy] = S.santa.at(.92, .26);
          if (!(inst() || hidden())) {
            const g = T.el('g', { 'pointer-events': 'none' }, T.fx); stand(T, g, 'nb_prop_gift_' + 'abcd'[i], 0, 0, HT.nb_prop_gift_a);
            await g.animate([{ transform: `translate(${hx}px,${hy + 15}px)` }, { transform: `translate(${(hx + s.x) / 2}px,${Math.min(hy, s.top) - 50}px)`, offset: .5 }, { transform: `translate(${s.x}px,${s.top + 28}px) scale(.6)` }], { duration: 480, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {});
            g.remove();
          }
          sfx('el_nb_gift_pop_' + (i + 1), .5); sockFill(i);
          if (!(inst() || hidden())) await sleep(320);
        }
        S.santa.look('done', 'right'); sfx('xm_ding_bell', .35);
      },
      /* 11 */
      spin() { S.santa.look('finger_nose', 'left'); sfx('xm_whistle_slide_down', .25); if (!inst()) S.santa.hop(10, 300); },
      nod() { sfx('el_nb_nod_tok', .45); if (inst()) return; S.santa.body.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(5px)' }, { transform: 'translateY(0)' }, { transform: 'translateY(5px)' }, { transform: 'translateY(0)' }], 800); },
      async rise() {
        const s = S.santa; s.look('rise'); sfx('el_nb_up_chimney', .5); puff(700, 488, .6); see([CHIM], null, 700);
        if (!(inst() || hidden())) await s.move(705, -60, 900, 'ease-in');
        s.pos.style.display = 'none';
        S.dad.look('watch_up', 'right'); see([S.dad], [CHIM], 1300);   // 세로: 굴뚝을 올려다보는 아빠 쪽으로
      },
      /* 12 */
      hopSleigh() { S.santa.look('jump_sleigh', 'right'); sfx('el_nb_sleigh_hop', .4); if (!inst()) S.santa.hop(16, 340); },
      whistle12() { S.santa.look('whistle', 'right'); sfx('el_nb_whistle_santa', .45); },
      async away() {
        sfx('el_nb_sleigh_takeoff_bells', .45); sfx('xm_harp_gliss_up', .3);
        see([teamSpan(800, 235, -10)], null, 3400);   // 세로: 날아가는 썰매를 따라(도착 자리). 썰매(2.8초)보다 조금 늦게 따라가 맨 뒤 산타가 화면 왼쪽 끝에 잘리지 않게
        await S.team.go(800, 235, -10, 2800, 'ease-in-out', [600, 280, -14]);
        S.dad.look('window_up', 'right');
      },
      async wave() {
        S.santa.look('sleigh_wave', 'left'); sfx('el_nb_wave_bell', .4); sfx('xm_sleigh_bells', .3);
        if (S.dad) { S.dad.look('window_face', 'right'); if (!inst()) S.dad.hop(8, 300); }
        if (!inst()) S.santa.hop(8, 300);
      },
      async gone() {
        sfx('xm_bells_fade_away', .4); mOff(5);
        see([S.dad], null, 2600);   // 세로: 썰매가 하늘 끝으로 사라지는 동안 창가의 아빠(집)로 돌아온다
        await S.team.go(1250, -40, -12, 2600, 'ease-in');
      },
      ding() { sfx('xm_ding_bell', .3); },
    };
    const ROOF = [42, 82, 27];   // 지붕 비탈(왼쪽 위 굴뚝 쪽) 위 팀 자리: 앞 순록 발끝, 기울기(도)
    function puff(x, y, k) {
      if (inst()) return;
      const g = T.el('g', { 'pointer-events': 'none' }, T.fx), ig = stand(T, g, 'nb_prop_ash_cloud', x, y, HT.nb_prop_ash_cloud * k / .7);
      ig.animate([{ transform: 'translateY(6px) scale(.6)', opacity: 0 }, { opacity: 1, offset: .25 }, { transform: 'translateY(-20px) scale(1.1)', opacity: 0 }], { duration: 1200, fill: 'forwards' }).finished.then(() => g.remove(), () => g.remove());
    }

    /* ================= 조작 ================= */
    /* 세로 휴대폰 고르기 카드(2026-12-05): 엔진은 카드 그림을 누름판(o.el) 복제로 그리는데, 7장·10장 누르는 자리는 투명 판이라 카드가 흰 빈칸이었다.
       scene=true 면 카드가 생기는 순간 카드마다 그 자리 둘레의 지금 무대(배경 + 인물 + 표식)를 <use> 로 비추고, 보는 틀(viewBox)을 그 자리 둘레 네모로 맞춘다.
       무대의 누름판은 그대로 투명이라 손가락 힌트·눌림 크기는 바뀌지 않는다 */
    const trayScene = opts => {
      const tray = document.getElementById('choiceTray'); if (!tray || !isP()) return null;
      const ns = 'http://www.w3.org/2000/svg', inv = '';   // 2026-12-08: 층 밀기(setView 변환)를 없애 무대 좌표 그대로 비춘다
      const ref = (parent, el, tf) => { if (!el || !el.id) return; const u = document.createElementNS(ns, 'use'); u.setAttribute('href', '#' + el.id); if (tf) u.setAttribute('transform', tf); parent.appendChild(u); };
      const fill = () => {
        const bs = [...tray.querySelectorAll('.ct-b')]; if (bs.length !== opts.length) return;
        bs.forEach((b, i) => {
          const sv = b.querySelector('svg'); if (!sv || sv.dataset.nb) return;
          let bb; try { bb = opts[i].el.firstElementChild.getBBox(); } catch (e) { return; }
          const side = Math.min(BGBOX.h, Math.max(bb.width, bb.height) * 1.08);
          const cx = Math.max(BGBOX.x + side / 2, Math.min(BGBOX.x + BGBOX.w - side / 2, bb.x + bb.width / 2)), cy = Math.max(BGBOX.y + side / 2, Math.min(BGBOX.y + BGBOX.h - side / 2, bb.y + bb.height / 2));   // 배경 밖 빈 곳이 카드에 들어오지 않게
          sv.setAttribute('viewBox', `${(cx - side / 2).toFixed(1)} ${(cy - side / 2).toFixed(1)} ${side.toFixed(1)} ${side.toFixed(1)}`);
          sv.style.overflow = 'hidden'; sv.style.borderRadius = '14px'; sv.dataset.nb = '1';
          const g = document.createElementNS(ns, 'g'); g.setAttribute('pointer-events', 'none');
          const mk = opts[i].c && opts[i].c.mk; if (mk && !mk.id) mk.id = 'nbMk' + Math.random().toString(36).slice(2, 7);
          ref(g, T.bg, inv); ref(g, T.world, inv); ref(g, mk);   // 표식은 그 카드 자리 것 하나만(옆 자리 표식이 같이 비쳐 헷갈리지 않게)
          sv.insertBefore(g, sv.firstChild);
        });
      };
      const mo = new MutationObserver(fill); mo.observe(tray, { childList: true });
      return mo;
    };
    const choose = async (ask, opts, wrong, scene = false) => {
      T.fx.style.pointerEvents = '';
      const o = opts.map(c => ({ el: c.el, ok: c.ok, c, onWrong: async () => { sfx('xm_boop_soft', .45); await wrong(c); } }));
      const mo = scene ? trayScene(o) : null;
      try {
        const r = await T.ask(line(ask), () => T.choose(o, { prompt: line(ask) }));
        return r.c;
      } finally { if (mo) mo.disconnect(); T.fx.style.pointerEvents = 'none'; }
    };
    /* 대사마다 세로 시점(그 줄의 사건 쪽). 기다리지 않는다(카메라가 도는 동안 말이 같이 나온다). 읽어 주기도 같은 표(글자 → 열쇠).
       움직이는 동작(dash·arrive·fly·work·away·gone·down·rise)은 동작 안에서 도착 자리를 본다 */
    const CUE = {
      A2: () => see([[495, 545]], [SOCKS1], 1000),          // 쥐
      A3: () => see([SOCKS1], null, 1000),                  // 양말
      A5: () => see([WIN1], null, 1500),                    // 눈 오는 창
      B1: () => see([S.kid2], [S.kid1], 3000),              // 첫째에서 둘째로 천천히
      B2: () => see([S.kid1, [185, 315]], null, 3000),      // 둘째의 꿈 방울 뒤 첫째의 꿈 방울로
      C3: () => see([S.dad, SHUT], [S.mom], 1100),          // 덧문이 덜컹
      C4: () => see([S.dad], [SHUT], 900),                  // 벌떡 일어난 아빠
      E1: () => see([S.dad], [[880, 1000]], 900),           // 창 속 아빠(눈이 동그래짐)
      E3: () => see([teamSpan()], null, 700),               // 썰매 모는 할아버지
      E4: () => see([S.dad], [teamSpan()], 1100),           // 아, 알겠다! (창 속 아빠)
      F1: () => see([teamSpan()], null, 700),
      G3: () => see([teamSpan()], [S.dad], 700),            // 지붕 위 썰매
      G4: () => see([S.dad, teamSpan()], null, 900),        // 발굽 소리에 올려다보는 아빠와 지붕
      H1: () => see([S.dad], [[180, 296]], 600),
      H2: () => see([CHIM], [S.dad], 1100),                 // 그때! 굴뚝 쪽
      I1: () => seeOr([S.santa], [S.dad], 700),
      I4: () => seeOr(S.cards ? [[326, 704], S.santa] : [S.santa], [S.dad], 900),   // 고르기 카드 셋과 산타
      I10: () => seeOr([S.santa], [S.dad], 900),
      I11: () => see([S.dad], [S.santa], 1300),             // 웃음이 난 아빠(문틀 옆)
      J1: () => seeOr([S.santa], [S.dad], 800),
      J2: () => see([S.dad], [S.santa], 1200),              // 안심한 아빠
      K1: () => seeOr([S.santa, CHIM], [S.dad], 700),
      L1: () => see([teamSpan(), S.dad], null, 700),
      L3: () => see([teamSpan()], null, 900),
      L4: () => see([teamSpan()], [S.dad], 700),            // 산타 인사(말하는 산타)
    };
    const cue = k => { const f = CUE[k]; if (f && isP()) { try { f(); } catch (e) { console.warn('[nb] cue', k, e); } } };
    const KEY = {}; Object.entries(L).forEach(([k, v]) => { KEY[v] = k; });
    const say = async (k, opts) => { cue(k); await T.say(line(k), opts); await sleep(GAP); };

    /* ================= 놀이 모드 장면 ================= */
    const PLAY = {
      async 1() { music(TRACK[1]); B.tick(); await say('A1'); B.snore(); await say('A2'); B.sway(); await say('A3'); await say('A4'); B.chime(); await say('A5'); },
      async 2() { music(TRACK[2]); await say('B1'); B.dream(); await say('B2'); await sleep(600); },
      async 3() { music(TRACK[3]); await say('C1'); B.harp(); await say('C2'); B.thump(); await say('C3'); B.wake(); await say('C4'); },
      async 4() {
        music(TRACK[4]);
        await Promise.all([B.dash(), say('D1')]);
        S.shut.style.pointerEvents = ''; see([S.dad, SHUT], null, 600);   // 누르기 직전: 덧문 창
        await T.ask(line('ASK_D'), () => T.tap(S.shut, { prompt: line('ASK_D') }));
        await B.open();
        await say('D2'); await say('D3');
        await cut('nb_cut_window_moon', 'xm_harp_gliss_down');
      },
      async 5() { music(TRACK[5]); await say('E1'); await Promise.all([B.arrive(), say('E2')]); B.hopSanta(); await say('E3'); B.realize(); await say('E4'); },
      async 6() {
        music(TRACK[6]); B.cam6(); B.gallop(); await say('F1'); B.whistle(); await say('F2');
        await Promise.all([say('F3'), B.names(0)]); await Promise.all([say('F4'), B.names(1)]);
        B.raise(); await say('F5'); B.runAll(); await say('F6');
      },
      async 7() {
        music(TRACK[7]); B.leaves(); await say('G1'); await Promise.all([B.fly(), say('G2')]);
        await cut('nb_cut_fly_up', 'xm_sleigh_bells');
        await say('G3'); B.hooves(); await say('G4');
        const zones = roofZones(); see([[12, 290], S.dad], [[450, 750]], 800);   // 누르기 직전: 지붕·창 옆(세로는 고르기 카드 줄로 누른다)
        await choose('ASK_G', zones, async () => { await say('NO_G'); }, true);
        zones.forEach(z => z.el.remove()); S.marks.remove();
        B.roofOK(); await say('G5');
      },
      async 8() { music(TRACK[8]); B.turn(); await say('H1'); B.hush(); await say('H2'); await cut('nb_cut_chimney', 'el_nb_chimney_slide'); await B.down(); await say('H3'); },
      async 9() {
        music(TRACK[9]); B.shine('fur'); await say('I1'); B.showPack(); await say('I2'); B.standPack();
        await cut('nb_cut_santa_face', 'xm_star_twinkle');
        B.shine('eye'); await say('I3'); B.cards(); B.shine('cheek'); await say('I4');
        const col = { cherry: '빨간', snowball: '하얀', jelly: '노란' };
        await choose('ASK_I1', S.cards.map(c => ({ el: c.el, ok: c.k === 'cherry', k: c.k })), async c => { await say(c.k === 'snowball' ? 'NO_I1w' : 'NO_I1y'); });
        B.shine('nose'); await say('I5'); B.shine('mouth'); await say('I6');
        await choose('ASK_I2', S.cards.map(c => ({ el: c.el, ok: c.k === 'snowball', k: c.k })), async c => { await say(c.k === 'cherry' ? 'NO_I2r' : 'NO_I2y'); });
        void col;
        B.shine('beard'); await say('I7'); B.shine('belly'); await say('I8'); B.laugh(); await say('I9'); B.cardsOff(); B.standPack(); await say('I10'); B.giggle(); await say('I11');
      },
      async 10() {
        music(TRACK[10]); B.wink(); await say('J1'); B.relieved(); await say('J2'); await Promise.all([B.work(), say('J3')]);
        const zones = sockZones(); see([[607, 907]], [S.santa], 700);   // 누르기 직전: 양말·선반
        await choose('ASK_J', zones, async () => { await say('NO_J'); }, true);
        zones.forEach(z => z.el.remove()); S.marks.remove();
        await B.fill(); await say('J4');
      },
      async 11() { music(TRACK[11]); B.spin(); await say('K1'); B.nod(); await say('K2'); await Promise.all([B.rise(), say('K3')]); },
      async 12() {
        music(TRACK[12]); B.hopSleigh(); await sleep(300); B.whistle12(); await say('L1'); await Promise.all([B.away(), say('L2')]);
        await cut('nb_cut_moon_sleigh', 'xm_sleigh_bells');
        await say('L3');
        const hb = S.team.g.getBBox(), m = new DOMMatrix(S.team.g.style.transform || ''), c = m.transformPoint(new DOMPoint(hb.x + hb.width / 2, hb.y + hb.height / 2));
        const hit = hitZone(T, T.fx, c.x, c.y, Math.max(160, hb.width), Math.max(120, hb.height)); see([teamSpan()], null, 600);   // 누르기 직전: 썰매
        T.fx.style.pointerEvents = '';
        await T.ask(line('ASK_L'), () => T.tap(hit, { prompt: line('ASK_L') }));
        T.fx.style.pointerEvents = 'none'; hit.remove();
        B.wave(); await say('L4');
        await Promise.all([B.gone(), say('L5')]);
        B.ding(); await sleep(800);
      },
    };
    /* 7장 누르는 자리 셋: 지붕 위 / 마당 아래 / 창문 옆(작은 Honey 표식 + 투명 누름판) */
    function roofZones() {
      S.marks = T.el('g', { 'pointer-events': 'none' }, T.fx);
      const Z = [['roof', 165, 128, 250, 110, 'nb_prop_marker_roof', -28], ['yard', 600, 470, 300, 104, 'nb_prop_marker_yard', 0], ['wall', 62, 305, 100, 104, 'nb_prop_marker_wall', 0]];
      return Z.map(([k, x, y, w, h, f, r]) => {
        const mg = T.el('g', {}, S.marks); if (r) mg.setAttribute('transform', `rotate(${r} ${x} ${y})`);
        const mw = k === 'wall' ? 30 : Math.min(w * .8, 170); stand(T, mg, f, x, y + (k === 'wall' ? 38 : 12), k === 'wall' ? 76 : mw / ASP[f]);
        const z = hitZone(T, T.fx, x, y, big(w), big(h)); if (r) z.setAttribute('transform', `rotate(${r} ${x} ${y})`);
        return { el: z, ok: k === 'roof', k, mk: mg };
      });
    }
    /* 10장 누르는 자리 셋: 양말 속 / 선반 위 / 양말 옆 바닥 */
    function sockZones() {
      S.marks = T.el('g', { 'pointer-events': 'none' }, T.fx);
      const Z = [['sock', 757, 200, 300, 96, 'nb_prop_marker_sock'], ['shelf', 757, 72, 300, 96, 'nb_prop_marker_shelf'], ['floor', 740, 494, 200, 100, 'nb_prop_marker_floor']];   // 2026-12-08: 세로도 가로 자리 그대로(세로는 고르기 카드 줄로 누른다)
      return Z.map(([k, x, y, w, h, f]) => {
        const mw = Math.min(w * .7, 180), mk = stand(T, S.marks, f, x, y + (k === 'sock' ? 36 : 12), mw / ASP[f]);
        return { el: hitZone(T, T.fx, x, y, big(w), big(h)), ok: k === 'sock', k, mk };
      });
    }

    const SC = [
      [1, '고요한 집'], [2, '달콤한 사탕 꿈'], [3, '쿵쾅! 무슨 소리지?'], [4, '창문을 열자'], [5, '작은 썰매와 순록 여덟'], [6, '이름 부르기'],
      [7, '지붕 위로'], [8, '굴뚝에서 쿵'], [9, '산타 할아버지의 모습'], [10, '양말 속에 쏙'], [11, '굴뚝 위로 쑤욱'], [12, '메리 크리스마스'],
    ];
    window.__nb = { scene: 0 };

    /* ================= 읽어 주기 ================= */
    if (T.reading()) {
      const READ_ACTS = {
        set(n) { window.__nb.scene = +n; SET[+n](); music(TRACK[+n]); return null; },
        b(name, a) { const f = B[name]; if (!f) { console.warn('[nb] 모르는 동작', name); return null; } const r = f(a); return r && r.then ? r : null; },
        /* 대사와 함께 움직임(기다리지 않음): 놀이 모드의 Promise.all([동작, 대사]) 와 같다 */
        par(name, a) { const f = B[name]; if (f) { try { const r = f(a); if (r && r.catch) r.catch(e => console.warn('[nb]', name, e)); } catch (e) { console.warn('[nb]', name, e); } } return null; },
        cut(id) { return cut(id); },
        /* 조작 대신 저절로 */
        auto(k) {
          if (k === 'roof') return B.roofOK();
          if (k === 'nose') return B.shine('nose');
          if (k === 'beard') return B.shine('beard');
          if (k === 'fill') return B.fill();
          if (k === 'wave') return B.wave();
          return null;
        },
        settle() { return null; },
        finale() { finaleMusic(); return null; },   // 맨 끝 축하 음악(대본 마지막 줄 after)
      };
      const RW = Object.create(T);
      /* 녹음 없는 줄: 엔진 읽어 주기는 바로 건너뛰지만(recordedOnly), 녹음 전에는 글자만 읽을 만큼 띄우고 넘어간다(소리 없음, TTS 없음) */
      const hasClip = t => { try { const en = typeof englishOn === 'function' && englishOn(); return en ? !!(NARRATION_CLIPS_EN[t] && NARRATION_CLIPS_EN[t].c) : !!(typeof NARRATION_CLIPS !== 'undefined' && NARRATION_CLIPS[t]); } catch (e) { return false; } };
      RW.say = (text, o = {}) => (cue(KEY[text]), T.say(text, hasClip(text) ? o : { ...o, recordedOnly: false }));
      try { await T.readPlay.call(RW, READ_ACTS); await finaleWait(); } finally { mOff(3); }
      window.__nb.scene = 13;
      return MORAL;
    }

    const from = Math.max(1, Math.min(12, +QS.get('from') || 1));
    let first = true;
    for (const [n, label] of SC) {
      if (n < from) continue;
      window.__nb.scene = n;
      if (first) { SET[n](); await T.curtain(true); first = false; }
      else await T.sceneCard(tr(label), () => SET[n]());
      window.__nb.ready = n;
      await PLAY[n]();
    }
    window.__nb.scene = 13;
    finaleMusic(); await finaleWait();   // 맨 끝 축하 음악(배경 음악은 finaleMusic 이 끈다)
    mOff(3);
    T.finale(); await sleep(1200);
    return MORAL;
  }

  const sub = (() => { try { return typeof englishOn === 'function' && englishOn() ? 'A Visit from St. Nicholas' : ''; } catch (e) { return ''; } })();   // 원제는 영어 모드에서만(PLAN 판단 9)
  Tale.mount({ title: '크리스마스 전날 밤', subtitle: sub, read: true, run: T => run(Tale.api) });
})();
