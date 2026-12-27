/* 아기 돼지 삼형제 — 목업 (그림 파일은 assets/v3w/tp_*.webp, 낭독 파일 없이 글자만으로 진행) */
(() => {
  const NF = { pig3_base: 'v2', pig3_build: 'v2', pig3_play: 'v2', bricks: 'nf', straw: 'nf', wood: 'nf', cut_splash: '_in', cut_tired: 'v2', cut_crawl: 'v2', bg_brick_out: 'v2' }; // 얼굴 없는/통일한 새 그림(파일 이름 끝 글자)
  const U = n => /^tp2_/.test(n) ? `../../assets/v3w/${n}.webp` : `../../assets/v3w/tp_${n}${NF[n] || ''}.webp`;
  const SZ = {
    pig1_base: [365, 480], pig1_build: [471, 480], pig1_flee: [407, 480], pig1_joy: [361, 480], pig1_play: [342, 480],
    pig2_base: [378, 480], pig2_build: [442, 480], pig2_flee: [401, 480], pig2_joy: [410, 480], pig2_play: [453, 480],
    pig3_base: [353, 480], pig3_build: [416, 480], pig3_flee: [416, 480], pig3_joy: [392, 480], pig3_play: [314, 480],
    mama: [416, 480], wolf_walk: [480, 363], wolf_sniff: [480, 346], wolf_puff: [480, 325], wolf_tired: [369, 480],
    wolf_hot: [222, 480], wolf_flee: [480, 243], straw: [700, 294], wood: [700, 289], bricks: [459, 448], brick1: [480, 242],
    house_straw: [918, 537], house_straw_ruin: [944, 517], house_wood: [748, 671], house_wood_ruin: [889, 664],
    house_brick: [845, 729], pot: [480, 222], fan: [643, 700], instruments: [480, 237],
  };
  // 2026-10-20 새 그림 실제 크기(SZ는 옛 그림 크기 = 높이 기준). 같은 픽셀 눈금으로 그려서 새 그림의 실제 비율을 따른다
  const NW = { pig1_base: [365, 459], pig1_build: [458, 480], pig1_flee: [407, 455], pig1_play: [342, 432], pig2_base: [372, 480], pig2_build: [418, 480], pig2_flee: [367, 480], pig2_play: [422, 480], pig3_base: [345, 480], pig3_build: [394, 480], pig3_play: [314, 446], mama: [398, 480], wolf_sniff: [401, 346], wolf_puff: [395, 325], wolf_tired: [369, 376], straw: [214, 294], wood: [471, 289], bricks: [459, 351], house_straw: [551, 537], house_straw_ruin: [650, 517], house_wood: [741, 671], house_wood_ruin: [823, 664], house_brick: [803, 729], fan: [498, 623] };
  // 집 짓는 단계 그림(tp2_<집>_s1~3): 완성 그림과 같은 상자·같은 바닥선으로 만든다
  ['straw', 'wood', 'brick'].forEach(k => [1, 2, 3].forEach(i => { SZ[`tp2_${k}_s${i}`] = SZ[`house_${k}`]; NW[`tp2_${k}_s${i}`] = NW[`house_${k}`]; }));
  const BG = { x: -40, y: -24, w: 1080, h: 1080 * 992 / 1760 };
  /* 화려한 다층 재기획(VISUAL_PLAN.md, 2026-10-23): 들판·집터 셋·세 집터 들판은 v2(땅선·집 자리 그대로), 쿵쿵쿵은 해 질 녘 라이트박스(집·문·창·굴뚝 자리 그대로),
     보글보글은 벽난로 불빛 라이트박스, 벽돌 마을은 노을 라이트박스. 가게·벽돌 집 안은 그대로 */
  /* 2026-10-28 사용자 결정(§7-1 빛 예외): 벽난로 불빛은 불 가운데가 밝고 바깥으로 투명해지는 방사형(옛 단색 주황 타원) */
  let glowN = 0;
  function fireGlow(T) {
    const id = 'tpFire' + (++glowN), rg = T.el('radialGradient', { id }, T.world);
    [[0, '#FFE2A0', 1], [.5, '#FFB347', .55], [1, '#FFB347', 0]].forEach(([o, c, a]) => T.el('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, rg));
    return T.el('ellipse', { cx: 500, cy: 348, rx: 10, ry: 8, fill: `url(#${id})`, opacity: 0, 'pointer-events': 'none' }, T.world);
  }
  const BGF = { meadow: 'bg_meadow_v2', strawlot: 'bg_strawlot_v2', woodlot: 'bg_woodlot_v2', bricklot: 'bg_bricklot_v3', field: 'bg_field_v2', brick_out: 'lb_brick_dusk_glow', chimney: 'lb_hearth', sunset: 'lb_village_sunset_glow' };   // 2026-10-28 사용자 결정(§7-1 빛 예외): 노을 해 둘레의 단단한 동심원 종이 → 해에서 흐려지는 반투명 햇무리(_glow, 집·문·창·굴뚝·땅선 자리 그대로)
  /* 층 소품(tp_layer_*, 누름 없음): 폭/높이. 중간 층은 T.bg(배우 뒤), 앞 가림 층은 T.fx(배우 위, pointer-events none). (cx, y) = 가운데·발끝, top 이면 윗변 */
  const LASP = { wheat_front: 1.0017, fern_front: 1.0533, poppies_mid: 4.2857, cherry_branch: .8883, sil_cypress: .3933 };
  const NUM = ['하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
  const GROUND = 480;

  async function run(T) {
    /* 시작 음악 (2026-10-28): 첫 장면 시작에 12초 깔고, 첫 장면 전환에서 끈다. 읽어 주기는 음량 .25 */
    const intro = (() => {
      let h = null, on = true;
      const stop = () => { on = false; try { h && h.stop(.8); h = null; } catch (e) { /* 무시 */ } };
      const go = (delay = 0) => {
        const f = () => { try { if (!on) return; const o = { vol: T.reading() ? .25 : .3, loop: false, fadeIn: .5, dur: 12 }; h = AudioFX.ambient('intro_playful', o); if (!h) setTimeout(() => { try { if (on) h = AudioFX.ambient('intro_playful', o); } catch (e) { /* 무시 */ } }, 900); } catch (e) { /* 무시 */ } };
        if (delay) setTimeout(f, delay); else f();
      };
      try { const sc0 = T.sceneCard; if (sc0) T.sceneCard = function (...a) { stop(); return sc0.apply(this, a); }; } catch (e) { /* 무시 */ }
      return { go, stop };
    })();
    const say = T.say, sleep = T.sleep, tr = T.tr;
    if (T.fx) T.fx.style.pointerEvents = 'none'; // 효과 글자(pop)가 누르는 대상을 덮어 누름을 가로채지 않게 (2026-10-22)
    const portrait = () => T.viewWidth() < 990;
    /* 세로 화면(2026-12-08 사용자 결정 '가로 자리 그대로 + 부드러운 시점 이동'): 인물·소품·집은 가로와 같은 좌표·같은 크기(§4-1)에 두고,
       세로에서 보이는 무대 폭(viewWidth: 폰 412 약 500, 375x667 약 630, 아이패드 세로 약 780)만큼만 보이므로 사건이 바뀔 때마다 카메라를 그쪽으로 부드럽게 옮긴다(see).
       예전 세로 분기(집 640·420·310, 돼지·더미를 집 앞으로 모으기, 세로 가게에서 부채 숨기기·돼지 줄, 읽어 주기 CAMP 축소 .55~.62 등)는 없앴다:
       6장 벽돌이 돼지 뒤 왼쪽 위로 날아가던 것, 재료 더미가 배경 대비 350 옮겨진 것, 11장 늑대 잘림의 원인.
       세로 전용으로 남긴 것: 1-2 옷 맞히기 돼지 줄과 8장 '어느 집으로?' 세 집 줄(셋을 한 화면에서 견주어야 하므로 보이는 폭에 맞춰 줄을 좁히고 크기를 정한다).
       see(꼭, 되도록, 시간, {skip, talk}): '꼭'(인물·[왼, 오]·x 숫자)이 모두 화면에 들어오게 하고 남는 폭은 '되도록' 쪽으로 기울인다. 확대 1 기본, 무대 끝에 걸릴 때만 1.02~1.08,
       두 인물이 가까이 말하거나 한 인물이 주인공인 대목만 다 들어올 때 1.1~1.15(o.talk, 발끝이 잘리지 않게 바닥에 맞춘다). 전체 축소는 쓰지 않는다.
       가로(meet)에서는 아무것도 하지 않는다(가로 모습 그대로). 도우미는 tales/elves_shoemaker·sleeping_beauty 의 것을 옮겨 왔다 */
    const P = portrait;
    const QS = new URLSearchParams(location.search);
    const VPAD = 6;
    let ACT = [];   // 반 걸림 검사 대상(인물만: 돼지·엄마·늑대). 배경을 바꿀 때 비운다
    const shown = a => a && a.pos && a.pos.isConnected && a.pos.style.display !== 'none';
    const spanOf = (it, other = false) => {
      if (Array.isArray(it)) return it;
      if (typeof it === 'number') return [it - 14, it + 14];
      if (it && it.pos && shown(it) && (!other || +getComputedStyle(it.pos).opacity > .05)) { const hw = (it.w || 80) / 2; return [it.x - hw, it.x + hw]; }
      return null;
    };
    /* 옮겨 가는 중인 인물의 도착 자리 → [왼, 오] */
    const at = (a, x) => { const hw = (a.w || 80) / 2; return [x - hw, x + hw]; };
    const union = list => list.map(it => spanOf(it)).filter(Boolean).reduce((u, s) => (u ? [Math.min(u[0], s[0]), Math.max(u[1], s[1])] : [s[0], s[1]]), null);
    function seeAt(must, want, o, z) {
      const W = T.viewWidth() / z, hw = W / 2, M = union(must);
      if (!M) return { c: 500, bad: false };
      /* 무대 끝(0·1000)에 닿는 '꼭'은 카메라가 더 갈 수 없으므로 끝까지만 본다(끝에 닿았다고 '넓다'로 치지 않게) */
      const lo = Math.min(Math.max(hw, M[1] - hw + VPAD), 1000 - hw), hi = Math.max(Math.min(1000 - hw, M[0] + hw - VPAD), hw);
      if (lo > hi) return { c: Math.min(Math.max((M[0] + M[1]) / 2, hw), 1000 - hw), bad: true, tight: true };
      const U = want ? union([...must, ...want]) || M : M;
      let c = Math.min(Math.max((U[0] + U[1]) / 2, lo), hi);
      /* 반만 걸린 인물: 다 넣거나(8할 넘게) 다 빼도록(1할 안) [lo, hi] 안에서 가장 가까운 자리를 찾는다(꼭 보일 것은 지킨다).
         겹쳐 선 무리는 한쪽으로 미는 것만으로는 번갈아 걸리므로(2026-12-08 1장 엄마 품의 삼 형제) 2 단위씩 훑어 걸리는 수가 가장 적은 자리 */
      const others = ACT.filter(a => !must.includes(a) && !(o.skip || []).includes(a)).map(a => spanOf(a, true)).filter(Boolean);
      const pen = cc => others.reduce((n, [l, r]) => { const f = Math.max(0, Math.min(r, cc + hw) - Math.max(l, cc - hw)) / Math.max(1, r - l); return n + (f > .1 && f < .8 ? 1 : 0); }, 0);
      let best = c, bp = pen(c);
      if (bp) for (let cc = lo; cc <= hi; cc += 2) { const p = pen(cc); if (p < bp || (p === bp && Math.abs(cc - c) < Math.abs(best - c))) { best = cc; bp = p; } }
      return { c: best, bad: bp > 0 };
    }
    function seeCZ(must, want, o = {}) {
      if (o.talk) for (const z of [1.15, 1.12, 1.1]) { if (z > o.talk) continue; const r = seeAt(must, want, o, z); if (!r.bad) return { c: r.c, z }; }
      const r1 = seeAt(must, want, o, 1);
      if (!r1.bad || r1.tight) return { c: r1.c, z: 1 };
      for (const z of [1.02, 1.04, 1.06, 1.08]) { const r = seeAt(must, want, o, z); if (!r.bad) return { c: r.c, z }; }
      return { c: r1.c, z: 1 };
    }
    /* 당길 때는 바닥(발끝)이 잘리지 않게 무대 아래에 맞춘다 */
    const camY = z => (z > 1 ? 560 - 280 / z : 280);
    let lastSee = null, camBusy = 0, camC = 500, camZ = 1, seeTok = 0;
    const see = (must, want = null, dur = 1100, o = {}) => {
      must = must.filter(v => v != null); want = want && want.filter(v => v != null);
      lastSee = [must, want, o]; seeTok++;
      if (!P()) return Promise.resolve();
      let cz; try { cz = seeCZ(must, want, o); } catch (e) { console.warn('see', e); return Promise.resolve(); }   // 시점 계산이 틀려도 이야기는 멈추지 않게
      const { c, z } = cz;
      if (QS.get('camlog')) (window.__esCam = window.__esCam || []).push({ c: Math.round(c), z, W: Math.round(T.viewWidth()), must: union(must), want: want && union(want), dur });   // 검수용(?camlog=1)
      /* 거의 같은 자리(8 단위 안)이고 '꼭'이 지금 화면에 다 들어와 있으면 움직이지 않는다(조금씩 흔들리지 않게) */
      const M = union(must), hw0 = T.viewWidth() / camZ / 2;
      if (dur && !camBusy && z === camZ && Math.abs(c - camC) < 8 && (!M || (M[0] >= camC - hw0 && M[1] <= camC + hw0))) return Promise.resolve();
      camC = c; camZ = z;
      /* 앞 이동이 아직 도는 중이면 지금 보이는 자리에서 멈추고 거기서 이어 간다(엔진 camTo 는 마지막으로 끝난 자리에서 출발하므로 겹치면 화면이 튄다) */
      if (camBusy) { try { const cam = document.getElementById('cam'), m = new DOMMatrix(getComputedStyle(cam).transform); cam.getAnimations().forEach(a => a.cancel()); if (m.a > 0) T.camSnap((500 - m.e) / m.a, (280 - m.f) / m.a, m.a); } catch (e) { /* 무시 */ } }
      if (!dur || (T.reading() && (document.hidden || T.readInstant()))) { T.camSnap(c, camY(z), z); return Promise.resolve(); }
      camBusy++;
      return T.camTo(c, camY(z), z, dur).finally(() => { camBusy--; });
    };
    /* 장면을 차릴 때(장면 카드가 덮인 동안) 첫 시점: 세로는 그 자리로 바로, 가로는 무대 전체(예전과 같음) */
    const snap0 = (must, want = null) => { if (P()) see(must, want, 0); else { T.camSnap(500, 280, 1); lastSee = [must, want, {}]; } };
    /* 다음 시점을 ms 뒤에. 그 사이 다른 시점 이동(see)이 있었으면 하지 않는다 */
    const later = (ms, fn) => { const t = seeTok; setTimeout(() => { if (t === seeTok) fn(); }, ms); };
    /* 놀리는 형들 대사(배역 piga) 다음 내레이터 조각('그래도 셋째는…')이 시작될 때 fn. 소리가 안 나 조각 알림이 없으면 ms 뒤에(그 사이 다른 시점 이동이 있었으면 안 함) */
    const teaseThen = (fn, ms, extra = 0) => {   // extra: 부른 뒤 곧바로 이어지는 시점 이동 수(읽어 주기는 줄 시점 rAim 이 하나 더 있다)
      let heard = false, done = false; const t0 = seeTok;
      const ok = () => seeTok >= t0 && seeTok <= t0 + extra;
      const run = () => { if (done) return; done = true; if (ok()) fn(); };
      segOn(role => { if (role === 'piga' || role === 'pigb') { heard = true; return false; } if (heard && role === 'nar') { run(); return true; } return false; });
      setTimeout(() => { if (!done) { done = true; if (segHook) segHook = null; if (ok()) fn(); } }, ms);
    };
    /* 화면을 돌리면: 세로가 되면 마지막 시점으로, 가로가 되면 무대 전체로 */
    try { matchMedia('(orientation: portrait)').addEventListener('change', () => setTimeout(() => { try { document.getElementById('cam').getAnimations().forEach(a => a.cancel()); } catch (e) { /* 무시 */ } if (P()) { if (lastSee) { const v = seeCZ(...lastSee); T.camSnap(v.c, camY(v.z), v.z); camC = v.c; camZ = v.z; } } else { T.camSnap(500, 280, 1); camC = 500; camZ = 1; } }, 120)); } catch (e) { /* 무시 */ }
    /* 효과 글자: 세로에서 지금 보는 폭 밖에 뜨면 안 보이므로 보는 폭 안쪽으로 당긴다(가로는 그대로) */
    const popV = (x, y, word, color) => {
      if (P() && x >= 0 && x <= 1000) { const hw = T.viewWidth() / camZ / 2, m = Math.min(hw * .6, 44 + [...String(word)].length * 19); x = Math.min(Math.max(x, camC - hw + m), camC + hw - m); }
      return T.pop(x, y, word, color);
    };
    /* 누르는 영역: 화면에서 짧은 변 86px 이상(무대 1단위가 화면 몇 px 인지 재서 키운다, §2). 가로(meet)는 폭·높이 중 작은 쪽, 세로(slice)는 큰 쪽 */
    const UPX = () => { try { const sv = T.world.ownerSVGElement, r = sv.getBoundingClientRect(); if (!r.width) return 1; return /meet/.test(sv.getAttribute('preserveAspectRatio') || '') ? Math.min(r.width / 1000, r.height / 560) : Math.max(r.width / 1000, r.height / 560); } catch (e) { return 1; } };
    const H = n => Math.max(n, 86 / UPX());
    /* 한 번 누르면 나머지 단계는 저절로 이어 간다(2026-11-24 아스트라 검수): 안내와 누르기 동시 */
    const askSteps = async (text, target, count, prompt, onStep, gap = 450) => {
      await T.ask(text, () => T.tap(target, { prompt }));
      for (let i = 1; i <= count; i++) { try { AudioFX.countBeat && count >= 3 && AudioFX.countBeat(i); } catch (e) { /* 무시 */ } onStep(i); if (i < count) await sleep(gap); }
    };
    /* 시점 옮기기(기다림): 세로는 see, 가로는 예전과 같이 무대 전체(가로 camTo 는 확대 1 이면 늘 500 으로 묶인다) */
    const look = (must, want = null, dur = 700, o = {}) => (P() ? see(must, want, dur, o) : T.camTo(500, 280, 1, dur));
    const sfx = (n, v) => { try { return AudioFX.sfx(n, v); } catch (e) { return false; } }; // 소리 없이도 진행
    const raf = () => new Promise(r => requestAnimationFrame(r));
    /* 효과음 (2026-10-28): 시간·장소 단서만 실제 소리, 나머지는 만화·악기 소리. 읽어 주기에서는 부드러운 배경 소리만(vol ≤ .2, dur ≤ 4) */
    const amb = (n, o) => { try { return AudioFX.ambient(n, o); } catch (e) { return null; } };
    const stopAmb = f => { try { AudioFX.stopAmbient(f); } catch (e) { /* 무시 */ } };
    try { AudioFX.preloadSfx(['intro_playful', 'level_win', 'birds_chirp_1', 'rustle_1', 'pot_boil', 'toy_flute', 'question', 'marimba_1', 'marimba_2', 'marimba_3', 'marimba_4', 'marimba_5', 'marimba_6', 'marimba_7', 'marimba_8', 'marimba_note', 'chop', 'ding_glock', 'tiptoe_pizz', 'fall_crash', 'sad_trombone', 'latch_click', 'knock', 'comic_brass', 'zip_away', 'party_horn', 'pop_appear', 'drumroll_crash', 'blow', 'pop', 'thud', 'ding', 'boom', 'pig_flute', 'pig_violin', 'drum', 'rustle_2', 'hammer_1', 'hammer_2']); AudioFX.preloadMusic(['pigs_band', 'pigs_band_long']); } catch (e) { /* 무시 */ }
    /* 집 짓기 숫자 목소리 (2026-10-28 사용자 요청): 같은 내레이터의 공용 숫자 클립(audio/el/count) */
    if (typeof NARRATION_CLIPS !== 'undefined') NUM.forEach((n, i) => { NARRATION_CLIPS[n] = NARRATION_CLIPS[n] || `audio/el/count/ko_${i + 1}.mp3`; });
    if (typeof NARRATION_CLIPS_EN !== 'undefined') NUM.forEach((n, i) => { NARRATION_CLIPS_EN[n] = NARRATION_CLIPS_EN[n] || { t: ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'][i], c: `audio/el/count/en_${i + 1}.mp3` }; });
    const MAT = { straw: ['rustle_1', 'rustle_2'], wood: ['hammer_1', 'hammer_2'], brick: ['thud'] }; // 쌓을 때 재료 소리(망치는 한 번 치는 소리 — 3.8초 hammer 는 너무 김, 2026-10-31 사용자)
    { const sc0 = T.sceneCard; if (sc0) T.sceneCard = function (...a) { stopAmb(.5); return sc0.apply(this, a); }; } // 장면이 바뀌면 배경 소리를 끈다

    const still = () => T.reading && T.reading() && T.readInstant && T.readInstant();
    function layer(k, cx, y, h, { front = false, flip = false, top = false } = {}) {
      const w = h * LASP[k], g = T.el('g', { style: 'pointer-events:none' }, front ? T.fx : T.bg);
      const inner = T.el('g', { filter: 'url(#pp)' }, g);
      if (flip) g.setAttribute('transform', `translate(${2 * cx},0) scale(-1,1)`);
      T.el('image', { href: `../../assets/v3w/tp_layer_${k}.webp`, x: cx - w / 2, y: top ? y : y - h, width: w, height: h, preserveAspectRatio: 'none' }, inner);
      inner.style.transformBox = 'fill-box'; inner.style.transformOrigin = top ? '50% 0%' : '50% 100%';
      return inner;
    }
    const sway = (g, deg, ms, delay = 0) => { if (!still()) g.animate([{ rotate: `${-deg}deg` }, { rotate: `${deg}deg` }, { rotate: `${-deg}deg` }], { duration: ms, delay, iterations: Infinity, easing: 'ease-in-out' }); return g; };
    function dress(key) {
      if (key === 'meadow') [250, 750].forEach((x, i) => layer('poppies_mid', x, 590, 60, { flip: !!i }));
      if (key === 'shop') sway(layer('cherry_branch', 40, -24, 180, { front: true, top: true, flip: true }), 1, 8000);
      if (key === 'strawlot') sway(layer('wheat_front', 40, 592, 120, { front: true }), 1.2, 5000);   // 집터는 오른쪽에 집이 오므로 왼쪽만
      if (key === 'woodlot') layer('fern_front', 40, 592, 120, { front: true });
      if (key === 'brick_out') { layer('sil_cypress', 20, 600, 300, { front: true }); layer('sil_cypress', 985, 600, 300, { front: true, flip: true }); }
    }
    function bg(key) {
      T.bg.innerHTML = ''; T.world.innerHTML = ''; T.fx.innerHTML = ''; ACT = [];
      T.el('image', { href: BGF[key] ? `../../assets/v3w/tp_${BGF[key]}.webp` : U('bg_' + key), x: BG.x, y: BG.y, width: BG.w, height: BG.h, preserveAspectRatio: 'none' }, T.bg);
      dress(key);
    }
    const latest = {}; // 그림 이름 앞머리(pig1·mama·wolf)마다 가장 최근에 만든 배우(장면마다 새로 만든다)
    /* 대사 조각이 바뀔 때(배역 → 내레이터) 시점을 옮기는 걸이(2026-12-09 재점검): 엔진은 조각마다 얼굴 표에서 배역을 찾으므로 그 찾기를 엿본다.
       segOn(fn): fn(배역)이 true 를 돌려주면 끝. 놀리는 형들 대사 뒤 '그래도 셋째는…' 이 시작될 때 셋째로 옮기는 데 쓴다(시간으로 재면 한·영 길이가 달라 일찍 옮겨졌다) */
    let segHook = null;
    const segOn = fn => { segHook = fn; };
    const FACES = { piga: () => latest.pig1, pigb: () => latest.pig2, pigc: () => latest.pig3, mom: () => latest.mama, wolf: () => latest.wolf };
    T.faces(typeof Proxy === 'function' ? new Proxy(FACES, { get(t, k) { if (segHook && typeof k === 'string') { try { if (segHook(k)) segHook = null; } catch (e) { segHook = null; } } return t[k]; } }) : FACES); // 말하는 인물 얼굴(세로 휴대폰 대사 상자)
    function sprite(name, x, h, y = GROUND) {
      let im;
      const a = T.actor(T.world, x, y, b => { im = T.el('image', { filter: 'url(#pp)', preserveAspectRatio: 'none' }, b); });
      latest[name.split('_')[0]] = a;
      a.h = h;
      a.set = (n, hh = a.h) => {
        a.h = hh; const [, h0] = SZ[n], [nw, nh] = NW[n] || SZ[n], w = hh * nw / h0, h = hh * nh / h0;
        a.w = w;   // 세로 시점(see)이 재는 그림 폭
        im.setAttribute('href', U(n)); im.setAttribute('x', -w / 2); im.setAttribute('y', -h);
        im.setAttribute('width', w); im.setAttribute('height', h);
      };
      a.show = on => { a.pos.style.opacity = on ? 1 : 0; };
      a.set(name, h);
      /* 누르는 자리: 작은 그림도 화면 짧은 변 80px 이상(세로 휴대폰 포함)이 되게 투명 사각을 깐다 (2026-10-22) */
      const hh = Math.max(h, 96), hr = T.el('rect', { x: -48, y: -hh, width: 96, height: hh, fill: '#000', 'fill-opacity': 0 }, a.pos);
      a.pos.insertBefore(hr, a.pos.firstChild);
      a.hr = hr;
      if (/^(pig|mama|wolf)/.test(name)) ACT.push(a);
      return a;
    }
    /* 누르는 대상의 투명 사각을 화면 짧은 변 86px 이상으로(그림은 그대로) */
    const grow = a => { const w = H(96), hh = Math.max(a.h, H(96)); a.hr.setAttribute('x', -w / 2); a.hr.setAttribute('width', w); a.hr.setAttribute('y', -hh); a.hr.setAttribute('height', hh); return a; };
    const hit = (x, y, w, h) => T.el('rect', { x, y, width: w, height: h, fill: '#000', 'fill-opacity': 0 }, T.world);
    const tune = (notes, type = 'triangle') => notes.forEach((f, i) => T.tone(f, .22, { type, vol: .12, when: i * .2 }));
    /* 읽어 주기에서 더한 대사를 놀이에도 (2026-11-01 사용자 결정: 인물 대사·살 붙이기·장면 잇기만, 조작을 말로 대신한 줄은 빼고).
       녹음 맵은 index.html 이 read_narration_el(_en).js 로 합친다. 녹음이 없으면 말하지 않는다(TTS 금지) —
       영어 모드는 영어 녹음이 있을 때만(엔진은 영어가 없으면 한국어 클립을 트므로 여기서 건너뛴다) */
    const more = text => {
      let ok = false;
      try { ok = englishOn() ? !!(NARRATION_CLIPS_EN[text] && NARRATION_CLIPS_EN[text].c) : typeof NARRATION_CLIPS !== 'undefined' && !!NARRATION_CLIPS[text]; } catch (e) { ok = false; }
      return ok ? say(text) : Promise.resolve();
    };

    await Promise.all(['cut_strawhat', 'cut_planks', 'cut_tired', 'cut_crawl', 'cut_chimney', 'cut_splash', 'cut_launch', 'cut_village'].map(n => T.preload(U(n))));

    /* ================= 읽어 주기 (docs/READ_MODE.md): 대본 read_script_el.json 의 동사 → 놀이판 연출을 감싼 얇은 함수 =================
       장면 자리·크기는 놀이판 그 장면 그대로(대본 좌표는 놀이판 그림과 맞지 않아 쓰지 않는다). 세로 화면은 meadow·shop·sunset 만 카메라를 물려 넓게 본다. */
    const READ_ACTS = (() => {
      const KIND = {
        straw: { n: 1, build: 'pig1_build', play: 'pig1_play', pigH: 245, playH: 245, pile: 'straw', pileH: 95, house: 'house_straw', ruin: 'house_straw_ruin', taps: 3, tick: 'pop', cut: 'cut_strawhat' },
        wood: { n: 2, build: 'pig2_build', play: 'pig2_play', pigH: 230, playH: 214, pile: 'wood', pileH: 100, house: 'house_wood', ruin: 'house_wood_ruin', taps: 5, tick: 'chop', cut: 'cut_planks' },
        brick: { n: 3, build: 'pig3_build', play: 'pig3_play', pigH: 215, playH: 215, pile: 'bricks', pileH: 140, house: 'house_brick', taps: 10, tick: 'thud' },
      };
      const LOT = { strawlot: 'straw', woodlot: 'wood', bricklot: 'brick' };
      const rPIECE = { straw: [40, 41], wood: [50, 41], brick: [36, 20] };
      const hx = 700, hy = GROUND, houseH = 390;   // 세로도 가로 자리 그대로(2026-12-08), 시점은 줄마다 rAim
      const BL = { pigX: 160, pigY: GROUND, pigS: 1, pileX: 385, pileY: 490 };
      let key = '', mode = '', kind = '', seen = {}, A = {}, house = null, stages = [], pile = null, glow = null, vh = [], vstages = [], vchain = Promise.resolve();
      const rI = () => T.readInstant();
      const nums = s => String(s).split(',').map(Number);
      /* 세로는 대본 cam(가로용 좌표)을 쓰지 않는다: 줄마다 읽기 직전에 rAim 이 옆으로 옮긴다(예전 CAMP 의 .55~.62 전체 축소는 없앴다) */
      const camGo = (a, y, z) => { if (P()) { rAim(0); return; } T.camSnap(a, y, z); };
      const popAt = (x, y, w) => popV(x, y, w);
      /* 읽어 주기 세로 시점(2026-12-08): rFoc = { m: 꼭, w: 되도록, o } — 동사(걷기·부채·더미)나 줄 글자(lineFoc)가 정하고, 줄마다 읽기 직전에 rAim 이 옮긴다.
         정한 것이 없으면 무대 위 인물 모두. 낭독은 카메라를 기다리지 않는다(화면이 꺼졌거나 순식간에 놓는 중이면 see 가 바로 옮긴다) */
      let rFoc = null;
      const F = (m, w = null, o = {}) => ({ m: m.filter(Boolean), w: w && w.filter(Boolean), o });
      const cast = () => ['mom', 'pig1', 'pig2', 'pig3', 'wolf'].map(n => A[n]).filter(a => a && shown(a) && +getComputedStyle(a.pos).opacity > .05 && a.x > -60 && a.x < 1060);
      const rAim = (dur = 900) => {
        if (!P()) return null;
        if (rFoc && rFoc.m && rFoc.m.length) return see(rFoc.m, rFoc.w, dur, rFoc.o);
        const c = cast(); return see(c.length ? c : [500], null, dur);
      };
      /* 줄 글자로 고르는 시점: 돌려준 값이 없으면(undefined) 동사가 정한 rFoc 그대로, false 면 옮기지 않는다 */
      const lineFoc = t => {
        const pg = ['pig1', 'pig2', 'pig3'].map(n => A[n]).filter(Boolean), [p1, p2, p3] = ['pig1', 'pig2', 'pig3'].map(n => A[n]), w = A.wolf, m = A.mom;
        const WALL = [420, 690], DOOR = [420, 600];
        if (key === 'meadow') {
          if (/옛날 옛날|첫째는 피리/.test(t)) return F(pg);
          if (/풀밭에 엄마/.test(t)) return F([m], [p1]);
          if (/엄마 돼지가 말했어요|튼튼하게 지어야/.test(t)) return F([m], [p1], { talk: 1.15 });
          if (/엄마께 인사하고/.test(t)) return F([m, p1], [p2]);
          if (/나란히 총총/.test(t)) return F(T.viewWidth() > 670 ? [m, [600, 760]] : [[760, 990]]);
        }
        if (key === 'shop') {
          if (/가게에 갔어요/.test(t)) return F(pg);
          if (/짚 한 묶음/.test(t)) { later(2200, () => see([A.mats[2]], [A.mats[1]], 1200)); return F([A.mats[0], A.mats[1]]); }
          if (/바람을 불어/.test(t)) return F([A.fan, A.mats[0]]);
          return undefined;
        }
        if (mode === 'build') {
          const me = A['pig' + KIND[kind].n];
          if (/도착했어요|날랐어요|짓기로 했어요/.test(t)) return F([me], [[hx - 100, hx + 100]]);
          if (/형들이 놀렸어요/.test(t)) { teaseThen(() => see([p3, pile], null, 1200), 5600, 1); return F([p1, p2]); }
          if (/튼튼하게 짓는 게/.test(t)) return F([p3], [pile], { talk: 1.15 });
          if (/완성됐어요/.test(t)) { if (kind !== 'brick') later(2400, () => see([me], [house], 1200)); return F([house], kind === 'brick' ? [me] : null); }
          return undefined;
        }
        if (mode === 'blow') {
          if (/놀고 있었어요|안으로 후다닥/.test(t)) return F([house], pg);
          if (/싫어요/.test(t)) { if (!p2) return F([w, p1]); later(3000, () => see([w], [p1], 1000)); return F([p1, p2], [w]); }   // 나무 집: 두 형이 말하고 → 늑대가 말할 때 늑대(둘째가 반만 걸리지 않게)
          if (/볼을 빵빵|삐걱삐걱/.test(t)) return F([[330 - 70, hx + 52]], [w, house]);   // 부는 동안 늑대와 집(문까지) 함께
          if (/훨훨 날아가|와르르/.test(t)) return kind === 'straw' ? F([w, p1]) : F([p1, p2], [w]);
          if (/달려갔어요/.test(t)) return F(pg);
          return undefined;
        }
        if (key === 'brick_in') return F(pg, null, /셋이서 함께라서/.test(t) ? { talk: 1.1 } : {});
        if (key === 'brick_out') {
          if (/싫어요|불고 또 불었어요|여덟 번이나/.test(t)) return F([w, DOOR]);
          if (/벽돌 집에 왔어요|털썩|다른 수를/.test(t)) return F([w], [WALL], { talk: 1.12 });
          return F([w], [WALL]);
        }
        if (key === 'chimney') return F(pg, [[440, 560]]);
        if (key === 'sunset') {
          if (/영차영차/.test(t)) return false;   // 집 짓기 동사(house:build)가 집마다 옮긴다
          if (/하나, 둘, 셋/.test(t)) { later(1000, () => see([vh[2]], null, 2400)); return F([vh[1]]); }
          if (/행복하게|정성껏/.test(t)) return F(pg, null, { talk: 1.12 });
          return F(pg, [vh[0]]);
        }
        return undefined;
      };
      const reveal = async (a, ms = 380) => {
        a.show(true);
        const im = a.pos.querySelector('image');
        const an = im.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)' }], { duration: ms, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'forwards' });
        try { await an.finished; } catch (e) { /* 취소 */ }
        try { an.cancel(); } catch (e) { /* 이미 끝남 */ }
      };
      const dropPieces = (k, x0, y0, x1, y1, n = 3) => {
        const [w, h] = rPIECE[k];
        for (let i = 0; i < n; i++) {
          const g = T.el('g', {}, T.world); g.style.pointerEvents = 'none';
          T.el('image', { href: `../../assets/v3w/tp_chip_${k}.webp`, x: -w / 2, y: -h / 2, width: w, height: h }, g);
          const tx = x1 + (i - (n - 1) / 2) * 38, ty = y1 + (i % 2) * 8, mx = (x0 + tx) / 2, my = Math.min(y0, ty) - 90, rot = (i % 2 ? 1 : -1) * (14 + i * 6);
          g.style.transformBox = 'fill-box'; g.style.transformOrigin = 'center';
          const an = g.animate([
            { transform: `translate(${x0}px,${y0}px) rotate(0deg)`, offset: 0 },
            { transform: `translate(${mx}px,${my}px) rotate(${rot}deg)`, offset: .5 },
            { transform: `translate(${tx}px,${ty}px) rotate(${rot / 3}deg)`, offset: .86 },
            { transform: `translate(${tx}px,${ty}px) rotate(${rot / 3}deg) scale(1.3,.8)`, offset: .93 },
            { transform: `translate(${tx}px,${ty}px) rotate(${rot / 3}deg)`, opacity: 1, offset: 1 }], { duration: 520 + i * 70, delay: i * 90, easing: 'ease-in', fill: 'forwards' });
          an.finished.then(() => g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }).finished).then(() => g.remove()).catch(() => g.remove());
        }
      };
      const stageSprites = async (k, x, h, y) => {
        const ok = await Promise.all([1, 2, 3].map(i => T.preload(U(`tp2_${k}_s${i}`))));
        return ok.every(Boolean) ? [1, 2, 3].map(i => { const s = sprite(`tp2_${k}_s${i}`, x, h, y); s.show(false); s.pos.style.pointerEvents = 'none'; return s; }) : [];
      };
      const mkHouse = (k, x, h, y) => { const c = KIND[k]; const hs = sprite(c.house, x, h, y); hs.pos.style.pointerEvents = 'none'; return hs; };
      const build = k => {
        key = k; A = {}; house = null; stages = []; pile = null; glow = null; rFoc = null;
        { const ra = { meadow: ['birds_chirp_1', .15], strawlot: ['rustle_1', .15], chimney: ['pot_boil', .15] }[k]; if (ra && !amb(ra[0], { vol: ra[1], dur: 4, fadeIn: 1 })) setTimeout(() => { if (key === k) amb(ra[0], { vol: ra[1], dur: 3, fadeIn: 1 }); }, 1500); }
        seen[k] = (seen[k] || 0) + 1;
        bg(k === 'strawlot' || k === 'woodlot' || k === 'bricklot' ? k : k);
        camGo(500, 280, 1);
        kind = LOT[k] || '';
        mode = kind ? (seen[k] === 1 ? 'build' : 'blow') : '';
        if (k === 'shop') {
          A.fan = sprite('fan', 90, 190); A.mats = [sprite('straw', 310, 95), sprite('wood', 520, 105), sprite('bricks', 720, 150)];
          A.mats.forEach(m => { m.pos.style.pointerEvents = 'none'; });
        }
        if (mode === 'build') {
          (async () => {
            stages = await stageSprites(kind, hx, houseH, hy);
          })();
          house = sprite(KIND[kind].house, hx, houseH, hy); house.show(false); house.pos.style.pointerEvents = 'none';
        }
        if (mode === 'blow') { house = sprite(KIND[kind].house, hx, houseH, hy); house.pos.style.pointerEvents = 'none'; }
        if (k === 'chimney') {
          glow = fireGlow(T);
        }
        if (k === 'sunset') {
          const hxs = [500, 200, 800], vhh = 270;
          vh = hxs.map(x => { const hs = sprite('house_brick', x, vhh); hs.show(false); hs.pos.style.pointerEvents = 'none'; return hs; });
          vstages = [];
          hxs.forEach((x, i) => { stageSprites('brick', x, vhh, GROUND).then(st => { vstages[i] = st; }); });
        }
      };
      const pigIdx = n => +n.replace('pig', '') - 1;
      const pigAt = (n, x) => {
        const i = pigIdx(n), nm = n;
        let a;
        if (key === 'meadow') a = sprite(nm + '_base', [500, 650, 800][i], 215);
        else if (mode === 'build') {
          const c = KIND[kind];
          if (c.n === i + 1) a = sprite(c.build, BL.pigX, c.pigH * BL.pigS, BL.pigY);   // 짓는 돼지
          else {   // 놀리러 온 형(2026-12-09: 예전엔 형들도 짓는 돼지 그림으로 만들어 셋째가 셋으로 보였다). 놀이 모드와 같은 노는 그림·같은 크기(첫째 245, 둘째 214)
            const kk = Object.values(KIND).find(v => v.n === i + 1);
            a = sprite(kk.play, x, kk.playH * BL.pigS, BL.pigY); a.face('left');
          }
        }
        else if (mode === 'blow') a = sprite(nm + '_base', hx - 70 + (n === 'pig1' ? 0 : 1) * 140, 215, hy);
        else if (key === 'brick_in') a = sprite(nm + '_base', [300, 440, 580][i], 210);
        else if (key === 'chimney' || key === 'sunset') a = sprite(nm + '_base', [380, 500, 620][i], 140, 548);
        else if (key === 'shop') a = sprite(nm + '_base', [95, 195, 295][i], 215, 548);
        else a = sprite(nm + '_base', x, 215);
        if (key === 'bricklot' && x >= 600) { a.place(n === 'pig1' ? 540 : 880, 548); } // 셋째를 놀리러 온 형들
        a.pos.style.pointerEvents = 'none';
        return a;
      };
      const wolfAt = () => {
        let w;
        if (key === 'brick_out') { w = sprite('wolf_puff', 230, 210); w.face('right'); }
        else { const wh = 230; w = sprite('wolf_sniff', -160, wh, GROUND); w.face('right'); w.wh = wh; }
        w.pos.style.pointerEvents = 'none';
        return w;
      };
      const SETN = (n, x) => {
        if (/^pig/.test(n)) return null;
      };
      const actorVerb = n => (op, spec) => {
        if (op === 'at') {
          if (A[n] && A[n].pos.isConnected) A[n].pos.remove();
          let a = null;
          if (n === 'mom') { a = sprite('mama', 230, 300); }
          else if (n === 'wolf') a = wolfAt();
          else { const x = nums(spec)[0]; a = pigAt(n, x); }
          if (a) { a._n = n; A[n] = a; }
          return;
        }
        const a = A[n]; if (!a) return;
        if (op === 'hide') { a.show(false); return; }
        if (op === 'hop') { a.hop(36); sfx('pop'); return; }
        if (op === 'walk') {
          const [x, y = a.y] = nums(spec);
          if (n === 'wolf') { sfx('step_grass'); const wx = 330; rFoc = x > 1000 ? F([[750, 1000]]) : F([at(a, wx), [hx - 130, hx + 20]]); const p = a.move(x > 1000 ? 1200 : wx, a.y, x > 1000 ? 1100 : 1300); return p.then(async () => { await sleep(500); a.wiggle(5, 500); }); }
          if (/^pig/.test(n) && key === 'meadow') { a.set(n + '_base'); const pr = a.move(x, a.y, 1500); return n === 'pig3' ? pr : null; }
          if (/^pig/.test(n)) return a.move(x, a.y, 1100);
          return a.move(x, y, 900);
        }
        if (op === 'set') {
          if (n === 'wolf') { if (spec === 'blow') a.set('wolf_puff', a.wh || 230); else if (spec === 'tired') { a.set('wolf_tired', 230); } return; }
          const c = KIND[kind];
          if (spec === 'build') return;
          if (spec === 'play') { const kk = Object.values(KIND).find(v => v.n === pigIdx(n) + 1); if (kk) a.set(kk.play, kk.playH); return; }
          if (spec === 'flee') { a.set(n + '_flee'); return; }
          if (spec === 'base') a.set(n + '_base');
        }
      };
      const acts = {
        set(k) {
          if (rI()) { build(k); return; }
          return T.sceneCard('', () => build(k));
        },
        cam(a, spec) { if (a === 'snap') { const [x, y, z] = nums(spec); camGo(x, y, z); } else camGo(500, 280, 1); },
        fan(op, what) {
          if (op !== 'blow') return;
          const i = { straw: 0, wood: 1, brick: 2 }[what], m = A.mats && A.mats[i], f = A.fan;
          if (!m) return;
          rFoc = F([f ? at(f, m.x - 210) : null, m]); rAim(500);   // 세로: 부채와 그 재료가 함께 보이게
          if (f) f.move(m.x - 210, GROUND, 500);
          return (async () => {
            await sleep(500); sfx('blow'); popV(m.x - 60, 330, tr('후우~'));
            if (i === 0) { m.pos.style.transition = 'opacity 1s'; m.pos.style.opacity = 0; m.move(m.x + 650, 250, 1100); }
            else if (i === 1) await m.wiggle(14, 800);
            else await sleep(500);
          })();
        },
        pile(op, what) {
          const c = KIND[what]; if (!c) return;
          if (!pile || !pile.pos.isConnected) pile = sprite(c.pile, BL.pileX, c.pileH, BL.pileY);
          pile.pos.style.pointerEvents = 'none';
          const pig = A['pig' + c.n], target = [hx, hy - houseH * .25];
          rFoc = F([pile, [hx - 80, hx + 80]], [pig]);   // 세로: 더미와 조각이 떨어지는 집 자리가 함께
          (async () => { // 말과 동시에 조각들이 집 자리로 (누르기 없이 저절로)
            for (let i = 0; i < c.taps; i++) {
              sfx(c.tick); if (pig) pig.hop(26, 300); pile.wiggle(6, 300);
              dropPieces(what, BL.pileX, BL.pileY - c.pileH * .5, target[0], target[1]);
              await sleep(c.taps > 5 ? 360 : 520);
            }
          })();
        },
        async house(op, what, n2) {
          if (op === 'reveal') {
            if (key === 'brick_out') return;
            const c = KIND[what]; if (!c) return;
            if (!house || !house.pos.isConnected) house = sprite(c.house, hx, houseH, hy);
            house.pos.style.pointerEvents = 'none';
            if (rI()) { house.show(true); return; }
            if (pile) pile.show(false);
            for (const s of stages) { await reveal(s, 300); stages.forEach(o => { if (o !== s) o.show(false); }); s.hop(7, 200); }
            await reveal(house, 380); stages.forEach(o => o.show(false)); house.hop(8, 240); sfx('level_win', .48); T.confetti();
            return;
          }
          if (op === 'ruin') {
            const c = KIND[what]; sfx('boom', .3); T.shake(); // 읽어 주기: 큰 소리는 작게
            if (house) house.set(c.ruin, houseH * .7);
            Object.values(A).forEach(a => { if (/^pig/.test(a._n || '')) a.hop(30, 350); });
            return;
          }
          if (op === 'build') {
            const i = +what - 1;
            vchain = vchain.then(async () => {
              const hs = vh[i]; if (!hs) return;
              const band = A['pig' + (i + 1)];
              if (band) band.hop(24, 300);
              sfx('thud');
              if (P()) see([hs, band], null, rI() ? 0 : 700);   // 세로: 지금 짓는 집과 그 앞 돼지
              dropPieces('brick', band ? band.x : 500, 480, hs.x, GROUND - 270 * .25, 4);
              await sleep(300);
              let prev = null;
              for (const s of (vstages[i] || [])) { await reveal(s, 260); if (prev) prev.show(false); prev = s; }
              await reveal(hs, 300); if (prev) prev.show(false); hs.hop(8, 240); sfx('ding');
            });
          }
        },
        wolf(op, spec) { return actorVerb('wolf')(op, spec); },
        pigs(op, x) {
          if (op !== 'run') return;
          const ps = ['pig1', 'pig2'].map(n => A[n]).filter(Boolean);
          return Promise.all(ps.map((p, i) => p.move(+x, p.y, 1100 + i * 150)));
        },
        fire(op) {
          if (!glow) return;
          (async () => { for (let i = 1; i <= 5; i++) { const p = i / 5; glow.setAttribute('rx', 18 + 62 * p); glow.setAttribute('ry', 14 + 40 * p); glow.setAttribute('opacity', .15 + .5 * p); await sleep(220); } })();
        },
        pot(op) { (async () => { for (let i = 0; i < 4; i++) { T.pop(500 + (Math.random() - .5) * 100, 250, tr('보글')); await sleep(300); } sfx('ding'); })(); },
        cut(k) {
          const HOLD = { strawhat: 3200, planks: 3200, tired: 3200, crawl: 3200, chimney: 2600, splash: 3200, launch: 3400, village: 3600 };
          const SF = { splash: 'splash', launch: 'whoosh' };
          return T.cutImage([{ src: U('cut_' + k), hold: HOLD[k] || 3200, sfx: SF[k] }]);
        },
        fx(n) {
          if (n === 'thud') sfx('thud'); else if (n === 'ding') sfx('ding'); else if (n === 'crash') sfx('crash', .35); else if (n === 'splash') sfx('splash'); else sfx(n === 'whoosh' ? 'whoosh' : 'pop');
        },
        shake() { T.shake(); },
        pop(spec) { const a = String(spec).split(','); popAt(+a[0], +a[1], tr(a.slice(2).join(','))); },
      };
      ['mom', 'pig1', 'pig2', 'pig3'].forEach(n => { acts[n] = actorVerb(n); });
      acts._line = t => { if (!P()) return; const f = lineFoc(t); if (f === false) return; if (f) rFoc = f; rAim(); };
      const wv = actorVerb('wolf');
      acts.wolf = (op, a1, a2) => {
        if (op === 'blow') { // 후~ n 번 (세지 않고 저절로)
          const w = A.wolf; const cnt = +a1;
          return (async () => { for (let i = 0; i < cnt; i++) { sfx('blow'); if (w) w.hop(10, 300); if (house) house.wiggle(5 + Math.min(i, 3) * 4, 450); await sleep(450); } })();
        }
        if (op === 'hide') return;
        return wv(op, a1);
      };
      return acts;
    })();
    /* 읽어 주기 효과음 동사 (2026-10-28 사용자 결정: 놀이판과 같은 효과음). 대본 before/after 에 sfx:이름:음량, sfxs:이름들:간격ms:음량 으로 넣는다.
       기다리지 않고(null 반환), 실패해도 낭독을 막지 않는다. 낭독 전에 장면이 순식간에 놓이는 중(readInstant)에는 울리지 않는다. */
    if (READ_ACTS && typeof READ_ACTS === 'object') {
      READ_ACTS.sfx = (n, v) => { try { if (!T.readInstant()) AudioFX.sfx(n, +v || .55); } catch (e) { /* 무시 */ } return null; };
      READ_ACTS.music = (n, v, d, f) => { try { if (!T.readInstant()) AudioFX.music(n, { vol: +v || .3, dur: +d || undefined, fade: +f || .8 }); } catch (e) { /* 무시 */ } return null; };
      READ_ACTS.sfxs = (list, step, v) => { try { if (T.readInstant()) return null; String(list).split(',').forEach((n, i) => setTimeout(() => { try { AudioFX.sfx(n, +v || .55); } catch (e) { /* 무시 */ } }, i * (+step || 260))); } catch (e) { /* 무시 */ } return null; };
    }
    /* ---------- 배경 음악 (2026-11-21 ElevenLabs, sounds/CREDITS.md 'ElevenLabs') ----------
       본 곡(el_three_pigs_bgm)은 시작 음악이 끝나면(또는 첫 장면이 바뀌면) 깔려 끝까지 되풀이한다. 놀이 0.26·읽어 주기 0.15, 내레이션 동안은 엔진이 더 낮춘다(DUCK).
       클래식 한 토막(classical_*)·다른 녹음 음악(AudioFX.music)이 나오는 동안은 비켜 주고(dip), 끝 축하 음악(finale_*)에서 끈다.
       BGK.to(이름): 변주로 바꾸기(시작 음악 전이면 기다렸다가 그 곡으로), BGK.dip(초, 배율): 큰 타격음 동안 잠깐 낮추기, BGK.off(): 끄기 */
    const BGK = (() => {
      const rd = () => { try { return !!T.reading(); } catch (e) { return false; } };
      const VOL = () => (rd() ? 0.21 : 0.26);
      const INTRO = /^intro_/, END_MUSIC = /^pigs_band/;
      let tok = 0, cur = '', want = 'el_three_pigs_bgm', held = 0, started = false, ended = false;
      const now = () => { try { return AudioFX.bgmNow && AudioFX.bgmNow(); } catch (e) { return null; } };
      const on = n => { if (ended) return; cur = n; started = true; const t = ++tok; let k = 0; // 아직 못 불러왔으면 1초마다 다시(최대 12번)
        const go = () => { if (t !== tok || ended) return; let h = null; try { h = AudioFX.bgm(n, { vol: VOL(), fadeIn: 2.5, xfade: 2 }); } catch (e) { return; } if (h) { if (held > 0) h.dip(0); return; } if (++k < 12) setTimeout(go, 1000); }; go(); };
      const dip = (sec, lv = 0) => { const h = now(); if (h) try { h.dip(sec, lv); } catch (e) { /* 무시 */ } };
      const hold = () => { held++; dip(0); };
      const release = () => { if (held > 0 && --held === 0) { const h = now(); if (h) try { h.setVol(h.vol(), 1.5); } catch (e) { /* 무시 */ } } };
      const once = f => { let d = false; return () => { if (!d) { d = true; f(); } }; };
      const off = (f = 2) => { ended = true; tok++; held = 0; try { AudioFX.stopBgm(f); } catch (e) { /* 무시 */ } };
      const start = () => { if (!started) on(want); };
      const to = n => { want = n; if (started && n !== cur) on(n); };
      try {
        AudioFX.preloadMusic(['el_three_pigs_bgm', 'el_wolf_goats_tense']);
        const amb0 = AudioFX.ambient, mus0 = AudioFX.music;
        AudioFX.ambient = function (name, o) {
          const h = amb0.apply(this, arguments);
          try {
            if (h && INTRO.test(name)) { const s0 = h.stop; h.stop = function () { start(); return s0.apply(this, arguments); }; }
            else if (h && /^finale_/.test(name)) off(1.5);
            else if (h && /^classical_/.test(name)) { hold(); const r = once(release); const s0 = h.stop; h.stop = function () { r(); return s0.apply(this, arguments); }; setTimeout(r, ((o && o.dur) || 18) * 1000); }
          } catch (e) { /* 무시 */ }
          return h;
        };
        AudioFX.music = function (name) {
          const h = mus0.apply(this, arguments);
          try { if (h) { if (END_MUSIC && END_MUSIC.test(name)) off(1.5); else { hold(); const r = once(release); h.done.then(r, r); const s0 = h.stop; h.stop = function () { r(); return s0.apply(this, arguments); }; } } } catch (e) { /* 무시 */ }
          return h;
        };
      } catch (e) { /* 소리 없이도 진행 */ }
      setTimeout(start, 16000); // 시작 음악을 못 불러왔어도 곧 깔린다
      const fx = (n, v, alt) => { try { if (rd()) v *= .8; if (AudioFX.sfx(n, v)) return true; } catch (e) { /* 무시 */ } if (alt) try { alt(); } catch (e) { /* 무시 */ } return false; }; // 새 효과음(못 불러왔으면 alt)
      return { to, dip, off, start, fx, main: 'el_three_pigs_bgm' };
    })();
    /* 늑대 장면(짚 집·나무 집에 늑대가 옴, 벽돌 집 밖, 굴뚝)은 살금살금 변주(el_wolf_goats_tense, 늑대와 일곱 마리 아기 염소와 같은 곡). 놀이는 장면 카드 이름, 읽어 주기는 set 배경 키로 고른다
       (읽어 주기 strawlot·woodlot 는 처음은 집 짓기, 두 번째가 늑대 장면) */
    { const TENSE = ['늑대와 짚으로 만든 집', '늑대와 나무 집', '쿵쿵쿵!', '보글보글'], sc1 = T.sceneCard;
      if (!T.reading()) T.sceneCard = function (label, ...a) { try { BGK.to(TENSE.includes(label) ? 'el_wolf_goats_tense' : BGK.main); } catch (e) { /* 무시 */ } return sc1.call(this, label, ...a); }; }
    if (READ_ACTS && READ_ACTS.set) { const set0 = READ_ACTS.set, seen = {}; READ_ACTS.set = function (k) { try { seen[k] = (seen[k] || 0) + 1; const t = k === 'brick_out' || k === 'chimney' || ((k === 'strawlot' || k === 'woodlot') && seen[k] > 1); BGK.to(t ? 'el_wolf_goats_tense' : BGK.main); } catch (e) { /* 무시 */ } return set0.apply(this, arguments); }; }
    if (T.reading() && READ_ACTS && READ_ACTS._line) { const say0 = T.say; T.say = function (t, o) { try { READ_ACTS._line(String(t)); } catch (e) { /* 시점이 틀려도 낭독은 그대로 */ } return say0.call(this, t, o); }; } // 줄마다 읽기 직전에 세로 시점
    if (T.reading()) intro.go(300); // 시작 음악 (읽어 주기)
    if (T.reading()) return T.readPlay(READ_ACTS).finally(() => BGK.off(2));

    /* 1. 엄마 배웅 */
    bg('meadow');
    const mama = sprite('mama', 230, 300);
    const pigs = [sprite('pig1_base', 500, 215), sprite('pig2_base', 650, 215), sprite('pig3_base', 800, 215)];
    snap0(pigs);   // 세로: 첫 줄 '삼 형제가 살았어요' — 삼 형제부터
    await T.curtain(true);
    intro.go(); // 시작 음악 (놀이)
    await look(pigs, null, 300);
    amb('birds_chirp_1', { vol: .25, dur: 4 }); // 풀밭 새소리
    sfx('toy_flute', .5);
    await say('옛날 옛날에 아기 돼지 삼 형제가 살았어요.');
    await more('첫째는 피리를 삐리리, 둘째는 바이올린을 깽깽, 셋째는 책을 읽는 걸 좋아했지요.');
    see([mama], [pigs[0]]);   // 세로: 엄마 쪽으로(첫째까지, 둘째는 반만 걸리지 않게)
    await more('풀밭에 엄마 돼지와 삼 형제가 모였어요.');
    see([mama], [pigs[0]], 900, { talk: 1.15 });   // 엄마가 말하는 대목은 살짝 당겨서
    await say('엄마 돼지가 말했어요. "이제 너희도 다 컸구나. 세상에 나가서 각자 집을 지어 보렴."');
    mama.wiggle(6, 700);   // 아기 돼지 한 마리씩 카메라로 비추며 띄우던 소개는 뺌(2026-10-31 사용자)
    const hug = pigs.map((p, i) => p.move([360, 480, 600][i], p.y, 700)); // 엄마 품으로 (꼭 안아 주기)
    see([mama, at(pigs[0], 360)], [at(pigs[1], 480)], 800, { skip: pigs });
    await Promise.all([sleep(700), ...hug]);
    see([mama, pigs[0]], [pigs[1]], 500);   // 품에 안긴 뒤 다시 잡는다(셋째가 반만 걸리지 않게)
    pigs.forEach((p, i) => setTimeout(() => p.hop(18, 300), i * 100));
    await more('"튼튼하게 지어야 한다!" 엄마 돼지는 삼 형제를 꼭 안아 주었어요.');
    await say('삼 형제는 엄마께 인사하고 길을 떠났어요.');
    pigs.forEach((p, i) => p.move(1250 + i * 120, p.y, 2600 + i * 150)); // 나란히 총총 길을 떠난다
    see(T.viewWidth() > 670 ? [mama, [600, 760]] : [[760, 990]], null, 2200);   // 세로: 길을 떠나는 삼 형제를 따라 오른쪽으로(아이패드 세로는 엄마가 반만 걸리지 않게 엄마부터)
    await more('셋은 나란히 총총, 신나게 걸어갔어요.');

    /* 1-2. 옷 맞히기 (이야기와 상관없는 관찰 놀이): 두 문제를 무작위로, 돼지 자리는 매번 섞는다 */
    {
      const POOL = [
        { q: '목도리를 두른 돼지는 누구일까요?', ans: 0 }, { q: '노란 모자를 쓴 돼지는 누구일까요?', ans: 0 }, { q: '하얀 모자를 쓴 돼지는 누구일까요?', ans: 2 },
        { q: '파란 멜빵바지를 입은 돼지는 누구일까요?', ans: 1 }, { q: '빨간 멜빵바지를 입은 돼지는 누구일까요?', ans: 2 }];
      const qs = POOL.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).slice(0, 2).map(v => v[1]);
      const order = [0, 1, 2].map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]); // 자리 → 돼지 번호
      await T.sceneCard('누구일까요?', () => { bg('meadow'); snap0([500]); });
      /* 세로 전용 줄(셋을 한 화면에서 견주어야 하므로 남김, 2026-12-08 크기 키움): 보이는 폭에 맞춰 간격 31%, 돼지 폭이 간격보다 조금 작게(폰 412 약 184, 가로 270) */
      const isP = portrait(), VW = T.viewWidth(), pgap = Math.round(VW * .31), ph = isP ? Math.min(270, Math.round((pgap - 12) / .775)) : 270;
      const xs = isP ? [500 - pgap, 500, 500 + pgap] : [250, 500, 750];
      const row = order.map((pi, j) => grow(sprite(`pig${pi + 1}_base`, xs[j], ph, GROUND + (isP ? 30 : 0))));
      await look([500], null, 200);
      await say('아기 돼지들의 옷을 잘 보세요.');
      for (const q of qs) {
        const opts = row.map((a, j) => ({ el: a.pos, ok: order[j] === q.ans }));
        sfx('question', .6);
        const pick = await T.ask(q.q, () => T.choose(opts, { prompt: q.q, where: '다시 한번 잘 보세요.', who: '반짝이는 돼지를 눌러 보세요.' }));
        const w = row[opts.indexOf(pick)]; w.hop(36, 450); sfx('pop');
        await say('맞아요! 이 돼지예요.');
      }
    }

    /* 2. 바람 실험 */
    await T.sceneCard('무엇으로 지을까?', () => {
      bg('shop'); snap0([[748, 984]]);   // 세로: 벽돌 옆에 선 삼 형제부터
    });
    const fan = sprite('fan', 90, 190);
    const mats = [sprite('straw', 310, 95), sprite('wood', 520, 105), sprite('bricks', 720, 150)].map(grow);
    /* 2026-11-02 싱크: "삼 형제는 가게에 갔어요" 때 가게에 돼지가 없었다 → 벽돌 옆 빈자리에 셋이 재료 쪽을 보고 선다.
       세로도 같은 자리(2026-12-08: 예전에는 재료 사이 뒤쪽으로 옮기고 부채를 숨겼다 — 배경 대비 어긋남). 부채도 세로에서 보인다(시점이 부채와 재료를 함께 잡는다) */
    const shoppers = ['pig1_base', 'pig2_base', 'pig3_base'].map((k, i) => {
      const p = sprite(k, 805 + i * 62, 150, GROUND);
      p.face('left'); p.pos.style.pointerEvents = 'none';
      return p;
    });
    await look(shoppers, null, 200);
    await more('삼 형제는 집 지을 재료를 사러 가게에 갔어요.');
    see([mats[0], mats[1]], null, 1200); later(2200, () => see([mats[2]], [mats[1]], 1200));   // 세로: 짚 → 나무 → 벽돌 차례로
    await more('짚 한 묶음, 나무 한 더미, 벽돌 한 무더기가 나란히 있었지요.');
    see([fan, mats[0]], null, 1200);
    await say('가게에서 바람을 불어 보기로 했어요.');
    const lesson = ['짚은 훨훨 날아가요. 아주 가벼워요.', '나무는 흔들흔들! 조금 튼튼해요.', '벽돌은 끄떡없어요! 아주 아주 튼튼해요.'];
    for (let i = 0; i < 3; i++) {
      /* 세로: 부채(도착 자리)와 바람 맞을 재료가 함께. 벽돌은 옆에 선 삼 형제까지 보이게 부채는 바람 나오는 쪽 반만 */
      if (i < 2) await look([at(fan, mats[i].x - 210), mats[i]], null, 700, { skip: [fan] });
      else await look([[mats[2].x - 220, mats[2].x + 77]], shoppers, 700, { skip: [fan] });
      fan.move(mats[i].x - 210, GROUND, 500);
      await T.mash(mats[i].pos, { count: 1, prompt: '손가락으로 톡 눌러서 바람을 불어 봐요.' });
      sfx('blow'); popV(mats[i].x - 60, 330, '후우~');
      if (i === 0) { mats[0].pos.style.transition = 'opacity 1s'; mats[0].pos.style.opacity = 0; mats[0].move(mats[0].x + 650, 250, 1100); }
      else if (i === 1) await mats[1].wiggle(14, 800);
      else { await sleep(500); popV(mats[2].x, 330, '끄떡없어!', '#3F6B4F'); }
      shoppers.forEach((p, j) => setTimeout(() => p.hop(14, 260), j * 90));
      await say(lesson[i]);
    }

    /* 3~5. 집 짓기: 짓는 단계 그림이 땅에서 위로 올라오며 쌓인다 (그림이 없으면 완성 그림만 올라온다) */
    const PIECE = { straw: [40, 41], wood: [50, 41], brick: [36, 20] };
    const stageArt = async kind => {
      const ok = await Promise.all([1, 2, 3].map(i => T.preload(U(`tp2_${kind}_s${i}`))));
      return ok.every(Boolean);
    };
    const mkStages = async (kind, x, h, y) => (await stageArt(kind)) ? [1, 2, 3].map(i => { const s = sprite(`tp2_${kind}_s${i}`, x, h, y); s.show(false); s.pos.style.pointerEvents = 'none'; return s; }) : [];
    /* 그림이 땅에서 위로 올라오며 나타난다 (clip 으로 아래부터 드러냄, 크기는 그대로) */
    async function reveal(a, ms = 380) {
      a.show(true);
      const im = a.pos.querySelector('image');
      const an = im.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)' }], { duration: ms, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'forwards' });
      try { await an.finished; } catch (e) { /* 취소 */ }
      try { an.cancel(); } catch (e) { /* 이미 끝남 */ }
    }
    /* 얇고 납작한 종이 조각 몇 장이 더미에서 집 자리로 톡 떨어진다 */
    function drop(kind, x0, y0, x1, y1, n = 3) {
      const [w, h] = PIECE[kind];
      for (let i = 0; i < n; i++) {
        const g = T.el('g', {}, T.world); g.style.pointerEvents = 'none';
        T.el('image', { href: `../../assets/v3w/tp_chip_${kind}.webp`, x: -w / 2, y: -h / 2, width: w, height: h }, g);
        const tx = x1 + (i - (n - 1) / 2) * 38, ty = y1 + (i % 2) * 8, mx = (x0 + tx) / 2, my = Math.min(y0, ty) - 90;
        const rot = (i % 2 ? 1 : -1) * (14 + i * 6);
        g.style.transformBox = 'fill-box'; g.style.transformOrigin = 'center';
        const an = g.animate([
          { transform: `translate(${x0}px,${y0}px) rotate(0deg) scale(1)`, offset: 0 },
          { transform: `translate(${mx}px,${my}px) rotate(${rot}deg) scale(1)`, offset: .5 },
          { transform: `translate(${tx}px,${ty}px) rotate(${rot / 3}deg) scale(1)`, offset: .86 },
          { transform: `translate(${tx}px,${ty}px) rotate(${rot / 3}deg) scale(1.3,.8)`, offset: .93 },
          { transform: `translate(${tx}px,${ty}px) rotate(${rot / 3}deg) scale(1)`, opacity: 1, offset: 1 }], { duration: 520 + i * 70, delay: i * 90, easing: 'ease-in', fill: 'forwards' });
        an.finished.then(() => g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }).finished).then(() => g.remove()).catch(() => g.remove());
      }
    }
    async function build({ label, bgKey, pigKey, pigH, playH, pileKey, pileH, houseKey, kind, stageAt, taps, play, line, done, tick, tease, arrive, after }) {
      // 돼지·더미는 왼쪽, 집은 오른쪽 땅 위(세로도 같은 자리, 2026-12-08: 예전 세로는 집을 가운데 위로·돼지와 더미를 집 앞으로 모아 벽돌이 돼지 뒤 왼쪽 위로 날아갔다)
      const L = { pigX: 160, pigY: GROUND, pigS: 1, pileX: 385, pileY: 490, houseX: 700, houseY: GROUND, houseH: 390 };
      const SPOT = [L.houseX - 80, L.houseX + 80];   // 조각이 떨어져 쌓이는 집 자리(가운데 ±38 의 조각 셋)
      await T.sceneCard(label, () => { bg(bgKey); snap0([[40, 470]]); });   // 세로: 돼지와 더미부터
      const stages = await mkStages(kind, L.houseX, L.houseH, L.houseY);
      const house = sprite(houseKey, L.houseX, L.houseH, L.houseY); house.show(false); house.pos.style.pointerEvents = 'none';
      const pig = sprite(pigKey, L.pigX, pigH * L.pigS, L.pigY);
      if (kind !== 'brick') pig.face('right');   // 첫째·둘째 망치질 그림은 왼쪽을 봐서 집(오른쪽)을 등졌다 — 집 쪽으로 뒤집음(2026-10-31 사용자)
      const pile = grow(sprite(pileKey, L.pileX, pileH, L.pileY));
      await look([pig, pile], null, 200);
      if (arrive) await more(arrive); // 장면 잇기(읽어 주기 대사)
      see([pig, pile], [SPOT]);
      await say(line);
      let cur = null; // 지금 보이는 단계 그림
      const target = [L.houseX, L.houseY - L.houseH * .25];
      const step = async i => {
        const mat = MAT[kind] || []; if (mat.length) sfx(mat[(i - 1) % mat.length], .7); else if (tick === 'chop') sfx('chop');
        sfx(i <= 8 ? 'marimba_' + i : 'marimba_note', .45); // 쌓을 때마다 한 음씩 올라간다
        const said = NUM[i - 1] ? Narrator.speak(NUM[i - 1]).catch(() => { /* 소리 실패는 무시 */ }) : null; // 하나, 둘, 셋… (끝까지 듣고 나서야 다음 톡을 받는다)
        pig.hop(26, 300); pile.wiggle(6, 300);
        popV(L.pileX, 330, NUM[i - 1] || '톡');
        drop(kind, L.pileX, L.pileY - pileH * .5, target[0], target[1]);
        const last = i === taps, sIdx = stageAt[i];
        if (!stages.length) { // 단계 그림이 없으면 예전처럼 완성 그림만 올라온다
          if (last) { await sleep(300); await reveal(house); cur = house; }
          else await sleep(380);
        } else {
          await sleep(300);
          if (sIdx) { const s = stages[sIdx - 1]; await reveal(s); if (cur && cur !== s) cur.show(false); cur = s; s.hop(7, 200); }
          else if (cur) cur.wiggle(2.5, 280); // 망치질만 하는 차례
          else await sleep(200);
          if (last) {
            await sleep(180); await reveal(house); if (cur) cur.show(false); cur = house; house.hop(8, 240);
          }
        }
        if (said) await Promise.race([said, sleep(2500)]); // 숫자 목소리가 끝나기 전에는 다음 톡이 안 받아진다 (2026-10-28, 사자와 생쥐 그물 세기와 같은 방식)
      };
      const PILE_PROMPT = '쌓을 것을 톡톡 눌러요.';
      /* 세로(2026-12-09 재점검): 누를 때는 더미와 집 자리가 우선이라 짓는 돼지(왼쪽 끝)가 화면 밖이다. 첫 번째로 누른 뒤 '하나' 가 끝나면 짓는 돼지를 한 번 비춘다(놀리는 형들이 오는 벽돌 집은 그때 셋째를 비춘다) */
      const showBuilder = async () => { await see([pig, pile], null, 800); pig.hop(22, 300); await sleep(650); };
      let bros = [];   // 놀리러 왔다 나가는 형들(나가는 중에는 시점 계산에서 뺀다)
      for (let i = 1; i <= taps; i++) {
        await see([pile, SPOT], [pig], i === 1 ? 900 : 700, { skip: bros });   // 세로: 누르는 더미와 조각이 쌓이는 집 자리가 함께(옮길 때만 기다린다, 형들이 놀린 뒤 등)
        await T.tap(pile.pos, { prompt: PILE_PROMPT });
        await step(i);
        if (i === 1 && !tease && taps > 1 && P()) await showBuilder();
        if (tease && i === tease.at) {   // 2026-11-02 싱크: "형들이 놀렸어요" 때 형 둘이 오른쪽에서 들어와 놀리고 나간다(짓는 집 뒤쪽 땅)
          const bx = [845, 925], by = L.pigY - 60;
          bros = [['pig1_play', 245], ['pig2_play', 214]].map(([k, h], j) => {
            const b = sprite(k, 1300 + j * 120, h * L.pigS * .8, by); b.face('left'); b.pos.style.pointerEvents = 'none';
            const back = stages[0] || house; back.pos.parentNode.insertBefore(b.pos, back.pos); return b;
          });
          bros.forEach((b, j) => b.move(bx[j], by, 900));
          see(bros.map((b, j) => at(b, bx[j])), [house], 900, { skip: bros });   // 세로: 놀리러 온 형들 쪽으로, 뒤에 '그래도 셋째는' 때 셋째와 더미로
          teaseThen(() => see([pig, pile], null, 1100), 6400);
          await sleep(P() ? 950 : 700);   // 세로: 형들이 다 들어와 선 뒤에 말한다(2026-12-09 재점검: 들어오는 중이라 화면 끝에 걸려 있었다). 가로는 예전 그대로
          bros.forEach((b, j) => setTimeout(() => b.hop(20, 300), j * 150));
          await say(tease.line);
          bros.forEach((b, j) => b.move(1350 + j * 120, by, 1000));
          setTimeout(() => bros.forEach(b => b.pos.remove()), 1100);
        }
      }
      pile.show(false);
      pig.face('left'); pig.set(play, playH * L.pigS); await look([house]);
      sfx('level_win', .6); T.confetti();
      later(2300, () => see([pig], [house], 1200));   // 세로: 다 지은 집 → '○○는 피리를/바이올린을…' 때 노는 돼지
      await say(done);
      // 진짜 악기 소리 (2026-10-28): 첫째 피리, 둘째 바이올린, 셋째 북. 못 불러오면 합성음으로 대신
      if (!sfx(kind === 'straw' ? 'pig_flute' : kind === 'wood' ? 'pig_violin' : 'drum', .5)) tune(tick === 'chop' ? [392, 440, 494, 523] : [523, 494, 440, 392]);
      pig.hop(40, 500);
      await sleep(700);
      if (after) { see([pig], [house], 900, { talk: 1.15 }); pig.hop(24, 300); await more(after); } // 다 지은 뒤 인물 대사(읽어 주기 대사). 세로: 셋째가 말할 때 살짝 당겨서
    }
    await build({ label: '짚으로 만든 집', bgKey: 'strawlot', pigKey: 'pig1_build', pigH: 245, playH: 245, pileKey: 'straw', pileH: 95, houseKey: 'house_straw', kind: 'straw',
      stageAt: { 1: 1, 2: 2, 3: 3 }, taps: 3, play: 'pig1_play', tick: 'pop', arrive: '가게를 떠난 첫째가 집 지을 터에 도착했어요.',
      line: '첫째는 짚으로 집을 짓기로 했어요. 짚을 톡톡톡 쌓아요!', done: '뚝딱! 짚으로 만든 집이 완성됐어요. 첫째는 피리를 불며 놀았어요.' });
    await build({ label: '둘째의 나무 집', bgKey: 'woodlot', pigKey: 'pig2_build', pigH: 230, playH: 214, pileKey: 'wood', pileH: 100, houseKey: 'house_wood', kind: 'wood',
      stageAt: { 1: 1, 3: 2, 5: 3 }, taps: 5, play: 'pig2_play', tick: 'chop', arrive: '그동안 둘째도 자기 집 지을 터에 도착했어요.',
      line: '둘째는 나무로 집을 짓기로 했어요. 망치로 톡톡톡톡톡!', done: '쿵쾅쿵쾅! 나무 집이 완성됐어요. 둘째는 바이올린을 켜며 놀았어요.' });
    await build({ label: '셋째의 벽돌 집', bgKey: 'bricklot', pigKey: 'pig3_build', pigH: 215, playH: 215, pileKey: 'bricks', pileH: 140, houseKey: 'house_brick', kind: 'brick',
      stageAt: { 3: 1, 6: 2, 9: 3 }, taps: 10, play: 'pig3_play', tick: 'thud', arrive: '셋째도 자기 집 지을 터로 벽돌을 날랐어요.', after: '"튼튼하게 짓는 게 제일 중요해!" 셋째는 씩씩하게 말했어요.',
      tease: { at: 5, line: '형들이 놀렸어요. "아직도 해? 우리랑 놀자!" 그래도 셋째는 천천히 벽돌을 쌓았어요.' },
      line: '셋째는 벽돌로 집을 짓기로 했어요. 벽돌은 무거워서 열 장을 천천히 쌓아요.', done: '벽돌을 열 장 다 쌓았어요. 튼튼한 벽돌 집이 완성됐어요!' });

    /* 6~7. 늑대가 후~ */
    async function blow({ label, bgKey, houseKey, ruinKey, cutKey, lines, pigKeys, arrive, stopX }) {
      // 세로도 가로와 같은 자리·크기(2026-12-08: 예전 세로는 집 640·420·310, 늑대 560·548·170 으로 집 앞에 겹쳤다)
      const hx = 700, hy = GROUND, houseH = 390, pigH = 215;
      const FRONT = [hx - 130, hx + 20];   // 집 앞쪽 절반(문): 늑대와 함께 보일 몫
      await T.sceneCard(label, () => { bg(bgKey); snap0([[500, 900]]); });   // 세로: 집부터
      const house = sprite(houseKey, hx, houseH, hy);
      const pg = pigKeys.map((k, i) => sprite(k, hx - 70 + i * 140, pigH, hy));
      pg.forEach(p => { p.show(false); p.pos.style.pointerEvents = 'none'; }); // 숨은 돼지가 집 누름을 가로막지 않게
      const wy = GROUND, wx = 330, wh = 230;
      const wolf = sprite('wolf_sniff', -160, wh, wy); wolf.face('right');
      await look([house], null, 200);
      if (arrive) await more(arrive); // 장면 잇기(읽어 주기 대사): 돼지는 집 안에 숨어 있다
      wolf.move(wx, wy, 1300); see([at(wolf, wx), FRONT], null, 1300, { skip: [wolf] }); await sleep(700);   // 세로: 늑대가 오는 쪽으로, 집 문과 함께
      sfx('tiptoe_pizz', .6); // 늑대가 살금살금
      await wolf.wiggle(5, 500);
      await say(lines[0]);
      await say(lines[1]);
      wolf.set('wolf_puff', wh);
      /* 세로: 늑대가 집을 부는 동안은 늑대와 집(문까지)이 함께 — 폰 412 폭에서는 늑대 꼬리 끝이 조금 걸리는 대신 집이 문까지 6할 넘게 보인다 */
      see([[wx - 70, hx + 52]], [wolf, house], 700);
      let n = 0;
      await T.mash(house.pos, { count: 3, prompt: '손가락으로 톡톡 눌러서 늑대와 같이 후~ 불어요.', onStep: i => {
        n = i; sfx('blow'); popV(wx + 130, 300, '후~!'); house.wiggle(5 + i * 4, 450); wolf.hop(10, 300);
      } });
      sfx('fall_crash', .8); T.shake(); // 와르르 (놀라지 않게 만화 소리로)
      house.set(ruinKey, houseH * .7);
      pg.forEach(p => { p.show(true); p.hop(30, 350); });
      if (pg.length > 1) see(pg, [wolf], 700); else see([wolf, pg[0]], null, 700);   // 세로: 날아간 집에서 드러난 돼지(짚 집은 늑대와 함께)
      await say(lines[2]);
      await T.cutImage([{ src: U(cutKey), hold: 2600 }]);
      /* stopX: 집에서 뛰어나와 그 자리에 멈춘다(어디로 갈지는 다음 장면에서 아이가 고른 뒤, 2026-11-24 흐름 수정) */
      pg.forEach((p, i) => { p.set(pigKeys[i].replace('base', 'flee')); p.move(stopX ? stopX + i * 130 : 1200, hy, stopX ? 700 + i * 120 : 1100 + i * 150); });
      /* 세로: 나무 집은 뛰어나와 멈춘 두 형을(늑대가 반만 걸리지 않게 살짝 당겨서), 짚 집은 지금 화면(늑대·첫째) 그대로 두고 첫째가 화면 밖으로 달려 나간다 */
      if (stopX) see(pg.map((p, i) => at(p, stopX + i * 130)), null, 900, { skip: pg, talk: 1.15 });
      await sleep(900);
      if (stopX) pg.forEach((p, i) => setTimeout(() => p.hop(16, 280), i * 120));
      await say(lines[3]);
    }
    await blow({ label: '늑대와 짚으로 만든 집', bgKey: 'strawlot', houseKey: 'house_straw', ruinKey: 'house_straw_ruin', cutKey: 'cut_strawhat', pigKeys: ['pig1_base'], arrive: '첫째는 짚으로 만든 집에서 놀고 있었어요.',
      lines: ['그때 배고픈 늑대가 킁킁 냄새를 맡으며 왔어요. "아기 돼지야, 문 열어라!"', '첫째가 말했어요. "싫어요, 싫어요!" 늑대가 말했어요. "그럼 후~ 불어서 날려 버릴 테야!"',
        '짚으로 만든 집이 훨훨 날아가 버렸어요!', '첫째는 둘째네 집으로 달려갔어요.'] });
    await blow({ label: '늑대와 나무 집', bgKey: 'woodlot', houseKey: 'house_wood', ruinKey: 'house_wood_ruin', cutKey: 'cut_planks', pigKeys: ['pig1_base', 'pig2_base'], arrive: '첫째가 나무 집 안으로 후다닥 들어갔어요.',
      lines: ['늑대가 나무 집에도 왔어요. "아기 돼지야, 문 열어라!"', '첫째와 둘째가 말했어요. "싫어요, 싫어요!" 늑대가 말했어요. "그럼 후~ 후~ 불어 주지!"',
        '나무 집이 와르르 무너졌어요!', '두 형이 무너지는 집에서 뛰어나왔어요!'], stopX: 760 });

    /* 8. 어느 집으로? */
    await T.sceneCard('어느 집으로?', () => { bg('field'); snap0([500]); });
    sfx('question', .6);
    /* 세 집은 같은 높이 (벽돌만 튼튼해 보이게 키우지 않는다). 세로 전용 줄(셋을 한 화면에서 견주어야 하므로 남김, 2026-12-08 크기 키움):
       보이는 폭에 맞춰 간격 31%, 벽돌 집 폭이 간격보다 조금 작게(폰 412 높이 약 130, 예전 76). 달려온 두 형도 같은 비율(150/270)로 짚 집 앞에 */
    const small = portrait(), gap = small ? Math.round(T.viewWidth() * .31) : 300, ch = small ? Math.min(270, Math.round((gap - 12) / 1.1)) : 270;
    /* 2026-11-02 싱크: 날아간 짚 집·무너진 나무 집이 멀쩡히 서 있었다 → 무너진 그림(늑대 장면과 같은 0.7배) */
    const choiceA = grow(sprite('house_straw_ruin', 500 - gap, ch * .7, 470)), choiceB = grow(sprite('house_wood_ruin', 500, ch * .7, 470)), choiceC = grow(sprite('house_brick', 500 + gap, ch, 470));
    const rh = small ? Math.round(ch * 150 / 270) : 150, rx = small ? [500 - gap - 20, 500 - gap + 40] : [60, 150];
    const runners = [sprite('pig1_flee', rx[0], rh, 540), sprite('pig2_flee', rx[1], rh, 540)];
    runners.forEach(r => { r.pos.style.pointerEvents = 'none'; });   // 앞에 선 두 형이 집 고르기를 가로막지 않게
    await look([500], null, 200);
    const pick = await T.ask('두 형은 숨이 차서 헉헉! 어느 집으로 가야 할까요?', () => T.choose([{ el: choiceA.pos }, { el: choiceB.pos }, { el: choiceC.pos, ok: true }],
      { prompt: '가장 튼튼한 집을 골라 봐요!', where: '짚은 너무 가벼워요. 다시 골라 봐요.', who: '벽돌 집이 가장 튼튼해요!' }));
    /* 아이가 벽돌 집을 고른 뒤에야 두 형이 막내네로 달려간다(2026-11-24 흐름 수정: 고르기 전에 '막내네로 달려갔어요'가 먼저 나오던 것) */
    choiceC.hop(20, 400); sfx('ding');
    await Promise.all([say('아기 돼지 둘은 막내네 집으로 달려갔어요.'), ...runners.map((r, i) => r.move(choiceC.x - 30 + i * 40, 540, 1400 + i * 200))]);
    await more('셋째가 문을 활짝 열어 주었어요. 형들은 후다닥 뛰어 들어갔지요.');
    await say('맞아요! 가장 튼튼한 벽돌 집이에요. 삼 형제는 문을 꼭 닫았어요.');

    /* 9. 집 안, 그리고 늑대 */
    await T.sceneCard('벽돌 집 안', () => { bg('brick_in'); snap0([[220, 660]]); });
    sfx('latch_click', .7); // 빗장 철컥
    const inside = [sprite('pig1_base', 300, 210), sprite('pig2_base', 440, 210), sprite('pig3_base', 580, 210)];
    await look(inside, null, 200);
    await say('삼 형제는 모두 모였어요.');   // 하나·둘·셋 세기는 뺌(2026-10-31 사용자)
    inside.forEach(p => p.hop(24));
    see(inside, null, 800, { talk: 1.1 });   // 세로: 셋이 함께 말하는 대목은 다 들어오면 살짝 당겨서
    await say('"셋이서 함께라서 무섭지 않아!"');
    const WALL = [420, 690], DOOR = [420, 600];   // 벽돌 집 앞(누르는 벽), 그중 문 쪽
    await T.sceneCard('쿵쿵쿵!', () => { bg('brick_out'); snap0([[144, 316]], [WALL]); });   // 세로: 늑대와 벽돌 집 문(예전 세로는 가운데 450 이라 늑대가 63%만 보였다)
    const wolf2 = sprite('wolf_puff', 230, 210);
    wolf2.face('right');
    const wall = hit(420, 190, 270, 290);
    await look([wolf2], [WALL], 200);
    await more('삼 형제가 숨은 벽돌 집 밖에서 발소리가 났어요.');
    sfx('knock', .7);
    see([wolf2], [WALL], 900, { talk: 1.12 });   // 늑대가 말할 때 살짝 당겨서
    await say('늑대가 벽돌 집에 왔어요. "아기 돼지야, 문 열어라!"');
    see([wolf2, DOOR], null, 900);   // 집 안 돼지들의 대답과 늑대: 늑대와 문
    await say('"싫어요, 싫어요!" "그럼 후~ 후~ 불어 주지!"');
    await more('늑대는 볼을 빵빵하게 부풀렸어요. 후우~!');
    await askSteps('벽돌 집을 톡 눌러 봐요. 늑대가 몇 번 부는지 함께 세어요!', wall, 8, '벽돌 집을 톡 눌러 봐요.', i => {
      sfx(i <= 8 ? 'marimba_' + i : 'marimba_note', .6); popV(400, 300, NUM[i - 1]); wolf2.hop(12, 300); // 센 만큼 한 음씩
    });
    await say('후~ 후~ 여덟 번이나 불었지만 벽돌 집은 끄떡없어요!');
    wolf2.set('wolf_tired', 230); sfx('sad_trombone', .6); // 늑대가 지쳐서 풀썩
    await T.cutImage([{ src: U('cut_tired'), hold: 2600 }]);
    see([wolf2], [WALL], 800, { talk: 1.12 });   // 세로: 주저앉은 늑대가 주인공인 대목
    await say('늑대는 숨이 차서 털썩 주저앉았어요.');
    wolf2.wiggle(4, 600);
    await more('"흥, 그럼 다른 수를 써야지!" 늑대는 눈을 데굴데굴 굴렸어요.');

    /* 10. 굴뚝 */
    sfx('tiptoe_pizz', .6);
    await Promise.all([T.cutImage([{ src: U('cut_crawl'), hold: 2600 }]), say('늑대는 지붕으로 살금살금 올라갔어요. 굴뚝으로 몰래 들어가려고요.')]);   // 2026-11-02 싱크: 컷이 대사 동안
    const FIRE = [440, 560];   // 벽난로 불(누르는 곳) 가운데
    await T.sceneCard('보글보글', () => { bg('chimney'); snap0([[83, 417], FIRE]); });   // 세로: 삼 형제와 벽난로 불이 함께
    const fh = H(100), fire = hit(425, 340 - fh / 2, 150, fh); // 2026-10-20 새 배경: 벽난로 불이 무대 y≈345 (옛 그림은 바닥 근처였다). 누르는 높이는 화면 86px 이상
    const glow = fireGlow(T);
    /* 굴뚝 장면에 배경만 덩그러니 → 삼 형제가 불 옆에서 지켜보다 늑대가 내려올 때 덜덜(2026-10-31 사용자). 세로도 같은 자리·크기(예전 세로는 불 옆으로 모으고 125 로 줄였다) */
    const huddle = [150, 250, 350].map((x, i) => {
      const p = sprite(['pig1_base', 'pig2_base', 'pig3_base'][i], x, 175, 520); p.pos.style.pointerEvents = 'none'; return p;
    });
    const shiver = () => { const id = setInterval(() => huddle.forEach((p, i) => setTimeout(() => p.wiggle(4, 160), i * 50)), 200); popV(250, 300, '덜덜'); return () => clearInterval(id); };
    see([...huddle, FIRE], null, 0);
    huddle.forEach((p, i) => setTimeout(() => p.hop(14, 260), i * 90)); // 귀를 쫑긋
    await more('지붕에서 바스락바스락 소리가 났어요. 삼 형제는 귀를 쫑긋 세웠지요.');
    await more('집 안의 삼 형제는 굴뚝 아래에 솥을 놓았어요.');
    amb('pot_boil', { vol: .25, dur: 4 }); // 솥 보글보글
    await say('아기 돼지들은 큰 솥에 물을 팔팔 끓였어요.');
    await askSteps('불을 톡 눌러 봐요. 물이 보글보글 끓어요.', fire, 5, '불을 톡 눌러 봐요.', i => {
      const p = i / 5;
      glow.setAttribute('rx', 18 + 62 * p); glow.setAttribute('ry', 14 + 40 * p); glow.setAttribute('opacity', .15 + .5 * p);
      popV(500 + (Math.random() - .5) * 100, 250, '보글');
    });
    sfx('drumroll_crash', .6); // 늑대가 내려오기 전
    const stopShiver = shiver();
    /* 2026-11-02 싱크: 컷이 대사 앞뒤에 따로 떠서 "쑥 내려왔어요"·"앗, 뜨거워!"·"굴뚝으로 휙!" 동안 늑대가 없었다 → 컷마다 그 대사와 함께 */
    await Promise.all([say('보글보글 물이 끓어요! 그때 굴뚝에서 늑대가 쑥 내려왔어요.'), sleep(1500).then(() => T.cutImage([{ src: U('cut_chimney'), hold: 2600 }]))]);   // 녹음 한 줄: '그때' 즈음 컷
    stopShiver();
    /* 풍덩 컷 동안 '엉덩이가 솥에 닿았어요'(읽어 주기 장면 잇기 대사)와 "앗, 뜨거워!" — 컷이 말보다 먼저 닫히지 않게 길게 */
    let bump = null;
    await T.cutImage([{ src: U('cut_splash'), hold: 4800, sfx: 'splash' }], { onShow: () => { bump = more('늑대 엉덩이가 뜨거운 솥에 닿았어요.').then(() => { sfx('comic_brass', .6); return say('"앗, 뜨거워!"'); }); } });
    if (bump) await bump;
    await Promise.all([T.cutImage([{ src: U('cut_launch'), hold: 2600, sfx: 'zip_away' }]), say('늑대는 굴뚝으로 휙! 날아가서 멀리멀리 도망쳤어요. 다시는 오지 않았어요.')]);

    /* 11. 벽돌 마을 */
    await T.sceneCard('벽돌 마을', () => { bg('sunset'); snap0([[327, 673]]); });   // 세로: 첫 집과 그 앞 삼 형제
    const hx = [500, 200, 800], vh = 270;   // 세로도 가로 자리·크기(예전 세로 230·770·230 은 배경 마을과 어긋났다)
    const hs = hx.map(x => sprite('house_brick', x, vh));
    const vOk = await stageArt('brick');
    const vstages = hx.map(x => vOk ? [1, 2, 3].map(i => { const s = sprite(`tp2_brick_s${i}`, x, vh); s.show(false); s.pos.style.pointerEvents = 'none'; return s; }) : []);
    hs[1].show(false); hs[2].show(false);
    const band = [sprite('pig1_base', 380, 140, 548), sprite('pig2_base', 500, 140, 548), sprite('pig3_base', 620, 140, 548)];
    band.forEach(b => { b.pos.style.pointerEvents = 'none'; }); // 앞에 선 돼지가 집 누름을 가로막지 않게
    await look(band, [hs[0]], 200);
    await more('늑대가 떠난 뒤, 삼 형제는 집 밖으로 나왔어요.');
    await say('이제 늑대는 오지 않아요. 아기 돼지들은 벽돌 집을 더 지었어요.');
    await more('첫째도 둘째도 영차영차, 이번엔 벽돌을 한 장씩 차곡차곡 쌓았지요.');
    popV(500, 240, NUM[0]);
    for (let i = 1; i < 3; i++) {
      await look([hs[i - 1], band[i - 1]]);   // 세로: 누를 집과 그 앞 돼지(반만 걸리지 않게)
      await T.tap(hs[i - 1].pos, { prompt: '집을 톡 눌러서 새 집을 지어요.' });
      sfx('pop_appear', .6); band.forEach((b, j) => setTimeout(() => b.hop(24, 300), j * 100)); await look([hs[i], band[i]]);   // 세로: 새로 짓는 집과 벽돌을 나르는 돼지
      drop('brick', band[i].x, 480, hs[i].x, GROUND - vh * .25, 4);
      let prev = null; await sleep(300);
      for (const s of vstages[i]) { await reveal(s, 260); if (prev) prev.show(false); prev = s; }
      await reveal(hs[i], 300); if (prev) prev.show(false); hs[i].hop(8, 240); popV(hs[i].x, 240, NUM[i]); sfx('marimba_' + (i + 1), .6);
    }
    await look([hs[1]], null, 700);   // 세로: 세 채가 한 화면에 안 들어가므로 왼쪽 집부터 오른쪽 집까지 천천히 훑는다
    later(300, () => see([hs[2]], null, 2600));
    await say('하나, 둘, 셋! 튼튼한 벽돌 집이 세 채가 되었어요.');
    see(band, null, 1000, { talk: 1.12 });   // 함께 연주하는 삼 형제
    band.forEach((b, i) => b.set(['pig1_play', 'pig2_play', 'pig3_play'][i], 150));
    T.confetti();
    // 진짜 악기 연주 (2026-10-28): 피리·바이올린·북이 함께 6.4초. 못 불러오면 합성음 4번
    /* 끝 음악은 마지막 말까지 이어서(2026-10-31 사용자: 곧 꺼지고 '뿌~' 나팔이 남) — 긴 판(약 22초)이 없으면 옛 6.4초 */
    let bandMusic = null; try { bandMusic = AudioFX.music('pigs_band_long', { vol: .45, fade: 2 }) || AudioFX.music('pigs_band', { vol: .5, dur: 6.4, fade: .8 }); } catch (e) { bandMusic = null; }
    for (let r = 0; r < (bandMusic ? 10 : 4); r++) { if (!bandMusic) tune([392, 523, 440, 587]); band.forEach((b, i) => setTimeout(() => b.hop(28, 350), i * 150)); await sleep(bandMusic ? 640 : 900); }
    await Promise.all([T.cutImage([{ src: U('cut_village'), hold: 2600 }]), more('저녁 해가 뉘엿뉘엿, 굴뚝에서는 연기가 모락모락 피어올랐어요.')]);   // 2026-11-02 싱크: 마을 컷이 대사 동안
    await say('삼 형제는 튼튼한 집에서 오래오래 행복하게 살았어요.');
    stopAmb(.8); BGK.off(1.5);
    return '튼튼한 집은 하나씩 정성껏 쌓아서 만들어요!';
  }

  Tale.mount({ title: '아기 돼지 삼형제', subtitle: '튼튼한 집은 어떤 집일까요?', read: true, run: T => run(Tale.api) });
})();
