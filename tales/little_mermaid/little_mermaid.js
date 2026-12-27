/* 인어공주 — 안데르센 원작. 기획 PLAN.md, 제작 명세 SPEC.md (11장, 2026-10-20 확정)
   바다 밑 궁전(뜨고 가라앉기 놀이) → 열다섯 살, 바다 위로(불꽃 톡) → 폭풍, 왕자 구하기 → 모래밭 → 할머니의 이야기 →
   바다 마녀(가마솥 톡) → 다리가 생겼어요 → 왕자와 함께(바다·땅 가르기 놀이) → 왕자의 결혼 → 언니들의 단검(칼집째, 칼날 없음) → 바닷바람(인사 톡).
   톡 3번(불꽃·가마솥·인사) + 배움 놀이 2번. 연타 없음. 줄거리를 바꾸는 선택 없음. 디즈니 요소(노래, 마법 요정, 키스) 없음.
   6번 가마솥 뒤부터 10번 끝까지 인어공주는 말하지 않는다(내레이터가 마음을 말하고, 7번 '…' 구름 + doop 소리만).
   교훈: 사랑하는 마음으로 양보하면, 그 마음은 좋은 일이 되어 남아요.
   그림: assets/v3w/mer_*.webp (목록 tools/app/gen/jobs_little_mermaid.json, 후처리 tools/app/gen/post_tale.py little_mermaid).
   화려하게 다시 그리기(VISUAL_PLAN.md, 2026-10-22): 배경 bg5 5장 + 층 소품 mer_layer_*(누름 없음, 후처리 post_v2.py), 불꽃 한 번 톡에 7발.
   ★ 목업: 그림 파일(webp)이 아직 없으면 종이 조각 자리표시(PH)와 평평한 종이 배경이 대신 그려진다. 그림이 생기면 코드 변경 없이 바뀐다
   (미리 받아 보고 있으면 쓰고, 그림의 실제 가로세로 비율은 파일에서 읽어 ASP 를 덮어쓴다). */
