/* 백설공주 — 그림 형제 원작 그대로. 기획: tales/snow_white/PLAN.md (11장, 2026-10-20 확정), 화면·대사: SCRIPT.md (2026-10-20 재기획)
   거울·질투 → 사냥꾼 → 난쟁이 집 문(톡) → 식탁 → 일곱 번째 침대 → 난쟁이의 당부 → 큰 침대 짜기 →
   침대 여덟 개 세기(톡 한 번, 1~8 저절로) → 이제 잘 시간 침대 색 찾기(고르기 3번) → 할머니와 사과 → 유리관과 왕자(덜컹, 사과 조각) → 깨어나요(손 톡).
   톡은 세 번뿐(문 · 침대 세기 시작 · 깨어남), 연타 없음. 줄거리를 바꾸는 선택 없음. 입맞춤 없음.
   크기 원칙: 백설은 모든 장면에서 같은 크기다 (자세마다 머리 크기가 같게 높이를 맞췄다). 난쟁이 가구가 백설에게 작은 것이지, 백설을 줄이지 않는다.
   난쟁이 목소리: 일곱 명이 따로(dwarfa~g). [난쟁이들] 대사는 일곱 목소리를 겹친 합창 파일(chorus.js, mix_chorus.py).
   교훈: 질투는 마음을 해친다. 낯선 사람이 주는 것은 어른에게 물어보고 받는다.
   그림: assets/v3w/sw_*.webp (목록은 tools/app/gen/jobs_snow_white.json — sw_ 머리글자는 해와 바람과 같이 쓰므로 그 목록에 있는 것만 쓴다)
   화려하게 다시 그리기(VISUAL_PLAN.md, 2026-10-22): 성·숲·집 앞·빈터 배경 v2 + 층 소품 sw_layer_*(중간 층은 배우 뒤, 앞 가림 층은 맨 앞, 모두 누름 없음) */
