/* 여우와 두루미 — 임시 도형(그레이박스) 버전. 기획: TALES_PLAN_2.md §15
   여우는 납작 접시에, 두루미는 목이 긴 병에 음식을 낸다 → 서로 못 먹는다 → 왜 그랬을까? → 입 모양에 맞는 그릇 고르기 → 함께 먹는 잔치.
   순화: 원작처럼 골탕으로 끝내지 않고, 마지막에 서로 사과하고 각자 맞는 그릇으로 함께 먹는다. */
(() => {
  const C = { cream: '#F6ECD8', gold: '#D9A94E', persimmon: '#E8703A', bean: '#A93B32', bark: '#6B4A32', pine: '#3F6B4F',
    indigo: '#1F2A56', lav: '#8B7BB8', snow: '#F4F6FA', amber: '#F2B366', leaf: '#6E9A5B', ink: '#2E241C', pink: '#E8A0A0',
    sky: '#F2DFA8', grass: '#7c9a58', dirt: '#d9b98a', fox2: '#C85A2A', wood: '#b98f4a', water: '#4f6f9a', wall: '#E9D9B5' };

  /* ---------- 작은 도우미 ---------- */
  const rotO = (n, x, y) => { n.style.transformBox = 'view-box'; n.style.transformOrigin = `${x}px ${y}px`; return n; };
  const hit = (T, g, x, y, w, h) => T.el('rect', { x, y, width: w, height: h, fill: 'transparent' }, g);
  const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  /* 실제 효과음 → 없으면 합성음 */
  const sfx = (T, name, fb, vol) => AudioFX.sfx(name, vol) || (fb ? fb() : (AudioFX[name] && AudioFX[name]()));
  const peckSnd = T => sfx(T, 'knock', () => T.tone([1800, 1400], .06, { type: 'square', vol: .14 }), .6);
  /* 2026-11-21 ElevenLabs 녹음 먼저(sounds/CREDITS.md), 못 불러왔으면 합성음 */
  const rec = (n, v) => { try { return !!AudioFX.sfx(n, v); } catch (e) { return false; } };
  const lickSnd = T => { if (rec('el_lick', .8)) return; T.tone([500, 700], .1, { type: 'sine', vol: .18 }); T.tone([500, 750], .1, { type: 'sine', vol: .18, when: .16 }); };
  const sipSnd = T => { if (rec('el_sip', .8)) return; T.tone([900, 1300], .08, { type: 'sine', vol: .16 }); T.tone([900, 1400], .08, { type: 'sine', vol: .16, when: .14 }); };
  const bubbleSnd = T => rec('bubbles', .45) || T.tone([300 + Math.random() * 200, 700], .09, { type: 'sine', vol: .16 });
  const craneCall = T => { if (rec('el_crane_call', .75)) return; T.tone([700, 1000], .18, { type: 'triangle', vol: .14 }); T.tone([1000, 800], .2, { type: 'triangle', vol: .12, when: .2 }); };

  /* 머리(부리·주둥이) 끝이 target(월드 좌표)을 향하도록 돌리는 각도(로컬, deg) */
  function aim(a, pivot, tip, [tx, ty]) {
    const w = ([x, y]) => [a.x + a.flip * a.scale * x, a.y + a.scale * y];
    const [px, py] = w(pivot), [qx, qy] = w(tip);
    let d = (Math.atan2(ty - py, tx - px) - Math.atan2(qy - py, qx - px)) * 180 / Math.PI;
    while (d > 180) d -= 360; while (d < -180) d += 360;
    return d * a.flip;
  }

  /* ================= 페이퍼아트 그림 (assets/v3w/fc_*.webp) =================
     null이거나 파일을 못 불러오면 그 자리는 아래 임시 도형(그레이박스)으로 그린다. 새 그림이 나오면 여기 한 줄만 바꾸면 된다.
     배경은 장면마다 한 장을 무대에 꽉 채워 깐다. 분할 화면은 부엌·두루미 방 그림을 반씩 잘라 쓴다.
     - crane_head / crane_body: 서 있는 두루미를 목(머리 포함)과 몸통으로 나눈 것 (같은 캔버스). 목만 돌려서 부리로 콕·쪽쪽
     - fox_stuck: 코 낀 여우 그림 속 호리병을 지운 것 → 장면의 긴 병에 코를 넣는다
     - plate_empty + plate_soup: 납작 접시를 빈 접시와 국물 한 장으로 나눈 것 (핥핥 → 국물이 줄어든다)
     - cut_stuck: 다시 뽑은 그림(여우 코가 키 큰 병에 쏙 낌)
     - mouth_*: 입 모양 카드용 얼굴 (나비는 말린 더듬이가 빨대 역할)
     - feast_table: 잔치 식탁(빨간 천, 손님 앞) · invite: 초대장 봉투 — 코드 도형을 대신하는 그림
     - 쓰지 않는 그림: crane_peck (고개를 바닥까지 숙인 자세 — 이 동화의 접시·병은 높이 있어서 목 돌리기로 대신) */
  const AS = '../../assets/';
  const BG = {
    /* 2026-10-23 화려한 재기획(VISUAL_PLAN.md): 낮 장면은 다층 v2, 밤 잔치·두루미 집 해 질 녘은 라이트박스(lb). 탁자·창·집·연못 자리는 원본과 같다(겹쳐 확인) */
    forest: 'v3w/fc_bg_forest_v2.webp', kitchen: 'v3w/fc_bg_kitchen_v3.webp', high: 'v3w/fc_bg_high_v3.webp', pondhouse: 'v3w/fc_bg_pondhouse_v2.webp',
    crane_room: 'v3w/fc_bg_crane_room_v2.webp', feast_day: 'v3w/fc_bg_feast_day_v2.webp', feast_night: 'v3w/fc_lb_feast_night.webp',
    pond_dusk: 'v3w/fc_lb_pondhouse_dusk.webp', // 두루미가 "놀러 와~" 부를 때 크로스페이드
  };
  const ART = {
    fox_stand: 'v3w/fc_fox_stand.webp', fox_lick: 'v3w/fc_fox_lick.webp', fox_sorry: 'v3w/fc_fox_sorry.webp', fox_stuck: 'v3w/fc_fox_stuck.webp',
    crane_head: 'v3w/fc_crane_head.webp', crane_body: 'v3w/fc_crane_body.webp', crane_sad: 'v3w/fc_crane_sad.webp', crane_sorry: 'v3w/fc_crane_sorry.webp',
    duck: 'v3w/fc_duck.webp', butterfly: 'v3w/fc_butterfly.webp', pot: 'v3w/fc_pot.webp',
    plate: 'v3w/fc_plate.webp', plate_empty: 'v3w/fc_plate_empty.webp', plate_soup: 'v3w/fc_plate_soup.webp',
    bottle: 'v3w/fc_bottle.webp', bowl: 'v3w/fc_bowl.webp', flower: 'v3w/fc_flower.webp',
    mouth_crane: 'v3w/fc_mouth_crane.webp', mouth_fox: 'v3w/fc_mouth_fox.webp', mouth_duck: 'v3w/fc_mouth_duck.webp', mouth_butterfly: 'v3w/fc_mouth_butterfly.webp',
    cut_peck: 'v3w/fc_cut_peck.webp', cut_lick: 'v3w/fc_cut_lick.webp', cut_stuck: 'v3w/fc_cut_stuck.webp', cut_sorry: 'v3w/fc_cut_sorry.webp',
    feast_table: 'v3w/fc_feast_table.webp', invite: 'v3w/fc_invite.webp',
  };
  const artOK = {}, bgOK = {};
  const artUrl = k => (ART[k] && artOK[k] !== false ? AS + ART[k] : null);
  const bgUrl = k => (BG[k] && bgOK[k] !== false ? AS + BG[k] : null);
  /* 2026-10-20 새 그림은 비율이 달라져서 상자 폭·높이를 새 그림 크기에 맞춰 다시 계산(같은 눈금) */
  /* 그림 상자 [x, y, w, h] (발끝 0,0 기준, 무대 단위) — 같은 인물은 자세가 바뀌어도 머리·몸 크기가 같게 맞췄다 (변환 스크립트 conv_fc.py) */
  const BOX = {
    fox_stand: [-102, -168.4, 187.4, 168.4], fox_lick: [-106.2, -150.3, 172.9, 150.3], fox_sorry: [-84.5, -166, 166.3, 166], fox_stuck: [-209.1, -215.4, 236, 218.8],
    crane_head: [-119.6, -249.8, 107.6, 139], crane_body: [-59.8, -183.4, 170.8, 183.4], crane_sad: [-100.6, -239.8, 208.3, 239.8], crane_sorry: [-99.9, -237.3, 207, 237.3], // 두루미: 새 그림은 머리(목 포함)와 몸이 따로 큰 조각 → 키 250에 맞춰 몸 배율 .369, 머리 .63배, 시무룩·미안 그림은 몸통 폭(420÷349·322 배)으로 몸 조각과 같은 크기
    duck: [-56, -129.8, 111.9, 129.8], butterfly: [-52.9, -129, 105.8, 86.3], pot: [-112.7, -219.4, 225.3, 219.4],
    plate: [-75, -77, 150, 77], plate_empty: [-73.8, -91, 147.6, 91], plate_soup: [-73.8, -86, 147.6, 86],
    /* 2026-12-10 긴 유리병(120×493, 입구 가운데 px 143.5/286): 높이는 옛 호리병 그대로, 폭만 좁아짐 */
    bottle: [-22.6, -184.9, 45, 184.9], bowl: [-64, -98.3, 127.9, 98.3], flower: [-55.4, -129.7, 86.3, 129.7],
    invite: [-45, -68, 89.8, 67.6], feast_table: [30, 392, 940, 940 * 284 / 1200],
  };
  /* 코 낀 여우(411×381): 그림 속 여우가 선 그림보다 작게 그려져 있다(귀 길이·꼬리 폭·볼 동그라미가 선 그림의 0.6배) → 상자를 1.93배(236 폭, 배율 .574)로 다시 잼 (2026-11-02, 예전 122.6 폭은 선 여우보다 훨씬 작아 보였다).
     코 끝 px(140,98) = FOX_STUCK_NOSE, 발끝은 상자 바닥(무대 0) 근처 */
  const FOX_STUCK_S = 236 / 411;
  const FOX_ART_NOSE = [-101, -115.4], FOX_STUCK_NOSE = [-209.1 + 140 * FOX_STUCK_S, -215.4 + 98 * FOX_STUCK_S];
  const CRANE_ART_PIV = [-26.6, -138.2], CRANE_ART_TIP = [-119.6, -156.8];
  /* 그림 한 장: BOX 자리에. 바깥 g(그림자) 안에 그림 */
  let clipN = 0;
  function pic(T, g, key, { shadow = true, box, clipX } = {}) {
    const u = artUrl(key); if (!u) return null;
    const [x, y, w, h] = box || BOX[key];
    const wrap = T.el('g', shadow ? { filter: 'url(#pp)' } : {}, g);
    const im = T.el('image', { href: u, x, y, width: w, height: h, preserveAspectRatio: 'none' }, wrap);
    if (clipX != null) { // 이 x(무대 단위) 왼쪽은 잘라 낸다 (새 코 낀 그림 속 작은 호리병을 빼고 장면의 긴 병에 코를 넣는다)
      const id = 'fcClip' + (++clipN), cp = T.el('clipPath', { id }, wrap);
      T.el('rect', { x: clipX, y: y - 5, width: x + w - clipX + 5, height: h + 10 }, cp);
      im.setAttribute('clip-path', `url(#${id})`);
    }
    return wrap;
  }
  /* 배경 그림: 무대 1000×560을 덮고 가장자리를 조금 더 덮는다 (그림 비율 1760:992). 그림 밖(세로 화면에서 물러설 때)은 끝 색으로 */
  const BG_EDGE = { forest: ['#85b5a6', '#617c4e'], kitchen: ['#763e23', '#7b4833'], high: ['#c6874b', '#d3923a'], pondhouse: ['#8db7cd', '#748446'],
    crane_room: ['#975d36', '#dea156'], feast_day: ['#98b2ae', '#617347'], feast_night: ['#3e325d', '#936e33'], pond_dusk: ['#9f7690', '#725945'] };
  /* 층 소품(VISUAL_PLAN §1): 누름 없음. 중간 층은 T.bg(배우 뒤), 앞 가림 층은 T.fx(배우 위). (cx, y) = 가운데·발끝(top 이면 윗변) */
  const LAYER = { flowers_front: 1.39, herb_bunch: .55, lantern_string: 2.5714, reeds_pond: .6633, bunting: 3.8793, fern_front: 1.2983 };
  function layer(T, k, cx, y, h, { front = false, flip = false, top = false } = {}) {
    const w = h * LAYER[k], g = T.el('g', { filter: 'url(#pp)', style: 'pointer-events:none' }, front ? T.fx : T.bg);
    if (flip) g.setAttribute('transform', `translate(${2 * cx},0) scale(-1,1)`);
    return T.el('image', { href: AS + 'v3w/fc_layer_' + k + '.webp', x: cx - w / 2, y: top ? y : y - h, width: w, height: h, preserveAspectRatio: 'none' }, g);
  }
  function bgImage(T, key, { dx = 0, parent, clip } = {}) {
    const u = bgUrl(key); if (!u) return null;
    const w = 1080, h = w * 992 / 1760, x = -40 + dx, y = -24;
    const p = parent || T.bg;
    const [top, bot] = BG_EDGE[key] || ['#cfe3ee', '#77693f'];
    if (!parent) {
      T.el('rect', { x: -1400, y: -1400, width: 3800, height: 1400 + y + h / 2, fill: top }, p);
      T.el('rect', { x: -1400, y: y + h / 2, width: 3800, height: 2000, fill: bot }, p);
    }
    const im = T.el('image', { href: u, x, y, width: w, height: h, preserveAspectRatio: 'none' }, p);
    if (clip) im.setAttribute('clip-path', `url(#${clip})`);
    return im;
  }
  /* 기분 자세: 그림이면 자세 그림을 바꾸고, 그레이박스면 고개를 숙인다 */
  function mood(a, m) {
    if (a.parts.setPose) { a.parts.head.style.transform = ''; a.parts.setPose(a.key === 'fox' && m === 'sad' ? 'sorry' : (m || 'stand')); return; } // 여우는 시무룩 = 미안해 자세(앉아서 고개 숙임)
    a.parts.head.style.transform = m ? `rotate(${a.key === 'fox' ? (m === 'sorry' ? -18 : -15) : (m === 'sorry' ? -14 : (a.parts.sadDeg || -18))}deg)` : '';
  }
  const clampDeg = (d, m) => (m ? Math.max(-m, Math.min(m, d)) : d);
  const aimP = (a, target) => clampDeg(aim(a, a.parts.PIV, a.parts.TIP, target), a.parts.maxDeg);

  /* ================= 인물 (모두 왼쪽을 보고 선다, 발끝 0,0) ================= */
  const FOX_PIV = [-40, -75], FOX_TIP = [-132, -94];
  function drawFoxArt(T, g) {
    const { el } = T;
    const all = rotO(el('g', {}, g), ...FOX_ART_NOSE);
    const head = rotO(el('g', {}, all), -30, 0); // 몸 전체가 앞발을 축으로 살짝 숙인다
    const poses = {};
    ['fox_stand', 'fox_lick', 'fox_sorry'].forEach(k => { poses[k.slice(4)] = pic(T, head, k); });
    const legs = rotO(el('g', {}, head), ...FOX_STUCK_NOSE); // 코 낀 자세: 코를 축으로 대롱대롱
    poses.stuck = pic(T, legs, 'fox_stuck', { clipX: -209.1 + 140 * FOX_STUCK_S }); // 2026-10-20 새 그림: 코 끝 px(140,98)을 코 자리로, 그림 속 호리병(왼쪽)은 자른다
    const setPose = n => Object.entries(poses).forEach(([k, p]) => { if (p) p.style.display = k === (poses[n] ? n : 'stand') ? '' : 'none'; });
    setPose('stand');
    hit(T, head, -110, -170, 215, 170);
    const tail = el('g', {}, g);
    const flag = n => ({ setAttribute: (k, v) => { if (k === 'opacity') setPose(+v ? n : 'stand'); } });
    return { all, head, legs, tail, tongue: flag('lick'), blush: flag('sorry'), setPose, art: true,
      PIV: [-30, 0], TIP: FOX_ART_NOSE, maxDeg: 22, kick: 6 };
  }
  function drawFox(T, g) {
    if (artUrl('fox_stand')) return drawFoxArt(T, g);
    const { el, paper } = T;
    const all = rotO(el('g', {}, g), -130, -94);
    const tail = rotO(el('g', {}, all), 38, -60);
    paper(tail, [
      ['path', { d: 'M36 -52 Q104 -46 118 -104 Q124 -134 100 -146 Q92 -96 34 -76 Z', fill: C.persimmon }],
      ['path', { d: 'M100 -146 Q124 -134 118 -104 Q108 -120 92 -124 Z', fill: C.cream }],
    ]);
    const legs = rotO(el('g', {}, all), 0, -44);
    paper(legs, [-40, -18, 12, 34].map(x => ['rect', { x, y: -42, width: 13, height: 42, rx: 6, fill: C.fox2 }]));
    paper(legs, [-40, -18, 12, 34].map(x => ['rect', { x: x - 1, y: -9, width: 15, height: 9, rx: 4, fill: C.ink }]));
    paper(all, [['ellipse', { cx: 0, cy: -58, rx: 56, ry: 30, fill: C.persimmon }], ['ellipse', { cx: -24, cy: -50, rx: 26, ry: 15, fill: C.cream }]]);
    const head = rotO(el('g', {}, all), ...FOX_PIV);
    paper(head, [
      ['path', { d: 'M-80 -116 L-74 -164 L-50 -126 Z', fill: C.persimmon }],
      ['path', { d: 'M-50 -124 L-34 -166 L-20 -118 Z', fill: C.persimmon }],
      ['path', { d: 'M-74 -124 L-72 -150 L-60 -128 Z', fill: C.ink }],
      ['path', { d: 'M-44 -126 L-35 -152 L-28 -122 Z', fill: C.ink }],
      ['circle', { cx: -55, cy: -100, r: 33, fill: C.persimmon }],
      ['path', { d: 'M-74 -114 L-132 -94 L-74 -76 Z', fill: C.persimmon }],
      ['path', { d: 'M-90 -90 L-132 -94 L-82 -78 Q-60 -68 -38 -84 Z', fill: C.cream }],
    ]);
    const tongue = el('ellipse', { cx: -116, cy: -80, rx: 12, ry: 6, fill: C.pink, opacity: 0 }, head);
    el('circle', { cx: -131, cy: -94, r: 7, fill: C.ink }, head);
    el('circle', { cx: -64, cy: -106, r: 5, fill: C.ink }, head);
    const blush = el('g', { opacity: 0 }, head);
    el('ellipse', { cx: -60, cy: -86, rx: 10, ry: 5, fill: C.pink }, blush);
    hit(T, g, -140, -170, 270, 170);
    return { all, head, tongue, legs, tail, blush, PIV: FOX_PIV, TIP: FOX_TIP };
  }
  const CRANE_PIV = [-25, -135], CRANE_TIP = [-112, -220];
  function drawCraneArt(T, g) {
    const { el } = T;
    const all = el('g', {}, g);
    const stand = el('g', {}, all);
    const head = rotO(el('g', {}, stand), ...CRANE_ART_PIV); // 목(머리 포함)만 돈다. 몸통이 위에 덮여 목 뿌리를 가린다
    pic(T, head, 'crane_head');
    hit(T, head, -122, -252, 112, 104);
    const body = pic(T, stand, 'crane_body');
    const poses = { stand, sad: pic(T, all, 'crane_sad'), sorry: pic(T, all, 'crane_sorry') };
    [body, poses.sad, poses.sorry].forEach(p => p && (p.style.pointerEvents = 'none')); // 몸통 그림이 위에서 머리·부리 터치를 가로채지 않게
    const setPose = n => Object.entries(poses).forEach(([k, p]) => { if (p) p.style.display = k === (poses[n] ? n : 'stand') ? '' : 'none'; });
    setPose('stand');
    return { all, head, setPose, art: true, PIV: CRANE_ART_PIV, TIP: CRANE_ART_TIP };
  }
  function drawCrane(T, g) {
    if (artUrl('crane_head') && artUrl('crane_body')) return drawCraneArt(T, g);
    const { el, paper } = T;
    const all = el('g', {}, g);
    paper(all, [['path', { d: 'M-8 -106 V0 M-22 0 H4 M14 -106 V0 M2 0 H28', stroke: C.ink, 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }]]);
    paper(all, [
      ['path', { d: 'M46 -142 Q102 -140 108 -94 Q86 -110 48 -110 Z', fill: C.ink }],
      ['ellipse', { cx: 12, cy: -126, rx: 54, ry: 30, fill: C.snow }],
      ['path', { d: 'M-12 -130 Q30 -150 62 -124', stroke: '#c9ccd4', 'stroke-width': 4, fill: 'none' }],
    ]);
    const head = rotO(el('g', {}, all), ...CRANE_PIV);
    paper(head, [
      ['path', { d: 'M-25 -135 Q-44 -180 -30 -220', stroke: C.ink, 'stroke-width': 14, fill: 'none', 'stroke-linecap': 'round' }],
      ['circle', { cx: -30, cy: -226, r: 17, fill: C.snow }],
      ['circle', { cx: -27, cy: -240, r: 8, fill: C.bean }],
      ['path', { d: 'M-44 -232 L-114 -220 L-44 -217 Z', fill: C.gold }],
    ]);
    el('circle', { cx: -36, cy: -229, r: 3.5, fill: C.ink }, head);
    hit(T, head, -120, -250, 110, 120);
    return { all, head, PIV: CRANE_PIV, TIP: CRANE_TIP };
  }
  function drawDuck(T, g) {
    const { el, paper } = T;
    if (artUrl('duck')) { // 그림: 몸 전체가 발끝 앞쪽을 축으로 꾸벅 (부리로 떠먹기)
      const head = rotO(el('g', {}, g), -30, 0);
      pic(T, head, 'duck'); hit(T, head, -62, -130, 124, 130);
      return { head, nod: 14 };
    }
    paper(g, [
      ['rect', { x: -14, y: -14, width: 9, height: 14, fill: C.persimmon }], ['rect', { x: 8, y: -14, width: 9, height: 14, fill: C.persimmon }],
      ['path', { d: 'M40 -62 L74 -78 L62 -44 Z', fill: C.snow }],
      ['ellipse', { cx: 6, cy: -46, rx: 52, ry: 34, fill: C.snow }],
      ['path', { d: 'M-4 -54 Q26 -68 44 -42 Q14 -30 -4 -54 Z', fill: '#dfe3ea' }],
      ['circle', { cx: -30, cy: -98, r: 28, fill: C.snow }],
    ]);
    const head = rotO(el('g', {}, g), -20, -80);
    paper(head, [['path', { d: 'M-50 -104 Q-104 -108 -108 -92 Q-104 -78 -50 -86 Z', fill: C.persimmon }]]);
    el('circle', { cx: -36, cy: -106, r: 4.5, fill: C.ink }, head);
    hit(T, g, -110, -130, 190, 130);
    return { head };
  }
  function drawButterfly(T, g) {
    const { el, paper } = T;
    if (artUrl('butterfly')) { // 그림: 종이 나비 전체가 날갯짓 (가운데 몸통 축으로 좌우 접힘)
      const wings = rotO(el('g', {}, g), 0, -88);
      pic(T, wings, 'butterfly');
      wings.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(.68)' }, { transform: 'scaleX(1)' }], { duration: 560, iterations: Infinity });
      hit(T, g, -60, -140, 120, 100);
      return { wings };
    }
    const wings = rotO(el('g', {}, g), 0, -88);
    paper(wings, [
      ['ellipse', { cx: -26, cy: -108, rx: 28, ry: 32, fill: C.persimmon, transform: 'rotate(-20 -26 -108)' }],
      ['ellipse', { cx: 26, cy: -108, rx: 28, ry: 32, fill: C.persimmon, transform: 'rotate(20 26 -108)' }],
      ['ellipse', { cx: -22, cy: -66, rx: 19, ry: 17, fill: C.gold }],
      ['ellipse', { cx: 22, cy: -66, rx: 19, ry: 17, fill: C.gold }],
    ]);
    [[-28, -112], [28, -112], [-22, -66], [22, -66]].forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 6, fill: C.cream }, wings));
    paper(g, [['ellipse', { cx: 0, cy: -86, rx: 7, ry: 30, fill: C.ink }], ['circle', { cx: 0, cy: -120, r: 10, fill: C.ink }]]);
    el('path', { d: 'M-4 -128 Q-14 -150 -22 -150 M4 -128 Q14 -150 22 -150', stroke: C.ink, 'stroke-width': 3, fill: 'none' }, g);
    el('path', { d: 'M-6 -114 Q-24 -114 -26 -100 Q-26 -88 -16 -88 Q-8 -88 -10 -96', stroke: C.bark, 'stroke-width': 3.5, fill: 'none', 'stroke-linecap': 'round' }, g);
    wings.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(.55)' }, { transform: 'scaleX(1)' }], { duration: 520, iterations: Infinity });
    hit(T, g, -60, -155, 120, 120);
    return { wings };
  }
  const GUESTS = {
    crane: { name: '두루미', draw: drawCrane, scale: 1.05 },
    fox: { name: '여우', draw: drawFox, scale: 1.05 },
    duck: { name: '오리', draw: drawDuck, scale: 1.25 },
    butterfly: { name: '나비', draw: drawButterfly, scale: .85 }, // 2026-10-24 사용자 결정: 1.3 은 두루미만큼 커 보여 작은 나비로(모든 장면 같은 크기)
  };
  function guest(T, parent, key, x, y, scale) {
    let parts;
    const a = T.actor(parent, x, y, g => { parts = GUESTS[key].draw(T, g); }, { scale: scale || GUESTS[key].scale });
    a.parts = parts; a.key = key; return a;
  }

  /* ================= 그릇·소품 (발끝 0,0) ================= */
  const dishArt = (T, g, k, [x, y, w, h]) => { if (!pic(T, g, k)) return false; hit(T, g, x, y, w, h); return true; };
  const DISH = {
    plate: { name: '납작 접시', top: -12, draw(T, g) {
      if (dishArt(T, g, 'plate', [-95, -80, 190, 90])) return;
      T.paper(g, [['ellipse', { cx: 0, cy: -10, rx: 90, ry: 14, fill: C.cream, stroke: C.gold, 'stroke-width': 4 }], ['ellipse', { cx: 0, cy: -12, rx: 66, ry: 7, fill: C.amber }]]);
      hit(T, g, -95, -80, 190, 90);
    } },
    bottle: { name: '긴 병', top: -184, draw(T, g) {
      if (dishArt(T, g, 'bottle', [-50, -190, 100, 190])) return;
      T.paper(g, [
        ['ellipse', { cx: 0, cy: -40, rx: 40, ry: 40, fill: C.pine }], ['circle', { cx: 0, cy: -96, r: 24, fill: C.pine }],
        ['rect', { x: -8, y: -178, width: 16, height: 66, fill: C.pine }], ['rect', { x: -13, y: -186, width: 26, height: 9, rx: 3, fill: C.gold }],
        ['rect', { x: -11, y: -124, width: 22, height: 7, rx: 3, fill: C.bean }],
      ]);
      T.el('path', { d: 'M-24 -56 Q-28 -32 -14 -14', stroke: C.leaf, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, g);
      hit(T, g, -50, -190, 100, 190);
    } },
    bowl: { name: '넓은 그릇', top: -50, draw(T, g) {
      if (dishArt(T, g, 'bowl', [-80, -100, 160, 100])) return;
      T.paper(g, [
        ['path', { d: 'M-74 -54 Q-70 0 0 0 Q70 0 74 -54 Z', fill: C.bean }],
        ['ellipse', { cx: 0, cy: -54, rx: 74, ry: 12, fill: '#7d2b25' }], ['ellipse', { cx: 0, cy: -52, rx: 64, ry: 8, fill: C.leaf }],
        ['path', { d: 'M-66 -30 Q0 -14 66 -30', stroke: C.gold, 'stroke-width': 4, fill: 'none' }],
      ]);
      hit(T, g, -80, -100, 160, 100);
    } },
    flower: { name: '꽃', top: -112, draw(T, g) {
      if (dishArt(T, g, 'flower', [-50, -150, 100, 150])) return;
      T.paper(g, [
        ['path', { d: 'M0 0 Q-6 -50 0 -98', stroke: C.pine, 'stroke-width': 7, fill: 'none' }],
        ['ellipse', { cx: -16, cy: -40, rx: 16, ry: 7, fill: C.leaf, transform: 'rotate(-30 -16 -40)' }],
        ['ellipse', { cx: 16, cy: -58, rx: 16, ry: 7, fill: C.leaf, transform: 'rotate(30 16 -58)' }],
        ...[0, 72, 144, 216, 288].map(d => ['circle', { cx: Math.cos(d * Math.PI / 180) * 19, cy: -112 + Math.sin(d * Math.PI / 180) * 19, r: 17, fill: C.persimmon }]),
        ['circle', { cx: 0, cy: -112, r: 12, fill: C.gold }],
      ]);
      hit(T, g, -45, -150, 90, 150);
    } },
  };
  function dish(T, parent, key, x, y, scale = 1) {
    const a = T.actor(parent, x, y, g => DISH[key].draw(T, g), { scale });
    a.key = key; return a;
  }
  function drawPot(T, g) {
    const { el, paper } = T;
    if (artUrl('pot')) { // 그림: 국자는 그림 안에 있다 → 젓기는 냄비 전체가 살짝 흔들린다. 거품은 국물 위(-130)에서 오른다
      const spoon = rotO(el('g', {}, g), 0, 0);
      pic(T, spoon, 'pot');
      const bubbles = el('g', { transform: 'translate(0,-4)' }, g);
      hit(T, g, -115, -220, 230, 220);
      return { spoon, bubbles, stir: 3 };
    }
    paper(g, [['path', { d: 'M-66 0 Q-56 -34 -34 -12 Q-22 -44 0 -14 Q22 -48 34 -12 Q56 -34 66 0 Z', fill: C.amber }]]);
    const spoon = rotO(el('g', {}, g), 0, -120);
    paper(spoon, [['rect', { x: -7, y: -236, width: 14, height: 124, rx: 7, fill: C.bark }], ['ellipse', { cx: 0, cy: -118, rx: 16, ry: 8, fill: C.bark }]]);
    paper(g, [
      ['path', { d: 'M-90 -112 Q-98 -22 -60 -18 H60 Q98 -22 90 -112 Z', fill: '#3a2a22' }],
      ['rect', { x: -102, y: -126, width: 204, height: 16, rx: 8, fill: C.ink }],
      ['ellipse', { cx: 0, cy: -122, rx: 84, ry: 6, fill: C.amber }],
    ]);
    const bubbles = el('g', {}, g);
    hit(T, g, -110, -240, 220, 240);
    return { spoon, bubbles };
  }
  function drawInvite(T, g) {
    if (!pic(T, g, 'invite')) T.paper(g, [
      ['rect', { x: -44, y: -60, width: 88, height: 60, rx: 5, fill: C.cream, stroke: C.gold, 'stroke-width': 3 }],
      ['path', { d: 'M-44 -60 L0 -26 L44 -60', stroke: C.gold, 'stroke-width': 3, fill: 'none' }],
      ['circle', { cx: 0, cy: -26, r: 9, fill: C.bean }],
    ]);
    hit(T, g, -55, -70, 110, 80);
  }
  function lantern(T, parent, x, y) {
    const { el, paper } = T;
    el('line', { x1: x, y1: -20, x2: x, y2: y - 30, stroke: C.bark, 'stroke-width': 3 }, parent);
    const glow = el('circle', { cx: x, cy: y, r: 62, fill: C.amber, opacity: .22 }, parent);
    glow.animate([{ opacity: .14 }, { opacity: .32 }, { opacity: .14 }], { duration: 1800 + Math.random() * 800, iterations: Infinity });
    paper(parent, [
      ['ellipse', { cx: x, cy: y, rx: 26, ry: 32, fill: C.amber }],
      ['rect', { x: x - 16, y: y - 38, width: 32, height: 9, rx: 3, fill: C.bean }], ['rect', { x: x - 16, y: y + 29, width: 32, height: 9, rx: 3, fill: C.bean }],
      ['path', { d: `M${x} ${y + 38} V${y + 60}`, stroke: C.bean, 'stroke-width': 4 }],
    ]);
  }

  /* ================= 배경 (장면마다 통판 1장) ================= */
  const sky = (T, fill) => T.el('rect', { x: -200, y: -200, width: 1400, height: 1000, fill }, T.bg);
  function forestBG(T) {
    if (bgImage(T, 'forest')) { layer(T, 'fern_front', 10, 600, 110, { front: true }); layer(T, 'flowers_front', 990, 600, 100, { front: true }); return; }
    const { el, paper } = T, b = T.bg;
    sky(T, C.sky);
    el('circle', { cx: 840, cy: 90, r: 44, fill: '#F6D98A' }, b);
    paper(b, [['path', { d: 'M-200 330 Q200 230 500 300 Q800 220 1200 310 V600 H-200 Z', fill: '#b9a25a' }]]);
    for (let i = 0; i < 9; i++) {
      const x = -30 + i * 130 + (i % 2) * 30, s = 1 + (i % 3) * .18;
      paper(b, [
        ['rect', { x: x - 9, y: 420 - 60 * s, width: 18, height: 60 * s, fill: C.bark }],
        ['path', { d: `M${x - 60 * s} ${420 - 50 * s} L${x} ${420 - 190 * s} L${x + 60 * s} ${420 - 50 * s} Z`, fill: i % 2 ? C.pine : C.leaf }],
      ]);
    }
    paper(b, [['rect', { x: -200, y: 420, width: 1400, height: 400, fill: C.grass }]]);
    paper(b, [['ellipse', { cx: 500, cy: 492, rx: 620, ry: 42, fill: C.dirt }]]);
    [[80, 450], [930, 455], [160, 540], [860, 545]].forEach(([x, y]) => paper(b, [['circle', { cx: x, cy: y, r: 9, fill: C.persimmon }], ['circle', { cx: x, cy: y, r: 4, fill: C.gold }]]));
  }
  function kitchenBG(T) {
    if (bgImage(T, 'kitchen')) { layer(T, 'herb_bunch', 560, -24, 140, { top: true }); return; }
    const { el, paper } = T, b = T.bg;
    sky(T, '#3a2519');
    paper(b, [['path', { d: 'M40 600 V210 Q40 30 500 30 Q960 30 960 210 V600 Z', fill: '#8a6344' }]]);
    el('circle', { cx: 790, cy: 170, r: 62, fill: C.sky }, b);
    el('circle', { cx: 790, cy: 170, r: 62, fill: 'none', stroke: C.bark, 'stroke-width': 10 }, b);
    el('path', { d: 'M728 170 H852 M790 108 V232', stroke: C.bark, 'stroke-width': 6 }, b);
    paper(b, [['rect', { x: 110, y: 190, width: 250, height: 12, fill: C.bark }]]);
    [[140, C.gold, 30], [190, C.bean, 40], [250, C.cream, 34], [310, C.pine, 44]].forEach(([x, f, h]) => paper(b, [['rect', { x: x - 16, y: 190 - h, width: 32, height: h, rx: 8, fill: f }]]));
    [[190, 70], [230, 60], [270, 76]].forEach(([x, h]) => paper(b, [['path', { d: `M${x} 40 V${40 + h}`, stroke: C.leaf, 'stroke-width': 10, 'stroke-linecap': 'round' }]]));
    paper(b, [['rect', { x: -200, y: 470, width: 1400, height: 300, fill: C.bark }]]);
  }
  function highBG(T) {
    if (bgImage(T, 'high')) return;
    const { el, paper } = T, b = T.bg;
    sky(T, C.wood);
    for (let i = -2; i < 14; i++) el('path', { d: `M${i * 90} -20 L${i * 90 + 60} 600`, stroke: '#a67c3d', 'stroke-width': 5 }, b);
    paper(b, [['ellipse', { cx: 500, cy: 440, rx: 440, ry: 160, fill: C.bean }], ['ellipse', { cx: 500, cy: 440, rx: 410, ry: 140, fill: 'none', stroke: C.gold, 'stroke-width': 6 }]]);
  }
  /* 그림: 탁자는 배경(부감 마루)에 있다 → 탁자 위에 빈 접시 + 국물 한 장 */
  const HIGH_PLATE = [497, 314, 1.35];
  function highTable(T, parent) {
    const { el, paper } = T;
    if (bgUrl('high') && artUrl('plate_empty') && artUrl('plate_soup')) {
      const [x, y, s] = HIGH_PLATE;
      const g = el('g', { transform: `translate(${x},${y}) scale(${s})` }, parent);
      pic(T, g, 'plate_empty');
      const soup = rotO(el('g', {}, g), 0, -45);
      pic(T, soup, 'plate_soup', { shadow: false });
      return { soup };
    }
    const g = el('g', {}, parent);
    paper(g, [['ellipse', { cx: 500, cy: 470, rx: 250, ry: 92, fill: '#8a6344' }], ['ellipse', { cx: 500, cy: 456, rx: 250, ry: 92, fill: '#C9A26A' }]]);
    paper(g, [['ellipse', { cx: 500, cy: 450, rx: 150, ry: 45, fill: C.cream, stroke: C.gold, 'stroke-width': 5 }]]);
    const soup = el('ellipse', { cx: 500, cy: 450, rx: 118, ry: 32, fill: C.amber }, g);
    rotO(soup, 500, 450);
    return { soup };
  }
  function pondHouseBG(T) {
    if (bgImage(T, 'pondhouse')) { layer(T, 'reeds_pond', 90, 560, 170); return; }
    const { el, paper } = T, b = T.bg;
    sky(T, C.sky);
    el('circle', { cx: 150, cy: 90, r: 40, fill: '#F6D98A' }, b);
    paper(b, [['path', { d: 'M-200 320 Q250 250 520 300 Q780 240 1200 300 V600 H-200 Z', fill: '#b9a25a' }]]);
    paper(b, [['rect', { x: -200, y: 420, width: 1400, height: 400, fill: C.grass }]]);
    paper(b, [['ellipse', { cx: 230, cy: 446, rx: 260, ry: 28, fill: C.water }], ['ellipse', { cx: 230, cy: 446, rx: 220, ry: 18, fill: C.lav }]]);
    for (let i = 0; i < 7; i++) {
      const x = 470 + i * 14;
      paper(b, [['path', { d: `M${x} 480 Q${x - 4} 420 ${x + 2} ${380 - (i % 3) * 20}`, stroke: C.pine, 'stroke-width': 5, fill: 'none' }], ['ellipse', { cx: x + 2, cy: 392 - (i % 3) * 20, rx: 5, ry: 14, fill: C.bark }]]);
    }
    paper(b, [
      ['rect', { x: 740, y: 300, width: 210, height: 160, fill: C.cream }],
      ['path', { d: 'M710 310 Q845 190 980 310 Z', fill: C.gold }],
      ['rect', { x: 820, y: 360, width: 56, height: 100, rx: 26, fill: C.bark }],
      ['circle', { cx: 775, cy: 360, r: 18, fill: C.sky, stroke: C.bark, 'stroke-width': 5 }],
    ]);
  }
  function lowBG(T) {
    if (bgImage(T, 'crane_room')) return;
    const { el, paper } = T, b = T.bg;
    sky(T, C.wall);
    paper(b, [['path', { d: 'M-200 -200 H1200 V150 H-200 Z', fill: '#C9A26A' }]]);
    for (let i = -4; i <= 4; i++) el('path', { d: `M${500 + i * 150} 150 L${500 + i * 70} -40`, stroke: C.bark, 'stroke-width': 16 }, b);
    el('rect', { x: -200, y: 140, width: 1400, height: 14, fill: C.bark }, b);
    paper(b, [['rect', { x: 110, y: 200, width: 170, height: 150, rx: 10, fill: C.sky }]]);
    el('ellipse', { cx: 195, cy: 330, rx: 70, ry: 14, fill: C.water }, b);
    el('path', { d: 'M110 275 H280 M195 200 V350', stroke: C.bark, 'stroke-width': 7 }, b);
    el('rect', { x: 110, y: 200, width: 170, height: 150, rx: 10, fill: 'none', stroke: C.bark, 'stroke-width': 10 }, b);
    paper(b, [['rect', { x: -200, y: 500, width: 1400, height: 300, fill: '#8a6344' }]]);
  }
  function lowTable(T, parent) {
    if (bgUrl('crane_room')) return; // 그림: 작은 탁자는 배경에 있다
    T.paper(parent, [
      ['rect', { x: 480, y: 440, width: 14, height: 62, fill: C.bark }], ['rect', { x: 626, y: 440, width: 14, height: 62, fill: C.bark }],
      ['rect', { x: 450, y: 424, width: 220, height: 20, rx: 8, fill: '#C9A26A' }],
    ]);
  }
  function splitBG(T) {
    const { el, paper } = T, b = T.bg;
    if (bgUrl('kitchen') && bgUrl('crane_room')) { // 그림: 왼쪽 = 여우 부엌(창문 쪽), 오른쪽 = 두루미 방(창문 쪽) — 부엌의 냄비·방의 탁자는 잘려 나간다
      sky(T, '#3e2614');
      const cl = el('clipPath', { id: 'fcSplitL' }, b); el('rect', { x: -1400, y: -1400, width: 1900, height: 3000 }, cl);
      const cr = el('clipPath', { id: 'fcSplitR' }, b); el('rect', { x: 500, y: -1400, width: 1900, height: 3000 }, cr);
      bgImage(T, 'kitchen', { dx: -400, parent: b, clip: 'fcSplitL' });
      bgImage(T, 'crane_room', { dx: 500, parent: b, clip: 'fcSplitR' });
      el('rect', { x: 488, y: -200, width: 24, height: 1000, fill: C.cream }, b);
      el('path', { d: 'M488 -200 V800 M512 -200 V800', stroke: C.gold, 'stroke-width': 5 }, b);
      return;
    }
    sky(T, C.cream);
    paper(b, [['rect', { x: -200, y: -200, width: 620, height: 1000, fill: '#8a6344' }], ['rect', { x: -200, y: 480, width: 620, height: 300, fill: C.bark }]]);
    paper(b, [['rect', { x: 580, y: -200, width: 620, height: 1000, fill: C.wall }], ['rect', { x: 580, y: 480, width: 620, height: 300, fill: C.wood }]]);
    el('circle', { cx: 120, cy: 110, r: 40, fill: C.sky, stroke: C.ink, 'stroke-width': 6 }, b);
    el('rect', { x: 860, y: 70, width: 90, height: 80, rx: 8, fill: C.sky, stroke: C.bark, 'stroke-width': 6 }, b);
    el('rect', { x: 420, y: -200, width: 160, height: 1000, fill: C.cream }, b);
    el('path', { d: 'M420 -200 V800 M580 -200 V800', stroke: C.gold, 'stroke-width': 8 }, b);
  }
  function feastBG(T, night) {
    if (bgImage(T, night ? 'feast_night' : 'feast_day')) { // 밤 그림(라이트박스)에는 초롱이 구멍으로 있다. 낮: 꽃 덤불 앞 가림(왼쪽 끝, 식탁 다리 쪽)
      if (!night) layer(T, 'flowers_front', 0, 600, 100, { front: true });
      return true;
    }
    const { el, paper } = T, b = T.bg;
    sky(T, night ? C.indigo : C.sky);
    if (night) {
      el('circle', { cx: 880, cy: 70, r: 34, fill: C.cream }, b);
      [[90, 60], [260, 40], [520, 30], [700, 55], [960, 150]].forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 3.5, fill: C.cream }, b));
    } else el('circle', { cx: 860, cy: 80, r: 40, fill: '#F6D98A' }, b);
    paper(b, [['path', { d: 'M-200 300 Q200 220 520 280 Q800 220 1200 290 V600 H-200 Z', fill: night ? '#2a355f' : '#b9a25a' }]]);
    paper(b, [['rect', { x: -200, y: 380, width: 1400, height: 400, fill: night ? '#2f4a3a' : C.grass }]]);
    if (!night) {
      el('path', { d: 'M-20 60 Q500 140 1020 60', stroke: C.bark, 'stroke-width': 3, fill: 'none' }, b);
      for (let i = 0; i < 12; i++) {
        const x = 20 + i * 84, y = 60 + Math.sin((i + .5) / 12 * Math.PI) * 60;
        paper(b, [['path', { d: `M${x - 22} ${y - 6} L${x + 22} ${y - 6} L${x} ${y + 34} Z`, fill: [C.bean, C.gold, C.pine][i % 3] }]]);
      }
    }
  }
  function feastTable(T, parent) {
    if (pic(T, parent, 'feast_table')) return; // 그림: 빨간 천 식탁, 손님 발을 가린다
    T.paper(parent, [
      ['rect', { x: 30, y: 394, width: 940, height: 20, rx: 6, fill: C.wall }],
      ['rect', { x: 40, y: 412, width: 920, height: 96, fill: C.bean }],
      ['path', { d: 'M40 426 H960', stroke: C.gold, 'stroke-width': 6 }],
    ]);
  }

  /* 화면 고정 동그라미 카드 (카메라 영향 없음) — 골라요 배지, 입 모양 확대 카드 */
  function badge(T, x, y, drawIcon, r = 70, magnifier = false) {
    const g = T.el('g', { transform: `translate(${x},${y})` }, document.getElementById('stage'));
    if (magnifier) T.paper(g, [['rect', { x: r * .62, y: r * .62, width: 22, height: 70, rx: 10, fill: C.bark, transform: `rotate(-45 ${r * .62} ${r * .62})` }]]);
    T.paper(g, [['circle', { r, fill: C.cream, stroke: C.gold, 'stroke-width': 8 }]]);
    drawIcon(g);
    g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
    return g;
  }
  const ICON = {
    plate: (T, g) => pic(T, g, 'plate', { box: [-58, -30.3, 116, 59.6] }) || T.paper(g, [['ellipse', { cx: 0, cy: 8, rx: 52, ry: 11, fill: C.cream, stroke: C.gold, 'stroke-width': 3 }], ['ellipse', { cx: 0, cy: 6, rx: 38, ry: 5, fill: C.amber }]]),
    bottle: (T, g) => { const s = T.el('g', { transform: 'translate(0,50) scale(.55)' }, g); DISH.bottle.draw(T, s); },
  };
  /* 입 모양 카드: 그림이면 얼굴 그림을 동그랗게 오려 넣는다 (나비는 그림 속 말린 더듬이가 빨대처럼 보여서 따로 빨대를 덧얹지 않는다 — 2026-10-29 사용자 결정: 겹치는 빨대 하나 빼기) */
  function mouthArt(T, g, k) {
    const u = artUrl('mouth_' + k); if (!u) return false;
    const id = 'fcMouthClip' + (++clipN);
    const cp = T.el('clipPath', { id }, g); T.el('circle', { r: 76 }, cp);
    const im = T.el('image', { href: u, x: -76, y: -76, width: 152, height: 152, preserveAspectRatio: 'xMidYMid slice' }, g);
    im.setAttribute('clip-path', `url(#${id})`);
    return true;
  }
  const MOUTH_GB = {
    crane: (T, g) => T.paper(g, [['circle', { cx: 34, cy: -6, r: 24, fill: C.snow }], ['circle', { cx: 38, cy: -26, r: 10, fill: C.bean }],
      ['path', { d: 'M16 -14 L-62 2 L16 6 Z', fill: C.gold }], ['circle', { cx: 28, cy: -8, r: 4, fill: C.ink }], ['path', { d: 'M40 16 Q44 40 36 60', stroke: C.ink, 'stroke-width': 14, fill: 'none' }]]),
    fox: (T, g) => T.paper(g, [['circle', { cx: 26, cy: -8, r: 36, fill: C.persimmon }], ['path', { d: 'M4 -26 L-48 -4 L4 16 Z', fill: C.persimmon }],
      ['circle', { cx: -46, cy: -4, r: 7, fill: C.ink }], ['circle', { cx: 18, cy: -18, r: 5, fill: C.ink }], ['ellipse', { cx: -24, cy: 18, rx: 20, ry: 10, fill: C.pink }]]),
    duck: (T, g) => T.paper(g, [['circle', { cx: 30, cy: -12, r: 30, fill: C.snow }], ['path', { d: 'M14 -20 Q-56 -26 -60 -4 Q-56 18 14 8 Z', fill: C.persimmon }], ['circle', { cx: 26, cy: -22, r: 5, fill: C.ink }]]),
    butterfly: (T, g) => T.paper(g, [['circle', { cx: 24, cy: -36, r: 18, fill: C.ink }], ['circle', { cx: 18, cy: -40, r: 4, fill: C.cream }],
      ['path', { d: 'M16 -22 Q-14 -6 -14 22 Q-14 48 12 48 Q34 48 34 30 Q34 16 20 18', stroke: C.bark, 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }]]),
  };
  const MOUTH = Object.fromEntries(Object.keys(MOUTH_GB).map(k => [k, (T, g) => mouthArt(T, g, k) || MOUTH_GB[k](T, g)]));

  /* ================= 먹기 연출 ================= */
  async function eat(T, g, d) {
    if (g.key === 'crane') {
      const deg = aimP(g, [d.x, d.y + DISH[d.key].top * d.scale + 14]);
      await T.anim(g.parts.head, [{ transform: 'rotate(0deg)' }, { transform: `rotate(${deg}deg)` }, { transform: `rotate(${deg * .85}deg)` }, { transform: `rotate(${deg}deg)` }, { transform: 'rotate(0deg)' }], 900);
      sipSnd(T); T.pop(g.x, g.y - 290 * g.scale, '쪽쪽', C.pine);
    } else if (g.key === 'fox') {
      const deg = aimP(g, [d.x, d.y - 10]);
      g.parts.tongue.setAttribute('opacity', 1);
      await T.anim(g.parts.head, [{ transform: 'rotate(0deg)' }, { transform: `rotate(${deg}deg)` }, { transform: `rotate(${deg * .8}deg)` }, { transform: `rotate(${deg}deg)` }, { transform: 'rotate(0deg)' }], 900);
      g.parts.tongue.setAttribute('opacity', 0);
      lickSnd(T); T.pop(g.x, g.y - 200 * g.scale, '핥핥', C.bean);
    } else if (g.key === 'duck') {
      AudioFX.animal('duck', .6) || T.tone([500, 380], .15, { type: 'square', vol: .12 });
      const nd = -(g.parts.nod || 30) * g.flip;
      await T.anim(g.parts.head, [{ transform: 'rotate(0deg)' }, { transform: `rotate(${nd}deg)` }, { transform: 'rotate(0deg)' }, { transform: `rotate(${nd}deg)` }, { transform: 'rotate(0deg)' }], 800);
      T.pop(g.x, g.y - 170 * g.scale, '냠냠', C.pine);
    } else {
      const x0 = g.x, y0 = g.y;
      await g.move(d.x, d.y - 40, 500);
      sipSnd(T); T.pop(d.x, d.y - 200, '쪽!', C.bean);
      await T.sleep(300);
      await g.move(x0, y0, 500);
    }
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
    const { el, sleep, say, actor, camTo, camSnap, josa } = T;
    let fox, crane;
    /* ---------- 효과음 (2026-10-28 SFX 배선): 놀이=만화 효과음, 읽어 주기=조용한 장소 소리만 ---------- */
    try { AudioFX.preloadSfx(['intro_playful', 'birds_chirp_1', 'pot_boil', 'water_pour_1', 'crickets_night_1', 'boing', 'whistle_down', 'surprise_sting', 'question', 'finale_happy']); } catch (e) { /* 소리 없이도 진행 */ }
    const isRead = () => { try { return !!T.reading(); } catch (e) { return false; } };
    let ambTok = 0; // 장면이 바뀌면 이전 재시도는 버린다
    const amb = (n, vol = .28, dur = 4) => { try { AudioFX.stopAmbient(.4); if (isRead()) { vol = vol * .8; dur = Math.min(dur, 5); } const tok = ++ambTok; if (!AudioFX.ambient(n, { vol, dur })) setTimeout(() => { if (tok === ambTok) { try { AudioFX.ambient(n, { vol, dur }); } catch (e) { /* 무시 */ } } }, 900); } catch (e) { /* 무시 */ } };
    const cue = (n, v = .9) => { try { if (isRead()) v *= .8; if (AudioFX.sfx(n, v) === false) console.warn('[sfx] 아직 못 불러옴:', n); } catch (e) { /* 무시 */ } };
    const stopAmb = () => { ambTok++; try { AudioFX.stopAmbient(.5); } catch (e) { /* 무시 */ } };
    /* 맨 끝 축하 음악(2026-10-31 사용자 지시): 팥죽과 같은 finale_happy(9.5초, sounds/CREDITS.md). 내레이션 동안은 엔진이 자동으로 낮춘다(ambient 덕킹). 끝 화면 전에 곡 끝까지 기다린다 */
    let finaleEnd = 0;
    const finaleMusic = () => { try { bgmOff(1.5); const o = { vol: isRead() ? .3 : .5, loop: false, fadeIn: .2, dur: 9.5 }; finaleEnd = Date.now() + 9500; if (!AudioFX.ambient('finale_happy', o)) setTimeout(() => { try { AudioFX.ambient('finale_happy', o); } catch (e) { /* 무시 */ } }, 900); } catch (e) { /* 무시 */ } };
    const finaleWait = () => (finaleEnd ? sleep(Math.max(0, Math.min(6000, finaleEnd - Date.now() - 600))) : Promise.resolve());
    /* ---------- 배경 음악·새 효과음 (2026-11-21 ElevenLabs, sounds/CREDITS.md 'ElevenLabs') ----------
       배경 음악은 시작 음악(12초) 뒤에 깔려 끝까지 되풀이한다(장면이 바뀌어도 이어짐). 내레이션 동안 엔진이 낮추고(DUCK), 읽어 주기는 더 작게.
       숲속 저녁 초대: 바순·오보에·피치카토·마림바의 장난스러운 곡. 끝 축하 음악 전에 끈다. 합성음이던 핥기·쪽쪽·두루미 울음·킁킁·킥킥·꼬르륵을 녹음으로. */
    try { AudioFX.preloadMusic(['el_fox_crane_bgm']); AudioFX.preloadSfx(['el_lick', 'el_sip', 'el_crane_call', 'el_sniff', 'el_sly_laugh', 'stomach_growl', 'xylo_down', 'sparkle', 'spring']); } catch (e) { /* 무시 */ }
    const BGM_VOL = () => (T.reading() ? 0.21 : 0.26);
    let bgmTok = 0, bgmName = '';
    const bgm = (n = 'el_fox_crane_bgm') => { try { bgmName = n; const tok = ++bgmTok; let k = 0; // 아직 못 불러왔으면 1초마다 다시(최대 12번)
      const go = () => { if (tok !== bgmTok) return; try { if (AudioFX.bgm(n, { vol: BGM_VOL(), fadeIn: 2.5, xfade: 2 })) return; } catch (e) { return; } if (++k < 12) setTimeout(go, 1000); }; go(); } catch (e) { /* 무시 */ } };
    const bgmDip = (sec, level = 0) => { try { const h = AudioFX.bgmNow && AudioFX.bgmNow(); if (h) h.dip(sec, level); } catch (e) { /* 무시 */ } };
    const bgmOff = (f = 2) => { bgmTok++; try { AudioFX.stopBgm(f); } catch (e) { /* 무시 */ } };
    const elfx = (n, v, alt) => { try { if (T.reading()) v *= .8; if (AudioFX.sfx(n, v)) return true; } catch (e) { /* 무시 */ } if (alt) try { alt(); } catch (e) { /* 무시 */ } return false; };
    let introDone = false; afterIntro = () => { if (introDone) return; introDone = true; bgm(); };
    const bgmFor = n => { if (!introDone) return; if (n !== bgmName) bgm(n); }; // 시작 음악 전에는 바꾸지 않는다(끝나면 본 곡부터)
    const sniffSnd = () => elfx('el_sniff', .8, () => T.tone([1200, 900], .08, { type: 'sine', vol: .1 })); // 킁킁
    const foxLaugh = () => elfx('el_sly_laugh', .8, () => AudioFX.laugh()); // 여우 킥킥(악기 웃음)
    const growlSnd = () => elfx('stomach_growl', .7, () => T.tone([500, 300], .5, { type: 'sine', vol: .14 })); // 배 꼬르륵
    const dizzySnd = () => { let ok = false; try { ok = !!(AudioFX.hasSting && AudioFX.hasSting('dizzy') && AudioFX.sting('dizzy') !== false); } catch (e) { /* 무시 */ } if (!ok) [0, .15, .3].forEach(w => T.tone([700, 500], .12, { type: 'triangle', vol: .14, when: w })); }; // 엉덩방아 뒤 빙글빙글(만화 스팅)
    /* ---------- 세로 화면 시점 (2026-12-08 사용자 결정 '가로 자리 그대로 + 부드러운 시점 이동') ----------
       인물·소품은 가로와 같은 좌표에 둔다(예전 세로 전용 좌표·전체 축소(.72~.85배)·T.fitTo 는 없앴다: 7장 여우가 병에 63% 겹치고,
       2·3·5장에서 여우·두루미가 반만 걸리던 원인). 세로에서 보이는 무대 폭(T.viewWidth(): 폰 약 450~500, 아이패드 약 780)만큼만 보이므로
       장면 시작과 사건이 바뀔 때마다 카메라를 그쪽으로 0.7~1.5초에 옮긴다(see). 가로(meet)에서는 아무것도 하지 않는다(가로 모습 그대로).
       본보기: tales/elves_shoemaker 의 see. 배우 폭은 그림 상자(getBBox)로 잰다 */
    const RD = T.reading();
    const QS = (() => { try { return new URLSearchParams(location.search); } catch (e) { return new URLSearchParams(''); } })();
    const P = () => T.viewWidth() < 990;
    const VPAD = 6;
    let ALL = [];   // 반 걸림 검사 대상(장면마다 그 장면 인물로 채운다)
    let aim = { c: 500, z: 1 };   // 세로에서 카메라가 향하는 곳(이동 중이어도 도착 자리)
    const shown = a => !!(a && a.pos && a.pos.isConnected && a.pos.style.display !== 'none');
    const actorSpan = a => {
      let b = null; try { b = a.body.getBBox(); } catch (e) { b = null; }
      if (!b || !b.width) return [a.x - 40, a.x + 40];
      const s = a.scale || 1, f = a.flip || 1, x1 = a.x + f * s * b.x, x2 = a.x + f * s * (b.x + b.width);
      return [Math.min(x1, x2), Math.max(x1, x2)];
    };
    const elSpan = n => {
      try {
        const b = n.getBBox(), m = T.world.getScreenCTM().inverse().multiply(n.getScreenCTM());
        const xs = [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].map(([x, y]) => m.a * x + m.c * y + m.e);
        return [Math.min(...xs), Math.max(...xs)];
      } catch (e) { return null; }
    };
    const spanOf = (it, other = false) => {
      if (Array.isArray(it)) return it;
      if (typeof it === 'number') return [it - 14, it + 14];
      if (it && it.body && it.pos) { if (!shown(it) || (other && +getComputedStyle(it.pos).opacity < .05)) return null; return actorSpan(it); }
      if (it && it.getBBox && it.isConnected) return elSpan(it);
      return null;
    };
    const union = list => list.map(it => spanOf(it)).filter(Boolean).reduce((u, s) => (u ? [Math.min(u[0], s[0]), Math.max(u[1], s[1])] : [s[0], s[1]]), null);
    /* 배우 a 가 x 에 섰을 때의 폭(걸어가는 중인 인물은 도착 자리로 잰다) */
    const at = (a, x) => { const s = a && a.body ? actorSpan(a) : null; return s ? [s[0] - a.x + x, s[1] - a.x + x] : [x - 60, x + 60]; };
    let lastSee = null;
    /* see(꼭, 되도록, 시간, o): '꼭'이 모두 화면 안에 들어오게 하고 남는 폭은 '되도록' 쪽으로 기울인다. 옆으로만 옮긴다(o.z 기본 1, 전체 축소 없음).
       그 자리에 다른 인물이 반만 걸리면 다 넣거나 다 빼도록 조금 민다. 확대 그대로 밀어서는 안 될 때만 1.02~1.08 배로 아주 조금 당겨 본다.
       o.skip: 반 걸림 검사에서 뺄 인물(마주 보는 상대의 얼굴만 걸쳐 보여도 되는 때) */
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
      const z0 = o.z || 1, r1 = seeAt(must, want, o, z0);
      if (!r1.bad) return { c: r1.c, z: z0 };
      for (const k of [1.02, 1.04, 1.06, 1.08]) { const r = seeAt(must, want, o, z0 * k); if (!r.bad) return { c: r.c, z: z0 * k }; }
      return { c: r1.c, z: z0 };
    }
    let camBusy = 0;
    const see = (must, want = null, dur = 1100, o = {}) => {
      if (!union(must)) return Promise.resolve();   // 잴 것이 없으면(장면이 바뀌어 무대에서 빠진 인물 등) 그대로 둔다
      lastSee = [must, want, o];
      if (!P()) return Promise.resolve();
      const { c, z } = seeCZ(must, want, o);
      aim = { c, z };
      if (QS.get('camlog')) (window.__fcCam = window.__fcCam || []).push({ c: Math.round(c), z, W: Math.round(T.viewWidth()), must: union(must), want: want && union(want) });   // 검수용(?camlog=1)
      /* 앞 이동이 아직 도는 중이면 지금 보이는 자리에서 멈추고 거기서 이어 간다 */
      if (camBusy) { try { const cam = document.getElementById('cam'), m = new DOMMatrix(getComputedStyle(cam).transform); cam.getAnimations().forEach(a => a.cancel()); if (m.a > 0) camSnap((500 - m.e) / m.a, (280 - m.f) / m.a, m.a); } catch (e) { /* 무시 */ } }
      if (!dur || (RD && document.hidden) || T.readInstant()) { camSnap(c, 280, z); return Promise.resolve(); }
      camBusy++;
      return camTo(c, 280, z, dur).finally(() => { camBusy--; });
    };
    /* 화면을 돌리면: 세로가 되면 마지막 시점으로, 가로가 되면 무대 전체로 */
    try { matchMedia('(orientation: portrait)').addEventListener('change', () => setTimeout(() => { if (P()) { if (lastSee) { const v = seeCZ(...lastSee); aim = v; camSnap(v.c, 280, v.z); } } else camSnap(500, 280, 1); }, 120)); } catch (e) { /* 무시 */ }
    /* 지금 시점에서 list 가 보이는 몫(0~1) */
    const seenPart = list => { const U = union(list); if (!U || U[1] <= U[0]) return 1; const hw = T.viewWidth() / aim.z / 2; return Math.max(0, Math.min(U[1], aim.c + hw) - Math.max(U[0], aim.c - hw)) / (U[1] - U[0]); };
    /* 세로: 효과 글자(콕!, 꼬르륵 등)가 보이는 폭 밖에 뜨지 않게 x 를 안으로 당긴다. 가로는 그대로 */
    const popX = (x, m = 64) => { if (!P()) return x; const hw = T.viewWidth() / aim.z / 2; return Math.max(aim.c - hw + m, Math.min(aim.c + hw - m, x)); };
    /* 세로: 말하는 인물이 화면 밖이면(2026-12-08 지시) 대사가 시작될 때 그쪽으로. 직전 시점의 '꼭'은 되도록 함께 */
    const speakSee = a => {
      try {
        const cp = document.getElementById('cutPanel');
        if (!P() || !a || !shown(a) || (cp && !cp.hidden) || seenPart([a]) >= .7) return;   // 70% 넘게 보이면(꼬리 끝만 걸침) 그대로
        see([a], lastSee ? lastSee[0].filter(x => x !== a) : null, 900, { skip: lastSee ? (lastSee[2].skip || []) : [] });
      } catch (e) { /* 무시 */ }
    };
    /* 그릇의 무대 x 범위(그림 상자 BOX, 숨겨 둔 그릇도 잰다) · 3장 탁자 위 접시(HIGH_PLATE 497, 1.35배) */
    const dspan = d => { const b = BOX[d.key] || [-50, 0, 100], s = d.scale || 1; return [d.x + b[0] * s, d.x + (b[0] + b[2]) * s]; };
    const PLATE3 = [400, 595];
    /* 세로: 잔치에서 마주 보는 여우(오른쪽 봄)·두루미(왼쪽 봄)의 두 얼굴이 한 화면에 들게(몸은 되도록. 둘 다 반 걸림 검사에서 뺀다 — 꼬리 끝만 걸친다) */
    const twoShot = (f, c, dur = 1100) => { const sf = f.scale || 1, sc = c.scale || 1; return see([[f.x + 30 * sf, f.x + 132 * sf], [c.x - 122 * sc, c.x - 12 * sc]], [[f.x - 86 * sf, f.x + 102 * sf], [c.x - 120 * sc, c.x + 111 * sc]], dur, { skip: [f, c] }); };   // 되도록 = 둘의 그림 몸(누름 상자 빼고) → 양쪽 꼬리가 비슷하게 걸친다
    /* 대사 연출: 여우와 두루미가 서로 마주 봄 (장면마다 새 배우라 함수로).
       2026-12-08: 말하는 인물 확대(director 카메라)는 세로에서 시점 이동(see)과 싸워 인물이 잘리므로 끈다. 대신 말하는 인물이 화면 밖일 때만 see 로 옮긴다.
       가로에서는 director 가 원래 카메라를 움직이지 않았으므로(얼굴 띄우기·마주 보기만) 그대로다 */
    let spkRole = null;
    const direct = (getFox, getCrane) => T.director({ cast: { fox: getFox, crane: getCrane },
      listener: r => { spkRole = r; return r === 'fox' ? 'crane' : 'fox'; },
      camTo: () => { const a = spkRole === 'fox' ? getFox() : spkRole === 'crane' ? getCrane() : null; setTimeout(() => speakSee(a), 0); } });
    direct(() => fox, () => crane);
    const vo = k => { const u = Narrator.voiceLine(k); return u && AudioFX.voice(u); }; // 말풍선 없는 소리 대사
    const cutVo = k => setTimeout(() => vo(k), 380);
    /* 그림 컷: 그림이 있으면 그림, 없으면 코드 컷 */
    const cutArt = (key, draw, o = {}) => (artUrl(key) ? T.cutImage([{ src: artUrl(key), sfx: o.sfx, hold: o.hold || 2600 }], { hold: o.hold || 2600 }) : T.cut(draw, o));

    /* 그림 미리 불러오기: 첫 장면(숲·여우·두루미) 그림만 기다리고(최대 2.5초) 나머지는 뒤에서. 못 불러온 그림은 그레이박스로 */
    const loads = {};
    Object.keys(BG).filter(k => BG[k]).forEach(k => { loads['bg_' + k] = T.preload(AS + BG[k]).then(ok => { bgOK[k] = ok; }); });
    Object.keys(ART).filter(k => ART[k]).forEach(k => { loads[k] = T.preload(AS + ART[k]).then(ok => { artOK[k] = ok; }); });
    await Promise.race([Promise.all([loads.bg_forest, loads.fox_stand, loads.crane_head, loads.crane_body].filter(Boolean)), new Promise(r => setTimeout(r, 2500))]);
    const ARTMODE = () => !!(artUrl('fox_stand') && artUrl('crane_head'));

    /* ================= 읽어 주기 (docs/READ_MODE.md): read_script_el.json 의 동사 → 아래 놀이판 연출을 누르기 없이 감싼 얇은 함수 =================
       장면 차리기(set)는 놀이판 그 장면의 자리·그림·카메라를 그대로 놓는다. 대본의 'kitchen' 은 두 번 나온다(부엌 → 납작 접시 탁자). */
    const inst = () => T.readInstant();
    const fadeIn = d => d.pos.animate([{ opacity: 0 }, { opacity: 1 }], 400);
    const rs = { tag: '', kn: 0, cam: [500, 280, 1], pot: null, tbl: null, bottle: null, plateD: null, party: {}, plates: {}, inv: null, kick: null, wag: null, mouth: null };
    const rHI = () => !!(bgUrl('high') && ARTMODE());
    const rcam = (x, y, z) => { rs.cam = [x, y, z]; camSnap(x, y, z); };
    const stepsOn = () => setInterval(() => sfx(T, 'step_grass', () => T.tone([220, 160], .08, { type: 'triangle', vol: .1 }), .5), 380);
    const rSets = {
      forest() {
        forestBG(T);
        fox = guest(T, T.world, 'fox', 300, 480, 1.1); fox.face('right');
        crane = guest(T, T.world, 'crane', 740, 480, 1.1);
        rs.inv = actor(T.world, 520, 440, g => drawInvite(T, g), { scale: 1.3 });
        rcam(500, 280, 1);
        ALL = [fox, crane]; see([fox, rs.inv], [crane], 0);   // 세로: 초대장을 든 여우 쪽(두루미는 되도록)
      },
      kitchen() {
        kitchenBG(T);
        let pp;
        if (bgUrl('kitchen') && artUrl('pot')) {
          fox = guest(T, T.world, 'fox', 540, 550, 1.2);
          rs.pot = actor(T.world, 330, 545, g => { pp = drawPot(T, g); }, { scale: 1.05 }); rs.pot.parts = pp;
          rcam(440, 400, 1.3);
        } else {
          fox = guest(T, T.world, 'fox', 360, 470, 1.2); fox.face('right');
          rs.pot = actor(T.world, 580, 470, g => { pp = drawPot(T, g); }, { scale: 1.05 }); rs.pot.parts = pp;
          rcam(480, 340, 1.3);
        }
        ALL = [fox]; see([rs.pot, fox], null, 0);   // 세로: 확대 1 로 냄비와 여우를 한 화면에(1.3배면 둘 중 하나가 잘린다)
      },
      high() {
        rcam(500, 280, 1); highBG(T);
        if (rHI()) { fox = guest(T, T.world, 'fox', 190, 398, 1.4); fox.face('right'); crane = guest(T, T.world, 'crane', 1150, 440, 1.3); }
        else { fox = guest(T, T.world, 'fox', 190, 440, 1.1); fox.face('right'); crane = guest(T, T.world, 'crane', 1150, 450, 1.2); }
        rs.tbl = highTable(T, T.world);
        ALL = [fox, crane]; see([fox], [PLATE3], 0);   // 세로: 여우와 탁자 위 접시(두루미는 걸어 들어올 때 따라간다)
      },
      pondhouse() {
        pondHouseBG(T);
        crane = guest(T, T.world, 'crane', 640, 500, 1.1);
        fox = guest(T, T.world, 'fox', -200, 510, 1.1); fox.face('right');
        rcam(500, 280, 1);
        ALL = [crane, fox]; see([crane], null, 0);
      },
      crane_room() {
        lowBG(T);
        fox = guest(T, T.world, 'fox', 300, 500, 1.0); fox.face('right');
        if (bgUrl('crane_room') && ARTMODE()) { crane = guest(T, T.world, 'crane', 820, 505, 1.55); rs.bottle = dish(T, T.world, 'bottle', 506, 374, 1.3); }
        else { crane = guest(T, T.world, 'crane', 730, 500, 1.5); lowTable(T, T.world); rs.bottle = dish(T, T.world, 'bottle', 560, 432, 1.3); }
        rs.bottle.pos.style.display = 'none';
        rs.mouth = [rs.bottle.x, rs.bottle.y + DISH.bottle.top * 1.3];
        rcam(500, 280, 1);
        ALL = [fox, crane]; see([fox, dspan(rs.bottle)], [crane], 0);   // 세로: 여우와 탁자 위 긴 병
      },
      split() {
        splitBG(T);
        crane = guest(T, T.world, 'crane', 150, 480, .95); crane.face('right');
        rs.plateD = dish(T, T.world, 'plate', 300, 480, .9);
        fox = guest(T, T.world, 'fox', 870, 480, 1.0);
        rs.bottle = dish(T, T.world, 'bottle', 700, 480, .95);
        rs.plateD.pos.style.display = 'none'; rs.bottle.pos.style.display = 'none';
        rcam(500, 280, 1);
        crane.parts.sadDeg = 15; mood(crane, 'sad'); mood(fox, 'sad');
        ALL = [crane, fox]; see([crane], [[233, 367]], 0);   // 세로: 두루미와 납작 접시(왼쪽 방) → 줄마다 오른쪽 방(여우와 병)과 번갈아
      },
      feast(night) {
        feastBG(T, night);
        const gL = T.el('g', {}, T.world), tL = T.el('g', {}, T.world), dL = T.el('g', {}, T.world);
        const PF = (bgUrl(night ? 'feast_night' : 'feast_day') && ARTMODE()) ? 440 : 400;
        if (night && !bgUrl('feast_night')) [150, 390, 610, 850].forEach(x => lantern(T, T.bg, x, 110));
        const P = rs.party = {}, D = rs.plates = {};
        P.duck = guest(T, gL, 'duck', 85, PF, 1.2); P.duck.face('right');
        P.fox = guest(T, gL, 'fox', 385, PF, 1.1); P.fox.face('right');
        P.crane = guest(T, gL, 'crane', 725 + (PF - 400) * .5, PF, 1.1);
        P.butterfly = guest(T, gL, 'butterfly', 870, 345);
        feastTable(T, tL);
        D.duck = dish(T, dL, 'bowl', 180, 404, .9); D.fox = dish(T, dL, 'plate', 505, 404, .9);
        D.crane = dish(T, dL, 'bottle', 612, 404, .95); D.butterfly = dish(T, dL, 'flower', 840, 404, 1);
        rcam(500, 280, 1);
        ALL = Object.values(P);
        if (night) see([P.duck], [P.fox], 0);   // 세로: 오리 쪽에서 시작해 첫 줄에 여우·두루미 쪽으로 옮긴다(아래 READ_LINE)
        else twoShot(P.fox, P.crane, 0);
        rs.gone = [];
        if (!night) { /* 낮 장면은 손님이 하나씩 온다 → 오리·나비·그릇은 아직 없다 */
          ['duck', 'butterfly'].forEach(k => { P[k].pos.style.display = 'none'; });
          Object.values(D).forEach(d => { d.pos.style.display = 'none'; });
        }
      },
    };
    const rSet = key => {
      if (key === 'forest' && !rs.sawForest) { rs.sawForest = 1; amb('birds_chirp_1'); } else if (key === 'kitchen' && !rs.kn) amb('pot_boil', .25, 3); else if (key === 'feast_night') amb('crickets_night_1', .25, 4); else stopAmb();
      if (key === 'split') setTimeout(() => cue('question', .7), 4000);
      T.clear(); rs.tag = key; rs.pot = rs.tbl = rs.bottle = rs.plateD = rs.inv = null; rs.party = {}; rs.plates = {}; rs.ln = 0; rs.sc = (rs.sc || 0) + 1;
      if (key === 'kitchen') { rs.kn++; if (rs.kn === 2) { rs.tag = 'high'; return rSets.high(); } return rSets.kitchen(); }
      if (key === 'feast_day') return rSets.feast(false);
      if (key === 'feast_night') { rSets.feast(true); direct(() => rs.party.fox, () => rs.party.crane); return; }
      (rSets[key] || (() => console.warn('[read] set 모름', key)))();
      direct(() => fox, () => crane);
    };
    const rStir = i => {
      const pot = rs.pot, st = pot.parts.stir || 22;
      pot.parts.spoon.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${-st}deg)` }, { transform: `rotate(${st}deg)` }, { transform: 'rotate(0deg)' }], { duration: 420 });
      for (let k = 0; k < 2; k++) {
        const b = el('circle', { cx: -60 + Math.random() * 120, cy: -126, r: 8 + Math.random() * 6, fill: C.cream, opacity: .9 }, pot.parts.bubbles);
        b.animate([{ transform: 'translateY(0)', opacity: .9 }, { transform: 'translateY(-60px)', opacity: 0 }], { duration: 900, delay: k * 150, fill: 'forwards' });
        setTimeout(() => b.remove(), 1200);
      }
      bubbleSnd(T);
      if (i % 2) T.pop(pot.x + 20, pot.y - 200, '보글', C.bean);
    };
    const cutFB = () => () => {};
    const actorOf = k => (k === 'fox' ? (rs.party.fox || fox) : k === 'crane' ? (rs.party.crane || crane) : rs.party[k]);
    const rActor = k => (verb, a1, a2) => {
      const a = actorOf(k), P = rs.party;
      const inFeast = rs.tag === 'feast_day' || rs.tag === 'feast_night';
      if (verb === 'stand') return;
      if (verb === 'enter') return;
      if (!a) return console.warn('[read] 배우 없음', k, verb);
      if (verb === 'at') { const [x] = String(a1).split(',').map(Number); a.place(x, a.y); return; }
      if (verb === 'hop') {
        if (k === 'crane' && rs.tag === 'forest') return (async () => { craneCall(T); await a.hop(80, 600); T.pop(a.x, 180, '폴짝!', C.pine); await a.hop(60, 500); })();
        if (inFeast && k === 'fox' && a.parts.blush) { a.parts.blush.setAttribute('opacity', 0); }
        if (inFeast && k === 'crane') mood(a, null);
        return a.hop(30);
      }
      if (verb === 'giggle') { foxLaugh(); return a.wiggle(8, 500); }
      if (verb === 'peck') return (async () => {
        const peckAt = rHI() ? [604, 280] : [640, 418], words = ['콕!', '딱!', '딱딱!'];
        for (let i = 0; i < 3; i++) {
          const deg = aimP(a, peckAt);
          await T.anim(a.parts.head, [{ transform: 'rotate(0deg)' }, { transform: `rotate(${deg}deg)` }], 260);
          peckSnd(T);
          await sleep(260);
          await T.anim(a.parts.head, [{ transform: `rotate(${deg}deg)` }, { transform: 'rotate(0deg)' }], 320);
        }
      })();
      if (verb === 'lick') return (async () => {
        const fx = rHI() ? 222 : 235;
        await Promise.all([fox.move(fx, fox.y, 500), see([at(fox, fx)], [PLATE3], 700)]);   // 세로: 핥는 여우와 접시
        fox.parts.tongue.setAttribute('opacity', 1);
        const lickAt = rHI() ? [392, 288] : [390, 440], lickP = rHI() ? [360, 150] : [330, 300];
        const fdeg = aimP(fox, lickAt);
        fox.parts.head.style.transform = `rotate(${fdeg}deg)`;
        const licking = fox.parts.head.animate([{ transform: `rotate(${fdeg}deg)` }, { transform: `rotate(${fdeg * .7}deg)` }, { transform: `rotate(${fdeg}deg)` }], { duration: 420, iterations: Infinity });
        const lickT = setInterval(() => { lickSnd(T); T.pop(...lickP, '핥핥', C.bean); }, 900);
        lickSnd(T); T.pop(...lickP, '핥핥', C.bean);
        await T.anim(rs.tbl.soup, [{ transform: 'scale(1)' }, { transform: 'scale(0)' }], 2400);
        clearInterval(lickT); licking.cancel();
        fox.parts.head.style.transform = ''; fox.parts.tongue.setAttribute('opacity', 0);
      })();
      if (verb === 'sad') { mood(a, 'sad'); speakSee(a); return; }   // 세로: 속상한 인물이 화면 밖이면 그쪽으로
      if (verb === 'sorry') {
        if (k === 'fox') { if (a.parts.blush) a.parts.blush.setAttribute('opacity', 1); mood(a, 'sorry'); return; }
        mood(a, 'sorry'); return;
      }
      if (verb === 'walk') {
        let [x, ms] = String(a1).split(',').map(Number);
        if (rs.tag === 'high' && k === 'crane' && x < 1000) x = rHI() ? 770 : 730;
        if (rs.tag === 'pondhouse' && k === 'fox') x = Math.min(x, crane.x - 150);
        /* 세로: 걸어가는 인물의 도착 자리로(3장 두루미는 탁자 위 접시를, 4장 여우는 두루미를 되도록 함께) */
        if (rs.tag === 'high' && k === 'crane') see([at(a, x)], x < 1000 ? [PLATE3] : null, ms || 1500);
        else if (rs.tag === 'pondhouse' && k === 'fox') see([at(a, x)], [crane], ms || 1500, { skip: [crane] });
        else see([at(a, x)], null, ms || 1500);
        return (async () => {
          a.face(x > a.x ? 'right' : 'left');
          if (k === 'crane' && rs.tag === 'high' && x < 1000) a.face('left');
          const st = stepsOn();
          await a.move(x, a.y, ms || 1500);
          clearInterval(st);
          if (k === 'fox' && rs.tag === 'pondhouse') { a.face('right'); }
        })();
      }
      if (verb === 'stuck') return (async () => {
        if (!inst()) cue('surprise_sting', .7);
        const mouth = rs.mouth;
        await sleep(300);
        await fox.move(360, 500, 400);
        await fox.wiggle(5, 400);
        sniffSnd();
        await T.anim(fox.body, [{ transform: 'scale(1,1)' }, { transform: 'scale(.95,1.15)' }, { transform: 'scale(.95,1.15)' }, { transform: 'scale(1,1)' }], 800);
        T.pop(360, 250, '영차!', C.pine);
        const SN = fox.parts.art ? FOX_STUCK_NOSE : [-130, -94];
        const sx = mouth[0] + SN[0] * fox.scale + (fox.parts.art ? -6 : 0), sy = mouth[1] + (fox.parts.art ? 12 : 8) - SN[1] * fox.scale;
        see([[sx - 30 * fox.scale, sx + 130 * fox.scale], dspan(rs.bottle)], [crane], 700);   // 세로: 코가 낀 여우와 병
        sfx(T, 'whoosh');
        await Promise.all([fox.move(sx - 30, sy - 70, 380, 'ease-out'), T.anim(fox.parts.all, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-35deg)' }], 380)]);
        await fox.move(sx, sy, 200, 'ease-in');
        if (fox.parts.art) { fox.parts.all.style.transform = ''; fox.parts.setPose('stuck'); }
        sfx(T, 'pop'); T.shake();
        const kd = fox.parts.kick || 14;
        rs.kick = fox.parts.legs.animate([{ transform: `rotate(${-kd}deg)` }, { transform: `rotate(${kd}deg)` }], { duration: 180, iterations: Infinity, direction: 'alternate' });
        rs.wag = fox.parts.tail.animate([{ transform: 'rotate(-16deg)' }, { transform: 'rotate(16deg)' }], { duration: 260, iterations: Infinity, direction: 'alternate' });
      })();
      if (verb === 'pop') return (async () => {
        if (!inst()) cue('whistle_down', .7);
        if (rs.kick) { rs.kick.cancel(); rs.wag.cancel(); rs.kick = rs.wag = null; }
        const mouth = rs.mouth;
        fox.parts.all.style.transform = '';
        if (fox.parts.art) fox.parts.setPose('stand');
        fox.face('left');
        await fox.move(330, 380, 360, 'ease-out');
        await fox.move(300, 500, 320, 'ease-in');
        fox.body.style.transform = 'scale(1.08,.86)';
        dizzySnd();
      })();
      if (verb === 'sip') return (async () => {
        const mouth = rs.mouth;
        see([crane], [dspan(rs.bottle)], 800);   // 세로: 병에 부리를 넣는 두루미
        const cdeg = aimP(crane, [mouth[0] + (crane.parts.art ? 4 : 0), mouth[1] + 20]);
        for (let q = 0; q < 2; q++) {
          await T.anim(crane.parts.head, [{ transform: 'rotate(0deg)' }, { transform: `rotate(${cdeg}deg)` }], 300);
          sipSnd(T);
          await sleep(350);
          await T.anim(crane.parts.head, [{ transform: `rotate(${cdeg}deg)` }, { transform: 'rotate(0deg)' }], 300);
        }
        fox.body.style.transform = ''; fox.face('right');
      })();
      if (verb === 'eat') return (async () => { await see([a, dspan(rs.plates[k])], null, 700); return eat(T, a, rs.plates[k]); })();   // 세로: 먹는 친구와 그 그릇
      if (verb === 'enter') return;
      console.warn('[read] 배우 동사 모름', k, verb);
    };
    const rGuest = k => (verb) => {
      if (verb !== 'enter' && verb !== 'eat') return;
      const P = rs.party;
      if (verb === 'eat') return rActor(k)('eat');
      const g = P[k]; if (!g) return;
      if (rs.tag === 'feast_day' && !inst()) { /* 손님이 걸어(날아) 온다 */
        const x = g.x, y = g.y;
        g.pos.style.display = '';
        g.place(k === 'duck' ? -140 : 1150, y);
        see([at(g, x)], k === 'duck' ? [P.fox] : null, 1500);   // 세로: 걸어(날아) 오는 손님의 도착 자리로
        return (async () => {
          const st = k === 'duck' ? stepsOn() : null;
          await g.move(x, y, 1500);
          if (st) clearInterval(st);
          g.hop(24);
        })();
      }
      g.pos.style.display = '';
    };
    const READ_ACTS = {
      set: rSet,
      fox: rActor('fox'), crane: rActor('crane'), duck: rGuest('duck'), butterfly: rGuest('butterfly'),
      cam: a => {
        if (a !== 'wide') return;
        if (P()) { if (lastSee) see(lastSee[0], lastSee[1], inst() ? 0 : 700, lastSee[2]); return; }   // 세로: 무대 전체 대신 장면 시점 그대로
        const [x, y, z] = rs.cam; return inst() ? camSnap(x, y, z) : T.camTo(x, y, z, 700);
      },
      letter: () => (async () => {
        sfx(T, 'whoosh');
        const inv = rs.inv, cx = crane.x;
        see([crane, [cx - 150, cx - 30]], [fox], 800);   // 세로: 초대장이 날아가는 두루미 쪽
        await inv.move(cx - 90, 400, 700);
        sfx(T, 'ding'); craneCall(T);
      })(),
      pot: v => {
        if (v === 'bubble') { for (let i = 0; i < 3; i++) setTimeout(() => rStirBubble(), i * 250); return; }
        if (v === 'stir') return (async () => { for (let i = 1; i <= 5; i++) { rStir(i); await sleep(450); } await sleep(300); })();
      },
      plate: () => {
        if (rs.tag === 'kitchen') { const d = dish(T, T.world, 'plate', 700, 555, .9); rs.plateD = d; if (!inst()) fadeIn(d); see([fox, dspan(d)], [rs.pot], inst() ? 0 : 800); return; }   // 세로: 여우와 새 납작 접시
        if (rs.tag === 'split' && rs.plateD) { rs.plateD.pos.style.display = ''; return; }
      },
      bottle: () => {
        if (rs.tag === 'pondhouse') {
          const b = dish(T, T.world, 'bottle', 820, 510, 1.0); rs.bottle = b;
          see([crane, dspan(b)], null, inst() ? 0 : 800);   // 세로: 두루미와 긴 병
          if (!inst()) amb('water_pour_1', .25, 3);
          if (!inst()) { b.pos.animate([{ opacity: 0 }, { opacity: 1 }], 400); sfx(T, 'pop'); }
          return;
        }
        if (rs.bottle) { rs.bottle.pos.style.display = ''; if (!inst()) rs.bottle.pos.animate([{ opacity: 0 }, { opacity: 1 }], 400); }
      },
      guests: () => {
        const D = rs.plates, order = ['crane', 'fox', 'duck', 'butterfly'];
        if (inst()) { Object.values(D).forEach(d => { d.pos.style.display = ''; }); return; }
        /* 세로: 그릇 이름을 읽는 동안(두루미·여우 → 오리 → 나비 차례) 천천히 옮겨 간다. 장면이 바뀌었으면 하지 않는다 */
        const P = rs.party, sc0 = rs.sc;
        twoShot(P.fox, P.crane, 900);
        setTimeout(() => { if (rs.sc === sc0) see([P.duck, dspan(D.duck)], [P.fox], 1300); }, 3200);
        setTimeout(() => { if (rs.sc === sc0) see([P.butterfly, dspan(D.butterfly)], null, 1300); }, 5400);
        return (async () => { for (const k of order) { D[k].pos.style.display = ''; D[k].pos.animate([{ opacity: 0 }, { opacity: 1 }], 350); sfx(T, 'pop'); await sleep(350); } })();
      },
      lanterns: () => {},
      vo: k => { vo(k); },
      cut: k => cutArt('cut_' + k, cutFB(), { sfx: k === 'sorry' ? 'ding' : k === 'peck' ? 'poke' : undefined, hold: k === 'sorry' ? 2600 : k === 'peck' ? 2600 : 2200 }),
      fx: n => {
        if (n === 'boing') return sfx(T, 'boing');
        if (n === 'hop' && rs.tag === 'forest' && !inst()) { setTimeout(() => cue('boing', .7), 700); }
        if (n === 'bubble') return bubbleSnd(T);
        if (n === 'grumble') return growlSnd();
        if (n === 'pop') return sfx(T, 'pop');
        if (n === 'thud') { sfx(T, 'thud'); T.shake(); return; }
        return sfx(T, n);
      },
      pop: spec => { const [x, y, ...w] = String(spec).split(','); T.pop(popX(+x), +y, w.join(','), C.bean); },   // 세로: 보이는 폭 안으로
      finale: () => { if (!inst()) finaleMusic(); return null; }, // 맨 끝 축하 음악(2026-10-31 사용자)
    };
    const rStirBubble = () => { if (rs.pot) bubbleSnd(T); };
    if (T.reading()) intro.go(300); // 시작 음악 (읽어 주기)
    /* 세로: 줄 차례로 시점을 옮길 곳(대본 한·영 줄 수가 같다: 장면 시작 0부터). 분할 화면은 왼쪽 방(두루미)·오른쪽 방(여우)을 줄 내용에 맞춰 번갈아 */
    const READ_LINE = {
      split: { 1: () => see([fox], [dspan(rs.bottle)], 1500), 2: () => see([crane], [dspan(rs.plateD)], 1500), 3: () => see([fox], [dspan(rs.bottle)], 1500), 4: () => see([crane], [dspan(rs.plateD)], 1500) },
      feast_day: { 1: () => twoShot(rs.party.fox, rs.party.crane, 900), 4: () => twoShot(rs.party.fox, rs.party.crane, 1300) },
      feast_night: { 1: () => twoShot(rs.party.fox, rs.party.crane, 1800), 6: () => twoShot(rs.party.fox, rs.party.crane, 1300) },
    };
    if (T.reading()) {
      const say0 = T.say;
      T.say = function (...a) { try { const f = (READ_LINE[rs.tag] || {})[rs.ln]; rs.ln++; if (f && P()) f(); } catch (e) { /* 무시 */ } return say0.apply(this, a); };
    }
    if (T.reading()) { const rr = await T.readPlay(READ_ACTS); await finaleWait(); bgmOff(2); stopAmb(); return rr; }

    /* --- 1. 초대장 (숲길 와이드) --- */
    forestBG(T);
    // 세로 화면: 가로와 같은 자리. 초대장을 든 여우 쪽에서 시작해, 초대장이 날아가면 두루미 쪽으로 옮긴다
    const FX1 = 300, CX1 = 740;
    fox = guest(T, T.world, 'fox', FX1, 480, 1.1); fox.face('right');
    crane = guest(T, T.world, 'crane', CX1, 480, 1.1);
    const inv = actor(T.world, 520, 440, g => drawInvite(T, g), { scale: 1.3 });
    ALL = [fox, crane];
    see([fox, inv], [crane], 0);
    await T.curtain(true);
    amb('birds_chirp_1');
    intro.go(); // 시작 음악 (놀이)
    await say('숲속에 여우랑 두루미가 살았어요.');
    await say('여우가 초대장을 가져왔어요.'); // 초대장은 저절로 두루미에게 (2026-10-19)
    await sleep(300);
    sfx(T, 'whoosh');
    see([crane, [CX1 - 150, CX1 - 30]], [fox], 800);   // 세로: 초대장이 가는 두루미 쪽
    await inv.move(CX1 - 90, 400, 700);
    sfx(T, 'ding');
    craneCall(T);
    await crane.hop(80, 600);
    T.pop(CX1, 180, '폴짝!', C.pine);
    await crane.hop(60, 500);
    setTimeout(() => cue('boing', .7), 700);
    await say('"와, 고마워!" 두루미가 긴 다리로 폴짝 뛰었어요.');

    /* --- 2. 여우의 부엌 (중간샷) --- */
    let pot;
    await T.sceneCard('여우의 부엌', () => {
      amb('pot_boil', .25, 3);
      T.clear(); kitchenBG(T);
      let pp;
      if (bgUrl('kitchen') && artUrl('pot')) { // 그림: 배경 안쪽 아궁이 자리(그림 속 솥)에 수프 냄비를 얹고, 여우는 앞쪽에서 냄비를 본다
        fox = guest(T, T.world, 'fox', 540, 550, 1.2);
        pot = actor(T.world, 330, 545, g => { pp = drawPot(T, g); }, { scale: 1.05 }); pot.parts = pp;
        camSnap(440, 400, 1.3);
      } else {
        fox = guest(T, T.world, 'fox', 360, 470, 1.2); fox.face('right');
        pot = actor(T.world, 580, 470, g => { pp = drawPot(T, g); }, { scale: 1.05 }); pot.parts = pp;
        camSnap(480, 340, 1.3);
      }
      ALL = [fox]; see([pot, fox], null, 0);   // 세로: 확대 1 로 냄비와 여우를 한 화면에(가로의 1.3배로는 둘 중 하나가 잘린다)
    }, fox.pos);
    await say('여우가 맛있는 수프를 끓여요.');
    const stirStep = i => {
      const st = pot.parts.stir || 22;
      pot.parts.spoon.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${-st}deg)` }, { transform: `rotate(${st}deg)` }, { transform: 'rotate(0deg)' }], { duration: 420 });
      for (let k = 0; k < 2; k++) {
        const b = el('circle', { cx: -60 + Math.random() * 120, cy: -126, r: 8 + Math.random() * 6, fill: C.cream, opacity: .9 }, pot.parts.bubbles);
        b.animate([{ transform: 'translateY(0)', opacity: .9 }, { transform: 'translateY(-60px)', opacity: 0 }], { duration: 900, delay: k * 150, fill: 'forwards' });
        setTimeout(() => b.remove(), 1200);
      }
      bubbleSnd(T);
      if (i % 2) T.pop(pot.x + 20, pot.y - 200, '보글', C.bean);
    };
    await T.ask('냄비를 톡톡 눌러서 저어 볼까요?', () => T.tap(pot.pos, { prompt: '냄비를 톡톡 눌러서 휘휘 저어요!' })); // 한 번 누르면 나머지는 저절로 (2026-10-19)
    for (let i = 1; i <= 5; i++) { await stirStep(i); await sleep(450); }
    await sleep(400);
    foxLaugh();
    await fox.wiggle(8, 500);
    await say('여우가 킥킥 웃어요. "납작 접시에 담아야지~"');

    /* --- 3. 납작 접시 (하이앵글) --- */
    let tbl;
    await T.sceneCard('납작 접시', () => {
      T.clear(); camSnap(500, 280, 1); highBG(T);
      if (bgUrl('high') && ARTMODE()) { // 그림: 배경 속 둥근 탁자 위 접시 → 둘 다 조금 크게, 탁자 양옆 앞쪽에
        fox = guest(T, T.world, 'fox', 190, 398, 1.4); fox.face('right');
        crane = guest(T, T.world, 'crane', 770, 440, 1.3);
      } else {
        fox = guest(T, T.world, 'fox', 190, 440, 1.1); fox.face('right');
        crane = guest(T, T.world, 'crane', 730, 450, 1.2);
      }
      tbl = highTable(T, T.world);
      ALL = [fox, crane]; see([crane], [PLATE3], 0);   // 세로: 놀러 온 두루미와 탁자 위 납작 접시
    }, fox.pos);
    await say('두루미가 놀러 왔어요. 그런데 접시가 아주 납작해요!');
    const words = ['콕!', '딱!', '딱딱!'];
    const HI = bgUrl('high') && ARTMODE(); // 그림: 접시가 탁자 위(무대 y≈250)에 있다
    const peckAt = HI ? [604, 280] : [640, 418], lickAt = HI ? [392, 288] : [390, 440];
    await T.ask('두루미 부리를 톡 눌러서 먹게 해 줘요!', () => T.tap(crane.parts.head, { prompt: '두루미 부리를 톡 눌러 봐요!' })); // 한 번 누르면 콕·딱·딱딱 세 번 저절로 (2026-10-19)
    for (let i = 0; i < 3; i++) {
      const deg = aimP(crane, peckAt);
      await T.anim(crane.parts.head, [{ transform: 'rotate(0deg)' }, { transform: `rotate(${deg}deg)` }], 260);
      peckSnd(T); T.pop(popX(peckAt[0] - (HI ? 150 : 0)), peckAt[1] - (HI ? 110 : 88), words[i], C.bean);
      await sleep(260);
      await T.anim(crane.parts.head, [{ transform: `rotate(${deg}deg)` }, { transform: 'rotate(0deg)' }], 320);
    }
    cutVo('cut_peck');
    await cutArt('cut_peck', svg => {
      el('ellipse', { cx: 200, cy: 258, rx: 170, ry: 26, fill: C.cream, stroke: C.gold, 'stroke-width': 6 }, svg);
      el('ellipse', { cx: 200, cy: 256, rx: 130, ry: 14, fill: C.amber }, svg);
      el('path', { d: 'M290 70 L150 236 L306 104 Z', fill: C.gold }, svg);
      el('circle', { cx: 320, cy: 80, r: 44, fill: C.snow }, svg);
      el('circle', { cx: 330, cy: 44, r: 18, fill: C.bean }, svg);
      el('circle', { cx: 306, cy: 78, r: 6, fill: C.ink }, svg);
      el('text', { x: 110, y: 120, 'text-anchor': 'middle', 'font-size': 64, fill: C.bean, stroke: '#fff', 'stroke-width': 10, 'paint-order': 'stroke', 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: T.tr('딱딱!') }, svg);
    }, { sfx: 'poke' });
    await say('어머나, 부리 끝만 딱딱 닿아요. 수프를 먹을 수가 없어요.');
    await Promise.all([fox.move(HI ? 222 : 235, fox.y, 500), see([at(fox, HI ? 222 : 235)], [PLATE3], 900)]); // 세로: 핥는 여우와 접시가 함께 보이게
    fox.parts.tongue.setAttribute('opacity', 1);
    const fdeg = aimP(fox, lickAt);
    fox.parts.head.style.transform = `rotate(${fdeg}deg)`;
    const licking = fox.parts.head.animate([{ transform: `rotate(${fdeg}deg)` }, { transform: `rotate(${fdeg * .7}deg)` }, { transform: `rotate(${fdeg}deg)` }], { duration: 420, iterations: Infinity });
    const lickP = HI ? [360, 150] : [330, 300];
    const lickT = setInterval(() => { lickSnd(T); T.pop(...lickP, '핥핥', C.bean); }, 900);
    lickSnd(T); T.pop(...lickP, '핥핥', C.bean);
    await T.anim(tbl.soup, [{ transform: 'scale(1)' }, { transform: 'scale(0)' }], 2400);
    clearInterval(lickT); licking.cancel();
    fox.parts.head.style.transform = ''; fox.parts.tongue.setAttribute('opacity', 0);
    cutVo('cut_lick');
    await cutArt('cut_lick', svg => {
      el('ellipse', { cx: 200, cy: 262, rx: 170, ry: 24, fill: C.cream, stroke: C.gold, 'stroke-width': 6 }, svg);
      el('path', { d: 'M110 70 L150 20 L170 80 Z M230 80 L250 20 L290 70 Z', fill: C.persimmon }, svg);
      el('circle', { cx: 200, cy: 130, r: 90, fill: C.persimmon }, svg);
      el('path', { d: 'M140 150 Q200 210 260 150 Q200 190 140 150 Z', fill: C.cream }, svg);
      el('circle', { cx: 165, cy: 110, r: 9, fill: C.ink }, svg); el('circle', { cx: 235, cy: 110, r: 9, fill: C.ink }, svg);
      el('circle', { cx: 200, cy: 150, r: 12, fill: C.ink }, svg);
      el('ellipse', { cx: 200, cy: 222, rx: 30, ry: 36, fill: C.pink }, svg);
      el('text', { x: 330, y: 80, 'text-anchor': 'middle', 'font-size': 56, fill: C.bean, stroke: '#fff', 'stroke-width': 10, 'paint-order': 'stroke', 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: T.tr('핥핥!') }, svg);
    }, { hold: 2200 });
    mood(crane, 'sad');
    see([crane], [PLATE3], 900);   // 세로: 배가 꼬르륵, 속상한 두루미 쪽으로
    growlSnd();
    T.pop(popX(740), HI ? 150 : 120, '꼬르륵', C.indigo);
    await say('여우는 혀로 핥핥, 다 먹었어요. 두루미는 배가 꼬르륵, 속상했어요.');

    /* --- 4. 두루미 초대 (연못가 집 와이드) --- */
    await T.sceneCard('두루미네 집', () => {
      T.clear(); pondHouseBG(T);
      crane = guest(T, T.world, 'crane', 640, 500, 1.1);
      fox = guest(T, T.world, 'fox', -140, 510, 1.1); fox.face('right');
      ALL = [crane, fox]; see([crane], null, 0);
    }, crane.pos);
    craneCall(T);
    await say('며칠 뒤, 이번엔 두루미가 여우를 불렀어요.');
    const dusk = bgImage(T, 'pond_dusk', { parent: T.bg }); // 해 질 녘 라이트박스로 천천히 바뀐다(여우가 걸어가는 동안)
    if (dusk) { dusk.style.opacity = 0; T.bg.insertBefore(dusk, T.bg.querySelector('g') || null); dusk.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1600, fill: 'forwards' }); }
    await say('"여우야, 우리 집에도 놀러 와~"');
    const steps = setInterval(() => sfx(T, 'step_grass', () => T.tone([220, 160], .08, { type: 'triangle', vol: .1 }), .5), 380);
    see([at(fox, 380)], [crane], 1600, { skip: [crane] });   // 세로: 걸어오는 여우의 도착 자리(두루미는 되도록)
    await fox.move(380, 510, 1800);
    clearInterval(steps);
    await fox.hop(40);
    await say('여우가 신이 났어요. "좋아! 맛있는 거 먹어야지!"');

    /* --- 5. 긴 병 (로우앵글) --- */
    let bottle;
    await T.sceneCard('긴 병', () => {
      amb('water_pour_1', .25, 3);
      T.clear(); lowBG(T);
      fox = guest(T, T.world, 'fox', 300, 500, 1.0); fox.face('right');
      if (bgUrl('crane_room') && ARTMODE()) { // 그림: 병은 배경 속 작은 탁자 위, 두루미는 탁자 오른쪽 앞
        crane = guest(T, T.world, 'crane', 820, 505, 1.55);
        bottle = dish(T, T.world, 'bottle', 506, 374, 1.3);
      } else {
        crane = guest(T, T.world, 'crane', 730, 500, 1.5);
        lowTable(T, T.world);
        bottle = dish(T, T.world, 'bottle', 560, 432, 1.3);
      }
      ALL = [fox, crane]; see([fox, dspan(bottle)], [crane], 0);   // 세로: 여우와 탁자 위 긴 병(두루미는 병 곁으로 올 때)
    }, fox.pos);
    await say('와, 병이 탑처럼 높아요! 목이 아주 길어요.');
    await say('여우 코를 톡 눌러서 먹게 해 줘요!');
    const mouth = [bottle.x, bottle.y + DISH.bottle.top * 1.3];
    // 1: 킁킁
    await sleep(300); // 킁킁·영차는 저절로, 세 번째 폴짝만 톡 (2026-10-19)
    await fox.move(360, 500, 400);
    await fox.wiggle(5, 400);
    sniffSnd(); T.pop(fox.x + 110, 360, '킁킁', C.bark);
    await sleep(400);
    // 2: 영차
    await T.anim(fox.body, [{ transform: 'scale(1,1)' }, { transform: 'scale(.95,1.15)' }, { transform: 'scale(.95,1.15)' }, { transform: 'scale(1,1)' }], 800);
    T.pop(360, 250, '영차!', C.pine);
    await sleep(300);
    // 3: 폴짝 → 코가 쏙
    await T.tap(fox.parts.head, { prompt: '여우 코를 톡! 폴짝 뛰어 봐요!' });
    const SN = fox.parts.art ? FOX_STUCK_NOSE : [-130, -94]; // 코 낀 자세의 코끝이 병 입구에
    const sx = mouth[0] + SN[0] * fox.scale + (fox.parts.art ? -6 : 0), sy = mouth[1] + (fox.parts.art ? 12 : 8) - SN[1] * fox.scale;
    see([[sx - 30 * fox.scale, sx + 130 * fox.scale], dspan(bottle)], [crane], 700);   // 세로: 코가 낄 여우 자리와 병
    sfx(T, 'whoosh');
    await Promise.all([
      fox.move(sx - 30, sy - 70, 380, 'ease-out'),
      T.anim(fox.parts.all, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-35deg)' }], 380),
    ]);
    await fox.move(sx, sy, 200, 'ease-in');
    if (fox.parts.art) { fox.parts.all.style.transform = ''; fox.parts.setPose('stuck'); }
    sfx(T, 'pop'); T.shake();
    const kd = fox.parts.kick || 14;
    const kick = fox.parts.legs.animate([{ transform: `rotate(${-kd}deg)` }, { transform: `rotate(${kd}deg)` }], { duration: 180, iterations: Infinity, direction: 'alternate' });
    const wag = fox.parts.tail.animate([{ transform: 'rotate(-16deg)' }, { transform: 'rotate(16deg)' }], { duration: 260, iterations: Infinity, direction: 'alternate' });
    cutVo('cut_stuck');
    cue('surprise_sting', .7);
    await cutArt('cut_stuck', svg => {
      el('rect', { x: 170, y: 150, width: 60, height: 150, fill: C.pine }, svg);
      el('rect', { x: 158, y: 138, width: 84, height: 22, rx: 6, fill: C.gold }, svg);
      el('path', { d: 'M40 20 L110 0 L215 150 L185 160 Z', fill: C.persimmon }, svg);
      el('circle', { cx: 70, cy: 30, r: 60, fill: C.persimmon }, svg);
      el('circle', { cx: 80, cy: 20, r: 8, fill: C.ink }, svg);
      el('text', { x: 310, y: 110, 'text-anchor': 'middle', 'font-size': 80, fill: C.bean, stroke: '#fff', 'stroke-width': 10, 'paint-order': 'stroke', 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: T.tr('쏙!') }, svg);
    }, { hold: 2200 });
    await say('어머나! 여우 코가 병에 쏙 끼었어요!');
    await sleep(600);
    kick.cancel(); wag.cancel();
    sfx(T, 'pop'); T.pop(mouth[0], mouth[1] - 40, '뿅!', C.bean);
    fox.parts.all.style.transform = '';
    if (fox.parts.art) fox.parts.setPose('stand');
    fox.face('left'); // 뒤로 물러나는 방향(왼쪽)을 본다
    cue('whistle_down', .7); // 뒤로 넘어지는 동안 휘리릭, 쿵은 그 뒤
    await fox.move(330, 380, 360, 'ease-out');
    await fox.move(300, 500, 320, 'ease-in');
    await sleep(250);
    sfx(T, 'thud'); T.shake();
    fox.body.style.transform = 'scale(1.08,.86)';
    T.pop(300, 380, '쿵!', C.bark);
    const stars = el('g', {}, T.fx);
    for (let k = 0; k < 3; k++) el('path', { d: 'M0 -10 L3 -3 10 -3 4 2 6 10 0 5 -6 10 -4 2 -10 -3 -3 -3 Z', fill: '#FFD54F', transform: `rotate(${k * 120}) translate(34 0)` }, stars);
    stars.animate([{ transform: 'translate(250px,320px) rotate(0)' }, { transform: 'translate(250px,320px) rotate(360deg)' }], { duration: 1100, iterations: 3 });
    dizzySnd();
    await say('뿅! 코가 빠졌어요. 엉덩방아 쿵!');
    stars.remove();
    // 두루미가 병 곁으로 다가가 부리를 병 입구에 넣고, 대사와 함께 쪽쪽 먹는다 (2026-11-02: 멀리 선 채 대사 전에 다 먹던 것)
    const CX5 = crane.parts.art && bgUrl('crane_room') && ARTMODE() ? 625 : crane.x;
    see([at(crane, CX5)], [dspan(bottle)], 800);   // 세로: 병 곁으로 오는 두루미(쪽쪽)
    if (crane.parts.art && bgUrl('crane_room') && ARTMODE()) await crane.move(625, 500, 700);
    const cdeg = aimP(crane, [mouth[0] + (crane.parts.art ? 4 : 0), mouth[1] + 20]);
    fox.body.style.transform = ''; fox.face('right'); // 다시 두루미 쪽
    mood(fox, 'sad');
    const sipping = (async () => {
      for (let k = 0; k < 3; k++) {
        await T.anim(crane.parts.head, [{ transform: 'rotate(0deg)' }, { transform: `rotate(${cdeg}deg)` }], 300);
        sipSnd(T); T.pop(mouth[0] + 70, mouth[1] - 20, '쪽쪽', C.pine);
        await sleep(500);
        await T.anim(crane.parts.head, [{ transform: `rotate(${cdeg}deg)` }, { transform: 'rotate(0deg)' }], 300);
        await sleep(150);
      }
    })();
    setTimeout(growlSnd, 1600);
    const t5 = setTimeout(() => see([fox], [dspan(bottle)], 1200), 2400);   // 세로: '여우는 배가 꼬르륵' 쪽으로(두루미 머리는 병 위에 걸쳐 보인다)
    await say('두루미는 긴 부리로 쪽쪽 먹었어요. 여우는 배가 꼬르륵, 속상했어요.');
    clearTimeout(t5);
    await sipping;

    /* --- 6. 왜 못 먹었을까? (분할 화면) --- */
    let plateL, bottleR;
    await T.sceneCard('왜 못 먹었을까?', () => {
      T.clear(); splitBG(T);
      // 세로 화면: 가로와 같은 자리. 오른쪽 방(여우·병)에서 시작해 '두루미도'에서 왼쪽 방(두루미·접시)으로, 여우 차례에 다시 오른쪽으로
      crane = guest(T, T.world, 'crane', 150, 480, .95); crane.face('right');
      plateL = dish(T, T.world, 'plate', 300, 480, .9);
      fox = guest(T, T.world, 'fox', 870, 480, 1.0);
      bottleR = dish(T, T.world, 'bottle', 700, 480, .95);
      camSnap(500, 280, 1);
      crane.parts.sadDeg = 15; mood(crane, 'sad');
      mood(fox, 'sad');
      ALL = [crane, fox]; see([fox], [dspan(bottleR)], 0);
    }, fox.pos);
    cue('question', .7);
    const t6 = setTimeout(() => see([crane], [dspan(plateL)], 1600), 1400);   // 세로: 방 하나 폭을 건너는 긴 이동이라 1.6초로 천천히
    await say('여우도 두루미도 친구 집에 간 날은 배가 고팠어요. 왜 그랬을까요?');
    clearTimeout(t6);
    const qs = [
      { who: crane, q: '두루미는 부리가 길쭉해요. 어떤 그릇이 좋을까요?', ok: 'bottle', no: 'plate',
        where: '길쭉한 부리가 쏙 들어가는 그릇을 찾아봐요!', old: () => plateL, at: [280, 480], view: () => see([crane], [dspan(plateL)], 900), empty: 430 },
      { who: fox, q: '여우는 입이 짧아요. 혀로 핥아 먹어요. 어떤 그릇이 좋을까요?', ok: 'plate', no: 'bottle',
        where: '혀로 핥기 좋은 납작한 그릇을 찾아봐요!', old: () => bottleR, at: [720, 480], view: () => see([fox], [dspan(bottleR)], 900), empty: 580 },
    ];
    for (const r of qs) {
      r.view();   // 세로: 묻는 친구의 방으로(가로는 그대로)
      const up = Math.random() < .5;
      /* 세로: 화면에 붙는 그릇 카드는 그 방의 빈 곳(두루미 방은 접시 오른쪽, 여우 방은 병 왼쪽) 위에 둔다. 가로는 가운데(500) 그대로 */
      const vw = T.viewWidth(), bx = P() ? Math.max(500 - vw / 2 + 86, Math.min(500 + vw / 2 - 86, 500 + (r.empty - aim.c) * aim.z)) : 500;
      const bOk = badge(T, bx, up ? 160 : 380, g => ICON[r.ok](T, g));
      const bNo = badge(T, bx, up ? 380 : 160, g => ICON[r.no](T, g));
      await T.ask(r.q, () => T.choose([{ el: bOk, ok: true }, { el: bNo, ok: false }], { prompt: r.q, where: r.where,
        who: `${josa(DISH[r.ok].name, '이에요/예요')}! 반짝이는 걸 눌러 봐요!` }));
      bOk.remove(); bNo.remove();
      const o = r.old(); await T.anim(o.pos, [{ opacity: 1 }, { opacity: 0 }], 300); o.pos.remove();
      const nd = dish(T, T.world, r.ok, r.at[0], r.at[1], r.ok === 'bottle' ? .95 : .9);
      nd.pos.animate([{ opacity: 0 }, { opacity: 1 }], 300);
      sfx(T, 'pop');
      mood(r.who, null);
      await eat(T, r.who, nd);
      await r.who.hop(30);
      await say(`맞아요! ${josa(GUESTS[r.who.key].name, '은/는')} ${josa(DISH[r.ok].name, '이/가')} 좋아요.`);
    }

    /* --- 7. 알맞은 그릇 (잔치 식탁 정면, 메인) --- */
    let gL, tL, dL;
    const hosts = {};
    await T.sceneCard('알맞은 그릇', () => {
      T.clear(); feastBG(T, false);
      gL = el('g', {}, T.world); tL = el('g', {}, T.world); dL = el('g', {}, T.world);
      feastTable(T, tL);
      // 잔치를 연 여우·두루미가 처음부터 식탁 뒤에 마주 서 있다 (2026-11-02: 빈 식탁에 대사만 나오던 것). 차례가 오면 이 둘이 자리로 간다
      const HF = bgUrl('feast_day') && ARTMODE() ? 440 : 400;
      hosts.fox = guest(T, gL, 'fox', 400, HF); hosts.fox.face('right');
      hosts.crane = guest(T, gL, 'crane', 680, HF);
      ALL = [hosts.fox, hosts.crane]; twoShot(hosts.fox, hosts.crane, 0);   // 세로: 마주 선 여우·두루미
    }, fox.pos);
    { const hc = hosts.crane; hosts.fox.hop(24); setTimeout(() => hc.hop(24), 300); } // hc: 대사가 빨리 끝나 차례가 hosts.crane 을 지운 뒤에도 뛰게
    await say('여우랑 두루미가 함께 잔치를 열었어요. 손님들도 와요!');
    await say('입 모양을 잘 보고, 알맞은 그릇을 골라 줘요!');
    const ROUNDS = [
      { key: 'crane', ok: 'bottle', opts: ['bottle', 'plate', 'bowl'], q: '두루미는 부리가 길쭉해요. 어떤 그릇이 좋을까요?', where: '길쭉한 부리가 쏙 들어가는 걸 찾아봐요!' },
      { key: 'fox', ok: 'plate', opts: ['plate', 'bottle', 'flower'], q: '여우는 입이 짧아요. 어떤 그릇이 좋을까요?', where: '혀로 핥기 좋은 납작한 걸 찾아봐요!' },
      { key: 'duck', ok: 'bowl', opts: ['bowl', 'bottle', 'flower'], q: '오리는 부리가 넓적해요. 어떤 그릇이 좋을까요?', where: '넓적한 부리로 푹 떠먹기 좋은 걸 찾아봐요!' },
      { key: 'butterfly', ok: 'flower', opts: ['flower', 'plate', 'bowl'], q: '나비는 입이 빨대 같아요. 무엇이 좋을까요?', where: '빨대 입으로 쪽 빨아 먹는 걸 찾아봐요!' },
    ];
    /* 세로 폰(보이는 폭 약 500)에서는 그릇 셋이 한 화면에 들도록 간격만 조금 좁힌다(고르기 판 배치, 그림끼리 겹치지 않음. 누르는 상자까지 화면 안). 가로·아이패드 세로·작은 폰(보이는 폭 630)은 그대로 */
    const SLOTS = P() && T.viewWidth() < 570 ? [458, 605, 752] : [440, 630, 820];
    // 그림: 손님은 식탁 뒤에 선다(발이 식탁보 뒤로 숨는다 — 식탁 위에 올라선 것처럼 보이지 않게)
    const FEET = bgUrl('feast_day') && ARTMODE() ? 440 : 400;
    const GX = 190;
    // 두루미 차례가 먼저라 여우는 그릇 자리 밖(오른쪽 끝)으로 비켜서서 기다린다(세로도 같은 자리: 예전 세로 760 은 병과 63% 겹쳤다)
    if (hosts.fox) { const hf = hosts.fox; hf.face('right'); hf.move(985, FEET, 900).then(() => { if (!hf.busy) hf.face('left'); }); }
    for (const r of ROUNDS) {
      const gy = r.key === 'butterfly' ? 350 : FEET;
      const g = hosts[r.key] || guest(T, gL, r.key, 1150, gy);
      if (hosts[r.key]) { delete hosts[r.key]; g.busy = true; g.face('left'); await sleep(200); }
      const name = GUESTS[r.key].name;
      const walk = setInterval(() => sfx(T, 'step_grass', () => T.tone([220, 160], .08, { type: 'triangle', vol: .1 }), .4), 400);
      ALL = [g, ...Object.values(hosts)];
      const wd = Math.max(700, Math.abs(g.x - GX) * 1.6);
      see([at(g, GX)], null, Math.min(1500, wd));   // 세로: 손님이 서는 자리(식탁 왼쪽)로
      await g.move(GX, gy, wd);
      clearInterval(walk);
      g.face('right');
      await g.hop(24);
      vo('hi_' + r.key); // 손님 인사 (내레이션은 인사가 끝난 뒤 이어진다)
      await say(`${josa(name, '이/가')} 왔어요!`);
      const card = badge(T, 500, 118, gg => MOUTH[r.key](T, gg), 84, true);
      sfx(T, 'ding');
      const opts = shuffle(r.opts).map((k, i) => dish(T, dL, k, SLOTS[i], 404, 1));
      see(opts.map(d => elSpan(d.pos) || dspan(d)), [g], 900);   // 누르는 상자(그림보다 넓다)까지 재서 화면 안에   // 세로: 고를 그릇 셋이 한 화면에(손님은 되도록. 입 모양 카드는 화면 위에 붙어 있다)
      const res = await T.ask(r.q, () => T.choose(opts.map(d => ({ el: d.pos, ok: d.key === r.ok, onWrong: async () => {
        await Promise.all([T.anim(d.pos, [{ translate: '0 0' }, { translate: '-8px 0' }, { translate: '8px 0' }, { translate: '0 0' }], 400), g.wiggle(10, 400)]);
      } })), { prompt: r.q, where: r.where, who: `${josa(DISH[r.ok].name, '이에요/예요')}! 반짝이는 걸 눌러 봐요!` }));
      const good = opts.find(d => d.key === r.ok);
      await Promise.all(opts.filter(d => d !== good).map(d => T.anim(d.pos, [{ opacity: 1 }, { opacity: 0 }], 300)));
      opts.filter(d => d !== good).forEach(d => d.pos.remove());
      await Promise.all([good.move(320, 404, 600), see([g, [320 - 80, 320 + 80]], null, 800)]);   // 세로: 손님 앞으로 온 그릇과 손님
      await eat(T, g, good);
      await say(`맞아요! ${josa(name, '은/는')} ${josa(DISH[r.ok].name, '이/가')} 좋아요.`);
      card.remove();
      g.face('right');
      await Promise.all([g.move(1150, gy, 1200), good.move(1280, 404, 1200)]);
      g.pos.remove(); good.pos.remove();
    }

    /* --- 8. 함께 먹어요 (잔치 와이드, 등불) --- */
    const party = {};
    const plates = {};
    await T.sceneCard('함께 먹어요', () => {
      amb('crickets_night_1', .25, 4);
      T.clear();
      if (!feastBG(T, true)) [150, 390, 610, 850].forEach(x => lantern(T, T.bg, x, 110));
      gL = el('g', {}, T.world); tL = el('g', {}, T.world); dL = el('g', {}, T.world);
      const PF = bgUrl('feast_night') && ARTMODE() ? 440 : 400; // 그림: 식탁 뒤에 선다
      party.duck = guest(T, gL, 'duck', 85, PF, 1.2); party.duck.face('right');
      party.fox = guest(T, gL, 'fox', 385, PF, 1.1); party.fox.face('right');
      party.crane = guest(T, gL, 'crane', 725 + (PF - 400) * .5, PF, 1.1);
      party.butterfly = guest(T, gL, 'butterfly', 870, 345); // 꽃 바로 위에서 날갯짓(작은 나비, GUESTS 크기)
      feastTable(T, tL);
      plates.duck = dish(T, dL, 'bowl', 180, 404, .9);
      plates.fox = dish(T, dL, 'plate', 505, 404, .9);
      plates.crane = dish(T, dL, 'bottle', 612, 404, .95);
      plates.butterfly = dish(T, dL, 'flower', 840, 404, 1);
      // 세로 화면: 가로와 같은 자리(예전 .72배로 모으고 물러서던 것은 없앴다). 오리 쪽에서 시작해 '모두 모여'에서 마주 선 여우·두루미로
      ALL = Object.values(party); see([party.duck], [party.fox], 0);
    });
    direct(() => party.fox, () => party.crane);
    twoShot(party.fox, party.crane, 1800);   // 세로: 미안해·괜찮아는 이 두 얼굴 화면 그대로
    await say('등불이 반짝, 모두 모여 잔치를 해요.');
    party.fox.parts.blush.setAttribute('opacity', 1);
    mood(party.fox, 'sorry');
    await say('여우가 말했어요. "두루미야, 미안해."');
    if (!party.fox.parts.art) mood(party.fox, null); // 그림: 여우는 미안해 자세(앉음)로 두루미 말을 듣는다
    mood(party.crane, 'sorry');
    await say('두루미도 말했어요. "여우야, 나도 미안해."');
    mood(party.crane, null);
    await cutArt('cut_sorry', svg => {
      el('rect', { x: -10, y: 130, width: 200, height: 56, rx: 28, fill: C.persimmon }, svg);
      el('circle', { cx: 190, cy: 158, r: 36, fill: C.persimmon }, svg);
      el('path', { d: 'M410 120 Q300 130 216 150 Q300 200 410 196 Z', fill: C.snow }, svg);
      el('path', { d: 'M410 150 Q340 160 300 176', stroke: C.ink, 'stroke-width': 6, fill: 'none' }, svg);
      [[120, 70], [280, 70]].forEach(([x, y]) => el('path', { d: `M${x} ${y + 14} C${x - 30} ${y - 10} ${x - 10} ${y - 30} ${x} ${y - 12} C${x + 10} ${y - 30} ${x + 30} ${y - 10} ${x} ${y + 14} Z`, fill: C.bean }, svg));
      el('text', { x: 200, y: 262, 'text-anchor': 'middle', 'font-size': 60, fill: C.bean, stroke: '#fff', 'stroke-width': 10, 'paint-order': 'stroke', 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: T.tr('미안해!') }, svg);
    }, { sfx: 'ding', hold: 2600 });
    party.fox.parts.blush.setAttribute('opacity', 0);
    await Promise.all([party.fox.hop(30), party.crane.hop(30)]);
    await say('"괜찮아!" 둘은 다시 사이좋은 친구가 되었어요.');
    T.finale();
    let firstFriend = true, yumChain = Promise.resolve(); // 앞 친구의 목소리가 끝난 뒤에 다음 목소리를 낸다(먹는 동작은 바로)
    for (const k of Object.keys(party)) { // 한 친구씩 차례로 톡 → 냠냠
      /* 세로: 누를 친구와 그 그릇으로 옮긴 뒤 안내·누름을 함께 연다(가로는 기다림 없음). 넷이 붙어 서 있어 옆 친구가 걸치는 것은 피할 수 없으므로,
         누구를 걸칠지 정한다(여우·두루미는 마주 보는 상대의 얼굴 쪽, 오리·나비는 바로 옆 친구) */
      const nb = { duck: party.fox, fox: party.crane, crane: party.fox, butterfly: party.crane }[k];
      await see([party[k], dspan(plates[k])], null, 700, { skip: [nb] });
      const tapF = () => T.tap(party[k].pos);
      await (firstFriend ? T.ask('친구들을 톡톡 눌러 봐요. 냠냠 맛있게 먹어요!', tapF) : tapF()); firstFriend = false;
      yumChain = yumChain.then(() => vo('yum_' + k)).catch(() => {});
      await eat(T, party[k], plates[k]);
    }
    await Promise.race([yumChain, T.sleep(4000)]);
    T.confetti(); finaleMusic(); // 합성 팡파르 대신 끝 축하 음악(2026-10-31 사용자)
    await say('배부르게 먹고, 모두 행복하게 웃었답니다.');
    await finaleWait(); bgmOff(2); stopAmb();
    return '친구 입장이 되어 보면 모두 즐거워요!';
  }

  /* ================= 누르는 대상 넓히기 도우미 (이 동화 안에서만) =================
     조작(tap·choose 등)을 열기 전에 누를 대상이 화면에서 짧은 변 84px 보다 작으면 투명 판을 덧댄다(fatten, §2).
     2026-12-08: 예전에는 세로 화면에서 누를 대상이 화면 밖이면 카메라를 옮기고 그래도 안 들어가면 물러섰다(T.fitTo, 최대 .5배 축소).
     이것이 동화의 시점 이동(see)과 싸워 화면이 튀고 작아졌으므로 없앴다. 세로 시점은 run() 안의 see 가 맡는다(누르기 전에 대상 쪽으로 옮김) */
  function portraitGuard(api) {
    const T = Object.create(api);
    T.portrait = () => api.viewWidth() < 990;
    const targetsOf = { tap: a => a[0], mash: a => a[0], swipe: a => a[0], hold: a => a[0], choose: a => a[0].map(o => o.el), free: a => a[0].map(t => t.el) };
    Object.keys(targetsOf).forEach(k => { T[k] = (...a) => { [].concat(targetsOf[k](a)).forEach(e => fatten(e)); return api[k](...a); }; });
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

  Tale.mount({ title: '여우와 두루미', subtitle: '누구에게 어떤 그릇이 좋을까?', read: true, run: T => run(portraitGuard(Tale.api)) });
})();
