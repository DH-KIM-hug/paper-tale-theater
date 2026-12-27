/* 잠자는 숲속의 공주 — 페로 원작 전반부. 기획: tales/sleeping_beauty/PLAN.md, 상세: SPEC.md (2026-10-21)
   톡 3번(1장 요람 · 9장 가시덤불 · 11장 인사), 배움 놀이 3개(2장 많고 적음 · 6장 길고 짧음 · 10장 위·아래·옆), 연타 없음, 줄거리 선택 없음, 입맞춤 없음, 피 없음. 교훈 대사 없음.
   사람·요정은 모두 머리 크기가 같다(HT, 머리 지름 ≈ 80). 아기도 머리는 같고 몸만 작다. 소품은 얼굴 없음.
   짝 맞춤 줄·지팡이 빛·손끝 별빛·해·달은 코드로 그린다. 세기는 해설이 작게 따라 셀 뿐(vo count1~7) 화면 글자 없음.
   시안(목업) 모드: 그림 파일이 아직 없으면 같은 크기·자리에 종이 자리표시(색 도형 + 한글 이름표)를 그린다(beauty_beast.js 와 같은 방식).
   그림: assets/v3w/sb_*.webp (목록 tools/app/gen/jobs_sleeping_beauty.json) */
(() => {
  const AS = '../../assets/v3w/';
  const FC = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'];
  /* 그림 폭/높이 비율 — 그림이 오기 전엔 SPEC §2-1 의 시작값. preload 가 실제 비율로 덮어쓴다(post_tale.py 값은 ASP.txt) */
  const ASP = {
    sb_pr_stand: .45, sb_pr_climb: .60, sb_pr_reach: .72, sb_pr_yawn: .47, sb_pr_lie: 2.1, sb_pr_wake: .62, sb_pr_wave: .50,
    sb_king_joy: .72, sb_king_surprise: .60, sb_king_command: .50, sb_king_worry: .46, sb_queen_joy: .45, sb_queen_surprise: .48, sb_queen_worry: .45,
    sb_young_stand: .46, sb_young_peek: .75, sb_young_wand: .60,
    sb_old_stand: .50, sb_old_sulk: .50, sb_old_smile: .52, sb_granny_spin: .78, sb_granny_startle: .80, sb_prince_stand: .47, sb_prince_tiptoe: .55, sb_prince_kneel: .72, sb_prince_wave: .50,
    sb_grandpa_point: .70, sb_maid_stand: .44, sb_maid_sleep: .46, sb_guard_a_stand: .46, sb_guard_a_sleep: .46, sb_guard_b_stand: .46, sb_guard_b_sleep: .46, sb_cook_stand: .58, sb_cook_sleep: .58, sb_kid_stand: .46, sb_kid_sleep: .48,
    sb_dog_sleep: 1.6, sb_dog_wag: 1.35, sb_bird_sleep: 1.2,
    sb_prop_cradle_sleep: 800 / 619, sb_prop_plate: 2.6, sb_prop_door_closed: .52, sb_prop_door_open: .52, sb_prop_curtain: .75, sb_prop_wheel: 1.15, sb_prop_thread_short: .22, sb_prop_thread_mid: .13, sb_prop_thread_long: .09,
    sb_layer_chandelier: .9733, sb_layer_flower_garland: 2.8302, sb_layer_bunting: 4.918, sb_layer_candle_stand: .4117, sb_layer_vase_roses: .8667, sb_layer_rose_bush: 1.8109, sb_layer_mushrooms: .89,
    sb_layer_cobweb: 1.0317, sb_layer_pot_rack: 2.1077, sb_layer_bread_basket: 1.0633, sb_layer_wake_burst: .9967, sb_layer_thorn_vine: .3483, sb_layer_thorn_top: 2.267,
    sb_prop_bed: 1.45, sb_prop_candle_lit: .35, sb_prop_candle_out: .33, sb_prop_bush_closed: 1.75, sb_prop_bush_open: 1.75, sb_prop_tree_small: .9, sb_prop_tree_big: .8, sb_prop_table: 2.1, sb_prop_shelf: 3.0, sb_prop_bell: .8,
  };
  FC.forEach(c => { ASP[`sb_fairy_${c}_stand`] = .46; ASP[`sb_fairy_${c}_wand`] = .60; });
  ['mirror', 'heart', 'bubble', 'shoes', 'note', 'flute'].forEach(g => { ASP[`sb_prop_gift_${g}`] = 1.0; });
  /* 높이(SPEC §2-2): 사람·요정은 머리 지름 ≈ 80. 그림이 오면 같은 부위(얼굴 폭)를 재서 고친다 */
  const HT = {
    sb_pr_stand: 205, sb_pr_climb: 205, sb_pr_reach: 205, sb_pr_yawn: 205, sb_pr_wave: 205, sb_pr_wake: 201, sb_pr_lie: 105,
    sb_king_joy: 215, sb_king_surprise: 215, sb_king_command: 215, sb_king_worry: 215, sb_queen_joy: 212, sb_queen_surprise: 212, sb_queen_worry: 212,
    sb_young_stand: 205, sb_young_wand: 215, sb_young_peek: 110, sb_old_stand: 200, sb_old_sulk: 200, sb_old_smile: 205, sb_granny_spin: 165, sb_granny_startle: 175,
    sb_prince_stand: 212, sb_prince_tiptoe: 212, sb_prince_wave: 212, sb_prince_kneel: 165, sb_grandpa_point: 208, sb_maid_stand: 210, sb_maid_sleep: 210,
    sb_guard_a_stand: 215, sb_guard_a_sleep: 215, sb_guard_b_stand: 215, sb_guard_b_sleep: 215, sb_cook_stand: 212, sb_cook_sleep: 212, sb_kid_stand: 195, sb_kid_sleep: 195,
    sb_dog_sleep: 56, sb_dog_wag: 72, sb_bird_sleep: 28,
    sb_prop_cradle_sleep: 180, sb_prop_plate: 26, sb_prop_door_closed: 300, sb_prop_door_open: 300, sb_prop_curtain: 330, sb_prop_wheel: 150,
    sb_prop_thread_short: 70, sb_prop_thread_mid: 120, sb_prop_thread_long: 176, sb_prop_bed: 240, sb_prop_candle_lit: 90, sb_prop_candle_out: 90,
    /* 레이어 소품(VISUAL_PLAN §5): 배경을 꾸미는 종이 조각. 누름을 받지 않는다 */
    sb_layer_chandelier: 150, sb_layer_flower_garland: 70, sb_layer_bunting: 70, sb_layer_candle_stand: 260, sb_layer_vase_roses: 120, sb_layer_rose_bush: 130, sb_layer_mushrooms: 60,
    sb_layer_cobweb: 120, sb_layer_pot_rack: 110, sb_layer_bread_basket: 90, sb_layer_wake_burst: 300, sb_layer_thorn_vine: 320, sb_layer_thorn_top: 90,
    sb_prop_bush_closed: 300, sb_prop_bush_open: 300, sb_prop_tree_small: 110, sb_prop_tree_big: 300, sb_prop_table: 110, sb_prop_shelf: 60, sb_prop_bell: 70,
  };
  FC.forEach(c => { HT[`sb_fairy_${c}_stand`] = 205; HT[`sb_fairy_${c}_wand`] = 215; });
  ['mirror', 'heart', 'bubble', 'shoes', 'note', 'flute'].forEach(g => { HT[`sb_prop_gift_${g}`] = 44; });
  /* 그림이 보는 쪽(SPEC §2-3) — 앞모습은 'front'(뒤집지 않음) */
  const NAT = { sb_pr_climb: 'right', sb_pr_reach: 'right', sb_pr_lie: 'left', sb_young_peek: 'left', sb_old_stand: 'left', sb_old_sulk: 'left',
    sb_granny_spin: 'left', sb_granny_startle: 'left', sb_grandpa_point: 'right', sb_prince_tiptoe: 'right', sb_prince_kneel: 'left',
    sb_dog_sleep: 'left', sb_dog_wag: 'left', sb_bird_sleep: 'left', sb_layer_cobweb: 'left' };
  const FL = 528;                       // 바닥(발끝 y)
  let TABLE_Y = 207;                    // 2·3·11장 식탁 윗선. 배경마다 잰 값으로 dress() 가 바꾼다(hall_v2 260, chapel_v2 254 — 접시는 띠 윗선에 얹힌다)
  const BGS = ['sb_bg_room_v2', 'sb_bg_hall_v2', 'sb_bg_stairs_low', 'sb_bg_tower', 'sb_bg_bedroom_v2', 'sb_bg_outside_v2', 'sb_bg_kitchen_v2', 'sb_bg_chapel_v2', 'sb_bg_outside_v3', 'sb_bg_bedroom_night_lb'];   // outside_v3: 9장 백 년 뒤 크로스페이드(같은 구도)
  const src = k => AS + k + '.webp';    // 배경·스프라이트 모두 파일 이름 전체(sb_…)로 부른다
  const BGBOX = { x: -40, y: -24, w: 1080, h: 1080 * 992 / 1760 };
  // 낮은 돌계단 그림에서 잰 바닥, 열 단의 윗면, 문 앞의 발 디딜 자리. 먼 장면의 문 안쪽은 높이가 142다.
  const STAIRS = [[92, 539], [153, 521], [217, 501], [281, 482], [344, 464], [407, 445],
    [472, 427], [534, 408], [597, 390], [660, 373], [724, 355], [795, 339]];
  const STEP_MS = 360;
  const hOf = f => HT[f] || 200;
  const artOK = {}, bgOK = {};
  const SPINDLE = [-70, -128], REACH_TIP = [58, -128], BED_TOP = -81, WAND_TIP = [58, -222];
  const COLOR = ['#A93B32', '#E8703A', '#D9A94E', '#3F6B4F', '#3E7CB1', '#7A4E86'];

  /* ================= 자리표시(그림이 없을 때) ================= */
  const WHO = { pr: '공주', king: '왕', queen: '왕비', fairy_red: '빨강 요정', fairy_orange: '주황 요정', fairy_yellow: '노랑 요정', fairy_green: '초록 요정', fairy_blue: '파랑 요정', fairy_purple: '보라 요정',
    young: '막내 요정', old: '잊힌 요정', granny: '물레 할머니', prince: '왕자', grandpa: '할아버지', maid: '시녀', guard_a: '경비병', guard_b: '경비병', cook: '요리사', kid: '꼬마' };
  const POSE = { stand: '서기', climb: '오름', reach: '손 뻗음', yawn: '하품', lie: '누움', wake: '깨어남', wave: '인사',
    joy: '기쁨', surprise: '놀람', command: '명령', worry: '걱정', wand: '지팡이', peek: '내다봄', sulk: '삐죽', smile: '웃음', spin: '실 잣기', startle: '깜짝', tiptoe: '살금', kneel: '무릎', point: '가리킴', sleep: '잠' };
  const PROPN = { cradle_sleep: '요람', plate: '금 접시', door_closed: '문', door_open: '열린 문', curtain: '커튼', wheel: '물레', thread_short: '짧은 실', thread_mid: '중간 실', thread_long: '긴 실',
    bed: '침대', candle_lit: '촛대', candle_out: '꺼진 촛대', bush_closed: '가시덤불', bush_open: '열린 덤불', tree_small: '작은 나무', tree_big: '큰 나무', table: '탁자', shelf: '선반', bell: '종',
    gift_mirror: '거울', gift_heart: '마음', gift_bubble: '말', gift_shoes: '춤', gift_note: '노래', gift_flute: '피리' };
  const BODYC = { pr: '#E7A2B2', king: '#A93B32', queen: '#1F2A56', fairy_red: '#A93B32', fairy_orange: '#E8703A', fairy_yellow: '#D9A94E', fairy_green: '#3F6B4F', fairy_blue: '#3E7CB1', fairy_purple: '#7A4E86',
    young: '#9CC7DD', old: '#A9A39B', granny: '#6B4A32', prince: '#3F6B4F', grandpa: '#6B4A32', maid: '#1F2A56', guard_a: '#A93B32', guard_b: '#A93B32', cook: '#E8703A', kid: '#3F6B4F' };
  const GOWN = new Set(['pr', 'queen', 'old', 'maid', 'young', 'fairy_red', 'fairy_orange', 'fairy_yellow', 'fairy_green', 'fairy_blue', 'fairy_purple']);
  const SKIN = '#F3D9B8', CREAM = '#F6ECD8', GOLD = '#D9A94E', BARK = '#6B4A32', FONT = "'Pretendard Variable', Pretendard, sans-serif";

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
    const id = f.replace(/^sb_/, '');
    const nat = NAT[f] || 'front', dx = nat === 'left' ? -1 : nat === 'right' ? 1 : 0;
    const eyes = (cx, cy, r, sleepy) => [-1, 1].forEach(s => (sleepy
      ? Pth(`M${cx + s * r * .36 - r * .18 + dx * r * .2} ${cy} q${r * .18} ${r * .16} ${r * .36} 0`, 'none', { stroke: '#2E241C', 'stroke-width': 2, 'stroke-linecap': 'round' })
      : C(cx + s * r * .36 + dx * r * .25, cy, Math.max(2.5, r * .1), '#2E241C')));
    if (/^prop_gift_/.test(id)) {
      const k = id.slice(10);
      if (k === 'mirror') { E(w / 2, h * .45, w * .32, h * .4, GOLD); E(w / 2, h * .45, w * .22, h * .3, '#dfe6ee'); }
      else if (k === 'heart') { C(w * .36, h * .38, w * .2, '#E8703A'); C(w * .64, h * .38, w * .2, '#E8703A'); Pth(`M${w * .18} ${h * .48} L${w * .5} ${h * .85} L${w * .82} ${h * .48}Z`, '#E8703A'); }
      else if (k === 'bubble') { R(w * .1, h * .15, w * .8, h * .55, w * .2, CREAM); Pth(`M${w * .3} ${h * .7} L${w * .25} ${h * .92} L${w * .48} ${h * .7}Z`, CREAM); }
      else if (k === 'shoes') { E(w * .3, h * .62, w * .22, h * .2, '#3F6B4F'); E(w * .7, h * .62, w * .22, h * .2, '#3F6B4F'); }
      else if (k === 'note') { C(w * .4, h * .72, w * .17, '#3E7CB1'); R(w * .5, h * .12, w * .07, h * .6, 2, '#3E7CB1'); }
      else R(w * .08, h * .4, w * .84, h * .2, h * .1, '#7A4E86');
      return g;
    }
    if (/^prop_/.test(id)) {
      const k = id.slice(5), nm = PROPN[k] || k;
      switch (k) {
        case 'cradle_sleep': R(w * .08, h * .3, w * .84, h * .42, 14, BARK); Pth(`M${w * .05} ${h * .72} Q${w * .5} ${h * 1.05} ${w * .95} ${h * .72}Z`, '#8a5a38'); label(nm, w / 2, h * .55, CREAM, 14); break;
        case 'plate': E(w / 2, h / 2, w * .48, h * .46, GOLD); E(w / 2, h / 2, w * .38, h * .32, '#E9C877'); break;
        case 'door_closed': case 'door_open': Pth(`M${w * .05} ${h} V${h * .3} A${w * .45} ${w * .45} 0 0 1 ${w * .95} ${h * .3} V${h}Z`, BARK);
          if (k === 'door_open') R(w * .3, h * .3, w * .4, h * .7, 0, '#2E241C'); label(nm, w / 2, h * .6, CREAM, 14); break;
        case 'curtain': R(0, 0, w, h, 4, '#A93B32'); R(0, h * .12, w, 10, 0, GOLD); label(nm, w / 2, h * .5, CREAM, 14); break;
        case 'wheel': C(w * .55, h * .62, h * .36, 'none', { stroke: BARK, 'stroke-width': 10 }); [0, 60, 120].forEach(a => R(w * .55 - 2, h * .62 - h * .36, 4, h * .72, 1, BARK, { transform: `rotate(${a} ${w * .55} ${h * .62})` }));
          Pth(`M${w * .22} ${h * .5} L${w * .12} ${h * .1}`, 'none', { stroke: '#A9A39B', 'stroke-width': 7, 'stroke-linecap': 'round' }); label(nm, w * .55, h * .98, BARK, 13); break;
        case 'thread_short': case 'thread_mid': case 'thread_long': R(w / 2 - 7, 0, 14, h - 14, 4, CREAM, { stroke: '#cdbd9b', 'stroke-width': 1 }); C(w / 2, h - 8, 8, CREAM); break;
        case 'bed': R(w * .03, h * .22, w * .94, h * .78, 6, BARK); R(w * .08, h * .45, w * .84, h * .3, 8, CREAM); R(w * .08, h * .62, w * .84, h * .1, 0, '#E7A2B2'); R(0, 0, w, h * .12, 3, GOLD); label(nm, w / 2, h * .9, CREAM, 14); break;
        case 'candle_lit': case 'candle_out': R(w * .3, h * .35, w * .4, h * .65, 3, CREAM);
          if (k === 'candle_lit') Pth(`M${w / 2} ${h * .03} Q${w * .85} ${h * .22} ${w / 2} ${h * .34} Q${w * .15} ${h * .22} ${w / 2} ${h * .03}Z`, '#E8703A'); else R(w * .4, h * .28, w * .2, 3, 1, '#A9A39B'); break;
        case 'bush_closed': case 'bush_open': E(w * .25, h * .62, w * .25, h * .36, '#3F6B4F'); E(w * .5, h * .5, w * .27, h * .46, '#3F6B4F'); E(w * .75, h * .62, w * .25, h * .36, '#3F6B4F');
          [[.2, .6], [.35, .4], [.65, .4], [.8, .6], [.5, .7]].forEach(([a, b]) => C(w * a, h * b, 6, '#A93B32'));
          if (k === 'bush_open') R(w / 2 - 22, h * .25, 44, h * .75, 0, '#1b2a20'); label(nm, w / 2, h * .96, '#2E241C', 14); break;
        case 'tree_small': case 'tree_big': R(w / 2 - 6, h * .45, 12, h * .55, 2, BARK); C(w / 2, h * .3, w * .4, '#3F6B4F');
          if (k === 'tree_big') { C(w * .25, h * .42, w * .26, '#3F6B4F'); C(w * .75, h * .42, w * .26, '#3F6B4F'); } break;
        case 'table': R(w * .02, 0, w * .96, h * .22, 4, '#8a5a38'); R(w * .08, h * .22, 12, h * .78, 2, BARK); R(w * .92 - 12, h * .22, 12, h * .78, 2, BARK); label(nm, w / 2, h * .16, CREAM, 12); break;
        case 'shelf': R(0, h * .3, w, h * .5, 4, BARK); R(w * .15, h * .05, w * .12, h * .25, 2, CREAM); R(w * .3, h * .05, w * .1, h * .25, 2, CREAM); label(nm, w * .6, h * .62, CREAM, 14); break;
        case 'bell': Pth(`M${w * .5 - 8} ${h * .05} h16 L${w * .95} ${h * .85} H${w * .05}Z`, GOLD); C(w / 2, h * .92, 7, BARK); break;
        default: R(0, 0, w, h, Math.min(w, h) * .2, GOLD); label(nm, w / 2, h / 2, '#2E241C', 13);
      }
      return g;
    }
    if (id.startsWith('dog_') || id.startsWith('bird_')) {
      const sl = /sleep/.test(id);
      if (id.startsWith('dog_')) {
        E(w * .55, h * .62, w * .42, h * .36, CREAM); E(w * .22, h * .5, w * .16, h * .3, CREAM); R(w * .08, h * .22, w * .1, h * .3, 4, BARK); R(w * .24, h * .2, w * .1, h * .28, 4, BARK);
        if (sl) Pth(`M${w * .12} ${h * .5} q${w * .05} ${h * .1} ${w * .1} 0`, 'none', { stroke: '#2E241C', 'stroke-width': 2 }); else C(w * .15, h * .5, 3, '#2E241C');
        label(WHO.dog || '강아지', w * .55, h * .66, BARK, 11);
      } else { E(w / 2, h * .55, w * .42, h * .42, GOLD); Pth(`M${w * .1} ${h * .5} L${w * .0} ${h * .6} L${w * .12} ${h * .65}Z`, '#E8703A'); }
      return g;
    }
    const m = /^(pr|king|queen|fairy_(?:red|orange|yellow|green|blue|purple)|young|old|granny|prince|grandpa|maid|guard_[ab]|cook|kid)_(.+)$/.exec(id);
    if (!m) { R(0, 0, w, h, 10, GOLD); label(id, w / 2, h / 2, '#2E241C', 13); return g; }
    const who = m[1], pose = m[2], body = BODYC[who], name = WHO[who] + ' ' + (POSE[pose] || pose), lying = pose === 'lie', sleepy = /sleep/.test(pose);
    const hairC = { pr: GOLD, queen: BARK, king: '#4a3322', old: '#F4F6FA', prince: '#2E241C', grandpa: '#F4F6FA', granny: CREAM, kid: '#4a3322' }[who] || BARK;
    if (lying) {                                           // 누운 공주: 머리 왼쪽, 몸 가로
      const r = h * .38;
      R(r * 1.6, h * .28, w - r * 1.6 - 4, h * .62, 12, '#E7A2B2'); C(r + 4, h * .5, r, SKIN); Pth(`M${4} ${h * .5} q${r} ${-r * 1.4} ${r * 2} 0 q${-r} ${-r * .3} ${-r * 2} 0Z`, GOLD);
      eyes(r + 4, h * .52, r, true); label(name, w * .6, h * .62, CREAM, 14); return g;
    }
    const half = /^(wake|peek|kneel)$/.test(pose), sit = who === 'granny';
    const r = Math.min(h * .195, w * .3), cx = pose === 'peek' ? w * .3 : w / 2, by = 2 * r - 4, bw = Math.min(w * .84, r * 3.1), bh = h - by;
    if (sit) R(w * .1, h * .8, w * .8, h * .2, 4, BARK);
    const bodyH = sit ? bh * .8 : bh;
    if (GOWN.has(who)) Pth(`M${cx - bw * .3} ${by} L${cx + bw * .3} ${by} L${cx + bw / 2} ${by + bodyH} L${cx - bw / 2} ${by + bodyH}Z`, body); else R(cx - bw / 2, by, bw, bodyH, 12, body, pose === 'tiptoe' ? { transform: `rotate(8 ${cx} ${h})` } : {});
    if (who === 'king') { R(cx - bw * .5, by, bw, bodyH * .9, 8, '#A93B32'); }
    if (who === 'guard_a' || who === 'guard_b') R(cx - bw * .2, by + 8, bw * .4, bodyH * .5, 4, CREAM);
    if (who === 'maid' || who === 'cook' || who === 'kid') R(cx - bw * .3, by + bodyH * .25, bw * .6, bodyH * .5, 6, CREAM);
    C(cx, r, r, SKIN);
    if (who === 'pr' || who === 'queen') { Pth(`M${cx - r} ${r} Q${cx} ${-r * .5} ${cx + r} ${r} Q${cx} ${r * .4} ${cx - r} ${r}Z`, hairC); if (who === 'pr') { R(cx + r * .6, r, r * .4, h * .35, r * .2, GOLD); Pth(`M${cx - r * .4} ${-r * .05} l${r * .4} ${-r * .5} l${r * .4} ${r * .5}Z`, GOLD); } else E(cx, -r * .1, r * .6, r * .5, hairC); }
    else if (who === 'king') { R(cx - r * .8, -r * .1, r * 1.6, r * .35, 3, GOLD); Pth(`M${cx - r * .7} ${r * 1.3} Q${cx} ${r * 2} ${cx + r * .7} ${r * 1.3}Z`, hairC); }
    else if (who.startsWith('fairy') || who === 'young') Pth(`M${cx - r * 1.1} ${r * .3} L${cx} ${-r * .9} L${cx + r * 1.1} ${r * .3}Z`, body);
    else if (who === 'old') Pth(`M${cx - r} ${r} Q${cx} ${-r * .6} ${cx + r} ${r} Q${cx} ${r * .3} ${cx - r} ${r}Z`, hairC);
    else if (who === 'prince') R(cx - r * .7, -r * .15, r * 1.4, r * .3, 3, GOLD);
    else if (who === 'grandpa') { E(cx, r * .1, r * 1.4, r * .25, GOLD); Pth(`M${cx - r * .7} ${r * 1.2} Q${cx} ${r * 2} ${cx + r * .7} ${r * 1.2}Z`, hairC); }
    else if (who === 'granny') Pth(`M${cx - r * 1.1} ${r * 1.1} Q${cx - r * 1.2} ${-r * .3} ${cx} ${-r * .3} Q${cx + r * 1.2} ${-r * .3} ${cx + r * 1.1} ${r * 1.1} Q${cx} ${r * .2} ${cx - r * 1.1} ${r * 1.1}Z`, CREAM);
    else if (who === 'cook') R(cx - r * .6, -r * .9, r * 1.2, r * .9, 6, '#fff');
    else if (who.startsWith('guard')) Pth(`M${cx - r} ${r * .5} Q${cx} ${-r * 1.1} ${cx + r} ${r * .5}Z`, CREAM);
    eyes(cx, r + 2, r, sleepy);
    if (['joy', 'smile', 'wave', 'wake', 'stand'].includes(pose) && who === 'old') Pth(`M${cx - r * .3} ${r * 1.4} q${r * .3} ${pose === 'smile' ? r * .25 : 0} ${r * .6} 0`, 'none', { stroke: '#6B4A32', 'stroke-width': 2 });
    if (pose === 'sulk') Pth(`M${cx - r * .3} ${r * 1.5} q${r * .3} ${-r * .25} ${r * .6} 0`, 'none', { stroke: '#6B4A32', 'stroke-width': 2 });
    if (pose === 'wand' || pose === 'command') R(cx + bw * .45, -h * .02, 6, h * .5, 3, BARK, { transform: `rotate(20 ${cx + bw * .45} ${h * .3})` });
    if (who === 'old') Pth(`M${cx + bw * .5} ${by + bodyH * .2} q${r * .6} ${-r * .3} ${r * .2} ${bodyH * .8}`, 'none', { stroke: BARK, 'stroke-width': 4 });
    if (pose === 'point') R(cx + r * .6, by + 10, w * .38, 10, 5, SKIN);
    label(name, cx, by + bodyH * .55, CREAM, Math.max(10, Math.min(15, bw / 5.2)));
    return g;
  }
  /* 그림 한 장(있으면 그림, 없으면 자리표시): 위 왼쪽 (x,y), 크기 w×h */
  function sprite(T, parent, f, x, y, w, h) {
    if (artOK[f]) return T.el('image', { href: src(f), x, y, width: w, height: h, preserveAspectRatio: 'none' }, parent);
    const g = placeholder(T, T.el('g', { transform: `translate(${x},${y})` }, parent), f, w, h);
    return g.parentNode;
  }

  /* 배경 자리표시: 종이 한 장 + 요소 2~3개 + 장면 이름표 */
  const BGPH = {
    sb_bg_room_v2: { sky: CREAM, gnd: GOLD, name: '아기 방', shapes: () => [['path', { d: 'M120 330 V190 A70 70 0 0 1 260 190 V330Z', fill: '#B9D3E4' }], ['rect', { x: 780, y: 20, width: 90, height: 190, fill: '#A93B32' }]] },
    sb_bg_hall_v2: { sky: CREAM, gnd: BARK, name: '잔치 홀', shapes: () => [['rect', { x: -40, y: 207, width: 1080, height: 55, fill: BARK }], ['rect', { x: -40, y: 207, width: 1080, height: 10, fill: GOLD }]] },
    sb_bg_stairs: { sky: '#B8AFA3', gnd: '#8f877c', name: '탑 계단', shapes: () => STAIRS.slice(1).map(([x, y]) => ['rect', { x: x - 32, y, width: 80, height: 16, fill: '#eed6ad' }]) },
    sb_bg_tower:   { sky: '#B8AFA3', gnd: GOLD, name: '탑 꼭대기 방', shapes: () => [['path', { d: 'M440 300 V150 A60 60 0 0 1 560 150 V300Z', fill: '#B9D3E4' }]] },
    sb_bg_bedroom_v2: { sky: CREAM, gnd: GOLD, name: '공주 침실', shapes: () => [['path', { d: 'M780 330 V190 A70 70 0 0 1 920 190 V330Z', fill: '#B9D3E4' }]] },
    sb_bg_outside_v2: { sky: '#EEF3F7', gnd: '#9DBB7A', name: '성 밖 (덤불 자리 비움)', shapes: () => [['ellipse', { cx: 250, cy: 430, rx: 340, ry: 130, fill: '#3F6B4F' }], ['ellipse', { cx: 800, cy: 450, rx: 320, ry: 130, fill: '#3F6B4F' }], ['rect', { x: 440, y: 170, width: 120, height: 200, fill: CREAM }], ['rect', { x: 400, y: 120, width: 40, height: 250, fill: CREAM }], ['rect', { x: 560, y: 120, width: 40, height: 250, fill: CREAM }], ['rect', { x: 380, y: 480, width: 240, height: 120, fill: '#D9C79C' }]] },
    sb_bg_kitchen_v2: { sky: CREAM, gnd: '#B8AFA3', name: '부엌', shapes: () => [['path', { d: 'M60 420 V220 A110 110 0 0 1 280 220 V420Z', fill: BARK }], ['ellipse', { cx: 170, cy: 370, rx: 60, ry: 36, fill: '#E8703A' }]] },
    sb_bg_chapel_v2: { sky: CREAM, gnd: '#B8AFA3', name: '예배당', shapes: () => [['path', { d: 'M420 120 V60 A80 80 0 0 1 580 60 V120Z', fill: '#B9D3E4' }], ['rect', { x: 440, y: 20, width: 28, height: 90, fill: '#A93B32' }], ['rect', { x: 468, y: 20, width: 28, height: 90, fill: GOLD }], ['rect', { x: 496, y: 20, width: 28, height: 90, fill: '#3F6B4F' }], ['rect', { x: 524, y: 20, width: 28, height: 90, fill: '#3E7CB1' }], ['rect', { x: -40, y: 207, width: 1080, height: 55, fill: BARK }], ['rect', { x: -40, y: 207, width: 1080, height: 10, fill: GOLD }]] },
  };
  /* 8장 "촛불도 잠들고": 밝은 침실 위에 밤 빛 상자 침실(bedroom_night_lb, 같은 구도)을 2.4초 크로스페이드로 얹는다(VISUAL_PLAN 재기획 2 A). 그림이 없으면 옛 남색 틴트 */
  function bedroomNight(T, instant) {
    if (!bgOK.sb_bg_bedroom_night_lb) { const t = T.el('rect', { x: -60, y: -40, width: 1120, height: 660, fill: '#1F2A56', opacity: instant ? .22 : 0 }, T.bg); if (!instant) T.anim(t, [{ opacity: 0 }, { opacity: .22 }], 1200).then(() => t.setAttribute('opacity', .22), () => {}); return t; }
    const im = T.el('image', { href: src('sb_bg_bedroom_night_lb'), x: BGBOX.x, y: BGBOX.y, width: BGBOX.w, height: BGBOX.h, preserveAspectRatio: 'none', opacity: instant ? 1 : 0 }, T.bg);
    if (!instant) T.anim(im, [{ opacity: 0 }, { opacity: 1 }], 2400).then(() => im.setAttribute('opacity', 1), () => {});
    return im;
  }
  /* 막내 요정의 잠 마법: 요정은 침대 왼쪽 제자리에서 지팡이를 흔들고, 빛 알갱이가 잠들 사람에게 날아간다
     (요정이 줄을 따라 걸으면 침대 앞을 지나며 잠든 공주를 가린다 — 2026-10-24 사용자 검수) */
  function spellMote(T, x0, y0, x1, y1, ms = 600) {
    const g = T.el('g', {}, T.fx); g.style.pointerEvents = 'none';
    T.el('circle', { cx: 0, cy: 0, r: 9, fill: '#9CC7DD', opacity: .45 }, g); T.el('circle', { cx: 0, cy: 0, r: 4.5, fill: '#F4F6FA' }, g);
    const an = g.animate([{ transform: `translate(${x0}px,${y0}px)` }, { transform: `translate(${(x0 + x1) / 2}px,${Math.min(y0, y1) - 60}px)`, offset: .5 }, { transform: `translate(${x1}px,${y1}px)` }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' });
    return an.finished.then(() => g.remove(), () => g.remove());
  }
  function bgImage(T, key) {
    if (key === 'sb_bg_stairs' && bgOK.sb_bg_stairs_low) key = 'sb_bg_stairs_low';
    if (bgOK[key]) return T.el('image', { href: src(key), x: BGBOX.x, y: BGBOX.y, width: BGBOX.w, height: BGBOX.h, preserveAspectRatio: 'none' }, T.bg);
    const d = BGPH[key], g = T.el('g', {}, T.bg);
    T.el('rect', { x: BGBOX.x, y: BGBOX.y, width: BGBOX.w, height: BGBOX.h, fill: d.sky }, g);
    T.el('rect', { x: BGBOX.x, y: 412, width: BGBOX.w, height: 200, fill: d.gnd }, g);
    d.shapes().forEach(([t, a]) => T.el(t, a, g));
    T.el('text', { x: 500, y: 52, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#6B4A32', 'font-family': FONT, opacity: .85, text: '(그림 자리) 배경: ' + d.name }, g);
    return g;
  }

  /* ================= 배우·소품 ================= */
  /* poses = { 이름: [그림, 높이] }. a.look(자세, 방향) — 그림이 보는 쪽이 다르면 뒤집는다 (앞모습은 뒤집지 않는다) */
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
    a.pos.style.pointerEvents = 'none';   // 누르는 대상이 아닌 배우·소품이 대상 위를 덮어 누름을 가로채지 않게(2026-10-22). 대상은 hitBox 가 연다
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
  /* 실내 장면별 사람 배율(2026-11-01 사용자 크기 점검): 아기 방·부엌은 창·벽난로에 견줘 사람이 작아 보였다. 사람(a.big)만 키우고 소품은 그대로 */
  const SCN = { sb_bg_room_v2: 1.21, sb_bg_kitchen_v2: 1.2 };   // 2026-12-08: 세로도 가로 자리 그대로라 같은 배율(예전엔 세로 전용 좁은 자리라 가로만 키웠다)
  let SC = 1;
  function put(T, a, x, y, { look, to, s = 1 } = {}) {
    T.world.appendChild(a.pos); a.pos.getAnimations().forEach(n => n.cancel()); a.pos.style.display = ''; a.pos.style.opacity = ''; a.pos.style.translate = '';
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
  const tint = (T, fill, op) => T.el('rect', { x: -60, y: -40, width: 1120, height: 660, fill, opacity: op }, T.bg);
  const sfx = (T, name, vol, fb) => AudioFX.sfx(name, vol) || (fb && fb());
  const sparkleSfx = T => AudioFX.sfx('sparkle', .4) || T.tone([700, 1400], .3, { vol: .15 });

  /* ================= 코드로 그리는 것 (SPEC §5) ================= */
  /* 누르는 자리 넓히기: 배우 맨 앞 자식으로 투명 사각 */
  function hitBox(T, a, w = 100, h = 100) {
    const lw = w / a.scale, lh = h / a.scale;
    const r = T.el('rect', { x: -lw / 2, y: -lh, width: lw, height: lh, fill: '#000', 'fill-opacity': 0 }, a.pos);
    a.pos.insertBefore(r, a.body); a.hit = a.pos; a.hitRect = r; a.pos.style.pointerEvents = 'auto';
    return a;
  }
  /* 줄 전체·화면 전체 누르기 자리 (T.world 맨 앞) */
  const hitRect = (T, x, y, w, h) => T.el('rect', { x, y, width: w, height: h, fill: '#000', 'fill-opacity': 0 }, T.world);
  /* 짝 맞춤 줄: 색지 띠 한 장이 위에서 아래로 자란다 */
  function strip(T, x, y0, y1) {
    const g = T.paper(T.world, [['rect', { x: -5, y: 0, width: 10, height: y1 - y0, rx: 5, fill: '#E8703A' }]], { filter: 'url(#pp)' });
    g.style.pointerEvents = 'none';
    g.animate([{ transform: `translate(${x}px,${y0}px) scaleY(0)` }, { transform: `translate(${x}px,${y0}px) scaleY(1)` }], { duration: 350, easing: 'ease-out', fill: 'forwards' });
    return g;
  }
  /* 반짝: 네 꼭짓점 별이 퍼졌다 사라진다 (지팡이 빛·손끝 별빛) */
  function twinkle(T, x, y, color, n = 5, r = 46) {
    const k = r >= 30 ? 1.7 : 1;
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, dx = Math.cos(a) * r, dy = Math.sin(a) * r;
      const p = T.paper(T.world, [['path', { d: 'M0,-8 L2,-2 L8,0 L2,2 L0,8 L-2,2 L-8,0 L-2,-2Z', fill: color }]], {});
      p.style.pointerEvents = 'none';
      p.animate([{ transform: `translate(${x}px,${y}px) scale(${.4 * k})`, opacity: 1 }, { transform: `translate(${x + dx * .6}px,${y + dy * .6}px) scale(${1.2 * k})`, opacity: 1, offset: .4 },
        { transform: `translate(${x + dx}px,${y + dy}px) scale(${.3 * k})`, opacity: 0 }], { duration: 900, delay: i * 40, easing: 'ease-out', fill: 'both' }).finished.then(() => p.remove(), () => p.remove());
    }
  }
  /* 해·달 (9장): 해·달·해·달·해 다섯 번 하늘을 가로지른다. onSun3 는 세 번째(해)에 불린다 */
  async function sunMoon(T, onSun3) {
    for (let k = 0; k < 5; k++) {
      const sun = k % 2 === 0;
      /* 해·달 그림 (2026-10-29): 얼굴 없는 해 sm_sun_plain(632×619)·초승달 sb_moon_crescent(539×600, 사용자 결정으로 보름달 대신) */
      const g = T.paper(T.world, [sun ? ['image', { href: AS + 'sm_sun_plain.webp', x: -55, y: -55 * 619 / 632, width: 110, height: 110 * 619 / 632, preserveAspectRatio: 'none' }]
        : ['image', { href: AS + 'sb_moon_crescent.webp', x: -27, y: -30, width: 60 * 539 / 600, height: 60, preserveAspectRatio: 'none' }]], {});
      g.style.pointerEvents = 'none';
      T.world.insertBefore(g, T.world.firstChild);
      let nt = null;
      if (!sun) { nt = tint(T, '#1F2A56', 0); T.anim(nt, [{ opacity: 0 }, { opacity: .25 }], 300); }
      if (k === 2 && onSun3) onSun3();
      await g.animate([{ transform: 'translate(-60px,250px)' }, { transform: 'translate(500px,70px)', offset: .5 }, { transform: 'translate(1060px,250px)' }], { duration: 1100, easing: 'linear' }).finished.catch(() => {});   /* 2026-10-29 1500→1100: 해·달 다섯 번이 8초를 넘겨 읽어 주기 시간 제한에 걸렸다 */
      g.remove();
      if (nt) { await T.anim(nt, [{ opacity: .25 }, { opacity: 0 }], 300); nt.remove(); }
    }
  }
  /* 같은 장면 안 배경 바꾸기: 크림 종이가 덮였다 걷힌다 */
  async function veil(T, change) {
    const r = T.el('rect', { x: -60, y: -40, width: 1120, height: 660, fill: '#F5EFE9', opacity: 0 }, T.fx);
    await T.anim(r, [{ opacity: 0 }, { opacity: 1 }], 350); r.setAttribute('opacity', 1);
    change(); T.fx.appendChild(r);
    await T.anim(r, [{ opacity: 1 }, { opacity: 0 }], 350); r.remove();
  }
  /* 걷기: 이동하는 동안 폴짝폴짝 + 발소리 */
  function walk(T, a, x, y, ms, { h = 4, hd = 420, snd = 'step_wood', vol = .3, ease = 'linear' } = {}) {
    let go = true;
    const p = a.move(x, y, ms, ease).then(() => { go = false; });
    (async () => { while (go) { if (snd) sfx(T, snd, vol); a.hop(h, hd); await T.sleep(hd); } })();
    return p;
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
    let afterIntro = null; // 시작 음악이 끝나면 한 번 — 배경 음악 켜기 (아래 ElevenLabs 배경 음악에서 채운다)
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
    if (T.fx) T.fx.style.pointerEvents = 'none';   // 효과 글자(pop)가 누르는 대상을 덮지 않게
    const { sleep, camSnap, tr } = T;
    const GAP = 700, SCENE_END = 1500,   /* 2026-10-22 대사 뒤·장면 끝 쉼을 줄임(전환이 느리다는 지적) */ WALK = 3000;
    const say = async text => { await T.say(text); await sleep(GAP); };
    const vo = k => { const u = Narrator.voiceLine(k); return u && AudioFX.voice(u); };   // 말풍선 없는 소리(count1~7)
    /* 소리 큐: 놀이에서만 만화 소리, 읽어 주기에서는 장면 시작 배경 소리(낮은 볼륨·4초 이내)만 */
    const amb = (name, v = .28, d = 4) => { try { const rd = T.reading(); AudioFX.ambient(name, { vol: rd ? Math.min(v, .18) : v, dur: rd ? Math.min(d, 4) : d }); } catch (e) { /* 소리 없이 */ } };
    const cue = (name, v) => { try { if (T.reading() && document.hidden && /^marimba_/.test(name)) return true; /* 화면 꺼짐: 화음 방지 */ return AudioFX.sfx(name, T.reading() ? v * .8 : v); } catch (e) { return false; } };
    const SCENE_AMB = { sb_bg_hall_v2: 'crowd_murmur_1', sb_bg_outside_v2: 'birds_chirp_1' };
    const bgAmb = key => { try { AudioFX.stopAmbient(.5); } catch (e) { /* */ } if (SCENE_AMB[key]) amb(SCENE_AMB[key], key === 'sb_bg_hall_v2' ? .2 : .28); };   // 읽기는 잔치 웅성 대신 조용히   // 배경이 바뀔 때마다(setBg) 이전 배경 소리를 끄고 새 장면 소리 시작
    const scene = key => { setBg(key); camHome(); };
    /* ---------- 세로 화면(2026-12-08 사용자 결정 '가로 자리 그대로 + 부드러운 시점 이동') ----------
       인물·소품은 가로와 같은 좌표·크기에 둔다(예전 세로 전용 좌표 가로·PCAM·PM·PW 는 없앴다: 8장 시녀가 침대에 겹치고 경비병이 잘리고,
       10장 왕자·강아지·탁자가 겹치고, 선반이 배경 창과 어긋나던 원인). 세로에서는 무대 폭 1000 가운데 약 450~780 만 보이므로
       장면 안 사건이 바뀔 때마다 카메라를 그쪽으로 부드럽게 옮긴다(see). 확대 1 이 기본, 무대 끝에 걸릴 때만 1.02~1.08,
       두 사람이 가까이 마주 보고 말하는 대목만 둘이 다 들어올 때 1.1~1.15 배(o.talk, 발끝이 잘리지 않게 바닥에 맞춘다). 전체 축소는 쓰지 않는다.
       세로 전용으로 남긴 것: 2장 많고 적음 고르기 줄(요정·접시 두 줄을 한 화면에서 견주어야 하므로 줄을 좁혀 작게, SX·RS).
       도우미는 tales/elves_shoemaker·beauty_beast 의 spanOf·union·seeAt·seeCZ·see 를 옮겨 왔다. 가로(meet)에서는 아무것도 하지 않는다 */
    const URLQ = new URLSearchParams(location.search);
    const P = () => T.viewWidth() < 990;
    const P0 = P();                                // 2장 고르기 줄은 시작할 때 화면 방향으로 정한다
    /* 세로 화면 2장 줄: 보이는 폭에 맞춰 줄과 문이 한 화면에 다 들어오는 가장 큰 배율(SPEC §12 권장 .55 를 바탕으로, 2026-12-08 넓은 화면은 크게:
       폰 412 폭(보이는 폭 약 500) .55, 375x667(약 630) .65, 아이패드 세로(약 780) .78) */
    const VW0 = T.viewWidth(), S_ROW = VW0 < 300 ? .36 : VW0 < 600 ? .55 : VW0 < 720 ? .65 : .78, SGAP = { .36: 32, .55: 50, .65: 60, .78: 72 }[S_ROW];
    const SLOT = i => 112 + 108 * i, SLOTP = i => 500 - 3.5 * SGAP + SGAP * i;
    const SX = i => (P0 ? SLOTP(i) : SLOT(i)), RS = P0 ? S_ROW : 1;
    const VPAD = 6;
    let SEEALL = [];   // 반 걸림 검사 대상(배우를 만든 뒤 채운다)
    const shown = a => a && a.pos && a.pos.isConnected && a.pos.style.display !== 'none';
    const spanOf = (it, other = false) => {
      if (Array.isArray(it)) return it;
      if (typeof it === 'number') return [it - 14, it + 14];
      if (it && it.look && shown(it) && (!other || +getComputedStyle(it.pos).opacity > .05)) { const hw = (it.w || 80) * (it.scale || 1) / 2; return [it.x - hw, it.x + hw]; }
      return null;
    };
    /* 옮겨 가는 중인 인물의 도착 자리: at(배우, x[, 자세]) → [왼, 오] */
    const at = (a, x, k) => { const hw = (k ? a.wOf(k) : a.w) * (a.scale || 1) / 2; return [x - hw, x + hw]; };
    const union = list => list.map(it => spanOf(it)).filter(Boolean).reduce((u, s) => (u ? [Math.min(u[0], s[0]), Math.max(u[1], s[1])] : [s[0], s[1]]), null);
    function seeAt(must, want, o, z) {
      const W = T.viewWidth() / z, hw = W / 2, M = union(must);
      if (!M) return { c: 500, bad: false };
      const lo = Math.max(hw, M[1] - hw + VPAD), hi = Math.min(1000 - hw, M[0] + hw - VPAD);
      if (lo > hi) return { c: Math.min(Math.max((M[0] + M[1]) / 2, hw), 1000 - hw), bad: true, tight: true };
      const U = want ? union([...must, ...want]) || M : M;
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
    let lastSee = null, camBusy = 0, camC = 500, camZ = 1, seeTok = 0;
    const see = (must, want = null, dur = 1100, o = {}) => {
      lastSee = [must, want, o]; seeTok++;
      if (!P()) return Promise.resolve();
      let cz; try { cz = seeCZ(must, want, o); } catch (e) { console.warn('see', e); return Promise.resolve(); }   // 시점 계산이 틀려도 이야기는 멈추지 않게
      const { c, z } = cz;
      if (URLQ.get('camlog')) (window.__sbCam = window.__sbCam || []).push({ c: Math.round(c), z, W: Math.round(T.viewWidth()), must: union(must), want: want && union(want), dur });   // 검수용(?camlog=1)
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
    const camHome = () => { camSnap(500, 280, 1); camC = 500; camZ = 1; seeTok++; };
    /* 훑기의 다음 시점: ms 뒤에 fn. 그 사이 다른 시점 이동(see)이 있었으면 하지 않는다(대사가 짧아 다음 사건이 먼저 왔을 때) */
    const later = (ms, fn) => { const t = seeTok; setTimeout(() => { if (t === seeTok) fn(); }, ms); };
    /* 지금 화면에 다 들어와 있나(세로) */
    const inView = a => { const s = spanOf(a); if (!s) return true; const hw = T.viewWidth() / camZ / 2; return s[0] >= camC - hw - 2 && s[1] <= camC + hw + 2; };
    /* 화면을 돌리면: 세로가 되면 마지막 시점으로, 가로가 되면 무대 전체로 */
    try { matchMedia('(orientation: portrait)').addEventListener('change', () => setTimeout(() => { try { document.getElementById('cam').getAnimations().forEach(a => a.cancel()); } catch (e) { /* 무시 */ } if (P()) { if (lastSee) { const v = seeCZ(...lastSee); camSnap(v.c, camY(v.z), v.z); camC = v.c; camZ = v.z; } } else camHome(); }, 120)); } catch (e) { /* 무시 */ }
    /* 효과 글자: 세로에서 지금 보는 폭 밖에 뜨면 안 보이므로 보는 폭 안쪽으로 당긴다(가로는 그대로) */
    const popV = (x, y, word, color) => {
      if (P() && x >= 0 && x <= 1000) { const hw = T.viewWidth() / camZ / 2, m = Math.min(hw * .6, 44 + [...String(word)].length * 19); x = Math.min(Math.max(x, camC - hw + m), camC + hw - m); }
      return T.pop(x, y, word, color);
    };
    /* 무대 1단위가 화면 몇 px 인지(세로 slice 는 폭·높이 중 큰 쪽) — 누르는 영역 짧은 변 88px(§2) */
    const UPX = () => { try { const sv = T.world.ownerSVGElement, r = sv.getBoundingClientRect(); if (!r.width) return 1; return /meet/.test(sv.getAttribute('preserveAspectRatio') || '') ? Math.min(r.width / 1000, r.height / 560) : Math.max(r.width / 1000, r.height / 560); } catch (e) { return 1; } };
    const HB = n => (P() ? Math.max(n, 88 / UPX()) : n);   // 세로에서만 넓힌다(가로는 그대로)
    AudioFX.preloadSfx(['intro_magic', 'finale_fairy', 'paper_down', 'paper_up', 'paper_tap', 'swish', 'whoosh', 'rattle', 'knock', 'sparkle', 'tada', 'bell', 'door', 'creak', 'step_wood', 'step_grass', 'blow', 'pop', 'doop', 'hop', 'crowd_murmur_1', 'birds_chirp_1', 'birds_chirp_2', 'marimba_1', 'marimba_2', 'marimba_3', 'marimba_4', 'marimba_5', 'marimba_6', 'marimba_7', 'question', 'ding_glock', 'sleepy_tuba', 'shimmer', 'boing', 'party_horn']);
    /* 클래식 한 토막(2026-10-31 사용자 지시): sounds/sfx/classical_<곡>.mp3 18초, CREDITS.md. 내레이션 동안 엔진이 자동으로 낮춘다(ambient 덕킹). 장면이 바뀌면 이 동화의 배경 소리 정리가 같이 끈다 */
    const classical = n => { try { elDip(18); const o = { vol: T.reading() ? .2 : .27, loop: false, fadeIn: .6, dur: 18 }; if (!AudioFX.ambient('classical_' + n, o)) setTimeout(() => { try { AudioFX.ambient('classical_' + n, o); } catch (e) { /* 무시 */ } }, 900); } catch (e) { /* 무시 */ } };
    try { AudioFX.preloadSfx(['classical_brahms_lullaby_box', 'classical_gymnopedie1']); } catch (e) { /* 무시 */ }
    /* 맨 끝 축하 음악(2026-10-31 사용자 지시): 서양 명작 동화 끝 음악 finale_fairy(9.5초, sounds/CREDITS.md). 내레이션 동안은 엔진이 자동으로 낮춘다(ambient 덕킹). 끝 화면 전에 곡 끝까지 기다린다 */
    let finaleEnd = 0;
    const finaleMusic = () => { try { elOff(1.5); const o = { vol: T.reading() ? .3 : .5, loop: false, fadeIn: .2, dur: 9.5 }; finaleEnd = Date.now() + 9500; if (!AudioFX.ambient('finale_fairy', o)) setTimeout(() => { try { AudioFX.ambient('finale_fairy', o); } catch (e) { /* */ } }, 900); } catch (e) { /* */ } };
    const finaleWait = () => (finaleEnd ? sleep(Math.max(0, Math.min(6000, finaleEnd - Date.now() - 600))) : Promise.resolve());
    /* ---------- 배경 음악·새 효과음 (2026-11-21 ElevenLabs, sounds/CREDITS.md 'ElevenLabs') ----------
       하프·첼레스타·현악 궁전 왈츠(el_sleeping_beauty_bgm). 〈자장가〉·〈짐노페디〉 한 토막 동안은 비켜 준다.
       시작 음악이 끝나면(첫 장면 넘김 또는 11초 뒤) 깔려 끝까지 되풀이한다. 내레이션 동안은 엔진이 낮추고(DUCK), 읽어 주기는 더 작게(놀이 .22·읽어 주기 .18).
       클래식 한 토막·대금 같은 다른 음악 동안은 비켜 주고(elDip), 크게 치는 소리 때 잠깐 낮추고(elHit), 끝 음악이 나오면 끈다(elOff) */
    const EL_MAIN = 'el_sleeping_beauty_bgm';
    try { AudioFX.preloadMusic(['el_sleeping_beauty_bgm']); AudioFX.preloadSfx(['el_thorn_grow', 'el_tiger_sneak']); } catch (e) { /* 무시 */ }
    const elVol = () => (T.reading() ? .18 : .22);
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
    const S = {
      L1: "왕과 왕비는 오래오래 아기를 기다렸어요. 드디어 예쁜 공주님이 태어났어요!",
      L2: "온 나라 사람들을 불러 잔치를 열자!",
      L3: "아기 공주는 요람에서 새근새근 잠을 잤어요.",
      L4: "요정 일곱 명을 아기의 대모로 모셨어요. 금 접시도 일곱 개 놓았지요.",
      L5: "그런데 저기, 요정이 한 명 더 왔어요!",
      Q1: "요정과 금 접시, 어느 쪽이 더 많아요? 더 많은 쪽을 톡 눌러요.",
      W1: "접시 하나에 요정 한 명… 어, 요정이 남았어요. 요정이 더 많아요. 다시 골라 봐요.",
      C1: "맞아요. 요정이 더 많아요. 요정 한 명은 접시가 없네요.",
      Q2: "그럼 더 적은 쪽은 어느 쪽일까요? 더 적은 쪽을 톡 눌러요.",
      W2: "요정은 더 많은 쪽이에요. 더 적은 쪽을 찾아봐요.",
      C2: "맞아요. 접시가 더 적어요. 일곱 개뿐이에요.",
      L6: "접시가 없는 요정은 누구일까요?",
      L7: "탑에 너무 오래 살아서 모두가 잊어버린 요정이었어요.",
      L8: "내 접시는 없구나… 나만 빼놓다니.",
      L9: "어이쿠, 깜빡했어요. 미안해요.",
      L10: "나는 맨 나중에 말할래.",
      L11: "예쁜 얼굴을 줄게.",
      L12: "상냥한 마음을 줄게.",
      L13: "고운 말씨를 줄게.",
      L14: "사뿐사뿐 춤을 줄게.",
      L15: "꾀꼬리 같은 노래를 줄게.",
      L16: "피리 솜씨를 줄게.",
      L17: "아기 공주는 잠결에 살짝 웃었어요.",
      L18: "열여섯 살이 되면 물레 바늘에 찔려 영영 깨어나지 않는 깊은 잠에 빠질 거야.",
      L19: "영영이 아니에요. 백 년이 지나면 깨어날 거예요. 그리고 왕자님이 올 거예요.",
      L20: "온 나라의 물레를 모두 치워라!",
      L21: "사람들은 마을의 물레를 모두 거두었어요. 탑 꼭대기까지는 소식이 닿지 않았지요.",   /* 2026-11-24 흐름 수정: 탑의 물레가 남은 까닭(범위)을 짚는다. 옛 줄 "물레는 모두 사라졌어요." */
      L22: "공주님이 열여섯 살이 되던 날, 왕과 왕비는 멀리 나들이를 갔어요.",
      L23: "공주님은 성 구석구석을 돌아다니다 탑 꼭대기까지 올라갔어요.",
      L24: "할머니, 뭐 하세요?",
      L25: "실을 잣고 있단다. 물레를 치우라는 말은 못 들었거든.",
      Q3: "할머니가 실을 잣고 있어요. 제일 긴 실은 어느 것일까요? 톡 눌러요.",
      W3a: "그 실은 제일 짧아요. 제일 긴 실을 찾아봐요.",
      W3b: "그 실보다 더 긴 실이 있어요. 다시 찾아봐요.",
      C3: "맞아요. 이 실이 제일 길어요.",
      Q4: "그럼 제일 짧은 실은 어느 것일까요? 톡 눌러요.",
      W4a: "그 실은 제일 길어요. 제일 짧은 실을 찾아봐요.",
      W4b: "그 실보다 더 짧은 실이 있어요. 다시 찾아봐요.",
      C4: "맞아요. 이 실이 제일 짧아요.",
      L26: "저도 해 볼래요!",
      L27: "아야… 졸려요…",
      L28: "어머나, 큰일 났네! 누구 없어요?",
      L29: "우리 아가, 막내 요정 말대로 백 년을 자는구나.",
      L30: "공주님이 혼자 깨면 외로울 거야. 모두 함께 자요.",
      L31: "촛불도 잠들고, 성 둘레에는 가시덤불이 높이높이 자랐어요.",
      L32: "백 년이 흘렀어요. 낮과 밤이 몇 번이나 지났을까요.",
      L33: "저 안에 공주님이 백 년째 자고 있대요.",
      L34: "제가 가 볼게요.",
      L35: "가시덤불이 왕자님에게만 길을 열어 주었어요.",
      L36: "쉿, 다들 자고 있어요.",
      L37: "왕자님은 발소리를 죽이고 걸었어요.",
      Q5: "모두 쿨쿨 자요. 탁자 아래에서 자는 강아지를 찾아봐요.",
      W5: "거긴 아니에요. 탁자 아래를 봐요.",
      C5: "맞아요. 강아지가 탁자 아래에서 자요.",
      Q6: "선반 위에서 자는 새를 찾아봐요.",
      W6: "거긴 아니에요. 선반 위를 봐요.",
      C6: "맞아요. 새가 선반 위에서 자요.",
      Q7: "요리사 옆에서 자는 꼬마를 찾아봐요.",
      W7: "거긴 아니에요. 요리사 옆을 봐요.",
      C7: "맞아요. 꼬마 요리사가 요리사 옆에서 자요.",
      L38: "바로 그때, 백 년이 꽉 찼어요. 공주님이 스스로 눈을 떴어요.",
      L39: "왕자님이세요? 오래 기다렸어요.",
      L40: "안녕하세요, 공주님.",
      L41: "성 안의 모두가 기지개를 켰어요.",
      L42: "그날 저녁 예배당에서 결혼식을 올렸지요. 이번에는 요정 여덟 명을 모두 불렀어요. 접시도 여덟 개!",
      L43: "나도 불러 줘서 고마워.",
      L44: "모두 손을 흔들며 인사했어요. 안녕!",
    };
    const loads = [];
    BGS.forEach(k => loads.push(T.preload(src(k)).then(ok => { bgOK[k] = ok; })));
    Object.keys(ASP).forEach(k => { const pr = T.preload(src(k)); loads.push(pr.then(ok => { artOK[k] = ok; if (ok && pr.img && pr.img.naturalHeight) ASP[k] = pr.img.naturalWidth / pr.img.naturalHeight; })); });
    await Promise.race([Promise.all(loads), new Promise(r => setTimeout(r, 4000))]);

    /* ---- 배우 (자세 이름: [그림, 높이]) ---- */
    const h = f => [f, HT[f]];
    const pr     = mk(T, { stand: h('sb_pr_stand'), climb: h('sb_pr_climb'), reach: h('sb_pr_reach'), yawn: h('sb_pr_yawn'), lie: h('sb_pr_lie'), wake: h('sb_pr_wake'), wave: h('sb_pr_wave') });
    const king   = mk(T, { joy: h('sb_king_joy'), surprise: h('sb_king_surprise'), command: h('sb_king_command'), worry: h('sb_king_worry') });
    const queen  = mk(T, { joy: h('sb_queen_joy'), surprise: h('sb_queen_surprise'), worry: h('sb_queen_worry') });
    const fairies = FC.map(c => mk(T, { stand: h(`sb_fairy_${c}_stand`), wand: h(`sb_fairy_${c}_wand`) }));
    const young  = mk(T, { stand: h('sb_young_stand'), peek: h('sb_young_peek'), wand: h('sb_young_wand') });
    const old    = mk(T, { stand: h('sb_old_stand'), sulk: h('sb_old_sulk'), smile: h('sb_old_smile') });
    const granny = mk(T, { spin: h('sb_granny_spin'), startle: h('sb_granny_startle') });
    const prince = mk(T, { stand: h('sb_prince_stand'), tiptoe: h('sb_prince_tiptoe'), kneel: h('sb_prince_kneel'), wave: h('sb_prince_wave') });
    const grandpa = mk(T, { point: h('sb_grandpa_point') });
    const maid   = mk(T, { stand: h('sb_maid_stand'), sleep: h('sb_maid_sleep') });
    const guardA = mk(T, { stand: h('sb_guard_a_stand'), sleep: h('sb_guard_a_sleep') });
    const guardB = mk(T, { stand: h('sb_guard_b_stand'), sleep: h('sb_guard_b_sleep') });
    const cook   = mk(T, { stand: h('sb_cook_stand'), sleep: h('sb_cook_sleep') });
    const kid    = mk(T, { stand: h('sb_kid_stand'), sleep: h('sb_kid_sleep') });
    const dog    = mk(T, { sleep: h('sb_dog_sleep'), wag: h('sb_dog_wag') });
    const bird   = prop(T, 'sb_bird_sleep', HT.sb_bird_sleep);
    // 눈을 감은 아기와 앞판, 흔들다리는 한 그림이다. 바닥에 닿는 지점을 중심으로 흔든다.
    const cradle = prop(T, 'sb_prop_cradle_sleep', HT.sb_prop_cradle_sleep);
    const rockCradle = () => T.anim(cradle.body, [0, -3, 2.5, -1.5, .8, 0].map(deg => ({
      transform: `rotate(${deg}deg)`, easing: 'ease-in-out',
    })), 2100);
    const plates = Array.from({ length: 8 }, () => prop(T, 'sb_prop_plate', HT.sb_prop_plate));
    const door   = mk(T, { closed: h('sb_prop_door_closed'), open: h('sb_prop_door_open') });
    const curtain = prop(T, 'sb_prop_curtain', HT.sb_prop_curtain);
    const gifts  = ['mirror', 'heart', 'bubble', 'shoes', 'note', 'flute'].map(g => prop(T, `sb_prop_gift_${g}`, HT[`sb_prop_gift_${g}`]));
    const wheel  = prop(T, 'sb_prop_wheel', HT.sb_prop_wheel);
    const threads = { short: prop(T, 'sb_prop_thread_short', HT.sb_prop_thread_short), mid: prop(T, 'sb_prop_thread_mid', HT.sb_prop_thread_mid), long: prop(T, 'sb_prop_thread_long', HT.sb_prop_thread_long) };
    const bed    = prop(T, 'sb_prop_bed', HT.sb_prop_bed);
    const candle = mk(T, { lit: h('sb_prop_candle_lit'), out: h('sb_prop_candle_out') });
    const bush   = mk(T, { closed: h('sb_prop_bush_closed'), open: h('sb_prop_bush_open') });
    const tree   = mk(T, { small: h('sb_prop_tree_small'), big: h('sb_prop_tree_big') });
    const table  = prop(T, 'sb_prop_table', HT.sb_prop_table), shelf = prop(T, 'sb_prop_shelf', HT.sb_prop_shelf), bell = prop(T, 'sb_prop_bell', HT.sb_prop_bell);
    const ALL = [pr, king, queen, ...fairies, young, old, granny, prince, grandpa, maid, guardA, guardB, cook, kid, dog, bird, cradle, ...plates, door, curtain, ...gifts, wheel, ...Object.values(threads), bed, candle, bush, tree, table, shelf, bell];
    /* 레이어 소품(VISUAL_PLAN §4): 중간 층은 world 맨 뒤(배우보다 먼저), 앞 가림 층은 fx(배우 위). 모두 누름 없음 */
    const L = Object.fromEntries(['chandelier', 'chandelier2', 'bunting', 'bunting2', 'candle_stand', 'candle_stand2', 'vase_roses', 'rose_bush', 'rose_bush2', 'mushrooms', 'cobweb', 'cobweb2', 'pot_rack', 'bread_basket', 'wake_burst', 'thorn_vine', 'thorn_top', 'thorn_top2']
      .map(k => [k, prop(T, 'sb_layer_' + k.replace(/2$/, ''), HT['sb_layer_' + k.replace(/2$/, '')])]));
    ALL.push(...Object.values(L));
    ALL.forEach(hide);
    const mid = (a, x, y, o) => { put(T, a, x, y, o); T.world.insertBefore(a.pos, T.world.firstChild); return a; };
    const front = (a, x, y, o) => { put(T, a, x, y, o); T.fx.appendChild(a.pos); return a; };
    const flicker = a => { a.body.animate([{ opacity: 1 }, { opacity: .85 }, { opacity: 1 }], { duration: 1600, iterations: Infinity }); return a; };
    const sway = a => { a.body.animate([{ rotate: '-1.5deg' }, { rotate: '1.5deg' }, { rotate: '-1.5deg' }], { duration: 4000, iterations: Infinity, easing: 'ease-in-out' }); return a; };
    function dress(key) {
      if (key === 'sb_bg_room_v2') mid(L.vase_roses, 880, FL);
      if (key === 'sb_bg_hall_v2') TABLE_Y = 258;
      if (key === 'sb_bg_chapel_v2') TABLE_Y = 252;
      if (key === 'sb_bg_hall_v2') { flicker(mid(L.chandelier, 300, 150)); flicker(mid(L.chandelier2, 700, 150)); }
      if (key === 'sb_bg_outside_v2') { mid(L.rose_bush, 120, FL - 10); front(L.thorn_vine, 40, 585); }
      if (key === 'sb_bg_kitchen_v2') {
        mid(L.pot_rack, 500, 120);
        front(L.bread_basket, 985, 585); front(L.cobweb, 30, 110); front(L.cobweb2, 970, 110, { to: 'right' });
      }
      if (key === 'sb_bg_chapel_v2') {
        flicker(mid(L.chandelier, 250, 150)); flicker(mid(L.chandelier2, 750, 150));
        flicker(mid(L.candle_stand, 60, FL)); flicker(mid(L.candle_stand2, 940, FL));
      }
    }
    [pr, king, queen, ...fairies, young, old, granny, prince, grandpa, maid, guardA, guardB, cook, kid].forEach(a => { a.big = 1; });
    const setBg = key => { SC = SCN[key] || 1; bgAmb(key); T.clear(); bgImage(T, key); dress(key); };
    T.faceArt({ fred: '../../assets/v3w/sb_fred_face.webp', forange: '../../assets/v3w/sb_forange_face.webp', fyellow: '../../assets/v3w/sb_fyellow_face.webp', fgreen: '../../assets/v3w/sb_fgreen_face.webp', fblue: '../../assets/v3w/sb_fblue_face.webp', fpurple: '../../assets/v3w/sb_fpurple_face.webp', prince: '../../assets/v3w/sb_prince_face.webp', princess: '../../assets/v3w/sb_princess_face.webp', young: '../../assets/v3w/sb_young_face.webp' }); // 말풍선 얼굴 전용 그림(2026-11-22): 첫 그림이 얼굴이 아니거나 무대에 없을 때도 같은 얼굴
    /* 말하는 인물 얼굴(대사 상자). 2026-12-08: 말하는 인물 확대(T.director)는 세로에서 시점 이동(see)과 싸워 인물이 잘리므로 쓰지 않는다
       (가로에서는 director 가 카메라를 움직이지 않았고 돌아보기도 noFace 로 꺼 두었으므로 T.faces 와 같다).
       말하는 인물이 세로 화면 밖에 있으면 그쪽으로 시점을 옮긴다(놀이: 지킴이, 읽어 주기: 아래 rSpeak 가 장면 첫 시점 쪽으로 기울여 따라간다) */
    let rSpeak = null;
    const spk = a => () => {
      try { if (rSpeak) rSpeak(a); else if (P() && shown(a) && !inView(a) && !camBusy) see([a], lastSee ? lastSee[0] : null, 800); } catch (e) { /* 무시 */ }
      return a;
    };
    T.director(null);
    T.faces({ king: spk(king), queen: spk(queen), princess: spk(pr), fred: spk(fairies[0]), forange: spk(fairies[1]), fyellow: spk(fairies[2]), fgreen: spk(fairies[3]), fblue: spk(fairies[4]), fpurple: spk(fairies[5]),
      young: spk(young), old: spk(old), granny: spk(granny), prince: spk(prince), grandpa: spk(grandpa) });
    SEEALL = [pr, king, queen, ...fairies, young, old, granny, prince, grandpa, maid, guardA, guardB, cook, kid, dog, cradle, curtain, wheel, bed, candle, tree];   // 반만 걸리지 않게 볼 인물·소품(가시덤불·선반·부엌 탁자·홀 문처럼 크거나 벽에 붙은 것은 걸려도 괜찮다)
    const PEEK_DX = -(curtain.w / 2 + 25);
    const hasFace = a => a;   // (자리 맞추기용 훅 — 지금은 쓰지 않음)

    /* 11장 결혼식(세로): 요정 여덟·접시 여덟이 무대 폭 가득 퍼져 있으므로 왼쪽(왕·요정) → 오른쪽(막내·늙은 요정·왕비) → 신랑 신부로 훑는다. 가로는 그대로 */
    const chapelPan = anim => {
      if (!P()) return;
      if (!anim) { see([pr, prince], null, 0); return; }
      see([fairies[0], fairies[1]], [king], 1300);
      later(1500, () => { see([young, old], [queen], 2600); later(3200, () => see([pr, prince], null, 1400)); });
    };

    const startStairs = () => {
      put(T, pr, ...STAIRS[0], { look: 'stand', to: 'right', s: .66 });
      see([pr], [STAIRS[1][0]], 0);
    };
    const climbStairs = async () => {
      pr.look('climb', 'right');
      const [endX, endY] = STAIRS[STAIRS.length - 1];
      const instant = () => document.hidden || (T.reading() && T.readInstant());
      // 카메라는 한 번만 움직인다. 발은 다음 돌 모서리를 넘은 다음 윗면에 디딘다.
      see([at(pr, endX)], null, instant() ? 0 : (STAIRS.length - 1) * STEP_MS, { skip: [pr] });
      for (const [x, y] of STAIRS.slice(1)) {
        if (instant()) break;
        const step = (dx, dy, offset) => ({
          translate: `${(x - pr.x) * dx}px ${(y - pr.y) * dy}px`, offset
        });
        await T.anim(pr.pos, [
          step(0, 0, 0), step(.08, .36, .22), step(.48, .97, .5),
          step(.8, 1.07, .68), step(1, 1, .88), step(1, 1, 1),
        ], STEP_MS);
        pr.pos.style.translate = '';
        pr.place(x, y);
        if (!instant()) sfx(T, 'step_wood', .15);
      }
      pr.look('stand', 'right'); pr.place(endX, endY);
    };

    // 침대 오른쪽 끝의 경비병까지 무대 안에 들어오는 공통 자리.
    const sleepRow = [[dog, 590, 'wag'], [maid, 709, 'stand'], [guardA, 770, 'stand'], [cook, 830, 'stand'], [kid, 889, 'stand'], [guardB, 948, 'stand']];
    const lightCandle = () => put(T, candle, 205, FL, { look: 'lit' });
    // 촛대부터 오른쪽 경비병까지 보이는 폭이면 한 화면에 담고, 좁을 때만 잠드는 인물을 따라간다.
    const sleepFrame = (...focus) => T.viewWidth() >= 840 ? [[170, 990]] : focus;
    /* ===== 읽어 주기 (docs/READ_MODE.md §10) — 놀이판 장면·배우 함수를 동사 이름으로 감싼 것. 놀이판 흐름은 아래에서 그대로 ===== */
    const READ_ACTS = (() => {
      const inst = () => T.readInstant();
      const BGMAP = { sb_bg_room: 'sb_bg_room_v2', sb_bg_hall: 'sb_bg_hall_v2', sb_bg_stairs: 'sb_bg_stairs', sb_bg_tower: 'sb_bg_tower', sb_bg_bedroom: 'sb_bg_bedroom_v2', sb_bg_outside: 'sb_bg_outside_v2', sb_bg_kitchen: 'sb_bg_kitchen_v2', sb_bg_chapel: 'sb_bg_chapel_v2' };
      /* 세로 화면(2026-12-08): 대본의 가로 x 를 그대로 쓰고(예전 PCAM·PM·PW 없앰), 장면 첫 시점(HOME)·말하는 배역·움직이는 인물 쪽으로 시점을 옮긴다(see).
         세로 전용으로 남긴 것은 놀이판과 같은 2장 고르기 줄(SX·RS)뿐이다 */
      const who = { pr, king, queen, young, old, granny, prince, grandpa };
      const BGM = { cur: '', hall: 0, sleepers: 0, set: 0 };
      const rDoorX = P0 ? SX(7) + 160 * RS - 60 : 970;   // 2장 고르기 줄(세로 전용)의 문
      const POPC = { 딸랑: '#D9A94E', 덜컹: '#6B4A32', 쉿: '#1F2A56', 스르륵: '#3F6B4F', 하암: '#8A7A60' };
      let strips = [], gp = null, curF = null, night = null, climbing = null;
      const placeSet = (a, x, y, pose, to, s) => put(T, a, x, FL, { look: pose || undefined, to: to || undefined, s: s || 1 });
      const lieOnBed = () => { if (bed.pos.isConnected) put(T, pr, bed.x - 24, bed.y + BED_TOP, { look: 'lie', to: 'left' }); };
      const leaveF = (f, i) => { f.look('stand'); f.move(50 + 70 * i, FL, 900, 'ease-out'); };
      /* ---- 세로 시점(읽어 주기) ----
         HOME(): 장면(대본 장면 번호 R01~R11 + 지금 배경)의 첫 시점 [꼭, 되도록, 선택]. 배우가 아직 안 놓였으면 놓일 자리(S_)로 잰다(가림막 뒤에서 미리 옮겨 두기) */
      const S_ = (a, x, k) => (shown(a) ? a : at(a, x, k));
      const HOME = () => {
        const n = BGM.set, cur = BGM.cur;
        if (n === 1) return [[S_(cradle, 500), S_(king, 360, 'joy')], [S_(queen, 640, 'joy')]];
        if (n === 2) return [[[480, 520]]];   // 고르기 줄(가운데)
        if (n === 3) return [[S_(old, 870, 'sulk')], [S_(young, 580, 'stand'), S_(curtain, 760)]];
        if (n === 4) return [[S_(cradle, 500), S_(king, 720, 'joy')], [S_(queen, 820, 'joy')]];
        if (n === 5) return [[S_(old, 380, 'sulk'), S_(cradle, 500)], [S_(king, 640, 'worry')]];
        if (cur === 'sb_bg_stairs') return [[pr]];
        if (cur === 'sb_bg_tower') return [[S_(pr, 380, 'stand'), S_(granny, 640, 'spin'), S_(wheel, 540)], null, { talk: 1.1 }];
        if (cur === 'sb_bg_bedroom_v2' && n === 7) return [[S_(queen, 700, 'worry'), S_(bed, 500)], [S_(king, 800, 'worry')]];
        if (cur === 'sb_bg_bedroom_v2' && n === 8) return [sleepFrame(S_(young, 300, 'wand'), S_(bed, 500))];
        if (cur === 'sb_bg_outside_v2') return shown(grandpa) && grandpa.x > 0 ? [[grandpa, prince], [bush], { talk: 1.15 }] : [[S_(bush, 700, 'closed')]];
        if (cur === 'sb_bg_kitchen_v2') return [[S_(table, 300), S_(dog, 300, 'sleep')], [S_(cook, 560, 'sleep')]];
        if (cur === 'sb_bg_bedroom_v2') return [[S_(bed, 500), S_(prince, 660, 'kneel')], null, { talk: 1.15 }];
        if (cur === 'sb_bg_chapel_v2') return [[S_(pr, 460, 'wave'), S_(prince, 540, 'wave')]];
        return null;
      };
      const home = (dur = 0) => { if (!P()) return; const h = HOME(); if (h) see(h[0], h[1] || null, dur, h[2] || {}); };
      const foc = (must, dur = 900, o = {}) => { if (!P() || !union(must)) return; const h = HOME(); see(must, h ? h[0] : null, dur, { ...(h && h[2]) || {}, talk: 0, ...o }); };
      /* 말하는 배역: 장면 첫 시점 안에 있으면 그 시점, 아니면 그 배역 쪽으로 */
      if (T.reading()) rSpeak = a => { if (!P() || !shown(a)) return; const h = HOME(); if (h && h[0].includes(a)) home(900); else if (!inView(a)) foc([a]); };
      /* 뛰거나 흔드는 인물이 화면 밖이면 그쪽으로 */
      const nudge = (...as) => { if (P() && as.some(a => shown(a) && !inView(a))) foc(as); };
      /* 배경을 깐 직후(가림막이 걷히기 전후) 놓이는 배우는 장면 첫 시점에 맞춰 바로 옮긴다 */
      let freshUntil = 0;
      const rPlaced = () => { if (P() && performance.now() < freshUntil) home(0); };
      /* 사람·동물 공통 동사: at / look / hop / wiggle */
      const actor = (name, hopArgs = [8, 300], extra = {}) => (verb, ...args) => {
        const a = who[name];
        if (verb === 'at') {
          const [xs, ys] = String(args[0]).split(','); const [pose, dir] = [args[1], args[2]];
          if (name === 'young' && pose === 'peek') {
            put(T, curtain, 900, FL); put(T, a, curtain.x + PEEK_DX, FL, { look: 'peek', to: dir || 'left' }); rPlaced(); return;
          }
          put(T, a, +xs, FL, { look: pose, to: dir, s: 1 }); rPlaced();
          return;
        }
        if (verb === 'look') {
          const [pose, dir] = args;
          if (name === 'pr' && pose === 'lie') return lieOnBed();
          if (name === 'young' && pose === 'peek') { a.look('peek', dir || 'left'); if (curtain.pos.isConnected) a.place(curtain.x + PEEK_DX, FL); return; }
          return a.look(pose, dir);
        }
        if (verb === 'hop') { nudge(a); return a.hop(...hopArgs); }
        if (verb === 'wiggle') { nudge(a); return a.wiggle(2, 700); }
        const f = extra[verb]; return f ? f(...args) : console.warn('[read] 모르는 ' + name + ' 동사', verb);
      };
      const R = {
        set(key) {
          const bg = BGMAP[key] || key; BGM.cur = bg; BGM.set++; strips = []; night = null;
          setBg(bg); camHome(); freshUntil = performance.now() + 600;
          if (bg === 'sb_bg_hall_v2' && ++BGM.hall === 2) { put(T, curtain, 760, FL); put(T, door, 985, FL, { look: 'closed' }); }
        },
        cam(a) {
          if (P()) { home(0); return null; }   // 세로: 장면 첫 시점(HOME)으로
          if (!inst()) { const [x, y, z] = String(a).split(',').map(Number); return T.camTo(x, y, z || 1, 700); }
          return camSnap(500, 280, 1);
        },
        async veil(key) {
          const bg = BGMAP[key] || key;
          const change = () => { BGM.cur = bg; setBg(bg); camHome(); home(0); };   // 세로: 가림막 뒤에서 새 장면 첫 시점으로 미리 옮긴다
          if (inst()) { change(); freshUntil = performance.now() + 600; return; }
          await veil(T, change); freshUntil = performance.now() + 600;
        },
        king: actor('king'), queen: actor('queen', [6, 300]), young: actor('young', [6, 300], {
          hide: async () => {
            if (!curtain.pos.isConnected) put(T, curtain, 760, FL);
            see([curtain, old], null, 900, { skip: [young] });   // 세로: 커튼 쪽으로(빼꼼 내다볼 자리와 늙은 요정)
            await young.move(curtain.x + 10, FL, 900, 'ease-in');
          },
          step_out: async () => {
            young.look('stand'); young.place(curtain.x + PEEK_DX, FL);
            see([at(young, 620, 'wand'), cradle], [old], 1200, { skip: [young] });   // 세로: 요람 앞으로 나오는 막내 요정
            await walk(T, young, 620, FL, 1200, { snd: null, ease: 'ease-out' });
            young.look('wand');
          },
          sleep_all: async () => {
            for (const [a] of sleepRow) {
              see(sleepFrame(a), [young], 600);
              young.wiggle(3, 400); twinkle(T, young.x + WAND_TIP[0], FL + WAND_TIP[1], '#9CC7DD', 4, 30); sfx(T, 'doop', .35, () => T.tone([520, 380], .12, { vol: .12 }));
              await spellMote(T, young.x + WAND_TIP[0], FL + WAND_TIP[1], a.x, FL - a.h * .7, 450);
              twinkle(T, a.x, FL - a.h * .7, '#9CC7DD', 4, 30);
              a.look('sleep'); T.pop(a.x, FL - a.h - 80, tr('쿨쿨'), '#1F2A56'); T.tone([320, 220], .3, { type: 'sine', vol: .08 });
              await sleep(550);
            }
          },
        }),
        old: actor('old', [6, 400], {
          enter: async () => {
            door.look('open'); L.chandelier2.wiggle(2, 600);
            put(T, old, P0 ? rDoorX + 20 : 1080, FL, { look: 'stand', to: 'left', s: RS });
            await walk(T, old, SX(7), FL, WALK, { h: 3 * RS, hd: 560 });
            door.look('closed');
          },
        }),
        granny: actor('granny', [6, 300]), pr: actor('pr', [8, 300], {
          stairs_start: startStairs,
          climb_stairs: phase => {
            if (phase === 'start') { climbing = climbStairs(); return; }
            return phase === 'finish' ? climbing : climbStairs();
          },
          prick: async () => {
            pr.look('reach', 'right');
            see([at(pr, wheel.x + SPINDLE[0] - REACH_TIP[0], 'reach'), wheel], [granny], 700, { skip: [pr] });
            await pr.move(wheel.x + SPINDLE[0] - REACH_TIP[0], FL, 700, 'ease-out');
            await sleep(250);
            twinkle(T, pr.x + REACH_TIP[0], FL + REACH_TIP[1], CREAM, 4, 26); sfx(T, 'sparkle', .3);
            await sleep(300);
          },
          wake: () => { pr.look('wake'); pr.place(bed.x - 20, bed.y + BED_TOP + 8); pr.hop(5, 400); see([bed, prince], null, 900, { talk: 1.15 }); },
        }),
        prince: actor('prince', [8, 300], {
          walk: spec => {
            const [xs, ms] = String(spec).split(',');
            const grass = BGM.cur.startsWith('sb_bg_outside');
            const tx = +xs;
            if (tx <= 1000) see([at(prince, tx, 'tiptoe')], grass ? [at(grandpa, 220, 'point')] : (HOME() || [])[0], +ms, { skip: [prince, grandpa] });   // 세로: 걸어가는 왕자의 도착 자리 쪽으로(성 밖은 할아버지와 함께)
            const p = walk(T, prince, tx, FL, +ms, { h: 4, hd: 420, snd: grass ? 'step_grass' : 'step_wood', vol: grass ? .3 : .2 });
            return Promise.all([p, gp]).then(() => { gp = null; });
          },
          through: async () => {
            prince.look('tiptoe', 'right'); T.world.insertBefore(prince.pos, bush.pos);
            see([bush], null, 2200);   // 세로: 덤불 사이로 들어가는 왕자를 따라
            await walk(T, prince, 700, FL, 2200, { h: 4, hd: 420, snd: 'step_grass' });
            await fadeOut(T, prince, 500);
          },
        }),
        grandpa(verb) {
          if (verb !== 'enter') return;
          put(T, grandpa, -100, FL, { look: 'point', to: 'right' });
          see([at(grandpa, 220, 'point'), at(prince, 340, 'tiptoe')], null, WALK, { skip: [grandpa, prince] });   // 세로: 할아버지와 왕자가 만날 자리로
          gp = walk(T, grandpa, 220, FL, WALK, { h: 3, hd: 560, snd: 'step_grass' });
          return T.sleep(300);
        },
        cradle(verb) {
          if (verb === 'set') { put(T, cradle, 500, FL + 4); rPlaced(); }
          else if (verb === 'rock' && !inst()) return rockCradle();
        },
        plates(n) {
          n = +n;
          for (let i = 0; i < n; i++) put(T, plates[i], SLOT(i), TABLE_Y + 2);
        },
        fairies() {   /* 요정 여섯 + 막내 한 줄, 접시 일곱을 줄에 맞추고 문 */
          for (let i = 0; i < 7; i++) put(T, plates[i], SX(i), TABLE_Y + 2, { s: RS });
          for (let i = 0; i < 6; i++) put(T, fairies[i], SX(i), FL, { look: 'stand', s: RS });
          put(T, young, SX(6), FL, { look: 'stand', s: RS });
          put(T, door, rDoorX, FL, { look: 'closed', s: RS });
        },
        async fairy(verb, i) {
          if (verb !== 'gift') return;
          i = +i;
          if (curF) { leaveF(curF.f, curF.i); curF = null; }
          const f = fairies[i]; curF = { f, i };
          put(T, f, -80, FL, { look: 'stand' });
          see([at(f, 400, 'wand'), cradle], [king], 1500, { skip: [f] });   // 세로: 요람 앞에 선물하러 오는 요정
          await walk(T, f, 400, FL, 1500, { snd: 'step_wood', vol: .25 });
          f.look('wand');
          twinkle(T, f.x + WAND_TIP[0], FL + WAND_TIP[1], COLOR[i]); sparkleSfx(T);
          put(T, gifts[i], 500, FL - 205); fadeIn(gifts[i], 300);
          gifts[i].move(500, FL - 295, 1600, 'ease-out');
          setTimeout(() => fadeOut(T, gifts[i], 400), 1500);
          await sleep(500);
        },
        match(verb) {
          if (verb === 'strips') return (async () => {
            for (let i = 0; i < 7; i++) { strips.push(strip(T, SX(i), TABLE_Y + 2 + 10 * RS, FL - 205 * RS - 6)); cue('marimba_' + (i + 1), .8) || sfx(T, 'paper_tap', .3); await sleep(450); }
          })();
          if (verb === 'clear') { const ss = strips; strips = []; ss.forEach(s => s.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' })); return sleep(300).then(() => ss.forEach(s => s.remove())); }
        },
        wheel(verb) {
          if (verb === 'set') put(T, wheel, 150, FL);
          else if (verb === 'exit') {
            wheel.wiggle(3, 500); setTimeout(() => sfx(T, 'rattle', .4), 900);
            see([[0, 240]], null, 1800);   // 세로: 실려 나가는 물레 쪽으로
            return wheel.move(-250, FL, 1800, 'ease-in').then(() => { hide(wheel); see([king, queen], null, 1000); });
          }
        },
        tower() {
          setBg('sb_bg_tower'); camHome();
          put(T, granny, 640, FL, { look: 'spin', to: 'left' });
          put(T, wheel, 540, FL);
          put(T, pr, 380, FL, { look: 'stand' }); home(0);
        },
        threads() {
          const order = ['short', 'mid', 'long'].sort(() => Math.random() - .5), TX = [wheel.x - 52, wheel.x, wheel.x + 52];
          order.forEach((k, i) => put(T, threads[k], TX[i], FL - 150 + HT['sb_prop_thread_' + k]));
        },
        parents() {
          put(T, king, -80, FL, { look: 'worry' }); put(T, queen, -160, FL, { look: 'worry' });
          see([at(queen, 140, 'worry'), at(king, 240, 'worry'), pr], [granny], 1400, { skip: [king, queen] });   // 세로: 달려오는 왕·왕비와 잠든 공주
          return Promise.all([walk(T, king, 240, FL, 1400, { h: 6, hd: 320, vol: .35 }), walk(T, queen, 140, FL, 1400, { h: 6, hd: 320, snd: null })]);
        },
        candle(k) {
          if (k === 'lit') { lightCandle(); rPlaced(); }
          else { candle.look('out'); night = bedroomNight(T, inst()); if (BGM.cur === 'sb_bg_bedroom_v2') see(sleepFrame(bed, candle), null, 800); }
        },
        bed() { put(T, bed, 500, FL + 6); rPlaced(); },
        sleepers(verb) {
          if (verb === 'set') {
            if (++BGM.sleepers === 1) sleepRow.forEach(([a, x, lk]) => put(T, a, x, FL, { look: lk }));
            else { put(T, maid, 120, FL, { look: 'sleep' }); put(T, cook, 860, FL, { look: 'sleep' }); put(T, kid, 940, FL, { look: 'sleep' }); front(L.cobweb, 30, 110); front(L.cobweb2, 970, 110, { to: 'right' }); }
            rPlaced();
          } else if (verb === 'wake') {
            /* 세로: 넓게 퍼진 사람들을 훑는다(왼쪽 시녀 → 오른쪽 요리사·꼬마), 깨어나는 차례도 시점을 따라 늦춘다. 가로는 그대로 0.2초 간격 */
            const pw = P() && !inst() && !document.hidden;
            if (pw) { see([maid, pr], null, 900); later(1100, () => { see([cook, kid], [prince], 1400); later(1500, () => see([pr, prince], null, 1000)); }); }
            [maid, cook, kid].forEach((a, i) => setTimeout(() => { a.look('stand'); a.hop(10, 360); }, pw ? [300, 1900, 2100][i] : i * 200));
          }
        },
        tree(k) {
          if (k === 'small') { put(T, tree, 880, FL, { look: 'small' }); rPlaced(); }
          else if (tree.cur !== 'big') { tree.look('big'); tree.hop(6, 400); sfx(T, 'pop', .3); }
        },
        bush(verb) {
          if (verb === 'set') { put(T, bush, 700, FL, { look: 'closed' }); if (!inst()) bush.body.style.transform = 'scale(.12)'; rPlaced(); }
          else if (verb === 'grow') {
            if (!inst()) elfx('el_thorn_grow', .6); // 가시덤불이 스르륵 자란다(2026-11-21 녹음)
            const g = bush.body.animate([{ transform: 'scale(.12)' }, { transform: 'scale(1)' }], { duration: 2400, easing: 'ease-out', fill: 'forwards' });
            L.thorn_vine.body.style.transformBox = 'fill-box'; L.thorn_vine.body.style.transformOrigin = '50% 100%';
            L.thorn_vine.body.animate([{ transform: 'scale(.3)' }, { transform: 'scale(1)' }], { duration: 2400, easing: 'ease-out' });
            return g.finished.catch(() => {}).then(() => { g.cancel(); bush.body.style.transform = ''; });
          } else if (verb === 'open') {
            if (!inst()) elfx('el_thorn_grow', .55); bush.look('open'); see([bush], null, 900); [L.thorn_top, L.thorn_top2].forEach(a => { if (shown(a)) a.wiggle(3, 700); }); return bush.wiggle(2, 500);
          }
        },
        sunmoon() {
          return sunMoon(T, () => {
            tree.look('big'); tree.hop(6, 400); sfx(T, 'pop', .3);
            const v3 = bgImage(T, 'sb_bg_outside_v3'); v3.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 2400, fill: 'backwards' });
            const come = [mid(L.rose_bush2, 1000, FL - 10), front(L.mushrooms, 60, 585), front(L.thorn_top, 120, 90), front(L.thorn_top2, 880, 90, { to: 'right' })];   // 2026-12-08 세로도 가로와 같은 앞 가시 층
            come.forEach(a => a.pos.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 2400 }));
          });
        },
        kitchen() {
          put(T, shelf, 760, 150); put(T, bird, shelf.x + 45, shelf.y - 20, { to: 'left' });
          put(T, table, 300, FL); put(T, dog, table.x, FL, { look: 'sleep', to: 'left' });
          put(T, cook, 560, FL, { look: 'sleep' }); put(T, kid, 640, FL, { look: 'sleep' }); put(T, guardB, 880, FL, { look: 'sleep' });
          L.pot_rack.wiggle(2, 800); rPlaced();
        },
        glow(k) {
          if (k === 'plates') return (async () => { for (let i = 0; i < 8; i++) { glow(plates[i], 400); await sleep(100); } })();
          const a = { old, dog, bird, kid }[k]; if (!a) return;
          if (k === 'dog') see([table, dog], [cook], 900); else if (k === 'bird') see([shelf, bird], [kid], 1100); else if (k === 'kid') see([cook, kid], [table], 1000); else nudge(a);   // 세로: 찾는 동물·사람 쪽으로
          glow(a, 1200);
          if (k !== 'old') { sparkleSfx(T); T.pop(a.x, k === 'bird' ? a.y - 80 : FL - (k === 'kid' ? 240 : 150), tr('반짝!')); }
        },
        chapel() {
          for (let i = 0; i < 8; i++) put(T, plates[i], SLOT(i), TABLE_Y + 2);
          for (let i = 0; i < 6; i++) put(T, fairies[i], SLOT(i), FL - 70, { look: 'stand' });
          put(T, young, SLOT(6), FL - 70, { look: 'stand' });
          put(T, old, SLOT(7), FL - 70, { look: 'smile', to: 'left' });
          put(T, bell, 500, 118);
          put(T, king, 150, FL, { look: 'joy' }); put(T, queen, 940, FL, { look: 'joy' });
          put(T, pr, 460, FL, { look: 'wave' }); put(T, prince, 540, FL, { look: 'wave' });
          home(0);
        },
        bell() {
          chapelPan(!inst() && !document.hidden);   // 세로: 결혼식에 온 요정 여덟과 접시 여덟을 훑는다
          sfx(T, 'bell', .5, () => T.tone([1320, 1760], .25, { type: 'sine', vol: .12 }));
          bell.wiggle(12, 900); setTimeout(() => bell.wiggle(12, 900), 950);
        },
        twinkle(spec) { const [x, y, c] = String(spec).split(','); twinkle(T, +x, +y, c, 6, 60); },
        sparkle() { sparkleSfx(T); },
        confetti() { T.confetti(); home(1000); },   // 세로: 모두 인사할 때는 신랑 신부(장면 첫 시점)로 돌아온다
        /* 읽어 주기 소리 큐 (2026-10-28): 대본 동사 snd:<이름>:<볼륨>:<지연ms> · amb:<이름>:<볼륨>:<초>. 소리는 대사를 막지 않는다 */
        snd(n, v = .7, d = 0) { try { +d > 0 ? setTimeout(() => cue(n, +v), +d) : cue(n, +v); } catch (e) { /* */ } },
        amb(n, v = .2, d = 4) { try { AudioFX.ambient(n, { vol: +v, dur: Math.min(+d, 5) }); } catch (e) { /* */ } },
        fx(n) {
          if (n === 'sparkle') return sparkleSfx(T);
          if (n === 'bell') return sfx(T, 'bell', .5, () => T.tone([1320, 1760], .25, { type: 'sine', vol: .12 }));
          if (n === 'tada') return sfx(T, 'tada', .5, () => sparkleSfx(T));
          if (n === 'boing' || n === 'hop') return sfx(T, 'hop', .5);
          return sfx(T, n, .4);
        },
        pop(spec) {
          const [x, y, ...w] = String(spec).split(','); const t = w.join(',');
          let xx = +x; if (P() && xx === 150 && +y === 310 && shown(wheel)) xx = wheel.x;   // 세로: '덜컹'은 물레 위에
          popV(xx, +y, tr(t), POPC[t]);
        },
      };
      return R;
    })();
    if (T.reading()) intro.go(300); // 시작 음악 (읽어 주기)
    if (READ_ACTS && typeof READ_ACTS === 'object') READ_ACTS.classical = n => { try { if (!T.readInstant()) classical(n); } catch (e) { /* 무시 */ } return null; }; // 클래식 읽기 동사 classical:<곡>
    if (T.reading()) { READ_ACTS.finale = () => { finaleMusic(); return null; }; return T.readPlay(READ_ACTS).then(async r => { await finaleWait(); return r; }).finally(() => { elOff(2); try { AudioFX.stopAmbient(); } catch (e) { /* */ } }); }   // 중괄호: 놀이 모드가 읽어 주기로 새던 것 고침(2026-10-31)

    /* ===== 1. 기다리던 아기 (톡 1: 요람) ===== */
    scene('sb_bg_room_v2');
    put(T, king, 360, FL, { look: 'joy' });
    put(T, queen, 640, FL, { look: 'joy' });
    put(T, cradle, 500, FL + 4);
    const cradleHit = hitRect(T, 500 - 115, FL + 4 - 180, 230, 180);
    see([cradle, king, queen], null, 0);   // 세로: 왕·왕비와 요람(다 안 들어오면 요람·왕 쪽)
    await T.curtain(true);
    intro.go(); // 시작 음악 (놀이)
    await say(S.L1);
    await sleep(300);
    see([king, cradle], [queen], 700, { talk: 1.15 });   // 세로: 잔치를 열자는 왕(살짝 당겨서)
    const l2 = say(S.L2); king.hop(8, 300);
    [[L.bunting, 250], [L.bunting2, 750]].forEach(([g, x]) => { front(g, x, 70); sway(g); g.pos.animate([{ opacity: 0, translate: '0 -40px' }, { opacity: 1, translate: '0 0' }], 600); });
    await l2;
    await say('요람이 흔들흔들, 방울이 딸랑딸랑 울렸어요.');
    const hintRock = cradle.body.animate([{ transform: 'rotate(-1.4deg)' }, { transform: 'rotate(1.4deg)' }], { duration: 1000, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
    see([cradle], [king, queen], 700);   // 세로: 누를 요람
    try { await T.tap(cradleHit); } finally { hintRock.cancel(); cradleHit.remove(); }
    sfx(T, 'creak', .2);
    sfx(T, 'bell', .24);
    popV(560, FL - 212, tr('딸랑'), '#D9A94E');
    await rockCradle();
    popV(500, FL - 210, tr('새근새근'), '#705D89');
    await say(S.L3);
    await say('잔칫날, 성 안 식탁에 손님 맞을 준비가 한창이었어요.');
    await sleep(SCENE_END);

    /* ===== 2. 접시 일곱, 요정 여덟 (배움 놀이 1: 많고 적음) ===== */
    const doorX = P0 ? SX(7) + 160 * RS - 60 : 970;   // 고르기 줄(세로 전용)의 문
    await T.sceneCard(tr('접시 일곱, 요정 여덟'), () => {
      scene('sb_bg_hall_v2');
      for (let i = 0; i < 7; i++) put(T, plates[i], SX(i), TABLE_Y + 2, { s: RS });
      for (let i = 0; i < 6; i++) put(T, fairies[i], SX(i), FL, { look: 'stand', s: RS });
      put(T, young, SX(6), FL, { look: 'stand', s: RS });
      put(T, door, doorX, FL, { look: 'closed', s: RS });
    }, young.pos);
    await say(S.L4);
    await say('요정들은 알록달록 고운 옷을 입고 나란히 서 있었어요.');
    door.look('open'); sfx(T, 'door', .5); L.chandelier2.wiggle(2, 600);
    put(T, old, P0 ? doorX + 20 : 1080, FL, { look: 'stand', to: 'left', s: RS });
    const entering = walk(T, old, SX(7), FL, WALK, { h: 3 * RS, hd: 560 });
    await Promise.all([entering, say(S.L5)]);
    door.look('closed');
    const lx = SX(0) - 55 * RS, rw = SX(7) - SX(0) + 110 * RS;
    const ph = HB(98), fh = P0 ? Math.max(215 * RS + 10, HB(0)) : 215 * RS + 10;   // 세로: 짧은 변 88px 이상(375 폭은 무대 1단위가 .6px 라 더 높게)
    const rowPlates = P0 ? hitRect(T, lx, TABLE_Y - 5 - ph / 2, rw, ph) : hitRect(T, lx, TABLE_Y - 40, rw, 70);
    const rowFairies = hitRect(T, lx, FL + 10 - fh, rw, fh);
    let strips = [], striped = false;
    const matchUp = async () => {
      if (striped) { await sleep(600); return; }
      for (let i = 0; i < 7; i++) {
        strips.push(strip(T, SX(i), TABLE_Y + 2 + 10 * RS, FL - 205 * RS - 6));
        cue('marimba_' + (i + 1), .8) || sfx(T, 'paper_tap', .3); vo('count' + (i + 1));
        await sleep(700);
      }
      striped = true;
      glow(old, 1400); old.hop(8, 400);
    };
    const clearStrips = async () => {
      const ss = strips; strips = []; striped = false;
      ss.forEach(s => s.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }));
      await sleep(300); ss.forEach(s => s.remove());
    };
    cue('question', .6);
    await T.ask(S.Q1, () => T.choose([{ el: rowFairies, ok: true }, { el: rowPlates, ok: false, onWrong: async () => { await matchUp(); await say(S.W1); await clearStrips(); } }], { prompt: S.Q1 }));
    await matchUp();
    await sleep(700);
    await say(S.C1);
    await T.ask(S.Q2, () => T.choose([{ el: rowPlates, ok: true }, { el: rowFairies, ok: false, onWrong: async () => { await matchUp(); await say(S.W2); } }], { prompt: S.Q2 }));
    for (let i = 0; i < 7; i++) { glow(plates[i], 500); await sleep(120); }
    cue('ding_glock', .8) || sparkleSfx(T);
    await say(S.C2);
    await clearStrips();
    rowPlates.remove(); rowFairies.remove();
    const l6 = say(S.L6);
    glow(old, 2000);
    [...plates.slice(0, 7), ...fairies, young, L.chandelier, L.chandelier2].forEach(a => { a.pos.style.transition = 'opacity .4s'; a.pos.style.opacity = .45; });
    await l6;
    [...plates.slice(0, 7), ...fairies, young, L.chandelier, L.chandelier2].forEach(a => { a.pos.style.transition = ''; a.pos.style.opacity = ''; });
    await sleep(SCENE_END);

    /* ===== 3. 잊힌 요정 ===== */
    await T.sceneCard(tr('잊힌 요정'), () => {
      scene('sb_bg_hall_v2');
      for (let i = 0; i < 7; i++) put(T, plates[i], SLOT(i), TABLE_Y + 2);
      put(T, queen, 300, FL, { look: 'surprise', to: 'right' });
      put(T, king, 420, FL, { look: 'surprise', to: 'right' });
      put(T, young, 580, FL, { look: 'stand' });
      put(T, curtain, 760, FL);
      put(T, old, 870, FL, { look: 'sulk', to: 'left' });
      put(T, door, 985, FL, { look: 'closed' });
      see([old], [curtain, young], 0);   // 세로: 문 앞에 토라져 선 늙은 요정부터
    }, old.pos);
    await say(S.L7);
    await say('늙은 요정은 입을 삐죽 내밀고 접시를 두리번두리번 찾았어요.');
    const w8 = old.wiggle(2, 700); elfx('el_tiger_sneak', .55); // 토라진 요정: 악당 약음 금관(2026-11-21)
    await say(S.L8); await w8;
    /* 세로: 늙은 요정에게 미안하다는 왕(듣는 늙은 요정 쪽으로 기울여. 왕 그림 상자 양옆 빈 여백은 빼고 잰다).
       375x667 처럼 보이는 폭이 600~700 이면 왕과 늙은 요정이 다 들어오는 대신 왼쪽 끝 왕비가 조금 걸린다(듣는 쪽을 먼저) */
    { const vw = T.viewWidth(); see([[king.x - 50, king.x + 50]], [old], 1100, { skip: vw >= 600 && vw < 700 ? [king, queen] : [king] }); }
    king.hop(6, 300);
    await say(S.L9);
    await say('막내 요정은 살금살금 커튼 뒤로 숨었어요.');
    see([curtain, old], null, 1000, { skip: [young] });   // 세로: 커튼 뒤로 숨는 막내 요정(빼꼼 내다볼 자리와 늙은 요정)
    const hide3 = young.move(curtain.x + 10, FL, 900, 'ease-in');
    await Promise.all([say(S.L10), hide3]);
    young.look('peek', 'left'); young.place(curtain.x + PEEK_DX, FL);
    await sleep(SCENE_END);

    /* ===== 4. 여섯 가지 선물 ===== */
    await T.sceneCard(tr('여섯 가지 선물'), () => {
      scene('sb_bg_room_v2');
      put(T, cradle, 500, FL + 4);
      put(T, king, 720, FL, { look: 'joy' });
      put(T, queen, 820, FL, { look: 'joy' });
      see([cradle, king], [queen], 0);   // 세로: 요람과 왕·왕비
    }, cradle.pos);
    classical('brahms_lullaby_box'); // 요정들의 선물 잔치: 브람스 〈자장가〉(제목에 오르골이라고 적힌 녹음, 아기에게 주는 선물) 18초
    const GIFT_X = 400, L4 = [S.L11, S.L12, S.L13, S.L14, S.L15, S.L16];
    for (let i = 0; i < 6; i++) {
      const f = fairies[i];
      put(T, f, -80, FL, { look: 'stand' });
      see([at(f, GIFT_X, 'wand'), cradle], [king], 1300, { skip: [f] });   // 세로: 요람 앞으로 오는 요정
      await walk(T, f, GIFT_X, FL, 1400, { snd: 'step_wood', vol: .25 });   /* 2026-10-29 선물 사이 쉼 줄임: 걸음 1800→1400, 쉼 500→200, 나감 900→700 */
      f.look('wand');
      twinkle(T, f.x + WAND_TIP[0], FL + WAND_TIP[1], COLOR[i]); sparkleSfx(T);
      put(T, gifts[i], 500, FL - 205); fadeIn(gifts[i], 300);
      const up = gifts[i].move(500, FL - 295, 1600, 'ease-out');
      await Promise.all([say(L4[i]), up]);
      fadeOut(T, gifts[i], 400);
      await sleep(200);
      f.look('stand');
      await f.move(50 + 70 * i, FL, 700, 'ease-out');
    }
    for (let i = 0; i < 6; i++) {      // 여섯 색 별 아치(요람 위, 천천히 깜빡)
      const t = i / 5, x = 380 + 240 * t, y = 230 - 40 * Math.sin(Math.PI * t), r = 13;   /* 여섯 색 네 갈래 별 그림 sb_star_0~5(300×355, 빨강·주황·금·초록·파랑·보라, 2026-10-29) */
      const st = T.el('image', { href: AS + `sb_star_${i}.webp`, x: -r * 300 / 355, y: -r, width: 2 * r * 300 / 355, height: 2 * r, preserveAspectRatio: 'none', transform: `translate(${x},${y})`, filter: 'url(#pp)' }, T.fx);
      st.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: i * 120, fill: 'backwards' }).finished.then(() => st.animate([{ opacity: 1 }, { opacity: .45 }, { opacity: 1 }], { duration: 1800, iterations: Infinity }), () => {});
    }
    see([cradle, king, queen], null, 900);   // 세로: 별 아치 아래 요람과 왕·왕비(줄 선 요정들은 한쪽 끝에 걸릴 수 있다)
    await say(S.L17);
    await say('여섯 요정이 선물을 주자 늙은 요정이 아기에게 말했어요.');
    await sleep(SCENE_END);

    /* ===== 5. 백 년 잠 ===== */
    await T.sceneCard(tr('백 년 잠'), () => {
      scene('sb_bg_room_v2');
      put(T, wheel, 150, FL);
      put(T, cradle, 500, FL + 4);
      put(T, king, 640, FL, { look: 'worry' });
      put(T, queen, 730, FL, { look: 'worry' });
      put(T, curtain, 900, FL);
      put(T, young, curtain.x + PEEK_DX, FL, { look: 'peek', to: 'left' });
      put(T, old, 380, FL, { look: 'sulk', to: 'right' });
      see([old, cradle], [king], 0);   // 세로: 아기에게 말하는 늙은 요정
    }, old.pos);
    const w18 = old.wiggle(2, 800);
    await say(S.L18); await w18;
    await say('왕과 왕비는 깜짝 놀라 부들부들 떨었어요.');
    young.look('stand'); young.place(curtain.x + PEEK_DX, FL);
    see([at(young, 620, 'wand'), cradle], [old], 1200, { skip: [young] });   // 세로: 커튼에서 나와 요람 앞으로
    await walk(T, young, 620, FL, 1200, { snd: null, ease: 'ease-out' });
    young.look('wand');
    twinkle(T, young.x + WAND_TIP[0], FL + WAND_TIP[1], '#9CC7DD'); sparkleSfx(T);
    await say(S.L19);
    young.look('stand');
    see([king], [queen], 900);   // 세로: 명령하는 왕
    king.look('command'); king.hop(8, 300);
    await say(S.L20);
    see([wheel], null, 800);   // 세로: 덜컹 실려 나가는 물레
    wheel.wiggle(3, 500); sfx(T, 'rattle', .4); popV(wheel.x, FL - 195, tr('덜컹'), '#6B4A32');
    const exit5 = wheel.move(-250, FL, 1800, 'ease-in');
    setTimeout(() => sfx(T, 'rattle', .4), 900);
    await exit5; hide(wheel);
    see([king, queen], [cradle], 1000);   // 세로: 걱정하는 왕·왕비
    await say(S.L21);
    king.look('worry');
    await sleep(SCENE_END);

    /* ===== 6. 탑 꼭대기 물레 (배움 놀이 2: 길고 짧음) ===== */
    await T.sceneCard(tr('탑 꼭대기 물레'), () => {
      scene('sb_bg_stairs');
      startStairs();
    }, pr.pos);
    await say(S.L22);
    await Promise.all([say(S.L23), climbStairs()]);
    await say('계단은 빙글빙글, 끝없이 위로 이어졌어요.');
    await sleep(400);
    const TY = FL - 150;
    const order = ['short', 'mid', 'long'].sort(() => Math.random() - .5);
    const towerSet = () => {
      setBg('sb_bg_tower'); camHome();
      put(T, granny, 640, FL, { look: 'spin', to: 'left' });
      put(T, wheel, 540, FL);
      const TX = [wheel.x - 52, wheel.x, wheel.x + 52];
      order.forEach((k, i) => put(T, threads[k], TX[i], TY + HT['sb_prop_thread_' + k]));
      put(T, pr, 380, FL, { look: 'stand' });
      see([pr, granny, wheel], null, 0, { talk: 1.1 });   // 세로: 공주·물레·할머니(둘이 말하므로 살짝 당겨서)
    };
    await veil(T, towerSet);
    order.forEach(k => { hitBox(T, threads[k], 60, HT['sb_prop_thread_' + k] + 24); padHit(T, threads[k].pos, 80); });
    await say(S.L24);
    granny.wiggle(2, 600);
    await say(S.L25);
    await say('물레가 빙글빙글 돌고, 실이 길게 짧게 늘어졌어요.');
    const showPair = async (k, target) => {
      const a = threads[k].pos, b = threads[target].pos, ax = threads[k].x, bx = threads[target].x;
      sfx(T, 'swish', .3);
      await Promise.all([T.anim(a, [{ translate: '0 0' }, { translate: `${wheel.x - 20 - ax}px 0` }], 600), T.anim(b, [{ translate: '0 0' }, { translate: `${wheel.x + 20 - bx}px 0` }], 600)]);
      await sleep(250);
      await Promise.all([T.anim(a, [{ translate: `${wheel.x - 20 - ax}px 0` }, { translate: '0 0' }], 600), T.anim(b, [{ translate: `${wheel.x + 20 - bx}px 0` }, { translate: '0 0' }], 600)]);
      a.style.translate = ''; b.style.translate = '';
    };
    cue('question', .6);
    await T.ask(S.Q3, () => T.choose(order.map(k => ({ el: threads[k].hit, ok: k === 'long', onWrong: async () => { await wiggleEl(T, threads[k].pos); await showPair(k, 'long'); await say(k === 'short' ? S.W3a : S.W3b); } })), { prompt: S.Q3 }));
    glow(threads.long, 1200);
    threads.long.body.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(1.08)' }, { transform: 'scaleY(1)' }], 700);
    cue('ding_glock', .8) || sparkleSfx(T); popV(wheel.x, TY - 125, tr('반짝!'));
    await sleep(700);
    await say(S.C3);
    await T.ask(S.Q4, () => T.choose(order.map(k => ({ el: threads[k].hit, ok: k === 'short', onWrong: async () => { await wiggleEl(T, threads[k].pos); await showPair(k, 'short'); await say(k === 'long' ? S.W4a : S.W4b); } })), { prompt: S.Q4 }));
    glow(threads.short, 1200); cue('ding_glock', .8) || sparkleSfx(T); popV(wheel.x, TY - 125, tr('반짝!'));
    await say(S.C4);
    await sleep(SCENE_END);

    /* ===== 7. 콕, 스르르 ===== */
    await T.sceneCard(tr('콕, 스르르'), () => {
      towerSet();
      order.forEach(k => { const t = threads[k]; if (t.hitRect) { t.hitRect.remove(); t.hitRect = null; t.hit = null; t.pos.style.pointerEvents = 'none'; } });
    }, pr.pos);
    const l26 = say(S.L26); pr.hop(8, 300); await l26;
    pr.look('reach', 'right');
    await pr.move(wheel.x + SPINDLE[0] - REACH_TIP[0], FL, 700, 'ease-out');
    await sleep(250);
    twinkle(T, pr.x + REACH_TIP[0], FL + REACH_TIP[1], CREAM, 4, 26); sfx(T, 'sparkle', .3);
    popV(pr.x, FL - 285, tr('콕!'));
    await sleep(500);
    pr.look('yawn'); popV(pr.x + 70, FL - 285, tr('하암'), '#8A7A60');
    await say(S.L27);
    await say('공주님은 눈을 감고 스르르 잠이 들었어요.');
    /* 2026-11-02 그림·대사 맞춤: "큰일 났네!" 전에 공주가 물레 옆 바닥에 스르르 쓰러진다(누움, 머리 왼쪽) */
    pr.look('lie', 'left'); pr.place(pr.x - 70, FL); sfx(T, 'paper_down', .35);
    pr.body.animate([{ opacity: .3 }, { opacity: 1 }], 350);
    granny.look('startle'); granny.hop(6, 300);
    await say(S.L28);
    await say('왕과 왕비가 허둥지둥 달려왔어요.');
    await say('왕과 왕비는 잠든 공주님을 침실 침대에 눕혔어요.');
    put(T, king, -80, FL, { look: 'worry' });
    put(T, queen, -160, FL, { look: 'worry' });
    see([at(queen, 140, 'worry'), at(king, 240, 'worry'), pr], [granny], 1400, { skip: [king, queen] });   // 세로: 달려오는 왕·왕비와 쓰러진 공주
    await Promise.all([walk(T, king, 240, FL, 1400, { h: 6, hd: 320, vol: .35 }), walk(T, queen, 140, FL, 1400, { h: 6, hd: 320, snd: null })]);
    await sleep(300);
    await veil(T, () => {
      setBg('sb_bg_bedroom_v2'); camHome();
      lightCandle();
      put(T, bed, 500, FL + 6);
      put(T, pr, bed.x - 24, bed.y + BED_TOP, { look: 'lie', to: 'left' });
      put(T, queen, 700, FL, { look: 'worry' });
      put(T, king, 800, FL, { look: 'worry' });
      see([queen, bed], [king], 0);   // 세로: 잠든 공주 곁에서 말하는 왕비
    });
    const wq = queen.wiggle(2, 700);
    await say(S.L29); await wq;
    await say('공주님의 침실에 온 막내 요정이 나직이 말했어요.');
    await sleep(SCENE_END);

    /* ===== 8. 모두 잠들어요 ===== */
    await T.sceneCard(tr('모두 잠들어요'), () => {
      scene('sb_bg_bedroom_v2');
      lightCandle();
      put(T, bed, 500, FL + 6);
      put(T, pr, bed.x - 24, bed.y + BED_TOP, { look: 'lie', to: 'left' });
      sleepRow.forEach(([a, x, lk]) => put(T, a, x, FL, { look: lk }));
      put(T, young, 300, FL, { look: 'wand' });   // 침대 왼쪽: 요정이 잠든 공주를 가리지 않게(2026-10-24 검수)
      see(sleepFrame(young, bed), null, 0);
    }, young.pos);
    const l30 = say(S.L30); young.hop(6, 300); await l30;
    cue('sleepy_tuba', .5);
    for (const [a] of sleepRow) {
      see(sleepFrame(a), [young], 700);
      young.wiggle(3, 400); twinkle(T, young.x + WAND_TIP[0], FL + WAND_TIP[1], '#9CC7DD', 4, 30); sfx(T, 'doop', .35, () => T.tone([520, 380], .12, { vol: .12 }));
      await spellMote(T, young.x + WAND_TIP[0], FL + WAND_TIP[1], a.x, FL - a.h * .7, 700);
      twinkle(T, a.x, FL - a.h * .7, '#9CC7DD', 4, 30);
      a.look('sleep');
      popV(a.x, FL - a.h - 80, tr('쿨쿨'), '#1F2A56'); T.tone([320, 220], .3, { type: 'sine', vol: .08 });
      await sleep(500);   /* 2026-10-29 1000→500 */
    }
    const l31 = say(S.L31);
    see(sleepFrame(bed, candle), null, 900);
    candle.look('out'); sfx(T, 'blow', .4);
    bedroomNight(T, false);   // 밤 빛 상자 침실로 2.4초 크로스페이드
    await sleep(2800);
    await veil(T, () => {
      setBg('sb_bg_outside_v2'); camHome();
      put(T, tree, 880, FL, { look: 'small' });
      put(T, bush, 700, FL, { look: 'closed' });
      see([bush], null, 0);   // 세로: 자라는 가시덤불
    });
    const grow = bush.body.animate([{ transform: 'scale(.12)' }, { transform: 'scale(1)' }], { duration: 2400, easing: 'ease-out', fill: 'forwards' });
    L.thorn_vine.body.style.transformBox = 'fill-box'; L.thorn_vine.body.style.transformOrigin = '50% 100%';
    L.thorn_vine.body.animate([{ transform: 'scale(.3)' }, { transform: 'scale(1)' }], { duration: 2400, easing: 'ease-out' });
    elfx('el_thorn_grow', .7) || sfx(T, 'whoosh', .35); popV(700, FL - 345, tr('스르륵'), '#3F6B4F'); // 가시덤불 자람(녹음)
    await grow.finished.catch(() => {}); grow.cancel(); bush.body.style.transform = '';
    await l31;
    await sleep(SCENE_END);

    /* ===== 9. 백 년 뒤 (톡 2: 가시덤불) ===== */
    await T.sceneCard(tr('백 년 뒤'), () => {
      scene('sb_bg_outside_v2');
      put(T, tree, 880, FL, { look: 'small' });
      put(T, bush, 700, FL, { look: 'closed' });
      see([bush], [tree], 0);   // 세로: 가시덤불과 나무
    }, bush.pos);
    const bushHit = hitRect(T, 700 - 270, FL - 320, 540, 320);
    const l32 = say(S.L32);
    const sm = sunMoon(T, () => {
      tree.look('big'); tree.hop(6, 400); sfx(T, 'pop', .3);
      const v3 = bgImage(T, 'sb_bg_outside_v3'); v3.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 2400, fill: 'backwards' });   // 백 년 뒤: 같은 구도의 무성한 숲으로
      const come = [mid(L.rose_bush2, 1000, FL - 10), front(L.mushrooms, 60, 585), front(L.thorn_top, 120, 90), front(L.thorn_top2, 880, 90, { to: 'right' })];   // 2026-12-08 세로도 가로와 같은 앞 가시 층
      come.forEach(a => a.pos.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 2400 }));
    });
    await Promise.all([l32, sm]);
    await say('나무는 쑥쑥 자라고, 가시덤불은 더욱 빽빽해졌어요.');
    put(T, grandpa, -100, FL, { look: 'point', to: 'right' });
    see([at(grandpa, 220, 'point'), at(prince, 340, 'stand')], null, WALK, { skip: [grandpa, prince] });   // 세로: 할아버지와 왕자가 만날 자리로
    const gp = walk(T, grandpa, 220, FL, WALK, { h: 3, hd: 560, snd: 'step_grass' });
    await sleep(300);
    put(T, prince, -200, FL, { look: 'tiptoe', to: 'right' });
    const pw = walk(T, prince, 340, FL, WALK, { h: 4, hd: 420, snd: 'step_grass' }).then(() => prince.look('stand'));
    await Promise.all([gp, pw]);
    see([grandpa, prince], [bush], 600, { talk: 1.15 });   // 세로: 마주 보고 말하는 할아버지와 왕자(살짝 당겨서)
    grandpa.hop(4, 400);
    await say(S.L33);
    prince.hop(8, 300);
    bob(bush.pos);
    await say(S.L34);
    if (T.viewWidth() >= 700) see([grandpa, prince, [437, 900]], null, 900); else see([bush], [prince], 900);   // 세로: 누를 가시덤불(아이패드 세로는 할아버지·왕자와 함께, 폰은 덤불 쪽으로)
    await T.tap(bushHit);
    bushHit.remove();
    await bush.wiggle(2, 500);
    bush.look('open'); elfx('el_thorn_grow', .65) || sfx(T, 'swish', .45); popV(700, FL - 345, tr('스르륵'), '#3F6B4F'); // 덤불이 열림(녹음)
    [L.thorn_top, L.thorn_top2].forEach(a => a.wiggle(3, 700));
    const l35 = say(S.L35);
    prince.look('tiptoe', 'right');
    T.world.insertBefore(prince.pos, bush.pos);
    await walk(T, prince, 700, FL, 2200, { h: 4, hd: 420, snd: 'step_grass' });
    await fadeOut(T, prince, 500);
    await l35;
    await say('가시덤불을 지나온 왕자님은 성 안 부엌으로 들어갔어요.');
    await sleep(SCENE_END);

    /* ===== 10. 잠든 궁전 (배움 놀이 3: 위·아래·옆) ===== */
    await T.sceneCard(tr('잠든 궁전'), () => {
      scene('sb_bg_kitchen_v2');
      put(T, shelf, 760, 150);
      put(T, bird, shelf.x + 45, shelf.y - 20, { to: 'left' });
      put(T, table, 300, FL);
      put(T, dog, table.x, FL, { look: 'sleep', to: 'left' });
      put(T, cook, 560, FL, { look: 'sleep' });
      put(T, kid, 640, FL, { look: 'sleep' });
      put(T, guardB, 880, FL, { look: 'sleep' });
      put(T, prince, -80, FL, { look: 'tiptoe', to: 'right' });
      see([table, dog], [cook], 0);   // 세로: 탁자 아래 강아지·요리사 쪽(왕자는 왼쪽에서 들어온다)
    }, cook.pos);
    hitBox(T, bird, HB(90), HB(90)); hitBox(T, dog, HB(120), HB(100)); hitBox(T, kid, HB(110), 210); hitBox(T, guardB, HB(120), 230);   // 세로: 짧은 변 88px 이상(가로는 그대로)
    L.pot_rack.wiggle(2, 800);
    classical('gymnopedie1'); // 쥐 죽은 듯 잠든 궁전에 살금살금: 사티 〈짐노페디〉 1번(피아노) 18초
    see([at(prince, 150, 'tiptoe')], [table], 2000, { skip: [prince] });   // 세로: 살금살금 들어오는 왕자
    await walk(T, prince, 150, FL, 2000, { h: 4, hd: 420, snd: 'step_wood', vol: .2 });
    const l36 = say(S.L36); popV(prince.x, FL - 295, tr('쉿'), '#1F2A56'); await l36;
    see([cook, kid], [table, dog], 1300);   // 세로: 잠든 요리사들 쪽으로
    await say(S.L37);
    await say('마침내 왕자님은 공주님이 잠든 침실에 도착했어요.');
    const OPT = { dog, bird, kid, guard: guardB };
    /* 세로: 묻는 것(정답)과 그 둘레의 다른 고르기 대상이 함께 보이게 옮긴다(무대 폭 전체는 다 안 들어온다) */
    const ASKV = { dog: [[dog, cook, kid], null], bird: [[shelf, bird], [kid, guardB]], kid: [[cook, kid], [table, dog]] };
    const ask = async (Q, W, right, onRight, C) => {
      see(ASKV[right][0], ASKV[right][1], 1000);
      cue('question', .6);
      await T.ask(Q, () => T.choose(Object.keys(OPT).map(k => ({ el: OPT[k].hit, ok: k === right, onWrong: async () => { await wiggleEl(T, OPT[k].pos); await say(W); } })), { prompt: Q }));
      onRight(); cue('ding_glock', .8) || sparkleSfx(T);
      await sleep(700);
      await say(C);
    };
    await ask(S.Q5, S.W5, 'dog', () => { glow(dog, 1200); popV(dog.x, FL - 150, tr('반짝!')); }, S.C5);
    await ask(S.Q6, S.W6, 'bird', () => { glow(bird, 1200); popV(bird.x, bird.y - 80, tr('반짝!')); }, S.C6);
    await ask(S.Q7, S.W7, 'kid', () => { glow(kid, 1200); popV(kid.x, FL - 240, tr('반짝!')); }, S.C7);
    await sleep(SCENE_END);

    /* ===== 11. 깨어나요 (톡 3: 인사) ===== */
    await T.sceneCard(tr('깨어나요'), () => {
      scene('sb_bg_bedroom_v2'); amb('birds_chirp_2');
      lightCandle();
      put(T, bed, 500, FL + 6);
      put(T, pr, bed.x - 24, bed.y + BED_TOP, { look: 'lie', to: 'left' });
      put(T, prince, 660, FL, { look: 'kneel', to: 'left' });
      put(T, maid, 120, FL, { look: 'sleep' });
      put(T, cook, 860, FL, { look: 'sleep' });
      put(T, kid, 940, FL, { look: 'sleep' });
      front(L.cobweb, 30, 110); front(L.cobweb2, 970, 110, { to: 'right' });   // 백 년의 잠(깨어날 때 걷힌다)
      see([bed, prince], null, 0, { talk: 1.15 });   // 세로: 잠든 공주와 곁에 무릎 꿇은 왕자(둘이 말하므로 살짝 당겨서)
    }, pr.pos);
    const l38 = say(S.L38);
    await sleep(1200);
    twinkle(T, bed.x, bed.y + BED_TOP - 60, '#F2B366', 6, 60); sfx(T, 'shimmer', .7, () => sparkleSfx(T));
    { const b = front(L.wake_burst, bed.x, bed.y + BED_TOP - 60 + HT.sb_layer_wake_burst / 2); b.body.style.transformBox = 'fill-box'; b.body.style.transformOrigin = '50% 50%';
      b.body.animate([{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(1.4)', opacity: 1, offset: .7 }, { transform: 'scale(1.4)', opacity: 0 }], { duration: 700, easing: 'ease-out' }).finished.then(() => hide(b), () => hide(b));
      [L.cobweb, L.cobweb2].forEach(c => fadeOut(T, c, 900)); }
    pr.look('wake'); pr.place(bed.x - 20, bed.y + BED_TOP + 8); pr.hop(5, 400);
    await l38;
    await say(S.L39);
    prince.look('stand'); prince.hop(6, 300);
    await say(S.L40);
    const l41 = say(S.L41);
    /* 세로: 넓게 퍼진 사람들을 훑는다(왼쪽 시녀 → 오른쪽 요리사·꼬마), 깨어나는 차례도 시점을 따라 늦춘다. 가로는 그대로 0.2초 간격 */
    const pw41 = P();
    if (pw41) { see([maid, pr], null, 900); later(1100, () => { see([cook, kid], [prince], 1400); later(1500, () => see([pr, prince], null, 1000)); }); }   // 시녀와 일어나 앉은 공주 → 요리사·꼬마와 왕자 → 공주와 왕자
    [maid, cook, kid].forEach((a, i) => setTimeout(() => { a.look('stand'); a.hop(10, 360); cue('boing', .4) || sfx(T, 'hop', .5); }, pw41 ? [300, 1900, 2100][i] : i * 200));
    await l41;
    await sleep(pw41 ? 900 : 300);
    await veil(T, () => {
      setBg('sb_bg_chapel_v2'); camHome();
      for (let i = 0; i < 8; i++) put(T, plates[i], SLOT(i), TABLE_Y + 2);
      for (let i = 0; i < 6; i++) put(T, fairies[i], SLOT(i), FL - 70, { look: 'stand' });
      put(T, young, SLOT(6), FL - 70, { look: 'stand' });
      put(T, old, SLOT(7), FL - 70, { look: 'smile', to: 'left' });
      put(T, bell, 500, 118);
      put(T, king, 150, FL, { look: 'joy' });
      put(T, queen, 940, FL, { look: 'joy' });
      put(T, pr, 460, FL, { look: 'wave' });
      put(T, prince, 540, FL, { look: 'wave' });
      see([pr, prince], null, 0);   // 세로: 신랑 신부부터
    });
    const l42 = say(S.L42);
    chapelPan(true);   // 세로: 요정 여덟·접시 여덟을 훑는다
    sfx(T, 'bell', .5, () => T.tone([1320, 1760], .25, { type: 'sine', vol: .12 }));
    bell.wiggle(12, 900); setTimeout(() => bell.wiggle(12, 900), 950); T.pop(500, 60, tr('딸랑'), '#D9A94E');
    setTimeout(async () => { for (let i = 0; i < 8; i++) { glow(plates[i], 400); await sleep(100); } }, 4200);
    await l42;
    await sleep(600);   /* 2026-10-29 1500→600 */
    see([old], [pr, prince], 1000);   // 세로: 고맙다고 말하는 늙은 요정(신랑 신부 쪽으로 기울여)
    old.hop(6, 400);
    await say(S.L43);
    see([pr, prince], [king, queen], 900);   // 세로: 인사할 신랑 신부
    /* 화면 어디든 누르면 인사: 세로는 지금 보이는 폭만(화면 밖으로 반이 나가지 않게), 가로는 그대로 무대 전체 */
    const hw43 = T.viewWidth() / camZ / 2;
    const allHit = P() ? hitRect(T, camC - hw43 + 4, 80, 2 * hw43 - 8, 480) : hitRect(T, 0, 80, 1000, 480);
    bob(pr.pos);
    await T.tap(allHit);
    allHit.remove();
    pr.look('wave'); prince.look('wave');
    [...fairies, young, old, king, queen, pr, prince].forEach((a, i) => setTimeout(() => a.hop(10, 400), i * 120));
    finaleMusic();
    T.confetti();
    await say(S.L44);
    await finaleWait(); elOff(2); try { AudioFX.stopAmbient(.5); } catch (e) { /* */ }
    T.finale(); await sleep(2500);
    return '아무도 빼놓지 않아요. 잊힌 사람의 마음은 아프답니다.';
  }
  Tale.mount({ title: '잠자는 숲속의 공주', subtitle: '요정들의 여섯 가지 선물', read: true, run: async T => { try { return await run(Tale.api); } catch (e) { console.error('RUNERR ' + (e && e.stack || e)); throw e; } } });
})();
