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
    /* 2026-10-23 화려한 재기획(VISUAL_PLAN.md): 낮 장면은 다층 v2, 밤 잔치·두루미 집 해 질 녘은 라이트박스(lb). 탁자·창·집·연못 자리는 원본과 같다(겹쳐 확인)
       2026-12-10 구도 재기획(RESTAGE_PLAN.md): 부엌·부감 탁자 → 여우 굴집 한 장(den, 2·3·6장 왼쪽 방), 낮 잔치 → 식탁 없는 들판(v3, 잔치상은 소품) */
    forest: 'v3w/fc_bg_forest_v2.webp', den: 'v3w/fc_bg_fox_den.webp', pondhouse: 'v3w/fc_bg_pondhouse_v2.webp',
    crane_room: 'v3w/fc_bg_crane_room_v2.webp', feast_day: 'v3w/fc_bg_feast_day_v3.webp', feast_night: 'v3w/fc_lb_feast_night.webp',
    pond_dusk: 'v3w/fc_lb_pondhouse_dusk.webp', // 두루미가 "놀러 와~" 부를 때 크로스페이드
  };
  const ART = {
    fox_stand: 'v3w/fc_fox_stand.webp', fox_lick: 'v3w/fc_fox_lick_v3.webp', fox_sorry: 'v3w/fc_fox_sorry.webp', fox_stuck: 'v3w/fc_fox_stuck_v2.webp',
    crane_head: 'v3w/fc_crane_head.webp', crane_body: 'v3w/fc_crane_body.webp', crane_sad: 'v3w/fc_crane_sad.webp', crane_sorry: 'v3w/fc_crane_sorry.webp',
    crane_peck: 'v3w/fc_crane_peck.webp', crane_sip: 'v3w/fc_crane_sip.webp',
    duck: 'v3w/fc_duck.webp', butterfly: 'v3w/fc_butterfly.webp', pot: 'v3w/fc_pot.webp',
    plate: 'v3w/fc_plate.webp', plate_empty: 'v3w/fc_plate_empty.webp', plate_soup: 'v3w/fc_plate_soup.webp',
    bottle: 'v3w/fc_bottle.webp', bottle_glass: 'v3w/fc_bottle_glass.webp', bottle_soup0: 'v3w/fc_bottle_soup0.webp', bottle_soup1: 'v3w/fc_bottle_soup1.webp',
    bottle_soup2: 'v3w/fc_bottle_soup2.webp', bottle_soup3: 'v3w/fc_bottle_soup3.webp',
    bowl: 'v3w/fc_bowl.webp', flower: 'v3w/fc_flower.webp',
    mouth_crane: 'v3w/fc_mouth_crane.webp', mouth_fox: 'v3w/fc_mouth_fox.webp', mouth_duck: 'v3w/fc_mouth_duck.webp', mouth_butterfly: 'v3w/fc_mouth_butterfly.webp',
    cut_peck: 'v3w/fc_cut_peck_v2.webp', cut_lick: 'v3w/fc_cut_lick.webp', cut_stuck: 'v3w/fc_cut_stuck_v2.webp', cut_sorry: 'v3w/fc_cut_sorry_v2.webp',
    table_fox: 'v3w/fc_prop_table_fox.webp', feast_table: 'v3w/fc_feast_table_v2.webp', invite: 'v3w/fc_invite.webp',
  };
  const artOK = {}, bgOK = {};
  const artUrl = k => (ART[k] && artOK[k] !== false ? AS + ART[k] : null);
  const bgUrl = k => (BG[k] && bgOK[k] !== false ? AS + BG[k] : null);
  /* 2026-10-20 새 그림은 비율이 달라져서 상자 폭·높이를 새 그림 크기에 맞춰 다시 계산(같은 눈금) */
  /* 그림 상자 [x, y, w, h] (발끝 0,0 기준, 무대 단위) — 같은 인물은 자세가 바뀌어도 머리·몸 크기가 같게 맞췄다 (변환 스크립트 conv_fc.py) */
  const BOX = {
    fox_stand: [-102, -168.4, 187.4, 168.4], fox_sorry: [-84.5, -166, 166.3, 166],
    crane_head: [-119.6, -249.8, 107.6, 139], crane_body: [-59.8, -183.4, 170.8, 183.4], crane_sad: [-100.6, -239.8, 208.3, 239.8], crane_sorry: [-99.9, -237.3, 207, 237.3], // 두루미: 새 그림은 머리(목 포함)와 몸이 따로 큰 조각 → 키 250에 맞춰 몸 배율 .369, 머리 .63배, 시무룩·미안 그림은 몸통 폭(420÷349·322 배)으로 몸 조각과 같은 크기
    /* 2026-12-10 새 자세(§4-1 같은 부위 폭): 두루미 쪼기·마시기는 흰 몸통 폭을 crane_body 와 같게(123.9), 발 가운데를 서 있는 두루미 발(x 10.5)에.
       여우 코 낀 자세(900×785, 오른쪽 봄)는 볼 동그라미 지름·가까운 눈-코 거리로 .22 단위/px → 198×172.7. 그림을 좌우로 뒤집어 왼쪽 봄으로 쓰고 코끝 px(880,330)을 선 여우 코끝 자리에 */
    crane_peck: [-119.7, -193.7, 252, 193.7], crane_sip: [-75.5, -297.5, 202.6, 297.5], // 마시기 자세는 목을 위로 뻗어 서 있는 두루미보다 1.19배 크다(몸통 폭은 같음)
    fox_stuck: [-105.4, -188, 198, 172.7],
    /* 핥기 자세(824×900): 뒷다리로 서서 앞발을 식탁 끝에 올리고 핥는다. 볼 동그라미 지름(54px = 선 여우 10.5)으로 .1946 단위/px, 뒷발 가운데를 x 35 에.
       앞발 바닥 = 키 .42(식탁 윗면 .45 와 같은 높이), 혀끝 = 키 .49 */
    fox_lick: [-46.3, -175.1, 160.4, 175.1],
    duck: [-56, -129.8, 111.9, 129.8], butterfly: [-52.9, -129, 105.8, 86.3], pot: [-112.7, -219.4, 225.3, 219.4],
    plate: [-75, -77, 150, 77], plate_empty: [-73.8, -91, 147.6, 91], plate_soup: [-50.2, -72.2, 100, 58.4], // 국물은 빈 접시 우물(px 59~309, 47~193) 안에
    /* 2026-12-10 유리병 다시 그림(234×1000): 빈 병·수프 4단계·완성 병이 같은 캔버스. 높이 184.9 그대로 */
    bottle: [-21.6, -184.9, 43.3, 184.9], bowl: [-64, -98.3, 127.9, 98.3], flower: [-55.4, -129.7, 86.3, 129.7],
    invite: [-45, -68, 89.8, 67.6],
  };
  ['bottle_glass', 'bottle_soup0', 'bottle_soup1', 'bottle_soup2', 'bottle_soup3'].forEach(k => { BOX[k] = BOX.bottle; });
  /* 병 입구(유리 속 맨 위, 고리 안)의 높이 = 병 그림 위에서 1.9% */
  const BOTTLE_MOUTH = -184.9 * (1 - .019);
  const FOX_ART_NOSE = [-101, -115.4], FOX_STUCK_NOSE = FOX_ART_NOSE;
  const CRANE_ART_PIV = [-26.6, -138.2], CRANE_ART_TIP = [-119.6, -156.8];
  /* 쪼기 자세: 목·머리 조각을 목뿌리(px 355,165 → 무대 -20.3,-147.5)를 축으로 돌린다. 0도면 부리 끝이 키 .16(-40) — 식탁(.3) 아래라서
     닿는 각도는 장면마다 aim 으로 구한다. 마시기 자세 부리 끝(-57.6,-185.5) = 서 있는 키(250)의 .74 */
  const PECK_PIV = [-20.3, -147.5], PECK_TIP = [-119.1, -40], SIP_TIP = [-57.6, -185.5];
  const LICK_TIP = [-30.7, -82.5], LICK_PAW = [-42, -71], LICK_PIV = [35, 0];
  /* 그림 한 장: BOX 자리에. 바깥 g(그림자) 안에 그림. flip: 상자 안에서 좌우 뒤집기, clip: [x,y,w,h] 이 네모 안만 */
  let clipN = 0;
  function pic(T, g, key, { shadow = true, box, flip = false, clip } = {}) {
    const u = artUrl(key); if (!u) return null;
    const [x, y, w, h] = box || BOX[key];
    const wrap = T.el('g', shadow ? { filter: 'url(#pp)' } : {}, g);
    const im = T.el('image', { href: u, x, y, width: w, height: h, preserveAspectRatio: 'none' }, wrap);
    if (flip) im.setAttribute('transform', `translate(${2 * x + w},0) scale(-1,1)`);
    if (clip) {
      const id = 'fcClip' + (++clipN), cp = T.el('clipPath', { id }, wrap);
      T.el('rect', { x: clip[0], y: clip[1], width: clip[2], height: clip[3] }, cp);
      im.setAttribute('clip-path', `url(#${id})`);
    }
    return wrap;
  }
  /* 배경 그림: 무대 1000×560을 덮고 가장자리를 조금 더 덮는다 (그림 비율 1760:992). 그림 밖(세로 화면에서 물러설 때)은 끝 색으로 */
  const BG_EDGE = { forest: ['#85b5a6', '#617c4e'], den: ['#b64f2f', '#a15b39'], pondhouse: ['#8db7cd', '#748446'],
    crane_room: ['#975d36', '#dea156'], feast_day: ['#95c1b9', '#69894f'], feast_night: ['#3e325d', '#936e33'], pond_dusk: ['#9f7690', '#725945'] };
  /* 층 소품(VISUAL_PLAN §1): 누름 없음. 중간 층은 T.bg(배우 뒤), 앞 가림 층은 T.fx(배우 위). (cx, y) = 가운데·발끝(top 이면 윗변) */
  const LAYER = { flowers_front: 1.39, herb_bunch: .55, lantern_string: 2.5714, reeds_pond: .6633, bunting: 3.8793, fern_front: 1.2983 };
  function layer(T, k, cx, y, h, { front = false, flip = false, top = false } = {}) {
    const w = h * LAYER[k], g = T.el('g', { filter: 'url(#pp)', style: 'pointer-events:none' }, front ? T.fx : T.bg);
    if (flip) g.setAttribute('transform', `translate(${2 * cx},0) scale(-1,1)`);
    return T.el('image', { href: AS + 'v3w/fc_layer_' + k + '.webp', x: cx - w / 2, y: top ? y : y - h, width: w, height: h, preserveAspectRatio: 'none' }, g);
  }
  function bgImage(T, key, { dx = 0, dy = 0, parent, clip } = {}) {
    const u = bgUrl(key); if (!u) return null;
    const w = 1080, h = w * 992 / 1760, x = -40 + dx, y = -24 + dy;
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
  /* 코 낀 자세를 코끝 축으로 기울이는 각(왼쪽 봄 기준): 그림 속 주둥이는 거의 옆을 보므로 -32도 돌려 병 입구(아래)로 내린다 */
  const STUCK_TILT = -32;
  function drawFoxArt(T, g) {
    const { el } = T;
    const all = rotO(el('g', {}, g), ...FOX_ART_NOSE);
    const head = rotO(el('g', {}, all), -30, 0); // 몸 전체가 앞발을 축으로 살짝 숙인다
    const poses = {};
    ['fox_stand', 'fox_sorry'].forEach(k => { poses[k.slice(4)] = pic(T, head, k); });
    /* 2026-12-10 핥기: 뒷다리로 서서 앞발을 식탁 끝에 올린 그림. 핥을 때 뒷발을 축으로 살짝 끄덕(lickG) */
    const lickG = rotO(el('g', {}, head), ...LICK_PIV);
    poses.lick = pic(T, lickG, 'fox_lick') ? lickG : null;
    /* 코 낀 자세(새 그림, 병 없음): 코를 축으로 대롱대롱(legs), 그 안에서 주둥이가 병 입구로 향하게 기울임(dive) */
    const legs = rotO(el('g', {}, head), ...FOX_STUCK_NOSE);
    const dive = el('g', { transform: `rotate(${STUCK_TILT} ${FOX_STUCK_NOSE[0]} ${FOX_STUCK_NOSE[1]})` }, legs); // rotO 를 덧쓰면 축이 두 번 더해진다
    poses.stuck = pic(T, dive, 'fox_stuck', { flip: true }) ? legs : null;
    const setPose = n => Object.entries(poses).forEach(([k, p]) => { if (p) p.style.display = k === (poses[n] ? n : 'stand') ? '' : 'none'; });
    setPose('stand');
    hit(T, head, -110, -170, 215, 170);
    const tail = el('g', {}, g);
    const flag = n => ({ setAttribute: (k, v) => { if (k === 'opacity') setPose(+v ? n : 'stand'); } });
    return { all, head, legs, lickG, tail, tongue: flag('lick'), blush: flag('sorry'), setPose, art: true,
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
    const poses = { stand, sad: pic(T, all, 'crane_sad'), sorry: pic(T, all, 'crane_sorry'), sip: pic(T, all, 'crane_sip') };
    /* 2026-12-10 쪼기: 같은 그림을 목뿌리에서 둘로 잘라(목·머리 px 345 왼쪽, 몸 px 330 오른쪽) 목·머리만 돌린다. 몸이 목뿌리를 덮는다 */
    let neck = null;
    if (artUrl('crane_peck')) {
      const pk = el('g', {}, all), [bx, by, bw, bh] = BOX.crane_peck, u = bw / 900;
      neck = rotO(el('g', {}, pk), ...PECK_PIV);
      pic(T, neck, 'crane_peck', { clip: [bx - 4, by - 40, 345 * u + 4, bh + 80] });
      pic(T, pk, 'crane_peck', { clip: [bx + 330 * u, by - 4, bw, bh + 8] });
      poses.peck = pk;
    }
    [body, poses.sad, poses.sorry, poses.sip, poses.peck].forEach(p => p && (p.style.pointerEvents = 'none')); // 몸통 그림이 위에서 머리·부리 터치를 가로채지 않게
    const setPose = n => Object.entries(poses).forEach(([k, p]) => { if (p) p.style.display = k === (poses[n] ? n : 'stand') ? '' : 'none'; });
    setPose('stand');
    return { all, head, neck, setPose, art: true, PIV: CRANE_ART_PIV, TIP: CRANE_ART_TIP };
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
  /* 납작 접시를 옆에서 본 높이로(그림은 비스듬히 위에서 본 타원) 세로만 줄인다 → 아주 납작한 접시. 바닥(0)은 그대로 */
  const PLATE_SQ = .66;
  const DISH = {
    plate: { name: '납작 접시', top: -12, draw(T, g) {
      /* 2026-12-10: 빈 접시 + 국물 한 장(우물 안에 맞춤). 국물은 먹는 쪽부터 네모 칼집(clip)으로 잘라 줄인다(plateEat) */
      if (artUrl('plate_empty') && artUrl('plate_soup')) {
        const P = T.el('g', { transform: `scale(1,${PLATE_SQ})` }, g);
        pic(T, P, 'plate_empty');
        const [sx, sy, sw, sh] = BOX.plate_soup, id = 'fcSoup' + (++clipN);
        /* 먹은 자리는 둥근 칼집(큰 타원의 가장자리)으로: 처음엔 국물 전체가 보인다 */
        const cr = T.el('ellipse', { cx: sx + sw / 2, cy: sy + sh / 2, rx: sw * 2, ry: sh * 2 }, T.el('clipPath', { id }, P));
        const soup = pic(T, P, 'plate_soup', { shadow: false }); soup.setAttribute('clip-path', `url(#${id})`);
        const crumbs = T.el('g', { opacity: 0 }, P);
        [[-22, -40, 5], [8, -30, 4], [26, -46, 3.5]].forEach(([x, y, r]) => T.el('circle', { cx: x, cy: y, r, fill: C.persimmon }, crumbs));
        hit(T, g, -80, -64, 160, 70);
        return { soup, cr, sx, sw, sy, sh, crumbs, eaten: 0 };
      }
      if (dishArt(T, g, 'plate', [-95, -80, 190, 90])) return;
      T.paper(g, [['ellipse', { cx: 0, cy: -10, rx: 90, ry: 14, fill: C.cream, stroke: C.gold, 'stroke-width': 4 }], ['ellipse', { cx: 0, cy: -12, rx: 66, ry: 7, fill: C.amber }]]);
      hit(T, g, -95, -80, 190, 90);
    } },
    bottle: { name: '긴 병', top: -184, draw(T, g) {
      /* 2026-12-10: 빈 유리병 + 수프 4단계(가득 → 바닥에 조금). 목 유리 속은 반투명이라 병 뒤의 부리·코가 비친다 → 병은 먹는 인물보다 위 층에 */
      if (artUrl('bottle_glass') && artUrl('bottle_soup0')) {
        pic(T, g, 'bottle_glass');
        const soups = [0, 1, 2, 3].map(i => { const s = pic(T, g, 'bottle_soup' + i, { shadow: false }); if (s && i) s.style.opacity = 0; return s; });
        hit(T, g, -50, -190, 100, 190);
        return { soups, lv: 0 };
      }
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
    let parts = null;
    const a = T.actor(parent, x, y, g => { parts = DISH[key].draw(T, g) || null; }, { scale });
    a.key = key; a.parts = parts || {}; return a;
  }
  /* 병 수프 단계 바꾸기(0 가득 … 3 바닥에 조금). 0.3초 겹쳐 바뀐다 */
  function drain(T, d, lv) {
    const p = d && d.parts; if (!p || !p.soups || lv === p.lv) return;
    const a = p.soups[p.lv], b = p.soups[Math.min(3, lv)]; p.lv = Math.min(3, lv);
    if (b) { b.style.opacity = 1; if (!document.hidden) b.animate([{ opacity: 0 }, { opacity: 1 }], 300); }
    if (a) { a.style.opacity = 0; if (!document.hidden) a.animate([{ opacity: 1 }, { opacity: 0 }], 300); }
  }
  /* 접시 국물을 먹는 쪽(fromRight)부터 f(0~1)만큼 잘라 낸다. 다 먹으면 부스러기 방울이 잠깐 남았다 사라진다 */
  function plateEat(d, f, fromRight = false) {
    const p = d && d.parts; if (!p || !p.cr) return;
    f = Math.max(0, Math.min(1, f)); p.eaten = f;
    const R = p.sw * .75, edge = fromRight ? p.sx + p.sw * (1 - f) : p.sx + p.sw * f;
    p.cr.setAttribute('rx', R); p.cr.setAttribute('ry', p.sh * 1.2);
    p.cr.setAttribute('cx', fromRight ? edge - R : edge + R);
    p.soup.style.display = f >= .999 ? 'none' : '';
    if (f >= 1) { p.crumbs.setAttribute('opacity', 1); setTimeout(() => { try { p.crumbs.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, fill: 'forwards' }); } catch (e) { /* 무시 */ } }, 700); }
  }
  /* 여우네 식탁(옆에서 본 낮은 상, 900×201 → 4.48:1): 윗면 top·다리 끝 foot 에 맞춰 폭이 정해진다. 식탁 윗면 = 그 장면 두루미 키의 .3 */
  const TABLE_FOX_R = 900 / 201, SEAT = .08; // 그릇 바닥은 윗면 띠 두께의 반쯤 아래(띠 위에 앉은 것처럼)
  function foxTable(T, parent, cx, top, foot) {
    const h = foot - top, w = h * TABLE_FOX_R;
    const t = pic(T, parent, 'table_fox', { box: [cx - w / 2, top, w, h] });
    if (t) t.style.pointerEvents = 'none';
    return { top, seat: top + h * SEAT, x0: cx - w / 2, x1: cx + w / 2 };
  }
  /* 병 크기: 두루미가 마시기 자세로 섰을 때 부리 끝이 병 목에 INS 만큼 들어가게(입구 = 부리 끝보다 INS 위), 병 바닥은 식탁 윗면.
     → 병 높이 ≈ 두루미 키 .6 (탑처럼 높다, 여우 코는 닿지 않는다) */
  const INS = 14;
  const bottleScale = (feet, s, seat) => (seat - (feet + SIP_TIP[1] * s - INS * s)) / -BOTTLE_MOUTH;
  /* 접시 크기: 두루미 배율의 1.25배(3장 1.2 → 1.5) */
  const plateScale = s => s * 1.25;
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
  /* 2026-12-10 여우 굴집(den): 왼쪽 돌 화덕(아치 속 바닥 = 무대 y 409, 가운데 x 251), 가운데 국자·마늘, 오른쪽 찬장(납작 접시, x 551~816)과 둥근 창(x 806~994).
     흙바닥은 y 429 부터. 2장 = 화덕 앞(냄비·여우), 3장 = 찬장·창 앞(식탁) */
  const DEN_HEARTH = [251, 409];
  function denBG(T) {
    if (bgImage(T, 'den')) { layer(T, 'herb_bunch', 640, -24, 140, { top: true }); return; }
    const { el, paper } = T, b = T.bg;
    sky(T, '#3a2519');
    paper(b, [['path', { d: 'M40 600 V210 Q40 30 500 30 Q960 30 960 210 V600 Z', fill: '#8a6344' }]]);
    el('circle', { cx: 900, cy: 170, r: 62, fill: C.sky }, b);
    el('circle', { cx: 900, cy: 170, r: 62, fill: 'none', stroke: C.bark, 'stroke-width': 10 }, b);
    paper(b, [['path', { d: 'M110 430 V260 Q251 150 392 260 V430 Z', fill: '#9a948c' }], ['path', { d: 'M160 410 V280 Q251 210 342 280 V410 Z', fill: '#3a2519' }]]);
    paper(b, [['rect', { x: 560, y: 70, width: 250, height: 360, fill: C.bark }]]);
    paper(b, [['rect', { x: -200, y: 429, width: 1400, height: 300, fill: C.bark }]]);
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
  /* 6장 분할(2026-12-10, 가까이 1.48배): 왼쪽 = 여우 굴집 찬장·창 쪽(위로 112 올려 발끝선 408), 오른쪽 = 두루미 방(의자가 x 556~924 에 오게 240 옮김) */
  const SPLIT_DEN = { dx: -420, dy: -112 }, SPLIT_ROOM = { dx: 240, dy: 0 };
  function splitBG(T) {
    const { el, paper } = T, b = T.bg;
    if (bgUrl('den') && bgUrl('crane_room')) {
      sky(T, '#3e2614');
      const cl = el('clipPath', { id: 'fcSplitL' }, b); el('rect', { x: -1400, y: -1400, width: 1900, height: 3000 }, cl);
      const cr = el('clipPath', { id: 'fcSplitR' }, b); el('rect', { x: 500, y: -1400, width: 1900, height: 3000 }, cr);
      el('rect', { x: -1400, y: -1400, width: 1900, height: 3000, fill: BG_EDGE.den[1], 'clip-path': 'url(#fcSplitL)' }, b);
      el('rect', { x: 500, y: -1400, width: 1900, height: 3000, fill: BG_EDGE.crane_room[1], 'clip-path': 'url(#fcSplitR)' }, b);
      bgImage(T, 'den', { ...SPLIT_DEN, parent: b, clip: 'fcSplitL' });
      bgImage(T, 'crane_room', { ...SPLIT_ROOM, parent: b, clip: 'fcSplitR' });
      el('rect', { x: 488, y: -200, width: 24, height: 1000, fill: C.cream }, b);
      el('path', { d: 'M488 -200 V800 M512 -200 V800', stroke: C.gold, 'stroke-width': 5 }, b);
      return true;
    }
    sky(T, C.cream);
    paper(b, [['rect', { x: -200, y: -200, width: 620, height: 1000, fill: '#8a6344' }], ['rect', { x: -200, y: 408, width: 620, height: 300, fill: C.bark }]]);
    paper(b, [['rect', { x: 580, y: -200, width: 620, height: 1000, fill: C.wall }], ['rect', { x: 580, y: 408, width: 620, height: 300, fill: C.wood }]]);
    el('rect', { x: 420, y: -200, width: 160, height: 1000, fill: C.cream }, b);
    el('path', { d: 'M420 -200 V800 M580 -200 V800', stroke: C.gold, 'stroke-width': 8 }, b);
    return false;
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
  /* 잔치상(2026-12-10 새 그림 1440×203, 낮고 긴 상): 윗면 y 421 = 두루미 키(1.05배 262)의 .3, 다리 끝 = 손님 발끝 500. 손님은 상 뒤에 서서 몸 위쪽만 보인다.
     그림은 7:1 이라 가로로만 늘려 x 70~930 에 깐다(평평한 띠·세모 조각이라 늘려도 티가 안 난다) */
  const FEAST = { top: 421, foot: 500, x0: 70, x1: 930 };
  function feastTable(T, parent) {
    const t = pic(T, parent, 'feast_table', { box: [FEAST.x0, FEAST.top, FEAST.x1 - FEAST.x0, FEAST.foot - FEAST.top] });
    if (t) { t.style.pointerEvents = 'none'; return; }
    T.paper(parent, [
      ['rect', { x: FEAST.x0, y: FEAST.top, width: FEAST.x1 - FEAST.x0, height: 14, rx: 4, fill: C.gold }],
      ['rect', { x: FEAST.x0 + 6, y: FEAST.top + 14, width: FEAST.x1 - FEAST.x0 - 12, height: 30, fill: C.bean }],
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

  /* ================= 먹기 연출 (2026-12-10 RESTAGE_PLAN §4: 입·혀·부리가 그릇에 닿는 순간 소리·글자, 먹은 만큼 줄어든다) ================= */
  const wpt = (a, [lx, ly]) => [a.x + a.flip * a.scale * lx, a.y + a.scale * ly]; // 배우 로컬 점 → 무대
  const fastNow = T => { try { return !!(T.readInstant() || document.hidden); } catch (e) { return false; } };
  /* 접시 국물 위 한 점(먹는 쪽 side: 왼쪽 -1 / 오른쪽 +1, 가장자리에서 f 만큼 안쪽) */
  const soupPt = (d, side, f = .55, v = .62) => { const [sx, sy, sw, sh] = BOX.plate_soup, s = d.scale;
    return [d.x + side * (sw / 2) * f * s + (sx + sw / 2) * s, d.y + (sy + sh * v) * PLATE_SQ * s]; };
  /* 여우가 접시를 핥는 자리: 혀끝이 국물 먹는 쪽 가장자리 안(soupPt)에 오게 */
  const lickX = (d, s, flip) => { const side = flip < 0 ? -1 : 1, [tx] = soupPt(d, side, .62); return tx - flip * s * LICK_TIP[0]; };
  /* 두루미가 병에 부리를 넣는 자리: 부리 끝 x = 병 x */
  const sipX = (bx, s, flip) => bx - flip * s * SIP_TIP[0];
  /* 국물 방울 튀기(쪼기) */
  function splash(T, x, y) {
    if (fastNow(T)) return;
    for (let k = 0; k < 3; k++) {
      const dx = (k - 1) * 14, b = T.el('circle', { cx: x, cy: y, r: 4.5 - k * .6, fill: C.persimmon }, T.fx);
      b.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${dx}px,${-26 - k * 6}px)`, opacity: 1, offset: .5 }, { transform: `translate(${dx * 1.6}px,4px)`, opacity: 0 }], { duration: 520, easing: 'ease-out', fill: 'forwards' });
      setTimeout(() => b.remove(), 600);
    }
  }
  /* 두루미 쪼기(못 먹음): 쪼기 자세로 목을 들었다가 내려 부리 끝이 국물에 닿는 순간 '콕' 소리·글자, 접시 흔들림·방울. 국물은 그대로 */
  async function peckPlate(T, a, d, { n = 3, words = ['콕!', '딱!', '딱딱!'], pop = true } = {}) {
    if (!a.parts.neck) return;
    a.parts.setPose('peck');
    const nk = a.parts.neck, side = a.x > d.x ? 1 : -1, tgt = soupPt(d, side, .5, .5);
    const hitDeg = aim(a, PECK_PIV, PECK_TIP, tgt), upDeg = hitDeg + 16 * a.flip;
    nk.style.transform = `rotate(${upDeg}deg)`;
    for (let i = 0; i < n; i++) {
      if (!fastNow(T)) await T.anim(nk, [{ transform: `rotate(${upDeg}deg)` }, { transform: `rotate(${hitDeg}deg)` }], { duration: 220, easing: 'ease-in' });
      nk.style.transform = `rotate(${hitDeg}deg)`;
      const tip = wpt(a, PECK_TIP); // 닿는 순간
      peckSnd(T); splash(T, tgt[0], tgt[1]);
      if (pop) T.pop(tgt[0] + side * 70, tgt[1] - 70, words[i % words.length], C.bean);
      if (!fastNow(T)) d.body.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${-side * 1.6}deg)` }, { transform: 'rotate(0deg)' }], 200);
      await T.sleep(180);
      if (!fastNow(T)) await T.anim(nk, [{ transform: `rotate(${hitDeg}deg)` }, { transform: `rotate(${upDeg}deg)` }], 260);
      nk.style.transform = `rotate(${upDeg}deg)`;
      await T.sleep(120);
      void tip;
    }
    nk.style.transform = ''; a.parts.setPose('stand');
  }
  /* 여우 핥기(먹음): 핥기 자세(앞발을 식탁 끝에), 뒷발 축으로 끄덕일 때마다 '핥' 소리와 함께 국물이 먹는 쪽부터 한 칸씩 줄어든다 */
  async function lickPlate(T, a, d, { n = 4, pop = true, popAt } = {}) {
    const lx = lickX(d, a.scale, a.flip), x0 = a.x; // 혀끝이 국물 가장자리 안에 오는 자리로 한 걸음
    if (Math.abs(a.x - lx) > 3) await a.move(lx, a.y, fastNow(T) ? 0 : 450);
    a.parts.setPose('lick');
    const L = a.parts.lickG, fromRight = a.x > d.x, side = fromRight ? 1 : -1;
    for (let k = 0; k < n; k++) {
      if (!fastNow(T)) await T.anim(L, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-4deg)' }], { duration: 200, easing: 'ease-in' });
      lickSnd(T); plateEat(d, (k + 1) / n, fromRight);
      if (pop && (k % 2 === 0)) { const [x, y] = popAt || soupPt(d, side, .2, 0); T.pop(x, y - 80, '핥핥', C.bean); }
      if (!fastNow(T)) await T.anim(L, [{ transform: 'rotate(-4deg)' }, { transform: 'rotate(0deg)' }], 220);
      await T.sleep(80);
    }
    await T.sleep(fastNow(T) ? 0 : 300);
    a.parts.setPose('stand');
    if (Math.abs(x0 - lx) > 40) await a.move(x0, a.y, fastNow(T) ? 0 : 400);   // 다 먹으면 제자리로 물러나 빈 접시가 보이게
  }
  /* 두루미 쪽쪽(먹음): 마시기 자세(부리를 곧게 아래로) — 부리 끝이 병 목 속에. 쪽 할 때마다 살짝 들이밀고 수프가 한 단계 내려간다 */
  async function sipBottle(T, a, d, { n = 3, pop = true, from = 0, popAt } = {}) {
    a.parts.setPose('sip');
    for (let k = 0; k < n; k++) {
      if (!fastNow(T)) await T.anim(a.parts.all, [{ transform: 'translate(0,0)' }, { transform: 'translate(0,5px)' }], { duration: 200, easing: 'ease-in' });
      sipSnd(T); drain(T, d, Math.min(3, from + k + 1));
      if (pop) { const [x, y] = popAt || [d.x + 70, d.y + BOTTLE_MOUTH * d.scale - 10]; T.pop(x, y, '쪽쪽', C.pine); }
      if (!fastNow(T)) await T.anim(a.parts.all, [{ transform: 'translate(0,5px)' }, { transform: 'translate(0,0)' }], 260);
      await T.sleep(fastNow(T) ? 0 : 280);
    }
  }
  /* 오리(넓은 그릇): 상 위에 폴짝 올라서서(상 윗면) 부리를 그릇 속으로 꾸벅 2번. 나비(꽃): 꽃 위로 날아가 앉아 날개를 접었다 폈다 */
  async function duckEat(T, g, d, seatY) {
    if (g.y > seatY + 2) { // 아직 상 뒤에 서 있으면 상 위로
      const up = g.up; if (up) up.appendChild(g.pos);
      await g.move(d.x + (g.flip < 0 ? -77 : 77), seatY, fastNow(T) ? 0 : 380, 'ease-out');
    }
    AudioFX.animal('duck', .6) || T.tone([500, 380], .15, { type: 'square', vol: .12 });
    const nd = -(g.parts.nod || 30) * g.flip;
    for (let k = 0; k < 2; k++) {
      if (!fastNow(T)) await T.anim(g.parts.head, [{ transform: 'rotate(0deg)' }, { transform: `rotate(${nd}deg)` }], { duration: 220, easing: 'ease-in' });
      sfx(T, 'pop', null, .35);
      if (!fastNow(T)) await T.anim(g.parts.head, [{ transform: `rotate(${nd}deg)` }, { transform: 'rotate(0deg)' }], 260);
    }
    T.pop(g.x, g.y - 170 * g.scale, '냠냠', C.pine);
  }
  async function flyEat(T, g, d) {
    const x0 = g.x, y0 = g.y, tx = d.x + 6, ty = d.y + DISH.flower.top * d.scale + 74 * g.scale;
    await g.move(tx, ty, fastNow(T) ? 0 : 600);
    const w = g.parts.wings;
    if (w && !fastNow(T)) for (let k = 0; k < 2; k++) await T.anim(w, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(.35)' }, { transform: 'scaleX(1)' }], 380);
    sipSnd(T); T.pop(tx, ty - 150, '쪽!', C.bean);
    await T.sleep(fastNow(T) ? 0 : 300);
    await g.move(x0, y0, fastNow(T) ? 0 : 500);
  }
  async function eat(T, g, d, o = {}) {
    if (g.key === 'crane') return sipBottle(T, g, d, o);
    if (g.key === 'fox') return lickPlate(T, g, d, o);
    if (g.key === 'duck') return duckEat(T, g, d, o.seat || FEAST_SEAT());
    return flyEat(T, g, d);
  }
  const FEAST_SEAT = () => FEAST.top + (FEAST.foot - FEAST.top) * SEAT;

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
      if (QS.get('camlog')) (window.__fcCam = window.__fcCam || []).push({ c: Math.round(c), z, W: Math.round(T.viewWidth()), must: union(must), want: want && union(want), oth: ALL.map(x => spanOf(x, true) && spanOf(x, true).map(Math.round)), skip: (o.skip || []).map(x => ALL.indexOf(x)) });   // 검수용(?camlog=1)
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
    /* 그릇의 무대 x 범위(그림 상자 BOX, 숨겨 둔 그릇도 잰다) */
    const dspan = d => { const b = BOX[d.key] || [-50, 0, 100], s = d.scale || 1; return [d.x + b[0] * s, d.x + (b[0] + b[2]) * s]; };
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
    const rs = { tag: '', kn: 0, cam: [500, 280, 1], pot: null, tbl: null, bottle: null, plateD: null, party: {}, plates: {}, inv: null, kick: null, wag: null };
    const rcam = (x, y, z) => { rs.cam = [x, y, z]; camSnap(x, y, z); };
    const stepsOn = () => setInterval(() => sfx(T, 'step_grass', () => T.tone([220, 160], .08, { type: 'triangle', vol: .1 }), .5), 380);
    const dur = ms => (inst() || (RD && document.hidden) ? 0 : ms);

    /* ================= 장면 자리 (RESTAGE_PLAN.md §3, 2026-12-10) — 놀이·읽어 주기가 같은 자리·같은 그림 =================
       모두 옆에서 본 눈높이. 같은 장면의 여우·두루미는 같은 배율(키 비율 두루미 1 : 여우 .67). 식탁 윗면 = 그 장면 두루미 키의 .3 */
    const L1 = { feet: 500, s: 1.1, fx: 300, cx: 700 };
    const L2 = { feet: 520, s: 1.2, fx: 530, potS: .9 };
    const L3 = { feet: 520, s: 1.2, fx: 300, cx: 770, tcx: 545, top: 430, cam: [520, 330, 1.15] };
    const L4 = { feet: 500, s: 1.0, cx: 720, fx: 440 };
    /* 5·6장 1.36배(기획 1.48): 마시기 자세(목을 뻗어 1.19배 큼)가 1.48배면 머리가 무대 위(−32)로 나간다. 1.36배면 의자 높이 109 = 두루미 키 340 의 .32 */
    const L5 = { feet: 408, s: 1.36, fx: 230, cx: 830, bx: 500, seat: 303, sniff: 330, sit: 250 }; // 두루미 방 의자 윗면 y 299(띠 가운데 303), 다리 끝 408
    const L6 = { feet: 408, s: 1.36, cx: 160, fx: 860, tcx: 470, top: 306, plateX: 380, bottleX: 640, seatR: 303, newPlateX: 700 }; // 식탁 윗면 306 = 두루미 키 340 의 .3
    const L7 = { feet: 500, s: 1.05, gx: 190 };
    const BS5 = () => bottleScale(L5.feet, L5.s, L5.seat);
    const mouthOf = d => [d.x, d.y + BOTTLE_MOUTH * d.scale];
    /* 잔치 그릇 크기(장면 안에서 같은 그릇은 늘 같은 크기) · 손님 g 가 먹는 자리의 그릇 x */
    const DSC = { bottle: () => bottleScale(L7.feet, L7.s, FEAST_SEAT()), plate: () => 1, bowl: () => .72, flower: () => 1 }; // 잔치 접시는 1배(폭 148): 넷이 한 상에 나란히
    const dishAt = (key, g) => {
      if (key === 'bottle') return g.x + g.flip * g.scale * SIP_TIP[0];
      if (key === 'plate') { const tip = g.x + g.flip * g.scale * LICK_TIP[0], ps = DSC.plate(); return tip + (g.flip < 0 ? 31 : -31) * ps; }
      if (key === 'bowl') return g.x + (g.flip < 0 ? 100 : -100);   // 오리는 상 위로 올라서서(그릇 왼쪽) 먹는다
      return g.x + (g.flip < 0 ? 66 : -66);
    };
    /* 1. 숲길: 여우가 입에 문 초대장 → 두루미 부리로 */
    const setForest = () => {
      forestBG(T);
      fox = guest(T, T.world, 'fox', L1.fx, L1.feet, L1.s); fox.face('right');
      crane = guest(T, T.world, 'crane', L1.cx, L1.feet, L1.s);
      const [nx, ny] = wpt(fox, FOX_ART_NOSE);
      const inv = actor(T.world, nx + 28, ny + 30, g => drawInvite(T, g), { scale: .9 });
      ALL = [fox, crane];
      return inv;
    };
    async function giveInvite(inv) {
      sfx(T, 'whoosh');
      const [bx, by] = wpt(crane, CRANE_ART_TIP);
      see([crane, [bx - 60, bx + 10]], [fox], 800);   // 세로: 초대장이 가는 두루미 쪽
      await inv.move(bx + 6, by + 30, dur(700));
      /* 부리에 물린 채로(폴짝 뛰어도 같이): 두루미 머리 조각 안으로 옮긴다 */
      try {
        const k = inv.scale / crane.scale, g = el('g', { transform: `translate(${CRANE_ART_TIP[0] + 6 / crane.scale},${CRANE_ART_TIP[1] + 30 / crane.scale}) scale(${k})`, style: 'pointer-events:none' }, crane.parts.head);
        drawInvite(T, g); inv.pos.remove();
      } catch (e) { /* 무시 */ }
      sfx(T, 'ding');
    }
    /* 2. 여우 굴집 부엌: 돌 화덕 속 냄비, 여우는 냄비 쪽을 본다 */
    let pot = null;
    const setDen2 = () => {
      denBG(T);
      let pp; pot = actor(T.world, DEN_HEARTH[0], DEN_HEARTH[1], g => { pp = drawPot(T, g); }, { scale: L2.potS }); pot.parts = pp;
      fox = guest(T, T.world, 'fox', L2.fx, L2.feet, L2.s);
      camSnap(500, 280, 1);
      ALL = [fox]; see([pot, fox], null, 0);   // 세로: 냄비와 여우를 한 화면에
      return pot;
    };
    /* 킥킥: 찬장의 납작 접시 쪽(오른쪽)을 돌아본다 */
    const lookPlates = () => { fox.face('right'); if (!inst()) { sfx(T, 'sparkle', null, .5); T.pop(popX(690), 150, '반짝', C.gold); } };
    /* 3. 여우네 식탁: 같은 굴집 찬장·창 앞, 옆에서 본 낮은 식탁(윗면 430 = 두루미 키 300 의 .3) 위 넓은 접시 */
    const setTable3 = (craneIn = true) => {
      denBG(T);
      const tg = el('g', {}, T.world);
      const tb = foxTable(T, tg, L3.tcx, L3.top, L3.feet);
      const plate = dish(T, T.world, 'plate', L3.tcx, tb.seat, plateScale(L3.s));
      fox = guest(T, T.world, 'fox', L3.fx, L3.feet, L3.s); fox.face('right');
      crane = guest(T, T.world, 'crane', craneIn ? L3.cx : 1150, L3.feet, L3.s);
      camSnap(...L3.cam);
      ALL = [fox, crane];
      return { plate, tb };
    };
    async function foxLick3(t) {
      const lx = lickX(t.plate, fox.scale, fox.flip);
      await Promise.all([fox.move(lx, fox.y, dur(500)), see([at(fox, lx)], [dspan(t.plate)], 700)]);   // 세로: 핥는 여우와 접시
      await lickPlate(T, fox, t.plate, { n: 4 });
    }
    /* 4. 두루미네 집: 두루미는 집으로 가는 디딤돌 길 앞 */
    const setPond = () => {
      pondHouseBG(T);
      crane = guest(T, T.world, 'crane', L4.cx, L4.feet, L4.s);
      fox = guest(T, T.world, 'fox', -140, L4.feet, L4.s); fox.face('right');
      ALL = [crane, fox]; see([crane], null, 0);
    };
    /* 5. 두루미 방: 배경 속 긴 의자 위 유리병(입구 = 두루미 마시는 부리 높이), 인물 1.48배 */
    const setRoom5 = () => {
      lowBG(T);
      fox = guest(T, T.world, 'fox', L5.fx, L5.feet, L5.s); fox.face('right');
      crane = guest(T, T.world, 'crane', L5.cx, L5.feet, L5.s);
      const b = dish(T, T.world, 'bottle', L5.bx, L5.seat, BS5()); // 병은 인물보다 위 층(목 유리 너머로 코·부리가 비친다)
      camSnap(500, 280, 1);
      ALL = [fox, crane];
      return b;
    };
    async function foxSniff(b, pop = true) {
      await fox.move(L5.sniff, L5.feet, dur(400));
      if (!inst()) await fox.wiggle(5, 400);
      sniffSnd(); if (pop) T.pop(popX(fox.x + 90), 250, '킁킁', C.bark);
    }
    async function foxStretch() {
      if (!inst()) await T.anim(fox.body, [{ transform: 'scale(1,1)' }, { transform: 'scale(.95,1.15)' }, { transform: 'scale(.95,1.15)' }, { transform: 'scale(1,1)' }], 800);
      T.pop(popX(fox.x + 40), 190, '영차!', C.pine);
    }
    /* 폴짝 → 코가 병 입구에 쏙: 코 낀 자세(코끝 = 입구 바로 안). 코를 축으로 ±4도 대롱대롱 */
    async function foxJumpStuck(b) {
      const [mx, my] = mouthOf(b), s = fox.scale;
      const ax = mx - fox.flip * s * FOX_STUCK_NOSE[0], ay = my + 5 - s * FOX_STUCK_NOSE[1];
      see([[Math.min(fox.x - 60 * s, ax - 160 * s), mx + 30], dspan(b)], [crane], 700);   // 세로: 코가 낄 여우 자리와 병
      sfx(T, 'whoosh');
      if (!inst()) await Promise.all([fox.move(ax - 50, ay - 60, 380, 'ease-out'), T.anim(fox.parts.all, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-30deg)' }], 380)]);
      await fox.move(ax, ay, dur(200), 'ease-in');
      fox.parts.all.style.transform = ''; fox.parts.setPose('stuck');
      sfx(T, 'pop'); if (!inst()) T.shake();
      T.pop(popX(mx + 70), my - 30, '쏙!', C.bean);
      if (!inst()) {
        rs.kick = fox.parts.legs.animate([{ transform: 'rotate(-4deg)' }, { transform: 'rotate(4deg)' }], { duration: 240, iterations: Infinity, direction: 'alternate' });
        b.body.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(-3deg)' }, { transform: 'rotate(2deg)' }, { transform: 'rotate(0deg)' }], 420);
      }
    }
    /* 뿅! 코가 빠지고 병이 흔들, 여우는 뒤로 포물선 → 앉은 자세로 엉덩방아 쿵 */
    async function foxPopOut(b) {
      if (rs.kick) { rs.kick.cancel(); rs.kick = null; }
      const [mx, my] = mouthOf(b);
      sfx(T, 'pop'); T.pop(popX(mx + 40), my - 30, '뿅!', C.bean);
      if (!inst()) b.body.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(6deg)' }, { transform: 'rotate(-4deg)' }, { transform: 'rotate(0deg)' }], 600);
      fox.parts.setPose('stand');
      cue('whistle_down', .7);
      if (!inst()) await fox.move((fox.x + L5.sit) / 2 - 20, fox.y - 24, 360, 'ease-out');
      await fox.move(L5.sit, L5.feet, dur(320), 'ease-in');
      mood(fox, 'sad'); // 앉은 자세
      await sleep(inst() ? 0 : 200);
      sfx(T, 'thud'); if (!inst()) T.shake();
      const [hx, hy] = wpt(fox, [-30, -170]);
      T.pop(popX(fox.x), L5.feet - 40, '쿵!', C.bark);
      if (!inst()) {
        const stars = el('g', {}, T.fx);
        for (let k = 0; k < 3; k++) el('path', { d: 'M0 -10 L3 -3 10 -3 4 2 6 10 0 5 -6 10 -4 2 -10 -3 -3 -3 Z', fill: '#FFD54F', transform: `rotate(${k * 120}) translate(34 0)` }, stars);
        stars.animate([{ transform: `translate(${hx}px,${hy}px) rotate(0)` }, { transform: `translate(${hx}px,${hy}px) rotate(360deg)` }], { duration: 1100, iterations: 3 });
        setTimeout(() => stars.remove(), 3400);
      }
      dizzySnd();
    }
    /* 두루미가 병 곁으로 와서 부리를 병 목 속에 넣고 쪽쪽(수프 1/3 씩 내려감) */
    async function craneSip(b, n = 3, o = {}) {
      const cx = sipX(b.x, crane.scale, crane.flip);
      see([at(crane, cx)], [dspan(b)], 800);   // 세로: 병 곁의 두루미
      if (Math.abs(crane.x - cx) > 2) await crane.move(cx, crane.y, dur(700));
      await sipBottle(T, crane, b, { n, ...o });
    }
    /* 6. 분할(가까이 1.48배): 왼쪽 여우네 식탁(분할선에서 잘림)과 접시를 보는 두루미, 오른쪽 두루미 방 의자 위 병을 보는 여우 */
    const setSplit = () => {
      splitBG(T);
      const cid = 'fcSplitLW' + (++clipN);
      el('rect', { x: -1400, y: -1400, width: 1900, height: 3000 }, el('clipPath', { id: cid }, T.world));
      const gl = el('g', { 'clip-path': `url(#${cid})` }, T.world);
      const tb = foxTable(T, gl, L6.tcx, L6.top, L6.feet);
      const plateL = dish(T, gl, 'plate', L6.plateX, tb.seat, plateScale(1.2));
      crane = guest(T, T.world, 'crane', L6.cx, L6.feet, L6.s); crane.face('right');
      fox = guest(T, T.world, 'fox', L6.fx, L6.feet, L6.s);
      const bottleR = dish(T, T.world, 'bottle', L6.bottleX, L6.seatR, BS5());
      camSnap(500, 280, 1);
      mood(crane, 'sad'); mood(fox, 'sad');
      ALL = [crane, fox];
      return { tb, plateL, bottleR, gl };
    };
    /* 7·8. 잔치: 낮고 긴 잔치상(윗면 421), 손님은 상 뒤. 층: 접시·꽃(dLow) < 손님(gL) < 상(tL) < 상 위 오리(gUp) < 병·넓은 그릇(dL) */
    const setFeast = night => {
      feastBG(T, night);
      if (night && !bgUrl('feast_night')) [150, 390, 610, 850].forEach(x => lantern(T, T.bg, x, 110));
      const Ly = { dLow: el('g', {}, T.world), gL: el('g', {}, T.world), tL: el('g', {}, T.world), gUp: el('g', {}, T.world), dL: el('g', {}, T.world) };
      feastTable(T, Ly.tL);
      camSnap(500, 280, 1);
      return Ly;
    };
    const dishLayer = (Ly, key) => (key === 'plate' || key === 'flower' ? Ly.dLow : Ly.dL);
    /* 밤 잔치(8장)·읽어 주기 잔치: 넷이 고르게, 그릇은 각자 먹는 자리 */
    const placeParty = (Ly) => {
      const P = {}, D = {};
      P.duck = guest(T, Ly.gL, 'duck', 150, L7.feet, 1.2); P.duck.face('right'); P.duck.up = Ly.gUp;
      P.fox = guest(T, Ly.gL, 'fox', 380, L7.feet, L7.s); P.fox.face('right');
      P.crane = guest(T, Ly.gL, 'crane', 745, L7.feet, L7.s);   // 꼬리 끝 x 862 — 꽃(860~)과 겹치지 않게
      P.butterfly = guest(T, Ly.gL, 'butterfly', 915, 335);
      const seat = FEAST_SEAT();
      D.duck = dish(T, dishLayer(Ly, 'bowl'), 'bowl', dishAt('bowl', P.duck), seat, DSC.bowl());
      D.fox = dish(T, dishLayer(Ly, 'plate'), 'plate', 560, seat, DSC.plate());   // 기다리는 여우 얼굴과 겹치지 않게 조금 떨어뜨림 — 먹을 때 한 걸음 다가간다
      D.crane = dish(T, dishLayer(Ly, 'bottle'), 'bottle', dishAt('bottle', P.crane), seat, DSC.bottle());
      D.butterfly = dish(T, dishLayer(Ly, 'flower'), 'flower', 915, seat, DSC.flower());
      return { P, D };
    };

    /* ================= 읽어 주기 (docs/READ_MODE.md): read_script_el.json 의 동사 → 위 장면 자리·연출을 누르기 없이 =================
       대본의 'kitchen' 은 두 번 나온다(부엌 → 식탁). */
    const rSets = {
      forest() { rs.inv = setForest(); rcam(500, 280, 1); see([fox, rs.inv], [crane], 0); },
      kitchen() { rs.pot = setDen2(); rcam(500, 280, 1); },
      high() { rs.tbl = setTable3(false); rs.cam = [...L3.cam]; see([fox], [dspan(rs.tbl.plate)], 0); },
      pondhouse() { setPond(); rcam(500, 280, 1); },
      crane_room() {
        rs.bottle = setRoom5(); rs.bottle.pos.style.display = 'none';
        rcam(500, 280, 1); see([fox, dspan(rs.bottle)], [crane], 0);
      },
      split() {
        const sp = setSplit(); rs.plateD = sp.plateL; rs.bottle = sp.bottleR;
        rs.plateD.pos.style.display = 'none'; rs.bottle.pos.style.display = 'none';
        rcam(500, 280, 1);
        see([crane], [dspan(rs.plateD)], 0);   // 세로: 두루미와 납작 접시(왼쪽 방) → 줄마다 오른쪽 방(여우와 병)과 번갈아
      },
      feast(night) {
        const Ly = setFeast(night); rs.Ly = Ly;
        const { P, D } = placeParty(Ly); rs.party = P; rs.plates = D;
        rcam(500, 280, 1);
        ALL = Object.values(P);
        if (night) see([P.duck], [P.fox], 0);   // 세로: 오리 쪽에서 시작해 첫 줄에 여우·두루미 쪽으로 옮긴다(아래 READ_LINE)
        else twoShot(P.fox, P.crane, 0);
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
      if (key === 'kitchen') { rs.kn++; if (rs.kn === 2) { rs.tag = 'high'; rSets.high(); direct(() => fox, () => crane); return; } rSets.kitchen(); direct(() => fox, () => crane); return; }
      if (key === 'feast_day') { rSets.feast(false); direct(() => rs.party.fox, () => rs.party.crane); return; }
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
    const rActor = k => (verb, a1) => {
      const a = actorOf(k);
      const inFeast = rs.tag === 'feast_day' || rs.tag === 'feast_night';
      if (verb === 'stand' || verb === 'enter') return;
      if (!a) return console.warn('[read] 배우 없음', k, verb);
      if (verb === 'at') { const [x] = String(a1).split(',').map(Number); a.place(x, a.y); return; }
      if (verb === 'hop') {
        if (k === 'crane' && rs.tag === 'forest') return (async () => { craneCall(T); await a.hop(80, 600); T.pop(a.x, 180, '폴짝!', C.pine); await a.hop(60, 500); })();
        if (inFeast) mood(a, null);
        return a.hop(30);
      }
      if (verb === 'giggle') { foxLaugh(); return a.wiggle(8, 500); }
      if (verb === 'peck' && rs.tbl) return peckPlate(T, a, rs.tbl.plate, { pop: false });   // 대본이 '콕!'·'딱딱!' 글자를 따로 띄운다
      if (verb === 'lick' && rs.tbl) return foxLick3(rs.tbl);
      if (verb === 'sad') { mood(a, 'sad'); speakSee(a); return; }   // 세로: 속상한 인물이 화면 밖이면 그쪽으로
      if (verb === 'sorry') { mood(a, 'sorry'); return; }
      if (verb === 'walk') {
        let [x, ms] = String(a1).split(',').map(Number);
        if (rs.tag === 'high' && k === 'crane' && x < 1000) x = L3.cx;
        if (rs.tag === 'pondhouse' && k === 'fox') x = Math.min(x, L4.fx);
        /* 세로: 걸어가는 인물의 도착 자리로(3장 두루미는 식탁 위 접시를, 4장 여우는 두루미를 되도록 함께) */
        if (rs.tag === 'high' && k === 'crane') see([at(a, x)], x < 1000 && rs.tbl ? [dspan(rs.tbl.plate)] : null, ms || 1500);
        else if (rs.tag === 'pondhouse' && k === 'fox') see([at(a, x)], [crane], ms || 1500, { skip: [crane] });
        else see([at(a, x)], null, ms || 1500);
        return (async () => {
          a.face(x > a.x ? 'right' : 'left');
          if (k === 'crane' && rs.tag === 'high' && x < 1000) a.face('left');
          const st = stepsOn();
          await a.move(x, a.y, dur(ms || 1500));
          clearInterval(st);
          if (k === 'fox' && rs.tag === 'pondhouse') a.face('right');
        })();
      }
      if (verb === 'stuck' && rs.bottle) return (async () => {
        if (!inst()) cue('surprise_sting', .7);
        await foxSniff(rs.bottle, false); await foxStretch();   // 대본이 '킁킁' 글자를 띄운다
        await foxJumpStuck(rs.bottle);
      })();
      if (verb === 'pop' && rs.bottle) return foxPopOut(rs.bottle);
      if (verb === 'sip' && rs.bottle) return (async () => { await craneSip(rs.bottle, 3, { pop: false }); fox.face('right'); })();   // 대본이 '쪽쪽' 글자를 띄운다
      if (verb === 'eat') return (async () => { const d = rs.plates[k]; await see([a, dspan(d)], null, 700); return eat(T, a, d, { pop: true }); })();   // 세로: 먹는 친구와 그 그릇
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
      letter: () => (rs.inv ? giveInvite(rs.inv).then(() => craneCall(T)) : null),   // 부리에 물고 두루미 울음(놀이와 같음)
      pot: v => {
        if (v === 'bubble') { for (let i = 0; i < 3; i++) setTimeout(() => rStirBubble(), i * 250); return; }
        if (v === 'stir') return (async () => { for (let i = 1; i <= 5; i++) { rStir(i); await sleep(450); } await sleep(300); })();
      },
      plate: () => {
        if (rs.tag === 'kitchen') { lookPlates(); return; }   // 찬장의 납작 접시 쪽을 돌아본다(놀이와 같음)
        if (rs.tag === 'split' && rs.plateD) { rs.plateD.pos.style.display = ''; return; }
      },
      bottle: () => {
        if (rs.tag === 'pondhouse') {   // 두루미 곁 땅 위에 긴 병(두루미 키 .6)
          const b = dish(T, T.world, 'bottle', crane.x + 120, crane.y, .6 * 250 * crane.scale / -BOTTLE_MOUTH); rs.bottle = b;
          see([crane, dspan(b)], null, inst() ? 0 : 800);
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
        if ((n === 'pop' || n === 'thud') && rs.tag === 'crane_room') return; // 5장 뿅·쿵 소리는 foxPopOut 이 그 순간에 낸다(두 번 나지 않게)
        if (n === 'pop') return sfx(T, 'pop');
        if (n === 'thud') { sfx(T, 'thud'); T.shake(); return; }
        return sfx(T, n);
      },
      pop: spec => {
        const [x, y, ...w] = String(spec).split(','), word = w.join(',');
        if (rs.tag === 'crane_room' && /뿅|쿵/.test(word)) return; // 코 빠짐·엉덩방아 글자는 foxPopOut 이 그 자리에 띄운다
        T.pop(popX(+x), +y, word, C.bean);
      },   // 세로: 보이는 폭 안으로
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

    /* --- 1. 초대장 (숲길 멀리) --- */
    const inv = setForest();
    see([fox, inv], [crane], 0);
    await T.curtain(true);
    amb('birds_chirp_1');
    intro.go(); // 시작 음악 (놀이)
    await say('숲속에 여우랑 두루미가 살았어요.');
    await say('여우는 꼬리가 복슬복슬, 두루미는 다리가 길쭉길쭉했어요.');
    await say('여우가 초대장을 가져왔어요.'); // 초대장은 저절로 두루미에게 (2026-10-19)
    await say('"두루미야, 내일 우리 집에 밥 먹으러 와!"');
    await sleep(300);
    await giveInvite(inv);
    craneCall(T);
    await crane.hop(80, 600);
    T.pop(popX(crane.x), 180, '폴짝!', C.pine);
    await crane.hop(60, 500);
    setTimeout(() => cue('boing', .7), 700);
    await say('"와, 고마워!" 두루미가 긴 다리로 폴짝 뛰었어요.');

    /* --- 2. 여우 굴집 부엌 (중간) --- */
    await T.sceneCard('여우의 부엌', () => {
      amb('pot_boil', .25, 3);
      T.clear(); setDen2();
    }, fox.pos);
    await say('여우가 맛있는 수프를 끓여요.');
    await say('보글보글, 구수한 냄새가 솔솔 퍼졌어요.');
    const stirStep = i => {
      const st = pot.parts.stir || 22;
      pot.parts.spoon.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${-st}deg)` }, { transform: `rotate(${st}deg)` }, { transform: 'rotate(0deg)' }], { duration: 420 });
      for (let k = 0; k < 2; k++) {
        const b = el('circle', { cx: -60 + Math.random() * 120, cy: -126, r: 8 + Math.random() * 6, fill: C.cream, opacity: .9 }, pot.parts.bubbles);
        b.animate([{ transform: 'translateY(0)', opacity: .9 }, { transform: 'translateY(-60px)', opacity: 0 }], { duration: 900, delay: k * 150, fill: 'forwards' });
        setTimeout(() => b.remove(), 1200);
      }
      bubbleSnd(T);
      if (i % 2) T.pop(pot.x + 20, pot.y - 200 * L2.potS, '보글', C.bean);
    };
    await T.ask('냄비를 톡톡 눌러서 저어 볼까요?', () => T.tap(pot.pos, { prompt: '냄비를 톡톡 눌러서 휘휘 저어요!' })); // 한 번 누르면 나머지는 저절로 (2026-10-19)
    for (let i = 1; i <= 5; i++) { await stirStep(i); await sleep(450); }
    await sleep(400);
    foxLaugh();
    await fox.wiggle(8, 500);
    lookPlates();
    await say('여우가 킥킥 웃어요. "납작 접시에 담아야지~"');

    /* --- 3. 납작 접시 (여우네 식탁, 가까이 옆 눈높이) --- */
    let t3;
    await T.sceneCard('납작 접시', () => {
      T.clear(); t3 = setTable3(true);
      see([crane], [dspan(t3.plate)], 0);   // 세로: 놀러 온 두루미와 식탁 위 납작 접시
    }, fox.pos);
    await say('두루미가 놀러 왔어요. 그런데 접시가 아주 납작해요!');
    await T.ask('두루미 부리를 톡 눌러서 먹게 해 줘요!', () => T.tap(crane.parts.head, { prompt: '두루미 부리를 톡 눌러 봐요!' })); // 한 번 누르면 콕·딱·딱딱 세 번 저절로 (2026-10-19)
    await peckPlate(T, crane, t3.plate, { n: 3 });
    cutVo('cut_peck');
    await cutArt('cut_peck', svg => {
      el('ellipse', { cx: 200, cy: 258, rx: 170, ry: 26, fill: C.cream, stroke: C.gold, 'stroke-width': 6 }, svg);
      el('ellipse', { cx: 200, cy: 256, rx: 130, ry: 14, fill: C.amber }, svg);
      el('path', { d: 'M290 70 L150 236 L306 104 Z', fill: C.gold }, svg);
    }, { sfx: 'poke' });
    await say('어머나, 부리 끝만 딱딱 닿아요. 수프를 먹을 수가 없어요.');
    await foxLick3(t3);
    cutVo('cut_lick');
    await cutArt('cut_lick', svg => {
      el('ellipse', { cx: 200, cy: 262, rx: 170, ry: 24, fill: C.cream, stroke: C.gold, 'stroke-width': 6 }, svg);
      el('circle', { cx: 200, cy: 130, r: 90, fill: C.persimmon }, svg);
    }, { hold: 2200 });
    mood(crane, 'sad');
    see([crane], [dspan(t3.plate)], 900);   // 세로: 배가 꼬르륵, 속상한 두루미 쪽으로
    growlSnd();
    T.pop(popX(crane.x - 20), 200, '꼬르륵', C.indigo);
    await say('여우는 혀로 핥핥, 다 먹었어요. 두루미는 배가 꼬르륵, 속상했어요.');
    await say('두루미는 고개를 푹 숙이고 터덜터덜 집으로 돌아갔어요.');

    /* --- 4. 두루미네 집 (멀리) --- */
    await T.sceneCard('두루미네 집', () => {
      T.clear(); setPond();
    }, crane.pos);
    craneCall(T);
    await say('며칠 뒤, 이번엔 두루미가 여우를 불렀어요.');
    const dusk = bgImage(T, 'pond_dusk', { parent: T.bg }); // 해 질 녘 라이트박스로 천천히 바뀐다(여우가 걸어가는 동안)
    if (dusk) { dusk.style.opacity = 0; T.bg.insertBefore(dusk, T.bg.querySelector('g') || null); dusk.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1600, fill: 'forwards' }); }
    /* "놀러 와~": 집 쪽(오른쪽)을 한 번 돌아봤다가 다시 여우 쪽 */
    crane.face('right'); setTimeout(() => { try { crane.face('left'); } catch (e) { /* 장면이 바뀜 */ } }, 600);
    await say('"여우야, 우리 집에도 놀러 와~"');
    const steps = setInterval(() => sfx(T, 'step_grass', () => T.tone([220, 160], .08, { type: 'triangle', vol: .1 }), .5), 380);
    see([at(fox, L4.fx)], [crane], 1600, { skip: [crane] });   // 세로: 걸어오는 여우의 도착 자리(두루미는 되도록)
    await fox.move(L4.fx, L4.feet, 1800);
    clearInterval(steps);
    await fox.hop(40);
    await say('여우가 신이 났어요. "좋아! 맛있는 거 먹어야지!"');
    await say('여우는 꼬리를 살랑살랑 흔들며 총총 달려갔어요.');

    /* --- 5. 긴 병 (두루미 방, 가까이 낮은 눈높이) --- */
    let bottle;
    await T.sceneCard('긴 병', () => {
      amb('water_pour_1', .25, 3);
      T.clear(); bottle = setRoom5();
      see([fox, dspan(bottle)], [crane], 0);   // 세로: 여우와 의자 위 긴 병(두루미는 병 곁으로 올 때)
    }, fox.pos);
    await say('와, 병이 탑처럼 높아요! 목이 아주 길어요.');
    await say('여우 코를 톡 눌러서 먹게 해 줘요!');
    await sleep(300); // 킁킁·영차는 저절로, 세 번째 폴짝만 톡 (2026-10-19)
    await foxSniff(bottle);
    await sleep(400);
    await foxStretch();
    await sleep(300);
    await T.tap(fox.parts.head, { prompt: '여우 코를 톡! 폴짝 뛰어 봐요!' });
    await foxJumpStuck(bottle);
    cutVo('cut_stuck');
    cue('surprise_sting', .7);
    await cutArt('cut_stuck', svg => {
      el('rect', { x: 170, y: 150, width: 60, height: 150, fill: C.pine }, svg);
      el('circle', { cx: 70, cy: 30, r: 60, fill: C.persimmon }, svg);
    }, { hold: 2200 });
    await say('어머나! 여우 코가 병에 쏙 끼었어요!');
    await sleep(600);
    await foxPopOut(bottle);
    await say('뿅! 코가 빠졌어요. 엉덩방아 쿵!');
    // 두루미가 병 곁으로 다가가 부리를 병 목에 넣고, 대사와 함께 쪽쪽 먹는다(수프가 1/3 씩 내려간다)
    const sipping = craneSip(bottle, 3);
    setTimeout(growlSnd, 1600);
    const t5 = setTimeout(() => see([fox], [dspan(bottle)], 1200), 2600);   // 세로: '여우는 배가 꼬르륵' 쪽으로
    await say('두루미는 긴 부리로 쪽쪽 먹었어요. 여우는 배가 꼬르륵, 속상했어요.');
    await say('식사를 마친 두루미와 배고픈 여우는 그릇을 바라보았어요.');
    clearTimeout(t5);
    await sipping;

    /* --- 6. 왜 못 먹었을까? (분할, 가까이) --- */
    let sp;
    await T.sceneCard('왜 못 먹었을까?', () => {
      T.clear(); sp = setSplit();
      // 세로 화면: 가로와 같은 자리. 오른쪽 방(여우·병)에서 시작해 '두루미도'에서 왼쪽 방(두루미·접시)으로, 여우 차례에 다시 오른쪽으로
      see([fox], [dspan(sp.bottleR)], 0);
    }, fox.pos);
    cue('question', .7);
    const t6 = setTimeout(() => see([crane], [dspan(sp.plateL)], 1600), 1400);   // 세로: 방 하나 폭을 건너는 긴 이동이라 1.6초로 천천히
    await say('여우도 두루미도 친구 집에 간 날은 배가 고팠어요. 왜 그랬을까요?');
    await say('둘은 서로의 입 모양을 가만가만 들여다보았어요.');
    clearTimeout(t6);
    const qs = [
      { who: () => crane, q: '두루미는 부리가 길쭉해요. 어떤 그릇이 좋을까요?', ok: 'bottle', no: 'plate',
        where: '길쭉한 부리가 쏙 들어가는 그릇을 찾아봐요!', old: () => sp.plateL, view: () => see([crane], [dspan(sp.plateL)], 900), empty: 430,
        put: () => { const x = crane.x + crane.flip * crane.scale * SIP_TIP[0]; return dish(T, T.world, 'bottle', x, sp.tb.seat, bottleScale(L6.feet, L6.s, sp.tb.seat)); } },
      { who: () => fox, q: '여우는 입이 짧아요. 혀로 핥아 먹어요. 어떤 그릇이 좋을까요?', ok: 'plate', no: 'bottle',
        where: '혀로 핥기 좋은 납작한 그릇을 찾아봐요!', old: () => sp.bottleR, view: () => see([fox], [dspan(sp.bottleR)], 900), empty: 580,
        put: () => { const d = dish(T, T.world, 'plate', L6.newPlateX, L6.seatR, plateScale(1.2)); T.world.insertBefore(d.pos, fox.pos); return d; } },
    ];
    for (const r of qs) {
      const who = r.who();
      r.view();   // 세로: 묻는 친구의 방으로(가로는 그대로)
      const up = Math.random() < .5;
      /* 세로: 화면에 붙는 그릇 카드는 그 방의 빈 곳 위에 둔다. 가로는 가운데(500) 그대로 */
      const vw = T.viewWidth(), bx = P() ? Math.max(500 - vw / 2 + 86, Math.min(500 + vw / 2 - 86, 500 + (r.empty - aim.c) * aim.z)) : 500;
      const bOk = badge(T, bx, up ? 160 : 380, g => ICON[r.ok](T, g));
      const bNo = badge(T, bx, up ? 380 : 160, g => ICON[r.no](T, g));
      await T.ask(r.q, () => T.choose([{ el: bOk, ok: true }, { el: bNo, ok: false }], { prompt: r.q, where: r.where,
        who: `${josa(DISH[r.ok].name, '이에요/예요')}! 반짝이는 걸 눌러 봐요!` }));
      bOk.remove(); bNo.remove();
      const o = r.old(); await T.anim(o.pos, [{ opacity: 1 }, { opacity: 0 }], 300); o.pos.remove();
      const nd = r.put();
      nd.pos.animate([{ opacity: 0 }, { opacity: 1 }], 300);
      sfx(T, 'pop');
      mood(who, null);
      if (who === crane) await sipBottle(T, crane, nd, { n: 2 });
      else { const lx = lickX(nd, fox.scale, fox.flip); await fox.move(lx, fox.y, 450); await lickPlate(T, fox, nd, { n: 2 }); }
      await who.hop(30);
      await say(`맞아요! ${josa(GUESTS[who.key].name, '은/는')} ${josa(DISH[r.ok].name, '이/가')} 좋아요.`);
    }

    /* --- 7. 알맞은 그릇 (낮 잔치, 중간 정면) --- */
    let Ly;
    const hosts = {};
    await T.sceneCard('알맞은 그릇', () => {
      T.clear(); Ly = setFeast(false);
      // 잔치를 연 여우·두루미가 처음부터 상 뒤에 마주 서 있다. 차례가 오면 손님 자리로 간다
      hosts.fox = guest(T, Ly.gL, 'fox', 400, L7.feet, L7.s); hosts.fox.face('right');
      hosts.crane = guest(T, Ly.gL, 'crane', 700, L7.feet, L7.s);
      ALL = [hosts.fox, hosts.crane]; twoShot(hosts.fox, hosts.crane, 0);   // 세로: 마주 선 여우·두루미
    }, fox.pos);
    { const hc = hosts.crane; hosts.fox.hop(24); setTimeout(() => hc.hop(24), 300); }
    await say('여우랑 두루미가 함께 잔치를 열었어요. 손님들도 와요!');
    await say('꽥꽥! 오리가 뒤뚱뒤뚱, 팔랑팔랑! 나비가 사뿐사뿐 날아왔어요.');
    await say('입 모양을 잘 보고, 알맞은 그릇을 골라 줘요!');
    const ROUNDS = [
      { key: 'crane', ok: 'bottle', opts: ['bottle', 'plate', 'bowl'], q: '두루미는 부리가 길쭉해요. 어떤 그릇이 좋을까요?', where: '길쭉한 부리가 쏙 들어가는 걸 찾아봐요!' },
      { key: 'fox', ok: 'plate', opts: ['plate', 'bottle', 'flower'], q: '여우는 입이 짧아요. 어떤 그릇이 좋을까요?', where: '혀로 핥기 좋은 납작한 걸 찾아봐요!' },
      { key: 'duck', ok: 'bowl', opts: ['bowl', 'bottle', 'flower'], q: '오리는 부리가 넓적해요. 어떤 그릇이 좋을까요?', where: '넓적한 부리로 푹 떠먹기 좋은 걸 찾아봐요!' },
      { key: 'butterfly', ok: 'flower', opts: ['flower', 'plate', 'bowl'], q: '나비는 입이 빨대 같아요. 무엇이 좋을까요?', where: '빨대 입으로 쪽 빨아 먹는 걸 찾아봐요!' },
    ];
    /* 고르기 그릇 자리(상 위). 폰 세로(보이는 폭 570 미만)는 셋이 한 화면에 들게 간격만 좁힌다. 넓은 접시가 오른쪽 끝에 와도 상 안(890)에 든다 */
    const SLOTS = P() && T.viewWidth() < 570 ? [458, 605, 752] : [430, 615, 790];
    const GX = L7.gx, seat7 = FEAST_SEAT();
    // 두루미 차례가 먼저라 여우는 화면 오른쪽 밖으로 나가 기다렸다가 제 차례에 다시 들어온다(반만 걸리지 않게)
    if (hosts.fox) { const hf = hosts.fox; hf.face('right'); hf.move(1150, L7.feet, 1100); }
    for (const r of ROUNDS) {
      const gy = r.key === 'butterfly' ? 335 : L7.feet;
      const g = hosts[r.key] || guest(T, Ly.gL, r.key, 1150, gy);
      if (r.key === 'duck') g.up = Ly.gUp;
      if (hosts[r.key]) { delete hosts[r.key]; g.busy = true; await sleep(200); }
      g.face('left');
      const name = GUESTS[r.key].name;
      const walk = setInterval(() => sfx(T, 'step_grass', () => T.tone([220, 160], .08, { type: 'triangle', vol: .1 }), .4), 400);
      ALL = [g, ...Object.values(hosts)];
      const wd = Math.max(700, Math.abs(g.x - GX) * 1.6);
      see([at(g, GX)], null, Math.min(1500, wd));   // 세로: 손님이 서는 자리(상 왼쪽)로
      await g.move(GX, gy, wd);
      clearInterval(walk);
      g.face('right');
      await g.hop(24);
      vo('hi_' + r.key); // 손님 인사 (내레이션은 인사가 끝난 뒤 이어진다)
      await say(`${josa(name, '이/가')} 왔어요!`);
      const card = badge(T, 500, 118, gg => MOUTH[r.key](T, gg), 84, true);
      sfx(T, 'ding');
      const opts = shuffle(r.opts).map((k, i) => dish(T, Ly.dL, k, SLOTS[i], seat7, DSC[k]()));
      see(opts.map(d => elSpan(d.pos) || dspan(d)), [g], 900);   // 세로: 고를 그릇 셋이 한 화면에(누르는 상자까지 재서). 입 모양 카드는 화면 위에 붙어 있다
      await T.ask(r.q, () => T.choose(opts.map(d => ({ el: d.pos, ok: d.key === r.ok, onWrong: async () => {
        await Promise.all([T.anim(d.pos, [{ translate: '0 0' }, { translate: '-8px 0' }, { translate: '8px 0' }, { translate: '0 0' }], 400), g.wiggle(10, 400)]);
      } })), { prompt: r.q, where: r.where, who: `${josa(DISH[r.ok].name, '이에요/예요')}! 반짝이는 걸 눌러 봐요!` }));
      const good = opts.find(d => d.key === r.ok);
      await Promise.all(opts.filter(d => d !== good).map(d => T.anim(d.pos, [{ opacity: 1 }, { opacity: 0 }], 300)));
      opts.filter(d => d !== good).forEach(d => d.pos.remove());
      dishLayer(Ly, good.key).appendChild(good.pos);   // 접시·꽃은 손님 뒤 층(혀·나비가 위), 병·그릇은 손님 앞 층(부리가 유리 너머로)
      const ex = dishAt(good.key, g);
      await Promise.all([good.move(ex, seat7, 600), see([g, [ex - 80, ex + 80]], null, 800)]);   // 세로: 손님 앞으로 온 그릇과 손님
      await eat(T, g, good, { seat: seat7 });
      await say(`맞아요! ${josa(name, '은/는')} ${josa(DISH[r.ok].name, '이/가')} 좋아요.`);
      card.remove();
      if (r.key === 'duck') { await g.move(g.x, L7.feet, 300, 'ease-in'); Ly.gL.appendChild(g.pos); } // 상에서 내려온다
      g.face('right');
      await Promise.all([g.move(1150, gy, 1200), good.move(1280, seat7, 1200)]);
      g.pos.remove(); good.pos.remove();
    }

    /* --- 8. 함께 먹어요 (밤 잔치, 멀리 빛 상자) --- */
    let party = {}, plates = {};
    await T.sceneCard('함께 먹어요', () => {
      amb('crickets_night_1', .25, 4);
      T.clear();
      const L8 = setFeast(true);
      const pp = placeParty(L8); party = pp.P; plates = pp.D;
      // 세로 화면: 가로와 같은 자리. 오리 쪽에서 시작해 '모두 모여'에서 마주 선 여우·두루미로
      ALL = Object.values(party); see([party.duck], [party.fox], 0);
    });
    direct(() => party.fox, () => party.crane);
    twoShot(party.fox, party.crane, 1800);   // 세로: 미안해·괜찮아는 이 두 얼굴 화면 그대로
    await say('등불이 반짝, 모두 모여 잔치를 해요.');
    mood(party.fox, 'sorry');
    await say('여우가 말했어요. "두루미야, 미안해."');
    mood(party.crane, 'sorry');
    await say('두루미도 말했어요. "여우야, 나도 미안해."');
    mood(party.crane, null);
    await cutArt('cut_sorry', svg => {
      el('rect', { x: -10, y: 130, width: 200, height: 56, rx: 28, fill: C.persimmon }, svg);
      el('path', { d: 'M410 120 Q300 130 216 150 Q300 200 410 196 Z', fill: C.snow }, svg);
    }, { sfx: 'ding', hold: 2600 });
    mood(party.fox, null);
    await Promise.all([party.fox.hop(30), party.crane.hop(30)]);
    await say('"괜찮아!" 둘은 다시 사이좋은 친구가 되었어요.');
    T.finale();
    let firstFriend = true, yumChain = Promise.resolve(); // 앞 친구의 목소리가 끝난 뒤에 다음 목소리를 낸다(먹는 동작은 바로)
    for (const k of Object.keys(party)) { // 한 친구씩 차례로 톡 → 냠냠
      /* 세로: 누를 친구와 그 그릇으로 옮긴 뒤 안내·누름을 함께 연다(가로는 기다림 없음) */
      const nb = { duck: party.fox, fox: party.crane, crane: party.fox, butterfly: party.crane }[k];
      await see([party[k], dspan(plates[k])], null, 700, { skip: [nb] });
      const tapF = () => T.tap(party[k].pos);
      await (firstFriend ? T.ask('친구들을 톡톡 눌러 봐요. 냠냠 맛있게 먹어요!', tapF) : tapF()); firstFriend = false;
      yumChain = yumChain.then(() => vo('yum_' + k)).catch(() => {});
      await eat(T, party[k], plates[k]);
    }
    await Promise.race([yumChain, T.sleep(4000)]);
    await say('쪽쪽, 핥핥, 냠냠! 모두 맛있게 먹었어요.');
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
