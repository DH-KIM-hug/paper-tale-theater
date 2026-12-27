/* 톡톡 동화극장 공용 엔진 — 새 동화(tales/*)가 함께 쓴다.
   의존: ../../audio.js (AudioFX, Narrator — #bubble/#bubbleText를 쓴다)
   규칙(TALES_PLAN §0):
   - 조작 5가지: tap(톡) · mash(톡톡톡) · choose(골라요) · swipe(쓱) · hold(꾹)
   - 막힘 방지: 5초 무입력 → 손가락 안내, 12초 → 다시 말해 줌, 20초 → 연타·쓸기·꾹은 자동 마무리
   - 게임오버 없음. 골라요는 틀릴수록 더 도와준다 (1회: 장소 힌트, 2회~: 정답이 들썩이며 이름을 알려줌)
   - 대사 중에는 조작이 잠기고, 무대를 1초 꾹 누르면 대사를 건너뛴다 (보호자용) */
const Tale = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const $ = s => document.querySelector(s);
  let vFast = () => false;   /* 검증 모드에서 건너뛰는 중이면 기다림을 아주 짧게 */
  let vRush = false; const vSleeps = new Set();   /* 검증 모드: 움직이는 중에 '다음'을 누르면 남은 기다림을 바로 끝낸다 */
  const sleep = ms => new Promise(r => {
    if (vFast() || vRush) { setTimeout(r, Math.min(ms, 15)); return; }
    const done = () => { vSleeps.delete(done); clearTimeout(t); r(); }, t = setTimeout(done, ms);
    vSleeps.add(done);
  });
  let root, stage, cam, bgL, world, fxL, handEl, busy = true;
  const camState = { x: 500, y: 280, z: 1 };

  /* ---------- SVG 도우미 ---------- */
  function el(tag, attrs = {}, parent) {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'text') n.textContent = v; else n.setAttribute(k, v);
    }
    if (parent) parent.appendChild(n);
    return n;
  }
  /* 종이 조각 묶음: shapes = [[tag, attrs], ...] */
  function paper(parent, shapes, attrs = {}) {
    const g = el('g', { filter: 'url(#pp)', ...attrs }, parent);
    shapes.forEach(([t, a]) => el(t, a, g));
    return g;
  }

  /* ---------- 애니메이션 ---------- */
  async function anim(target, keyframes, opts) {
    const o = typeof opts === 'number' ? { duration: opts } : opts;
    const a = target.animate(keyframes, { ...o, fill: 'forwards' });
    try { await a.finished; } catch (e) { /* 취소 */ }
    try { a.commitStyles(); } catch (e) { /* 미표시 요소 */ }
    a.cancel();
  }
  /* 배우: 발끝이 (x,y)인 그룹. body에 그림을 그리고 move/hop/face로 움직인다 */
  function actor(parent, x, y, draw, opts = {}) {
    const pos = el('g', {}, parent);
    const body = el('g', {}, pos);
    body.style.transformBox = 'view-box';
    body.style.transformOrigin = '0 0';
    draw(body);
    const a = {
      pos, body, x, y, scale: opts.scale || 1, flip: 1,
      place(nx, ny) { a.x = nx; a.y = ny; pos.setAttribute('transform', `translate(${nx},${ny}) scale(${a.flip * a.scale},${a.scale})`); },
      async move(nx, ny = a.y, dur = 800, easing = 'ease-in-out') {
        const from = `translate(${a.x}px,${a.y}px) scale(${a.flip * a.scale},${a.scale})`;
        const to = `translate(${nx}px,${ny}px) scale(${a.flip * a.scale},${a.scale})`;
        pos.removeAttribute('transform');
        pos.classList.add('mv'); a.mvN = (a.mvN || 0) + 1;   // 걷는 동안은 흐림 없는 그림자(ppFast) — tale.css .mv
        const gw = paperGait(a, nx - a.x, ny - a.y, dur, easing);   // 종이 인형 걸음(GSAP 켜짐·걷는 인물일 때만, 아니면 null)
        if (gw && gw.css) easing = gw.css;
        try { await anim(pos, [{ transform: from }, { transform: to }], { duration: dur, easing }); } finally { if (gw) gw.stop(); if (!--a.mvN) pos.classList.remove('mv'); }
        pos.style.transform = '';
        a.place(nx, ny);
      },
      face(dir) { a.flip = dir === 'right' ? -1 : 1; a.place(a.x, a.y); },
      setScale(s) { a.scale = s; a.place(a.x, a.y); },
      hop(h = 30, dur = 420) {
        if (a._gait) a._gait.yield();   // 동화가 걷는 중에 자기 통통 걸음을 주면 엔진 튀기는 비켜 준다(두 번 튀지 않게, 기울기는 남김)
        return anim(body, [{ transform: 'translateY(0)' }, { transform: `translateY(${-h}px)` }, { transform: 'translateY(0)' }], { duration: dur, easing: 'ease-out' });
      },
      wiggle(deg = 8, dur = 500) {
        return anim(body, [{ transform: 'rotate(0)' }, { transform: `rotate(${-deg}deg)` }, { transform: `rotate(${deg}deg)` }, { transform: 'rotate(0)' }], dur);
      },
    };
    a.place(x, y);
    return a;
  }

  /* 종이 인형 걸음(2026-11-24 사용자 결정: 걷기 그림 없이 미끄러져도 되지만 GSAP 로 더 자연스럽게).
     move() 안에서만, GSAP 시험이 켜지고(MT_ON) '동작 줄이기'가 아닐 때만. 사람·네 발 동물만(그림 이름으로 가린다, 아래 GAIT_OK).
     - 위치 이동은 move() 의 WAAPI 그대로(시간·도착 자리 같음). 기본 easing('ease-in-out')만 power2.inOut 곡선으로 바꾼다.
     - 튀기(키의 4%)·기울기(±2.5°, 발 디딜 때 가장 기울고 뛰어오를 때 곧게)·도착 때 살짝 내려앉기는 body 의 개별 속성 translate·rotate 에만 쓴다.
       body 의 transform(hop·wiggle·동화 연출)과 pos 의 transform(이동)은 건드리지 않는다. scale 은 쓰지 않는다(§4-1).
     - 걸음 수는 걸은 거리(보폭 = 키의 절반)로 정하되 1초에 2~3번 안. 박자는 '간 거리'에 맞춰서 출발·도착 때는 걸음도 느려진다.
     - 이동이 끝나면(또는 다른 코드가 body.style.translate·rotate 를 바꾸면) 그 자리에서 손을 떼고 원래 값으로 되돌린다.
     - 걷는 중에 동화가 hop() 을 부르면(자체 통통 걸음) 엔진 튀기는 끈다. a.gait = false 로 끄고 'walk' 로 켤 수 있다. */
  const GAIT_OK = new Set(('bb_beast bb_belle bb_father bb_prince bb_sisa bb_sisb bb_horse bj_boar bj_rabbit bj_squirrel bj_jara bj_sage ' +
    'br_cat br2_cat br_dog br_donkey br_robber br_miller br_boss cd_cind cd_footman cd_prince cd_sis cd_step cd_mouse ' +
    'cd2_cind cd2_coachman cd2_foot cd2_footman cd2_prince cd2_sis cd2_step cd2_horse cd2_rat cd2_mouse cd2_lizard ' +
    'cf_agi cf_nuna cf_oppa cf_dog cf4_agi cf4_agig cf4_nuna cf4_nunab cf4_oppa cf4_oppag cf4_dog fc_fox fp_king fp_prin fp_prince ' +
    'frog_ox frog_sheep gl_bear gl_goldi hb_heung hb_hwife hb_nol hb_nwife hen_cat hen_dog hen_pig hg_father hg_gret hg_hans hg_witch hg_step ' +
    'kj_kong kj_pat kj_ox kj_step kj_won kk_agi kk_dog kk_nuna kk_oppa lm_lion lm_mouse mg_scholar mg_lady mg2_scholar mg2_lady ' +
    'mj_farmer mj_father mj_fwife mj_rich mer_prince mer_lady mer_granny pj3_granny pj3_tiger tiger pp_king pp_prince pp_princess pp_queen ' +
    'rab_rabbit rab_turtle rab_raccoon rc_child rc_childg rc_thief rh_granny rh_hood rh_hunter rh_mama rh_wolf ' +
    'rp_father rp_gothel rp_horse rp_mother rp_prince rp_rap rp_rabbit sb_cook sb_dog sb_grandpa sb_granny sb_guard sb_kid sb_king sb_maid ' +
    'sb_old sb_pr sb_prince sb_princess sb_queen sb_young sm_boy sm_girl sm_kids sm_mom sm_tiger sw_dwarf sw_dwarfa sw_dwarfb sw_dwarfc sw_dwarfs ' +
    'sw_granny sw_hunter sw_prince sw_queen sw_snow sw_trav tn_cat tn_dog tn_girl tn_grandma tn_grandpa tn_mouse tn2_cat tn2_dog tn2_girl ' +
    'tn2_grandma tn2_grandpa tn2_mouse tp_mama tp_pig tp_wolf uc_deer uc_horse uc_kid uc_kid2 uc_kid2b uc_sheep uc_unicorn ud_cat ud_farmer ud_grandma ' +
    'wc_bear wc_cat wc_fox wc_kid wc_kidb wc_rabbit wc_witch wg_kid wg_mama wg_wolf').split(' '));
  const GAIT_NO = /^(fly|flying|swim|float|sleep|lie|lying|sit|fall|fallen|flat|dizzy|bed|roll|ride|hide|peek|ghost|tf|face|crouch|splash|jump|bubble|wobble|dance|huddle|appear|pop|climb|slip|shadow|baby|bow|hooked|tired)$/;
  const GAIT_EASE = { 'ease-in-out': ['power2.inOut', 'cubic-bezier(.455,.03,.515,.955)'], linear: ['none'], 'ease-in': ['power2.in'], 'ease-out': ['power2.out'], ease: ['power1.inOut'] };
  function gaitShown(n, top) {
    for (; n && n !== top; n = n.parentNode) {
      if (n.getAttribute && (n.getAttribute('display') === 'none' || n.getAttribute('opacity') === '0' || n.getAttribute('visibility') === 'hidden')) return false;
      if (n.style && (n.style.display === 'none' || n.style.opacity === '0' || n.style.visibility === 'hidden')) return false;
    }
    return true;
  }
  function gaitWalker(a) {
    if (a.gait === false || a.gait === 'none') return false;
    if (a.gait === 'walk') return true;
    const im = [...a.body.querySelectorAll('image')].find(i => gaitShown(i, a.body));
    if (!im) return false;
    const href = im.getAttribute('href') || im.getAttributeNS('http://www.w3.org/1999/xlink', 'href') || '';
    const t = href.split(/[?#]/)[0].split('/').pop().replace(/\.(webp|png|jpe?g)$/, '').split('_');
    if (t.slice(1).some(w => GAIT_NO.test(w))) return false;
    const sp = (t[1] || '').replace(/\d+$/, '');   // pig1·pig2 → pig
    return GAIT_OK.has(t[0] + '_' + t[1]) || GAIT_OK.has(t[0] + '_' + sp) || GAIT_OK.has(t[0]);
  }
  function paperGait(a, dx, dy, dur, easing) {
    try {
      const g = gsx(); if (!g || vFast() || vRush || document.hidden) return null;
      if (dur < 350 || Math.abs(dx) < 30 || Math.abs(dx) < Math.abs(dy) * .5) return null;   // 제자리·위아래로 옮기기(들어 올림, 떨어짐, 오르기)는 아니다
      const st = a.body.style, t0 = st.translate, r0 = st.rotate;
      if ((t0 && t0 !== 'none') || (r0 && r0 !== 'none')) return null;   // 다른 연출이 이미 쓰는 중이면 비켜 준다
      if (a._gait || !gaitWalker(a)) return null;
      const H = a.body.getBBox().height; if (!(H > 20)) return null;
      const sec = dur / 1000, Hw = H * Math.abs(a.scale || 1), dist = Math.hypot(dx, dy);
      const n = Math.max(1, Math.round(Math.min(Math.max(dist / (Hw * .5), 2 * sec), 3 * sec)));   // 걸음 수
      const E = GAIT_EASE[easing] || (/^cubic-bezier|^steps/.test(easing) ? ['none'] : ['power2.inOut']);
      const ez = g.parseEase(E[0]), A = H * .04, S = H * .015, R = 2.5, T0 = performance.now();
      let bob = !a.body.getAnimations().length, lastT = null, lastR = null, live = true;
      const tick = () => {
        if (!live) return;
        if (!a.body.isConnected || (lastT !== null && (st.translate !== lastT || st.rotate !== lastR))) { off(false); return; }   // 다른 코드가 손댐
        const p = Math.min(1, (performance.now() - T0) / dur), u = ez(p), ph = Math.PI * n * u;
        const env = Math.min(1, p / .15, (1 - p) / .15);
        let y = bob ? -A * Math.abs(Math.sin(ph)) : 0;
        if (p > .86) y += S * Math.sin(Math.PI * (p - .86) / .14);   // 도착: 한 번 살짝 내려앉았다 멈춤
        st.translate = `0px ${y.toFixed(2)}px`; st.rotate = `${(R * Math.cos(ph) * env).toFixed(3)}deg`;
        lastT = st.translate; lastR = st.rotate;
      };
      const off = restore => {
        if (!live) return; live = false; g.ticker.remove(tick); a._gait = null;
        if (restore && st.translate === lastT && st.rotate === lastR) { st.translate = t0; st.rotate = r0; }
      };
      g.ticker.add(tick); tick();
      a._gait = { yield() { bob = false; } };
      return { css: E[1] && easing === 'ease-in-out' ? E[1] : null, stop: () => off(true) };
    } catch (e) { return null; }
  }

  const paperTurn =() => AudioFX.sfx('paper_turn', .8) || AudioFX.swish();

  /* ---------- 카메라 (SVG 사용자 좌표) ---------- */
  function camT(x, y, z) { return `translate(500px,280px) scale(${z}) translate(${-x}px,${-y}px)`; }
  /* 화면에 실제로 보이는 무대 폭(사용자 좌표). 세로 화면(slice)에서는 1000보다 좁다 */
  function viewWidth() {
    const r = stage && stage.getBoundingClientRect();
    if (!r || !r.width || !r.height) return 1000;
    if (/meet/.test(stage.getAttribute('preserveAspectRatio') || '')) return 1000; // 가로(meet)는 늘 무대 전체 폭이 보인다
    return Math.min(1000, 560 * r.width / r.height);
  }
  function clampCam(x, y, z) {
    // 가로(meet)에서는 무대 전체 폭이 늘 보인다 (위아래 남는 곳은 종이 구멍 밖) → 폭 1000으로 막는다
    const meet = stage && /meet/.test(stage.getAttribute('preserveAspectRatio') || '');
    const hx = (meet ? 1000 : viewWidth()) / 2 / Math.max(z, 1e-3), hy = 280 / z;
    if (z <= 1) return [hx >= 500 ? 500 : Math.min(Math.max(x, hx), 1000 - hx), 280];
    return [Math.min(Math.max(x, hx), 1000 - hx), Math.min(Math.max(y, hy), 560 - hy)];
  }
  /* 연출(director)이 움직이는 카메라와 동화가 직접 움직이는 카메라를 구분한다.
     동화가 카메라를 잡으면 epoch가 바뀌고, 진행 중이던 연출 이동은 그 자리에서 멈춘다 */
  let camEpoch = 0, directing = false, dirAnim = null, taleMoving = 0;
  const dirDest = { x: 500, y: 280, z: 1 }; // 연출 이동이 향하는 곳 (이동 중 비교용)
  const camTarget = { x: 500, y: 280, z: 1 }; // 동화가 마지막으로 잡으려 한 화면 (이동 중이어도)
  function syncCamFromScreen() {
    const m = new DOMMatrix(getComputedStyle(cam).transform);
    if (m.a > 0) Object.assign(camState, { z: m.a, x: (500 - m.e) / m.a, y: (280 - m.f) / m.a });
  }
  /* 움직이는 동안 가벼운 그림자(2026-11-02 사용자: 아이패드에서 사탕 마녀 유령 행진이 끊김). 사파리는 SVG 그림자 흐림(feDropShadow)을
     CPU 로 매 프레임 다시 계산한다 → 인물이 걷거나 화면이 움직이는 동안만 흐림 없는 그림자(#ppFast)로 바꾸고, 멈추면 원래 그림자로 */
  let camMvN = 0;
  const camMv = d => { camMvN = Math.max(0, camMvN + d); const st = document.getElementById('stage'); if (st) st.classList.toggle('mv', camMvN > 0); };
  async function camTo(x, y, z = 1, dur = 800) {
    const mine = directing;
    if (mine && dirAnim) { syncCamFromScreen(); dirAnim.cancel(); dirAnim = null; }
    if (!mine) {
      camEpoch++;
      if (dirAnim) { syncCamFromScreen(); dirAnim.cancel(); dirAnim = null; cam.style.transform = camT(camState.x, camState.y, camState.z); }
    }
    [x, y] = clampCam(x, y, z);
    if (!mine) { Object.assign(camTarget, { x, y, z }); taleMoving++; }
    $('#frame').classList.toggle('out', z > 1.05);
    const a = cam.animate([{ transform: camT(camState.x, camState.y, camState.z) }, { transform: camT(x, y, z) }],
      { duration: dur, easing: 'cubic-bezier(.35,0,.25,1)', fill: 'forwards' });
    camMv(1); a.finished.then(() => camMv(-1), () => camMv(-1));   // 화면이 움직이는 동안은 흐림 없는 그림자
    if (mine) { dirAnim = a; Object.assign(dirDest, { x, y, z }); }
    try { await a.finished; } catch (e) { return; } finally { if (!mine) taleMoving--; } // 연출 이동이 취소됨: 상태는 취소한 쪽이 맞췄다
    if (mine && dirAnim !== a) return;
    if (mine) dirAnim = null;
    try { a.commitStyles(); } catch (e) { /* 미표시 */ }
    a.cancel();
    Object.assign(camState, { x, y, z });
  }
  function camSnap(x, y, z = 1) {
    if (!directing) { camEpoch++; if (dirAnim) { dirAnim.cancel(); dirAnim = null; } }
    [x, y] = clampCam(x, y, z);
    if (!directing) Object.assign(camTarget, { x, y, z });
    $('#frame').classList.toggle('out', z > 1.05);
    cam.style.transform = camT(x, y, z);
    Object.assign(camState, { x, y, z });
  }
  const camWide = (dur = 700) => camTo(500, 280, 1, dur);

  /* ---------- 대사 ---------- */
  async function say(text, options = {}) {
    const was = busy; busy = true;
    const d = dir && dir.begin();
    try {
      showFace(null);   // 새 대사마다 얼굴을 지우고, 배역 대사면 연출(seg)이 다시 붙인다
      if (VERIFY) await vSay(text, d);
      else await Narrator.speak(text, { ...options, ...(d ? { onSeg: d.seg } : (faceMap || faceArtOn()) ? { onSeg: faceSeg } : {}) });
    }
    finally { if (d) d.end(); busy = was; }
  }

  /* ---------- 안내 대사 + 조작 함께 (2026-10-22) ----------
     T.ask(안내, () => T.tap(...)) — 대상을 먼저 '눌릴 수 있는 상태'로 연 뒤 안내 대사를 흘린다.
     say 뒤에 tap 을 부르면 대사 동안(busy)과 대사 뒤 쉼 동안 누름이 버려진다(아이는 '톡 눌러 봐요'를 듣는 순간 누른다).
     안내 도중 누르면 안내는 거기서 멈추고 바로 다음으로 간다. 자동 재생·검증 모드는 예전처럼 대사 → 조작 순서.
     연출(director)은 쓰지 않는다: 세로 화면에서 말하는 배역 쪽으로 카메라가 가면 누르려던 대상이 화면에서 미끄러진다 */
  async function ask(text, start) {
    if (VERIFY || AUTO()) { await say(text); return start(); }
    const r = start();                       // input() 이 busy=false 로 연다 — say 를 쓰면 busy 가 다시 잠긴다
    let spoken = false;
    Narrator.speak(text).catch(() => { /* 소리 실패는 무시 */ }).finally(() => { spoken = true; });
    const v = await r;
    if (!spoken) Narrator.stop();
    return v;
  }

  /* ---------- 개발자 검증 모드 (?verify=1, tools/dev/verify.html 의 iframe 에서만) ----------
     행동 단위(대사 한 줄, 톡 기다림)마다 부모에게 step 을 알리고 부모의 go 를 기다린다.
     ?skip=N 이면 앞의 N 단계는 소리 없이 곧바로 지나간다(이전 버튼용). 평소 게임에는 영향이 없다. */
  const VERIFY = (() => { try { return window.parent !== window && new URLSearchParams(location.search).get('verify') === '1'; } catch (e) { return false; } })();
  const vSkip = (() => { try { return +new URLSearchParams(location.search).get('skip') || 0; } catch (e) { return 0; } })();
  let vN = 0, vWait = null, vLine = '';
  /* ?skipto=대사 이면 그 대사가 나올 때까지 소리 없이 건너뛴다(목록에서 줄을 눌러 바로 가기) */
  const vSkipText = (() => { try { return new URLSearchParams(location.search).get('skipto') || ''; } catch (e) { return ''; } })();
  let vReached = !vSkipText;
  if (VERIFY && (vSkip > 0 || vSkipText)) {
    vFast = () => vN < vSkip || !vReached;
    /* 건너뛰는 동안 끝이 있는 애니메이션은 바로 끝내서 빨리 지나간다 */
    const iv = setInterval(() => {
      if (!vFast()) { clearInterval(iv); return; }
      try { document.getAnimations().forEach(a => { const t = a.effect && a.effect.getComputedTiming(); if (t && isFinite(t.endTime) && a.playState === 'running') a.finish(); }); } catch (e) { /* 무시 */ }
    }, 60);
  }
  const vPost = m => { if (!m.skipped) vRush = false; try { window.parent.postMessage(Object.assign({ type: 'step' }, m), '*'); } catch (e) { /* 부모 없음 */ } };
  const vGo = () => new Promise(r => { vWait = r; });
  if (VERIFY) window.addEventListener('message', e => {
    const m = e.data || {};
    if (m.type === 'go') {
      if (vWait) { const r = vWait; vWait = null; r(); }
      else {   /* 움직이는 중에 다음을 누르면: 다음 단계가 올 때까지 기다림(sleep)은 바로 끝내고, 끝이 있는 애니메이션도 바로 끝낸다(무한 반복은 그대로) */
        vRush = true; [...vSleeps].forEach(d => d());
        const fin = () => { try { document.getAnimations().forEach(a => { const t = a.effect && a.effect.getComputedTiming(); if (t && isFinite(t.endTime) && a.playState === 'running') a.finish(); }); } catch (er) { /* 무시 */ } };
        fin(); const iv = setInterval(() => { if (!vRush) { clearInterval(iv); return; } fin(); }, 60);
      }
    }
    if (m.type === 'replay' && vLine) { try { Narrator.speak(vLine); } catch (er) { /* 무시 */ } }
  });
  const vClipFile = text => {
    try {
      const en = typeof englishOn === 'function' && englishOn() && NARRATION_CLIPS_EN[text];
      const c = en ? en.c : (typeof NARRATION_CLIPS !== 'undefined' && NARRATION_CLIPS[text]);
      return c ? [].concat(c).join(' + ') : '';
    } catch (e) { return ''; }
  };
  async function vSay(text, d) {
    const n = vN++;
    if (!vReached && text === vSkipText) vReached = true;
    const skip = n < vSkip || !vReached;
    vPost({ kind: 'say', n, text, file: vClipFile(text), skipped: skip });
    if (skip) return;
    vLine = text;
    const go = vGo();
    showFace(null);
    Narrator.speak(text, d ? { onSeg: d.seg } : (faceMap || faceArtOn()) ? { onSeg: faceSeg } : {}).catch(() => { /* 소리 실패는 무시 */ });
    await go;
    Narrator.stop();
  }
  /* 조작 대기 단계: 부모의 go 가 실제 조작을 대신 한다 */
  function vInput(name, a, p, drive) {
    const n = vN++;
    const skip = n < vSkip || !vReached;
    vPost({ kind: name, n, text: '', file: '', skipped: skip });
    const go = skip ? Promise.resolve() : vGo();
    go.then(() => { if (!p.done) drive(a, p).catch(e => console.warn('vDrive', e)); });
  }

  /* ---------- 대사 연출: 목소리를 따라가는 카메라 + 서로 바라보기 ----------
     T.director({ cast: {배역: actor | () => actor}, listener: (배역, 직전 화자) => 청자 배역, camTo, noFace: [배역] })
     - 배역 대사가 나오면: 화자와 청자가 서로 마주 보고, 카메라가 두 사람(멀면 화자)을 잡는다
     - 내레이터 대사가 나오거나 대사가 끝나면: 동화가 잡아 둔 원래 화면으로 돌아간다
     - 동화가 그 사이 카메라를 직접 움직이면 연출은 그 대사에서 손을 뗀다 */
  let dir = null;
  /* 말하는 인물 얼굴(2026-10-31 사용자): 배우 그림(첫 image)의 머리 쪽을 동그라미에 담아 대사 상자 왼쪽 위에 붙인다. CSS 가 세로 휴대폰에서만 보인다 */
  /* 얼굴 전용 그림(2026-11-22 사용자 신고: 해님 달님 엄마 말풍선에 꿀떡이 떴다): T.faceArt({배역: 그림 주소 | () => 그림 주소}) — 배우 첫 image 가 얼굴이 아닌 배역은
     인물 기준 그림에서 머리만 오린 그림을 지정한다. 지정한 배역은 배우가 무대에 없어도(문밖 호랑이 등) 같은 얼굴을 띄우고, 뒤집지 않는다 */
  let faceArts = {};
  const faceArt = map => {
    faceArts = Object.assign({}, faceArts, map || {});
    Object.values(map || {}).forEach(v => { if (typeof v === 'string') try { new Image().src = v; } catch (e) { /* 미리 받기 실패는 무시 */ } });   // 첫 대사에서 빈 동그라미가 깜빡이지 않게
  };
  const faceArtOn = () => Object.keys(faceArts).length > 0;
  function showFace(a, role) {
    const f = $('#bubbleFace'); if (!f) return;
    let href = '';
    try { const v = role && role !== 'nar' && faceArts[role]; href = (typeof v === 'function' ? v() : v) || ''; } catch (e) { href = ''; }
    const own = !!href;
    if (!own) try { const im = a && a.body && a.body.querySelector('image'); href = im ? (im.getAttribute('href') || im.getAttributeNS('http://www.w3.org/1999/xlink', 'href') || '') : ''; } catch (e) { href = ''; }
    const bub = $('#bubble');
    if (!href) { f.hidden = true; if (bub) bub.classList.remove('has-face'); return; }
    f.style.backgroundImage = `url("${href}")`;
    f.classList.toggle('own', own);
    f.classList.toggle('flip', !own && !!a && (a.flip || 1) < 0);
    f.hidden = false; if (bub) bub.classList.add('has-face');
  }
  /* 얼굴만(카메라·돌아보기 없이): T.faces({배역: actor | () => actor}) — 배역 표(director)가 없는 동화도 대사 상자에 말하는 인물 얼굴을 띄운다 */
  let faceMap = null;
  const faces = map => { faceMap = map || null; };
  const faceSeg = role => { const a = faceMap && faceMap[role]; showFace(role === 'nar' || !a ? null : (typeof a === 'function' ? a() : a), role); };
  function director(cfg) {
    if (!cfg) { dir = null; return; }
    const moveCam = cfg.camTo || camTo;
    let lastSpeaker = null;
    const get = r => { const a = cfg.cast[r]; return typeof a === 'function' ? a() : a; };
    const visible = a => {
      if (!a || !a.pos || !a.pos.isConnected) return false;
      for (let n = a.pos; n && n !== world; n = n.parentNode) {
        const cs = getComputedStyle(n);
        if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < .05) return false;
      }
      return a.x > -40 && a.x < 1040;
    };
    /* 배우의 무대 좌표 상자 (발끝 기준 그림 크기) */
    const box = a => {
      let b; try { b = a.body.getBBox(); } catch (e) { b = null; }
      if (!b || !b.height) b = { x: -60, y: -200, width: 120, height: 200 };
      const s = a.scale || 1, w = b.width * s, h = b.height * s;
      const cx = a.x + (a.flip || 1) * s * (b.x + b.width / 2);
      return { cx, top: a.y + s * b.y, h, w };
    };
    const faceEach = (sp, li) => {
      const out = [];
      const turn = (a, other, r) => {
        if (!a.face || (cfg.noFace || []).includes(r) || Math.abs(other.x - a.x) < 20) return;
        const before = a.flip;
        a.face(other.x > a.x ? 'right' : 'left');
        if (a.flip !== before) out.push({ a, before, set: a.flip, x: a.x });
      };
      turn(sp.a, li.a, sp.r); turn(li.a, sp.a, li.r);
      return out;
    };
    return (dir = {
      begin() {
        const base = { ...camTarget }, epoch = camEpoch, turned = [];
        let moved = false, alive = true;
        const ours = () => alive && camEpoch === epoch && $('#cutPanel').hidden && $('#iris').hidden;
        const go = (x, y, z) => {
          if (!ours() || taleMoving) return; // 동화가 카메라를 옮기는 중이면 끼어들지 않는다
          // 가로 화면은 무대 전체가 다 보이므로 말할 때마다 카메라가 움직이면 정신없다 → 세로 화면에서만 (cfg.landscapeCam 로 켤 수 있음)
          if (viewWidth() >= 990 && !cfg.landscapeCam) return;
          const cur = dirAnim ? dirDest : camState; // 돌아가는 중이면 가는 곳과 비교
          if (Math.abs(x - cur.x) * z < 30 && Math.abs(y - cur.y) * z < 30 && Math.abs(z - cur.z) < .1) return;
          moved = true; directing = true;
          try { moveCam(x, y, z, 650); } finally { directing = false; }
        };
        return {
          seg(role) {
            showFace(role === 'nar' || !cfg.cast[role] ? null : get(role), role);   // 세로 휴대폰: 대사 상자에 말하는 인물 얼굴
            if (!ours()) return;
            if (role === 'nar' || !cfg.cast[role]) { if (moved) go(base.x, base.y, base.z); return; }
            const a = get(role);
            if (!visible(a)) return;
            const lr = cfg.listener ? cfg.listener(role, lastSpeaker) : (lastSpeaker !== role ? lastSpeaker : null);
            let la = lr && lr !== role && cfg.cast[lr] ? get(lr) : null;
            if (!visible(la)) la = null;
            lastSpeaker = role;
            if (la) {
              for (const t of faceEach({ a, r: role }, { a: la, r: lr }))
                if (!turned.some(o => o.a === t.a)) turned.push(t);
            }
            const vw = viewWidth(), A = box(a);
            let shot = null;
            if (la) {
              const B = box(la);
              const span = Math.abs(A.cx - B.cx) + (A.w + B.w) / 2 + 90;
              const vspan = Math.max(A.top + A.h, B.top + B.h) - Math.min(A.top, B.top); // 높이 차이(들보 위 닭 등)도 담는다
              const z = Math.min(1.55, vw / span, 560 * .78 / Math.max(A.h, B.h), 560 * .86 / vspan);
              if (z >= 1.12) shot = [(A.cx + B.cx) / 2, (Math.min(A.top, B.top) + Math.max(A.top + A.h, B.top + B.h)) / 2, z];
            }
            if (!shot) {
              const z = Math.max(1.25, Math.min(1.7, 560 * .6 / A.h));
              const bias = la ? Math.sign(la.x - a.x) * vw / z * .12 : 0; // 청자 쪽에 여백
              shot = [A.cx + bias, A.top + A.h * .5, z];
            }
            go(...shot);
          },
          end() {
            if (moved && ours()) go(base.x, base.y, base.z);
            alive = false;
            // 동화가 그 사이 돌려세우거나 옮기지 않았다면 원래 방향으로
            turned.forEach(t => { if (t.a.flip === t.set && t.a.x === t.x) { t.a.flip = t.before; t.a.place(t.a.x, t.a.y); } });
          },
        };
      },
    });
  }

  /* ---------- 자동 재생 (한 번만: sessionStorage 'auto_once'=1. 보호자 메뉴 auto_play 는 2026-11-06 없앰): 톡·퀴즈 없이 이야기만 흘러간다 ----------
     조작 함수(tap/mash/choose/swipe/hold/free)는 그대로 불리고, 엔진이 알맞은 때 대신 눌러 준다. */
  const AUTO = () => { if (VERIFY) return false; try { return sessionStorage.getItem('auto_once') === '1'; } catch (e) { return false; } };
  /* 시작 화면 '자동 재생' 버튼: 이번 회차만 자동 재생 (sessionStorage 'auto_once'). 동화를 떠나면 지운다 */
  try { addEventListener('pagehide', () => { try { sessionStorage.removeItem('auto_once'); } catch (e) { /* 무시 */ } }); } catch (e) { /* 무시 */ }
  function firePtr(n, type = 'pointerdown', host = n) {
    const r = n.getBoundingClientRect ? n.getBoundingClientRect() : { left: 0, top: 0, width: 0, height: 0 };
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    host.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerId: 1, isPrimary: true }));
  }
  /* 동화 쪽 맞춤 입력용: 자동 재생일 때만 ms 뒤에 fn 을 부른다 */
  function autoDo(ms, fn) { if (AUTO()) setTimeout(() => { try { fn(); } catch (e) { console.warn('autoDo', e); } }, ms); }
  const nap = ms => sleep(VERIFY ? Math.min(ms, 250) : ms);
  const autoDrive = {
    tap: async (a, p) => { await nap(1600); if (!p.done && a[0]) firePtr(a[0]); },
    mash: async (a, p) => { await nap(1000); while (!p.done && a[0]) { firePtr(a[0]); await nap(520); } },
    hold: async (a, p) => { await nap(1400); if (!p.done && a[0]) firePtr(a[0]); },
    swipe: async (a, p) => { const w = $('#stageWrap') || a[0]; await nap(1200); while (!p.done) { firePtr(w); firePtr(w, 'pointerup', window); await nap(700); } },
    choose: async (a, p) => {
      const good = (a[0] || []).find(o => o.ok); if (!good) return;
      await nap(500); if (p.done) return;
      good.el.style.filter = 'url(#hintGlow)'; pulse(good.el);
      await nap(1200); if (!p.done) firePtr(good.el);
    },
    fill: async (a, p) => {
      const items = a[0] || [], o = a[1] || {}; await nap(900); if (p.done) return;
      let plan = o.auto ? o.auto(items, o) : null;
      if (!plan || !plan.length) {   // 무작위 1~2종류, 종류마다 1~2개
        const keys = [...new Set(items.map(i => i.key))], pick = keys.sort(() => Math.random() - .5).slice(0, Math.min(o.maxKinds || 2, 1 + Math.floor(Math.random() * 2)));
        plan = pick.flatMap(k => { const c = items.filter(i => i.key === k); return c.sort(() => Math.random() - .5).slice(0, 1 + Math.floor(Math.random() * 2)); });
      }
      for (const it of plan) { if (p.done) return; firePtr((it && it.el) || items[it].el); await nap(1100); }
      if (!p.done) { await nap(500); if (!p.done && o.done) firePtr(o.done); }
    },
    free: async (a, p) => { const ts = a[0] || []; let i = 0; await nap(900); while (!p.done && ts.length) { firePtr(ts[i++ % ts.length].el); await nap(900); } },
  };
  const autoInput = (name, fn) => {
    const f = input(fn);
    return (...a) => {
      if (name === 'tap' && a[1] && a[1].timeout && (VERIFY || AUTO())) return Promise.resolve(!!a[1].autoResult);   // 시간 제한 톡: 자동·검증은 누르지 않는다
      if (VERIFY) {
        if (name === 'free') a = [a[0], Math.min(a[1] || 15000, 8000)];
        const p = { done: false }, r = f(...a);
        r.finally(() => { p.done = true; });
        vInput(name, a, p, autoDrive[name]);
        return r;
      }
      if (!AUTO()) return f(...a);
      if (name === 'free') a = [a[0], Math.min(a[1] || 15000, 8000)];
      const p = { done: false }, r = f(...a);
      r.finally(() => { p.done = true; });
      autoDrive[name](a, p).catch(e => console.warn('autoDrive', e));
      return r;
    };
  };

  /* ---------- 손가락 안내 ---------- */
  const handSvg = () => `<img src="${ROOT_URL}assets/ui/guide-hand.svg" alt="" draggable="false">`;
  // 터치 여백은 그림보다 넓을 수 있다. 지정된 손끝 자리 → 보이는 그림 → 누름 영역 순으로 찾는다.
  function handPoint(target) {
    const bounds = root.getBoundingClientRect();
    const marked = target.querySelector('[data-hand]');
    const visible = node => {
      const r = node.getBoundingClientRect();
      const l = Math.max(bounds.left, r.left), t = Math.max(bounds.top, r.top);
      const w = Math.min(bounds.right, r.right) - l, h = Math.min(bounds.bottom, r.bottom) - t;
      if (w <= 0 || h <= 0) return null;
      return { x: l + w / 2, y: t + h / 2, w, h };
    };
    const box = visible(target);
    if (!box) return null;
    const art = [];
    for (const im of target.querySelectorAll('image')) {
      const r = visible(im);
      if (!r || im.closest('defs,clipPath,mask')) continue;
      let n = im;
      for (; n !== target; n = n.parentElement) {
        const st = getComputedStyle(n);
        if (st.visibility === 'hidden' || +st.opacity === 0) break;
      }
      if (n === target) art.push(r);
    }
    // 여러 마리나 여러 조각이면 가운데에 가까운 큰 그림을 먼저 가리킨다.
    const score = r => Math.sqrt(r.w * r.h) - Math.hypot(r.x - box.x, r.y - box.y) * .25;
    art.sort((a, b) => score(b) - score(a));
    const regions = [marked && visible(marked), ...art, box].filter(Boolean);
    for (const r of regions) {
      for (const [dx, dy] of [[0,0], [0,.22], [0,-.22], [-.22,0], [.22,0]]) {
        const x = r.x + dx * r.w, y = r.y + dy * r.h;
        if (target.contains(document.elementFromPoint(x, y)) || handEl.className.startsWith('swipe-'))
          return [x - bounds.left, y - bounds.top];
      }
    }
    return null;
  }
  let handAt = null, handTimer;
  function showHand(target, kind = 'tap') {
    handAt = target;
    handEl.className = kind; handEl.hidden = false;
    replaceHand();
    clearInterval(handTimer);
    handTimer = setInterval(replaceHand, 100); // 카메라 이동·움직이는 대상도 따라간다
    gHand(kind);
  }
  function hideHand() { clearInterval(handTimer); handEl.hidden = true; handAt = null; if (handTl) { handTl.kill(); handTl = null; const sv = handEl.querySelector('img'); if (sv) { sv.style.animation = ''; sv.style.transform = ''; sv.style.opacity = ''; } } }
  /* GSAP 시험 ③ 손가락 힌트(톡만): 손가락이 비스듬히 아래에서 부드럽게 다가와(0.5초) 톡톡 두 번(0.6초) 두드리고 잠깐 쉬었다(0.5초) 물러나는(0.35초) 반복. sine 가감속 */
  let handTl = null;
  function gHand(kind) {
    if (handTl) { handTl.kill(); handTl = null; }
    const g = gsx(), sv = handEl.querySelector('img');
    if (!g || !sv || kind !== 'tap') { if (sv) { sv.style.animation = ''; sv.style.transform = ''; sv.style.opacity = ''; } return; }
    sv.style.animation = 'none';
    g.set(sv, { x: 34, y: 46, scale: 1, opacity: 0, transformOrigin: '25% 20%' });
    handTl = g.timeline({ repeat: -1 })
      .to(sv, { x: 0, y: 0, opacity: 1, duration: .5, ease: 'sine.inOut' })
      .to(sv, { scale: .86, duration: .15, ease: 'sine.inOut', yoyo: true, repeat: 1 })
      .to(sv, { scale: .86, duration: .15, ease: 'sine.inOut', yoyo: true, repeat: 1 })
      .to(sv, { duration: .5 })
      .to(sv, { x: 34, y: 46, opacity: 0, duration: .35, ease: 'sine.in' });
  }
  /* 창 크기가 실행 중에 바뀌면(접는 아이폰 iPhone Duo 를 접고 펼 때, 아이패드 화면 나누기, 돌리기) 떠 있는 손가락을 대상 위로 다시 옮긴다(2026-11-18).
     손가락 자리는 띄울 때 한 번 px 로 재므로, 무대가 다시 맞춰져도 옛 자리에 남아 있었다 */
  function replaceHand() {
    if (!handEl || handEl.hidden || !handAt) return;
    if (!handAt.isConnected) { hideHand(); return; }
    const pt = handPoint(handAt);
    handEl.style.visibility = pt ? '' : 'hidden';
    if (!pt) return;
    const [x, y] = pt;
    handEl.style.left = x + 'px'; handEl.style.top = y + 'px';
    handEl.style.transform = `scale(${x > root.clientWidth - 62 ? -1 : 1},${y > root.clientHeight - 64 ? -1 : 1})`;
  }

  /* 막힘 방지 공통: 입력이 오면 poke()로 타이머 리셋 */
  function helper({ target, kind = 'tap', prompt, auto }) {
    if (AUTO()) return { poke() {}, stop() {} }; // 자동 재생: 손가락·재안내 없음 (엔진이 알아서 누른다)
    let t1, t2, t3, dead = false;
    const arm = (keepAuto = false) => {
      clearTimeout(t1); clearTimeout(t2); hideHand();
      if (!keepAuto) clearTimeout(t3);
      if (dead) return;
      t1 = setTimeout(() => !dead && showHand(target, kind), 5000);
      if (prompt) t2 = setTimeout(() => !dead && Narrator.speak(prompt), 12000);
      if (auto && !keepAuto) t3 = setTimeout(() => !dead && auto(), 20000);
    };
    arm();
    return { poke: keepAuto => arm(keepAuto), stop() { dead = true; clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); hideHand(); } };
  }

  function arm(target, on) {
    target.classList.add('tap-target');
    target.classList.toggle('armed', !!on);
  }

  /* ---------- 조작 1: 톡 ---------- */
  function tap(target, { prompt, timeout } = {}) {
    if (timeout) return tapTimed(target, timeout);
    return new Promise(res => {
      arm(target, true);
      const h = helper({ target, prompt });
      const on = e => {
        e.stopPropagation();
        if (busy) return;
        target.removeEventListener('pointerdown', on);
        arm(target, false); h.stop(); AudioFX.tap(); gPress(target, 'tap'); res();
      };
      target.addEventListener('pointerdown', on);
    });
  }
  /* 시간 제한 톡(선택 톡): T.tap(대상, { timeout: 6000 }) → 시간 안에 누르면 true, 지나면 false.
     손가락 힌트는 2초 뒤 한 번만, 12초 재안내 없음. 자동 재생·검증 모드는 누르지 않고 false (autoInput 에서 처리) */
  function tapTimed(target, ms) {
    return new Promise(res => {
      arm(target, true);
      const t1 = setTimeout(() => showHand(target), 2000);
      const end = v => { clearTimeout(t1); clearTimeout(t2); target.removeEventListener('pointerdown', on); arm(target, false); hideHand(); res(v); };
      const t2 = setTimeout(() => end(false), ms);
      const on = e => { e.stopPropagation(); if (busy) return; AudioFX.tap(); gPress(target, 'tap'); end(true); };
      target.addEventListener('pointerdown', on);
    });
  }

  /* ---------- 조작: 채우기(fill) — 틀린 답 없이 여러 대상을 톡해 넣고 '끝' 대상을 누르면 끝 ----------
     T.fill(items, { done, maxKinds, allow, onPut, onReject, onEmpty, prompt, auto })
       items: [{ el, key, ... }]  — 모두 정답. 같은 대상을 다시 누르면 하나 더 들어간다
       done:  '끝' 대상(국자). 하나도 안 넣었으면 끝나지 않고 onEmpty() 만 부른다. 없어도 된다(maxCount·idleDone 으로 끝냄)
       maxKinds: 받는 key 종류 수 상한 — 새 종류가 상한을 넘으면 받지 않고 onReject(item)
       maxCount: 이만큼 넣으면 '끝'을 누르지 않아도 저절로 끝난다(2026-10-29 사탕 마녀: 재료 두 개면 바로 젓기)
       idleDone: 하나 이상 넣은 뒤 이 ms 동안 더 넣지 않으면 저절로 끝난다
       allow(item, state): false 면 받지 않고 onReject(item). state = { order, kinds, count }
       onPut(item, n, state): 받아들일 때 부른다(기다리지 않는다). n = 지금까지 넣은 개수
       onReject(item, state): 기본은 좌우 흔들림
       auto(items, state): 자동 재생이 누를 item 배열(회전마다 중복 없이 고르는 것은 동화 쪽이 정한다). 없으면 무작위 1~2종류
     → Promise<{ order: item[], kinds: Set, count }>
     손가락: 아무것도 안 넣었으면 5초 뒤 대상을 돌아가며, 넣은 뒤에는 20초 뒤 done. 12초 재안내(prompt) */
  function fill(items, { done, maxKinds = 0, maxCount = 0, idleDone = 0, allow, onPut, onReject, onEmpty, prompt } = {}) {
    return new Promise(res => {
      const st = { order: [], kinds: new Set(), count: 0 };
      let over = false, t1, t2, t3, lap = 0;
      const stopT = () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); hideHand(); };
      const rearm = () => {
        stopT();
        if (over) return;
        const none = st.order.length === 0;
        if (idleDone && !none) t3 = setTimeout(() => { if (!over) finish(); }, idleDone);
        if (AUTO()) return;
        t1 = setTimeout(() => { if (over) return; showHand(none || !done ? items[lap++ % items.length].el : done); }, none || !done ? 5000 : 20000);
        if (prompt) t2 = setTimeout(() => { if (!over) Narrator.speak(prompt); }, 12000);
      };
      const finish = () => {
        if (over) return;
        over = true; stopT();
        items.forEach(it => { it.el.removeEventListener('pointerdown', it._on); arm(it.el, false); });
        if (done) { done.removeEventListener('pointerdown', onDone); arm(done, false); }
        AudioFX.tap(); res(st);
      };
      const onDone = e => {
        e.stopPropagation(); if (busy || over) return;
        if (!st.order.length) { onEmpty && onEmpty(); rearm(); return; }
        finish();
      };
      items.forEach(it => {
        arm(it.el, true);
        it._on = e => {
          e.stopPropagation(); if (busy || over) return;
          rearm();
          const newKind = !st.kinds.has(it.key);
          if ((maxKinds && newKind && st.kinds.size >= maxKinds) || (allow && allow(it, st) === false)) {
            AudioFX.miss && AudioFX.miss();
            if (onReject) onReject(it, st); else wiggleEl(it.el);
            return;
          }
          st.order.push(it); st.kinds.add(it.key); st.count = st.order.length;
          gPress(it.el, 'tap');
          if (onPut) { const r = onPut(it, st.count, st); if (r && r.catch) r.catch(er => console.warn('fill onPut', er)); }
          if (maxCount && st.count >= maxCount) finish(); else rearm();   // 넣은 뒤의 기다림(손가락·idleDone)을 새로 잰다
        };
        it.el.addEventListener('pointerdown', it._on);
      });
      if (done) { arm(done, true); done.addEventListener('pointerdown', onDone); }
      rearm();
    });
  }

  /* ---------- 조작 2: 톡톡톡 (누를 때마다 onStep, count번이면 끝, 20초면 자동 마무리) ---------- */
  function mash(target, { count = 6, onStep, prompt } = {}) {
    return new Promise(res => {
      let i = 0, done = false;
      arm(target, true);
      const finish = () => { if (done) return; done = true; target.removeEventListener('pointerdown', on); arm(target, false); h.stop(); res(); };
      const step = () => { i++; if (count >= 3) AudioFX.countBeat && AudioFX.countBeat(i); onStep && onStep(i); if (i >= count) finish(); };
      const h = helper({ target, prompt, auto: async () => { while (!done) { step(); await sleep(450); } } });
      const on = e => { e.stopPropagation(); if (busy || done) return; h.poke(); step(); };
      target.addEventListener('pointerdown', on);
    });
  }

  /* ---------- 조작 3: 골라요 (틀릴수록 더 도와준다) ---------- */
  function choose(options, { prompt, where, who } = {}) {
    return new Promise(res => {
      let misses = 0, locked = false;
      const good = options.find(o => o.ok);
      // 5초에는 모두 같은 강조, 10초에는 문제 반복, 15초 또는 두 번째 오답부터 정답만 가리킨다.
      let focusTimer, voiceTimer, answerTimer, pointing = false, speaking = false;
      const remind = text => {
        if (!text) return;
        speaking = true;
        Narrator.speak(text).catch(() => {}).finally(() => { speaking = false; });
      };
      const focusAll = on => options.forEach(o => {
        o.el.classList.toggle('choice-focus', on);
        o._tb?.classList.toggle('choice-focus', on);
      });
      const hintStop = () => {
        clearTimeout(focusTimer); clearTimeout(voiceTimer); clearTimeout(answerTimer);
        focusAll(false);
        if (speaking) Narrator.stop();
        if (pointing) { pointing = false; hideHand(); }
      };
      const pointAnswer = () => {
        focusAll(false);
        if (!good?.el.isConnected) return;
        const button = useTray ? good._tb : null;
        showHand(button?.getClientRects().length ? button : good.el, 'tap');
        pointing = true;
      };
      const hintArm = () => {
        if (AUTO()) return;
        if (misses >= 2) { pointAnswer(); return; }
        focusTimer = setTimeout(() => focusAll(true), 5000);
        voiceTimer = setTimeout(() => remind(prompt), 10000);
        answerTimer = setTimeout(pointAnswer, 15000);
      };
      /* 세로 휴대폰(2026-10-31 사용자): 고를 것을 무대 아래 빈 곳에 크게 꺼내 놓는다(무대 속 것도 그대로 눌린다) */
      const tray = $('#choiceTray'), useTray = tray && !AUTO() && !VERIFY && matchMedia('(orientation: portrait)').matches;
      const sync = () => { if (!useTray) return; options.forEach(o => { if (o._tb) { o._tb.style.opacity = o.el.style.opacity || ''; o._tb.classList.toggle('hint', !!o.el.style.filter); } }); };
      if (useTray) {
        tray.innerHTML = '';
        options.forEach(o => {
          let bb; try { bb = o.el.getBBox(); } catch (e) { bb = null; }
          if (!bb || !bb.width) return;
          const pad = Math.max(bb.width, bb.height) * .08, b = document.createElement('button');
          b.type = 'button'; b.className = 'ct-b';
          const c = o.el.cloneNode(true); c.removeAttribute('transform'); c.style.filter = ''; c.style.opacity = ''; c.style.translate = '';
          b.innerHTML = `<svg viewBox="${bb.x - pad} ${bb.y - pad} ${bb.width + 2 * pad} ${bb.height + 2 * pad}" aria-hidden="true"></svg>`;
          b.firstChild.appendChild(c);
          b.addEventListener('pointerdown', async e => { await o._on(e); sync(); });
          o._tb = b; tray.appendChild(b);
        });
        tray.hidden = !tray.children.length;
      }
      options.forEach(o => {
        arm(o.el, true);
        o._on = async e => {
          e.stopPropagation();
          if (busy || locked) return;
          locked = true; hintStop();
          if (o.ok) {
            gPress(o.el, 'ok');
            options.forEach(x => { x.el.removeEventListener('pointerdown', x._on); arm(x.el, false); x.el.style.filter = ''; x.el.style.opacity = ''; });
            if (useTray) { tray.hidden = true; tray.innerHTML = ''; }
            AudioFX.ding(); res(o); return;
          }
          misses++;
          AudioFX.miss();
          if (misses === 1) {
            if (o.onWrong) { gPress(o.el, 'no'); await o.onWrong(); } else await wiggleEl(o.el);
            if (where) await say(where);
          } else {
            // 손을 보이는 순간 바로 누를 수 있도록 오답 연출과 대사로 입력을 잠그지 않는다.
            gPress(o.el, 'no');
            good.el.style.filter = 'url(#hintGlow)';
            options.forEach(x => { if (!x.ok) { x.el.style.transition = 'opacity .4s'; x.el.style.opacity = '.35'; } });
            if (who && !AUTO()) remind(who);
          }
          locked = false; sync(); hintArm();
        };
        o.el.addEventListener('pointerdown', o._on);
      });
      hintArm();
    });
  }
  function wiggleEl(n) {
    const gp = gPress(n, 'no'); if (gp) return gp;   // GSAP 시험: 눌림 뒤 부드러운 좌우 ±6px(회전 없음)
    return anim(n, [{ translate: '0 0' }, { translate: '-8px 0' }, { translate: '8px 0' }, { translate: '0 0' }], 360);
  }
  function pulse(n) {
    n.animate([{ translate: '0 0' }, { translate: '0 -12px' }, { translate: '0 0' }], { duration: 900, iterations: 4, easing: 'ease-in-out' });
  }
  /* GSAP 시험 ② 누르기 반응(?motion=gsap 일 때만): 누른 대상이 톡 눌렸다 튕김(.92 → 1.05 → 1, 0.35초). ok = 한 번 더 작게(1.03), no = 좌우 ±6px 부드럽게(회전 없음).
     대상의 transform(속성·스타일)은 건드리지 않고 따로 도는 CSS scale·translate 만 쓴다. 대상의 가운데를 축으로 맞추려고 처음에 한 번 '커질 때 가운데가 어디로 밀리는지'를 재서 translate 로 되돌린다.
     건너뜀: 이미 scale·translate 를 쓰는 대상, 화면의 40% 넘게 큰 대상. 다른 코드가 도중에 scale·translate 를 바꾸면 그 자리에서 멈추고 손대지 않는다.
     반환: 연출 끝 Promise(no 는 흔들림까지), 건너뛰면 null */
  function gPress(el, kind = 'tap') {
    const g = gsx(); if (!g || !el || !el.isConnected || !el.getBoundingClientRect) return null;
    try {
      if (el._gpTl) { el._gpTl.progress(1).kill(); el._gpTl = null; }
      const st = el.style, t0 = st.translate, s0 = st.scale;
      if (s0 && s0 !== '1') return null;
      let bx = 0, by = 0;
      if (t0 && t0 !== 'none') { const m = /^(-?[\d.]+)px(?:\s+(-?[\d.]+)px)?$/.exec(t0.trim()); if (!m) return null; bx = +m[1]; by = +(m[2] || 0); }
      const r0 = el.getBoundingClientRect(); if (!r0.width || !r0.height || r0.width * r0.height > innerWidth * innerHeight * .4) return null;
      st.scale = '1.1'; const r1 = el.getBoundingClientRect(); st.scale = s0;
      const dx = (r1.left + r1.width / 2 - r0.left - r0.width / 2) / .1, dy = (r1.top + r1.height / 2 - r0.top - r0.height / 2) / .1;
      let inv;
      if (typeof SVGElement !== 'undefined' && el instanceof SVGElement) {
        const pm = el.parentNode && el.parentNode.getScreenCTM && el.parentNode.getScreenCTM(); if (!pm) return null;
        const k = pm.inverse(); inv = (x, y) => [k.a * x + k.c * y, k.b * x + k.d * y];
      } else { const f = el.offsetWidth ? r0.width / el.offsetWidth : 1; inv = (x, y) => [x / f, y / f]; }
      const o = { s: 1, x: 0 }; let lastT = st.translate, lastS = st.scale, alive = true;
      const put = () => {
        if (!alive) return;
        if (st.translate !== lastT || st.scale !== lastS || !el.isConnected) { alive = false; tl.kill(); return; }   // 다른 코드가 손댐 → 비켜 준다
        const [lx, ly] = inv(-dx * (o.s - 1) + o.x, -dy * (o.s - 1));
        st.scale = o.s.toFixed(4); st.translate = `${(bx + lx).toFixed(2)}px ${(by + ly).toFixed(2)}px`;
        lastT = st.translate; lastS = st.scale;
      };
      let done;
      const p = new Promise(r => { done = r; });
      const tl = g.timeline({ onUpdate: put, onComplete: () => { if (alive && st.translate === lastT && st.scale === lastS) { st.translate = t0; st.scale = s0; } alive = false; el._gpTl = null; done(); }, onInterrupt: () => done() });
      tl.to(o, { s: .92, duration: .08, ease: 'power2.out' })
        .to(o, { s: 1.05, duration: .12, ease: 'power2.out' })
        .to(o, { s: 1, duration: .15, ease: 'power2.inOut' });
      if (kind === 'ok') tl.to(o, { s: 1.03, duration: .1, ease: 'sine.out' }).to(o, { s: 1, duration: .14, ease: 'sine.inOut' });
      if (kind === 'no') tl.to(o, { keyframes: [{ x: -6, duration: .08 }, { x: 6, duration: .12 }, { x: -4, duration: .1 }, { x: 3, duration: .08 }, { x: 0, duration: .08 }], ease: 'sine.inOut' }, .12);
      el._gpTl = tl;
      return p;
    } catch (e) { return null; }
  }

  /* ---------- 조작 4: 쓱 (화면 어디서든 그 방향으로 밀면 한 걸음, 길게 밀면 여러 걸음, 톡도 한 걸음으로 인정) ---------- */
  function swipe(area, { dir = 'up', count = 3, onStep, prompt } = {}) {
    return new Promise(res => {
      let i = 0, done = false, down = false, moved = false, sx = 0, sy = 0, lastT = 0;
      const wrap = $('#stageWrap') || area;
      arm(area, true);
      const h = helper({ target: area, kind: 'swipe-' + dir, prompt,
        auto: async () => { while (!done) { step(); await sleep(700); } } });
      const finish = () => {
        if (done) return; done = true;
        wrap.removeEventListener('pointerdown', begin, true);
        ['pointermove'].forEach(ev => window.removeEventListener(ev, move));
        ['pointerup', 'pointercancel'].forEach(ev => window.removeEventListener(ev, end));
        arm(area, false); h.stop(); res();
      };
      const step = () => { i++; onStep && onStep(i); if (i >= count) finish(); };
      const along = (dx, dy) => (dir === 'up' ? -dy : dir === 'left' ? -dx : dir === 'down' ? dy : Math.abs(dx) > Math.abs(dy) * .5 ? Math.abs(dx) : 0);
      const begin = e => { if (busy || done) return; down = true; moved = false; sx = e.clientX; sy = e.clientY; };
      const move = e => {
        if (!down || busy || done) return;
        if (along(e.clientX - sx, e.clientY - sy) > 36 && performance.now() - lastT > 280) {
          moved = true; lastT = performance.now(); sx = e.clientX; sy = e.clientY; h.poke(); step();
        }
      };
      const end = e => {
        if (!down) return; down = false;
        if (busy || done || moved) return;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (Math.hypot(dx, dy) < 14 || along(dx, dy) > 16) { h.poke(); step(); }
      };
      wrap.addEventListener('pointerdown', begin, true);
      window.addEventListener('pointermove', move);
      ['pointerup', 'pointercancel'].forEach(ev => window.addEventListener(ev, end));
    });
  }

  /* ---------- 조작 5: 꾹 (누르는 동안 진행, 떼도 진행은 남는다) ---------- */
  function hold(target, { ms = 1500, onProgress, prompt } = {}) {
    return new Promise(res => {
      let p = 0, timer = null, done = false;
      arm(target, true);
      const h = helper({ target, kind: 'hold', prompt, auto: () => { stopT(); tick(true); } });
      const finish = () => { if (done) return; done = true; stopT(); target.removeEventListener('pointerdown', down); arm(target, false); h.stop(); res(); };
      const stopT = () => { clearInterval(timer); timer = null; };
      const tick = auto => {
        timer = setInterval(() => {
          p = Math.min(1, p + 50 / ms); onProgress && onProgress(p);
          if (p >= 1) finish();
        }, 50);
      };
      const down = e => {
        e.stopPropagation(); if (busy || done) return; h.poke(true);
        p = Math.min(1, p + .2); onProgress && onProgress(p); // 톡톡 치는 아이도 앞으로 간다
        if (p >= 1) return finish();
        if (!timer) tick();
      };
      target.addEventListener('pointerdown', down);
      ['pointerup', 'pointercancel'].forEach(ev => window.addEventListener(ev, () => { if (!done) stopT(); }));
    });
  }

  /* ---------- 자유 놀이: 정해진 시간 동안 아무거나 눌러도 반응 ---------- */
  async function free(targets, ms = 15000) {
    const offs = targets.map(t => {
      arm(t.el, true);
      const on = e => { e.stopPropagation(); if (!busy) t.onTap(); };
      t.el.addEventListener('pointerdown', on);
      return () => { t.el.removeEventListener('pointerdown', on); arm(t.el, false); };
    });
    await sleep(ms);
    offs.forEach(f => f());
  }

  /* ---------- 무대 장치: 종이 조리개 ----------
     한 장의 종이(홈과 같은 색)가 동그랗게 오므라들며 무대를 덮고, 다시 벌어지며 연다.
     구멍(.lid)의 번짐 그림자가 종이가 되고, 구멍 안쪽 가장자리에 오린 종이의 그늘이 진다. */
  function lidTo(box, cx, cy, r0, r1, ms, ease) {
    const lid = box.querySelector('.lid');
    return new Promise(res => {
      const t0 = performance.now();
      let over = false;
      const draw = r => {
        lid.style.left = cx + 'px'; lid.style.top = cy + 'px';
        lid.style.width = lid.style.height = (r < .5 ? 0 : 2 * r).toFixed(1) + 'px';
        box.classList.toggle('shut', r < 1); // 완전히 닫히면 종이 한 장
      };
      /* 화면이 안 보이면(탭 가림·화면 꺼짐) requestAnimationFrame 이 멈춘다 → 끝 모습으로 바로 맞추고 넘어간다 (읽어 주기가 멈추지 않게) */
      const end = () => { if (over) return; over = true; draw(Math.max(0, r1)); res(); };
      if (document.hidden) return end();
      const f = now => {
        if (over) return;
        const k = Math.min(1, (now - t0) / ms);
        draw(Math.max(0, r0 + (r1 - r0) * ease(k)));
        if (k < 1) requestAnimationFrame(f); else end();
      };
      requestAnimationFrame(f);
      setTimeout(end, ms + 600); // rAF 가 멈춘 경우 대비
    });
  }
  const easeIn = k => k * k * k;
  const easeInOut = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  const easeOutBack = k => 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2);
  const farFrom = (W, H, x, y) => Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 24;
  /* 막 열기/닫기 (예전 커튼과 같은 이름·시간: 약 1.25초) */
  let veilOpen = false;
  function shutVeil() { const v = $('#veil'); veilOpen = false; root.classList.remove('open'); v.hidden = false; v.classList.add('shut'); v.querySelector('.lid').style.width = v.querySelector('.lid').style.height = '0px'; }
  async function curtain(open) {
    if (open && bookCover) { const go = bookCover; bookCover = null; veilOpen = true; root.classList.add('open'); $('#veil').hidden = true; return go(); }
    if (!open) await restIfDue();
    root.classList.toggle('open', open);
    if (open === veilOpen) return sleep(120);
    veilOpen = open;
    // 화면 전환 소리: 책장 넘기기 모드에서 이야기를 처음 열 때는 큰 종이 넘기는 소리, 아니면 예전 종이 소리
    if (!(open && transitionMode === 'page' && AudioFX.sfx('page_turn_big', .9))) paperTurn();
    const v = $('#veil'), w = $('#stageWrap'), W = w.clientWidth, H = w.clientHeight, far = farFrom(W, H, W / 2, H / 2);
    v.hidden = false;
    const t0 = performance.now();
    if (open) { await lidTo(v, W / 2, H / 2, 0, far, 1100, easeInOut); v.hidden = true; }
    else await lidTo(v, W / 2, H / 2, far, 0, 1000, easeInOut);
    if (!document.hidden) await sleep(Math.max(0, 1250 - (performance.now() - t0)));
  }
  /* 책 표지로 열기(2026-10-30 8판, 모든 동화 기본): 시작 화면 = 손에 든 그림책의 표지. '이야기 시작'을 누르면 책이 살짝만 물러나
     (책등·두께가 보이게) 표지가 책등(왼쪽)을 축으로 넘어가고, 장면 그림 책장이 한 장씩 촤르르 넘어간 뒤, 드러난 책장(= 첫 장면 #tale)이
     제자리로 돌아오며 이야기가 시작된다. 펼친 두 면이 아니라 한 면짜리 책이라 화면 밖으로 밀려나는 면이 없다.
     첫 장면은 표지가 덮고 있는 동안 차려지고, 첫 curtain(true) 에서 펼친다 */
  let bookCover = null;
  function bookWanted() {
    try { if (new URLSearchParams(location.search).get('open') === 'iris') return false; } catch (e) { /* 기본 = 책 */ }   // 2026-10-30 사용자: 8판으로 기본. ?open=iris 는 옛 조리개
    return !matchMedia('(prefers-reduced-motion: reduce)').matches && !document.hidden;
  }
  function bookArm() {
    const ss = $('#startScreen'), id = taleId();
    const ov = document.createElement('div'); ov.id = 'bookOpen';
    const bk = document.createElement('div'); bk.className = 'bk';
    const leaf = () => {
      const l = document.createElement('div'); l.className = 'leaf';
      const f = document.createElement('div'); f.className = 'face front'; const b = document.createElement('div'); b.className = 'face back';
      const fs = document.createElement('i'); fs.className = 'shade'; const bs = fs.cloneNode();
      f.appendChild(fs); b.appendChild(bs); l.append(b, f); return { l, f, b, fs, bs };
    };
    /* 종이 책장: 세로 띠 N개를 책등부터 이어 붙인다(띠마다 앞 띠에 대해 조금씩 더 돈다) → 책등 쪽이 먼저 들리고 끝이 늦게 따라오며 휜다 */
    const W0 = innerWidth, H0 = innerHeight, N = 8, sw = W0 / N;   // 띠 8개(10 → 8, 아이패드 렉)
    const paperLeaf = () => {
      const l = document.createElement('div'); l.className = 'leaf paper';
      const strips = []; let parent = l;
      for (let j = 0; j < N; j++) {
        const st = document.createElement('div'); st.className = 'strip';
        Object.assign(st.style, { left: (j ? sw : 0) + 'px', width: (sw + 1) + 'px' });
        const f = document.createElement('div'); f.className = 'face front'; const b = document.createElement('div'); b.className = 'face back';
        const fs = document.createElement('i'); fs.className = 'shade'; const bs = fs.cloneNode(); f.appendChild(fs); b.appendChild(bs);
        st.append(b, f); parent.appendChild(st); parent = st; strips.push({ st, f, b, fs, bs });
      }
      // 누워 있을 때(넘기기 전·후)는 띠 대신 한 장으로: 띠 이음새가 보이지 않게
      const flatF = document.createElement('div'); flatF.className = 'face flat';
      const flatB = document.createElement('div'); flatB.className = 'face flat'; Object.assign(flatB.style, { left: -W0 + 'px', display: 'none' });
      l.append(flatF, flatB);
      return { l, strips, flatF, flatB };
    };
    /* 책장 앞면 = 장면 그림 한 장 전체(화면을 꽉 채우는 크기). 띠마다 제 몫만 보인다. 뒷면은 그림 없는 책장 종이 */
    /* 그림 자리 = 첫 장면 배경 그림이 놓인 자리(세로 화면은 위 무대, 아래는 대사 종이) → 책장마다 그림책처럼 '그림 + 종이 여백'이 같고,
       마지막에 드러나는 첫 장면과 모양이 맞는다 */
    let R = { x: 0, y: 0, w: W0, h: H0 };
    const setArt = (p, src) => {
      const im = imgCache[src] && imgCache[src].img, iw = (im && im.naturalWidth) || 16, ih = (im && im.naturalHeight) || 9;
      const k = Math.max(R.w / iw, R.h / ih), bw = iw * k, bh = ih * k, ox = R.x + (R.w - bw) / 2, oy = R.y + (R.h - bh) / 2;
      p.strips.forEach(({ f }, j) => Object.assign(f.style, { backgroundImage: `url(${src})`, backgroundSize: `${bw}px ${bh}px`, backgroundPosition: `${ox - j * sw}px ${oy}px` }));
      Object.assign(p.flatF.style, { backgroundImage: `url(${src})`, backgroundSize: `${bw}px ${bh}px`, backgroundPosition: `${ox}px ${oy}px` });
    };
    const NP = 4, pages = [...Array(NP)].map(paperLeaf);
    pages.reverse().forEach(p => bk.appendChild(p.l));
    const cover = leaf(); cover.l.classList.add('cover');
    bk.appendChild(cover.l);
    const gut = document.createElement('i'); gut.className = 'gutter'; bk.appendChild(gut);
    const hinge = document.createElement('i'); hinge.className = 'hinge'; cover.f.appendChild(hinge);   // 표지의 책등 쪽 접힘 홈
    const rim = document.createElement('i'); rim.className = 'rim'; rim.style.setProperty('--rim', (window.BACKACCENT || {})[id] || '#A93B32'); cover.f.appendChild(rim);   // 양장 표지 판지 테두리(물러날 때 드러남)
    ov.appendChild(bk); document.body.appendChild(ov);
    /* 책 두께: #tale 밑에 깔리는 층(같은 크기·자리) — 왼쪽 책등 + 아래 단면(표지 판지·책장 더미·뒤표지 판지). 판지 색 = 뒤표지 리본 색 */
    const Bd = Math.round(Math.min(W0, H0) * .022), Dp = Math.round(Math.min(W0, H0) * .05), Sp = Math.round(Math.min(W0, H0) * .045);
    const board = (window.BACKACCENT || {})[id] || '#A93B32', edgeC = '#EFE6D4', lineC = 'rgba(120,95,60,.28)';
    const pagesBand = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="${Dp}" fill="${edgeC}"/>` +
      [.2, .38, .55, .72, .88].map(f => `<rect x="${x}" y="${(y + Dp * f).toFixed(1)}" width="${w}" height="1" fill="${lineC}"/>`).join('');
    const boardBand = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="${Bd}" fill="${board}"/><rect x="${x}" y="${y + Bd - 1}" width="${w}" height="1" fill="rgba(46,36,28,.25)"/>`;
    const under = document.createElement('div'); under.id = 'bookUnder';
    under.innerHTML = `<i class="foot"></i><svg viewBox="${-Sp} 0 ${W0 + Sp + Bd} ${H0 + 2 * Bd + Dp + 2}" width="${W0 + Sp + Bd}" height="${H0 + 2 * Bd + Dp + 2}" style="left:${-Sp}px">
      <rect x="${-Sp}" y="0" width="${Sp + 4}" height="${H0 + 2 * Bd + Dp}" rx="${Sp * .55}" fill="${board}"/>
      <rect x="${(-Sp * .42).toFixed(1)}" y="0" width="1.5" height="${H0 + 2 * Bd + Dp}" fill="rgba(46,36,28,.22)"/>
      <rect x="${W0}" y="${Bd}" width="${Bd}" height="${H0 + Dp}" fill="${edgeC}"/>
      ${boardBand(0, H0, W0 + Bd)}${pagesBand(0, H0 + Bd, W0 + Bd)}${boardBand(0, H0 + Bd + Dp, W0 + Bd)}</svg>`;
    document.body.insertBefore(under, root);
    /* 책상: 크래프트 깔개 한 장 + 책 둘레에 흩어진 색종이 조각 몇 개(책이 조금만 물러나므로 가장자리에만 보인다) */
    const desk = document.createElement('div'); desk.id = 'bookDesk';
    let sd = 7; const rnd = () => ((sd = (sd * 9301 + 49297) % 233280) / 233280);
    const COLS = ['#F2C230', '#E8703A', '#3E7CB1', '#5DAA4A', '#D8708F', '#7B4F8C'], u = Math.min(W0, H0) * .035;
    const bits = [];
    for (let i = 0; i < 60; i++) {
      const x = -W0 * .5 + rnd() * W0 * 2, y = -H0 * .3 + rnd() * H0 * 1.6;
      if (x > -Sp - u && x < W0 + Bd + u && y > -u && y < H0 + 2 * Bd + Dp + u) continue;   // 책 자리는 비움
      const c = COLS[Math.floor(rnd() * COLS.length)], r = u * (.45 + rnd() * .55), rot = (rnd() * 360).toFixed(0), kind = rnd();
      const shape = kind < .4 ? `<polygon points="${[...Array(10)].map((_, q) => { const a = q * Math.PI / 5, rr = q % 2 ? r * .45 : r; return `${(Math.sin(a) * rr).toFixed(1)},${(-Math.cos(a) * rr).toFixed(1)}`; }).join(' ')}"/>`
        : kind < .75 ? `<circle r="${(r * .6).toFixed(1)}"/>` : `<polygon points="0,${-r} ${(r * .87).toFixed(1)},${(r * .5).toFixed(1)} ${(-r * .87).toFixed(1)},${(r * .5).toFixed(1)}"/>`;
      bits.push(`<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${rot})" fill="${c}">${shape}</g>`);
    }
    desk.innerHTML = `<svg viewBox="${-W0} ${-H0} ${3 * W0} ${3 * H0}" width="${3 * W0}" height="${3 * H0}" style="left:${-W0}px;top:${-H0}px">
      <defs><filter id="bdSh" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="${u * .08}" dy="${u * .14}" stdDeviation="${u * .1}" flood-color="#2E241C" flood-opacity=".3"/></filter></defs>
      <rect x="${-W0}" y="${-H0}" width="${3 * W0}" height="${3 * H0}" fill="#EBDFC8"/><g filter="url(#bdSh)">${bits.join('')}</g></svg>`;
    document.body.insertBefore(desk, under);
    const foot = under.querySelector('.foot');
    Object.assign(foot.style, { left: -Sp + 'px', width: (W0 + Sp + Bd) + 'px', height: (H0 + 2 * Bd + Dp) + 'px' });
    // 시작 화면을 표지 앞면으로 옮긴다(단추·힌트는 숨김). 끝나면 제자리로
    const home = ss.parentNode, next = ss.nextSibling;
    ss.classList.add('asCover'); cover.f.prepend(ss);
    let cleaned = false;
    const done = () => {
      if (cleaned) return; cleaned = true;
      ss.classList.remove('asCover'); ss.hidden = true; home.insertBefore(ss, next);
      ov.remove(); under.remove(); desk.remove(); Object.assign(root.style, { transform: '', transformOrigin: '', zIndex: '', background: '', willChange: '' });
    };
    const fallback = setTimeout(() => { if (bookCover) { bookCover = null; } done(); }, 9000);   // 첫 장면이 막을 열지 않으면 그냥 걷는다
    bookCover = () => new Promise(res => {
      const W = innerWidth, H = innerHeight, portrait = H > W;
      const t0 = performance.now(), ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, clamp = k => Math.max(0, Math.min(1, k));
      const lerp = (a, b, k) => a + (b - a) * k, smoothK = k => k * k * (3 - 2 * k), outK = k => 1 - Math.pow(1 - k, 3);
      const flips = [cover, ...pages.slice().reverse()];   // 표지 → 위 장부터
      // 책장 그림: 이 동화가 불러 둔 장면 배경만(컷·표지 그림은 넣지 않는다). 모자라면 돌려 쓴다
      // 지금 첫 장면에 깔린 그림(마지막에 드러날 장면)과 판·액자 그림은 빼서, 책장마다 다른 장면이 넘어가게 한다
      const nameOf = u => String(u).split('/').pop().split('?')[0];
      const bgEl = [...root.querySelectorAll('img,image')].find(e => /_(bg|lb)[0-9]*_/.test(e.getAttribute('src') || e.getAttribute('href') || ''));
      const sr = (bgEl || $('#stageWrap')).getBoundingClientRect(), wr = $('#stageWrap').getBoundingClientRect();
      const rx = Math.max(sr.left, wr.left), ry = Math.max(sr.top, wr.top), rw = Math.min(sr.right, wr.right) - rx, rh = Math.min(sr.bottom, wr.bottom) - ry;
      if (rw > 50 && rh > 50) R = { x: rx, y: ry, w: rw, h: rh };
      const onStage = new Set([...root.querySelectorAll('img,image')].map(e => nameOf(e.getAttribute('src') || e.getAttribute('href') || '')));
      const bgs = Object.keys(imgCache).filter(src => /_(bg|lb)[0-9]*_/.test(src) && !/board|frame|card|table/.test(src) && !onStage.has(nameOf(src))
        && imgCache[src].img && imgCache[src].img.naturalWidth);
      const pool = bgs.length ? bgs : [coverOf(id, `${ROOT_URL}assets/thumbs/${id}_key_${portrait ? 'tall' : 'wide'}.webp`)];
      flips.slice(1).forEach((p, i) => setArt(p, pool[i % pool.length]));
      pool.slice(0, NP).forEach(src => { const im = imgCache[src] && imgCache[src].img; if (im && im.decode) im.decode().catch(() => {}); });
      // 넘김 시각: 4장을 그림이 보일 만큼 천천히, 뒤로 갈수록 조금씩 빨라진다(10-30 사용자: 너무 빠름)
      const gaps = [290, 235, 195], starts = [0]; gaps.forEach(g => starts.push(starts[starts.length - 1] + g));
      const pageFrom = 950, durOf = i => 720 - i * 40, lastLand = pageFrom + starts[NP - 1] + durOf(NP - 1);
      const T = { settle: [0, 700], cover: [380, 1240], fit: [lastLand + 100, lastLand + 900] };   // 물러남 → 표지, 다 넘긴 뒤 한숨 쉬고 천천히 맞춤
      try { AudioFX.sfx('page_turn_big', .9) || paperTurn(); } catch (e) { /* 소리 없이 */ }
      starts.forEach((st, i) => { setTimeout(() => { try { AudioFX.sfx('page_turn', .5); } catch (e) { /* 소리 없이 */ } }, pageFrom + st + 140); });
      root.style.transformOrigin = '0 0'; root.style.zIndex = '1'; root.style.background = 'var(--page-grain), var(--paper)';
      // 움직이는 층은 처음 한 번만 그리고 GPU 가 옮기게(무대 SVG·책상 그림자 필터를 매 장면 다시 그리지 않는다)
      [bk, root, under, desk].forEach(e => { e.style.willChange = 'transform'; });
      /* 카메라: 손에 든 책을 그대로 보는 거리. 살짝만 물러나(책등·아래 단면이 보이게) 앞으로 조금 기울었다가, 다 넘기면 제자리로.
         책등(왼쪽)은 화면 왼쪽 안쪽에 두어 넘어간 장이 왼쪽에 얇게 쌓이는 것이 보이게 한다 */
      const S1 = portrait ? .8 : .84, bookH = H + 2 * Bd + Dp;
      const X1 = portrait ? W * .15 : W * .11, Y1 = (H - S1 * bookH) / 2 - H * .005, TILT = portrait ? 9 : 11;
      const f = now => {
        const ms = now - t0;
        const kS = ease(clamp((ms - T.settle[0]) / (T.settle[1] - T.settle[0]))), kC = clamp((ms - T.cover[0]) / (T.cover[1] - T.cover[0]));
        const kF = ease(clamp((ms - T.fit[0]) / (T.fit[1] - T.fit[0])));
        const c = kF > 0 ? 1 - kF : kS, drift = smoothK(clamp((ms - T.settle[1]) / (T.fit[0] - T.settle[1])));
        const S = lerp(1, S1 * (1 + .025 * drift), c), X = lerp(0, X1, c), Y = lerp(0, Y1, c);
        const tilt = c * lerp(TILT, TILT * .7, drift), P = Math.max(W, H) * 1.6;
        const tf = `translate(${W / 2}px, ${H / 2}px) perspective(${P.toFixed(0)}px) rotateX(${tilt.toFixed(2)}deg) translate(${-W / 2}px, ${-H / 2}px) `
          + `translate(${X.toFixed(1)}px, ${Y.toFixed(1)}px) scale(${S.toFixed(4)})`;
        bk.style.transform = tf; root.style.transform = tf; under.style.transform = tf; desk.style.transform = tf;
        under.style.opacity = desk.style.opacity = c.toFixed(3); rim.style.opacity = hinge.style.opacity = kS.toFixed(3);   // 처음·끝은 화면 = 책장 한 장(두께·책상 없음)
        const persp = `perspective(${(Math.max(W, H) * 2.6).toFixed(0)}px) `;
        flips.forEach((p, i) => {
          const k = i ? ease(clamp((ms - pageFrom - starts[i - 1]) / durOf(i - 1))) : kC;
          p.l.style.zIndex = k > .5 ? 10 + i : 10 + flips.length - i;   // 넘어간 장은 왼쪽 더미 위로
          if (!p.strips) {   // 표지 = 단단한 판지: 들리면서(살짝 앞으로 뜸) 곧게 넘어간다. 빛을 등지면 어두워진다
            const kk = ease(k), lift = Math.sin(Math.PI * kk);
            p.l.style.transform = persp + `translateZ(${(lift * W * .02).toFixed(1)}px) rotateY(${(-180 * kk).toFixed(2)}deg)`;
            p.fs.style.opacity = (Math.min(1, kk * 2) * .55).toFixed(3); p.bs.style.opacity = (Math.max(0, 1 - (kk - .5) * 2) * .5).toFixed(3);
            p.f.style.visibility = kk > .5 ? 'hidden' : ''; p.b.style.visibility = kk > .5 ? '' : 'hidden';   // 표지 앞면(시작 화면)은 자기 층이라 backface 로 안 숨는다
            return;
          }
          // 종이: 띠 j 의 기울기 = θ − 휨·(j/N)²(휨 = 0.9·sinθ) — 넘어가는 동안 끝이 뒤처져 둥글게 휘고, 다 넘어가면 펴진다
          const moving = k > 0 && k < 1;
          p.flatF.style.display = k <= 0 ? '' : 'none'; p.flatB.style.display = k >= 1 ? '' : 'none';
          p.strips[0].st.style.display = moving ? '' : 'none';
          if (!moving) return;
          const th = Math.PI * k, curl = .9 * Math.sin(th), ang = f => (th - curl * f * f) * 180 / Math.PI, sh = a => (Math.sin(a * Math.PI / 180) * .45).toFixed(3);
          let prev = 0;
          p.strips.forEach((s, j) => {
            const a = ang((j + .5) / N);
            s.st.style.transform = (j ? '' : persp) + `rotateY(${(-(a - prev)).toFixed(2)}deg)`; prev = a;
            const up = a > 90; s.f.style.visibility = up ? 'hidden' : ''; s.b.style.visibility = up ? '' : 'hidden';
            // 그늘은 띠마다 한 색의 투명도만 바꾼다(그라데이션을 매 장면 다시 그리면 아이패드에서 버벅임 — 2026-10-30 사용자)
            s.fs.style.opacity = s.bs.style.opacity = sh(a);
          });
        });
        gut.style.opacity = (c * smoothK(clamp(kC * 2))).toFixed(3);
        if (ms < T.fit[1]) requestAnimationFrame(f); else { clearTimeout(fallback); done(); res(); }
      };
      requestAnimationFrame(f);
    });
  }
  /* ── 책 열기 2판(시안 2026-11-22, startSeq=book2): 홈에서 누른 카드가 커져 표지가 되고(home.js openBook2) → 이 페이지는 같은 표지 모습으로
     시작해 → 표지가 책등(왼쪽) 쪽으로 넘어가고 → 제목 쪽(큰 레터링)에서 한 박자 쉬고 → 제목 쪽이 넘어가며 첫 장면. 극장 커튼·시작 화면 없음.
     평평한 종이: 원근·기울임 없이 가로로만 접히듯 넘어간다(정사영 rotateY = scaleX(cosθ)). 누르면 건너뛴다. 움직임 줄이기면 제목 쪽 → 짧은 페이드.
     켜기: localStorage startSeq='book2' 또는 ?start=book2 (홈 주소에 붙이면 기억). 끄면 지금 방식(커튼 + 8판) 그대로 */
  /* 2026-11-22 사용자 승인: 기본 = book4(홈 카드가 책이 되는 9판). 'curtain'(?start=curtain 또는 기억된 값)일 때만 옛 극장 커튼 + 8판 */
  const startSeq = () => { const ok = v => (v === 'book2' || v === 'book3' || v === 'book4') ? v : v === 'curtain' ? '' : 'book4'; try { const q = new URLSearchParams(location.search).get('start'); if (q) return ok(q); return ok(localStorage.getItem('startSeq')); } catch (e) { return 'book4'; } };   // book3 = 책 한 권 3판
  /* 표지 배치: home.js b2Geo 와 똑같아야 한다(페이지가 바뀌어도 그림이 한 픽셀도 안 움직이게) */
  function b2Geo(W, H, ltAr) {
    const pt = H > W, aAr = pt ? 3 / 4 : 16 / 9;
    const lh = Math.min(H * (pt ? .2 : .25), W * (pt ? .62 : .36) / ltAr), lw = lh * ltAr;
    const maxH = H * (pt ? .72 : .8);
    let aw = W, ah = W / aAr; if (ah > maxH) { ah = maxH; aw = ah * aAr; }
    const top = Math.max(0, (H - ah - lh * .8) * .45);
    return { pt, art: { x: (W - aw) / 2, y: top, w: aw, h: ah }, lt: { x: (W - lw) / 2, y: top + ah - lh * .2, w: lw, h: lh } };
  }
  const B2_MASK = 'linear-gradient(90deg, transparent, #000 3%, #000 97%, transparent), linear-gradient(transparent, #000 3%, #000 86%, transparent)';
  const b2Box = (r, extra = '') => `position:absolute;left:${r.x.toFixed(1)}px;top:${r.y.toFixed(1)}px;width:${r.w.toFixed(1)}px;height:${r.h.toFixed(1)}px;${extra}`;
  /* 홈이 넘겨준 표지(sessionStorage startSeqHandoff: 같은 동화·8초 안). 한 번 읽으면 지운다 */
  function b2Handoff() {
    try {
      const raw = sessionStorage.getItem('startSeqHandoff'); sessionStorage.removeItem('startSeqHandoff');
      const h = raw && JSON.parse(raw);
      if (!h || h.folder !== taleId() || !(Date.now() - h.t < 8000) || !h.art || !h.lt) return null;
      const q = new URLSearchParams(location.search); if (q.get('endpreview') || q.get('skipto')) return null;
      return h;
    } catch (e) { return null; }
  }
  let b2 = null;
  /* cover: 'handoff'(홈과 같은 표지 그림) | 'start'(시작 화면을 표지로) | null(움직임 줄이기: 제목 쪽만) */
  function b2Make({ cover, art, lt, ltAr }) {
    const W = innerWidth, H = innerHeight, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const PAPER = '#F5EFE9', LEAF = '#F3EBDD', SH = '46,36,28';
    const ov = document.createElement('div'); ov.id = 'b2Book';
    ov.style.cssText = 'position:fixed;inset:0;z-index:96;overflow:hidden;touch-action:none;-webkit-tap-highlight-color:transparent';
    // 제목 쪽: 안쪽 책장 종이 + 가운데 큰 레터링 + 책등 쪽 얕은 그늘
    const tp = document.createElement('div'); tp.className = 'b2p';
    tp.style.cssText = `position:absolute;inset:0;background:${LEAF};transform-origin:0 50%;will-change:transform`;
    const th = Math.min(H * .42, W * .72 / ltAr), tw = th * ltAr;
    tp.innerHTML = `<img alt="" draggable="false" decoding="sync" src="${lt}" style="${b2Box({ x: (W - tw) / 2, y: H * .47 - th / 2, w: tw, h: th }, 'object-fit:contain;transform-origin:50% 50%;transition:transform 1.6s cubic-bezier(.3,.6,.4,1)')}">`
      + `<i style="position:absolute;left:0;top:0;bottom:0;width:4%;background:linear-gradient(90deg,rgba(${SH},.16),rgba(${SH},0));pointer-events:none"></i>`
      + `<i class="sh" style="position:absolute;inset:0;background:rgb(${SH});opacity:0;pointer-events:none"></i>`;
    ov.appendChild(tp);
    // 넘어가는 장 끝이 아래 장에 드리우는 그림자(장 끝을 따라 움직인다)
    const edge = document.createElement('i');
    edge.style.cssText = `position:absolute;top:0;bottom:0;left:0;width:${Math.round(Math.max(24, W * .05))}px;background:linear-gradient(90deg,rgba(${SH},.28),rgba(${SH},0));opacity:0;pointer-events:none;z-index:3;will-change:transform,opacity`;
    ov.appendChild(edge);
    let cv = null, ss = null, ssHome = null, ssNext = null;
    if (cover && !calm) {
      cv = document.createElement('div'); cv.className = 'b2p';
      cv.style.cssText = `position:absolute;inset:0;z-index:2;background:${PAPER};transform-origin:0 50%;will-change:transform`;
      if (cover === 'handoff') {
        const g = b2Geo(W, H, ltAr);
        cv.innerHTML = `<img alt="" draggable="false" decoding="sync" src="${art}" style="${b2Box(g.art, `object-fit:contain;-webkit-mask:${B2_MASK};-webkit-mask-composite:source-in;mask:${B2_MASK};mask-composite:intersect`)}">`
          + `<img alt="" draggable="false" decoding="sync" src="${lt}" style="${b2Box(g.lt, 'object-fit:contain;' + titleOnPaper(lt))}">`;
      } else {   // 시작 화면을 그대로 표지로(단추·집 아이콘은 숨김 — 8판과 같은 asCover)
        ss = $('#startScreen'); ssHome = ss.parentNode; ssNext = ss.nextSibling;
        ss.classList.add('asCover'); cv.appendChild(ss);
      }
      cv.insertAdjacentHTML('beforeend', `<i class="sh" style="position:absolute;inset:0;z-index:70;background:rgb(${SH});opacity:0;pointer-events:none"></i>`);
      ov.appendChild(cv);
    }
    document.body.appendChild(ov);
    let skip = false, shownAt = 0, coverP = Promise.resolve(), gone = false;
    const skipNow = e => { if (e) { e.preventDefault(); e.stopPropagation(); } skip = true; };
    ov.addEventListener('pointerdown', skipNow); ov.addEventListener('click', skipNow);
    const anim = (ms, f) => new Promise(res => {
      const t0 = performance.now();
      const step = now => { const k = skip ? 1 : Math.min(1, (now - t0) / ms); f(k); if (k < 1) requestAnimationFrame(step); else res(); };
      requestAnimationFrame(step); setTimeout(() => { f(1); res(); }, ms + 700);   // rAF 가 멈춰도(화면 꺼짐) 끝난다
    });
    const wait = ms => new Promise(res => { const t0 = performance.now(); const tick = () => (skip || performance.now() - t0 >= ms) ? res() : setTimeout(tick, 30); tick(); });
    const ease = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    /* 한 장 넘기기: 책등(왼쪽)을 축으로 0 → 90°. 평평하게 보이도록 원근 없이 가로 폭만 cosθ 로 줄고, 등을 돌릴수록 어두워진다 */
    const turn = (page, k) => {
      const a = ease(k) * Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
      page.style.transform = `scaleX(${Math.max(0.0001, c).toFixed(4)})`;
      page.querySelector('.sh').style.opacity = (s * .38).toFixed(3);
      edge.style.transform = `translateX(${(c * W).toFixed(1)}px)`; edge.style.opacity = (k > 0 && k < 1 ? Math.sin(Math.PI * k) : 0).toFixed(3);
    };
    const restoreSS = () => { if (ss) { ss.classList.remove('asCover'); ss.hidden = true; ssHome.insertBefore(ss, ssNext); ss = null; } };
    const done = () => { if (gone) return; gone = true; restoreSS(); ov.remove(); if (b2 === api) b2 = null; };
    const pushTitle = () => { const im = tp.querySelector('img'); if (!calm && im) requestAnimationFrame(() => { im.style.transform = 'scale(1.04)'; }); };
    const api = {
      cover: !!cv,
      /* 표지 넘기기(바로 시작): 홈에서 막 도착한 표지를 잠깐 그대로 두었다가 넘긴다 */
      flipCover() {
        if (!cv) { shownAt = performance.now(); pushTitle(); return coverP; }
        coverP = (async () => {
          await wait(cover === 'handoff' ? 90 : 0);
          try { AudioFX.sfx('page_turn_big', .9) || paperTurn(); } catch (e) { /* 소리 없이 */ }
          pushTitle();
          await anim(560, k => turn(cv, k));
          restoreSS(); cv.remove(); shownAt = performance.now();
        })();
        return coverP;
      },
      /* 첫 장면이 막을 열 때(curtain(true) → bookCover): 제목 쪽에서 0.65초는 쉬고 넘긴다 */
      arm() { bookCover = () => api.finish(); },
      async finish() {
        await coverP;
        await wait(Math.max(0, 650 - (performance.now() - shownAt)));
        if (calm) await anim(260, k => { ov.style.opacity = (1 - k).toFixed(3); });
        else {
          try { AudioFX.sfx('page_turn', .6) || paperTurn(); } catch (e) { /* 소리 없이 */ }
          await anim(560, k => turn(tp, k));
        }
        done();
      },
      /* 소리를 못 여는 브라우저(아이폰 사파리 웹 등): 표지에서 지금 시작 화면으로 살짝 바뀌고 '이야기 시작'을 기다린다 */
      fallback() {
        const ssEl = $('#startScreen'); ssEl.hidden = false;
        anim(280, k => { ov.style.opacity = (1 - k).toFixed(3); }).then(done);
      },
      done
    };
    b2 = api;
    return api;
  }
  /* ── 책 열기 3판(시안 2026-11-22, startSeq=book3): 팝업 동화처럼 '책 한 권'이 물건으로 보인다.
     홈이 크림 종이로 걷히면(home.js openBook3) 이 페이지는 같은 크림 종이에서 시작 → 책(표지·책등·책장 단면·그림자)이 화면 높이 2/3쯤으로 내려앉고
     → 표지가 책등 경첩을 축으로 입체로 열린다(이 순간만 원근 허용 — 사용자 요청) → 오른쪽 제목 쪽(큰 레터링)에서 한 박자 → 카메라가 제목 쪽으로 다가가
     화면을 채우면 첫 장면으로 걷힌다. 탁자 사진 재질 없이 평평한 종이 바탕. 누르면 건너뛴다. 움직임 줄이기는 2판의 제목 쪽 → 페이드를 쓴다 */
  function b3Make({ art, lt, ltAr, board }) {
    const W = innerWidth, H = innerHeight, pt = H > W;
    const PAPER = '#F5EFE9', LEAF = '#F3EBDD', SH = '46,36,28', EDGE = '#EFE6D4', LINE = 'rgba(120,95,60,.28)';
    board = board || (window.BACKACCENT || {})[taleId()] || '#A93B32';
    // 책 크기: 가로 화면 = 가로로 긴 그림책(4:3), 세로 화면 = 세로로 긴 그림책(3:4). 높이 2/3 쯤, 폭은 화면의 80% 안
    const pa = pt ? 3 / 4 : 4 / 3;
    let bh = H * (pt ? .6 : .64), bw = bh * pa; if (bw > W * .8) { bw = W * .8; bh = bw / pa; }
    const S = bh * .05, T = bh * .028, B = bh * .016;   // 책등 폭, 책장 단면 두께, 뒤표지 판지 두께
    const bx = (W - bw) / 2 + S / 2, by = (H - bh - T - B) / 2;
    // 쪽 안 그림은 '다 다가갔을 때의 화면 크기'로 그리고 줄여 둔다 → 다가가도 흐려지지 않는다
    const zf = Math.max(W / bw, H / bh), VW = bw * zf, VH = bh * zf;
    const ov = document.createElement('div'); ov.id = 'b2Book';
    ov.style.cssText = `position:fixed;inset:0;z-index:96;overflow:hidden;background:${PAPER};touch-action:none;-webkit-tap-highlight-color:transparent`;
    const virt = html => `<div style="position:absolute;left:0;top:0;width:${VW.toFixed(1)}px;height:${VH.toFixed(1)}px;transform-origin:0 0;transform:scale(${(1 / zf).toFixed(5)})">${html}</div>`;
    // 제목 쪽 레터링: 다 다가갔을 때 실제로 보이는 화면(W×H, 쪽 가운데)에 맞춘 크기 — 세로 화면은 쪽 양옆이 잘리므로 쪽 폭이 아니라 화면 폭 기준
    const g = b2Geo(VW, VH, ltAr), th = Math.min(H * .42, W * .74 / ltAr), tw = th * ltAr;
    const coverHTML = `<img alt="" draggable="false" decoding="sync" src="${art}" style="${b2Box(g.art, `object-fit:contain;-webkit-mask:${B2_MASK};-webkit-mask-composite:source-in;mask:${B2_MASK};mask-composite:intersect`)}">`
      + `<img alt="" draggable="false" decoding="sync" src="${lt}" style="${b2Box(g.lt, 'object-fit:contain;' + titleOnPaper(lt))}">`;
    const titleHTML = `<img alt="" draggable="false" decoding="sync" src="${lt}" style="${b2Box({ x: (VW - tw) / 2, y: VH / 2 - H * .02 - th / 2, w: tw, h: th }, 'object-fit:contain')}">`;
    const lines = (x, y, w, h, vert) => [.2, .38, .55, .72, .88].map(f => vert
      ? `<rect x="${(x + w * f).toFixed(1)}" y="${y}" width="1" height="${h}" fill="${LINE}"/>` : `<rect x="${x}" y="${(y + h * f).toFixed(1)}" width="${w}" height="1" fill="${LINE}"/>`).join('');
    const endpaper = `radial-gradient(circle at 22% 28%, #F2C230 0 3px, transparent 4px) 0 0 / 64px 64px, radial-gradient(circle at 68% 72%, #F6ECD8 0 2.5px, transparent 3.5px) 0 0 / 64px 64px, radial-gradient(circle at 80% 20%, #E8703A 0 2px, transparent 3px) 0 0 / 64px 64px, #1F2A56`;
    ov.innerHTML = `<div class="cam" style="position:absolute;left:0;top:0;width:${W}px;height:${H}px;transform-origin:0 0;will-change:transform">
      <div class="book" style="position:absolute;left:${bx.toFixed(1)}px;top:${by.toFixed(1)}px;width:${bw.toFixed(1)}px;height:${bh.toFixed(1)}px;opacity:0;will-change:transform,opacity">
        <i class="drop" style="position:absolute;left:${(-S).toFixed(1)}px;top:0;width:${(bw + S + T).toFixed(1)}px;height:${(bh + T + B).toFixed(1)}px;border-radius:${(S * .5).toFixed(1)}px 4px 4px ${(S * .5).toFixed(1)}px;box-shadow:0 ${(bh * .035).toFixed(1)}px ${(bh * .07).toFixed(1)}px rgba(${SH},.32),0 ${(bh * .008).toFixed(1)}px ${(bh * .012).toFixed(1)}px rgba(${SH},.22)"></i>
        <svg style="position:absolute;left:${(-S).toFixed(1)}px;top:0;overflow:visible" width="${(bw + S + T).toFixed(1)}" height="${(bh + T + B).toFixed(1)}" viewBox="${(-S).toFixed(1)} 0 ${(bw + S + T).toFixed(1)} ${(bh + T + B).toFixed(1)}">
          <rect x="0" y="${(bh + T).toFixed(1)}" width="${(bw + T).toFixed(1)}" height="${B.toFixed(1)}" fill="${board}"/>
          <rect x="${bw.toFixed(1)}" y="${(T * .4).toFixed(1)}" width="${T.toFixed(1)}" height="${(bh + T * .6).toFixed(1)}" fill="${EDGE}"/>${lines(bw, T * .4, T, bh + T * .6, true)}
          <rect x="0" y="${bh.toFixed(1)}" width="${(bw + T).toFixed(1)}" height="${T.toFixed(1)}" fill="${EDGE}"/>${lines(0, bh, bw + T, T, false)}
          <rect x="${(-S).toFixed(1)}" y="0" width="${(S + 3).toFixed(1)}" height="${(bh + T + B).toFixed(1)}" rx="${(S * .5).toFixed(1)}" fill="${board}"/>
          <rect x="${(-S * .42).toFixed(1)}" y="0" width="1.5" height="${(bh + T + B).toFixed(1)}" fill="rgba(${SH},.22)"/>
        </svg>
        <div class="tp" style="position:absolute;inset:0;overflow:hidden;background:${LEAF}">${virt(titleHTML)}
          <i style="position:absolute;left:0;top:0;bottom:0;width:6%;background:linear-gradient(90deg,rgba(${SH},.18),rgba(${SH},0))"></i>
          <i class="cast" style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(${SH},.45),rgba(${SH},0) 70%);opacity:0"></i></div>
        <div class="cv" style="position:absolute;inset:0;transform-origin:0 50%;transform-style:preserve-3d;will-change:transform">
          <div style="position:absolute;inset:0;overflow:hidden;background:${PAPER};backface-visibility:hidden;-webkit-backface-visibility:hidden;box-shadow:inset 0 0 0 1px rgba(${SH},.12)">${virt(coverHTML)}
            <i style="position:absolute;left:3.2%;top:0;bottom:0;width:3px;background:linear-gradient(90deg,rgba(${SH},.28) 0 1.5px,rgba(255,255,255,.35) 1.5px 3px)"></i>
            <i class="sf" style="position:absolute;inset:0;background:rgb(${SH});opacity:0"></i></div>
          <div style="position:absolute;inset:0;overflow:hidden;background:${endpaper};transform:rotateY(180deg);backface-visibility:hidden;-webkit-backface-visibility:hidden">
            <i class="sb" style="position:absolute;inset:0;background:rgb(${SH});opacity:0"></i></div>
        </div>
      </div></div>`;
    document.body.appendChild(ov);
    const cam = ov.querySelector('.cam'), book = ov.querySelector('.book'), cv = ov.querySelector('.cv'), sf = ov.querySelector('.sf'), sb = ov.querySelector('.sb'), cast = ov.querySelector('.cast');
    let skip = false, coverP = Promise.resolve(), openAt = 0, gone = false;
    const skipNow = e => { if (e) { e.preventDefault(); e.stopPropagation(); } skip = true; };
    ov.addEventListener('pointerdown', skipNow); ov.addEventListener('click', skipNow);
    const anim = (ms, f) => new Promise(res => {
      const t0 = performance.now();
      const step = now => { const k = skip ? 1 : Math.min(1, (now - t0) / ms); f(k); if (k < 1) requestAnimationFrame(step); else res(); };
      requestAnimationFrame(step); setTimeout(() => { f(1); res(); }, ms + 700);
    });
    const wait = ms => new Promise(res => { const t0 = performance.now(); const tick = () => (skip || performance.now() - t0 >= ms) ? res() : setTimeout(tick, 30); tick(); });
    const eio = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, eo = k => 1 - Math.pow(1 - k, 3), lerp = (a, b, k) => a + (b - a) * k;
    // 카메라: 닫힌 책 = 그대로(1배). 펼칠 때 = 두 쪽이 화면에 들어오게 살짝 물러나며 가운데로. 다가갈 때 = 제목 쪽이 화면을 채울 때까지
    const camAt = (s, cx, cy, fx, fy) => { cam.style.transform = `translate(${(cx - fx * s).toFixed(2)}px, ${(cy - fy * s).toFixed(2)}px) scale(${s.toFixed(5)})`; };
    // 세로 화면은 두 쪽을 다 넣으면 책이 너무 작아져서(폰 약 0.57배) 조금만 물러나고 오른쪽(제목) 쪽에 무게를 둔다 — 왼쪽 면지는 일부만 보인다
    const sOpen = pt ? Math.max(.8, Math.min(1, (W - 64) / (2 * bw + S))) : Math.min(1, (W - 64) / (2 * bw + S)), spreadX = pt ? bx + bw * .3 : bx, midY = by + bh / 2;
    let camOpenK = 0;
    const camOpen = k => { const s = lerp(1, sOpen, k), fx = lerp(W / 2, spreadX, k); camAt(s, W / 2, H / 2, fx, lerp(H / 2, midY, k)); };
    const setOpen = k => {   // 표지 0 → 180°: 앞으로 살짝 떠서(들림) 넘어가고, 빛을 등지면 어두워진다. 제목 쪽에 표지 그늘이 졌다가 걷힌다
      const a = eio(k) * 180, r = a * Math.PI / 180, lift = Math.sin(r);
      cv.style.transform = `perspective(${(bw * 2.6).toFixed(0)}px) translateZ(${(lift * bw * .03).toFixed(1)}px) rotateY(${(-a).toFixed(2)}deg)`;
      sf.style.opacity = (Math.min(1, a / 90) * .35).toFixed(3); sb.style.opacity = (a > 90 ? Math.sin(r) * .4 : .4).toFixed(3);
      cast.style.opacity = (a < 90 ? lift * .5 : lift * .25).toFixed(3);
    };
    const done = () => { if (gone) return; gone = true; ov.remove(); if (b2 === api) b2 = null; };
    const api = {
      cover: true,
      flipCover() {
        coverP = (async () => {
          camOpen(0);
          await anim(380, k => { const e = eo(k); book.style.opacity = Math.min(1, k * 1.6).toFixed(3); book.style.transform = `translateY(${(-(1 - e) * H * .035).toFixed(1)}px) scale(${(1 + (1 - e) * .03).toFixed(4)})`; });
          await wait(120);
          try { AudioFX.sfx('page_turn_big', .9) || paperTurn(); } catch (e) { /* 소리 없이 */ }
          await anim(800, k => { setOpen(k); camOpenK = eio(k); camOpen(camOpenK); });
          openAt = performance.now();
        })();
        return coverP;
      },
      arm() { bookCover = () => api.finish(); },
      async finish() {
        await coverP;
        await wait(Math.max(0, 420 - (performance.now() - openAt)));
        // 다가가기: 제목 쪽 가운데를 화면 가운데로, 크기는 쪽이 화면을 덮을 때까지(배율은 곱으로 늘려 일정한 속도로 다가가는 느낌)
        const s0 = sOpen, s1 = zf, f0x = spreadX, f0y = midY, f1x = bx + bw / 2;
        await anim(620, k => { const e = eio(k), s = s0 * Math.pow(s1 / s0, e); camAt(s, W / 2, H / 2, lerp(f0x, f1x, e), f0y); });
        try { AudioFX.sfx('page_turn', .5); } catch (e) { /* 소리 없이 */ }
        await anim(240, k => { ov.style.opacity = (1 - k).toFixed(3); });
        done();
      },
      fallback() { const ssEl = $('#startScreen'); ssEl.hidden = false; anim(280, k => { ov.style.opacity = (1 - k).toFixed(3); }).then(done); },
      done
    };
    b2 = api;
    return api;
  }
  /* ── 책 열기 4판(시안 2026-11-22, startSeq=book4): 홈 카드가 그 자리에서 책 한 권이 되어 다가오고(home.js openBook4, 그림·시각표는 engine/book4.js),
     이 페이지는 같은 책(window.__b4, <head> 에서 누른 순간 t0 의 시계로 이미 그리는 중)을 이어받는다 — 다가오기·펼치기·제목 쪽으로 다가가기는 시계가 하고,
     여기서는 제목 쪽이 화면을 채운 뒤(TL.Z1) 첫 장면이 준비되면 그 쪽을 한 장 넘긴다. 누르면 건너뛴다 */
  function b4Make(b, hand) {
    const ctl = b.ctl, TL = PTBook.TL;
    const ov = b.root; ov.id = 'b2Book'; ov.style.zIndex = '96';
    let skip = false, taps = 0, gone = false;
    const skipNow = e => { if (e) { e.preventDefault(); e.stopPropagation(); } skip = true; taps++; ctl.skip(); };
    ov.addEventListener('pointerdown', skipNow);   // 누름 한 번 = 한 번만 센다(click 은 pointerdown 뒤에 또 오므로 세지 않는다)
    ov.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (!window.PointerEvent) skipNow(); });
    /* 움직임 하나: 시작한 뒤 새로 누르면 끝으로(시작 전의 누름은 길이를 줄이는 데만 쓴다 — 다가오는 도중 누르면 제목 쪽으로 건너뛴 뒤 짧게라도 넘어가는 모습이 보이게) */
    const anim = (ms, f) => new Promise(res => {
      const t0 = performance.now(), base = taps;
      const step = now => { const k = taps > base ? 1 : Math.min(1, (now - t0) / ms); f(k); if (k < 1) requestAnimationFrame(step); else res(); };
      requestAnimationFrame(step); setTimeout(() => { f(1); res(); }, ms + 700);
    });
    const done = () => { if (gone) return; gone = true; ctl.stop(); ov.remove(); window.__b4 = null; if (b2 === api) b2 = null; };
    const api = {
      cover: true,
      flipCover() { return ctl.reached; },
      arm() { bookCover = () => api.finish(); },
      async finish() {   // 첫 장면이 막을 열 때: 제목 쪽이 화면을 채운 뒤 최소 HOLD 만큼 읽히고(누르면 바로) 그 쪽이 넘어가며 아래에 깔린 첫 장면이 드러난다
        await ctl.reached;
        const left = (TL.Z1 + TL.HOLD - ctl.tNow()) * 1000;
        if (!skip && left > 0) await anim(left, () => {});
        ctl.stop();
        try { AudioFX.sfx('page_turn', .6); } catch (e) { /* 소리 없이 */ }
        const io = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        /* 쪽이 들리기 시작하면(약 35°) 첫 장면에 막을 열었다고 알린다 → 동화 첫 장면의 첫 카메라 이동(예: 아기 돼지 세로 화면 look(300) 300ms)이 아직 넘어가는 쪽 아래에서
           끝나, 쪽이 다 넘어갔을 때 이미 마지막 구도다(2026-11-22 사용자 '폰 세로 마지막에 급 화면 전환'). 넘김 자체는 끝까지 이어진다 */
        let lift = null; const lifted = new Promise(r => { lift = r; });
        /* 첫 대사·말풍선은 쪽이 다 넘어간 뒤에(2026-11-22 34편 점검: 35° 신호에 첫 대사가 바로 붙어 넘김 도중 말풍선이 떴다).
           카메라는 35° 에 먼저 움직이게 두고, 말(Narrator.speak·AudioFX.voice)만 넘김이 끝날 때까지 미룬다. 넘김이 끝나면 원래 함수로 되돌린다 */
        let turned = null; const turnDone = new Promise(r => { turned = r; });
        const gate = (o, k) => { const f = o && o[k]; if (typeof f !== 'function') return () => {}; const w = function (...a) { return turnDone.then(() => f.apply(this, a)); }; o[k] = w; return () => { if (o[k] === w) o[k] = f; }; };
        const ungate = [gate(typeof Narrator !== 'undefined' ? Narrator : null, 'speak'), gate(typeof AudioFX !== 'undefined' ? AudioFX : null, 'voice')];
        const opened = () => { ungate.forEach(u => u()); turned(); };
        anim((skip ? .4 : TL.TURN) * 1000, k => { const a = 90 * io(k); b.leafTurn(a); if (lift && a >= 35) { lift(); lift = null; } })   // 건너뛴 뒤에는 짧게(.4초) 넘긴다
          .then(() => { if (lift) { lift(); lift = null; } done(); opened(); });
        await lifted;
      },
      fallback() { ctl.stop(); const ssEl = $('#startScreen'); ssEl.hidden = false; anim(280, k => { ov.style.opacity = (1 - k).toFixed(3); }).then(done); },
      done
    };
    b2 = api;
    return api;
  }
  /* 처음 소리를 낼 수 있는지(누름 없이): 앱(WKWebView, 누름 필요 없음)·이전 페이지 누름이 이어지는 크롬은 true, 사파리 웹은 보통 false */
  const b2SoundOk = () => new Promise(res => {
    try { if (window.Capacitor && (!Capacitor.isNativePlatform || Capacitor.isNativePlatform())) return res(true); } catch (e) { /* 웹 */ }
    try { if (navigator.userActivation && navigator.userActivation.hasBeenActive) return res(true); } catch (e) { /* 모름 */ }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return res(true);
    let c = null; try { c = new AC(); } catch (e) { return res(true); }
    let fin = false; const end = ok => { if (fin) return; fin = true; try { c.close(); } catch (e) { /* 무시 */ } res(ok); };
    if (c.state === 'running') return end(true);
    setTimeout(() => end(c.state === 'running'), 220);
    try { c.resume().then(() => { if (c.state === 'running') end(true); }, () => {}); } catch (e) { /* 무시 */ }
  });
  /* 동그라미 장면 전환 (옛날 만화식 아이리스). focus: 동그라미가 모일 요소(주인공). 없으면 가운데
     닫힘 → 주인공 둘레에서 잠깐 멈춤 → 완전히 닫힘 → 장면 이름(오린 종이 글자) → change() → 톡 튀며 열림 */
  let cardK = 1;   /* 장면 카드 속도 배율 (cardSpeed 로 동화마다 조절, 1 = 기본) */
  async function sceneCard(label, change, focus) {
    if (VERIFY) vPost({ type: 'scene', label: label || '' });
    await restIfDue();
    if (transitionMode === 'page') return pageTurn(change);
    if (document.hidden) { $('#iris').hidden = true; if (change) change(); return; } // 안 보일 때: 넘김 연출 없이 장면만 바꾼다
    const wrap = $('#stageWrap'), ir = $('#iris'), card = $('#irisCard');
    const W = wrap.clientWidth, H = wrap.clientHeight;
    let cx = W / 2, cy = H / 2;
    if (focus && focus.getBoundingClientRect) {
      const r = focus.getBoundingClientRect(), sr = wrap.getBoundingClientRect();
      if (r.width) { cx = r.left - sr.left + r.width / 2; cy = r.top - sr.top + r.height / 2; }
    }
    const hole = Math.min(W, H) * .16;
    ir.hidden = false; card.textContent = ''; card.className = 'paperword';
    paperTurn(); // 화면 전환: 책장 넘기는 종이 소리 (없으면 합성음)
    await lidTo(ir, cx, cy, farFrom(W, H, cx, cy), hole, 520 * cardK, easeIn);
    await sleep(260 * cardK); // 주인공 둘레에 동그라미를 잠깐 남긴다
    await lidTo(ir, cx, cy, hole, 0, 180 * cardK, easeIn);
    if (label) { card.innerHTML = letters(tr(label)); card.className = 'paperword on'; tone([520, 780], .18, { type: 'triangle', vol: .12 }); }
    if (change) change();
    await sleep((label ? 1050 : 250) * cardK);
    card.className = 'paperword';
    paperTurn(); // 화면 전환: 책장 넘기는 종이 소리 (없으면 합성음)
    await lidTo(ir, W / 2, H / 2, 0, farFrom(W, H, W / 2, H / 2), 640 * cardK, easeOutBack);
    ir.hidden = true;
  }
  /* 책장 넘기기 전환: 펼친 책처럼 가운데 접는 선(책등)을 축으로 오른쪽 반 장이 들려 왼쪽으로 넘어간다.
     넘어가는 장 앞면 = 지금 장면 오른쪽 반, 뒷면 = 새 장면 왼쪽 반. 왼쪽 반은 장이 덮을 때까지 지금 장면 그대로,
     오른쪽 밑에서는 이미 새 장면이 기다린다. 장이 서 있을수록 책등 쪽이 그늘지고, 밑 장면에 그림자가 드리운다 */
  let transitionMode = 'iris';
  function snapStage() {
    const snap = $('#stage').cloneNode(true); snap.removeAttribute('id');
    // 복제본 안의 id 는 모두 지운다 (filter 정의까지). 같은 id 가 둘이면 Safari 가 복제본의 #pp 를 붙잡고 있다가,
    // 복제본이 지워진 뒤 그 필터를 쓰는 그림(인물·소품·카드)을 통째로 안 그린다. 복제본의 url(#pp) 는 원래 무대의 정의를 쓴다
    snap.querySelector('defs') && snap.querySelector('defs').remove();
    snap.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
    return snap;
  }
  async function pageTurn(change) {
    if (document.hidden) { if (change) change(); return; } // 안 보일 때: 넘김 연출 없이 장면만 바꾼다
    if (matchMedia('(orientation: portrait)').matches) return pageTurnFlat(change); // 세로 화면은 반 장이 너무 좁아 예전처럼 한 장째 넘긴다
    const wrap = $('#stageWrap'), W = wrap.clientWidth, H = wrap.clientHeight, h = W / 2;
    const half = (snap, left) => {   // 무대 크기 그대로 둔 복제본을 반쪽 창으로 본다
      const d = document.createElement('div'); d.className = 'half';
      snap.style.width = W + 'px'; snap.style.height = H + 'px'; snap.style.left = left + 'px';
      d.appendChild(snap); return d;
    };
    const book = document.createElement('div'); book.className = 'book';
    book.style.perspective = (W * 2.2).toFixed(0) + 'px';
    const old = snapStage();
    const lpage = half(old, 0); lpage.classList.add('lp');               // 왼쪽 반: 지금 장면
    const under = document.createElement('div'); under.className = 'under'; // 오른쪽 밑 새 장면 위 그림자
    const lshade = document.createElement('div'); lshade.className = 'lshade'; // 장이 내려앉는 왼쪽 그림자
    const leaf = document.createElement('div'); leaf.className = 'leaf';
    const fr = half(old.cloneNode(true), -h); fr.classList.add('fr');
    const bk = document.createElement('div'); bk.className = 'half bk';
    const frDim = document.createElement('i'), bkDim = document.createElement('i');
    fr.appendChild(frDim); bk.appendChild(bkDim);
    leaf.append(fr, bk);
    lpage.appendChild(lshade);
    book.append(lpage, under, leaf); wrap.appendChild(book);
    if (change) change();
    await sleep(40);
    AudioFX.sfx('page_turn', .9) || paperTurn(); // 책장 한 장 넘기는 소리 (Mixkit 'Page turn single')
    const D = 1300;
    const ease = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    let backed = false;
    await new Promise(res => {
      const t0 = performance.now();
      const step = now => {
        const k = Math.min(1, (now - t0) / D), e = ease(k), deg = 180 * e, s = Math.sin(Math.PI * e);
        if (!backed && deg > 60) { backed = true; bk.insertBefore(half(snapStage(), 0).firstChild, bkDim); } // 뒷면은 새 장면이 자리 잡은 뒤 뜬다
        leaf.style.transform = `rotateY(${(-deg).toFixed(2)}deg)`;
        frDim.style.opacity = (deg < 90 ? .55 * s : 0).toFixed(3);
        bkDim.style.opacity = (deg > 90 ? .55 * s : 0).toFixed(3);
        under.style.opacity = (deg < 90 ? 1 - e * 1.6 : 0).toFixed(3);
        lshade.style.opacity = (deg > 90 ? Math.min(1, (deg - 90) / 60) * s * 1.4 : 0).toFixed(3);
        if (k < 1) requestAnimationFrame(step); else res();
      };
      requestAnimationFrame(step);
      setTimeout(res, D + 400); // 화면이 안 보일 때(rAF 멈춤) 대비
    });
    book.remove();
  }
  /* 세로 화면 책장 넘기기: 접히는 선(f)이 오른쪽 끝에서 왼쪽 끝으로 지나간다.
     f 왼쪽 [0, 2f-W] = 아직 안 넘어간 지금 장면, [2f-W, f] = 넘어가며 접힌 종이 뒷면(가운데로 휜 그늘),
     f 오른쪽 = 새 장면. 접힌 선 옆에 새 장면 쪽으로 그림자. 종이 끝이 살짝 기울어(위가 먼저) 넘어간다 */
  async function pageTurnFlat(change) {
    const wrap = $('#stageWrap'), W = wrap.clientWidth, H = wrap.clientHeight;
    const book = document.createElement('div'); book.className = 'book flat';
    const front = document.createElement('div'); front.className = 'front';
    front.appendChild(snapStage());
    const flap = document.createElement('div'); flap.className = 'flap';
    const cast = document.createElement('div'); cast.className = 'cast';
    book.append(front, cast, flap); wrap.appendChild(book);
    if (change) change();
    await sleep(40);
    AudioFX.sfx('page_turn', .9) || paperTurn(); // 책장 한 장 넘기는 소리 (Mixkit 'Page turn single')
    const D = 1300, tilt = H * .18; // 위쪽 모서리가 아래보다 tilt 만큼 앞서 간다
    const ease = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    const poly = pts => `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`;
    await new Promise(res => {
      const t0 = performance.now();
      const step = now => {
        const k = Math.min(1, (now - t0) / D), e = ease(k);
        const fb = W + tilt - (W + tilt * 2) * e; // 아래 끝의 접힌 선 x
        const ft = fb - tilt;                      // 위 끝 (먼저 간다)
        // 지금 장면: 접힌 선과, 그 너머로 접혀 덮인 부분을 뺀 왼쪽 조각
        const ot = 2 * ft - W, ob = 2 * fb - W;
        front.style.clipPath = poly([[0, 0], [Math.max(0, ot), 0], [Math.max(0, ob), H], [0, H]]);
        // 접힌 뒷면: [2f-W, f] (위·아래 따로)
        flap.style.clipPath = poly([[ot, 0], [ft, 0], [fb, H], [ob, H]]);
        // 새 장면 위, 접힌 선 바로 오른쪽 그림자
        cast.style.clipPath = poly([[ft, 0], [ft + 70, 0], [fb + 70, H], [fb, H]]);
        cast.style.opacity = (k < .9 ? 1 : (1 - k) * 10).toFixed(2);
        if (k < 1) requestAnimationFrame(step); else res();
      };
      requestAnimationFrame(step);
      setTimeout(res, D + 400); // 화면이 안 보일 때(rAF 멈춤) 대비
    });
    book.remove();
  }
  /* 오린 종이 글자: 글자마다 살짝 기울고 들쭉날쭉 (같은 글은 늘 같은 모양). 낱말은 한 줄에서 끊기지 않는다 */
  function letters(text) {
    const esc = c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c] || c);
    let k = 0, n = 0;
    return String(text).split(/(\s+)/).map(w => {
      if (!w) return '';
      if (/^\s+$/.test(w)) return ' ';
      return '<span style="display:inline-block;white-space:nowrap">' + [...w].map(ch => {
        n++;
        const r = ((n * 37) % 7 - 3) * .7, y = ((n * 53) % 5 - 2) * .014;
        return `<i style="--r:${r.toFixed(1)}deg;--y:${y.toFixed(3)}em;--k:${k++}">${esc(ch)}</i>`;
      }).join('') + '</span>';
    }).join('');
  }
  /* 컷 효과음: 함수면 그대로, 스팅 이름('hit'·'bigHit'·'slip'·'bite'·'splash'·'laugh'·'magic'·'win'·'surprise' 등)이면
     AudioFX.sting으로 여러 소리를 겹쳐 울리고, 아니면 예전처럼 AudioFX[이름]() */
  function playSfx(sfx) {
    if (!sfx) return;
    if (typeof sfx === 'function') return sfx();
    if (AudioFX.hasSting && AudioFX.hasSting(sfx)) return AudioFX.sting(sfx);
    if (AudioFX[sfx]) AudioFX[sfx]();
  }
  /* 컷 그림(400x300) 안의 영어 효과 글자가 한글 4자 기준 크기 그대로라 사진 밖으로 잘리는 것을 막는다:
     폭을 재서 먼저 안쪽으로 밀고, 그래도 넘으면 글자 크기를 줄인다 (한글은 그대로) */
  function fitCutText(svg) {
    svg.querySelectorAll('text').forEach(t => {
      if (!/[A-Za-z]/.test(t.textContent)) return;
      try {
        let b = t.getBBox();
        if (b.width > 376) {
          t.setAttribute('font-size', (parseFloat(t.getAttribute('font-size')) * 376 / b.width).toFixed(1));
          b = t.getBBox();
        }
        const dx = b.x < 12 ? 12 - b.x : b.x + b.width > 388 ? 388 - b.x - b.width : 0;
        if (dx) t.setAttribute('x', (parseFloat(t.getAttribute('x') || 0) + dx).toFixed(1));
      } catch (e) { /* 측정 불가 시 그대로 */ }
    });
  }
  /* 만화 컷: draw(svg 0..400 x 0..300)로 코드가 그린다 (그림 컷은 cutImage). 탭하면 빨리 넘어간다 */
  async function cut(draw, { hold: ms = 2600, sfx } = {}) {
    const p = $('#cutPanel');
    p.innerHTML = '<div class="cut"></div>';
    const svg = el('svg', { viewBox: '0 0 400 300' }, p.firstChild);
    el('rect', { width: 400, height: 300, fill: '#1F2A56' }, svg);   // 그림을 불러오기 전 바탕
    el('image', { href: ROOT_URL + 'assets/v3w/cm_cut_bg.webp', width: 400, height: 300, preserveAspectRatio: 'xMidYMid slice' }, svg);   // 종이 햇살 바탕(생성 그림, 2026-10-29 SVG → 이미지)
    draw(svg);
    fitCutText(svg);
    p.hidden = false;
    playSfx(sfx);
    shake();
    await new Promise(res => { const t = setTimeout(res, ms); p.onpointerdown = () => { clearTimeout(t); setTimeout(res, 200); }; });
    p.hidden = true; p.innerHTML = '';
  }
  /* 그림 컷 (이미지 파일): list = ['url' | {src, sfx, hold}] — 파일이 없으면 조용히 건너뛴다.
     화면 전체 위에 뜨고, 탭하면 빨리 넘어간다. (그림 컷을 쓰는 동화용 — 선택 기능) */
  const imgCache = {};
  function preload(src) {
    if (!(src in imgCache)) {
      const i = new Image();
      imgCache[src] = new Promise(res => { i.onload = () => res(true); i.onerror = () => res(false); });
      imgCache[src].img = i; // 참조 유지 (GC 방지)
      i.src = src;
    }
    return imgCache[src];
  }
  async function cutImage(list, { hold: ms = 4000, onShow } = {}) {
    const p = $('#cutPanel');
    for (const it of [].concat(list)) {
      const o = typeof it === 'string' ? { src: it } : it;
      if (!(await preload(o.src))) continue;
      p.innerHTML = '<div class="cut img"></div>';
      const img = document.createElement('img');
      img.src = o.src; img.alt = '';
      p.firstChild.appendChild(img);
      p.hidden = false;
      playSfx(o.sfx);
      if (onShow) onShow(o);
      shake();
      await new Promise(res => {
        const t = setTimeout(res, o.hold || ms);
        p.onpointerdown = e => { e.stopPropagation(); p.onpointerdown = null; AudioFX.tap(); clearTimeout(t); setTimeout(res, 200); };
      });
      p.onpointerdown = null;
      if (p.firstChild) p.firstChild.classList.add('out'); // 컷이 겹쳐 열리면(읽어 주기 시간 제한 등) 앞 컷이 이미 비워졌을 수 있다
      await sleep(280);
    }
    p.hidden = true; p.innerHTML = '';
  }
  function shake() { const w = $('#stageWrap'); w.classList.remove('shake'); void w.offsetWidth; w.classList.add('shake'); }
  function confetti(host, n = 44) {
    host = host || $('#confetti');
    const colors = ['#E8703A', '#D9A94E', '#A93B32', '#3F6B4F', '#8B7BB8', '#F6ECD8'];
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span');
      s.style.left = Math.random() * 100 + '%'; s.style.background = colors[i % colors.length];
      s.style.animationDuration = 2.4 + Math.random() * 2 + 's'; s.style.animationDelay = Math.random() * 1.2 + 's';
      host.appendChild(s); setTimeout(() => s.remove(), 6000);
    }
  }
  /* 텍스트 효과 (의성어) — 탄력: 별이 스프링처럼 튀고, 글자가 한 자씩 떨어지며 출렁이다 자리 잡는다 */
  const SPRING = [0, 1.35, .86, 1.07, .97, 1]; // 넘쳤다 되돌아오는 스프링 곡선 (키프레임 값)
  function springFrames(fn) { return SPRING.map((v, i) => ({ transform: fn(v, i), offset: i / (SPRING.length - 1) })); }
  /* ---------- 말풍선 자리 찾기: 무대 그림(인물·소품)을 피해 가장 가까운 빈 자리 ----------
     그림마다 불투명한 곳을 24x24 칸으로 한 번 재 두고(같은 그림은 캐시), 풍선 사각형과 겹치는 넓이를 센다.
     머리 쪽(그림 위 40%)은 두 배로 센다. 배경 층(layer·bg·scene·fg·frame 이름, 무대 대부분을 덮는 큰 그림)은 빼고 본다. */
  const POP_GRID = new Map(); // href → { cells, bb } | 'wait' | null
  function popGrid(href) {
    const had = POP_GRID.get(href);
    if (had !== undefined) return had;
    POP_GRID.set(href, 'wait');
    const im = new Image();
    im.onload = () => {
      try {
        const N = 24, c = document.createElement('canvas'); c.width = c.height = N;
        const cx = c.getContext('2d', { willReadFrequently: true }); cx.drawImage(im, 0, 0, N, N);
        const d = cx.getImageData(0, 0, N, N).data, cells = [];
        let x0 = N, y0 = N, x1 = -1, y1 = -1;
        for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (d[(j * N + i) * 4 + 3] > 60) {
          cells.push(i, j); if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j;
        }
        POP_GRID.set(href, cells.length ? { cells, bb: [x0, y0, x1 + 1, y1 + 1] } : null);
      } catch (e) { POP_GRID.set(href, 'full'); } // 그림을 읽을 수 없으면 사각형으로
    };
    im.onerror = () => POP_GRID.set(href, null);
    im.src = href;
    return 'wait';
  }
  function popShown(n) {
    for (; n && n !== world; n = n.parentNode) {
      if (!(n instanceof Element)) return false;
      const cs = getComputedStyle(n);
      if (cs.display === 'none' || cs.visibility === 'hidden') return false;
      if (+cs.opacity < .15 && !(n.getAnimations && n.getAnimations().some(a => a.playState === 'running'))) return false; // 막 나타나는 중(fadeIn)이면 보이는 것으로
    }
    return n === world;
  }
  /* 무대 좌표(fxL)로 본 장애물 그림 목록: { bb, cells: [x0, y0, x1, y1, 무게], area } */
  function popObstacles(view) {
    const out = [];
    let I; try { I = fxL.getScreenCTM().inverse(); } catch (e) { return out; }
    for (const im of world.querySelectorAll('image')) {
      const href = im.getAttribute('href') || im.getAttribute('xlink:href') || '';
      const name = href.split('/').pop();
      if (!href || /layer|(^|_)bg|scene|_fg|frame/i.test(name)) continue;
      const w = +im.getAttribute('width') || 0, h = +im.getAttribute('height') || 0;
      if (w <= 0 || h <= 0) continue;
      const sm = im.getScreenCTM(); if (!sm) continue;
      const M = I.multiply(sm), x = +im.getAttribute('x') || 0, y = +im.getAttribute('y') || 0;
      const P = (u, v) => [M.a * u + M.c * v + M.e, M.b * u + M.d * v + M.f];
      const gd = popGrid(href);
      if (gd === null) continue;
      const N = 24, bb = gd && gd.bb ? gd.bb : [N * .12, N * .04, N * .88, N]; // 아직 못 잰 그림: 옆 여백만 덜어 낸 사각형
      const [ax, ay] = P(x + bb[0] / N * w, y + bb[1] / N * h), [bx, by] = P(x + bb[2] / N * w, y + bb[3] / N * h);
      const L = Math.min(ax, bx), R = Math.max(ax, bx), T0 = Math.min(ay, by), B0 = Math.max(ay, by);
      if (R - L > 620 || B0 - T0 > 460) continue; // 무대를 거의 덮는 배경 그림
      if (R < view[0] || L > view[2] || B0 < view[1] || T0 > view[3]) continue;
      if (!popShown(im)) continue;
      const headY = T0 + (B0 - T0) * .4, cells = [];
      if (gd && gd.cells) {
        const cw = Math.abs(M.a * w / N) + Math.abs(M.c * h / N), ch = Math.abs(M.b * w / N) + Math.abs(M.d * h / N);
        for (let k = 0; k < gd.cells.length; k += 2) {
          const [px, py] = P(x + (gd.cells[k] + .5) * w / N, y + (gd.cells[k + 1] + .5) * h / N);
          cells.push([px - cw / 2, py - ch / 2, px + cw / 2, py + ch / 2, py < headY ? 2 : 1]);
        }
      } else { cells.push([L, T0, R, headY, 2], [L, headY, R, B0, 1]); }
      out.push({ bb: [L, T0, R, B0], cells, area: cells.reduce((s, c) => s + (c[2] - c[0]) * (c[3] - c[1]) * c[4], 0) || 1 });
    }
    return out;
  }
  /* 카메라가 움직이는 중이어도 지금 화면에 보이는 카메라 */
  function camNow() {
    try { const m = new DOMMatrix(getComputedStyle(cam).transform); if (m.a > 0) return { z: m.a, x: (500 - m.e) / m.a, y: (280 - m.f) / m.a }; } catch (e) { /* 아래 */ }
    return { ...camState };
  }
  /* (x,y) 에 놓을 hw×hh(반폭·반높이, 무대 좌표) 풍선의 자리: 겹침이 적으면 그대로, 많으면 가까운 빈 곳 */
  function popPlace(x, y, hw, hh, view) {
    const clampX = v => Math.min(Math.max(v, view[0] + hw), view[2] - hw), clampY = v => Math.min(Math.max(v, view[1] + hh), view[3] - hh);
    const x0 = view[2] - view[0] > hw * 2 ? clampX(x) : (view[0] + view[2]) / 2, y0 = view[3] - view[1] > hh * 2 ? clampY(y) : (view[1] + view[3]) / 2;
    let obs; try { obs = popObstacles(view); } catch (e) { obs = []; }
    if (!obs.length) return [x0, y0];
    const sw = hw * .86, sh = hh * .8, area = 4 * sw * sh; // 구름 모양이라 모서리는 비어 있다
    const cost = (cx, cy) => { // 풍선 넓이 중 그림이 차지한 몫 + 그림마다 가려진 몫(작은 인물도 덮지 않게)
      const l = cx - sw, r = cx + sw, t = cy - sh, b = cy + sh;
      let s = 0, f = 0;
      for (const o of obs) {
        if (o.bb[2] < l || o.bb[0] > r || o.bb[3] < t || o.bb[1] > b) continue;
        let q = 0;
        for (const c of o.cells) { const ix = Math.min(r, c[2]) - Math.max(l, c[0]); if (ix <= 0) continue; const iy = Math.min(b, c[3]) - Math.max(t, c[1]); if (iy > 0) q += ix * iy * c[4]; }
        s += q; f += q / o.area;
      }
      return s / area + f * .8;
    };
    const c0 = cost(x0, y0);
    if (c0 < .06) return [x0, y0];
    const z = Math.max(1, camState.z);
    let best = [x0, y0], bestC = c0;
    for (let r = 30; r <= 360; r += 30) for (let k = 0; k < 16; k++) {
      const a = k / 16 * Math.PI * 2, cx = clampX(x0 + Math.cos(a) * r / z), cy = clampY(y0 + Math.sin(a) * r / z);
      const d = Math.hypot(cx - x0, cy - y0) * z;
      const c = cost(cx, cy) + d / 700 + (cy > y0 + 8 / z ? .06 : 0); // 가까운 곳, 아래보다 위
      if (c < bestC) { bestC = c; best = [cx, cy]; }
    }
    return best;
  }
  function pop(x, y, word, color = '#A93B32') {
    // 카메라가 가까이 붙을수록 화면에서 커지므로 확대 배율만큼 줄여 늘 비슷한 크기로 보이게
    if (AudioFX.countPop) AudioFX.countPop(); // 세는 박자면 음이 올라가는 pop
    const ax = x, ay = y, cn = camNow();
    const g = el('g', { transform: `translate(${x},${y}) scale(${(1 / Math.max(1, cn.z)).toFixed(3)})` }, fxL);
    g.style.pointerEvents = 'none'; // 풍선과 글자는 누름을 받지 않는다 (밑의 인물·물건이 그대로 눌린다)
    const txt = tr(word), FONT = "'Pretendard Variable', Pretendard, sans-serif";
    const latin = /[A-Za-z]/.test(txt), vw = viewWidth(), maxW = vw * .6;
    // 말풍선: 뾰족한 별 대신 가장자리가 동글동글한 종이 구름 (120 단위 상자, 가운데 0,0)
    const BURST = pop.shape = pop.shape || (() => {
      const n = 11, R = 44, r = 15, P = i => { const a = i / n * Math.PI * 2 - Math.PI / 2; return [(R * Math.cos(a)).toFixed(1), (R * Math.sin(a)).toFixed(1)]; };
      let d = 'M' + P(0).join(' ');
      for (let i = 1; i <= n; i++) d += ` A${r} ${r} 0 0 1 ${P(i).join(' ')}`;
      return d + ' Z';
    })();
    const pieces = []; // { s: 글자(또는 낱말), x, y } — 가운데 기준 배치
    let size, bwW, bwH; // 풍선 그림 크기: 글자에 맞춰 작게 (2026-10-27 인물을 가려 답답하다는 지적으로 줄임)
    if (!latin) { // 한글: 한 자씩 고정 폭
      const chars = [...txt]; size = chars.length > 3 ? 38 : 44;
      const cw = ch => /[!?~.…,]/.test(ch) ? size * .42 : size * .86; // 문장부호는 좁게
      const total = chars.reduce((a, ch) => a + cw(ch), 0);
      let cursor = -total / 2;
      chars.forEach(ch => { pieces.push({ s: ch, x: cursor + cw(ch) / 2, y: 0 }); cursor += cw(ch); });
      bwW = Math.min(Math.max(total + size * 1.5, size * 2.6), vw * .9); bwH = size * 2.15;
    } else { // 영어: 낱말 단위로 실제 글자 폭을 재서 놓고, 너무 길면 글자를 줄이고 두 줄 이상으로 나눈다
      const cx = (pop.cvs = pop.cvs || document.createElement('canvas')).getContext('2d');
      const words = txt.split(/\s+/).filter(Boolean);
      let lines, wid, lw, sp;
      size = words.length > 1 || txt.length > 6 ? 38 : 44;
      for (;;) {
        cx.font = `600 ${size}px ${FONT}`;
        wid = words.map(w => cx.measureText(w).width); sp = cx.measureText(' ').width + size * .22; // 흰 테두리에 먹히지 않게 낱말 사이를 조금 더 띄운다
        lines = [[]]; lw = [0];
        words.forEach((w, i) => {
          let L = lines.length - 1;
          if (lines[L].length && lw[L] + sp + wid[i] > maxW) { lines.push([]); lw.push(0); L++; }
          lw[L] += (lines[L].length ? sp : 0) + wid[i]; lines[L].push(i);
        });
        if ((Math.max(...lw) <= maxW && lines.length <= 3) || size <= 24) break;
        size -= 4;
      }
      const lh = size * 1.08, W = Math.max(...lw);
      lines.forEach((ln, li) => {
        let cur = -lw[li] / 2;
        ln.forEach(i => { pieces.push({ s: words[i], x: cur + wid[i] / 2, y: (li - (lines.length - 1) / 2) * lh }); cur += wid[i] + sp; });
      });
      bwW = Math.min(Math.max(size * 2.8, W + size * 1.6), vw * .9); bwH = size * 2.15 + (lines.length - 1) * lh * 1.1;
    }
    const z = Math.max(1, cn.z);
    { // 자리: 보이는 무대 안에서, 인물·물건 그림을 덮지 않는 가장 가까운 곳 (가장자리에서도 잘리지 않게)
      const hv = vw / 2 / z, m = 8 / z, view = [cn.x - hv + m, cn.y - 280 / z + m, cn.x + hv - m, cn.y + 280 / z - m];
      [x, y] = popPlace(x, y, bwW / 2 / z, bwH / 2 / z, view);
      g.setAttribute('transform', `translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${(1 / z).toFixed(3)})`);
    }
    { // 같은 자리에서 연달아 터지면(톡톡톡 세기) 앞의 것은 비켜 사라지고, 아직 막 터진 것이면 새것을 옆으로 비킨다
      const now = performance.now();
      let cur = x;
      const bw0 = bwW / z, bh0 = bwH / z, hit = p => now - p.t < 1000 && Math.abs(p.x - cur) < (p.w + bw0) / 2 && Math.abs(p.y - y) < (p.h + bh0) / 2;
      const young = POPS.find(p => hit(p) && now - p.t < 250 && p.txt !== txt);
      if (young) { cur += (pop.flip = !pop.flip) ? 80 : -80; g.setAttribute('transform', `translate(${cur.toFixed(1)},${y.toFixed(1)}) scale(${(1 / z).toFixed(3)})`); }
      POPS.forEach(p => { if (p.g.isConnected && hit(p)) fadePop(p, Math.max(0, 250 - (now - p.t))); });
      POPS.splice(0, POPS.length, ...POPS.filter(p => p.g.isConnected && now - p.t < 2500));
      POPS.push({ g, x: cur, y, w: bw0, h: bh0, t: now, txt });
      x = cur;
    }
    const sc = `scale(${(bwW / 118).toFixed(3)},${(bwH / 118).toFixed(3)})`;
    const bw = el('g', {}, g);
    { // 비켜 놓였으면 받침(꼬리)이 원래 자리(말하는 인물·소리 난 곳) 쪽을 가리킨다: 살구색 받침 위에 크림 종이 두 겹
      const dx = (ax - x) * z, dy = (ay - y) * z, d = Math.hypot(dx, dy);
      if (d > bwH * .45) {
        const ux = dx / d, uy = dy / d, px = -uy, py = ux, a = bwW / 2 * .86, b = bwH / 2 * .82;
        const e = 1 / Math.hypot(ux / a, uy / b), tip = Math.min(d, e + 30), bs = Math.min(15, b * .45);
        const tri = (k, w) => `M${(ux * (e - 16) + px * w).toFixed(1)} ${(uy * (e - 16) + py * w).toFixed(1)} L${(ux * (tip + k)).toFixed(1)} ${(uy * (tip + k)).toFixed(1)} L${(ux * (e - 16) - px * w).toFixed(1)} ${(uy * (e - 16) - py * w).toFixed(1)} Z`;
        el('path', { d: tri(5, bs + 5), fill: '#F2A671' }, bw);
        el('path', { d: tri(-2, bs), fill: '#EEDFC6' }, bw);
      }
    }
    // 종이 공예 말풍선 그림(assets/ui/pop_bubble.webp: 크림 종이 + 살구색 받침 두 겹). 못 불러오면 그린 구름 모양
    const bimg = el('image', { href: ROOT_URL + 'assets/ui/pop_bubble.webp', x: -bwW / 2, y: -bwH / 2, width: bwW, height: bwH, preserveAspectRatio: 'none' }, bw);
    bimg.addEventListener('error', () => { bimg.remove(); el('path', { d: BURST, fill: '#FFF7EA', stroke: '#E9C79A', 'stroke-width': 2.2, 'vector-effect': 'non-scaling-stroke', transform: sc }, bw); });
    bw.style.transformBox = 'view-box'; bw.style.transformOrigin = '0 0';
    bw.animate(springFrames(v => `scale(${v}) rotate(${(1 - v) * 12}deg)`), { duration: 620, easing: 'ease-out', fill: 'both' });
    const step = latin ? 140 : 70;
    pieces.forEach((pc, i) => {
      const t = el('text', { 'text-anchor': 'middle', 'font-size': size, fill: color, 'font-family': FONT, stroke: '#fff', 'stroke-width': 8, 'paint-order': 'stroke', text: pc.s }, g);
      if (latin) t.setAttribute('font-weight', 600);
      t.style.transformBox = 'view-box'; t.style.transformOrigin = '0 0';
      const rot = (i % 2 ? 1 : -1) * 9;
      t.animate(springFrames((v, k) => `translate(${pc.x}px, ${pc.y + size * .36 - (k === 0 ? 56 : 0)}px) scale(${Math.max(v, .01)}) rotate(${k < 3 ? rot : 0}deg)`),
        { duration: 700, delay: step * i, easing: 'ease-out', fill: 'both' });
    });
    // 오래 남아 인물을 가리지 않게: 글자 수에 맞춰 짧게 (한글 1.3~2.3초, 영어 1.4~2.6초)
    const n = latin ? txt.split(/\s+/).length : [...txt].length;
    const life = g.animate([{ opacity: 1 }, { opacity: 1, offset: .78 }, { opacity: 0 }], { duration: latin ? Math.min(2600, Math.max(1400, 1100 + n * 260)) : Math.min(2300, Math.max(1300, 1000 + n * 120)) });
    life.finished.then(() => g.remove(), () => {});
    POPS[POPS.length - 1].life = life;
  }
  const POPS = []; // 최근 pop들 (겹침 정리용)
  function fadePop(p, wait) { // 앞 숫자를 0.15초에 걸쳐 작아지며 지운다
    if (p.fading) return; p.fading = true;
    setTimeout(() => {
      if (p.life) p.life.cancel();
      const a = p.g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: 'forwards' });
      a.finished.then(() => p.g.remove(), () => {});
    }, wait);
  }

  /* ---------- 음 재생 (동화별 효과음: 개굴 음계, 음매 등) ---------- */
  let actx = null;
  function tone(freq, dur = .2, { type = 'triangle', vol = .22, when = 0 } = {}) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      const t0 = actx.currentTime + when, o = actx.createOscillator(), g = actx.createGain();
      o.type = type;
      if (Array.isArray(freq)) { o.frequency.setValueAtTime(freq[0], t0); o.frequency.exponentialRampToValueAtTime(Math.max(freq[1], 1), t0 + dur); }
      else o.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
      o.connect(g).connect(actx.destination); o.start(t0); o.stop(t0 + dur + .05);
    } catch (e) { /* 소리 없이 진행 */ }
  }

  /* ---------- 조사: 받침을 보고 고른다 (양+이랑 → 양이랑, 소+랑 → 소랑) ---------- */
  function josa(word, pair) {
    const [withB, noB] = pair.split('/');
    const w = String(word).replace(/[^가-힣a-zA-Z0-9]+$/, '');
    const c = w.charCodeAt(w.length - 1);
    if (c >= 0xAC00 && c <= 0xD7A3) {
      const jong = (c - 0xAC00) % 28;
      if (withB === '으로') return word + (jong === 0 || jong === 8 ? '로' : '으로'); // ㄹ받침은 '로'
      return word + (jong ? withB : noB);
    }
    return word + noB;
  }

  /* ---------- 장면 비우기 ---------- */
  function clear() { bgL.innerHTML = ''; world.innerHTML = ''; fxL.innerHTML = ''; }

  /* ---------- 틀 만들기 ---------- */
  /* 표지 그림(책 표지·책장·끝 화면)과 캐릭터 스티커를 주인공 모습에 맞춘다(engine/names.js, 2026-11-24). names.js 가 없는 동화는 그대로 */
  const coverOf = (id, p) => { try { return typeof Names !== 'undefined' && Names.cover ? Names.cover(id, p) : p; } catch (e) { return p; } };
  const castImg = (id, p) => { try { return typeof Names !== 'undefined' && Names.artSrc ? Names.artSrc(id, p) : p; } catch (e) { return p; } };
  /* 저장소 뿌리(홈·썸네일 경로): 이 엔진 파일(engine/tale.js)의 한 단계 위 */
  const ROOT_URL = (() => { try { return new URL('../', document.currentScript.src).href; } catch (e) { return '../../'; } })();
  preload(ROOT_URL + 'assets/v3w/cm_cut_bg.webp');   // 만화 컷 바탕은 첫 컷에 바로 보이게 미리
  /* 동화 id = 폴더 이름 (tales/<id>/index.html) */
  /* thumbs.js 캐시 버전: index.html 의 thumbs.js?v= 와 같이 올린다 */
  const THUMBS_V = '20261216xt1';
  const titleOnPaper = url => window.PTLettering ? PTLettering.paperStyle(url) : '';
  const titleImage = () => {
    const id = taleId(), en = englishOn();
    return ROOT_URL + (window.PTLettering ? PTLettering.src(id, en) : `assets/thumbs/${id}_lt${en ? '_en' : ''}.webp?v=c2`);
  };
  const taleId = () => { const m = location.pathname.match(/\/tales\/([^/]+)\//); return m ? decodeURIComponent(m[1]) : ''; };
  /* 읽어 주기 단추의 펼친 책 (종이 두 장) */
  /* 단추 그림은 앱 UI 생성 그림(assets/ui/*.webp)을 쓴다(2026-10-29 사용자 지시: SVG 그림 → 이미지) */
  const uiPic = (k, cls = '') => `<img class="uipic ${cls}" src="${ROOT_URL}assets/ui/${k}.webp" alt="" aria-hidden="true" draggable="false">`;
  /* 별 조각(2026-10-31 사용자): 종이 별 그림(star_one)을 꼭지 다섯 개로 나눈다. n = 받은 조각 수, only = 그 조각 하나만(날아오는 조각). home.js 의 starPieces 와 같은 모양 */
  let spUid = 0;
  function starPieces(n, only = -1) {
    const u = 'sp' + (++spUid), C = 50, R = 80, rad = d => d * Math.PI / 180;
    const pt = d => `${(C + R * Math.cos(rad(d))).toFixed(1)},${(C + R * Math.sin(rad(d))).toFixed(1)}`;
    let defs = '', body = '';
    for (let k = 0; k < 5; k++) {
      if (only >= 0 && k !== only) continue;
      const a = -90 + k * 72;
      defs += `<clipPath id="${u}-${k}"><polygon points="${C},${C} ${pt(a - 36)} ${pt(a + 36)}"/></clipPath>`;
      body += `<g clip-path="url(#${u}-${k})" class="${only >= 0 || k < n ? 'on' : 'off'}"><image href="${ROOT_URL}assets/ui/star_one.webp?v=s4a" width="100" height="100"/></g>`;
    }
    const cuts = only >= 0 ? '' : [...Array(5)].map((_, k) => `<line x1="${C}" y1="${C}" x2="${(C + 50 * Math.cos(rad(-54 + k * 72))).toFixed(1)}" y2="${(C + 50 * Math.sin(rad(-54 + k * 72))).toFixed(1)}"/>`).join('');
    return `<svg class="star-pc" viewBox="0 0 100 100" aria-hidden="true"><defs>${defs}</defs>${body}<g class="cuts">${cuts}</g></svg>`;
  }
  /* 화면 단추 기호는 단색(홈 UI 2판, 2026-10-30 사용자: 홈 아이콘도 모노톤). 색은 단추가 정한다(currentColor) */
  const MONO = {
    ic_home: '<path d="M12 3.2L2.6 11a1 1 0 0 0 .6 1.8H5V20a1 1 0 0 0 1 1h4.2v-5.4h3.6V21H18a1 1 0 0 0 1-1v-7.2h1.8a1 1 0 0 0 .6-1.8z"/>',
    ic_again: '<path d="M12 4a8 8 0 0 1 7.3 4.7l1.6-.9a.8.8 0 0 1 1.2.8l-.6 4.6a.8.8 0 0 1-1.1.6l-4.2-1.9a.8.8 0 0 1-.1-1.4l1.5-.9A5.4 5.4 0 1 0 17.4 15a1.3 1.3 0 0 1 2.3 1.2A8 8 0 1 1 12 4z"/>',
    ic_play: '<path d="M8 5.2v13.6a1 1 0 0 0 1.5.9l10.6-6.8a1 1 0 0 0 0-1.7L9.5 4.3A1 1 0 0 0 8 5.2z"/>',
    ic_book: '<path fill-rule="evenodd" d="M2.5 5.2c3.2-1.3 6.3-1.1 9 .9v14.2c-2.7-1.7-5.8-1.9-9-.7zM21.5 5.2c-3.2-1.3-6.3-1.1-9 .9v14.2c2.7-1.7 5.8-1.9 9-.7z"/>',
    ic_rotate: '<path fill-rule="evenodd" d="M7 2h7a2 2 0 0 1 2 2v9h-2V5H7v14h4v2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm7 15a1 1 0 0 1 1-1h5a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-5a1 1 0 0 1-1-1z"/><path d="M18.5 4.5a4 4 0 0 1 3 3.8h1.2l-2 2.4-2-2.4h1.2a2.4 2.4 0 0 0-1.6-2.2z"/>'
  };
  const monoPic = (k, cls = '') => `<svg class="uipic mono ${cls}" viewBox="0 0 24 24" aria-hidden="true">${MONO[k]}</svg>`;
  const BOOK_SVG = monoPic('ic_book', 'book');
  const PLAY_SVG = monoPic('ic_play', 'play');
  /* 시작·끝 화면의 구멍 그림: 밝은 종이 = <id>_light.webp(THUMBS2L), 어두운 종이 = <id>.webp(THUMBS2). 없으면 빈 구멍 */
  function heroes() {
    const id = taleId(), dark = { matches: false, addEventListener() {} }; // 다크 모드 없음: 늘 밝은 종이
    const portraitMQ = window.matchMedia('(orientation: portrait)');
    /* 시작 화면 키아트: <id>_key_wide.webp(가로) / <id>_key_tall.webp(세로), 둘 다 있을 때만 (THUMBSKEY). 없으면 예전 구멍 배치 */
    const keySrc = () => (window.THUMBSKEY || []).includes(id)
      ? coverOf(id, `${ROOT_URL}assets/thumbs/${id}_key_${portraitMQ.matches ? 'tall' : 'wide'}.webp`) : '';
    const set = () => {
      const has = window.THUMBS2L || [];
      const src = has.includes(id) ? `${ROOT_URL}assets/thumbs/${id}_light.webp` : '';
      document.querySelectorAll('.hero').forEach(h => {
        const img = h.querySelector('img');
        h.classList.toggle('plain', !src);
        if (src && img.getAttribute('src') !== src) img.src = src;
        if (!src) img.removeAttribute('src');
      });
      const ss = document.getElementById('startScreen'), ki = ss && ss.querySelector('.keyimg'), ks = keySrc();
      if (ki) {
        ss.classList.toggle('keyed', !!ks);
        const lp = ((window.THUMBSKEYLIGHT || {})[id]) || '';
        ss.classList.toggle('light', !!(ks && lp)); if (lp) ss.style.setProperty('--keypaper', lp); else ss.style.removeProperty('--keypaper');
        if (ks && ki.getAttribute('src') !== ks) ki.src = ks;
        if (!ks) ki.removeAttribute('src');
      }
      return src;
    };
    dark.addEventListener ? dark.addEventListener('change', set) : dark.addListener(set);
    portraitMQ.addEventListener ? portraitMQ.addEventListener('change', set) : portraitMQ.addListener(set);
    window.addEventListener('resize', set); window.addEventListener('orientationchange', set);
    return new Promise(res => {
      if (!id) return res();
      const sc = document.createElement('script');
      sc.src = ROOT_URL + 'assets/thumbs/thumbs.js?v=' + THUMBS_V; // 홈(index.html)과 같은 버전: 옛 표가 캐시에 남아 새 동화 색·그림이 빠지지 않게
      sc.onload = sc.onerror = () => {
        const src = set();
        const ki = document.querySelector('#startScreen .keyimg');
        const img = ki && ki.getAttribute('src') ? ki : document.querySelector('#startScreen .hero img');
        if (!src && img === ki && !ki.getAttribute('src')) return res();
        if (!img.getAttribute('src') || img.complete) return res();
        img.addEventListener('load', res, { once: true }); img.addEventListener('error', res, { once: true });
      };
      document.head.appendChild(sc);
    });
  }
  /* 들어올 때: 홈에서 닫고 온 극장 막(빨간 종이 커튼 두 폭 + 휘장)이 준비되면 양쪽으로 열린다(2026-10-30 조리개 → 커튼) */
  function arrive(ready) {
    const a = document.createElement('div');
    a.id = 'arrive'; a.className = 'curt shut';
    a.innerHTML = `<div class="cp l"></div><div class="cp r"></div><div class="val"></div>`;
    document.body.appendChild(a);
    const gone = () => a.remove();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { gone(); return; }
    const fallback = setTimeout(gone, 2800);
    const L = a.querySelector('.l'), R = a.querySelector('.r'), V = a.querySelector('.val');
    Promise.race([ready, sleep(450)]).then(() => {
      a.classList.remove('shut');
      const t0 = performance.now(), ms = 900;
      const f = now => {
        const t = Math.min(1, (now - t0) / ms), k = Math.min(1, t / .8), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        const x = e * 102;
        const sway = Math.sin(Math.PI * k) * 3;
        L.style.transform = `translateX(${-x}%) skewX(${-sway}deg)`; R.style.transform = `translateX(${x}%) skewX(${sway}deg)`;
        const v = Math.max(0, (t - .45) / .55); V.style.transform = `translateY(${(-100 * v * v).toFixed(2)}%)`;
        if (t < 1) requestAnimationFrame(f); else { clearTimeout(fallback); gone(); }
      };
      requestAnimationFrame(f);
    });
  }
  /* 무대 구멍(#frame)을 무대(1000x560)가 화면에 놓인 자리에 맞춘다: 가로 = 전체 맞춤(meet), 세로 = 꽉 채움(slice) */
  function fitFrame(portrait) {
    const w = $('#stageWrap'), f = $('#frame'), W = w.clientWidth, H = w.clientHeight;
    if (!W || !H) return;
    const k = portrait ? Math.max(W / 1000, H / 560) : Math.min(W / 1000, H / 560), fw = 1000 * k, fh = 560 * k;
    const mx = (W - fw) / 2, my = (H - fh) / 2;
    Object.assign(f.style, { left: mx + 'px', top: my + 'px', width: fw + 'px', height: fh + 'px' });
    f.classList.toggle('edge', Math.min(mx, my) < 6); // 화면 가장자리에 닿으면 모서리는 네모
    // 종이 액자(#deco): 가로는 무대 자리에, 세로는 보이는 화면 전체에 (세로용 액자 그림을 늘려 맞춘다)
    const d = $('#deco');
    if (d && !d.hidden) {
      if (portrait) Object.assign(d.style, { left: 0, top: 0, width: W + 'px', height: H + 'px', backgroundImage: `url(${d.dataset.tall})` });
      else Object.assign(d.style, { left: mx + 'px', top: my + 'px', width: fw + 'px', height: fh + 'px', backgroundImage: `url(${d.dataset.wide})` });
    }
  }

  /* 화면 글자 번역: 영어 모드이고 이 동화에 영어 자료(TEXT_EN·NARRATION_CLIPS_EN)가 있을 때만 영어, 아니면 한국어 그대로 */
  const ENGINE_EN = { '끝내기': 'Exit', '돌려서 크게 보기': 'Rotate for a bigger view', '이야기 시작': 'Start story', '처음으로': 'Home', '다시 보기': 'Watch again', '끝!': 'The End!',
    '자동 재생': 'Auto play', '읽어 주기': 'Read to me', '오늘 동화 끝! 내일 또 만나요': 'The end! See you tomorrow', '한 번 더': 'Once more', '홈으로': 'Home',
    '오늘은 여기까지! 눈을 쉬어요': 'That is enough for today. Let our eyes rest.', '어른이 +10분': 'Grown-up: +10 min', '어른이 확인해 주세요': 'Grown-ups, please check', '닫기': 'Close',
    '놀이': 'Play', '스티커북': 'Sticker Book', '별 조각': 'Star pieces', '스티커를 받았어요!': 'You got a sticker!', '별 조각 하나 받았어요!': 'You got a star piece!', '별이 완성됐어요! 동화를 하나 열 수 있어요': 'Your star is complete! You can open a tale.', '동화 스티커를 받았어요!': 'You got a story sticker!', '퍼즐 조각을 받았어요!': 'You got a puzzle piece!', '그림이 완성됐어요!': 'The picture is complete!' };
  /* 이름 바꾸기(engine/names.js): 번역한 글의 아이·강아지 이름을 바꾼다(부제·장면 카드·이름표). 꺼져 있으면 그대로 */
  const nameView = t => { try { return typeof Names !== 'undefined' ? Names.view(t) : t; } catch (e) { return t; } };
  const tr = ko => {
    if (!englishOn()) return nameView(ko);
    const t = typeof TEXT_EN !== 'undefined' && TEXT_EN[ko], c = NARRATION_CLIPS_EN[ko];
    return nameView(t || (c && c.t) || ENGINE_EN[ko] || ko);
  };


  /* ---------- 놀이 시간 알림 (보호자가 홈의 보호자 메뉴에서 정한다. 기본: 끔) ----------
     동화가 열려 있고 화면이 보이는 동안만 오늘 쓴 시간을 센다. 시간이 되면 장면이 바뀌는 자리(막·동그라미 전환)에서
     조용한 쉬는 화면을 보여 준다. 소리 알람이나 갑작스러운 종료는 없다. */
  const PT = (() => {
    const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
    const rd = (k, f) => { try { return JSON.parse(localStorage.getItem(k)) ?? f; } catch (e) { return f; } };
    const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 저장 없이도 이번 실행에서는 동작 */ } };
    const used = () => { const u = rd('play_used', null); return u && u.d === today() ? u.ms : 0; };
    const bonus = () => { const b = rd('play_bonus', null); return b && b.d === today() ? b.min : 0; };
    const limit = () => +rd('play_limit_min', 0) || 0;
    let running = false;
    setInterval(() => { if (running && document.visibilityState === 'visible') wr('play_used', { d: today(), ms: used() + 1000 }); }, 1000);
    return {
      run(on) { running = on; },
      due() { const l = limit(); return l > 0 && used() >= (l + bonus()) * 60000; },
      extend(min) { wr('play_bonus', { d: today(), min: bonus() + min }); },
    };
  })();
  let restShow = null; // mount 가 채운다: 쉬는 화면을 보여 주고, 어른이 시간을 늘리면 풀려난다
  const restIfDue = async () => { if (PT.due() && restShow) await restShow(); };

  function mount({ title, subtitle, run, note = false, endTitle = '끝!', frame = null, transition = 'page', read = false }) /* 2026-10-19: 모든 동화 기본 = 책장 넘기기 (?trans=iris 로 예전 동그라미) */ {
    document.title = tr(title);
    readOpt = !!read; // 읽어 주기(READ_ACTS)를 갖춘 동화만
    const home = ROOT_URL + 'index.html?from=app' + (READ_Q ? '#night' : '');
    /* 시작 화면 두 변형(APP_SCREENS_PLAN S5): 동화 탭에서 = 감빛 '이야기 시작' 하나(읽어 주기는 잠자리 탭이 맡는다, 2026-10-30 사용자), 잠자리 탭에서(?read=1) = 큰 '읽어 주기' + 작은 '놀이' */
    const PLAYB = `<button class="pill go" id="startBtn"><svg class="play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6a1 1 0 0 0 1.5.9l10.6-6.8a1 1 0 0 0 0-1.7L9.5 4.3A1 1 0 0 0 8 5.2z"/></svg>${tr('이야기 시작')}</button>`;
    const PLAYS = `<button class="pill" id="startBtn">${PLAY_SVG}${tr('놀이')}</button>`;
    const READB = hide => `<button class="pill read" id="readBtn" type="button"${hide ? ' hidden' : ''}>${BOOK_SVG}${tr('읽어 주기')}</button>`;
    const readFirst = readOpt && READ_Q;
    const startPills = readFirst ? READB(false).replace('pill read', 'pill go read') + PLAYS : PLAYB;
    document.body.insertAdjacentHTML('beforeend', `
<div id="tale">
  <div id="stageWrap">
    <svg id="stage" viewBox="0 0 1000 560" preserveAspectRatio="xMidYMid meet">
      <defs>
        <filter id="pp" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="#2E241C" flood-opacity=".45"/></filter>
        <filter id="ppFast" x="-2%" y="-20%" width="104%" height="150%"><feFlood flood-color="#2E241C" flood-opacity=".32"/><feComposite in2="SourceAlpha" operator="in"/><feOffset dy="4"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <!-- 누를 수 있는 동안만 색지 테두리와 얕은 그림자. 투명한 터치 영역은 그리지 않는다. -->
        <filter id="armGlow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="3"/>
          <feComponentTransfer result="edge"><feFuncA type="linear" slope="8" intercept="-.7"/></feComponentTransfer>
          <feFlood flood-color="#FFF8DF"/>
          <feComposite in2="edge" operator="in"/>
          <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#452718" flood-opacity=".65"/>
          <feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <filter id="hintGlow" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="0" dy="0" stdDeviation="9" flood-color="#FFD54F" flood-opacity="1"/></filter>
      </defs>
      <g id="cam"><g id="bgL"></g><g id="world"></g><g id="fxL"></g></g>
    </svg>
    <div id="frame"></div><div id="deco" hidden></div><div id="apron"></div>
    <div id="iris" hidden><i class="lid"></i><span id="irisCard"></span></div>
    <div id="veil" class="shut"><i class="lid"></i></div>
    <div id="confetti"></div>
    <button class="pill" id="finBtn" hidden>${tr('끝내기')}</button>
  </div>
  <div id="rotateHint">${monoPic('ic_rotate')}${tr('돌려서 크게 보기')}</div>
  <div id="ptTitle" aria-hidden="true"></div>
  <div id="bubble" hidden><span id="bubbleFace" aria-hidden="true" hidden></span><p id="bubbleText"></p></div>
  <div id="choiceTray" hidden></div>
  <div id="hand" hidden>${handSvg()}</div>
  <div id="cutPanel" hidden></div>
  <div id="startScreen" class="screen">
    <a class="homeIcon" id="homeIcon" href="${home}" aria-label="${tr('처음으로')}">${monoPic('ic_home')}</a>
    ${AUTO() ? `<i class="autobadge" aria-hidden="true">${monoPic('ic_play')}</i>` : ''}
    <img class="keyimg" alt="" decoding="async">
    <div class="hero plain"><img alt="" decoding="async"></div>
    <div class="words">
      <h1 class="paperword ttl" aria-label="${tr(title)}">${letters(tr(title))}</h1>
      ${subtitle ? `<p class="sub">${tr(subtitle)}</p>` : ''}
      <div class="pills" id="startPills">${startPills}</div>
      ${note ? `<p class="note">${note}</p>` : ''}
    </div>
  </div>
  <div id="endScreen" class="screen back" hidden>
    <div class="bwin"><img class="bimg" alt="" decoding="async"></div>
    <div class="words">
      <h2 class="paperword ttl" aria-label="${tr(endTitle)}">${letters(tr(endTitle))}</h2>
      <p class="sub" id="endMsg" hidden></p>
      <div class="rbtns">
        <a class="rbtn" id="homeBtn" href="${home}" aria-label="${tr('홈으로')}">${monoPic('ic_home')}<span>${tr('홈으로')}</span></a>
        <button type="button" class="rbtn go" id="againBtn" aria-label="${tr('한 번 더')}">${monoPic('ic_again')}<span>${tr('한 번 더')}</span></button>
      </div>
    </div>
    <div class="aw-tray" id="awTray" hidden>
      <div class="aw-book" id="awBook" role="img" aria-label="${tr('스티커북')}"><i class="aw-hole"></i></div>
      <div class="aw-plate" id="awPlate" role="img" aria-label="${tr('별 조각')}" hidden></div>
    </div>
    <div id="endConfetti" class="endconf"></div>
  </div>
  <div id="restScreen" class="screen" hidden>
    <div class="words">
      <h2 class="paperword ttl">${letters(tr('오늘은 여기까지! 눈을 쉬어요'))}</h2>
      <div class="pills"><a class="pill go" href="${home}">${tr('홈으로')}</a></div>
      <div class="restGate" hidden><p class="sub" id="restQ"></p><div class="pills" id="restOpts"></div></div>
      <button class="restMore" id="restMore" type="button">${tr('어른이 +10분')}</button>
    </div>
  </div>
  <button type="button" id="backBtn" aria-label="${tr('홈으로')}">${monoPic('ic_home')}<span class="bk-t">${tr('홈으로')}</span></button>
</div>`);
    root = $('#tale'); stage = $('#stage');
    transitionMode = transition;
    try { const tq = new URLSearchParams(location.search).get('trans'); if (tq === 'page' || tq === 'iris') transitionMode = tq; } catch (e) { /* 기본 전환 */ }
    if (transitionMode === 'page') try { AudioFX.sfx('page_turn', 0); AudioFX.sfx('page_turn_big', 0); } catch (e) { /* 미리 불러오기: 첫 넘김부터 책장 소리 */ }
    // 종이 액자: mount({ frame: '<tale>' }) 이면 assets/frames/<tale>_wide.webp·_tall.webp 를 무대 위에 얹는다. ?frame=0 으로 끈다
    try {
      const fq = new URLSearchParams(location.search).get('frame');
      if (frame && fq !== '0') { const d = $('#deco'); d.dataset.wide = ROOT_URL + 'assets/frames/' + frame + '_wide.webp'; d.dataset.tall = ROOT_URL + 'assets/frames/' + frame + '_tall.webp'; d.hidden = false; }
    } catch (e) { /* 액자 없이 */ }
    $('#finBtn').onclick = () => { Narrator.stop(); location.href = home; };
    /* 재생 중 '홈으로'(2026-11-07 사용자: iOS 앱에는 브라우저 뒤로 가기가 없어 동화 도중 나갈 길이 없었다).
       왼쪽 위 작은 집 동그라미. 아이가 잘못 스치는 일이 잦아 두 번 톡: 첫 톡 = '홈으로' 글자와 함께 커진다(이야기·소리는 그대로),
       3초 안에 한 번 더 톡 = 소리·녹음·타이머를 모두 끊고 홈으로. 3초가 지나면 원래 크기로. 글자는 화면에만(소리 없음) */
    {
      const bb = $('#backBtn'); let armT = null, leaving = false;
      const disarm = () => { clearTimeout(armT); armT = null; bb.classList.remove('armed'); };
      const leave = () => {
        if (leaving) return; leaving = true; disarm(); bb.classList.add('leaving');
        try { Narrator.stop(); } catch (e) { /* 무시 */ }
        try { if (AudioFX.hush) AudioFX.hush(); else { AudioFX.stopNarration(); AudioFX.stopAmbient && AudioFX.stopAmbient(0); AudioFX.sessionEnd && AudioFX.sessionEnd(); } } catch (e) { /* 무시 */ }
        try { PT.run(false); } catch (e) { /* 무시 */ }
        try { sessionStorage.removeItem('read_once'); } catch (e) { /* 무시 */ }
        try { if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'none'; } catch (e) { /* 무시 */ }
        root.classList.add('leaving');   // 남은 누름을 막는다(페이지가 바뀔 때까지)
        location.href = home;
      };
      ['pointerdown', 'pointerup', 'touchstart'].forEach(ev => bb.addEventListener(ev, e => e.stopPropagation(), { passive: true }));
      bb.addEventListener('click', e => {
        e.preventDefault(); e.stopPropagation();
        if (!bb.classList.contains('armed')) { bb.classList.add('armed'); clearTimeout(armT); armT = setTimeout(disarm, 3000); return; }
        leave();
      });
      window.__taleLeave = leave;   // 검수용
    }
    /* 책 열기 2판(시안): 홈이 카드를 표지로 키워 넘겨주었으면 커튼 없이 같은 표지로 시작한다. 2판을 켠 채 바로 들어온 경우도 커튼은 뺀다 */
    const hand = VERIFY ? null : b2Handoff();
    let b2Shown = Promise.resolve();
    if (hand) {
      $('#startScreen').hidden = true;
      const calm3 = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (hand.seq === 'book4' && window.__b4 && window.__b4.ctl && !calm3) b4Make(window.__b4, hand);   // 4판: 홈 카드가 된 책을 같은 자리에서 이어받는다
      else if (hand.seq === 'book3' && !calm3) b3Make({ art: hand.art, lt: hand.lt, ltAr: +hand.ltAr || 1.5, board: hand.board });   // 3판: 크림 종이에서 책 한 권이 내려앉아 열린다
      else b2Make({ cover: 'handoff', art: hand.art, lt: hand.lt, ltAr: +hand.ltAr || 1.5 });
      /* 표지 그림이 풀리기 전의 첫 화면(빈 크림 종이)이 한 번 비치지 않게: 그림이 다 풀릴 때까지(최대 0.6초) 페이지를 숨겨 둔다 — 그림 없는 빈 표지가 몇 장면 비치는 대신 그림과 함께 나타난다 */
      const de = document.documentElement, plain = (hand.seq === 'book3' || (hand.seq === 'book4' && window.__b4)) && !calm3;   // 3판은 첫 화면이 빈 크림 종이(홈이 걷힌 모습과 같다)라 숨기지 않는다
      if (!plain) de.style.visibility = 'hidden';
      const ims = [...document.querySelectorAll('#b2Book img')].map(im => im.decode ? im.decode().catch(() => {}) : Promise.resolve());
      b2Shown = Promise.race([Promise.all(ims), sleep(plain ? 800 : 600)]).then(() => { de.style.visibility = ''; });
    }
    if (window.__b4 && !(b2 && hand && hand.seq === 'book4')) { try { if (window.__b4.ctl) window.__b4.ctl.stop(); window.__b4.root.remove(); } catch (e) { /* 무시 */ } window.__b4 = null; }   // 이어받지 않은 책은 걷는다
    const heroesP = heroes(); if (!hand && !startSeq()) arrive(heroesP);
    // 세로 화면: 무대를 크게 키워 양옆을 자른다(slice), 가로: 전체를 맞춘다(meet)
    const portraitMQ = window.matchMedia('(orientation: portrait)');
    const fitStage = () => { stage.setAttribute('preserveAspectRatio', portraitMQ.matches ? 'xMidYMid slice' : 'xMidYMid meet'); fitFrame(portraitMQ.matches); };
    fitStage(); portraitMQ.addEventListener ? portraitMQ.addEventListener('change', fitStage) : portraitMQ.addListener(fitStage);
    if (window.ResizeObserver) new ResizeObserver(() => { fitFrame(portraitMQ.matches); replaceHand(); }).observe($('#stageWrap'));
    else addEventListener('resize', () => { fitFrame(portraitMQ.matches); replaceHand(); });
    addEventListener('resize', () => requestAnimationFrame(replaceHand));   // 무대 상자 크기는 그대로인데 화면만 바뀐 경우(가로↔세로 같은 크기)도 맞춘다
    /* '돌려서 크게 보기'는 처음 한 번만(2026-10-31 사용자: 세로 화면도 제대로 쓴다) */
    const hint = $('#rotateHint');
    let hintSeen = false; try { hintSeen = localStorage.getItem('rot_hint_seen') === '1'; localStorage.setItem('rot_hint_seen', '1'); } catch (e) { /* 저장 못 하면 매번 */ }
    if (hint) { if (hintSeen) hint.classList.add('gone'); hint.onpointerdown = e => { e.stopPropagation(); hint.classList.add('gone'); }; setTimeout(() => hint.classList.add('gone'), 6000); }
    /* 세로 휴대폰: 무대 위에 동화 레터링(홈 카드와 같은 그림), 아래에 대사(2026-10-31 사용자). CSS 가 세로일 때만 보인다 */
    const ptT = $('#ptTitle');
    if (ptT && taleId()) {
      const im = new Image(), src = titleImage();
      im.alt = ''; im.draggable = false; im.style.cssText = titleOnPaper(src);
      im.onload = () => { ptT.appendChild(im); document.body.classList.add('pt-title'); };
      im.src = src;
    }
    cam = $('#cam'); bgL = $('#bgL'); world = $('#world'); fxL = $('#fxL'); handEl = $('#hand');
    /* 세로 휴대폰 바탕(2026-10-31 사용자 '가'): 지금 장면 배경 그림을 크게·흐리게 깔아 위 레터링·아래 대사 자리까지 장면 색으로 잇는다 */
    { const back = document.createElement('div'); back.id = 'ptBack'; back.setAttribute('aria-hidden', 'true'); document.body.prepend(back);
      let last = '';
      const upd = () => { const im = bgL.querySelector('image'); const h = im ? (im.getAttribute('href') || im.getAttributeNS('http://www.w3.org/1999/xlink', 'href') || '') : '';
        if (h && h !== last) { last = h; back.style.backgroundImage = `url("${h}")`; } };
      new MutationObserver(upd).observe(bgL, { childList: true, subtree: true, attributes: true, attributeFilter: ['href'] }); upd(); }
    // 대사 건너뛰기: 무대 1초 꾹 (보호자용). 짧은 탭은 무시한다
    $('#tale').addEventListener('contextmenu', e => e.preventDefault()); // 길게 누를 때 뜨는 메뉴(이미지 저장 등) 막기
    let ht = null;
    $('#stageWrap').addEventListener('pointerdown', () => { clearTimeout(ht); ht = setTimeout(() => Narrator.stop(), 1000); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => $('#stageWrap').addEventListener(ev, () => clearTimeout(ht)));
    // 잠긴 동안 누르면 톡 소리만
    $('#stageWrap').addEventListener('pointerdown', () => { if (busy) AudioFX.tap(); });
    restShow = () => new Promise(res => {
      const scr = $('#restScreen'), gate = scr.querySelector('.restGate');
      Narrator.stop(); PT.run(false);
      gate.hidden = true; scr.hidden = false;
      $('#restMore').onclick = () => {
        const a = 2 + Math.floor(Math.random() * 7), b = 2 + Math.floor(Math.random() * 7), ans = a * b;
        const opts = [...new Set([ans, ans + 2, ans - 3, ans + 5])].sort(() => Math.random() - .5);
        $('#restQ').textContent = tr('어른이 확인해 주세요') + '  ' + a + ' × ' + b + ' = ?';
        $('#restOpts').innerHTML = opts.map(n => `<button type="button" class="pill" data-n="${n}">${n}</button>`).join('');
        gate.hidden = false;
        $('#restOpts').onclick = e => {
          const bt = e.target.closest('button'); if (!bt) return;
          if (+bt.dataset.n === ans) { PT.extend(10); scr.hidden = true; PT.run(true); res(); }
          else gate.hidden = true;
        };
      };
    });
    /* 한 번에 한 판만 시작한다. 오디오는 비동기 대기 전에 사용자 누름 안에서 연다. */
    let launching = false, running = false;
    const start = async () => {
      if (running) return;
      running = true; launching = false;
      try { await startRun(); } finally { running = false; }
    };
    const startRun = async () => {
      root.classList.add('inplay');   // 재생 중 '홈으로' 단추를 보인다(시작·끝·쉬는 화면은 자기 단추가 있다)
      reading = readWanted(); root.classList.toggle('reading', reading); // 끝 화면 '한 번 더'도 같은 모드로 (read_once 는 홈으로 갈 때 지운다)
      if (reading && !VERIFY) {   // 잠자리 탭 '최근 들은'
        try { const k = 'paperTheater.recentRead', id = taleId(), a = JSON.parse(localStorage.getItem(k) || '[]'); localStorage.setItem(k, JSON.stringify([id, ...(Array.isArray(a) ? a : []).filter(x => x !== id)].slice(0, 8))); } catch (err) { /* 기억 못 해도 읽어 준다 */ }
      }
      try { AudioFX.mediaNarration && AudioFX.mediaNarration(reading); } catch (e) { /* 옛 audio.js */ } // 읽어 주기: 화면이 꺼져도 이어지게 <audio> 로 (누름 안에서 열어 둔다)
      AudioFX.unlock();
      if (PT.due()) { PT.run(false); await restShow(); }
      PT.run(true);
      if (typeof Names !== 'undefined') await Promise.race([Names.ready, sleep(1500)]).catch(() => {});   // 이름 바꾸기 녹음으로 맵을 덮은 뒤에 미리 받기(덮기는 페이지를 열 때 시작해 보통 이미 끝나 있다)
      AudioFX.prefetchClips && AudioFX.prefetchClips(); // 이 동화의 녹음을 미리 받아 둔다 (대사가 늦게 나오지 않게)
      if (b2) { b2.arm(); $('#startScreen').hidden = true; }   // 책 열기 2판: 표지는 이미 넘어가는 중, 첫 장면이 막을 열면 제목 쪽을 넘긴다
      else if (!$('#startScreen').hidden && bookWanted()) {   // 시작 화면이 표지가 되어 첫 장면 위를 덮는다
        const sq = startSeq();
        if (sq) {   // 2판: 시작 화면 표지 → 제목 쪽 → 첫 장면 (책장 4장·물러남 없음). 3판: 시작 화면이 걷히고 책 한 권이 내려앉아 열린다
          const li = $('#startScreen .ttl-lt'), ar = li && li.naturalWidth ? li.naturalWidth / li.naturalHeight : 1.5;
          const ltU = titleImage(), ki = $('#startScreen .keyimg');
          if ((sq === 'book3' || sq === 'book4') && ki && ki.getAttribute('src')) { b3Make({ art: ki.currentSrc || ki.src, lt: ltU, ltAr: ar }); $('#startScreen').hidden = true; b2.flipCover(); }
          else b2Make({ cover: 'start', lt: ltU, ltAr: ar }).flipCover();
          b2.arm();
        } else bookArm();
      }
      else $('#startScreen').hidden = true;
      $('#endScreen').hidden = true;
      clear(); camSnap(500, 280, 1); shutVeil();
      busy = true; $('#finBtn').hidden = true;
      const msg = await run(api);
      PT.run(false);
      busy = true; $('#finBtn').hidden = true;
      await curtain(false);
      $('#endMsg').textContent = tr(msg || ''); // 교훈 문구는 화면에 보이지 않는다(숨김)
      /* 놀이로 직접 끝까지 했을 때만 스티커 1장(처음 한 번)·종이별 1개(하루 1개·앱 모드만은 Entitlements 가 판정).
         읽어 주기·자동 재생·verify 완주는 주지 않는다. '끝내기'로 나간 경우는 여기까지 오지 않는다 */
      let award = null;   // 놀이로 직접 끝까지 한 회차만 {sticker, star}. 읽어 주기·자동 재생·검수는 null = 끝 화면에 아무 연출도 없다
      try {
        if (!reading && !AUTO() && !VERIFY && typeof Entitlements !== 'undefined') {
          await loadStickers();                 // 캐릭터 스티커 세트(tales/stickers.js)를 알아야 다음 그림을 정한다
          award = Entitlements.finishPlay(taleId());
        }
      } catch (e) { /* 이용권 없이도 동화는 끝까지 */ }
      showEnd(award);
    };
    /* 끝 화면 = 책의 뒤표지: 이야기 끝 그림 창 + 만세 + 집·한 번 더 동그라미 둘. 그림은 <id>_back_* → 없으면 _key_* → _tile
       놀이로 끝까지 했으면(award) 오른쪽 아래 받은 것 쟁반에서 스티커·종이별이 날아와 앉는다 (APP_SCREENS_PLAN S7) */
    const showEnd = (award = null) => {
      root.classList.remove('inplay');
      const es = $('#endScreen'), id = taleId(), base = ROOT_URL + 'assets/thumbs/' + id;
      /* 동그라미 버튼 색 = BACKACCENT[id]. thumbs.js 가 아직 안 왔으면(?endpreview 등) 온 뒤에 다시 칠한다 */
      const paint = () => { const ac = (window.BACKACCENT || {})[id]; if (ac) es.style.setProperty('--accent', ac); else es.style.removeProperty('--accent'); };
      paint(); if (!window.BACKACCENT) heroesP.then(paint);
      const kind = () => (portraitMQ.matches ? 'tall' : 'wide');
      const bi = es.querySelector('.bimg'); let step = 0;
      const chain = () => [coverOf(id, base + '_back_' + kind() + '.webp'), coverOf(id, base + '_key_' + kind() + '.webp'), base + '_tile.webp'];
      bi.onerror = () => { step++; const c = chain(); if (step < c.length) { es.classList.add('fallback'); bi.src = c[step]; } else bi.removeAttribute('src'); };
      es.classList.toggle('fallback', false); bi.src = chain()[0];
      es.hidden = false;
      try { AudioFX.sfx('page_turn_big', .8); } catch (e) { /* 소리 없이 */ }
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) confetti($('#endConfetti'), 26);
      gEnd(es);
      if (award) awardShow(es, award);
    };
    try {
      const ep = new URLSearchParams(location.search).get('endpreview');
      if (ep === '1') { $('#startScreen').hidden = true; showEnd(); }
      else if (ep === '2') {   // 보상 연출 미리보기: 실제 finishPlay 로 이번 기기의 보상을 받은 것처럼 끝 화면을 연다(?store=1 이면 종이별도)
        $('#startScreen').hidden = true;
        loadStickers().then(() => { let aw = null; try { aw = Entitlements.finishPlay(taleId()); } catch (e) { /* 보상 없이 */ } showEnd(aw); });
      }
    } catch (e) { /* 미리보기 전용 */ }
    $('#startBtn').onclick = () => { playForced = true; try { sessionStorage.removeItem('read_once'); } catch (e) { /* 무시 */ } start(); };   // 놀이를 직접 고르면 ?read=1 이어도 놀이판
    /* 시작 화면 제목 = 홈 배너와 같은 제목 레터링(assets/banner/<id>_title.webp, 흰 글자 — 2026-10-30 사용자).
       글자 모양만 빌려 오고 색은 시작 화면 글자색(--let-top·--let-bot, 키아트에 따라 크림 또는 갈색)으로 칠한다. 그림이 없으면 글자 그대로 */
    if (taleId()) {   // 영어 모드는 영어 레터링(_title_en, 2026-10-31). 그림이 없으면 글자 그대로
      /* 카드와 같은 제목 그림을 쓴다. 불러오지 못하면 예전 흰 레터링을 쓴다. */
      const h = $('#startScreen .ttl'), en = englishOn() ? '_en' : '';
      const lt = titleImage(), src = ROOT_URL + 'assets/banner/' + taleId() + (en ? '_title_en' : '_title') + '.webp';
      const old = () => { const im = new Image(); im.onload = () => {
        const ar = im.naturalWidth / im.naturalHeight;
        h.classList.add('art');
        h.innerHTML = `<span class="ttl-art" style="--ar:${ar.toFixed(3)};--th:${ar < 3 ? 2.4 : 1.4}em;-webkit-mask-image:url('${src}');mask-image:url('${src}')"></span>`;
      }; im.src = src; };
      if (h) { const im = new Image(); im.onload = () => {
        const ar = im.naturalWidth / im.naturalHeight;
        h.classList.add('art', 'art2');
        h.innerHTML = `<img class="ttl-lt" src="${lt}" alt="" draggable="false" style="--ar:${ar.toFixed(3)};--th:${ar < 2.2 ? 3.2 : 2.3}em;${titleOnPaper(lt)}">`;
      }; im.onerror = old; im.src = lt; }
    }
    /* 시작 화면: 제목을 톡 하면 한 번 읽어 준다 (홈 제목 녹음이 있으면 그 목소리, 없으면 브라우저 말하기) */
    {
      let clips = null, busyT = false;
      const loadClips = async () => {
        if (clips) return clips;
        try {
          const txt = await (await fetch(ROOT_URL + 'home_narration_el.js?v=20261225cast2')).text();
          clips = new Function(txt + '; return { ko: NARRATION_CLIPS, en: (typeof NARRATION_CLIPS_EN !== "undefined" ? NARRATION_CLIPS_EN : {}) };')();
        } catch (e) { clips = { ko: {}, en: {} }; }
        return clips;
      };
      const sayTitle = async () => {
        if (busyT || launching || running || $('#startScreen').hidden) return; busyT = true;
        try {
          const c = await loadClips();
          // 제목 녹음을 기다리는 사이 자동 재생이 시작됐으면 이야기 음성을 건드리지 않는다.
          if (launching || running || $('#startScreen').hidden) return;
          const en = typeof englishOn === 'function' && englishOn() ? c.en[title] : null;
          const url = en ? en.c : c.ko[title];
          if (url && typeof url === 'string') { try { Narrator.stop(); } catch (e) { /* 무시 */ } await AudioFX.playUrl(ROOT_URL + url); }
          else await Narrator.speak(tr(title));
        } catch (e) { /* 소리 없이 */ }
        finally { busyT = false; }
      };
      const tt = $('#startScreen .ttl');
      if (tt) { tt.style.cursor = 'pointer'; tt.addEventListener('click', sayTitle); }
      $('#startBtn').addEventListener('click', () => { try { AudioFX.stopNarration(); Narrator.stop(); } catch (e) { /* 무시 */ } });
    }
    /* 자동 재생 안전망: 4초마다 살피고, 25초 동안 아무 변화 없이 누를 곳(손가락·armed 대상)이 있으면 대신 눌러 준다 */
    let netOn = false;
    const autoNet = () => {
      if (netOn) return; netOn = true;
      window.AUTOPLAY = true;
      let lastSig = '', still = 0;
      setInterval(() => {
        const vis = n => { const r = n.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
        const armed = [...document.querySelectorAll('.tap-target.armed')].filter(vis);
        const h = $('#hand'), handUp = h && !h.hidden && vis(h);
        const sig = armed.length + '|' + handUp + '|' + ($('#bubbleText') || {}).textContent + '|' + [...armed].map(n => n.id || n.getAttribute('class')).join(',');
        if (!armed.length && !handUp) { still = 0; lastSig = sig; return; }
        still = sig === lastSig ? still + 4 : 0; lastSig = sig;
        if (still < 25) return;
        still = 0;
        if (armed.length) firePtr(armed[0]);
        else { const r = h.getBoundingClientRect(); const x = r.left + r.width * .5, y = r.top + r.height * .1; const t = document.elementFromPoint(x, y); if (t) t.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: x, clientY: y, pointerId: 1, isPrimary: true })); }
      }, 4000);
    };
    if (AUTO()) autoNet();
    $('#againBtn').onclick = start;
    /* 시작 화면 '읽어 주기': 대본·녹음이 있을 때만 보인다. 누르면 이번 회차를 읽어 주기로 사용자 누름 안에서 바로 시작.
       ?read=1(잠자리 탭)로 들어왔는데 읽을 수 없으면(영어 녹음 없음 등) 보통 시작 화면으로 되돌린다 */
    { const rb = $('#readBtn'); if (rb && readOpt) {
      readAvailable().then(ok => {
        if (ok) { rb.hidden = false; return; }
        rb.hidden = true;
        if (readFirst) { const sb = $('#startBtn'); sb.classList.add('go'); sb.lastChild.textContent = tr('이야기 시작'); }
      }).catch(() => { rb.hidden = true; });
      rb.addEventListener('click', () => {
        if (launching || running) return; launching = true;
        playForced = false; readOnce = true; try { sessionStorage.setItem('read_once', '1'); } catch (e) { /* 이 페이지 안에서는 readOnce 로 */ }
        try { AudioFX.stopNarration(); Narrator.stop(); } catch (e) { /* 무시 */ }
        start();
      });
    } }
    /* 시작 화면 열림: 제목을 한 번 읽어 준다(소리가 막혀 있으면 조용히 넘어간다). 시작 버튼 위 손가락 힌트는 뺐다(2026-10-31 사용자) */
    {
      const ss = $('#startScreen');
      /* 제목 읽기: 시작 화면이 열리고 0.5초 뒤 한 번 (자동 재생·검수 회차는 제외) */
      setTimeout(() => { if (!AUTO() && !VERIFY && !ss.hidden && !launching && !running) { const tt = $('#startScreen .ttl'); if (tt) tt.click(); } }, 500);
    }
    /* 책 열기 2판: 홈에서 이어 온 표지 → 소리를 열 수 있으면 바로 넘기며 시작(읽어 주기 주소면 읽어 주기로). 못 열면 시작 화면으로 */
    if (hand && b2) {
      Promise.all([b2SoundOk(), b2Shown]).then(([ok]) => {
        if (!b2) return;
        let due = false; try { due = PT.due(); } catch (e) { /* 무시 */ }
        if (!ok || due) { b2.fallback(); return; }
        try { AudioFX.unlock(); } catch (e) { /* 무시 */ }
        launching = true; b2.flipCover(); start();
      });
    }
  }

  /* 3D 보상 연출 모듈(engine/reward3d.js)을 끝 화면에서 처음 필요할 때만 불러온다(동화 페이지마다 태그를 넣지 않는다). 실패해도 DOM 연출로 */
  /* GSAP 모션 시험(2026-11-23, home.js MotionTrial 과 같은 열쇠): localStorage motionTrial = 'gsap' 이거나 ?motion=gsap 일 때만, '동작 줄이기'가 아닐 때만.
     켜지면 끝 화면 보상은 3D 연출 대신 GSAP 2D 연출(아래 awardShow 의 gFly)로 바꾼다. 꺼져 있으면 지금 그대로 */
  const motionTrial = () => {
    try {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
      const q = new URLSearchParams(location.search).get('motion');
      return q ? q !== 'off' : localStorage.getItem('motionTrial') !== 'off';   // 2026-11-24 기본으로 켬
    } catch (e) { return false; }
  };
  const MT_ON = motionTrial();
  if (MT_ON) setTimeout(() => loadGsap(), 0);                       // 시험이 켜졌으면 미리 받아 둔다(누르기·손가락에 바로 쓰게)
  function gsx() { return MT_ON && window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches ? window.gsap : null; }
  let gsapP = null;
  function loadGsap() {
    return gsapP || (gsapP = new Promise(res => {
      if (window.gsap) return res(window.gsap);
      const sc = document.createElement('script');
      sc.src = ROOT_URL + 'vendor/gsap/gsap.min.js?v=3.15.1';
      sc.onload = () => res(window.gsap || null); sc.onerror = () => res(null);
      document.head.appendChild(sc);
      setTimeout(() => res(window.gsap || null), 2500);
    }));
  }
  /* GSAP 시험 ④ 끝 화면: '끝!' 글자가 톡 튀어나오고(0.5초 back.out), 0.3초 뒤 '홈으로'·'한 번 더'가 차례로 올라온다(각 0.4초, 0.12초 간격). 0.95초에 끝나
     보상 연출(1초 뒤 시작)과 겹치지 않는다. 단추는 움직이는 동안에도 눌린다 */
  function gEnd(es) {
    const run = g => {
      if (!g || es.hidden) return;
      const t = es.querySelector('.ttl'), bs = [...es.querySelectorAll('.rbtn')];
      if (t) g.fromTo(t, { scale: .3, opacity: 0, y: 10 }, { scale: 1, opacity: 1, y: 0, duration: .5, ease: 'back.out(2.2)', clearProps: 'transform,opacity' });
      if (bs.length) g.fromTo(bs, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: .4, ease: 'power3.out', stagger: .12, delay: .3, clearProps: 'transform,opacity' });
    };
    if (gsx()) run(gsx());
    else if (MT_ON && !matchMedia('(prefers-reduced-motion: reduce)').matches) {   // 아직 GSAP 가 안 왔으면 잠깐 숨겼다가 오면 연출(못 오면 그대로 보인다)
      const els = [es.querySelector('.ttl'), ...es.querySelectorAll('.rbtn')].filter(Boolean);
      els.forEach(x => { x.style.opacity = '0'; });
      loadGsap().then(g => { els.forEach(x => { x.style.opacity = ''; }); if (g) run(g); });
    }
  }
  function loadReward3d() {
    if (typeof Reward3D !== 'undefined') return Promise.resolve();
    return new Promise(res => {
      const sc = document.createElement('script');
      sc.src = ROOT_URL + 'engine/reward3d.js?v=20261101safe1';
      sc.onload = sc.onerror = () => res();
      document.head.appendChild(sc);
      setTimeout(res, 2500);
    });
  }
  /* 캐릭터 스티커 세트 자료(tales/stickers.js)를 한 번만 불러온다. 못 불러와도(오프라인 등) 동화는 그대로 끝난다 */
  function loadStickers() {
    if (typeof STICKERS !== 'undefined') return Promise.resolve();
    return new Promise(res => {
      const sc = document.createElement('script');
      sc.src = ROOT_URL + 'tales/stickers.js?v=20261225cast2';
      sc.onload = sc.onerror = () => res();
      document.head.appendChild(sc);
      setTimeout(res, 2500);
    });
  }
  /* 놀이로 끝까지 했을 때의 받은 것 쟁반 (퍼즐 스티커 → 캐릭터 스티커 → 종이별 순서로 0.8초 간격). award = Entitlements.finishPlay 결과 {sticker(아래 조각), sticker2(위 조각), star, cast} */
  function awardShow(es, award) {
    /* 퍼즐 조각 그림: assets/ui/puzzle_layout.json 의 그 묶음(top|bot) 첫 조각 = 물건 모양 조각(pz_<id>_<part>_0.webp). 파일이 없으면 동화 썸네일을 조각 모양(path)으로 오려 만든 그림. 둘 다 없으면 null(옛 네모 카드) */
    const pieceSrc = async part => {
      try {
        const j = await (await fetch(ROOT_URL + 'assets/ui/puzzle_layout.json?v=20261028pz3')).json();
        for (const b of Object.values(j.boards)) {
          const e = b.pieces && b.pieces[taleId()], q = e && (Array.isArray(e[part]) ? e[part][0] : e[part]);
          if (!q) continue;
          if (q.file) return ROOT_URL + 'assets/ui/' + q.file;
          const im = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = ROOT_URL + 'assets/thumbs/' + taleId() + '_tile.webp'; });
          if (!im) return null;
          const c = document.createElement('canvas'); c.width = q.w; c.height = q.h; const g = c.getContext('2d');
          g.clip(new Path2D(q.path));
          const cx = e.col * 512 - q.x, cy = -q.y, k = Math.max(512 / im.naturalWidth, 1024 / im.naturalHeight), dw = im.naturalWidth * k, dh = im.naturalHeight * k;
          g.drawImage(im, cx - 100, cy - 100, 712 + 0 * dw, 1224);          // 돌기 자리까지 그림이 이어지게 넓게 한 번
          g.drawImage(im, cx + (512 - dw) / 2, cy + (1024 - dh) / 2, dw, dh);
          return c.toDataURL('image/png');
        }
      } catch (e) { /* 조각 그림 없이 */ }
      return null;
    };
    const tray = $('#awTray'), book = $('#awBook'), plate = $('#awPlate'), id = taleId();
    const app = typeof Entitlements !== 'undefined' && Entitlements.appMode();
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const bal = () => { try { return Entitlements.starBalance(); } catch (e) { return 0; } };
    const need = (typeof Entitlements !== 'undefined' && Entitlements.STAR_NEED) || 5;
    tray.hidden = false; plate.hidden = !app;
    /* 별 조각은 다섯 개마다 별 하나로 넘어가 모아 둔다(2026-10-31 사용자: 선택권). b = 지금 잔고, landed = 방금 받은 조각이 별을 채웠으면 꽉 찬 별을 보여 준다 */
    const paintPlate = (b, landed) => { plate.innerHTML = starPieces(landed && b > 0 && b % need === 0 ? need : b % need); };
    const hole = book.querySelector('.aw-hole');
    /* 이미 받은 스티커는 쟁반 구멍에 붙어 있다 */
    let botSrc = null;                                            // 구멍에 붙는 그림 = 아래 조각(없으면 썸네일)
    const stk = () => `<img alt="" draggable="false"${botSrc ? ' class="pc"' : ''} src="${botSrc || ROOT_URL + 'assets/thumbs/' + id + '_tile.webp'}">`;   // 퍼즐 조각은 동그랗게 자르지 않고 조각 모양 그대로(pc)
    const had = !award.sticker && (() => { try { return Entitlements.hasSticker(id); } catch (e) { return false; } })();
    const botP = pieceSrc('bot').then(u => { botSrc = u; if (had && !es.hidden) hole.innerHTML = stk(); });
    if (had) hole.innerHTML = stk();
    const pzSay = k => (k === 'piece2' || (k === 'sticker' && award.sticker2)) ? '그림이 완성됐어요!' : '퍼즐 조각을 받았어요!';
    const after = bal();
    paintPlate(award.star ? Math.max(0, after - 1) : after);
    let fly = (html, cls, from, to, ms) => new Promise(res => {
      if (calm) return res();
      const el = document.createElement('div'); el.className = 'flyer ' + cls; el.innerHTML = html; document.body.appendChild(el);
      const fx = from.left + from.width / 2, fy = from.top + from.height / 2, tx = to.left + to.width / 2, ty = to.top + to.height / 2;
      const sz = el.offsetWidth, at = (x, y, sc, rot) => `translate(${x - sz / 2}px, ${y - sz / 2}px) scale(${sc}) rotate(${rot}deg)`;
      const a = el.animate([
        { transform: at(fx, fy, .2, -18), opacity: 0 },
        { transform: at(fx, fy, 1.12, -8), opacity: 1, offset: .22 },
        { transform: at(fx, fy - 18, 1, 4), opacity: 1, offset: .34 },
        { transform: at(tx, ty, .5, 14), opacity: 1 }
      ], { duration: ms, easing: 'cubic-bezier(.3, .1, .2, 1)', fill: 'forwards' });
      a.onfinish = a.oncancel = () => { el.remove(); res(); };
    });
    /* GSAP 시험 ② 보상 (0.4~1초 마디들): 스티커 = 그 자리에서 살짝 돌며 내려앉고(0.6초) 반짝 테두리가 한 바퀴(0.8초) → 스티커북 구멍으로 곡선(0.6초).
       별 조각 = 받는 자리에서 튀어 오르고(0.36초) 곡선으로 별 접시까지(0.62초) → 접시가 톡 커졌다 돌아옴. transform·opacity 만 */
    let G = null;
    const gArc = (el, fx, fy, tx, ty, s0, s1, r0, dur) => {
      const cx = (fx + tx) / 2 + (fx - tx) * .25, cy = Math.min(fy, ty) - Math.max(70, innerHeight * .12), o = { t: 0 };
      return G.to(o, { t: 1, duration: dur, ease: 'power2.inOut', onUpdate: () => {
        const t = o.t, m = 1 - t;
        G.set(el, { x: m * m * fx + 2 * m * t * cx + t * t * tx, y: m * m * fy + 2 * m * t * cy + t * t * ty, scale: s0 + (s1 - s0) * t, rotation: r0 + (r0 === 0 && s1 < .5 ? 0 : 14) * t });
      } });
    };
    const gFly = (html, cls, from, to) => new Promise(res => {   // from 은 별일 때 그림 가운데로 바꾼다
      const el = document.createElement('div'); el.className = 'flyer ' + cls; el.style.transform = 'none'; el.style.zIndex = '2147483000';
      if (cls === 'star') {   // 별은 조각 하나가 아니라 별 그림 전체를 크게(200px, 2026-11-24 사용자: 작고 옅어 안 보임). 그림 가운데에서 나타난다
        el.innerHTML = `<img alt="" draggable="false" src="${ROOT_URL}assets/ui/star_one.webp?v=s4a">`;
        el.style.width = el.style.height = '200px';
        from = es.querySelector('.bwin').getBoundingClientRect();
      } else el.innerHTML = html;
      document.body.appendChild(el);
      const sz = el.offsetWidth, fx = from.left + from.width / 2 - sz / 2, fy = from.top + from.height / 2 - sz / 2, tx = to.left + to.width / 2 - sz / 2, ty = to.top + to.height / 2 - sz / 2;
      const end = () => { el.remove(); res(); };
      if (cls === 'star') {
        const s1 = Math.max(.2, Math.min(to.width, to.height) / sz * .9);   // 도착하면 접시 크기
        G.set(el, { x: fx, y: fy + 24, scale: .3, rotation: -10, opacity: 0 });
        G.timeline({ onComplete: end })
          .to(el, { y: fy - 24, scale: 1.1, rotation: 0, opacity: 1, duration: .4, ease: 'back.out(2)' })   // 톡 튀어 오름
          .to(el, { scale: 1, duration: .15, ease: 'power1.out' })
          .to(el, { scale: 1.12, duration: .15, ease: 'power1.inOut', yoyo: true, repeat: 1 })              // 한 번 반짝(크기 펄스)
          .to({}, { duration: .2 })                                                                          // 머묾(나타난 뒤 약 0.5초)
          .add(gArc(el, fx, fy - 24, tx, ty, 1, s1, 0, .75));
        return;
      }
      const ring = document.createElement('i');   // 반짝 테두리(스티커 예외 §7-1: 반짝 스티커 무지개 테두리와 같은 결)
      ring.setAttribute('aria-hidden', 'true');
      ring.style.cssText = 'position:absolute;inset:-12px;border-radius:50%;pointer-events:none;opacity:0;background:conic-gradient(from 0deg,rgba(255,255,255,0) 0 62%,#FFF6C8 74%,#fff 80%,#FFD66B 86%,rgba(255,255,255,0) 96%);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 9px),#000 calc(100% - 8px));mask:radial-gradient(farthest-side,transparent calc(100% - 9px),#000 calc(100% - 8px))';
      el.appendChild(ring);
      G.set(el, { x: fx, y: fy - 40, scale: 1.9, rotation: -14, opacity: 0 });
      G.timeline({ onComplete: end })
        .to(el, { y: fy, scale: 1.5, rotation: 0, opacity: 1, duration: .6, ease: 'back.out(1.6)' })
        .fromTo(ring, { rotation: 0, opacity: 0 }, { rotation: 360, duration: .8, ease: 'power1.inOut' }, .35)
        .to(ring, { keyframes: [{ opacity: 1, duration: .2 }, { opacity: 1, duration: .4 }, { opacity: 0, duration: .2 }] }, .35)
        .add(gArc(el, fx, fy, tx, ty, 1.5, .5, 0, .6), 1.15);
    });
    const gPop = el => { G.fromTo(el, { scale: 1 }, { scale: 1.25, duration: .16, ease: 'power2.out', yoyo: true, repeat: 1, onComplete: () => G.set(el, { clearProps: 'transform' }) }); };
    const pulse = el => { if (G) { gPop(el); return; } if (!calm) el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(.96)' }, { transform: 'scale(1)' }], { duration: 520, easing: 'ease-out' }); };
    /* 보상 말(퍼즐 조각·스티커·종이별)은 홈과 같은 Lily 녹음(home_narration_el.js)을 받아 합친다. 녹음이 없으면 브라우저 말하기(TTS)라 감정 없이 들렸다 (2026-10-29) */
    const rewardClips = (async () => {
      try {
        const m = new Function((await (await fetch(ROOT_URL + 'home_narration_el.js?v=20261225cast2')).text()) + '; return [NARRATION_CLIPS, NARRATION_CLIPS_EN];')();
        if (typeof NARRATION_CLIPS === 'undefined') window.NARRATION_CLIPS = {};
        ['퍼즐 조각을 받았어요!', '그림이 완성됐어요!', '동화 스티커를 받았어요!', '스티커를 받았어요!', '별 조각 하나 받았어요!', '별이 완성됐어요! 동화를 하나 열 수 있어요'].forEach(ko => {
          if (m[0][ko] && !NARRATION_CLIPS[ko]) NARRATION_CLIPS[ko] = ROOT_URL + m[0][ko];
          const en = ENGINE_EN[ko], e = en && m[1][en];
          if (e && typeof NARRATION_CLIPS_EN !== 'undefined' && !NARRATION_CLIPS_EN[en]) NARRATION_CLIPS_EN[en] = { t: en, c: ROOT_URL + e.c };
        });
      } catch (e) { /* 녹음 없이 */ }
    })();
    const say = t => { rewardClips.then(() => { try { Narrator.speak(tr(t)); } catch (e) { /* 소리 없이 */ } }); };
    const sfx = (n, v) => { try { AudioFX.sfx(n, v); } catch (e) { /* 소리 없이 */ } };
    /* 3D 보상 연출: 퍼즐 스티커 → 캐릭터 스티커 → 종이별(받은 것만)이 가운데서 튀어나와 돌고 반짝이며 스티커북 구멍·별 접시로 날아든다.
       효과음·음성은 나타날 때(onAppear), 쟁반 갱신·통통은 착지할 때(onLand). WebGL 이 없거나 모듈을 못 불러오면 false → 기존 DOM 연출 */
    const play3d = async () => {
      try {
        await loadReward3d();
        if (typeof Reward3D === 'undefined' || es.hidden) return false;
        const items = [];
        const wantStar = award.star && app;
        await botP;
        const tile = `${ROOT_URL}assets/thumbs/${id}_tile.webp`;
        if (award.sticker) items.push({ kind: botSrc ? 'piece' : 'sticker', img: botSrc || tile, target: () => hole.getBoundingClientRect() });
        if (award.sticker2) { const top = await pieceSrc('top'); items.push({ kind: top ? 'piece2' : 'sticker', img: top || tile, target: () => hole.getBoundingClientRect() }); }
        if (award.cast) {
          const c = (Entitlements.castOf(id).find(x => x.k === award.cast)) || null;
          if (c) items.push({ kind: 'cast', img: castImg(id, /^(https?:|\/)/.test(c.img) ? c.img : ROOT_URL + c.img), target: () => hole.getBoundingClientRect() });
        }
        if (wantStar) items.push({ kind: 'star', target: () => plate.getBoundingClientRect() });
        if (!items.length) return true;
        let said = Promise.resolve(), castShown = false;
        const queue = t => { said = said.then(() => rewardClips).then(() => { try { return Narrator.speak(tr(t)); } catch (e) { return null; } }).catch(() => {}); };
        const ok = await Reward3D.play({
          items,
          onAppear: k => {
            if (k === 'star') { sfx(after % need === 0 ? 'tada' : 'sparkle', .7); queue(after % need === 0 ? '별이 완성됐어요! 동화를 하나 열 수 있어요' : '별 조각 하나 받았어요!'); }
            else { sfx(k === 'piece2' ? 'tada' : 'pop', .8); queue(k === 'cast' ? '동화 스티커를 받았어요!' : pzSay(k)); }
          },
          onLand: k => {
            if (k === 'star') { paintPlate(after, true); pulse(plate); if (after > 0 && after % need === 0) plate.classList.add('full'); }
            else { if (k === 'sticker' || k === 'piece') hole.innerHTML = stk(); pulse(book); }
          }
        });
        if (!ok) return false;
        if (!es.hidden) { if (award.sticker || award.sticker2) hole.innerHTML = stk(); paintPlate(after, true); }
        return true;
      } catch (e) { return false; }
    };
    (async () => {
      await sleep(1000);                                          // '만세!' 1초 뒤
      if (es.hidden) return;
      if (!calm && motionTrial()) G = await loadGsap();           // GSAP 시험이 켜졌으면 3D 연출 대신 아래 DOM 순서에 GSAP 날기(gFly)
      if (G) fly = (html, cls, from, to) => gFly(html, cls, from, to);
      else if (await play3d()) return;                                 // 3D 연출(engine/reward3d.js)로 끝냈으면 아래 DOM 연출은 건너뛴다. 못 하면(false) 그대로 아래로
      await botP;
      if (award.sticker || award.sticker2) {
        await fly(stk(), 'stk', es.querySelector('.bwin').getBoundingClientRect(), hole.getBoundingClientRect(), 1300);
        hole.innerHTML = stk(); pulse(book);
        sfx('pop', .8);                                           // 스티커가 붙는 뽁 (sounds/CREDITS.md)
        say(pzSay('sticker'));
        await sleep(900);
      }
      if (award.cast && !es.hidden) {                               // 이번에 받은 캐릭터 스티커: 그림이 날아가 스티커북 구멍으로
        if (award.sticker || award.sticker2) await sleep(800);
        const c = (Entitlements.castOf(id).find(x => x.k === award.cast)) || null;
        if (c) {
          const src = castImg(id, /^(https?:|\/)/.test(c.img) ? c.img : ROOT_URL + c.img);
          await fly(`<img alt="" draggable="false" src="${src}">`, 'cast', es.querySelector('.bwin').getBoundingClientRect(), hole.getBoundingClientRect(), 1300);
          pulse(book);
          sfx('pop', .8);
          say('동화 스티커를 받았어요!');
          await sleep(900);
        }
      }
      if (award.star && app && !es.hidden) {
        if (award.sticker || award.sticker2 || award.cast) await sleep(800);
        const slot = plate, k = Math.max(0, Math.min(need, after) - 1);
        await fly(starPieces(0, k), 'star', (award.sticker || award.sticker2 || award.cast) ? book.getBoundingClientRect() : es.querySelector('.bwin').getBoundingClientRect(), slot.getBoundingClientRect(), 1100);
        paintPlate(after, true); pulse(plate);
        sfx(after % need === 0 ? 'tada' : 'sparkle', .7);               // 별 반짝(Pixabay Magic Twinkle), 다섯 개째는 짧은 팡파르(Kenney CC0)
        say(after % need === 0 ? '별이 완성됐어요! 동화를 하나 열 수 있어요' : '별 조각 하나 받았어요!');
        if (after > 0 && after % need === 0) plate.classList.add('full');
      }
    })();
  }
  /* 조작 대기 동안만 입력을 받는다 */
  const input = fn => async (...a) => { busy = false; try { return await fn(...a); } finally { busy = true; } };

  /* ---------- 노래 ----------
     곡은 '음:박' 목록 문자열. 예) 'C4:1 C4:1 G4:1 R:1' (R 은 쉼표). 박 길이는 beat(초)로 정한다. */
  const semi = n => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); return {C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] - 4) * 12; }; // C4 = 0
  const hz = n => 261.6256 * Math.pow(2, semi(n) / 12);
  const parseSong = str => str.trim().split(/\s+/).map(t => { const [n, b] = t.split(':'); return [n, +(b || 1)]; });
  const TIMBRE = {
    box: (f, d, when = 0, vol = .2) => { tone(f, d * 1.4, { type: 'sine', vol, when }); tone(f * 3, d * .5, { type: 'sine', vol: vol * .22, when }); },
    xylo: (f, d, when = 0, vol = .2) => { tone(f, d * .8, { type: 'triangle', vol, when }); tone(f * 4, d * .25, { type: 'sine', vol: vol * .3, when }); },
    bell: (f, d, when = 0, vol = .2) => { tone(f, d * 1.8, { type: 'sine', vol, when }); tone(f * 2.76, d * .9, { type: 'sine', vol: vol * .2, when }); },
    horn: (f, d, when = 0, vol = .14) => { tone(f, d, { type: 'sawtooth', vol: vol * .6, when }); tone(f, d, { type: 'triangle', vol, when }); },
    drum: (f, d, when = 0, vol = .3) => { tone([f * 1.6, f * .5], .22, { type: 'sine', vol, when }); },
  };
  const timbre = name => TIMBRE[name] || TIMBRE.xylo;
  async function playMelody(notes, { beat = .5, voice, onNote } = {}) {
    for (let i = 0; i < notes.length; i++) {
      const [n, b] = notes[i], dur = b * beat;
      if (n !== 'R') { voice && voice(n, dur, i); onNote && onNote(i, n, dur); }
      await sleep(dur * 1000);
    }
  }
  /* 기다려 주는 박자 누르기: 이번 음의 주인(targetFor)이 반짝이며 기다린다. 누르면 그 음이 나고 넘어간다.
     wait 안에 안 눌러도 곡이 스스로 그 음을 연주하고 넘어간다 — 틀리는 일도 실패도 없다. others 는 눌러도 소리만 나는 소품. */
  const followMelody = input(async (notes, { beat = .5, targetFor, voice, onNote, wait = 4500, others = [] } = {}) => {
    const offs = others.map(t => { arm(t.el, true); const on = e => { e.stopPropagation(); if (!busy) t.onTap(); }; t.el.addEventListener('pointerdown', on); return () => { t.el.removeEventListener('pointerdown', on); arm(t.el, false); }; });
    let first = true;
    for (let i = 0; i < notes.length; i++) {
      const [n, b] = notes[i], dur = b * beat;
      if (n === 'R') { await sleep(dur * 1000); continue; }
      const target = targetFor(i, n);
      await new Promise(res => {
        let done = false, th = null;
        arm(target, true);
        const bob = target.animate([{ translate: '0 0' }, { translate: '0 -12px' }, { translate: '0 0' }], { duration: 760, iterations: Infinity, easing: 'ease-in-out' });
        const fin = () => { if (done) return; done = true; clearTimeout(tw); clearTimeout(th); bob.cancel(); target.removeEventListener('pointerdown', on); arm(target, false); hideHand(); res(); };
        const on = e => { e.stopPropagation(); if (busy) return; fin(); };
        const tw = setTimeout(fin, AUTO() ? 700 : first ? wait + 3000 : wait);
        if (first && !AUTO()) th = setTimeout(() => !done && showHand(target, 'tap'), 2200);
        target.addEventListener('pointerdown', on);
      });
      first = false;
      voice && voice(n, dur, i); onNote && onNote(i, n, dur);
      await sleep(Math.max(200, Math.min(dur * 1000, 420)));
    }
    offs.forEach(f => f());
  });
  /* 꾹 누르기 노래: target 을 누르고 있는 동안 곡이 한 음씩 흘러간다. 떼면 기다리고, 톡톡 쳐도 조금씩 나아가며,
     wait 동안 아무도 안 누르면 곡이 스스로 끝까지 흘러간다. 끝나면 돌아온다 */
  const holdMelody = input((notes, { beat = .6, target, voice, onNote, wait = 6000, tapStart = false } = {}) => new Promise(res => {
    const starts = []; let acc = 0;
    notes.forEach(([n, b]) => { starts.push(acc); acc += b * beat * 1000; });
    let held = 0, idx = 0, down = false, auto = AUTO(), idle = 0, done = false;
    arm(target, true);
    const bob = target.animate([{ translate: '0 0' }, { translate: '0 -10px' }, { translate: '0 0' }], { duration: 900, iterations: Infinity, easing: 'ease-in-out' });
    const hand = AUTO() ? 0 : setTimeout(() => !done && showHand(target, tapStart ? 'tap' : 'hold'), 2500);
    const fin = () => { if (done) return; done = true; clearInterval(tm); clearTimeout(hand); bob.cancel(); target.removeEventListener('pointerdown', dn); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); arm(target, false); hideHand(); res(); };
    const dn = e => { e.stopPropagation(); if (busy || done) return; down = true; idle = 0; hideHand(); held += 250; if (tapStart) auto = true; };
    const up = () => { down = false; };
    const tm = setInterval(() => {
      if (down || auto) held += 50; else idle += 50;
      if (!auto && idle >= wait) auto = true;
      while (idx < notes.length && held >= starts[idx]) {
        const [n, b] = notes[idx];
        if (n !== 'R') { voice && voice(n, b * beat, idx); onNote && onNote(idx, n, b * beat); }
        idx++;
      }
      if (idx >= notes.length && held >= acc) fin();
    }, 50);
    target.addEventListener('pointerdown', dn);
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  }));
  /* 가사 줄: 음절마다 불이 켜진다. set(k) = k번째 음절까지 칠한다 (공백은 세지 않는다) */
  function lyric(text, { y = 74, size = 46, on = '#A93B32', off = '#3F6B4F' } = {}) {
    const t = el('text', { x: 500, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 800, 'font-family': "'Pretendard Variable', Pretendard, sans-serif", 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 9 }, fxL);
    const spans = [];
    if (Array.isArray(text)) text.forEach(sy => { const sp = el('tspan', { fill: off }, t); sp.textContent = sy; spans.push(sp); }); // 영어: 음절 조각을 그대로 (한 음 = 한 조각)
    else text.split(' ').forEach((w, wi) => [...w].forEach((ch, ci) => { const sp = el('tspan', { fill: off }, t); sp.textContent = (wi && !ci ? ' ' : '') + ch; spans.push(sp); }));
    return { set(k) { spans.forEach((sp, i) => sp.setAttribute('fill', i <= k ? on : off)); }, clear() { t.remove(); }, count: spans.length };
  }

  /* ---------- 읽어 주기 (docs/READ_MODE.md, 2026-10-22 1단계) ----------
     조작·배움 놀이 없이 같은 무대에서 그림책처럼 읽어 준다. 동화 js 는 run(T) 첫머리(배우를 만든 뒤)에서
       if (T.reading()) return T.readPlay(READ_ACTS);
     로 갈라지고, READ_ACTS = { 동사이름: (...인자) => … } 를 넘긴다. 대본은 tales/<id>/read_script_el.json(영어 _en),
     녹음 맵은 read_narration_el.js(영어 read_narration_el_en.js). 들어오는 길: 시작 화면 '읽어 주기' 단추(sessionStorage 'read_once'),
     주소 ?read=1. 동화가 mount({ read: true }) 로 알려야 단추가 보이고 읽기로 갈라진다(아직 READ_ACTS 가 없는 동화는 그대로 놀이판). */
  let readOpt = false, reading = false, readInstant = false, readOnce = false;
  const READ_GAP = 700, READ_SCENE_END = 1500;
  const READ_Q = (() => { try { return new URLSearchParams(location.search).get('read') === '1'; } catch (e) { return false; } })();
  let playForced = false;
  const readWanted = () => { if (!readOpt || playForced) return false; if (READ_Q || readOnce) return true; try { return sessionStorage.getItem('read_once') === '1'; } catch (e) { return false; } };
  /* 홈으로 가면 모드는 남지 않는다 (동화마다 그때그때 고른다) */
  try { addEventListener('pagehide', () => { try { sessionStorage.removeItem('read_once'); } catch (e) { /* 무시 */ } }); } catch (e) { /* 무시 */ }
  const fileOK = async f => {
    try {
      let r = await fetch(f, { method: 'HEAD', cache: 'no-cache' });
      if (r.status === 405 || r.status === 501) r = await fetch(f, { cache: 'no-cache' });
      return r.ok;
    } catch (e) { return false; }
  };
  /* 단추를 보일지: 한국어 = 대본 + 녹음 맵, 영어 = 영어 대본 + 영어 녹음 맵(영어 읽기 녹음이 생기면 저절로 보인다) */
  async function readAvailable() {
    if (!readOpt) return false;
    if (typeof englishOn === 'function' && englishOn()) return (await fileOK('read_script_en.json')) && fileOK('read_narration_el_en.js');
    return (await fileOK('read_script_el.json')) && fileOK('read_narration_el.js');
  }
  /* 읽기 녹음 맵을 받아 NARRATION_CLIPS(_EN) 에 합친다 (시작 화면 home_narration_el.js 로더와 같은 방식) */
  async function loadReadClips(en) {
    const f = en ? 'read_narration_el_en.js' : 'read_narration_el.js';
    try {
      const r = await fetch(f, { cache: 'no-cache' });
      if (!r.ok) return false;
      const txt = await r.text();
      if (typeof NARRATION_CLIPS === 'undefined') window.NARRATION_CLIPS = {};
      new Function(txt)();
      return true;
    } catch (e) { console.warn('[read] 녹음 맵을 읽지 못함', f, e); return false; }
  }
  async function readPlay(acts = {}, { verbTimeoutMs = {} } = {}) {
    /* T.readPlay(...) 로 불리면 this = 동화가 감싼 T (세로 화면 보정 등으로 sceneCard·say 를 덮어쓴 것)를 그대로 쓴다 */
    const W = this && typeof this.sceneCard === 'function' ? this : api;
    const en = typeof englishOn === 'function' && englishOn();
    const getJSON = async f => { try { const r = await fetch(f, { cache: 'no-cache' }); return r.ok ? await r.json() : null; } catch (e) { return null; } };
    const sc = (en && await getJSON('read_script_en.json')) || await getJSON('read_script_el.json');
    if (!sc || !Array.isArray(sc.scenes)) { console.warn('[read] 대본이 없어 끝냅니다'); await W.curtain(true); return ''; }
    /* 회전 분기(rounds 가 있는 대본만): scenes 중 variant 가 있는 장면은 그 회전(round)에 뽑힌 결과일 때만 남긴다.
       뽑기 = 중복 없이 rounds 개 — 주소 ?mix=pumpkin,bat 이면 고정, 아니면 지난번에 안 본 것(localStorage 'read_seen_<tale>')을 먼저 섞어서 */
    if (sc.rounds && sc.variants && Array.isArray(sc.variants.keys)) {
      const keys = sc.variants.keys, n = sc.rounds, sk = 'read_seen_' + (sc.tale || taleId());
      let chosen = [];
      try { chosen = (new URLSearchParams(location.search).get('mix') || '').split(',').filter(k => keys.includes(k)).slice(0, n); } catch (e) { /* 고정 없음 */ }
      if (chosen.length < n) {
        let seen = []; try { seen = JSON.parse(localStorage.getItem(sk) || '[]'); } catch (e) { /* 기록 없음 */ }
        const shuf = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
        const pool = [...shuf(keys.filter(k => !seen.includes(k) && !chosen.includes(k))), ...shuf(keys.filter(k => seen.includes(k) && !chosen.includes(k)))];
        chosen = [...chosen, ...pool].slice(0, n);
      }
      try { const seen = JSON.parse(localStorage.getItem(sk) || '[]'); const next = [...seen.filter(k => !chosen.includes(k)), ...chosen]; localStorage.setItem(sk, JSON.stringify(next.slice(-keys.length))); } catch (e) { /* 기록 없이 */ }
      sc.scenes = sc.scenes.filter(x => !x.variant || x.variant === chosen[(x.round || 1) - 1]);
      sc.chosen = chosen; console.log('[read] 회전 결과:', chosen.join(', '));
    }
    await loadReadClips(en);
    if (typeof Names !== 'undefined') { try { await Names.apply(); } catch (e) { /* 원래 녹음으로 */ } }   // 읽기 맵에도 이름 바꾸기 녹음을 덮는다
    try { AudioFX.prefetchClips && AudioFX.prefetchClips(); } catch (e) { /* 미리 받기 없이 */ }
    /* 클립 키 확인: 녹음이 없는 줄은 건너뛴다(브라우저 TTS 로 읽지 않는다, 2026-10-27 사용자 결정) → 콘솔과 window.__READ 에 남긴다 */
    const has = t => {
      try {
        if (en) return !!(NARRATION_CLIPS_EN[t] && NARRATION_CLIPS_EN[t].c);
        return typeof NARRATION_CLIPS !== 'undefined' && !!NARRATION_CLIPS[t];
      } catch (e) { return false; }
    };
    const log = window.__READ = { chosen: sc.chosen, tale: sc.tale, lang: en ? 'en' : 'ko', scenes: sc.scenes.length, lines: 0, missing: [], unknown: [], said: 0, done: false };
    sc.scenes.forEach(s => (s.lines || []).forEach(l => { log.lines++; if (!has(l.text)) log.missing.push(l.text); }));
    console.log(`[read] ${sc.tale} ${log.lang}: ${log.scenes}장면 ${log.lines}줄, 클립 없음 ${log.missing.length}`);
    log.missing.forEach(t => console.warn('[read] 클립 없음(건너뜀):', t));
    /* 동사 'name:a:b' → acts.name('a', 'b'). 모르는 동사는 경고만, 실패도 경고만 (대본이 코드보다 먼저 나와도 깨지지 않게) */
    const verb = v => {
      const [name, ...args] = String(v).split(':');
      const f = acts[name];
      if (typeof f !== 'function') {
        if (!log.unknown.includes(v)) { log.unknown.push(v); console.warn('[read] 모르는 동사:', v); }
        return null;
      }
      try {
        const r = f(...args);
        return r && typeof r.then === 'function' ? r.catch(e => console.warn('[read] 동사 실패:', v, e)) : null;
      } catch (e) { console.warn('[read] 동사 실패:', v, e); return null; }
    };
    /* ---- 멈추지 않게 (2026-10-23, 화면 끄고 잘 때 듣는 용도) ----
       ① 기다림마다 시간 제한: 동사 기본 8초(긴 음악은 동화에서 별도 지정), 장면 넘김 4초, 대사는 '녹음 길이 + 3초'(길이를 모르면 글자 수로). 넘기면 경고하고 다음으로.
       ② 화면이 안 보이면(document.hidden: 화면 꺼짐·탭 가림) rAF 가 멈추고 타이머는 1초 이상으로 늘어진다 →
          끝이 있는 애니메이션은 바로 끝내고, 동사는 기다리지 않고, 줄 사이 쉼도 건너뛰어 오디오 ended 만으로 이어 간다.
       ③ 잠금 화면 '일시정지'(Media Session)·쉬는 화면 동안은 시간 제한을 멈춘다 */
    log.timeouts = [];
    let held = false, unhold = null;
    const resting = () => { const r = $('#restScreen'); return !!(r && !r.hidden); };
    const waitHeld = () => held ? new Promise(r => { unhold = r; }) : null;
    const hidden = () => document.hidden;
    const finishAnims = () => {
      try { document.getAnimations().forEach(a => { const t = a.effect && a.effect.getComputedTiming(); if (t && isFinite(t.endTime) && a.playState === 'running') a.finish(); }); } catch (e) { /* 무시 */ }
    };
    /* p 를 기다리되 limit() ms(늘어날 수 있음) 를 넘기면 경고 후 놓아 준다 */
    const guard = (p, what, limit) => new Promise(res => {
      if (!p || typeof p.then !== 'function') return res(false);
      let over = false;
      const t0 = Date.now();
      let extra = 0, last = t0;
      const done = late => { if (over) return; over = true; clearInterval(iv); document.removeEventListener('visibilitychange', tick); res(late); };
      const tick = () => {
        if (over) return;
        const now = Date.now();
        if (held || resting()) extra += now - last;   // 일시정지·쉬는 화면 동안은 시계를 멈춘다
        last = now;
        if (hidden()) finishAnims();
        if (now - t0 - extra > limit(t0)) {
          console.warn('[read] 시간 제한으로 넘어감:', what);
          log.timeouts.push(what);
          done(true);
        }
      };
      const iv = setInterval(tick, 500);
      document.addEventListener('visibilitychange', tick);
      p.then(() => done(false), () => done(false));
    });
    const VERB_MS = 8000, CARD_MS = 4000;
    const runAll = async list => {
      for (const v of list || []) {
        const r = verb(v);
        if (!r) continue;
        if (hidden()) { finishAnims(); continue; }   // 안 보일 때: 기다리지 않는다 (화면은 다시 보일 때 다음 장면 차리기로 맞춰진다)
        const timeout = verbTimeoutMs[v];
        await guard(r, '동사 ' + v, () => Number.isFinite(timeout) && timeout > 0 ? timeout : VERB_MS);
      }
    };
    /* 대사: 녹음 조각이 시작되면 그 길이 + 3초, 길이를 모르면(브라우저 TTS·받는 중) 글자 수 기반 */
    const sayGuarded = (text, simultaneous = false) => {
      const est = 8000 + String(text).length * 250;
      const n0 = AudioFX.narInfo ? AudioFX.narInfo().n : 0;
      const p = W.say(text, { simultaneous, recordedOnly: true }); // 녹음 없는 줄은 바로 건너뛴다(시간 제한은 그대로)
      return guard(p, '대사 ' + String(text).slice(0, 20), t0 => {
        const ni = AudioFX.narInfo ? AudioFX.narInfo() : null;
        if (ni && ni.n !== n0) return Math.max(0, ni.t - t0) + (ni.dur ? ni.dur * 1000 + 3000 : est);
        return est;
      }).then(late => { if (late) { try { Narrator.stop(); } catch (e) { /* 무시 */ } } });
    };
    const gap = ms => hidden() ? null : sleep(ms);
    /* 잠금 화면·알림 센터에 동화 제목·표지, 일시정지/재생 (Media Session: 크롬·사파리 지원) */
    const ms = 'mediaSession' in navigator ? navigator.mediaSession : null;
    if (ms) {
      try {
        const ttl = ($('#startScreen .ttl') && $('#startScreen .ttl').textContent.trim()) || document.title;
        const art = ROOT_URL + 'assets/thumbs/' + taleId() + '_tile.webp';
        const artist = englishOn() ? 'Toki Toki Tale · Read to me' : '톡톡 동화극장 · 읽어 주기';
        if (typeof MediaMetadata === 'function') ms.metadata = new MediaMetadata({ title: ttl, artist, artwork: [{ src: new URL(art, location.href).href, sizes: '512x512', type: 'image/webp' }] });
        ms.playbackState = 'playing';
        ms.setActionHandler('pause', () => { held = true; AudioFX.narHold && AudioFX.narHold(true); ms.playbackState = 'paused'; });
        ms.setActionHandler('play', () => { held = false; AudioFX.narHold && AudioFX.narHold(false); ms.playbackState = 'playing'; if (unhold) { const r = unhold; unhold = null; r(); } });
      } catch (e) { /* Media Session 없이 */ }
    }
    try {
      for (let i = 0; i < sc.scenes.length; i++) {
        const s = sc.scenes[i], pend = [];
        /* 장면 차리기: 책장이 넘어가는(덮인) 동안 놓기만 한다. 동사는 T.readInstant() 가 참이면 움직임 없이 바로 놓는다 */
        let setDone = false;
        const setUp = () => {
          if (setDone) return; setDone = true;
          readInstant = true;
          try {
            if (s.set != null && typeof acts.set === 'function') { const r = verb('set:' + s.set); if (r) pend.push(r); }
            for (const v of s.enter || []) { const r = verb(v); if (r) pend.push(r); }
          } finally { readInstant = false; }
        };
        await waitHeld();
        /* 앞 장면에서 아직 달리는 움직임(차 행렬 등)이 있으면 acts.settle() 로 먼저 끝낸다. 장면 넘김(4초 제한) 안에서 기다리면
           제한에 걸려 장면이 넘김 없이 바뀌고 새 장면 대사가 시작된 뒤에야 넘김이 늦게 돌아간다(2026-10-24 빨간 자동차) */
        if (i > 0 && typeof acts.settle === 'function' && !hidden()) {
          let sp = null; try { sp = acts.settle(); } catch (e) { console.warn('[read] settle 실패', e); }
          if (sp) await guard(Promise.resolve(sp), '장면 마무리 ' + (s.card || i), () => VERB_MS);
        }
        if (i === 0) { setUp(); await gap(300); await guard(W.curtain(true), '막 열기', () => CARD_MS); }
        else await guard(W.sceneCard(nameView(s.card || ''), setUp), '장면 넘김 ' + (s.card || i), () => CARD_MS);
        setUp(); // 시간 제한으로 넘김이 끝나지 않았어도 장면은 차린다
        if (pend.length && !hidden()) await guard(Promise.all(pend), '장면 차리기 ' + (s.card || i), () => VERB_MS);
        const lines = s.lines || [];
        for (let j = 0; j < lines.length; j++) {
          const l = lines[j];
          await waitHeld();
          await runAll(l.before);
          /* l.voice: 합창과 글자가 같은 한 사람 줄은 VOICE_LINES 키로 먼저 재생(NARRATION_CLIPS 키 충돌 피함). 키가 없으면 보통 대사 */
          const vu = l.voice && Narrator.voiceLine ? Narrator.voiceLine(l.voice) : null;
          if (vu && AudioFX.voice) await guard(Promise.resolve(AudioFX.voice(vu)), '목소리 ' + l.voice, () => 8000);
          else await sayGuarded(l.text, l.simultaneous === true);
          log.said++;
          await runAll(l.after);
          await gap(j === lines.length - 1 ? READ_SCENE_END : READ_GAP);
        }
      }
    } finally {
      if (ms) { try { ms.playbackState = 'none'; ms.setActionHandler('pause', null); ms.setActionHandler('play', null); } catch (e) { /* 무시 */ } }
    }
    log.done = true;
    return sc.moral || '';
  }

  const finale = () => { const b = $('#finBtn'); if (b) b.hidden = false; };

  const api = {
    finale, hz, semi, parseSong, timbre, playMelody, followMelody, holdMelody, lyric,
    cardSpeed: k => { cardK = k; }, el, paper, anim, actor, sleep, say, ask, director, faces, faceArt, faceSeg, tone, josa, tr, camTo, camSnap, camWide, curtain, sceneCard, cut, cutImage, preload, shake, confetti, pop, clear,
    get camera() { return { ...camState }; },
    viewWidth,
    tap: autoInput('tap', tap), mash: autoInput('mash', mash), choose: autoInput('choose', choose), swipe: autoInput('swipe', swipe), hold: autoInput('hold', hold), fill: autoInput('fill', fill), free: autoInput('free', free),
    autoplay: AUTO, autoDo,
    reading: () => reading, readPlay, readInstant: () => readInstant,
    get bg() { return bgL; }, get world() { return world; }, get fx() { return fxL; }, get root() { return root; },
  };
  return { mount, api };
})();
