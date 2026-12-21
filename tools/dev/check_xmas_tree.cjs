/* 프로젝트 루트에서 실행한다. NODE_PATH에 playwright-core가 있고 Chrome이 설치돼 있어야 한다.
   소리와 전환만 생략하고, 동화의 여섯 조작과 엔진의 실제 손끝 위치를 검사한다. */
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// 창의 resize가 먼저 일어나고 무대의 meet/slice가 나중에 바뀌는 경우를 확인한다.
async function checkNightRotation(page) {
  await page.clock.resume();
  await page.evaluate(() => {
    window.nightStage = XmasStage(Tale.api);
    nightStage.stage(9, 'window', 515);
    nightStage.nightPage('santa');
  });
  for (const [width, height, layout] of [
    [390, 844, 'tall'], [844, 390, 'wide'], [834, 1194, 'wide'],
    [1194, 834, 'wide'], [390, 844, 'tall'],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForFunction(({ width, layout }) => {
      const images = document.querySelectorAll('[data-lightbox] image');
      const w = Tale.api.viewWidth();
      return innerWidth === width && images.length === 1 &&
        images[0].href.baseVal.endsWith('xt_santa_' + layout + '.webp') &&
        Math.abs(images[0].width.baseVal.value - w) < .01;
    }, { width, layout }, { timeout: 2500 });
  }
  await page.evaluate(() => nightStage.finish());
  console.log('PASS 산타 그림 가로와 세로 전환');
}

async function check(browser, width, height, roll, miss, look) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: true, reducedMotion: 'reduce' });
  const errors = [];
  try {
    page.on('pageerror', e => errors.push(e.message));
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin !== 'http://localhost') return route.abort();
      const file = path.join(process.cwd(), url.pathname);
      if (file.endsWith('/xmas_tree.js')) {
        const body = fs.readFileSync(file, 'utf8').replace('  Tale.mount(', '  window.playStory = run; Tale.mount(');
        return route.fulfill({ contentType: 'application/javascript', body });
      }
      if (!fs.existsSync(file)) errors.push(url.pathname);
      return route.fulfill({ path: file }).catch(() => route.abort());
    });
    await page.addInitScript(look => {
      localStorage.setItem('lang', look === 'b' ? 'ko' : 'en');
      localStorage.setItem('paperTheater.names', JSON.stringify({ v: 2, tales: { xmas_tree: {
        on: true, original: false, look: { B: look }
      } } }));
    }, look);
    await page.goto('http://localhost/tales/xmas_tree/index.html');
    await page.clock.install();
    await page.clock.pauseAt(new Date(Date.now() + 500));
    await page.evaluate(async roll => {
      await Names.ready;
      const T = Tale.api;
      document.querySelector('#startScreen').hidden = true;
      document.querySelector('#veil').hidden = true;
      document.querySelector('#tale').classList.add('inplay');
      Math.random = () => roll;
      window.spoken = [];
      window.cuts = [];
      T.sceneCard = async (_, change) => change();
      T.curtain = T.sleep = async () => {};
      T.cutImage = async src => { cuts.push(src); };
      for (const k of ['preloadMusic', 'preloadSfx', 'prefetchClips', 'sfx', 'stopBgm', 'tap', 'unlock', 'miss', 'ding']) {
        AudioFX[k] = () => {};
      }
      AudioFX.bgm = () => ({});
      AudioFX.bgmNow = () => null;
      Narrator.speak = async text => {
        const clip = localStorage.lang === 'ko' ? NARRATION_CLIPS[text] : NARRATION_CLIPS_EN[text]?.c;
        if (!clip) throw Error('녹음 없음 ' + text);
        spoken.push({ text, clip });
      };
      window.done = false;
      playStory(T).then(() => { window.done = true; }, e => { window.failure = e.stack; });
    }, roll);
    const hand = page.locator('#hand');
    for (const [i, id] of ['stripe', 'sad', 'red', 'soap', 'big', 'kid'].entries()) {
      const choose = i < 3;
      const selector = choose ? '[data-choice=' + id + ']' : '[data-part=' + id + ']';
      const target = page.locator('#world .armed' + selector);
      await page.waitForFunction(sel => window.failure || document.querySelector(sel), '#world .armed' + selector,
        { polling: 25, timeout: 3500 });
      assert.equal(await page.evaluate(() => window.failure), undefined);
      assert.equal(await target.count(), 1);
      assert.equal(await hand.isVisible(), false);
      const tray = choose && width < height;
      const correct = tray ? page.locator('#choiceTray button:has(' + selector + ')') : target;
      const rect = await correct.boundingBox();
      assert.ok(rect && rect.width >= 79 && rect.height >= 79, id + ' ' + JSON.stringify(rect));
      if (choose && miss) {
        const wrong = tray ? page.locator('#choiceTray button:not(:has(' + selector + '))').first()
          : page.locator('#world .armed[data-choice]:not(' + selector + ')').first();
        for (let n = 0; n < 2; n++) {
          const b = await wrong.boundingBox();
          await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
          assert.equal(await hand.isVisible(), n === 1, id);
        }
      } else {
        const prompt = await page.evaluate(() => spoken.at(-1).text);
        await page.clock.fastForward(5000);
        if (choose) {
          assert.equal(await page.locator('#world .armed.choice-focus').count(), i ? 2 : 3);
          assert.equal(await hand.isVisible(), false);
          const before = await page.evaluate(() => spoken.length);
          await page.clock.fastForward(5000);
          assert.equal(await page.evaluate(() => spoken.length), before + 1);
          assert.equal(await page.evaluate(() => spoken.at(-1).text), prompt);
          assert.equal(await hand.isVisible(), false);
          await page.clock.fastForward(5000);
        }
      }
      assert.equal(await hand.isVisible(), true, id);
      const [x, y, hit] = await correct.evaluate(el => {
        const h = document.querySelector('#hand');
        const p = h.getBoundingClientRect(), m = new DOMMatrix(getComputedStyle(h).transform);
        const x = p.x + (m.a < 0 ? p.width - 20 : 20), y = p.y + (m.d < 0 ? p.height - 16 : 16);
        return [x, y, el.contains(document.elementFromPoint(x, y))];
      });
      assert.ok(hit, [id, width, height, x, y, JSON.stringify(rect)].join(' '));
      await page.touchscreen.tap(x, y);
      assert.equal(await hand.isVisible(), false);
    }
    await page.waitForFunction(() => window.done || window.failure, null, { polling: 25, timeout: 4000 });
    const state = await page.evaluate(() => ({ done, failure: window.failure, cuts, look: Names.look('xmas_tree', 'B') }));
    assert.ok(state.done, state.failure);
    assert.equal(state.look, look);
    assert.equal(state.cuts.length, 5);
    assert.equal(state.cuts.filter(p => p.includes('xt_cutg_')).length, look === 'g' ? 2 : 0);
    if (width === 390 && look === 'b') await checkNightRotation(page);
    assert.deepEqual(errors, []);
    console.log('PASS', width, height, look, miss ? '오답 두 번' : '시간 경과', roll);
  } finally { await page.close(); }
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    for (const [w, h] of [[1194, 834], [834, 1194], [844, 390], [390, 844]]) {
      for (const [r, wrong, look] of [[0, false, 'b'], [.45, true, 'g'], [.99, false, 'g']]) {
        await check(browser, w, h, r, wrong, look);
      }
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