(() => {
  const AS = '../../assets/v3w/';
  /* 그림 폭/높이 비율 (ASP.txt 와 같다). 그림이 있으면 파일의 실제 비율로 한 번 더 덮어쓴다 */
  const ASP = {
    mer_swim: 0.6683, mer_garden: 0.7233, mer_peek: 1.0333, mer_hide: 0.9033, mer_hold: 1.9956, mer_worry: 0.6217, mer_resolve: 0.6217,
    mer_sit_tail: 0.7367, mer_stand: 0.6667, mer_wobble_a: 0.7883, mer_wobble_b: 0.7467, mer_dance: 0.8233, mer_sad: 0.6283, mer_shake: 0.6717,
    mer_throw: 0.9117, mer_bubble: 0.9983, sisters_long: 2.1845, sisters_short: 3.1915, king: 0.6167, granny_talk: 0.68, granny_hand: 0.74,
    prince_stand: 0.38, prince_float: 3.125, prince_lie: 2.8125, prince_wake: 0.9367, prince_dance: 0.54, prince_sleep: 0.76, witch_stand: 0.7133,
    witch_hand: 0.7983, lady_stand: 0.445, lady_wed: 0.4467, lady_sleep: 0.7667, gull: 1.1417, fish_a: 1.49, fish_b: 1.4867, fish_c: 1.4867,
    prop_ship_lantern: 1.6453, prop_ship_tilt: 1.6334, prop_ship_flower: 1.6514, prop_fw_a: 1.01, prop_fw_b: 0.91, prop_fw_c: 1.0033, prop_stone: 1.435,
    prop_wood: 2.0785, prop_anchor: 0.8733, prop_bottle_cork: 0.5317, prop_cauldron_dim: 1.0183, prop_cauldron_glow: 0.89, prop_potion_empty: 0.6117,
    prop_potion_full: 0.6117, prop_shell_pearl: 0.9633, item_shell: 1.085, item_starfish: 1.08, item_butterfly: 1.3583, item_bird: 1.115,
    item_rabbit: 0.6883, item_flower: 0.705, item_tree: 0.8483, item_dog: 0.9333, prop_dagger: 5.2326, prop_glint: 0.9217, prop_ripple: 3.5019,
    prop_bubble: 1, prop_wind: 2.6866, prop_rock: 1.5254, prop_cloud_dark: 1.9694, prop_wave: 8.7379, prop_wave_big: 3.6145, prop_sun: 1.4917,
    /* 화려하게 다시 그리기(VISUAL_PLAN.md, 2026-10-22): 중간 층·앞 가림 층 소품·불꽃 2종 (tools/app/gen/post_v2.py 로 오림) */
    layer_coral_front_a: 1.5789, layer_coral_front_b: 1.5789, layer_kelp_front: 0.395, layer_fish_school: 1.7544, layer_anemone: 1.1067,
    layer_jelly_a: 0.6783, layer_jelly_b: 0.68, layer_fw_d: 0.9917, layer_fw_e: 1.015, layer_rosebush: 1.395, layer_topiary: 0.4417,
    layer_flower_arch: 0.7483, layer_bunting: 3.75, layer_petal: 0.7 };
  /* 사람·인어 자세별 높이(px). 머리 지름이 모두 ≈80px (SPEC §3) */
  const HT = { mer_swim: 205, mer_garden: 168, mer_peek: 140, mer_hide: 145, mer_hold: 130, mer_worry: 205, mer_resolve: 205, mer_sit_tail: 190,
    mer_stand: 205, mer_wobble_a: 205, mer_wobble_b: 205, mer_dance: 205, mer_sad: 205, mer_shake: 205, mer_throw: 210, mer_bubble: 260,
    sisters_long: 240, sisters_short: 130, king: 228, granny_talk: 230, granny_hand: 230,
    prince_stand: 200, prince_float: 85, prince_lie: 90, prince_wake: 155, prince_dance: 200, prince_sleep: 130,
    witch_stand: 235, witch_hand: 235, lady_stand: 208, lady_wed: 208, lady_sleep: 150, gull: 60, fish_a: 36, fish_b: 36, fish_c: 36 };
  /* 그림이 보는 쪽 ('left' | 'right' | 'front') */
  const NAT = { mer_swim: 'left', mer_garden: 'left', mer_peek: 'left', mer_hide: 'right', mer_hold: 'left', mer_worry: 'left', mer_resolve: 'left',
    mer_sit_tail: 'left', mer_stand: 'left', mer_wobble_a: 'left', mer_wobble_b: 'left', mer_dance: 'right', mer_sad: 'left', mer_shake: 'left',
    mer_throw: 'left', mer_bubble: 'left', sisters_long: 'front', sisters_short: 'front', king: 'front', granny_talk: 'left', granny_hand: 'left',
    prince_stand: 'front', prince_float: 'left', prince_lie: 'left', prince_wake: 'right', prince_dance: 'left', prince_sleep: 'left',
    witch_stand: 'left', witch_hand: 'left', lady_stand: 'front', lady_wed: 'front', lady_sleep: 'right', gull: 'left',
    fish_a: 'left', fish_b: 'left', fish_c: 'left', prop_ship_lantern: 'left', prop_ship_tilt: 'left', prop_ship_flower: 'left' };
  const FL = 528;             /* 땅 바닥 (계단·정원·갑판·모래) */
  const WATER = 300;          /* 2·3·10번 수면선 */
  const WATER11 = 372;        /* 11번 수면선 */
  const BGS = ['palace', 'night_sea', 'beach', 'witch', 'steps', 'garden', 'deck', 'dawn_sea', 'morning_sea'];
  const bgSrc = k => AS + (BG5[k] ? 'mer_bg5_' : 'mer_bg2_') + k + (LB[k] ? '_lb_glow' : '') + '.webp',   /* 2026-10-28 사용자 결정(§7-1 빛 예외): 밤바다 달 둘레의 단단한 주황 동심원 종이 → 달에서 멀어질수록 흐려지는 반투명 달무리(_lb_glow, 같은 수면선·달 자리) */
  artSrc = k => AS + 'mer_' + k + '.webp';
  const BG5 = { steps: 1, palace: 1, night_sea: 1, witch: 1, garden: 1, deck: 1 };
  const LB = { night_sea: 1 };   /* 빛 상자판(mer_bg5_night_sea_lb, VISUAL_PLAN 재기획 2 B, 2026-10-24): 같은 수면선·달 자리 */   /* 화려하게 다시 그린 다층 배경(mer_bg5_*, 같은 구도: VISUAL_PLAN) */
  const BGBOX = { x: -40, y: -24, w: 1080, h: 1080 * 992 / 1760 }; /* 1600×902 배경이 무대 1000×560 을 덮게 */
  /* 장면별 배경 상자: 마녀 동굴은 조개 문이 작게 그려져 2.2배 확대(문 중심 x=680, 문 밑 y≈470) */
  const BGBOXES = { witch: { x: -1221, y: -594, w: 1080 * 2.2, h: 1080 * 992 / 1760 * 2.2 } };
  const bgBox = k => BGBOXES[k] || BGBOX;
  const hOf = f => HT[f] || 200;
  const artOK = {}, bgOK = {};  /* 파일이 있으면 true — 없으면 자리표시 */

  /* ================= 자리표시 (그림이 없을 때) =================
     종이 조각을 겹친 단순 도형 + 작은 한국어 이름표. 사람은 머리 지름 80, 눈은 점 둘. 소품에는 얼굴이 없다. */
  const SK = '#F2CDA8', INK = '#2E241C', CR = '#F6ECD8';
  const LBL = {
    mer_swim: '인어공주 헤엄', mer_garden: '인어공주 정원', mer_peek: '인어공주 수면 위', mer_hide: '인어공주 바위 뒤', mer_hold: '인어공주 안고 헤엄',
    mer_worry: '인어공주 걱정', mer_resolve: '인어공주 결심', mer_sit_tail: '인어공주 앉음', mer_stand: '인어공주 다리', mer_wobble_a: '인어공주 흔들(왼)',
    mer_wobble_b: '인어공주 흔들(오)', mer_dance: '인어공주 춤', mer_sad: '인어공주 슬픔', mer_shake: '인어공주 고개 젓기', mer_throw: '인어공주 던짐',
    mer_bubble: '인어공주 거품', sisters_long: '언니들 (긴 머리)', sisters_short: '언니들 (짧은 머리)', king: '바다 왕', granny_talk: '할머니', granny_hand: '할머니 손짓',
    prince_stand: '왕자', prince_float: '왕자 물에 뜸', prince_lie: '왕자 누움', prince_wake: '왕자 깨어남', prince_dance: '왕자 춤', prince_sleep: '왕자 잠듦',
    witch_stand: '마녀', witch_hand: '마녀 손짓', lady_stand: '이웃 나라 공주', lady_wed: '공주 꽃다발', lady_sleep: '공주 잠듦', gull: '갈매기',
    fish_a: '물고기', fish_b: '물고기', fish_c: '물고기', prop_ship_lantern: '배 (등불)', prop_ship_tilt: '배 (기우뚱)', prop_ship_flower: '배 (꽃 장식)',
    prop_stone: '돌', prop_wood: '나무토막', prop_anchor: '닻', prop_bottle_cork: '코르크 병', prop_cauldron_dim: '가마솥', prop_cauldron_glow: '가마솥 (빛)',
    prop_potion_empty: '약병', prop_potion_full: '약병 (가득)', prop_shell_pearl: '진주 조개', item_shell: '조개', item_starfish: '불가사리', item_butterfly: '나비',
    item_bird: '새', item_rabbit: '토끼', item_flower: '꽃', item_tree: '나무', item_dog: '강아지', prop_dagger: '단검(칼집)', prop_rock: '바위',
    prop_cloud_dark: '먹구름', prop_wave: '', prop_wave_big: '큰 파도', prop_sun: '해', prop_wind: '바람', prop_fw_a: '불꽃', prop_fw_b: '불꽃', prop_fw_c: '불꽃' };
  const PC = { mer: { hair: '#D9A94E', body: CR, tail: '#3F9A8F', fin: '#7FBFB5' }, prince: { hair: '#6B4A32', body: '#A93B32' },
    lady: { hair: '#A06A3A', body: '#F4F6FA' }, witch: { hair: '#2E241C', body: '#3F6B4F' }, granny: { hair: '#E4E4E4', body: '#8E9AA6' },
    king: { hair: '#E4E4E4', body: '#D9A94E' } };
  function phHuman(T, g, w, h, c, { tail = false, half = false, D = 0 } = {}) {
    const { el } = T, d = D || Math.min(80, h * .4, w * .95), hx = 0, hy = -h + d / 2;
    const bw = Math.min(w * .84, d * 1.05), by = hy + d * .42, bb = half ? 0 : tail ? -h * .42 : 0;
    el('rect', { x: -bw / 2, y: by, width: bw, height: bb - by, rx: 8, fill: c.body }, g);
    if (tail) {
      el('path', { d: `M${-bw / 2} ${bb} h${bw} q-4 ${h * .25} 6 ${h * .4} l${bw * .38} ${-h * .04} v${h * .1} h${-bw * 1.3} v${-h * .1} l${bw * .38} ${h * .04} q10 ${-h * .15} ${-bw / 2 - 6} ${-h * .4}z`.replace(/ \s+/g, ' '), fill: c.tail }, g);
      el('rect', { x: -bw / 2 + 4, y: bb - 2, width: bw - 8, height: 6, fill: c.fin }, g);
    }
    el('circle', { cx: hx, cy: hy, r: d / 2, fill: SK }, g);
    el('path', { d: `M${-d / 2} ${hy} a${d / 2} ${d / 2} 0 0 1 ${d} 0 q-${d * .25} ${-d * .12} -${d * .5} ${-d * .06} q-${d * .25} ${-d * .06} -${d * .5} ${d * .06}z`, fill: c.hair }, g);
    el('circle', { cx: -d * .17, cy: hy + 2, r: 3, fill: INK }, g); el('circle', { cx: d * .17, cy: hy + 2, r: 3, fill: INK }, g);
    el('path', { d: `M${-d * .1} ${hy + d * .2} q${d * .1} ${d * .08} ${d * .2} 0`, stroke: '#A93B32', 'stroke-width': 2, fill: 'none', 'stroke-linecap': 'round' }, g);
  }
  function phLying(T, g, w, h, c) {   /* 가로로 누운·뜬 사람: 머리가 왼쪽 */
    const { el } = T, d = Math.min(80, h * .85);
    el('ellipse', { cx: d * .35, cy: -h * .45, rx: w / 2 - d * .45, ry: h * .34, fill: c.body }, g);
    el('circle', { cx: -w / 2 + d / 2, cy: -h * .5, r: d / 2, fill: SK }, g);
    el('path', { d: `M${-w / 2} ${-h * .5} a${d / 2} ${d / 2} 0 0 1 ${d} 0 q-${d * .3} ${-d * .1} -${d} 0z`, fill: c.hair }, g);
    el('circle', { cx: -w / 2 + d * .35, cy: -h * .48, r: 2.5, fill: INK }, g); el('circle', { cx: -w / 2 + d * .65, cy: -h * .48, r: 2.5, fill: INK }, g);
  }
  function phMerH(T, g, w, h) {       /* 가로로 헤엄: 머리 왼쪽, 꼬리 오른쪽 */
    const { el } = T, c = PC.mer, d = Math.min(80, h * .55);
    el('path', { d: `M${w * .12} ${-h * .5} L${w / 2} ${-h * .85} L${w / 2 - 14} ${-h * .5} L${w / 2} ${-h * .15}z`, fill: c.tail }, g);
    el('ellipse', { cx: -w * .02, cy: -h * .5, rx: w * .36, ry: h * .22, fill: c.tail }, g);
    el('ellipse', { cx: -w * .3, cy: -h * .52, rx: w * .15, ry: h * .2, fill: c.body }, g);
    el('circle', { cx: -w / 2 + d / 2, cy: -h * .55, r: d / 2, fill: SK }, g);
    el('path', { d: `M${-w / 2} ${-h * .55} a${d / 2} ${d / 2} 0 0 1 ${d} 0 q-${d * .3} ${-d * .1} -${d} 0z`, fill: c.hair }, g);
    el('circle', { cx: -w / 2 + d * .35, cy: -h * .53, r: 2.5, fill: INK }, g); el('circle', { cx: -w / 2 + d * .65, cy: -h * .53, r: 2.5, fill: INK }, g);
  }
  function phSisters(T, g, w, h, short) {
    const { el } = T, n = 5, hairs = ['#E8703A', '#D9A94E', '#6B4A32', '#A93B32', '#3F6B4F'], tails = ['#3F9A8F', '#E8703A', '#3F6B4F', '#A93B32', '#D9A94E'];
    const cw = w / n, fh = short ? h : h * .96;
    for (let i = 0; i < n; i++) {
      const sg = el('g', { transform: `translate(${-w / 2 + cw * (i + .5)},0)` }, g);
      phHuman(T, sg, cw * .9, fh, { hair: hairs[i], body: CR, tail: tails[i], fin: '#7FBFB5' }, { tail: !short, half: short, D: Math.min(60, fh * .3) });
    }
  }
  const ph = (T, g, f, w, h) => {      /* f = 그림 이름. 이름표 element 를 돌려준다 */
    const { el } = T, lbl = LBL[f] || '';
    let inside = false, below = false;
    if (/^mer_(swim|garden|worry|resolve|sit_tail)$/.test(f)) phHuman(T, g, w, h, PC.mer, { tail: true });
    else if (/^mer_(peek|hide)$/.test(f)) phHuman(T, g, w, h, PC.mer, { half: true });
    else if (f === 'mer_hold') phMerH(T, g, w, h);
    else if (f === 'mer_bubble') { el('circle', { cx: 0, cy: -h / 2, r: h / 2, fill: '#BFE3F0', opacity: .7 }, g); phHuman(T, el('g', { transform: `translate(0,${-h * .08})` }, g), w * .5, h * .6, PC.mer, { half: false }); }
    else if (/^mer_/.test(f)) phHuman(T, g, w, h, { ...PC.mer, body: CR }, {});
    else if (f === 'sisters_long') phSisters(T, g, w, h, false);
    else if (f === 'sisters_short') phSisters(T, g, w, h, true);
    else if (/^prince_(float|lie)$/.test(f)) phLying(T, g, w, h, PC.prince);
    else if (/^(prince|king|granny|witch|lady)_?/.test(f)) phHuman(T, g, w, h, PC[f.split('_')[0]], {});
    else if (f === 'gull') { el('ellipse', { cx: 0, cy: -h * .4, rx: w * .3, ry: h * .25, fill: '#F4F6FA' }, g); el('path', { d: `M${-w * .1} ${-h * .5} q${-w * .2} ${-h * .6} ${-w * .4} ${-h * .1}z M${w * .1} ${-h * .5} q${w * .2} ${-h * .6} ${w * .4} ${-h * .1}z`, fill: '#C9D0D8' }, g); inside = false; }
    else if (/^fish_/.test(f)) { const col = { a: '#E8703A', b: '#D9A94E', c: '#3F6B4F' }[f.slice(-1)]; el('ellipse', { cx: 0, cy: -h / 2, rx: w * .34, ry: h * .36, fill: col }, g); el('path', { d: `M${w * .28} ${-h / 2} l${w * .2} ${-h * .3} v${h * .6}z`, fill: col }, g); el('circle', { cx: -w * .15, cy: -h * .55, r: 2.5, fill: INK }, g); below = true; }
    else if (/^prop_ship/.test(f)) {
      const tilt = /tilt/.test(f), gr = el('g', tilt ? { transform: `rotate(-9 0 ${-h * .3})` } : {}, g);
      el('path', { d: `M${-w * .46} ${-h * .30} H${w * .46} L${w * .34} ${-h * .02} H${-w * .3}z`, fill: '#6B4A32' }, gr);
      el('rect', { x: -w * .46, y: -h * .34, width: w * .92, height: h * .06, fill: '#A93B32' }, gr);
      el('rect', { x: -w * .02, y: -h * .98, width: 6, height: h * .66, fill: '#6B4A32' }, gr);
      el('path', { d: `M${w * .02} ${-h * .96} L${w * .3} ${-h * .36} H${w * .02}z`, fill: CR }, gr);
      el('path', { d: `M${-w * .02} ${-h * .9} L${-w * .26} ${-h * .36} H${-w * .02}z`, fill: '#F2B366' }, gr);
      if (/lantern/.test(f)) el('circle', { cx: -w * .4, cy: -h * .4, r: 7, fill: '#F2B366' }, gr);
      if (/flower/.test(f)) [-.3, -.1, .15, .3].forEach((k, i) => el('circle', { cx: w * k, cy: -h * .35, r: 7, fill: ['#E8703A', '#D9A94E', '#F4F6FA', '#A93B32'][i] }, gr));
    }
    else if (/^prop_fw_/.test(f)) { const col = { a: '#E8703A', b: '#D9A94E', c: '#F4F6FA' }[f.slice(-1)]; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; el('path', { d: `M0 ${-h / 2} L${Math.cos(a) * w * .5} ${-h / 2 + Math.sin(a) * h * .5}`, stroke: col, 'stroke-width': 6, 'stroke-linecap': 'round' }, g); } el('circle', { cx: 0, cy: -h / 2, r: 9, fill: col }, g); }
    else if (f === 'prop_stone') { el('ellipse', { cx: 0, cy: -h * .42, rx: w * .46, ry: h * .42, fill: '#8E8A84' }, g); below = true; }
    else if (f === 'prop_wood') { el('rect', { x: -w / 2, y: -h * .8, width: w, height: h * .8, rx: 7, fill: '#B98A58' }, g); el('rect', { x: -w / 2 + 6, y: -h * .52, width: w * .5, height: 4, fill: '#8A5E38' }, g); below = true; }
    else if (f === 'prop_anchor') { el('rect', { x: -4, y: -h, width: 8, height: h * .9, fill: '#4A4F58' }, g); el('rect', { x: -w * .32, y: -h * .8, width: w * .64, height: 7, fill: '#4A4F58' }, g); el('path', { d: `M${-w * .42} ${-h * .3} Q0 ${h * .1} ${w * .42} ${-h * .3}`, stroke: '#4A4F58', 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round' }, g); below = true; }
    else if (f === 'prop_bottle_cork') { el('rect', { x: -w * .35, y: -h * .75, width: w * .7, height: h * .75, rx: 8, fill: '#7FBFB5' }, g); el('rect', { x: -w * .13, y: -h, width: w * .26, height: h * .3, fill: '#7FBFB5' }, g); el('rect', { x: -w * .15, y: -h * 1.06, width: w * .3, height: h * .1, fill: '#B98A58' }, g); below = true; }
    else if (/^prop_cauldron/.test(f)) { const gl = /glow/.test(f); el('ellipse', { cx: 0, cy: -h * .45, rx: w * .46, ry: h * .4, fill: '#3A3A44' }, g); el('ellipse', { cx: 0, cy: -h * .8, rx: w * .38, ry: h * .1, fill: gl ? '#F2B366' : '#2B5A4A' }, g); [-1, 1].forEach(k => el('rect', { x: k * w * .3 - 4, y: -h * .12, width: 8, height: h * .12, fill: '#3A3A44' }, g)); }
    else if (/^prop_potion/.test(f)) { const full = /full/.test(f); el('circle', { cx: 0, cy: -h * .32, r: h * .32, fill: '#BFE3F0' }, g); if (full) el('circle', { cx: 0, cy: -h * .26, r: h * .22, fill: '#E8703A' }, g); el('rect', { x: -4, y: -h * .95, width: 8, height: h * .4, fill: '#BFE3F0' }, g); el('rect', { x: -6, y: -h, width: 12, height: 6, fill: '#B98A58' }, g); }
    else if (f === 'prop_shell_pearl') { el('path', { d: `M${-w * .45} 0 Q${-w * .5} ${-h * .9} 0 ${-h * .95} Q${w * .5} ${-h * .9} ${w * .45} 0z`, fill: '#E8A0A0' }, g); el('circle', { cx: 0, cy: -h * .35, r: h * .16, fill: CR }, g); }
    else if (/^item_/.test(f)) {
      const col = { shell: '#E8A0A0', starfish: '#E8703A', butterfly: '#F2B366', bird: '#7FA7C9', rabbit: '#F4F6FA', flower: '#A93B32', tree: '#3F6B4F', dog: '#B98A58' }[f.slice(5)];
      if (f === 'item_starfish') el('path', { d: 'M0 -90 L12 -58 L46 -56 L20 -34 L30 -2 L0 -22 L-30 -2 L-20 -34 L-46 -56 L-12 -58z', fill: col, transform: `scale(${w / 100},${h / 96})` }, g);
      else if (f === 'item_tree') { el('rect', { x: -6, y: -h * .4, width: 12, height: h * .4, fill: '#6B4A32' }, g); el('circle', { cx: 0, cy: -h * .65, r: h * .33, fill: col }, g); }
      else el('ellipse', { cx: 0, cy: -h / 2, rx: w * .4, ry: h * .4, fill: col }, g);
      below = true;
    }
    else if (f === 'prop_dagger') { el('rect', { x: -w / 2, y: -h * .8, width: w, height: h * .6, rx: 5, fill: '#6B4A32' }, g); el('rect', { x: -w / 2 - 6, y: -h, width: 10, height: h, rx: 3, fill: '#D9A94E' }, g); }
    else if (f === 'prop_glint') { el('path', { d: `M0 ${-h} L${w * .15} ${-h * .6} L${w * .5} ${-h * .5} L${w * .15} ${-h * .4} L0 0 L${-w * .15} ${-h * .4} L${-w * .5} ${-h * .5} L${-w * .15} ${-h * .6}z`, fill: '#F2B366' }, g); }
    else if (f === 'prop_ripple') { el('ellipse', { cx: 0, cy: -h / 2, rx: w * .48, ry: h * .3, fill: 'none', stroke: CR, 'stroke-width': 5 }, g); el('ellipse', { cx: 0, cy: -h / 2, rx: w * .28, ry: h * .17, fill: 'none', stroke: CR, 'stroke-width': 4 }, g); }
    else if (f === 'prop_bubble') { el('circle', { cx: 0, cy: -h / 2, r: h / 2, fill: '#DDF1F7', opacity: .85 }, g); el('circle', { cx: -h * .15, cy: -h * .65, r: h * .1, fill: '#fff' }, g); }
    else if (f === 'prop_wind') { [.25, .5, .75].forEach((k, i) => el('path', { d: `M${-w / 2} ${-h * k} q${w * .25} ${-h * .2} ${w * .5} 0 t${w * (.5 - i * .1)} 0`, stroke: '#DDF1F7', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' }, g)); }
    else if (f === 'prop_rock') { el('path', { d: `M${-w * .5} 0 L${-w * .38} ${-h * .5} L${-w * .05} ${-h * .7} L${w * .3} ${-h * .55} L${w * .5} 0z`, fill: '#7D7A74' }, g); }
    else if (f === 'prop_cloud_dark') { el('ellipse', { cx: 0, cy: -h * .3, rx: w * .45, ry: h * .3, fill: '#3C4468' }, g); el('circle', { cx: -w * .15, cy: -h * .5, r: h * .3, fill: '#3C4468' }, g); el('circle', { cx: w * .12, cy: -h * .55, r: h * .26, fill: '#3C4468' }, g); }
    else if (f === 'prop_wave') { el('rect', { x: -w / 2, y: -h, width: w, height: h, fill: '#3F8F96' }, g); el('rect', { x: -w / 2, y: -h, width: w, height: h * .12, fill: '#6FB5B8' }, g); }
    else if (f === 'prop_wave_big') { el('path', { d: `M${-w / 2} 0 V${-h * .5} q${w * .12} ${-h * .55} ${w * .25} 0 q${w * .12} ${-h * .55} ${w * .25} 0 q${w * .12} ${-h * .55} ${w * .25} 0 q${w * .12} ${-h * .55} ${w * .25} 0 V0z`, fill: '#2F5F7A' }, g); }
    else if (f === 'prop_sun') { el('circle', { cx: 0, cy: -h * .45, r: h * .42, fill: '#F2B366' }, g); }
    else { el('rect', { x: -w / 2, y: -h, width: w, height: h, rx: 8, fill: '#D9A94E' }, g); }
    if (!lbl || (h < 34 && !below)) return null;
    const t = el('text', { x: 0, y: below ? 15 : -h * .5, 'text-anchor': 'middle', 'font-size': below ? 12 : 13, 'font-weight': 700, fill: INK, 'paint-order': 'stroke', stroke: CR, 'stroke-width': 3, 'stroke-linejoin': 'round' }, g);
    t.textContent = lbl; t.style.pointerEvents = 'none';
    return t;
  };
  /* 배경 자리표시: 평평한 종이 한 장 + 요소 2~3개 + 장면 이름표 */
  const BGPH = {
    palace: { name: '바다 밑 궁전', base: '#7FBFB5', shapes: g => [['rect', { x: -60, y: 512, width: 1120, height: 120, fill: '#D9C08A' }], ['rect', { x: 120, y: 140, width: 90, height: 372, fill: CR }], ['rect', { x: 800, y: 120, width: 90, height: 392, fill: CR }], ['circle', { cx: 60, cy: 490, r: 28, fill: '#E8703A' }]] },
    night_sea: { name: '밤바다', base: '#1F2A56', shapes: () => [['rect', { x: -60, y: 300, width: 1120, height: 340, fill: '#2B4A78' }], ['circle', { cx: 840, cy: 90, r: 44, fill: CR }], ['circle', { cx: 160, cy: 70, r: 4, fill: CR }], ['circle', { cx: 400, cy: 120, r: 3, fill: CR }]] },
    beach: { name: '모래밭', base: '#BFE0EA', shapes: () => [['rect', { x: -60, y: 330, width: 1120, height: 121, fill: '#7FBFD5' }], ['rect', { x: -60, y: 451, width: 1120, height: 200, fill: '#E8D3A0' }], ['circle', { cx: 150, cy: 100, r: 40, fill: '#F2D88A' }]] },
    witch: { name: '바다 마녀의 동굴', base: '#34495A', shapes: () => [['rect', { x: -60, y: 512, width: 1120, height: 120, fill: '#5A4A3A' }], ['path', { d: 'M100 512 Q200 160 330 512z', fill: '#2B3340' }], ['path', { d: 'M700 512 Q820 220 940 512z', fill: '#2B3340' }]] },
    steps: { name: '궁전 계단', base: '#F2D2B0', shapes: () => [['rect', { x: 0, y: 470, width: 1000, height: 160, fill: CR }], ['rect', { x: 150, y: 430, width: 700, height: 40, fill: '#E8DAC0' }], ['rect', { x: 300, y: 390, width: 400, height: 40, fill: CR }], ['rect', { x: 60, y: 100, width: 70, height: 370, fill: CR }]] },
    garden: { name: '궁전 정원', base: '#CFE6EA', shapes: () => [['rect', { x: -60, y: 250, width: 1120, height: 400, fill: '#8FB56B' }], ['ellipse', { cx: 500, cy: 488, rx: 162, ry: 49, fill: '#7FBFD5' }], ['circle', { cx: 120, cy: 220, r: 50, fill: '#3F6B4F' }]] },
    deck: { name: '배 갑판 (밤)', base: '#1F2A56', shapes: () => [['rect', { x: -60, y: 402, width: 1120, height: 240, fill: '#6B4A32' }], ['circle', { cx: 850, cy: 90, r: 40, fill: CR }], ['rect', { x: 120, y: 330, width: 10, height: 72, fill: '#3F2A1C' }], ['circle', { cx: 125, cy: 320, r: 12, fill: '#F2B366' }]] },
    dawn_sea: { name: '새벽 바다', base: '#F4D6A8', shapes: () => [['rect', { x: -60, y: 300, width: 1120, height: 340, fill: '#5A9AA0' }], ['rect', { x: -60, y: 220, width: 1120, height: 80, fill: '#F2B366', opacity: .5 }]] },
    morning_sea: { name: '아침 바다', base: '#BFE3F0', shapes: () => [['rect', { x: -60, y: 372, width: 1120, height: 270, fill: '#3F8FA0' }], ['circle', { cx: 120, cy: 90, r: 38, fill: '#F2D88A' }]] },
  };
  function bgPlaceholder(T, key) {
    const d = BGPH[key], p = T.bg;
    T.el('rect', { x: -1400, y: -1400, width: 3800, height: 3800, fill: d.base }, p);
    d.shapes().forEach(([tag, at]) => T.el(tag, at, p));
    const t = T.el('text', { x: 18, y: 30, 'font-size': 15, 'font-weight': 700, fill: INK, opacity: .7 }, p);
    t.textContent = '[그림 준비 중] ' + d.name;
  }
  function bgImage(T, key) {
    if (bgOK[key]) {
      const b = bgBox(key), attrs = { href: bgSrc(key), x: b.x, y: b.y, width: b.w, height: b.h, preserveAspectRatio: 'none' };
      const image = T.el('image', attrs, T.bg);
      if (key === 'garden') {
        // 사용자 결정: 꽃은 y 240 위와 아래 모서리만. 가운데는 잔디 종이로 덮고 연못은 보존한다.
        T.el('rect', { x: b.x, y: 240, width: b.w, height: b.y + b.h - 240, fill: '#8CBF5A' }, T.bg);
        const clip = T.el('clipPath', { id: 'merGardenCornersPond' }, T.bg);
        T.el('rect', { x: b.x, y: 440, width: 220, height: 180 }, clip);
        T.el('rect', { x: 820, y: 440, width: 220, height: 180 }, clip);
        T.el('ellipse', { cx: 500, cy: 473, rx: 220, ry: 63 }, clip);
        T.el('image', { ...attrs, 'clip-path': 'url(#merGardenCornersPond)' }, T.bg);
      }
      return image;
    }
    bgPlaceholder(T, key);
  }
  /* 물 덮개: 새 바다 배경은 물결이 그림 안에 있다. 배·인어가 물에 잠겨 보이게, 같은 배경 그림을 y0 아래만 오려 인물 위에 한 번 더 얹는다
     (배경과 같은 그림이라 이음새가 없다). 그림이 없으면 아무것도 하지 않는다 */
  function waterCover(T, key, y0) {
    if (!bgOK[key]) return null;
    const id = 'wc' + Math.round(y0) + key, cp = T.el('clipPath', { id }, T.world);
    T.el('rect', { x: -1400, y: y0, width: 3800, height: 3000 }, cp);
    const g = T.el('g', { 'clip-path': `url(#${id})` }, T.world);
    T.el('image', { href: bgSrc(key), x: BGBOX.x, y: BGBOX.y, width: BGBOX.w, height: BGBOX.h, preserveAspectRatio: 'none' }, g);
    T._cover = g;
    return g;
  }
  /* 폭풍 파도(prop_wave_big)의 남색 몸판을 빛 상자 밤바다(틴트 .35 아래) 물빛에 맞춘다 — 물 덮개 윗선에서 몸판 네모 띠가 따로 보이지 않게.
     채널마다 직선 변환: 몸판 (16,51,103) → 바다 (30,41,87), 거품 크림 (233,228,204) 은 그대로 */
  function stormWaves(T, ws) {
    const old = T.world.ownerDocument.getElementById('merWaveNight'); if (old) old.remove();
    const f = T.el('filter', { id: 'merWaveNight', 'color-interpolation-filters': 'sRGB' }, T.world);
    T.el('feColorMatrix', { type: 'matrix', values: '0.9355 0 0 0 0.0589  0 1.0565 0 0 -0.0505  0 0 1.1584 0 -0.1267  0 0 0 1 0' }, f);
    /* 몸판 아래쪽은 물 덮개 윗선까지 서서히 사라지게(마스크) — 이음 띠가 남지 않게 */
    const om = T.world.ownerDocument.getElementById('merWaveFade'); if (om) om.remove();
    const og = T.world.ownerDocument.getElementById('merWaveFadeG'); if (og) og.remove();
    const gr = T.el('linearGradient', { id: 'merWaveFadeG', x1: 0, y1: 0, x2: 0, y2: 1 }, T.world);
    [[0, 1], [.7, 1], [.95, 0]].forEach(([o, a]) => T.el('stop', { offset: o, 'stop-color': '#fff', 'stop-opacity': a }, gr));
    const mk = T.el('mask', { id: 'merWaveFade', maskContentUnits: 'objectBoundingBox' }, T.world);
    T.el('rect', { x: 0, y: 0, width: 1, height: 1, fill: 'url(#merWaveFadeG)' }, mk);
    ws.forEach(w => { w.body.style.filter = 'url(#merWaveNight)'; w.body.setAttribute('mask', 'url(#merWaveFade)'); });
  }
  const WY = 482;   /* 마녀 동굴: 마녀 발 (조개 문 앞 모래, 뒤쪽이라 원근 0.66배) */
  const SY = 404;   /* 계단 장면: 맨 윗단 위 (기둥 밑) */
  const GF = 514;   /* 정원 바닥 (화면 아래 가장자리에 발이 잘리지 않게) */
  const SC = { steps: 1.02, garden: 1.2, deck: 1.5, witch: 0.66 };   /* 장면별 인물 확대 (모든 자세에 같은 배율, §4-1) */

  /* 배우: 자세 그림 여러 장 중 하나만 보인다. poses = { 이름: 그림 } 또는 { 이름: [그림, 높이] }
     그림 파일이 없으면 자리표시. a.look(자세, 방향) — 그림이 보는 쪽과 원하는 쪽이 다르면 뒤집는다 (앞모습은 뒤집지 않는다) */
  function mk(T, poses) {
    const looks = {}, labels = [];
    const a = T.actor(T.world, -400, FL, g => {
      Object.entries(poses).forEach(([k, v]) => {
        const [f, h0] = Array.isArray(v) ? v : [v, null], h = h0 || hOf(f), w = h * (ASP[f] || 1);
        const wrap = T.el('g', { filter: 'url(#pp)' }, g);
        if (artOK[f]) T.el('image', { href: artSrc(f), x: -w / 2, y: -h, width: w, height: h, preserveAspectRatio: 'none' }, wrap);
        else { const t = ph(T, wrap, f, w, h); if (t) labels.push(t); }
        wrap.style.display = 'none'; looks[k] = { wrap, h, w, nat: NAT[f] || 'front' };
      });
    });
    const place0 = a.place;
    a.place = (x, y) => { place0(x, y); labels.forEach(t => t.setAttribute('transform', `scale(${a.flip},1)`)); };   /* 이름표 글자는 뒤집히지 않게 */
    a.want = 'left';
    a.turn = d => { a.want = d; const n = looks[a.cur].nat; a.face(n === 'front' || n === d ? 'left' : 'right'); };
    a.look = (k, d) => {
      Object.entries(looks).forEach(([n, l]) => { l.wrap.style.display = n === k ? '' : 'none'; });
      a.cur = k; a.h = looks[k].h; a.w = looks[k].w; a.turn(d || a.want);
    };
    a.look(Object.keys(poses)[0]);
    return a;
  }
  const prop = (T, f, h) => mk(T, { a: [f, h] });
  function put(T, a, x, y, { look, to, s = 1 } = {}) {
    T.world.appendChild(a.pos); a.pos.getAnimations().forEach(n => n.cancel()); a.pos.style.display = ''; a.pos.style.opacity = '';
    a.setScale(s); if (look) a.look(look, to); else if (to) a.turn(to);
    a.place(x, y); a.body.style.transform = ''; a.body.style.filter = '';
    if (T._cover) T.world.appendChild(T._cover);   /* 물 덮개는 늘 맨 위 */
    return a;
  }
  const hide = a => { a.pos.style.display = 'none'; };
  const fadeIn = (a, ms = 450) => a.pos.animate([{ opacity: 0 }, { opacity: 1 }], ms);
  const fadeOut = async (T, a, ms = 450) => { await T.anim(a.pos, [{ opacity: 1 }, { opacity: 0 }], ms); hide(a); a.pos.style.opacity = ''; };
  const glow = (a, ms = 900) => { a.body.style.filter = 'url(#hintGlow)'; setTimeout(() => { a.body.style.filter = ''; }, ms); };
  const sleep0 = ms => new Promise(r => setTimeout(r, ms));
  const tint = (T, fill, op) => T.el('rect', { x: -60, y: -40, width: 1120, height: 660, fill, opacity: op }, T.bg);
  /* 2026-10-28 사용자 결정(§7-1 빛 예외): 해돋이 햇살 쐐기는 해(광원) 쪽이 밝고 끝으로 갈수록 투명해지는 방사형 빛(옛 단색 앰버 쐐기) */
  let rayN = 0;
  function sunWedge(T, cx, cy, deg, before) {
    const a = (deg - 90) * Math.PI / 180, a1 = a - .06, a2 = a + .06, Rr = 420, id = 'merRay' + (++rayN);
    const g = T.el('g', { opacity: 0, style: 'pointer-events:none' }, T.bg), rg = T.el('radialGradient', { id, gradientUnits: 'userSpaceOnUse', cx, cy, r: Rr }, g);
    [[0, '#FFE9B8', 1], [.45, '#F2B366', .5], [1, '#F2B366', 0]].forEach(([o, c, op]) => T.el('stop', { offset: o, 'stop-color': c, 'stop-opacity': op }, rg));
    T.el('polygon', { points: `${cx},${cy} ${cx + Math.cos(a1) * Rr},${cy + Math.sin(a1) * Rr} ${cx + Math.cos(a2) * Rr},${cy + Math.sin(a2) * Rr}`, fill: `url(#${id})` }, g);
    if (before) T.bg.insertBefore(g, before);
    return g;
  }
  const sfx = (T, name, fb) => AudioFX.sfx(name) || fb && fb();
  const popSfx = T => sfx(T, 'pop', () => T.tone([500, 800], .12, { vol: .12 }));
  const sparkleSfx = T => sfx(T, 'sparkle', () => T.tone([700, 1400], .4, { vol: .12 }));

  /* 반짝이: 종이 마름모가 퍼졌다 사라진다 */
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

  /* ---- 이 동화의 도우미 (SPEC §1) ---- */
  /* 누르기 자리: 작은 소품도 손가락으로 쉽게 누르게 투명 원을 소품 그룹 안에 둔다 (r 은 무대 단위) */
  const hit = (T, a, r) => T.el('circle', { cx: 0, cy: -a.h / 2, r, fill: '#fff', opacity: 0 }, a.pos);
  /* 거품: (x,y) 에서 작은 거품 n 개가 흔들리며 올라가 사라진다 */
  function bubblesUp(T, x, y, n = 5, rise = 160) {
    for (let i = 0; i < n; i++) {
      const b = prop(T, 'prop_bubble', 18 + (i % 3) * 8), dx = (i - n / 2) * 14;
      put(T, b, x + dx, y);
      b.pos.animate([{ transform: `translate(${x + dx}px,${y}px)`, opacity: 0 }, { opacity: 1, offset: .2 },
        { transform: `translate(${x + dx + (i % 2 ? 12 : -12)}px,${y - rise}px)`, opacity: 0 }], { duration: 1400 + i * 120, delay: i * 90, fill: 'backwards' })
        .finished.then(() => b.pos.remove(), () => b.pos.remove());
    }
  }
  /* 흔들 걸음: wobble_a / wobble_b 를 300ms 마다 번갈아 보이며 x 까지 걷고, 끝나면 stand */
  async function wobbleWalk(T, a, x, ms, y = FL) {
    let k = 0; const tm = setInterval(() => a.look(k++ % 2 ? 'wobble_b' : 'wobble_a'), 300);
    sfx(T, 'step_wood'); await a.move(x, y, ms, 'linear'); clearInterval(tm); a.look('stand');
  }
  /* 붉은 금빛 반짝: glint 5개가 (x,y) 에서 퍼졌다 사라진다 */
  function glints(T, x, y, n = 12) {   /* 5 → 12조각 (VISUAL_PLAN §4 10장) */
    for (let i = 0; i < n; i++) {
      const g = prop(T, 'prop_glint', 22 + (i % 2) * 8), a = i / n * Math.PI * 2, d = 70 + (i % 3) * 25;
      put(T, g, x, y);
      g.pos.animate([{ transform: `translate(${x}px,${y}px) scale(.3)`, opacity: 0 },
        { transform: `translate(${x + Math.cos(a) * d / 2}px,${y + Math.sin(a) * d / 4}px) scale(1.2)`, opacity: 1, offset: .4 },
        { transform: `translate(${x + Math.cos(a) * d}px,${y + Math.sin(a) * d / 2}px) scale(.4)`, opacity: 0 }], { duration: 1000, delay: i * 25, fill: 'backwards' })
        .finished.then(() => g.pos.remove(), () => g.pos.remove());
    }
  }
  /* 꽃잎 흩날림: 위에서 n 장이 팔랑팔랑 (얼굴 자리 x0~x1 은 피해 양옆에서만) */
  function petals(T, n, xs, ms = 4000) {
    for (let i = 0; i < n; i++) {
      const p = prop(T, 'layer_petal', 16 + (i % 3) * 3); p.pos.style.pointerEvents = 'none';
      const x = xs[i % xs.length] + (i * 37) % 60 - 30;
      put(T, p, x, -20);
      p.pos.animate([{ transform: `translate(${x}px,-20px) rotate(0deg)`, opacity: 0 }, { transform: `translate(${x - 30}px,200px) rotate(150deg)`, opacity: 1, offset: .4 },
        { transform: `translate(${x + 20}px,560px) rotate(320deg)`, opacity: 0 }], { duration: ms + (i % 4) * 500, delay: i * 300, fill: 'both', easing: 'ease-in-out' })
        .finished.then(() => p.pos.remove(), () => p.pos.remove());
    }
  }
  /* 잔물결 */
  function rippleAt(T, x, y) {
    const r = prop(T, 'prop_ripple', 60); put(T, r, x, y + 30);
    r.body.animate([{ transform: 'scale(.4)', opacity: 1 }, { transform: 'scale(1.5)', opacity: 0 }], 1500).finished.then(() => hide(r), () => hide(r));
  }

  async function run(T) {
    /* ---------- 배경 음악·새 효과음 (2026-11-21 ElevenLabs, sounds/CREDITS.md 'ElevenLabs') ----------
       바닷속 곡(el_little_mermaid_bgm: 하프·첼레스타·비브라폰·낮은 현)이 시작 음악(intro_magic) 뒤에 깔려 끝까지 되풀이한다. 클래식 한 토막 동안 비켜 주고, 폭풍에서 낮추고, 끝 음악에서 끈다.
       내레이션 동안 엔진이 낮추고(DUCK), 읽어 주기는 더 작게. 다른 음악(클래식·대금·노래) 동안은 dip 으로 비켜 주고, 끝 음악에서 끈다 */
    const bgmRd = () => { try { return !!T.reading(); } catch (e) { return false; } };
    try { AudioFX.preloadMusic(['el_little_mermaid_bgm']); AudioFX.preloadSfx(['el_tiger_sneak']); } catch (e) { /* 무시 */ }
    const BGM_VOL = () => (bgmRd() ? 0.19 : 0.24);
    let bgmTok = 0, bgmName = '', bgmDone = false, introDone = false;
    const bgm = (n = 'el_little_mermaid_bgm') => { if (bgmDone) return; try { bgmName = n; const tok = ++bgmTok; let k = 0; // 아직 못 불러왔으면 1초마다 다시(최대 12번)
      const go = () => { if (tok !== bgmTok) return; try { if (AudioFX.bgm(n, { vol: BGM_VOL(), fadeIn: 2.5, xfade: 2 })) return; } catch (e) { return; } if (++k < 12) setTimeout(go, 1000); }; go(); } catch (e) { /* 무시 */ } };
    const bgmFor = n => { if (!introDone || bgmDone) return; if (n !== bgmName) bgm(n); }; // 시작 음악 전에는 바꾸지 않는다(끝나면 본 곡부터)
    const bgmDip = (sec, level = 0) => { try { const h = AudioFX.bgmNow && AudioFX.bgmNow(); if (h) h.dip(sec, level); } catch (e) { /* 무시 */ } };
    const bgmUp = () => { try { const h = AudioFX.bgmNow && AudioFX.bgmNow(); if (h) h.setVol(h.vol(), 1.5); } catch (e) { /* 무시 */ } };
    const bgmOff = (f = 2) => { bgmDone = true; bgmTok++; try { AudioFX.stopBgm(f); } catch (e) { /* 무시 */ } };
    const elfx = (n, v, alt) => { try { if (bgmRd()) v *= .8; if (AudioFX.sfx(n, v)) return true; } catch (e) { /* 무시 */ } if (alt) try { alt(); } catch (e) { /* 무시 */ } return false; };
    const afterIntro = () => { if (introDone) return; introDone = true; bgm(); }; // 시작 음악이 끝나면 한 번
    { /* 엔진 가락(자장가·따라 연주) 동안 배경 음악은 비켜 준다 */
      ['playMelody', 'holdMelody', 'followMelody'].forEach(k => { const f0 = T[k]; if (typeof f0 !== 'function' || f0.__bgm) return; const f = function (...a) { bgmDip(0); const p = f0.apply(this, a); Promise.resolve(p).then(bgmUp, bgmUp); return p; }; f.__bgm = 1; T[k] = f; });
    }
    /* 시작 음악 (2026-10-28): 첫 장면 시작에 12초 깔고, 첫 장면 전환에서 끈다. 읽어 주기는 음량 .25 */
    const intro = (() => {
      let h = null, on = true;
      const stop = () => { on = false; try { h && h.stop(.8); h = null; } catch (e) { /* 무시 */ } try { afterIntro(); } catch (e) { /* 무시 */ } }; // 시작 음악이 끝나면 배경 음악
      const go = (delay = 0) => {
        const f = () => { try { if (!on) return; const o = { vol: T.reading() ? .25 : .3, loop: false, fadeIn: .5, dur: 12 }; h = AudioFX.ambient('intro_magic', o); if (!h) setTimeout(() => { try { if (on) h = AudioFX.ambient('intro_magic', o); } catch (e) { /* 무시 */ } }, 900); } catch (e) { /* 무시 */ } };
        if (delay) setTimeout(f, delay); else f();
        setTimeout(() => { try { afterIntro(); } catch (e) { /* 무시 */ } }, delay + 11000); // 시작 음악이 끝날 무렵 배경 음악
      };
      try { const sc0 = T.sceneCard; if (sc0) T.sceneCard = function (...a) { stop(); return sc0.apply(this, a); }; } catch (e) { /* 무시 */ }
      return { go, stop };
    })();
    if (T.fx) T.fx.style.pointerEvents = 'none';   // 효과 글자(pop)가 누르는 대상을 덮지 않게
    const { sleep, say, camSnap, tr } = T;
    /* 소리 큐: 놀이에서만 만화 소리, 읽어 주기에서는 장면 시작 배경 소리(낮은 볼륨·4초 이내)만 */
    const amb = (name, v = .28, d = 4) => { try { const rd = T.reading(); AudioFX.ambient(name, { vol: rd ? Math.min(v, .18) : v, dur: rd ? Math.min(d, 4) : d }); } catch (e) { /* 소리 없이 */ } };
    /* 맨 끝 축하 음악(2026-10-31 사용자 지시): Pixabay 녹음 finale_fairy(9.5초, sounds/CREDITS.md). 내레이션 동안은 엔진이 자동으로 낮춘다(ambient 덕킹). 곡 끝까지 기다렸다가 끝 처리 */
    let finaleEnd = 0;
    const finaleMusic = () => { try { bgmOff(1.5); const o = { vol: T.reading() ? .3 : .5, loop: false, fadeIn: .2, dur: 9.5 }; finaleEnd = Date.now() + 9500; if (!AudioFX.ambient('finale_fairy', o)) setTimeout(() => { try { AudioFX.ambient('finale_fairy', o); } catch (e) { /* */ } }, 900); } catch (e) { /* */ } };
    const finaleWait = () => (finaleEnd ? new Promise(r => setTimeout(r, Math.max(0, Math.min(6000, finaleEnd - Date.now() - 600)))) : Promise.resolve());
    const cue = (name, v) => { try { return AudioFX.sfx(name, T.reading() ? v * .8 : v); } catch (e) { return false; } };
    const SCENE_AMB = { night_sea: 'waves', beach: 'seagull_1', garden: 'birds_chirp_2', deck: 'waves', dawn_sea: 'waves', morning_sea: 'seagull_2' };
    const scene = key => { try { AudioFX.stopAmbient(.5); } catch (e) { /* */ } T.clear(); T._cover = null; bgImage(T, key); wideCam = [500, 280, 1]; camSnap(500, 280, 1); aim = { c: 500, z: 1 }; lastSee = null; if (SCENE_AMB[key]) amb(SCENE_AMB[key]); };
    try { AudioFX.preloadSfx(['intro_magic', 'finale_fairy', 'step_wood', 'step_grass', 'bubbles', 'sparkle', 'gulp', 'thud', 'splash', 'splash_big', 'whoosh', 'swish', 'tada', 'bell', 'doop', 'giggle_xylo', 'slide_up', 'blow_long', 'paper_down', 'pow', 'boom', 'waves', 'seagull_1', 'seagull_2', 'birds_chirp_2', 'thunder', 'whistle_down', 'ding_glock', 'pot_boil', 'shimmer', 'question', 'chime_up', 'party_horn']); } catch (e) { /* */ }
    /* 클래식 한 토막(2026-10-31 사용자 지시): sounds/sfx/classical_<곡>.mp3 18초, CREDITS.md. 내레이션 동안 엔진이 자동으로 낮춘다(ambient 덕킹). 장면이 바뀌면 이 동화의 배경 소리 정리가 같이 끈다 */
    const classical = n => { try { bgmDip(18); const o = { vol: T.reading() ? .2 : .27, loop: false, fadeIn: .6, dur: 18 }; if (!AudioFX.ambient('classical_' + n, o)) setTimeout(() => { try { AudioFX.ambient('classical_' + n, o); } catch (e) { /* 무시 */ } }, 900); } catch (e) { /* 무시 */ } };
    try { AudioFX.preloadSfx(['classical_aquarium', 'classical_clair_de_lune_piano']); } catch (e) { /* 무시 */ }
    /* 세로 화면(2026-12-08 사용자 결정 '가로 자리 그대로 + 부드러운 시점 이동'): 인물·소품은 가로와 같은 좌표에 둔다
       (예전 세로 전용 좌표 X(가로, 세로)·읽어 주기 PX(가운데로 0.6배 모으기)는 없앴다 — 엉뚱한 이동·겹침·배경과 어긋남의 원인).
       세로에서 보이는 무대 폭(T.viewWidth(): 폰 약 450~500, 아이패드 약 780)만큼만 보이므로 장면 시작과 사건이 바뀔 때마다 카메라를 그쪽으로
       0.7~1.5초에 옮긴다(see). 가로(meet)에서는 아무것도 하지 않는다(가로 모습 그대로). 본보기: tales/elves_shoemaker·fox_crane 의 see */
    const P = () => T.viewWidth() < 990;
    const X = (l, p) => (P() ? p : l);   // 세로 전용으로 다시 짠 고르기(8장 바다·땅 친구 카드)만 쓴다
    const RD = T.reading();
    const QS = (() => { try { return new URLSearchParams(location.search); } catch (e) { return new URLSearchParams(''); } })();
    const VPAD = 6;
    let CAST = [];   // 반 걸림 검사 대상(배우를 만든 뒤 채운다)
    let aim = { c: 500, z: 1 };   // 세로에서 카메라가 향하는 곳(이동 중이어도 도착 자리)
    const shown = a => !!(a && a.pos && a.pos.isConnected && a.pos.style.display !== 'none');
    const actorSpan = a => { const hw = (a.w || 80) * (a.scale || 1) / 2 + 3 + (a.padX || 0); return [a.x - hw, a.x + hw]; };   // 그림 상자 폭(누름 원은 빼고) + 그림자 여유 3
    const spanOf = (it, other = false) => {
      if (Array.isArray(it)) return it;
      if (typeof it === 'number') return [it - 14, it + 14];
      if (it && it.body && it.pos) { if (!shown(it) || (other && +getComputedStyle(it.pos).opacity < .05)) return null; return actorSpan(it); }
      return null;
    };
    const union = list => list.map(it => spanOf(it)).filter(Boolean).reduce((u, s) => (u ? [Math.min(u[0], s[0]), Math.max(u[1], s[1])] : [s[0], s[1]]), null);
    /* 배우 a 가 x 에 섰을 때의 폭(걸어가는 중인 인물은 도착 자리로 잰다) */
    const at = (a, x) => { const hw = (a.w || 80) * (a.scale || 1) / 2; return [x - hw, x + hw]; };
    let lastSee = null;
    /* see(꼭, 되도록, 시간, o): '꼭'이 모두 화면 안에 들어오게 하고 남는 폭은 '되도록' 쪽으로 기울인다. 옆으로만 옮긴다(o.z 기본 1, 전체 축소 없음).
       그 자리에 다른 인물이 반만 걸리면 다 넣거나 다 빼도록 조금 민다. 확대 그대로 밀어서는 안 될 때만 1.02~1.08 배로 아주 조금 당겨 본다.
       o.skip: 반 걸림 검사에서 뺄 인물(언니들처럼 화면 폭보다 넓어 일부만 보여도 되는 무리), o.y: 카메라 높이(확대 장면) */
    function seeAt(must, want, o, z) {
      const W = T.viewWidth() / z, hw = W / 2, M = union(must);
      if (!M) return { c: 500, bad: false };
      const lo = Math.max(hw, M[1] - hw + VPAD), hi = Math.min(1000 - hw, M[0] + hw - VPAD);
      if (lo > hi) return { c: Math.min(Math.max((M[0] + M[1]) / 2, hw), 1000 - hw), bad: true };
      const U = want ? union([...must, ...want]) : M;
      let c = Math.min(Math.max((U[0] + U[1]) / 2, lo), hi);
      /* 반 걸림을 꼭 피할 인물(hard)과, 화면보다 넓거나 o.skip 으로 넘긴 인물(soft: 언니들 무리 등 — 실오라기처럼 조금만 걸리는 것만 피한다) */
      const rest = CAST.filter(a => !must.includes(a)), wide = sp => sp[1] - sp[0] > W * .9;
      const isSoft = a => a.soft || (o.skip || []).includes(a);
      const others = rest.filter(a => !isSoft(a)).map(a => spanOf(a, true)).filter(sp => sp && !wide(sp));
      const soft = rest.map(a => (isSoft(a) || (spanOf(a, true) && wide(spanOf(a, true)))) ? spanOf(a, true) : null).filter(Boolean);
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
      const bad = others.some(sp => isPart(sp, c));
      /* soft: 35% 안 되게 걸리면 다 빼 보고(반 걸림이 새로 생기지 않을 때), 못 빼면 더 많이 보이는 쪽 끝으로 */
      for (const [l, r] of soft) {
        const vis = cc => Math.max(0, Math.min(r, cc + hw) - Math.max(l, cc - hw)) / Math.max(1, r - l);
        const v = vis(c);
        if (!(v > 0 && v < .35)) continue;
        const out = [l - hw - 2, r + hw + 2].filter(v2 => v2 >= lo && v2 <= hi && !others.some(sp => isPart(sp, v2)));
        if (out.length) { c = out.sort((a, b) => Math.abs(a - c) - Math.abs(b - c))[0]; continue; }
        const ends = [lo, hi].filter(v2 => !others.some(sp => isPart(sp, v2)) || bad).sort((a, b) => vis(b) - vis(a));
        if (ends.length && vis(ends[0]) > v) c = ends[0];
      }
      return { c, bad: bad || others.some(sp => isPart(sp, c)) };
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
      const { c, z } = seeCZ(must, want, o), y = o.y || 280;
      aim = { c, z };
      if (QS.get('camlog')) (window.__fcCam = window.__fcCam || []).push({ c: Math.round(c), z, W: Math.round(T.viewWidth()), must: union(must), want: want && union(want) });   // 검수용(?camlog=1)
      /* 앞 이동이 아직 도는 중이면 지금 보이는 자리에서 멈추고 거기서 이어 간다 */
      if (camBusy) { try { const cam = document.getElementById('cam'), m = new DOMMatrix(getComputedStyle(cam).transform); cam.getAnimations().forEach(a => a.cancel()); if (m.a > 0) T.camSnap((500 - m.e) / m.a, (280 - m.f) / m.a, m.a); } catch (e) { /* 무시 */ } }
      if (!dur || (RD && document.hidden) || T.readInstant()) { T.camSnap(c, y, z); return Promise.resolve(); }
      camBusy++;
      return T.camTo(c, y, z, dur).finally(() => { camBusy--; });
    };
    /* 화면을 돌리면: 세로가 되면 마지막 시점으로, 가로가 되면 원래 가로 화면으로 */
    let wideCam = [500, 280, 1];   // 가로 화면에서 그 장면의 카메라(2·5장은 1.3배 확대)
    const wideSnap = (x, y, z) => { wideCam = [x, y, z]; if (!P()) T.camSnap(x, y, z); };
    try { matchMedia('(orientation: portrait)').addEventListener('change', () => setTimeout(() => { if (P()) { if (lastSee) { const v = seeCZ(...lastSee); aim = v; T.camSnap(v.c, (lastSee[2] || {}).y || 280, v.z); } } else T.camSnap(...wideCam); }, 120)); } catch (e) { /* 무시 */ }
    /* 지금 시점에서 list 가 보이는 몫(0~1) */
    const seenPart = list => { const U = union(list); if (!U || U[1] <= U[0]) return 1; const hw = T.viewWidth() / aim.z / 2; return Math.max(0, Math.min(U[1], aim.c + hw) - Math.max(U[0], aim.c - hw)) / (U[1] - U[0]); };
    /* 세로: 효과 글자(풍덩!, 흔들흔들 등)가 보이는 폭 밖에 뜨지 않게 x 를 안으로 당긴다. 가로는 그대로 */
    const popX = (x, m = 64) => { if (!P()) return x; const hw = T.viewWidth() / aim.z / 2; return Math.max(aim.c - hw + m, Math.min(aim.c + hw - m, x)); };
    const pop = (x, y, t) => T.pop(popX(x), y, t);
    /* 세로: 꽃잎·불꽃처럼 화면 어디에 떠도 되는 효과는 지금 보이는 폭 안 자리로(가로는 원래 자리) */
    const vx = (x, base = 500, k = .55) => (P() ? aim.c + (x - base) * k : x);
    /* 2장 불꽃 7발(가로 x 230~300 왼쪽 둘, 610~870 오른쪽 다섯 — 뱃머리 왕자 얼굴 430~530 은 피한다): 세로는 지금 보이는 하늘에서 같은 규칙으로 왕자 얼굴 양옆에 */
    const fwMap = x => { if (!P()) return x; const px = prince.x, hw = T.viewWidth() / aim.z / 2, L0 = aim.c - hw + 40, R0 = aim.c + hw - 40; if (x - 20 >= L0 && x + 20 <= R0) return x;   /* 가로 자리가 보이면 그대로(아이패드 세로) */ const v = x < 450 ? px - 200 + (x - 230) / 70 * 100 : px + 100 + (x - 610) / 260 * 130; return Math.max(L0, Math.min(R0, v)); };
    /* 세로: 말하는 인물이 화면 밖이면(2026-12-08 지시) 대사가 시작될 때 그쪽으로. 직전 시점의 '꼭'은 되도록 함께 */
    const speakSee = a => {
      try {
        const cp = document.getElementById('cutPanel');
        if (!P() || !a || !shown(a) || (cp && !cp.hidden) || seenPart([a]) >= .85) return;
        see([a], lastSee ? lastSee[0].filter(x => x !== a) : null, 900, { ...(lastSee ? lastSee[2] : {}) });
      } catch (e) { /* 무시 */ }
    };

    /* 그림 파일 미리 받기: 있으면 쓰고(artOK/bgOK), 없으면 자리표시. 있는 그림은 실제 비율을 읽어 ASP 를 덮어쓴다 */
    const loads = [];
    BGS.forEach(k => loads.push(T.preload(bgSrc(k)).then(ok => { bgOK[k] = ok; })));
    Object.keys(ASP).forEach(k => { const pr = T.preload(artSrc(k)); loads.push(pr.then(ok => { artOK[k] = ok; if (ok && pr.img && pr.img.naturalHeight) ASP[k] = pr.img.naturalWidth / pr.img.naturalHeight; })); });
    await Promise.race([Promise.all(loads), new Promise(r => setTimeout(r, 4000))]);   // 진짜 4초: 검증 화면 건너뛰기(skipto)의 빠른 sleep(15ms)에 지면 그림이 덜 받아져 이름표 상자로 나온다(unicorn 과 같은 처리, 2026-10-28)

    /* ---- 배우 ---- */
    const mer = mk(T, { swim: 'mer_swim', garden: 'mer_garden', peek: 'mer_peek', hide: 'mer_hide', hold: 'mer_hold', worry: 'mer_worry', resolve: 'mer_resolve',
      sit_tail: 'mer_sit_tail', stand: 'mer_stand', wobble_a: 'mer_wobble_a', wobble_b: 'mer_wobble_b', dance: 'mer_dance', sad: 'mer_sad', shake: 'mer_shake',
      throw: 'mer_throw', bubble: 'mer_bubble' });
    const sisters = mk(T, { long: 'sisters_long', short: 'sisters_short' });
    const king = mk(T, { a: 'king' });
    const granny = mk(T, { talk: 'granny_talk', hand: 'granny_hand' });
    const prince = mk(T, { stand: 'prince_stand', float: 'prince_float', lie: 'prince_lie', wake: 'prince_wake', dance: 'prince_dance', sleep: 'prince_sleep' });
    const witch = mk(T, { stand: 'witch_stand', hand: 'witch_hand' });
    const lady = mk(T, { stand: 'lady_stand', wed: 'lady_wed', sleep: 'lady_sleep' });
    const gulls = [prop(T, 'gull', 60), prop(T, 'gull', 60)];
    const fish = ['fish_a', 'fish_b', 'fish_c'].map(f => prop(T, f, 36));
    const ship = mk(T, { lantern: ['prop_ship_lantern', 330], tilt: ['prop_ship_tilt', 330], flower: ['prop_ship_flower', 330] });
    const SHIP_W = 330 * ASP.prop_ship_lantern, DECK_DY = -330 * .30 /* 갑판 높이: SPEC 은 .42 였으나 왕자 머리가 무대 위로 잘려 .30 으로 — 그림이 나오면 갑판선에 맞춰 보정 */, BOW_DX = -SHIP_W * .30;
    const fw = ['prop_fw_a', 'prop_fw_b', 'prop_fw_c'].map(f => prop(T, f, 120));
    const stone = prop(T, 'prop_stone', 48), wood = prop(T, 'prop_wood', 44), anchor = prop(T, 'prop_anchor', 80), bottle = prop(T, 'prop_bottle_cork', 70);
    const cauldron = mk(T, { dim: ['prop_cauldron_dim', 150], glow: ['prop_cauldron_glow', 172] });
    const potion = mk(T, { empty: ['prop_potion_empty', 44], full: ['prop_potion_full', 44] });
    const shell = prop(T, 'prop_shell_pearl', 64);
    const dagger = prop(T, 'prop_dagger', 18), rock = prop(T, 'prop_rock', 120);
    const clouds = [prop(T, 'prop_cloud_dark', 160), prop(T, 'prop_cloud_dark', 160)];
    const wave = prop(T, 'prop_wave', 110), waves = [prop(T, 'prop_wave_big', 180), prop(T, 'prop_wave_big', 180)];
    const sun = prop(T, 'prop_sun', 120), wind = [prop(T, 'prop_wind', 90), prop(T, 'prop_wind', 90)];
    const ALL = [mer, sisters, king, granny, prince, witch, lady, ...gulls, ...fish, ship, ...fw, stone, wood, anchor, bottle, cauldron, potion, shell, dagger, rock,
      ...clouds, wave, ...waves, sun, ...wind];
    ALL.forEach(hide);
    /* ---- 층 소품 (VISUAL_PLAN §4): 누름을 받지 않는다. 같은 소품은 어느 장면이든 같은 높이 ---- */
    const D = (f, h) => { const a = prop(T, 'layer_' + f, h); a.pos.style.pointerEvents = 'none'; return a; };
    const L = { coralA: D('coral_front_a', 160), coralB: D('coral_front_b', 160), kelp: D('kelp_front', 220), school: D('fish_school', 90), anemone: D('anemone', 90),
      jellyA: D('jelly_a', 110), jellyB: D('jelly_b', 110), rose: [D('rosebush', 140), D('rosebush', 140)], topiary: D('topiary', 200), arch: D('flower_arch', 300),
      bunting: D('bunting', 70) };
    Object.values(L).flat().forEach(hide);
    const fwD = [prop(T, 'layer_fw_d', 120), prop(T, 'layer_fw_d', 120)], fwE = prop(T, 'layer_fw_e', 120), fwA2 = prop(T, 'prop_fw_a', 120);
    [...fwD, fwE, fwA2].forEach(hide);
    const front = (...as) => { as.forEach(a => { if (a.pos.style.display !== 'none') T.world.appendChild(a.pos); }); if (T._cover) T.world.appendChild(T._cover); };
    /* 바다 밑 궁전(1·2앞·5장): 물고기 떼·말미잘(중간) → 배우 → 산호 둘·다시마(앞) */
    const palaceBack = () => {
      put(T, L.school, 820, 150); L.school.pos.animate([{ translate: '-40px 0' }, { translate: '40px 0' }], { duration: 6000, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
      put(T, L.anemone, 60, 512);
    };
    const palaceFront = () => { put(T, L.coralA, 40, 548); put(T, L.coralB, 1035, 548, { to: 'right' }); put(T, L.kelp, 975, 560);   /* 할머니(880) 꼬리를 덮지 않게 오른쪽 끝으로 */ front(L.coralA, L.coralB, L.kelp); };
    const waveS = () => 1100 / (110 * ASP.prop_wave);
    T.faceArt({ granny: '../../assets/v3w/mer_granny_face.webp', lady: '../../assets/v3w/mer_lady_face.webp', mer: '../../assets/v3w/mer_mer_face.webp', prince: '../../assets/v3w/mer_prince_face.webp', witch: '../../assets/v3w/mer_witch_face.webp', sisa: '../../assets/v3w/mer_sisa_face.webp', sisb: '../../assets/v3w/mer_sisb_face.webp', sisc: '../../assets/v3w/mer_sisc_face.webp', sisd: '../../assets/v3w/mer_sisd_face.webp', sise: '../../assets/v3w/mer_sise_face.webp' }); // 말풍선 얼굴 전용 그림(2026-11-22): 첫 그림이 얼굴이 아니거나 무대에 없을 때도 같은 얼굴
    /* 대사 연출(2026-12-08): 말하는 인물 확대(director 카메라)는 세로에서 시점 이동(see)과 싸워 인물이 잘리므로(점검: 할머니·공주·인어공주 반만 보임, 왕자 머리 잘림)
       카메라를 넘겨받아, 말하는 인물이 화면 밖일 때만 see 로 옮긴다. 가로에서는 director 가 원래 카메라를 움직이지 않았으므로(얼굴 띄우기만) 그대로다 */
    const DCAST = { mer, granny, prince, lady, witch };
    let spkRole = null;
    T.director({ cast: DCAST, noFace: ['mer', 'granny', 'prince', 'lady', 'witch'],
      listener: r => { spkRole = r; return null; },
      camTo: () => { const a = DCAST[spkRole]; setTimeout(() => speakSee(a), 0); return Promise.resolve(); } });
    CAST = [mer, sisters, king, granny, prince, witch, lady, ...gulls, ...fish, shell, cauldron];
    gulls.forEach(g => { g.padX = 32; });   // 갈매기는 제자리에서 좌우 30 씩 날갯짓하며 오간다
    fish.forEach(f => { f.padX = 26; });    // 1장 물고기는 좌우 24 씩 오간다
    sisters.soft = true;   // 언니 다섯 무리(폭 415~524)는 폰 화면 폭과 비슷해 늘 다 넣거나 다 뺄 수 없다 → 조금만 걸릴 때만 뺀다
    /* 3장: 인어공주가 왕자 머리를 받쳐 함께 60 옆으로 가는 자리를 미리 본다(인어공주 전체는 꼭, 왕자는 발끝 조금 빼고 꼭 — 둘을 합치면 폰 화면 폭과 같다) */
    const rescueSee = HOLD_DX => { const mx = prince.x - HOLD_DX + 60, hw = mer.w / 2, P1 = at(prince, prince.x + 60); return see([[mx - hw, mx + hw], [P1[0], P1[1] - 16]], [P1], 1200, { skip: [mer, prince] }); };
    /* 10장: 언니가 단검을 내미는 자리 — 가로는 맨 왼쪽 언니, 세로는 화면에 보이는 가장 왼쪽 언니(넓은 언니들 무리의 왼쪽 끝은 화면 밖이다) */
    const daggerX0 = () => { const x0 = sisters.x - sisters.w * .40; if (!P()) return x0; const L0 = aim.c - T.viewWidth() / aim.z / 2; return Math.min(sisters.x + sisters.w * .3, Math.max(x0, L0 + 40)); };
    const drift = (a, dx, dy, ms) => a.pos.animate([{ translate: '0 0' }, { translate: `${dx}px ${dy}px` }], { duration: ms, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
    const bob = (a, px, ms, n = Infinity) => a.pos.animate([{ translate: '0 0' }, { translate: `0 ${px}px` }, { translate: '0 0' }], { duration: ms, iterations: n, easing: 'ease-in-out' });

    /* ===== 읽어 주기 (docs/READ_MODE.md): 조작·배움 놀이 없이 같은 그림으로 읽어 준다. 놀이판 흐름은 아래 그대로 ===== */
    /* 폭풍 장면은 배경 음악을 낮춰 천둥·파도 소리가 들리게, 다음 장면에서 되돌린다 */
    let stormOn = false; const stormBgm = on => { if (on === stormOn) return; stormOn = on; if (on) bgmDip(0, .3); else bgmUp(); };
    if (T.reading()) intro.go(300); // 시작 음악 (읽어 주기)
    if (T.reading()) {
      let sn = 0;                       /* 몇 번째 장면(set 을 부른 횟수). 같은 배경이 두 번 나와도 구분 */
      let frontList = [], bobAnim = null;
      const inst = () => T.readInstant();
      /* 세로 시점(2026-12-08): 대본 좌표는 가로 그대로 쓰고(예전 PX 가운데로 모으기·CAMP 장면별 고정 카메라는 없앴다),
         장면 차리기 끝(cam 동사)에 RSTART, 줄마다(장면 안 몇 번째 줄) RLINE 으로 사건 쪽에 시점을 옮긴다. 한국어·영어 대본은 줄 수와 동사가 같다 */
      const RSTART = {
        1: () => see([mer, [mer.x - 110, mer.x]], [sisters], 0),
        2: () => see([mer, prince], [ship], 0),
        3: () => see([[300, 700]], [ship], 0),
        4: () => see([mer, prince], null, 0),
        5: () => see([mer, granny], null, 0, { z: 1.3, y: 330 }),
        6: () => see([at(mer, 290), cauldron], null, 0),
        7: () => see([mer], null, 0),
        8: () => see([prince], [mer], 0),
        9: () => see([prince, lady], [mer], 0),
        10: () => see([mer], [sisters], 0, { skip: [sisters] }),   // 인어공주는 온전히, 화면보다 넓은 언니들 무리는 오른쪽 넷쯤
        11: () => see([mer, prince], [lady], 0),
      };
      const RLINE = {
        1: { 1: () => see([king, granny]), 3: () => see([mer, [mer.x - 110, mer.x]], [sisters]) },
        4: { 3: () => see([prince, at(lady, 720)], [mer]), 6: () => see([mer], [prince]) },
        6: { 3: () => see([witch], [mer]), 6: () => see([mer], [cauldron]), 7: () => see([cauldron, witch], [mer]), 8: () => see([mer], [cauldron]) },
        7: { 4: () => see([mer, prince]) },
        8: { 1: () => see([mer], [prince]), 2: () => see([prince], [mer]), 4: () => see([mer, prince]) },
        9: { 1: () => see([mer, prince], [lady]), 2: () => see([prince, lady]), 6: () => see([mer, prince], [lady]) },
        10: { 6: () => see([mer, prince, lady]), 9: () => see([mer, sun]) },
      };
      let rLine = -1;
      { const say0 = T.say; T.say = function (...a) { rLine++; if (P()) { const f = (RLINE[sn] || {})[rLine]; if (f) try { f(); } catch (e) { /* 무시 */ } } return say0.apply(this, a); }; }
      const refront = () => { front(...frontList); };
      const NAMES = { mer, sisters, king, granny, prince, witch, lady };
      const SCN = { 6: { witch: .66 }, 7: { _: SC.steps }, 8: { _: 1.2 }, 9: { _: 1.5 } };
      /* 대본 좌표는 놀이판과 바닥선·수면선이 달라서, 장면마다 놀이판 자리로 맞춘다 */
      const place = (nm, x, y) => {
        const sc = SCN[sn]; let s = sc ? (sc[nm] != null ? sc[nm] : (sc._ != null ? sc._ : 1)) : 1;
        let xx = x, yy = y;
        if (sn === 6 && nm === 'witch') yy = WY; if (sn === 7) yy = SY; if (sn === 8) yy = GF;
        if (sn === 2) { if (nm === 'ship') { xx = 640; yy = WATER + 28; } if (nm === 'prince') { xx = ship.x + BOW_DX; yy = ship.y + DECK_DY; } if (nm === 'mer') { xx = 330; yy = WATER + 12; } }
        if (sn === 3) { if (nm === 'ship') { xx = 620; yy = WATER + 40; } if (nm === 'mer') yy = WATER + 12; }
        if (sn === 4) { if (nm === 'mer') xx = 360; if (nm === 'prince') xx = 580; }
        if (sn === 10) {
          if (nm === 'ship') { xx = 720; yy = WATER + 46; }
          if (nm === 'prince') { xx = ship.x + 40; yy = ship.y + DECK_DY; }
          if (nm === 'lady') { xx = ship.x + 150; yy = ship.y + DECK_DY; }
          if (nm === 'mer') { xx = ship.x + BOW_DX; yy = ship.y + DECK_DY; }
          if (nm === 'sisters') { xx = 250; yy = WATER + 90; }
        }
        if (sn === 11) {
          if (nm === 'ship') { xx = 640; yy = WATER11 + 28; }
          if (nm === 'prince') { xx = ship.x - SHIP_W * .10; yy = ship.y + DECK_DY; }
          if (nm === 'lady') { xx = ship.x + 60; yy = ship.y + DECK_DY; }
          if (nm === 'mer') { xx = 340; yy = 300; }
        }
        return [xx, yy, s];
      };
      const hideLayers = () => { [...ALL, ...Object.values(L).flat(), ...fwD, fwE, fwA2].forEach(hide); };
      const rWaveCover = (key) => waterCover(T, key, key === 'dawn_sea' ? WATER + 38 : WATER + 20);
      const Y = y => (sn === 7 ? SY : sn === 8 ? GF : +y);
      const R = {
        set: key => {
          sn++; rLine = -1; frontList = []; hideLayers(); scene(key); T._cover = null;
          if (key === 'palace') {
            palaceBack(); put(T, L.coralA, 40, 548); put(T, L.coralB, 1035, 548, { to: 'right' }); put(T, L.kelp, 975, 560);
            frontList = [L.coralA, L.coralB, L.kelp];
          } else if (key === 'witch') {
            put(T, L.jellyA, 150, 130); put(T, L.jellyB, 880, 200);
            [L.jellyA, L.jellyB].forEach((j, i) => j.pos.animate([{ translate: '0 -14px' }, { translate: '0 14px' }], { duration: 3200, delay: i * 900, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' }));
            put(T, L.coralB, 30, 552); frontList = [L.coralB];
          } else if (key === 'garden') {
            put(T, L.arch, 960, GF); put(T, L.topiary, 70, GF);
            put(T, L.rose[0], 40, 560); put(T, L.rose[1], 975, 560, { to: 'right' }); frontList = [...L.rose];
          } else if (key === 'deck') {
            put(T, L.arch, 565, 520);
          } else if (key === 'beach') {
            put(T, rock, 400, 522); frontList = [rock];
          }
        },
        tint: arg => { const [c, op] = arg.split(','); tint(T, c, +op); },
        cam: arg => {
          const [x, y, z] = arg.split(',');
          const zz = +z;
          wideCam = [+x, +y, zz];
          if (P()) {   // 세로: 대본 카메라 대신 그 장면 인물 쪽으로(확대 장면은 같은 배율로 두 인물을)
            if (zz > 1.1) return see([mer, granny], null, inst() ? 0 : 900, { z: zz, y: +y });
            if (inst() && RSTART[sn]) return RSTART[sn]();
            return;
          }
          if (inst()) camSnap(+x, +y, zz); else T.camTo(+x, +y, zz, 700);
        },
        follow: () => { /* 가로는 대본 follow 가 원래 아무것도 하지 않았다. 세로 시점은 RLINE 이 맡는다 */ },
        confetti: () => { T.confetti(); },
        finale: () => { finaleMusic(); },   // 맨 끝 축하 음악(2026-10-31 사용자 지시)
        fx: name => {
          if (name === 'slide_up' && cue('chime_up', .7)) return;          // 놀이판과 같게: 거품이 됨은 chime_up
          if (name === 'sparkle' && cue('ding_glock', .8)) return;          // 왕자 깨어남은 딩
          sfx(T, name, name === 'tada' ? () => sparkleSfx(T) : name === 'sparkle' ? () => sparkleSfx(T) : null);
        },
        pop: (...a) => { const [x, y, ...t] = a.join(':').split(','); pop(+x, +y, tr(t.join(','))); },
        glow: nm => { glow(NAMES[nm]); },
        bubbles: arg => { const [x, y, n] = arg.split(','); bubblesUp(T, +x, +y, +n, 140); },
        sparkle: arg => { const [x, y] = arg.split(','); sparkle(T, +x, +y, 110, 14); },
        water: (op, a) => { const [key] = String(a).split(','); rWaveCover(key); refront(); },
        fish: () => {
          const fxs = [120, 640, 760], fys = [380, 200, 430];
          fish.forEach((f, i) => { put(T, f, fxs[i], fys[i], { to: i % 2 ? 'left' : 'right' }); drift(f, 24 * (i % 2 ? -1 : 1), 12, 3000 + i * 500); });
          refront();
        },
        gulls: () => {
          put(T, gulls[0], 150, 120); put(T, gulls[1], 820, 90);
          gulls.forEach((g, i) => g.pos.animate([{ translate: '-30px 0' }, { translate: '30px -10px' }], { duration: 4000, iterations: Infinity, direction: 'alternate', delay: i * 700 }));
        },
        sun: () => { put(T, sun, 820, WATER + 70); T.bg.appendChild(sun.pos); },
        shell: (op, xy) => { const [x, y] = xy.split(','); put(T, shell, +x, +y); },
        cauldron: (op, xy) => {
          if (op === 'at') { const [x, y] = xy.split(','); put(T, cauldron, +x, +y, { look: 'dim', s: .85 }); refront(); return; }
          cauldron.look('glow'); cue('pot_boil', .7) || sfx(T, 'bubbles');
          put(T, potion, cauldron.x + 44, cauldron.y - 150, { look: 'empty' }); fadeIn(potion, 400);
          sleep(600).then(() => { potion.look('full'); glow(potion, 1000); sfx(T, 'sparkle'); });
        },
        pearl: async () => {
          const pearl = T.el('image', { href: AS + 'mer_pearl.webp', x: -10, y: -10 * 600 / 596, width: 20, height: 20 * 600 / 596, preserveAspectRatio: 'none' }, T.world);   /* 목소리 진주 그림 (2026-10-29) */
          const mx = mer.x + mer.w * .28, my = mer.y - mer.h * .70;
          potion.move(mer.x + 36, mer.y - 120, 1200).then(() => hide(potion), () => hide(potion));
          await T.anim(pearl, [{ transform: `translate(${mx}px,${my}px)` }, { transform: `translate(${mx + 90}px,${my - 120}px)` }], { duration: 500, easing: 'ease-out' });
          see([shell, cauldron], null, 800);   // 세로: 진주가 날아가 앉는 조개 쪽으로(다음 줄에서 인어공주에게 돌아온다)
          await T.anim(pearl, [{ transform: `translate(${mx + 90}px,${my - 120}px)` }, { transform: `translate(${shell.x}px,${shell.y - 30}px)` }], { duration: 700, easing: 'ease-in' });
          sfx(T, 'sparkle'); pearl.remove(); glow(shell, 1200); mer.look('worry', 'right'); mer.wiggle(2, 600);
        },
        potion: async () => {
          put(T, potion, mer.x + 34 * SC.steps, mer.y - 118 * SC.steps, { look: 'full', s: SC.steps });
          await potion.move(mer.x + 22 * SC.steps, mer.y - 150 * SC.steps, 500); sfx(T, 'gulp', () => popSfx(T)); hide(potion);
        },
        ship: (op, xy, look) => {
          if (op === 'at') {
            const [x, y] = xy.split(',');
            const o = place('ship', +x, +y); put(T, ship, o[0], o[1], { look });
            if (sn === 2) ship.pos.animate([{ translate: '0 0' }, { translate: '0 3px' }, { translate: '0 0' }], { duration: 2600, iterations: Infinity });
            return;
          }
          if (sn === 2) { ship.wiggle(2, 700); return; }
          T.shake(); cue('thunder', .5) || sfx(T, 'thud'); return ship.wiggle(4, 900);
        },
        storm: () => {
          put(T, clouds[0], 300, 150); put(T, clouds[1], 760, 120);
          T.bg.appendChild(clouds[0].pos); T.bg.appendChild(clouds[1].pos);
          put(T, waves[0], 420, WATER + 95); put(T, waves[1], 850, WATER + 105); stormWaves(T, waves);
          { const c = waterCover(T, 'night_sea', WATER + 88); if (c) T.el('rect', { x: -60, y: -40, width: 1120, height: 660, fill: '#1F2A56', opacity: .35 }, c); }
          waves.forEach((w, i) => w.pos.animate([{ translate: '-25px 0' }, { translate: '25px -8px' }], { duration: 2000, iterations: Infinity, direction: 'alternate', delay: i * 400 }));
        },
        fireworks: () => {
          const burst = async (f, x, y, h, snd, word) => {
            put(T, f, x, y + h / 2); f.setScale(h / 120);
            if (snd) sfx(T, snd); if (word) pop(x + 60, y - h / 2, tr('펑!'));
            f.body.animate([{ transform: 'scale(.2)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], 500);
            await sleep(1800); await T.anim(f.pos, [{ opacity: 1 }, { opacity: 0 }], 400).catch(() => {}); hide(f);
          };
          const FWC = { prop_fw_a: '#F2C94E', prop_fw_b: '#E8A0B8', prop_fw_c: '#8FC1E3', layer_fw_d: '#EBD08A', layer_fw_e: '#F2A7B5' };
          const reflect = (x, c) => [-30, 25].forEach((dx, i) => {
            const e = T.el('ellipse', { cx: x + dx, cy: WATER + 30 + i * 22, rx: 26, ry: 5, fill: c, opacity: 0 }, T._cover || T.world); e.style.pointerEvents = 'none';
            e.animate([{ opacity: 0 }, { opacity: .6 }, { opacity: 0 }], { duration: 900, delay: 200 }).finished.then(() => e.remove(), () => e.remove());
          });
          const fwx = fwMap;   // 세로: 지금 보이는 하늘 안, 왕자 얼굴 양옆으로(가로는 그대로)
          const SHOW = [[fw[0], 640, 100, 'pow', true], [fw[1], 780, 70], [fw[2], 300, 130], [fwD[0], 700, 160, 'boom'], [fwE, 230, 70], [fwD[1], 870, 130], [fwA2, 610, 60, 'pow', true]];
          const GAPS = [700, 700, 600, 600, 500, 500];
          (async () => {
            for (let i = 0; i < SHOW.length; i++) {
              const [f, x, y, snd, word] = SHOW[i], key = f === fwA2 ? 'prop_fw_a' : f === fwE ? 'layer_fw_e' : fwD.includes(f) ? 'layer_fw_d' : ['prop_fw_a', 'prop_fw_b', 'prop_fw_c'][fw.indexOf(f)];
              burst(f, fwx(x), y, 120, snd || null, word); reflect(fwx(x), FWC[key]);
              if (i < GAPS.length) await sleep(GAPS[i]);
            }
          })();
          bob(mer, -3, 600, 3);
        },
        dance: async () => {
          for (let i = 0; i < 2; i++) {
            await Promise.all([mer.move(mer.x - 30, GF, 600), prince.move(prince.x - 30, GF, 600)]);
            await Promise.all([mer.move(mer.x + 30, GF, 600), prince.move(prince.x + 30, GF, 600)]);
            if (!i) pop(mer.x, GF - 250 * SC.garden, tr('흔들흔들'));
          }
        },
        dagger: async op => {
          if (op === 'give') {
            if (dagger.pos.style.display === 'none') { put(T, dagger, daggerX0(), WATER - 12); fadeIn(dagger, 300); }
            dagger.body.style.rotate = '-90deg'; await dagger.move(mer.x + 33, mer.y - mer.h * .13, 900); return;   /* 칼집째 세워 두 손 높이에(놀이와 같게) */
          }
          dagger.body.style.rotate = '';
          const SP = [430, WATER + 40];
          await dagger.move(mer.x - 120, mer.y - 260, 450, 'ease-out');
          await dagger.move(SP[0], SP[1], 650, 'ease-in'); hide(dagger);
          sfx(T, 'splash'); rippleAt(T, SP[0], WATER + 20); glints(T, SP[0], WATER + 10);
          sun.move(820, WATER - 40, 2500, 'ease-out');
          [-60, -30, 0, 30, 60].forEach((deg, i) => {
            const w = sunWedge(T, 820, WATER - 40, deg, sun.pos);
            w.animate([{ opacity: 0 }, { opacity: .4 }], { duration: 2500, delay: i * 120, fill: 'forwards' });
          });
          const warm = tint(T, '#F2B366', 0); T.anim(warm, [{ opacity: 0 }, { opacity: .18 }], 2500).catch(() => {}); warm.setAttribute('opacity', .18);
          if (T._cover) { const w2 = T.el('rect', { x: -60, y: -40, width: 1120, height: 660, fill: '#F2B366', opacity: .18 }, T._cover); T.anim(w2, [{ opacity: 0 }, { opacity: .18 }], 2500).catch(() => {}); }
          sfx(T, 'sparkle');
        },
        wind: () => {
          sfx(T, 'blow_long', () => sfx(T, 'whoosh'));
          [[wind[0], mer.x + 70, 220, ship.x + 150, 200, 1400], [wind[1], mer.x + 50, 300, ship.x + 120, 280, 1600]].forEach(async ([w, x0, y0, x1, y1, ms]) => {
            put(T, w, x0, y0); fadeIn(w, 300);
            await w.move(x1, y1, ms, 'ease-in-out'); await fadeOut(T, w, 300);
          });
          ship.body.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.05)' }, { transform: 'scale(1)' }], 900);
          ship.hop(10, 600); ship.move(ship.x - 60, ship.y, 1800); gulls.forEach(g => g.hop(16, 500));
        },
      };
      /* 배우 동사: at / look / move / hop / wiggle / fade / hide (+ 인어공주·왕자 전용) */
      const AV = (nm, a) => (op, ...r) => {
        switch (op) {
          case 'at': {
            const [xy, look, to] = r, [x, y] = xy.split(','), o = place(nm, +x, +y);
            put(T, a, o[0], o[1], { look: look || undefined, to: to || undefined, s: o[2] });
            if (nm === 'mer' && sn === 7 && look === 'sit_tail') put(T, potion, a.x + 34 * SC.steps, a.y - 118 * SC.steps, { look: 'full', s: SC.steps });
            if (nm === 'mer' && sn === 8 && look === 'dance') petals(T, 6, [120, 220, 800, 900].map(x => vx(x, 510, .5)));
            if (nm === 'sisters' && sn === 10) a.pos.style.opacity = '0';
            if (nm === 'granny' && sn === 1 && look === 'hand') { [king, sisters, ...fish].forEach(hide); hide(L.school); }
            refront(); return;
          }
          case 'look': a.look(r[0], r[1]); return;
          case 'move': {
            const [x, y, ms] = r[0].split(','), tx = +x, p = a.move(tx, Y(y), +ms);
            return (nm === 'prince' && (sn === 4 || sn === 7) && +x > 1000) ? null : p;
          }
          case 'hop': a.hop(10, 400); if (nm === 'sisters' && sn === 1) king.hop(6, 600); if (nm === 'sisters' && sn === 10 && dagger.pos.style.display === 'none') { put(T, dagger, daggerX0(), WATER - 12); fadeIn(dagger, 300); } return;
          case 'wiggle': a.wiggle(nm === 'granny' ? 3 : 4, 600); return;
          case 'fade':
            if (r[0] === 'out') return fadeOut(T, a, 500);
            a.pos.style.display = ''; a.pos.style.opacity = '';
            fadeIn(a, 900); if (nm === 'sisters' && sn === 10) { sfx(T, 'bubbles'); a.move(250, WATER + 30, 1200, 'ease-out'); } return;
          case 'hide': hide(a); return;
          case 'wobble': { const [x, ms] = r[0].split(','); return wobbleWalk(T, a, +x, +ms, SY); }
          case 'surface': {
            a.turn('left'); sfx(T, 'bubbles'); bubblesUp(T, a.x, a.y - 60, 6, 220);
            return a.move(a.x + 40, -220, 2000, 'ease-in').then(() => hide(a));
          }
          case 'rescue': {
            const HOLD_DX = a.w * .45 + prince.w * .5 - 20;
            rescueSee(HOLD_DX);
            return a.move(prince.x - HOLD_DX, WATER + 12, 1400).then(() => {
              mer.move(mer.x + 60, mer.y, 3600, 'linear'); prince.move(prince.x + 60, prince.y, 3600, 'linear');
            });
          }
          case 'bubble': {
            const bx = a.x, by = a.y, my = sn;
            (async () => {
              await fadeOut(T, a, 500);
              if (sn !== my) return;   /* 장면이 이미 넘어갔으면 다음 장면 인물을 건드리지 않는다 */
              put(T, a, bx, by, { look: 'bubble', s: .6 }); fadeIn(a, 600);
              bubblesUp(T, bx, by - 80, 8, 260); sparkle(T, bx, by - 110, 120, 12); sleep(250).then(() => sparkle(T, bx, by - 150, 160, 12, true));
              sleep(1200).then(() => pop(bx + 40, 230, tr('둥실')));
              await a.move(bx + 40, 90, 3200, 'ease-in-out').catch(() => {}); if (sn === my) await fadeOut(T, a, 600);
            })();
            return;
          }
          case 'fall': {
            put(T, a, ship.x - 120, ship.y + DECK_DY, { look: 'stand', to: 'left' });
            return (async () => {
              await a.move(a.x, WATER - 40, 620, 'ease-in');
              if (cue('whistle_down', .6)) setTimeout(() => AudioFX.sfx('splash_big'), 550); else sfx(T, 'splash_big');
              a.look('float', 'left'); await a.move(ship.x - 150, WATER + 10, 500, 'ease-out');
            })();
          }
        }
      };
      const READ_ACTS = { ...R, set: R.set };
      { let nsN = 0; const s0 = READ_ACTS.set; READ_ACTS.set = function (k, ...a) { try { if (k === 'night_sea') nsN++; stormBgm(k === 'night_sea' && nsN > 1); } catch (e) { /* 무시 */ } return s0.call(this, k, ...a); }; } // 두 번째 밤바다 = 폭풍
      Object.entries(NAMES).forEach(([nm, a]) => { READ_ACTS[nm] = AV(nm, a); });
      READ_ACTS.snd = (n, v = .7, d = 0) => { try { +d > 0 ? setTimeout(() => cue(n, +v), +d) : cue(n, +v); } catch (e) { /* */ } };
      READ_ACTS.amb = (n, v = .2, d = 4) => { try { AudioFX.ambient(n, { vol: +v, dur: Math.min(+d, 5) }); } catch (e) { /* */ } };
      if (READ_ACTS && typeof READ_ACTS === 'object') READ_ACTS.classical = n => { try { if (!T.readInstant()) classical(n); } catch (e) { /* 무시 */ } return null; }; // 클래식 읽기 동사 classical:<곡>
      return T.readPlay(READ_ACTS).finally(() => bgmOff(3)).then(async r => { await finaleWait(); return r; }).finally(() => { try { AudioFX.stopAmbient(); } catch (e) { /* */ } });
    }

    { const STORM = tr('폭풍'); const sc1 = T.sceneCard; T.sceneCard = function (label, ...a) { try { stormBgm(label === STORM); } catch (e) { /* 무시 */ } return sc1.call(this, label, ...a); }; }
    /* ===== 1. 바다 밑 궁전 (배움 놀이: 뜨고 가라앉기) ===== */
    scene('palace');
    palaceBack();
    put(T, king, 690, 512, { to: 'left' });
    put(T, granny, 880, 516, { look: 'talk', to: 'left' });
    put(T, sisters, 500, 300, { look: 'long' });   // 세로도 같은 크기(예전 세로 .93배는 없앰, §4-1)
    put(T, mer, 200, 520, { look: 'garden', to: 'right' });
    const fxs = [120, 640, 760], fys = [380, 200, 430];
    fish.forEach((f, i) => { put(T, f, fxs[i], fys[i], { to: i % 2 ? 'left' : 'right' }); drift(f, 24 * (i % 2 ? -1 : 1), 12, 3000 + i * 500); });
    palaceFront();
    see([mer, [mer.x - 110, mer.x]], [sisters], 0);   // 세로: 막내 인어공주(왼쪽에 조금 여백)와 언니들 쪽에서 시작
    await T.curtain(true);
    intro.go(); // 시작 음악 (놀이)
    bubblesUp(T, 520, 420, 8);
    sisters.hop(8, 600); king.hop(6, 600);
    await say('깊고 깊은 바다 밑에 인어 나라가 있었어요.');
    see([king, granny]);   // 세로: 바다 왕님과 할머니 쪽으로
    await say('바다 왕님과 할머니, 여섯 공주가 살았지요.');
    await say('물고기들이 살랑살랑 헤엄치고, 보글보글 물방울이 올라갔어요.');
    glow(mer, 1200);
    see([mer, [mer.x - 110, mer.x]], [sisters]);   // 다시 막내 인어공주에게
    await say('막내 인어공주는 조용하고 생각이 많았어요.');
    await say('정원에는 배에서 떨어진 물건을 모았어요.');
    /* 뜨고 가라앉기 두 문제 */
    const sinkRound = async (a, b, ax, bx, prompt, wrongLine, rightLine, land, ground) => {
      [[a, ax], [b, bx]].forEach(([o, x]) => { put(T, o, x, 300); hit(T, o, 62); fadeIn(o, 900); });
      see([mer, [ax - 62, bx + 62]], null, 900);   // 세로: 인어공주와 고를 두 물건(누름 원까지)
      await Promise.all([a.move(ax, 400, 900, 'ease-out'), b.move(bx, 400, 900, 'ease-out')]);
      cue('question', .6);
      await T.ask(prompt, () => T.choose([{ el: a.pos, ok: true }, { el: b.pos, ok: false, onWrong: async () => {
        b.pos.animate([{ translate: '0 0' }, { translate: '0 -120px' }, { translate: '0 0' }], 900);
        pop(b.x, 300, tr('떠요'));
        await say(wrongLine);
      } }], { prompt }));
      sfx(T, 'bubbles'); bubblesUp(T, a.x, 400, 5, 120);
      const lift = b.move(b.x, 150, 1200).then(() => hide(b));
      pop(a.x, 330, tr('가라앉아요'));
      await a.move(land[0], ground, 2400, 'ease-in');
      cue('ding_glock', .8) || sfx(T, 'paper_down', () => popSfx(T)); glow(a, 1000); mer.hop(10, 360);
      await Promise.all([lift, say(rightLine)]);
    };
    await sinkRound(stone, wood, 300, 480, '나무토막과 돌을 물에 넣으면 어떻게 될까요? 바닥에 닿을 것을 골라 봐요.',
      '나무토막은 물 위에 둥둥 떠요.', '돌은 바닥으로 가라앉았어요!', [240], 500);
    await sinkRound(anchor, bottle, 300, 480, '이번에는 어느 것이 가라앉을까요?',
      '병은 물 위에 떠요.', '닻은 바닥으로 가라앉았어요!', [300], 505);
    await sleep(300);

    /* ===== 2. 열다섯 살, 바다 위로 (톡: 불꽃) ===== */
    await T.sceneCard(tr('열다섯 살'), () => {
      scene('palace');
      palaceBack();
      put(T, granny, 560, 516, { look: 'hand', to: 'left' });
      put(T, mer, 400, 512, { look: 'swim', to: 'right' });
      palaceFront();
      wideSnap(480, 330, 1.3); see([mer, granny], null, 0, { z: 1.3, y: 330 });   // 가로는 그대로 1.3배, 세로는 같은 배율로 둘을 가운데에
    }, mer.pos);
    mer.hop(12, 400);
    await say('언니들은 열다섯 살이 되면 바다 위로 올라갔어요.');
    await say('드디어 막내 차례예요!');
    granny.wiggle(3, 600);
    await say('조심해서 다녀오렴.');
    await say('네, 할머니. 다녀올게요!');
    await say('인어공주는 꼬리를 살랑살랑 흔들며 위로, 위로 헤엄쳐 올라갔어요.');
    mer.turn('left'); sfx(T, 'bubbles'); bubblesUp(T, mer.x, mer.y - 60, 6, 220);
    await mer.move(mer.x + 40, -220, 2000, 'ease-in'); hide(mer);
    let sky;
    await T.sceneCard(tr('밤바다'), () => {
      scene('night_sea');
      put(T, ship, 640, WATER + 28, { look: 'lantern' });
      put(T, prince, ship.x + BOW_DX, ship.y + DECK_DY, { look: 'stand', to: 'left' });
      put(T, mer, 330, WATER + 12, { look: 'peek', to: 'right' });
      waterCover(T, 'night_sea', WATER + 20);
      see([mer, prince], [ship], 0);   // 세로: 물 위로 고개 내민 인어공주와 뱃머리 왕자
      sky = T.el('rect', { x: (P() ? aim.c : 560) - 170, y: 30, width: 340, height: 200, fill: '#fff', opacity: 0 }, T.world);   // 누를 하늘: 세로는 지금 보이는 하늘 가운데
    }, ship.pos);
    ship.pos.animate([{ translate: '0 0' }, { translate: '0 3px' }, { translate: '0 0' }], { duration: 2600, iterations: Infinity });
    await say('커다란 배가 있었어요. 오늘은 왕자님 생일이래요.');
    await say('배에서는 둥둥 북소리와 하하 웃음소리가 흘러나왔어요.');
    await T.ask('하늘을 톡 눌러 봐요.', () => T.tap(sky, { prompt: '하늘을 톡 눌러 봐요.' }));
    sky.remove();
    const burst = async (f, x, y, h, snd, word) => {
      put(T, f, x, y + h / 2); f.setScale(h / 120);
      if (snd) sfx(T, snd); if (word) pop(x + 60, y - h / 2, tr('펑!'));
      f.body.animate([{ transform: 'scale(.2)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], 500);
      await sleep(1800); await T.anim(f.pos, [{ opacity: 1 }, { opacity: 0 }], 400).catch(() => {}); hide(f);
    };
    /* 한 번 톡 → 7발이 저절로 (VISUAL_PLAN §4): 같은 종류는 같은 높이 120. 효과음은 1·4·7발, '펑!' 은 1·7발. 발마다 수면에 같은 색 반사 조각 */
    const FWC = { prop_fw_a: '#F2C94E', prop_fw_b: '#E8A0B8', prop_fw_c: '#8FC1E3', layer_fw_d: '#EBD08A', layer_fw_e: '#F2A7B5' };
    const reflect = (x, c) => [-30, 25].forEach((dx, i) => {
      const e = T.el('ellipse', { cx: x + dx, cy: WATER + 30 + i * 22, rx: 26, ry: 5, fill: c, opacity: 0 }, T._cover || T.world); e.style.pointerEvents = 'none';   /* 물 덮개 안(수면 위)에 */
      e.animate([{ opacity: 0 }, { opacity: .6 }, { opacity: 0 }], { duration: 900, delay: 200 }).finished.then(() => e.remove(), () => e.remove());
    });
    const fx = fwMap;   // 세로: 지금 보이는 하늘 안, 왕자 얼굴 양옆으로 모아 7발이 다 보이게(가로는 그대로)
    /* 뱃머리 왕자 얼굴(x 430~530, y 0~130)은 피한다 */
    const SHOW = [[fw[0], 640, 100, 'pow', true], [fw[1], 780, 70], [fw[2], 300, 130], [fwD[0], 700, 160, 'boom'], [fwE, 230, 70], [fwD[1], 870, 130], [fwA2, 610, 60, 'pow', true]];
    const GAP = [700, 700, 600, 600, 500, 500];
    (async () => {
      for (let i = 0; i < SHOW.length; i++) {
        const [f, x, y, snd, word] = SHOW[i], key = f === fwA2 ? 'prop_fw_a' : f === fwE ? 'layer_fw_e' : fwD.includes(f) ? 'layer_fw_d' : ['prop_fw_a', 'prop_fw_b', 'prop_fw_c'][fw.indexOf(f)];
        burst(f, fx(x), y, 120, snd || null, word); reflect(fx(x), FWC[key]);
        if (i < GAP.length) await sleep(GAP[i]);
      }
    })();
    bob(mer, -3, 600, 3); prince.hop(8, 400);   /* 인어공주는 바다에 있으니 배 위로 뛰지 않고 물결에 흔들리기만 한다 */
    await say('펑! 펑! 불꽃이 하늘에 피었어요.');
    await say('인어공주가 배 위의 왕자님을 보며 속삭였어요.');
    glow(prince, 1200); mer.wiggle(2, 700);
    await say('저 사람이 왕자님이구나.');
    await sleep(300);

    /* ===== 3. 폭풍 (자동) ===== */
    await T.sceneCard(tr('폭풍'), () => {
      scene('night_sea'); tint(T, '#1F2A56', .35);
      put(T, clouds[0], 300, 150); put(T, clouds[1], 760, 120);
      T.bg.appendChild(clouds[0].pos); T.bg.appendChild(clouds[1].pos);
      put(T, ship, 620, WATER + 40, { look: 'tilt' });
      put(T, waves[0], 420, WATER + 95); put(T, waves[1], 850, WATER + 105); stormWaves(T, waves);
      { const c = waterCover(T, 'night_sea', WATER + 88); if (c) T.el('rect', { x: -60, y: -40, width: 1120, height: 660, fill: '#1F2A56', opacity: .35 }, c); }
      waves.forEach((w, i) => w.pos.animate([{ translate: '-25px 0' }, { translate: '25px -8px' }], { duration: 2000, iterations: Infinity, direction: 'alternate', delay: i * 400 }));
      see([[300, 700]], [ship], 0);   // 세로: 기우는 배 앞쪽(왕자가 떨어져 뜰 자리 337~ 에 여백 조금)
    }, ship.pos);
    sfx(T, 'whoosh');
    const stormSay = say('밤이 깊자 바람이 세졌어요. 배가 기우뚱!');
    await sleep(1200); T.shake(); cue('thunder', .5) || sfx(T, 'thud'); ship.wiggle(4, 900);
    await sleep(1100); T.shake(); sfx(T, 'thud'); ship.wiggle(4, 900);
    await stormSay;
    await say('쏴아쏴아, 파도가 높이 솟고 번쩍 번개가 쳤어요.');
    put(T, prince, ship.x - 120, ship.y + DECK_DY, { look: 'stand', to: 'left' });
    await prince.move(ship.x - 120, WATER - 40, 620, 'ease-in');
    if (cue('whistle_down', .6)) setTimeout(() => AudioFX.sfx('splash_big'), 550); else sfx(T, 'splash_big');
    pop(prince.x, WATER - 110, tr('풍덩!'));
    prince.look('float', 'left'); await prince.move(ship.x - 150, WATER + 10, 500, 'ease-out');
    await say('왕자님이 바다에 빠졌어요.');
    put(T, mer, -150, WATER + 12, { look: 'hold', to: 'right' }); sfx(T, 'bubbles');
    const HOLD_DX = mer.w * .45 + prince.w * .5 - 20;
    rescueSee(HOLD_DX);   // 세로: 헤엄쳐 오는 인어공주와 왕자가 함께 갈 자리
    await Promise.all([say('내가 도와줄게요!'), mer.move(prince.x - HOLD_DX, WATER + 12, 1400)]);
    await Promise.all([say('인어공주는 왕자님의 머리를 물 위로 받쳐 주었어요.'), mer.move(mer.x + 60, mer.y, 2600, 'linear'), prince.move(prince.x + 60, prince.y, 2600, 'linear'), (async () => { glow(mer, 1200); })()]);
    await say('인어공주는 첨벙첨벙 파도를 헤치고 밤새 헤엄쳤어요.');
    await Promise.all([fadeOut(T, mer, 500), fadeOut(T, prince, 500)]);
    await sleep(200);

    /* ===== 4. 모래밭 (자동) ===== */
    await T.sceneCard(tr('모래밭'), () => {
      scene('beach');
      put(T, mer, 360, 470, { look: 'hide', to: 'right' });
      put(T, rock, 400, 522);
      put(T, prince, 580, 512, { look: 'lie' });
      see([mer, prince], null, 0);   // 세로: 바위 뒤 인어공주와 누운 왕자
    }, prince.pos);
    bob(mer, -3, 600, 3);
    classical('clair_de_lune_piano'); // 폭풍 뒤 고요한 모래밭: 드뷔시 〈달빛〉(피아노) 18초
    await say('인어공주는 왕자님을 모래밭에 눕히고, 바위 뒤에 숨었어요.');
    put(T, lady, 1100, 510, { look: 'stand', to: 'left' }); sfx(T, 'step_grass');
    see([prince, at(lady, 720)], [mer], 1500);   // 세로: 걸어오는 아가씨가 설 자리와 왕자(인어공주는 되도록)
    await lady.move(720, 510, 1800);
    lady.hop(8, 360);
    await say('어머, 괜찮으세요?');
    prince.look('wake', 'right'); cue('ding_glock', .8) || sfx(T, 'sparkle', () => popSfx(T)); glow(prince, 1000);
    await say('왕자님은 아가씨에게 웃어 주었어요. 인어공주는 보지 못했지요.');
    mer.hop(6, 400);
    see([mer], [prince], 900);   // 세로: 바위 뒤에서 속삭이는 인어공주
    await say('왕자님이 깨어났어요. 다행이에요.');
    await say('인어공주는 바위 뒤에서 살금살금 바다로 돌아갔어요.');
    await T.anim(mer.pos, [{ translate: '0 0', opacity: 1 }, { translate: '0 40px', opacity: 0 }], 600); hide(mer);
    prince.look('stand', 'right'); sfx(T, 'step_grass');
    await Promise.all([prince.move(1150, 510, 1800), lady.move(1180, 510, 1800)]);
    hide(prince); hide(lady);
    await sleep(200);

    /* ===== 5. 할머니의 이야기 (자동) ===== */
    await T.sceneCard(tr('할머니의 이야기'), () => {
      scene('palace');
      palaceBack();
      put(T, granny, 590, 516, { look: 'talk', to: 'left' });
      put(T, mer, 400, 514, { look: 'worry', to: 'right' });
      palaceFront();
      wideSnap(490, 330, 1.3); see([mer, granny], null, 0, { z: 1.3, y: 330 });   // 가로는 그대로 1.3배, 세로는 같은 배율로 둘을 가운데에(말할 때 확대는 없앰)
    }, granny.pos);
    mer.hop(6, 400);
    classical('aquarium'); // 바다 밑 궁전 이야기: 생상스 〈동물의 사육제〉 중 수족관 18초
    await say('궁전으로 돌아온 인어공주는 한숨을 폭폭 쉬었어요.');
    await say('할머니, 사람은 어떻게 살아요?');
    granny.look('hand'); bubblesUp(T, granny.x - 40, granny.y - 200, 3, 120);
    await say('사람은 땅 위에서 살고, 우리는 바다에서 살지.');
    await say('사람에겐 별처럼 영원히 남는 마음이 있단다.');
    granny.look('talk'); mer.look('resolve', 'right');
    await say('나도 왕자님 곁에서 그런 마음을 갖고 싶어요.');
    await sleep(300);

    /* ===== 6. 바다 마녀 (톡: 가마솥) ===== */
    await T.sceneCard(tr('바다 마녀'), () => {
      scene('witch');
      put(T, L.jellyA, 150, 130); put(T, L.jellyB, 880, 200);
      [L.jellyA, L.jellyB].forEach((j, i) => j.pos.animate([{ translate: '0 -14px' }, { translate: '0 14px' }], { duration: 3200, delay: i * 900, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' }));
      put(T, witch, 690, WY, { look: 'stand', to: 'left', s: SC.witch });
      put(T, cauldron, 480, 526, { look: 'dim', s: .85 });
      put(T, shell, 780, 506);
      put(T, L.coralB, 30, 552);
      see([at(mer, 290), cauldron], null, 0);   // 세로: 인어공주가 헤엄쳐 올 자리와 가마솥
    }, cauldron.pos);
    put(T, mer, -150, 520, { look: 'swim', to: 'right' }); sfx(T, 'bubbles'); front(L.coralB);
    await Promise.all([say('인어공주는 소용돌이 너머 바다 마녀를 찾아갔어요.'), mer.move(290, 520, 1800)]);
    await say('소용돌이가 빙글빙글 돌고, 가마솥이 보글보글 끓고 있었어요.');
    mer.look('worry', 'right');
    elfx('el_tiger_sneak', .5); // 바다 마녀: 살금살금 악당 금관(2026-11-21)
    witch.look('hand');
    see([witch], [mer], 1000);   // 세로: 말하는 마녀(인어공주는 되도록)
    await say('다리를 갖고 싶다고? 좋아. 대신 네 고운 목소리를 다오.');
    witch.look('stand');
    await say('다리는 조금 흔들흔들할 거야.');
    await say('그리고 왕자가 다른 사람과 결혼하면, 너는 바다 거품이 된단다.');
    mer.look('resolve', 'right'); mer.hop(8, 400);
    see([mer], [cauldron], 900);   // 세로: 대답하는 인어공주와 누를 가마솥
    await say('그래도 갈래요.');
    cauldron.pos.animate([{ translate: '0 0' }, { translate: '0 -5px' }, { translate: '0 0' }], { duration: 900, iterations: 3 });
    if (P()) hit(T, cauldron, 84);   // 세로(375 폭 폰에서 가마솥이 77px): 누르는 영역을 짧은 변 80px 이상으로(투명 원, §2)
    await T.ask('가마솥을 톡 눌러 봐요.', () => T.tap(cauldron.pos, { prompt: '가마솥을 톡 눌러 봐요.' }));
    cauldron.look('glow'); cue('pot_boil', .7) || sfx(T, 'bubbles'); pop(cauldron.x, cauldron.y - 200, tr('보글보글'));
    sparkle(T, cauldron.x, cauldron.y - 120, 110, 20);
    put(T, potion, cauldron.x + 44, cauldron.y - 150, { look: 'empty' }); fadeIn(potion, 400);
    sleep(600).then(() => { potion.look('full'); glow(potion, 1000); sfx(T, 'sparkle'); });
    await say('마녀가 가마솥을 휘휘 젓자, 반짝반짝 약이 생겼어요.');
    const pearl = T.el('image', { href: AS + 'mer_pearl.webp', x: -10, y: -10 * 600 / 596, width: 20, height: 20 * 600 / 596, preserveAspectRatio: 'none' }, T.world);   /* 목소리 진주 그림 (2026-10-29) */
    const mx = mer.x + mer.w * .28, my = mer.y - mer.h * .70;
    await T.anim(pearl, [{ transform: `translate(${mx}px,${my}px)` }, { transform: `translate(${mx + 90}px,${my - 120}px)` }], { duration: 500, easing: 'ease-out' });
    see([shell, cauldron], null, 800);   // 세로: 진주가 날아가 앉는 조개 쪽으로
    await T.anim(pearl, [{ transform: `translate(${mx + 90}px,${my - 120}px)` }, { transform: `translate(${shell.x}px,${shell.y - 30}px)` }], { duration: 700, easing: 'ease-in' });
    sfx(T, 'sparkle'); pearl.remove(); glow(shell, 1200); mer.look('worry', 'right'); mer.wiggle(2, 600);
    if (P()) { await sleep(500); see([mer], [cauldron], 900); }   // 다시 목소리를 잃은 인어공주에게
    await say('인어공주의 목소리가 작은 진주가 되어 마녀의 조개 속으로 쏙 들어갔어요. 이제 인어공주는 말을 할 수 없어요.');
    await say('인어공주는 약을 가지고 사람들의 궁전으로 헤엄쳐 갔어요.');
    await potion.move(mer.x + 36, mer.y - 120, 700); hide(potion);
    await sleep(300);

    /* ===== 7. 다리가 생겼어요 (자동) ===== */
    await T.sceneCard(tr('다리가 생겼어요'), () => {
      scene('steps');
      put(T, mer, 520, SY, { look: 'sit_tail', s: SC.steps });
      put(T, potion, mer.x + 34 * SC.steps, mer.y - 118 * SC.steps, { look: 'full', s: SC.steps });
      see([mer], null, 0);   // 세로: 계단 위 인어공주(늘 화면 안에)
    }, mer.pos);
    const drink = say('새벽, 궁전 계단에서 인어공주는 약을 마셨어요.');
    await sleep(1500);
    await potion.move(mer.x + 22 * SC.steps, mer.y - 150 * SC.steps, 500); sfx(T, 'gulp', () => popSfx(T)); pop(mer.x + 40, mer.y - 230 * SC.steps, tr('꿀꺽!')); hide(potion);
    await drink;
    sfx(T, 'shimmer', () => sfx(T, 'sparkle')); sparkle(T, mer.x, mer.y - 100 * SC.steps, 130, 16);
    await T.anim(mer.pos, [{ opacity: 1 }, { opacity: .1 }], 400);
    mer.look('stand', 'right'); mer.pos.style.opacity = ''; fadeIn(mer, 500); glow(mer, 1400);
    await Promise.all([say('꼬리가 사라지고 다리가 생겼어요! 걸음은 흔들흔들.'), (async () => { await sleep(1800); pop(mer.x, mer.y - 250 * SC.steps, tr('흔들흔들')); await wobbleWalk(T, mer, 540, 1800, SY); })()]);
    await say('뚜벅뚜벅, 누군가 계단을 내려왔어요. 왕자님이었어요!');
    put(T, prince, 1100, SY, { look: 'stand', to: 'left', s: SC.steps }); sfx(T, 'step_wood');
    see([mer, at(prince, 740)], null, 1300);   // 세로: 인어공주와 내려올 왕자가 설 자리
    await prince.move(740, SY, 1500);
    prince.hop(8, 360);
    await say('누구세요? 어디서 왔어요?');
    sfx(T, 'doop'); pop(mer.x, mer.y - mer.h * SC.steps - 30, tr('…')); mer.wiggle(3, 500); mer.hop(6, 400);
    await say('인어공주는 말을 못 해요. 그저 웃었지요.');
    prince.hop(10, 360);
    await say('우리 궁전에서 지내요.');
    prince.turn('right');
    await Promise.all([prince.move(1150, SY, 1600), wobbleWalk(T, mer, 1150, 2000, SY)]);
    hide(prince); hide(mer);
    await sleep(200);

    /* ===== 8. 왕자와 함께 (배움 놀이: 바다·땅 가르기) ===== */
    await T.sceneCard(tr('궁전 정원'), () => {
      scene('garden');
      put(T, L.arch, 960, GF); put(T, L.topiary, 70, GF);
      put(T, prince, 170, GF, { look: 'stand', to: 'right', s: SC.garden });
      put(T, mer, 840, GF, { look: 'stand', to: 'left', s: SC.garden });
      put(T, L.rose[0], 40, 560); put(T, L.rose[1], 975, 560, { to: 'right' });
      see([prince], [mer], 0);   // 세로: 먼저 말하는 왕자
    }, prince.pos);
    prince.hop(8, 360);
    await say('인어공주는 날마다 왕자님과 정원을 사붓사붓 거닐었어요.');
    await say('정원에 바다 친구가 섞였네. 바다에 사는 친구를 찾아봐요.');
    if (P()) { prince.pos.style.opacity = '.35'; mer.pos.style.opacity = '.35'; }
    const ROUNDS = [{ ok: 'fish', opts: ['fish', 'butterfly', 'rabbit'] }, { ok: 'shell', opts: ['shell', 'flower', 'bird'] }, { ok: 'starfish', opts: ['starfish', 'tree', 'dog'] }];
    const WRONG = { butterfly: '나비는 하늘을 날아요. 땅 친구예요.', rabbit: '토끼는 땅에서 뛰어요. 땅 친구예요.', flower: '꽃은 땅에서 피어요. 땅 친구예요.',
      bird: '새는 하늘을 날아요. 땅 친구예요.', tree: '나무는 땅에서 자라요. 땅 친구예요.', dog: '강아지는 땅에서 뛰어요. 땅 친구예요.' };
    const RIGHT = { fish: '물고기는 바다에 살아요!', shell: '조개는 바다에 살아요!', starfish: '불가사리는 바다에 살아요!' };
    const IX = X([330, 500, 670], [380, 500, 620]), IY = 330, IH = X(96, 76);   // 고르기 카드 셋: 세로 전용 배치(좁은 간격·작은 받침)는 남긴다(지침: 세로용으로 다시 짠 고르기는 잘 보이면 유지)
    see([[IX[0] - X(66, 44), IX[2] + X(66, 44)]], null, 1000);   // 세로: 고를 카드 셋과 연못
    for (const R of ROUNDS) {
      const order = [...R.opts].sort(() => Math.random() - .5);
      const cards = order.map((name, i) => {
        const a = prop(T, name === 'fish' ? 'fish_a' : 'item_' + name, IH);
        put(T, a, IX[i], 300);
        const backing = hit(T, a, X(66, 44)); // 세로: 흰 받침끼리 겹치지 않게 간격 120, 반지름 44(소품 배율이 곱해져 화면에서 약 57px)
        backing.setAttribute('opacity', '1'); a.pos.insertBefore(backing, a.pos.firstChild);
        a.pos.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: i * 120, fill: 'backwards' });
        a.move(IX[i], IY, 400 + i * 120);
        return { name, a };
      });
      await sleep(400 + 2 * 120);
      cue('question', .6);
      await T.ask('바다에 사는 친구는 누구일까요?', () => T.choose(cards.map(c => ({ el: c.a.pos, ok: c.name === R.ok, onWrong: async () => { await c.a.wiggle(8, 360); await say(WRONG[c.name]); } })), { prompt: '바다에 사는 친구는 누구일까요?' }));
      const g = cards.find(c => c.name === R.ok).a;
      cue('ding_glock', .8); sparkle(T, g.x, g.y - IH / 2, 70, 8);
      await g.move(500, 488, 700, 'ease-in');
      sfx(T, 'splash'); pop(500, 430, tr('퐁당!'));
      await T.anim(g.pos, [{ opacity: 1 }, { opacity: 0 }], 300); hide(g);
      cards.filter(c => c.a !== g).forEach(c => fadeOut(T, c.a, 300));
      await say(RIGHT[R.ok]);
      await sleep(300);
    }
    if (P()) { prince.pos.style.opacity = ''; mer.pos.style.opacity = ''; }
    prince.look('stand');
    prince.hop(8, 360); mer.hop(6, 360);
    see([prince], [mer], 1000);   // 세로: 말하는 왕자(인어공주는 멀어 다음 춤에서 함께)
    await say('너는 바다에서 온 아이 같구나. 내 동생처럼 여기서 함께 지내자.');
    const DY = GF - 108;   /* 연못(가운데 물) 위가 아니라 연못 뒤 풀밭에서 춤춘다(2026-11-02 싱크 점검) */
    put(T, mer, 430, DY, { look: 'dance', to: 'right', s: SC.garden });
    put(T, prince, 580, DY, { look: 'dance', to: 'left', s: SC.garden });
    front(...L.rose);
    see([mer, prince], null, 1000);   // 세로: 함께 춤추는 둘
    petals(T, 6, [120, 220, 800, 900].map(x => vx(x, 510, .5)));   /* 얼굴 위는 지나지 않게 양옆에서만 */
    sfx(T, 'giggle_xylo');
    await Promise.all([say('인어공주는 흔들흔들해도 왕자님과 함께 춤추었어요.'), (async () => {
      for (let i = 0; i < 2; i++) {
        await Promise.all([mer.move(mer.x - 30, DY, 600), prince.move(prince.x - 30, DY, 600)]);
        await Promise.all([mer.move(mer.x + 30, DY, 600), prince.move(prince.x + 30, DY, 600)]);
        if (!i) pop(mer.x, DY - 250 * SC.garden, tr('흔들흔들'));
      }
    })()]);
    await sleep(300);

    /* ===== 9. 왕자의 결혼 (자동) ===== */
    await T.sceneCard(tr('왕자의 결혼'), () => {
      scene('deck');
      put(T, L.arch, 565, 520);                    /* 꽃 아치: 왕자와 공주 사이 뒤 */
      put(T, prince, 480, 518, { look: 'stand', to: 'right', s: SC.deck });
      put(T, lady, 650, 518, { look: 'wed', to: 'left', s: SC.deck });
      put(T, mer, 210, 520, { look: 'sad', to: 'right', s: SC.deck });   /* 임시: worry 는 꼬리 자세라 사람 다리 모습과 안 맞음. 왕자 쪽을 보는 옆모습 그림이 생기면 교체 */
      see([prince, lady], [mer], 0);   // 세로: 마주 보는 왕자와 공주
    }, prince.pos);
    sfx(T, 'bell'); sleep(600).then(() => { sfx(T, 'bell'); petals(T, 8, [60, 150, 260, 880, 960].map(x => vx(x, 510, .5)), 5000); }); prince.hop(10, 360);
    await say('어느 날, 커다란 배에 꽃이 주렁주렁 걸렸어요.');
    await say('그 배에 왕자님과 인어공주, 이웃 나라 공주님이 모였어요.');
    lady.hop(8, 360);
    await say('당신이 모래밭에서 저를 구해 준 분이군요!');
    await say('왕자님은 하얀 집 아가씨를 보고 활짝 웃었어요.');
    mer.wiggle(2, 900);
    await say('왕자님은 이웃 나라 공주님과 결혼했어요.');
    see([mer, prince], [lady], 1200);   // 세로: 말없이 지켜보는 인어공주와 왕자
    await say('인어공주는 말없이 웃었어요. 마음은 아팠지요.');
    glow(mer, 1000);
    await sleep(400);

    /* ===== 10. 언니들의 단검 (자동) ===== */
    await T.sceneCard(tr('새벽 바다'), () => {
      scene('dawn_sea');
      put(T, sun, 820, WATER + 70); T.bg.appendChild(sun.pos);
      put(T, ship, 720, WATER + 46, { look: 'flower' });
      put(T, prince, ship.x + 40, ship.y + DECK_DY, { look: 'sleep', to: 'left' });
      put(T, lady, ship.x + 150, ship.y + DECK_DY, { look: 'sleep', to: 'right' });
      put(T, mer, ship.x + BOW_DX, ship.y + DECK_DY, { look: 'sad', to: 'right' });   /* 잠든 왕자 쪽(오른쪽)을 본다 */
      put(T, sisters, 250, WATER + 90, { look: 'short' }); sisters.pos.style.opacity = '0';
      waterCover(T, 'dawn_sea', WATER + 38);
      see([mer], [sisters], 0, { skip: [sisters] });   // 세로: 뱃머리 인어공주는 온전히, 화면보다 넓은 언니들 무리는 오른쪽 넷쯤
    }, sisters.pos);
    sfx(T, 'bubbles'); sisters.pos.style.opacity = ''; fadeIn(sisters, 900);
    await Promise.all([say('새벽, 배 옆에 언니들이 올라왔어요. 긴 머리가 짧아졌어요.'), sisters.move(250, WATER + 30, 1200, 'ease-out')]);
    await say('언니들이 배 위의 인어공주에게 속삭였어요.');
    put(T, dagger, daggerX0(), WATER - 12); fadeIn(dagger, 300);
    sisters.hop(8, 400);
    await say('마녀에게 머리카락을 주고 이 단검을 받았어.', { simultaneous: true });
    sisters.wiggle(2, 800);
    await say('해가 뜨기 전에 이걸 왕자에게 쓰면 너는 다시 인어가 돼.', { simultaneous: true });
    await say('그러지 않으면 거품이 되는 거야.', { simultaneous: true });
    sfx(T, 'swish');
    dagger.body.style.rotate = '-90deg';   /* 칼집째 세워서(바닥 가운데를 축으로 돌면 가운데가 놓는 점) 두 손 높이에 — 머리·얼굴 위에 가로로 뜨던 것(2026-11-02 싱크 점검) */
    await dagger.move(mer.x + 33, mer.y - mer.h * .13, 900);
    await Promise.all([say('인어공주는 잠든 왕자님과 공주님을 보았어요. 그리고 고개를 저었지요.'), (async () => {
    await say('인어공주는 왕자님이 행복하기를 마음속으로 조용조용 빌었어요.');
      see([mer, prince, lady], null, 1000); glow(prince, 1400); glow(lady, 1400); await sleep(2200);   // 세로: 인어공주가 바라보는 잠든 둘
      see([mer], [sisters], 1000, { skip: [sisters] }); mer.look('shake'); await mer.wiggle(4, 700); await mer.wiggle(4, 700);
    })()]);
    mer.look('throw', 'left'); sfx(T, 'whoosh'); dagger.body.style.rotate = '';
    const SP = [430, WATER + 40];
    await dagger.move(mer.x - 120, mer.y - 260, 450, 'ease-out');
    await dagger.move(SP[0], SP[1], 650, 'ease-in'); hide(dagger);
    sfx(T, 'splash'); pop(SP[0], WATER - 50, tr('풍덩!')); rippleAt(T, SP[0], WATER + 20); glints(T, SP[0], WATER + 10);
    sun.move(820, WATER - 40, 2500, 'ease-out');
    /* 해돋이 햇살 쐐기 5개 (해 뒤, 앰버 한 장씩) */
    [-60, -30, 0, 30, 60].forEach((deg, i) => {
      const w = sunWedge(T, 820, WATER - 40, deg, sun.pos);
      w.animate([{ opacity: 0 }, { opacity: .4 }], { duration: 2500, delay: i * 120, fill: 'forwards' });
    });
    const warm = tint(T, '#F2B366', 0); T.anim(warm, [{ opacity: 0 }, { opacity: .18 }], 2500).catch(() => {}); warm.setAttribute('opacity', .18);
    if (T._cover) { const w2 = T.el('rect', { x: -60, y: -40, width: 1120, height: 660, fill: '#F2B366', opacity: .18 }, T._cover); T.anim(w2, [{ opacity: 0 }, { opacity: .18 }], 2500).catch(() => {}); }
    sfx(T, 'sparkle');
    mer.look('sad', 'left');
    await say('인어공주는 단검을 칼집째 바다에 던졌어요.');
    see([mer, sun], null, 1200);   // 세로: 떠오르는 해 쪽으로(인어공주는 그대로 화면 안)
    await say('물결이 붉은 금빛으로 반짝였어요. 해가 떠올랐어요.');
    const bx = mer.x, by = mer.y;
    await fadeOut(T, mer, 500);
    put(T, mer, bx, by, { look: 'bubble', s: .6 }); fadeIn(mer, 600);
    sfx(T, 'chime_up', () => sfx(T, 'slide_up')); bubblesUp(T, bx, by - 80, 8, 260); sparkle(T, bx, by - 110, 120, 12); sleep(250).then(() => sparkle(T, bx, by - 150, 160, 12, true));   /* 거품 반짝 2배 */
    sleep(1200).then(() => pop(bx + 40, 230, tr('둥실')));
    await Promise.all([say('인어공주는 반짝이는 거품이 되어 하늘로 둥실 올라갔어요.'), mer.move(bx + 40, 90, 3200, 'ease-in-out')]);
    await say('거품은 햇살을 받아 알록달록 무지개빛으로 빛났어요.');
    fadeOut(T, sisters, 800); await fadeOut(T, mer, 600);
    await sleep(300);

    /* ===== 11. 바닷바람이 되어 (톡: 인사) ===== */
    await T.sceneCard(tr('바닷바람'), () => {
      scene('morning_sea');
      put(T, ship, 640, WATER11 + 28, { look: 'flower' });
      put(T, prince, ship.x - SHIP_W * .10, ship.y + DECK_DY, { look: 'stand', to: 'left' });
      put(T, lady, ship.x + 60, ship.y + DECK_DY, { look: 'wed', to: 'left' });
      put(T, mer, 340, 300, { look: 'bubble', to: 'right', s: 1 });   /* 배 위 왕자 쪽(오른쪽)을 본다 */
      put(T, gulls[0], 150, 120); put(T, gulls[1], 820, 90);
      gulls.forEach((g, i) => g.pos.animate([{ translate: '-30px 0' }, { translate: '30px -10px' }], { duration: 4000, iterations: Infinity, direction: 'alternate', delay: i * 700 }));
      see([mer, prince], [lady], 0);   // 세로: 거품 빛 인어공주와 배 위 왕자
    }, mer.pos);
    mer.pos.animate([{ translate: '0 0' }, { translate: '0 6px' }], { duration: 1600, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
    hit(T, mer, 70);
    await say('인어공주는 부드러운 바닷바람이 되었어요.');
    await say('길 잃은 배의 돛을 밀어 주고, 더운 날엔 시원한 바람을 보내지요.');
    await T.ask('거품 빛을 톡 눌러 인사해요.', () => T.tap(mer.pos, { prompt: '거품 빛을 톡 눌러 인사해요.' }));
    sfx(T, 'blow_long', () => sfx(T, 'whoosh'));
    [[wind[0], mer.x + 70, 220, ship.x + 150, 200, 1400], [wind[1], mer.x + 50, 300, ship.x + 120, 280, 1600]].forEach(async ([w, x0, y0, x1, y1, ms]) => {
      put(T, w, x0, y0); fadeIn(w, 300);
      await w.move(x1, y1, ms, 'ease-in-out'); await fadeOut(T, w, 300);
    });
    pop(mer.x + 130, 170, tr('휘잉~'));
    ship.body.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.05)' }, { transform: 'scale(1)' }], 900);
    ship.hop(10, 600); ship.move(ship.x - 60, ship.y, 1800);
    prince.hop(10, 460); lady.hop(10, 460); gulls.forEach(g => g.hop(16, 500));
    glow(mer, 1400); mer.hop(14, 500); finaleMusic(); T.confetti();
    await say('나는 바닷바람이 되어 언제나 곁에 있을게요. 안녕, 또 만나요!');
    try { await finaleWait(); AudioFX.stopAmbient(); } catch (e) { /* */ }
    T.finale(); await sleep(1500);
    return '사랑하는 마음으로 양보하면, 그 마음은 좋은 일이 되어 남아요.';
  }

  Tale.mount({ title: '인어공주', subtitle: '깊은 바다 밑 인어 나라', read: true, run: T => run(Tale.api) });
})();
