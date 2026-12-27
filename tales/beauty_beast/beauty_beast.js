/* 미녀와 야수 — 보몽 판(1756) 원작 그대로. 기획: tales/beauty_beast/PLAN.md, 상세: SPEC.md
   톡 2번(2장 말 출발 · 11장 샘물), 배움 놀이 3개(4장 많고 적음 · 7장 위·아래·옆 · 8장 아침·낮·밤), 연타 없음, 줄거리 선택 없음, 입맞춤 없음.
   사람은 모두 머리 크기가 같다(HT). 야수만 머리 1.3배, 키 1.5배. 그림: assets/v3w/bb_*.webp (목록 tools/app/gen/jobs_beauty_beast.json)
   시안(목업) 모드: 그림 파일이 아직 없으면 같은 크기·자리에 종이 자리표시(색 도형 + 한글 이름표)를 그린다.
   파일이 생기면 코드를 고치지 않아도 그림으로 바뀐다 (ASP 표만 실제 비율로 갱신).
   화려하게 다시 그리기(VISUAL_PLAN.md, 2026-10-22): 궁전 장면만 배경 v2 + 층 소품 bb_layer_*(누름 없음, 후처리 post_v2.py), 11장 끝 봄 정원 크로스페이드. 시골집은 낮·밤 두 장을 겹쳐 해가 지도록 한다. */
