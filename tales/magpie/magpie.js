/* 은혜 갚은 까치 — 한국 전래동화 원작 그대로. 기획: tales/magpie/PLAN.md, 상세: SPEC.md (2026-10-20 재기획, 9장)
   톡 3번(2장 활 · 7장 종 · 9장 인사), 숫자 알기 1개(3장, 아기 까치 1~5마리 무작위 + 숫자 카드), 연타 없음, 줄거리 선택 없음.
   구렁이 아내는 여자 목소리. 까치는 죽지 않고 쓰러져 잠들었다 새벽에 깨어난다. 종소리는 범종 녹음(beomjong.mp3, 없으면 beomjong_synth.mp3).
   크기: 자세가 달라도 같은 인물은 같은 크기(HT 표). 부모 까치는 아기의 약 2.1배. 그림: assets/v3w/mg_*.webp + mg2_*.webp (목록 tools/app/gen/jobs_magpie.json)
   그림 파일이 없으면 종이 자리표시가 대신 그려지고, 있으면 실제 가로세로 비율을 읽어 ASP 를 덮어쓴다. 시험용: ?n=1..5 로 아기 까치 수 고정. */
(() => {
  const AS = '../../assets/v3w/';
  const ASP = { mg_scholar_walk: .5857, mg_scholar_bow: .5881, mg_scholar_surprise: .6786, mg_scholar_bow_shoot: .7889, mg_scholar_water: .9439,
    mg_snake_coil: 1.0158, mg_snake_flee: 1.4415, mg_chick: .8076,
    mg_mag_mom_sit: 1.3506, mg_mag_dad_sit: 1.2688, mg_mag_mom_fly: 1.2452, mg_mag_dad_fly: 1.2044, mg_mag_mom_tired: 1.8259, mg_mag_dad_tired: 1.8827,
    mg2_scholar_bow_ready: .8533, mg2_scholar_bow_release: .8033, mg2_scholar_sit_worry: .7117, mg2_lady_greet: .725, mg2_lady_stern: .7267, mg2_lady_tail: .7883,
    mg2_prop_arrow: 4.8649, mg2_prop_nest_rim: 2.0045, mg2_prop_bell: .615 };
  const NAT = { mg_scholar_walk: 'right', mg2_scholar_bow_ready: 'right', mg2_scholar_bow_release: 'right', mg_scholar_bow_shoot: 'left', mg_scholar_water: 'left',
    mg_snake_flee: 'right', mg_mag_mom_sit: 'left', mg_mag_dad_sit: 'left', mg_mag_mom_fly: 'right', mg_mag_dad_fly: 'right',
    mg_mag_mom_tired: 'right', mg_mag_dad_tired: 'right', mg2_prop_arrow: 'right' };   // 그 밖의 그림은 앞모습('front')
  const FL = 505;
  const WIN5 = { x: 440, y: 255, s: .6 };   /* 2026-11-24: 외딴집(창호문) 장면 창가 엄마 까치 자리 */
  const BGS = ['mg_bg_path', 'mg_bg_bigtree', 'mg_bg_nest', 'mg_bg_night', 'mg_bg_porch', 'mg_bg_paperdoor', 'mg_bg_moonnest', 'mg2_bg_belltower_night', 'mg_bg_belltower', 'mg_bg_dawn'];
  const CUTS = ['mg_cut_arrow', 'mg_cut_flee', 'mg_cut_flock', 'mg_cut_ring', 'mg_cut_wake'];
  const src = k => AS + k + '.webp';
  /* 2026-10-23 화려한 다층 재기획(VISUAL_PLAN.md): 배경 키(대본·PXM·CAMP·BG_PLACE)는 그대로, 파일만 v2·라이트박스로.
     산길·큰 나무(둥지 자리)·밤 산길·외딴집·창호문·종탑(밤·아침)·새벽 마당은 옛 그림과 겹쳐 같은 자리(±1%).
     둥지(mg_bg_nest)는 v2 둥지가 아래로 약 5% 내려가 그려져(±1.5% 넘음) 기존 그림을 그대로 쓴다(둥지는 움직이지 않는다).
     라이트박스: 창호문(5·8장), 달밤(6장), 밤 종탑(7장) */
  /* 2026-10-23 사용자 결정: 큰 나무·밤 산길·창호문·달밤·밤 종탑·아침 종탑은 옛 그림으로 되돌림(짝 소품·라이트박스 연출도 뺌). 아침 종탑 dy −85 는 그림과 상관없이 아래 빈 띠(약 15px)를 채우는 값이라 그대로 둔다 */
  const BGFILE = { mg_bg_path: 'mg2_bg_path_v2', mg_bg_porch: 'mg2_bg_porch_v2', mg_bg_dawn: 'mg2_bg_dawn_v2' };
  const bgSrc = k => src(BGFILE[k] || k);
  /* 층 소품(mg2_layer_*, 누름 없음) 그림 폭/높이 */
  const LAR = { maple_branch: .8, leaf_pile: 2.1327, leaf: .99, pine_sprig: .9983, blossom_branch: .6817, petal: .8583, pine_branch_sil: .8967, grass_sil: 4.0909, soban_sil: 1.1233 };
  const BGBOX = { x: -40, y: -24, w: 1080, h: 1080 * 992 / 1760 };
  /* 아침 종탑: 1.2배로 아래가 약 15px 비던 것(AUDIT 9장)을 v2 그림에서 15 내려 채움(-100 → -85) */
  const BG_PLACE = { mg_bg_belltower: { dx: 130, dy: -85, s: 1.2 }, mg_bg_nest: { dx: 40, dy: 47, s: 1.25 } };
  const artOK = {}, bgOK = {}, cutOk = {};
  const INK = '#2E241C', CR = '#F6ECD8';
  const PHC = { scholar: '#8FB4E0', lady: '#3F6B4F', snake: '#7A9A4E', mag: '#3B3B44', chick: '#D9A94E', prop: '#A47A4A' };
  const LBL = { mg2_scholar_bow_ready: '선비 활 들기', mg2_scholar_bow_release: '선비 쏜 뒤', mg2_scholar_sit_worry: '선비 걱정', mg2_lady_greet: '여인', mg2_lady_stern: '여인(굳은 얼굴)',
    mg2_lady_tail: '여인(꼬리)', mg2_prop_arrow: '화살', mg2_prop_nest_rim: '둥지 앞테', mg2_prop_bell: '범종' };
  const BGNAME = { mg2_bg_belltower_night: '밤의 종탑' };
  function ph(T, g, f, w, h) {
    const col = /scholar/.test(f) ? PHC.scholar : /lady/.test(f) ? PHC.lady : /snake/.test(f) ? PHC.snake : /chick/.test(f) ? PHC.chick : /mag/.test(f) ? PHC.mag : PHC.prop;
    T.el('rect', { x: -w / 2, y: -h, width: w, height: h, rx: Math.min(14, h / 4), fill: col }, g);
    if (h > 60) { T.el('circle', { cx: 0, cy: -h + Math.min(w, h) * .22, r: Math.min(w, h) * .18, fill: '#F2CDA8' }, g); }
    const t = T.el('text', { x: 0, y: -h / 2, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: CR, 'paint-order': 'stroke', stroke: INK, 'stroke-width': 3, text: LBL[f] || f.replace(/^mg2?_/, '') }, g);
    t.style.pointerEvents = 'none'; return t;
  }
  function mk(T, poses) {
    const looks = {}, labels = [];
    const a = T.actor(T.world, -400, 520, g => {
      Object.entries(poses).forEach(([k, [f, h]]) => {
        const w = h * ASP[f], wrap = T.el('g', { filter: 'url(#pp)' }, g);
        if (artOK[f]) T.el('image', { href: src(f), x: -w / 2, y: -h, width: w, height: h, preserveAspectRatio: 'none' }, wrap);
        else labels.push(ph(T, wrap, f, w, h));
        wrap.style.display = 'none'; looks[k] = { wrap, h, w, nat: NAT[f] || 'front' };
      });
    });
    const place0 = a.place;
    a.place = (x, y) => { place0(x, y); labels.forEach(t => t.setAttribute('transform', `scale(${a.flip},1)`)); };
    a.want = 'left';
    a.turn = d => { a.want = d; const n = looks[a.cur].nat; a.face(n === 'front' || n === d ? 'left' : 'right'); };
    a.look = (k, d) => {
      Object.entries(looks).forEach(([n, l]) => { l.wrap.style.display = n === k ? '' : 'none'; });
      a.cur = k; a.h = looks[k].h; a.w = looks[k].w; a.turn(d || a.want);
    };
    a.wOf = k => (looks[k] || looks[a.cur]).w;   // 자세별 그림 폭(세로 시점 계산용)
    a.look(Object.keys(poses)[0]);
    return a;
  }
  const prop = (T, f, h) => mk(T, { a: [f, h] });
  function put(T, a, x, y, { look, to, s = 1 } = {}) {
    T.world.appendChild(a.pos); a.pos.getAnimations().forEach(n => n.cancel()); a.pos.style.display = ''; a.pos.style.opacity = '';
    a.setScale(s); if (look) a.look(look, to); else if (to) a.turn(to);
    a.place(x, y); a.body.style.transform = ''; a.body.style.filter = '';
    return a;
  }
  const hide = a => { a.pos.style.display = 'none'; };
  const fadeIn = (a, ms = 450) => a.pos.animate([{ opacity: 0 }, { opacity: 1 }], ms);
  const fadeOut = async (T, a, ms = 450) => { await T.anim(a.pos, [{ opacity: 1 }, { opacity: 0 }], ms); hide(a); a.pos.style.opacity = ''; };
  const glow = (a, ms = 900) => { a.body.style.filter = 'url(#hintGlow)'; setTimeout(() => { a.body.style.filter = ''; }, ms); };
  function bgImage(T, key) {
    if (!bgOK[key]) {
      T.el('rect', { x: -1400, y: -1400, width: 3800, height: 3800, fill: /night/.test(key) ? '#1F2A56' : '#E9DDBF' }, T.bg);
      const t = T.el('text', { x: 18, y: 30, 'font-size': 15, 'font-weight': 700, fill: INK, opacity: .7, text: '[그림 준비 중] ' + (BGNAME[key] || key) }, T.bg); return t;
    }
    const { dx = 0, dy = 0, s = 1 } = BG_PLACE[key] || {};
    const w = BGBOX.w * s, h = BGBOX.h * s;
    const x = s === 1 ? BGBOX.x + dx : 500 + dx - w / 2, y = s === 1 ? BGBOX.y + dy : 280 + dy - h / 2;
    const img = (extra = {}) => T.el('image', { href: bgSrc(key), x, y, width: w, height: h, preserveAspectRatio: 'none', ...extra }, T.bg);
    if (dx > 0 && s === 1) img({ transform: `matrix(-1,0,0,1,${2 * x},0)` });
    if (dy < 0 && s === 1) { img({ transform: `matrix(1,0,0,-1,0,${2 * (y + h)})` }); if (dx > 0) img({ transform: `matrix(-1,0,0,-1,${2 * x},${2 * (y + h)})` }); }
    return img();
  }
  /* ---- 층 소품: 누름 없음. 앞 가림 층은 T.fx(배우 위), 중간 층은 T.bg(배우 뒤). (cx, y) = 가운데·발끝, top 이면 윗변 ---- */
  const LY = {};
  function layer(T, k, cx, y, h, { front = true, flip = false, top = false, name } = {}) {
    const w = h * LAR[k], g = T.el('g', { style: 'pointer-events:none' }, front ? T.fx : T.bg);
    if (flip) g.setAttribute('transform', `translate(${2 * cx},0) scale(-1,1)`);
    const inner = T.el('g', { filter: 'url(#pp)' }, g);
    T.el('image', { href: AS + 'mg2_layer_' + k + '.webp', x: cx - w / 2, y: top ? y : y - h, width: w, height: h, preserveAspectRatio: 'none' }, inner);
    inner.style.transformBox = 'fill-box'; inner.style.transformOrigin = top ? '50% 0%' : '50% 100%';
    if (name) LY[name] = inner;
    return inner;
  }
  const sway = (g, deg, ms, delay = 0) => { g.animate([{ rotate: `${-deg}deg` }, { rotate: `${deg}deg` }, { rotate: `${-deg}deg` }], { duration: ms, delay, iterations: Infinity, easing: 'ease-in-out' }); return g; };
  const lyWig = (name, deg = 3, ms = 400) => { const g = LY[name]; if (g && g.isConnected) g.animate([{ rotate: '0deg' }, { rotate: `${deg}deg` }, { rotate: `${-deg}deg` }, { rotate: '0deg' }], { duration: ms, composite: 'add' }); };
  /* 낙엽·꽃잎: 위에서 아래로 사인 곡선 + 회전. xs = [[x0, x1], ...] 가운데(누르는 대상 위)를 피한 범위. loop 면 끝나면 다시 위에서 */
  function falling(T, k, n, h, xs, { loop = true, y0 = -30, y1 = 540, ms = [7000, 11000], front = false } = {}) {
    for (let i = 0; i < n; i++) {
      const [a, b] = xs[i % xs.length], x = a + Math.random() * (b - a), w = h * LAR[k], d = ms[0] + Math.random() * (ms[1] - ms[0]);
      const g = T.el('g', { style: 'pointer-events:none' }, front ? T.fx : T.bg);
      T.el('image', { href: AS + 'mg2_layer_' + k + '.webp', x: -w / 2, y: -h / 2, width: w, height: h }, g);
      const sx = (i % 2 ? 1 : -1) * 35;
      const an = g.animate([0, .25, .5, .75, 1].map((t, j) => ({ transform: `translate(${x + (j % 2 ? sx : 0)}px, ${y0 + t * (y1 - y0)}px) rotate(${t * 360}deg)`, opacity: t > .9 ? 0 : 1 })),
        { duration: d, delay: loop ? Math.random() * d * .8 : i * 160, iterations: loop ? Infinity : 1, easing: 'linear', fill: loop ? 'none' : 'forwards' });
      if (!loop) an.onfinish = () => g.remove();
    }
  }
  /* 반딧불: 사인 곡선으로 떠다니며 깜빡 (얼굴 자리 밖) */
  function fireflies(T, n, xs, [ya, yb] = [150, 380]) {
    return Array.from({ length: n }, (_, i) => {
      const [a, b] = xs[i % xs.length], x = a + Math.random() * (b - a), y = ya + Math.random() * (yb - ya);
      const g = T.el('g', { style: 'pointer-events:none' }, T.world);
      T.el('circle', { cx: x, cy: y, r: 6, fill: '#F6ECD8', opacity: .35 }, g); T.el('circle', { cx: x, cy: y, r: 3.5, fill: '#F2B366' }, g);
      const d = 5000 + Math.random() * 4000;
      g.animate([{ translate: '0 0', opacity: .2 }, { translate: '40px -25px', opacity: 1 }, { translate: '-20px 25px', opacity: .5 }, { translate: '0 0', opacity: .2 }], { duration: d, delay: -Math.random() * d, iterations: Infinity, easing: 'ease-in-out' });
      return g;
    });
  }
  /* 장면별 층 소품 (VISUAL_PLAN §3~§7). 세로 화면 가운데(x 285~715)에는 앞 가림 층을 두지 않는다. 안개 띠 소품(밤·새벽)은 땅 위에 떠 보여 쓰지 않는다(배경 그림에 안개 띠가 이미 있다) */
  function dress(T, key) {
    Object.keys(LY).forEach(k => delete LY[k]);
    if (key === 'mg_bg_path') {
      sway(layer(T, 'maple_branch', 90, -24, 170, { top: true }), 1.2, 7000); sway(layer(T, 'maple_branch', 930, -24, 170, { top: true, flip: true }), 1.2, 7000, 1500);
      layer(T, 'leaf_pile', 40, 590, 90, { name: 'pileL' }); layer(T, 'leaf_pile', 985, 590, 90, { flip: true });
      falling(T, 'leaf', 6, 22, [[0, 1000]]);
    }
    if (key === 'mg_bg_nest') { layer(T, 'pine_sprig', 50, 590, 150); layer(T, 'pine_sprig', 950, 590, 150, { flip: true }); }
    if (key === 'mg_bg_porch') LY.flies = fireflies(T, 8, [[0, 250], [800, 1000]]);
    /* 달밤: 왼쪽 나무에서 뻗은 가지. 가운데 윗면 y≈345(부모 까치 발끝), 달(x≈750) 밖.
       놀이·읽기 모두 dress 를 쓰며 까치 높이·배율은 그대로 유지한다. */
    if (key === 'mg_bg_moonnest') T.el('image', { href: src('mg2_layer_moon_perch'), x: -40, y: 278, width: 700, height: 184.333, preserveAspectRatio: 'none', style: 'pointer-events:none' }, T.bg);
  }
  const sfx = (name, vol, fb) => AudioFX.sfx(name, vol) || (fb && fb());
  const bellSfx = (T, vol = .9) => { (AudioFX.sfx('beomjong', vol) || AudioFX.sfx('beomjong_synth', vol)); T.tone(64, 2.2, { type: 'sine', vol: .12 * vol }); };
  const sparkleSfx = (T, v) => AudioFX.sfx('sparkle', v) || T.tone([700, 1400], .3, { vol: .15 });
  const tint = (T, fill, op) => T.el('rect', { x: -60, y: -40, width: 1120, height: 660, fill, opacity: op }, T.bg);
  const wiggleEl = (T, n) => T.anim(n, [{ translate: '0 0' }, { translate: '-8px 0' }, { translate: '8px 0' }, { translate: '0 0' }], 360);
  const bob = el => el.animate([{ translate: '0 0' }, { translate: '0 -5px' }, { translate: '0 0' }], { duration: 900, iterations: 3, easing: 'ease-in-out' });

  function numCard(T, n, x, y, s = 1) {
    const w = 100 * s, h = w * 684 / 500; // 카드 그림 mg2_card 비율
    const g = T.paper(T.world, [['image', { href: AS + 'mg2_card.webp', x: -w / 2, y: -h / 2, width: w, height: h }]],
      { transform: `translate(${x},${y})` });
    T.el('text', { x: 0, y: 30 * s, 'text-anchor': 'middle', 'font-size': 86 * s, 'font-weight': 800, fill: '#A93B32', 'font-family': "'Pretendard Variable', Pretendard, sans-serif", text: String(n) }, g);
    return { n, g, x, y };
  }
  function swingBell(bell) {
    bell.body.animate([{ rotate: '0deg' }, { rotate: '5deg', offset: .12 }, { rotate: '-4deg', offset: .4 }, { rotate: '2.5deg', offset: .65 }, { rotate: '-1deg', offset: .85 }, { rotate: '0deg' }], { duration: 2600, easing: 'ease-in-out' });
  }

  const S = {
    L0: "옛날 옛날, 마음씨 고운 선비가 과거를 보러 먼 길을 떠났어요.",
    L1: "저벅저벅. 산 넘고 물 건너, 선비는 깊은 산속으로 들어갔어요.",
    L2: "까악, 까악! 도와주세요!",
    L3: "큰 소나무 위 둥지에 아기 까치들이 있어요. 그런데 구렁이가 스르르 올라가고 있어요!",
    L4: "안 돼! 내가 아기 까치들을 지켜 줄게.",
    L5: "선비가 활을 꺼냈어요. 선비를 톡 눌러 봐요.",
    L6: "쉬익, 탁! 화살이 구렁이 바로 옆 나무에 꽂혔어요.",
    L7: "깜짝 놀란 구렁이는 스르르 숲으로 달아났어요.",
    L8: "고맙습니다, 선비님! 이 은혜는 꼭 갚을게요.",
    L9: "둥지 안에서 아기 까치들이 고개를 쏙 내밀었어요.",
    L10: "아기 까치가 몇 마리일까요? 맞는 숫자를 골라요.",
    W1: "그건 1이에요. 다시 세어 볼까요?",
    W2: "그건 2예요. 다시 세어 볼까요?",
    W3: "그건 3이에요. 다시 세어 볼까요?",
    W4: "그건 4예요. 다시 세어 볼까요?",
    W5: "그건 5예요. 다시 세어 볼까요?",
    C1: "맞아요! 한 마리예요.",
    C2: "맞아요! 두 마리예요.",
    C3: "맞아요! 세 마리예요.",
    C4: "맞아요! 네 마리예요.",
    C5: "맞아요! 다섯 마리예요.",
    L11: "짹짹! 선비님, 고맙습니다!",
    L12: "선비는 빙긋 웃으며 다시 길을 떠났어요.",
    L13: "어느새 해가 지고, 산길은 캄캄해졌어요.",
    L14: "오늘 밤은 어디서 자지? …어, 저기 불빛이!",
    L15: "깊은 산속 외딴집에서 한 여인이 나왔어요.",
    L16: "어서 오세요, 나그네님. 하룻밤 쉬어 가세요.",
    L17: "고맙습니다. 하룻밤만 신세 질게요.",
    L18: "선비는 따뜻한 방에서 금세 잠이 들었어요.",
    L19: "한밤중, 선비는 으스스한 기운에 눈을 떴어요.",
    L20: "문 앞에 그 여인이 서 있었어요. 그런데… 치마 밑으로 꼬리가 삐죽!",
    L21: "나는 낮에 네가 활로 쫓아낸, 그 구렁이의 아내다.",
    L22: "내 남편을 놀라게 한 벌로, 너를 이대로 보내 줄 수는 없어.",
    L23: "저는 그저 아기 까치들을 지키려 했을 뿐이에요. 제발 보내 주세요.",
    L24: "좋아. 새벽이 오기 전에 저 산 위 절의 종이 세 번 울리면, 너를 놓아주마.",
    L25: "하지만 이 깊은 밤에, 누가 종을 치겠니? 후후…",
    L26: "종소리… 종이 울려야 해. 어떡하지…",
    L27: "그때, 큰 소나무 둥지의 까치 가족은 잠들지 못하고 있었어요.",
    L28: "여보, 선비님이 큰일 났어요! 외딴집의 구렁이 아내가…",
    L28b: "들었어요! 새벽 전에 종이 세 번 울려야 한대요.",   /* 2026-11-24 흐름 수정: 창가에서 엿들은 엄마 까치가 조건을 전한다 */
    L29: "종! 절의 종을 울리면 돼요. 우리가 날아가요!",
    L30: "아기들아, 둥지에서 꼭 기다리렴.",
    L31: "까치 엄마 아빠와 숲속 까치 친구들이 밤하늘로 날아올랐어요.",
    L32: "달빛을 가르며, 산 위 절을 향해 쌩쌩!",
    L33: "절은 고요했어요. 커다란 종이 달빛 아래 걸려 있었어요.",
    L34: "종을 쳐야 해. 우리 머리로, 온 힘을 다해!",
    L35: "종을 톡 눌러 봐요.",
    L36: "댕—. 깊고 큰 종소리가 산을 넘어 퍼져 갔어요.",
    L37: "댕—. 두 번째 종소리.",
    L38: "댕—. 세 번째 종소리가 울렸어요.",
    L39: "까치들은 온 힘을 다해 종을 울렸어요.",
    L40: "그리고 힘이 다 빠진 까치들은, 종 아래에 스르르 쓰러져 잠이 들었어요.",
    L41: "멀리서 종소리가 들려왔어요.",
    L42: "종이… 울렸어. 하나, 둘, 셋.",
    L43: "약속은 약속. 너를 놓아주마.",
    L44: "여인은 스르르 구렁이로 변하더니, 새벽 숲으로 사라졌어요.",
    L45: "종소리… 누가 종을 울렸을까? 가 봐야겠어!",
    L46: "선비는 산 위 절로 달려갔어요.",
    L47: "종 아래에, 까치 엄마 아빠가 눈을 감은 채 누워 있었어요.",
    L48: "까치야… 너희였구나. 나를 구하려고…",
    L49: "선비는 까치들을 품에 안고, 시원한 물을 한 모금씩 먹여 주었어요.",
    L50: "선비님… 무사하셨군요.",
    L51: "은혜를 갚았으니, 이제 됐어요.",
    L52: "그때 아기 까치들이 짹짹 울며 날아왔어요.",
    L53: "엄마! 아빠!",
    L54: "선비를 톡 눌러 봐요.",
    L55: "고마워, 까치들아. 너희 마음, 평생 잊지 않을게.",
    L56: "은혜를 잊지 않고 갚는 마음은, 이렇게 따뜻해요.",
  };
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
        const f = () => { try { if (!on) return; const o = { vol: T.reading() ? .25 : .3, loop: false, fadeIn: .5, dur: 12 }; h = AudioFX.ambient('intro_cozy', o); if (!h) setTimeout(() => { try { if (on) h = AudioFX.ambient('intro_cozy', o); } catch (e) { /* 무시 */ } }, 900); } catch (e) { /* 무시 */ } };
        if (delay) setTimeout(f, delay); else f();
        setTimeout(() => { try { afterIntro && afterIntro(); } catch (e) { /* 무시 */ } }, delay + 11000); // 시작 음악이 끝날 무렵 배경 음악
      };
      try { const sc0 = T.sceneCard; if (sc0) T.sceneCard = function (...a) { stop(); return sc0.apply(this, a); }; } catch (e) { /* 무시 */ }
      return { go, stop };
    })();
    if (T.fx) T.fx.style.pointerEvents = 'none';   // 효과 글자(pop)가 누르는 대상을 덮지 않게
    const { sleep, camSnap, tr } = T;
    let GAP = 600; const SCENE_END = 1500, CUT_HOLD = 2600, STRIKE_GAP = 4500, FAINT_GAP = 2200;   /* 2026-10-29 쉼 줄임: 대사 사이 900→600, 장면 끝 2000→1500, 컷 4200→2600, 먼 종소리 2800→2200 (종 울림 STRIKE_GAP 은 그대로) */
    let early = true;   // 첫 조작(활 톡)까지는 숨을 짧게 (시작 30초 안에 첫 조작)
    const say = async text => { await T.say(text); await sleep(early ? 300 : GAP); };
    const vo = k => { const u = Narrator.voiceLine(k); return u && AudioFX.voice(u); };
    /* 소리 큐: 재생(놀이)에서만 만화 소리, 읽어 주기에서는 장면 시작 배경 소리(낮은 볼륨·4초 이내)만 */
    const amb = (name, v = .28, d = 4) => { try { const rd = T.reading(); AudioFX.ambient(name, { vol: rd ? Math.min(v, .18) : v, dur: rd ? Math.min(d, 4) : d }); } catch (e) { /* 소리 없이 */ } };
    const cue = (name, v) => { try { return AudioFX.sfx(name, T.reading() ? v * .8 : v); } catch (e) { return false; } };
    /* 맨 끝 축하 음악(2026-10-31 사용자 지시): 전래동화 끝 음악 finale_korean(9.5초, sounds/CREDITS.md). 내레이션이 읽히는 동안은 엔진이 자동으로 낮춘다(ambient 덕킹).
       끝 화면 전에 곡 끝(페이드)까지 기다린다. 읽어 주기도 같은 곡(화면을 꺼도 끝까지 재생) */
    let finaleEnd = 0;
    const finaleMusic = () => { try { elOff(1.5); const o = { vol: T.reading() ? .3 : .5, loop: false, fadeIn: .2, dur: 9.5 }; finaleEnd = Date.now() + 9500; if (!AudioFX.ambient('finale_korean', o)) setTimeout(() => { try { AudioFX.ambient('finale_korean', o); } catch (e) { /* 무시 */ } }, 900); } catch (e) { /* 무시 */ } };
    const finaleWait = () => (finaleEnd ? sleep(Math.max(0, Math.min(6000, finaleEnd - Date.now() - 600))) : Promise.resolve());
    /* ---------- 배경 음악·새 효과음 (2026-11-21 ElevenLabs, sounds/CREDITS.md 'ElevenLabs') ----------
       가야금·대금 산골 곡(el_magpie_bgm). 대금 한 소절·끝 음악(finale_korean) 동안은 비켜 주고, 종을 칠 때·활을 쏠 때 잠깐 낮춘다.
       시작 음악이 끝나면(첫 장면 넘김 또는 11초 뒤) 깔려 끝까지 되풀이한다. 내레이션 동안은 엔진이 낮추고(DUCK), 읽어 주기는 더 작게(놀이 .22·읽어 주기 .18).
       클래식 한 토막·대금 같은 다른 음악 동안은 비켜 주고(elDip), 크게 치는 소리 때 잠깐 낮추고(elHit), 끝 음악이 나오면 끈다(elOff) */
    const EL_MAIN = 'el_magpie_bgm';
    try { AudioFX.preloadMusic(['el_magpie_bgm']); AudioFX.preloadSfx([]); } catch (e) { /* 무시 */ }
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
    /* 대금 한 소절(2026-10-29): 밤이 내리는 순간과 까치의 희생에만. 놀이 .3, 읽기 ×0.8. 기다리지 않는다 */
    const daeg = () => { try { elDip(7); const o = { vol: T.reading() ? .24 : .3, loop: false, fadeIn: .3, dur: 6.5 }; if (!AudioFX.ambient('daegeum', o)) setTimeout(() => { try { AudioFX.ambient('daegeum', o); } catch (e) { /* */ } }, 900); } catch (e) { /* */ } };
    const SCENE_AMB = { mg_bg_path: 'birds_chirp_1', mg_bg_night: 'crickets_night_1', mg_bg_dawn: 'birds_chirp_2' };
    const scene = key => { try { AudioFX.stopAmbient(.5); } catch (e) { /* */ } T.clear(); bgImage(T, key); dress(T, key); camSnap(500, 280, 1); camC = 500; camZ = 1; if (SCENE_AMB[key]) amb(SCENE_AMB[key]); };
    /* ---------- 세로 화면(2026-12-08 사용자 결정 '가로 자리 그대로 + 부드러운 시점 이동') ----------
       인물·소품은 가로와 같은 좌표에 둔다(예전 세로 전용 좌표 X(가로, 세로)·PXM·CAMP 는 없앴다: 뱀이 허공으로 날아가고 엄마 까치가 아기 위에 겹치던 원인).
       세로에서는 무대 폭 1000 가운데 약 500~780 만 보이므로 사건이 바뀔 때마다 카메라를 그쪽으로 부드럽게 옮긴다(see). 확대는 1 그대로, 옆으로만.
       도우미는 tales/elves_shoemaker 의 P·spanOf·union·seeAt·seeCZ·see 를 옮겨 왔다. 가로(meet)에서는 아무것도 하지 않는다(가로 모습 그대로) */
    const QS = new URLSearchParams(location.search);
    const P = () => T.viewWidth() < 990;
    const VPAD = 6;
    let ALL = [];   // 반 걸림 검사 대상(인물 배우, 또는 [왼, 오]|null 을 돌려주는 무리 함수). 배우를 만든 뒤 채운다
    const spanOf = (it, other = false) => {
      if (Array.isArray(it)) return it;
      if (typeof it === 'number') return [it - 14, it + 14];
      if (typeof it === 'function') return it();
      if (it && it.look && it.pos && it.pos.isConnected && it.pos.style.display !== 'none' && (!other || +getComputedStyle(it.pos).opacity > .05)) { const hw = (it.w || 80) * (it.scale || 1) / 2; return [it.x - hw, it.x + hw]; }
      return null;
    };
    /* 옮겨 가는 중인 인물의 도착 자리: at(배우, x[, 자세]) → [왼, 오] */
    const at = (a, x, k) => { const hw = (k ? a.wOf(k) : a.w) * (a.scale || 1) / 2; return [x - hw, x + hw]; };
    const union = list => list.map(it => spanOf(it)).filter(Boolean).reduce((u, s) => (u ? [Math.min(u[0], s[0]), Math.max(u[1], s[1])] : [s[0], s[1]]), null);
    function seeAt(must, want, o, z) {
      const W = T.viewWidth() / z, hw = W / 2, M = union(must);
      if (!M) return { c: 500, bad: false };
      const lo = Math.max(hw, M[1] - hw + VPAD), hi = Math.min(1000 - hw, M[0] + hw - VPAD);
      if (lo > hi) return { c: Math.min(Math.max((M[0] + M[1]) / 2, hw), 1000 - hw), bad: true };
      const U = want ? union([...must, ...want]) : M;
      let c = Math.min(Math.max((U[0] + U[1]) / 2, lo), hi);
      /* 반만 걸린 인물: 다 넣을 수 있으면 넣고, 아니면 다 뺀다(꼭 보일 것은 지킨다) */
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
    /* 확대 1 로 옆으로만 밀어서는 반 걸린 인물을 다 넣지도 다 빼지도 못할 때만 1.02~1.08 배로 아주 조금 당겨 본다. 그래도 안 되면 확대 1 그대로 */
    function seeCZ(must, want, o = {}) {
      const r1 = seeAt(must, want, o, 1);
      if (!r1.bad || o.noZoom) return { c: r1.c, z: 1 };
      for (const z of [1.02, 1.04, 1.06, 1.08]) { const r = seeAt(must, want, o, z); if (!r.bad) return { c: r.c, z }; }
      return { c: r1.c, z: 1 };
    }
    /* see(꼭, 되도록, 시간, {skip, noZoom}): '꼭'(인물·[왼, 오]·x 숫자)이 모두 화면에 들어오게 하고 남는 폭은 '되도록' 쪽으로 기울인다.
       기다리지 않고 부른다(대사·누르기를 막지 않는다). 읽어 주기에서 화면이 꺼져 있으면 바로 옮긴다 */
    let lastSee = null, camBusy = 0, camC = 500, camZ = 1;
    const see = (must, want = null, dur = 1000, o = {}) => {
      lastSee = [must, want, o];
      if (!P()) return Promise.resolve();
      const { c, z } = seeCZ(must, want, o);
      if (QS.get('camlog')) (window.__mgCam = window.__mgCam || []).push({ c: Math.round(c), z, W: Math.round(T.viewWidth()), must: union(must), want: want && union(want), dur });   // 검수용(?camlog=1)
      /* 거의 같은 자리(8 단위 안)이고 '꼭'이 지금 화면에 다 들어와 있으면 움직이지 않는다(말할 때마다 조금씩 흔들리지 않게) */
      const M = union(must), hw0 = T.viewWidth() / camZ / 2;
      if (dur && !camBusy && z === camZ && Math.abs(c - camC) < 8 && (!M || (M[0] >= camC - hw0 && M[1] <= camC + hw0))) return Promise.resolve();
      camC = c; camZ = z;
      /* 앞 이동이 아직 도는 중이면 지금 보이는 자리에서 멈추고 거기서 이어 간다(엔진 camTo 는 마지막으로 끝난 자리에서 출발하므로 겹치면 화면이 튄다) */
      if (camBusy) { try { const cam = document.getElementById('cam'), m = new DOMMatrix(getComputedStyle(cam).transform); cam.getAnimations().forEach(a => a.cancel()); if (m.a > 0) camSnap((500 - m.e) / m.a, (280 - m.f) / m.a, m.a); } catch (e) { /* 무시 */ } }
      if (!dur || (T.reading() && document.hidden)) { camSnap(c, 280, z); return Promise.resolve(); }
      camBusy++;
      return T.camTo(c, 280, z, dur).finally(() => { camBusy--; });
    };
    /* 화면을 돌리면: 세로가 되면 마지막 시점으로, 가로가 되면 무대 전체로 */
    try { matchMedia('(orientation: portrait)').addEventListener('change', () => setTimeout(() => { try { document.getElementById('cam').getAnimations().forEach(a => a.cancel()); } catch (e) { /* 무시 */ } if (P()) { if (lastSee) { const v = seeCZ(...lastSee); camSnap(v.c, 280, v.z); camC = v.c; camZ = v.z; } } else { camSnap(500, 280, 1); camC = 500; camZ = 1; } }, 120)); } catch (e) { /* 무시 */ }
    /* 효과 글자: 세로에서 지금 보는 폭 밖에 뜨면 안 보이므로 보는 폭 안쪽으로 당긴다(무대 밖 좌표는 그대로, 가로는 그대로) */
    const popV = (x, y, word, color) => {
      if (P() && x >= 0 && x <= 1000) { const hw = T.viewWidth() / camZ / 2, m = Math.min(hw * .6, 44 + [...String(word)].length * 19); x = Math.min(Math.max(x, camC - hw + m), camC + hw - m); }   // m = 글자 구름 반 폭쯤
      return color ? T.pop(x, y, word, color) : T.pop(x, y, word);
    };
    AudioFX.preloadSfx(['finale_korean', 'intro_cozy', 'daegeum', 'beomjong', 'beomjong_synth', 'bonk', 'whoosh', 'creak', 'step_grass', 'step_wood', 'swish', 'paper_up', 'paper_down', 'sparkle', 'tada', 'door', 'thud', 'pop', 'splash', 'birds_chirp_1', 'birds_chirp_2', 'crickets_night_1', 'crickets_night_2', 'rustle_1', 'bow_arrow_1', 'zip_away', 'pull_pop', 'surprise_sting', 'wing_flap_1', 'ding_glock', 'whistle_down', 'party_horn', 'shimmer', 'marimba_1', 'marimba_2', 'marimba_3', 'marimba_4', 'marimba_5']);
    const loads = [T.preload(src('mg2_layer_moon_perch')), ...BGS.map(k => T.preload(bgSrc(k)).then(ok => { bgOK[k] = ok; })), ...CUTS.map(k => T.preload(src(k)).then(ok => { cutOk[k] = ok; }))];
    Object.keys(ASP).forEach(k => { const pr = T.preload(src(k)); loads.push(pr.then(ok => { artOK[k] = ok; if (ok && pr.img && pr.img.naturalHeight) ASP[k] = pr.img.naturalWidth / pr.img.naturalHeight; })); });
    await Promise.race([Promise.all(loads), new Promise(r => setTimeout(r, 4000))]);
    const cut = (k, sfxName) => cutOk[k] ? T.cutImage([{ src: src(k), sfx: sfxName, hold: CUT_HOLD }], { hold: CUT_HOLD }) : Promise.resolve();
    const cutSay = async (k, line) => { const c = cut(k); await say(line); await c; };
    const stepLoop = (ms, vol, hopH, total) => { let on = true; (async () => { while (on) { AudioFX.sfx('step_grass', vol); await sleep(ms); } })(); return () => { on = false; }; };

    const sch = mk(T, { walk: ['mg_scholar_walk', 288], wonder: ['mg_scholar_bow', 288], surprise: ['mg_scholar_surprise', 283],
      ready: ['mg2_scholar_bow_ready', 288], draw: ['mg_scholar_bow_shoot', 278], release: ['mg2_scholar_bow_release', 288],
      sit: ['mg2_scholar_sit_worry', 240], water: ['mg_scholar_water', 222] });
    const lady = mk(T, { greet: ['mg2_lady_greet', 278], stern: ['mg2_lady_stern', 278], tail: ['mg2_lady_tail', 278] });
    const snake = mk(T, { coil: ['mg_snake_coil', 150], flee: ['mg_snake_flee', 110] });
    const mom = mk(T, { sit: ['mg_mag_mom_sit', 154], fly: ['mg_mag_mom_fly', 197], tired: ['mg_mag_mom_tired', 133] });
    const dad = mk(T, { sit: ['mg_mag_dad_sit', 150], fly: ['mg_mag_dad_fly', 186], tired: ['mg_mag_dad_tired', 103] });
    const friends = [0, 1, 2].map(i => mk(T, { fly: [i % 2 ? 'mg_mag_mom_fly' : 'mg_mag_dad_fly', i % 2 ? 197 : 186] }));
    /* 새끼 크기: 키 88 (앉은 엄마 154 대비 1:1.75, 날개 편 엄마 197 대비 1:2.2 — 새끼는 어디서나 같은 크기) */
    const CH = 88;
    const chicks = Array.from({ length: 5 }, () => prop(T, 'mg_chick', CH));
    const arrow = prop(T, 'mg2_prop_arrow', 14);
    const rim = prop(T, 'mg2_prop_nest_rim', 100);
    const bell = prop(T, 'mg2_prop_bell', 170);
    [sch, lady, snake, mom, dad, ...friends, ...chicks, arrow, rim, bell].forEach(hide);
    T.faceArt({ dad: '../../assets/v3w/mg_dad_face.webp', mom: '../../assets/v3w/mg_mom_face.webp', chick: '../../assets/v3w/mg_chick_face.webp' }); // 말풍선 얼굴 전용 그림(2026-11-22): 첫 그림이 얼굴이 아니거나 무대에 없을 때도 같은 얼굴
    /* 말하는 인물 얼굴(대사 상자). 2026-12-08: 말하는 인물 확대(T.director)는 세로에서 시점 이동(see)과 싸워 인물이 잘리므로 쓰지 않는다
       (가로에서는 director 가 얼굴만 띄웠으므로 T.faces 와 같다). 읽어 주기에서는 말하는 배역 쪽으로 시점을 옮긴다(아래 rSpeak) */
    let rSpeak = null;
    const spk = (r, a) => () => { if (rSpeak) try { rSpeak(r, a); } catch (e) { /* 무시 */ } return a; };
    T.director(null);
    T.faces({ sch: spk('sch', sch), snake: spk('snake', lady), mom: spk('mom', mom), dad: spk('dad', dad) });
    /* 반 걸림 검사: 인물과 종, 아기 까치 무리(둥지 앞테가 있으면 그 폭까지 한 덩어리) */
    const chickG = () => { const v = [...chicks, rim].map(c => spanOf(c, true)).filter(Boolean); return v.length ? [Math.min(...v.map(x => x[0])), Math.max(...v.map(x => x[1]))] : null; };
    ALL = [sch, lady, snake, mom, dad, bell, chickG];
    const qn = +new URLSearchParams(location.search).get('n');
    const N = qn >= 1 && qn <= 5 ? qn : 1 + Math.floor(Math.random() * 5);

    /* 반딧불 둘이 문 쪽으로 모였다 흩어진다 */
    const fliesToDoor = () => (LY.flies || []).slice(0, 2).forEach(g => g.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${(g.getBBox().x < 500 ? 1 : -1) * 260}px, 40px)`, offset: .5 }, { transform: 'translate(0,0)' }], { duration: 2400, easing: 'ease-in-out' }));
    /* ================= 읽어 주기 (docs/READ_MODE.md): 대본 read_script_el.json 의 동사 → 놀이판 연출을 감싼 얇은 함수 =================
       대본 좌표(가로 화면 기준)를 세로에서도 그대로 쓰고(2026-12-08), 세로에서는 시점만 옮긴다: 장면 시작은 HOME(장면별 첫 시점), 그 뒤로는
       말하는 배역(rSpeak)과 움직이는 인물(동사)을 따라간다. 둥지는 움직이지 않고 새끼는 둥지 안에서만 보인다. */
    const READ_ACTS = (() => {
      const rI = () => T.readInstant();
      const A = { sch, lady, snake, mom, dad };
      const NR = qn >= 1 && qn <= 5 ? qn : 3; // 읽기에서는 아기 까치 3마리로 고정(숫자 알기 없음)
      let key = '', walkP = Promise.resolve(), tintEl = null, dawnEl = null, flockR = [], nestN = NR, stopSteps = null, homeDue = false;
      const nums = s => String(s).split(',').map(v => (isNaN(+v) ? v : +v));
      const NX = 564, RIM_Y = 284, STEP = 54, RWn = 150 + 36 * NR, RHn = RWn / ASP.mg2_prop_nest_rim;
      /* ---- 세로 시점(읽어 주기) ----
         HOME[장면]() = [꼭, 되도록, {옵션}]: 장면 첫 시점(대본 enter 끝의 cam 동사, 장면 중간에 배경이 바뀌면 인물을 놓은 뒤).
         WANT[장면]() = 그 장면에서 되도록 함께 보일 것(다 들어가면 시점이 안 움직인다). foc(꼭) = see(꼭, WANT) */
      const chR = () => [NX - (NR - 1) / 2 * STEP - 40, NX + (NR - 1) / 2 * STEP + 40];
      const HOME = {
        mg_bg_path: () => [[[0, 240]], null],
        mg_bg_bigtree: () => (snake.y < 300 ? [[[sch.x - 55, snake.x + 63]], null, { skip: [sch] }] : [[sch, mom, dad], [snake]]),   // 구렁이가 나무 위에 있으면 화살 시점
        mg_bg_nest: () => [[mom], [[NX - 60, NX + 60]]],
        mg_bg_night: () => [[sch, at(sch, 560)], null],
        mg_bg_porch: () => [[sch, lady], null],
        mg_bg_paperdoor: () => [[sch, [548, 790]], null],
        mg_bg_moonnest: () => [[dad], [at(mom, 470, 'sit')]],
        mg2_bg_belltower_night: () => [[dad, bell], null],   // 먼저 말하는 아빠와 종(엄마는 두 번째 종부터 가운데 시점에)
        mg_bg_belltower: () => [[[333, 682], [650, 791]], null, { skip: [sch, dad, mom] }],
        mg_bg_dawn: () => [[[0, 200]], null],
      };
      const WANT = {
        mg_bg_bigtree: () => [sch, mom, dad, snake], mg_bg_nest: () => [mom, chR()], mg_bg_porch: () => [sch, lady], mg_bg_paperdoor: () => [sch, [548, 790]],
        mg_bg_moonnest: () => [dad, at(mom, 470, 'sit')], mg2_bg_belltower_night: () => [bell], mg_bg_belltower: () => [[333, 682], [650, 791]],
      };
      const home = () => { const h = HOME[key]; if (h) { const [m, w, o] = h(); see(m, w, 0, o || {}); } };
      let rMust = null;
      const foc = (must, dur = 900, o = {}) => { if (!P() || !union(must)) return; rMust = must; see(must, WANT[key] ? WANT[key]() : null, dur, o); };
      /* 인물 쪽으로: 걷는 중이면 도착 자리를 본다. 둥지 장면의 엄마는 따라가지 않는다(가지 위 엄마만 남고 아기들이 화면에서 빠진다) */
      const focA = a => { if (key === 'mg_bg_nest' && a === mom) return; if (a._to != null) foc([at(a, a._to)], 900, { skip: [a] }); else foc([a]); };
      if (T.reading()) rSpeak = (r, a) => { if (key === 'mg_bg_dawn') return; focA(a); };   // 말하는 배역 쪽으로(달려 나가는 9장 앞머리는 뺀다)
      const spotX = i => NX + (i - (NR - 1) / 2) * STEP;
      const spotY = i => RIM_Y - .45 * RHn - Math.abs(i - (NR - 1) / 2) * 6 + (i % 2 ? 4 : 0);
      const CY = RIM_Y - .45 * RHn;
      const rCut = (k, name) => cutOk[name] ? T.cutImage([{ src: src(name), hold: CUT_HOLD }], { hold: CUT_HOLD }) : Promise.resolve();
      const build = k => {
        key = k; flockR = []; tintEl = null; dawnEl = null; rMust = null;
        [sch, lady, snake, mom, dad, ...friends, ...chicks, arrow, rim, bell].forEach(hide);
        scene(k);
        homeDue = !rI();   // 장면 중간에 배경이 바뀌면(외딴집 마당, 아침 종탑) 인물을 놓는 대로 첫 시점을 잡는다
        home();
      };
      const place = (n, spec, look, a3, a4) => {
        const a = A[n]; if (!a) return;
        const [x, y] = nums(spec);
        let o = {};
        if (n === 'snake') { o = { look, s: a3 != null && a3 !== '' ? +a3 : 1 }; }
        else if (n === 'mom' || n === 'dad') { o = { look, to: a3 || undefined, s: a4 != null && a4 !== '' ? +a4 : 1 }; }
        else o = { look, to: a3 || undefined };
        put(T, a, x, y, o);
        if (homeDue) home(); else if (!rI() && x >= 0 && x <= 1000 && !(key === 'mg_bg_nest' && a === mom)) foc([a], 700);
      };
      const actorVerb = n => (op, a1, a2, a3, a4) => {
        const a = A[n]; if (!a) return;
        if (op === 'at') return place(n, a1, a2, a3, a4);
        if (op === 'look') {
          if (n === 'snake' && a1 === 'flee' && key === 'mg_bg_bigtree') { a.look('flee', a2 || 'left'); return; }
          a.look(a1, a2 || undefined); return;
        }
        if (op === 'hop') { if (!homeDue) focA(a); a.hop(n === 'sch' ? 8 : 10, 320); return; }
        if (op === 'wiggle') { if (!homeDue) focA(a); a.wiggle(n === 'sch' ? 3 : 5, 500); return; }
        if (op === 'hide') { hide(a); return; }
        if (op === 'fade') { if (a1 === 'in') { a.pos.style.display = ''; fadeIn(a, n === 'lady' && key === 'mg_bg_paperdoor' ? 1200 : 900); return; } return fadeOut(T, a, 700); }
        if (op === 'walk') {
          const [x, y, ms] = nums(a1);
          if (n === 'sch') {
            if (rI()) { a.place(x, y); return; }
            const prev = walkP;
            walkP = (async () => {
              await prev;
              let on = true; const stepV = key === 'mg_bg_night' ? .35 : .5;
              (async () => { while (on) { AudioFX.sfx('step_grass', stepV); await sleep(520); } })();
              (async () => { while (on) { a.hop(5, 480); await sleep(520); } })();
              /* 세로: 걷는 선비를 따라간다. 무대 밖으로 달려 나가는 길(9장 앞머리)은 오른쪽 끝까지 천천히 */
              if (x > 1000) sleep(500).then(() => { if (on) see([[790, 990]], null, Math.max(800, ms - 1200)); });
              else if (!homeDue) foc([at(a, x)], Math.min(ms, 3000), { skip: [a] });
              a._to = x; try { await a.move(x, y, ms, 'linear'); } finally { a._to = null; on = false; }
            })();
            return;
          }
          if (x >= 0 && x <= 1000) foc([at(a, x, key === 'mg_bg_moonnest' ? 'sit' : undefined)], Math.min(ms || 900, 1300), { skip: [a] });   // 날아와 앉는 자리로(무대 밖으로 날아가는 길은 따라가지 않는다)
          return a.move(x, y, ms || 900);
        }
      };
      const acts = {
        set(k) {
          if (rI()) { build(k); return; }
          return walkP.then(() => T.sceneCard('', () => build(k)));
        },
        cam(spec) { const [x, y, z] = nums(spec); camSnap(x, y, z); camC = 500; camZ = 1; homeDue = false; home(); },   // 세로에서는 장면 첫 시점(HOME)으로
        tint(op) {
          const o = +op;
          if (o >= .3) amb('crickets_night_2', .18, 4);
          if (tintEl) { tintEl.remove(); tintEl = null; }
          const tc = '#1F2A56';
          if (rI()) { tintEl = tint(T, tc, o); return; }
          const d = tint(T, tc, 0); tintEl = d;
          T.anim(d, [{ opacity: 0 }, { opacity: o }], 1500).then(() => d.setAttribute('opacity', o));
        },
        dawn(op) {
          if (op === 'on') { amb('birds_chirp_2', .18, 4);  dawnEl = tint(T, '#1F2A56', .28); return; }
          if (dawnEl) { const d = dawnEl; T.anim(d, [{ opacity: .28 }, { opacity: 0 }], 2000).then(() => d.setAttribute('opacity', 0)); }
        },
        parents(op) {
          if (op === 'land') { // 나무에서 선비 옆 땅으로
            sch.look('wonder');
            mom.setScale(1); mom.look('sit', 'right'); mom.turn('left'); mom.move(600, FL - 4, 1200);
            dad.setScale(1); dad.look('fly', 'right');
            foc([sch, at(mom, 600, 'sit'), at(dad, 690, 'sit')], 900, { skip: [mom, dad] });   // 세로: 선비 옆 땅에 내려앉는 까치 부부까지
            return dad.move(690, FL - 150, 1200).then(() => { dad.look('sit', 'left'); dad.place(dad.x, FL - 4); });
          }
          if (op === 'collapse') { // 힘이 빠져 종 아래로 스르르
            put(T, dad, 430, 300, { look: 'tired' }); put(T, mom, 560, 300, { look: 'tired' });
            foc([dad, mom], 800);
            [dad, mom].forEach(b => { fadeIn(b, 900); b.move(b.x, 480, 1600, 'ease-in'); });
            cue('whistle_down', .4) || sfx('paper_down', .4); return sleep(900);
          }
        },
        snake(op, a1, a2, a3) {
          if (op === 'climb') { // 똬리를 풀고 나무 기둥 위로
            snake.look('flee', 'left');
            foc([[745, 855]], 1000, { skip: [snake] });   // 세로: 구렁이가 올라가는 나무 기둥 쪽으로
            return (async () => { await snake.move(800, snake.y, 500); await snake.move(800, 185, 2800, 'ease-in-out'); snake.look('coil'); })();
          }
          if (op === 'flee') {
            if (key === 'mg_bg_paperdoor') { // 새벽: 여인이 변한 구렁이가 숲으로
              snake.look('flee', 'right'); snake.place(snake.x, FL + 8);
              cue('zip_away', .5) || sfx('swish', .5); popV(snake.x + 40, FL - 130, tr('스르르'));
              return snake.move(1150, FL + 8, 2200, 'ease-in').then(() => hide(snake));
            }
            snake.look('flee', 'right'); snake.place(700, FL + 8); snake.setScale(1);
            cue('zip_away', .6) || sfx('swish', .6); popV(760, FL - 130, tr('스르르'));
            return snake.move(1150, FL + 8, 1800, 'ease-in').then(() => hide(snake));
          }
          return actorVerb('snake')(op, a1, a2, a3);
        },
        chicks(op) {
          if (op === 'nest') { // 배경 둥지의 오목한 자리에 앉는다 (둥지는 움직이지 않고 새끼는 둥지 안에서만)
            nestN = NR;
            if (P()) sleep(500).then(() => { if (key === 'mg_bg_nest') foc([chR()], 1100); });   // 세로: 가지 위 엄마 → 둥지 속 아기들 쪽으로
            (async () => { for (let i = 0; i < NR; i++) { const x = spotX(i); put(T, chicks[i], x, spotY(i), { to: 'left' }); fadeIn(chicks[i], 260); chicks[i].hop(14, 260); vo('chirp'); popV(x, spotY(i) - CH - 24, tr('짹!')); await sleep(700); } })();
            return;
          }
          if (op === 'hop') { if (key === 'mg_bg_nest') foc([chR()]); chicks.slice(0, NR).forEach(c => c.hop(12, 300)); vo('chirp2'); return; }
          if (op === 'hide') chicks.forEach(hide);
        },
        flock(op) {
          if (op === 'fly') {
            hide(mom); hide(dad);
            flockR = [dad, mom, friends[0], friends[1], friends[2]]; const FS = [1, 1, .9, .9, .85];
            flockR.forEach((b, i) => {
              const y = 150 + (i % 2) * 70 + (i > 1 ? 50 : 0);
              put(T, b, -150 - i * 130, y, { look: 'fly', to: 'right', s: FS[i] });
              b.move(1150, y - 40, 3200 + i * 200, 'linear');
              (async () => { for (let j = 0; j < 10; j++) { b.hop(8, 380); await sleep(380); } })();
            });
            return;
          }
          if (op === 'hide') flockR.forEach(hide);
        },
        arrow(op) {
          return (async () => {
            sch.look('draw', 'right'); sfx('creak', .5);
            for (let i = 0; i < 3; i++) await sch.wiggle(1.5, 400);
            await sleep(300);
            sch.look('release', 'right'); sfx('whoosh', .8); popV(sch.x + 70, FL - 250, tr('쉬익!'));
            put(T, arrow, sch.x + 70, FL - 150, { to: 'right' });
            see([[sch.x - 55, snake.x + 63]], null, 500, { skip: [sch] });   // 세로: 화살을 따라 나무 위 구렁이 쪽으로
            await arrow.move(snake.x - 60, snake.y - 70, 420, 'linear');
            sfx('thud', .6); popV(arrow.x, arrow.y - 40, tr('탁!'));
            await sleep(500);
          })();
        },
        bell(op, a1) {
          if (op === 'show') { put(T, bell, 500, 385); bell.body.style.transformOrigin = '0 -170px'; return; }
          if (op === 'strike') {
            const k = +a1, hitL = 442, hitR = 558, backL = 330, backR = 670;
            const mv = k === 1 ? [[dad, hitL, backL]] : k === 2 ? [[mom, hitR, backR]] : [[dad, hitL, backL], [mom, hitR, backR]];
            return (async () => {
              sfx('whoosh', .4);
              if (k === 1) see([at(dad, backL), bell], null, 900, { skip: [dad] }); else see([bell], [at(dad, backL), at(mom, backR)], 900, { skip: [dad, mom] });   // 세로: 첫 번은 아빠와 종, 둘째부터는 종을 가운데에
              await Promise.all(mv.map(([b, h]) => b.move(h, 300, 340, 'ease-in')));
              sfx('bonk', .7); mv.forEach(([b, h]) => popV(h, 232, tr('꽁!')));
              swingBell(bell); elHit(3); bellSfx(T, .9); T.shake(); setTimeout(() => popV(500, 165, tr('댕—'), '#1F2A56'), 250);
              mv.forEach(([b]) => b.move(b === dad ? backL : backR, 300, 520, 'ease-out'));
              mv.forEach(([b]) => b.wiggle(6, 520));
              await sleep(600);
            })();
          }
          if (op === 'far') { // 멀리서 들리는 종소리 세 번 — 여인이 흠칫
            [600, 2400, 4200].forEach((t, i) => setTimeout(() => {
              bellSfx(T, .32); popV(880, 150, tr('댕—'), '#1F2A56');
              lady.wiggle(4, 450).then(() => lady.move(lady.x + 14, FL, 260)); lady.hop(5, 300);
            }, t));
          }
        },
        water(op) {
          if (op !== 'drops') return;
          for (let i = 0; i < 4; i++) {
            const d = T.el('circle', { r: 5, fill: '#BFD8EE', cx: sch.x - 95, cy: FL - 95 }, T.world);
            const tx = mom.x + 40 - (sch.x - 95), ty = 480 - 30 - (FL - 95);
            d.animate([{ translate: '0 0' }, { translate: `${tx / 2}px ${ty / 2 - 30}px`, offset: .5 }, { translate: `${tx}px ${ty}px` }], { duration: 480, delay: i * 110, easing: 'ease-in', fill: 'both' }).finished.then(() => d.remove()).catch(() => {});
          }
          popV(mom.x, 480 - 150, tr('똑똑!'));
        },
        cut(k) { return rCut(k, 'mg_cut_' + k); },
        fx(n) {
          if (n === 'caw') vo('caw'); else if (n === 'chirp') vo('chirp'); else if (n === 'chirp2') vo('chirp2');
          else if (n === 'door') sfx('door', .6); else if (n === 'tada') sfx('tada', 1, () => sparkleSfx(T));
          else if (n === 'splash') sfx('splash', .35); else if (n === 'paper_up') sfx('paper_up'); else if (n === 'paper_down') sfx('paper_down', .4);
          else sfx(n, .6, () => sfx('pop', .5));
        },
        sparkle() { sparkleSfx(T); },
        confetti() { T.confetti(); },
        shake() { T.shake(); },
        pop(spec) {
          const a = String(spec).split(','), x = +a[0];
          if (P() && rMust && x >= 0 && x <= 1000 && Math.abs(x - camC) > T.viewWidth() / 2 - 76) see(rMust, [[x - 60, x + 60]], 800);   // 세로: 지금 보는 폭 밖의 효과 글자(까악!·반짝!) 쪽으로 조금 기울인다
          popV(x, +a[1], tr(a.slice(2).join(',')), a.slice(2).join(',') === '!' ? '#A93B32' : undefined);
        },
      };
      ['sch', 'lady', 'mom', 'dad'].forEach(n => { acts[n] = actorVerb(n); });
      return acts;
    })();
    /* 읽어 주기 소리 큐 (2026-10-28): 대본 동사 snd:<이름>:<볼륨>:<지연ms> · amb:<이름>:<볼륨>:<초>. 소리는 대사를 막지 않는다 */
    Object.assign(READ_ACTS, {
      daeg() { daeg(); },
      snd(n, v = .7, d = 0) { try { const f = () => { try { AudioFX.sfx(n, +v * .8); } catch (e) { /* */ } }; +d > 0 ? setTimeout(f, +d) : f(); } catch (e) { /* */ } },
      amb(n, v = .2, d = 4) { try { AudioFX.ambient(n, { vol: +v, dur: Math.min(+d, 5) }); } catch (e) { /* */ } },
      finale() { try { if (!T.readInstant()) finaleMusic(); } catch (e) { /* 무시 */ } }, // 읽어 주기 맨 끝 축하 음악(2026-10-31)
    });
    if (T.reading()) intro.go(300); // 시작 음악 (읽어 주기)
    if (T.reading()) {
      try { AudioFX.preloadSfx(['surprise_sting', 'rustle_1', 'pull_pop', 'bow_arrow_1', 'marimba_1', 'marimba_2', 'marimba_3', 'wing_flap_1', 'party_horn', 'zip_away', 'whistle_down']); } catch (e) { /* */ }
      return T.readPlay(READ_ACTS).then(async r => { await finaleWait(); return r; }).finally(() => { elOff(2); try { AudioFX.stopAmbient(); } catch (e) { /* */ } });
    }

    /* ===== 1. 산길 (자동) ===== */
    scene('mg_bg_path');
    put(T, sch, -120, FL, { look: 'walk', to: 'right' });
    see([[0, 240]], null, 0);   // 세로: 선비가 걸어 들어오는 왼쪽 끝에서 시작
    await T.curtain(true);
    intro.go(); // 시작 음악 (놀이)
    const steps1 = stepLoop(520, .5);
    const walk1 = sch.move(520, FL, 7000, 'linear'); setTimeout(() => lyWig('pileL', 3, 400), 1200);
    if (P()) sleep(2400).then(() => see([at(sch, 520)], null, 4400, { skip: [sch] }));   // 세로: 걷는 선비를 따라 오른쪽으로
    (async () => { for (let i = 0; i < 13; i++) { sch.hop(5, 480); await sleep(520); } })();
    T.pop(sch.x, FL - 270, tr('저벅저벅')); setTimeout(() => T.pop(sch.x, FL - 270, tr('저벅저벅')), 3000);
    await say(S.L0);
    const l1 = say(S.L1);
    await walk1; steps1(); await l1;
    await say('그때 어디선가 까악까악, 다급한 까치 소리가 들렸어요.');
    await say('선비가 소리를 따라 큰 소나무 아래로 달려갔어요.');
    await sleep(150);
    see([sch], [[840, 960]], 700);   // 세로: 까치 소리가 난 오른쪽으로 조금
    vo('caw'); popV(900, 230, tr('까악!'));
    sch.look('surprise'); sch.hop(8, 300); cue('surprise_sting', .6);
    await sleep(500);

    /* ===== 2. 큰 소나무 (톡 1: 활쏘기) ===== */
    await T.sceneCard(tr('큰 소나무'), () => {
      scene('mg_bg_bigtree');
      put(T, snake, 790, FL, { look: 'coil', s: .8 });
      put(T, mom, 650, 168, { look: 'sit', to: 'left', s: .8 });
      put(T, dad, 540, 215, { look: 'fly', to: 'right', s: .8 });
      put(T, sch, 440, FL, { look: 'surprise' });
      see([sch, mom, dad], [snake], 0);   // 세로: 선비·까치 부부, 되도록 나무 밑 구렁이까지
    }, sch.pos);
    const TREE2 = [745, 855];   // 구렁이가 타고 오르는 나무 기둥(x≈800)
    see([mom, dad], [sch, snake], 900);
    const l2 = say(S.L2); mom.hop(10, 300); await sleep(500); mom.hop(10, 300); dad.wiggle(5, 500); await l2;
    snake.look('flee', 'left');   /* 똬리를 풀고 몸을 길게 뻗어 기어 올라간다 */
    /* 나무 기둥(가운데 x≈800) 위로만 기어 올라간다: 먼저 기둥 밑으로 가고, 그다음 기둥을 따라 위로 (허공으로 빗겨 가지 않게).
       2026-12-08: 세로에서도 가로와 같은 자리(예전 세로 값 X(800, 185) 는 높이 185 가 옆 자리에 들어가 선비 앞을 지나 왼쪽 위 허공으로 날아갔다) */
    cue('rustle_1', .5);
    see([TREE2], [sch, mom], 1000, { skip: [snake] });   // 세로: 구렁이가 올라가는 나무 기둥 쪽으로
    const climb = (async () => { await snake.move(800, snake.y, 500);   /* 지금 높이 그대로 옆으로만 가서 기둥 밑에 선다(아래로 내려가지 않게) */ await snake.move(800, 185, 2800, 'ease-in-out'); })();
    await say(S.L3); await climb; snake.look('coil');   /* 나무 위에 도착해 다시 똬리를 튼다 */
    await say('엄마 까치는 둥지를 지키고, 아빠 까치는 둥지 둘레를 빙빙 돌며 울었어요.');
    sch.look('ready', 'right'); cue('pull_pop', .7);
    see([sch], [mom, dad, snake], 900);   // 세로: 활을 꺼낸 선비(누를 대상) 쪽으로
    await say(S.L4); await sleep(150);
    await say('선비는 후우 숨을 고르고, 활시위를 팽팽 당겼어요.');
    bob(sch.pos);
    await T.ask(S.L5, () => T.tap(sch.pos, { prompt: '선비가 활을 꺼냈어요. 선비를 톡 눌러 봐요.' }));
    early = false;
    sch.look('draw', 'right'); sfx('creak', .5);
    for (let i = 0; i < 3; i++) await sch.wiggle(1.5, 400);
    await sleep(300);
    sch.look('release', 'right'); elHit(); sfx('bow_arrow_1', .8, () => sfx('whoosh', .8)); popV(sch.x + 70, FL - 250, tr('쉬익!'));
    put(T, arrow, sch.x + 70, FL - 150, { to: 'right' });
    see([[sch.x - 55, snake.x + 63]], null, 500, { skip: [sch] });   // 세로: 화살을 따라 나무 위 구렁이 쪽으로(선비 → 화살 → 구렁이)
    await arrow.move(snake.x - 60, snake.y - 70, 420, 'linear');
    sfx('thud', .6); popV(arrow.x, arrow.y - 40, tr('탁!'));
    await sleep(500);
    await cutSay('mg_cut_arrow', S.L6);
    hide(arrow);
    snake.look('flee', 'right'); snake.place(700, FL + 8); snake.setScale(1);
    cue('zip_away', .6) || sfx('swish', .6); popV(760, FL - 130, tr('스르르'));
    const run2 = snake.move(1150, FL + 8, 1800, 'ease-in');
    await run2; hide(snake);
    await cutSay('mg_cut_flee', S.L7);
    await say('선비는 활을 내려놓고, 후유 하고 긴 숨을 쉬었어요.');
    sch.look('wonder');
    mom.setScale(1); mom.look('sit', 'right'); mom.turn('left'); mom.move(600, FL - 4, 1200);
    dad.setScale(1); dad.look('fly', 'right');
    see([sch, at(mom, 600, 'sit'), at(dad, 690, 'sit')], null, 900, { skip: [mom, dad] });   // 세로: 선비 옆 땅에 내려앉는 까치 부부까지
    await dad.move(690, FL - 150, 1200);
    dad.look('sit', 'left'); dad.place(dad.x, FL - 4);
    const l8 = say(S.L8); await sleep(900); mom.hop(10, 320); await sleep(2200); dad.hop(10, 320); await l8;
    await sleep(SCENE_END);

    /* ===== 3. 둥지 (숫자 알기) ===== */
    /* 둥지 안 새끼: 새끼는 둥지 안에 앉아 있고, 앞테(초승달 모양 둥지 조각)가 몸 아래를 가린다. 마리 수가 늘면 앞테를 넓히고 새끼는 겹쳐 앉는다.
       배경 둥지(mg_bg_nest, 1.25배) 속 오목한 자리 중심 x≈564, 앞테 바닥 y≈272. 앞테 윗선 가운데는 그림 높이의 40% 지점이라, 새끼 발을 그보다 0.45rh 위에 둔다. */
    const NX = 564, RIM_Y = 284, STEP = 54;
    const RW = 150 + 36 * N, RH = RW / ASP.mg2_prop_nest_rim;
    const spotX = i => NX + (i - (N - 1) / 2) * STEP;
    const spotY = i => RIM_Y - .45 * RH - Math.abs(i - (N - 1) / 2) * 6 + (i % 2 ? 4 : 0);
    const CY = RIM_Y - .45 * RH;
    await T.sceneCard(tr('둥지'), () => {
      scene('mg_bg_nest');
      put(T, mom, 170, 300, { look: 'sit', to: 'right', s: 1 });   /* 엄마는 둥지 바깥 왼쪽 가지에 앉아 새끼와 겹치지 않게(2026-12-08: 세로에서도 같은 자리. 예전 세로 자리 440 은 둥지 속 아기 위였다) */
      see([mom], [[NX - 60, NX + 60]], 0);   // 세로: 가지 위 엄마에서 시작
    }, null);
    const CH3 = [spotX(0) - 40, spotX(N - 1) + 40];   // 둥지 속 아기 까치들이 앉는 폭
    let cardsUp = false;
    if (P()) sleep(500).then(() => { if (!cardsUp) see([CH3], [mom], 1100); });   // 세로: 둥지 속 아기들 쪽으로
    const l9 = say(S.L9);
    for (let i = 0; i < N; i++) {
      const x = spotX(i);
      put(T, chicks[i], x, spotY(i), { to: 'left' }); fadeIn(chicks[i], 260); chicks[i].hop(14, 260);
      vo('chirp'); popV(x, spotY(i) - CH - 24, tr('짹!')); await sleep(700);
    }
    /* 둥지 앞테는 쓰지 않는다: 배경 둥지 안에 작은 둥지가 한 번 더 겹쳐 보이므로. 새끼는 배경 둥지의 오목한 자리에 앉는다 */
    await l9; await sleep(300);
    await say('노란 부리를 벌리고, 아기 까치들이 짹짹 노래했어요.');
    const others = [1, 2, 3, 4, 5].filter(k => k !== N).sort(() => Math.random() - .5).slice(0, 2);
    const kinds = [N, ...others].sort(() => Math.random() - .5);
    /* 숫자 카드: 가로는 그대로([340, 540, 740], 크기 1). 세로는 같은 가운데(540)에 보이는 폭 안으로 간격만 맞추고, 화면에서 폭 84px 쯤 되게 키운다
       (2026-12-08: 예전 세로 배치는 0.72배·간격 80 이라 누르는 자리가 서로 겹쳤다) */
    const upx = (() => { try { const r = T.world.ownerSVGElement.getBoundingClientRect(); return Math.max(r.width / 1000, r.height / 560) || 1; } catch (e) { return 1; } })();
    const cardS = P() ? Math.min(1.35, Math.max(1, 84 / upx / 100)) : 1;
    const cardGap = P() ? Math.min(200, (T.viewWidth() - 100 * cardS - 2 * VPAD - 30) / 2, 258 - 50 * cardS) : 200;   // 258 − 반 폭: 가지 위 엄마(오른쪽 끝 274)를 화면 밖으로 온전히 뺄 수 있는 간격
    const cardX = [540 - cardGap, 540, 540 + cardGap], cardY = 470 - (cardS - 1) * 60;
    const cards = kinds.map((n, i) => numCard(T, n, cardX[i], cardY, cardS)); cardsUp = true;
    see([[cardX[0] - 50 * cardS, cardX[2] + 50 * cardS]], [CH3], 700);   // 세로: 숫자 카드 석 장(누를 것)과 아기들(엄마는 다 들어오거나 다 빠지게)
    cards.forEach((c, i) => c.g.animate([{ opacity: 0, translate: '0 20px' }, { opacity: 1, translate: '0 0' }], { duration: 450, delay: i * 150, fill: 'backwards' }));
    const W = { 1: '그건 1이에요. 다시 세어 볼까요?', 2: '그건 2예요. 다시 세어 볼까요?', 3: '그건 3이에요. 다시 세어 볼까요?', 4: '그건 4예요. 다시 세어 볼까요?', 5: '그건 5예요. 다시 세어 볼까요?' };
    const CN = ['하나!', '둘!', '셋!', '넷!', '다섯!'];
    const countChicks = async () => {
      for (let i = 0; i < N; i++) {
        const c = chicks[i];
        c.hop(16, 320); glow(c, 700); (cue('marimba_' + (i + 1), .8) || AudioFX.popStep(i + 1)); popV(c.x, c.y - CH - 24, tr(CN[i]));
        const u = vo('n' + (i + 1)); await (u || sleep(650)); await sleep(350);
      }
    };
    cards.forEach(c => padHit(T, c.g));
    await T.ask(S.L10, () => T.choose(cards.map(c => ({ el: c.g, ok: c.n === N, onWrong: async () => { await wiggleEl(T, c.g); await say(W[c.n]); await countChicks(); } })), { prompt: '아기 까치가 몇 마리일까요? 맞는 숫자를 골라요.' }));
    const good = cards.find(c => c.n === N);
    good.g.style.filter = 'url(#hintGlow)'; cue('ding_glock', .8) || sparkleSfx(T); popV(good.x, cardY - 90, tr('반짝!'));
    await countChicks();
    await say(S['C' + N]);
    cards.forEach(c => c.g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }));
    await sleep(450); cards.forEach(c => c.g.remove());
    see([CH3], [mom], 800);
    const l11 = say(S.L11); chicks.slice(0, N).forEach(c => c.hop(12, 300)); await sleep(500); mom.hop(10, 320); await l11;
    await say(S.L12);
    await say('선비는 저벅저벅 걸어가고, 까치 가족은 오래오래 바라보았어요.');
    await sleep(SCENE_END);

    /* ===== 4. 깊은 밤 (자동) ===== */
    await T.sceneCard(tr('깊은 밤'), () => {
      scene('mg_bg_night');
      put(T, sch, 300, FL, { look: 'walk', to: 'right' });
      see([sch, at(sch, 560)], null, 0);   // 세로: 선비가 걷는 길(300 → 560)이 한 화면에
    }, sch.pos);
    daeg(); // 해가 지고 캄캄해지는 산길 — 대금
    const steps4 = stepLoop(520, .35);
    const walk4 = sch.move(560, FL, 6000, 'linear');
    (async () => { for (let i = 0; i < 11; i++) { sch.hop(5, 480); await sleep(520); } })();
    await say(S.L13); await walk4; steps4();
    await say('바람이 쏴아 불고, 나뭇잎이 바스락바스락, 선비는 조금 무서웠어요.');
    see([sch], [[750, 840]], 1200);   // 세로: 불빛이 보이는 오른쪽으로
    const l14 = say(S.L14); await sleep(3200); popV(790, 290, tr('반짝!')); sparkleSfx(T); await l14;
    await say('선비는 불빛을 따라 외딴집 앞에 도착했어요.');
    sch.hop(8, 300);
    await sch.move(700, FL, 2000, 'linear'); await sleep(400);
    T.clear(); bgImage(T, 'mg_bg_porch'); dress(T, 'mg_bg_porch'); camSnap(500, 280, 1); camC = 500; camZ = 1;
    put(T, sch, 380, FL, { look: 'wonder' });
    sfx('door', .6);
    put(T, lady, 640, FL, { look: 'greet' }); fadeIn(lady, 900); fliesToDoor();
    see([sch, lady], null, 0);   // 세로: 선비와 문에서 나온 여인
    await say(S.L15);
    see([lady], [sch]);
    const l16 = say(S.L16); await sleep(500); lady.hop(4, 700); await l16;
    see([sch], [lady]);
    const l17 = say(S.L17); await sleep(500); sch.hop(8, 300); await l17;
    const dusk = tint(T, '#1F2A56', 0);
    T.anim(dusk, [{ opacity: 0 }, { opacity: .3 }], 1500).then(() => dusk.setAttribute('opacity', .3));
    /* 선비는 방 안으로 들어가 잠든다: 마당에 서 있지 않게 둘 다 집 안으로 사라지고, 불 켜진 창에 '쿨쿨'(잠자는 자세 그림이 없어서, 2026-11-02 싱크 점검) */
    fadeOut(T, sch, 900); fadeOut(T, lady, 900);
    setTimeout(() => popV(555, 300, tr('쿨쿨')), 700);
    await say(S.L18);
    await say('꿈속에서도 아기 까치들이 짹짹 웃고 있었지요.');
    await sleep(SCENE_END);

    /* ===== 5. 외딴집 (자동) ===== */
    const DOOR5 = [548, 790];   // 문 앞 여인(640)과 치마 밑 꼬리·느낌표 자리
    await T.sceneCard(tr('외딴집'), () => {
      scene('mg_bg_paperdoor'); tint(T, '#1F2A56', .35); amb('crickets_night_2');
      put(T, sch, 380, FL, { look: 'sit' });
      see([sch, DOOR5], null, 0);   // 세로: 선비와 여인이 설 문 앞(꼬리·느낌표 자리까지)
    }, sch.pos);
    const l19 = say(S.L19); sch.wiggle(3, 500); await l19;
    put(T, lady, 640, FL, { look: 'stern' }); fadeIn(lady, 1200);
    see([DOOR5], [sch]);
    await sleep(1200);
    const l20 = say(S.L20); await sleep(3400);
    lady.look('tail'); cue('surprise_sting', .6) || sfx('pop', .5); popV(lady.x + 120, FL - 40, tr('!'), '#A93B32'); sch.look('surprise'); await l20;
    await say(S.L21);
    const l22 = say(S.L22); await sleep(700); lady.hop(3, 800); await l22;
    sch.look('sit');
    see([sch], [DOOR5]);
    const l23 = say(S.L23); sch.wiggle(3, 500); await l23;
    /* 2026-11-24 흐름 수정: 창호문 창가에 엄마 까치가 앉아 구렁이 아내의 조건을 엿듣고, 둥지로 날아간다(다음 장면에서 가족에게 전함). 창 너머라 작게(원근) */
    put(T, mom, WIN5.x, WIN5.y, { look: 'sit', to: 'right', s: WIN5.s }); fadeIn(mom, 700);
    see([DOOR5, mom], [sch]);   // 세로: 말하는 여인과 창가에서 엿듣는 엄마 까치
    const l24 = say(S.L24); await sleep(1800); mom.hop(6, 300); await l24;
    const l25 = say(S.L25); await sleep(3000); popV(lady.x, FL - 330, tr('후후…'), '#1F2A56'); await l25;
    mom.look('fly', 'right'); cue('wing_flap_1', .35) || sfx('whoosh', .3);
    const momGone = mom.move(WIN5.x + 640, WIN5.y - 260, 1600, 'ease-in').then(() => hide(mom));
    see([sch], [DOOR5], 1000, { skip: [mom] });
    await say(S.L26);
    await say('선비는 무릎을 끌어안고 덜덜 떨며, 캄캄한 창밖만 바라보았어요.');
    await say('선비가 갇힌 그 밤, 소나무 둥지로 가 볼까요?');
    await sleep(SCENE_END); await momGone;

    /* ===== 6. 달밤의 까치 (자동) ===== */
    const NX6 = 620, RIM6 = 372;   // 배경 소나무 가지 끝(가지 윗면 y≈339)에 얹은 둥지
    const RW6 = 130 + 28 * N, NEST6 = [NX6 - RW6 / 2, NX6 + RW6 / 2];   // 둥지 앞테 폭
    await T.sceneCard(tr('달밤의 까치'), () => {
      scene('mg_bg_moonnest');
      put(T, dad, 220, FL - 160, { look: 'sit', to: 'right' });
      put(T, mom, 1150, FL - 330, { look: 'fly', to: 'left' });   /* 2026-11-24: 외딴집 창가에서 돌아오는 길(L27 뒤에 둥지로 날아와 앉는다) */
      /* 달밤 장면: 소나무 가지 끝에 둥지와 아기 까치를 둔다(대사가 둥지·아기를 말하는데 안 보이던 것, 2026-11-02 싱크 점검).
         2026-12-08: 세로에서도 같은 자리에 둔다(예전에는 폭이 좁아 엄마·아빠만 가운데로 모아 둘이 포개졌다). 세로는 둥지 → 엄마·아빠 → 둥지 차례로 시점을 옮긴다 */
      const RH6 = RW6 / ASP.mg2_prop_nest_rim;
      for (let i = 0; i < N; i++) put(T, chicks[i], NX6 + (i - (N - 1) / 2) * 44, RIM6 - .45 * RH6 - (i % 2 ? 0 : 4), { to: 'left' });
      put(T, rim, NX6, RIM6, { s: RW6 / 200 });
      see([NEST6], [dad], 0);   // 세로: 가지 끝 둥지와 아기들(달까지)
    }, dad.pos);
    await say(S.L27);
    cue('wing_flap_1', .35) || sfx('whoosh', .3);
    /* 세로: 날아와 아빠 옆에 앉는 엄마 쪽으로. 둥지까지 다 들어가는 폭이면 함께, 폭 504 쯤이면 왼쪽 끝으로 붙여 둥지는 화면 밖으로(아기가 많으면 앞테 끝만 조금 걸린다),
       그 사이 폭이면 둥지가 되도록 많이 들어오게 */
    { const vw = T.viewWidth(), away = NEST6[1] - 125 > vw - 2 * VPAD && NEST6[0] >= vw - 20; see([dad, at(mom, 390, 'sit')], away ? [[0, 10]] : [NEST6], 1200, { skip: [mom, chickG] }); }
    await mom.move(390, FL - 160, 1300, 'ease-out'); mom.look('sit', 'left');
    const l28 = say(S.L28); mom.hop(10, 320); await l28;
    const l28b = say(S.L28b); mom.hop(8, 300); await l28b;
    const l29 = say(S.L29); dad.hop(12, 320); await l29;
    mom.turn('right');
    const cx6 = NX6;
    see([[mom.x - 60, NEST6[1]]], [dad], 1100, { skip: [mom] });   // 세로: 엄마가 돌아보는 둥지 쪽으로(폭이 모자라면 아빠는 화면 밖으로, 엄마는 꼬리 끝만 걸린다)
    const l30 = say(S.L30); await sleep(900); chicks.slice(0, N).forEach(c => c.hop(8, 300)); vo('chirp2'); popV(cx6, FL - 260, tr('짹짹!')); await l30;
    hide(mom); hide(dad);
    const flock = [dad, mom, friends[0], friends[1], friends[2]], FS = [1, 1, .9, .9, .85];
    flock.forEach((b, i) => {
      const y = 150 + (i % 2) * 70 + (i > 1 ? 50 : 0);
      put(T, b, -150 - i * 130, y, { look: 'fly', to: 'right', s: FS[i] });
      b.move(1150, y - 40, 3200 + i * 200, 'linear');
      (async () => { for (let j = 0; j < 10; j++) { b.hop(8, 380); await sleep(380); } })();
    });
    cue('wing_flap_1', .4) || sfx('whoosh', .3);
    await say(S.L31);
    await say('달님이 까치들의 길을 환하게 비추고, 별들이 반짝반짝 빛났어요.');
    await cutSay('mg_cut_flock', S.L32);
    flock.forEach(hide); chicks.forEach(hide); hide(rim);
    await sleep(SCENE_END);

    /* ===== 7. 종탑 (톡 2: 종) ===== */
    await T.sceneCard(tr('종탑'), () => {
      scene('mg2_bg_belltower_night');
      put(T, bell, 500, 385);
      bell.body.style.transformOrigin = '0 -170px';
      put(T, dad, 250, 300, { look: 'fly', to: 'right' });
      put(T, mom, 750, 300, { look: 'fly', to: 'left' });
      camSnap(500, 280, 1);
      see([bell, mom], null, 0);   // 세로: 달빛 아래 종과 엄마 까치에서 시작(폭 504 에서는 아빠·종·엄마가 한 화면에 다 안 들어간다)
      if (P()) padHit(T, bell.pos);   // 세로: 종 누르는 자리를 화면에서 짧은 변 88px 이상으로(375x667 에서 62px 였다). 가로는 그대로 둔다
    }, bell.pos);
    await say(S.L33);
    see([dad, bell], null, 1200);   // 세로: 말하는 아빠 까치와 종(누를 것) 쪽으로
    const l34 = say(S.L34); dad.hop(10, 320); await l34;
    await say('엄마 까치와 아빠 까치는 서로를 바라보고, 날개를 활짝 펴고 푸드덕 날았어요.');
    bob(bell.pos);
    await T.ask(S.L35, () => T.tap(bell.pos, { prompt: '종을 톡 눌러 봐요.' }));
    const hitL = 442, hitR = 558, backL = 330, backR = 670;
    const strike = async k => {
      const t0 = performance.now();
      const mv = k === 1 ? [[dad, hitL, backL]] : k === 2 ? [[mom, hitR, backR]] : [[dad, hitL, backL], [mom, hitR, backR]];
      sfx('whoosh', .4);
      /* 세로: 첫 번은 아빠와 종, 둘째부터는 종을 가운데에(엄마가 오른쪽에서 날아든다). 폭 504 화면에서는 물러난 자리의 꼬리 끝이 조금 걸린다 */
      if (k === 1) see([at(dad, backL), bell], null, 900, { skip: [dad] }); else see([bell], [at(dad, backL), at(mom, backR)], 900, { skip: [dad, mom] });
      await Promise.all(mv.map(([b, h]) => b.move(h, 300, 340, 'ease-in')));
      sfx('bonk', .7); mv.forEach(([b, h]) => popV(h, 232, tr('꽁!')));
      swingBell(bell); elHit(3); bellSfx(T, .9); T.shake(); setTimeout(() => popV(500, 165, tr('댕—'), '#1F2A56'), 250);
      const back = Promise.all(mv.map(([b, , bk]) => b.move(bk, 300, 520, 'ease-out')));
      mv.forEach(([b]) => b.wiggle(6, 520));
      await sleep(600); await say(S['L' + (35 + k)]); await back;
      await sleep(Math.max(0, STRIKE_GAP - (performance.now() - t0)));
    };
    for (const k of [1, 2, 3]) await strike(k);
    daeg(); // 힘이 다한 까치들 — 대금
    await cutSay('mg_cut_ring', S.L39);
    dad.look('tired'); mom.look('tired');
    put(T, dad, 430, 300, { look: 'tired' }); put(T, mom, 560, 300, { look: 'tired' });
    see([dad, mom], null, 800);   // 세로: 종 아래로 내려앉는 둘
    [dad, mom].forEach(b => { fadeIn(b, 900); b.move(b.x, 480, 1600, 'ease-in'); });
    cue('whistle_down', .4) || sfx('paper_down', .4);
    await say(S.L40);
    await say('까치들이 종을 울리는 동안, 선비는 외딴집 방 안에 있었어요.');
    await sleep(900); await sleep(SCENE_END);   /* 까치가 내려앉는(1.6초) 끝까지만 */

    /* ===== 8. 새벽 (자동) ===== */
    let dawn;
    await T.sceneCard(tr('새벽'), () => {
      scene('mg_bg_paperdoor'); dawn = tint(T, '#1F2A56', .28); amb('birds_chirp_2');
      put(T, sch, 380, FL, { look: 'sit' });
      put(T, lady, 640, FL, { look: 'stern' });
      see([sch, DOOR5], null, 0);   // 세로: 선비와 여인
    }, sch.pos);
    const l41 = say(S.L41);
    for (let k = 1; k <= 3; k++) {
      await sleep(k === 1 ? 600 : 0);
      bellSfx(T, .32); popV(880, 150, tr('댕—'), '#1F2A56');
      lady.wiggle(4, 450).then(() => lady.move(lady.x + 14, FL, 260)); lady.hop(5, 300);
      if (k === 1) sch.look('surprise');
      await sleep(FAINT_GAP);
    }
    await l41;
    see([sch], [DOOR5]);
    const l42 = say(S.L42); await l42;
    see([DOOR5], [sch]);
    await say(S.L43);
    await fadeOut(T, lady, 700);
    put(T, snake, lady.x, FL, { look: 'coil' }); fadeIn(snake, 700); AudioFX.sfx('shimmer', .5) || sparkleSfx(T, .4);
    await sleep(700);
    snake.look('flee', 'right'); snake.place(snake.x, FL + 8);
    cue('zip_away', .5) || sfx('swish', .5); popV(snake.x + 40, FL - 130, tr('스르르'));
    const sl = snake.move(1150, FL + 8, 2200, 'ease-in');   /* 세로: 시점은 그대로(선비가 지켜보는 가운데 구렁이가 오른쪽 화면 밖으로 사라진다) */
    await say(S.L44); await sl; hide(snake);
    await say('창밖이 조금씩 환해지고, 새들이 짹짹 지저귀기 시작했어요.');
    T.anim(dawn, [{ opacity: .28 }, { opacity: 0 }], 2000).then(() => dawn.setAttribute('opacity', 0));
    see([sch], [DOOR5]);
    const l45 = say(S.L45); sch.hop(10, 320); await l45;
    await sleep(SCENE_END);

    /* ===== 9. 아침 (톡 3: 마지막 인사) ===== */
    await T.sceneCard(tr('아침'), () => {
      scene('mg_bg_dawn');
      put(T, sch, -120, FL, { look: 'walk', to: 'right' });
      see([[0, 200]], null, 0);   // 세로: 선비가 달려 들어오는 왼쪽 끝에서 시작
    }, sch.pos);
    const steps9 = stepLoop(420, .5);
    const w9 = sch.move(1150, FL, 4200, 'linear');
    if (P()) sleep(500).then(() => see([[790, 990]], null, 3000, { skip: [sch] }));   // 세로: 달리는 선비를 따라 오른쪽 끝까지
    (async () => { for (let i = 0; i < 10; i++) { sch.hop(7, 380); await sleep(420); } })();
    await say(S.L46); await w9; steps9();
    await sleep(300);
    T.clear(); bgImage(T, 'mg_bg_belltower'); camSnap(500, 280, 1); camC = 500; camZ = 1;
    put(T, dad, 430, 480, { look: 'tired' }); put(T, mom, 560, 480, { look: 'tired' });
    put(T, sch, 1100, FL, { look: 'walk', to: 'left' });
    /* 세로: 엄마 까치와 선비가 와서 앉는 자리(720)는 꼭, 아빠는 되도록. 아기들이 내려앉은 뒤 폭이 모자라면(504) 아기는 화면 밖으로 온전히 빼고 아빠 꼬리 끝만 걸린다 */
    const V9 = [mom, [632, 808]], seeV9 = dur => see(V9, [dad], dur, { skip: [sch, dad] });
    seeV9(0);
    /* 세로: 까치 가족 쪽 시점. 엄마·아빠는 온전히 두고 아기 자리는 남는 폭만큼(네 마리부터는 맨 왼쪽 아기가 걸릴 수 있다).
       선비까지 다 들어가는 폭(아이패드)이면 선비도 넣고, 아니면 왼쪽으로 붙여 선비가 되도록 덜 걸리게 한다 */
    const seeFam = dur => {
      const cl = 330 - (N - 1) * 50 - 36, mr = mom.x + mom.w / 2, vw = T.viewWidth() - 2 * VPAD;
      see([dad, mom, [Math.max(cl, mr - vw + 2), 365]], 808 - cl <= vw ? [sch] : [[0, 10]], dur, { skip: [sch, chickG] });
    };
    const w9b = sch.move(720, FL, 2600, 'ease-out');
    await say(S.L47); await w9b;
    await say('선비는 숨이 턱 막혀, 그 자리에 우뚝 멈춰 섰어요.');
    sch.look('surprise');
    await say(S.L48);
    sch.look('water', 'left'); sfx('splash', .35);
    for (let i = 0; i < 4; i++) {
      const d = T.el('circle', { r: 5, fill: '#BFD8EE', cx: sch.x - 95, cy: FL - 95 }, T.world);
      const tx = mom.x + 40 - (sch.x - 95), ty = 480 - 30 - (FL - 95);
      d.animate([{ translate: '0 0' }, { translate: `${tx / 2}px ${ty / 2 - 30}px`, offset: .5 }, { translate: `${tx}px ${ty}px` }], { duration: 480, delay: i * 110, easing: 'ease-in', fill: 'both' }).finished.then(() => d.remove()).catch(() => {});
    }
    popV(mom.x, 480 - 150, tr('똑똑!'));
    await say(S.L49);
    await say('까치들의 날개가 파르르 떨리더니, 살며시 눈을 떴어요.');
    /* 물을 마시고 눈을 뜬다: 쓰러진(눈 감은) 자세 → 앉은 자세로, 선비 쪽(오른쪽)을 본다(끝까지 쓰러져 있어 죽은 듯 보이던 것, 2026-11-02 싱크 점검) */
    dad.look('sit', 'right'); mom.look('sit', 'right');
    glow(mom, 1000); glow(dad, 1000); sparkleSfx(T);
    mom.hop(10, 420); dad.hop(10, 420);
    await say(S.L50); await say(S.L51);
    await say('"너희가 무사해서 정말 다행이야."');
    /* 아기 까치들이 둥지에서 날아와 엄마·아빠 왼쪽에 내려앉는다(대사와 함께) */
    vo('chirp2');
    cue('wing_flap_1', .35);
    /* 세로: 아기들이 내려앉는 왼쪽으로. 엄마·아빠는 온전히 두고, 아기 자리는 남는 폭만큼(네 마리부터는 맨 왼쪽 아기가 걸릴 수 있다) */
    seeFam(1000);
    await Promise.all([say(S.L52), ...chicks.slice(0, N).map((c, i) => {
      const tx = 330 - i * 50, ty = 492 - (i % 2) * 8;
      put(T, c, tx - 420, 120 + i * 20, { to: 'right' });
      return sleep(i * 180).then(async () => {
        const hops = (async () => { for (let j = 0; j < 4; j++) { c.hop(10, 260); await sleep(280); } })();
        await c.move(tx, ty, 1300, 'ease-out'); await hops; popV(tx, ty - CH - 24, tr('짹!'));
      });
    })]);
    if (cutOk.mg_cut_wake && P()) sleep(900).then(() => seeV9(0));   // 세로: 컷 그림이 덮은 동안 선비(누를 대상) 쪽으로 돌려 둔다(아기들까지 들어가는 폭이면 함께)
    await cutSay('mg_cut_wake', S.L53);
    seeV9(900);
    bob(sch.pos);
    await T.ask(S.L54, () => T.tap(sch.pos, { prompt: '선비를 톡 눌러 봐요.' }));
    T.confetti(); finaleMusic();
    sch.hop(30, 480); chicks.slice(0, N).forEach(c => c.hop(18, 460)); mom.hop(8, 460); dad.hop(8, 460);
    await say(S.L55);
    /* 세로: 끝으로 다시 만난 까치 가족(아기들·아빠·엄마) 쪽으로 천천히. 끝 교훈 줄(L56)은 2026-12-08 뺌(사용자: 교훈 줄 어색) */
    seeFam(1500);
    await finaleWait();
    elOff(2); try { AudioFX.stopAmbient(.5); } catch (e) { /* */ }
    T.finale(); await sleep(1500);
    return '은혜를 잊지 않고 갚아요.';
  }

  Tale.mount({ title: '은혜 갚은 까치', subtitle: '큰 소나무 위 까치 둥지', read: true, run: T => run(Tale.api) });
})();
