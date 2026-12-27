/* 호두까기 인형 — 크리스마스 명작(호프만 1816, 차이콥스키 발레 1892 줄거리). 기획: tales/nutcracker/PLAN.md (2026-11-27, 판단 1~5 권장안 확정).
   그림 접두어 nc_ (assets/v3w/nc_*.webp, post_tale.py·post_cuts.py 로 변환). 대사·장면 순서는 build_scripts.py 한 곳(→ narration.js·narration_en.js·steps.js·read_script_*.json).
   장면 11: 1 이브의 문소리 · 2 상자 안의 친구(재미: 상자 톡) · 3 너무 큰 호두 · 4 파란 손수건(배움: 같은 색) · 5 한밤의 눈짓 · 6 마루의 작은 행진
            7 슬리퍼가 톡(재미: 슬리퍼 톡) · 8 매듭을 맨 왕자 · 9 눈송이 숲의 다리(배움: 위치말 '위') · 10 꽃이 피는 과자 나라 · 11 좋은 아침.
   조작은 모두 T.ask(안내와 누르기를 함께 연다). 4장에서 고르는 손수건은 소품이다. 묶은 뒤에는 매듭까지 그린 전신을 자세별로 쓴다.
   이동은 걷기 그림 없이 미끄러지며 통통 튀기·작은 기울기(glide). 병정 행진은 행진 그림 한 장(march_a)만 쓰고 통통 이동, 멈추면 차렷.
   음악: 차이콥스키 선율 ElevenLabs 관현악 판 sounds/music/el_nc_*_orch.mp3(2026-11-28 사용자 확정), 효과음 sounds/sfx/el_nc_*.mp3. 출처 sounds/CREDITS.md.
   녹음 전: narration_el.js 가 없으면 말풍선만 읽을 만큼 띄우고 소리 없이 넘어간다(TTS 없음). 읽어 주기도 녹음이 없는 줄은 글자만 띄우고 끝까지 간다.
   세로 화면(2026-12-08): 가로 좌표 그대로 두고, 보이는 폭(아이패드 약 780)에 맞춰 장면 시작·대사·사건마다 카메라를 부드럽게 옮긴다(see, CUE 표).
   개발용: ?from=N (그 장면부터), ?snow=lb|plain (9장 배경 비교). */
