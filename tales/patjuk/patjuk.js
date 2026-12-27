/* 팥죽할멈과 호랑이 — 공용 2D 엔진(engine/tale.js) 버전.
   예전 2.5D(CSS 3D 원근 레이어) 무대를 평면 SVG 무대로 옮겼다. 깊이감은 그림 속 종이 층이 맡는다.
   - 배경: 장면마다 한 장(assets/v3w/scene_*.webp). 아직 없으면 기존 조각 그림을 평면으로 겹쳐 대신한다.
   - 배우·소품은 따로 그린 그림을 코드로 배치한다.
   - 이야기·대사·도움말은 ../../story.js 그대로 (녹음 파일이 대사 글자와 정확히 맞아야 재생된다). */
(() => {
  const ROOT = '../../';
  const A = p => ROOT + 'assets/' + p;

  /* 녹음 내레이션 경로("audio/...")는 루트 페이지 기준 — 이 폴더에서 열리도록 앞에 ../../ 를 붙인다 */
  if (typeof NARRATION_CLIPS !== 'undefined') {
    const fix = u => (/^(\.\.\/|\/|https?:)/.test(u) ? u : ROOT + u);
    for (const k of Object.keys(NARRATION_CLIPS)) {
      const v = NARRATION_CLIPS[k];
      NARRATION_CLIPS[k] = Array.isArray(v) ? v.map(fix) : fix(v);
    }
  }

  /* 장면 한 장 그림 (생성 중). 없으면 폴백 조합 */
  /* 화려한 다층 재기획(VISUAL_PLAN.md, 2026-10-23): v2 세 장은 옛 그림과 겹쳐 집·창·선반·돌담·달 자리가 같다.
     라이트박스 둘: 깜깜한 밤 부엌(저녁 빛이 걷힐 때 1.2초 크로스페이드), 달빛 마당(밤이 된 뒤의 마당 = 호랑이가 도망쳐 나온 뒤·잔치) */
  /* 2026-10-23 사용자 판단: 팥밭(A)·부엌(B1)은 옛 그림이 낫다(새 부엌은 마늘·고추·옥수수가 거대하고 사실적, 밤 부엌 라이트박스도 같은 그림이라
     오른쪽 거적이 부엌문 조각과 겹친다) → 옛 그림으로 되돌리고 밤은 예전처럼 저녁 빛 덮개만 걷는다. 마당(B2)만 v2·달빛 라이트박스를 쓴다 */
  /* 2026-10-24 부엌 다시 그림(v4b): 벽·바닥을 결 없는 색지 몇 장으로, 걸린 소품(시래기·체·고추)은 작게 높이, 아궁이·물독·장작·부엌문 자리는 비워 코드 소품만 얹힌다. 밤은 그대로 저녁 빛 덮개 */
  const SCENE_IMG = { A: A('v3w/scene_a_field.webp'), B1: A('v3w/pj_bg_kitchen_v4b.webp'), B2: A('v3w/pj_bg_yard_v2.webp') };
  const SCENE_LB = { B2: A('v3w/pj_lb_yard_moon.webp') };
  /* 앞 가림 층 소품(pj_layer_*): 근경(fgL, 누름 없음). [이름, 가운데 x, 발끝 y(top 이면 위 끝), 높이, 그림 폭/높이, top, 뒤집기] — 세로 화면 가운데(285~715) 밖 */
  const LAYERS = {
    // A·B1 은 옛 그림으로 되돌려 층 소품을 뺀다(옛 팥밭엔 단풍 가지·억새가 이미 그려져 있다)
    // 2026-10-23 배경·스케일 점검: 오른쪽 위 앞 소나무(snow_pine_front)는 배경 속 소나무와 두 그루로 겹쳐 보여 뺐다
    B2: [['snow_bush_front', 0, 590, 120, 1.27]],
  };
  const sceneOK = {};

  /* 무대 좌표 (발 기준 y=520) */
  /* 2026-10-23 스케일 점검: 부엌 배우가 커져서 ① 물독 옆(1) 335→370 (자라가 호랑이에 가리지 않게) ② 문(4) 885→855 (꼬리가 무대 밖으로 잘리지 않게)
     ③ 할멈 구석 620→660 (넘어진 호랑이 꼬리와 겹치지 않게) */
  /* 2026-11-01: 부엌 배우를 1.8배로 키워 문(4) 855→815 (커진 호랑이 꼬리가 오른쪽 끝에서 잘렸다) */
  const POS = { tigerEnter: 1080, tigerStage: [270, 370, 430, 470, 815, 560, 640], grannyCook: 250, grannyCorner: 660, rolledSpot: 560 };
  /* 2026-10-24 사용자 지시(§5-1): 할멈이 장면 안에서 왔다 갔다 돌지 않게 한 방향으로 둔다. 할멈 그림은 모두 왼쪽을 보고 그려져 있다.
     밭(A): 오른쪽(호랑이가 오고 사라지는 산길 쪽) · 동짓날 저녁 부엌(B1, 친구들이 오른쪽 부엌문으로 하나씩 온다): 오른쪽, 알밤이 올 때만 왼쪽(아궁이) */
  const GRANNY_FACE = { A: 'right', B1: 'right', B2: 'right' };
  const STATION_CAM = [[240, 430, 1.5], [320, 430, 1.5], [420, 440, 1.4], [470, 450, 1.5], [820, 380, 1.32], [560, 440, 1.35], [640, 450, 1.3]];
  const DOOR_X = { B1: 885, B2: 112 };
  const FRIEND_SET = { bam: 'B1', jara: 'B1', ddong: 'B1', songgot: 'B1', jeolgu: 'B1', myeongseok: 'B2', jige: 'B2' };
  /* 친구 자리 (발끝) · 그림 상자 [x, y, w, h] · 그림자 반지름 */
  const FR = {
    bam: { x: 190, y: 508, box: [-19, -38, 38, 38], shd: 14 },
    jara: { x: 300, y: 428, box: [-24, -42, 48, 48], shd: 18 },
    ddong: { x: 432, y: 520, box: [-23, -42, 46, 46], shd: 21 },
    songgot: { x: 495, y: 520, box: [-20, -42, 40, 42], shd: 12 },
    jeolgu: { x: 890, y: 247, box: [-34, -65, 68, 68], shd: 29 }, // 부엌문 위 (절구는 실물 비율로 1.25배: 할멈 키의 약 0.4)
    myeongseok: { x: 560, y: 520, box: [-56, -91, 113, 96], shd: 50 }, // 멍석말이 그림과 이어지게 1.2배
    jige: { x: 690, y: 520, box: [-67, -148, 135, 150], shd: 50 }, // 지게는 실물 비율로 1.25배: 할멈 키의 약 0.85
  };
  /* 2026-10-23 배경·스케일 점검: 부엌(B1) 1.25 → 1.45 — 할멈 키가 부엌문 높이의 약 0.75, 마당(B2)과 같은 크기(§4-1).
     호랑이는 할멈보다 조금 크게(TIGER_K): 선 그림 키 105 → 116 (할멈 116)·몸길이는 할멈 폭의 2배, 부엌문보다는 작다 */
  /* 2026-11-01 사용자 크기 점검: 부엌 그림이 바뀌어 문이 높아져 할멈이 문의 0.6쯤으로 작아 보였다 → 부엌(B1) 1.45 → 1.8 (문의 약 0.75) */
  const ACTOR_SCALE = { A: 2.28, B1: 1.96, B2: 1.45 };
  const TIGER_K = 1.1;
  /* 멍석말이 그림(마당에서만): 머리 크기를 마당의 선 호랑이와 같게 (볼 지름으로 잼: 멍석말이 그림 머리가 선 그림의 1.19배) */
  const ROLLED_S = ACTOR_SCALE.B2 * TIGER_K * 0.84;
  /* 만화 컷 스팅 (audio.js AudioFX.sting): 친구 컷은 맞는 순간, _b 컷은 호랑이 반응, wrong_ 컷은 비웃음 */
  const CUT_SFX = {
    bam: 'hit', bam_b: 'dizzy',               // 알밤이 눈에 톡! → 눈 감싸고 빙글빙글
    jara: 'bite', jara_b: 'ouch',             // 자라가 코를 앙! → 엉엉
    ddong: 'slip', ddong_b: 'dizzy',          // 쇠똥에 미끄덩 → 눈이 뱅글뱅글
    songgot: 'poke', songgot_b: 'surprise',   // 송곳이 엉덩이 콕! → 펄쩍
    jeolgu: 'bigHit', jeolgu_b: 'dizzy',      // 절구가 머리 위에 쿵! → 혹 나고 어질어질
    myeongseok: 'roll', myeongseok_b: 'ouch', // 멍석이 돌돌 → 멍석 속에서 엉엉
    jige: 'splash', jige_b: 'surprise',       // 지게째 풍덩 → 바다에서 허우적
  };
  const FINALE_SFX = { bam: 'pop', jara: 'chomp', ddong: 'cushion', songgot: 'poke', jeolgu: 'bonk', myeongseok: 'roll', jige: 'step_wood' };
  const STAR_SCALE = { bam: 1.9, jara: 1.9, ddong: 1.9, songgot: 1.9, jeolgu: 1.16, myeongseok: 1, jige: 1 }; // 절구·멍석·지게는 바탕 크기를 키운 만큼 줄여 잔치 크기는 그대로
  /* 다시 뽑은 컷 (2026-10-04): 절구 반응은 작은 혹+별, 지게는 A자 나무 지게가 멍석째 바다로, 헛수고 지게는 빈 A자 지게, 자라 반응은 입을 문 자라.
     새 파일을 못 불러오면 예전 그림(cut_<key>.png)으로 */
  const CUT_NEW = { jeolgu_b: 'jeolgu_b2', jige: 'jige2', wrong_jige: 'wrong_jige2', jara_b: 'jara_b2' };
  const cutOK = {};
  const cutUrl = key => A(`v3w/pj3_cut_${key}.webp`); // 2026-10-17 새 스타일 컷 (tools/app/gen/jobs_patjuk.json)

  let played = false; // 두 번째부터(다시 보기)는 오프닝·인트로 없이 바로 놀이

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
    const { el, sleep, anim } = T;
    const $ = s => document.querySelector(s);
    const say = t => T.say(t);
    const img = (parent, href, x, y, w, h, par = 'xMidYMid meet', extra = {}) =>
      el('image', { href: A(href), x, y, width: w, height: h, preserveAspectRatio: par, ...extra }, parent);

    /* ---------- 미리 불러오기: 장면 그림 존재 확인, 컷, 녹음 ---------- */
    await Promise.race([
      Promise.all(Object.entries(SCENE_IMG).map(([k, u]) => T.preload(u).then(ok => { sceneOK[k] = ok; }))),
      new Promise(r => setTimeout(r, 2500)),
    ]);
    const preCut = key => T.preload(cutUrl(key)).then(ok => { cutOK[key] = ok; if (!ok && CUT_NEW[key]) T.preload(cutUrl(key)); });
    FRIENDS.forEach(f => ['', '_b'].forEach(s => preCut(f.id + s)));
    FRIENDS.forEach(f => preCut('wrong_' + f.id));
    /* 영어 모드는 영어 녹음만 미리 받는다(2026-11-25: 영어에서 한국어 녹음 71개를 받고 있었다) */
    if (typeof englishOn === 'function' && englishOn()) AudioFX.preloadAll(Object.values(NARRATION_CLIPS_EN).flatMap(e => [].concat((e && e.c) || [])));
    else if (typeof NARRATION_CLIPS !== 'undefined') AudioFX.preloadAll(Object.values(NARRATION_CLIPS).flat());
    /* ---------- 효과음 (2026-10-28 SFX 배선): 놀이=만화 효과음, 읽어 주기=조용한 장소 소리만 ---------- */
    const SFX_NAMES = ['intro_cozy', 'birds_chirp_1', 'winter_wind_1', 'crickets_night_1', 'crickets_night_2', 'waves', 'whistle_down', 'whistle_up', 'daegeum', 'finale_happy', 'chime_up', 'ding_glock'];
    try { AudioFX.preloadSfx(SFX_NAMES); } catch (e) { /* 소리 없이도 진행 */ }
    const isRead = () => { try { return !!T.reading(); } catch (e) { return false; } };
    let ambTok = 0; // 장면이 바뀌면 이전 재시도는 버린다
    const amb = (n, vol = .28, dur = 4) => { try { if (isRead()) { vol = vol * .8; dur = Math.min(dur, 5); } const tok = ++ambTok; if (!AudioFX.ambient(n, { vol, dur })) setTimeout(() => { if (tok === ambTok) { try { AudioFX.ambient(n, { vol, dur }); } catch (e) { /* 무시 */ } } }, 900); } catch (e) { /* 무시 */ } };
    const sfx = (n, v = .9) => { try { if (isRead()) v *= .8; if (AudioFX.sfx(n, v) === false) console.warn('[sfx] 아직 못 불러옴:', n); } catch (e) { /* 무시 */ } };
    /* 대금 한 소절(2026-10-29): 조용하고 쓸쓸한 순간에만. 놀이 .3, 읽기 ×0.8. 기다리지 않고 try/catch */
    const daeg = () => { try { elDip(7); const o = { vol: isRead() ? .24 : .3, loop: false, fadeIn: .3, dur: 6.5 }; if (!AudioFX.ambient('daegeum', o)) setTimeout(() => { try { AudioFX.ambient('daegeum', o); } catch (e) { /* 무시 */ } }, 900); } catch (e) { /* 무시 */ } };
    /* 맨 끝 축하 음악(2026-10-30, 픽사베이 녹음 finale_happy 9.5초): 합성 팡파르 대신. 내레이션이 읽히는 동안은 엔진이 자동으로 낮춘다 */
    let finaleEnd = 0;
    const finaleMusic = () => { try { elOff(1.5); const v = isRead() ? .3 : .5; const o = { vol: v, loop: false, fadeIn: .2, dur: 9.5 }; finaleEnd = Date.now() + 9500; if (!AudioFX.ambient('finale_happy', o)) setTimeout(() => { try { AudioFX.ambient('finale_happy', o); } catch (e) { /* 무시 */ } }, 900); } catch (e) { /* 무시 */ } };
    const finaleWait = () => sleep(Math.max(0, Math.min(6000, finaleEnd - Date.now() - 600)));
    /* ---------- 배경 음악·새 효과음 (2026-11-21 ElevenLabs, sounds/CREDITS.md 'ElevenLabs') ----------
       가야금 피치카토·해금·장구 겨울 잔치 곡(el_patjuk_bgm). 알밤 콩·멍석 돌돌·지게 풍덩처럼 크게 치는 순간엔 잠깐 낮춘다.
       시작 음악이 끝나면(첫 장면 넘김 또는 11초 뒤) 깔려 끝까지 되풀이한다. 내레이션 동안은 엔진이 낮추고(DUCK), 읽어 주기는 더 작게(놀이 .26·읽어 주기 .21).
       클래식 한 토막·대금 같은 다른 음악 동안은 비켜 주고(elDip), 크게 치는 소리 때 잠깐 낮추고(elHit), 끝 음악이 나오면 끈다(elOff) */
    const EL_MAIN = 'el_patjuk_bgm';
    try { AudioFX.preloadMusic(['el_patjuk_bgm']); AudioFX.preloadSfx(['el_mat_roll', 'el_big_bonk', 'whistle_wobble', 'el_tiger_sneak', 'el_jingle']); } catch (e) { /* 무시 */ }
    const elVol = () => (T.reading() ? .21 : .26);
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
    let b1Seen = 0;
    let ambScene = null;
    const sceneAmb = k => {
      const prev = ambScene; ambScene = k;
      if (prev === k) return;
      try { AudioFX.stopAmbient(.4); } catch (e) { /* 무시 */ }
      if (k === 'A') amb('birds_chirp_1');
      else if (k === 'B1') { const first = !b1Seen++; amb(first ? 'winter_wind_1' : 'crickets_night_1'); if (first) daeg(); } // 동짓날 저녁, 홀로 우는 할멈
      else if (k === 'B2') amb('crickets_night_2');
    };

    /* ---------- 층: 배경(bg) · 배우(world) · 근경(fgL) · 효과(fx) ----------
       무대 둘레는 엔진의 종이 구멍(#frame)이 맡는다: 무대 바깥은 종이, 아래 가장자리는 오린 종이의 깨끗한 그늘 */
    const cam = $('#cam'), stage = $('#stage');
    $('#pjFg') && $('#pjFg').remove();
    const fgL = el('g', { id: 'pjFg', 'pointer-events': 'none' });
    cam.insertBefore(fgL, T.fx);

    /* 확대해도 배우가 선 바닥선(y=520)이 화면에서 늘 같은 높이(무대 구멍 아래 가장자리 조금 위, 화면 y≈EDGE)에 오도록
       카메라 높이를 맞춘다. 와이드(1배)와 같은 높이라서 가까이 가도 인형 발이 바닥에 붙어 있다 (위로 뜨지 않는다) */
    const GROUND = 520, EDGE = 522;
    const groundY = (y, z) => {
      if (z <= 1.05) return y;
      const anchored = GROUND - (EDGE - 280) / z;
      // 선반 위 절구처럼 높은 곳을 비출 때 대상이 화면 밖으로 밀려나면 예외로 둔다
      return Math.abs(anchored - y) < 0.55 * 280 / z ? anchored : y;
    };
    /* 세로 화면(2026-12-08 사용자 결정 '가로 자리 그대로 + 부드러운 시점 이동', 본보기 tales/elves_shoemaker):
       인물·소품은 가로와 같은 자리에 두고(예전 세로 전용: 팥밭 호랑이 500, 호랑이 붙잡기 keepTiger, 둘 다 넣는 축소 fitCam, 1.6~2.6배 친구 확대는 없앴다),
       세로에서 보이는 무대 폭(viewWidth: 폰 약 470~600, 아이패드 약 780)만큼만 보이므로 사건이 바뀔 때마다 see 로 카메라를 확대 1 그대로 옆으로 옮긴다.
       가로(meet)는 see 가 아무것도 하지 않고 아래 camTo 가 예전 그대로 움직인다 */
    const portrait = () => T.viewWidth() < 990;
    const P = portrait;
    const RD = T.reading();
    const QS = new URLSearchParams(location.search);
    /* 무대 좌표로 본 배우의 좌우 범위(화면 상자를 지금 카메라로 되돌려 잰다 — 친구가 act 로 옮겨 가거나 잔치에서 커진 것까지 그대로 잰다) */
    const worldX = () => {
      const st = stage.getBoundingClientRect(), s = Math.max(st.width / 1000, st.height / 560) || 1;
      let m; try { m = new DOMMatrix(getComputedStyle(cam).transform); } catch (e) { m = null; }
      const a = m && m.a > 0 ? m.a : 1, e = m && m.a > 0 ? m.e : 0;
      return px => ((px - st.left - st.width / 2) / s + 500 - e) / a;
    };
    const VPAD = 6;
    const hiddenPos = a => { for (let n = a.pos; n && n !== T.world; n = n.parentNode) { if (n.style && n.style.display === 'none') return true; } return false; };
    const spanOf = (it, other = false) => {
      if (Array.isArray(it)) return it;
      if (typeof it === 'number') return [it - 14, it + 14];
      if (!it || !it.pos || !it.pos.isConnected || hiddenPos(it)) return null;
      if (other && +(it.pos.style.opacity || 1) < .05) return null;   // '다른 인물'은 사라진(투명) 인물을 뺀다('꼭'에 넣은 인물은 막 나타나는 중이어도 잰다)
      const r = it.pos.getBoundingClientRect(); if (!r.width) return null;
      const wx = worldX(); return [wx(r.left), wx(r.right)];
    };
    /* 배우 a 가 x 에 서 있을 때의 범위(이동 중인 인물의 도착 자리) */
    const anchorX = a => { try { const t = getComputedStyle(a.pos).transform; if (t && t !== 'none') return new DOMMatrix(t).e; } catch (e) { /* 무시 */ } return a.x; };   // 걷는 중이면 지금 그려진 자리(a.x 는 걸음이 끝나야 바뀐다)
    const at = (a, x) => { const s = spanOf(a), ax = anchorX(a); return s ? [s[0] + x - ax, s[1] + x - ax] : [x - 60, x + 60]; };
    const union = list => list.map(it => spanOf(it)).filter(Boolean).reduce((u, s) => (u ? [Math.min(u[0], s[0]), Math.max(u[1], s[1])] : [s[0], s[1]]), null);
    const ALL = () => { try { return [granny, tiger, rolled, ...Object.values(friends)]; } catch (e) { return []; } };
    let lastSee = null, camBusy = 0;
    /* see(꼭, 되도록, 시간): '꼭'(배우·[왼, 오] 범위·x 숫자)이 모두 화면 안에 들어오게 하고 남는 폭은 '되도록' 쪽으로 기울인다.
       그 자리에 다른 배우가 반만 걸리면 다 넣거나 다 빼도록 조금 민다(반 잘림 방지). 무대 끝에 막힐 때만 1.02~1.08 배로 아주 조금 당긴다 */
    function seeAt(must, want, o, z) {
      const W = T.viewWidth() / z, hw = W / 2, M0 = union(must);
      if (!M0) return { c: 500, bad: false };
      const M = [Math.max(0, M0[0]), Math.min(1000, M0[1])];   // 무대(0~1000) 밖으로 나간 부분(부엌문 앞 호랑이 꼬리 등)은 어차피 안 보인다 — 무대 끝에서는 여백도 두지 않는다
      const lo = Math.max(hw, M[1] - hw + (M[1] >= 999 ? 0 : VPAD)), hi = Math.min(1000 - hw, M[0] + hw - (M[0] <= 1 ? 0 : VPAD));
      if (lo > hi) return { c: Math.min(Math.max((M[0] + M[1]) / 2, hw), 1000 - hw), bad: true };
      const W2 = (want || []).map(w => spanOf(w, true)).filter(Boolean);   // '되도록'은 지금 보이는 것만(숨겨 둔 호랑이 등은 뺀다)
      const U = W2.length ? union([...must, ...W2]) : M;
      let c = Math.min(Math.max((U[0] + U[1]) / 2, lo), hi);
      const others = (o.people ? [granny, tiger, rolled] : ALL()).filter(a => !must.includes(a) && !(o.skip || []).includes(a)).map(a => spanOf(a, true)).filter(Boolean);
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
      const r1 = seeAt(must, want, o, 1);
      if (!r1.bad) return { c: r1.c, z: 1 };
      for (const z of [1.02, 1.04, 1.06, 1.08]) { const r = seeAt(must, want, o, z); if (!r.bad) return { c: r.c, z }; }
      /* 그래도 안 되면 사람(할멈·호랑이)만 반 잘림을 피한다 — 숨은 자리에 있는 작은 친구(물독 속 자라 등)보다 사람이 먼저 */
      if (!o.people) { for (const z of [1, 1.02, 1.04, 1.06, 1.08]) { const r = seeAt(must, want, { ...o, people: true }, z); if (!r.bad) return { c: r.c, z }; } }
      return { c: r1.c, z: 1 };
    }
    const see = (must, want = null, dur = 1100, o = {}) => {
      if (!P()) return Promise.resolve();
      must = must.filter(Boolean); want = want && want.filter(Boolean);
      lastSee = [must.map(m => spanOf(m) || m), want && want.map(m => spanOf(m) || m), {}];   // 화면을 돌렸을 때 다시 쓰는 시점(그때의 범위로)
      const { c, z } = seeCZ(must, want, o);
      if (QS.get('camlog')) (window.__pjCam = window.__pjCam || []).push({ c: Math.round(c), z, W: Math.round(T.viewWidth()), must: union(must), want: want && union(want), sc: scene });   // 검수용(?camlog=1)
      /* 앞 이동이 아직 도는 중이면 지금 보이는 자리에서 멈추고 거기서 이어 간다(엔진 camTo 는 마지막으로 끝난 자리에서 출발하므로 겹치면 화면이 튄다) */
      if (camBusy) { try { const m = new DOMMatrix(getComputedStyle(cam).transform); cam.getAnimations().forEach(a => a.cancel()); if (m.a > 0) T.camSnap((500 - m.e) / m.a, (280 - m.f) / m.a, m.a); } catch (e) { /* 무시 */ } }
      if (!dur || (RD && (document.hidden || T.readInstant()))) { T.camSnap(c, 280, z); return Promise.resolve(); }
      camBusy++;
      return T.camTo(c, 280, z, dur).finally(() => { camBusy--; });
    };
    /* 화면을 돌리면: 세로가 되면 마지막 시점으로, 가로가 되면 무대 전체로 */
    try { matchMedia('(orientation: portrait)').addEventListener('change', () => setTimeout(() => { if (P()) { if (lastSee) { const v = seeCZ(...lastSee); T.camSnap(v.c, 280, v.z); } } else T.camSnap(500, 280, 1); }, 120)); } catch (e) { /* 무시 */ }
    /* 2026-10-24 사용자 의견: 가로(아이패드 1180x820 등)는 확대가 심해 보기 힘들다 → 가로 화면 확대는 1.15배까지.
       달밤 마당(pj_lb_yard_moon)은 확대하면 달·별 하늘이 잘려 낮처럼 보이므로 가로는 확대 없이 와이드 */
    const LAND_Z = 1.15;
    const zCap = z => (scene === 'B2' && night ? Math.min(z, 1) : Math.min(z, LAND_Z));
    /* 세로에서 따로 see 를 주지 않은 카메라 요청: 확대 없이 그 x 쪽으로 옆으로만(호랑이가 보이면 되도록 같이, 반 잘림 방지) */
    const pcam = (x, dur) => see([x], [tiger], dur);
    const camTo = async (x, y, z = 1, dur = 800) => {
      if (P()) return pcam(x, dur);
      z = zCap(z);
      camBusy++;
      try { await T.camTo(x, groundY(y, z), z, dur); } finally { camBusy--; }
    };
    const camSnap = (x, y, z = 1) => { if (P()) return void pcam(x, 0); z = zCap(z); T.camSnap(x, groundY(y, z), z); };
    const camWide = (dur = 800) => camTo(500, 280, 1, dur);
    /* 가로는 원래 카메라(lx, ly, lz), 세로는 see(꼭, 되도록) */
    const shot = (l, must, want, dur = 800) => (P() ? see(must, want, dur) : camTo(l[0], l[1], l[2] ?? 1, dur));

    /* 할멈과 호랑이를 함께: 가로는 와이드 그대로, 세로는 둘이 한 화면에 안 들어오므로 호랑이를 꼭, 할멈은 되도록 */
    const camPair = (dur = 600) => shot([500, 280, 1], [tiger], [granny], dur);
    /* 팥밭에 버티는 호랑이 자리: 가로·세로 같은 자리(2026-12-08, 예전 세로는 500) */
    const fieldTigerX = () => 700;
    /* 호랑이 자리마다 세로에서 함께 볼 것: 호랑이(그 자리)와 다음에 칠 친구는 꼭, 할멈은 되도록 */
    const homeOf = id => { const c = FR[id]; return [c.x + c.box[0] - 6, c.x + c.box[0] + c.box[2] + 6]; };   // 친구가 숨는 자리의 좌우 범위
    const NEXT_ID = ['bam', 'jara', 'ddong', 'songgot', 'jeolgu', 'myeongseok', 'jige'];
    const stationSee = (i, dur = 900, tx = POS.tigerStage[i]) => {
      const big = rolled.pos.style.display !== 'none' ? rolled : (tiger.pos.style.opacity === '0' ? null : at(tiger, tx));
      const f = friends[NEXT_ID[i]];
      return see([big, f && FRIEND_SET[f.id] === scene ? f : null], [granny], dur);
    };

    /* ---------- 배우 ---------- */
    function makeGranny() {
      let art, ladle, hoe, tears, poses;
      const a = T.actor(T.world, POS.grannyCook, 520, g => {
        el('ellipse', { class: 'shd', cx: 0, cy: -2, rx: 27, ry: 6 }, g);
        art = el('g', { class: 'pj-art' }, g);
        ladle = img(art, 'v3w/pj3_granny_ladle.webp', -39, -118, 78, 118, 'xMidYMax meet');
        hoe = img(art, 'v3w/pj3_granny_hoe.webp', -45, -118, 90, 118, 'xMidYMax meet');
        // 기분·몸짓 자세 (모두 왼쪽을 보는 그림): 죽 젓기 · 그릇 건네기 · 무서움 · 울음 · 만세
        poses = Object.fromEntries([['stir', .59], ['offer', .61], ['scared', .53], ['cry', .58], ['cheer', .68]].map(([k, r]) => {
          const w = 118 * r, im = img(art, `v3w/pj3_granny_${k}.webp`, -w / 2, -118, w, 118, 'xMidYMax meet'); im.style.display = 'none'; return [k, im];
        }));
        tears = el('g', { class: 'pj-tears', opacity: 0, fill: '#9ec8e8' }, art);
        el('path', { class: 'tear', d: 'M-12 -92 q-3 6 0 8 q3 -2 0 -8' }, tears);
        el('path', { class: 'tear t2', d: 'M12 -92 q3 6 0 8 q-3 -2 0 -8' }, tears);
      });
      Object.assign(a, { art, ladle, hoe, tears, poses, base: 'ladle' });
      return a;
    }
    function makeTiger() {
      let art;
      const a = T.actor(T.world, POS.tigerEnter, 520, g => {
        el('ellipse', { class: 'shd', cx: -4, cy: -3, rx: 76, ry: 10 }, g);
        art = el('g', { class: 'pj-art pj-tiger' }, g);
        img(art, 'v3w/pj3_tiger_stand.webp', -86, -108, 172, 108, 'xMidYMax meet', { class: 'tbase' });
        /* 자세마다 머리 크기를 선 그림(stand)에 맞춘다 (§4-1, 2026-10-23 볼 지름·볼 사이 거리로 잼):
           넘어짐 ×1.12 · 납작 ×1.17 · 꾸벅 ×0.89 · 눈 아픔 ×1.16 — 상자 아래(발끝)·가운데는 그대로 */
        img(art, 'v3w/pj3_tiger_fallen.webp', -112, -103, 224, 103, 'xMidYMax meet', { class: 'tpose', 'data-pose': 'fallen' });
        img(art, 'v3w/pj3_tiger_flat.webp', -131, -87, 262, 87, 'xMidYMax meet', { class: 'tpose', 'data-pose': 'flat' });
        img(art, 'v3w/pj3_tiger_bow.webp', -71, -104, 142, 104, 'xMidYMax meet', { class: 'tpose', 'data-pose': 'bow' });
        // 알밤에 맞은 뒤: 한쪽 눈을 앞발로 감싸고 찡그린 그림 (예전엔 선 그림 위에 X 표시만 그렸다)
        img(art, 'v3w/pj3_tiger_eyehurt.webp', -49, -130, 98, 130, 'xMidYMax meet', { class: 'tpose', 'data-pose': 'eyehurt' });
        const ov = el('g', { class: 'toverlay' }, art);
        el('path', { id: 'pjEyeHurt', opacity: 0, d: 'M-73 -81 l14 14 M-59 -81 l-14 14', stroke: '#2c1a10', 'stroke-width': 4.5, 'stroke-linecap': 'round' }, ov);
        /* 2026-10-29 덧그림을 그림으로 (jobs_svgfix.json): 상처 pj_scratch(536×600)·반창고 pj_bandage(600×595)·혹 pj_bump(600×400)·어질 별 cm_dizzy_stars(600×313) */
        const scratch = (p, x, y, h) => img(p, 'v3w/pj_scratch.webp', x - h * .447, y - h / 2, h * .893, h);
        const band = (p, x, y, r, s = 8) => { const b = el('g', { transform: `translate(${x},${y}) rotate(${r})` }, p); img(b, 'v3w/pj_bandage.webp', -s * 1.15, -s * 1.15, s * 2.3, s * 2.3); };
        const w0 = el('g', { id: 'pjWnd0', opacity: 0 }, ov); scratch(w0, -66, -66, 17); band(w0, -60, -90, -20);
        const w1 = el('g', { id: 'pjWnd1', opacity: 0 }, ov); scratch(w1, -80, -62, 15); band(w1, -80, -60, 18);
        const w2 = el('g', { id: 'pjWnd2', opacity: 0, fill: '#8a6a45' }, ov); [[46, -26, 4], [57, -21, 3], [52, -34, 2.6]].forEach(([cx, cy, r]) => el('circle', { cx, cy, r }, w2));
        const w3 = el('g', { id: 'pjWnd3', opacity: 0 }, ov); scratch(w3, 60, -44, 13); band(w3, 60, -44, 20, 9);
        const w4 = el('g', { id: 'pjWnd4', opacity: 0 }, ov); img(w4, 'v3w/pj_bump.webp', -66, -114, 27, 18); // 혹 (아래 끝 y -96 이 머리에 붙는다)
        const dz = el('g', { id: 'pjDizzy', opacity: 0, transform: 'translate(8,24)' }, ov);
        img(dz, 'v3w/cm_dizzy_stars.webp', -86, -145, 56, 29, 'xMidYMid meet', { class: 'dz' });
      });
      a.art = art;
      return a;
    }
    function makeFriend(f) {
      const c = FR[f.id];
      let act, sway, a_hit;
      const a = T.actor(T.world, c.x, c.y, g => {
        act = el('g', { class: 'fr-act' }, g);
        // 그림자는 친구와 함께 움직인다 (잔치 자리로 옮겨 가도 그림자가 숨었던 자리에 남지 않게)
        el('ellipse', { class: 'shd', cx: 0, cy: -2, rx: c.shd, ry: Math.max(3.5, c.shd / 5.5) }, act);
        sway = el('g', { class: 'fr-sway' }, act);
        const [bx, by, bw, bh] = c.box;
        img(sway, `v3w/pj3_friend_${f.id}.webp`, bx + bw * .02, by + bh * .02, bw * .96, bh * .96, 'xMidYMax meet');
        // 누르는 자리: 투명한 판 (그림 묶음에 빛 필터를 걸면 Safari에서 옮겨 간 그림이 사라진다)
        a_hit = el('rect', { x: bx - 6, y: by - 6, width: bw + 12, height: bh + 12, rx: 10, fill: 'transparent' }, act);
      });
      a.pos.classList.add('friend', 'fr-' + f.id);
      Object.assign(a, { id: f.id, act, sway, hit: a_hit, gx: c.x, gy: c.y, h: c.box[3], by: c.box[1], shown: false });
      return a;
    }
    function makeRolled() {
      const a = T.actor(T.world, POS.rolledSpot, 520, g => {
        el('ellipse', { class: 'shd', cx: 0, cy: 0, rx: 84 * ROLLED_S, ry: 10 * ROLLED_S }, g);
        img(g, 'v3w/pj3_tiger_rolled.webp', -105 * ROLLED_S, -96 * ROLLED_S, 210 * ROLLED_S, 96 * ROLLED_S, 'xMidYMax meet');
      });
      a.pos.style.display = 'none';
      return a;
    }

    /* ---------- 장면 ---------- */
    let scene = 'A', daylight = null, lbImg = null, night = false, moonBox = null; // night: 부엌 저녁 빛이 걷혀 깜깜한 밤이 된 뒤(마당도 달빛 라이트박스)
    /* 부엌 저녁 빛(0.25)·밤(0): 밤이면 라이트박스 그림으로 크로스페이드 (ms 0 이면 바로) */
    function setDusk(op, ms = 0, from = null) {
      night = op === 0;
      if (daylight) { if (ms) anim(daylight, [{ opacity: from ?? +daylight.getAttribute('opacity') }, { opacity: op }], ms).then(() => daylight && daylight.setAttribute('opacity', op)); else daylight.setAttribute('opacity', op); }
      if (lbImg && scene === 'B1') { const to = night ? 1 : 0; if (ms) anim(lbImg, [{ opacity: +lbImg.getAttribute('opacity') }, { opacity: to }], Math.max(ms, 1200)).then(() => lbImg && lbImg.setAttribute('opacity', to)); else lbImg.setAttribute('opacity', to); }
    }
    const friends = {}; // id → actor
    function setScene(k) {
      scene = k;
      sceneAmb(k);
      const bg = T.bg;
      bg.innerHTML = ''; fgL.innerHTML = '';
      daylight = null; lbImg = null; moonBox = null;
      el('rect', { x: -3000, y: -3000, width: 7000, height: 7000, fill: k === 'A' ? '#e9c77a' : k === 'B1' ? '#241811' : night ? '#bcc6db' : '#1a2350' }, bg);
      const full = sceneOK[k];
      // 장면 한 장 그림: 무대(1000x560)를 꽉 채우고 가로 레터박스용으로 양옆을 조금 더 덮는다
      if (full) el('image', { href: SCENE_IMG[k], x: -40, y: -22, width: 1080, height: 605, preserveAspectRatio: 'xMidYMid slice' }, bg);
      if (full && SCENE_LB[k]) lbImg = el('image', { href: SCENE_LB[k], x: -40, y: -22, width: 1080, height: 605, preserveAspectRatio: 'xMidYMid slice', opacity: night ? 1 : 0 }, bg);
      if (full) (LAYERS[k] || []).forEach(([n, x, y, h, asp, top, flip]) => {
        const w = h * asp; img(fgL, `v3w/pj_layer_${n}.webp`, x - w / 2, top ? y : y - h, w, h, 'xMidYMid meet', { filter: 'url(#pp)', ...(flip ? { transform: `translate(${2 * x},0) scale(-1,1)` } : {}) });
      });
      if (k === 'A') {
        // 팥 포기: 밭 띠 위 두 줄 (배경 그림이라 배우는 그 앞에 선다)
        if (false) { // 밭 그림(GPT)에 팥 포기가 이미 그려져 있어 따로 오려 붙이지 않는다 (예전 조각 그림용 코드)
          // [x, 바닥선 y, 높이, 좌우 뒤집기, 포기 번호, 불투명도]: 가까운 띠(1.0배) 3포기 · 먼 띠(0.6배) 4포기. 장면 그림에 그려진 포기를 오려 쓴 것
          [[120, 420, 84, 0, 1, 1], [420, 422, 80, 1, 2, 1], [820, 420, 84, 0, 2, 1],
           [215, 345, 50, 1, 2, .85], [380, 342, 48, 0, 1, .85], [600, 344, 50, 1, 1, .85], [940, 342, 48, 0, 2, .85]].forEach(([x, y, h, fl, n, op]) => {
            const w = h * (n === 1 ? .71 : .69);
            img(bg, `v3w/pj_bean_cluster${n}.webp`, x - w / 2, y - h, w, h, 'xMidYMax meet', { class: 'prop', opacity: op, ...(fl ? { transform: `translate(${2 * x},0) scale(-1,1)` } : {}) });
          });
        }
        if (!full) {
          img(bg, 'v3w/a3_sky.webp', -150, -80, 1300, 760, 'xMidYMid slice');
          img(bg, 'v3w/a3_cloud1.webp', 520, 30, 320, 97);
          img(bg, 'v3w/a3_cloud1.webp', 40, 50, 230, 70, 'xMidYMid meet', { transform: 'translate(310,0) scale(-1,1)' });
          img(bg, 'v3w/a3_geese.webp', 700, 140, 190, 56);
          img(fgL, 'v3w/a3_fg_branch.webp', -120, -70, 240, 338);
          img(fgL, 'v3w/a3_fg_grass.webp', -140, 250, 180, 343);
          img(fgL, 'v3w/a3_fg_grass.webp', -1150, 270, 170, 324, 'xMidYMid meet', { transform: 'scale(-1,1)' });
        }
      }
      if (k === 'B1') {
        if (!full) {
          img(bg, 'v2/b_kitchen.png', -150, -60, 1300, 600, 'xMidYMax slice', { opacity: .96 });
          const w = el('g', { transform: 'translate(615,140)' }, bg);
          el('rect', { width: 150, height: 92, rx: 8, fill: '#182448' }, w);
          [18, 46, 74, 102, 130].forEach(x => el('rect', { x, y: -4, width: 10, height: 100, fill: '#4a3220' }, w));
          el('rect', { x: -8, y: -8, width: 166, height: 108, rx: 10, fill: 'none', stroke: '#5b3f28', 'stroke-width': 10 }, w);
          img(bg, 'v3w/b3_floor.webp', -150, 488, 1300, 150, 'none');
          el('ellipse', { cx: 220, cy: 400, rx: 280, ry: 190, fill: '#f7d98a', opacity: .12 }, bg);
          img(bg, 'v2/p2_meju.png', 80, 180, 80, 128, 'xMidYMin meet', { class: 'prop' });
          img(bg, 'v2/p2_chaeban.png', 196, 196, 96, 96, 'xMidYMid meet', { class: 'prop' });
          img(bg, 'v2/p2_gourds.png', 320, 182, 74, 108, 'xMidYMin meet', { class: 'prop' });
          img(bg, 'v2/p2_jipsin.png', 420, 204, 76, 66, 'xMidYMid meet', { class: 'prop' });
          img(bg, 'v2/p2_lamp.png', 392, 330, 96, 80, 'xMidYMid meet', { class: 'prop' });
        }
        daylight = el('rect', { x: -3000, y: -3000, width: 7000, height: 7000, fill: '#f2e3c0', opacity: 0, 'pointer-events': 'none' }, bg);
        // 이야기에 쓰이는 소품: 부뚜막(알밤) · 물독(자라) · 장작 · 부엌문(절구)
        img(bg, 'v3w/pj3_prop_door.webp', 793, 226, 193, 294, 'xMidYMax meet', { class: 'prop' }); // 부엌문: 문짝 높이(약 224)의 0.75 = 할멈 키
        img(bg, 'v3w/pj3_prop_hearth.webp', 30, 390, 222, 120, 'xMidYMax meet', { class: 'prop' });
        img(bg, 'v3w/pj3_prop_muldok.webp', 258, 408, 88, 115, 'xMidYMax meet', { class: 'prop' });
        img(bg, 'v3w/pj3_prop_firewood.webp', 352, 462, 78, 62, 'xMidYMax meet', { class: 'prop' });
        /* 2026-10-29 코드 타원(김 셋·불빛) → 종이 그림: 솥 위로 오르는 종이 김(gl_steam), 아궁이 두 입구에 일렁이는 종이 불꽃(rc_prop_flame).
           부뚜막 그림 상자 x 30~252, y 391~510: 솥 가운데 x ≈ 90·192, 아궁이 입구 불 x ≈ 90·192, y ≈ 492 */
        const st = el('g', { class: 'pj-steam', 'pointer-events': 'none' }, bg);
        [[90, 322, ''], [192, 326, 'p2'], [141, 330, 'p3']].forEach(([x, y, c]) => img(st, 'v3w/gl_steam.webp', x - 20, y, 40, 53, 'xMidYMid meet', { class: 'puff ' + c }));
        [[90, ''], [192, 'f2']].forEach(([x, c]) => img(bg, 'v3w/rc_prop_flame.webp', x - 11, 466, 22, 38, 'xMidYMax meet', { class: 'pj-fire ' + c, 'pointer-events': 'none' }));
      }
      if (k === 'B2') {
        if (!full) {
          img(bg, 'v2/b_sky.png', -150, -80, 1300, 760, 'xMidYMid slice');
          img(bg, 'v2/b_hills.png', -150, 249, 1300, 185, 'none', { class: 'prop' });
          img(bg, 'v2/p2_pine.png', 700, 235, 200, 220, 'xMidYMax meet', { class: 'prop' });
          img(bg, 'v3w/c3_yard.webp', -150, 440, 1300, 200, 'none');
          img(bg, 'v3w/c3_sea.webp', 790, 436, 400, 126, 'none', { class: 'prop' });
          img(bg, 'v2/p2_haystack.png', 760, 372, 80, 96, 'xMidYMax meet', { class: 'prop' });
          const sn = el('g', { class: 'pj-snow', fill: '#f6f8fd', opacity: .9 }, fgL);
          [[80, 11, 0], [240, 13, -4], [420, 10, -7], [590, 12, -2], [760, 14, -9], [930, 11, -5]].forEach(([cx, d, dl]) => {
            const c = el('circle', { cx, cy: -20, r: 4 }, sn); c.style.animationDuration = d * .7 + 's'; c.style.animationDelay = dl + 's';
          });
        }
        // 이야기에 쓰이는 소품: 집(할멈·호랑이가 드나드는 문) · 장독대 · 돌담(지게가 기댄 담벼락)
        // 2026-10-23 배경·스케일 점검: 집을 1.4배로(문 70 → 98) 키우고 발끝을 조금 뒤(y 494)로 물려 할멈이 집 앞마당에 선 거리감을 준다.
        // 장독대는 집 오른쪽 모서리 앞으로
        img(bg, 'v3w/pj3_prop_house.webp', -280, 109, 784, 385, 'xMidYMax meet', { class: 'prop' });
        el('ellipse', { cx: DOOR_X.B2, cy: 420, rx: 100, ry: 100, fill: '#f7d98a', opacity: .16 }, bg);
        moonBox = night ? el('rect', { x: 130, y: 6, width: 100, height: 64, fill: 'transparent', 'pointer-events': 'none' }, bg) : null; // 달밤 그림의 초승달 자리(세로 화면 카메라 맞춤용)
        img(bg, 'v3w/pj3_prop_jangdok.webp', 365, 438, 140, 82, 'xMidYMax meet', { class: 'prop' });
        if (!full) img(bg, 'v2/p2_doldam.png', 470, 440, 190, 80, 'none', { class: 'prop' }); // 장면 그림엔 돌담·사립문이 이미 있다
      }
      // 배우 크기·옷차림·보이는 친구
      granny.setScale(ACTOR_SCALE[k]); tiger.setScale(ACTOR_SCALE[k] * TIGER_K);
      granny.base = k === 'A' ? 'hoe' : 'ladle'; grannyPose(null);
      Object.values(friends).forEach(f => { f.pos.style.display = (FRIEND_SET[f.id] === k && f.shown) ? '' : 'none'; });
    }

    /* ---------- 배우 도우미 ---------- */
    async function walk(a, x, speed = 260, turn = true) {
      const dx = x - a.x;
      const dur = Math.max(300, Math.abs(dx) / speed * 1000);
      if (turn && Math.abs(dx) > 4) a.face(dx > 0 ? 'right' : 'left'); // turn=false: 뒷걸음질 (보던 쪽을 그대로 보며 물러난다)
      a.art && a.art.classList.add('walking');
      const moving = a.move(x, a.y, dur, 'ease-in-out');
      let follow = null;
      if ((a === tiger || a === granny) && P() && x >= 0 && x <= 1000) {
        await Promise.resolve(); // 같은 Promise.all 안의 카메라 이동이 먼저 시작되게
        // 세로 화면에서 따로 카메라를 움직이는 중이 아니면 걷는 인물의 도착 자리로 시점을 함께 옮긴다(무대 밖으로 나가는 걸음은 따라가지 않는다)
        if (!camBusy) follow = see([at(a, x)], null, dur);
      }
      await moving;
      if (follow) await follow;
      a.art && a.art.classList.remove('walking');
    }
    /* 무대 밖 대기: 가로 화면 클로즈업 때 레터박스 가장자리로 비치지 않게 숨긴다 */
    const parkTiger = () => { tiger.place(POS.tigerEnter, 520); tiger.pos.style.opacity = 0; };
    const faceTo = (a, b) => a.face(b.x > a.x ? 'right' : 'left');
    /* 왼쪽을 보는 선 호랑이의 머리 가운데 x · 절구가 떨어져 머리 위에 닿는 거리 (호랑이 크기에 맞춰) */
    const tigerHeadX = () => tiger.x - 46 * tiger.scale;
    const jeolguDrop = () => Math.max(60, Math.round(520 - 105 * tiger.scale - 26 - FR.jeolgu.y));
    const pose = p => { tiger.art.classList.remove('fallen', 'flat', 'bow'); if (p) tiger.art.classList.add(p); };
    const tigerEyesHurt = on => { $('#pjEyeHurt').setAttribute('opacity', on ? 1 : 0); tiger.art.classList.toggle('eyehurt', !!on); };
    const showWound = i => { const w = $('#pjWnd' + i); w && w.setAttribute('opacity', 1); };
    const dizzy = on => $('#pjDizzy').setAttribute('opacity', on ? 1 : 0);
    /* 할멈 자세: null = 장면 기본(밭 = 호미, 부엌·마당 = 국자) */
    function grannyPose(k) {
      const show = k || granny.base;
      granny.ladle.style.display = show === 'ladle' ? '' : 'none';
      granny.hoe.style.display = show === 'hoe' ? '' : 'none';
      Object.entries(granny.poses).forEach(([n, im]) => { im.style.display = n === show ? '' : 'none'; });
    }
    function grannyMood(m) {
      granny.art.classList.remove('scaredShake');
      granny.tears.setAttribute('opacity', 0); // 우는 자세 그림에 눈물이 들어 있다
      if (m === 'scared') granny.art.classList.add('scaredShake');
      grannyPose({ cook: scene === 'A' ? null : 'stir', scared: 'scared', cry: 'cry', happy: 'cheer' }[m] || null); // 밭(A)의 cook = 호미로 김매기(기본 hoe), 2026-10-24 사용자 지시
    }
    const impact = (x, y, word, color = '#8e3b2f') => T.pop(x, y, word, color);
    const bounceFriend = id => friends[id].hop(26, 500);
    /* 숨는 친구 가까이: 가로는 예전 확대(1.15배까지), 세로는 확대 없이 친구를 꼭·팥죽을 건네는 할멈은 되도록 */
    function camFriend(id, dur) {
      const f = friends[id];
      if (P()) return see([f], [granny], dur);
      const z = Math.min(2.6, Math.max(1.6, (560 * .3) / f.h));
      return camTo(f.gx, f.gy + f.by + f.h / 2 - 20, z, dur);
    }
    /* 가로 전용: 호랑이 자리마다 카메라(세로는 stationSee) */
    function stationCam(i, tigerX = POS.tigerStage[i]) {
      const [cx, cy, z] = STATION_CAM[i];
      if (scene !== 'B1') return [cx, cy, z];
      const tw = 90 * tiger.scale, gw = 50 * granny.scale; // 호랑이·할멈 반 폭 (크기에 맞춰, 잘리지 않게)
      const lo = Math.min(tigerX - tw, POS.grannyCorner - gw), hi = Math.max(tigerX + tw, POS.grannyCorner + gw);
      return [(lo + hi) / 2, cy, Math.min(z, Math.max(1.1, 1000 / (hi - lo)))];
    }
    const station = (i, dur, tigerX = POS.tigerStage[i]) => (P() ? stationSee(i, dur, tigerX) : camTo(...stationCam(i, tigerX), dur));
    function friendTo(id, x, dur, big = false) {
      const f = friends[id];
      f.shown = true; f.pos.style.display = '';
      const to = `translate(${x - f.gx}px, ${Math.max(0, 520 - f.gy)}px) scale(${big ? STAR_SCALE[id] : 1})`;
      if (!dur) { f.act.style.transform = to; return Promise.resolve(); }
      return anim(f.act, [{ transform: to }], { duration: dur, easing: 'ease-out' });
    }
    /* 타격 순간 무대를 살짝 밀기 */
    const punch = () => stage.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.04)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });

    /* 만화 컷 (그림): 친구마다 두 장, 틀리면 비웃는 한 장. 2.6초 뒤 자동, 탭하면 빨리 (2026-10-29: 4초 → 2.6초, 컷 사이 쉼 줄임) */
    let lastCut = Promise.resolve();
    function showCut(id, hold = 2600, split = true) {
      const keys = id.startsWith('wrong_') ? [id] : [id, id + '_b'];
      const V = new Proxy({}, { get: (_, k) => Narrator.voiceLine(k) || undefined });
      // 컷 속 목소리: 첫 장(친구가 치는 순간) = 친구의 외침, 둘째 장(_b, 호랑이 반응) = 호랑이 비명.
      // _b 전용 대사가 있거나(지게) 컷을 기다리지 않고 내레이션이 이어지면(split=false, 멍석) 첫 장에서 둘 다 외친다
      // (내레이션은 이어지는 목소리 묶음이 끝나야 시작하므로, 둘째 장 목소리를 따로 내면 내레이션과 겹친다).
      // 헛수고 컷은 친구가 머쓱 → 호랑이가 비웃음
      const voiceOf = key => {
        if (key.startsWith('wrong_')) return [].concat(V['oops_' + key.slice(6)] || [], V[Math.random() < .5 ? 'cut_wrong_1' : 'cut_wrong_2'] || []);
        if (key.endsWith('_b')) return V['cut_' + key] || (split ? [].concat(V['cut_' + key.slice(0, -2)] || []).slice(1) : null);
        return V['cut_' + key + '_b'] || !split ? V['cut_' + key] : [].concat(V['cut_' + key] || []).slice(0, 1);
      };
      const list = keys.map(key => ({ src: cutUrl(key), sfx: key.startsWith('wrong_') ? 'laugh' : CUT_SFX[key], voice: voiceOf(key) }));
      const onShow = o => { punch(o); if (o.voice && o.voice.length) setTimeout(() => AudioFX.voice(o.voice), 380); };
      lastCut = lastCut.then(() => T.cutImage(list, { hold, onShow }));
      return lastCut;
    }

    /* ---------- 카드 (패 받침) ---------- */
    const trayEl = document.createElement('div');
    trayEl.id = 'tray'; trayEl.className = 'locked'; trayEl.hidden = true;
    $('#tray') && $('#tray').remove();
    $('#stageWrap').after(trayEl);
    let cardWaiter = null, trayLocked = true;
    function lockTray(v) {
      trayLocked = v;
      trayEl.classList.toggle('locked', v);
      trayEl.querySelectorAll('.card').forEach(b => { b.classList.add('tap-target'); b.classList.toggle('armed', !v && !b.classList.contains('used')); });
    }
    function buildTray() {
      trayEl.innerHTML = '';
      const order = FRIENDS.map((_, i) => i);
      for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      order.forEach(i => {
        const f = FRIENDS[i];
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'card'; b.id = 'card-' + f.id;
        b.innerHTML = `<img src="${A('v3w/pj3_friend_' + f.id + '.webp')}" alt=""><span>${T.tr(f.name)}</span>`;
        b.addEventListener('pointerdown', e => {
          e.stopPropagation();
          if (trayLocked || !cardWaiter) {
            // 연출 중에 눌러도 무반응이면 답답하다 — 살짝 흔들고 톡 소리만
            AudioFX.tap(); b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge');
            return;
          }
          if (b.classList.contains('used')) { AudioFX.tap(); return; }
          const w = cardWaiter; cardWaiter = null; lockTray(true); w(i);
        });
        trayEl.appendChild(b);
      });
      trayEl.hidden = false;
      lockTray(true);
    }
    const waitCard = () => new Promise(res => { cardWaiter = res; lockTray(false); T.autoDo(1800, () => { const f = FRIENDS[stageI], c = f && document.getElementById('card-' + f.id); c && c.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1, isPrimary: true })); }); }); // 자동 재생: 차례 맞는 친구 카드를 대신 고른다

    /* ---------- 건너뛰기 버튼 (인트로, 1초 꾹) ---------- */
    let skipRequested = false;
    $('#skipBtn') && $('#skipBtn').remove();
    const skipBtn = document.createElement('button');
    skipBtn.id = 'skipBtn'; skipBtn.type = 'button'; skipBtn.hidden = true;
    skipBtn.innerHTML = `<span>${T.tr('꾹 눌러 건너뛰기')}</span>`;
    T.root.appendChild(skipBtn);
    let skipTimer = null;
    const cancelSkip = () => { clearTimeout(skipTimer); skipTimer = null; skipBtn.classList.remove('holding'); };
    skipBtn.addEventListener('pointerdown', e => {
      e.stopPropagation(); AudioFX.tap(); skipBtn.classList.add('holding');
      skipTimer = setTimeout(() => { cancelSkip(); skipRequested = true; Narrator.stop(); }, 1000);
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => skipBtn.addEventListener(ev, cancelSkip));

    /* ---------- 등장인물 만들기 ---------- */
    const granny = makeGranny();
    FRIENDS.forEach(f => { friends[f.id] = makeFriend(f); });
    const rolled = makeRolled();
    const tiger = makeTiger();
    T.world.appendChild(granny.pos); // 할멈은 친구들 앞
    T.world.appendChild(tiger.pos);
    T.world.appendChild(rolled.pos);
    /* 물독 위 자라: 호랑이가 물독에 얼굴을 넣는 1단계(코를 앙!)에만 호랑이 앞, 그 밖에는 호랑이 뒤.
       2026-10-29 사용자: 늘 맨 앞이라 호랑이가 물독 앞에 서면 자라가 호랑이 등 위에 떠 보였다 */
    const jaraZ = front => (front ? T.world.appendChild(friends.jara.pos) : T.world.insertBefore(friends.jara.pos, tiger.pos));
    jaraZ(false);
    let stageI = 0, misses = 0;

    /* 대사 연출: 목소리 주인에게 카메라가 가고, 말하는 쪽과 듣는 쪽이 서로 마주 본다 */
    T.faceArt({ jeolgu: '../../assets/v3w/pj3_jeolgu_face.webp', jara: '../../assets/v3w/pj3_jara_face.webp' }); // 말풍선 얼굴 전용 그림(2026-11-22): 첫 그림이 얼굴이 아니거나 무대에 없을 때도 같은 얼굴
    /* 2026-12-08: 말하는 인물 확대(director 카메라)는 세로에서 시점 이동(see)과 싸워 인물이 잘리므로 쓰지 않는다.
       대신 말하는 인물이 세로 화면 밖(또는 반만 보임)일 때만 see 로 그쪽에 옮기고, 듣는 인물은 되도록 함께. 가로는 엔진이 원래 카메라를 움직이지 않는다(얼굴 띄우기·마주 보기만) */
    const CAST = { halmi: granny, tiger, ...friends };
    let spkRole = null;
    const inView = a => { const s = spanOf(a); if (!s) return true; const m = new DOMMatrix(getComputedStyle(cam).transform), c = (500 - m.e) / (m.a || 1), hw = T.viewWidth() / 2 / (m.a || 1); return s[0] >= c - hw - 2 && s[1] <= c + hw + 2; };
    const speakSee = r => {
      const a = CAST[r]; if (!a || !P() || camBusy || !spanOf(a) || +(a.pos.style.opacity || 1) < .05 || inView(a)) return;
      const li = r === 'halmi' ? tiger : granny;
      see([a], [li], 700);
    };
    T.director({
      cast: CAST,
      listener: r => { spkRole = r; return r === 'halmi' ? 'tiger' : 'halmi'; },
      camTo: () => { const r = spkRole; setTimeout(() => speakSee(r), 0); },
    });

    /* ================= 읽어 주기 (docs/READ_MODE.md): 대본 read_script_el.json 의 동사 → 놀이판 연출을 감싼 얇은 함수 ================= */
    const num = v => +v;
    let readDusk = null;
    const fact = id => friends[id].act; // (아래 놀이판의 act 는 이 분기 뒤에 만들어진다)
    const atGranny = { cook: () => POS.grannyCook, corner: () => POS.grannyCorner, door: () => DOOR_X[scene] ?? POS.grannyCook };
    const tigerShow = () => { tiger.pos.style.opacity = 1; };
    /* 읽어 주기도 놀이판과 같은 방향(2026-10-24): 밭은 늘 오른쪽, 호랑이가 없는 부엌·마당은 장면 방향, 호랑이와 있으면 예전처럼 왼쪽(뒤에서 호랑이 쪽으로 돌린다) */
    const tigerHidden = () => tiger.pos.style.opacity === '0';
    const gFace = () => (scene === 'A' ? GRANNY_FACE.A : tigerHidden() ? (GRANNY_FACE[scene] || 'left') : 'left');
    const grannyFacesTiger = () => { if (scene === 'B1' && granny.x === POS.grannyCorner && tiger.pos.style.opacity !== '0') faceTo(granny, tiger); };
    const friendHome = fr => { fr.act.style.transform = ''; fr.pos.classList.remove('party'); fr.shown = true; fr.pos.style.display = FRIEND_SET[fr.id] === scene ? '' : 'none'; };
    const enterFriend = async id => {
      const fr = friends[id], set = FRIEND_SET[id];
      fr.shown = true; fr.pos.style.display = '';
      const doorDx = DOOR_X[set] - fr.gx, groundDy = Math.max(0, 520 - fr.gy);
      see([homeOf(id)], [granny], T.readInstant() ? 0 : Math.max(500, Math.abs(doorDx) * 3));   // 세로: 문에서 들어오는 친구가 숨을 자리로 시점을 함께 옮긴다
      await anim(fr.act, [{ transform: `translate(${doorDx}px, ${groundDy}px)` }, { transform: `translate(0px, ${groundDy}px)` }],
        { duration: Math.max(500, Math.abs(doorDx) * 3), easing: 'ease-out' });
      if (groundDy > 4) {
        AudioFX.tap();
        await anim(fr.act, [{ transform: `translate(0px, ${groundDy}px)` }, { transform: `translate(0px, ${groundDy * .4 - 24}px)` }, { transform: 'translate(0px, 0px)' }],
          { duration: Math.max(420, groundDy * 2.2), easing: 'ease-in-out' });
      }
      fr.act.style.transform = '';
      bounceFriend(id);
    };
    /* 친구가 치는 순간 (놀이판 SUCCESS 에서 컷·호랑이 반응을 뺀 앞부분 — 컷과 반응은 대본의 cut:·tiger: 동사가 맡는다) */
    const STRIKE = {
      async bam() {
        const dx = tigerHeadX() - FR.bam.x;
        AudioFX.pop();
        await anim(fact('bam'), [{ transform: 'translate(0px,0px)' }, { transform: `translate(${dx * .5}px,-120px) rotate(180deg)` }, { transform: `translate(${dx}px,-80px) rotate(360deg)` }], { duration: 550, easing: 'ease-out' });
        elHit(); elfx('el_big_bonk', .95, () => AudioFX.bonk());
        impact(tigerHeadX(), 390, '톡!');
        // 알밤은 컷이 떠 있는 동안 제자리로 돌아간다
        sleep(600).then(() => anim(fact('bam'), [{ transform: `translate(${dx}px,-80px)` }, { transform: `translate(${dx * .4}px,-140px) rotate(-180deg)` }, { transform: 'translate(0px,0px) rotate(-360deg)' }], { duration: 500, easing: 'ease-in' })).then(() => { fact('bam').style.transform = ''; });
      },
      async jara() {
        jaraZ(true); // 무는 순간은 호랑이 앞
        AudioFX.chomp();
        await anim(fact('jara'), [{ transform: 'translate(0px,0px)' }, { transform: 'translate(-8px,-30px) rotate(-20deg)' }, { transform: 'translate(0px,0px)' }], { duration: 450, easing: 'ease-out' });
        impact(300, 380, '앙!');
      },
      async ddong() {
        AudioFX.slide();
        impact(440, 440, '미끌~', '#4f7d46');
        await tiger.move(POS.tigerStage[3], 520, 500, 'ease-in');
      },
      async songgot() {
        AudioFX.poke();
        await anim(fact('songgot'), [{ transform: 'translate(0px,0px)' }, { transform: 'translate(0px,-18px)' }, { transform: 'translate(0px,0px)' }], 260);
      },
      async jeolgu() {
        const dx = tigerHeadX() - FR.jeolgu.x, dy = jeolguDrop();
        AudioFX.slide();
        await anim(fact('jeolgu'), [{ transform: 'translate(0px,0px)' }, { transform: `translate(${dx}px,${dy}px) rotate(14deg)` }], { duration: 420, easing: 'ease-in' });
        impact(tiger.x - 40, 370, '쿵!');
        anim(tiger.body, [{ transform: 'translateY(0px)' }, { transform: 'translateY(10px) scaleY(.9)' }, { transform: 'translateY(0px)' }], 380);
        sleep(900).then(() => anim(fact('jeolgu'), [{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'translate(0px,0px)' }], { duration: 450, easing: 'ease-out' })).then(() => { fact('jeolgu').style.transform = ''; });
      },
      myeongseok: () => FRIEND_ACT.roll('myeongseok'),
      jige: () => FRIEND_ACT.carry('jige'),
    };
    const FRIEND_ACT = {
      enter: id => { if (tigerHidden() && granny.pos.style.display !== 'none') granny.face(friends[id].gx < granny.x ? 'left' : 'right'); return enterFriend(id); }, // 알밤만 왼쪽(아궁이)
      hop: id => bounceFriend(id),
      hide: id => { const fr = friends[id]; fr.shown = false; fr.pos.style.display = 'none'; },
      strike: id => STRIKE[id] && STRIKE[id](),
      async roll(id) { // 멍석이 돌돌 말린다 (호랑이를 감싸는 것은 tiger:rolled)
        elfx('el_mat_roll', .9, () => AudioFX.roll());
        await anim(fact(id), [{ transform: 'translate(0px,0px) rotate(0deg)' }, { transform: 'translate(-10px,-40px) rotate(-360deg) scale(1.25)' }, { transform: 'translate(0px,-6px) rotate(-720deg) scale(1.1)' }], { duration: 900, easing: 'ease-in-out' });
      },
      async carry(id) { // 지게가 다가가 멍석말이 호랑이를 지고 물가로 (풍덩은 tiger:splash)
        await anim(fact(id), [{ transform: 'translate(0px,0px)' }, { transform: 'translate(-45px,0px)' }], { duration: 500, easing: 'ease-in-out' });
        AudioFX.sfx('step_wood', .8);
        amb('waves', .2, 4);
        if (rolled.pos.style.display === 'none') { rolled.place(POS.rolledSpot, 520); rolled.pos.style.display = ''; }
        await Promise.all([
          rolled.move(930, 475, 1700),
          anim(fact(id), [{ transform: 'translate(-45px,0px)' }, { transform: 'translate(215px,0px)' }], { duration: 1700, easing: 'ease-in-out' }),
          shot([880, 440, 1.4], [at(rolled, 930)], [friends.jige], 1700),
        ]);
      },
    };
    const TIGER_WALK = {
      0: () => Promise.all([
        walk(tiger, POS.tigerStage[0], 240),
        walk(granny, POS.grannyCorner, 300).then(() => grannyMood('scared')), // 그 틈에 할멈은 반대편 구석으로
      ]),
      1: async () => { tigerEyesHurt(true); await walk(tiger, POS.tigerStage[1], 380); jaraZ(true); },
      2: async () => { tigerEyesHurt(false); tiger.face('left'); await walk(tiger, POS.tigerStage[2], 300, false); jaraZ(false); }, // 물독을 본 채 뒷걸음질
      3: () => tiger.move(POS.tigerStage[3], 520, 500, 'ease-in'), // 쇠똥을 밟고 쭈르륵
      4: async () => { // 문 쪽으로 도망치다 구석의 할멈을 폴짝 뛰어넘는다
        const over = sleep(Math.max(0, (POS.grannyCorner - 60 - tiger.x) / 360 * 1000)).then(() => {
          if (granny.pos.style.display !== 'none') grannyMood('scared');
          sfx('whistle_up', .7);
          return anim(tiger.body, [{ transform: 'translateY(0px)' }, { transform: 'translateY(-120px)', offset: .5 }, { transform: 'translateY(0px)' }], { duration: 520, easing: 'ease-in-out' });
        });
        // 커진 호랑이(부엌 1.8배)가 문 앞에 서면 구석의 할멈과 겹쳐서, 뛰어넘은 뒤 할멈이 왼쪽으로 비켜선다(2026-11-01)
        const aside = over.then(() => granny.pos.style.display !== 'none' && walk(granny, POS.grannyCorner - 110, 300).then(() => faceTo(granny, tiger)));
        await Promise.all([walk(tiger, POS.tigerStage[4], 360), over, aside]);
      },
      5: () => walk(tiger, POS.tigerStage[5], 260),
      6: () => walk(tiger, POS.tigerStage[6], 260),
    };
    /* 세로 읽어 주기 카메라(대본의 cam: 동사): 확대 없이 see 로. 'wide' 는 장면에서 지금 주인공(호랑이가 있으면 호랑이, 없으면 할멈)을 꼭, 나머지는 되도록 */
    const shownFriends = () => Object.values(friends).filter(f => f.pos.style.display !== 'none');
    const tigerOn = () => tiger.pos.style.opacity !== '0' && tiger.x > -40 && tiger.x < 1040;
    function readSee(a, b, dur) {
      if (a === 'friend') return see([friends[b]], [granny], dur);
      if (a === 'station') return stationSee(+b, dur, tiger.x);
      if (a === 'pair') return see([tiger], [granny], dur);
      if (a === 'wide' || friends.bam.pos.classList.contains('party')) {
        if (friends.bam.pos.classList.contains('party')) return see([friends.ddong], [granny, ...shownFriends()], dur);   // 잔치: 가운데 친구들 쪽(모두는 한 화면에 안 들어온다)
        if (rolled.pos.style.display !== 'none') return see([rolled], [friends.jige], dur);
        if (tigerOn()) return see([tiger], [granny], dur);
        if (granny.pos.style.display !== 'none') return see([granny], shownFriends(), dur);
        const fs = shownFriends(); return see(fs.length ? [fs[0]] : [500], fs, dur);
      }
      const x = String(a).split(',').map(num)[0];
      if (x >= 800 && rolled.pos.style.display !== 'none') return see([at(rolled, 930)], [friends.jige], dur);   // 지게가 멍석말이를 지고 물가로
      return pcam(x, dur);
    }
    const READ_ACTS = {
      set: k => { setScene(k); if (daylight && readDusk != null) setDusk(readDusk); }, // 부엌 저녁 빛은 다음 부엌 장면에도 이어진다
      daylight: m => { readDusk = m === 'dusk' ? .25 : 0; setDusk(readDusk, T.readInstant() ? 0 : 1200); },
      cam(a, b) {
        if (P()) return readSee(a, b, T.readInstant() ? 0 : 800);
        const go = (x, y, z) => (T.readInstant() ? camSnap(x, y, z) : camTo(x, y, z, 800));
        if (a === 'wide') return T.readInstant() ? camSnap(500, 280, 1) : camWide(700);
        if (a === 'friend') { if (T.readInstant()) { const f = friends[b]; return camSnap(f.gx, f.gy + f.by + f.h / 2 - 20, Math.min(2.6, Math.max(1.6, (560 * .3) / f.h))); } return camFriend(b, 650); }
        if (a === 'station') return go(...stationCam(+b, tiger.x));
        if (a === 'pair') return camPair(T.readInstant() ? 0 : 700);
        const [x, y, z] = String(a).split(',').map(num);
        return go(x, y, z || 1);
      },
      granny(a, b) {
        if (a === 'at') { granny.place(atGranny[b] ? atGranny[b]() : num(b), 520); granny.pos.style.display = ''; granny.pos.style.opacity = 1; granny.face(gFace()); grannyFacesTiger(); return; }
        if (a === 'walk') return walk(granny, num(b), 260).then(() => granny.face(scene === 'A' ? GRANNY_FACE.A : 'left'));
        if (a === 'hop') return granny.hop(22, 420);
        if (a === 'hide') { granny.pos.style.display = 'none'; return; }
        if (a === 'show') { granny.pos.style.display = ''; granny.pos.style.opacity = 1; return; }
        if (a === 'hoe' || a === 'ladle') { granny.base = a; grannyPose(null); return; }
        if (a === 'offer') { grannyPose('offer'); return; }
        if (a === 'scared' && scene === 'B1' && tiger.pos.style.opacity !== '0') faceTo(granny, tiger);
        if (a === 'cry' && scene !== 'A' && tigerHidden() && granny.pos.style.display !== 'none') granny.face(GRANNY_FACE[scene] || 'left'); // 알밤 쪽을 본 뒤 다시 장면 방향
        grannyMood(a); // cook · cry · scared · happy
      },
      async tiger(a, b) {
        if (a === 'hide') { parkTiger(); return; }
        if (a === 'enter') { // 팥밭: 오른쪽에서 걸어 들어와 할멈 앞에 버틴다
          tiger.place(POS.tigerEnter, 520); tigerShow();
          await walk(tiger, fieldTigerX(), 340);
          tiger.face('left'); granny.face('right');
          elHit(); AudioFX.thud(); T.shake(); granny.hop(26, 420);
          return;
        }
        if (a === 'exit') { await walk(tiger, POS.tigerEnter, 340); parkTiger(); granny.face(gFace()); return; }
        if (a === 'at') {
          if (b === 'door') {
            tiger.pos.style.opacity = 0;
            tiger.place(scene === 'B2' ? DOOR_X.B2 + 30 : DOOR_X.B1 - 25, 520); tiger.face('left');
            if (!T.readInstant()) { await sleep(150); tigerShow(); T.shake(); } else tigerShow();
            see([tiger], null, T.readInstant() ? 0 : 600); // 세로 화면: 문가의 호랑이가 보이게(부엌·마당 모두)
            if (scene === 'B1' && granny.pos.style.display !== 'none') granny.face('right');
            return;
          }
          tiger.place(POS.tigerStage[+b], 520); tiger.face('left'); tigerShow(); grannyFacesTiger(); jaraZ(+b === 1);
          return;
        }
        if (a === 'walk') {
          const w = TIGER_WALK[+b];
          if (w) await w(); else await walk(tiger, POS.tigerStage[+b] ?? num(b), 300);
          if (+b !== 2) tiger.face('left');
          grannyFacesTiger();
          return;
        }
        if (a === 'hop') return tiger.hop(b ? num(b) : 34, b ? 550 : 400);
        if (a === 'shiver') {
          elfx('whistle_wobble', .7, () => AudioFX.whimper());
          tiger.art.classList.add('shiver');
          tiger.hop(20, 420);
          await tiger.move(tiger.x + 26, 520, 420);
          await sleep(350);
          tiger.art.classList.remove('shiver');
          return;
        }
        if (a === 'dip') { // 눈을 씻으려고 물독에 얼굴을 쏙 (두 번)
          const dip = [{ transform: 'translate(0px,0px) rotate(0deg)' }, { transform: 'translate(-10px,14px) rotate(24deg)', offset: .35 }, { transform: 'translate(-10px,14px) rotate(24deg)', offset: .6 }, { transform: 'translate(0px,0px) rotate(0deg)' }];
          await anim(tiger.body, dip, { duration: 1500, easing: 'ease-in-out' });
          await sleep(300);
          await anim(tiger.body, dip, { duration: 1500, easing: 'ease-in-out' });
          return;
        }
        if (a === 'rolled') { // 멍석이 호랑이를 감쌌다: 호랑이 그림 대신 멍석말이 그림
          pose(null); tiger.pos.style.opacity = 0;
          const m = friends.myeongseok; m.pos.style.display = 'none'; m.shown = false; m.act.style.transform = '';
          rolled.place(POS.rolledSpot, 520); rolled.pos.style.display = '';
          await anim(rolled.body, [{ transform: 'rotate(-6deg)' }, { transform: 'rotate(6deg)' }, { transform: 'rotate(-4deg)' }, { transform: 'rotate(0deg)' }], 700);
          return;
        }
        if (a === 'splash') { // 지게가 멍석째 바다에 풍덩
          rolled.pos.removeAttribute('transform');
          await anim(rolled.pos, [
            { transform: `translate(${rolled.x}px,${rolled.y}px) rotate(0deg)` },
            { transform: 'translate(965px,405px) rotate(160deg)' },
            { transform: 'translate(970px,505px) rotate(340deg) scale(.55)' },
          ], { duration: 800, easing: 'ease-in' });
          rolled.pos.style.display = 'none'; rolled.pos.style.transform = ''; rolled.place(POS.rolledSpot, 520);
          elHit(); AudioFX.splash();
          impact(950, 420, '풍덩!', '#3e6a8a');
          const sp = el('g', { transform: 'translate(962,478)' }, T.fx);
          img(sp, 'v3w/pj_splash.webp', -35, -56, 70, 60); // 물보라 그림
          anim(sp, [{ opacity: 0 }, { opacity: 1 }, { opacity: 1 }, { opacity: 0 }], 900).then(() => sp.remove());
          anim(fact('jige'), [{ transform: 'translate(215px,0px)' }, { transform: 'translate(0px,0px)' }], { duration: 900, easing: 'ease-in-out' }).then(() => { fact('jige').style.transform = ''; });
          return;
        }
        if (a === 'pose') { pose(b === 'none' ? null : b); return; }
        if (a === 'eyehurt') { tigerEyesHurt(b !== 'off'); return; }
        if (a === 'dizzy') { dizzy(b !== 'off'); return; }
        console.warn('[read] tiger 동사 모름:', a, b);
      },
      friend: (id, a) => (FRIEND_ACT[a] ? FRIEND_ACT[a](id) : console.warn('[read] friend 동사 모름:', id, a)),
      async friends(all, a) {
        if (a === 'hidden') { Object.values(friends).forEach(friendHome); return; }
        if (a === 'party') {
          const GATHER = { jara: 395, bam: 445, ddong: 495, songgot: 625, jeolgu: 670, myeongseok: 735, jige: 810 };
          Object.values(friends).forEach(fr => fr.pos.classList.add('party'));
          FRIENDS.forEach(f => friendTo(f.id, GATHER[f.id], 0, true));
          return;
        }
        if (a === 'hop') {
          for (const f of FRIENDS) { const s = FINALE_SFX[f.id]; s && AudioFX[s] && AudioFX[s](); friends[f.id].hop(26, 500); await sleep(260); }
        }
      },
      rolled: a => { rolled.pos.style.display = a === 'show' ? '' : 'none'; },
      cut: id => showCut(id, 2600, id !== 'myeongseok'),
      fx: n => { if (n === 'slide') sfx('whistle_down', .7); if (n === 'finale') return finaleMusic();
        if (n === 'roll') return void elfx('el_mat_roll', .9, () => AudioFX.roll()); if (n === 'bonk') { elHit(); return void elfx('el_big_bonk', .95, () => AudioFX.bonk()); } if (n === 'thud') elHit(); // 멍석 돌돌·알밤 콩은 녹음으로(2026-11-21)
        if (n === 'jingle') return void elfx('el_jingle', .8, () => AudioFX.jingle());
        return n === 'win' ? AudioFX.sting('win') : AudioFX[n] && AudioFX[n](); },
      pop(spec) {
        const [x, y, ...w] = String(spec).split(','), word = w.join(',');
        impact(x === 'tiger' ? tiger.x + 30 : num(x), num(y), word, word === '어흥!' ? '#c0392b' : undefined);
      },
      shake: () => T.shake(),
      confetti: () => T.confetti(),
    };
    if (T.reading()) intro.go(300); // 시작 음악 (읽어 주기)
    if (T.reading()) { const rr = await T.readPlay(READ_ACTS); await finaleWait(); elOff(2); try { AudioFX.stopAmbient(.5); } catch (e) { /* 무시 */ } return rr; }

    /* ================= 시작: 종이 조리개가 열리며 낮 팥밭이 보인다 ================= */
    async function openScene() {
      setScene('A');
      grannyMood('cook');
      granny.place(POS.grannyCook, 520); parkTiger();
      granny.face(GRANNY_FACE.A); // 장면 안에서 한 방향(§5-1)
      if (P()) see([granny], null, 0); else camSnap(500, 280, 1);
      await sleep(300);
      await T.curtain(true);
      intro.go(); // 시작 음악 (놀이)
    }

    /* ================= 인트로 ================= */
    async function playIntro() {
      skipBtn.hidden = false;
      const beats = [];
      // 1. 낮 — 팥밭에서 일하는 할멈 클로즈업
      beats.push(async () => {
        grannyMood('cook');
        await shot([300, 400, 1.3], [granny], null, 1100);
        await say(INTRO.opening[0]);
        await say('팥밭에는 빨간 팥이 주렁주렁 열렸어요.');
        await say('할멈은 호미로 콕콕 김을 매며 콧노래를 흥얼흥얼 불렀지요.');
      });
      // 2. 호랑이 등장 — 와이드로 빠졌다가 호랑이 쪽으로
      beats.push(async () => {
        if (!P()) await camWide(700);
        AudioFX.growl();
        tiger.pos.style.opacity = 1;
        await walk(tiger, fieldTigerX(), 340);   // 세로: 걸어 들어오는 호랑이를 따라 시점이 옮겨 간다(walk)
        tiger.face('left');
        granny.face('right');
        grannyMood('scared');
        impact(tiger.x + 30, 170, '어흥!', '#c0392b');
        elHit(); AudioFX.thud(); T.shake();
        granny.hop(26, 420);
        // 세로: 둘이 한 화면에 안 들어오므로 '어흥!' 뒤에 놀라 뒷걸음치는 할멈 쪽으로 옮겨 보여 주고, 호랑이 대사에서 다시 호랑이(아래 camPair)
        if (P()) await sleep(350);
        const gBack = see([at(granny, granny.x - 24)], null, 700);
        // 호랑이를 본 채 뒤로 밀린다(보는 쪽은 그대로, 2026-10-24 방향 고정)
        await granny.move(granny.x - 24, 520, 420, 'ease-out');
        granny.art.style.transition = 'rotate .22s ease-in';
        granny.art.style.rotate = '-24deg';
        await sleep(240); // 기우는 할멈(rotate .22s)까지 상자에 담도록
        if (P()) { await gBack; await sleep(500); }
        await camPair(P() ? 900 : 600); // 할멈이 떠는 모습과 호랑이를 함께 (가로는 확대 없이 와이드)
        await say(INTRO.opening[1]);
        await say('할멈은 깜짝 놀라 호미를 떨어뜨렸어요. 다리가 후들후들 떨렸지요.');
      });
      // 3. 약속 — 와이드, 호랑이 퇴장
      beats.push(async () => {
        granny.art.style.transition = 'rotate .35s ease-out';
        granny.art.style.rotate = '0deg';
        await sleep(360);
        granny.art.style.transition = ''; granny.art.style.rotate = '';
        grannyMood('cook');
        await shot([500, 280, 1], [granny], [tiger], 700);   // 세로: 말하는 할멈(호랑이는 되도록)
        await say(INTRO.opening[2]);
        await walk(tiger, POS.tigerEnter, 340);
        parkTiger();
        granny.face(GRANNY_FACE.A); // 호랑이가 사라진 산길(오른쪽)을 계속 바라본다
      });
      // 4. 동짓날 저녁 — 낮 팥밭에서 저녁 부엌으로
      beats.push(async () => {
        await T.sceneCard('동짓날 저녁', () => {
          setScene('B1');
          granny.place(POS.grannyCook, 520); granny.face(GRANNY_FACE.B1);
          grannyMood('cry');
          setDusk(.25);
          if (P()) see([granny], null, 0); else camSnap(240, 430, 1.6);
        }, granny.pos);
        await say(INTRO.opening[3]);
        await say('보글보글, 구수한 팥죽 냄새가 부엌에 가득했지요.');
        await say('"오늘 밤 호랑이가 오면 나는 어떡하지."');
        await say('그때 부엌문 밖에서 작은 소리가 들렸어요.');
      });
      // 5~11. 친구들 등장 — 와이드로 입장을 보여주고 숨는 곳을 클로즈업
      FRIENDS.forEach(f => beats.push(async () => {
        if (skipRequested) return;
        const set = FRIEND_SET[f.id];
        if (set === 'B2' && scene !== 'B2') await T.sceneCard('마당', () => { setScene('B2'); if (P()) see([granny], null, 0); }, granny.pos);
        if (!P()) await camWide(500);
        sfx('chime_up', .45); // 친구 등장(옛 합성 징글 → 녹음, 2026-10-30)
        const fr = friends[f.id];
        fr.shown = true; fr.pos.style.display = '';
        // 세트의 문에서 들어와 바닥을 따라 걸어온 뒤, 숨는 자리로 폴짝 오른다
        const doorDx = DOOR_X[set] - fr.gx;
        const groundDy = Math.max(0, 520 - fr.gy);
        see([homeOf(f.id)], [granny], Math.max(500, Math.abs(doorDx) * 3));   // 세로: 문에서 들어오는 친구를 따라 숨을 자리로(팥죽을 건네는 할멈은 되도록)
        await anim(fr.act, [{ transform: `translate(${doorDx}px, ${groundDy}px)` }, { transform: `translate(0px, ${groundDy}px)` }],
          { duration: Math.max(500, Math.abs(doorDx) * 3), easing: 'ease-out' });
        if (groundDy > 4) {
          AudioFX.tap();
          await anim(fr.act, [{ transform: `translate(0px, ${groundDy}px)` }, { transform: `translate(0px, ${groundDy * .4 - 24}px)` }, { transform: 'translate(0px, 0px)' }],
            { duration: Math.max(420, groundDy * 2.2), easing: 'ease-in-out' });
        }
        fr.act.style.transform = '';
        camFriend(f.id, 650);
        bounceFriend(f.id);
        const was = [...Object.entries(granny.poses)].find(([, im]) => im.style.display !== 'none');
        granny.face(fr.gx < granny.x ? 'left' : 'right'); // 알밤(아궁이, 할멈 왼쪽)이 올 때만 왼쪽, 나머지는 오른쪽
        grannyPose('offer'); // 팥죽 한 그릇을 건넨다
        await say(f.intro);
        grannyPose(was ? was[0] : null);
        granny.face(GRANNY_FACE[scene] || 'right');
      }));

      for (const beat of beats) {
        if (skipRequested) break;
        await beat();
        if (skipRequested) break;
        await sleep(350);
      }
      // 건너뛰었든 아니든 인트로 끝 상태로 정리
      Narrator.stop();
      granny.art.style.transition = ''; granny.art.style.rotate = '';
      Object.values(friends).forEach(fr => { fr.shown = true; fr.act.style.transform = ''; });
      if (scene === 'A') setScene('B1'); else setScene(scene);
      parkTiger();
      granny.place(POS.grannyCook, 520); granny.face(GRANNY_FACE.B1);
      grannyMood('cry');
      setDusk(0, 900, skipRequested ? 1 : .25);
      await shot([500, 280, 1], [granny], shownFriends(), 600);   // 세로: 도와 달라고 말하는 할멈
      // 호랑이가 오기 전, 숨은 친구들에게 작전 속삭이기 (놀이 설명)
      await say(INTRO.help);
      skipBtn.hidden = true;
    }

    /* ================= 놀이 ================= */
    let nextPrompt = null, firstLure = null;   // 다음 카드 안내(T.ask 로 읽는다) / 처음 안내 음성(걷는 동안 읽는 중)
    async function beginPlay(replay) {
      stageI = 0; misses = 0;
      buildTray();
      if (replay) {
        // 다시 보기: 덮인 종이 뒤에서 무대를 차려 두고 종이 조리개를 연다
        Object.values(friends).forEach(fr => { fr.shown = true; });
        setScene('B1');
        setDusk(0);
        granny.place(POS.grannyCook, 520); grannyMood('cry');
        parkTiger();
        if (P()) see([at(tiger, DOOR_X.B1 - 25)], null, 0); else camSnap(500, 280, 1);
        await sleep(300);
        await T.curtain(true);
      } else {
        await T.sceneCard('깜깜한 밤', () => {
          setScene('B1');
          setDusk(0);
          if (P()) { tiger.place(DOOR_X.B1 - 25, 520); see([at(tiger, DOOR_X.B1 - 25)], null, 0); } else camSnap(500, 280, 1);   // 세로: 호랑이가 나타날 부엌문 쪽
        });
      }
      AudioFX.growl(); if (!T.reading()) setTimeout(() => elfx('el_tiger_sneak', .7), 900); // 밤에 돌아온 호랑이: 살금살금 악당 금관
      const arrive = say(INTRO.tigerBack);
      // 호랑이가 부엌문을 벌컥 열고 들어와 문가에 버티고 선다
      tiger.pos.style.opacity = 0;
      tiger.place(DOOR_X.B1 - 25, 520); tiger.face('left');
      await sleep(150);
      tiger.pos.style.opacity = 1;
      T.shake();
      impact(DOOR_X.B1 - 25, 340, '어흥!', '#c0392b');
      see([tiger], null, 600); // 세로 화면: 문가의 호랑이
      grannyMood('scared'); granny.face('right');
      await arrive;
      await say('"할멈, 약속대로 왔다. 팥죽을 먹고 나서 너를 잡아먹겠다!"');
      // 할멈의 말에 이끌려 호랑이가 아궁이로 가고, 그 틈에 할멈은 반대편 구석으로 피한다
      const lure = say(PROMPTS[0]);   // 할멈 대사로 시작: 세로에서는 director(speakSee)가 화면 밖 할멈 쪽으로 옮긴다
      await sleep(1400);
      await Promise.all([
        walk(tiger, POS.tigerStage[0], 240),
        walk(granny, POS.grannyCorner, 300).then(() => grannyMood('scared')),
        /* 세로: 둘이 엇갈려 걷는다(할멈 → 구석 660, 호랑이 → 아궁이 270, 한 화면에 안 들어옴). 아직 말하는 할멈을 따라 구석으로 갔다가,
           할멈 대사가 끝날 무렵(호랑이가 아궁이에 닿을 때) 아궁이 앞 호랑이와 알밤 쪽으로 옮긴다 */
        P() ? (async () => { await see([at(granny, POS.grannyCorner)], [at(tiger, POS.tigerStage[0])], 1200); await sleep(900); await stationSee(0, 1100); })() : station(0, 1300),
      ]);
      tiger.face('left');
      faceTo(granny, tiger);
      // 안내가 끝나길 기다리지 않는다: 카드는 안내를 듣는 순간부터 눌린다(진행 루프의 firstLure). 자동 재생·검증은 예전처럼 끝까지 읽는다
      if (T.autoplay() || new URLSearchParams(location.search).get('verify') === '1') await lure; else firstLure = lure;
    }

    async function handleCorrect(idx) {
      const f = FRIENDS[idx];
      AudioFX.ding();
      const card = $('#card-' + f.id);
      card.classList.add('used'); card.classList.remove('hint');
      misses = 0;
      await SUCCESS[f.id]();
      showWound(idx); // 맞은 자리마다 상처가 남는다
      await say(f.success);
      stageI++;
      if (stageI >= FRIENDS.length) return;
      await ADVANCE[stageI]();
      if (scene === 'B1') faceTo(granny, tiger); // 할멈은 구석에서도 늘 호랑이 쪽을 본다
      nextPrompt = PROMPTS[stageI];   // 안내는 진행 루프에서 T.ask 로: 카드를 연 채 읽는다
    }

    async function handleWrong(idx) {
      const f = FRIENDS[idx], fr = friends[f.id];
      if (FRIEND_SET[f.id] === scene) {
        await shot([fr.gx, fr.gy + fr.by / 2, 1.45], [fr], [tiger], 550); // 헛수고하는 친구에게 컷
        await FAIL[f.id]();
        impact(fr.gx, fr.gy + fr.by - 30, '어라?', '#7a6a55');
      }
      // 다른 세트의 친구를 눌러도 비웃는 컷은 항상 뜬다
      await showCut('wrong_' + f.id, 2800);
      AudioFX.miss();
      await say(f.fail);
      misses++;
      await station(stageI, 550, tiger.x); // 호랑이에게 컷백
      await giveHelp();
    }
    /* 틀릴수록 더 도와준다: 1회 = 장소 힌트, 2회부터 = 정답 카드·친구가 들썩이며 이름을 알려줌 */
    async function giveHelp() {
      const help = HELP[stageI];
      if (misses === 1) { nextPrompt = help.where; return; }
      const id = FRIENDS[stageI].id;
      const card = $('#card-' + id);
      if (card) card.classList.add('hint');
      if (FRIEND_SET[id] === scene) bounceFriend(id);
      sfx('ding_glock', .45); // 힌트(옛 합성 징글 → 녹음)
      nextPrompt = help.who;
    }

    /* ===== 정답 연출 ===== */
    const act = id => friends[id].act;
    const SUCCESS = {
      async bam() {
        const dx = tigerHeadX() - FR.bam.x;
        AudioFX.pop();
        await anim(act('bam'), [{ transform: 'translate(0px,0px)' }, { transform: `translate(${dx * .5}px,-120px) rotate(180deg)` }, { transform: `translate(${dx}px,-80px) rotate(360deg)` }], { duration: 550, easing: 'ease-out' });
        elHit(); elfx('el_big_bonk', .95, () => AudioFX.bonk());
        impact(tigerHeadX(), 390, '톡!');
        await showCut('bam');
        tigerEyesHurt(true);
        elfx('whistle_wobble', .7, () => AudioFX.whimper());
        tiger.hop(34, 400);
        await anim(act('bam'), [{ transform: `translate(${dx}px,-80px)` }, { transform: `translate(${dx * .4}px,-140px) rotate(-180deg)` }, { transform: 'translate(0px,0px) rotate(-360deg)' }], { duration: 500, easing: 'ease-in' });
        act('bam').style.transform = '';
      },
      async jara() {
        jaraZ(true); // 무는 순간은 호랑이 앞
        AudioFX.chomp();
        await anim(act('jara'), [{ transform: 'translate(0px,0px)' }, { transform: 'translate(-8px,-30px) rotate(-20deg)' }, { transform: 'translate(0px,0px)' }], { duration: 450, easing: 'ease-out' });
        impact(300, 380, '앙!');
        await showCut('jara');
        elfx('whistle_wobble', .7, () => AudioFX.whimper());
        tiger.art.classList.add('shiver');
        tiger.hop(20, 420);
        await tiger.move(tiger.x + 26, 520, 420);
        await sleep(350);
        tiger.art.classList.remove('shiver');
      },
      async ddong() {
        AudioFX.slide(); sfx('whistle_down', .7);
        impact(440, 440, '미끌~', '#4f7d46');
        await tiger.move(POS.tigerStage[3], 520, 500, 'ease-in');
        pose('fallen');
        elHit(); AudioFX.thud();
        impact(470, 460, '꽈당!');
        T.shake();
        await showCut('ddong');
        await sleep(400);
      },
      async songgot() {
        AudioFX.poke();
        await anim(act('songgot'), [{ transform: 'translate(0px,0px)' }, { transform: 'translate(0px,-18px)' }, { transform: 'translate(0px,0px)' }], 260);
        impact(495, 440, '콕!');
        await showCut('songgot');
        pose(null);
        AudioFX.hop();
        await tiger.hop(100, 550);
      },
      async jeolgu() {
        const dx = tigerHeadX() - FR.jeolgu.x, dy = jeolguDrop();
        AudioFX.slide();
        await anim(act('jeolgu'), [{ transform: 'translate(0px,0px)' }, { transform: `translate(${dx}px,${dy}px) rotate(14deg)` }], { duration: 420, easing: 'ease-in' });
        elHit(); elfx('el_big_bonk', .95, () => AudioFX.bonk());
        impact(tiger.x - 40, 370, '쿵!');
        T.shake();
        await showCut('jeolgu');
        dizzy(true);
        anim(tiger.body, [{ transform: 'translateY(0px)' }, { transform: 'translateY(10px) scaleY(.9)' }, { transform: 'translateY(0px)' }], 380);
        await sleep(500);
        await anim(act('jeolgu'), [{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'translate(0px,0px)' }], { duration: 450, easing: 'ease-out' });
        act('jeolgu').style.transform = '';
      },
      async myeongseok() {
        elfx('el_mat_roll', .9, () => AudioFX.roll());
        impact(560, 400, '돌돌돌!');
        showCut('myeongseok', 2600, false); // 말리는 동안 컷 (기다리지 않음 → 목소리는 첫 장에 몰아서)
        await anim(act('myeongseok'), [{ transform: 'translate(0px,0px) rotate(0deg)' }, { transform: 'translate(-10px,-40px) rotate(-360deg) scale(1.25)' }, { transform: 'translate(0px,-6px) rotate(-720deg) scale(1.1)' }], { duration: 900, easing: 'ease-in-out' });
        pose(null);
        tiger.pos.style.opacity = 0;
        friends.myeongseok.pos.style.display = 'none'; friends.myeongseok.shown = false;
        act('myeongseok').style.transform = '';
        rolled.place(POS.rolledSpot, 520); rolled.pos.style.display = '';
        await anim(rolled.body, [{ transform: 'rotate(-6deg)' }, { transform: 'rotate(6deg)' }, { transform: 'rotate(-4deg)' }, { transform: 'rotate(0deg)' }], 700);
      },
      async jige() {
        // 지게가 다가가 멍석말이 호랑이를 지고 물가로
        await anim(act('jige'), [{ transform: 'translate(0px,0px)' }, { transform: 'translate(-45px,0px)' }], { duration: 500, easing: 'ease-in-out' });
        AudioFX.sfx('step_wood', .8);
        amb('waves', .28, 4);
        await Promise.all([
          rolled.move(930, 475, 1700),
          anim(act('jige'), [{ transform: 'translate(-45px,0px)' }, { transform: 'translate(215px,0px)' }], { duration: 1700, easing: 'ease-in-out' }),
          shot([880, 440, 1.4], [at(rolled, 930)], [friends.jige], 1700),
        ]);
        // 물에 풍덩
        rolled.pos.removeAttribute('transform');
        await anim(rolled.pos, [
          { transform: 'translate(930px,475px) rotate(0deg)' },
          { transform: 'translate(965px,405px) rotate(160deg)' },
          { transform: 'translate(970px,505px) rotate(340deg) scale(.55)' },
        ], { duration: 800, easing: 'ease-in' });
        rolled.pos.style.display = 'none'; rolled.pos.style.transform = '';
        elHit(); AudioFX.splash();
        impact(950, 420, '풍덩!', '#3e6a8a');
        showCut('jige'); // 물보라와 동시 (기다리지 않음)
        const sp = el('g', { transform: 'translate(962,478)' }, T.fx);
        img(sp, 'v3w/pj_splash.webp', -35, -56, 70, 60); // 물보라 그림
        anim(sp, [{ opacity: 0 }, { opacity: 1 }, { opacity: 1 }, { opacity: 0 }], 900).then(() => sp.remove());
        await anim(act('jige'), [{ transform: 'translate(215px,0px)' }, { transform: 'translate(0px,0px)' }], { duration: 900, easing: 'ease-in-out' });
        act('jige').style.transform = '';
        await lastCut; // 호랑이 비명이 끝까지 들린 뒤 다음 목소리가 시작한다
      },
    };

    /* ===== 단계 전환: 다음 공격 지점으로 호랑이 이동 ===== */
    const ADVANCE = {
      1: async () => { tigerEyesHurt(true); await Promise.all([walk(tiger, POS.tigerStage[1], 380), station(1, 900)]); tiger.face('left'); jaraZ(true);
        // "눈을 씻으려고 물독에 얼굴을 쏙": 물독 쪽으로 고개를 숙여 쏙 넣었다가 뺀다 (말하는 동안 두 번)
        const dip = [{ transform: 'translate(0px,0px) rotate(0deg)' }, { transform: 'translate(-10px,14px) rotate(24deg)', offset: .35 }, { transform: 'translate(-10px,14px) rotate(24deg)', offset: .6 }, { transform: 'translate(0px,0px) rotate(0deg)' }];
        sleep(500).then(() => anim(tiger.body, dip, { duration: 1500, easing: 'ease-in-out' })).then(() => sleep(300)).then(() => anim(tiger.body, dip, { duration: 1500, easing: 'ease-in-out' }));
      },
      2: async () => { tigerEyesHurt(false); tiger.face('left'); await Promise.all([walk(tiger, POS.tigerStage[2], 300, false), station(2, 900)]); jaraZ(false); }, // 물독에서 놀라 뒷걸음질: 물독(왼쪽)을 본 채로 물러난다
      3: async () => { await station(3, 600, tiger.x); /* 이미 미끄러져 넘어진 상태 */ },
      4: async () => {
        // 문 쪽으로 도망치다 구석의 할멈을 폴짝 뛰어넘는다
        const over = sleep(Math.max(0, (POS.grannyCorner - 60 - tiger.x) / 360 * 1000)).then(() => {
          grannyMood('scared'); sfx('whistle_up', .7);
          return anim(tiger.body, [{ transform: 'translateY(0px)' }, { transform: 'translateY(-120px)', offset: .5 }, { transform: 'translateY(0px)' }], { duration: 520, easing: 'ease-in-out' });
        });
        await Promise.all([walk(tiger, POS.tigerStage[4], 360), station(4, 900), over]);
        tiger.face('left');
      },
      5: async () => {
        // 절구에 맞은 호랑이가 문을 뛰쳐나와 마당으로 도망친다
        await T.sceneCard('마당', () => {
          setScene('B2');
          granny.pos.style.display = 'none'; // 할멈은 부엌에 남는다
          if (P()) { tiger.pos.style.opacity = 0; tiger.place(DOOR_X.B2 + 30, 520); see([at(tiger, DOOR_X.B2 + 30)], null, 0); } else camSnap(500, 280, 1);   // 세로: 호랑이가 뛰쳐나올 집 문 쪽
        }, tiger.pos);
        tiger.pos.style.opacity = 0;
        tiger.place(DOOR_X.B2 + 30, 520); tiger.face('left');
        await sleep(150);
        tiger.pos.style.opacity = 1;
        T.shake();
        await sleep(300);
        await Promise.all([walk(tiger, POS.tigerStage[5], 260), station(5, P() ? 1600 : 1400)]);
        dizzy(false);
        pose('flat');
        elHit(); AudioFX.thud();
        await sleep(300);
      },
      6: async () => { await station(6, 600); /* 멍석에 말린 상태 */ },
    };

    /* ===== 오답 연출: 헛수고 장면 ===== */
    const FAIL = {
      async bam() {
        AudioFX.pop();
        await anim(act('bam'), [{ transform: 'translate(0px,0px)' }, { transform: 'translate(-60px,-100px) rotate(-180deg)' }, { transform: 'translate(-90px,0px) rotate(-360deg)' }, { transform: 'translate(-60px,-40px) rotate(-460deg)' }, { transform: 'translate(0px,0px) rotate(-720deg)' }], { duration: 1200, easing: 'ease-in-out' });
        act('bam').style.transform = '';
      },
      async jara() {
        jaraZ(true); // 무는 순간은 호랑이 앞
        AudioFX.chomp();
        await anim(act('jara'), [{ transform: 'translate(0px,0px)' }, { transform: 'translate(-6px,-16px)' }, { transform: 'translate(6px,-16px)' }, { transform: 'translate(0px,0px)' }], 700);
        AudioFX.chomp();
      },
      async ddong() {
        await bounceFriend('ddong');
        AudioFX.cushion();
        if (tiger.pos.style.opacity !== '0' && !tiger.art.classList.contains('flat') && !tiger.art.classList.contains('fallen')) await tiger.hop(40, 450);
      },
      async songgot() {
        AudioFX.poke();
        await anim(act('songgot'), [{ transform: 'translate(0px,0px)' }, { transform: 'translate(0px,-16px)' }, { transform: 'translate(0px,0px)' }, { transform: 'translate(0px,-16px)' }, { transform: 'translate(0px,0px)' }], 600);
      },
      async jeolgu() {
        AudioFX.slide();
        await anim(act('jeolgu'), [{ transform: 'translate(0px,0px)' }, { transform: 'translate(-30px,205px) rotate(30deg)' }], { duration: 450, easing: 'ease-in' });
        elHit(); AudioFX.thud();
        await sleep(350);
        await anim(act('jeolgu'), [{ transform: 'translate(-30px,205px)' }, { transform: 'translate(0px,0px)' }], { duration: 500, easing: 'ease-out' });
        act('jeolgu').style.transform = '';
      },
      async myeongseok() {
        elfx('el_mat_roll', .9, () => AudioFX.roll());
        await anim(act('myeongseok'), [{ transform: 'scaleX(1)' }, { transform: 'scaleX(1.5)' }, { transform: 'scaleX(.8)' }, { transform: 'scaleX(1)' }], 900);
      },
      async jige() {
        AudioFX.sfx('step_wood', .8);
        await anim(act('jige'), [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-12deg)' }, { transform: 'rotate(10deg)' }, { transform: 'rotate(-6deg)' }, { transform: 'rotate(0deg)' }], 800);
      },
    };

    /* ================= 엔딩 ================= */
    async function happyEnd() {
      trayEl.hidden = true;
      try { AudioFX.stopAmbient(.5); } catch (e) { /* 무시 */ }
      await lastCut; // 풍덩 컷이 잔치 장면을 가리지 않게 끝까지 보고 넘어간다
      elDip(3); AudioFX.sting('win'); // 두구두구-짜잔!-와아
      await shot([500, 280, 1], [[DOOR_X.B2 - 70, DOOR_X.B2 + 70]], null, 900);   // 세로: 할멈이 나올 집 문 쪽
      T.confetti();
      grannyMood('happy');
      // 할멈이 집 문에서 마당으로 걸어 나온다
      granny.place(DOOR_X.B2, 520); granny.face('left');
      granny.pos.style.opacity = 0; granny.pos.style.display = '';
      await sleep(150);
      granny.pos.style.opacity = 1;
      await walk(granny, 560, 260);   // 세로: 걸어 나오는 할멈을 따라 시점이 옮겨 간다(walk)
      granny.face('left');
      const GATHER = { jara: 395, bam: 445, ddong: 495, songgot: 625, jeolgu: 670, myeongseok: 735, jige: 810 };
      Object.values(friends).forEach(fr => fr.pos.classList.add('party'));
      await Promise.all([...FRIENDS.map(f => friendTo(f.id, GATHER[f.id], 850, true)), P() ? Promise.resolve() : camTo(600, 430, 1.4, 1100)]);
      // 세로 화면(2026-12-08): 잔치에 모인 모두(x 330~910)는 한 화면에 안 들어오고 전체 축소는 쓰지 않는다 → 할멈을 꼭, 친구들은 되도록(가운데 쪽).
      // 인사는 아래에서 한 친구씩 차례로 시점을 옮겨 간다. 누르기는 세로 고르기 판(#choiceTray, 두 줄)에서 모두 보인다
      await see([granny], shownFriends(), 900);
      // 친구 그림(act)만 누름 대상으로 쓴다 (원래 자리에 남은 그림자까지 넣으면 누름 영역이 화면 밖으로 넓어진다)
      /* 세로: 고르기 판(#choiceTray)은 누르는 대상을 복사해 카드에 그리므로 투명한 판(hit) 대신 친구 그림(sway)을 쓴다(예전 카드는 빈 칸이었다).
         카드가 큰 누름 자리라서 무대의 친구 그림은 넓히지 않는다(넓힌 투명 판까지 복사되면 카드 속 그림이 작아진다). 가로는 그대로 hit */
      const partyEl = f => { if (!P()) return friends[f.id].hit; const sw = friends[f.id].sway; sw.__noFat = true; return sw; };
      tiger.pos.style.pointerEvents = 'none'; // 호랑이 그림이 친구 누름을 가로막지 않게
      T.finale();
      await say(LINES.happyEnd);
      await say('"고맙다, 얘들아. 너희 덕분에 살았구나."');
      await say('알밤도, 자라도, 쇠똥도, 송곳도, 절구도, 멍석도, 지게도 모두 후루룩 배불리 먹었지요.');
      // 잔치: 친구·할멈을 차례로 톡 하면 인사한다
      // 누르면 처음 등장 때와 같은 목소리로 인사
      const hello = k => { const u = Narrator.voiceLine(k); return u && AudioFX.voice(u); };
      // 한 명씩 차례로 톡 (자유 놀이 없이): 친구들 → 할멈 순서
      const greet = [
        ...FRIENDS.map(f => ({ el: partyEl(f), who: friends[f.id], go: () => { const s = FINALE_SFX[f.id]; s && AudioFX[s] && AudioFX[s](); friends[f.id].hop(26, 500); return hello('hi_' + f.id); } })),
        { el: granny.pos, who: granny, go: () => { sfx('chime_up', .5); granny.hop(22, 420); return hello('hi_halmi'); } },
      ];
      // 잔치 친구들은 서로 겹쳐 서 있어 첫 친구(알밤) 그림이 이웃에 덮인다 → 누구를 눌러도 시작한다(choose, 모두 정답)
      await T.ask(LINES.finaleTap, () => T.choose(greet.map(g => ({ el: g.el, ok: true })), { prompt: LINES.finaleTap }));
      for (let i = 0; i < greet.length; i++) { if (P()) await see([greet[i].who], null, 500); const done = Promise.resolve(greet[i].go()).catch(() => {}); await Promise.race([done, sleep(4000)]); await sleep(250); } /* 인사 하나가 끝나야 다음 친구가 말한다 */  /* 한 번 누르면 나머지는 저절로 (2026-10-20 톡 조작 정리) */
      await bowTogether();
    }

    /* 마무리: 종이 조리개가 한 번 닫혔다 열리면 모두 한 줄로 서 있고, 차례로 꾸벅 인사한다 */
    async function bowTogether() {
      if (!P()) await camWide(700);
      const LINE_X = { jara: 235, bam: 295, ddong: 355, songgot: 420, jeolgu: 595, myeongseok: 675, jige: 770 };
      await T.sceneCard('모두 꾸벅', () => {
        $('#confetti').innerHTML = '';
        Object.values(friends).forEach(fr => fr.pos.classList.remove('party'));
        FRIENDS.forEach(f => friendTo(f.id, LINE_X[f.id], 0, true));
        granny.place(505, 520); granny.face('left');
        rolled.pos.style.display = 'none';
        pose(null); tigerEyesHurt(false); dizzy(false);
        tiger.place(880, 520); tiger.face('left');
        tiger.pos.style.opacity = 1;
        if (P()) see([friends.jara], null, 0); else camSnap(500, 280, 1);   // 세로: 첫 번째로 꾸벅할 자라 쪽
      });
      if (!P()) await camTo(560, 440, 1.3, 900);
      finaleMusic();
      // 차례로 꾸벅. 세로 화면은 한 줄(x 235~880)이 다 안 들어오므로 꾸벅하는 쪽으로 카메라를 옮겨 간다 (엔진 camTo: 호랑이 붙잡기 없이)
      const bow = t => anim(t, [{ rotate: '0deg' }, { rotate: '-16deg' }, { rotate: '0deg' }], { duration: 520, easing: 'ease-in-out' });
      const look = a => see([a], null, 380);   // 세로: 확대 없이 꾸벅하는 쪽으로 옆으로만(가로는 그대로)
      for (const f of FRIENDS) {
        await look(friends[f.id]);
        const s = FINALE_SFX[f.id]; s && AudioFX[s] && AudioFX[s]();
        await bow(friends[f.id].sway);
      }
      await look(granny);
      await bow(granny.art);
      await look(tiger);
      elfx('whistle_wobble', .7, () => AudioFX.whimper());
      pose('bow'); // 반창고 붙인 호랑이도 꾸벅 — 무섭지 않게 끝낸다
      await bow(tiger.art);
      await sleep(700);
      await shot([500, 280, 1], [granny], [tiger], 700);
      await finaleWait();
    }

    /* ================= 진행 ================= */
    if (!played) {
      played = true;
      await openScene();
      await playIntro();
      await beginPlay(false);
    } else {
      await beginPlay(true);
    }
    while (stageI < FRIENDS.length) {
      let idx;
      const pending = nextPrompt; nextPrompt = null;
      if (pending) idx = await T.ask(pending, waitCard);
      else if (firstLure) {
        const l = firstLure; firstLure = null; let spoken = false;
        l.catch(() => {}).finally(() => { spoken = true; });
        idx = await waitCard();
        if (!spoken) Narrator.stop();
      } else idx = await waitCard();
      if (idx === stageI) await handleCorrect(idx); else await handleWrong(idx);
    }
    await happyEnd();
    trayEl.hidden = true;
    elOff(2); try { AudioFX.stopAmbient(.5); } catch (e) { /* 무시 */ }
    return '친구들이 힘을 모아 호랑이를 물리쳤어요!';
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

  function withFat(api) {
    const T = Object.defineProperties({}, Object.getOwnPropertyDescriptors(api));   // 복사본(스프레드 {...T} 로 다시 복사해도 모든 함수가 따라온다)
    const of = { tap: a => [a[0]], mash: a => [a[0]], swipe: a => [a[0]], hold: a => [a[0]], choose: a => a[0].map(o => o.el), free: a => a[0].map(t => t.el) };
    Object.keys(of).forEach(k => { T[k] = (...a) => { of[k](a).forEach(e => fatten(e)); return api[k](...a); }; });
    return T;
  }

  Tale.mount({ title: '팥죽할멈과 호랑이', subtitle: '친구들을 순서대로 불러서 호랑이를 물리쳐요!', note: false, endTitle: '만세!', transition: 'page', read: true, run: T => run(withFat(Tale.api)) });
})();
