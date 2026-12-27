/* 흥부와 놀부 — 목업. 착한 흥부가 다친 제비를 돌봐 주고 박 속에서 복을 얻고, 욕심쟁이 놀부는 소동을 겪은 뒤 흥부와 나눠 사이좋게 살아요.
   조작은 모두 톡 · 톡톡톡(세기). 쓱·꾹·자유 놀이 없음. */
(() => {
  const NF = new Set(['gourd', 'gourd_open', 'rice', 'treasure', 'seed', 'vine']); // 얼굴 없는 새 그림(파일 이름 끝에 nf)
  const G2 = { gourd: 'gourd2_closed', gourd_open: 'gourd2_open', vine: 'gourd2_vine' }; // 새 박 그림
  const U = n => `../../assets/v3w/hb_${G2[n] || n}${!G2[n] && NF.has(n) ? 'nf' : ''}.webp`;
  const AR = {
    heung_hello: .6212, heung_rice: .581, heung_catch: .4806, heung_wrap: .7073, heung_plant: .8343, heung_saw: .9954, heung_glad: .8316,
    hwife: .4429, hwife_joy: .4573, nol_proud: .5551, nol_shake: .8046, nol_wrap: .9382, nol_saw: 1.0143, nol_ouch: .6929, nol_mud: .961,
    nol_shy: .6321, nwife: .7027, nwife_smile: .7335, swallow_fly: 1.1971, swallow_hurt: 1.136, swallow_band: 1.2842, swallow_seed: 1.2057,
    chicks: 1.2811, chicks2: 1.2667, chick_fall: 1.2373, gourd: .5963, gourd_open: 1.0704, rice: .9294, treasure: 1.2652, seed: .9284, vine: .5342,
    /* 층 소품(VISUAL_PLAN §3~§6, 2026-10-23) */
    layer_blossom_branch: 1.0133, layer_petal: .7417, layer_grass_front: 1.1683, layer_rapeseed: .8683, layer_pine_branch: 1.0967, layer_jars: 1.5929,
    layer_persimmon_branch: 1.0367, layer_leaf_sil: .9583, layer_tree_sil: .98, layer_reeds_sil: 1.2517, layer_grass_sil: 1.085, layer_vine_sil: 2.2785,
  };
  /* 2026-10-23 화려한 재기획(VISUAL_PLAN.md): 장면 키(읽어 주기 set:<키> 포함)는 그대로, 그림만 v2·라이트박스. 둥지·부엌문·초가·대문·기와집 자리는 원본과 같다(겹쳐 확인) */
  /* 2026-10-23 사용자 결정: 처마(eaves)·가을 하늘(sky_autumn 라이트박스)은 옛 그림으로 되돌림(유채·실루엣·빛 점·어둠 막·단풍잎 낙하도 뺌) */
  const BGS = { sky_spring: 'sky_spring_v2', nolkitchen: 'nolkitchen_v3', yard: 'yard_v3b', nol_eaves: 'nol_eaves_v2', nolyard: 'nolyard_v2', giwa: 'giwa_v2' };
  const BG = { x: -40, y: -24, w: 1080, h: 1080 * 992 / 1760 };
  const GROUND = 500;
  /* 처마 둥지(2026-11-07 iPad 제보: 둥지가 배경 둥지 왼쪽에 하나 더 떠 보였다): 배경 hb_bg_eaves 에 그려진 둥지(가로 56~68%, 세로 8~21% → 무대 x 568~696, y 27~104)
     위에 그대로 덮는다. 배경은 세로 화면에서도 좁혀지지 않으므로 둥지는 fx·K 를 쓰지 않는 고정 무대 좌표다 */
  const NEST = { x: 632, y: 160, h: 128 }; // 아기 제비 머리(위 끝 y 32)가 무대 위 끝·가장자리 그늘에 잘리지 않게 내린다(2026-11-07 스토어 사진 검수: 가로에서 둥지 위가 잘려 보임). 둥지 그릇이 배경 둥지 아래쪽을 덮고 처마 밑에 매달린 채로 보인다
  const NUM = ['하나!', '둘!', '셋!'];

  async function run(T) {
    /* ---------- 배경 음악·새 효과음 (2026-11-21 ElevenLabs, sounds/CREDITS.md 'ElevenLabs') ----------
       초가 마을 봄 곡(el_heungbu_bgm: 가야금·해금·장구)이 시작 음악(intro_korean_happy) 뒤에 깔려 끝까지 되풀이한다. 대금 동안 비켜 주고 끝 음악에서 끈다.
       내레이션 동안 엔진이 낮추고(DUCK), 읽어 주기는 더 작게. 다른 음악(클래식·대금·노래) 동안은 dip 으로 비켜 주고, 끝 음악에서 끈다 */
    const bgmRd = () => { try { return !!T.reading(); } catch (e) { return false; } };
    try { AudioFX.preloadMusic(['el_heungbu_bgm']); AudioFX.preloadSfx(['el_gourd_saw', 'el_swallow_chirp']); } catch (e) { /* 무시 */ }
    const BGM_VOL = () => (bgmRd() ? 0.21 : 0.26);
    let bgmTok = 0, bgmName = '', bgmDone = false, introDone = false;
    const bgm = (n = 'el_heungbu_bgm') => { if (bgmDone) return; try { bgmName = n; const tok = ++bgmTok; let k = 0; // 아직 못 불러왔으면 1초마다 다시(최대 12번)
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
    const { sleep, say } = T;
    if (T.fx) T.fx.style.pointerEvents = 'none'; // 효과 글자(pop)가 누르는 대상을 덮어 누름을 가로채지 않게 (2026-10-22)
    const tr = T.tr;
    /* 세로 화면(2026-12-08 사용자 결정 '가로 자리 그대로 + 부드러운 시점 이동'): 예전에는 세로에서 전체를 0.82배로 줄이고 가운데(500)로 모아
       박 세 통이 흥부·놀부 몸에 겹쳤다. 이제 인물·소품은 가로와 같은 좌표·같은 크기(§4-1)에 두고, 세로에서 보이는 무대 폭(viewWidth: 폰 약 250~500,
       아이패드 약 390)만큼만 보이므로 사건이 바뀔 때마다 카메라를 그쪽으로 부드럽게 옮긴다(see 아래). fx·cl·K 는 가로 값 그대로 남긴 이름뿐이다 */
    const P = () => T.viewWidth() < 990, K = 1;
    const fx = x => x;
    const cl = (b, i, s) => b + i * s;
    const pan = () => T.camSnap(500, 280, 1);
    const QS = new URLSearchParams(location.search);
    /* 누르는 영역: 화면에서 짧은 변 86px 이상(무대 1단위가 화면 몇 px 인지 재서 키운다, §2) */
    const UPX = () => { try { const sv = T.world.ownerSVGElement, r = sv.getBoundingClientRect(); if (!r.width) return 1; return /meet/.test(sv.getAttribute('preserveAspectRatio') || '') ? Math.min(r.width / 1000, r.height / 560) : Math.max(r.width / 1000, r.height / 560); } catch (e) { return 1; } };
    const HM = n => Math.max(n, 86 / UPX());
    /* 세로 시점 see(꼭, 되도록, 시간, {skip}): '꼭'(인물·[왼, 오] 범위·x 숫자)이 모두 화면 안에 들어오게 하고 남는 폭은 '되도록' 쪽으로 기울인다.
       확대 1 그대로 옆으로만 옮긴다(전체 축소 없음). 다른 인물이 반만 걸리면 다 넣거나 다 빼도록 조금 민다(반 잘림 방지), 무대 끝에 막힐 때만 1.02~1.08 배.
       가로(meet)에서는 아무것도 하지 않는다(가로 모습 그대로). 이동 중인 인물은 도착 자리를 [왼, 오] 로 넘긴다.
       읽어 주기에서 화면이 꺼져 있거나 장면을 순식간에 놓는 중이면 바로 옮긴다(기다리지 않음). 본보기: 구두장이와 요정 */
    const ACT = [];   // 이 장면의 인물(반 걸림 검사용). 소품은 넣지 않는다
    const PEOPLE = /^(heung|hwife|nol|nwife)/;
    const VPAD = 6;
    const spanOf = (it, other = false) => {
      if (Array.isArray(it)) return it;
      if (typeof it === 'number') return [it - 14, it + 14];
      if (it && it.pos && it.pos.isConnected && it.pos.style.display !== 'none' && (!other || +getComputedStyle(it.pos).opacity > .05)) { const hw = (it.w || 80) / 2; return [it.x - hw, it.x + hw]; }
      return null;
    };
    const union = list => list.map(it => spanOf(it)).filter(Boolean).reduce((u, s) => (u ? [Math.min(u[0], s[0]), Math.max(u[1], s[1])] : [s[0], s[1]]), null);
    let lastSee = null;
    function seeAt(must, want, o, z) {
      const W = T.viewWidth() / z, hw = W / 2, M = union(must);
      if (!M) return { c: 500, bad: false };
      const lo = Math.max(hw, M[1] - hw + VPAD), hi = Math.min(1000 - hw, M[0] + hw - VPAD);
      if (lo > hi) return { c: Math.min(Math.max((M[0] + M[1]) / 2, hw), 1000 - hw), bad: true };
      const U = want ? union([...must, ...want]) : M;
      let c = Math.min(Math.max((U[0] + U[1]) / 2, lo), hi);
      const others = ACT.filter(a => !must.includes(a) && !(o.skip || []).includes(a)).map(a => spanOf(a, true)).filter(Boolean);
      /* 반 걸림: 1단위 넘게 보이지만 9할 못 되게 보이는 인물. 9할 넘게 보이면(내민 손끝만 화면 끝에 닿음) 그대로 둔다 — 흥부 기와집처럼 둘이 504 폭보다 조금 넓을 때 손끝 때문에 듣는 사람을 통째로 빼지 않게 */
      const isPart = ([l, r], cc) => { const L = cc - hw, R = cc + hw, v = Math.max(0, Math.min(r, R) - Math.max(l, L)); return v > 1 && v < (r - l) * .9; };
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
      if (!P()) return Promise.resolve();
      const { c, z } = seeCZ(must, want, o);
      if (QS.get('camlog')) (window.__esCam = window.__esCam || []).push({ c: Math.round(c), z, W: Math.round(T.viewWidth()), must: union(must), want: want && union(want) });   // 검수용(?camlog=1)
      /* 앞 이동이 아직 도는 중이면 지금 보이는 자리에서 멈추고 거기서 이어 간다(엔진 camTo 는 마지막으로 끝난 자리에서 출발하므로 겹치면 화면이 튄다) */
      if (camBusy) { try { const cam = document.getElementById('cam'), m = new DOMMatrix(getComputedStyle(cam).transform); cam.getAnimations().forEach(a => a.cancel()); if (m.a > 0) T.camSnap((500 - m.e) / m.a, (280 - m.f) / m.a, m.a); } catch (e) { /* 무시 */ } }
      if (!dur || (T.reading() && (document.hidden || T.readInstant()))) { T.camSnap(c, 280, z); return Promise.resolve(); }
      camBusy++;
      return T.camTo(c, 280, z, dur).finally(() => { camBusy--; });
    };
    /* 화면을 돌리면: 세로가 되면 마지막 시점으로, 가로가 되면 무대 전체로 */
    try { matchMedia('(orientation: portrait)').addEventListener('change', () => setTimeout(() => { if (P()) { if (lastSee) { const v = seeCZ(...lastSee); T.camSnap(v.c, 280, v.z); } } else T.camSnap(500, 280, 1); }, 120)); } catch (e) { /* 무시 */ }
    const sfx = (n, v) => { try { return AudioFX.sfx(n, v); } catch (e) { return false; } }; // 소리 없이도 진행
    /* 효과음 (2026-10-28): 시간·장소 단서만 실제 소리, 나머지는 만화·악기 소리. 읽어 주기에서는 부드러운 배경 소리만(vol ≤ .2, dur ≤ 4) */
    const amb = (n, o) => { try { return AudioFX.ambient(n, o); } catch (e) { return null; } };
    /* 대금 한 소절(2026-10-29): 쓸쓸하거나 떠나보내는 순간에만. 놀이 .3, 읽기 ×0.8 */
    const daeg = () => { try { bgmDip(7); const o = { vol: T.reading() ? .24 : .3, loop: false, fadeIn: .3, dur: 6.5 }; if (!AudioFX.ambient('daegeum', o)) setTimeout(() => { try { AudioFX.ambient('daegeum', o); } catch (e) { /* 무시 */ } }, 900); } catch (e) { /* 무시 */ } };
    const stopAmb = f => { try { AudioFX.stopAmbient(f); } catch (e) { /* 무시 */ } };
    /* 맨 끝 축하 음악(2026-10-31 사용자 지시): 전래동화 끝 음악 finale_korean(9.5초, sounds/CREDITS.md). 내레이션이 읽히는 동안은 엔진이 자동으로 낮춘다(ambient 덕킹).
       끝 화면 전에 곡 끝(페이드)까지 기다린다. 읽어 주기도 같은 곡(화면을 꺼도 끝까지 재생) */
    let finaleEnd = 0;
    const finaleMusic = () => { try { bgmOff(1.5); const o = { vol: T.reading() ? .3 : .5, loop: false, fadeIn: .2, dur: 9.5 }; finaleEnd = Date.now() + 9500; if (!AudioFX.ambient('finale_korean', o)) setTimeout(() => { try { AudioFX.ambient('finale_korean', o); } catch (e) { /* 무시 */ } }, 900); } catch (e) { /* 무시 */ } };
    const finaleWait = () => (finaleEnd ? sleep(Math.max(0, Math.min(6000, finaleEnd - Date.now() - 600))) : Promise.resolve());
    try { AudioFX.preloadSfx(['finale_korean', 'intro_korean_happy', 'birds_chirp_1', 'birds_chirp_2', 'stomach_growl', 'comic_brass', 'bonk', 'marimba_1', 'marimba_2', 'marimba_3', 'whistle_down', 'thud', 'harp_gliss', 'coins_1', 'party_horn', 'sad_trombone', 'surprise_sting', 'fall_crash', 'splash', 'pow', 'ding', 'pop', 'crash', 'daegeum']); } catch (e) { /* 무시 */ }
    { const sc0 = T.sceneCard; if (sc0) T.sceneCard = function (...a) { stopAmb(.5); return sc0.apply(this, a); }; } // 장면이 바뀌면 배경 소리를 끈다
    const cut = (k, s = 'pop', hold = 2600) => { hold = Math.min(hold, 2600); return T.cutImage([{ src: U('cut_' + k), sfx: s, hold }], { hold }); };   /* 2026-10-29 컷 멈춤은 2.6초까지(3200~3600 → 2600) */
    const cutSay = async (k, s, line) => { const c = cut(k, s); await say(line); await c; }; /* 컷이 대사와 함께 보이게(컷이 끝난 뒤 대사가 나오던 것, 2026-11-02 싱크 점검) */

    /* 층 소품: 누름 없음. 중간 층은 T.bg(배우 뒤), 앞 가림 층은 T.fx(배우 위). (cx, y) = 가운데·발끝, top 이면 윗변 */
    const L = {};
    const still = () => T.reading() && T.readInstant();
    function layer(k, cx, y, h, { front = true, flip = false, top = false, name } = {}) {
      const w = h * AR['layer_' + k], g = T.el('g', { style: 'pointer-events:none' }, front ? T.fx : T.bg);
      if (flip) g.setAttribute('transform', `translate(${2 * cx},0) scale(-1,1)`);
      const inner = T.el('g', { filter: 'url(#pp)' }, g);
      T.el('image', { href: U('layer_' + k), x: cx - w / 2, y: top ? y : y - h, width: w, height: h, preserveAspectRatio: 'none' }, inner);
      inner.style.transformBox = 'fill-box'; inner.style.transformOrigin = top ? '50% 0%' : '50% 100%';
      if (name) L[name] = inner;
      return inner;
    }
    const sway = (g, deg, ms, delay = 0) => { if (!still()) g.animate([{ rotate: `${-deg}deg` }, { rotate: `${deg}deg` }, { rotate: `${-deg}deg` }], { duration: ms, delay, iterations: Infinity, easing: 'ease-in-out' }); return g; };
    const wig = (name, deg = 3, ms = 500) => { const g = L[name]; if (g && g.isConnected) g.animate([{ rotate: '0deg' }, { rotate: `${deg}deg` }, { rotate: `${-deg}deg` }, { rotate: '0deg' }], { duration: ms, composite: 'add' }); };
    /* 꽃잎·단풍잎 낙하(사인 곡선, 회전). 작아서 얼굴을 지나도 괜찮다 */
    function falling(k, n, h, { loop = true, x0 = 0, x1 = 1000 } = {}) {
      if (still()) return;
      for (let i = 0; i < n; i++) {
        const x = x0 + Math.random() * (x1 - x0), w = h * AR['layer_' + k], d = 6000 + Math.random() * 4000;
        const g = T.el('g', { style: 'pointer-events:none' }, T.fx);
        T.el('image', { href: U('layer_' + k), x: -w / 2, y: -h / 2, width: w, height: h }, g);
        const sx = (i % 2 ? 1 : -1) * (30 + Math.random() * 10);
        const a = g.animate([0, .25, .5, .75, 1].map((t, j) => ({ transform: `translate(${x + (j % 2 ? sx : 0) + t * 80}px, ${-40 + t * 640}px) rotate(${t * 360}deg)` })),
          { duration: d, delay: loop ? Math.random() * d : i * 150, iterations: loop ? Infinity : 1, easing: 'linear' });
        if (!loop) a.onfinish = () => g.remove();
      }
    }
    let spring2 = false;   // 6장(이듬해 봄): 제비가 지나가므로 벚꽃 가지를 더 위로
    function dress(key) {
      if (key === 'sky_spring') {
        const y = spring2 ? -60 : -24;
        /* 세로도 가로와 같은 자리(2026-12-08): 시점만 옮기므로 가장자리 소품도 가로 자리에 둔다 */
        sway(layer('blossom_branch', 80, y, 180, { top: true, name: 'blossomL' }), 1, 8000);
        sway(layer('blossom_branch', 920, y, 180, { top: true, flip: true }), 1, 8000, 2000);
        layer('grass_front', 60, 600, 90); layer('grass_front', 940, 600, 90, { flip: true });
        falling('petal', 8, 22);
      }
      if (key === 'nolkitchen') { layer('jars', 880, 520, 150, { front: false }); layer('pine_branch', 930, -24, 200, { top: true, name: 'pine' }); layer('grass_front', 40, 600, 90); }
      if (key === 'yard') { layer('persimmon_branch', 940, -24, 170, { top: true, name: 'persimmon' }); layer('grass_front', 40, 600, 90, { name: 'grassF' }); }
      if (key === 'nol_eaves') { layer('pine_branch', 60, -24, 200, { top: true, flip: true, name: 'pine' }); layer('jars', 120, 520, 150, { front: false }); }
      if (key === 'nolyard') { layer('pine_branch', 930, -24, 200, { top: true, name: 'pine' }); layer('grass_front', 40, 600, 90); }
      if (key === 'giwa') {
        layer('blossom_branch', 80, -24, 180, { top: true });
        layer('blossom_branch', 920, -24, 180, { top: true, flip: true });
        layer('grass_front', 40, 600, 90); layer('grass_front', 960, 600, 90, { flip: true });
        falling('petal', 6, 22);
      }
    }
    function scene(key, cx = 500) {
      T.clear(); L.lb = null; ACT.length = 0;
      L.bg = T.el('image', { href: U('bg_' + (BGS[key] || key)), x: BG.x, y: BG.y, width: BG.w, height: BG.h, preserveAspectRatio: 'none' }, T.bg);
      dress(key);
      pan(cx);
    }
    /* 2026-11-07 사용자 제보 '박타는데 낮에서 갑자기 노을진 오후가 돼': 첫 박을 탈 때 금빛 라이트박스 마당(yard_lb2b, 노을빛)으로 바꾸던 것을 없앤다.
       박 타기는 처음부터 끝까지 낮 마당 그대로. (읽어 주기에서는 놀부네 마당까지 흥부네 노을 마당으로 바뀌던 문제도 같이 없어진다) */
    /* 7장 놀부네 집이 무너진 뒤(2026-11-07 사용자 제보 '놀부집 무너졌는데 놀부집 그대로야'): 무너짐 컷이 떠 있는 동안 무대 배경을
       같은 구도의 무너진 놀부네 마당(hb_bg_nolyard_ruin)으로 바꾼다. 놀부·박·앞 층은 그대로. 컷이 걷혀도, 다음 장면으로 넘길 때도 무너진 집이 보인다 */
    function ruin() { if (L.bg && L.bg.isConnected) L.bg.setAttribute('href', U('bg_nolyard_ruin')); }
    /* 처마 둥지: 배경에 그려진 둥지에 딱 겹친다(NEST). 한 마리가 떨어지면 두 마리 둥지(chicks2: 같은 둥지·같은 아기 제비 크기, 왼쪽 자리가 빔. 둥지 그릇 폭·높이 차이 1% 안이라 같은 높이)로 바꾼다 */
    function nest() { const a = spr('chicks', 500, NEST.h / K, NEST.y); a.place(NEST.x, NEST.y); return a; }
    const nestDrop = a => { if (a) a.set('chicks2', a.h0); };
    const NEST_FALL = { x: NEST.x - 52, y: NEST.y - 18 };
    /* 놀부네 처마 둥지(2026-11-07 사용자 승인: 세로 화면에서 둥지가 화면 밖이라 아기 제비가 허공에서 떨어지던 것): 배경 hb_bg_nol_eaves_v2 에 그려진
       작은 빈 둥지(그림 x 1337~1417, y 337~390 → 무대 x 889, 아래 y 239). 배경은 세로에서도 좁혀지지 않으므로 놀부·아기 제비는 이 둥지 기준 고정 무대 좌표로
       움직이고(fx 안 씀), 세로 화면은 놀부가 둥지로 가는 동안 카메라를 오른쪽으로 옮겨 둥지·놀부·떨어진 제비가 함께 보이게 한다(가로는 그대로).
       아기 제비는 한 마리: 흔들기 전에는 둥지 안에 숨어 있다가 흔들면 나와 떨어지고, 둥지는 그림 그대로 비어 있다 */
    const NOL_NEST = { x: 889, shakeX: 781, chickX: 886, chickY: 250, landX: 880, landY: 480, wrapX: 861, wrapY: 430 };
    const nolNestCam = (ms = 700) => see([[NOL_NEST.shakeX - 133, 930]], null, ms); // 세로: 둥지 밑으로 가서 흔드는 놀부(nol_shake 폭 266)와 처마 둥지·떨어질 자리가 함께 보이게(가로는 그대로)
    /* 누르는 대상이 아닌 그림은 누름을 받지 않고(옆 그림이 가리지 않게), 대상은 live() 로 열며 짧은 변 90단위(휴대폰 세로에서도 80px 이상)로 넓힌다 (2026-10-22) */
    const live = (a, w = 90) => {
      w = HM(w); const hh = HM(Math.max(a.h || 0, 90));   /* 세로 휴대폰은 무대 1단위가 작아 90단위가 74px 이었다(2026-12-08) → 화면 86px 이상 */
      if (!a._hit) { a._hit = T.el('rect', { x: -w / 2, y: -hh, width: w, height: hh, fill: '#000', 'fill-opacity': 0 }, a.pos); a.pos.insertBefore(a._hit, a.pos.firstChild); }
      if (w > +a._hit.getAttribute('width')) { a._hit.setAttribute('width', w); a._hit.setAttribute('x', -w / 2); } /* 먼저 좁게 열린 대상도 더 넓게 다시 연다 */
      a.pos.style.pointerEvents = 'auto'; return a.pos;
    };
    /* 한 번 톡 누른 뒤 나머지 수는 저절로 이어서 센다 */
    const autoCount = async (n, step, gap = 600) => { for (let i = 1; i <= n; i++) { try { AudioFX.countBeat && AudioFX.countBeat(i); } catch (e) { /* 무시 */ } step(i); if (i < n) await sleep(gap); } };
    const latest = {}; // 배역마다 가장 최근에 만든 그림 배우(장면마다 새로 만든다)
    T.faceArt({ dok: '../../assets/v3w/hb_dok_face.webp' }); // 말풍선 얼굴(2026-11-22): 도깨비는 컷 그림뿐이라 컷에서 얼굴만 오린 그림
    T.faces({ heung: () => latest.heung, nol: () => latest.nol, nwife: () => latest.nwife }); // 말하는 인물 얼굴(세로 휴대폰 대사 상자). 도깨비는 컷 그림뿐이라 뺀다
    function spr(name, x, h, y = GROUND) {
      let im;
      const a = T.actor(T.world, fx(x), y, b => { im = T.el('image', { filter: 'url(#pp)', preserveAspectRatio: 'none' }, b); });
      latest[name.split('_')[0]] = a;
      if (PEOPLE.test(name)) ACT.push(a);   // 세로 시점의 반 걸림 검사 대상
      a.pos.style.pointerEvents = 'none';
      a.set = (n, hh = a.h0) => {
        a.h0 = hh; hh *= K; a.h = hh; const w = hh * AR[n]; a.w = w;
        im.setAttribute('href', U(n)); im.setAttribute('x', -w / 2); im.setAttribute('y', -hh);
        im.setAttribute('width', w); im.setAttribute('height', hh);
      };
      a.show = on => { a.pos.style.display = on ? '' : 'none'; };
      a.set(name, h);
      return a;
    }

    await Promise.race([Promise.all(['sky_spring', 'nolkitchen', 'eaves', 'yard', 'sky_autumn', 'nol_eaves', 'nolyard', 'nolyard_ruin', 'giwa']
      .map(k => T.preload(U('bg_' + (BGS[k] || k)))).concat(['rice', 'fall', 'bandage2', 'south', 'seedback', 'rice_pour2', 'house2', 'mud2', 'dokkaebi', 'collapse']
      .map(k => T.preload(U('cut_' + k))))), new Promise(r => setTimeout(r, 4000))]);

    /* ================= 읽어 주기 (docs/READ_MODE.md): 대본 read_script_el.json 의 동사 → 놀이판 연출을 감싼 얇은 함수 ================= */
    const READ_ACTS = (() => {
      let S = {}, gourds = [], sacks = [], seenSpring = false;
      const rI = () => T.readInstant();
      const nums = s => String(s).split(',').map(Number);
      const reset = () => { S = {}; gourds = []; sacks = []; };
      const CARD = { yard: '마당' };
      const CUT = { catch: ['fall', 'pop', 3200], rice: ['rice_pour2', 'pop', 3600], house: ['house2', 'pop', 3600], mud: ['mud2', 'splash', 3400], dok: ['dokkaebi', 'thud', 3400], collapse: ['collapse', 'thud', 3600] }; // 잠자리용: pow·crash 대신 부드러운 소리
      const FX = { pop: 'pop', ding: 'ding', saw: 'pop', splash: 'splash', crash: 'thud', boom: 'thud' }; // 잠자리용: 센 소리(pow·crash)는 부드러운 것으로
      const sawer = () => S.heung_saw || S.nol_saw;
      const gx = i => (S.nol_saw ? cl(620, i, 100) : cl(640, i, 100));
      /* 세로 시점(2026-12-08): 놀이판과 같은 가로 좌표에 두고 시점만 옮긴다. 기다리지 않는다(낭독을 막지 않게, 화면이 꺼져 있거나 순식간에 놓을 때는 바로 놓는다) */
      let rKey = '', rFresh = false;
      const ok = list => list.filter(Boolean);
      const rsee = (m, w = null, d = 900, o) => { try { see(ok(m), w && ok(w), d, o); } catch (e) { /* 시점 실패는 무시 */ } };
      const rView = (d = 0) => {
        if (rKey === 'sky_spring') return S.heung_plant ? rsee([[296, 464]], [S.heung_plant], d) : rsee([S.heung_hello], null, d);
        if (rKey === 'nolkitchen') return rsee([S.heung_hello, S.nwife], null, d);
        if (rKey === 'eaves') return rsee([S.chicks, S.heung_hello], null, d);
        if (rKey === 'yard') return S.heung_saw ? rsee([S.vine], [S.heung_saw], d) : rsee([S.heung_catch, S.chick_fall], null, d);
        if (rKey === 'sky_autumn') return rsee([S.swallow_fly], null, d);
        if (rKey === 'nol_eaves') return rsee([S.nol_proud], [S.nwife], d);
        if (rKey === 'nolyard') return rsee([[gx(0) - 42, gx(2) + 42]], [S.nol_saw], d);
        if (rKey === 'giwa') return rsee([S.nol_shy], [S.heung_glad], d);
      };
      if (T.reading()) { const say0 = T.say; T.say = function (...a) { rFresh = false; return say0.apply(this, a); }; }   // 첫 줄 전에 놓인 인물까지 보고 시점을 잡는다
      return {
        set(key) {
          const go = () => { reset(); rKey = key; rFresh = true; stopAmb(.6); spring2 = key === 'sky_spring' && seenSpring; if (key === 'sky_spring') seenSpring = true; scene(key, 500); const ra = { eaves: ['birds_chirp_2', .15], sky_spring: ['birds_chirp_1', .15] }[key]; if (ra) { if (!amb(ra[0], { vol: ra[1], dur: 4, fadeIn: 1 })) setTimeout(() => { amb(ra[0], { vol: ra[1], dur: 3, fadeIn: 1 }); }, 1500); } };
          if (rI()) { go(); return; }
          return T.sceneCard(CARD[key] || '', go);
        },
        cam() { if (P()) rView(0); else pan(); }, // 가로: 무대 전체. 세로: 장면의 첫 시점(see)
        spr(name, op, spec) {
          const a = S[name];
          if (op === 'at') {
            const [x, y = GROUND, h] = nums(spec);
            if (a) a.pos.remove();
            const n = name === 'chicks' ? nest() : spr(name, x, h, y === 505 ? GROUND : y);
            if (name === 'swallow_seed') n.face('right'); // 왼쪽이 기본인 그림 → 오른쪽으로 날아가므로 뒤집는다
            S[name] = n; if (rFresh && P()) rView(0); return;
          }
          if (!a) return;
          if (op === 'hop') { a.hop(24, 360); sfx('pop'); if (name === 'nwife') rsee([a], [S.heung_hello]); if (name === 'heung_glad') rsee([a], [S.nol_shy]); return; }
          if (op === 'hide') { a.show(false); return; }
          if (op === 'walk') {
            const [x, y = GROUND] = nums(spec);
            const ty = y === 505 ? GROUND : y;
            if (x < 120) rsee([[20, 220]], null, 900, { skip: [a] });   // 세로: 왼쪽으로 걸어 나가는 흥부를 따라간다
            if (rI()) { a.place(fx(x), ty); return; }
            return a.move(fx(x), ty, 900);
          }
        },
        chick(op) {
          if (op === 'fall') { // 말과 동시에 굴러떨어진다 (기다리지 않는다)
            const eaves = !!S.chicks;
            if (eaves) rsee([S.chicks, [486, 634]], [S.heung_hello], 700);   // 세로: 둥지와 떨어질 땅
            const t = spr('chick_fall', 720, eaves ? 90 : 120, eaves ? 120 : -30); S.chick_fall = t;
            if (eaves) { t.place(NEST_FALL.x, NEST_FALL.y); nestDrop(S.chicks); } // 둥지에는 두 마리가 남는다
            else t.place(NOL_NEST.chickX, NOL_NEST.chickY); // 놀부네: 처마 둥지에서 떨어진다
            sfx('thud', .4);
            if (!eaves && rI()) { t.place(NOL_NEST.landX, NOL_NEST.landY); return; }
            (async () => { await t.move(eaves ? fx(560) : NOL_NEST.landX, eaves ? 480 : NOL_NEST.landY, eaves ? 800 : 650, 'ease-in'); t.hop(10, 300); T.pop(t.x, t.y - 140, '아야!'); })();
            return;
          }
          if (op === 'catch') {
            const f = S.chick_fall, h = S.heung_catch;
            if (rI()) { f && f.place(fx(425), 410); return; }
            if (h) h.hop(20, 300);
            sfx('ding');
            return f && f.move(fx(425), 410, 500, 'ease-out');
          }
          if (op === 'bandage') return cut('bandage2', 'pop', 3600);
        },
        async swallow(op, x) {
          const sx = +x;
          if (S.swallow_seed) { rsee([[sx - 84, sx + 84]], [S.heung_plant], 900); return S.swallow_seed.move(fx(sx), 280, 1300, 'ease-out'); } // 봄: 날아와서 머문다
          if (S.swallow_fly) return S.swallow_fly.move(sx, 240, 1400, 'ease-in'); // 가을: 남쪽으로
          const c = S.chick_fall; // 놀부네: 천을 감아 주면 다친 데 없이 날아간다
          if (c) {
            const n = S.nol_proud; if (n) { n.face('left'); n.set('nol_wrap'); }
            await c.move(NOL_NEST.wrapX, NOL_NEST.wrapY, 500, 'ease-out'); sfx('ding'); c.hop(12, 260);
            await sleep(900);
            c.set('swallow_fly', 100);
            return c.move(sx, 150, 1400, 'ease-in');
          }
        },
        async seed(op) {
          const sw = S.swallow_seed; if (!sw) return;
          const sd = spr('seed', 380, 70, 280); S.seed = sd; sd.place(sw.x, 280);
          await sd.move(fx(560), 470, 600, 'ease-in'); sfx('ding'); sw.hop(16, 300); elfx('el_swallow_chirp', .6); /* 박씨를 준 제비 짹짹 */
          sw.move(1150, 160, 1600, 'ease-in'); // 박씨를 주고 날아간다
          rsee([S.heung_plant], [[520, 600]], 900);   // 세로: 박씨를 받은 흥부
        },
        vine(op) { const v = S.vine; if (v && op === 'grow') { v.hop(18, 360); sfx('pop'); } },
        gourds(op, n) {
          for (let i = 0; i < +n; i++) { const g = spr('gourd', gx(i), 140); gourds.push(g); if (!rI()) g.hop(14, 260); }
          if (!(rFresh && rKey === 'nolyard')) rsee([[gx(0) - 42, gx(+n - 1) + 42]], [sawer()], rI() ? 0 : 900);   // 세로: 열린 박들(놀부네 첫 시점은 cam 이 잡는다)
          if (!rI()) sfx('pop');
        },
        gourd(op, i) {
          const g = gourds[+i]; if (!g) return;
          rsee(+i === 0 ? [sawer(), g] : [g], [sawer()], 800);   // 세로: 탈 박과 톱질하는 사람
          g.hop(18, 300); const s = sawer(); if (s) s.hop(14, 300); elfx('el_gourd_saw', .85, () => sfx('pop'));
          if (+i === 1) sacks.forEach(k => k.pos.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, fill: 'forwards' }));
        },
        rice(op, n) {
          if (op === 'pour') {
            for (let i = 0; i < +n; i++) { const s = spr('rice', cl(620, i, 90), 90, 545); s.hop(14, 260); sacks.push(s); }
            rsee([[578, cl(620, +n - 1, 90) + 42]], [gourds[0]], 900);   // 세로: 쏟아진 쌀자루
            sfx('pop'); return;
          }
          if (op === 'send') { // 쌀자루를 형님네 집으로 (누르기 없이 저절로)
            const ns2 = S.nol_shy; if (!ns2) return;
            const bags = [...Array(+n)].map((_, i) => spr('rice', cl(460, i, 80), 100, 500));
            rsee([ns2, [ns2.x - 137, ns2.x + 137]], [S.heung_glad], 1200);   // 세로: 쌀자루를 받는 놀부(앞에 놓일 자리까지)
            return (async () => {
              for (let i = 0; i < bags.length; i++) { await sleep(300); sfx('pop'); await bags[i].move(ns2.x + (i - 1) * 90, 470, 450, 'ease-in'); bags[i].hop(12, 240); }
            })();
          }
        },
        treasure(op) {
          const g = gourds[1]; if (g) g.set('gourd_open', 120);
          const t = spr('treasure', 640, 130, 490); S.treasure = t;
          if (g) t.place(g.x, 490);
          t.hop(18, 300); sfx('ding');
        },
        house(op) { if (op === 'new') T.confetti(); else if (op === 'collapse') { sfx('crash'); ruin(); } }, // 장면을 순식간에 놓을 때(컷을 건너뛸 때)도 무너진 집
        mud(op) { const s = S.nol_saw; if (s) { s.set('nol_mud'); rsee([s], null, 900); } sfx('splash', .35); },
        async shake() {
          const n = S.nol_proud;
          if (n) { // 놀부네 처마: 둥지 밑으로 가서 흔든다(놀이판과 같은 자리)
            if (rI()) { n.place(NOL_NEST.shakeX, GROUND); nolNestCam(0); }
            else await Promise.all([n.move(NOL_NEST.shakeX, GROUND, 700), nolNestCam(700)]);
            n.face('right'); n.set('nol_shake'); n.hop(18, 300); return;
          }
          T.shake();
        },
        cut(k) {
          if (k === 'hug') { rsee([S.heung_glad], [S.nol_shy], 900); T.confetti(); ['heung_glad', 'hwife_joy', 'nol_shy'].forEach(m => S[m] && S[m].hop(30, 500)); return; } // 컷 그림이 없어 함께 뛰는 장면으로 대신
          if (k === 'treasure') return; // 컷 그림이 없어 금은보화 그림(treasure:show)만 보인다
          const c = CUT[k]; if (!c) return;
          const shown = cut(c[0], c[1], c[2]);
          if (k === 'collapse') ruin(); // 컷 뒤 무대도 무너진 집으로
          return shown;
        },
        fx(n) { sfx(FX[n] || 'pop'); },
        pop(spec) {
          const a = String(spec).split(',');
          T.pop(fx(+a[0]), +a[1], a.slice(2).join(','));
        },
      };
    })();
    /* 읽어 주기 효과음 동사 (2026-10-28 사용자 결정: 놀이판과 같은 효과음). 대본 before/after 에 sfx:이름:음량, sfxs:이름들:간격ms:음량 으로 넣는다.
       기다리지 않고(null 반환), 실패해도 낭독을 막지 않는다. 낭독 전에 장면이 순식간에 놓이는 중(readInstant)에는 울리지 않는다. */
    if (READ_ACTS && typeof READ_ACTS === 'object') {
      READ_ACTS.sfx = (n, v) => { try { if (!T.readInstant()) AudioFX.sfx(n, +v || .55); } catch (e) { /* 무시 */ } return null; };
      READ_ACTS.sfxs = (list, step, v) => { try { if (T.readInstant()) return null; String(list).split(',').forEach((n, i) => setTimeout(() => { try { AudioFX.sfx(n, +v || .55); } catch (e) { /* 무시 */ } }, i * (+step || 260))); } catch (e) { /* 무시 */ } return null; };
    }
    if (READ_ACTS && typeof READ_ACTS === 'object') { // 짧은 배경 소리·동물 소리 동사: amb:이름:음량:초, animal:이름:음량
      READ_ACTS.amb = (n, v, d) => { try { if (!T.readInstant()) AudioFX.ambient(n, { vol: +v || .15, dur: +d || 3, fadeIn: 1 }); } catch (e) { /* 무시 */ } return null; };
      READ_ACTS.finale = () => { try { if (!T.readInstant()) finaleMusic(); } catch (e) { /* 무시 */ } return null; }; // 읽어 주기 맨 끝 축하 음악(2026-10-31)
      READ_ACTS.daeg = () => { try { if (!T.readInstant()) daeg(); } catch (e) { /* 무시 */ } return null; };
      READ_ACTS.animal = (n, v) => { try { if (!T.readInstant()) AudioFX.animal(n, +v || .4); } catch (e) { /* 무시 */ } return null; };
    }
    if (T.reading()) intro.go(300); // 시작 음악 (읽어 주기)
    if (T.reading()) { const rr = await T.readPlay(READ_ACTS).finally(() => bgmOff(3)); await finaleWait(); try { AudioFX.stopAmbient(.5); } catch (e) { /* 무시 */ } return rr; }

    /* 1. 봄 하늘 */
    scene('sky_spring');
    const heung = spr('heung_hello', 380, 330), nol1 = spr('nol_proud', 640, 330); /* 첫 줄에 '형 놀부'도 함께 보이게(2026-11-02 싱크 점검) */
    see([heung, nol1], null, 0);   // 세로: 흥부(왼쪽)와 형 놀부(오른쪽)
    await T.curtain(true);
    amb('birds_chirp_1', { vol: .25, dur: 4 }); // 아침 새소리
    intro.go(); // 시작 음악 (놀이)
    await say('옛날 옛날에 마음씨 착한 동생 흥부와 욕심쟁이 형 놀부가 살았어요.');
    see([heung], [nol1], 900);   // 인사할 흥부
    await T.ask('흥부를 톡! 눌러서 인사해요.', () => T.tap(live(heung), { prompt: '흥부를 톡! 인사해요.' }));
    heung.hop(34, 400); sfx('pop'); T.pop(heung.x + 80, heung.y - 390, '안녕!'); falling('petal', 4, 22, { loop: false });
    await say('흥부는 활짝 웃으며 인사했어요.');
    await say('흥부네 집은 작고 낡았지만, 아이들 웃음소리가 까르르 넘쳤지요.');
    await say('놀부네 집은 크고 으리으리했지만, 놀부는 늘 흥, 하고 콧방귀만 뀌었어요.');

    /* 2. 형 집 */
    await T.sceneCard('형의 집', () => {
      scene('nolkitchen', 500);
      heung.pos.remove(); nol1.pos.remove();
    }, heung.pos);
    const h2 = spr('heung_hello', 400, 320), wife2 = spr('nwife', 640, 330);
    see([h2, wife2], null, 0);   // 세로: 흥부와 형수(부엌문 앞)
    sfx('stomach_growl', .6);
    await say('흥부는 배가 고파서 형 집으로 밥을 얻으러 갔어요.');
    await say('배에서 꼬르륵꼬르륵 소리가 났어요. "형수님, 밥 한 술만 주세요."');
    sfx('comic_brass', .6); // 심술쟁이 형수
    see([wife2], [h2], 900);   // 화난 형수
    await say('형수는 화가 난 얼굴로 말했어요. "밥이 어디 있어요! 저리 가요!"');
    wife2.hop(16, 300); wig('pine', 2, 300);
    await cut('rice', 'pop', 3600);
    sfx('bonk', .5);
    see([h2], [wife2], 900);   // 볼에 밥알이 붙은 흥부
    await say('형수가 주걱을 휘두르자 흥부 볼에 밥알이 붙었어요. 흥부는 그 밥알을 맛있게 먹었어요.');
    await say('흥부는 웃으며 말했어요. "괜찮아요. 밥알도 맛있어요!"');
    await say('흥부는 터벅터벅, 빈손으로 집에 돌아갔어요.');
    daeg(); // 빈손으로 돌아가는 흥부 — 대금
    await Promise.all([h2.move(fx(120), GROUND, 900), see([[20, 220]], null, 900, { skip: [h2] })]);   // 세로: 왼쪽으로 걸어 나가는 흥부를 따라간다

    /* 3. 제비집 */
    await T.sceneCard('흥부네 집', () => { scene('eaves', 500); });
    const chicks = nest(); /* 배경에 그려진 둥지 위에 딱 겹쳐서 둥지가 하나로 보이게(NEST) */
    const hw = spr('hwife', 300, 300), h3 = spr('heung_hello', 700, 310);
    see([chicks, h3], null, 0);   // 세로: 처마 둥지와 그 아래 흥부
    amb('birds_chirp_2', { vol: .25, dur: 4 }); // 아기 제비 짹짹
    await say('흥부네 초가집 처마에는 제비 가족이 살았어요.');
    /* 한 번 누르면 나머지는 저절로 센다(2026-11-24 아스트라: 누른 뒤 기다리는 아이에게 다음 동작이 바로 이어지게) */
    await T.ask('둥지를 톡 눌러 봐요. 아기 제비를 함께 세어요!', () => T.tap(live(chicks, 160), { /* 둥지 전체가 누름 영역(휴대폰 세로에서도 폭 110px 넘게) */ prompt: '둥지를 톡 눌러 봐요. 아기 제비를 함께 세어요!' }));
    await autoCount(3, i => { chicks.hop(14, 260); sfx('marimba_' + i, .6); T.pop(chicks.x + (i - 2) * 70, chicks.y + 70, NUM[i - 1]); });
    await say('아기 제비가 하나, 둘, 셋! 세 마리예요.');
    /* 강제로 떨어진다: 아이가 아무것도 안 눌러도 둥지에서 굴러떨어져 땅에 아프게 눕는다 */
    const tumble = spr('chick_fall', 500, 90, 120); tumble.place(NEST_FALL.x, NEST_FALL.y);
    nestDrop(chicks); /* 떨어진 한 마리만큼 둥지에는 두 마리 */
    see([chicks, [486, 634]], [h3], 700);   // 세로: 둥지와 아기 제비가 떨어질 땅
    const fell = say('앗! 아기 제비 한 마리가 둥지에서 떨어졌어요!'); /* 말과 동시에 굴러떨어진다 */
    sfx('whistle_down', .5); setTimeout(() => sfx('thud', .4), 750); // 떨어진다: 휘익, 톡
    await tumble.move(fx(560), 470, 800, 'ease-in'); tumble.hop(10, 300);
    T.pop(tumble.x, tumble.y - 140, '아야!');
    const tshiv = setInterval(() => tumble.hop(5, 220), 800); await sleep(1400); clearInterval(tshiv);
    await fell;
    await cut('fall', 'pop', 3200);
    await T.sceneCard('마당', () => { scene('yard', 500); });
    const hc = spr('heung_catch', 380, 340), fallen = spr('chick_fall', 560, 120, 470); /* 떨어진 채 마당 바닥에 누워 있다 */
    await say('"아이고, 아프겠다!" 흥부는 아기 제비를 두 손으로 살포시 감쌌어요.');
    see([hc, fallen], null, 0);   // 세로: 흥부와 바닥의 아기 제비
    fallen.hop(10, 300); T.pop(fallen.x, fallen.y - 140, '아야!');
    const shiver = setInterval(() => fallen.hop(5, 220), 800); /* 다리를 다쳐서 바들바들 */
    await T.ask('흥부를 톡! 눌러서 아기 제비를 받아 줘요.', () => T.tap(live(hc), { prompt: '흥부를 톡! 제비를 받아 줘요.' }));
    clearInterval(shiver);
    await fallen.move(fx(425), 410, 500, 'ease-out'); hc.hop(20, 300); sfx('ding'); setTimeout(() => elfx('el_swallow_chirp', .55), 350); /* 받은 아기 제비 짹짹 */
    await cut('bandage2', 'pop', 3600);
    await say('흥부는 아기 제비의 다친 다리에 천을 감아 주었어요. 아기 제비는 금방 나았어요.');

    /* 4. 가을, 남쪽으로 */
    await T.sceneCard('가을', () => { scene('sky_autumn', 500); });
    const fly = spr('swallow_fly', 380, 150, 300);
    see([fly], null, 0);   // 세로: 떠나는 제비
    sfx('harp_gliss', .5); // 시간이 흘러 가을
    await say('가을이 되자 제비 가족은 따뜻한 남쪽 나라로 떠났어요.');
    await say('"잘 가, 내년에 또 보자!" 흥부는 손을 흔들흔들 흔들었어요.');
    await fly.move(1150, 240, 1400, 'ease-in');
    daeg(); // 제비가 떠난 가을 하늘 — 대금
    await cut('south', 'pop', 3200);

    /* 5. 이듬해 봄, 박씨 */
    await T.sceneCard('이듬해 봄', () => { spring2 = true; scene('sky_spring', 500); });
    const sw = spr('swallow_seed', -150, 140, 280), hp = spr('heung_plant', 640, 260);
    sw.face('right'); // seed 그림은 왼쪽이 기본 → 오른쪽으로 날아가므로 뒤집는다
    see([[296, 464]], [hp], 0);   // 세로: 제비가 날아와 머물 자리와 흥부
    await sw.move(fx(380), 280, 1300, 'ease-out'); /* 날아와서 머문다 */
    sfx('harp_gliss', .5); // 시간이 흘러 봄
    await say('봄이 되자 제비가 돌아와서 박씨 하나를 떨어뜨렸어요.');
    await say('박씨가 흥부 손바닥에 또르르 굴러떨어졌어요.');
    await cut('seedback', 'pop', 3200);
    const seed = spr('seed', 380, 70, 280); seed.place(sw.x, 280);
    await seed.move(fx(560), 470, 600, 'ease-in'); sfx('ding'); sw.hop(16, 300); elfx('el_swallow_chirp', .6); /* 박씨를 준 제비 짹짹 */ falling('petal', 2, 22, { loop: false });
    sw.move(1150, 160, 1600, 'ease-in'); /* 박씨를 주고 날아간다 */
    see([hp], [[520, 600]], 900);   // 세로: 박씨를 심는 흥부
    await say('흥부는 박씨를 마당에 심었어요.');
    await say('흥부는 날마다 물을 졸졸 주고, 흙을 토닥토닥 다독였지요.');
    for (let i = 1; i <= 3; i++) { /* 저절로 물을 줘요 (2026-10-20 톡 조작 정리) */
      hp.hop(14, 260); sfx('pop'); T.pop(hp.x - 60, hp.y - 280, ['쑥!', '쑥쑥!', '쑥쑥쑥!'][i - 1]); await sleep(600);
    }
    await T.sceneCard('박이 열렸어요', () => { scene('yard', 560); });
    const vine = spr('vine', 740, 360), hs = spr('heung_saw', 456, 300), hw2 = spr('hwife_joy', 195, 300); /* 2026-10-20 새 그림이 더 넓어 둘이 겹치던 것 벌림 */
    hs.face('right'); /* 톱날이 박 쪽을 향하게 뒤집고 줄기는 박 뒤로(톱이 박 반대쪽을 보고 줄기가 흥부를 가리던 것, 2026-11-02 싱크 점검) */
    const gourds = [];
    see([vine], [hs], 0);   // 세로: 누를 줄기(오른쪽)와 톱을 든 흥부
    await T.ask('줄기를 톡 눌러 봐요. 박을 함께 세어요!', () => T.tap(live(vine), { prompt: '줄기를 톡 눌러 봐요. 박을 함께 세어요!' }));
    see([[598, 882]], [hs], 800);   // 박 세 통이 열릴 자리(640·740·840)
    await autoCount(3, i => {
      const g = spr('gourd', cl(640, i - 1, 100), 140); g.hop(14, 260); gourds.push(g);
      sfx('marimba_' + i, .6); T.pop(g.x, g.y - 170, NUM[i - 1]);
    });
    await say('박이 하나, 둘, 셋! 세 통이에요.');

    /* 6. 박 타기 */
    const open = async (g, word, guide) => {
      const tapIt = () => T.tap(live(g), { prompt: '박을 톡! 슬근슬근 타요.' });
      await (guide ? T.ask(guide, tapIt) : tapIt());
      g.hop(18, 300); hs.hop(14, 300); elfx('el_gourd_saw', .85, () => sfx('pop')); T.pop(g.x, g.y - 170, word);
    };
    see([hs, gourds[0]], [[598, 882]], 900);   // 세로: 톱질하는 흥부와 첫 번째 박(남는 폭은 다른 박 쪽으로)
    await open(gourds[0], '슬근슬근!', '흥부 부부는 톱으로 박을 탔어요. 박을 톡! 눌러서 슬근슬근 타 봐요.');
    const autoOpen1 = async g => { see([g], [hs], 800); await sleep(500); g.hop(18, 300); hs.hop(14, 300); elfx('el_gourd_saw', .85, () => sfx('pop')); T.pop(g.x, g.y - 170, '슬근슬근!'); };   // 세로: 탈 박 쪽으로(흥부도 들어가면 함께)
    await cutSay('rice_pour2', 'pop', '첫 번째 박에서 하얀 쌀이 쏟아졌어요! 아이들이 신나서 소리쳤어요.');
    const sacks = [];
    /* 쌀자루는 첫 번째 박에서 나온다: 안내도 박을 누르라고 하고, 방금 탄 박을 열린 모습으로 바꿔 눌리게 한다(2026-11-24 아스트라 A). 한 번 누르면 세 자루가 하나씩 나온다 */
    gourds[0].set('gourd_open', 120);
    see([gourds[0], [578, 882]], [hs], 900);   // 세로: 열린 첫 번째 박과 쌀자루가 나올 자리(620·710·800)·셋째 박까지(세던 시점 그대로), 흥부는 들어가는 만큼
    await T.ask('첫 번째 박을 톡 눌러 봐요. 쌀자루가 몇 개 나올까요?', () => T.tap(live(gourds[0], 160), { prompt: '첫 번째 박을 톡!' })); /* 세로 휴대폰에서도 폭 80px 이상 */
    await autoCount(3, i => {
      const s = spr('rice', cl(620, i - 1, 90), 90, 545); s.hop(14, 260); sacks.push(s);
      sfx('marimba_' + i, .6); T.pop(s.x, s.y - 140, NUM[i - 1]);
    });
    await say('쌀자루가 하나, 둘, 셋! 이제 배불리 먹을 수 있어요.');
    sacks.forEach(s => s.pos.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, fill: 'forwards' }));
    await autoOpen1(gourds[1]);
    gourds[1].set('gourd_open', 120);
    const tre = spr('treasure', 640, 130, 490); tre.place(gourds[1].x, 490); tre.hop(18, 300); sfx('coins_1', .5); // 금은보화 짤랑
    await say('두 번째 박에서는 반짝반짝 금은보화가 나왔어요!');
    await autoOpen1(gourds[2]);
    sfx('party_horn', .6);
    await cutSay('house2', 'pop', '세 번째 박에서는 작은 박 요정들이 나와 멋진 새집을 지어 주었어요!');
    T.confetti();

    /* 7. 놀부 소문 */
    await T.sceneCard('놀부네 집', () => { scene('nol_eaves', 500); });
    const nol = spr('nol_proud', 560, 330), nw = spr('nwife', 300, 320); /* 놀부가 오른쪽 처마 제비집(x≈890) 쪽으로 가서 흔들게 자리 바꿈 */
    see([nol], [nw], 0);   // 세로: 놀부(형수도 들어가면 함께)
    sfx('comic_brass', .6); // 욕심쟁이 놀부
    await say('소문을 들은 놀부는 배가 아팠어요. "나도 부자가 될 거야!"');
    await say('"여보, 제비부터 찾아요!" 형수도 눈을 반짝반짝 빛냈어요.');
    /* 대사와 함께: 처마 끝 제비집(배경 x≈890, y≈225) 밑으로 가서 흔들고, 아기 제비가 거기서 떨어진다(대사 뒤에 흔들던 것, 2026-11-02 싱크 점검) */
    const chick2 = spr('chick_fall', 880, 120, 250); chick2.place(NOL_NEST.chickX, NOL_NEST.chickY); chick2.show(false);
    await Promise.all([say('놀부는 제비집을 마구 흔들었어요. 아기 제비가 떨어졌어요!'), (async () => {
      await Promise.all([nol.move(NOL_NEST.shakeX, GROUND, 700), nolNestCam(1000)]);
      nol.face('right'); nol.set('nol_shake'); nol.hop(18, 300); wig('pine', 4, 500); /* 손이 오른쪽 위 제비집에 닿게 뒤집는다 */
      await sleep(900);
      chick2.show(true); sfx('whistle_down', .5);
      await chick2.move(NOL_NEST.landX, NOL_NEST.landY, 650, 'ease-in'); chick2.hop(10, 300); sfx('thud', .4);
    })()]);
    await sleep(300); /* 저절로 받아 줘요 */
    nol.face('left'); nol.set('nol_wrap');
    await chick2.move(NOL_NEST.wrapX, NOL_NEST.wrapY, 500, 'ease-out'); sfx('ding'); chick2.hop(12, 260);
    setTimeout(() => { chick2.set('swallow_fly', 100); chick2.move(1150, 150, 1400, 'ease-in'); }, 3600);
    await say('놀부는 서둘러 천을 칭칭 감아 주었어요. "자, 이제 박씨를 가져와라!" 제비는 다치지 않고 날아갔어요.');
    await say('그 뒤 놀부도 박씨를 얻어 자기 집 마당에 심었어요.');
    await T.sceneCard('놀부네 마당', () => { scene('nolyard', 560); });
    const ns = spr('nol_saw', 340, 290), ng = [0, 1, 2].map(i => spr('gourd', cl(620, i, 100), 140));
    see([[578, 862]], [ns], 0);   // 세로: 박 세 통(620·720·820), 놀부는 들어가는 만큼
    await say('놀부네 마당에도 박이 세 통 열렸어요.');
    for (let i = 1; i <= 3; i++) { /* 저절로 세기 */
      ng[i - 1].hop(14, 260); sfx('marimba_' + i, .6); T.pop(ng[i - 1].x, ng[i - 1].y - 170, NUM[i - 1]); await sleep(600);
    }
    await say('박이 하나, 둘, 셋! 놀부는 기대에 부풀었어요.');
    const nopen = async (g, word, guide) => {
      const tapIt = () => T.tap(live(g), { prompt: '박을 톡! 슬근슬근 타요.' });
      await (guide ? T.ask(guide, tapIt) : tapIt());
      g.hop(18, 300); ns.hop(14, 300); elfx('el_gourd_saw', .85, () => sfx('pop')); T.pop(g.x, g.y - 170, word);
    };
    see([ns, ng[0]], T.viewWidth() >= 700 ? [[578, 862]] : null, 900);   // 세로: 톱을 든 놀부와 첫 번째 박(아이패드는 박 세 통이 다 들어간다. 폰은 넣으려다 둘째 박이 끝에 걸리므로 넣지 않는다)
    await nopen(ng[0], '슬근슬근!', '첫 번째 박을 톡!');
    const autoOpen = async g => { see([g], [ns], 800); await sleep(500); g.hop(18, 300); ns.hop(14, 300); elfx('el_gourd_saw', .85, () => sfx('pop')); T.pop(g.x, g.y - 170, '슬근슬근!'); };
    ns.set('nol_mud'); /* 컷이 걷히면 흙탕물에 젖은 놀부가 보이게 대사 전에 */
    see([ns], [ng[0]], 900);   // 세로: 컷이 덮는 동안 흠뻑 젖은 놀부 쪽으로
    await cutSay('mud2', 'sad_trombone', '콸콸콸! 박에서 흙탕물이 쏟아져서 놀부가 흠뻑 젖었어요.'); // 욕심쟁이 놀부가 흠뻑
    await autoOpen(ng[1]);
    await cutSay('dokkaebi', 'surprise_sting', '이번에는 방망이를 든 도깨비가 쑥 나왔어요. "이 욕심쟁이야!" 도깨비는 놀부를 놀라게 하고 사라졌어요.');
    await say('놀부는 덜덜 떨면서도 세 번째 박을 탔어요.');
    await autoOpen(ng[2]);
    wig('pine', 6, 600); // 와르르: 만화 소리
    { const c = cut('collapse', 'fall_crash'); ruin(); await say('와르르! 놀부의 집이 무너졌어요. 다행히 아무도 다치지 않았어요.'); await c; }

    /* 8. 화해와 나눔 */
    await T.sceneCard('흥부네 집', () => { scene('giwa', 500); }); /* 부자가 된 흥부네는 기와집 */
    const hg = spr('heung_glad', 415, 330), hj = spr('hwife_joy', 225, 310), ns2 = spr('nol_shy', 690, 320); /* 2026-10-20 새 그림 폭에 맞춰 벌림 */
    ns2.set('nol_mud', 290); /* 흙투성이로 찾아온다(놀부네 마당의 흙탕물 자세·같은 크기 290), 고개 숙일 때 nol_shy 로(2026-11-02 싱크 점검) */
    see([ns2], [hg], 0);   // 세로: 찾아온 놀부(오른쪽)와 흥부
    await say('놀부는 흙투성이가 되어 흥부네 집을 찾아왔어요.');
    await say('놀부는 머리를 긁적긁적, 발끝만 내려다보았어요.');
    ns2.set('nol_shy', 320);
    await say('놀부가 고개를 숙였어요. "동생아, 내가 잘못했다. 욕심을 부려서 미안하구나."');
    ns2.hop(10, 400);
    see([ns2], [hg], 900);   // 말하는 흥부와 듣는 놀부 한 화면(둘 폭 513 이 보이는 폭보다 조금 넓어 흥부 내민 손끝만 화면 끝에 닿는다. 흥부를 '꼭'으로 하면 아내 쪽으로 밀려 놀부가 빠진다)
    await say('흥부가 활짝 웃으며 말했어요. "형님, 괜찮아요. 우리 함께 살아요!"');
    await say('놀부는 눈물이 핑 돌아 소매로 슥슥 닦았어요.');
    const bags = [0, 1, 2].map(i => spr('rice', cl(460, i, 80), 100, 500));
    see([[413, 667]], [ns2], 900);   // 세로: 쌀자루 세 개(460·540·620)와 받을 놀부
    for (let i = 0; i < 3; i++) {
      if (i === 0) await T.ask('쌀자루를 톡 눌러 형님께 건네줘요.', () => T.tap(live(bags[i]), { prompt: '쌀자루를 톡! 형님께 보내요.' })); else await sleep(500); /* 한 번 누르면 나머지는 저절로 */
      bags[i].pos.style.pointerEvents = 'none';
      if (i === 0) see([ns2, [553, 827]], [hg], 900);   // 세로: 놀부 앞에 놓이는 쌀자루(600·690·780)와 흥부(이 시점으로 끝까지)
      sfx('marimba_' + (i + 1), .6); await bags[i].move(ns2.x + (i - 1) * 90, 470, 450, 'ease-in'); bags[i].hop(12, 240); T.pop(ns2.x + (i - 1) * 90, 120, NUM[i]); /* 놀부 앞 왼쪽·가운데·오른쪽에 한 자루씩 내려놓아 세 자루가 다 보인다(2026-11-24 아스트라) */
    }
    await say('쌀자루가 하나, 둘, 셋! 놀부는 눈물이 핑 돌았어요.');
    await T.ask('흥부를 톡! 눌러서 모두 함께 만세!', () => T.tap(live(hg), { prompt: '흥부를 톡! 모두 만세!' }));
    T.confetti(); falling('petal', 6, 22, { loop: false });
    finaleMusic();
    await Promise.all([hg.hop(40, 500), hj.hop(30, 500), ns2.hop(30, 500)]);
    await say('흥부와 놀부는 그 뒤로 사이좋게 오래오래 살았대요. 착한 마음은 복이 되어 돌아와요.');
    await finaleWait();
    T.finale(); stopAmb(.8);
    return '착한 마음은 복이 되어 돌아와요!';
  }

  Tale.mount({ title: '흥부와 놀부', subtitle: '제비가 물어 온 박씨', read: true, run: T => run(Tale.api) });
})();