(() => {
  const AS = '../../assets/v3w/';
  const src = k => AS + k + '.webp';
  const QS = (() => { try { return new URLSearchParams(location.search); } catch (e) { return new URLSearchParams(''); } })();
  const LINES = typeof NC_LINES !== 'undefined' ? NC_LINES : {};
  const SCENES = typeof NC_SCENES !== 'undefined' ? NC_SCENES : [];
  const READ_ALT = typeof NC_READ_ALT !== 'undefined' ? NC_READ_ALT : {};
  const artOK = {};

  /* ---------- 크기(CLAUDE.md §4-1): 같은 부위 폭을 재서 맞춘 높이 ----------
     기준 키(PLAN §3 크기표, 클라라 선 키 1.00 = 200): 클라라 200 · 삼촌 264 · 인형 84 · 왕자 208 · 요정 224 · 병정 72 · 생쥐 왕 60(일어선 call) · 생쥐 44(귀 세운 ear).
     잰 부위(그림 높이 대비 폭, 2026-11-28 measure.py): 클라라 = 귀 위 머리카락 폭 · 삼촌 = 옆머리(관자놀이) 폭 · 인형 = 모자 챙 폭 · 왕자·요정 = 머리카락 폭 ·
     생쥐 = 머리(볼) 지름(눈으로 잼) · 병정 = 모자 폭. HT = 기준 키 × (기준 자세 비율 / 이 자세 비율).
     선 자세인데 고개 기울기 때문에 비율이 빗나간 것(인형 open·thanks·nestle, 삼촌 nod·pause, 요정 bud·finish·listen·turn)은 그림 높이가 같으므로 기준과 같은 키로 둔다(사진으로 확인). */
  const R = {
    clara: { wave: .463, amaze: .483, clap: .462, cradle: .533, doze: .638, kneel_hug: .543, laugh: .462, listen: .505, meet: .462, reach: .465, receive: .463, snow: .447, stretch: .494, tie: .525, toss: .505, turn: .468, worry: .457, yawn: .51 },
    godfather: { arrive: .383, nod: .383, offer: .397, pause: .395, point: .389, smile: .383 },
    doll: { rest: .3347, open: .3347, loose: .3347, tied: .3347, brace: .335, relax: .3317, lead: .3433, thanks: .3347, nestle: .325, rise: .365 },
    prince: { bow: .3633, cross: .37, follow_flake: .3517, gate: .3633, guest: .38, guide: .3733, invite: .3667, knot: .365, listen: .365, petal: .3867 },
    fairy: { welcome: .395, bud: .395, finish: .395, listen: .395, turn: .395, curtsy: .403 },
    king: { call: .417, peek: .6, beckon: .395, startle: .398, turn: .469 },
    grey: { ear: .413, in: .603, jump: .425, out: .51 },
    brown: { in: .539, sniff: .362, freeze: .423, out: .509 },
    guard_round: { stand: .335, march_a: .335 },
    guard_flat: { stand: .2833, march_a: .2977 },
  };
  const BASE = { clara: ['wave', 200], godfather: ['arrive', 264], doll: ['rest', 84], prince: ['bow', 208], fairy: ['welcome', 224],
    king: ['call', 60], grey: ['ear', 44], brown: ['sniff', 44 * .413 / .362], guard_round: ['stand', 72], guard_flat: ['stand', 72] };   // 밤색 생쥐 머리 지름 = 회색 생쥐 머리 지름(PLAN: 둘 다 0.22)
  const FILE = { grey: 'mouse_grey', brown: 'mouse_brown' };
  // 4장에서 턱을 감싼 순간부터 쓴다. 5~11장으로 바로 넘어가도 해당 자세에 이미 매듭이 있다.
  const DRESSED = {
    doll: {
      tied: 'nc_doll_tied', tucked: 'nc_doll_tucked_scarf', rise: 'nc_doll_rise_scarf', lead: 'nc_doll_lead_scarf',
      brace: 'nc_doll_brace_scarf', relax: 'nc_doll_relax_scarf', thanks: 'nc_doll_thanks_scarf', nestle: 'nc_doll_nestle_scarf',
    },
    prince: {
      bow: 'nc_prince_bow_scarf', knot: 'nc_prince_knot_scarf', invite: 'nc_prince_invite_scarf', guide: 'nc_prince_guide_scarf',
      follow_flake: 'nc_prince_follow_flake_scarf', cross: 'nc_prince_cross_scarf', gate: 'nc_prince_gate_scarf',
      guest: 'nc_prince_guest_scarf', listen: 'nc_prince_listen_scarf', petal: 'nc_prince_petal_scarf',
    },
  };
  const fileOf = (who, pose) => (DRESSED[who] && DRESSED[who][pose]) || 'nc_' + (FILE[who] || who) + '_' + pose;
  const HT = {};
  Object.entries(R).forEach(([who, t]) => { const [bp, bh] = BASE[who]; Object.entries(t).forEach(([p, r]) => { HT[fileOf(who, p)] = Math.round(bh * t[bp] / r); }); });
  HT[DRESSED.doll.tucked] = 58;   // 누운 인형: 모자 크기를 선 인형의 모자 크기에 맞춤(길이 약 100, 줄 세운 사진으로 확인)
  /* post_tale.py 가 쓴 비율(ASP.txt). preload 가 실제 비율로 다시 덮는다 */
  // 늦게 뜬 그림도 첫 장면부터 원래 종횡비로 배치한다. assets/v3w 원본의 폭 ÷ 높이.
  const ASP = {
    nc_clara_amaze: 0.49333, nc_clara_clap: 0.49333, nc_clara_cradle: 0.58833, nc_clara_doze: 0.76,
    nc_clara_face: 1.08667, nc_clara_kneel_hug: 0.64167, nc_clara_laugh: 0.47167, nc_clara_listen: 0.53,
    nc_clara_meet: 0.47167, nc_clara_reach: 0.615, nc_clara_receive: 0.58, nc_clara_snow: 0.59333,
    nc_clara_stretch: 0.78333, nc_clara_tie: 0.655, nc_clara_toss: 0.63333, nc_clara_turn: 0.495,
    nc_clara_wave: 0.575, nc_clara_worry: 0.57167, nc_clara_yawn: 0.52, nc_doll_brace: 0.35167,
    nc_doll_brace_scarf: 0.345, nc_doll_face: 0.71833, nc_doll_lead: 0.51, nc_doll_lead_scarf: 0.50333,
    nc_doll_loose: 0.385, nc_doll_nestle: 0.53667, nc_doll_nestle_scarf: 0.52333, nc_doll_open: 0.41667,
    nc_doll_relax: 0.35333, nc_doll_relax_scarf: 0.34667, nc_doll_rest: 0.35, nc_doll_rise: 0.68833,
    nc_doll_rise_scarf: 0.67667, nc_doll_thanks: 0.395, nc_doll_thanks_scarf: 0.39, nc_doll_tied: 0.37667,
    nc_doll_tucked: 1.72414, nc_doll_tucked_scarf: 1.73077, nc_fairy_bud: 0.44833, nc_fairy_curtsy: 0.62333,
    nc_fairy_face: 1.08, nc_fairy_finish: 0.45333, nc_fairy_listen: 0.56, nc_fairy_turn: 0.67667,
    nc_fairy_welcome: 0.71167, nc_fg_floor: 5.6962, nc_fg_petals: 1.41, nc_fg_pine: 1.52027,
    nc_fg_snow: 1.80723, nc_fg_table: 3.87931, nc_fritz_face: 0.98667, nc_fritz_flinch: 0.40833,
    nc_fritz_listen: 0.4, nc_fritz_nudge: 0.525, nc_fritz_peek: 0.53, nc_fritz_press: 0.44667,
    nc_fritz_show: 0.535, nc_fritz_sorry: 0.39333, nc_fritz_wait: 0.39667, nc_godfather_arrive: 0.48,
    nc_godfather_face: 1.145, nc_godfather_nod: 0.48667, nc_godfather_offer: 0.66333, nc_godfather_pause: 0.43,
    nc_godfather_point: 0.545, nc_godfather_smile: 0.415, nc_guard_flat_march_a: 0.44333, nc_guard_flat_march_b: 0.44333,
    nc_guard_flat_stand: 0.345, nc_guard_round_march_a: 0.49, nc_guard_round_march_b: 0.48667, nc_guard_round_stand: 0.36833,
    nc_king_beckon: 1.435, nc_king_call: 1.01, nc_king_face: 1.21667, nc_king_peek: 2.04545,
    nc_king_startle: 1.21333, nc_king_turn: 1.94384, nc_mouse_brown_freeze: 1.29167, nc_mouse_brown_in: 2.08333,
    nc_mouse_brown_out: 2.11268, nc_mouse_brown_sniff: 0.77333, nc_mouse_grey_ear: 0.94333, nc_mouse_grey_in: 2.18978,
    nc_mouse_grey_jump: 1.45333, nc_mouse_grey_out: 2.27273, nc_prince_bow: 0.475, nc_prince_bow_scarf: 0.46667,
    nc_prince_cross: 0.59, nc_prince_cross_scarf: 0.56833, nc_prince_face: 1.04833, nc_prince_follow_flake: 0.395,
    nc_prince_follow_flake_scarf: 0.39, nc_prince_gate: 0.59, nc_prince_gate_scarf: 0.58667, nc_prince_guest: 0.46,
    nc_prince_guest_scarf: 0.455, nc_prince_guide: 0.59, nc_prince_guide_scarf: 0.58333, nc_prince_invite: 0.62833,
    nc_prince_invite_scarf: 0.62, nc_prince_knot: 0.46, nc_prince_knot_scarf: 0.445, nc_prince_listen: 0.54,
    nc_prince_listen_scarf: 0.54, nc_prince_petal: 0.50167, nc_prince_petal_scarf: 0.49333, nc_prop_basket: 2.0316,
    nc_prop_box: 1.27333, nc_prop_bridge: 2.4, nc_prop_chair: 0.82833, nc_prop_cloth_blue: 1.75097,
    nc_prop_cloth_knot: 1.91489, nc_prop_cloth_yellow: 1.75781, nc_prop_door: 0.49333, nc_prop_flake: 0.88167,
    nc_prop_flower_bud: 0.73333, nc_prop_flower_open: 0.72833, nc_prop_lid: 1.71103, nc_prop_nut: 1.03833,
    nc_prop_slipper: 2.05479, nc_prop_snow_branch: 2.5788, nc_prop_stand: 0.705, nc_prop_tree: 0.63333,
    nc_prop_wafer_gate: 0.70667,
  };
  /* 보는 쪽(그림을 보고 정함, 2026-11-28). front 는 뒤집지 않는다 */
  const NAT = {
    clara: { amaze: 'front', clap: 'right', cradle: 'right', doze: 'right', kneel_hug: 'right', laugh: 'right', listen: 'left', meet: 'right', reach: 'right', receive: 'right', snow: 'left', stretch: 'front', tie: 'right', toss: 'right', turn: 'right', wave: 'right', worry: 'right', yawn: 'front' },
    godfather: { arrive: 'left', nod: 'left', offer: 'left', pause: 'front', point: 'left', smile: 'left' },
    doll: { rest: 'left', open: 'right', loose: 'left', tied: 'left', tucked: 'left', rise: 'left', lead: 'left', brace: 'right', relax: 'right', thanks: 'left', nestle: 'left' },
    prince: { bow: 'left', knot: 'left', invite: 'left', guide: 'left', follow_flake: 'front', cross: 'left', gate: 'right', guest: 'right', listen: 'left', petal: 'right' },
    fairy: { bud: 'front', curtsy: 'left', finish: 'front', listen: 'left', turn: 'right', welcome: 'front' },
    king: { peek: 'left', call: 'front', beckon: 'right', startle: 'left', turn: 'right' },
    grey: { in: 'left', ear: 'left', jump: 'left', out: 'right' },
    brown: { in: 'left', sniff: 'front', freeze: 'left', out: 'right' },
    guard_round: { stand: 'right', march_a: 'right' },
    guard_flat: { stand: 'right', march_a: 'right' },
  };
  /* 그림 안 자리(뒤집기 전 그림의 폭·높이 비율, 왼쪽 위 0,0) */
  const JAW = { nc_doll_rest: [.5, .38], nc_doll_open: [.62, .37], nc_doll_loose: [.52, .38] };
  const HAND = {   // 손에 든 소품(가운데)
    nc_godfather_arrive: [.16, .5], nc_godfather_nod: [.18, .5], nc_godfather_offer: [.06, .49],
    nc_clara_receive: [.84, .415], nc_clara_reach: [.935, .46],
    nc_clara_toss: [.95, .5], nc_clara_snow: [.06, .42], nc_clara_kneel_hug: [.78, .5], nc_clara_cradle: [.55, .46],
  };

  /* ================= 그림 ================= */
  function sprite(T, parent, f, x, y, w, h) {
    if (artOK[f] !== false) return T.el('image', { href: src(f), x, y, width: w, height: h, preserveAspectRatio: 'none' }, parent);
    return T.el('rect', { x, y, width: w, height: h, rx: 10, fill: '#D9A94E' }, parent);
  }
  const asp = f => ASP[f] || 1;
  /* 가운데 (cx, cy), 폭 w */
  const picW = (T, parent, f, cx, cy, w) => { const h = w / asp(f); return sprite(T, parent, f, cx - w / 2, cy - h / 2, w, h); };
  /* 바닥(cx, by)에 높이 h 로 세운다 */
  const stand = (T, parent, f, cx, by, h, o = {}) => { const g = T.el('g', { filter: 'url(#pp)', 'pointer-events': 'none', ...o }, parent); const w = h * asp(f); sprite(T, g, f, cx - w / 2, by - h, w, h); return g; };
  const standW = (T, parent, f, cx, by, w, o = {}) => stand(T, parent, f, cx, by, w / asp(f), o);
  const BGBOX = { x: -40, y: -24, w: 1080, h: 1080 * 902 / 1600 };

  /* ================= 배우 ================= */
  function mk(T, who, poses) {
    const looks = {};
    let holdG;
    const a = T.actor(T.world, -400, 500, g => {
      poses.forEach(p => {
        const f = fileOf(who, p), h = HT[f] || 100, w = h * asp(f), wrap = T.el('g', { filter: 'url(#pp)' }, g);
        sprite(T, wrap, f, -w / 2, -h, w, h);
        wrap.style.display = 'none'; looks[p] = { wrap, h, w, f, nat: (NAT[who] || {})[p] || 'front' };
      });
      holdG = T.el('g', { filter: 'url(#pp)' }, g);
    });
    a.who = who; a.want = 'left'; a.item = null;
    a.turn = d => { a.want = d; const n = looks[a.cur].nat; a.face(n === 'front' || n === d ? 'left' : 'right'); };
    a.at = ([fx, fy]) => { const l = looks[a.cur]; return [-l.w / 2 + fx * l.w, -l.h + fy * l.h]; };
    a.world = p => { const [x, y] = a.at(p); return [a.x + x * a.flip * a.scale, a.y + y * a.scale]; };
    a.hand = () => a.world(HAND[looks[a.cur].f] || [.5, .5]);
    a.jaw = () => a.world(JAW[looks[a.cur].f] || [.5, .4]);
    const draw = () => {
      holdG.innerHTML = '';
      if (a.item) { const p = HAND[looks[a.cur].f]; if (p) { const [x, y] = a.at(p); if (a.item.draw) a.item.draw(holdG, x, y); else picW(T, holdG, a.item.f, x + (a.item.dx || 0), y + (a.item.dy || 0), a.item.w); } }
    };
    a.look = (k, d) => { if (!looks[k]) { console.warn('[nc] 자세 없음', who, k); return; } Object.entries(looks).forEach(([n, l]) => { l.wrap.style.display = n === k ? '' : 'none'; }); a.cur = k; a.h = looks[k].h; a.w = looks[k].w; draw(); a.turn(d || a.want); };
    a.hold = it => { a.item = it || null; draw(); };
    a.look(poses[0]);
    a.pos.style.pointerEvents = 'none';
    return a;
  }
  const hide = a => { a.pos.style.display = 'none'; };
  const shown = a => a.pos.isConnected && a.pos.style.display !== 'none';
  function put(T, a, x, y, { look, to, s = 1, parent } = {}) {
    (parent || T.world).appendChild(a.pos); a.pos.getAnimations().forEach(n => n.cancel()); a.body.getAnimations().forEach(n => n.cancel());
    a.pos.style.display = ''; a.pos.style.opacity = ''; a.body.style.translate = ''; a.body.style.rotate = ''; a.body.style.opacity = '';
    a.setScale(s); a.x = x; if (look) a.look(look, to || a.want); else a.turn(to || a.want);
    a.place(x, y); a.body.style.transform = '';
    return a;
  }

  async function run(T) {
    const { sleep, tr } = T;
    T.cardSpeed(.6);
    const RD = T.reading();
    /* 세로 화면(2026-12-08 사용자 결정 '가로 자리 그대로 + 부드러운 시점 이동'): 인물·소품은 가로와 같은 좌표에 두고(예전 세로 전용 좌표 X(가로, 세로)와
       층을 통째로 미는 pan 은 없앴다), 세로에서 보이는 무대 폭(viewWidth: 아이패드 약 780)만큼만 보이므로
       장면 시작과 사건이 바뀔 때마다 카메라를 그쪽으로 부드럽게 옮긴다(see 아래, 본보기 elves_shoemaker.js). 가로는 예전 그대로 */
    const P = () => T.viewWidth() < 990;
    const line = k => LINES[k] || k;
    /* 화면 1px 이 무대 몇 칸인지(누르는 판 80px 이상 맞추기) */
    /* 가로(meet)는 무대가 화면 높이에 맞춰 줄고 좌우가 비므로(폰 가로 915x412 등) 폭이 아니라 작은 쪽 배율을 쓴다. 세로(slice)는 그대로 */
    const ppu = () => { try { const st = document.getElementById('stage'), r = st.getBoundingClientRect(); if (/meet/.test(st.getAttribute('preserveAspectRatio') || '') && r.width && r.height) return Math.min(r.width / 1000, r.height / 560); return (r.width || 1000) / T.viewWidth(); } catch (e) { return 1; } };
    const minZ = n => Math.max(n, 88 / ppu());

    /* ---- 보는 자리 ---- */
    /* 가로 화면 확대(PLAN §6 카메라, 상한 1.15): 탁자 근경 2장 1.08·3장 1.10, 마루 6·7장 1.12(배경이 마루 높이 세트가 아니라 작은 인물이 잘 보이게), 8·11장 1.05.
       세로는 여기서 무대 가운데에 두고, 장면 차리기 끝에서 see(..., 0) 로 바로 놓는다 */
    let LVIEW = [500, 280, 1];
    const setView = (z = 1, cx = 500, cy = 280) => {
      T.fx.style.pointerEvents = 'none';
      [T.bg, T.world, T.fx].forEach(g => g.removeAttribute('transform'));
      LVIEW = [cx, cy, z];
      if (P()) T.camSnap(500, 280, 1); else T.camSnap(cx, cy, z);
    };
    /* 세로 시점 see(꼭, 되도록, 시간): '꼭'(인물·[왼, 오] 범위·x 숫자 목록)이 모두 화면 안에 들어오게 하고, 남는 폭은 '되도록' 쪽으로 기울인다.
       확대 1 그대로 옆으로만 옮긴다(전체 축소 없음). 그 자리에 다른 인물이 반만 걸리면 다 넣거나 다 빼도록 조금 민다(반 잘림 방지).
       가로(meet)에서는 아무것도 하지 않는다(가로 모습 그대로). 이동 중인 인물은 도착 자리를 [왼, 오] 로 넘긴다.
       읽어 주기에서 화면이 꺼져 있거나 책장이 덮인 동안(readInstant)은 바로 옮긴다(기다리지 않음) */
    const VPAD = 6;
    const spanOf = (it, other = false) => {
      if (Array.isArray(it)) return it;
      if (typeof it === 'number') return [it - 14, it + 14];
      if (it && it.look && it.pos && it.pos.isConnected && it.pos.style.display !== 'none' && it.pos.parentNode && !it.pos.parentNode.closest('[data-nc-local]') && (!other || +getComputedStyle(it.pos).opacity > .05)) { const hw = (it.w || 80) * (it.scale || 1) / 2; return [it.x - hw, it.x + hw]; }   // 상자 속 인형처럼 다른 그룹 안 좌표인 인물(data-nc-local)은 뺀다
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
      if (QS.get('camlog')) (window.__ncCam = window.__ncCam || []).push({ c: Math.round(c), z, W: Math.round(T.viewWidth()), must: union(must), want: want && union(want), sc: (window.__nc || {}).scene });   // 검수용(?camlog=1)
      /* 앞 이동이 아직 도는 중이면 지금 보이는 자리에서 멈추고 거기서 이어 간다 */
      if (camBusy) { try { const cam = document.getElementById('cam'), m = new DOMMatrix(getComputedStyle(cam).transform); cam.getAnimations().forEach(a => a.cancel()); if (m.a > 0) T.camSnap((500 - m.e) / m.a, (280 - m.f) / m.a, m.a); } catch (e) { /* 무시 */ } }
      if (!dur || document.hidden || T.readInstant()) { T.camSnap(c, 280, z); return Promise.resolve(); }
      camBusy++;
      return T.camTo(c, 280, z, dur).finally(() => { camBusy--; });
    };
    /* 지금 카메라가 보는 가운데 x(장면 넘김 디졸브에서 앞 장면 사진을 제자리에 두려고) */
    const camX = () => { try { const m = new DOMMatrix(getComputedStyle(document.getElementById('cam')).transform); return m.a > 0 ? [(500 - m.e) / m.a, m.a] : [500, 1]; } catch (e) { return [500, 1]; } };
    /* 화면을 돌리면: 세로가 되면 마지막 시점으로, 가로가 되면 그 장면의 가로 화면으로 */
    try { matchMedia('(orientation: portrait)').addEventListener('change', () => setTimeout(() => { if (P()) { if (lastSee) { const v = seeCZ(...lastSee); T.camSnap(v.c, 280, v.z); } } else T.camSnap(...LVIEW); }, 120)); } catch (e) { /* 무시 */ }

    /* ---- 소리 ---- */
    const SFX = ['door_knock', 'door_bell', 'box_rustle', 'lid_ding', 'jaw_crack', 'nut_roll', 'cloth_swish', 'knot_pluck', 'basket_set', 'clock_bong', 'tree_grow', 'wink_ting',
      'snare_march', 'mouse_pizz', 'slipper_whoosh', 'slipper_tap', 'mice_scurry', 'cape_flutter', 'transform_shimmer', 'warm_chord', 'snow_tin', 'snow_touch', 'gate_wafer', 'tiptoe_ting', 'petal_fold', 'morning_birds'];
    /* 이 동화 효과음(el_nc_*)은 짧은 이름으로 부른다. 읽어 주기는 한 단 낮게, 작은북과 휙은 더 낮게(PLAN §7) */
    const sfx = (n, v = .6) => { try { if (T.reading()) v *= (/snare|whoosh/.test(n) ? .55 : .8); return AudioFX.sfx(SFX.includes(n) ? 'el_nc_' + n : n, v); } catch (e) { return false; } };
    try { AudioFX.preloadSfx([...SFX.map(n => 'el_nc_' + n), 'pop', 'ding', 'yawn', 'swish', 'doop', 'slide_up', 'chime_up', 'harp_gliss']); } catch (e) { /* 소리 없이 */ }
    const MUS = ['march_light', 'march_parade', 'reedflutes', 'waltz_box', 'waltz_snow', 'waltz_main', 'waltz_morning', 'sugarplum_night', 'sugarplum'];
    const musFile = n => 'el_nc_' + n + '_orch';
    try { AudioFX.preloadMusic(MUS.map(musFile)); } catch (e) { /* 음악 없이 */ }
    let musTok = 0;
    const musVol = n => (T.reading() ? .8 : 1) * (/waltz_box|waltz_morning|sugarplum_night/.test(n) ? .17 : .21);   // 읽어 주기는 놀이의 0.8배(2026-12-08 사용자 결정, 전에는 .13 고정)
    const musOn = n => {
      const tok = ++musTok; let k = 0;
      const go = () => { if (tok !== musTok) return; let h = null; try { h = AudioFX.bgm(musFile(n), { vol: musVol(n), fadeIn: 1.5, xfade: 1.5 }); } catch (e) { return; } if (!h && ++k < 12) setTimeout(go, 800); };
      go();
    };
    const musOff = (f = 1.5) => { musTok++; try { AudioFX.stopBgm(f); } catch (e) { /* 무시 */ } };
    /* 맨 끝 축하 음악(2026-12-08 사용자 결정): 캐럴 「We Wish You a Merry Christmas」 화려판(el_es_wish_xmas_orch, sounds/CREDITS.md 크리스마스 3편) 앞 9.5초.
       배경 음악 통(bgm)과 따로 울려 bgm:off·musOff 에 꺼지지 않는다. 마지막 줄 뒤(대사와 겹치지 않음)에 틀고, 곡 끝 무렵까지 기다렸다 끝 화면 */
    const FIN = 'el_es_wish_xmas_orch';
    try { AudioFX.preloadMusic([FIN]); } catch (e) { /* 음악 없이 */ }
    let finaleEnd = 0;
    const finaleMusic = () => { try { const o = { vol: T.reading() ? .5 : .8, dur: 9.5, fade: 2 }; finaleEnd = Date.now() + 9500; if (!AudioFX.music(FIN, o)) setTimeout(() => { try { AudioFX.music(FIN, o); } catch (e) { /* 무시 */ } }, 900); } catch (e) { /* 무시 */ } };
    const finaleWait = () => (finaleEnd ? sleep(Math.max(0, Math.min(9000, finaleEnd - Date.now() - 1200))) : Promise.resolve());

    /* ---- 그림 불러오기 ---- */
    const ALLF = new Set();
    Object.entries(R).forEach(([who, t]) => Object.keys(t).forEach(p => ALLF.add(fileOf(who, p))));
    [DRESSED.doll.tucked, 'nc_prop_box', 'nc_prop_lid', 'nc_prop_door', 'nc_prop_stand', 'nc_prop_snow_branch', 'nc_prop_nut', 'nc_prop_cloth_blue', 'nc_prop_cloth_yellow',
      'nc_prop_slipper', 'nc_prop_tree', 'nc_prop_bridge', 'nc_prop_flake', 'nc_prop_wafer_gate', 'nc_prop_flower_open', 'nc_prop_flower_bud', 'nc_fg_pine', 'nc_fg_table', 'nc_fg_floor', 'nc_fg_snow', 'nc_fg_petals'].forEach(f => ALLF.add(f));
    const BGS = ['nc_bg_party', 'nc_bg_table', 'nc_bg_chair_evening', 'nc_bg_parlor_night', 'nc_bg_floor_night', 'nc_bg_snow', 'nc_bg_snow_lb', 'nc_bg_sweets', 'nc_bg_morning'];
    const loads = [];
    [...BGS, ...ALLF].forEach(k => { const pr = T.preload(src(k)); loads.push(pr.then(ok => { artOK[k] = ok; if (ok && pr.img && pr.img.naturalHeight) ASP[k] = pr.img.naturalWidth / pr.img.naturalHeight; })); });
    await Promise.race([Promise.all(loads), new Promise(resolve => setTimeout(resolve, 6000))]);

    /* ---- 인물 ---- */
    const C = {
      clara: mk(T, 'clara', Object.keys(R.clara)),
      godfather: mk(T, 'godfather', Object.keys(R.godfather)),
      doll: mk(T, 'doll', [...Object.keys(R.doll), 'tucked']),
      prince: mk(T, 'prince', Object.keys(R.prince)),
      fairy: mk(T, 'fairy', Object.keys(R.fairy)),
      king: mk(T, 'king', Object.keys(R.king)),
      grey: mk(T, 'grey', Object.keys(R.grey)),
      brown: mk(T, 'brown', Object.keys(R.brown)),
      guard_round: mk(T, 'guard_round', Object.keys(R.guard_round)),
      guard_flat: mk(T, 'guard_flat', Object.keys(R.guard_flat)),
    };
    const ALL = Object.values(C);
    ALL.forEach(hide);
    const faceOf = n => src('nc_' + n + '_face');
    T.faceArt({ clara: faceOf('clara'), godfather: faceOf('godfather'), doll: faceOf('doll'), prince: faceOf('prince'), fairy: faceOf('fairy'), king: faceOf('king') });
    T.faces({ clara: C.clara, godfather: C.godfather, doll: C.doll, prince: C.prince, fairy: C.fairy, king: C.king });

    /* ---- 움직임 ---- */
    let tok = 0;                       // 장면이 바뀌면 늘어난다: 앞 장면의 늦은 연출이 새 장면을 건드리지 않게
    const live = t => t === tok;
    /* 미끄러지며 통통(걷기 그림 없음, 2026-11-24 사용자 결정): 위치는 a.move, 몸은 translate·rotate 로 튀기·기울기(크기 변화 없음) */
    const glide = (a, x, y = a.y, ms = 1200, { hopH = 0.05, n = 0 } = {}) => {
      if (document.hidden || T.readInstant()) { a.place(x, y); return Promise.resolve(); }
      const dist = Math.hypot(x - a.x, y - a.y), steps = n || Math.max(2, Math.round(Math.min(dist / (a.h * .45), ms / 330)));
      const A = a.h * hopH, kf = [];
      for (let i = 0; i <= steps * 2; i++) { const up = i % 2 === 1; kf.push({ translate: `0 ${up ? -A : 0}px`, rotate: `${i === 0 || i === steps * 2 ? 0 : (up ? 0 : (i % 4 === 0 ? 2.5 : -2.5))}deg` }); }
      const b = a.body.animate(kf, { duration: ms, easing: 'linear' });
      return a.move(x, y, ms, 'ease-in-out').finally(() => b.cancel());
    };
    const fade = (n, a, b, ms = 400) => (document.hidden ? (n.style.opacity = b, Promise.resolve()) : n.animate([{ opacity: a }, { opacity: b }], { duration: ms, fill: 'forwards' }).finished.catch(() => {}));
    const bob = n => n.animate([{ translate: '0 0' }, { translate: '0 -7px' }, { translate: '0 0' }], { duration: 1000, iterations: Infinity });
    const wiggle = n => n.animate([{ translate: '0 0' }, { translate: '-8px 0' }, { translate: '8px 0' }, { translate: '0 0' }], 380).finished.catch(() => {});
    /* 포물선으로 날아가기: 그룹 g(제자리 0,0 에 그려 둠)를 (x0,y0)→(x1,y1) */
    const arc = (g, x0, y0, x1, y1, ms = 700, lift = 90, spin = 0) => {
      if (document.hidden) { g.setAttribute('transform', `translate(${x1} ${y1})`); return Promise.resolve(); }
      const a = g.animate([{ transform: `translate(${x0}px,${y0}px) rotate(0deg)` }, { transform: `translate(${(x0 + x1) / 2}px,${Math.min(y0, y1) - lift}px) rotate(${spin / 2}deg)`, offset: .5 }, { transform: `translate(${x1}px,${y1}px) rotate(${spin}deg)` }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' });
      return a.finished.then(() => { a.cancel(); g.setAttribute('transform', `translate(${x1} ${y1}) rotate(${spin})`); }).catch(() => {});
    };
    const loose = (f, w) => { const g = T.el('g', { 'pointer-events': 'none' }, S.top || T.world); picW(T, T.el('g', { filter: 'url(#pp)' }, g), f, 0, 0, w); return g; };
    const cutPic = async (id, hold = 3000) => { if (await T.preload(src(id))) { sfx('slide_up', .4); await T.cutImage([{ src: src(id), hold: +hold }]); } };

    /* ---- 누르는 판: 투명 판(짧은 변 88px 이상) ---- */
    /* art(g): 선택 트레이(세로 폰) 카드에 보일 그림. 엔진은 카드 속 그림을 이 판(o.el)을 복제해 만들므로, 투명 판 안에 실제 그림을 넣어 둔다.
       무대에서는 안 보이고(.ncv 투명) 트레이 카드 안에서만 보인다(#choiceTray .ncv). 좌표는 판과 같은 세계 좌표다 */
    if (!document.getElementById('ncTrayStyle')) { const st = document.createElement('style'); st.id = 'ncTrayStyle'; st.textContent = '.ncv{opacity:0}#choiceTray .ncv{opacity:1}'; document.head.appendChild(st); }
    function zone(parent, cx, cy, w, h, art) {
      const g = T.el('g', { 'pointer-events': 'all' }, parent);
      const W = minZ(w), H = minZ(h);
      T.el('rect', { x: cx - W / 2, y: cy - H / 2, width: W, height: H, rx: 14, fill: '#000', 'fill-opacity': 0 }, g);
      if (art) art(T.el('g', { 'class': 'ncv', filter: 'url(#pp)' }, g));
      return g;
    }

    /* ================= 장면 차리기 ================= */
    let S = {};
    const layers = () => { S.back = T.el('g', {}, T.world); S.act = T.el('g', {}, T.world); S.mid = T.el('g', {}, T.world); S.top = T.el('g', {}, T.world); S.front = T.el('g', {}, T.world); S.ui = T.el('g', { 'pointer-events': 'none' }, T.fx); };
    const bgImage = key => T.el('image', { href: src(key), x: BGBOX.x, y: BGBOX.y, width: BGBOX.w, height: BGBOX.h, preserveAspectRatio: 'none' }, T.bg);
    /* 배경 한 조각을 오려 인물 앞에 다시 얹는다(탁자 앞판 등): polys = [[x,y]...] 목록 */
    const bgFront = (key, polys, parent) => {
      const id = 'ncClip' + Math.random().toString(36).slice(2, 8), cp = T.el('clipPath', { id }, T.world);
      polys.forEach(p => T.el('polygon', { points: p.map(q => q.join(',')).join(' ') }, cp));
      const g = T.el('g', { 'clip-path': `url(#${id})`, 'pointer-events': 'none' }, parent);
      T.el('image', { href: src(key), x: BGBOX.x, y: BGBOX.y, width: BGBOX.w, height: BGBOX.h, preserveAspectRatio: 'none' }, g);
      return g;
    };
    /* 바구니 (배경 그림 속 바구니, 2026-12-02): 인형이 바구니 속에 들어 있게 — 인형 그룹(basketG) 뒤에 배경의 바구니 앞면(크림 천 + 몸통)을 오려 다시 얹는다.
       rim = 크림 천 윗선 y, 인형은 이 선 아래가 천에 가려진다. 장면마다 배경 그림이 달라 바구니 자리가 다르다 */
    const BASKETS = {
      chair: { key: 'nc_bg_chair_evening', cx: 810, rim: 419, poly: [[726, 417], [895, 417], [895, 447], [888, 453], [889, 482], [872, 507], [842, 514], [776, 514], [746, 507], [730, 482], [731, 453], [726, 447]] },
      parlor: { key: 'nc_bg_parlor_night', cx: 905, rim: 438, poly: [[837, 436], [974, 436], [974, 462], [968, 468], [968, 492], [946, 514], [930, 519], [880, 519], [858, 514], [844, 492], [843, 468], [837, 462]] },
      morning: { key: 'nc_bg_morning', cx: 810, rim: 419, poly: [[726, 417], [895, 417], [895, 447], [888, 453], [889, 482], [872, 507], [842, 514], [776, 514], [746, 507], [730, 482], [731, 453], [726, 447]] },
    };
    const NEST = 3;                                          // 누운 인형 바닥이 천 윗선보다 아래로 들어간 만큼
    const basketAt = k => {
      const b = BASKETS[k];
      S.basket = [b.cx, b.rim]; S.nestY = b.rim + NEST;
      S.basketG = T.el('g', {}, S.mid);
      bgFront(b.key, [b.poly], S.mid);                       // 바구니 앞면(인형 앞)
    };
    const fg = (f, x, by, h, flip) => { const g = stand(T, S.ui, f, x, by, h); if (flip) g.setAttribute('transform', `translate(${2 * x} 0) scale(-1 1)`); return g; };
    const reset = () => { tok++; T.clear(); S = {}; ALL.forEach(a => { a.hold(null); }); layers(); };

    /* 표 위치: 장면마다 (가로, 세로) */
    const TABLE_Y = 420;                                    // 탁자 윗면(물건 바닥)
    const TABLE_FEET = 448;                                     // 탁자 뒤 인물의 발(탁자 앞판에 가린다)
    const tableFront = () => bgFront('nc_bg_table', [[[124, 372], [922, 372], [922, 490], [898, 490], [898, 580], [846, 580], [846, 490], [228, 490], [228, 580], [176, 580], [176, 490], [124, 490]]], S.mid);
    const doorAt = { x: 932, by: 462, h: 338 };
    /* 상자(뚜껑 포함) 그리기: 바닥 가운데 (0,0) 기준 그룹 */
    const BOXW = 112;
    /* 상자는 세 겹: 뒤(속·테두리) → 안에 선 인형 → 앞판(앞 그림을 앞판 윗선 아래만 오려 다시 얹음). 인형은 앞판 뒤에 서서 머리·어깨만 테두리 위로 보인다 */
    const BOX_FRONT = 105 / 600;                             // 상자 그림에서 앞판 윗선의 높이 비율(위에서부터)
    const boxGroup = (parent, withLid = true) => {
      const g = T.el('g', { 'pointer-events': 'none', 'data-nc-local': '1' }, parent);   // 상자 속 인형은 상자 기준 좌표(see 가 무대 좌표로 재지 않게)
      const bh = BOXW / asp('nc_prop_box');
      S.boxImg = standW(T, g, 'nc_prop_box', 0, 0, BOXW);
      S.boxInner = T.el('g', {}, g);                         // 상자 속(인형)
      const id = 'ncBx' + Math.random().toString(36).slice(2, 8), cp = T.el('clipPath', { id }, g);
      T.el('rect', { x: -BOXW, y: -bh * (1 - BOX_FRONT), width: BOXW * 2, height: bh }, cp);
      S.boxFront = T.el('g', { 'clip-path': `url(#${id})` }, g);
      sprite(T, S.boxFront, 'nc_prop_box', -BOXW / 2, -bh, BOXW, bh);
      if (withLid) { S.lid = T.el('g', {}, g); standW(T, S.lid, 'nc_prop_lid', 0, -bh + 50, BOXW + 8); }
      S.boxH = bh;
      return g;
    };
    const SET = {
      1() {
        reset(); bgImage('nc_bg_party'); setView();
        stand(T, S.back, 'nc_prop_tree', 150, 498, 330);
        /* 문: 문 안(밤)에 삼촌이 서 있고 문짝이 열린다 */
        put(T, C.godfather, doorAt.x, 466, { look: 'arrive', to: 'left', parent: S.back, s: .96 }); C.godfather.pos.style.opacity = '0';
        const box = boxGroup(T.el('g', {}, T.world), true); box.parentNode.remove();
        C.godfather.hold({ draw: (g, x, y) => { g.appendChild(box); box.setAttribute('transform', `translate(${x - 40} ${y + 66})`); } });
        S.door = T.el('g', { 'pointer-events': 'none' }, S.back); standW(T, S.door, 'nc_prop_door', doorAt.x, doorAt.by, doorAt.h * asp('nc_prop_door'));
        S.door.style.transformBox = 'view-box'; S.door.style.transformOrigin = `${doorAt.x + doorAt.h * asp('nc_prop_door') / 2}px ${doorAt.by}px`;
        put(T, C.clara, 420, 528, { look: 'laugh', to: 'right', parent: S.act });
        fg('nc_fg_pine', 70, 150, 120, false);
        S.treeSpan = [150 - 165 * asp('nc_prop_tree'), 150 + 165 * asp('nc_prop_tree')];
        see([C.clara], [S.treeSpan], 0);
      },
      2() {
        reset(); bgImage('nc_bg_table'); setView(1.08, 500, 330);
        /* 상자 양쪽에 클라라와 삼촌이 마주 선다. */
        put(T, C.clara, 300, TABLE_FEET, { look: 'worry', to: 'right', parent: S.act });
        put(T, C.godfather, 620, TABLE_FEET + 6, { look: 'arrive', to: 'left', parent: S.act });
        tableFront();
        const box = boxGroup(T.el('g', {}, T.world), true); box.parentNode.remove();
        S.boxAt = [480, TABLE_Y];
        C.godfather.hold({ draw: (g, x, y) => { g.appendChild(box); box.setAttribute('transform', `translate(${x + 34} ${y + 8})`); } });
        S.boxG = box;
        /* 상자 속 인형: 뚜껑이 덮인 동안은 뚜껑 밑에 숨고(발 -20), 열리면 위로 올라와 머리·어깨가 앞판 위로 보인다 */
        put(T, C.doll, 0, -20, { look: 'rest', to: 'left', parent: S.boxInner });
        fg('nc_fg_table', 900, 590, 60);
        S.boxSpan = [S.boxAt[0] - BOXW / 2 - 4, S.boxAt[0] + BOXW / 2 + 4];
        see([C.godfather, C.clara], [S.boxSpan], 0);
      },
      3() {
        reset(); bgImage('nc_bg_table'); setView(1.1, 510, 330);
        put(T, C.clara, 435, TABLE_FEET, { look: 'receive', to: 'right', parent: S.act });
        tableFront();
        S.standX = 520;
        stand(T, S.top, 'nc_prop_stand', S.standX, TABLE_Y, 100);
        put(T, C.doll, S.standX, TABLE_Y - 8, { look: 'rest', to: 'left', parent: S.top });
        C.clara.hold({ f: 'nc_prop_nut', w: 26, dy: -12 });
        fg('nc_fg_table', 900, 590, 60);
        see([C.clara, C.doll], null, 0);
      },
      4() {
        reset(); bgImage('nc_bg_table'); setView();
        put(T, C.clara, 430, TABLE_FEET, { look: 'worry', to: 'right', parent: S.act });
        tableFront();
        S.standX = 540;
        stand(T, S.top, 'nc_prop_stand', S.standX, TABLE_Y, 100);
        put(T, C.doll, S.standX, TABLE_Y - 8, { look: 'loose', to: 'left', parent: S.top });
        fg('nc_fg_table', 900, 590, 60);
        see([C.clara, C.doll], null, 0);
      },
      /* 4장 뒤(의자): 손수건을 맨 뒤 */
      chair() {
        reset(); bgImage('nc_bg_chair_evening'); setView();
        basketAt('chair');
        put(T, C.clara, 650, 530, { look: 'kneel_hug', to: 'right', parent: S.act });
        put(T, C.doll, 0, 0, { look: 'tucked', to: 'left', parent: S.top });
        const [hx, hy] = C.clara.hand(); C.doll.place(hx + 6, hy + 34);
        S.basketSpan = [BASKETS.chair.poly[0][0] - 4, BASKETS.chair.poly[1][0] + 4];
        see([C.clara, S.basketSpan], null, 0);
      },
      5() {
        reset(); bgImage('nc_bg_parlor_night'); setView();
        S.tree = T.el('g', { 'pointer-events': 'none' }, S.back); stand(T, S.tree, 'nc_prop_tree', 742, 474, 440);
        S.tree.style.transformBox = 'view-box'; S.tree.style.transformOrigin = '742px 474px';
        basketAt('parlor');
        put(T, C.clara, 222, 508, { look: 'doze', to: 'right', parent: S.act });
        put(T, C.doll, S.basket[0], S.nestY, { look: 'tucked', to: 'left', parent: S.basketG });
        fg('nc_fg_pine', 60, 120, 110, false);
        const tw = 220 * asp('nc_prop_tree'); S.treeSpan = [742 - tw, 742 + tw];
        S.basketSpan = [BASKETS.parlor.poly[0][0] - 4, BASKETS.parlor.poly[1][0] + 4];
        see([C.clara], [S.treeSpan], 0);
      },
      6() { floorSet(); },
      7() {
        floorSet(true);
      },
      8() {
        reset(); bgImage('nc_bg_parlor_night'); setView(1.05, 490, 300);
        put(T, C.clara, 400, 528, { look: 'worry', to: 'right', parent: S.act });
        put(T, C.doll, 565, 526, { look: 'relax', to: 'left', parent: S.act });
        S.slip = loose('nc_prop_slipper', 50); S.slip.setAttribute('transform', `translate(${355} 520)`);
        fg('nc_fg_pine', 60, 120, 110, false); fg('nc_fg_pine', 940, 120, 110, true);
        see([C.clara, C.doll], [[330, 380]], 0);
      },
      9() {
        reset();
        const lb = QS.get('snow') !== 'plain';
        bgImage(lb ? 'nc_bg_snow_lb' : 'nc_bg_snow'); setView();
        S.bridgeY = 540;
        standW(T, S.back, 'nc_prop_bridge', 500, S.bridgeY, 620);
        S.deck = S.bridgeY - 620 / asp('nc_prop_bridge') * .43;   // 상판 윗면
        /* 아래 눈송이: 다리 아래 가는 가지 위 */
        S.branch = T.el('g', { 'pointer-events': 'none' }, S.mid); standW(T, S.branch, 'nc_prop_snow_branch', 470, 520, 210);
        S.branch.style.transformBox = 'fill-box'; S.branch.style.transformOrigin = '50% 100%';
        S.flUp = [450, S.deck - 128]; S.flDn = [470, 478];
        S.flakeUp = loose('nc_prop_flake', 46); S.flakeUp.setAttribute('transform', `translate(${S.flUp[0]} ${S.flUp[1]})`);
        S.flakeDn = loose('nc_prop_flake', 46); S.flakeDn.setAttribute('transform', `translate(${S.flDn[0]} ${S.flDn[1]})`); S.mid.appendChild(S.flakeDn);
        put(T, C.clara, 650, S.deck + 6, { look: 'reach', to: 'right', parent: S.act });
        put(T, C.prince, 745, S.deck + 6, { look: 'guide', to: 'left', parent: S.act });
        fg('nc_fg_snow', 60, 130, 120, false);
        S.flSpan = [S.flUp[0] - 34, S.flDn[0] + 34];
        see([C.clara, C.prince], [S.flSpan], 0);
      },
      10() {
        reset(); bgImage('nc_bg_sweets'); setView();
        const gh = 270, gw = gh * asp('nc_prop_wafer_gate');
        S.gateL = T.el('g', { 'pointer-events': 'none' }, S.back); stand(T, S.gateL, 'nc_prop_wafer_gate', 520 - gw / 2, 420, gh);
        S.gateR = T.el('g', { 'pointer-events': 'none' }, S.back); stand(T, S.gateR, 'nc_prop_wafer_gate', 520 + gw / 2, 420, gh, { transform: `translate(${2 * (520 + gw / 2)} 0) scale(-1 1)` });
        put(T, C.clara, 230, 526, { look: 'laugh', to: 'right', parent: S.act });
        put(T, C.prince, 345, 526, { look: 'gate', to: 'right', parent: S.act });
        put(T, C.fairy, 600, 522, { look: 'welcome', parent: S.act }); C.fairy.pos.style.opacity = '0';   // 열린 문 자리 600(2026-12-09 사용자 결정: 가로에서도 당겨, 폰 세로에서 "어서 와!"의 요정과 클라라가 함께. 전에는 720)
        S.flowerSpan = [574, 946];
        S.flowers = [620, 715, 810, 900].map((x, i) => { const g = T.el('g', { 'pointer-events': 'none' }, S.top); stand(T, g, 'nc_prop_flower_bud', x, 560 - (i % 2) * 6, 92); g.style.transformBox = 'fill-box'; g.style.transformOrigin = '50% 100%'; return { g, x, by: 560 - (i % 2) * 6 }; });
        fg('nc_fg_petals', 40, 600, 130, false); fg('nc_fg_petals', 960, 600, 130, true);
        S.gateSpan = [520 - gw, 520 + gw];
        see([C.clara, C.prince], [S.gateSpan], 0);
      },
      11() {
        reset(); bgImage('nc_bg_morning'); setView(1.05, 420, 300);
        basketAt('morning');
        put(T, C.clara, 185, 528, { look: 'stretch', parent: S.act });
        put(T, C.doll, S.basket[0], S.nestY, { look: 'tucked', to: 'left', parent: S.basketG });
        S.basketSpan = [BASKETS.morning.poly[0][0] - 4, BASKETS.morning.poly[1][0] + 4];
        see([C.clara], [S.basketSpan], 0);
      },
    };
    /* 6·7장 마루(의자 왼쪽, 오른쪽 벽구멍, 가운데 깔개) */
    const HOLE = [893, 412];
    function floorSet(seven) {
      reset(); bgImage('nc_bg_floor_night'); setView(1.12, 560, 330);
      S.rug = [470, 528];
      put(T, C.clara, 222, 508, { look: 'turn', to: 'right', parent: S.act });
      if (!seven) {
        put(T, C.doll, 370, 526, { look: 'lead', to: 'right', parent: S.act });
        put(T, C.guard_round, -90, 530, { look: 'stand', to: 'right', parent: S.act });
        put(T, C.guard_flat, -170, 528, { look: 'stand', to: 'right', parent: S.act });
        [C.king, C.grey, C.brown].forEach(m => { put(T, m, HOLE[0], 470, { look: m === C.king ? 'peek' : 'in', to: 'left', parent: S.act }); m.pos.style.opacity = '0'; });
      } else {
        put(T, C.guard_flat, 250, 530, { look: 'stand', to: 'right', parent: S.act });
        put(T, C.guard_round, 305, 532, { look: 'stand', to: 'right', parent: S.act });
        put(T, C.doll, 370, 526, { look: 'brace', to: 'right', parent: S.act });
        put(T, C.king, 545, 512, { look: 'call', parent: S.act });
        put(T, C.grey, 610, 498, { look: 'ear', to: 'left', parent: S.act });
        put(T, C.brown, 640, 532, { look: 'sniff', parent: S.act });
      }
      S.act.appendChild(C.clara.pos);
      fg('nc_fg_floor', 500, 602, 52);
      S.holeSpan = [HOLE[0] - 70, HOLE[0] + 40];
      S.miceSpan = [515, 670];                               // 생쥐 셋이 모인 자리(왕 545·회색 610·밤색 640)
      if (seven) see([C.clara, C.doll], [S.miceSpan], 0); else see([C.clara, C.doll], null, 0);
    }
    const setScene = n => { (SET[n] || SET[1])(); };

    /* ================= 연출 동사 (놀이와 읽어 주기가 같이 쓴다) ================= */
    const A = {
      look(who, pose, d) { const a = C[who]; if (!a) return null; a.look(pose, d || a.want); return null; },
      face(who, d) { const a = C[who]; if (a) a.turn(d); return null; },
      hop(who, h = 12) { const a = C[who]; if (!a || document.hidden) return null; return a.hop(+h, 360); },
      wait(ms) { return document.hidden ? null : sleep(+ms); },
      finale() { finaleMusic(); return null; },   // 맨 끝 축하 음악(11장 마지막 동사)
      sfx(n, v) { sfx(n, v ? +v : .6); return null; },
      bgm(n, a1) {
        if (n === 'off') { musOff(a1 ? +a1 : 1.5); return null; }
        if (n === 'dip') { try { const h = AudioFX.bgmNow(); if (h) h.dip(+a1 || 4, .35); } catch (e) { /* 무시 */ } return null; }
        if (n === 'next') { musOff(1); const t = musTok; return sleep(1100).then(() => { if (t === musTok) musOn(a1); }); }   // 앞 곡이 끝난 뒤 다음 곡(겹치지 않게)
        musOn(n); return null;
      },
      cut(id, ms) { return cutPic(id, ms); },
      /* steps 의 pan:곳 — 세로에서만 카메라가 그쪽으로 간다(가로는 그대로) */
      pan(where) {
        const sc = (window.__nc || {}).scene;
        if (where === 'basket') return see([S.basketSpan || C.doll], [S.treeSpan].filter(Boolean));
        if (where === 'hole') return see([S.holeSpan]);
        if (sc === 5) return see([C.clara], [S.treeSpan]);
        if (sc === 6) return C.king.x < 700 ? see([C.doll, S.miceSpan], [C.clara]) : see([C.clara, C.doll]);   // 생쥐가 모인 뒤면 인형과 생쥐, 아니면 클라라와 인형
        if (sc === 7) return see([C.clara, C.doll]);
        return see([C.clara]);
      },

      /* 1장: 문이 열리고 삼촌이 상자를 받쳐 들고 들어온다 */
      async door_open() {
        const t = tok, g = C.godfather;
        sfx('door_bell', .55);
        if (!document.hidden) S.door.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(.08)' }], { duration: 650, easing: 'ease-in', fill: 'forwards' });
        else S.door.style.display = 'none';
        g.pos.style.opacity = '1';
        await sleep(450); if (!live(t)) return;
        S.act.appendChild(g.pos);
        see([[690, 850]], [C.clara], 1500);                  // 삼촌이 들어서는 자리(770)
        await glide(g, 770, 532, 1500);
      },
      /* 2장: 삼촌이 상자를 탁자에 내려놓는다 */
      async box_down() {
        const t = tok, g = C.godfather;
        const [hx, hy] = g.hand(); g.hold(null);
        S.top.appendChild(S.boxG); S.boxG.setAttribute('transform', `translate(${hx + 34} ${hy + 8})`);
        sfx('box_rustle', .5);
        await arc(S.boxG, hx + 34, hy + 8, S.boxAt[0], S.boxAt[1], 800, 20);
        if (!live(t)) return;
        S.boxZ = zone(S.ui, S.boxAt[0], S.boxAt[1] - S.boxH / 2 - 6, 116, 96);
        S.boxZ.setAttribute('pointer-events', 'none');
      },
      async box_open() {
        const t = tok;
        if (S.boxZ) S.boxZ.remove();
        sfx('lid_ding', .6); sfx('box_rustle', .35);
        if (!document.hidden) await S.lid.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: 'translate(70px,-60px) rotate(18deg)', opacity: 1, offset: .6 }, { transform: 'translate(120px,-30px) rotate(26deg)', opacity: 0 }], { duration: 750, easing: 'ease-out', fill: 'forwards' }).finished.catch(() => {});
        else S.lid.style.display = 'none';
        if (!live(t)) return;
        musOff(1.6);   // 행진곡 응답구가 뚜껑과 함께 끝난다
        const d = C.doll;
        await glide(d, d.x, d.y - 30, 500, { n: 1, hopH: .1 });
        if (live(t)) d.hop(6, 300);
      },
      /* 3장 */
      async stand_turn() {
        const d = C.doll; sfx('pop', .3);
        await d.hop(5, 260); d.look('open', 'left');
        return sleep(300);
      },
      async nut_press() {
        const t = tok, c = C.clara, d = C.doll;
        const [x0, y0] = c.hand(), [jx, jy] = d.jaw();
        c.hold(null);
        const nut = S.nut = loose('nc_prop_nut', 26);
        c.look('reach', 'right');
        // 손에 든 호두가 입에 닿으면 클라라가 몸을 앞으로 기울인다.
        const [hx, hy] = c.hand();
        const reach = jx - hx - 8, down = jy - hy;
        await Promise.all([
          arc(nut, x0, y0 - 12, jx, jy, 570, 9),
          T.anim(c.body, [
            { translate: '0 0' },
            { translate: `${reach}px ${down - 7}px`, offset: .64 },
            { translate: `${reach}px ${down}px`, offset: .9 },
            { translate: `${reach}px ${down}px` },
          ], 760),
        ]);
        if (!live(t)) return;
      },
      async jaw_crack() {
        const t = tok, d = C.doll;
        sfx('jaw_crack', .7);
        d.look('loose', 'left'); C.clara.body.style.translate = ''; C.clara.look('worry', 'right');
        if (!document.hidden) d.body.animate([{ rotate: '0deg' }, { rotate: '-6deg' }, { rotate: '3deg' }, { rotate: '0deg' }], 500);
        await sleep(300); if (!live(t)) return;
        sfx('nut_roll', .55);
        const [jx, jy] = d.jaw();
        if (S.nut) await arc(S.nut, jx, jy, jx - 70, TABLE_Y - 4, 900, 10, -540);
        if (!live(t)) return; await sleep(300);
      },
      /* 4장 */
      cloth_show() {
        S.cloths = {};
        [['blue', 360], ['yellow', 660]].forEach(([k, x]) => {
          const g = T.el('g', { 'pointer-events': 'none' }, S.top);
          const pg = T.el('g', { filter: 'url(#pp)' }, g); picW(T, pg, 'nc_prop_cloth_' + k, x, TABLE_Y - 18, 92);
          if (!document.hidden && !T.readInstant()) g.animate([{ opacity: 0, translate: '0 -20px' }, { opacity: 1, translate: '0 0' }], { duration: 400, easing: 'ease-out' });
          S.cloths[k] = { g, x, y: TABLE_Y - 18 };
        });
        sfx('cloth_swish', .4);
        return sleep(400);
      },
      async tie() {
        const t = tok, d = C.doll, cl = S.cloths && S.cloths.blue;
        if (S.cloths && S.cloths.yellow) fade(S.cloths.yellow.g, 1, 0, 400);
        sfx('cloth_swish', .6);
        if (cl) {
          const [jx, jy] = d.world([.43, .46]);
          const inner = cl.g.firstChild; inner.setAttribute('transform', `translate(${-cl.x} ${-cl.y})`);
          const cloth = inner.firstChild;
          cloth.style.transformBox = 'fill-box'; cloth.style.transformOrigin = 'center';
          if (!document.hidden) cloth.animate([{ scale: '1' }, { scale: '.2' }], { duration: 700, easing: 'ease-in-out', fill: 'forwards' });
          await arc(cl.g, cl.x, cl.y, jx, jy, 700, 50);
          if (!live(t)) return;
          cl.g.remove();
        }
        d.look('tied', 'left'); sfx('knot_pluck', .6);
        await d.hop(5, 300); if (!live(t)) return;
        await sleep(400);
      },
      /* 4장 끝: 의자 장면으로 디졸브 */
      async to_chair() {
        const snap = Ly => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('pointer-events', 'none'); [...Ly.children].forEach(n => g.appendChild(n.cloneNode(true))); return g; };
        const old = document.hidden ? null : [snap(T.bg), snap(T.world), snap(T.fx)];
        const [x0, z0] = camX();
        SET.chair();
        if (!old) return null;
        /* 앞 장면 사진은 앞 장면 카메라로 보던 자리에 그대로 보이게(새 카메라 x1·확대 z1 기준으로 옮기고 키운다) */
        const [x1, z1] = camX(), k = z0 / z1, t = `translate(${x1} 280) scale(${k}) translate(${-x0} -280)`;
        old.forEach((g, i) => { [T.bg, T.world, T.fx][i].appendChild(g); if (Math.abs(x1 - x0) > .5 || Math.abs(k - 1) > .001) g.setAttribute('transform', t); });
        await Promise.all(old.map(g => g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, easing: 'ease-in-out', fill: 'forwards' }).finished.catch(() => {})));
        old.forEach(g => g.remove());
        return null;
      },
      async basket_tuck() {
        const t = tok, d = C.doll;
        await glide(d, S.basket[0], S.nestY - 56, 900, { hopH: .2, n: 1 });
        if (!live(t)) return;
        S.basketG.appendChild(d.pos);                        // 바구니 앞면 뒤로 들어가 눕는다
        await glide(d, S.basket[0], S.nestY, 400, { hopH: 0, n: 1 });
        if (!live(t)) return;
        sfx('basket_set', .55);
        await sleep(300);
      },
      async clara_sit() {
        const t = tok, c = C.clara;
        c.look('laugh', 'left');
        const pp = see([[140, 230]], [S.basketSpan], 1300);      // 의자 쪽(도착 자리), 남는 폭은 바구니 쪽
        await glide(c, 185, 528, 1300);
        await pp; if (!live(t)) return;
        c.look('yawn'); sfx('yawn', .35);
        await sleep(700);
      },
      /* 5장 */
      async tree_grow() {
        sfx('tree_grow', .6);
        see([S.treeSpan], [C.clara], 1400);
        if (document.hidden) { S.tree.style.transform = 'scale(1.06,1.22)'; return; }
        await S.tree.animate([{ transform: 'scale(1,1)' }, { transform: 'scale(1.06,1.22)' }], { duration: 1800, easing: 'ease-out', fill: 'forwards' }).finished.catch(() => {});
      },
      async doll_rise() {
        const t = tok, d = C.doll;
        d.look('rise', 'left'); d.place(S.basket[0], S.basket[1] + d.h + 2);        // 바구니 속에 숨은 채로 시작(천 뒤)
        await glide(d, S.basket[0], S.basket[1] + 28, 800, { n: 1, hopH: .06 });   // 머리·어깨가 천 위로 올라온다
        if (!live(t)) return;
        sfx('wink_ting', .6);
      },
      /* 6장 */
      async king_peek() {
        const t = tok, k = C.king;
        const pp = see([S.holeSpan, [750, 830]], null, 900);   // 쥐구멍과 왕이 멈출 자리(790)
        k.place(HOLE[0] - 10, 470); k.pos.style.opacity = '1';
        sfx('mouse_pizz', .45);
        await glide(k, 790, 486, 900, { hopH: .06 });
        if (!live(t)) return; await pp;
      },
      async mice_peek() {
        const t = tok;
        sfx('mice_scurry', .4);
        see([[750, 910]], [S.holeSpan], 800);
        [[C.grey, 850, 472], [C.brown, 880, 506]].forEach(([m, x, y], i) => { m.place(HOLE[0], 470); m.pos.style.opacity = '1'; setTimeout(() => { if (live(t)) glide(m, x, y, 700, { hopH: .07 }); }, i * 250); });
        await sleep(900);
      },
      async march() {
        const t = tok, gr = C.guard_round, gf = C.guard_flat;
        await see([C.clara, C.doll], [[250, 330]]);           // 병정이 들어와 멈출 자리(250·305)
        gr.look('march_a', 'right'); gf.look('march_a', 'right');
        const beat = setInterval(() => { if (live(t)) sfx('snare_march', .4); }, 900);
        await Promise.all([glide(gr, 305, 532, 2600, { hopH: .07, n: 6 }), sleep(250).then(() => glide(gf, 250, 530, 2400, { hopH: .07, n: 6 }))]);
        clearInterval(beat);
        if (!live(t)) return;
        gr.look('stand', 'right'); gf.look('stand', 'right'); sfx('pop', .3);
        await sleep(400);
      },
      async mice_gather() {
        const t = tok;
        sfx('mice_scurry', .45);
        const pp = see([C.doll, S.miceSpan], null, 1400);   // 생쥐들이 모일 자리
        await Promise.all([glide(C.king, 545, 512, 1500, { hopH: .06 }), sleep(150).then(() => glide(C.grey, 610, 498, 1400, { hopH: .06 })), sleep(300).then(() => glide(C.brown, 640, 532, 1300, { hopH: .05 })), pp]);
        if (!live(t)) return;
        C.king.look('call');
      },
      /* 7장 */
      slipper_show() {
        const c = C.clara; c.look('toss', 'right'); c.place(270, 528);
        c.hold({ f: 'nc_prop_slipper', w: 54, dy: 4 });
        return null;
      },
      async slipper_toss() {
        const t = tok, c = C.clara;
        const [hx, hy] = c.hand(); c.hold(null);
        if (S.slipZ) S.slipZ.remove();
        const s = loose('nc_prop_slipper', 54); S.slip = s;
        sfx('slipper_whoosh', .6);
        await arc(s, hx, hy + 4, S.rug[0], S.rug[1], 650, 80, 360);
        if (!live(t)) return;
        sfx('slipper_tap', .75);
        C.king.look('startle', 'left'); C.grey.look('jump', 'left'); C.brown.look('freeze', 'left');
        [C.king, C.grey, C.brown].forEach(m => m.hop(10, 300));
        await sleep(500);
      },
      async mice_out() {
        const t = tok;
        const pp = see([S.holeSpan], [S.miceSpan], 1500);
        sfx('mice_scurry', .55);
        const run1 = (m, d) => sleep(d).then(async () => {
          if (!live(t)) return;
          m.look(m === C.king ? 'turn' : 'out', 'right');
          await glide(m, HOLE[0] - 30, 474, 1300, { hopH: .05 });
          if (!live(t)) return;
          await glide(m, HOLE[0] + 6, 440, 420, { n: 1, hopH: .02 });
          await fade(m.pos, 1, 0, 250);
        });
        await Promise.all([run1(C.king, 0), run1(C.grey, 250), run1(C.brown, 450), pp]);
      },
      /* 8장 */
      async slipper_on() {
        const t = tok, c = C.clara;
        if (S.slip) { await arc(S.slip, 355, 520, c.x - 10, 524, 450, 10); if (!live(t)) return; await fade(S.slip, 1, 0, 250); }
        sfx('pop', .35); c.look('laugh', 'right');
        await sleep(300);
      },
      async transform() {
        const t = tok, d = C.doll, p = C.prince;
        sfx('cape_flutter', .6); sfx('transform_shimmer', .55);
        put(T, p, d.x, d.y, { look: 'bow', to: 'left', parent: S.act }); p.pos.style.opacity = '0';
        if (!document.hidden) {
          await Promise.all([d.pos.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: 'forwards' }).finished.catch(() => {}),
            p.pos.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, delay: 300, fill: 'forwards' }).finished.catch(() => {})]);
        }
        if (!live(t)) return;
        p.pos.getAnimations().forEach(a => a.cancel()); p.pos.style.opacity = '1'; hide(d);
      },
      /* 9장 */
      async flake_up() {
        const t = tok, c = C.clara, p = C.prince;
        c.look('snow', 'left'); p.look('follow_flake');
        sfx('snow_tin', .6);
        const [hx, hy] = c.hand();
        await arc(S.flakeUp, S.flUp[0], S.flUp[1], hx, hy - 16, 1100, 60, 90);
        if (!live(t)) return;
        sfx('snow_touch', .6);
        if (!document.hidden) S.flakeUp.animate([{ opacity: 1 }, { opacity: .9 }], 200);
      },
      async cross() {
        const t = tok, c = C.clara, p = C.prince;
        p.look('cross', 'left'); c.look('snow', 'left');
        fade(S.flakeUp, 1, 0, 600);
        see([[250, 445]], null, 2200);                       // 건너간 자리(클라라 300·왕자 395)
        await Promise.all([glide(c, 300, S.deck + 6, 2600, { hopH: .04 }), glide(p, 395, S.deck + 6, 2600, { hopH: .04 })]);
      },
      /* 10장 */
      async gate_open() {
        const t = tok;
        sfx('gate_wafer', .6);
        if (!document.hidden) await Promise.all([S.gateL.animate([{ translate: '0 0', opacity: 1 }, { translate: '-130px 0', opacity: 0 }], { duration: 1100, easing: 'ease-in-out', fill: 'forwards' }).finished,
          S.gateR.animate([{ translate: '0 0', opacity: 1 }, { translate: '130px 0', opacity: 0 }], { duration: 1100, easing: 'ease-in-out', fill: 'forwards' }).finished]).catch(() => {});
        else { S.gateL.style.display = S.gateR.style.display = 'none'; }
        if (!live(t)) return;
        see([C.fairy], [C.prince, C.clara], 1000);
        C.fairy.look('welcome'); await fade(C.fairy.pos, 0, 1, 600);
        if (!live(t)) return;
        sfx('harp_gliss', .35);
        await sleep(600);
      },
      async bloom() {
        const t = tok, f = C.fairy;
        f.look('turn', 'right');
        await see([S.flowerSpan], [C.fairy], 900);
        for (const fl of S.flowers) {
          if (!live(t)) return;
          fl.g.innerHTML = ''; stand(T, fl.g, 'nc_prop_flower_open', fl.x, fl.by, 92);
          if (!document.hidden) fl.g.animate([{ transform: 'scale(.7,.85)' }, { transform: 'scale(1.06,1.04)', offset: .6 }, { transform: 'scale(1,1)' }], { duration: 520, easing: 'ease-out' });
          sfx('tiptoe_ting', .45);
          await sleep(document.hidden ? 0 : 600);
        }
      },
      async petal_fold() {
        const fl = S.flowers[S.flowers.length - 1];
        see([[fl.x - 50, fl.x + 50]], [C.fairy], 700);
        sfx('petal_fold', .55);
        if (!document.hidden) await fl.g.animate([{ transform: 'scale(1,1)' }, { transform: 'scale(.85,.95)' }], { duration: 500, fill: 'forwards' }).finished.catch(() => {});
        fl.g.getAnimations().forEach(a => a.cancel());
        fl.g.innerHTML = ''; stand(T, fl.g, 'nc_prop_flower_bud', fl.x, fl.by, 92);
      },
      /* 11장 */
      async lift_doll() {
        const t = tok, c = C.clara, d = C.doll;
        c.look('cradle', 'right');
        see([S.basketSpan], [C.clara], 900);
        const [hx, hy] = c.hand();
        sfx('chime_up', .35);
        if (S.basketG && d.pos.parentNode === S.basketG) {   // 바구니 안에서 먼저 일어나 천 위로 나온 뒤 앞으로 옮겨 간다(갑자기 앞에 튀어나오지 않게)
          d.look('nestle', 'left'); d.place(S.basket[0], S.basket[1] + d.h * .55);
          await glide(d, S.basket[0], S.basket[1] - 2, 450, { n: 1, hopH: 0 });
          if (!live(t)) return;
        }
        S.top.appendChild(d.pos); d.look('nestle', 'left');
        see([C.clara], null, 1300);
        await glide(d, hx + 4, hy + 46, 1300, { n: 1, hopH: .4 });
        if (!live(t)) return;
        sfx('warm_chord', .4);
      },
      settle() { tok++; return null; },
    };
    /* 안 기다리는 동사(&이름) */
    Object.keys(A).forEach(k => { A['&' + k] = (...a) => { try { const r = A[k](...a); if (r && r.catch) r.catch(e => console.warn('[nc]', k, e)); } catch (e) { console.warn('[nc]', k, e); } return null; }; });

    /* 놀이 조작 */
    const ASK = {
      async box() {
        await see([S.boxSpan], [C.clara, C.godfather], 700);
        S.boxZ.setAttribute('pointer-events', 'all');
        const b = bob(S.boxG.firstChild ? S.boxG : S.boxG);
        await T.ask(line('B_ASK'), () => T.tap(S.boxZ, { prompt: line('B_ASK') }));
        b.cancel();
        await A.box_open();
      },
      async cloth() {
        await Promise.all([A.cloth_show(), see([[314, 406], [614, 706]], [C.doll], 800)]);   // 두 손수건(360·660)
        const mkOpt = k => { const c = S.cloths[k]; const z = zone(S.ui, c.x, c.y, 96, 80, ag => picW(T, ag, 'nc_prop_cloth_' + k, c.x, c.y, 92)); return { k, el: z, ok: k === 'blue', c }; };
        const opts = ['blue', 'yellow'].map(mkOpt).map(o => ({ ...o, onWrong: async () => { sfx('doop', .4); await wiggle(o.c.g); await say('D_NO'); } }));
        const r = await T.ask(line('D_ASK'), () => T.choose(opts, { prompt: line('D_ASK') }));
        opts.forEach(o => o.el.remove());
        await say('D_OK');
        await A.tie();
        return r;
      },
      async slipper() {
        await see([C.clara, [S.rug[0] - 40, S.rug[0] + 40]], [C.doll], 700);   // 손에 든 슬리퍼와 떨어질 깔개
        const c = C.clara, [hx, hy] = c.hand();
        S.slipZ = zone(S.ui, hx, hy + 4, 92, 88);
        const b = c.body.animate([{ translate: '0 0' }, { translate: '0 -4px' }, { translate: '0 0' }], { duration: 900, iterations: Infinity });
        await T.ask(line('G_ASK'), () => T.tap(S.slipZ, { prompt: line('G_ASK') }));
        b.cancel();
        await A.slipper_toss();
      },
      async flake() {
        /* 트레이 카드: 두 눈송이가 똑같아 보이지 않게 널빤지(다리)와의 위치를 함께 그린다 — 위 카드는 널빤지 위, 아래 카드는 널빤지 아래 */
        const flakeArt = ([fx, fy], up) => ag => {
          const py = fy + (up ? 26 : -26);
          T.el('rect', { x: fx - 46, y: py - 8, width: 92, height: 16, rx: 4, fill: '#8B5A3C' }, ag);
          T.el('rect', { x: fx - 46, y: py - 8, width: 92, height: 5, rx: 2.5, fill: '#F4F6FA' }, ag);
          T.el('circle', { cx: fx, cy: fy + (up ? -14 : 14), r: 31, fill: '#8EA7C8' }, ag);   // 흰 눈송이가 흰 카드에 묻히지 않게 밤하늘색 둥근 종이
          picW(T, ag, 'nc_prop_flake', fx, fy + (up ? -14 : 14), 54);
        };
        await see([S.flSpan], [C.clara], 800);
        const zu = zone(S.ui, S.flUp[0], S.flUp[1], 88, 88, flakeArt(S.flUp, true)), zd = zone(S.ui, S.flDn[0], S.flDn[1], 88, 88, flakeArt(S.flDn, false));
        const opts = [{ el: zu, ok: true }, { el: zd, ok: false, onWrong: async () => {
          sfx('doop', .4);
          if (!document.hidden) { S.branch.animate([{ rotate: '0deg' }, { rotate: '-4deg' }, { rotate: '3deg' }, { rotate: '0deg' }], 600); S.flakeDn.animate([{ translate: '0 0' }, { translate: '-6px -4px' }, { translate: '5px 0' }, { translate: '0 0' }], 600); }
          await say('I_NO');
        } }];
        await T.ask(line('I_ASK'), () => T.choose(opts, { prompt: line('I_ASK') }));
        zu.remove(); zd.remove();
        await A.flake_up();
      },
    };

    /* 대사마다 세로 시점(말하는 인물·사건 쪽). 기다리지 않는다(카메라가 도는 동안 말이 같이 나온다). 읽어 주기도 같은 표(글자 → 열쇠) */
    const CUE = {
      A1: () => see([C.clara], [S.treeSpan]),
      A2: () => see([C.clara], [C.godfather], 800),
      A3: () => see([C.godfather], [C.clara]),
      B1: () => see([C.godfather, C.clara, S.boxSpan]),
      B_READ: () => see([S.boxSpan, C.clara], [C.godfather]),
      B2: () => see([C.godfather, S.boxSpan], [C.clara]),
      B3: () => see([C.clara, S.boxSpan]),
      C1: () => see([C.clara, C.doll]),
      C2: () => see([C.clara, C.doll]),
      C3: () => see([C.clara, C.doll]),
      D1: () => see([C.clara, C.doll]),
      D_OK: () => see([C.clara, C.doll]),
      D_READ: () => see([C.clara, C.doll]),
      E1: () => see([C.clara], [S.treeSpan]),
      F2: () => see([C.king], [C.grey, C.brown]),
      F3: () => see([C.doll], [C.clara]),
      G1: () => see([C.clara, C.doll], [S.miceSpan]),
      G_READ: () => see([C.clara, [S.rug[0] - 40, S.rug[0] + 40]]),
      G2: () => see([C.king, C.grey, C.brown], [C.doll]),
      H1: () => see([C.clara, C.doll]),
      I1: () => see([C.clara, C.prince], [S.flSpan]),
      I_READ: () => see([C.clara, S.flSpan]),
      J1: () => see([C.clara, C.prince], [S.gateSpan]),
      J2: () => see([C.fairy, C.prince, C.clara]),   // 말하는 요정과 맞는 클라라·왕자(2026-12-09 요정을 열린 문 자리 600 으로 당겨 폰 세로에도 셋이 함께)
      J3: () => { const both = union([C.clara, [S.flowerSpan[0], S.flowerSpan[0] + 70]]); return see(both && both[1] - both[0] < T.viewWidth() - 8 ? [C.clara, C.prince, [S.flowerSpan[0], S.flowerSpan[0] + 70]] : [C.clara, C.prince], [S.flowerSpan]); },   // 꽃을 보고 말하는 클라라와 왕자, 폭이 되면 첫 꽃까지(남는 폭은 꽃 쪽. 꽃 끝을 다 넣으면 요정이 화면 끝에 반쯤 걸려 꽃 끝 10 남짓은 양보)
      K1: () => see([C.clara], [S.basketSpan]),
      K2: () => see([C.clara]),
    };
    const cue = k => { const f = CUE[k]; if (f && P()) { try { return f(); } catch (e) { console.warn('[nc] cue', k, e); } } return null; };
    /* 문으로 들어오는 삼촌을 보던 카메라가 말하는 인물 쪽으로 돌아오는 대사: 세로에서만 이동이 끝난 뒤 말한다(말하는 인물이 화면 밖인 순간이 없게).
       화면이 꺼졌거나 덮인 동안은 see 가 바로 끝나므로 기다리지 않는다. 가로는 cue 가 null 이라 그대로 */
    const cueWait = k => { const c = cue(k); return c && k === 'A2' ? Promise.race([c, new Promise(r => setTimeout(r, 1300))]) : null; };
    const KEY = {}; Object.entries(LINES).forEach(([k, v]) => { KEY[v] = k; });
    const say = async k => { const w = cueWait(k); if (w) await w; await T.say(line(k)); await sleep(350); };
    const runStep = async s => {
      if (s.startsWith('say:')) return say(s.slice(4));
      if (s.startsWith('ask:')) return ASK[s.slice(4)]();
      const [name, ...args] = s.split(':');
      const f = A[name];
      if (!f) { console.warn('[nc] 모르는 동사', s); return null; }
      try { const r = f(...args); if (r && r.then) await r; } catch (e) { console.warn('[nc] 동사 실패', s, e); }
      return null;
    };

    /* ================= 읽어 주기 ================= */
    if (T.reading()) {
      const RA = Object.assign({}, A, { set: n => { setScene(+n); return null; } });
      const RW = Object.create(T);
      /* 녹음이 없는 줄도 글자는 보인다(엔진은 읽어 주기에서 녹음 없는 줄을 바로 건너뛴다 → 이 동화는 말풍선을 읽을 만큼 띄운다, 소리는 없음) */
      const hasClip = t => { try { const en = typeof englishOn === 'function' && englishOn(); if (en) return !!(NARRATION_CLIPS_EN[t] && NARRATION_CLIPS_EN[t].c); return typeof NARRATION_CLIPS !== 'undefined' && !!NARRATION_CLIPS[t]; } catch (e) { return false; } };
      RW.say = async (text, o = {}) => { const w = cueWait(KEY[text]); if (w) await w; return hasClip(text) ? T.say(text, o) : T.say(text, { ...o, recordedOnly: false }); };
      try {
        const r = await T.readPlay.call(RW, RA);
        await finaleWait();   // 끝 음악이 끝날 무렵까지(화면을 꺼도 타이머로 넘어간다)
        await sleep(400);
        return r;
      } finally { musOff(2); A.settle(); }
    }

    /* ================= 놀이 ================= */
    const from = Math.max(1, Math.min(11, +QS.get('from') || 1));
    window.__nc = { scene: 0 };
    let first = true;
    for (const sc of SCENES) {
      if (sc.n < from) continue;
      window.__nc.scene = sc.n;
      if (first) { setScene(sc.n); await T.curtain(true); first = false; }
      else await T.sceneCard(tr(sc.card), () => setScene(sc.n));
      for (const s of sc.steps) await runStep(s);
    }
    window.__nc.scene = 12;
    musOff(2.5);
    await finaleWait();
    T.finale(); await sleep(1200);
    return '친구가 곤란할 때 곁에서 도와줄 수 있어요.';
  }

  Tale.mount({ title: '호두까기 인형', subtitle: '', read: true, run: T => run(Tale.api) });
})();
