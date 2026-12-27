/* 요술 항아리 — 목업. 착한 농부가 밭에서 요술 항아리를 얻어 이웃과 나누고, 욕심쟁이 부자는 항아리를 빌려 가 소동을 벌이지만 나눌 줄 알게 된다.
   조작은 모두 톡 · 톡톡톡(세기) · 골라요. 쓱·꾹·자유 놀이 없음. */
(() => {
  const TWO_ASIDE = '농부가 괭이 두 개를 옆에 내려놓았어요. "이번엔 몇 개가 나오나 세어 볼까?"';
  const AS = '../../assets/v3w/';
  const GROUND = 505;
  const ASP = { coin: 1.0064, farmer_amaze: 0.8628, farmer_count: 0.8194, farmer_feast: 0.9316, farmer_hoe: 0.9299, farmer_pull: 1.0085,
    farmer_share: 0.5386, father_fall: 0.9149, father_fightA: 0.6563, father_fightB: 0.7567, father_peek: 0.7839, fwife: 0.5973,
    fwife_share: 0.6010, gold: 1.2430, hoe: 1., jar: 0.9759, jar_cracked: 1.1566, rice: 1.0036, rich_gold: 0.7145, rich_grab: 0.82,
    rich_hurry: 0.7843, rich_pinned: 1.0612, rich_shout: 0.7496, table: 1.3065, };
  /* 2026-10-20 새 그림은 그림 크기(세로 픽셀)가 옛 그림과 달라서, 옛 그림과 같은 픽셀 축척이 되도록 높이에 곱하는 비율 */
  const RS = { coin: 0.958, farmer_amaze: 0.823, farmer_count: 0.736, farmer_feast: 0.856, farmer_hoe: 0.774, farmer_pull: 0.800, /* 2026-10-20 크기 일관성: 허리 숙인 당기기 자세가 모자 폭 기준 다른 농부보다 16% 작아서 0.671 → 0.800 */
    father_fightA: 0.969, father_fightB: 0.851, father_peek: 0.939, fwife: 0.859, fwife_share: 0.877, jar: 0.947, rice: 0.803,
    rich_gold: 0.906, rich_grab: 0.873, rich_shout: 0.953, };
  const NF = new Set(['coin', 'gold', 'jar', 'jar_cracked', 'rice']); // 얼굴 없는 새 그림(파일 이름 끝에 nf)
  const BGS = ['field', 'pit', 'jarfront', 'village', 'richgate', 'hall', 'hallwide', 'feast'];
  /* 2026-10-23 화려한 다층 재기획(VISUAL_PLAN.md): 장면 키(읽어 주기 set 포함)는 그대로, 그림만 v2·라이트박스.
     마당 초가·돌담·감나무, 마을 집 다섯, 대문·계단·돌사자, 병풍·마루, 땅속 뚜껑, 잔치 초가 자리는 옛 그림과 겹쳐 같다(±1%).
     라이트박스는 2장 땅속·10장 잔치 둘(7장 금 더미는 코드 반짝) */
  /* 2026-10-23 사용자 결정: 밭(field)·땅속(pit 라이트박스)·부잣집 대문(richgate)·큰 방(hall·hallwide)은 옛 그림으로 되돌림(짝 소품·땅속 빛 연출도 뺌) */
  const BGV = { pit: 'pit_empty', jarfront: 'jarfront_v2', village: 'village_v2', feast: 'feast_lb' };
  /* 층 소품(mj_layer_*, 누름 없음) 그림 폭/높이 */
  const LAR = { persimmon_branch: .965, cosmos_front: 1.075, sparrow: 1.0333, chili_string: .5983, blossom_branch: .8783, pine_branch: 1.055, peony_front: 1.105,
    lantern: .3667, roots_sil: 1.2783, soil_sil: 4.4776, lantern_sil: 2.381, bush_sil: 1.15 };
  const CUTS = ['clink', 'twohoes', 'coins', 'buried', 'plop', 'eight', 'smash', 'hungry'];
  const bgSrc = k => AS + 'mj_bg_' + (BGV[k] || k) + '.webp', cutSrc = k => AS + 'mj_cut_' + k + '.webp';
  const BGBOX = { x: -40, y: -24, w: 1080, h: 1080 * 992 / 1760 };

  /* 2026-10-20 새 '금 넣는 부자' 그림(gold)은 그림 속에 항아리가 이미 있어 항아리가 둘로 보여서, 항아리 없는 shout 자세로 대신함 */
  function mk(T, poses) {
    const looks = {};
    const a = T.actor(T.world, -400, GROUND, g => {
      Object.entries(poses).forEach(([k, [f, h, nat]]) => {
        const hh = h * (RS[f] || 1), w = hh * ASP[f], wrap = T.el('g', { filter: 'url(#pp)' }, g);
        T.el('image', { href: AS + 'mj_' + f + (NF.has(f) ? 'nf' : '') + '.webp', x: -w / 2, y: -hh, width: w, height: hh, preserveAspectRatio: 'none' }, wrap);
        wrap.style.display = 'none'; looks[k] = { wrap, h, nat, w };
      });
    });
    a.want = 'left';
    a.turn = d => { a.want = d; a.face(looks[a.cur].nat === d ? 'left' : 'right'); };
    a.look = (k, d) => {
      Object.entries(looks).forEach(([n, l]) => { l.wrap.style.display = n === k ? '' : 'none'; });
      a.cur = k; a.h = looks[k].h; a.w = looks[k].w; a.turn(d || a.want);   // a.w: 그림 상자 폭(세로 시점 see 가 잰다)
    };
    a.look(Object.keys(poses)[0]);
    return a;
  }
  const prop = (T, f, h) => { const a = mk(T, { a: [f, h, 'left'] }); a.isProp = true; return a; };
  /* 세로 화면(2026-12-08 사용자 결정 '가로 자리 그대로 + 부드러운 시점 이동'): 예전에는 세로에서 가운데(500)로 사람·물건 사이를 0.55배 모으고(fx)
     사람을 0.85배 줄였다. 그래서 아버지들이 부자를 가리고, 괭이·금 더미·잔칫상이 배경과 어긋났다. 이제 인물·소품은 가로와 같은 자리·크기이고,
     세로에서는 run() 안의 see() 가 사건 쪽으로 카메라를 옆으로 옮긴다. tight 는 세기 줄(엽전 간격) 한 곳에만 남긴다 */
  const tight = T => T.viewWidth() < 990;
  const fx = (T, x) => x;
  function put(T, a, x, y = GROUND, { look, to, s = 1, raw } = {}) {
    T.world.appendChild(a.pos); a.pos.getAnimations().forEach(n => n.cancel()); a.pos.style.display = ''; a.pos.style.opacity = '';
    a.setScale(s); if (look) a.look(look, to); else if (to) a.turn(to);
    a.place(raw ? x : fx(T, x), y); a.body.style.transform = '';
    return a;
  }
  const hide = a => { a.pos.style.display = 'none'; };

  function bgImage(T, key, { x = BGBOX.x, y = BGBOX.y, w = BGBOX.w, h = BGBOX.h, parent } = {}) {
    return T.el('image', { href: bgSrc(key), x, y, width: w, height: h, preserveAspectRatio: 'none' }, parent || T.bg);
  }
  /* ---- 층 소품: 누름 없음. 앞 가림 층은 T.fx(배우 위), 중간 층은 T.bg(배우 뒤). (cx, y) = 가운데·발끝, top 이면 윗변. 세로 화면 압축(fx) 없이 무대 좌표 그대로 ---- */
  const LY = {};
  function layer(T, k, cx, y, h, { front = true, flip = false, top = false, name } = {}) {
    const w = h * LAR[k], g = T.el('g', { style: 'pointer-events:none' }, front ? T.fx : T.bg);
    if (flip) g.setAttribute('transform', `translate(${2 * cx},0) scale(-1,1)`);
    const inner = T.el('g', { filter: 'url(#pp)' }, g);
    T.el('image', { href: AS + 'mj_layer_' + k + '.webp', x: cx - w / 2, y: top ? y : y - h, width: w, height: h, preserveAspectRatio: 'none' }, inner);
    inner.style.transformBox = 'fill-box'; inner.style.transformOrigin = top ? '50% 0%' : '50% 100%';
    if (name) LY[name] = inner;
    return inner;
  }
  const sway = (g, deg, ms, delay = 0) => { g.animate([{ rotate: `${-deg}deg` }, { rotate: `${deg}deg` }, { rotate: `${-deg}deg` }], { duration: ms, delay, iterations: Infinity, easing: 'ease-in-out' }); return g; };
  const lyHop = (name, dy = 6, ms = 220) => { const g = LY[name]; if (g && g.isConnected) g.animate([{ translate: '0 0' }, { translate: `0 ${-dy}px` }, { translate: '0 0' }], { duration: ms, easing: 'ease-out', composite: 'add' }); };
  const lyWig = (name, deg = 4, ms = 500) => { const g = LY[name]; if (g && g.isConnected) g.animate([{ rotate: '0deg' }, { rotate: `${deg}deg` }, { rotate: `${-deg}deg` }, { rotate: '0deg' }], { duration: ms, composite: 'add' }); };
  /* 금빛 마름모 반짝: (x, y) 에서 n 조각이 퍼졌다 사라진다 */
  function sparkle(T, x, y, n = 6, spread = 70, colors = ['#EBD08A', '#F3E9C8']) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * .5, d = spread * (.6 + Math.random() * .5), s = 7 + Math.random() * 5;
      const g = T.el('path', { d: `M0 ${-s} L${s * .6} 0 L0 ${s} L${-s * .6} 0 Z`, fill: colors[i % colors.length], style: 'pointer-events:none' }, T.fx);
      g.animate([{ transform: `translate(${x}px,${y}px) scale(.3)`, opacity: 1 }, { transform: `translate(${x + Math.cos(a) * d}px,${y + Math.sin(a) * d}px) scale(1)`, opacity: 1, offset: .6 }, { transform: `translate(${x + Math.cos(a) * d * 1.15}px,${y + Math.sin(a) * d * 1.15}px) scale(.6)`, opacity: 0 }],
        { duration: 900 + Math.random() * 300, easing: 'ease-out', fill: 'forwards' }).onfinish = () => g.remove();
    }
  }
  /* 빛 점: 정해진 자리에서 깜빡 (장면이 바뀌면 T.clear 로 지워진다) */
  function glowDots(T, spots, r = 4, color = '#F2B366', ms = 1600) {
    return spots.map(([x, y], i) => {
      const g = T.el('g', { style: 'pointer-events:none' }, T.fx);
      T.el('circle', { cx: x, cy: y, r: r + 4, fill: color, opacity: .4 }, g); T.el('circle', { cx: x, cy: y, r, fill: '#FFF1C9' }, g);
      g.style.transformBox = 'fill-box'; g.style.transformOrigin = 'center';
      g.animate([{ opacity: .3 }, { opacity: 1 }, { opacity: .3 }], { duration: ms, delay: i * (ms / spots.length), iterations: Infinity });
      return g;
    });
  }
  /* 어두운(또는 따뜻한) 막을 깔았다가 걷는다 — 종이 뒤 불이 켜지는 느낌 */
  function tint(T, color, o, ms) {
    const r = T.el('rect', { x: -1400, y: -1400, width: 3800, height: 3800, fill: color, opacity: o, style: 'pointer-events:none' }, T.fx);
    r.animate([{ opacity: o }, { opacity: 0 }], { duration: ms, fill: 'forwards' }).onfinish = () => r.remove();
  }
  /* 꽃잎이 위에서 천천히 떨어진다(한 번) */
  function petals(T, n = 8) {
    for (let i = 0; i < n; i++) {
      const x = 60 + Math.random() * 880, g = T.el('ellipse', { cx: 0, cy: 0, rx: 7, ry: 4.5, fill: i % 3 ? '#F2A7B8' : '#F7C9D2', style: 'pointer-events:none' }, T.fx);
      g.animate([0, .5, 1].map((t, j) => ({ transform: `translate(${x + (j === 1 ? 30 : 0) + t * 40}px, ${-30 + t * 560}px) rotate(${t * 300}deg)`, opacity: t > .85 ? 0 : 1 })),
        { duration: 3000 + Math.random() * 600, delay: i * 120, easing: 'linear', fill: 'forwards' }).onfinish = () => g.remove();
    }
  }
  /* 장면별 층 소품 (VISUAL_PLAN §3~§7). 세로 화면 가운데(x 285~715)에는 앞 가림 층을 두지 않는다 */
  const LANTERN_HOLES = [[.094, .446], [.258, .526], [.42, .563], [.583, .562], [.745, .526], [.909, .446]];
  function dress(T, key) {
    Object.keys(LY).forEach(k => delete LY[k]);
    if (key === 'jarfront') {
      sway(layer(T, 'persimmon_branch', 960, -24, 200, { top: true }), 1, 8000);
      layer(T, 'chili_string', CHILI[0], CHILI[1], 140, { front: false, top: true, name: 'chili' });
      layer(T, 'cosmos_front', 40, 590, 110);
      layer(T, 'sparrow', 930, 285, 30, { front: false, flip: true, name: 'sp1' });
    }
    if (key === 'village') {
      sway(layer(T, 'blossom_branch', 60, -24, 180, { top: true }), 1, 8000); sway(layer(T, 'blossom_branch', 940, -24, 180, { top: true, flip: true }), 1, 8000, 1500);
      layer(T, 'sparrow', 297, 205, 30, { front: false, name: 'sp297' }); layer(T, 'sparrow', 719, 205, 30, { front: false, flip: true, name: 'sp719' });
    }
    if (key === 'feast') {
      const lh = 120, lw = lh * LAR.lantern_sil, xs = [200, 800];
      xs.forEach((x, i) => sway(layer(T, 'lantern_sil', x, -12, lh, { top: true, flip: i === 1 }), 1, 7000, i * 1500));
      glowDots(T, xs.flatMap(x => LANTERN_HOLES.map(([fx2, fy]) => [x - lw / 2 + fx2 * lw, -12 + fy * lh])), 6, '#F2B366', 1200);
      layer(T, 'bush_sil', 30, 590, 120); layer(T, 'bush_sil', 970, 590, 120, { flip: true });
      tint(T, '#E8703A', .12, 1400);
    }
  }
  /* 고추 꾸러미: 처마 밑 벽(문과 마늘 타래 사이를 피해 왼쪽 기둥 옆) [가운데 x, 윗 y] */
  const CHILI = [300, 150];
  const hot = (T, cx, cy, r) => T.el('circle', { cx, cy, r, fill: '#fff', 'fill-opacity': .01 }, T.world);
  const popSfx = T => AudioFX.sfx('pop') || T.tone([500, 800], .12, { vol: .12 });
  const clinkSfx = T => AudioFX.sfx('ding') || T.tone([900, 1300], .15, { vol: .12 });
  const vo = k => { const u = Narrator.voiceLine(k); return u && AudioFX.voice(u); };   /* 세기는 말로만 (말풍선 없음) */
  /* 세기 미션의 수는 할 때마다 바뀐다(괭이 3~6, 엽전 4~8, 엽전은 괭이와 다른 수). 안내·재안내·끝 대사는 수별로 미리 녹음해 두었다 → 문장이 voice_script 와 글자까지 같아야 한다 */
  const KN = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟'], KC = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟'];
  const words = n => KC.slice(1, n + 1).join(', ');
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const hoeRows = n => n <= 3 ? [n] : n === 4 ? [2, 2] : n === 5 ? [3, 2] : [3, 3];   // 아래 줄부터 채워 항아리 위로 솟아오른다

  async function run(T) {
    /* ---------- 배경 음악·새 효과음 (2026-11-21 ElevenLabs, sounds/CREDITS.md 'ElevenLabs') ----------
       옛 마을 곡(el_magic_jar_bgm: 가야금·단소·소고, 익살스럽게)이 시작 음악(intro_korean_happy) 뒤에 깔려 끝까지 되풀이한다. 대금 동안 비켜 주고 끝 음악에서 끈다.
       내레이션 동안 엔진이 낮추고(DUCK), 읽어 주기는 더 작게. 다른 음악(클래식·대금·노래) 동안은 dip 으로 비켜 주고, 끝 음악에서 끈다 */
    const bgmRd = () => { try { return !!T.reading(); } catch (e) { return false; } };
    try { AudioFX.preloadMusic(['el_magic_jar_bgm']); AudioFX.preloadSfx(['el_jar_copy', 'el_tiger_sneak']); } catch (e) { /* 무시 */ }
    const BGM_VOL = () => (bgmRd() ? 0.21 : 0.26);
    let bgmTok = 0, bgmName = '', bgmDone = false, introDone = false;
    const bgm = (n = 'el_magic_jar_bgm') => { if (bgmDone) return; try { bgmName = n; const tok = ++bgmTok; let k = 0; // 아직 못 불러왔으면 1초마다 다시(최대 12번)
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
        const f = () => { try { if (!on) return; const o = { vol: T.reading() ? .25 : .3, loop: false, fadeIn: .5, dur: 12 }; h = AudioFX.ambient('intro_korean_happy', o); if (!h) setTimeout(() => { try { if (on) h = AudioFX.ambient('intro_korean_happy', o); } catch (e) { /* 무시 */ } }, 900); } catch (e) { /* 무시 */ } };
        if (delay) setTimeout(f, delay); else f();
        setTimeout(() => { try { afterIntro(); } catch (e) { /* 무시 */ } }, delay + 11000); // 시작 음악이 끝날 무렵 배경 음악
      };
      try { const sc0 = T.sceneCard; if (sc0) T.sceneCard = function (...a) { stop(); return sc0.apply(this, a); }; } catch (e) { /* 무시 */ }
      return { go, stop };
    })();
    try { AudioFX.sfx('magic_wand', 0); AudioFX.preloadSfx(['finale_korean', 'intro_korean_happy', 'daegeum', 'pop', 'ding', 'pow', 'tada', 'magic_wand', 'shimmer', 'birds_chirp_1', 'birds_chirp_2', 'dig_soil_1', 'dig_soil_2', 'dig_soil_3', 'ding_glock', 'pull_pop', 'coins_1', 'coins_2', 'zip_away', 'door_heavy_2', 'whistle_down', 'splash', 'comic_brass', 'pottery_break', 'pop_appear', 'party_horn', 'marimba_1', 'marimba_2', 'marimba_3', 'marimba_4', 'marimba_5', 'marimba_6', 'marimba_7', 'marimba_8']); } catch (e) { /* 요술 봉 소리 미리 불러오기 */ }
    if (T.fx) T.fx.style.pointerEvents = 'none';   // 효과 글자(pop)가 누르는 대상을 덮지 않게
    const { sleep, say, camSnap } = T;
    const tr = T.tr;
    const { camTo } = T;
    const ask = (text, f) => { noSpeak++; return Promise.resolve(T.ask(text, f)).finally(() => { noSpeak--; }); };
    /* ---- 세로 시점 see(꼭, 되도록, 시간) (2026-12-08, 본보기: tales/elves_shoemaker·tales/goldilocks) ----
       '꼭'(배우·[왼, 오] 범위·x 숫자)이 모두 화면 안에 들어오게 하고, 남는 폭은 '되도록' 쪽으로 기울인다. 확대 1 로 옆으로만(전체 축소 없음).
       그 자리에 다른 인물이 반만 걸리면 다 넣거나 다 빼도록 조금 민다. 무대 끝에 막혀 안 될 때만 1.02~1.04 배로 아주 조금 당긴다.
       가로(meet)에서는 아무것도 하지 않는다. 읽어 주기에서 장면을 차리는 중(readInstant)이거나 화면이 꺼져 있으면 바로 옮긴다(낭독은 카메라를 기다리지 않는다) */
    const P = () => T.viewWidth() < 990;
    const RDm = () => { try { return !!T.reading(); } catch (e) { return false; } };
    const instNow = () => { try { return RDm() && !!T.readInstant(); } catch (e) { return false; } };
    const VPAD = 6;
    const shown = it => { if (!it.pos.isConnected || it.pos.style.display === 'none') return false; for (let p = it.pos.parentNode; p && p !== T.world; p = p.parentNode) if (p.style && p.style.display === 'none') return false; return true; };
    const spanOf = (it, other = false) => {
      if (Array.isArray(it)) return it;
      if (typeof it === 'number') return [it - 14, it + 14];
      if (it && it.pos) {
        if (!shown(it) || (other && +getComputedStyle(it.pos).opacity < .05)) return null;
        const hw = (it.w || 100) * (it.scale || 1) / 2; return [it.x - hw, it.x + hw];
      }
      return null;
    };
    const union = list => list.map(it => spanOf(it)).filter(Boolean).reduce((u, s) => (u ? [Math.min(u[0], s[0]), Math.max(u[1], s[1])] : [s[0], s[1]]), null);
    /* 이동 중인 배우의 도착 자리 */
    const at = (a, x) => { const hw = (a.w || 100) * (a.scale || 1) / 2; return [x - hw, x + hw]; };
    let lastSee = null; const CAST = [];   // CAST: 반 걸림 검사에 넣는 인물·항아리(배우를 만든 뒤 채운다)
    function seeAt(must, want, o, z) {
      const W = T.viewWidth() / z, hw = W / 2, M = union(must);
      if (!M) return { c: 500, bad: false };
      const lo = Math.max(hw, M[1] - hw + VPAD), hi = Math.min(1000 - hw, M[0] + hw - VPAD);
      if (lo > hi) return { c: Math.min(Math.max((M[0] + M[1]) / 2, hw), 1000 - hw), bad: true };
      const U = want ? union([...must, ...want]) || M : M;
      const ideal = Math.min(Math.max((U[0] + U[1]) / 2, lo), hi);
      /* 반만 걸린 인물: 후보 자리(가장자리에 화면 끝을 맞춘 자리들)를 모두 재서 반 걸림 벌점 → '되도록'이 빠진 수 → 처음 자리에서 먼 정도 순으로 고른다 */
      const TOL = 10;
      const others = CAST.filter(a => !must.includes(a) && !(o.skip || []).includes(a)).map(a => spanOf(a, true)).filter(Boolean);
      const wants = (want || []).map(it => spanOf(it)).filter(Boolean);
      const visOf = ([l, r], cc) => Math.min(r, cc + hw) - Math.max(l, cc - hw);
      const isPart = ([l, r], cc) => { const v = visOf([l, r], cc); return v > 2 && (r - l) - v > TOL; };
      const cand = [ideal, lo, hi];
      [...others, ...wants].forEach(([l, r]) => cand.push(r - hw + VPAD, l + hw - VPAD, l - hw - 2, r + hw + 2));
      let best = null;
      for (const cc of cand) {
        if (cc < lo - .01 || cc > hi + .01) continue;
        const pl = others.filter(sp => isPart(sp, cc)), miss = wants.filter(([l, r]) => (r - l) - visOf([l, r], cc) > TOL).length;
        const pen = pl.reduce((t, [l, r]) => { const v = Math.max(0, visOf([l, r], cc)); return t + 500 + 1000 * Math.min(v, (r - l) - v) / (r - l); }, 0);
        const sc = pen + miss * 50 + Math.abs(cc - ideal) * .05;
        if (!best || sc < best.sc) best = { c: cc, sc, parts: pl.length };
      }
      return { c: best.c, bad: best.parts > 0 };
    }
    function seeCZ(must, want, o = {}) {
      const r1 = seeAt(must, want, o, 1);
      if (!r1.bad) return { c: r1.c, z: 1 };
      for (const z of [1.02, 1.04]) { const r = seeAt(must, want, o, z); if (!r.bad) return { c: r.c, z }; }   // 1.05 를 넘으면 엔진이 종이 테두리를 걷는다 → 1.04 까지만
      return { c: r1.c, z: 1 };
    }
    /* 지금 카메라가 향하는 곳(움직이는 중이면 도착 자리) */
    const camAim = () => {
      try {
        const cam = document.getElementById('cam'); let m = new DOMMatrix(getComputedStyle(cam).transform);
        const an = cam.getAnimations().find(a => a.playState === 'running');
        if (an) { const kf = an.effect.getKeyframes(); const t = kf.length && kf[kf.length - 1].transform; if (t) { const d = document.createElement('div'); d.style.transform = t; document.body.appendChild(d); m = new DOMMatrix(getComputedStyle(d).transform); d.remove(); } }
        return m.a > 0 ? { c: (500 - m.e) / m.a, y: (280 - m.f) / m.a, z: m.a } : { c: 500, y: 280, z: 1 };
      } catch (e) { return { c: 500, y: 280, z: 1 }; }
    };
    let camBusy = 0;
    const camQS = (() => { try { return !!new URLSearchParams(location.search).get('camlog'); } catch (e) { return false; } })();
    const stopCam = () => { if (!camBusy) return; try { const cam = document.getElementById('cam'), m = new DOMMatrix(getComputedStyle(cam).transform); cam.getAnimations().forEach(a => a.cancel()); if (m.a > 0) camSnap((500 - m.e) / m.a, (280 - m.f) / m.a, m.a); } catch (e) { /* 무시 */ } };
    const see = (must, want = null, dur = 900, o = {}) => {
      lastSee = [must, want, o];
      if (!P()) return Promise.resolve();
      const { c, z } = seeCZ(must, want, o);
      const now = camAim();
      if (camQS) (window.__esCam = window.__esCam || []).push({ c: Math.round(c), z, W: Math.round(T.viewWidth()), must: union(must), want: want && union(want), dur, from: Math.round(now.c), t: ((document.querySelector('#bubbleText') || {}).textContent || '').slice(0, 14) });   // 검수용(?camlog=1)
      if (Math.abs(c - now.c) < 2 && Math.abs(z - now.z) < .005 && Math.abs(now.y - 280) < 2) return Promise.resolve();
      /* 앞 이동이 아직 도는 중이면 지금 보이는 자리에서 멈추고 거기서 이어 간다(엔진 camTo 는 마지막으로 끝난 자리에서 출발하므로 겹치면 화면이 튄다) */
      stopCam();
      if (!dur || instNow() || (RDm() && document.hidden)) { camSnap(c, 280, z); return Promise.resolve(); }
      camBusy++;
      return camTo(c, 280, z, dur).finally(() => { camBusy--; });
    };
    /* 세로에서 지금 보이는 무대 x 범위 안인지 */
    const inView = list => { const U = union(list); if (!U) return true; const v = camAim(), hw = T.viewWidth() / v.z / 2; return U[0] >= v.c - hw - 1 && U[1] <= v.c + hw + 1; };
    /* 말하는 인물이 화면 밖이면(2026-12-08 지시) 대사가 시작될 때 그쪽으로. 직전 시점의 '꼭'은 되도록 함께 */
    let noSpeak = 0;   // 누르기 안내(T.ask) 동안은 말하는 인물 쪽으로 옮기지 않는다(누를 대상이 화면에서 밀려나지 않게)
    const speakSee = a => {
      try {
        if (noSpeak) return;
        const cp = document.getElementById('cutPanel');
        if (!P() || !a || !a.pos || !shown(a) || +getComputedStyle(a.pos).opacity < .05 || (cp && !cp.hidden) || inView([a])) return;
        see([a], lastSee ? lastSee[0].filter(x => x !== a) : null, 800);
      } catch (e) { /* 무시 */ }
    };
    /* 장면 시작: 가로는 무대 전체, 세로는 '꼭'·'되도록'으로 바로 맞춘다(움직임 없이) */
    const view = (must = null, want = null) => { lastSee = null; camSnap(500, 280, 1); if (must) see(must, want, 0); };
    /* 화면을 돌리면: 세로가 되면 마지막 시점으로, 가로가 되면 무대 전체로 */
    try { matchMedia('(orientation: portrait)').addEventListener('change', () => setTimeout(() => { try { document.getElementById('cam').getAnimations().forEach(a => a.cancel()); } catch (e) { /* 무시 */ } if (P()) { if (lastSee) { const v = seeCZ(...lastSee); camSnap(v.c, 280, v.z); } } else camSnap(500, 280, 1); }, 120)); } catch (e) { /* 무시 */ }
    const pan = () => { lastSee = null; camSnap(500, 280, 1); };
    /* 소리 큐: 놀이에서만 만화 소리, 읽어 주기에서는 장면 시작 배경 소리(낮은 볼륨·4초 이내)와 요술 반짝만 */
    const amb = (name, v = .28, d = 4) => { try { const rd = T.reading(); AudioFX.ambient(name, { vol: rd ? Math.min(v, .18) : v, dur: rd ? Math.min(d, 4) : d }); } catch (e) { /* 소리 없이 */ } };
    const cue = (name, v) => { try { if (T.reading() && document.hidden && /^marimba_/.test(name)) return true; /* 화면 꺼짐: 한꺼번에 울리는 화음 방지 */ return AudioFX.sfx(name, T.reading() ? v * .8 : v); } catch (e) { return false; } };
    const later = (ms, name, v) => setTimeout(() => cue(name, v), ms);
    const note = (i, v = .8) => cue('marimba_' + Math.min(8, Math.max(1, i)), v);   // 세기: 한 번에 한 음, 올라간다
    const SCENE_AMB = { field: 'birds_chirp_2', village: 'birds_chirp_1' };
    /* 대금 한 소절(2026-10-29): 이웃에게 나누는 마음, 소동 뒤의 조용한 뉘우침에만(웃기는 순간엔 쓰지 않는다). 놀이 .3, 읽기 ×0.8 */
    const daeg = () => { try { bgmDip(7); const o = { vol: T.reading() ? .24 : .3, loop: false, fadeIn: .3, dur: 6.5 }; if (!AudioFX.ambient('daegeum', o)) setTimeout(() => { try { AudioFX.ambient('daegeum', o); } catch (e) { /* */ } }, 900); } catch (e) { /* */ } };
    const scene = (key, cx) => { try { AudioFX.stopAmbient(.5); } catch (e) { /* */ } T.clear(); bgImage(T, key); dress(T, key); pan(cx); if (SCENE_AMB[key]) amb(SCENE_AMB[key]); };
    /* 맨 끝 축하 음악(2026-10-31 사용자 지시): 전래동화 끝 음악 finale_korean(9.5초, sounds/CREDITS.md). 내레이션이 읽히는 동안은 엔진이 자동으로 낮춘다(ambient 덕킹).
       끝 화면 전에 곡 끝(페이드)까지 기다린다. 읽어 주기도 같은 곡(화면을 꺼도 끝까지 재생) */
    let finaleEnd = 0;
    const finaleMusic = () => { try { bgmOff(1.5); const o = { vol: T.reading() ? .3 : .5, loop: false, fadeIn: .2, dur: 9.5 }; finaleEnd = Date.now() + 9500; if (!AudioFX.ambient('finale_korean', o)) setTimeout(() => { try { AudioFX.ambient('finale_korean', o); } catch (e) { /* 무시 */ } }, 900); } catch (e) { /* 무시 */ } };
    const finaleWait = () => (finaleEnd ? sleep(Math.max(0, Math.min(6000, finaleEnd - Date.now() - 600))) : Promise.resolve());

    const loads = [...BGS.map(k => T.preload(bgSrc(k))), ...CUTS.map(k => T.preload(cutSrc(k)))];
    await Promise.race([Promise.all(loads), new Promise(r => setTimeout(r, 4000))]);

    const farmer = mk(T, { hoe: ['farmer_hoe', 278, 'left'], pull: ['farmer_pull', 278, 'right'], amaze: ['farmer_amaze', 278, 'left'],
      count: ['farmer_count', 278, 'left'], share: ['farmer_share', 222, 'left'], feast: ['farmer_feast', 278, 'left'] }); /* 2026-10-20 크기 일관성: 나눠 주기(share) 자세는 모자 폭이 다른 농부보다 22% 커서 250 → 200 */
    const wife = mk(T, { clap: ['fwife', 278, 'left'], share: ['fwife_share', 278, 'left'] });
    const rich = mk(T, { shout: ['rich_shout', 289, 'left'], grab: ['rich_grab', 289, 'left'], gold: ['rich_gold', 289, 'left'],
      pinned: ['rich_pinned', 211, 'left'], hurry: ['rich_hurry', 266, 'left'] });
    const jar = prop(T, 'jar', 170), cracked = prop(T, 'jar_cracked', 130);
    const hoe = prop(T, 'hoe', 100); // 2026-10-20 새 괭이 그림은 정사각형 그림이라 높이를 키움
    const olds = Array.from({ length: 8 }, (_, i) => mk(T, { a: ['father_fightA', 210, 'left'], b: ['father_fightB', 210, 'left'] })   /* 진짜 아버지(peek 210)와 같은 얼굴 크기 — 180 은 너무 작음(2026-10-30 사용자) */);
    const father = mk(T, { peek: ['father_peek', 210, 'left'], fall: ['father_fall', 150, 'left'] });
    T.faceArt({ farmer: '../../assets/v3w/mj_farmer_face.webp' }); // 말풍선 얼굴 전용 그림(2026-11-22): 첫 그림이 얼굴이 아니거나 무대에 없을 때도 같은 얼굴
    CAST.push(farmer, wife, rich, father, jar, cracked, ...olds);
    /* 8장 아버지 여럿이 다툴 때(2026-12-08 세로): 'father' 배역 대사가 나올 때마다 말하는 아버지 쪽으로 카메라가 옮겨 간다
       ("내가 진짜 아버지다!" 오른쪽 둘 → "아니야, 내가 진짜야!" 왼쪽 둘 → "배고프다! 밥 줘라!" 부자 옆 맨 끝 아버지와 부자) */
    let oldTurn = 0;
    const oldsOut = () => olds.filter(o => shown(o));
    const oldSpeak = () => {
      const out = oldsOut(); if (out.length < 8) return false;
      const k = oldTurn++ % 3, pick = [[olds[1], olds[2]], [olds[5], olds[6]], [olds[7]]][k];
      if (P()) see(pick, k === 2 ? [rich] : null, 700);
      return true;
    };
    /* 말하는 인물 얼굴(세로 휴대폰 대사 상자, 얼굴 그림은 예전 그대로). 세로: 배역 대사가 시작될 때 그 인물이 화면 밖이면 그쪽으로 옮긴다(speakSee) */
    T.faces({ farmer: () => (speakSee(farmer), farmer), wife: () => (speakSee(wife), wife), rich: () => (speakSee(rich), rich),
      father: () => { if (!oldSpeak()) speakSee(father); return father; } });

    const plow = i => {
      // 삽질 한 번 소리(옛 dig_soil 6.8초를 겹쳐 울려 이상했음 — 2026-10-30 사용자)
      farmer.hop(16, 300); cue('dig_soil_' + i, .6) || AudioFX.sfx('pop'); T.pop(farmer.x + 90, farmer.y - 300, tr(['영차!', '영차영차!', '으랏차!'][i - 1]));
    };
    const dig = i => { farmer.hop(10, 260); cue('dig_soil_' + i, .6) || AudioFX.sfx('pop'); };   // 땅속: 삽질 한 번
    const pull = i => {
      farmer.hop(14, 300); popSfx(T); T.pop(farmer.x - 60, farmer.y - 310, tr(['영차!', '영차영차!', '으랏차!'][i - 1]));
    };
    const sparrowHop = x => { const n = 'sp' + x; lyHop(n, 8, 220); setTimeout(() => lyHop(n, 8, 220), 260); };
    /* 땅속 항아리: 땅선(y≈370) 아래를 가려 두고 y 를 줄일수록 솟아오른다. 배경(pit_empty)에는 항아리가 없다(2026-10-30 사용자: 배경 항아리와 겹침) */
    let pitG = null;
    const bury = y => {
      if (!pitG || !pitG.isConnected) {
        const svg = T.world.ownerSVGElement;
        if (!svg.querySelector('#mjPitClip')) { const cp = document.createElementNS('http://www.w3.org/2000/svg', 'clipPath'); cp.id = 'mjPitClip'; cp.setAttribute('clipPathUnits', 'userSpaceOnUse'); T.el('rect', { x: -2000, y: -2000, width: 5000, height: 2370 }, cp); (svg.querySelector('defs') || svg).appendChild(cp); }
        pitG = T.el('g', { 'clip-path': 'url(#mjPitClip)' }, T.world);
      }
      put(T, jar, 500, y); pitG.appendChild(jar.pos);
    };
    const unbury = () => { put(T, jar, 500, 430); if (pitG) { pitG.remove(); pitG = null; } };
    const jarGlint = () => { sparkle(T, jar.x, 345, 6, 60); lyHop('sp1', 6, 200); };
    const goldGlint = i => { sparkle(T, 560 + i * 90, 380, 10, 80, ['#EBD08A', '#F6ECD8']); };
    /* ---- 세로 시점에 쓰는 자리(무대 좌표 [왼, 오]) — 놀이·읽어 주기 같이 ---- */
    const ASIDE = [15, 180];   // 3장 내려놓은 괭이 두 개(x 70·125, 폭 110)
    const GOLDS = [592, 918];  // 7장 금 더미 셋(x 650·740·830, 폭 117~177)
    const DASH = [56, 424];    // 8장 부자가 쟁반 들고 뛰는 길(x 150~330, 폭 188)
    const spotSpan = (sp, hw) => [Math.min(...sp.map(p => p[0])) - hw, Math.max(...sp.map(p => p[0])) + hw];
    const coinSpan = (n, csp) => [520 - (n - 1) / 2 * csp - 26, 520 + (n - 1) / 2 * csp + 26];
    /* 5장 집 톡 자리(반지름 80). 세로 폰에서 양 끝 집(78·922)은 가운데 농부와 한 화면에 다 들어가지 않으므로, 집 쪽 끝을 조금 남기고(50·950) 농부를 다 보이게 한다 */
    const houseSpan = x => [Math.max(50, x - 80), Math.min(950, x + 80)];
    /* 10장 잔치 네 사람(부자 206 ~ 아버지 778): 화면에 다 들어오면 넷 다, 폰처럼 좁으면 부자·농부·아내까지(왼쪽을 보는 아버지 얼굴만 끝에 걸리지 않게 아버지는 다 뺀다) */
    const feastV = () => (T.viewWidth() >= 590 ? [[rich, farmer, wife, father], null, {}] : [[[206, 614]], null, { skip: [wife] }]);
    const feastSee = (dur = 800) => { const [m, w, o] = feastV(); return see(m, w, dur, o); };
    /* 8장 아버지 여덟: 가로 자리 그대로(오른쪽 890 부터 왼쪽으로 80 씩). 세로는 나오는 아버지를 따라 카메라가 왼쪽으로(항아리·먼저 나온 아버지는 되도록) */
    const oldPut = i => put(T, olds[i - 1], 880 - (i - 1) * 80 + 10, 520 - (i % 2) * 6, { look: i % 2 ? 'a' : 'b', to: 'left' });
    const oldSee = i => see([olds[i - 1]], [...olds.slice(0, i - 1), jar], 600);
    /* 읽어 주기 세로 시점: 장면 기본(R_HOME, 대본의 cam 동사 자리)과 줄마다 읽기 직전의 시점(R_LINE '장면:줄', 한·영 대본은 장면·줄 수가 같다) */
    let rSc = -1, rLn = 0;
    const rSee = (m, w = null, dur = 700) => see(m, w, instNow() ? 0 : dur);
    const R_HOME = [() => [[farmer]], () => [[farmer, jar]], () => [[farmer, jar], [wife]], () => [[farmer, jar], [wife]], () => [[farmer]],
      () => [[rich], [farmer]], () => [[rich], [jar]], () => [[father], [rich]], () => [[rich], [olds[7], olds[6]]], feastV];
    const rHome = () => { const f = R_HOME[rSc]; if (!f) return; const [m, w, o] = f(); see(m, w || null, 0, o || {}); };
    const R_LINE = {
      '2:1': () => [[jar, wife]], '2:2': () => [[farmer, jar], [wife]], '2:3': () => [[wife, jar]], '2:5': () => [[jar, [360, 680]], [wife]], '2:6': () => [[jar, wife], RD.hoes],
      '3:1': () => [[farmer, jar]], '3:5': () => [[jar], [farmer, wife]],
      '5:0': () => [[rich]], '5:1': () => [[farmer], [rich]], '5:2': () => [[rich], [farmer]], '5:3': () => [[farmer], [rich]], '5:4': () => [[rich], [jar]],
      '6:2': () => [[rich], [jar]], '6:3': () => [[rich]], '6:4': () => [[rich]],
      '7:1': () => [[father, jar], [rich]], '7:2': () => [[father, jar]], '7:3': () => [[jar], [rich]], '7:4': () => [[rich], [jar]], '7:5': () => [[jar], [rich]], '7:6': () => [[olds[3], olds[4]]],
      '8:0': () => [[rich], [olds[7], olds[6]]], '8:1': () => [[olds[3], olds[4]]], '8:2': () => [[rich], [jar]], '8:3': () => [[rich], [jar]], '8:4': () => [[rich], [jar]],
      '8:5': () => [[father, cracked], [rich]], '8:6': () => [[rich], [father]], '8:7': () => [[rich, father]], '8:8': () => [[rich, father]],
      '9:3': () => [[farmer], [wife, rich]], '9:4': feastV, '9:5': feastV, '9:6': feastV,
    };
    const rLine = () => { const f = R_LINE[rSc + ':' + rLn]; rLn++; if (!f || !P()) return; const [m, w, o] = f(); see(m, w || null, instNow() ? 0 : 800, o || {}); };
    /* ===== 읽어 주기 동사 맵: 놀이판 장면·배우·컷 함수를 감싼 얇은 함수 (대본 read_script_el.json) ===== */
    const RD = { hoes: [], coins: [], golds: [] };
    const nums = s => String(s).split(',').map(Number);
    const hideAll = list => { list.forEach(h => hide(h)); list.length = 0; };
    const actorVerbs = (a, extra = {}) => (op, ...r) => {
      if (op === 'look') return a.look(r[0], r[1]);
      if (op === 'at') { const [x, y] = nums(r[0]); return put(T, a, x, y, { look: r[1], to: r[2] }); }
      if (op === 'walk') { const [x, y, ms] = nums(r[0]); if (x < 1000) rSee([at(a, x)], a === father ? [jar] : null, Math.min(900, ms || 900)); return a.move(fx(T, x), y, ms); }
      if (op === 'hop') return a.hop(26, 400);
      if (op === 'hide') return hide(a);
      return extra[op] ? extra[op](...r) : console.warn('[read] 요술 항아리: 모르는 동작', op);
    };
    const CUT_SFX = { clink: () => cue('ding_glock', .8) || AudioFX.sfx('pop'), buried: () => cue('coins_1', .7) || AudioFX.sfx('pop'),
      plop: () => { if (cue('whistle_down', .7)) later(650, 'splash', .4); else AudioFX.sfx('pop'); }, eight: () => cue('tada', .7) || AudioFX.sfx('pop'),
      hungry: () => cue('comic_brass', .7) || AudioFX.sfx('pop'), smash: () => AudioFX.sfx('pottery_break') || AudioFX.sfx('pow') };
    const cutVerb = k => T.cutImage([{ src: cutSrc(k), sfx: CUT_SFX[k] || (k === 'twohoes' || k === 'coins' ? 'shimmer' : 'pop'), hold: 2600 }], { hold: 2600 });   /* 2026-10-29 컷 멈춤 3000 → 2600 */
    const READ_ACTS = {
      set: k => { rSc++; rLn = 0; scene(k); },
      cam: s => { if (P()) return rHome(); const [x, y, z] = nums(s); camSnap(x, y, z); },   // 세로: 그 장면의 기본 시점(R_HOME)
      cut: cutVerb,
      confetti: () => T.confetti(),
      fx: k => k === 'clink' ? clinkSfx(T) : k === 'pow' ? AudioFX.sfx('pow') : k === 'tada' ? (AudioFX.sfx('tada') || AudioFX.sfx('pop')) : popSfx(T),
      pop: s => { const [x, y, ...t] = String(s).split(','); T.pop(+x, +y, tr(t.join(','))); },
      farmer: actorVerbs(farmer, {
        pull3: async () => { for (let i = 1; i <= 3; i++) { pull(i); await sleep(450); } },
        plow: async () => { for (let i = 1; i <= 3; i++) { plow(i); await sleep(450); } },
      }),
      wife: actorVerbs(wife),
      rich: actorVerbs(rich, {
        dash: async () => { rSee([DASH], [olds[7]], 700); rich.look('hurry', 'right'); for (const x of [150, 330, 180, 300]) { rich.turn(x > rich.x ? 'right' : 'left'); await rich.move(fx(T, x), 505, 600); } rich.look('shout', 'right'); },
      }),
      father: actorVerbs(father),
      jar: (op, ...r) => {
        if (op === 'at') { const [x, y] = nums(r[0]); return put(T, jar, x, y); }
        if (op === 'show') { jar.pos.style.display = ''; jar.pos.style.opacity = 1; return; }
        if (op === 'hide') return hide(jar);
        if (op === 'hop') return jar.hop(14, 260);
        if (op === 'bury') return bury(+r[0] || 525);
        if (op === 'dig') { unbury(); return jar.hop(40, 500); }
        if (op === 'lend') return (async () => { rSee([[352, 778]], null, 700); await sleep(300); await jar.move(fx(T, 700), 520, 600); hide(jar); })();
        console.warn('[read] 요술 항아리: 모르는 항아리 동작', op);
      },
      hoe: async op => {
        if (op !== 'drop') return;
        put(T, hoe, 400, 470); rSee([farmer, hoe, jar], [wife]); await sleep(300);
        await hoe.move(fx(T, 520), 400, 450, 'ease-in'); hide(hoe); jar.hop(14, 260); elfx('el_jar_copy', .9); lyWig('chili', 3, 400);
      },
      cracked: op => { if (op === 'show') put(T, cracked, 700, 505); },
      hoes: async (op, n) => {
        if (op === 'hide') return hideAll(RD.hoes);
        if (op === 'aside') {   /* 2026-11-24: 먼저 나온 두 개를 항아리 위에서 농부 뒤 땅으로 내려놓는다 */
          const two = [-52, 52].map(dx => { const h = prop(T, 'hoe', 110); h.pos.style.pointerEvents = 'none'; put(T, h, fx(T, 520) + dx, 335, { raw: true }); return h; });
          rSee([ASIDE, farmer], [two[0], two[1]]);   // 세로: 괭이를 내려놓는 농부 뒤 땅
          if (T.readInstant()) { two.forEach((h, i) => h.place(fx(T, 70 + i * 55), 500)); return; }
          farmer.turn('left');
          await Promise.all(two.map((h, i) => h.move(fx(T, 70 + i * 55), 500, 800, 'ease-in-out')));
          farmer.turn('right'); return;
        }
        n = +n; hideAll(RD.hoes);
        const spots = []; hoeRows(n).forEach((cnt, r) => { for (let c = 0; c < cnt; c++) spots.push([fx(T, 520) + (c - (cnt - 1) / 2) * 105, 335 - r * 115]); });
        rSee([jar, spotSpan(spots, 55)], [wife]);   // 세로: 항아리와 솟아오르는 괭이 자리
        for (let i = 0; i < n; i++) {
          const h2 = prop(T, 'hoe', 110); h2.pos.style.pointerEvents = 'none'; put(T, h2, spots[i][0], spots[i][1], { raw: true });
          if (!T.readInstant()) { h2.pos.animate([{ opacity: 0 }, { opacity: 1 }], 250); jar.hop(12, 240); note(i + 1) || popSfx(T); jarGlint(); await sleep(450); }
          RD.hoes.push(h2);
        }
      },
      coins: async (op, n) => {
        if (op === 'hide') return hideAll(RD.coins);
        n = +n; hideAll(RD.coins);
        const csp = tight(T) ? (n <= 5 ? 60 : 46) : (n <= 5 ? 90 : 72);
        rSee([jar, coinSpan(n, csp)], [farmer]);   // 세로: 항아리와 엽전 줄
        for (let i = 1; i <= n; i++) {
          const c = prop(T, 'coin', 52); c.pos.style.pointerEvents = 'none'; put(T, c, fx(T, 520) + (i - (n + 1) / 2) * csp, 548, { raw: true });
          if (!T.readInstant()) { c.pos.animate([{ opacity: 0, translate: '0 -40px' }, { opacity: 1, translate: '0 0' }], 280); jar.hop(10, 220); note(i) || clinkSfx(T); jarGlint(); await sleep(450); }
          RD.coins.push(c);
        }
      },
      golds: async (op, n) => {
        if (op === 'hide') return hideAll(RD.golds);
        rSee([jar, GOLDS], [rich]);   // 세로: 항아리와 쌓일 금 더미 자리
        for (let i = 1; i <= +n; i++) {
          const d = prop(T, 'gold', 46); put(T, d, jar.x, 250); d.move(jar.x, 400, 300, 'ease-in').then(() => hide(d));
          const g = prop(T, 'gold', 70 + i * 24); put(T, g, 560 + i * 90, 505 - i * 6); RD.golds.push(g);
          jar.hop(12, 240); if (!note(i)) clinkSfx(T); if (i === 1) later(200, 'coins_2', .6); goldGlint(i); await sleep(500);
        }
      },
      fathers: async (op, n) => {
        if (op === 'hide') return olds.forEach(o => hide(o));
        if (op === 'hop') return olds.forEach((o, i) => o.hop(14 + (i % 3) * 4, 300));
        n = +n;
        for (let i = 1; i <= n; i++) {
          const o = olds[i - 1]; o.pos.style.pointerEvents = 'none';
          oldPut(i);
          if (!T.readInstant()) { oldSee(i); o.pos.animate([{ opacity: 0 }, { opacity: 1 }], 250); jar.hop(10, 200); note(i) || popSfx(T); await sleep(450); }
        }
      },
      rice: async op => {
        if (op !== 'share') return;
        const spots = [78, 297, 500, 719, 922];
        for (let n = 0; n < 5; n++) {
          const x = spots[n];
          if (P()) rSee([houseSpan(x), farmer], null, 600);   // 쌀자루가 날아가는 동안 함께 옮긴다(동사 8초 제한 안에)   // 세로: 쌀을 받을 집으로(농부는 가로처럼 가운데 그 자리)
          const sack = prop(T, 'rice', 62); put(T, sack, farmer.x, 440, { raw: true });
          note(n + 1) || popSfx(T);
          await sack.move(x, 450, 520, 'ease-in');
          sack.hop(16, 260); farmer.hop(12, 240); sparrowHop(x); await sleep(400);
        }
        rSee([farmer], null, 800);
        petals(T, 8);
      },
      tables: async op => {
        if (op !== 'show') return;
        const ts = [170, 820].map(x => { const t = prop(T, 'table', 80); put(T, t, x, 540); return t; });
        for (const [i, t] of ts.entries()) { rSee([t], i ? [father, wife] : [rich, farmer], 600); await sleep(600); cue('pop_appear', .7) || popSfx(T); t.hop(20, 300); T.pop(t.x, t.y - 120, tr(['냠냠!', '맛있다!'][i])); }
      },
    };
    /* 읽어 주기 소리 큐 (2026-10-28): 대본 동사 snd:<이름>:<볼륨>:<지연ms> · amb:<이름>:<볼륨>:<초>. 소리는 대사를 막지 않는다 */
    Object.assign(READ_ACTS, {
      daeg: () => daeg(),
      snd: (n, v = .7, d = 0) => { try { +d > 0 ? later(+d, n, +v) : cue(n, +v); } catch (e) { /* */ } },
      amb: (n, v = .2, d = 4) => { try { AudioFX.ambient(n, { vol: +v, dur: Math.min(+d, 5) }); } catch (e) { /* */ } },
      finale: () => { try { if (!T.readInstant()) finaleMusic(); } catch (e) { /* 무시 */ } }, // 읽어 주기 맨 끝 축하 음악(2026-10-31)
    });
    if (T.reading()) intro.go(300); // 시작 음악 (읽어 주기)
    if (T.reading()) {   // 읽어 주기: 아래 놀이 흐름은 돌지 않는다
      { const say0 = T.say; T.say = function (t, o) { try { rLine(); } catch (e) { /* 시점이 틀려도 낭독은 그대로 */ } return say0.call(this, t, o); }; }   // 세로: 줄마다 읽기 직전에 시점(기다리지 않음)
      return T.readPlay(READ_ACTS).finally(() => bgmOff(3)).then(async r => { await finaleWait(); return r; }).finally(() => { try { AudioFX.stopAmbient(); } catch (e) { /* */ } });
    }

    /* --- 1. 밭 --- */
    scene('field');
    put(T, farmer, 460, 480, { look: 'hoe', to: 'right' });
    view([farmer]);
    await T.curtain(true);
    intro.go(); // 시작 음악 (놀이)
    await say('옛날 옛날에 마음씨 착한 농부가 살았어요.');
    await say('농부는 밭을 열심히 갈았어요.');   // 누르기 없이 저절로(2026-10-30 사용자: 첫 장면은 그냥 넘기기)
    await say('영차, 영차! 이마에 땀방울이 송골송골 맺혔어요.');
    for (let i = 1; i <= 3; i++) { await plow(i); await sleep(450); }
    await T.cutImage([{ src: cutSrc('clink'), sfx: () => cue('ding_glock', .8) || AudioFX.sfx('pop'), hold: 2600 }], { hold: 2600 });
    await say('쨍! 괭이 끝에 뭔가 딱딱한 게 닿았어요.');
    await say('"어? 이게 무슨 소리지?" 농부는 괭이질을 멈추고 고개를 갸웃했어요.');

    /* --- 2. 항아리 캐내기 --- */
    await T.sceneCard(tr('땅속'), () => {
      scene('pit');
      put(T, farmer, 680, 520, { look: 'pull', to: 'left' });
      bury(525);   // 테두리만 살짝 보인다
      view([farmer, jar]);
    }, farmer.pos);
    await say('땅속에서 둥근 뚜껑이 보여요.');
    /* 땅 파기는 저절로, 항아리 당기기는 손으로(2026-10-30 사용자) — 세 번 파서 뚜껑이 드러나면, 농부를 누를 때마다 한 번 영차 당긴다 */
    for (let i = 1; i <= 3; i++) { dig(i); bury([0, 518, 511, 505][i]); await sleep(500); }
    const PULL = '농부를 톡! 눌러서 항아리를 당겨 봐요!';
    for (let i = 1; i <= 3; i++) {
      if (i === 1) await ask(PULL, () => T.tap(farmer.pos, { prompt: PULL })); else await T.tap(farmer.pos, { prompt: PULL });
      pull(i);
      if (i < 3) { bury([0, 475, 445][i]); jar.hop(8, 260); }
      await sleep(350);
    }
    unbury(); jar.hop(40, 500); cue('pull_pop', .8);
    farmer.look('amaze');
    await say('쑥! 커다란 항아리가 나왔어요. 농부는 눈이 동그래졌어요.');
    await say('항아리는 흙투성이였지만, 어디 하나 깨진 데가 없이 반들반들했어요.');

    /* --- 3. 괭이가 두 개? --- */
    await T.sceneCard(tr('마당'), () => {
      scene('jarfront');
      put(T, jar, 520, 500); put(T, farmer, 270, 500, { look: 'hoe', to: 'right' });
      put(T, wife, 780, 500, { look: 'clap', to: 'left' });
      put(T, hoe, 400, 470);
      view([farmer, jar]);
    }, jar.pos);
    /* 세로: 항아리를 놓은 농부 → '아내도 구경하러' 에서 아내 쪽 → 괭이를 떨어뜨리는 농부 */
    await Promise.all([say('농부는 항아리를 집 마당에 놓았어요. 아내도 구경하러 나왔어요.'), (async () => { await sleep(1700); see([jar, wife], [farmer], 900); })()]);
    await say('아내는 항아리를 요리조리 살펴보고, 똑똑 두드려 보았어요.');
    see([farmer, hoe, jar], [wife], 800);
    await say('농부가 괭이를 항아리 옆에 두려다 그만 항아리 속에 떨어뜨렸어요.');
    await sleep(500);
    await hoe.move(fx(T, 520), 400, 450, 'ease-in'); hide(hoe); jar.hop(14, 260); elfx('el_jar_copy', .9); lyWig('chili', 3, 400);
    /* 컷과 대사를 함께, 컷이 걷히면 항아리 위로 솟은 괭이 두 개가 보이게(컷이 끝난 뒤 빈 무대에서 대사가 나오던 것, 2026-11-02 싱크 점검) */
    const two = [-52, 52].map(dx => { const h = prop(T, 'hoe', 110); h.pos.style.pointerEvents = 'none'; put(T, h, fx(T, 520) + dx, 335, { raw: true }); return h; });
    see([wife, [418, 622]], [jar]);   // 세로: 놀라는 아내와 항아리 위 괭이 두 개(컷 뒤에서 옮긴다)
    const twoCut = T.cutImage([{ src: cutSrc('twohoes'), sfx: () => AudioFX.sfx('shimmer') || AudioFX.sfx('magic_wand') || AudioFX.sfx('pop'), hold: 2600 }], { hold: 2600 });
    await say('"어머나! 괭이가 두 개가 되었어요!" 아내가 깜짝 놀랐어요.');
    await twoCut;
    /* 2026-11-24 흐름 수정: 먼저 나온 괭이 두 개를 농부가 옆에 내려놓고("이번엔 몇 개가 나오나"), 새로 솟는 괭이를 하나부터 센다.
       예전에는 두 개가 말없이 사라지고 같은 자리에서 하나부터 다시 셌다. 내려놓은 두 개는 이 장면 끝까지 농부 뒤에 둔다 */
    farmer.turn('left');
    see([ASIDE, farmer], [two[0], two[1]], 900);   // 세로: 괭이를 내려놓을 농부 뒤 땅
    await Promise.all([say(TWO_ASIDE), (async () => {
      await Promise.all(two.map((h, i) => h.move(fx(T, 70 + i * 55), 500, 800, 'ease-in-out')));
      farmer.turn('right'); farmer.hop(10, 260);
    })()]);
    const hoes = [], nHoe = rnd(3, 6);
    let nCoin; do nCoin = rnd(4, 8); while (nCoin === nHoe);
    const hoeSpots = []; hoeRows(nHoe).forEach((cnt, r) => { for (let c = 0; c < cnt; c++) hoeSpots.push([fx(T, 520) + (c - (cnt - 1) / 2) * 105, 335 - r * 115]); });
    /* 한 번 톡 누르면 나머지는 저절로 하나씩 센다(2026-11-24 아스트라 B). 수 이름이 겹쳐 첫 낱말이 잘리지 않게 간격을 넉넉히 */
    const autoCount = async (n, step) => { for (let i = 1; i <= n; i++) { try { AudioFX.countBeat && AudioFX.countBeat(i); } catch (e) { /* 무시 */ } step(i); if (i < n) await sleep(950); } };
    const GUIDE = '항아리를 톡 눌러 봐요. 무엇이 몇 개 나오는지 함께 세어요!';
    await see([jar, spotSpan(hoeSpots, 55)], [wife], 900);   // 세로: 누를 항아리와 괭이가 솟을 자리(누르기 전에 다 옮긴다)
    await ask(GUIDE, () => T.tap(jar.pos, { prompt: GUIDE }));
    await autoCount(nHoe, i => {
      const h2 = prop(T, 'hoe', 110); h2.pos.style.pointerEvents = 'none'; put(T, h2, hoeSpots[i - 1][0], hoeSpots[i - 1][1], { raw: true });
      h2.pos.animate([{ opacity: 0 }, { opacity: 1 }], 250); hoes.push(h2);
      jar.hop(12, 240); note(i) || popSfx(T); vo('n' + i); jarGlint(); if (i === nHoe) later(500, 'tada', .7);
    });
    see([jar, wife], [...hoes], 800);
    await say(`괭이가 ${words(nHoe)}! 농부와 아내는 손뼉을 쳤어요.`);
    await say('"이번에는 다른 것도 넣어 볼까?" 농부가 싱글벙글 웃으며 말했어요.');
    await wife.hop(30, 400);

    /* --- 4. 엽전 --- */
    await T.cutImage([{ src: cutSrc('coins'), sfx: () => AudioFX.sfx('shimmer') || AudioFX.sfx('magic_wand') || AudioFX.sfx('pop'), hold: 2600 }], { hold: 2600 });
    scene('jarfront');
    hoes.forEach(h => hide(h));
    put(T, jar, 520, 500); put(T, farmer, 270, 500, { look: 'count', to: 'right' }); put(T, wife, 780, 500, { look: 'clap', to: 'left' });
    view([farmer, jar]);   // 세로: 엽전을 넣는 농부와 항아리
    cue('coins_1', .6);
    /* 대사와 함께: 엽전 한 닢이 농부 손에서 항아리로 쏙 → 와르르 튀어나와 항아리 앞에 흩어진다(대사 동안 엽전이 안 보이던 것, 2026-11-02 싱크 점검) */
    const burst = [];
    await Promise.all([say('이번에는 엽전 하나를 넣어 봤어요. 와르르! 엽전이 쏟아져 나왔어요.'), (async () => {
      const c0 = prop(T, 'coin', 40); c0.pos.style.pointerEvents = 'none'; put(T, c0, fx(T, 340), 400, { raw: true });
      await c0.move(fx(T, 520), 340, 600, 'ease-in'); hide(c0); jar.hop(12, 240); jarGlint(); elfx('el_jar_copy', .9);
      see([jar, [345, 695]], null, 700);   // 세로: 항아리와 쏟아져 흩어지는 엽전
      await sleep(900);
      [-150, -95, -40, 40, 95, 150].forEach((dx, i) => {
        const c = prop(T, 'coin', 46); c.pos.style.pointerEvents = 'none'; put(T, c, fx(T, 520), 340, { raw: true }); burst.push(c);
        sleep(i * 70).then(() => c.move(fx(T, 520) + dx, 552 - (i % 2) * 14, 500, 'ease-out'));
      });
      clinkSfx(T); jar.hop(16, 300);
    })()]);
    await say('짤랑짤랑, 엽전이 마당에 데굴데굴 굴렀어요.');
    await sleep(400);
    burst.forEach(c => hide(c));   // 세기는 하나씩 다시 놓인다
    const csp = tight(T) ? (nCoin <= 5 ? 60 : 46) : (nCoin <= 5 ? 90 : 72);   // 엽전 사이 간격: 8개까지 가로·세로 화면 안에 들어오게(세로는 한눈에 세도록 좁힌 세기 줄)
    await see([jar, coinSpan(nCoin, csp)], [farmer], 700);
    await ask(GUIDE, () => T.tap(jar.pos, { prompt: GUIDE }));
    await autoCount(nCoin, i => {
      const c = prop(T, 'coin', 52); c.pos.style.pointerEvents = 'none'; put(T, c, fx(T, 520) + (i - (nCoin + 1) / 2) * csp, 548, { raw: true });
      c.pos.animate([{ opacity: 0, translate: '0 -40px' }, { opacity: 1, translate: '0 0' }], 280);
      jar.hop(10, 220); note(i) || clinkSfx(T); vo('n' + i); jarGlint(); if (i === nCoin) later(500, 'tada', .7);
    });
    await say(`엽전이 ${words(nCoin)}! 이제 쌀도 사고 옷도 살 수 있어요.`);
    await say('농부는 늘어난 돈으로 이웃에게 줄 쌀을 샀어요.');

    /* --- 5. 이웃에게 나눠 주기 --- */
    await T.sceneCard(tr('이웃 마을'), () => {
      scene('village');
      put(T, farmer, 500, 540, { look: 'share', to: 'left' });
      view([farmer]);
    }, farmer.pos);
    daeg(); // 이웃에게 나누는 마음 — 대금
    await say('착한 농부는 혼자만 쓰지 않았어요. 이웃 다섯 집에 쌀을 나눠 주러 갔어요.');
    const spots = [78, 297, 500, 719, 922];
    let rest = spots.map((x, i) => ({ x, i }));
    for (let n = 0; n < 5; n++) {
      let got;
      /* 다섯 집 모두 손으로 톡(2026-10-30 사용자: 쌀 나눠 주기는 수동) */
      const RICE = '집을 톡! 쌀을 나눠 줘요.';
      const askR = f => (n === 0 ? ask(RICE, f) : f());
      if (P()) {
        /* 세로 화면: 집을 왼쪽부터 하나씩 카메라가 따라가며 보여 주고, 눌러야 하는 집은 늘 화면 안에 있다.
           농부는 가로처럼 마을 가운데(500) 그 자리에서 쌀자루를 던져 준다(2026-12-08: 세로에서만 농부가 집집이 미끄러져 가던 것을 없앰) */
        got = { key: rest[0] };
        await see([houseSpan(got.key.x), farmer], null, 800);
        /* 양 끝 집은 누르는 동그라미를 화면 안쪽으로(가운데 110·890, 반지름 60 = 폰에서 약 98px) — 쌀자루는 그대로 집(78·922)으로 */
        const hx = Math.min(Math.max(got.key.x, 110), 890), el = hot(T, hx, 400, hx === got.key.x ? 80 : 60);
        await askR(() => T.tap(el, { prompt: RICE }));
        el.remove();
      } else {
        const opts = rest.map(r => ({ key: r, el: hot(T, r.x, 400, 70), ok: true }));
        got = await askR(() => T.choose(opts, { prompt: RICE }));
        opts.forEach(o => o.el.remove());
      }
      rest = rest.filter(r => r !== got.key);
      const sack = prop(T, 'rice', 62); put(T, sack, farmer.x, 440, { raw: true });
      popSfx(T);
      await sack.move(got.key.x, 450, 520, 'ease-in');
      note(n + 1, .7); sack.hop(16, 260); vo('n' + (n + 1)); sparrowHop(got.key.x);
      farmer.hop(12, 240);
    }
    see([farmer], null, 800);
    petals(T, 8);
    await say('다섯 집 모두 쌀을 받고 활짝 웃었어요. 마을이 함께 행복해졌어요.');
    await say('그런데 마을에는 욕심이 산더미 같은 부자가 살고 있었어요.');

    /* --- 6. 욕심쟁이 부자 --- */
    await T.sceneCard(tr('부잣집'), () => {
      scene('richgate');
      put(T, rich, 740, 520, { look: 'shout', to: 'left' });
      put(T, farmer, 380, 520, { look: 'share', to: 'right' });
      put(T, jar, 500, 520); hide(jar);
      view([rich], [farmer]);
    }, rich.pos);
    await say('소문을 들은 부잣집 주인이 농부를 불렀어요. "그 항아리를 나한테 빌려주게!"');
    see([farmer], [rich], 900);   // 세로: 대답하는 농부
    await say('마음씨 착한 농부는 웃으며 말했어요. "필요하시면 쓰세요. 잘 쓰고 돌려주세요!"');
    put(T, jar, 430, 520);
    see([[352, 778]], null, 700);   // 세로: 농부 옆에서 부자에게 건너가는 항아리
    await sleep(500);
    await jar.move(fx(T, 700), 520, 600); hide(jar);
    rich.look('grab', 'right'); see([rich], null, 700); elfx('el_tiger_sneak', .55); // 욕심쟁이 부자: 살금살금 악당 금관(2026-11-21)
    await say('"고맙네! 얼른 가져가야지, 헤헤." 부자는 항아리를 꼭 안고 달려갔어요.');
    await say('부자는 뒤도 돌아보지 않고 헐레벌떡 집으로 내달렸어요.');
    cue('zip_away', .6); await rich.move(fx(T, 1200), 520, 1300, 'ease-in');

    /* --- 7. 금덩이 --- */
    await T.sceneCard(tr('큰 방'), () => {
      scene('hall'); cue('door_heavy_2', .6);
      put(T, rich, 330, 505, { look: 'shout', to: 'right' });
      put(T, jar, 650, 505); jar.pos.style.display = '';
      view([rich], [jar]);
    }, jar.pos);
    await say('부자는 방에 항아리를 놓고 말했어요. "금덩이를 넣으면 금이 산더미가 되겠지!"');
    const golds = [];
    const goldIn = i => {
      /* 금덩이를 하나 항아리에 쏙 넣으면, 항아리에서 금이 와르르 쏟아져 쌓인다 */
      const d = prop(T, 'gold', 46); put(T, d, jar.x, 250); d.move(jar.x, 400, 300, 'ease-in').then(() => hide(d));
      const g = prop(T, 'gold', 70 + i * 24); put(T, g, 560 + i * 90, 505 - i * 6); g.pos.style.opacity = 0; golds.push(g);
      setTimeout(() => { g.pos.animate([{ opacity: 0 }, { opacity: 1 }], 250).onfinish = () => { g.pos.style.opacity = 1; }; g.pos.style.opacity = 1; }, 300);
      jar.hop(12, 240); note(i) || clinkSfx(T); if (i === 1) later(250, 'coins_2', .5); vo('n' + i); setTimeout(() => goldGlint(i), 300);
    };
    // 저절로 (2026-10-19 톡 조작 정리)
    await see([jar, GOLDS], [rich], 900);   // 세로: 항아리와 쌓일 금 더미(항아리에서 금이 늘어나는 것을 함께)
    for (let i = 1; i <= 3; i++) { await goldIn(i); await sleep(500); }
    await T.cutImage([{ src: cutSrc('buried'), sfx: () => cue('coins_1', .7) || AudioFX.sfx('pop'), hold: 2600 }], { hold: 2600 });
    scene('hall');
    put(T, jar, 650, 505); golds.forEach(g => { g.pos.style.display = ''; T.world.appendChild(g.pos); });
    put(T, rich, 330, 505, { look: 'pinned', to: 'left' });
    view([rich], [jar]);   // 세로: 금 더미에 파묻힌 부자(누를 대상)
    await say('금덩이가 와르르! 부자는 금 더미에 폭 파묻혔어요. "사람 살려~"');
    await ask('부자를 톡! 눌러서 꺼내 줘요.', () => T.tap(rich.pos, { prompt: '부자를 톡! 금 더미에서 꺼내 줘요.' }));
    golds.forEach(g => hide(g)); cue('pull_pop', .8) || popSfx(T);
    rich.look('shout', 'right'); rich.hop(30, 400);
    await say('쏙! 부자가 빠져나왔어요. 다치지는 않았어요.');

    /* --- 8. 아버지가 풍덩 --- */
    await T.sceneCard(tr('아버지'), () => {
      scene('hallwide');
      put(T, jar, 700, 505); put(T, rich, 240, 505, { look: 'shout', to: 'right' });
      put(T, father, 480, 505, { look: 'peek', to: 'right' });
      view([father, jar], [rich]);   // 세로: 항아리를 들여다보러 가는 아버지
    }, father.pos);
    await say('그때 부자의 아버지가 다가와 항아리 속을 들여다보았어요. "이게 뭐냐?"');
    await sleep(500);
    await father.move(fx(T, 660), 505, 700);
    await T.cutImage([{ src: cutSrc('plop'), sfx: () => { if (cue('whistle_down', .7)) later(650, 'splash', .4); else AudioFX.sfx('pop'); }, hold: 2600 }], { hold: 2600 });
    scene('hallwide');
    put(T, jar, 700, 505); put(T, rich, 240, 505, { look: 'shout', to: 'right' });
    view([jar], [rich]);
    await say('풍덩! 아버지가 항아리에 거꾸로 쏙 빠졌어요. 다치지는 않았어요.');
    /* 세로: "아버지가 어디 계시지?"(부자 목소리) 동안은 부자, 이어지는 안내 "항아리를 톡" 전에 항아리로(부자 녹음 길이 한 2.4초·영 1.6초에 맞춰 옮긴다) */
    const tAsk = Date.now(); let jarSeen = false;
    if (P()) { see([rich], [jar], 600); const en = (() => { try { return localStorage.getItem('lang') === 'en'; } catch (e) { return false; } })(); setTimeout(() => { if (!jarSeen) { jarSeen = true; see([jar], [rich], 700); } }, en ? 900 : 1700); }
    /* 자동 재생·검증처럼 안내를 다 읽은 뒤에 누르기를 여는 경우(시작이 늦게 불림)는 열 때 바로 항아리로 */
    await ask('"아버지가 어디 계시지?" ' + GUIDE, () => { if (P() && !jarSeen && Date.now() - tAsk > 500) { jarSeen = true; see([jar], [rich], 500); } return T.tap(jar.pos, { prompt: GUIDE }); });
    await autoCount(8, i => {
      const o = olds[i - 1]; o.pos.style.pointerEvents = 'none';   // 항아리 위·옆에 쌓이는 아버지 그림이 눌림을 가로채지 않게
      oldPut(i); oldSee(i);   // 가로 자리 그대로, 세로는 나오는 아버지를 따라 왼쪽으로
      o.pos.animate([{ opacity: 0 }, { opacity: 1 }], 250); jar.hop(10, 200); note(i) || popSfx(T); vo('n' + i);
    });
    await T.cutImage([{ src: cutSrc('eight'), sfx: () => cue('tada', .7) || AudioFX.sfx('pop'), hold: 2600 }], { hold: 2600 });
    see([olds[3], olds[4]], null, 800);   // 세로: 아버지 줄 가운데
    await say('아버지가 하나, 둘, 셋, 넷, 다섯, 여섯, 일곱, 여덟! 여덟 명이나 되었어요.');
    await say('"내가 진짜 아버지다!" "아니야, 내가 진짜야!" 모두 서로 자기가 진짜라고 우겼어요.');
    olds.forEach((o, i) => o.hop(14 + (i % 3) * 4, 300));
    await T.cutImage([{ src: cutSrc('hungry'), sfx: () => cue('comic_brass', .7) || AudioFX.sfx('pop'), hold: 2600 }], { hold: 2600 });
    rich.look('hurry', 'right');
    const dash = (async () => { await see([DASH], [olds[7]], 700); for (const x of [150, 330, 180, 300]) { rich.turn(x > rich.x ? 'right' : 'left'); await rich.move(fx(T, x), 505, 600); } })();
    await say('"배고프다! 밥 줘라!" 부자는 쟁반을 들고 이리저리 뛰어다녔어요.');
    await say('아버지 여덟 명이 우르르 몰려다니며 왁자지껄 떠들었어요.');
    await dash; rich.look('shout', 'right');

    /* --- 9. 항아리가 깨졌어요 --- */
    see([rich], [jar], 700);   // 세로: 외치는 부자
    await say('부자는 지쳐서 외쳤어요. "이게 다 항아리 때문이야! 이제 그만!"');
    await sleep(500);
    await T.cutImage([{ src: cutSrc('smash'), sfx: () => AudioFX.sfx('pottery_break') || AudioFX.sfx('pow'), hold: 2600 }], { hold: 2600 });
    scene('hallwide');
    olds.forEach(o => hide(o)); hide(jar);
    put(T, cracked, 700, 505); put(T, rich, 300, 505, { look: 'shout', to: 'right' }); put(T, father, 500, 505, { look: 'peek', to: 'right' });
    view([father, cracked], [rich]);   // 세로: 깨진 항아리와 남은 진짜 아버지
    daeg(); // 소동이 끝난 뒤의 조용함 — 대금
    await say('쨍그랑! 항아리가 깨지자 일곱 명은 사라지고, 진짜 아버지만 남았어요.');
    await say('방 안이 갑자기 조용해졌어요. 부자는 고개를 푹 숙였어요.');
    see([rich, father], null, 900);   // 세로: 아버지께 사과하는 부자와 아버지
    await say('"아버지, 죄송해요. 욕심을 부려서 소동이 났어요."');
    await say('아버지는 부자의 어깨를 토닥토닥 두드려 주었어요.');
    await say('소동이 끝난 뒤, 부자는 농부네 집으로 갔어요.');
    await Promise.all([rich.hop(24, 400), father.hop(20, 400)]);

    /* --- 10. 함께하는 잔치 --- */
    await T.sceneCard(tr('잔치'), () => {
      scene('feast');
      put(T, farmer, 450, 515, { look: 'feast', to: 'right' });
      put(T, wife, 570, 515, { look: 'share', to: 'left' });
      put(T, rich, 300, 515, { look: 'hurry', to: 'right' });
      put(T, father, 700, 515, { look: 'peek', to: 'left' });
      lastSee = null; camSnap(500, 280, 1); feastSee(0);
    }, farmer.pos);
    await say('부자는 농부를 찾아가 사과하고, 가진 것을 마을 사람들과 나누기로 했어요. 함께 잔치를 열어요!');
    const tables = [[170, 'table'], [820, 'table']].map(([x]) => { const t = prop(T, 'table', 80); put(T, t, x, 540); return t; });
    for (const [i, t] of tables.entries()) {
      see([t], i ? [father, wife] : [rich, farmer], 600);   // 세로: 차려지는 상을 차례로
      await sleep(600);
      cue('pop_appear', .7) || popSfx(T); t.hop(20, 300); T.pop(t.x, t.y - 120, tr(['냠냠!', '맛있다!'][i]));
    }
    feastSee(800);   // 세로: 고맙다고 말하는 부자와 농부·아내
    await say('"모두 고맙네!" 모두 둘러앉아 맛있게 먹었어요.');
    await say('냠냠, 쩝쩝! 웃음소리가 마을 끝까지 울려 퍼졌어요.');
    await sleep(600);   /* 마지막 톡 없음: 만세는 저절로 */
    T.confetti(); finaleMusic(); feastSee(900);
    await Promise.all([farmer.hop(40, 500), wife.hop(30, 500), rich.hop(30, 500), father.hop(24, 500)]);
    await finaleWait();
    try { AudioFX.stopAmbient(.5); } catch (e) { /* */ }
    T.finale();
    return '나누면 기쁨이 커져요!';
  }

  Tale.mount({ title: '요술 항아리', subtitle: '농부의 밭에서 나온 항아리', read: true, run: T => run(Tale.api) });
})();