(() => {
  const AS = '../../assets/v3w/';
  /* 그림 폭/높이 비율 (사방 여백 없이 오린 그림) */
  const ASP = { snow_stand: .43, snow_flee: .69, snow_eat: .435, snow_chair_small: .6017, snow_chair: .51, snow_bedsleep: 1.6522, snow_receive: .445,
    snow_awake: .75, queen_mirror: .6, queen_fist: .605, hunter_shake: .52, dwarfs_row: 2.8188, dwarf_hammer: .84,
    dwarf_plank: .915, dwarf_smile: .57, dwarfs_worry: 1.03, granny_basket: .765, prince: .365,
    prop_mirror: .675, prop_apple: .925, prop_apple_bitten: .9187, prop_apple_piece: .9437, prop_coffin: 2.1875,
    prop_door_closed: 1.0063, prop_door_open: .9756, prop_table: 2.2556, prop_chair: .7929, prop_chair_7: .7857,
    prop_bed1: 1.5857, prop_bed2: 1.5857, prop_bed3: 1.5786, prop_bed4: 1.5857, prop_bed5: 1.5857, prop_bed6: 1.5857, prop_bed7: 1.5857,
    prop_bed_big: 1.5, prop_planks: 1.1938, prop_glow: .98, prop_petals: 1.0526,
    snow_bedknees: 1.5738, snow_bedtoes: 1.5786, snow_bedcurl: 1.519, prop_mirror_face: .9875, prop_lantern: .6833,
    /* 화려하게 다시 그리기(VISUAL_PLAN.md, 2026-10-22): 중간 층·앞 가림 층 소품 (tools/app/gen/post_v2.py 로 오림) */
    layer_chandelier: .94, layer_candelabra: .4883, layer_curtain_side: .3817, layer_vine: .4133, layer_mushrooms: 1.0583,
    layer_bluebells: .8117, layer_fern_front: 1.1017, layer_flowers_front: 1.07, layer_flowers_mid: 2.3316, layer_branch: 1.07,
    layer_bird_blue: 1.0083, layer_bird_robin: 1.0017, layer_rabbit: .6517, layer_fawn: 1.2617, layer_butterfly: 1.205 };
  const BGS = ['queen_room_v2', 'forest_v2', 'house_front_v2', 'house_table2', 'house_bed2', 'hill_v2'];   /* 성·숲·집 앞·빈터는 v2(다층) */
  const ROOM_ART = { house_bed2: 'house_bed3', house_table2: 'house_table3' };
  const bgSrc = k => AS + 'sw_bg_' + (ROOM_ART[k] || k) + '.webp', artSrc = k => AS + 'sw_' + k + '.webp';
  const BGBOX = { x: -40, y: -24, w: 1080, h: 1080 * 992 / 1760 }; /* 1600×902 그림이 무대 1000×560을 덮게 */
  const H_SNOW = 205;  /* 백설 키 (서기 기준). 어른(왕비·사냥꾼·할머니·왕자)은 조금 더 크고, 난쟁이는 백설 허리 조금 위 */
  /* 작은 침대 높이(5·6장). 침대에 누운 백설 그림(침대째 그림)도 이 침대 크기에 맞추면 백설이 서 있을 때와 같은 크기가 된다 */
  const BED_H = 140;

  /* 배우: 자세 그림 여러 장 중 하나만 보인다. poses = { 이름: [그림, 높이, 그림이 보는 쪽('left'|'right'|'front')] }
     a.look(자세, 방향) — 그림이 보는 쪽과 원하는 쪽이 다르면 뒤집는다 (앞모습은 뒤집지 않는다) */
  function mk(T, poses) {
    const looks = {};
    const a = T.actor(T.world, -400, 520, g => {
      Object.entries(poses).forEach(([k, [f, h, nat]]) => {
        const w = h * ASP[f], wrap = T.el('g', { filter: 'url(#pp)' }, g);
        T.el('image', { href: artSrc(f), x: -w / 2, y: -h, width: w, height: h, preserveAspectRatio: 'none' }, wrap);
        wrap.style.display = 'none'; looks[k] = { wrap, h, w, nat };
      });
    });
    a.want = 'left';
    a.turn = d => { a.want = d; const n = looks[a.cur].nat; a.face(n === 'front' || n === d ? 'left' : 'right'); };
    a.look = (k, d) => {
      Object.entries(looks).forEach(([n, l]) => { l.wrap.style.display = n === k ? '' : 'none'; });
      a.cur = k; a.h = looks[k].h; a.w = looks[k].w; a.turn(d || a.want);
    };
    a.look(Object.keys(poses)[0]);
    return a;
  }
  const prop = (T, f, h, nat = 'front') => mk(T, { a: [f, h, nat] });
  function put(T, a, x, y, { look, to, s = 1 } = {}) {
    T.world.appendChild(a.pos); a.pos.getAnimations().forEach(n => n.cancel()); a.pos.style.display = ''; a.pos.style.opacity = '';
    a.setScale(s); if (look) a.look(look, to); else if (to) a.turn(to);
    a.place(x, y); a.body.style.transform = ''; a.body.style.filter = '';
    return a;
  }
  const hide = a => { a.pos.style.display = 'none'; };
  const fadeIn = (a, ms = 450) => a.pos.animate([{ opacity: 0 }, { opacity: 1 }], ms);
  const fadeOut = async (T, a, ms = 450) => { await T.anim(a.pos, [{ opacity: 1 }, { opacity: 0 }], ms); hide(a); a.pos.style.opacity = ''; };
  /* 반짝 (세는 침대·깨어나는 백설) */
  const glow = (a, ms = 900) => { a.body.style.filter = 'url(#hintGlow)'; setTimeout(() => { a.body.style.filter = ''; }, ms); };

  /* ---- 층 소품 도우미 (VISUAL_PLAN §3~5) ---- */
  /* 매달린 소품(샹들리에·덩굴·가지)은 위 끝을 축으로, 바닥 소품은 발끝을 축으로 살랑 */
  function sway(a, deg, ms, top = true) {
    a.body.getAnimations().forEach(n => n.cancel());
    const h = a.h, R = d => (top ? `translate(0px,${-h}px) rotate(${d}deg) translate(0px,${h}px)` : `rotate(${d}deg)`);
    return a.body.animate([{ transform: R(-deg) }, { transform: R(deg) }, { transform: R(-deg) }], { duration: ms, iterations: Infinity, easing: 'ease-in-out' });
  }
  /* 은·금 마름모 반짝이 (신데렐라 sparkle 과 같은 모양) */
  function sparkleRing(T, x, y, r, n, colors) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, d = r * (.7 + (i % 3) * .15);
      const p = T.el('path', { d: 'M0 -9 L5 0 L0 9 L-5 0 Z', fill: colors[i % colors.length], transform: `translate(${x},${y})` }, T.world);
      p.style.pointerEvents = 'none';
      p.animate([{ transform: `translate(${x}px,${y}px) scale(.3)`, opacity: 0 },
        { transform: `translate(${x + Math.cos(a) * d * .7}px,${y + Math.sin(a) * d * .7}px) scale(1.2)`, opacity: 1, offset: .4 },
        { transform: `translate(${x + Math.cos(a) * d}px,${y + Math.sin(a) * d}px) scale(.4)`, opacity: 0 }], { duration: 1300, delay: i * 35, easing: 'ease-out' })
        .finished.then(() => p.remove(), () => p.remove());
    }
  }
  /* 촛불 반짝 점: 노란 원이 천천히 깜빡인다 (불꽃 그림 위에 얹는다) */
  function twinkle(T, pts) {
    const g = T.el('g', {}, T.world); g.style.pointerEvents = 'none';
    pts.forEach(([x, y], i) => {
      const c = T.el('circle', { cx: x, cy: y, r: 3.5, fill: '#FFF3C4' }, g);
      c.animate([{ opacity: .1 }, { opacity: .95 }, { opacity: .1 }], { duration: 1200, delay: i * 400, iterations: Infinity });
    });
    return g;
  }
  /* 반딧불: 노란 원(둘레에 크림 원 한 겹)이 느리게 떠다니며 깜빡인다. 인물 얼굴 자리(x 250~760, y 330~450)는 피한다.
     span([왼, 오])을 주면(세로 화면) 무대 전체에 퍼진 자리를 그 범위 안으로 좁혀 놓는다(떠다니는 빛이라 배경 자리와 상관없다. 좁은 화면에도 같은 수가 보이게) */
  function fireflies(T, n, span) {
    const g = T.el('g', {}, T.world); g.style.pointerEvents = 'none';
    const flies = [];
    for (let i = 0; i < n; i++) {
      const side = i % 3;   // 0: 위쪽, 1: 왼쪽, 2: 오른쪽
      const x0 = side === 0 ? 120 + ((i * 137) % 760) : side === 1 ? 40 + (i * 53) % 170 : 790 + (i * 61) % 170;
      const x = span ? span[0] + x0 / 1000 * (span[1] - span[0]) : x0;
      const y = side === 0 ? 60 + (i * 47) % 150 : 120 + (i * 71) % 200;
      const f = T.el('g', { transform: `translate(${x},${y})` }, g);
      const r = 3 + (i % 3);
      T.el('circle', { r: r + 3, fill: '#F3E9C8', opacity: .55 }, f);
      T.el('circle', { r, fill: '#F2C94E' }, f);
      const dx = 25 + (i % 4) * 5, dy = 15 + (i % 3) * 5, ms = 5000 + (i % 5) * 1000;
      f.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: `translate(${x + dx}px,${y - dy}px)` }, { transform: `translate(${x - dx}px,${y + dy}px)` }, { transform: `translate(${x}px,${y}px)` }],
        { duration: ms, iterations: Infinity, easing: 'ease-in-out' });
      f.children[1].animate([{ opacity: .25 }, { opacity: 1 }, { opacity: .25 }], { duration: 1500 + (i % 4) * 400, delay: i * 170, iterations: Infinity });
      flies.push({ f, x, y });
    }
    return { g, flies };
  }
  /* 나비: 날갯짓(scaleX) + 떠다님. fast 면 빠르게 */
  function flutter(a, fast = false) {
    a.body.getAnimations().forEach(n => n.cancel());
    const h = a.h / 2;
    a.body.animate([{ transform: `translateY(${-h}px) scaleX(1) translateY(${h}px)` }, { transform: `translateY(${-h}px) scaleX(.3) translateY(${h}px)` }, { transform: `translateY(${-h}px) scaleX(1) translateY(${h}px)` }],
      { duration: fast ? 260 : 520, iterations: Infinity });
    const x = a.x, y = a.y, dx = fast ? 60 : 30, ms = fast ? 2600 : 6000;
    a.pos.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: `translate(${x + dx}px,${y - 30}px)` }, { transform: `translate(${x}px,${y - 10}px)` }, { transform: `translate(${x - dx}px,${y - 30}px)` }, { transform: `translate(${x}px,${y}px)` }],
      { duration: ms, iterations: Infinity, easing: 'ease-in-out' });
  }

  function bgImage(T, key) {
    return T.el('image', { href: bgSrc(key), x: BGBOX.x, y: BGBOX.y, width: BGBOX.w, height: BGBOX.h, preserveAspectRatio: 'none' }, T.bg);
  }
  const sfx = (T, name, fb) => AudioFX.sfx(name) || fb && fb();
  /* 마법이 풀리는 음악(sounds/music/magic_awaken.mp3, 16초): 대사와 겹치니 작게, 끝은 페이드 */
  const awakenMusic = () => { if (!AudioFX.music) return null; AudioFX.preloadMusic && AudioFX.preloadMusic(['magic_awaken']); return AudioFX.music('magic_awaken', { vol: .28, fade: 3 }); };
  const popSfx = T => sfx(T, 'pop', () => T.tone([500, 800], .12, { vol: .12 }));
  const NUM = ['하나!', '둘!', '셋!', '넷!', '다섯!', '여섯!', '일곱!', '여덟!'];

  let uid = 0;
  /* 배경 위에 얇은 색 한 장 (해 질 녘·밤). 인물은 그 위에 있어 그대로 보인다 */
  /* 창 너머 어두운 방 (2026-10-29): sn_window_dark(600×496, 덧문 달린 창 그림)의 방 안쪽(그림 픽셀 163~440 × 75~420)만
     창 구멍(폭 40·높이 52 상자, 바깥 clip 이 둥근 창 모양으로 자른다)에 맞춰 넣는다. 창틀·덧문은 구멍 밖이라 잘려 안 보인다 */
  function darkRoom(T, g, WX, SILL) {
    const k = 52 / 345, w = 600 * k, h = 496 * k;
    return T.el('image', { href: AS + 'sn_window_dark.webp', x: WX - (163 + 277 / 2) * k, y: SILL - 48 - 75 * k, width: w, height: h, preserveAspectRatio: 'none' }, g);
  }
  const tint = (T, fill, op) => T.el('rect', { x: -60, y: -40, width: 1120, height: 660, fill, opacity: op }, T.bg);

  /* 거울 속 백설 얼굴: 거울 유리(타원) 안에서 은빛 파문과 함께 천천히 떠오른다 */
  function mirrorFace(T, mx, my) {
    const g = T.el('g', { opacity: 0 }, T.world), id = 'swMf' + (++uid), D = 84;
    T.el('ellipse', { cx: mx, cy: my, rx: 43, ry: 66 }, T.el('clipPath', { id }, g));
    T.el('image', { href: artSrc('prop_mirror_face'), x: mx - D / 2, y: my - D / 2 / ASP.prop_mirror_face, width: D, height: D / ASP.prop_mirror_face,
      preserveAspectRatio: 'none', 'clip-path': `url(#${id})` }, g);
    const ring = T.el('ellipse', { cx: mx, cy: my, rx: 46, ry: 70, fill: 'none', stroke: '#DCE3EE', 'stroke-width': 5, opacity: 0 }, T.world);
    ring.style.transformBox = 'fill-box'; ring.style.transformOrigin = 'center';
    let rip = null;
    return {
      show() {
        rip = ring.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: .9, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.25)' }], { duration: 1300, iterations: 3 });
        g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1600, delay: 300, fill: 'forwards', easing: 'ease-out' });
      },
      hide() { if (rip) rip.cancel(); g.getAnimations().forEach(a => a.cancel()); g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, fill: 'forwards' }); },
    };
  }

  /* 난쟁이 집 문 (3장·9장). 배경 그림(sw_bg_house_front)의 돌 아치 문 자리에 딱 겹치게 세계 좌표로 바로 놓는다.
     배경 아치(그림 픽셀 x 454~592, y 380~533)를 세계 좌표로 옮기면 x 266.5~359.6, 위 232.4, 문지방 335.7.
     문 그림(480×477)의 돌 테 바깥선(x 3~476, y 0~477)을 그 자리에 맞춘 값이 DOOR (가로 .2053, 세로 .2187 — 배경 아치가 5% 더 길쭉해서 세로만 조금 늘림).
     조각 (sw_prop_door_closed/open 에서 오려 냄, 좌표는 원래 그림 그대로):
       room 문 구멍 안 방(sw_door_room: 안쪽 벽·바닥·빛 자리·문지방·작은 창·식탁 실루엣, 구멍 위·옆 안쪽 그림자) ·
       leaf 문짝(경첩은 왼쪽) · slot 들어가는 인물 자리 · wall 배경에서 오린 문 둘레 벽(문틀 바깥선 안쪽은 비움) · frame 돌 테
     층 순서(뒤→앞): 방 → 문짝 → 인물 자리 → 벽 → 돌 테. 돌 테가 늘 맨 앞이라 문짝은 문틀 뒤, 구멍 안에서만 보인다.
     열림(2026-10-22): 오두막 문은 안쪽으로 열린다. 문짝이 왼쪽 경첩을 축으로 방 안으로 돌아 들어가 앞에서 보면 가로로 좁아지고(cos),
     빛을 등지며 조금 어두워진다. 다 열리면 왼쪽 돌 테 바로 뒤에 좁은 띠로 남고, 오른쪽 구멍으로 방 안이 보인다.
     (안쪽으로 열린 문의 옆면은 경첩 쪽이라 돌 테에 가려 보이지 않는다) */
  const DOOR = { x: 263.9, y: 231.4, sx: .2053, sy: .2187 };
  const DOOR_ART = ['door_room', 'door_wall_v2', 'door_frame', 'door_leaf'];
  const DOOR_OPEN = .3;   /* 다 열린 문짝의 앞에서 보이는 폭 비율 (약 72도) */
  function makeDoor(T) {
    const d = (ix, iy) => [DOOR.x + ix * DOOR.sx, DOOR.y + iy * DOOR.sy];
    const img = (k, ix, iy, iw, ih, parent, f = 'url(#pp)') => {
      const [x, y] = d(ix, iy), g = T.el('g', f ? { filter: f } : {}, parent);
      return { g, im: T.el('image', { href: artSrc(k), x, y, width: iw * DOOR.sx, height: ih * DOOR.sy, preserveAspectRatio: 'none' }, g) };
    };
    const p = {};
    const a = T.actor(T.world, 0, 0, g => {
      const id = 'swTint' + (++uid), f = T.el('filter', { id, 'color-interpolation-filters': 'sRGB' }, T.el('defs', {}, g));
      T.el('feFlood', { 'flood-color': '#E8703A', 'flood-opacity': .16 }, f);
      T.el('feComposite', { in2: 'SourceGraphic', operator: 'in' }, f);
      const fm = T.el('feMerge', {}, f); T.el('feMergeNode', { in: 'SourceGraphic' }, fm); T.el('feMergeNode', {}, fm);
      p.tintId = id;
      p.inside = img('door_room', 73, 63, 320, 410, g, '').g;
      p.front = T.el('g', {}, g);                 /* 두드릴 때 들썩이는 것은 문짝뿐 (돌 테·벽은 집에 붙어 움직이지 않는다) */
      p.leaf = img('door_leaf', 75, 65, 316, 406, p.front);
      p.slot = T.el('g', {}, g);
      /* 배경 1600×902 의 (409,326)~(640,533) 조각 → 세계 좌표 (door_wall_v2: 같은 조각 모양을 v2 집 앞 배경에서 다시 오림. v2 집·아치 자리는 옛 배경과 같다) */
      p.wall = T.el('image', { href: artSrc('door_wall_v2'), x: -40 + 409 * .675, y: -24 + 326 * BGBOX.h / 902, width: 231 * .675, height: 207 * BGBOX.h / 902, preserveAspectRatio: 'none' }, g);
      p.frame = img('door_frame', 0, 0, 480, 477, g).g;
    });
    Object.assign(a, p);
    const L = a.leaf.im; L.style.transformBox = 'fill-box'; L.style.transformOrigin = '0% 50%';   /* 문짝 왼쪽 끝 = 경첩 */
    a.reset = (tint = false) => {
      T.world.appendChild(a.pos); a.pos.style.display = ''; a.pos.style.opacity = '';
      [a.front, L, a.frame, a.leaf.g].forEach(n => { n.getAnimations().forEach(x => x.cancel()); n.style.transform = ''; n.style.opacity = ''; n.style.filter = ''; });
      a.inside.style.display = 'none'; a.wall.style.display = 'none';
      a.frame.style.display = ''; a.leaf.g.style.display = '';
      a.wall.setAttribute('filter', tint ? `url(#${a.tintId})` : '');
      a.tint = tint;
    };
    /* 안쪽으로 돌아 들어가는 문짝: 각도마다 앞에서 보이는 폭 = cos, 빛을 등지는 만큼 어두워진다.
       삐걱(살짝 틈) → 잠깐 멈칫 → 끝까지 */
    const at = deg => { const c = Math.cos(deg * Math.PI / 180); return { transform: `scaleX(${Math.max(c, DOOR_OPEN).toFixed(3)})`, filter: `brightness(${(1 - .28 * (1 - c)).toFixed(3)})` }; };
    const swing = (d0, d1, ms, easing) => {
      const n = 8, k = [...Array(n + 1)].map((_, i) => at(d0 + (d1 - d0) * i / n));
      return T.anim(L, k, { duration: ms, easing });
    };
    const END = acos => Math.acos(acos) * 180 / Math.PI;
    a.open = async (onHalf) => {
      a.inside.style.display = '';
      await swing(0, 24, 520, 'ease-in');                  /* 삐걱… 틈이 벌어진다 */
      Object.assign(L.style, at(24));
      if (onHalf) onHalf();
      await T.anim(L, [at(24), at(27), at(24)], { duration: 260 });
      await swing(24, END(DOOR_OPEN), 760, 'ease-out');    /* 끝까지 안쪽으로 */
      Object.assign(L.style, at(END(DOOR_OPEN)));
    };
    a.reset();
    return a;
  }

  /* 일곱 난쟁이 한 줄 그림을 일곱 조각으로 오려(같은 그림, 자리만 나눠 자름) 말하는 난쟁이만 콩 뛰게 한다.
     등불(lantern)은 몇 명의 손 쪽에 붙여 함께 뛴다 */
  function crew(T, { lanterns = false } = {}) {
    const H = 150, W = H * ASP.dwarfs_row, one = W / 7, subs = [];
    const a = T.actor(T.world, -400, 520, g => {
      const wrap = T.el('g', { filter: 'url(#pp)' }, g);
      for (let i = 0; i < 7; i++) {
        const sg = T.el('g', {}, wrap), id = 'swDw' + (++uid);
        const x0 = -W / 2 + one * i - (i ? .5 : 30), x1 = -W / 2 + one * (i + 1) + (i < 6 ? .5 : 30);
        T.el('rect', { x: x0, y: -H - 40, width: x1 - x0, height: H + 50 }, T.el('clipPath', { id }, sg));
        T.el('image', { href: artSrc('dwarfs_row'), x: -W / 2, y: -H, width: W, height: H, preserveAspectRatio: 'none', 'clip-path': `url(#${id})` }, sg);
        if (lanterns && i % 3 === 0) {
          const lh = 40, lw = lh * ASP.prop_lantern;
          T.el('image', { href: artSrc('prop_lantern'), x: -W / 2 + one * (i + .5) + one * .18 - lw / 2, y: -H * .52, width: lw, height: lh, preserveAspectRatio: 'none' }, sg);
        }
        subs.push(sg);
      }
    });
    a.w = W; a.h = H;   /* 세로 시점(see)이 줄 폭을 잰다 */
    a.hopOne = (i, h = 16, ms = 420) => subs[i].animate([{ transform: 'translateY(0)' }, { transform: `translateY(${-h}px)` }, { transform: 'translateY(0)' }], { duration: ms, easing: 'ease-out' }).finished.catch(() => {});
    a.hopAll = (h = 14, ms = 420) => Promise.all(subs.map((_, i) => sleep0(i * 60).then(() => a.hopOne(i, h, ms))));
    return a;
  }
  const sleep0 = ms => new Promise(r => setTimeout(r, ms));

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
  /* 세로 화면 고르기 카드 자리(2026-12-08, 구두장이와 요정 trayFit 과 같은 방식): 침대 세기·색 찾기는 카드가 5~8장이라 index.html 의 동화 한정 CSS 가 두 줄로 감는다.
     두 줄이 대사 상자 아래에 다 들어가지 않으면 차례로 ① 카드 줄을 화면 아래 6px 까지 내리고 ② 카드 높이를 80px(누르는 영역 최소, CLAUDE.md §2)까지 줄이고
     ③ 그래도 모자라면 대사 상자를 그만큼 위로 올린다(무대 아래끝을 12px 까지만 덮게). 그보다 더 모자라면(키 낮은 휴대폰 375×667 에서 두 줄 안내: 33px 올라가 바닥 앞줄 침대를 덮었다)
     대사 상자를 무대 맨 위(빈 벽 자리)로 옮겨 바닥의 침대를 가리지 않게 한다(제목 글자 자리로 올리면 처음으로 단추와 겹친다). 한 카드 묶음 안에서는 카드가 줄기만 한다(대사가 사라질 때 크기가 널뛰지 않게). 무대 속 누르는 대상·엔진은 그대로 */
  function trayFit() {
    const tray = document.getElementById('choiceTray'), bub = document.getElementById('bubble'), stage = document.getElementById('stageWrap');
    if (!tray || !bub || tray.dataset.fit) return;
    tray.dataset.fit = '1';
    const SP = 8, FLOOR = 80, LIFT = 12, LOW = 'calc(env(safe-area-inset-bottom, 0px) + 6px)';
    let st = null;
    const fit = () => {
      const bs = [...tray.querySelectorAll('.ct-b')];
      bs.forEach(b => { b.style.height = ''; b.style.minHeight = ''; });
      tray.style.bottom = ''; bub.style.marginTop = '';
      if (tray.hidden || !bs.length || !matchMedia('(orientation: portrait)').matches) { st = null; return; }
      if (!st || st.b !== bs[0] || st.n !== bs.length) st = { b: bs[0], n: bs.length, h: bs[0].offsetHeight, h0: bs[0].offsetHeight, low: false };
      const rows = new Set(bs.map(b => b.offsetTop)).size, gap = parseFloat(getComputedStyle(tray).rowGap) || 0;
      const need = () => rows * st.h + (rows - 1) * gap;
      const apply = () => { if (st.low) tray.style.bottom = LOW; if (st.h < st.h0) bs.forEach(b => { b.style.height = Math.round(st.h) + 'px'; b.style.minHeight = '0'; }); };
      apply();
      if (bub.hidden || !bub.offsetParent) return;
      const room = () => tray.getBoundingClientRect().bottom - (bub.offsetParent.getBoundingClientRect().top + bub.offsetTop + bub.offsetHeight) - SP;   // 말풍선은 뜰 때 크기 애니메이션이 있어 offset 으로 잰다
      if (need() > room()) {
        if (!st.low) { st.low = true; apply(); }
        if (need() > room()) { st.h = Math.min(st.h, Math.max(FLOOR, Math.floor((room() - (rows - 1) * gap) / rows))); apply(); }
      }
      const over = Math.ceil(need() - room());
      if (over <= 0) return;
      const top0 = bub.offsetParent.getBoundingClientRect().top + bub.offsetTop, sr = stage ? stage.getBoundingClientRect() : null;
      if (sr && over - Math.max(0, top0 - sr.bottom) > LIFT) bub.style.marginTop = Math.round(sr.top + 6 - top0) + 'px';   // 무대 아래끝을 12px 넘게 덮게 되면 무대 맨 위(빈 벽·들보 자리)로 옮긴다: 바닥의 침대를 가리지 않게
      else bub.style.marginTop = -over + 'px';   // 남는 겹침만큼 대사 상자를 올린다(무대 아래 틈 + 무대 아래끝 12px 까지)
    };
    new MutationObserver(fit).observe(tray, { childList: true, attributes: true, attributeFilter: ['hidden'] });
    new MutationObserver(fit).observe(bub, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'class'] });
    addEventListener('resize', fit);
  }
  async function run(T) {
    /* 시작 음악 (2026-10-28): 첫 장면 시작에 12초 깔고, 첫 장면 전환에서 끈다. 읽어 주기는 음량 .25 */
    const intro = (() => {
      let h = null, on = true;
      const stop = () => { on = false; try { h && h.stop(.8); h = null; } catch (e) { /* 무시 */ } };
      const go = (delay = 0) => {
        const f = () => { try { if (!on) return; const o = { vol: T.reading() ? .25 : .3, loop: false, fadeIn: .5, dur: 12 }; h = AudioFX.ambient('intro_magic', o); if (!h) setTimeout(() => { try { if (on) h = AudioFX.ambient('intro_magic', o); } catch (e) { /* 무시 */ } }, 900); } catch (e) { /* 무시 */ } };
        if (delay) setTimeout(f, delay); else f();
      };
      try { const sc0 = T.sceneCard; if (sc0) T.sceneCard = function (...a) { stop(); return sc0.apply(this, a); }; } catch (e) { /* 무시 */ }
      return { go, stop };
    })();
    if (AudioFX.preloadMusic) AudioFX.preloadMusic(['magic_awaken']);
    if (T.fx) T.fx.style.pointerEvents = 'none';   // 효과 글자(pop)가 누르는 대상을 덮지 않게
    const { sleep, camSnap, tr } = T;
    /* 대사 사이에 숨 한 번 (3~4세가 따라오게, 한 편 6~7분) */
    const say = async text => { await T.say(text); await sleep(700); };
    /* 소리 큐: 놀이에서만 만화 소리, 읽어 주기에서는 장면 시작 배경 소리(낮은 볼륨·4초 이내)만 */
    const amb = (name, v = .28, d = 4) => { try { const rd = T.reading(); AudioFX.ambient(name, { vol: rd ? Math.min(v, .18) : v, dur: rd ? Math.min(d, 4) : d }); } catch (e) { /* 소리 없이 */ } };
    const cue = (name, v) => { try { if (T.reading() && document.hidden && /^marimba_/.test(name)) return true; /* 화면 꺼짐: 화음 방지 */ return AudioFX.sfx(name, T.reading() ? v * .8 : v); } catch (e) { return false; } };
    const SCENE_AMB = { forest_v2: 'crickets_night_2', hill_v2: 'birds_chirp_1' };
    const scene = key => { try { AudioFX.stopAmbient(.5); } catch (e) { /* */ } T.clear(); bgImage(T, key); landCam = [500, 280, 1]; camAt = { c: 500, z: 1 }; lastSee = null; camSnap(500, 280, 1); if (SCENE_AMB[key]) amb(SCENE_AMB[key]); };
    try { AudioFX.preloadSfx(['intro_magic', 'finale_fairy', 'sparkle', 'thud', 'whoosh', 'knock', 'creak', 'door', 'gulp', 'chomp', 'squeak', 'paper_down', 'step_wood', 'tada', 'pop', 'slide_down', 'crickets_night_1', 'crickets_night_2', 'birds_chirp_1', 'surprise_sting', 'zip_away', 'sleepy_tuba', 'boing', 'tiptoe_pizz', 'ding_glock', 'hammer', 'pop_appear', 'whistle_down', 'party_horn', 'marimba_1', 'marimba_2', 'marimba_3', 'marimba_4', 'marimba_5', 'marimba_6', 'marimba_7', 'marimba_8']); } catch (e) { /* */ }
    /* 클래식 한 토막(2026-10-31 사용자 지시): sounds/sfx/classical_<곡>.mp3 18초, CREDITS.md. 내레이션 동안 엔진이 자동으로 낮춘다(ambient 덕킹). 장면이 바뀌면 이 동화의 배경 소리 정리가 같이 끈다 */
    const classical = n => { try { const o = { vol: T.reading() ? .2 : .27, loop: false, fadeIn: .6, dur: 18 }; if (!AudioFX.ambient('classical_' + n, o)) setTimeout(() => { try { AudioFX.ambient('classical_' + n, o); } catch (e) { /* 무시 */ } }, 900); } catch (e) { /* 무시 */ } };
    try { AudioFX.preloadSfx(['classical_morning_mood_flute']); } catch (e) { /* 무시 */ }
    /* 맨 끝 축하 음악(2026-10-31 사용자 지시): 서양 명작 동화 끝 음악 finale_fairy(9.5초, sounds/CREDITS.md). 내레이션 동안은 엔진이 자동으로 낮춘다(ambient 덕킹). 끝 화면 전에 곡 끝까지 기다린다 */
    let finaleEnd = 0;
    const finaleMusic = () => { try { const o = { vol: T.reading() ? .3 : .5, loop: false, fadeIn: .2, dur: 9.5 }; finaleEnd = Date.now() + 9500; if (!AudioFX.ambient('finale_fairy', o)) setTimeout(() => { try { AudioFX.ambient('finale_fairy', o); } catch (e) { /* */ } }, 900); } catch (e) { /* */ } };
    const finaleWait = () => (finaleEnd ? sleep(Math.max(0, Math.min(6000, finaleEnd - Date.now() - 600))) : Promise.resolve());
    /* ---- 세로 화면(2026-12-08, 사용자 결정 2026-12-05 '가로 자리 그대로 + 부드러운 시점 이동') ----
       인물·소품은 가로와 같은 좌표에 둔다(예전 세로 전용 좌표 X(가로, 세로)·세로 전용 재배치는 없앴다: 침대가 벽에 뜨고, 난쟁이 줄이 잘리고, 백설이 안 보이던 원인).
       세로에서는 무대 폭 1000 중 일부(폰 약 500~630, 아이패드 약 780)만 보이므로 장면 시작과 사건이 바뀔 때마다 카메라를 그쪽으로 0.7~1.5초에 부드럽게 옮긴다.
       see(꼭, 되도록, 시간, 옵션): '꼭'(인물·[왼, 오] 범위·x 숫자)이 모두 화면 안에 들어오게 하고 남는 폭은 '되도록' 쪽으로 기울인다. 확대 1 그대로 옆으로만 옮긴다(전체 축소 없음).
       다른 인물이 화면 끝에 반만 걸리면 다 넣거나 다 빼도록 조금 민다(일곱 난쟁이 한 줄 그림은 한 명씩 따로 재서 난쟁이 사이에서 끊는다). 옆으로 밀어서 안 되면 1.02~1.08배로 아주 조금 당긴다.
       옵션: z(집 앞 장면처럼 가로도 당겨 보는 장면의 기본 확대)·y·skip(지금 자리 말고 도착 자리를 봐야 하는 인물)·lazy(이미 화면 안이면 움직이지 않음).
       가로(meet)에서는 아무것도 하지 않는다(가로 모습 그대로). 읽어 주기에서 화면이 꺼져 있으면 기다리지 않고 바로 옮긴다 */
    const P = () => T.viewWidth() < 990;
    const RD = T.reading();
    const QS = (() => { try { return new URLSearchParams(location.search); } catch (e) { return new URLSearchParams(''); } })();
    let PEOPLE = [], ROWS = [];   // 반 잘림 검사 대상: 혼자 그림 인물 / 일곱 난쟁이 한 줄 그림
    let landCam = [500, 280, 1], camAt = { c: 500, z: 1 }, lastSee = null, camBusy = 0;
    const VPAD = 6;
    const shown = (a, other) => {
      if (!a || !a.pos || !a.pos.isConnected) return false;
      for (let n = a.pos; n && n !== T.world; n = n.parentNode) if (n.style && n.style.display === 'none') return false;
      return !other || +getComputedStyle(a.pos).opacity > .05;
    };
    const spanOf = (it, other = false) => {
      if (Array.isArray(it)) return it;
      if (typeof it === 'number') return [it - 14, it + 14];
      if (it && it.pos && shown(it, other)) { const hw = (it.w || 80) * (it.scale || 1) / 2; return [it.x - hw, it.x + hw]; }
      return null;
    };
    const union = list => list.map(it => spanOf(it)).filter(Boolean).reduce((u, s) => (u ? [Math.min(u[0], s[0]), Math.max(u[1], s[1])] : [s[0], s[1]]), null);
    /* 일곱 난쟁이 줄 그림에서 i~j 번째 난쟁이 자리 (이웃과 사이 8: 카메라 끝이 난쟁이 사이에 설 자리) */
    const dwSpan = (row, i, j = i, x = row.x) => { const W = row.w * row.scale, x0 = x - W / 2, one = W / 7; return [x0 + one * i + 4, x0 + one * (j + 1) - 4]; };
    function seeAt(must, want, o, z) {
      const hw = T.viewWidth() / z / 2, M = union(must);
      if (!M) return { c: 500, bad: false };
      const lo = Math.max(hw, M[1] - hw + VPAD), hi = Math.min(1000 - hw, M[0] + hw - VPAD);
      if (lo > hi) return { c: Math.min(Math.max((M[0] + M[1]) / 2, hw), 1000 - hw), bad: true };
      const U = want ? union([...must, ...want]) : M;
      let c = Math.min(Math.max((U[0] + U[1]) / 2, lo), hi);
      /* 반만 걸린 인물: 다 넣을 수 있으면 넣고, 아니면 다 뺀다(꼭 보일 것은 지킨다) */
      const skip = o.skip || [];
      const others = [...PEOPLE.filter(a => !must.includes(a) && !skip.includes(a)).map(a => spanOf(a, true)).filter(Boolean),
        ...ROWS.filter(a => !must.includes(a) && !skip.includes(a) && shown(a, true)).flatMap(a => [0, 1, 2, 3, 4, 5, 6].map(i => dwSpan(a, i)))];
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
      const z0 = o.z || 1, r1 = seeAt(must, want, o, z0);
      if (!r1.bad) return { c: r1.c, z: z0 };
      for (const k of [1.02, 1.04, 1.06, 1.08]) { const r = seeAt(must, want, o, z0 * k); if (!r.bad) return { c: r.c, z: z0 * k }; }
      return { c: r1.c, z: z0 };
    }
    /* 아주 조금 당길 때는 바닥(발끝 y 548~560)이 잘리지 않게 아래에 붙인다 */
    const camY = (z, y) => (y != null ? y : z > 1 ? 560 - 280 / z : 280);
    const see = (must, want = null, dur = 1100, o = {}) => {
      lastSee = [must, want, o];
      if (!P()) return Promise.resolve();
      if (o.lazy) { const hw = T.viewWidth() / camAt.z / 2, M = union(must); if (!M || (M[0] >= camAt.c - hw + 2 && M[1] <= camAt.c + hw - 2)) return Promise.resolve(); }
      const { c, z } = seeCZ(must, want, o);
      camAt = { c, z };
      if (QS.get('camlog')) (window.__swCam = window.__swCam || []).push({ c: Math.round(c), z, W: Math.round(T.viewWidth()), must: union(must), want: want && union(want), dur });   // 검수용(?camlog=1)
      /* 앞 이동이 아직 도는 중이면 지금 보이는 자리에서 멈추고 거기서 이어 간다(엔진 camTo 는 마지막으로 끝난 자리에서 출발하므로 겹치면 화면이 튄다) */
      if (camBusy) { try { const cam = document.getElementById('cam'), m = new DOMMatrix(getComputedStyle(cam).transform); cam.getAnimations().forEach(a => a.cancel()); if (m.a > 0) T.camSnap((500 - m.e) / m.a, (280 - m.f) / m.a, m.a); } catch (e) { /* 무시 */ } }
      if (!dur || (RD && document.hidden)) { T.camSnap(c, camY(z, o.y), z); return Promise.resolve(); }
      camBusy++;
      return T.camTo(c, camY(z, o.y), z, dur).finally(() => { camBusy--; });
    };
    /* 가로 화면의 장면 카메라(집 앞 장면만 1.3배). 세로에서는 see 가 따로 잡는다 */
    const landView = (x, y, z) => { landCam = [x, y, z]; if (!P()) camSnap(x, y, z); };
    /* 지금 세로 화면에 보이는 무대 범위 [왼, 오] (가로는 무대 전체) */
    const viewSpan = () => { if (!P()) return [0, 1000]; const hw = T.viewWidth() / camAt.z / 2; return [camAt.c - hw, camAt.c + hw]; };
    /* 화면을 돌리거나 창 크기가 바뀌면: 세로는 마지막 시점으로, 가로는 그 장면의 가로 카메라로 */
    const reView = () => {
      if (camBusy) return;
      try {
        if (P()) { if (lastSee) { const [m, w, o] = lastSee, v = seeCZ(m, w, o); camAt = { c: v.c, z: v.z }; T.camSnap(v.c, camY(v.z, o.y), v.z); } }
        else T.camSnap(...landCam);
      } catch (e) { /* 무시 */ }
    };
    try { matchMedia('(orientation: portrait)').addEventListener('change', () => setTimeout(reView, 120)); } catch (e) { /* 무시 */ }
    /* 깨어날 때 내리는 꽃잎 아홉 장의 자리: 가로는 양쪽 벚꽃 가지 아래, 세로는 지금 보이는 화면 폭에 고르게(떨어지는 꽃잎이라 배경 자리와 상관없다) */
    const petalX = i => { if (!P()) return i < 5 ? 880 + i * 30 : 20 + (i - 5) * 45; const [l, r] = viewSpan(); return l + 30 + i * (r - l - 60) / 8; };
    /* "만세!": 세로에서는 난쟁이 줄 왼쪽 끝부터 보여 주고(일곱 명), 이어서 깨어난 백설까지 들어오는 자리로 옮긴다(줄이 화면보다 넓어 사건 순서대로) */
    const cheerSee = row => {
      if (!P()) return;
      (async () => { await see([row], null, 900, { skip: [snow] }); await sleep(RD && document.hidden ? 0 : 250); see([dwSpan(row, 2, 6), snow], [row], 1000); })();
    };
    const vo = k => { const u = Narrator.voiceLine(k); return u && AudioFX.voice(u); }; /* 말풍선 없는 소리 대사 (수 세기) */

    const loads = [...BGS.map(k => T.preload(bgSrc(k))), ...Object.keys(ASP).map(k => T.preload(artSrc(k))), ...DOOR_ART.map(k => T.preload(artSrc(k)))];
    await Promise.race([Promise.all(loads), new Promise(r => setTimeout(r, 4000))]);

    /* ---- 배우 ---- (높이는 자세마다 머리 크기가 서 있을 때와 같아지게 잰 값) */
    const snow = mk(T, { stand: ['snow_stand', H_SNOW, 'front'], flee: ['snow_flee', 167, 'right'], eat: ['snow_eat', H_SNOW, 'front'],
      receive: ['snow_receive', H_SNOW, 'front'], awake: ['snow_awake', 152, 'front'],
      chair: ['snow_chair_small', 170, 'right'],                 /* 작은 의자째 그린 앉은 그림 (의자는 그림 왼쪽, 얼굴은 오른쪽) */
      /* 작은 침대째 그린 누운 그림 3장: 침대 부분이 BED_H 침대와 같은 크기가 되는 높이 */
      bedknees: ['snow_bedknees', 157, 'front'], bedtoes: ['snow_bedtoes', 157, 'front'], bedcurl: ['snow_bedcurl', 164, 'front'],
      coffin: ['snow_bedsleep', 98, 'left'] });
    const BED_DX = { bedknees: 0, bedtoes: 0, bedcurl: 0 };   /* 그림 속 침대 가운데를 침대 자리에 */
    const queen = mk(T, { mirror: ['queen_mirror', 240, 'right'], fist: ['queen_fist', 240, 'right'] }); // 그림은 오른쪽을 본다 → 왼쪽 거울을 보게 뒤집는다 (2026-10-20)
    const hunter = prop(T, 'hunter_shake', 238);
    const dwarfs = prop(T, 'dwarfs_row', 150);
    const worry = prop(T, 'dwarfs_worry', 150);
    const hammerD = prop(T, 'dwarf_hammer', 128, 'left'), plankD = prop(T, 'dwarf_plank', 128, 'left'), smileD = prop(T, 'dwarf_smile', 128);
    const granny = prop(T, 'granny_basket', 215, 'left');
    const prince = prop(T, 'prince', 228);
    const mirror = prop(T, 'prop_mirror', 230);
    /* 말하는 인물 얼굴(세로 휴대폰 대사 상자). 난쟁이 일곱은 혼자 그림이 셋(망치·널빤지·웃음)뿐이라 돌려 쓴다 */
    T.faceArt({ dwarfa: '../../assets/v3w/sw_dwarfa_face.webp', dwarfb: '../../assets/v3w/sw_dwarfb_face.webp', dwarfc: '../../assets/v3w/sw_dwarfc_face.webp', dwarfd: '../../assets/v3w/sw_dwarfa_face.webp', dwarfe: '../../assets/v3w/sw_dwarfb_face.webp', dwarff: '../../assets/v3w/sw_dwarfc_face.webp', dwarfg: '../../assets/v3w/sw_dwarfa_face.webp', queen: '../../assets/v3w/sw_queen_face.webp', snow: '../../assets/v3w/sw_snow_face.webp' }); // 말풍선 얼굴 전용 그림(2026-11-22): 첫 그림이 얼굴이 아니거나 무대에 없을 때도 같은 얼굴
    T.faces({ snow, queen, hunter, granny, prince, mirror,
      dwarfa: hammerD, dwarfb: plankD, dwarfc: smileD, dwarfd: hammerD, dwarfe: plankD, dwarff: smileD, dwarfg: hammerD });
    const door = makeDoor(T);
    const table = prop(T, 'prop_table', 165);
    const chairs = Array.from({ length: 7 }, (_, i) => prop(T, i === 6 ? 'prop_chair_7' : 'prop_chair', 84));
    const beds = Array.from({ length: 7 }, (_, i) => prop(T, 'prop_bed' + (i + 1), 100));
    const bigBed = prop(T, 'prop_bed_big', 150);
    const planks = prop(T, 'prop_planks', 92);
    const apple = mk(T, { whole: ['prop_apple', 34, 'front'], bitten: ['prop_apple_bitten', 34, 'front'] });
    const piece = prop(T, 'prop_apple_piece', 26);
    const coffin = prop(T, 'prop_coffin', 150);
    const shine = prop(T, 'prop_glow', 190);
    [snow, queen, hunter, dwarfs, worry, hammerD, plankD, smileD, granny, prince, mirror, door, table, ...chairs, ...beds, bigBed, planks, apple, piece, coffin, shine].forEach(hide);
    PEOPLE = [snow, queen, hunter, worry, hammerD, plankD, smileD, granny, prince]; ROWS = [dwarfs];   /* 세로 시점: 화면 끝에 반만 걸리면 안 되는 인물 */

    /* ---- 층 소품 (VISUAL_PLAN §3~6): 누름을 받지 않는다. 같은 소품은 어느 장면이든 같은 높이(§4-1) ---- */
    const D = (f, h, nat) => { const a = prop(T, 'layer_' + f, h, nat); a.pos.style.pointerEvents = 'none'; return a; };
    const L = {
      chand: D('chandelier', 150), cand: [D('candelabra', 170), D('candelabra', 170)], curtain: D('curtain_side', 400),
      vine: [D('vine', 220), D('vine', 220)], mush: D('mushrooms', 95), bells: D('bluebells', 90),
      fern: [D('fern_front', 120), D('fern_front', 120)],
      fmid: [D('flowers_mid', 80), D('flowers_mid', 80), D('flowers_mid', 80)], branch: [D('branch', 180), D('branch', 180)],
      blue: D('bird_blue', 34, 'right'), robin: D('bird_robin', 34, 'right'), rabbit: D('rabbit', 56), fawn: D('fawn', 95, 'left'),
      bf: [D('butterfly', 26), D('butterfly', 26), D('butterfly', 26)], ffront: [D('flowers_front', 100), D('flowers_front', 100)],
    };
    /* 샹들리에 사슬: 그림 위 끝에서 화면 밖까지 사슬 그림(cm_chain)을 이어 붙인다 (2026-10-29, 옛 갈색 띠 대신) */
    { const ch = T.el('g', {}, L.chand.body), cw = 14, chh = cw * 900 / 171;
      for (let y = -150 + 6 - chh; y > -150 - 420 - chh; y -= chh) T.el('image', { href: AS + 'cm_chain.webp', x: -cw / 2, y, width: cw, height: chh, preserveAspectRatio: 'none' }, ch);
      L.chand.body.insertBefore(ch, L.chand.body.firstChild); }
    Object.values(L).flat().forEach(hide);
    /* 앞 가림 층을 맨 앞으로 (뒤에 put 한 배우보다 앞) */
    const front = (...as) => as.forEach(a => { if (a.pos.style.display !== 'none') T.world.appendChild(a.pos); });
    /* 성: 샹들리에(중간)·촛대 둘(중간)·오른쪽 커튼(앞). 거울·왕비보다 먼저 깐다 */
    const castleBack = () => {
      put(T, L.chand, 640, 150); sway(L.chand, 1.5, 6000);
      put(T, L.cand[0], 70, 560); put(T, L.cand[1], 930, 560);
    };
    const castleFront = () => {
      put(T, L.curtain, 1012, 376); front(L.curtain);
      const w = 150 * ASP.layer_chandelier, cx = 640;
      twinkle(T, [[cx - w * .27, 150 - 150 * .58], [cx + w * .05, 150 - 150 * .62], [cx + w * .4, 150 - 150 * .58]]);
    };
    /* 거울 장면 (1장, 9장 처음) */
    const MY = 455, MCY = MY - 230 * .47;
    const mirrorRoom = () => {
      scene('queen_room_v2');
      castleBack();
      put(T, mirror, 250, MY);
      put(T, queen, 470, 528, { look: 'mirror', to: 'left', s: 1.2 });   // 큰 거울·창 옆에서 작아 보여 1.2배(2026-11-01 사용자 크기 점검). 왕비는 이 방에만 나온다
      const f = mirrorFace(T, 250, MCY);
      castleFront();
      see([queen, mirror], null, 0);   // 세로: 왕비와 거울
      return f;
    };
    const mirrorShine = () => sparkleRing(T, 250, MCY, 120, 12, ['#DCE3EE', '#EBD08A']);
    /* 왕비가 주먹 쥘 때 샹들리에가 한 번 크게 흔들린다 */
    const chandJolt = async () => {
      const h = L.chand.h, R = d => `translate(0px,${-h}px) rotate(${d}deg) translate(0px,${h}px)`;
      L.chand.body.getAnimations().forEach(n => n.cancel());
      await T.anim(L.chand.body, [{ transform: R(0) }, { transform: R(-4) }, { transform: R(3) }, { transform: R(-1.5) }, { transform: R(0) }], 700);
      sway(L.chand, 1.5, 6000);
    };

    /* ===== 읽어 주기 (docs/READ_MODE.md §10): 놀이판 연출 함수를 동사 이름으로 묶은 맵. 놀이판 흐름은 아래 그대로 ===== */
    /* ---------- 배경 음악 (2026-11-21 ElevenLabs, sounds/CREDITS.md 'ElevenLabs') ----------
       본 곡(el_snow_white_bgm)은 시작 음악이 끝나면(또는 첫 장면이 바뀌면) 깔려 끝까지 되풀이한다. 놀이 0.26·읽어 주기 0.15, 내레이션 동안은 엔진이 더 낮춘다(DUCK).
       클래식 한 토막(classical_*)·다른 녹음 음악(AudioFX.music)이 나오는 동안은 비켜 주고(dip), 끝 축하 음악(finale_*)에서 끈다.
       BGK.to(이름): 변주로 바꾸기(시작 음악 전이면 기다렸다가 그 곡으로), BGK.dip(초, 배율): 큰 타격음 동안 잠깐 낮추기, BGK.off(): 끄기 */
    const BGK = (() => {
      const rd = () => { try { return !!T.reading(); } catch (e) { return false; } };
      const VOL = () => (rd() ? 0.21 : 0.26);
      const INTRO = /^intro_/, END_MUSIC = null;
      let tok = 0, cur = '', want = 'el_snow_white_bgm', held = 0, started = false, ended = false;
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
        AudioFX.preloadMusic(['el_snow_white_bgm']); AudioFX.preloadSfx(['el_mirror_magic', 'el_carrot_crunch']);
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
      return { to, dip, off, start, fx, main: 'el_snow_white_bgm' };
    })();
    if (!RD) trayFit();
    if (T.reading()) intro.go(300); // 시작 음악 (읽어 주기)
    if (T.reading()) {
      const inst = () => T.readInstant();
      const R = { set: '', mf: null, night: null, ffly: null, bedsG: null, winG: null, glass: null, tinted: false, fr: [], laid: false, worryHill: false, crewN: null, crewE: null };
      const FAR = .62, FL = 548, C7 = 330, CHX = [450, 530, 610, 690, 770, 850];
      const SETS = { queen_room: 'queen_room_v2', forest: 'forest_v2', house_front: 'house_front_v2', house_table2: 'house_table2', house_bed2: 'house_bed2', hill: 'hill_v2' };
      const CARD = { house_front: '사과 할머니', hill: '유리관' };
      /* 세로 화면(2026-12-08): 놀이판과 같이 가로 자리 그대로 두고 시점만 옮긴다(예전 세로 전용 자리 표 PM 은 없앴다) */
      const px = x => +x;
      const DOORX = [264, 362], WINX = [140, 184], HOUSE3 = { z: 1.5, y: 270 }, HOUSE9 = { z: 1.5, y: 280 }, SMALLX = [12, 668];
      const xy = s => String(s).split(',').map(Number);
      const fr = () => front(...R.fr);
      const crewN = crew(T, { lanterns: true }), crewE = crew(T); hide(crewN); hide(crewE); ROWS.push(crewN, crewE);
      const crewCur = () => (R.set === 'hill' ? crewE : crewN);
      /* 작은 침대 (놀이판 5장과 같은 자리) */
      const BS = BED_H / 100, BY_B = 438, BY_F = 556;
      const BPOS = { 2: [170, BY_B], 3: [390, BY_B], 4: [610, BY_B], 5: [830, BY_B], 0: [160, BY_F], 1: [500, BY_F], 6: [840, BY_F] };
      const layBeds = () => { [2, 3, 4, 5, 0, 1, 6].forEach(i => put(T, beds[i], BPOS[i][0], BPOS[i][1], { s: BPOS[i][1] === BY_F ? BS * 1.12 : BS })); };
      const bedX = i => [BPOS[i][0] - 125, BPOS[i][0] + 125];   /* 세로 시점: 앞줄 작은 침대 i의 자리 */
      let lying = -1;
      /* 세로: 장면을 차린 뒤(cam 동사) 처음 볼 곳. 놀이판의 장면 시작 see 와 같은 자리 */
      const sceneSee = (dur = 0) => {
        if (R.set === 'queen_room') see([queen, mirror], null, dur);
        else if (R.set === 'forest') see([snow, hunter], null, dur);
        else if (R.set === 'house_front') {
          if (R.winG) see([WINX, [211, 313]], null, dur, { ...HOUSE9, skip: [granny] });                    // 사과 할머니: 창문 속 백설과 할머니가 설 자리
          else if (shown(worry)) see([[300, 430]], [WINX], dur, { ...HOUSE9, skip: [worry] });                // 돌아온 난쟁이들이 설 자리
          else see([DOORX, snow], null, dur, HOUSE3);                                                         // 작은 집: 문과 백설
        } else if (R.set === 'house_table2') see([snow, chairs[6]], [table], dur);
        else if (R.set === 'house_bed2') {
          if (lying >= 0 && shown(crewN) && crewN.x > 0) see([bedX(lying), dwSpan(crewN, 6)], [crewN], dur);   // 아침: 잠든 백설과 곁의 난쟁이
          else if (lying >= 0) see([bedX(lying)], null, dur);
          else if (R.laid) see([snow, bedX(0)], null, dur);
          else see([snow], null, dur);
        } else if (R.set === 'hill') {
          if (shown(crewE)) see([coffin], [prince], dur); else see([worry, snow], [coffin], dur);
        }
      };
      const onBed = (i, look) => {
        if (lying >= 0) beds[lying].pos.style.display = '';
        put(T, snow, BPOS[i][0], BPOS[i][1], { look });
        T.world.insertBefore(snow.pos, beds[i].pos.nextSibling); hide(beds[i]); lying = i;
      };
      /* 빈터 (놀이판 10·11장과 같은 층) */
      const CX = 500, CY = 530, CW = 150 * ASP.prop_coffin;
      const inCoffin = () => {
        put(T, snow, CX + 4, CY - 150 * .24, { look: 'coffin', to: 'left' });
        const glass = R.glass = T.el('g', {}, T.world);
        const href = artSrc('prop_coffin'), box = { x: CX - CW / 2, y: CY - 150, width: CW, height: 150, preserveAspectRatio: 'none' };
        T.el('image', { href, ...box, opacity: .3 }, glass);
        const cid = 'swBase' + (++uid);
        T.el('rect', { x: CX - CW / 2, y: CY - 150 * .27, width: CW, height: 150 * .27 }, T.el('clipPath', { id: cid }, glass));
        T.el('image', { href, ...box, 'clip-path': `url(#${cid})` }, glass);
        glass.style.transformBox = 'view-box';
      };
      const BIRD = { blue: [70, 122], robin: [930, 118] };
      const meadowBack = () => {
        [170, 500, 830].forEach((x, i) => put(T, L.fmid[i], x, 556, { to: i === 1 ? 'right' : 'left' }));
        put(T, L.fawn, 960, 548, { to: 'left' });
        put(T, L.rabbit, 880, 556);
      };
      const meadowFront = (fast = false) => {
        put(T, L.branch[0], 940, 156); sway(L.branch[0], 1, 8000);
        put(T, L.branch[1], 60, 156, { to: 'right' }); sway(L.branch[1], 1, 8600);
        put(T, L.blue, BIRD.blue[0], BIRD.blue[1], { to: 'right' }); put(T, L.robin, BIRD.robin[0], BIRD.robin[1], { to: 'left' });
        const bx = [140, 880, 960], by = [250, 300, 220];
        L.bf.forEach((b, i) => { if (i < (fast ? 3 : 2)) { put(T, b, bx[i], by[i]); flutter(b, fast); } else hide(b); });
        put(T, L.ffront[0], 985, 600); put(T, L.ffront[1], 25, 618, { to: 'right' });
        R.fr = [L.branch[0], L.branch[1], L.blue, L.robin, ...L.bf, ...L.ffront]; fr();
      };
      const wake = async () => {
        sfx(T, 'sparkle', () => T.tone([700, 1400], .4, { vol: .12 }));
        awakenMusic();
        sparkleRing(T, CX, CY - 80, 190, 18, ['#EBD08A', '#F6ECD8']);
        if (!P()) T.camTo(500, 300, 1.08, 900).then(() => T.camTo(500, 280, 1, 1400));
        const land = async (b, x, ms, d) => {
          await sleep(d); b.pos.style.display = ''; T.world.appendChild(b.pos);
          const x0 = b.x, y0 = b.y, y1 = CY - 150 + 12, mx = (x0 + x) / 2, my = Math.min(y0, y1) - 60;
          b.pos.removeAttribute('transform');
          const t = (xx, yy) => `translate(${xx}px,${yy}px) scale(${b.flip * b.scale},${b.scale})`;
          await T.anim(b.pos, [{ transform: t(x0, y0) }, { transform: t(mx, my) }, { transform: t(x, y1) }], { duration: ms, easing: 'ease-in-out' });
          b.pos.style.transform = ''; b.place(x, y1); await b.hop(6, 300);
        };
        land(L.blue, CX - 150, 900, 300); land(L.robin, CX + 150, 900, 600);
        (async () => { await sleep(800); popSfx(T); L.rabbit.hop(14, 400).then(() => L.rabbit.hop(14, 400)); L.fawn.hop(8, 420); })();
        (async () => { await sleep(1000); L.bf.forEach((b, i) => { const bx = [140, 880, 960], by = [250, 300, 220]; put(T, b, bx[i], by[i]); flutter(b, true); }); fr(); })();
      };
      /* 창문 속 백설 (놀이판 9장) */
      const WX = 162, SILL = 306, WS = .36;
      const handX = () => granny.x - 215 * .765 * .42 * FAR, handY = 356 - 215 * .52 * FAR;
      /* 문 안으로 들어간다 (놀이판 3장 그대로) */
      const enterDoor = async () => {
        const EX = 325, SILL3 = 336.5;
        const tf = (x, y, s) => `translate(${x}px,${y}px) scale(${s},${s})`;
        const stepTo = async (x, y, s, ms, extra) => {
          const from = tf(snow.x, snow.y, snow.scale), to = tf(x, y, s);
          snow.pos.removeAttribute('transform');
          await Promise.all([T.anim(snow.pos, [{ transform: from }, { transform: to }], { duration: ms, easing: 'ease-in-out' }), extra && extra()]);
          snow.pos.style.transform = ''; snow.scale = s; snow.place(x, y);
        };
        await snow.move(EX, 350, 900);
        await stepTo(EX, SILL3, .44, 600);
        door.wall.style.display = ''; door.slot.appendChild(snow.pos);
        await stepTo(EX + 2, SILL3 - 6, .3, 1000, () => T.anim(snow.body, [{ filter: 'brightness(1)', opacity: 1 }, { filter: 'brightness(.35)', opacity: 1, offset: .6 }, { filter: 'brightness(.2)', opacity: 0 }], { duration: 1000, easing: 'ease-in' }));
        hide(snow); snow.body.style.filter = ''; snow.body.style.opacity = ''; door.wall.style.display = 'none';
        T.world.appendChild(snow.pos);
      };
      let building = null;

      const READ_ACTS = {
        set: key => {
          const build = () => {
            scene(SETS[key]); R.set = key; R.tinted = false; R.fr = []; R.mf = null; R.night = null; R.laid = false; R.worryHill = false; R.winG = null; lying = -1;
            if (key === 'forest') {
              put(T, L.vine[0], 120, 196); sway(L.vine[0], 1.5, 7000);
              put(T, L.vine[1], 900, 196, { to: 'right' }); sway(L.vine[1], 1.5, 7600);
              put(T, L.mush, 130, 556); put(T, L.bells, 900, 556);
              put(T, L.fern[0], 40, 590); put(T, L.fern[1], 980, 590, { to: 'right' });
              R.fr = [L.fern[0], L.fern[1]];
              R.ffly = fireflies(T, 14, P() ? [262, 766] : null);   /* 세로: 백설·사냥꾼이 보이는 폭 안에 */
            } else if (key === 'house_front') {
              put(T, L.fern[0], 110, 448, { s: FAR }); R.fr = [L.fern[0]];
            } else if (key === 'hill') {
              meadowBack(); meadowFront();
            }
          };
          if (inst()) { build(); return null; }
          return T.sceneCard(tr(CARD[key] || ''), build);
        },
        cam: s => {
          let [x, y, z] = xy(s);
          if (z > 1.3) { x = 500; y = 280; z = 1.3; }   // 가로: 집 앞 장면은 1.3배로 집 전체를 본다
          landView(x, y, z);
          sceneSee(0);                                   // 세로: 그 장면에서 처음 볼 곳
        },
        tint: s => { const [c, o] = s.split(','); tint(T, c, +o); R.tinted = true; },
        night: m => {
          if (m === 'on') { R.night = tint(T, '#1F2A56', .45); amb('crickets_night_1', .18, 4); return null; }
          const n = R.night; if (!n) return null;
          if (inst()) { n.setAttribute('opacity', 0); return null; }
          return T.anim(n, [{ opacity: .45 }, { opacity: 0 }], 1200).then(() => n.setAttribute('opacity', 0));
        },
        mirror: (a, b) => {
          if (a === 'room') { R.mf = mirrorRoom(); return; }
          if (a === 'face' && R.mf) { if (b === 'show') R.mf.show(); else R.mf.hide(); }
        },
        queen: (a, b) => {
          if (a === 'look') queen.look(b === 'fist' ? 'fist' : 'mirror');
          else if (a === 'hop') queen.hop(16, 320);
          else if (a === 'turn') queen.turn(b === 'right' ? 'right' : 'left');   // 2026-11-24: 불려 온 사냥꾼 쪽으로
        },
        snow: (a, b, c, d) => {
          if (a === 'look') {
            if (b === 'awake' && lying >= 0 && R.set === 'house_bed2') {
              beds[lying].pos.style.display = ''; const i = lying; lying = -1;
              put(T, snow, BPOS[i][0] + 6, BPOS[i][1] - 34, { look: 'awake' }); T.world.insertBefore(snow.pos, beds[i].pos.nextSibling);
            } else if (b === 'awake' && R.set === 'hill') {
              put(T, snow, CX + 10, CY - 30, { look: 'awake' }); fadeIn(snow, 500);
              T.world.appendChild(prince.pos); T.world.appendChild(crewE.pos); fr();
            } else snow.look(b, c);
          } else if (a === 'at') {
            const [x, y] = xy(b); put(T, snow, px(x), y, { look: c || undefined, s: d ? +d : 1 }); fr();
          } else if (a === 'move') {
            const [x, y, ms] = xy(b);
            /* 세로: 걸어가는 자리 쪽으로 (집 앞은 문·창문과 함께, 숲은 달아나는 쪽 끝으로, 식탁은 일곱 번째 의자와 함께) */
            if (R.set === 'house_front') see([DOORX, [x - 50, x + 30]], [WINX], Math.min(ms, 1700), { ...HOUSE3, skip: [snow] });
            else if (x < 0) see([[10, 380]], null, Math.min(ms + 400, 2200), { skip: [snow] });
            else if (R.set === 'house_table2') see([[C7 - 70, C7 + 30], [x - 50, x + 50]], [table], 1300, { skip: [snow], lazy: true });
            else see([[x - 50, x + 50]], null, Math.min(ms + 300, 1300), { skip: [snow], lazy: true });
            return snow.move(px(x), y, ms);
          } else if (a === 'hop') {
            see([snow], shown(crewN) ? [crewN] : shown(bigBed) ? [bigBed] : null, 1200, { lazy: true });   // 세로: 말하는 백설이 화면 밖이면 그쪽으로
            snow.hop(12, 320);
          }
          else if (a === 'wiggle') snow.wiggle(4, 450);
          else if (a === 'hide') hide(snow);
          else if (a === 'enter_door') return enterDoor();
          else if (a === 'eat3') {
            see([[456, 824]], [table], 1200, { skip: [snow] });   // 세로: 식탁 앞 세 자리가 한 화면에
            return (async () => {
              for (const [x, w] of [[500, '냠!'], [640, '꿀꺽!'], [780, '냠냠!']]) {
                await snow.move(x, FL, 650);
                sfx(T, w === '꿀꺽!' ? 'gulp' : 'chomp', () => popSfx(T)); snow.hop(10, 300); T.pop(x, FL - 250, tr(w));
                await sleep(700);
              }
            })();
          } else if (a === 'sit7') {
            hide(chairs[6]);
            put(T, snow, C7 + 170 * .6017 * .215, FL, { look: 'chair', to: 'right' });
            sfx(T, 'squeak', () => popSfx(T)); snow.wiggle(4, 380); T.pop(C7, FL - 240, tr('영차!'));
          } else if (a === 'onbed') {
            const i = +b;
            if (!inst()) see([bedX(i)], null, i === 1 ? 900 : 1100);   // 세로: 눕는 침대 쪽으로
            onBed(i, c);
            if (!inst() && c !== 'bedcurl') { (c === 'bedknees' || c === 'bedtoes') ? (cue('boing', .6) || popSfx(T)) : popSfx(T); snow.wiggle(3, 420); }
          } else if (a === 'window') {
            const winG = R.winG = T.el('g', {}, T.world);
            const id = 'swWin' + (++uid);
            T.el('rect', { x: WX - 17, y: SILL - 44, width: 34, height: 44, rx: 15 }, T.el('clipPath', { id }, winG));
            winG.setAttribute('clip-path', `url(#${id})`);
            darkRoom(T, winG, WX, SILL);
            put(T, snow, WX, SILL + 35, { look: 'receive', s: WS }); winG.appendChild(snow.pos);
          } else if (a === 'fall') {
            hide(apple); cue('whistle_down', .6) || sfx(T, 'slide_down');
            return snow.move(WX, SILL + 35 + 70, 1500, 'ease-in').then(() => { hide(snow); if (R.winG) R.winG.style.display = 'none'; });
          }
          return null;
        },
        hunter: (a, b, c) => {
          /* hunter:at:x,y[:배율] — 배율이 있으면(거울 방 1.2, 2026-11-24) 왕비 뒤 층에 둔다 */
          if (a === 'at') {
            const [x, y] = xy(b); put(T, hunter, px(x), y, { s: c ? +c : 1 }); if (c && queen.pos.parentNode === T.world) T.world.insertBefore(hunter.pos, queen.pos); fr();
            if (R.set === 'queen_room' && !inst()) see([[395, 893]], [mirror], 1200, { skip: [queen, hunter] });   // 세로: 불려 온 사냥꾼과 왕비
          }
          else if (a === 'shake') (async () => { await sleep(200); for (let i = 0; i < 3; i++) await hunter.wiggle(5, 520); })();
        },
        door: a => {
          if (a === 'reset') door.reset(R.tinted);
          else if (a === 'knock') {
            door.front.animate([{ translate: '0 0' }, { translate: '0 -3px' }, { translate: '0 0' }], { duration: 300, iterations: 3, easing: 'ease-in-out' });
            [0, 330, 660].forEach(d => setTimeout(() => sfx(T, 'knock', () => T.tone([180, 90], .12, { type: 'square', vol: .12 })), d));
            return sleep(950);
          } else if (a === 'open') { door.front.getAnimations().forEach(n => n.cancel()); return door.open(); }
          return null;
        },
        table: a => {
          if (a === 'set') { put(T, table, 640, FL - 30); chairs.forEach((c, i) => put(T, c, i < 6 ? CHX[i] : C7, FL)); }
        },
        beds: a => {
          if (a === 'lay') { layBeds(); lying = -1; R.laid = true; }
          else if (a === 'eight') {
            return (async () => {
              if (building) await building;
              hide(hammerD); hide(plankD); hide(smileD);
              const SX = [70, 160, 250, 340, 430, 520, 610], SYs = i => (i % 2 ? 552 : 496), SS = i => (i % 2 ? .82 : .74), BIGX = 790;
              put(T, dwarfs, 340, 470, { s: .8 });
              [0, 2, 4, 6, 1, 3, 5].forEach(i => put(T, beds[i], SX[i], SYs(i), { s: SS(i) }));
              put(T, bigBed, BIGX, 554); fadeIn(bigBed, 500);
              put(T, snow, 930, 552, { look: 'stand' });
              /* 세로: 작은 침대 일곱과 난쟁이부터 보여 주고, 이어서 큰 침대와 백설 쪽으로 */
              if (P()) { see([dwarfs], [SMALLX], 700); setTimeout(() => { if (R.set === 'house_bed2' && shown(bigBed)) see([bigBed, snow], [SMALLX], 1500); }, 1700); }
            })();
          }
          return null;
        },
        dwarfs: a => {
          if (a !== 'build') return null;
          const X5 = 500;
          building = (async () => {
            put(T, planks, X5, 548, { s: 1.3 });
            put(T, hammerD, 330, 548, { to: 'right' });
            put(T, plankD, 670, 548, { to: 'left' });
            see([hammerD, plankD], [snow], 1200);   // 세로: 침대를 만드는 난쟁이 둘 쪽으로
            for (let i = 0; i < 3; i++) {
              hammerD.wiggle(10, 360); plankD.hop(10, 360);
              cue('hammer', .7) || sfx(T, 'knock', () => T.tone([180, 90], .12, { type: 'square', vol: .12 }));
              T.pop(X5 + [-60, 50, -10][i], 330, tr(['뚝딱!', '쿵쿵!', '뚝딱!'][i]));
              await sleep(700);
            }
            await fadeOut(T, planks, 300);
            hide(hammerD); put(T, smileD, 330, 548); smileD.hop(14, 340);
          })();
          return building;
        },
        crew: (a, b, c) => {
          const cw = crewCur();
          if (a === 'enter') { see([dwSpan(cw, 0, 6, 330)], null, 1700, { skip: [cw] }); return cw.move(330, 560, 2200); }   // 세로: 들어오는 난쟁이들이 설 자리로
          if (a === 'at') { const [x, y] = xy(b); put(T, cw, px(x), y, { s: cw === crewE ? .85 : 1 }); fr(); }
          else if (a === 'hopOne') {
            const i = +b;
            /* 세로: 말하는 난쟁이가 화면 안에 있게 줄을 따라가고, 일곱째에서 백설이 자는 침대까지 함께 */
            if (i < 6) see([dwSpan(cw, i)], [cw], 700, { lazy: true }); else see([dwSpan(cw, 6), bedX(6)], [cw], 1300);
            cw.hopOne(i);
          } else if (a === 'hopAll') {
            if (cw === crewE) cheerSee(cw);                                             // 세로 "만세!": 난쟁이 줄을 따라 보여 준다
            else if (lying < 0 && shown(snow)) see([cw], [snow], 1200);                 // 세로(아침): 당부하는 난쟁이들 쪽으로
            cw.hopAll(cw === crewE ? 18 : 12, 400);
          }
          else if (a === 'hide') { hide(crewN); hide(crewE); }
          return null;
        },
        worry: (a, b) => {
          if (a === 'at') {
            const [x, y] = xy(b); put(T, worry, px(x), y, { s: R.set === 'house_front' ? FAR : 1 });
            if (R.set === 'hill') R.worryHill = true; fr();
          } else if (a === 'enter') { see([[300, 430]], [WINX], 1200, { ...HOUSE9, skip: [worry] }); return worry.move(360, 360, 1400); }
          return null;
        },
        granny: (a, b, c) => {
          if (a === 'at') { const [x, y] = xy(b); put(T, granny, x, y, { to: 'left', s: FAR }); fr(); }
          else if (a === 'move') { const [x, y, ms] = xy(b); return granny.move(x, y, ms); }
          else if (a === 'leave') { granny.turn('right'); return granny.move(560, 356, 1600).then(() => hide(granny)); }
          return null;
        },
        apple: a => {
          if (a === 'show') { put(T, apple, handX(), handY, { look: 'whole', s: FAR }); fadeIn(apple, 300); }
          else if (a === 'give') {
            return (async () => {
              apple.setScale(.5); await apple.move(WX + 6, SILL - 8, 800);
              sfx(T, 'pop'); await sleep(400); apple.look('bitten'); if (!T.readInstant()) BGK.fx('el_carrot_crunch', .8);
            })();
          }
          return null;
        },
        coffin: a => {
          if (a === 'set') {
            put(T, coffin, CX, CY); put(T, shine, CX, CY - 40); hide(shine); inCoffin(); fr();
          } else if (a === 'jolt') {
            return (async () => {
              sfx(T, 'thud'); T.shake(); T.pop(CX, CY - 220, tr('덜컹!'));
              const j = [{ translate: '0 0', rotate: '0deg' }, { translate: '0 -14px', rotate: '-1.5deg' }, { translate: '0 0', rotate: '1deg' }, { translate: '0 0', rotate: '0deg' }];
              await Promise.all([coffin.pos, snow.pos, R.glass].map(n => { n.style.transformOrigin = `${CX}px ${CY}px`; return n.animate(j, 650).finished; }));
              const mouthX = snow.x - 98 * ASP.snow_bedsleep * .27, mouthY = snow.y - 98 * .55;
              put(T, piece, mouthX, mouthY); sfx(T, 'pop');
              await piece.move(mouthX - 70, 560, 700, 'ease-in');
              T.pop(mouthX - 70, 470, tr('툭!'));
            })();
          }
          return null;
        },
        glass: a => { if (a === 'open' && R.glass) R.glass.remove(); },
        shine: () => {
          T.world.insertBefore(shine.pos, coffin.pos.nextSibling);
          shine.pos.style.display = ''; fadeIn(shine, 700);
          shine.body.animate([{ transform: 'scale(.9)' }, { transform: 'scale(1.08)' }, { transform: 'scale(.9)' }], { duration: 1600, iterations: Infinity, easing: 'ease-in-out' });
        },
        petals: () => {
          for (let i = 0; i < 9; i++) {
            const p = prop(T, 'prop_petals', 44 + (i % 3) * 14); p.pos.style.pointerEvents = 'none';
            put(T, p, petalX(i), 60);
            p.body.animate([{ transform: 'translate(0,0) rotate(0deg)', opacity: 0 }, { transform: 'translate(-30px,240px) rotate(160deg)', opacity: 1, offset: .5 }, { transform: 'translate(20px,560px) rotate(320deg)', opacity: 0 }],
              { duration: 5200 + (i % 4) * 700, delay: i * 260, iterations: 2, easing: 'ease-in-out' });
          }
        },
        prince: (a, b) => {
          if (a === 'enter') { put(T, prince, 1100, 540); prince.face('left'); fr(); see([[728, 812]], [coffin], 2200, { skip: [prince] }); return prince.move(770, 540, 2200); }   // 세로: 왕자가 설 자리와 유리관
          if (a === 'at') { const [x, y] = xy(b); put(T, prince, px(x), y); fr(); }
          else if (a === 'hop') prince.hop(10, 360);
          return null;
        },
        glow: w => {
          if (w === 'snow') glow(snow, 1200); else if (w === 'prince') glow(prince, 1000); else if (w === 'bigbed') glow(bigBed, 1200);
        },
        sparkle: () => {
          if (R.set === 'queen_room') { BGK.fx('el_mirror_magic', .8, () => sfx(T, 'sparkle')); mirrorShine(); } else if (R.set === 'hill') wake();
          else cue('ding_glock', .7) || sfx(T, 'sparkle');
        },
        shake: () => { T.shake(); if (R.set === 'queen_room') chandJolt(); },
        confetti: () => { if (R.set === 'hill') see([snow, prince], [crewE], 1300); T.confetti(); },   // 세로: 끝 인사는 깨어난 백설과 왕자 쪽에서
        fx: n => {
          if (n === 'thud' && cue('surprise_sting', .7)) return;      // 놀이판과 같게: 왕비 화남은 놀람 소리
          if (n === 'whoosh' && cue('zip_away', .6)) return;
          if (n === 'step_wood' && cue('tiptoe_pizz', .7)) return;
          sfx(T, n, () => popSfx(T));
        },
        snd: (n, v = .7, d = 0) => { try { +d > 0 ? setTimeout(() => cue(n, +v), +d) : cue(n, +v); } catch (e) { /* */ } },
        amb: (n, v = .2, d = 4) => { try { AudioFX.ambient(n, { vol: +v, dur: Math.min(+d, 5) }); } catch (e) { /* */ } },
        pop: s => { const m = String(s).split(','); T.pop(+m[0], +m[1], tr(m.slice(2).join(','))); },
      };
      if (READ_ACTS && typeof READ_ACTS === 'object') READ_ACTS.classical = n => { try { if (!T.readInstant()) classical(n); } catch (e) { /* 무시 */ } return null; }; // 클래식 읽기 동사 classical:<곡>
      READ_ACTS.finale = () => { finaleMusic(); return null; }; return T.readPlay(READ_ACTS).then(async r => { await finaleWait(); return r; }).finally(() => { try { AudioFX.stopAmbient(); } catch (e) { /* */ } BGK.off(2); });
    }

    /* ===== 1. 거울 앞의 왕비 ===== */
    let mf = mirrorRoom();
    see([[380, 886]], [mirror], 0, { skip: [queen] });   // 세로: 첫 줄은 홀 오른쪽에 나타나는 백설공주(777~883)와 왕비(383~557)부터
    await T.curtain(true);
    intro.go(); // 시작 음악 (놀이)
    if (!P()) T.camTo(500, 240, 1.06, 2500).then(() => T.camTo(500, 280, 1, 1500));   /* 홀 위쪽(샹들리에·창)을 천천히 보여 주고 돌아온다 */
    /* 2026-11-02 그림·대사 맞춤: 백설공주를 소개하는 첫 줄에 백설이 홀 오른쪽에 서 있다가, 거울 이야기로 넘어가면 사라진다.
       왕비와 같은 방 배율(1.2)로 키 관계를 지킨다. 앞 층(촛대) 뒤, 왕비와 같은 층 */
    put(T, snow, 830, 528, { look: 'stand', s: 1.2 }); T.world.insertBefore(snow.pos, queen.pos); fadeIn(snow, 500);
    await say('옛날 어느 나라에 눈처럼 하얀 얼굴의 공주가 살았어요. 이름은 백설공주였어요.');
    see([queen, mirror], null, 1300);   // 세로: 거울 앞의 왕비 쪽으로
    await Promise.all([say('왕비에게는 무엇이든 대답하는 신기한 거울이 있었어요.'), fadeOut(T, snow, 600)]);
    await say('거울아, 거울아, 이 나라에서 누가 제일 예쁘니?');
    BGK.fx('el_mirror_magic', .8, () => sfx(T, 'sparkle')); mf.show(); mirrorShine(); // 거울이 깨어나는 반짝(2026-11-21)
    await say('왕비님도 예쁘지만, 백설공주가 더 예뻐요.');
    queen.look('fist'); T.shake(); cue('surprise_sting', .7) || sfx(T, 'thud'); queen.hop(16, 320); chandJolt();
    await say('왕비는 샘이 나서 얼굴이 빨개졌어요.');
    await say('왕비는 발을 쿵쿵 구르며 거울을 노려보았어요.');
    mf.hide();
    queen.hop(12, 300);
    await say('내가 제일이어야 해! 사냥꾼을 불러라!');
    /* 2026-11-24 흐름 수정: 불려 온 사냥꾼에게 왕비가 명령을 말한다(숲에서 사냥꾼이 무엇을 못 하겠다는 건지 알 수 있게). 백설과 같은 방 배율 1.2, 왕비는 사냥꾼 쪽으로 돌아선다 */
    put(T, hunter, 830, 528, { s: 1.2 }); T.world.insertBefore(hunter.pos, queen.pos); fadeIn(hunter, 500); sfx(T, 'pop');
    see([[395, 893]], [mirror], 1200, { skip: [queen, hunter] });   // 세로: 불려 온 사냥꾼과 명령하는 왕비 (폭 504 화면은 둘의 바깥 끝 9씩만 걸친다)
    await sleep(500); queen.turn('right');
    await say('공주를 멀리 데려가거라. 다시는 성에 돌아오지 못하게 해.');
    hunter.wiggle(3, 500);
    await sleep(300);

    /* ===== 2. 숲속의 사냥꾼 ===== */
    let ffly;
    await T.sceneCard(tr('깊은 숲'), () => {
      scene('forest_v2');
      /* 중간 층: 덩굴·버섯·초롱꽃 → 배우 → 앞 층: 고사리.
         (안개 띠 sw_layer_mist 는 오솔길 위에 놓으면 납작한 눈 둑처럼 보여 쓰지 않는다. 배경 그림의 안개 층으로 충분) */
      put(T, L.vine[0], 120, 196); sway(L.vine[0], 1.5, 7000);
      put(T, L.vine[1], 900, 196, { to: 'right' }); sway(L.vine[1], 1.5, 7600);
      put(T, L.mush, 130, 556); put(T, L.bells, 900, 556);
      put(T, snow, 400, 530, { look: 'stand' });
      put(T, hunter, 610, 534);
      put(T, L.fern[0], 40, 590); put(T, L.fern[1], 980, 590, { to: 'right' });
      see([snow, hunter], null, 0);   // 세로: 백설과 사냥꾼
      ffly = fireflies(T, 14, P() ? viewSpan() : null);
    }, hunter.pos);
    await say('사냥꾼은 백설공주를 깊은 숲으로 데려갔어요.');
    await say('사냥꾼의 손이 부들부들 떨렸어요.');
    const shakeHead = (async () => { await sleep(300); for (let i = 0; i < 3; i++) await hunter.wiggle(5, 520); })();
    await say('공주님, 저는 도저히 못 하겠어요. 멀리멀리 달아나세요.');
    await shakeHead;
    await say('고맙습니다, 아저씨.');
    snow.look('flee', 'left'); cue('zip_away', .6) || sfx(T, 'whoosh');
    L.fern[0].wiggle(4, 500);
    ffly.flies.slice(0, 2).forEach(({ f }) => f.parentNode && f.animate([{ translate: '0 0' }, { translate: '-300px 40px' }], { duration: 1600, fill: 'forwards', easing: 'ease-in', composite: 'add' }));
    see([[10, 380]], null, 2200, { skip: [snow] });   // 세로: 달아나는 백설을 따라 숲 왼쪽 끝으로
    await say('가시덤불에 치마가 북북 걸리고, 부엉이가 부엉부엉 울었어요.');
    await Promise.all([say('백설공주는 어두운 숲을 혼자 달리고 또 달렸어요.'),
      (async () => { await snow.move(-120, 530, 3000, 'linear'); hide(snow); })()]);

    /* ===== 3. 작은 집 (톡 1: 첫 조작) ===== */
    const FAR = .62;                                       /* 집이 멀리 보이는 장면: 카메라를 당겨 화면 속 백설 크기는 다른 장면과 같다 */
    /* 세로 시점(집 앞 장면): 문 자리·창문 자리, 기본 확대 1.5 (가로는 1.3) */
    const DOORX = [264, 362], WINX = [140, 184], HOUSE3 = { z: 1.5, y: 270 }, HOUSE9 = { z: 1.5, y: 280 };
    await T.sceneCard(tr('작은 집'), () => {
      scene('house_front_v2'); tint(T, '#E8703A', .16);       /* 해 질 녘 */
      door.reset(true);                                    /* 그림 속 집의 문 자리에 딱 맞춘 문 (해 질 녘 빛을 벽 조각에도) */
      put(T, snow, 520, 352, { look: 'stand', s: FAR });
      put(T, L.fern[0], 110, 448, { s: FAR });               /* 앞 가림: 집 왼쪽 아래 풀밭 */
      landView(500, 280, 1.3);
      see([DOORX, snow], null, 0, HOUSE3);                   // 세로: 문과 걸어오는 백설 (집이 멀리 보이는 장면이라 1.5배로 당겨 백설 크기를 다른 장면과 맞춘다)
    }, door.pos);
    see([DOORX, [360, 440]], [WINX], 1700, { ...HOUSE3, skip: [snow] });   // 세로: 문 앞으로 다가가는 백설을 따라 창문·문 쪽으로
    await Promise.all([say('날이 저물 무렵, 백설공주는 숲속에서 아주 작은 집을 찾았어요.'), snow.move(410, 352, 1800)]);
    await say('굴뚝도 작고, 창문도 작고, 문도 아주 작았어요.');
    /* 문 바로 옆까지 다가가 두드린다 (문을 연 사람처럼 문 가까이 서서 열리는 문을 본다) */
    await Promise.all([say('어머, 정말 작은 집이네. 계세요? 아무도 안 계세요?'), snow.move(388, 352, 1200)]);
    snow.turn('left');
    door.front.animate([{ translate: '0 0' }, { translate: '0 -3px' }, { translate: '0 0' }], { duration: 900, iterations: 3, easing: 'ease-in-out' });
    await T.ask('문을 톡 두드려 볼까요?', () => T.tap(door.pos, { prompt: '문을 톡 두드려 볼까요?' }));
    sfx(T, 'knock', () => T.tone([180, 90], .12, { type: 'square', vol: .12 })); T.pop(314, 170, tr('똑똑!'));
    await say('백설공주는 문을 똑똑 두드렸어요. 아무 대답이 없었어요.');
    await sleep(700);
    sfx(T, 'creak', () => sfx(T, 'door'));
    door.front.getAnimations().forEach(n => n.cancel());
    /* 문이 왼쪽 경첩을 축으로 안쪽(방 안)으로 열린다: 문짝은 돌 테 뒤에서 좁아지고, 오른쪽 구멍으로 창빛·식탁이 있는 방이 보인다 */
    await door.open(() => T.pop(314, 150, tr('삐걱!')));
    await say('삐걱, 문이 열렸어요. 집 안에는 아무도 없었어요.');
    await say('백설공주는 살금살금 집 안으로 들어갔어요.');
    /* 문 안으로 들어간다: 문 앞까지 걸어가 문지방에 올라서며(안쪽으로 한 걸음, 원근만큼 작아짐) →
       문틀·벽 조각 뒤(slot)로 옮겨 문 구멍 안에서만 보이게 → 어두운 방 안쪽으로 멀어지며 어두워지다 사라진다.
       문지방 위 크기 .44×FAR 는 문 구멍(열린 문짝 오른쪽 x 307~344, 아치 꼭대기 245)에 몸이 다 들어가는 크기라 옮길 때 잘림이 없다 */
    const EX = 325, SILL3 = 336.5;
    const tf = (x, y, s) => `translate(${x}px,${y}px) scale(${s},${s})`;
    const stepTo = async (x, y, s, ms, extra) => {
      const from = tf(snow.x, snow.y, snow.scale), to = tf(x, y, s);
      snow.pos.removeAttribute('transform');
      await Promise.all([T.anim(snow.pos, [{ transform: from }, { transform: to }], { duration: ms, easing: 'ease-in-out' }), extra && extra()]);
      snow.pos.style.transform = ''; snow.scale = s; snow.place(x, y);
    };
    await snow.move(EX, 350, 900);
    await stepTo(EX, SILL3, .44, 600);
    door.wall.style.display = ''; door.slot.appendChild(snow.pos);
    await stepTo(EX + 2, SILL3 - 6, .3, 1000, () => T.anim(snow.body, [{ filter: 'brightness(1)', opacity: 1 }, { filter: 'brightness(.35)', opacity: 1, offset: .6 }, { filter: 'brightness(.2)', opacity: 0 }], { duration: 1000, easing: 'ease-in' }));
    hide(snow); snow.body.style.filter = ''; snow.body.style.opacity = ''; door.wall.style.display = 'none';
    T.world.appendChild(snow.pos);
    await sleep(200);

    /* ===== 4. 작은 식탁 ===== */
    const C7 = 330, FL = 548, CHX = [450, 530, 610, 690, 770, 850];
    await T.sceneCard(tr('작은 식탁'), () => {
      scene('house_table2');
      put(T, table, 640, FL - 30);
      chairs.forEach((c, i) => put(T, c, i < 6 ? CHX[i] : C7, FL));
      put(T, snow, 150, FL, { look: 'stand' });
      see([snow, chairs[6]], [table], 0);   // 세로: 들어온 백설과 일곱 번째 의자, 식탁 왼쪽
    }, table.pos);
    await say('작은 식탁 위에 작은 접시와 작은 컵이 나란히 놓여 있었어요.');
    await snow.move(230, FL, 700);
    await say('배가 너무 고파요. 한 접시에서 다 먹으면 미안하니까, 조금씩만 먹을게요.');
    /* 접시마다 조금씩 맛보고(냠), 컵마다 한 모금(꿀꺽). 식탁 앞을 따라 걷는다 */
    snow.look('eat');
    see([[456, 824]], [table], 1200, { skip: [snow] });   // 세로: 식탁 앞을 따라 걷는 세 자리가 한 화면에 (식탁 쪽으로 한 번만 옮긴다)
    const eating = (async () => {
      for (const [x, w] of [[500, '냠!'], [640, '꿀꺽!'], [780, '냠냠!']]) {
        await snow.move(x, FL, 650);
        sfx(T, w === '꿀꺽!' ? 'gulp' : 'chomp', () => popSfx(T)); snow.hop(10, 300); T.pop(x, FL - 250, tr(w));
        await sleep(700);
      }
    })();
    await say('백설공주는 접시마다 한 입씩, 컵마다 한 모금씩 먹었어요.');
    await eating;
    /* 일곱 번째 작은 의자에 앉는다. 백설은 제 크기 그대로라 의자가 작다 (무릎이 올라온 앉은 그림) */
    snow.look('stand');
    see([[C7 - 70, C7 + 100]], [table], 1300, { skip: [snow] });   // 세로: 일곱 번째 의자 쪽으로 (앉은 백설이 화면 끝에 붙지 않게 왼쪽을 남긴다)
    await snow.move(C7 + 50, FL + 4, 1300);
    const sit = (async () => {
      await sleep(2600);                                   /* "영차," 에 맞춰 앉는다 */
      hide(chairs[6]);                                     /* 앉은 그림에 의자가 함께 있다 → 그 자리의 의자는 감춘다 */
      put(T, snow, C7 + 170 * .6017 * .215, FL, { look: 'chair', to: 'right' }); /* 그림 속 의자 가운데를 의자 자리에 */
      sfx(T, 'squeak', () => popSfx(T)); snow.wiggle(4, 380); T.pop(C7, FL - 240, tr('영차!'));
    })();
    await say('의자가 정말 작네. 조금 작지만… 영차, 앉았다!');
    await sit;
    cue('sleepy_tuba', .6);
    await say('하아암, 너무 졸려요.');
    await say('백설공주는 눈을 비비며 꾸벅꾸벅 졸았어요.');
    await say('졸린 백설공주는 식탁을 떠나 침대가 있는 방으로 갔어요.');
    await sleep(300);

    /* ===== 5. 일곱 번째 침대 ===== */
    /* 작은 침대 일곱 개를 두 줄로: 뒷줄 3·4·5·6, 앞줄 1·2·7 (백설이 누워 보는 침대는 앞줄이라 가리지 않는다) */
    const BS = BED_H / 100, BY_B = 438, BY_F = 556;
    const BPOS = { 2: [170, BY_B], 3: [390, BY_B], 4: [610, BY_B], 5: [830, BY_B], 0: [160, BY_F], 1: [500, BY_F], 6: [840, BY_F] };
    const layBeds = () => { [2, 3, 4, 5, 0, 1, 6].forEach(i => put(T, beds[i], BPOS[i][0], BPOS[i][1], { s: BPOS[i][1] === BY_F ? BS * 1.12 : BS })); };
    const bedX = i => [BPOS[i][0] - 125, BPOS[i][0] + 125];   /* 세로 시점: 앞줄 작은 침대 i의 자리 */
    /* 누운 백설: 침대째 그린 그림으로 그 침대를 바꿔 끼운다 (침대가 짧아 무릎이 올라오고 발끝이 닿는다) */
    let lying = -1;
    const onBed = (i, look) => {
      if (lying >= 0) beds[lying].pos.style.display = '';
      put(T, snow, BPOS[i][0] + BED_DX[look], BPOS[i][1], { look });
      T.world.insertBefore(snow.pos, beds[i].pos.nextSibling); hide(beds[i]); lying = i;
    };
    await T.sceneCard(tr('작은 침대'), () => {
      scene('house_bed2');
      layBeds(); lying = -1;
      put(T, snow, 60, BY_F + 2, { look: 'stand' });
      see([snow, bedX(0)], null, 0);   // 세로: 백설과 첫 침대
    }, beds[0].pos);
    await say('방에는 작은 침대가 나란히 놓여 있었어요.');
    onBed(0, 'bedknees'); cue('boing', .6) || popSfx(T); snow.wiggle(3, 420); T.pop(300, BY_F - 200, tr('끙!'));
    await say('이 침대는 너무 짧아요. 다리가 안 펴져요.');
    see([bedX(1)], null, 900); onBed(1, 'bedtoes');   // 세로: 둘째 침대 쪽으로
    cue('boing', .6) || popSfx(T); snow.wiggle(3, 420); T.pop(390, BY_F - 240, tr('쿵!'));
    await say('이 침대는 불편해요. 발끝이 쿵 닿아요.');
    see([bedX(6)], null, 1100); onBed(6, 'bedcurl');   // 세로: 일곱째 침대 쪽으로
    sfx(T, 'paper_down', () => popSfx(T)); T.pop(840, BY_F - 230, tr('쏙!'));
    await say('몸을 동그랗게 웅크리면… 조금 작지만 포근해요. 잘 자요…');
    await say('이불은 포근포근, 베개는 말랑말랑했어요.');
    T.pop(790, BY_F - 230, tr('새근새근'));
    await say('백설공주는 스르르 잠이 들었어요.');
    await sleep(600);

    /* ===== 6. 일곱 난쟁이 ===== */
    const crewN = crew(T, { lanterns: true }); hide(crewN); ROWS.push(crewN);
    let night;
    await T.sceneCard(tr('일곱 난쟁이'), () => {
      scene('house_bed2'); night = tint(T, '#1F2A56', .45); amb('crickets_night_1');
      layBeds(); lying = -1;
      onBed(6, 'bedcurl');
      put(T, crewN, -260, 560);
      see([bedX(6)], null, 0);   // 세로: 잠든 백설
    }, beds[6].pos);
    cue('tiptoe_pizz', .7) || sfx(T, 'step_wood');
    see([dwSpan(crewN, 0, 6, 330)], null, 1700, { skip: [crewN] });   // 세로: 들어오는 일곱 난쟁이 쪽으로 (설 자리)
    await Promise.all([say('밤이 되자, 산에서 일하던 일곱 난쟁이가 집으로 돌아왔어요.'), crewN.move(330, 560, 2200)]);
    await say('난쟁이들은 집 안을 둘러보며 한 명씩 말했어요.');
    const WHO = ['누가 내 의자에 앉았지?', '누가 내 접시에서 먹었지?', '누가 내 빵을 먹었지?', '누가 내 숟가락을 썼지?',
      '누가 내 포크를 썼지?', '누가 내 컵으로 마셨지?', '어? 내 침대에 누가 자고 있어!'];
    /* 세로 화면: 말하는 난쟁이가 화면 밖이면 줄을 따라가고(이미 보이면 그대로), 일곱째에서 백설이 자는 침대까지 함께 보이게 옮긴다 */
    for (let i = 0; i < 7; i++) {
      if (i < 6) see([dwSpan(crewN, i)], [crewN], 700, { lazy: true }); else see([dwSpan(crewN, 6), bedX(6)], [crewN], 1300);
      crewN.hopOne(i); await say(WHO[i]);
    }
    glow(snow, 1200);
    crewN.hopAll(10, 380);
    await say('와아, 정말 예쁜 아이다! 깨우지 말자, 쉿!');
    /* 아침: 밤빛이 걷히고 백설이 일어나 앉는다 */
    await T.anim(night, [{ opacity: .45 }, { opacity: 0 }], 1200); night.setAttribute('opacity', 0);
    classical('morning_mood_flute'); // 아침이 밝아 온다: 그리그 〈아침 기분〉(제목에 플루트라고 적힌 녹음) 18초
    await say('아침이 되자 백설공주가 눈을 떴어요.');
    amb('birds_chirp_1'); cue('ding_glock', .7) || sfx(T, 'sparkle'); beds[6].pos.style.display = ''; lying = -1;
    put(T, snow, BPOS[6][0] + 6, BPOS[6][1] - 34, { look: 'awake' }); T.world.insertBefore(snow.pos, beds[6].pos.nextSibling);
    snow.hop(10, 300);
    await say('깜짝이야! 저는 백설공주예요. 갈 곳이 없어요. 여기서 지내도 될까요?');
    crewN.hopAll(14, 380);
    see([crewN], [snow], 1200);   // 세로: 당부하는 난쟁이들 쪽으로
    await say('그럼! 대신 우리가 일하러 간 사이, 낯선 사람에겐 절대 문을 열지 마!');
    snow.hop(10, 300);
    see([snow], [crewN], 1200);   // 세로: 약속하는 백설 쪽으로
    await say('네, 약속할게요.');
    await sleep(300);

    /* ===== 7. 큰 침대 ===== */
    const BIG = 190 / 150;                                 /* 큰 침대: 백설 키보다 길게 */
    await T.sceneCard(tr('큰 침대'), () => {
      scene('house_bed2');
      put(T, planks, 500, 548, { s: 1.3 });
      put(T, hammerD, 330, 548, { to: 'right' });
      put(T, plankD, 670, 548, { to: 'left' });
      put(T, snow, 860, 540, { look: 'stand' });
      see([snow, plankD], [hammerD], 0);   // 세로: 백설과 널빤지, 난쟁이
    }, planks.pos);
    await say('백설공주는 집안일을 하고, 난쟁이들은 산에서 일했어요. 모두 사이좋게 지냈어요.');
    await say('백설공주는 싹싹 쓸고 닦고, 보글보글 국도 끓였어요.');
    hammerD.hop(10, 360); plankD.hop(10, 360);
    see([hammerD, plankD], [snow], 1200);   // 세로: 침대를 만드는 난쟁이 둘 쪽으로
    await say('백설공주에게는 우리 침대가 너무 작아. 큰 침대를 만들어 주자!');
    const hammering = (async () => {
      for (let i = 0; i < 3; i++) {
        hammerD.wiggle(10, 360); plankD.hop(10, 360);
        cue('hammer', .7) || sfx(T, 'knock', () => T.tone([180, 90], .12, { type: 'square', vol: .12 }));
        T.pop(500 + [-60, 50, -10][i], 330, tr(['뚝딱!', '쿵쿵!', '뚝딱!'][i]));
        await sleep(900);
      }
    })();
    await say('뚝딱뚝딱, 쿵쿵!');
    await hammering;
    await fadeOut(T, planks, 300);
    put(T, bigBed, 500, 552, { s: BIG }); fadeIn(bigBed, 500); sfx(T, 'tada', () => popSfx(T)); glow(bigBed, 1200);
    hide(hammerD); put(T, smileD, 330, 548); smileD.hop(14, 340);
    see([snow], [bigBed], 1400);   // 세로: 큰 침대를 보여 준 뒤 고마워하는 백설 쪽으로
    snow.hop(16, 340);
    await say('와아, 고맙습니다!');
    await sleep(400);

    /* ===== 8. 침대 여덟 개 (배움 놀이: 세기 — 침대마다 톡, 1~8) ===== */
    /* 작은 침대 일곱(두 줄로 엇갈려, 왼쪽부터 1~7) + 오른쪽 큰 침대(8) */
    const SX = [70, 160, 250, 340, 430, 520, 610], SYs = i => (i % 2 ? 552 : 496), SS = i => (i % 2 ? .82 : .74), SY = 552, BIGX = 790;
    let bedsG;
    const SMALLX = [12, 668];   /* 세로 시점: 작은 침대 일곱이 놓인 범위 */
    await T.sceneCard(tr('침대 여덟 개'), () => {
      scene('house_bed2');
      hide(smileD); hide(plankD);
      put(T, dwarfs, 340, 470, { s: .8 });                /* 난쟁이들은 침대 뒤 벽 앞에 */
      put(T, snow, 930, 552, { look: 'stand' });
      bedsG = T.el('g', {}, T.world);
      /* 세로 화면(2026-12-08): 침대는 가로와 같은 자리(바닥 두 줄 + 오른쪽 큰 침대)에 같은 크기로 둔다. 예전에는 여덟 개를 가운데에 작게 모으고 색 찾기 때는 벽 높이에 세 줄로 띄워
         난쟁이와 백설이 안 보였다. 여덟 개가 한 화면에 다 들어오지 않으므로 고른 침대 쪽으로 시점을 옮기고, 고르기 카드(두 줄)로 여덟 개를 한눈에 보여 준다 */
      [0, 2, 4, 6, 1, 3, 5].forEach(i => { put(T, beds[i], SX[i], SYs(i), { s: SS(i) }); bedsG.appendChild(beds[i].pos); });
      put(T, bigBed, BIGX, SY + 2); bedsG.appendChild(bigBed.pos);
      T.world.appendChild(snow.pos);
      see([dwarfs], [SMALLX], 0);   // 세로: 난쟁이들과 작은 침대들
    }, bigBed.pos);
    /* 2026-10-31 사용자: 세기는 다시 손으로 — 아이가 침대를 하나씩 골라 누르면 누른 차례대로 수를 말한다(아직 안 센 침대만 눌림).
       숫자 소리가 끝나야 다음 톡을 받는다 */
    const left = [...beds, bigBed];
    for (let i = 0; i < 8; i++) {
      const pick = () => T.choose(left.map(x => ({ el: x.pos, ok: true, b: x })), { prompt: '침대가 몇 개일까요? 톡 눌러 봐요.' });
      const { b } = i === 0 ? await T.ask('침대가 몇 개일까요? 톡 눌러 봐요.', pick) : await pick();
      left.splice(left.indexOf(b), 1);
      b.pos.style.pointerEvents = 'none';   // 센 침대는 더 눌리지 않고, 뒤에 겹친 침대 누름을 가로채지 않게
      AudioFX.countBeat && AudioFX.countBeat(i + 1); cue('marimba_' + (i + 1), .8) || popSfx(T); const said = vo('n' + (i + 1));
      see([b], [dwarfs], 600, { lazy: true });   // 세로: 고른 침대가 화면 밖이면 그쪽으로
      glow(b, 800); b.hop(b === bigBed ? 18 : 12, 360);
      T.pop(b.x, b === bigBed ? 220 : (b.y > 520 ? 250 : 190), tr(NUM[i]));
      await Promise.all([sleep(500), Promise.race([said || sleep(0), sleep(2500)])]);
    }
    [...beds, bigBed].forEach(b => { b.pos.style.pointerEvents = ''; });   // 다 셌으면 다시 눌리게 — 그대로 두면 다음 색 찾기에서 어느 침대도 안 눌렸다(2026-11-01 사용자)
    dwarfs.hop(14, 360);
    see([dwarfs], [SMALLX], 1300);   // 세로: 다시 난쟁이들과 작은 침대들
    await say('작은 침대 일곱 개, 큰 침대 하나, 모두 여덟 개!');
    snow.hop(16, 360);
    /* 이제 잘 시간! 침대 색 찾기 (고르기 3번, 일곱 색에서 겹치지 않게 무작위). 줄거리와 무관한 배움 놀이 */
    await say('이제 잘 시간! 난쟁이들이 침대를 찾아요.');
    const BCOL = ['빨간', '주황', '노란', '초록', '파란', '보라', '갈색'];   /* 침대 1~7 이불 색 */
    const order = [0, 1, 2, 3, 4, 5, 6].sort(() => Math.random() - .5).slice(0, 3);
    for (const k of order) {
      const q = BCOL[k] + ' 침대를 찾아 볼까요?';
      const opts = beds.map((b, i) => ({ el: b.pos, ok: i === k,
        onWrong: async () => { see([b], [dwarfs], 600, { lazy: true }); await b.wiggle(8, 360); await say('그건 ' + BCOL[i] + ' 침대예요.'); } }));
      beds.forEach(b => padHit(T, b.pos));
      await T.ask(q, () => T.choose(opts, { prompt: q }));
      const b = beds[k];
      see([b], [dwarfs], 600, { lazy: true });   // 세로: 찾은 침대가 화면 밖이면 그쪽으로
      glow(b, 1200); b.hop(14, 400); cue('ding_glock', .8) || sfx(T, 'sparkle', () => popSfx(T));
      T.pop(b.x, b.y - 100 * (k % 2 ? .82 : .74) - 30, tr('쿨쿨'));
      await say('맞아요, ' + BCOL[k] + ' 침대!');
      await sleep(300);
    }
    /* 2026-11-02 그림·대사 맞춤: "모두 잘 자요"에 밤빛이 내리고 백설은 큰 침대에 눕는다(세로도 같다: 큰 침대 쪽으로 시점을 옮긴다).
       난쟁이 잠든 그림은 없어 그대로 둔다 */
    const bedNight = tint(T, '#1F2A56', 0); T.anim(bedNight, [{ opacity: 0 }, { opacity: .35 }], 900).then(() => bedNight.setAttribute('opacity', .35), () => {});
    if (snow.pos.style.display !== 'none') { put(T, snow, bigBed.x - 5, bigBed.y - 48, { look: 'coffin', to: 'left' }); T.pop(bigBed.x, bigBed.y - 150, tr('새근새근')); }
    see([bigBed], [SMALLX], 1300);   // 세로: 큰 침대에 누운 백설 쪽으로
    await say('모두 잘 자요. 함께 지내서 행복해요.');
    await say('한편, 궁 안의 왕비는 다시 거울 앞에 섰어요.');
    await sleep(400);

    /* ===== 9. 할머니와 사과 ===== */
    /* 다시 거울: 짧게 */
    await T.sceneCard(tr('다시 거울'), () => { mf = mirrorRoom(); queen.look('mirror'); }, mirror.pos);
    await say('거울아, 거울아, 이 나라에서 누가 제일 예쁘니?');
    BGK.fx('el_mirror_magic', .8, () => sfx(T, 'sparkle')); mf.show(); mirrorShine(); // 거울이 깨어나는 반짝(2026-11-21)
    await say('숲속 일곱 난쟁이 집의 백설공주가 제일 예뻐요.');
    await say('왕비는 부들부들 떨며 나쁜 꾀를 생각해 냈어요.');
    queen.look('fist'); T.shake(); cue('surprise_sting', .7) || sfx(T, 'thud'); queen.hop(14, 300); chandJolt();
    await sleep(500);
    /* 난쟁이 집 앞. 백설은 문을 열지 않고 집 안에서 창문으로 내다보며 사과를 받는다 (원작: 문은 열지 않음).
       그림 속 창문 구멍(WX·SILL, 폭 약 37·높이 44)만 보이게 자르고, 몸은 집 안(어두운 방)에 있어 벽 앞으로 나오지 않는다 */
    const WX = 162, SILL = 306, WS = .36;
    let winG;
    await T.sceneCard(tr('사과 할머니'), () => {
      scene('house_front_v2');
      door.reset();
      winG = T.el('g', {}, T.world);
      const id = 'swWin' + (++uid);
      T.el('rect', { x: WX - 17, y: SILL - 44, width: 34, height: 44, rx: 15 }, T.el('clipPath', { id }, winG));
      winG.setAttribute('clip-path', `url(#${id})`);
      darkRoom(T, winG, WX, SILL);   /* 창 너머 어두운 방 */
      put(T, snow, WX, SILL + 35, { look: 'receive', s: WS }); winG.appendChild(snow.pos);
      put(T, granny, 560, 356, { to: 'left', s: FAR });
      put(T, L.fern[0], 110, 448, { s: FAR });
      landView(500, 280, 1.3);
      see([WINX, [211, 313]], null, 0, { ...HOUSE9, skip: [granny] });   // 세로: 창문 속 백설과 할머니가 와서 설 자리 (할머니는 오른쪽에서 걸어 들어온다)
    }, snow.pos);
    await Promise.all([say('왕비는 할머니로 변장하고 빨간 사과를 들고 숲으로 갔어요.'), granny.move(262, 356, 2400)]);
    const handX = () => granny.x - 215 * .765 * .42 * FAR, handY = 356 - 215 * .52 * FAR;
    put(T, apple, handX(), handY, { look: 'whole', s: FAR }); fadeIn(apple, 300);
    await say('사과 사세요~ 아주 맛있는 사과란다.');
    snow.wiggle(4, 500);
    await say('문은 열면 안 돼요. 난쟁이들과 약속했거든요.');
    await say('그럼 창문으로 하나만 맛보렴.');
    await say('사과는 새빨갛고 반질반질, 아주 맛있어 보였어요.');
    apple.setScale(.5); await apple.move(WX + 6, SILL - 8, 800);
    sfx(T, 'pop');
    await sleep(400);
    apple.look('bitten'); BGK.fx('el_carrot_crunch', .9, () => sfx(T, 'chomp', () => popSfx(T))); // 사과 아삭(2026-11-21) T.pop(WX, SILL - 60, tr('아삭!'));
    const fall = (async () => {
      await sleep(1600);
      hide(apple);
      cue('whistle_down', .6) || sfx(T, 'slide_down');
      await snow.move(WX, SILL + 35 + 70, 1500, 'ease-in');  /* 창틀 아래로 스르르 (구멍 밖은 잘려 안 보인다) */
      hide(snow); winG.style.display = 'none';   /* 닫힌 창으로 돌아간다 */
      granny.turn('right');
      await granny.move(560, 356, 1600);
      hide(granny);
    })();
    await say('백설공주는 사과를 한 입 베어 물고, 그만 스르르 잠이 들었어요.');
    await fall;
    await sleep(300);

    /* ===== 10. 유리관과 왕자 ===== */
    /* 저녁에 돌아온 난쟁이들 (같은 집 앞, 해 질 녘) */
    tint(T, '#E8703A', .16);
    put(T, worry, 520, 360, { s: FAR });
    /* 2026-11-02 그림·대사 맞춤: 난쟁이들이 잠든 백설을 찾는다 — 집 앞 풀밭에 누운 백설(유리관과 같은 누운 그림, 머리 왼쪽), 난쟁이 앞 */
    put(T, snow, 370, 384, { look: 'coffin', to: 'left', s: FAR }); fadeIn(snow, 500);
    see([snow, [312, 408]], [WINX], 1200, { ...HOUSE9, skip: [worry] });   // 세로: 풀밭에 누운 백설과 달려오는 난쟁이들 쪽으로
    await worry.move(360, 360, 1400);
    await say('저녁에 돌아온 난쟁이들은 깜짝 놀랐어요.');
    worry.hop(8, 300);
    await say('백설공주님, 일어나요! 일어나세요…');
    await say('난쟁이들은 훌쩍훌쩍 울며 백설공주를 안아 들었어요.');
    await sleep(300);
    const CX = 500, CY = 530;
    /* 유리관 속 백설: 관 그림(뒤) → 백설 → 같은 관 그림을 옅게 한 장(유리) + 꽃 장식 받침만 오린 한 장(앞).
       그래서 백설이 관 위가 아니라 유리 안에 누워 보인다 */
    const CW = 150 * ASP.prop_coffin;
    let glass = null;
    const inCoffin = () => {
      put(T, snow, CX + 4, CY - 150 * .24, { look: 'coffin', to: 'left' });
      glass = T.el('g', {}, T.world);
      const href = artSrc('prop_coffin'), box = { x: CX - CW / 2, y: CY - 150, width: CW, height: 150, preserveAspectRatio: 'none' };
      T.el('image', { href, ...box, opacity: .3 }, glass);
      const cid = 'swBase' + (++uid);
      T.el('rect', { x: CX - CW / 2, y: CY - 150 * .27, width: CW, height: 150 * .27 }, T.el('clipPath', { id: cid }, glass));
      T.el('image', { href, ...box, 'clip-path': `url(#${cid})` }, glass);
      glass.style.transformBox = 'view-box';
    };
    /* 빈터 층 소품 (VISUAL_PLAN §5): 들꽃 띠 → 아기 사슴 → 토끼 → (유리관·백설·난쟁이·왕자) → 새 → 벚꽃 가지·나비·꽃 묶음 */
    const BIRD = { blue: [70, 122], robin: [930, 118] };   /* 10장: 가지 위 */
    const meadowBack = () => {
      [170, 500, 830].forEach((x, i) => put(T, L.fmid[i], x, 556, { to: i === 1 ? 'right' : 'left' }));
      put(T, L.fawn, 960, 548, { to: 'left' });
      put(T, L.rabbit, 880, 556);
    };
    const meadowFront = (fast = false) => {
      put(T, L.branch[0], 940, 156); sway(L.branch[0], 1, 8000);
      put(T, L.branch[1], 60, 156, { to: 'right' }); sway(L.branch[1], 1, 8600);
      put(T, L.blue, BIRD.blue[0], BIRD.blue[1], { to: 'right' }); put(T, L.robin, BIRD.robin[0], BIRD.robin[1], { to: 'left' });
      const bx = [140, 880, 960], by = [250, 300, 220];
      L.bf.forEach((b, i) => { if (i < (fast ? 3 : 2)) { put(T, b, bx[i], by[i]); flutter(b, fast); } else hide(b); });
      put(T, L.ffront[0], 985, 600); put(T, L.ffront[1], 25, 618, { to: 'right' });
      front(L.branch[0], L.branch[1], L.blue, L.robin, ...L.bf, ...L.ffront);
    };
    await T.sceneCard(tr('유리관'), () => {
      scene('hill_v2');
      meadowBack();
      put(T, coffin, CX, CY);
      inCoffin();
      put(T, worry, 205, 548);
      meadowFront();
      see([worry, snow], [coffin], 0);   // 세로: 곁을 지키는 난쟁이들과 유리관 속 백설
    }, coffin.pos);
    /* "날마다 곁을 지켰어요": 꽃잎 두 장만 천천히 */
    for (let i = 0; i < 2; i++) {
      const p = prop(T, 'prop_petals', 44); p.pos.style.pointerEvents = 'none';
      put(T, p, (P() ? viewSpan()[1] - 70 : 860) - i * 120, 40);   /* 세로: 보이는 화면 오른쪽 위에서 */
      p.body.animate([{ transform: 'translate(0,0) rotate(0deg)', opacity: 0 }, { transform: 'translate(-30px,200px) rotate(140deg)', opacity: 1, offset: .5 }, { transform: 'translate(10px,420px) rotate(280deg)', opacity: 0 }],
        { duration: 6500, delay: 600 + i * 1500, fill: 'forwards', easing: 'ease-in-out' });
    }
    await say('난쟁이들은 백설공주를 맑은 유리관에 눕히고, 날마다 곁을 지켰어요.');
    await say('유리관은 햇빛을 받아 반짝반짝 빛나고, 새들도 포르르 날아와 곁에 앉았어요.');
    put(T, prince, 1100, 540); prince.face('left');
    front(L.branch[0], L.branch[1], L.blue, L.robin, ...L.bf, ...L.ffront);
    await Promise.all([say('어느 날, 이웃 나라 왕자님이 숲을 지나가다 백설공주를 보았어요.'), prince.move(770, 540, 2200), see([[728, 812]], [coffin], 2200, { skip: [prince] })]);   // 세로: 걸어오는 왕자가 설 자리와 유리관
    await say('이 공주님을 제 성으로 모셔 가 정성껏 돌보고 싶어요.');
    /* 관을 옮기다 덜컹 → 목에 걸린 사과 조각이 툭 빠진다 */
    const jolt = (async () => {
      await sleep(1200);
      sfx(T, 'thud'); T.shake(); T.pop(CX, CY - 220, tr('덜컹!'));
      const j = [{ translate: '0 0', rotate: '0deg' }, { translate: '0 -14px', rotate: '-1.5deg' }, { translate: '0 0', rotate: '1deg' }, { translate: '0 0', rotate: '0deg' }];
      await Promise.all([coffin.pos, snow.pos, glass].map(n => { n.style.transformOrigin = `${CX}px ${CY}px`; return n.animate(j, 650).finished; }));
      const mouthX = snow.x - 98 * ASP.snow_bedsleep * .27, mouthY = snow.y - 98 * .55;
      put(T, piece, mouthX, mouthY);
      sfx(T, 'pop');
      await piece.move(mouthX - 70, 560, 700, 'ease-in');
      T.pop(mouthX - 70, 470, tr('툭!'));
    })();
    await say('그런데 관을 옮기다가 덜컹! 목에 걸렸던 사과 조각이 툭 빠졌어요.');
    await say('백설공주의 손가락이 꼼지락꼼지락 움직였어요.');
    await jolt;
    await sleep(600);

    /* ===== 11. 깨어나요 (톡: 백설의 손을 톡) ===== */
    const crewE = crew(T); hide(crewE); ROWS.push(crewE);
    await T.sceneCard(tr('깨어나요'), () => {
      scene('hill_v2');
      meadowBack();
      put(T, coffin, CX, CY);
      put(T, shine, CX, CY - 40); hide(shine);
      inCoffin();
      put(T, crewE, 195, 550, { s: .85 });
      put(T, prince, 770, 540);
      meadowFront();
      see([coffin], [prince], 0);   // 세로: 유리관(누를 곳)과 왕자
    }, snow.pos);
    /* 유리 뚜껑·관 앞판이 백설 위를 덮고 있어 백설을 직접 누를 수 없다 → 맨 위에 투명한 누르는 자리를 따로 둔다 (2026-10-20) */
    const hand = T.el('circle', { cx: snow.x, cy: snow.y - 48, r: 90, fill: '#fff', opacity: 0 }, T.world);
    snow.pos.animate([{ translate: '0 0' }, { translate: '0 -4px' }, { translate: '0 0' }], { duration: 1600, iterations: 3, easing: 'ease-in-out' });
    await T.ask('백설공주의 손을 톡 눌러 볼까요?', () => T.tap(hand, { prompt: '백설공주의 손을 톡 눌러 볼까요?' }));
    hand.remove();
    glass.remove();                                        /* 유리 뚜껑을 열었다 */
    T.world.insertBefore(shine.pos, coffin.pos.nextSibling);
    shine.pos.style.display = ''; fadeIn(shine, 700);
    shine.body.animate([{ transform: 'scale(.9)' }, { transform: 'scale(1.08)' }, { transform: 'scale(.9)' }], { duration: 1600, iterations: Infinity, easing: 'ease-in-out' });
    sfx(T, 'sparkle', () => T.tone([700, 1400], .4, { vol: .12 }));
    awakenMusic();
    put(T, snow, CX + 10, CY - 30, { look: 'awake' }); fadeIn(snow, 500); glow(snow, 1200);
    T.world.appendChild(prince.pos); T.world.appendChild(crewE.pos);
    /* 깨어남 연출(VISUAL_PLAN §5): 반짝 → 새 두 마리가 유리관 테두리로 → 토끼·사슴 깡충 → 나비 빠르게 → 꽃잎은 벚꽃 가지에서 */
    sparkleRing(T, CX, CY - 80, 190, 18, ['#EBD08A', '#F6ECD8']);
    if (!P()) T.camTo(500, 300, 1.08, 900).then(() => T.camTo(500, 280, 1, 1400));
    const land = async (b, x, ms, d) => {
      await sleep(d); b.pos.style.display = ''; T.world.appendChild(b.pos);
      const x0 = b.x, y0 = b.y, y1 = CY - 150 + 12, mx = (x0 + x) / 2, my = Math.min(y0, y1) - 60;
      b.pos.removeAttribute('transform');
      const t = (xx, yy) => `translate(${xx}px,${yy}px) scale(${b.flip * b.scale},${b.scale})`;
      await T.anim(b.pos, [{ transform: t(x0, y0) }, { transform: t(mx, my) }, { transform: t(x, y1) }], { duration: ms, easing: 'ease-in-out' });
      b.pos.style.transform = ''; b.place(x, y1); await b.hop(6, 300);
    };
    land(L.blue, CX - 150, 900, 300); land(L.robin, CX + 150, 900, 600);
    (async () => { await sleep(800); popSfx(T); L.rabbit.hop(14, 400).then(() => L.rabbit.hop(14, 400)); L.fawn.hop(8, 420); })();
    (async () => { await sleep(1000); L.bf.forEach((b, i) => { const bx = [140, 880, 960], by = [250, 300, 220]; put(T, b, bx[i], by[i]); flutter(b, true); }); front(...L.bf, ...L.ffront); })();
    /* 꽃잎이 팔랑팔랑 내린다 (벚꽃 가지 자리에서) */
    for (let i = 0; i < 9; i++) {
      const p = prop(T, 'prop_petals', 44 + (i % 3) * 14); p.pos.style.pointerEvents = 'none';
      put(T, p, petalX(i), 60);
      p.body.animate([{ transform: 'translate(0,0) rotate(0deg)', opacity: 0 }, { transform: 'translate(-30px,240px) rotate(160deg)', opacity: 1, offset: .5 }, { transform: 'translate(20px,560px) rotate(320deg)', opacity: 0 }],
        { duration: 5200 + (i % 4) * 700, delay: i * 260, iterations: 2, easing: 'ease-in-out' });
    }
    await say('어머, 제가 오래 잤나 봐요.');
    prince.hop(10, 360);
    await say('이제 괜찮아요. 함께 성으로 가요.');
    crewE.hopAll(18, 420);
    cheerSee(crewE);
    await say('만세! 백설공주가 깨어났다!');
    await say('난쟁이들은 깡충깡충 뛰며 손뼉을 짝짝 쳤어요.');
    await sleep(300);
    see([snow, prince], [crewE], 1300);   // 세로: 깨어난 백설과 왕자 (곁의 난쟁이까지)
    await say('왕비는 멀리 떠났어요');
    finaleMusic();
    T.confetti();
    await Promise.all([snow.hop(20, 460), crewE.hopAll(20, 460), prince.hop(14, 460)]);
    await finaleWait(); try { AudioFX.stopAmbient(.5); } catch (e) { /* */ } BGK.off(1.5);
    T.finale();
    await sleep(1500);
    return '낯선 사람이 주는 것은 꼭 어른에게 먼저 물어봐요.';
  }

  Tale.mount({ title: '백설공주', subtitle: '일곱 난쟁이의 작은 집', read: true, run: T => run(Tale.api) });
})();