(() => {
  const AS = '../../assets/v3w/';
  /* 그림 폭/높이 비율 (tales/beauty_beast/ASP.txt 에서 옮김) */
  const ASP = {
    belle_stand: 0.465, horse_stand: 1.0867, beast_stand: 0.71, beast_ring: 0.7133, father_stand: 0.4233, sisa_pout: 0.4567, sisb_pout: 0.4783,
    prince_stand: 0.5283, belle_broom: 0.53, belle_point: 0.5483, belle_resolve: 0.465, belle_sit: 0.475, belle_worry: 0.4967,
    belle_sleep: 1.4367, belle_run: 0.7233, belle_kneel: 0.695, belle_joy: 0.635, beast_sit: 0.7317, beast_lie: 1.6393,
    beast_lie_eyes: 1.6393, father_ride: 0.9717, father_eat: 0.4917, father_sleep: 0.78, father_shock: 0.47, father_rose: 0.4117,
    father_bed: 1.3167, father_well: 0.4833, sisa_plead: 0.46, sisa_gasp: 0.4717, sisa_joy: 0.5467, sisb_plead: 0.4767,
    sisb_gasp: 0.4783, sisb_joy: 0.5717, prop_rose: 0.6033, prop_rose_vase: 0.5733, prop_bush5: 1.1083, prop_bush2: 1.2167,
    prop_table_small: 1.055, prop_table_long: 1.415, card_morning: 0.905, card_noon: 0.905, card_night: 0.905, prop_mirror: 0.8267,
    prop_ring: 0.8133, prop_dream: 1.1283, prop_spring: 1.4833, prop_glow: 0.9883, prop_hat: 1.4783,
    /* 화려하게 다시 그리기(VISUAL_PLAN.md, 2026-10-22): 궁전 장면 층 소품 (tools/app/gen/post_v2.py 로 오림) */
    layer_snow_fir_front: 0.575, layer_snow_bush: 1.8987, layer_chandelier: 0.845, layer_curtain: 0.42, layer_feast: 2.1951,
    layer_topiary_snow: 0.3983, layer_rosebush_front: 1.3633, layer_petal_rose: 1.0533,
  };
  /* 사람 그림 높이 (머리 크기를 벨 서기 200 과 맞춘 값. 야수는 머리 약 1.4배·키 1.15배 — 갈기가 커서 머리 1.3배를 지키면 벨보다 작아진다) */
  const HT = { beast_stand: 235, beast_ring: 235, beast_sit: 193, beast_lie: 141, beast_lie_eyes: 141,
    father_stand: 212, father_ride: 300, father_eat: 215, father_sleep: 192, father_shock: 205, father_rose: 212, father_bed: 158, father_well: 205,
    prince_stand: 212, sisa_pout: 210, sisa_plead: 210, sisa_gasp: 210, sisa_joy: 204, sisb_pout: 204, sisb_plead: 204, sisb_gasp: 204, sisb_joy: 200,
    belle_sit: 190, belle_sleep: 125, belle_kneel: 165, belle_run: 195, horse_stand: 230 };
  /* 그림이 보는 쪽 ('left' | 'right' | 'front') — 그림을 직접 보고 정함 */
  const NAT = { belle_point: 'right', belle_run: 'right', belle_kneel: 'right', belle_sleep: 'left', father_bed: 'left',
    beast_lie: 'left', beast_lie_eyes: 'left', beast_ring: 'left', father_ride: 'right', horse_stand: 'right' };
  const FL = 528;                    // 바닥(발끝 y)
  /* 실내 배경은 문·책장·촛대가 커서 사람이 작아 보인다(2026-11-01 사용자): 인물은 발끝 기준으로 키우고 식탁은 앉은 자세에 맞춰 따로 잡는다 */
  const SCN = { cottage: 1.5, room_v2: 1.42, dining_v2: 1.4 };
  // 집에 벨만 남으면 침대와 탁자를 가까이서 본다. 누운 자세는 침대가 그림에 포함돼 있다.
  const BED_X = 445, SIDE_X = 687, SIDE_H = 98, DREAM_X = 623;
  const NIGHT_SCALE = 1.85;
  let SC = 1;
  /* 사람 세계(시골집)는 그대로, 야수의 궁전 장면만 다층 v2 (VISUAL_PLAN) */
  const BGS = ['cottage_day', 'cottage_night', 'cottage_front', 'snow_forest_lb', 'dining_v2', 'garden_v2', 'garden_bloom_v2', 'room_v2'];
  /* 2026-10-28 사용자 결정(§7-1 빛 예외): 눈보라 숲은 성문에서 내려오던 불투명 크림 빛 띠 두 줄을 뺀 _glow 그림(같은 구도). 성문·창 둘레의 반투명 빛이 언덕을 따라 흐려진다 */
  const GLOW = { snow_forest_lb: 1 };
  const bgSrc = k => AS + 'bb_bg_' + k + (GLOW[k] ? '_glow' : '') + '.webp', artSrc = k => AS + 'bb_' + k + '.webp';
  const BGBOX = { x: -40, y: -24, w: 1080, h: 1080 * 992 / 1760 };
  const hOf = f => HT[f] || 200;
  const SUN = AS + 'sm_sun_plain.webp';   /* 하늘을 지나는 해 (일주일이 지나가는 연출). sw_sun 은 얼굴이 있는 해님 캐릭터라 소품 해로는 얼굴 없는 그림을 쓴다 */
  const artOK = {}, bgOK = {};       // 그림 파일이 실제로 있는지 (preload 결과)

  /* ================= 자리표시(그림이 없을 때) ================= */
  const WHO = { belle: '벨', beast: '야수', prince: '왕자', father: '아버지', sisa: '큰언니', sisb: '작은언니' };
  const POSE = { stand: '서기', broom: '빗자루', point: '가리킴', resolve: '결심', sit: '앉기', worry: '걱정', sleep: '잠', run: '달림', kneel: '무릎', joy: '기쁨',
    ring: '반지', lie: '누움', lie_eyes: '눈 뜸', ride: '말 탐', eat: '식사', shock: '놀람', rose: '장미', bed: '침대', well: '인사', pout: '뾰로통', plead: '조름', gasp: '놀람' };
  const PROPN = { horse_stand: '말', prop_rose: '장미', prop_rose_vase: '장미 꽃병', prop_bush5: '덤불(5송이)', prop_bush2: '덤불(2송이)', prop_table_small: '작은 탁자',
    prop_table_long: '긴 식탁', prop_mirror: '거울', prop_ring: '반지', prop_dream: '꿈', prop_spring: '샘', prop_glow: '빛', prop_hat: '모자',
    card_morning: '아침', card_noon: '낮', card_night: '밤' };
  const BODYC = { belle: '#E8703A', father: '#6B4A32', sisa: '#A93B32', sisb: '#3F6B4F', prince: '#1F2A56', beast: '#6B4A32' };
  const HAIRC = { belle: '#6B4A32', father: '#3a2a1c', sisa: '#2E241C', sisb: '#D9A94E', prince: '#2E241C', beast: '#4a3322' };
  const SKIN = '#F2D9B8', CREAM = '#F6ECD8', FONT = "'Pretendard Variable', Pretendard, sans-serif";

  /* box(0..w, 0..h) 안에 종이 조각 자리표시를 그린다. 그림 파일과 같은 크기라 나중에 그림이 그대로 대신한다 */
  function placeholder(T, parent, f, w, h) {
    const g = T.el('g', {}, parent);
    const R = (x, y, ww, hh, rx, fill, extra = {}) => T.el('rect', { x, y, width: ww, height: hh, rx, fill, ...extra }, g);
    const C = (cx, cy, r, fill, extra = {}) => T.el('circle', { cx, cy, r, fill, ...extra }, g);
    const E = (cx, cy, rx, ry, fill) => T.el('ellipse', { cx, cy, rx, ry, fill }, g);
    const Pth = (d, fill, extra = {}) => T.el('path', { d, fill, ...extra }, g);
    const label = (txt, cx, cy, fill = CREAM, fs) => {
      const t = T.el('text', { x: 0, y: 0, 'text-anchor': 'middle', 'font-size': fs || Math.max(11, Math.min(20, h * .075)), 'font-weight': 700, fill, 'font-family': FONT, text: txt }, g);
      t.classList.add('phl'); t.dataset.cx = cx; t.dataset.cy = cy; t.setAttribute('transform', `translate(${cx},${cy})`);
    };
    const m = /^(belle|beast|prince|father|sisa|sisb)_(.+)$/.exec(f), nat = NAT[f] || 'front', dx = nat === 'left' ? -1 : nat === 'right' ? 1 : 0;
    if (m) {
      const [, who, pose] = m, body = BODYC[who], big = who === 'beast', lying = w / h > 1.4, name = WHO[who] + ' ' + (POSE[pose] || pose);
      if (pose === 'ride') {                                   // 말과 한 그림: 말 + 위에 앉은 아버지
        E(w * .5, h * .74, w * .46, h * .17, '#8a5a38'); [.2, .34, .66, .8].forEach(k => R(w * k - 6, h * .82, 12, h * .18, 4, '#6B4A32'));
        E(w * .9, h * .58, w * .09, h * .13, '#8a5a38');
        const r = h * .13; R(w * .36, h * .3, w * .2, h * .36, 10, body); C(w * .46, h * .2, r, SKIN); R(w * .34, h * .05, w * .24, h * .06, 3, '#3a2a1c');
        label(name, w * .5, h * .78, CREAM, 13); return g;
      }
      const r = big ? 44 : Math.min(h * .17, w * .5);
      if (lying) {                                             // 침대·눕기: 몸은 가로, 머리는 왼쪽
        if (pose === 'bed' || pose === 'sleep') R(w * .02, h * .55, w * .96, h * .45, 8, '#6B4A32');
        R(w * .2, h * .3, w * .76, h * .55, 14, big ? body : who === 'belle' ? '#F6ECD8' : body);
        C(r + 6, h * .5, r, big ? '#7a5638' : SKIN); C(r + 6 - r * .3, h * .46, r * .1, '#2E241C'); C(r + 6 + r * .3, h * .46, r * .1, '#2E241C');
        if (pose === 'lie_eyes') { C(r + 6 - r * .3, h * .46, r * .16, '#fff'); C(r + 6 + r * .3, h * .46, r * .16, '#fff'); C(r + 6 - r * .3, h * .46, r * .08, '#2E241C'); C(r + 6 + r * .3, h * .46, r * .08, '#2E241C'); }
        label(name, w * .58, h * .62, CREAM, 14); return g;
      }
      const sit = pose === 'sit' || pose === 'eat' || pose === 'sleep', bw = Math.min(w * .78, r * 2.5), by = 2 * r - 6, bh = h - by;
      if (sit) R(w * .1, h * .62, w * .8, h * .38, 8, '#8a5a38');          // 의자
      R(w / 2 - bw / 2, by, bw, bh, 16, body);
      if (who === 'belle') Pth(`M${w / 2 - r - 3} ${r + 2} Q${w / 2} ${-r * .6} ${w / 2 + r + 3} ${r + 2} Z`, HAIRC[who]);
      if (who === 'sisa') C(w / 2, 4, r * .4, HAIRC[who]);
      if (who === 'sisb') [-1, 1].forEach(s => C(w / 2 + s * r * .85, r * .6, r * .3, HAIRC[who]));
      if (big) { C(w / 2, r + 4, r + 4, '#7a5638'); [-1, 1].forEach(s => Pth(`M${w / 2 + s * r * .6} 8 L${w / 2 + s * r * 1.2} -8 L${w / 2 + s * r * 1.05} 24 Z`, '#4a3322')); }
      else C(w / 2, r + 4, r, SKIN);
      if (who === 'belle' || who === 'sisa' || who === 'sisb') Pth(`M${w / 2 - r} ${r + 2} Q${w / 2} ${-r * .25} ${w / 2 + r} ${r + 2} Q${w / 2} ${r * .55} ${w / 2 - r} ${r + 2}Z`, HAIRC[who]);
      if (who === 'father' && !/shock|eat|bed|sleep/.test(pose)) R(w / 2 - r * 1.1, 2, r * 2.2, r * .45, 4, '#3a2a1c');
      if (who === 'prince') [-1, 0, 1].forEach(s => R(w / 2 + s * r * .5 - 3, -2, 6, 10, 1, '#D9A94E'));
      [-1, 1].forEach(s => C(w / 2 + s * r * .36 + dx * r * .25, r + 2, Math.max(2.5, r * .1), '#2E241C'));
      if (pose === 'rose' || pose === 'ring') C(w / 2 + bw * .38, h * .55, pose === 'rose' ? 6 : 5, pose === 'rose' ? '#A93B32' : '#F2B366');
      if (pose === 'shock') E(w / 2, r + 14, r * .14, r * .18, '#2E241C');
      label(name, w / 2, by + bh * .45, CREAM, Math.max(11, Math.min(15, bw / 5.2)));
      return g;
    }
    const nm = PROPN[f] || f.replace('prop_', '');
    switch (f) {
      case 'horse_stand': E(w * .45, h * .55, w * .42, h * .22, '#8a5a38'); [.15, .3, .6, .75].forEach(k => R(w * k - 6, h * .65, 12, h * .35, 4, '#6B4A32')); E(w * .88, h * .3, w * .1, h * .17, '#8a5a38'); R(w * .3, h * .3, w * .22, h * .12, 5, '#D9A94E'); label(nm, w * .45, h * .6, CREAM, 15); break;
      case 'prop_rose': R(w / 2 - 2, h * .3, 4, h * .7, 1, '#3F6B4F'); C(w / 2, h * .22, w * .3, '#A93B32'); C(w / 2, h * .22, w * .13, '#C8524A'); break;
      case 'prop_rose_vase': Pth(`M${w * .25} ${h * .55} L${w * .75} ${h * .55} L${w * .65} ${h} L${w * .35} ${h}Z`, '#D9A94E'); R(w / 2 - 2, h * .15, 4, h * .42, 1, '#3F6B4F'); C(w / 2, h * .13, w * .22, '#A93B32'); C(w * .28, h * .3, w * .12, '#A93B32'); C(w * .72, h * .3, w * .12, '#A93B32'); break;
      case 'prop_bush5': case 'prop_bush2': {
        const n = f === 'prop_bush5' ? 5 : 2; E(w / 2, h * .62, w * .46, h * .36, '#3F6B4F'); E(w * .3, h * .7, w * .25, h * .24, '#4d7c5d');
        const pts = [[.3, .45], [.5, .3], [.7, .45], [.4, .65], [.62, .65]]; (n === 5 ? pts : [pts[0], pts[2]]).forEach(([a, b]) => C(w * a, h * b, Math.min(w, h) * .07, '#A93B32'));
        label(nm, w / 2, h * .93, '#2E241C', 14); break; }
      case 'prop_table_small': R(w * .05, h * .1, w * .9, h * .12, 4, '#8a5a38'); R(w * .12, h * .22, 10, h * .78, 2, '#6B4A32'); R(w * .88 - 10, h * .22, 10, h * .78, 2, '#6B4A32'); label(nm, w / 2, h * .17, CREAM, 11); break;
      case 'prop_table_long': R(w * .02, h * .45, w * .96, h * .15, 4, '#8a5a38'); R(w * .06, h * .6, 12, h * .4, 2, '#6B4A32'); R(w * .94 - 12, h * .6, 12, h * .4, 2, '#6B4A32'); R(w * .12, h * .3, w * .76, h * .15, 4, CREAM); C(w * .3, h * .22, 8, '#F2B366'); R(w * .3 - 2, h * .22, 4, h * .1, 1, CREAM); label(nm, w / 2, h * .56, CREAM, 14); break;
      case 'prop_mirror': R(w * .1, h * .02, w * .8, h * .8, w * .4, '#D9A94E'); E(w / 2, h * .42, w * .32, h * .34, '#dfe6ee'); R(w / 2 - 4, h * .82, 8, h * .18, 2, '#6B4A32'); label(nm, w / 2, h * .46, '#6B4A32', 14); break;
      case 'prop_ring': C(w / 2, h / 2, Math.min(w, h) * .38, 'none', { stroke: '#D9A94E', 'stroke-width': Math.max(4, w * .18) }); C(w / 2, h * .14, w * .13, '#A93B32'); break;
      case 'prop_dream': E(w / 2, h * .42, w * .46, h * .36, CREAM); C(w * .3, h * .86, 8, CREAM); C(w * .22, h * .96, 5, CREAM); label(nm, w / 2, h * .2, '#8a7a60', 14); break;
      case 'prop_spring': E(w / 2, h * .62, w * .48, h * .34, '#6B4A32'); E(w / 2, h * .6, w * .4, h * .26, '#BFD8EE'); label(nm, w / 2, h * .66, '#1F2A56', 14); break;
      case 'prop_glow': C(w / 2, h / 2, Math.min(w, h) * .5, '#F2B366', { opacity: .55 }); C(w / 2, h / 2, Math.min(w, h) * .3, '#F6ECD8', { opacity: .7 }); break;
      case 'prop_hat': E(w / 2, h * .8, w * .46, h * .14, '#3a2a1c'); R(w * .28, h * .2, w * .44, h * .6, 8, '#3a2a1c'); break;
      case 'card_morning': case 'card_noon': case 'card_night': {
        const sky = { card_morning: '#F2B366', card_noon: '#F6ECD8', card_night: '#1F2A56' }[f];
        R(0, 0, w, h, 10, '#6B4A32'); R(w * .08, h * .08, w * .84, h * .84, 6, sky);
        if (f === 'card_night') { C(w * .66, h * .34, w * .12, CREAM); C(w * .3, h * .3, 3, CREAM); C(w * .45, h * .2, 3, CREAM); } else C(w * .5, f === 'card_morning' ? h * .62 : h * .36, w * .15, f === 'card_morning' ? '#E8703A' : '#D9A94E');
        R(w * .08, h * .72, w * .84, h * .2, 4, f === 'card_night' ? '#1b3b2a' : '#3F6B4F');
        label(nm, w / 2, h * .98 - 6, CREAM, Math.max(12, w * .14)); break; }
      default: R(0, 0, w, h, Math.min(w, h) * .2, '#D9A94E'); label(nm, w / 2, h / 2, '#2E241C', 13);
    }
    return g;
  }
  /* 그림 한 장(있으면 그림, 없으면 자리표시): 위 왼쪽 (x,y), 크기 w×h */
  function sprite(T, parent, f, x, y, w, h) {
    if (artOK[f]) return T.el('image', { href: artSrc(f), x, y, width: w, height: h, preserveAspectRatio: 'none' }, parent);
    const g = placeholder(T, T.el('g', { transform: `translate(${x},${y})` }, parent), f, w, h);
    return g.parentNode;
  }

  /* 배경 자리표시: 종이 한 장 + 요소 2~3개 + 장면 이름표 */
  const BGPH = {
    cottage:       { sky: '#E9DCC0', gnd: '#C9A878', name: '시골 작은 집(안)', shapes: g => [['rect', { x: 120, y: 150, width: 120, height: 150, rx: 4, fill: '#3F6B4F' }], ['rect', { x: 780, y: 120, width: 140, height: 200, rx: 4, fill: '#D9A94E' }], ['rect', { x: 360, y: 250, width: 240, height: 70, rx: 6, fill: '#6B4A32' }]] },
    cottage_front: { sky: '#F6ECD8', gnd: '#D9A94E', name: '시골집 앞 길', shapes: g => [['rect', { x: 100, y: 190, width: 260, height: 190, fill: '#E9DCC0' }], ['path', { d: 'M80 190 L230 90 L380 190Z', fill: '#A93B32' }], ['path', { d: 'M820 400 L880 150 L940 400Z', fill: '#3F6B4F' }]] },
    snow_forest:   { sky: '#1F2A56', gnd: '#F4F6FA', name: '눈보라 숲(밤)', shapes: g => [['circle', { cx: 860, cy: 110, r: 46, fill: '#F2B366' }], ['path', { d: 'M180 420 L250 150 L320 420Z', fill: '#3F6B4F' }], ['path', { d: 'M520 420 L600 190 L680 420Z', fill: '#3F6B4F' }]] },
    dining:        { sky: '#2B3263', gnd: '#6B4A32', name: '궁전 식당(밤)', shapes: g => [['rect', { x: 760, y: 90, width: 120, height: 170, rx: 60, fill: '#1F2A56' }], ['circle', { cx: 860, cy: 110, r: 40, fill: '#F2B366', opacity: .6 }], ['rect', { x: 140, y: 140, width: 150, height: 130, rx: 4, fill: '#A93B32' }]] },
    garden:        { sky: '#F6ECD8', gnd: '#8fae85', name: '궁전 정원(낮, 왼쪽 문)', shapes: g => [['rect', { x: 20, y: 90, width: 150, height: 320, fill: '#D9A94E' }], ['rect', { x: 60, y: 260, width: 70, height: 150, rx: 35, fill: '#6B4A32' }], ['circle', { cx: 860, cy: 100, r: 44, fill: '#F2B366' }]] },
    room:          { sky: '#F6ECD8', gnd: '#C9A878', name: '벨의 방(오른쪽 문)', shapes: g => [['rect', { x: 780, y: 140, width: 120, height: 270, rx: 6, fill: '#A93B32' }], ['rect', { x: 130, y: 110, width: 200, height: 250, rx: 4, fill: '#6B4A32' }], ['rect', { x: 150, y: 140, width: 160, height: 40, fill: '#D9A94E' }]] },
  };
  ['snow_forest', 'dining', 'garden', 'room'].forEach(k => { BGPH[k + '_v2'] = BGPH[k]; }); BGPH.snow_forest_lb = BGPH.snow_forest; BGPH.garden_bloom_v2 = BGPH.garden;
  function bgImage(T, key) {
    if (key === 'cottage' && bgOK.cottage_day) key = 'cottage_day';
    if (bgOK[key]) return T.el('image', { href: bgSrc(key), x: BGBOX.x, y: BGBOX.y, width: BGBOX.w, height: BGBOX.h, preserveAspectRatio: 'none' }, T.bg);
    const d = BGPH[key], g = T.el('g', {}, T.bg);
    T.el('rect', { x: BGBOX.x, y: BGBOX.y, width: BGBOX.w, height: BGBOX.h, fill: d.sky }, g);
    T.el('rect', { x: BGBOX.x, y: 412, width: BGBOX.w, height: 200, fill: d.gnd }, g);
    d.shapes().forEach(([t, a]) => T.el(t, a, g));
    T.el('text', { x: 500, y: 52, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: key === 'snow_forest' || key === 'dining' ? CREAM : '#6B4A32', 'font-family': FONT, opacity: .85, text: '(그림 자리) 배경: ' + d.name }, g);
    return g;
  }

  /* ================= 배우·소품 ================= */
  /* poses = { 이름: 그림 } (높이는 HT) 또는 { 이름: [그림, 높이] }. a.look(자세, 방향) — 그림이 보는 쪽이 다르면 뒤집는다 (앞모습은 뒤집지 않는다) */
  function mk(T, poses) {
    const looks = {};
    const a = T.actor(T.world, -400, FL, g => {
      Object.entries(poses).forEach(([k, v]) => {
        const [f, h0] = Array.isArray(v) ? v : [v, null], h = h0 || hOf(f), w = h * (ASP[f] || 1);
        const wrap = T.el('g', { filter: 'url(#pp)' }, g);
        sprite(T, wrap, f, -w / 2, -h, w, h);
        wrap.style.display = 'none'; looks[k] = { wrap, h, w, nat: NAT[f] || 'front' };
      });
    });
    a.want = 'left';
    const place0 = a.place;      // 자리표시의 글자는 뒤집히지 않게 거꾸로 되돌린다
    a.place = (nx, ny) => { place0(nx, ny); a.pos.querySelectorAll('.phl').forEach(t => t.setAttribute('transform', `translate(${t.dataset.cx},${t.dataset.cy}) scale(${a.flip},1)`)); };
    a.turn = d => { a.want = d; const n = looks[a.cur].nat; a.face(n === 'front' || n === d ? 'left' : 'right'); };
    a.look = (k, d) => {
      Object.entries(looks).forEach(([n, l]) => { l.wrap.style.display = n === k ? '' : 'none'; });
      a.cur = k; a.h = looks[k].h; a.w = looks[k].w; a.turn(d || a.want);
    };
    a.wOf = k => (looks[k] ? looks[k].w : a.w);   // 세로 시점(see): 자세를 바꿔 옮겨 갈 자리의 폭
    a.look(Object.keys(poses)[0]);
    return a;
  }
  const prop = (T, f, h) => mk(T, { a: [f, h] });
  function put(T, a, x, y, { look, to, s = 1 } = {}) {
    T.world.appendChild(a.pos); a.pos.getAnimations().forEach(n => n.cancel()); a.pos.style.display = ''; a.pos.style.opacity = '';
    a.setScale(s * (a.big ? SC : 1)); if (look) a.look(look, to); else if (to) a.turn(to);
    a.place(x, y); a.body.style.transform = ''; a.body.style.filter = '';
    return a;
  }
  const hide = a => { a.pos.style.display = 'none'; };
  const fadeIn = (a, ms = 450) => a.pos.animate([{ opacity: 0 }, { opacity: 1 }], ms);
  const fadeOut = async (T, a, ms = 450) => { await T.anim(a.pos, [{ opacity: 1 }, { opacity: 0 }], ms); hide(a); a.pos.style.opacity = ''; };
  const glow = (a, ms = 900) => { a.body.style.filter = 'url(#hintGlow)'; setTimeout(() => { a.body.style.filter = ''; }, ms); };
  const wiggleEl = (T, n) => T.anim(n, [{ translate: '0 0' }, { translate: '-8px 0' }, { translate: '8px 0' }, { translate: '0 0' }], 360);
  const bob = n => n.animate([{ translate: '0 0' }, { translate: '0 -5px' }, { translate: '0 0' }], { duration: 900, iterations: 3 });

  const sfx = (T, name, vol, fb) => (typeof vol === 'function' ? (AudioFX.sfx(name) || vol()) : (AudioFX.sfx(name, vol) || (fb && fb())));
  const popSfx = T => sfx(T, 'pop', undefined, () => T.tone([500, 800], .12, { vol: .12 }));
  /* 저주가 풀리는 음악(sounds/music/magic_awaken.mp3, 16초): 대사와 겹치니 작게, 끝은 페이드. 못 불렀으면 예전 '마법' 효과음 */
  const curseMusic = () => { if (AudioFX.music) { AudioFX.preloadMusic && AudioFX.preloadMusic(['magic_awaken']); const m = AudioFX.music('magic_awaken', { vol: .28, fade: 3 }); if (m) { try { const b = AudioFX.bgmNow && AudioFX.bgmNow(); if (b) b.dip(16); } catch (e) { /* 무시 */ } return true; } } return !!(AudioFX.sting && AudioFX.sting('magic')); };
  const sparkleSfx = T => sfx(T, 'sparkle', undefined, () => T.tone([700, 1400], .4, { vol: .12 }));
  /* 배경 위에 얇은 색 한 장 (밤·하늘빛). 인물은 그 위에 있어 그대로 보인다 */
  const tint = (T, fill, op) => T.el('rect', { x: -60, y: -40, width: 1120, height: 660, fill, opacity: op }, T.bg);

  /* 반짝: 작은 크림색 마름모가 퍼졌다 사라진다 */
  function sparkle(T, x, y, r = 90, n = 10, quiet = false) {
    if (!quiet) sparkleSfx(T);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, d = r * (.6 + (i % 3) * .2);
      const p = T.el('path', { d: 'M0 -9 L5 0 L0 9 L-5 0 Z', fill: i % 2 ? '#F6ECD8' : '#F2B366', transform: `translate(${x},${y})` }, T.world);
      p.animate([{ transform: `translate(${x}px,${y}px) scale(.3)`, opacity: 0 },
        { transform: `translate(${x + Math.cos(a) * d * .6}px,${y + Math.sin(a) * d * .6}px) scale(1.2)`, opacity: 1, offset: .4 },
        { transform: `translate(${x + Math.cos(a) * d}px,${y + Math.sin(a) * d}px) scale(.4)`, opacity: 0 }], { duration: 1100, delay: i * 30, easing: 'ease-out' })
        .finished.then(() => p.remove(), () => p.remove());
    }
  }

  let uid = 0;
  /* 거울 속 아버지: 거울 유리(원) 안에서 은빛 파문과 함께 천천히 떠오른다 */
  function mirrorFace(T, mx, my, r) {
    const g = T.el('g', { opacity: 0 }, T.world), id = 'bbMf' + (++uid), W = r * 1.7, H = W / (ASP.father_bed || 1.86);
    T.el('circle', { cx: mx, cy: my, r }, T.el('clipPath', { id }, g));
    const im = sprite(T, g, 'father_bed', mx - W / 2, my + r * .15 - H / 2, W, H);
    im.setAttribute('clip-path', `url(#${id})`);
    const ring = T.el('circle', { cx: mx, cy: my, r: r + 4, fill: 'none', stroke: '#DCE3EE', 'stroke-width': 5, opacity: 0 }, T.world);
    ring.style.transformBox = 'fill-box'; ring.style.transformOrigin = 'center';
    let rip = null;
    return {
      show() {
        rip = ring.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: .9, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.25)' }], { duration: 1300, iterations: 3 });
        g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1600, delay: 300, fill: 'forwards', easing: 'ease-out' });
      },
      hide() { if (rip) rip.cancel(); g.getAnimations().forEach(a => a.cancel()); g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, fill: 'forwards' }); },
    };
  }

  /* 눈: 한 줄로 내려온다 */
  function snowfall(T, n = 14) {
    for (let i = 0; i < n; i++) {
      const c = T.el('circle', { cx: 40 + (i * 977 / n) % 980, cy: -30, r: 4 + (i % 4), fill: '#F4F6FA', opacity: .9 }, T.world);
      c.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-40px,640px)' }], { duration: 5200 + (i % 4) * 900, delay: i * 180, iterations: Infinity, easing: 'linear' });
    }
  }

  /* 장미 꽃잎이 (x,y) 둘레에서 바깥으로 흩날린다 (얼굴 위는 지나지 않게 아래·옆으로) */
  function rosePetals(T, x, y, n = 10) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, d = 150 + (i % 3) * 40, s = .8 + (i % 3) * .2;
      const p = T.el('image', { href: artSrc('layer_petal_rose'), x: -8, y: -8, width: 16 * ASP.layer_petal_rose, height: 16, opacity: 0 }, T.world);
      p.style.pointerEvents = 'none';
      const ex = x + Math.cos(a) * d, ey = y + Math.abs(Math.sin(a)) * d * .5 + 20;
      p.animate([{ transform: `translate(${x}px,${y}px) rotate(0deg) scale(${s})`, opacity: 0 }, { opacity: 1, offset: .2 },
        { transform: `translate(${ex}px,${ey}px) rotate(${200 + i * 30}deg) scale(${s})`, opacity: 0 }], { duration: 1600, delay: i * 40, easing: 'ease-out' })
        .finished.then(() => p.remove(), () => p.remove());
    }
  }

  /* 문패 */
  /* 가로 화면은 배경 문의 놋쇠 문패 위에 글자만 얹고, 세로 화면(문이 안 보임)은 종이 문패를 벽에 단다 */
  function namePlate(T, x, y, onDoor) {
    const g = onDoor ? T.el('g', { transform: `translate(${x},${y})` }, T.world)
      : T.el('g', { transform: `translate(${x},${y})`, filter: 'url(#pp)' }, T.world);
    if (!onDoor) T.el('image', { href: AS + 'bb_nameplate.webp', x: -75, y: -75 * 348 / 900, width: 150, height: 150 * 348 / 900, preserveAspectRatio: 'none' }, g);   /* 종이 문패 그림 (2026-10-29) */
    const label = T.tr('벨의 방');
    T.el('text', { x: 0, y: 9, 'text-anchor': 'middle', 'font-size': label.length > 8 ? 17 : onDoor ? 22 : 24, 'font-weight': 800, fill: onDoor ? '#5A3A22' : '#A93B32', 'font-family': FONT, text: label }, g);
    return { g, glow: ms => { g.style.filter = 'url(#hintGlow)'; setTimeout(() => { g.style.filter = ''; }, ms); } };
  }

  /* 물방울 (벨의 손 → 야수 얼굴) */
  function drops(T, x0, y0, x1, y1) {
    for (let i = 0; i < 5; i++) {
      const c = T.el('circle', { cx: 0, cy: 0, r: 5, fill: '#BFD8EE' }, T.world);
      c.animate([{ transform: `translate(${x0}px,${y0}px)` }, { transform: `translate(${(x0 + x1) / 2}px,${Math.min(y0, y1) - 40}px)`, offset: .5 }, { transform: `translate(${x1 + (i - 2) * 6}px,${y1}px)` }],
        { duration: 520, delay: i * 90, easing: 'ease-in', fill: 'both' }).finished.then(() => c.remove(), () => c.remove());
    }
  }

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
  async function run(T) {
    /* 시작 음악 (2026-10-28): 첫 장면 시작에 12초 깔고, 첫 장면 전환에서 끈다. 읽어 주기는 음량 .25 */
    let afterIntro = null; // 시작 음악이 끝나면 한 번 — 배경 음악 켜기 (아래에서 채운다)
    const intro = (() => {
      let h = null, on = true;
      const stop = () => { on = false; try { h && h.stop(.8); h = null; } catch (e) { /* 무시 */ } try { afterIntro && afterIntro(); } catch (e) { /* 무시 */ } };
      const go = (delay = 0) => {
        const f = () => { try { if (!on) return; const o = { vol: T.reading() ? .25 : .3, loop: false, fadeIn: .5, dur: 12 }; h = AudioFX.ambient('intro_magic', o); if (!h) setTimeout(() => { try { if (on) h = AudioFX.ambient('intro_magic', o); } catch (e) { /* 무시 */ } }, 900); } catch (e) { /* 무시 */ } };
        if (delay) setTimeout(f, delay); else f();
        setTimeout(() => { try { afterIntro && afterIntro(); } catch (e) { /* 무시 */ } }, delay + 11000); // 시작 음악이 끝날 무렵 배경 음악
      };
      try { const sc0 = T.sceneCard; if (sc0) T.sceneCard = function (...a) { stop(); return sc0.apply(this, a); }; } catch (e) { /* 무시 */ }
      return { go, stop };
    })();
    if (AudioFX.preloadMusic) AudioFX.preloadMusic(['magic_awaken']);
    if (T.fx) T.fx.style.pointerEvents = 'none';   // 효과 글자(pop)가 누르는 대상을 덮지 않게
    const { sleep, camSnap, tr } = T;
    let gap = 150;                                  // 대사 사이 숨 (말이 출발하기 전에는 짧게)
    const say = async text => { await T.say(text); await sleep(gap); };
    /* 소리 큐: 놀이에서만 만화 소리, 읽어 주기에서는 장면 시작 배경 소리(낮은 볼륨·4초 이내)만 */
    const amb = (name, v = .28, d = 4) => { try { const rd = T.reading(); AudioFX.ambient(name, { vol: rd ? Math.min(v, .18) : v, dur: rd ? Math.min(d, 4) : d }); } catch (e) { /* 소리 없이 */ } };
    const cue = (name, v) => { try { return AudioFX.sfx(name, T.reading() ? v * .8 : v); } catch (e) { return false; } };
    const SCENE_AMB = { snow_forest_lb: 'winter_wind_1' };
    const scene = key => { try { AudioFX.stopAmbient(.5); } catch (e) { /* */ } SC = SCN[key] || 1; T.clear(); bgImage(T, key); camHome(); if (SCENE_AMB[key]) amb(SCENE_AMB[key]); };
    try { AudioFX.preloadSfx(['intro_magic', 'finale_fairy', 'sparkle', 'thud', 'womp', 'paper_up', 'paper_down', 'step_grass', 'blow_long', 'chomp', 'swish', 'pop', 'xylo_down', 'splash', 'tada', 'winter_wind_1', 'birds_chirp_1', 'horse_hooves_1', 'door_heavy_1', 'ding_glock', 'question', 'pull_pop', 'surprise_sting', 'whistle_down', 'water_drip', 'party_horn']); } catch (e) { /* */ }
    /* 클래식 한 토막(2026-10-31 사용자 지시): sounds/sfx/classical_<곡>.mp3 18초, CREDITS.md. 내레이션 동안 엔진이 자동으로 낮춘다(ambient 덕킹). 장면이 바뀌면 이 동화의 배경 소리 정리가 같이 끈다 */
    const classical = n => { try { bgmDip(18); const o = { vol: T.reading() ? .2 : .27, loop: false, fadeIn: .6, dur: 18 }; if (!AudioFX.ambient('classical_' + n, o)) setTimeout(() => { try { AudioFX.ambient('classical_' + n, o); } catch (e) { /* 무시 */ } }, 900); } catch (e) { /* 무시 */ } };
    try { AudioFX.preloadSfx(['classical_pachelbel_canon']); } catch (e) { /* 무시 */ }
    /* ---------- 배경 음악·새 효과음 (2026-11-21 ElevenLabs, sounds/CREDITS.md 'ElevenLabs') ----------
       배경 음악은 시작 음악(12초) 뒤에 깔려 끝까지 되풀이한다(장면이 바뀌어도 이어짐). 내레이션 동안 엔진이 낮추고(DUCK), 읽어 주기는 더 작게.
       장미 정원·궁전의 은은한 왈츠(하프·첼레스타·바이올린). 클래식 한 토막(캐논)과 변신 음악(magic_awaken) 동안은 dip 으로 비켜 주고, 끝 축하 음악 전에 끈다. 야수 발소리 쿵은 또렷한 북소리(el_big_steps). */
    try { AudioFX.preloadMusic(['el_beauty_beast_bgm']); AudioFX.preloadSfx(['el_big_steps']); } catch (e) { /* 무시 */ }
    const BGM_VOL = () => (T.reading() ? 0.21 : 0.26);
    let bgmTok = 0, bgmName = '';
    const bgm = (n = 'el_beauty_beast_bgm') => { try { bgmName = n; const tok = ++bgmTok; let k = 0; // 아직 못 불러왔으면 1초마다 다시(최대 12번)
      const go = () => { if (tok !== bgmTok) return; try { if (AudioFX.bgm(n, { vol: BGM_VOL(), fadeIn: 2.5, xfade: 2 })) return; } catch (e) { return; } if (++k < 12) setTimeout(go, 1000); }; go(); } catch (e) { /* 무시 */ } };
    const bgmDip = (sec, level = 0) => { try { const h = AudioFX.bgmNow && AudioFX.bgmNow(); if (h) h.dip(sec, level); } catch (e) { /* 무시 */ } };
    const bgmOff = (f = 2) => { bgmTok++; try { AudioFX.stopBgm(f); } catch (e) { /* 무시 */ } };
    const elfx = (n, v, alt) => { try { if (T.reading()) v *= .8; if (AudioFX.sfx(n, v)) return true; } catch (e) { /* 무시 */ } if (alt) try { alt(); } catch (e) { /* 무시 */ } return false; };
    let introDone = false; afterIntro = () => { if (introDone) return; introDone = true; bgm(); };
    const bgmFor = n => { if (!introDone) return; if (n !== bgmName) bgm(n); }; // 시작 음악 전에는 바꾸지 않는다(끝나면 본 곡부터)
    /* 맨 끝 축하 음악(2026-10-31 사용자 지시): 서양 명작 동화 끝 음악 finale_fairy(9.5초, sounds/CREDITS.md). 내레이션 동안은 엔진이 자동으로 낮춘다(ambient 덕킹). 끝 화면 전에 곡 끝까지 기다린다 */
    let finaleEnd = 0;
    const finaleMusic = () => { try { bgmOff(1.5); const o = { vol: T.reading() ? .3 : .5, loop: false, fadeIn: .2, dur: 9.5 }; finaleEnd = Date.now() + 9500; if (!AudioFX.ambient('finale_fairy', o)) setTimeout(() => { try { AudioFX.ambient('finale_fairy', o); } catch (e) { /* */ } }, 900); } catch (e) { /* */ } };
    const finaleWait = () => (finaleEnd ? sleep(Math.max(0, Math.min(6000, finaleEnd - Date.now() - 600))) : Promise.resolve());
    /* ---------- 세로 화면(2026-12-08 사용자 결정 '가로 자리 그대로 + 부드러운 시점 이동') ----------
       인물·소품은 가로와 같은 좌표에 둔다(예전 세로 전용 좌표 X(가로, 세로)·PXT·PCAM 은 없앴다: 1장 아버지가 엉뚱하게 옮겨 가고,
       2장 벨과 말 탄 아버지가 겹치고, 4장 아버지·12장 누운 야수가 화면 끝에 잘리던 원인). 세로에서는 무대 폭 1000 가운데 약 500~780 만 보이므로
       장면 안 사건이 바뀔 때마다 카메라를 그쪽으로 부드럽게 옮긴다(see). 확대 1 이 기본이고, 두 사람이 가까이 마주 보고 말하는 대목만
       둘이 다 들어올 때 1.1~1.15 배로 살짝 당긴다(o.talk, 발끝이 잘리지 않게 바닥에 맞춘다). 전체 축소는 쓰지 않는다.
       세로 전용으로 남긴 것: 4장 덤불 고르기(두 덤불이 한 화면에 들어오게 가까이·조금 작게), 8장 아침·낮·밤 카드 줄.
       도우미는 tales/elves_shoemaker 의 spanOf·union·seeAt·seeCZ·see 를 옮겨 왔다. 가로(meet)에서는 아무것도 하지 않는다 */
    const URLQ = new URLSearchParams(location.search);
    const P = () => T.viewWidth() < 990;
    const VPAD = 8;   // 꼭 보일 인물과 화면 끝 사이 여백(무대 단위)
    let SEEALL = [];   // 반 걸림 검사 대상(배우를 만든 뒤 채운다)
    const shown = a => a && a.pos && a.pos.isConnected && a.pos.style.display !== 'none';
    const spanOf = (it, other = false) => {
      if (Array.isArray(it)) return it;
      if (typeof it === 'number') return [it - 14, it + 14];
      if (it && it.look && shown(it) && (!other || +getComputedStyle(it.pos).opacity > .05)) { const hw = (it.w || 80) * (it.scale || 1) / 2; return [it.x - hw, it.x + hw]; }
      return null;
    };
    /* 옮겨 가는 중인 인물의 도착 자리: at(배우, x[, 자세[, 배율]]) → [왼, 오] */
    const at = (a, x, k, s) => { const hw = (k ? a.wOf(k) : a.w) * (s || a.scale || 1) / 2; return [x - hw, x + hw]; };
    const union = list => list.map(it => spanOf(it)).filter(Boolean).reduce((u, s) => (u ? [Math.min(u[0], s[0]), Math.max(u[1], s[1])] : [s[0], s[1]]), null);
    function seeAt(must, want, o, z) {
      const W = T.viewWidth() / z, hw = W / 2, M = union(must);
      if (!M) return { c: 500, bad: false };
      const lo = Math.max(hw, M[1] - hw + VPAD), hi = Math.min(1000 - hw, M[0] + hw - VPAD);
      if (lo > hi) return { c: Math.min(Math.max((M[0] + M[1]) / 2, hw), 1000 - hw), bad: true, tight: true };
      const U = want ? union([...must, ...want]) : M;
      let c = Math.min(Math.max((U[0] + U[1]) / 2, lo), hi);
      /* 반만 걸린 인물·소품: 다 넣을 수 있으면 넣고, 아니면 다 뺀다(꼭 보일 것은 지킨다) */
      const others = SEEALL.filter(a => !must.includes(a) && !(o.skip || []).includes(a)).map(a => spanOf(a, true)).filter(Boolean);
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
    /* 확대 1 로 옆으로만 밀어서는 반 걸린 인물을 다 넣지도 다 빼지도 못할 때만 1.02~1.08 배로 아주 조금 당겨 본다.
       o.talk(1.1~1.15): 마주 보고 말하는 두 사람이 다 들어오고 반 걸리는 인물이 없을 때만 그만큼 당긴다(인물이 너무 작아 보이지 않게) */
    function seeCZ(must, want, o = {}) {
      if (o.talk) for (const z of [1.2, 1.18, 1.15, 1.12, 1.1]) { if (z > o.talk) continue; const r = seeAt(must, want, o, z); if (!r.bad) return { c: r.c, z }; }
      const r1 = seeAt(must, want, o, 1);
      if (!r1.bad || r1.tight) return { c: r1.c, z: 1 };
      for (const z of [1.02, 1.04, 1.06, 1.08]) { const r = seeAt(must, want, o, z); if (!r.bad) return { c: r.c, z }; }
      return { c: r1.c, z: 1 };
    }
    /* 당길 때는 바닥(발끝)이 잘리지 않게 무대 아래에 맞춘다 */
    const camY = z => (z > 1 ? 560 - 280 / z : 280);
    /* see(꼭, 되도록, 시간, {skip, talk}): '꼭'(인물·[왼, 오]·x 숫자)이 모두 화면에 들어오게 하고 남는 폭은 '되도록' 쪽으로 기울인다.
       기다리지 않고 부른다(대사·누르기를 막지 않는다). 읽어 주기에서 화면이 꺼져 있거나 즉시 모드면 바로 옮긴다 */
    let lastSee = null, camBusy = 0, camC = 500, camZ = 1;
    const see = (must, want = null, dur = 1100, o = {}) => {
      lastSee = [must, want, o];
      if (!P()) return Promise.resolve();
      const { c, z } = seeCZ(must, want, o);
      if (URLQ.get('camlog')) (window.__bbCam = window.__bbCam || []).push({ c: Math.round(c), z, W: Math.round(T.viewWidth()), must: union(must), want: want && union(want), dur });   // 검수용(?camlog=1)
      /* 거의 같은 자리(8 단위 안)이고 '꼭'이 지금 화면에 다 들어와 있으면 움직이지 않는다(조금씩 흔들리지 않게) */
      const M = union(must), hw0 = T.viewWidth() / camZ / 2;
      if (dur && !camBusy && z === camZ && Math.abs(c - camC) < 8 && (!M || (M[0] >= camC - hw0 && M[1] <= camC + hw0))) return Promise.resolve();
      camC = c; camZ = z;
      /* 앞 이동이 아직 도는 중이면 지금 보이는 자리에서 멈추고 거기서 이어 간다(엔진 camTo 는 마지막으로 끝난 자리에서 출발하므로 겹치면 화면이 튄다) */
      if (camBusy) { try { const cam = document.getElementById('cam'), m = new DOMMatrix(getComputedStyle(cam).transform); cam.getAnimations().forEach(a => a.cancel()); if (m.a > 0) camSnap((500 - m.e) / m.a, (280 - m.f) / m.a, m.a); } catch (e) { /* 무시 */ } }
      if (!dur || (T.reading() && (document.hidden || T.readInstant()))) { camSnap(c, camY(z), z); return Promise.resolve(); }
      camBusy++;
      return T.camTo(c, camY(z), z, dur).finally(() => { camBusy--; });
    };
    const camHome = () => { camSnap(500, 280, 1); camC = 500; camZ = 1; };
    /* 지금 화면에 다 들어와 있나(세로) */
    const inView = a => { const s = spanOf(a); if (!s) return true; const hw = T.viewWidth() / camZ / 2; return s[0] >= camC - hw - 2 && s[1] <= camC + hw + 2; };
    /* 화면을 돌리면: 세로가 되면 마지막 시점으로, 가로가 되면 무대 전체로 */
    try { matchMedia('(orientation: portrait)').addEventListener('change', () => setTimeout(() => { try { document.getElementById('cam').getAnimations().forEach(a => a.cancel()); } catch (e) { /* 무시 */ } if (P()) { if (lastSee) { const v = seeCZ(...lastSee); camSnap(v.c, camY(v.z), v.z); camC = v.c; camZ = v.z; } } else camHome(); }, 120)); } catch (e) { /* 무시 */ }
    /* 효과 글자: 세로에서 지금 보는 폭 밖에 뜨면 안 보이므로 보는 폭 안쪽으로 당긴다(가로는 그대로) */
    const popV = (x, y, word) => {
      if (P() && x >= 0 && x <= 1000) { const hw = T.viewWidth() / camZ / 2, m = Math.min(hw * .6, 44 + [...String(word)].length * 19); x = Math.min(Math.max(x, camC - hw + m), camC + hw - m); }
      return T.pop(x, y, word);
    };
    /* 누르는 영역(§2): 세로에서만 화면 짧은 변 88px 이상으로 넓힌다(가로는 그대로) */
    const padP = el => { if (P()) padHit(T, el); };
    /* 무대 1단위가 화면 몇 px 인지(세로 slice 는 폭·높이 중 큰 쪽) */
    const UPX = () => { try { const sv = T.world.ownerSVGElement, r = sv.getBoundingClientRect(); if (!r.width) return 1; return /meet/.test(sv.getAttribute('preserveAspectRatio') || '') ? Math.min(r.width / 1000, r.height / 560) : Math.max(r.width / 1000, r.height / 560); } catch (e) { return 1; } };
    const loads = [...BGS.map(k => T.preload(bgSrc(k)).then(ok => { bgOK[k] = ok; })), ...Object.keys(ASP).map(k => T.preload(artSrc(k)).then(ok => { artOK[k] = ok; }))];
    await Promise.race([Promise.all(loads), new Promise(r => setTimeout(r, 4000))]);

    /* ---- 배우 ---- */
    const belle = mk(T, { stand: 'belle_stand', broom: 'belle_broom', point: 'belle_point', resolve: 'belle_resolve', sit: 'belle_sit',
      worry: 'belle_worry', sleep: 'belle_sleep', run: 'belle_run', kneel: 'belle_kneel', joy: 'belle_joy' });
    const beast = mk(T, { stand: 'beast_stand', sit: 'beast_sit', ring: 'beast_ring', lie: 'beast_lie', eyes: 'beast_lie_eyes' });
    const prince = mk(T, { stand: 'prince_stand' });
    const father = mk(T, { stand: 'father_stand', ride: 'father_ride', eat: 'father_eat', sleep: 'father_sleep', shock: 'father_shock',
      rose: 'father_rose', bed: 'father_bed', well: 'father_well' });
    const sisa = mk(T, { pout: 'sisa_pout', plead: 'sisa_plead', gasp: 'sisa_gasp', joy: 'sisa_joy' });
    const sisb = mk(T, { pout: 'sisb_pout', plead: 'sisb_plead', gasp: 'sisb_gasp', joy: 'sisb_joy' });
    const horse = prop(T, 'horse_stand', 230);
    const bush5 = prop(T, 'prop_bush5', 150), bush2 = prop(T, 'prop_bush2', 150);
    const rose = prop(T, 'prop_rose', 50);
    const vases = Array.from({ length: 3 }, () => prop(T, 'prop_rose_vase', 70));   // 위·아래·옆
    const tableS = prop(T, 'prop_table_small', 110), tableL = prop(T, 'prop_table_long', 170);
    const mirror = prop(T, 'prop_mirror', 200), ring = prop(T, 'prop_ring', 22), dream = prop(T, 'prop_dream', 150);
    const spring = prop(T, 'prop_spring', 90), shine = prop(T, 'prop_glow', 220), hat = prop(T, 'prop_hat', 34);
    [belle, beast, prince, father, sisa, sisb].forEach(a => { a.big = 1; });
    const ALL = [belle, beast, prince, father, sisa, sisb, horse, bush5, bush2, rose, ...vases, tableS, tableL, mirror, ring, dream, spring, shine, hat];
    ALL.forEach(hide);
    /* ---- 층 소품 (VISUAL_PLAN §4): 누름을 받지 않는다. 같은 소품은 어느 장면이든 같은 높이 ---- */
    const D = (f, h) => { const a = prop(T, 'layer_' + f, h); a.pos.style.pointerEvents = 'none'; return a; };
    const L = { fir: [D('snow_fir_front', 420), D('snow_fir_front', 420)], sbush: D('snow_bush', 110), chand: D('chandelier', 160),
      curtain: [D('curtain', 520), D('curtain', 520)], feast: D('feast', 70), topiary: D('topiary_snow', 200), rose: D('rosebush_front', 150) };
    Object.values(L).flat().forEach(hide);
    /* 3장 눈보라 숲은 빛 상자(snow_forest_lb, VISUAL_PLAN 재기획 2 A): 앞 전나무·덤불은 낮 색이라 밤빛 실루엣처럼 낮춘다(이 소품은 3장에만 쓴다) */
    [L.fir[0], L.fir[1], L.sbush].forEach(a => { a.pos.style.filter = 'brightness(.42) saturate(.55)'; });   // put() 이 body 필터를 비우므로 pos 에
    const front = (...as) => as.forEach(a => { if (a.pos.style.display !== 'none') T.world.appendChild(a.pos); });
    /* 연회장(3B·8장): 샹들리에(중간·위) → 배우·식탁 → 잔칫상(식탁 위) → 휘장 둘(앞) */
    const diningBack = () => { put(T, L.chand, 500, 180); };
    // 앉은 두 사람 얼굴 아래로 상차림이 보이도록 탁자와 음식을 같은 기준으로 놓는다.
    const diningFront = x => {
      put(T, tableL, x, FL + 4);
      put(T, L.feast, x, tableL.y - tableL.h * .72);
      put(T, L.curtain[0], 25, 580); put(T, L.curtain[1], 975, 580, { to: 'right' });
      front(L.curtain[0], L.curtain[1]);
    };
    /* 말하는 인물 얼굴(대사 상자). 2026-12-08: 말하는 인물 확대(T.director)는 세로에서 시점 이동(see)과 싸워 인물이 잘리므로 쓰지 않는다
       (가로에서는 director 가 카메라를 움직이지 않았고 돌아보기도 noFace 로 꺼 두었으므로 T.faces 와 같다).
       말하는 인물이 세로 화면 밖에 있으면 그쪽으로 시점을 옮긴다(놀이: 지킴이, 읽어 주기: 아래 rSpeak 가 장면 첫 시점 쪽으로 기울여 따라간다) */
    let rSpeak = null;
    const spk = a => () => {
      try { if (rSpeak) rSpeak(a); else if (P() && shown(a) && !inView(a) && !camBusy) see([a], lastSee ? lastSee[0] : null, 800); } catch (e) { /* 무시 */ }
      return a;
    };
    T.director(null);
    T.faces({ belle: spk(belle), beast: spk(beast), father: spk(father), sisa: spk(sisa), sisb: spk(sisb), prince: spk(prince) });
    SEEALL = [belle, beast, prince, father, sisa, sisb, horse, bush5, bush2, mirror, tableS, spring];   // 반만 걸리지 않게 볼 인물·소품(긴 식탁은 걸려도 괜찮다)
    /* 4장 덤불 고르기(세로 전용 배치): 보이는 폭이 좁은 폰 세로(약 500)만 두 덤불이 한 화면에 다 들어오게 가까이, 조금 작게.
       보이는 폭이 넓은 폰(375x667 약 630)·아이패드 세로는 가로와 같은 자리(두 덤불 폭 534 가 다 들어온다). 가로는 그대로 */
    /* 7장 탁자 옆 화병: 넓힌 누름 자리(짧은 변 88px)까지 화면 안에 들어오게 그 폭으로 잰다 */
    const VASE2 = () => { const h = Math.max(30, 50 / UPX()); return [vases[2].x - h, vases[2].x + h]; };
    const BUSH4 = () => (P() && T.viewWidth() < 560 ? [[360, .85], [640, .85]] : [[330, 1], [690, 1]]);

    // 가족의 만류에 하루씩 더 머물다가, 저녁에 벨만 남아 야수를 떠올린다.
    const bedside = () => {
      put(T, tableS, SIDE_X, FL, { s: SIDE_H / 110 });
      fadeIn(tableS);
    };
    const showDream = () => {
      put(T, dream, DREAM_X, FL - 246, { s: 1.35 }); fadeIn(dream, 600);
      put(T, beast, dream.x, dream.y - 60, { look: 'lie', s: .42 }); fadeIn(beast, 600);
      see([belle, tableS, dream], null, 900);
    };
    // 낮과 같은 선반·창문 위치를 유지한다. 밤 그림이 없으면 원래 방식으로 낮 그림을 어둡게 한다.
    const nightLayer = () => bgOK.cottage_night ? bgImage(T, 'cottage_night') : tint(T, '#1F2A56', .35);
    const daysAtHome = async () => {
      SC = NIGHT_SCALE;
      if (T.reading() && (document.hidden || T.readInstant())) {
        [father, sisa, sisb, belle].forEach(hide);
        nightLayer();
        return;
      }
      const sun = T.el('image', { href: SUN, x: -44, y: -44 * 619 / 632, width: 88, height: 88 * 619 / 632, preserveAspectRatio: 'none' }, T.bg);
      const nt = nightLayer();
      const nightOpacity = Number(nt.getAttribute('opacity') || 1);
      nt.setAttribute('opacity', 0);
      sun.animate([{ translate: '120px 170px' }, { translate: '500px 50px' }, { translate: '880px 170px' }], { duration: 1700, iterations: 3 });
      // 마지막 해가 질 때는 밤을 유지한다. 화면을 끈 채 다음 장으로 넘어가면 뒤늦게 배우를 숨기지 않는다.
      nt.animate([0, 1, 0, 1, 0, 1].map(k => ({ opacity: k * nightOpacity })), 5100);
      await sleep(5100);
      if (!nt.isConnected) return;
      nt.setAttribute('opacity', nightOpacity);
      sun.remove();
      await Promise.all([father, sisa, sisb, belle].map(a => fadeOut(T, a, 400)));
    };

    /* ================= 읽어 주기 (docs/READ_MODE.md): read_script_el.json 의 동사 → 아래 놀이판 연출을 감싼 얇은 함수 =================
       set 은 놀이판 장면의 배경·층 소품(전나무·샹들리에·휘장·토피어리·앞 장미 덤불)을 그대로 깐다. 같은 배경이 여러 번 나오므로
       set 호출 순서로 장면 이름표(tag)를 센다. 대본 y(505)는 바닥선(FL)으로.
       세로 화면(2026-12-08): 대본의 가로 x 를 그대로 쓰고(예전 PXT·PCAM 없앰), 장면 첫 시점(HOME)·말하는 배역·움직이는 인물 쪽으로 시점을 옮긴다(see).
       세로 전용으로 남긴 것은 놀이판과 같은 4장 덤불 자리(BUSH4)뿐이다 */
    const READ_ACTS = (() => {
      const inst = () => T.readInstant();
      const on = a => a.pos.isConnected && a.pos.style.display !== 'none';
      const SEQ = ['R01', 'R02', 'R03', 'R03b', 'R04', 'R05', 'R06', 'R06b', 'R07', 'R08', 'R09', 'R10', 'R11'];
      let rIdx = -1, tag = '', busy = {}, cyc = null, famP = null, vPlaced = false, rPlate = null, rMf = null;
      const LX = {};
      /* 대본 x 그대로. 세로 4장만 덤불이 가까이 놓이므로(BUSH4) 장미를 꺾으러 가는 아버지 자리를 다섯 송이 덤불 옆으로 맞춘다(가로는 대본 그대로 440) */
      const px = (who, lx) => (P() && tag === 'R04' && who === 'father' && +lx === 440 && on(bush5) ? bush5.x + 110 : lx);
      /* ---- 세로 시점(읽어 주기) ----
         HOME(): 장면의 첫 시점 [꼭, 되도록, 선택]. 그 뒤로는 말하는 배역(rSpeak)·뛰거나 흔드는 인물·움직이는 인물을 따라가고, 남는 폭은 HOME 쪽으로 기울인다 */
      const HOME = () => {
        switch (tag) {
          case 'R01': case 'R05': return [[father, belle], [sisa, sisb]];
          case 'R02': return on(horse) ? [[father, horse], [belle]] : [[father], [belle]];
          case 'R03': return father.x < 0 ? [[[0, 200]], null, { skip: [father] }] : [[father]];
          case 'R03b': return [[father], [tableL]];
          case 'R04': return on(beast) ? [[beast, father], [[300, 310]]] : [[bush5, bush2]];
          case 'R06': return belle.__mv || father.__mv || belle.x > 900 ? [[beast, at(belle, 520)], [at(father, 650)], { skip: [father, belle] }] : [[beast, belle], [father]];   // 걸어오는 동안은 도착 자리, 도착한 뒤에는 아버지가 반만 걸리지 않게
          case 'R06b': return [[tableS, vases[2]], [belle]];
          case 'R07': return [[belle, beast], null, { talk: 1.15 }];
          case 'R08': return [[mirror, belle], [beast]];
          case 'R09': return on(father) ? [[father, belle], [sisa]] : [[belle], [tableS, dream]];
          case 'R10': return on(belle) && belle.x > 300 ? [[belle, spring, beast, bush5]] : [[spring, beast, bush5], [at(belle, 430, 'run')], { skip: [belle] }];
          case 'R11': return [[belle, prince], null, { talk: 1.15 }];
          default: return null;
        }
      };
      const home = (dur = 0) => { const h = HOME(); if (h) see(h[0], h[1] || null, dur, h[2] || {}); };
      const foc = (must, dur = 900, o = {}) => { if (!P() || !union(must)) return; const h = HOME(); see(must, h ? h[0] : null, dur, { ...(h && h[2]) || {}, talk: 0, ...o }); };
      /* 말하는 배역: 장면 첫 시점 안에 있으면 그 시점(두 사람 대화는 살짝 당긴 시점), 아니면 그 배역 쪽으로 */
      /* 말하는 배역: 걸어가는 중이면 그대로(도착 자리로 이미 옮기는 중), 언니들은 둘을 함께, 9장(거울) 야수·벨의 대화는 둘을 살짝 당겨서(놀이판과 같게).
         장면 첫 시점 안에 있으면 그 시점(두 사람 대화는 살짝 당긴 시점), 아니면 그 배역 쪽으로 */
      if (T.reading()) rSpeak = a => {
        if (!P() || !shown(a) || a.__mv) return;
        if (a === sisa || a === sisb) { foc([sisa, sisb]); return; }
        if (tag === 'R08' && (a === beast || a === belle) && on(beast)) { see([beast, belle], null, 900, { talk: 1.18 }); return; }
        const h = HOME(); if (h && h[0].includes(a)) home(900); else foc([a]);
      };
      /* 뛰거나 흔드는 인물이 화면 밖이면 그쪽으로 */
      const nudge = (...as) => { if (P() && as.some(a => shown(a) && !inView(a))) foc(as); };
      const yOf = y => FL + (Number(y) - 505);
      const xy = s => String(s).split(',').map(Number);
      const A = { belle, beast, prince, father, sisa, sisb };
      const RF = () => front(L.fir[0], L.fir[1], L.sbush, L.curtain[0], L.curtain[1], L.rose);
      const BGK = { cottage: 'cottage', cottage_front: 'cottage_front', snow_forest: 'snow_forest_lb', dining: 'dining_v2', garden: 'garden_v2', room: 'room_v2' };
      const setLayers = () => {
        Object.values(L).flat().forEach(hide);
        if (tag === 'R03') { put(T, L.fir[0], 60, 575); put(T, L.fir[1], 950, 575, { to: 'right' }); put(T, L.sbush, 985, 585); }
        if (tag === 'R03b' || tag === 'R07') diningBack();
        if (['R04', 'R06', 'R10', 'R11'].includes(tag)) put(T, L.topiary, 70, FL);
        if (tag === 'R04') put(T, L.rose, 30, 585);
        if (tag === 'R10' || tag === 'R11') put(T, L.rose, 985, 585, { to: 'right' });
      };
      const HOP = { belle: [10, 320], beast: [6, 500], prince: [8, 300], father: [8, 300], sisa: [8, 300], sisb: [8, 300] };
      const bloomNow = () => {
        if (!bgOK.garden_bloom_v2) return;
        const img = T.el('image', { href: bgSrc('garden_bloom_v2'), x: BGBOX.x, y: BGBOX.y, width: BGBOX.w, height: BGBOX.h, preserveAspectRatio: 'none', opacity: inst() ? 1 : 0 }, T.bg);
        if (inst()) hide(L.topiary);
        else { img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 2400, fill: 'forwards' }); sfx(T, 'sparkle'); amb('birds_chirp_1', .18, 4); fadeOut(T, L.topiary, 2400); }
      };
      const actor = (name, a) => (op, ...r) => {
        const w = busy[name];
        const go = () => {
          switch (op) {
            case 'at': {
              const [lx, ly] = xy(r[0]), look = r[1] || undefined, dir = r[2] || undefined, sc = r[3] ? Number(r[3]) : 1;
              LX[name] = lx;
              put(T, a, px(name, lx), yOf(ly), { look, to: dir, s: sc }); RF();
              if (lx >= 0 && lx <= 1000) nudge(a);   // 세로: 새 자리가 화면 밖이면 그쪽으로
              if (name === 'father' && look === 'ride' && tag === 'R02') bob(a.pos);
              if (name === 'prince' && !inst()) { fadeIn(a, 500); glow(a, 1400); rosePetals(T, a.x, FL - 100, 10); bloomNow(); }
              if (name === 'prince' && inst()) bloomNow();
              if (name === 'belle' && look === 'sleep' && tag === 'R09' && !on(tableS)) { bedside(); }
              if (name === 'belle' && tag === 'R09') home(900);   // 세로: 잠든 벨과 탁자 / 깨어난 벨
              return null;
            }
            case 'look': a.look(r[0], r[1] || undefined); return null;
            case 'hop': { const h = HOP[name]; nudge(a); a.hop(h[0], h[1]); return null; }
            case 'wiggle': nudge(a); a.wiggle(name === 'belle' ? 3 : 4, 500); return null;
            case 'fade': if (r[0] === 'out') return fadeOut(T, a, 400); fadeIn(a, 450); return null;
            case 'hide': hide(a); return null;
            case 'move': {
              const [lx, ly] = xy(r[0]), ms = Number(r[1] || 1000), tx = px(name, lx);
              LX[name] = lx;
              const ride = a.cur === 'ride';
              if (ride) (async () => { for (let i = 0; i < Math.floor(ms / 600); i++) { a.hop(5, 400); await sleep(600); } })();
              see([at(a, tx)], tag === 'R03' ? null : (HOME() || [])[0], ms, { skip: [a] });   // 세로: 도착 자리 쪽으로(3장 눈보라 숲은 아버지를 따라 궁전이 보이게)
              a.__mv = true; const mv = a.move(tx, yOf(ly), ms, ride ? 'linear' : undefined); mv.finally(() => { a.__mv = false; }); busy[name] = mv; return null;
            }
            case 'appear': {
              a.place(a.x, FL + 40);
              if (on(bush5)) T.world.insertBefore(a.pos, bush5.pos);
              a.pos.style.opacity = 0;
              a.pos.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1400, fill: 'forwards' });
              a.move(a.x, FL, 1400, 'ease-out');
              setTimeout(() => { cue('surprise_sting', .5); bgmDip(1.8, .3); elfx('el_big_steps', .9, () => sfx(T, 'thud', .45)); }, 700); setTimeout(() => elfx('el_big_steps', .8), 1400); // 쿵, 쿵 (또렷한 북소리, 배경 음악 잠깐 낮춤)
              return null;
            }
            case 'transform': return T.anim(a.pos, [{ opacity: 1 }, { opacity: 0 }], 500).then(() => hide(a));
            case 'ride_off': {
              const hh = cue('horse_hooves_1', .6);   // 놀이판과 같게: 말발굽
              (async () => { for (let i = 0; i < 6; i++) { if (!hh) AudioFX.sfx('step_grass'); a.hop(6, 420); await sleep(450); } })();
              see([belle], [[900, 1000]], 2600, { skip: [a] });   // 세로: 손 흔드는 벨을 두고 오른쪽으로 떠나는 말 쪽으로
              setTimeout(() => popV(a.x + 300, FL - 340, tr('따각따각')), 1300);
              a.move(1150, FL, 2800, 'linear').then(() => hide(a)); return null;
            }
            default: console.warn('[read] 모르는 동작', name, op); return null;
          }
        };
        return (w && (op === 'at' || op === 'look')) ? w.then(go) : go();
      };
      const sparkleBeast = () => {
        const bx = (on(beast) ? beast.x : px('prince', 680)) - 40;
        if (!curseMusic()) sparkleSfx(T);
        sparkle(T, bx, FL - 120, 160, 18); setTimeout(() => sparkle(T, bx, FL - 120, 220, 18, true), 300);
      };
      const R = {
        set: key => {
          tag = SEQ[++rIdx] || tag; busy = {}; cyc = null; famP = null; vPlaced = false; rMf = null;
          scene(BGK[key] || key);
          setLayers();
        },
        belle: actor('belle', belle), beast: actor('beast', beast), father: actor('father', father), prince: actor('prince', prince),
        sisa: actor('sisa', sisa), sisb: actor('sisb', sisb),
        sisters: (op, s) => {
          if (op === 'at') { const [x1, x2] = xy(s); LX.sisa = x1; LX.sisb = x2; put(T, sisa, x1, FL + 4); put(T, sisb, x2, FL + 6); RF(); }
          else if (op === 'hop') { nudge(sisa, sisb); sisa.hop(8, 300); sisb.hop(8, 300); }
          else if (op === 'wiggle') { nudge(sisa, sisb); sisa.wiggle(5, 500); sisb.wiggle(5, 500); }
          return null;
        },
        horse: (op, s) => { if (op === 'hide') hide(horse); else { const [lx, ly] = xy(s); put(T, horse, lx, yOf(ly), { to: 'right' }); RF(); } },
        cam: a => { if (P()) { home(0); return null; } const [x, y, z] = String(a).split(',').map(Number); return inst() ? camSnap(x, y, z || 1) : T.camTo(x, y, z || 1, 800); },   // 세로: 장면 첫 시점(HOME)으로
        follow: a => { if (!P()) return null; if (tag === 'R04') see([bush5, at(father, px('father', 440))], null, 1200, { skip: [father] }); else home(1800); return null; },
        tint: a => { const [c, o] = String(a).split(','), op = Number(o); if (inst()) { tint(T, c, op); return null; } const n = tint(T, c, 0); return T.anim(n, [{ opacity: 0 }, { opacity: op }], 1000).then(() => n.setAttribute('opacity', op)); },
        snowfall: () => snowfall(T, 22),
        shake: () => T.shake(),
        confetti: () => { const go = () => { T.confetti(); [belle, prince, father, sisa, sisb].forEach((a, i) => setTimeout(() => a.hop(16 + (i % 3) * 2, 460), i * 120)); return null; }; return famP ? famP.then(go) : go(); },
        sparkle: () => { if (tag === 'R08') sparkle(T, ring.x, ring.y, 60, 8, true); else sparkleBeast(); },
        glow: n => { const g = { belle, beast, prince, bush5, ring }[n]; if (g) glow(g, n === 'prince' ? 1400 : 1200); },
        fx: n => {
          const V = { thud: .45, blow_long: .4, womp: .4, xylo_down: .5, splash: .5 };
          if (n === 'sparkle') return sparkleSfx(T); if (n === 'pop') return cue('pull_pop', .8) || popSfx(T);
          if (n === 'splash' && cue('water_drip', .6)) return null;
          if (n === 'tada') return sfx(T, 'tada', () => sparkleSfx(T));
          return sfx(T, n, V[n]);
        },
        pop: s => { const p = String(s).split(','); const x = Number(p[0]); popV(tag === 'R04' && x === 440 ? father.x : x, Number(p[1]), tr(p.slice(2).join(','))); },
        bushes: () => { const [[b5x, b5s], [b2x, b2s]] = BUSH4(); put(T, bush5, b5x, FL - 10, { s: b5s }); put(T, bush2, b2x, FL - 10, { s: b2s }); RF(); home(0); },
        bush5: () => { if (!on(bush5)) { put(T, bush5, 780, FL - 10); RF(); } else bush5.hop(8, 360); },
        bush2: () => { bush2.hop(8, 360); },
        rose: () => {
          const go = async () => { put(T, rose, bush5.x + 30, FL - 120); await rose.move(father.x - 28, FL - 108, 700); hide(rose); };
          return busy.father ? busy.father.then(go) : go();
        },
        hat: () => {
          put(T, hat, father.x, FL - 212 + 12); RF();
          hat.pos.animate([{ translate: '0 0', rotate: '0deg' }, { translate: '40px 200px', rotate: '70deg' }], { duration: 600, easing: 'ease-in', fill: 'forwards' });
          cue('whistle_down', .6) || sfx(T, 'paper_down'); return null;
        },
        table: op => {
          if (op === 'long') { diningFront(tag === 'R07' ? 570 : 688); home(0); }
          else put(T, tableS, tag === 'R08' ? 880 : 500, FL);
          return null;
        },
        vases: () => {
          if (!vPlaced) {
            vPlaced = true; const tx = 500;
            put(T, vases[1], tx, FL - 4, { s: .85 }); T.world.insertBefore(vases[1].pos, tableS.pos);
            put(T, vases[0], tx, FL - 110 + 2); put(T, vases[2], tx + 140, FL);
          } else (async () => { for (const v of vases) await v.hop(8, 300); })();
          return null;
        },
        plate: () => {
          rPlate = P() ? namePlate(T, 560, 276, false) : namePlate(T, 932, 141, true); rPlate.glow(1500);   // 놀이판과 같게: 세로는 화병 위 벽에 종이 문패
          home(0); return null;
        },
        mirror: (op, a) => {
          if (op === 'set') { put(T, mirror, 300, FL); rMf = mirrorFace(T, mirror.x, FL - 200 * .6, 58); }
          else if (rMf) { if (a === 'show') rMf.show(); else rMf.hide(); }
          return null;
        },
        ring: op => {
          if (op === 'show') { put(T, ring, beast.x - beast.w * .28, FL - beast.h * .48); fadeIn(ring); return null; }
          if (op === 'give') return ring.move(belle.x + 36, FL - 138, 900);
          return (async () => { put(T, ring, belle.x + 35, FL - 160); fadeIn(ring); await ring.move(tableS.x, FL - SIDE_H + 4, 900); sparkle(T, tableS.x, FL - SIDE_H - 10, 60, 8); })();
        },
        sun: () => { cyc = daysAtHome(); return null; },
        dream: op => {
          if (op === 'hide') { hide(dream); hide(beast); return null; }
          showDream(); return null;
        },
        spring: () => { put(T, spring, 520, FL + 10); return null; },
        drops: () => { drops(T, belle.x + 40, FL - 85, beast.x - beast.w * .3, FL - 60); return null; },
        shine: () => {
          const bx = on(beast) ? beast.x - 40 : px('prince', 680);
          put(T, shine, bx, FL - 10); if (on(beast)) T.world.insertBefore(shine.pos, beast.pos); fadeIn(shine, 500);
          shine.body.animate([{ transform: 'scale(.9)' }, { transform: 'scale(1.08)' }, { transform: 'scale(.9)' }], { duration: 1400, iterations: Infinity });
          if (inst()) setTimeout(() => fadeOut(T, shine, 600), 6500);
          return null;
        },
        family: () => {
          put(T, father, -100, FL, { look: 'well' }); put(T, sisa, -100, FL + 4, { look: 'joy' }); put(T, sisb, -100, FL + 8, { look: 'joy' }); RF();
          see([at(father, 160), at(sisb, 340)], [belle], 1400, { skip: [father, sisa, sisb, spring] });   // 세로: 왼쪽에서 달려오는 가족과 벨
          famP = Promise.all([father.move(160, FL, 1600), sisa.move(260, FL + 4, 1800), sisb.move(340, FL + 8, 2000)])
            .then(() => { see([sisb, belle, prince], [sisa], 3000, { skip: [sisa, bush5] }); });
          return null;
        },
      };
      /* 아침 장면 전환: 대본의 '꿈' 장면에서 벨이 잠들기 전 해 뜨고 지기를 기다린다 */
      const at0 = R.belle;
      R.belle = (op, ...r) => { if (cyc && op === 'at') { const c = cyc; cyc = null; return c.then(() => at0(op, ...r)); } return at0(op, ...r); };
      R.snd = (n, v = .7, d = 0) => { try { +d > 0 ? setTimeout(() => cue(n, +v), +d) : cue(n, +v); } catch (e) { /* */ } return null; };
      R.amb = (n, v = .2, d = 4) => { try { AudioFX.ambient(n, { vol: +v, dur: Math.min(+d, 5) }); } catch (e) { /* */ } return null; };
      return R;
    })();
    if (T.reading()) intro.go(300); // 시작 음악 (읽어 주기)
    if (READ_ACTS && typeof READ_ACTS === 'object') READ_ACTS.classical = n => { try { if (!T.readInstant()) classical(n); } catch (e) { /* 무시 */ } return null; }; // 클래식 읽기 동사 classical:<곡>
    if (T.reading()) { READ_ACTS.finale = () => { finaleMusic(); return null; }; return T.readPlay(READ_ACTS).then(async r => { await finaleWait(); return r; }).finally(() => { bgmOff(2); try { AudioFX.stopAmbient(); } catch (e) { /* */ } }); }   // 중괄호: 놀이 모드가 읽어 주기로 새던 것 고침(2026-10-31)

    /* ===== 1. 가난해진 가족 ===== */
    scene('cottage');
    put(T, father, 260, FL, { look: 'stand' });
    put(T, belle, 485, FL, { look: 'broom' });
    put(T, sisa, 700, FL + 4, { look: 'pout' });
    put(T, sisb, 866, FL + 4, { look: 'pout' });
    see([father, belle], null, 0);   // 세로: 상인(아버지)과 막내 벨부터
    await T.curtain(true);
    intro.go(); // 시작 음악 (놀이)
    see([belle, sisa, sisb], null, 2600);   // 세로: "딸이 셋" 동안 세 딸 쪽으로 천천히
    await say('옛날에 상인에게 딸이 셋 있었어요.');
    await say('막내 벨은 마음이 고와서 모두 \'미녀\'라고 불렀어요.');
    await say('언니들은 예쁜 옷과 반짝반짝 보석을 좋아했어요.');
    see([father, belle], null, 1300);   // 세로: 아버지 쪽으로
    const w1 = father.wiggle(4, 600);
    await say('어느 날, 아버지의 배들이 바다에서 돌아오지 않았어요.');
    await say('가족은 집을 팔고 작은 시골집으로 이사했어요.');
    await w1;
    see([belle, father], null, 800, { talk: 1.15 });   // 세로: 벨이 아버지에게(둘을 살짝 당겨서)
    belle.hop(10, 320);
    await say('괜찮아요, 제가 집안일을 할게요.');
    await say('벨은 싹싹 빗자루질을 하며 콧노래를 흥얼거렸어요.');
    see([sisa, sisb], [belle], 900);   // 세로: 뾰로통한 언니들
    Promise.all([sisa.hop(8, 300), sisb.hop(8, 300)]);
    popV((sisa.x + sisb.x) / 2, FL - 230, tr('힝…')); sfx(T, 'womp', .4);

    /* ===== 2. 장미 한 송이만 (톡 1) ===== */
    await T.sceneCard(tr('장미 한 송이'), () => {
      scene('cottage_front');
      put(T, sisb, 200, FL + 6, { look: 'plead' });
      put(T, sisa, 300, FL + 4, { look: 'plead' });
      put(T, belle, 430, FL, { look: 'point', to: 'right' });
      put(T, horse, 640, FL, { to: 'right' });
      put(T, father, 560, FL, { look: 'stand' });
      see([father, horse], [belle], 0);   // 세로: 떠날 채비를 하는 아버지와 말
    }, horse.pos);
    await say('그러던 어느 날, 배 한 척이 돌아왔다는 소식이 왔어요!');
    await say('아버지는 배에 실린 물건을 팔러 도시로 갈 채비를 했어요.');
    await say('얘들아, 돌아올 때 무슨 선물을 사다 줄까?');
    see([sisb, sisa], [belle], 1000);   // 세로: 조르는 언니들
    await sisa.hop(12, 360); sisb.hop(12, 360);
    await say('비단옷이요! 반지랑 리본도요!');
    see([belle, father, horse], null, 1000, { talk: 1.15 });   // 세로: 벨과 아버지, 곧 누를 말까지(살짝 당겨서)
    await say('벨, 너는 뭘 갖고 싶니?');
    belle.hop(8, 300);
    await say('저는 장미 한 송이면 돼요.');
    father.hop(8, 300);
    await say('그래, 다녀오마.');
    hide(father); hide(horse);
    put(T, father, 640, FL, { look: 'ride', to: 'right' }); sfx(T, 'paper_up');
    see([father], [belle], 800);   // 세로: 누를 말(말 탄 아버지)이 다 보이게
    await say('아버지는 말 등에 훌쩍 올라탔어요.');
    padP(father.pos);
    bob(father.pos);
    await T.ask('말을 톡 눌러 봐요.', () => T.tap(father.pos, { prompt: '말을 톡 눌러 봐요.' }));
    gap = 500;
    if (!cue('horse_hooves_1', .6)) (async () => { for (let i = 0; i < 6; i++) { AudioFX.sfx('step_grass'); father.hop(6, 420); await sleep(450); } })(); else (async () => { for (let i = 0; i < 6; i++) { father.hop(6, 420); await sleep(450); } })();
    popV(father.x, FL - 350, tr('따각따각'));
    see([belle], [[900, 1000]], 2600, { skip: [father] });   // 세로: 손 흔드는 벨을 두고 오른쪽으로 떠나는 말 쪽으로
    setTimeout(() => popV(father.x + 300, FL - 340, tr('따각따각')), 1300);
    belle.hop(10); sisa.wiggle(5, 500); sisb.wiggle(5, 500);
    await Promise.all([father.move(1150, FL, 2800, 'linear'), say('따각따각, 아버지가 도시로 떠났어요.')]);
    hide(father);
    await say('벨은 아버지가 보이지 않을 때까지 손을 흔들흔들 했어요.');

    /* ===== 3. 눈보라 속 궁전 ===== */
    await T.sceneCard(tr('눈보라 속 궁전'), () => {
      scene('snow_forest_lb'); snowfall(T, 22);
      put(T, father, -150, FL, { look: 'ride', to: 'right' });   /* 가로·세로 모두 왼쪽 밖에서 들어온다 */
      put(T, L.fir[0], 60, 575); put(T, L.fir[1], 950, 575, { to: 'right' }); put(T, L.sbush, 985, 585);   /* 앞 가림: 아버지는 왼쪽 전나무 뒤로 지나간다 */
      see([[0, 200]], null, 0, { skip: [father] });   // 세로: 아버지가 들어올 왼쪽 숲
    }, father.pos);
    (async () => { for (let i = 0; i < 6; i++) { father.hop(5, 400); await sleep(600); } })();
    see([at(father, 480, 'ride')], null, 3200, { skip: [father] });
    await Promise.all([father.move(480, FL, 3200, 'linear'), say('하지만 배에 실린 물건은 이미 다른 사람의 것이었어요.')]);
    await say('아버지에겐 선물을 살 돈이 한 푼도 없었어요.');
    await say('아버지는 빈손으로 돌아오다 눈보라에 길을 잃었어요.');
    await say('눈이 펑펑 쏟아지고, 바람이 쌩쌩 불었어요.');
    father.hop(8, 400);
    await say('멀리 불빛!');
    await say('불빛을 따라가 보니 커다란 궁전이 있었어요.');
    cue('door_heavy_1', .5);
    await say('커다란 문이 저절로 스르르 열렸어요.');
    SC = SCN.dining_v2; T.clear(); bgImage(T, 'dining_v2'); camHome();
    diningBack();
    // 아버지는 식탁 왼쪽 끝에 앉는다: 식탁 한가운데 뒤에 앉으면 과일 그릇·케이크가 얼굴을 가린다 (2026-11-02)
    put(T, father, 540, FL, { look: 'eat' });
    diningFront(688);
    see([father, tableL], null, 0);   // 세로: 저녁상 앞의 아버지
    await say('안에는 아무도 보이지 않았어요. 따뜻한 저녁상만 차려져 있었지요.');
    await say('누구 계세요? …고맙게 먹겠습니다.');
    sfx(T, 'chomp'); father.hop(8, 300); popV(father.x, FL - 330, tr('냠냠!'));
    await sleep(700);
    sfx(T, 'chomp'); father.hop(8, 300); popV(father.x, FL - 330, tr('냠냠!'));
    await say('냠냠, 쩝쩝! 따뜻한 수프와 빵이 정말 맛있었어요.');
    see([at(father, 300, 'sleep')], [[60, 100]], 1100, { skip: [father] });   // 세로: 아버지가 잠드는 푹신한 의자 쪽으로(긴 식탁이 반만 걸리지 않게 왼쪽으로)
    await fadeOut(T, father, 400);
    put(T, father, 300, FL, { look: 'sleep' }); fadeIn(father); front(L.curtain[0], L.curtain[1]);
    const night3 = tint(T, '#1F2A56', 0);
    T.anim(night3, [{ opacity: 0 }, { opacity: .25 }], 1000);
    popV(father.x, FL - 230, tr('쿨쿨'));
    await say('아버지는 배불리 먹고, 푹신한 의자에서 잠이 들었어요.');
    await sleep(400);

    /* ===== 4. 장미 정원 (배움 놀이 1: 많고 적음) ===== */
    await T.sceneCard(tr('장미 정원'), () => {
      scene('garden_v2');                                  /* 4장은 세기 놀이라 층 소품을 두지 않는다 */
      const [[b5x, b5s], [b2x, b2s]] = BUSH4();
      put(T, bush5, b5x, FL - 10, { s: b5s });
      put(T, bush2, b2x, FL - 10, { s: b2s });
      put(T, father, 880, FL, { look: 'stand', to: 'left' });
      see([bush5, bush2], null, 0);   // 세로: 고를 두 덤불(아버지는 화면 밖 오른쪽에서 기다린다)
    }, bush5.pos);
    await say('잠에서 깬 아버지는 궁전 정원으로 나왔어요.');
    await say('아침이 되자 눈 속에 장미가 활짝 피어 있었어요!');
    bush5.hop(8, 360); await sleep(150); bush2.hop(8, 360);
    cue('question', .6);
    await T.ask('장미가 많은 덤불은 어느 쪽일까요?', () => T.choose([{ el: bush5.pos, ok: true }, { el: bush2.pos, ok: false, onWrong: async () => { await bush2.wiggle(8, 360); await say('그 덤불은 장미가 두 송이예요. 적어요.'); } }],
      { prompt: '장미가 많은 덤불은 어느 쪽일까요?' }));
    glow(bush5, 1200); bush5.hop(14, 400); cue('ding_glock', .8) || sparkleSfx(T); popV(bush5.x, FL - 260, tr('반짝!'));
    await say('맞아요, 다섯 송이! 장미가 많아요.');
    {
      const a5 = bush5.x, a2 = bush2.x; sfx(T, 'swish');
      await Promise.all([bush5.move(a2, FL - 10, 900), bush2.move(a5, FL - 10, 900)]);
    }
    await T.ask('자리를 바꿨어요. 장미가 적은 덤불은 어느 쪽일까요?', () => T.choose([{ el: bush2.pos, ok: true }, { el: bush5.pos, ok: false, onWrong: async () => { await bush5.wiggle(8, 360); await say('그 덤불은 장미가 다섯 송이예요. 많아요.'); } }],
      { prompt: '장미가 적은 덤불은 어느 쪽일까요?' }));
    glow(bush2, 1200); bush2.hop(14, 400); cue('ding_glock', .8) || sparkleSfx(T); popV(bush2.x, FL - 260, tr('반짝!'));
    await say('맞아요, 두 송이! 장미가 적어요.');
    see([bush5, at(father, bush5.x + 110)], null, 1200, { skip: [father] });   // 세로: 다섯 송이 덤불로 걸어오는 아버지
    await Promise.all([father.move(bush5.x + 110, FL, 1200), say('그때 벨이 부탁한 선물이 생각났어요.')]);
    await say('벨에게 줄 장미 한 송이만.');
    put(T, rose, bush5.x + 30, FL - 120);
    await rose.move(father.x - 28, FL - 108, 700);
    hide(rose); father.look('rose'); cue('pull_pop', .8) || sfx(T, 'pop'); popV(father.x, FL - 240, tr('톡!'));
    await say('아버지는 장미 한 송이를 똑 꺾었어요.');

    /* ===== 5. 야수 ===== */
    await T.sceneCard(tr('야수'), () => {
      scene('garden_v2');
      put(T, L.topiary, 70, FL);
      put(T, bush5, 330, FL - 10);
      put(T, father, 700, FL, { look: 'rose', to: 'left' });
      put(T, beast, 430, FL + 40, { look: 'stand' });
      T.world.insertBefore(beast.pos, bush5.pos); beast.pos.style.opacity = 0;
      put(T, L.rose, 30, 585);
      see([beast, father], [[300, 310]], 0);   // 세로: 덤불 뒤에서 나올 야수와 장미를 든 아버지(아버지가 화면 끝에 붙지 않게, 덤불은 왼쪽이 조금 걸린다)
    }, bush5.pos);
    const appear = beast.pos.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1400, fill: 'forwards' });
    beast.move(beast.x, FL, 1400, 'ease-out');
    cue('surprise_sting', .5); bgmDip(1.8, .3); elfx('el_big_steps', .95, () => sfx(T, 'thud', .45)); popV(beast.x, FL - 330, tr('쿵')); // 야수 발소리: 또렷한 북소리(배경 음악 잠깐 낮춤)
    setTimeout(() => { elfx('el_big_steps', .85, () => sfx(T, 'thud', .45)); popV(beast.x + 40, FL - 330, tr('쿵')); }, 700);
    await say('그때 덤불 뒤에서 커다란 야수가 천천히 나왔어요.');
    await appear.finished.catch(() => {});
    await say('쿵, 쿵! 발소리에 땅이 흔들흔들했어요.');
    see([beast, father], [[300, 310]], 900, { talk: 1.15 });   // 세로: 마주 선 야수와 아버지(덤불이 반만 걸리지 않으면 살짝 당겨서)
    await say('내 장미를 꺾었구나. 재워 주고 먹여 줬는데.');
    put(T, hat, father.x, FL - 212 + 12); father.look('shock'); front(L.rose);
    hat.pos.animate([{ translate: '0 0', rotate: '0deg' }, { translate: '40px 200px', rotate: '70deg' }], { duration: 600, easing: 'ease-in', fill: 'forwards' });
    cue('whistle_down', .6) || sfx(T, 'paper_down'); popV(father.x + 40, FL - 40, tr('툭!'));
    const w5 = father.wiggle(4, 500);
    await say('놀란 아버지의 모자가 바닥에 툭 떨어졌어요.');
    await say('죄송해요, 나리. 막내딸이 부탁한 거예요.');
    await w5;
    beast.hop(6, 500);
    await say('나리가 아니라 야수라고 불러라. 장미를 꺾었으니 벌을 받아야 해.');
    await say('네가 돌아오든지, 딸 하나가 스스로 오든지.');
    await say('제가 꼭 돌아오겠습니다.');
    await sleep(500);

    /* ===== 6. 벨의 결심 ===== */
    await T.sceneCard(tr('벨의 결심'), () => {
      scene('cottage');
      put(T, father, 270, FL, { look: 'rose' });
      put(T, belle, 478, FL, { look: 'resolve' });
      put(T, sisa, 696, FL + 4, { look: 'gasp' });
      put(T, sisb, 862, FL + 8, { look: 'gasp' });
      see([father, belle], [sisa, sisb], 0);   // 세로: 장미를 든 아버지와 벨(남는 폭은 놀란 언니들 쪽)
    }, belle.pos);
    await say('아버지는 장미를 들고 집으로 돌아왔어요.');
    await say('작은 집에서 세 딸이 아버지의 이야기를 들었어요.');
    see([father, belle], null, 1000, { talk: 1.15 });   // 세로: 아버지와 벨의 이야기(살짝 당겨서)
    father.wiggle(3, 600);
    /* 2026-11-24 흐름 수정: 야수는 '네가 돌아오든지, 딸 하나가 스스로 오든지'라고 했다. 아버지가 스스로 돌아갈 채비를 하고, 그 모습을 본 벨이 나선다 */
    await say('아버지는 짐을 챙기며 말했어요. "내가 궁전으로 돌아가야 한단다."');
    await say('언니들은 깜짝 놀라 입을 떡 벌렸어요.');
    belle.hop(10, 320);
    await say('제 장미 때문이에요. 제가 갈게요.');
    father.hop(8, 300);
    await say('안 된다, 벨.');
    belle.hop(12, 340);
    await say('아버지, 이번엔 제가 아버지를 지켜 드릴래요.');
    await sleep(400);

    /* ===== 7. 궁전의 손님 (배움 놀이 2: 위·아래·옆) ===== */
    await T.sceneCard(tr('궁전의 손님'), () => {
      scene('garden_v2');
      put(T, L.topiary, 70, FL);
      put(T, beast, 300, FL, { look: 'stand' });
      put(T, father, 1100, FL, { look: 'stand' });
      put(T, belle, 1100, FL, { look: 'stand' });
      see([beast, at(belle, 520)], [at(father, 650)], 0, { skip: [father, belle] });   // 세로: 기다리는 야수와 벨·아버지가 걸어올 자리
    }, beast.pos);
    (async () => { await Promise.all([father.move(650, FL, 1800), belle.move(520, FL, 1800)]); })();
    await say('아버지는 벨을 궁전까지 데려다주었어요.');
    await say('벨의 가슴이 두근두근 뛰었어요.');
    see([beast, belle], [father], 900);   // 세로: 야수와 벨(아버지도 되도록)
    beast.hop(6, 500);
    await say('스스로 온 거니?');
    belle.hop(8, 300);
    await say('네. 제가 아버지 대신 여기 남을게요.');
    await say('네가 스스로 와 줬으니 약속은 지킨 거야.');
    await say('아버지는 내일 아침 집으로 돌아가셔도 돼.');
    await say('벨, 넌 내 손님이야. 네 방을 준비해 뒀어.');
    await sleep(400);
    let plate;
    await T.sceneCard(tr('벨의 방'), () => {
      scene('room_v2');
      put(T, belle, 230, FL, { look: 'stand' });
      const tx = 500;
      put(T, vases[1], tx, FL - 4, { s: .85 });
      put(T, tableS, tx, FL); tableS.pos.style.pointerEvents = 'none';
      put(T, vases[0], tx, FL - 110 + 2);
      put(T, vases[2], tx + 140, FL);
      /* 문패: 가로는 배경 문의 놋쇠 문패 위에 글자만, 세로는 종이 문패를 화병 위 벽에(세로 전용 배치 그대로 둠: 문 x 932 를 보이려면 탁자·화병이 화면 끝에 반만 걸린다) */
      plate = P() ? namePlate(T, 560, 276, false) : namePlate(T, 932, 141, true);
      see([tableS, vases[2]], [belle], 0);   // 세로: 벨과 화병 셋, 그 위의 문패
    }, belle.pos);
    plate.glow(1500);
    const vh = (async () => { for (const v of vases) { await v.hop(8, 300); } })();
    await say('방 문에 \'벨의 방\'이라고 쓰여 있어요. 책도 많고, 장미도 있어요.');
    await vh;
    see([tableS, VASE2()], [belle], 800);   // 세로: 고르기 전에 옆 화병의 넓힌 누름 자리까지 화면 안으로(좁은 폰은 벨이 왼쪽 밖으로 빠진다)
    const hits = vases.map((v, i) => { const hh = v.h * v.scale; return T.el('circle', { cx: 0, cy: -hh / 2, r: 48 / v.scale * (i === 1 ? .85 : 1), fill: 'transparent' }, v.pos); });
    const QS = {
      on:     { ask: '탁자 위에 있는 장미를 찾아봐요.', right: '맞아요, 탁자 위!', vi: 0 },
      under:  { ask: '탁자 아래에 있는 장미를 찾아봐요.', right: '맞아요, 탁자 아래!', vi: 1 },
      beside: { ask: '탁자 옆에 있는 장미를 찾아봐요.', right: '맞아요, 탁자 옆!', vi: 2 },
    };
    const WR = ['그건 탁자 위예요.', '그건 탁자 아래예요.', '그건 탁자 옆이에요.'];
    for (const k of ['on', 'under', 'beside'].sort(() => Math.random() - .5)) {
      const q = QS[k];
      vases.forEach(v => padHit(T, v.pos));
      cue('question', .6);
      await T.ask(q.ask, () => T.choose(vases.map((v, i) => ({ el: v.pos, ok: i === q.vi, onWrong: async () => { await v.wiggle(8, 360); await say(WR[i]); } })), { prompt: q.ask }));
      const v = vases[q.vi]; glow(v, 1200); v.hop(14, 400); cue('ding_glock', .8) || sparkleSfx(T); popV(v.x, FL - 160, tr('반짝!'));
      await say(q.right);
      await sleep(300);
    }
    hits.forEach(c => c.remove()); tableS.pos.style.pointerEvents = '';
    see([belle], [tableS, vases[2]], 800);
    await say('어머, 내가 좋아하는 장미로 방을 꾸며 주셨네!');
    await say('다음 날 아침, 아버지는 집으로 돌아갔어요.');

    /* ===== 8. 저녁마다 (배움 놀이 3: 아침·낮·밤) ===== */
    await T.sceneCard(tr('저녁마다'), () => {
      scene('dining_v2');
      diningBack();
      put(T, belle, 440, FL, { look: 'sit' });
      put(T, beast, 700, FL, { look: 'sit' });
      diningFront(570);
      see([belle, beast], null, 0);   // 세로: 식탁에 마주 앉은 벨과 야수
    }, belle.pos);
    classical('pachelbel_canon'); // 저녁마다 다정한 식탁: 파헬벨 〈캐논〉(제목에 피아노와 현악이라고 적힌 녹음) 18초
    await say('저녁마다 야수가 찾아왔어요.');
    see([beast, belle], null, 1000, { talk: 1.15 });   // 세로: 둘의 이야기(살짝 당겨서)
    beast.hop(6, 500);
    await say('야수는 조심조심, 벨의 맞은편에 살며시 앉았어요.');
    await say('벨, 오늘은 무슨 책을 읽었니?');
    belle.hop(8, 300);
    await say('토끼랑 거북이가 달리기 시합을 하는 이야기예요.');
    beast.hop(6, 500);
    await say('내가 맞혀 볼까? 토끼가 이겼지?');
    belle.hop(8, 300);
    await say('아니요! 느릿느릿 거북이가 이겼어요!');
    belle.hop(8, 300); beast.hop(6, 500);
    await say('두 사람은 마주 보고 한바탕 웃었어요.');
    await say('벨이 이야기를 들려줄 때마다 야수는 귀를 쫑긋 세웠어요.');
    /* 아침·낮·밤 카드: 세로는 세 장이 한 화면에 들어오게 가까이(세로 전용 배치, 그대로 둠) */
    const cardS = P() ? Math.max(118, Math.ceil(90 / UPX())) : 170, cardY = P() ? 360 : 380, cardX = P() ? [500 - cardS - 10, 500, 500 + cardS + 10] : [250, 500, 750];   // 세로: 카드 짧은 변 90px 이상(375x667 은 1단위 0.6px)
    const kinds = ['morning', 'noon', 'night'].sort(() => Math.random() - .5);
    const cards = kinds.map((k, i) => {
      const g = T.el('g', { filter: 'url(#pp)' }, T.world), f = 'card_' + k;
      sprite(T, g, f, cardX[i] - cardS / 2, cardY - cardS / 2, cardS, cardS / (ASP[f] || 1));
      g.animate([{ opacity: 0, translate: '0 20px' }, { opacity: 1, translate: '0 0' }], { duration: 450, delay: i * 150, fill: 'backwards' });
      return { k, g };
    });
    const cardOf = k => cards.find(c => c.k === k);
    belle.pos.style.opacity = '.35'; beast.pos.style.opacity = '.35';
    see([[cardX[0] - cardS / 2, cardX[2] + cardS / 2]], null, 700);   // 세로: 카드 세 장 쪽으로(확대 풂)
    cards.forEach(c => padP(c.g));
    const SKY = tint(T, '#F2B366', 0);
    const flash = async (col, peak, end) => {
      SKY.setAttribute('fill', col);
      await T.anim(SKY, [{ opacity: +SKY.style.opacity || 0 }, { opacity: peak }], 600);
      if (end !== undefined) await T.anim(SKY, [{ opacity: peak }, { opacity: end }], 600);
    };
    const ASK = '창밖은 아침, 낮, 밤으로 바뀌어요. 아침부터 차례로 눌러 봐요.'.replace('창밖은', '창밖은');
    const wrongC = (k, line) => ({ el: cardOf(k).g, ok: false, onWrong: async () => { await wiggleEl(T, cardOf(k).g); await say(line); } });
    cue('question', .6);
    await T.ask('창밖은 아침, 낮, 밤으로 바뀌어요. 아침부터 차례로 눌러 봐요.', () => T.choose([{ el: cardOf('morning').g, ok: true }, wrongC('noon', '그건 낮이에요. 아침은 어디일까요?'), wrongC('night', '그건 밤이에요. 아침은 어디일까요?')], { prompt: ASK }));
    cardOf('morning').g.style.filter = 'url(#hintGlow)';
    flash('#F2B366', .22, 0);
    setTimeout(() => { cardOf('morning').g.style.filter = ''; }, 1200); cardOf('morning').g.style.opacity = '.35'; cardOf('morning').g.style.pointerEvents = 'none';
    await T.ask('맞아요, 아침! 아침 다음은?', () => T.choose([{ el: cardOf('noon').g, ok: true }, wrongC('night', '그건 밤이에요. 아침 다음은?')], { prompt: '맞아요, 아침! 아침 다음은?' }));
    cardOf('noon').g.style.filter = 'url(#hintGlow)';
    flash('#F6ECD8', .3, 0);
    setTimeout(() => { cardOf('noon').g.style.filter = ''; }, 1200); cardOf('noon').g.style.opacity = '.35'; cardOf('noon').g.style.pointerEvents = 'none';
    await T.ask('맞아요, 낮! 낮 다음은?', () => T.choose([{ el: cardOf('night').g, ok: true }], { prompt: '맞아요, 낮! 낮 다음은?' }));
    cardOf('night').g.style.filter = 'url(#hintGlow)';
    SKY.setAttribute('fill', '#1F2A56'); T.anim(SKY, [{ opacity: 0 }, { opacity: .35 }], 800);
    await say('맞아요, 밤! 아침, 낮, 밤. 하루가 이렇게 지나가요.');
    await Promise.all(cards.map(c => T.anim(c.g, [{ opacity: 1 }, { opacity: 0 }], 400)));
    cards.forEach(c => c.g.remove());
    SKY.remove();
    belle.pos.style.opacity = ''; beast.pos.style.opacity = '';
    see([belle, beast], null, 1000, { talk: 1.15 });
    await say('둘은 단짝이 되었어요. 벨은 저녁이 빨리 왔으면 했어요.');
    await say('그렇게 여러 날이 지난 어느 저녁, 야수가 조심스레 물었어요.');
    beast.hop(6, 500);
    await say('벨, 난 너랑 평생 이렇게 웃고 싶어. 나와 결혼해 줄래?');
    belle.hop(8, 300);
    await say('야수님, 전 아직 친구로 지내고 싶어요.');
    beast.hop(6, 500);
    await say('그래, 벨. 내일도 재미있는 이야기 들려줄래?');
    belle.hop(8, 300);
    await say('그럼요! 재미있는 책을 골라 둘게요.');

    /* ===== 9. 거울과 반지 ===== */
    let mf;
    await T.sceneCard(tr('거울과 반지'), () => {
      scene('room_v2'); tint(T, '#1F2A56', .35);
      put(T, mirror, 300, FL);
      put(T, belle, 470, FL, { look: 'worry', to: 'left' });
      put(T, beast, 700, FL, { look: 'ring', to: 'left' });
      put(T, tableS, 880, FL);
      mf = mirrorFace(T, mirror.x, FL - 200 * .6, 58);
      see([mirror, belle], [beast], 0);   // 세로: 거울과 그 앞의 벨
    }, belle.pos);
    await say('어느 날, 벨은 문득 아버지가 보고 싶었어요.');
    await say('벨의 방에는 보고 싶은 사람을 보여 주는 마법 거울이 있었어요.');
    sfx(T, 'sparkle'); mf.show();
    await say('거울 속에서 아버지가 콜록콜록 기침을 했어요.');
    belle.wiggle(3, 500);
    await say('아버지가 아파요…');
    see([beast, belle], null, 1000, { talk: 1.18 });   // 세로: 야수와 벨(거울·탁자가 반만 걸리지 않게 1.18 까지 살짝 당겨서)
    await say('야수님, 집에 다녀와도 될까요?');
    beast.hop(6, 500);
    await say('그럼, 어서 아버지 곁에 가 봐.');
    await say('우리 일주일 뒤에 다시 만나자.');
    put(T, ring, beast.x - beast.w * .28, FL - beast.h * .48); fadeIn(ring);
    await say('이 반지를 끼고 자면 아침엔 집에 가 있을 거야.');
    await ring.move(belle.x + 36, FL - 138, 900);
    glow(ring, 1200); sparkleSfx(T);
    await say('작은 금반지가 반짝반짝 빛났어요.');
    await say('궁전으로 돌아올 땐 반지를 탁자에 놓고 자면 돼.');
    mf.hide();
    await say('꼭 돌아올게요, 약속해요.');
    hide(ring);
    await sleep(400);

    /* ===== 10. 집에서 늦어진 날들 ===== */
    await T.sceneCard(tr('집에서'), () => {
      scene('cottage');
      put(T, father, 246, FL, { look: 'bed', to: 'right' });
      put(T, belle, 490, FL, { look: 'stand' });
      put(T, sisa, 695, FL + 4, { look: 'plead' });
      put(T, sisb, 865, FL + 8, { look: 'plead' });
      see([father, belle], [sisa], 0);   // 세로: 집에 돌아온 벨과 아버지
    }, belle.pos);
    await say('다음 날 아침, 벨은 집에 와 있었어요.');
    see([father, belle], null, 900, { talk: 1.15 });   // 세로: 아버지와 벨(살짝 당겨서)
    await say('벨은 아픈 아버지를 정성껏 돌보았어요.');
    put(T, father, 255, FL, { look: 'well' }); fadeIn(father);
    await say('네 덕분에 다 나았다.');
    await say('어느새 야수와 약속한 날이 되었어요.');
    see([sisa, sisb], [belle], 1000);   // 세로: 벨을 붙잡는 언니들
    await sisa.hop(10, 340); sisb.hop(10, 340);
    await say('조금만 더 있다 가. 응? 조금만 더.');
    belle.wiggle(3, 500);
    await say('그럴까…');
    await Promise.all([daysAtHome(), say('하루만 더, 또 하루만 더. 약속한 날이 지나고 말았어요.')]);
    put(T, belle, 490, FL, { look: 'worry', to: 'right' }); fadeIn(belle);
    see([belle], null, 900);
    await say('저녁이 되자 벨은 야수와 마주 앉아 웃던 때가 떠올랐어요.');
    await say('내 이야기에 귀를 쫑긋 세우던 야수님이 보고 싶어.');
    put(T, belle, BED_X, FL + 6, { look: 'sleep', to: 'right' }); fadeIn(belle);
    bedside();
    popV(belle.x - 85, FL - 260, tr('새근새근'));
    await say('그날 밤, 벨은 꿈을 꾸었어요.');
    showDream();
    sfx(T, 'xylo_down', .5);
    await say('꿈속에서 야수가 샘가에 축 늘어져 있었어요.');
    hide(dream); hide(beast);
    put(T, belle, 530, FL, { look: 'worry', to: 'right' }); fadeIn(belle);
    await say('야수님! 제가 너무 늦었어요. 지금 갈게요!');
    const backToSleep = say('벨은 반지를 탁자에 놓고 다시 잠이 들었어요.');
    put(T, ring, belle.x + 35, FL - 160); fadeIn(ring);
    await ring.move(tableS.x, FL - SIDE_H + 4, 900);
    sparkle(T, tableS.x, FL - SIDE_H - 10, 60, 8);
    put(T, belle, BED_X, FL + 6, { look: 'sleep', to: 'right' }); fadeIn(belle);
    await backToSleep;
    await sleep(600);

    /* ===== 11. 샘가의 야수 (톡 2) ===== */
    await T.sceneCard(tr('샘가의 야수'), () => {
      scene('garden_v2');
      put(T, L.topiary, 70, FL);
      put(T, bush5, 780, FL - 10);
      put(T, beast, 720, FL, { look: 'lie' });
      put(T, spring, 520, FL + 10);
      put(T, belle, -120, FL, { look: 'run', to: 'right' });
      put(T, L.rose, 985, 585, { to: 'right' });
      see([spring, beast, bush5], [at(belle, 430, 'run')], 0, { skip: [belle] });   // 세로: 샘과 누운 야수(벨이 달려올 자리 쪽으로)
    }, spring.pos);
    (async () => { AudioFX.sfx('step_grass'); await sleep(900); AudioFX.sfx('step_grass'); })();
    const run11 = belle.move(430, FL, 2000, 'ease-out');
    await say('아침이 되자 벨은 궁전 정원에 있었어요. 야수는 샘가에 힘없이 누워 있었어요.');
    await run11;
    belle.look('kneel', 'right');
    see([belle, spring, beast, bush5], null, 700);   // 세로: 무릎 꿇은 벨·누를 샘물·야수(덤불까지 다 들어온다)
    await say('벨은 후다닥 달려가 야수 곁에 털썩 무릎을 꿇었어요.');
    await say('야수님, 일어나요!');
    padP(spring.pos);
    bob(spring.pos);
    await T.ask('샘물을 톡 눌러 봐요.', () => T.tap(spring.pos, { prompt: '샘물을 톡 눌러 봐요.' }));
    drops(T, belle.x + 40, FL - 85, beast.x - beast.w * .3, FL - 60);
    sfx(T, 'water_drip', .6, () => sfx(T, 'splash', .5)); popV(beast.x - 60, FL - 170, tr('똑똑!'));
    await sleep(700);
    beast.look('eyes'); glow(beast, 1000); sfx(T, 'sparkle');
    await say('벨… 돌아왔구나.');
    await say('너랑 이야기하던 저녁이 참 그리웠어.');
    await say('저도요. 이젠 매일 저녁 함께 웃고 싶어요.');
    belle.hop(8, 300);
    await say('사랑해요, 야수님. 제 남편이 되어 주세요.');
    put(T, shine, beast.x - 40, FL - 10); T.world.insertBefore(shine.pos, beast.pos); fadeIn(shine, 500);
    shine.body.animate([{ transform: 'scale(.9)' }, { transform: 'scale(1.08)' }, { transform: 'scale(.9)' }], { duration: 1400, iterations: Infinity });
    if (!curseMusic()) sparkleSfx(T);
    /* 변신 반짝 2배(두 겹 36) + 장미 꽃잎 10장 */
    sparkle(T, beast.x - 40, FL - 120, 160, 18); setTimeout(() => sparkle(T, beast.x - 40, FL - 120, 220, 18, true), 300);
    const s73 = say('그러자 반짝! 야수가 멋진 왕자님으로 변했어요.');
    await sleep(900);
    await T.anim(beast.pos, [{ opacity: 1 }, { opacity: 0 }], 500); hide(beast);
    put(T, prince, 680, FL, { look: 'stand' }); fadeIn(prince, 500); glow(prince, 1400); front(L.rose);
    rosePetals(T, prince.x, FL - 100, 10);
    await s73;
    /* 마법이 풀렸다: 같은 구도의 봄 정원으로 천천히 바뀐다 (눈 녹고 장미 만발). 눈 얹힌 토피어리는 함께 사라진다 */
    if (bgOK.garden_bloom_v2) {
      const bloom = T.el('image', { href: bgSrc('garden_bloom_v2'), x: BGBOX.x, y: BGBOX.y, width: BGBOX.w, height: BGBOX.h, preserveAspectRatio: 'none', opacity: 0 }, T.bg);
      bloom.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 2400, fill: 'forwards' }); sfx(T, 'sparkle'); amb('birds_chirp_1');
      fadeOut(T, L.topiary, 2400);
    }
    put(T, belle, 480, FL, { look: 'joy' });
    see([belle, prince], null, 1000, { talk: 1.15 });   // 세로: 벨과 왕자(살짝 당겨서)
    prince.hop(8, 300);
    await say('고마워요, 벨. 겉모습만 보지 않고 내 마음을 봐 줬어요.');
    await say('요정이 건 마법이 이제 풀렸어요.');
    fadeOut(T, shine, 600);
    put(T, father, -100, FL, { look: 'well' }); put(T, sisa, -100, FL + 4, { look: 'joy' }); put(T, sisb, -100, FL + 8, { look: 'joy' });
    see([at(father, 160), at(sisb, 340)], [belle], 1400, { skip: [father, sisa, sisb, spring] });   // 세로: 왼쪽에서 달려오는 가족과 벨
    const fam = Promise.all([father.move(160, FL, 1600), sisa.move(260, FL + 4, 1800), sisb.move(340, FL + 8, 2000)]);
    await say('아버지와 언니들도 달려왔어요.');
    await fam;
    see([sisb, belle, prince], [sisa], 3000, { skip: [sisa, bush5] });   // 세로: "모두 함께" 동안 가족에서 벨과 왕자 쪽으로 천천히(다섯이 한 화면에 안 들어가 차례로 훑는다)
    finaleMusic();
    T.confetti();
    [belle, prince, father, sisa, sisb].forEach((a, i) => setTimeout(() => a.hop(16 + (i % 3) * 2, 460), i * 120));
    await say('벨과 왕자님은 장미가 활짝 핀 정원에서 결혼했어요.');
    await say('모두 함께 궁전에서 행복하게 살았어요.');
    await finaleWait(); bgmOff(2); try { AudioFX.stopAmbient(.5); } catch (e) { /* */ }
    T.finale(); await sleep(1500);
    return '겉모습이 아니라 마음을 봐요.';
  }

  Tale.mount({ title: '미녀와 야수', subtitle: '장미 한 송이와 눈 속 궁전', read: true, run: T => run(Tale.api) });
})();
