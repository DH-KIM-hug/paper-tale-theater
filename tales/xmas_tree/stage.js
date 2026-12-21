/* 산타 할아버지가 선물 준대! — 무대 좌표는 1000 × 560, 인물은 발끝 가운데를 기준으로 놓는다. */
function XmasStage(T) {
  const base = '../../assets/v3w/';
  const art = name => Names.art('xmas_tree', name.startsWith('rc_') ? name : 'xt_' + name);
  const src = name => base + art(name) + '.webp';
  const sizes = { ...XT_ART, rc_red_run: [900, 534] };
  // 양손이 머리보다 넓게 벌어지는 자세는 전체 폭 대신 머리 폭을 기준으로 맞춘다.
  const height = {
    kid_stand: 230, kid_shout: 228, kid_think: 228, kid_whisper: 228, kid_eat: 212,
    kid_pull: 212, kid_sulk: 198, kid_play: 188, kid_hug: 198, kid_give: 224,
    kid_reach_up: 239, kid_wow: 230, kid_run: 222, kid_tub: 113,
    kid_pj_think: 230, kid_pj_shout: 227, kid_pj_dress: 228, kid_pj_kneel: 202,
    kid_pj_run: 217, kid_pj_brush: 226, kid_pj_sit: 202, kid_pj_joy: 222,
    baby_stand: 172, baby_clap: 175, baby_chair: 152, baby_pull: 154, baby_cry: 150, baby_sulk: 156,
    baby_happy: 153, baby_play: 153, baby_star: 181, baby_run: 170, baby_tub: 94,
    baby_pj: 172, baby_pj_play: 153, friend_build: 183, friend_stop: 181, friend_smile: 180,
    mom_stand: 407, mom_clap: 407, mom_call: 407,
  };
  const A = Object.create(null);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => document.hidden || reduced.matches;
  const wait = ms => document.hidden ? Promise.resolve() : T.sleep(ms);
  const element = (parent, tag, options) => T.el(tag, options, parent);
  const group = (parent, attrs = {}) => element(parent, 'g', attrs);
  const image = (parent, key, x, y, width, h, fit = 'xMidYMid meet') =>
    element(parent, 'image', { href: src(key), x, y, width, height: h, preserveAspectRatio: fit });
  const shape = (key, size = height[key]) => {
    const [w, h] = sizes[art(key)];
    if (!size) throw new Error('크기 누락 ' + key);
    return size < 0 ? [-size, -size * h / w] : [size * w / h, size];
  };

  function hide(...names) {
    for (const name of names) {
      const a = A[name];
      if (a) { a.pos.remove(); delete A[name]; }
    }
  }
  // 양수 크기는 높이, 음수는 너비. 기존 배우의 자리를 지키고 옷과 동작만 바꿀 수 있다.
  function put(id, key, x, y, size, mirror = false, parent = T.world) {
    const old = A[id];
    x ??= old.x; y ??= old.y;
    const [w, h] = shape(key, size);
    const a = old || T.actor(parent, x, y, () => {});
    if (old && a.pos.parentNode !== parent) parent.appendChild(a.pos);
    a.body.replaceChildren();
    a.body.getAnimations().forEach(m => m.cancel());
    a.body.style.transform = '';
    a.pos.setAttribute('data-part', id);
    a.body.setAttribute('class', 'xt-paper');
    const im = image(a.body, key, -w / 2, -h, w, h);
    im.setAttribute('data-hand', '');
    a.flip = mirror ? -1 : 1;
    a.gait = /_run$/.test(key) ? 'walk' : false;
    a.place(x, y);
    Object.assign(a, { im, key, w, h });
    A[id] = a;
    return a;
  }
  const front = a => a.pos.parentNode.appendChild(a.pos);
  const kid = (pose, x, y, mirror, size) => put('kid', 'kid_' + pose, x, y, size, mirror);
  // 아가가 위를 올려다보는 원화는 오른쪽, 뛰는 원화는 왼쪽을 본다.
  const baby = (pose, x, y, mirror, size) =>
    put('baby', 'baby_' + pose, x, y, size, !!mirror !== ['stand', 'clap', 'run'].includes(pose));
  const mom = (pose, x, y, mirror = true) => put('mom', 'mom_' + pose, x, y, undefined, mirror);
  const car = (color, x, y, left = false) => put(color, color === 'blue' ? 'car_blue' : 'rc_red_run', x, y, -63, left);

  let scene = 0, serial = 0, focus = [500, 280, 1], page, fading;
  const timers = new Set();
  const later = (ms, fn) => {
    if (document.hidden) return;
    const timer = setTimeout(() => {
      timers.delete(timer);
      if (!document.hidden) fn();
    }, ms);
    timers.add(timer);
  };
  function clearTimers() {
    timers.forEach(clearTimeout);
    timers.clear();
  }
  const stillValid = id => serial === id && !document.hidden;
  async function motion(el, frames, ms, easing = 'ease-in-out') {
    if (still() || !el?.isConnected) return;
    const m = el.animate(frames, { duration: ms, easing, fill: 'both' });
    try { await m.finished; } catch { /* 이미 다음 자세 */ } finally { m.cancel(); }
  }
  const fade = (el, ms = 350) => motion(el, [{ opacity: 0 }, { opacity: 1 }], ms);
  const hop = (a, h = 14, ms = 350) => !still() && a ? a.hop(h, ms) : Promise.resolve();
  const sway = (a, deg = 5, ms = 420) => !still() && a ? a.wiggle(deg, ms) : Promise.resolve();
  const move = (a, x, y, ms = 520) => {
    if (still()) { a.place(x, y); return Promise.resolve(); }
    return a.move(x, y, ms);
  };
  const pop = (a, ms = 320) => motion(a.body, [
    { transform: 'scale(.5)', opacity: .2 }, { transform: 'scale(1.09)', offset: .7 }, { transform: 'scale(1)', opacity: 1 }
  ], ms);
  // 물건을 옮길 때 양 끝의 위치와 중간 지점을 직접 지정한다. 도착 뒤에는 실제 좌표도 갱신한다.
  async function path(a, points, ms, ease = 'ease-in-out') {
    const frames = [[a.x, a.y], ...points].map(([x, y, angle = 0, scale = 1]) => ({
      transform: `translate(${x}px,${y}px) rotate(${angle}deg) scale(${scale * a.flip},${scale})`
    }));
    await motion(a.pos, frames, ms, ease);
    a.place(...points.at(-1));
  }
  function aim(x = 500, y = 280, z = 1, ms = 0) {
    focus = [x, y, z];
    if (T.viewWidth() < 990) z = Math.min(z, 1.04);
    if (!ms || still()) { T.camSnap(x, y, z); return Promise.resolve(); }
    return T.camTo(x, y, z, ms);
  }
  function stage(n, background, focusX, transition = 0) {
    clearTimers();
    serial++;
    scene = n;
    page = null;
    const prev = transition && !still() ? T.bg.firstElementChild?.cloneNode(true) : null;
    T.clear();
    for (const k of Object.keys(A)) delete A[k];
    T.world.setAttribute('data-scene', n);
    image(T.bg, 'bg_' + background, 0, 0, 1000, 560, 'none');
    if (prev) {
      T.bg.appendChild(prev);
      fading = motion(prev, [{ opacity: 1 }, { opacity: 0 }], transition).then(() => prev.remove());
    }
    aim(focusX);
  }
  function nightPage(id) {
    // 세로 휴대폰은 세로 전용 원화, 가로와 폭이 넓은 태블릿은 가로 원화를 쓴다.
    page = id;
    const w = T.viewWidth();
    let node = T.fx.querySelector('[data-lightbox]');
    if (!node) {
      node = group(T.fx, { 'data-lightbox': id, 'pointer-events': 'none' });
      fade(node, 1000);
    }
    node.replaceChildren();
    image(node, id + (w < 700 ? '_tall' : '_wide'), 500 - w / 2, 0, w, 560, 'xMidYMid slice');
    aim();
  }
  let resizeFrame = 0;
  function resize() {
    // 회전할 때 엔진이 무대의 meet/slice를 바꾼 뒤에 실제로 보이는 폭을 잰다.
    if (resizeFrame) return;
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = 0;
      if (page) nightPage(page);
      else aim(...focus);
    });
  }
  window.addEventListener('resize', resize);

  function snow(x, y, w, h, count = 16, parent = T.bg) {
    if (still()) return;
    const pane = element(parent, 'svg', { x, y, width: w, height: h, overflow: 'hidden', 'pointer-events': 'none' });
    for (let i = 0; i < count; i++) {
      const flake = element(pane, 'circle', { cx: ((19 + i * 37) % 101) * w / 101, cy: -5,
        r: 1.3 + i % 4 * .56, fill: '#fffaf0', opacity: .5 + (i % 5) * .1 });
      const d = 3800 + (i * 367) % 5200;
      flake.animate([0, .36, .67, 1].map((p, j) => ({
        transform: `translate(${[0, 8, -7, 4][j]}px,${(h + 12) * p}px)`, offset: p
      })), { duration: d, iterations: Infinity, delay: -((i * 827) % d) });
    }
  }
  const blink = (x, y, count = 4) => {
    if (still()) return;
    const g = group(T.fx, { transform: `translate(${x} ${y})`, 'pointer-events': 'none' });
    for (let i = 0; i < count; i++) {
      const a = Math.PI * 2 * i / count + .3;
      const star = element(g, 'path', { fill: i % 2 ? '#fffadc' : '#ffcf44', d: 'M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10' });
      const p = k => `translate(${k * Math.cos(a)}px,${k * Math.sin(a)}px)`;
      motion(star, [{ transform: p(6) + ' scale(.3)', opacity: 0 }, { transform: p(26), opacity: 1 },
        { transform: p(40) + ' scale(.3)', opacity: 0 }], 610 + i * 35).then(() => star.remove());
    }
    later(1080, () => g.remove());
  };
  /* 같은 모양의 카드. 손끝은 여백을 제외한 실제 그림의 중심으로 향한다.
     엔진이 세로일 때 이 그룹을 그대로 복사하므로 위치 이동은 그룹에만 건다. */
  function card(id, key, x, y, side) {
    const el = group(T.world, { transform: `translate(${x} ${y})`, 'data-choice': id });
    const h = side / 2;
    element(el, 'rect', { x: -h, y: -h + 4, width: side, height: side, fill: '#b98753', rx: side * .18, opacity: .55 });
    element(el, 'rect', { x: -h, y: -h, width: side, height: side, fill: '#fffdf3', rx: side * .18 });
    const size = side * .79;
    image(el, key, -size / 2, -size / 2, size, size).setAttribute('data-hand', '');
    return el;
  }
  const screenLength = px => px / (document.getElementById('stage').getScreenCTM()?.a || 1);
  function tap(a, prompt) {
    const w = Math.max(a.w + 10, screenLength(86));
    const h = Math.max(a.h + 8, screenLength(86));
    const box = element(a.body, 'rect', { x: -w / 2, y: -(h + a.h) / 2, width: w, height: h, fill: 'transparent' });
    return T.ask(prompt, () => T.tap(a.pos, { prompt })).finally(() => box.remove());
  }
  async function choose(prompt, items, answer, cx, y, side) {
    const order = [...items];
    for (let i = order.length - 1; i; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    const dim = Math.max(side, screenLength(86));
    const gap = Math.max(18, screenLength(13));
    // 가로 휴대폰은 카드가 커져도 윗줄 자막과 겹치지 않게 발 옆으로 밀어 둔다.
    const half = (items.length * dim + (items.length - 1) * gap) / 2;
    if (scene === 1 && T.viewWidth() >= 990) cx = Math.max(cx, 536 + half);
    cx = Math.min(cx, 990 - half);
    if (scene === 4) y = Math.max(y, 144 + dim / 2);
    const options = order.map(([id, key, wrong, onMistake], i) => {
      const x = cx + (i - (items.length - 1) / 2) * (dim + gap);
      const el = card(id, key, x, y, dim);
      return {
        el, ok: id === answer,
        onWrong() {
          const im = el.querySelector('image');
          motion(im, [-4, 5, -3, 0].map(dx => ({ transform: `translateX(${dx}px)` })), 280);
          onMistake?.();
          return T.say(wrong);
        }
      };
    });
    try {
      await T.ask(prompt, () => T.choose(options, { prompt }));
    } finally {
      options.forEach(o => o.el.remove());
    }
  }

  let track = 0;
  function carol(name) {
    const token = ++track;
    const vol = (name === 'el_nb_silent_box' ? .105 : .16) * (T.reading() ? .8 : 1);
    function start(n) {
      if (track !== token) return;
      const audio = AudioFX.bgm(name, { vol, fadeIn: 1.5, xfade: 1 });
      if (!audio && n > 0) setTimeout(() => start(n - 1), 600);
    }
    start(12);
  }
  function dip(dur = .8, level = .18) { AudioFX.bgmNow()?.dip(dur, level, .16); }
  function snd(key, volume, delay = 0) {
    const play = () => AudioFX.sfx(key, Number(volume) * (T.reading() ? .8 : 1));
    if (+delay && !document.hidden) later(+delay, play);
    else play();
  }
  function preload(spec) {
    const sounds = new Set(['xm_boop_soft', 'water_drip', 'car_drive', 'xm_woodblock_tok']);
    for (const l of spec.lines) for (const v of l.before) if (v.startsWith('snd:')) sounds.add(v.split(':')[1]);
    AudioFX.preloadSfx([...sounds]);
    AudioFX.preloadMusic([...new Set(Object.values(spec.enter).flat().map(v => v.split(':')[1]))]);
  }
  function finish() {
    clearTimers();
    serial++;
    track++;
    AudioFX.stopBgm(2);
    T.faces(null);
    window.removeEventListener('resize', resize);
    cancelAnimationFrame(resizeFrame);
  }
  return {
    A, src, shape, put, hide, front, kid, baby, mom, car,
    element, image, group, stage, aim, nightPage, snow, blink,
    wait, later, still, stillValid, motion, fade, pop, move, path, hop, sway,
    choose, tap, carol, snd, dip, preload, finish,
    get scene() { return scene; },
    get serial() { return serial; },
    get crossfade() { return fading; },
  };
}
