/* 잠자리 이어 듣기 플레이어 (docs/BEDTIME_PLAN.md)
   동화 페이지를 옮겨 다니지 않고 이 문서 하나에서 <audio> 한 흐름으로 여러 편을 잇는다.
   줄 → 줄 → 다음 동화는 오디오 ended 사슬이다(rAF 를 쓰지 않고, 화면이 가려지면 줄 사이 쉼도 건너뛴다).
   주소: bedtime.html?mode=random|list  (확인용: &count=N  &ids=a,b  &dim=초) */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const EN = siteLang() === 'en';
  const L = (ko, en) => EN ? en : ko;
  const KEY = 'paperTheater.bedtime', RECENT = 'paperTheater.recentRead';
  const P = new URLSearchParams(location.search);
  const MODE = P.get('mode') === 'list' ? 'list' : 'random';
  const GAP_TALE = 3000, GAP_TITLE = 1000, GAP_LINE = 700, GAP_SCENE = 1500;
  const DIM_MS = (Number(P.get('dim')) > 0 ? Number(P.get('dim')) : 60) * 1000;
  /* GSAP 모션 시험(홈 home.js MotionTrial 과 같은 열쇠 motionTrial / ?motion=gsap). 화면 그림만 바꾼다 — 소리 사슬(<audio> ended)은 그대로라 화면이 꺼져도 끝까지 읽는다 */
  const MT_ON = (() => { try { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false; const q = P.get('motion'); return q ? q !== 'off' : localStorage.getItem('motionTrial') !== 'off'; } catch (e) { return false; } })();
  if (MT_ON && !window.gsap) { const sc = document.createElement('script'); sc.src = 'vendor/gsap/gsap.min.js?v=3.15.1'; document.head.appendChild(sc); }
  const gsx = () => (MT_ON && window.gsap) || null;

  /* 설정(로컬 저장): { count: 2, playlist: ['rabbit', …] } */
  const settings = () => { try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } };
  const readList = k => { try { const a = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(a) ? a.filter(x => typeof x === 'string') : []; } catch (e) { return []; } };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const title = t => (EN && t.en && t.en.title) || t.title;

  /* ── 후보와 큐 (잠긴 동화·만드는 중·(영어 모드)영어 읽기 없는 동화는 뺀다) ── */
  const okTale = t => !!(t && t.read && t.ready && Entitlements.canPlay(t.id) && (!EN || t.readEn));
  function buildQueue() {
    const byId = id => TALES.find(t => t.id === id);
    const ids = (P.get('ids') || '').split(',').filter(Boolean);
    if (ids.length) return ids.map(byId).filter(okTale);
    const st = settings();
    if (MODE === 'list') return (Array.isArray(st.playlist) ? st.playlist : []).map(byId).filter(okTale).slice(0, 5);
    const n = [1, 2, 3, 5].includes(Number(P.get('count'))) ? Number(P.get('count')) : ([1, 2, 3, 5].includes(st.count) ? st.count : 2);
    const pool = TALES.filter(okTale), recent = readList(RECENT).slice(0, 8);
    const fresh = shuffle(pool.filter(t => !recent.includes(t.id))), old = shuffle(pool.filter(t => recent.includes(t.id)));
    return [...fresh, ...old].slice(0, n);
  }

  /* ── 상태 ── */
  const Q = buildQueue();
  const B = window.__BED = { mode: MODE, queue: Q.map(t => t.id), idx: -1, said: 0, skipped: [], timeouts: [], failed: 0, titles: 0, started: false, done: false, phase: 'start', lines: 0 };
  let held = false, unhold = null, stopped = false, skipFlag = false, wakeGap = null, ended = false;
  const HOME = { ko: Object.assign({}, NARRATION_CLIPS), en: Object.assign({}, NARRATION_CLIPS_EN) };
  let bedPlug;   // capacitorDidLoad 에서 등록한 앱 안 플러그인은 Capacitor.Plugins 에 없을 수 있어 registerPlugin 으로 잡는다
  const plug = () => { try { if (bedPlug !== undefined) return bedPlug; const C = window.Capacitor; bedPlug = (C && (!C.isNativePlatform || C.isNativePlatform())) ? ((C.Plugins && C.Plugins.BedtimeAudio) || (C.registerPlugin ? C.registerPlugin('BedtimeAudio') : null)) : null; return bedPlug; } catch (e) { return null; } };
  const nativeCall = m => { const p = plug(); if (!p || !p[m]) return Promise.resolve(); try { return Promise.resolve(p[m]()).catch(() => {}); } catch (e) { return Promise.resolve(); } };

  /* ── 화면 ── */
  const state = s => { document.body.dataset.state = s; B.phase = s; };
  const tall = () => innerHeight > innerWidth;
  /* 표지는 주인공 모습에 맞춘 그림(engine/names.js Names.cover, 2026-11-24) */
  const coverSrc = t => { const p = `assets/thumbs/${t.id}_key_${tall() ? 'tall' : 'wide'}.webp`; try { return typeof Names !== 'undefined' && Names.cover ? Names.cover(t.id, p) : p; } catch (e) { return p; } };
  let curCover = null;
  function setCover(t) {
    curCover = t;
    const a = $('#cvA'), b = $('#cvB'), on = a.classList.contains('on') ? a : b, off = on === a ? b : a;
    const src = coverSrc(t);
    if (on.getAttribute('src') === src) return;
    off.onload = off.onerror = () => {
      off.onload = off.onerror = null;
      const g = gsx();
      if (g && on.getAttribute('src')) {   // GSAP 시험 ⑤: 그림이 1.1초에 걸쳐 조용히 엇갈려 바뀐다(새 그림은 1.03배에서 제자리로)
        [on, off].forEach(x => { x.style.transition = 'none'; });
        g.fromTo(off, { opacity: 0, scale: 1.03 }, { opacity: 1, scale: 1, duration: 1.1, ease: 'sine.inOut', overwrite: true });
        g.fromTo(on, { opacity: 1 }, { opacity: 0, duration: 1.1, ease: 'sine.inOut', overwrite: true });
      }
      off.classList.add('on'); on.classList.remove('on');
    };
    off.src = src;
    if (off.complete && off.naturalWidth) off.onload();
  }
  addEventListener('resize', () => { if (curCover) setCover(curCover); });
  const setMeta = i => {
    const nx = Q[i + 1];
    $('#meta').textContent = L(`${Q.length}편 중 ${i + 1}편째`, `Tale ${i + 1} of ${Q.length}`);
    $('#next').textContent = nx ? L(`다음: ${title(nx)}`, `Next: ${title(nx)}`) : L('다음: 없음 · 끝나면 조용히 멈춰요', 'Next: none · it stops quietly');
  };
  /* 생성 그림 단추(UI_REDESIGN §6-2: ic_pause · ic_play 44) */
  const SVG_PAUSE = '<img src="assets/ui/ic_pause.webp" alt="" aria-hidden="true" draggable="false">';
  const SVG_PLAY = '<img class="play" src="assets/ui/ic_play.webp" alt="" aria-hidden="true" draggable="false">';
  function paintPause() {
    const b = $('#pauseBtn');
    const g = gsx(), was = b.firstElementChild;
    b.innerHTML = held ? SVG_PLAY : SVG_PAUSE;
    if (g && was) g.fromTo(b.firstElementChild, { scale: .55, opacity: 0, rotation: held ? -30 : 30 }, { scale: 1, opacity: 1, rotation: 0, duration: .4, ease: 'back.out(2)', clearProps: 'transform,opacity' });   // GSAP 시험 ⑤: 아이콘이 부드럽게 돌며 바뀐다
    b.setAttribute('aria-label', held ? L('다시', 'Resume') : L('멈춤', 'Pause'));
  }

  /* ── 60초 무입력 → 어두운 덮개 ── */
  let dimT = 0;
  function armDim() { clearTimeout(dimT); dimT = setTimeout(() => document.body.classList.add('dim'), DIM_MS); }
  function userSeen() { if (!document.body.classList.contains('dim')) armDim(); }
  ['pointerdown', 'keydown', 'pointermove'].forEach(ev => addEventListener(ev, userSeen, { passive: true }));
  $('#veil').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); document.body.classList.remove('dim'); armDim(); });

  /* ── 대본·녹음 맵 읽기 (동화 코드는 쓰지 않는다) ── */
  const voiceTc = (() => { try { return localStorage.getItem('voice') === 'tc'; } catch (e) { return false; } })();
  const getText = async u => { try { const r = await fetch(u); return r.ok ? await r.text() : null; } catch (e) { return null; } };
  async function loadTale(t) {
    const dir = `tales/${t.folder || t.id}/`;
    const scTxt = await getText(dir + (EN ? 'read_script_en.json' : 'read_script_el.json'));
    let sc = null; try { sc = scTxt && JSON.parse(scTxt); } catch (e) { /* 아래에서 건너뜀 */ }
    const files = ['narration.js'].concat(EN ? ['narration_en.js'] : []);
    if (!voiceTc || t.id === 'xmas_tree') files.push('narration_el.js', 'read_narration_el.js', ...(EN ? ['narration_el_en.js', 'read_narration_el_en.js'] : []));
    const ns = { ko: {}, en: {} };
    for (const f of files) {
      const txt = await getText(dir + f); if (!txt) continue;
      try {
        // 녹음 맵 끝의 합창용 VOICE_LINES도 이 편의 임시 객체 안에서만 채운다.
        const code = txt.replace(/^const ((?:NARRATION_CLIPS|VOICE_LINES)(?:_EN)?) =/mg, '$1 =');
        const fn = new Function('NARRATION_CLIPS', 'NARRATION_CLIPS_EN', 'VOICE_LINES', 'VOICE_LINES_EN',
          code + '\n;return [NARRATION_CLIPS, NARRATION_CLIPS_EN];');
        const [a, b] = fn(ns.ko, ns.en, {}, {}); ns.ko = a; ns.en = b;
      } catch (e) { console.warn('[bedtime] 녹음 맵 오류', dir + f, e); }
    }
    // 이어 듣기는 동화 페이지를 열지 않아 모습에 맞는 아이 목소리도 이 편의 맵에만 덮는다.
    if (t.id === 'xmas_tree' && typeof Names !== 'undefined' && Names.look(t.id, 'B') === 'g') {
      const txt = await getText(dir + 'narration_el_look_Bg.js');
      if (txt) {
        const scope = {};
        new Function('window', txt)(scope);
        const voice = scope.NARRATION_LOOK_CLIPS.Bg;
        Object.assign(ns.ko, voice.ko);
        if (EN) Object.assign(ns.en, voice.en);
      }
    }
    if (sc && Array.isArray(sc.scenes)) { pickRounds(sc, t.id); try { B.sndPre = B.sndPre || {}; B.sndPre[t.id] = SND.preload(t.id, sc); } catch (e) { /* 소리 미리 받기 없이 */ } }
    return { sc, ns };
  }
  /* 회전 분기 대본(사탕 마녀: rounds·variants): 동화 안 읽어 주기(engine/tale.js readPlay)와 같게, 회전마다 뽑힌 결과 장면만 남긴다.
     뽑기 = 중복 없이 rounds 개, 지난번에 안 본 것(localStorage 'read_seen_<tale>')부터 */
  function pickRounds(sc, id) {
    if (!(sc.rounds && sc.variants && Array.isArray(sc.variants.keys))) return;
    const keys = sc.variants.keys, n = sc.rounds, sk = 'read_seen_' + (sc.tale || id);
    let seen = []; try { seen = JSON.parse(localStorage.getItem(sk) || '[]'); if (!Array.isArray(seen)) seen = []; } catch (e) { seen = []; }
    const chosen = [...shuffle(keys.filter(k => !seen.includes(k))), ...shuffle(keys.filter(k => seen.includes(k)))].slice(0, n);
    try { localStorage.setItem(sk, JSON.stringify([...seen.filter(k => !chosen.includes(k)), ...chosen].slice(-keys.length))); } catch (e) { /* 기록 없이 */ }
    sc.scenes = sc.scenes.filter(x => !x.variant || x.variant === chosen[(x.round || 1) - 1]);
    sc.chosen = chosen;
  }
  /* 전역 녹음 맵을 통째로 바꾼다(다른 동화와 같은 문장이 다른 녹음일 수 있어서) */
  function install(ko, en) {
    for (const k of Object.keys(NARRATION_CLIPS)) delete NARRATION_CLIPS[k];
    for (const k of Object.keys(NARRATION_CLIPS_EN)) delete NARRATION_CLIPS_EN[k];
    Object.assign(NARRATION_CLIPS, ko); Object.assign(NARRATION_CLIPS_EN, en);
  }
  const hasClip = text => EN ? !!(NARRATION_CLIPS_EN[text] && NARRATION_CLIPS_EN[text].c) : !!NARRATION_CLIPS[text];

  /* ── 기다림 도구 ── */
  const waitHeld = async () => { while (held && !stopped) await new Promise(r => { unhold = r; }); };
  const gapShort = ms => document.hidden ? Promise.resolve() : sleep(ms);       // 안 보이면 쉼을 건너뛰고 ended 로만 잇는다
  const gapLong = ms => new Promise(r => { const t = setTimeout(done, ms); wakeGap = done; function done() { clearTimeout(t); wakeGap = null; r(); } });
  /* 한 줄 말하기 + 시간 제한(녹음 길이 + 3초, 길이를 모르면 8초 + 글자당 0.25초). 일시정지 동안은 시계를 멈춘다 */
  function sayGuarded(text, simultaneous) {
    const est = 8000 + String(text).length * 250, n0 = AudioFX.narInfo().n;
    const p = Promise.resolve(Narrator.speak(text, { simultaneous: !!simultaneous, recordedOnly: true })).catch(e => { B.failed++; console.warn('[bedtime] 녹음 실패', String(text).slice(0, 20), e && e.message); });
    return new Promise(res => {
      let over = false, extra = 0, last = Date.now();
      const t0 = last;
      const finish = late => { if (over) return; over = true; clearInterval(iv); res(late); };
      const iv = setInterval(() => {
        const now = Date.now(); if (held) extra += now - last; last = now;
        const ni = AudioFX.narInfo();
        const lim = ni.n !== n0 ? Math.max(0, ni.t - t0) + (ni.dur ? ni.dur * 1000 + 3000 : est) : est;
        if (now - t0 - extra > lim) { console.warn('[bedtime] 시간 제한으로 넘어감:', String(text).slice(0, 20)); B.timeouts.push(String(text).slice(0, 20)); try { Narrator.stop(); } catch (e) { /* 무시 */ } finish(true); }
      }, 500);
      p.then(() => finish(false));
    });
  }

  /* ── 잠자리 소리: 배경음악·효과음 (2026-12-08 사용자: "읽어 주기에도 배경음악과 효과음이 있어야 돼요") ──
     동화 코드 없이 대본의 '순수 소리 동사'만 AudioFX 로 바로 낸다(인물 움직임 같은 동사는 무시). 소리는 기다리지 않고(낭독을 막지 않음),
     재생 실패·파일 없음은 조용히 넘긴다. 효과음은 놀이 음량 × 0.6, 한 줄에 둘까지(마림바 줄은 하나로 센다).
     팡파르·쾅 같은 큰 소리와 끝 축하 음악(finale)은 뺀다: 끝나면 '조용히 멈춰요'라서 마지막 곡은 서서히 사라지기만 한다.
     화면이 꺼지면(document.hidden) 타이머가 늘어져 미뤄 둔 소리가 한꺼번에 울리므로, 미룬 마림바·연속 소리는 첫 음만 낸다. */
  const SND = (() => {
    const K = .6, BGM_V = .12, MAX_LINE = 2;
    const st = B.snd = { bgm: [], fx: 0, dropped: [], verbs: 0 };
    const num = (v, d) => (v !== undefined && v !== '' && isFinite(+v) ? +v : d);
    const later = (ms, f) => { if (ms > 0 && !document.hidden) setTimeout(() => { if (!stopped && !held) f(); }, ms); else f(); };
    /* 동화마다 깔 배경음악(동화 js 읽기 분기와 같은 곡). null = 대본 동사나 장면이 고른다 */
    const BGM_OF = { xmas_tree: null, ant_grasshopper: null, nutcracker: null, witch_candy: 'mountain_king_box',
      gingerbread: 'el_gb_jingle_bake_orch', elves_shoemaker: 'el_es_deck_day_orch' };
    const bgmOf = id => (id in BGM_OF ? BGM_OF[id] : 'el_' + id + '_bgm');
    /* 잠을 깨우는 큰 소리: 뺀다 / 더 줄인다(배율) */
    const LOUD = new Set(['boom', 'crash', 'drumroll_crash', 'fall_crash', 'thunder', 'tada', 'party_horn', 'applause_1', 'cymbal', 'el_big_bonk', 'el_start_drum', 'level_win', 'el_fanfare', 'cheer']);
    const SOFT = { pow: .5, thud: .6, whoosh: .6, xylo_up: .6, giggle_xylo: .7, stomach_growl: .6, bonk: .6, door_heavy_1: .7, door_heavy_2: .7, comic_brass: .7, sad_trombone: .7, surprise_sting: .8, beomjong: .6 };
    /* fx:<이름> 풀이(동화 js 의 READ_ACTS.fx 를 옮김): 'file' | [file, 놀이 음량, 횟수, 간격ms] | 0(소리 없음: 목소리 녹음·화면 글자·큰 소리) */
    const FX_ALL = { sparkle: ['sparkle', .4], pop: ['pop', .5], ding: ['ding', .5], whoosh: ['whoosh', .5], swish: ['swish', .4], thud: ['thud', .5],
      splash: ['splash', .5], splash_big: ['splash_big', .5], knock: ['knock', .6], creak: ['creak', .5], door: ['door', .5], hop: ['hop', .5],
      boing: ['boing', .5], chomp: ['chomp', .5], bubbles: ['bubbles', .45], bubble: ['bubbles', .45], bell: ['bell', .5], giggle: ['giggle_xylo', .45],
      snore: ['el_snore', .5], tada: ['sparkle', .5], paper_up: ['paper_up', .4], paper_down: ['paper_down', .4], paper_tap: ['paper_tap', .4],
      step_grass: ['step_grass', .3], step_wood: ['step_wood', .3], doop: ['doop', .4], giggle_xylo: ['giggle_xylo', .45], slide_up: ['slide_up', .5],
      rattle: ['rattle', .5], blow: ['blow', .4], blow_long: ['blow_long', .4], womp: ['womp', .4], xylo_down: ['xylo_down', .45], jingle: ['el_jingle', .6],
      growl: ['animals/tiger', .4], roar: ['animals/tiger', .4], roll: ['el_mat_roll', .7], gulp: ['gulp', .5], pop_out: ['pop_out', .5], chime: ['chime_up', .5],
      crack: ['el_egg_crack', .8], squeak: ['squeak', .5], click: ['latch_click', .5], hammer: ['knock', .6], owl: ['animals/owl', .5], rooster: ['animals/rooster', .5],
      bark: ['animals/dog', .6], meow: ['animals/cat', .6], gnaw: ['el_gnaw', .6], ribbit: ['animals/frog', .6], saw: ['pop', .4], grumble: ['stomach_growl', .6],
      sniff: ['pop', .4], sneeze: ['cork', .5], pong: ['pop', .5], gong: ['ding', .5], drum: ['drum', .5], snip: ['tap', .5, 2, 320], chop: ['el_scissor_snip', .8],
      cork: ['pull_pop', .7], pow: ['thud', .4], poke: ['poke', .4], caw: 0, chirp: 0, chirp2: 0, woof: 0, win: 0, finale: 0, boom: 0, crash: 0, thunder: 0 };
    const FX_TALE = {
      ant_grasshopper: { sparkle: ['el_jingle', .55], knock: ['knock', .6] },
      beauty_beast: { pop: ['pull_pop', .8], splash: ['water_drip', .6], thud: ['thud', .45] },
      frog: { hop: 0, thud: ['thud', .45], ribbit: ['animals/frog', .7] },
      frog_prince: { knock: ['knock', .5, 2, 300], others: .4 },
      goldilocks: { pow: ['chop', .5], ding: ['ding_glock', .8], knock: ['knock', .7] },
      hansel: { boom: ['door_heavy_2', .35], click: ['ding', .4], sparkle: ['ding', .4], others: 'pop' },
      heungbu: { crash: ['thud', .4], boom: ['thud', .4], others: 'pop' },
      kongjwi: { splash: ['pow', .4], sparkle: ['ding', .5], gong: ['ding', .5], others: 'pop' },
      lion_mouse: { gnaw: ['el_gnaw', .7], thud: ['thud', .45] },
      little_mermaid: { slide_up: ['chime_up', .7], sparkle: ['ding_glock', .8] },
      magpie: { door: ['door', .6], splash: ['splash', .35], pop: ['pop', .6], whoosh: ['whoosh', .6] },
      patjuk: { slide: ['whistle_down', .7], roll: ['el_mat_roll', .9], bonk: ['bonk', .6], jingle: ['el_jingle', .8] },
      princess_pea: { creak: ['door_heavy_1', .6], others: .4 },
      rabbit: { chomp: ['el_carrot_crunch', .7] },
      rapunzel: { cork: ['pull_pop', .8], knock: ['knock', .5], swish: ['swish', .3], pop: ['pop', .4] },
      red_car: { click: ['knock', .4], others: .4 },
      red_hood: { pow: ['thud', .4], whoosh: ['whoosh', .6], others: 'pop' },
      sleeping_beauty: { bell: ['bell', .24], boing: ['hop', .5], others: .4 },
      snow_white: { thud: ['surprise_sting', .7], whoosh: ['zip_away', .6], step_wood: ['tiptoe_pizz', .7] },
      sun_wind: { whoosh: ['blow_long', .6] },
      sunmoon: { knock: ['knock', .6, 3, 260] },
      three_pigs: { others: 'pop' },
      turnip: { meow: ['animals/cat', .7] },
      ugly_duckling: { crack: ['el_egg_crack', .85], chime: ['el_swan_call', .6], jingle: ['bell', .5], others: 'pop' },
      wolf_goats: { knock: ['knock', .9], pop: ['tap', .5], snore: 0, snip: ['tap', .5, 2, 320], others: 'tap' },
    };
    const fxOf = (id, n) => {
      const T = FX_TALE[id] || {};
      if (n in T) return T[n];
      const a = FX_ALL[n];
      if (a === 0 || T.others === undefined) return a === undefined ? null : a;
      if (typeof T.others === 'number') return a ? [a[0], T.others, a[2], a[3]] : null;
      return a && a[0] === n ? a : [T.others, .5];   // 동화의 '그 밖은 pop/tap'
    };
    /* 효과음 하나: 놀이 음량 × K, 큰 소리는 빼거나 줄인다. 못 불러왔으면(처음) 한 번만 다시 해 본다 */
    const one = (name, v, tries = 1) => {
      if (!name || stopped) return;
      if (LOUD.has(name)) { st.dropped.push(name); return; }
      const vol = Math.min(1, v * K * (SOFT[name] || 1));
      let ok = false;
      try { ok = name.startsWith('animals/') ? AudioFX.animal(name.slice(8), vol) : AudioFX.sfx(name, vol); } catch (e) { ok = false; }
      if (ok) st.fx++;
      else if (tries > 0 && !document.hidden) setTimeout(() => { if (!stopped && !held) one(name, v, tries - 1); }, 700);
    };
    /* 여러 번·여러 개 차례로(마림바 세기 등). 화면이 꺼져 있으면 첫 음만 */
    const seq = (names, step, v) => names.forEach((n, i) => { if (i === 0) one(n, v); else if (!document.hidden) later(i * step, () => one(n, v)); });
    const fx = (id, n) => { const r = fxOf(id, n); if (!r) return; const [f, v, times = 1, gap = 0] = [].concat(r); seq(Array(times).fill(f), gap, v === undefined ? .4 : v); };
    /* 배경 소리·클래식 한 토막·대금: ambient 로(내레이션 동안 엔진이 낮춤). 클래식·대금 동안은 배경음악을 비켜 준다 */
    const amb = (name, o, tries = 2) => { if (stopped) return null; let h = null; try { h = AudioFX.ambient(name, o); } catch (e) { h = null; } if (!h && tries > 0) setTimeout(() => { if (!stopped && !held) amb(name, o, tries - 1); }, 900); return h; };
    const dipBgm = (sec, level = 0) => { try { const h = AudioFX.bgmNow(); if (h) h.dip(sec, level); } catch (e) { /* 무시 */ } };
    /* 배경음악: 못 불러왔으면 0.8초마다 다시(곡 바뀜·끝나면 그만). 다른 곡이면 AudioFX.bgm 이 앞 곡을 서서히 끄고 바꾼다 */
    let bgmTok = 0;
    const bgmOn = (name, vol = BGM_V) => {
      const tok = ++bgmTok; let k = 0;
      const go = () => { if (tok !== bgmTok || stopped) return; let h = null; try { h = AudioFX.bgm(name, { vol, fadeIn: 2, xfade: 2.5 }); } catch (e) { h = null; } if (h) { if (st.bgm[st.bgm.length - 1] !== name) st.bgm.push(name); if (rhH) h.dip(0, 0); } else if (++k < 20) setTimeout(go, 800); };
      go();
    };
    const bgmOff = (f = 1.5) => { bgmTok++; try { AudioFX.stopBgm(f); } catch (e) { /* 무시 */ } };
    /* 개미와 베짱이: 배경음악 대신 장면(set)마다 〈사계〉 한 토막과 배경 소리(동화 js READ_ACTS 의 BGMS·RAMB) */
    const AG_MUS = { summer: ['vivaldi_summer1', 26], storm: ['vivaldi_summer3', 26], autumn: ['vivaldi_autumn1', 22], winter_high: ['vivaldi_winter1', 26], spring: ['vivaldi_spring', 22] };
    const AG_AMB = { summer: ['birds_chirp_1', .15], storm: ['rain_1', .18], winter_high: ['winter_wind_1', .15], spring: ['birds_chirp_2', .15] };
    let mus = null;
    const musOff = (f = .8) => { try { if (mus) mus.stop(f); } catch (e) { /* 무시 */ } mus = null; };
    const musOn = (name, o, tries = 2) => { musOff(); try { mus = AudioFX.music(name, o); } catch (e) { mus = null; } if (mus) { if (st.bgm[st.bgm.length - 1] !== name) st.bgm.push(name); } else if (tries > 0) setTimeout(() => { if (!stopped && !held && !mus) musOn(name, o, tries - 1); }, 900); };
    /* 붉은 암탉: bgm:open|morning|feast 는 클래식 한 곡을 되풀이하고 그동안 본 곡(el_red_hen_bgm)을 0까지 낮춘다, bgm:off 면 본 곡을 되살린다 */
    const RH_BGM = { open: 'classical_bach_cello_pizz', morning: 'classical_morning_mood_flute', feast: 'classical_vienna_march' };
    let rhH = null;
    const rhBgm = k => {
      try { if (rhH) rhH.stop(1.2); } catch (e) { /* 무시 */ } rhH = null;
      const h = AudioFX.bgmNow();
      if (!RH_BGM[k]) { if (h) h.setVol(h.vol(), 1.5); return; }
      if (h) h.dip(0, 0);
      const o = { vol: .1, loop: true, fadeIn: 1 };
      rhH = amb(RH_BGM[k], o, 0);
      if (!rhH) setTimeout(() => { if (!stopped && !rhH) rhH = amb(RH_BGM[k], o, 0); }, 900);
    };
    /* 호두까기 인형: &bgm:<곡>|off:<초>|dip:<초>|next:<곡> (동화 js musOn·musOff 와 같은 파일 이름 el_nc_<곡>_orch), &sfx·sfx 는 이 동화 효과음 이름 */
    const NC_SFX = ['door_knock', 'door_bell', 'box_rustle', 'lid_ding', 'jaw_crack', 'nut_roll', 'cloth_swish', 'knot_pluck', 'basket_set', 'clock_bong', 'tree_grow', 'wink_ting',
      'snare_march', 'mouse_pizz', 'slipper_whoosh', 'slipper_tap', 'mice_scurry', 'cape_flutter', 'transform_shimmer', 'warm_chord', 'snow_tin', 'snow_touch', 'gate_wafer', 'tiptoe_ting', 'petal_fold', 'morning_birds'];
    const ncName = n => (NC_SFX.includes(n) ? 'el_nc_' + n : n);
    const ncBgm = (n, a1) => {
      if (n === 'off') return bgmOff(num(a1, 1.5));
      if (n === 'dip') return dipBgm(num(a1, 4), .35);
      if (n === 'next') { bgmOff(1); const t = bgmTok; return setTimeout(() => { if (t === bgmTok && !stopped) bgmOn('el_nc_' + a1 + '_orch'); }, 1100); }
      bgmOn('el_nc_' + n + '_orch');
    };
    /* 대본 동사 하나. bud: 이 줄의 효과음 예산(마림바 줄은 하나로) */
    const COUNTED = new Set(['snd', 'sfx', '&sfx', 'sfxs', 'fx', 'cue', 'bell', 'drum']);
    function verb(id, v, bud) {
      const [name, ...a] = String(v).split(':');
      if (name === 'fx' && !fxOf(id, a[0])) { if (fxOf(id, a[0]) === 0) st.dropped.push(v); return; }   // 소리 없는 fx(목소리 녹음·화면 글자·큰 소리)는 예산을 쓰지 않는다
      if (name === 'bell' && id === 'magpie' && a[0] !== 'strike') return;
      if (COUNTED.has(name)) {
        const mar = /^marimba_/.test(a[0] || '');
        if (!(mar && bud.mar)) { if (bud.n >= MAX_LINE) { st.dropped.push('예산:' + v); return; } bud.n++; }
        if (mar) bud.mar = true;
      }
      switch (name) {
        case 'snd': {   // snd:<이름>:<음량>:<지연ms> (magpie·frog_prince·magic_jar·princess_pea·sleeping_beauty·snow_white·unicorn·red_car·beauty_beast·rapunzel)
          const d = num(a[2], 0);
          if (d > 0 && document.hidden && /^marimba_/.test(a[0])) return;   // 화면 꺼짐: 미룬 마림바가 화음으로 겹치지 않게
          return later(d, () => one(a[0], num(a[1], .7)));
        }
        case 'sfx': return one(id === 'nutcracker' ? ncName(a[0]) : a[0], num(a[1], id === 'nutcracker' ? .6 : .55));   // sfx:<이름>:<음량>
        case '&sfx': return one(ncName(a[0]), num(a[1], .6));
        case 'sfxs': return seq(String(a[0] || '').split(',').filter(Boolean), num(a[1], 260), num(a[2], .55));   // sfxs:<이름,…>:<간격ms>:<음량>
        case 'cue': return one(String(a[0] || '').replace('~', '/'), num(a[1], .4));   // red_hen cue:animals~rooster:.45
        case 'fx': return fx(id, a[0]);
        case 'amb': if (id === 'red_car') return; return amb(a[0], { vol: num(a[1], .2) * K, dur: Math.min(num(a[2], 4), 5), fadeIn: 1 });   // amb:<이름>:<음량>:<초> (red_car amb:door 는 동화에서도 소리 없음)
        case 'classical':
          if (a[0] === 'off') { try { AudioFX.stopAmbient(1.2); } catch (e) { /* 무시 */ } return; }
          dipBgm(18); return amb('classical_' + a[0], { vol: .16, loop: false, fadeIn: .6, dur: 18 });
        case 'daeg': dipBgm(7); return amb('daegeum', { vol: .18, loop: false, fadeIn: .3, dur: 6.5 });
        case 'lullaby': if (id !== 'frog') return; dipBgm(22); return amb('frog_lullaby_long', { vol: .2, loop: false, fadeIn: .5, dur: 21.5 });   // 개구리 자장가
        case 'music': { try { AudioFX.music(a[0], { vol: num(a[1], .3) * K, dur: num(a[2], undefined), fade: num(a[3], .8) }); } catch (e) { /* 무시 */ } return; }   // three_pigs music:pigs_band_long:.35:22:2
        case 'carol': return bgmOn(a[0], a[0] === 'el_nb_silent_box' ? .08 : .11);
        case 'bgm': return id === 'red_hen' ? rhBgm(a[0]) : id === 'nutcracker' ? ncBgm(a[0], a[1]) : undefined;
        case '&bgm': return id === 'nutcracker' ? ncBgm(a[0], a[1]) : undefined;
        case 'bell':   // 종: 신데렐라 bell:3(땡 셋), 꿀떡 bell:ring(셋), 잠자는 숲속 bell:ring(둘), 까치 bell:strike:N(범종 하나)
          if (id === 'magpie') return a[0] === 'strike' ? one('beomjong', .9) : undefined;
          return seq(Array(id === 'sleeping_beauty' ? 2 : id === 'cinderella' ? num(a[0], 3) : 3).fill('bell'), id === 'kkultteok' ? 380 : 900, .5);
        case 'drum': return id === 'rabbit' ? one('drum', .6) : undefined;   // 토끼 출발 북(el_start_drum 큰 북 대신 작은 북)
        case 'finale': st.dropped.push('finale:' + id); return;
        default: return;   // 인물·소품·카메라 같은 동사는 동화 코드가 있어야 해서 무시
      }
    }
    const run = (id, list, bud) => { for (const v of list || []) { st.verbs++; try { verb(id, v, bud); } catch (e) { /* 소리 없이 */ } } };
    /* 이 동화가 쓸 소리를 미리 받아 둔다(처음 한 번 울릴 때 못 불러와 빠지지 않게) */
    function preload(id, sc) {
      const sfx = new Set(), mus = new Set(), ani = new Set(), unk = new Set();
      const add = n => { if (!n || LOUD.has(n)) return; if (n.startsWith('animals/')) ani.add(n.slice(8)); else sfx.add(n); };
      const b = bgmOf(id); if (b) mus.add(b);
      if (id === 'gingerbread') { ani.add('cow_2'); ani.add('pig'); }
      if (id === 'ant_grasshopper') Object.values(AG_MUS).forEach(x => mus.add(x[0]));
      for (const s of sc.scenes || []) {
        if (id === 'ant_grasshopper' && AG_AMB[s.set]) add(AG_AMB[s.set][0]);
        for (const l of [{ before: s.enter }, ...(s.lines || [])]) for (const v of [...(l.before || []), ...(l.after || [])]) {
          const [n, ...a] = String(v).split(':');
          if (n === 'snd' || n === 'cue') add(String(a[0] || '').replace('~', '/'));
          else if (n === 'sfx' || n === '&sfx') add(id === 'nutcracker' ? ncName(a[0]) : a[0]);
          else if (n === 'sfxs') String(a[0] || '').split(',').forEach(add);
          else if (n === 'fx') { const r = fxOf(id, a[0]); if (r) add([].concat(r)[0]); else if (r === null) unk.add(a[0]); }
          else if (n === 'amb' && id !== 'red_car') add(a[0]);
          else if (n === 'classical' && a[0] !== 'off') add('classical_' + a[0]);
          else if (n === 'daeg') add('daegeum');
          else if (n === 'lullaby' && id === 'goldilocks') mus.add('el_goldilocks_lullaby');
          else if (n === 'lullaby' && id === 'frog') add('frog_lullaby_long');
          else if (n === 'music' || n === 'carol') mus.add(a[0]);
          else if ((n === 'bgm' || n === '&bgm') && id === 'red_hen' && RH_BGM[a[0]]) add(RH_BGM[a[0]]);
          else if ((n === 'bgm' || n === '&bgm') && id === 'nutcracker' && !['off', 'dip'].includes(a[0])) mus.add('el_nc_' + (a[0] === 'next' ? a[1] : a[0]) + '_orch');
          else if (n === 'bell') add(id === 'magpie' ? (a[0] === 'strike' ? 'beomjong' : '') : 'bell');
          else if (n === 'drum' && id === 'rabbit') add('drum');
        }
      }
      try { AudioFX.preloadSfx([...sfx]); AudioFX.preloadMusic([...mus]); ani.forEach(n => AudioFX.animal(n, .0001)); } catch (e) { /* 미리 받기 없이 */ }
      return { sfx: [...sfx], mus: [...mus], ani: [...ani], unk: [...unk] };
    }
    return {
      preload,
      /* 동화 시작(제목 읽기 때): 그 동화 배경음악으로 서서히 바꾼다. 앞 동화의 클래식·배경 소리는 끈다 */
      tale(id) { try { AudioFX.stopAmbient(1.5); } catch (e) { /* 무시 */ } musOff(1.5); rhH = null; const b = bgmOf(id); if (b) bgmOn(b); else bgmOff(2.5); },
      scene(id, s, bud) {
        if (id === 'ant_grasshopper') { musOff(.8); const m = AG_MUS[s.set]; if (m) musOn(m[0], { vol: .14, dur: m[1], fade: 2 }); const g = AG_AMB[s.set]; if (g) amb(g[0], { vol: g[1] * K, dur: 4, fadeIn: 1 }); }
        run(id, s.enter, bud);
      },
      line: run,
      // 음성 전용 재생에서는 다음 대사 전에 자장가나 동물 울음이 끝날 시간을 둔다.
      pauseAfter(id, line) {
        if (held || stopped) return 0;
        if (id === 'goldilocks' && (line.after || []).includes('lullaby')) {
          const dur = 8.8;
          musOn('el_goldilocks_lullaby', { offset: 0, dur, fade: .45, vol: .24 }, 0);
          if (!mus) return 0;
          dipBgm(dur);
          return dur * 1000;
        }
        if (id !== 'gingerbread') return 0;
        const call = { 'S7-1': ['cow_2', 1800], 'S8-1': ['pig', 1000] }[line.key];
        if (!call) return 0;
        try {
          if (AudioFX.animalNote(call[0], 1, .6 * K)) { st.fx++; return call[1]; }
        } catch (e) { /* 효과음 없이 계속 읽는다 */ }
        return 0;
      },
      budget: () => ({ n: 0, mar: false }),
      /* 멈춤: 배경음악은 0까지 낮추고 클래식·배경 소리는 끈다 / 다시: 배경음악을 되살린다 */
      hold(on) {
        try { const h = AudioFX.bgmNow(); if (h) { if (on) h.dip(0, 0, .5); else h.setVol(h.vol(), 1.2); } } catch (e) { /* 무시 */ }
        if (on) { try { AudioFX.stopAmbient(.5); } catch (e) { /* 무시 */ } musOff(.5); rhH = null; }
      },
      cut() { try { AudioFX.stopAmbient(.6); } catch (e) { /* 무시 */ } musOff(.6); rhH = null; },
      /* 마지막 동화 뒤: 끝 축하 음악 없이 배경음악만 3초에 걸쳐 사라진다 */
      fadeAll(f = 3) { bgmOff(f); try { AudioFX.stopAmbient(f); } catch (e) { /* 무시 */ } musOff(f); },
      fxOf, bgmOf,
    };
  })();
  B.sndPreload = (id, sc) => SND.preload(id, sc);   // 점검용: 대본 하나의 소리 이름 풀이(받기까지 한다)

  /* ── Media Session (잠금 화면·알림 센터) ── */
  const MS = 'mediaSession' in navigator ? navigator.mediaSession : null;
  function msMeta(t) {
    if (!MS || typeof MediaMetadata !== 'function') return;
    try {
      MS.metadata = new MediaMetadata({ title: title(t), artist: L('종이 동화극장 · 잠자리', 'Paper Tale Theater · Bedtime'),
        artwork: [{ src: new URL(`assets/thumbs/${t.id}_tile.webp`, location.href).href, sizes: '512x512', type: 'image/webp' }] });
    } catch (e) { /* 무시 */ }
  }
  function msOn() {
    if (!MS) return;
    try {
      MS.playbackState = 'playing';
      MS.setActionHandler('pause', () => setHeld(true));
      MS.setActionHandler('play', () => setHeld(false));
      MS.setActionHandler('nexttrack', () => skip());
    } catch (e) { /* 무시 */ }
  }
  function msOff() {
    if (!MS) return;
    try { MS.playbackState = 'none'; ['pause', 'play', 'nexttrack'].forEach(a => MS.setActionHandler(a, null)); MS.metadata = null; } catch (e) { /* 무시 */ }
  }

  /* ── 조작 ── */
  function setHeld(on) {
    if (ended || !B.started) return;
    held = !!on;
    AudioFX.narHold(held);
    SND.hold(held);
    if (MS) { try { MS.playbackState = held ? 'paused' : 'playing'; } catch (e) { /* 무시 */ } }
    if (!held && unhold) { const r = unhold; unhold = null; r(); }
    paintPause();
  }
  function skip() {
    if (ended || !B.started) return;
    if (held) setHeld(false);
    if (B.phase === 'tale') { skipFlag = true; SND.cut(); }
    if (wakeGap) wakeGap();
    try { Narrator.stop(); } catch (e) { /* 무시 */ }
  }
  $('#pauseBtn').addEventListener('click', () => setHeld(!held));
  $('#nextBtn').addEventListener('click', skip);

  /* ── 세션 끝내기: <audio>·무음 루프·Media Session·네이티브 세션을 모두 놓는다 ── */
  function endSession() {
    if (ended) return; ended = true; stopped = true;
    if (unhold) { const r = unhold; unhold = null; r(); }
    if (wakeGap) wakeGap();
    try { Narrator.stop(); } catch (e) { /* 무시 */ }
    try { AudioFX.sessionEnd(); } catch (e) { /* 무시 */ }
    msOff();
    nativeCall('end');
  }
  $('#homeBtn').addEventListener('click', e => { e.preventDefault(); endSession(); location.href = e.currentTarget.href; });
  addEventListener('pagehide', () => { if (!ended) endSession(); });
  (() => { const p = plug(); if (p && p.addListener) try { p.addListener('interruption', ev => { if (ev && ev.state === 'ended' && !held && !ended) AudioFX.narHold(false); }); } catch (e) { /* 무시 */ } })();

  /* ── 한 편 ── */
  const pushRecent = id => { try { localStorage.setItem(RECENT, JSON.stringify([id, ...readList(RECENT).filter(x => x !== id)].slice(0, 8))); } catch (e) { /* 무시 */ } };
  let preload = null;
  async function playTale(i) {
    const t = Q[i];
    B.idx = i; skipFlag = false;
    console.log(`[bedtime] ${t.id} ${i + 1}/${Q.length}`);
    setCover(t); setMeta(i); msMeta(t);
    $('#ttl').textContent = title(t); $('#card').textContent = '';
    pushRecent(t.id);
    const mine = preload || loadTale(t);
    preload = null;
    SND.tale(t.id);   // 앞 동화 곡에서 이 동화 배경음악으로 서서히(동화 사이 3초 쉼 동안 바뀐다)
    /* 동화 사이: 무음 3초 → 제목 읽기 → 1초 */
    if (i > 0) { B.phase = 'gap'; await gapLong(GAP_TALE); if (stopped) return; }
    await waitHeld();
    B.phase = 'title';
    install(HOME.ko, HOME.en);
    if (hasClip(t.title)) { B.titles++; await sayGuarded(t.title, false); }
    if (stopped) return;
    await gapShort(GAP_TITLE); if (stopped) return;
    const { sc, ns } = await mine;
    if (!sc || !Array.isArray(sc.scenes)) { console.warn('[bedtime] 대본 없음', t.id); B.skipped.push(t.id + ':대본'); return; }
    install(ns.ko, ns.en);
    try { AudioFX.prefetchClips(); } catch (e) { /* 무시 */ }
    if (Q[i + 1]) preload = loadTale(Q[i + 1]);          // 다음 편 대본·녹음 맵은 미리 읽어 둔다
    B.phase = 'tale';
    for (const s of sc.scenes) {
      $('#card').textContent = s.card || '';
      SND.scene(t.id, s, SND.budget());
      const lines = s.lines || [];
      for (let j = 0; j < lines.length; j++) {
        await waitHeld();
        if (stopped) return;
        if (skipFlag) { skipFlag = false; return; }
        const l = lines[j];
        B.lines++;
        if (!hasClip(l.text)) { B.skipped.push(t.id + ':' + String(l.text).slice(0, 14)); continue; }
        const bud = SND.budget();
        SND.line(t.id, l.before, bud);     // 소리 동사만(기다리지 않는다)
        await sayGuarded(l.text, l.simultaneous === true);
        B.said++;
        if (!skipFlag && !stopped) SND.line(t.id, l.after, bud);
        if (skipFlag) { skipFlag = false; return; }
        if (stopped) return;
        const pauseMs = SND.pauseAfter(t.id, l);
        if (pauseMs) await gapLong(pauseMs);
        else await gapShort(j === lines.length - 1 ? GAP_SCENE : GAP_LINE);
      }
    }
  }

  /* ── 시작 ── */
  async function run() {
    B.started = true;
    state('play'); paintPause();
    document.body.dataset.state = 'play';
    msOn();
    armDim();
    try {
      for (let i = 0; i < Q.length && !stopped; i++) await playTale(i);
      if (!stopped) { B.phase = 'closing'; SND.fadeAll(3); await gapLong(GAP_TALE); }   // 끝 축하 음악 없이 배경음악만 서서히 사라진다
    } finally {
      if (!ended) {
        endSession();
        state('end'); B.done = true;
        $('#ttl').textContent = ''; armDim();
        console.log('[bedtime] 끝');
      }
    }
  }
  function begin() {
    if (B.started) return;
    /* 이 누름 안에서: 내레이션 <audio> 허락 + 무음 유지 루프 + 네이티브 오디오 세션 */
    nativeCall('begin');
    /* 무음 유지 루프(keepAlive)는 이 누름의 click 에서 audio.js 가 깨운다 */
    try { AudioFX.mediaNarration(true); } catch (e) { /* 무시 */ }
    $('#startBtn').classList.remove('hint');
    run();
  }
  $('#startBtn').addEventListener('click', begin);

  function init() {
    $('#startBtn').textContent = L('듣기 시작', 'Start listening');
    $('#endT').textContent = L('다 들었어요', 'All done');
    $('#nextBtn').setAttribute('aria-label', L('건너뛰기', 'Skip'));
    $('#homeBtn').setAttribute('aria-label', L('집', 'Home'));
    document.documentElement.lang = EN ? 'en' : 'ko';
    document.title = L('잠자리 이어 듣기', 'Bedtime listening');
    if (!Q.length) {
      state('empty');
      $('#empty').textContent = MODE === 'list' ? L('재생목록이 비어 있어요. 어른이 잠자리 탭에서 만들어 주세요.', 'The playlist is empty. A grown-up can make one in the Bedtime tab.')
        : EN ? L('', 'English read-aloud is getting ready.') : L('들려줄 이야기가 아직 없어요.', 'No tales to play yet.');
      return;
    }
    setCover(Q[0]);
    $('#ttl').textContent = title(Q[0]);
    $('#plan').textContent = L(`${Q.length}편 · `, `${Q.length} tale${Q.length > 1 ? 's' : ''} · `) + Q.map(title).join(' → ');
    state('start');
    setTimeout(() => { if (!B.started) $('#startBtn').classList.add('hint'); }, 5000);
    /* 홈 카드에서 왔으면(&auto=1) 단추를 기다리지 않고 바로 시작(2026-10-30 사용자 요청). 앱(WKWebView)은 소리 자동 재생이 되지만
       웹 브라우저는 페이지를 옮기면 누름이 이어지지 않아 막힐 수 있다 — 무음 한 번으로 먼저 시험하고, 막히면 '듣기 시작' 단추를 그대로 둔다 */
    if (P.get('auto') === '1') {
      const probe = new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=');
      probe.setAttribute('playsinline', '');
      Promise.resolve().then(() => probe.play()).then(() => { probe.pause(); begin(); }).catch(() => { /* 단추로 시작 */ });
    }
  }
  init();
})();
